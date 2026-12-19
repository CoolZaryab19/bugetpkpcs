import { useEffect } from 'react';
import { ArrowRight, MessageCircle, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import {
  CartItem,
  getCartSubtotalPkr,
  getCartTotalCount,
} from '../utils/cart';
import { formatPKR } from '../utils/configurator';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQuantity: (itemId: string, nextQty: number) => void;
  onRemoveItem: (itemId: string) => void;
  onProceedToOverview: () => void;
}

export default function CartDrawer({
  open,
  items,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onProceedToOverview,
}: CartDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const totalCount = getCartTotalCount(items);
  const subtotalPkr = getCartSubtotalPkr(items);
  const hasPcBuild = items.some((i) => i.kind === 'preset_pc' || i.kind === 'custom_pc');

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/65 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Shopping Cart"
        data-testid="cart-drawer"
        className="w-full max-w-md h-full bg-white dark:bg-zinc-950 border-l border-slate-200 dark:border-zinc-800 shadow-2xl flex flex-col"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-zinc-800 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag
              className="w-5 h-5 text-emerald-600 dark:text-emerald-400"
              aria-hidden="true"
            />
            <h2 className="font-display text-lg font-bold text-slate-950 dark:text-zinc-50">
              Your Cart
              <span className="ml-2 font-mono text-sm font-medium text-slate-500 dark:text-zinc-400">
                ({totalCount})
              </span>
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close shopping cart"
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-slate-500 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-900 hover:text-slate-900 dark:hover:text-zinc-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-3">
              <ShoppingBag
                className="w-10 h-10 text-slate-300 dark:text-zinc-700"
                aria-hidden="true"
              />
              <p className="font-display text-base font-semibold text-slate-900 dark:text-zinc-100">
                Your cart is empty
              </p>
              <p className="text-sm text-slate-500 dark:text-zinc-400 max-w-xs">
                Add a pre-configured starter PC, configure a custom rig, or select wholesale PC
                parts to order on WhatsApp.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-200 dark:divide-zinc-800">
              {items.map((item) => (
                <li key={item.id} className="py-4 first:pt-0 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                        {item.kind === 'preset_pc'
                          ? 'Starter PC Build'
                          : item.kind === 'custom_pc'
                          ? 'Custom PC Build'
                          : item.kind === 'pc_part'
                          ? 'PC Component'
                          : 'Moza DDP Pre-Order'}
                      </p>
                      <h3 className="font-display text-sm font-bold text-slate-950 dark:text-zinc-50 mt-0.5">
                        {item.title}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5 line-clamp-2">
                        {item.subtitle}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.id)}
                      aria-label={`Remove ${item.title} from cart`}
                      className="p-1.5 rounded-md text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-slate-100 dark:hover:bg-zinc-900 transition-colors shrink-0 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <div className="inline-flex items-center rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900">
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
                        aria-label={`Decrease quantity of ${item.title}`}
                        className="w-8 h-8 inline-flex items-center justify-center text-slate-700 dark:text-zinc-200 hover:bg-slate-200/70 dark:hover:bg-zinc-800 rounded-l-lg transition-colors cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <span
                        data-testid={`cart-qty-${item.id}`}
                        className="w-9 text-center font-mono tabular-nums text-xs font-semibold text-slate-950 dark:text-zinc-100"
                      >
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

                    <p className="font-mono tabular-nums text-sm font-semibold text-slate-950 dark:text-zinc-100">
                      {formatPKR(item.unitPricePkr * item.quantity)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="px-6 py-5 border-t border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900/70 space-y-4">
            <div className="space-y-1.5 text-sm">
              {hasPcBuild && (
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-600 dark:text-zinc-400">
                    Assembly &amp; Thermal Stress Testing
                  </span>
                  <span className="font-mono font-semibold text-emerald-700 dark:text-emerald-400">
                    FREE INCLUDED
                  </span>
                </div>
              )}
              <div className="flex items-baseline justify-between pt-1">
                <span className="font-display font-semibold text-slate-900 dark:text-zinc-100">
                  Subtotal (PKR)
                </span>
                <span
                  data-testid="cart-drawer-subtotal"
                  className="font-mono tabular-nums text-xl font-bold text-slate-950 dark:text-white"
                >
                  {formatPKR(subtotalPkr)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onProceedToOverview}
              data-testid="cart-drawer-checkout-btn"
              className="w-full inline-flex items-center justify-center gap-2 h-12 px-5 rounded-lg bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-zinc-950 text-sm font-semibold transition-colors duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500"
            >
              <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Order on WhatsApp</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
