import {
  BuildSelection,
  CASE_COOLER_OPTIONS,
  CaseCoolerOption,
  CPU_OPTIONS,
  CpuOption,
  GPU_OPTIONS,
  GpuOption,
  MOTHERBOARD_OPTIONS,
  MotherboardOption,
  MozaProduct,
  PSU_OPTIONS,
  PsuOption,
  RAM_OPTIONS,
  RamOption,
  SSD_OPTIONS,
  SsdOption,
  STARTER_PRESETS,
  StarterPreset,
  STORE_CONFIG,
} from '../data/catalog';

export interface ResolvedBuild {
  cpu: CpuOption;
  motherboard: MotherboardOption;
  gpu: GpuOption;
  ram: RamOption;
  ssd: SsdOption;
  psu: PsuOption;
  caseCooler: CaseCoolerOption;
}

export type CompatibilitySeverity = 'error' | 'warning';

export interface CompatibilityIssue {
  code: 'SOCKET_MISMATCH' | 'BOARD_RAM_MISMATCH' | 'CPU_RAM_MISMATCH' | 'PSU_UNDERPOWERED';
  severity: CompatibilitySeverity;
  title: string;
  message: string;
}

export function formatPKR(amount: number): string {
  const rounded = Math.round(amount);
  return `Rs. ${rounded.toLocaleString('en-US')}`;
}

export function resolveBuildParts(selection: BuildSelection): ResolvedBuild {
  const cpu = CPU_OPTIONS.find((item) => item.id === selection.cpuId) ?? CPU_OPTIONS[0];
  const motherboard =
    MOTHERBOARD_OPTIONS.find((item) => item.id === selection.motherboardId) ??
    MOTHERBOARD_OPTIONS[0];
  const gpu = GPU_OPTIONS.find((item) => item.id === selection.gpuId) ?? GPU_OPTIONS[0];
  const ram = RAM_OPTIONS.find((item) => item.id === selection.ramId) ?? RAM_OPTIONS[0];
  const ssd = SSD_OPTIONS.find((item) => item.id === selection.ssdId) ?? SSD_OPTIONS[0];
  const psu = PSU_OPTIONS.find((item) => item.id === selection.psuId) ?? PSU_OPTIONS[0];
  const caseCooler =
    CASE_COOLER_OPTIONS.find((item) => item.id === selection.caseCoolerId) ??
    CASE_COOLER_OPTIONS[0];

  return { cpu, motherboard, gpu, ram, ssd, psu, caseCooler };
}

export function calculateBuildTotal(selection: BuildSelection): number {
  const parts = resolveBuildParts(selection);
  return (
    parts.cpu.pricePkr +
    parts.motherboard.pricePkr +
    parts.gpu.pricePkr +
    parts.ram.pricePkr +
    parts.ssd.pricePkr +
    parts.psu.pricePkr +
    parts.caseCooler.pricePkr
  );
}

export interface StarterBuildConfigChoice {
  cpuConfigId?: string;
  caseOptionId?: string;
  variantId?: string;
}

export function resolveStarterPresetConfig(
  preset: StarterPreset,
  choice?: StarterBuildConfigChoice
) {
  const cpuConfig =
    preset.cpuConfigs.find((c) => c.id === choice?.cpuConfigId) ?? preset.cpuConfigs[0];
  const caseOption =
    preset.caseOptions.find((c) => c.id === choice?.caseOptionId) ?? preset.caseOptions[0];
  const priceVariant = preset.priceVariants
    ? preset.priceVariants.find((v) => v.id === choice?.variantId) ?? preset.priceVariants[0]
    : undefined;

  const selection: BuildSelection = {
    ...preset.selection,
    cpuId: cpuConfig.cpuId,
    motherboardId: cpuConfig.motherboardId,
    caseCoolerId: caseOption.caseCoolerId,
    ...(priceVariant
      ? {
          gpuId: priceVariant.gpuId,
          ramId: priceVariant.ramId,
        }
      : {}),
  };

  const sellingPricePkr = priceVariant ? priceVariant.sellingPricePkr : preset.sellingPricePkr;

  return {
    cpuConfig,
    caseOption,
    priceVariant,
    selection,
    sellingPricePkr,
  };
}

