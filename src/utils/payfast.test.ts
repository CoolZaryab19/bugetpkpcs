import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { CPU_OPTIONS, MOZA_PRODUCTS, RAM_OPTIONS, STARTER_PRESETS } from '../data/catalog';
import { getStarterPresetSellingPrice } from './configurator';
import {
  buildPayFastPostFields,
  buildValidationHashInput,
  generateBasketId,
  isAllowedPayFastActionUrl,
  normalizePakistaniPhone,
  PAYFAST_ENDPOINTS,
  validateCustomerInfo,
  verifyAndPriceOrder,
} from './payfast';

const VALID_CUSTOMER = {
  fullName: 'Zaryab Ahmed',
  email: 'zaryab@budgetpkpcs.com',
  phone: '0300-1234567',
  city: 'Islamabad' as const,
  address: 'House 14, Street 6, Sector F-10/3, Islamabad',
};

test('validates Pakistani mobile numbers and normalizes +92 prefix', () => {
  assert.equal(normalizePakistaniPhone('+92 300 1234567'), '03001234567');
  assert.equal(normalizePakistaniPhone('0333-5551234'), '03335551234');

  const ok = validateCustomerInfo(VALID_CUSTOMER);
  assert.equal(ok.valid, true);
  if (ok.valid) {
    assert.equal(ok.data.phone, '03001234567');
    assert.equal(ok.data.city, 'Islamabad');
  }

  const bad = validateCustomerInfo({
    fullName: 'A',
    email: 'not-an-email',
    phone: '12345',
    city: 'Islamabad',
    address: 'short',
  });
  assert.equal(bad.valid, false);
  if (!bad.valid) {
    assert.ok(bad.errors.fullName);
    assert.ok(bad.errors.email);
    assert.ok(bad.errors.phone);
    assert.ok(bad.errors.address);
  }
});

test('computes authoritative multi-item PKR total for mixed cart (Preset PC + PC Part)', () => {
  const gpu = RAM_OPTIONS.find((r) => r.id === '32gb-ddr5-6000')!;
  const ok = verifyAndPriceOrder({
    orderType: 'cart',
    cartItems: [
      { kind: 'preset_pc', presetId: 'tier-1-entry-1080p', quantity: 2 },
      { kind: 'pc_part', partCategory: 'ram', partId: gpu.id, quantity: 1 },
    ],
    customer: VALID_CUSTOMER,
  });
  assert.equal(ok.ok, true);
  if (ok.ok) {
    const tier1Price = getStarterPresetSellingPrice(STARTER_PRESETS[0]);
    assert.equal(ok.order.orderType, 'cart');
    assert.equal(ok.order.totalPkr, tier1Price * 2 + gpu.pricePkr);
    assert.equal(ok.order.items.length, 2);
  }
});

test('rejects invalid quantities, empty carts, unavailable sim gear, and incompatible custom PCs', () => {
  const empty = verifyAndPriceOrder({
    orderType: 'cart',
    cartItems: [],
    customer: VALID_CUSTOMER,
  });
  assert.equal(empty.ok, false);

  const badQty = verifyAndPriceOrder({
    orderType: 'cart',
    cartItems: [{ kind: 'preset_pc', presetId: 'tier-1-entry-1080p', quantity: 0 }],
    customer: VALID_CUSTOMER,
  });
  assert.equal(badQty.ok, false);

  const preset = STARTER_PRESETS[3];
  const incompatible = verifyAndPriceOrder({
    orderType: 'cart',
    cartItems: [
      {
        kind: 'custom_pc',
        selection: { ...preset.selection, motherboardId: 'h610m-ddr4' },
        quantity: 1,
      },
    ],
    customer: VALID_CUSTOMER,
  });
  assert.equal(incompatible.ok, false);

  const unknownSim = verifyAndPriceOrder({
    orderType: 'moza_bundle',
    mozaProductId: 'fake-bundle',
    customer: VALID_CUSTOMER,
  });
  assert.equal(unknownSim.ok, false);

  const unavailableMoza = verifyAndPriceOrder({
    orderType: 'cart',
    cartItems: [{ kind: 'moza_bundle', mozaProductId: MOZA_PRODUCTS[0].id, quantity: 1 }],
    customer: VALID_CUSTOMER,
  });
  assert.equal(unavailableMoza.ok, false);

  const unavailableFanatec = verifyAndPriceOrder({
    orderType: 'cart',
    cartItems: [{ kind: 'moza_bundle', mozaProductId: 'fanatec-clubsport-dd-12nm', quantity: 1 }],
    customer: VALID_CUSTOMER,
  });
  assert.equal(unavailableFanatec.ok, false);
});

