import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Flame,
  HeartHandshake,
  Pencil,
  Plus,
  RefreshCcw,
  Shield,
  ShieldAlert,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import type { RepentanceHabit, RepentanceState } from '../types/wird';
import {
  computeRepentanceStreakDays,
  recordCleanDayOnHabit,
  recordCompassionateSlipOnHabit,
} from '../utils/superCompanionLogic';
import {
  getLast14DaysHabitStrip,
  getRepentanceMilestone,
} from '../utils/toolsMasterLogic';
import { formatArabicNumber } from '../utils/wirdLogic';
import { PrivacyPinGate } from './PrivacyPinGate';

interface RepentanceTrackerCardProps {
  todayCairo: string;
  repentance: RepentanceState;
  onUpdateRepentance: (next: RepentanceState) => void;
  privacyPinHash?: string | null;
  isPrivacyUnlocked: boolean;
  onUnlockPrivacy: () => void;
}

const TAWBAH_STEPS = [
  'الندم الصادق في القلب على ما مضى دون يأس من رحمة الله.',
  'الإقلاع الفوري عن الذنب وغلق أبوابه ومثيراته العملية.',
  'العزم الصادق على عدم العودة وتبديل وقته ببديل نافع وذِكر.',
  'القيام الآن للوضوء وصلاة ركعتين للتوبة والاستغفار (إن أمكن).',
];

const SUGGESTED_HABIT_PRESETS = [
  {
    title: 'تضييع الوقت في التصفح غير النافع',
    alternative: 'استبداله بصفحة قرآن أو ذكر ١٠ دقائق',
    triggers: 'الملل ليلاً أو حمل الهاتف في السرير',
  },
  {
    title: 'الغضب السريع أو الغيبة',
    alternative: 'الاستعاذة والسكوت والدعاء لمن اغتبته',
    triggers: 'الضغط العصبي أو مجالس الفضول',
  },
  {
    title: 'تأخير الصلاة عن أول وقتها',
    alternative: 'الوضوء فور سماع الأذان مباشرة',
    triggers: 'الانشغال بالعمل أو التسويف بـ ٥ دقائق',
  },
];

const RESCUE_ACTIONS = [
  'انهض فوراً وغيّر جلستك ومكانك الآن.',
  'توضأ بماء بارد وقل: «أعوذ بالله من الشيطان الرجيم».',
  'اترك الهاتف بعيداً لمدة ٥ دقائق وتنفس ببطء وهدوء.',
];

