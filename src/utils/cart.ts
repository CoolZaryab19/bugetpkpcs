import {
  BuildSelection,
  findCatalogPcPart,
  findSimGearProduct,
  PcPartCategory,
  STARTER_PRESETS,
} from '../data/catalog';
import {
  calculateBuildTotal,
  findMatchingPresetId,
  resolveBuildParts,
  resolveStarterPresetConfig,
  StarterBuildConfigChoice,
} from './configurator';

export interface CartItem {
  id: string;
  kind: 'preset_pc' | 'custom_pc' | 'moza_bundle' | 'pc_part';
  title: string;
  subtitle: string;
  specs: string[];
  unitPricePkr: number;
  quantity: number;
  presetId?: string;
  presetConfig?: StarterBuildConfigChoice;
  selection?: BuildSelection;
  mozaProductId?: string;
  partCategory?: PcPartCategory;
  partId?: string;
}

export const CART_STORAGE_KEY = 'budgetpk-cart-v1';

export function buildSelectionKey(selection: BuildSelection): string {
  return [
    selection.cpuId,
    selection.motherboardId,
    selection.gpuId,
    selection.ramId,
    selection.ssdId,
    selection.psuId,
    selection.caseCoolerId,
  ].join('|');
}

export function buildPresetCartItemId(
  presetId: string,
  config?: StarterBuildConfigChoice
): string {
  const preset = STARTER_PRESETS.find((p) => p.id === presetId);
  if (!preset) return `preset:${presetId}`;
  const resolved = resolveStarterPresetConfig(preset, config);
  const isDefault =
    resolved.cpuConfig.id === preset.cpuConfigs[0].id &&
    resolved.caseOption.id === preset.caseOptions[0].id &&
    (!preset.priceVariants || resolved.priceVariant?.id === preset.priceVariants[0].id);

  if (isDefault) {
    return `preset:${preset.id}`;
  }
  return [
    'preset',
    preset.id,
    resolved.cpuConfig.id,
    resolved.caseOption.id,
    ...(resolved.priceVariant ? [resolved.priceVariant.id] : []),
  ].join(':');
}

export function createPresetCartItem(
  presetId: string,
  config?: StarterBuildConfigChoice
): CartItem | null {
  const preset = STARTER_PRESETS.find((p) => p.id === presetId);
  if (!preset) return null;

  const resolvedConfig = resolveStarterPresetConfig(preset, config);
  const parts = resolveBuildParts(resolvedConfig.selection);
  const normalizedConfig: StarterBuildConfigChoice = {
    cpuConfigId: resolvedConfig.cpuConfig.id,
    caseOptionId: resolvedConfig.caseOption.id,
    ...(resolvedConfig.priceVariant ? { variantId: resolvedConfig.priceVariant.id } : {}),
  };

  return {
    id: buildPresetCartItemId(preset.id, normalizedConfig),
    kind: 'preset_pc',
    title: `${preset.name} (${resolvedConfig.cpuConfig.brand})`,
    subtitle: `${preset.tierLabel} · ${resolvedConfig.cpuConfig.platformBadge} · ${resolvedConfig.caseOption.label}`,
    specs: [
      `CPU: ${parts.cpu.shortName}`,
      `Motherboard: ${parts.motherboard.shortName}`,
      `GPU: ${parts.gpu.shortName}`,
      `RAM: ${parts.ram.name}`,
      `SSD: ${parts.ssd.name}`,
      `PSU: ${parts.psu.name}`,
      `Case & Cooler: ${parts.caseCooler.shortName}`,
    ],
    unitPricePkr: resolvedConfig.sellingPricePkr,
    quantity: 1,
    presetId: preset.id,
    presetConfig: normalizedConfig,
  };
}

export function createCustomPcCartItem(selection: BuildSelection): CartItem {
  const matchedPresetId = findMatchingPresetId(selection);
  if (matchedPresetId) {
    const presetItem = createPresetCartItem(matchedPresetId);
    if (presetItem) return presetItem;
  }

  const parts = resolveBuildParts(selection);
  return {
    id: `custom:${buildSelectionKey(selection)}`,
    kind: 'custom_pc',
    title: 'Custom Gaming PC Build',
    subtitle: `${parts.cpu.shortName} · ${parts.gpu.shortName} · Free Assembly & Stress Test`,
    specs: [
      `CPU: ${parts.cpu.shortName}`,
      `Motherboard: ${parts.motherboard.shortName}`,
      `GPU: ${parts.gpu.shortName}`,
      `RAM (At Cost): ${parts.ram.name}`,
      `SSD: ${parts.ssd.name}`,
      `PSU: ${parts.psu.name}`,
      `Case & Cooler: ${parts.caseCooler.shortName}`,
    ],
    unitPricePkr: calculateBuildTotal(selection),
    quantity: 1,
    selection: { ...selection },
  };
}

