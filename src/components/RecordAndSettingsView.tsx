import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  BarChart3,
  Bell,
  Check,
  Clock,
  CloudDownload,
  Compass,
  Database,
  Download,
  FileText,
  LayoutList,
  Loader2,
  Lock,
  MapPin,
  Minus,
  Moon,
  Plus,
  Radio,
  RotateCcw,
  Send,
  ShieldCheck,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Sun,
  SunMoon,
  Type,
  Upload,
  UserRound,
  Vibrate,
  Volume2,
} from 'lucide-react';
import {
  AUTO_DHIKR_CATEGORY_LABELS,
  AUTO_DHIKR_INTERVAL_OPTIONS,
} from '../data/athkariEnhancementsData';
import { AQEEDAH_ANCHOR, RECITER_OPTIONS } from '../data/quranFallback';
import {
  getOfflineCachedAudioCount,
  type OfflinePackProgress,
} from '../services/quranService';
import type {
  AutoDhikrCategory,
  AutoDhikrIntervalMinutes,
  CardsStudioState,
  DailyWirdLog,
  FastingTrackerState,
  FridaySunnahKey,
  HeatmapDay,
  LifetimeTotals,
  ManasikProgress,
  MuhasabahKey,
  QadaPrayersState,
  ReciterId,
  RepentanceState,
  SadaqahKey,
  SeasonalPlannerState,
  TasbihTone,
  UiFontScale,
  UserSettings,
  WasiyyahState,
  ZakatState,
} from '../types/wird';
import {
  DEFAULT_PRAYER_LOCATION,
  hashPrivacyPin,
  isBackupReminderDue,
  PRAYER_CITY_PRESETS,
  verifyPrivacyPin,
} from '../utils/companionToolsLogic';
import { clampPrayerOffsetMinutes } from '../utils/finalMasterLogic';
import {
  clampQuranFontSize,
  READING_FONT_OPTIONS,
  resolveReadingFontOption,
} from '../utils/readingTypographyLogic';
import { playTasbihSound } from '../utils/tasbihAudio';
import {
  buildLast30DaysHeatmap,
  formatArabicNumber,
  getCairoFormattedDates,
} from '../utils/wirdLogic';
import { HarvestReportCard } from './HarvestReportCard';
import {
  MuslimToolsView,
  type MuslimToolsJumpRequest,
} from './MuslimToolsView';
import { PWAInstallButton } from './PWAInstallButton';
import { ShareAppButton } from './ShareAppButton';
import { SectionSanctuaryHero } from './SectionSanctuaryHero';
import { SalawatNotifySettingsCard } from './SalawatNotifySettingsCard';

interface RecordAndSettingsViewProps {
  todayCairo: string;
  logsMap: Record<string, DailyWirdLog>;
  heatmapDays: HeatmapDay[];
  streakDays: number;
  lifetimeTotals: LifetimeTotals;
  settings: UserSettings;
  onUpdateSettings: (patch: Partial<UserSettings>) => void;
  notificationPermission: NotificationPermission | 'unsupported';
  notificationStatusMessage: string | null;
  onRequestNotificationPermission: () => Promise<void>;
  onSendTestNotification: () => Promise<void>;
  lastBackupAt: string | null;
  onExportBackup: () => void;
  onImportBackupFile: (file: File) => Promise<{ ok: boolean; message: string }>;
  onDownloadOfflinePack: (
    onProgress: (p: OfflinePackProgress) => void
  ) => Promise<OfflinePackProgress>;
  onResetHistory: () => void;
  fridaySunnahDone?: Partial<Record<FridaySunnahKey, boolean>>;
  onToggleFridaySunnah: (key: FridaySunnahKey) => void;
  onJumpToKahf: () => void;
  muhasabahDone?: Partial<Record<MuhasabahKey, boolean>>;
  muhasabahNote?: string | null;
  onToggleMuhasabah: (key: MuhasabahKey) => void;
  onUpdateMuhasabahNote: (note: string) => void;
  sadaqahDone?: Partial<Record<SadaqahKey, boolean>>;
  onToggleSadaqah: (key: SadaqahKey) => void;
  fastingTracker: FastingTrackerState;
  onUpdateFastingTracker: (next: FastingTrackerState) => void;
  qadaPrayers: QadaPrayersState;
  onUpdateQadaPrayers: (next: QadaPrayersState) => void;
  wasiyyah: WasiyyahState;
  onUpdateWasiyyah: (next: WasiyyahState) => void;
  seasonalPlanner: SeasonalPlannerState;
  onUpdateSeasonalPlanner: (next: SeasonalPlannerState) => void;
  manasik: ManasikProgress;
  onUpdateManasik: (next: ManasikProgress) => void;
  repentance: RepentanceState;
  onUpdateRepentance: (next: RepentanceState) => void;
  zakatState: ZakatState;
  onUpdateZakatState: (next: ZakatState) => void;
  cardsStudio: CardsStudioState;
  onUpdateCardsStudio: (next: CardsStudioState) => void;
  salawatCount: number;
  onAddSalawat: (delta: number) => void;
  heartJump?: { stateId: string | null; nonce: number };
  toolsJump?: MuslimToolsJumpRequest | null;
  onOpenKnowledgeGuide?: (guideId: string) => void;
  isPrivacyUnlocked: boolean;
  onUnlockPrivacy: () => void;
  onLockPrivacyNow: () => void;
  practicedSunnahCount?: number;
  duaJournalCount?: number;
  belovedDuasCount?: number;
  onExportReadableJournal?: () => void;
  onTriggerAutoDhikrNow?: () => void;
  onOpenQuranRadio?: () => void;
  /** سلم الصفحات المستقلة: 'tools' صفحة الأذكار والمحاسبة، 'record' صفحة السجل والإعدادات */
  forcedPane?: 'tools' | 'record';
}

const MULTIPLIER_OPTIONS = [1.0, 1.2, 1.5];

const UI_FONT_SCALE_OPTIONS: Array<{
  key: UiFontScale;
  label: string;
  pct: string;
}> = [
  { key: 'normal', label: 'عادي', pct: '١٠٠٪' },
  { key: 'comfortable', label: 'مريح', pct: '١٠٦٪' },
  { key: 'large', label: 'كبير', pct: '١١٢٪' },
];

