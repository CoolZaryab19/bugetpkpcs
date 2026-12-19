import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALL_PC_PARTS,
  CASE_COOLER_OPTIONS,
  CPU_OPTIONS,
  GPU_OPTIONS,
  MOZA_PRODUCTS,
  PRICING_MARKUP_PKR,
  RAM_OPTIONS,
  STARTER_PRESETS,
  STORE_CONFIG,
} from '../data/catalog';
import {
  buildCartOrderWhatsAppText,
  buildCartOrderWhatsAppUrl,
  buildMozaQuoteText,
  buildWhatsAppQuoteText,
  buildWhatsAppUrl,
  calculateBuildTotal,
  findMatchingPresetId,
  formatPKR,
  getStarterPresetSellingPrice,
  resolveStarterPresetConfig,
  validateBuildCompatibility,
} from './configurator';

test('formatPKR formats integer amounts with Rs. prefix and thousands separators', () => {
  assert.equal(formatPKR(115000), 'Rs. 115,000');
  assert.equal(formatPKR(0), 'Rs. 0');
  assert.equal(formatPKR(585000), 'Rs. 585,000');
});

test('all 4 starter build tiers and every AMD/Intel/case/variant combination are 100% compatible with exact PKR pricing', () => {
  assert.equal(STARTER_PRESETS.length, 4);
  assert.equal(getStarterPresetSellingPrice(STARTER_PRESETS[0]), 416000);
  assert.equal(getStarterPresetSellingPrice(STARTER_PRESETS[1], 't2-5070-32gb'), 719000);
  assert.equal(getStarterPresetSellingPrice(STARTER_PRESETS[1], 't2-5070ti-64gb'), 1049000);
  assert.equal(getStarterPresetSellingPrice(STARTER_PRESETS[2]), 1389000);
  assert.equal(getStarterPresetSellingPrice(STARTER_PRESETS[3]), 3309000);

  for (const preset of STARTER_PRESETS) {
    const baseIssues = validateBuildCompatibility(preset.selection);
    assert.equal(
      baseIssues.length,
      0,
      `Expected preset "${preset.name}" to have 0 issues, got: ${JSON.stringify(baseIssues)}`
    );
    assert.equal(findMatchingPresetId(preset.selection), preset.id);
    assert.ok(preset.cpuConfigs.some((c) => c.brand === 'AMD'));
    assert.ok(preset.cpuConfigs.some((c) => c.brand === 'Intel'));
    assert.equal(preset.caseOptions.length, 2);

    const variants = preset.priceVariants ?? [undefined];
    for (const cpuCfg of preset.cpuConfigs) {
      for (const caseOpt of preset.caseOptions) {
        for (const variant of variants) {
          const resolved = resolveStarterPresetConfig(preset, {
            cpuConfigId: cpuCfg.id,
            caseOptionId: caseOpt.id,
            variantId: variant?.id,
          });
          const comboIssues = validateBuildCompatibility(resolved.selection);
          assert.equal(
            comboIssues.length,
            0,
            `Expected ${preset.id}/${cpuCfg.id}/${caseOpt.id}/${variant?.id ?? 'base'} to have 0 issues, got: ${JSON.stringify(comboIssues)}`
          );
        }
      }
    }
  }
});

test('detects CPU and motherboard socket mismatch', () => {
  const issues = validateBuildCompatibility({
    cpuId: 'r7-7800x3d', // AM5
    motherboardId: 'h610m-ddr4', // LGA1700
    gpuId: 'rx-7600-8gb',
    ramId: '32gb-ddr5-6000',
    ssdId: '1tb-gen4-nvme',
    psuId: '750w-gold-atx31',
    caseCoolerId: 'airflow-mesh-air',
  });
  const codes = issues.map((i) => i.code);
  assert.ok(codes.includes('SOCKET_MISMATCH'));
  assert.ok(codes.includes('BOARD_RAM_MISMATCH'));
});

test('detects DDR4 RAM paired with AM5 DDR5 motherboard and CPU', () => {
  const issues = validateBuildCompatibility({
    cpuId: 'r5-7500f', // AM5 DDR5 only
    motherboardId: 'b650m-ddr5', // AM5 DDR5 only
    gpuId: 'rx-9060-xt-16gb',
    ramId: '16gb-ddr4-3200', // DDR4
    ssdId: '1tb-gen4-nvme',
    psuId: '650w-bronze',
    caseCoolerId: 'airflow-mesh-air',
  });
  const codes = issues.map((i) => i.code);
  assert.ok(codes.includes('BOARD_RAM_MISMATCH'));
  assert.ok(codes.includes('CPU_RAM_MISMATCH'));
  assert.ok(!codes.includes('SOCKET_MISMATCH'));
});

