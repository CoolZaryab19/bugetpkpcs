// Supabase Edge Function: payfast-ipn
// Deploy with: supabase functions deploy payfast-ipn --no-verify-jwt
// Verifies PayFast Pakistan SHA-256 validation_hash and updates public.orders.

import { buildValidationHashInput, sanitizeField } from '../../../src/utils/payfast.ts';

async function sha256Hex(input: string): Promise<string> {
  const bytes = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function timingSafeEqualStr(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

Deno.serve(async (req: Request) => {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed.' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const merchantId = (Deno.env.get('PAYFAST_MERCHANT_ID') || '').trim();
  const securedKey = (Deno.env.get('PAYFAST_SECURED_KEY') || '').trim();
  const supabaseUrl = (Deno.env.get('SUPABASE_URL') || '').replace(/\/+$/, '');
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';

  if (!merchantId || !securedKey || !supabaseUrl || !serviceRoleKey) {
    return new Response(JSON.stringify({ error: 'Server secrets are not configured.' }), {
      status: 503,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  let bodyObj: Record<string, unknown> = {};
  const contentType = req.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    bodyObj = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  } else {
    const form = await req.formData().catch(() => null);
    if (form) {
      form.forEach((value, key) => {
        bodyObj[key] = typeof value === 'string' ? value : '';
      });
    }
  }

  const basketId = sanitizeField(bodyObj.basket_id, 64);
  const errCode = sanitizeField(bodyObj.err_code, 16);
  const receivedHash = sanitizeField(bodyObj.validation_hash, 128).toLowerCase();
  const transactionId = sanitizeField(bodyObj.transaction_id, 64);

  if (!basketId || !errCode || !receivedHash) {
    return new Response(JSON.stringify({ error: 'Missing required IPN parameters.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const expectedHash = await sha256Hex(
    buildValidationHashInput({ basketId, securedKey, merchantId, errCode })
  );

  if (!timingSafeEqualStr(expectedHash, receivedHash)) {
    return new Response(JSON.stringify({ error: 'Invalid PayFast validation hash.' }), {
      status: 403,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const paymentStatus = errCode === '000' ? 'paid' : 'failed';

  await fetch(`${supabaseUrl}/rest/v1/orders?basket_id=eq.${encodeURIComponent(basketId)}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      apikey: serviceRoleKey,
      Authorization: `Bearer ${serviceRoleKey}`,
      Prefer: 'return=minimal',
    },
    body: JSON.stringify({
      payment_status: paymentStatus,
      payfast_transaction_id: transactionId || null,
      payfast_err_code: errCode,
      updated_at: new Date().toISOString(),
    }),
  });

  return new Response(JSON.stringify({ ok: true, basketId, paymentStatus }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
});
