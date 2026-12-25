import type {
  DailyReflectionCardItem,
  ShareCardAspect,
  ShareCardCategoryKey,
  ShareCardThemeId,
} from '../types/wird';
import { DAILY_REFLECTION_CARDS } from './dailyReflectionCards';

export interface ShareCardTheme {
  id: ShareCardThemeId;
  nameAr: string;
  bgStart: string;
  bgEnd: string;
  borderOuter: string;
  borderInner: string;
  kickerColor: string;
  textColor: string;
  sourceColor: string;
  reflectionColor: string;
  footerColor: string;
  emblemColor: string;
}

export const SHARE_CARD_THEMES: ShareCardTheme[] = [
  {
    id: 'emerald_royal',
    nameAr: 'الزمردي الملكي',
    bgStart: '#142B25',
    bgEnd: '#0A1412',
    borderOuter: 'rgba(212, 175, 55, 0.5)',
    borderInner: 'rgba(212, 175, 55, 0.22)',
    kickerColor: '#E9CE78',
    textColor: '#F3EFE6',
    sourceColor: '#D4AF37',
    reflectionColor: '#C5D1CC',
    footerColor: 'rgba(233, 206, 120, 0.78)',
    emblemColor: '#D4AF37',
  },
  {
    id: 'ivory_manuscript',
    nameAr: 'المخطوطة العاجية',
    bgStart: '#FBF7EE',
    bgEnd: '#EFE6D2',
    borderOuter: 'rgba(20, 83, 61, 0.45)',
    borderInner: 'rgba(182, 141, 36, 0.35)',
    kickerColor: '#14533D',
    textColor: '#15241F',
    sourceColor: '#9C7317',
    reflectionColor: '#485B54',
    footerColor: 'rgba(20, 83, 61, 0.72)',
    emblemColor: '#14533D',
  },
  {
    id: 'midnight_sahar',
    nameAr: 'ليل السَّحَر',
    bgStart: '#182135',
    bgEnd: '#0B101B',
    borderOuter: 'rgba(229, 198, 111, 0.48)',
    borderInner: 'rgba(229, 198, 111, 0.2)',
    kickerColor: '#E5C66F',
    textColor: '#F4F1EA',
    sourceColor: '#D4AF37',
    reflectionColor: '#BAC5D6',
    footerColor: 'rgba(229, 198, 111, 0.72)',
    emblemColor: '#E5C66F',
  },
  {
    id: 'rawdah_green',
    nameAr: 'أخضر الروضة',
    bgStart: '#1B4938',
    bgEnd: '#0F2E23',
    borderOuter: 'rgba(243, 239, 230, 0.38)',
    borderInner: 'rgba(212, 175, 55, 0.35)',
    kickerColor: '#F3DF9B',
    textColor: '#FAF7F0',
    sourceColor: '#E9CE78',
    reflectionColor: '#D6E4DD',
    footerColor: 'rgba(243, 223, 155, 0.78)',
    emblemColor: '#E9CE78',
  },
  {
    id: 'fajr_sand',
    nameAr: 'نور الفجر',
    bgStart: '#F5EFE4',
    bgEnd: '#E7DAC2',
    borderOuter: 'rgba(156, 115, 23, 0.45)',
    borderInner: 'rgba(20, 83, 61, 0.25)',
    kickerColor: '#8B6512',
    textColor: '#1C2A24',
    sourceColor: '#14533D',
    reflectionColor: '#4A5751',
    footerColor: 'rgba(139, 101, 18, 0.75)',
    emblemColor: '#9C7317',
  },
];

export const SHARE_CARD_CATEGORIES: Array<{
  key: ShareCardCategoryKey | 'all' | 'favorites';
  label: string;
}> = [
  { key: 'all', label: 'الكل' },
  { key: 'favorites', label: 'المفضلة' },
  { key: 'ayah', label: 'آيات قرآنية' },
  { key: 'hadith', label: 'أحاديث نبوية' },
  { key: 'dua', label: 'أدعية جامعة' },
  { key: 'dhikr', label: 'أذكار وتسبيح' },
  { key: 'friday', label: 'يوم الجمعة' },
  { key: 'hope', label: 'تصبير وتفاؤل' },
];

