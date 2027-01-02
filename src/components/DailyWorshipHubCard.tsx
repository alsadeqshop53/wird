import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookMarked,
  Check,
  Compass,
  GraduationCap,
  HeartPulse,
  Library,
  Plus,
  Sparkles,
  Sun,
  Trash2,
} from 'lucide-react';
import { HEART_REMEDIES } from '../data/heartRemediesData';
import type {
  AppTab,
  CustomDailyHabit,
  CustomHabitCategory,
  DailyWirdLog,
  KhatmahProgress,
  KnowledgeProgress,
  PrayerLocationConfig,
} from '../types/wird';
import { calculatePrayerTimesForLocation } from '../utils/cairoPrayerTimes';
import { DEFAULT_PRAYER_LOCATION } from '../utils/companionToolsLogic';
import {
  CUSTOM_HABIT_CATEGORY_LABELS,
  computeDailyHolisticSummary,
  getCurrentSpiritualWindow,
} from '../utils/dailyHubLogic';
import { formatArabicNumber } from '../utils/wirdLogic';
import type { SidebarTarget } from '../data/sidebarRegistry';

interface DailyWorshipHubCardProps {
  todayCairo: string;
  todayLog: DailyWirdLog;
  khatmah: KhatmahProgress;
  knowledgeProgress: KnowledgeProgress;
  prayerLocation?: PrayerLocationConfig;
  customHabits: CustomDailyHabit[];
  onToggleCustomHabit: (habitId: string) => void;
  onAddCustomHabit: (title: string, category: CustomHabitCategory) => void;
  onDeleteCustomHabit: (habitId: string) => void;
  onQuickIstighfarAdd: (delta: number) => void;
  onNavigateTab: (tab: AppTab) => void;
  /** روابط عميقة للوجهات الفعلية بدل البوابات — إن وُجدت (جناح 15) */
  onNavigateTarget?: (target: SidebarTarget) => void;
  /** الانتقال لصفحة الأساسيات مع تمرير لبطاقة المواقيت — يعالج البلاطة الميتة (جناح 15 P1) */
  onGoToPrayerEssentials?: () => void;
  onJumpToHeartPharmacy: (stateId: string) => void;
}

const QUICK_HEART_IDS = ['sad', 'low_iman', 'angry', 'waswas', 'sinned', 'rizq'];

