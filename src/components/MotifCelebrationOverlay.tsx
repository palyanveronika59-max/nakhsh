import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { RotateCw, Sparkles } from 'lucide-react';
import { MotifType } from '../data/catalog';
import { OrnamentVector } from './OrnamentVector';

interface MotifCelebrationOverlayProps {
  motifId: MotifType;
  motifName: string;
  celebrationKey: number;
  visible: boolean;
  onComplete?: () => void;
}

/**
 * Geometric Armenian carpet-style Bee SVG with independently fluttering wings.
 */
function CarpetBeeGraphic({ reducedMotion }: { reducedMotion: boolean | null }) {
  return (
    <svg
      viewBox="0 0 120 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-24 h-20 sm:w-32 sm:h-28 drop-shadow-[0_10px_24px_rgba(0,0,0,0.75)]"
      aria-hidden="true"
    >
      {/* Left Fluttering Wing */}
      <motion.g
        style={{ transformOrigin: '56px 46px' }}
        animate={
          reducedMotion
            ? { rotate: 0 }
            : { rotate: [-14, 26, -18, 24, -14], scaleY: [1, 0.72, 1, 0.78, 1] }
        }
        transition={{
          duration: 0.24,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      >
        <path
          d="M55 46 L26 20 L16 34 L34 50 Z"
          fill="#EFE4CE"
          fillOpacity="0.28"
          stroke="#EFE4CE"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path d="M51 43 L28 29" stroke="#949873" strokeWidth="1.2" strokeOpacity="0.8" />
      </motion.g>

      {/* Right Fluttering Wing */}
      <motion.g
        style={{ transformOrigin: '64px 46px' }}
        animate={
          reducedMotion
            ? { rotate: 0 }
            : { rotate: [14, -26, 18, -24, 14], scaleY: [1, 0.72, 1, 0.78, 1] }
        }
        transition={{
          duration: 0.24,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      >
        <path
          d="M65 46 L94 20 L104 34 L86 50 Z"
          fill="#EFE4CE"
          fillOpacity="0.28"
          stroke="#EFE4CE"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path d="M69 43 L92 29" stroke="#949873" strokeWidth="1.2" strokeOpacity="0.8" />
      </motion.g>

      {/* Lower Translucent Wing Accents */}
      <path
        d="M54 54 L32 62 L38 72 L56 62 Z"
        fill="#D4AF6A"
        fillOpacity="0.22"
        stroke="#949873"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M66 54 L88 62 L82 72 L64 62 Z"
        fill="#D4AF6A"
        fillOpacity="0.22"
        stroke="#949873"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />

      {/* Geometric Diamond Bee Body (Armenian Carpet Lattice Style) */}
      <polygon
        points="60,24 74,48 60,82 46,48"
        fill="#7C1524"
        stroke="#EFE4CE"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />

      {/* Golden Honey Stripes Across Abdomen */}
      <polygon points="50,52 70,52 68,60 52,60" fill="#D4AF6A" />
      <polygon points="53,65 67,65 64,72 56,72" fill="#EFE4CE" fillOpacity="0.9" />

      {/* Head Crown & Antennae */}
      <circle cx="60" cy="27" r="6.5" fill="#1C080B" stroke="#D4AF6A" strokeWidth="1.8" />
      <path
        d="M56 22 L48 11 L43 13 M64 22 L72 11 L77 13"
        stroke="#D4AF6A"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="43" cy="13" r="2" fill="#EFE4CE" />
      <circle cx="77" cy="13" r="2" fill="#EFE4CE" />
    </svg>
  );
}

/**
 * Flight stage rendered inside the drawing canvas / studio stage right after sending.
 * Specifically features an animated bee emerging and flying for the Meghvabuyn motif,
 * and tailored heritage animations for all other Armenian carpet motifs.
 */
export function MotifCelebrationOverlay({
  motifId,
  motifName,
  celebrationKey,
  visible,
  onComplete,
}: MotifCelebrationOverlayProps) {
  const prefersReducedMotion = useReducedMotion();

  if (!visible) return null;

  return (
    <AnimatePresence>
      <motion.div
        key={celebrationKey}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.35 }}
        className="pointer-events-none absolute inset-0 z-30 overflow-hidden rounded-xl"
        aria-live="polite"
      >
        {/* Subtle Warm Aura Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.6, 0.35, 0] }}
          transition={{ duration: 4.4, times: [0, 0.15, 0.75, 1] }}
          onAnimationComplete={onComplete}
          className="absolute inset-0 bg-gradient-to-tr from-[#7C1524]/30 via-[#D4AF6A]/10 to-transparent"
        />

        {motifId === 'meghvabuyn' ? (
          <>
            {/* Glowing Golden Honeycomb Pulse at Center */}
            <svg
              viewBox="0 0 200 200"
              className="absolute inset-0 w-full h-full"
              aria-hidden="true"
            >
              <motion.polygon
                points="100,66 128,82 128,116 100,132 72,116 72,82"
                fill="#D4AF6A"
                fillOpacity="0.12"
                stroke="#D4AF6A"
                strokeWidth="2.4"
                initial={{ scale: 0.85, opacity: 0 }}
                animate={
                  prefersReducedMotion
                    ? { scale: 1, opacity: 0.8 }
                    : { scale: [0.85, 1.08, 1], opacity: [0, 0.95, 0.4] }
                }
                transition={{ duration: 2.2, ease: 'easeOut' }}
                style={{ transformOrigin: '100px 100px' }}
              />

              {/* Curved Dotted Golden Flight Trail */}
              <motion.path
                d="M 100 102 C 62 125, 36 74, 72 48 C 110 22, 164 62, 136 112 C 112 152, 154 156, 192 22"
                fill="none"
                stroke="#D4AF6A"
                strokeWidth="2.2"
                strokeDasharray="4 6"
                strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={
                  prefersReducedMotion
                    ? { pathLength: 1, opacity: 0.5 }
                    : { pathLength: [0, 1], opacity: [0, 0.85, 0.25] }
                }
                transition={{ duration: 3.8, ease: [0.22, 1, 0.36, 1] }}
              />
            </svg>

            {/* Sparkle Pollen Particles */}
            {!prefersReducedMotion &&
              [
                { left: '48%', top: '48%', delay: 0.25 },
                { left: '34%', top: '36%', delay: 0.7 },
                { left: '54%', top: '24%', delay: 1.2 },
                { left: '70%', top: '44%', delay: 1.75 },
                { left: '76%', top: '22%', delay: 2.3 },
              ].map((dot, idx) => (
                <motion.div
                  key={idx}
                  style={{ left: dot.left, top: dot.top }}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{
                    scale: [0, 1.4, 0],
                    opacity: [0, 1, 0],
                    y: [0, -14],
                  }}
                  transition={{ duration: 1.1, delay: dot.delay, ease: 'easeOut' }}
                  className="absolute w-2 h-2 rounded-full bg-[#D4AF6A] shadow-[0_0_10px_#D4AF6A]"
                />
              ))}

            {/* Animated Flying Carpet Bee */}
            <motion.div
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
              initial={{ x: 0, y: 12, scale: 0.35, rotate: -10, opacity: 0 }}
              animate={
                prefersReducedMotion
                  ? { x: 0, y: -14, scale: 1, rotate: 0, opacity: 1 }
                  : {
                      x: [0, -78, -46, 56, 78, 36, 160],
                      y: [12, 24, -68, -86, 8, 52, -165],
                      scale: [0.4, 1.08, 1.15, 1.05, 1, 0.95, 0.55],
                      rotate: [-12, -28, 34, 48, 128, 28, 42],
                      opacity: [0, 1, 1, 1, 1, 1, 0],
                    }
              }
              transition={{
                duration: 4.1,
                times: [0, 0.16, 0.34, 0.54, 0.72, 0.85, 1],
                ease: 'easeInOut',
              }}
            >
              <CarpetBeeGraphic reducedMotion={prefersReducedMotion} />
            </motion.div>
          </>
        ) : (
          /* Celebratory Living Ornament Animation for the other 6 Motifs */
          <div className="absolute inset-0 flex items-center justify-center">
            <motion.div
              initial={{ scale: 0.6, opacity: 0, rotate: -10 }}
              animate={
                prefersReducedMotion
                  ? { scale: 1, opacity: 0.85, rotate: 0 }
                  : {
                      scale: [0.65, 1.08, 1.0, 1.18],
                      opacity: [0, 0.95, 0.85, 0],
                      rotate: [0, 8, -4, 12],
                    }
              }
              transition={{ duration: 3.8, ease: [0.16, 1, 0.3, 1] }}
              className="w-48 h-48 rounded-full border border-[#D4AF6A]/45 bg-[#7C1524]/25 backdrop-blur-xs flex items-center justify-center shadow-[0_0_55px_rgba(212,175,106,0.35)]"
            >
              <OrnamentVector motif={motifId} className="w-36 h-36" />
            </motion.div>
          </div>
        )}

        {/* Top Floating Celebration Pill */}
        <motion.div
          initial={{ y: -12, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -8, opacity: 0 }}
          transition={{ duration: 0.35 }}
          className="absolute top-3 inset-x-3 flex justify-center"
        >
          <div className="px-3.5 py-1.5 rounded-full bg-black/80 border border-[#D4AF6A]/55 text-[11px] sm:text-xs font-medium text-[#EFE4CE] inline-flex items-center gap-2 shadow-xl">
            <Sparkles className="w-3.5 h-3.5 text-[#D4AF6A] shrink-0" />
            <span>
              {motifId === 'meghvabuyn'
                ? 'Շնորհակալություն պատվերի համար · Մեղուն թռավ Ձեր էսքիզից'
                : `Շնորհակալություն պատվերի համար · «${motifName}» նախշը կենդանացավ`}
            </span>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

/**
 * Compact interactive badge inside the confirmation card showing a miniature
 * hovering carpet bee (for meghvabuyn) and a replay button for the flight animation.
 */
export function MotifFlyReplayButton({
  motifId,
  onReplay,
}: {
  motifId: MotifType;
  onReplay: () => void;
}) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <button
      type="button"
      onClick={onReplay}
      className="px-3 py-1.5 rounded-lg bg-[#D4AF6A]/15 hover:bg-[#D4AF6A]/25 border border-[#D4AF6A]/50 text-[11px] font-medium text-[#EFE4CE] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors"
    >
      {motifId === 'meghvabuyn' ? (
        <motion.span
          animate={
            prefersReducedMotion
              ? undefined
              : { y: [0, -2.5, 0], rotate: [-4, 4, -4] }
          }
          transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
          className="inline-flex"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="w-3.5 h-3.5 text-[#D4AF6A]"
            aria-hidden="true"
          >
            <path
              d="M12 6 L15 12 L12 19 L9 12 Z"
              fill="#D4AF6A"
              stroke="currentColor"
              strokeWidth="1.2"
            />
            <path
              d="M10 11 L4 7 L5 13 Z M14 11 L20 7 L19 13 Z"
              stroke="#EFE4CE"
              strokeWidth="1.2"
            />
          </svg>
        </motion.span>
      ) : (
        <RotateCw className="w-3.5 h-3.5 text-[#D4AF6A]" />
      )}
      <span>
        {motifId === 'meghvabuyn' ? 'Կրկին թռցնել մեղուն' : 'Կրկնել անիմացիան'}
      </span>
    </button>
  );
}
