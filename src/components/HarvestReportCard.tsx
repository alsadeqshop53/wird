import React, { useMemo, useState } from 'react';
import {
  Award,
  CalendarRange,
  Check,
  Download,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { renderHarvestReportToPng } from '../data/cardsStudioData';
import type { DailyWirdLog } from '../types/wird';
import { computeHarvestReport } from '../utils/companionToolsLogic';
import { formatArabicNumber } from '../utils/wirdLogic';
import { WhatsAppShareButton } from './WhatsAppShareButton';

interface HarvestReportCardProps {
  logsMap: Record<string, DailyWirdLog>;
  todayCairo: string;
  displayName?: string;
}

export const HarvestReportCard: React.FC<HarvestReportCardProps> = ({
  logsMap,
  todayCairo,
  displayName = '',
}) => {
  const [period, setPeriod] = useState<'week' | 'month'>('week');
  const [downloadedPng, setDownloadedPng] = useState(false);

  const report = useMemo(
    () => computeHarvestReport(logsMap, todayCairo, period),
    [logsMap, todayCairo, period]
  );

  const prayerDiff = report.totalPrayers - report.prevPrayers;
  const istighfarDiff = report.totalIstighfar - report.prevIstighfar;

  const shareText = useMemo(() => {
    const label =
      period === 'week' ? 'حصاد الأسبوع (٧ أيام)' : 'حصاد الشهر (٣٠ يوماً)';
    const cleanName = displayName.trim();
    return [
      cleanName ? `🌿 ${label} — ${cleanName}` : `🌿 ${label}`,
      '',
      `• أيام التزام نشطة: ${formatArabicNumber(report.activeDays)} من ${formatArabicNumber(report.daysCount)}`,
      `• صلوات مفروضة مسجلة: ${formatArabicNumber(report.totalPrayers)} فرض`,
      `• السنن والنوافل: ${formatArabicNumber(report.totalSunnah)}`,
      `• التهليل: ${formatArabicNumber(report.totalTahlil)} · الاستغفار: ${formatArabicNumber(report.totalIstighfar)}`,
      `• أيام الصدقة: ${formatArabicNumber(report.sadaqahDays)} · محاسبة النفس: ${formatArabicNumber(report.muhasabahDays)}`,
      report.bestDay
        ? `\n✨ أكثر يوم مبارك: ${report.bestDay.date} (إنجاز ${formatArabicNumber(report.bestDay.percentage)}٪)`
        : '',
      '',
      'اللهم تقبّل منا وثبّتنا على طاعتك — من تطبيق «وِرد»',
    ]
      .filter(Boolean)
      .join('\n');
  }, [displayName, period, report]);

  const handleDownloadHarvestPng = () => {
    const title =
      period === 'week' ? 'حصاد الأسبوع (٧ أيام)' : 'حصاد الشهر (٣٠ يوماً)';
    const ok = renderHarvestReportToPng({
      title,
      displayName,
      stats: [
        {
          label: 'الأيام النشطة / التامة',
          value: `${formatArabicNumber(report.activeDays)} / ${formatArabicNumber(report.completeDays)}`,
        },
        {
          label: 'الصلوات المفروضة',
          value: formatArabicNumber(report.totalPrayers),
        },
        {
          label: 'الاستغفار',
          value: formatArabicNumber(report.totalIstighfar),
        },
        {
          label: 'التهليل والذكر',
          value: formatArabicNumber(report.totalTahlil + report.totalAdhkar),
        },
        {
          label: 'النوافل والسنن',
          value: formatArabicNumber(report.totalSunnah),
        },
        {
          label: 'أيام الصدقة والمحاسبة',
          value: `${formatArabicNumber(report.sadaqahDays)} · ${formatArabicNumber(report.muhasabahDays)}`,
        },
      ],
      bestDayText: report.bestDay
        ? `أكثر يوم مبارك: ${report.bestDay.date} — إنجاز ${formatArabicNumber(report.bestDay.percentage)}٪`
        : 'اللهم بارك لنا في أعمارنا وأعمالنا وثبتنا على طاعتك',
      fileName: `wird-harvest-${period}-${todayCairo}.png`,
    });
    if (ok) {
      setDownloadedPng(true);
      window.setTimeout(() => setDownloadedPng(false), 1800);
    }
  };

  return (
    <section
      aria-labelledby="harvest-report-heading"
      data-testid="harvest-report-card"
      className="sanctuary-card rounded-3xl p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="icon-tile h-10 w-10 shrink-0" aria-hidden="true">
            <CalendarRange className="h-5 w-5" />
          </span>
          <div>
            <h2
              id="harvest-report-heading"
              className="text-lg font-bold text-[#15241F] dark:text-[#F4EFE4]"
            >
              بطاقة حصاد الأسبوع والشهر
            </h2>
            <p className="text-xs text-[#586A63] dark:text-[#98ACA5]">
              مقارنة هادئة لثباتك وطاعتك بين الفترة الحالية والسابقة
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            data-testid="harvest-download-png-btn"
            onClick={handleDownloadHarvestPng}
            className="btn-secondary inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3 text-xs font-bold whitespace-nowrap"
          >
            {downloadedPng ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#2E9E6B]" aria-hidden="true" />
                <span>تم الحفظ ✓</span>
              </>
            ) : (
              <>
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>بطاقة PNG</span>
              </>
            )}
          </button>

          <WhatsAppShareButton
            variant="compact"
            label="مشاركة الحصاد"
            ariaLabel="مشاركة بطاقة الحصاد على واتساب"
            text={shareText}
          />
        </div>
      </div>

      {/* Period Toggle */}
      <div
        role="tablist"
        aria-label="فترة تقرير الحصاد"
        className="segmented-track mt-4 grid grid-cols-2 gap-1"
      >
        <button
          type="button"
          role="tab"
          data-testid="harvest-tab-week"
          aria-selected={period === 'week'}
          onClick={() => setPeriod('week')}
          className={`segmented-tab !min-h-[38px] text-xs font-bold ${
            period === 'week' ? 'segmented-tab-active' : ''
          }`}
        >
          هذا الأسبوع (٧ أيام)
        </button>
        <button
          type="button"
          role="tab"
          data-testid="harvest-tab-month"
          aria-selected={period === 'month'}
          onClick={() => setPeriod('month')}
          className={`segmented-tab !min-h-[38px] text-xs font-bold ${
            period === 'month' ? 'segmented-tab-active' : ''
          }`}
        >
          هذا الشهر (٣٠ يوماً)
        </button>
      </div>

      {/* Key Harvest Numbers */}
      <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#E6DEC8]/75 bg-[#FAF6EC]/80 p-3.5 dark:border-white/8 dark:bg-[#0A1714]/80">
          <p className="text-[11px] font-medium text-[#586A63] dark:text-[#98ACA5]">
            الأيام النشطة / التامة
          </p>
          <p className="mt-1 text-xl font-bold text-[#124E39] tabular-nums dark:text-[#E5C66F]">
            {formatArabicNumber(report.activeDays)} /{' '}
            {formatArabicNumber(report.completeDays)}
          </p>
        </div>

        <div className="rounded-2xl border border-[#E6DEC8]/75 bg-[#FAF6EC]/80 p-3.5 dark:border-white/8 dark:bg-[#0A1714]/80">
          <p className="text-[11px] font-medium text-[#586A63] dark:text-[#98ACA5]">
            الصلوات المفروضة
          </p>
          <div className="mt-1 flex items-baseline justify-between gap-1">
            <p className="text-xl font-bold text-[#15241F] tabular-nums dark:text-[#F4EFE4]">
              {formatArabicNumber(report.totalPrayers)}
            </p>
            {prayerDiff !== 0 && (
              <span
                className={`inline-flex items-center gap-0.5 text-[11px] font-bold tabular-nums ${
                  prayerDiff > 0
                    ? 'text-[#2E9E6B]'
                    : 'text-amber-600 dark:text-amber-400'
                }`}
              >
                {prayerDiff > 0 ? (
                  <TrendingUp className="h-3 w-3" aria-hidden="true" />
                ) : (
                  <TrendingDown className="h-3 w-3" aria-hidden="true" />
                )}
                {prayerDiff > 0 ? '+' : ''}
                {formatArabicNumber(prayerDiff)}
              </span>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-[#E6DEC8]/75 bg-[#FAF6EC]/80 p-3.5 dark:border-white/8 dark:bg-[#0A1714]/80">
          <p className="text-[11px] font-medium text-[#586A63] dark:text-[#98ACA5]">
            الاستغفار
          </p>
          <div className="mt-1 flex items-baseline justify-between gap-1">
            <p className="text-xl font-bold text-[#124E39] tabular-nums dark:text-[#E5C66F]">
              {formatArabicNumber(report.totalIstighfar)}
            </p>
            {istighfarDiff !== 0 && (
              <span
                className={`inline-flex items-center gap-0.5 text-[11px] font-bold tabular-nums ${
                  istighfarDiff > 0
                    ? 'text-[#2E9E6B]'
                    : 'text-amber-600 dark:text-amber-400'
                }`}
              >
                {istighfarDiff > 0 ? '+' : ''}
                {formatArabicNumber(istighfarDiff)}
              </span>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-[#E6DEC8]/75 bg-[#FAF6EC]/80 p-3.5 dark:border-white/8 dark:bg-[#0A1714]/80">
          <p className="text-[11px] font-medium text-[#586A63] dark:text-[#98ACA5]">
            التهليل والذكر
          </p>
          <p className="mt-1 text-xl font-bold text-[#15241F] tabular-nums dark:text-[#F4EFE4]">
            {formatArabicNumber(report.totalTahlil + report.totalAdhkar)}
          </p>
        </div>

        <div className="rounded-2xl border border-[#E6DEC8]/75 bg-[#FAF6EC]/80 p-3.5 dark:border-white/8 dark:bg-[#0A1714]/80">
          <p className="text-[11px] font-medium text-[#586A63] dark:text-[#98ACA5]">
            النوافل والسنن
          </p>
          <p className="mt-1 text-xl font-bold text-[#15241F] tabular-nums dark:text-[#F4EFE4]">
            {formatArabicNumber(report.totalSunnah)}
          </p>
        </div>

        <div className="rounded-2xl border border-[#E6DEC8]/75 bg-[#FAF6EC]/80 p-3.5 dark:border-white/8 dark:bg-[#0A1714]/80">
          <p className="text-[11px] font-medium text-[#586A63] dark:text-[#98ACA5]">
            أيام الصدقة والمحاسبة
          </p>
          <p className="mt-1 text-xl font-bold text-[#124E39] tabular-nums dark:text-[#4AD295]">
            {formatArabicNumber(report.sadaqahDays)} ·{' '}
            {formatArabicNumber(report.muhasabahDays)}
          </p>
        </div>
      </div>

      {/* Best Day Highlight */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#D4AF37]/30 bg-[#FAF8F5] px-4 py-3 text-xs dark:bg-[#0A1412]/80">
        {report.bestDay ? (
          <>
            <span className="inline-flex items-center gap-1.5 font-bold text-[#14533D] dark:text-[#E9CE78]">
              <Award className="h-4 w-4" aria-hidden="true" />
              <span>أكثر يوم مبارك في هذه الفترة: {report.bestDay.date}</span>
            </span>
            <span className="text-[#5B6B65] tabular-nums dark:text-[#9EB0AA]">
              إنجاز {formatArabicNumber(report.bestDay.percentage)}٪ ·{' '}
              {formatArabicNumber(report.bestDay.prayers)} فروض ·{' '}
              {formatArabicNumber(report.bestDay.istighfar)} استغفار
            </span>
          </>
        ) : (
          <span className="text-[#5B6B65] dark:text-[#9EB0AA]">
            ابدأ تسجيل وِردك وصلواتك اليوم ليظهر هنا حصادك وأكثر أيامك بركة
            بإذن الله.
          </span>
        )}
      </div>
    </section>
  );
};
