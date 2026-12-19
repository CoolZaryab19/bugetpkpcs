/**
 * BudgetPK PCs — Store Catalog & Pricing (PKR)
 * --------------------------------------------
 * Edit component prices, availability notes, presets, or Moza bundle pricing
 * directly in this file. Preset totals and WhatsApp quotes update automatically.
 */

export type CpuSocket = 'LGA1700' | 'LGA1851' | 'AM4' | 'AM5';
export type RamGeneration = 'DDR4' | 'DDR5';

export type CpuSeriesGroup =
  | 'Intel Core 12th Gen (LGA1700)'
  | 'Intel Core 13th & 14th Gen (LGA1700)'
  | 'Intel Core Ultra Series (LGA1851)'
  | 'AMD Ryzen 5 & 7 — AM4 (DDR4)'
  | 'AMD Ryzen 5, 7 & 9 — AM5 (DDR5)';

export interface CpuOption {
  id: string;
  name: string;
  shortName: string;
  brand: 'Intel' | 'AMD';
  seriesGroup: CpuSeriesGroup;
  socket: CpuSocket;
  supportedRamTypes: RamGeneration[];
  specs: string;
  marketPricePkr: number;
  pricePkr: number;
}

export interface MotherboardOption {
  id: string;
  name: string;
  shortName: string;
  socket: CpuSocket;
  supportedRamTypes: RamGeneration[];
  specs: string;
  marketPricePkr: number;
  pricePkr: number;
}

export interface GpuOption {
  id: string;
  name: string;
  shortName: string;
  vram: string;
  recommendedPsuWatts: number;
  targetResolution: string;
  marketPricePkr: number;
  pricePkr: number;
}

export interface RamOption {
  id: string;
  name: string;
  shortName: string;
  ramType: RamGeneration;
  specs: string;
  marketPricePkr: number;
  pricePkr: number;
}

export interface SsdOption {
  id: string;
  name: string;
  shortName: string;
  specs: string;
  marketPricePkr: number;
  pricePkr: number;
}

export interface PsuOption {
  id: string;
  name: string;
  shortName: string;
  watts: number;
  specs: string;
  marketPricePkr: number;
  pricePkr: number;
}

export interface CaseCoolerOption {
  id: string;
  name: string;
  shortName: string;
  specs: string;
  marketPricePkr: number;
  pricePkr: number;
}

/**
 * Category Markup Schedule (PKR) applied on top of Pakistan base market cost.
 * Edit these numbers anytime to adjust store-wide margins across all builds.
 */
export const PRICING_MARKUP_PKR = {
  ram: 0, // 0% markup — sold at exact live Pakistan market cost
  cpu: 3000, // +3,000 PKR on CPUs
  caseCooler: 4000, // +4,000 PKR on Cases & Coolers
  gpu: 3000, // +3,000 PKR on GPUs
  motherboard: 0, // Market cost
  ssd: 0, // Market cost
  psu: 0, // Market cost
} as const;

export interface BuildSelection {
  cpuId: string;
  motherboardId: string;
  gpuId: string;
  ramId: string;
  ssdId: string;
  psuId: string;
  caseCoolerId: string;
}

export interface StarterCpuConfig {
  id: string;
  brand: 'AMD' | 'Intel';
  label: string;
  cpuId: string;
  motherboardId: string;
  platformBadge: string;
  motherboardLabel: string;
}

export interface StarterCaseOption {
  id: string;
  brand: 'Corsair' | 'Lian Li';
  label: string;
  caseCoolerId: string;
}

export interface StarterPriceVariant {
  id: string;
  label: string;
  shortLabel: string;
  gpuId: string;
  ramId: string;
  sellingPricePkr: number;
}

export interface StarterPreset {
  id: string;
  tierNumber: 1 | 2 | 3 | 4;
  name: string;
  tierLabel: string;
  bestFor: string;
  platformTag: string;
  summary: string;
  highlights: string[];
  specTags: string[];
  sellingPricePkr: number;
  maxSellingPricePkr?: number;
  imageUrl: string;
  imageAlt: string;
  cpuConfigs: StarterCpuConfig[];
  caseOptions: StarterCaseOption[];
  priceVariants?: StarterPriceVariant[];
  selection: BuildSelection;
}

export type SimGearBrand = 'Moza Racing' | 'Fanatec';

export interface MozaGalleryImage {
  url: string;
  alt: string;
  label: string;
}

export interface SimGearProduct {
  id: string;
  brand: SimGearBrand;
  name: string;
  subtitle: string;
  torqueLabel: string;
  cargoBadge: string;
  available: boolean;
  availabilityLabel: string;
  softwareSuite: string;
  quickRelease: string;
  includedItems: string[];
  pricePkr: number;
  imageUrl: string;
  imageAlt: string;
  gallery: MozaGalleryImage[];
}

export type MozaProduct = SimGearProduct;

export interface ValueProp {
  title: string;
  detail: string;
}

export const STORE_CONFIG = {
  brandName: 'BudgetPK PCs',
  domain: 'budgetpkpcs.com',
  cityRegion: 'Islamabad & Rawalpindi, Pakistan',
  whatsappNumber: '923285723489',
  whatsappDisplay: '+92 328 5723489',
  heroImageUrl: '/src/assets/images/hero_custom_gaming_pc_1797500140518.jpg',
  heroImageAlt:
    'Custom matte-black tempered glass gaming PC with subtle emerald accent lighting built by BudgetPK PCs',
};

export const VALUE_PROPS: ValueProp[] = [
  {
    title: '0% Markup on RAM',
    detail: 'Sold at Exact Live Market Cost',
  },
  {
    title: 'Direct Saddar & ISB Wholesale Sourcing',
    detail: 'Zero Middleman',
  },
  {
    title: 'Zero Showroom Overhead',
    detail: 'Official Local Warranties Included',
  },
  {
    title: 'Free Assembly & Thermal Stress Testing',
    detail: 'Clean Cable Management & Windows Setup Included',
  },
];

export const CPU_SERIES_ORDER: CpuSeriesGroup[] = [
  'Intel Core 12th Gen (LGA1700)',
  'Intel Core 13th & 14th Gen (LGA1700)',
  'Intel Core Ultra Series (LGA1851)',
  'AMD Ryzen 5 & 7 — AM4 (DDR4)',
  'AMD Ryzen 5, 7 & 9 — AM5 (DDR5)',
];