export const EXTRA_STUDIO_CARDS: DailyReflectionCardItem[] = [
  {
    id: 'studio-dua-1',
    kind: 'hadith',
    category: 'dua',
    text: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ الْهُدَى وَالتُّقَى وَالْعَفَافَ وَالْغِنَى',
    source: 'دعاء نبوي صحيح · رواه مسلم',
    reflection: 'أربع كلمات جمعت صلاح الدين ونقاء القلب وكفاية الدنيا.',
  },
  {
    id: 'studio-dua-2',
    kind: 'hadith',
    category: 'dua',
    text: 'اللَّهُمَّ أَعِنِّي عَلَى ذِكْرِكَ وَشُكْرِكَ وَحُسْنِ عِبَادَتِكَ',
    source: 'وصية النبي ﷺ لمعاذ · رواه أبو داود وصححه الألباني',
    reflection: 'لا يُعان العبد على الطاعة إلا بعون الله؛ لا تدعها دبر كل صلاة.',
  },
  {
    id: 'studio-dua-3',
    kind: 'hadith',
    category: 'dua',
    text: 'يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ أَصْلِحْ لِي شَأْنِي كُلَّهُ وَلَا تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ',
    source: 'رواه الحاكم وصححه الألباني',
    reflection: 'استغاثة صادقة بالحي القيوم تُصلح لك دينك ودنياك وقلبك.',
  },
  {
    id: 'studio-dua-4',
    kind: 'hadith',
    category: 'dua',
    text: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا',
    source: 'دعاء بعد صلاة الفجر · رواه ابن ماجه وصححه الألباني',
    reflection: 'افتتح صباحك بهذه الثلاث ليبارك الله لك في يومك وعمرك.',
  },
  {
    id: 'studio-dhikr-1',
    kind: 'hadith',
    category: 'dhikr',
    text: 'كَلِمَتَانِ خَفِيفَتَانِ عَلَى اللِّسَانِ، ثَقِيلَتَانِ فِي الْمِيزَانِ، حَبِيبَتَانِ إِلَى الرَّحْمَنِ: سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ الْعَظِيمِ',
    source: 'متفق عليه (البخاري ومسلم)',
    reflection: 'ثوانٍ معدودة تملأ ميزانك وتحبّبك إلى الرحمن سبحانه.',
  },
  {
    id: 'studio-dhikr-2',
    kind: 'hadith',
    category: 'dhikr',
    text: 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ — كَنْزٌ مِنْ كُنُوزِ الْجَنَّةِ',
    source: 'متفق عليه',
    reflection: 'كلمة استعانة وتبرّؤ من حول النفس؛ تُهوّن الصعاب وتفتح الأبواب.',
  },
  {
    id: 'studio-dhikr-3',
    kind: 'hadith',
    category: 'dhikr',
    text: 'سُبْحَانَ اللَّهِ، وَالْحَمْدُ لِلَّهِ، وَلَا إِلَهَ إِلَّا اللَّهُ، وَاللَّهُ أَكْبَرُ — أَحَبُّ إِلَيَّ مِمَّا طَلَعَتْ عَلَيْهِ الشَّمْسُ',
    source: 'رواه مسلم',
    reflection: 'الباقيات الصالحات غراس الجنة وكنزك الباقي بعد فناء الدنيا.',
  },
  {
    id: 'studio-dhikr-4',
    kind: 'hadith',
    category: 'dhikr',
    text: 'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ',
    source: 'متفق عليه (حرز من الشيطان)',
    reflection: 'من قالها مئة مرة كانت له حرزاً من الشيطان ورفعت له مئة درجة.',
  },
  {
    id: 'studio-friday-1',
    kind: 'hadith',
    category: 'friday',
    text: 'إِنَّ مِنْ أَفْضَلِ أَيَّامِكُمْ يَوْمَ الْجُمُعَةِ، فَأَكْثِرُوا عَلَيَّ مِنَ الصَّلَاةِ فِيهِ، فَإِنَّ صَلَاتَكُمْ مَعْرُوضَةٌ عَلَيَّ',
    source: 'رواه أبو داود وصححه الألباني',
    reflection: 'اللهم صلّ وسلم وبارك على نبينا محمد وعلى آله وصحبه أجمعين.',
  },
  {
    id: 'studio-friday-2',
    kind: 'hadith',
    category: 'friday',
    text: 'مَنْ قَرَأَ سُورَةَ الْكَهْفِ فِي يَوْمِ الْجُمُعَةِ أَضَاءَ لَهُ مِنَ النُّورِ مَا بَيْنَ الْجُمُعَتَيْنِ',
    source: 'رواه الحاكم والبيهقي وصححه الألباني',
    reflection: 'نورٌ يصحبك طوال الأسبوع في بصيرتك وقلبك وخطواتك.',
  },
  {
    id: 'studio-friday-3',
    kind: 'hadith',
    category: 'friday',
    text: 'فِيهِ سَاعَةٌ لَا يُوَافِقُهَا عَبْدٌ مُسْلِمٌ، وَهُوَ قَائِمٌ يُصَلِّي، يَسْأَلُ اللَّهَ تَعَالَى شَيْئًا، إِلَّا أَعْطَاهُ إِيَّاهُ',
    source: 'متفق عليه · وأرجاها آخر ساعة بعد العصر',
    reflection: 'اغتنم آخر ساعة قبل مغرب الجمعة بخلوة ودعاء صادق لك ولمن تحب.',
  },
  {
    id: 'studio-friday-4',
    kind: 'hadith',
    category: 'friday',
    text: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ إِنَّكَ حَمِيدٌ مَجِيدٌ',
    source: 'الصلاة الإبراهيمية · متفق عليه',
    reflection: 'بها يُكفى همّك ويُغفر ذنبك ويصلّي الله عليك بها عشراً.',
  },
  {
    id: 'studio-hope-1',
    kind: 'ayah',
    category: 'hope',
    text: 'لَا تَدْرِي لَعَلَّ اللَّهَ يُحْدِثُ بَعْدَ ذَٰلِكَ أَمْرًا',
    source: 'سورة الطلاق · الآية ١',
    reflection: 'قد يتبدل كل شيء في لحظة لم تحسبها؛ فثق بتدبير اللطيف الخبير.',
  },
  {
    id: 'studio-hope-2',
    kind: 'ayah',
    category: 'hope',
    text: 'قَالَ لَا تَخَافَا ۖ إِنَّنِي مَعَكُمَا أَسْمَعُ وَأَرَىٰ',
    source: 'سورة طه · الآية ٤٦',
    reflection: 'ما دام الله معك يسمعك ويراك فلن يضيع تعبك ولن يغلبك همّك.',
  },
  {
    id: 'studio-hope-3',
    kind: 'ayah',
    category: 'hope',
    text: 'وَمَا كَانَ رَبُّكَ نَسِيًّا',
    source: 'سورة مريم · الآية ٦٤',
    reflection: 'كل دعوةٍ رفعتها وكل دمعةٍ خفية محفوظة عند من لا ينسى.',
  },
  {
    id: 'studio-hope-4',
    kind: 'ayah',
    category: 'hope',
    text: 'سَيَجْعَلُ اللَّهُ بَعْدَ عُسْرٍ يُسْرًا',
    source: 'سورة الطلاق · الآية ٧',
    reflection: 'وعدٌ قاطع من الله لا يتخلف؛ فاستبشر بالفرج القريب.',
  },
  {
    id: 'studio-hope-5',
    kind: 'ayah',
    category: 'hope',
    text: 'إِنَّ رَحْمَتَ اللَّهِ قَرِيبٌ مِّنَ الْمُحْسِنِينَ',
    source: 'سورة الأعراف · الآية ٥٦',
    reflection: 'أحسن ظنك بالله وأحسن عملك، فالرحمة أقرب إليك مما تظن.',
  },
  {
    id: 'studio-hope-6',
    kind: 'ayah',
    category: 'hope',
    text: 'فَصَبْرٌ جَمِيلٌ ۖ عَسَى اللَّهُ أَن يَأْتِيَنِي بِهِمْ جَمِيعًا',
    source: 'سورة يوسف · الآية ٨٣',
    reflection: 'الصبر الجميل هو الصبر الممزوج بحسن الظن واليقين بعوض الله.',
  },
  {
    id: 'studio-dua-5',
    kind: 'ayah',
    category: 'dua',
    text: 'رَبِّ اشْرَحْ لِي صَدْرِي ۝ وَيَسِّرْ لِي أَمْرِي',
    source: 'سورة طه · الآيتان ٢٥–٢٦',
    reflection: 'دعاء نبي الله موسى عليه السلام لكل من استقبل أمراً عظيماً.',
  },
  {
    id: 'studio-hope-7',
    kind: 'ayah',
    category: 'hope',
    text: 'وَاصْبِرْ لِحُكْمِ رَبِّكَ فَإِنَّكَ بِأَعْيُنِنَا',
    source: 'سورة الطور · الآية ٤٨',
    reflection: 'أعظم طمأنينة لقلب المؤمن أن يعلم أنه في رعاية الله وحفظه.',
  },
];

