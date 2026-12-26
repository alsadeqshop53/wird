// ==================== LEARN QURAN FROM ABSOLUTE ZERO ACADEMY ====================

export interface ArabicLetterGuide {
  letter: string;
  name: string;
  makhraj: string;
  quality: 'مرقّق' | 'مفخّم' | 'أحياناً مفخّم';
  specialNote?: string;
  harakatSample: string;
  speechText: string;
  quranExampleWord: string;
  quranSurahRef: string;
  exampleSurah: number;
  exampleAyah: number;
}

export interface HarakahDrillWord {
  word: string;
  lettersBreakdown: string;
  readingGuide: string;
  surahHint: string;
  speechText: string;
  exampleSurah: number;
  exampleAyah: number;
}

export interface SukunDrillItem {
  word: string;
  breakdown: string;
  tip: string;
  speechText: string;
  surahHint: string;
  exampleSurah: number;
  exampleAyah: number;
}

export interface ShaddahTanweenDrillItem {
  word: string;
  breakdown: string;
  type: string;
  tip: string;
  speechText: string;
  surahHint: string;
  exampleSurah: number;
  exampleAyah: number;
}

export interface MaddDaggerDrillItem {
  word: string;
  rule: string;
  tip: string;
  speechText: string;
  surahHint: string;
  exampleSurah: number;
  exampleAyah: number;
}

export interface LamHamzahDrillItem {
  title: string;
  example: string;
  tip: string;
  speechText: string;
  surahHint: string;
  exampleSurah: number;
  exampleAyah: number;
}

export interface FatihahCorrectionAyah {
  ayahNumber: number;
  globalNumber: number;
  text: string;
  commonMistake: string;
  correctWay: string;
  audioUrl: string;
}

export interface BeginnerMemorizationStep {
  order: number;
  surahNumber: number;
  surahName: string;
  ayahCount: number;
  estimatedDays: string;
  whyStartHere: string;
}

export interface BeginnerStageMeta {
  id: string;
  order: number;
  title: string;
  subtitle: string;
  estimatedMinutes: string;
}

