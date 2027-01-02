import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpLeft,
  BookmarkCheck,
  BookmarkPlus,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  Focus,
  LayoutGrid,
  ListChecks,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CURATED_DUAS, DUA_CATEGORIES } from '../data/duasAndRuqyahData';
import type {
  BelovedDuaPerson,
  BelovedDuaRelation,
  BelovedSituationKey,
  CairoPrayerSchedule,
  DailyDuaWirdState,
  DuaCategoryKey,
  DuaItem,
  DuaJournalCategory,
  DuaJournalEntry,
  IstighfarFormulaId,
  IstikharaOutcome,
  IstikharaRecord,
  TasbihItem,
  TasbihTone,
} from '../types/wird';
import { speakArabicText, stopArabicSpeech } from '../utils/arabicSpeech';
import { downloadDhikrOrNameCardPng } from '../utils/dhikrCardImageExport';
import { DEFAULT_DAILY_DUA_WIRD } from '../utils/duasMasterLogic';
import { formatDuaOrDhikrForShare } from '../utils/shareUtils';
import { formatArabicNumber } from '../utils/wirdLogic';
import { BelovedDuasCard } from './BelovedDuasCard';
import { DuaJournalPanel } from './DuaJournalPanel';
import { DuaTimesAndIstikharaPanel } from './DuaTimesAndIstikharaPanel';
import { FreeTasbihView } from './FreeTasbihView';
import { IstighfarView } from './IstighfarView';
import { PrivacyPinGate } from './PrivacyPinGate';
import { SectionSanctuaryHero } from './SectionSanctuaryHero';
import { WhatsAppShareButton } from './WhatsAppShareButton';

export type DuasTabSection =
  | 'istighfar'
  | 'tasbih'
  | 'duas'
  | 'times'
  | 'beloved'
  | 'journal';

interface DuasAndJournalViewProps {
  /** سلم الصفحات المستقلة: عند تمريره تصبح الصفحة قسمًا واحدًا بلا تبويبات */
  lockedSection?: DuasTabSection;
  todayIstighfar: number;
  dailyGoal: number;
  allTimeIstighfar: number;
  selectedFormula: IstighfarFormulaId;
  onSelectFormula: (formula: IstighfarFormulaId) => void;
  onIncrementIstighfar: (delta?: number) => void;
  onResetIstighfarToday: () => void;
  onUpdateGoal: (newGoal: number) => void;
  onOpenFocusIstighfar: () => void;
  hapticsEnabled: boolean;
  soundEnabled: boolean;
  tasbihItems: TasbihItem[];
  onIncrementTasbih: (id: string, delta?: number) => void;
  onResetTasbihRound: (id: string) => void;
  onAddCustomTasbih: (title: string, text: string, target: number) => void;
  onDeleteCustomTasbih: (id: string) => void;
  onUpdateTasbihTarget?: (
    id: string,
    target: number,
    unlimited?: boolean
  ) => void;
  tasbihTone?: TasbihTone;
  onChangeTasbihTone?: (tone: TasbihTone) => void;
  customDuas: DuaItem[];
  favoriteDuaIds: string[];
  onToggleFavoriteDua: (id: string) => void;
  onAddCustomDua: (title: string, text: string) => void;
  onDeleteCustomDua: (id: string) => void;
  dailyDuaWird?: DailyDuaWirdState;
  onToggleDuaInWird?: (id: string) => void;
  onToggleDuaWirdDoneToday?: (id: string) => void;
  duaJournal: DuaJournalEntry[];
  onAddJournalEntry: (
    text: string,
    options?: { category?: DuaJournalCategory; pinned?: boolean }
  ) => void;
  onEditJournalEntry?: (
    id: string,
    text: string,
    category: DuaJournalCategory
  ) => void;
  onToggleJournalPin?: (id: string) => void;
  onToggleJournalPersistToday?: (id: string) => void;
  onToggleJournalAnswered: (id: string) => void;
  onSaveJournalGratitudeNote?: (id: string, note: string) => void;
  onDeleteJournalEntry: (id: string) => void;
  todayCairo: string;
  prayerSchedule?: CairoPrayerSchedule | null;
  nowMinutesFromMidnight?: number;
  isFriday?: boolean;
  istikharaLog?: IstikharaRecord[];
  onAddIstikharaRecord?: (matter: string, notes?: string) => void;
  onUpdateIstikharaOutcome?: (
    id: string,
    outcome: IstikharaOutcome,
    notes?: string
  ) => void;
  onDeleteIstikharaRecord?: (id: string) => void;
  belovedDuas: BelovedDuaPerson[];
  onAddBelovedPerson: (
    name: string,
    relation: BelovedDuaRelation,
    customDua: string,
    extra?: {
      needs?: string[];
      situation?: BelovedSituationKey;
      sadaqahNote?: string;
    }
  ) => void;
  onEditBelovedPerson?: (
    id: string,
    updates: {
      name: string;
      relation: BelovedDuaRelation;
      customDua: string;
      needs?: string[];
      situation?: BelovedSituationKey;
      sadaqahNote?: string;
    }
  ) => void;
  onToggleBelovedPrayedToday: (id: string) => void;
  onPrayAllBelovedToday?: () => void;
  onDeleteBelovedPerson: (id: string) => void;
  initialSection?: DuasTabSection;
  privacyPinHash?: string | null;
  lockDuaJournal?: boolean;
  isPrivacyUnlocked: boolean;
  onUnlockPrivacy: () => void;
  onJumpToLibrarySection?: (target: 'ruqyah' | 'names') => void;
}

