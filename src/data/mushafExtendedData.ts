import type { GharibWordItem } from './mushafReaderReferenceData';
import { JUZ_CATALOG } from './mushafMetadata';
import { SURAH_CATALOG } from './surahCatalog';

// ==================== 1. THE 15 SAJDAT AL-TILAWAH ====================

export interface SajdahPlaceItem {
  id: number;
  surahNumber: number;
  surahName: string;
  ayahNumber: number;
  juz: number;
  page: number;
  verseExcerpt: string;
  note: string;
}

export const SAJDAH_DUA_AND_RULING = {
  title: 'دعاء وحكم سجود التلاوة',
  dua: 'سَجَدَ وَجْهِيَ لِلَّذِي خَلَقَهُ وَصَوَّرَهُ، وَشَقَّ سَمْعَهُ وَبَصَرَهُ بِحَوْلِهِ وَقُوَّتِهِ، فَتَبَارَكَ اللَّهُ أَحْسَنُ الْخَالِقِينَ. اللَّهُمَّ اكْتُبْ لِي بِهَا عِنْدَكَ أَجْراً، وَضَعْ عَنِّي بِهَا وِزْراً، وَاجْعَلْهَا لِي عِنْدَكَ ذُخْراً، وَتَقَبَّلْهَا مِنِّي كَمَا تَقَبَّلْتَهَا مِنْ عَبْدِكَ دَاوُدَ.',
  shortTasbih: 'سُبْحَانَ رَبِّيَ الْأَعْلَى (ثلاثاً)، أو «سُبْحَانَ رَبِّنَا إِنْ كَانَ وَعْدُ رَبِّنَا لَمَفْعُولاً».',
  ruling:
    'سجود التلاوة سُنّة مؤكدة عند جمهور العلماء (وواجب عند الحنفية) للقارئ والمستمع عند المرور بآية سجدة؛ يُكبّر ويسجد سجدة واحدة دون تشهد ولا تسليم، وإن تعذّر السجود (كمواصلات أو عدم تهيؤ) فلا إثم ويُستحب قول: «سبحان الله والحمد لله ولا إله إلا الله والله أكبر».',
};

export const SAJDAH_TILAWAT_PLACES: SajdahPlaceItem[] = [
  {
    id: 1,
    surahNumber: 7,
    surahName: 'الأعراف',
    ayahNumber: 206,
    juz: 9,
    page: 176,
    verseExcerpt: 'وَيُسَبِّحُونَهُ وَلَهُ يَسْجُدُونَ ۩',
    note: 'أول سجدة في المصحف الشريف (خاتمة سورة الأعراف).',
  },
  {
    id: 2,
    surahNumber: 13,
    surahName: 'الرعد',
    ayahNumber: 15,
    juz: 13,
    page: 251,
    verseExcerpt: 'وَلِلَّهِ يَسْجُدُ مَن فِي السَّمَاوَاتِ وَالْأَرْضِ طَوْعاً وَكَرْهاً ۩',
    note: 'خضوع الكون كله لله طوعاً وكرهاً.',
  },
  {
    id: 3,
    surahNumber: 16,
    surahName: 'النحل',
    ayahNumber: 50,
    juz: 14,
    page: 272,
    verseExcerpt: 'يَخَافُونَ رَبَّهُم مِّن فَوْقِهِمْ وَيَفْعَلُونَ مَا يُؤْمَرُونَ ۩',
    note: 'سجود الملائكة وما في السماوات والأرض لله دون استكبار.',
  },
  {
    id: 4,
    surahNumber: 17,
    surahName: 'الإسراء',
    ayahNumber: 109,
    juz: 15,
    page: 293,
    verseExcerpt: 'وَيَخِرُّونَ لِلْأَذْقَانِ يَبْكُونَ وَيَزِيدُهُمْ خُشُوعاً ۩',
    note: 'حال أهل العلم والخشوع عند سماع آيات القرآن.',
  },
  {
    id: 5,
    surahNumber: 19,
    surahName: 'مريم',
    ayahNumber: 58,
    juz: 16,
    page: 309,
    verseExcerpt: 'إِذَا تُتْلَىٰ عَلَيْهِمْ آيَاتُ الرَّحْمَٰنِ خَرُّوا سُجَّداً وَبُكِيّاً ۩',
    note: 'صفة الأنبياء والصالحين عند تلاوة آيات الرحمن.',
  },
  {
    id: 6,
    surahNumber: 22,
    surahName: 'الحج',
    ayahNumber: 18,
    juz: 17,
    page: 334,
    verseExcerpt: 'أَلَمْ تَرَ أَنَّ اللَّهَ يَسْجُدُ لَهُ مَن فِي السَّمَاوَاتِ وَمَن فِي الْأَرْضِ ۩',
    note: 'السجدة الأولى في سورة الحج (التي فُضّلت بسجدتين).',
  },
  {
    id: 7,
    surahNumber: 22,
    surahName: 'الحج',
    ayahNumber: 77,
    juz: 17,
    page: 341,
    verseExcerpt: 'يَا أَيُّهَا الَّذِينَ آمَنُوا ارْكَعُوا وَاسْجُدُوا وَاعْبُدُوا رَبَّكُمْ ۩',
    note: 'السجدة الثانية في سورة الحج (ثابتة عند الشافعية والحنابلة).',
  },
  {
    id: 8,
    surahNumber: 25,
    surahName: 'الفرقان',
    ayahNumber: 60,
    juz: 19,
    page: 365,
    verseExcerpt: 'وَإِذَا قِيلَ لَهُمُ اسْجُدُوا لِلرَّحْمَٰنِ قَالُوا وَمَا الرَّحْمَٰنُ ۩',
    note: 'مخالفة المستكبرين بمسارعة المؤمن للسجود للرحمن.',
  },
  {
    id: 9,
    surahNumber: 27,
    surahName: 'النمل',
    ayahNumber: 26,
    juz: 19,
    page: 379,
    verseExcerpt: 'اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ رَبُّ الْعَرْشِ الْعَظِيمِ ۩',
    note: 'إفراد الله بالسجود وحده دون الشمس أو أي مخلوق.',
  },
  {
    id: 10,
    surahNumber: 32,
    surahName: 'السجدة',
    ayahNumber: 15,
    juz: 21,
    page: 416,
    verseExcerpt: 'إِذَا ذُكِّرُوا بِهَا خَرُّوا سُجَّداً وَسَبَّحُوا بِحَمْدِ رَبِّهِمْ ۩',
    note: 'كان النبي ﷺ يقرؤها في فجر يوم الجمعة.',
  },
  {
    id: 11,
    surahNumber: 38,
    surahName: 'ص',
    ayahNumber: 24,
    juz: 23,
    page: 454,
    verseExcerpt: 'فَاسْتَغْفَرَ رَبَّهُ وَخَرَّ رَاكِعاً وَأَنَابَ ۩',
    note: 'سجدة شكر وإنابة نبي الله داود عليه السلام (مجمع على استحبابها).',
  },
  {
    id: 12,
    surahNumber: 41,
    surahName: 'فصلت',
    ayahNumber: 38,
    juz: 24,
    page: 480,
    verseExcerpt: 'فَالَّذِينَ عِندَ رَبِّكَ يُسَبِّحُونَ لَهُ بِاللَّيْلِ وَالنَّهَارِ وَهُمْ لَا يَسْأَمُونَ ۩',
    note: 'الأمر بإخلاص السجود لله الذي خلق الشمس والقمر.',
  },
  {
    id: 13,
    surahNumber: 53,
    surahName: 'النجم',
    ayahNumber: 62,
    juz: 27,
    page: 528,
    verseExcerpt: 'فَاسْجُدُوا لِلَّهِ وَاعْبُدُوا ۩',
    note: 'أول سجدة نزلت في القرآن (خاتمة سورة النجم).',
  },
  {
    id: 14,
    surahNumber: 84,
    surahName: 'الانشقاق',
    ayahNumber: 21,
    juz: 30,
    page: 589,
    verseExcerpt: 'وَإِذَا قُرِئَ عَلَيْهِمُ الْقُرْآنُ لَا يَسْجُدُونَ ۩',
    note: 'سجدة جزء عمّ الأولى عند تلاوة القرآن.',
  },
  {
    id: 15,
    surahNumber: 96,
    surahName: 'العلق',
    ayahNumber: 19,
    juz: 30,
    page: 597,
    verseExcerpt: 'كَلَّا لَا تُطِعْهُ وَاسْجُدْ وَاقْتَرِب ۩',
    note: 'آخر سجدة في المصحف الشريف (القرب من الله بالسجود).',
  },
];

