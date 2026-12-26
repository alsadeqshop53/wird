import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpLeft,
  BookHeart,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  Layers,
  LayoutGrid,
  Plus,
  RotateCw,
  Search,
  Shuffle,
  Sparkles,
  Star,
  Volume2,
  VolumeX,
  Wand2,
} from 'lucide-react';
import { ALLAH_NAME_THEMES } from '../data/duasMasterData';
import {
  getNameOfAllahGuidance,
  NAMES_OF_ALLAH,
} from '../data/namesOfAllahData';
import type { AllahNameThemeKey } from '../types/wird';
import { speakArabicText, stopArabicSpeech } from '../utils/arabicSpeech';
import { downloadDhikrOrNameCardPng } from '../utils/dhikrCardImageExport';
import {
  composeDuaWithAllahNames,
  getNamesByTheme,
} from '../utils/duasMasterLogic';
import {
  getDailyNameIndex,
  normalizeArabicForSearch,
} from '../utils/islamicToolsLogic';
import { formatDuaOrDhikrForShare } from '../utils/shareUtils';
import { formatArabicNumber } from '../utils/wirdLogic';
import { WhatsAppShareButton } from './WhatsAppShareButton';

interface NamesOfAllahMasterSectionProps {
  todayCairo: string;
  reflectedNameNumbers: number[];
  favoriteNameNumbers: number[];
  onToggleReflectedName: (num: number) => void;
  onToggleFavoriteName: (num: number) => void;
  onSaveComposedDuaToJournal?: (duaText: string) => void;
  onJumpToDuasSection?: () => void;
}

const QUICK_NEEDS = [
  'الرزق الحلال والبركة في المال والأهل',
  'الشفاء العاجل والعافية التامة',
  'تيسير أمري وانشراح صدري وزوال همّي',
  'الهداية والثبات وحسن الخاتمة',
  'حفظ أهلي وأحبتي من كل سوء',
];

export const NamesOfAllahMasterSection: React.FC<
  NamesOfAllahMasterSectionProps
