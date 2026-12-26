import React, { useMemo, useState } from 'react';
import { BookOpenCheck, Check, Copy, Search, Sparkles } from 'lucide-react';
import {
  GEM_SHELVES,
  HADITH_GEMS_ITEMS,
  type GemShelfKey,
} from '../data/hadithGemsAndShamailData';
import { normalizeArabicForSearch } from '../utils/islamicToolsLogic';
import { formatArabicNumber } from '../utils/wirdLogic';
import { WhatsAppShareButton } from './WhatsAppShareButton';

interface HadithGemsViewProps {
  readGemsIds: string[];
  onToggleReadGem: (gemId: string) => void;
  initialShelf?: GemShelfKey;
}

export const HadithGemsView: React.FC<HadithGemsViewProps> = ({
  readGemsIds,
  onToggleReadGem,
  initialShelf = 'qudsi',
}) => {
  const [shelf, setShelf] = useState<GemShelfKey>(initialShelf);
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const readSet = useMemo(() => new Set(readGemsIds), [readGemsIds]);
  const activeShelfMeta =
    GEM_SHELVES.find((s) => s.key === shelf) ?? GEM_SHELVES[0];

  const items = useMemo(() => {
    const q = normalizeArabicForSearch(searchQuery);
    return HADITH_GEMS_ITEMS.filter((item) => {
      if (!q && item.shelf !== shelf) return false;
      if (!q) return true;
      const hay = normalizeArabicForSearch(
        `${item.title} ${item.topic} ${item.arabicText} ${item.explanation} ${item.practicalTakeaway}`
      );
      return hay.includes(q);
    });
  }, [shelf, searchQuery]);

  const totalRead = HADITH_GEMS_ITEMS.filter((i) => readSet.has(i.id)).length;

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // Ignore
    }
  };

  return (
    <section
      data-testid="hadith-gems-view"
      aria-labelledby="hadith-gems-heading"
      className="sanctuary-card animate-panel-enter rounded-3xl p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-[#14533D] dark:text-[#D4AF37]">
            <Sparkles className="h-5 w-5" aria-hidden="true" />
            <h2
              id="hadith-gems-heading"
              className="text-lg font-bold text-[#15241F] dark:text-[#F4EFE4]"
            >
              الأحاديث القدسية ورياض الصالحين والشمائل المحمدية
            </h2>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-[#586A63] dark:text-[#98ACA5]">
            {activeShelfMeta.subtitle} — قرأت {formatArabicNumber(totalRead)} من{' '}
            {formatArabicNumber(HADITH_GEMS_ITEMS.length)} جوهرة موثقة.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-[#586A63] dark:text-[#98ACA5]"
            aria-hidden="true"
          />
          <input
            type="search"
            data-testid="gems-search-input"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ابحث في القدسية ورياض الصالحين..."
            aria-label="ابحث في الأحاديث القدسية ورياض الصالحين والشمائل"
            className="min-h-[44px] w-full rounded-2xl border border-[#E5DEC9] bg-[#FAF8F5] pr-10 pl-4 text-xs text-[#15241F] focus-visible:outline-2 focus-visible:outline-[#D4AF37] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#F4EFE4]"
          />
        </div>
      </div>

      {/* 3-Shelf Switcher */}
      <div
        role="tablist"
        aria-label="رفوف الأحاديث والشمائل"
        className="segmented-track mt-4 grid grid-cols-1 gap-1 sm:grid-cols-3"
      >
        {GEM_SHELVES.map((s) => {
          const countInShelf = HADITH_GEMS_ITEMS.filter(
            (i) => i.shelf === s.key
          ).length;
          const isSelected = shelf === s.key;
          return (
            <button
              key={s.key}
              type="button"
              role="tab"
              data-testid={`gems-shelf-${s.key}`}
              aria-selected={isSelected}
              onClick={() => {
                setShelf(s.key);
                setSearchQuery('');
              }}
              className={`segmented-tab text-xs font-bold ${
                isSelected ? 'segmented-tab-active' : ''
              }`}
            >
              <span>{s.label}</span>
              <span className="opacity-75 tabular-nums">
                ({formatArabicNumber(countInShelf)})
              </span>
            </button>
          );
        })}
      </div>

      {/* Cards List */}
      {items.length === 0 ? (
        <p className="mt-6 rounded-2xl bg-[#FAF8F5] p-6 text-center text-xs text-[#586A63] dark:bg-[#0A1412] dark:text-[#98ACA5]">
          لا توجد نتائج مطابقة لبحثك؛ جرّب كلمة مثل «الرحمة» أو «التواضع» أو «التوبة».
        </p>
      ) : (
        <div className="mt-5 space-y-3.5">
          {items.map((item) => {
            const isRead = readSet.has(item.id);
            const sharePayload = [
              `✨ ${item.title}`,
              '',
              item.arabicText,
              `(${item.source})`,
              '',
              `📌 المعنى: ${item.explanation}`,
              `🌿 العمل: ${item.practicalTakeaway}`,
              '',
              'من «زاد العلم الشرعي» — تطبيق وِرد',
            ].join('\n');

            return (
              <article
                key={item.id}
                className={`rounded-2xl border p-4 sm:p-5 transition-colors ${
                  isRead
                    ? 'border-[#2E9E6B]/40 bg-[#2E9E6B]/6'
                    : 'border-[#E5DEC9] bg-[#FAF8F5] dark:border-white/10 dark:bg-[#0A1412]/70'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-[#15241F] sm:text-base dark:text-[#F4EFE4]">
                      {item.title}
                    </h3>
                    <p className="mt-0.5 text-[11px] font-semibold text-[#586A63] dark:text-[#98ACA5]">
                      {item.topic} · {item.source}
                    </p>
                  </div>

                  <button
                    type="button"
                    data-testid={`gem-read-toggle-${item.id}`}
                    aria-pressed={isRead}
                    onClick={() => onToggleReadGem(item.id)}
                    className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3 text-xs font-bold transition-colors ${
                      isRead
                        ? 'bg-[#2E9E6B] text-white'
                        : 'border border-[#E5DEC9] bg-white text-[#14533D] dark:border-white/15 dark:bg-[#111F1C] dark:text-[#E9CE78]'
                    }`}
                  >
                    <BookOpenCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{isRead ? 'تمت القراءة ✓' : 'تحديد كمقروء'}</span>
                  </button>
                </div>

                <p className="font-quran mt-3 rounded-2xl border border-[#D4AF37]/25 bg-white px-4 py-3 text-lg leading-[2] text-[#15241F] dark:bg-[#111F1C] dark:text-[#E9CE78]">
                  {item.arabicText}
                </p>

                <p className="mt-3 text-xs leading-relaxed text-[#344640] sm:text-sm dark:text-[#D5DFDB]">
                  {item.explanation}
                </p>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#E5DEC9]/70 pt-3 dark:border-white/10">
                  <p className="flex-1 text-xs font-semibold text-[#14533D] dark:text-[#4AD295]">
                    تطبيق اليوم: {item.practicalTakeaway}
                  </p>
                  <div className="flex items-center gap-2">
                    <WhatsAppShareButton
                      variant="compact"
                      label="واتساب"
                      ariaLabel={`مشاركة ${item.title} على واتساب`}
                      text={sharePayload}
                    />
                    <button
                      type="button"
                      onClick={() => void handleCopy(item.id, sharePayload)}
                      className="btn-secondary inline-flex min-h-[36px] items-center gap-1 rounded-xl px-3 text-xs font-semibold"
                    >
                      {copiedId === item.id ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#2E9E6B]" />
                          <span>نُسخ</span>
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
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
