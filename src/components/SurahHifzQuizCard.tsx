import React, { useMemo, useState } from 'react';
import { Award, CheckCircle2, RotateCcw, Sparkles, X, XCircle } from 'lucide-react';
import type { QuranVerse } from '../types/wird';
import { generateCompleteNextAyahQuiz } from '../utils/mushafMasterLogic';
import { formatArabicNumber } from '../utils/wirdLogic';

interface SurahHifzQuizCardProps {
  surahName: string;
  verses: QuranVerse[];
  onClose: () => void;
  onJumpToAyah?: (ayahNumber: number) => void;
}

export const SurahHifzQuizCard: React.FC<SurahHifzQuizCardProps> = ({
  surahName,
  verses,
  onClose,
  onJumpToAyah,
}) => {
  const questions = useMemo(
    () => generateCompleteNextAyahQuiz(verses, 5),
    [verses]
  );

  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  if (questions.length === 0) {
    return (
      <div className="animate-panel-enter mt-3 rounded-2xl border border-[#D4AF37]/35 bg-[#FBF7EC] p-4 text-xs text-[#586A63] dark:bg-[#0B1916] dark:text-[#98ACA5]">
        تحتاج السورة إلى ٤ آيات على الأقل لتشغيل اختبار «أكمل الآية التالية».
      </div>
    );
  }

  const q = questions[currentIdx];

  const handlePick = (optIdx: number) => {
    if (selectedIdx !== null) return;
    setSelectedIdx(optIdx);
    if (optIdx === q.correctOptionIndex) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNext = () => {
    if (currentIdx + 1 >= questions.length) {
      setFinished(true);
    } else {
      setCurrentIdx((prev) => prev + 1);
      setSelectedIdx(null);
    }
  };

  const handleRestart = () => {
    setCurrentIdx(0);
    setSelectedIdx(null);
    setScore(0);
    setFinished(false);
  };

  return (
    <div
      data-testid="surah-hifz-quiz-card"
      className="animate-panel-enter mt-3.5 rounded-2xl border border-[#D4AF37]/40 bg-[#FBF7EC] p-4 sm:p-5 dark:bg-[#0B1916]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-[#C9A033]" aria-hidden="true" />
          <h3 className="text-sm font-bold text-[#124E39] dark:text-[#E5C66F]">
            اختبر حفظك — أكمل الآية التالية (سورة {surahName})
          </h3>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق اختبار الحفظ"
          className="flex h-8 w-8 items-center justify-center rounded-lg text-[#586A63] hover:bg-black/5 dark:text-[#98ACA5] dark:hover:bg-white/10"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {finished ? (
        <div
          data-testid="hifz-quiz-summary"
          className="mt-4 rounded-2xl border border-[#D4AF37]/30 bg-white p-5 text-center dark:bg-[#10211D]"
        >
          <Award
            className="mx-auto h-9 w-9 text-[#C9A033]"
            aria-hidden="true"
          />
          <p className="mt-2 text-lg font-bold text-[#15241F] dark:text-[#F4EFE4]">
            نتيجتك: {formatArabicNumber(score)} من{' '}
            {formatArabicNumber(questions.length)}
          </p>
          <p className="mt-1 text-xs text-[#586A63] dark:text-[#98ACA5]">
            {score === questions.length
              ? 'ما شاء الله! حفظك متقن وربطك بين الآيات ممتاز — بارك الله فيك.'
              : score >= Math.ceil(questions.length / 2)
                ? 'أحسنت! مراجعة سريعة مع الترديد ستثبّت السورة تماماً بإذن الله.'
                : 'بداية طيبة؛ جرّب وضع الترديد وتكرار المقاطع ثم أعد الاختبار وستلاحظ الفرق فوراً.'}
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <button
              type="button"
              data-testid="hifz-quiz-restart"
              onClick={handleRestart}
              className="btn-primary inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-4 text-xs font-bold"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>إعادة الاختبار</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary min-h-[40px] rounded-xl px-4 text-xs font-bold"
            >
              العودة للسورة
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-3.5 space-y-3">
          <div className="flex items-center justify-between text-[11px] font-bold text-[#586A63] tabular-nums dark:text-[#98ACA5]">
            <span>
              السؤال {formatArabicNumber(currentIdx + 1)} من{' '}
              {formatArabicNumber(questions.length)}
            </span>
            <span>الرصيد: {formatArabicNumber(score)}</span>
          </div>

          <div className="rounded-2xl border border-[#E6DEC8] bg-white p-4 dark:border-white/10 dark:bg-[#10211D]">
            <p className="text-[11px] font-bold text-[#124E39] dark:text-[#E5C66F]">
              ما الآية التي تلي الآية رقم {formatArabicNumber(q.promptAyahNumber)} مباشرة؟
            </p>
            <p className="font-quran mt-2 text-xl leading-[2.05] text-[#15241F] dark:text-[#F4EFE4]">
              ﴿{q.promptText}﴾{' '}
              <span className="text-sm text-[#C9A033]">
                ({formatArabicNumber(q.promptAyahNumber)})
              </span>
            </p>
          </div>

          <div className="space-y-2">
            {q.options.map((opt, idx) => {
              const isPicked = selectedIdx === idx;
              const isRight = idx === q.correctOptionIndex;
              let stateStyle =
                'border-[#E4DAC2] bg-white hover:border-[#D4AF37] dark:border-white/10 dark:bg-[#10211D]';
              if (selectedIdx !== null) {
                if (isRight) {
                  stateStyle =
                    'border-[#2E9E6B] bg-[#2E9E6B]/14 text-[#124E39] dark:text-[#6EE7A8]';
                } else if (isPicked) {
                  stateStyle =
                    'border-rose-500 bg-rose-500/12 text-rose-800 dark:text-rose-200';
                } else {
                  stateStyle =
                    'border-[#E4DAC2]/60 bg-white/60 opacity-65 dark:border-white/10 dark:bg-[#10211D]/60';
                }
              }

              return (
                <button
                  key={`${q.id}-opt-${opt.ayahNumber}`}
                  type="button"
                  data-testid={`hifz-quiz-option-${idx}`}
                  disabled={selectedIdx !== null}
                  onClick={() => handlePick(idx)}
                  className={`flex min-h-[48px] w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-right transition-colors ${stateStyle}`}
                >
                  <span className="font-quran text-base leading-[1.9] text-[#15241F] dark:text-[#F4EFE4]">
                    ﴿{opt.text}﴾
                  </span>
                  {selectedIdx !== null && isRight && (
                    <CheckCircle2
                      className="h-5 w-5 shrink-0 text-[#2E9E6B]"
                      aria-hidden="true"
                    />
                  )}
                  {selectedIdx !== null && isPicked && !isRight && (
                    <XCircle
                      className="h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {selectedIdx !== null && (
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex items-center gap-2 text-xs font-bold">
                <span
                  className={
                    selectedIdx === q.correctOptionIndex
                      ? 'text-[#124E39] dark:text-[#6EE7A8]'
                      : 'text-rose-700 dark:text-rose-300'
                  }
                >
                  {selectedIdx === q.correctOptionIndex
                    ? 'إجابة صحيحة! أحسنت.'
                    : `الآية الصحيحة هي الآية رقم ${formatArabicNumber(q.correctAyahNumber)}.`}
                </span>
                {onJumpToAyah && (
                  <button
                    type="button"
                    onClick={() => onJumpToAyah(q.correctAyahNumber)}
                    className="underline decoration-[#D4AF37] underline-offset-4 text-[#124E39] dark:text-[#E5C66F]"
                  >
                    الانتقال للآية
                  </button>
                )}
              </div>

              <button
                type="button"
                data-testid="hifz-quiz-next"
                onClick={handleNext}
                className="btn-primary min-h-[40px] rounded-xl px-4 text-xs font-bold"
              >
                {currentIdx + 1 >= questions.length
                  ? 'عرض النتيجة'
                  : 'السؤال التالي'}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
