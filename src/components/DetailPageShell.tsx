import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  BookOpen,
  Calculator,
  CalendarCheck,
  Check,
  ChevronLeft,
  CircleDot,
  Compass,
  Download,
  Ear,
  EyeOff,
  Hand,
  HandHeart,
  HeartPulse,
  Image as ImageIcon,
  Moon,
  MoonStar,
  Pill,
  Radio,
  Repeat,
  Settings,
  ShieldCheck,
  Share2,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Sunrise,
  Sunset,
  Timer,
  Type,
  Upload,
  X,
} from 'lucide-react';
import {
  ALL_DETAIL_CONTENT,
  TOTAL_DETAIL_PAGES,
  findDetailContentById,
  findDetailContext,
  type DetailContentNode,
  type DetailIconId,
} from '../data/detailPageContent';
import type { SidebarTarget } from '../data/sidebarRegistry';
import {
  DETAIL_PROGRESS_KEY,
  countTodayCompletions,
  isDetailDoneToday,
  parseDetailProgress,
  toggleDetailDoneToday,
  type DetailProgressState,
} from '../utils/detailPageState';
import { ReadingProgressBar } from './ReadingProgressBar';

const DETAIL_ICON_MAP: Record<
  DetailIconId,
  React.FC<{ className?: string }>
> = {
  hand: Hand,
  'hand-heart': HandHeart,
  ear: Ear,
  'calendar-check': CalendarCheck,
  'circle-dot': CircleDot,
  type: Type,
  'shield-check': ShieldCheck,
  repeat: Repeat,
  radio: Radio,
  timer: Timer,
  sliders: SlidersHorizontal,
  moon: Moon,
  sunrise: Sunrise,
  sunset: Sunset,
  'moon-star': MoonStar,
  share: Share2,
  'book-open': BookOpen,
  download: Download,
  upload: Upload,
  sun: Sun,
  'eye-off': EyeOff,
  'heart-pulse': HeartPulse,
  pill: Pill,
  sparkles: Sparkles,
  compass: Compass,
  calculator: Calculator,
  image: ImageIcon,
  settings: Settings,
};

const VALID_DETAIL_IDS = ALL_DETAIL_CONTENT.map((detail) => detail.id);

function loadDetailProgress(): DetailProgressState {
  try {
    const raw = window.localStorage.getItem(DETAIL_PROGRESS_KEY);
    return parseDetailProgress(raw ? JSON.parse(raw) : null, VALID_DETAIL_IDS);
  } catch {
    return { completions: {} };
  }
}

interface DetailPageShellProps {
  detailId: string | null;
  onClose: () => void;
  onAction: (target: SidebarTarget) => void;
  onNavigateRelated: (detailId: string) => void;
}

const PAGE_CONTAINER_VARIANTS = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.045, delayChildren: 0.08 } },
};

const PAGE_ITEM_VARIANTS = {
  hidden: { opacity: 0, y: 14 },
  visible: { opacity: 1, y: 0 },
};

