import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from 'react';
import { User } from 'firebase/auth';
import { AnimatePresence, motion } from 'motion/react';
import {
  CheckCircle2,
  Download,
  ExternalLink,
  FileText,
  ImagePlus,
  Loader2,
  Lock,
  LogIn,
  LogOut,
  MapPin,
  MessageCircle,
  Palette,
  Phone,
  Plus,
  RotateCcw,
  Save,
  Search,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import {
  BRAND_LOGO_URL,
  CatalogItem,
  MOTIF_OPTIONS,
  MotifType,
  PRODUCT_CATEGORIES,
  ProductCategory,
  extractYouTubeId,
  isValidYouTubeId,
  sanitizeSafeImageUrl,
} from '../data/catalog';
import { CartOrderRecord, CustomSketchRecord } from '../firebase';
import { OrnamentVector } from './OrnamentVector';
import {
  buildOrderSummaryText,
  generateSketchOrderPdf,
} from '../utils/sketchOrderPdf';

interface AdminPanelModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: 'catalog' | 'sketches';
  items: CatalogItem[];
  customSketches: CustomSketchRecord[];
  cartOrders: CartOrderRecord[];
  authReady: boolean;
  authUser: User | null;
  isOwner: boolean;
  authError: string | null;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onAddItem: (newItem: CatalogItem) => Promise<void>;
  onUpdateItem: (originalCode: string, updatedItem: CatalogItem) => Promise<void>;
  onDeleteItem: (code: string) => Promise<void>;
  onResetCatalog: () => Promise<void>;
  onUpdateSketchStatus: (sketchId: string, status: 'new' | 'reviewed') => Promise<void>;
  onDeleteSketch: (sketchId: string) => Promise<void>;
  onUpdateCartOrderStatus: (orderId: string, status: 'new' | 'reviewed') => Promise<void>;
  onDeleteCartOrder: (orderId: string) => Promise<void>;
  onPreviewInPassport: (item: CatalogItem) => void;
}

interface FormState {
  code: string;
  name: string;
  category: ProductCategory;
  price: string;
  image: string;
  material: string;
  colorTone: string;
  sizesText: string;
  tag: string;
  description: string;
  motifId: MotifType;
  motifName: string;
  armenianName: string;
  region: string;
  era: string;
  dyeOrigin: string;
  weavingTechnique: string;
  symbolism: string;
  history: string;
  youtubeInput: string;
  melodyTitle: string;
  melodyChannel: string;
  melodyRegion: string;
}

function createBlankForm(existingCodes: string[]): FormState {
  let num = 960;
  while (existingCodes.includes(`NKH-${num}`)) {
    num += 10;
  }
  return {
    code: `NKH-${num}`,
    name: '',
    category: PRODUCT_CATEGORIES[0],
    price: '250000',
    image: '',
    material: '100% լեռնային բուրդ, ժակարդ',
    colorTone: 'Բուրգունդի և սև օբսիդիան',
    sizesText: 'S, M, L',
    tag: 'Նոր նմուշ',
    description: '',
    motifId: 'arevagorg',
    motifName: 'Արևագորգ',
    armenianName: 'Արևագորգ',
    region: 'Արցախ',
    era: 'XVIII–XIX դարեր',
    dyeOrigin: 'Որդան Կարմիր և տորոնի արմատ',
    weavingTechnique: 'Կրկնակի հայկական հանգույց',
    symbolism: '',
    history: '',
    youtubeInput: 'jrRcZkTvlcQ',
    melodyTitle: 'Հայ ազգագրական պարեր․ Արցախ (Կարին համույթ)',
    melodyChannel: 'KARIN Folk Dance and Song Group',
    melodyRegion: 'Արցախ · Ավանդական պար և երգ',
  };
}

function itemToForm(item: CatalogItem): FormState {
  return {
    code: item.code,
    name: item.name,
    category: item.category,
    price: String(item.price),
    image: item.image,
    material: item.material,
    colorTone: item.colorTone,
    sizesText: item.sizes.join(', '),
    tag: item.tag ?? '',
    description: item.description,
    motifId: item.origin.motifId,
    motifName: item.origin.motifName,
    armenianName: item.origin.armenianName,
    region: item.origin.region,
    era: item.origin.era,
    dyeOrigin: item.origin.dyeOrigin,
    weavingTechnique: item.origin.weavingTechnique,
    symbolism: item.origin.symbolism,
    history: item.origin.history,
    youtubeInput: item.melody.youtubeId,
    melodyTitle: item.melody.title,
    melodyChannel: item.melody.channelName,
    melodyRegion: item.melody.region,
  };
}

const WHATSAPP_NOTE_STORAGE_KEY = 'nakhsh_admin_whatsapp_payment_note';

function normalizeWhatsAppPhone(raw: string): string | null {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return null;
  if (digits.startsWith('374') && digits.length === 11) return digits;
  if (digits.startsWith('0') && digits.length === 9) return `374${digits.slice(1)}`;
  if (digits.length === 8) return `374${digits}`;
  if (digits.length >= 9 && digits.length <= 15) return digits;
  return null;
}