const RAW_CPU_OPTIONS: Omit<CpuOption, 'pricePkr'>[] = [
  // Intel Core 12th Gen (LGA1700) — Pakistan Market Base + 3,000 PKR
  {
    id: 'i5-12400f',
    name: 'Intel Core i5-12400F (12th Gen · LGA1700)',
    shortName: 'Intel Core i5-12400F',
    brand: 'Intel',
    seriesGroup: 'Intel Core 12th Gen (LGA1700)',
    socket: 'LGA1700',
    supportedRamTypes: ['DDR4', 'DDR5'],
    specs: '6C / 12T · Up to 4.4 GHz · LGA1700 · DDR4/DDR5',
    marketPricePkr: 36000,
  },
  {
    id: 'i5-12600kf',
    name: 'Intel Core i5-12600KF (12th Gen · LGA1700)',
    shortName: 'Intel Core i5-12600KF',
    brand: 'Intel',
    seriesGroup: 'Intel Core 12th Gen (LGA1700)',
    socket: 'LGA1700',
    supportedRamTypes: ['DDR4', 'DDR5'],
    specs: '10C (6P+4E) / 16T · Up to 4.9 GHz · LGA1700 · DDR4/DDR5',
    marketPricePkr: 50000,
  },
  {
    id: 'i7-12700kf',
    name: 'Intel Core i7-12700KF (12th Gen · LGA1700)',
    shortName: 'Intel Core i7-12700KF',
    brand: 'Intel',
    seriesGroup: 'Intel Core 12th Gen (LGA1700)',
    socket: 'LGA1700',
    supportedRamTypes: ['DDR4', 'DDR5'],
    specs: '12C (8P+4E) / 20T · Up to 5.0 GHz · LGA1700 · DDR4/DDR5',
    marketPricePkr: 75000,
  },

  // Intel Core 13th & 14th Gen (LGA1700)
  {
    id: 'i5-13400f',
    name: 'Intel Core i5-13400F (13th Gen · LGA1700)',
    shortName: 'Intel Core i5-13400F',
    brand: 'Intel',
    seriesGroup: 'Intel Core 13th & 14th Gen (LGA1700)',
    socket: 'LGA1700',
    supportedRamTypes: ['DDR4', 'DDR5'],
    specs: '10C (6P+4E) / 16T · Up to 4.6 GHz · LGA1700 · DDR4/DDR5',
    marketPricePkr: 38000,
  },
  {
    id: 'i5-13600kf',
    name: 'Intel Core i5-13600KF (13th Gen · LGA1700)',
    shortName: 'Intel Core i5-13600KF',
    brand: 'Intel',
    seriesGroup: 'Intel Core 13th & 14th Gen (LGA1700)',
    socket: 'LGA1700',
    supportedRamTypes: ['DDR4', 'DDR5'],
    specs: '14C (6P+8E) / 20T · Up to 5.1 GHz · LGA1700 · DDR4/DDR5',
    marketPricePkr: 60000,
  },
  {
    id: 'i7-13700kf',
    name: 'Intel Core i7-13700KF (13th Gen · LGA1700)',
    shortName: 'Intel Core i7-13700KF',
    brand: 'Intel',
    seriesGroup: 'Intel Core 13th & 14th Gen (LGA1700)',
    socket: 'LGA1700',
    supportedRamTypes: ['DDR4', 'DDR5'],
    specs: '16C (8P+8E) / 24T · Up to 5.4 GHz · LGA1700 · DDR4/DDR5',
    marketPricePkr: 82000,
  },
  {
    id: 'i5-14400f',
    name: 'Intel Core i5-14400F (14th Gen · LGA1700)',
    shortName: 'Intel Core i5-14400F',
    brand: 'Intel',
    seriesGroup: 'Intel Core 13th & 14th Gen (LGA1700)',
    socket: 'LGA1700',
    supportedRamTypes: ['DDR4', 'DDR5'],
    specs: '10C (6P+4E) / 16T · Up to 4.7 GHz · LGA1700 · DDR4/DDR5',
    marketPricePkr: 42000,
  },
  {
    id: 'i5-14600kf',
    name: 'Intel Core i5-14600KF (14th Gen · LGA1700)',
    shortName: 'Intel Core i5-14600KF',
    brand: 'Intel',
    seriesGroup: 'Intel Core 13th & 14th Gen (LGA1700)',
    socket: 'LGA1700',
    supportedRamTypes: ['DDR4', 'DDR5'],
    specs: '14C (6P+8E) / 20T · Up to 5.3 GHz · LGA1700 · DDR4/DDR5',
    marketPricePkr: 72000,
  },
  {
    id: 'i7-14700kf',
    name: 'Intel Core i7-14700KF (14th Gen · LGA1700)',
    shortName: 'Intel Core i7-14700KF',
    brand: 'Intel',
    seriesGroup: 'Intel Core 13th & 14th Gen (LGA1700)',
    socket: 'LGA1700',
    supportedRamTypes: ['DDR4', 'DDR5'],
    specs: '20C (8P+12E) / 28T · Up to 5.6 GHz · LGA1700 · DDR4/DDR5',
    marketPricePkr: 100000,
  },
  {
    id: 'i7-14700k',
    name: 'Intel Core i7-14700K (14th Gen · LGA1700)',
    shortName: 'Intel Core i7-14700K',
    brand: 'Intel',
    seriesGroup: 'Intel Core 13th & 14th Gen (LGA1700)',
    socket: 'LGA1700',
    supportedRamTypes: ['DDR4', 'DDR5'],
    specs: '20C (8P+12E) / 28T · Up to 5.6 GHz · UHD 770 · LGA1700 · DDR4/DDR5',
    marketPricePkr: 106000,
  },
  {
    id: 'i9-14900k',
    name: 'Intel Core i9-14900K (14th Gen · LGA1700)',
    shortName: 'Intel Core i9-14900K',
    brand: 'Intel',
    seriesGroup: 'Intel Core 13th & 14th Gen (LGA1700)',
    socket: 'LGA1700',
    supportedRamTypes: ['DDR4', 'DDR5'],
    specs: '24C (8P+16E) / 32T · Up to 6.0 GHz · LGA1700 · DDR4/DDR5',
    marketPricePkr: 152000,
  },

  // Intel Core Ultra Series (LGA1851)
  {
    id: 'ultra-5-225f',
    name: 'Intel Core Ultra 5 225F (LGA1851)',
    shortName: 'Intel Core Ultra 5 225F',
    brand: 'Intel',
    seriesGroup: 'Intel Core Ultra Series (LGA1851)',
    socket: 'LGA1851',
    supportedRamTypes: ['DDR5'],
    specs: '10C (6P+4E) / 10T · Up to 4.9 GHz · LGA1851 · DDR5 Only',
    marketPricePkr: 54000,
  },
  {
    id: 'ultra-5-245kf',
    name: 'Intel Core Ultra 5 245KF (LGA1851)',
    shortName: 'Intel Core Ultra 5 245KF',
    brand: 'Intel',
    seriesGroup: 'Intel Core Ultra Series (LGA1851)',
    socket: 'LGA1851',
    supportedRamTypes: ['DDR5'],
    specs: '14C (6P+8E) / 14T · Up to 5.2 GHz · LGA1851 · DDR5 Only',
    marketPricePkr: 67000,
  },
  {
    id: 'ultra-5-245k',
    name: 'Intel Core Ultra 5 245K (LGA1851)',
    shortName: 'Intel Core Ultra 5 245K',
    brand: 'Intel',
    seriesGroup: 'Intel Core Ultra Series (LGA1851)',
    socket: 'LGA1851',
    supportedRamTypes: ['DDR5'],
    specs: '14C (6P+8E) / 14T · Up to 5.2 GHz · iGPU + NPU · LGA1851 · DDR5 Only',
    marketPricePkr: 74000,
  },
  {
    id: 'ultra-7-265kf',
    name: 'Intel Core Ultra 7 265KF (LGA1851)',
    shortName: 'Intel Core Ultra 7 265KF',
    brand: 'Intel',
    seriesGroup: 'Intel Core Ultra Series (LGA1851)',
    socket: 'LGA1851',
    supportedRamTypes: ['DDR5'],
    specs: '20C (8P+12E) / 20T · Up to 5.5 GHz · LGA1851 · DDR5 Only',
    marketPricePkr: 95000,
  },
  {
    id: 'ultra-7-265k',
    name: 'Intel Core Ultra 7 265K (LGA1851)',
    shortName: 'Intel Core Ultra 7 265K',
    brand: 'Intel',
    seriesGroup: 'Intel Core Ultra Series (LGA1851)',
    socket: 'LGA1851',
    supportedRamTypes: ['DDR5'],
    specs: '20C (8P+12E) / 20T · Up to 5.5 GHz · iGPU + NPU · LGA1851 · DDR5 Only',
    marketPricePkr: 102000,
  },
  {
    id: 'ultra-9-285k',
    name: 'Intel Core Ultra 9 285K (LGA1851)',
    shortName: 'Intel Core Ultra 9 285K',
    brand: 'Intel',
    seriesGroup: 'Intel Core Ultra Series (LGA1851)',
    socket: 'LGA1851',
    supportedRamTypes: ['DDR5'],
    specs: '24C (8P+16E) / 24T · Up to 5.7 GHz · LGA1851 · DDR5 Only',
    marketPricePkr: 142000,
  },

  // AMD Ryzen 5 & 7 — AM4 (DDR4)
  {
    id: 'r5-5500',
    name: 'AMD Ryzen 5 5500 (AM4)',
    shortName: 'AMD Ryzen 5 5500',
    brand: 'AMD',
    seriesGroup: 'AMD Ryzen 5 & 7 — AM4 (DDR4)',
    socket: 'AM4',
    supportedRamTypes: ['DDR4'],
    specs: '6C / 12T · Up to 4.2 GHz · AM4 · DDR4',
    marketPricePkr: 24000,
  },
  {
    id: 'r5-5600',
    name: 'AMD Ryzen 5 5600 (AM4)',
    shortName: 'AMD Ryzen 5 5600',
    brand: 'AMD',
    seriesGroup: 'AMD Ryzen 5 & 7 — AM4 (DDR4)',
    socket: 'AM4',
    supportedRamTypes: ['DDR4'],
    specs: '6C / 12T · Up to 4.4 GHz · 32MB L3 · AM4 · DDR4',
    marketPricePkr: 32000,
  },
  {
    id: 'r7-5700x',
    name: 'AMD Ryzen 7 5700X (AM4)',
    shortName: 'AMD Ryzen 7 5700X',
    brand: 'AMD',
    seriesGroup: 'AMD Ryzen 5 & 7 — AM4 (DDR4)',
    socket: 'AM4',
    supportedRamTypes: ['DDR4'],
    specs: '8C / 16T · Up to 4.6 GHz · 32MB L3 · AM4 · DDR4',
    marketPricePkr: 43000,
  },
  {
    id: 'r7-5700x3d',
    name: 'AMD Ryzen 7 5700X3D (AM4)',
    shortName: 'AMD Ryzen 7 5700X3D',
    brand: 'AMD',
    seriesGroup: 'AMD Ryzen 5 & 7 — AM4 (DDR4)',
    socket: 'AM4',
    supportedRamTypes: ['DDR4'],
    specs: '8C / 16T · 96MB 3D V-Cache · AM4 · DDR4',
    marketPricePkr: 62000,
  },

  // AMD Ryzen 5, 7 & 9 — AM5 (DDR5)
  {
    id: 'r5-7500f',
    name: 'AMD Ryzen 5 7500F (AM5)',
    shortName: 'AMD Ryzen 5 7500F',
    brand: 'AMD',
    seriesGroup: 'AMD Ryzen 5, 7 & 9 — AM5 (DDR5)',
    socket: 'AM5',
    supportedRamTypes: ['DDR5'],
    specs: '6C / 12T · Up to 5.0 GHz · AM5 · DDR5',
    marketPricePkr: 32000,
  },
  {
    id: 'r5-7600',
    name: 'AMD Ryzen 5 7600 (AM5)',
    shortName: 'AMD Ryzen 5 7600',
    brand: 'AMD',
    seriesGroup: 'AMD Ryzen 5, 7 & 9 — AM5 (DDR5)',
    socket: 'AM5',
    supportedRamTypes: ['DDR5'],
    specs: '6C / 12T · Up to 5.1 GHz · AM5 · DDR5',
    marketPricePkr: 38000,
  },
  {
    id: 'r5-9600x',
    name: 'AMD Ryzen 5 9600X (AM5)',
    shortName: 'AMD Ryzen 5 9600X',
    brand: 'AMD',
    seriesGroup: 'AMD Ryzen 5, 7 & 9 — AM5 (DDR5)',
    socket: 'AM5',
    supportedRamTypes: ['DDR5'],
    specs: '6C / 12T · Zen 5 · Up to 5.4 GHz · AM5 · DDR5',
    marketPricePkr: 48000,
  },
  {
    id: 'r7-7700',
    name: 'AMD Ryzen 7 7700 (AM5)',
    shortName: 'AMD Ryzen 7 7700',
    brand: 'AMD',
    seriesGroup: 'AMD Ryzen 5, 7 & 9 — AM5 (DDR5)',
    socket: 'AM5',
    supportedRamTypes: ['DDR5'],
    specs: '8C / 16T · Up to 5.3 GHz · AM5 · DDR5',
    marketPricePkr: 49000,
  },
  {
    id: 'r7-7800x3d',
    name: 'AMD Ryzen 7 7800X3D (AM5)',
    shortName: 'AMD Ryzen 7 7800X3D',
    brand: 'AMD',
    seriesGroup: 'AMD Ryzen 5, 7 & 9 — AM5 (DDR5)',
    socket: 'AM5',
    supportedRamTypes: ['DDR5'],
    specs: '8C / 16T · 96MB 3D V-Cache · AM5 · DDR5',
    marketPricePkr: 82000,
  },
  {
    id: 'r7-9700x',
    name: 'AMD Ryzen 7 9700X (AM5)',
    shortName: 'AMD Ryzen 7 9700X',
    brand: 'AMD',
    seriesGroup: 'AMD Ryzen 5, 7 & 9 — AM5 (DDR5)',
    socket: 'AM5',
    supportedRamTypes: ['DDR5'],
    specs: '8C / 16T · Zen 5 · Up to 5.5 GHz · AM5 · DDR5',
    marketPricePkr: 71500,
  },
  {
    id: 'r7-9800x3d',
    name: 'AMD Ryzen 7 9800X3D (AM5)',
    shortName: 'AMD Ryzen 7 9800X3D',
    brand: 'AMD',
    seriesGroup: 'AMD Ryzen 5, 7 & 9 — AM5 (DDR5)',
    socket: 'AM5',
    supportedRamTypes: ['DDR5'],
    specs: '8C / 16T · Zen 5 · 96MB 3D V-Cache · AM5 · DDR5',
    marketPricePkr: 115000,
  },
  {
    id: 'r9-9900x',
    name: 'AMD Ryzen 9 9900X (AM5)',
    shortName: 'AMD Ryzen 9 9900X',
    brand: 'AMD',
    seriesGroup: 'AMD Ryzen 5, 7 & 9 — AM5 (DDR5)',
    socket: 'AM5',
    supportedRamTypes: ['DDR5'],
    specs: '12C / 24T · Zen 5 · Up to 5.6 GHz · 76MB Cache · AM5 · DDR5',
    marketPricePkr: 122000,
  },
  {
    id: 'r9-9950x3d',
    name: 'AMD Ryzen 9 9950X3D (AM5)',
    shortName: 'AMD Ryzen 9 9950X3D',
    brand: 'AMD',
    seriesGroup: 'AMD Ryzen 5, 7 & 9 — AM5 (DDR5)',
    socket: 'AM5',
    supportedRamTypes: ['DDR5'],
    specs: '16C / 32T · Zen 5 · 144MB 3D V-Cache · Up to 5.7 GHz · AM5 · DDR5',
    marketPricePkr: 217000,
  },
];

