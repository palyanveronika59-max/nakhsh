import { FormEvent, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Search,
  ShoppingBag,
  AlertCircle,
  Music2,
  ExternalLink,
  ArrowRight,
  Check,
} from 'lucide-react';
import {
  CatalogItem,
  findProductByCode,
  isValidYouTubeId,
  sanitizeProductCode,
  sanitizeSafeImageUrl,
} from '../data/catalog';
import { OrnamentVector } from './OrnamentVector';

interface CodeLookupSectionProps {
  items: CatalogItem[];
  selectedProduct: CatalogItem | null;
  onSelectProduct: (item: CatalogItem) => void;
  onAddToCart: (item: CatalogItem, size: string) => void;
  onBuyNow: (item: CatalogItem, size: string) => void;
}

export function CodeLookupSection({
  items,
  selectedProduct,
  onSelectProduct,
  onAddToCart,
  onBuyNow,
}: CodeLookupSectionProps) {
  const [inputCode, setInputCode] = useState(selectedProduct?.code ?? '');
  const [errorText, setErrorText] = useState<string | null>(null);
  const [autoplayTick, setAutoplayTick] = useState(0);
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    if (selectedProduct) {
      setInputCode(selectedProduct.code);
      setErrorText(null);
      setAddedFeedback(false);
    }
  }, [selectedProduct]);

  const handleLookup = (raw: string) => {
    const found = findProductByCode(raw, items);
    if (!found) {
      setErrorText(
        'Այս կոդով նմուշ չի գտնվել արհեստանոցի արխիվում։ Փորձեք ստորև նշված կոդերից մեկը՝ օրինակ NKH-101 կամ NKH-308։'
      );
      return;
    }

    setErrorText(null);
    setInputCode(found.code);
    setAutoplayTick((n) => n + 1);
    onSelectProduct(found);
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    handleLookup(inputCode);
  };

  return (
    <section
      id="passport"
      className="py-8 sm:py-16 md:py-20 border-t border-[#EFE4CE]/10 bg-transparent"
    >
      <div className="px-4 sm:px-10">
        <div className="max-w-3xl">
          <p className="text-[10px] sm:text-xs font-medium tracking-widest uppercase text-[#949873]">
            Ապրանքի անձնագիր · Նախշի ծագումը և «Կարին» համույթի YouTube երաժշտությունը
          </p>
          <h2 className="mt-1.5 sm:mt-3 font-serif text-xl sm:text-4xl md:text-5xl font-medium text-[#EFE4CE] leading-tight">
            Մուտքագրեք ապրանքի կոդը՝ նախշի պատմությունը բացահայտելու համար
          </h2>
          <p className="mt-2 sm:mt-4 text-xs sm:text-base text-[#B8ACA0] leading-snug sm:leading-relaxed max-w-2xl">
            NAKHSH-ի յուրաքանչյուր նմուշ ունի իր անհատական կոդը։ Մուտքագրեք կոդը պիտակից կամ
            ընտրեք նմուշ՝ կտեսնեք ապրանքի տվյալները, գորգի նախշի տարածաշրջանը և
            ավտոմատ կմիանա հենց նույն երկրամասի պարն ու երգը «Կարին» համույթի YouTube ալիքից։
          </p>
        </div>

        {/* Code Input Form */}
        <form
          onSubmit={onSubmit}
          className="mt-4 sm:mt-8 flex flex-row gap-2 sm:gap-3 max-w-2xl"
        >
          <div className="relative flex-1 min-w-0">
            <label htmlFor="product-code-input" className="sr-only">
              Ապրանքի կոդ
            </label>
            <Search
              className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#949873] absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="product-code-input"
              type="text"
              maxLength={24}
              value={inputCode}
              onChange={(e) => setInputCode(sanitizeProductCode(e.target.value))}
              placeholder="Օրինակ՝ NKH-101"
              className="w-full pl-9 pr-3 py-2.5 sm:pl-11 sm:pr-4 sm:py-3.5 bg-black/35 border border-[#EFE4CE]/20 rounded-xl text-[#EFE4CE] placeholder:text-[#B8ACA0]/55 font-mono text-xs sm:text-sm focus:outline-none focus:border-[#949873] focus-visible:ring-2 focus-visible:ring-[#949873]/40 transition-colors"
            />
          </div>
          <button
            type="submit"
            className="px-3.5 py-2.5 sm:px-6 sm:py-3.5 rounded-xl bg-[#7C1524] hover:bg-[#961A2C] text-[#EFE4CE] font-medium text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#949873]"
          >
            Գտնել նմուշը
          </button>
        </form>

        {/* Quick Select Codes */}
        <div className="mt-3 sm:mt-4 flex flex-wrap items-center gap-1.5 sm:gap-2">
          <span className="text-[10px] sm:text-xs text-[#B8ACA0] mr-1">Հավաքածուի կոդերը.</span>
          {items.map((item) => {
            const active = selectedProduct?.code === item.code;
            return (
              <button
                key={item.code}
                type="button"
                onClick={() => handleLookup(item.code)}
                className={`px-2 py-1 sm:px-3 sm:py-1.5 rounded-lg font-mono text-[10px] sm:text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#949873] ${
                  active
                    ? 'bg-[#949873] text-black font-semibold'
                    : 'bg-black/35 text-[#EFE4CE] hover:bg-black/55 border border-[#EFE4CE]/15'
                }`}
              >
                {item.code}
              </button>
            );
          })}
        </div>

        {/* Error State */}
        <AnimatePresence mode="wait">
          {errorText && (
            <motion.div
              key="lookup-error"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="mt-6 max-w-2xl p-4 rounded-xl bg-[#7C1524]/30 border border-[#7C1524] flex items-start gap-3 text-sm text-[#EFE4CE]"
              role="alert"
            >
              <AlertCircle className="w-5 h-5 text-[#EFE4CE] shrink-0 mt-0.5" />
              <span>{errorText}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Lookup Result Passport */}
        <AnimatePresence mode="wait">
          {selectedProduct ? (
            <motion.div
              key={selectedProduct.code}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="mt-5 sm:mt-10 grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 items-stretch bg-black/32 backdrop-blur-md border border-[#EFE4CE]/15 rounded-2xl p-3.5 sm:p-6 md:p-8 shadow-2xl"
            >
              {/* Left Column: Product Card Details */}
              <div className="lg:col-span-5 flex flex-col justify-between gap-4 sm:gap-6">
                <div>
                  <div className="aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#1A0508] border border-[#EFE4CE]/15 flex items-center justify-center">
                    {sanitizeSafeImageUrl(selectedProduct.image) ? (
                      <img
                        src={sanitizeSafeImageUrl(selectedProduct.image)}
                        alt={selectedProduct.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <OrnamentVector
                        motif={selectedProduct.origin.motifId}
                        className="w-24 h-24 sm:w-32 sm:h-32"
                      />
                    )}
                  </div>
                  <div className="mt-3 sm:mt-5 flex items-baseline justify-between gap-3">
                    <span className="font-mono text-[10px] sm:text-xs text-[#949873]">
                      {selectedProduct.code} · {selectedProduct.category}
                    </span>
                    <span className="font-mono text-sm sm:text-lg font-medium text-[#EFE4CE] tabular-nums">
                      {selectedProduct.price.toLocaleString('hy-AM')} ֏
                    </span>
                  </div>
                  <h3 className="mt-1 sm:mt-2 font-serif text-lg sm:text-2xl md:text-3xl text-[#EFE4CE]">
                    {selectedProduct.name}
                  </h3>
                  <p className="mt-1.5 sm:mt-2.5 text-xs sm:text-sm text-[#B8ACA0] leading-snug sm:leading-relaxed">
                    {selectedProduct.description}
                  </p>
                  <dl className="mt-3 sm:mt-4 pt-3 sm:pt-4 border-t border-[#EFE4CE]/12 space-y-1.5 sm:space-y-2 text-[11px] sm:text-xs">
                    <div className="flex justify-between gap-3">
                      <dt className="text-[#B8ACA0]">Բաղադրություն</dt>
                      <dd className="text-[#EFE4CE] text-right">{selectedProduct.material}</dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-[#B8ACA0]">Գունային երանգ</dt>
                      <dd className="text-[#EFE4CE] text-right">{selectedProduct.colorTone}</dd>
                    </div>
                  </dl>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      onBuyNow(selectedProduct, selectedProduct.sizes[0] ?? 'M')
                    }
                    className="py-2.5 sm:py-3 px-3 sm:px-4 rounded-xl bg-[#7C1524] hover:bg-[#961A2C] text-[#EFE4CE] font-medium text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span>Գնել</span>
                    <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onAddToCart(selectedProduct, selectedProduct.sizes[0] ?? 'M');
                      setAddedFeedback(true);
                      window.setTimeout(() => setAddedFeedback(false), 1400);
                    }}
                    className={`py-2.5 sm:py-3 px-3 sm:px-4 rounded-xl font-medium text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap border ${
                      addedFeedback
                        ? 'bg-[#949873] border-[#949873] text-black font-semibold'
                        : 'bg-black/35 hover:bg-black/55 border-[#EFE4CE]/22 text-[#EFE4CE]'
                    }`}
                  >
                    {addedFeedback ? (
                      <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    ) : (
                      <ShoppingBag className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#949873]" />
                    )}
                    <span>{addedFeedback ? 'Զամբյուղում է' : 'Զամբյուղ'}</span>
                  </button>
                </div>
              </div>

              {/* Right Column: Origin of the Pattern + Official KARIN YouTube Embed */}
              <div className="lg:col-span-7 flex flex-col justify-between gap-4 sm:gap-6 lg:border-l lg:border-[#EFE4CE]/12 lg:pl-8">
                <div>
                  <div className="flex flex-row items-center justify-between gap-3 sm:gap-6 pb-4 sm:pb-6 border-b border-[#EFE4CE]/12">
                    <div>
                      <p className="text-[10px] sm:text-xs font-medium tracking-wider uppercase text-[#949873]">
                        Նախշի ծագումնաբանությունը
                      </p>
                      <h4 className="mt-1 font-serif text-lg sm:text-2xl md:text-3xl text-[#EFE4CE]">
                        {selectedProduct.origin.motifName}
                      </h4>
                      <p className="mt-0.5 sm:mt-1 text-xs sm:text-sm text-[#B8ACA0]">
                        {selectedProduct.origin.armenianName} · {selectedProduct.origin.region} ·{' '}
                        {selectedProduct.origin.era}
                      </p>
                    </div>

                    <div className="shrink-0 bg-[#160508]/90 rounded-xl p-2 sm:p-3 border border-[#EFE4CE]/15">
                      <OrnamentVector
                        motif={selectedProduct.origin.motifId}
                        className="w-16 h-16 sm:w-28 sm:h-28"
                      />
                    </div>
                  </div>

                  <div className="mt-4 sm:mt-6 space-y-3 sm:space-y-4 text-xs sm:text-sm leading-snug sm:leading-relaxed text-[#EFE4CE]">
                    <div>
                      <h5 className="text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-[#949873] mb-1">
                        Նախշի խորհրդանիշը
                      </h5>
                      <p className="text-[#B8ACA0]">{selectedProduct.origin.symbolism}</p>
                    </div>
                    <div>
                      <h5 className="text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-[#949873] mb-1">
                        Պատմական համատեքստ
                      </h5>
                      <p className="text-[#B8ACA0]">{selectedProduct.origin.history}</p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-4 pt-1 sm:pt-2">
                      <div className="p-2.5 sm:p-3.5 rounded-xl bg-black/28 border border-[#EFE4CE]/12">
                        <div className="text-[10px] sm:text-xs text-[#949873] font-medium mb-0.5 sm:mb-1">
                          Բնական ներկանյութ
                        </div>
                        <div className="text-[11px] sm:text-xs text-[#B8ACA0] leading-snug sm:leading-relaxed">
                          {selectedProduct.origin.dyeOrigin}
                        </div>
                      </div>
                      <div className="p-2.5 sm:p-3.5 rounded-xl bg-black/28 border border-[#EFE4CE]/12">
                        <div className="text-[10px] sm:text-xs text-[#949873] font-medium mb-0.5 sm:mb-1">
                          Գործվածքի տեխնիկա
                        </div>
                        <div className="text-[11px] sm:text-xs text-[#B8ACA0] leading-snug sm:leading-relaxed">
                          {selectedProduct.origin.weavingTechnique}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Official KARIN YouTube Channel Player (Unmodified Original Audio/Video) */}
                {(() => {
                  const safeYoutubeId = isValidYouTubeId(
                    selectedProduct.melody.youtubeId
                  )
                    ? selectedProduct.melody.youtubeId.trim()
                    : 'jrRcZkTvlcQ';
                  return (
                    <div className="rounded-xl bg-black/45 border border-[#EFE4CE]/15 overflow-hidden text-[#EFE4CE]">
                      <div className="px-3 py-2 sm:px-4 sm:py-3 border-b border-[#EFE4CE]/12 flex flex-wrap items-center justify-between gap-2 sm:gap-3">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 sm:gap-2 text-[10px] sm:text-xs text-[#B8ACA0]">
                            <Music2 className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#949873] shrink-0" />
                            <span className="truncate">
                              {selectedProduct.melody.channelName} ·{' '}
                              {selectedProduct.melody.region}
                            </span>
                          </div>
                          <div className="text-xs sm:text-base font-serif font-medium text-[#EFE4CE] truncate">
                            {selectedProduct.melody.title}
                          </div>
                        </div>

                        <a
                          href={`https://www.youtube.com/watch?v=${encodeURIComponent(safeYoutubeId)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[10px] sm:text-xs text-[#949873] hover:text-[#EFE4CE] inline-flex items-center gap-1 sm:gap-1.5 transition-colors whitespace-nowrap shrink-0"
                        >
                          <span>Բացել YouTube-ում</span>
                          <ExternalLink className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                        </a>
                      </div>

                      <div className="aspect-video w-full bg-black">
                        <iframe
                          key={`${safeYoutubeId}-${autoplayTick}`}
                          src={`https://www.youtube.com/embed/${encodeURIComponent(safeYoutubeId)}?autoplay=1&rel=0`}
                          title={`${selectedProduct.melody.title} — ${selectedProduct.melody.channelName}`}
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                          sandbox="allow-scripts allow-same-origin allow-presentation allow-popups"
                          referrerPolicy="strict-origin-when-cross-origin"
                          allowFullScreen
                          className="w-full h-full border-0"
                        />
                      </div>
                    </div>
                  );
                })()}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="lookup-empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mt-5 sm:mt-10 p-4 sm:p-8 rounded-2xl border border-dashed border-[#EFE4CE]/22 bg-black/28 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 sm:gap-6"
            >
              <div>
                <h3 className="font-serif text-base sm:text-xl text-[#EFE4CE]">
                  Ընտրեք կոդ հավաքածուից կամ մուտքագրեք ձեռքով
                </h3>
                <p className="mt-1 text-xs sm:text-sm text-[#B8ACA0]">
                  Կոդը հաստատելուց անմիջապես հետո կբացվի նմուշի անձնագիրը և ավտոմատ կմիանա «Կարին» համույթի YouTube կատարումը։
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleLookup(items[0]?.code ?? 'NKH-101')}
                className="px-4 py-2 sm:px-5 sm:py-2.5 rounded-xl bg-[#7C1524] hover:bg-[#961A2C] text-[#EFE4CE] font-medium text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Բացել օրինակ՝ {items[0]?.code ?? 'NKH-101'}
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
