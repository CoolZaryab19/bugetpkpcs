import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  Search,
  ShoppingCart,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  ALL_PC_PARTS,
  CatalogPcPart,
  PC_PART_CATEGORIES,
  PcPartCategory,
} from '../data/catalog';
import { CartItem } from '../utils/cart';
import { formatPKR } from '../utils/configurator';
import { AppRoute, buildItemDetailPath, ItemDetailTarget } from '../utils/routes';
import PartVisual from './PartVisual';

interface PcPartsPageProps {
  cartItems: CartItem[];
  onAddPartToCart: (part: CatalogPcPart) => void;
  onUsePartInBuilder: (part: CatalogPcPart) => void;
  onSelectItem: (target: ItemDetailTarget) => void;
  onNavigate: (route: AppRoute) => void;
}

type SortOption = 'default' | 'price-asc' | 'price-desc';

export default function PcPartsPage({
  cartItems,
  onAddPartToCart,
  onUsePartInBuilder,
  onSelectItem,
  onNavigate,
}: PcPartsPageProps) {
  const [activeCategory, setActiveCategory] = useState<'all' | PcPartCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('default');
  const [recentlyAddedKey, setRecentlyAddedKey] = useState<string | null>(null);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: ALL_PC_PARTS.length };
    for (const part of ALL_PC_PARTS) {
      counts[part.category] = (counts[part.category] ?? 0) + 1;
    }
    return counts;
  }, []);

  const filteredParts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    let list = ALL_PC_PARTS.filter((part) => {
      if (activeCategory !== 'all' && part.category !== activeCategory) {
        return false;
      }
      if (!query) return true;
      return (
        part.name.toLowerCase().includes(query) ||
        part.shortName.toLowerCase().includes(query) ||
        part.categoryLabel.toLowerCase().includes(query) ||
        part.platformNote.toLowerCase().includes(query) ||
        part.specs.toLowerCase().includes(query)
      );
    });

    if (sortBy === 'price-asc') {
      list = [...list].sort((a, b) => a.pricePkr - b.pricePkr);
    } else if (sortBy === 'price-desc') {
      list = [...list].sort((a, b) => b.pricePkr - a.pricePkr);
    }

    return list;
  }, [activeCategory, searchQuery, sortBy]);

  const showGroupedByCategory =
    activeCategory === 'all' && !searchQuery.trim() && sortBy === 'default';

  const handleAddPart = (part: CatalogPcPart) => {
    const key = `${part.category}:${part.id}`;
    onAddPartToCart(part);
    setRecentlyAddedKey(key);
    window.setTimeout(() => {
      setRecentlyAddedKey((current) => (current === key ? null : current));
    }, 1800);
  };

  const renderPartCard = (part: CatalogPcPart) => {
    const key = `${part.category}:${part.id}`;
    const inCartQty =
      cartItems.find((item) => item.id === `part:${part.category}:${part.id}`)?.quantity ?? 0;
    const justAdded = recentlyAddedKey === key;
    const target: ItemDetailTarget = { kind: 'part', category: part.category, id: part.id };
    const detailHref = buildItemDetailPath(target);

    return (
      <article
        key={key}
        data-testid={`part-card-${part.id}`}
        className={`group flex flex-col overflow-hidden rounded-xl bg-white dark:bg-zinc-900 border transition-all duration-150 hover:-translate-y-0.5 ${
          inCartQty > 0
            ? 'border-emerald-600 dark:border-emerald-500 shadow-sm'
            : 'border-slate-200 dark:border-zinc-800 hover:border-slate-300 dark:hover:border-zinc-700'
        }`}
      >
        <a
          href={detailHref}
          onClick={(e) => {
            e.preventDefault();
            onSelectItem(target);
          }}
          aria-label={`View full specs and details for ${part.shortName}`}
          className="flex flex-col flex-1 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-emerald-500"
        >
          <div className="aspect-[16/10] w-full overflow-hidden bg-zinc-950 border-b border-slate-200 dark:border-zinc-800 shrink-0">
            <PartVisual part={part} />
          </div>

          <div className="flex flex-col flex-1 justify-between px-5 pt-5 pb-4 sm:px-6 sm:pt-6">
            <div>
              <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-zinc-400 mb-2">
                <span className="font-medium text-slate-600 dark:text-zinc-300">
                  {part.categoryLabel}
                </span>
                <span
                  className={`font-mono ${
                    part.zeroMarkup
                      ? 'text-emerald-700 dark:text-emerald-400 font-semibold'
                      : 'text-slate-500 dark:text-zinc-400'
                  }`}
                >
                  {part.platformNote}
                </span>
              </div>

              <h3 className="font-display text-base font-bold text-slate-950 dark:text-zinc-50 group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors leading-snug mb-2">
                {part.name}
              </h3>

              <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400 leading-relaxed mb-3">
                {part.specs}
              </p>
            </div>

            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
              <span>View specs &amp; compatibility</span>
              <ArrowRight
                className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </span>
          </div>
        </a>

        <div className="px-5 pb-5 sm:px-6 sm:pb-6 pt-4 border-t border-slate-100 dark:border-zinc-800/90 space-y-3.5">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-xs text-slate-500 dark:text-zinc-400">
              {part.zeroMarkup ? 'Live Market Cost' : 'Wholesale Price'}
            </span>
            <span className="font-mono tabular-nums text-lg font-semibold text-slate-950 dark:text-zinc-50">
              {formatPKR(part.pricePkr)}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => handleAddPart(part)}
              aria-label={`Add ${part.shortName} to cart`}
              className={`inline-flex items-center justify-center gap-1.5 h-10 px-3 rounded-lg text-xs font-semibold transition-colors duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 ${
                justAdded
                  ? 'bg-emerald-600 dark:bg-emerald-500 text-white dark:text-zinc-950'
                  : 'bg-slate-900 hover:bg-emerald-600 dark:bg-zinc-800 dark:hover:bg-emerald-500 text-white dark:text-zinc-100 dark:hover:text-zinc-950'
              }`}
            >
              {justAdded ? (
                <>
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Added</span>
                </>
              ) : (
                <>
                  <ShoppingCart className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{inCartQty > 0 ? `In Cart (${inCartQty})` : 'Add to Cart'}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => onUsePartInBuilder(part)}
              aria-label={`Use ${part.shortName} in PC Configurator`}
              className="inline-flex items-center justify-center gap-1.5 h-10 px-3 rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-900 dark:text-zinc-100 text-xs font-semibold transition-colors duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Use in Builder</span>
            </button>
          </div>
        </div>
      </article>
    );
  };

  return (
    <section
      data-testid="pc-parts-page"
      className="py-10 lg:py-14 bg-slate-50 dark:bg-zinc-950 min-h-[75vh] transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Page Header & Breadcrumb */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 mb-8 border-b border-slate-200 dark:border-zinc-800">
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
              Direct Saddar &amp; Islamabad Wholesale Catalog
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 dark:text-zinc-50">
              All PC Parts &amp; Components
            </h1>
          </div>

          <p className="text-sm text-slate-600 dark:text-zinc-400 max-w-md">
            Order individual components with official local warranties, or click{' '}
            <span className="font-medium text-slate-900 dark:text-zinc-200">Use in Builder</span>{' '}
            to start a custom PC around any part.
          </p>
        </div>

        {/* Interactive Filter Tabs + Search & Sort Controls */}
        <div className="space-y-4 mb-10">
          <div
            role="tablist"
            aria-label="Filter PC parts by category"
            className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-slate-200/70 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeCategory === 'all'}
              onClick={() => setActiveCategory('all')}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeCategory === 'all'
                  ? 'bg-white dark:bg-zinc-800 text-slate-950 dark:text-zinc-50 shadow-xs'
                  : 'text-slate-600 dark:text-zinc-400 hover:text-slate-950 dark:hover:text-zinc-100'
              }`}
            >
              All Parts ({categoryCounts.all})
            </button>

            {PC_PART_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={activeCategory === cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeCategory === cat.id
                    ? 'bg-white dark:bg-zinc-800 text-slate-950 dark:text-zinc-50 shadow-xs'
                    : 'text-slate-600 dark:text-zinc-400 hover:text-slate-950 dark:hover:text-zinc-100'
                }`}
              >
                {cat.label} ({categoryCounts[cat.id] ?? 0})
              </button>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <label htmlFor="parts-search" className="sr-only">
                Search PC parts
              </label>
              <Search
                className="w-4 h-4 text-slate-400 dark:text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="parts-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search CPUs, GPUs, sockets (AM5, LGA1851), DDR5..."
                className="w-full h-11 rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-950 dark:text-zinc-100 pl-10 pr-9 text-sm placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:outline-none focus:border-emerald-600 dark:focus:border-emerald-400 focus:ring-2 focus:ring-emerald-500/20 transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear parts search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 dark:hover:text-zinc-200 cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-3">
              <span className="text-xs text-slate-500 dark:text-zinc-400 font-mono tabular-nums">
                Showing {filteredParts.length}{' '}
                {filteredParts.length === 1 ? 'component' : 'components'}
              </span>

              <div className="relative">
                <label htmlFor="parts-sort" className="sr-only">
                  Sort parts
                </label>
                <select
                  id="parts-sort"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="appearance-none h-11 rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-950 dark:text-zinc-100 pl-3.5 pr-9 text-xs font-medium focus:outline-none focus:border-emerald-600 dark:focus:border-emerald-400 focus:ring-2 focus:ring-emerald-500/20 cursor-pointer"
                >
                  <option value="default">Sort: By Category</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                </select>
                <ChevronDown
                  className="w-4 h-4 text-slate-500 dark:text-zinc-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Parts Listing */}
        {filteredParts.length === 0 ? (
          <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-10 text-center space-y-3">
            <p className="font-display text-lg font-bold text-slate-950 dark:text-zinc-50">
              No matching PC parts found
            </p>
            <p className="text-sm text-slate-600 dark:text-zinc-400">
              Try clearing your search or selecting another component category.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => {
                  setActiveCategory('all');
                  setSearchQuery('');
                  setSortBy('default');
                }}
                className="inline-flex items-center justify-center h-10 px-5 rounded-lg bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-zinc-950 text-xs font-semibold transition-colors cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          </div>
        ) : showGroupedByCategory ? (
          <div className="space-y-12">
            {PC_PART_CATEGORIES.map((category) => {
              const itemsInCategory = ALL_PC_PARTS.filter(
                (part) => part.category === category.id
              );
              if (itemsInCategory.length === 0) return null;

              return (
                <div key={category.id} className="space-y-5">
                  <div className="flex items-baseline justify-between gap-4 pb-3 border-b border-slate-200 dark:border-zinc-800">
                    <h2 className="font-display text-xl font-bold text-slate-950 dark:text-zinc-50">
                      {category.label}
                    </h2>
                    <span className="font-mono text-xs text-slate-500 dark:text-zinc-400 tabular-nums">
                      {itemsInCategory.length}{' '}
                      {itemsInCategory.length === 1 ? 'option' : 'options'}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {itemsInCategory.map(renderPartCard)}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredParts.map(renderPartCard)}
          </div>
        )}
      </div>
    </section>
  );
}
