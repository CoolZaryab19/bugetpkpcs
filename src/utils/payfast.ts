import {
  BuildSelection,
  CASE_COOLER_OPTIONS,
  CPU_OPTIONS,
  findCatalogPcPart,
  findSimGearProduct,
  GPU_OPTIONS,
  MOTHERBOARD_OPTIONS,
  PcPartCategory,
  PSU_OPTIONS,
  RAM_OPTIONS,
  SSD_OPTIONS,
  STARTER_PRESETS,
} from '../data/catalog';
import {
  calculateBuildTotal,
  formatPKR,
  getStarterPresetSellingPrice,
  resolveBuildParts,
  validateBuildCompatibility,
} from './configurator';

export type PayFastEnv = 'sandbox' | 'production';
export type CheckoutOrderType = 'custom_pc' | 'moza_bundle' | 'cart';
export type DeliveryCity = 'Islamabad' | 'Rawalpindi';

export interface CustomerCheckoutInfo {
  fullName: string;
  email: string;
  phone: string;
  city: DeliveryCity;
  address: string;
  notes?: string;
}

export interface CheckoutLineItem {
  category: string;
  name: string;
  quantity: number;
  unitPricePkr: number;
  pricePkr: number;
}

export type CartOrderInput =
  | {
      kind: 'preset_pc';
      presetId: string;
      quantity: number;
    }
  | {
      kind: 'custom_pc';
      selection: BuildSelection;
      quantity: number;
    }
  | {
      kind: 'moza_bundle';
      mozaProductId: string;
      quantity: number;
    }
  | {
      kind: 'pc_part';
      partCategory: PcPartCategory;
      partId: string;
      quantity: number;
    };

export interface CheckoutOrderRequest {
  orderType?: CheckoutOrderType;
  cartItems?: CartOrderInput[];
  selection?: BuildSelection;
  mozaProductId?: string;
  customer: CustomerCheckoutInfo;
}

export interface VerifiedCheckoutOrder {
  orderType: CheckoutOrderType;
  title: string;
  subtitle: string;
  items: CheckoutLineItem[];
  totalPkr: number;
  customer: CustomerCheckoutInfo;
}

export interface PayFastFormFields {
  CURRENCY_CODE: 'PKR';
  MERCHANT_ID: string;
  MERCHANT_NAME: string;
  TOKEN: string;
  BASKET_ID: string;
  TXNAMT: string;
  ORDER_DATE: string;
  SUCCESS_URL: string;
  FAILURE_URL: string;
  CHECKOUT_URL: string;
  CUSTOMER_EMAIL_ADDRESS: string;
  CUSTOMER_MOBILE_NO: string;
  SIGNATURE: string;
  VERSION: string;
  TXNDESC: string;
  PROCCODE: string;
  TRAN_TYPE: string;
  STORE_ID: string;
}

export interface CheckoutApiResponse {
  mode: 'live_redirect' | 'preview_ready';
  basketId: string;
  totalPkr: number;
  formattedTotal: string;
  title: string;
  payfastEnv: PayFastEnv;
  actionUrl: string;
  fields?: PayFastFormFields;
  persistedToSupabase: boolean;
  message: string;
}

export const PAYFAST_ENDPOINTS: Record<
  PayFastEnv,
  { tokenUrl: string; postTransactionUrl: string }
> = {
  sandbox: {
    tokenUrl: 'https://ipguat.apps.net.pk/Ecommerce/api/Transaction/GetAccessToken',
    postTransactionUrl:
      'https://ipguat.apps.net.pk/Ecommerce/api/Transaction/PostTransaction',
  },
  production: {
    tokenUrl: 'https://ipg1.apps.net.pk/Ecommerce/api/Transaction/GetAccessToken',
    postTransactionUrl:
      'https://ipg1.apps.net.pk/Ecommerce/api/Transaction/PostTransaction',
  },
};