export const CPU_OPTIONS: CpuOption[] = RAW_CPU_OPTIONS.map((item) => ({
  ...item,
  pricePkr: item.marketPricePkr + PRICING_MARKUP_PKR.cpu,
}));

export const MOTHERBOARD_SOCKET_ORDER: { socket: CpuSocket; label: string }[] = [
  { socket: 'LGA1700', label: 'Intel LGA1700 (12th / 13th / 14th Gen)' },
  { socket: 'LGA1851', label: 'Intel LGA1851 (Core Ultra Series)' },
  { socket: 'AM4', label: 'AMD AM4 (Ryzen 5000 DDR4)' },
  { socket: 'AM5', label: 'AMD AM5 (Ryzen 7000 / 9000 DDR5)' },
];

const RAW_MOTHERBOARD_OPTIONS: Omit<MotherboardOption, 'pricePkr'>[] = [
  {
    id: 'h610m-ddr4',
    name: 'H610M DDR4 (LGA1700 Budget)',
    shortName: 'H610M DDR4',
    socket: 'LGA1700',
    supportedRamTypes: ['DDR4'],
    specs: 'LGA1700 · Micro-ATX · DDR4',
    marketPricePkr: 24500,
  },
  {
    id: 'b760m-dual',
    name: 'B760M DDR4/DDR5 (LGA1700)',
    shortName: 'B760M DDR4/DDR5',
    socket: 'LGA1700',
    supportedRamTypes: ['DDR4', 'DDR5'],
    specs: 'LGA1700 · Micro-ATX · Matched to selected DDR4 or DDR5 RAM',
    marketPricePkr: 31500,
  },
  {
    id: 'b760m-wifi-ddr5',
    name: 'B760M WiFi DDR5 (LGA1700)',
    shortName: 'B760M WiFi DDR5',
    socket: 'LGA1700',
    supportedRamTypes: ['DDR5'],
    specs: 'LGA1700 · Micro-ATX · Wi-Fi 6E · Dual M.2 · DDR5',
    marketPricePkr: 46000,
  },
  {
    id: 'z790-wifi-ddr5',
    name: 'Z790 Wi-Fi ATX DDR5 (LGA1700)',
    shortName: 'Z790 Wi-Fi ATX DDR5',
    socket: 'LGA1700',
    supportedRamTypes: ['DDR5'],
    specs: 'LGA1700 · Full ATX · Wi-Fi 6E · Overclock-Ready · DDR5',
    marketPricePkr: 68000,
  },
  {
    id: 'b860m-wifi-ddr5',
    name: 'B860M Wi-Fi DDR5 (LGA1851)',
    shortName: 'B860M Wi-Fi DDR5',
    socket: 'LGA1851',
    supportedRamTypes: ['DDR5'],
    specs: 'LGA1851 · Micro-ATX · Wi-Fi 6E · Core Ultra Ready · DDR5',
    marketPricePkr: 65000,
  },
  {
    id: 'z890-wifi-atx',
    name: 'Z890 Wi-Fi ATX DDR5 (LGA1851)',
    shortName: 'Z890 Wi-Fi ATX DDR5',
    socket: 'LGA1851',
    supportedRamTypes: ['DDR5'],
    specs: 'LGA1851 · Full ATX · PCIe 5.0 · Wi-Fi 7 · Core Ultra · DDR5',
    marketPricePkr: 75000,
  },
  {
    id: 'z890-flagship-atx',
    name: 'Flagship Z890 Extreme ATX DDR5 (LGA1851)',
    shortName: 'Flagship Z890 Extreme',
    socket: 'LGA1851',
    supportedRamTypes: ['DDR5'],
    specs: 'LGA1851 · Flagship ATX · Thunderbolt 4 · PCIe 5.0 · Wi-Fi 7 · DDR5',
    marketPricePkr: 210000,
  },
  {
    id: 'b550m-ddr4',
    name: 'B550M DDR4 (AM4)',
    shortName: 'B550M DDR4',
    socket: 'AM4',
    supportedRamTypes: ['DDR4'],
    specs: 'AM4 · Micro-ATX · PCIe 4.0 · DDR4',
    marketPricePkr: 28500,
  },
  {
    id: 'b650m-ddr5',
    name: 'B650M DDR5 (AM5)',
    shortName: 'B650M DDR5',
    socket: 'AM5',
    supportedRamTypes: ['DDR5'],
    specs: 'AM5 · Micro-ATX · PCIe 4.0 · DDR5',
    marketPricePkr: 32000,
  },
  {
    id: 'b650m-wifi-ddr5',
    name: 'B650M WiFi DDR5 (AM5)',
    shortName: 'B650M WiFi DDR5',
    socket: 'AM5',
    supportedRamTypes: ['DDR5'],
    specs: 'AM5 · Micro-ATX · Wi-Fi 6E · Dual M.2 · Upgradeable DDR5',
    marketPricePkr: 46000,
  },
  {
    id: 'b850-wifi-atx',
    name: 'B850 Wi-Fi ATX DDR5 (AM5)',
    shortName: 'B850 Wi-Fi ATX DDR5',
    socket: 'AM5',
    supportedRamTypes: ['DDR5'],
    specs: 'AM5 · Full ATX · Wi-Fi 6E · DDR5',
    marketPricePkr: 67000,
  },
  {
    id: 'b850-wifi7-atx',
    name: 'B850 WiFi 7 ATX DDR5 (AM5)',
    shortName: 'B850 WiFi 7 ATX',
    socket: 'AM5',
    supportedRamTypes: ['DDR5'],
    specs: 'AM5 · Full ATX · Wi-Fi 7 · PCIe 5.0 x16 · 14+2 VRM · DDR5',
    marketPricePkr: 72000,
  },
  {
    id: 'x870e-atx-ddr5',
    name: 'X870E WiFi 7 ATX DDR5 (AM5)',
    shortName: 'X870E WiFi 7 ATX',
    socket: 'AM5',
    supportedRamTypes: ['DDR5'],
    specs: 'AM5 · Full ATX · Dual USB4 · PCIe 5.0 M.2 · Wi-Fi 7 · DDR5',
    marketPricePkr: 135000,
  },
  {
    id: 'x870e-flagship-ddr5',
    name: 'Flagship X870E Extreme ATX DDR5 (AM5)',
    shortName: 'Flagship X870E Extreme',
    socket: 'AM5',
    supportedRamTypes: ['DDR5'],
    specs: 'AM5 · Flagship ATX · 20+2+2 VRM · Dual USB4 · 10GbE & Wi-Fi 7 · DDR5',
    marketPricePkr: 215000,
  },
];

export const MOTHERBOARD_OPTIONS: MotherboardOption[] = RAW_MOTHERBOARD_OPTIONS.map((item) => ({
  ...item,
  pricePkr: item.marketPricePkr + PRICING_MARKUP_PKR.motherboard,
}));

