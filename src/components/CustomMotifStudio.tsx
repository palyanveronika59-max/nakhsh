import {
  FormEvent,
  PointerEvent as ReactPointerEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import { motion } from 'motion/react';
import {
  CheckCircle2,
  Download,
  Eraser,
  Eye,
  EyeOff,
  FileText,
  Loader2,
  Send,
  Undo2,
  X,
} from 'lucide-react';
import { MOTIF_OPTIONS, MotifType } from '../data/catalog';
import {
  SketchItemType,
  submitCustomSketchToFirestore,
} from '../firebase';
import {
  MOTIF_DRAWING_STEPS,
  MotifTraceOverlay,
  OrnamentStepGuide,
} from './OrnamentStepGuide';
import {
  MotifCelebrationOverlay,
  MotifFlyReplayButton,
} from './MotifCelebrationOverlay';
import { LoomWeavingAnimation } from './LoomWeavingAnimation';
import {
  buildOrderSummaryText,
  generateSketchOrderPdf,
} from '../utils/sketchOrderPdf';

interface StrokePoint {
  x: number;
  y: number;
}

interface CanvasStroke {
  points: StrokePoint[];
  color: string;
  width: number;
}

const CANVAS_SIZE = 560;

const ITEM_OPTIONS: {
  id: SketchItemType;
  label: string;
  hint: string;
}[] = [
  { id: 'Պայուսակ', label: 'Պայուսակ', hint: 'Կտավե կամ կաշվե' },
  { id: 'Գլխարկ', label: 'Գլխարկ', hint: 'Բերետ կամ կեպի' },
  { id: 'Շոր', label: 'Շոր', hint: 'Զգեստ, ժակետ, շապիկ' },
  { id: 'Շալ', label: 'Շալ', hint: 'Քաշմիրե շալ կամ գոտի' },
];

const THREAD_COLORS = [
  { id: 'crimson', label: 'Որդան կարմիր', value: '#B82136' },
  { id: 'cream', label: 'Փղոսկր', value: '#EFE4CE' },
  { id: 'gold', label: 'Ոսկեգույն', value: '#D4AF6A' },
  { id: 'sage', label: 'Ձիթապտուղ', value: '#949873' },
];

const BRUSH_WIDTHS = [
  { label: 'Բարակ', value: 4 },
  { label: 'Միջին', value: 7 },
  { label: 'Խիտ', value: 12 },
];

function ItemSilhouetteIcon({
  type,
  className = 'w-6 h-6',
}: {
  type: SketchItemType;
  className?: string;
}) {
  if (type === 'Պայուսակ') {
    return (
      <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
        <path
          d="M12 13V10C12 6.8 14.6 5 18 5C21.4 5 24 6.8 24 10V13"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M7 13H29L30.5 29.5C30.6 30.6 29.7 31.5 28.6 31.5H7.4C6.3 31.5 5.4 30.6 5.5 29.5L7 13Z"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (type === 'Գլխարկ') {
    return (
      <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
        <path
          d="M8 22C8 14.5 12.2 10 18 10C23.8 10 28 14.5 28 22"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M4.5 23.5C8.5 21.5 27.5 21.5 31.5 23.5C30 26 25 27.2 18 27.2C11 27.2 6 26 4.5 23.5Z"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (type === 'Շոր') {
    return (
      <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
        <path
          d="M13 6L18 9L23 6L28 11L25 16L23.5 14.8V30.5H12.5V14.8L11 16L8 11L13 6Z"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
      <path
        d="M9 9H27L25 27H11L9 9Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M12 27V31M16 27V31M20 27V31M24 27V31"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function drawStrokesToContext(
  ctx: CanvasRenderingContext2D,
  strokes: CanvasStroke[],
  width: number,
  height: number,
  fillBackground?: string
) {
  ctx.clearRect(0, 0, width, height);
  if (fillBackground) {
    ctx.fillStyle = fillBackground;
    ctx.fillRect(0, 0, width, height);

    ctx.strokeStyle = 'rgba(239, 228, 206, 0.08)';
    ctx.lineWidth = 1;
    ctx.strokeRect(14, 14, width - 28, height - 28);
  }

  for (const stroke of strokes) {
    if (stroke.points.length === 0) continue;
    ctx.strokeStyle = stroke.color;
    ctx.fillStyle = stroke.color;
    ctx.lineWidth = stroke.width;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (stroke.points.length === 1) {
      ctx.beginPath();
      ctx.arc(
        stroke.points[0].x,
        stroke.points[0].y,
        stroke.width / 2,
        0,
        Math.PI * 2
      );
      ctx.fill();
      continue;
    }

    ctx.beginPath();
    ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
    for (let i = 1; i < stroke.points.length - 1; i++) {
      const midX = (stroke.points[i].x + stroke.points[i + 1].x) / 2;
      const midY = (stroke.points[i].y + stroke.points[i + 1].y) / 2;
      ctx.quadraticCurveTo(stroke.points[i].x, stroke.points[i].y, midX, midY);
    }
    const last = stroke.points[stroke.points.length - 1];
    ctx.lineTo(last.x, last.y);
    ctx.stroke();
  }
}

export function CustomMotifStudio() {
  const [selectedItemType, setSelectedItemType] =
    useState<SketchItemType>('Պայուսակ');
  const [selectedMotif, setSelectedMotif] = useState<MotifType>('arevagorg');
  const [activeStep, setActiveStep] = useState(0);
  const [isPlayingSteps, setIsPlayingSteps] = useState(false);

  const [strokes, setStrokes] = useState<CanvasStroke[]>([]);
  const [livePreviewUrl, setLivePreviewUrl] = useState<string>('');
  const [brushColor, setBrushColor] = useState<string>(THREAD_COLORS[0].value);
  const [brushWidth, setBrushWidth] = useState<number>(BRUSH_WIDTHS[1].value);
  const [showTraceGuide, setShowTraceGuide] = useState(true);

  const [customerName, setCustomerName] = useState('');
  const [customerContact, setCustomerContact] = useState('');
  const [note, setNote] = useState('');

  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmittingOrder, setIsSubmittingOrder] = useState(false);

  const [savedSubmission, setSavedSubmission] = useState<{
    sketchId: string;
    sketchImage: string;
    itemType: SketchItemType;
    motifId: MotifType;
    motifName: string;
    customerName: string;
    customerContact: string;
    note: string;
    orderSummaryText: string;
    pdfDataUri?: string;
    pdfFilename?: string;
  } | null>(null);

  const [pendingOrderConfirm, setPendingOrderConfirm] = useState<{
    sketchImage: string;
    itemType: SketchItemType;
    motifId: MotifType;
    motifName: string;
    customerName: string;
    customerContact: string;
    note: string;
    orderSummaryText: string;
  } | null>(null);

  const [celebration, setCelebration] = useState<{
    motifId: MotifType;
    motifName: string;
    key: number;
    visible: boolean;
  } | null>(null);

  const confirmPanelRef = useRef<HTMLDivElement | null>(null);
  const canvasContainerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const activeStrokeRef = useRef<CanvasStroke | null>(null);
  const isDrawingRef = useRef(false);

  useEffect(() => {
    if (!pendingOrderConfirm) return;
    const raf = window.requestAnimationFrame(() => {
      confirmPanelRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    });
    return () => window.cancelAnimationFrame(raf);
  }, [pendingOrderConfirm]);

  const triggerCelebration = useCallback(
    (motifId: MotifType, motifName: string, scrollIntoCanvas = false) => {
      setCelebration((prev) => ({
        motifId,
        motifName,
        key: (prev?.key ?? 0) + 1,
        visible: true,
      }));
      if (scrollIntoCanvas) {
        canvasContainerRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
        });
      }
    },
    []
  );

  const motifLabel =
    MOTIF_OPTIONS.find((m) => m.id === selectedMotif)?.label ?? 'Արևագորգ';
  const totalSteps = (MOTIF_DRAWING_STEPS[selectedMotif] ?? []).length || 4;

  // Step-by-step auto playback
  useEffect(() => {
    if (!isPlayingSteps) return;
    const timer = window.setInterval(() => {
      setActiveStep((prev) => (prev + 1) % totalSteps);
    }, 2000);
    return () => window.clearInterval(timer);
  }, [isPlayingSteps, totalSteps]);

  // Reset step to 0 when motif changes
  useEffect(() => {
    setActiveStep(0);
    setIsPlayingSteps(false);
  }, [selectedMotif]);

  const redrawCanvas = useCallback(
    (strokeList: CanvasStroke[]) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      drawStrokesToContext(ctx, strokeList, CANVAS_SIZE, CANVAS_SIZE);
    },
    []
  );

  useEffect(() => {
    redrawCanvas(strokes);
    if (strokes.length === 0) {
      setLivePreviewUrl('');
      return;
    }
    const canvas = canvasRef.current;
    if (canvas) {
      setLivePreviewUrl(canvas.toDataURL('image/png'));
    }
  }, [strokes, redrawCanvas]);

  const getCanvasPoint = (e: ReactPointerEvent<HTMLCanvasElement>): StrokePoint => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * CANVAS_SIZE,
      y: ((e.clientY - rect.top) / rect.height) * CANVAS_SIZE,
    };
  };

  const handlePointerDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const point = getCanvasPoint(e);
    isDrawingRef.current = true;
    const newStroke: CanvasStroke = {
      points: [point],
      color: brushColor,
      width: brushWidth,
    };
    activeStrokeRef.current = newStroke;
    redrawCanvas([...strokes, newStroke]);
    if (formError) setFormError(null);
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || !activeStrokeRef.current) return;
    const point = getCanvasPoint(e);
    activeStrokeRef.current = {
      ...activeStrokeRef.current,
      points: [...activeStrokeRef.current.points, point],
    };
    redrawCanvas([...strokes, activeStrokeRef.current]);
  };

  const finishStroke = () => {
    if (!isDrawingRef.current || !activeStrokeRef.current) return;
    const finished = activeStrokeRef.current;
    activeStrokeRef.current = null;
    isDrawingRef.current = false;
    setStrokes((prev) => [...prev, finished]);
  };

  const handleUndo = () => {
    setStrokes((prev) => prev.slice(0, -1));
  };

  const handleClearCanvas = () => {
    setStrokes([]);
    setSavedSubmission(null);
  };

  const exportFinalSketchDataUrl = (): string => {
    const offscreen = document.createElement('canvas');
    offscreen.width = CANVAS_SIZE;
    offscreen.height = CANVAS_SIZE;
    const ctx = offscreen.getContext('2d');
    if (!ctx) return '';

    drawStrokesToContext(ctx, strokes, CANVAS_SIZE, CANVAS_SIZE, '#120608');

    // Subtle footer watermark inside exported sketch for the atelier designer
    ctx.fillStyle = 'rgba(239, 228, 206, 0.55)';
    ctx.font = '13px sans-serif';
    ctx.fillText(
      `NAKHSH · ${selectedItemType} · ${motifLabel}`,
      20,
      CANVAS_SIZE - 18
    );

    let dataUrl = offscreen.toDataURL('image/png');
    if (dataUrl.length > 340000) {
      for (const quality of [0.85, 0.72, 0.58]) {
        dataUrl = offscreen.toDataURL('image/jpeg', quality);
        if (dataUrl.length <= 340000) break;
      }
    }
    return dataUrl;
  };

  const validateBeforeSubmit = (): string | null => {
    if (strokes.length === 0) {
      return 'Խնդրում ենք նախ նկարել նախշը կտավի վրա՝ կողքի օրինակին հետևելով։';
    }
    if (!customerName.trim()) {
      return 'Խնդրում ենք մուտքագրել ձեր անունը։';
    }
    if (customerContact.trim().length < 3) {
      return 'Խնդրում ենք մուտքագրել հեռախոսահամար կամ էլ. փոստ՝ կապ հաստատելու համար։';
    }
    return null;
  };

  const handleSubmitToAtelier = (e: FormEvent) => {
    e.preventDefault();
    if (isSubmittingOrder) return;

    const validationError = validateBeforeSubmit();
    if (validationError) {
      setFormError(validationError);
      return;
    }

    const sketchImage = exportFinalSketchDataUrl();
    if (!sketchImage) {
      setFormError('Չհաջողվեց պատրաստել էսքիզի պատկերը։ Կրկին փորձեք։');
      return;
    }

    const orderSummaryText = buildOrderSummaryText({
      itemType: selectedItemType,
      motifId: selectedMotif,
      motifName: motifLabel,
      customerName: customerName.trim(),
      customerContact: customerContact.trim(),
      note: note.trim(),
      sketchImage,
    });

    setFormError(null);
    setPendingOrderConfirm({
      sketchImage,
      itemType: selectedItemType,
      motifId: selectedMotif,
      motifName: motifLabel,
      customerName: customerName.trim(),
      customerContact: customerContact.trim(),
      note: note.trim(),
      orderSummaryText,
    });
  };

  const handleConfirmSendOrder = async () => {
    if (!pendingOrderConfirm || isSubmittingOrder) return;
    setIsSubmittingOrder(true);
    setFormError(null);

    try {
      const saved = await submitCustomSketchToFirestore({
        itemType: pendingOrderConfirm.itemType,
        motifId: pendingOrderConfirm.motifId,
        motifName: pendingOrderConfirm.motifName,
        customerName: pendingOrderConfirm.customerName,
        customerContact: pendingOrderConfirm.customerContact,
        note: pendingOrderConfirm.note,
        sketchImage: pendingOrderConfirm.sketchImage,
        deliveryChannel: 'studio',
      });

      const finalSummaryText = buildOrderSummaryText({
        sketchId: saved.sketchId,
        itemType: pendingOrderConfirm.itemType,
        motifId: pendingOrderConfirm.motifId,
        motifName: pendingOrderConfirm.motifName,
        customerName: pendingOrderConfirm.customerName,
        customerContact: pendingOrderConfirm.customerContact,
        note: pendingOrderConfirm.note,
        sketchImage: pendingOrderConfirm.sketchImage,
      });

      const generatedPdf = await generateSketchOrderPdf({
        sketchId: saved.sketchId,
        itemType: pendingOrderConfirm.itemType,
        motifId: pendingOrderConfirm.motifId,
        motifName: pendingOrderConfirm.motifName,
        customerName: pendingOrderConfirm.customerName,
        customerContact: pendingOrderConfirm.customerContact,
        note: pendingOrderConfirm.note,
        sketchImage: pendingOrderConfirm.sketchImage,
      });

      setSavedSubmission({
        sketchId: saved.sketchId,
        sketchImage: pendingOrderConfirm.sketchImage,
        itemType: pendingOrderConfirm.itemType,
        motifId: pendingOrderConfirm.motifId,
        motifName: pendingOrderConfirm.motifName,
        customerName: pendingOrderConfirm.customerName,
        customerContact: pendingOrderConfirm.customerContact,
        note: pendingOrderConfirm.note,
        orderSummaryText: finalSummaryText,
        pdfDataUri: generatedPdf.pdfDataUri,
        pdfFilename: generatedPdf.filename,
      });
      const sentMotifId = pendingOrderConfirm.motifId;
      const sentMotifName = pendingOrderConfirm.motifName;
      setPendingOrderConfirm(null);
      setStrokes([]);
      setCustomerName('');
      setCustomerContact('');
      setNote('');
      setActiveStep(0);
      setIsPlayingSteps(false);
      triggerCelebration(sentMotifId, sentMotifName, true);
    } catch (err) {
      console.error('Order submit failed:', err);
      const msg = err instanceof Error ? err.message : '';
      setFormError(
        msg || 'Չհաջողվեց ուղարկել պատվերը։ Ստուգեք ինտերնետ կապը և կրկին փորձեք։'
      );
    } finally {
      setIsSubmittingOrder(false);
    }
  };

  const handleDownloadSketch = (dataUrl: string) => {
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `nakhsh-${selectedMotif}-sketch.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const handleDownloadPdf = (pdfDataUri: string, filename?: string) => {
    const link = document.createElement('a');
    link.href = pdfDataUri;
    link.download = filename || `nakhsh-${selectedMotif}-order.pdf`;
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  return (
    <section
      id="studio"
      className="py-8 sm:py-16 md:py-20 border-t border-[#EFE4CE]/10 bg-transparent text-[#EFE4CE]"
    >
      <div className="px-4 sm:px-10 space-y-6 sm:space-y-10">
        {/* Section Heading */}
        <div className="max-w-3xl">
          <p className="text-[10px] sm:text-xs font-medium tracking-widest uppercase text-[#949873]">
            Անհատական արհեստանոց · Քո ձեռագրով
          </p>
          <h2 className="mt-1 sm:mt-2 font-serif text-xl sm:text-4xl font-medium text-[#EFE4CE]">
            Ընտրիր իրը, կրկնիր նախշը քո ձեռքով և ուղարկիր մեզ
          </h2>
          <p className="mt-2 text-xs sm:text-base text-[#B8ACA0] leading-snug sm:leading-relaxed">
            Ընտրեք պայուսակ, գլխարկ, շոր կամ շալ, հետևեք կողքի քայլ առ քայլ
            հուշող գծագրին, նկարեք ձեր ձեռագրով և ուղարկեք պատրաստի էսքիզն ու
            պատվերը անմիջապես մեր արհեստանոցի ադմինի բաժին։
          </p>
        </div>

        {/* Step 1 & Step 2 Controls */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6">
          {/* Step 1: Choose Garment / Accessory */}
          <div className="lg:col-span-5 rounded-2xl bg-black/28 backdrop-blur-md border border-[#EFE4CE]/15 p-3.5 sm:p-5 space-y-3">
            <div className="text-[11px] sm:text-xs font-medium text-[#949873]">
              1. Ի՞նչ իր եք ցանկանում պատվիրել
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-2">
              {ITEM_OPTIONS.map((item) => {
                const active = selectedItemType === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedItemType(item.id)}
                    className={`p-2.5 sm:p-3 rounded-xl border text-left transition-colors cursor-pointer flex items-center gap-2.5 ${
                      active
                        ? 'bg-[#7C1524] border-[#961A2C] text-[#EFE4CE]'
                        : 'bg-black/32 border-[#EFE4CE]/15 text-[#EFE4CE] hover:border-[#EFE4CE]/35 hover:bg-black/45'
                    }`}
                  >
                    <ItemSilhouetteIcon
                      type={item.id}
                      className={`w-6 h-6 sm:w-7 sm:h-7 shrink-0 ${
                        active ? 'text-[#EFE4CE]' : 'text-[#949873]'
                      }`}
                    />
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-medium whitespace-nowrap">
                        {item.label}
                      </div>
                      <div
                        className={`text-[10px] truncate ${
                          active ? 'text-[#EFE4CE]/80' : 'text-[#B8ACA0]'
                        }`}
                      >
                        {item.hint}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 2: Choose Motif Reference */}
          <div className="lg:col-span-7 rounded-2xl bg-black/28 backdrop-blur-md border border-[#EFE4CE]/15 p-3.5 sm:p-5 space-y-3">
            <div className="text-[11px] sm:text-xs font-medium text-[#949873]">
              2. Ընտրեք նախշի օրինակը (կողքին ցույց կտրվի՝ ինչպես հեշտ կրկնել)
            </div>
            <div className="flex flex-wrap gap-1.5 sm:gap-2">
              {MOTIF_OPTIONS.map((opt) => {
                const active = selectedMotif === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSelectedMotif(opt.id)}
                    className={`px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-lg text-[11px] sm:text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#949873] text-black font-semibold'
                        : 'bg-black/35 text-[#EFE4CE] hover:bg-black/55 border border-[#EFE4CE]/15'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Step 3: Side-by-Side Reference Guide + Hand-Drawing Canvas */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 items-start">
          {/* Left Column: Step-by-Step Guide + Live Garment Preview */}
          <div className="lg:col-span-5 space-y-4 sm:space-y-5">
            <OrnamentStepGuide
              motif={selectedMotif}
              motifName={motifLabel}
              activeStep={activeStep}
              isPlayingSteps={isPlayingSteps}
              onSelectStep={(idx) => {
                setIsPlayingSteps(false);
                setActiveStep(idx);
              }}
              onTogglePlay={() => setIsPlayingSteps((p) => !p)}
            />

            {/* Live Item Preview Card Showing the User's Drawn Strokes on Chosen Item */}
            <div className="rounded-2xl bg-black/28 backdrop-blur-md border border-[#EFE4CE]/15 p-3.5 sm:p-5 flex items-center gap-4">
              <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-xl bg-[#0D0507] border border-[#EFE4CE]/15 flex items-center justify-center shrink-0 overflow-hidden">
                <ItemSilhouetteIcon
                  type={selectedItemType}
                  className="w-16 h-16 sm:w-20 sm:h-20 text-[#EFE4CE]/25"
                />
                {livePreviewUrl && (
                  <img
                    src={livePreviewUrl}
                    alt="Ձեր նկարած նախշի նախադիտում"
                    className="absolute inset-0 m-auto w-10 h-10 sm:w-12 sm:h-12 object-contain pointer-events-none"
                  />
                )}
              </div>

              <div className="min-w-0 space-y-1">
                <div className="text-[10px] sm:text-xs font-mono text-[#949873]">
                  Ընտրված իրը · {selectedItemType}
                </div>
                <div className="font-serif text-sm sm:text-lg text-[#EFE4CE] truncate">
                  {motifLabel} (ձեռագիր տարբերակ)
                </div>
                <p className="text-[10px] sm:text-xs text-[#B8ACA0] leading-snug">
                  {strokes.length > 0
                    ? `Ձեր նկարած էսքիզը կտեղադրվի ${selectedItemType.toLowerCase()}ի վրա՝ պատվերի մշակման համար։`
                    : 'Սկսեք նկարել աջ կտավում․ ձեր գծերը միանգամից կերևան այստեղ։'}
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Drawing Canvas + Inline Confirmation Panel in the Same Drawing Area */}
          <div className="lg:col-span-7 rounded-2xl bg-black/32 backdrop-blur-md border border-[#EFE4CE]/15 p-3.5 sm:p-6 space-y-4 sm:space-y-5 shadow-2xl">
            {pendingOrderConfirm && (
              <motion.div
                ref={confirmPanelRef}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-xl bg-[#0B0406]/95 border border-[#949873]/45 p-4 sm:p-5 space-y-4"
                role="region"
                aria-labelledby="order-confirm-title"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-mono uppercase tracking-wider text-[#949873]">
                      Պատվերի հաստատում · Արհեստանոց
                    </p>
                    <h3
                      id="order-confirm-title"
                      className="font-serif text-lg sm:text-xl text-[#EFE4CE]"
                    >
                      Հաստատե՞լ և ուղարկել պատվերը ադմինի անկյուն
                    </h3>
                  </div>
                  <button
                    type="button"
                    disabled={isSubmittingOrder}
                    onClick={() => setPendingOrderConfirm(null)}
                    aria-label="Փակել"
                    className="p-1.5 rounded-full bg-black/50 text-[#EFE4CE] hover:bg-[#7C1524] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Cartoon Loom Weaving Animation Shown Right Here Before & During Confirmation */}
                <LoomWeavingAnimation
                  isProcessing={isSubmittingOrder}
                  motifName={pendingOrderConfirm.motifName}
                />

                {/* Order Summary Text + Drawn Sketch Preview */}
                <div className="rounded-xl bg-black/40 border border-[#EFE4CE]/15 p-3.5 space-y-3">
                  <div className="flex items-start gap-3.5">
                    <img
                      src={pendingOrderConfirm.sketchImage}
                      alt="Ուղարկվող էսքիզ"
                      className="w-20 h-20 rounded-lg object-contain bg-[#120608] border border-[#EFE4CE]/15 shrink-0"
                    />
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="text-[11px] font-medium text-[#949873] inline-flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5 shrink-0" />
                        <span>Պատվերի ամփոփ տեքստը և PDF ֆայլը պատրաստ են</span>
                      </div>
                      <p className="text-[11px] sm:text-xs text-[#EFE4CE] whitespace-pre-line leading-snug">
                        {pendingOrderConfirm.orderSummaryText}
                      </p>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-[#EFE4CE]/12 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#B8ACA0]">
                    <span>
                      Ուղղություն՝{' '}
                      <span className="text-[#949873] font-medium">
                        Ադմինի պատվերների անկյուն
                      </span>
                    </span>
                    <span className="font-mono text-[#EFE4CE]">
                      Արխիվ + PDF + PNG
                    </span>
                  </div>
                </div>

                {formError && (
                  <div
                    role="alert"
                    className="p-3 rounded-xl bg-[#7C1524]/35 border border-[#7C1524] text-xs text-[#EFE4CE] leading-relaxed"
                  >
                    {formError}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    disabled={isSubmittingOrder}
                    onClick={() => setPendingOrderConfirm(null)}
                    className="px-3.5 py-2 rounded-lg bg-black/45 hover:bg-black/65 border border-[#EFE4CE]/20 text-xs text-[#EFE4CE] cursor-pointer disabled:opacity-50"
                  >
                    Չեղարկել
                  </button>
                  <button
                    type="button"
                    disabled={isSubmittingOrder}
                    onClick={() => void handleConfirmSendOrder()}
                    className="px-4 py-2 rounded-lg bg-[#7C1524] hover:bg-[#961A2C] text-xs font-medium text-[#EFE4CE] inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
                  >
                    {isSubmittingOrder ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Send className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {isSubmittingOrder
                        ? 'Ուղարկվում է արհեստանոց...'
                        : 'Հաստատել և ուղարկել պատվերը'}
                    </span>
                  </button>
                </div>
              </motion.div>
            )}

            <div className={pendingOrderConfirm ? 'hidden' : 'space-y-4 sm:space-y-5'}>
              {/* Drawing Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-2.5 pb-3 border-b border-[#EFE4CE]/12">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[10px] sm:text-xs text-[#B8ACA0] mr-1">
                    Թելի գույնը՝
                  </span>
                  {THREAD_COLORS.map((color) => {
                    const selected = brushColor === color.value;
                    return (
                      <button
                        key={color.id}
                        type="button"
                        onClick={() => setBrushColor(color.value)}
                        title={color.label}
                        aria-label={color.label}
                        className={`w-6 h-6 sm:w-7 sm:h-7 rounded-full border-2 transition-transform cursor-pointer ${
                          selected
                            ? 'border-[#EFE4CE] ring-2 ring-[#EFE4CE]/35 scale-110'
                            : 'border-[#EFE4CE]/25 hover:scale-105'
                        }`}
                        style={{ backgroundColor: color.value }}
                      />
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {BRUSH_WIDTHS.map((bw) => {
                    const selected = brushWidth === bw.value;
                    return (
                      <button
                        key={bw.label}
                        type="button"
                        onClick={() => setBrushWidth(bw.value)}
                        className={`px-2 py-1 rounded-lg text-[10px] sm:text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                          selected
                            ? 'bg-[#949873] text-black'
                            : 'bg-black/35 text-[#EFE4CE] hover:bg-black/55 border border-[#EFE4CE]/15'
                        }`}
                      >
                        {bw.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Canvas Action Controls */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setShowTraceGuide((v) => !v)}
                  className={`px-2.5 py-1.5 rounded-lg text-[10px] sm:text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer border whitespace-nowrap ${
                    showTraceGuide
                      ? 'bg-[#949873]/20 border-[#949873] text-[#EFE4CE]'
                      : 'bg-black/35 border-[#EFE4CE]/15 text-[#B8ACA0]'
                  }`}
                >
                  {showTraceGuide ? (
                    <Eye className="w-3.5 h-3.5 text-[#949873]" />
                  ) : (
                    <EyeOff className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {showTraceGuide ? 'Հուշող կաղապարը՝ միացված' : 'Ազատ նկարչություն'}
                  </span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleUndo}
                    disabled={strokes.length === 0}
                    className="px-2.5 py-1.5 rounded-lg bg-black/35 hover:bg-black/55 border border-[#EFE4CE]/15 text-[10px] sm:text-xs text-[#EFE4CE] inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-40 whitespace-nowrap"
                  >
                    <Undo2 className="w-3.5 h-3.5" />
                    <span>Հետ</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleClearCanvas}
                    disabled={strokes.length === 0}
                    className="px-2.5 py-1.5 rounded-lg bg-black/35 hover:bg-[#7C1524]/40 hover:border-[#7C1524] border border-[#EFE4CE]/15 text-[10px] sm:text-xs text-[#EFE4CE] inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-40 whitespace-nowrap"
                  >
                    <Eraser className="w-3.5 h-3.5" />
                    <span>Մաքրել</span>
                  </button>
                </div>
              </div>

              {/* Interactive Drawing Canvas Surface */}
              <div
                ref={canvasContainerRef}
                className="relative mx-auto w-full max-w-[440px] aspect-square rounded-xl bg-[#0D0507] border-2 border-[#EFE4CE]/20 overflow-hidden shadow-inner"
              >
                {showTraceGuide && (
                  <MotifTraceOverlay motif={selectedMotif} activeStep={activeStep} />
                )}

                <canvas
                  ref={canvasRef}
                  width={CANVAS_SIZE}
                  height={CANVAS_SIZE}
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={finishStroke}
                  onPointerCancel={finishStroke}
                  style={{ touchAction: 'none' }}
                  className="relative z-10 w-full h-full block cursor-crosshair"
                />

                {celebration && (
                  <MotifCelebrationOverlay
                    motifId={celebration.motifId}
                    motifName={celebration.motifName}
                    celebrationKey={celebration.key}
                    visible={celebration.visible}
                    onComplete={() =>
                      setCelebration((prev) =>
                        prev ? { ...prev, visible: false } : null
                      )
                    }
                  />
                )}

                {strokes.length === 0 && (
                  <div className="pointer-events-none absolute bottom-3 inset-x-3 text-center">
                    <span className="inline-block px-3 py-1 rounded-lg bg-black/75 border border-[#EFE4CE]/15 text-[10px] sm:text-xs text-[#EFE4CE]/85">
                      Նկարեք մատով կամ մկնիկով՝ հետևելով հուշող գծերին
                    </span>
                  </div>
                )}
              </div>

              {/* Customer Contact & Send Form */}
              {!savedSubmission && (
                <form onSubmit={handleSubmitToAtelier} className="space-y-3.5 pt-2 border-t border-[#EFE4CE]/12">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] sm:text-xs text-[#B8ACA0] mb-1">
                        Ձեր անունը *
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={120}
                        value={customerName}
                        onChange={(e) => {
                          setCustomerName(e.target.value);
                          if (formError) setFormError(null);
                        }}
                        placeholder="Օրինակ՝ Անի Սարգսյան"
                        className="w-full px-3 py-2 rounded-xl bg-black/35 border border-[#EFE4CE]/20 text-xs sm:text-sm text-[#EFE4CE] placeholder:text-[#B8ACA0]/45 focus:outline-none focus:border-[#949873]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] sm:text-xs text-[#B8ACA0] mb-1">
                        Հեռախոս կամ էլ. փոստ *
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={160}
                        value={customerContact}
                        onChange={(e) => {
                          setCustomerContact(e.target.value);
                          if (formError) setFormError(null);
                        }}
                        placeholder="+374 99 ... կամ email@gmail.com"
                        className="w-full px-3 py-2 rounded-xl bg-black/35 border border-[#EFE4CE]/20 text-xs sm:text-sm text-[#EFE4CE] placeholder:text-[#B8ACA0]/45 focus:outline-none focus:border-[#949873]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] sm:text-xs text-[#B8ACA0] mb-1">
                      Ցանկություն՝ չափս, կտորի գույն կամ հավելյալ մանրամասներ
                    </label>
                    <input
                      type="text"
                      maxLength={800}
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="Օրինակ՝ սև պայուսակ, կարմիր նախշով, միջին չափս..."
                      className="w-full px-3 py-2 rounded-xl bg-black/35 border border-[#EFE4CE]/20 text-xs sm:text-sm text-[#EFE4CE] placeholder:text-[#B8ACA0]/45 focus:outline-none focus:border-[#949873]"
                    />
                  </div>

                  {formError && (
                    <div
                      role="alert"
                      className="p-3 rounded-xl bg-[#7C1524]/30 border border-[#7C1524] text-xs text-[#EFE4CE]"
                    >
                      {formError}
                    </div>
                  )}

                  <div className="space-y-2 pt-1">
                    <button
                      type="submit"
                      disabled={isSubmittingOrder}
                      className="w-full py-3 px-5 rounded-xl bg-[#7C1524] hover:bg-[#961A2C] text-[#EFE4CE] font-medium text-xs sm:text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap"
                    >
                      {isSubmittingOrder ? (
                        <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                      ) : (
                        <Send className="w-4 h-4 shrink-0" />
                      )}
                      <span>
                        {isSubmittingOrder
                          ? 'Ուղարկվում է...'
                          : 'Ուղարկել արհեստանոց'}
                      </span>
                    </button>
                    <p className="text-[10px] sm:text-[11px] text-[#B8ACA0] text-center">
                      Սեղմելիս Ձեր նկարած նախշն ու պատվերի տվյալները անմիջապես կհայտնվեն ադմինի պատվերների անկյունում։
                    </p>
                  </div>
                </form>
              )}

              {/* Saved / Sent Confirmation Box */}
              {savedSubmission && (
                <div className="rounded-xl p-4 sm:p-5 space-y-3.5 border bg-[#0D1409]/92 border-[#949873]/45">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-6 h-6 shrink-0 mt-0.5 text-[#949873]" />
                    <div className="space-y-1.5 min-w-0 flex-1">
                      <h4 className="font-serif text-base sm:text-xl text-[#EFE4CE]">
                        Շնորհակալություն պատվերի համար
                      </h4>
                      <div className="text-xs sm:text-sm text-[#B8ACA0]">
                        Ձեր պատվերն ու նկարած նախշը հաջողությամբ ուղարկվել են արհեստանոցի ադմինի բաժին։
                      </div>
                      <p className="text-[11px] text-[#949873] font-mono tabular-nums">
                        Կոդ՝ {savedSubmission.sketchId} · {savedSubmission.itemType} ·{' '}
                        {savedSubmission.motifName}
                      </p>
                    </div>
                  </div>

                  {/* Generated Short Order Summary */}
                  <div className="rounded-xl bg-black/40 border border-[#EFE4CE]/15 p-3 text-[11px] sm:text-xs text-[#EFE4CE] whitespace-pre-line leading-relaxed">
                    {savedSubmission.orderSummaryText}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <MotifFlyReplayButton
                      motifId={savedSubmission.motifId}
                      onReplay={() =>
                        triggerCelebration(
                          savedSubmission.motifId,
                          savedSubmission.motifName,
                          true
                        )
                      }
                    />

                    {savedSubmission.pdfDataUri && (
                      <button
                        type="button"
                        onClick={() =>
                          handleDownloadPdf(
                            savedSubmission.pdfDataUri!,
                            savedSubmission.pdfFilename
                          )
                        }
                        className="px-3 py-1.5 rounded-lg bg-[#949873] hover:bg-[#A6AA85] text-[11px] font-medium text-black inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>Ներբեռնել PDF պատվերը</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => handleDownloadSketch(savedSubmission.sketchImage)}
                      className="px-3 py-1.5 rounded-lg bg-black/45 hover:bg-black/65 border border-[#EFE4CE]/20 text-[11px] text-[#EFE4CE] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <Download className="w-3.5 h-3.5 text-[#949873]" />
                      <span>Ներբեռնել PNG նկարը</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSavedSubmission(null)}
                      className="px-3 py-1.5 rounded-lg bg-black/45 hover:bg-black/65 border border-[#EFE4CE]/20 text-[11px] text-[#B8ACA0] hover:text-[#EFE4CE] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <span>Նոր պատվեր</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
