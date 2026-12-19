import { PcPartCategory } from '../data/catalog';

export type AppRoute =
  | 'home'
  | 'starter-builds'
  | 'configurator'
  | 'parts'
  | 'sim-gear'
  | 'checkout'
  | 'item';

export type ItemDetailTarget =
  | { kind: 'part'; category: PcPartCategory; id: string }
  | { kind: 'preset'; id: string }
  | { kind: 'sim'; id: string };

export interface ParsedLocation {
  route: AppRoute;
  itemTarget: ItemDetailTarget | null;
}

export const ROUTE_PATHS: Record<Exclude<AppRoute, 'item'>, string> = {
  home: '/',
  'starter-builds': '/starter-builds',
  configurator: '/configurator',
  parts: '/parts',
  'sim-gear': '/sim-gear',
  checkout: '/checkout',
};

const VALID_PART_CATEGORIES = new Set<PcPartCategory>([
  'cpu',
  'motherboard',
  'gpu',
  'ram',
  'ssd',
  'psu',
  'case_cooler',
]);

export function buildItemDetailPath(target: ItemDetailTarget): string {
  if (target.kind === 'part') {
    return `/item/part/${encodeURIComponent(target.category)}/${encodeURIComponent(target.id)}`;
  }
  if (target.kind === 'preset') {
    return `/item/preset/${encodeURIComponent(target.id)}`;
  }
  return `/item/sim/${encodeURIComponent(target.id)}`;
}

export function parseLocationFromPathname(pathname: string): ParsedLocation {
  const normalized = pathname.replace(/\/+$/, '') || '/';
  switch (normalized) {
    case '/starter-builds':
      return { route: 'starter-builds', itemTarget: null };
    case '/configurator':
      return { route: 'configurator', itemTarget: null };
    case '/parts':
      return { route: 'parts', itemTarget: null };
    case '/sim-gear':
    case '/moza':
      return { route: 'sim-gear', itemTarget: null };
    case '/checkout':
      return { route: 'checkout', itemTarget: null };
    default:
      break;
  }

  const segments = normalized.split('/').filter(Boolean);
  if (segments[0] === 'item') {
    if (segments[1] === 'part' && segments.length === 4) {
      const category = decodeURIComponent(segments[2]) as PcPartCategory;
      const id = decodeURIComponent(segments[3]);
      if (VALID_PART_CATEGORIES.has(category) && id) {
        return {
          route: 'item',
          itemTarget: { kind: 'part', category, id },
        };
      }
    }
    if (segments[1] === 'preset' && segments.length === 3) {
      const id = decodeURIComponent(segments[2]);
      if (id) {
        return {
          route: 'item',
          itemTarget: { kind: 'preset', id },
        };
      }
    }
    if ((segments[1] === 'sim' || segments[1] === 'moza') && segments.length === 3) {
      const id = decodeURIComponent(segments[2]);
      if (id) {
        return {
          route: 'item',
          itemTarget: { kind: 'sim', id },
        };
      }
    }
    return { route: 'item', itemTarget: null };
  }

  return { route: 'home', itemTarget: null };
}

export function getRouteFromPathname(pathname: string): AppRoute {
  return parseLocationFromPathname(pathname).route;
}

export function getParentRouteForItem(target: ItemDetailTarget | null): {
  route: Exclude<AppRoute, 'item'>;
  sectionHash?: string;
  label: string;
} {
  if (!target) {
    return { route: 'home', label: 'Back to Home' };
  }
  if (target.kind === 'part') {
    return { route: 'parts', label: 'Back to PC Parts' };
  }
  if (target.kind === 'preset') {
    return { route: 'starter-builds', label: 'Back to Starter Builds' };
  }
  return { route: 'sim-gear', label: 'Back to Sim Racing Gear' };
}
