import { FormEvent, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X, Minus, Plus, Trash2, CheckCircle2, Loader2 } from 'lucide-react';
import { CatalogItem, sanitizeSafeImageUrl } from '../data/catalog';
import { submitCartOrderToFirestore } from '../firebase';
import { OrnamentVector } from './OrnamentVector';

export interface CartEntry {
  item: CatalogItem;
  size: string;
  quantity: number;
}

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  entries: CartEntry[];
  onUpdateQty: (code: string, size: string, delta: number) => void;
  onRemove: (code: string, size: string) => void;
  onClearCart: () => void;
}

export function CartDrawer({
  isOpen,
  onClose,
  entries,
  onUpdateQty,
  onRemove,
  onClearCart,
}: CartDrawerProps) {
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedOrderId, setConfirmedOrderId] = useState<string | null>(null);

  const subtotal = entries.reduce(
    (sum, entry) => sum + entry.item.price * entry.quantity,
    0
  );

  const handleCheckout = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    const cleanName = customerName.trim();
    const cleanPhone = customerPhone.trim();
    if (cleanName.length < 2 || cleanName.length > 80) {
      setFormError('Մուտքագրեք ձեր անունը (2–80 նիշ)։');
      return;
    }
    if (!/^[+\d\s()-]{6,24}$/.test(cleanPhone)) {
      setFormError('Մուտքագրեք վավեր հեռախոսահամար (օրինակ՝ +374 99 000000)։');
      return;
    }
    if (entries.length === 0) return;

    setFormError(null);
    setIsSubmitting(true);
    try {
      const saved = await submitCartOrderToFirestore({
        customerName: cleanName,
        customerPhone: cleanPhone,
        customerAddress: customerAddress.trim(),
        items: entries.map((entry) => ({
          code: entry.item.code,
          name: entry.item.name,
          size: entry.size,
          quantity: entry.quantity,
          price: entry.item.price,
          image: entry.item.image,
        })),
      });
      setConfirmedOrderId(saved.orderId);
      onClearCart();
    } catch (error) {
      console.error('Cart checkout failed:', error);
      setFormError('Չհաջողվեց գրանցել պատվերը։ Ստուգեք կապը և կրկին փորձեք։');
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetOrderView = () => {
    setConfirmedOrderId(null);
    setFormError(null);
    setCustomerName('');
    setCustomerPhone('');
    setCustomerAddress('');
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Զամբյուղ"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-md bg-[#0D0D0D] border-l border-[#949873]/30 h-full flex flex-col justify-between shadow-2xl"
          >
            <div className="p-6 border-b border-[#949873]/20 flex items-center justify-between">
              <h2 className="font-serif text-2xl font-medium text-[#EFE4CE]">
                Ձեր ընտրությունը
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Փակել զամբյուղը"
                className="w-10 h-10 rounded-full hover:bg-[#191919] text-[#EFE4CE] flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              {confirmedOrderId ? (
                <div className="py-10 text-center space-y-4">
                  <CheckCircle2 className="w-12 h-12 text-[#949873] mx-auto" />
                  <h3 className="font-serif text-2xl text-[#EFE4CE]">
                    Պատվերը {confirmedOrderId} հաստատված է
                  </h3>
                  <p className="text-sm text-[#B8ACA0] leading-relaxed">
                    Շնորհակալություն NAKHSH արհեստանոց դիմելու համար։ Վարպետը կկապվի ձեզ
                    հետ{' '}
                    <span className="text-[#EFE4CE] font-mono">{customerPhone}</span>{' '}
                    հեռախոսահամարով՝ առաքման և չափման մանրամասները համաձայնեցնելու համար։
                  </p>
                  <button
                    type="button"
                    onClick={resetOrderView}
                    className="mt-4 px-6 py-2.5 rounded-lg bg-[#7C1524] hover:bg-[#961A2C] text-[#EFE4CE] font-medium text-sm cursor-pointer"
                  >
                    Վերադառնալ հավաքածու
                  </button>
                </div>
              ) : entries.length === 0 ? (
                <div className="py-16 text-center space-y-3">
                  <p className="font-serif text-xl text-[#EFE4CE]">
                    Զամբյուղը դատարկ է
                  </p>
                  <p className="text-sm text-[#B8ACA0]">
                    Ընտրեք նմուշ հավաքածուից կամ գտեք այն ապրանքի կոդով։
                  </p>
                </div>
              ) : (
                <div className="space-y-6">
                  <ul className="space-y-4">
                    {entries.map((entry) => (
                      <li
                        key={`${entry.item.code}-${entry.size}`}
                        className="flex gap-4 pb-4 border-b border-[#949873]/15"
                      >
                        {sanitizeSafeImageUrl(entry.item.image) ? (
                          <img
                            src={sanitizeSafeImageUrl(entry.item.image)}
                            alt={entry.item.name}
                            referrerPolicy="no-referrer"
                            className="w-20 h-20 rounded-lg object-cover bg-black border border-[#949873]/20 shrink-0"
                          />
                        ) : (
                          <div className="w-20 h-20 rounded-lg bg-black border border-[#949873]/25 flex items-center justify-center shrink-0">
                            <OrnamentVector
                              motif={entry.item.origin.motifId}
                              className="w-12 h-12"
                            />
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between gap-2">
                            <h4 className="font-serif text-lg text-[#EFE4CE] truncate">
                              {entry.item.name}
                            </h4>
                            <button
                              type="button"
                              onClick={() =>
                                onRemove(entry.item.code, entry.size)
                              }
                              aria-label={`Հեռացնել ${entry.item.name}`}
                              className="text-[#B8ACA0] hover:text-[#E06C7E] transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                          <div className="text-xs font-mono text-[#949873] mt-0.5">
                            {entry.item.code} · {entry.size}
                          </div>
                          <div className="mt-3 flex items-center justify-between">
                            <div className="inline-flex items-center border border-[#949873]/30 rounded-md bg-black">
                              <button
                                type="button"
                                onClick={() =>
                                  onUpdateQty(entry.item.code, entry.size, -1)
                                }
                                aria-label="Նվազեցնել քանակը"
                                className="p-1.5 text-[#EFE4CE] hover:bg-[#191919] cursor-pointer"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="px-3 text-xs font-mono tabular-nums text-[#EFE4CE]">
                                {entry.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  onUpdateQty(entry.item.code, entry.size, 1)
                                }
                                aria-label="Ավելացնել քանակը"
                                className="p-1.5 text-[#EFE4CE] hover:bg-[#191919] cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <span className="font-mono text-sm text-[#EFE4CE] tabular-nums">
                              {(entry.item.price * entry.quantity).toLocaleString(
                                'hy-AM'
                              )}{' '}
                              ֏
                            </span>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>

                  <form id="checkout-form" onSubmit={handleCheckout} className="space-y-3 pt-2">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[#949873]">
                      Պատվերի ձևակերպում
                    </h3>
                    {formError && (
                      <div
                        role="alert"
                        className="p-2.5 rounded-lg bg-[#140407] border border-[#7C1524] text-xs text-[#E06C7E]"
                      >
                        {formError}
                      </div>
                    )}
                    <input
                      type="text"
                      required
                      maxLength={80}
                      value={customerName}
                      onChange={(e) => {
                        setCustomerName(e.target.value);
                        if (formError) setFormError(null);
                      }}
                      placeholder="Ձեր անունը"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-black border border-[#949873]/30 text-sm text-[#EFE4CE] placeholder:text-[#B8ACA0]/45 focus:outline-none focus:border-[#949873]"
                    />
                    <input
                      type="tel"
                      required
                      maxLength={24}
                      value={customerPhone}
                      onChange={(e) => {
                        setCustomerPhone(e.target.value);
                        if (formError) setFormError(null);
                      }}
                      placeholder="Հեռախոսահամար (+374)"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-black border border-[#949873]/30 text-sm text-[#EFE4CE] placeholder:text-[#B8ACA0]/45 focus:outline-none focus:border-[#949873]"
                    />
                    <input
                      type="text"
                      maxLength={200}
                      value={customerAddress}
                      onChange={(e) => setCustomerAddress(e.target.value)}
                      placeholder="Քաղաք և առաքման հասցե"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-black border border-[#949873]/30 text-sm text-[#EFE4CE] placeholder:text-[#B8ACA0]/45 focus:outline-none focus:border-[#949873]"
                    />
                  </form>
                </div>
              )}
            </div>

            {entries.length > 0 && !confirmedOrderId && (
              <div className="p-6 border-t border-[#949873]/20 bg-[#070707] space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#B8ACA0]">Ընդամենը</span>
                  <span className="font-mono text-xl font-medium text-[#EFE4CE] tabular-nums">
                    {subtotal.toLocaleString('hy-AM')} ֏
                  </span>
                </div>
                <button
                  type="submit"
                  form="checkout-form"
                  disabled={isSubmitting}
                  className="w-full py-3.5 px-5 rounded-lg bg-[#7C1524] hover:bg-[#961A2C] text-[#EFE4CE] font-semibold text-sm transition-colors cursor-pointer disabled:opacity-60 inline-flex items-center justify-center gap-2"
                >
                  {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>
                    {isSubmitting ? 'Ուղարկվում է...' : 'Հաստատել պատվերը'}
                  </span>
                </button>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
