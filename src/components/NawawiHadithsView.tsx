import React, { useMemo, useState } from 'react';
import {
  BookOpenCheck,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  ScrollText,
  Search,
} from 'lucide-react';
import { NAWAWI_HADITHS } from '../data/nawawiHadithsData';
import { normalizeArabicForSearch } from '../utils/islamicToolsLogic';
import { formatArabicNumber } from '../utils/wirdLogic';
import { WhatsAppShareButton } from './WhatsAppShareButton';

interface NawawiHadithsViewProps {
  studiedHadithIds: number[];
  onToggleStudiedHadith: (hadithNumber: number) => void;
}

type NawawiFilter = 'all' | 'unstudied' | 'studied';

export const NawawiHadithsView: React.FC<NawawiHadithsViewProps> = ({
  studiedHadithIds,
  onToggleStudiedHadith,
}) => {
  const [filter, setFilter] = useState<NawawiFilter>('all');
  const [search, setSearch] = useState('');
  const [expandedNum, setExpandedNum] = useState<number | null>(1);
  const [copiedNum, setCopiedNum] = useState<number | null>(null);

  const studiedSet = useMemo(() => new Set(studiedHadithIds), [studiedHadithIds]);
  const studiedCount = studiedSet.size;
  const totalCount = NAWAWI_HADITHS.length;
  const pct = totalCount > 0 ? Math.round((studiedCount / totalCount) * 100) : 0;

  const filtered = useMemo(() => {
    const q = normalizeArabicForSearch(search);
    return NAWAWI_HADITHS.filter((h) => {
      if (filter === 'studied' && !studiedSet.has(h.number)) return false;
      if (filter === 'unstudied' && studiedSet.has(h.number)) return false;
      if (!q) return true;
      const hay = normalizeArabicForSearch(
        `${h.number} ${h.title} ${h.text} ${h.narrator} ${h.explanation}`
      );
      return hay.includes(q);
    });
  }, [filter, search, studiedSet]);

  const handleCopy = async (num: number, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedNum(num);
      window.setTimeout(() => setCopiedNum(null), 1600);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <section
      data-testid="nawawi-hadiths-view"
      className="sanctuary-card animate-panel-enter space-y-5 rounded-3xl p-5 sm:p-6"
    >
      {/* Header & Progress */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E5DEC9]/75 pb-4 dark:border-white/10">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2.5">
            <span className="icon-tile h-9 w-9 shrink-0">
              <ScrollText className="h-4.5 w-4.5" aria-hidden="true" />
            </span>
            <h2 className="text-lg font-bold text-[#16221E] sm:text-xl dark:text-[#F3EFE6]">
              الأربعون النووية الكاملة ({formatArabicNumber(totalCount)} حديثاً)
            </h2>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-[#5B6B65] sm:text-sm dark:text-[#9EB0AA]">
            أعظم جوامع كلم النبي ﷺ في أصول الدين والأخلاق وتزكية النفس، مرتّبة بالشرح الميسّر والفوائد العملية مع متابعة دراستك لكل حديث.
          </p>
        </div>

        <div className="text-left">
          <p className="text-xs text-[#5B6B65] dark:text-[#9EB0AA]">المُتعلَّم</p>
          <p
            data-testid="nawawi-studied-count"
            className="text-xl font-bold text-[#14533D] tabular-nums dark:text-[#D4AF37]"
          >
            {formatArabicNumber(studiedCount)} / {formatArabicNumber(totalCount)}
          </p>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="h-2 w-full overflow-hidden rounded-full bg-[#EAE4D8] dark:bg-[#0A1412]">
        <div
          className="h-full rounded-full bg-[#14533D] transition-[width] duration-200 dark:bg-[#D4AF37]"
          style={{ width: `${pct}%` }}
        />
      </div>

      {/* Search & Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { key: 'all', label: `الكل (${formatArabicNumber(totalCount)})` },
              {
                key: 'unstudied',
                label: `لم أدرسها (${formatArabicNumber(totalCount - studiedCount)})`,
              },
              {
                key: 'studied',
                label: `أتممت دراستها (${formatArabicNumber(studiedCount)})`,
              },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key)}
              className={`min-h-[40px] rounded-xl px-3.5 text-xs font-bold whitespace-nowrap transition-colors ${
                filter === tab.key
                  ? 'bg-[#14533D] text-white dark:bg-[#D4AF37] dark:text-[#0A1412]'
                  : 'border border-[#E5DEC9] bg-[#FAF8F5] text-[#5B6B65] hover:text-[#16221E] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#9EB0AA]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-[#5B6B65] dark:text-[#9EB0AA]"
            aria-hidden="true"
          />
          <input
            type="search"
            data-testid="nawawi-search-input"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ابحث في متن أو عنوان الحديث..."
            aria-label="ابحث في الأربعين النووية"
            className="min-h-[44px] w-full rounded-2xl border border-[#E5DEC9] bg-[#FAF8F5] pr-10 pl-4 text-sm text-[#16221E] focus-visible:outline-2 focus-visible:outline-[#D4AF37] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#F3EFE6]"
          />
        </div>
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl bg-[#FAF8F5] p-8 text-center text-sm text-[#5B6B65] dark:bg-[#0A1412] dark:text-[#9EB0AA]">
          لا يوجد حديث مطابق لبحثك أو الفلتر المختار حالياً.
        </div>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((hadith) => {
            const isOpen = expandedNum === hadith.number;
            const isStudied = studiedSet.has(hadith.number);
            const shareText = [
              `📜 الحديث ${formatArabicNumber(hadith.number)} من الأربعين النووية: ${hadith.title}`,
              '',
              `«${hadith.text}»`,
              `— الراوي: ${hadith.narrator} (${hadith.source})`,
              '',
              `✨ المعنى الميسّر: ${hadith.explanation}`,
              '',
              'من تطبيق وِرد',
            ].join('\n');

            return (
              <article
                key={hadith.number}
                className={`rounded-2xl border transition-colors ${
                  isOpen
                    ? 'border-[#D4AF37]/45 bg-[#FAF8F5] dark:bg-[#0A1412]/80'
                    : 'border-[#E5DEC9] bg-white dark:border-white/10 dark:bg-[#0F1B18]'
                }`}
              >
                <button
                  type="button"
                  data-testid={`nawawi-row-${hadith.number}`}
                  aria-expanded={isOpen}
                  onClick={() => setExpandedNum(isOpen ? null : hadith.number)}
                  className="flex min-h-[58px] w-full items-center justify-between gap-3 px-4 py-3 text-right"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold tabular-nums ${
                        isStudied
                          ? 'bg-[#2E9E6B]/16 text-[#14533D] dark:text-[#4AD295]'
                          : 'bg-[#14533D]/10 text-[#14533D] dark:bg-[#D4AF37]/15 dark:text-[#E9CE78]'
                      }`}
                    >
                      {isStudied ? (
                        <Check className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        formatArabicNumber(hadith.number)
                      )}
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-[#16221E] sm:text-base dark:text-[#F3EFE6]">
                        {hadith.title}
                      </h3>
                      <p className="mt-0.5 text-xs text-[#5B6B65] dark:text-[#9EB0AA]">
                        {hadith.narrator} · {hadith.source}
                      </p>
                    </div>
                  </div>
                  {isOpen ? (
                    <ChevronUp className="h-5 w-5 shrink-0 text-[#5B6B65] dark:text-[#9EB0AA]" />
                  ) : (
                    <ChevronDown className="h-5 w-5 shrink-0 text-[#5B6B65] dark:text-[#9EB0AA]" />
                  )}
                </button>

                {isOpen && (
                  <div className="animate-panel-enter space-y-4 border-t border-[#E5DEC9]/75 px-4 pt-4 pb-5 sm:px-5 dark:border-white/10">
                    <div className="rounded-2xl border border-[#D4AF37]/30 bg-white px-4 py-3.5 dark:bg-[#101F1C]">
                      <p className="font-quran text-lg leading-[2] text-[#16221E] sm:text-xl dark:text-[#E9CE78]">
                        «{hadith.text}»
                      </p>
                      <p className="mt-2 text-xs font-semibold text-[#586A63] dark:text-[#98ACA5]">
                        عن {hadith.narrator} — {hadith.source}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs font-bold text-[#14533D] dark:text-[#E5C66F]">
                        الشرح الميسّر
                      </p>
                      <p className="mt-1 text-sm leading-[1.9] text-[#16221E] dark:text-[#E6EAE8]">
                        {hadith.explanation}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs font-bold text-[#586A63] dark:text-[#98ACA5]">
                        ماذا تعمل بهذا الحديث اليوم؟
                      </p>
                      <ul className="mt-1.5 space-y-1.5 text-xs leading-relaxed text-[#16221E] sm:text-sm dark:text-[#D9E2DE]">
                        {hadith.takeaways.map((item, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="font-bold text-[#14533D] dark:text-[#D4AF37]">
                              •
                            </span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <button
                        type="button"
                        data-testid={`nawawi-study-toggle-${hadith.number}`}
                        onClick={() => onToggleStudiedHadith(hadith.number)}
                        className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold ${
                          isStudied
                            ? 'bg-[#2E9E6B]/16 text-[#124E39] dark:text-[#4AD295]'
                            : 'btn-primary'
                        }`}
                      >
                        <BookOpenCheck className="h-4 w-4" aria-hidden="true" />
                        <span>
                          {isStudied
                            ? 'أتممت دراسة الحديث ✓'
                            : 'تحديد الحديث كمُتقن'}
                        </span>
                      </button>

                      <div className="flex items-center gap-2">
                        <WhatsAppShareButton
                          variant="compact"
                          label="واتساب"
                          ariaLabel={`مشاركة الحديث ${hadith.number} على واتساب`}
                          text={shareText}
                        />
                        <button
                          type="button"
                          onClick={() => void handleCopy(hadith.number, shareText)}
                          className="btn-secondary inline-flex min-h-[36px] items-center gap-1.5 rounded-xl px-3 text-xs font-semibold"
                        >
                          {copiedNum === hadith.number ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-[#2E9E6B]" />
                              <span>تم النسخ</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              <span>نسخ</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
