import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALL_PC_PARTS,
  FANATEC_PRODUCTS,
  MOZA_PRODUCTS,
  SIM_GEAR_PRODUCTS,
  STARTER_PRESETS,
} from '../data/catalog';
import { resolveItemDetail } from './itemDetails';
import {
  buildItemDetailPath,
  getParentRouteForItem,
  parseLocationFromPathname,
} from './routes';

test('route parser round-trips PC part, starter preset, sim-gear page, and sim detail URLs', () => {
  assert.deepEqual(parseLocationFromPathname('/sim-gear'), {
    route: 'sim-gear',
    itemTarget: null,
  });

  const partTarget = { kind: 'part' as const, category: 'cpu' as const, id: 'i5-12400f' };
  const partPath = buildItemDetailPath(partTarget);
  assert.equal(partPath, '/item/part/cpu/i5-12400f');
  assert.deepEqual(parseLocationFromPathname(partPath), {
    route: 'item',
    itemTarget: partTarget,
  });

  const presetTarget = { kind: 'preset' as const, id: 'tier-4-flagship' };
  const presetPath = buildItemDetailPath(presetTarget);
  assert.equal(presetPath, '/item/preset/tier-4-flagship');
  assert.deepEqual(parseLocationFromPathname(presetPath), {
    route: 'item',
    itemTarget: presetTarget,
  });

  const simTarget = { kind: 'sim' as const, id: 'fanatec-csl-dd-8nm-gt3-bundle' };
  const simPath = buildItemDetailPath(simTarget);
  assert.equal(simPath, '/item/sim/fanatec-csl-dd-8nm-gt3-bundle');
  assert.deepEqual(parseLocationFromPathname(simPath), {
    route: 'item',
    itemTarget: simTarget,
  });

  // Backwards-compatible legacy /item/moza/:id URL alias
  assert.deepEqual(parseLocationFromPathname('/item/moza/moza-r5-bundle'), {
    route: 'item',
    itemTarget: { kind: 'sim', id: 'moza-r5-bundle' },
  });

  assert.deepEqual(parseLocationFromPathname('/item/invalid/foo'), {
    route: 'item',
    itemTarget: null,
  });
});

test('resolveItemDetail returns complete scrollable specs for every catalog PC part', () => {
  for (const part of ALL_PC_PARTS) {
    const detail = resolveItemDetail({ kind: 'part', category: part.category, id: part.id });
    assert.ok(detail, `Expected detail for ${part.category}:${part.id}`);
    assert.equal(detail.available, true);
    assert.equal(detail.pricePkr, part.pricePkr);
    assert.ok(detail.specifications.length >= 5, `Specs missing for ${part.id}`);
    assert.ok(detail.highlights.length >= 3, `Highlights missing for ${part.id}`);
    assert.ok(detail.whatsIncluded.length >= 2, `Included items missing for ${part.id}`);
    assert.ok(detail.compatibleItems.length >= 1, `Compatible pairings missing for ${part.id}`);
  }
});

test('CPU detail only recommends motherboards with matching socket', () => {
  const ultraDetail = resolveItemDetail({
    kind: 'part',
    category: 'cpu',
    id: 'ultra-7-265kf',
  });
  assert.ok(ultraDetail);
  const compatBoards = ultraDetail.compatibleItems.filter(
    (item) => item.target.kind === 'part' && item.target.category === 'motherboard'
  );
  assert.ok(compatBoards.length >= 2);
  for (const board of compatBoards) {
    assert.ok(
      board.meta.includes('LGA1851'),
      `Expected LGA1851 board for Ultra 7 265KF, got ${board.meta}`
    );
  }
});

test('starter preset detail resolves all 7 itemized components and verifies compatibility', () => {
  for (const preset of STARTER_PRESETS) {
    const detail = resolveItemDetail({ kind: 'preset', id: preset.id });
    assert.ok(detail);
    assert.equal(detail.kind, 'preset');
    assert.equal(detail.available, true);
    assert.equal(detail.presetBreakdown?.length, 7);
    assert.equal(detail.presetCompatible, true);
    assert.equal(detail.relatedItems.length, STARTER_PRESETS.length - 1);
  }
});

test('Moza Racing and Fanatec sim gear are all marked unavailable with 4-slot galleries and parent /sim-gear', () => {
  assert.equal(MOZA_PRODUCTS.length, 3);
  assert.equal(FANATEC_PRODUCTS.length, 3);
  assert.equal(SIM_GEAR_PRODUCTS.length, 6);

  for (const product of SIM_GEAR_PRODUCTS) {
    assert.equal(product.available, false, `Expected ${product.id} to be unavailable`);
    assert.equal(product.availabilityLabel, 'Unavailable');

    const detail = resolveItemDetail({ kind: 'sim', id: product.id });
    assert.ok(detail);
    assert.equal(detail.kind, 'sim');
    assert.equal(detail.available, false);
    assert.equal(detail.pricePkr, product.pricePkr);
    assert.ok(detail.kicker.includes('Unavailable'));
    assert.ok(detail.specifications.some((s) => s.label === 'Status' && s.value === 'Unavailable'));
    assert.equal(detail.relatedItems.length, 3);
    assert.equal(getParentRouteForItem(detail.target).route, 'sim-gear');

    assert.equal(product.gallery.length, 4, `Expected 4 gallery slots for ${product.id}`);
    for (const slide of product.gallery) {
      assert.ok(slide.url.startsWith('/src/assets/images/'));
      assert.ok(slide.alt.length > 5);
      assert.ok(slide.label.length > 2);
    }
  }
});

test('unknown product target safely resolves to null', () => {
  assert.equal(
    resolveItemDetail({ kind: 'part', category: 'cpu', id: 'does-not-exist' }),
    null
  );
  assert.equal(resolveItemDetail({ kind: 'preset', id: 'does-not-exist' }), null);
  assert.equal(resolveItemDetail({ kind: 'sim', id: 'does-not-exist' }), null);
});