export const RecordAndSettingsView: React.FC<RecordAndSettingsViewProps> = ({
  todayCairo,
  logsMap,
  heatmapDays,
  streakDays,
  lifetimeTotals,
  settings,
  onUpdateSettings,
  notificationPermission,
  notificationStatusMessage,
  onRequestNotificationPermission,
  onSendTestNotification,
  lastBackupAt,
  onExportBackup,
  onImportBackupFile,
  onDownloadOfflinePack,
  onResetHistory,
  fridaySunnahDone,
  onToggleFridaySunnah,
  onJumpToKahf,
  muhasabahDone,
  muhasabahNote,
  onToggleMuhasabah,
  onUpdateMuhasabahNote,
  sadaqahDone,
  onToggleSadaqah,
  fastingTracker,
  onUpdateFastingTracker,
  qadaPrayers,
  onUpdateQadaPrayers,
  wasiyyah,
  onUpdateWasiyyah,
  seasonalPlanner,
  onUpdateSeasonalPlanner,
  manasik,
  onUpdateManasik,
  repentance,
  onUpdateRepentance,
  zakatState,
  onUpdateZakatState,
  cardsStudio,
  onUpdateCardsStudio,
  salawatCount,
  onAddSalawat,
  heartJump,
  toolsJump,
  onOpenKnowledgeGuide,
  isPrivacyUnlocked,
  onUnlockPrivacy,
  onLockPrivacyNow,
  practicedSunnahCount = 0,
  duaJournalCount = 0,
  belovedDuasCount = 0,
  onExportReadableJournal,
  onTriggerAutoDhikrNow,
  onOpenQuranRadio,
  /** سلم الصفحات المستقلة: عندما يُمرَّر يصبح العرض صفحة واحدة بلا تبويب */
  forcedPane,
}) => {
  const [subTab, setSubTab] = useState<'tools' | 'record'>('tools');
  const effectivePane = forcedPane ?? subTab;
  const [heatmapRange, setHeatmapRange] = useState<30 | 90>(30);
  const [selectedDay, setSelectedDay] = useState<HeatmapDay | null>(
    heatmapDays[heatmapDays.length - 1] ?? null
  );
  const [notifBusy, setNotifBusy] = useState(false);
  const [testBusy, setTestBusy] = useState(false);
  const [backupMessage, setBackupMessage] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);
  const [offlineBusy, setOfflineBusy] = useState(false);
  const [offlineProgress, setOfflineProgress] =
    useState<OfflinePackProgress | null>(null);
  const [cachedAudioCount, setCachedAudioCount] = useState<number>(0);
  const [showResetHistoryModal, setShowResetHistoryModal] = useState(false);
  const [displayNameDraft, setDisplayNameDraft] = useState(
    settings.display_name || ''
  );
  const [nameSavedFlash, setNameSavedFlash] = useState(false);
  const [pinDraft, setPinDraft] = useState('');
  const [pinConfirmDraft, setPinConfirmDraft] = useState('');
  const [pinCurrentDraft, setPinCurrentDraft] = useState('');
  const [pinFeedback, setPinFeedback] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setDisplayNameDraft(settings.display_name || '');
  }, [settings.display_name]);

  useEffect(() => {
    void getOfflineCachedAudioCount().then(setCachedAudioCount);
  }, []);

  useEffect(() => {
    if (heartJump && heartJump.nonce > 0) {
      if (!forcedPane) setSubTab('tools');
      window.setTimeout(() => {
        document
          .getElementById('heart-pharmacy-section')
          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    }
  }, [heartJump, forcedPane]);

  useEffect(() => {
    if (toolsJump && toolsJump.nonce > 0) {
      if (!forcedPane) setSubTab('tools');
    }
  }, [toolsJump, forcedPane]);

  const activeLoggedDays = useMemo(
    () =>
      Object.values(logsMap).filter(
        (l) =>
          (l.morning_tahlil_count || 0) > 0 ||
          (l.evening_tahlil_count || 0) > 0 ||
          (l.istighfar_count || 0) > 0 ||
          Object.values(l.prayers_done ?? {}).some(Boolean)
      ).length,
    [logsMap]
  );

  const backupReminder = useMemo(
    () => isBackupReminderDue(lastBackupAt, activeLoggedDays, Date.now(), 7),
    [lastBackupAt, activeLoggedDays]
  );

  const fastedDaysTotal = useMemo(
    () => Object.keys(fastingTracker.fastedDates ?? {}).length,
    [fastingTracker.fastedDates]
  );

  const displayedHeatmapDays = useMemo(
    () =>
      heatmapRange === 30
        ? heatmapDays
        : buildLast30DaysHeatmap(logsMap, todayCairo, 90),
    [heatmapDays, heatmapRange, logsMap, todayCairo]
  );

  const selectedDayLog = useMemo(
    () => (selectedDay ? logsMap[selectedDay.date] ?? null : null),
    [logsMap, selectedDay]
  );

  const localStorageKb = useMemo(() => {
    try {
      let bytes = 0;
      for (let i = 0; i < window.localStorage.length; i += 1) {
        const k = window.localStorage.key(i);
        if (k) {
          bytes += (k.length + (window.localStorage.getItem(k)?.length ?? 0)) * 2;
        }
      }
      return Math.max(1, Math.round(bytes / 1024));
    } catch {
      return 0;
    }
  }, [logsMap, zakatState, cardsStudio, wasiyyah, repentance]);

  const handleSaveDisplayName = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = displayNameDraft.trim().slice(0, 32);
    onUpdateSettings({ display_name: cleaned });
    setNameSavedFlash(true);
    window.setTimeout(() => setNameSavedFlash(false), 1600);
  };

  const handleSetPrivacyPin = (e: React.FormEvent) => {
    e.preventDefault();
    const p1 = pinDraft.trim();
    const p2 = pinConfirmDraft.trim();
    if (!/^\d{4,6}$/.test(p1)) {
      setPinFeedback({
        ok: false,
        text: 'الرمز السري يجب أن يتكون من ٤ إلى ٦ أرقام فقط.',
      });
      return;
    }
    if (p1 !== p2) {
      setPinFeedback({ ok: false, text: 'الرمزان غير متطابقين.' });
      return;
    }
    onUpdateSettings({ privacy_pin_hash: hashPrivacyPin(p1) });
    onUnlockPrivacy();
    setPinDraft('');
    setPinConfirmDraft('');
    setPinFeedback({
      ok: true,
      text: 'تم تفعيل قفل الخصوصية بنجاح لحماية دفترك ووصيتك ومحاسبتك.',
    });
  };

  const handleDisablePrivacyPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!verifyPrivacyPin(pinCurrentDraft, settings.privacy_pin_hash)) {
      setPinFeedback({ ok: false, text: 'الرمز السري الحالي غير صحيح.' });
      return;
    }
    onUpdateSettings({ privacy_pin_hash: null });
    onUnlockPrivacy();
    setPinCurrentDraft('');
    setPinFeedback({ ok: true, text: 'تم إيقاف قفل الخصوصية.' });
  };

  const handleRequestNotif = async () => {
    setNotifBusy(true);
    await onRequestNotificationPermission();
    setNotifBusy(false);
  };

  const handleTestNotif = async () => {
    setTestBusy(true);
    await onSendTestNotification();
    setTestBusy(false);
  };

  const handleExportClick = () => {
    onExportBackup();
    setBackupMessage({
      ok: true,
      text: 'تم تنزيل ملف النسخة الاحتياطية على جهازك بنجاح.',
    });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const result = await onImportBackupFile(file);
    setBackupMessage({ ok: result.ok, text: result.message });
  };

  const handlePrepareOfflinePack = async () => {
    if (offlineBusy) return;
    setOfflineBusy(true);
    try {
      const result = await onDownloadOfflinePack((prog) => {
        setOfflineProgress(prog);
      });
      setOfflineProgress(result);
      const count = await getOfflineCachedAudioCount();
      setCachedAudioCount(count);
    } finally {
      setOfflineBusy(false);
    }
  };

  const formattedLastBackup = lastBackupAt
    ? getCairoFormattedDates(new Date(lastBackupAt)).gregorian
    : null;

  const recent30AvgPct = Math.round(
    heatmapDays.reduce((sum, d) => sum + d.percentage, 0) /
      Math.max(1, heatmapDays.length)
  );
  const activeReadingFont = resolveReadingFontOption(settings.reading_font_family);

  return (
    <div className="animate-view-enter space-y-3.5 sm:space-y-4">
      {/* Compact Muslim Tools, Record & Settings Sanctuary Hero */}
      {/* في الصفحات المستقلة (forcedPane) يختفي التبويب وزر التبديل — صفحة واحدة بلا دور */}
      <SectionSanctuaryHero
        testId="record-sanctuary-hero"
        eyebrow="زاد المسلم · الأدوات والسجل والإعدّادات"
        title="سجلّ الثبات وزاد الطريق"
        subtitle="القبلة والزكاة والصيام والمناسك وركن الجمعة والبطاقات، إلى جانب سجلّك وتخصيص الخطوط."
        metaItems={[
          `السلسلة ${formatArabicNumber(streakDays)} يوم`,
          `${formatArabicNumber(lifetimeTotals.completed_days)} يومًا تامًا`,
          `${formatArabicNumber(lifetimeTotals.total_adhkar)} ذكرًا`,
          `الخط: ${activeReadingFont.shortLabelAr}`,
        ]}
        ring={{
          percentage: recent30AvgPct,
          valueLabel: `${formatArabicNumber(recent30AvgPct)}٪`,
          caption: 'آخر ٣٠ يومًا',
          subcaption: `أطول سلسلة ${formatArabicNumber(lifetimeTotals.longest_streak)} يوم`,
        }}
        {...(forcedPane
          ? {}
          : {
              primaryAction: {
                label: subTab === 'tools' ? 'الإعدّادات والخطوط' : 'الأدوات والمحاسبة',
                icon:
                  subTab === 'tools' ? (
                    <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Compass className="h-4 w-4" aria-hidden="true" />
                  ),
                onClick: () =>
                  setSubTab((cur) => (cur === 'tools' ? 'record' : 'tools')),
              },
              tabsAriaLabel: 'زاد المسلم والسجل والإعدّادات',
              tabGridClassName: 'grid-cols-2',
              activeTabId: subTab,
              onSelectTab: (id: string) => setSubTab(id as 'tools' | 'record'),
              tabs: [
                {
                  id: 'tools',
                  label: 'الأدوات والمحاسبة والبطاقات',
                  shortLabel: 'الأدوات والمحاسبة',
                  testId: 'more-tab-tools',
                  icon: <Compass className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />,
                },
                {
                  id: 'record',
                  label: 'السجل والإعدّادات والخطوط',
                  shortLabel: 'السجل والإعدّادات',
                  testId: 'more-tab-record',
                  icon: <SlidersHorizontal className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />,
                },
              ],
            })}
      />

      {effectivePane === 'tools' && (
        <MuslimToolsView
          todayCairo={todayCairo}
          fridaySunnahDone={fridaySunnahDone}
          onToggleFridaySunnah={onToggleFridaySunnah}
          onJumpToKahf={onJumpToKahf}
          muhasabahDone={muhasabahDone}
          muhasabahNote={muhasabahNote}
          onToggleMuhasabah={onToggleMuhasabah}
          onUpdateMuhasabahNote={onUpdateMuhasabahNote}
          sadaqahDone={sadaqahDone}
          onToggleSadaqah={onToggleSadaqah}
          totalSadaqahDays={lifetimeTotals.total_sadaqah_days}
          fastingTracker={fastingTracker}
          onUpdateFastingTracker={onUpdateFastingTracker}
          qadaPrayers={qadaPrayers}
          onUpdateQadaPrayers={onUpdateQadaPrayers}
          wasiyyah={wasiyyah}
          onUpdateWasiyyah={onUpdateWasiyyah}
          seasonalPlanner={seasonalPlanner}
          onUpdateSeasonalPlanner={onUpdateSeasonalPlanner}
          manasik={manasik}
          onUpdateManasik={onUpdateManasik}
          repentance={repentance}
          onUpdateRepentance={onUpdateRepentance}
          zakatState={zakatState}
          onUpdateZakatState={onUpdateZakatState}
          cardsStudio={cardsStudio}
          onUpdateCardsStudio={onUpdateCardsStudio}
          prayerLocation={settings.prayer_location}
          prayerTimeOffsetMinutes={settings.prayer_time_offset_minutes ?? 0}
          salawatCount={salawatCount}
          onAddSalawat={onAddSalawat}
          initialHeartStateId={heartJump?.stateId ?? null}
          toolsJump={toolsJump}
          onOpenKnowledgeGuide={onOpenKnowledgeGuide}
          privacyPinHash={settings.privacy_pin_hash}
          isPrivacyUnlocked={isPrivacyUnlocked}
          onUnlockPrivacy={onUnlockPrivacy}
          displayName={settings.display_name || ''}
          hapticsEnabled={settings.haptics_enabled}
        />
      )}

      {effectivePane === 'record' && (
    <div className="animate-panel-enter grid grid-cols-1 gap-4 sm:gap-5 lg:grid-cols-12">
      {/* Right Column (RTL first): Harvest Report, Record, Heatmap, Offline Pack, Backup & Aqeedah */}
      <div className="space-y-4 sm:space-y-5 lg:col-span-7">
        {/* Gentle 14-Day Backup Reminder Banner */}
        {backupReminder.due && (
          <div
            data-testid="backup-reminder-banner"
            className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-[#D4AF37]/45 bg-[#D4AF37]/12 px-4 py-3.5"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-[#B68D24] dark:text-[#E9CE78]"
                aria-hidden="true"
              />
              <div>
                <p className="text-xs font-bold text-[#15241F] sm:text-sm dark:text-[#F4EFE4]">
                  تذكير لطيف لحفظ سجلّك مدى الحياة
                </p>
                <p className="mt-0.5 text-xs text-[#586A63] dark:text-[#B4C5BF]">
                  {backupReminder.daysSinceBackup !== null
                    ? `مرّ ${formatArabicNumber(backupReminder.daysSinceBackup)} يومًا على آخر نسخة احتياطية — احفظ نسخة جديدة على جهازك.`
                    : 'سجّلت أيامًا مباركة — ننصحك بتصدير نسخة احتياطية JSON لتطمئن على بياناتك.'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleExportClick}
              className="btn-primary min-h-[40px] shrink-0 rounded-xl px-4 text-xs font-bold"
            >
              تصدير نسخة الآن
            </button>
          </div>
        )}

        {/* Weekly & Monthly Harvest Report Card */}
        <HarvestReportCard
          logsMap={logsMap}
          todayCairo={todayCairo}
          displayName={settings.display_name || ''}
        />

        {/* Lifetime Counters */}
        <section
          aria-labelledby="lifetime-heading"
          className="sanctuary-card rounded-3xl p-5 sm:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="icon-tile h-10 w-10 shrink-0" aria-hidden="true">
                <BarChart3 className="h-5 w-5" />
              </span>
              <div>
                <h2
                  id="lifetime-heading"
                  className="text-lg font-bold text-[#15241F] dark:text-[#F4EFE4]"
                >
                  سجل الالتزام والإنجاز
                </h2>
                <p className="text-xs text-[#586A63] dark:text-[#98ACA5]">
                  إحصاءاتك الحقيقية المحفوظة على جهازك يومًا بيوم
                </p>
              </div>
            </div>

            <button
              type="button"
              data-testid="quick-fresh-start-btn"
              onClick={() => setShowResetHistoryModal(true)}
              className="btn-secondary inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>تصفير السجل</span>
            </button>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-2xl border border-[#E6DEC8]/75 bg-[#FAF6EC]/80 p-3.5 dark:border-white/8 dark:bg-[#0A1815]/80">
              <p className="text-[11px] font-medium text-[#586A63] dark:text-[#98ACA5]">
                إجمالي التهليل
              </p>
              <p
                data-testid="lifetime-tahlil"
                className="mt-1.5 text-2xl font-bold text-[#124E39] tabular-nums dark:text-[#E5C66F]"
              >
                {formatArabicNumber(lifetimeTotals.total_tahlil)}
              </p>
            </div>

            <div className="rounded-2xl border border-[#E6DEC8]/75 bg-[#FAF6EC]/80 p-3.5 dark:border-white/8 dark:bg-[#0A1815]/80">
              <p className="text-[11px] font-medium text-[#586A63] dark:text-[#98ACA5]">
                إجمالي الاستغفار
              </p>
              <p
                data-testid="lifetime-istighfar"
                className="mt-1.5 text-2xl font-bold text-[#124E39] tabular-nums dark:text-[#E5C66F]"
              >
                {formatArabicNumber(lifetimeTotals.total_istighfar)}
              </p>
            </div>

            <div className="rounded-2xl border border-[#E6DEC8]/75 bg-[#FAF6EC]/80 p-3.5 dark:border-white/8 dark:bg-[#0A1815]/80">
              <p className="text-[11px] font-medium text-[#586A63] dark:text-[#98ACA5]">
                إجمالي الأذكار
              </p>
              <p className="mt-1.5 text-2xl font-bold text-[#15241F] tabular-nums dark:text-[#F4EFE4]">
                {formatArabicNumber(lifetimeTotals.total_adhkar)}
              </p>
            </div>

            <div className="rounded-2xl border border-[#E6DEC8]/75 bg-[#FAF6EC]/80 p-3.5 dark:border-white/8 dark:bg-[#0A1815]/80">
              <p className="text-[11px] font-medium text-[#586A63] dark:text-[#98ACA5]">
                أيام تامة
              </p>
              <p className="mt-1.5 text-2xl font-bold text-[#15241F] tabular-nums dark:text-[#F4EFE4]">
                {formatArabicNumber(lifetimeTotals.completed_days)}
              </p>
            </div>

            <div className="rounded-2xl border border-[#E6DEC8]/75 bg-[#FAF6EC]/80 p-3.5 dark:border-white/8 dark:bg-[#0A1815]/80">
              <p className="text-[11px] font-medium text-[#586A63] dark:text-[#98ACA5]">
                السلسلة الحالية
              </p>
              <p className="mt-1.5 text-xl font-bold text-[#15241F] tabular-nums dark:text-[#F4EFE4]">
                {formatArabicNumber(streakDays)} يوم
              </p>
            </div>

            <div className="rounded-2xl border border-[#E6DEC8]/75 bg-[#FAF6EC]/80 p-3.5 dark:border-white/8 dark:bg-[#0A1815]/80">
              <p className="text-[11px] font-medium text-[#586A63] dark:text-[#98ACA5]">
                أطول سلسلة
              </p>
              <p className="mt-1.5 text-xl font-bold text-[#15241F] tabular-nums dark:text-[#F4EFE4]">
                {formatArabicNumber(lifetimeTotals.longest_streak)} يوم
              </p>
            </div>

            <div className="rounded-2xl border border-[#E6DEC8]/75 bg-[#FAF6EC]/80 p-3.5 dark:border-white/8 dark:bg-[#0A1815]/80">
              <p className="text-[11px] font-medium text-[#586A63] dark:text-[#98ACA5]">
                فروض مسجّلة
              </p>
              <p className="mt-1.5 text-2xl font-bold text-[#124E39] tabular-nums dark:text-[#4AD295]">
                {formatArabicNumber(lifetimeTotals.total_prayers_logged)}
              </p>
            </div>

            <div className="rounded-2xl border border-[#E6DEC8]/75 bg-[#FAF6EC]/80 p-3.5 dark:border-white/8 dark:bg-[#0A1815]/80">
              <p className="text-[11px] font-medium text-[#586A63] dark:text-[#98ACA5]">
                أيام الصدقة
              </p>
              <p className="mt-1.5 text-xl font-bold text-[#124E39] tabular-nums dark:text-[#E5C66F]">
                {formatArabicNumber(lifetimeTotals.total_sadaqah_days)} يوم
              </p>
            </div>

            <div className="rounded-2xl border border-[#E6DEC8]/75 bg-[#FAF6EC]/80 p-3.5 dark:border-white/8 dark:bg-[#0A1815]/80">
              <p className="text-[11px] font-medium text-[#586A63] dark:text-[#98ACA5]">
                الصلاة على النبي ﷺ
              </p>
              <p
                data-testid="lifetime-salawat"
                className="mt-1.5 text-xl font-bold text-[#124E39] tabular-nums dark:text-[#E5C66F]"
              >
                {formatArabicNumber(lifetimeTotals.total_salawat ?? 0)}
              </p>
            </div>

            <div className="rounded-2xl border border-[#E6DEC8]/75 bg-[#FAF6EC]/80 p-3.5 dark:border-white/8 dark:bg-[#0A1815]/80">
              <p className="text-[11px] font-medium text-[#586A63] dark:text-[#98ACA5]">
                ركعات السنن الرواتب
              </p>
              <p
                data-testid="lifetime-rawatib"
                className="mt-1.5 text-xl font-bold text-[#15241F] tabular-nums dark:text-[#F4EFE4]"
              >
                {formatArabicNumber(lifetimeTotals.total_rawatib_rakahs ?? 0)}
              </p>
            </div>

            <div className="rounded-2xl border border-[#E6DEC8]/75 bg-[#FAF6EC]/80 p-3.5 dark:border-white/8 dark:bg-[#0A1815]/80">
              <p className="text-[11px] font-medium text-[#586A63] dark:text-[#98ACA5]">
                دقائق الخلوة والتركيز
              </p>
              <p
                data-testid="lifetime-khalwah"
                className="mt-1.5 text-xl font-bold text-[#15241F] tabular-nums dark:text-[#F4EFE4]"
              >
                {formatArabicNumber(lifetimeTotals.total_khalwah_minutes ?? 0)} د
              </p>
            </div>

            <div className="rounded-2xl border border-[#E6DEC8]/75 bg-[#FAF6EC]/80 p-3.5 dark:border-white/8 dark:bg-[#0A1815]/80">
              <p className="text-[11px] font-medium text-[#586A63] dark:text-[#98ACA5]">
                الصيام والسنن المهجورة
              </p>
              <p
                data-testid="lifetime-fasting-sunnah"
                className="mt-1.5 text-sm font-bold text-[#124E39] tabular-nums dark:text-[#4AD295]"
              >
                {formatArabicNumber(fastedDaysTotal)} صوم ·{' '}
                {formatArabicNumber(practicedSunnahCount)}/٣٠ سُنّة
              </p>
            </div>
          </div>
        </section>

        {/* 30/90-Day Visual Consistency Heatmap */}
        <section
          aria-labelledby="heatmap-heading"
          className="sanctuary-card rounded-3xl p-5 sm:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2
                id="heatmap-heading"
                className="text-lg font-bold text-[#16221E] dark:text-[#F3EFE6]"
              >
                خريطة الالتزام (آخر {formatArabicNumber(heatmapRange)} يومًا)
              </h2>
              <p className="mt-0.5 text-xs text-[#5B6B65] dark:text-[#98ACA5]">
                اضغط على أي يوم لمعاينة تفاصيل عباداتك فيه
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="segmented-track grid grid-cols-2 gap-1">
                <button
                  type="button"
                  data-testid="heatmap-range-30"
                  onClick={() => setHeatmapRange(30)}
                  className={`segmented-tab !min-h-[32px] px-2.5 text-[11px] font-bold ${
                    heatmapRange === 30 ? 'segmented-tab-active' : ''
                  }`}
                >
                  ٣٠ يومًا
                </button>
                <button
                  type="button"
                  data-testid="heatmap-range-90"
                  onClick={() => setHeatmapRange(90)}
                  className={`segmented-tab !min-h-[32px] px-2.5 text-[11px] font-bold ${
                    heatmapRange === 90 ? 'segmented-tab-active' : ''
                  }`}
                >
                  ٩٠ يومًا
                </button>
              </div>
            </div>
          </div>

          <div className="mt-3 flex items-center gap-3 text-xs text-[#5B6B65] dark:text-[#98ACA5]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-xs bg-[#2E9E6B]" aria-hidden="true" />
              <span>تمام</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-xs bg-[#D4AF37]" aria-hidden="true" />
              <span>جزئي</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                className="h-3 w-3 rounded-xs bg-[#E5DEC9] dark:bg-white/10"
                aria-hidden="true"
              />
              <span>لم يُسجّل</span>
            </span>
          </div>

          <div
            data-testid="consistency-heatmap"
            className={`mt-4 grid gap-1.5 ${
              heatmapRange === 90
                ? 'grid-cols-10 sm:grid-cols-15'
                : 'grid-cols-6 gap-2 sm:grid-cols-10'
            }`}
          >
            {displayedHeatmapDays.map((day) => {
              const isSelected = selectedDay?.date === day.date;
              const colorClass =
                day.status === 'complete'
                  ? 'bg-[#2E9E6B] text-white'
                  : day.status === 'partial'
                    ? 'bg-[#D4AF37]/85 text-[#0A1412]'
                    : 'bg-[#EFEAE0] text-[#5B6B65] dark:bg-[#0A1412] dark:text-[#98ACA5]';

              return (
                <button
                  key={day.date}
                  type="button"
                  onClick={() => setSelectedDay(day)}
                  aria-label={`يوم ${day.date} — إنجاز ${day.percentage} بالمئة`}
                  className={`flex flex-col items-center justify-center rounded-xl font-semibold tabular-nums transition-transform active:scale-95 ${
                    heatmapRange === 90 ? 'min-h-[32px] text-[10px]' : 'min-h-[44px] text-xs'
                  } ${colorClass} ${
                    isSelected
                      ? 'ring-2 ring-[#14533D] ring-offset-2 ring-offset-white dark:ring-[#E9CE78] dark:ring-offset-[#0D1C19]'
                      : ''
                  } ${day.isToday ? 'border border-[#14533D] dark:border-[#E9CE78]' : ''}`}
                >
                  <span>{formatArabicNumber(day.dayNumber)}</span>
                </button>
              );
            })}
          </div>

          {selectedDay && (
            <div
              data-testid="heatmap-selected-day-detail"
              className="mt-4 space-y-2 border-t border-[#E5DEC9]/70 pt-3.5 text-xs text-[#5B6B65] tabular-nums dark:border-white/10 dark:text-[#98ACA5]"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span>
                  التاريخ:{' '}
                  <strong className="text-[#16221E] dark:text-[#F3EFE6]">
                    {selectedDay.date}
                  </strong>
                  {selectedDay.isToday ? ' (اليوم)' : ''}
                </span>
                <span>
                  الإنجاز: {formatArabicNumber(selectedDay.percentage)}٪ · التهليل:{' '}
                  {formatArabicNumber(selectedDay.tahlilTotal)} · الاستغفار:{' '}
                  {formatArabicNumber(selectedDay.istighfarCount)}
                </span>
              </div>
              {selectedDayLog && (
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px]">
                  <span>
                    الفروض:{' '}
                    <strong className="text-[#14533D] dark:text-[#4AD295]">
                      {formatArabicNumber(
                        Object.values(selectedDayLog.prayers_done ?? {}).filter(
                          Boolean
                        ).length
                      )}{' '}
                      / ٥
                    </strong>
                  </span>
                  <span>
                    الصلاة على النبي ﷺ:{' '}
                    <strong>
                      {formatArabicNumber(selectedDayLog.salawat_count ?? 0)}
                    </strong>
                  </span>
                  {(selectedDayLog.khalwah_minutes ?? 0) > 0 && (
                    <span>
                      الخلوة:{' '}
                      <strong>
                        {formatArabicNumber(selectedDayLog.khalwah_minutes ?? 0)} د
                      </strong>
                    </span>
                  )}
                  {selectedDayLog.muhasabah_note && (
                    <span className="text-[#14533D] dark:text-[#E9CE78]">
                      خاطرة اليوم: «{selectedDayLog.muhasabah_note}»
                    </span>
                  )}
                </div>
              )}
            </div>
          )}
        </section>

        {/* One-Tap Offline Quran Audio Pack */}
        <section
          aria-labelledby="offline-pack-heading"
          className="sanctuary-card rounded-3xl p-5 sm:p-6"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2
                id="offline-pack-heading"
                className="text-lg font-bold text-[#15241F] dark:text-[#F4EFE4]"
              >
                حزمة التلاوات دون اتصال
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#586A63] dark:text-[#98ACA5]">
                احفظ تلاوات التحصين القرآني والرقية الشرعية وسورة الملك للقارئ المختار على جهازك لتعمل دائمًا حتى بلا إنترنت.
              </p>
            </div>
            {cachedAudioCount > 0 && (
              <span className="text-xs font-semibold text-[#124E39] tabular-nums dark:text-[#4AD295]">
                محفوظ {formatArabicNumber(cachedAudioCount)} مقطعًا صوتيًا
              </span>
            )}
          </div>

          <div className="mt-4">
            <button
              type="button"
              data-testid="download-offline-pack-btn"
              disabled={offlineBusy}
              onClick={() => {
                void handlePrepareOfflinePack();
              }}
              className="btn-secondary inline-flex min-h-[46px] items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-bold text-[#124E39] disabled:opacity-60 dark:text-[#E5C66F]"
            >
              {offlineBusy ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>جاري تنزيل التلاوات...</span>
                </>
              ) : (
                <>
                  <CloudDownload className="h-4 w-4" aria-hidden="true" />
                  <span>تجهيز التلاوات للعمل دون اتصال</span>
                </>
              )}
            </button>

            {offlineProgress && offlineProgress.total > 0 && (
              <div className="mt-3 space-y-1.5">
                <div className="h-2 w-full overflow-hidden rounded-full bg-[#EAE4D8] dark:bg-[#0A1412]">
                  <div
                    className="h-full rounded-full bg-[#2E9E6B] transition-[width] duration-200"
                    style={{
                      width: `${Math.round(
                        (offlineProgress.completed / offlineProgress.total) * 100
                      )}%`,
                    }}
                  />
                </div>
                <p className="text-xs text-[#5B6B65] tabular-nums dark:text-[#98ACA5]">
                  تم حفظ {formatArabicNumber(offlineProgress.cachedCount)} من{' '}
                  {formatArabicNumber(offlineProgress.total)} آية للقارئ المختار.
                </p>
              </div>
            )}
          </div>
        </section>

        {/* Local JSON Backup & Restore Card */}
        <section
          aria-labelledby="backup-heading"
          className="sanctuary-card rounded-3xl p-5 sm:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2
              id="backup-heading"
              className="text-lg font-bold text-[#15241F] dark:text-[#F4EFE4]"
            >
              النسخ الاحتياطي والاستعادة (محلي وآمن)
            </h2>
            {formattedLastBackup && (
              <span className="text-xs text-[#586A63] dark:text-[#98ACA5]">
                آخر نسخة: {formattedLastBackup}
              </span>
            )}
          </div>
          <p className="mt-1 text-xs leading-relaxed text-[#586A63] dark:text-[#98ACA5]">
            جميع بياناتك وسجلاتك وأدعيتك محفوظة فورًا على جهازك دون حسابات أو خوادم خارجية. صدّر نسخة احتياطية بملف JSON بين فترة وأخرى للحفاظ على سجلّك مدى الحياة.
          </p>

          {/* Local Storage & Backup Health Summary */}
          <div
            data-testid="storage-health-summary"
            className="mt-4 grid grid-cols-2 gap-2 rounded-2xl border border-[#E5DEC9]/80 bg-[#FAF8F5] p-3 text-xs tabular-nums sm:grid-cols-4 dark:border-white/10 dark:bg-[#0A1412]/80"
          >
            <div>
              <p className="text-[10px] text-[#586A63] dark:text-[#98ACA5]">
                الأيام المسجّلة
              </p>
              <p className="mt-0.5 font-bold text-[#14533D] dark:text-[#E9CE78]">
                {formatArabicNumber(Object.keys(logsMap).length)}
              </p>
            </div>
            <div>
              <p className="text-[10px] text-[#586A63] dark:text-[#98ACA5]">
                الأدعية والأحباب
              </p>
              <p className="mt-0.5 font-bold text-[#15241F] dark:text-[#F4EFE4]">
                {formatArabicNumber(duaJournalCount + belovedDuasCount)}
              </p>
            </div>
            <div>
              <p className="text-[10px] text-[#586A63] dark:text-[#98ACA5]">
                بطاقاتك المصمّمة
              </p>
              <p className="mt-0.5 font-bold text-[#15241F] dark:text-[#F4EFE4]">
                {formatArabicNumber(cardsStudio.customCards.length)}
              </p>
            </div>
            <div>
              <p className="inline-flex items-center gap-1 text-[10px] text-[#586A63] dark:text-[#98ACA5]">
                <Database className="h-3 w-3" aria-hidden="true" />
                <span>حجم التخزين</span>
              </p>
              <p className="mt-0.5 font-bold text-[#14533D] dark:text-[#4AD295]">
                {formatArabicNumber(localStorageKb)} ك.ب
              </p>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              data-testid="export-backup-btn"
              onClick={handleExportClick}
              className="btn-primary inline-flex min-h-[46px] items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-bold"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>تصدير نسخة احتياطية (JSON)</span>
            </button>

            <button
              type="button"
              data-testid="import-backup-btn"
              onClick={() => fileInputRef.current?.click()}
              className="btn-secondary inline-flex min-h-[46px] items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-bold"
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              <span>استعادة نسخة احتياطية</span>
            </button>

            {onExportReadableJournal && (
              <button
                type="button"
                data-testid="export-readable-journal-btn"
                onClick={onExportReadableJournal}
                className="btn-secondary inline-flex min-h-[44px] items-center justify-center gap-2 rounded-2xl px-4 py-2 text-xs font-semibold sm:col-span-2"
              >
                <FileText className="h-4 w-4" aria-hidden="true" />
                <span>تصدير دفتر الأدعية والمحاسبة كملف نصي مقروء (TXT)</span>
              </button>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={(e) => {
                void handleFileChange(e);
              }}
              className="hidden"
            />
          </div>

          {backupMessage && (
            <p
              role="status"
              className={`mt-3 rounded-xl px-3.5 py-2.5 text-xs font-medium ${
                backupMessage.ok
                  ? 'bg-[#2E9E6B]/12 text-[#14533D] dark:text-[#4AD295]'
                  : 'bg-red-500/10 text-red-700 dark:text-red-300'
              }`}
            >
              {backupMessage.text}
            </p>
          )}

          <div className="mt-4 flex justify-end border-t border-[#E5DEC9]/60 pt-3 dark:border-white/10">
            <button
              type="button"
              onClick={() => setShowResetHistoryModal(true)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3 text-xs font-medium text-[#5B6B65] hover:bg-[#F2EEE7] hover:text-amber-700 dark:text-[#98ACA5] dark:hover:bg-white/5 dark:hover:text-amber-300"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>بدء سجل يومي جديد من اليوم</span>
            </button>
          </div>
        </section>

        {/* Dedicated Serene Aqeedah & Tawakkul Card */}
        <section
          aria-labelledby="aqeedah-card-heading"
          className="rounded-3xl border border-[#D4AF37]/30 bg-[#FAF8F5] p-6 dark:border-[#D4AF37]/25 dark:bg-[#0D1C19]"
        >
          <div className="flex items-center gap-2.5 text-[#14533D] dark:text-[#D4AF37]">
            <ShieldCheck className="h-5 w-5 shrink-0" aria-hidden="true" />
            <h2 id="aqeedah-card-heading" className="text-lg font-bold">
              قاعدة الحفظ والتوكل
            </h2>
          </div>

          <p className="font-quran mt-4 text-2xl leading-[1.9] text-[#16221E] dark:text-[#E9CE78]">
            «{AQEEDAH_ANCHOR}»
          </p>

          <p className="mt-3 text-sm leading-relaxed text-[#5B6B65] dark:text-[#B4C5BF]">
            الأذكار والقرآن الكريم أسبابٌ شرعيةٌ مباركة للتوكل على الله وحده،
            فالنفع والدفع والحفظ والشفاء بيد الله سبحانه وتعالى وحده لا شريك له،
            دون تعلّق بتمائم أو حُجب أو طقوس؛ بل بقلبٍ مطمئنٍ موقنٍ بوعد الله
            وحفظه.
          </p>
        </section>
      </div>

      {/* Left Column (RTL second): Personal Settings Panel */}
      <div className="space-y-6 lg:col-span-5">
        <section
          aria-labelledby="settings-heading"
          className="sanctuary-card rounded-3xl p-5 sm:p-6"
        >
          <h2
            id="settings-heading"
            className="text-lg font-bold text-[#15241F] dark:text-[#F4EFE4]"
          >
            الإعدّادات الشخصية
          </h2>

          <div className="mt-5 space-y-5">
            {/* Custom Display Name */}
            <form onSubmit={handleSaveDisplayName}>
              <label
                htmlFor="settings-display-name"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#586A63] dark:text-[#98ACA5]"
              >
                <UserRound className="h-3.5 w-3.5" aria-hidden="true" />
                <span>الاسم في الترحيب والتذكيرات</span>
              </label>
              <div className="mt-2 flex gap-2">
                <input
                  id="settings-display-name"
                  data-testid="settings-display-name-input"
                  type="text"
                  maxLength={32}
                  value={displayNameDraft}
                  onChange={(e) => setDisplayNameDraft(e.target.value)}
                  placeholder="علي"
                  className="min-h-[44px] flex-1 rounded-xl border border-[#E5DEC9] bg-[#FAF8F5] px-3.5 text-sm font-semibold text-[#15241F] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#F4EFE4]"
                />
                <button
                  type="submit"
                  data-testid="settings-display-name-save"
                  className="btn-primary min-h-[44px] shrink-0 rounded-xl px-4 text-xs font-bold"
                >
                  {nameSavedFlash ? 'تم الحفظ ✓' : 'حفظ'}
                </button>
              </div>
            </form>

            {/* Prayer City Selector */}
            <div>
              <label
                htmlFor="settings-prayer-city"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#586A63] dark:text-[#98ACA5]"
              >
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                <span>مدينة مواقيت الصلاة</span>
              </label>
              <select
                id="settings-prayer-city"
                data-testid="settings-prayer-city-select"
                value={
                  settings.prayer_location?.isCustomGps
                    ? 'custom-gps'
                    : (settings.prayer_location?.id ?? DEFAULT_PRAYER_LOCATION.id)
                }
                onChange={(e) => {
                  const preset = PRAYER_CITY_PRESETS.find(
                    (c) => c.id === e.target.value
                  );
                  if (preset) {
                    onUpdateSettings({ prayer_location: preset });
                  }
                }}
                className="mt-2 min-h-[46px] w-full rounded-xl border border-[#E5DEC9] bg-[#FAF8F5] px-3.5 text-sm font-medium text-[#15241F] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#F4EFE4]"
              >
                {settings.prayer_location?.isCustomGps && (
                  <option value="custom-gps">
                    {settings.prayer_location.nameAr}
                  </option>
                )}
                {PRAYER_CITY_PRESETS.map((city) => (
                  <option key={city.id} value={city.id}>
                    {city.nameAr}
                  </option>
                ))}
              </select>
            </div>

            {/* Manual Prayer Time Offset (-15..+15 min) */}
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#586A63] dark:text-[#98ACA5]">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>تعديل دقائق مواقيت الصلاة (حسب مسجدك)</span>
                </span>
                <span
                  data-testid="prayer-offset-value"
                  className="text-xs font-bold text-[#124E39] tabular-nums dark:text-[#E5C66F]"
                >
                  {(settings.prayer_time_offset_minutes ?? 0) === 0
                    ? '٠ دقيقة'
                    : `${(settings.prayer_time_offset_minutes ?? 0) > 0 ? '+' : '−'}${formatArabicNumber(Math.abs(settings.prayer_time_offset_minutes ?? 0))} دقيقة`}
                </span>
              </div>
              <div className="mt-2 flex items-center gap-2">
                <button
                  type="button"
                  data-testid="prayer-offset-dec"
                  aria-label="إنقاص دقيقة من مواقيت الصلاة"
                  onClick={() =>
                    onUpdateSettings({
                      prayer_time_offset_minutes: clampPrayerOffsetMinutes(
                        (settings.prayer_time_offset_minutes ?? 0) - 1
                      ),
                    })
                  }
                  className="btn-secondary flex min-h-[42px] min-w-[44px] items-center justify-center rounded-xl"
                >
                  <Minus className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  data-testid="prayer-offset-reset"
                  onClick={() =>
                    onUpdateSettings({ prayer_time_offset_minutes: 0 })
                  }
                  className="btn-secondary min-h-[42px] flex-1 rounded-xl text-xs font-bold"
                >
                  إعادة للضبط الأصلي (٠)
                </button>
                <button
                  type="button"
                  data-testid="prayer-offset-inc"
                  aria-label="زيادة دقيقة على مواقيت الصلاة"
                  onClick={() =>
                    onUpdateSettings({
                      prayer_time_offset_minutes: clampPrayerOffsetMinutes(
                        (settings.prayer_time_offset_minutes ?? 0) + 1
                      ),
                    })
                  }
                  className="btn-secondary flex min-h-[42px] min-w-[44px] items-center justify-center rounded-xl"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Reading Font Studio (4 Curated Arabic Fonts + Live Specimen + Size) */}
            <div
              data-testid="settings-reading-font-studio"
              className="space-y-3 rounded-2xl border border-[#DFD5BC] bg-[#FAF6EC]/70 p-4 dark:border-[#E5C66F]/20 dark:bg-[#0A1815]/75"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#124E39] dark:text-[#E5C66F]">
                  <Type className="h-4 w-4" aria-hidden="true" />
                  <span>خط القراءة للمصحف والأذكار والأدعية</span>
                </span>
                <span className="text-[11px] font-semibold text-[#586A63] dark:text-[#98ACA5]">
                  {activeReadingFont.nameAr}
                </span>
              </div>

              {/* Live Quranic & Dhikr Specimen Preview */}
              <div className="rounded-2xl border border-[#E6DEC8] bg-white px-4 py-3 text-center dark:border-white/10 dark:bg-[#0F1F1C]">
                <p
                  style={{
                    fontFamily: activeReadingFont.cssStack,
                    fontSize: `${Math.min(30, Math.max(20, settings.quran_font_size))}px`,
                    lineHeight: 1.9,
                  }}
                  className="text-[#124E39] dark:text-[#E9CE78]"
                >
                  {activeReadingFont.sampleAyah}
                </p>
                <p
                  style={{ fontFamily: activeReadingFont.cssStack }}
                  className="mt-1 text-sm text-[#4B5F58] dark:text-[#B4C5BF]"
                >
                  {activeReadingFont.sampleDhikr}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {READING_FONT_OPTIONS.map((fontOpt) => {
                  const selected = fontOpt.id === activeReadingFont.id;
                  return (
                    <button
                      key={fontOpt.id}
                      type="button"
                      data-testid={`settings-reading-font-${fontOpt.id}`}
                      aria-pressed={selected}
                      onClick={() =>
                        onUpdateSettings({ reading_font_family: fontOpt.id })
                      }
                      className={`flex flex-col items-start justify-between rounded-2xl border p-3 text-right transition-all ${
                        selected
                          ? 'border-[#124E39] bg-[#124E39]/10 ring-1 ring-[#124E39]/25 dark:border-[#E5C66F] dark:bg-[#E5C66F]/12 dark:ring-[#E5C66F]/30'
                          : 'border-[#E6DEC8] bg-white hover:border-[#D4AF37]/50 dark:border-white/10 dark:bg-[#0D1C19]'
                      }`}
                    >
                      <div className="flex w-full items-center justify-between gap-2">
                        <span
                          style={{ fontFamily: fontOpt.cssStack }}
                          className="text-base font-bold text-[#15241F] dark:text-[#F4EFE4]"
                        >
                          {fontOpt.nameAr}
                        </span>
                        {selected && (
                          <Check
                            className="h-4 w-4 shrink-0 text-[#124E39] dark:text-[#E5C66F]"
                            aria-hidden="true"
                          />
                        )}
                      </div>
                      <span className="mt-1 text-[11px] font-semibold text-[#9A7418] dark:text-[#E5C66F]">
                        {fontOpt.styleTagAr}
                      </span>
                      <span className="mt-0.5 text-[11px] leading-relaxed text-[#586A63] dark:text-[#98ACA5]">
                        {fontOpt.descriptionAr}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Direct Quran / Dhikr Reading Size Stepper */}
              <div className="flex items-center justify-between gap-2 rounded-xl border border-[#E6DEC8] bg-white px-3 py-2 dark:border-white/10 dark:bg-[#0D1C19]">
                <span className="text-xs font-semibold text-[#586A63] dark:text-[#98ACA5]">
                  حجم خط المصحف والأذكار
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-label="تصغير حجم خط القراءة"
                    onClick={() =>
                      onUpdateSettings({
                        quran_font_size: clampQuranFontSize(
                          settings.quran_font_size - 2
                        ),
                      })
                    }
                    className="btn-secondary flex h-9 w-9 items-center justify-center rounded-xl"
                  >
                    <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <span className="tabular-nums min-w-[2.5rem] text-center text-xs font-bold text-[#15241F] dark:text-[#F4EFE4]">
                    {formatArabicNumber(settings.quran_font_size)}
                  </span>
                  <button
                    type="button"
                    aria-label="تكبير حجم خط القراءة"
                    onClick={() =>
                      onUpdateSettings({
                        quran_font_size: clampQuranFontSize(
                          settings.quran_font_size + 2
                        ),
                      })
                    }
                    className="btn-secondary flex h-9 w-9 items-center justify-center rounded-xl"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>

            {/* Global UI Font Scale */}
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#586A63] dark:text-[#98ACA5]">
                <Type className="h-3.5 w-3.5" aria-hidden="true" />
                <span>حجم الخط العام للتطبيق</span>
              </span>
              <div className="segmented-track mt-2 grid grid-cols-3 gap-1">
                {UI_FONT_SCALE_OPTIONS.map((opt) => {
                  const active = (settings.ui_font_scale ?? 'normal') === opt.key;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      data-testid={`ui-font-scale-${opt.key}`}
                      aria-pressed={active}
                      onClick={() =>
                        onUpdateSettings({ ui_font_scale: opt.key })
                      }
                      className={`segmented-tab !min-h-[42px] !py-1.5 text-xs font-bold ${
                        active ? 'segmented-tab-active' : ''
                      }`}
                    >
                      <span>{opt.label}</span>
                      <span className="text-[10px] opacity-80 tabular-nums">
                        {opt.pct}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Theme Selector */}
            <div>
              <span className="block text-xs font-semibold text-[#586A63] dark:text-[#98ACA5]">
                المظهر
              </span>
              <div className="segmented-track mt-2 grid grid-cols-3 gap-1">
                <button
                  type="button"
                  onClick={() => onUpdateSettings({ theme: 'dark' })}
                  className={`segmented-tab text-xs font-bold ${
                    settings.theme === 'dark' ? 'segmented-tab-active' : ''
                  }`}
                >
                  <Moon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>الزمردي الداكن</span>
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateSettings({ theme: 'light' })}
                  className={`segmented-tab text-xs font-bold ${
                    settings.theme === 'light' ? 'segmented-tab-active' : ''
                  }`}
                >
                  <Sun className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>العاجي الفاتح</span>
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateSettings({ theme: 'system' })}
                  className={`segmented-tab text-xs font-bold ${
                    settings.theme === 'system' ? 'segmented-tab-active' : ''
                  }`}
                >
                  <SunMoon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>متابعة الجهاز</span>
                </button>
              </div>
            </div>

            {/* Reciter Choice */}
            <div>
              <label
                htmlFor="settings-reciter"
                className="block text-xs font-semibold text-[#586A63] dark:text-[#98ACA5]"
              >
                القارئ المفضّل للترديد
              </label>
              <select
                id="settings-reciter"
                value={settings.preferred_reciter}
                onChange={(e) =>
                  onUpdateSettings({ preferred_reciter: e.target.value as ReciterId })
                }
                className="mt-2 min-h-[46px] w-full rounded-xl border border-[#E5DEC9] bg-[#FAF8F5] px-3.5 text-sm font-medium text-[#15241F] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#F4EFE4]"
              >
                {RECITER_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.name} — {opt.note}
                  </option>
                ))}
              </select>
            </div>

            {/* Repeat Pause Multiplier */}
            <div>
              <span className="block text-xs font-semibold text-[#586A63] dark:text-[#98ACA5]">
                معامل مهلة الترديد وراء القارئ
              </span>
              <div className="segmented-track mt-2 grid grid-cols-3 gap-1">
                {MULTIPLIER_OPTIONS.map((mult) => (
                  <button
                    key={mult}
                    type="button"
                    onClick={() => onUpdateSettings({ repeat_pause_multiplier: mult })}
                    className={`segmented-tab !min-h-[40px] !py-1.5 text-xs font-bold tabular-nums ${
                      Math.abs(settings.repeat_pause_multiplier - mult) < 0.05
                        ? 'segmented-tab-active'
                        : ''
                    }`}
                  >
                    {mult.toFixed(1)}x
                  </button>
                ))}
              </div>
            </div>

            {/* Sensory Toggles: Tasbih Sound & Haptics */}
            <div className="space-y-3.5 border-t border-[#E5DEC9]/70 pt-4 dark:border-white/10">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#16221E] dark:text-[#F3EFE6]">
                    <Volume2
                      className="h-4 w-4 text-[#5B6B65] dark:text-[#D4AF37]"
                      aria-hidden="true"
                    />
                    <span>صوت التسبيح الهادئ</span>
                  </p>
                  <p className="text-xs text-[#5B6B65] dark:text-[#98ACA5]">
                    نقرة خشبية هادئة ونغمة لطيفة عند المحطات
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  data-testid="toggle-tasbih-sound"
                  aria-checked={settings.sound_enabled}
                  aria-label="تفعيل صوت التسبيح الهادئ"
                  onClick={() => {
                    const nextVal = !settings.sound_enabled;
                    onUpdateSettings({ sound_enabled: nextVal });
                    if (nextVal)
                      playTasbihSound(false, settings.tasbih_tone ?? 'wood');
                  }}
                  className={`flex h-7 w-12 shrink-0 items-center rounded-full p-1 transition-colors ${
                    settings.sound_enabled
                      ? 'justify-end bg-[#14533D] dark:bg-[#D4AF37]'
                      : 'justify-start bg-[#D5CEBE] dark:bg-white/15'
                  }`}
                >
                  <span className="block h-5 w-5 rounded-full bg-white shadow-xs" />
                </button>
              </div>

              {/* Tasbih Tone Selector */}
              {settings.sound_enabled && (
                <div className="rounded-2xl border border-[#E5DEC9]/75 bg-[#FAF8F5] p-3 dark:border-white/10 dark:bg-[#0A1412]/70">
                  <span className="block text-[11px] font-semibold text-[#586A63] dark:text-[#98ACA5]">
                    نغمة حبات المسبحة
                  </span>
                  <div className="mt-2 grid grid-cols-3 gap-1.5">
                    {(
                      [
                        ['wood', 'نقرة خشبية'],
                        ['soft', 'نغمة هادئة'],
                        ['silent', 'صامت'],
                      ] as Array<[TasbihTone, string]>
                    ).map(([toneKey, label]) => {
                      const active = (settings.tasbih_tone ?? 'wood') === toneKey;
                      return (
                        <button
                          key={toneKey}
                          type="button"
                          data-testid={`tasbih-tone-${toneKey}`}
                          onClick={() => {
                            onUpdateSettings({ tasbih_tone: toneKey });
                            if (toneKey !== 'silent') {
                              playTasbihSound(false, toneKey);
                            }
                          }}
                          className={`min-h-[34px] rounded-xl border text-xs font-bold transition-colors ${
                            active
                              ? 'border-[#14533D] bg-[#14533D] text-white dark:border-[#D4AF37] dark:bg-[#D4AF37] dark:text-[#0A1412]'
                              : 'border-[#E5DEC9] bg-white text-[#586A63] dark:border-white/10 dark:bg-[#0D1C19] dark:text-[#98ACA5]'
                          }`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Compact Today Mode Toggle */}
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#16221E] dark:text-[#F3EFE6]">
                    <LayoutList
                      className="h-4 w-4 text-[#5B6B65] dark:text-[#D4AF37]"
                      aria-hidden="true"
                    />
                    <span>الوضع المختصر لصفحة اليوم</span>
                  </p>
                  <p className="text-xs text-[#5B6B65] dark:text-[#98ACA5]">
                    يعرض بطاقات اليوم الأساسية بشكل مضغوط وسريع
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  data-testid="toggle-today-compact-mode"
                  aria-checked={Boolean(settings.today_compact_mode)}
                  aria-label="تفعيل الوضع المختصر لصفحة اليوم"
                  onClick={() =>
                    onUpdateSettings({
                      today_compact_mode: !settings.today_compact_mode,
                    })
                  }
                  className={`flex h-7 w-12 shrink-0 items-center rounded-full p-1 transition-colors ${
                    settings.today_compact_mode
                      ? 'justify-end bg-[#14533D] dark:bg-[#D4AF37]'
                      : 'justify-start bg-[#D5CEBE] dark:bg-white/15'
                  }`}
                >
                  <span className="block h-5 w-5 rounded-full bg-white shadow-xs" />
                </button>
              </div>

              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#16221E] dark:text-[#F3EFE6]">
                    <Vibrate
                      className="h-4 w-4 text-[#5B6B65] dark:text-[#D4AF37]"
                      aria-hidden="true"
                    />
                    <span>الاهتزاز الحسي عند التسبيح</span>
                  </p>
                  <p className="text-xs text-[#5B6B65] dark:text-[#98ACA5]">
                    نبضة خفيفة عند كل ضغطة ومحطات ٣٣ و ٦٦ و ١٠٠
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={settings.haptics_enabled}
                  aria-label="تفعيل الاهتزاز الحسي"
                  onClick={() =>
                    onUpdateSettings({ haptics_enabled: !settings.haptics_enabled })
                  }
                  className={`flex h-7 w-12 shrink-0 items-center rounded-full p-1 transition-colors ${
                    settings.haptics_enabled
                      ? 'justify-end bg-[#14533D] dark:bg-[#D4AF37]'
                      : 'justify-start bg-[#D5CEBE] dark:bg-white/15'
                  }`}
                >
                  <span className="block h-5 w-5 rounded-full bg-white shadow-xs" />
                </button>
              </div>

              {/* Keep Screen Awake Toggle */}
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#16221E] dark:text-[#F3EFE6]">
                    <Smartphone
                      className="h-4 w-4 text-[#5B6B65] dark:text-[#D4AF37]"
                      aria-hidden="true"
                    />
                    <span>إبقاء الشاشة مضاءة أثناء القراءة</span>
                  </p>
                  <p className="text-xs text-[#5B6B65] dark:text-[#98ACA5]">
                    تمنع انطفاء الشاشة تلقائيًا داخل المصحف والأذكار ووضع التركيز
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  data-testid="toggle-keep-screen-awake"
                  aria-checked={settings.keep_screen_awake ?? true}
                  aria-label="إبقاء الشاشة مضاءة أثناء القراءة والأذكار"
                  onClick={() =>
                    onUpdateSettings({
                      keep_screen_awake: !(settings.keep_screen_awake ?? true),
                    })
                  }
                  className={`flex h-7 w-12 shrink-0 items-center rounded-full p-1 transition-colors ${
                    (settings.keep_screen_awake ?? true)
                      ? 'justify-end bg-[#14533D] dark:bg-[#D4AF37]'
                      : 'justify-start bg-[#D5CEBE] dark:bg-white/15'
                  }`}
                >
                  <span className="block h-5 w-5 rounded-full bg-white shadow-xs" />
                </button>
              </div>

              {/* Prayer Time Entry Alert Toggle */}
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#16221E] dark:text-[#F3EFE6]">
                    <Bell
                      className="h-4 w-4 text-[#5B6B65] dark:text-[#D4AF37]"
                      aria-hidden="true"
                    />
                    <span>تنبيه لطيف عند دخول وقت الصلاة</span>
                  </p>
                  <p className="text-xs text-[#5B6B65] dark:text-[#98ACA5]">
                    ينبّهك بنغمة هادئة وإشعار محلي عند دخول الفروض حسب مدينتك
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  data-testid="toggle-prayer-alert"
                  aria-checked={Boolean(settings.prayer_alert_enabled)}
                  aria-label="تنبيه لطيف عند دخول وقت الصلاة"
                  onClick={() =>
                    onUpdateSettings({
                      prayer_alert_enabled: !settings.prayer_alert_enabled,
                    })
                  }
                  className={`flex h-7 w-12 shrink-0 items-center rounded-full p-1 transition-colors ${
                    settings.prayer_alert_enabled
                      ? 'justify-end bg-[#14533D] dark:bg-[#D4AF37]'
                      : 'justify-start bg-[#D5CEBE] dark:bg-white/15'
                  }`}
                >
                  <span className="block h-5 w-5 rounded-full bg-white shadow-xs" />
                </button>
              </div>

              {/* Auto-Dhikr Whisper Controls (Athkari-inspired serene reminder) */}
              <div
                data-testid="settings-auto-dhikr-section"
                className="rounded-2xl border border-[#14533D]/25 bg-[#14533D]/5 p-3.5 dark:border-[#D4AF37]/25 dark:bg-[#0A1412]/70"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="inline-flex items-center gap-1.5 text-sm font-bold text-[#14533D] dark:text-[#E9CE78]">
                      <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>الذكر التلقائي الهادئ على الشاشة</span>
                    </p>
                    <p className="mt-0.5 text-xs text-[#5B6B65] dark:text-[#98ACA5]">
                      بطاقة ذكر لطيفة تظهر كل فترة تختارها لتعطر يومك بالذكر دون إزعاج
                    </p>
                  </div>
                  {onTriggerAutoDhikrNow && (
                    <button
                      type="button"
                      onClick={onTriggerAutoDhikrNow}
                      data-testid="settings-test-auto-dhikr-btn"
                      className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-xl bg-[#14533D] px-3 py-1.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#104231] dark:bg-[#D4AF37] dark:text-[#0A1412] dark:hover:bg-[#E5C66F]"
                    >
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>جرّب الذكر الآن</span>
                    </button>
                  )}
                </div>

                <div className="mt-3">
                  <span className="block text-[11px] font-semibold text-[#586A63] dark:text-[#98ACA5]">
                    فترة ظهور الذكر التلقائي
                  </span>
                  <div className="mt-1.5 grid grid-cols-3 gap-1.5 sm:grid-cols-6">
                    {AUTO_DHIKR_INTERVAL_OPTIONS.map((opt) => {
                      const active =
                        (settings.auto_dhikr_interval_min ?? 15) === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          data-testid={`auto-dhikr-interval-${opt.value}`}
                          onClick={() =>
                            onUpdateSettings({
                              auto_dhikr_interval_min:
                                opt.value as AutoDhikrIntervalMinutes,
                            })
                          }
                          className={`min-h-[34px] rounded-xl border px-2 py-1 text-[11px] font-bold transition ${
                            active
                              ? 'border-[#14533D] bg-[#14533D] text-white dark:border-[#D4AF37] dark:bg-[#D4AF37] dark:text-[#0A1412]'
                              : 'border-[#E5DEC9] bg-white text-[#586A63] dark:border-white/10 dark:bg-[#0D1C19] dark:text-[#98ACA5]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                  <label className="flex flex-1 items-center gap-2">
                    <span className="shrink-0 text-[11px] font-semibold text-[#586A63] dark:text-[#98ACA5]">
                      نوع الذكر:
                    </span>
                    <select
                      value={settings.auto_dhikr_category ?? 'all'}
                      onChange={(e) =>
                        onUpdateSettings({
                          auto_dhikr_category: e.target.value as AutoDhikrCategory,
                        })
                      }
                      className="min-h-[36px] flex-1 rounded-xl border border-[#E5DEC9] bg-white px-2.5 text-xs font-bold text-[#15241F] dark:border-white/10 dark:bg-[#0D1C19] dark:text-[#F4EFE4]"
                    >
                      {(
                        Object.entries(AUTO_DHIKR_CATEGORY_LABELS) as Array<
                          [AutoDhikrCategory, string]
                        >
                      ).map(([key, label]) => (
                        <option key={key} value={key}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </label>

                  {onOpenQuranRadio && (
                    <button
                      type="button"
                      onClick={onOpenQuranRadio}
                      className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-xl border border-[#14533D]/35 bg-white px-3 py-1.5 text-xs font-bold text-[#14533D] transition hover:bg-[#14533D]/10 dark:border-[#D4AF37]/35 dark:bg-[#0D1C19] dark:text-[#E9CE78]"
                    >
                      <Radio className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>إذاعة القرآن المباشرة</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Optional Offline Privacy PIN Lock */}
            <div className="space-y-3 border-t border-[#E5DEC9]/70 pt-4 dark:border-white/10">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#16221E] dark:text-[#F3EFE6]">
                    <Lock
                      className="h-4 w-4 text-[#14533D] dark:text-[#D4AF37]"
                      aria-hidden="true"
                    />
                    <span>قفل الخصوصية برمز سري</span>
                  </p>
                  <p className="text-xs text-[#5B6B65] dark:text-[#98ACA5]">
                    يحمي دفتر الأدعية، محاسبة النفس، دفتر التدبّر، ووصية المسلم
                  </p>
                </div>
                {settings.privacy_pin_hash && (
                  <button
                    type="button"
                    data-testid="privacy-lock-now-btn"
                    onClick={onLockPrivacyNow}
                    className="btn-secondary min-h-[36px] shrink-0 rounded-xl px-3 text-xs font-bold"
                  >
                    قفل الآن
                  </button>
                )}
              </div>

              {!settings.privacy_pin_hash ? (
                <form onSubmit={handleSetPrivacyPin} className="space-y-2">
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="password"
                      inputMode="numeric"
                      maxLength={6}
                      data-testid="privacy-pin-set-input"
                      value={pinDraft}
                      onChange={(e) =>
                        setPinDraft(e.target.value.replace(/\D/g, '').slice(0, 6))
                      }
                      aria-label="الرمز السري الجديد (٤ إلى ٦ أرقام)"
                      placeholder="رمز (٤-٦ أرقام)"
                      className="min-h-[42px] rounded-xl border border-[#E5DEC9] bg-[#FAF8F5] px-3 text-center text-sm font-bold tracking-widest text-[#16221E] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#F3EFE6]"
                    />
                    <input
                      type="password"
                      inputMode="numeric"
                      maxLength={6}
                      data-testid="privacy-pin-confirm-input"
                      value={pinConfirmDraft}
                      onChange={(e) =>
                        setPinConfirmDraft(
                          e.target.value.replace(/\D/g, '').slice(0, 6)
                        )
                      }
                      aria-label="تأكيد الرمز السري"
                      placeholder="تأكيد الرمز"
                      className="min-h-[42px] rounded-xl border border-[#E5DEC9] bg-[#FAF8F5] px-3 text-center text-sm font-bold tracking-widest text-[#16221E] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#F3EFE6]"
                    />
                  </div>
                  <button
                    type="submit"
                    data-testid="privacy-pin-activate-btn"
                    className="btn-secondary min-h-[42px] w-full rounded-xl text-xs font-bold"
                  >
                    تفعيل قفل الخصوصية
                  </button>
                </form>
              ) : (
                <form
                  onSubmit={handleDisablePrivacyPin}
                  className="flex items-center gap-2"
                >
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={6}
                    data-testid="privacy-pin-remove-input"
                    value={pinCurrentDraft}
                    onChange={(e) =>
                      setPinCurrentDraft(
                        e.target.value.replace(/\D/g, '').slice(0, 6)
                      )
                    }
                    aria-label="الرمز السري الحالي لإيقاف القفل"
                    placeholder="أدخل الرمز الحالي لإيقافه"
                    className="min-h-[42px] flex-1 rounded-xl border border-[#E5DEC9] bg-[#FAF8F5] px-3 text-center text-xs font-bold tracking-widest text-[#16221E] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#F3EFE6]"
                  />
                  <button
                    type="submit"
                    data-testid="privacy-pin-disable-btn"
                    className="min-h-[42px] shrink-0 rounded-xl border border-red-500/35 bg-red-500/10 px-3.5 text-xs font-bold text-red-700 dark:text-red-300"
                  >
                    إيقاف القفل
                  </button>
                </form>
              )}

              {pinFeedback && (
                <p
                  role="status"
                  className={`rounded-xl px-3 py-2 text-xs font-medium ${
                    pinFeedback.ok
                      ? 'bg-[#2E9E6B]/12 text-[#14533D] dark:text-[#4AD295]'
                      : 'bg-red-500/10 text-red-700 dark:text-red-300'
                  }`}
                >
                  {pinFeedback.text}
                </p>
              )}

              {/* Optional Toggle: Also lock Dua Journal & Beloved Duas with PIN */}
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#E5DEC9]/75 bg-[#FAF8F5] px-3.5 py-2.5 dark:border-white/10 dark:bg-[#0A1412]/70">
                <div>
                  <p className="text-xs font-semibold text-[#16221E] dark:text-[#F3EFE6]">
                    قفل دفتر الأدعية وقائمة «بظهر الغيب»
                  </p>
                  <p className="text-[11px] text-[#5B6B65] dark:text-[#98ACA5]">
                    {settings.privacy_pin_hash
                      ? 'يطلب الرمز السري عند فتح دفتر دعواتك الخاصة'
                      : 'فعّل الرمز السري أعلاه ليُطبّق القفل على الدفتر'}
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  data-testid="toggle-lock-dua-journal"
                  aria-checked={Boolean(settings.lock_dua_journal)}
                  aria-label="قفل دفتر الأدعية وقائمة بظهر الغيب بالرمز السري"
                  onClick={() =>
                    onUpdateSettings({
                      lock_dua_journal: !settings.lock_dua_journal,
                    })
                  }
                  className={`flex h-7 w-12 shrink-0 items-center rounded-full p-1 transition-colors ${
                    settings.lock_dua_journal
                      ? 'justify-end bg-[#14533D] dark:bg-[#D4AF37]'
                      : 'justify-start bg-[#D5CEBE] dark:bg-white/15'
                  }`}
                >
                  <span className="block h-5 w-5 rounded-full bg-white shadow-xs" />
                </button>
              </div>
            </div>

            {/* Smart Local Reminders (Cairo Time, Zero Server) */}
            <div className="space-y-4 border-t border-[#E5DEC9]/70 pt-4 dark:border-white/10">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-[#16221E] dark:text-[#F3EFE6]">
                    التذكيرات المحلية الذكية
                  </p>
                  <p className="text-xs text-[#5B6B65] dark:text-[#98ACA5]">
                    تعمل محليًا بتوقيت القاهرة وتتخطى ما أتممته تلقائيًا
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={settings.local_reminders_enabled}
                  aria-label="تفعيل التذكيرات المحلية الذكية"
                  onClick={() =>
                    onUpdateSettings({
                      local_reminders_enabled: !settings.local_reminders_enabled,
                    })
                  }
                  className={`flex h-7 w-12 shrink-0 items-center rounded-full p-1 transition-colors ${
                    settings.local_reminders_enabled
                      ? 'justify-end bg-[#14533D] dark:bg-[#D4AF37]'
                      : 'justify-start bg-[#D5CEBE] dark:bg-white/15'
                  }`}
                >
                  <span className="block h-5 w-5 rounded-full bg-white shadow-xs" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="morning-reminder-time"
                    className="block text-xs font-semibold text-[#5B6B65] dark:text-[#98ACA5]"
                  >
                    تنبيه الصبح
                  </label>
                  <input
                    id="morning-reminder-time"
                    type="time"
                    value={settings.morning_reminder_time}
                    onChange={(e) =>
                      onUpdateSettings({ morning_reminder_time: e.target.value })
                    }
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#E5DEC9] bg-[#FAF8F5] px-3 text-sm font-semibold text-[#16221E] tabular-nums dark:border-white/10 dark:bg-[#0A1412] dark:text-[#F3EFE6] dark:[color-scheme:dark]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="evening-reminder-time"
                    className="block text-xs font-semibold text-[#5B6B65] dark:text-[#98ACA5]"
                  >
                    تنبيه آخر النهار
                  </label>
                  <input
                    id="evening-reminder-time"
                    type="time"
                    value={settings.evening_reminder_time}
                    onChange={(e) =>
                      onUpdateSettings({ evening_reminder_time: e.target.value })
                    }
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#E5DEC9] bg-[#FAF8F5] px-3 text-sm font-semibold text-[#16221E] tabular-nums dark:border-white/10 dark:bg-[#0A1412] dark:text-[#F3EFE6] dark:[color-scheme:dark]"
                  />
                </div>
                <div className="col-span-2">
                  <label
                    htmlFor="mulk-reminder-time"
                    className="block text-xs font-semibold text-[#5B6B65] dark:text-[#98ACA5]"
                  >
                    تنبيه سورة الملك قبل النوم (توقيت القاهرة)
                  </label>
                  <input
                    id="mulk-reminder-time"
                    type="time"
                    value={settings.mulk_reminder_time}
                    onChange={(e) =>
                      onUpdateSettings({ mulk_reminder_time: e.target.value })
                    }
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#E5DEC9] bg-[#FAF8F5] px-3 text-sm font-semibold text-[#16221E] tabular-nums dark:border-white/10 dark:bg-[#0A1412] dark:text-[#F3EFE6] dark:[color-scheme:dark]"
                  />
                </div>
              </div>

              {/* التذكير الخاص — الجناح الثامن */}
              <div className="space-y-2 rounded-2xl border border-[#E5DEC9]/70 p-3 dark:border-white/10">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-[#16221E] dark:text-[#F3EFE6]">
                      تذكيرك الخاص
                    </p>
                    <p className="text-xs text-[#5B6B65] dark:text-[#98ACA5]">
                      وقت واسم تختارهما أنت — إشعار محلي هادئ يوميًا
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={settings.custom_reminder_enabled === true}
                    aria-label="تفعيل التذكير الخاص"
                    data-testid="custom-reminder-toggle"
                    onClick={() =>
                      onUpdateSettings({
                        custom_reminder_enabled: !(settings.custom_reminder_enabled === true),
                      })
                    }
                    className={`flex h-7 w-12 shrink-0 items-center rounded-full p-1 transition-colors ${
                      settings.custom_reminder_enabled === true
                        ? 'justify-end bg-[#14533D] dark:bg-[#D4AF37]'
                        : 'justify-start bg-[#D5CEBE] dark:bg-white/15'
                    }`}
                  >
                    <span className="block h-5 w-5 rounded-full bg-white shadow-xs" />
                  </button>
                </div>
                {settings.custom_reminder_enabled === true && (
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="custom-reminder-label"
                        className="block text-xs font-semibold text-[#5B6B65] dark:text-[#98ACA5]"
                      >
                        اسم التذكير
                      </label>
                      <input
                        id="custom-reminder-label"
                        type="text"
                        maxLength={40}
                        value={settings.custom_reminder_label || ''}
                        onChange={(e) =>
                          onUpdateSettings({ custom_reminder_label: e.target.value })
                        }
                        placeholder="وردك الخاص"
                        className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#E5DEC9] bg-[#FAF8F5] px-3 text-sm font-semibold text-[#16221E] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#F3EFE6]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="custom-reminder-time"
                        className="block text-xs font-semibold text-[#5B6B65] dark:text-[#98ACA5]"
                      >
                        وقت التذكير
                      </label>
                      <input
                        id="custom-reminder-time"
                        type="time"
                        value={settings.custom_reminder_time || '12:30'}
                        onChange={(e) =>
                          onUpdateSettings({ custom_reminder_time: e.target.value })
                        }
                        className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#E5DEC9] bg-[#FAF8F5] px-3 text-sm font-semibold text-[#16221E] tabular-nums dark:border-white/10 dark:bg-[#0A1412] dark:text-[#F3EFE6] dark:[color-scheme:dark]"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-[#16221E] dark:text-[#F3EFE6]">
                    تذكير الاستغفار اللطيف
                  </p>
                  <p className="text-xs text-[#5B6B65] dark:text-[#98ACA5]">
                    الساعة ١١:٠٠ صباحًا و ٨:٠٠ مساءً بتوقيت القاهرة
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={settings.istighfar_nudge_enabled}
                  aria-label="تفعيل تذكير الاستغفار اللطيف"
                  onClick={() =>
                    onUpdateSettings({
                      istighfar_nudge_enabled: !settings.istighfar_nudge_enabled,
                    })
                  }
                  className={`flex h-7 w-12 shrink-0 items-center rounded-full p-1 transition-colors ${
                    settings.istighfar_nudge_enabled
                      ? 'justify-end bg-[#14533D] dark:bg-[#D4AF37]'
                      : 'justify-start bg-[#D5CEBE] dark:bg-white/15'
                  }`}
                >
                  <span className="block h-5 w-5 rounded-full bg-white shadow-xs" />
                </button>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  disabled={notifBusy || notificationPermission === 'granted'}
                  onClick={handleRequestNotif}
                  className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
                    notificationPermission === 'granted'
                      ? 'bg-[#2E9E6B]/15 text-[#124E39] dark:text-[#4AD295]'
                      : 'btn-primary'
                  }`}
                >
                  <Bell className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {notificationPermission === 'granted'
                      ? 'إشعارات المتصفح مفعّلة ✓'
                      : 'تفعيل إشعارات المتصفح'}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={testBusy}
                  onClick={handleTestNotif}
                  className="btn-secondary inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold disabled:opacity-60"
                >
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{testBusy ? 'جاري الإرسال...' : 'إشعار تجريبي'}</span>
                </button>
              </div>

              {notificationStatusMessage && (
                <p
                  role="status"
                  className="rounded-xl bg-[#FAF8F5] px-3 py-2 text-xs text-[#586A63] dark:bg-[#0A1412] dark:text-[#B4C5BF]"
                >
                  {notificationStatusMessage}
                </p>
              )}
            </div>

            {/* رسائل الصلاة على النبي ﷺ — إعدادات مستقلة تعمل حتى بعد إغلاق البرنامج */}
            <SalawatNotifySettingsCard />

            {/* PWA Install & Share Footer */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E5DEC9]/70 pt-4 dark:border-white/10">
              <div className="flex flex-wrap items-center gap-2.5">
                <img
                  src="/pwa-192x192.png"
                  alt="أيقونة تطبيق وِرد"
                  width={40}
                  height={40}
                  className="h-10 w-10 shrink-0 rounded-xl object-cover shadow-xs ring-1 ring-[#C9A033]/40 dark:ring-[#E5C66F]/35"
                />
                <PWAInstallButton />
                <ShareAppButton />
              </div>
              <p className="text-xs text-[#586A63] dark:text-[#98ACA5]">
                تطبيق خاص يعمل بالكامل دون اتصال · بدون تسجيل دخول
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* Protected History Reset Confirmation Modal */}
      {showResetHistoryModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-history-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
        >
          <div className="sanctuary-card animate-panel-enter w-full max-w-sm rounded-3xl p-6 shadow-xl">
            <h3
              id="reset-history-title"
              className="text-base font-bold text-[#15241F] dark:text-[#F4EFE4]"
            >
              تأكيد تصفير السجل والبدء من جديد
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#586A63] dark:text-[#98ACA5]">
              سيتم تصفير سجل الأيام والعدّادات وتقدّم الختمة وزاد العلم إلى الصفر لبداية نظيفة تمامًا، مع الاحتفاظ بإعدّاداتك وأدعيتك الخاصة كما هي.
            </p>
            <div className="mt-6 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowResetHistoryModal(false)}
                className="btn-secondary min-h-[44px] rounded-xl px-4 py-2 text-sm font-semibold"
              >
                إلغاء
              </button>
              <button
                type="button"
                data-testid="confirm-reset-history-btn"
                onClick={() => {
                  onResetHistory();
                  setShowResetHistoryModal(false);
                }}
                className="min-h-[44px] rounded-xl bg-amber-600 px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-amber-700"
              >
                نعم، ابدأ صفحة جديدة
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
      )}
    </div>
  );
};
