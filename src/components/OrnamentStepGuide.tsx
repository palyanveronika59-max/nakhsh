import { motion, useReducedMotion } from 'motion/react';
import { Pause, Play } from 'lucide-react';
import { MotifType } from '../data/catalog';

export interface MotifDrawingStep {
  title: string;
  tip: string;
  paths: string[];
  markers?: { x: number; y: number }[];
}

export const MOTIF_DRAWING_STEPS: Record<MotifType, MotifDrawingStep[]> = {
  arevagorg: [
    {
      title: 'Կենտրոնական շրջան',
      tip: 'Կտավի մեջտեղում գծեք հավասար շրջան՝ արևի միջուկի համար։',
      paths: ['M 100 78 A 22 22 0 1 0 100 122 A 22 22 0 1 0 100 78 Z'],
      markers: [{ x: 100, y: 100 }],
    },
    {
      title: 'Շեղանկյուն շրջանակ',
      tip: 'Շրջանի շուրջը միացրեք 4 կետերը՝ վերև, աջ, ներքև, ձախ՝ ստանալով շեղանկյուն։',
      paths: ['M 100 56 L 144 100 L 100 144 L 56 100 Z'],
      markers: [
        { x: 100, y: 56 },
        { x: 144, y: 100 },
        { x: 100, y: 144 },
        { x: 56, y: 100 },
      ],
    },
    {
      title: 'Արևի 12 ճառագայթ',
      tip: 'Կենտրոնից դեպի դուրս ձգեք հավասար հեռավորությամբ ուղիղ ճառագայթներ։',
      paths: [
        'M 100 32 V 56 M 100 144 V 168 M 32 100 H 56 M 144 100 H 168',
        'M 52 52 L 68 68 M 148 52 L 132 68 M 52 148 L 68 132 M 148 148 L 132 132',
        'M 68 42 L 77 58 M 132 42 L 123 58 M 42 68 L 58 77 M 158 68 L 142 77',
      ],
    },
    {
      title: 'Ներքին 8-թև աստղ',
      tip: 'Ավարտեք նախշը՝ կենտրոնական շրջանի ներսում գծելով փոքր խաչաձև աստղ։',
      paths: ['M 100 84 L 106 96 L 116 100 L 106 104 L 100 116 L 94 104 L 84 100 L 94 96 Z'],
    },
  ],
  kenats: [
    {
      title: 'Ծառի բունն ու արմատը',
      tip: 'Մեջտեղով տարեք ուղղահայաց առանցք և ներքևում ավելացրեք կամարաձև արմատ։',
      paths: ['M 100 168 V 46', 'M 80 166 Q 100 152 120 166'],
      markers: [{ x: 100, y: 168 }, { x: 100, y: 46 }],
    },
    {
      title: 'Ստորին մեծ ճյուղեր',
      tip: 'Բնի ստորին մասից երկու կողմ հավասար ճյուղեր ձգեք վերև՝ թեք անկյունով։',
      paths: ['M 100 138 L 62 114 L 52 94', 'M 100 138 L 138 114 L 148 94'],
    },
    {
      title: 'Վերին ճյուղեր և գագաթ',
      tip: 'Կրկնեք ավելի կարճ զույգ ճյուղերով բնի միջին և վերին հատվածներում։',
      paths: [
        'M 100 106 L 68 82 L 60 62',
        'M 100 106 L 132 82 L 140 62',
        'M 100 76 L 78 54 M 100 76 L 122 54',
      ],
    },
    {
      title: 'Պտուղներ և բողբոջներ',
      tip: 'Յուրաքանչյուր ճյուղի ծայրին և գագաթին նկարեք փոքր շրջանակ-պտուղ։',
      paths: [
        'M 52 83 A 7 7 0 1 0 52 97 A 7 7 0 1 0 52 83 Z',
        'M 148 83 A 7 7 0 1 0 148 97 A 7 7 0 1 0 148 83 Z',
        'M 60 51 A 7 7 0 1 0 60 65 A 7 7 0 1 0 60 51 Z',
        'M 140 51 A 7 7 0 1 0 140 65 A 7 7 0 1 0 140 51 Z',
        'M 100 33 A 7 7 0 1 0 100 47 A 7 7 0 1 0 100 33 Z',
      ],
    },
  ],
  khachadzev: [
    {
      title: 'Հիմնական խաչի առանցք',
      tip: 'Գծեք ուղիղ հավասարաթև խաչ՝ որպես նախշի ամուր կմախք։',
      paths: ['M 92 52 H 108 V 92 H 148 V 108 H 108 V 148 H 92 V 108 H 52 V 92 H 92 Z'],
    },
    {
      title: 'Աստիճանավոր արտաքին եզր',
      tip: 'Ներքին խաչի շուրջը պտտեք աստիճանաձև եզրագիծը՝ սիմետրիկ անկյուններով։',
      paths: [
        'M 84 36 H 116 V 64 H 136 V 84 H 164 V 116 H 136 V 136 H 116 V 164 H 84 V 136 H 64 V 116 H 36 V 84 H 64 V 64 H 84 Z',
      ],
    },
    {
      title: 'Կենտրոնական զարդամիջուկ',
      tip: 'Խաչի հատման կենտրոնում ընդգծեք փոքր քառակուսի կամ շեղանկյուն։',
      paths: ['M 100 90 L 110 100 L 100 110 L 90 100 Z'],
    },
    {
      title: 'Չորս անկյունի շեղանկյուններ',
      tip: 'Դատարկ չորս անկյուններում ավելացրեք փոքր շեղանկյուն պահպանակներ։',
      paths: [
        'M 48 38 L 58 48 L 48 58 L 38 48 Z',
        'M 152 38 L 162 48 L 152 58 L 142 48 Z',
        'M 48 142 L 58 152 L 48 162 L 38 152 Z',
        'M 152 142 L 162 152 L 152 162 L 142 152 Z',
      ],
    },
  ],
  khoranagorg: [
    {
      title: 'Արտաքին խորանաձև կամար',
      tip: 'Երկու կողքից բարձրացրեք ուղղահայաց սյուներ և վերևում միացրեք սրածայր կամարով։',
      paths: ['M 52 162 V 88 L 76 62 L 100 38 L 124 62 L 148 88 V 162 Z'],
    },
    {
      title: 'Ներքին սյուներ և թաղ',
      tip: 'Արտաքին կամարից ներս գծեք երկրորդ՝ ավելի նեղ խորանաձև կամար։',
      paths: ['M 68 162 V 96 L 100 60 L 132 96 V 162'],
    },
    {
      title: 'Կախված կանթեղ',
      tip: 'Գագաթից ներքև իջեցրեք կարճ գիծ և կախեք շեղանկյուն կանթեղը։',
      paths: ['M 100 60 V 90', 'M 100 90 L 116 112 L 100 134 L 84 112 Z'],
    },
    {
      title: 'Երկու վերին վարդյակ',
      tip: 'Կամարի աջ և ձախ վերին անկյուններում ավելացրեք փոքր կլոր վարդյակներ։',
      paths: [
        'M 52 41 A 7 7 0 1 0 52 55 A 7 7 0 1 0 52 41 Z',
        'M 148 41 A 7 7 0 1 0 148 55 A 7 7 0 1 0 148 41 Z',
      ],
    },
  ],
  meghvabuyn: [
    {
      title: 'Կենտրոնական վեցանկյուն բջիջ',
      tip: 'Սկսեք մեջտեղից՝ նկարելով հավասար կողմերով կանգուն վեցանկյուն։',
      paths: ['M 100 66 L 128 82 L 128 116 L 100 132 L 72 116 L 72 82 Z'],
    },
    {
      title: 'Վերին և ստորին բջիջներ',
      tip: 'Վեցանկյան վերևից և ներքևից կցեք երկու նմանատիպ մեղրահացի բջիջ։',
      paths: [
        'M 72 82 L 72 50 L 100 34 L 128 50 L 128 82',
        'M 72 116 L 72 148 L 100 164 L 128 148 L 128 116',
      ],
    },
    {
      title: 'Կողային բջիջների թևեր',
      tip: 'Ձախ և աջ կողմերից բացեք կողային վեցանկյուն թևիկները։',
      paths: ['M 72 66 L 44 82 V 116 L 72 100', 'M 128 66 L 156 82 V 116 L 128 100'],
    },
    {
      title: 'Ոճավորված մեղու կենտրոնում',
      tip: 'Մեջտեղի բջջի ներսում նկարեք շեղանկյուն մարմնով ու թևիկներով մեղու։',
      paths: ['M 100 84 L 110 99 L 100 114 L 90 99 Z', 'M 86 96 L 78 88 M 114 96 L 122 88'],
    },
  ],
  proshaberd: [
    {
      title: 'Ամրոցային ուղղորդող առանցք',
      tip: 'Կտավի մեջտեղում գծեք թեթև խաչաձև ուղղորդող գծեր՝ համաչափության համար։',
      paths: ['M 100 32 V 168', 'M 52 100 H 148'],
    },
    {
      title: 'Ներքին ամրոցային վահան',
      tip: 'Կենտրոնի շուրջը գծեք ատամնավոր կողմերով շեղանկյուն ամրոցը։',
      paths: ['M 100 54 L 126 80 L 114 92 L 128 106 L 100 134 L 72 106 L 86 92 L 74 80 Z'],
    },
    {
      title: 'Արտաքին բերդապարիսպ',
      tip: 'Կրկնեք նույն ատամնավոր ձևը ավելի լայն արտաքին եզրագծով։',
      paths: [
        'M 100 32 L 124 56 L 118 62 L 144 88 L 136 96 L 148 108 L 124 132 L 130 138 L 100 168 L 70 138 L 76 132 L 52 108 L 64 96 L 56 88 L 82 62 L 76 56 Z',
      ],
    },
    {
      title: 'Միջնաբերդի միջուկ',
      tip: 'Կենտրոնում ավելացրեք ամուր շեղանկյուն միջնաբերդը։',
      paths: ['M 100 84 L 116 100 L 100 116 L 84 100 Z'],
    },
  ],
  lori_pambak: [
    {
      title: 'Մեծ արտաքին շեղանկյուն',
      tip: 'Միացրեք չորս գլխավոր ծայրակետերը՝ ստանալով մեծ շեղանկյուն շրջանակ։',
      paths: ['M 100 32 L 168 100 L 100 168 L 32 100 Z'],
    },
    {
      title: 'Ներքին երկրորդ շեղանկյուն',
      tip: 'Մեծ շեղանկյան ներսում գծեք ևս մեկ համաչափ շեղանկյուն։',
      paths: ['M 100 52 L 148 100 L 100 148 L 52 100 Z'],
    },
    {
      title: 'Կենտրոնական ոճավորված խաչ',
      tip: 'Մեջտեղում նկարեք հաստ թևերով երկրաչափական խաչ։',
      paths: ['M 93 74 H 107 V 93 H 126 V 107 H 107 V 126 H 93 V 107 H 74 V 93 H 93 Z'],
    },
    {
      title: 'Անկյունային աստիճաններ',
      tip: 'Չորս արտաքին անկյուններում ավելացրեք L-աձև ավանդական փակագծեր։',
      paths: [
        'M 42 42 H 68 V 68',
        'M 158 42 H 132 V 68',
        'M 42 158 H 68 V 132',
        'M 158 158 H 132 V 132',
      ],
    },
  ],
};