const RAW_GPU_OPTIONS: Omit<GpuOption, 'pricePkr'>[] = [
  // GPUs — Pakistan Market Base + 3,000 PKR
  {
    id: 'rx-7600-8gb',
    name: 'AMD Radeon RX 7600 8GB',
    shortName: 'RX 7600 8GB',
    vram: '8GB GDDR6',
    recommendedPsuWatts: 550,
    targetResolution: '1080p High / Esports',
    marketPricePkr: 85000,
  },
  {
    id: 'rx-9060-xt-8gb',
    name: 'RX 9060 XT 8GB',
    shortName: 'RX 9060 XT 8GB',
    vram: '8GB GDDR6',
    recommendedPsuWatts: 550,
    targetResolution: '1080p Ultra / High Refresh',
    marketPricePkr: 119000,
  },
  {
    id: 'rx-9060-xt-16gb',
    name: 'RX 9060 XT 16GB',
    shortName: 'RX 9060 XT 16GB',
    vram: '16GB GDDR6',
    recommendedPsuWatts: 600,
    targetResolution: '1080p Max / 1440p Gaming',
    marketPricePkr: 158000,
  },
  {
    id: 'rtx-5070-12gb',
    name: 'NVIDIA GeForce RTX 5070 12GB',
    shortName: 'RTX 5070 12GB',
    vram: '12GB GDDR7',
    recommendedPsuWatts: 650,
    targetResolution: '1440p High-Refresh / Creator',
    marketPricePkr: 212000,
  },
  {
    id: 'rx-9070-xt-16gb',
    name: 'RX 9070 XT 16GB',
    shortName: 'RX 9070 XT 16GB',
    vram: '16GB GDDR6',
    recommendedPsuWatts: 750,
    targetResolution: '1440p Ultra / 4K',
    marketPricePkr: 285000,
  },
  {
    id: 'rtx-5070-ti-16gb',
    name: 'NVIDIA GeForce RTX 5070 Ti 16GB',
    shortName: 'RTX 5070 Ti 16GB',
    vram: '16GB GDDR7',
    recommendedPsuWatts: 750,
    targetResolution: '1440p Ultra / 4K / Sim Racing',
    marketPricePkr: 295000,
  },
  {
    id: 'rtx-5080-16gb',
    name: 'NVIDIA GeForce RTX 5080 16GB',
    shortName: 'RTX 5080 16GB',
    vram: '16GB GDDR7',
    recommendedPsuWatts: 850,
    targetResolution: '4K High-Refresh / Sim Racing / Rendering',
    marketPricePkr: 467000,
  },
  {
    id: 'rtx-5090-32gb',
    name: 'NVIDIA GeForce RTX 5090 32GB GDDR7',
    shortName: 'RTX 5090 32GB GDDR7',
    vram: '32GB GDDR7',
    recommendedPsuWatts: 1000,
    targetResolution: '4K Ultra Ray-Tracing / AI & 3D Production',
    marketPricePkr: 1447000,
  },
];

export const GPU_OPTIONS: GpuOption[] = RAW_GPU_OPTIONS.map((item) => ({
  ...item,
  pricePkr: item.marketPricePkr + PRICING_MARKUP_PKR.gpu,
}));

const RAW_RAM_OPTIONS: Omit<RamOption, 'pricePkr'>[] = [
  // RAM — 0% Markup (Exact Live Pakistan Market Cost)
  {
    id: '16gb-ddr4-3200',
    name: '16GB DDR4 3200MHz',
    shortName: '16GB DDR4 3200MHz (At Cost)',
    ramType: 'DDR4',
    specs: '2×8GB · CL16 · 0 PKR Markup',
    marketPricePkr: 15500,
  },
  {
    id: '16gb-ddr5-6000',
    name: '16GB DDR5 6000MHz',
    shortName: '16GB DDR5 6000MHz (At Cost)',
    ramType: 'DDR5',
    specs: '1×16GB · Expo/XMP · 0 PKR Markup',
    marketPricePkr: 35000,
  },
  {
    id: '32gb-ddr5-6000',
    name: '32GB (2×16GB) DDR5-6000',
    shortName: '32GB DDR5-6000 (At Cost)',
    ramType: 'DDR5',
    specs: '2×16GB · Upgradeable to 64GB · EXPO/XMP · 0 PKR Markup',
    marketPricePkr: 65000,
  },
  {
    id: '32gb-ddr5-6000-cl30',
    name: '32GB (2×16GB) DDR5-6000 CL30',
    shortName: '32GB DDR5-6000 CL30 (At Cost)',
    ramType: 'DDR5',
    specs: '2×16GB · Low-Latency CL30 · EXPO/XMP · 0 PKR Markup',
    marketPricePkr: 69000,
  },
  {
    id: '64gb-ddr5-6000-cl30',
    name: '64GB (2×32GB) DDR5-6000 CL30',
    shortName: '64GB DDR5-6000 CL30 (At Cost)',
    ramType: 'DDR5',
    specs: '2×32GB · Low-Latency CL30 · Workstation & 4K Gaming · 0 PKR Markup',
    marketPricePkr: 135000,
  },
  {
    id: '64gb-ddr5-6400',
    name: '64GB (2×32GB) DDR5-6400MT/s',
    shortName: '64GB DDR5-6400MT/s (At Cost)',
    ramType: 'DDR5',
    specs: '2×32GB · 6400MT/s High-Bandwidth · XMP/EXPO · 0 PKR Markup',
    marketPricePkr: 145000,
  },
];

export const RAM_OPTIONS: RamOption[] = RAW_RAM_OPTIONS.map((item) => ({
  ...item,
  pricePkr: item.marketPricePkr + PRICING_MARKUP_PKR.ram,
}));

const RAW_SSD_OPTIONS: Omit<SsdOption, 'pricePkr'>[] = [
  {
    id: '1tb-gen4-nvme',
    name: '1TB Gen4 NVMe',
    shortName: '1TB Gen4 NVMe SSD',
    specs: 'PCIe 4.0 M.2 · High-Speed Boot & Games',
    marketPricePkr: 23500,
  },
  {
    id: '2tb-gen4-nvme',
    name: '2TB Gen4 NVMe',
    shortName: '2TB Gen4 NVMe SSD',
    specs: 'PCIe 4.0 M.2 · Large Library & Scratch Disk',
    marketPricePkr: 45500,
  },
  {
    id: '4tb-gen4-nvme',
    name: '4TB Gen4 NVMe Pro',
    shortName: '4TB Gen4 NVMe SSD',
    specs: 'PCIe 4.0 M.2 · 7,000+ MB/s · 4K Video, Sim Rigs & AI Datasets',
    marketPricePkr: 98000,
  },
];

export const SSD_OPTIONS: SsdOption[] = RAW_SSD_OPTIONS.map((item) => ({
  ...item,
  pricePkr: item.marketPricePkr + PRICING_MARKUP_PKR.ssd,
}));

const RAW_PSU_OPTIONS: Omit<PsuOption, 'pricePkr'>[] = [
  {
    id: '650w-bronze',
    name: '650W 80+ Bronze',
    shortName: '650W 80+ Bronze PSU',
    watts: 650,
    specs: '650W · Active PFC · Local Warranty',
    marketPricePkr: 16500,
  },
  {
    id: '650w-gold',
    name: '650W 80+ Gold',
    shortName: '650W 80+ Gold PSU',
    watts: 650,
    specs: '650W · 80+ Gold High-Efficiency · Modular · Local Warranty',
    marketPricePkr: 21500,
  },
  {
    id: '750w-gold-atx31',
    name: '750W 80+ Gold ATX 3.1',
    shortName: '750W 80+ Gold ATX 3.1 PSU',
    watts: 750,
    specs: '750W · PCIe 5.1 12V-2x6 Ready · Modular',
    marketPricePkr: 22500,
  },
  {
    id: '850w-gold-atx31',
    name: '850W 80+ Gold ATX 3.1',
    shortName: '850W 80+ Gold ATX 3.1 PSU',
    watts: 850,
    specs: '850W · PCIe 5.1 12V-2x6 Ready · Modular',
    marketPricePkr: 29500,
  },
  {
    id: '1000w-gold-atx31',
    name: '1000W 80+ Gold ATX 3.1',
    shortName: '1000W 80+ Gold ATX 3.1 PSU',
    watts: 1000,
    specs: '1000W · Native PCIe 5.1 12V-2x6 · RTX 5080 Ready · Modular',
    marketPricePkr: 48000,
  },
  {
    id: '1200w-platinum-atx31',
    name: '1200W 80+ Platinum ATX 3.1',
    shortName: '1200W 80+ Platinum ATX 3.1 PSU',
    watts: 1200,
    specs: '1200W · 80+ Platinum · Dual 12V-2x6 · Japanese Capacitors',
    marketPricePkr: 82000,
  },
  {
    id: '1300w-platinum-atx31',
    name: '1300W 80+ Platinum ATX 3.1',
    shortName: '1300W 80+ Platinum ATX 3.1 PSU',
    watts: 1300,
    specs: '1300W · 80+ Platinum · Flagship RTX 5090 Headroom · Modular',
    marketPricePkr: 96000,
  },
];

export const PSU_OPTIONS: PsuOption[] = RAW_PSU_OPTIONS.map((item) => ({
  ...item,
  pricePkr: item.marketPricePkr + PRICING_MARKUP_PKR.psu,
}));

