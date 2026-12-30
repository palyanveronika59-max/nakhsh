import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { Timestamp } from 'firebase/firestore';
import { ArrowRight, Inbox, Settings2, ShieldCheck, ShoppingBag } from 'lucide-react';
import {
  BRAND_LOGO_URL,
  CATALOG_ITEMS,
  CatalogItem,
  findProductByCode,
  HERO_CAMPAIGN_IMAGE,
  ProductCategory,
  sanitizeProductCode,
  sanitizeSafeImageUrl,
  VISHAPAGORG_BACKDROP_IMAGE,
} from './data/catalog';
import {
  auth,
  CartOrderRecord,
  CustomSketchRecord,
  deleteCartOrder,
  deleteCatalogItemFromFirestore,
  deleteCustomSketch,
  isVerifiedOwner,
  resetCatalogInFirestore,
  saveCatalogItemToFirestore,
  signInWithGoogleOwner,
  signOutAdmin,
  subscribeToCartOrders,
  subscribeToCatalog,
  subscribeToCustomSketches,
  updateCartOrderStatus,
  updateCustomSketchStatus,
} from './firebase';
import { CodeLookupSection } from './components/CodeLookupSection';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CartDrawer, CartEntry } from './components/CartDrawer';
import { OrnamentVector } from './components/OrnamentVector';
import { QrCodeSection } from './components/QrCodeSection';
import { AdminPanelModal } from './components/AdminPanelModal';
import { CustomMotifStudio } from './components/CustomMotifStudio';
import {
  ARMENIA_REGIONS,
  ArmeniaRegionId,
  ArmeniaRegionsMap,
  doesItemMatchRegion,
} from './components/ArmeniaRegionsMap';
import { BotanicalCrest, BotanicalFrieze } from './components/BotanicalFrieze';

type CategoryFilter = 'Բոլորը' | ProductCategory;

const CATEGORIES: CategoryFilter[] = [
  'Բոլորը',
  'Վերարկուներ և ժակետներ',
  'Զգեստներ',
  'Տրիկոտաժ և շալեր',
  'Գորգեր',
];

