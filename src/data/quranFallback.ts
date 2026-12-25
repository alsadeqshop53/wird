import type {
  IstighfarFormula,
  QuranPassage,
  QuranPassageKey,
  ReciterId,
  ReciterOption,
} from '../types/wird';

export const SHEIKH_OPENING_DUA =
  'أسأل الله أن يفرحك ويذلل لك الصعاب وييسر أمرك يا رب';

export const AQEEDAH_ANCHOR =
  'النافع هو الله سبحانه وتعالى، والحافظ هو الله سبحانه وتعالى';

export const TAHLIL_DHIKR =
  'لا إله إلا الله وحده لا شريك له، له الملك وله الحمد، يحيي ويميت وهو على كل شيء قدير';

export const TAHLIL_COMPLETION_MESSAGE =
  'تم الوِرد بحمد الله — إن شاء الله لن يضرك شيء';

export const ISTIGHFAR_REMINDER_CAPTION =
  'الزم الاستغفار على طول — كثرة الاستغفار مفتاح التيسير';

export const BASMALAH_UTHMANI = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ';

export const RECITER_OPTIONS: ReciterOption[] = [
  {
    id: 'ar.husary',
    name: 'الشيخ محمود خليل الحصري',
    note: 'الأوضح للترديد وإتقان المخارج',
  },
  {
    id: 'ar.minshawi',
    name: 'الشيخ محمد صديق المنشاوي',
    note: 'تلاوة خاشعة وهادئة',
  },
  {
    id: 'ar.alafasy',
    name: 'الشيخ مشاري راشد العفاسي',
    note: 'نبرة ندية واضحة',
  },
  {
    id: 'ar.abdulbasit',
    name: 'الشيخ عبد الباسط عبد الصمد (مرتل)',
    note: 'صوت عذب راسخ للتثبيت والخشوع',
  },
  {
    id: 'ea.yasser',
    name: 'الشيخ ياسر الدوسري',
    note: 'تلاوة مؤثرة بتحبير الحرم المكي',
  },
  {
    id: 'ea.qatami',
    name: 'الشيخ ناصر القطامي',
    note: 'أداء هادئ مريح للقلب والتدبّر',
  },
];

const EVERYAYAH_FOLDER_BY_RECITER: Partial<Record<ReciterId, string>> = {
  'ar.abdulbasit': 'Abdul_Basit_Murattal_192kbps',
  'ea.yasser': 'Yasser_Ad-Dussary_128kbps',
  'ea.qatami': 'Nasser_Alqatami_128kbps',
};

export function isEveryAyahReciter(reciter: ReciterId): boolean {
  return Boolean(EVERYAYAH_FOLDER_BY_RECITER[reciter]);
}

export const ISTIGHFAR_FORMULAS: IstighfarFormula[] = [
  {
    id: 'kabir',
    label: 'الصيغة الجامعة',
    text: 'أستغفر الله العظيم وأتوب إليه',
    group: 'istighfar',
  },
  {
    id: 'short',
    label: 'الصيغة المختصرة',
    text: 'أستغفر الله',
    group: 'istighfar',
  },
  {
    id: 'nabawi',
    label: 'الدعاء النبوي',
    text: 'رب اغفر لي وتب عليّ إنك أنت التواب الرحيم',
    group: 'istighfar',
  },
  {
    id: 'salawat',
    label: 'الصلاة على النبي ﷺ',
    text: 'اللهم صلّ وسلّم وبارك على نبينا محمد',
    group: 'tasbih',
  },
  {
    id: 'baqiyat',
    label: 'الباقيات الصالحات',
    text: 'سبحان الله والحمد لله ولا إله إلا الله والله أكبر',
    group: 'tasbih',
  },
  {
    id: 'hawqalah',
    label: 'كنز من كنوز الجنة',
    text: 'لا حول ولا قوة إلا بالله العلي العظيم',
    group: 'tasbih',
  },
  {
    id: 'tasbih_azim',
    label: 'ثقيلتان في الميزان',
    text: 'سبحان الله وبحمده، سبحان الله العظيم',
    group: 'tasbih',
  },
];

export function buildQuranAudioUrl(
  reciter: ReciterId,
  globalAyahNumber: number,
  surahNumber?: number,
  numberInSurah?: number
): string {
  const everyAyahFolder = EVERYAYAH_FOLDER_BY_RECITER[reciter];
  if (
    everyAyahFolder &&
    typeof surahNumber === 'number' &&
    typeof numberInSurah === 'number' &&
    surahNumber >= 1 &&
    numberInSurah >= 1
  ) {
    const sss = String(surahNumber).padStart(3, '0');
    const aaa = String(numberInSurah).padStart(3, '0');
    return `https://everyayah.com/data/${everyAyahFolder}/${sss}${aaa}.mp3`;
  }
  const cdnEdition =
    reciter === 'ar.abdulbasit'
      ? 'ar.abdulbasitmurattal'
      : reciter === 'ea.yasser' || reciter === 'ea.qatami'
        ? 'ar.alafasy'
        : reciter;
  return `https://cdn.islamic.network/quran/audio/128/${cdnEdition}/${globalAyahNumber}.mp3`;
}

