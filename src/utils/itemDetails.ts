import {
  ALL_PC_PARTS,
  CASE_COOLER_OPTIONS,
  CatalogPcPart,
  CPU_OPTIONS,
  findCatalogPcPart,
  findSimGearProduct,
  GPU_OPTIONS,
  MOTHERBOARD_OPTIONS,
  PSU_OPTIONS,
  RAM_OPTIONS,
  SIM_GEAR_PRODUCTS,
  SimGearProduct,
  SSD_OPTIONS,
  STARTER_PRESETS,
  StarterPreset,
  STORE_CONFIG,
} from '../data/catalog';
import {
  formatPKR,
  getStarterPresetSellingPrice,
  resolveBuildParts,
  validateBuildCompatibility,
} from './configurator';
import { ItemDetailTarget } from './routes';

export interface SpecRow {
  label: string;
  value: string;
}

export interface DetailHighlight {
  title: string;
  description: string;
}

export interface LinkedCatalogItem {
  target: ItemDetailTarget;
  title: string;
  subtitle: string;
  meta: string;
  pricePkr: number;
  unavailable?: boolean;
  partVisual?: CatalogPcPart;
  imageUrl?: string;
  imageAlt?: string;
}

export interface PresetComponentRow {
  role: string;
  part: CatalogPcPart;
  target: ItemDetailTarget;
}

export interface ResolvedItemDetail {
  target: ItemDetailTarget;
  kind: 'part' | 'preset' | 'sim';
  available: boolean;
  kicker: string;
  title: string;
  shortTitle: string;
  leadDescription: string;
  extendedOverview: string;
  pricePkr: number;
  priceLabel: string;
  pricingNote: string;
  availabilityNote: string;
  quickMetrics: SpecRow[];
  highlights: DetailHighlight[];
  specifications: SpecRow[];
  whatsIncluded: string[];
  compatibilityHeading: string;
  compatibilitySummary: string;
  compatibleItems: LinkedCatalogItem[];
  relatedHeading: string;
  relatedItems: LinkedCatalogItem[];
  fulfillmentPoints: DetailHighlight[];
  part?: CatalogPcPart;
  preset?: StarterPreset;
  presetBreakdown?: PresetComponentRow[];
  presetCompatible?: boolean;
  simGear?: SimGearProduct;
}

const STANDARD_FULFILLMENT_POINTS: DetailHighlight[] = [
  {
    title: 'Direct Saddar & Islamabad Sourcing',
    description:
      'Procured directly through wholesale distributors in Saddar Rawalpindi and Blue Area / G-11 Islamabad with zero showroom markups.',
  },
  {
    title: 'Official Local Warranty Coverage',
    description:
      'Every component includes official distributor serial-tracked local warranty support handled right in Islamabad and Rawalpindi.',
  },
  {
    title: 'Pre-Delivery Inspection & Thermal QC',
    description:
      'Individual parts ship factory-sealed; complete builds receive free assembly, clean cable routing, BIOS/XMP tuning, Windows setup, and a full thermal stress test.',
  },
  {
    title: 'Direct WhatsApp Ordering',
    description:
      'Order directly on WhatsApp (+92 328 5723489) with your itemized wholesale PKR quote for Islamabad & Rawalpindi delivery or scheduled pickup.',
  },
];

function partToLinkedItem(part: CatalogPcPart): LinkedCatalogItem {
  return {
    target: { kind: 'part', category: part.category, id: part.id },
    title: part.shortName,
    subtitle: part.specs,
    meta: part.platformNote,
    pricePkr: part.pricePkr,
    partVisual: part,
  };
}

function presetToLinkedItem(preset: StarterPreset): LinkedCatalogItem {
  return {
    target: { kind: 'preset', id: preset.id },
    title: preset.name,
    subtitle: preset.summary,
    meta: `${preset.tierLabel} · ${preset.bestFor}`,
    pricePkr: getStarterPresetSellingPrice(preset),
    imageUrl: preset.imageUrl,
    imageAlt: preset.imageAlt,
  };
}

function simGearToLinkedItem(product: SimGearProduct): LinkedCatalogItem {
  return {
    target: { kind: 'sim', id: product.id },
    title: product.name,
    subtitle: product.subtitle,
    meta: `${product.brand} · ${product.torqueLabel}${product.available ? '' : ' · Unavailable'}`,
    pricePkr: product.pricePkr,
    unavailable: !product.available,
    imageUrl: product.imageUrl,
    imageAlt: product.imageAlt,
  };
}

