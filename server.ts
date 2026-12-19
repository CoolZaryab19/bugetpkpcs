import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import { formatPKR } from './src/utils/configurator.ts';
import {
  buildPayFastPostFields,
  buildValidationHashInput,
  CheckoutApiResponse,
  CheckoutOrderRequest,
  generateBasketId,
  normalizePayFastEnv,
  PAYFAST_ENDPOINTS,
  sanitizeField,
  VerifiedCheckoutOrder,
  verifyAndPriceOrder,
} from './src/utils/payfast.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function getSafeSupabaseBaseUrl(): string | null {
  const raw = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').trim();
  if (!raw) return null;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== 'https:') return null;
    if (
      parsed.hostname === 'localhost' ||
      parsed.hostname === '127.0.0.1' ||
      parsed.hostname.endsWith('.internal')
    ) {
      return null;
    }
    return parsed.origin;
  } catch {
    return null;
  }
}

async function persistOrderToSupabase(
  basketId: string,
  order: VerifiedCheckoutOrder,
  payfastEnv: string
): Promise<boolean> {
  const supabaseOrigin = getSafeSupabaseBaseUrl();
  const serviceRoleKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  if (!supabaseOrigin || !serviceRoleKey) {
    return false;
  }

  try {
    const response = await fetch(`${supabaseOrigin}/rest/v1/orders`, {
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
    return response.ok;
  } catch (err) {
    console.error('[Supabase] Failed to insert pending order:', err);
    return false;
  }
}

async function updateSupabaseOrderStatus(params: {
  basketId: string;
  paymentStatus: 'paid' | 'failed';
  transactionId: string;
  errCode: string;
}): Promise<boolean> {
  const supabaseOrigin = getSafeSupabaseBaseUrl();
  const serviceRoleKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  if (!supabaseOrigin || !serviceRoleKey) {
    return false;
  }

  try {
    const url = `${supabaseOrigin}/rest/v1/orders?basket_id=eq.${encodeURIComponent(
      params.basketId
    )}`;
    const response = await fetch(url, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        apikey: serviceRoleKey,
        Authorization: `Bearer ${serviceRoleKey}`,
        Prefer: 'return=minimal',
      },
      body: JSON.stringify({
        payment_status: params.paymentStatus,
        payfast_transaction_id: params.transactionId || null,
        payfast_err_code: params.errCode || null,
        updated_at: new Date().toISOString(),
      }),
    });
    return response.ok;
  } catch (err) {
    console.error('[Supabase] Failed to update order status:', err);
    return false;
  }
}

