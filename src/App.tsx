import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import CartDrawer from './components/CartDrawer';
import CheckoutOverviewPage from './components/CheckoutOverviewPage';
import ConfiguratorSection from './components/ConfiguratorSection';
import Footer from './components/Footer';
import HeroSection from './components/HeroSection';
import ItemDetailPage from './components/ItemDetailPage';
import Navbar from './components/Navbar';
import PcPartsPage from './components/PcPartsPage';
import PresetsSection from './components/PresetsSection';
import SimGearPage from './components/SimGearPage';
import StorePathwaysSection from './components/StorePathwaysSection';
import {
  BuildSelection,
  CatalogPcPart,
  DEFAULT_BUILD_SELECTION,
  SimGearProduct,
  StarterPreset,
} from './data/catalog';
import {
  addOrIncrementCartItem,
  CartItem,
  createCustomPcCartItem,
  createMozaCartItem,
  createPcPartCartItem,
  createPresetCartItem,
  getCartTotalCount,
  loadCartFromStorage,
  removeCartItem,
  saveCartToStorage,
  updateCartItemQuantity,
} from './utils/cart';
import { findMatchingPresetId, StarterBuildConfigChoice } from './utils/configurator';
import {
  AppRoute,
  buildItemDetailPath,
  ItemDetailTarget,
  ParsedLocation,
  parseLocationFromPathname,
  ROUTE_PATHS,
} from './utils/routes';

type ThemeMode = 'dark' | 'light';

interface ReturnNotice {
  status: 'success' | 'failed';
  basketId: string;
}

function getInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'dark';
  try {
    const saved = window.localStorage.getItem('budgetpk-theme');
    return saved === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

function getParsedLocation(): ParsedLocation {
  if (typeof window === 'undefined') {
    return { route: 'home', itemTarget: null };
  }
  return parseLocationFromPathname(window.location.pathname);
}

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [locationState, setLocationState] = useState<ParsedLocation>(getParsedLocation);
  const [selection, setSelection] = useState<BuildSelection>(DEFAULT_BUILD_SELECTION);
  const [cart, setCart] = useState<CartItem[]>(loadCartFromStorage);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [returnNotice, setReturnNotice] = useState<ReturnNotice | null>(null);

  const route = locationState.route;
  const itemTarget = locationState.itemTarget;

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem('budgetpk-theme', theme);
    } catch {
      // Ignore storage failures in restricted browsers
    }
  }, [theme]);

  useEffect(() => {
    saveCartToStorage(cart);
  }, [cart]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handlePopState = () => {
      setLocationState(getParsedLocation());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const status = params.get('checkout');
    const basketId = (params.get('basket_id') || '').replace(/[^A-Za-z0-9-_]/g, '').slice(0, 40);
    if ((status === 'success' || status === 'failed') && basketId) {
      setReturnNotice({ status, basketId });
      if (status === 'success') {
        setCart([]);
      }
      params.delete('checkout');
      params.delete('basket_id');
      const cleanQuery = params.toString();
      const nextUrl = `/${cleanQuery ? `?${cleanQuery}` : ''}`;
      window.history.replaceState({}, '', nextUrl);
      setLocationState({ route: 'home', itemTarget: null });
    }
  }, []);

  const activePresetId = findMatchingPresetId(selection);
  const cartCount = getCartTotalCount(cart);

  const navActiveRoute: AppRoute =
    route === 'item' && itemTarget
      ? itemTarget.kind === 'part'
        ? 'parts'
        : itemTarget.kind === 'preset'
        ? 'starter-builds'
        : 'sim-gear'
      : route;

  const navigate = (nextRoute: AppRoute, sectionHash?: string) => {
    setCartDrawerOpen(false);
    const safeRoute: Exclude<AppRoute, 'item'> = nextRoute === 'item' ? 'home' : nextRoute;
    const basePath = ROUTE_PATHS[safeRoute];
    const nextUrl =
      sectionHash && sectionHash.startsWith('#') ? `${basePath}${sectionHash}` : basePath;

    if (window.location.pathname !== basePath || window.location.hash !== (sectionHash ?? '')) {
      window.history.pushState({}, '', nextUrl);
    }
    setLocationState({ route: safeRoute, itemTarget: null });

    if (sectionHash && sectionHash.startsWith('#')) {
      const targetId = sectionHash.slice(1);
      window.setTimeout(() => {
        const el = document.getElementById(targetId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else {
          window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
        }
      }, 60);
    } else {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }
  };

  const navigateToItem = (target: ItemDetailTarget) => {
    setCartDrawerOpen(false);
    const nextPath = buildItemDetailPath(target);
    if (window.location.pathname !== nextPath || window.location.hash !== '') {
      window.history.pushState({}, '', nextPath);
    }
    setLocationState({ route: 'item', itemTarget: target });
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  };

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleChangePart = <K extends keyof BuildSelection>(
    key: K,
    value: BuildSelection[K]
  ) => {
    setSelection((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleAddPresetToCart = (
    preset: StarterPreset,
    config?: StarterBuildConfigChoice
  ) => {
    const item = createPresetCartItem(preset.id, config);
    if (!item) return;
    setCart((prev) => addOrIncrementCartItem(prev, item));
  };

  const handleCheckoutPreset = (
    preset: StarterPreset,
    config?: StarterBuildConfigChoice
  ) => {
    const item = createPresetCartItem(preset.id, config);
    if (item) {
      setCart((prev) => addOrIncrementCartItem(prev, item));
    }
    navigate('checkout');
  };

  const handleCustomizePresetInBuilder = (preset: StarterPreset) => {
    setSelection({ ...preset.selection });
    navigate('configurator');
  };

  const handleAddCustomPcToCart = () => {
    const item = createCustomPcCartItem(selection);
    setCart((prev) => addOrIncrementCartItem(prev, item));
  };

  const handleCheckoutCustomPc = () => {
    const item = createCustomPcCartItem(selection);
    setCart((prev) => addOrIncrementCartItem(prev, item));
    navigate('checkout');
  };

  const handleAddMozaToCart = (product: SimGearProduct) => {
    if (!product.available) return;
    const item = createMozaCartItem(product.id);
    if (!item) return;
    setCart((prev) => addOrIncrementCartItem(prev, item));
  };

  const handleCheckoutMoza = (product: SimGearProduct) => {
    if (!product.available) return;
    const item = createMozaCartItem(product.id);
    if (item) {
      setCart((prev) => addOrIncrementCartItem(prev, item));
    }
    navigate('checkout');
  };

  const handleAddPartToCart = (part: CatalogPcPart) => {
    const item = createPcPartCartItem(part.category, part.id);
    if (!item) return;
    setCart((prev) => addOrIncrementCartItem(prev, item));
  };

  const handleCheckoutPart = (part: CatalogPcPart) => {
    const item = createPcPartCartItem(part.category, part.id);
    if (item) {
      setCart((prev) => addOrIncrementCartItem(prev, item));
    }
    navigate('checkout');
  };

  const handleUsePartInBuilder = (part: CatalogPcPart) => {
    setSelection((prev) => ({
      ...prev,
      [part.selectionKey]: part.id,
    }));
    navigate('configurator');
  };

  const handleUpdateCartQuantity = (itemId: string, nextQty: number) => {
    setCart((prev) => updateCartItemQuantity(prev, itemId, nextQty));
  };

  const handleRemoveCartItem = (itemId: string) => {
    setCart((prev) => removeCartItem(prev, itemId));
  };

  const handleClearCart = () => {
    setCart([]);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-zinc-950 dark:text-zinc-100 transition-colors duration-200">
      <Navbar
        theme={theme}
        onToggleTheme={handleToggleTheme}
        cartCount={cartCount}
        onOpenCart={() => setCartDrawerOpen(true)}
        activeRoute={navActiveRoute}
        onNavigate={navigate}
      />

      {returnNotice && (
        <div
          role="status"
          className={`border-b ${
            returnNotice.status === 'success'
              ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800/80 text-emerald-950 dark:text-emerald-200'
              : 'bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-800/80 text-red-950 dark:text-red-200'
          }`}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-4 text-sm">
            <div className="flex items-center gap-2.5">
              {returnNotice.status === 'success' ? (
                <CheckCircle2
                  className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0"
                  aria-hidden="true"
                />
              ) : (
                <AlertCircle
                  className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0"
                  aria-hidden="true"
                />
              )}
              <p>
                {returnNotice.status === 'success'
                  ? `PayFast payment submitted for Order ${returnNotice.basketId}. We will confirm your Islamabad / Rawalpindi build schedule once PayFast IPN verification settles.`
                  : `PayFast payment was not completed for Order ${returnNotice.basketId}. You can review your items and retry checkout anytime.`}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setReturnNotice(null)}
              aria-label="Dismiss payment status notice"
              className="p-1 rounded hover:bg-black/10 transition-colors shrink-0 cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      <main className="flex-1">
        {route === 'checkout' ? (
          <CheckoutOverviewPage
            items={cart}
            onUpdateQuantity={handleUpdateCartQuantity}
            onRemoveItem={handleRemoveCartItem}
            onClearCart={handleClearCart}
            onBackToStorefront={() => navigate('home')}
          />
        ) : route === 'item' ? (
          <ItemDetailPage
            target={itemTarget}
            cartItems={cart}
            onNavigate={navigate}
            onSelectItem={navigateToItem}
            onAddPartToCart={handleAddPartToCart}
            onCheckoutPart={handleCheckoutPart}
            onUsePartInBuilder={handleUsePartInBuilder}
            onAddPresetToCart={handleAddPresetToCart}
            onCheckoutPreset={handleCheckoutPreset}
            onCustomizePresetInBuilder={handleCustomizePresetInBuilder}
            onAddMozaToCart={handleAddMozaToCart}
            onCheckoutMoza={handleCheckoutMoza}
          />
        ) : route === 'starter-builds' ? (
          <PresetsSection
            cartItems={cart}
            onAddPresetToCart={handleAddPresetToCart}
            onSelectItem={navigateToItem}
            onNavigate={navigate}
          />
        ) : route === 'configurator' ? (
          <ConfiguratorSection
            selection={selection}
            activePresetId={activePresetId}
            onChangePart={handleChangePart}
            onAddBuildToCart={handleAddCustomPcToCart}
            onCheckout={handleCheckoutCustomPc}
            onNavigate={navigate}
          />
        ) : route === 'parts' ? (
          <PcPartsPage
            cartItems={cart}
            onAddPartToCart={handleAddPartToCart}
            onUsePartInBuilder={handleUsePartInBuilder}
            onSelectItem={navigateToItem}
            onNavigate={navigate}
          />
        ) : route === 'sim-gear' ? (
          <SimGearPage
            onSelectItem={navigateToItem}
            onNavigate={navigate}
          />
        ) : (
          <>
            <HeroSection onNavigate={navigate} />
            <StorePathwaysSection onNavigate={navigate} />
          </>
        )}
      </main>

      <Footer onNavigate={navigate} />

      <CartDrawer
        open={cartDrawerOpen}
        items={cart}
        onClose={() => setCartDrawerOpen(false)}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveCartItem}
        onProceedToOverview={() => navigate('checkout')}
      />
    </div>
  );
}
