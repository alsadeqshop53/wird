/**
 * محتوى قسم «رمضان» الكامل في وِرد — نصوص موثقة فقط (لا حديث مُختلق ولا رقم فقهي مُختلق).
 *
 * ملف البيانات المشترك بين صفحات القسم:
 *  - مفاتيح localStorage (كلها تبدأ بـ wird_ramadan_) ووظائف قراءتها/كتابتها بأمان
 *  - المُلقِّنات (parsers) المحصّنة على نمط sidebarStateLogic: كل قيمة عدوانية تُخفَّض لشكل آمن
 *  - النصوص المأثورة مع مصدرها بجانب كل نص
 *  - دوال التاريخ الهجري (أم القرى) عبر Intl بتوقيت الجهاز
 */

/* ------------------------------------------------------------------ */
/* المفاتيح والتخزين المحلي الآمن                                      */
/* ------------------------------------------------------------------ */

export const RAMADAN_LS_PREFIX = 'wird_ramadan_';

export const RAMADAN_LS_KEYS = {
  /** { [dayKey]: { [actionId]: true } } — أعمال عُدّة اليوم محفوظة بكل يوم على حدة */
  dayActions: `${RAMADAN_LS_PREFIX}day_actions_v1`,
  /** { juzState: { [juz]: 'idle'|'active'|'done' }, pagesDone: { [juz]: number } } */
  khatmah: `${RAMADAN_LS_PREFIX}khatmah_v1`,
  /** { [dayKey]: { rakat: number, witr: boolean, tasbih: number } } */
  tarawih: `${RAMADAN_LS_PREFIX}tarawih_v1`,
  /** { rakatTarget: number } — تفضيل عدد الركعات (١١/١٣/٢٠/٢٣ أو مخصص) */
  tarawihPrefs: `${RAMADAN_LS_PREFIX}tarawih_prefs_v1`,
  /** { [nightLabel '21'|'23'|...]: { qiyam, quran, istighfar, dua } } */
  qadr: `${RAMADAN_LS_PREFIX}qadr_nights_v1`,
  /** { members, foodKey, kgPerSa, halfSa, pricePerKg, currency, done } */
  fitr: `${RAMADAN_LS_PREFIX}fitr_v1`,
  /** { [weekId 'w1'..'w4']: { scores: { [qid]: number }, note: string, updatedAt: string } } */
  mizan: `${RAMADAN_LS_PREFIX}mizan_v1`,
  /** { [itemId]: true } — قائمة جاهزية الاعتكاف */
  itikaf: `${RAMADAN_LS_PREFIX}itikaf_v1`,
} as const;

const HAS_WINDOW = typeof window !== 'undefined';

export function readRamadanJson(key: string): unknown {
  if (!HAS_WINDOW) return null;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw || raw.length > 100_000) return null;
    return JSON.parse(raw) as unknown;
  } catch {
    return null;
  }
}

export function writeRamadanJson(key: string, value: unknown): void {
  if (!HAS_WINDOW) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // التخزين غير متاح (وضع خاص أو ممتلئ) — نتجاهل بهدوء وتبقى الحالة بالذاكرة
  }
}

function asRecord(raw: unknown): Record<string, unknown> {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return {};
  return raw as Record<string, unknown>;
}

function clampInt(value: unknown, min: number, max: number, fallback: number): number {
  const n = typeof value === 'number' ? value : Number.parseInt(String(value ?? ''), 10);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, Math.round(n)));
}

