import { useState } from 'react';
import { Menu, Moon, ShoppingBag, Sun, X } from 'lucide-react';
import { AppRoute, ROUTE_PATHS } from '../utils/routes';

interface NavbarProps {
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  cartCount: number;
  onOpenCart: () => void;
  activeRoute: AppRoute;
  onNavigate: (route: AppRoute, sectionHash?: string) => void;
}

interface NavItem {
  label: string;
  route: AppRoute;
  href: string;
  sectionHash?: string;
}

const NAV_LINKS: NavItem[] = [
  { label: 'Starter Builds', route: 'starter-builds', href: ROUTE_PATHS['starter-builds'] },
  { label: 'PC Configurator', route: 'configurator', href: ROUTE_PATHS.configurator },
  { label: 'PC Parts', route: 'parts', href: ROUTE_PATHS.parts },
  { label: 'Sim Racing Gear', route: 'sim-gear', href: ROUTE_PATHS['sim-gear'] },
];

export default function Navbar({
  theme,
  onToggleTheme,
  cartCount,
  onOpenCart,
  activeRoute,
  onNavigate,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, item: NavItem) => {
    e.preventDefault();
    onNavigate(item.route, item.sectionHash);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-zinc-950/95 backdrop-blur-md border-b border-slate-200 dark:border-zinc-800/90 transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark */}
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('home');
              setMobileMenuOpen(false);
            }}
            className="font-display text-lg sm:text-xl font-bold tracking-tight text-slate-950 dark:text-zinc-50 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-500 rounded"
          >
            BudgetPK <span className="text-emerald-600 dark:text-emerald-400">PCs</span>
          </a>

          {/* Zone 2: Clean single-line navigation links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-zinc-300"
          >
            {NAV_LINKS.map((link) => {
              const isCurrentPage = !link.sectionHash && activeRoute === link.route;
              return (
                <a
                  key={link.href}
                  href={link.href}
                  aria-current={isCurrentPage ? 'page' : undefined}
                  onClick={(e) => handleLinkClick(e, link)}
                  className={`whitespace-nowrap shrink-0 underline-offset-4 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-500 rounded ${
                    isCurrentPage
                      ? 'text-emerald-700 dark:text-emerald-400 underline decoration-emerald-500'
                      : 'hover:text-slate-950 dark:hover:text-white hover:underline decoration-emerald-500/70'
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Theme toggle + Cart Action */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex items-center justify-center gap-2 h-10 px-3 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-100/80 dark:bg-zinc-900 text-slate-700 dark:text-zinc-200 hover:bg-slate-200/80 dark:hover:bg-zinc-800 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                  <span className="text-xs font-medium hidden sm:inline">Light</span>
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4 text-emerald-700" aria-hidden="true" />
                  <span className="text-xs font-medium hidden sm:inline">Dark</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onOpenCart}
              data-testid="navbar-cart-btn"
              aria-label={`Open cart, ${cartCount} ${cartCount === 1 ? 'item' : 'items'}`}
              className={`inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg text-xs font-semibold tracking-tight transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 ${
                cartCount > 0
                  ? 'bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-zinc-950'
                  : 'border border-slate-200 dark:border-zinc-800 bg-slate-100/80 dark:bg-zinc-900 hover:bg-slate-200/80 dark:hover:bg-zinc-800 text-slate-900 dark:text-zinc-100'
              }`}
            >
              <ShoppingBag className="w-4 h-4" aria-hidden="true" />
              <span>Cart</span>
              <span data-testid="navbar-cart-count" className="font-mono tabular-nums">
                ({cartCount})
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 dark:border-zinc-800 text-slate-700 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-900 transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Menu className="w-5 h-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="md:hidden border-t border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-4 py-4 space-y-1"
          >
            {NAV_LINKS.map((link) => {
              const isCurrentPage = !link.sectionHash && activeRoute === link.route;
              return (
                <a
                  key={link.href}
                  href={link.href}
                  aria-current={isCurrentPage ? 'page' : undefined}
                  onClick={(e) => handleLinkClick(e, link)}
                  className={`block py-2.5 px-3 rounded-lg text-sm font-medium transition-colors ${
                    isCurrentPage
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400'
                      : 'text-slate-700 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-900'
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
          </nav>
        )}
    </header>
  );
}