// ==================== 2. 60 HIZB DIRECTORY ====================

export interface HizbMeta {
  hizb: number;
  juz: number;
  halfLabel: 'النصف الأول من الجزء' | 'النصف الثاني من الجزء';
  approxPage: number;
  surahNumber: number;
  surahName: string;
}

export const HIZB_CATALOG: HizbMeta[] = JUZ_CATALOG.flatMap((juz, idx) => {
  const nextJuzPage = JUZ_CATALOG[idx + 1]?.startPage ?? 605;
  const midPage = Math.min(604, Math.floor((juz.startPage + nextJuzPage) / 2));

  const findSurah = (page: number) => {
    let matched = SURAH_CATALOG[0];
    for (const s of SURAH_CATALOG) {
      if (s.startPage <= page) matched = s;
      else break;
    }
    return matched;
  };

  const firstSurah = SURAH_CATALOG.find((s) => s.number === juz.startSurah) ?? findSurah(juz.startPage);
  const secondSurah = findSurah(midPage);

  return [
    {
      hizb: juz.juz * 2 - 1,
      juz: juz.juz,
      halfLabel: 'النصف الأول من الجزء' as const,
      approxPage: juz.startPage,
      surahNumber: firstSurah.number,
      surahName: firstSurah.name,
    },
    {
      hizb: juz.juz * 2,
      juz: juz.juz,
      halfLabel: 'النصف الثاني من الجزء' as const,
      approxPage: midPage,
      surahNumber: secondSurah.number,
      surahName: secondSurah.name,
    },
  ];
});

// ==================== 3. THEMATIC QURAN TOPICS INDEX ====================

export type QuranTopicCategoryKey =
  | 'sakinah'
  | 'rizq_tawakkul'
  | 'sabr_faraj'
  | 'family_birr'
  | 'rabbana_duas'
  | 'tawbah_rahma'
  | 'jannah_akhira'
  | 'protection';

export interface QuranTopicVerseItem {
  id: string;
  category: QuranTopicCategoryKey;
  surahNumber: number;
  surahName: string;
  ayahNumber: number;
  verseText: string;
  reflection: string;
}

export const QURAN_TOPIC_CATEGORIES: Array<{
  key: QuranTopicCategoryKey;
  label: string;
  description: string;
}> = [
  {
    key: 'sakinah',
    label: 'آيات السكينة والطمأنينة',
    description: 'آيات تنزل البرد والهدوء على القلب المضطرب.',
  },
  {
    key: 'rizq_tawakkul',
    label: 'الرزق والتوكّل والفرج',
    description: 'وعود الله بالكفاية وتفريج الهموم لمن يتقيه ويتوكل عليه.',
  },
  {
    key: 'sabr_faraj',
    label: 'الصبر والثبات عند البلاء',
    description: 'آيات البشارة للصابرين وأن مع العسر يسراً.',
  },
  {
    key: 'family_birr',
    label: 'برّ الوالدين والأسرة الصالحة',
    description: 'وصايا القرآن بالإحسان للوالدين وبناء البيت المطمئن.',
  },
  {
    key: 'rabbana_duas',
    label: 'جوامع «ربنا» في القرآن',
    description: 'أعظم الأدعية القرآنية التي علمنا الله أن نناجيه بها.',
  },
  {
    key: 'tawbah_rahma',
    label: 'التوبة وسعة رحمة الله',
    description: 'بشائر المغفرة وعدم القنوط من رحمة الغفور الرحيم.',
  },
  {
    key: 'jannah_akhira',
    label: 'الجنة واليوم الآخر',
    description: 'آيات ترفع الهمة وتذكّر بالنعيم المقيم ولقاء الله.',
  },
  {
    key: 'protection',
    label: 'التحصين والحفظ الإلهي',
    description: 'آيات الحفظ والاعتصام بالله من كل شر وحسد.',
  },
];