function clampNumber(value: unknown, min: number, max: number, fallback: number): number {
  const n = typeof value === 'number' ? value : Number(String(value ?? '').replace(',', '.'));
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

function isSafeKey(key: string, maxLen = 40): boolean {
  return key.length > 0 && key.length <= maxLen && !/[\r\n\\]/.test(key);
}

/* ------------------------------------------------------------------ */
/* المُلقِّنات المحصّنة لكل حالة                                       */
/* ------------------------------------------------------------------ */

export type DayActionsState = Record<string, Record<string, boolean>>;

export function parseDayActionsState(raw: unknown): DayActionsState {
  const root = asRecord(raw);
  const out: DayActionsState = {};
  for (const [dayKey, value] of Object.entries(root).slice(0, 400)) {
    if (!isSafeKey(dayKey, 10)) continue;
    const inner = asRecord(value);
    const marks: Record<string, boolean> = {};
    for (const [actionId, done] of Object.entries(inner).slice(0, 64)) {
      if (isSafeKey(actionId, 40) && done === true) marks[actionId] = true;
    }
    out[dayKey] = marks;
  }
  return out;
}

export type KhatmahJuzStatus = 'idle' | 'active' | 'done';

export interface KhatmahState {
  juzState: Record<number, KhatmahJuzStatus>;
  pagesDone: Record<number, number>;
}

export function parseKhatmahState(raw: unknown): KhatmahState {
  const root = asRecord(raw);
  const stateRaw = asRecord(root.juzState);
  const pagesRaw = asRecord(root.pagesDone);
  const juzState: Record<number, KhatmahJuzStatus> = {};
  const pagesDone: Record<number, number> = {};
  for (let juz = 1; juz <= 30; juz += 1) {
    const status = stateRaw[String(juz)];
    if (status === 'active') juzState[juz] = 'active';
    else if (status === 'done') juzState[juz] = 'done';
    pagesDone[juz] = clampInt(pagesRaw[String(juz)], 0, 30, 0);
  }
  return { juzState, pagesDone };
}

export interface TarawihNightRecord {
  rakat: number;
  witr: boolean;
  tasbih: number;
}

export type TarawihState = Record<string, TarawihNightRecord>;

export interface TarawihPrefs {
  rakatTarget: number;
}

export const DEFAULT_TARAWIH_PREFS: TarawihPrefs = { rakatTarget: 11 };

export function parseTarawihPrefs(raw: unknown): TarawihPrefs {
  const root = asRecord(raw);
  return {
    rakatTarget: clampInt(root.rakatTarget, 1, TARAWIH_CUSTOM_MAX, DEFAULT_TARAWIH_PREFS.rakatTarget),
  };
}

export function parseTarawihState(raw: unknown): TarawihState {
  const root = asRecord(raw);
  const out: TarawihState = {};
  for (const [dayKey, value] of Object.entries(root).slice(0, 400)) {
    if (!isSafeKey(dayKey, 10)) continue;
    const inner = asRecord(value);
    out[dayKey] = {
      rakat: clampInt(inner.rakat, 0, 60, 0),
      witr: inner.witr === true,
      tasbih: clampInt(inner.tasbih, 0, 5000, 0),
    };
  }
  return out;
}

export const QADR_NIGHT_LABELS = ['21', '23', '25', '27', '29'] as const;
export type QadrNightLabel = (typeof QADR_NIGHT_LABELS)[number];
export const QADR_TASK_KEYS = ['qiyam', 'quran', 'istighfar', 'dua'] as const;
export type QadrTaskKey = (typeof QADR_TASK_KEYS)[number];
export type QadrNightTasks = Partial<Record<QadrTaskKey, boolean>>;
export type QadrState = Record<string, QadrNightTasks>;

export function parseQadrState(raw: unknown): QadrState {
  const root = asRecord(raw);
  const out: QadrState = {};
  for (const label of QADR_NIGHT_LABELS) {
    const inner = asRecord(root[label]);
    const tasks: QadrNightTasks = {};
    for (const task of QADR_TASK_KEYS) {
      if (inner[task] === true) tasks[task] = true;
    }
    out[label] = tasks;
  }
  return out;
}

export interface FitrState {
  members: number;
  foodKey: string;
  kgPerSa: number;
  halfSa: boolean;
  pricePerKg: number;
  currency: string;
  done: boolean;
}

export const DEFAULT_FITR_STATE: FitrState = {
  members: 4,
  foodKey: 'rice',
  kgPerSa: 2.5,
  halfSa: false,
  pricePerKg: 0,
  currency: '',
  done: false,
};

export function parseFitrState(raw: unknown): FitrState {
  const root = asRecord(raw);
  return {
    members: clampInt(root.members, 1, 100, DEFAULT_FITR_STATE.members),
    foodKey:
      typeof root.foodKey === 'string' && isSafeKey(root.foodKey, 20)
        ? root.foodKey
        : DEFAULT_FITR_STATE.foodKey,
    kgPerSa: clampNumber(root.kgPerSa, 0.5, 8, DEFAULT_FITR_STATE.kgPerSa),
    halfSa: root.halfSa === true,
    pricePerKg: clampNumber(root.pricePerKg, 0, 10_000, DEFAULT_FITR_STATE.pricePerKg),
    currency: typeof root.currency === 'string' ? root.currency.slice(0, 12) : '',
    done: root.done === true,
  };
}

export interface MizanWeekRecord {
  scores: Record<string, number>;
  note: string;
  updatedAt: string;
}

export type MizanState = Record<string, MizanWeekRecord>;

export function parseMizanState(raw: unknown): MizanState {
  const root = asRecord(raw);
  const out: MizanState = {};
  for (const week of MIZAN_WEEKS) {
    const inner = asRecord(root[week.id]);
    const scoresRaw = asRecord(inner.scores);
    const scores: Record<string, number> = {};
    for (const question of MIZAN_QUESTIONS) {
      scores[question.id] = clampInt(scoresRaw[question.id], 0, 3, -1);
    }
    out[week.id] = {
      scores,
      note: typeof inner.note === 'string' ? inner.note.slice(0, 2000) : '',
      updatedAt:
        typeof inner.updatedAt === 'string' && inner.updatedAt.length <= 40
          ? inner.updatedAt
          : '',
    };
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* الاعتكاف                                                            */
/* ------------------------------------------------------------------ */

export const ITIKAF_INTRO =
  'الاعتكاف: لزومُ المسجد للعبادة بنية قرب الله — سنّةٌ ثابتة عمرها عمر النبوة كلها: كان ﷺ يعتكف العشر الأواخر حتى مات، ثم اعتكف بعده أزواجه. هذه الصفحة تلخّص لك ما يجب أن تعرفه، وقائمة جاهزية تحفظها على جهازك.';

export const ITIKAF_HADITH = {
  text: 'كان النبي ﷺ يعتكف العشر الأواخر حتى مات، ثم اعتكف بعده أزواجه.',
  source: 'متفق عليه — رواه البخاري ومسلم عن عائشة رضي الله عنها',
};

export interface ItikafChecklistItem {
  id: string;
  text: string;
}

export const ITIKAF_CHECKLIST: ItikafChecklistItem[] = [
  { id: 'it-intention', text: 'وضعتُ النيّة في قلبي: اعتكاف العشر الأواخر لوجه الله' },
  { id: 'it-mosque', text: 'حدّدتُ المسجد الذي سأعتكف فيه وطريق الذهاب إليه' },
  { id: 'it-family', text: 'أخبرتُ أهلي بما يلزمهم أثناء غيابي، ورتّبتُ ما تعتمد عليه خارج المسجد' },
  { id: 'it-supplies', text: 'جهّزتُ احتياجاتي الداخل المسجد: مصحف، ورد يومي، أهداف مكتوبة، مؤونة طعام ضرورية' },
  { id: 'it-plan', text: 'خطّطتُ لياليّ داخل الاعتكاف: قيام، ختمة، استغفار، ودعاء العفو من ليلة القدر' },
  { id: 'it-work', text: 'أعدتُ ما يُحتاج من ترتيب عمل أو دراسة بحيث لا يلزمني خروج غير ضروري' },
  { id: 'it-heart', text: 'نصبتُ قلبي على الحضور: كل ليلة أراجع — هل أنا حاضر بقلبي أم فقط جالس؟' },
  { id: 'it-exit', text: 'تذكّرتُ قاعدة الخروج: لا أخرج إلا لحاجة، والحاجة المأذونة لا تُفسد الاعتكاف' },
];

export interface ItikafBlock {
  id: string;
  title: string;
  body: string;
  source?: string;
}

export const ITIKAF_BLOCKS: ItikafBlock[] = [
  {
    id: 'it-def',
    title: 'ما هو الاعتكاف؟',
    body: 'اللزومُ في المسجد للعبادة بنية قرب الله، على وجه يقطعه عن اتصاف العالم. وأول أوقاته المشهورة: العشر الأواخر من رمضان، يدخل المعتكف المسجد قبل غروب آخر يوم من العشر الأولى على المشهور (ليلة دن العشرين بعد العشاء) ويبقى حتى يُصلي عيد الفطر.',
  },
  {
    id: 'it-sunnah',
    title: 'من سنّة لم يتركها النبي ﷺ',
    body: 'عن عائشة رضي الله عنها: أن النبي ﷺ كان يعتكف العشر الأواخر حتى مات، ثم اعتكف بعده أزواجه — متفق عليه. وذهب جمهور أهل العلم إلى أنه سُنّةٌ على الأفراد لا يوقَف الاعتكاف على وجود إمامٍ يعتكف.',
    source: 'متفق عليه · وكلام الجمهور في باب الاعتكاف',
  },
  {
    id: 'it-deeds',
    title: 'ماذا يفعل المعتكف؟',
    body: 'قلب اعتكافه: الصلاة والقرآن والذكر والدعاء والاستغفار — على أجرّها. وتُحسَن فيه الختمة بمقدار معلوم كل يوم، والقيام من الليالي، وتخصيص ما بين أذان الفجر وطلوعه للاستغفار والدعاء، وملازمته لما دخل له عليه.',
  },
  {
    id: 'it-adab',
    title: 'آدابه وسلوكه داخل المسجد',
    body: 'من آدابه: ترك الكلام المتبهّت وما لا يُغني شيئًا، وترك التسوق الموسّع وما يلهي عن العبادة، وعدم ملاصقة الزوجة داخل المسجد، وحفظ نظافة المسجد وهدوئه، ومن وصايا النبي ﷺ لمعاذ رضي الله عنه: «لا تدعنَّ عند منى أن تقول: اللهم أعِنّي على ذكرك وشكرك وحسن عبادتك».',
    source: 'أخرجه أبو داود والترمذي، وهو حسن صحيح',
  },
  {
    id: 'it-exit',
    title: 'الخروج من الاعتكاف',
    body: 'لا يخرج المعتكف إلا لحاجة: قضاء حاجة أو طعام أو شراب أو وضوء أو جنازة أو مرض يمنعه — ويخرج لهذه الحاجات على المشهور فلا يفسد ذلك اعتكافه ما لم يطُل بلا عذر. وإن خرج بلا عذر طولًا فهناك كلامٌ عند أهل العلم، فالأحوط الالتفات إليه.',
  },
  {
    id: 'it-work',
    title: 'الربط ببقية القسم',
    body: 'الاعتكاف هو البيت الكبير الذي تسكنه خططك الأخرى: خطة ليالٍ القدر من صفحة «ليلة القدر»، وقسط القرآن من «الختمة»، وعدّاد «التراويح والقيام» — فعِش الاعتكاف بوصفه فرصة تجمع كل هذه الخيوط في مكان واحد.',
  },
];

export type ItikafState = Record<string, boolean>;

/** مُلقِّن آمن: يبقي مفاتيح القائمة فقط ويثبتها كلها على true/false */
export function parseItikafState(raw: unknown): ItikafState {
  const root = asRecord(raw);
  const out: ItikafState = {};
  for (const item of ITIKAF_CHECKLIST) {
    out[item.id] = root[item.id] === true;
  }
  return out;
}

export function countItikafDone(state: ItikafState): number {
  return ITIKAF_CHECKLIST.reduce((acc, item) => (state[item.id] === true ? acc + 1 : acc), 0);
}

/* ------------------------------------------------------------------ */
/* أسئلة الصيام الشائعة                                                */
/* ------------------------------------------------------------------ */

export interface RamadanFaqItem {
  id: string;
  question: string;
  answer: string;
  source?: string;
}

/**
 * أسئلة الصيام الأكثر شيوعًا بإجابات مبسّطة أمينة — على المشهور من كلام أهل العلم،
 * مع ذكر الدليل المقصود حيث يوجد؛ وما فيه خلاف وُصِف بوصفه خلافًا لا حكمًا مطلقًا.
 */
export const RAMADAN_FAQ: RamadanFaqItem[] = [
  {
    id: 'faq-forget-eat',
    question: 'ناسيًا أكلتُ أو شربتُ — هل بطل صومي؟',
    answer:
      'لا يبطل؛ أكمل صومك بلا قضاء ولا كفارة. الأصل: «من نسى فأكل وشرب فليتم صومه، فإنما أطعمه الله» — فنسيانك في هذه الحال ليس خطيئة.',
    source: 'متفق عليه عن أبي هريرة',
  },
  {
    id: 'faq-intention',
    question: 'لم أنطق نيّة الصوم ليلًا — هل صومي صحيح؟',
    answer:
      'النيّة محلّها القلب؛ ما لم يُقصد الصوم ولا يُزم قلبُك على الإفطار فصومك ثابت، ولا يلزم لفظ ولا طهارة سحرًا بهدف النيّة. وإن غلب على ظنك أن النيّة سلَت عنك، فأعِدها في قلبك وأكمل صومك، والأصل عند جمهور العلماء أن نيّة صوم رمضان تُعقَد قبل الفجر، وفي إسقاط هذا الشرط رواية لأبي حنيفة ومعاصره — خلافٌ موصوف لا فتوى واحدة.',
    source: 'كلام جمهور أهل العلم في نيّة الفريضة',
  },
  {
    id: 'faq-inhaler',
    question: 'بخاخ الربو أو بخاخ الأنف — هل يفطر؟',
    answer:
      'عند جمهور أهل العلم لا يُفطر؛ لأنه يدخل الرئتين ليس إلى الجوف مباشرة، وهو حال من حال المريض حيث لا شيء بديل له يغني عنه بديلًا في لحظته.',
    source: 'على المشهور من فتاوى أهل الفتوى المعاصرين',
  },
  {
    id: 'faq-vomit',
    question: 'القيء — متى يُفطر ومتى لا يفطر؟',
    answer:
      'إذا غلبك القيء ولم يكن مقصودًا فلا شيء عليك ويكمل صومك؛ وإن استقاءه عمدًا فأبطل صومه وعليه القضاء. النيّة الإخراجية هي الفصل: ما لم تعدُه يبقى صومك.',
    source: 'أخرجه الترمذي عن أبي هريرة (حديث القيء)',
  },
  {
    id: 'faq-iv',
    question: 'المحاليل والحقن الوريدي — هل تُفطر؟',
    answer:
      'محاليل الغذاء (التي تُغني عن الطعام والشراب) هي الأخطر في الحكم — يُقضى عنها على الراجح عند جمهور أهل المعاصرين؛ وما كان مجرّد دواء بالماء أو من محلولٍ دوائي لا يُغني عن الأكل فالمرجح عدم الفطر به.',
    source: 'على الراجح من كلام أهل الفتوى المعاصرين',
  },
  {
    id: 'faq-period',
    question: 'الحائض — هل تصوم رمضان؟',
    answer:
      'لا تصوم طول الأيام التي هي على الحيض، وعليها قضاء الأيام ولا قضاء على الصلاوات — فالمكافأة مبدلة بالعدل الكامل.',
    source: 'متفق عليه عن عائشة رضي الله عنها',
  },
  {
    id: 'faq-travel',
    question: 'المسافر — أفطر ويقضي؟',
    answer:
      'في القرآن مجال لأهل السفر والمرض: ﴿فَمِن كَانَ مِنكُم مَّرِيضًا أَوْ عَلَى سَفَرٍ فَعِدَّةٌ مِّنْ أَيَّامٍ أُخَرَ﴾ (البقرة ١٨٤) — فمن كان رحلته رحلة عُذرٍ معتادة أفطر وقضى، ومن كان سفره بلا عذرٍ فالأحرى أن يصوم ما لم يضُرّه.',
    source: 'سورة البقرة · ١٨٤',
  },
  {
    id: 'faq-janabah',
    question: 'أصابني الجُنَب ليلًا — هل يصوم؟',
    answer:
      'يصوم؛ ولا يُفسد الصوم بالجُنَب. أصل ذلك: قولُ عائشة رضي الله عنها: «كان رسول الله ﷺ يُصبح جُنُبًا من غير احتِلامٍ ثم يصوم».',
    source: 'رواه مسلم في «باب صحة صوم من طلع عليه الفجر وهو جُنُب» عن عائشة وأم سلمة رضي الله عنهما',
  },
  {
    id: 'faq-deliberate',
    question: 'أفطرتُ عمدًا بلا عذر — ماذا عليّ؟',
    answer:
      'أبطل صومك وعليك قضاء اليوم المقابل من أيام رمضان بعد الشهر؛ فالقضاء يومٌ بنهار ومعه التوبة — وما بعد التوبة من الخير لا يُحصى.',
    source: 'على الجمهور — القضاء المقابل',
  },
  {
    id: 'faq-brushing',
    question: 'السواك وغسل الفم بالماء — هل يُفطر؟',
    answer:
      'السواك مسنون في رمضان صباحًا ومساءً بلا كراهة، وغسل الفم بالماء لا يُفطر ما لم يُبلع ما تبقّى من الماء عامدًا. واستحب غسل الفم بالماء وقت الوضوء احتياطًا، وفي نهار رمضان اجتهد ألّا تُبلع ما بقي من الماء.',
    source: 'سنّه البخاري ومسلم في حديث السواك',
  },
];

/* ------------------------------------------------------------------ */
/* التاريخ الهجري (أم القرى) بتوقيت الجهاز                             */
/* ------------------------------------------------------------------ */

const AR_HIJRI_MONTHS = [
  'محرّم',
  'صفر',
  'ربيع الأول',
  'ربيع الآخر',
  'جمادى الأولى',
  'جمادى الآخرة',
  'رجب',
  'شعبان',
  'رمضان',
  'شوّال',
  'ذو القعدة',
  'ذو الحجّة',
] as const;

export const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩';

export function toArabicDigits(value: number | string): string {
  return String(value).replace(/\d/g, (d) => ARABIC_DIGITS[Number(d)]);
}

export function formatArabicNumber(value: number): string {
  try {
    return new Intl.NumberFormat('ar-EG').format(value);
  } catch {
    return toArabicDigits(value);
  }
}

export interface HijriParts {
  year: number;
  month: number;
  day: number;
}

/** اليوم الهجري بأم القرى داخل منطقة زمنية معيّنة — null إن لم يتاح التقويم */
export function getHijriParts(date: Date, timeZone: string): HijriParts | null {
  try {
    const formatter = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', {
      timeZone,
      day: 'numeric',
      month: 'numeric',
      year: 'numeric',
    });
    const parts = formatter.formatToParts(date);
    const pick = (type: string): number =>
      Number.parseInt(parts.find((p) => p.type === type)?.value ?? '', 10);
    const day = pick('day');
    const month = pick('month');
    const year = pick('year');
    if (!Number.isFinite(day) || !Number.isFinite(month) || !Number.isFinite(year)) return null;
    if (month < 1 || month > 12 || day < 1 || day > 31 || year < 1400 || year > 1600) return null;
    return { year, month, day };
  } catch {
    return null;
  }
}

function noonAnchor(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12, 0, 0, 0);
}