export const ALL_STUDIO_CARDS: DailyReflectionCardItem[] = [
  ...DAILY_REFLECTION_CARDS.map((card) => ({
    ...card,
    category: card.category ?? (card.kind === 'ayah' ? 'ayah' : 'hadith'),
  })),
  ...EXTRA_STUDIO_CARDS,
];

function wrapCanvasArabicLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const paragraphs = text.split('\n');
  const lines: string[] = [];
  for (const para of paragraphs) {
    const words = para.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) continue;
    let currentLine = '';
    for (const word of words) {
      const testLine = currentLine ? `${currentLine} ${word}` : word;
      if (ctx.measureText(testLine).width > maxWidth && currentLine) {
        lines.push(currentLine);
        currentLine = word;
      } else {
        currentLine = testLine;
      }
    }
    if (currentLine) lines.push(currentLine);
  }
  return lines;
}

export function renderIslamicCardToPng(options: {
  kicker: string;
  text: string;
  source: string;
  reflection?: string;
  signature?: string;
  themeId: ShareCardThemeId;
  aspect: ShareCardAspect;
  fontScale?: 'sm' | 'md' | 'lg';
  fileName: string;
}): boolean {
  try {
    const theme =
      SHARE_CARD_THEMES.find((t) => t.id === options.themeId) ??
      SHARE_CARD_THEMES[0];
    const width = 1080;
    const height = options.aspect === 'story' ? 1920 : 1080;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return false;

    const grad = ctx.createRadialGradient(
      width / 2,
      height * 0.32,
      90,
      width / 2,
      height / 2,
      Math.max(width, height) * 0.72
    );
    grad.addColorStop(0, theme.bgStart);
    grad.addColorStop(1, theme.bgEnd);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Double ornamental frame
    ctx.strokeStyle = theme.borderOuter;
    ctx.lineWidth = 3;
    ctx.strokeRect(48, 48, width - 96, height - 96);
    ctx.strokeStyle = theme.borderInner;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(68, 68, width - 136, height - 136);

    // Rub el Hizb Emblem
    const emblemY = options.aspect === 'story' ? 230 : 145;
    ctx.save();
    ctx.translate(width / 2, emblemY);
    ctx.strokeStyle = theme.emblemColor;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(-22, -22, 44, 44);
    ctx.rotate(Math.PI / 4);
    ctx.strokeRect(-22, -22, 44, 44);
    ctx.fillStyle = theme.emblemColor;
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.direction = 'rtl';
    ctx.textAlign = 'center';

    // Kicker
    ctx.fillStyle = theme.kickerColor;
    ctx.font = '700 28px Cairo, sans-serif';
    ctx.fillText(options.kicker, width / 2, emblemY + 86);

    // Main text
    const baseMainSize =
      options.fontScale === 'lg' ? 56 : options.fontScale === 'sm' ? 40 : 48;
    ctx.fillStyle = theme.textColor;
    ctx.font = `700 ${baseMainSize}px Amiri, serif`;
    const mainLines = wrapCanvasArabicLines(ctx, options.text, width - 200);
    const lineHeight = Math.round(baseMainSize * 1.75);
    const centerY = options.aspect === 'story' ? height * 0.45 : height * 0.46;
    const startY = Math.max(
      emblemY + 170,
      centerY - ((mainLines.length - 1) * lineHeight) / 2
    );

    mainLines.forEach((line, idx) => {
      ctx.fillText(line, width / 2, startY + idx * lineHeight);
    });

    // Source
    const afterMainY = startY + mainLines.length * lineHeight + 28;
    if (options.source.trim()) {
      ctx.fillStyle = theme.sourceColor;
      ctx.font = '700 28px Cairo, sans-serif';
      ctx.fillText(options.source.trim(), width / 2, afterMainY);
    }

    // Divider & Reflection
    if (options.reflection?.trim()) {
      ctx.strokeStyle = theme.borderInner;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(width / 2 - 120, afterMainY + 38);
      ctx.lineTo(width / 2 + 120, afterMainY + 38);
      ctx.stroke();

      ctx.fillStyle = theme.reflectionColor;
      ctx.font = '500 27px Cairo, sans-serif';
      const refLines = wrapCanvasArabicLines(
        ctx,
        options.reflection.trim(),
        width - 230
      );
      refLines.slice(0, 4).forEach((line, idx) => {
        ctx.fillText(line, width / 2, afterMainY + 94 + idx * 46);
      });
    }

    // Footer Signature
    ctx.fillStyle = theme.footerColor;
    ctx.font = '600 24px Cairo, sans-serif';
    ctx.fillText(
      options.signature?.trim() || 'وِرد — الحفظ والتيسير',
      width / 2,
      height - 96
    );

    const url = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = url;
    link.download = options.fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return true;
  } catch {
    return false;
  }
}