export const DuasAndJournalView: React.FC<DuasAndJournalViewProps> = ({
  todayIstighfar,
  dailyGoal,
  allTimeIstighfar,
  selectedFormula,
  onSelectFormula,
  onIncrementIstighfar,
  onResetIstighfarToday,
  onUpdateGoal,
  onOpenFocusIstighfar,
  hapticsEnabled,
  soundEnabled,
  tasbihItems,
  onIncrementTasbih,
  onResetTasbihRound,
  onAddCustomTasbih,
  onDeleteCustomTasbih,
  onUpdateTasbihTarget,
  tasbihTone = 'wood',
  onChangeTasbihTone,
  customDuas,
  favoriteDuaIds,
  onToggleFavoriteDua,
  onAddCustomDua,
  onDeleteCustomDua,
  dailyDuaWird = DEFAULT_DAILY_DUA_WIRD,
  onToggleDuaInWird,
  onToggleDuaWirdDoneToday,
  duaJournal,
  onAddJournalEntry,
  onEditJournalEntry,
  onToggleJournalPin,
  onToggleJournalPersistToday,
  onToggleJournalAnswered,
  onSaveJournalGratitudeNote,
  onDeleteJournalEntry,
  todayCairo,
  prayerSchedule = null,
  nowMinutesFromMidnight = 720,
  isFriday = false,
  istikharaLog = [],
  onAddIstikharaRecord,
  onUpdateIstikharaOutcome,
  onDeleteIstikharaRecord,
  belovedDuas,
  onAddBelovedPerson,
  onEditBelovedPerson,
  onToggleBelovedPrayedToday,
  onPrayAllBelovedToday,
  onDeleteBelovedPerson,
  initialSection,
  privacyPinHash,
  lockDuaJournal = false,
  isPrivacyUnlocked,
  onUnlockPrivacy,
  onJumpToLibrarySection,
  lockedSection,
}) => {
  const [section, setSection] = useState<DuasTabSection>(
    initialSection ?? 'istighfar'
  );
  const effectiveSection = lockedSection ?? section;

  useEffect(() => {
    if (initialSection && !lockedSection) {
      setSection(initialSection);
    }
  }, [initialSection, lockedSection]);

  useEffect(() => {
    return () => {
      stopArabicSpeech();
    };
  }, []);

  const effectivePinHash = lockDuaJournal ? privacyPinHash : null;
  const [duaFilter, setDuaFilter] = useState<
    DuaCategoryKey | 'all' | 'favorites'
  >('all');
  const [duaViewMode, setDuaViewMode] = useState<'list' | 'wird' | 'focus'>(
    'list'
  );
  const [duaSearch, setDuaSearch] = useState('');
  const [showAddDua, setShowAddDua] = useState(false);
  const [newDuaTitle, setNewDuaTitle] = useState('');
  const [newDuaText, setNewDuaText] = useState('');
  const [focusDuaIndex, setFocusDuaIndex] = useState(0);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  const allDuas = useMemo(() => [...customDuas, ...CURATED_DUAS], [customDuas]);

  const wirdDuas = useMemo(() => {
    const idSet = new Set(dailyDuaWird.duaIds);
    return allDuas.filter((d) => idSet.has(d.id));
  }, [allDuas, dailyDuaWird.duaIds]);

  const todayWirdDoneIds = useMemo(
    () =>
      dailyDuaWird.completedDate === todayCairo
        ? (dailyDuaWird.completedIds ?? [])
        : [],
    [dailyDuaWird.completedDate, dailyDuaWird.completedIds, todayCairo]
  );

  const filteredDuas = useMemo(() => {
    const q = duaSearch.trim().toLowerCase();
    return allDuas.filter((d) => {
      if (duaFilter === 'favorites' && !favoriteDuaIds.includes(d.id))
        return false;
      if (
        duaFilter !== 'all' &&
        duaFilter !== 'favorites' &&
        d.category !== duaFilter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        d.title.toLowerCase().includes(q) ||
        d.text.toLowerCase().includes(q) ||
        (d.source?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [allDuas, duaFilter, duaSearch, favoriteDuaIds]);

  const focusQueue = useMemo(() => {
    if (duaViewMode === 'focus' && wirdDuas.length > 0 && duaFilter === 'all' && !duaSearch.trim()) {
      return filteredDuas;
    }
    return filteredDuas.length > 0 ? filteredDuas : allDuas;
  }, [duaViewMode, wirdDuas.length, duaFilter, duaSearch, filteredDuas, allDuas]);

  const activeFocusDua =
    focusQueue[Math.min(focusDuaIndex, Math.max(0, focusQueue.length - 1))];

  const handleCopyText = async (id: string, text: string) => {
    try {
      await navigator.clipboard?.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((cur) => (cur === id ? null : cur));
      }, 1800);
    } catch {
      // Ignore clipboard failures silently
    }
  };

  const handleSpeak = (id: string, text: string) => {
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

  const handleSaveCustomDua = (e: React.FormEvent) => {
    e.preventDefault();
    const title = newDuaTitle.trim();
    const text = newDuaText.trim();
    if (!text) return;
    onAddCustomDua(title || 'دعائي الخاص', text);
    setNewDuaTitle('');
    setNewDuaText('');
    setShowAddDua(false);
    setDuaFilter('custom');
    setDuaViewMode('list');
  };

  const wirdDoneCount = wirdDuas.filter((d) =>
    todayWirdDoneIds.includes(d.id)
  ).length;
  const wirdPct =
    wirdDuas.length > 0
      ? Math.round((wirdDoneCount / wirdDuas.length) * 100)
      : 0;

  const istighfarPct = Math.min(
    100,
    Math.round((todayIstighfar / Math.max(1, dailyGoal)) * 100)
  );

  return (
    <div className="animate-view-enter space-y-3.5 sm:space-y-4">
      {/* Compact Duas & Istighfar Sanctuary Hero */}
      <SectionSanctuaryHero
        testId="duas-sanctuary-hero"
        eyebrow="محراب الدعاء والمناجاة"
        title="ادعوني أستجب لكم"
        subtitle="الاستغفار، السبحة الحرة، موسوعة الأدعية، الاستخارة، ودعوات الأحباب في مكان واحد."
        metaItems={[
          `${formatArabicNumber(allDuas.length)} دعاءً`,
          `دفترك ${formatArabicNumber(duaJournal.length)}`,
          `الأحباب ${formatArabicNumber(belovedDuas.length)}`,
          `الاستغفار ${formatArabicNumber(allTimeIstighfar)}`,
        ]}
        ring={{
          percentage: istighfarPct,
          valueLabel: `${formatArabicNumber(istighfarPct)}٪`,
          caption: 'هدف الاستغفار',
          subcaption: `${formatArabicNumber(todayIstighfar)} / ${formatArabicNumber(dailyGoal)}`,
        }}
        primaryAction={{
          label: section === 'duas' ? 'خلوة المناجاة' : 'موسوعة الأدعية',
          icon:
            section === 'duas' ? (
              <Focus className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Sparkles className="h-4 w-4" aria-hidden="true" />
            ),
          testId: 'duas-hero-primary-btn',
          onClick: () => {
            setSection('duas');
            if (section === 'duas') {
              setDuaViewMode((m) => (m === 'focus' ? 'list' : 'focus'));
            }
          },
        }}
        extraSlot={
          onJumpToLibrarySection ? (
            <div className="grid grid-cols-2 gap-1.5 sm:flex sm:flex-wrap sm:items-center">
              <button
                type="button"
                data-testid="quick-jump-ruqyah"
                onClick={() => onJumpToLibrarySection('ruqyah')}
                className="btn-secondary inline-flex min-h-[34px] items-center justify-center gap-1.5 rounded-xl px-2.5 text-[11px] font-bold whitespace-nowrap sm:text-xs"
              >
                <ShieldCheck
                  className="h-3.5 w-3.5 shrink-0 text-[#14533D] dark:text-[#D4AF37]"
                  aria-hidden="true"
                />
                <span>الرقية الشرعية</span>
                <ArrowUpLeft className="h-3 w-3 shrink-0" aria-hidden="true" />
              </button>
              <button
                type="button"
                data-testid="quick-jump-names"
                onClick={() => onJumpToLibrarySection('names')}
                className="btn-secondary inline-flex min-h-[34px] items-center justify-center gap-1.5 rounded-xl px-2.5 text-[11px] font-bold whitespace-nowrap sm:text-xs"
              >
                <Sparkles
                  className="h-3.5 w-3.5 shrink-0 text-[#14533D] dark:text-[#D4AF37]"
                  aria-hidden="true"
                />
                <span className="truncate">أسماء الله الحسنى</span>
                <ArrowUpLeft className="h-3 w-3 shrink-0" aria-hidden="true" />
              </button>
            </div>
          ) : undefined
        }
        {...(lockedSection
          ? {}
          : {
              tabsAriaLabel: 'أقسام الاستغفار والسبحة والأدعية',
              tabGridClassName: 'grid-cols-3 lg:grid-cols-6',
              activeTabId: section,
              onSelectTab: (id: string) => setSection(id as DuasTabSection),
              tabs: [
                { id: 'istighfar', label: 'الاستغفار', testId: 'duas-tab-istighfar' },
                {
                  id: 'tasbih',
                  label: 'السبحة الحرة',
                  shortLabel: 'السبحة',
                  testId: 'duas-tab-tasbih',
                },
                {
                  id: 'duas',
                  label: 'موسوعة الأدعية',
                  shortLabel: 'الأدعية',
                  testId: 'duas-tab-duas',
                },
                {
                  id: 'times',
                  label: 'الإجابة والاستخارة',
                  shortLabel: 'الاستخارة',
                  testId: 'duas-tab-times',
                },
                { id: 'beloved', label: 'بظهر الغيب', testId: 'duas-tab-beloved' },
                {
                  id: 'journal',
                  label: 'دفتر الأدعية',
                  shortLabel: 'الدفتر',
                  testId: 'duas-tab-journal',
                },
              ],
            })}
      />

      {/* SECTION 1: Istighfar Tasbih */}
      {effectiveSection === 'istighfar' && (
        <IstighfarView
          todayCount={todayIstighfar}
          dailyGoal={dailyGoal}
          allTimeTotal={allTimeIstighfar}
          selectedFormula={selectedFormula}
          onSelectFormula={onSelectFormula}
          onIncrement={onIncrementIstighfar}
          onResetToday={onResetIstighfarToday}
          onUpdateGoal={onUpdateGoal}
          onOpenFocusMode={onOpenFocusIstighfar}
          hapticsEnabled={hapticsEnabled}
          soundEnabled={soundEnabled}
          tasbihTone={tasbihTone}
          onChangeTasbihTone={onChangeTasbihTone}
        />
      )}

      {/* SECTION 1.5: Free Multi-Dhikr Electronic Tasbih */}
      {effectiveSection === 'tasbih' && (
        <FreeTasbihView
          items={tasbihItems}
          onIncrementItem={onIncrementTasbih}
          onResetItemRound={onResetTasbihRound}
          onAddCustomItem={onAddCustomTasbih}
          onDeleteCustomItem={onDeleteCustomTasbih}
          onUpdateItemTarget={onUpdateTasbihTarget}
          hapticsEnabled={hapticsEnabled}
          soundEnabled={soundEnabled}
          tasbihTone={tasbihTone}
          onChangeTasbihTone={onChangeTasbihTone}
        />
      )}

      {/* SECTION 2: Expanded 120+ Duas Encyclopedia + Daily Dua Wird + Focus Munajat */}
      {effectiveSection === 'duas' && (
        <div
          data-testid="duas-encyclopedia-section"
          className="space-y-4"
        >
          {/* Header Mode Bar: Encyclopedia / My Daily Dua Wird / Focus Munajat */}
          <div className="sanctuary-card flex flex-wrap items-center justify-between gap-3 rounded-3xl p-4 sm:p-5">
            <div>
              <h2 className="text-base font-bold text-[#15241F] sm:text-lg dark:text-[#F4EFE4]">
                موسوعة الأدعية المأثورة ({formatArabicNumber(allDuas.length)} دعاءً)
              </h2>
              <p className="mt-0.5 text-xs text-[#586A63] dark:text-[#98ACA5]">
                تضم أدعية «ربّنا» الأربعين كاملة وجوامع الدعاء النبوي والشفاء والرزق والكرب والسفر
              </p>
            </div>

            <div className="segmented-track grid grid-cols-3 gap-1">
              <button
                type="button"
                data-testid="duas-mode-list"
                onClick={() => setDuaViewMode('list')}
                className={`segmented-tab !min-h-[38px] inline-flex items-center gap-1.5 !px-3 text-xs font-bold whitespace-nowrap ${
                  duaViewMode === 'list' ? 'segmented-tab-active' : ''
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
                <span>الموسوعة</span>
              </button>
              <button
                type="button"
                data-testid="duas-mode-wird"
                onClick={() => setDuaViewMode('wird')}
                className={`segmented-tab !min-h-[38px] inline-flex items-center gap-1.5 !px-3 text-xs font-bold whitespace-nowrap ${
                  duaViewMode === 'wird' ? 'segmented-tab-active' : ''
                }`}
              >
                <ListChecks className="h-3.5 w-3.5" aria-hidden="true" />
                <span>وِردي ({formatArabicNumber(wirdDuas.length)})</span>
              </button>
              <button
                type="button"
                data-testid="duas-mode-focus"
                onClick={() => {
                  setFocusDuaIndex(0);
                  setDuaViewMode('focus');
                }}
                className={`segmented-tab !min-h-[38px] inline-flex items-center gap-1.5 !px-3 text-xs font-bold whitespace-nowrap ${
                  duaViewMode === 'focus' ? 'segmented-tab-active' : ''
                }`}
              >
                <Focus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>خلوة المناجاة</span>
              </button>
            </div>
          </div>

          {/* SUB-MODE A: Daily Dua Wird (وِردي الدعائي اليومي) */}
          {duaViewMode === 'wird' && (
            <div data-testid="daily-dua-wird-panel" className="space-y-4">
              <section className="sanctuary-card rounded-3xl p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-base font-bold text-[#15241F] dark:text-[#F4EFE4]">
                      وِردي الدعائي اليومي
                    </h3>
                    <p className="mt-0.5 text-xs text-[#586A63] dark:text-[#98ACA5]">
                      اجمع أدعيتك اليومية الثابتة في قائمة واحدة وتابع قراءتها كل يوم
                    </p>
                  </div>
                  <span className="text-sm font-bold text-[#124E39] tabular-nums dark:text-[#E5C66F]">
                    {formatArabicNumber(wirdDoneCount)} /{' '}
                    {formatArabicNumber(wirdDuas.length)} ({formatArabicNumber(wirdPct)}٪)
                  </span>
                </div>

                {wirdDuas.length > 0 && (
                  <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#EAE4D8] dark:bg-[#0A1412]">
                    <div
                      className="h-full rounded-full bg-[#14533D] transition-[width] duration-200 dark:bg-[#D4AF37]"
                      style={{ width: `${wirdPct}%` }}
                    />
                  </div>
                )}
              </section>

              {wirdDuas.length === 0 ? (
                <div className="sanctuary-card rounded-3xl p-8 text-center">
                  <p className="text-sm font-bold text-[#15241F] dark:text-[#F4EFE4]">
                    وِردك الدعائي اليومي فارغ حاليًا
                  </p>
                  <p className="mt-1 text-xs text-[#586A63] dark:text-[#98ACA5]">
                    اضغط زر «+ لوِردي» على أي دعاء في الموسوعة لإضافته هنا ومواظبتك عليه يوميًا.
                  </p>
                  <button
                    type="button"
                    onClick={() => setDuaViewMode('list')}
                    className="btn-primary mt-4 min-h-[42px] rounded-xl px-5 text-xs font-bold"
                  >
                    تصفح موسوعة الأدعية
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {wirdDuas.map((dua) => {
                    const doneToday = todayWirdDoneIds.includes(dua.id);
                    const isSpeaking = speakingId === `wird-${dua.id}`;
                    return (
                      <article
                        key={dua.id}
                        className={`sanctuary-card rounded-3xl p-5 transition-colors ${
                          doneToday
                            ? 'border-[#2E9E6B]/50 bg-[#2E9E6B]/6 dark:border-[#4AD295]/40'
                            : ''
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h4 className="text-xs font-bold text-[#14533D] dark:text-[#E5C66F]">
                            {dua.title}
                          </h4>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                handleSpeak(`wird-${dua.id}`, dua.text)
                              }
                              aria-label={`الاستماع لـ ${dua.title}`}
                              className="btn-secondary flex h-9 w-9 items-center justify-center rounded-xl"
                            >
                              {isSpeaking ? (
                                <VolumeX className="h-4 w-4" aria-hidden="true" />
                              ) : (
                                <Volume2 className="h-4 w-4" aria-hidden="true" />
                              )}
                            </button>
                            {onToggleDuaInWird && (
                              <button
                                type="button"
                                onClick={() => onToggleDuaInWird(dua.id)}
                                aria-label={`إزالة ${dua.title} من وِردي`}
                                className="btn-secondary flex h-9 w-9 items-center justify-center rounded-xl text-rose-500"
                              >
                                <Trash2 className="h-4 w-4" aria-hidden="true" />
                              </button>
                            )}
                          </div>
                        </div>

                        <p className="font-quran mt-2.5 text-xl leading-[2.05] text-[#15241F] dark:text-[#F4EFE4]">
                          {dua.text}
                        </p>

                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#E6DEC8]/70 pt-3 dark:border-white/10">
                          <span className="text-xs text-[#586A63] dark:text-[#98ACA5]">
                            {dua.source ?? 'دعاء مأثور'}
                          </span>
                          {onToggleDuaWirdDoneToday && (
                            <button
                              type="button"
                              onClick={() => onToggleDuaWirdDoneToday(dua.id)}
                              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-4 text-xs font-bold transition-colors ${
                                doneToday
                                  ? 'bg-[#2E9E6B] text-white'
                                  : 'btn-primary'
                              }`}
                            >
                              <Check className="h-4 w-4" aria-hidden="true" />
                              <span>
                                {doneToday ? 'قرأته اليوم ✓' : 'تمّت القراءة اليوم'}
                              </span>
                            </button>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* SUB-MODE B: Focus Munajat (خلوة المناجاة — دعاء بدعاء) */}
          {duaViewMode === 'focus' && activeFocusDua && (
            <section
              data-testid="dua-focus-munajat"
              className="sanctuary-card mx-auto max-w-2xl rounded-3xl p-6 text-center sm:p-8"
            >
              <div className="flex items-center justify-between text-xs text-[#586A63] tabular-nums dark:text-[#98ACA5]">
                <span className="font-bold text-[#124E39] dark:text-[#E5C66F]">
                  خلوة المناجاة · دعاء {formatArabicNumber(focusDuaIndex + 1)} من{' '}
                  {formatArabicNumber(focusQueue.length)}
                </span>
                <button
                  type="button"
                  onClick={() => setDuaViewMode('list')}
                  className="font-bold text-[#14533D] hover:underline dark:text-[#E5C66F]"
                >
                  العودة للموسوعة
                </button>
              </div>

              <h3 className="mt-4 text-sm font-bold text-[#124E39] dark:text-[#E5C66F]">
                {activeFocusDua.title}
              </h3>

              <p className="font-quran mt-4 rounded-3xl border border-[#D4AF37]/30 bg-[#FBF7EC] px-5 py-7 text-2xl leading-[2.2] text-[#15241F] sm:text-3xl dark:bg-[#0A1815] dark:text-[#F4EFE4]">
                {activeFocusDua.text}
              </p>

              {activeFocusDua.source && (
                <p className="mt-3 text-xs text-[#586A63] dark:text-[#98ACA5]">
                  {activeFocusDua.source}
                </p>
              )}

              <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    handleSpeak(`focus-${activeFocusDua.id}`, activeFocusDua.text)
                  }
                  className="btn-secondary inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-4 text-xs font-bold"
                >
                  {speakingId === `focus-${activeFocusDua.id}` ? (
                    <VolumeX className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Volume2 className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>استماع صوتي</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    downloadDhikrOrNameCardPng({
                      badge: 'موسوعة الأدعية',
                      title: activeFocusDua.title,
                      mainText: activeFocusDua.text,
                      subtitle: activeFocusDua.source,
                      filePrefix: `wird-dua-${activeFocusDua.id}`,
                    })
                  }
                  className="btn-secondary inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-4 text-xs font-bold"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>بطاقة صورة</span>
                </button>
              </div>

              <div className="mt-6 flex items-center justify-between gap-2 border-t border-[#E6DEC8]/80 pt-4 dark:border-white/10">
                <button
                  type="button"
                  onClick={() =>
                    setFocusDuaIndex(
                      (i) => (i - 1 + focusQueue.length) % focusQueue.length
                    )
                  }
                  className="btn-secondary inline-flex min-h-[44px] items-center gap-1 rounded-xl px-4 text-xs font-bold"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  <span>السابق</span>
                </button>

                <button
                  type="button"
                  data-testid="dua-focus-next-btn"
                  onClick={() => {
                    if (
                      dailyDuaWird.duaIds.includes(activeFocusDua.id) &&
                      !todayWirdDoneIds.includes(activeFocusDua.id) &&
                      onToggleDuaWirdDoneToday
                    ) {
                      onToggleDuaWirdDoneToday(activeFocusDua.id);
                    }
                    setFocusDuaIndex((i) => (i + 1) % focusQueue.length);
                  }}
                  className="btn-primary inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-5 text-xs font-bold"
                >
                  <span>آمين — التالي</span>
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </section>
          )}

          {/* SUB-MODE C: Full Encyclopedia List (120+ Duas, 40 Rabbanas, Audio, PNG, Add to Wird) */}
          {duaViewMode === 'list' && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-1.5">
                  {DUA_CATEGORIES.map((cat) => (
                    <button
                      key={cat.key}
                      type="button"
                      data-testid={`dua-cat-${cat.key}`}
                      onClick={() => setDuaFilter(cat.key)}
                      className={`min-h-[38px] rounded-xl border px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                        duaFilter === cat.key
                          ? 'border-[#14533D] bg-[#14533D] text-white dark:border-[#D4AF37] dark:bg-[#D4AF37] dark:text-[#0A1412]'
                          : 'border-[#E5DEC9] bg-white text-[#5B6B65] dark:border-white/10 dark:bg-[#0D1C19] dark:text-[#98ACA5]'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setShowAddDua((v) => !v)}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#14533D] px-4 py-2 text-xs font-semibold whitespace-nowrap text-white dark:bg-[#D4AF37] dark:text-[#0A1412]"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>إضافة دعائك الخاص</span>
                </button>
              </div>

              {/* Search Duas */}
              <div className="relative">
                <Search
                  className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-[#5B6B65] dark:text-[#98ACA5]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={duaSearch}
                  onChange={(e) => setDuaSearch(e.target.value)}
                  placeholder="ابحث في ١٢٠+ دعاءً وأدعية ربّنا الأربعين..."
                  aria-label="ابحث في الأدعية"
                  className="min-h-[44px] w-full rounded-2xl border border-[#E5DEC9] bg-white pr-10 pl-4 text-sm text-[#16221E] placeholder:text-[#5B6B65]/75 focus-visible:outline-2 focus-visible:outline-[#D4AF37] dark:border-white/10 dark:bg-[#0D1C19] dark:text-[#F3EFE6] dark:placeholder:text-[#98ACA5]/70"
                />
              </div>

              {showAddDua && (
                <form
                  onSubmit={handleSaveCustomDua}
                  className="space-y-3 rounded-3xl border border-[#D4AF37]/30 bg-white p-5 dark:bg-[#0D1C19]"
                >
                  <div>
                    <label
                      htmlFor="custom-dua-title"
                      className="block text-xs font-semibold text-[#5B6B65] dark:text-[#98ACA5]"
                    >
                      عنوان الدعاء
                    </label>
                    <input
                      id="custom-dua-title"
                      type="text"
                      maxLength={100}
                      value={newDuaTitle}
                      onChange={(e) => setNewDuaTitle(e.target.value)}
                      placeholder="مثال: دعاء تيسير مشروعي ورزقي"
                      className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#E5DEC9] bg-[#FAF8F5] px-3.5 text-sm text-[#16221E] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#F3EFE6]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="custom-dua-text"
                      className="block text-xs font-semibold text-[#5B6B65] dark:text-[#98ACA5]"
                    >
                      نص الدعاء
                    </label>
                    <textarea
                      id="custom-dua-text"
                      rows={3}
                      required
                      maxLength={1000}
                      value={newDuaText}
                      onChange={(e) => setNewDuaText(e.target.value)}
                      placeholder="اكتب دعاءك هنا..."
                      className="mt-1.5 w-full rounded-xl border border-[#E5DEC9] bg-[#FAF8F5] p-3.5 text-sm text-[#16221E] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#F3EFE6]"
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowAddDua(false)}
                      className="min-h-[44px] rounded-xl px-4 py-2 text-xs font-semibold text-[#5B6B65] dark:text-[#98ACA5]"
                    >
                      إلغاء
                    </button>
                    <button
                      type="submit"
                      className="min-h-[44px] rounded-xl bg-[#14533D] px-5 py-2 text-xs font-semibold text-white dark:bg-[#D4AF37] dark:text-[#0A1412]"
                    >
                      حفظ الدعاء
                    </button>
                  </div>
                </form>
              )}

              {filteredDuas.length === 0 ? (
                <div className="rounded-3xl border border-[#E5DEC9] bg-white p-8 text-center text-sm text-[#5B6B65] dark:border-white/10 dark:bg-[#0D1C19] dark:text-[#98ACA5]">
                  لا توجد أدعية مطابقة حاليًا.
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                  {filteredDuas.map((dua) => {
                    const isFav = favoriteDuaIds.includes(dua.id);
                    const isCopied = copiedId === dua.id;
                    const isSpeaking = speakingId === dua.id;
                    const inWird = dailyDuaWird.duaIds.includes(dua.id);

                    return (
                      <article
                        key={dua.id}
                        className="sanctuary-card flex flex-col justify-between rounded-3xl p-5 transition-colors hover:border-[#D4AF37]/50"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="text-xs font-bold text-[#14533D] dark:text-[#D4AF37]">
                              {dua.title}
                            </h3>
                            <div className="flex items-center gap-0.5">
                              <button
                                type="button"
                                onClick={() => handleSpeak(dua.id, dua.text)}
                                aria-label={`الاستماع لـ ${dua.title}`}
                                className="flex h-8 w-8 items-center justify-center rounded-xl text-[#14533D] hover:bg-black/5 dark:text-[#D4AF37] dark:hover:bg-white/10"
                              >
                                {isSpeaking ? (
                                  <VolumeX className="h-4 w-4" aria-hidden="true" />
                                ) : (
                                  <Volume2 className="h-4 w-4" aria-hidden="true" />
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  downloadDhikrOrNameCardPng({
                                    badge: 'موسوعة الأدعية',
                                    title: dua.title,
                                    mainText: dua.text,
                                    subtitle: dua.source,
                                    filePrefix: `wird-dua-${dua.id}`,
                                  })
                                }
                                aria-label={`تصدير ${dua.title} كصورة`}
                                className="flex h-8 w-8 items-center justify-center rounded-xl text-[#586A63] hover:bg-black/5 dark:text-[#98ACA5] dark:hover:bg-white/10"
                              >
                                <Download className="h-4 w-4" aria-hidden="true" />
                              </button>
                              <WhatsAppShareButton
                                variant="icon"
                                ariaLabel={`مشاركة دعاء ${dua.title} على واتساب`}
                                text={formatDuaOrDhikrForShare({
                                  title: dua.title,
                                  text: dua.text,
                                  sourceOrVirtue: dua.source,
                                })}
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  void handleCopyText(dua.id, dua.text);
                                }}
                                aria-label={`نسخ ${dua.title}`}
                                className="flex h-8 w-8 items-center justify-center rounded-xl text-[#586A63] hover:bg-black/5 hover:text-[#16221E] dark:text-[#98ACA5] dark:hover:bg-white/5 dark:hover:text-[#F3EFE6]"
                              >
                                {isCopied ? (
                                  <Check
                                    className="h-4 w-4 text-[#2E9E6B]"
                                    aria-hidden="true"
                                  />
                                ) : (
                                  <Copy className="h-4 w-4" aria-hidden="true" />
                                )}
                              </button>

                              <button
                                type="button"
                                onClick={() => onToggleFavoriteDua(dua.id)}
                                aria-label={`${isFav ? 'إزالة من' : 'إضافة إلى'} المفضلة: ${dua.title}`}
                                className={`flex h-8 w-8 items-center justify-center rounded-xl transition-colors ${
                                  isFav
                                    ? 'text-[#D4AF37]'
                                    : 'text-[#5B6B65] hover:text-[#16221E] dark:text-[#98ACA5]'
                                }`}
                              >
                                <Star
                                  className="h-4 w-4"
                                  fill={isFav ? 'currentColor' : 'none'}
                                  aria-hidden="true"
                                />
                              </button>

                              {dua.isCustom && (
                                <button
                                  type="button"
                                  onClick={() => onDeleteCustomDua(dua.id)}
                                  aria-label={`حذف ${dua.title}`}
                                  className="flex h-8 w-8 items-center justify-center rounded-xl text-[#5B6B65] hover:text-red-500 dark:text-[#98ACA5]"
                                >
                                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                                </button>
                              )}
                            </div>
                          </div>

                          <p className="font-quran mt-2 text-xl leading-[2.05] text-[#16221E] dark:text-[#F3EFE6]">
                            {dua.text}
                          </p>
                        </div>

                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#E5DEC9]/60 pt-2.5 dark:border-white/10">
                          <span className="text-xs text-[#5B6B65] dark:text-[#98ACA5]">
                            {dua.source ?? 'دعاء مأثور'}
                          </span>
                          {onToggleDuaInWird && (
                            <button
                              type="button"
                              data-testid={`dua-wird-toggle-${dua.id}`}
                              onClick={() => onToggleDuaInWird(dua.id)}
                              className={`inline-flex min-h-[34px] items-center gap-1 rounded-xl px-2.5 text-[11px] font-bold transition-colors ${
                                inWird
                                  ? 'bg-[#14533D]/15 text-[#14533D] dark:bg-[#D4AF37]/20 dark:text-[#E5C66F]'
                                  : 'border border-[#E5DEC9] bg-[#FAF8F5] text-[#586A63] hover:text-[#16221E] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#98ACA5]'
                              }`}
                            >
                              {inWird ? (
                                <>
                                  <BookmarkCheck
                                    className="h-3.5 w-3.5"
                                    aria-hidden="true"
                                  />
                                  <span>في وِردي ✓</span>
                                </>
                              ) : (
                                <>
                                  <BookmarkPlus
                                    className="h-3.5 w-3.5"
                                    aria-hidden="true"
                                  />
                                  <span>+ لوِردي</span>
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* SECTION 2.5: Live Dua Answer Times, Etiquette & Interactive Istikhara */}
      {effectiveSection === 'times' && (
        <DuaTimesAndIstikharaPanel
          prayerSchedule={prayerSchedule}
          nowMinutesFromMidnight={nowMinutesFromMidnight}
          isFriday={isFriday}
          istikharaLog={istikharaLog}
          onAddIstikharaRecord={onAddIstikharaRecord ?? (() => {})}
          onUpdateIstikharaOutcome={onUpdateIstikharaOutcome ?? (() => {})}
          onDeleteIstikharaRecord={onDeleteIstikharaRecord ?? (() => {})}
        />
      )}

      {/* SECTION 2.75: Beloved Duas (Prayers in Absentia / بظهر الغيب) */}
      {effectiveSection === 'beloved' && (
        <PrivacyPinGate
          pinHash={effectivePinHash}
          isUnlocked={isPrivacyUnlocked}
          onUnlock={onUnlockPrivacy}
          sectionTitle="قائمة دعوات بظهر الغيب"
        >
          <BelovedDuasCard
            people={belovedDuas}
            todayCairo={todayCairo}
            onAddPerson={onAddBelovedPerson}
            onEditPerson={onEditBelovedPerson}
            onTogglePrayedToday={onToggleBelovedPrayedToday}
            onPrayAllToday={onPrayAllBelovedToday}
            onDeletePerson={onDeleteBelovedPerson}
          />
        </PrivacyPinGate>
      )}

      {/* SECTION 3: Upgraded Dated Daily Dua Journal */}
      {effectiveSection === 'journal' && (
        <PrivacyPinGate
          pinHash={effectivePinHash}
          isUnlocked={isPrivacyUnlocked}
          onUnlock={onUnlockPrivacy}
          sectionTitle="دفتر الأدعية والخواطر"
        >
          <DuaJournalPanel
            entries={duaJournal}
            todayCairo={todayCairo}
            onAddEntry={onAddJournalEntry}
            onEditEntry={onEditJournalEntry ?? (() => {})}
            onTogglePin={onToggleJournalPin ?? (() => {})}
            onTogglePersistToday={onToggleJournalPersistToday ?? (() => {})}
            onToggleAnswered={onToggleJournalAnswered}
            onSaveGratitudeNote={onSaveJournalGratitudeNote ?? (() => {})}
            onDeleteEntry={onDeleteJournalEntry}
          />
        </PrivacyPinGate>
      )}
    </div>
  );
};
