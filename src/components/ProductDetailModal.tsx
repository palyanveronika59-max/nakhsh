import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X, ShoppingBag, Music2, ArrowRight, Ruler } from 'lucide-react';
import { CatalogItem, sanitizeSafeImageUrl } from '../data/catalog';
import { OrnamentVector } from './OrnamentVector';

interface ProductDetailModalProps {
  item: CatalogItem | null;
  onClose: () => void;
  onAddToCart: (item: CatalogItem, size: string) => void;
  onBuyNow: (item: CatalogItem, size: string) => void;
  onInspectCodeAndPlay: (item: CatalogItem) => void;
}

export function ProductDetailModal({
  item,
  onClose,
  onAddToCart,
  onBuyNow,
  onInspectCodeAndPlay,
}: ProductDetailModalProps) {
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [showSizeGuide, setShowSizeGuide] = useState(false);

  const SIZE_GUIDE_ROWS = [
    { size: 'XS', chest: '82–85', waist: '64–67', hips: '88–91' },
    { size: 'S', chest: '86–89', waist: '68–71', hips: '92–95' },
    { size: 'M', chest: '90–94', waist: '72–76', hips: '96–100' },
    { size: 'L', chest: '95–99', waist: '77–81', hips: '101–105' },
    { size: 'XL', chest: '100–105', waist: '82–87', hips: '106–111' },
  ];

  useEffect(() => {
    if (item) {
      setSelectedSize(item.sizes[0] ?? '');
      setShowSizeGuide(false);
    }
  }, [item]);

  useEffect(() => {
    if (!item) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [item, onClose]);

  return (
    <AnimatePresence>
      {item && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pdp-title"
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
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-4xl bg-[#0D0D0D] border border-[#949873]/30 rounded-2xl overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-12 max-h-[90vh] overflow-y-auto"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Փակել պատուհանը"
              className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full bg-black/70 hover:bg-black text-[#EFE4CE] flex items-center justify-center border border-[#949873]/30 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="md:col-span-6 bg-black aspect-[4/3] md:aspect-auto md:h-full flex items-center justify-center">
              {sanitizeSafeImageUrl(item.image) ? (
                <img
                  src={sanitizeSafeImageUrl(item.image)}
                  alt={item.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                <OrnamentVector
                  motif={item.origin.motifId}
                  className="w-40 h-40"
                />
              )}
            </div>

            <div className="md:col-span-6 p-4 sm:p-8 flex flex-col justify-between gap-4 sm:gap-6">
              <div>
                <div className="flex items-center gap-2 text-[10px] sm:text-xs font-mono text-[#949873]">
                  <span>{item.code}</span>
                  <span aria-hidden="true">·</span>
                  <span>{item.category}</span>
                </div>

                <h3
                  id="pdp-title"
                  className="mt-1.5 sm:mt-2 font-serif text-xl sm:text-3xl font-medium text-[#EFE4CE]"
                >
                  {item.name}
                </h3>

                <div className="mt-1 sm:mt-2 font-mono text-base sm:text-xl font-medium text-[#EFE4CE] tabular-nums">
                  {item.price.toLocaleString('hy-AM')} ֏
                </div>

                <p className="mt-2.5 sm:mt-4 text-xs sm:text-sm text-[#B8ACA0] leading-snug sm:leading-relaxed">
                  {item.description}
                </p>

                <div className="mt-4 sm:mt-5 pt-3 sm:pt-4 border-t border-[#949873]/20 space-y-1.5 sm:space-y-2 text-[11px] sm:text-xs">
                  <div className="flex justify-between gap-3">
                    <span className="text-[#B8ACA0]/75">Նախշ</span>
                    <span className="text-[#EFE4CE] text-right">
                      {item.origin.motifName}
                    </span>
                  </div>
                  <div className="flex justify-between gap-3">
                    <span className="text-[#B8ACA0]/75">Տարածաշրջան</span>
                    <span className="text-[#EFE4CE] text-right">
                      {item.origin.region}
                    </span>
                  </div>
                  <div className="flex justify-between gap-3">
                    <span className="text-[#B8ACA0]/75">Բաղադրություն</span>
                    <span className="text-[#EFE4CE] text-right">{item.material}</span>
                  </div>
                </div>

                <div className="mt-4 sm:mt-6">
                  <div className="flex items-center justify-between gap-2 mb-1.5 sm:mb-2">
                    <div className="text-[11px] sm:text-xs font-medium text-[#B8ACA0]">
                      Չափս
                    </div>
                    {item.category !== 'Գորգեր' && (
                      <button
                        type="button"
                        onClick={() => setShowSizeGuide((prev) => !prev)}
                        className="inline-flex items-center gap-1 text-[10px] sm:text-xs text-[#949873] hover:text-[#EFE4CE] transition-colors cursor-pointer"
                      >
                        <Ruler className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                        <span className="underline underline-offset-2">
                          Չափսերի աղյուսակ
                        </span>
                      </button>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-1.5 sm:gap-2">
                    {item.sizes.map((size) => {
                      const active = selectedSize === size;
                      return (
                        <button
                          key={size}
                          type="button"
                          onClick={() => setSelectedSize(size)}
                          className={`px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-lg text-[11px] sm:text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                            active
                              ? 'bg-[#949873] text-black font-semibold'
                              : 'bg-black text-[#DFD2C3] hover:bg-[#191919] border border-[#949873]/25'
                          }`}
                        >
                          {size}
                        </button>
                      );
                    })}
                  </div>

                  <AnimatePresence initial={false}>
                    {showSizeGuide && item.category !== 'Գորգեր' && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <div className="mt-3 rounded-xl bg-black/50 border border-[#949873]/25 overflow-hidden">
                          <table className="w-full text-[10px] sm:text-xs text-center border-collapse">
                            <thead>
                              <tr className="bg-[#949873]/12 text-[#949873] border-b border-[#949873]/20">
                                <th className="py-1.5 px-2 font-medium text-left">Չափս</th>
                                <th className="py-1.5 px-2 font-medium">Կուրծք</th>
                                <th className="py-1.5 px-2 font-medium">Գոտկատեղ</th>
                                <th className="py-1.5 px-2 font-medium">Կոնք</th>
                              </tr>
                            </thead>
                            <tbody className="font-mono tabular-nums text-[#DFD2C3]">
                              {SIZE_GUIDE_ROWS.map((row) => {
                                const isSelected = selectedSize === row.size;
                                return (
                                  <tr
                                    key={row.size}
                                    className={`border-b border-[#949873]/10 last:border-b-0 ${
                                      isSelected
                                        ? 'bg-[#949873]/20 text-[#EFE4CE] font-semibold'
                                        : ''
                                    }`}
                                  >
                                    <td className="py-1.5 px-2 text-left text-[#949873]">
                                      {row.size}
                                    </td>
                                    <td className="py-1.5 px-2">{row.chest}</td>
                                    <td className="py-1.5 px-2">{row.waist}</td>
                                    <td className="py-1.5 px-2">{row.hips}</td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                          <div className="px-2.5 py-1 text-[9px] sm:text-[10px] text-[#B8ACA0]/75 text-right border-t border-[#949873]/15">
                            Չափումները՝ սմ
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              <div className="space-y-2 sm:space-y-3 pt-1 sm:pt-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onBuyNow(item, selectedSize || item.sizes[0] || 'M');
                      onClose();
                    }}
                    className="py-2.5 sm:py-3 px-4 rounded-lg bg-[#949873] hover:bg-[#A6AA83] text-black font-semibold text-xs sm:text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <span>Գնել</span>
                    <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onAddToCart(item, selectedSize || item.sizes[0] || 'M');
                      onClose();
                    }}
                    className="py-2.5 sm:py-3 px-4 rounded-lg bg-[#7C1524] hover:bg-[#961A2C] text-[#EFE4CE] font-semibold text-xs sm:text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <ShoppingBag className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    <span>Զամբյուղ</span>
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onInspectCodeAndPlay(item);
                    onClose();
                  }}
                  className="w-full py-2.5 sm:py-3 px-4 sm:px-5 rounded-lg bg-[#141414] hover:bg-[#1E1E1E] text-[#EFE4CE] border border-[#949873]/30 font-medium text-xs sm:text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Music2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#949873]" />
                  Նախշը և երաժշտությունը
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
