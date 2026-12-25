import React, { useMemo, useState } from 'react';
import { Check, MoonStar, Sparkles } from 'lucide-react';
import type { RamadanDayEntry, SeasonalPlannerState } from '../types/wird';
import { computeRamadanSummary } from '../utils/dailyHubLogic';
import { formatArabicNumber } from '../utils/wirdLogic';

interface SeasonalWorshipCardProps {
  planner: SeasonalPlannerState;
  onUpdatePlanner: (next: SeasonalPlannerState) => void;
}

const RAMADAN_CHECK_ITEMS: Array<{
  key: keyof RamadanDayEntry;
  label: string;
}> = [
  { key: 'fasting', label: 'صيام اليوم إيماناً واحتساباً' },
  { key: 'taraweeh', label: 'صلاة التراويح أو القيام والوتر' },
  { key: 'juz', label: 'ورد القرآن اليومي (جزء أو خطتك)' },
  { key: 'sadaqah', label: 'صدقة اليوم أو تفطير صائم' },
  { key: 'dua', label: 'دعاء قبل الإفطار وعند السَّحَر' },
];

const DHUL_HIJJAH_DAY_NOTES: Record<number, string> = {
  1: 'بداية أحب الأيام إلى الله — جدّد التوبة وأكثر من التكبير والتهليل',
  2: 'صيام نافلة + صدقة + برّ والدين',
  3: 'المحافظة على السنن الرواتب والضحى',
  4: 'تلاوة القرآن والتكبير المطلق في كل وقت',
  5: 'إطعام طعام أو تفريج كربة مسلم',
  6: 'قيام ليل ودعاء خالص في الثلث الأخير',
  7: 'استغفار وصلاة على النبي ﷺ وصلة رحم',
  8: 'يوم التروية — تهيّأ ليوم عرفة بالصيام والذكر والدعاء',
  9: 'يوم عرفة — صيامه يكفّر سنتين، وأكثر فيه من «لا إله إلا الله وحده لا شريك له...»',
  10: 'يوم النحر وعيد الأضحى — صلاة العيد والأضحية وإدخال السرور على الأهل والفقراء',
};