test('enforces strict PayFast action URL allowlist', () => {
  assert.equal(isAllowedPayFastActionUrl(PAYFAST_ENDPOINTS.sandbox.postTransactionUrl), true);
  assert.equal(isAllowedPayFastActionUrl(PAYFAST_ENDPOINTS.production.postTransactionUrl), true);
  assert.equal(isAllowedPayFastActionUrl('https://evil.example.com/pay'), false);
  assert.equal(isAllowedPayFastActionUrl('javascript:alert(1)'), false);
});

test('builds PayFast PostTransaction form fields and SHA-256 validation hash cleanly', () => {
  const preset = STARTER_PRESETS[0];
  const expectedTotal = getStarterPresetSellingPrice(preset);
  const res = verifyAndPriceOrder({
    orderType: 'cart',
    cartItems: [{ kind: 'preset_pc', presetId: preset.id, quantity: 1 }],
    customer: VALID_CUSTOMER,
  });
  assert.equal(res.ok, true);
  if (!res.ok) return;

  const basketId = generateBasketId(new Date('2026-01-15T10:00:00Z'), 'A1B2C3');
  assert.equal(basketId, 'BPK-260115-A1B2C3');

  const fields = buildPayFastPostFields({
    merchantId: '102',
    token: 'tok_test_123',
    basketId,
    order: res.order,
    appOrigin: 'https://budgetpkpcs.com',
    ipnUrl: 'https://budgetpkpcs.com/api/payfast/ipn',
  });

  assert.equal(fields.CURRENCY_CODE, 'PKR');
  assert.equal(fields.TXNAMT, expectedTotal.toFixed(2));
  assert.equal(fields.TOKEN, 'tok_test_123');
  assert.equal(fields.CUSTOMER_MOBILE_NO, '03001234567');
  assert.ok(fields.SUCCESS_URL.includes('checkout=success'));

  const hashInput = buildValidationHashInput({
    basketId,
    securedKey: 'test_secret_key',
    merchantId: '102',
    errCode: '000',
  });
  const hash = crypto.createHash('sha256').update(hashInput).digest('hex');
  assert.equal(hash.length, 64);
});

test('verifies and prices individual PC parts server-side and rejects removed/unknown parts', () => {
  const cpu = CPU_OPTIONS.find((c) => c.id === 'ultra-7-265kf')!;
  const ram = RAM_OPTIONS.find((r) => r.id === '32gb-ddr5-6000')!;

  const ok = verifyAndPriceOrder({
    orderType: 'cart',
    cartItems: [
      { kind: 'pc_part', partCategory: 'cpu', partId: cpu.id, quantity: 1 },
      { kind: 'pc_part', partCategory: 'ram', partId: ram.id, quantity: 2 },
    ],
    customer: VALID_CUSTOMER,
  });
  assert.equal(ok.ok, true);
  if (ok.ok) {
    assert.equal(ok.order.orderType, 'cart');
    assert.equal(ok.order.totalPkr, cpu.pricePkr + ram.pricePkr * 2);
    assert.equal(ok.order.items.length, 2);
  }

  const removedI3 = verifyAndPriceOrder({
    orderType: 'cart',
    cartItems: [{ kind: 'pc_part', partCategory: 'cpu', partId: 'i3-12100f', quantity: 1 }],
    customer: VALID_CUSTOMER,
  });
  assert.equal(removedI3.ok, false);
});
