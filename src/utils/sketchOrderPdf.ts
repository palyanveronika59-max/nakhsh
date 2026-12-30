import { jsPDF } from 'jspdf';
import { MotifType } from '../data/catalog';
import { SketchItemType } from '../firebase';

export interface SketchOrderSummaryParams {
  sketchId?: string;
  itemType: SketchItemType;
  motifId: MotifType;
  motifName: string;
  customerName: string;
  customerContact: string;
  note: string;
  sketchImage: string;
}

export function buildOrderSummaryText(params: SketchOrderSummaryParams): string {
  const itemPhraseMap: Record<SketchItemType, string> = {
    Պայուսակ: 'ձեռագործ պայուսակ',
    Գլխարկ: 'ազգային նախշով գլխարկ',
    Շոր: 'նախշազարդ հագուստ (շոր)',
    Շալ: 'գորգանախշ շալ',
  };
  const itemDesc = itemPhraseMap[params.itemType] ?? params.itemType;

  const lines = [
    `Պատվիրատուն՝ ${params.customerName}, ցանկանում է պատվիրել ${itemDesc}՝ «${params.motifName}» նախշով, որը նկարել է իր ձեռքով կայքում։`,
    `• Ապրանքի տեսակ՝ ${params.itemType}`,
    `• Ընտրված նախշ՝ ${params.motifName}`,
    `• Կապի միջոց՝ ${params.customerContact}`,
  ];

  if (params.note.trim()) {
    lines.push(`• Հաճախորդի նշում՝ ${params.note.trim()}`);
  }
  if (params.sketchId) {
    lines.push(`• Արխիվային կոդ՝ ${params.sketchId}`);
  }

  return lines.join('\n');
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const paragraphs = text.split('\n');
  const lines: string[] = [];

  for (const para of paragraphs) {
    const words = para.split(' ');
    let current = '';
    for (const word of words) {
      const test = current ? `${current} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth && current) {
        lines.push(current);
        current = word;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);
  }
  return lines;
}

export async function generateSketchOrderPdf(
  params: SketchOrderSummaryParams
): Promise<{
  pdfBase64: string;
  pdfDataUri: string;
  filename: string;
}> {
  const PAGE_W = 1240;
  const PAGE_H = 1754;
  const canvas = document.createElement('canvas');
  canvas.width = PAGE_W;
  canvas.height = PAGE_H;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('PDF ստեղծման համատեքստը հասանելի չէ։');
  }

  // Warm parchment background
  ctx.fillStyle = '#FAF3E6';
  ctx.fillRect(0, 0, PAGE_W, PAGE_H);

  // Outer burgundy & sage carpet border
  ctx.strokeStyle = '#7C1524';
  ctx.lineWidth = 10;
  ctx.strokeRect(36, 36, PAGE_W - 72, PAGE_H - 72);

  ctx.strokeStyle = '#949873';
  ctx.lineWidth = 3;
  ctx.strokeRect(52, 52, PAGE_W - 104, PAGE_H - 104);

  // Top Header Banner
  ctx.fillStyle = '#18070B';
  ctx.fillRect(54, 54, PAGE_W - 108, 178);

  ctx.fillStyle = '#EFE4CE';
  ctx.font = 'bold 48px Georgia, serif';
  ctx.fillText('NAKHSH · ԱՆՀԱՏԱԿԱՆ ՊԱՏՎԵՐ', 96, 132);

  ctx.fillStyle = '#949873';
  ctx.font = '24px sans-serif';
  const dateLabel = new Date().toLocaleDateString('hy-AM', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  ctx.fillText(
    `Հայկական գորգանախշերի արհեստանոց · ${dateLabel}${
      params.sketchId ? ` · Կոդ՝ ${params.sketchId}` : ''
    }`,
    96,
    182
  );

  // Order Info Box
  const infoX = 88;
  const infoY = 272;
  const infoW = PAGE_W - 176;
  const infoH = 380;

  ctx.fillStyle = '#F2E7D3';
  ctx.fillRect(infoX, infoY, infoW, infoH);
  ctx.strokeStyle = '#C9B89A';
  ctx.lineWidth = 2;
  ctx.strokeRect(infoX, infoY, infoW, infoH);

  ctx.fillStyle = '#7C1524';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('ՏԵՂԵԿՈՒԹՅՈՒՆ ՊԱՏՎԵՐԻ ԵՎ ԱՊՐԱՆՔԻ ՄԱՍԻՆ', infoX + 34, infoY + 52);

  const summaryText = buildOrderSummaryText(params);
  ctx.fillStyle = '#221014';
  ctx.font = '25px sans-serif';
  const wrapped = wrapTextLines(ctx, summaryText, infoW - 68);
  let textY = infoY + 102;
  for (const line of wrapped.slice(0, 8)) {
    ctx.fillText(line, infoX + 34, textY);
    textY += 36;
  }

  // Drawn Motif Section Title
  const artTitleY = 716;
  ctx.fillStyle = '#7C1524';
  ctx.font = 'bold 28px Georgia, serif';
  ctx.fillText(
    `ՀԱՃԱԽՈՐԴԻ ՁԵՌԱԳԻՐ ՆԱԽՇԸ («${params.motifName}»)`,
    88,
    artTitleY
  );

  // Artwork Frame
  const frameSize = 760;
  const frameX = (PAGE_W - frameSize) / 2;
  const frameY = 752;

  ctx.fillStyle = '#120608';
  ctx.fillRect(frameX, frameY, frameSize, frameSize);

  ctx.strokeStyle = '#7C1524';
  ctx.lineWidth = 6;
  ctx.strokeRect(frameX - 6, frameY - 6, frameSize + 12, frameSize + 12);

  try {
    const sketchImg = await loadImage(params.sketchImage);
    const pad = 28;
    ctx.drawImage(
      sketchImg,
      frameX + pad,
      frameY + pad,
      frameSize - pad * 2,
      frameSize - pad * 2
    );
  } catch {
    ctx.fillStyle = '#EFE4CE';
    ctx.font = '24px sans-serif';
    ctx.fillText('Նկարված էսքիզ', frameX + 40, frameY + 80);
  }

  // Footer
  ctx.fillStyle = '#5A433C';
  ctx.font = '22px sans-serif';
  ctx.fillText(
    'Ստեղծվել է NAKHSH կայքի անհատական արհեստանոցում · Ադմինի պատվերների բաժին',
    88,
    PAGE_H - 94
  );

  const pageImgDataUrl = canvas.toDataURL('image/jpeg', 0.9);
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'pt',
    format: 'a4',
    compress: true,
  });

  const pdfW = pdf.internal.pageSize.getWidth();
  const pdfH = pdf.internal.pageSize.getHeight();
  pdf.addImage(pageImgDataUrl, 'JPEG', 0, 0, pdfW, pdfH, undefined, 'FAST');

  const dataUriString = pdf.output('datauristring');
  const commaIdx = dataUriString.indexOf(',');
  const pdfBase64 = commaIdx >= 0 ? dataUriString.slice(commaIdx + 1) : '';
  const safeId = (params.sketchId ?? Date.now().toString(36)).replace(
    /[^A-Za-z0-9_-]/g,
    ''
  );
  const filename = `nakhsh-${params.motifId}-${safeId}.pdf`;

  return {
    pdfBase64,
    pdfDataUri: `data:application/pdf;base64,${pdfBase64}`,
    filename,
  };
}
