// Supabase Edge Function: payfast-checkout
// Deploy with: supabase functions deploy payfast-checkout
// Required secrets (`supabase secrets set`):
//   PAYFAST_MERCHANT_ID, PAYFAST_SECURED_KEY, PAYFAST_ENV (sandbox|production),
//   APP_URL (e.g. https://budgetpkpcs.com), ALLOWED_ORIGIN (e.g. https://budgetpkpcs.com)
// SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are injected automatically by Supabase.

import {
  buildPayFastPostFields,
  generateBasketId,
  normalizePayFastEnv,
  PAYFAST_ENDPOINTS,
  verifyAndPriceOrder,
  type CheckoutOrderRequest,
} from '../../../src/utils/payfast.ts';
import { formatPKR } from '../../../src/utils/configurator.ts';

function buildCorsHeaders(req: Request): Record<string, string> {
  const configuredOrigin = (Deno.env.get('ALLOWED_ORIGIN') || Deno.env.get('APP_URL') || 'https://budgetpkpcs.com').replace(/\/+$/, '');
  const reqOrigin = req.headers.get('origin') || '';
  const allowedOrigin = reqOrigin === configuredOrigin ? reqOrigin : configuredOrigin;
  return {
    'Access-Control-Allow-Origin': allowedOrigin,
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    Vary: 'Origin',
  };
}

Deno.serve(async (req: Request) => {
  const corsHeaders = buildCorsHeaders(req);

  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed.' }), {
      status: 405,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  let payload: CheckoutOrderRequest;
  try {
    payload = (await req.json()) as CheckoutOrderRequest;
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON request body.' }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  const verification = verifyAndPriceOrder(payload);
  if (!verification.ok) {
    return new Response(
      JSON.stringify({
        error: verification.error,
        fieldErrors: verification.fieldErrors,
      }),
      {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }

  const order = verification.order;
  const payfastEnv = normalizePayFastEnv(Deno.env.get('PAYFAST_ENV') || undefined);
  const endpoints = PAYFAST_ENDPOINTS[payfastEnv];

  const randBytes = new Uint8Array(3);
  crypto.getRandomValues(randBytes);
  const randHex = Array.from(randBytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  const basketId = generateBasketId(new Date(), randHex);

  const supabaseUrl = (Deno.env.get('SUPABASE_URL') || '').replace(/\/+$/, '');
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
  let persistedToSupabase = false;

  if (supabaseUrl && serviceRoleKey) {
    const dbResp = await fetch(`${supabaseUrl}/rest/v1/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: serviceRoleKey,
        Authorization: `Bearer ${serviceRoleKey}`,
        Prefer: 'return=minimal',
      },
      body: JSON.stringify({
        basket_id: basketId,
        order_type: order.orderType,
        order_title: order.title,
        items: order.items,
        total_pkr: order.totalPkr,
        currency_code: 'PKR',
        customer_name: order.customer.fullName,
        customer_email: order.customer.email,
        customer_phone: order.customer.phone,
        delivery_city: order.customer.city,
        delivery_address: order.customer.address,
        customer_notes: order.customer.notes ?? null,
        payment_status: 'pending',
        payfast_env: payfastEnv,
      }),
    });
    persistedToSupabase = dbResp.ok;
  }

  const merchantId = (Deno.env.get('PAYFAST_MERCHANT_ID') || '').trim();
  const securedKey = (Deno.env.get('PAYFAST_SECURED_KEY') || '').trim();

  if (!merchantId || !securedKey) {
    return new Response(
      JSON.stringify({
        mode: 'preview_ready',
        basketId,
        totalPkr: order.totalPkr,
        formattedTotal: formatPKR(order.totalPkr),
        title: order.title,
        payfastEnv,
        actionUrl: endpoints.postTransactionUrl,
        persistedToSupabase,
        message:
          'Order saved to Supabase. Set PAYFAST_MERCHANT_ID and PAYFAST_SECURED_KEY via `supabase secrets set` to enable live PayFast redirects.',
      }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }

  const tokenBody = new URLSearchParams({
    MERCHANT_ID: merchantId,
    SECURED_KEY: securedKey,
    BASKET_ID: basketId,
    TXNAMT: order.totalPkr.toFixed(2),
    CURRENCY_CODE: 'PKR',
  });

  const tokenResp = await fetch(endpoints.tokenUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: tokenBody.toString(),
  });

  if (!tokenResp.ok) {
    return new Response(
      JSON.stringify({ error: 'PayFast token request failed. Verify merchant credentials.' }),
      {
        status: 502,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }

  const tokenJson = (await tokenResp.json()) as {
    ACCESS_TOKEN?: string;
    access_token?: string;
  };
  const accessToken = tokenJson.ACCESS_TOKEN || tokenJson.access_token || '';

  if (!accessToken) {
    return new Response(JSON.stringify({ error: 'PayFast did not return an access token.' }), {
      status: 502,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  const appOrigin = (Deno.env.get('APP_URL') || 'https://budgetpkpcs.com').replace(/\/+$/, '');
  const ipnUrl = supabaseUrl
    ? `${supabaseUrl}/functions/v1/payfast-ipn`
    : `${appOrigin}/api/payfast/ipn`;

  const fields = buildPayFastPostFields({
    merchantId,
    token: accessToken,
    basketId,
    order,
    appOrigin,
    ipnUrl,
  });

  return new Response(
    JSON.stringify({
      mode: 'live_redirect',
      basketId,
      totalPkr: order.totalPkr,
      formattedTotal: formatPKR(order.totalPkr),
      title: order.title,
      payfastEnv,
      actionUrl: endpoints.postTransactionUrl,
      fields,
      persistedToSupabase,
      message: 'Redirecting securely to PayFast Pakistan...',
    }),
    {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    }
  );
});
