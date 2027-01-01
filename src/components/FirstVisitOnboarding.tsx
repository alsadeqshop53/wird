/**
 * شاشة الترحيب الأولى — الجناح الثامن (الانضمام والاحتفاظ)
 *
 * تظهر مرة واحدة فقط لأول زيارة (تُحفظ في localStorage).
 * أزرحة عربية دافئة بلا مصطلحات تقنية: من أنت، الخصوصية، التخصيص، البداية.
 */
import React, { useState } from 'react';
import {
  BookOpen,
  HeartHandshake,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';

interface FirstVisitOnboardingProps {
  onFinish: () => void;
}

const SLIDES: Array<{
  id: string;
  icon: React.ComponentType<{ className?: string }>;
  titleAr: string;
  bodyAr: string;
}> = [
  {
    id: 'welcome',
    icon: BookOpen,
    titleAr: 'أهلًا بك في وِرد',
    bodyAr:
      'رفيقك اليومي للسكينة والحفظ: وِرد الصبح وآخر النهار، التحصين القرآني، المصحف، والأدعية — كلها في مكان هادئ لا يستعجلك.',
  },
  {
    id: 'privacy',
    icon: ShieldCheck,
    titleAr: 'بياناتك ملكك وحدك',
    bodyAr:
      'كل شيء يُحفظ على هاتفك وحده: بلا حساب، بلا تسجيل دخول، وبلا إنترنت لمعظم المزايا. ونسخة احتياطية تصدّرها بنفسك متى شئت.',
  },
  {
    id: 'customize',
    icon: SlidersHorizontal,
    titleAr: 'خصّصه على ذوقك',
    bodyAr:
      'خط القراءة وحجم الآيات، أجواء خشوع صوتية بدون إنترنت، إذاعة قرآن مباشرة، وتذكيرات بأوقات تختارها أنت — كل ذلك من الإعدّادات.',
  },
  {
    id: 'start',
    icon: HeartHandshake,
    titleAr: 'نبدأ؟',
    bodyAr:
      'وِرد اليوم بانتظارك على الشاشة التالية — أتمّ ما تيسر ولا تُثقِل نفسك، فأحبُّ الأعمال إلى الله أدومُها وإن قلّ.',
  },
];

export const FirstVisitOnboarding: React.FC<FirstVisitOnboardingProps> = ({
  onFinish,
}) => {
  const [index, setIndex] = useState(0);
  const slide = SLIDES[index];
  const Icon = slide.icon;
  const isLast = index === SLIDES.length - 1;

  const advance = () => {
    if (isLast) {
      onFinish();
    } else {
      setIndex((prev) => prev + 1);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="جولة ترحيبية في تطبيق وِرد"
      data-testid="onboarding-overlay"
      className="app-modal-overlay fixed inset-0 z-[140] flex items-center justify-center bg-gradient-to-b from-[#0A1412] via-[#0D1C19] to-[#06110E] px-4 pb-4 pt-[max(1rem,env(safe-area-inset-top))]"
    >
      <div className="app-modal-sheet flex w-full max-w-md flex-col rounded-3xl border border-[#E2C675]/28 bg-[#0D1A17] p-6 text-center shadow-2xl">
        {/* Brand line */}
        <p className="text-[11px] font-bold tracking-widest text-[#D4AF37]/80">
          وِرد · الحفظ والتيسير
        </p>

        {/* Slide icon */}
        <span className="mx-auto mt-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#D4AF37]/15 text-[#E9CE78]">
          <Icon className="h-8 w-8" aria-hidden="true" />
        </span>

        {/* Title & body */}
        <h2
          data-testid="onboarding-title"
          className="mt-4 text-xl font-bold text-[#F6F2E8]"
        >
          {slide.titleAr}
        </h2>
        <p
          data-testid="onboarding-body"
          className="mt-2.5 min-h-[5.5rem] text-sm leading-relaxed text-[#B9C8C2]"
        >
          {slide.bodyAr}
        </p>

        {/* Progress dots */}
        <div
          className="mt-4 flex items-center justify-center gap-1.5"
          aria-hidden="true"
        >
          {SLIDES.map((s, i) => (
            <span
              key={s.id}
              data-testid={`onboarding-dot-${i}`}
              className={`h-1.5 rounded-full transition-all ${
                i === index
                  ? 'w-6 bg-[#D4AF37]'
                  : 'w-1.5 bg-white/20'
              }`}
            />
          ))}
        </div>

        {/* Actions */}
        <div className="mt-5 flex items-center justify-between gap-3">
          <button
            type="button"
            data-testid="onboarding-skip-btn"
            onClick={onFinish}
            className="min-h-[40px] rounded-xl px-3 text-xs font-bold text-[#98ACA5] hover:bg-white/5 hover:text-white"
          >
            تخطّي الجولة
          </button>
          <button
            type="button"
            data-testid="onboarding-next-btn"
            onClick={advance}
            className="min-h-[44px] flex-1 rounded-xl bg-[#14533D] px-4 text-sm font-bold text-white shadow-md transition hover:bg-[#1A6A50] active:scale-95 dark:bg-[#D4AF37] dark:text-[#0A1412] dark:hover:bg-[#E5C66F]"
          >
            {isLast ? 'نبدأ رحلتي' : 'التالي'}
          </button>
        </div>
      </div>
    </div>
  );
};