export interface BeginnerQuizItem {
  id: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export const BEGINNER_ACADEMY_STAGES: BeginnerStageMeta[] = [
  {
    id: 'stage-1-letters',
    order: 1,
    title: 'الحروف الـ ٢٨ ومخارجها بالصوت',
    subtitle: 'استمع لكل حرف بالحركات وبمثال قرآني بصوت الشيخ الحصري',
    estimatedMinutes: '٥ دقائق',
  },
  {
    id: 'stage-2-harakat',
    order: 2,
    title: 'الحركات الثلاث وتهجّي الكلمات القرآنية',
    subtitle: 'الفتحة والكسرة والضمة بالتقطيع الصوتي والاستماع للآية',
    estimatedMinutes: '٥ دقائق',
  },
  {
    id: 'stage-3-sukun',
    order: 3,
    title: 'السكون والقلقلة (كيف تقف على الحرف الساكن؟)',
    subtitle: 'إتقان نطق الحرف الساكن وحروف القلقلة الخمسة (قطب جد)',
    estimatedMinutes: '٤ دقائق',
  },
  {
    id: 'stage-4-shaddah-tanween',
    order: 4,
    title: 'الشدّة (ـّ) والتنوين (ـً ـٍ ـٌ)',
    subtitle: 'الشدّة حرفان في حرف واحد، والتنوين نون ساكنة تُنطق ولا تُكتب',
    estimatedMinutes: '٥ دقائق',
  },
  {
    id: 'stage-5-madd-dagger',
    order: 5,
    title: 'حروف المدّ والألف الخنجرية في رسم المصحف',
    subtitle: 'فكّ رموز رسم المصحف العثماني مثل ﴿ذَٰلِكَ﴾ و﴿الرَّحْمَٰنِ﴾',
    estimatedMinutes: '٤ دقائق',
  },
  {
    id: 'stage-6-lam-hamzah',
    order: 6,
    title: 'اللام الشمسية والقمرية وهمزة الوصل (ٱ)',
    subtitle: 'كيف تبدأ قراءة كلمة تبدأ بهمزة وصل دون حيرة؟',
    estimatedMinutes: '٥ دقائق',
  },
  {
    id: 'stage-7-fatihah-lab',
    order: 7,
    title: 'معمل إتقان سورة الفاتحة آيةً بآية (بالصوت)',
    subtitle: 'أهم خطوة لصحة الصلاة — تصحيح الأخطاء الـ ١٠ الشائعة مع الشيخ الحصري',
    estimatedMinutes: '٧ دقائق',
  },
  {
    id: 'stage-8-first-15',
    order: 8,
    title: 'خطة حفظ أول ١٥ سورة من الصفر بالتلقين',
    subtitle: 'ابدأ بأقصر السور مع وضع المعلّم المبتدئ خطوة بخطوة',
    estimatedMinutes: 'خطة يومية',
  },
];

export const ARABIC_LETTERS_28: ArabicLetterGuide[] = [
  { letter: 'ا', name: 'ألف / همزة', makhraj: 'أقصى الحلق / الجوف', quality: 'مرقّق', specialNote: 'الهمزة مرقّقة دائماً، أما الألف المدية فتتبع ما قبلها.', harakatSample: 'أَ · إِ · أُ · أَءْ', speechText: 'ألف، همزة: أَ، إِ، أُ', quranExampleWord: 'أَحَدٌ', quranSurahRef: 'الإخلاص: ١', exampleSurah: 112, exampleAyah: 1 },
  { letter: 'ب', name: 'باء', makhraj: 'انطباق الشفتين', quality: 'مرقّق', specialNote: 'من حروف القلقلة عند السكون.', harakatSample: 'بَ · بِ · بُ · أَبْ', speechText: 'باء: بَ، بِ، بُ، أَبْ', quranExampleWord: 'بِسْمِ اللَّهِ', quranSurahRef: 'الفاتحة: ١', exampleSurah: 1, exampleAyah: 1 },
  { letter: 'ت', name: 'تاء', makhraj: 'طرف اللسان مع أصول الثنايا العليا', quality: 'مرقّق', specialNote: 'انتبه ألا تقلبها طاءً إذا جاورت مفخماً.', harakatSample: 'تَ · تِ · تُ · أَتْ', speechText: 'تاء: تَ، تِ، تُ، أَتْ', quranExampleWord: 'تَبَّتْ يَدَا', quranSurahRef: 'المسد: ١', exampleSurah: 111, exampleAyah: 1 },
  { letter: 'ث', name: 'ثاء', makhraj: 'طرف اللسان مع أطراف الثنايا العليا', quality: 'مرقّق', specialNote: 'حرف لثوي: أخرج طرف لسانك قليلاً ولا تنطقها سيناً.', harakatSample: 'ثَ · ثِ · ثُ · أَثْ', speechText: 'ثاء: ثَ، ثِ، ثُ، أَثْ', quranExampleWord: 'الْكَوْثَرَ', quranSurahRef: 'الكوثر: ١', exampleSurah: 108, exampleAyah: 1 },
  { letter: 'ج', name: 'جيم', makhraj: 'وسط اللسان مع الحنك الأعلى', quality: 'مرقّق', specialNote: 'جيم فصيحة غير معطشة بالعامية، ومن حروف القلقلة.', harakatSample: 'جَ · جِ · جُ · أَجْ', speechText: 'جيم: جَ، جِ، جُ، أَجْ', quranExampleWord: 'إِذَا جَاءَ نَصْرُ اللَّهِ', quranSurahRef: 'النصر: ١', exampleSurah: 110, exampleAyah: 1 },
  { letter: 'ح', name: 'حاء', makhraj: 'وسط الحلق', quality: 'مرقّق', specialNote: 'صوت صافٍ مهموس من وسط الحلق بلا خربشة.', harakatSample: 'حَ · حِ · حُ · أَحْ', speechText: 'حاء: حَ، حِ، حُ، أَحْ', quranExampleWord: 'الْحَمْدُ لِلَّهِ', quranSurahRef: 'الفاتحة: ٢', exampleSurah: 1, exampleAyah: 2 },
  { letter: 'خ', name: 'خاء', makhraj: 'أدنى الحلق', quality: 'مفخّم', specialNote: 'من حروف التفخيم السبعة (خص ضغط قظ).', harakatSample: 'خَ · خِ · خُ · أَخْ', speechText: 'خاء: خَ، خِ، خُ، أَخْ', quranExampleWord: 'خَلَقَ', quranSurahRef: 'العلق: ١', exampleSurah: 96, exampleAyah: 1 },
  { letter: 'د', name: 'دال', makhraj: 'طرف اللسان مع أصول الثنايا العليا', quality: 'مرقّق', specialNote: 'من حروف القلقلة عند السكون (أَحَدْ).', harakatSample: 'دَ · دِ · دُ · أَدْ', speechText: 'دال: دَ، دِ، دُ، أَدْ', quranExampleWord: 'اللَّهُ أَحَدٌ', quranSurahRef: 'الإخلاص: ١', exampleSurah: 112, exampleAyah: 1 },
  { letter: 'ذ', name: 'ذال', makhraj: 'طرف اللسان مع أطراف الثنايا العليا', quality: 'مرقّق', specialNote: 'حرف لثوي: أخرج طرف لسانك قليلاً ولا تنطقها زاياً.', harakatSample: 'ذَ · ذِ · ذُ · أَذْ', speechText: 'ذال: ذَ، ذِ، ذُ، أَذْ', quranExampleWord: 'إِذَا جَاءَ', quranSurahRef: 'النصر: ١', exampleSurah: 110, exampleAyah: 1 },
  { letter: 'ر', name: 'راء', makhraj: 'طرف اللسان مع اللثة العليا', quality: 'أحياناً مفخّم', specialNote: 'مفخّمة مع الفتح والضم، مرقّقة مع الكسر.', harakatSample: 'رَ · رِ · رُ · أَرْ', speechText: 'راء: رَ، رِ، رُ، أَرْ', quranExampleWord: 'الرَّحْمَٰنِ الرَّحِيمِ', quranSurahRef: 'الفاتحة: ٣', exampleSurah: 1, exampleAyah: 3 },
  { letter: 'ز', name: 'زاي', makhraj: 'طرف اللسان مع الثنايا السفلى', quality: 'مرقّق', specialNote: 'صوت صفير واضح بدون إخراج طرف اللسان.', harakatSample: 'زَ · زِ · زُ · أَزْ', speechText: 'زاي: زَ، زِ، زُ، أَزْ', quranExampleWord: 'إِذَا زُلْزِلَتِ', quranSurahRef: 'الزلزلة: ١', exampleSurah: 99, exampleAyah: 1 },
  { letter: 'س', name: 'سين', makhraj: 'طرف اللسان مع الثنايا السفلى', quality: 'مرقّق', specialNote: 'مرقّقة دائماً؛ احذر تفخيمها مثل ﴿مُسْتَقِيمَ﴾.', harakatSample: 'سَ · سِ · سُ · أَسْ', speechText: 'سين: سَ، سِ، سُ، أَسْ', quranExampleWord: 'الْمُسْتَقِيمَ', quranSurahRef: 'الفاتحة: ٦', exampleSurah: 1, exampleAyah: 6 },
  { letter: 'ش', name: 'شين', makhraj: 'وسط اللسان', quality: 'مرقّق', specialNote: 'فيها تفشّي (انتشار الهواء داخل الفم بلطف).', harakatSample: 'شَ · شِ · شُ · أَشْ', speechText: 'شين: شَ، شِ، شُ، أَشْ', quranExampleWord: 'مِنْ شَرِّ مَا خَلَقَ', quranSurahRef: 'الفلق: ٢', exampleSurah: 113, exampleAyah: 2 },
  { letter: 'ص', name: 'صاد', makhraj: 'طرف اللسان مع الثنايا السفلى', quality: 'مفخّم', specialNote: 'مفخّمة مطبقة؛ لا تقلبها سيناً في ﴿الصِّرَاطَ﴾.', harakatSample: 'صَ · صِ · صُ · أَصْ', speechText: 'صاد: صَ، صِ، صُ، أَصْ', quranExampleWord: 'الصِّرَاطَ', quranSurahRef: 'الفاتحة: ٦', exampleSurah: 1, exampleAyah: 6 },
  { letter: 'ض', name: 'ضاد', makhraj: 'إحدى حافتي اللسان مع الأضراس العليا', quality: 'مفخّم', specialNote: 'أشرف حروف العربية؛ لا تخلطها بالظاء أو الدال.', harakatSample: 'ضَ · ضِ · ضُ · أَضْ', speechText: 'ضاد: ضَ، ضِ، ضُ، أَضْ', quranExampleWord: 'وَلَا الضَّالِّينَ', quranSurahRef: 'الفاتحة: ٧', exampleSurah: 1, exampleAyah: 7 },
  { letter: 'ط', name: 'طاء', makhraj: 'طرف اللسان مع أصول الثنايا العليا', quality: 'مفخّم', specialNote: 'أقوى الحروف تفخيماً ومن حروف القلقلة.', harakatSample: 'طَ · طِ · طُ · أَطْ', speechText: 'طاء: طَ، طِ، طُ، أَطْ', quranExampleWord: 'الصِّرَاطَ', quranSurahRef: 'الفاتحة: ٦', exampleSurah: 1, exampleAyah: 6 },
  { letter: 'ظ', name: 'ظاء', makhraj: 'طرف اللسان مع أطراف الثنايا العليا', quality: 'مفخّم', specialNote: 'حرف لثوي مفخّم: أخرج طرف اللسان مع تفخيم الصوت.', harakatSample: 'ظَ · ظِ · ظُ · أَظْ', speechText: 'ظاء: ظَ، ظِ، ظُ، أَظْ', quranExampleWord: 'أَنْقَضَ ظَهْرَكَ', quranSurahRef: 'الشرح: ٣', exampleSurah: 94, exampleAyah: 3 },
  { letter: 'ع', name: 'عين', makhraj: 'وسط الحلق', quality: 'مرقّق', specialNote: 'انطقها بوضوح من وسط الحلق خاصة عند السكون (نَعْبُدُ).', harakatSample: 'عَ · عِ · عُ · أَعْ', speechText: 'عين: عَ، عِ، عُ، أَعْ', quranExampleWord: 'نَعْبُدُ', quranSurahRef: 'الفاتحة: ٥', exampleSurah: 1, exampleAyah: 5 },
  { letter: 'غ', name: 'غين', makhraj: 'أدنى الحلق', quality: 'مفخّم', specialNote: 'لا تقلبها قافاً؛ بل من أدنى الحلق مع تفخيم.', harakatSample: 'غَ · غِ · غُ · أَغْ', speechText: 'غين: غَ، غِ، غُ، أَغْ', quranExampleWord: 'غَاسِقٍ إِذَا وَقَبَ', quranSurahRef: 'الفلق: ٣', exampleSurah: 113, exampleAyah: 3 },
  { letter: 'ف', name: 'فاء', makhraj: 'أطراف الثنايا العليا مع باطن الشفة السفلى', quality: 'مرقّق', harakatSample: 'فَ · فِ · فُ · أَفْ', speechText: 'فاء: فَ، فِ، فُ، أَفْ', quranExampleWord: 'بِرَبِّ الْفَلَقِ', quranSurahRef: 'الفلق: ١', exampleSurah: 113, exampleAyah: 1 },
  { letter: 'ق', name: 'قاف', makhraj: 'أقصى اللسان مع الحنك اللحمي', quality: 'مفخّم', specialNote: 'لا تنطقها همزة بالعامية؛ بل قافاً مفخمة ومن حروف القلقلة.', harakatSample: 'قَ · قِ · قُ · أَقْ', speechText: 'قاف: قَ، قِ، قُ، أَقْ', quranExampleWord: 'قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ', quranSurahRef: 'الفلق: ١', exampleSurah: 113, exampleAyah: 1 },
  { letter: 'ك', name: 'كاف', makhraj: 'أقصى اللسان أسفل مخرج القاف', quality: 'مرقّق', specialNote: 'فيها همس لطيف عند الوقف أو السكون.', harakatSample: 'كَ · كِ · كُ · أَكْ', speechText: 'كاف: كَ، كِ، كُ، أَكْ', quranExampleWord: 'مَالِكِ يَوْمِ الدِّينِ', quranSurahRef: 'الفاتحة: ٤', exampleSurah: 1, exampleAyah: 4 },
  { letter: 'ل', name: 'لام', makhraj: 'أدنى حافتي اللسان مع اللثة العليا', quality: 'أحياناً مفخّم', specialNote: 'مرقّقة دائماً إلا في لفظ الجلالة (الله) بعد فتح أو ضم.', harakatSample: 'لَ · لِ · لُ · أَلْ', speechText: 'لام: لَ، لِ، لُ، أَلْ', quranExampleWord: 'لَمْ يَلِدْ وَلَمْ يُولَدْ', quranSurahRef: 'الإخلاص: ٣', exampleSurah: 112, exampleAyah: 3 },
  { letter: 'م', name: 'ميم', makhraj: 'انطباق الشفتين مع غنة من الخيشوم', quality: 'مرقّق', specialNote: 'عند تشديدها (مّ) نُمسك الغنة بمقدار حركتين.', harakatSample: 'مَ · مِ · مُ · أَمْ', speechText: 'ميم: مَ، مِ، مُ، أَمْ', quranExampleWord: 'الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ', quranSurahRef: 'الفاتحة: ٢', exampleSurah: 1, exampleAyah: 2 },
  { letter: 'ن', name: 'نون', makhraj: 'طرف اللسان مع اللثة العليا وغنة خيشومية', quality: 'مرقّق', specialNote: 'عند تشديدها (نّ) نُمسك الغنة بمقدار حركتين.', harakatSample: 'نَ · نِ · نُ · أَنْ', speechText: 'نون: نَ، نِ، نُ، أَنْ', quranExampleWord: 'بِرَبِّ النَّاسِ', quranSurahRef: 'الناس: ١', exampleSurah: 114, exampleAyah: 1 },
  { letter: 'ه', name: 'هاء', makhraj: 'أقصى الحلق', quality: 'مرقّق', specialNote: 'أظهرها بوضوح في آخر الكلمات مثل ﴿عَلَيْهِمْ﴾ و﴿إِيَّاهُ﴾.', harakatSample: 'هَ · هِ · هُ · أَهْ', speechText: 'هاء: هَ، هِ، هُ، أَهْ', quranExampleWord: 'قُلْ هُوَ اللَّهُ أَحَدٌ', quranSurahRef: 'الإخلاص: ١', exampleSurah: 112, exampleAyah: 1 },
  { letter: 'و', name: 'واو', makhraj: 'انضمام الشفتين مع فرجة يسيرة', quality: 'مرقّق', specialNote: 'اضمم شفتيك للأمام بوضوح عند نطق الواو والضمة.', harakatSample: 'وَ · وِ · وُ · أَوْ', speechText: 'واو: وَ، وِ، وُ، أَوْ', quranExampleWord: 'وَالْعَصْرِ', quranSurahRef: 'العصر: ١', exampleSurah: 103, exampleAyah: 1 },
  { letter: 'ي', name: 'ياء', makhraj: 'وسط اللسان', quality: 'مرقّق', specialNote: 'انتبه لتشديدها بوضوح في ﴿إِيَّاكَ﴾.', harakatSample: 'يَ · يِ · يُ · أَيْ', speechText: 'ياء: يَ، يِ، يُ، أَيْ', quranExampleWord: 'إِيَّاكَ نَعْبُدُ', quranSurahRef: 'الفاتحة: ٥', exampleSurah: 1, exampleAyah: 5 },
];

export const HARAKAT_DRILL_WORDS: HarakahDrillWord[] = [
  { word: 'كَتَبَ', lettersBreakdown: 'كَ + تَ + بَ', readingGuide: 'ثلاث فتحات متساوية بلا مدّ (لا تقل كاتَب).', surahHint: 'الأنعام: ١٢', speechText: 'كَ، تَ، بَ ... كَتَبَ', exampleSurah: 6, exampleAyah: 12 },
  { word: 'خَلَقَ', lettersBreakdown: 'خَ + لَ + قَ', readingGuide: 'خاء مفخمة، ثم لام مرقّقة، ثم قاف مفخمة.', surahHint: 'العلق: ١', speechText: 'خَ، لَ، قَ ... خَلَقَ', exampleSurah: 96, exampleAyah: 1 },
  { word: 'عَلِمَ', lettersBreakdown: 'عَ + لِ + مَ', readingGuide: 'أتمّ كسرة اللام بإنزال الفك السفلي بوضوح.', surahHint: 'الأنفال: ٦٦', speechText: 'عَ، لِ، مَ ... عَلِمَ', exampleSurah: 8, exampleAyah: 66 },
  { word: 'خُلِقَ', lettersBreakdown: 'خُ + لِ + قَ', readingGuide: 'اضمم الشفتين في (خُ) ثم اكسر (لِ) ثم افتح (قَ).', surahHint: 'الطارق: ٥', speechText: 'خُ، لِ، قَ ... خُلِقَ', exampleSurah: 86, exampleAyah: 5 },
  { word: 'رُزِقَ', lettersBreakdown: 'رُ + زِ + قَ', readingGuide: 'راء مضمومة مفخمة، ثم زاي مكسورة مرقّقة.', surahHint: 'النحل: ٧٥', speechText: 'رُ، زِ، قَ ... رُزِقَ', exampleSurah: 16, exampleAyah: 75 },
  { word: 'سُئِلَ', lettersBreakdown: 'سُ + ئِ + لَ', readingGuide: 'الهمزة على نبرة هنا مكسورة فتُنطق (إِ) خالصة.', surahHint: 'البقرة: ١٠٨', speechText: 'سُ، ئِ، لَ ... سُئِلَ', exampleSurah: 2, exampleAyah: 108 },
  { word: 'وَجَدَ', lettersBreakdown: 'وَ + جَ + دَ', readingGuide: 'اقرأ كل حرف بزمن حركة واحدة متساوية.', surahHint: 'الضحى: ٧', speechText: 'وَ، جَ، دَ ... وَجَدَ', exampleSurah: 93, exampleAyah: 7 },
  { word: 'شَهِدَ', lettersBreakdown: 'شَ + هِ + دَ', readingGuide: 'أظهر كسرة الهاء بوضوح ولا تختلسها.', surahHint: 'آل عمران: ١٨', speechText: 'شَ، هِ، دَ ... شَهِدَ', exampleSurah: 3, exampleAyah: 18 },
];

export const SUKUN_DRILLS: SukunDrillItem[] = [
  { word: 'قُلْ', breakdown: 'قُ + لْ', tip: 'السكون يوقف الصوت على اللام بلا فتحة ولا كسرة، وتُنطق دفعة واحدة.', speechText: 'قُلْ', surahHint: 'الإخلاص: ١', exampleSurah: 112, exampleAyah: 1 },
  { word: 'نَعْبُدُ', breakdown: 'نَعْ + بُ + دُ', tip: 'قف على العين الساكنة بهدوء (نَعْ) دون أن تقلقلها أو تقطعها فجأة.', speechText: 'نَعْ، بُ، دُ ... نَعْبُدُ', surahHint: 'الفاتحة: ٥', exampleSurah: 1, exampleAyah: 5 },
  { word: 'أَحَدْ', breakdown: 'أَ + حَ + دْ', tip: 'الدال من حروف (قُطْبُ جَدّ)، فإذا سكنت أظهرنا لها نبرة قلقلة صافية.', speechText: 'أَ، حَ، دْ ... أَحَدْ', surahHint: 'الإخلاص: ١', exampleSurah: 112, exampleAyah: 1 },
  { word: 'يَدْخُلُ', breakdown: 'يَدْ + خُ + لُ', tip: 'قلقلة صغرى في وسط الكلمة على الدال الساكنة.', speechText: 'يَدْ، خُ، لُ ... يَدْخُلُ', surahHint: 'النصر: ٢', exampleSurah: 110, exampleAyah: 2 },
  { word: 'الْفَلَقْ', breakdown: 'الْ + فَ + لَ + قْ', tip: 'عند الوقف على آخر الآية نسكّن القاف ونقلقلها قلقلة كبرى.', speechText: 'الْفَلَقْ', surahHint: 'الفلق: ١', exampleSurah: 113, exampleAyah: 1 },
  { word: 'أَنْعَمْتَ', breakdown: 'أَنْ + عَمْ + تَ', tip: 'النون والميم الساكنتان مظهرتان بوضوح وبلا قلقلة.', speechText: 'أَنْ، عَمْ، تَ ... أَنْعَمْتَ', surahHint: 'الفاتحة: ٧', exampleSurah: 1, exampleAyah: 7 },
];

export const SHADDAH_TANWEEN_DRILLS: ShaddahTanweenDrillItem[] = [
  { word: 'رَبِّ', breakdown: 'رَبْ + بِ', type: 'شدّة مع كسرة', tip: 'الشدّة عبارة عن حرفين: باء ساكنة تلتصق بباء مكسورة.', speechText: 'رَبِّ', surahHint: 'الفاتحة: ٢', exampleSurah: 1, exampleAyah: 2 },
  { word: 'إِيَّاكَ', breakdown: 'إِيْ + يَا + كَ', type: 'شدّة مع مدّ', tip: 'اضغط بلطف على الياء المشددة؛ تخفيفها يُغيّر المعنى تماماً.', speechText: 'إِيَّاكَ', surahHint: 'الفاتحة: ٥', exampleSurah: 1, exampleAyah: 5 },
  { word: 'إِنَّ', breakdown: 'إِنْ + نَ (بغنة حركتين)', type: 'نون مشدّدة', tip: 'النون والميم المشددتان (نّ / مّ) فيهما غنّة جميلة بمقدار حركتين دائماً.', speechText: 'إِنَّ', surahHint: 'الكوثر: ١', exampleSurah: 108, exampleAyah: 1 },
  { word: 'عَلِيمٌ', breakdown: 'عَلِيمُنْ (نطقاً)', type: 'تنوين ضم', tip: 'التنوين يُسمع نوناً ساكنة عند الوصل، وإذا وقفتَ عليه تحذفه وتقرأ (عَلِيمْ).', speechText: 'عَلِيمٌ', surahHint: 'البقرة: ١١٥', exampleSurah: 2, exampleAyah: 115 },
  { word: 'غَفُوراً', breakdown: 'غَفُورَنْ (وصلاً) · غَفُورَا (وقفاً)', type: 'تنوين فتح', tip: 'عند الوقف على تنوين الفتح نقف بألف مد حركتين (مدّ عِوَض): غَفُورَا.', speechText: 'غَفُوراً', surahHint: 'الإسراء: ٤٤', exampleSurah: 17, exampleAyah: 44 },
  { word: 'بِحَقٍّ', breakdown: 'بِحَقْقِنْ', type: 'شدّة + تنوين كسر', tip: 'الكسرتان تحت الشدّة تعنيان شدّة مع تنوين كسر.', speechText: 'بِحَقٍّ', surahHint: 'العصر: ٣', exampleSurah: 103, exampleAyah: 3 },
];

export const MADD_DAGGER_DRILLS: MaddDaggerDrillItem[] = [
  { word: 'قَالَ · يَقُولُ · قِيلَ', rule: 'المد الطبيعي (حركتان)', tip: 'ألف بعد فتح، واو بعد ضم، ياء بعد كسر — نمدها بمقدار قبض إصبع وبسطه.', speechText: 'قَالَ، يَقُولُ، قِيلَ', surahHint: 'الإخلاص: ٣', exampleSurah: 112, exampleAyah: 3 },
  { word: 'ذَٰلِكَ · هَٰذَا · الرَّحْمَٰنِ', rule: 'الألف الخنجرية (ٰ)', tip: 'هذه الألف الصغيرة فوق الحرف في المصحف تُقرأ كألف مد طبيعي تماماً: (ذَالِكَ، هَاذَا، الرَّحْمَانِ).', speechText: 'ذَالِكَ، هَاذَا، الرَّحْمَانِ', surahHint: 'الفاتحة: ٣', exampleSurah: 1, exampleAyah: 3 },
  { word: 'السَّمَاءُ · إِنَّا أَعْطَيْنَاكَ', rule: 'علامة المد الطويل (ٓ)', tip: 'كلما رأيتَ علامة الموجة (~) فوق حرف مد فأطِل صوتك ٤ إلى ٥ حركات.', speechText: 'إِنَّا أَعْطَيْنَاكَ الْكَوْثَرَ', surahHint: 'الكوثر: ١', exampleSurah: 108, exampleAyah: 1 },
  { word: 'وَلَا الضَّالِّينَ', rule: 'المد اللازم (٦ حركات)', tip: 'علامة (~) تبعها حرف مشدّد (لّ) — نمدّه طويلاً ٦ حركات ثم نضغط على اللام المشددة.', speechText: 'وَلَا الضَّالِّينَ', surahHint: 'الفاتحة: ٧', exampleSurah: 1, exampleAyah: 7 },
];

export const LAM_HAMZAH_DRILLS: LamHamzahDrillItem[] = [
  {
    title: 'اللام القمرية (تُكتب وتُنطق وعليها سكون ْ)',
    example: 'الْحَمْدُ · الْعَالَمِينَ · الْكِتَابُ · الْقَمَرُ',
    tip: 'علامتها في المصحف وجود رأس حاء صغيرة (سكون) فوق اللام؛ فانطقها واضحة (أَلْـ).',
    speechText: 'الْحَمْدُ، الْعَالَمِينَ، الْكِتَابُ، الْقَمَرُ',
    surahHint: 'الفاتحة: ٢',
    exampleSurah: 1,
    exampleAyah: 2,
  },
  {
    title: 'اللام الشمسية (تُكتب ولا تُنطق والحرف بعدها مشدّد)',
    example: 'الرَّحْمَٰنِ · الصِّرَاطَ · النَّاسِ · الشَّمْسِ',
    tip: 'علامتها خلوّ اللام من السكون وتشديد الحرف الذي بعدها؛ فاقفز مباشرة من الهمزة للحرف المشدد (أَرَّحْمَان).',
    speechText: 'الرَّحْمَانِ، الصِّرَاطَ، النَّاسِ، الشَّمْسِ',
    surahHint: 'الشمس: ١',
    exampleSurah: 91,
    exampleAyah: 1,
  },
  {
    title: 'همزة الوصل (ٱ) — كيف أبدأ بها؟',
    example: 'ٱلْحَمْدُ (بفتحة) · ٱهْدِنَا (بكسرة) · ٱدْعُ (بضمة)',
    tip: 'في وسط الكلام تسقط ولا تُنطق. أما إذا بدأت بها: مع (ال) تُقرأ مفتوحة (أَلْ)، ومع الأفعال انظر للحرف الثالث في الكلمة: إن كان مضموماً ضماً أصلياً ابدأ بضمة (أُدْعُ)، وإن كان مفتوحاً أو مكسوراً ابدأ بكسرة (إِهْدِنَا، إِقْرَأْ).',
    speechText: 'الْحَمْدُ، اهْدِنَا، ادْعُ',
    surahHint: 'الفاتحة: ٦',
    exampleSurah: 1,
    exampleAyah: 6,
  },
];

export const FATIHAH_CORRECTION_LAB: FatihahCorrectionAyah[] = [
  {
    ayahNumber: 1,
    globalNumber: 1,
    text: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
    commonMistake: 'تفخيم لام لفظ الجلالة في (بِسْمِ اللَّهِ) أو عدم كسر الميم والباء جيداً.',
    correctWay: 'رقّق لام (اللَّهِ) لأن قبلها كسرة (بِسْمِ)، ومدّ الألف الخنجرية في (الرَّحْمَٰنِ) حركتين.',
    audioUrl: 'https://cdn.islamic.network/quran/audio/128/ar.husary/1.mp3',
  },
  {
    ayahNumber: 2,
    globalNumber: 2,
    text: 'الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ',
    commonMistake: 'قلقلة اللام في (الْحَمْدُ) أو تخفيف الباء المشددة في (رَبِّ).',
    correctWay: 'أظهر اللام الساكنة بهدوء بلا قلقلة، وأعطِ الباء المشددة في (رَبِّ) حقها مع كسرها، ومدّ (الْعَالَمِينَ) عند الوقف ٤ حركات.',
    audioUrl: 'https://cdn.islamic.network/quran/audio/128/ar.husary/2.mp3',
  },
  {
    ayahNumber: 3,
    globalNumber: 3,
    text: 'الرَّحْمَٰنِ الرَّحِيمِ',
    commonMistake: 'تكرير الراء كثيراً (ررر) أو إهمال كسر النون عند الوصل.',
    correctWay: 'لام شمسية تسقط نطقاً، وراء مفخّمة بلمسة واحدة لطيفة لطرف اللسان بلا تكرير زائد.',
    audioUrl: 'https://cdn.islamic.network/quran/audio/128/ar.husary/3.mp3',
  },
  {
    ayahNumber: 4,
    globalNumber: 4,
    text: 'مَالِكِ يَوْمِ الدِّينِ',
    commonMistake: 'تسكين الكاف في (مَالِكْ) أو الميم في (يَوْمْ) أثناء وصل الكلام.',
    correctWay: 'أتمّ كسرة الكاف (مَالِكِ) وكسرة الميم (يَوْمِ)، ولا تقلب الدال المشددة تاءً في (الدِّينِ).',
    audioUrl: 'https://cdn.islamic.network/quran/audio/128/ar.husary/4.mp3',
  },
  {
    ayahNumber: 5,
    globalNumber: 5,
    text: 'إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ',
    commonMistake: 'تخفيف الياء المشددة (إِياك) وهو خطأ جليّ يغيّر المعنى، أو تسكين الدال (نَعْبُدْ).',
    correctWay: 'شدّد الياء بوضوح (إِيْ + يَاكَ)، وأظهر العين الساكنة (نَعْـ)، وأتمّ ضمة الدال (نَعْبُدُ).',
    audioUrl: 'https://cdn.islamic.network/quran/audio/128/ar.husary/5.mp3',
  },
  {
    ayahNumber: 6,
    globalNumber: 6,
    text: 'اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ',
    commonMistake: 'قلب الصاد سيناً (السراط)، أو تفخيم السين والتاء في (الْمُصْطَقِيم) لمجاورتهما القاف.',
    correctWay: 'ابدأ بهمزة وصل مكسورة (إِهْدِنَا)، فخّم الصاد والطاء، ورقّق السين والتاء جيداً في (الْمُسْتَقِيمَ).',
    audioUrl: 'https://cdn.islamic.network/quran/audio/128/ar.husary/6.mp3',
  },
  {
    ayahNumber: 7,
    globalNumber: 7,
    text: 'صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ',
    commonMistake: 'ضمّ التاء في (أَنْعَمْتُ) بدل فتحها (أَنْعَمْتَ)، أو قلب الضاد دالاً/ظاءً، أو قصر مدّ (الضَّالِّينَ).',
    correctWay: 'افتح التاء (أَنْعَمْتَ) لأنه خطاب لله، أخرج طرف اللسان في (الَّذِينَ)، فخّم الضاد، ومدّ (الضَّالِّينَ) ٦ حركات كاملة.',
    audioUrl: 'https://cdn.islamic.network/quran/audio/128/ar.husary/7.mp3',
  },
];

export const BEGINNER_FIRST_15_SURAHS: BeginnerMemorizationStep[] = [
  { order: 1, surahNumber: 1, surahName: 'الفاتحة', ayahCount: 7, estimatedDays: 'يومان', whyStartHere: 'ركن الصلاة الأعظم ولا تصح الصلاة إلا بها.' },
  { order: 2, surahNumber: 112, surahName: 'الإخلاص', ayahCount: 4, estimatedDays: 'يوم واحد', whyStartHere: 'أربع آيات قصار تعدل ثلث القرآن في الأجر.' },
  { order: 3, surahNumber: 113, surahName: 'الفلق', ayahCount: 5, estimatedDays: 'يوم واحد', whyStartHere: 'من المعوذتين للتحصين بعد كل صلاة وقبل النوم.' },
  { order: 4, surahNumber: 114, surahName: 'الناس', ayahCount: 6, estimatedDays: 'يوم واحد', whyStartHere: 'تكملة المعوذتين وحصن المسلم من الوسواس.' },
  { order: 5, surahNumber: 108, surahName: 'الكوثر', ayahCount: 3, estimatedDays: 'يوم واحد', whyStartHere: 'أقصر سورة في القرآن — تمنحك ثقة فورية بالحفظ.' },
  { order: 6, surahNumber: 110, surahName: 'النصر', ayahCount: 3, estimatedDays: 'يوم واحد', whyStartHere: 'ثلاث آيات جميلة وسهلة الإيقاع.' },
  { order: 7, surahNumber: 111, surahName: 'المسد', ayahCount: 5, estimatedDays: 'يوم واحد', whyStartHere: 'خمس آيات قصيرة تُدرّب اللسان على القلقلة (وَتَبّ).' },
  { order: 8, surahNumber: 103, surahName: 'العصر', ayahCount: 3, estimatedDays: 'يوم واحد', whyStartHere: 'أجمع سورة في منهج النجاة (الإيمان والعمل والتواصي).' },
  { order: 9, surahNumber: 106, surahName: 'قريش', ayahCount: 4, estimatedDays: 'يوم واحد', whyStartHere: 'تذكّر بنعمتي الطعام والأمن وتُنمّي سلاسة القراءة.' },
  { order: 10, surahNumber: 105, surahName: 'الفيل', ayahCount: 5, estimatedDays: 'يوم واحد', whyStartHere: 'قصة قصيرة مؤثرة يسهل تذكر تسلسل آياتها.' },
  { order: 11, surahNumber: 109, surahName: 'الكافرون', ayahCount: 6, estimatedDays: 'يومان', whyStartHere: 'براءة من الشرك وسنّة قراءتها قبل النوم وفي ركعتي الفجر.' },
  { order: 12, surahNumber: 102, surahName: 'التكاثر', ayahCount: 8, estimatedDays: 'يومان', whyStartHere: 'آيات قصيرة إيقاعية تنبّه القلب للآخرة.' },
  { order: 13, surahNumber: 97, surahName: 'القدر', ayahCount: 5, estimatedDays: 'يوم واحد', whyStartHere: 'سورة ليلة القدر المباركة — سلسة وعظيمة المعنى.' },
  { order: 14, surahNumber: 94, surahName: 'الشرح', ayahCount: 8, estimatedDays: 'يومان', whyStartHere: 'سورة التفاؤل واليسر وانشراح الصدر.' },
  { order: 15, surahNumber: 93, surahName: 'الضحى', ayahCount: 11, estimatedDays: '٣ أيام', whyStartHere: 'أول سورة متوسطة الطول تنقلك لمرحلة الثقة الكاملة في الحفظ.' },
];

export const BEGINNER_ACADEMY_QUIZ: BeginnerQuizItem[] = [
  {
    id: 'bq-1',
    question: 'ما الحروف اللثوية الثلاثة التي يجب إخراج طرف اللسان فيها قليلاً؟',
    options: ['س، ز، ص', 'ث، ذ، ظ', 'ت، د، ط', 'ق، ط، ب'],
    correctIndex: 1,
    explanation: 'الحروف اللثوية هي (ث، ذ، ظ)، وإخراج طرف اللسان بلطف يميّزها عن السين والزاي والصاد.',
  },
  {
    id: 'bq-2',
    question: 'كيف ننطق كلمة ﴿ذَٰلِكَ﴾ و﴿الرَّحْمَٰنِ﴾ عند وجود الألف الخنجرية الصغيرة (ٰ)؟',
    options: [
      'نحذفها ولا ننطقها',
      'ننطقها كألف مد طبيعي بمقدار حركتين',
      'نقف عندها وقفاً لازماً',
      'ننطقها همزة مكسورة',
    ],
    correctIndex: 1,
    explanation: 'الألف الخنجرية (ٰ) في رسم المصحف العثماني تُقرأ كألف مد طبيعي حركتين تماماً: ذَالِكَ، الرَّحْمَانِ.',
  },
  {
    id: 'bq-3',
    question: 'في سورة الفاتحة، ما النطق الصحيح لكلمة ﴿أَنْعَمْتَ﴾؟',
    options: [
      'أَنْعَمْتُ (بضم التاء)',
      'أَنْعَمْتِ (بكسر التاء)',
      'أَنْعَمْتَ (بفتح التاء خطاباً لله تعالى)',
      'أَنْعَمْتْ (بسكون التاء)',
    ],
    correctIndex: 2,
    explanation: 'نقرؤها بفتح التاء (أَنْعَمْتَ) لأن المنعِم هو الله سبحانه، أما ضم التاء فيغيّر المعنى تغييراً شديداً.',
  },
  {
    id: 'bq-4',
    question: 'ما معنى الشدّة (ـّ) فوق الحرف مثل ﴿رَبِّ﴾ و﴿إِيَّاكَ﴾؟',
    options: [
      'تخفيف الحرف وإسقاطه',
      'الحرف عبارة عن حرفين متماثلين: الأول ساكن والثاني متحرك',
      'مدّ الحرف ست حركات',
      'إخفاء الحرف بالكامل',
    ],
    correctIndex: 1,
    explanation: 'الحرف المشدّد يساوي حرفين: الأول ساكن والثاني متحرك؛ مثل رَبِّ = رَبْ + بِ، وإِيَّاكَ = إِيْ + يَاكَ.',
  },
  {
    id: 'bq-5',
    question: 'في قوله تعالى ﴿بِسْمِ اللَّهِ﴾، كيف تُنطق لام لفظ الجلالة (الله)؟',
    options: [
      'مفخّمة بقوة',
      'مرقّقة لأن الحرف الذي قبلها مكسور (بِسْمِ)',
      'تُسقط ولا تُنطق',
      'تُقلقل عند الوصل',
    ],
    correctIndex: 1,
    explanation: 'لام لفظ الجلالة تُرقّق دائماً إذا سُبقت بكسر مثل ﴿بِسْمِ اللَّهِ﴾، وتُفخّم إذا سُبقت بفتح أو ضم.',
  },
  {
    id: 'bq-6',
    question: 'ما هي حروف القلقلة الخمسة التي تُظهر نبرة خفيفة عند سكونها؟',
    options: ['يرملون', 'خص ضغط قظ', 'قُطْبُ جَدّ (ق، ط، ب، ج، د)', 'ألف، واو، ياء'],
    correctIndex: 2,
    explanation: 'حروف القلقلة مجموعة في عبارة (قُطْبُ جَدّ)، ونُظهر لها نبرة صافية حال السكون مثل ﴿أَحَدْ﴾ و﴿الْفَلَقْ﴾.',
  },
  {
    id: 'bq-7',
    question: 'كيف أميّز اللام الشمسية في المصحف الشريف بسهولة؟',
    options: [
      'فوق اللام سكون واضح',
      'اللام خالية من الحركات والحرف الذي بعدها مشدّد (مثل الرَّحْمَٰنِ)',
      'تأتي في نهاية الكلمة فقط',
      'تُنطق دائماً بصوت مرتفع',
    ],
    correctIndex: 1,
    explanation: 'اللام الشمسية في المصحف تكون خالية من السكون ويأتي بعدها حرف مشدّد، فلا تُنطق بل ننتقل للحرف المشدد.',
  },
  {
    id: 'bq-8',
    question: 'كم حركة نمدّ كلمة ﴿وَلَا الضَّالِّينَ﴾ في خاتمة سورة الفاتحة؟',
    options: [
      'حركتان فقط',
      'بلا مدّ إطلاقاً',
      '٦ حركات لزوماً لأنه مد لازم كلمي مثقّل',
      'حركة واحدة',
    ],
    correctIndex: 2,
    explanation: 'لأن حرف المد جاء بعده حرف مشدّد (اللام)، فهو مد لازم يُمدّ ٦ حركات كاملة.',
  },
];