export const ALLOWED_PAYFAST_ACTION_URLS = new Set<string>([
  PAYFAST_ENDPOINTS.sandbox.postTransactionUrl,
  PAYFAST_ENDPOINTS.production.postTransactionUrl,
]);

export function isAllowedPayFastActionUrl(url: string): boolean {
  return ALLOWED_PAYFAST_ACTION_URLS.has(url);
}

export function normalizePayFastEnv(raw?: string): PayFastEnv {
  return raw?.trim().toLowerCase() === 'production' ? 'production' : 'sandbox';
}

export function sanitizeField(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[\r\n\t]+/g, ' ').trim().slice(0, maxLength);
}

export function normalizePakistaniPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('92') && digits.length === 12) {
    return `0${digits.slice(2)}`;
  }
  return digits;
}

export function validateCustomerInfo(
  raw: Partial<CustomerCheckoutInfo> | undefined
):
  | { valid: true; data: CustomerCheckoutInfo }
  | { valid: false; errors: Record<string, string> } {
  const errors: Record<string, string> = {};

  const fullName = sanitizeField(raw?.fullName, 80);
  const email = sanitizeField(raw?.email, 120).toLowerCase();
  const phoneRaw = sanitizeField(raw?.phone, 24);
  const phone = normalizePakistaniPhone(phoneRaw);
  const cityRaw = sanitizeField(raw?.city, 30);
  const address = sanitizeField(raw?.address, 240);
  const notes = sanitizeField(raw?.notes, 240);

  if (fullName.length < 3) {
    errors.fullName = 'Please enter your full name (at least 3 characters).';
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = 'Please enter a valid email address for your PayFast receipt.';
  }

  if (!/^03\d{9}$/.test(phone)) {
    errors.phone = 'Enter a valid 11-digit Pakistani mobile number (e.g. 03001234567).';
  }

  const city: DeliveryCity | null =
    cityRaw === 'Islamabad' || cityRaw === 'Rawalpindi' ? cityRaw : null;
  if (!city) {
    errors.city = 'Delivery is currently available for Islamabad and Rawalpindi.';
  }

  if (address.length < 8) {
    errors.address = 'Please provide your sector/phase and street address.';
  }

  if (Object.keys(errors).length > 0 || !city) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    data: {
      fullName,
      email,
      phone,
      city,
      address,
      ...(notes ? { notes } : {}),
    },
  };
}

function validateSelectionIdsAndCompatibility(
  s: BuildSelection | undefined
): { ok: true } | { ok: false; error: string } {
  if (!s) {
    return { ok: false, error: 'Custom PC part selection is missing.' };
  }
  const validCpu = CPU_OPTIONS.some((c) => c.id === s.cpuId);
  const validBoard = MOTHERBOARD_OPTIONS.some((m) => m.id === s.motherboardId);
  const validGpu = GPU_OPTIONS.some((g) => g.id === s.gpuId);
  const validRam = RAM_OPTIONS.some((r) => r.id === s.ramId);
  const validSsd = SSD_OPTIONS.some((d) => d.id === s.ssdId);
  const validPsu = PSU_OPTIONS.some((p) => p.id === s.psuId);
  const validCase = CASE_COOLER_OPTIONS.some((c) => c.id === s.caseCoolerId);

  if (!validCpu || !validBoard || !validGpu || !validRam || !validSsd || !validPsu || !validCase) {
    return { ok: false, error: 'One or more selected PC components are invalid.' };
  }

  const blockingErrors = validateBuildCompatibility(s).filter((i) => i.severity === 'error');
  if (blockingErrors.length > 0) {
    return {
      ok: false,
      error: `Please resolve hardware compatibility errors before checkout: ${blockingErrors
        .map((e) => e.title)
        .join(', ')}.`,
    };
  }
  return { ok: true };
}

