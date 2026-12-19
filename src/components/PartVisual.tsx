import { useEffect, useState } from 'react';
import { CatalogPcPart } from '../data/catalog';

interface PartVisualProps {
  part: Pick<
    CatalogPcPart,
    | 'id'
    | 'category'
    | 'shortName'
    | 'platformNote'
    | 'imageUrl'
    | 'imageAlt'
    | 'imageFit'
    | 'imageBackdrop'
  >;
  compact?: boolean;
  fit?: 'cover' | 'contain';
  className?: string;
}

function StudioHardwareSvg({
  part,
  compact = false,
}: {
  part: PartVisualProps['part'];
  compact?: boolean;
}) {
  const isDdr5 = part.id.includes('ddr5');
  const ramCap = part.id.startsWith('64gb')
    ? '64GB'
    : part.id.startsWith('32gb')
    ? '32GB'
    : '16GB';
  const ramSpeed = part.id.includes('6400')
    ? 'DDR5-6400'
    : isDdr5
    ? 'DDR5-6000'
    : 'DDR4-3200';
  const ssdLabel = part.id.includes('4tb')
    ? '4TB GEN4 NVMe'
    : part.id.includes('2tb')
    ? '2TB GEN4 NVMe'
    : '1TB GEN4 NVMe';
  const wattMatch = part.id.match(/^(\d{3,4})w/i);
  const wattage = wattMatch ? `${wattMatch[1]}W` : '650W';
  const isPlatinum = part.id.includes('platinum');
  const isGold = part.id.includes('gold');
  const isAtx31 = isPlatinum || isGold;

  if (part.category === 'ram') {
    return (
      <svg
        viewBox="0 0 320 240"
        role="img"
        aria-label={part.imageAlt}
        className="w-full h-full object-cover"
      >
        <defs>
          <radialGradient id={`ram-bg-${part.id}`} cx="50%" cy="42%" r="65%">
            <stop offset="0%" stopColor="#1e293b" />
            <stop offset="100%" stopColor="#09090b" />
          </radialGradient>
          <linearGradient id={`ram-metal-${part.id}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#3f3f46" />
            <stop offset="50%" stopColor="#18181b" />
            <stop offset="100%" stopColor="#27272a" />
          </linearGradient>
        </defs>
        <rect width="320" height="240" fill={`url(#ram-bg-${part.id})`} />
        <ellipse cx="160" cy="186" rx="110" ry="12" fill="#000000" opacity="0.45" />

        {/* Back RAM stick */}
        <g transform="translate(36, 56)">
          <rect
            x="0"
            y="8"
            width="248"
            height="54"
            rx="4"
            fill={`url(#ram-metal-${part.id})`}
            stroke="#52525b"
            strokeWidth="1.2"
          />
          <rect x="6" y="4" width="236" height="5" rx="2" fill="#10b981" opacity="0.7" />
          <path d="M 18 20 L 230 20 M 18 32 L 154 32" stroke="#52525b" strokeWidth="1" opacity="0.55" />
          {/* Gold connector pins */}
          <rect x="14" y="62" width="112" height="7" rx="1" fill="#d97706" opacity="0.85" />
          <rect x="134" y="62" width="100" height="7" rx="1" fill="#d97706" opacity="0.85" />
        </g>

        {/* Front RAM stick */}
        <g transform="translate(26, 108)">
          <rect
            x="0"
            y="8"
            width="268"
            height="58"
            rx="5"
            fill={`url(#ram-metal-${part.id})`}
            stroke="#71717a"
            strokeWidth="1.4"
          />
          <rect x="8" y="3" width="252" height="6" rx="2.5" fill="#10b981" />
          <rect x="16" y="20" width="54" height="32" rx="2" fill="#09090b" opacity="0.65" />
          <rect x="78" y="20" width="54" height="32" rx="2" fill="#09090b" opacity="0.65" />
          <rect x="140" y="20" width="54" height="32" rx="2" fill="#09090b" opacity="0.65" />
          <rect x="202" y="20" width="50" height="32" rx="2" fill="#09090b" opacity="0.65" />
          {!compact && (
            <text
              x="24"
              y="40"
              fill="#e4e4e7"
              fontSize="11"
              fontFamily="monospace"
              fontWeight="700"
              letterSpacing="1"
            >
              {ramCap} {ramSpeed}
            </text>
          )}
          <rect x="16" y="66" width="122" height="8" rx="1" fill="#f59e0b" />
          <rect x="148" y="66" width="104" height="8" rx="1" fill="#f59e0b" />
        </g>
      </svg>
    );
  }

  if (part.category === 'ssd') {
    return (
      <svg
        viewBox="0 0 320 240"
        role="img"
        aria-label={part.imageAlt}
        className="w-full h-full object-cover"
      >
        <defs>
          <radialGradient id={`ssd-bg-${part.id}`} cx="50%" cy="45%" r="65%">
            <stop offset="0%" stopColor="#1e293b" />
            <stop offset="100%" stopColor="#09090b" />
          </radialGradient>
        </defs>
        <rect width="320" height="240" fill={`url(#ssd-bg-${part.id})`} />
        <ellipse cx="160" cy="178" rx="115" ry="11" fill="#000000" opacity="0.5" />

        {/* M.2 2280 NVMe Blade */}
        <g transform="translate(30, 82)">
          {/* M-key gold pins */}
          <rect x="0" y="14" width="18" height="16" rx="1" fill="#f59e0b" />
          <rect x="0" y="38" width="18" height="24" rx="1" fill="#f59e0b" />
          {/* Matte black PCB */}
          <rect
            x="16"
            y="4"
            width="244"
            height="68"
            rx="4"
            fill="#18181b"
            stroke="#52525b"
            strokeWidth="1.5"
          />
          {/* Mounting notch */}
          <circle cx="256" cy="38" r="6" fill="#09090b" stroke="#71717a" strokeWidth="1.5" />
          {/* Controller chip */}
          <rect x="30" y="18" width="42" height="40" rx="3" fill="#27272a" stroke="#71717a" strokeWidth="1.2" />
          <rect x="38" y="26" width="26" height="24" rx="1" fill="#3f3f46" />
          {/* Graphene heatspreader label */}
          <rect x="82" y="14" width="160" height="48" rx="3" fill="#09090b" stroke="#10b981" strokeWidth="1.2" />
          <rect x="82" y="14" width="6" height="48" rx="2" fill="#10b981" />
          {!compact && (
            <>
              <text
                x="98"
                y="35"
                fill="#f4f4f5"
                fontSize="12"
                fontFamily="monospace"
                fontWeight="700"
              >
                {ssdLabel}
              </text>
              <text
                x="98"
                y="51"
                fill="#10b981"
                fontSize="9.5"
                fontFamily="monospace"
                letterSpacing="0.8"
              >
                PCIe 4.0 x4 · M.2 2280
              </text>
            </>
          )}
        </g>
      </svg>
    );
  }

  if (part.category === 'psu') {
    return (
      <svg
        viewBox="0 0 320 240"
        role="img"
        aria-label={part.imageAlt}
        className="w-full h-full object-cover"
      >
        <defs>
          <radialGradient id={`psu-bg-${part.id}`} cx="50%" cy="45%" r="65%">
            <stop offset="0%" stopColor="#1e293b" />
            <stop offset="100%" stopColor="#09090b" />
          </radialGradient>
        </defs>
        <rect width="320" height="240" fill={`url(#psu-bg-${part.id})`} />
        <ellipse cx="160" cy="196" rx="108" ry="11" fill="#000000" opacity="0.55" />

        {/* Matte black PSU enclosure */}
        <g transform="translate(56, 48)">
          <rect
            x="0"
            y="0"
            width="208"
            height="136"
            rx="8"
            fill="#18181b"
            stroke="#52525b"
            strokeWidth="1.6"
          />
          {/* Left fan grille */}
          <circle cx="72" cy="68" r="48" fill="#09090b" stroke="#3f3f46" strokeWidth="2" />
          <circle cx="72" cy="68" r="36" fill="none" stroke="#3f3f46" strokeWidth="1.5" />
          <circle cx="72" cy="68" r="24" fill="none" stroke="#3f3f46" strokeWidth="1.5" />
          <circle cx="72" cy="68" r="11" fill="#27272a" stroke="#10b981" strokeWidth="1.5" />
          <line x1="24" y1="68" x2="120" y2="68" stroke="#3f3f46" strokeWidth="1.2" />
          <line x1="72" y1="20" x2="72" y2="116" stroke="#3f3f46" strokeWidth="1.2" />

          {/* Right spec plate */}
          <rect x="132" y="20" width="62" height="96" rx="4" fill="#09090b" stroke="#27272a" />
          <rect
            x="132"
            y="20"
            width="62"
            height="5"
            rx="2"
            fill={isPlatinum ? '#e4e4e7' : isGold ? '#f59e0b' : '#10b981'}
          />
          {!compact && (
            <>
              <text
                x="163"
                y="58"
                textAnchor="middle"
                fill="#f4f4f5"
                fontSize="14.5"
                fontFamily="monospace"
                fontWeight="700"
              >
                {wattage}
              </text>
              <text
                x="163"
                y="76"
                textAnchor="middle"
                fill={isPlatinum ? '#e4e4e7' : isGold ? '#fbbf24' : '#34d399'}
                fontSize="8"
                fontFamily="monospace"
                fontWeight="700"
              >
                {isPlatinum ? '80+ PLATINUM' : isGold ? '80+ GOLD' : '80+ BRONZE'}
              </text>
              <text
                x="163"
                y="94"
                textAnchor="middle"
                fill="#a1a1aa"
                fontSize="8"
                fontFamily="monospace"
              >
                {isAtx31 ? 'ATX 3.1' : 'RELIABLE'}
              </text>
            </>
          )}
        </g>
      </svg>
    );
  }

  // Fallback dark studio graphic if any raster image ever fails to load
  return (
    <svg
      viewBox="0 0 320 240"
      role="img"
      aria-label={part.imageAlt}
      className="w-full h-full object-cover"
    >
      <rect width="320" height="240" fill="#09090b" />
      <rect
        x="48"
        y="48"
        width="224"
        height="144"
        rx="10"
        fill="#18181b"
        stroke="#3f3f46"
        strokeWidth="1.5"
      />
      <rect x="48" y="48" width="224" height="4" rx="2" fill="#10b981" />
      {!compact && (
        <text
          x="160"
          y="126"
          textAnchor="middle"
          fill="#e4e4e7"
          fontSize="13"
          fontFamily="monospace"
          fontWeight="700"
        >
          {part.shortName}
        </text>
      )}
    </svg>
  );
}

export default function PartVisual({
  part,
  compact = false,
  fit = 'cover',
  className = '',
}: PartVisualProps) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [part.imageUrl]);

  const resolvedFit = part.imageFit ?? fit;
  const isLightBackdrop = part.imageBackdrop === 'light';

  if (part.imageUrl && !imgError) {
    return (
      <div
        className={`relative w-full h-full overflow-hidden ${
          isLightBackdrop ? 'bg-white' : 'bg-zinc-950'
        } ${resolvedFit === 'contain' ? (compact ? 'p-1' : 'p-2.5') : ''} ${className}`}
      >
        <img
          src={part.imageUrl}
          alt={part.imageAlt}
          referrerPolicy="no-referrer"
          loading={compact ? 'eager' : 'lazy'}
          onError={() => setImgError(true)}
          className={`w-full h-full ${
            resolvedFit === 'contain' ? 'object-contain object-center' : 'object-cover object-center'
          } ${
            compact
              ? ''
              : 'transition-transform duration-300 group-hover:scale-[1.03]'
          }`}
        />
      </div>
    );
  }

  return (
    <div className={`relative w-full h-full overflow-hidden bg-zinc-950 ${className}`}>
      <StudioHardwareSvg part={part} compact={compact} />
    </div>
  );
}