export function getStarterPresetSellingPrice(
  preset: StarterPreset,
  variantId?: string
): number {
  return resolveStarterPresetConfig(preset, { variantId }).sellingPricePkr;
}

export function validateBuildCompatibility(
  selection: BuildSelection
): CompatibilityIssue[] {
  const parts = resolveBuildParts(selection);
  const issues: CompatibilityIssue[] = [];

  if (parts.cpu.socket !== parts.motherboard.socket) {
    issues.push({
      code: 'SOCKET_MISMATCH',
      severity: 'error',
      title: 'CPU & Motherboard Socket Mismatch',
      message: `${parts.cpu.shortName} requires a ${parts.cpu.socket} motherboard, but ${parts.motherboard.shortName} uses ${parts.motherboard.socket}.`,
    });
  }

  if (!parts.motherboard.supportedRamTypes.includes(parts.ram.ramType)) {
    const supported = parts.motherboard.supportedRamTypes.join(' / ');
    issues.push({
      code: 'BOARD_RAM_MISMATCH',
      severity: 'error',
      title: 'Motherboard & RAM Generation Mismatch',
      message: `${parts.motherboard.shortName} supports ${supported} memory only, which is incompatible with ${parts.ram.name}.`,
    });
  }

  if (!parts.cpu.supportedRamTypes.includes(parts.ram.ramType)) {
    const supported = parts.cpu.supportedRamTypes.join(' / ');
    issues.push({
      code: 'CPU_RAM_MISMATCH',
      severity: 'error',
      title: 'CPU Platform & RAM Mismatch',
      message: `${parts.cpu.shortName} (${parts.cpu.socket}) requires ${supported} memory and cannot run ${parts.ram.ramType}.`,
    });
  }

  if (parts.psu.watts < parts.gpu.recommendedPsuWatts) {
    issues.push({
      code: 'PSU_UNDERPOWERED',
      severity: 'warning',
      title: 'PSU Wattage Below GPU Recommendation',
      message: `${parts.gpu.name} recommends at least a ${parts.gpu.recommendedPsuWatts}W PSU. Your selected ${parts.psu.name} (${parts.psu.watts}W) is under-spec.`,
    });
  }

  return issues;
}

export function findMatchingPresetId(selection: BuildSelection): string | null {
  const match = STARTER_PRESETS.find((preset) => {
    const s = preset.selection;
    return (
      s.cpuId === selection.cpuId &&
      s.motherboardId === selection.motherboardId &&
      s.gpuId === selection.gpuId &&
      s.ramId === selection.ramId &&
      s.ssdId === selection.ssdId &&
      s.psuId === selection.psuId &&
      s.caseCoolerId === selection.caseCoolerId
    );
  });
  return match ? match.id : null;
}

export function buildWhatsAppQuoteText(
  selection: BuildSelection,
  presetName?: string | null
): string {
  const parts = resolveBuildParts(selection);
  const total = calculateBuildTotal(selection);
  const issues = validateBuildCompatibility(selection);

  const lines = [
    `Salam BudgetPK PCs! I'd like to pre-order this custom PC build:`,
    presetName ? `Preset Base: ${presetName}` : `Build Type: Custom Configuration`,
    '',
    `• CPU: ${parts.cpu.name} — ${formatPKR(parts.cpu.pricePkr)}`,
    `• Motherboard: ${parts.motherboard.name} — ${formatPKR(parts.motherboard.pricePkr)}`,
    `• GPU: ${parts.gpu.name} — ${formatPKR(parts.gpu.pricePkr)}`,
    `• RAM (0% Markup): ${parts.ram.name} — ${formatPKR(parts.ram.pricePkr)}`,
    `• NVMe SSD: ${parts.ssd.name} — ${formatPKR(parts.ssd.pricePkr)}`,
    `• PSU: ${parts.psu.name} — ${formatPKR(parts.psu.pricePkr)}`,
    `• Case & Cooler: ${parts.caseCooler.name} — ${formatPKR(parts.caseCooler.pricePkr)}`,
    `• Assembly, Cable Management, Windows & Stress Test: FREE INCLUDED`,
    '',
    `Estimated Total: ${formatPKR(total)}`,
  ];

  if (issues.length > 0) {
    lines.push(
      `Note: Please help confirm compatibility (${issues.map((i) => i.title).join('; ')}).`
    );
  }

  lines.push(`City: Islamabad / Rawalpindi (budgetpkpcs.com)`);
  return lines.join('\n');
}