function resolvePublicAppOrigin(req: express.Request): string {
  const configured = (process.env.APP_URL || '').trim();
  if (configured && configured !== 'MY_APP_URL') {
    try {
      const parsed = new URL(configured);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        return parsed.origin;
      }
    } catch {
      // Fall through to request host
    }
  }
  const proto = req.protocol === 'https' ? 'https' : 'http';
  const host = req.get('host') || 'localhost:3000';
  return `${proto}://${host}`;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '64kb' }));
  app.use(express.urlencoded({ extended: false, limit: '64kb' }));

  // POST /api/payfast/checkout — Server-authoritative PayFast Pakistan session creation
  app.post('/api/payfast/checkout', async (req, res) => {
    const payload = req.body as CheckoutOrderRequest;
    const verification = verifyAndPriceOrder(payload);

    if (!verification.ok) {
      res.status(400).json({
        error: verification.error,
        fieldErrors: verification.fieldErrors,
      });
      return;
    }

    const order = verification.order;
    const payfastEnv = normalizePayFastEnv(process.env.PAYFAST_ENV);
    const endpoints = PAYFAST_ENDPOINTS[payfastEnv];
    const basketId = generateBasketId(new Date(), crypto.randomBytes(3).toString('hex'));

    const persistedToSupabase = await persistOrderToSupabase(basketId, order, payfastEnv);

    const merchantId = (process.env.PAYFAST_MERCHANT_ID || '').trim();
    const securedKey = (process.env.PAYFAST_SECURED_KEY || '').trim();

    if (!merchantId || !securedKey) {
      const previewResponse: CheckoutApiResponse = {
        mode: 'preview_ready',
        basketId,
        totalPkr: order.totalPkr,
        formattedTotal: formatPKR(order.totalPkr),
        title: order.title,
        payfastEnv,
        actionUrl: endpoints.postTransactionUrl,
        persistedToSupabase,
        message:
          'Order verified on server. Add PAYFAST_MERCHANT_ID and PAYFAST_SECURED_KEY in your Supabase Edge Function secrets or server environment to activate live PayFast redirects.',
      };
      res.status(200).json(previewResponse);
      return;
    }

    try {
      const tokenParams = new URLSearchParams({
        MERCHANT_ID: merchantId,
        SECURED_KEY: securedKey,
        BASKET_ID: basketId,
        TXNAMT: order.totalPkr.toFixed(2),
        CURRENCY_CODE: 'PKR',
      });

      const tokenResp = await fetch(endpoints.tokenUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: tokenParams.toString(),
      });

      if (!tokenResp.ok) {
        res.status(502).json({
          error: 'PayFast gateway rejected the token request. Please verify merchant credentials.',
        });
        return;
      }

      const tokenJson = (await tokenResp.json()) as {
        ACCESS_TOKEN?: string;
        access_token?: string;
      };
      const accessToken = tokenJson.ACCESS_TOKEN || tokenJson.access_token || '';

      if (!accessToken) {
        res.status(502).json({
          error: 'PayFast did not return a valid session token. Please try again shortly.',
        });
        return;
      }

      const appOrigin = resolvePublicAppOrigin(req);
      const ipnUrl = `${appOrigin}/api/payfast/ipn`;
      const fields = buildPayFastPostFields({
        merchantId,
        token: accessToken,
        basketId,
        order,
        appOrigin,
        ipnUrl,
      });

      const liveResponse: CheckoutApiResponse = {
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
      };

      res.status(200).json(liveResponse);
    } catch (err) {
      console.error('[PayFast] Token request error:', err);
      res.status(502).json({
        error: 'Unable to reach PayFast Pakistan right now. Please try again in a moment.',
      });
    }
  });

  // POST /api/payfast/ipn — Server-side PayFast IPN signature verification
  app.post('/api/payfast/ipn', async (req, res) => {
    const merchantId = (process.env.PAYFAST_MERCHANT_ID || '').trim();
    const securedKey = (process.env.PAYFAST_SECURED_KEY || '').trim();

    if (!merchantId || !securedKey) {
      res.status(503).json({ error: 'PayFast credentials are not configured on the server.' });
      return;
    }

    const basketId = sanitizeField(req.body?.basket_id, 64);
    const errCode = sanitizeField(req.body?.err_code, 16);
    const receivedHash = sanitizeField(req.body?.validation_hash, 128).toLowerCase();
    const transactionId = sanitizeField(req.body?.transaction_id, 64);

    if (!basketId || !errCode || !receivedHash) {
      res.status(400).json({ error: 'Missing required PayFast IPN fields.' });
      return;
    }

    const expectedHash = crypto
      .createHash('sha256')
      .update(
        buildValidationHashInput({
          basketId,
          securedKey,
          merchantId,
          errCode,
        })
      )
      .digest('hex')
      .toLowerCase();

    const expectedBuf = Buffer.from(expectedHash, 'utf8');
    const receivedBuf = Buffer.from(receivedHash, 'utf8');
    const signatureValid =
      expectedBuf.length === receivedBuf.length &&
      crypto.timingSafeEqual(expectedBuf, receivedBuf);

    if (!signatureValid) {
      res.status(403).json({ error: 'Invalid PayFast validation hash.' });
      return;
    }

    const paymentStatus = errCode === '000' ? 'paid' : 'failed';
    await updateSupabaseOrderStatus({
      basketId,
      paymentStatus,
      transactionId,
      errCode,
    });

    res.status(200).json({ ok: true, basketId, paymentStatus });
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`BudgetPK PCs server listening on http://0.0.0.0:${port}`);
  });
}

startServer();