function normalizeQuantity(raw: unknown): number | null {
  if (typeof raw !== 'number' || !Number.isInteger(raw) || raw < 1 || raw > 10) {
    return null;
  }
  return raw;
}

export function verifyAndPriceOrder(
  payload: CheckoutOrderRequest
):
  | { ok: true; order: VerifiedCheckoutOrder }
  | { ok: false; error: string; fieldErrors?: Record<string, string> } {
  const customerCheck = validateCustomerInfo(payload?.customer);
  if (!customerCheck.valid) {
    return {
      ok: false,
      error: 'Please correct the highlighted customer details.',
      fieldErrors: customerCheck.errors,
    };
  }

  // Normalize single-item legacy payloads into cartItems array
  let normalizedItems: CartOrderInput[] = [];
  if (Array.isArray(payload.cartItems) && payload.cartItems.length > 0) {
    normalizedItems = payload.cartItems;
  } else if (payload.orderType === 'moza_bundle' && payload.mozaProductId) {
    normalizedItems = [
      { kind: 'moza_bundle', mozaProductId: payload.mozaProductId, quantity: 1 },
    ];
  } else if (payload.orderType === 'custom_pc' && payload.selection) {
    normalizedItems = [
      { kind: 'custom_pc', selection: payload.selection, quantity: 1 },
    ];
  }

  if (normalizedItems.length === 0 || normalizedItems.length > 20) {
    return { ok: false, error: 'Your checkout cart is empty or exceeds the item limit.' };
  }

  const lineItems: CheckoutLineItem[] = [];
  let grandTotalPkr = 0;
  let hasPc = false;
  let hasMoza = false;
  let hasPart = false;

  for (const entry of normalizedItems) {
    const qty = normalizeQuantity(entry?.quantity);
    if (!qty) {
      return { ok: false, error: 'Item quantity must be a whole number between 1 and 10.' };
    }

    if (entry.kind === 'preset_pc') {
      const preset = STARTER_PRESETS.find((p) => p.id === entry.presetId);
      if (!preset) {
        return { ok: false, error: 'One of the starter PC builds was not found in the catalog.' };
      }
      const unitPrice = getStarterPresetSellingPrice(preset);
      const lineTotal = unitPrice * qty;
      grandTotalPkr += lineTotal;
      hasPc = true;
      lineItems.push({
        category: 'Pre-Configured PC',
        name: `${preset.name} (${preset.tierLabel})`,
        quantity: qty,
        unitPricePkr: unitPrice,
        pricePkr: lineTotal,
      });
    } else if (entry.kind === 'custom_pc') {
      const check = validateSelectionIdsAndCompatibility(entry.selection);
      if (!check.ok) {
        return { ok: false, error: check.error };
      }
      const parts = resolveBuildParts(entry.selection);
      const unitPrice = calculateBuildTotal(entry.selection);
      const lineTotal = unitPrice * qty;
      grandTotalPkr += lineTotal;
      hasPc = true;
      lineItems.push({
        category: 'Custom PC Build',
        name: `${parts.cpu.shortName} + ${parts.gpu.shortName} + ${parts.ram.name}`,
        quantity: qty,
        unitPricePkr: unitPrice,
        pricePkr: lineTotal,
      });
    } else if (entry.kind === 'moza_bundle') {
      const product = findSimGearProduct(entry.mozaProductId);
      if (!product) {
        return { ok: false, error: 'Selected sim racing item was not found in the catalog.' };
      }
      if (!product.available) {
        return {
          ok: false,
          error: `${product.name} is currently unavailable for ordering.`,
        };
      }
      const lineTotal = product.pricePkr * qty;
      grandTotalPkr += lineTotal;
      hasMoza = true;
      lineItems.push({
        category: `${product.brand} DDP Pre-Order`,
        name: `${product.name} (${product.subtitle})`,
        quantity: qty,
        unitPricePkr: product.pricePkr,
        pricePkr: lineTotal,
      });
    } else if (entry.kind === 'pc_part') {
      const part = findCatalogPcPart(entry.partCategory, entry.partId);
      if (!part) {
        return { ok: false, error: 'One of the selected PC parts was not found in the catalog.' };
      }
      const lineTotal = part.pricePkr * qty;
      grandTotalPkr += lineTotal;
      hasPart = true;
      lineItems.push({
        category: part.categoryLabel,
        name: part.name,
        quantity: qty,
        unitPricePkr: part.pricePkr,
        pricePkr: lineTotal,
      });
    } else {
      return { ok: false, error: 'Unsupported cart item type.' };
    }
  }

  const totalUnits = lineItems.reduce((sum, item) => sum + item.quantity, 0);
  const orderType: CheckoutOrderType =
    hasPart || (hasPc && hasMoza) ? 'cart' : hasPc ? 'custom_pc' : 'moza_bundle';

  const title =
    lineItems.length === 1 && lineItems[0].quantity === 1
      ? lineItems[0].name
      : `BudgetPK PCs Order (${totalUnits} ${totalUnits === 1 ? 'item' : 'items'})`;

  const subtitle = hasPc
    ? 'Includes Free Assembly, Cable Management, Windows Setup & Thermal QA'
    : hasMoza && !hasPart
    ? 'Customs-Cleared DDP Sea Cargo Pre-Order · Islamabad & Rawalpindi'
    : 'Wholesale PC Components · Official Local Warranties Included';

  return {
    ok: true,
    order: {
      orderType,
      title,
      subtitle,
      items: lineItems,
      totalPkr: grandTotalPkr,
      customer: customerCheck.data,
    },
  };
}

