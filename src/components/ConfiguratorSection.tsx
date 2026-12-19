import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  ShieldAlert,
  ShoppingCart,
} from 'lucide-react';
import {
  BuildSelection,
  CASE_COOLER_OPTIONS,
  CPU_OPTIONS,
  CPU_SERIES_ORDER,
  GPU_OPTIONS,
  MOTHERBOARD_OPTIONS,
  MOTHERBOARD_SOCKET_ORDER,
  PSU_OPTIONS,
  RAM_OPTIONS,
  SSD_OPTIONS,
  STARTER_PRESETS,
  findCatalogPcPart,
} from '../data/catalog';
import { copyTextToClipboard } from '../utils/clipboard';
import {
  buildWhatsAppQuoteText,
  calculateBuildTotal,
  formatPKR,
  resolveBuildParts,
  validateBuildCompatibility,
} from '../utils/configurator';

import { AppRoute } from '../utils/routes';
import PartVisual from './PartVisual';

interface ConfiguratorSectionProps {
  selection: BuildSelection;
  activePresetId: string | null;
  onChangePart: <K extends keyof BuildSelection>(key: K, value: BuildSelection[K]) => void;
  onAddBuildToCart: () => void;
  onCheckout: () => void;
  onNavigate: (route: AppRoute) => void;
}