function buildPartDetail(part: CatalogPcPart): ResolvedItemDetail {
  const sameCategoryRelated = ALL_PC_PARTS.filter(
    (item) => item.category === part.category && item.id !== part.id
  )
    .slice(0, 3)
    .map(partToLinkedItem);

  if (part.category === 'cpu') {
    const cpu = CPU_OPTIONS.find((item) => item.id === part.id)!;
    const isX3D = cpu.id.includes('x3d');
    const isUltra = cpu.socket === 'LGA1851';
    const isUnlockedK = cpu.id.includes('k');
    const compatBoards = MOTHERBOARD_OPTIONS.filter((mb) => mb.socket === cpu.socket)
      .map((mb) => findCatalogPcPart('motherboard', mb.id))
      .filter((item): item is CatalogPcPart => Boolean(item))
      .map(partToLinkedItem);

    const compatRam = RAM_OPTIONS.filter((ram) =>
      cpu.supportedRamTypes.includes(ram.ramType)
    )
      .map((ram) => findCatalogPcPart('ram', ram.id))
      .filter((item): item is CatalogPcPart => Boolean(item))
      .map(partToLinkedItem);

    const specTokens = cpu.specs.split('·').map((s) => s.trim());

    return {
      target: { kind: 'part', category: 'cpu', id: part.id },
      kind: 'part',
      available: true,
      kicker: `${cpu.seriesGroup}`,
      title: cpu.name,
      shortTitle: cpu.shortName,
      leadDescription: isX3D
        ? 'Engineered with stacked 96MB 3D V-Cache for class-leading 1% low frame rates in competitive esports, sim racing, and CPU-heavy AAA games.'
        : isUltra
        ? 'Next-generation Intel Core Ultra desktop architecture built on the LGA1851 DDR5 platform for high efficiency, PCIe 5.0 readiness, and strong multi-threaded workloads.'
        : `${cpu.brand} desktop processor sourced directly from Islamabad & Rawalpindi wholesale channels for balanced gaming frame pacing and everyday creator productivity.`,
      extendedOverview: isX3D
        ? `The ${cpu.shortName} is purpose-built for gamers who demand ultra-smooth frame delivery without stutters. Its expanded L3 cache dramatically lowers memory latency in titles like Assetto Corsa Competizione, iRacing, Valorant, CS2, and open-world AAA releases. Pair it with a dedicated ${cpu.socket} motherboard and high-speed ${cpu.supportedRamTypes.join('/')} memory for maximum sustained boost clocks.`
        : `Designed around the ${cpu.socket} platform, the ${cpu.shortName} delivers responsive single-core boost speeds alongside multi-core headroom for background streaming, compilation, and video editing. Every unit sold through BudgetPK PCs carries official local distributor warranty and can be installed free of charge when ordered as part of a custom build.`,
      pricePkr: part.pricePkr,
      priceLabel: 'Direct Wholesale Price',
      pricingNote: 'Sourced directly from Saddar & Islamabad wholesale — no retail showroom markup.',
      availabilityNote: 'Available for January Pre-Order · Sealed Box + Local Warranty',
      quickMetrics: [
        { label: 'Socket', value: cpu.socket },
        { label: 'Memory Support', value: cpu.supportedRamTypes.join(' / ') },
        { label: 'Core Config', value: specTokens[0] || cpu.specs },
        { label: 'Boost / Cache', value: specTokens[1] || cpu.brand },
      ],
      highlights: [
        {
          title: isX3D ? '96MB 3D V-Cache Advantage' : `${cpu.socket} Platform Ready`,
          description: isX3D
            ? 'Massive on-die L3 cache keeps critical game physics and AI data right beside the cores for elite 1% low FPS.'
            : `Drop-in compatibility with our curated ${cpu.socket} motherboards and ${cpu.supportedRamTypes.join(' or ')} memory kits.`,
        },
        {
          title: isUnlockedK ? 'High Sustained Boost Headroom' : 'Efficient Thermal Profile',
          description: isUnlockedK
            ? 'Pair with a quality tower air cooler or 240mm AIO liquid cooler to maintain peak all-core turbo clocks under heavy loads.'
            : 'Runs cool and quiet inside an airflow mesh chassis, making it ideal for Islamabad summers without excessive fan noise.',
        },
        {
          title: 'Free Installation in Custom Builds',
          description:
            'Click "Use in Builder" to pair this CPU with a compatible board, GPU, and 0%-markup RAM—assembly and thermal stress testing are included free.',
        },
      ],
      specifications: [
        { label: 'Processor Model', value: cpu.shortName },
        { label: 'Manufacturer', value: cpu.brand },
        { label: 'Series / Platform', value: cpu.seriesGroup },
        { label: 'CPU Socket', value: cpu.socket },
        { label: 'Architecture & Core Spec', value: cpu.specs },
        { label: 'Supported RAM Generation', value: cpu.supportedRamTypes.join(' / ') },
        { label: 'Recommended Cooling', value: isUnlockedK || isX3D ? 'Tower Air Cooler or 240mm AIO' : 'Tower Air Cooler (Included in Mesh Case Combo)' },
        { label: 'Condition & Warranty', value: 'Brand-New Sealed · Official Local Distributor Warranty' },
      ],
      whatsIncluded: [
        `${cpu.shortName} Desktop Processor`,
        'Official Local Distributor Warranty Card / Serial Registration',
        'Optional Free Installation & Thermal Paste Application with Custom PC Build',
      ],
      compatibilityHeading: `Compatible ${cpu.socket} Motherboards & Memory`,
      compatibilitySummary: `Every component below has been pre-checked to match the ${cpu.shortName}'s ${cpu.socket} socket and ${cpu.supportedRamTypes.join('/')} memory controller.`,
      compatibleItems: [...compatBoards, ...compatRam].slice(0, 6),
      relatedHeading: 'Other Processors in Stock',
      relatedItems: sameCategoryRelated,
      fulfillmentPoints: STANDARD_FULFILLMENT_POINTS,
      part,
    };
  }

  if (part.category === 'motherboard') {
    const mb = MOTHERBOARD_OPTIONS.find((item) => item.id === part.id)!;
    const compatCpus = CPU_OPTIONS.filter((cpu) => cpu.socket === mb.socket)
      .slice(0, 4)
      .map((cpu) => findCatalogPcPart('cpu', cpu.id))
      .filter((item): item is CatalogPcPart => Boolean(item))
      .map(partToLinkedItem);
    const compatRam = RAM_OPTIONS.filter((ram) =>
      mb.supportedRamTypes.includes(ram.ramType)
    )
      .map((ram) => findCatalogPcPart('ram', ram.id))
      .filter((item): item is CatalogPcPart => Boolean(item))
      .map(partToLinkedItem);
    const isWifi = mb.name.toLowerCase().includes('wi-fi');
    const isAtx = mb.specs.toLowerCase().includes('full atx');

    return {
      target: { kind: 'part', category: 'motherboard', id: part.id },
      kind: 'part',
      available: true,
      kicker: `Motherboard · ${mb.socket} Platform`,
      title: mb.name,
      shortTitle: mb.shortName,
      leadDescription: `${isAtx ? 'Full-size ATX' : 'Compact Micro-ATX'} ${mb.socket} motherboard engineered for clean power delivery, fast NVMe storage, and stable ${mb.supportedRamTypes.join(' / ')} memory speeds.`,
      extendedOverview: `The ${mb.shortName} serves as a dependable backbone for ${mb.socket} builds in Islamabad & Rawalpindi. ${
        isWifi
          ? 'With integrated high-speed Wi-Fi and Bluetooth onboard, you get low-latency wireless connectivity straight out of the box without occupying an expansion slot.'
          : 'Its streamlined layout focuses budget where it matters most—reliable VRM cooling, high-speed M.2 NVMe support, and straightforward BIOS XMP/EXPO tuning.'
      } When ordered in a custom rig, our technicians update the BIOS to the latest stable microcode and validate memory stability before handover.`,
      pricePkr: part.pricePkr,
      priceLabel: 'Direct Market Cost',
      pricingNote: '0 PKR store markup on motherboards — exact direct wholesale pricing.',
      availabilityNote: 'Available for January Pre-Order · Sealed Retail Box',
      quickMetrics: [
        { label: 'Socket', value: mb.socket },
        { label: 'Form Factor', value: isAtx ? 'Full ATX' : 'Micro-ATX' },
        { label: 'Memory Type', value: mb.supportedRamTypes.join(' / ') },
        { label: 'Wireless', value: isWifi ? 'Built-in Wi-Fi' : 'Gigabit Ethernet' },
      ],
      highlights: [
        {
          title: 'BIOS Updated Before Handover',
          description:
            'Every motherboard installed in a BudgetPK build receives the latest stable BIOS and memory profile tuning prior to stress testing.',
        },
        {
          title: 'Gen4 NVMe & High-Speed Expansion',
          description:
            'Built for full-speed M.2 NVMe boot drives and modern PCIe x16 graphics cards without bottlenecking bandwidth.',
        },
        {
          title: 'Zero Markup Pricing',
          description:
            'Sold at direct Saddar & Islamabad wholesale market cost so more of your budget goes toward GPU and CPU performance.',
        },
      ],
      specifications: [
        { label: 'Motherboard Model', value: mb.shortName },
        { label: 'Supported Socket', value: mb.socket },
        { label: 'Form Factor', value: isAtx ? 'ATX' : 'Micro-ATX' },
        { label: 'Memory Compatibility', value: mb.supportedRamTypes.join(' / ') },
        { label: 'Key Features', value: mb.specs },
        { label: 'Storage Support', value: 'M.2 NVMe PCIe Gen4 + SATA Ports' },
        { label: 'Warranty', value: 'Official Local Distributor Warranty' },
      ],
      whatsIncluded: [
        `${mb.shortName} Motherboard (Retail Box)`,
        'SATA Cables, M.2 Standoffs / Screws & I/O Shield',
        isWifi ? 'External Wi-Fi Antenna Kit' : 'Driver & Quick-Start Documentation',
      ],
      compatibilityHeading: `Compatible ${mb.socket} CPUs & RAM`,
      compatibilitySummary: `Pair this ${mb.socket} board with any of the verified processors and memory kits below.`,
      compatibleItems: [...compatCpus, ...compatRam].slice(0, 6),
      relatedHeading: 'Other Motherboards',
      relatedItems: sameCategoryRelated,
      fulfillmentPoints: STANDARD_FULFILLMENT_POINTS,
      part,
    };
  }

  if (part.category === 'gpu') {
    const gpu = GPU_OPTIONS.find((item) => item.id === part.id)!;
    const isNvidia = gpu.id.startsWith('rtx-');
    const compatPsus = PSU_OPTIONS.filter((psu) => psu.watts >= gpu.recommendedPsuWatts)
      .map((psu) => findCatalogPcPart('psu', psu.id))
      .filter((item): item is CatalogPcPart => Boolean(item))
      .map(partToLinkedItem);
    const matchingPresets = STARTER_PRESETS.filter(
      (preset) => preset.selection.gpuId === gpu.id
    ).map(presetToLinkedItem);

    return {
      target: { kind: 'part', category: 'gpu', id: part.id },
      kind: 'part',
      available: true,
      kicker: `Graphics Card · ${isNvidia ? 'NVIDIA GeForce RTX' : 'AMD Radeon RX'}`,
      title: gpu.name,
      shortTitle: gpu.shortName,
      leadDescription: `Dedicated ${gpu.vram} graphics card tailored for ${gpu.targetResolution} gaming, smooth high-refresh esports, and hardware-accelerated creative work.`,
      extendedOverview: `The ${gpu.shortName} brings ${gpu.vram} of high-bandwidth video memory to handle modern textures, ray-traced lighting, and crisp upscaling at ${gpu.targetResolution}. ${
        isNvidia
          ? 'With NVIDIA DLSS Frame Generation, Reflex low-latency pipelines, and NVENC encoding, it excels at 4K/1440p Ultra gaming, triple-screen sim racing, and DaVinci Resolve or Blender rendering.'
          : 'With AMD FSR upscaling, generous memory bandwidth, and crisp rasterization performance per Rupee, it delivers outstanding PKR-per-FPS value for Islamabad and Rawalpindi PC builders.'
      } We pair every GPU with properly rated power delivery and run a 3D load thermal verification before delivery.`,
      pricePkr: part.pricePkr,
      priceLabel: 'Direct Wholesale Price',
      pricingNote: 'Sourced directly from wholesale partners with official local warranty.',
      availabilityNote: 'Available for January Pre-Order · Brand-New Retail Box',
      quickMetrics: [
        { label: 'Video Memory', value: gpu.vram },
        { label: 'Target Tier', value: gpu.targetResolution },
        { label: 'Recommended PSU', value: `${gpu.recommendedPsuWatts}W+` },
        { label: 'Interface', value: 'PCIe x16' },
      ],
      highlights: [
        {
          title: `Built for ${gpu.targetResolution}`,
          description: `Tuned to deliver consistent frame times and crisp visual detail across modern AAA and competitive esports titles.`,
        },
        {
          title: `${gpu.recommendedPsuWatts}W+ Power Headroom Guidance`,
          description: `Our configurator automatically verifies your PSU wattage against the ${gpu.recommendedPsuWatts}W recommendation to prevent transient shutdowns.`,
        },
        {
          title: 'Multi-Fan Cooling & Burn-In Tested',
          description:
            'Custom builds featuring this GPU undergo sustained GPU thermal and fan-curve checks before handover in Islamabad & Rawalpindi.',
        },
      ],
      specifications: [
        { label: 'Graphics Card', value: gpu.name },
        { label: 'Architecture Family', value: isNvidia ? 'NVIDIA GeForce RTX 50 Series' : 'AMD Radeon RX Series' },
        { label: 'Memory Capacity & Type', value: gpu.vram },
        { label: 'Target Resolution', value: gpu.targetResolution },
        { label: 'Recommended Power Supply', value: `${gpu.recommendedPsuWatts}W or higher` },
        { label: 'Display Outputs', value: 'DisplayPort & HDMI (Multi-Monitor / High Refresh Ready)' },
        { label: 'Warranty', value: 'Official Local Distributor Warranty' },
      ],
      whatsIncluded: [
        `${gpu.name} Graphics Card (Factory Sealed Retail Box)`,
        'Official Local Distributor Warranty Registration',
        'Free Driver Installation & Thermal Stress Test when ordered in a Custom Build',
      ],
      compatibilityHeading: 'Recommended Power Supplies & Builds',
      compatibilitySummary: `These power supplies comfortably exceed the ${gpu.recommendedPsuWatts}W minimum requirement for the ${gpu.shortName}.`,
      compatibleItems: [...compatPsus, ...matchingPresets].slice(0, 6),
      relatedHeading: 'Compare Other Graphics Cards',
      relatedItems: sameCategoryRelated,
      fulfillmentPoints: STANDARD_FULFILLMENT_POINTS,
      part,
    };
  }

  if (part.category === 'ram') {
    const ram = RAM_OPTIONS.find((item) => item.id === part.id)!;
    const compatBoards = MOTHERBOARD_OPTIONS.filter((mb) =>
      mb.supportedRamTypes.includes(ram.ramType)
    )
      .slice(0, 4)
      .map((mb) => findCatalogPcPart('motherboard', mb.id))
      .filter((item): item is CatalogPcPart => Boolean(item))
      .map(partToLinkedItem);

    return {
      target: { kind: 'part', category: 'ram', id: part.id },
      kind: 'part',
      available: true,
      kicker: `Memory (RAM) · ${ram.ramType} · 0% Markup`,
      title: ram.name,
      shortTitle: ram.shortName,
      leadDescription: `Sold at exact live Pakistan market cost with 0 PKR store markup. High-speed ${ram.ramType} desktop memory verified for stable XMP / EXPO operation.`,
      extendedOverview: `Memory pricing fluctuates weekly in Pakistan—so instead of padding margins, BudgetPK PCs sells the ${ram.name} at exact live wholesale cost (0% markup). ${
        ram.ramType === 'DDR5'
          ? 'Running at 6000MHz, this DDR5 kit hits the sweet spot for AMD AM5 Ryzen 7000/9000 and Intel LGA1700/LGA1851 platforms, maximizing 1% low frame rates and workstation responsiveness.'
          : 'Running at 3200MHz in dual-channel configuration, this DDR4 kit delivers reliable, low-latency gaming performance for value-focused AM4 and LGA1700 rigs.'
      }`,
      pricePkr: part.pricePkr,
      priceLabel: '0% Markup · Live Market Cost',
      pricingNote: '0 PKR profit added — passed directly from Saddar & ISB wholesale to you.',
      availabilityNote: 'In Stock for January Pre-Orders · Lifetime / Local Distributor Warranty',
      quickMetrics: [
        { label: 'Generation', value: ram.ramType },
        { label: 'Markup', value: '0 PKR (At Cost)' },
        { label: 'Profile Support', value: ram.ramType === 'DDR5' ? 'AMD EXPO / Intel XMP' : 'Intel XMP 2.0 / DOCP' },
        { label: 'Kit Spec', value: ram.specs.split('·')[0]?.trim() || ram.specs },
      ],
      highlights: [
        {
          title: '0% Markup Transparency',
          description:
            'We charge Rs. 0 margin on RAM so every Rupee goes straight into faster frame rates and storage capacity.',
        },
        {
          title: 'XMP / EXPO Tuned Out of the Box',
          description:
            'In every custom build, we enable the rated memory profile in BIOS and verify stability before handover.',
        },
        {
          title: 'Verified Platform Pairing',
          description:
            'Matched specifically to our supported DDR4 or DDR5 motherboards to eliminate boot-training headaches.',
        },
      ],
      specifications: [
        { label: 'Memory Kit', value: ram.name },
        { label: 'Memory Type', value: ram.ramType },
        { label: 'Configuration & Timing', value: ram.specs },
        { label: 'Pricing Policy', value: '0% Markup — Exact Live Pakistan Market Cost' },
        { label: 'Warranty', value: 'Official Local Distributor Warranty' },
      ],
      whatsIncluded: [
        `${ram.name} Desktop Memory Module(s)`,
        'Factory Anti-Static Retail Blister Packaging',
        'BIOS XMP/EXPO Configuration & Stability Check (with Custom Builds)',
      ],
      compatibilityHeading: `Compatible ${ram.ramType} Motherboards`,
      compatibilitySummary: `These motherboards natively support ${ram.ramType} memory modules.`,
      compatibleItems: compatBoards,
      relatedHeading: 'Other Memory Kits (0% Markup)',
      relatedItems: sameCategoryRelated,
      fulfillmentPoints: STANDARD_FULFILLMENT_POINTS,
      part,
    };
  }

  if (part.category === 'ssd') {
    const ssd = SSD_OPTIONS.find((item) => item.id === part.id)!;
    const is2Tb = ssd.id.includes('2tb');
    const compatBoards = MOTHERBOARD_OPTIONS.slice(0, 4)
      .map((mb) => findCatalogPcPart('motherboard', mb.id))
      .filter((item): item is CatalogPcPart => Boolean(item))
      .map(partToLinkedItem);

    return {
      target: { kind: 'part', category: 'ssd', id: part.id },
      kind: 'part',
      available: true,
      kicker: 'NVMe SSD Storage · PCIe 4.0 M.2',
      title: ssd.name,
      shortTitle: ssd.shortName,
      leadDescription: `High-speed PCIe Gen4 M.2 2280 NVMe drive for rapid Windows boot times, near-instant game level loads, and responsive creative scratch disks.`,
      extendedOverview: `Built on the PCIe 4.0 x4 NVMe interface, the ${ssd.shortName} eliminates loading-screen bottlenecks in open-world AAA games and large sim racing track packs. ${
        is2Tb
          ? 'With 2TB of fast flash storage, you can keep 15–20 modern AAA titles, Assetto Corsa mod libraries, and 4K video editing projects installed simultaneously without constantly juggling drives.'
          : 'With 1TB of Gen4 NVMe speed, you have ample room for Windows, essential creative apps, and your core competitive and AAA game rotation.'
      }`,
      pricePkr: part.pricePkr,
      priceLabel: 'Direct Market Cost',
      pricingNote: '0 PKR markup on NVMe storage — wholesale market cost.',
      availabilityNote: 'Available for January Pre-Order · Sealed Retail Box',
      quickMetrics: [
        { label: 'Capacity', value: is2Tb ? '2TB' : '1TB' },
        { label: 'Interface', value: 'PCIe Gen4 x4 NVMe' },
        { label: 'Form Factor', value: 'M.2 2280' },
        { label: 'Markup', value: '0 PKR (At Cost)' },
      ],
      highlights: [
        {
          title: 'Instant Boot & Asset Streaming',
          description:
            'Dramatically reduces Windows boot times, DirectStorage asset loading, and map transitions in modern games.',
        },
        {
          title: 'Universal M.2 2280 Fit',
          description:
            'Compatible with every AM4, AM5, LGA1700, and LGA1851 motherboard in our catalog.',
        },
        {
          title: 'Pre-Installed OS Ready',
          description:
            'Ordered inside a custom build? We partition, install Windows, drivers, and chipset updates free of charge.',
        },
      ],
      specifications: [
        { label: 'Drive Model', value: ssd.shortName },
        { label: 'Storage Capacity', value: is2Tb ? '2TB (2000GB)' : '1TB (1000GB)' },
        { label: 'Bus Interface', value: 'PCIe 4.0 x4 NVMe' },
        { label: 'Form Factor', value: 'M.2 2280 (Single-Sided)' },
        { label: 'Primary Use Case', value: ssd.specs },
        { label: 'Warranty', value: 'Official Local Distributor Warranty' },
      ],
      whatsIncluded: [
        `${ssd.shortName} M.2 2280 Drive`,
        'Official Local Warranty Coverage',
        'Free Windows & Driver Setup when paired with a Custom PC Build',
      ],
      compatibilityHeading: 'Compatible Motherboards',
      compatibilitySummary:
        'Fits standard M.2 2280 slots on all modern BudgetPK PCs motherboards.',
      compatibleItems: compatBoards,
      relatedHeading: 'Other Storage Capacities',
      relatedItems: sameCategoryRelated,
      fulfillmentPoints: STANDARD_FULFILLMENT_POINTS,
      part,
    };
  }

  if (part.category === 'psu') {
    const psu = PSU_OPTIONS.find((item) => item.id === part.id)!;
    const isPlatinum = psu.id.includes('platinum');
    const isGold = psu.id.includes('gold');
    const isHighEfficiency = isGold || isPlatinum;
    const certLabel = isPlatinum ? '80+ Platinum' : isGold ? '80+ Gold' : '80+ Bronze';
    const fullCertLabel = isPlatinum
      ? '80 PLUS Platinum'
      : isGold
      ? '80 PLUS Gold'
      : '80 PLUS Bronze';
    const compatGpus = GPU_OPTIONS.filter((gpu) => gpu.recommendedPsuWatts <= psu.watts)
      .map((gpu) => findCatalogPcPart('gpu', gpu.id))
      .filter((item): item is CatalogPcPart => Boolean(item))
      .map(partToLinkedItem);

    return {
      target: { kind: 'part', category: 'psu', id: part.id },
      kind: 'part',
      available: true,
      kicker: `Power Supply · ${psu.watts}W · ${isHighEfficiency ? `${certLabel} ATX 3.1` : certLabel}`,
      title: psu.name,
      shortTitle: psu.shortName,
      leadDescription: `Reliable ${psu.watts}W continuous power supply engineered with full electrical protections for stable voltage delivery in Pakistan's power conditions.`,
      extendedOverview: `Never cut corners on the power supply—especially with voltage fluctuations and high-transient modern graphics cards. The ${psu.shortName} delivers clean, regulated ${psu.watts}W continuous output with Active PFC and comprehensive OVP/OCP/SCP protections. ${
        isHighEfficiency
          ? 'Built to the latest ATX 3.1 specification with native PCIe 5.1 12V-2x6 power delivery and full modular cabling, it handles flagship RTX 50-series and RX 9070 XT power spikes effortlessly while keeping cable routing razor clean.'
          : 'With 80+ Bronze efficiency and dependable DC-DC voltage regulation, it is the smart, safe choice for 1080p and 1440p midrange gaming rigs.'
      }`,
      pricePkr: part.pricePkr,
      priceLabel: 'Direct Market Cost',
      pricingNote: '0 PKR markup on PSUs — exact wholesale market pricing.',
      availabilityNote: 'In Stock · Sealed Box + Local Warranty',
      quickMetrics: [
        { label: 'Continuous Power', value: `${psu.watts}W` },
        { label: 'Efficiency Rating', value: certLabel },
        { label: 'Standard', value: isHighEfficiency ? 'ATX 3.1 / PCIe 5.1' : 'ATX / Active PFC' },
        { label: 'Cabling', value: isHighEfficiency ? 'Full Modular' : 'Sleeved Black Cables' },
      ],
      highlights: [
        {
          title: 'Clean Power for Local Grids',
          description:
            'Active PFC and full over-voltage / under-voltage protections safeguard your CPU, motherboard, and GPU.',
        },
        {
          title: isHighEfficiency ? 'Native 12V-2x6 PCIe 5.1 Ready' : 'Dependable 12V Rail Stability',
          description: isHighEfficiency
            ? 'Direct single-cable power for modern high-wattage graphics cards without messy adapters.'
            : 'Comfortably powers modern 1080p and 1440p graphics cards up to 600W–650W system requirements.',
        },
        {
          title: 'Clean Cable Management Included',
          description:
            'Every custom PC build we assemble features tidy rear-chamber routing and zip-tied power looms.',
        },
      ],
      specifications: [
        { label: 'PSU Model', value: psu.shortName },
        { label: 'Rated Output', value: `${psu.watts}W Continuous` },
        { label: 'Certification', value: fullCertLabel },
        { label: 'Features', value: psu.specs },
        { label: 'Protection Suite', value: 'OVP / UVP / OCP / OPP / SCP / OTP' },
        { label: 'Warranty', value: 'Official Local Distributor Warranty' },
      ],
      whatsIncluded: [
        `${psu.shortName} Power Supply Unit`,
        isHighEfficiency ? 'Full Modular Cable Kit + Native 12V-2x6 Cable + Power Cord' : 'Attached Sleeved Cable Harness + AC Power Cord',
        'Mounting Screws & Official Warranty Card',
      ],
      compatibilityHeading: `Graphics Cards Powered by ${psu.watts}W`,
      compatibilitySummary: `Every GPU below falls within the safe operating headroom of this ${psu.watts}W power supply.`,
      compatibleItems: compatGpus,
      relatedHeading: 'Other Power Supplies',
      relatedItems: sameCategoryRelated,
      fulfillmentPoints: STANDARD_FULFILLMENT_POINTS,
      part,
    };
  }

  // Case & Cooler
  const cc = CASE_COOLER_OPTIONS.find((item) => item.id === part.id)!;
  const isLcdAio = cc.id.includes('lcd');
  const is360Aio = cc.id.includes('360') || isLcdAio;
  const isAio = cc.id.includes('aio') || is360Aio;
  const isGlass =
    cc.id.includes('o11') ||
    cc.id.includes('3500x') ||
    cc.id.includes('glass');
  const coolingLabel = isLcdAio
    ? '360mm LCD AIO Liquid'
    : is360Aio
    ? '360mm AIO Liquid'
    : isAio
    ? '240mm / 360mm AIO Liquid'
    : 'Tower Air Cooler';

  const featuredPresets = STARTER_PRESETS.filter(
    (preset) =>
      preset.selection.caseCoolerId === cc.id ||
      preset.caseOptions.some((option) => option.caseCoolerId === cc.id)
  ).map(presetToLinkedItem);

  const fallbackBoards = MOTHERBOARD_OPTIONS.slice(0, 4)
    .map((mb) => findCatalogPcPart('motherboard', mb.id))
    .filter((item): item is CatalogPcPart => Boolean(item))
    .map(partToLinkedItem);

  const compatiblePairings =
    featuredPresets.length > 0 ? featuredPresets : fallbackBoards;

  return {
    target: { kind: 'part', category: 'case_cooler', id: part.id },
    kind: 'part',
    available: true,
    kicker: `Chassis & Thermal Combo · ${coolingLabel}`,
    title: cc.name,
    shortTitle: cc.shortName,
    leadDescription: isGlass
      ? `Panoramic tempered glass chassis paired with a ${coolingLabel.toLowerCase()} cooler for flagship showcase aesthetics and whisper-quiet thermals.`
      : `High-airflow mesh chassis paired with a ${coolingLabel.toLowerCase()}—built to keep CPU and GPU temperatures low even during Islamabad summers.`,
    extendedOverview: isAio
      ? `Designed for high-TDP processors like the Ryzen 7 7800X3D, Ryzen 7 9800X3D, Ryzen 9 9950X3D, and Intel Core i7/i9 & Core Ultra series, the ${cc.shortName} hides PSU cables cleanly in the rear chamber while delivering generous radiator and full-length RTX 50-series GPU airflow.`
      : `Airflow comes first. The ${cc.shortName} pulls unobstructed intake air straight across the motherboard and graphics card, while the upgraded tower air cooler dramatically lowers CPU load temperatures and fan acoustics compared to stock coolers.`,
    pricePkr: part.pricePkr,
    priceLabel: 'Direct Wholesale Combo',
    pricingNote: 'Includes both chassis and upgraded CPU cooler—plus free assembly in full builds.',
    availabilityNote: 'In Stock · Sealed Retail Packaging',
    quickMetrics: [
      { label: 'Cooling Type', value: coolingLabel },
      { label: 'Chassis Style', value: isGlass ? 'Panoramic Dual-Chamber Glass' : 'High-Airflow Mesh' },
      { label: 'Board Fit', value: 'ATX & Micro-ATX' },
      { label: 'GPU Clearance', value: is360Aio ? 'Up to RTX 5090 (400mm+)' : 'Up to Triple-Fan RTX 5070 Ti' },
    ],
    highlights: [
      {
        title: 'Tuned for Islamabad Ambient Temps',
        description:
          'Balanced positive-pressure intake and exhaust keep GPU hotspots and VRM temperatures well within safe margins.',
      },
      {
        title: 'Clean Rear-Chamber Routing',
        description:
          'Generous cable channels and dust filters keep your build clean, maintainable, and visually crisp.',
      },
      {
        title: 'Full GPU Clearance',
        description:
          'Accommodates modern triple-fan graphics cards up to RTX 5080 and RTX 5090 lengths with room to spare.',
      },
    ],
    specifications: [
      { label: 'Bundle Name', value: cc.name },
      { label: 'Thermal Solution', value: coolingLabel },
      { label: 'Chassis Design', value: cc.specs },
      { label: 'Motherboard Support', value: 'ATX / Micro-ATX / Mini-ITX' },
      { label: 'Dust Filtration', value: 'Magnetic Top & Bottom Removable Filters' },
    ],
    whatsIncluded: [
      isGlass ? 'Panoramic Tempered Glass PC Case with Pre-Installed Fans' : 'High-Airflow Mesh PC Case with Pre-Installed Fans',
      isAio ? `${coolingLabel} CPU Cooler with AM4/AM5/LGA1700/LGA1851 Brackets` : 'Tower Air CPU Cooler with Multi-Socket Mounting Kit',
      'Free Custom Fan Curve & Thermal Stress Testing with Complete Builds',
    ],
    compatibilityHeading:
      featuredPresets.length > 0
        ? 'Starter Builds Featuring This Chassis & Cooler'
        : 'Compatible ATX & Micro-ATX Motherboards',
    compatibilitySummary:
      featuredPresets.length > 0
        ? 'See complete pre-configured systems built inside this exact chassis & cooling combo.'
        : 'Fits standard ATX and Micro-ATX boards across AM4, AM5, LGA1700, and LGA1851.',
    compatibleItems: compatiblePairings,
    relatedHeading: 'Alternative Chassis & Cooling',
    relatedItems: sameCategoryRelated,
    fulfillmentPoints: STANDARD_FULFILLMENT_POINTS,
    part,
  };
}