test('allows B760M DDR4/DDR5 with LGA1700 CPU and either DDR4 or DDR5 RAM', () => {
  const ddr4Issues = validateBuildCompatibility({
    cpuId: 'i5-14400f',
    motherboardId: 'b760m-dual',
    gpuId: 'rx-9060-xt-16gb',
    ramId: '16gb-ddr4-3200',
    ssdId: '1tb-gen4-nvme',
    psuId: '650w-bronze',
    caseCoolerId: 'airflow-mesh-air',
  });
  const ddr5Issues = validateBuildCompatibility({
    cpuId: 'i5-14400f',
    motherboardId: 'b760m-dual',
    gpuId: 'rx-9060-xt-16gb',
    ramId: '32gb-ddr5-6000',
    ssdId: '1tb-gen4-nvme',
    psuId: '650w-bronze',
    caseCoolerId: 'airflow-mesh-air',
  });
  assert.equal(ddr4Issues.length, 0);
  assert.equal(ddr5Issues.length, 0);
});

test('warns when PSU wattage is below selected GPU recommended wattage', () => {
  const issues = validateBuildCompatibility({
    cpuId: 'r7-7800x3d',
    motherboardId: 'b850-wifi-atx',
    gpuId: 'rtx-5070-ti-16gb', // needs 750W+
    ramId: '32gb-ddr5-6000',
    ssdId: '2tb-gen4-nvme',
    psuId: '650w-bronze', // 650W
    caseCoolerId: 'panoramic-glass-aio',
  });
  assert.equal(issues.length, 1);
  assert.equal(issues[0].code, 'PSU_UNDERPOWERED');
  assert.equal(issues[0].severity, 'warning');
});

test('generates properly URL-encoded WhatsApp links for custom builds and Moza bundles', () => {
  const preset = STARTER_PRESETS[3];
  const quote = buildWhatsAppQuoteText(preset.selection, preset.name);
  assert.ok(quote.includes('AMD Ryzen 9 9950X3D'));
  assert.ok(quote.includes('RTX 5090 32GB GDDR7'));
  assert.ok(quote.includes('FREE INCLUDED'));
  assert.ok(quote.includes(formatPKR(calculateBuildTotal(preset.selection))));

  const url = buildWhatsAppUrl(quote);
  assert.ok(url.startsWith(`https://wa.me/${STORE_CONFIG.whatsappNumber}?text=`));
  assert.ok(url.includes(encodeURIComponent('RTX 5090 32GB GDDR7')));

  const r3 = MOZA_PRODUCTS[0];
  const mozaQuote = buildMozaQuoteText(r3);
  assert.ok(mozaQuote.includes('Moza R3 Racing Bundle'));
  assert.ok(mozaQuote.includes('Rs. 115,000'));
});

test('supports Intel 12th/13th Gen Core and Intel Core Ultra LGA1851 compatibility checks', () => {
  // Intel Core i5-12600KF & i5-13600KF on LGA1700 B760M
  for (const cpuId of ['i5-12400f', 'i5-12600kf', 'i5-13400f', 'i5-13600kf', 'i7-13700kf']) {
    const issues = validateBuildCompatibility({
      cpuId,
      motherboardId: 'b760m-dual',
      gpuId: 'rx-9060-xt-16gb',
      ramId: '16gb-ddr5-6000',
      ssdId: '1tb-gen4-nvme',
      psuId: '650w-bronze',
      caseCoolerId: 'airflow-mesh-air',
    });
    assert.equal(issues.length, 0, `Expected ${cpuId} on B760M to be compatible`);
  }

  // Intel Core Ultra 7 265KF requires LGA1851 + DDR5
  const ultraValid = validateBuildCompatibility({
    cpuId: 'ultra-7-265kf',
    motherboardId: 'b860m-wifi-ddr5',
    gpuId: 'rx-9070-xt-16gb',
    ramId: '32gb-ddr5-6000',
    ssdId: '2tb-gen4-nvme',
    psuId: '750w-gold-atx31',
    caseCoolerId: 'panoramic-glass-aio',
  });
  assert.equal(ultraValid.length, 0);

  // Intel Core Ultra on LGA1700 + DDR4 should flag socket & RAM mismatches
  const ultraMismatch = validateBuildCompatibility({
    cpuId: 'ultra-5-245kf',
    motherboardId: 'b760m-dual',
    gpuId: 'rx-9060-xt-16gb',
    ramId: '16gb-ddr4-3200',
    ssdId: '1tb-gen4-nvme',
    psuId: '650w-bronze',
    caseCoolerId: 'airflow-mesh-air',
  });
  const mismatchCodes = ultraMismatch.map((i) => i.code);
  assert.ok(mismatchCodes.includes('SOCKET_MISMATCH'));
  assert.ok(mismatchCodes.includes('CPU_RAM_MISMATCH'));
});