export default function App() {
  const [catalogItems, setCatalogItems] = useState<CatalogItem[]>(CATALOG_ITEMS);
  const [catalogFromFirestore, setCatalogFromFirestore] = useState(false);
  const [createdAtMap, setCreatedAtMap] = useState<Record<string, Timestamp>>({});
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('Բոլորը');
  const [passportProduct, setPassportProduct] = useState<CatalogItem | null>(null);
  const [modalProduct, setModalProduct] = useState<CatalogItem | null>(null);
  const [cartEntries, setCartEntries] = useState<CartEntry[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [adminInitialTab, setAdminInitialTab] = useState<'catalog' | 'sketches'>('sketches');
  const [selectedArchiveMotifIndex, setSelectedArchiveMotifIndex] = useState(0);
  const [selectedMapRegionId, setSelectedMapRegionId] =
    useState<ArmeniaRegionId | null>(null);
  const [customSketches, setCustomSketches] = useState<CustomSketchRecord[]>([]);
  const [cartOrders, setCartOrders] = useState<CartOrderRecord[]>([]);
  const [justAddedCode, setJustAddedCode] = useState<string | null>(null);
  const [cartCornerPulse, setCartCornerPulse] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const prefersReducedMotion = useReducedMotion();
  const initialUrlCodeHandled = useRef(false);
  const cartFeedbackTimerRef = useRef<number | null>(null);
  const copyrightTapRef = useRef<{ count: number; lastAt: number }>({
    count: 0,
    lastAt: 0,
  });

  const isOwner = isVerifiedOwner(authUser);
  const newSketchesCount = customSketches.filter((s) => s.status === 'new').length;
  const newCartOrdersCount = cartOrders.filter((o) => o.status === 'new').length;
  const newOrdersCount = newSketchesCount + newCartOrdersCount;

  const openAdminPanel = (tab: 'catalog' | 'sketches' = 'sketches') => {
    setAdminInitialTab(tab);
    setIsAdminOpen(true);
  };

  const handleCopyrightTap = () => {
    const now = Date.now();
    if (now - copyrightTapRef.current.lastAt > 1200) {
      copyrightTapRef.current = { count: 1, lastAt: now };
      return;
    }
    const nextCount = copyrightTapRef.current.count + 1;
    copyrightTapRef.current = { count: nextCount, lastAt: now };
    if (nextCount >= 3) {
      copyrightTapRef.current = { count: 0, lastAt: 0 };
      openAdminPanel('sketches');
    }
  };

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      setAuthUser(user);
      setAuthReady(true);
    });
    return () => unsubscribeAuth();
  }, []);

  useEffect(() => {
    const unsubscribeCatalog = subscribeToCatalog(
      (snapshotState) => {
        setCatalogItems(snapshotState.items);
        setCatalogFromFirestore(snapshotState.fromFirestore);
        setCreatedAtMap(snapshotState.createdAtMap);
      },
      (error) => {
        console.error('Catalog subscription error:', error);
      }
    );
    return () => unsubscribeCatalog();
  }, []);

  useEffect(() => {
    if (!authReady || !isOwner) {
      setCustomSketches([]);
      setCartOrders([]);
      return;
    }
    const unsubscribeSketches = subscribeToCustomSketches(
      (records) => {
        setCustomSketches(records);
      },
      (error) => {
        console.error('Custom sketches subscription error:', error);
      }
    );
    const unsubscribeCartOrders = subscribeToCartOrders(
      (records) => {
        setCartOrders(records);
      },
      (error) => {
        console.error('Cart orders subscription error:', error);
      }
    );
    return () => {
      unsubscribeSketches();
      unsubscribeCartOrders();
    };
  }, [authReady, isOwner]);

  useEffect(() => {
    if (initialUrlCodeHandled.current) return;
    const params = new URLSearchParams(window.location.search);
    const rawCodeParam = params.get('code');
    if (!rawCodeParam) {
      initialUrlCodeHandled.current = true;
      return;
    }
    const cleanCodeParam = sanitizeProductCode(rawCodeParam);
    if (!cleanCodeParam) {
      initialUrlCodeHandled.current = true;
      return;
    }
    const found = findProductByCode(cleanCodeParam, catalogItems);
    if (found) {
      setPassportProduct(found);
      initialUrlCodeHandled.current = true;
    }
  }, [catalogItems]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('admin') === '1' || window.location.hash === '#admin') {
      openAdminPanel('sketches');
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        openAdminPanel('sketches');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const filteredItems =
    activeCategory === 'Բոլորը'
      ? catalogItems
      : catalogItems.filter((item) => item.category === activeCategory);

  const totalCartCount = cartEntries.reduce((sum, entry) => sum + entry.quantity, 0);

  const handleAddToCart = (
    item: CatalogItem,
    size: string,
    openCheckout = false
  ) => {
    setCartEntries((prev) => {
      const existingIndex = prev.findIndex(
        (entry) => entry.item.code === item.code && entry.size === size
      );
      if (existingIndex >= 0) {
        return prev.map((entry, idx) =>
          idx === existingIndex ? { ...entry, quantity: entry.quantity + 1 } : entry
        );
      }
      return [...prev, { item, size, quantity: 1 }];
    });

    if (openCheckout) {
      setIsCartOpen(true);
      return;
    }

    setJustAddedCode(item.code);
    setCartCornerPulse(true);
    if (cartFeedbackTimerRef.current) {
      window.clearTimeout(cartFeedbackTimerRef.current);
    }
    cartFeedbackTimerRef.current = window.setTimeout(() => {
      setJustAddedCode(null);
      setCartCornerPulse(false);
    }, 1400);
  };

  const handleBuyNow = (item: CatalogItem, size: string) => {
    handleAddToCart(item, size, true);
  };

  const handleUpdateQty = (code: string, size: string, delta: number) => {
    setCartEntries((prev) =>
      prev
        .map((entry) =>
          entry.item.code === code && entry.size === size
            ? { ...entry, quantity: entry.quantity + delta }
            : entry
        )
        .filter((entry) => entry.quantity > 0)
    );
  };

  const handleRemoveCartItem = (code: string, size: string) => {
    setCartEntries((prev) =>
      prev.filter((entry) => !(entry.item.code === code && entry.size === size))
    );
  };

  const handleInspectCodeAndPlay = (item: CatalogItem) => {
    setPassportProduct(item);
    const el = document.getElementById('passport');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSignIn = async () => {
    setAuthError(null);
    try {
      await signInWithGoogleOwner();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : String(error ?? '');
      if (message.includes('popup-closed-by-user')) {
        setAuthError('Մուտքի պատուհանը փակվել է։ Խնդրում ենք կրկին փորձել։');
      } else {
        setAuthError('Google մուտքը չհաջողվեց։ Խնդրում ենք կրկին փորձել։');
      }
    }
  };

  const handleSignOut = async () => {
    setAuthError(null);
    await signOutAdmin();
  };

  const handleAddCatalogItem = async (newItem: CatalogItem) => {
    const activeUser = auth.currentUser;
    if (!activeUser || !isVerifiedOwner(activeUser) || !isOwner) {
      throw new Error('Unauthorized');
    }
    await saveCatalogItemToFirestore(newItem, activeUser.uid, {
      needsInitialSeed: !catalogFromFirestore,
      currentItems: catalogItems,
    });
    setFailedImages((prev) => {
      const next = { ...prev };
      delete next[newItem.code];
      return next;
    });
  };

  const handleUpdateCatalogItem = async (
    originalCode: string,
    updatedItem: CatalogItem
  ) => {
    const activeUser = auth.currentUser;
    if (!activeUser || !isVerifiedOwner(activeUser) || !isOwner) {
      throw new Error('Unauthorized');
    }
    await saveCatalogItemToFirestore(updatedItem, activeUser.uid, {
      originalCode,
      existingCreatedAt:
        originalCode === updatedItem.code
          ? createdAtMap[originalCode] ?? null
          : null,
      needsInitialSeed: !catalogFromFirestore,
      currentItems: catalogItems,
    });
    setPassportProduct((prev) =>
      prev && prev.code === originalCode ? updatedItem : prev
    );
    setModalProduct((prev) =>
      prev && prev.code === originalCode ? updatedItem : prev
    );
    setCartEntries((prev) =>
      prev.map((entry) =>
        entry.item.code === originalCode
          ? { ...entry, item: updatedItem }
          : entry
      )
    );
    setFailedImages((prev) => {
      const next = { ...prev };
      delete next[originalCode];
      delete next[updatedItem.code];
      return next;
    });
  };

  const handleDeleteCatalogItem = async (code: string) => {
    const activeUser = auth.currentUser;
    if (!activeUser || !isVerifiedOwner(activeUser) || !isOwner) {
      throw new Error('Unauthorized');
    }
    await deleteCatalogItemFromFirestore(code, activeUser.uid, {
      needsInitialSeed: !catalogFromFirestore,
      currentItems: catalogItems,
    });
    if (selectedArchiveMotifIndex >= Math.max(0, catalogItems.length - 1)) {
      setSelectedArchiveMotifIndex(Math.max(0, catalogItems.length - 2));
    }
    setPassportProduct((prev) => (prev?.code === code ? null : prev));
    setModalProduct((prev) => (prev?.code === code ? null : prev));
  };

  const handleResetCatalog = async () => {
    const activeUser = auth.currentUser;
    if (!activeUser || !isVerifiedOwner(activeUser) || !isOwner) {
      throw new Error('Unauthorized');
    }
    await resetCatalogInFirestore(
      activeUser.uid,
      catalogItems.map((i) => i.code)
    );
    setSelectedArchiveMotifIndex(0);
    setFailedImages({});
  };

  const handleUpdateSketchStatus = async (
    sketchId: string,
    status: 'new' | 'reviewed'
  ) => {
    const activeUser = auth.currentUser;
    if (!activeUser || !isVerifiedOwner(activeUser) || !isOwner) {
      throw new Error('Unauthorized');
    }
    await updateCustomSketchStatus(sketchId, status);
  };

  const handleDeleteSketch = async (sketchId: string) => {
    const activeUser = auth.currentUser;
    if (!activeUser || !isVerifiedOwner(activeUser) || !isOwner) {
      throw new Error('Unauthorized');
    }
    await deleteCustomSketch(sketchId);
  };

  const handleUpdateCartOrderStatus = async (
    orderId: string,
    status: 'new' | 'reviewed'
  ) => {
    const activeUser = auth.currentUser;
    if (!activeUser || !isVerifiedOwner(activeUser) || !isOwner) {
      throw new Error('Unauthorized');
    }
    await updateCartOrderStatus(orderId, status);
  };

  const handleDeleteCartOrder = async (orderId: string) => {
    const activeUser = auth.currentUser;
    if (!activeUser || !isVerifiedOwner(activeUser) || !isOwner) {
      throw new Error('Unauthorized');
    }
    await deleteCartOrder(orderId);
  };

  const archiveMotifs = catalogItems;
  const activeArchiveItem =
    archiveMotifs[selectedArchiveMotifIndex] ??
    archiveMotifs[0] ??
    CATALOG_ITEMS[0];
  const selectedMapRegion =
    ARMENIA_REGIONS.find((r) => r.id === selectedMapRegionId) ?? null;

  const handleSelectMapRegion = (regionId: ArmeniaRegionId | null) => {
    setSelectedMapRegionId(regionId);
    if (!regionId) return;
    const region = ARMENIA_REGIONS.find((r) => r.id === regionId);
    if (!region) return;
    if (activeArchiveItem && doesItemMatchRegion(activeArchiveItem, region)) {
      return;
    }
    const firstMatchIdx = archiveMotifs.findIndex((m) =>
      doesItemMatchRegion(m, region)
    );
    if (firstMatchIdx >= 0) {
      setSelectedArchiveMotifIndex(firstMatchIdx);
    }
  };

  return (
    <div className="min-h-screen bg-[#070203] text-[#EFE4CE] relative overflow-x-hidden">
      {/* Fixed Full-Bleed Authentic Armenian Vishapagorg Carpet Backdrop */}
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 pointer-events-none select-none overflow-hidden"
      >
        <img
          src={VISHAPAGORG_BACKDROP_IMAGE}
          alt=""
          className="w-full h-full object-cover object-center opacity-100 brightness-[0.82] contrast-[1.08] saturate-[1.1]"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 35%, rgba(8, 2, 3, 0.08) 0%, rgba(7, 2, 3, 0.34) 100%)',
          }}
        />
      </div>

      {/* Frosted Translucent Obsidian Glass Panel */}
      <div className="relative z-10 min-h-screen max-w-6xl mx-auto my-0 sm:my-6 rounded-none sm:rounded-3xl bg-[#140608]/30 backdrop-blur-[14px] border-x sm:border border-[#EFE4CE]/15 shadow-[0_24px_90px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col">
        {/* Top Bar: Translucent Frosted Header */}
        <header className="sticky top-0 z-40 bg-black/20 backdrop-blur-md border-b border-[#EFE4CE]/12">
          <div className="px-4 sm:px-10 py-3 sm:py-4 flex items-center justify-between gap-3 sm:gap-6">
            {/* Zone 1: Brand Logo + Wordmark */}
            <a
              href="#top"
              className="flex items-center gap-2 sm:gap-3 whitespace-nowrap shrink-0"
            >
              <img
                src={BRAND_LOGO_URL}
                alt="NAKHSH լոգոտիպ"
                className="h-8 w-8 sm:h-10 sm:w-10 object-contain rounded-[4px]"
              />
              <span className="font-serif text-base sm:text-2xl font-semibold tracking-widest text-[#EFE4CE]">
                NAKHSH
              </span>
            </a>

            {/* Zone 2: 5 Single-line Nav Links */}
            <nav
              aria-label="Հիմնական նավիգացիա"
              className="hidden md:flex items-center gap-6 text-sm text-[#B8ACA0]"
            >
              <a
                href="#passport"
                className="hover:text-[#EFE4CE] transition-colors whitespace-nowrap shrink-0"
              >
                Կոդով որոնում
              </a>
              <a
                href="#collection"
                className="hover:text-[#EFE4CE] transition-colors whitespace-nowrap shrink-0"
              >
                Հավաքածու
              </a>
              <a
                href="#origins"
                className="hover:text-[#EFE4CE] transition-colors whitespace-nowrap shrink-0"
              >
                Նախշեր
              </a>
              <a
                href="#studio"
                className="hover:text-[#EFE4CE] transition-colors whitespace-nowrap shrink-0"
              >
                Նկարել նախշ
              </a>
              <a
                href="#qr"
                className="hover:text-[#EFE4CE] transition-colors whitespace-nowrap shrink-0"
              >
                QR կոդ
              </a>
            </nav>

            {/* Zone 3: Admin (Owner Only) & Cart Actions */}
            <div className="shrink-0 flex items-center gap-1.5 sm:gap-2.5">
              {isOwner && (
                <>
                  <button
                    type="button"
                    onClick={() => openAdminPanel('sketches')}
                    className="px-2.5 py-1.5 sm:px-3 sm:py-2 rounded-lg bg-black/35 hover:bg-black/55 border border-[#D4AF6A]/45 text-[#EFE4CE] text-[11px] sm:text-sm font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Inbox className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#D4AF6A]" />
                    <span>Պատվերներ ({newOrdersCount})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openAdminPanel('catalog')}
                    className="px-2.5 py-1.5 sm:px-3 sm:py-2 rounded-lg bg-black/35 hover:bg-black/55 border border-[#EFE4CE]/20 text-[#EFE4CE] text-[11px] sm:text-sm font-medium inline-flex items-center gap-1 sm:gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#949873]" />
                    <span>Ադմին</span>
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => setIsCartOpen(true)}
                className={`px-2.5 py-1.5 sm:px-4 sm:py-2 rounded-lg bg-[#7C1524] hover:bg-[#961A2C] text-[#EFE4CE] text-[11px] sm:text-sm font-medium inline-flex items-center gap-1.5 sm:gap-2 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                  cartCornerPulse ? 'ring-2 ring-[#D4AF6A] scale-105' : ''
                }`}
              >
                <ShoppingBag className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span>Զամբյուղ ({totalCartCount})</span>
              </button>
            </div>
          </div>
        </header>

        <main id="top" className="flex-1">
          {/* Hero Section: First-Page Composition Harmonized into Frosted Oxblood & Obsidian Glass */}
          <section className="relative overflow-hidden bg-gradient-to-br from-[#68111B]/72 via-[#3F0A11]/62 to-[#140608]/45 text-[#EFE4CE] py-6 sm:py-12 md:py-16 px-4 sm:px-10 border-b border-[#EFE4CE]/14">
            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 lg:gap-12 items-center">
              {/* Left: Cream-Matted Campaign Portrait Frame */}
              <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
                className="lg:col-span-5 bg-[#EFE4CE]/90 p-2 sm:p-3 rounded-xl sm:rounded-2xl border border-[#EFE4CE]/35 shadow-2xl max-w-[275px] sm:max-w-sm mx-auto lg:max-w-none w-full"
              >
                <div className="relative rounded-lg sm:rounded-xl overflow-hidden bg-[#4E0C14] aspect-[3/4] max-h-[340px] sm:max-h-[480px] w-full">
                  {!failedImages['hero'] ? (
                    <img
                      src={HERO_CAMPAIGN_IMAGE}
                      alt="Հայկական ավանդական մատանիներով և ապարանջանով ձեռք՝ NAKHSH գրությամբ թղթե բացիկը պահած կարմիր ֆոնի վրա"
                      referrerPolicy="no-referrer"
                      onError={() => setFailedImages((p) => ({ ...p, hero: true }))}
                      className="w-full h-full object-cover object-center"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center p-6 sm:p-10 bg-[#2C080E]">
                      <OrnamentVector motif="arevagorg" className="w-24 h-24 sm:w-40 sm:h-40" />
                      <span className="mt-3 sm:mt-4 font-serif text-base sm:text-xl text-[#EFE4CE]">
                        NAKHSH · Երևան
                      </span>
                    </div>
                  )}
                </div>
              </motion.div>

              {/* Right: Editorial Poster Typography & Bottom Controls */}
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1], delay: 0.06 }}
                className="lg:col-span-7 flex flex-col justify-between py-1 sm:py-2 space-y-3.5 sm:space-y-6"
              >
                <div className="flex items-center gap-2.5 sm:gap-3.5">
                  <BotanicalCrest className="w-9 h-9 sm:w-12 sm:h-12 text-[#EFE4CE] shrink-0" />
                  <div className="text-[10px] sm:text-xs tracking-wider uppercase text-[#EFE4CE]/80">
                    Երևան · Հայկական գորգարվեստ և ազգային հագուստ
                  </div>
                </div>

                <div>
                  <h1 className="font-serif text-2xl sm:text-5xl lg:text-[54px] font-medium text-[#EFE4CE] leading-[1.12] sm:leading-[1.06]">
                    Հայոց գորգի շունչը հագուստի մեջ
                  </h1>

                  <div className="mt-3 sm:mt-6">
                    <p className="text-xs sm:text-lg font-medium text-[#EFE4CE]">
                      Հայկական 7 արխիվային նախշեր
                    </p>
                    <div className="mt-1.5 mb-2.5 sm:mt-2.5 sm:mb-4 w-28 sm:w-44 border-t border-[#EFE4CE]/30" />
                    <p className="text-[11px] sm:text-[15px] text-[#EFE4CE]/85 leading-snug sm:leading-relaxed max-w-lg">
                      Արցախի, Սյունիքի, Շիրակի, Վայոց ձորի և Լոռի-Փամբակի հին
                      գորգանախշերը՝ մուգ թավշյա և բուրգունդի կտավի վրա։ Մուտքագրեք
                      ապրանքի կոդը՝ ծանոթանալու նախշի ծագմանն ու լսելու «Կարին» համույթի երաժշտությունը։
                    </p>
                  </div>
                </div>

                {/* Bottom Hero Action Row */}
                <div className="pt-3 sm:pt-4 border-t border-[#EFE4CE]/18 flex flex-wrap items-center gap-2 sm:gap-5">
                  <span className="text-[10px] sm:text-sm text-[#B8ACA0]">
                    Որդան Կարմիր · «Կարին» համույթ
                  </span>
                  <a
                    href="#passport"
                    className="px-3.5 py-1.5 sm:px-5 sm:py-2.5 rounded-xl border border-[#EFE4CE]/35 hover:border-[#EFE4CE] hover:bg-black/30 text-[11px] sm:text-sm font-medium text-[#EFE4CE] inline-flex items-center gap-1.5 sm:gap-2 transition-colors whitespace-nowrap"
                  >
                    Մուտքագրել կոդը
                    <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                  </a>
                  <a
                    href="#collection"
                    className="px-3.5 py-1.5 sm:px-5 sm:py-2.5 rounded-xl bg-[#EFE4CE] hover:bg-white text-black text-[11px] sm:text-sm font-semibold transition-colors whitespace-nowrap"
                  >
                    Հավաքածու
                  </a>
                </div>
              </motion.div>
            </div>
          </section>

          {/* Subtle Dark-Glass Botanical Frieze Transition */}
          <BotanicalFrieze variant="dark-glass" count={16} />

          {/* Section 1: Product Code Lookup + Origin + Official KARIN YouTube Music */}
          <CodeLookupSection
            items={catalogItems}
            selectedProduct={passportProduct}
            onSelectProduct={setPassportProduct}
            onAddToCart={handleAddToCart}
            onBuyNow={handleBuyNow}
          />

          {/* Section 2: Featured Clothing & Carpet Collection */}
          <section
            id="collection"
            className="py-8 sm:py-16 md:py-20 border-t border-[#EFE4CE]/10 bg-transparent"
          >
            <div className="px-4 sm:px-10">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 sm:gap-6">
                <div>
                  <p className="text-[10px] sm:text-xs font-medium tracking-widest uppercase text-[#949873]">
                    Հավաքածու
                  </p>
                  <h2 className="mt-1 sm:mt-2 font-serif text-xl sm:text-4xl font-medium text-[#EFE4CE]">
                    Հագուստ և հավաքածուական գորգեր
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                  {/* Interactive Filter Tabs */}
                  <div
                    role="tablist"
                    aria-label="Կատեգորիաների զտիչ"
                    className="flex flex-wrap items-center gap-1 sm:gap-1.5 p-1 bg-black/35 border border-[#EFE4CE]/15 rounded-xl"
                  >
                    {CATEGORIES.map((category) => {
                      const active = activeCategory === category;
                      return (
                        <button
                          key={category}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setActiveCategory(category)}
                          className={`px-2 py-1 sm:px-3.5 sm:py-1.5 rounded-lg text-[10px] sm:text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                            active
                              ? 'bg-[#949873] text-black font-semibold'
                              : 'text-[#B8ACA0] hover:text-[#EFE4CE]'
                          }`}
                        >
                          {category}
                        </button>
                      );
                    })}
                  </div>

                  {isOwner && (
                    <button
                      type="button"
                      onClick={() => openAdminPanel('catalog')}
                      className="px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-lg bg-black/35 hover:bg-black/55 border border-[#EFE4CE]/20 text-[10px] sm:text-xs font-medium text-[#EFE4CE] inline-flex items-center gap-1 sm:gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Settings2 className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#949873]" />
                      <span>Կառավարել / Ավելացնել</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Single Horizontal Compact Strip on Mobile / 3-Column Grid on Desktop */}
              <div className="mt-4 sm:mt-10 flex flex-nowrap overflow-x-auto snap-x snap-mandatory gap-2.5 pb-2 -mx-1 px-1 sm:mx-0 sm:px-0 sm:pb-0 sm:grid sm:grid-cols-2 lg:grid-cols-3 sm:gap-7 sm:overflow-visible">
                {filteredItems.map((item, idx) => (
                  <motion.article
                    key={item.code}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.1 }}
                    transition={{
                      duration: 0.45,
                      delay: idx * 0.04,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="group w-[166px] shrink-0 snap-start sm:w-auto bg-black/32 backdrop-blur-md border border-[#EFE4CE]/15 rounded-xl sm:rounded-2xl overflow-hidden flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5 hover:border-[#949873]/60"
                  >
                    <div>
                      <button
                        type="button"
                        onClick={() => setModalProduct(item)}
                        className="block w-full aspect-square sm:aspect-[4/3] overflow-hidden bg-black/45 cursor-pointer text-left"
                      >
                        {sanitizeSafeImageUrl(item.image) && !failedImages[item.code] ? (
                          <img
                            src={sanitizeSafeImageUrl(item.image)}
                            alt={item.name}
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setFailedImages((p) => ({ ...p, [item.code]: true }))
                            }
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-black/40">
                            <OrnamentVector
                              motif={item.origin.motifId}
                              className="w-16 h-16 sm:w-28 sm:h-28"
                            />
                          </div>
                        )}
                      </button>

                      <div className="p-2.5 sm:p-5">
                        <div className="flex items-center justify-between gap-1 sm:gap-2 text-[9px] sm:text-xs text-[#B8ACA0]">
                          <span className="font-mono text-[#949873] shrink-0">
                            {item.code}
                          </span>
                          <span className="truncate">{item.origin.region}</span>
                        </div>

                        <h3 className="mt-1 sm:mt-2 font-serif text-xs sm:text-2xl text-[#EFE4CE] leading-tight line-clamp-2">
                          <button
                            type="button"
                            onClick={() => setModalProduct(item)}
                            className="text-left hover:text-[#949873] transition-colors cursor-pointer"
                          >
                            {item.name}
                          </button>
                        </h3>

                        <p className="mt-1 sm:mt-1.5 text-[9px] sm:text-xs text-[#B8ACA0] line-clamp-1 sm:line-clamp-2 leading-snug sm:leading-relaxed">
                          {item.origin.motifName} · {item.material}
                        </p>
                      </div>
                    </div>

                    <div className="px-2.5 pb-2.5 pt-2 sm:px-5 sm:pb-5 sm:pt-3 border-t border-[#EFE4CE]/12 flex flex-col gap-1.5 sm:gap-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[11px] sm:text-base font-medium text-[#EFE4CE] tabular-nums">
                          {item.price.toLocaleString('hy-AM')} ֏
                        </span>
                        <button
                          type="button"
                          onClick={() => handleInspectCodeAndPlay(item)}
                          className="px-1.5 py-0.5 sm:px-2.5 sm:py-1 rounded-lg bg-black/40 hover:bg-black/60 border border-[#EFE4CE]/15 text-[9px] sm:text-xs text-[#EFE4CE] transition-colors cursor-pointer whitespace-nowrap"
                        >
                          Նախշ և ձայն
                        </button>
                      </div>

                      <div className="grid grid-cols-2 gap-1.5 sm:gap-2">
                        <button
                          type="button"
                          onClick={() => handleBuyNow(item, item.sizes[0] ?? 'M')}
                          className="px-2 py-1.5 sm:px-3 sm:py-2 rounded-lg bg-[#7C1524] hover:bg-[#961A2C] text-[10px] sm:text-xs font-medium text-[#EFE4CE] transition-colors cursor-pointer whitespace-nowrap text-center"
                        >
                          Գնել
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAddToCart(item, item.sizes[0] ?? 'M')}
                          className={`px-2 py-1.5 sm:px-3 sm:py-2 rounded-lg text-[10px] sm:text-xs font-medium transition-colors cursor-pointer whitespace-nowrap text-center border ${
                            justAddedCode === item.code
                              ? 'bg-[#949873] border-[#949873] text-black font-semibold'
                              : 'bg-black/40 hover:bg-black/60 border-[#EFE4CE]/20 text-[#EFE4CE]'
                          }`}
                        >
                          {justAddedCode === item.code ? 'Զամբյուղում է' : 'Զամբյուղ'}
                        </button>
                      </div>
                    </div>
                  </motion.article>
                ))}
              </div>
            </div>
          </section>

          {/* Section 3: Armenian Ornaments & Vordan Karmir Heritage */}
          <section
            id="origins"
            className="relative overflow-hidden py-8 sm:py-16 md:py-20 border-t border-[#EFE4CE]/10 bg-transparent"
          >
            {/* Subtle Ambient Watermark Ornament Backdrop */}
            <div
              aria-hidden="true"
              className="pointer-events-none select-none absolute inset-0 flex items-center justify-center overflow-hidden"
            >
              <AnimatePresence mode="sync" initial={false}>
                <motion.div
                  key={`${activeArchiveItem.origin.motifId}-${activeArchiveItem.origin.region}`}
                  initial={
                    prefersReducedMotion
                      ? { opacity: 0.24, scale: 1 }
                      : { opacity: 0, scale: 0.9 }
                  }
                  animate={{ opacity: 0.24, scale: 1 }}
                  exit={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, scale: 1.05 }
                  }
                  transition={
                    prefersReducedMotion
                      ? { duration: 0.01 }
                      : { duration: 0.75, ease: [0.16, 1, 0.3, 1] }
                  }
                  className="absolute flex items-center justify-center will-change-transform"
                >
                  <div
                    className="absolute inset-0 scale-125 rounded-full blur-2xl"
                    style={{
                      background:
                        'radial-gradient(circle, rgba(124, 21, 36, 0.25) 0%, rgba(148, 152, 115, 0.08) 44%, transparent 72%)',
                    }}
                  />
                  <OrnamentVector
                    motif={activeArchiveItem.origin.motifId}
                    className="relative w-[240px] h-[240px] sm:w-[480px] sm:h-[480px] lg:w-[600px] lg:h-[600px]"
                  />
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="relative z-10 px-4 sm:px-10 grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-10 lg:gap-12 items-start">
              {/* Left Column: Intro + Interactive Armenia Map */}
              <div className="lg:col-span-6 space-y-4 sm:space-y-6">
                <div className="space-y-2 sm:space-y-4">
                  <p className="text-[10px] sm:text-xs font-medium tracking-widest uppercase text-[#949873]">
                    Որդան Կարմիր և տարածաշրջանային նախշեր
                  </p>
                  <h2 className="font-serif text-xl sm:text-4xl font-medium text-[#EFE4CE]">
                    Հայկական գորգերի ավանդական նախշերը՝ ըստ երկրամասերի
                  </h2>
                  <p className="text-xs sm:text-base text-[#B8ACA0] leading-snug sm:leading-relaxed">
                    Յուրաքանչյուր նախշ կրում է իր տարածաշրջանի հիշողությունը՝ Արցախից և
                    Սյունիքից մինչև Վայոց ձոր, Շիրակ և Լոռի-Փամբակ։ Սեղմեք քարտեզի
                    որևէ շրջանի վրա՝ ընդգծելու տվյալ մարզի նախշերը։
                  </p>
                </div>

                <ArmeniaRegionsMap
                  items={archiveMotifs}
                  selectedRegionId={selectedMapRegionId}
                  activeItem={activeArchiveItem}
                  onSelectRegion={handleSelectMapRegion}
                />
              </div>

              {/* Right Column: Highlighted Regional Ornaments + Study Frame */}
              <div className="lg:col-span-6 space-y-4 sm:space-y-6">
                <div className="rounded-2xl bg-black/28 backdrop-blur-md border border-[#EFE4CE]/15 p-3.5 sm:p-6 space-y-3 sm:space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-[11px] sm:text-xs font-medium text-[#949873]">
                      {selectedMapRegion ? (
                        <span>
                          «{selectedMapRegion.name}» երկրամասի նախշերը (
                          {
                            archiveMotifs.filter((m) =>
                              doesItemMatchRegion(m, selectedMapRegion)
                            ).length
                          }
                          )
                        </span>
                      ) : (
                        <span>Ընտրեք նախշը՝ կառուցվածքն ու երկրամասը դիտելու համար.</span>
                      )}
                    </div>
                    {selectedMapRegion && (
                      <button
                        type="button"
                        onClick={() => handleSelectMapRegion(null)}
                        className="text-[10px] sm:text-[11px] text-[#B8ACA0] hover:text-[#EFE4CE] underline underline-offset-4 cursor-pointer"
                      >
                        Բոլորը
                      </button>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-1.5 sm:gap-2">
                    {archiveMotifs.map((m, idx) => {
                      const active = idx === selectedArchiveMotifIndex;
                      const matchesSelectedRegion = selectedMapRegion
                        ? doesItemMatchRegion(m, selectedMapRegion)
                        : false;
                      const isDimmed = Boolean(
                        selectedMapRegion && !matchesSelectedRegion
                      );

                      return (
                        <button
                          key={m.code}
                          type="button"
                          onClick={() => setSelectedArchiveMotifIndex(idx)}
                          className={`px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-lg text-[10px] sm:text-xs font-medium transition-all duration-200 cursor-pointer whitespace-nowrap ${
                            active && matchesSelectedRegion
                              ? 'bg-[#7C1524] text-[#EFE4CE] ring-2 ring-[#949873] font-semibold'
                              : active
                                ? 'bg-[#7C1524] text-[#EFE4CE]'
                                : matchesSelectedRegion
                                  ? 'bg-[#949873]/20 text-[#EFE4CE] border border-[#949873]/70 font-semibold'
                                  : isDimmed
                                    ? 'bg-black/20 text-[#B8ACA0]/45 border border-[#EFE4CE]/8 opacity-45 hover:opacity-90'
                                    : 'bg-black/35 text-[#B8ACA0] hover:text-[#EFE4CE] border border-[#EFE4CE]/15'
                          }`}
                        >
                          {m.origin.armenianName}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Ornament Study Frame */}
                <div className="bg-black/32 backdrop-blur-md border border-[#EFE4CE]/15 rounded-2xl p-4 sm:p-8 flex flex-col sm:flex-row items-center gap-4 sm:gap-8">
                  <div className="shrink-0 bg-[#160508]/90 rounded-xl p-2.5 sm:p-4 border border-[#EFE4CE]/15">
                    <OrnamentVector
                      key={activeArchiveItem.origin.motifId}
                      motif={activeArchiveItem.origin.motifId}
                      className="w-24 h-24 sm:w-40 sm:h-40"
                    />
                  </div>

                  <div className="space-y-2 sm:space-y-3 text-center sm:text-left">
                    <div className="font-mono text-[10px] sm:text-xs text-[#949873]">
                      {activeArchiveItem.origin.region} · {activeArchiveItem.origin.era}
                    </div>
                    <h3 className="font-serif text-lg sm:text-2xl text-[#EFE4CE]">
                      {activeArchiveItem.origin.motifName}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#B8ACA0] leading-snug sm:leading-relaxed">
                      {activeArchiveItem.origin.symbolism}
                    </p>
                    <button
                      type="button"
                      onClick={() => handleInspectCodeAndPlay(activeArchiveItem)}
                      className="pt-1 text-[11px] sm:text-xs text-[#949873] hover:text-[#EFE4CE] inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      Բացել ({activeArchiveItem.code}) և դիտել «Կարին» տեսանյութը
                      <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Atelier Story — 3-Column Dark Frosted Glass Band */}
          <section
            id="atelier"
            className="py-8 sm:py-16 md:py-20 border-t border-[#EFE4CE]/10 bg-transparent"
          >
            <div className="px-4 sm:px-10 grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-8">
              <div className="rounded-2xl bg-black/28 backdrop-blur-md border border-[#EFE4CE]/15 p-4 sm:p-6">
                <h3 className="font-serif text-lg sm:text-2xl text-[#EFE4CE]">
                  Արհեստանոց Երևանում
                </h3>
                <p className="mt-1.5 sm:mt-2 text-xs sm:text-sm text-[#B8ACA0] leading-snug sm:leading-relaxed">
                  Աբովյան փողոց, 18։ Վերարկուների և ժակետների անհատական կար՝ ձեր տոհմական
                  տարածաշրջանի արխիվային գորգանախշի ընտրությամբ։
                </p>
              </div>
              <div className="rounded-2xl bg-black/28 backdrop-blur-md border border-[#EFE4CE]/15 p-4 sm:p-6">
                <h3 className="font-serif text-lg sm:text-2xl text-[#EFE4CE]">
                  Ջուլհակային արվեստ
                </h3>
                <p className="mt-1.5 sm:mt-2 text-xs sm:text-sm text-[#B8ACA0] leading-snug sm:leading-relaxed">
                  Ժակարդային ժապավենները և խավավոր հատվածները ստեղծվում են բարձրլեռնային
                  ոչխարի բրդից և թթենու մետաքսից՝ բնական ներկումով։
                </p>
              </div>
              <div className="rounded-2xl bg-black/28 backdrop-blur-md border border-[#EFE4CE]/15 p-4 sm:p-6">
                <h3 className="font-serif text-lg sm:text-2xl text-[#EFE4CE]">
                  Նույնականացման կոդ
                </h3>
                <p className="mt-1.5 sm:mt-2 text-xs sm:text-sm text-[#B8ACA0] leading-snug sm:leading-relaxed">
                  Յուրաքանչյուր նմուշ ուղեկցվում է մետաղական պիտակով և QR կոդով՝ նախշի
                  ծագումնաբանությունը կայքում ստուգելու համար։
                </p>
              </div>
            </div>
          </section>

          {/* Section 4: Interactive Custom Motif Studio */}
          <CustomMotifStudio />

          {/* Section 5: Scannable QR Code */}
          <QrCodeSection items={catalogItems} />
        </main>

        {/* Footer */}
        <footer className="border-t border-[#EFE4CE]/12 bg-black/28 backdrop-blur-md py-6 sm:py-8 px-4 sm:px-10 text-[#B8ACA0]">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4 text-[10px] sm:text-xs">
            <div className="flex items-center gap-2 sm:gap-3">
              <img
                src={BRAND_LOGO_URL}
                alt="NAKHSH"
                className="w-6 h-6 sm:w-8 sm:h-8 object-contain rounded"
              />
              <span className="font-serif text-sm sm:text-base tracking-wider text-[#EFE4CE]">
                NAKHSH · Հայկական նախշերի տուն
              </span>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6">
              <a href="#passport" className="hover:text-[#EFE4CE] transition-colors">
                Կոդով որոնում
              </a>
              <a href="#collection" className="hover:text-[#EFE4CE] transition-colors">
                Հավաքածու
              </a>
              <a href="#studio" className="hover:text-[#EFE4CE] transition-colors">
                Նկարել նախշ
              </a>
              <a href="#qr" className="hover:text-[#EFE4CE] transition-colors">
                QR կոդ
              </a>
              {isOwner && (
                <button
                  type="button"
                  onClick={() => openAdminPanel('sketches')}
                  className="text-[#949873] hover:text-[#EFE4CE] transition-colors cursor-pointer"
                >
                  Ադմին պանել
                </button>
              )}
            </div>
            <div onClick={handleCopyrightTap} className="select-none font-mono">
              © 2026 NAKHSH
            </div>
          </div>
        </footer>
      </div>

      <ProductDetailModal
        item={modalProduct}
        onClose={() => setModalProduct(null)}
        onAddToCart={handleAddToCart}
        onBuyNow={handleBuyNow}
        onInspectCodeAndPlay={handleInspectCodeAndPlay}
      />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        entries={cartEntries}
        onUpdateQty={handleUpdateQty}
        onRemove={handleRemoveCartItem}
        onClearCart={() => setCartEntries([])}
      />

      <AdminPanelModal
        isOpen={isAdminOpen}
        onClose={() => setIsAdminOpen(false)}
        initialTab={adminInitialTab}
        items={catalogItems}
        customSketches={customSketches}
        cartOrders={cartOrders}
        authReady={authReady}
        authUser={authUser}
        isOwner={isOwner}
        authError={authError}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
        onAddItem={handleAddCatalogItem}
        onUpdateItem={handleUpdateCatalogItem}
        onDeleteItem={handleDeleteCatalogItem}
        onResetCatalog={handleResetCatalog}
        onUpdateSketchStatus={handleUpdateSketchStatus}
        onDeleteSketch={handleDeleteSketch}
        onUpdateCartOrderStatus={handleUpdateCartOrderStatus}
        onDeleteCartOrder={handleDeleteCartOrder}
        onPreviewInPassport={handleInspectCodeAndPlay}
      />
    </div>
  );
}
