import { motion, useReducedMotion } from 'motion/react';

interface LoomWeavingAnimationProps {
  isProcessing: boolean;
  motifName: string;
}

/**
 * Animated storybook ("multik") cartoon illustrating Armenian carpet weaving
 * on a traditional vertical wooden loom (դազգահ) prior to and during order confirmation.
 */
export function LoomWeavingAnimation({
  isProcessing,
  motifName,
}: LoomWeavingAnimationProps) {
  const prefersReducedMotion = useReducedMotion();
  const cycleSpeed = isProcessing ? 1.35 : 2.3;

  return (
    <div className="rounded-xl bg-[#120609] border border-[#EFE4CE]/15 p-3.5 sm:p-4 overflow-hidden">
      <div className="flex flex-col sm:flex-row items-center gap-3.5">
        {/* Illustrated Cartoon Loom SVG */}
        <div className="relative w-40 h-32 sm:w-44 sm:h-36 shrink-0 rounded-lg bg-gradient-to-b from-[#1E0A0E] to-[#0B0406] border border-[#EFE4CE]/15 flex items-center justify-center overflow-hidden">
          <svg
            viewBox="0 0 220 170"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full h-full"
            aria-hidden="true"
          >
            {/* Warm Workshop Glow */}
            <circle cx="110" cy="88" r="72" fill="#7C1524" fillOpacity="0.18" />

            {/* Wooden Vertical Loom Frame (Դազգահ) */}
            <rect x="26" y="14" width="12" height="146" rx="3" fill="#6E4023" stroke="#9C6540" strokeWidth="1.5" />
            <rect x="182" y="14" width="12" height="146" rx="3" fill="#6E4023" stroke="#9C6540" strokeWidth="1.5" />
            {/* Top & Bottom Loom Beams */}
            <rect x="20" y="16" width="180" height="11" rx="3" fill="#824E2D" stroke="#B2784F" strokeWidth="1.5" />
            <rect x="20" y="146" width="180" height="12" rx="3" fill="#5C341B" stroke="#9C6540" strokeWidth="1.5" />

            {/* Vertical Warp Threads (Հենք) */}
            {Array.from({ length: 13 }, (_, idx) => {
              const x = 48 + idx * 10.3;
              return (
                <line
                  key={x}
                  x1={x}
                  y1="27"
                  x2={x}
                  y2="146"
                  stroke="#EFE4CE"
                  strokeOpacity="0.45"
                  strokeWidth="1.2"
                />
              );
            })}

            {/* Already-Woven Carpet Base Rows */}
            <rect x="44" y="114" width="132" height="32" rx="2" fill="#5C0E17" />
            <rect x="44" y="124" width="132" height="10" fill="#7C1524" />
            <path
              d="M54 130 L64 122 L74 130 L64 138 Z M98 130 L110 120 L122 130 L110 140 Z M146 130 L156 122 L166 130 L156 138 Z"
              fill="#D4AF6A"
              fillOpacity="0.88"
            />
            {/* Carpet Border Zigzag */}
            <path
              d="M44 118 L54 114 L64 118 L74 114 L84 118 L94 114 L104 118 L114 114 L124 118 L134 114 L144 118 L154 114 L164 118 L176 114"
              stroke="#EFE4CE"
              strokeOpacity="0.8"
              strokeWidth="1.6"
              fill="none"
            />

            {/* Animated Growing Carpet Row */}
            <motion.rect
              x="44"
              y="102"
              width="132"
              height="12"
              rx="1.5"
              fill="#7C1524"
              initial={{ scaleX: 0.15, opacity: 0.7 }}
              animate={
                prefersReducedMotion
                  ? { scaleX: 1, opacity: 1 }
                  : { scaleX: [0.1, 1, 1, 0.1], opacity: [0.65, 1, 1, 0.65] }
              }
              transition={{
                duration: cycleSpeed * 2,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              style={{ transformOrigin: '44px 108px' }}
            />

            {/* Animated Golden Weave Diamonds Appearing */}
            <motion.path
              d="M66 108 L74 103 L82 108 L74 113 Z M102 108 L110 103 L118 108 L110 113 Z M138 108 L146 103 L154 108 L146 113 Z"
              fill="#EFE4CE"
              animate={
                prefersReducedMotion
                  ? { opacity: 0.9 }
                  : { opacity: [0.15, 0.95, 0.95, 0.15] }
              }
              transition={{
                duration: cycleSpeed * 2,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            />

            {/* Animated Weaver's Comb / Beater (Կտուց / Սանր) */}
            <motion.g
              animate={
                prefersReducedMotion
                  ? { y: 0 }
                  : { y: [0, 0, 12, 0] }
              }
              transition={{
                duration: cycleSpeed,
                times: [0, 0.55, 0.78, 1],
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            >
              <rect x="78" y="64" width="64" height="10" rx="4" fill="#949873" stroke="#EFE4CE" strokeWidth="1.2" />
              {[86, 94, 102, 110, 118, 126, 134].map((tx) => (
                <line key={tx} x1={tx} y1="74" x2={tx} y2="84" stroke="#EFE4CE" strokeWidth="1.8" strokeLinecap="round" />
              ))}
              {/* Cartoon Weaver Hand Holding Comb */}
              <circle cx="110" cy="60" r="6.5" fill="#E8C3A4" stroke="#9C6540" strokeWidth="1.2" />
            </motion.g>

            {/* Animated Wooden Shuttle (Մաքոք) Gliding Back & Forth Across Warp */}
            <motion.g
              animate={
                prefersReducedMotion
                  ? { x: 0 }
                  : { x: [-48, 48, -48] }
              }
              transition={{
                duration: cycleSpeed * 1.4,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            >
              {/* Trailing Crimson Thread Behind Shuttle */}
              <line
                x1="88"
                y1="96"
                x2="132"
                y2="96"
                stroke="#B82136"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              {/* Wooden Boat-Shaped Shuttle */}
              <path
                d="M90 96 Q110 86 130 96 Q110 106 90 96 Z"
                fill="#D4AF6A"
                stroke="#4A2A15"
                strokeWidth="1.5"
              />
              <ellipse cx="110" cy="96" rx="9" ry="3.5" fill="#961A2C" />
              {/* Little Cartoon Hand Guiding Shuttle */}
              <circle cx="110" cy="103" r="4.5" fill="#E8C3A4" stroke="#9C6540" strokeWidth="1" />
            </motion.g>
          </svg>
        </div>

        {/* Cartoon Caption & Progress State */}
        <div className="flex-1 min-w-0 space-y-1.5 text-center sm:text-left">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-[#7C1524]/35 border border-[#7C1524] text-[10px] font-mono text-[#EFE4CE]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#949873] animate-pulse" />
            <span>
              {isProcessing
                ? 'Դազգահի վրա պատվերը հյուսվում է...'
                : 'Արհեստանոցի դազգահը պատրաստ է'}
            </span>
          </div>

          <h4 className="font-serif text-sm sm:text-base text-[#EFE4CE]">
            {isProcessing
              ? `Գորգագործը հյուսում է «${motifName}» նախշը և պատրաստում PDF-ը`
              : `Մինչ հաստատեք՝ տեսեք, ինչպես է «${motifName}» նախշը հյուսվում դազգահի վրա`}
          </h4>

          <p className="text-[11px] text-[#B8ACA0] leading-snug">
            Հաստատելուց անմիջապես հետո Ձեր ձեռագիր նախշի PDF փաստաթուղթն ու պատվերի տվյալները կուղարկվեն արհեստանոցի պատվերների բաժին։
          </p>
        </div>
      </div>
    </div>
  );
}
