import React, { useMemo, useState } from 'react';
import { BookOpen, Compass, Sparkles } from 'lucide-react';
import {
  QURAN_THEMATIC_VERSES,
  QURAN_TOPIC_CATEGORIES,
  SAJDAH_DUA_AND_RULING,
  SAJDAH_TILAWAT_PLACES,
  type QuranTopicCategoryKey,
} from '../data/mushafExtendedData';
import { formatArabicNumber } from '../utils/wirdLogic';

interface MushafTopicsAndSajdahViewProps {
  initialSubTab?: 'topics' | 'sajdah';
  onOpenSurah: (surahNumber: number, ayahNumber?: number) => void;
}

export const MushafTopicsAndSajdahView: React.FC<
  MushafTopicsAndSajdahViewProps
> = ({ initialSubTab = 'topics', onOpenSurah }) => {
  const [subTab, setSubTab] = useState<'topics' | 'sajdah'>(initialSubTab);
  const [activeTopic, setActiveTopic] =
    useState<QuranTopicCategoryKey>('sakinah');

  const activeCategoryMeta = useMemo(
    () =>
      QURAN_TOPIC_CATEGORIES.find((c) => c.key === activeTopic) ??
      QURAN_TOPIC_CATEGORIES[0],
    [activeTopic]
  );

  const topicVerses = useMemo(
    () => QURAN_THEMATIC_VERSES.filter((v) => v.category === activeTopic),
    [activeTopic]
  );

  return (
    <div
      data-testid="mushaf-topics-sajdah-view"
      className="animate-panel-enter space-y-5"
    >
      {/* Clean 2-Way Sub-Tab Switcher */}
      <div className="segmented-track grid grid-cols-2 gap-1.5">
        <button
          type="button"
          data-testid="mushaf-subtab-topics"
          onClick={() => setSubTab('topics')}
          className={`segmented-tab text-xs font-bold ${
            subTab === 'topics' ? 'segmented-tab-active' : ''
          }`}
        >
          <Compass className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>موضوعات قرآنية (٨ أبواب)</span>
        </button>
        <button
          type="button"
          data-testid="mushaf-subtab-sajdah"
          onClick={() => setSubTab('sajdah')}
          className={`segmented-tab text-xs font-bold ${
            subTab === 'sajdah' ? 'segmented-tab-active' : ''
          }`}
        >
          <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>سجدات التلاوة ({formatArabicNumber(SAJDAH_TILAWAT_PLACES.length)})</span>
        </button>
      </div>

      {/* ==================== SUB-TAB 1: THEMATIC QURAN TOPICS ==================== */}
      {subTab === 'topics' && (
        <section className="sanctuary-card space-y-5 rounded-3xl p-5 sm:p-6">
          <div>
            <h2 className="text-lg font-bold text-[#15241F] dark:text-[#F4EFE4]">
              آيات مختارة بحسب حاجة القلب والموضوع
            </h2>
            <p className="mt-0.5 text-xs text-[#586A63] dark:text-[#98ACA5]">
              {formatArabicNumber(QURAN_TOPIC_CATEGORIES.length)} أبواب موضوعية ·{' '}
              {formatArabicNumber(QURAN_THEMATIC_VERSES.length)} آية مع لفتة تدبّر وانتقال مباشر للمصحف
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {QURAN_TOPIC_CATEGORIES.map((cat) => {
              const active = cat.key === activeTopic;
              return (
                <button
                  key={cat.key}
                  type="button"
                  data-testid={`topic-cat-${cat.key}`}
                  onClick={() => setActiveTopic(cat.key)}
                  className={`min-h-[38px] rounded-xl border px-3 text-xs font-bold transition-colors ${
                    active
                      ? 'border-[#124E39] bg-[#124E39] text-white dark:border-[#E5C66F] dark:bg-[#E5C66F] dark:text-[#081311]'
                      : 'btn-secondary'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          <div className="rounded-2xl border border-[#D4AF37]/30 bg-[#FBF7EC] px-4 py-3 text-xs text-[#124E39] dark:bg-[#0B1916] dark:text-[#E9CE78]">
            <span className="font-bold">{activeCategoryMeta.label}: </span>
            <span className="text-[#4E6059] dark:text-[#C5D1CC]">
              {activeCategoryMeta.description}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {topicVerses.map((item) => (
              <article
                key={item.id}
                data-testid={`topic-verse-${item.id}`}
                className="flex flex-col justify-between rounded-2xl border border-[#E6DEC8] bg-[#FBF8F1] p-4 dark:border-white/10 dark:bg-[#0B1815]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-[#124E39] dark:text-[#E5C66F]">
                    <span>
                      سورة {item.surahName} — الآية{' '}
                      {formatArabicNumber(item.ayahNumber)}
                    </span>
                  </div>
                  <p className="font-quran mt-2.5 text-lg leading-[2.05] text-[#15241F] dark:text-[#F4EFE4]">
                    ﴿{item.verseText}﴾
                  </p>
                  <p className="mt-2.5 rounded-xl border border-[#D4AF37]/20 bg-white px-3 py-2 text-xs leading-[1.8] text-[#4E6059] dark:bg-[#10211D] dark:text-[#C5D1CC]">
                    {item.reflection}
                  </p>
                </div>

                <div className="mt-3 flex justify-end">
                  <button
                    type="button"
                    onClick={() => onOpenSurah(item.surahNumber, item.ayahNumber)}
                    className="btn-secondary inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold"
                  >
                    <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>افتح في المصحف</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* ==================== SUB-TAB 2: 15 SAJDAT AL-TILAWAH ==================== */}
      {subTab === 'sajdah' && (
        <section
          data-testid="sajdah-directory-section"
          className="space-y-5"
        >
          {/* Authentic Dua & Fiqh Ruling Card */}
          <div className="sanctuary-card rounded-3xl border border-[#D4AF37]/40 p-5 sm:p-6">
            <h2 className="text-lg font-bold text-[#124E39] dark:text-[#E5C66F]">
              ۩ {SAJDAH_DUA_AND_RULING.title}
            </h2>
            <p className="font-quran mt-3 rounded-2xl border border-[#D4AF37]/30 bg-[#FBF7EC] p-4 text-lg leading-[2.1] text-[#15241F] dark:bg-[#0B1916] dark:text-[#F4EFE4]">
              «{SAJDAH_DUA_AND_RULING.dua}»
            </p>
            <p className="mt-2.5 text-xs font-semibold text-[#124E39] dark:text-[#E9CE78]">
              أو يقول في سجوده: {SAJDAH_DUA_AND_RULING.shortTasbih}
            </p>
            <p className="mt-2 text-xs leading-[1.85] text-[#4E6059] dark:text-[#C5D1CC]">
              {SAJDAH_DUA_AND_RULING.ruling}
            </p>
          </div>

          {/* 15 Sajdah Places Grid */}
          <div className="sanctuary-card rounded-3xl p-5 sm:p-6">
            <div className="mb-4">
              <h3 className="text-base font-bold text-[#15241F] dark:text-[#F4EFE4]">
                فهرس سجدات التلاوة الـ {formatArabicNumber(SAJDAH_TILAWAT_PLACES.length)} في القرآن الكريم
              </h3>
              <p className="mt-0.5 text-xs text-[#586A63] dark:text-[#98ACA5]">
                اضغط على أي موضع للقفز مباشرة إلى آية السجدة داخل سورتها
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {SAJDAH_TILAWAT_PLACES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  data-testid={`sajdah-place-${item.surahNumber}-${item.ayahNumber}`}
                  onClick={() => onOpenSurah(item.surahNumber, item.ayahNumber)}
                  className="flex flex-col justify-between rounded-2xl border border-[#E6DEC8] bg-[#FBF8F1] p-4 text-right transition-all hover:border-[#D4AF37]/70 hover:bg-[#F3EDE0] dark:border-white/10 dark:bg-[#0B1815] dark:hover:bg-[#11241F]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2">
                        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#D4AF37]/18 text-xs font-bold text-[#8C6A10] tabular-nums dark:text-[#E5C66F]">
                          {formatArabicNumber(item.id)}
                        </span>
                        <span className="text-sm font-bold text-[#15241F] dark:text-[#F4EFE4]">
                          سورة {item.surahName}
                        </span>
                      </span>
                      <span className="text-[11px] font-bold text-[#124E39] tabular-nums dark:text-[#E5C66F]">
                        آية {formatArabicNumber(item.ayahNumber)}
                      </span>
                    </div>
                    <p className="font-quran mt-2 text-base leading-[1.95] text-[#15241F] dark:text-[#F4EFE4]">
                      {item.verseExcerpt}
                    </p>
                  </div>

                  <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-[#E6DEC8]/70 pt-2 text-[11px] text-[#586A63] tabular-nums dark:border-white/10 dark:text-[#98ACA5]">
                    <span className="truncate">{item.note}</span>
                    <span className="shrink-0 font-semibold">
                      ج {formatArabicNumber(item.juz)} · ص{' '}
                      {formatArabicNumber(item.page)}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
