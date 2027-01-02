import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, Minus, Plus, Type, X } from 'lucide-react';
import type { ReadingFontFamily, UiFontScale } from '../types/wird';
import {
  clampQuranFontSize,
  READING_FONT_OPTIONS,
  resolveReadingFontOption,
} from '../utils/readingTypographyLogic';
import { formatArabicNumber } from '../utils/wirdLogic';

interface ReadingTypographyPopoverProps {
  readingFont: ReadingFontFamily;
  quranFontSize: number;
  uiFontScale: UiFontScale;
  onChangeReadingFont: (font: ReadingFontFamily) => void;
  onChangeQuranFontSize: (size: number) => void;
  onChangeUiFontScale: (scale: UiFontScale) => void;
  variant?: 'desktop' | 'mobile';
  /** كل تغيّر في هذه القيمة (زيادة) يفتح النافذة برمجيًا — لروابط التنقّل العميقة */
  requestOpenSignal?: number;
}

export const ReadingTypographyPopover: React.FC<ReadingTypographyPopoverProps> = ({
  readingFont,
  quranFontSize,
  uiFontScale,
  onChangeReadingFont,
  onChangeQuranFontSize,
  onChangeUiFontScale,
  variant = 'desktop',
  requestOpenSignal = 0,
}) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mobilePanelRef = useRef<HTMLDivElement | null>(null);
  const activeOption = resolveReadingFontOption(readingFont);

  // فتح برمجي من هدف تنقّل عميق (مثل صفحة تفصيل «نافذة الخط»)
  useEffect(() => {
    if (requestOpenSignal > 0) setOpen(true);
  }, [requestOpenSignal]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const handlePointer = (e: MouseEvent) => {
      const target = e.target as Node;
      const insideTrigger = containerRef.current?.contains(target) ?? false;
      const insideMobilePanel = mobilePanelRef.current?.contains(target) ?? false;
      if (!insideTrigger && !insideMobilePanel) {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', handleKey);
    document.addEventListener('mousedown', handlePointer);
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.removeEventListener('mousedown', handlePointer);
    };
  }, [open]);

  // On mobile the panel is portaled to <body>; lock page scroll while open.
  useEffect(() => {
    if (!open || variant !== 'mobile') return;
    const prevHtml = document.documentElement.style.overflow;
    const prevBody = document.body.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = prevHtml;
      document.body.style.overflow = prevBody;
    };
  }, [open, variant]);

  const isMobile = variant === 'mobile';

  const panelBody = (
    <>
      <div className="flex items-center justify-between gap-2 border-b border-[#E8E0CB] pb-3 dark:border-white/10">
        <div>
          <h2 className="text-sm font-bold text-[#15241F] dark:text-[#F4EFE4]">
            خط القراءة والمظهر
          </h2>
          <p className="mt-0.5 text-[11px] text-[#586A63] dark:text-[#98ACA5]">
            يتبدّل فورًا في المصحف والأذكار والأدعية وزاد العلم
          </p>
        </div>
        <button
          type="button"
          aria-label="إغلاق نافذة الخطوط"
          onClick={() => setOpen(false)}
          className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-xl text-[#586A63] hover:bg-black/5 dark:text-[#98ACA5] dark:hover:bg-white/10"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Live Specimen Preview */}
      <div className="mt-3 rounded-2xl border border-[#E5DEC9] bg-[#FAF6EC] px-4 py-3 text-center dark:border-[#E5C66F]/18 dark:bg-[#0A1815]">
        <p
          style={{
            fontFamily: activeOption.cssStack,
            fontSize: `${Math.min(28, Math.max(20, quranFontSize))}px`,
            lineHeight: 1.9,
          }}
          className="text-[#124E39] dark:text-[#E9CE78]"
        >
          {activeOption.sampleAyah}
        </p>
        <p
          style={{
            fontFamily: activeOption.cssStack,
          }}
          className="mt-1 text-sm text-[#42554E] dark:text-[#B4C5BF]"
        >
          {activeOption.sampleDhikr}
        </p>
      </div>

      {/* 4 Curated Arabic Reading Fonts */}
      <div className="mt-3 grid grid-cols-2 gap-2">
        {READING_FONT_OPTIONS.map((opt) => {
          const selected = opt.id === activeOption.id;
          return (
            <button
              key={opt.id}
              type="button"
              data-testid={`reading-font-option-${opt.id}`}
              aria-pressed={selected}
              onClick={() => onChangeReadingFont(opt.id)}
              className={`flex min-h-[76px] flex-col justify-between rounded-2xl border p-3 text-right transition-all ${
                selected
                  ? 'border-[#124E39] bg-[#124E39]/8 ring-1 ring-[#124E39]/25 dark:border-[#E5C66F] dark:bg-[#E5C66F]/12 dark:ring-[#E5C66F]/30'
                  : 'border-[#E6DEC8] bg-white hover:border-[#124E39]/35 dark:border-white/10 dark:bg-[#0D1C19] dark:hover:border-[#E5C66F]/35'
              }`}
            >
              <div className="flex items-start justify-between gap-1.5">
                <span
                  style={{ fontFamily: opt.cssStack }}
                  className="text-base font-bold text-[#15241F] dark:text-[#F4EFE4]"
                >
                  {opt.nameAr}
                </span>
                {selected && (
                  <Check
                    className="h-4 w-4 shrink-0 text-[#124E39] dark:text-[#E5C66F]"
                    aria-hidden="true"
                  />
                )}
              </div>
              <span className="mt-1 text-[11px] font-medium text-[#586A63] dark:text-[#98ACA5]">
                {opt.styleTagAr}
              </span>
            </button>
          );
        })}
      </div>

      {/* Reading Font Size + UI Scale Row */}
      <div className="mt-3 grid grid-cols-1 gap-2.5 border-t border-[#E8E0CB] pt-3 sm:grid-cols-[1.15fr_0.85fr] dark:border-white/10">
        <div className="flex items-center justify-between gap-2 rounded-2xl border border-[#E6DEC8] bg-white px-3 py-2 dark:border-white/10 dark:bg-[#0D1C19]">
          <span className="text-[11px] font-bold whitespace-nowrap text-[#4F625B] dark:text-[#98ACA5]">
            حجم الآيات
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label="تصغير خط القراءة"
              onClick={() =>
                onChangeQuranFontSize(
                  clampQuranFontSize(quranFontSize - 2)
                )
              }
              className="btn-secondary flex h-8 w-8 items-center justify-center rounded-lg"
            >
              <Minus className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <span className="tabular-nums min-w-[2.2rem] text-center text-xs font-bold text-[#15241F] dark:text-[#F4EFE4]">
              {formatArabicNumber(quranFontSize)}
            </span>
            <button
              type="button"
              aria-label="تكبير خط القراءة"
              onClick={() =>
                onChangeQuranFontSize(
                  clampQuranFontSize(quranFontSize + 2)
                )
              }
              className="btn-secondary flex h-8 w-8 items-center justify-center rounded-lg"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between gap-1 rounded-2xl border border-[#E6DEC8] bg-white p-1 dark:border-white/10 dark:bg-[#0D1C19]">
          {(
            [
              { id: 'normal', label: 'عادي' },
              { id: 'comfortable', label: 'مريح' },
              { id: 'large', label: 'كبير' },
            ] as const
          ).map((item) => {
            const active = uiFontScale === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => onChangeUiFontScale(item.id)}
                className={`min-h-[34px] flex-1 rounded-xl px-2 text-[11px] font-bold whitespace-nowrap ${
                  active
                    ? 'bg-[#14533D] text-white dark:bg-[#E5C66F] dark:text-[#081512]'
                    : 'text-[#586A63] hover:bg-black/5 dark:text-[#98ACA5] dark:hover:bg-white/5'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        data-testid={
          isMobile ? 'mobile-typography-btn' : 'desktop-typography-btn'
        }
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={`تغيير خط القراءة — الخط الحالي: ${activeOption.nameAr}`}
        title={`تغيير خط القراءة (${activeOption.nameAr})`}
        onClick={() => setOpen((prev) => !prev)}
        className={
          isMobile
            ? 'relative inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#124E39] transition hover:bg-[#124E39]/10 active:scale-90 after:absolute after:-inset-1 after:content-[""] dark:text-[#E5C66F] dark:hover:bg-[#E5C66F]/15'
            : 'inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#124E39] transition hover:bg-[#124E39]/10 active:scale-90 dark:text-[#E5C66F] dark:hover:bg-[#E5C66F]/15'
        }
      >
        <Type
          className={isMobile ? 'h-4 w-4' : 'h-4 w-4'}
          aria-hidden="true"
        />
      </button>

      {open && isMobile && createPortal(
        <>
          {/* Soft backdrop that swallows outside taps */}
          <div
            aria-hidden="true"
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-[105] bg-black/45 backdrop-blur-[2px]"
          />
          <div
            ref={mobilePanelRef}
            role="dialog"
            aria-label="تخصيص خط القراءة والحجم"
            data-testid="typography-popover-dialog"
            onClick={(e) => e.stopPropagation()}
            className="app-modal-sheet animate-panel-enter fixed inset-x-3 top-[68px] z-[110] mx-auto max-w-md overflow-y-auto rounded-3xl border border-[#DFD5BC] bg-[#FFFDF8] p-4 shadow-2xl dark:border-[#E5C66F]/28 dark:bg-[#0D1C19]"
          >
            {panelBody}
          </div>
        </>,
        document.body
      )}

      {open && !isMobile && (
        <div
          role="dialog"
          aria-label="تخصيص خط القراءة والحجم"
          data-testid="typography-popover-dialog"
          className="animate-panel-enter absolute inset-x-auto top-full left-0 z-50 mt-2.5 w-[444px] rounded-3xl border border-[#DFD5BC] bg-[#FFFDF8] p-4 shadow-2xl dark:border-[#E5C66F]/28 dark:bg-[#0D1C19]"
        >
          {panelBody}
        </div>
      )}
    </div>
  );
};
