import { useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  ExternalLink,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import { STORE_CONFIG } from '../data/catalog';
import {
  CartItem,
  getCartSubtotalPkr,
  getCartTotalCount,
} from '../utils/cart';
import { copyTextToClipboard } from '../utils/clipboard';
import {
  buildCartOrderWhatsAppText,
  buildCartOrderWhatsAppUrl,
  formatPKR,
} from '../utils/configurator';
import { DeliveryCity } from '../utils/payfast';

interface CheckoutOverviewPageProps {
  items: CartItem[];
  onUpdateQuantity: (itemId: string, nextQty: number) => void;
  onRemoveItem: (itemId: string) => void;
  onClearCart: () => void;
  onBackToStorefront: () => void;
}

export default function CheckoutOverviewPage({
  items,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onBackToStorefront,
}: CheckoutOverviewPageProps) {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState<DeliveryCity>('Islamabad');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');

  const [whatsappOpened, setWhatsappOpened] = useState(false);
  const [copiedQuote, setCopiedQuote] = useState(false);

  const totalCount = getCartTotalCount(items);
  const subtotalPkr = getCartSubtotalPkr(items);
  const hasPcBuild = items.some((i) => i.kind === 'preset_pc' || i.kind === 'custom_pc');
  const hasMoza = items.some((i) => i.kind === 'moza_bundle');

  const deliveryDetails = {
    fullName,
    phone,
    city,
    address,
    notes,
  };

  const orderQuoteText = buildCartOrderWhatsAppText(items, deliveryDetails);
  const whatsappOrderUrl = buildCartOrderWhatsAppUrl(items, deliveryDetails);

  const handleCopyQuote = async () => {
    const ok = await copyTextToClipboard(orderQuoteText);
    if (ok) {
      setCopiedQuote(true);
      window.setTimeout(() => setCopiedQuote(false), 2500);
    }
  };

  const inputBase =
    'w-full rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-slate-950 dark:text-zinc-100 px-3.5 py-2.5 text-sm placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:outline-none focus:border-emerald-600 dark:focus:border-emerald-400 focus:ring-2 focus:ring-emerald-500/20 transition-colors';

  return (
    <section
      data-testid="checkout-overview-page"
      className="py-10 lg:py-14 bg-slate-50 dark:bg-zinc-950 min-h-[75vh] transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Breadcrumb & Step Indicator */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-8 border-b border-slate-200 dark:border-zinc-800">
          <div>
            <button
              type="button"
              onClick={onBackToStorefront}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-zinc-400 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors mb-2 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Back to Storefront</span>
            </button>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 dark:text-zinc-50">
              Order Overview
            </h1>
          </div>

          <div className="text-xs sm:text-sm text-slate-500 dark:text-zinc-400 flex items-center gap-2.5">
            <span className="font-semibold text-emerald-700 dark:text-emerald-400">
              01. Review Order
            </span>
            <span aria-hidden="true">·</span>
            <span>02. Order on WhatsApp</span>
          </div>
        </div>

        {items.length === 0 ? (
          /* Empty Cart State */
          <div className="max-w-xl mx-auto rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-10 text-center space-y-4">
            <ShoppingBag
              className="w-12 h-12 text-slate-300 dark:text-zinc-700 mx-auto"
              aria-hidden="true"
            />
            <h2 className="font-display text-xl font-bold text-slate-950 dark:text-zinc-50">
              Your cart is empty
            </h2>
            <p className="text-sm text-slate-600 dark:text-zinc-400">
              Add a pre-configured starter PC build, configure a custom gaming PC, or select
              wholesale PC parts before ordering on WhatsApp.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={onBackToStorefront}
                className="inline-flex items-center justify-center h-11 px-6 rounded-lg bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-zinc-950 text-sm font-semibold transition-colors cursor-pointer"
              >
                Browse Storefront
              </button>
            </div>
          </div>
        ) : (
          /* Main 2-Column Order Overview & WhatsApp Order Summary */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left 7 Columns: Itemized Cart Review + Delivery Details */}
            <div className="lg:col-span-7 space-y-6">
              {/* Order Items Card */}
              <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-200 dark:border-zinc-800 flex items-center justify-between gap-4">
                  <h2 className="font-display text-base font-bold text-slate-950 dark:text-zinc-50">
                    Items in Your Order ({totalCount})
                  </h2>
                  <span className="text-xs text-slate-500 dark:text-zinc-400">
                    Wholesale PKR Pricing
                  </span>
                </div>

                <ul className="divide-y divide-slate-200 dark:divide-zinc-800">
                  {items.map((item) => (
                    <li key={item.id} className="p-6 space-y-4">
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                            {item.kind === 'preset_pc'
                              ? 'Pre-Configured Starter PC'
                              : item.kind === 'custom_pc'
                              ? 'Custom Configured PC'
                              : item.kind === 'pc_part'
                              ? 'Individual PC Component'
                              : 'Sim Racing Gear'}
                          </p>
                          <h3 className="font-display text-base font-bold text-slate-950 dark:text-zinc-50 mt-0.5">
                            {item.title}
                          </h3>
                          <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
                            {item.subtitle}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.id)}
                          aria-label={`Remove ${item.title}`}
                          className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-zinc-400 hover:text-red-600 dark:hover:text-red-400 transition-colors shrink-0 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Remove</span>
                        </button>
                      </div>

                      {/* Spec Breakdown */}
                      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1 text-xs text-slate-600 dark:text-zinc-400 bg-slate-50 dark:bg-zinc-950/60 rounded-lg p-3.5 border border-slate-100 dark:border-zinc-800/80">
                        {item.specs.map((spec) => (
                          <li key={spec} className="leading-relaxed">
                            {spec}
                          </li>
                        ))}
                      </ul>

                      {/* Quantity & Line Total */}
                      <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                        <div className="flex items-center gap-3">
                          <span className="text-xs text-slate-500 dark:text-zinc-400">Qty</span>
                          <div className="inline-flex items-center rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-950">
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
                              aria-label={`Decrease quantity of ${item.title}`}
                              className="w-8 h-8 inline-flex items-center justify-center text-slate-700 dark:text-zinc-200 hover:bg-slate-200/70 dark:hover:bg-zinc-800 rounded-l-lg transition-colors cursor-pointer"
                            >
                              <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                            <span className="w-9 text-center font-mono tabular-nums text-xs font-semibold text-slate-950 dark:text-zinc-100">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                              disabled={item.quantity >= 10}
                              aria-label={`Increase quantity of ${item.title}`}
                              className="w-8 h-8 inline-flex items-center justify-center text-slate-700 dark:text-zinc-200 hover:bg-slate-200/70 dark:hover:bg-zinc-800 rounded-r-lg transition-colors cursor-pointer disabled:opacity-40"
                            >
                              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          </div>
                          {item.quantity > 1 && (
                            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-zinc-400">
                              ({formatPKR(item.unitPricePkr)} each)
                            </span>
                          )}
                        </div>

                        <p className="font-mono tabular-nums text-base font-bold text-slate-950 dark:text-zinc-50">
                          {formatPKR(item.unitPricePkr * item.quantity)}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Customer & Delivery Details Card (Included Automatically in WhatsApp Message) */}
              <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 sm:p-7 space-y-5">
                <div>
                  <h2 className="font-display text-base font-bold text-slate-950 dark:text-zinc-50">
                    Delivery Details
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
                    Islamabad &amp; Rawalpindi delivery · Anything you fill in below is
                    automatically included in your WhatsApp order message.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="overview-full-name"
                      className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5"
                    >
                      Full Name
                    </label>
                    <input
                      id="overview-full-name"
                      type="text"
                      autoComplete="name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Zaryab Ahmed"
                      className={inputBase}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="overview-phone"
                      className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5"
                    >
                      Mobile Number (Pakistan)
                    </label>
                    <input
                      id="overview-phone"
                      type="tel"
                      autoComplete="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="0300-1234567"
                      className={inputBase}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="overview-city"
                      className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5"
                    >
                      Delivery City
                    </label>
                    <div className="relative">
                      <select
                        id="overview-city"
                        value={city}
                        onChange={(e) => setCity(e.target.value as DeliveryCity)}
                        className={`${inputBase} appearance-none pr-10 cursor-pointer`}
                      >
                        <option value="Islamabad">Islamabad</option>
                        <option value="Rawalpindi">Rawalpindi</option>
                      </select>
                      <ChevronDown
                        className="w-4 h-4 text-slate-500 dark:text-zinc-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                        aria-hidden="true"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="overview-address"
                      className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5"
                    >
                      Delivery Address (Sector / Phase &amp; Street)
                    </label>
                    <input
                      id="overview-address"
                      type="text"
                      autoComplete="street-address"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="House 14, Street 6, Sector F-10/3"
                      className={inputBase}
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="overview-notes"
                    className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5"
                  >
                    Build or Delivery Notes (Optional)
                  </label>
                  <input
                    id="overview-notes"
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g. Preferred fan color, self-pickup vs home drop-off"
                    className={inputBase}
                  />
                </div>
              </div>
            </div>

            {/* Right 5 Columns: Sticky Order Summary & Order on WhatsApp */}
            <aside
              aria-label="Order summary"
              className="lg:col-span-5 lg:sticky lg:top-24"
            >
              <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 sm:p-7 space-y-5">
                <div className="pb-4 border-b border-slate-200 dark:border-zinc-800">
                  <h2 className="font-display text-lg font-bold text-slate-950 dark:text-zinc-50">
                    Order Summary
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
                    Wholesale PKR total · Send directly to our WhatsApp desk
                  </p>
                </div>

                <dl className="space-y-3 text-sm">
                  <div className="flex items-baseline justify-between gap-4">
                    <dt className="text-slate-600 dark:text-zinc-400">
                      Items ({totalCount})
                    </dt>
                    <dd className="font-mono tabular-nums font-medium text-slate-950 dark:text-zinc-100">
                      {formatPKR(subtotalPkr)}
                    </dd>
                  </div>

                  {hasPcBuild && (
                    <div className="flex items-baseline justify-between gap-4">
                      <dt className="text-slate-600 dark:text-zinc-400">
                        Assembly, Windows &amp; Stress Testing
                      </dt>
                      <dd className="font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                        FREE INCLUDED
                      </dd>
                    </div>
                  )}

                  {hasMoza && (
                    <div className="flex items-baseline justify-between gap-4">
                      <dt className="text-slate-600 dark:text-zinc-400">
                        DDP Sea Cargo &amp; Customs Clearance
                      </dt>
                      <dd className="font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                        INCLUDED
                      </dd>
                    </div>
                  )}

                  <div className="flex items-baseline justify-between gap-4">
                    <dt className="text-slate-600 dark:text-zinc-400">RAM Markup</dt>
                    <dd className="font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      0 PKR
                    </dd>
                  </div>
                </dl>

                <div className="pt-4 border-t border-slate-200 dark:border-zinc-800 flex items-baseline justify-between gap-4">
                  <div>
                    <p className="font-display text-sm font-semibold text-slate-900 dark:text-zinc-100">
                      Grand Total (PKR)
                    </p>
                    <p className="text-xs text-slate-500 dark:text-zinc-400">
                      Official local warranties included
                    </p>
                  </div>
                  <p
                    data-testid="overview-grand-total"
                    className="font-mono tabular-nums text-2xl font-bold text-slate-950 dark:text-white whitespace-nowrap"
                  >
                    {formatPKR(subtotalPkr)}
                  </p>
                </div>

                {whatsappOpened && (
                  <div
                    data-testid="whatsapp-order-launched"
                    className="rounded-lg border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50 dark:bg-emerald-950/40 p-4 space-y-2.5"
                  >
                    <div className="flex items-start gap-2.5 text-xs text-emerald-900 dark:text-emerald-200">
                      <CheckCircle2
                        className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>
                        WhatsApp opened for <strong>{STORE_CONFIG.whatsappDisplay}</strong> with
                        your full order details pre-filled.
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onClearCart();
                        onBackToStorefront();
                      }}
                      className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
                    >
                      Clear Cart &amp; Return to Storefront
                    </button>
                  </div>
                )}

                <div className="space-y-3 pt-1">
                  <a
                    href={whatsappOrderUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setWhatsappOpened(true)}
                    data-testid="order-on-whatsapp-btn"
                    className="w-full inline-flex items-center justify-center gap-2 h-12 px-5 rounded-lg bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-zinc-950 text-sm font-semibold transition-colors duration-150 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500"
                  >
                    <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Order on WhatsApp</span>
                    <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-80" aria-hidden="true" />
                  </a>

                  <button
                    type="button"
                    onClick={handleCopyQuote}
                    className="w-full inline-flex items-center justify-center gap-2 h-11 px-4 rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-900 dark:text-zinc-100 text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
                  >
                    {copiedQuote ? (
                      <>
                        <Check
                          className="w-4 h-4 text-emerald-600 dark:text-emerald-400"
                          aria-hidden="true"
                        />
                        <span>Order Quote Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" aria-hidden="true" />
                        <span>Copy Order Quote</span>
                      </>
                    )}
                  </button>
                </div>

                <p className="text-[11px] text-center text-slate-500 dark:text-zinc-400 leading-relaxed">
                  Direct WhatsApp Order · wa.me/{STORE_CONFIG.whatsappNumber} · Islamabad &amp;
                  Rawalpindi
                </p>
              </div>
            </aside>
          </div>
        )}
      </div>
    </section>
  );
}
