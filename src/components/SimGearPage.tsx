import { useState } from 'react';
import { AlertCircle, ArrowRight, Ban, Gauge, Images } from 'lucide-react';
import {
  FANATEC_PRODUCTS,
  MOZA_PRODUCTS,
  SIM_GEAR_PRODUCTS,
  SimGearBrand,
  SimGearProduct,
} from '../data/catalog';
import { formatPKR } from '../utils/configurator';
import { AppRoute, buildItemDetailPath, ItemDetailTarget } from '../utils/routes';

type BrandFilter = 'all' | SimGearBrand;

interface SimGearPageProps {
  onSelectItem: (target: ItemDetailTarget) => void;
  onNavigate: (route: Exclude<AppRoute, 'item'>) => void;
}

function SimGearCard({
  product,
  onSelectItem,
}: {
  product: SimGearProduct;
  onSelectItem: (target: ItemDetailTarget) => void;
}) {
  const [imgFailed, setImgFailed] = useState(false);

  const target: ItemDetailTarget = { kind: 'sim', id: product.id };
  const detailHref = buildItemDetailPath(target);
  const slotCount = product.gallery.length || 1;

  return (
    <article
      data-testid={`sim-card-${product.id}`}
      className="group flex flex-col justify-between rounded-xl overflow-hidden border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 transition-all duration-150 hover:-translate-y-0.5 hover:border-slate-300 dark:hover:border-zinc-700"
    >
      <a
        href={detailHref}
        onClick={(e) => {
          e.preventDefault();
          onSelectItem(target);
        }}
        aria-label={`View full details and ${slotCount}-photo gallery for ${product.name}`}
        className="flex flex-col flex-1 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-emerald-500"
      >
        {/* Product Photography (4:3 uniform aspect) */}
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-zinc-950 border-b border-slate-200 dark:border-zinc-800">
          {!imgFailed ? (
            <img
              src={product.imageUrl}
              alt={product.imageAlt}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03] opacity-90"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-zinc-900 to-zinc-950">
              <Gauge className="w-10 h-10 text-zinc-400 mb-2" aria-hidden="true" />
              <p className="font-display text-sm font-semibold text-zinc-100">{product.name}</p>
              <p className="text-xs text-zinc-400 mt-1">{product.torqueLabel}</p>
            </div>
          )}

          {/* Measured bottom scrim for status & gallery count */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent px-4 pt-8 pb-3 flex items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold text-amber-300">
              <Ban className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{product.availabilityLabel}</span>
            </span>
            <span className="inline-flex items-center gap-1 font-mono tabular-nums text-zinc-200 shrink-0">
              <Images className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{slotCount} Photos</span>
            </span>
          </div>
        </div>

        {/* Details */}
        <div className="flex flex-col flex-1 justify-between p-6 pb-4">
          <div>
            <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs font-medium mb-2">
              <span className="whitespace-nowrap text-slate-600 dark:text-zinc-400">
                {product.brand}
              </span>
              <span aria-hidden="true" className="text-slate-400 dark:text-zinc-600">
                ·
              </span>
              <span className="whitespace-nowrap font-mono text-slate-600 dark:text-zinc-400">
                {product.torqueLabel}
              </span>
              <span aria-hidden="true" className="text-slate-400 dark:text-zinc-600">
                ·
              </span>
              <span className="whitespace-nowrap font-semibold text-amber-700 dark:text-amber-400">
                {product.availabilityLabel}
              </span>
            </div>

            <h2 className="font-display text-lg font-bold text-slate-950 dark:text-zinc-50 group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors leading-snug">
              {product.name}
            </h2>
            <p className="text-sm text-slate-600 dark:text-zinc-400 mt-1 mb-4">
              {product.subtitle}
            </p>

            <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-zinc-300 border-t border-slate-100 dark:border-zinc-800/90 pt-4 mb-4">
              {product.includedItems.map((item) => (
                <li key={item} className="leading-snug">
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </a>

      {/* Reference Price & Unavailable Controls */}
      <div className="px-6 pb-6 pt-4 border-t border-slate-100 dark:border-zinc-800/90 space-y-3.5">
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-xs text-slate-500 dark:text-zinc-400">
            Reference DDP Price
          </span>
          <span className="font-mono tabular-nums text-xl font-bold text-slate-700 dark:text-zinc-300">
            {formatPKR(product.pricePkr)}
          </span>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-2.5">
          <button
            type="button"
            disabled
            aria-disabled="true"
            data-testid={`sim-unavailable-btn-${product.id}`}
            className="inline-flex items-center justify-center gap-1.5 h-11 px-3.5 rounded-lg bg-slate-200 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400 text-xs font-semibold whitespace-nowrap cursor-not-allowed"
          >
            <Ban className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Unavailable</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectItem(target)}
            aria-label={`Inspect ${product.name} specs and 4-slot gallery`}
            className="inline-flex items-center justify-center gap-1.5 h-11 px-3.5 rounded-lg border border-slate-300 dark:border-zinc-700 bg-transparent hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-900 dark:text-zinc-100 text-xs font-semibold transition-colors duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500"
          >
            <span>Specs &amp; Photos</span>
            <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
}

export default function SimGearPage({ onSelectItem, onNavigate }: SimGearPageProps) {
  const [brandFilter, setBrandFilter] = useState<BrandFilter>('all');

  const visibleProducts =
    brandFilter === 'all'
      ? SIM_GEAR_PRODUCTS
      : SIM_GEAR_PRODUCTS.filter((item) => item.brand === brandFilter);

  const filterTabs: { id: BrandFilter; label: string; count: number }[] = [
    { id: 'all', label: 'All Sim Gear', count: SIM_GEAR_PRODUCTS.length },
    { id: 'Moza Racing', label: 'Moza Racing', count: MOZA_PRODUCTS.length },
    { id: 'Fanatec', label: 'Fanatec', count: FANATEC_PRODUCTS.length },
  ];

  return (
    <section
      data-testid="sim-gear-page"
      className="py-12 lg:py-16 bg-slate-50 dark:bg-zinc-950 transition-colors duration-200 min-h-[75vh]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Page Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-slate-200 dark:border-zinc-800/90 pb-8">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-medium text-amber-700 dark:text-amber-400">
              Direct Drive Sim Racing · Moza Racing &amp; Fanatec · Currently Unavailable
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-950 dark:text-zinc-50 [text-wrap:balance]">
              Sim Racing Gear
            </h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-zinc-400 leading-relaxed">
              Explore our Moza Racing and Fanatec direct drive wheelbases, GT3 steering wheels, and
              steel pedal bundles. Every listing includes a 4-photo hardware gallery and full
              technical specifications.
            </p>
          </div>

          {/* Interactive Brand Filter Tabs */}
          <div
            role="tablist"
            aria-label="Filter sim racing gear by brand"
            className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-200/80 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 self-start lg:self-auto"
          >
            {filterTabs.map((tab) => {
              const active = brandFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setBrandFilter(tab.id)}
                  data-testid={`sim-filter-${tab.id.toLowerCase().replace(/\s+/g, '-')}`}
                  className={`px-3.5 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 ${
                    active
                      ? 'bg-white dark:bg-zinc-800 text-slate-950 dark:text-zinc-50 shadow-sm'
                      : 'text-slate-600 dark:text-zinc-400 hover:text-slate-950 dark:hover:text-zinc-100'
                  }`}
                >
                  {tab.label}{' '}
                  <span className="font-mono tabular-nums opacity-75">({tab.count})</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Store-Wide Sim Gear Unavailable Notice */}
        <div
          role="status"
          data-testid="sim-gear-unavailable-notice"
          className="rounded-xl border border-amber-300/80 dark:border-amber-800/70 bg-amber-50/90 dark:bg-amber-950/30 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="flex items-start gap-3">
            <AlertCircle
              className="w-5 h-5 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div className="space-y-1">
              <p className="text-sm font-semibold text-amber-950 dark:text-amber-200">
                All Sim Racing Gear Is Currently Unavailable
              </p>
              <p className="text-xs sm:text-sm text-amber-900/85 dark:text-amber-300/85 leading-relaxed">
                Moza Racing and Fanatec orders are paused until our next DDP sea cargo batch opens.
                You can inspect all product photos and specs below, or order an available custom
                sim-racing PC today.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('starter-builds')}
            className="inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-zinc-950 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Browse Available PC Builds</span>
            <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          </button>
        </div>

        {/* Product Grid */}
        <div
          data-testid="sim-gear-grid"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8"
        >
          {visibleProducts.map((product) => (
            <SimGearCard
              key={product.id}
              product={product}
              onSelectItem={onSelectItem}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
