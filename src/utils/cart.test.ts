import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addOrIncrementCartItem,
  createCustomPcCartItem,
  createMozaCartItem,
  createPcPartCartItem,
  createPresetCartItem,
  getCartSubtotalPkr,
  getCartTotalCount,
  removeCartItem,
  updateCartItemQuantity,
} from './cart';
import { GPU_OPTIONS, SSD_OPTIONS, STARTER_PRESETS } from '../data/catalog';
import { calculateBuildTotal, getStarterPresetSellingPrice } from './configurator';

test('adds preset builds and custom PCs to cart, blocks unavailable sim gear, and tracks counts & PKR totals', () => {
  const tier1Amd = createPresetCartItem('tier-1-entry-1080p');
  const tier2Max = createPresetCartItem('tier-2-1440p-sweet-spot', {
    cpuConfigId: 't2-intel-14700k',
    caseOptionId: 't2-corsair-3500x',
    variantId: 't2-5070ti-64gb',
  });
  assert.ok(tier1Amd);
  assert.ok(tier2Max);
  assert.equal(tier1Amd.unitPricePkr, 416000);
  assert.equal(tier2Max.unitPricePkr, 1049000);
  assert.ok(tier2Max.title.includes('Intel'));

  // All Moza and Fanatec sim racing gear is currently unavailable and cannot be added to cart
  assert.equal(createMozaCartItem('moza-r5-bundle'), null);
  assert.equal(createMozaCartItem('fanatec-csl-dd-8nm-gt3-bundle'), null);

  const expectedTier1 = getStarterPresetSellingPrice(STARTER_PRESETS[0]);
  const expectedTier2Max = getStarterPresetSellingPrice(STARTER_PRESETS[1], 't2-5070ti-64gb');

  let cart = addOrIncrementCartItem([], tier1Amd);
  assert.equal(getCartTotalCount(cart), 1);
  assert.equal(getCartSubtotalPkr(cart), expectedTier1);

  // Adding same preset increments quantity rather than duplicating row
  cart = addOrIncrementCartItem(cart, tier1Amd);
  assert.equal(cart.length, 1);
  assert.equal(getCartTotalCount(cart), 2);
  assert.equal(getCartSubtotalPkr(cart), expectedTier1 * 2);

  // Adding second preset adds second row
  cart = addOrIncrementCartItem(cart, tier2Max);
  assert.equal(cart.length, 2);
  assert.equal(getCartTotalCount(cart), 3);
  assert.equal(getCartSubtotalPkr(cart), expectedTier1 * 2 + expectedTier2Max);

  // Decrementing & removing
  cart = updateCartItemQuantity(cart, tier1Amd.id, 1);
  assert.equal(getCartSubtotalPkr(cart), expectedTier1 + expectedTier2Max);

  cart = removeCartItem(cart, tier2Max.id);
  assert.equal(cart.length, 1);
  assert.equal(getCartSubtotalPkr(cart), expectedTier1);
});

test('creates custom PC cart item with distinct ID when modified from a preset', () => {
  const base = STARTER_PRESETS[0].selection;
  const baseTotal = calculateBuildTotal(base);
  const ssd1tb = SSD_OPTIONS.find((s) => s.id === '1tb-gen4-nvme')!.pricePkr;
  const ssd2tb = SSD_OPTIONS.find((s) => s.id === '2tb-gen4-nvme')!.pricePkr;
  const customized = createCustomPcCartItem({
    ...base,
    ssdId: '2tb-gen4-nvme',
  });
  assert.equal(customized.kind, 'custom_pc');
  assert.equal(customized.unitPricePkr, baseTotal - ssd1tb + ssd2tb);
});

test('adds individual PC parts to cart with live wholesale PKR pricing', () => {
  const gpu = GPU_OPTIONS.find((g) => g.id === 'rx-9060-xt-16gb')!;
  const partItem = createPcPartCartItem('gpu', gpu.id);
  assert.ok(partItem);
  assert.equal(partItem.kind, 'pc_part');
  assert.equal(partItem.unitPricePkr, gpu.pricePkr);

  let cart = addOrIncrementCartItem([], partItem);
  cart = addOrIncrementCartItem(cart, partItem);
  assert.equal(getCartTotalCount(cart), 2);
  assert.equal(getCartSubtotalPkr(cart), gpu.pricePkr * 2);

  assert.equal(createPcPartCartItem('cpu', 'i3-12100f'), null);
});
