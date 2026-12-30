import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Check, Copy, Download, QrCode } from 'lucide-react';
import { BRAND_LOGO_URL, CatalogItem } from '../data/catalog';

const DEFAULT_SITE_URL =
  'https://ais-pre-sgaw3tcohxkfuf6jd2xbfs-430770153117.europe-west1.run.app';

interface QrCodeSectionProps {
  items: CatalogItem[];
}

export function QrCodeSection({ items }: QrCodeSectionProps) {
  const [selectedCode, setSelectedCode] = useState<string>('HOME');
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);

  const baseUrl =
    typeof window !== 'undefined' && window.location.origin.startsWith('http')
      ? window.location.origin
      : DEFAULT_SITE_URL;

  const targetUrl =
    selectedCode === 'HOME'
      ? baseUrl
      : `${baseUrl}/?code=${encodeURIComponent(selectedCode)}#passport`;

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(targetUrl, {
      margin: 2,
      width: 240,
      color: {
        dark: '#000000',
        light: '#EFE4CE',
      },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl('');
      });

    return () => {
      active = false;
    };
  }, [targetUrl]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(targetUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore if clipboard blocked
    }
  };

  const handleDownloadSvg = async () => {
    try {
      const svgMarkup = await QRCode.toString(targetUrl, {
        type: 'svg',
        margin: 2,
        width: 240,
        color: {
          dark: '#000000',
          light: '#EFE4CE',
        },
      });
      const blob = new Blob([svgMarkup], {
        type: 'image/svg+xml;charset=utf-8',
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download =
        selectedCode === 'HOME'
          ? 'nakhsh-qr.svg'
          : `nakhsh-${selectedCode}-qr.svg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch {
      // Ignore if QR generation fails
    }
  };

  return (
    <section
      id="qr"
      className="py-8 sm:py-16 md:py-22 border-t border-[#EFE4CE]/10 bg-transparent"
    >
      <div className="px-4 sm:px-10 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-10 items-center">
        <div className="lg:col-span-7 space-y-3 sm:space-y-5">
          <p className="text-[10px] sm:text-xs font-medium tracking-widest uppercase text-[#949873]">
            Թվային պիտակ · QR կոդ
          </p>
          <h2 className="font-serif text-2xl sm:text-4xl font-medium text-[#EFE4CE]">
            Սկանավորեք QR կոդը՝ NAKHSH կայք անցնելու համար
          </h2>
          <p className="text-xs sm:text-base text-[#B8ACA0] leading-snug sm:leading-relaxed max-w-2xl">
            Յուրաքանչյուր հագուստի և գորգի պիտակին ամրացված է անհատական QR կոդ։ Սկանավորելով
            հեռախոսով՝ հյուրը միանգամից անցնում է կայք և բացում տվյալ նախշի ծագումնաբանությունն
            ու «Կարին» համույթի YouTube կատարումը։
          </p>

          <div className="space-y-2 pt-1 sm:pt-2">
            <div className="text-[10px] sm:text-xs text-[#B8ACA0]">
              Ընտրեք հղումը QR կոդի համար.
            </div>
            <div className="flex flex-wrap gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() => setSelectedCode('HOME')}
                className={`px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-lg text-[10px] sm:text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  selectedCode === 'HOME'
                    ? 'bg-[#949873] text-black font-semibold'
                    : 'bg-black/35 text-[#EFE4CE] hover:bg-black/55 border border-[#EFE4CE]/15'
                }`}
              >
                Գլխավոր կայք (NAKHSH)
              </button>
              {items.map((item) => (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => setSelectedCode(item.code)}
                  className={`px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-lg font-mono text-[10px] sm:text-xs transition-colors cursor-pointer whitespace-nowrap ${
                    selectedCode === item.code
                      ? 'bg-[#949873] text-black font-semibold'
                      : 'bg-black/35 text-[#EFE4CE] hover:bg-black/55 border border-[#EFE4CE]/15'
                  }`}
                >
                  {item.code}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-1 sm:pt-2 flex flex-wrap items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => void handleDownloadSvg()}
              className="px-3.5 py-2 sm:px-5 sm:py-2.5 rounded-lg bg-[#7C1524] hover:bg-[#961A2C] text-[#EFE4CE] text-[11px] sm:text-sm font-medium inline-flex items-center gap-1.5 sm:gap-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              Ներբեռնել QR (SVG)
            </button>

            <button
              type="button"
              onClick={handleCopy}
              className="px-3.5 py-2 sm:px-5 sm:py-2.5 rounded-lg bg-black/40 hover:bg-black/60 border border-[#EFE4CE]/20 text-[#EFE4CE] text-[11px] sm:text-sm font-medium inline-flex items-center gap-1.5 sm:gap-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#949873]" />
                  Հղումը պատճենված է
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#949873]" />
                  Պատճենել հղումը
                </>
              )}
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 flex justify-center lg:justify-end">
          <div className="bg-black/32 backdrop-blur-md border border-[#EFE4CE]/20 rounded-xl sm:rounded-2xl p-5 sm:p-8 flex flex-col items-center text-center max-w-[260px] sm:max-w-xs w-full shadow-2xl">
            <img
              src={BRAND_LOGO_URL}
              alt="NAKHSH"
              className="w-12 h-12 sm:w-16 sm:h-16 object-contain mb-2 sm:mb-3 rounded"
            />
            <div className="flex items-center gap-1.5 sm:gap-2 text-[10px] sm:text-xs font-mono text-[#949873] mb-3 sm:mb-4">
              <QrCode className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span>
                {selectedCode === 'HOME'
                  ? 'NAKHSH · ԱՐՀԵՍՏԱՆՈՑ'
                  : `NAKHSH · ${selectedCode}`}
              </span>
            </div>

            <div className="p-2 sm:p-3 rounded-xl bg-[#EFE4CE]">
              {qrDataUrl ? (
                <img
                  src={qrDataUrl}
                  alt={`QR կոդ՝ ${targetUrl} հասցեի համար`}
                  className="w-32 h-32 sm:w-44 sm:h-44 block"
                />
              ) : (
                <div className="w-32 h-32 sm:w-44 sm:h-44 flex items-center justify-center text-xs text-black">
                  Ստեղծվում է QR...
                </div>
              )}
            </div>

            <p className="mt-3 sm:mt-4 text-[10px] sm:text-xs text-[#B8ACA0] break-all font-mono leading-snug sm:leading-relaxed">
              {targetUrl}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
