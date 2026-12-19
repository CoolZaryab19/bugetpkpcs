import { STORE_CONFIG } from '../data/catalog';
import { AppRoute, ROUTE_PATHS } from '../utils/routes';

interface FooterProps {
  onNavigate: (route: AppRoute, sectionHash?: string) => void;
}

export default function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="border-t border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="space-y-1">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('home');
            }}
            className="font-display text-base font-bold text-slate-950 dark:text-zinc-50 inline-block"
          >
            BudgetPK <span className="text-emerald-600 dark:text-emerald-400">PCs</span>
          </a>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400">
            {STORE_CONFIG.domain} <span aria-hidden="true">·</span> {STORE_CONFIG.cityRegion}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs sm:text-sm text-slate-600 dark:text-zinc-400">
          <a
            href={ROUTE_PATHS['starter-builds']}
            onClick={(e) => {
              e.preventDefault();
              onNavigate('starter-builds');
            }}
            className="hover:text-slate-950 dark:hover:text-zinc-100 transition-colors"
          >
            Starter Builds
          </a>
          <a
            href={ROUTE_PATHS.configurator}
            onClick={(e) => {
              e.preventDefault();
              onNavigate('configurator');
            }}
            className="hover:text-slate-950 dark:hover:text-zinc-100 transition-colors"
          >
            PC Configurator
          </a>
          <a
            href={ROUTE_PATHS.parts}
            onClick={(e) => {
              e.preventDefault();
              onNavigate('parts');
            }}
            className="hover:text-slate-950 dark:hover:text-zinc-100 transition-colors"
          >
            PC Parts
          </a>
          <a
            href={ROUTE_PATHS['sim-gear']}
            onClick={(e) => {
              e.preventDefault();
              onNavigate('sim-gear');
            }}
            className="hover:text-slate-950 dark:hover:text-zinc-100 transition-colors"
          >
            Sim Racing Gear
          </a>
          <span className="text-slate-400 dark:text-zinc-600" aria-hidden="true">
            |
          </span>
          <span>
            © {new Date().getFullYear()} {STORE_CONFIG.brandName}
          </span>
        </div>
      </div>
    </footer>
  );
}