export function buildMozaQuoteText(product: MozaProduct): string {
  return [
    `Salam BudgetPK PCs! I'd like to book a DDP Sea Cargo pre-order for:`,
    '',
    `• Item: ${product.name}`,
    `• Spec: ${product.subtitle}`,
    `• Shipping: ${product.cargoBadge}`,
    `• Price: ${formatPKR(product.pricePkr)}`,
    '',
    `Please share the January batch pre-order details for Islamabad / Rawalpindi.`,
  ].join('\n');
}

export interface CartOrderWhatsAppItem {
  kind: 'preset_pc' | 'custom_pc' | 'moza_bundle' | 'pc_part';
  title: string;
  quantity: number;
  unitPricePkr: number;
  specs: string[];
}

export interface CartOrderWhatsAppDetails {
  fullName?: string;
  phone?: string;
  city?: string;
  address?: string;
  notes?: string;
}

export function buildCartOrderWhatsAppText(
  items: CartOrderWhatsAppItem[],
  details?: CartOrderWhatsAppDetails
): string {
  const subtotalPkr = items.reduce(
    (sum, item) => sum + item.unitPricePkr * item.quantity,
    0
  );
  const hasPcBuild = items.some(
    (item) => item.kind === 'preset_pc' || item.kind === 'custom_pc'
  );

  const lines: string[] = [
    `Salam ${STORE_CONFIG.brandName}! I'd like to place an order:`,
    '',
    ...items.flatMap((item) => [
      `• ${item.title} × ${item.quantity} — ${formatPKR(item.unitPricePkr * item.quantity)}`,
      ...item.specs.map((spec) => `  - ${spec}`),
    ]),
  ];

  if (hasPcBuild) {
    lines.push(
      '• Assembly, Cable Management, Windows & Thermal QA: FREE INCLUDED'
    );
  }

  lines.push('', `Grand Total: ${formatPKR(subtotalPkr)}`);

  const trimmedName = details?.fullName?.trim();
  const trimmedPhone = details?.phone?.trim();
  const trimmedCity = details?.city?.trim();
  const trimmedAddress = details?.address?.trim();
  const trimmedNotes = details?.notes?.trim();

  if (trimmedName || trimmedPhone || trimmedCity || trimmedAddress || trimmedNotes) {
    lines.push('');
    if (trimmedName) lines.push(`Name: ${trimmedName}`);
    if (trimmedPhone) lines.push(`Phone: ${trimmedPhone}`);
    if (trimmedCity) lines.push(`City: ${trimmedCity}`);
    if (trimmedAddress) lines.push(`Address: ${trimmedAddress}`);
    if (trimmedNotes) lines.push(`Notes: ${trimmedNotes}`);
  } else {
    lines.push(`Delivery Area: ${STORE_CONFIG.cityRegion}`);
  }

  lines.push(`Store: ${STORE_CONFIG.domain}`);
  return lines.join('\n');
}

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export function buildCartOrderWhatsAppUrl(
  items: CartOrderWhatsAppItem[],
  details?: CartOrderWhatsAppDetails
): string {
  return buildWhatsAppUrl(buildCartOrderWhatsAppText(items, details));
}