export const RepentanceTrackerCard: React.FC<RepentanceTrackerCardProps> = ({
  todayCairo,
  repentance,
  onUpdateRepentance,
  privacyPinHash,
  isPrivacyUnlocked,
  onUnlockPrivacy,
}) => {
  const [titleDraft, setTitleDraft] = useState('');
  const [altDraft, setAltDraft] = useState('');
  const [triggersDraft, setTriggersDraft] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [slipModalHabitId, setSlipModalHabitId] = useState<string | null>(null);
  const [tawbahFeedback, setTawbahFeedback] = useState<string | null>(null);

  // Inline Edit state
  const [editingHabitId, setEditingHabitId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editAlt, setEditAlt] = useState('');
  const [editTriggers, setEditTriggers] = useState('');

  // Emergency 60-second Rescue Modal
  const [isRescueOpen, setIsRescueOpen] = useState(false);
  const [rescueSecondsLeft, setRescueSecondsLeft] = useState(60);
  const [rescueDhikrCount, setRescueDhikrCount] = useState(0);

  useEffect(() => {
    if (!isRescueOpen || rescueSecondsLeft <= 0) return;
    const timer = window.setInterval(() => {
      setRescueSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isRescueOpen, rescueSecondsLeft]);

  const openRescueModal = () => {
    setRescueSecondsLeft(60);
    setRescueDhikrCount(0);
    setIsRescueOpen(true);
  };

  const handleAddHabit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedTitle = titleDraft.trim();
    const cleanedAlt = altDraft.trim();
    const cleanedTriggers = triggersDraft.trim();
    if (!cleanedTitle) {
      setFormError('اكتب العادة التي تنوي تركها ابتغاء وجه الله.');
      return;
    }
    const newHabit: RepentanceHabit = {
      id: `rep-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      title: cleanedTitle,
      alternativeAction:
        cleanedAlt || 'الوضوء وركعتان لله والاستغفار وشغل الوقت بطاعة نافعة',
      triggers: cleanedTriggers || undefined,
      startedAt: todayCairo,
      lastSlipDate: null,
      cleanDates: [],
      bestStreakDays: 0,
      slipCount: 0,
      createdAt: new Date().toISOString(),
    };
    onUpdateRepentance({
      ...repentance,
      habits: [newHabit, ...repentance.habits],
    });
    setTitleDraft('');
    setAltDraft('');
    setTriggersDraft('');
    setFormError(null);
  };

  const startEditing = (habit: RepentanceHabit) => {
    setEditingHabitId(habit.id);
    setEditTitle(habit.title);
    setEditAlt(habit.alternativeAction);
    setEditTriggers(habit.triggers ?? '');
  };

  const saveEditHabit = (habitId: string) => {
    const cleanTitle = editTitle.trim();
    if (!cleanTitle) return;
    onUpdateRepentance({
      ...repentance,
      habits: repentance.habits.map((h) =>
        h.id === habitId
          ? {
              ...h,
              title: cleanTitle,
              alternativeAction:
                editAlt.trim() || h.alternativeAction,
              triggers: editTriggers.trim() || undefined,
            }
          : h
      ),
    });
    setEditingHabitId(null);
  };

  const handleMarkCleanToday = (habitId: string) => {
    const nextHabits = repentance.habits.map((h) =>
      h.id === habitId ? recordCleanDayOnHabit(h, todayCairo) : h
    );
    onUpdateRepentance({
      ...repentance,
      habits: nextHabits,
    });
  };

  const handleConfirmCompassionateTawbah = (habitId: string) => {
    const nextHabits = repentance.habits.map((h) =>
      h.id === habitId ? recordCompassionateSlipOnHabit(h, todayCairo) : h
    );
    onUpdateRepentance({
      habits: nextHabits,
      totalRepentanceSessions: (repentance.totalRepentanceSessions || 0) + 1,
    });
    setSlipModalHabitId(null);
    setTawbahFeedback(
      'تقبّل الله توبتك وأبدل سيئاتك حسنات — بدأت صفحة بيضاء جديدة الآن بعون الله.'
    );
    window.setTimeout(() => setTawbahFeedback(null), 5000);
  };

  const handleDeleteHabit = (habitId: string) => {
    onUpdateRepentance({
      ...repentance,
      habits: repentance.habits.filter((h) => h.id !== habitId),
    });
    if (slipModalHabitId === habitId) setSlipModalHabitId(null);
    if (editingHabitId === habitId) setEditingHabitId(null);
  };

  const breathPhase =
    rescueSecondsLeft <= 0
      ? 'أحسنت! مرّت الدقيقة الصعبة بسلام وثبات.'
      : rescueSecondsLeft % 12 >= 8
        ? 'شهيق عميق وهادئ... (٤ ثوانٍ)'
        : rescueSecondsLeft % 12 >= 4
          ? 'تذكّر نظر الله إليك واستعذ به... (٤ ثوانٍ)'
          : 'زفير بطيء... اطرد الوسواس من صدرك (٤ ثوانٍ)';

  return (
    <PrivacyPinGate
      pinHash={privacyPinHash}
      isUnlocked={isPrivacyUnlocked}
      onUnlock={onUnlockPrivacy}
      sectionTitle="متابع التوبة وترك العادات السيئة"
      description="هذا الركن خاص وسرّي تماماً بينك وبين الله؛ محفوظ على جهازك فقط ومحمي برمزك السري."
    >
      <section
        aria-labelledby="repentance-heading"
        data-testid="repentance-tracker-card"
        className="sanctuary-card rounded-3xl p-5 sm:p-6"
      >
        {/* Header + Emergency Rescue Button */}
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 text-[#14533D] dark:text-[#D4AF37]">
              <Shield className="h-5 w-5" aria-hidden="true" />
              <h2
                id="repentance-heading"
                className="text-lg font-bold text-[#15241F] dark:text-[#F4EFE4]"
              >
                متابع التوبة وترك العادات السيئة (سرّي)
              </h2>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-[#586A63] dark:text-[#98ACA5]">
              ﴿قُلْ يَا عِبَادِيَ الَّذِينَ أَسْرَفُوا عَلَىٰ أَنفُسِهِمْ لَا
              تَقْنَطُوا مِن رَّحْمَةِ اللَّهِ﴾ — مساحة رحيمة للثبات والبدء من
              جديد بلا جلد ذات.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {repentance.totalRepentanceSessions > 0 && (
              <span className="text-xs font-semibold text-[#586A63] tabular-nums dark:text-[#98ACA5]">
                تجديدات التوبة:{' '}
                <strong className="text-[#14533D] dark:text-[#E9CE78]">
                  {formatArabicNumber(repentance.totalRepentanceSessions)}
                </strong>
              </span>
            )}
            <button
              type="button"
              data-testid="repentance-rescue-open-btn"
              onClick={openRescueModal}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-2xl border border-amber-500/45 bg-amber-500/12 px-3.5 text-xs font-bold text-amber-900 transition-colors hover:bg-amber-500/20 whitespace-nowrap dark:text-amber-200"
            >
              <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>أشعر بضعف الآن (نجدة)</span>
            </button>
          </div>
        </div>

        {tawbahFeedback && (
          <p
            role="status"
            data-testid="repentance-tawbah-feedback"
            className="mt-4 rounded-2xl border border-[#2E9E6B]/40 bg-[#2E9E6B]/12 px-4 py-3 text-xs font-bold leading-relaxed text-[#14533D] dark:text-[#4AD295]"
          >
            {tawbahFeedback}
          </p>
        )}

        {/* Add New Habit Form */}
        <form
          onSubmit={handleAddHabit}
          className="mt-4 rounded-2xl border border-[#E5DEC9] bg-[#FAF8F5] p-4 dark:border-white/10 dark:bg-[#0A1412]/80"
        >
          <p className="text-xs font-bold text-[#15241F] dark:text-[#F4EFE4]">
            أضف عادة تنوي تركها لوجه الله مع بديلها الإيماني ومثيراتها
          </p>
          <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            <div>
              <label
                htmlFor="repentance-habit-title"
                className="block text-[11px] font-semibold text-[#586A63] dark:text-[#98ACA5]"
              >
                العادة المراد تركها
              </label>
              <input
                id="repentance-habit-title"
                data-testid="repentance-habit-title-input"
                type="text"
                maxLength={80}
                value={titleDraft}
                onChange={(e) => {
                  setTitleDraft(e.target.value);
                  if (formError) setFormError(null);
                }}
                placeholder="مثال: السهر المضيّع للفجر"
                className="mt-1 min-h-[44px] w-full rounded-xl border border-[#E5DEC9] bg-white px-3 text-xs text-[#15241F] dark:border-white/10 dark:bg-[#111F1C] dark:text-[#F4EFE4]"
              />
            </div>
            <div>
              <label
                htmlFor="repentance-habit-alt"
                className="block text-[11px] font-semibold text-[#586A63] dark:text-[#98ACA5]"
              >
                البديل العملي الصالح (اختياري)
              </label>
              <input
                id="repentance-habit-alt"
                data-testid="repentance-habit-alt-input"
                type="text"
                maxLength={100}
                value={altDraft}
                onChange={(e) => setAltDraft(e.target.value)}
                placeholder="مثال: ترك الهاتف وقراءة الملك"
                className="mt-1 min-h-[44px] w-full rounded-xl border border-[#E5DEC9] bg-white px-3 text-xs text-[#15241F] dark:border-white/10 dark:bg-[#111F1C] dark:text-[#F4EFE4]"
              />
            </div>
            <div>
              <label
                htmlFor="repentance-habit-triggers"
                className="block text-[11px] font-semibold text-[#586A63] dark:text-[#98ACA5]"
              >
                مثيرات الضعف لأتجنبها (اختياري)
              </label>
              <input
                id="repentance-habit-triggers"
                data-testid="repentance-habit-triggers-input"
                type="text"
                maxLength={120}
                value={triggersDraft}
                onChange={(e) => setTriggersDraft(e.target.value)}
                placeholder="مثال: الخلوة بالهاتف ليلاً أو الفراغ"
                className="mt-1 min-h-[44px] w-full rounded-xl border border-[#E5DEC9] bg-white px-3 text-xs text-[#15241F] dark:border-white/10 dark:bg-[#111F1C] dark:text-[#F4EFE4]"
              />
            </div>
          </div>

          {formError && (
            <p
              role="alert"
              className="mt-2 text-xs font-semibold text-red-600 dark:text-red-400"
            >
              {formError}
            </p>
          )}

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {SUGGESTED_HABIT_PRESETS.map((preset) => (
                <button
                  key={preset.title}
                  type="button"
                  onClick={() => {
                    setTitleDraft(preset.title);
                    setAltDraft(preset.alternative);
                    setTriggersDraft(preset.triggers);
                    setFormError(null);
                  }}
                  className="rounded-xl border border-[#E5DEC9] bg-white px-2.5 py-1.5 text-[11px] font-medium text-[#586A63] hover:border-[#D4AF37] hover:text-[#14533D] dark:border-white/10 dark:bg-[#111F1C] dark:text-[#98ACA5] dark:hover:text-[#E9CE78]"
                >
                  + {preset.title}
                </button>
              ))}
            </div>

            <button
              type="submit"
              data-testid="repentance-add-btn"
              className="btn-primary inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-4 text-xs font-bold whitespace-nowrap"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>إضافة للمتابعة</span>
            </button>
          </div>
        </form>

        {/* Active Habits List */}
        {repentance.habits.length === 0 ? (
          <div className="mt-5 rounded-2xl border border-dashed border-[#D8CEB6] p-6 text-center dark:border-white/15">
            <HeartHandshake
              className="mx-auto h-7 w-7 text-[#14533D]/60 dark:text-[#D4AF37]/60"
              aria-hidden="true"
            />
            <p className="mt-2 text-sm font-bold text-[#15241F] dark:text-[#F4EFE4]">
              لا توجد عادات مضافة بعد
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#586A63] dark:text-[#98ACA5]">
              أضف أول عادة ترجو تركها لله، وتابع أيام ثباتك بصمت وستر تام على
              جهازك وحده.
            </p>
          </div>
        ) : (
          <div className="mt-5 space-y-3.5">
            {repentance.habits.map((habit) => {
              const streakDays = computeRepentanceStreakDays(habit, todayCairo);
              const cleanedToday = habit.cleanDates.includes(todayCairo);
              const isSlipOpen = slipModalHabitId === habit.id;
              const isEditing = editingHabitId === habit.id;
              const milestone = getRepentanceMilestone(streakDays);
              const strip14 = getLast14DaysHabitStrip(habit, todayCairo);

              return (
                <article
                  key={habit.id}
                  data-testid="repentance-habit-item"
                  className="rounded-2xl border border-[#E5DEC9] bg-[#FAF8F5] p-4 dark:border-white/10 dark:bg-[#0A1412]/70"
                >
                  {isEditing ? (
                    <div className="space-y-2.5">
                      <p className="text-xs font-bold text-[#14533D] dark:text-[#E9CE78]">
                        تعديل بيانات العادة
                      </p>
                      <input
                        type="text"
                        maxLength={80}
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        aria-label="تعديل العادة"
                        className="min-h-[40px] w-full rounded-xl border border-[#E5DEC9] bg-white px-3 text-xs text-[#15241F] dark:border-white/10 dark:bg-[#111F1C] dark:text-[#F4EFE4]"
                      />
                      <input
                        type="text"
                        maxLength={100}
                        value={editAlt}
                        onChange={(e) => setEditAlt(e.target.value)}
                        aria-label="تعديل البديل الصالح"
                        placeholder="البديل العملي الصالح"
                        className="min-h-[40px] w-full rounded-xl border border-[#E5DEC9] bg-white px-3 text-xs text-[#15241F] dark:border-white/10 dark:bg-[#111F1C] dark:text-[#F4EFE4]"
                      />
                      <input
                        type="text"
                        maxLength={120}
                        value={editTriggers}
                        onChange={(e) => setEditTriggers(e.target.value)}
                        aria-label="تعديل مثيرات الضعف"
                        placeholder="مثيرات الضعف (اختياري)"
                        className="min-h-[40px] w-full rounded-xl border border-[#E5DEC9] bg-white px-3 text-xs text-[#15241F] dark:border-white/10 dark:bg-[#111F1C] dark:text-[#F4EFE4]"
                      />
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => saveEditHabit(habit.id)}
                          className="btn-primary inline-flex min-h-[38px] items-center gap-1 rounded-xl px-3.5 text-xs font-bold"
                        >
                          <Check className="h-3.5 w-3.5" />
                          <span>حفظ التعديل</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingHabitId(null)}
                          className="btn-secondary min-h-[38px] rounded-xl px-3 text-xs font-semibold"
                        >
                          إلغاء
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <h3 className="text-sm font-bold text-[#15241F] dark:text-[#F4EFE4]">
                            {habit.title}
                          </h3>
                          <p className="mt-1 text-xs text-[#14533D] dark:text-[#E9CE78]">
                            البديل الصالح: {habit.alternativeAction}
                          </p>
                          {habit.triggers && (
                            <p className="mt-1 inline-flex items-center gap-1 text-[11px] text-amber-800 dark:text-amber-300">
                              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                              <span>مثيرات أتجنبها: {habit.triggers}</span>
                            </p>
                          )}
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            data-testid="repentance-edit-btn"
                            aria-label={`تعديل ${habit.title}`}
                            onClick={() => startEditing(habit)}
                            className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-xl text-[#586A63] hover:bg-black/5 dark:text-[#98ACA5] dark:hover:bg-white/10"
                          >
                            <Pencil className="h-4 w-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            aria-label={`حذف ${habit.title}`}
                            onClick={() => handleDeleteHabit(habit.id)}
                            className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-xl text-[#586A63] hover:bg-red-500/10 hover:text-red-600 dark:text-[#98ACA5] dark:hover:text-red-400"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </div>

                      {/* Metrics */}
                      <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-[#586A63] tabular-nums dark:text-[#98ACA5]">
                        <span className="inline-flex items-center gap-1.5 font-bold text-[#14533D] dark:text-[#4AD295]">
                          <Flame className="h-4 w-4" aria-hidden="true" />
                          <span>
                            أيام الثبات: {formatArabicNumber(streakDays)} يوم
                          </span>
                        </span>
                        <span>
                          أطول ثبات: {formatArabicNumber(habit.bestStreakDays)}{' '}
                          يوم
                        </span>
                        <span>تاريخ البدء: {habit.startedAt}</span>
                      </div>

                      {/* Milestone Progress */}
                      <div className="mt-3 rounded-xl border border-[#E5DEC9]/80 bg-white/75 p-3 dark:border-white/10 dark:bg-[#111F1C]/80">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                          <span className="inline-flex items-center gap-1 font-bold text-[#14533D] dark:text-[#E9CE78]">
                            <Sparkles className="h-3.5 w-3.5" />
                            <span>{milestone.currentLabel}</span>
                          </span>
                          <span className="text-[#586A63] tabular-nums dark:text-[#98ACA5]">
                            المحطة التالية:{' '}
                            {formatArabicNumber(milestone.nextTargetDays)}{' '}
                            {milestone.nextTargetDays <= 10 ? 'أيام' : 'يوماً'} (
                            {formatArabicNumber(milestone.progressPct)}٪)
                          </span>
                        </div>
                        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#EAE4D8] dark:bg-white/10">
                          <div
                            className="h-full rounded-full bg-[#2E9E6B] transition-[width] duration-300"
                            style={{ width: `${milestone.progressPct}%` }}
                          />
                        </div>
                        <p className="mt-1.5 text-[11px] leading-relaxed text-[#586A63] dark:text-[#98ACA5]">
                          {milestone.encouragement}
                        </p>
                      </div>

                      {/* 14-Day Visual Mini Calendar Strip */}
                      <div className="mt-3">
                        <p className="text-[10px] font-semibold text-[#586A63] dark:text-[#98ACA5]">
                          سجل آخر ١٤ يوماً:
                        </p>
                        <div className="mt-1.5 grid grid-cols-14 gap-1">
                          {strip14.map((cell) => (
                            <div
                              key={cell.date}
                              title={`${cell.date} — ${
                                cell.status === 'clean'
                                  ? 'ثبات'
                                  : cell.status === 'slip'
                                    ? 'توبة وتجديد'
                                    : 'لم يُسجّل'
                              }`}
                              className={`flex h-6 items-center justify-center rounded-md text-[9px] font-bold tabular-nums ${
                                cell.status === 'clean'
                                  ? 'bg-[#2E9E6B] text-white'
                                  : cell.status === 'slip'
                                    ? 'bg-amber-500/80 text-white'
                                    : 'bg-[#EAE4D8]/80 text-[#586A63] dark:bg-white/10 dark:text-[#98ACA5]'
                              }`}
                            >
                              {formatArabicNumber(cell.dayNumber)}
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="mt-3.5 flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          data-testid="repentance-mark-clean-btn"
                          disabled={cleanedToday}
                          onClick={() => handleMarkCleanToday(habit.id)}
                          className={`inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl px-4 text-xs font-bold transition-colors ${
                            cleanedToday
                              ? 'border border-[#2E9E6B]/40 bg-[#2E9E6B]/15 text-[#14533D] dark:text-[#4AD295]'
                              : 'btn-primary'
                          }`}
                        >
                          <CheckCircle2
                            className="h-4 w-4"
                            aria-hidden="true"
                          />
                          <span>
                            {cleanedToday
                              ? 'سُجّل ثباتك اليوم بحمد الله ✓'
                              : 'سجّل انتصاراً وثباتاً اليوم'}
                          </span>
                        </button>

                        <button
                          type="button"
                          data-testid="repentance-slip-open-btn"
                          onClick={() =>
                            setSlipModalHabitId(isSlipOpen ? null : habit.id)
                          }
                          className="btn-secondary inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl px-4 text-xs font-bold whitespace-nowrap"
                        >
                          <RefreshCcw className="h-4 w-4" aria-hidden="true" />
                          <span>وقعت وأتوب الآن</span>
                        </button>
                      </div>
                    </>
                  )}

                  {/* Compassionate Tawbah Protocol Drawer */}
                  {isSlipOpen && !isEditing && (
                    <div
                      data-testid="repentance-tawbah-drawer"
                      className="mt-4 rounded-2xl border border-[#D4AF37]/45 bg-white p-4 dark:bg-[#111F1C]"
                    >
                      <p className="font-quran text-lg leading-[1.9] text-[#14533D] dark:text-[#E9CE78]">
                        ﴿إِنَّ اللَّهَ يُحِبُّ التَّوَّابِينَ وَيُحِبُّ
                        الْمُتَطَهِّرِينَ﴾
                      </p>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#586A63] dark:text-[#C5D1CC]">
                        لا يغلبنّك الشيطان بالقنوط بعد الزلة؛ فالمؤمن أوّاب،
                        وكلما أذنبت فبادر بالتوبة والعمل الصالح:
                      </p>
                      <ol className="mt-3 space-y-1.5 text-xs leading-relaxed text-[#15241F] dark:text-[#F4EFE4]">
                        {TAWBAH_STEPS.map((step, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="font-bold text-[#14533D] tabular-nums dark:text-[#E9CE78]">
                              {formatArabicNumber(i + 1)}.
                            </span>
                            <span>{step}</span>
                          </li>
                        ))}
                      </ol>
                      <div className="mt-4 flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          data-testid="repentance-confirm-tawbah-btn"
                          onClick={() =>
                            handleConfirmCompassionateTawbah(habit.id)
                          }
                          className="btn-primary min-h-[44px] rounded-xl px-4 text-xs font-bold"
                        >
                          جدّدت التوبة وابدأ صفحة جديدة الآن
                        </button>
                        <button
                          type="button"
                          onClick={() => setSlipModalHabitId(null)}
                          className="btn-secondary min-h-[44px] rounded-xl px-4 text-xs font-semibold"
                        >
                          إغلاق
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}

        {/* 60-Second Emergency Rescue Grounding Modal */}
        {isRescueOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="rescue-modal-title"
            data-testid="repentance-rescue-modal"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          >
            <div className="w-full max-w-md rounded-3xl border border-[#D4AF37]/40 bg-[#FAF8F5] p-5 shadow-2xl dark:bg-[#0D1A17]">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-[#14533D] dark:text-[#E9CE78]">
                  <ShieldAlert className="h-5 w-5" aria-hidden="true" />
                  <h3
                    id="rescue-modal-title"
                    className="text-base font-bold text-[#15241F] dark:text-[#F4EFE4]"
                  >
                    وقفة نجدة وثبات (٦٠ ثانية)
                  </h3>
                </div>
                <button
                  type="button"
                  data-testid="repentance-rescue-close-btn"
                  aria-label="إغلاق نافذة النجدة"
                  onClick={() => setIsRescueOpen(false)}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-[#586A63] hover:bg-black/5 dark:text-[#98ACA5] dark:hover:bg-white/10"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <p className="font-quran mt-3 rounded-2xl border border-[#D4AF37]/30 bg-white/80 p-3.5 text-center text-lg leading-[1.9] text-[#14533D] dark:bg-[#111F1C] dark:text-[#E9CE78]">
                ﴿وَمَن يَتَّقِ اللَّهَ يَجْعَل لَّهُ مَخْرَجًا﴾
              </p>

              <div className="mt-4 text-center">
                <p
                  data-testid="rescue-countdown-value"
                  className="text-4xl font-bold text-[#14533D] tabular-nums dark:text-[#E9CE78]"
                >
                  {formatArabicNumber(rescueSecondsLeft)} ث
                </p>
                <p className="mt-1 text-xs font-bold text-[#15241F] dark:text-[#F4EFE4]">
                  {breathPhase}
                </p>
                <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[#EAE4D8] dark:bg-white/10">
                  <div
                    className="h-full rounded-full bg-[#2E9E6B] transition-[width] duration-500"
                    style={{
                      width: `${Math.round(((60 - rescueSecondsLeft) / 60) * 100)}%`,
                    }}
                  />
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between gap-2 rounded-2xl border border-[#E5DEC9] bg-white p-3 dark:border-white/10 dark:bg-[#111F1C]">
                <div>
                  <p className="text-xs font-bold text-[#15241F] dark:text-[#F4EFE4]">
                    أعوذ بالله من الشيطان الرجيم — أستغفر الله
                  </p>
                  <p className="text-[11px] text-[#586A63] tabular-nums dark:text-[#98ACA5]">
                    ردّدتها الآن: {formatArabicNumber(rescueDhikrCount)} مرة
                  </p>
                </div>
                <button
                  type="button"
                  data-testid="rescue-dhikr-tap-btn"
                  onClick={() => setRescueDhikrCount((c) => c + 1)}
                  className="btn-primary min-h-[42px] rounded-xl px-4 text-xs font-bold whitespace-nowrap"
                >
                  ردّدت +١
                </button>
              </div>

              <ul className="mt-4 space-y-1.5 text-xs text-[#344640] dark:text-[#C5D1CC]">
                {RESCUE_ACTIONS.map((action, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="font-bold text-[#14533D] tabular-nums dark:text-[#E9CE78]">
                      {formatArabicNumber(idx + 1)}.
                    </span>
                    <span>{action}</span>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                onClick={() => setIsRescueOpen(false)}
                className="btn-primary mt-5 min-h-[44px] w-full rounded-xl text-xs font-bold"
              >
                بحمد الله هدأت نفسي وتجاوزت لحظة الضعف
              </button>
            </div>
          </div>
        )}
      </section>
    </PrivacyPinGate>
  );
};