export function renderHarvestReportToPng(options: {
  title: string;
  displayName: string;
  stats: Array<{ label: string; value: string }>;
  bestDayText: string;
  fileName: string;
}): boolean {
  try {
    const width = 1080;
    const height = 1080;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return false;

    const grad = ctx.createRadialGradient(540, 320, 80, 540, 540, 820);
    grad.addColorStop(0, '#142B25');
    grad.addColorStop(1, '#091412');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    ctx.strokeStyle = 'rgba(212, 175, 55, 0.45)';
    ctx.lineWidth = 3;
    ctx.strokeRect(48, 48, width - 96, height - 96);
    ctx.strokeStyle = 'rgba(212, 175, 55, 0.2)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(66, 66, width - 132, height - 132);

    ctx.direction = 'rtl';
    ctx.textAlign = 'center';

    ctx.fillStyle = '#E9CE78';
    ctx.font = '700 30px Cairo, sans-serif';
    ctx.fillText(options.title, width / 2, 155);

    ctx.fillStyle = '#F3EFE6';
    ctx.font = '700 44px Amiri, serif';
    ctx.fillText(
      options.displayName.trim()
        ? `حصاد الطاعة والالتزام — ${options.displayName.trim()}`
        : 'حصاد الطاعة والالتزام',
      width / 2,
      225
    );

    // 2x3 Stats Grid
    const cols = 2;
    const cardW = 420;
    const cardH = 148;
    const gapX = 36;
    const gapY = 28;
    const startX = (width - (cols * cardW + gapX)) / 2;
    const startY = 290;

    options.stats.slice(0, 6).forEach((stat, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const x = startX + col * (cardW + gapX);
      const y = startY + row * (cardH + gapY);

      ctx.fillStyle = 'rgba(255, 255, 255, 0.045)';
      ctx.fillRect(x, y, cardW, cardH);
      ctx.strokeStyle = 'rgba(212, 175, 55, 0.28)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x, y, cardW, cardH);

      ctx.fillStyle = '#9EB0AA';
      ctx.font = '600 24px Cairo, sans-serif';
      ctx.fillText(stat.label, x + cardW / 2, y + 54);

      ctx.fillStyle = '#E9CE78';
      ctx.font = '700 40px Cairo, sans-serif';
      ctx.fillText(stat.value, x + cardW / 2, y + 112);
    });

    // Best day footer box
    ctx.fillStyle = '#C5D1CC';
    ctx.font = '600 26px Cairo, sans-serif';
    ctx.fillText(options.bestDayText, width / 2, 875);

    ctx.fillStyle = 'rgba(233, 206, 120, 0.72)';
    ctx.font = '600 24px Cairo, sans-serif';
    ctx.fillText('وِرد — الحفظ والتيسير', width / 2, 972);

    const url = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = url;
    link.download = options.fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return true;
  } catch {
    return false;
  }
}
