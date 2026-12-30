import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { MapPin, RotateCcw } from 'lucide-react';
import { CatalogItem } from '../data/catalog';

export type ArmeniaRegionId =
  | 'lori_pambak'
  | 'shirak'
  | 'vayots_dzor'
  | 'syunik'
  | 'artsakh';

export interface ArmeniaRegionDef {
  id: ArmeniaRegionId;
  name: string;
  subtitle: string;
  keywords: string[];
  path: string;
  labelX: number;
  labelY: number;
  pinX: number;
  pinY: number;
}

export const ARMENIA_REGIONS: ArmeniaRegionDef[] = [
  {
    id: 'lori_pambak',
    name: 'Լոռի և Փամբակ',
    subtitle: 'Գուգարք · Լոռի-Փամբակի նախշ',
    keywords: ['լոռի', 'փամբակ'],
    path: 'M 272,112 L 316,108 L 352,98 L 396,112 L 414,136 L 372,146 L 342,138 L 314,154 L 278,142 Z',
    labelX: 344,
    labelY: 118,
    pinX: 344,
    pinY: 131,
  },
  {
    id: 'shirak',
    name: 'Շիրակ',
    subtitle: 'Այրարատ · Խորանագորգ',
    keywords: ['շիրակ'],
    path: 'M 314,154 L 342,138 L 372,146 L 382,174 L 344,182 L 316,172 Z',
    labelX: 348,
    labelY: 158,
    pinX: 348,
    pinY: 170,
  },
  {
    id: 'vayots_dzor',
    name: 'Վայոց ձոր',
    subtitle: 'Հս. Սյունիք · Պռոշաբերդի նախշ',
    keywords: ['վայոց ձոր'],
    path: 'M 404,186 L 440,184 L 448,204 L 414,210 L 398,198 Z',
    labelX: 422,
    labelY: 192,
    pinX: 422,
    pinY: 202,
  },
  {
    id: 'syunik',
    name: 'Սյունիք',
    subtitle: 'Սյունիք · Խաչաձև նախշ',
    keywords: ['սյունիք'],
    path: 'M 414,210 L 448,204 L 474,212 L 466,244 L 434,244 L 406,226 Z',
    labelX: 444,
    labelY: 220,
    pinX: 444,
    pinY: 233,
  },
  {
    id: 'artsakh',
    name: 'Արցախ',
    subtitle: 'Արցախ · Արևագորգ, Կենաց ծառ, Մեղվաբույն',
    keywords: ['արցախ'],
    path: 'M 444,174 L 474,170 L 498,178 L 516,198 L 496,218 L 474,212 L 456,194 Z',
    labelX: 484,
    labelY: 187,
    pinX: 484,
    pinY: 200,
  },
];

const HISTORICAL_BACKDROP_PROVINCES: { name: string; path: string; labelX: number; labelY: number }[] = [
  {
    name: 'Բարձր Հայք',
    path: 'M 144,198 L 162,190 L 198,186 L 204,174 L 222,162 L 246,154 L 258,178 L 252,200 L 242,224 L 224,232 L 200,214 L 180,222 L 156,224 L 138,212 Z',
    labelX: 202,
    labelY: 202,
  },
  {
    name: 'Ծոփք',
    path: 'M 156,224 L 180,222 L 200,214 L 224,232 L 232,248 L 210,260 L 190,258 L 176,266 L 160,272 L 142,268 L 138,258 L 156,248 Z',
    labelX: 186,
    labelY: 245,
  },
  {
    name: 'Աղձնիք',
    path: 'M 176,266 L 190,258 L 210,260 L 232,248 L 254,254 L 256,278 L 278,286 L 282,298 L 262,306 L 232,304 L 206,304 L 186,298 L 172,282 Z',
    labelX: 222,
    labelY: 282,
  },
  {
    name: 'Տայք',
    path: 'M 246,154 L 262,132 L 278,142 L 314,154 L 306,198 L 252,200 L 258,178 Z',
    labelX: 278,
    labelY: 168,
  },
  {
    name: 'Այրարատ',
    path: 'M 306,154 L 342,138 L 372,146 L 406,156 L 404,196 L 354,212 L 298,198 Z',
    labelX: 376,
    labelY: 192,
  },
  {
    name: 'Տուրուբերան',
    path: 'M 252,200 L 298,198 L 354,212 L 354,232 L 328,246 L 306,260 L 292,282 L 278,286 L 256,278 L 254,254 L 232,248 L 242,224 Z',
    labelX: 286,
    labelY: 234,
  },
  {
    name: 'Մոկք',
    path: 'M 292,282 L 306,278 L 322,284 L 330,302 L 306,306 L 282,298 Z',
    labelX: 304,
    labelY: 296,
  },
  {
    name: 'Կորճայք',
    path: 'M 282,298 L 306,306 L 330,302 L 362,304 L 392,314 L 398,336 L 376,344 L 348,350 L 318,336 L 294,326 L 282,310 Z',
    labelX: 342,
    labelY: 328,
  },
  {
    name: 'Վասպուրական',
    path: 'M 354,212 L 398,198 L 414,210 L 406,226 L 434,244 L 478,248 L 484,264 L 452,274 L 434,282 L 416,268 L 396,272 L 394,296 L 392,314 L 362,304 L 330,302 L 322,284 L 338,268 L 338,252 L 354,232 Z',
    labelX: 392,
    labelY: 242,
  },
  {
    name: 'Պարսկահայք',
    path: 'M 416,268 L 434,282 L 426,306 L 444,332 L 452,348 L 432,352 L 414,348 L 404,326 L 392,314 L 394,296 Z',
    labelX: 416,
    labelY: 314,
  },
  {
    name: 'Ուտիք',
    path: 'M 414,136 L 458,128 L 494,140 L 528,176 L 542,196 L 516,198 L 498,178 L 474,170 L 444,174 L 436,154 Z',
    labelX: 486,
    labelY: 158,
  },
  {
    name: 'Փայտակարան',
    path: 'M 474,212 L 496,218 L 516,198 L 542,196 L 566,212 L 560,238 L 538,252 L 502,256 L 478,248 L 466,244 Z',
    labelX: 522,
    labelY: 228,
  },
];