test('supports expanded AMD Ryzen 5 and Ryzen 7 CPUs across AM4 and AM5', () => {
  for (const cpuId of ['r5-5600', 'r7-5700x', 'r7-5700x3d']) {
    const issues = validateBuildCompatibility({
      cpuId,
      motherboardId: 'b550m-ddr4',
      gpuId: 'rx-7600-8gb',
      ramId: '16gb-ddr4-3200',
      ssdId: '1tb-gen4-nvme',
      psuId: '650w-bronze',
      caseCoolerId: 'airflow-mesh-air',
    });
    assert.equal(issues.length, 0, `Expected ${cpuId} on B550M AM4 to be compatible`);
  }

  for (const cpuId of ['r5-7600', 'r5-9600x', 'r7-7700', 'r7-9700x', 'r7-9800x3d']) {
    const issues = validateBuildCompatibility({
      cpuId,
      motherboardId: 'b850-wifi-atx',
      gpuId: 'rx-9070-xt-16gb',
      ramId: '32gb-ddr5-6000',
      ssdId: '2tb-gen4-nvme',
      psuId: '850w-gold-atx31',
      caseCoolerId: 'panoramic-glass-aio',
    });
    assert.equal(issues.length, 0, `Expected ${cpuId} on B850 AM5 to be compatible`);
  }
});

test('enforces Pakistan market pricing with 0% RAM markup, +3000 CPU, +4000 Case & Cooler, and +3000 GPU', () => {
  assert.equal(PRICING_MARKUP_PKR.ram, 0);
  assert.equal(PRICING_MARKUP_PKR.cpu, 3000);
  assert.equal(PRICING_MARKUP_PKR.caseCooler, 4000);
  assert.equal(PRICING_MARKUP_PKR.gpu, 3000);

  for (const ram of RAM_OPTIONS) {
    assert.equal(ram.pricePkr, ram.marketPricePkr);
  }
  for (const cpu of CPU_OPTIONS) {
    assert.equal(cpu.pricePkr, cpu.marketPricePkr + 3000);
  }
  for (const cc of CASE_COOLER_OPTIONS) {
    assert.equal(cc.pricePkr, cc.marketPricePkr + 4000);
  }
  for (const gpu of GPU_OPTIONS) {
    assert.equal(gpu.pricePkr, gpu.marketPricePkr + 3000);
  }
});

test('removes Intel Core i3 completely from CPUs and starter presets', () => {
  const hasCoreI3Cpu = CPU_OPTIONS.some(
    (cpu) => cpu.id.includes('i3') || cpu.name.toLowerCase().includes('core i3')
  );
  assert.equal(hasCoreI3Cpu, false);

  const hasCoreI3Preset = STARTER_PRESETS.some(
    (preset) =>
      preset.selection.cpuId.includes('i3') ||
      preset.summary.toLowerCase().includes('i3') ||
      preset.highlights.some((h) => h.toLowerCase().includes('i3'))
  );
  assert.equal(hasCoreI3Preset, false);
  assert.equal(STARTER_PRESETS[0].selection.cpuId, 'r5-7600');
});