interface OrnamentStepGuideProps {
  motif: MotifType;
  motifName: string;
  activeStep: number;
  isPlayingSteps: boolean;
  onSelectStep: (stepIndex: number) => void;
  onTogglePlay: () => void;
}

export function OrnamentStepGuide({
  motif,
  motifName,
  activeStep,
  isPlayingSteps,
  onSelectStep,
  onTogglePlay,
}: OrnamentStepGuideProps) {
  const steps = MOTIF_DRAWING_STEPS[motif] ?? MOTIF_DRAWING_STEPS.arevagorg;
  const safeStep = Math.min(Math.max(activeStep, 0), steps.length - 1);
  const current = steps[safeStep];
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="rounded-2xl bg-black/30 backdrop-blur-md border border-[#EFE4CE]/15 p-3.5 sm:p-5 space-y-3.5 sm:space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-[10px] sm:text-[11px] font-medium text-[#949873]">
            Օրինակ և հեշտ կրկնելու քայլեր
          </p>
          <h3 className="font-serif text-base sm:text-xl text-[#EFE4CE]">
            {motifName}
          </h3>
        </div>

        <button
          type="button"
          onClick={onTogglePlay}
          className="px-2.5 py-1.5 sm:px-3 sm:py-1.5 rounded-lg bg-[#7C1524] hover:bg-[#961A2C] text-[#EFE4CE] text-[10px] sm:text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          {isPlayingSteps ? (
            <>
              <Pause className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              <span>Դադարեցնել</span>
            </>
          ) : (
            <>
              <Play className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              <span>Ցույց տալ քայլ առ քայլ</span>
            </>
          )}
        </button>
      </div>

      {/* Side-by-side Step Drawing Diagram + Step Selector */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5 sm:gap-4 items-center">
        <div className="sm:col-span-5 flex items-center justify-center rounded-xl bg-[#0B0406] border border-[#EFE4CE]/15 p-3 aspect-square max-w-[200px] sm:max-w-none mx-auto w-full">
          <svg
            viewBox="0 0 200 200"
            fill="none"
            className="w-full h-full"
            role="img"
            aria-label={`${motifName} — քայլ ${safeStep + 1}`}
          >
            {/* Subtle square grid inside reference diagram */}
            <line x1="100" y1="16" x2="100" y2="184" stroke="#EFE6D5" strokeOpacity="0.1" strokeDasharray="3 4" />
            <line x1="16" y1="100" x2="184" y2="100" stroke="#EFE6D5" strokeOpacity="0.1" strokeDasharray="3 4" />
            <rect x="20" y="20" width="160" height="160" stroke="#D4AF6A" strokeOpacity="0.24" strokeWidth="1" />

            {/* All steps: future dashed faint, previous steady gold, active bright animated cream */}
            {steps.map((step, sIdx) => {
              const isDone = sIdx < safeStep;
              const isCurrent = sIdx === safeStep;

              return step.paths.map((d, pIdx) =>
                isCurrent && !prefersReducedMotion ? (
                  <motion.path
                    key={`${motif}-${sIdx}-${pIdx}-${safeStep}`}
                    d={d}
                    stroke="#EFE6D5"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: 0, opacity: 0.4 }}
                    animate={{ pathLength: 1, opacity: 1 }}
                    transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
                  />
                ) : (
                  <path
                    key={`${motif}-${sIdx}-${pIdx}`}
                    d={d}
                    stroke={isCurrent ? '#EFE6D5' : isDone ? '#D4AF6A' : '#EFE6D5'}
                    strokeOpacity={isCurrent ? 1 : isDone ? 0.75 : 0.18}
                    strokeWidth={isCurrent ? 2.5 : isDone ? 1.8 : 1.1}
                    strokeDasharray={!isDone && !isCurrent ? '3 4' : undefined}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )
              );
            })}

            {current.markers?.map((pt, idx) => (
              <circle
                key={idx}
                cx={pt.x}
                cy={pt.y}
                r="3.2"
                fill="#A61F33"
                stroke="#EFE6D5"
                strokeWidth="1"
              />
            ))}
          </svg>
        </div>

        <div className="sm:col-span-7 space-y-2">
          {steps.map((step, idx) => {
            const active = idx === safeStep;
            const passed = idx < safeStep;
            return (
              <button
                key={step.title}
                type="button"
                onClick={() => onSelectStep(idx)}
                className={`w-full text-left px-3 py-2 rounded-xl border transition-colors cursor-pointer flex items-start gap-2.5 ${
                  active
                    ? 'bg-[#7C1524]/45 border-[#961A2C] text-[#EFE4CE]'
                    : passed
                      ? 'bg-[#949873]/18 border-[#949873]/40 text-[#EFE4CE]'
                      : 'bg-black/28 border-[#EFE4CE]/12 text-[#B8ACA0] hover:border-[#EFE4CE]/28 hover:text-[#EFE4CE]'
                }`}
              >
                <span
                  className={`font-mono tabular-nums text-[10px] sm:text-xs font-semibold px-1.5 py-0.5 rounded-md shrink-0 ${
                    active
                      ? 'bg-[#EFE4CE] text-black'
                      : passed
                        ? 'bg-[#949873] text-black'
                        : 'bg-black/45 text-[#EFE4CE] border border-[#EFE4CE]/15'
                  }`}
                >
                  {idx + 1}
                </span>
                <div className="min-w-0">
                  <div className="text-[11px] sm:text-xs font-medium leading-tight">
                    {step.title}
                  </div>
                  {active && (
                    <p className="mt-1 text-[10px] sm:text-[11px] text-[#EFE4CE]/85 leading-snug">
                      {step.tip}
                    </p>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

interface MotifTraceOverlayProps {
  motif: MotifType;
  activeStep: number;
}

export function MotifTraceOverlay({ motif, activeStep }: MotifTraceOverlayProps) {
  const steps = MOTIF_DRAWING_STEPS[motif] ?? MOTIF_DRAWING_STEPS.arevagorg;
  const safeStep = Math.min(Math.max(activeStep, 0), steps.length - 1);

  return (
    <svg
      viewBox="0 0 200 200"
      fill="none"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 w-full h-full select-none"
    >
      <line x1="100" y1="12" x2="100" y2="188" stroke="#EFE4CE" strokeOpacity="0.1" strokeDasharray="4 4" />
      <line x1="12" y1="100" x2="188" y2="100" stroke="#EFE4CE" strokeOpacity="0.1" strokeDasharray="4 4" />
      {steps.map((step, idx) =>
        step.paths.map((d, pIdx) => (
          <path
            key={`${idx}-${pIdx}`}
            d={d}
            stroke={idx === safeStep ? '#EFE4CE' : '#949873'}
            strokeOpacity={idx === safeStep ? 0.38 : 0.16}
            strokeWidth={idx === safeStep ? 2.4 : 1.5}
            strokeDasharray={idx === safeStep ? '5 4' : '2 4'}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ))
      )}
    </svg>
  );
}