export function doesItemMatchRegion(
  item: CatalogItem,
  region: ArmeniaRegionDef
): boolean {
  const regionText = `${item.origin.region} ${item.melody.region}`.toLowerCase();
  return region.keywords.some((kw) => regionText.includes(kw));
}

interface ArmeniaRegionsMapProps {
  items: CatalogItem[];
  selectedRegionId: ArmeniaRegionId | null;
  activeItem: CatalogItem;
  onSelectRegion: (regionId: ArmeniaRegionId | null) => void;
}

export function ArmeniaRegionsMap({
  items,
  selectedRegionId,
  activeItem,
  onSelectRegion,
}: ArmeniaRegionsMapProps) {
  const [hoveredRegionId, setHoveredRegionId] = useState<ArmeniaRegionId | null>(
    null
  );
  const prefersReducedMotion = useReducedMotion();

  const selectedRegion =
    ARMENIA_REGIONS.find((r) => r.id === selectedRegionId) ?? null;
  const hoveredRegion =
    ARMENIA_REGIONS.find((r) => r.id === hoveredRegionId) ?? null;

  const inspectRegion = hoveredRegion ?? selectedRegion;
  const inspectMatches = inspectRegion
    ? items.filter((item) => doesItemMatchRegion(item, inspectRegion))
    : [];

  return (
    <div className="rounded-2xl bg-black/32 backdrop-blur-md border border-[#EFE4CE]/15 p-3 sm:p-5 space-y-2.5 sm:space-y-4 shadow-2xl">
      {/* Map Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3">
        <div className="flex items-center gap-1.5 sm:gap-2 text-[10px] sm:text-xs text-[#949873] font-medium">
          <MapPin className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
          <span>Մեծ Հայքի պատմական քարտեզ · Նախշերի երկրամասեր</span>
        </div>

        {selectedRegion ? (
          <button
            type="button"
            onClick={() => onSelectRegion(null)}
            className="px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-lg bg-[#7C1524]/35 hover:bg-[#7C1524]/55 border border-[#7C1524] text-[10px] sm:text-[11px] font-medium text-[#EFE4CE] inline-flex items-center gap-1 sm:gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
            <span>Ցուցադրել բոլոր շրջանները</span>
          </button>
        ) : (
          <span className="text-[10px] sm:text-[11px] text-[#B8ACA0]">
            Սեղմեք քարտեզի շրջանի վրա՝ նախշերն ընդգծելու համար
          </span>
        )}
      </div>

      {/* Interactive Obsidian SVG Map Preserving Greater Armenia (Mets Hayk) Shape */}
      <div className="relative rounded-xl bg-[#070405]/85 border border-[#EFE4CE]/12 overflow-hidden">
        <svg
          viewBox="122 86 460 278"
          className="w-full h-auto block select-none"
          role="img"
          aria-label="Մեծ Հայքի գորգագործական շրջանների ինտերակտիվ քարտեզ"
        >
          <defs>
            <radialGradient id="mapWarmGlow" cx="54%" cy="48%" r="60%">
              <stop offset="0%" stopColor="#7C1524" stopOpacity="0.28" />
              <stop offset="60%" stopColor="#949873" stopOpacity="0.06" />
              <stop offset="100%" stopColor="#070405" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Subtle Ambient Glow & Cartographic Grid */}
          <rect x="122" y="86" width="460" height="278" fill="url(#mapWarmGlow)" />
          {[135, 195, 255, 315].map((y) => (
            <line
              key={`h-${y}`}
              x1="122"
              y1={y}
              x2="582"
              y2={y}
              stroke="#EFE6D5"
              strokeOpacity="0.06"
              strokeDasharray="3 5"
            />
          ))}
          {[190, 275, 360, 445, 530].map((x) => (
            <line
              key={`v-${x}`}
              x1={x}
              y1="86"
              x2={x}
              y2="364"
              stroke="#EFE6D5"
              strokeOpacity="0.06"
              strokeDasharray="3 5"
            />
          ))}

          {/* Historic Greater Armenia Provinces Silhouette */}
          <g className="pointer-events-none">
            {HISTORICAL_BACKDROP_PROVINCES.map((prov) => (
              <g key={prov.name}>
                <path
                  d={prov.path}
                  fill="rgba(16, 12, 13, 0.85)"
                  stroke="rgba(239, 228, 206, 0.16)"
                  strokeWidth="0.95"
                  strokeLinejoin="round"
                />
                <text
                  x={prov.labelX}
                  y={prov.labelY}
                  textAnchor="middle"
                  fill="#EFE6D5"
                  fillOpacity="0.38"
                  fontSize="7.2"
                  fontFamily="var(--font-sans)"
                >
                  {prov.name}
                </text>
              </g>
            ))}
          </g>

          {/* Historic Armenian Lakes (Van, Sevan, Urmia) */}
          <g className="pointer-events-none">
            <path
              d="M 406,154 C 418,150 434,160 440,174 C 444,184 434,190 422,186 C 410,180 400,166 406,154 Z"
              fill="#19323C"
              stroke="#D4AF6A"
              strokeOpacity="0.55"
              strokeWidth="0.9"
            />
            <text
              x="423"
              y="174"
              textAnchor="middle"
              fill="#EFE6D5"
              fillOpacity="0.72"
              fontSize="6.5"
            >
              Սևան
            </text>

            <path
              d="M 304,264 C 316,252 336,246 344,254 C 348,262 336,274 318,274 C 306,274 298,270 304,264 Z"
              fill="#19323C"
              stroke="#D4AF6A"
              strokeOpacity="0.45"
              strokeWidth="0.85"
            />
            <text
              x="324"
              y="264"
              textAnchor="middle"
              fill="#EFE6D5"
              fillOpacity="0.62"
              fontSize="6.2"
            >
              Վան
            </text>

            <path
              d="M 426,278 C 438,276 452,292 454,312 C 456,326 444,334 434,328 C 424,318 420,290 426,278 Z"
              fill="#19323C"
              stroke="#D4AF6A"
              strokeOpacity="0.4"
              strokeWidth="0.85"
            />
          </g>

          {/* Interactive Clickable Carpet Ornament Regions */}
          {ARMENIA_REGIONS.map((region) => {
            const count = items.filter((item) =>
              doesItemMatchRegion(item, region)
            ).length;
            const isSelected = selectedRegionId === region.id;
            const isHovered = hoveredRegionId === region.id;
            const matchesActiveOrnament =
              !selectedRegionId && doesItemMatchRegion(activeItem, region);

            const fillColor = isSelected
              ? 'rgba(138, 22, 36, 0.9)'
              : isHovered
                ? 'rgba(138, 22, 36, 0.6)'
                : matchesActiveOrnament
                  ? 'rgba(212, 175, 106, 0.32)'
                  : 'rgba(56, 12, 18, 0.85)';

            const strokeColor = isSelected
              ? '#EFE6D5'
              : isHovered || matchesActiveOrnament
                ? '#D4AF6A'
                : 'rgba(239, 230, 213, 0.42)';

            return (
              <g
                key={region.id}
                role="button"
                tabIndex={0}
                aria-pressed={isSelected}
                aria-label={`${region.name} (${count} նախշ)`}
                onClick={() =>
                  onSelectRegion(isSelected ? null : region.id)
                }
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectRegion(isSelected ? null : region.id);
                  }
                }}
                onMouseEnter={() => setHoveredRegionId(region.id)}
                onMouseLeave={() => setHoveredRegionId(null)}
                className="cursor-pointer focus:outline-none"
              >
                <path
                  d={region.path}
                  fill={fillColor}
                  stroke={strokeColor}
                  strokeWidth={isSelected ? 1.8 : isHovered || matchesActiveOrnament ? 1.4 : 1}
                  strokeLinejoin="round"
                  className="transition-colors duration-200"
                />

                {/* Pulse Ring for Selected or Active Ornament Region */}
                {(isSelected || matchesActiveOrnament) && !prefersReducedMotion && (
                  <motion.circle
                    cx={region.pinX}
                    cy={region.pinY}
                    r="8.5"
                    fill="none"
                    stroke={isSelected ? '#EFE6D5' : '#D4AF6A'}
                    strokeWidth="1.1"
                    initial={{ scale: 0.7, opacity: 0.9 }}
                    animate={{ scale: 1.5, opacity: 0 }}
                    transition={{
                      duration: 1.5,
                      repeat: Infinity,
                      ease: 'easeOut',
                    }}
                  />
                )}

                {/* Pin Marker */}
                <circle
                  cx={region.pinX}
                  cy={region.pinY}
                  r={isSelected ? 3.8 : 2.9}
                  fill={
                    isSelected
                      ? '#EFE6D5'
                      : matchesActiveOrnament || isHovered
                        ? '#D4AF6A'
                        : '#8A1624'
                  }
                  stroke="#23070A"
                  strokeWidth="0.9"
                />

                {/* Count Number next to Pin */}
                <text
                  x={region.pinX + 8}
                  y={region.pinY + 2.8}
                  fill={isSelected || matchesActiveOrnament ? '#EFE6D5' : '#D4AF6A'}
                  fillOpacity="0.95"
                  fontSize="7.8"
                  fontFamily="var(--font-mono)"
                  className="pointer-events-none"
                >
                  {count}
                </text>

                {/* Region Name Label */}
                <text
                  x={region.labelX}
                  y={region.labelY}
                  textAnchor="middle"
                  fill={
                    isSelected || isHovered || matchesActiveOrnament
                      ? '#FFFFFF'
                      : '#EFE6D5'
                  }
                  fillOpacity={
                    isSelected || isHovered || matchesActiveOrnament ? 1 : 0.9
                  }
                  fontSize={isSelected ? '9' : '8.2'}
                  fontWeight={isSelected ? '600' : '500'}
                  fontFamily="var(--font-sans)"
                  className="pointer-events-none"
                >
                  {region.name}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Quick Clickable Region Selector Strip (Syncs Bidirectionally with the Map) */}
      <div className="flex flex-wrap items-center gap-1.5">
        {ARMENIA_REGIONS.map((region) => {
          const isSelected = selectedRegionId === region.id;
          const matchesActive = !selectedRegionId && doesItemMatchRegion(activeItem, region);
          const count = items.filter((item) => doesItemMatchRegion(item, region)).length;
          return (
            <button
              key={region.id}
              type="button"
              onClick={() => onSelectRegion(isSelected ? null : region.id)}
              onMouseEnter={() => setHoveredRegionId(region.id)}
              onMouseLeave={() => setHoveredRegionId(null)}
              className={`px-2 py-1 sm:px-2.5 sm:py-1 rounded-lg text-[10px] sm:text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 inline-flex items-center gap-1 ${
                isSelected
                  ? 'bg-[#7C1524] text-[#EFE4CE] border border-[#961A2C]'
                  : matchesActive
                    ? 'bg-[#949873]/25 text-[#EFE4CE] border border-[#949873] font-semibold'
                    : 'bg-black/35 text-[#B8ACA0] hover:text-[#EFE4CE] border border-[#EFE4CE]/15'
              }`}
            >
              <span>{region.name}</span>
              <span className="font-mono text-[9px] sm:text-[10px] opacity-75">
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Live Map Region Summary Footer */}
      <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3 pt-1 text-[10px] sm:text-xs">
        {inspectRegion ? (
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <span className="font-medium text-[#EFE4CE]">
              {inspectRegion.name}
            </span>
            <span className="text-[#949873]" aria-hidden="true">
              ·
            </span>
            <span className="text-[#B8ACA0]">{inspectRegion.subtitle}</span>
            <span className="text-[#949873]" aria-hidden="true">
              ·
            </span>
            <span className="font-mono tabular-nums text-[#949873]">
              {inspectMatches.length} հասանելի նախշ
            </span>
          </div>
        ) : (
          <div className="text-[#B8ACA0]">
            Ակտիվ նախշի երկրամասը՝{' '}
            <span className="text-[#EFE4CE] font-medium">
              {activeItem.origin.region}
            </span>
          </div>
        )}

        <div className="flex items-center gap-3 sm:gap-4 text-[10px] sm:text-[11px] text-[#B8ACA0]">
          <span className="inline-flex items-center gap-1 sm:gap-1.5">
            <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-xs bg-[#7C1524] border border-[#EFE4CE]" />
            Ընտրված շրջան
          </span>
          <span className="inline-flex items-center gap-1 sm:gap-1.5">
            <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-xs bg-[#D4AF6A]/65 border border-[#D4AF6A]" />
            Ակտիվ նախշ
          </span>
        </div>
      </div>
    </div>
  );
}