export const DetailPageShell: React.FC<DetailPageShellProps> = ({
  detailId,
  onClose,
  onAction,
  onNavigateRelated,
}) => {
  const [progress, setProgress] = useState<DetailProgressState>(
    loadDetailProgress
  );
  const reducedMotion = useReducedMotion();

  const content = detailId ? findDetailContentById(detailId) : null;
  const context = detailId ? findDetailContext(detailId) : null;

  useEffect(() => {
    try {
      window.localStorage.setItem(
        DETAIL_PROGRESS_KEY,
        JSON.stringify(progress)
      );
    } catch {
      // بلا تخزين تعمل الصفحة بلا حفظ الإنجاز
    }
  }, [progress]);

  useEffect(() => {
    if (!content) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [content, onClose]);

  useEffect(() => {
    if (!content) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [content]);

  const handleToggleDone = useCallback(() => {
    if (!content) return;
    setProgress((prev) =>
      toggleDetailDoneToday(prev, content.id, VALID_DETAIL_IDS)
    );
  }, [content]);

  const doneToday = content ? isDetailDoneToday(progress, content.id) : false;
  const todayCount = countTodayCompletions(progress, VALID_DETAIL_IDS);
  const DetailIcon = content ? DETAIL_ICON_MAP[content.iconId] : null;
  const relatedEntries: DetailContentNode[] = content
    ? content.relatedDetailIds
        .map((id) => findDetailContentById(id))
        .filter((entry): entry is DetailContentNode => entry !== null)
    : [];

  const spring = reducedMotion
    ? { duration: 0 }
    : { type: 'spring' as const, stiffness: 320, damping: 34 };

  return (
    <AnimatePresence mode="wait">
      {content && context && DetailIcon && (
        <>
          {/* شريط تقدم القراءة الرفيع أعلى صفحة التفصيل */}
          <ReadingProgressBar />
          <motion.div
            key={`detail-backdrop-${content.id}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            aria-hidden="true"
            className="fixed inset-0 z-[62] bg-black/45 backdrop-blur-sm"
          />
          <motion.section
            key={`detail-panel-${content.id}`}
            data-testid="detail-page"
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, x: '14%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, x: '14%' }}
            transition={spring}
            role="dialog"
            aria-modal="true"
            aria-label={`صفحة ${context.detail.titleAr}`}
            className="sanctuary-bg fixed inset-0 z-[64] overflow-y-auto"
          >
            <motion.div
              variants={PAGE_CONTAINER_VARIANTS}
              initial="hidden"
              animate="visible"
              className="mx-auto flex min-h-full max-w-[720px] flex-col px-4 pb-10 pt-[max(1rem,env(safe-area-inset-top))] sm:px-6"
            >
              {/* الرأس: مسار الفصل وصفحة الأصل + إغلاق */}
              <motion.div
                variants={PAGE_ITEM_VARIANTS}
                className="flex items-center justify-between gap-2"
              >
                <p className="flex min-w-0 items-center gap-1 text-[11px] font-semibold text-[#586A63] dark:text-[#98ACA5]">
                  <span className="truncate">{context.chapter.titleAr}</span>
                  <ChevronLeft
                    className="h-3 w-3 shrink-0"
                    aria-hidden="true"
                  />
                  <span className="truncate">{context.page.titleAr}</span>
                  <ChevronLeft
                    className="h-3 w-3 shrink-0"
                    aria-hidden="true"
                  />
                  <span className="truncate text-[#124E39] dark:text-[#E9CE78]">
                    {context.detail.titleAr}
                  </span>
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="إغلاق الصفحة"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[#586A63] transition hover:bg-black/5 dark:text-[#98ACA5] dark:hover:bg-white/10"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </motion.div>

              {/* البطل */}
              <motion.div
                variants={PAGE_ITEM_VARIANTS}
                className="mt-6 flex items-start gap-3.5"
              >
                <span className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#124E39]/12 text-[#124E39] dark:bg-[#D4AF37]/15 dark:text-[#E9CE78]">
                  <DetailIcon className="h-7 w-7" aria-hidden="true" />
                </span>
                <div className="min-w-0 pt-1">
                  <h1 className="text-[22px] font-bold leading-snug text-[#15241F] dark:text-[#F4EFE4]">
                    {context.detail.titleAr}
                  </h1>
                  <p className="mt-1 text-[13px] leading-relaxed text-[#586A63] dark:text-[#98ACA5]">
                    {context.detail.subtitleAr}
                  </p>
                </div>
              </motion.div>

              {/* النص الغني */}
              <motion.p
                variants={PAGE_ITEM_VARIANTS}
                className="mt-5 rounded-2xl border border-[#E6DEC8]/80 bg-[#FFFDF9]/70 p-4 text-[14px] leading-[2] text-[#2A3B34] dark:border-white/10 dark:bg-[#0D1C19]/60 dark:text-[#DCD3C0]"
              >
                {content.bodyAr}
              </motion.p>

              {/* نصائح عملية */}
              <motion.div
                variants={PAGE_ITEM_VARIANTS}
                className="mt-4 rounded-2xl border border-[#D4AF37]/30 bg-[#D4AF37]/8 p-4"
              >
                <p className="text-[12px] font-bold text-[#9A7418] dark:text-[#E9CE78]">
                  نصائح تُعينك
                </p>
                <ul className="mt-2 space-y-1.5">
                  {content.tipsAr.map((tip) => (
                    <li
                      key={tip}
                      className="flex items-start gap-2 text-[12.5px] leading-relaxed text-[#2A3B34] dark:text-[#DCD3C0]"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#9A7418]/70 dark:bg-[#D4AF37]/70"
                      />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>

              {/* الالتزام اليومي */}
              <motion.div
                variants={PAGE_ITEM_VARIANTS}
                className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-[#E6DEC8]/80 bg-[#FFFDF9]/70 p-3 dark:border-white/10 dark:bg-[#0D1C19]/60"
              >
                <button
                  type="button"
                  data-testid={`detail-done-${content.id}`}
                  onClick={handleToggleDone}
                  aria-pressed={doneToday}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-[13px] font-bold transition active:scale-95 ${
                    doneToday
                      ? 'bg-[#124E39] text-white dark:bg-[#D4AF37] dark:text-[#15241F]'
                      : 'border border-[#124E39]/30 text-[#124E39] hover:bg-[#124E39]/10 dark:border-[#E5C66F]/40 dark:text-[#E9CE78] dark:hover:bg-[#E5C66F]/10'
                  }`}
                >
                  <Check className="h-4 w-4" aria-hidden="true" />
                  {doneToday ? 'أنجزته اليوم — أحسنت' : 'أنجزته اليوم'}
                </button>
                <span
                  data-testid="detail-today-count"
                  className="shrink-0 rounded-full bg-[#124E39]/10 px-2.5 py-1 text-[10.5px] font-bold text-[#124E39] dark:bg-[#E5C66F]/12 dark:text-[#E9CE78]"
                >
                  {todayCount} من {TOTAL_DETAIL_PAGES} اليوم
                </span>
              </motion.div>

              {/* الإجراء الحي */}
              <motion.button
                variants={PAGE_ITEM_VARIANTS}
                type="button"
                data-testid={`detail-action-${content.id}`}
                onClick={() => onAction(content.actionTarget)}
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-l from-[#124E39] to-[#14533D] px-5 py-3.5 text-[15px] font-bold text-white shadow-lg transition active:scale-[0.98] dark:from-[#B8912A] dark:to-[#9A7418] dark:text-[#15241F]"
              >
                {content.actionLabelAr}
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </motion.button>

              {/* الصفحات المرتبطة */}
              {relatedEntries.length > 0 && (
                <motion.div variants={PAGE_ITEM_VARIANTS} className="mt-7">
                  <p className="text-[12.5px] font-bold text-[#586A63] dark:text-[#98ACA5]">
                    صفحات تخدمك بعد هذه
                  </p>
                  <div className="mt-2 grid gap-2 sm:grid-cols-2">
                    {relatedEntries.map((related) => {
                      const RelatedIcon =
                        DETAIL_ICON_MAP[related.iconId];
                      return (
                        <button
                          key={related.id}
                          type="button"
                          data-testid={`detail-related-${related.id}`}
                          onClick={() => onNavigateRelated(related.id)}
                          className="flex items-start gap-2.5 rounded-2xl border border-[#E6DEC8]/80 bg-[#FFFDF9]/70 p-3 text-right transition hover:border-[#124E39]/30 hover:bg-[#124E39]/5 active:scale-[0.98] dark:border-white/10 dark:bg-[#0D1C19]/60 dark:hover:border-[#E5C66F]/30 dark:hover:bg-[#E5C66F]/5"
                        >
                          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#124E39]/10 text-[#124E39] dark:bg-[#E5C66F]/12 dark:text-[#E9CE78]">
                            <RelatedIcon
                              className="h-4.5 w-4.5"
                              aria-hidden="true"
                            />
                          </span>
                          <span className="min-w-0">
                            <span className="block truncate text-[13px] font-bold text-[#15241F] dark:text-[#F4EFE4]">
                              {findDetailContext(related.id)?.detail.titleAr ??
                                related.id}
                            </span>
                            <span className="mt-0.5 block text-[10.5px] leading-relaxed text-[#586A63] dark:text-[#98ACA5]">
                              {findDetailContext(related.id)?.detail
                                .subtitleAr ?? ''}
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              )}

              <motion.p
                variants={PAGE_ITEM_VARIANTS}
                className="mt-8 text-center text-[11px] text-[#586A63]/70 dark:text-[#98ACA5]/65"
              >
                كل شيء يعمل بلا إنترنت • بياناتك على هاتفك فقط
              </motion.p>
            </motion.div>
          </motion.section>
        </>
      )}
    </AnimatePresence>
  );
};
