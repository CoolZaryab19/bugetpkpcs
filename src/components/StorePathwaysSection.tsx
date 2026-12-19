import { ArrowRight } from 'lucide-react';
import { ALL_PC_PARTS, SIM_GEAR_PRODUCTS, STARTER_PRESETS } from '../data/catalog';
import { formatPKR, getStarterPresetSellingPrice } from '../utils/configurator';
import { AppRoute } from '../utils/routes';

interface StorePathwaysSectionProps {
  onNavigate: (route: AppRoute) => void;
}

export default function StorePathwaysSection({ onNavigate }: StorePathwaysSectionProps) {
  const lowestStarterPrice = Math.min(
    ...STARTER_PRESETS.map((preset) => getStarterPresetSellingPrice(preset))
  );
  const lowestPartPrice = Math.min(...ALL_PC_PARTS.map((part) => part.pricePkr));

  const pathways: {
    index: string;
    kicker: string;
    title: string;
    description: string;
    meta: string;
    ctaLabel: string;
    route: AppRoute;
  }[] = [
    {
      index: '01.',
      kicker: 'Pre-Configured Gaming PCs',
      title: 'Starter Builds',
      description:
        'Four DDR5 tiers from budget 1080p gaming to RTX 5090 4K flagship builds with AMD & Intel switches and Lian Li / Corsair cases.',
      meta: `${STARTER_PRESETS.length} ready tiers · From ${formatPKR(lowestStarterPrice)}`,
      ctaLabel: 'Explore Starter Builds',
      route: 'starter-builds',
    },
    {
      index: '02.',
      kicker: 'Live PKR Custom Builder',
      title: 'PC Configurator',
      description:
        'Choose every component across AMD Ryzen 5/7/9, Intel Core i5/i7/i9 & Core Ultra, up to 64GB DDR5, and RTX 50-series GPUs.',
      meta: '7 component slots · Free assembly & thermal QA',
      ctaLabel: 'Open PC Configurator',
      route: 'configurator',
    },
    {
      index: '03.',
      kicker: 'Individual Hardware',
      title: 'PC Parts Catalog',
      description:
        'Browse every CPU, motherboard, graphics card, 0%-markup RAM kit, NVMe SSD, PSU, and chassis at live Pakistan wholesale pricing.',
      meta: `${ALL_PC_PARTS.length} components · From ${formatPKR(lowestPartPrice)}`,
      ctaLabel: 'Browse All PC Parts',
      route: 'parts',
    },
    {
      index: '04.',
      kicker: 'Moza Racing & Fanatec · Unavailable',
      title: 'Sim Racing Gear',
      description:
        'Direct drive wheelbases, GT3 rims, and steel pedal bundles from Moza Racing and Fanatec with 4-photo galleries. Currently unavailable for order.',
      meta: `${SIM_GEAR_PRODUCTS.length} models · Currently Unavailable`,
      ctaLabel: 'View Sim Racing Catalog',
      route: 'sim-gear',
    },
  ];

  return (
    <section
      aria-label="Shop categories"
      className="py-16 lg:py-20 bg-slate-50 dark:bg-zinc-950 transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400 mb-2">
              Shop BudgetPK PCs
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 dark:text-zinc-50">
              Choose How You Want to Build
            </h2>
          </div>
          <p className="text-sm text-slate-600 dark:text-zinc-400 max-w-md">
            Jump straight into ready-to-order Starter Builds, configure a custom rig part by part,
            browse individual wholesale parts, or explore our Sim Racing Gear lineup.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {pathways.map((item) => (
            <article
              key={item.route}
              className="flex flex-col justify-between rounded-xl p-6 sm:p-7 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 hover:border-emerald-600/60 dark:hover:border-emerald-500/60 transition-all duration-150 hover:-translate-y-0.5"
            >
              <div>
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-zinc-400 mb-3">
                  <span className="font-mono text-emerald-700 dark:text-emerald-400 font-semibold">
                    {item.index}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{item.kicker}</span>
                </div>

                <h3 className="font-display text-xl font-bold text-slate-950 dark:text-zinc-50 mb-2.5">
                  {item.title}
                </h3>

                <p className="text-sm text-slate-600 dark:text-zinc-400 leading-relaxed mb-6">
                  {item.description}
                </p>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-zinc-800/90 space-y-4">
                <p className="font-mono text-xs text-slate-500 dark:text-zinc-400 tabular-nums">
                  {item.meta}
                </p>

                <button
                  type="button"
                  onClick={() => onNavigate(item.route)}
                  data-testid={`home-pathway-${item.route}`}
                  className="w-full inline-flex items-center justify-center gap-2 h-11 px-4 rounded-lg bg-slate-900 hover:bg-emerald-600 dark:bg-zinc-800 dark:hover:bg-emerald-500 text-white dark:text-zinc-100 dark:hover:text-zinc-950 text-sm font-semibold transition-colors duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500"
                >
                  <span>{item.ctaLabel}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