export default function ConfiguratorSection({
  selection,
  activePresetId,
  onChangePart,
  onAddBuildToCart,
  onCheckout,
  onNavigate,
}: ConfiguratorSectionProps) {
  const [copied, setCopied] = useState(false);
  const [addedToCart, setAddedToCart] = useState(false);

  const parts = resolveBuildParts(selection);
  const totalPkr = calculateBuildTotal(selection);
  const issues = validateBuildCompatibility(selection);
  const hasErrors = issues.some((issue) => issue.severity === 'error');
  const activePreset = STARTER_PRESETS.find((p) => p.id === activePresetId) ?? null;

  const quoteText = buildWhatsAppQuoteText(selection, activePreset?.name ?? null);

  useEffect(() => {
    setCopied(false);
    setAddedToCart(false);
  }, [selection]);

  const handleAddToCart = () => {
    onAddBuildToCart();
    setAddedToCart(true);
    window.setTimeout(() => setAddedToCart(false), 1800);
  };

  const handleCopyQuote = async () => {
    const ok = await copyTextToClipboard(quoteText);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    }
  };

  const summaryRows = [
    { label: 'CPU', name: parts.cpu.shortName, price: parts.cpu.pricePkr },
    { label: 'Motherboard', name: parts.motherboard.shortName, price: parts.motherboard.pricePkr },
    { label: 'GPU', name: parts.gpu.shortName, price: parts.gpu.pricePkr },
    { label: 'RAM (At Cost)', name: parts.ram.name, price: parts.ram.pricePkr },
    { label: 'NVMe SSD', name: parts.ssd.name, price: parts.ssd.pricePkr },
    { label: 'PSU', name: parts.psu.name, price: parts.psu.pricePkr },
    { label: 'Case & Cooler', name: parts.caseCooler.shortName, price: parts.caseCooler.pricePkr },
  ];

  const visualParts = {
    cpu: findCatalogPcPart('cpu', parts.cpu.id),
    motherboard: findCatalogPcPart('motherboard', parts.motherboard.id),
    gpu: findCatalogPcPart('gpu', parts.gpu.id),
    ram: findCatalogPcPart('ram', parts.ram.id),
    ssd: findCatalogPcPart('ssd', parts.ssd.id),
    psu: findCatalogPcPart('psu', parts.psu.id),
    caseCooler: findCatalogPcPart('case_cooler', parts.caseCooler.id),
  };

  const thumbClass =
    'w-20 h-[60px] sm:w-24 sm:h-[72px] rounded-lg overflow-hidden border border-slate-200 dark:border-zinc-800 bg-zinc-950 shrink-0';

  const selectClass =
    'w-full appearance-none rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-slate-950 dark:text-zinc-100 pl-3.5 pr-10 py-3 text-sm font-medium focus:outline-none focus:border-emerald-600 dark:focus:border-emerald-400 focus:ring-2 focus:ring-emerald-500/20 transition-colors cursor-pointer';

  return (
    <section
      id="configurator"
      data-testid="configurator-page"
      className="py-10 lg:py-14 bg-white dark:bg-zinc-950 min-h-[75vh] transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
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
              Interactive Custom PC Configurator
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 dark:text-zinc-50">
              Configure Your Custom Rig in Live PKR
            </h1>
          </div>
          <div className="space-y-2 md:text-right">
            <p className="text-sm text-slate-600 dark:text-zinc-400 max-w-md">
              Automatic socket, DDR4/DDR5, and PSU wattage verification keeps every Islamabad &amp;
              Rawalpindi build balanced before you pre-order.
            </p>
            <div className="flex flex-wrap md:justify-end items-center gap-4 text-xs font-semibold">
              <button
                type="button"
                onClick={() => onNavigate('starter-builds')}
                className="text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
              >
                View Starter Builds
              </button>
              <span className="text-slate-300 dark:text-zinc-700" aria-hidden="true">
                ·
              </span>
              <button
                type="button"
                onClick={() => onNavigate('parts')}
                className="text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
              >
                Browse All PC Parts
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left 7 Columns: Component Selectors */}
          <div className="lg:col-span-7 space-y-5">
            {/* Compatibility Alert Banner (when issues exist) */}
            {issues.length > 0 && (
              <div
                role="alert"
                data-testid="compatibility-alert"
                className={`rounded-xl p-4 sm:p-5 border ${
                  hasErrors
                    ? 'bg-red-50 dark:bg-red-950/35 border-red-300 dark:border-red-800/80 text-red-900 dark:text-red-200'
                    : 'bg-amber-50 dark:bg-amber-950/35 border-amber-300 dark:border-amber-800/80 text-amber-950 dark:text-amber-200'
                }`}
              >
                <div className="flex items-start gap-3">
                  {hasErrors ? (
                    <ShieldAlert
                      className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                  ) : (
                    <AlertTriangle
                      className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                  )}
                  <div className="space-y-2.5 flex-1">
                    <p className="font-display text-sm font-bold">
                      {hasErrors
                        ? 'Compatibility Error Detected'
                        : 'Power Supply Recommendation Warning'}
                    </p>
                    <ul
                      className={`divide-y text-xs sm:text-sm leading-relaxed ${
                        hasErrors
                          ? 'divide-red-200 dark:divide-red-900/60'
                          : 'divide-amber-200 dark:divide-amber-900/60'
                      }`}
                    >
                      {issues.map((issue) => (
                        <li key={issue.code} className="py-2 first:pt-0 last:pb-0">
                          <span className="font-semibold">{issue.title}:</span> {issue.message}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}

            <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-900/70 divide-y divide-slate-200 dark:divide-zinc-800">
              {/* 1. CPU */}
              <div className="p-5 sm:p-6 flex items-start gap-4">
                {visualParts.cpu && (
                  <div className={thumbClass} data-testid="configurator-thumb-cpu">
                    <PartVisual part={visualParts.cpu} compact />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2.5">
                    <label
                      htmlFor="select-cpu"
                      className="font-display text-sm font-semibold text-slate-950 dark:text-zinc-100"
                    >
                      Processor (CPU)
                    </label>
                    <span className="font-mono tabular-nums text-sm font-semibold text-slate-900 dark:text-zinc-100">
                      {formatPKR(parts.cpu.pricePkr)}
                    </span>
                  </div>
                  <div className="relative">
                    <select
                      id="select-cpu"
                      value={selection.cpuId}
                      onChange={(e) => onChangePart('cpuId', e.target.value)}
                      className={selectClass}
                    >
                      {CPU_SERIES_ORDER.map((group) => (
                        <optgroup key={group} label={group}>
                          {CPU_OPTIONS.filter((item) => item.seriesGroup === group).map((item) => (
                            <option key={item.id} value={item.id}>
                              {item.name} — {formatPKR(item.pricePkr)}
                            </option>
                          ))}
                        </optgroup>
                      ))}
                    </select>
                    <ChevronDown
                      className="w-4 h-4 text-slate-500 dark:text-zinc-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="mt-2 text-xs text-slate-600 dark:text-zinc-400">
                    {parts.cpu.specs}
                  </p>
                </div>
              </div>

              {/* 2. Motherboard */}
              <div className="p-5 sm:p-6 flex items-start gap-4">
                {visualParts.motherboard && (
                  <div className={thumbClass} data-testid="configurator-thumb-motherboard">
                    <PartVisual part={visualParts.motherboard} compact />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2.5">
                    <label
                      htmlFor="select-motherboard"
                      className="font-display text-sm font-semibold text-slate-950 dark:text-zinc-100"
                    >
                      Motherboard
                    </label>
                    <span className="font-mono tabular-nums text-sm font-semibold text-slate-900 dark:text-zinc-100">
                      {formatPKR(parts.motherboard.pricePkr)}
                    </span>
                  </div>
                  <div className="relative">
                    <select
                      id="select-motherboard"
                      value={selection.motherboardId}
                      onChange={(e) => onChangePart('motherboardId', e.target.value)}
                      className={selectClass}
                    >
                      {MOTHERBOARD_SOCKET_ORDER.map(({ socket, label }) => (
                        <optgroup key={socket} label={label}>
                          {MOTHERBOARD_OPTIONS.filter((item) => item.socket === socket).map(
                            (item) => (
                              <option key={item.id} value={item.id}>
                                {item.name} — {formatPKR(item.pricePkr)}
                              </option>
                            )
                          )}
                        </optgroup>
                      ))}
                    </select>
                    <ChevronDown
                      className="w-4 h-4 text-slate-500 dark:text-zinc-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="mt-2 text-xs text-slate-600 dark:text-zinc-400">
                    {parts.motherboard.specs}
                  </p>
                </div>
              </div>

              {/* 3. GPU */}
              <div className="p-5 sm:p-6 flex items-start gap-4">
                {visualParts.gpu && (
                  <div className={thumbClass} data-testid="configurator-thumb-gpu">
                    <PartVisual part={visualParts.gpu} compact />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2.5">
                    <label
                      htmlFor="select-gpu"
                      className="font-display text-sm font-semibold text-slate-950 dark:text-zinc-100"
                    >
                      Graphics Card (GPU)
                    </label>
                    <span className="font-mono tabular-nums text-sm font-semibold text-slate-900 dark:text-zinc-100">
                      {formatPKR(parts.gpu.pricePkr)}
                    </span>
                  </div>
                  <div className="relative">
                    <select
                      id="select-gpu"
                      value={selection.gpuId}
                      onChange={(e) => onChangePart('gpuId', e.target.value)}
                      className={selectClass}
                    >
                      {GPU_OPTIONS.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.name} — {formatPKR(item.pricePkr)}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      className="w-4 h-4 text-slate-500 dark:text-zinc-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="mt-2 text-xs text-slate-600 dark:text-zinc-400">
                    {parts.gpu.vram} <span aria-hidden="true">·</span> {parts.gpu.targetResolution}{' '}
                    <span aria-hidden="true">·</span> Recommended PSU: {parts.gpu.recommendedPsuWatts}W+
                  </p>
                </div>
              </div>

              {/* 4. RAM (0 PKR Markup) */}
              <div className="p-5 sm:p-6 flex items-start gap-4">
                {visualParts.ram && (
                  <div className={thumbClass} data-testid="configurator-thumb-ram">
                    <PartVisual part={visualParts.ram} compact />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2.5">
                    <div className="flex flex-wrap items-baseline gap-2">
                      <label
                        htmlFor="select-ram"
                        className="font-display text-sm font-semibold text-slate-950 dark:text-zinc-100"
                      >
                        RAM
                      </label>
                      <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                        0 PKR Markup — Live Market Cost
                      </span>
                    </div>
                    <span className="font-mono tabular-nums text-sm font-semibold text-slate-900 dark:text-zinc-100">
                      {formatPKR(parts.ram.pricePkr)}
                    </span>
                  </div>
                  <div className="relative">
                    <select
                      id="select-ram"
                      value={selection.ramId}
                      onChange={(e) => onChangePart('ramId', e.target.value)}
                      className={selectClass}
                    >
                      {RAM_OPTIONS.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.name} — {formatPKR(item.pricePkr)}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      className="w-4 h-4 text-slate-500 dark:text-zinc-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="mt-2 text-xs text-slate-600 dark:text-zinc-400">
                    {parts.ram.specs}
                  </p>
                </div>
              </div>

              {/* 5. NVMe SSD */}
              <div className="p-5 sm:p-6 flex items-start gap-4">
                {visualParts.ssd && (
                  <div className={thumbClass} data-testid="configurator-thumb-ssd">
                    <PartVisual part={visualParts.ssd} compact />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2.5">
                    <label
                      htmlFor="select-ssd"
                      className="font-display text-sm font-semibold text-slate-950 dark:text-zinc-100"
                    >
                      NVMe SSD Storage
                    </label>
                    <span className="font-mono tabular-nums text-sm font-semibold text-slate-900 dark:text-zinc-100">
                      {formatPKR(parts.ssd.pricePkr)}
                    </span>
                  </div>
                  <div className="relative">
                    <select
                      id="select-ssd"
                      value={selection.ssdId}
                      onChange={(e) => onChangePart('ssdId', e.target.value)}
                      className={selectClass}
                    >
                      {SSD_OPTIONS.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.name} — {formatPKR(item.pricePkr)}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      className="w-4 h-4 text-slate-500 dark:text-zinc-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="mt-2 text-xs text-slate-600 dark:text-zinc-400">
                    {parts.ssd.specs}
                  </p>
                </div>
              </div>

              {/* 6. PSU */}
              <div className="p-5 sm:p-6 flex items-start gap-4">
                {visualParts.psu && (
                  <div className={thumbClass} data-testid="configurator-thumb-psu">
                    <PartVisual part={visualParts.psu} compact />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2.5">
                    <label
                      htmlFor="select-psu"
                      className="font-display text-sm font-semibold text-slate-950 dark:text-zinc-100"
                    >
                      Power Supply (PSU)
                    </label>
                    <span className="font-mono tabular-nums text-sm font-semibold text-slate-900 dark:text-zinc-100">
                      {formatPKR(parts.psu.pricePkr)}
                    </span>
                  </div>
                  <div className="relative">
                    <select
                      id="select-psu"
                      value={selection.psuId}
                      onChange={(e) => onChangePart('psuId', e.target.value)}
                      className={selectClass}
                    >
                      {PSU_OPTIONS.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.name} — {formatPKR(item.pricePkr)}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      className="w-4 h-4 text-slate-500 dark:text-zinc-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="mt-2 text-xs text-slate-600 dark:text-zinc-400">
                    {parts.psu.specs}
                  </p>
                </div>
              </div>

              {/* 7. Case & Cooler */}
              <div className="p-5 sm:p-6 flex items-start gap-4">
                {visualParts.caseCooler && (
                  <div className={thumbClass} data-testid="configurator-thumb-case-cooler">
                    <PartVisual part={visualParts.caseCooler} compact />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2.5">
                    <label
                      htmlFor="select-case-cooler"
                      className="font-display text-sm font-semibold text-slate-950 dark:text-zinc-100"
                    >
                      Case &amp; Cooler
                    </label>
                    <span className="font-mono tabular-nums text-sm font-semibold text-slate-900 dark:text-zinc-100">
                      {formatPKR(parts.caseCooler.pricePkr)}
                    </span>
                  </div>
                  <div className="relative">
                    <select
                      id="select-case-cooler"
                      value={selection.caseCoolerId}
                      onChange={(e) => onChangePart('caseCoolerId', e.target.value)}
                      className={selectClass}
                    >
                      {CASE_COOLER_OPTIONS.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.name} — {formatPKR(item.pricePkr)}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      className="w-4 h-4 text-slate-500 dark:text-zinc-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="mt-2 text-xs text-slate-600 dark:text-zinc-400">
                    {parts.caseCooler.specs}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right 5 Columns: Live Sticky PKR Summary Card */}
          <aside
            aria-label="Build summary and order quote"
            className="lg:col-span-5 lg:sticky lg:top-24"
          >
            <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 p-6 sm:p-7">
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200 dark:border-zinc-800">
                <div>
                  <h3 className="font-display text-lg font-bold text-slate-950 dark:text-zinc-50">
                    Live Build Summary
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
                    {activePreset ? `Preset: ${activePreset.name}` : 'Custom Configuration'}
                  </p>
                </div>

                {/* Compatibility Indicator (Icon + Explicit Text) */}
                <div
                  data-testid="compatibility-status"
                  className={`inline-flex items-center gap-1.5 text-xs font-semibold shrink-0 ${
                    issues.length === 0
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : hasErrors
                      ? 'text-red-600 dark:text-red-400'
                      : 'text-amber-700 dark:text-amber-400'
                  }`}
                >
                  {issues.length === 0 ? (
                    <>
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                      <span>Compatible</span>
                    </>
                  ) : hasErrors ? (
                    <>
                      <ShieldAlert className="w-4 h-4" aria-hidden="true" />
                      <span>
                        {issues.length} {issues.length === 1 ? 'Issue' : 'Issues'}
                      </span>
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="w-4 h-4" aria-hidden="true" />
                      <span>PSU Warning</span>
                    </>
                  )}
                </div>
              </div>

              {/* Itemized PKR Breakdown */}
              <dl className="divide-y divide-slate-200/80 dark:divide-zinc-800/80 text-sm">
                {summaryRows.map((row) => (
                  <div
                    key={row.label}
                    className="py-3 flex items-baseline justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <dt className="text-xs text-slate-500 dark:text-zinc-400">{row.label}</dt>
                      <dd className="font-medium text-slate-900 dark:text-zinc-100 truncate">
                        {row.name}
                      </dd>
                    </div>
                    <dd className="font-mono tabular-nums text-sm font-medium text-slate-900 dark:text-zinc-100 whitespace-nowrap shrink-0">
                      {formatPKR(row.price)}
                    </dd>
                  </div>
                ))}

                {/* Free Assembly & Stress Testing Row */}
                <div className="py-3.5 flex items-baseline justify-between gap-4">
                  <div>
                    <dt className="font-medium text-slate-900 dark:text-zinc-100">
                      Assembly &amp; Stress Testing
                    </dt>
                    <dd className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
                      Cable management, Windows setup &amp; thermal QA
                    </dd>
                  </div>
                  <dd className="font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-400 whitespace-nowrap shrink-0">
                    FREE INCLUDED
                  </dd>
                </div>
              </dl>

              {/* Grand Total */}
              <div className="mt-2 pt-4 border-t border-slate-300 dark:border-zinc-700 flex items-baseline justify-between gap-4">
                <div>
                  <p className="font-display text-sm font-semibold text-slate-900 dark:text-zinc-100">
                    Grand Total (PKR)
                  </p>
                  <p className="text-xs text-slate-500 dark:text-zinc-400">
                    Official local warranties included
                  </p>
                </div>
                <p
                  data-testid="grand-total-pkr"
                  className="font-mono tabular-nums text-2xl font-bold text-slate-950 dark:text-white whitespace-nowrap"
                >
                  {formatPKR(totalPkr)}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="mt-6 space-y-2.5">
                <button
                  type="button"
                  onClick={onCheckout}
                  disabled={hasErrors}
                  data-testid="configurator-checkout-btn"
                  className="w-full inline-flex items-center justify-center gap-2 h-12 px-5 rounded-lg bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-zinc-950 text-sm font-semibold transition-colors duration-150 whitespace-nowrap cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500"
                >
                  <span>
                    {hasErrors ? 'Resolve Compatibility to Order' : 'Order on WhatsApp'}
                  </span>
                  {!hasErrors && <ArrowRight className="w-4 h-4" aria-hidden="true" />}
                </button>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={handleAddToCart}
                    disabled={hasErrors}
                    data-testid="configurator-add-cart-btn"
                    className="inline-flex items-center justify-center gap-1.5 h-11 px-4 rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-900 dark:text-zinc-100 text-xs font-semibold transition-colors duration-150 whitespace-nowrap cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500"
                  >
                    {addedToCart ? (
                      <>
                        <Check
                          className="w-4 h-4 text-emerald-600 dark:text-emerald-400"
                          aria-hidden="true"
                        />
                        <span>Added to Cart</span>
                      </>
                    ) : (
                      <>
                        <ShoppingCart className="w-4 h-4" aria-hidden="true" />
                        <span>Add to Cart</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleCopyQuote}
                    className="inline-flex items-center justify-center gap-1.5 h-11 px-4 rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-900 dark:text-zinc-100 text-xs font-semibold transition-colors duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500"
                  >
                    {copied ? (
                      <>
                        <Check
                          className="w-4 h-4 text-emerald-600 dark:text-emerald-400"
                          aria-hidden="true"
                        />
                        <span>Quote Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" aria-hidden="true" />
                        <span>Copy Quote</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
