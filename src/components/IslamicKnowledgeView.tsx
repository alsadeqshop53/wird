import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  Bookmark,
  BookOpenCheck,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  GraduationCap,
  HelpCircle,
  MessageSquareQuote,
  NotebookPen,
  RotateCcw,
  Search,
  Sparkles,
  X,
  XCircle,
} from 'lucide-react';
import type { AdabCategoryKey } from '../data/adabMuslimData';
import type { GemShelfKey } from '../data/hadithGemsAndShamailData';
import {
  KNOWLEDGE_LESSONS,
  KNOWLEDGE_TRACKS,
} from '../data/islamicKnowledgeLessons';
import {
  ISLAMIC_QA_BANK,
  KNOWLEDGE_QUIZ_QUESTIONS,
  QA_CATEGORIES,
} from '../data/islamicKnowledgeQAAndQuiz';
import { WORSHIP_GUIDES } from '../data/worshipGuideData';
import type {
  KnowledgeProgress,
  KnowledgeQuizQuestion,
  KnowledgeSectionKey,
  KnowledgeTrackKey,
  QACategoryKey,
} from '../types/wird';
import { normalizeArabicForSearch } from '../utils/islamicToolsLogic';
import {
  getDailyKnowledgeWird,
  searchKnowledgeInternal,
  type EncyclopediaSubTab,
  type KnowledgeInternalSearchHit,
} from '../utils/knowledgeMasterLogic';
import {
  formatKnowledgeLessonForShare,
  formatKnowledgeQaForShare,
} from '../utils/shareUtils';
import { formatArabicNumber } from '../utils/wirdLogic';
import { AdabMuslimView } from './AdabMuslimView';
import { HadithGemsView } from './HadithGemsView';
import { KaffarahGuideAndCalcCard } from './KaffarahGuideAndCalcCard';
import { KnowledgeEncyclopediaView } from './KnowledgeEncyclopediaView';
import { NawawiHadithsView } from './NawawiHadithsView';
import { SectionSanctuaryHero } from './SectionSanctuaryHero';
import { SeerahAndSunnahView } from './SeerahAndSunnahView';
import { StoriesLibraryView } from './StoriesLibraryView';
import { SujudSahwWizardCard } from './SujudSahwWizardCard';
import { WhatsAppShareButton } from './WhatsAppShareButton';

export interface KnowledgeJumpRequest {
  section: KnowledgeSectionKey;
  track?: KnowledgeTrackKey;
  lessonId?: string;
  guideId?: string;
  qaQuery?: string;
  gemShelf?: GemShelfKey;
  adabCategory?: AdabCategoryKey | 'all';
  seerahSubTab?: 'timeline' | 'sunnahs' | 'flashcards';
  encyclopediaSubTab?: EncyclopediaSubTab;
  nonce: number;
}

interface IslamicKnowledgeViewProps {
  progress: KnowledgeProgress;
  displayName?: string;
  todayDateKey?: string;
  /** سلم الصفحات المستقلة: عند تمريره تصبح الصفحة قسمًا واحدًا بلا تبويبات */
  lockedSection?: KnowledgeSectionKey;
  onToggleLessonCompleted: (lessonId: string) => void;
  onToggleBookmarkQa: (qaId: string) => void;
  onRecordQuizResult: (scorePct: number) => void;
  onToggleStudiedHadith: (hadithNumber: number) => void;
  onToggleReadStory: (storyId: string) => void;
  onToggleReadGem: (gemId: string) => void;
  onToggleReadAdab: (adabId: string) => void;
  onTogglePracticedSunnah: (sunnahId: string) => void;
  onTogglePracticedVirtue?: (virtueId: string) => void;
  onSaveLessonNote?: (lessonId: string, note: string) => void;
  knowledgeJump?: KnowledgeJumpRequest | null;
}

interface QuizWrongEntry {
  question: KnowledgeQuizQuestion;
  chosenIndex: number;
}