export function generateBasketId(now = new Date(), randomHex?: string): string {
  const y = now.getFullYear().toString().slice(-2);
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const suffix =
    randomHex ??
    Math.floor(Math.random() * 0xffffff)
      .toString(16)
      .padStart(6, '0')
      .toUpperCase();
  return `BPK-${y}${m}${d}-${suffix.toUpperCase()}`;
}

export function formatPayFastOrderDate(now = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(
    now.getHours()
  )}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
}

export function buildPayFastPostFields(params: {
  merchantId: string;
  token: string;
  basketId: string;
  order: VerifiedCheckoutOrder;
  appOrigin: string;
  ipnUrl: string;
  now?: Date;
}): PayFastFormFields {
  const cleanOrigin = params.appOrigin.replace(/\/+$/, '');
  const encodedBasket = encodeURIComponent(params.basketId);

  return {
    CURRENCY_CODE: 'PKR',
    MERCHANT_ID: params.merchantId,
    MERCHANT_NAME: 'BudgetPK PCs',
    TOKEN: params.token,
    BASKET_ID: params.basketId,
    TXNAMT: params.order.totalPkr.toFixed(2),
    ORDER_DATE: formatPayFastOrderDate(params.now),
    SUCCESS_URL: `${cleanOrigin}/?checkout=success&basket_id=${encodedBasket}`,
    FAILURE_URL: `${cleanOrigin}/?checkout=failed&basket_id=${encodedBasket}`,
    CHECKOUT_URL: params.ipnUrl,
    CUSTOMER_EMAIL_ADDRESS: params.order.customer.email,
    CUSTOMER_MOBILE_NO: params.order.customer.phone,
    SIGNATURE: `BPK-${params.basketId}`,
    VERSION: 'BUDGETPK-1.0',
    TXNDESC: `${params.order.title} (${formatPKR(params.order.totalPkr)})`.slice(0, 120),
    PROCCODE: '00',
    TRAN_TYPE: 'ECOMM_PURCHASE',
    STORE_ID: '',
  };
}

export function buildValidationHashInput(params: {
  basketId: string;
  securedKey: string;
  merchantId: string;
  errCode: string;
}): string {
  return `${params.basketId}|${params.securedKey}|${params.merchantId}|${params.errCode}`;
}