export const SeasonalWorshipCard: React.FC<SeasonalWorshipCardProps> = ({
  planner,
  onUpdatePlanner,
}) => {
  const [seasonTab, setSeasonTab] = useState<'ramadan' | 'dhul_hijjah'>('ramadan');
  const [selectedRamadanDay, setSelectedRamadanDay] = useState<number>(1);

  const ramadanStats = useMemo(
    () => computeRamadanSummary(planner.ramadanDays),
    [planner.ramadanDays]
  );

  const activeDayEntry: RamadanDayEntry = planner.ramadanDays[selectedRamadanDay] ?? {};

  const dhulHijjahDoneCount = useMemo(
    () =>
      Object.entries(planner.dhulHijjahDays).filter(
        ([d, v]) => Number(d) >= 1 && Number(d) <= 10 && Boolean(v)
      ).length,
    [planner.dhulHijjahDays]
  );

  const handleToggleRamadanField = (field: keyof RamadanDayEntry) => {
    const prevDay = planner.ramadanDays[selectedRamadanDay] ?? {};
    const nextDay: RamadanDayEntry = {
      ...prevDay,
      [field]: !prevDay[field],
    };
    onUpdatePlanner({
      ...planner,
      ramadanDays: {
        ...planner.ramadanDays,
        [selectedRamadanDay]: nextDay,
      },
    });
  };

  const handleToggleDhulHijjahDay = (day: number) => {
    onUpdatePlanner({
      ...planner,
      dhulHijjahDays: {
        ...planner.dhulHijjahDays,
        [day]: !planner.dhulHijjahDays[day],
      },
    });
  };

  return (
    <section
      data-testid="seasonal-worship-card"
      aria-labelledby="seasonal-worship-heading"
      className="sanctuary-card space-y-5 rounded-3xl p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="icon-tile h-9 w-9 shrink-0">
            <MoonStar className="h-4.5 w-4.5" aria-hidden="true" />
          </span>
          <div>
            <h2
              id="seasonal-worship-heading"
              className="text-lg font-bold text-[#16221E] dark:text-[#F3EFE6]"
            >
              مخطط رمضان ومواسم الطاعات
            </h2>
            <p className="text-xs text-[#5B6B65] dark:text-[#9EB0AA]">
              برنامج عملي متكامل لثلاثين يوماً في رمضان والعشر الأوائل من ذي الحجة
            </p>
          </div>
        </div>
      </div>

      {/* Season Switcher */}
      <div
        role="tablist"
        aria-label="اختيار الموسم الإيماني"
        className="segmented-track grid grid-cols-2 gap-1"
      >
        <button
          type="button"
          role="tab"
          data-testid="season-tab-ramadan"
          aria-selected={seasonTab === 'ramadan'}
          onClick={() => setSeasonTab('ramadan')}
          className={`segmented-tab text-xs font-bold sm:text-sm ${
            seasonTab === 'ramadan' ? 'segmented-tab-active' : ''
          }`}
        >
          مخطط رمضان (٣٠ يوماً)
        </button>
        <button
          type="button"
          role="tab"
          data-testid="season-tab-dhul-hijjah"
          aria-selected={seasonTab === 'dhul_hijjah'}
          onClick={() => setSeasonTab('dhul_hijjah')}
          className={`segmented-tab text-xs font-bold sm:text-sm ${
            seasonTab === 'dhul_hijjah' ? 'segmented-tab-active' : ''
          }`}
        >
          عشر ذي الحجة (١٠ أيام)
        </button>
      </div>

      {seasonTab === 'ramadan' ? (
        <div className="animate-panel-enter space-y-4">
          {/* Stats Summary */}
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <div className="rounded-2xl border border-[#E5DEC9]/80 bg-[#FAF8F5] p-3 text-center dark:border-white/10 dark:bg-[#0A1412]">
              <p className="text-[11px] text-[#5B6B65] dark:text-[#9EB0AA]">الصيام</p>
              <p
                data-testid="ramadan-fasted-count"
                className="mt-0.5 text-lg font-bold text-[#14533D] tabular-nums dark:text-[#E9CE78]"
              >
                {formatArabicNumber(ramadanStats.daysFasted)} / ٣٠
              </p>
            </div>
            <div className="rounded-2xl border border-[#E5DEC9]/80 bg-[#FAF8F5] p-3 text-center dark:border-white/10 dark:bg-[#0A1412]">
              <p className="text-[11px] text-[#5B6B65] dark:text-[#9EB0AA]">القيام</p>
              <p className="mt-0.5 text-lg font-bold text-[#16221E] tabular-nums dark:text-[#F3EFE6]">
                {formatArabicNumber(ramadanStats.daysTaraweeh)} / ٣٠
              </p>
            </div>
            <div className="rounded-2xl border border-[#E5DEC9]/80 bg-[#FAF8F5] p-3 text-center dark:border-white/10 dark:bg-[#0A1412]">
              <p className="text-[11px] text-[#5B6B65] dark:text-[#9EB0AA]">أجزاء القرآن</p>
              <p className="mt-0.5 text-lg font-bold text-[#16221E] tabular-nums dark:text-[#F3EFE6]">
                {formatArabicNumber(ramadanStats.daysJuz)} / ٣٠
              </p>
            </div>
            <div className="rounded-2xl border border-[#E5DEC9]/80 bg-[#FAF8F5] p-3 text-center dark:border-white/10 dark:bg-[#0A1412]">
              <p className="text-[11px] text-[#5B6B65] dark:text-[#9EB0AA]">إنجاز الشهر</p>
              <p className="mt-0.5 text-lg font-bold text-[#14533D] tabular-nums dark:text-[#4AD295]">
                {formatArabicNumber(ramadanStats.completionPct)}٪
              </p>
            </div>
          </div>

          {/* 30-Day Grid */}
          <div>
            <p className="text-xs font-semibold text-[#5B6B65] dark:text-[#9EB0AA]">
              اختر يوم رمضان لتسجيل عباداته (الليالي الوترية في العشر الأواخر مميّزة بالذهبي)
            </p>
            <div className="mt-2 grid grid-cols-6 gap-1.5 sm:grid-cols-10">
              {Array.from({ length: 30 }, (_, idx) => idx + 1).map((day) => {
                const entry = planner.ramadanDays[day];
                const doneCount = entry
                  ? Object.values(entry).filter(Boolean).length
                  : 0;
                const isSelected = selectedRamadanDay === day;
                const isOddLastTen = day >= 21 && day % 2 === 1;

                let style =
                  'border-[#E5DEC9] bg-[#FAF8F5] text-[#16221E] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#DCE4E0]';
                if (doneCount === 5) {
                  style = 'border-[#2E9E6B] bg-[#2E9E6B] text-white';
                } else if (doneCount > 0) {
                  style =
                    'border-[#D4AF37]/60 bg-[#D4AF37]/20 text-[#14533D] dark:text-[#E9CE78]';
                } else if (isOddLastTen) {
                  style =
                    'border-[#D4AF37]/50 bg-[#FAF8F5] text-[#14533D] dark:bg-[#0F1E1A] dark:text-[#E9CE78]';
                }

                return (
                  <button
                    key={day}
                    type="button"
                    data-testid={`ramadan-day-${day}`}
                    onClick={() => setSelectedRamadanDay(day)}
                    className={`flex min-h-[40px] flex-col items-center justify-center rounded-xl border text-xs font-bold tabular-nums transition-transform active:scale-95 ${style} ${
                      isSelected
                        ? 'ring-2 ring-[#14533D] ring-offset-1 dark:ring-[#E9CE78] dark:ring-offset-[#111F1C]'
                        : ''
                    }`}
                  >
                    <span>{formatArabicNumber(day)}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Day Checklist */}
          <div className="rounded-2xl border border-[#D4AF37]/30 bg-[#FAF8F5] p-4 dark:bg-[#0A1412]/80">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-[#16221E] dark:text-[#F3EFE6]">
                برنامج يوم {formatArabicNumber(selectedRamadanDay)} رمضان
                {selectedRamadanDay >= 21 && selectedRamadanDay % 2 === 1
                  ? ' — ليلة وترية يُتحرى فيها ليلة القدر'
                  : ''}
              </h3>
              <span className="text-xs font-bold text-[#14533D] tabular-nums dark:text-[#E9CE78]">
                {formatArabicNumber(
                  RAMADAN_CHECK_ITEMS.filter((it) => Boolean(activeDayEntry[it.key]))
                    .length
                )}{' '}
                / ٥
              </span>
            </div>

            <div className="mt-3 space-y-2">
              {RAMADAN_CHECK_ITEMS.map((item) => {
                const checked = Boolean(activeDayEntry[item.key]);
                return (
                  <button
                    key={item.key}
                    type="button"
                    data-testid={`ramadan-check-${item.key}`}
                    aria-pressed={checked}
                    onClick={() => handleToggleRamadanField(item.key)}
                    className={`flex min-h-[44px] w-full items-center justify-between gap-2 rounded-xl border px-3.5 py-2 text-right text-xs font-semibold transition-colors ${
                      checked
                        ? 'border-[#2E9E6B]/45 bg-[#2E9E6B]/14 text-[#14533D] dark:text-[#4AD295]'
                        : 'border-[#E5DEC9] bg-white text-[#16221E] dark:border-white/10 dark:bg-[#111F1C] dark:text-[#F3EFE6]'
                    }`}
                  >
                    <span>{item.label}</span>
                    {checked && <Check className="h-4 w-4 shrink-0" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>

            {selectedRamadanDay >= 21 && (
              <p className="mt-3 rounded-xl border border-[#D4AF37]/30 bg-white px-3.5 py-2.5 text-xs leading-relaxed text-[#14533D] dark:bg-[#111F1C] dark:text-[#E9CE78]">
                <Sparkles className="ml-1 inline h-3.5 w-3.5" aria-hidden="true" />
                دعاء العشر الأواخر: «اللهم إنك عفوٌّ تحب العفو فاعفُ عني»
              </p>
            )}
          </div>
        </div>
      ) : (
        <div className="animate-panel-enter space-y-3">
          <div className="flex items-center justify-between text-xs font-semibold text-[#5B6B65] tabular-nums dark:text-[#9EB0AA]">
            <span>أعظم أيام الدنيا عند الله — أكثر من الصيام والتكبير والصدقة</span>
            <span className="font-bold text-[#14533D] dark:text-[#E9CE78]">
              {formatArabicNumber(dhulHijjahDoneCount)} / ١٠
            </span>
          </div>

          <div className="space-y-2">
            {Array.from({ length: 10 }, (_, idx) => idx + 1).map((day) => {
              const done = Boolean(planner.dhulHijjahDays[day]);
              const isArafah = day === 9;
              return (
                <button
                  key={day}
                  type="button"
                  data-testid={`dhul-hijjah-day-${day}`}
                  aria-pressed={done}
                  onClick={() => handleToggleDhulHijjahDay(day)}
                  className={`flex min-h-[52px] w-full items-center justify-between gap-3 rounded-2xl border px-3.5 py-2.5 text-right transition-colors ${
                    done
                      ? 'border-[#2E9E6B]/45 bg-[#2E9E6B]/12'
                      : isArafah
                        ? 'border-[#D4AF37]/60 bg-[#D4AF37]/10'
                        : 'border-[#E5DEC9] bg-[#FAF8F5] dark:border-white/10 dark:bg-[#0A1412]/70'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#16221E] dark:text-[#F3EFE6]">
                      اليوم {formatArabicNumber(day)} من ذي الحجة
                      {isArafah ? ' (يوم عرفة المبارك)' : day === 10 ? ' (عيد الأضحى)' : ''}
                    </p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-[#5B6B65] dark:text-[#9EB0AA]">
                      {DHUL_HIJJAH_DAY_NOTES[day]}
                    </p>
                  </div>
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border ${
                      done
                        ? 'border-[#2E9E6B] bg-[#2E9E6B] text-white'
                        : 'border-[#CFC6B0] bg-white dark:border-white/20 dark:bg-[#111F1C]'
                    }`}
                  >
                    {done && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
};