const RAW_CASE_COOLER_OPTIONS: Omit<CaseCoolerOption, 'pricePkr'>[] = [
  // Cases & Coolers — Pakistan Market Base + 4,000 PKR
  {
    id: 'airflow-mesh-air',
    name: 'Airflow ARGB Mesh Case + Air Cooler',
    shortName: 'Airflow ARGB Mesh + Air Cooler',
    specs: 'High-airflow front mesh · Tower air cooler',
    marketPricePkr: 16500,
  },
  {
    id: 'corsair-frame-4000d-rs',
    name: 'Corsair FRAME 4000D RS + Tower Air Cooler',
    shortName: 'Corsair FRAME 4000D RS',
    specs: 'Corsair modular high-airflow Y-mesh chassis · Upgraded tower air cooler',
    marketPricePkr: 34000,
  },
  {
    id: 'lian-li-lancool-205-mesh-c',
    name: 'Lian Li Lancool 205 Mesh C + Tower Air Cooler',
    shortName: 'Lian Li Lancool 205 Mesh C',
    specs: 'High-airflow mesh front · USB-C · Dual 140mm ARGB fans + Tower cooler',
    marketPricePkr: 32000,
  },
  {
    id: 'panoramic-glass-aio',
    name: 'Panoramic Glass Case + 240mm AIO Liquid Cooler',
    shortName: 'Panoramic Glass + 240mm AIO',
    specs: 'Dual-chamber glass chassis · 240mm liquid cooling',
    marketPricePkr: 38000,
  },
  {
    id: 'lian-li-o11d-mini-v2-aio',
    name: 'Lian Li O11 Dynamic Mini V2 (Flow) + 240mm/360mm AIO',
    shortName: 'Lian Li O11 Dynamic Mini V2 (Flow)',
    specs: 'Compact dual-chamber glass & high-flow chassis · 240mm/360mm AIO liquid cooler',
    marketPricePkr: 64000,
  },
  {
    id: 'corsair-3500x-aio',
    name: 'Corsair 3500X Mid-Tower + 240mm/360mm AIO',
    shortName: 'Corsair 3500X Mid-Tower',
    specs: 'Wraparound tempered glass mid-tower · 240mm/360mm AIO liquid cooler',
    marketPricePkr: 62000,
  },
  {
    id: 'corsair-5000d-airflow-360',
    name: 'Corsair 5000D AIRFLOW + 360mm AIO Liquid Cooler',
    shortName: 'Corsair 5000D AIRFLOW + 360mm AIO',
    specs: 'High-airflow steel front panel · RapidRoute cable management · 360mm AIO',
    marketPricePkr: 74000,
  },
  {
    id: 'lian-li-o11-vision-compact-360',
    name: 'Lian Li O11 Vision Compact + 360mm AIO Liquid Cooler',
    shortName: 'Lian Li O11 Vision Compact + 360mm AIO',
    specs: 'Pillarless tempered glass / mesh-top convertible showcase · 360mm AIO',
    marketPricePkr: 76000,
  },
  {
    id: 'lian-li-o11d-evo-rgb-lcd',
    name: 'Lian Li O11 Dynamic EVO RGB + 360mm LCD AIO Liquid Cooler',
    shortName: 'Lian Li O11 Dynamic EVO RGB + LCD AIO',
    specs: 'Flagship dual-chamber EVO RGB showcase chassis · 360mm IPS LCD AIO cooler',
    marketPricePkr: 132000,
  },
  {
    id: 'corsair-6500d-airflow-lcd',
    name: 'Corsair 6500D AIRFLOW + 360mm LCD AIO Liquid Cooler',
    shortName: 'Corsair 6500D AIRFLOW + LCD AIO',
    specs: 'Dual-chamber full mesh airflow flagship chassis · 360mm IPS LCD AIO cooler',
    marketPricePkr: 130000,
  },
];

export const CASE_COOLER_OPTIONS: CaseCoolerOption[] = RAW_CASE_COOLER_OPTIONS.map((item) => ({
  ...item,
  pricePkr: item.marketPricePkr + PRICING_MARKUP_PKR.caseCooler,
}));