> = ({
  todayCairo,
  reflectedNameNumbers,
  favoriteNameNumbers,
  onToggleReflectedName,
  onToggleFavoriteName,
  onSaveComposedDuaToJournal,
  onJumpToDuasSection,
}) => {
  const [viewMode, setViewMode] = useState<'grid' | 'flashcards'>('grid');
  const [activeTheme, setActiveTheme] = useState<'all' | AllahNameThemeKey>('all');
  const [namesSearch, setNamesSearch] = useState('');
  const [namesFilter, setNamesFilter] = useState<
    'all' | 'favorites' | 'reflected' | 'remaining'
  >('all');

  // Dua Builder state (1-3 Names + personal need)
  const [builderOpen, setBuilderOpen] = useState(true);
  const [builderSelectedNumbers, setBuilderSelectedNumbers] = useState<number[]>([
    17, 18,
  ]); // الرزّاق، الفتّاح
  const [builderNeed, setBuilderNeed] = useState('');
  const [savedToJournalToast, setSavedToJournalToast] = useState(false);

  // Flashcards state
  const [flashcardIndex, setFlashcardIndex] = useState(0);
  const [flashcardFlipped, setFlashcardFlipped] = useState(false);

  // Quiz state
  const [namesQuizOpen, setNamesQuizOpen] = useState(false);
  const [namesQuizSeed, setNamesQuizSeed] = useState(0);
  const [namesQuizIndex, setNamesQuizIndex] = useState(0);
  const [namesQuizSelected, setNamesQuizSelected] = useState<number | null>(null);
  const [namesQuizScore, setNamesQuizScore] = useState(0);

  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      stopArabicSpeech();
    };
  }, []);

  const dailyName = useMemo(() => {
    const idx = getDailyNameIndex(todayCairo, NAMES_OF_ALLAH.length);
    return NAMES_OF_ALLAH[idx] ?? NAMES_OF_ALLAH[0];
  }, [todayCairo]);

  const dailyGuidance = useMemo(
    () => getNameOfAllahGuidance(dailyName),
    [dailyName]
  );

  const reflectedPct = Math.round(
    (reflectedNameNumbers.length / NAMES_OF_ALLAH.length) * 100
  );

  const themeScopedNumbers = useMemo(() => {
    if (activeTheme === 'all') return null;
    return new Set(getNamesByTheme(NAMES_OF_ALLAH, activeTheme).map((n) => n.number));
  }, [activeTheme]);

  const filteredNames = useMemo(() => {
    const q = normalizeArabicForSearch(namesSearch);
    return NAMES_OF_ALLAH.filter((item) => {
      if (themeScopedNumbers && !themeScopedNumbers.has(item.number)) {
        return false;
      }
      if (
        namesFilter === 'favorites' &&
        !favoriteNameNumbers.includes(item.number)
      ) {
        return false;
      }
      if (
        namesFilter === 'reflected' &&
        !reflectedNameNumbers.includes(item.number)
      ) {
        return false;
      }
      if (
        namesFilter === 'remaining' &&
        reflectedNameNumbers.includes(item.number)
      ) {
        return false;
      }
      if (!q) return true;
      return (
        normalizeArabicForSearch(item.name).includes(q) ||
        normalizeArabicForSearch(item.meaning).includes(q)
      );
    });
  }, [
    themeScopedNumbers,
    namesFilter,
    favoriteNameNumbers,
    reflectedNameNumbers,
    namesSearch,
  ]);

  const flashcardList = filteredNames.length > 0 ? filteredNames : NAMES_OF_ALLAH;
  const activeFlashcard =
    flashcardList[Math.min(flashcardIndex, flashcardList.length - 1)] ??
    NAMES_OF_ALLAH[0];
  const activeFlashcardGuidance = useMemo(
    () => getNameOfAllahGuidance(activeFlashcard),
    [activeFlashcard]
  );

  const builderSelectedNameItems = useMemo(
    () =>
      builderSelectedNumbers
        .map((num) => NAMES_OF_ALLAH.find((n) => n.number === num))
        .filter((v): v is (typeof NAMES_OF_ALLAH)[number] => Boolean(v)),
    [builderSelectedNumbers]
  );

  const composedDuaText = useMemo(
    () => composeDuaWithAllahNames(builderSelectedNameItems, builderNeed),
    [builderSelectedNameItems, builderNeed]
  );

  const namesQuizQuestions = useMemo(() => {
    const startOffset = (namesQuizSeed * 17) % NAMES_OF_ALLAH.length;
    return Array.from({ length: 5 }, (_, i) => {
      const targetIdx = (startOffset + i * 19) % NAMES_OF_ALLAH.length;
      const correct = NAMES_OF_ALLAH[targetIdx];
      const distractors = [1, 2, 3].map(
        (step) => NAMES_OF_ALLAH[(targetIdx + step * 11) % NAMES_OF_ALLAH.length]
      );
      const options = [correct, ...distractors].sort(
        (a, b) => ((a.number * 7 + i) % 13) - ((b.number * 7 + i) % 13)
      );
      return {
        meaning: correct.meaning,
        correctNumber: correct.number,
        correctName: correct.name,
        options,
      };
    });
  }, [namesQuizSeed]);

  const currentQuizQ = namesQuizQuestions[namesQuizIndex];
  const quizFinished = namesQuizIndex >= namesQuizQuestions.length;
  const isDailyReflected = reflectedNameNumbers.includes(dailyName.number);
  const isDailyFav = favoriteNameNumbers.includes(dailyName.number);

  const handleToggleBuilderName = (num: number) => {
    setBuilderSelectedNumbers((prev) => {
      if (prev.includes(num)) {
        return prev.length > 1 ? prev.filter((n) => n !== num) : prev;
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), num];
      }
      return [...prev, num];
    });
  };

  const handleSpeakToggle = (id: string, text: string) => {
    if (speakingId === id) {
      stopArabicSpeech();
      setSpeakingId(null);
      return;
    }
    const ok = speakArabicText(text, {
      onEnd: () => setSpeakingId((cur) => (cur === id ? null : cur)),
      onError: () => setSpeakingId((cur) => (cur === id ? null : cur)),
    });
    if (ok) setSpeakingId(id);
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard?.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((cur) => (cur === id ? null : cur));
      }, 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleSaveComposedToJournal = () => {
    if (!onSaveComposedDuaToJournal) return;
    onSaveComposedDuaToJournal(composedDuaText);
    setSavedToJournalToast(true);
    window.setTimeout(() => setSavedToJournalToast(false), 2400);
  };

  return (
    <div className="space-y-4">
      {/* Unified Quick Return to Duas Encyclopedia */}
      {onJumpToDuasSection && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#E5DEC9] bg-white px-4 py-2.5 dark:border-white/10 dark:bg-[#111F1C]">
          <span className="text-xs font-semibold text-[#586A63] dark:text-[#98ACA5]">
            أسماء الله الحسنى · «وَلِلَّهِ الْأَسْمَاءُ الْحُسْنَى فَادْعُوهُ بِهَا»
          </span>
          <button
            type="button"
            onClick={onJumpToDuasSection}
            className="inline-flex min-h-[36px] items-center gap-1 text-xs font-bold text-[#14533D] hover:underline dark:text-[#E5C66F]"
          >
            <span>الانتقال لموسوعة الأدعية</span>
            <ArrowUpLeft className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Reflection & Memorization Progress Banner */}
      <section className="sanctuary-card rounded-3xl p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p
              data-testid="names-progress-count"
              className="text-sm font-bold text-[#14533D] tabular-nums dark:text-[#E9CE78]"
            >
              تأمّلت وتدبّرت {formatArabicNumber(reflectedNameNumbers.length)} من ٩٩ اسماً ({formatArabicNumber(reflectedPct)}٪)
            </p>
            <p className="mt-0.5 text-xs text-[#5B6B65] dark:text-[#9EB0AA]">
              «إِنَّ لِلَّهِ تِسْعَةً وَتِسْعِينَ اسْماً مِائَةً إِلَّا وَاحِداً، مَنْ أَحْصَاهَا دَخَلَ الْجَنَّةَ» — متفق عليه
            </p>
          </div>
          <span className="text-xs font-semibold text-[#5B6B65] tabular-nums dark:text-[#9EB0AA]">
            المفضلة: {formatArabicNumber(favoriteNameNumbers.length)}
          </span>
        </div>
        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#EAE4D8] dark:bg-[#0A1412]">
          <div
            className={`h-full rounded-full transition-[width] duration-200 ${
              reflectedPct === 100
                ? 'bg-[#2E9E6B]'
                : 'bg-[#14533D] dark:bg-[#D4AF37]'
            }`}
            style={{ width: `${reflectedPct}%` }}
          />
        </div>
      </section>

      {/* Name of the Day Card */}
      <section className="sanctuary-card rounded-3xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold text-[#124E39] dark:text-[#E5C66F]">
            اسم اليوم للتأمل والدعاء به ({formatArabicNumber(dailyName.number)} من ٩٩)
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() =>
                handleSpeakToggle(
                  `name-daily-${dailyName.number}`,
                  `${dailyName.name}. ${dailyName.meaning}`
                )
              }
              aria-label={`الاستماع إلى ${dailyName.name}`}
              className="btn-secondary inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3 text-xs font-bold"
            >
              {speakingId === `name-daily-${dailyName.number}` ? (
                <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>استماع</span>
            </button>
            <button
              type="button"
              onClick={() => onToggleReflectedName(dailyName.number)}
              className={`inline-flex min-h-[38px] items-center gap-1 rounded-xl border px-3 text-xs font-bold ${
                isDailyReflected
                  ? 'border-[#2E9E6B]/45 bg-[#2E9E6B]/15 text-[#14533D] dark:text-[#4AD295]'
                  : 'border-[#E5DEC9] bg-white text-[#5B6B65] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#9EB0AA]'
              }`}
            >
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isDailyReflected ? 'تم التدبّر ✓' : 'تحديد كمُتدبَّر'}</span>
            </button>
            <button
              type="button"
              onClick={() => onToggleFavoriteName(dailyName.number)}
              aria-label={isDailyFav ? 'إزالة من المفضلة' : 'إضافة للمفضلة'}
              className={`flex h-9 w-9 items-center justify-center rounded-xl border border-[#E5DEC9] dark:border-white/10 ${
                isDailyFav ? 'text-[#D4AF37]' : 'text-[#5B6B65] dark:text-[#9EB0AA]'
              }`}
            >
              <Star
                className="h-4 w-4"
                fill={isDailyFav ? 'currentColor' : 'none'}
                aria-hidden="true"
              />
            </button>
            <button
              type="button"
              onClick={() =>
                downloadDhikrOrNameCardPng({
                  badge: 'من أسماء الله الحسنى',
                  title: dailyName.name,
                  mainText: dailyName.meaning,
                  subtitle: `الدعاء به: ${dailyGuidance.howToDua}`,
                  filePrefix: `allah-name-${dailyName.number}`,
                })
              }
              aria-label={`حفظ بطاقة ${dailyName.name} كصورة`}
              className="btn-secondary inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3 text-xs font-bold"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>PNG</span>
            </button>
            <button
              type="button"
              data-testid="names-quiz-toggle-btn"
              onClick={() => {
                setNamesQuizOpen((prev) => !prev);
                setNamesQuizIndex(0);
                setNamesQuizSelected(null);
                setNamesQuizScore(0);
              }}
              className="btn-secondary inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3 text-xs font-bold"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#C9A033]" aria-hidden="true" />
              <span>
                {namesQuizOpen ? 'إغلاق الاختبار' : 'اختبار (٥ أسئلة)'}
              </span>
            </button>
            <WhatsAppShareButton
              variant="compact"
              label="واتساب"
              ariaLabel={`مشاركة اسم الله ${dailyName.name} على واتساب`}
              text={formatDuaOrDhikrForShare({
                title: `من أسماء الله الحسنى: ${dailyName.name}`,
                text: `${dailyName.meaning}\n\nكيف أدعو به: ${dailyGuidance.howToDua}`,
                sourceOrVirtue:
                  'وَلِلَّهِ الْأَسْمَاءُ الْحُسْنَى فَادْعُوهُ بِهَا',
              })}
            />
          </div>
        </div>
        <p className="font-quran mt-3 text-3xl font-bold text-[#124E39] sm:text-4xl dark:text-[#E9CE78]">
          {dailyName.name}
        </p>
        <p className="mt-2 text-sm leading-relaxed text-[#16221E] dark:text-[#F3EFE6]">
          {dailyName.meaning}
        </p>

        <div className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <div className="rounded-2xl border border-[#D4AF37]/30 bg-[#FBF7EC] p-3.5 dark:bg-[#0B1815]">
            <p className="text-[11px] font-bold text-[#124E39] dark:text-[#E5C66F]">
              كيف أدعو الله بهذا الاسم؟
            </p>
            <p className="font-quran mt-1 text-base leading-[1.9] text-[#15241F] dark:text-[#F4EFE4]">
              {dailyGuidance.howToDua}
            </p>
          </div>
          <div className="rounded-2xl border border-[#E6DEC8] bg-[#FBF8F1] p-3.5 dark:border-white/10 dark:bg-[#0B1815]">
            <p className="text-[11px] font-bold text-[#124E39] dark:text-[#6EE7A8]">
              أثره العملي في حياتي
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#15241F] dark:text-[#D5DFDB]">
              {dailyGuidance.lifeImpact}
            </p>
          </div>
        </div>
      </section>

      {/* Interactive 5-Question Quiz */}
      {namesQuizOpen && (
        <section
          data-testid="names-quick-quiz"
          className="sanctuary-card animate-panel-enter rounded-3xl border-[#D4AF37]/40 p-5 sm:p-6"
        >
          {quizFinished ? (
            <div className="space-y-3 py-2 text-center">
              <p className="text-base font-bold text-[#124E39] dark:text-[#E9CE78]">
                أتممت الاختبار السريع لأسماء الله الحسنى!
              </p>
              <p className="text-2xl font-bold text-[#15241F] tabular-nums dark:text-[#F4EFE4]">
                النتيجة: {formatArabicNumber(namesQuizScore)} من ٥
              </p>
              <div className="flex justify-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setNamesQuizSeed((s) => s + 1);
                    setNamesQuizIndex(0);
                    setNamesQuizSelected(null);
                    setNamesQuizScore(0);
                  }}
                  className="btn-primary min-h-[44px] rounded-xl px-5 text-xs font-bold"
                >
                  جولة جديدة بـ ٥ أسماء أخرى
                </button>
                <button
                  type="button"
                  onClick={() => setNamesQuizOpen(false)}
                  className="btn-secondary min-h-[44px] rounded-xl px-4 text-xs font-bold"
                >
                  إغلاق
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-bold text-[#124E39] dark:text-[#E5C66F]">
                  أيّ اسمٍ من أسماء الله الحسنى يدل على هذا المعنى؟
                </span>
                <span className="font-semibold text-[#586A63] tabular-nums dark:text-[#98ACA5]">
                  سؤال {formatArabicNumber(namesQuizIndex + 1)} / ٥
                </span>
              </div>

              <p className="rounded-2xl bg-[#FBF8F1] p-4 text-sm font-semibold leading-relaxed text-[#15241F] dark:bg-[#0B1815] dark:text-[#F4EFE4]">
                «{currentQuizQ.meaning}»
              </p>

              <div className="grid grid-cols-2 gap-2.5">
                {currentQuizQ.options.map((opt) => {
                  const isSelected = namesQuizSelected === opt.number;
                  const isCorrect = opt.number === currentQuizQ.correctNumber;
                  const showFeedback = namesQuizSelected !== null;
                  return (
                    <button
                      key={opt.number}
                      type="button"
                      disabled={showFeedback}
                      onClick={() => {
                        setNamesQuizSelected(opt.number);
                        if (isCorrect) setNamesQuizScore((s) => s + 1);
                      }}
                      className={`font-quran min-h-[50px] rounded-2xl border px-3 py-2.5 text-lg font-bold transition-colors ${
                        showFeedback && isCorrect
                          ? 'border-[#2E9E6B] bg-[#2E9E6B]/18 text-[#124E39] dark:text-[#6EE7A8]'
                          : showFeedback && isSelected && !isCorrect
                            ? 'border-rose-500 bg-rose-500/15 text-rose-700 dark:text-rose-300'
                            : 'btn-secondary'
                      }`}
                    >
                      {opt.name}
                    </button>
                  );
                })}
              </div>

              {namesQuizSelected !== null && (
                <div className="flex items-center justify-between gap-2 pt-1">
                  <span className="text-xs font-bold text-[#124E39] dark:text-[#E9CE78]">
                    {namesQuizSelected === currentQuizQ.correctNumber
                      ? 'أحسنت! إجابة صحيحة ✓'
                      : `الإجابة الصحيحة: ${currentQuizQ.correctName}`}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setNamesQuizIndex((i) => i + 1);
                      setNamesQuizSelected(null);
                    }}
                    className="btn-primary min-h-[40px] rounded-xl px-4 text-xs font-bold"
                  >
                    {namesQuizIndex === 4 ? 'عرض النتيجة' : 'السؤال التالي ←'}
                  </button>
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* 99 Names Dua Builder (مُنشئ الدعاء بأسماء الله الحسنى) */}
      <section
        data-testid="names-dua-builder"
        className="sanctuary-card rounded-3xl p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="icon-tile h-10 w-10 shrink-0">
              <Wand2 className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-sm font-bold text-[#15241F] sm:text-base dark:text-[#F4EFE4]">
                مُنشئ الدعاء بأسماء الله الحسنى
              </h3>
              <p className="text-xs text-[#586A63] dark:text-[#98ACA5]">
                اختر من ١ إلى ٣ أسماء مناسبة لحاجتك واكتب مطلبك ليُصاغ لك دعاءٌ بآداب السنة
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setBuilderOpen((v) => !v)}
            className="btn-secondary min-h-[38px] rounded-xl px-3 text-xs font-bold"
          >
            {builderOpen ? 'طي المنشئ' : 'فتح المنشئ'}
          </button>
        </div>

        {builderOpen && (
          <div className="mt-4 space-y-3.5 border-t border-[#E6DEC8]/80 pt-4 dark:border-white/10">
            {/* Selected Names Preview */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-bold text-[#586A63] dark:text-[#98ACA5]">
                الأسماء المختارة ({formatArabicNumber(builderSelectedNumbers.length)} / ٣):
              </span>
              {builderSelectedNumbers.map((num) => {
                const found = NAMES_OF_ALLAH.find((n) => n.number === num);
                if (!found) return null;
                return (
                  <button
                    key={num}
                    type="button"
                    onClick={() => handleToggleBuilderName(num)}
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-xl bg-[#14533D] px-3 text-xs font-bold text-white dark:bg-[#D4AF37] dark:text-[#0A1412]"
                  >
                    <span>{found.name}</span>
                    {builderSelectedNumbers.length > 1 && (
                      <span className="opacity-75">×</span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Quick Suggested Need Presets */}
            <div className="space-y-2">
              <input
                type="text"
                data-testid="names-builder-need-input"
                value={builderNeed}
                onChange={(e) => setBuilderNeed(e.target.value)}
                placeholder="اكتب حاجتك هنا (مثال: أن تشرح صدري وتفتح لي أبواب الرزق)..."
                maxLength={220}
                className="min-h-[44px] w-full rounded-xl border border-[#E4DAC2] bg-[#FBF8F1] px-3.5 text-sm text-[#15241F] dark:border-white/15 dark:bg-[#0B1815] dark:text-[#F4EFE4]"
              />
              <div className="flex flex-wrap gap-1.5">
                {QUICK_NEEDS.map((need) => (
                  <button
                    key={need}
                    type="button"
                    onClick={() => setBuilderNeed(need)}
                    className="min-h-[32px] rounded-xl border border-[#E5DEC9] bg-white px-2.5 text-[11px] font-semibold text-[#586A63] hover:border-[#14533D] dark:border-white/10 dark:bg-[#111F1C] dark:text-[#98ACA5]"
                  >
                    {need}
                  </button>
                ))}
              </div>
            </div>

            {/* Composed Dua Box */}
            <div className="rounded-2xl border border-[#D4AF37]/40 bg-[#FBF7EC] p-4 dark:border-[#D4AF37]/25 dark:bg-[#0B1815]">
              <p
                data-testid="names-composed-dua-preview"
                className="font-quran text-lg leading-[2.05] text-[#15241F] dark:text-[#F4EFE4]"
              >
                {composedDuaText}
              </p>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#E6DEC8]/80 pt-3 dark:border-white/10">
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleSpeakToggle('composed-dua', composedDuaText)}
                    className="btn-secondary inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3 text-xs font-bold"
                  >
                    {speakingId === 'composed-dua' ? (
                      <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>استماع</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleCopy('composed-dua', composedDuaText)}
                    className="btn-secondary inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3 text-xs font-bold"
                  >
                    {copiedId === 'composed-dua' ? (
                      <Check className="h-3.5 w-3.5 text-[#2E9E6B]" aria-hidden="true" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>{copiedId === 'composed-dua' ? 'نُسخ' : 'نسخ'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      downloadDhikrOrNameCardPng({
                        badge: 'دعاء بأسماء الله الحسنى',
                        title: builderSelectedNameItems
                          .map((n) => n.name)
                          .join(' · '),
                        mainText: composedDuaText,
                        subtitle: 'وَلِلَّهِ الْأَسْمَاءُ الْحُسْنَى فَادْعُوهُ بِهَا',
                        filePrefix: 'wird-names-dua',
                      })
                    }
                    className="btn-secondary inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3 text-xs font-bold"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>بطاقة صورة</span>
                  </button>

                  <WhatsAppShareButton
                    variant="compact"
                    label="واتساب"
                    ariaLabel="مشاركة الدعاء على واتساب"
                    text={composedDuaText}
                  />
                </div>

                {onSaveComposedDuaToJournal && (
                  <button
                    type="button"
                    data-testid="names-save-to-journal-btn"
                    onClick={handleSaveComposedToJournal}
                    className="btn-primary inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-4 text-xs font-bold"
                  >
                    <BookHeart className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {savedToJournalToast
                        ? 'حُفظ في دفتر الأدعية ✓'
                        : 'حفظ في دفتر الأدعية'}
                    </span>
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Main 99 Names Explorer: Need-Based Themes + Grid vs Flashcards */}
      <section className="rounded-3xl border border-[#E5DEC9] bg-white p-5 sm:p-6 dark:border-[#D4AF37]/15 dark:bg-[#111F1C]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[#16221E] dark:text-[#F3EFE6]">
              أسماء الله الحسنى (٩٩ اسماً)
            </h2>
            <p className="mt-0.5 text-xs text-[#5B6B65] dark:text-[#9EB0AA]">
              صفّ الأسماء حسب حاجة قلبك الآن، أو تدرّب على حفظها ببطاقات الحفظ التفاعلية
            </p>
          </div>

          <div className="segmented-track grid grid-cols-2 gap-1">
            <button
              type="button"
              data-testid="names-view-grid-btn"
              onClick={() => setViewMode('grid')}
              className={`segmented-tab !min-h-[38px] inline-flex items-center gap-1.5 !px-3 text-xs font-bold ${
                viewMode === 'grid' ? 'segmented-tab-active' : ''
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
              <span>القائمة (٩٩)</span>
            </button>
            <button
              type="button"
              data-testid="names-view-flashcards-btn"
              onClick={() => {
                setViewMode('flashcards');
                setFlashcardIndex(0);
                setFlashcardFlipped(false);
              }}
              className={`segmented-tab !min-h-[38px] inline-flex items-center gap-1.5 !px-3 text-xs font-bold ${
                viewMode === 'flashcards' ? 'segmented-tab-active' : ''
              }`}
            >
              <Layers className="h-3.5 w-3.5" aria-hidden="true" />
              <span>بطاقات الحفظ</span>
            </button>
          </div>
        </div>

        {/* 6 Need-Based Thematic Groupings */}
        <div className="mt-4 flex flex-wrap gap-1.5">
          <button
            type="button"
            data-testid="names-theme-all"
            onClick={() => {
              setActiveTheme('all');
              setFlashcardIndex(0);
              setFlashcardFlipped(false);
            }}
            className={`min-h-[36px] rounded-xl border px-3 text-xs font-bold whitespace-nowrap transition-colors ${
              activeTheme === 'all'
                ? 'border-[#14533D] bg-[#14533D] text-white dark:border-[#D4AF37] dark:bg-[#D4AF37] dark:text-[#0A1412]'
                : 'border-[#E5DEC9] bg-[#FAF8F5] text-[#5B6B65] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#9EB0AA]'
            }`}
          >
            كل الأسماء (٩٩)
          </button>
          {ALLAH_NAME_THEMES.map((theme) => (
            <button
              key={theme.key}
              type="button"
              data-testid={`names-theme-${theme.key}`}
              onClick={() => {
                setActiveTheme(theme.key);
                setFlashcardIndex(0);
                setFlashcardFlipped(false);
              }}
              className={`min-h-[36px] rounded-xl border px-3 text-xs font-bold whitespace-nowrap transition-colors ${
                activeTheme === theme.key
                  ? 'border-[#14533D] bg-[#14533D] text-white dark:border-[#D4AF37] dark:bg-[#D4AF37] dark:text-[#0A1412]'
                  : 'border-[#E5DEC9] bg-[#FAF8F5] text-[#5B6B65] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#9EB0AA]'
              }`}
            >
              {theme.label} ({formatArabicNumber(theme.numbers.length)})
            </button>
          ))}
        </div>

        {/* Search & Status Filters */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { key: 'all', label: 'الكل' },
                {
                  key: 'favorites',
                  label: `المفضلة (${formatArabicNumber(favoriteNameNumbers.length)})`,
                },
                {
                  key: 'reflected',
                  label: `تم تدبّرها (${formatArabicNumber(reflectedNameNumbers.length)})`,
                },
                {
                  key: 'remaining',
                  label: `لم تُتدبّر (${formatArabicNumber(NAMES_OF_ALLAH.length - reflectedNameNumbers.length)})`,
                },
              ] as const
            ).map((chip) => (
              <button
                key={chip.key}
                type="button"
                data-testid={`names-filter-${chip.key}`}
                onClick={() => {
                  setNamesFilter(chip.key);
                  setFlashcardIndex(0);
                  setFlashcardFlipped(false);
                }}
                className={`min-h-[34px] rounded-xl border px-2.5 text-[11px] font-bold transition-colors ${
                  namesFilter === chip.key
                    ? 'border-[#124E39] bg-[#124E39]/12 text-[#124E39] dark:border-[#E5C66F] dark:text-[#E5C66F]'
                    : 'border-[#E5DEC9] bg-[#FAF8F5] text-[#5B6B65] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#9EB0AA]'
                }`}
              >
                {chip.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search
              className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#5B6B65] dark:text-[#9EB0AA]"
              aria-hidden="true"
            />
            <input
              type="text"
              value={namesSearch}
              onChange={(e) => setNamesSearch(e.target.value)}
              placeholder="ابحث باسم أو معنى..."
              aria-label="ابحث في أسماء الله الحسنى"
              className="min-h-[40px] w-full rounded-xl border border-[#E5DEC9] bg-[#FAF8F5] pr-9 pl-3 text-xs text-[#16221E] focus-visible:outline-2 focus-visible:outline-[#D4AF37] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#F3EFE6]"
            />
          </div>
        </div>

        {/* Interactive Flashcards Mode */}
        {viewMode === 'flashcards' ? (
          <div
            data-testid="names-flashcard-stage"
            className="mx-auto mt-5 max-w-xl space-y-4"
          >
            <div className="flex items-center justify-between text-xs text-[#586A63] tabular-nums dark:text-[#98ACA5]">
              <span>
                بطاقة {formatArabicNumber(flashcardIndex + 1)} من{' '}
                {formatArabicNumber(flashcardList.length)}
              </span>
              <button
                type="button"
                onClick={() => {
                  const next = Math.floor(Math.random() * flashcardList.length);
                  setFlashcardIndex(next);
                  setFlashcardFlipped(false);
                }}
                className="inline-flex min-h-[34px] items-center gap-1 rounded-lg px-2.5 font-bold text-[#124E39] hover:bg-black/5 dark:text-[#E5C66F]"
              >
                <Shuffle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>بطاقة عشوائية</span>
              </button>
            </div>

            <button
              type="button"
              data-testid="names-flashcard-flip-btn"
              onClick={() => setFlashcardFlipped((v) => !v)}
              className="flex min-h-[260px] w-full flex-col items-center justify-center rounded-3xl border-2 border-[#D4AF37]/40 bg-[#FBF7EC] p-6 text-center transition-colors hover:border-[#D4AF37] dark:bg-[#0B1815]"
            >
              {!flashcardFlipped ? (
                <>
                  <span className="text-xs font-bold text-[#8C6D1F] tabular-nums dark:text-[#E5C66F]">
                    اسم رقم {formatArabicNumber(activeFlashcard.number)} من ٩٩
                  </span>
                  <p className="font-quran mt-4 text-5xl font-bold text-[#14533D] dark:text-[#E9CE78]">
                    {activeFlashcard.name}
                  </p>
                  <span className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-[#586A63] dark:text-[#98ACA5]">
                    <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>اضغط لقلب البطاقة وإظهار المعنى والدعاء</span>
                  </span>
                </>
              ) : (
                <div className="space-y-3 text-right">
                  <p className="font-quran text-center text-3xl font-bold text-[#14533D] dark:text-[#E9CE78]">
                    {activeFlashcard.name}
                  </p>
                  <p className="text-sm font-semibold leading-relaxed text-[#15241F] dark:text-[#F4EFE4]">
                    {activeFlashcard.meaning}
                  </p>
                  <p className="rounded-xl bg-white/80 p-3 text-xs leading-relaxed text-[#124E39] dark:bg-[#111F1C] dark:text-[#E9CE78]">
                    <strong>كيف أدعو به: </strong>
                    {activeFlashcardGuidance.howToDua}
                  </p>
                  <p className="text-xs leading-relaxed text-[#586A63] dark:text-[#98ACA5]">
                    <strong>أثره العملي: </strong>
                    {activeFlashcardGuidance.lifeImpact}
                  </p>
                </div>
              )}
            </button>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  setFlashcardIndex(
                    (i) => (i - 1 + flashcardList.length) % flashcardList.length
                  );
                  setFlashcardFlipped(false);
                }}
                className="btn-secondary inline-flex min-h-[42px] items-center gap-1 rounded-xl px-4 text-xs font-bold"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
                <span>السابق</span>
              </button>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    handleSpeakToggle(
                      `flash-${activeFlashcard.number}`,
                      `${activeFlashcard.name}. ${activeFlashcard.meaning}`
                    )
                  }
                  className="btn-secondary inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold"
                >
                  <Volume2 className="h-4 w-4" aria-hidden="true" />
                  <span>نطق</span>
                </button>
                <button
                  type="button"
                  onClick={() => onToggleReflectedName(activeFlashcard.number)}
                  className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold ${
                    reflectedNameNumbers.includes(activeFlashcard.number)
                      ? 'bg-[#2E9E6B] text-white'
                      : 'btn-secondary'
                  }`}
                >
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {reflectedNameNumbers.includes(activeFlashcard.number)
                      ? 'تم التدبّر ✓'
                      : 'تدبّرته'}
                  </span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  setFlashcardIndex((i) => (i + 1) % flashcardList.length);
                  setFlashcardFlipped(false);
                }}
                className="btn-primary inline-flex min-h-[42px] items-center gap-1 rounded-xl px-4 text-xs font-bold"
              >
                <span>التالي</span>
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        ) : filteredNames.length === 0 ? (
          <p className="mt-6 text-center text-sm text-[#5B6B65] dark:text-[#9EB0AA]">
            لا توجد أسماء مطابقة لهذا التصفية حالياً.
          </p>
        ) : (
          <div
            data-testid="names-of-allah-grid"
            className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3"
          >
            {filteredNames.map((item) => {
              const guidance = getNameOfAllahGuidance(item);
              const isReflected = reflectedNameNumbers.includes(item.number);
              const isFav = favoriteNameNumbers.includes(item.number);
              const inBuilder = builderSelectedNumbers.includes(item.number);
              return (
                <article
                  key={item.number}
                  className={`flex flex-col justify-between rounded-2xl border p-4 transition-colors ${
                    isReflected
                      ? 'border-[#2E9E6B]/40 bg-[#2E9E6B]/8'
                      : 'border-[#E5DEC9] bg-[#FAF8F5] dark:border-white/10 dark:bg-[#0A1412]/70'
                  }`}
                >
                  <div>
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-quran text-2xl font-bold text-[#14533D] dark:text-[#E9CE78]">
                        {item.name}
                      </h3>
                      <span className="text-xs font-semibold text-[#5B6B65] tabular-nums dark:text-[#9EB0AA]">
                        {formatArabicNumber(item.number)}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#15241F] dark:text-[#D5DFDB]">
                      {item.meaning}
                    </p>
                  </div>

                  <div className="mt-3 space-y-1.5 border-t border-[#E5DEC9]/80 pt-2.5 text-[11px] leading-relaxed dark:border-white/10">
                    <p className="text-[#124E39] dark:text-[#E9CE78]">
                      <span className="font-bold">الدعاء به: </span>
                      {guidance.howToDua}
                    </p>
                    <p className="text-[#5B6B65] dark:text-[#9EB0AA]">
                      <span className="font-bold">أثره العملي: </span>
                      {guidance.lifeImpact}
                    </p>

                    <div className="flex items-center justify-between gap-1 pt-2">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          data-testid={`name-reflect-${item.number}`}
                          onClick={() => onToggleReflectedName(item.number)}
                          className={`inline-flex min-h-[34px] items-center gap-1 rounded-lg px-2.5 text-[11px] font-bold transition-colors ${
                            isReflected
                              ? 'bg-[#2E9E6B]/20 text-[#14533D] dark:text-[#4AD295]'
                              : 'border border-[#E5DEC9] bg-white text-[#5B6B65] dark:border-white/10 dark:bg-[#111F1C] dark:text-[#9EB0AA]'
                          }`}
                        >
                          <Check className="h-3 w-3" aria-hidden="true" />
                          <span>{isReflected ? 'تدبّرته ✓' : 'تدبّرته'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            handleToggleBuilderName(item.number);
                            setBuilderOpen(true);
                          }}
                          aria-label={`إضافة ${item.name} لمنشئ الدعاء`}
                          className={`inline-flex min-h-[34px] items-center gap-0.5 rounded-lg px-2 text-[11px] font-bold transition-colors ${
                            inBuilder
                              ? 'bg-[#14533D] text-white dark:bg-[#D4AF37] dark:text-[#0A1412]'
                              : 'border border-[#E5DEC9] bg-white text-[#124E39] dark:border-white/10 dark:bg-[#111F1C] dark:text-[#E5C66F]'
                          }`}
                        >
                          <Plus className="h-3 w-3" aria-hidden="true" />
                          <span>ادعُ به</span>
                        </button>
                      </div>

                      <div className="flex items-center gap-0.5">
                        <button
                          type="button"
                          data-testid={`name-fav-${item.number}`}
                          onClick={() => onToggleFavoriteName(item.number)}
                          aria-label={isFav ? 'إزالة من المفضلة' : 'إضافة للمفضلة'}
                          className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                            isFav
                              ? 'text-[#D4AF37]'
                              : 'text-[#5B6B65] hover:bg-black/5 dark:text-[#9EB0AA]'
                          }`}
                        >
                          <Star
                            className="h-3.5 w-3.5"
                            fill={isFav ? 'currentColor' : 'none'}
                            aria-hidden="true"
                          />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleSpeakToggle(
                              `name-${item.number}`,
                              `${item.name}. ${item.meaning}`
                            )
                          }
                          aria-label={`الاستماع إلى ${item.name}`}
                          className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                            speakingId === `name-${item.number}`
                              ? 'bg-[#14533D] text-white dark:bg-[#D4AF37] dark:text-[#0A1412]'
                              : 'text-[#5B6B65] hover:bg-black/5 dark:text-[#9EB0AA]'
                          }`}
                        >
                          <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            downloadDhikrOrNameCardPng({
                              badge: 'من أسماء الله الحسنى',
                              title: item.name,
                              mainText: item.meaning,
                              subtitle: `الدعاء به: ${guidance.howToDua}`,
                              filePrefix: `allah-name-${item.number}`,
                            })
                          }
                          aria-label={`حفظ بطاقة ${item.name} كصورة`}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-[#5B6B65] hover:bg-black/5 dark:text-[#9EB0AA]"
                        >
                          <Download className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