export function createMozaCartItem(mozaProductId: string): CartItem | null {
  const product = findSimGearProduct(mozaProductId);
  if (!product || !product.available) return null;

  return {
    id: `moza:${product.id}`,
    kind: 'moza_bundle',
    title: product.name,
    subtitle: `${product.subtitle} · ${product.cargoBadge}`,
    specs: [...product.includedItems],
    unitPricePkr: product.pricePkr,
    quantity: 1,
    mozaProductId: product.id,
  };
}

export function createPcPartCartItem(
  category: PcPartCategory,
  partId: string
): CartItem | null {
  const part = findCatalogPcPart(category, partId);
  if (!part) return null;

  return {
    id: `part:${part.category}:${part.id}`,
    kind: 'pc_part',
    title: part.shortName,
    subtitle: `${part.categoryLabel} · ${part.platformNote}`,
    specs: [part.specs, 'Official Local Warranty · Direct Wholesale Sourcing'],
    unitPricePkr: part.pricePkr,
    quantity: 1,
    partCategory: part.category,
    partId: part.id,
  };
}

export function addOrIncrementCartItem(cart: CartItem[], incoming: CartItem): CartItem[] {
  const existing = cart.find((item) => item.id === incoming.id);
  if (existing) {
    return cart.map((item) =>
      item.id === incoming.id
        ? { ...item, quantity: Math.min(10, item.quantity + incoming.quantity) }
        : item
    );
  }
  return [...cart, { ...incoming, quantity: Math.max(1, Math.min(10, incoming.quantity)) }];
}

export function updateCartItemQuantity(
  cart: CartItem[],
  itemId: string,
  nextQty: number
): CartItem[] {
  if (nextQty <= 0) {
    return cart.filter((item) => item.id !== itemId);
  }
  const clamped = Math.min(10, Math.floor(nextQty));
  return cart.map((item) => (item.id === itemId ? { ...item, quantity: clamped } : item));
}

export function removeCartItem(cart: CartItem[], itemId: string): CartItem[] {
  return cart.filter((item) => item.id !== itemId);
}

export function getCartTotalCount(cart: CartItem[]): number {
  return cart.reduce((sum, item) => sum + item.quantity, 0);
}

export function getCartSubtotalPkr(cart: CartItem[]): number {
  return cart.reduce((sum, item) => sum + item.unitPricePkr * item.quantity, 0);
}

/**
 * Rehydrates cart items from localStorage while always refreshing unit prices
 * from the live catalog so edited catalog prices take effect immediately.
 */
export function loadCartFromStorage(): CartItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];

    const hydrated: CartItem[] = [];
    for (const entry of parsed) {
      if (!entry || typeof entry !== 'object') continue;
      const obj = entry as Partial<CartItem>;
      const qty =
        typeof obj.quantity === 'number' && Number.isFinite(obj.quantity)
          ? Math.max(1, Math.min(10, Math.floor(obj.quantity)))
          : 1;

      if (obj.kind === 'preset_pc' && typeof obj.presetId === 'string') {
        const fresh = createPresetCartItem(obj.presetId, obj.presetConfig);
        if (fresh) hydrated.push({ ...fresh, quantity: qty });
      } else if (obj.kind === 'custom_pc' && obj.selection) {
        const fresh = createCustomPcCartItem(obj.selection);
        hydrated.push({ ...fresh, quantity: qty });
      } else if (obj.kind === 'moza_bundle' && typeof obj.mozaProductId === 'string') {
        const fresh = createMozaCartItem(obj.mozaProductId);
        if (fresh) hydrated.push({ ...fresh, quantity: qty });
      } else if (
        obj.kind === 'pc_part' &&
        typeof obj.partCategory === 'string' &&
        typeof obj.partId === 'string'
      ) {
        const fresh = createPcPartCartItem(obj.partCategory as PcPartCategory, obj.partId);
        if (fresh) hydrated.push({ ...fresh, quantity: qty });
      }
    }
    return hydrated;
  } catch {
    return [];
  }
}

export function saveCartToStorage(cart: CartItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  } catch {
    // Ignore restricted storage errors
  }
}