export const STARTER_PRESETS: StarterPreset[] = [
  {
    id: 'tier-1-entry-1080p',
    tierNumber: 1,
    name: 'Entry 1080p Starter',
    tierLabel: 'Tier 1 · 1080p Starter',
    bestFor: 'Smooth 1080p Gaming on a Budget',
    platformTag: 'AM5 / LGA1700 · DDR5',
    summary:
      'Smooth 1080p gaming on a budget with an upgradeable DDR5 platform, WiFi motherboard, 32GB memory, and 80+ Gold power delivery.',
    highlights: [
      'AMD Ryzen 5 7600 or Intel Core i5-13400F / i5-14400F',
      'AMD Radeon RX 7600 8GB · B650M WiFi / B760M WiFi',
      '32GB (2×16GB) DDR5-6000 (Upgradeable to 64GB)',
      '1TB Gen4 NVMe · 650W 80+ Gold · Corsair 4000D RS / Lancool 205',
    ],
    specTags: ['RX 7600 8GB', '32GB DDR5-6000', '1TB Gen4 NVMe', '650W 80+ Gold'],
    sellingPricePkr: 416000,
    imageUrl: '/src/assets/images/build_tier1_corsair_4000d_1797585645531.jpg',
    imageAlt: 'Entry 1080p Starter custom gaming PC in a matte-black Corsair FRAME 4000D airflow chassis',
    cpuConfigs: [
      {
        id: 't1-amd-7600',
        brand: 'AMD',
        label: 'AMD Ryzen 5 7600 (6C/12T · AM5)',
        cpuId: 'r5-7600',
        motherboardId: 'b650m-wifi-ddr5',
        platformBadge: 'AM5 · DDR5',
        motherboardLabel: 'B650M WiFi DDR5',
      },
      {
        id: 't1-intel-13400f',
        brand: 'Intel',
        label: 'Intel Core i5-13400F (10C/16T · LGA1700)',
        cpuId: 'i5-13400f',
        motherboardId: 'b760m-wifi-ddr5',
        platformBadge: 'LGA1700 · DDR5',
        motherboardLabel: 'B760M WiFi DDR5',
      },
      {
        id: 't1-intel-14400f',
        brand: 'Intel',
        label: 'Intel Core i5-14400F (10C/16T · LGA1700)',
        cpuId: 'i5-14400f',
        motherboardId: 'b760m-wifi-ddr5',
        platformBadge: 'LGA1700 · DDR5',
        motherboardLabel: 'B760M WiFi DDR5',
      },
    ],
    caseOptions: [
      {
        id: 't1-corsair-4000d',
        brand: 'Corsair',
        label: 'Corsair FRAME 4000D RS',
        caseCoolerId: 'corsair-frame-4000d-rs',
      },
      {
        id: 't1-lancool-205',
        brand: 'Lian Li',
        label: 'Lian Li Lancool 205 Mesh C',
        caseCoolerId: 'lian-li-lancool-205-mesh-c',
      },
    ],
    selection: {
      cpuId: 'r5-7600',
      motherboardId: 'b650m-wifi-ddr5',
      gpuId: 'rx-7600-8gb',
      ramId: '32gb-ddr5-6000',
      ssdId: '1tb-gen4-nvme',
      psuId: '650w-gold',
      caseCoolerId: 'corsair-frame-4000d-rs',
    },
  },
  {
    id: 'tier-2-1440p-sweet-spot',
    tierNumber: 2,
    name: 'High-Refresh 1440p Sweet Spot',
    tierLabel: 'Tier 2 · 1440p Sweet Spot',
    bestFor: 'High-FPS 1440p Gaming & Content Creation',
    platformTag: 'AM5 / LGA1700 / LGA1851 · DDR5',
    summary:
      'High-FPS 1440p gaming and content creation powerhouse with RTX 5070 or RTX 5070 Ti, up to 64GB CL30 DDR5, AIO liquid cooling, and 850W ATX 3.1 power.',
    highlights: [
      'Ryzen 7 7800X3D, Core i7-14700K, or Core Ultra 5 245K',
      'RTX 5070 12GB (32GB) or RTX 5070 Ti 16GB (64GB CL30)',
      'B850 WiFi 7 (AMD), Z790 (Intel i7), or Z890 (Core Ultra)',
      '240mm/360mm AIO · 850W Gold ATX 3.1 · O11 Mini V2 / Corsair 3500X',
    ],
    specTags: ['RTX 5070 / 5070 Ti', '32GB–64GB DDR5 CL30', '240/360mm AIO', '850W ATX 3.1'],
    sellingPricePkr: 719000,
    maxSellingPricePkr: 1049000,
    imageUrl: '/src/assets/images/build_tier2_o11_mini_v2_1797585645841.jpg',
    imageAlt: 'High-Refresh 1440p Sweet Spot gaming PC in a Lian Li O11 Dynamic Mini V2 glass case with AIO cooling',
    priceVariants: [
      {
        id: 't2-5070-32gb',
        label: 'RTX 5070 12GB · 32GB DDR5-6000 CL30',
        shortLabel: 'RTX 5070 · 32GB',
        gpuId: 'rtx-5070-12gb',
        ramId: '32gb-ddr5-6000-cl30',
        sellingPricePkr: 719000,
      },
      {
        id: 't2-5070ti-64gb',
        label: 'RTX 5070 Ti 16GB · 64GB DDR5-6000 CL30',
        shortLabel: 'RTX 5070 Ti · 64GB',
        gpuId: 'rtx-5070-ti-16gb',
        ramId: '64gb-ddr5-6000-cl30',
        sellingPricePkr: 1049000,
      },
    ],
    cpuConfigs: [
      {
        id: 't2-amd-7800x3d',
        brand: 'AMD',
        label: 'AMD Ryzen 7 7800X3D (8C/16T · 3D V-Cache)',
        cpuId: 'r7-7800x3d',
        motherboardId: 'b850-wifi7-atx',
        platformBadge: 'AM5 · B850 WiFi 7',
        motherboardLabel: 'B850 WiFi 7 ATX',
      },
      {
        id: 't2-intel-14700k',
        brand: 'Intel',
        label: 'Intel Core i7-14700K (20C/28T · LGA1700)',
        cpuId: 'i7-14700k',
        motherboardId: 'z790-wifi-ddr5',
        platformBadge: 'LGA1700 · Z790',
        motherboardLabel: 'Z790 Wi-Fi ATX',
      },
      {
        id: 't2-intel-245k',
        brand: 'Intel',
        label: 'Intel Core Ultra 5 245K (14C/14T · LGA1851)',
        cpuId: 'ultra-5-245k',
        motherboardId: 'z890-wifi-atx',
        platformBadge: 'LGA1851 · Z890',
        motherboardLabel: 'Z890 Wi-Fi 7 ATX',
      },
    ],
    caseOptions: [
      {
        id: 't2-o11-mini-v2',
        brand: 'Lian Li',
        label: 'Lian Li O11 Dynamic Mini V2 (Flow)',
        caseCoolerId: 'lian-li-o11d-mini-v2-aio',
      },
      {
        id: 't2-corsair-3500x',
        brand: 'Corsair',
        label: 'Corsair 3500X Mid-Tower',
        caseCoolerId: 'corsair-3500x-aio',
      },
    ],
    selection: {
      cpuId: 'r7-7800x3d',
      motherboardId: 'b850-wifi7-atx',
      gpuId: 'rtx-5070-12gb',
      ramId: '32gb-ddr5-6000-cl30',
      ssdId: '2tb-gen4-nvme',
      psuId: '850w-gold-atx31',
      caseCoolerId: 'lian-li-o11d-mini-v2-aio',
    },
  },
  {
    id: 'tier-3-4k-workstation',
    tierNumber: 3,
    name: '4K Performance & Workstation',
    tierLabel: 'Tier 3 · 4K & Workstation',
    bestFor: '4K High-Refresh Gaming, Sim Racing & Heavy Rendering',
    platformTag: 'AM5 / LGA1700 / LGA1851 · 64GB DDR5',
    summary:
      'Engineered for 4K high-refresh gaming, triple-screen sim racing, and heavy 3D rendering with RTX 5080 16GB, 64GB DDR5, 360mm AIO, and 1000W ATX 3.1 power.',
    highlights: [
      'Ryzen 7 9800X3D / Ryzen 9 9900X or Core i9-14900K / Ultra 7 265K',
      'NVIDIA GeForce RTX 5080 16GB GDDR7 · X870E / Z890',
      '64GB (2×32GB) DDR5-6000 / 6400MT/s · 2TB Gen4 NVMe',
      '360mm AIO · 1000W Gold ATX 3.1 · Corsair 5000D / O11 Vision Compact',
    ],
    specTags: ['RTX 5080 16GB', '64GB DDR5-6400', '360mm AIO', '1000W ATX 3.1'],
    sellingPricePkr: 1389000,
    imageUrl: '/src/assets/images/build_tier3_o11_vision_5080_1797585646481.jpg',
    imageAlt: '4K Performance and Workstation PC featuring RTX 5080, 64GB DDR5, and 360mm AIO inside a Lian Li O11 Vision Compact',
    cpuConfigs: [
      {
        id: 't3-amd-9800x3d',
        brand: 'AMD',
        label: 'AMD Ryzen 7 9800X3D (8C/16T · Zen 5 3D V-Cache)',
        cpuId: 'r7-9800x3d',
        motherboardId: 'x870e-atx-ddr5',
        platformBadge: 'AM5 · X870E',
        motherboardLabel: 'X870E WiFi 7 ATX',
      },
      {
        id: 't3-amd-9900x',
        brand: 'AMD',
        label: 'AMD Ryzen 9 9900X (12C/24T · Zen 5 Workstation)',
        cpuId: 'r9-9900x',
        motherboardId: 'x870e-atx-ddr5',
        platformBadge: 'AM5 · X870E',
        motherboardLabel: 'X870E WiFi 7 ATX',
      },
      {
        id: 't3-intel-265k',
        brand: 'Intel',
        label: 'Intel Core Ultra 7 265K (20C/20T · LGA1851)',
        cpuId: 'ultra-7-265k',
        motherboardId: 'z890-wifi-atx',
        platformBadge: 'LGA1851 · Z890',
        motherboardLabel: 'Z890 Wi-Fi 7 ATX',
      },
      {
        id: 't3-intel-14900k',
        brand: 'Intel',
        label: 'Intel Core i9-14900K (24C/32T · LGA1700)',
        cpuId: 'i9-14900k',
        motherboardId: 'z790-wifi-ddr5',
        platformBadge: 'LGA1700 · Z790',
        motherboardLabel: 'Z790 Wi-Fi ATX',
      },
    ],
    caseOptions: [
      {
        id: 't3-corsair-5000d',
        brand: 'Corsair',
        label: 'Corsair 5000D AIRFLOW',
        caseCoolerId: 'corsair-5000d-airflow-360',
      },
      {
        id: 't3-o11-vision-compact',
        brand: 'Lian Li',
        label: 'Lian Li O11 Vision Compact',
        caseCoolerId: 'lian-li-o11-vision-compact-360',
      },
    ],
    selection: {
      cpuId: 'r7-9800x3d',
      motherboardId: 'x870e-atx-ddr5',
      gpuId: 'rtx-5080-16gb',
      ramId: '64gb-ddr5-6400',
      ssdId: '2tb-gen4-nvme',
      psuId: '1000w-gold-atx31',
      caseCoolerId: 'corsair-5000d-airflow-360',
    },
  },
  {
    id: 'tier-4-flagship',
    tierNumber: 4,
    name: 'No-Compromise Flagship',
    tierLabel: 'Tier 4 · 4K Ultra Flagship',
    bestFor: 'Maximum 4K Ultra Ray-Tracing & AI/3D Production',
    platformTag: 'AM5 / LGA1851 · RTX 5090 32GB',
    summary:
      'Uncompromised RTX 5090 32GB GDDR7 apex rig engineered for maximum 4K Ultra ray-tracing, local AI workloads, and flagship 3D production.',
    highlights: [
      'AMD Ryzen 9 9950X3D or Intel Core Ultra 9 285K',
      'NVIDIA GeForce RTX 5090 32GB GDDR7 · Flagship X870E / Z890',
      '64GB (2×32GB) DDR5-6000 CL30 · 4TB Gen4 NVMe Pro',
      '360mm LCD AIO · 1300W Platinum ATX 3.1 · O11D EVO RGB / 6500D',
    ],
    specTags: ['RTX 5090 32GB', '64GB DDR5 CL30', '360mm LCD AIO', '1300W Platinum'],
    sellingPricePkr: 3309000,
    imageUrl: '/src/assets/images/build_tier4_o11_evo_rgb_5090_1797585647600.jpg',
    imageAlt: 'No-Compromise Flagship RTX 5090 PC built in a Lian Li O11 Dynamic EVO RGB with 360mm LCD liquid cooler',
    cpuConfigs: [
      {
        id: 't4-amd-9950x3d',
        brand: 'AMD',
        label: 'AMD Ryzen 9 9950X3D (16C/32T · 144MB 3D V-Cache)',
        cpuId: 'r9-9950x3d',
        motherboardId: 'x870e-flagship-ddr5',
        platformBadge: 'AM5 · Flagship X870E',
        motherboardLabel: 'Flagship X870E Extreme',
      },
      {
        id: 't4-intel-285k',
        brand: 'Intel',
        label: 'Intel Core Ultra 9 285K (24C/24T · LGA1851)',
        cpuId: 'ultra-9-285k',
        motherboardId: 'z890-flagship-atx',
        platformBadge: 'LGA1851 · Flagship Z890',
        motherboardLabel: 'Flagship Z890 Extreme',
      },
    ],
    caseOptions: [
      {
        id: 't4-o11d-evo-rgb',
        brand: 'Lian Li',
        label: 'Lian Li O11 Dynamic EVO RGB',
        caseCoolerId: 'lian-li-o11d-evo-rgb-lcd',
      },
      {
        id: 't4-corsair-6500d',
        brand: 'Corsair',
        label: 'Corsair 6500D AIRFLOW',
        caseCoolerId: 'corsair-6500d-airflow-lcd',
      },
    ],
    selection: {
      cpuId: 'r9-9950x3d',
      motherboardId: 'x870e-flagship-ddr5',
      gpuId: 'rtx-5090-32gb',
      ramId: '64gb-ddr5-6000-cl30',
      ssdId: '4tb-gen4-nvme',
      psuId: '1300w-platinum-atx31',
      caseCoolerId: 'lian-li-o11d-evo-rgb-lcd',
    },
  },
];