function addDays(date: Date, days: number): Date {
  const next = new Date(date.getTime());
  next.setDate(next.getDate() + days);
  return next;
}

export interface RamadanCountdown {
  /** قبل الشهر / خلال الشهر / بعد الشهر */
  phase: 'before' | 'during' | 'after';
  /** عدد الأيام المتبقية حتى أول رمضان (في حال before) */
  daysToRamadan: number | null;
  /** اليوم الحالي من رمضان (في حال during) */
  hijriDay: number | null;
  /** طول الشهر الهجري 29 أو 30 (في حال during) */
  ramadanMonthLength: number | null;
  /** نص التاريخ الهجري بالعربية مثل: ١٥ رمضان ١٤٤٧ هـ */
  hijriLabel: string | null;
  hijriParts: HijriParts | null;
}

/**
 * العدّاد التنازلي إلى رمضان محسوب من التقويم الهجري (أم القرى) بتوقيت الجهاز،
 * عبر Intl فقط — بلا أي حساب فلكي من عندنا.
 */
export function computeRamadanCountdown(now: Date, deviceTimezone: string): RamadanCountdown {
  const anchor = noonAnchor(now);
  const parts = getHijriParts(anchor, deviceTimezone);
  const result: RamadanCountdown = {
    phase: 'before',
    daysToRamadan: null,
    hijriDay: null,
    ramadanMonthLength: null,
    hijriLabel: null,
    hijriParts: parts,
  };

  if (parts) {
    result.hijriLabel = `${toArabicDigits(parts.day)} ${AR_HIJRI_MONTHS[parts.month - 1]} ${toArabicDigits(parts.year)} هـ`;
  }

  if (!parts) {
    // التقويم غير متاح في هذه البيئة — نُبقي العدّاد بلا قيمة بأمان
    return result;
  }

  if (parts.month === 9) {
    result.phase = 'during';
    result.hijriDay = parts.day;
    const monthStart = addDays(anchor, -(parts.day - 1));
    let length = 30;
    for (let i = 0; i < 35; i += 1) {
      const probe = getHijriParts(addDays(monthStart, i), deviceTimezone);
      if (!probe) break;
      if (probe.month !== 9) {
        length = i;
        break;
      }
    }
    result.ramadanMonthLength = Math.max(29, Math.min(30, length));
    return result;
  }

  // البحث عن أول رمضان قادم (سنة هذه أو السنة القادمة) خلال ~420 يومًا
  for (let i = 0; i <= 420; i += 1) {
    const probe = getHijriParts(addDays(anchor, i), deviceTimezone);
    if (!probe) break;
    if (probe.month === 9 && probe.day === 1) {
      result.daysToRamadan = i;
      result.phase = 'before';
      return result;
    }
  }

  result.phase = parts.month > 9 ? 'after' : 'before';
  return result;
}

