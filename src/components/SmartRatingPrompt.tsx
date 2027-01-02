/**
 * طلب التقييم الذكي — الجناح الثامن
 *
 * يظهر بعد استخدام فعلي متواصل (يحدده smartRatingLogic)، بأسلوب إنساني هادئ:
 * نجوم → إن أحب التطبيق يُدعى لمشاركته مع من يحب، وإن احتاج تحسينًا تكتب ملاحظته.
 */
import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { Heart, Share2, Star, X } from 'lucide-react';
import { buildAppGiftShareMessage, resolveEffectiveShareUrl } from '../utils/shareUtils';
import { WhatsAppShareButton } from './WhatsAppShareButton';

interface SmartRatingPromptProps {
  open: boolean;
  onClose: () => void;
  onSubmitted: (stars: number, note: string | null) => void;
  onDismissForever: () => void;
}

type Phase = 'stars' | 'share' | 'note';

export const SmartRatingPrompt: React.FC<SmartRatingPromptProps> = ({
  open,
  onClose,
  onSubmitted,
  onDismissForever,
}) => {
  const [phase, setPhase] = useState<Phase>('stars');
  const [stars, setStars] = useState<number>(0);
  const [note, setNote] = useState<string>('');

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    const prevHtml = document.documentElement.style.overflow;
    const prevBody = document.body.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.documentElement.style.overflow = prevHtml;
      document.body.style.overflow = prevBody;
    };
  }, [open, onClose]);

  if (!open || typeof document === 'undefined') return null;

  const pickStars = (value: number) => {
    setStars(value);
    setPhase(value >= 4 ? 'share' : 'note');
  };

  // رابط التطبيق يُشتق من نافذة المتصفح نفسها (يعمل على أي استضافة)، مع رابط النشر الدائم كخطة بديلة.
  const shareMessage = useMemo(() => {
    const origin = typeof window !== 'undefined' ? (window.location?.origin ?? '') : '';
    const pathname = typeof window !== 'undefined' ? (window.location?.pathname ?? '/') : '/';
    const appUrl =
      resolveEffectiveShareUrl({ windowOrigin: origin, windowPathname: pathname }) ||
      'https://wirddaily.pages.dev/';
    return buildAppGiftShareMessage({ appUrl });
  }, []);

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="smart-rating-title"
      data-testid="smart-rating-dialog"
      className="app-modal-overlay fixed inset-0 z-[130] flex items-end justify-center bg-[#06110E]/75 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="app-modal-sheet flex w-full max-w-md flex-col overflow-hidden rounded-t-3xl border border-[#E6DEC8] bg-[#FFFDF9] shadow-2xl sm:rounded-3xl dark:border-white/10 dark:bg-[#0D1C19]"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#E6DEC8]/80 px-4 py-3.5 dark:border-white/10">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#14533D]/10 text-[#14533D] dark:bg-[#D4AF37]/15 dark:text-[#E9CE78]">
              <Heart className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h3
                id="smart-rating-title"
                className="text-sm font-bold text-[#15241F] sm:text-base dark:text-[#F4EFE4]"
              >
                {phase === 'stars'
                  ? 'كيف وجدت تجربتك مع وِرد؟'
                  : phase === 'share'
                    ? 'شكرًا من القلب 🤍'
                    : 'سامحنا، وسنُحسن إن شاء الله'}
              </h3>
              <p className="text-[11px] text-[#586A63] dark:text-[#98ACA5]">
                {phase === 'stars'
                  ? 'رأيك الصادق يصنع النسخة القادمة — نجمة واحدة تكفي'
                  : phase === 'share'
                    ? 'لأنك أحببته، شاركه مع من يحب القرآن والذكر'
                    : 'اكتب لنا ما نقص عليك وسنضعه في قائمة العمل مباشرة'}
              </p>
            </div>
          </div>
          <button
            type="button"
            data-testid="close-rating-btn"
            aria-label="إغلاق نافذة التقييم"
            onClick={onClose}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#E6DEC8] bg-[#FAF8F5] text-[#586A63] hover:text-[#15241F] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#98ACA5] dark:hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="px-4 py-4 sm:px-5">
          {phase === 'stars' && (
            <div className="flex flex-col items-center gap-3">
              <div
                className="flex items-center justify-center gap-1.5"
                role="radiogroup"
                aria-label="اختر عدد النجوم من واحد إلى خمسة"
              >
                {[1, 2, 3, 4, 5].map((value) => (
                  <button
                    key={value}
                    type="button"
                    role="radio"
                    aria-checked={stars === value}
                    aria-label={`${value} من 5`}
                    data-testid={`rating-star-${value}`}
                    onClick={() => pickStars(value)}
                    className={`flex h-11 w-11 items-center justify-center rounded-full transition active:scale-90 ${
                      value <= stars
                        ? 'bg-[#D4AF37]/15 text-[#C9A033] dark:text-[#E5C66F]'
                        : 'text-[#C9BFA8] hover:bg-black/5 dark:text-[#5B6B65] dark:hover:bg-white/5'
                    }`}
                  >
                    <Star
                      className={`h-6 w-6 ${value <= stars ? 'fill-current' : ''}`}
                      aria-hidden="true"
                    />
                  </button>
                ))}
              </div>
              <button
                type="button"
                data-testid="rating-dismiss-forever-btn"
                onClick={onDismissForever}
                className="mt-1 text-[11px] font-medium text-[#8A9A94] underline-offset-2 hover:underline dark:text-[#98ACA5]"
              >
                لا تعرض لي هذا مرة أخرى
              </button>
            </div>
          )}

          {phase === 'share' && (
            <div className="flex flex-col items-center gap-3 pb-1">
              <p className="text-center text-xs leading-relaxed text-[#42554E] dark:text-[#B4C5BF]">
                تسعدنا أن وِرد وجد طريقه لقلبك. الدعوة أثبت من النجوم: من يخيره
                صديقًا يرفع ميزاننا، ومن يكتبه أجره بلا حد.
              </p>
              <WhatsAppShareButton
                text={shareMessage}
                label="شارك وِرد مع من تحب"
                ariaLabel="مشاركة تطبيق وِرد عبر واتساب"
                testId="rating-share-btn"
              />
              <button
                type="button"
                data-testid="rating-share-done-btn"
                onClick={() => onSubmitted(stars, null)}
                className="min-h-[40px] rounded-xl px-4 text-xs font-bold text-[#586A63] hover:bg-black/5 dark:text-[#98ACA5] dark:hover:bg-white/5"
              >
                شكرًا — إغلاق
              </button>
            </div>
          )}

          {phase === 'note' && (
            <div className="flex flex-col gap-3">
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                maxLength={200}
                rows={3}
                placeholder="اكتب ملاحظتك هنا — تُحفظ على جهازك وتصلنا إن شاركتها"
                aria-label="ملاحظتك لتحسين التطبيق"
                data-testid="rating-note-input"
                className="w-full rounded-2xl border border-[#E5DEC9] bg-white px-3 py-2.5 text-sm leading-relaxed text-[#16221E] placeholder:text-[#8A9A94] dark:placeholder:text-[#6B7D76] outline-none focus:ring-2 focus:ring-[#14533D]/25 dark:border-white/10 dark:bg-[#0A1412] dark:text-[#F3EFE6]"
              />
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] text-[#8A9A94] dark:text-[#98ACA5]">
                  <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                  ملاحظتك تُحفظ على جهازك فقط — بلا رفع بيانات
                </span>
                <button
                  type="button"
                  data-testid="rating-note-submit-btn"
                  onClick={() => onSubmitted(stars, note)}
                  className="min-h-[40px] rounded-xl bg-[#14533D] px-4 text-xs font-bold text-white dark:bg-[#D4AF37] dark:text-[#0A1412]"
                >
                  إرسال التقييم
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};