test('assigns CPU retail box photos, GPU card photos, and alt text across ALL_PC_PARTS', () => {
  const cpus = ALL_PC_PARTS.filter((part) => part.category === 'cpu');
  const gpus = ALL_PC_PARTS.filter((part) => part.category === 'gpu');
  const boards = ALL_PC_PARTS.filter((part) => part.category === 'motherboard');
  const cases = ALL_PC_PARTS.filter((part) => part.category === 'case_cooler');

  assert.equal(cpus.length, CPU_OPTIONS.length);
  for (const cpu of cpus) {
    assert.ok(
      cpu.imageUrl?.startsWith('/src/assets/images/'),
      `Expected CPU box image for ${cpu.id}, got ${cpu.imageUrl}`
    );
    assert.ok(cpu.imageAlt.toLowerCase().includes('box'));
  }
  assert.equal(
    cpus.find((cpu) => cpu.id === 'i5-12600kf')?.imageUrl,
    '/src/assets/images/regenerated_image_1797516061106.png'
  );
  assert.equal(
    cpus.find((cpu) => cpu.id === 'i7-12700kf')?.imageUrl,
    '/src/assets/images/regenerated_image_1797518261421.avif'
  );
  assert.equal(
    cpus.find((cpu) => cpu.id === 'i7-13700kf')?.imageUrl,
    '/src/assets/images/regenerated_image_1797518260264.avif'
  );
  assert.equal(
    cpus.find((cpu) => cpu.id === 'i7-14700kf')?.imageUrl,
    '/src/assets/images/regenerated_image_1797518259109.avif'
  );
  assert.equal(
    cpus.find((cpu) => cpu.id === 'ultra-5-225f')?.imageUrl,
    '/src/assets/images/regenerated_image_1797518014444.png'
  );
  assert.equal(
    cpus.find((cpu) => cpu.id === 'ultra-5-245kf')?.imageUrl,
    '/src/assets/images/regenerated_image_1797518016855.png'
  );
  assert.equal(
    cpus.find((cpu) => cpu.id === 'ultra-9-285k')?.imageUrl,
    '/src/assets/images/regenerated_image_1797518020414.png'
  );

  assert.equal(gpus.length, GPU_OPTIONS.length);
  for (const gpu of gpus) {
    assert.ok(
      gpu.imageUrl?.startsWith('/src/assets/images/gpu_'),
      `Expected GPU card image for ${gpu.id}, got ${gpu.imageUrl}`
    );
    assert.ok(gpu.imageAlt.toLowerCase().includes('graphics card'));
  }

  for (const mb of boards) {
    assert.ok(mb.imageUrl?.startsWith('/src/assets/images/part_motherboard'));
  }

  for (const cc of cases) {
    assert.ok(
      cc.imageUrl?.startsWith('/src/assets/images/hero_custom_gaming_pc') ||
        cc.imageUrl?.startsWith('/src/assets/images/build_tier'),
      `Expected case image for ${cc.id}, got ${cc.imageUrl}`
    );
  }

  // Verify newly added flagship & tier catalog parts exist in ALL_PC_PARTS
  for (const requiredId of [
    'r9-9900x',
    'r9-9950x3d',
    'i7-14700k',
    'i9-14900k',
    'ultra-5-245k',
    'ultra-7-265k',
    'b650m-wifi-ddr5',
    'b760m-wifi-ddr5',
    'b850-wifi7-atx',
    'x870e-atx-ddr5',
    'x870e-flagship-ddr5',
    'z890-flagship-atx',
    'rtx-5070-12gb',
    'rtx-5080-16gb',
    'rtx-5090-32gb',
    '64gb-ddr5-6000-cl30',
    '64gb-ddr5-6400',
    '650w-gold',
    '1000w-gold-atx31',
    '1200w-platinum-atx31',
    '1300w-platinum-atx31',
    'corsair-frame-4000d-rs',
    'lian-li-lancool-205-mesh-c',
    'lian-li-o11d-mini-v2-aio',
    'corsair-3500x-aio',
    'corsair-5000d-airflow-360',
    'lian-li-o11-vision-compact-360',
    'lian-li-o11d-evo-rgb-lcd',
    'corsair-6500d-airflow-lcd',
  ]) {
    assert.ok(
      ALL_PC_PARTS.some((p) => p.id === requiredId),
      `Expected ${requiredId} to be present in ALL_PC_PARTS`
    );
  }

  for (const part of ALL_PC_PARTS) {
    assert.ok(part.imageAlt.trim().length > 0, `Missing imageAlt for ${part.id}`);
  }
});

test('builds Order on WhatsApp checkout links pointing to wa.me/923285723489 with itemized cart and delivery details', () => {
  assert.equal(STORE_CONFIG.whatsappNumber, '923285723489');

  const items = [
    {
      kind: 'preset_pc' as const,
      title: 'Budget 1080p Esports',
      quantity: 1,
      unitPricePkr: 158000,
      specs: ['CPU: Intel Core i5-12400F', 'GPU: RX 7600 8GB'],
    },
    {
      kind: 'pc_part' as const,
      title: '32GB DDR5-6000',
      quantity: 2,
      unitPricePkr: 31000,
      specs: ['DDR5 · 6000MHz'],
    },
  ];

  const details = {
    fullName: 'Zaryab Ahmed',
    phone: '0300-1234567',
    city: 'Islamabad',
    address: 'House 14, Street 6, Sector F-10/3',
    notes: 'Evening delivery preferred',
  };

  const text = buildCartOrderWhatsAppText(items, details);
  assert.ok(text.includes('Budget 1080p Esports × 1 — Rs. 158,000'));
  assert.ok(text.includes('32GB DDR5-6000 × 2 — Rs. 62,000'));
  assert.ok(text.includes('FREE INCLUDED'));
  assert.ok(text.includes('Grand Total: Rs. 220,000'));
  assert.ok(text.includes('Name: Zaryab Ahmed'));
  assert.ok(text.includes('Phone: 0300-1234567'));
  assert.ok(text.includes('City: Islamabad'));
  assert.ok(text.includes('Address: House 14, Street 6, Sector F-10/3'));

  const url = buildCartOrderWhatsAppUrl(items, details);
  assert.ok(url.startsWith('https://wa.me/923285723489?text='));
  const decoded = decodeURIComponent(url.replace('https://wa.me/923285723489?text=', ''));
  assert.equal(decoded, text);
});