export function remapPassageReciter(
  passage: QuranPassage,
  reciter: ReciterId
): QuranPassage {
  return {
    ...passage,
    reciter,
    verses: passage.verses.map((v) => ({
      ...v,
      audioUrl: buildQuranAudioUrl(
        reciter,
        v.globalNumber,
        v.surahNumber,
        v.numberInSurah
      ),
    })),
  };
}

/**
 * Verified authentic Uthmani fallback passages so the Quranic protection module
 * works instantly offline and before/during Al-Quran Cloud API hydration.
 */
export function buildFallbackQuranPassages(
  reciter: ReciterId
): Record<QuranPassageKey, QuranPassage> {
  return {
    ayat_kursi: {
      key: 'ayat_kursi',
      title: 'آية الكرسي',
      subtitle: 'سورة البقرة · الآية ٢٥٥',
      showBasmalah: false,
      doneField: 'ayat_kursi_done',
      reciter,
      verses: [
        {
          surahNumber: 2,
          numberInSurah: 255,
          globalNumber: 262,
          text: 'ٱللَّهُ لَآ إِلَٰهَ إِلَّا هُوَ ٱلْحَىُّ ٱلْقَيُّومُ ۚ لَا تَأْخُذُهُۥ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُۥ مَا فِى ٱلسَّمَٰوَٰتِ وَمَا فِى ٱلْأَرْضِ ۗ مَن ذَا ٱلَّذِى يَشْفَعُ عِندَهُۥٓ إِلَّا بِإِذْنِهِۦ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَىْءٍ مِّنْ عِلْمِهِۦٓ إِلَّا بِمَا شَآءَ ۚ وَسِعَ كُرْسِيُّهُ ٱلسَّمَٰوَٰتِ وَٱلْأَرْضَ ۖ وَلَا يَـُٔودُهُۥ حِفْظُهُمَا ۚ وَهُوَ ٱلْعَلِىُّ ٱلْعَظِيمُ',
          audioUrl: buildQuranAudioUrl(reciter, 262, 2, 255),
        },
      ],
    },
    baqarah_last3: {
      key: 'baqarah_last3',
      title: 'آخر ثلاث آيات من سورة البقرة',
      subtitle: 'سورة البقرة · الآيات ٢٨٤ – ٢٨٦',
      showBasmalah: false,
      doneField: 'baqarah_last3_done',
      reciter,
      verses: [
        {
          surahNumber: 2,
          numberInSurah: 284,
          globalNumber: 291,
          text: 'لِّلَّهِ مَا فِى ٱلسَّمَٰوَٰتِ وَمَا فِى ٱلْأَرْضِ ۗ وَإِن تُبْدُوا۟ مَا فِىٓ أَنفُسِكُمْ أَوْ تُخْفُوهُ يُحَاسِبْكُم بِهِ ٱللَّهُ ۖ فَيَغْفِرُ لِمَن يَشَآءُ وَيُعَذِّبُ مَن يَشَآءُ ۗ وَٱللَّهُ عَلَىٰ كُلِّ شَىْءٍ قَدِيرٌ',
          audioUrl: buildQuranAudioUrl(reciter, 291, 2, 284),
        },
        {
          surahNumber: 2,
          numberInSurah: 285,
          globalNumber: 292,
          text: 'ءَامَنَ ٱلرَّسُولُ بِمَآ أُنزِلَ إِلَيْهِ مِن رَّبِّهِۦ وَٱلْمُؤْمِنُونَ ۚ كُلٌّ ءَامَنَ بِٱللَّهِ وَمَلَٰٓئِكَتِهِۦ وَكُتُبِهِۦ وَرُسُلِهِۦ لَا نُفَرِّقُ بَيْنَ أَحَدٍ مِّن رُّسُلِهِۦ ۚ وَقَالُوا۟ سَمِعْنَا وَأَطَعْنَا ۖ غُفْرَانَكَ رَبَّنَا وَإِلَيْكَ ٱلْمَصِيرُ',
          audioUrl: buildQuranAudioUrl(reciter, 292, 2, 285),
        },
        {
          surahNumber: 2,
          numberInSurah: 286,
          globalNumber: 293,
          text: 'لَا يُكَلِّفُ ٱللَّهُ نَفْسًا إِلَّا وُسْعَهَا ۚ لَهَا مَا كَسَبَتْ وَعَلَيْهَا مَا ٱكْتَسَبَتْ ۗ رَبَّنَا لَا تُؤَاخِذْنَآ إِن نَّسِينَآ أَوْ أَخْطَأْنَا ۚ رَبَّنَا وَلَا تَحْمِلْ عَلَيْنَآ إِصْرًا كَمَا حَمَلْتَهُۥ عَلَى ٱلَّذِينَ مِن قَبْلِنَا ۚ رَبَّنَا وَلَا تُحَمِّلْنَا مَا لَا طَاقَةَ لَنَا بِهِۦ ۖ وَٱعْفُ عَنَّا وَٱغْفِرْ لَنَا وَٱرْحَمْنَآ ۚ أَنتَ مَوْلَىٰنَا فَٱنصُرْنَا عَلَى ٱلْقَوْمِ ٱلْكَٰفِرِينَ',
          audioUrl: buildQuranAudioUrl(reciter, 293, 2, 286),
        },
      ],
    },
    falaq: {
      key: 'falaq',
      title: 'سورة الفلق',
      subtitle: 'سورة الفلق · ٥ آيات',
      showBasmalah: true,
      doneField: 'falaq_done',
      reciter,
      verses: [
        {
          surahNumber: 113,
          numberInSurah: 1,
          globalNumber: 6226,
          text: 'قُلْ أَعُوذُ بِرَبِّ ٱلْفَلَقِ',
          audioUrl: buildQuranAudioUrl(reciter, 6226, 113, 1),
        },
        {
          surahNumber: 113,
          numberInSurah: 2,
          globalNumber: 6227,
          text: 'مِن شَرِّ مَا خَلَقَ',
          audioUrl: buildQuranAudioUrl(reciter, 6227, 113, 2),
        },
        {
          surahNumber: 113,
          numberInSurah: 3,
          globalNumber: 6228,
          text: 'وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ',
          audioUrl: buildQuranAudioUrl(reciter, 6228, 113, 3),
        },
        {
          surahNumber: 113,
          numberInSurah: 4,
          globalNumber: 6229,
          text: 'وَمِن شَرِّ ٱلنَّفَّٰثَٰتِ فِى ٱلْعُقَدِ',
          audioUrl: buildQuranAudioUrl(reciter, 6229, 113, 4),
        },
        {
          surahNumber: 113,
          numberInSurah: 5,
          globalNumber: 6230,
          text: 'وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ',
          audioUrl: buildQuranAudioUrl(reciter, 6230, 113, 5),
        },
      ],
    },
    nas: {
      key: 'nas',
      title: 'سورة الناس',
      subtitle: 'سورة الناس · ٦ آيات',
      showBasmalah: true,
      doneField: 'nas_done',
      reciter,
      verses: [
        {
          surahNumber: 114,
          numberInSurah: 1,
          globalNumber: 6231,
          text: 'قُلْ أَعُوذُ بِرَبِّ ٱلنَّاسِ',
          audioUrl: buildQuranAudioUrl(reciter, 6231, 114, 1),
        },
        {
          surahNumber: 114,
          numberInSurah: 2,
          globalNumber: 6232,
          text: 'مَلِكِ ٱلنَّاسِ',
          audioUrl: buildQuranAudioUrl(reciter, 6232, 114, 2),
        },
        {
          surahNumber: 114,
          numberInSurah: 3,
          globalNumber: 6233,
          text: 'إِلَٰهِ ٱلنَّاسِ',
          audioUrl: buildQuranAudioUrl(reciter, 6233, 114, 3),
        },
        {
          surahNumber: 114,
          numberInSurah: 4,
          globalNumber: 6234,
          text: 'مِن شَرِّ ٱلْوَسْوَاسِ ٱلْخَنَّاسِ',
          audioUrl: buildQuranAudioUrl(reciter, 6234, 114, 4),
        },
        {
          surahNumber: 114,
          numberInSurah: 5,
          globalNumber: 6235,
          text: 'ٱلَّذِى يُوَسْوِسُ فِى صُدُورِ ٱلنَّاسِ',
          audioUrl: buildQuranAudioUrl(reciter, 6235, 114, 5),
        },
        {
          surahNumber: 114,
          numberInSurah: 6,
          globalNumber: 6236,
          text: 'مِنَ ٱلْجِنَّةِ وَٱلنَّاسِ',
          audioUrl: buildQuranAudioUrl(reciter, 6236, 114, 6),
        },
      ],
    },
  };
}
