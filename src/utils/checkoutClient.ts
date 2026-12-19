import {
  CheckoutApiResponse,
  CheckoutOrderRequest,
  isAllowedPayFastActionUrl,
  PayFastFormFields,
} from './payfast';

export interface CheckoutClientResult {
  ok: true;
  data: CheckoutApiResponse;
}

export interface CheckoutClientError {
  ok: false;
  error: string;
  fieldErrors?: Record<string, string>;
}

interface EndpointConfig {
  url: string;
  headers: Record<string, string>;
}

function getSupabaseEdgeEndpoint(): EndpointConfig | null {
  const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim();
  const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim();

  if (!supabaseUrl) return null;

  const cleanBase = supabaseUrl.replace(/\/+$/, '');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (supabaseAnonKey) {
    headers.apikey = supabaseAnonKey;
    headers.Authorization = `Bearer ${supabaseAnonKey}`;
  }
  return {
    url: `${cleanBase}/functions/v1/payfast-checkout`,
    headers,
  };
}

async function postCheckout(
  endpoint: EndpointConfig,
  payload: CheckoutOrderRequest
): Promise<{ status: number; json: (CheckoutApiResponse & { error?: string; fieldErrors?: Record<string, string> }) | null } | null> {
  try {
    const response = await fetch(endpoint.url, {
      method: 'POST',
      headers: endpoint.headers,
      body: JSON.stringify(payload),
    });
    const contentType = response.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      return { status: response.status, json: null };
    }
    const json = (await response.json().catch(() => null)) as
      | (CheckoutApiResponse & { error?: string; fieldErrors?: Record<string, string> })
      | null;
    return { status: response.status, json };
  } catch {
    return null;
  }
}

/**
 * Creates a PayFast checkout session:
 * - If VITE_PAYFAST_USE_EDGE_FUNCTION="true" and VITE_SUPABASE_URL is set, calls the
 *   Supabase Edge Function directly.
 * - Otherwise calls same-origin `/api/payfast/checkout` first (Express backend, which
 *   also persists to Supabase Postgres when configured) and falls back cleanly to the
 *   Supabase Edge Function on static-only hosts where `/api/*` is absent.
 */
export async function createPayFastCheckoutSession(
  payload: CheckoutOrderRequest
): Promise<CheckoutClientResult | CheckoutClientError> {
  const preferEdge =
    (import.meta.env.VITE_PAYFAST_USE_EDGE_FUNCTION as string | undefined)?.trim().toLowerCase() ===
    'true';
  const edgeEndpoint = getSupabaseEdgeEndpoint();
  const localEndpoint: EndpointConfig = {
    url: '/api/payfast/checkout',
    headers: { 'Content-Type': 'application/json' },
  };

  if (preferEdge && edgeEndpoint) {
    const edgeRes = await postCheckout(edgeEndpoint, payload);
    if (edgeRes?.json && edgeRes.status >= 200 && edgeRes.status < 300) {
      return { ok: true, data: edgeRes.json };
    }
    if (edgeRes?.json?.error) {
      return {
        ok: false,
        error: edgeRes.json.error,
        fieldErrors: edgeRes.json.fieldErrors,
      };
    }
  }

  const localRes = await postCheckout(localEndpoint, payload);
  if (localRes?.json) {
    if (localRes.status >= 200 && localRes.status < 300) {
      return { ok: true, data: localRes.json };
    }
    return {
      ok: false,
      error: localRes.json.error || 'Unable to initialize PayFast checkout. Please try again.',
      fieldErrors: localRes.json.fieldErrors,
    };
  }

  // Static hosting fallback (e.g. deployed frontend without Express server) -> Supabase Edge Function
  if (!preferEdge && edgeEndpoint) {
    const fallbackRes = await postCheckout(edgeEndpoint, payload);
    if (fallbackRes?.json) {
      if (fallbackRes.status >= 200 && fallbackRes.status < 300) {
        return { ok: true, data: fallbackRes.json };
      }
      return {
        ok: false,
        error:
          fallbackRes.json.error || 'Unable to initialize PayFast checkout. Please try again.',
        fieldErrors: fallbackRes.json.fieldErrors,
      };
    }
  }

  return {
    ok: false,
    error: 'Could not reach the checkout server. Please verify your connection and retry.',
  };
}

/**
 * Safely submits the signed POST form to PayFast Pakistan's official hosted checkout page.
 * Validates the target URL against the official PayFast Pakistan allowlist first.
 */
export function submitPayFastHostedForm(actionUrl: string, fields: PayFastFormFields): boolean {
  if (!isAllowedPayFastActionUrl(actionUrl)) {
    return false;
  }

  const form = document.createElement('form');
  form.method = 'POST';
  form.action = actionUrl;
  form.style.display = 'none';

  for (const [key, value] of Object.entries(fields)) {
    const input = document.createElement('input');
    input.type = 'hidden';
    input.name = key;
    input.value = String(value);
    form.appendChild(input);
  }

  document.body.appendChild(form);
  form.submit();
  return true;
}