function buildPresetDetail(preset: StarterPreset): ResolvedItemDetail {
  const resolved = resolveBuildParts(preset.selection);
  const totalPkr = getStarterPresetSellingPrice(preset);
  const issues = validateBuildCompatibility(preset.selection);

  const componentPairs: { role: string; category: CatalogPcPart['category']; id: string }[] = [
    { role: 'Processor (CPU)', category: 'cpu', id: resolved.cpu.id },
    { role: 'Motherboard', category: 'motherboard', id: resolved.motherboard.id },
    { role: 'Graphics Card (GPU)', category: 'gpu', id: resolved.gpu.id },
    { role: 'Memory (0% Markup)', category: 'ram', id: resolved.ram.id },
    { role: 'NVMe SSD Storage', category: 'ssd', id: resolved.ssd.id },
    { role: 'Power Supply (PSU)', category: 'psu', id: resolved.psu.id },
    { role: 'Case & Cooler', category: 'case_cooler', id: resolved.caseCooler.id },
  ];

  const presetBreakdown: PresetComponentRow[] = componentPairs
    .map((entry): PresetComponentRow | null => {
      const part = findCatalogPcPart(entry.category, entry.id);
      if (!part) return null;
      return {
        role: entry.role,
        part,
        target: { kind: 'part', category: entry.category, id: entry.id },
      };
    })
    .filter((row): row is PresetComponentRow => row !== null);

  const otherPresets = STARTER_PRESETS.filter((p) => p.id !== preset.id).map(
    presetToLinkedItem
  );

  const cpuOptionsSummary = preset.cpuConfigs.map((c) => c.label.split(' (')[0]).join(' / ');
  const caseOptionsSummary = preset.caseOptions.map((c) => c.label).join(' or ');

  return {
    target: { kind: 'preset', id: preset.id },
    kind: 'preset',
    available: true,
    kicker: `Tier ${preset.tierNumber} · Best For: ${preset.bestFor}`,
    title: preset.name,
    shortTitle: preset.name,
    leadDescription: preset.summary,
    extendedOverview: `The ${preset.name} is tuned for ${preset.bestFor.toLowerCase()} with your choice of AMD Ryzen or Intel Core / Core Ultra processors (${cpuOptionsSummary}) housed in a ${caseOptionsSummary}. Every unit is assembled cleanly in Islamabad & Rawalpindi with tidy cable management, BIOS & XMP/EXPO optimization, Windows & GPU driver setup, and a full CPU + GPU thermal stress test before delivery.`,
    pricePkr: totalPkr,
    priceLabel: preset.maxSellingPricePkr
      ? `Starting Price (Up to ${formatPKR(preset.maxSellingPricePkr)})`
      : 'Complete Assembled PC',
    pricingNote:
      'Final turnkey PKR selling price including assembly, cable management, Windows setup, thermal stress testing, and official local warranties.',
    availabilityNote: 'Available to Order on WhatsApp · Built & Stress-Tested in ISB / RWP',
    quickMetrics: [
      { label: 'Best For', value: preset.bestFor },
      { label: 'Platforms', value: preset.platformTag },
      { label: 'Graphics', value: resolved.gpu.shortName },
      { label: 'Memory', value: resolved.ram.name },
    ],
    highlights: [
      {
        title: 'AMD & Intel Platform Choice',
        description: `Available with ${cpuOptionsSummary} paired with matched WiFi DDR5 motherboards.`,
      },
      {
        title: 'Lian Li & Corsair Chassis Options',
        description: `Choose between ${caseOptionsSummary} with matched airflow or AIO liquid cooling.`,
      },
      {
        title: 'Turnkey Assembly & Thermal Stress Testing',
        description:
          'Professionally cable-managed, BIOS updated, XMP/EXPO tuned, and burn-in tested under full load before handover.',
      },
    ],
    specifications: [
      { label: 'CPU Options', value: cpuOptionsSummary },
      { label: 'Default Processor', value: resolved.cpu.name },
      { label: 'Motherboard', value: resolved.motherboard.name },
      { label: 'Graphics Card (GPU)', value: `${resolved.gpu.name} (${resolved.gpu.vram})` },
      { label: 'Memory (RAM)', value: resolved.ram.name },
      { label: 'NVMe Storage', value: resolved.ssd.name },
      { label: 'Power Supply', value: resolved.psu.name },
      { label: 'Case Options', value: caseOptionsSummary },
    ],
    whatsIncluded: [
      `Fully Assembled & Cable-Managed ${preset.name}`,
      'All Original Component Boxes & Official Local Warranty Cards',
      'Clean Windows Installation, Latest BIOS, Chipset & GPU Drivers',
      'Pre-Handover CPU + GPU Thermal & Stability Stress Test Verification',
    ],
    compatibilityHeading: 'Compatibility & Power Verification',
    compatibilitySummary:
      issues.length === 0
        ? `100% Verified Compatible — ${resolved.cpu.socket} socket, ${resolved.ram.ramType} memory, and ${resolved.psu.watts}W power headroom (${resolved.gpu.recommendedPsuWatts}W recommended) all pass automatic checks.`
        : issues.map((i) => i.message).join(' '),
    compatibleItems: presetBreakdown.slice(0, 4).map((row) => partToLinkedItem(row.part)),
    relatedHeading: 'Explore Other Starter Build Tiers',
    relatedItems: otherPresets,
    fulfillmentPoints: STANDARD_FULFILLMENT_POINTS,
    preset,
    presetBreakdown,
    presetCompatible: issues.length === 0,
  };
}