export const QURAN_THEMATIC_VERSES: QuranTopicVerseItem[] = [
  // السكينة
  {
    id: 'tp-sk-1',
    category: 'sakinah',
    surahNumber: 13,
    surahName: 'الرعد',
    ayahNumber: 28,
    verseText: 'الَّذِينَ آمَنُوا وَتَطْمَئِنُّ قُلُوبُهُم بِذِكْرِ اللَّهِ ۗ أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ',
    reflection: 'أقصر طريق لسكون القلق هو ذكر الله بقلب حاضر.',
  },
  {
    id: 'tp-sk-2',
    category: 'sakinah',
    surahNumber: 48,
    surahName: 'الفتح',
    ayahNumber: 4,
    verseText: 'هُوَ الَّذِي أَنزَلَ السَّكِينَةَ فِي قُلُوبِ الْمُؤْمِنِينَ لِيَزْدَادُوا إِيمَاناً مَّعَ إِيمَانِهِمْ',
    reflection: 'السكينة جندٌ من جنود الله ينزلها في قلوب الصادقين.',
  },
  {
    id: 'tp-sk-3',
    category: 'sakinah',
    surahNumber: 9,
    surahName: 'التوبة',
    ayahNumber: 40,
    verseText: 'لَا تَحْزَنْ إِنَّ اللَّهَ مَعَنَا ۖ فَأَنزَلَ اللَّهُ سَكِينَتَهُ عَلَيْهِ',
    reflection: 'استشعار معية الله يبدّد الخوف والحزن في أشد اللحظات.',
  },
  {
    id: 'tp-sk-4',
    category: 'sakinah',
    surahNumber: 2,
    surahName: 'البقرة',
    ayahNumber: 186,
    verseText: 'وَإِذَا سَأَلَكَ عِبَادِي عَنِّي فَإِنِّي قَرِيبٌ ۖ أُجِيبُ دَعْوَةَ الدَّاعِ إِذَا دَعَانِ',
    reflection: 'قرب الله منك لا يحتاج واسطة ولا موعداً؛ ادعه الآن.',
  },
  {
    id: 'tp-sk-5',
    category: 'sakinah',
    surahNumber: 93,
    surahName: 'الضحى',
    ayahNumber: 3,
    verseText: 'مَا وَدَّعَكَ رَبُّكَ وَمَا قَلَىٰ ۝ وَلَلْآخِرَةُ خَيْرٌ لَّكَ مِنَ الْأُولَىٰ',
    reflection: 'ربك لم يتركك ولن يضيعك، والقادم بفضله خير وأبقى.',
  },
  {
    id: 'tp-sk-6',
    category: 'sakinah',
    surahNumber: 26,
    surahName: 'الشعراء',
    ayahNumber: 62,
    verseText: 'قَالَ كَلَّا ۖ إِنَّ مَعِيَ رَبِّي سَيَهْدِينِ',
    reflection: 'اليقين بربك يشق لك طريقاً حين تُغلق كل الأسباب.',
  },

  // الرزق والتوكل
  {
    id: 'tp-rz-1',
    category: 'rizq_tawakkul',
    surahNumber: 65,
    surahName: 'الطلاق',
    ayahNumber: 2,
    verseText: 'وَمَن يَتَّقِ اللَّهَ يَجْعَل لَّهُ مَخْرَجاً ۝ وَيَرْزُقْهُ مِنْ حَيْثُ لَا يَحْتَسِبُ',
    reflection: 'التقوى مفتاح المخرج من كل ضيق والرزق من حيث لا تتوقع.',
  },
  {
    id: 'tp-rz-2',
    category: 'rizq_tawakkul',
    surahNumber: 65,
    surahName: 'الطلاق',
    ayahNumber: 3,
    verseText: 'وَمَن يَتَوَكَّلْ عَلَى اللَّهِ فَهُوَ حَسْبُهُ ۚ إِنَّ اللَّهَ بَالِغُ أَمْرِهِ',
    reflection: 'من اعتمد على الله بصدق كفاه الله كل ما أهمّه.',
  },
  {
    id: 'tp-rz-3',
    category: 'rizq_tawakkul',
    surahNumber: 51,
    surahName: 'الذاريات',
    ayahNumber: 22,
    verseText: 'وَفِي السَّمَاءِ رِزْقُكُمْ وَمَا تُوعَدُونَ',
    reflection: 'رزقك مكتوب ومضمون عند الرزاق ذي القوة المتين.',
  },
  {
    id: 'tp-rz-4',
    category: 'rizq_tawakkul',
    surahNumber: 11,
    surahName: 'هود',
    ayahNumber: 6,
    verseText: 'وَمَا مِن دَابَّةٍ فِي الْأَرْضِ إِلَّا عَلَى اللَّهِ رِزْقُهَا',
    reflection: 'اسعَ بالأسباب بقلب مطمئن؛ فالرزق بيد الله لا بيد البشر.',
  },
  {
    id: 'tp-rz-5',
    category: 'rizq_tawakkul',
    surahNumber: 71,
    surahName: 'نوح',
    ayahNumber: 10,
    verseText: 'فَقُلْتُ اسْتَغْفِرُوا رَبَّكُمْ إِنَّهُ كَانَ غَفَّاراً ۝ يُرْسِلِ السَّمَاءَ عَلَيْكُم مِّدْرَاراً',
    reflection: 'الاستغفار الصادق باب عظيم للبركة والذرية والرزق الحلال.',
  },
  {
    id: 'tp-rz-6',
    category: 'rizq_tawakkul',
    surahNumber: 3,
    surahName: 'آل عمران',
    ayahNumber: 173,
    verseText: 'حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ',
    reflection: 'كلمة التفويض العظمى التي ينقلب بها الخوف أمناً وفضلاً.',
  },

  // الصبر والفرج
  {
    id: 'tp-sb-1',
    category: 'sabr_faraj',
    surahNumber: 94,
    surahName: 'الشرح',
    ayahNumber: 5,
    verseText: 'فَإِنَّ مَعَ الْعُسْرِ يُسْراً ۝ إِنَّ مَعَ الْعُسْرِ يُسْراً',
    reflection: 'لن يغلب عسرٌ يسرين؛ الفرج ملازم للشدة لا يتأخر عنها.',
  },
  {
    id: 'tp-sb-2',
    category: 'sabr_faraj',
    surahNumber: 2,
    surahName: 'البقرة',
    ayahNumber: 155,
    verseText: 'وَبَشِّرِ الصَّابِرِينَ ۝ الَّذِينَ إِذَا أَصَابَتْهُم مُّصِيبَةٌ قَالُوا إِنَّا لِلَّهِ وَإِنَّا إِلَيْهِ رَاجِعُونَ',
    reflection: 'الاسترجاع عند المصيبة يورث صلوات من الله ورحمة وهداية.',
  },
  {
    id: 'tp-sb-3',
    category: 'sabr_faraj',
    surahNumber: 39,
    surahName: 'الزمر',
    ayahNumber: 10,
    verseText: 'إِنَّمَا يُوَفَّى الصَّابِرُونَ أَجْرَهُم بِغَيْرِ حِسَابٍ',
    reflection: 'كل الأعمال تُوزن إلا الصبر فيُصبّ أجره صبّاً بغير حساب.',
  },
  {
    id: 'tp-sb-4',
    category: 'sabr_faraj',
    surahNumber: 2,
    surahName: 'البقرة',
    ayahNumber: 216,
    verseText: 'وَعَسَىٰ أَن تَكْرَهُوا شَيْئاً وَهُوَ خَيْرٌ لَّكُمْ ۖ وَاللَّهُ يَعْلَمُ وَأَنتُمْ لَا تَعْلَمُونَ',
    reflection: 'كم من أمر كرهته وكان فيه حفظك وخيرك الذي لم تدركه بعد.',
  },
  {
    id: 'tp-sb-5',
    category: 'sabr_faraj',
    surahNumber: 12,
    surahName: 'يوسف',
    ayahNumber: 86,
    verseText: 'إِنَّمَا أَشْكُو بَثِّي وَحُزْنِي إِلَى اللَّهِ',
    reflection: 'ارفع شكواك لمن يملك تبديل حالك في طرفة عين.',
  },
  {
    id: 'tp-sb-6',
    category: 'sabr_faraj',
    surahNumber: 21,
    surahName: 'الأنبياء',
    ayahNumber: 87,
    verseText: 'لَّا إِلَٰهَ إِلَّا أَنتَ سُبْحَانَكَ إِنِّي كُنتُ مِنَ الظَّالِمِينَ',
    reflection: 'دعوة ذي النون: ما دعا بها مكروب إلا فرّج الله كربه.',
  },

  // بر الوالدين والأسرة
  {
    id: 'tp-fm-1',
    category: 'family_birr',
    surahNumber: 17,
    surahName: 'الإسراء',
    ayahNumber: 23,
    verseText: 'وَقَضَىٰ رَبُّكَ أَلَّا تَعْبُدُوا إِلَّا إِيَّاهُ وَبِالْوَالِدَيْنِ إِحْسَاناً',
    reflection: 'قرن الله برّ الوالدين بتوحيده، وأدنى أذى ولو «أفّ» منهي عنه.',
  },
  {
    id: 'tp-fm-2',
    category: 'family_birr',
    surahNumber: 17,
    surahName: 'الإسراء',
    ayahNumber: 24,
    verseText: 'وَقُل رَّبِّ ارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيراً',
    reflection: 'أوفى ما تقدمه لوالديك حيين أو راحلين هو الدعاء الصادق لهما.',
  },
  {
    id: 'tp-fm-3',
    category: 'family_birr',
    surahNumber: 30,
    surahName: 'الروم',
    ayahNumber: 21,
    verseText: 'وَجَعَلَ بَيْنَكُم مَّوَدَّةً وَرَحْمَةً ۚ إِنَّ فِي ذَٰلِكَ لَآيَاتٍ لِّقَوْمٍ يَتَفَكَّرُونَ',
    reflection: 'البيت المسلم يقوم على السكن والمودة والرحمة المتبادلة.',
  },
  {
    id: 'tp-fm-4',
    category: 'family_birr',
    surahNumber: 25,
    surahName: 'الفرقان',
    ayahNumber: 74,
    verseText: 'رَبَّنَا هَبْ لَنَا مِنْ أَزْوَاجِنَا وَذُرِّيَّاتِنَا قُرَّةَ أَعْيُنٍ وَاجْعَلْنَا لِلْمُتَّقِينَ إِمَاماً',
    reflection: 'دعاء صلاح البيت والذرية لتقرّ بهم العين في الدنيا والآخرة.',
  },
  {
    id: 'tp-fm-5',
    category: 'family_birr',
    surahNumber: 31,
    surahName: 'لقمان',
    ayahNumber: 14,
    verseText: 'أَنِ اشْكُرْ لِي وَلِوَالِدَيْكَ إِلَيَّ الْمَصِيرُ',
    reflection: 'لا يكتمل شكر العبد لربه دون شكر والديه والإحسان إليهما.',
  },
  {
    id: 'tp-fm-6',
    category: 'family_birr',
    surahNumber: 46,
    surahName: 'الأحقاف',
    ayahNumber: 15,
    verseText: 'رَبِّ أَوْزِعْنِي أَنْ أَشْكُرَ نِعْمَتَكَ الَّتِي أَنْعَمْتَ عَلَيَّ وَعَلَىٰ وَالِدَيَّ',
    reflection: 'دعاء النضج والشكر وصلاح الذرية والإنابة إلى الله.',
  },

  // جوامع ربنا
  {
    id: 'tp-rb-1',
    category: 'rabbana_duas',
    surahNumber: 2,
    surahName: 'البقرة',
    ayahNumber: 201,
    verseText: 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ',
    reflection: 'أكثر دعاء كان يدعو به النبي ﷺ لجمعه خيري الدنيا والآخرة.',
  },
  {
    id: 'tp-rb-2',
    category: 'rabbana_duas',
    surahNumber: 3,
    surahName: 'آل عمران',
    ayahNumber: 8,
    verseText: 'رَبَّنَا لَا تُزِغْ قُلُوبَنَا بَعْدَ إِذْ هَدَيْتَنَا وَهَبْ لَنَا مِن لَّدُنكَ رَحْمَةً',
    reflection: 'الراسخون في العلم يسألون الله دوماً الثبات على الهداية.',
  },
  {
    id: 'tp-rb-3',
    category: 'rabbana_duas',
    surahNumber: 14,
    surahName: 'إبراهيم',
    ayahNumber: 40,
    verseText: 'رَبِّ اجْعَلْنِي مُقِيمَ الصَّلَاةِ وَمِن ذُرِّيَّتِي ۚ رَبَّنَا وَتَقَبَّلْ دُعَاءِ',
    reflection: 'دعاء الخليل إبراهيم لتثبيت الصلاة في النفس والأهل.',
  },
  {
    id: 'tp-rb-4',
    category: 'rabbana_duas',
    surahNumber: 2,
    surahName: 'البقرة',
    ayahNumber: 286,
    verseText: 'رَبَّنَا لَا تُؤَاخِذْنَا إِن نَّسِينَا أَوْ أَخْطَأْنَا ۚ وَاعْفُ عَنَّا وَاغْفِرْ لَنَا وَارْحَمْنَا',
    reflection: 'قال الله تعالى جواباً على هذا الدعاء: «قد فعلت».',
  },
  {
    id: 'tp-rb-5',
    category: 'rabbana_duas',
    surahNumber: 7,
    surahName: 'الأعراف',
    ayahNumber: 23,
    verseText: 'رَبَّنَا ظَلَمْنَا أَنفُسَنَا وَإِن لَّمْ تَغْفِرْ لَنَا وَتَرْحَمْنَا لَنَكُونَنَّ مِنَ الْخَاسِرِينَ',
    reflection: 'كلمات التوبة الأولى التي تاب الله بها على أبينا آدم.',
  },
  {
    id: 'tp-rb-6',
    category: 'rabbana_duas',
    surahNumber: 20,
    surahName: 'طه',
    ayahNumber: 25,
    verseText: 'رَبِّ اشْرَحْ لِي صَدْرِي ۝ وَيَسِّرْ لِي أَمْرِي',
    reflection: 'دعاء التيسير وانشراح الصدر قبل كل مهمة وموقف مهم.',
  },

  // التوبة والرحمة
  {
    id: 'tp-tw-1',
    category: 'tawbah_rahma',
    surahNumber: 39,
    surahName: 'الزمر',
    ayahNumber: 53,
    verseText: 'قُلْ يَا عِبَادِيَ الَّذِينَ أَسْرَفُوا عَلَىٰ أَنفُسِهِمْ لَا تَقْنَطُوا مِن رَّحْمَةِ اللَّهِ ۚ إِنَّ اللَّهَ يَغْفِرُ الذُّنُوبَ جَمِيعاً',
    reflection: 'أرجى آية في كتاب الله؛ باب التوبة مفتوح مهما عظم الذنب.',
  },
  {
    id: 'tp-tw-2',
    category: 'tawbah_rahma',
    surahNumber: 25,
    surahName: 'الفرقان',
    ayahNumber: 70,
    verseText: 'إِلَّا مَن تَابَ وَآمَنَ وَعَمِلَ عَمَلاً صَالِحاً فَأُولَٰئِكَ يُبَدِّلُ اللَّهُ سَيِّئَاتِهِمْ حَسَنَاتٍ',
    reflection: 'كرم الله لا يمحو السيئة فحسب، بل يبدّلها حسنة للتائب الصادق.',
  },
  {
    id: 'tp-tw-3',
    category: 'tawbah_rahma',
    surahNumber: 4,
    surahName: 'النساء',
    ayahNumber: 110,
    verseText: 'وَمَن يَعْمَلْ سُوءاً أَوْ يَظْلِمْ نَفْسَهُ ثُمَّ يَسْتَغْفِرِ اللَّهَ يَجِدِ اللَّهَ غَفُوراً رَّحِيماً',
    reflection: 'بمجرد صدق الاستغفار تجد الله غفوراً رحيماً بانتظارك.',
  },
  {
    id: 'tp-tw-4',
    category: 'tawbah_rahma',
    surahNumber: 7,
    surahName: 'الأعراف',
    ayahNumber: 156,
    verseText: 'وَرَحْمَتِي وَسِعَتْ كُلَّ شَيْءٍ',
    reflection: 'رحمة الله أوسع من ذنوبك وهمومك وخوفك.',
  },
  {
    id: 'tp-tw-5',
    category: 'tawbah_rahma',
    surahNumber: 11,
    surahName: 'هود',
    ayahNumber: 114,
    verseText: 'إِنَّ الْحَسَنَاتِ يُذْهِبْنَ السَّيِّئَاتِ',
    reflection: 'أتبِع الزلّة فوراً بصلاة أو ذكر أو صدقة تمحُ أثرها.',
  },
  {
    id: 'tp-tw-6',
    category: 'tawbah_rahma',
    surahNumber: 2,
    surahName: 'البقرة',
    ayahNumber: 222,
    verseText: 'إِنَّ اللَّهَ يُحِبُّ التَّوَّابِينَ وَيُحِبُّ الْمُتَطَهِّرِينَ',
    reflection: 'التائب المتكرر الرجوع إلى الله محبوبٌ عند الله.',
  },

  // الجنة والآخرة
  {
    id: 'tp-jn-1',
    category: 'jannah_akhira',
    surahNumber: 32,
    surahName: 'السجدة',
    ayahNumber: 17,
    verseText: 'فَلَا تَعْلَمُ نَفْسٌ مَّا أُخْفِيَ لَهُم مِّن قُرَّةِ أَعْيُنٍ جَزَاءً بِمَا كَانُوا يَعْمَلُونَ',
    reflection: 'ما أخفاه الله لأهل الخلوة والقيام يفوق كل خيال.',
  },
  {
    id: 'tp-jn-2',
    category: 'jannah_akhira',
    surahNumber: 18,
    surahName: 'الكهف',
    ayahNumber: 107,
    verseText: 'إِنَّ الَّذِينَ آمَنُوا وَعَمِلُوا الصَّالِحَاتِ كَانَتْ لَهُمْ جَنَّاتُ الْفِرْدَوْسِ نُزُلاً',
    reflection: 'سلِ الله الفردوس الأعلى فإنها أوسط الجنة وأعلاها.',
  },
  {
    id: 'tp-jn-3',
    category: 'jannah_akhira',
    surahNumber: 41,
    surahName: 'فصلت',
    ayahNumber: 30,
    verseText: 'إِنَّ الَّذِينَ قَالُوا رَبُّنَا اللَّهُ ثُمَّ اسْتَقَامُوا تَتَنَزَّلُ عَلَيْهِمُ الْمَلَائِكَةُ أَلَّا تَخَافُوا وَلَا تَحْزَنُوا',
    reflection: 'الاستقامة تثمر طمأنينة في الدنيا وبشارة الملائكة عند اللقاء.',
  },
  {
    id: 'tp-jn-4',
    category: 'jannah_akhira',
    surahNumber: 89,
    surahName: 'الفجر',
    ayahNumber: 27,
    verseText: 'يَا أَيَّتُهَا النَّفْسُ الْمُطْمَئِنَّةُ ۝ ارْجِعِي إِلَىٰ رَبِّكِ رَاضِيَةً مَّرْضِيَّةً',
    reflection: 'أعظم ختام لحياة المؤمن أن يلقى ربه راضياً مرضياً.',
  },
  {
    id: 'tp-jn-5',
    category: 'jannah_akhira',
    surahNumber: 39,
    surahName: 'الزمر',
    ayahNumber: 73,
    verseText: 'سَلَامٌ عَلَيْكُمْ طِبْتُمْ فَادْخُلُوهَا خَالِدِينَ',
    reflection: 'لحظة فتح أبواب الجنة تنسي العبد كل تعب ومجاهدة في الدنيا.',
  },
  {
    id: 'tp-jn-6',
    category: 'jannah_akhira',
    surahNumber: 10,
    surahName: 'يونس',
    ayahNumber: 26,
    verseText: 'لِّلَّذِينَ أَحْسَنُوا الْحُسْنَىٰ وَزِيَادَةٌ',
    reflection: 'الحسنى هي الجنة، والزيادة هي النظر إلى وجه الله الكريم.',
  },

  // التحصين والحفظ
  {
    id: 'tp-pr-1',
    category: 'protection',
    surahNumber: 2,
    surahName: 'البقرة',
    ayahNumber: 255,
    verseText: 'اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ',
    reflection: 'أعظم آية في كتاب الله، وحرزٌ حافظٌ لمن قرأها بعد الصلاة وقبل النوم.',
  },
  {
    id: 'tp-pr-2',
    category: 'protection',
    surahNumber: 2,
    surahName: 'البقرة',
    ayahNumber: 285,
    verseText: 'آمَنَ الرَّسُولُ بِمَا أُنزِلَ إِلَيْهِ مِن رَّبِّهِ وَالْمُؤْمِنُونَ',
    reflection: 'من قرأ الآيتين من آخر سورة البقرة في ليلة كفتاه.',
  },
  {
    id: 'tp-pr-3',
    category: 'protection',
    surahNumber: 12,
    surahName: 'يوسف',
    ayahNumber: 64,
    verseText: 'فَاللَّهُ خَيْرٌ حَافِظاً ۖ وَهُوَ أَرْحَمُ الرَّاحِمِينَ',
    reflection: 'استودع الله نفسك وأهلك ودينك فهو خير حافظ.',
  },
  {
    id: 'tp-pr-4',
    category: 'protection',
    surahNumber: 9,
    surahName: 'التوبة',
    ayahNumber: 129,
    verseText: 'حَسْبِيَ اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ ۖ عَلَيْهِ تَوَكَّلْتُ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ',
    reflection: 'من قالها حين يصبح وحين يمسي سبعاً كفاه الله ما أهمّه.',
  },
  {
    id: 'tp-pr-5',
    category: 'protection',
    surahNumber: 113,
    surahName: 'الفلق',
    ayahNumber: 1,
    verseText: 'قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ ۝ مِن شَرِّ مَا خَلَقَ',
    reflection: 'ما تعوّذ متعوّذ بمثل المعوذتين للحفظ من كل شر وحسد.',
  },
  {
    id: 'tp-pr-6',
    category: 'protection',
    surahNumber: 114,
    surahName: 'الناس',
    ayahNumber: 1,
    verseText: 'قُلْ أَعُوذُ بِرَبِّ النَّاسِ ۝ مَلِكِ النَّاسِ ۝ إِلَٰهِ النَّاسِ',
    reflection: 'الاحتماء برب الناس وملكهم وإلههم من وساوس الجن والإنس.',
  },
];

