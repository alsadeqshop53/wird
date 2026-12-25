import { formatArabicNumber } from './wirdLogic';

function wrapArabicLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const w of words) {
    const candidate = current ? `${current} ${w}` : w;
    if (ctx.measureText(candidate).width > maxWidth && current) {
      lines.push(current);
      current = w;
    } else {
      current = candidate;
    }
  }
  if (current) lines.push(current);
  return lines;
}

/**
 * Generates and downloads an editorial 1080x1080 Quran Ayah PNG card
 * with Uthmani verse text, Surah reference, and optional concise Tafsir.
 */
export function downloadAyahCardPng(params: {
  surahName: string;
  ayahNumber: number;
  verseText: string;
  tafsir?: string | null;
}): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const size = 1080;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return false;

    // Deep Emerald radial sanctuary background
    const grad = ctx.createRadialGradient(
      size / 2,
      size * 0.34,
      90,
      size / 2,
      size / 2,
      size * 0.8
    );
    grad.addColorStop(0, '#14332A');
    grad.addColorStop(1, '#081411');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // Double warm-gold editorial frame
    ctx.strokeStyle = 'rgba(212, 175, 55, 0.5)';
    ctx.lineWidth = 3;
    ctx.strokeRect(46, 46, size - 92, size - 92);
    ctx.strokeStyle = 'rgba(212, 175, 55, 0.22)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(64, 64, size - 128, size - 128);

    // Rub el Hizb geometric emblem
    ctx.save();
    ctx.translate(size / 2, 134);
    ctx.strokeStyle = '#D4AF37';
    ctx.lineWidth = 2.4;
    ctx.strokeRect(-20, -20, 40, 40);
    ctx.rotate(Math.PI / 4);
    ctx.strokeRect(-20, -20, 40, 40);
    ctx.fillStyle = '#D4AF37';
    ctx.beginPath();
    ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.direction = 'rtl';
    ctx.textAlign = 'center';

    // Surah & Ayah Header
    ctx.fillStyle = '#E5C66F';
    ctx.font = 'bold 28px "IBM Plex Sans Arabic", "Tajawal", sans-serif';
    ctx.fillText(
      `سورة ${params.surahName} — الآية ${formatArabicNumber(params.ayahNumber)}`,
      size / 2,
      214
    );

    // Verse text (dynamically sized for short vs long verses)
    const verseStr = `﴿${params.verseText.trim()}﴾`;
    const verseFontSize =
      verseStr.length > 260 ? 32 : verseStr.length > 150 ? 40 : 48;
    const verseLineHeight = Math.round(verseFontSize * 1.65);

    ctx.fillStyle = '#F7F3E9';
    ctx.font = `600 ${verseFontSize}px "Amiri Quran", "Amiri", serif`;
    const verseLines = wrapArabicLines(ctx, verseStr, size - 190).slice(0, 8);

    const hasTafsir = Boolean(params.tafsir && params.tafsir.trim().length > 0);
    const totalVerseHeight = verseLines.length * verseLineHeight;
    let y = hasTafsir
      ? Math.max(290, 460 - totalVerseHeight / 2)
      : Math.max(300, 540 - totalVerseHeight / 2);

    for (const line of verseLines) {
      ctx.fillText(line, size / 2, y);
      y += verseLineHeight;
    }

    // Optional concise Tafsir box
    if (hasTafsir && params.tafsir) {
      ctx.strokeStyle = 'rgba(212, 175, 55, 0.32)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(size / 2 - 140, y + 10);
      ctx.lineTo(size / 2 + 140, y + 10);
      ctx.stroke();

      ctx.fillStyle = '#C9DAD3';
      ctx.font = '500 24px "IBM Plex Sans Arabic", "Tajawal", sans-serif';
      const tafsirLines = wrapArabicLines(
        ctx,
        params.tafsir.trim().slice(0, 220),
        size - 210
      ).slice(0, 4);
      let ty = y + 58;
      for (const line of tafsirLines) {
        ctx.fillText(line, size / 2, ty);
        ty += 40;
      }
    }

    // Footer signature
    ctx.fillStyle = 'rgba(229, 198, 111, 0.78)';
    ctx.font = '600 22px "IBM Plex Sans Arabic", "Tajawal", sans-serif';
    ctx.fillText('وِرد — المصحف الشريف', size / 2, size - 96);

    const dataUrl = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `ayah-${params.surahName}-${params.ayahNumber}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    return true;
  } catch {
    return false;
  }
}
