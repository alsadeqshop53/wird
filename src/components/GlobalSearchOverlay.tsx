import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpLeft, Search, Sparkles, X } from 'lucide-react';
import {
  searchGlobalAppContent,
  type GlobalSearchDestination,
} from '../utils/globalSearchLogic';
import { formatArabicNumber } from '../utils/wirdLogic';

interface GlobalSearchOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectDestination: (destination: GlobalSearchDestination) => void;
}

const SUGGESTED_QUERIES = [
  'الكهف',
  'الطواف',
  'الربا',
  'الرقية',
  'المسافر',
  'الصيام',
  'الغضب',
  'الوالدين',
];

export const GlobalSearchOverlay: React.FC<GlobalSearchOverlayProps> = ({
  isOpen,
  onClose,
  onSelectDestination,
}) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const timer = window.setTimeout(() => inputRef.current?.focus(), 40);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  const results = useMemo(() => searchGlobalAppContent(query, 30), [query]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="البحث الشامل في التطبيق"
      data-testid="global-search-overlay"
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/55 px-4 pb-4 pt-[max(2.5rem,calc(env(safe-area-inset-top)+1.5rem))] backdrop-blur-xs sm:pt-16"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="sanctuary-card flex max-h-[82vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl shadow-2xl">
        {/* Search Input Header */}
        <div className="flex items-center gap-2 border-b border-[#E5DEC9]/80 px-4 py-3.5 dark:border-white/10">
          <Search
            className="h-5 w-5 shrink-0 text-[#14533D] dark:text-[#D4AF37]"
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            type="text"
            data-testid="global-search-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث في المصحف، الأذكار، الرقية، المعاملات، العمرة، الأسئلة..."
            aria-label="ابحث في كل محتوى التطبيق"
            className="min-h-[44px] flex-1 bg-transparent text-sm font-medium text-[#15241F] placeholder:text-[#5B6B65] focus:outline-none dark:placeholder:text-[#98ACA5] dark:text-[#F4EFE4]"
          />
          {query.length > 0 && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="rounded-lg px-2.5 py-1.5 text-xs font-bold text-[#586A63] hover:bg-black/5 dark:text-[#98ACA5] dark:hover:bg-white/10"
            >
              مسح
            </button>
          )}
          <button
            type="button"
            data-testid="global-search-close-btn"
            aria-label="إغلاق البحث الشامل"
            onClick={onClose}
            className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-[#586A63] hover:bg-black/5 dark:text-[#98ACA5] dark:hover:bg-white/10"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Results / Suggestions Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          {query.trim().length < 2 ? (
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#586A63] dark:text-[#98ACA5]">
                <Sparkles className="h-3.5 w-3.5 text-[#D4AF37]" aria-hidden="true" />
                <span>عمليات بحث سريعة مقترحة (يعمل دون إنترنت)</span>
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {SUGGESTED_QUERIES.map((term) => (
                  <button
                    key={term}
                    type="button"
                    data-testid={`global-search-chip-${term}`}
                    onClick={() => setQuery(term)}
                    className="btn-secondary min-h-[40px] rounded-xl px-3.5 text-xs font-bold"
                  >
                    {term}
                  </button>
                ))}
              </div>
              <p className="mt-5 text-xs leading-relaxed text-[#586A63] dark:text-[#98ACA5]">
                يمكنك البحث في ١١٤ سورة، أكثر من ٩٥ ذكرًا، الرقية الشرعية، ١٠ مسارات علمية (تشمل فقه المعاملات)، الأربعون النووية، رياض الصالحين، الشمائل، آداب المسلم، أكثر من ١٠٠ مسألة فقهية، دليل العمرة والحج، وصيدلية القلوب.
              </p>
            </div>
          ) : results.length === 0 ? (
            <div className="rounded-2xl bg-[#FAF8F5] p-8 text-center dark:bg-[#0A1412]">
              <p className="text-sm font-bold text-[#15241F] dark:text-[#F4EFE4]">
                لم نعثر على نتائج مطابقة لـ «{query}»
              </p>
              <p className="mt-1 text-xs text-[#586A63] dark:text-[#98ACA5]">
                جرّب كلمة أبسط مثل «الوضوء» أو «الزكاة» أو «الطواف» أو «الرقية».
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#586A63] tabular-nums dark:text-[#98ACA5]">
                تم العثور على {formatArabicNumber(results.length)} نتيجة — اضغط للانتقال المباشر:
              </p>
              {results.map((res) => (
                <button
                  key={res.id}
                  type="button"
                  data-testid={`global-search-result-${res.id}`}
                  onClick={() => {
                    onSelectDestination(res.destination);
                    setQuery('');
                    onClose();
                  }}
                  className="flex min-h-[54px] w-full items-center justify-between gap-3 rounded-2xl border border-[#E5DEC9] bg-[#FAF8F5] px-4 py-3 text-right transition-colors hover:border-[#D4AF37] dark:border-white/10 dark:bg-[#0A1412]/80"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-bold text-[#14533D] dark:text-[#E9CE78]">
                        {res.categoryLabel}
                      </span>
                      <span className="text-xs font-bold text-[#15241F] dark:text-[#F4EFE4]">
                        {res.title}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-[#586A63] dark:text-[#98ACA5]">
                      {res.snippet}
                    </p>
                  </div>
                  <ArrowUpLeft
                    className="h-4 w-4 shrink-0 text-[#14533D] dark:text-[#D4AF37]"
                    aria-hidden="true"
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
