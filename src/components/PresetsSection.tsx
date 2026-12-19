import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  Cpu,
  ShoppingCart,
} from 'lucide-react';
import { STARTER_PRESETS, StarterPreset } from '../data/catalog';
import { buildPresetCartItemId, CartItem } from '../utils/cart';
import {
  formatPKR,
  resolveBuildParts,
  resolveStarterPresetConfig,
  StarterBuildConfigChoice,
} from '../utils/configurator';
import { AppRoute, buildItemDetailPath, ItemDetailTarget } from '../utils/routes';

interface PresetsSectionProps {
  cartItems: CartItem[];
  onAddPresetToCart: (preset: StarterPreset, config?: StarterBuildConfigChoice) => void;
  onSelectItem: (target: ItemDetailTarget) => void;
  onNavigate: (route: AppRoute) => void;
}

export default function PresetsSection({
  cartItems,
  onAddPresetToCart,
  onSelectItem,
  onNavigate,
}: PresetsSectionProps) {
  const [configsByPreset, setConfigsByPreset] = useState<
    Record<string, StarterBuildConfigChoice>
  >(() =>
    Object.fromEntries(
      STARTER_PRESETS.map((preset) => [
        preset.id,
        {
          cpuConfigId: preset.cpuConfigs[0].id,
          caseOptionId: preset.caseOptions[0].id,
          ...(preset.priceVariants ? { variantId: preset.priceVariants[0].id } : {}),
        },
      ])
    )
  );
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const updateConfig = (
    presetId: string,
    patch: Partial<StarterBuildConfigChoice>
  ) => {
    setConfigsByPreset((prev) => ({
      ...prev,
      [presetId]: {
        ...prev[presetId],
        ...patch,
      },
    }));
  };

  const handlePlatformSwitch = (preset: StarterPreset, brand: 'AMD' | 'Intel') => {
    const firstMatch = preset.cpuConfigs.find((c) => c.brand === brand);
    if (!firstMatch) return;
    updateConfig(preset.id, { cpuConfigId: firstMatch.id });
  };

  const handleAdd = (preset: StarterPreset, config: StarterBuildConfigChoice) => {
    onAddPresetToCart(preset, config);
    const key = buildPresetCartItemId(preset.id, config);
    setRecentlyAddedId(key);
    window.setTimeout(() => {
      setRecentlyAddedId((current) => (current === key ? null : current));
    }, 1800);
  };

  return (
    <section
      id="presets"
      data-testid="starter-builds-page"
      className="py-10 lg:py-14 bg-slate-50 dark:bg-zinc-950 min-h-[75vh] transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 mb-10 border-b border-slate-200 dark:border-zinc-800">
          <div>
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-zinc-400 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors mb-3 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Back to Home</span>
            </button>
            <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400 mb-1.5">
              4-Tier DDR5 Gaming &amp; Workstation Lineup
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 dark:text-zinc-50">
              Starter PC Builds Catalog
            </h1>
          </div>
          <p className="text-sm text-slate-600 dark:text-zinc-400 max-w-lg">
            Four balanced tiers from smooth 1080p gaming to RTX 5090 4K flagship builds—switch
            between AMD Ryzen and Intel Core / Core Ultra platforms and pick your Lian Li O11 or
            Corsair airflow chassis.
          </p>
        </div>

        {/* 4-Tier 2×2 Showcase Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
          {STARTER_PRESETS.map((preset) => {
            const activeConfig = configsByPreset[preset.id];
            const resolvedConfig = resolveStarterPresetConfig(preset, activeConfig);
            const resolvedParts = resolveBuildParts(resolvedConfig.selection);

            const activeBrand = resolvedConfig.cpuConfig.brand;
            const brandCpuOptions = preset.cpuConfigs.filter((c) => c.brand === activeBrand);
            const currentCartItemId = buildPresetCartItemId(preset.id, activeConfig);
            const inCartQty =
              cartItems.find((item) => item.id === currentCartItemId)?.quantity ?? 0;
            const justAdded = recentlyAddedId === currentCartItemId;

            const target: ItemDetailTarget = { kind: 'preset', id: preset.id };
            const detailHref = buildItemDetailPath(target);
            const imageFailed = failedImages[preset.id];

            const liveSpecTags = [
              resolvedParts.gpu.shortName,
              resolvedParts.ram.name.replace(' (2×16GB)', '').replace(' (2×32GB)', ''),
              resolvedParts.ssd.name,
              `${resolvedParts.psu.watts}W ${
                resolvedParts.psu.name.includes('Platinum') ? '80+ Platinum' : '80+ Gold'
              }`,
            ];

            return (
              <article
                key={preset.id}
                data-testid={`preset-card-${preset.id}`}
                className={`flex flex-col justify-between overflow-hidden rounded-xl bg-white dark:bg-zinc-900 border transition-all duration-150 ${
                  inCartQty > 0
                    ? 'border-emerald-600 dark:border-emerald-500 shadow-sm'
                    : 'border-slate-200 dark:border-zinc-800 hover:border-slate-300 dark:hover:border-zinc-700'
                }`}
              >
                <div>
                  {/* Studio Hardware Media Header */}
                  <a
                    href={detailHref}
                    onClick={(e) => {
                      e.preventDefault();
                      onSelectItem(target);
                    }}
                    aria-label={`Inspect ${preset.name} full breakdown and specs`}
                    className="group relative block aspect-[16/9] w-full overflow-hidden bg-zinc-950 border-b border-slate-200 dark:border-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-emerald-500"
                  >
                    {!imageFailed ? (
                      <img
                        src={preset.imageUrl}
                        alt={preset.imageAlt}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [preset.id]: true }))
                        }
                        className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.02]"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-zinc-900 to-zinc-950 text-zinc-400 p-6 text-center">
                        <Cpu className="w-8 h-8 text-emerald-500 mb-2" aria-hidden="true" />
                        <span className="font-display text-sm font-semibold text-zinc-100">
                          {preset.name}
                        </span>
                      </div>
                    )}

                    {/* Measured Bottom Scrim with Clean Best For Callout */}
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent px-5 sm:px-6 pt-10 pb-4 flex flex-wrap items-end justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[11px] font-medium text-emerald-400 tracking-wide">
                          Tier {preset.tierNumber} <span aria-hidden="true">·</span> Best For
                        </p>
                        <p
                          data-testid={`preset-best-for-${preset.id}`}
                          className="text-xs sm:text-sm font-semibold text-white leading-snug"
                        >
                          {preset.bestFor}
                        </p>
                      </div>
                      <span className="font-mono text-[11px] text-zinc-200 shrink-0">
                        {resolvedConfig.cpuConfig.platformBadge}
                      </span>
                    </div>
                  </a>

                  {/* Card Body */}
                  <div className="p-5 sm:p-6 space-y-5">
                    {/* Title + Prominent Final PKR Selling Price */}
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div className="min-w-0">
                        <a
                          href={detailHref}
                          onClick={(e) => {
                            e.preventDefault();
                            onSelectItem(target);
                          }}
                          className="font-display text-xl font-bold text-slate-950 dark:text-zinc-50 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors leading-snug block"
                        >
                          {preset.name}
                        </a>
                        <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400 leading-relaxed mt-1">
                          {preset.summary}
                        </p>
                      </div>

                      <div className="sm:text-right shrink-0 pt-0.5">
                        {preset.maxSellingPricePkr ? (
                          <p className="text-[11px] font-medium text-slate-500 dark:text-zinc-400 whitespace-nowrap">
                            From {formatPKR(preset.sellingPricePkr)} to{' '}
                            {formatPKR(preset.maxSellingPricePkr)}
                          </p>
                        ) : (
                          <p className="text-[11px] font-medium text-slate-500 dark:text-zinc-400 whitespace-nowrap">
                            Complete Assembled PC
                          </p>
                        )}
                        <p
                          data-testid={`preset-price-${preset.id}`}
                          className="font-mono tabular-nums text-2xl font-bold text-slate-950 dark:text-white whitespace-nowrap"
                        >
                          {formatPKR(resolvedConfig.sellingPricePkr)}
                        </p>
                      </div>
                    </div>

                    {/* Clean Unboxed Spec Tags Row */}
                    <div
                      aria-label="Key hardware specs"
                      className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-mono text-emerald-700 dark:text-emerald-400 pt-1"
                    >
                      {liveSpecTags.map((tag, idx) => (
                        <span key={tag} className="inline-flex items-center gap-2.5">
                          {idx > 0 && (
                            <span
                              className="text-slate-300 dark:text-zinc-700"
                              aria-hidden="true"
                            >
                              ·
                            </span>
                          )}
                          <span className="whitespace-nowrap">{tag}</span>
                        </span>
                      ))}
                    </div>

                    {/* Interactive Platform Toggle (AMD / Intel) + CPU & Case Selectors */}
                    <div className="space-y-3.5 pt-4 border-t border-slate-100 dark:border-zinc-800/90">
                      {/* Row 1: AMD vs Intel Platform Toggle + CPU Selector */}
                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                        <div className="sm:col-span-5">
                          <span className="block text-xs font-medium text-slate-500 dark:text-zinc-400 mb-1.5">
                            CPU Platform
                          </span>
                          <div
                            role="group"
                            aria-label={`${preset.name} CPU platform toggle`}
                            className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800"
                          >
                            {(['AMD', 'Intel'] as const).map((brand) => {
                              const isActive = activeBrand === brand;
                              return (
                                <button
                                  key={brand}
                                  type="button"
                                  aria-pressed={isActive}
                                  data-testid={`preset-${preset.id}-platform-${brand.toLowerCase()}`}
                                  onClick={() => handlePlatformSwitch(preset, brand)}
                                  className={`h-8 px-2.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                                    isActive
                                      ? 'bg-white dark:bg-zinc-800 text-slate-950 dark:text-white shadow-xs'
                                      : 'text-slate-600 dark:text-zinc-400 hover:text-slate-950 dark:hover:text-zinc-100'
                                  }`}
                                >
                                  {brand === 'AMD' ? 'AMD Ryzen' : 'Intel Core'}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div className="sm:col-span-7">
                          <label
                            htmlFor={`cpu-select-${preset.id}`}
                            className="block text-xs font-medium text-slate-500 dark:text-zinc-400 mb-1.5"
                          >
                            Processor &amp; Matched Board
                          </label>
                          {brandCpuOptions.length > 1 ? (
                            <div className="relative">
                              <select
                                id={`cpu-select-${preset.id}`}
                                data-testid={`preset-${preset.id}-cpu-select`}
                                value={resolvedConfig.cpuConfig.id}
                                onChange={(e) =>
                                  updateConfig(preset.id, { cpuConfigId: e.target.value })
                                }
                                className="w-full h-10 appearance-none rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-slate-950 dark:text-zinc-100 pl-3 pr-9 text-xs font-semibold focus:outline-none focus:border-emerald-600 dark:focus:border-emerald-400 focus:ring-2 focus:ring-emerald-500/20 cursor-pointer"
                              >
                                {brandCpuOptions.map((cfg) => (
                                  <option key={cfg.id} value={cfg.id}>
                                    {cfg.label}
                                  </option>
                                ))}
                              </select>
                              <ChevronDown
                                className="w-4 h-4 text-slate-500 dark:text-zinc-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                                aria-hidden="true"
                              />
                            </div>
                          ) : (
                            <div
                              data-testid={`preset-${preset.id}-cpu-static`}
                              className="h-10 px-3 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-950/70 flex items-center text-xs font-semibold text-slate-900 dark:text-zinc-100 truncate"
                            >
                              {resolvedConfig.cpuConfig.label}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Optional Tier 2 GPU + RAM Performance Config Switch */}
                      {preset.priceVariants && preset.priceVariants.length > 1 && (
                        <div>
                          <span className="block text-xs font-medium text-slate-500 dark:text-zinc-400 mb-1.5">
                            GPU &amp; Memory Configuration
                          </span>
                          <div
                            role="group"
                            aria-label={`${preset.name} GPU and RAM configuration`}
                            className="grid grid-cols-1 sm:grid-cols-2 gap-2"
                          >
                            {preset.priceVariants.map((variant) => {
                              const isSelected = resolvedConfig.priceVariant?.id === variant.id;
                              return (
                                <button
                                  key={variant.id}
                                  type="button"
                                  aria-pressed={isSelected}
                                  data-testid={`preset-${preset.id}-variant-${variant.id}`}
                                  onClick={() =>
                                    updateConfig(preset.id, { variantId: variant.id })
                                  }
                                  className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg border text-left text-xs transition-colors cursor-pointer ${
                                    isSelected
                                      ? 'border-emerald-600 dark:border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/40 text-slate-950 dark:text-white'
                                      : 'border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-950/60 text-slate-700 dark:text-zinc-300 hover:border-slate-300 dark:hover:border-zinc-700'
                                  }`}
                                >
                                  <span className="font-semibold truncate">
                                    {variant.shortLabel}
                                  </span>
                                  <span className="font-mono tabular-nums font-semibold text-emerald-700 dark:text-emerald-400 shrink-0">
                                    {formatPKR(variant.sellingPricePkr)}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* Case Selector (Corsair Airflow vs Lian Li O11 / Lancool) */}
                      <div>
                        <span className="block text-xs font-medium text-slate-500 dark:text-zinc-400 mb-1.5">
                          Chassis Selection (Corsair Airflow / Lian Li)
                        </span>
                        <div
                          role="group"
                          aria-label={`${preset.name} case selection`}
                          className="grid grid-cols-1 sm:grid-cols-2 gap-2"
                        >
                          {preset.caseOptions.map((option) => {
                            const isSelected = resolvedConfig.caseOption.id === option.id;
                            return (
                              <button
                                key={option.id}
                                type="button"
                                aria-pressed={isSelected}
                                data-testid={`preset-${preset.id}-case-${option.id}`}
                                onClick={() =>
                                  updateConfig(preset.id, { caseOptionId: option.id })
                                }
                                className={`h-9 px-3 rounded-lg border text-xs font-semibold text-left truncate transition-colors cursor-pointer ${
                                  isSelected
                                    ? 'border-emerald-600 dark:border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/40 text-slate-950 dark:text-white'
                                    : 'border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-950/60 text-slate-600 dark:text-zinc-300 hover:border-slate-300 dark:hover:border-zinc-700'
                                }`}
                              >
                                {option.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    {/* Live Hardware Breakdown (Clean Hairline Spec Grid) */}
                    <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-2.5 pt-4 border-t border-slate-100 dark:border-zinc-800/90 text-xs">
                      <div className="min-w-0">
                        <dt className="text-slate-500 dark:text-zinc-400">Processor</dt>
                        <dd className="font-medium text-slate-900 dark:text-zinc-100 truncate">
                          {resolvedParts.cpu.shortName}
                        </dd>
                      </div>
                      <div className="min-w-0">
                        <dt className="text-slate-500 dark:text-zinc-400">Motherboard</dt>
                        <dd className="font-medium text-slate-900 dark:text-zinc-100 truncate">
                          {resolvedConfig.cpuConfig.motherboardLabel}
                        </dd>
                      </div>
                      <div className="min-w-0">
                        <dt className="text-slate-500 dark:text-zinc-400">Graphics Card</dt>
                        <dd className="font-medium text-slate-900 dark:text-zinc-100 truncate">
                          {resolvedParts.gpu.name}
                        </dd>
                      </div>
                      <div className="min-w-0">
                        <dt className="text-slate-500 dark:text-zinc-400">Memory (DDR5)</dt>
                        <dd className="font-medium text-slate-900 dark:text-zinc-100 truncate">
                          {resolvedParts.ram.name}
                        </dd>
                      </div>
                      <div className="min-w-0">
                        <dt className="text-slate-500 dark:text-zinc-400">Storage &amp; Power</dt>
                        <dd className="font-medium text-slate-900 dark:text-zinc-100 truncate">
                          {resolvedParts.ssd.name} · {resolvedParts.psu.name}
                        </dd>
                      </div>
                      <div className="min-w-0">
                        <dt className="text-slate-500 dark:text-zinc-400">Case &amp; Cooling</dt>
                        <dd className="font-medium text-slate-900 dark:text-zinc-100 truncate">
                          {resolvedParts.caseCooler.name}
                        </dd>
                      </div>
                    </dl>
                  </div>
                </div>

                {/* Action Footer */}
                <div className="px-5 sm:px-6 pb-5 sm:pb-6 pt-4 border-t border-slate-100 dark:border-zinc-800/90 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleAdd(preset, activeConfig)}
                    data-testid={`preset-add-cart-${preset.id}`}
                    aria-label={`Add ${preset.name} (${activeBrand}) to cart`}
                    className={`flex-1 inline-flex items-center justify-center gap-2 h-11 px-4 rounded-lg text-sm font-semibold transition-colors duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 ${
                      justAdded
                        ? 'bg-emerald-600 dark:bg-emerald-500 text-white dark:text-zinc-950'
                        : 'bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-zinc-950'
                    }`}
                  >
                    {justAdded ? (
                      <>
                        <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>Added to Cart</span>
                      </>
                    ) : (
                      <>
                        <ShoppingCart className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>
                          {inCartQty > 0
                            ? `Add to Cart (${inCartQty} in Cart)`
                            : `Add ${activeBrand} Build to Cart`}
                        </span>
                      </>
                    )}
                  </button>

                  <a
                    href={detailHref}
                    onClick={(e) => {
                      e.preventDefault();
                      onSelectItem(target);
                    }}
                    className="inline-flex items-center justify-center gap-1.5 h-11 px-4 rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-900 dark:text-zinc-100 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500"
                  >
                    <span>Full Specs</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>

        {/* Cross-Navigation Strip to Configurator & PC Parts */}
        <div className="mt-12 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-1">
            <h2 className="font-display text-lg font-bold text-slate-950 dark:text-zinc-50">
              Want to customize every part individually?
            </h2>
            <p className="text-sm text-slate-600 dark:text-zinc-400">
              Build a custom rig with automatic compatibility checks or browse every Ryzen 5/7/9,
              Intel Core &amp; Core Ultra, RTX 50-series GPU, and Lian Li / Corsair case individually.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('configurator')}
              className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-lg bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-zinc-950 text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              <span>Open PC Configurator</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('parts')}
              className="inline-flex items-center justify-center h-11 px-5 rounded-lg border border-slate-300 dark:border-zinc-700 bg-transparent hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-900 dark:text-zinc-100 text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              Browse PC Parts
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
