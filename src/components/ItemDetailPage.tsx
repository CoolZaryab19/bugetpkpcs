import { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Ban,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  Gauge,
  ShoppingCart,
  SlidersHorizontal,
} from 'lucide-react';
import {
  CatalogPcPart,
  SimGearProduct,
  StarterPreset,
  STORE_CONFIG,
} from '../data/catalog';
import { CartItem } from '../utils/cart';
import { copyTextToClipboard } from '../utils/clipboard';
import { buildMozaQuoteText, formatPKR } from '../utils/configurator';
import {
  LinkedCatalogItem,
  resolveItemDetail,
} from '../utils/itemDetails';
import {
  AppRoute,
  buildItemDetailPath,
  getParentRouteForItem,
  ItemDetailTarget,
} from '../utils/routes';
import PartVisual from './PartVisual';

interface ItemDetailPageProps {
  target: ItemDetailTarget | null;
  cartItems: CartItem[];
  onNavigate: (route: Exclude<AppRoute, 'item'>, sectionHash?: string) => void;
  onSelectItem: (target: ItemDetailTarget) => void;
  onAddPartToCart: (part: CatalogPcPart) => void;
  onCheckoutPart: (part: CatalogPcPart) => void;
  onUsePartInBuilder: (part: CatalogPcPart) => void;
  onAddPresetToCart: (preset: StarterPreset) => void;
  onCheckoutPreset: (preset: StarterPreset) => void;
  onCustomizePresetInBuilder: (preset: StarterPreset) => void;
  onAddMozaToCart: (product: SimGearProduct) => void;
  onCheckoutMoza: (product: SimGearProduct) => void;
}