/** مفتاح اليوم السابق لمفتاح YYYY-MM-DD معطى (لمعرفة ركعات الأمس) */
export function getPreviousDayKey(dayKey: string): string | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dayKey);
  if (!match) return null;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]), 12);
  if (Number.isNaN(date.getTime())) return null;
  const prev = addDays(date, -1);
  const y = prev.getFullYear();
  const m = String(prev.getMonth() + 1).padStart(2, '0');
  const d = String(prev.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/* ------------------------------------------------------------------ */
/* النصوص المأثورة الموثقة — المصدر بجانب كل نص                        */
/* ------------------------------------------------------------------ */

export type DuaCategory = 'day' | 'night' | 'qadr' | 'salawat';

export interface DocumentedDua {
  id: string;
  title: string;
  text: string;
  source: string;
  category: DuaCategory;
  note?: string;
}

export const DUA_CATEGORY_LABELS: Record<DuaCategory, string> = {
  day: 'نهار الصائم',
  night: 'قيام وتراويح',
  qadr: 'ليلة القدر',
  salawat: 'الصلاة على النبي ﷺ',
};

export const RAMADAN_DUAS: DocumentedDua[] = [
  {
    id: 'iftar_dua',
    title: 'دعاء الإفطار عند الفطر',
    text: '«ذهبَ الظمأ، وابتلَتِ العروق، وثبَتَ الأجر إن شاء الله»',
    source: 'رواه أبو داود',
    category: 'day',
  },
  {
    id: 'suhoor_niyyah',
    title: 'نية الصيام عند السحور',
    text: 'نَويتُ صيامَ يومٍ من رمضان',
    source: 'صيغة معروفة للنّية، وليست حديثًا',
    category: 'day',
    note: 'النية محلّها القلب؛ ويكفي أن يقصِد الصائم صيام الغد، والفظه باللسان مُعبِر عن القلب لا شرط له.',
  },
  {
    id: 'suhoor_barakah',
    title: 'بركة السحور',
    text: '«تسحَّروا فإن في السحور بركة»',
    source: 'متفق عليه',
    category: 'day',
  },
  {
    id: 'hasten_iftar',
    title: 'تعجيل الإفطار',
    text: '«ما زال الناس بخير ما عجَّلوا الفطر»',
    source: 'متفق عليه',
    category: 'day',
  },
  {
    id: 'ramadan_gates',
    title: 'الجنة تُفتَح لصائمي الشهر',
    text: '«إذا جاء رمضان فُتِحت أبواب الجنة، وأُغلِقت أبواب النار، وصفِّدت الشياطين»',
    source: 'متفق عليه',
    category: 'day',
  },
  {
    id: 'fasting_virtue',
    title: 'فضل صيام الشهر',
    text: '«من صام رمضان إيمانًا واحتسابًا غُفر له ما تقدَّم من ذنبه»',
    source: 'متفق عليه',
    category: 'day',
  },
  {
    id: 'guard_tongue',
    title: 'حفظ اللسان والجوارح',
    text: '«إذا كان أحدكم صائمًا فلا يرفث ولا يخُلق، فإن سابَّه أحدٌ أو قاتله فليقل: إني صائم»',
    source: 'رواه البخاري',
    category: 'day',
  },
  {
    id: 'qiyam_virtue',
    title: 'فضل قيام الشهر',
    text: '«من قام رمضان إيمانًا واحتسابًا غُفر له ما تقدَّم من ذنبه»',
    source: 'متفق عليه',
    category: 'night',
  },
  {
    id: 'tasbih_after_prayer',
    title: 'تسبيح ما بعد الصلاة',
    text: 'سبحان الله ٣٣، والحمد لله ٣٣، والله أكبر ٣٣، ثم تمام المئة: لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير',
    source: 'متفق عليه',
    category: 'night',
    note: 'وعاقبته المأثورة في الحديث: «غُفرت خطاياه وإن كانت مثل زبد البحر».',
  },
  {
    id: 'qadr_virtue',
    title: 'فضل قيام ليلة القدر',
    text: '«من قام ليلة القدر إيمانًا واحتسابًا غُفر له ما تقدَّم من ذنبه»',
    source: 'متفق عليه',
    category: 'qadr',
  },
  {
    id: 'qadr_dua',
    title: 'دعاء ليلة القدر المأثور عن عائشة رضي الله عنها',
    text: '«اللهم إنك عفوٌّ تحب العفو فاعفُ عني»',
    source: 'رواه الترمذي وأبو داود',
    category: 'qadr',
  },
  {
    id: 'salawat_ibrahimiyyah',
    title: 'الصلاة الإبراهيمية',
    text: 'اللهم صلِّ على محمدٍ وعلى آل محمدٍ، كما صلَّيتَ على إبراهيمَ وعلى آل إبراهيمَ، إنك حميدٌ مجيد. وبارك على محمدٍ وعلى آل محمدٍ، كما باركتَ على إبراهيمَ وعلى آل إبراهيمَ، إنك حميدٌ مجيد',
    source: 'الصيغة المعروفة المأثورة للصلاة على النبي ﷺ',
    category: 'salawat',
  },
  {
    id: 'salawat_short',
    title: 'صيغة موجزة يومية',
    text: 'اللهم صلِّ وسلِّم على نبينا محمد',
    source: 'صيغة معروفة للصلاة على النبي ﷺ',
    category: 'salawat',
  },
];

/* ------------------------------------------------------------------ */
/* عُدّة اليوم: أعمال مرتبة على المواقيت                                */
/* ------------------------------------------------------------------ */

export type DayActionSlot =
  | 'suhoor'
  | 'fajr'
  | 'dhuhr'
  | 'asr'
  | 'iftar'
  | 'isha'
  | 'qiyam';

export interface RamadanDayAction {
  id: string;
  slot: DayActionSlot;
  title: string;
  hint?: string;
}

export const DAY_ACTION_SLOTS: Record<DayActionSlot, string> = {
  suhoor: 'السحور',
  fajr: 'الفجر',
  dhuhr: 'الظهر',
  asr: 'العصر',
  iftar: 'الإفطار',
  isha: 'العشاء',
  qiyam: 'القيام',
};

export const DAY_ACTIONS: RamadanDayAction[] = [
  { id: 'suhoor_wake', slot: 'suhoor', title: 'الاستيقاظ للسحور وتسحُّر ولو بقَلِيل', hint: '«تسحَّروا فإن في السحور بركة» — متفق عليه' },
  { id: 'suhoor_niyyah', slot: 'suhoor', title: 'إبراز نية صيام اليوم من القلب', hint: 'صيغة معروفة للنّية وليست حديثًا' },
  { id: 'fajr_prayer', slot: 'fajr', title: 'صلاة الفجر في وقتها' },
  { id: 'fajr_adhkar', slot: 'fajr', title: 'أذكار الصباح' },
  { id: 'fajr_quran', slot: 'fajr', title: 'ورد قرآني بعد الفجر' },
  { id: 'dhuhr_prayer', slot: 'dhuhr', title: 'صلاة الظهر في وقتها' },
  { id: 'dhuhr_adhkar', slot: 'dhuhr', title: 'أذكار الظهر' },
  { id: 'dhuhr_istighfar', slot: 'dhuhr', title: 'استغفار وذكر بين الظهر والعصر' },
  { id: 'asr_prayer', slot: 'asr', title: 'صلاة العصر في وقتها' },
  { id: 'asr_adhkar', slot: 'asr', title: 'أذكار العصر والمساء' },
  { id: 'iftar_hasten', slot: 'iftar', title: 'تعجيل الإفطار عند المغرب', hint: '«ما زال الناس بخير ما عجَّلوا الفطر» — متفق عليه' },
  { id: 'iftar_dua', slot: 'iftar', title: 'الدعاء عند الإفطار قبل الجِعَة', hint: '«ذهب الظمأ…» — رواه أبو داود' },
  { id: 'isha_prayer', slot: 'isha', title: 'صلاة العشاء في وقتها' },
  { id: 'isha_tarawih', slot: 'isha', title: 'التراويح بجماعة أو فرديًا' },
  { id: 'qiyam_tahajjud', slot: 'qiyam', title: 'تهجُّد وقيام آخر الليل' },
  { id: 'qiyam_istighfar', slot: 'qiyam', title: 'استغفار ودعاء قُبيل الفجر' },
];

/** آداب الصيام — من النصوص الموثقة أعلاه فقط */
export interface FastingAdabItem {
  id: string;
  title: string;
  body: string;
  source: string;
}

export const FASTING_ADAB: FastingAdabItem[] = [
  {
    id: 'adab_niyyah',
    title: 'النية مبدأ العمل',
    body: 'النية محلّها القلب قبل طلوع الفجر، ويكفي أن يقصِد الصائم صيام رمضان. وصيغة معروفة للنّية: «نويت صيام يوم من رمضان» — وهي تعبيرٌ عن القصد وليست حديثًا.',
    source: 'صيغة معروفة للنّية',
  },
  {
    id: 'adab_suhoor',
    title: 'السحور وبركته',
    body: 'السحور سُنّة عظيمة يستحب تعجيله قُبيل الفجر ولو بمقدار قليل؛ ففيه قوةٌ للنهار وبركةٌ مأثورة.',
    source: '«تسحَّروا فإن في السحور بركة» — متفق عليه',
  },
  {
    id: 'adab_iftar_hasten',
    title: 'تعجيل الإفطار',
    body: 'يستحب الاستعجال في الفطر عند دخول وقت المغرب، ويُبدأ بتمرٍ أو ماء إن تيسّر، ثم يُثنى على الله عند الفطر.',
    source: '«ما زال الناس بخير ما عجَّلوا الفطر» — متفق عليه',
  },
  {
    id: 'adab_tongue',
    title: 'حفظ اللسان عن الجدال',
    body: 'الصيام قيامٌ للجوارح لا مجرد امتناع عن الأكل؛ فالصائم لا يرفث ولا يخُلق ولا يجادل، وإن سابَّه أحدٌ قارعًا نفسه بالصيام: «إني صائم».',
    source: 'رواه البخاري',
  },
  {
    id: 'adab_virtue',
    title: 'الأجر على وفق النية',
    body: 'صيام الشهر مغفرةٌ لما مضى إذا صحَّت النية وصدَق الاحتساب؛ فاجعل نيّتك خالصةً لله وحده في كل يوم من الأيام.',
    source: '«من صام رمضان إيمانًا واحتسابًا غُفر له ما تقدَّم من ذنبه» — متفق عليه',
  },
];

/* ------------------------------------------------------------------ */
/* الختمة: ٣٠ جزءًا على مصحف الستين صفحة للجزء تقريبًا                  */
/* ------------------------------------------------------------------ */

export const TOTAL_JUZ = 30;
/** عدد صفحات مصحف المدينة المعتاد (نحو ٦٠٠ صفحة كما يُعرف). */
export const TOTAL_MUSHAF_PAGES = 604;
/** أرقام البدايات الشائعة لكل جزء في مصحف المدينة المعتاد. */
export const JUZ_START_PAGES: readonly number[] = [
  1, 22, 42, 62, 82, 102, 121, 142, 162, 182,
  201, 222, 242, 262, 282, 302, 322, 342, 362, 382,
  402, 422, 442, 462, 482, 502, 522, 542, 562, 582,
];

export const JUZ_PAGE_LENGTHS: readonly number[] = JUZ_START_PAGES.map(
  (start, index) =>
    index < TOTAL_JUZ - 1 ? JUZ_START_PAGES[index + 1] - start : TOTAL_MUSHAF_PAGES - start + 1
);

export interface KhatmahPlan {
  id: string;
  label: string;
  pagesPerDay: number;
  days: number;
}

export const KHATMAH_PLANS: KhatmahPlan[] = [
  { id: 'juz_a_day', label: 'جزء واحد يوميًا — ٢٠ صفحة', pagesPerDay: 20, days: 30 },
  { id: 'two_juz_a_day', label: 'جزءان يوميًا — ٤٠ صفحة', pagesPerDay: 40, days: 15 },
];

export interface KhatmahSummary {
  completedJuz: number;
  activeJuz: number;
  pagesRead: number;
  percent: number;
}

export function computeKhatmahSummary(state: KhatmahState): KhatmahSummary {
  let completedJuz = 0;
  let activeJuz = 0;
  let pagesRead = 0;
  for (let juz = 1; juz <= TOTAL_JUZ; juz += 1) {
    const length = JUZ_PAGE_LENGTHS[juz - 1] ?? 20;
    const status = state.juzState[juz] ?? 'idle';
    if (status === 'done') {
      completedJuz += 1;
      pagesRead += length;
    } else {
      activeJuz += status === 'active' ? 1 : 0;
      pagesRead += Math.min(state.pagesDone[juz] ?? 0, length);
    }
  }
  const percent = Math.min(100, Math.round((pagesRead / TOTAL_MUSHAF_PAGES) * 100));
  return { completedJuz, activeJuz, pagesRead, percent };
}

/* ------------------------------------------------------------------ */
/* التراويح والقيام                                                    */
/* ------------------------------------------------------------------ */

export const TARAWIH_RAKAT_OPTIONS: readonly number[] = [11, 13, 20, 23];
export const TARAWIH_CUSTOM_MAX = 40;
export const TASBIH_AFTER_PRAYER_TARGET = 33;

export const TARAWIH_INFO_PRIMARY =
  'كان قيام النبي ﷺ في رمضان وفي غيره أحد عشرة ركعة (رواه البخاري)، وتختلف جماعة المساجد اليوم بين أحد عشر وثلاثٍ وعشرين ركعة بحسب البلاد والعادة، وكلها قيامٌ محلّ للفضل.';
export const TARAWIH_INFO_NOTE =
  'فالعدّاد مرن: اختر عدد الركعات الذي تصلّيه في مسجدك أو بيتك (١١ / ١٣ / ٢٠ / ٢٣ أو عددًا مخصصًا)، ثم أتمّ الوتر — فذلك قصدٌ محمود لا نزاع في قصده.';

export const TASBIH_AFTER_PRAYER_NOTE =
  'سبِّح الله دبر كل صلاة ثلاثًا وثلاثين، وحمِّده ثلاثًا وثلاثين، وكبِّره ثلاثًا وثلاثين، وتمِّم المئة: لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير — متفق عليه (تمام المئة رواه مسلم).';

/* ------------------------------------------------------------------ */
/* ليلة القدر: الأيام الفردية العشر الأخيرة                            */
/* ------------------------------------------------------------------ */

export interface QadrTaskMeta {
  key: QadrTaskKey;
  label: string;
  hint: string;
}

export const QADR_TASKS: QadrTaskMeta[] = [
  { key: 'qiyam', label: 'قيام وصلاة الليل', hint: 'تراويح أو تهجُّد مع سكون قلب' },
  { key: 'quran', label: 'ورد قرآني', hint: 'تلاوة وتدبُّر ولو صفحة' },
  { key: 'istighfar', label: 'استغفار وذكر', hint: 'أكثِر الاستغفار في سجودك وقيامك' },
  { key: 'dua', label: 'دعاء العفو المأثور', hint: '«اللهم إنك عفوٌّ تحب العفو فاعفُ عني»' },
];

export const QADR_GUIDANCE =
  'العمل بالليالي الفردية العشر جميعًا هو الخير الأعظم وأعرف الطريق؛ فمن أحياهنَّ كلَّهن فممّن أدرك ما سعى فيه، بلا تخمينٍ ليلةٍ بعينها. ودعاء عائشة رضي الله عنها المأثور متاحٌ في كل ساعة منهن.';

export function countCompletedQadrNights(state: QadrState): number {
  return QADR_NIGHT_LABELS.filter((label) =>
    QADR_TASK_KEYS.every((task) => state[label]?.[task] === true)
  ).length;
}

/* ------------------------------------------------------------------ */
/* زكاة الفطر                                                          */
/* ------------------------------------------------------------------ */

export interface FitrFood {
  id: string;
  label: string;
  kgPerSa: number;
}

/** تقديرات عملية مألوفة للصاع من كل طعام — العبرة بالصاع الشرعي لا بالوزن الجاف. */
export const FITR_FOODS: FitrFood[] = [
  { id: 'rice', label: 'أرز', kgPerSa: 2.5 },
  { id: 'flour', label: 'دقيق', kgPerSa: 2.5 },
  { id: 'dates', label: 'تمر', kgPerSa: 2.7 },
  { id: 'wheat', label: 'بر (قمح)', kgPerSa: 2.5 },
];

export const FITR_ESTIMATE_NOTE =
  'تقديرات عملية؛ العبرة بالصاع الشرعي بثمانية أَكفَّةٍ متوسطة، ونحوه ≈ ٢٫٥–٢٫٧ كغ من الطعام بفروق التقدير والجودة.';

export const FITR_RULING_TEXT =
  'زكاة الفطر: صاعٌ من غالب طعام أهل البلد يُخرِجه المسلم عن نفسه وعن مَن يعولهم صغيرًا وكبيرًا، ويُؤدَّى قبل صلاة عيد الفطر؛ ويجوز الإفيض قبله بيومٍ أو يومين (رواه البخاري). وخيار نصف الصاع خاصُّ بطحين القمح في المذهب الحنفي، ولا يُطبَّق لباقي الأطعمة كالأرز والتمر عند الجمهور.';

export const FITR_TIMING_REMINDER =
  'وقتها قبل صلاة عيد الفطر؛ فاجعل الإخراج قبل خروجك للصلاة، ولا تُؤخِّره إلى ما بعد العيد.';

export interface FitrCalculation {
  totalKg: number;
  totalMoney: number;
}

export function computeFitrTotals(state: FitrState): FitrCalculation {
  const members = Math.max(1, state.members);
  const perSa = Math.max(0.5, state.kgPerSa);
  const factor = state.halfSa ? 0.5 : 1;
  const totalKg = Math.round(members * perSa * factor * 100) / 100;
  const totalMoney = Math.round(totalKg * Math.max(0, state.pricePerKg) * 100) / 100;
  return { totalKg, totalMoney };
}

/* ------------------------------------------------------------------ */
/* ميزان الشهر: محاسبة أسبوعية تأملية (لا فتاوى)                        */
/* ------------------------------------------------------------------ */

export const MIZAN_WEEKS: readonly { id: string; label: string }[] = [
  { id: 'w1', label: 'الأسبوع الأول' },
  { id: 'w2', label: 'الأسبوع الثاني' },
  { id: 'w3', label: 'الأسبوع الثالث' },
  { id: 'w4', label: 'الأسبوع الرابع' },
];

export interface MizanQuestion {
  id: string;
  text: string;
}

export const MIZAN_QUESTIONS: MizanQuestion[] = [
  { id: 'm1', text: 'هل كان صيامي هذا الأسبوع كاملًا وبلا تهاون؟' },
  { id: 'm2', text: 'ما أحسنُ أوقاتي مع القرآن هذا الأسبوع؟' },
  { id: 'm3', text: 'هل بادرت بصدقةٍ أو إحسانٍ نفع به غيري؟' },
  { id: 'm4', text: 'هل حفظت لساني عن الغيبة والجدال؟' },
  { id: 'm5', text: 'ما العمل الذي أريد أن أستمر عليه بعد رمضان؟' },
];

export const MIZAN_SCORE_LABELS: readonly string[] = [
  'بحاجة إلى عمل',
  'حاولت قدر طاقتي',
  'جيد بحمد الله',
  'ما شاء الله، بلا تهاون',
];

export const MIZAN_INTRO =
  'محاسبة أسبوعية قصيرة لنفسك مع الله — تأملٌ وصلاح، بلا فتاوى ولا أحكام؛ فأنت أقرب الناس إلى أحوالك.';