function buildSimGearDetail(product: SimGearProduct): ResolvedItemDetail {
  const sameBrand = SIM_GEAR_PRODUCTS.filter(
    (item) => item.brand === product.brand && item.id !== product.id
  );
  const crossBrand = SIM_GEAR_PRODUCTS.filter((item) => item.brand !== product.brand);
  const relatedSimGear = [...sameBrand, ...crossBrand].slice(0, 3).map(simGearToLinkedItem);

  const simRacingBuilds = [STARTER_PRESETS[3], STARTER_PRESETS[2]]
    .filter(Boolean)
    .map(presetToLinkedItem);

  const isFanatec = product.brand === 'Fanatec';
  const overviewById: Record<string, string> = {
    'moza-r9-v3-wheelbase':
      'The Moza R9 V3 Wheelbase delivers 9.0 Nm of crisp, servo-driven direct drive torque inside a CNC-machined aviation-grade aluminum housing. With a 21-bit high-resolution magnetic encoder and Moza Pit House telemetry tuning, you feel every curb strike, tire slip angle, and suspension weight transfer in iRacing, Assetto Corsa Competizione, F1, and Le Mans Ultimate.',
    'moza-r5-bundle':
      'The Moza R5 Racing Bundle is the gold-standard entry into true 5.5 Nm direct drive sim racing. Combining an all-aluminum R5 servo base, the quick-release ES steering wheel with programmable RPM shift LEDs, and high-strength steel SR-P Lite pedals with a desk clamp, it delivers dramatically sharper road feedback than any gear or belt-driven wheel.',
    'moza-r3-bundle':
      'The Moza R3 Racing Bundle brings genuine 3.9 Nm direct drive force feedback to a budget-friendly footprint. Complete with the ES quick-release wheel, durable steel SR-P Lite pedals, and desk clamp, it lets you step straight past belt-driven wheels into crisp, silent direct drive precision.',
    'fanatec-csl-dd-5nm-bundle':
      'The Fanatec CSL DD Ready2Race 5 Nm Bundle brings German-engineered FluxBarrier direct drive motor technology into a compact, passively cooled finned aluminum chassis. Paired with the 300mm CSL Steering Wheel P1 V2 and all-steel Hall-effect CSL Pedals, it offers ultra-smooth linear force feedback and an easy upgrade path to 8 Nm with Boost Kit 180.',
    'fanatec-csl-dd-8nm-gt3-bundle':
      'Pairing the 8 Nm Boost Kit 180 CSL DD servo base with the officially licensed McLaren GT3 V2 steering wheel, this bundle delivers crisp GT3-class steering forces, dual analog clutch paddles, an integrated OLED telemetry display, and magnetic orange rocker shifters—plus durable all-steel CSL pedals ready for a Load Cell brake upgrade.',
    'fanatec-clubsport-dd-12nm':
      'Engineered for 12 Nm of consistent holding torque rather than fleeting peak spikes, the Fanatec ClubSport DD features native motorsport-grade QR2 quick release, ultra-low cogging FluxBarrier servo architecture, and FullForce high-frequency telemetry vibrations inside a passively cooled CNC aluminum housing.',
  };

  return {
    target: { kind: 'sim', id: product.id },
    kind: 'sim',
    available: product.available,
    kicker: `${product.brand} · ${product.availabilityLabel}`,
    title: product.name,
    shortTitle: product.name,
    leadDescription: `${product.subtitle} — ${product.brand} direct drive sim racing hardware. Currently labeled unavailable while our next Islamabad & Rawalpindi DDP cargo allocation is paused.`,
    extendedOverview:
      overviewById[product.id] ??
      `${product.name} delivers precision direct drive force feedback engineered for competitive PC sim racing.`,
    pricePkr: product.pricePkr,
    priceLabel: 'Reference DDP Price',
    pricingNote:
      'Reference Delivered Duty Paid (DDP) landed estimate. Ordering is paused while sim racing hardware is marked unavailable.',
    availabilityNote: 'Unavailable — Currently out of stock and not open for ordering',
    quickMetrics: [
      { label: 'Availability', value: product.availabilityLabel },
      { label: 'Peak Torque', value: product.torqueLabel },
      { label: 'Quick Release', value: product.quickRelease },
      { label: 'Tuning Suite', value: product.softwareSuite.split('(')[0].trim() },
    ],
    highlights: [
      {
        title: 'True Direct Drive Force Feedback',
        description:
          'Zero gears, zero belts, zero deadzone—instantaneous steering torque directly from the brushless servo motor shaft.',
      },
      {
        title: isFanatec
          ? 'German FluxBarrier & QR2 Ecosystem'
          : 'Aviation Aluminum & Moza Ecosystem',
        description: isFanatec
          ? 'Expand seamlessly across Fanatec Formula, GT3, and round rims, Load Cell pedals, shifters, and handbrakes via QR2.'
          : 'Swap wheels seamlessly via Moza’s quick-release system or add clutch pedals, shifters, and handbrakes anytime.',
      },
      {
        title: 'Currently Unavailable for Ordering',
        description:
          'All Moza Racing and Fanatec sim racing gear is temporarily unavailable. Browse specs and photos now while PC builds remain open.',
      },
    ],
    specifications: [
      { label: 'Brand', value: product.brand },
      { label: 'Product Name', value: product.name },
      { label: 'Status', value: product.availabilityLabel },
      { label: 'Configuration', value: product.subtitle },
      { label: 'Torque Output', value: product.torqueLabel },
      { label: 'Drive System', value: 'Brushless Direct Drive Servo Motor' },
      { label: 'Quick Release', value: product.quickRelease },
      { label: 'Software & Tuning', value: product.softwareSuite },
      { label: 'Platform Support', value: 'Windows PC (USB Direct Connection)' },
      { label: 'Import Terms', value: product.cargoBadge },
    ],
    whatsIncluded: [
      ...product.includedItems,
      'Power Supply, USB Data Cable & Mounting Hardware',
      'Customs-Cleared DDP Sea Cargo Handling (When Available)',
    ],
    compatibilityHeading: 'Recommended Sim Racing PC Builds (Available Now)',
    compatibilitySummary:
      'While sim racing wheels and bases are currently unavailable, these custom gaming PCs are open for January pre-order and tuned for smooth VR, ultrawide, and triple-screen racing.',
    compatibleItems: simRacingBuilds,
    relatedHeading: 'More Sim Racing Gear (Moza & Fanatec)',
    relatedItems: relatedSimGear,
    fulfillmentPoints: [
      {
        title: 'Currently Unavailable Status',
        description:
          'Sim racing wheelbases, bundles, and pedals are currently unavailable for checkout until the next customs-cleared DDP sea cargo batch opens.',
      },
      {
        title: 'Customs-Cleared DDP Handling',
        description:
          'When open for allocation, landed PKR pricing covers international sea freight, Pakistan customs clearance, and local Islamabad/Rawalpindi handover.',
      },
      {
        title: 'Cockpit & PC Setup Guidance',
        description:
          'Planning a future sim rig? Our Islamabad team can still build your high-FPS sim racing PC right now with zero-markup RAM.',
      },
      {
        title: 'Full Spec & Gallery Reference',
        description:
          'Review torque ratings, pedal construction, rear port layouts, and ecosystem compatibility across Moza Racing and Fanatec.',
      },
    ],
    simGear: product,
  };
}

export function resolveItemDetail(target: ItemDetailTarget | null): ResolvedItemDetail | null {
  if (!target) return null;

  if (target.kind === 'part') {
    const part = findCatalogPcPart(target.category, target.id);
    return part ? buildPartDetail(part) : null;
  }

  if (target.kind === 'preset') {
    const preset = STARTER_PRESETS.find((p) => p.id === target.id);
    return preset ? buildPresetDetail(preset) : null;
  }

  const simProduct = findSimGearProduct(target.id);
  return simProduct ? buildSimGearDetail(simProduct) : null;
}