export const MOZA_PRODUCTS: SimGearProduct[] = [
  {
    id: 'moza-r3-bundle',
    brand: 'Moza Racing',
    name: 'Moza R3 Racing Bundle',
    subtitle: '3.9 Nm DD + ES Wheel + SR-P Lite Pedals',
    torqueLabel: '3.9 Nm Direct Drive',
    cargoBadge: 'Customs-Cleared · DDP Sea Cargo',
    available: false,
    availabilityLabel: 'Unavailable',
    softwareSuite: 'Moza Pit House (PC & Mobile App)',
    quickRelease: 'Moza All-Aluminum Quick Release',
    includedItems: [
      'R3 3.9 Nm Direct Drive Wheelbase',
      'ES Steering Wheel with Quick Release',
      'SR-P Lite High-Strength Steel Pedals & Desk Clamp',
    ],
    pricePkr: 115000,
    imageUrl: '/src/assets/images/moza_r3_bundle_1797500142489.jpg',
    imageAlt: 'Moza R3 3.9 Nm Direct Drive Racing Bundle with ES Wheel and SR-P Lite Pedals',
    gallery: [
      {
        url: '/src/assets/images/moza_r3_bundle_1797500142489.jpg',
        alt: 'Moza R3 3.9 Nm Direct Drive Racing Bundle full kit',
        label: 'Complete Bundle',
      },
      {
        url: '/src/assets/images/moza_es_steering_wheel_1797519442826.jpg',
        alt: 'Moza ES leather-wrapped steering wheel with RPM LEDs and quick release',
        label: 'ES Wheel',
      },
      {
        url: '/src/assets/images/moza_srp_lite_pedals_1797519443238.jpg',
        alt: 'Moza SR-P Lite high-strength steel throttle and brake pedals',
        label: 'SR-P Lite Pedals',
      },
      {
        url: '/src/assets/images/moza_dd_base_rear_ports_1797519444388.jpg',
        alt: 'Moza direct drive aluminum wheelbase cooling fins and rear I/O ports',
        label: 'Base & Ports',
      },
    ],
  },
  {
    id: 'moza-r5-bundle',
    brand: 'Moza Racing',
    name: 'Moza R5 Racing Bundle',
    subtitle: '5.5 Nm DD + ES Wheel + SR-P Lite Pedals',
    torqueLabel: '5.5 Nm Direct Drive',
    cargoBadge: 'Customs-Cleared · DDP Sea Cargo',
    available: false,
    availabilityLabel: 'Unavailable',
    softwareSuite: 'Moza Pit House (PC & Mobile App)',
    quickRelease: 'Moza All-Aluminum Quick Release',
    includedItems: [
      'R5 5.5 Nm Aviation Aluminum Direct Drive Base',
      'ES Leather-Wrapped Racing Wheel with RPM LEDs',
      'SR-P Lite Steel Pedals & Table Clamp Included',
    ],
    pricePkr: 142000,
    imageUrl: '/src/assets/images/moza_r5_bundle_1797500142022.jpg',
    imageAlt: 'Moza R5 5.5 Nm Direct Drive Racing Bundle with ES Wheel and SR-P Lite Pedals',
    gallery: [
      {
        url: '/src/assets/images/moza_r5_bundle_1797500142022.jpg',
        alt: 'Moza R5 5.5 Nm Direct Drive Racing Bundle full kit',
        label: 'Complete Bundle',
      },
      {
        url: '/src/assets/images/moza_es_steering_wheel_1797519442826.jpg',
        alt: 'Moza ES leather-wrapped steering wheel with RPM LEDs and quick release',
        label: 'ES Wheel',
      },
      {
        url: '/src/assets/images/moza_srp_lite_pedals_1797519443238.jpg',
        alt: 'Moza SR-P Lite high-strength steel throttle and brake pedals',
        label: 'SR-P Lite Pedals',
      },
      {
        url: '/src/assets/images/moza_sim_cockpit_setup_1797519445683.jpg',
        alt: 'Direct drive wheel, desk clamp, and steel pedals mounted on a sim racing desk',
        label: 'Desk Setup',
      },
    ],
  },
  {
    id: 'moza-r9-v3-wheelbase',
    brand: 'Moza Racing',
    name: 'Moza R9 V3 Wheelbase',
    subtitle: '9 Nm Pro DD Base',
    torqueLabel: '9.0 Nm Pro Direct Drive',
    cargoBadge: 'Customs-Cleared · DDP Sea Cargo',
    available: false,
    availabilityLabel: 'Unavailable',
    softwareSuite: 'Moza Pit House (PC & Mobile App)',
    quickRelease: 'Moza Zero-Latency Quick Release',
    includedItems: [
      'R9 V3 9 Nm High-Torque Direct Drive Servo Base',
      'CNC Aviation-Grade Aluminum Housing & Zero-Latency QR',
      '21-Bit Magnetic Encoder & Moza Pit House Tuning',
    ],
    pricePkr: 135000,
    imageUrl: '/src/assets/images/moza_r9_wheelbase_1797500143783.jpg',
    imageAlt: 'Moza R9 V3 9 Nm Pro Direct Drive Wheelbase in CNC matte black aluminum',
    gallery: [
      {
        url: '/src/assets/images/moza_r9_wheelbase_1797500143783.jpg',
        alt: 'Moza R9 V3 9 Nm Direct Drive Servo Base front studio angle',
        label: 'R9 V3 Base',
      },
      {
        url: '/src/assets/images/moza_dd_base_rear_ports_1797519444388.jpg',
        alt: 'Moza R9 V3 CNC aluminum cooling fins and rear USB, pedal, dash, and shifter ports',
        label: 'Rear Ports',
      },
      {
        url: '/src/assets/images/moza_es_steering_wheel_1797519442826.jpg',
        alt: 'Compatible Moza quick-release steering wheel with RPM shift lights',
        label: 'Wheel Pairing',
      },
      {
        url: '/src/assets/images/moza_sim_cockpit_setup_1797519445683.jpg',
        alt: 'Direct drive wheelbase mounted on a modern sim racing rig setup',
        label: 'Cockpit View',
      },
    ],
  },
];

export const FANATEC_PRODUCTS: SimGearProduct[] = [
  {
    id: 'fanatec-csl-dd-5nm-bundle',
    brand: 'Fanatec',
    name: 'Fanatec CSL DD Ready2Race Bundle (5 Nm)',
    subtitle: '5 Nm CSL DD + CSL Steering Wheel P1 V2 + CSL Pedals',
    torqueLabel: '5.0 Nm Direct Drive',
    cargoBadge: 'Customs-Cleared · DDP Sea Cargo',
    available: false,
    availabilityLabel: 'Unavailable',
    softwareSuite: 'Fanatec Control Panel & FanaLab',
    quickRelease: 'QR2 Lite Wheel-Side Quick Release',
    includedItems: [
      'CSL DD 5 Nm Direct Drive Wheel Base (Upgradable to 8 Nm)',
      'CSL Steering Wheel P1 V2 with RevStripe & 300mm Rim',
      'CSL All-Steel 2-Pedal Set with Hall-Effect Sensors',
    ],
    pricePkr: 168000,
    imageUrl: '/src/assets/images/fanatec_csl_dd_bundle_1797519794773.jpg',
    imageAlt: 'Fanatec CSL DD 5 Nm Ready2Race Direct Drive Bundle with P1 V2 Wheel and CSL Pedals',
    gallery: [
      {
        url: '/src/assets/images/fanatec_csl_dd_bundle_1797519794773.jpg',
        alt: 'Fanatec CSL DD 5 Nm Ready2Race Direct Drive full bundle',
        label: 'Complete Bundle',
      },
      {
        url: '/src/assets/images/fanatec_csl_pedals_1797519796434.jpg',
        alt: 'Fanatec CSL heavy-duty steel throttle and brake pedal set',
        label: 'CSL Pedals',
      },
      {
        url: '/src/assets/images/fanatec_dd_rear_ports_1797519798732.jpg',
        alt: 'Fanatec direct drive rear cooling fins and RJ12/USB-C connector panel',
        label: 'Base & Ports',
      },
      {
        url: '/src/assets/images/moza_sim_cockpit_setup_1797519445683.jpg',
        alt: 'Direct drive wheel and steel pedals mounted on a sim racing cockpit setup',
        label: 'Rig Setup',
      },
    ],
  },
  {
    id: 'fanatec-csl-dd-8nm-gt3-bundle',
    brand: 'Fanatec',
    name: 'Fanatec CSL DD McLaren GT3 Bundle (8 Nm)',
    subtitle: '8 Nm Boost Kit 180 + McLaren GT3 V2 Wheel + CSL Pedals',
    torqueLabel: '8.0 Nm Direct Drive',
    cargoBadge: 'Customs-Cleared · DDP Sea Cargo',
    available: false,
    availabilityLabel: 'Unavailable',
    softwareSuite: 'Fanatec Control Panel & FanaLab',
    quickRelease: 'QR2 Lite Wheel-Side Quick Release',
    includedItems: [
      'CSL DD Wheel Base + Boost Kit 180 (8 Nm Peak Torque)',
      'CSL Elite McLaren GT3 V2 Wheel with OLED & Magnetic Shifter',
      'CSL All-Steel Pedals (Load Cell Brake Upgrade Ready)',
    ],
    pricePkr: 225000,
    imageUrl: '/src/assets/images/fanatec_gt3_wheel_1797519796503.jpg',
    imageAlt: 'Fanatec CSL DD 8 Nm McLaren GT3 V2 Direct Drive Sim Racing Bundle',
    gallery: [
      {
        url: '/src/assets/images/fanatec_gt3_wheel_1797519796503.jpg',
        alt: 'Fanatec McLaren GT3 V2 steering wheel with carbon faceplate and orange rocker shifters',
        label: 'McLaren GT3 Wheel',
      },
      {
        url: '/src/assets/images/fanatec_csl_dd_bundle_1797519794773.jpg',
        alt: 'Fanatec CSL DD direct drive wheelbase and complete kit hardware',
        label: 'CSL DD Kit',
      },
      {
        url: '/src/assets/images/fanatec_csl_pedals_1797519796434.jpg',
        alt: 'Fanatec CSL brushed steel 2-pedal sim racing set',
        label: 'CSL Pedals',
      },
      {
        url: '/src/assets/images/fanatec_dd_rear_ports_1797519798732.jpg',
        alt: 'Direct drive servo rear RJ12 pedal, shifter, handbrake, and USB-C I/O ports',
        label: 'Rear I/O',
      },
    ],
  },
  {
    id: 'fanatec-clubsport-dd-12nm',
    brand: 'Fanatec',
    name: 'Fanatec ClubSport DD Wheel Base (12 Nm)',
    subtitle: '12 Nm Constant Holding Torque · FullForce · QR2 Native',
    torqueLabel: '12.0 Nm Holding Torque',
    cargoBadge: 'Customs-Cleared · DDP Sea Cargo',
    available: false,
    availabilityLabel: 'Unavailable',
    softwareSuite: 'Fanatec Control Panel & FanaLab',
    quickRelease: 'Native Motorsport-Grade QR2',
    includedItems: [
      'ClubSport DD 12 Nm Constant Holding Torque Servo Base',
      'FullForce High-Frequency Telemetry Force Feedback Engine',
      'Native QR2 Quick Release & Passive CNC Aluminum Cooling',
    ],
    pricePkr: 295000,
    imageUrl: '/src/assets/images/fanatec_clubsport_dd_base_1797519796782.jpg',
    imageAlt: 'Fanatec ClubSport DD 12 Nm Direct Drive Wheel Base with QR2 shaft in CNC matte black aluminum',
    gallery: [
      {
        url: '/src/assets/images/fanatec_clubsport_dd_base_1797519796782.jpg',
        alt: 'Fanatec ClubSport DD 12 Nm Direct Drive wheelbase front angle with QR2 shaft',
        label: 'ClubSport DD Base',
      },
      {
        url: '/src/assets/images/fanatec_dd_rear_ports_1797519798732.jpg',
        alt: 'Fanatec ClubSport DD rear passive cooling fins and RJ12/USB-C ports',
        label: 'Rear Ports & Fins',
      },
      {
        url: '/src/assets/images/fanatec_gt3_wheel_1797519796503.jpg',
        alt: 'Compatible Fanatec McLaren GT3 V2 steering wheel pairing',
        label: 'GT3 Wheel Pairing',
      },
      {
        url: '/src/assets/images/fanatec_csl_pedals_1797519796434.jpg',
        alt: 'Compatible Fanatec all-steel sim racing pedal set pairing',
        label: 'Pedals Pairing',
      },
    ],
  },
];