export const DailyWorshipHubCard: React.FC<DailyWorshipHubCardProps> = ({
  todayCairo,
  todayLog,
  khatmah,
  knowledgeProgress,
  prayerLocation = DEFAULT_PRAYER_LOCATION,
  customHabits,
  onToggleCustomHabit,
  onAddCustomHabit,
  onDeleteCustomHabit,
  onQuickIstighfarAdd,
  onNavigateTab,
  onNavigateTarget,
  onGoToPrayerEssentials,
  onJumpToHeartPharmacy,
}) => {
  const [now, setNow] = useState<Date>(() => new Date());
  const [showAddForm, setShowAddForm] = useState(false);
  const [newHabitTitle, setNewHabitTitle] = useState('');
  const [newHabitCategory, setNewHabitCategory] =
    useState<CustomHabitCategory>('ibadah');
  const [previewHeartId, setPreviewHeartId] = useState<string | null>(null);

  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 60_000);
    return () => window.clearInterval(t);
  }, []);

  const dayKey = now.toISOString().slice(0, 10);
  const schedule = useMemo(
    () => calculatePrayerTimesForLocation(prayerLocation, now),
    [dayKey, prayerLocation]
  );

  const spiritualWindow = useMemo(
    () => getCurrentSpiritualWindow(schedule, prayerLocation.timeZone, now),
    [schedule, prayerLocation.timeZone, now]
  );

  const holistic = useMemo(
    () =>
      computeDailyHolisticSummary(todayLog, khatmah, customHabits, todayCairo),
    [todayLog, khatmah, customHabits, todayCairo]
  );

  // Knowledge corpus (lessons + Nawawi totals) loads lazily so the Today hub
  // does not pull the whole knowledge dataset into the first-load bundle.
  const [nawawiHadithsTotal, setNawawiHadithsTotal] = useState(0);
  const [knowledgeLessonIds, setKnowledgeLessonIds] = useState<string[]>([]);
  useEffect(() => {
    let alive = true;
    Promise.all([
      import('../data/islamicKnowledgeLessons'),
      import('../data/nawawiHadithsData'),
    ])
      .then(([lessons, nawawi]) => {
        if (!alive) return;
        setKnowledgeLessonIds(lessons.KNOWLEDGE_LESSONS.map((l) => l.id));
        setNawawiHadithsTotal(nawawi.NAWAWI_HADITHS.length);
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, []);

  const studiedNawawiCount = (knowledgeProgress.studiedHadithIds ?? []).length;
  const completedLessonsCount = knowledgeProgress.completedLessonIds.filter(
    (id) => knowledgeLessonIds.includes(id)
  ).length;

  const previewHeart = previewHeartId
    ? HEART_REMEDIES.find((r) => r.id === previewHeartId) ?? null
    : null;

  const handleWindowAction = () => {
    const map: Record<typeof spiritualWindow.actionTarget, AppTab> = {
      adhkar: 'library',
      quran: 'quran',
      duas: 'duas',
      knowledge: 'knowledge',
      tools: 'record',
    };
    onNavigateTab(map[spiritualWindow.actionTarget]);
  };

  const handleSubmitHabit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newHabitTitle.trim();
    if (!cleaned) return;
    onAddCustomHabit(cleaned, newHabitCategory);
    setNewHabitTitle('');
    setShowAddForm(false);
  };

  return (
    <section
      data-testid="daily-worship-hub"
      aria-labelledby="daily-hub-heading"
      className="sanctuary-card space-y-4 rounded-2xl p-3.5 sm:rounded-3xl sm:p-5"
    >
      {/* 1. Header + Live Spiritual Window of the Hour */}
      <div className="flex flex-wrap items-start justify-between gap-2.5 border-b border-[#E5DEC9]/75 pb-3 dark:border-white/10">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2.5">
            <span className="icon-tile h-8 w-8 shrink-0">
              <Sun className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h2
                id="daily-hub-heading"
                className="text-base font-bold text-[#16221E] sm:text-lg dark:text-[#F3EFE6]"
              >
                مركز يومك الإيماني الشامل
              </h2>
              <p className="text-[11px] text-[#5B6B65] sm:text-xs dark:text-[#9EB0AA]">
                كل عباداتك وعاداتك وحالة قلبك في لوحة واحدة متصلة
              </p>
            </div>
          </div>
        </div>

        <p className="self-center text-xs font-semibold text-[#5B6B65] tabular-nums dark:text-[#9EB0AA]">
          توازن العبادات:{' '}
          <span
            data-testid="hub-holistic-score"
            className="font-bold text-[#14533D] dark:text-[#E9CE78]"
          >
            {formatArabicNumber(holistic.overallPillarsScorePct)}٪
          </span>
        </p>
      </div>

      {/* Live Time-of-Day Spiritual Window Banner */}
      <div
        data-testid="spiritual-time-window"
        className="rounded-2xl border border-[#D4AF37]/30 bg-[#FAF8F5] p-3 sm:p-4 dark:bg-[#0A1412]/80"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-[#14533D] dark:text-[#E9CE78]">
              الآن: {spiritualWindow.title}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#5B6B65] dark:text-[#C5D1CC]">
              {spiritualWindow.subtitle}
            </p>
            <p className="mt-2 text-xs font-semibold text-[#16221E] dark:text-[#F3EFE6]">
              الأولى الآن: {spiritualWindow.recommendedDeed}
            </p>
            <p className="font-quran mt-1.5 text-base leading-relaxed text-[#14533D] dark:text-[#E9CE78]">
              «{spiritualWindow.recommendedDhikr}»
            </p>
          </div>
          <button
            type="button"
            onClick={handleWindowAction}
            className="btn-primary inline-flex min-h-[42px] w-full shrink-0 items-center justify-center gap-1.5 rounded-xl px-4 text-xs font-bold whitespace-nowrap sm:w-auto"
          >
            <span>{spiritualWindow.actionLabel}</span>
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* 2. Synchronized 6-Pillar Worship Overview Grid */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {/* Pillar 1: Prayers & Sunnah */}
        <button
          type="button"
          onClick={() => {
            if (onGoToPrayerEssentials) {
              onGoToPrayerEssentials();
              return;
            }
            document
              .querySelector('[data-testid="cairo-prayer-card"]')
              ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }}
          className="flex flex-col justify-between rounded-2xl border border-[#E5DEC9] bg-white p-3.5 text-right transition-colors hover:border-[#D4AF37]/50 dark:border-white/10 dark:bg-[#0F1B18]"
        >
          <span className="text-[11px] font-semibold text-[#5B6B65] dark:text-[#9EB0AA]">
            الصلوات والسنن
          </span>
          <p className="mt-1.5 text-sm font-bold text-[#16221E] tabular-nums dark:text-[#F3EFE6]">
            {formatArabicNumber(holistic.fardDone)} / ٥ فروض
          </p>
          <span className="mt-0.5 text-[11px] text-[#14533D] tabular-nums dark:text-[#E9CE78]">
            سنن ونوافل: {formatArabicNumber(holistic.sunnahDone)} / ٤
          </span>
        </button>

        {/* Pillar 2: Quran & Khatmah */}
        <button
          type="button"
          onClick={() => onNavigateTab('quran')}
          className="flex flex-col justify-between rounded-2xl border border-[#E5DEC9] bg-white p-3.5 text-right transition-colors hover:border-[#D4AF37]/50 dark:border-white/10 dark:bg-[#0F1B18]"
        >
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#5B6B65] dark:text-[#9EB0AA]">
            <BookMarked className="h-3 w-3" aria-hidden="true" />
            <span>المصحف والختمة</span>
          </span>
          <p className="mt-1.5 text-sm font-bold text-[#16221E] tabular-nums dark:text-[#F3EFE6]">
            صفحة {formatArabicNumber(khatmah.currentPage)}
          </p>
          <span className="mt-0.5 text-[11px] text-[#14533D] tabular-nums dark:text-[#E9CE78]">
            ورد الصلوات: {formatArabicNumber(holistic.khatmahPrayerWirdsDone)} / ٥
          </span>
        </button>

        {/* Pillar 3: Adhkar */}
        <button
          type="button"
          onClick={() =>
            onNavigateTarget
              ? onNavigateTarget('library-adhkar')
              : onNavigateTab('library')
          }
          className="flex flex-col justify-between rounded-2xl border border-[#E5DEC9] bg-white p-3.5 text-right transition-colors hover:border-[#D4AF37]/50 dark:border-white/10 dark:bg-[#0F1B18]"
        >
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#5B6B65] dark:text-[#9EB0AA]">
            <Library className="h-3 w-3" aria-hidden="true" />
            <span>أذكار حصن المسلم</span>
          </span>
          <p className="mt-1.5 text-sm font-bold text-[#16221E] tabular-nums dark:text-[#F3EFE6]">
            {formatArabicNumber(holistic.adhkarCompletedItems)} ذكرًا اليوم
          </p>
          <span className="mt-0.5 text-[11px] text-[#14533D] dark:text-[#E9CE78]">
            فتح الأذكار والرقية ←
          </span>
        </button>

        {/* Pillar 4: Quick Istighfar with instant +10 */}
        <div className="flex flex-col justify-between rounded-2xl border border-[#E5DEC9] bg-white p-3.5 text-right dark:border-white/10 dark:bg-[#0F1B18]">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[11px] font-semibold text-[#5B6B65] dark:text-[#9EB0AA]">
              الاستغفار اليوم
            </span>
            <button
              type="button"
              data-testid="hub-quick-istighfar-btn"
              onClick={() => onQuickIstighfarAdd(10)}
              aria-label="إضافة ١٠ استغفارات الآن"
              className="rounded-lg bg-[#14533D] px-2 py-0.5 text-[11px] font-bold text-white transition-transform active:scale-95 dark:bg-[#D4AF37] dark:text-[#0A1412]"
            >
              +١٠
            </button>
          </div>
          <p
            data-testid="hub-istighfar-count"
            className="mt-1.5 text-sm font-bold text-[#16221E] tabular-nums dark:text-[#F3EFE6]"
          >
            {formatArabicNumber(todayLog.istighfar_count || 0)} مرة
          </p>
          <button
            type="button"
            onClick={() =>
              onNavigateTarget
                ? onNavigateTarget('duas-istighfar')
                : onNavigateTab('duas')
            }
            className="mt-0.5 text-right text-[11px] text-[#14533D] hover:underline dark:text-[#E9CE78]"
          >
            السبحة والأدعية ←
          </button>
        </div>

        {/* Pillar 5: Sadaqah & Muhasabah */}
        <button
          type="button"
          onClick={() =>
            onNavigateTarget
              ? onNavigateTarget('record-log')
              : onNavigateTab('record')
          }
          className="flex flex-col justify-between rounded-2xl border border-[#E5DEC9] bg-white p-3.5 text-right transition-colors hover:border-[#D4AF37]/50 dark:border-white/10 dark:bg-[#0F1B18]"
        >
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#5B6B65] dark:text-[#9EB0AA]">
            <Compass className="h-3 w-3" aria-hidden="true" />
            <span>الصدقة والمحاسبة</span>
          </span>
          <p className="mt-1.5 text-sm font-bold text-[#16221E] tabular-nums dark:text-[#F3EFE6]">
            صدقة: {formatArabicNumber(holistic.sadaqahDone)} / ٥
          </p>
          <span className="mt-0.5 text-[11px] text-[#14533D] tabular-nums dark:text-[#E9CE78]">
            محاسبة: {formatArabicNumber(holistic.muhasabahDone)} / ٦
          </span>
        </button>

        {/* Pillar 6: Islamic Knowledge & Nawawi */}
        <button
          type="button"
          onClick={() =>
            onNavigateTarget
              ? onNavigateTarget('knowledge-lessons')
              : onNavigateTab('knowledge')
          }
          className="flex flex-col justify-between rounded-2xl border border-[#E5DEC9] bg-white p-3.5 text-right transition-colors hover:border-[#D4AF37]/50 dark:border-white/10 dark:bg-[#0F1B18]"
        >
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#5B6B65] dark:text-[#9EB0AA]">
            <GraduationCap className="h-3 w-3" aria-hidden="true" />
            <span>زاد العلم والنووية</span>
          </span>
          <p className="mt-1.5 text-sm font-bold text-[#16221E] tabular-nums dark:text-[#F3EFE6]">
            {formatArabicNumber(completedLessonsCount)} درس ·{' '}
            {formatArabicNumber(studiedNawawiCount)}/{formatArabicNumber(nawawiHadithsTotal)}
          </p>
          <span className="mt-0.5 text-[11px] text-[#14533D] dark:text-[#E9CE78]">
            تابع طلب العلم ←
          </span>
        </button>
      </div>

      {/* 3. Personal Customizable Daily Habits & Wirds */}
      <div className="border-t border-[#E5DEC9]/75 pt-4 dark:border-white/10">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="inline-flex items-center gap-1.5 text-sm font-bold text-[#16221E] dark:text-[#F3EFE6]">
              <Sparkles
                className="h-4 w-4 text-[#14533D] dark:text-[#D4AF37]"
                aria-hidden="true"
              />
              <span>أورادي وعاداتي الإيمانية الخاصة</span>
            </h3>
            <p className="text-[11px] text-[#5B6B65] tabular-nums dark:text-[#9EB0AA]">
              أنجزت {formatArabicNumber(holistic.customHabitsDone)} من{' '}
              {formatArabicNumber(holistic.customHabitsTotal)} اليوم — خصّص قائمتك كما تحب
            </p>
          </div>
          <button
            type="button"
            data-testid="toggle-add-habit-form"
            onClick={() => setShowAddForm((v) => !v)}
            className="btn-secondary inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3 text-xs font-bold whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{showAddForm ? 'إغلاق' : 'عادة جديدة'}</span>
          </button>
        </div>

        {showAddForm && (
          <form
            onSubmit={handleSubmitHabit}
            data-testid="add-habit-form"
            className="animate-panel-enter mt-3 space-y-2.5 rounded-2xl border border-[#D4AF37]/30 bg-[#FAF8F5] p-3.5 dark:bg-[#0A1412]"
          >
            <input
              type="text"
              data-testid="new-habit-title-input"
              maxLength={80}
              value={newHabitTitle}
              onChange={(e) => setNewHabitTitle(e.target.value)}
              placeholder="مثال: حفظ ٥ آيات يوميًا، أو الدعاء لوالديّ، أو ترك الغيبة..."
              aria-label="عنوان العادة الإيمانية الجديدة"
              className="min-h-[42px] w-full rounded-xl border border-[#E5DEC9] bg-white px-3 text-xs font-semibold text-[#16221E] dark:border-white/10 dark:bg-[#111F1C] dark:text-[#F3EFE6]"
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {(Object.keys(CUSTOM_HABIT_CATEGORY_LABELS) as CustomHabitCategory[]).map(
                  (cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setNewHabitCategory(cat)}
                      className={`min-h-[34px] rounded-xl px-2.5 text-[11px] font-bold transition-colors ${
                        newHabitCategory === cat
                          ? 'bg-[#14533D] text-white dark:bg-[#D4AF37] dark:text-[#0A1412]'
                          : 'border border-[#E5DEC9] bg-white text-[#5B6B65] dark:border-white/10 dark:bg-[#111F1C] dark:text-[#9EB0AA]'
                      }`}
                    >
                      {CUSTOM_HABIT_CATEGORY_LABELS[cat]}
                    </button>
                  )
                )}
              </div>
              <button
                type="submit"
                data-testid="submit-new-habit-btn"
                className="btn-primary min-h-[38px] rounded-xl px-4 text-xs font-bold"
              >
                إضافة لوردي
              </button>
            </div>
          </form>
        )}

        <div className="mt-3 space-y-2">
          {customHabits.length === 0 ? (
            <p className="rounded-2xl bg-[#FAF8F5] px-4 py-3 text-xs text-[#5B6B65] dark:bg-[#0A1412] dark:text-[#9EB0AA]">
              أضف عاداتك اليومية الخاصة (مثل الصلاة على النبي ﷺ أو برّ الوالدين أو حفظ صفحة) لتتابعها كل يوم هنا.
            </p>
          ) : (
            customHabits.map((habit) => {
              const done = Boolean(todayLog.custom_habits_done?.[habit.id]);
              return (
                <div
                  key={habit.id}
                  className={`flex items-center gap-2 rounded-2xl border px-3 py-2 transition-colors ${
                    done
                      ? 'border-[#2E9E6B]/40 bg-[#2E9E6B]/10'
                      : 'border-[#E5DEC9] bg-[#FAF8F5] dark:border-white/10 dark:bg-[#0A1412]/70'
                  }`}
                >
                  <button
                    type="button"
                    data-testid={`custom-habit-toggle-${habit.id}`}
                    aria-pressed={done}
                    onClick={() => onToggleCustomHabit(habit.id)}
                    className="flex min-h-[40px] flex-1 items-center gap-2.5 text-right"
                  >
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border ${
                        done
                          ? 'border-[#2E9E6B] bg-[#2E9E6B] text-white'
                          : 'border-[#CFC6B0] bg-white dark:border-white/20 dark:bg-[#111F1C]'
                      }`}
                    >
                      {done && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-xs font-bold sm:text-sm ${
                          done
                            ? 'text-[#14533D] line-through opacity-80 dark:text-[#4AD295]'
                            : 'text-[#16221E] dark:text-[#F3EFE6]'
                        }`}
                      >
                        {habit.title}
                      </p>
                      <p className="text-[11px] text-[#5B6B65] dark:text-[#9EB0AA]">
                        {CUSTOM_HABIT_CATEGORY_LABELS[habit.category]}
                        {habit.note ? ` · ${habit.note}` : ''}
                      </p>
                    </div>
                  </button>
                  <button
                    type="button"
                    data-testid={`custom-habit-delete-${habit.id}`}
                    aria-label={`حذف عادة ${habit.title}`}
                    onClick={() => onDeleteCustomHabit(habit.id)}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[#5B6B65] hover:bg-red-500/10 hover:text-red-600 dark:text-[#9EB0AA] dark:hover:text-red-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* 4. Quick Heart State Trigger ("كيف حال قلبك الآن؟") */}
      <div className="border-t border-[#E5DEC9]/75 pt-4 dark:border-white/10">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#16221E] dark:text-[#F3EFE6]">
            <HeartPulse
              className="h-4 w-4 text-[#14533D] dark:text-[#D4AF37]"
              aria-hidden="true"
            />
            <span>كيف حال قلبك الآن؟ (وصفة إيمانية فورية)</span>
          </p>
          <button
            type="button"
            onClick={() => onJumpToHeartPharmacy(previewHeartId ?? 'sad')}
            className="text-xs font-bold text-[#14533D] hover:underline dark:text-[#E9CE78]"
          >
            صيدلية القلوب الكاملة ←
          </button>
        </div>

        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {QUICK_HEART_IDS.map((id) => {
            const remedy = HEART_REMEDIES.find((r) => r.id === id);
            if (!remedy) return null;
            const active = previewHeartId === id;
            return (
              <button
                key={id}
                type="button"
                data-testid={`quick-heart-${id}`}
                onClick={() => setPreviewHeartId(active ? null : id)}
                className={`min-h-[38px] rounded-xl border px-3 text-xs font-semibold whitespace-nowrap transition-colors ${
                  active
                    ? 'border-[#14533D] bg-[#14533D] text-white dark:border-[#D4AF37] dark:bg-[#D4AF37] dark:text-[#0A1412]'
                    : 'border-[#E5DEC9] bg-[#FAF8F5] text-[#16221E] hover:border-[#D4AF37]/50 dark:border-white/10 dark:bg-[#0A1412] dark:text-[#DCE4E0]'
                }`}
              >
                {remedy.shortLabel}
              </button>
            );
          })}
        </div>

        {previewHeart && (
          <div
            data-testid="quick-heart-preview"
            className="animate-panel-enter mt-3 space-y-2.5 rounded-2xl border border-[#D4AF37]/30 bg-[#FAF8F5] p-4 dark:bg-[#0A1412]/80"
          >
            <p className="text-xs leading-relaxed text-[#5B6B65] dark:text-[#C5D1CC]">
              {previewHeart.empathyLine}
            </p>
            <p className="font-quran text-base leading-[1.9] text-[#14533D] dark:text-[#E9CE78]">
              {previewHeart.ayah}
            </p>
            <p className="text-xs leading-relaxed text-[#16221E] dark:text-[#F3EFE6]">
              <strong>الدعاء:</strong> «{previewHeart.dua}»
            </p>
            <button
              type="button"
              onClick={() => onJumpToHeartPharmacy(previewHeart.id)}
              className="btn-secondary inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold"
            >
              <span>افتح الوصفة الكاملة والخطوات العملية</span>
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
