import { motion } from 'motion/react';

/**
 * Left-edge background peeking half-diamond of a traditional Armenian Vishapagorg (Dragon Carpet).
 * The vertical axis of the diamond aligns to the left edge of the viewport (x = 0),
 * so the right half of the stepped carpet lozenge peeks into the pure black background.
 */
export function VishapagorgHalfDiamond() {
  return (
    <motion.div
      initial={{ opacity: 0, x: -64 }}
      animate={{ opacity: 0.72, x: 0 }}
      transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1] }}
      className="fixed left-0 top-1/2 -translate-y-1/2 z-0 pointer-events-none select-none w-36 sm:w-48 md:w-64 lg:w-80 xl:w-96"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 260 520"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-auto drop-shadow-[0_0_50px_rgba(124,21,36,0.3)]"
      >
        <g transform="translate(260 0) scale(-1 1)">
          {/* Outer stepped Vishapagorg carpet diamond silhouette */}
          <path
            d="M260 12 L236 12 L236 36 L212 36 L212 60 L188 60 L188 84 L164 84 L164 108 L140 108 L140 132 L116 132 L116 156 L92 156 L92 180 L68 180 L68 204 L44 204 L44 228 L20 228 L20 292 L44 292 L44 316 L68 316 L68 340 L92 340 L92 364 L116 364 L116 388 L140 388 L140 412 L164 412 L164 436 L188 436 L188 460 L212 460 L212 484 L236 484 L236 508 L260 508 Z"
            fill="#430810"
            stroke="#EFE4CE"
            strokeOpacity="0.65"
            strokeWidth="3"
          />

          {/* Olive-bronze woven guard border */}
          <path
            d="M260 36 L236 36 L236 60 L212 60 L212 84 L188 84 L188 108 L164 108 L164 132 L140 132 L140 156 L116 156 L116 180 L92 180 L92 204 L68 204 L68 228 L46 228 L46 292 L68 292 L68 316 L92 316 L92 340 L116 340 L116 364 L140 364 L140 388 L164 388 L164 412 L188 412 L188 436 L212 436 L212 460 L236 460 L236 484 L260 484 Z"
            fill="#660E1B"
            stroke="#949873"
            strokeOpacity="0.75"
            strokeWidth="2.5"
          />

          {/* Cream geometric zigzag inner frame */}
          <path
            d="M260 68 L234 94 L214 94 L194 114 L194 134 L174 154 L154 154 L134 174 L134 194 L114 214 L94 214 L78 230 L78 290 L94 306 L114 306 L134 326 L134 346 L154 366 L174 366 L194 386 L194 406 L214 426 L234 426 L260 452 Z"
            fill="#1D0408"
            stroke="#EFE4CE"
            strokeOpacity="0.6"
            strokeWidth="2.2"
            strokeDasharray="6 4"
          />

          {/* Central crimson dragon-medallion field */}
          <path
            d="M260 108 L220 148 L220 176 L186 210 L158 210 L132 236 L132 284 L158 310 L186 310 L220 344 L220 372 L260 412 Z"
            fill="#7C1524"
            stroke="#949873"
            strokeOpacity="0.8"
            strokeWidth="2.4"
          />

          {/* Stylized Vishap (Dragon) wing hooks */}
          <path
            d="M256 164 L216 164 L200 180 L216 196 L240 196 M256 356 L216 356 L200 340 L216 324 L240 324"
            stroke="#EFE4CE"
            strokeOpacity="0.65"
            strokeWidth="3"
            strokeLinecap="square"
          />
          <path
            d="M224 220 L176 220 L160 236 L160 284 L176 300 L224 300"
            stroke="#EFE4CE"
            strokeOpacity="0.65"
            strokeWidth="2.5"
          />

          {/* Inner half-star / rosette core */}
          <path
            d="M260 196 L216 240 L200 240 L184 260 L200 280 L216 280 L260 324 Z"
            fill="#000000"
            stroke="#949873"
            strokeOpacity="0.8"
            strokeWidth="2.4"
          />
          <path
            d="M260 226 L226 260 L260 294 Z"
            fill="#8E192A"
            stroke="#EFE4CE"
            strokeOpacity="0.7"
            strokeWidth="2"
          />

          {/* Woven carpet weft micro-accents */}
          {[140, 180, 220, 260, 300, 340, 380].map((y, idx) => (
            <rect
              key={y}
              x={idx % 2 === 0 ? 118 : 138}
              y={y - 4}
              width="8"
              height="8"
              transform={`rotate(45 ${idx % 2 === 0 ? 122 : 142} ${y})`}
              fill="#949873"
              fillOpacity="0.7"
            />
          ))}
        </g>
      </svg>
    </motion.div>
  );
}
