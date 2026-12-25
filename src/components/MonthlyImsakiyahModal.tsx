import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { CalendarDays, Check, Copy, MoonStar, X } from 'lucide-react';
import type { PrayerLocationConfig } from '../types/wird';
import {
  formatWeeklyImsakiyahForShare,
  generateMonthlyImsakiyah,
} from '../utils/monthlyImsakiyahLogic';

interface MonthlyImsakiyahModalProps {
  isOpen: boolean;
  onClose: () => void;
  location: PrayerLocationConfig;
  offsetMinutes?: number;
}

type ImsakiyahFilter = 'all30' | 'week7' | 'special';

export const MonthlyImsakiyahModal: React.FC<MonthlyImsakiyahModalProps> = ({
  isOpen,
  onClose,
  location,
  offsetMinutes = 0,
}) => {
  const [filter, setFilter] = useState<ImsakiyahFilter>('all30');
  const [copied, setCopied] = useState(false);

  const todayKey = new Date().toISOString().slice(0, 10);
  const allRows = useMemo(
    () => generateMonthlyImsakiyah(location, new Date(), 30, offsetMinutes),
    [location, offsetMinutes, todayKey]
  );

  const visibleRows = useMemo(() => {
    if (filter === 'week7') return allRows.slice(0, 7);
    if (filter === 'special') {
      return allRows.filter((r) => r.isToday || r.isFriday || r.isWhiteDay);
    }
    return allRows;
  }, [allRows, filter]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || typeof document === 'undefined') return null;

  const shortCity = location.nameAr.split('،')[0] || location.nameAr;

  const handleCopyWeek = async () => {
    try {
      await navigator.clipboard.writeText(
        formatWeeklyImsakiyahForShare(allRows, shortCity)
      );
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore restricted clipboard environments
    }
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="monthly-imsakiyah-title"
      data-testid="monthly-imsakiyah-modal"
      className="fixed inset-0 z-[120] flex items-end justify-center bg-[#06110E]/75 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl border border-[#E6DEC8] bg-[#FFFDF9] shadow-2xl sm:rounded-3xl dark:border-white/10 dark:bg-[#0D1A17]"
      >
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#E6DEC8]/80 px-4 py-3.5 sm:px-5 dark:border-white/10">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#14533D]/10 text-[#14533D] dark:bg-[#D4AF37]/15 dark:text-[#E9CE78]">
              <CalendarDays className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h3
                id="monthly-imsakiyah-title"
                className="text-sm font-bold text-[#15241F] sm:text-base dark:text-[#F4EFE4]"
              >
                إمساكية ومواقيت ٣٠ يوماً — {shortCity}
              </h3>
              <p className="text-[11px] text-[#586A63] dark:text-[#98ACA5]">
                محسوبة فلكياً بدقة بدون إنترنت · الإمساك قبل الفجر بـ ١٠ دقائق
              </p>
            </div>
          </div>

          <button
            type="button"
            data-testid="close-monthly-imsakiyah-btn"
            aria-label="إغلاق إمساكية ٣٠ يوماً"
            onClick={onClose}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#E6DEC8] bg-[#FAF8F5] text-[#586A63] hover:text-[#15241F] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#98ACA5] dark:hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Filter & Copy Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6DEC8]/60 bg-[#FAF8F5] px-4 py-2.5 sm:px-5 dark:border-white/10 dark:bg-[#0A1412]">
          <div className="flex items-center gap-1">
            {(
              [
                { key: 'all30', label: '٣٠ يوماً' },
                { key: 'week7', label: 'هذا الأسبوع' },
                { key: 'special', label: 'الأيام البيض والجمعة' },
              ] as const
            ).map((opt) => {
              const active = filter === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setFilter(opt.key)}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                    active
                      ? 'bg-[#14533D] text-white dark:bg-[#D4AF37] dark:text-[#0A1412]'
                      : 'text-[#586A63] hover:bg-[#EFEAE0] dark:text-[#98ACA5] dark:hover:bg-white/10'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => {
              void handleCopyWeek();
            }}
            className="btn-secondary inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-[11px] font-semibold"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#2E9E6B]" aria-hidden="true" />
                <span>تم نسخ الأسبوع</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>نسخ مواقيت الأسبوع</span>
              </>
            )}
          </button>
        </div>

        {/* Scrollable Clean Tabular Schedule */}
        <div className="flex-1 overflow-auto px-2 py-2 sm:px-4">
          <table className="w-full border-collapse text-right text-[11px] tabular-nums sm:text-xs">
            <thead className="sticky top-0 z-10 bg-[#FFFDF9] text-[#586A63] dark:bg-[#0D1A17] dark:text-[#98ACA5]">
              <tr className="border-b border-[#E6DEC8] dark:border-white/10">
                <th className="py-2 pr-2 font-bold">اليوم والتاريخ</th>
                <th className="px-1.5 py-2 font-bold text-[#9A7214] dark:text-[#E9CE78]">
                  الإمساك
                </th>
                <th className="px-1.5 py-2 font-bold">الفجر</th>
                <th className="px-1.5 py-2 font-bold">الظهر</th>
                <th className="px-1.5 py-2 font-bold">العصر</th>
                <th className="px-1.5 py-2 font-bold text-[#14533D] dark:text-[#4AD295]">
                  المغرب
                </th>
                <th className="py-2 pl-2 font-bold">العشاء</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6DEC8]/60 dark:divide-white/8">
              {visibleRows.map((row) => (
                <tr
                  key={row.isoDate}
                  className={
                    row.isToday
                      ? 'bg-[#14533D]/10 font-bold text-[#14533D] dark:bg-[#D4AF37]/15 dark:text-[#F4EFE4]'
                      : row.isWhiteDay
                        ? 'bg-[#D4AF37]/8 text-[#15241F] dark:bg-[#D4AF37]/8 dark:text-[#F4EFE4]'
                        : 'text-[#15241F] dark:text-[#E6EFEA]'
                  }
                >
                  <td className="py-2 pr-2 align-middle">
                    <div className="flex items-center gap-1 whitespace-nowrap">
                      <span>{row.weekdayAr}</span>
                      {row.isToday && (
                        <span className="text-[10px] font-bold text-[#14533D] dark:text-[#E9CE78]">
                          · اليوم
                        </span>
                      )}
                      {row.isWhiteDay && !row.isToday && (
                        <MoonStar
                          className="h-3 w-3 text-[#B6881E] dark:text-[#E9CE78]"
                          aria-label="من الأيام البيض"
                        />
                      )}
                    </div>
                    <div className="text-[10px] font-medium text-[#586A63] whitespace-nowrap dark:text-[#98ACA5]">
                      {row.hijriLabel} · {row.gregorianLabel}
                    </div>
                  </td>
                  <td className="px-1.5 py-2 font-semibold text-[#9A7214] whitespace-nowrap dark:text-[#E9CE78]">
                    {row.imsak12Ar}
                  </td>
                  <td className="px-1.5 py-2 whitespace-nowrap">{row.fajr12Ar}</td>
                  <td className="px-1.5 py-2 whitespace-nowrap">{row.dhuhr12Ar}</td>
                  <td className="px-1.5 py-2 whitespace-nowrap">{row.asr12Ar}</td>
                  <td className="px-1.5 py-2 font-semibold text-[#14533D] whitespace-nowrap dark:text-[#4AD295]">
                    {row.maghrib12Ar}
                  </td>
                  <td className="py-2 pl-2 whitespace-nowrap">{row.isha12Ar}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Footer Legend */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E6DEC8]/80 bg-[#FAF8F5] px-4 py-2 text-[11px] text-[#586A63] sm:px-5 dark:border-white/10 dark:bg-[#0A1412] dark:text-[#98ACA5]">
          <span className="inline-flex items-center gap-1.5">
            <MoonStar
              className="h-3.5 w-3.5 text-[#B6881E] dark:text-[#E9CE78]"
              aria-hidden="true"
            />
            الأيام المظللة بالذهبي هي الأيام البيض (١٣، ١٤، ١٥ هـ) المستحب صيامها.
          </span>
          <span className="font-semibold text-[#14533D] dark:text-[#E9CE78]">
            المغرب = وقت الإفطار
          </span>
        </div>
      </div>
    </div>,
    document.body
  );
};