export const SIM_GEAR_PRODUCTS: SimGearProduct[] = [
  ...MOZA_PRODUCTS,
  ...FANATEC_PRODUCTS,
];

export function findSimGearProduct(id: string): SimGearProduct | undefined {
  return SIM_GEAR_PRODUCTS.find((product) => product.id === id);
}

export const DEFAULT_BUILD_SELECTION: BuildSelection =
  STARTER_PRESETS[0].selection;

export type PcPartCategory =
  | 'cpu'
  | 'motherboard'
  | 'gpu'
  | 'ram'
  | 'ssd'
  | 'psu'
  | 'case_cooler';

export interface CatalogPcPart {
  id: string;
  category: PcPartCategory;
  categoryLabel: string;
  selectionKey: keyof BuildSelection;
  name: string;
  shortName: string;
  platformNote: string;
  specs: string;
  pricePkr: number;
  zeroMarkup?: boolean;
  imageUrl?: string;
  imageAlt: string;
  imageFit?: 'cover' | 'contain';
  imageBackdrop?: 'dark' | 'light';
}

const PART_IMAGES = {
  intelCoreBox: '/src/assets/images/cpu_intel_core_box_1797515245188.jpg',
  intelUltraBox: '/src/assets/images/cpu_intel_ultra_box_1797515245195.jpg',
  amdRyzenBox: '/src/assets/images/cpu_amd_ryzen_box_1797515245946.jpg',
  radeonRxCard: '/src/assets/images/gpu_radeon_rx_card_1797515247769.jpg',
  rtx5070TiCard: '/src/assets/images/gpu_rtx_5070ti_card_1797515248135.jpg',
  rtx5090Card: '/src/assets/images/gpu_rtx_5090_flagship_card_1797585647142.jpg',
  motherboard: '/src/assets/images/part_motherboard_studio_1797515247122.jpg',
  caseCooler: '/src/assets/images/hero_custom_gaming_pc_1797500140518.jpg',
  caseTier1: '/src/assets/images/build_tier1_corsair_4000d_1797585645531.jpg',
  caseTier2: '/src/assets/images/build_tier2_o11_mini_v2_1797585645841.jpg',
  caseTier3: '/src/assets/images/build_tier3_o11_vision_5080_1797585646481.jpg',
  caseTier4: '/src/assets/images/build_tier4_o11_evo_rgb_5090_1797585647600.jpg',
} as const;

const CASE_IMAGE_BY_ID: Record<string, string> = {
  'corsair-frame-4000d-rs': PART_IMAGES.caseTier1,
  'lian-li-lancool-205-mesh-c': PART_IMAGES.caseTier1,
  'lian-li-o11d-mini-v2-aio': PART_IMAGES.caseTier2,
  'corsair-3500x-aio': PART_IMAGES.caseTier2,
  'corsair-5000d-airflow-360': PART_IMAGES.caseTier3,
  'lian-li-o11-vision-compact-360': PART_IMAGES.caseTier3,
  'lian-li-o11d-evo-rgb-lcd': PART_IMAGES.caseTier4,
  'corsair-6500d-airflow-lcd': PART_IMAGES.caseTier4,
};

const PART_IMAGE_OVERRIDES: Partial<
  Record<string, { url: string; fit?: 'cover' | 'contain'; backdrop?: 'dark' | 'light' }>
> = {
  'i5-12600kf': {
    url: '/src/assets/images/regenerated_image_1797516061106.png',
    fit: 'contain',
    backdrop: 'light',
  },
  'i7-12700kf': {
    url: '/src/assets/images/regenerated_image_1797518261421.avif',
    fit: 'contain',
    backdrop: 'light',
  },
  'i7-13700kf': {
    url: '/src/assets/images/regenerated_image_1797518260264.avif',
    fit: 'contain',
    backdrop: 'light',
  },
  'i7-14700kf': {
    url: '/src/assets/images/regenerated_image_1797518259109.avif',
    fit: 'contain',
    backdrop: 'light',
  },
  'ultra-5-225f': {
    url: '/src/assets/images/regenerated_image_1797518014444.png',
    fit: 'contain',
    backdrop: 'light',
  },
  'ultra-5-245kf': {
    url: '/src/assets/images/regenerated_image_1797518016855.png',
    fit: 'contain',
    backdrop: 'light',
  },
  'ultra-9-285k': {
    url: '/src/assets/images/regenerated_image_1797518020414.png',
    fit: 'contain',
    backdrop: 'light',
  },
};

export const PC_PART_CATEGORIES: { id: PcPartCategory; label: string }[] = [
  { id: 'cpu', label: 'CPUs' },
  { id: 'motherboard', label: 'Motherboards' },
  { id: 'gpu', label: 'Graphics Cards' },
  { id: 'ram', label: 'RAM (0% Markup)' },
  { id: 'ssd', label: 'NVMe SSDs' },
  { id: 'psu', label: 'Power Supplies' },
  { id: 'case_cooler', label: 'Cases & Coolers' },
];

export const ALL_PC_PARTS: CatalogPcPart[] = [
  ...CPU_OPTIONS.map((cpu) => {
    const override = PART_IMAGE_OVERRIDES[cpu.id];
    const usesLightIntelBox = !override && cpu.brand === 'Intel';
    return {
      id: cpu.id,
      category: 'cpu' as const,
      categoryLabel: 'Processor (CPU)',
      selectionKey: 'cpuId' as const,
      name: cpu.name,
      shortName: cpu.shortName,
      platformNote: `${cpu.brand} · ${cpu.socket}`,
      specs: cpu.specs,
      pricePkr: cpu.pricePkr,
      imageUrl:
        override?.url ??
        (cpu.brand === 'AMD'
          ? PART_IMAGES.amdRyzenBox
          : cpu.socket === 'LGA1851'
          ? PART_IMAGES.intelUltraBox
          : PART_IMAGES.intelCoreBox),
      imageAlt: `${cpu.shortName} processor retail box`,
      imageFit: override?.fit ?? (usesLightIntelBox ? 'contain' : undefined),
      imageBackdrop: override?.backdrop ?? (usesLightIntelBox ? 'light' : undefined),
    };
  }),
  ...MOTHERBOARD_OPTIONS.map((mb) => ({
    id: mb.id,
    category: 'motherboard' as const,
    categoryLabel: 'Motherboard',
    selectionKey: 'motherboardId' as const,
    name: mb.name,
    shortName: mb.shortName,
    platformNote: `${mb.socket} · ${mb.supportedRamTypes.join('/')}`,
    specs: mb.specs,
    pricePkr: mb.pricePkr,
    imageUrl: PART_IMAGES.motherboard,
    imageAlt: `${mb.shortName} gaming motherboard`,
  })),
  ...GPU_OPTIONS.map((gpu) => ({
    id: gpu.id,
    category: 'gpu' as const,
    categoryLabel: 'Graphics Card (GPU)',
    selectionKey: 'gpuId' as const,
    name: gpu.name,
    shortName: gpu.shortName,
    platformNote: `${gpu.vram} · ${gpu.recommendedPsuWatts}W+ PSU`,
    specs: `${gpu.vram} · ${gpu.targetResolution} · Recommended PSU: ${gpu.recommendedPsuWatts}W+`,
    pricePkr: gpu.pricePkr,
    imageUrl:
      gpu.id === 'rtx-5090-32gb' || gpu.id === 'rtx-5080-16gb'
        ? PART_IMAGES.rtx5090Card
        : gpu.id.startsWith('rtx-')
        ? PART_IMAGES.rtx5070TiCard
        : PART_IMAGES.radeonRxCard,
    imageAlt: `${gpu.shortName} graphics card`,
  })),
  ...RAM_OPTIONS.map((ram) => ({
    id: ram.id,
    category: 'ram' as const,
    categoryLabel: 'Memory (RAM)',
    selectionKey: 'ramId' as const,
    name: ram.name,
    shortName: ram.shortName,
    platformNote: `${ram.ramType} · 0 PKR Markup`,
    specs: ram.specs,
    pricePkr: ram.pricePkr,
    zeroMarkup: true,
    imageAlt: `${ram.shortName} desktop memory kit`,
  })),
  ...SSD_OPTIONS.map((ssd) => ({
    id: ssd.id,
    category: 'ssd' as const,
    categoryLabel: 'NVMe SSD Storage',
    selectionKey: 'ssdId' as const,
    name: ssd.name,
    shortName: ssd.shortName,
    platformNote: 'PCIe Gen4 M.2',
    specs: ssd.specs,
    pricePkr: ssd.pricePkr,
    imageAlt: `${ssd.shortName} M.2 NVMe solid state drive`,
  })),
  ...PSU_OPTIONS.map((psu) => ({
    id: psu.id,
    category: 'psu' as const,
    categoryLabel: 'Power Supply (PSU)',
    selectionKey: 'psuId' as const,
    name: psu.name,
    shortName: psu.shortName,
    platformNote: `${psu.watts}W`,
    specs: psu.specs,
    pricePkr: psu.pricePkr,
    imageAlt: `${psu.shortName} power supply unit`,
  })),
  ...CASE_COOLER_OPTIONS.map((cc) => ({
    id: cc.id,
    category: 'case_cooler' as const,
    categoryLabel: 'Case & Cooler',
    selectionKey: 'caseCoolerId' as const,
    name: cc.name,
    shortName: cc.shortName,
    platformNote: 'Chassis + Thermal',
    specs: cc.specs,
    pricePkr: cc.pricePkr,
    imageUrl: CASE_IMAGE_BY_ID[cc.id] ?? PART_IMAGES.caseCooler,
    imageAlt: `${cc.shortName} PC chassis and cooling setup`,
  })),
];

export function findCatalogPcPart(
  category: PcPartCategory,
  partId: string
): CatalogPcPart | undefined {
  return ALL_PC_PARTS.find((part) => part.category === category && part.id === partId);
}