export const IslamicKnowledgeView: React.FC<IslamicKnowledgeViewProps> = ({
  progress,
  displayName = '',
  todayDateKey = '2026-01-01',
  onToggleLessonCompleted,
  onToggleBookmarkQa,
  onRecordQuizResult,
  onToggleStudiedHadith,
  onToggleReadStory,
  onToggleReadGem,
  onToggleReadAdab,
  onTogglePracticedSunnah,
  onTogglePracticedVirtue,
  onSaveLessonNote,
  knowledgeJump,
  lockedSection,
}) => {
  const [section, setSection] = useState<KnowledgeSectionKey>('lessons');
  const effectiveSection = lockedSection ?? section;
  const [activeTrack, setActiveTrack] = useState<KnowledgeTrackKey>('aqeedah');
  const [expandedLessonId, setExpandedLessonId] = useState<string>(
    KNOWLEDGE_LESSONS[0]?.id ?? 'aq-1'
  );
  const [activeWorshipId, setActiveWorshipId] = useState<string>(
    WORSHIP_GUIDES[0]?.id ?? 'wudu'
  );
  const [gemShelfOverride, setGemShelfOverride] = useState<GemShelfKey>('qudsi');
  const [adabCatOverride, setAdabCatOverride] = useState<
    AdabCategoryKey | 'all'
  >('all');
  const [seerahSubTabOverride, setSeerahSubTabOverride] = useState<
    'timeline' | 'sunnahs' | 'flashcards'
  >('timeline');
  const [encyclopediaSubTabOverride, setEncyclopediaSubTabOverride] =
    useState<EncyclopediaSubTab>('mistakes');

  // Unified internal search & daily knowledge wird state
  const [internalSearch, setInternalSearch] = useState('');
  const [dailyWirdExpanded, setDailyWirdExpanded] = useState(true);

  // Personal lesson note drafts
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [savedNoteId, setSavedNoteId] = useState<string | null>(null);

  // Q&A Bank state
  const [qaFilter, setQaFilter] = useState<QACategoryKey | 'all' | 'saved'>('all');
  const [qaSearch, setQaSearch] = useState('');
  const [expandedQaId, setExpandedQaId] = useState<string | null>(
    ISLAMIC_QA_BANK[0]?.id ?? null
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Interactive Quiz state (with mistake review & retry-wrong mode)
  const [quizTrackFilter, setQuizTrackFilter] = useState<
    KnowledgeTrackKey | 'all'
  >('all');
  const [customQuizSubset, setCustomQuizSubset] = useState<
    KnowledgeQuizQuestion[] | null
  >(null);
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongAnswers, setWrongAnswers] = useState<QuizWrongEntry[]>([]);
  const [quizFinished, setQuizFinished] = useState(false);

  const dailyWird = useMemo(
    () => getDailyKnowledgeWird(todayDateKey),
    [todayDateKey]
  );

  const unifiedHits = useMemo(
    () => searchKnowledgeInternal(internalSearch, 14),
    [internalSearch]
  );

  useEffect(() => {
    if (!knowledgeJump || knowledgeJump.nonce <= 0) return;
    if (!lockedSection) {
      setSection(knowledgeJump.section);
    }
    if (knowledgeJump.track) {
      setActiveTrack(knowledgeJump.track);
      if (knowledgeJump.lessonId) {
        setExpandedLessonId(knowledgeJump.lessonId);
      } else {
        const first = KNOWLEDGE_LESSONS.find(
          (l) => l.track === knowledgeJump.track
        );
        if (first) setExpandedLessonId(first.id);
      }
    }
    if (knowledgeJump.guideId) {
      setActiveWorshipId(knowledgeJump.guideId);
    }
    if (typeof knowledgeJump.qaQuery === 'string') {
      setQaFilter('all');
      setQaSearch(knowledgeJump.qaQuery);
    }
    if (knowledgeJump.gemShelf) {
      setGemShelfOverride(knowledgeJump.gemShelf);
    }
    if (knowledgeJump.adabCategory) {
      setAdabCatOverride(knowledgeJump.adabCategory);
    }
    if (knowledgeJump.seerahSubTab) {
      setSeerahSubTabOverride(knowledgeJump.seerahSubTab);
    }
    if (knowledgeJump.encyclopediaSubTab) {
      setEncyclopediaSubTabOverride(knowledgeJump.encyclopediaSubTab);
    }
  }, [knowledgeJump, lockedSection]);

  const totalLessons = KNOWLEDGE_LESSONS.length;
  const completedCount = progress.completedLessonIds.filter((id) =>
    KNOWLEDGE_LESSONS.some((l) => l.id === id)
  ).length;
  const masteryPct =
    totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

  const trackLessons = useMemo(
    () =>
      KNOWLEDGE_LESSONS.filter((l) => l.track === activeTrack).sort(
        (a, b) => a.order - b.order
      ),
    [activeTrack]
  );

  const activeTrackMeta = useMemo(
    () => KNOWLEDGE_TRACKS.find((t) => t.key === activeTrack) ?? KNOWLEDGE_TRACKS[0],
    [activeTrack]
  );

  const filteredQaItems = useMemo(() => {
    const qNorm = normalizeArabicForSearch(qaSearch);
    return ISLAMIC_QA_BANK.filter((item) => {
      if (qaFilter === 'saved' && !progress.bookmarkedQaIds.includes(item.id)) {
        return false;
      }
      if (qaFilter !== 'all' && qaFilter !== 'saved' && item.category !== qaFilter) {
        return false;
      }
      if (!qNorm) return true;
      const haystack = normalizeArabicForSearch(
        `${item.question} ${item.shortAnswer} ${item.detailedAnswer} ${item.evidence}`
      );
      return haystack.includes(qNorm);
    });
  }, [progress.bookmarkedQaIds, qaFilter, qaSearch]);

  const quizQuestions = useMemo(() => {
    if (customQuizSubset && customQuizSubset.length > 0) {
      return customQuizSubset;
    }
    if (quizTrackFilter === 'all') return KNOWLEDGE_QUIZ_QUESTIONS;
    return KNOWLEDGE_QUIZ_QUESTIONS.filter((q) => q.track === quizTrackFilter);
  }, [customQuizSubset, quizTrackFilter]);

  const currentQuizQuestion = quizQuestions[quizIndex] ?? quizQuestions[0];

  const handleSelectTrack = (track: KnowledgeTrackKey) => {
    setActiveTrack(track);
    const first = KNOWLEDGE_LESSONS.find((l) => l.track === track);
    if (first) setExpandedLessonId(first.id);
  };

  const handleOpenInternalHit = (hit: KnowledgeInternalSearchHit) => {
    setSection(hit.section);
    if (hit.track) setActiveTrack(hit.track);
    if (hit.lessonId) setExpandedLessonId(hit.lessonId);
    if (hit.guideId) setActiveWorshipId(hit.guideId);
    if (typeof hit.qaQuery === 'string') {
      setQaFilter('all');
      setQaSearch(hit.qaQuery);
    }
    if (hit.gemShelf) setGemShelfOverride(hit.gemShelf);
    if (hit.adabCategory) setAdabCatOverride(hit.adabCategory);
    if (hit.seerahSubTab) setSeerahSubTabOverride(hit.seerahSubTab);
    if (hit.encyclopediaSubTab) {
      setEncyclopediaSubTabOverride(hit.encyclopediaSubTab);
    }
    setInternalSearch('');
  };

  const handleCopyText = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Ignore clipboard failures in restricted environments
    }
  };

  const handleResetQuiz = (
    nextTrack: KnowledgeTrackKey | 'all' = quizTrackFilter,
    subset: KnowledgeQuizQuestion[] | null = null
  ) => {
    setQuizTrackFilter(nextTrack);
    setCustomQuizSubset(subset);
    setQuizIndex(0);
    setSelectedOption(null);
    setCorrectCount(0);
    setWrongAnswers([]);
    setQuizFinished(false);
  };

  const handleChooseQuizOption = (idx: number) => {
    if (selectedOption !== null || !currentQuizQuestion) return;
    setSelectedOption(idx);
    if (idx === currentQuizQuestion.correctIndex) {
      setCorrectCount((prev) => prev + 1);
    } else {
      setWrongAnswers((prev) => [
        ...prev,
        { question: currentQuizQuestion, chosenIndex: idx },
      ]);
    }
  };

  const handleNextQuizQuestion = () => {
    if (quizIndex + 1 >= quizQuestions.length) {
      const scorePct = Math.round(
        (correctCount / Math.max(1, quizQuestions.length)) * 100
      );
      setQuizFinished(true);
      onRecordQuizResult(scorePct);
    } else {
      setQuizIndex((prev) => prev + 1);
      setSelectedOption(null);
    }
  };

  const handleSaveNoteForLesson = (lessonId: string) => {
    const val = (
      noteDrafts[lessonId] ??
      progress.lessonNotes?.[lessonId] ??
      ''
    ).trim();
    onSaveLessonNote?.(lessonId, val);
    setSavedNoteId(lessonId);
    window.setTimeout(() => setSavedNoteId(null), 1800);
  };

  return (
    <div
      className="animate-view-enter space-y-6"
      data-testid="islamic-knowledge-view"
    >
      {/* Compact Knowledge Sanctuary Hero with Unified Search & Swipeable Ribbon */}
      <SectionSanctuaryHero
        testId="knowledge-sanctuary-hero"
        eyebrow="زاد العلم الشرعي · مدرسة المسلم"
        title="وقل ربّ زدني علمًا"
        subtitle="موسوعة شرعية موثّقة تعمل دون اتصال لتفقه دينك وتُحسن عبادتك ومعاملاتك."
        metaItems={[
          `${formatArabicNumber(totalLessons)} درسًا`,
          `${formatArabicNumber(ISLAMIC_QA_BANK.length)} مسألة`,
          `${formatArabicNumber(KNOWLEDGE_QUIZ_QUESTIONS.length)} سؤال اختبار`,
          `أعلى درجة ${formatArabicNumber(progress.bestQuizScorePct)}٪`,
        ]}
        ring={{
          percentage: masteryPct,
          valueLabel: `${formatArabicNumber(masteryPct)}٪`,
          caption: 'إتقان المنهج',
          subcaption: `${formatArabicNumber(completedCount)} / ${formatArabicNumber(totalLessons)}`,
        }}
        primaryAction={{
          label: section === 'quiz' ? 'تصفّح المسارات' : 'اختبر علمك الآن',
          icon: <GraduationCap className="h-4 w-4" aria-hidden="true" />,
          testId: 'knowledge-hero-primary-btn',
          onClick: () =>
            setSection((cur) => (cur === 'quiz' ? 'lessons' : 'quiz')),
        }}
        extraSlot={
          <div className="space-y-2">
            <span data-testid="knowledge-mastery-pct" className="sr-only">
              {formatArabicNumber(masteryPct)}٪
            </span>
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#5B6B65] dark:text-[#9EB0AA]"
                aria-hidden="true"
              />
              <input
                type="search"
                data-testid="knowledge-unified-search"
                value={internalSearch}
                onChange={(e) => setInternalSearch(e.target.value)}
                placeholder="ابحث في زاد العلم: التجويد، المواريث، خطأ شائع، الأنبياء..."
                aria-label="بحث موحّد داخل زاد العلم"
                className="min-h-[40px] w-full rounded-xl border border-[#DFD5BC] bg-white/90 pr-9 pl-9 text-xs sm:text-sm text-[#16221E] focus-visible:outline-2 focus-visible:outline-[#D4AF37] dark:border-white/12 dark:bg-[#0A1714]/90 dark:text-[#F3EFE6]"
              />
              {internalSearch.trim().length > 0 && (
                <button
                  type="button"
                  aria-label="مسح البحث الداخلي"
                  onClick={() => setInternalSearch('')}
                  className="absolute top-1/2 left-2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-[#5B6B65] hover:text-[#16221E] dark:text-[#9EB0AA]"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            {internalSearch.trim().length >= 2 && (
              <div
                data-testid="knowledge-unified-results"
                className="max-h-72 space-y-1.5 overflow-y-auto rounded-2xl border border-[#D4AF37]/30 bg-[#FAF8F5] p-2.5 dark:bg-[#0A1412]"
              >
                {unifiedHits.length === 0 ? (
                  <p className="py-4 text-center text-xs text-[#5B6B65] dark:text-[#9EB0AA]">
                    لا توجد نتائج مطابقة لـ «{internalSearch}» داخل زاد العلم.
                  </p>
                ) : (
                  unifiedHits.map((hit) => (
                    <button
                      key={hit.id}
                      type="button"
                      data-testid={`knowledge-hit-${hit.id}`}
                      onClick={() => handleOpenInternalHit(hit)}
                      className="flex w-full items-start justify-between gap-3 rounded-xl border border-transparent bg-white px-3.5 py-2.5 text-right transition-colors hover:border-[#D4AF37]/45 dark:bg-[#111F1C]"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-[#16221E] sm:text-sm dark:text-[#F3EFE6]">
                          {hit.title}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-[#5B6B65] dark:text-[#9EB0AA]">
                          {hit.snippet}
                        </p>
                      </div>
                      <span className="shrink-0 text-[11px] font-bold text-[#14533D] dark:text-[#E9CE78]">
                        {hit.badge}
                      </span>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>
        }
        {...(lockedSection
          ? {}
          : {
              tabsAriaLabel: 'أقسام زاد العلم الشرعي',
              tabGridClassName: 'grid-cols-2 sm:grid-cols-5',
              activeTabId: section,
              onSelectTab: (id: string) =>
                setSection(id as KnowledgeSectionKey),
              tabs: [
                {
                  id: 'lessons',
                  label: `المسارات (${formatArabicNumber(KNOWLEDGE_TRACKS.length)})`,
                  testId: 'knowledge-tab-lessons',
                },
                {
                  id: 'encyclopedia',
                  label: 'الموسوعات',
                  testId: 'knowledge-tab-encyclopedia',
                },
                {
                  id: 'seerah_sunnah',
                  label: 'السيرة والسنن',
                  testId: 'knowledge-tab-seerah-sunnah',
                },
                {
                  id: 'nawawi',
                  label: 'الأربعون النووية',
                  testId: 'knowledge-tab-nawawi',
                },
                {
                  id: 'gems',
                  label: 'رياض والشمائل',
                  testId: 'knowledge-tab-gems',
                },
                {
                  id: 'adab',
                  label: 'آداب المسلم',
                  testId: 'knowledge-tab-adab',
                },
                {
                  id: 'stories',
                  label: 'قصص وقدوات',
                  testId: 'knowledge-tab-stories',
                },
                {
                  id: 'worship',
                  label: 'دليل العبادات',
                  testId: 'knowledge-tab-worship',
                },
                {
                  id: 'qa',
                  label: `الأسئلة (${formatArabicNumber(ISLAMIC_QA_BANK.length)})`,
                  testId: 'knowledge-tab-qa',
                },
                {
                  id: 'quiz',
                  label: `الاختبار (${formatArabicNumber(KNOWLEDGE_QUIZ_QUESTIONS.length)})`,
                  testId: 'knowledge-tab-quiz',
                },
              ],
            })}
      />

      {/* ==================== DAILY SUGGESTED KNOWLEDGE WIRD ==================== */}
      <section
        data-testid="daily-knowledge-wird-card"
        className="rounded-3xl border border-[#D4AF37]/30 bg-white px-5 py-4 dark:border-[#D4AF37]/20 dark:bg-[#111F1C]"
      >
        <button
          type="button"
          aria-expanded={dailyWirdExpanded}
          onClick={() => setDailyWirdExpanded((p) => !p)}
          className="flex w-full items-center justify-between gap-3 text-right"
        >
          <div className="flex items-center gap-2.5">
            <Sparkles
              className="h-4.5 w-4.5 shrink-0 text-[#14533D] dark:text-[#D4AF37]"
              aria-hidden="true"
            />
            <div>
              <h2 className="text-sm font-bold text-[#16221E] sm:text-base dark:text-[#F3EFE6]">
                وِرد العلم اليومي المقترح (٥ دقائق)
              </h2>
              <p className="text-xs text-[#5B6B65] dark:text-[#9EB0AA]">
                درس واحد + حديث نووي + سُنّة مهجورة + تصحيح خطأ شائع يتجدد يوميًا
              </p>
            </div>
          </div>
          {dailyWirdExpanded ? (
            <ChevronUp className="h-4.5 w-4.5 shrink-0 text-[#5B6B65] dark:text-[#9EB0AA]" />
          ) : (
            <ChevronDown className="h-4.5 w-4.5 shrink-0 text-[#5B6B65] dark:text-[#9EB0AA]" />
          )}
        </button>

        {dailyWirdExpanded && (
          <div className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            <button
              type="button"
              onClick={() => {
                setSection('lessons');
                setActiveTrack(dailyWird.lesson.track);
                setExpandedLessonId(dailyWird.lesson.id);
              }}
              className="rounded-2xl border border-[#E5DEC9] bg-[#FAF8F5] p-3 text-right transition-colors hover:border-[#D4AF37]/60 dark:border-white/10 dark:bg-[#0A1412]"
            >
              <p className="text-[11px] font-bold text-[#14533D] dark:text-[#E9CE78]">
                درس اليوم
              </p>
              <p className="mt-1 line-clamp-2 text-xs font-bold text-[#16221E] dark:text-[#F3EFE6]">
                {dailyWird.lesson.title}
              </p>
            </button>

            <button
              type="button"
              onClick={() => setSection('nawawi')}
              className="rounded-2xl border border-[#E5DEC9] bg-[#FAF8F5] p-3 text-right transition-colors hover:border-[#D4AF37]/60 dark:border-white/10 dark:bg-[#0A1412]"
            >
              <p className="text-[11px] font-bold text-[#14533D] dark:text-[#E9CE78]">
                حديث اليوم (النووية #{formatArabicNumber(dailyWird.hadith.number)})
              </p>
              <p className="mt-1 line-clamp-2 text-xs font-bold text-[#16221E] dark:text-[#F3EFE6]">
                {dailyWird.hadith.title}
              </p>
            </button>

            <button
              type="button"
              onClick={() => {
                setSeerahSubTabOverride('sunnahs');
                setSection('seerah_sunnah');
              }}
              className="rounded-2xl border border-[#E5DEC9] bg-[#FAF8F5] p-3 text-right transition-colors hover:border-[#D4AF37]/60 dark:border-white/10 dark:bg-[#0A1412]"
            >
              <p className="text-[11px] font-bold text-[#14533D] dark:text-[#E9CE78]">
                سُنّة اليوم المهجورة
              </p>
              <p className="mt-1 line-clamp-2 text-xs font-bold text-[#16221E] dark:text-[#F3EFE6]">
                {dailyWird.sunnah.title}
              </p>
            </button>

            <button
              type="button"
              onClick={() => {
                setEncyclopediaSubTabOverride('mistakes');
                setSection('encyclopedia');
              }}
              className="rounded-2xl border border-[#E5DEC9] bg-[#FAF8F5] p-3 text-right transition-colors hover:border-[#D4AF37]/60 dark:border-white/10 dark:bg-[#0A1412]"
            >
              <p className="text-[11px] font-bold text-[#14533D] dark:text-[#E9CE78]">
                تصحيح خطأ اليوم
              </p>
              <p className="mt-1 line-clamp-2 text-xs font-bold text-[#16221E] dark:text-[#F3EFE6]">
                {dailyWird.mistake.title}
              </p>
            </button>
          </div>
        )}
      </section>

      {/* ==================== SECTION: ENCYCLOPEDIA (MISTAKES, DISTINCTIONS, VIRTUES, MAJOR SINS, MIRATH) ==================== */}
      {effectiveSection === 'encyclopedia' && (
        <KnowledgeEncyclopediaView
          key={`enc-${encyclopediaSubTabOverride}`}
          initialSubTab={encyclopediaSubTabOverride}
          lockedSubTab={lockedSection === 'encyclopedia' ? encyclopediaSubTabOverride : undefined}
          practicedVirtueIds={progress.practicedVirtueIds ?? []}
          onTogglePracticedVirtue={(id) => onTogglePracticedVirtue?.(id)}
        />
      )}

      {/* ==================== SECTION: SEERAH TIMELINE, FORGOTTEN SUNNAHS & FLASHCARDS ==================== */}
      {effectiveSection === 'seerah_sunnah' && (
        <SeerahAndSunnahView
          key={`seerah-${seerahSubTabOverride}`}
          practicedSunnahIds={progress.practicedSunnahIds ?? []}
          onTogglePracticedSunnah={onTogglePracticedSunnah}
          initialSubTab={seerahSubTabOverride}
          lockedSubTab={lockedSection === 'seerah_sunnah' ? seerahSubTabOverride : undefined}
        />
      )}

      {/* ==================== SECTION: 42 NAWAWI HADITHS ==================== */}
      {effectiveSection === 'nawawi' && (
        <NawawiHadithsView
          studiedHadithIds={progress.studiedHadithIds ?? []}
          onToggleStudiedHadith={onToggleStudiedHadith}
        />
      )}

      {/* ==================== SECTION: HADITH QUDSI, RIYAD & SHAMAIL ==================== */}
      {effectiveSection === 'gems' && (
        <HadithGemsView
          key={`gems-${gemShelfOverride}`}
          readGemsIds={progress.readGemsIds ?? []}
          onToggleReadGem={onToggleReadGem}
          initialShelf={gemShelfOverride}
        />
      )}

      {/* ==================== SECTION: MUSLIM DAILY ADAB ==================== */}
      {effectiveSection === 'adab' && (
        <AdabMuslimView
          key={`adab-${adabCatOverride}`}
          readAdabIds={progress.readAdabIds ?? []}
          onToggleReadAdab={onToggleReadAdab}
          initialCategory={adabCatOverride}
        />
      )}

      {/* ==================== SECTION: PROPHETS & COMPANIONS STORIES ==================== */}
      {effectiveSection === 'stories' && (
        <StoriesLibraryView
          readStoryIds={progress.readStoryIds ?? []}
          onToggleReadStory={onToggleReadStory}
        />
      )}

      {/* ==================== SECTION 1.5: PRACTICAL WORSHIP GUIDE ==================== */}
      {section === 'worship' && (() => {
        const activeGuide =
          WORSHIP_GUIDES.find((g) => g.id === activeWorshipId) ?? WORSHIP_GUIDES[0];
        const shareText = [
          `🕌 ${activeGuide.title}`,
          '',
          activeGuide.summary,
          '',
          ...activeGuide.steps.map(
            (st, i) => `${i + 1}. ${st.title}: ${st.detail}${st.dhikr ? `\n   «${st.dhikr}»` : ''}`
          ),
          '',
          `📖 الدليل: ${activeGuide.evidence} (${activeGuide.evidenceSource})`,
          '',
          'من «زاد العلم الشرعي» — تطبيق وِرد',
        ].join('\n');

        return (
          <div data-testid="worship-guide-section" className="space-y-4">
            {/* Interactive Sujud al-Sahw Instant Decision Helper */}
            <SujudSahwWizardCard />

            {/* Guide Selector Chips */}
            <div className="flex flex-wrap gap-2">
              {WORSHIP_GUIDES.map((guide) => {
                const isSelected = guide.id === activeGuide.id;
                return (
                  <button
                    key={guide.id}
                    type="button"
                    data-testid={`worship-guide-btn-${guide.id}`}
                    onClick={() => setActiveWorshipId(guide.id)}
                    className={`min-h-[42px] rounded-2xl border px-4 text-xs font-bold transition-colors sm:text-sm ${
                      isSelected
                        ? 'border-[#14533D] bg-[#14533D] text-white dark:border-[#D4AF37] dark:bg-[#D4AF37] dark:text-[#0A1412]'
                        : 'border-[#E5DEC9] bg-white text-[#16221E] hover:border-[#D4AF37]/50 dark:border-white/10 dark:bg-[#111F1C] dark:text-[#F3EFE6]'
                    }`}
                  >
                    {guide.shortTitle}
                  </button>
                );
              })}
            </div>

            {/* Active Guide Card */}
            <article className="sanctuary-card animate-panel-enter space-y-5 rounded-3xl p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E5DEC9]/70 pb-4 dark:border-white/10">
                <div>
                  <h2 className="text-lg font-bold text-[#16221E] sm:text-xl dark:text-[#F3EFE6]">
                    {activeGuide.title}
                  </h2>
                  <p className="mt-1 text-xs text-[#5B6B65] sm:text-sm dark:text-[#9EB0AA]">
                    {activeGuide.subtitle}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <WhatsAppShareButton
                    variant="compact"
                    label="واتساب"
                    ariaLabel={`مشاركة ${activeGuide.title} على واتساب`}
                    text={shareText}
                  />
                  <button
                    type="button"
                    onClick={() => void handleCopyText(`guide-${activeGuide.id}`, shareText)}
                    className="btn-secondary inline-flex min-h-[36px] items-center gap-1.5 rounded-xl px-3 text-xs font-semibold"
                  >
                    {copiedId === `guide-${activeGuide.id}` ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#2E9E6B]" />
                        <span>تم النسخ</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>نسخ</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <p className="text-sm leading-[1.9] text-[#16221E] dark:text-[#E6EAE8]">
                {activeGuide.summary}
              </p>

              {/* Numbered Practical Steps */}
              <div className="space-y-3">
                {activeGuide.steps.map((step, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl border border-[#E5DEC9] bg-[#FAF8F5] p-4 dark:border-white/10 dark:bg-[#0A1412]/75"
                  >
                    <div className="flex items-start gap-3">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-[#14533D]/12 text-xs font-bold text-[#14533D] tabular-nums dark:bg-[#D4AF37]/15 dark:text-[#E9CE78]">
                        {formatArabicNumber(idx + 1)}
                      </span>
                      <div className="min-w-0 flex-1">
                        <h3 className="text-sm font-bold text-[#16221E] sm:text-base dark:text-[#F3EFE6]">
                          {step.title}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-[#586A63] sm:text-sm dark:text-[#C5D1CC]">
                          {step.detail}
                        </p>
                        {step.dhikr && (
                          <p className="font-quran mt-2.5 rounded-xl border border-[#D4AF37]/30 bg-white px-3.5 py-2.5 text-lg leading-[1.95] text-[#14533D] dark:bg-[#111F1C] dark:text-[#E9CE78]">
                            {step.dhikr}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Optional Quick Reference Table (e.g. Sujud al-Sahw) */}
              {activeGuide.quickTable && activeGuide.quickTable.length > 0 && (
                <div className="overflow-hidden rounded-2xl border border-[#D4AF37]/30">
                  <div className="bg-[#14533D]/8 px-4 py-2.5 text-xs font-bold text-[#14533D] dark:bg-[#D4AF37]/15 dark:text-[#E9CE78]">
                    جدول مختصر للرجوع السريع
                  </div>
                  <div className="divide-y divide-[#E5DEC9]/70 dark:divide-white/10">
                    {activeGuide.quickTable.map((row, idx) => (
                      <div
                        key={idx}
                        className="flex flex-col justify-between gap-1 bg-white px-4 py-3 text-xs sm:flex-row sm:items-center sm:text-sm dark:bg-[#0D1A17]"
                      >
                        <span className="font-semibold text-[#16221E] dark:text-[#F3EFE6]">
                          {row.caseLabel}
                        </span>
                        <span className="font-bold text-[#14533D] dark:text-[#E9CE78]">
                          {row.ruling}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Common Mistakes */}
              <div className="rounded-2xl border border-[#E5DEC9] bg-[#FAF8F5] p-4 dark:border-white/10 dark:bg-[#0A1412]/70">
                <p className="text-xs font-bold text-[#16221E] dark:text-[#F3EFE6]">
                  تنبيهات وأخطاء شائعة يُستحب تجنبها
                </p>
                <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[#5B6B65] sm:text-sm dark:text-[#C5D1CC]">
                  {activeGuide.commonMistakes.map((mistake, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="mt-1 text-[#D4AF37]" aria-hidden="true">
                        •
                      </span>
                      <span>{mistake}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Evidence */}
              <div className="rounded-2xl border border-[#D4AF37]/30 bg-white px-4 py-3.5 dark:bg-[#101F1C]">
                <p className="text-xs font-bold text-[#124E39] dark:text-[#E5C66F]">
                  الدليل الشرعي
                </p>
                <p className="font-quran mt-1.5 text-lg leading-[1.95] text-[#16221E] dark:text-[#E9CE78]">
                  {activeGuide.evidence}
                </p>
                <p className="mt-1 text-xs text-[#586A63] dark:text-[#98ACA5]">
                  {activeGuide.evidenceSource}
                </p>
              </div>
            </article>

            {/* Interactive Kaffarah & Fidyah Guide + Calculator */}
            <KaffarahGuideAndCalcCard />
          </div>
        );
      })()}

      {/* ==================== SECTION 1: 10 STRUCTURED TRACKS ==================== */}
      {effectiveSection === 'lessons' && (
        <div className="space-y-5">
          {/* Track Selector Grid (Balanced 2x5 on desktop, 5x2 on mobile) */}
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
            {KNOWLEDGE_TRACKS.map((track) => {
              const items = KNOWLEDGE_LESSONS.filter((l) => l.track === track.key);
              const done = items.filter((l) =>
                progress.completedLessonIds.includes(l.id)
              ).length;
              const isSelected = activeTrack === track.key;

              return (
                <button
                  key={track.key}
                  type="button"
                  data-testid={`knowledge-track-${track.key}`}
                  onClick={() => handleSelectTrack(track.key)}
                  className={`flex min-h-[76px] flex-col justify-between rounded-2xl border p-4 text-right transition-colors ${
                    isSelected
                      ? 'border-[#14533D] bg-[#14533D] text-white dark:border-[#D4AF37] dark:bg-[#D4AF37]/15 dark:text-[#E9CE78]'
                      : 'border-[#E5DEC9] bg-white text-[#16221E] hover:border-[#D4AF37]/50 dark:border-white/10 dark:bg-[#111F1C] dark:text-[#F3EFE6]'
                  }`}
                >
                  <span className="text-sm font-bold">{track.shortTitle}</span>
                  <span
                    className={`mt-1.5 text-xs tabular-nums ${
                      isSelected
                        ? 'text-white/85 dark:text-[#E9CE78]/90'
                        : 'text-[#5B6B65] dark:text-[#9EB0AA]'
                    }`}
                  >
                    {formatArabicNumber(done)} / {formatArabicNumber(items.length)}{' '}
                    دروس
                  </span>
                </button>
              );
            })}
          </div>

          {/* Active Track Header & Lessons */}
          <section className="rounded-3xl border border-[#E5DEC9] bg-white p-5 sm:p-6 dark:border-[#D4AF37]/15 dark:bg-[#111F1C]">
            <div className="border-b border-[#E5DEC9]/70 pb-4 dark:border-white/10">
              <h2 className="text-lg font-bold text-[#16221E] dark:text-[#F3EFE6]">
                {activeTrackMeta.title}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#5B6B65] dark:text-[#9EB0AA]">
                {activeTrackMeta.description}
              </p>
            </div>

            <div className="mt-4 space-y-3">
              {trackLessons.map((lesson) => {
                const isExpanded = expandedLessonId === lesson.id;
                const isDone = progress.completedLessonIds.includes(lesson.id);

                return (
                  <article
                    key={lesson.id}
                    className={`rounded-2xl border transition-colors ${
                      isExpanded
                        ? 'border-[#D4AF37]/40 bg-[#FAF8F5] dark:bg-[#0A1412]/80'
                        : 'border-[#E5DEC9] bg-white dark:border-white/10 dark:bg-[#0F1B18]'
                    }`}
                  >
                    <button
                      type="button"
                      aria-expanded={isExpanded}
                      onClick={() =>
                        setExpandedLessonId(isExpanded ? '' : lesson.id)
                      }
                      className="flex min-h-[60px] w-full items-center justify-between gap-3 px-4 py-3.5 text-right"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold tabular-nums ${
                            isDone
                              ? 'bg-[#2E9E6B]/15 text-[#14533D] dark:text-[#4AD295]'
                              : 'bg-[#14533D]/10 text-[#14533D] dark:bg-[#D4AF37]/15 dark:text-[#E9CE78]'
                          }`}
                        >
                          {isDone ? (
                            <Check className="h-4 w-4" aria-hidden="true" />
                          ) : (
                            formatArabicNumber(lesson.order)
                          )}
                        </span>
                        <div className="min-w-0">
                          <h3 className="text-sm font-bold text-[#16221E] sm:text-base dark:text-[#F3EFE6]">
                            {lesson.title}
                          </h3>
                          <p className="mt-0.5 text-xs text-[#5B6B65] dark:text-[#9EB0AA]">
                            {lesson.subtitle}
                          </p>
                        </div>
                      </div>
                      {isExpanded ? (
                        <ChevronUp
                          className="h-5 w-5 shrink-0 text-[#5B6B65] dark:text-[#9EB0AA]"
                          aria-hidden="true"
                        />
                      ) : (
                        <ChevronDown
                          className="h-5 w-5 shrink-0 text-[#5B6B65] dark:text-[#9EB0AA]"
                          aria-hidden="true"
                        />
                      )}
                    </button>

                    {isExpanded && (
                      <div className="animate-panel-enter space-y-4 border-t border-[#E6DEC8]/75 px-4 pt-4 pb-5 sm:px-5 dark:border-white/10">
                        <p className="text-sm leading-[1.9] text-[#16221E] dark:text-[#F3EFE6]">
                          {lesson.summary}
                        </p>

                        {/* Authentic Evidence */}
                        <div className="rounded-2xl border border-[#D4AF37]/30 bg-white px-4 py-3.5 dark:bg-[#101F1C]">
                          <p className="text-xs font-bold text-[#124E39] dark:text-[#E5C66F]">
                            الدليل الشرعي
                          </p>
                          <p className="font-quran mt-1.5 text-lg leading-[1.95] text-[#16221E] dark:text-[#E9CE78]">
                            {lesson.evidence}
                          </p>
                          <p className="mt-1 text-xs text-[#586A63] dark:text-[#98ACA5]">
                            {lesson.evidenceSource}
                          </p>
                        </div>

                        {/* Key Takeaways */}
                        <div>
                          <p className="text-xs font-bold text-[#586A63] dark:text-[#98ACA5]">
                            أهم القواعد والمحاور
                          </p>
                          <ul className="mt-2 space-y-2 text-sm leading-relaxed text-[#16221E] dark:text-[#E6EAE8]">
                            {lesson.keyPoints.map((pt, idx) => (
                              <li key={idx} className="flex items-start gap-2.5">
                                <span className="mt-1 text-xs font-bold text-[#124E39] tabular-nums dark:text-[#E5C66F]">
                                  {formatArabicNumber(idx + 1)}.
                                </span>
                                <span>{pt}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* Practical Life & How to Reply Grid */}
                        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                          <div className="rounded-2xl border border-[#E6DEC8] bg-white p-4 dark:border-white/10 dark:bg-[#101F1C]">
                            <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#124E39] dark:text-[#4AD295]">
                              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>التطبيق العملي في حياتك</span>
                            </p>
                            <p className="mt-1.5 text-xs leading-relaxed text-[#16221E] sm:text-sm dark:text-[#D9E2DE]">
                              {lesson.practicalLife}
                            </p>
                          </div>

                          <div className="rounded-2xl border border-[#D4AF37]/25 bg-white p-4 dark:bg-[#101F1C]">
                            <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#124E39] dark:text-[#E9CE78]">
                              <MessageSquareQuote
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                              <span>كيف تردّ بحكمة إذا سُئلت؟</span>
                            </p>
                            <p className="mt-1.5 text-xs leading-relaxed text-[#16221E] sm:text-sm dark:text-[#D9E2DE]">
                              {lesson.howToReply}
                            </p>
                          </div>
                        </div>

                        {/* Personal Lesson Reflection & Notes Notebook */}
                        <div className="rounded-2xl border border-[#E6DEC8] bg-white p-4 dark:border-white/10 dark:bg-[#101F1C]">
                          <div className="flex items-center justify-between gap-2">
                            <label
                              htmlFor={`note-${lesson.id}`}
                              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#124E39] dark:text-[#E9CE78]"
                            >
                              <NotebookPen className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>فوائدي وملاحظاتي الشخصية على هذا الدرس</span>
                            </label>
                            {savedNoteId === lesson.id && (
                              <span
                                data-testid={`lesson-note-saved-${lesson.id}`}
                                className="text-xs font-bold text-[#2E9E6B] dark:text-[#4AD295]"
                              >
                                تم الحفظ ✓
                              </span>
                            )}
                          </div>
                          <textarea
                            id={`note-${lesson.id}`}
                            rows={2}
                            data-testid={`lesson-note-input-${lesson.id}`}
                            value={
                              noteDrafts[lesson.id] ??
                              progress.lessonNotes?.[lesson.id] ??
                              ''
                            }
                            onChange={(e) =>
                              setNoteDrafts((prev) => ({
                                ...prev,
                                [lesson.id]: e.target.value,
                              }))
                            }
                            placeholder="اكتب هنا فائدة استوقفتك أو خطوة عملية تنوي تطبيقها من هذا الدرس..."
                            className="mt-2 w-full rounded-xl border border-[#E5DEC9] bg-[#FAF8F5] px-3 py-2 text-xs leading-relaxed text-[#16221E] focus-visible:outline-2 focus-visible:outline-[#D4AF37] sm:text-sm dark:border-white/10 dark:bg-[#0A1412] dark:text-[#F3EFE6]"
                          />
                          <div className="mt-2 flex justify-end">
                            <button
                              type="button"
                              data-testid={`lesson-note-save-${lesson.id}`}
                              onClick={() => handleSaveNoteForLesson(lesson.id)}
                              className="btn-secondary min-h-[36px] rounded-xl px-3.5 text-xs font-bold"
                            >
                              حفظ الفائدة
                            </button>
                          </div>
                        </div>

                        {/* Complete Lesson, Copy & WhatsApp Share */}
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                          <button
                            type="button"
                            data-testid={`lesson-complete-${lesson.id}`}
                            onClick={() => onToggleLessonCompleted(lesson.id)}
                            className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold ${
                              isDone
                                ? 'bg-[#2E9E6B]/16 text-[#124E39] dark:text-[#4AD295]'
                                : 'btn-primary'
                            }`}
                          >
                            <BookOpenCheck className="h-4 w-4" aria-hidden="true" />
                            <span>
                              {isDone
                                ? 'أتممت هذا الدرس بحمد الله ✓'
                                : 'تحديد الدرس كمُتقن'}
                            </span>
                          </button>

                          <div className="flex flex-wrap items-center gap-2">
                            <WhatsAppShareButton
                              variant="compact"
                              label="واتساب"
                              ariaLabel={`مشاركة درس ${lesson.title} على واتساب`}
                              testId={`whatsapp-lesson-${lesson.id}`}
                              text={formatKnowledgeLessonForShare(lesson)}
                            />

                            <button
                              type="button"
                              onClick={() =>
                                void handleCopyText(
                                  lesson.id,
                                  formatKnowledgeLessonForShare(lesson)
                                )
                              }
                              className="btn-secondary inline-flex min-h-[36px] items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold"
                            >
                              {copiedId === lesson.id ? (
                                <>
                                  <Check className="h-3.5 w-3.5 text-[#2E9E6B]" />
                                  <span>تم النسخ</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3.5 w-3.5" />
                                  <span>نسخ</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* ==================== SECTION 2: SEARCHABLE Q&A BANK ==================== */}
      {effectiveSection === 'qa' && (
        <section className="rounded-3xl border border-[#E5DEC9] bg-white p-5 sm:p-6 dark:border-[#D4AF37]/15 dark:bg-[#111F1C]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-[#16221E] dark:text-[#F3EFE6]">
                بنك الأسئلة والأجوبة الشرعية العملية
              </h2>
              <p className="mt-0.5 text-xs text-[#5B6B65] dark:text-[#9EB0AA]">
                ابحث في المسائل الفقهية والعقدية والشبهات لتحصل على إجابة مختصرة موثقة بالدليل
              </p>
            </div>

            <div className="relative w-full sm:w-80">
              <Search
                className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-[#5B6B65] dark:text-[#9EB0AA]"
                aria-hidden="true"
              />
              <input
                type="search"
                data-testid="qa-search-input"
                value={qaSearch}
                onChange={(e) => setQaSearch(e.target.value)}
                placeholder="ابحث مثل: السهو، الاستخارة، الميراث، الربا..."
                aria-label="ابحث في بنك الأسئلة الشرعية"
                className="min-h-[44px] w-full rounded-2xl border border-[#E5DEC9] bg-[#FAF8F5] pr-10 pl-4 text-sm text-[#16221E] focus-visible:outline-2 focus-visible:outline-[#D4AF37] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#F3EFE6]"
              />
            </div>
          </div>

          {/* Category Filter Buttons */}
          <div className="mt-4 flex flex-wrap gap-1.5">
            {QA_CATEGORIES.map((cat) => (
              <button
                key={cat.key}
                type="button"
                onClick={() => setQaFilter(cat.key)}
                className={`min-h-[38px] rounded-xl px-3 text-xs font-semibold whitespace-nowrap transition-colors ${
                  qaFilter === cat.key
                    ? 'bg-[#14533D] text-white dark:bg-[#D4AF37] dark:text-[#0A1412]'
                    : 'border border-[#E5DEC9] bg-[#FAF8F5] text-[#5B6B65] hover:text-[#16221E] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#9EB0AA]'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {filteredQaItems.length === 0 ? (
            <div className="mt-6 rounded-2xl bg-[#FAF8F5] p-8 text-center text-sm text-[#5B6B65] dark:bg-[#0A1412] dark:text-[#9EB0AA]">
              لا توجد مسألة مطابقة لبحثك حاليًا. جرّب كلمة أخرى مثل «الصلاة» أو «الزكاة» أو «التوبة».
            </div>
          ) : (
            <div className="mt-5 space-y-3">
              {filteredQaItems.map((item) => {
                const isOpen = expandedQaId === item.id;
                const isSaved = progress.bookmarkedQaIds.includes(item.id);
                return (
                  <article
                    key={item.id}
                    className="rounded-2xl border border-[#E5DEC9] bg-[#FAF8F5] p-4 dark:border-white/10 dark:bg-[#0A1412]/70"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setExpandedQaId(isOpen ? null : item.id)}
                        className="flex-1 text-right"
                      >
                        <h3 className="flex items-start gap-2 text-sm font-bold text-[#16221E] sm:text-base dark:text-[#F3EFE6]">
                          <HelpCircle
                            className="mt-0.5 h-4 w-4 shrink-0 text-[#14533D] dark:text-[#D4AF37]"
                            aria-hidden="true"
                          />
                          <span>{item.question}</span>
                        </h3>
                        <p className="mt-2 text-xs leading-relaxed font-medium text-[#14533D] sm:text-sm dark:text-[#E9CE78]">
                          {item.shortAnswer}
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => onToggleBookmarkQa(item.id)}
                        aria-label={isSaved ? 'إزالة من المحفوظة' : 'حفظ المسألة'}
                        className={`flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-xl border transition-colors ${
                          isSaved
                            ? 'border-[#D4AF37]/50 bg-[#D4AF37]/15 text-[#14533D] dark:text-[#D4AF37]'
                            : 'border-[#E5DEC9] bg-white text-[#5B6B65] dark:border-white/10 dark:bg-[#111F1C] dark:text-[#9EB0AA]'
                        }`}
                      >
                        <Bookmark className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>

                    {isOpen && (
                      <div className="animate-panel-enter mt-3 space-y-3 border-t border-[#E6DEC8]/75 pt-3 dark:border-white/10">
                        <p className="text-xs leading-[1.9] text-[#16221E] sm:text-sm dark:text-[#DCE4E0]">
                          {item.detailedAnswer}
                        </p>
                        <p className="rounded-xl border border-[#D4AF37]/25 bg-white px-3.5 py-2.5 text-xs leading-relaxed text-[#124E39] dark:bg-[#101F1C] dark:text-[#E9CE78]">
                          <strong>الدليل:</strong> {item.evidence}
                        </p>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-xs text-[#586A63] dark:text-[#98ACA5]">
                            <strong>خلاصة الرد:</strong> {item.wiseReplyTip}
                          </p>
                          <div className="flex items-center gap-2">
                            <WhatsAppShareButton
                              variant="compact"
                              label="واتساب"
                              ariaLabel={`مشاركة الإجابة على واتساب: ${item.question}`}
                              testId={`whatsapp-qa-${item.id}`}
                              text={formatKnowledgeQaForShare(item)}
                            />
                            <button
                              type="button"
                              onClick={() =>
                                void handleCopyText(
                                  item.id,
                                  formatKnowledgeQaForShare(item)
                                )
                              }
                              className="btn-secondary inline-flex min-h-[36px] items-center gap-1 rounded-xl px-3 text-xs font-semibold"
                            >
                              {copiedId === item.id ? (
                                <>
                                  <Check className="h-3.5 w-3.5 text-[#2E9E6B]" />
                                  <span>نُسخت</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3.5 w-3.5" />
                                  <span>نسخ</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* ==================== SECTION 3: INTERACTIVE KNOWLEDGE QUIZ ==================== */}
      {effectiveSection === 'quiz' && (
        <section
          data-testid="knowledge-quiz-section"
          className="rounded-3xl border border-[#E5DEC9] bg-white p-5 sm:p-6 dark:border-[#D4AF37]/15 dark:bg-[#111F1C]"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5DEC9]/70 pb-4 dark:border-white/10">
            <div>
              <h2 className="text-lg font-bold text-[#16221E] dark:text-[#F3EFE6]">
                اختبار تثبيت العلم الشرعي
              </h2>
              <p className="mt-0.5 text-xs text-[#5B6B65] dark:text-[#9EB0AA]">
                اختبر إلمامك بالمسائل العملية مع تصحيح فوري وبيان الدليل الشرعي لكل إجابة
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleResetQuiz('all')}
                className={`min-h-[36px] rounded-xl px-3 text-xs font-semibold whitespace-nowrap ${
                  quizTrackFilter === 'all'
                    ? 'bg-[#14533D] text-white dark:bg-[#D4AF37] dark:text-[#0A1412]'
                    : 'border border-[#E5DEC9] bg-[#FAF8F5] text-[#5B6B65] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#9EB0AA]'
                }`}
              >
                شامل
              </button>
              {KNOWLEDGE_TRACKS.map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => handleResetQuiz(t.key)}
                  className={`min-h-[36px] rounded-xl px-3 text-xs font-semibold whitespace-nowrap ${
                    quizTrackFilter === t.key
                      ? 'bg-[#14533D] text-white dark:bg-[#D4AF37] dark:text-[#0A1412]'
                      : 'border border-[#E5DEC9] bg-[#FAF8F5] text-[#5B6B65] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#9EB0AA]'
                  }`}
                >
                  {t.shortTitle}
                </button>
              ))}
            </div>
          </div>

          {quizFinished ? (
            <div className="mt-6 space-y-5">
              <div className="rounded-2xl border border-[#D4AF37]/30 bg-[#FAF8F5] p-6 text-center dark:bg-[#0A1412]">
                <Award
                  className="mx-auto h-10 w-10 text-[#D4AF37]"
                  aria-hidden="true"
                />
                <h3 className="mt-3 text-xl font-bold text-[#16221E] dark:text-[#F3EFE6]">
                  بارك الله في علمك يا {displayName}!
                </h3>
                <p className="mt-2 text-sm text-[#5B6B65] tabular-nums dark:text-[#9EB0AA]">
                  أجبت بشكل صحيح على{' '}
                  <strong className="text-[#14533D] dark:text-[#E9CE78]">
                    {formatArabicNumber(correctCount)} من{' '}
                    {formatArabicNumber(quizQuestions.length)}
                  </strong>{' '}
                  (
                  {formatArabicNumber(
                    Math.round(
                      (correctCount / Math.max(1, quizQuestions.length)) * 100
                    )
                  )}
                  ٪)
                </p>
                <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleResetQuiz(quizTrackFilter, null)}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-[#14533D] px-5 py-2 text-xs font-bold text-white dark:bg-[#D4AF37] dark:text-[#0A1412]"
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    <span>إعادة الاختبار</span>
                  </button>
                  {wrongAnswers.length > 0 && (
                    <button
                      type="button"
                      data-testid="quiz-retry-wrong-btn"
                      onClick={() =>
                        handleResetQuiz(
                          quizTrackFilter,
                          wrongAnswers.map((w) => w.question)
                        )
                      }
                      className="btn-secondary inline-flex min-h-[44px] items-center gap-2 rounded-2xl px-5 py-2 text-xs font-bold"
                    >
                      <span>
                        إعادة اختبار الأخطاء فقط ({formatArabicNumber(wrongAnswers.length)})
                      </span>
                    </button>
                  )}
                </div>
              </div>

              {wrongAnswers.length > 0 && (
                <div
                  data-testid="quiz-wrong-review"
                  className="space-y-3 rounded-2xl border border-[#E5DEC9] bg-[#FAF8F5] p-4 sm:p-5 dark:border-white/10 dark:bg-[#0A1412]/75"
                >
                  <h4 className="text-sm font-bold text-[#16221E] sm:text-base dark:text-[#F3EFE6]">
                    مراجعة الأسئلة التي أخطأتَ فيها وشرح الصواب ({formatArabicNumber(wrongAnswers.length)})
                  </h4>
                  <div className="space-y-3">
                    {wrongAnswers.map((entry) => (
                      <div
                        key={entry.question.id}
                        className="space-y-1.5 rounded-xl border border-[#E5DEC9] bg-white p-3.5 text-xs sm:text-sm dark:border-white/10 dark:bg-[#111F1C]"
                      >
                        <p className="font-bold text-[#16221E] dark:text-[#F3EFE6]">
                          {entry.question.question}
                        </p>
                        <p className="text-rose-700 dark:text-rose-300">
                          إجابتك: {entry.question.options[entry.chosenIndex]}
                        </p>
                        <p className="font-bold text-[#14533D] dark:text-[#4AD295]">
                          الصواب: {entry.question.options[entry.question.correctIndex]}
                        </p>
                        <p className="leading-relaxed text-[#586A63] dark:text-[#C5D1CC]">
                          {entry.question.explanation}
                        </p>
                        <p className="text-xs font-semibold text-[#14533D] dark:text-[#E9CE78]">
                          الدليل: {entry.question.evidence}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            currentQuizQuestion && (
              <div className="mt-5 space-y-4">
                <div className="flex items-center justify-between text-xs font-semibold text-[#5B6B65] tabular-nums dark:text-[#9EB0AA]">
                  <span>
                    السؤال {formatArabicNumber(quizIndex + 1)} من{' '}
                    {formatArabicNumber(quizQuestions.length)}
                  </span>
                  <span>
                    الإجابات الصحيحة: {formatArabicNumber(correctCount)}
                  </span>
                </div>

                <h3 className="text-base font-bold leading-relaxed text-[#16221E] sm:text-lg dark:text-[#F3EFE6]">
                  {currentQuizQuestion.question}
                </h3>

                <div className="space-y-2.5">
                  {currentQuizQuestion.options.map((opt, idx) => {
                    const answered = selectedOption !== null;
                    const isSelected = selectedOption === idx;
                    const isCorrect = idx === currentQuizQuestion.correctIndex;

                    let styleClass =
                      'border-[#E5DEC9] bg-[#FAF8F5] text-[#16221E] hover:border-[#D4AF37]/60 dark:border-white/10 dark:bg-[#0A1412] dark:text-[#F3EFE6]';
                    if (answered && isCorrect) {
                      styleClass =
                        'border-[#2E9E6B] bg-[#2E9E6B]/12 text-[#14533D] dark:text-[#4AD295]';
                    } else if (answered && isSelected && !isCorrect) {
                      styleClass =
                        'border-red-500/60 bg-red-500/10 text-red-700 dark:text-red-300';
                    }

                    return (
                      <button
                        key={idx}
                        type="button"
                        data-testid={`quiz-option-${idx}`}
                        disabled={answered}
                        onClick={() => handleChooseQuizOption(idx)}
                        className={`flex min-h-[50px] w-full items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-right text-sm font-semibold transition-colors ${styleClass}`}
                      >
                        <span>{opt}</span>
                        {answered && isCorrect && (
                          <CheckCircle2
                            className="h-5 w-5 shrink-0 text-[#2E9E6B]"
                            aria-hidden="true"
                          />
                        )}
                        {answered && isSelected && !isCorrect && (
                          <XCircle
                            className="h-5 w-5 shrink-0 text-red-500"
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>

                {selectedOption !== null && (
                  <div className="rounded-2xl border border-[#D4AF37]/30 bg-[#FAF8F5] p-4 dark:bg-[#0A1412]">
                    <p
                      data-testid="quiz-feedback-label"
                      className={`text-sm font-bold ${
                        selectedOption === currentQuizQuestion.correctIndex
                          ? 'text-[#14533D] dark:text-[#4AD295]'
                          : 'text-amber-700 dark:text-amber-300'
                      }`}
                    >
                      {selectedOption === currentQuizQuestion.correctIndex
                        ? 'إجابة صحيحة — أحسنت! ✓'
                        : 'إجابة غير موفقة — راجع الصواب:'}
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#16221E] sm:text-sm dark:text-[#DCE4E0]">
                      {currentQuizQuestion.explanation}
                    </p>
                    <p className="mt-1.5 text-xs text-[#5B6B65] dark:text-[#E9CE78]">
                      الدليل: {currentQuizQuestion.evidence}
                    </p>

                    <div className="mt-4 flex justify-end">
                      <button
                        type="button"
                        data-testid="quiz-next-btn"
                        onClick={handleNextQuizQuestion}
                        className="min-h-[42px] rounded-xl bg-[#14533D] px-5 py-2 text-xs font-bold text-white dark:bg-[#D4AF37] dark:text-[#0A1412]"
                      >
                        {quizIndex + 1 >= quizQuestions.length
                          ? 'عرض النتيجة النهائية'
                          : 'السؤال التالي'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )
          )}
        </section>
      )}
    </div>
  );
};