function buildWhatsAppUrl(phone: string, message: string): string | null {
  const normalized = normalizeWhatsAppPhone(phone);
  if (!normalized) return null;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

function buildViberUrl(phone: string): string | null {
  const normalized = normalizeWhatsAppPhone(phone);
  if (!normalized) return null;
  return `viber://chat?number=%2B${normalized}`;
}

export function AdminPanelModal({
  isOpen,
  onClose,
  initialTab = 'sketches',
  items,
  customSketches,
  cartOrders,
  authReady,
  authUser,
  isOwner,
  authError,
  onSignIn,
  onSignOut,
  onAddItem,
  onUpdateItem,
  onDeleteItem,
  onResetCatalog,
  onUpdateSketchStatus,
  onDeleteSketch,
  onUpdateCartOrderStatus,
  onDeleteCartOrder,
  onPreviewInPassport,
}: AdminPanelModalProps) {
  const [activeTab, setActiveTab] = useState<'catalog' | 'sketches'>(initialTab);
  const [editingCode, setEditingCode] = useState<string | null>(
    items[0]?.code ?? null
  );
  const [isCreating, setIsCreating] = useState(false);
  const [form, setForm] = useState<FormState>(() =>
    items[0] ? itemToForm(items[0]) : createBlankForm([])
  );
  const [listSearch, setListSearch] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [confirmDeleteCode, setConfirmDeleteCode] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [orderSourceFilter, setOrderSourceFilter] = useState<'all' | 'cart' | 'sketches'>('all');
  const [sketchFilter, setSketchFilter] = useState<'all' | 'new' | 'reviewed'>('all');
  const [sketchSearch, setSketchSearch] = useState('');
  const [downloadingPdfId, setDownloadingPdfId] = useState<string | null>(null);
  const [confirmDeleteSketchId, setConfirmDeleteSketchId] = useState<string | null>(null);
  const [confirmDeleteCartOrderId, setConfirmDeleteCartOrderId] = useState<string | null>(null);
  const [previewSketch, setPreviewSketch] = useState<CustomSketchRecord | null>(null);
  const [sketchActionMsg, setSketchActionMsg] = useState<string | null>(null);
  const [showWaSettings, setShowWaSettings] = useState(false);
  const [waPaymentNote, setWaPaymentNote] = useState<string>(() => {
    try {
      return localStorage.getItem(WHATSAPP_NOTE_STORAGE_KEY) ?? '';
    } catch {
      return '';
    }
  });

  const handleSaveWaNote = (value: string) => {
    setWaPaymentNote(value);
    try {
      localStorage.setItem(WHATSAPP_NOTE_STORAGE_KEY, value);
    } catch {
      // Ignore storage errors (private browsing)
    }
  };

  const handleCopyForViber = (text: string) => {
    if (navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(text).then(() => {
        setSketchActionMsg('Տեքստը պատճենվեց․ պարզապես տեղադրեք (Paste) Viber-ում։');
      }).catch(() => {
        // Ignore clipboard errors
      });
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (previewSketch) {
          setPreviewSketch(null);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose, previewSketch]);

  useEffect(() => {
    if (!isOpen) return;
    setActiveTab(initialTab);
    setErrorMsg(null);
    setSavedNotice(null);
    setConfirmDeleteCode(null);
    setConfirmDeleteSketchId(null);
    setConfirmDeleteCartOrderId(null);
    setPreviewSketch(null);
    setSketchActionMsg(null);
    setConfirmReset(false);
    setIsSaving(false);
    if (!isCreating) {
      const target =
        items.find((i) => i.code === editingCode) ?? items[0] ?? null;
      if (target) {
        setEditingCode(target.code);
        setForm(itemToForm(target));
      } else {
        setIsCreating(true);
        setEditingCode(null);
        setForm(createBlankForm([]));
      }
    }
  }, [isOpen, initialTab]);

  const newSketchesCount = useMemo(
    () => customSketches.filter((s) => s.status === 'new').length,
    [customSketches]
  );
  const newCartOrdersCount = useMemo(
    () => cartOrders.filter((o) => o.status === 'new').length,
    [cartOrders]
  );
  const totalOrdersCount = customSketches.length + cartOrders.length;
  const newOrdersCount = newSketchesCount + newCartOrdersCount;
  const reviewedOrdersCount = totalOrdersCount - newOrdersCount;

  const unifiedOrders = useMemo(() => {
    const q = sketchSearch.trim().toLowerCase();

    type UnifiedEntry =
      | { kind: 'cart'; createdAtMs: number; order: CartOrderRecord }
      | { kind: 'sketch'; createdAtMs: number; sketch: CustomSketchRecord };

    const entries: UnifiedEntry[] = [];

    if (orderSourceFilter !== 'sketches') {
      for (const order of cartOrders) {
        if (sketchFilter !== 'all' && order.status !== sketchFilter) continue;
        if (q) {
          const itemMatches = order.items.some(
            (it) =>
              it.code.toLowerCase().includes(q) ||
              it.name.toLowerCase().includes(q) ||
              it.size.toLowerCase().includes(q)
          );
          const textMatches =
            order.orderId.toLowerCase().includes(q) ||
            order.customerName.toLowerCase().includes(q) ||
            order.customerPhone.toLowerCase().includes(q) ||
            order.customerAddress.toLowerCase().includes(q) ||
            itemMatches;
          if (!textMatches) continue;
        }
        entries.push({
          kind: 'cart',
          createdAtMs: order.createdAt ? order.createdAt.toMillis() : Date.now(),
          order,
        });
      }
    }

    if (orderSourceFilter !== 'cart') {
      for (const sketch of customSketches) {
        if (sketchFilter !== 'all' && sketch.status !== sketchFilter) continue;
        if (q) {
          const textMatches =
            sketch.sketchId.toLowerCase().includes(q) ||
            sketch.customerName.toLowerCase().includes(q) ||
            sketch.customerContact.toLowerCase().includes(q) ||
            sketch.itemType.toLowerCase().includes(q) ||
            sketch.motifName.toLowerCase().includes(q) ||
            sketch.note.toLowerCase().includes(q);
          if (!textMatches) continue;
        }
        entries.push({
          kind: 'sketch',
          createdAtMs: sketch.createdAt ? sketch.createdAt.toMillis() : Date.now(),
          sketch,
        });
      }
    }

    entries.sort((a, b) => b.createdAtMs - a.createdAtMs);
    return entries;
  }, [cartOrders, customSketches, orderSourceFilter, sketchFilter, sketchSearch]);

  const handleDownloadOrderPdf = async (sketch: CustomSketchRecord) => {
    if (downloadingPdfId) return;
    setDownloadingPdfId(sketch.sketchId);
    try {
      const generated = await generateSketchOrderPdf({
        sketchId: sketch.sketchId,
        itemType: sketch.itemType,
        motifId: sketch.motifId,
        motifName: sketch.motifName,
        customerName: sketch.customerName,
        customerContact: sketch.customerContact,
        note: sketch.note,
        sketchImage: sketch.sketchImage,
      });
      const link = document.createElement('a');
      link.href = generated.pdfDataUri;
      link.download = generated.filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      console.error('PDF generation failed:', err);
      setSketchActionMsg('Չհաջողվեց ստեղծել PDF ֆայլը։ Փորձեք կրկին։');
    } finally {
      setDownloadingPdfId(null);
    }
  };

  const filteredList = useMemo(() => {
    const q = listSearch.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (i) =>
        i.code.toLowerCase().includes(q) ||
        i.name.toLowerCase().includes(q) ||
        i.origin.region.toLowerCase().includes(q)
    );
  }, [items, listSearch]);

  const handleSelectForEdit = (item: CatalogItem) => {
    setIsCreating(false);
    setEditingCode(item.code);
    setForm(itemToForm(item));
    setErrorMsg(null);
    setSavedNotice(null);
    setConfirmDeleteCode(null);
  };

  const handleStartNew = () => {
    setIsCreating(true);
    setEditingCode(null);
    setForm(createBlankForm(items.map((i) => i.code)));
    setErrorMsg(null);
    setSavedNotice(null);
    setConfirmDeleteCode(null);
  };

  const handleFieldChange = <K extends keyof FormState>(
    key: K,
    value: FormState[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errorMsg) setErrorMsg(null);
    if (savedNotice) setSavedNotice(null);
  };

  const handleImageFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result;
      if (typeof result !== 'string') return;
      const img = new Image();
      img.onload = () => {
        const maxSide = 760;
        let { width, height } = img;
        if (width > maxSide || height > maxSide) {
          if (width >= height) {
            height = Math.round((height * maxSide) / width);
            width = maxSide;
          } else {
            width = Math.round((width * maxSide) / height);
            height = maxSide;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          let compressed = canvas.toDataURL('image/jpeg', 0.76);
          if (compressed.length > 440000) {
            compressed = canvas.toDataURL('image/jpeg', 0.6);
          }
          if (compressed.length > 440000) {
            setErrorMsg(
              'Լուսանկարի չափսը չափազանց մեծ է։ Ընտրեք ավելի թեթև պատկեր կամ օգտագործեք URL հղում։'
            );
            return;
          }
          handleFieldChange('image', compressed);
        } else {
          if (result.length > 440000) {
            setErrorMsg(
              'Լուսանկարի չափսը չափազանց մեծ է։ Ընտրեք ավելի թեթև պատկեր կամ օգտագործեք URL հղում։'
            );
            return;
          }
          handleFieldChange('image', result);
        }
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const buildItemFromForm = (): CatalogItem | null => {
    const cleanCode = form.code.trim().toUpperCase();
    const cleanName = form.name.trim();
    const parsedPrice = Number(form.price.replace(/[^\d]/g, ''));

    if (!cleanCode) {
      setErrorMsg('Մուտքագրեք ապրանքի կոդը (օրինակ՝ NKH-960)։');
      return null;
    }
    if (!/^[A-Z0-9_-]{1,24}$/.test(cleanCode)) {
      setErrorMsg(
        'Ապրանքի կոդը պետք է պարունակի միայն լատինատառեր, թվեր, «-» կամ «_» (առավելագույնը 24 նիշ)։'
      );
      return null;
    }
    if (!cleanName) {
      setErrorMsg('Մուտքագրեք ապրանքի անվանումը։');
      return null;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice < 100 || parsedPrice > 100000000) {
      setErrorMsg('Մուտքագրեք ճիշտ գին (100 – 100,000,000 դրամ)։');
      return null;
    }
    const rawImage = form.image.trim();
    if (rawImage.length > 450000) {
      setErrorMsg(
        'Լուսանկարի հղումը կամ ֆայլը չափազանց մեծ է։ Ընտրեք ավելի փոքր պատկեր։'
      );
      return null;
    }
    const safeImage = sanitizeSafeImageUrl(rawImage);
    if (rawImage && !safeImage) {
      setErrorMsg(
        'Լուսանկարի հղումը թույլատրված չէ։ Օգտագործեք միայն https:// հղում, ներքին ուղի (/assets/...) կամ ներբեռնեք JPEG/PNG պատկեր։'
      );
      return null;
    }

    const duplicate = items.some(
      (i) =>
        i.code.toUpperCase() === cleanCode &&
        (isCreating || i.code !== editingCode)
    );
    if (duplicate) {
      setErrorMsg(`«${cleanCode}» կոդով նմուշ արդեն գոյություն ունի։ Ընտրեք այլ կոդ։`);
      return null;
    }

    const sizes = form.sizesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const rawYoutube = form.youtubeInput.trim();
    const extractedYoutube = rawYoutube ? extractYouTubeId(rawYoutube) : 'jrRcZkTvlcQ';
    if (!isValidYouTubeId(extractedYoutube)) {
      setErrorMsg(
        'YouTube հղումը կամ տեսանյութի ID-ն սխալ է (անհրաժեշտ է վավեր youtube.com/youtu.be հղում կամ 11-նիշ ID)։'
      );
      return null;
    }
    const motifLabel =
      MOTIF_OPTIONS.find((m) => m.id === form.motifId)?.label ?? form.motifId;

    return {
      code: cleanCode,
      name: cleanName,
      category: form.category,
      price: parsedPrice,
      image: safeImage,
      material: form.material.trim() || 'Բնական բուրդ և մետաքս',
      colorTone: form.colorTone.trim() || 'Բուրգունդի և սև',
      sizes: sizes.length > 0 ? sizes : ['M'],
      tag: form.tag.trim() || undefined,
      description:
        form.description.trim() ||
        'Ձեռագործ նմուշ՝ հայկական ավանդական գորգանախշերով։',
      origin: {
        motifId: form.motifId,
        motifName: form.motifName.trim() || motifLabel,
        armenianName: form.armenianName.trim() || motifLabel,
        region: form.region.trim() || 'Հայաստան',
        era: form.era.trim() || 'XVIII–XIX դարեր',
        dyeOrigin: form.dyeOrigin.trim() || 'Բնական ներկանյութեր',
        weavingTechnique:
          form.weavingTechnique.trim() || 'Հայկական ավանդական գործվածք',
        symbolism:
          form.symbolism.trim() ||
          'Հայկական ազգային նախշի խորհրդանշական մեկնաբանություն։',
        history:
          form.history.trim() ||
          'Ստեղծված է հայկական պատմական գորգագործական դպրոցների արխիվային նմուշների հիման վրա։',
      },
      melody: {
        youtubeId: extractedYoutube,
        title: form.melodyTitle.trim() || 'Կարին համույթի կատարում',
        channelName:
          form.melodyChannel.trim() || 'KARIN Folk Dance and Song Group',
        region: form.melodyRegion.trim() || form.region.trim() || 'Հայաստան',
      },
    };
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isSaving) return;
    const built = buildItemFromForm();
    if (!built) return;

    setIsSaving(true);
    setErrorMsg(null);
    setSavedNotice(null);
    try {
      if (isCreating || !editingCode) {
        await onAddItem(built);
        setIsCreating(false);
        setEditingCode(built.code);
        setForm(itemToForm(built));
        setSavedNotice(`Նոր նմուշը (${built.code}) պահպանված է տվյալների բազայում։`);
      } else {
        await onUpdateItem(editingCode, built);
        setEditingCode(built.code);
        setForm(itemToForm(built));
        setSavedNotice(`«${built.code}» նմուշի փոփոխությունները պահպանված են։`);
      }
    } catch {
      setErrorMsg(
        'Չհաջողվեց պահպանել փոփոխությունները։ Ստուգեք մուտքագրված տվյալները և կապը։'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDelete = async (code: string) => {
    if (isSaving) return;
    setIsSaving(true);
    setErrorMsg(null);
    setSavedNotice(null);
    try {
      await onDeleteItem(code);
      setConfirmDeleteCode(null);
      if (editingCode === code) {
        const remaining = items.filter((i) => i.code !== code);
        if (remaining[0]) {
          setIsCreating(false);
          setEditingCode(remaining[0].code);
          setForm(itemToForm(remaining[0]));
        } else {
          handleStartNew();
        }
      }
      setSavedNotice(`«${code}» նմուշը ջնջված է։`);
    } catch {
      setErrorMsg('Չհաջողվեց ջնջել նմուշը։ Խնդրում ենք կրկին փորձել։');
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmReset = async () => {
    if (isSaving) return;
    setIsSaving(true);
    setErrorMsg(null);
    setSavedNotice(null);
    try {
      await onResetCatalog();
      setConfirmReset(false);
      setIsCreating(false);
      setSavedNotice('Կատալոգը վերականգնված է սկզբնական վիճակին։');
    } catch {
      setErrorMsg('Չհաջողվեց վերականգնել կատալոգը։ Խնդրում ենք կրկին փորձել։');
    } finally {
      setIsSaving(false);
    }
  };

  const handleTriggerSignIn = async () => {
    if (isSigningIn) return;
    setIsSigningIn(true);
    try {
      await onSignIn();
    } finally {
      setIsSigningIn(false);
    }
  };

  const previewYoutubeId = extractYouTubeId(form.youtubeInput);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-panel-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/85 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 10 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className={`relative z-10 w-full ${
              isOwner ? 'max-w-6xl h-[92vh]' : 'max-w-lg'
            } bg-[#050505] border border-[#949873]/35 rounded-xl shadow-2xl flex flex-col overflow-hidden`}
          >
            {/* Header */}
            <div className="px-5 py-4 border-b border-[#949873]/25 bg-black flex items-center justify-between gap-4 shrink-0">
              <div>
                <p className="text-[11px] font-mono tracking-widest uppercase text-[#949873]">
                  NAKHSH · ՍԵՓԱԿԱՆԱՏԻՐՈՋ ԿԱՌԱՎԱՐՈՒՄ
                </p>
                <h2
                  id="admin-panel-title"
                  className="font-serif text-xl sm:text-2xl font-medium text-[#EFE4CE]"
                >
                  {isOwner
                    ? 'Ադմին պանել — Ավելացնել և խմբագրել իրեր'
                    : 'Ադմին պանելի մուտք'}
                </h2>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                {authUser && isOwner && (
                  <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#0D1409] border border-[#949873]/35 text-xs text-[#EFE4CE]">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#949873]" />
                    <span className="max-w-[200px] truncate">{authUser.email}</span>
                  </div>
                )}
                {authUser && (
                  <button
                    type="button"
                    onClick={() => void onSignOut()}
                    disabled={isSaving}
                    className="px-3 py-2 rounded-lg bg-[#0E0E0E] hover:bg-[#191919] border border-[#949873]/25 text-xs text-[#B8ACA0] hover:text-[#EFE4CE] inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Դուրս գալ</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Փակել ադմին պանելը"
                  className="w-10 h-10 rounded-full bg-[#0E0E0E] hover:bg-[#191919] border border-[#949873]/25 text-[#EFE4CE] flex items-center justify-center transition-colors cursor-pointer shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {!authReady ? (
              <div className="p-10 flex flex-col items-center justify-center gap-3 text-center">
                <Loader2 className="w-7 h-7 text-[#949873] animate-spin" />
                <p className="text-sm text-[#B8ACA0]">Ստուգվում է մուտքի կարգավիճակը...</p>
              </div>
            ) : !authUser ? (
              <div className="p-7 sm:p-9 flex flex-col items-center text-center space-y-5">
                <div className="relative">
                  <img
                    src={BRAND_LOGO_URL}
                    alt="NAKHSH"
                    className="w-16 h-16 object-contain rounded-xl bg-black border border-[#949873]/30"
                  />
                  <div className="absolute -bottom-2 -right-2 w-7 h-7 rounded-full bg-[#7C1524] border border-[#EFE4CE]/25 flex items-center justify-center">
                    <Lock className="w-3.5 h-3.5 text-[#EFE4CE]" />
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className="font-serif text-2xl text-[#EFE4CE]">
                    Ադմին պանելը պաշտպանված է
                  </h3>
                  <p className="text-sm text-[#B8ACA0] leading-relaxed">
                    Կատալոգի նմուշները ավելացնելու, փոփոխելու կամ ջնջելու իրավունք ունի
                    միայն կայքի սեփականատերը՝ Google հաշվով հաստատվելուց հետո։
                  </p>
                </div>

                {authError && (
                  <div
                    role="alert"
                    className="w-full p-3 rounded-lg bg-[#1A0509] border border-[#7C1524] text-xs text-[#EFE4CE]"
                  >
                    {authError}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => void handleTriggerSignIn()}
                  disabled={isSigningIn}
                  className="w-full py-3 px-5 rounded-lg bg-[#7C1524] hover:bg-[#961A2C] text-[#EFE4CE] text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
                >
                  {isSigningIn ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <LogIn className="w-4 h-4" />
                  )}
                  <span>
                    {isSigningIn ? 'Մուտք գործել...' : 'Մուտք գործել Google-ով'}
                  </span>
                </button>
              </div>
            ) : !isOwner ? (
              <div className="p-7 sm:p-9 flex flex-col items-center text-center space-y-5">
                <div className="w-14 h-14 rounded-full bg-[#1A0509] border border-[#7C1524] flex items-center justify-center">
                  <ShieldAlert className="w-7 h-7 text-[#E06C7E]" />
                </div>

                <div className="space-y-2">
                  <h3 className="font-serif text-2xl text-[#EFE4CE]">
                    Մուտքը մերժված է
                  </h3>
                  <p className="text-sm text-[#B8ACA0] leading-relaxed">
                    Դուք մուտք եք գործել <span className="text-[#EFE4CE] font-mono">{authUser.email}</span> հաշվով։
                    Այս հաշիվը չունի ադմինիստրատորի իրավունք․ ադմին պանելը հասանելի է
                    բացառապես կայքի սեփականատիրոջը։
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => void onSignOut()}
                  className="w-full py-3 px-5 rounded-lg bg-[#0E0E0E] hover:bg-[#191919] border border-[#949873]/35 text-[#EFE4CE] text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4 text-[#949873]" />
                  <span>Դուրս գալ և փոխել հաշիվը</span>
                </button>
              </div>
            ) : (
              /* Main Workspace Tabs (Verified Owner Only) */
              <div className="flex-1 min-h-0 flex flex-col">
                <div className="px-5 py-2.5 border-b border-[#949873]/20 bg-[#080808] flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('sketches');
                      setSketchActionMsg(null);
                    }}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap inline-flex items-center gap-1.5 ${
                      activeTab === 'sketches'
                        ? 'bg-[#7C1524] text-[#EFE4CE]'
                        : 'bg-black/60 text-[#B8ACA0] hover:text-[#EFE4CE] border border-[#949873]/20'
                    }`}
                  >
                    <Palette className="w-3.5 h-3.5" />
                    <span>
                      Պատվերների անկյուն ({newOrdersCount} նոր / {totalOrdersCount})
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('catalog')}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      activeTab === 'catalog'
                        ? 'bg-[#7C1524] text-[#EFE4CE]'
                        : 'bg-black/60 text-[#B8ACA0] hover:text-[#EFE4CE] border border-[#949873]/20'
                    }`}
                  >
                    Կատալոգ ({items.length})
                  </button>
                </div>

                {activeTab === 'sketches' ? (
                  <div className="flex-1 overflow-y-auto p-5 sm:p-7 space-y-5 bg-[#050505]">
                    {/* Orders Corner Header & Stats */}
                    <div className="rounded-xl bg-[#0A0506] border border-[#949873]/25 p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      <div className="space-y-1">
                        <p className="text-[11px] font-mono uppercase tracking-widest text-[#949873]">
                          Ադմինի պատվերների անկյուն
                        </p>
                        <h3 className="font-serif text-lg sm:text-xl text-[#EFE4CE]">
                          Զամբյուղից գնված և կայքում նկարված բոլոր պատվերները
                        </h3>
                        <p className="text-xs text-[#B8ACA0]">
                          Հաճախորդների թե՛ խանութի գնումները, թե՛ անհատական նախշերի
                          պատվերները ավտոմատ հայտնվում են այստեղ։
                        </p>
                      </div>

                      <div className="grid grid-cols-3 gap-2.5 shrink-0">
                        <div className="px-3.5 py-2 rounded-lg bg-black/70 border border-[#949873]/25 text-center">
                          <div className="font-mono text-base font-semibold text-[#EFE4CE] tabular-nums">
                            {totalOrdersCount}
                          </div>
                          <div className="text-[10px] text-[#B8ACA0]">Ընդամենը</div>
                        </div>
                        <div className="px-3.5 py-2 rounded-lg bg-[#1A0509] border border-[#7C1524] text-center">
                          <div className="font-mono text-base font-semibold text-[#EFE4CE] tabular-nums">
                            {newOrdersCount}
                          </div>
                          <div className="text-[10px] text-[#E06C7E]">Նոր պատվեր</div>
                        </div>
                        <div className="px-3.5 py-2 rounded-lg bg-[#0D1409] border border-[#949873]/40 text-center">
                          <div className="font-mono text-base font-semibold text-[#949873] tabular-nums">
                            {reviewedOrdersCount}
                          </div>
                          <div className="text-[10px] text-[#B8ACA0]">Ընդունված</div>
                        </div>
                      </div>
                    </div>

                    {/* Local-Only WhatsApp MyAmeria Payment Template (never saved to GitHub/server) */}
                    <div className="rounded-xl bg-[#09120D] border border-[#25D366]/30 p-3.5 sm:p-4 space-y-2.5">
                      <button
                        type="button"
                        onClick={() => setShowWaSettings((prev) => !prev)}
                        className="w-full flex items-center justify-between gap-2 text-left cursor-pointer"
                      >
                        <div className="flex items-center gap-2 text-xs font-medium text-[#EFE4CE]">
                          <MessageCircle className="w-4 h-4 text-[#25D366] shrink-0" />
                          <span>WhatsApp / Viber վճարման տեքստ (պահվում է միայն ձեր սարքում)</span>
                        </div>
                        <span className="text-[11px] text-[#949873] shrink-0">
                          {showWaSettings ? 'Թաքցնել' : waPaymentNote ? 'Խմբագրել' : 'Կարգավորել'}
                        </span>
                      </button>

                      {showWaSettings && (
                        <div className="space-y-1.5 pt-1">
                          <textarea
                            rows={2}
                            maxLength={400}
                            value={waPaymentNote}
                            onChange={(e) => handleSaveWaNote(e.target.value)}
                            placeholder="Օրինակ՝ Վճարումը կարող եք կատարել MyAmeria-ով՝ +374 ... կամ այս հղումով։ Փոխանցելուց հետո ուղարկեք անդորրագիրը։"
                            className="w-full px-3 py-2 rounded-lg bg-black border border-[#25D366]/35 text-xs text-[#EFE4CE] placeholder:text-[#B8ACA0]/45 focus:outline-none focus:border-[#25D366] resize-none"
                          />
                          <p className="text-[10px] text-[#B8ACA0]/80">
                            Այս տեքստը պահվում է միայն ձեր բրաուզերում և չի հայտնվում կայքում կամ GitHub-ում։ WhatsApp-ը բացվում է պատրաստի տեքստով, իսկ Viber-ում տեքստը պատճենվում է՝ չատում տեղադրելու (Paste) համար։
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Filter & Search Bar */}
                    <div className="flex flex-col gap-3">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {(
                            [
                              { id: 'all', label: `Բոլորը (${totalOrdersCount})` },
                              { id: 'cart', label: `Զամբյուղից գնված (${cartOrders.length})` },
                              { id: 'sketches', label: `Նկարված նախշեր (${customSketches.length})` },
                            ] as const
                          ).map((tab) => {
                            const active = orderSourceFilter === tab.id;
                            return (
                              <button
                                key={tab.id}
                                type="button"
                                onClick={() => setOrderSourceFilter(tab.id)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                                  active
                                    ? 'bg-[#7C1524] text-[#EFE4CE]'
                                    : 'bg-black border border-[#949873]/25 text-[#B8ACA0] hover:text-[#EFE4CE]'
                                }`}
                              >
                                {tab.label}
                              </button>
                            );
                          })}
                        </div>

                        <div className="relative w-full sm:w-72">
                          <Search className="w-3.5 h-3.5 text-[#949873] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                          <input
                            type="text"
                            value={sketchSearch}
                            onChange={(e) => setSketchSearch(e.target.value)}
                            placeholder="Որոնել անունով, հեռախոսով, կոդով..."
                            className="w-full pl-9 pr-3 py-2 rounded-lg bg-black border border-[#949873]/25 text-xs text-[#EFE4CE] placeholder:text-[#B8ACA0]/45 focus:outline-none focus:border-[#949873]"
                          />
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        {(
                          [
                            { id: 'all', label: `Բոլոր կարգավիճակները (${totalOrdersCount})` },
                            { id: 'new', label: `Նոր (${newOrdersCount})` },
                            { id: 'reviewed', label: `Ընդունված (${reviewedOrdersCount})` },
                          ] as const
                        ).map((tab) => {
                          const active = sketchFilter === tab.id;
                          return (
                            <button
                              key={tab.id}
                              type="button"
                              onClick={() => setSketchFilter(tab.id)}
                              className={`px-3 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                                active
                                  ? 'bg-[#949873] text-black font-semibold'
                                  : 'bg-black border border-[#949873]/25 text-[#B8ACA0] hover:text-[#EFE4CE]'
                              }`}
                            >
                              {tab.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {sketchActionMsg && (
                      <div className="p-3 rounded-lg bg-[#0D1409] border border-[#949873]/55 text-xs text-[#EFE4CE] flex items-center justify-between gap-2">
                        <span>{sketchActionMsg}</span>
                        <button
                          type="button"
                          onClick={() => setSketchActionMsg(null)}
                          className="text-[#949873] hover:text-[#EFE4CE] cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}

                    {unifiedOrders.length === 0 ? (
                      <div className="py-14 text-center space-y-2 border border-dashed border-[#949873]/25 rounded-xl">
                        <Palette className="w-8 h-8 text-[#949873]/60 mx-auto" />
                        <div className="font-serif text-lg text-[#EFE4CE]">
                          {totalOrdersCount === 0
                            ? 'Դեռ ուղարկված պատվերներ չկան'
                            : 'Որոնման արդյունքներ չկան'}
                        </div>
                        <p className="text-xs text-[#B8ACA0]">
                          {totalOrdersCount === 0
                            ? 'Երբ հաճախորդները գնում կատարեն զամբյուղից կամ նկարեն նախշ արհեստանոցում, բոլոր պատվերները կհայտնվեն այստեղ։'
                            : 'Փորձեք փոխել զտիչը կամ որոնման բառը։'}
                        </p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        {unifiedOrders.map((entry) => {
                          if (entry.kind === 'cart') {
                            const order = entry.order;
                            const dateText = order.createdAt
                              ? order.createdAt.toDate().toLocaleString('hy-AM', {
                                  year: 'numeric',
                                  month: 'short',
                                  day: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })
                              : '';
                            const confirmingDelete =
                              confirmDeleteCartOrderId === order.orderId;

                            return (
                              <div
                                key={`cart-${order.orderId}`}
                                className={`rounded-xl bg-black border p-4 flex flex-col gap-3.5 ${
                                  order.status === 'new'
                                    ? 'border-[#7C1524]/80'
                                    : 'border-[#949873]/25'
                                }`}
                              >
                                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                                  <div className="flex items-center gap-2">
                                    <span className="px-2 py-0.5 rounded bg-[#949873]/20 border border-[#949873]/40 text-[#EFE4CE] inline-flex items-center gap-1 font-medium">
                                      <ShoppingBag className="w-3 h-3 text-[#949873]" />
                                      <span>Զամբյուղից գնում</span>
                                    </span>
                                    <span className="font-mono text-[#949873]">
                                      {order.orderId}
                                    </span>
                                  </div>
                                  <span
                                    className={`px-2 py-0.5 rounded font-medium ${
                                      order.status === 'new'
                                        ? 'bg-[#7C1524] text-[#EFE4CE]'
                                        : 'bg-[#0D1409] border border-[#949873]/40 text-[#949873]'
                                    }`}
                                  >
                                    {order.status === 'new'
                                      ? 'Նոր պատվեր'
                                      : 'Ընդունված'}
                                  </span>
                                </div>

                                <div className="space-y-1">
                                  <div className="font-serif text-base text-[#EFE4CE]">
                                    {order.customerName}
                                  </div>
                                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#DFD2C3]">
                                    <span className="inline-flex items-center gap-1 font-mono text-[#949873]">
                                      <Phone className="w-3 h-3" />
                                      {order.customerPhone}
                                    </span>
                                    {order.customerAddress && (
                                      <span className="inline-flex items-center gap-1 text-[#B8ACA0]">
                                        <MapPin className="w-3 h-3 text-[#949873]" />
                                        {order.customerAddress}
                                      </span>
                                    )}
                                  </div>
                                  {dateText && (
                                    <div className="text-[10px] text-[#B8ACA0]/75">
                                      Ուղարկված՝ {dateText}
                                    </div>
                                  )}
                                </div>

                                <ul className="space-y-2 bg-[#0B0607] border border-[#EFE4CE]/10 rounded-lg p-2.5">
                                  {order.items.map((item, idx) => {
                                    const catalogMatch = items.find(
                                      (c) => c.code === item.code
                                    );
                                    const thumbSrc = sanitizeSafeImageUrl(
                                      item.image || catalogMatch?.image || ''
                                    );
                                    return (
                                      <li
                                        key={`${order.orderId}-${item.code}-${item.size}-${idx}`}
                                        className="flex items-center gap-2.5 text-xs"
                                      >
                                        {thumbSrc ? (
                                          <img
                                            src={thumbSrc}
                                            alt={item.name}
                                            referrerPolicy="no-referrer"
                                            className="w-10 h-10 rounded object-cover bg-black border border-[#EFE4CE]/15 shrink-0"
                                          />
                                        ) : (
                                          <div className="w-10 h-10 rounded bg-black border border-[#949873]/20 flex items-center justify-center shrink-0">
                                            <ShoppingBag className="w-4 h-4 text-[#949873]" />
                                          </div>
                                        )}
                                        <div className="min-w-0 flex-1">
                                          <div className="text-[#EFE4CE] font-medium truncate">
                                            {item.name}
                                          </div>
                                          <div className="text-[11px] font-mono text-[#949873]">
                                            {item.code} · {item.size} · ×{item.quantity}
                                          </div>
                                        </div>
                                        <div className="font-mono text-xs text-[#EFE4CE] tabular-nums shrink-0">
                                          {(item.price * item.quantity).toLocaleString(
                                            'hy-AM'
                                          )}{' '}
                                          ֏
                                        </div>
                                      </li>
                                    );
                                  })}
                                  <li className="pt-2 border-t border-[#EFE4CE]/10 flex items-center justify-between text-xs">
                                    <span className="text-[#B8ACA0]">Ընդամենը</span>
                                    <span className="font-mono text-sm font-semibold text-[#D4AF6A] tabular-nums">
                                      {order.totalAmount.toLocaleString('hy-AM')} ֏
                                    </span>
                                  </li>
                                </ul>

                                <div className="flex flex-wrap items-center gap-2 pt-2.5 border-t border-[#949873]/15 mt-auto">
                                  {(() => {
                                    const itemsLines = order.items
                                      .map(
                                        (it) =>
                                          `• ${it.name} (${it.size}) ×${it.quantity}`
                                      )
                                      .join('\n');
                                    const waText = [
                                      `Բարև ${order.customerName}, շնորհակալություն NAKHSH-ից պատվերի համար։`,
                                      `Պատվերի կոդ՝ ${order.orderId}`,
                                      itemsLines,
                                      `Ընդամենը՝ ${order.totalAmount.toLocaleString('hy-AM')} ֏`,
                                      waPaymentNote.trim() ||
                                        'Վճարման տվյալները (MyAmeria)՝ ',
                                    ].join('\n');
                                    const waUrl = buildWhatsAppUrl(
                                      order.customerPhone,
                                      waText
                                    );
                                    const viberUrl = buildViberUrl(order.customerPhone);
                                    if (!waUrl && !viberUrl) return null;
                                    return (
                                      <>
                                        {waUrl && (
                                          <a
                                            href={waUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="px-2.5 py-1.5 rounded bg-[#143321] hover:bg-[#1D472F] border border-[#25D366]/50 text-[11px] font-medium text-[#EFE4CE] inline-flex items-center gap-1 transition-colors"
                                          >
                                            <MessageCircle className="w-3 h-3 text-[#25D366]" />
                                            <span>WhatsApp</span>
                                          </a>
                                        )}
                                        {viberUrl && (
                                          <a
                                            href={viberUrl}
                                            onClick={() => handleCopyForViber(waText)}
                                            className="px-2.5 py-1.5 rounded bg-[#2A1D3D] hover:bg-[#3A2854] border border-[#9B72CF]/50 text-[11px] font-medium text-[#EFE4CE] inline-flex items-center gap-1 transition-colors"
                                          >
                                            <Phone className="w-3 h-3 text-[#C2A3F5]" />
                                            <span>Viber</span>
                                          </a>
                                        )}
                                      </>
                                    );
                                  })()}

                                  <button
                                    type="button"
                                    onClick={() =>
                                      void onUpdateCartOrderStatus(
                                        order.orderId,
                                        order.status === 'new' ? 'reviewed' : 'new'
                                      )
                                    }
                                    className="px-2.5 py-1.5 rounded bg-[#0E0E0E] hover:bg-[#191919] border border-[#949873]/30 text-[11px] text-[#EFE4CE] inline-flex items-center gap-1 cursor-pointer"
                                  >
                                    <CheckCircle2 className="w-3 h-3 text-[#949873]" />
                                    <span>
                                      {order.status === 'new'
                                        ? 'Ընդունել պատվերը'
                                        : 'Վերադարձնել նոր'}
                                    </span>
                                  </button>

                                  {!confirmingDelete ? (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setConfirmDeleteCartOrderId(order.orderId)
                                      }
                                      aria-label="Ջնջել պատվերը"
                                      className="p-1.5 rounded text-[#B8ACA0]/60 hover:text-[#E06C7E] hover:bg-[#1A060A] cursor-pointer ml-auto"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  ) : (
                                    <div className="ml-auto flex items-center gap-1.5 text-[11px]">
                                      <button
                                        type="button"
                                        onClick={() =>
                                          setConfirmDeleteCartOrderId(null)
                                        }
                                        className="px-2 py-1 rounded bg-[#141414] text-[#B8ACA0] hover:text-[#EFE4CE] cursor-pointer"
                                      >
                                        Ոչ
                                      </button>
                                      <button
                                        type="button"
                                        onClick={async () => {
                                          await onDeleteCartOrder(order.orderId);
                                          setConfirmDeleteCartOrderId(null);
                                          setSketchActionMsg(
                                            `«${order.orderId}» պատվերը ջնջվել է։`
                                          );
                                        }}
                                        className="px-2 py-1 rounded bg-[#7C1524] text-[#EFE4CE] hover:bg-[#961A2C] cursor-pointer"
                                      >
                                        Ջնջել
                                      </button>
                                    </div>
                                  )}
                                </div>
                              </div>
                            );
                          }

                          const sketch = entry.sketch;
                          const summaryText = buildOrderSummaryText({
                            sketchId: sketch.sketchId,
                            itemType: sketch.itemType,
                            motifId: sketch.motifId,
                            motifName: sketch.motifName,
                            customerName: sketch.customerName,
                            customerContact: sketch.customerContact,
                            note: sketch.note,
                            sketchImage: sketch.sketchImage,
                          });
                          const dateText = sketch.createdAt
                            ? sketch.createdAt.toDate().toLocaleString('hy-AM', {
                                year: 'numeric',
                                month: 'short',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit',
                              })
                            : '';
                          const confirmingDelete =
                            confirmDeleteSketchId === sketch.sketchId;

                          return (
                            <div
                              key={`sketch-${sketch.sketchId}`}
                              className={`rounded-xl bg-black border p-4 flex flex-col gap-3.5 ${
                                sketch.status === 'new'
                                  ? 'border-[#7C1524]/80'
                                  : 'border-[#949873]/25'
                              }`}
                            >
                              <div className="flex flex-col sm:flex-row gap-4">
                                <button
                                  type="button"
                                  onClick={() => setPreviewSketch(sketch)}
                                  title="Մեծացնել նկարը"
                                  className="w-full sm:w-36 aspect-square rounded-lg bg-[#120608] border border-[#EFE4CE]/20 hover:border-[#949873] overflow-hidden shrink-0 flex items-center justify-center cursor-pointer transition-colors"
                                >
                                  {sketch.sketchImage ? (
                                    <img
                                      src={sketch.sketchImage}
                                      alt={`${sketch.customerName} — ${sketch.motifName}`}
                                      className="w-full h-full object-contain"
                                    />
                                  ) : (
                                    <OrnamentVector
                                      motif={sketch.motifId}
                                      className="w-20 h-20"
                                    />
                                  )}
                                </button>

                                <div className="flex-1 min-w-0 space-y-2">
                                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                                    <span className="font-mono text-[#949873]">
                                      {sketch.sketchId}
                                    </span>
                                    <span
                                      className={`px-2 py-0.5 rounded font-medium ${
                                        sketch.status === 'new'
                                          ? 'bg-[#7C1524] text-[#EFE4CE]'
                                          : 'bg-[#0D1409] border border-[#949873]/40 text-[#949873]'
                                      }`}
                                    >
                                      {sketch.status === 'new'
                                        ? 'Նոր պատվեր'
                                        : 'Ընդունված'}
                                    </span>
                                  </div>

                                  <div className="font-serif text-base text-[#EFE4CE]">
                                    {sketch.itemType} · {sketch.motifName}
                                  </div>

                                  <div className="text-xs text-[#DFD2C3]">
                                    <span className="font-medium">
                                      {sketch.customerName}
                                    </span>{' '}
                                    ·{' '}
                                    <span className="font-mono text-[#949873]">
                                      {sketch.customerContact}
                                    </span>
                                  </div>

                                  {dateText && (
                                    <div className="text-[10px] text-[#B8ACA0]/75">
                                      Ուղարկված՝ {dateText}
                                    </div>
                                  )}

                                  <p className="text-[11px] text-[#B8ACA0] leading-snug whitespace-pre-line bg-[#0B0607] border border-[#EFE4CE]/10 rounded-lg p-2.5">
                                    {summaryText}
                                  </p>
                                </div>
                              </div>

                              <div className="flex flex-wrap items-center gap-2 pt-2.5 border-t border-[#949873]/15 mt-auto">
                                <button
                                  type="button"
                                  disabled={downloadingPdfId === sketch.sketchId}
                                  onClick={() => void handleDownloadOrderPdf(sketch)}
                                  className="px-2.5 py-1.5 rounded bg-[#949873] hover:bg-[#a6aa84] text-[11px] font-semibold text-black inline-flex items-center gap-1 cursor-pointer disabled:opacity-60"
                                >
                                  {downloadingPdfId === sketch.sketchId ? (
                                    <Loader2 className="w-3 h-3 animate-spin" />
                                  ) : (
                                    <FileText className="w-3 h-3" />
                                  )}
                                  <span>Ներբեռնել PDF</span>
                                </button>

                                {sketch.sketchImage && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const link = document.createElement('a');
                                      link.href = sketch.sketchImage;
                                      link.download = `${sketch.sketchId}.png`;
                                      document.body.appendChild(link);
                                      link.click();
                                      link.remove();
                                    }}
                                    className="px-2.5 py-1.5 rounded bg-[#141414] hover:bg-[#1F1F1F] border border-[#949873]/25 text-[11px] text-[#EFE4CE] inline-flex items-center gap-1 cursor-pointer"
                                  >
                                    <Download className="w-3 h-3 text-[#949873]" />
                                    <span>PNG</span>
                                  </button>
                                )}

                                {(() => {
                                  const waText = [
                                    `Բարև ${sketch.customerName}, շնորհակալություն NAKHSH-ում պատվերի համար։`,
                                    `Պատվերի կոդ՝ ${sketch.sketchId} (${sketch.itemType} · ${sketch.motifName})`,
                                    waPaymentNote.trim() ||
                                      'Վճարման տվյալները (MyAmeria)՝ ',
                                  ].join('\n');
                                  const waUrl = buildWhatsAppUrl(
                                    sketch.customerContact,
                                    waText
                                  );
                                  const viberUrl = buildViberUrl(sketch.customerContact);
                                  if (!waUrl && !viberUrl) return null;
                                  return (
                                    <>
                                      {waUrl && (
                                        <a
                                          href={waUrl}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="px-2.5 py-1.5 rounded bg-[#143321] hover:bg-[#1D472F] border border-[#25D366]/50 text-[11px] font-medium text-[#EFE4CE] inline-flex items-center gap-1 transition-colors"
                                        >
                                          <MessageCircle className="w-3 h-3 text-[#25D366]" />
                                          <span>WhatsApp</span>
                                        </a>
                                      )}
                                      {viberUrl && (
                                        <a
                                          href={viberUrl}
                                          onClick={() => handleCopyForViber(waText)}
                                          className="px-2.5 py-1.5 rounded bg-[#2A1D3D] hover:bg-[#3A2854] border border-[#9B72CF]/50 text-[11px] font-medium text-[#EFE4CE] inline-flex items-center gap-1 transition-colors"
                                        >
                                          <Phone className="w-3 h-3 text-[#C2A3F5]" />
                                          <span>Viber</span>
                                        </a>
                                      )}
                                    </>
                                  );
                                })()}

                                <button
                                  type="button"
                                  onClick={() =>
                                    void onUpdateSketchStatus(
                                      sketch.sketchId,
                                      sketch.status === 'new' ? 'reviewed' : 'new'
                                    )
                                  }
                                  className="px-2.5 py-1.5 rounded bg-[#0E0E0E] hover:bg-[#191919] border border-[#949873]/30 text-[11px] text-[#EFE4CE] inline-flex items-center gap-1 cursor-pointer"
                                >
                                  <CheckCircle2 className="w-3 h-3 text-[#949873]" />
                                  <span>
                                    {sketch.status === 'new'
                                      ? 'Ընդունել պատվերը'
                                      : 'Վերադարձնել նոր'}
                                  </span>
                                </button>

                                {!confirmingDelete ? (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setConfirmDeleteSketchId(sketch.sketchId)
                                    }
                                    aria-label="Ջնջել պատվերը"
                                    className="p-1.5 rounded text-[#B8ACA0]/60 hover:text-[#E06C7E] hover:bg-[#1A060A] cursor-pointer ml-auto"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                ) : (
                                  <div className="ml-auto flex items-center gap-1.5 text-[11px]">
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeleteSketchId(null)}
                                      className="px-2 py-1 rounded bg-[#141414] text-[#B8ACA0] hover:text-[#EFE4CE] cursor-pointer"
                                    >
                                      Ոչ
                                    </button>
                                    <button
                                      type="button"
                                      onClick={async () => {
                                        await onDeleteSketch(sketch.sketchId);
                                        setConfirmDeleteSketchId(null);
                                        setSketchActionMsg(
                                          `«${sketch.sketchId}» պատվերը ջնջվել է։`
                                        );
                                      }}
                                      className="px-2 py-1 rounded bg-[#7C1524] text-[#EFE4CE] hover:bg-[#961A2C] cursor-pointer"
                                    >
                                      Ջնջել
                                    </button>
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12">
              {/* Left Sidebar: Existing Items List */}
              <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-[#949873]/25 bg-[#080808] flex flex-col min-h-0 max-h-[34vh] lg:max-h-none">
                <div className="p-4 border-b border-[#949873]/15 space-y-3 shrink-0">
                  <button
                    type="button"
                    onClick={handleStartNew}
                    className="w-full py-2.5 px-4 rounded-lg bg-[#949873] hover:bg-[#A6AA83] text-black font-semibold text-xs sm:text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    Ավելացնել նոր իր
                  </button>

                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-[#949873] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={listSearch}
                      onChange={(e) => setListSearch(e.target.value)}
                      placeholder="Փնտրել կոդով կամ անունով..."
                      className="w-full pl-9 pr-3 py-2 rounded-lg bg-black border border-[#949873]/25 text-xs text-[#EFE4CE] placeholder:text-[#B8ACA0]/45 focus:outline-none focus:border-[#949873]"
                    />
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-3 space-y-2">
                  {filteredList.map((item) => {
                    const selected = !isCreating && editingCode === item.code;
                    const confirmingDelete = confirmDeleteCode === item.code;
                    return (
                      <div
                        key={item.code}
                        className={`rounded-lg border p-2.5 transition-colors ${
                          selected
                            ? 'bg-[#120407] border-[#949873]/70'
                            : 'bg-black/80 border-[#949873]/20 hover:border-[#949873]/45'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => handleSelectForEdit(item)}
                            className="flex-1 min-w-0 flex items-center gap-3 text-left cursor-pointer"
                          >
                            {item.image ? (
                              <img
                                src={item.image}
                                alt={item.name}
                                className="w-11 h-11 rounded object-cover bg-black shrink-0 border border-[#949873]/20"
                              />
                            ) : (
                              <div className="w-11 h-11 rounded bg-black shrink-0 border border-[#949873]/20 flex items-center justify-center">
                                <OrnamentVector
                                  motif={item.origin.motifId}
                                  className="w-8 h-8"
                                />
                              </div>
                            )}
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-mono text-[11px] text-[#949873]">
                                  {item.code}
                                </span>
                                <span className="font-mono text-[11px] text-[#B8ACA0] tabular-nums">
                                  {item.price.toLocaleString('hy-AM')} ֏
                                </span>
                              </div>
                              <div className="text-sm font-medium text-[#EFE4CE] truncate">
                                {item.name}
                              </div>
                              <div className="text-[11px] text-[#B8ACA0]/75 truncate">
                                {item.origin.region}
                              </div>
                            </div>
                          </button>

                          {items.length > 1 && !confirmingDelete && (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteCode(item.code)}
                              aria-label={`Ջնջել ${item.name}`}
                              className="p-2 rounded-md text-[#B8ACA0]/60 hover:text-[#E06C7E] hover:bg-[#1A060A] transition-colors cursor-pointer shrink-0"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>

                        {confirmingDelete && (
                          <div className="mt-2 pt-2 border-t border-[#7C1524]/40 flex items-center justify-between gap-2 text-xs">
                            <span className="text-[#E06C7E]">Ջնջե՞լ նմուշը</span>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteCode(null)}
                                className="px-2.5 py-1 rounded bg-[#141414] text-[#B8ACA0] hover:text-[#EFE4CE] cursor-pointer"
                              >
                                Ոչ
                              </button>
                              <button
                                type="button"
                                disabled={isSaving}
                                onClick={() => void handleConfirmDelete(item.code)}
                                className="px-2.5 py-1 rounded bg-[#7C1524] text-[#EFE4CE] hover:bg-[#961A2C] cursor-pointer disabled:opacity-50"
                              >
                                {isSaving ? '...' : 'Այո, ջնջել'}
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Reset Catalog Utility */}
                <div className="p-3 border-t border-[#949873]/20 bg-black shrink-0">
                  {!confirmReset ? (
                    <button
                      type="button"
                      disabled={isSaving}
                      onClick={() => setConfirmReset(true)}
                      className="w-full py-2 px-3 rounded-lg border border-[#949873]/25 text-xs text-[#B8ACA0] hover:text-[#EFE4CE] hover:border-[#949873]/50 inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Վերականգնել սկզբնական տվյալները
                    </button>
                  ) : (
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="text-[#EFE4CE]">Վերականգնե՞լ ամբողջը</span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={isSaving}
                          onClick={() => setConfirmReset(false)}
                          className="px-2.5 py-1 rounded bg-[#141414] text-[#B8ACA0] cursor-pointer disabled:opacity-50"
                        >
                          Չեղարկել
                        </button>
                        <button
                          type="button"
                          disabled={isSaving}
                          onClick={() => void handleConfirmReset()}
                          className="px-2.5 py-1 rounded bg-[#7C1524] text-[#EFE4CE] cursor-pointer disabled:opacity-50"
                        >
                          {isSaving ? '...' : 'Հաստատել'}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Right Pane: Create / Edit Form */}
              <form
                onSubmit={handleSubmit}
                className="lg:col-span-8 flex flex-col min-h-0 bg-[#050505]"
              >
                <div className="flex-1 overflow-y-auto p-5 sm:p-7 space-y-7">
                  {/* Status Banners */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#949873]/20">
                    <div>
                      <span className="text-xs font-mono text-[#949873] uppercase">
                        {isCreating ? 'Նոր գրառում' : `Խմբագրում · ${editingCode}`}
                      </span>
                      <h3 className="font-serif text-2xl text-[#EFE4CE]">
                        {isCreating
                          ? 'Ավելացնել նոր հագուստ կամ գորգ'
                          : form.name || 'Խմբագրել նմուշի տվյալները'}
                      </h3>
                    </div>

                    {!isCreating && editingCode && (
                      <button
                        type="button"
                        onClick={() => {
                          const current = items.find((i) => i.code === editingCode);
                          if (current) {
                            onPreviewInPassport(current);
                            onClose();
                          }
                        }}
                        className="px-3.5 py-2 rounded-lg bg-[#0E0E0E] hover:bg-[#191919] border border-[#949873]/30 text-xs text-[#949873] hover:text-[#EFE4CE] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <span>Դիտել կոդով անձնագիրը</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  {errorMsg && (
                    <div
                      role="alert"
                      className="p-3.5 rounded-lg bg-[#1A0509] border border-[#7C1524] text-xs sm:text-sm text-[#EFE4CE]"
                    >
                      {errorMsg}
                    </div>
                  )}

                  {savedNotice && (
                    <div className="p-3.5 rounded-lg bg-[#0D1409] border border-[#949873]/60 text-xs sm:text-sm text-[#EFE4CE] flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#949873] shrink-0" />
                      <span>{savedNotice}</span>
                    </div>
                  )}

                  {/* Group 1: Product Fields */}
                  <div className="space-y-4">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-[#949873]">
                      1. Հիմնական տվյալներ և լուսանկար
                    </h4>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs text-[#B8ACA0] mb-1.5">
                          Ապրանքի կոդ *
                        </label>
                        <input
                          type="text"
                          required
                          maxLength={24}
                          value={form.code}
                          onChange={(e) => handleFieldChange('code', e.target.value)}
                          placeholder="NKH-960"
                          className="w-full px-3.5 py-2.5 rounded-lg bg-black border border-[#949873]/30 font-mono text-sm text-[#EFE4CE] focus:outline-none focus:border-[#949873]"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-xs text-[#B8ACA0] mb-1.5">
                          Ապրանքի անվանում *
                        </label>
                        <input
                          type="text"
                          required
                          maxLength={120}
                          value={form.name}
                          onChange={(e) => handleFieldChange('name', e.target.value)}
                          placeholder="Օրինակ՝ Վերարկու «Անի»"
                          className="w-full px-3.5 py-2.5 rounded-lg bg-black border border-[#949873]/30 text-sm text-[#EFE4CE] focus:outline-none focus:border-[#949873]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs text-[#B8ACA0] mb-1.5">
                          Կատեգորիա
                        </label>
                        <select
                          value={form.category}
                          onChange={(e) =>
                            handleFieldChange(
                              'category',
                              e.target.value as ProductCategory
                            )
                          }
                          className="w-full px-3.5 py-2.5 rounded-lg bg-black border border-[#949873]/30 text-sm text-[#EFE4CE] focus:outline-none focus:border-[#949873]"
                        >
                          {PRODUCT_CATEGORIES.map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs text-[#B8ACA0] mb-1.5">
                          Գին (֏) *
                        </label>
                        <input
                          type="number"
                          required
                          min={1000}
                          step={500}
                          value={form.price}
                          onChange={(e) => handleFieldChange('price', e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-lg bg-black border border-[#949873]/30 font-mono text-sm text-[#EFE4CE] focus:outline-none focus:border-[#949873]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs text-[#B8ACA0] mb-1.5">
                          Չափսեր (ստորակետով)
                        </label>
                        <input
                          type="text"
                          value={form.sizesText}
                          onChange={(e) =>
                            handleFieldChange('sizesText', e.target.value)
                          }
                          placeholder="XS, S, M, L"
                          className="w-full px-3.5 py-2.5 rounded-lg bg-black border border-[#949873]/30 text-sm text-[#EFE4CE] focus:outline-none focus:border-[#949873]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs text-[#B8ACA0] mb-1.5">
                          Բաղադրություն
                        </label>
                        <input
                          type="text"
                          value={form.material}
                          onChange={(e) =>
                            handleFieldChange('material', e.target.value)
                          }
                          className="w-full px-3.5 py-2.5 rounded-lg bg-black border border-[#949873]/30 text-sm text-[#EFE4CE] focus:outline-none focus:border-[#949873]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-[#B8ACA0] mb-1.5">
                          Գունային երանգ
                        </label>
                        <input
                          type="text"
                          value={form.colorTone}
                          onChange={(e) =>
                            handleFieldChange('colorTone', e.target.value)
                          }
                          className="w-full px-3.5 py-2.5 rounded-lg bg-black border border-[#949873]/30 text-sm text-[#EFE4CE] focus:outline-none focus:border-[#949873]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs text-[#B8ACA0] mb-1.5">
                        Նկարագրություն
                      </label>
                      <textarea
                        rows={3}
                        maxLength={1500}
                        value={form.description}
                        onChange={(e) =>
                          handleFieldChange('description', e.target.value)
                        }
                        placeholder="Մանրամասներ հագուստի ձևվածքի և նախշի մասին..."
                        className="w-full px-3.5 py-2.5 rounded-lg bg-black border border-[#949873]/30 text-sm text-[#EFE4CE] focus:outline-none focus:border-[#949873]"
                      />
                    </div>

                    {/* Image URL + Upload */}
                    <div className="p-4 rounded-xl bg-black border border-[#949873]/20 flex flex-col sm:flex-row items-start sm:items-center gap-4">
                      <div className="w-24 h-24 rounded-lg bg-[#0B0B0B] border border-[#949873]/25 overflow-hidden shrink-0 flex items-center justify-center">
                        {sanitizeSafeImageUrl(form.image) ? (
                          <img
                            src={sanitizeSafeImageUrl(form.image)}
                            alt="Նմուշի լուսանկար"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <OrnamentVector
                            motif={form.motifId}
                            className="w-16 h-16"
                          />
                        )}
                      </div>

                      <div className="flex-1 w-full space-y-2.5">
                        <label className="block text-xs text-[#B8ACA0]">
                          Լուսանկարի հղում (URL) կամ ներբեռնում սարքից
                        </label>
                        <div className="flex flex-col sm:flex-row gap-2">
                          <input
                            type="text"
                            value={form.image}
                            onChange={(e) =>
                              handleFieldChange('image', e.target.value)
                            }
                            placeholder="https://... կամ /assets/..."
                            className="flex-1 px-3 py-2 rounded-lg bg-[#080808] border border-[#949873]/30 text-xs text-[#EFE4CE] focus:outline-none focus:border-[#949873]"
                          />
                          <label className="px-3.5 py-2 rounded-lg bg-[#141414] hover:bg-[#1E1E1E] border border-[#949873]/35 text-xs text-[#EFE4CE] inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0">
                            <ImagePlus className="w-3.5 h-3.5 text-[#949873]" />
                            <span>Ընտրել ֆայլ</span>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={handleImageFileUpload}
                              className="sr-only"
                            />
                          </label>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Group 2: Ornament & Region */}
                  <div className="space-y-4 pt-4 border-t border-[#949873]/20">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-[#949873]">
                      2. Նախշեր և տարածաշրջան
                    </h4>

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                      <div className="sm:col-span-3 flex justify-center p-3 rounded-xl bg-black border border-[#949873]/20">
                        <OrnamentVector
                          motif={form.motifId}
                          className="w-24 h-24"
                        />
                      </div>

                      <div className="sm:col-span-9 grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs text-[#B8ACA0] mb-1.5">
                            Նախշի վեկտոր (SVG)
                          </label>
                          <select
                            value={form.motifId}
                            onChange={(e) =>
                              handleFieldChange(
                                'motifId',
                                e.target.value as MotifType
                              )
                            }
                            className="w-full px-3.5 py-2.5 rounded-lg bg-black border border-[#949873]/30 text-sm text-[#EFE4CE] focus:outline-none focus:border-[#949873]"
                          >
                            {MOTIF_OPTIONS.map((opt) => (
                              <option key={opt.id} value={opt.id}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs text-[#B8ACA0] mb-1.5">
                            Կոճակի կարճ անվանում
                          </label>
                          <input
                            type="text"
                            value={form.armenianName}
                            onChange={(e) =>
                              handleFieldChange('armenianName', e.target.value)
                            }
                            placeholder="Օրինակ՝ Արևագորգ"
                            className="w-full px-3.5 py-2.5 rounded-lg bg-black border border-[#949873]/30 text-sm text-[#EFE4CE] focus:outline-none focus:border-[#949873]"
                          />
                        </div>

                        <div>
                          <label className="block text-xs text-[#B8ACA0] mb-1.5">
                            Նախշի լրիվ անվանում
                          </label>
                          <input
                            type="text"
                            value={form.motifName}
                            onChange={(e) =>
                              handleFieldChange('motifName', e.target.value)
                            }
                            className="w-full px-3.5 py-2.5 rounded-lg bg-black border border-[#949873]/30 text-sm text-[#EFE4CE] focus:outline-none focus:border-[#949873]"
                          />
                        </div>

                        <div>
                          <label className="block text-xs text-[#B8ACA0] mb-1.5">
                            Երկրամաս / տարածաշրջան
                          </label>
                          <input
                            type="text"
                            value={form.region}
                            onChange={(e) =>
                              handleFieldChange('region', e.target.value)
                            }
                            placeholder="Օրինակ՝ Արցախ, Սյունիք, Շիրակ"
                            className="w-full px-3.5 py-2.5 rounded-lg bg-black border border-[#949873]/30 text-sm text-[#EFE4CE] focus:outline-none focus:border-[#949873]"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs text-[#B8ACA0] mb-1.5">
                          Դարաշրջան
                        </label>
                        <input
                          type="text"
                          value={form.era}
                          onChange={(e) => handleFieldChange('era', e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-lg bg-black border border-[#949873]/30 text-sm text-[#EFE4CE] focus:outline-none focus:border-[#949873]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-[#B8ACA0] mb-1.5">
                          Բնական ներկանյութ
                        </label>
                        <input
                          type="text"
                          value={form.dyeOrigin}
                          onChange={(e) =>
                            handleFieldChange('dyeOrigin', e.target.value)
                          }
                          className="w-full px-3.5 py-2.5 rounded-lg bg-black border border-[#949873]/30 text-sm text-[#EFE4CE] focus:outline-none focus:border-[#949873]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-[#B8ACA0] mb-1.5">
                          Գործվածքի տեխնիկա
                        </label>
                        <input
                          type="text"
                          value={form.weavingTechnique}
                          onChange={(e) =>
                            handleFieldChange('weavingTechnique', e.target.value)
                          }
                          className="w-full px-3.5 py-2.5 rounded-lg bg-black border border-[#949873]/30 text-sm text-[#EFE4CE] focus:outline-none focus:border-[#949873]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs text-[#B8ACA0] mb-1.5">
                          Նախշի խորհրդանիշը
                        </label>
                        <textarea
                          rows={2}
                          value={form.symbolism}
                          onChange={(e) =>
                            handleFieldChange('symbolism', e.target.value)
                          }
                          className="w-full px-3.5 py-2.5 rounded-lg bg-black border border-[#949873]/30 text-sm text-[#EFE4CE] focus:outline-none focus:border-[#949873]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-[#B8ACA0] mb-1.5">
                          Պատմական համատեքստ
                        </label>
                        <textarea
                          rows={2}
                          value={form.history}
                          onChange={(e) =>
                            handleFieldChange('history', e.target.value)
                          }
                          className="w-full px-3.5 py-2.5 rounded-lg bg-black border border-[#949873]/30 text-sm text-[#EFE4CE] focus:outline-none focus:border-[#949873]"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Group 3: YouTube Karin Music */}
                  <div className="space-y-4 pt-4 border-t border-[#949873]/20">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-[#949873]">
                      3. «Կարին» համույթի YouTube տեսանյութը
                    </h4>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs text-[#B8ACA0] mb-1.5">
                          YouTube հղում կամ Video ID
                        </label>
                        <input
                          type="text"
                          value={form.youtubeInput}
                          onChange={(e) =>
                            handleFieldChange('youtubeInput', e.target.value)
                          }
                          placeholder="https://www.youtube.com/watch?v=..."
                          className="w-full px-3.5 py-2.5 rounded-lg bg-black border border-[#949873]/30 font-mono text-xs text-[#EFE4CE] focus:outline-none focus:border-[#949873]"
                        />
                        {previewYoutubeId && (
                          <p className="mt-1 text-[11px] font-mono text-[#949873]">
                            ID: {previewYoutubeId}
                          </p>
                        )}
                      </div>

                      <div>
                        <label className="block text-xs text-[#B8ACA0] mb-1.5">
                          Տեսանյութի վերնագիր
                        </label>
                        <input
                          type="text"
                          value={form.melodyTitle}
                          onChange={(e) =>
                            handleFieldChange('melodyTitle', e.target.value)
                          }
                          className="w-full px-3.5 py-2.5 rounded-lg bg-black border border-[#949873]/30 text-sm text-[#EFE4CE] focus:outline-none focus:border-[#949873]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs text-[#B8ACA0] mb-1.5">
                          Համույթ / Ալիք
                        </label>
                        <input
                          type="text"
                          value={form.melodyChannel}
                          onChange={(e) =>
                            handleFieldChange('melodyChannel', e.target.value)
                          }
                          className="w-full px-3.5 py-2.5 rounded-lg bg-black border border-[#949873]/30 text-sm text-[#EFE4CE] focus:outline-none focus:border-[#949873]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs text-[#B8ACA0] mb-1.5">
                          Երաժշտության տարածաշրջան
                        </label>
                        <input
                          type="text"
                          value={form.melodyRegion}
                          onChange={(e) =>
                            handleFieldChange('melodyRegion', e.target.value)
                          }
                          className="w-full px-3.5 py-2.5 rounded-lg bg-black border border-[#949873]/30 text-sm text-[#EFE4CE] focus:outline-none focus:border-[#949873]"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Sticky Save Footer */}
                <div className="px-5 py-4 border-t border-[#949873]/25 bg-black flex flex-wrap items-center justify-between gap-3 shrink-0">
                  <span className="text-xs text-[#B8ACA0]">
                    Փոփոխությունները պահպանվում են անվտանգ Firestore բազայում
                  </span>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={onClose}
                      className="px-4 py-2.5 rounded-lg bg-[#0E0E0E] hover:bg-[#191919] border border-[#949873]/25 text-xs sm:text-sm text-[#EFE4CE] transition-colors cursor-pointer"
                    >
                      Փակել
                    </button>
                    <button
                      type="submit"
                      disabled={isSaving}
                      className="px-5 py-2.5 rounded-lg bg-[#7C1524] hover:bg-[#961A2C] text-[#EFE4CE] font-medium text-xs sm:text-sm inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
                    >
                      {isSaving ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Save className="w-4 h-4" />
                      )}
                      {isSaving
                        ? 'Պահպանվում է...'
                        : isCreating
                          ? 'Ավելացնել հավաքածուում'
                          : 'Պահպանել փոփոխությունները'}
                    </button>
                  </div>
                </div>
              </form>
            </div>
                )}
              </div>
            )}
          </motion.div>

          {/* Full-Size Hand-Drawn Sketch Preview Lightbox */}
          {previewSketch && (
            <div
              className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm"
              role="dialog"
              aria-modal="true"
              onClick={() => setPreviewSketch(null)}
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-xl rounded-2xl bg-[#0B0406] border border-[#949873]/45 p-5 space-y-4 shadow-2xl"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-[11px] font-mono text-[#949873]">
                      {previewSketch.sketchId} · {previewSketch.itemType}
                    </div>
                    <h3 className="font-serif text-lg text-[#EFE4CE]">
                      {previewSketch.customerName} — {previewSketch.motifName}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPreviewSketch(null)}
                    aria-label="Փակել նախադիտումը"
                    className="p-1.5 rounded-full bg-black/70 text-[#B8ACA0] hover:text-[#EFE4CE] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="aspect-square w-full max-h-[60vh] mx-auto rounded-xl bg-[#120608] border border-[#EFE4CE]/20 overflow-hidden flex items-center justify-center">
                  {previewSketch.sketchImage ? (
                    <img
                      src={previewSketch.sketchImage}
                      alt={`${previewSketch.customerName} — ${previewSketch.motifName}`}
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <OrnamentVector
                      motif={previewSketch.motifId}
                      className="w-40 h-40"
                    />
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <span className="text-xs text-[#DFD2C3]">
                    Կապ՝{' '}
                    <span className="font-mono text-[#949873]">
                      {previewSketch.customerContact}
                    </span>
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={downloadingPdfId === previewSketch.sketchId}
                      onClick={() => void handleDownloadOrderPdf(previewSketch)}
                      className="px-3 py-1.5 rounded-lg bg-[#949873] hover:bg-[#a6aa84] text-xs font-semibold text-black inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>Ներբեռնել PDF</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewSketch(null)}
                      className="px-3 py-1.5 rounded-lg bg-black border border-[#EFE4CE]/25 text-xs text-[#EFE4CE] cursor-pointer"
                    >
                      Փակել
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </AnimatePresence>
  );
}
