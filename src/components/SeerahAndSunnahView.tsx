import React, { useMemo, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Compass,
  FlipHorizontal2,
  History,
  Sparkles,
  Users,
} from 'lucide-react';
import {
  CALIPHS_AND_TEN_PROMISED,
  FORGOTTEN_SUNNAHS,
  KNOWLEDGE_FLASHCARDS,
  SEERAH_TIMELINE,
  type ForgottenSunnahCategory,
} from '../data/seerahAndSunnahData';
import { formatArabicNumber } from '../utils/wirdLogic';

interface SeerahAndSunnahViewProps {
  practicedSunnahIds: string[];
  onTogglePracticedSunnah: (sunnahId: string) => void;
  initialSubTab?: 'timeline' | 'sunnahs' | 'flashcards';
  /** سلم الصفحات المستقلة: عند تمريره تختفي التبويبات الداخلية */
  lockedSubTab?: 'timeline' | 'sunnahs' | 'flashcards';
}

const SUNNAH_CATEGORIES: ('all' | ForgottenSunnahCategory)[] = [
  'all',
  'الطهارة والصلاة',
  'النوم والاستيقاظ',
  'الطعام والشراب',
  'التعامل واللقاء',
  'الذكر والقرآن',
];

export const SeerahAndSunnahView: React.FC<SeerahAndSunnahViewProps> = ({
  practicedSunnahIds,
  onTogglePracticedSunnah,
  initialSubTab = 'timeline',
  lockedSubTab,
}) => {
  const [subTab, setSubTab] = useState<'timeline' | 'sunnahs' | 'flashcards'>(
    initialSubTab
  );
  const effectiveSubTab = lockedSubTab ?? subTab;
  const [eraFilter, setEraFilter] = useState<'all' | 'مكي' | 'مدني'>('all');
  const [sunnahCat, setSunnahCat] = useState<'all' | ForgottenSunnahCategory>(
    'all'
  );
  const [cardIndex, setCardIndex] = useState(0);
  const [cardFlipped, setCardFlipped] = useState(false);

  const visibleTimeline = useMemo(
    () =>
      eraFilter === 'all'
        ? SEERAH_TIMELINE
        : SEERAH_TIMELINE.filter((m) => m.era === eraFilter),
    [eraFilter]
  );

  const visibleSunnahs = useMemo(
    () =>
      sunnahCat === 'all'
        ? FORGOTTEN_SUNNAHS
        : FORGOTTEN_SUNNAHS.filter((s) => s.category === sunnahCat),
    [sunnahCat]
  );

  const practicedCount = useMemo(
    () =>
      practicedSunnahIds.filter((id) =>
        FORGOTTEN_SUNNAHS.some((s) => s.id === id)
      ).length,
    [practicedSunnahIds]
  );

  const currentCard = KNOWLEDGE_FLASHCARDS[cardIndex] ?? KNOWLEDGE_FLASHCARDS[0];

  return (
    <div className="space-y-4" data-testid="seerah-and-sunnah-view">
      {/* Sub-navigation — مخفية في الصفحات المستقلة */}
      {!lockedSubTab && (
      <div className="segmented-track grid grid-cols-3 gap-1">
        <button
          type="button"
          data-testid="seerah-subtab-timeline"
          onClick={() => setSubTab('timeline')}
          className={`segmented-tab !min-h-[42px] !px-2 text-xs font-bold ${
            subTab === 'timeline' ? 'segmented-tab-active' : ''
          }`}
        >
          <History className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>خط السيرة والخلفاء</span>
        </button>

        <button
          type="button"
          data-testid="seerah-subtab-sunnahs"
          onClick={() => setSubTab('sunnahs')}
          className={`segmented-tab !min-h-[42px] !px-2 text-xs font-bold ${
            subTab === 'sunnahs' ? 'segmented-tab-active' : ''
          }`}
        >
          <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>٣٠ سنة مهجورة</span>
        </button>

        <button
          type="button"
          data-testid="seerah-subtab-flashcards"
          onClick={() => setSubTab('flashcards')}
          className={`segmented-tab !min-h-[42px] !px-2 text-xs font-bold ${
            subTab === 'flashcards' ? 'segmented-tab-active' : ''
          }`}
        >
          <FlipHorizontal2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>بطاقات المراجعة</span>
        </button>
      </div>
      )}

      {/* TAB 1: Seerah Chronological Timeline + Caliphs & Ten Promised */}
      {effectiveSubTab === 'timeline' && (
        <div className="space-y-5">
          <section className="sanctuary-card rounded-3xl p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-[#15241F] sm:text-lg dark:text-[#F4EFE4]">
                  الخط الزمني للسيرة النبوية (١٦ محطة)
                </h2>
                <p className="mt-0.5 text-xs text-[#586A63] dark:text-[#98ACA5]">
                  من المولد الشريف عام الفيل حتى حجة الوداع — مع العبرة العملية لكل مرحلة
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                {(['all', 'مكي', 'مدني'] as const).map((era) => (
                  <button
                    key={era}
                    type="button"
                    onClick={() => setEraFilter(era)}
                    className={`min-h-[36px] rounded-xl border px-3 text-xs font-bold ${
                      eraFilter === era
                        ? 'border-[#124E39] bg-[#124E39] text-white dark:border-[#E5C66F] dark:bg-[#E5C66F] dark:text-[#081512]'
                        : 'btn-secondary'
                    }`}
                  >
                    {era === 'all' ? 'الكل' : `العهد ال${era}`}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-5 space-y-3 border-r-2 border-[#D4AF37]/40 pr-4">
              {visibleTimeline.map((item) => (
                <article
                  key={item.id}
                  className="relative rounded-2xl border border-[#E6DEC8] bg-[#FBF8F1] p-4 dark:border-white/10 dark:bg-[#0A1815]"
                >
                  <span
                    aria-hidden="true"
                    className="absolute top-5 -right-[23px] h-3 w-3 rounded-full border-2 border-[#FAF6EC] bg-[#C9A033] dark:border-[#0F1F1C]"
                  />
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-[#124E39] dark:text-[#E9CE78]">
                      {item.title}
                    </h3>
                    <span className="text-[11px] font-bold text-[#586A63] dark:text-[#98ACA5]">
                      {item.dateLabel} · العهد ال{item.era}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#15241F] dark:text-[#E6E2D6]">
                    {item.summary}
                  </p>
                  <p className="mt-2 rounded-xl bg-white/80 px-3 py-2 text-xs font-medium text-[#124E39] dark:bg-[#0D1C19] dark:text-[#4AD295]">
                    العبرة العملية: {item.lesson}
                  </p>
                </article>
              ))}
            </div>
          </section>

          {/* Caliphs & Ten Promised Paradise */}
          <section className="sanctuary-card rounded-3xl p-5">
            <div className="flex items-center gap-2.5">
              <span className="icon-tile h-10 w-10 shrink-0">
                <Users className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-base font-bold text-[#15241F] sm:text-lg dark:text-[#F4EFE4]">
                  الخلفاء الراشدون والعشرة المبشرون بالجنة
                </h2>
                <p className="text-xs text-[#586A63] dark:text-[#98ACA5]">
                  رضي الله عنهم أجمعين — خلاصة فضائلهم ومناقبهم
                </p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
              {CALIPHS_AND_TEN_PROMISED.map((cmp) => (
                <article
                  key={cmp.id}
                  className="rounded-2xl border border-[#E6DEC8] bg-[#FBF8F1] p-4 dark:border-white/10 dark:bg-[#0A1815]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-bold text-[#124E39] dark:text-[#E9CE78]">
                      {cmp.name}
                    </h3>
                    <span className="text-[11px] font-semibold text-[#586A63] dark:text-[#98ACA5]">
                      {cmp.role}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] font-semibold text-[#2E9E6B] dark:text-[#4AD295]">
                    {cmp.title}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-[#15241F] dark:text-[#E6E2D6]">
                    {cmp.virtue}
                  </p>
                  <p className="mt-2 border-t border-[#E6DEC8]/70 pt-2 text-[11px] italic text-[#586A63] dark:border-white/10 dark:text-[#98ACA5]">
                    {cmp.hadithOrTrait}
                  </p>
                </article>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* TAB 2: 30 Forgotten Prophetic Sunnahs */}
      {effectiveSubTab === 'sunnahs' && (
        <section className="sanctuary-card rounded-3xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-[#15241F] sm:text-lg dark:text-[#F4EFE4]">
                إحياء ٣٠ سنة نبوية مهجورة في يومك
              </h2>
              <p className="mt-0.5 text-xs text-[#586A63] dark:text-[#98ACA5]">
                «من أحيا سنة من سنتي قد أُميتت بعدي كان له من الأجر مثل من عمل بها» — اضغط على كل سنة طبّقتها لتوثيق إحيائها
              </p>
            </div>
            <div className="text-left">
              <p className="text-[11px] text-[#586A63] dark:text-[#98ACA5]">
                سنن أحييتُها
              </p>
              <p
                data-testid="practiced-sunnahs-counter"
                className="text-lg font-bold text-[#124E39] tabular-nums dark:text-[#E5C66F]"
              >
                {formatArabicNumber(practicedCount)} /{' '}
                {formatArabicNumber(FORGOTTEN_SUNNAHS.length)}
              </p>
            </div>
          </div>

          <div className="h-2 w-full overflow-hidden rounded-full bg-[#ECE5D5] dark:bg-[#081512]">
            <div
              className="h-full rounded-full bg-gradient-to-l from-[#14533D] to-[#2E9E6B] transition-[width] duration-300 dark:from-[#E5C66F] dark:to-[#C9A033]"
              style={{
                width: `${Math.round(
                  (practicedCount / FORGOTTEN_SUNNAHS.length) * 100
                )}%`,
              }}
            />
          </div>

          {/* Category filter */}
          <div className="flex flex-wrap gap-1.5">
            {SUNNAH_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSunnahCat(cat)}
                className={`min-h-[38px] rounded-xl border px-3 text-xs font-bold ${
                  sunnahCat === cat
                    ? 'border-[#124E39] bg-[#124E39] text-white dark:border-[#E5C66F] dark:bg-[#E5C66F] dark:text-[#081512]'
                    : 'btn-secondary'
                }`}
              >
                {cat === 'all' ? 'الكل (٣٠)' : cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {visibleSunnahs.map((sunnah) => {
              const practiced = practicedSunnahIds.includes(sunnah.id);
              return (
                <article
                  key={sunnah.id}
                  className={`flex flex-col justify-between rounded-2xl border p-4 transition-colors ${
                    practiced
                      ? 'border-[#2E9E6B]/50 bg-[#2E9E6B]/10'
                      : 'border-[#E6DEC8] bg-[#FBF8F1] dark:border-white/10 dark:bg-[#0A1815]'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-bold text-[#15241F] dark:text-[#F4EFE4]">
                        {sunnah.title}
                      </h3>
                      <span className="shrink-0 text-[11px] font-semibold text-[#586A63] dark:text-[#98ACA5]">
                        {sunnah.category}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#15241F] dark:text-[#D5DFDB]">
                      {sunnah.howTo}
                    </p>
                    <p className="mt-2 text-[11px] leading-relaxed text-[#124E39] dark:text-[#E9CE78]">
                      {sunnah.evidence}
                    </p>
                  </div>

                  <div className="mt-3 flex justify-end border-t border-[#E6DEC8]/70 pt-2.5 dark:border-white/10">
                    <button
                      type="button"
                      data-testid={`sunnah-toggle-${sunnah.id}`}
                      aria-pressed={practiced}
                      onClick={() => onTogglePracticedSunnah(sunnah.id)}
                      className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold transition-colors ${
                        practiced
                          ? 'bg-[#2E9E6B] text-white'
                          : 'btn-secondary'
                      }`}
                    >
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{practiced ? 'أحييتُها بحمد الله ✓' : 'طبّقتُ هذه السنة'}</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* TAB 3: Interactive Knowledge Flashcards */}
      {effectiveSubTab === 'flashcards' && (
        <section
          data-testid="knowledge-flashcards-section"
          className="sanctuary-card mx-auto max-w-2xl rounded-3xl p-5 sm:p-6 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Compass
                className="h-5 w-5 text-[#C9A033]"
                aria-hidden="true"
              />
              <h2 className="text-base font-bold text-[#15241F] dark:text-[#F4EFE4]">
                بطاقات المراجعة السريعة (سؤال وجواب)
              </h2>
            </div>
            <span className="text-xs font-bold text-[#586A63] tabular-nums dark:text-[#98ACA5]">
              بطاقة {formatArabicNumber(cardIndex + 1)} من{' '}
              {formatArabicNumber(KNOWLEDGE_FLASHCARDS.length)}
            </span>
          </div>

          <button
            type="button"
            data-testid="flashcard-flip-surface"
            onClick={() => setCardFlipped((prev) => !prev)}
            className="flex min-h-[220px] w-full cursor-pointer flex-col items-center justify-center rounded-3xl border-2 border-[#D4AF37]/40 bg-[#FBF7EC] p-6 text-center transition-all hover:border-[#D4AF37] dark:bg-[#0A1815]"
          >
            <span className="text-xs font-bold text-[#124E39] dark:text-[#E5C66F]">
              {currentCard.topic} · {cardFlipped ? 'الإجابة الميسّرة' : 'اضغط لكشف الإجابة'}
            </span>

            {!cardFlipped ? (
              <p className="mt-4 text-lg font-bold leading-relaxed text-[#15241F] sm:text-xl dark:text-[#F4EFE4]">
                {currentCard.question}
              </p>
            ) : (
              <div className="animate-panel-enter mt-4 space-y-3">
                <p className="text-sm leading-[1.95] text-[#15241F] sm:text-base dark:text-[#F4EFE4]">
                  {currentCard.answer}
                </p>
                <p className="text-xs font-semibold text-[#2E9E6B] dark:text-[#4AD295]">
                  المرجع: {currentCard.reference}
                </p>
              </div>
            )}
          </button>

          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              data-testid="flashcard-prev-btn"
              onClick={() => {
                setCardFlipped(false);
                setCardIndex((prev) =>
                  prev === 0 ? KNOWLEDGE_FLASHCARDS.length - 1 : prev - 1
                );
              }}
              className="btn-secondary inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-4 text-xs font-bold"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
              <span>السابقة</span>
            </button>

            <button
              type="button"
              onClick={() => setCardFlipped((prev) => !prev)}
              className="btn-primary inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-5 text-xs font-bold"
            >
              <FlipHorizontal2 className="h-4 w-4" aria-hidden="true" />
              <span>{cardFlipped ? 'إظهار السؤال' : 'كشف الإجابة'}</span>
            </button>

            <button
              type="button"
              data-testid="flashcard-next-btn"
              onClick={() => {
                setCardFlipped(false);
                setCardIndex((prev) => (prev + 1) % KNOWLEDGE_FLASHCARDS.length);
              }}
              className="btn-secondary inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-4 text-xs font-bold"
            >
              <span>التالية</span>
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </section>
      )}
    </div>
  );
};