// ==================== 4. EXPANDED GHARIB AL-QURAN (+76 -> 124 TOTAL) ====================

export const EXTRA_GHARIB_QURAN_WORDS: GharibWordItem[] = [
  // البقرة وآل عمران والنساء
  { id: 'gh-49', word: 'بغياً', meaning: 'حسداً وظلماً وعدواناً.', surahRef: 'البقرة: ٩٠' },
  { id: 'gh-50', word: 'صبغة الله', meaning: 'فطرة الله ودينه الحنيف الذي فطر الناس عليه.', surahRef: 'البقرة: ١٣٨' },
  { id: 'gh-51', word: 'لا رفث ولا فسوق', meaning: 'لا جماع ولا كلام فاحش ولا معاصي في الإحرام.', surahRef: 'البقرة: ١٩٧' },
  { id: 'gh-52', word: 'لا تأخذه سنة', meaning: 'لا يصيبه نعاس ولا بداية نوم.', surahRef: 'البقرة: ٢٥٥' },
  { id: 'gh-53', word: 'لا يؤوده حفظهما', meaning: 'لا يثقله ولا يشق عليه حفظ السماوات والأرض.', surahRef: 'البقرة: ٢٥٥' },
  { id: 'gh-54', word: 'إصراً', meaning: 'تكليفاً شاقاً وعبئاً ثقيلاً.', surahRef: 'البقرة: ٢٨٦' },
  { id: 'gh-55', word: 'قناطير مقنطرة', meaning: 'أموالاً كثيرة مكدّسة بعضها فوق بعض.', surahRef: 'آل عمران: ١٤' },
  { id: 'gh-56', word: 'شفا حفرة', meaning: 'حافة حفرة النار وطرفها.', surahRef: 'آل عمران: ١٠٣' },
  { id: 'gh-57', word: 'حوباً كبيراً', meaning: 'إثماً عظيماً وذنباً بالغاً.', surahRef: 'النساء: ٢' },
  { id: 'gh-58', word: 'فتيلاً', meaning: 'الخيط الدقيق في شق نواة التمر (أي شيئاً يسيراً جداً).', surahRef: 'النساء: ٤٩' },
  { id: 'gh-59', word: 'نقيراً', meaning: 'النقرة الصغيرة في ظهر النواة (أي أقل القليل).', surahRef: 'النساء: ٥٣' },
  { id: 'gh-60', word: 'الدرك الأسفل', meaning: 'أسفل طبقات النار وأشدها عذاباً.', surahRef: 'النساء: ١٤٥' },
  // يوسف ومريم وطه والأنبياء
  { id: 'gh-61', word: 'غيابت الجب', meaning: 'قاع البئر المظلم الذي يغيب فيه من أُلقي به.', surahRef: 'يوسف: ١٠' },
  { id: 'gh-62', word: 'بثمن بخس', meaning: 'ثمن قليل ناقص لا يساوي قيمته.', surahRef: 'يوسف: ٢٠' },
  { id: 'gh-63', word: 'مثواه', meaning: 'مقامه ومنزله الذي يُكرم فيه.', surahRef: 'يوسف: ٢١' },
  { id: 'gh-64', word: 'دأباً', meaning: 'متتابعات على عادتكم وجدّكم في الزراعة.', surahRef: 'يوسف: ٤٧' },
  { id: 'gh-65', word: 'بثي وحزني', meaning: 'أشدّ همّي وغمّي الذي لا أستطيع كتمانه.', surahRef: 'يوسف: ٨٦' },
  { id: 'gh-66', word: 'لا تثريب عليكم', meaning: 'لا لوم ولا عتاب ولا تأنيب عليكم اليوم.', surahRef: 'يوسف: ٩٢' },
  { id: 'gh-67', word: 'واشتعل الرأس شيباً', meaning: 'انتشر الشيب في شعر الرأس كما ينتشر الشرر.', surahRef: 'مريم: ٤' },
  { id: 'gh-68', word: 'عتيّاً', meaning: 'بلغتُ من الكبر واليبوسة أقصاه.', surahRef: 'مريم: ٨' },
  { id: 'gh-69', word: 'سريّاً', meaning: 'جدول ماء صغير جارٍ تحتك.', surahRef: 'مريم: ٢٤' },
  { id: 'gh-70', word: 'نسياً منسياً', meaning: 'شيئاً حقيراً يُنسى ولا يُذكر.', surahRef: 'مريم: ٢٣' },
  { id: 'gh-71', word: 'غيّاً', meaning: 'وادياً في جهنم أو خسراناً وهلاكاً شديداً.', surahRef: 'مريم: ٥٩' },
  { id: 'gh-72', word: 'ركْزاً', meaning: 'صوتاً خفيّاً أو همساً.', surahRef: 'مريم: ٩٨' },
  { id: 'gh-73', word: 'مآرب أخرى', meaning: 'حاجات ومنافع أخرى أنتفع بها.', surahRef: 'طه: ١٨' },
  { id: 'gh-74', word: 'ضنكاً', meaning: 'معيشة ضيقة مليئة بالهم والقلق وإن كثُر المال.', surahRef: 'طه: ١٢٤' },
  { id: 'gh-75', word: 'رتقاً ففتقناهما', meaning: 'كانت السماوات والأرض ملتصقتين ففصلناهما.', surahRef: 'الأنبياء: ٣٠' },
  // السجدة ويس وق والرحمن والواقعة
  { id: 'gh-76', word: 'تتجافى جنوبهم', meaning: 'تبتعد وترتفع جنوبهم عن الفُرُش لقيام الليل.', surahRef: 'السجدة: ١٦' },
  { id: 'gh-77', word: 'مما في صدورهم من غل', meaning: 'حقد وضغينة وحسد يُنزع من قلوب أهل الجنة.', surahRef: 'الحجر: ٤٧' },
  { id: 'gh-78', word: 'حبل الوريد', meaning: 'العرق الكبير في العنق (كناية عن كمال علم الله وقربه).', surahRef: 'ق: ١٦' },
  { id: 'gh-79', word: 'سكرة الموت', meaning: 'شدّته وغشيته التي تذهب بوعي الإنسان.', surahRef: 'ق: ١٩' },
  { id: 'gh-80', word: 'فبصرك اليوم حديد', meaning: 'قوي نافذ يرى الحقائق التي كان يغفل عنها.', surahRef: 'ق: ٢٢' },
  { id: 'gh-81', word: 'الأنام', meaning: 'جميع الخلق من الإنس والجن وسائر الأحياء.', surahRef: 'الرحمن: ١٠' },
  { id: 'gh-82', word: 'ذو العصف والريحان', meaning: 'التبن والورق اليابس، والنبات ذو الرائحة الطيبة.', surahRef: 'الرحمن: ١٢' },
  { id: 'gh-83', word: 'مرج البحرين', meaning: 'أرسل البحر العذب والمالح متجاورين لا يختلطان.', surahRef: 'الرحمن: ١٩' },
  { id: 'gh-84', word: 'الجوار المنشآت', meaning: 'السفن العظيمة المرفوعة الأشرعة كالأعلام.', surahRef: 'الرحمن: ٢٤' },
  { id: 'gh-85', word: 'ذواتا أفنان', meaning: 'ذواتا أغصان نضرة مثمرة وألوان من النعيم.', surahRef: 'الرحمن: ٤٨' },
  { id: 'gh-86', word: 'مدهامتان', meaning: 'شديدتا الخضرة حتى تميل خضرتهما للسواد من شدة الريّ.', surahRef: 'الرحمن: ٦٤' },
  { id: 'gh-87', word: 'هباءً منبثّاً', meaning: 'غباراً متطايراً منتشراً في الهواء.', surahRef: 'الواقعة: ٦' },
  { id: 'gh-88', word: 'السرر الموضونة', meaning: 'الأسِرّة المنسوجة بالذهب واللؤلؤ بإحكام.', surahRef: 'الواقعة: ١٥' },
  { id: 'gh-89', word: 'لا يُصدّعون عنها ولا يُنزفون', meaning: 'لا تصيبهم خمر الجنة بصداع ولا ذهاب عقل.', surahRef: 'الواقعة: ١٩' },
  { id: 'gh-90', word: 'سدر مخضود', meaning: 'شجر نبق مقطوع الشوك مثقل بالثمر.', surahRef: 'الواقعة: ٢٨' },
  { id: 'gh-91', word: 'طلح منضود', meaning: 'شجر موز متراكم الثمر بعضه فوق بعض.', surahRef: 'الواقعة: ٢٩' },
  { id: 'gh-92', word: 'سموم وحميم', meaning: 'ريح شديدة الحرارة تنفذ في المسام، وماء بالغ الغليان.', surahRef: 'الواقعة: ٤٢' },
  { id: 'gh-93', word: 'شرب الهيم', meaning: 'شرب الإبل العطشى التي لا تروى لمرض أصابها.', surahRef: 'الواقعة: ٥٥' },
  // جزء تبارك وجزء عمّ الكامل
  { id: 'gh-94', word: 'الأوابين', meaning: 'كثيري الرجوع والتوبة إلى الله تعالى.', surahRef: 'الإسراء: ٢٥' },
  { id: 'gh-95', word: 'المعصرات', meaning: 'السحب المملوءة بالماء التي أوشكت أن تمطر.', surahRef: 'النبأ: ١٤' },
  { id: 'gh-96', word: 'ثجاجاً', meaning: 'ماءً غزيراً منصباً بكثرة وتتابع.', surahRef: 'النبأ: ١٤' },
  { id: 'gh-97', word: 'جنات ألفافاً', meaning: 'بساتين ملتفة الأشجار كثيفة الظلال.', surahRef: 'النبأ: ١٦' },
  { id: 'gh-98', word: 'غساقاً', meaning: 'صديداً بارداً منتناً يسيل من أهل النار.', surahRef: 'النبأ: ٢٥' },
  { id: 'gh-99', word: 'دهاقاً', meaning: 'كأساً مملوءة صافية متتابعة في الجنة.', surahRef: 'النبأ: ٣٤' },
  { id: 'gh-100', word: 'بالساهرة', meaning: 'وجه الأرض الفسيح الذي يُبعث الناس عليه.', surahRef: 'النازعات: ١٤' },
  { id: 'gh-101', word: 'أغطش ليلها', meaning: 'أظلم ليل السماء وأرخى ستوره.', surahRef: 'النازعات: ٢٩' },
  { id: 'gh-102', word: 'أخرج ضحاها', meaning: 'أبرز نور شمسها ونهارها.', surahRef: 'النازعات: ٢٩' },
  { id: 'gh-103', word: 'دحاها', meaning: 'بسط الأرض ومهّدها للسكن وأخرج ماءها ومرعاها.', surahRef: 'النازعات: ٣٠' },
  { id: 'gh-104', word: 'الطامة الكبرى', meaning: 'النفخة الثانية والقيامة التي تعظم وتغلب كل هول.', surahRef: 'النازعات: ٣٤' },
  { id: 'gh-105', word: 'فأنت عنه تلهّى', meaning: 'تتشاغل وتعرض عنه مع رغبته في الهداية.', surahRef: 'عبس: ١٠' },
  { id: 'gh-106', word: 'أبّاً', meaning: 'النبات والعشب الذي ترعاه الدواب والأنعام.', surahRef: 'عبس: ٣١' },
  { id: 'gh-107', word: 'الصاخة', meaning: 'صيحة القيامة التي تصمّ الآذان لشدتها.', surahRef: 'عبس: ٣٣' },
  { id: 'gh-108', word: 'مسفرة', meaning: 'وجوه مضيئة مشرقة بالبشر والسرور.', surahRef: 'عبس: ٣٨' },
  { id: 'gh-109', word: 'غبرة وترهقها قترة', meaning: 'غبار وسواد وكآبة تغشى وجوه الكافرين.', surahRef: 'عبس: ٤٠' },
  { id: 'gh-110', word: 'العشار عطّلت', meaning: 'النوق الحوامل النفيسة تُركت بلا راعٍ لهول الساعة.', surahRef: 'التكوير: ٤' },
  { id: 'gh-111', word: 'والليل إذا عسعس', meaning: 'أقبل بظلامه أو أدبر وانصرف عند الفجر.', surahRef: 'التكوير: ١٧' },
  { id: 'gh-112', word: 'ران على قلوبهم', meaning: 'غطّى الذنب قلوبهم وصدئها حتى حجبت عن الحق.', surahRef: 'المطففين: ١٤' },
  { id: 'gh-113', word: 'تسنيم', meaning: 'أشرف عين شراب في الجنة تنزل من علوٍّ للمقربين.', surahRef: 'المطففين: ٢٧' },
  { id: 'gh-114', word: 'كادح إلى ربك', meaning: 'ساعٍ وعاملٌ بجهد حتى تلقى ربك بعملك.', surahRef: 'الانشقاق: ٦' },
  { id: 'gh-115', word: 'الأخدود', meaning: 'الشق العظيم في الأرض الذي أُشعلت فيه النار.', surahRef: 'البروج: ٤' },
  { id: 'gh-116', word: 'الطارق', meaning: 'النجم المضيء الثاقب الذي يظهر ليلاً.', surahRef: 'الطارق: ١' },
  { id: 'gh-117', word: 'غثاءً أحوى', meaning: 'نباتاً يابساً هشيماً مائلاً إلى السواد بعد خضرته.', surahRef: 'الأعلى: ٥' },
  { id: 'gh-118', word: 'الضريع', meaning: 'نبات شوكي مرّ خبيث لا يُسمن ولا يغني من جوع.', surahRef: 'الغاشية: ٦' },
  { id: 'gh-119', word: 'نمارق مصفوفة', meaning: 'وسائد مريحة مصفوفة للاتكاء في الجنة.', surahRef: 'الغاشية: ١٥' },
  { id: 'gh-120', word: 'زرابي مبثوثة', meaning: 'بُسط فاخرة مبسوطة في مجالس أهل الجنة.', surahRef: 'الغاشية: ١٦' },
  { id: 'gh-121', word: 'في كبد', meaning: 'في مشقة ومعاناة ومكابدة لأحوال الدنيا.', surahRef: 'البلد: ٤' },
  { id: 'gh-122', word: 'ذا متربة', meaning: 'فقيراً شديد الحاجة لصق بالتراب من فقره.', surahRef: 'البلد: ١٦' },
  { id: 'gh-123', word: 'كالعهن المنفوش', meaning: 'كالصوف المصبوغ المتطاير الخفيف عند النفش.', surahRef: 'القارعة: ٥' },
  { id: 'gh-124', word: 'الحطمة', meaning: 'النار التي تحطم وتكسر كل ما يُلقى فيها.', surahRef: 'الهمزة: ٤' },
];