function LinkedItemCard({
  item,
  onSelectItem,
}: {
  item: LinkedCatalogItem;
  onSelectItem: (target: ItemDetailTarget) => void;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const href = buildItemDetailPath(item.target);

  return (
    <a
      href={href}
      onClick={(e) => {
        e.preventDefault();
        onSelectItem(item.target);
      }}
      className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-emerald-600/60 dark:hover:border-emerald-500/60 transition-all duration-150 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500"
    >
      <div className="aspect-[16/10] w-full overflow-hidden bg-zinc-950 border-b border-slate-200 dark:border-zinc-800 shrink-0">
        {item.partVisual ? (
          <PartVisual part={item.partVisual} />
        ) : item.imageUrl && !imgFailed ? (
          <img
            src={item.imageUrl}
            alt={item.imageAlt ?? item.title}
            referrerPolicy="no-referrer"
            loading="lazy"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center bg-zinc-950">
            <Gauge className="w-8 h-8 text-emerald-400 mb-2" aria-hidden="true" />
            <span className="font-display text-xs font-semibold text-zinc-200">
              {item.title}
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-col flex-1 justify-between p-5">
        <div>
          <p
            className={`text-xs font-mono mb-1.5 truncate ${
              item.unavailable
                ? 'text-amber-700 dark:text-amber-400'
                : 'text-slate-500 dark:text-zinc-400'
            }`}
          >
            {item.meta}
          </p>
          <h3 className="font-display text-base font-bold text-slate-950 dark:text-zinc-50 group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors leading-snug mb-1.5">
            {item.title}
          </h3>
          <p className="text-xs text-slate-600 dark:text-zinc-400 line-clamp-2 leading-relaxed">
            {item.subtitle}
          </p>
        </div>

        <div className="flex items-baseline justify-between gap-2 pt-4 mt-4 border-t border-slate-100 dark:border-zinc-800/90">
          <span className="font-mono tabular-nums text-base font-semibold text-slate-950 dark:text-zinc-50">
            {formatPKR(item.pricePkr)}
          </span>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
            <span>View Details</span>
            <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
          </span>
        </div>
      </div>
    </a>
  );
}

export default function ItemDetailPage({
  target,
  cartItems,
  onNavigate,
  onSelectItem,
  onAddPartToCart,
  onCheckoutPart,
  onUsePartInBuilder,
  onAddPresetToCart,
  onCheckoutPreset,
  onCustomizePresetInBuilder,
  onAddMozaToCart,
  onCheckoutMoza,
}: ItemDetailPageProps) {
  const detail = resolveItemDetail(target);
  const parentInfo = getParentRouteForItem(target);
  const [justAdded, setJustAdded] = useState(false);
  const [copiedQuote, setCopiedQuote] = useState(false);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [activeMozaSlideIndex, setActiveMozaSlideIndex] = useState(0);
  const [failedMozaSlots, setFailedMozaSlots] = useState<Record<number, boolean>>({});

  useEffect(() => {
    setJustAdded(false);
    setCopiedQuote(false);
    setHeroImgFailed(false);
    setActiveMozaSlideIndex(0);
    setFailedMozaSlots({});
  }, [target]);

  if (!detail) {
    return (
      <section
        data-testid="item-not-found"
        className="py-16 lg:py-24 bg-slate-50 dark:bg-zinc-950 min-h-[70vh]"
      >
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-5">
          <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
            BudgetPK PCs Catalog
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-950 dark:text-zinc-50">
            Product Not Found
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-zinc-400 max-w-md mx-auto">
            The component, starter build, or sim racing bundle you opened isn&apos;t in our active
            catalog. Browse our current lineup below.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-3">
            <button
              type="button"
              onClick={() => onNavigate('parts')}
              className="inline-flex items-center justify-center h-11 px-5 rounded-lg bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-zinc-950 text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              Browse PC Parts
            </button>
            <button
              type="button"
              onClick={() => onNavigate('starter-builds')}
              className="inline-flex items-center justify-center h-11 px-5 rounded-lg border border-slate-300 dark:border-zinc-700 hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-900 dark:text-zinc-100 text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              View Starter Builds
            </button>
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="inline-flex items-center justify-center h-11 px-5 rounded-lg border border-slate-300 dark:border-zinc-700 hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-900 dark:text-zinc-100 text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              Return Home
            </button>
          </div>
        </div>
      </section>
    );
  }

  const cartItemId =
    detail.kind === 'part' && detail.part
      ? `part:${detail.part.category}:${detail.part.id}`
      : detail.kind === 'preset' && detail.preset
      ? `preset:${detail.preset.id}`
      : detail.kind === 'sim' && detail.simGear
      ? `moza:${detail.simGear.id}`
      : '';

  const inCartQty = cartItems.find((item) => item.id === cartItemId)?.quantity ?? 0;

  const handlePrimaryAddToCart = () => {
    if (!detail.available) return;
    if (detail.kind === 'part' && detail.part) {
      onAddPartToCart(detail.part);
    } else if (detail.kind === 'preset' && detail.preset) {
      onAddPresetToCart(detail.preset);
    } else if (detail.kind === 'sim' && detail.simGear) {
      onAddMozaToCart(detail.simGear);
    }
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1800);
  };

  const handleBuyNow = () => {
    if (!detail.available) return;
    if (detail.kind === 'part' && detail.part) {
      onCheckoutPart(detail.part);
    } else if (detail.kind === 'preset' && detail.preset) {
      onCheckoutPreset(detail.preset);
    } else if (detail.kind === 'sim' && detail.simGear) {
      onCheckoutMoza(detail.simGear);
    }
  };

  const handleCopySimQuote = async () => {
    if (!detail.simGear || !detail.available) return;
    const ok = await copyTextToClipboard(buildMozaQuoteText(detail.simGear));
    if (ok) {
      setCopiedQuote(true);
      window.setTimeout(() => setCopiedQuote(false), 2400);
    }
  };

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const cpuPreview = detail.presetBreakdown?.find((row) => row.part.category === 'cpu');
  const gpuPreview = detail.presetBreakdown?.find((row) => row.part.category === 'gpu');

  const simGallery =
    detail.kind === 'sim' && detail.simGear
      ? detail.simGear.gallery.length > 0
        ? detail.simGear.gallery
        : [
            {
              url: detail.simGear.imageUrl,
              alt: detail.simGear.imageAlt,
              label: detail.simGear.name,
            },
          ]
      : [];
  const safeSimIndex =
    simGallery.length > 0 ? Math.min(activeMozaSlideIndex, simGallery.length - 1) : 0;
  const activeSimSlide = simGallery[safeSimIndex];

  const handleStepSimSlide = (delta: number) => {
    if (simGallery.length <= 1) return;
    setActiveMozaSlideIndex(
      (prev) => (prev + delta + simGallery.length) % simGallery.length
    );
  };

  return (
    <section
      data-testid="item-detail-page"
      className="bg-slate-50 dark:bg-zinc-950 pb-24 lg:pb-16 transition-colors duration-200"
    >
      {/* Top Breadcrumb Bar */}
      <div className="border-b border-slate-200 dark:border-zinc-800/90 bg-white/70 dark:bg-zinc-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-zinc-400">
            <button
              type="button"
              onClick={() => onNavigate(parentInfo.route, parentInfo.sectionHash)}
              className="inline-flex items-center gap-1.5 font-semibold text-slate-700 dark:text-zinc-300 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{parentInfo.label}</span>
            </button>
            <span aria-hidden="true">/</span>
            <span className="text-slate-900 dark:text-zinc-100 font-medium truncate max-w-[240px] sm:max-w-md">
              {detail.shortTitle}
            </span>
          </div>

          <nav
            aria-label="Product sections"
            className="hidden md:flex items-center gap-5 text-xs font-medium text-slate-500 dark:text-zinc-400"
          >
            <button
              type="button"
              onClick={() => scrollToSection('detail-overview')}
              className="hover:text-slate-950 dark:hover:text-zinc-100 transition-colors cursor-pointer whitespace-nowrap"
            >
              Overview
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('detail-specs')}
              className="hover:text-slate-950 dark:hover:text-zinc-100 transition-colors cursor-pointer whitespace-nowrap"
            >
              {detail.kind === 'preset' ? 'Included Parts & Specs' : 'Technical Specs'}
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('detail-compatibility')}
              className="hover:text-slate-950 dark:hover:text-zinc-100 transition-colors cursor-pointer whitespace-nowrap"
            >
              Compatibility
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('detail-fulfillment')}
              className="hover:text-slate-950 dark:hover:text-zinc-100 transition-colors cursor-pointer whitespace-nowrap"
            >
              Warranty &amp; Delivery
            </button>
          </nav>
        </div>
      </div>

      {/* Above-the-Fold Contiguous Purchase Hero */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 lg:pt-12 pb-12 lg:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Sticky Gallery Column */}
          <div className="lg:col-span-7 lg:sticky lg:top-24 space-y-4">
            <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
              {detail.kind === 'part' && detail.part ? (
                <div
                  className={`aspect-[4/3] w-full overflow-hidden ${
                    detail.part.imageBackdrop === 'light' ? 'bg-white' : 'bg-zinc-950'
                  }`}
                >
                  <PartVisual
                    part={detail.part}
                    fit={detail.part.imageFit ?? 'cover'}
                  />
                </div>
              ) : detail.kind === 'sim' && detail.simGear && activeSimSlide ? (
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-zinc-950">
                  {!failedMozaSlots[safeSimIndex] ? (
                    <img
                      src={activeSimSlide.url}
                      alt={activeSimSlide.alt}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedMozaSlots((prev) => ({ ...prev, [safeSimIndex]: true }))
                      }
                      className="w-full h-full object-cover object-center"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-zinc-950">
                      <Gauge className="w-12 h-12 text-emerald-400 mb-3" aria-hidden="true" />
                      <p className="font-display text-lg font-bold text-zinc-100">
                        {detail.title}
                      </p>
                      <p className="text-sm text-zinc-400 mt-1">{activeSimSlide.label}</p>
                    </div>
                  )}

                  {simGallery.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={() => handleStepSimSlide(-1)}
                        aria-label="Previous product image"
                        className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-lg bg-zinc-950/75 hover:bg-zinc-950 text-zinc-100 border border-white/15 inline-flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400"
                      >
                        <ChevronLeft className="w-5 h-5" aria-hidden="true" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleStepSimSlide(1)}
                        aria-label="Next product image"
                        className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-lg bg-zinc-950/75 hover:bg-zinc-950 text-zinc-100 border border-white/15 inline-flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400"
                      >
                        <ChevronRight className="w-5 h-5" aria-hidden="true" />
                      </button>

                      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent px-4 pt-8 pb-3 flex items-center justify-between gap-2 text-xs text-zinc-100">
                        <span className="font-medium truncate">{activeSimSlide.label}</span>
                        <span className="font-mono tabular-nums text-zinc-300 shrink-0">
                          {safeSimIndex + 1} / {simGallery.length}
                        </span>
                      </div>
                    </>
                  )}
                </div>
              ) : (
                <div className="aspect-[16/10] w-full overflow-hidden bg-zinc-950">
                  {!heroImgFailed ? (
                    <img
                      src={detail.preset?.imageUrl ?? STORE_CONFIG.heroImageUrl}
                      alt={detail.preset?.imageAlt ?? `${detail.title} — ${STORE_CONFIG.heroImageAlt}`}
                      referrerPolicy="no-referrer"
                      onError={() => setHeroImgFailed(true)}
                      className="w-full h-full object-cover object-center"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-zinc-950">
                      <p className="font-display text-lg font-bold text-zinc-100">
                        {detail.title}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Sim Racing Multi-Image Thumbnail Slots (Moza Racing & Fanatec) */}
            {detail.kind === 'sim' && simGallery.length > 1 && (
              <div
                data-testid="sim-gallery-slots"
                className="grid grid-cols-2 sm:grid-cols-4 gap-3"
              >
                {simGallery.map((slide, index) => {
                  const isActive = index === safeSimIndex;
                  return (
                    <button
                      key={`${slide.label}-${index}`}
                      type="button"
                      onClick={() => setActiveMozaSlideIndex(index)}
                      aria-label={`View image ${index + 1}: ${slide.label}`}
                      aria-pressed={isActive}
                      data-testid={`sim-gallery-slot-${index}`}
                      className={`group text-left rounded-xl overflow-hidden border bg-white dark:bg-zinc-900 transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 ${
                        isActive
                          ? 'border-emerald-600 dark:border-emerald-500 ring-1 ring-emerald-500/40'
                          : 'border-slate-200 dark:border-zinc-800 hover:border-slate-300 dark:hover:border-zinc-700 opacity-85 hover:opacity-100'
                      }`}
                    >
                      <div className="aspect-[4/3] w-full overflow-hidden bg-zinc-950 border-b border-slate-200 dark:border-zinc-800">
                        {!failedMozaSlots[index] ? (
                          <img
                            src={slide.url}
                            alt={slide.alt}
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setFailedMozaSlots((prev) => ({ ...prev, [index]: true }))
                            }
                            className="w-full h-full object-cover object-center transition-transform duration-200 group-hover:scale-[1.03]"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-zinc-950">
                            <Gauge className="w-5 h-5 text-emerald-400" aria-hidden="true" />
                          </div>
                        )}
                      </div>
                      <div className="px-2.5 py-2 flex items-center justify-between gap-1.5">
                        <span
                          className={`text-[11px] font-medium truncate ${
                            isActive
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : 'text-slate-600 dark:text-zinc-400'
                          }`}
                        >
                          {slide.label}
                        </span>
                        <span className="font-mono text-[10px] text-slate-400 dark:text-zinc-500 tabular-nums shrink-0">
                          0{index + 1}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Starter Build Core Silicon Strip */}
            {detail.kind === 'preset' && (cpuPreview || gpuPreview) && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[cpuPreview, gpuPreview]
                  .filter((item): item is NonNullable<typeof item> => Boolean(item))
                  .map((entry) => (
                    <a
                      key={entry.part.id}
                      href={buildItemDetailPath(entry.target)}
                      onClick={(e) => {
                        e.preventDefault();
                        onSelectItem(entry.target);
                      }}
                      className="group flex items-center gap-3.5 p-3 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-emerald-600/60 dark:hover:border-emerald-500/60 transition-colors"
                    >
                      <div className="w-20 h-14 rounded-lg overflow-hidden border border-slate-200 dark:border-zinc-800 shrink-0 bg-zinc-950">
                        <PartVisual part={entry.part} compact />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs text-slate-500 dark:text-zinc-400">
                          {entry.role}
                        </p>
                        <p className="font-display text-sm font-bold text-slate-950 dark:text-zinc-50 group-hover:text-emerald-700 dark:group-hover:text-emerald-400 truncate transition-colors">
                          {entry.part.shortName}
                        </p>
                        <p className="font-mono text-xs text-slate-500 dark:text-zinc-400 tabular-nums">
                          {formatPKR(entry.part.pricePkr)}
                        </p>
                      </div>
                    </a>
                  ))}
              </div>
            )}
          </div>

          {/* Right Contiguous Purchase Module */}
          <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 sm:p-8 space-y-6">
            <div>
              <p
                className={`text-xs font-medium mb-2 ${
                  detail.available
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-amber-700 dark:text-amber-400'
                }`}
              >
                {detail.kicker}
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 dark:text-zinc-50 leading-tight [text-wrap:balance]">
                {detail.title}
              </h1>
              <p className="text-sm sm:text-base text-slate-600 dark:text-zinc-400 leading-relaxed mt-3">
                {detail.leadDescription}
              </p>
            </div>

            {/* Quick Spec Metrics (Clean Unboxed Hairline Grid) */}
            <dl className="grid grid-cols-2 gap-x-4 gap-y-4 py-5 border-y border-slate-200 dark:border-zinc-800">
              {detail.quickMetrics.map((metric) => (
                <div key={metric.label} className="min-w-0">
                  <dt className="text-xs text-slate-500 dark:text-zinc-400 mb-0.5">
                    {metric.label}
                  </dt>
                  <dd
                    className={`font-mono text-xs sm:text-sm font-semibold tabular-nums leading-snug ${
                      !detail.available && metric.label === 'Availability'
                        ? 'text-amber-700 dark:text-amber-400'
                        : 'text-slate-950 dark:text-zinc-100'
                    }`}
                  >
                    {metric.value}
                  </dd>
                </div>
              ))}
            </dl>

            {/* Price & Availability */}
            <div className="space-y-1.5">
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-xs font-medium text-slate-500 dark:text-zinc-400">
                  {detail.priceLabel}
                </span>
                <span
                  data-testid="item-detail-price"
                  className={`font-mono tabular-nums text-2xl sm:text-3xl font-bold ${
                    detail.available
                      ? 'text-slate-950 dark:text-zinc-50'
                      : 'text-slate-600 dark:text-zinc-400'
                  }`}
                >
                  {formatPKR(detail.pricePkr)}
                </span>
              </div>
              <p
                data-testid="item-detail-availability"
                className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                  detail.available
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-amber-700 dark:text-amber-400'
                }`}
              >
                {!detail.available && <Ban className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
                <span>{detail.availabilityNote}</span>
              </p>
              <p className="text-xs text-slate-500 dark:text-zinc-400 leading-relaxed">
                {detail.pricingNote}
              </p>
            </div>

            {/* Primary & Secondary Actions */}
            <div className="space-y-3 pt-1">
              {detail.available ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={handlePrimaryAddToCart}
                    data-testid="item-detail-add-to-cart"
                    className={`inline-flex items-center justify-center gap-2 h-12 px-5 rounded-lg text-sm font-semibold transition-colors duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 ${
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
                        <span>{inCartQty > 0 ? `In Cart (${inCartQty})` : 'Add to Cart'}</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleBuyNow}
                    data-testid="item-detail-buy-now"
                    className="inline-flex items-center justify-center gap-2 h-12 px-5 rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-zinc-950 text-sm font-semibold transition-colors duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500"
                  >
                    <span>Order on WhatsApp</span>
                    <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <div className="space-y-2.5">
                  <button
                    type="button"
                    disabled
                    aria-disabled="true"
                    data-testid="item-detail-unavailable-btn"
                    className="w-full inline-flex items-center justify-center gap-2 h-12 px-5 rounded-lg bg-slate-200 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400 text-sm font-semibold whitespace-nowrap cursor-not-allowed"
                  >
                    <Ban className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Currently Unavailable</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onNavigate('starter-builds')}
                    className="w-full inline-flex items-center justify-center gap-2 h-11 px-4 rounded-lg border border-slate-300 dark:border-zinc-700 bg-transparent hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-900 dark:text-zinc-100 text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500"
                  >
                    <span>Explore Available Sim-Racing PCs</span>
                    <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </button>
                </div>
              )}

              {detail.kind === 'part' && detail.part && (
                <button
                  type="button"
                  onClick={() => onUsePartInBuilder(detail.part!)}
                  className="w-full inline-flex items-center justify-center gap-2 h-11 px-4 rounded-lg border border-slate-300 dark:border-zinc-700 bg-transparent hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-900 dark:text-zinc-100 text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500"
                >
                  <SlidersHorizontal className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Use in PC Configurator</span>
                </button>
              )}

              {detail.kind === 'preset' && detail.preset && (
                <button
                  type="button"
                  onClick={() => onCustomizePresetInBuilder(detail.preset!)}
                  className="w-full inline-flex items-center justify-center gap-2 h-11 px-4 rounded-lg border border-slate-300 dark:border-zinc-700 bg-transparent hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-900 dark:text-zinc-100 text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500"
                >
                  <SlidersHorizontal className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Customize in PC Configurator</span>
                </button>
              )}

              {detail.kind === 'sim' && detail.simGear && detail.available && (
                <button
                  type="button"
                  onClick={handleCopySimQuote}
                  className="w-full inline-flex items-center justify-center gap-2 h-11 px-4 rounded-lg border border-slate-300 dark:border-zinc-700 bg-transparent hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-900 dark:text-zinc-100 text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500"
                >
                  {copiedQuote ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
                      <span>Quote Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Copy DDP Pre-Order Quote</span>
                    </>
                  )}
                </button>
              )}
            </div>

            {/* Scroll Cue to Below-the-Fold Details */}
            <div className="pt-4 border-t border-slate-200 dark:border-zinc-800">
              <button
                type="button"
                onClick={() => scrollToSection('detail-overview')}
                className="w-full inline-flex items-center justify-between gap-2 text-xs font-medium text-slate-600 dark:text-zinc-400 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors cursor-pointer"
              >
                <span>Scroll down for full specifications, compatibility &amp; warranty</span>
                <ArrowDown className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 1: Overview & Key Engineering Highlights */}
      <div
        id="detail-overview"
        className="scroll-mt-20 border-t border-slate-200 dark:border-zinc-800/90 bg-white dark:bg-zinc-900/40"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
            <div className="lg:col-span-5 space-y-3">
              <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                01. Product Overview
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 dark:text-zinc-50 [text-wrap:balance]">
                Why {detail.shortTitle}
              </h2>
              <p className="text-sm sm:text-base text-slate-600 dark:text-zinc-400 leading-relaxed pt-1">
                {detail.extendedOverview}
              </p>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-8">
              {detail.highlights.map((item, index) => (
                <div
                  key={item.title}
                  className="pt-5 border-t border-slate-200 dark:border-zinc-800 space-y-2"
                >
                  <span className="font-mono text-xs text-emerald-700 dark:text-emerald-400 tabular-nums">
                    0{index + 1}
                  </span>
                  <h3 className="font-display text-base font-bold text-slate-950 dark:text-zinc-50 leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 2: Technical Specifications (+ Clickable Itemized Parts for Starter Builds) */}
      <div
        id="detail-specs"
        className="scroll-mt-20 border-t border-slate-200 dark:border-zinc-800/90 bg-slate-50 dark:bg-zinc-950"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16 space-y-12">
          {/* Starter Build Itemized Component Table */}
          {detail.kind === 'preset' && detail.presetBreakdown && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400 mb-1.5">
                    02. Complete Hardware Breakdown
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 dark:text-zinc-50">
                    Every Component Inside This Build
                  </h2>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400">
                  Click any component row to inspect its full specifications.
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 divide-y divide-slate-200 dark:divide-zinc-800 overflow-hidden">
                {detail.presetBreakdown.map((row) => (
                  <a
                    key={row.role}
                    href={buildItemDetailPath(row.target)}
                    onClick={(e) => {
                      e.preventDefault();
                      onSelectItem(row.target);
                    }}
                    className="group flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 sm:px-6 sm:py-4 hover:bg-slate-50 dark:hover:bg-zinc-800/50 transition-colors"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="w-16 h-12 rounded-lg overflow-hidden border border-slate-200 dark:border-zinc-800 shrink-0 bg-zinc-950">
                        <PartVisual part={row.part} compact />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs text-slate-500 dark:text-zinc-400">{row.role}</p>
                        <p className="font-display text-sm sm:text-base font-bold text-slate-950 dark:text-zinc-50 group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors truncate">
                          {row.part.name}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-zinc-400 truncate">
                          {row.part.specs}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0 pl-20 sm:pl-0">
                      <span className="font-mono tabular-nums text-sm font-semibold text-slate-950 dark:text-zinc-100">
                        {formatPKR(row.part.pricePkr)}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
                        <span>Inspect</span>
                        <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                      </span>
                    </div>
                  </a>
                ))}

                <div className="flex items-center justify-between gap-4 px-4 sm:px-6 py-4 bg-emerald-50/70 dark:bg-emerald-950/25">
                  <div>
                    <p className="text-sm font-semibold text-emerald-900 dark:text-emerald-300">
                      Assembly, Clean Cable Management, Windows Setup &amp; Thermal Stress Testing
                    </p>
                    <p className="text-xs text-emerald-800/80 dark:text-emerald-400/80">
                      Completed in-house in Islamabad &amp; Rawalpindi prior to handover
                    </p>
                  </div>
                  <span className="font-mono text-xs sm:text-sm font-bold text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
                    FREE INCLUDED
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Full Specifications Sheet + In The Box */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
            <div className="lg:col-span-8 space-y-5">
              <div>
                <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400 mb-1.5">
                  {detail.kind === 'preset' ? '03. Summary Spec Sheet' : '02. Technical Specifications'}
                </p>
                <h2 className="font-display text-2xl font-bold tracking-tight text-slate-950 dark:text-zinc-50">
                  Full Specifications
                </h2>
              </div>

              <dl className="divide-y divide-slate-200 dark:divide-zinc-800 border-y border-slate-200 dark:border-zinc-800">
                {detail.specifications.map((spec) => (
                  <div
                    key={spec.label}
                    className="py-3.5 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4"
                  >
                    <dt className="sm:col-span-5 text-xs sm:text-sm font-medium text-slate-500 dark:text-zinc-400">
                      {spec.label}
                    </dt>
                    <dd className="sm:col-span-7 text-sm font-medium text-slate-950 dark:text-zinc-100 font-mono tabular-nums sm:text-right">
                      {spec.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="lg:col-span-4 space-y-5">
              <div>
                <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400 mb-1.5">
                  Package Contents
                </p>
                <h3 className="font-display text-xl font-bold tracking-tight text-slate-950 dark:text-zinc-50">
                  What&apos;s Included
                </h3>
              </div>

              <ul className="space-y-3.5 pt-2 border-t border-slate-200 dark:border-zinc-800">
                {detail.whatsIncluded.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-zinc-300 leading-relaxed"
                  >
                    <CheckCircle2
                      className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 3: Compatibility & Recommended Pairings */}
      {detail.compatibleItems.length > 0 && (
        <div
          id="detail-compatibility"
          className="scroll-mt-20 border-t border-slate-200 dark:border-zinc-800/90 bg-white dark:bg-zinc-900/40"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16 space-y-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400 mb-1.5">
                  Verified Compatibility
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 dark:text-zinc-50">
                  {detail.compatibilityHeading}
                </h2>
              </div>
              <p className="text-sm text-slate-600 dark:text-zinc-400 max-w-xl">
                {detail.compatibilitySummary}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {detail.compatibleItems.map((item) => (
                <LinkedItemCard
                  key={`${item.target.kind}-${item.target.id}`}
                  item={item}
                  onSelectItem={onSelectItem}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SECTION 4: Islamabad & Rawalpindi Sourcing, Warranty & Delivery */}
      <div
        id="detail-fulfillment"
        className="scroll-mt-20 border-t border-slate-200 dark:border-zinc-800/90 bg-slate-50 dark:bg-zinc-950"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16 space-y-8">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
              BudgetPK PCs Standard · Islamabad &amp; Rawalpindi
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 dark:text-zinc-50">
              Sourcing, Warranty &amp; Local Delivery
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {detail.fulfillmentPoints.map((point) => (
              <div
                key={point.title}
                className="pt-5 border-t border-slate-200 dark:border-zinc-800 space-y-2"
              >
                <h3 className="font-display text-base font-bold text-slate-950 dark:text-zinc-50 leading-snug">
                  {point.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
                  {point.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* SECTION 5: Related Items */}
      {detail.relatedItems.length > 0 && (
        <div
          id="detail-related"
          className="scroll-mt-20 border-t border-slate-200 dark:border-zinc-800/90 bg-white dark:bg-zinc-900/40"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16 space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400 mb-1.5">
                  Keep Exploring
                </p>
                <h2 className="font-display text-2xl font-bold tracking-tight text-slate-950 dark:text-zinc-50">
                  {detail.relatedHeading}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => onNavigate(parentInfo.route, parentInfo.sectionHash)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline underline-offset-4 cursor-pointer whitespace-nowrap"
              >
                <span>View Full Catalog</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {detail.relatedItems.map((item) => (
                <LinkedItemCard
                  key={`${item.target.kind}-${item.target.id}`}
                  item={item}
                  onSelectItem={onSelectItem}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Compact Mobile Sticky Buy Bar (< lg, <= 64px height to respect 15% mobile sticky cap) */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 h-16 bg-white/95 dark:bg-zinc-950/95 backdrop-blur-md border-t border-slate-200 dark:border-zinc-800 px-4 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] text-slate-500 dark:text-zinc-400 truncate">
            {detail.shortTitle}
          </p>
          <p className="font-mono tabular-nums text-base font-bold text-slate-950 dark:text-zinc-50">
            {formatPKR(detail.pricePkr)}
          </p>
        </div>

        {detail.available ? (
          <button
            type="button"
            onClick={handlePrimaryAddToCart}
            className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-lg bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-zinc-950 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
          >
            {justAdded ? (
              <>
                <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Added</span>
              </>
            ) : (
              <>
                <ShoppingCart className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{inCartQty > 0 ? `In Cart (${inCartQty})` : 'Add to Cart'}</span>
              </>
            )}
          </button>
        ) : (
          <button
            type="button"
            disabled
            aria-disabled="true"
            className="inline-flex items-center justify-center gap-1.5 h-11 px-4 rounded-lg bg-slate-200 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400 text-xs font-semibold whitespace-nowrap shrink-0 cursor-not-allowed"
          >
            <Ban className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Unavailable</span>
          </button>
        )}
      </div>
    </section>
  );
}
