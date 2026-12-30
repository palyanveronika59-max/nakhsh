import { motion } from 'motion/react';
import { MotifType } from '../data/catalog';

interface OrnamentVectorProps {
  motif: MotifType;
  className?: string;
}

export function OrnamentVector({ motif, className = 'w-44 h-44' }: OrnamentVectorProps) {
  const strokeMain = '#949873'; // Olive-sage bronze
  const strokeAccent = '#A61F33'; // Carpet crimson-burgundy
  const strokeLight = '#EFE4CE'; // Carpet cream

  const drawTransition = {
    pathLength: { duration: 1.25, ease: [0.16, 1, 0.3, 1] as const },
    opacity: { duration: 0.4 },
  };

  return (
    <svg
      viewBox="0 0 200 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Outer Carpet Lattice Frame */}
      <motion.rect
        x="12"
        y="12"
        width="176"
        height="176"
        stroke={strokeMain}
        strokeOpacity="0.4"
        strokeWidth="1.2"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={drawTransition}
      />
      <motion.rect
        x="22"
        y="22"
        width="156"
        height="156"
        stroke={strokeLight}
        strokeOpacity="0.35"
        strokeWidth="1"
        strokeDasharray="4 4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6 }}
      />

      {/* 1. Արևագորգ (Sun-Ray Carpet — Artsakh) */}
      {motif === 'arevagorg' && (
        <g>
          {Array.from({ length: 12 }, (_, idx) => {
            const angle = idx * 30;
            const isMajor = idx % 2 === 0;
            return (
              <motion.line
                key={angle}
                x1="100"
                y1={isMajor ? '32' : '44'}
                x2="100"
                y2="68"
                transform={`rotate(${angle} 100 100)`}
                stroke={isMajor ? strokeLight : strokeMain}
                strokeWidth={isMajor ? '2.4' : '1.6'}
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ ...drawTransition, delay: idx * 0.035 }}
              />
            );
          })}
          <motion.polygon
            points="100,56 144,100 100,144 56,100"
            stroke={strokeAccent}
            strokeWidth="2.1"
            fill="#430810"
            fillOpacity="0.65"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ ...drawTransition, delay: 0.2 }}
          />
          <motion.circle
            cx="100"
            cy="100"
            r="22"
            stroke={strokeLight}
            strokeWidth="2"
            fill="#7C1524"
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.35 }}
          />
          <motion.polygon
            points="100,84 106,96 116,100 106,104 100,116 94,104 84,100 94,96"
            stroke={strokeMain}
            strokeWidth="1.6"
            fill="#EFE4CE"
            fillOpacity="0.2"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.45, delay: 0.45 }}
          />
        </g>
      )}

      {/* 2. Կենաց ծառի նախշ (Tree of Life — Artsakh) */}
      {motif === 'kenats' && (
        <g>
          <motion.path
            d="M100 168 V46"
            stroke={strokeMain}
            strokeWidth="2.4"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={drawTransition}
          />
          <motion.path
            d="M84 166 Q100 154 116 166"
            stroke={strokeAccent}
            strokeWidth="2"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ ...drawTransition, delay: 0.1 }}
          />
          <motion.path
            d="M100 138 L62 114 L52 94 M100 138 L138 114 L148 94 M100 106 L68 82 L60 62 M100 106 L132 82 L140 62 M100 76 L78 54 M100 76 L122 54"
            stroke={strokeLight}
            strokeWidth="2"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ ...drawTransition, delay: 0.2 }}
          />
          {[
            [52, 90],
            [148, 90],
            [60, 58],
            [140, 58],
            [100, 40],
          ].map(([cx, cy], idx) => (
            <motion.circle
              key={idx}
              cx={cx}
              cy={cy}
              r="7"
              stroke={strokeMain}
              strokeWidth="1.5"
              fill={strokeAccent}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.4, delay: 0.4 + idx * 0.08 }}
            />
          ))}
        </g>
      )}

      {/* 3. Խաչաձև նախշ (Cross-Shaped Geometric Pattern — Syunik) */}
      {motif === 'khachadzev' && (
        <g>
          <motion.path
            d="M84 36 H116 V64 H136 V84 H164 V116 H136 V136 H116 V164 H84 V136 H64 V116 H36 V84 H64 V64 H84 Z"
            stroke={strokeLight}
            strokeWidth="2.2"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={drawTransition}
          />
          <motion.path
            d="M92 52 H108 V92 H148 V108 H108 V148 H92 V108 H52 V92 H92 Z"
            stroke={strokeAccent}
            strokeWidth="2"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ ...drawTransition, delay: 0.2 }}
          />
          {[
            [48, 48],
            [152, 48],
            [48, 152],
            [152, 152],
          ].map(([cx, cy], idx) => (
            <motion.polygon
              key={idx}
              points={`${cx},${cy - 10} ${cx + 10},${cy} ${cx},${cy + 10} ${cx - 10},${cy}`}
              stroke={strokeMain}
              strokeWidth="1.5"
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.35 + idx * 0.08 }}
            />
          ))}
        </g>
      )}

      {/* 4. Խորանագորգ (Arch / Altar Carpet — Shirak) */}
      {motif === 'khoranagorg' && (
        <g>
          {/* Outer Stepped Prayer Arch (Khoran) */}
          <motion.path
            d="M52 162 V88 L76 62 L100 38 L124 62 L148 88 V162 Z"
            stroke={strokeLight}
            strokeWidth="2.3"
            fill="#430810"
            fillOpacity="0.45"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={drawTransition}
          />
          {/* Inner Arch Pillars & Vault */}
          <motion.path
            d="M68 162 V96 L100 60 L132 96 V162"
            stroke={strokeAccent}
            strokeWidth="2"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ ...drawTransition, delay: 0.2 }}
          />
          {/* Hanging Sanctuary Lamp & Cross Medallion */}
          <motion.path
            d="M100 60 V90"
            stroke={strokeMain}
            strokeWidth="1.6"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ ...drawTransition, delay: 0.3 }}
          />
          <motion.polygon
            points="100,90 116,112 100,134 84,112"
            stroke={strokeMain}
            strokeWidth="2"
            fill="#7C1524"
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          />
          {/* Spandrel Geometric Rosettes */}
          {[
            [52, 48],
            [148, 48],
          ].map(([cx, cy], idx) => (
            <motion.circle
              key={idx}
              cx={cx}
              cy={cy}
              r="7"
              stroke={strokeMain}
              strokeWidth="1.5"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.4, delay: 0.45 + idx * 0.08 }}
            />
          ))}
        </g>
      )}

      {/* 5. Մեղվաբույնի նախշ (Honeycomb & Bees Motif — Artsakh) */}
      {motif === 'meghvabuyn' && (
        <g>
          {/* Central Hexagonal Hive Cell */}
          <motion.polygon
            points="100,66 128,82 128,116 100,132 72,116 72,82"
            stroke={strokeLight}
            strokeWidth="2.3"
            fill="#5C0E17"
            fillOpacity="0.6"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={drawTransition}
          />
          {/* Surrounding Honeycomb Cells */}
          {[
            '100,34 128,50 128,82 100,66 72,82 72,50',
            '100,132 128,116 128,148 100,164 72,148 72,116',
            '44,82 72,66 72,100 44,116',
            '156,82 128,66 128,100 156,116',
          ].map((pts, idx) => (
            <motion.polygon
              key={idx}
              points={pts}
              stroke={idx < 2 ? strokeMain : strokeAccent}
              strokeWidth="1.8"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ ...drawTransition, delay: 0.15 + idx * 0.08 }}
            />
          ))}
          {/* Stylized Geometric Bee at Center */}
          <motion.path
            d="M100 84 L110 99 L100 114 L90 99 Z M86 96 L78 88 M114 96 L122 88"
            stroke={strokeLight}
            strokeWidth="1.8"
            fill="#949873"
            fillOpacity="0.35"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.45, delay: 0.45 }}
          />
        </g>
      )}

      {/* 6. Պռոշաբերդի գորգի նախշ (Proshaberd Fortress Carpet — Vayots Dzor) */}
      {motif === 'proshaberd' && (
        <g>
          {/* Fortress Bastion Diamond Shield */}
          <motion.path
            d="M100 32 L124 56 L118 62 L144 88 L136 96 L148 108 L124 132 L130 138 L100 168 L70 138 L76 132 L52 108 L64 96 L56 88 L82 62 L76 56 Z"
            stroke={strokeLight}
            strokeWidth="2.2"
            strokeLinejoin="miter"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={drawTransition}
          />
          {/* Inner Fortress Battlements */}
          <motion.path
            d="M100 54 L126 80 L114 92 L128 106 L100 134 L72 106 L86 92 L74 80 Z"
            stroke={strokeAccent}
            strokeWidth="2"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ ...drawTransition, delay: 0.2 }}
          />
          <motion.path
            d="M100 32 L100 168 M52 100 L148 100"
            stroke={strokeMain}
            strokeOpacity="0.65"
            strokeWidth="1.2"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ ...drawTransition, delay: 0.35 }}
          />
          <motion.polygon
            points="100,84 116,100 100,116 84,100"
            stroke={strokeMain}
            strokeWidth="2"
            fill="#4B0D18"
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.55, delay: 0.4 }}
          />
        </g>
      )}

      {/* 7. Լոռի-Փամբակի նախշ (Lori-Pambak Geometric & Cross Ornament) */}
      {motif === 'lori_pambak' && (
        <g>
          {/* Outer Geometric Diamond */}
          <motion.polygon
            points="100,32 168,100 100,168 32,100"
            stroke={strokeLight}
            strokeWidth="2.2"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={drawTransition}
          />
          {/* Stepped Inner Diamond */}
          <motion.polygon
            points="100,52 148,100 100,148 52,100"
            stroke={strokeAccent}
            strokeWidth="2"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ ...drawTransition, delay: 0.15 }}
          />
          {/* Stylized Geometric Cross inside Diamond */}
          <motion.path
            d="M93 74 H107 V93 H126 V107 H107 V126 H93 V107 H74 V93 H93 Z"
            stroke={strokeMain}
            strokeWidth="1.8"
            fill="#5C0E17"
            fillOpacity="0.7"
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          />
          {/* Four Corner Stepped Brackets */}
          <motion.path
            d="M42 42 L68 42 L68 68 M158 42 L132 42 L132 68 M42 158 L68 158 L68 132 M158 158 L132 158 L132 132"
            stroke={strokeMain}
            strokeOpacity="0.65"
            strokeWidth="1.5"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ ...drawTransition, delay: 0.35 }}
          />
        </g>
      )}
    </svg>
  );
}
