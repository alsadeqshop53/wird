import React, { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, ChevronDown, MessageCircleQuestion } from 'lucide-react';
import { formatArabicNumber, RAMADAN_FAQ } from '../../data/ramadanData';
import type { RamadanPageKey } from './RamadanSection';

interface RamadanFaqViewProps {
  todayKey: string;
  deviceTimezone: string;
  onNavigatePage: (page: RamadanPageKey) => void;
  onNavigateSidebarTarget?: (target: string) => void;
}

export const RamadanFaqView: React.FC<RamadanFaqViewProps> = ({
  todayKey,
  onNavigatePage,
}) => {
  const reducedMotion = useReducedMotion();
  const [openId, setOpenId] = useState<string>(RAMADAN_FAQ[0]?.id ?? '');

  const fade = reducedMotion ? {} : { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 } };

  return (
    <div className="space-y-4" data-testid="ramadan-faq-view">
      {/* رأس الصفحة الداخلية */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          data-testid="ramadan-faq-back"
          onClick={() => onNavigatePage('portal')}
          aria-label="العودة إلى بوابة رمضان"
          className="btn-secondary inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold"
        >
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
          <span>عودة إلى بوابة رمضان</span>
        </button>
        <span className="text-[11px] font-semibold text-[#5B6B65] tabular-nums dark:text-[#98ACA5]">
          {todayKey.replace(/-/g, '/')}
        </span>
      </div>

      {/* المقدمة */}
      <motion.section
        {...fade}
        transition={{ duration: 0.25, ease: 'easeOut' }}
        aria-labelledby="ramadan-faq-heading"
        className="sanctuary-card rounded-2xl p-4 sm:rounded-3xl"
        data-testid="ramadan-faq-intro"
      >
        <div className="flex items-start gap-2.5">
          <span className="icon-tile shrink-0">
            <MessageCircleQuestion className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h1 id="ramadan-faq-heading" className="text-base font-bold text-[#16221E] dark:text-[#F3EFE6]">
              أسئلة الصيام الشائعة
            </h1>
            <p className="mt-1 text-[11px] leading-relaxed text-[#5B6B65] dark:text-[#98ACA5]">
              {formatArabicNumber(RAMADAN_FAQ.length)} سؤالًا يكثر في أذهان الصائمين، بإجابات مبسّطة أمينة على المشهور من كلام أهل العلم، مع الدليل حيث يوجد — وما فيه خلاف وُصِف بوصفه خلافًا لا حكمًا مطلقًا.
            </p>
          </div>
        </div>
      </motion.section>

      {/* الأسئلة */}
      <div className="space-y-2.5">
        {RAMADAN_FAQ.map((item, index) => {
          const isOpen = openId === item.id;
          return (
            <motion.section
              key={item.id}
              {...fade}
              transition={{ duration: 0.22, ease: 'easeOut', delay: reducedMotion ? 0 : Math.min(0.15, index * 0.02) }}
              className="sanctuary-card overflow-hidden rounded-2xl sm:rounded-3xl"
              data-testid={`ramadan-faq-item-${item.id}`}
            >
              <button
                type="button"
                data-testid={`ramadan-faq-toggle-${item.id}`}
                aria-expanded={isOpen}
                onClick={() => setOpenId(isOpen ? '' : item.id)}
                className="flex min-h-[52px] w-full items-center justify-between gap-2.5 p-4 text-right"
              >
                <span className="flex min-w-0 items-start gap-2.5">
                  <span className="mt-0.5 shrink-0 rounded-lg bg-[#14533D]/8 px-2 py-0.5 text-[10px] font-bold text-[#14533D] tabular-nums dark:bg-[#D4AF37]/12 dark:text-[#E9CE78]">
                    {formatArabicNumber(index + 1)}
                  </span>
                  <span className="text-xs font-bold leading-relaxed text-[#16221E] dark:text-[#F3EFE6]">
                    {item.question}
                  </span>
                </span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-[#B0891B] transition-transform duration-200 dark:text-[#D4AF37] ${isOpen ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                />
              </button>
              {isOpen && (
                <div className="border-t border-[#E5DEC9] px-4 pb-4 pt-3 dark:border-white/10">
                  <p className="text-xs leading-[2] text-[#3D4F48] dark:text-[#B4C5BF]">{item.answer}</p>
                  {item.source && (
                    <p className="mt-2 text-[10px] font-semibold text-[#5B6B65] dark:text-[#98ACA5]">
                      {item.source}
                    </p>
                  )}
                </div>
              )}
            </motion.section>
          );
        })}
      </div>

      <p className="px-1 text-center text-[11px] leading-relaxed text-[#5B6B65] dark:text-[#98ACA5]">
        هذه إجابات مبسّطة للاسترشاد؛ ولمسائل خاصة كالحالات المرضية المعقدة فالمُرجَع المفتی الذي تثق به.
      </p>
    </div>
  );
};

export default RamadanFaqView;
