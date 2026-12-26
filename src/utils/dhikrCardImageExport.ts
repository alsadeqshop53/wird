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
 * Downloads a 1080x1080 high-resolution editorial PNG card for any Dhikr,
 * Tasbih formula, or Name of Allah.
 */
export function downloadDhikrOrNameCardPng(params: {
  badge: string;
  title: string;
  mainText: string;
  subtitle?: string;
  footer?: string;
  filePrefix?: string;
}): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const size = 1080;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return false;

    // Deep Emerald sanctuary radial gradient
    const grad = ctx.createRadialGradient(
      size / 2,
      size * 0.35,
      80,
      size / 2,
      size / 2,
      size * 0.82
    );
    grad.addColorStop(0, '#16382E');
    grad.addColorStop(1, '#081411');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // Double warm-gold frame
    ctx.strokeStyle = 'rgba(212, 175, 55, 0.52)';
    ctx.lineWidth = 3;
    ctx.strokeRect(46, 46, size - 92, size - 92);
    ctx.strokeStyle = 'rgba(212, 175, 55, 0.22)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(64, 64, size - 128, size - 128);

    // Top geometric star ornament
    ctx.save();
    ctx.translate(size / 2, 134);
    ctx.strokeStyle = '#D4AF37';
    ctx.lineWidth = 2.4;
    ctx.strokeRect(-18, -18, 36, 36);
    ctx.rotate(Math.PI / 4);
    ctx.strokeRect(-18, -18, 36, 36);
    ctx.fillStyle = '#D4AF37';
    ctx.beginPath();
    ctx.arc(0, 0, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.direction = 'rtl';
    ctx.textAlign = 'center';

    // Badge
    ctx.fillStyle = '#E5C66F';
    ctx.font = 'bold 26px "IBM Plex Sans Arabic", "Tajawal", sans-serif';
    ctx.fillText(params.badge.trim(), size / 2, 206);

    // Title
    ctx.fillStyle = '#F7F3E9';
    ctx.font = 'bold 34px "IBM Plex Sans Arabic", "Tajawal", sans-serif';
    const titleLines = wrapArabicLines(ctx, params.title.trim(), size - 200).slice(
      0,
      2
    );
    let y = 264;
    for (const line of titleLines) {
      ctx.fillText(line, size / 2, y);
      y += 46;
    }

    // Main calligraphic text
    const mainClean = params.mainText.trim();
    const mainFontSize =
      mainClean.length > 260 ? 30 : mainClean.length > 130 ? 38 : mainClean.length < 30 ? 64 : 46;
    const lineHeight = Math.round(mainFontSize * 1.65);

    ctx.fillStyle = '#F7F3E9';
    ctx.font = `600 ${mainFontSize}px "Amiri Quran", "Amiri", serif`;
    const mainLines = wrapArabicLines(ctx, mainClean, size - 190).slice(0, 8);
    const hasSub = Boolean(params.subtitle && params.subtitle.trim().length > 0);
    const totalMainH = mainLines.length * lineHeight;
    y = Math.max(
      y + 42,
      (hasSub ? 495 : 555) - totalMainH / 2
    );

    for (const line of mainLines) {
      ctx.fillText(line, size / 2, y);
      y += lineHeight;
    }

    // Optional virtue/source/guidance subtitle
    if (hasSub && params.subtitle) {
      ctx.strokeStyle = 'rgba(212, 175, 55, 0.34)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(size / 2 - 140, y + 12);
      ctx.lineTo(size / 2 + 140, y + 12);
      ctx.stroke();

      ctx.fillStyle = '#C9DAD3';
      ctx.font = '500 24px "IBM Plex Sans Arabic", "Tajawal", sans-serif';
      const subLines = wrapArabicLines(
        ctx,
        params.subtitle.trim().slice(0, 240),
        size - 210
      ).slice(0, 4);
      let sy = y + 60;
      for (const line of subLines) {
        ctx.fillText(line, size / 2, sy);
        sy += 40;
      }
    }

    // Footer signature
    ctx.fillStyle = 'rgba(229, 198, 111, 0.8)';
    ctx.font = '600 22px "IBM Plex Sans Arabic", "Tajawal", sans-serif';
    ctx.fillText(
      params.footer?.trim() || 'وِرد — الأذكار والسبحة',
      size / 2,
      size - 96
    );

    const dataUrl = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataUrl;
    const safePrefix = (params.filePrefix || 'dhikr').replace(/[^\w\u0600-\u06FF-]+/g, '-');
    a.download = `${safePrefix}-card.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    return true;
  } catch {
    return false;
  }
}
