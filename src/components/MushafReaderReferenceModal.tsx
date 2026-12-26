import React, { useMemo, useState } from 'react';
import { BookMarked, BookOpen, Search, Sparkles, X } from 'lucide-react';
import {
  GHARIB_QURAN_GLOSSARY,
  TAJWEED_ESSENTIALS,
  WAQF_SIGNS,
} from '../data/mushafReaderReferenceData';
import { normalizeArabicForSearch } from '../utils/islamicToolsLogic';
import { formatArabicNumber } from '../utils/wirdLogic';

interface MushafReaderReferenceModalProps {
  open: boolean;
  onClose: () => void;
  initialTab?: 'waqf' | 'tajweed' | 'gharib';
}

export const MushafReaderReferenceModal: React.FC<
  MushafReaderReferenceModalProps
> = ({ open, onClose, initialTab = 'waqf' }) => {
  const [activeTab, setActiveTab] = useState<'waqf' | 'tajweed' | 'gharib'>(
    initialTab
  );
  const [query, setQuery] = useState('');

  const filteredGharib = useMemo(() => {
    const q = normalizeArabicForSearch(query);
    if (!q) return GHARIB_QURAN_GLOSSARY;
    return GHARIB_QURAN_GLOSSARY.filter(
      (item) =>
        normalizeArabicForSearch(item.word).includes(q) ||
        normalizeArabicForSearch(item.meaning).includes(q) ||
        normalizeArabicForSearch(item.surahRef).includes(q)
    );
  }, [query]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="مرجع القارئ — علامات الوقف والتجويد وغريب القرآن"
      data-testid="mushaf-reader-reference-modal"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl border border-[#E6DEC8] bg-[#FAF6EC] shadow-2xl sm:rounded-3xl dark:border-[#E2C675]/20 dark:bg-[#0B1714]">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-[#E6DEC8] px-5 py-4 dark:border-white/10">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="icon-tile h-10 w-10 shrink-0">
              <BookMarked className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2 className="text-base font-bold text-[#15241F] sm:text-lg dark:text-[#F4EFE4]">
                مرجع القارئ (الوقف والتجويد وغريب القرآن)
              </h2>
              <p className="text-xs text-[#586A63] dark:text-[#98ACA5]">
                دليل عملي سريع يعمل أوفلاين بالكامل أثناء التلاوة
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق مرجع القارئ"
            data-testid="close-reader-ref-modal"
            className="btn-secondary flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* 3 Segmented Tabs */}
        <div className="px-5 pt-3.5">
          <div className="segmented-track grid grid-cols-3 gap-1">
            <button
              type="button"
              data-testid="ref-tab-waqf"
              onClick={() => setActiveTab('waqf')}
              className={`segmented-tab !min-h-[40px] !px-2 text-xs font-bold ${
                activeTab === 'waqf' ? 'segmented-tab-active' : ''
              }`}
            >
              علامات الوقف
            </button>
            <button
              type="button"
              data-testid="ref-tab-tajweed"
              onClick={() => setActiveTab('tajweed')}
              className={`segmented-tab !min-h-[40px] !px-2 text-xs font-bold ${
                activeTab === 'tajweed' ? 'segmented-tab-active' : ''
              }`}
            >
              أحكام التجويد
            </button>
            <button
              type="button"
              data-testid="ref-tab-gharib"
              onClick={() => setActiveTab('gharib')}
              className={`segmented-tab !min-h-[40px] !px-2 text-xs font-bold ${
                activeTab === 'gharib' ? 'segmented-tab-active' : ''
              }`}
            >
              غريب القرآن
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
          {activeTab === 'waqf' && (
            <div className="space-y-3">
              {WAQF_SIGNS.map((sign) => (
                <article
                  key={sign.id}
                  className="rounded-2xl border border-[#E6DEC8] bg-white p-4 dark:border-white/10 dark:bg-[#10211D]"
                >
                  <div className="flex items-start gap-3">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#D4AF37]/40 bg-[#D4AF37]/12 font-quran text-2xl font-bold text-[#124E39] dark:text-[#E9CE78]">
                      {sign.symbol}
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm font-bold text-[#15241F] dark:text-[#F4EFE4]">
                        {sign.name}
                      </h3>
                      <p className="mt-1 text-xs font-semibold leading-relaxed text-[#124E39] dark:text-[#6EE7A8]">
                        {sign.rule}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-[#586A63] dark:text-[#98ACA5]">
                        {sign.meaning}
                      </p>
                      <p className="mt-2 rounded-xl bg-[#FBF8F1] px-3 py-2 font-quran text-sm leading-[1.9] text-[#15241F] dark:bg-[#0B1714] dark:text-[#F4EFE4]">
                        {sign.example}
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          {activeTab === 'tajweed' && (
            <div className="space-y-3">
              {TAJWEED_ESSENTIALS.map((rule) => (
                <article
                  key={rule.id}
                  className="rounded-2xl border border-[#E6DEC8] bg-white p-4 dark:border-white/10 dark:bg-[#10211D]"
                >
                  <div className="flex items-center gap-2">
                    <Sparkles
                      className="h-4 w-4 shrink-0 text-[#C9A033]"
                      aria-hidden="true"
                    />
                    <h3 className="text-sm font-bold text-[#15241F] dark:text-[#F4EFE4]">
                      {rule.title}
                    </h3>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#586A63] dark:text-[#98ACA5]">
                    {rule.summary}
                  </p>
                  <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-[#15241F] dark:text-[#E6E2D6]">
                    {rule.lettersOrTypes.map((line, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#2E9E6B] dark:bg-[#E5C66F]" />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-2.5 rounded-xl border border-[#D4AF37]/25 bg-[#FBF7EC] px-3 py-2 text-xs leading-relaxed text-[#124E39] dark:bg-[#0B1714] dark:text-[#E9CE78]">
                    <span className="font-bold">تنبيه عملي: </span>
                    {rule.practicalTip}
                  </div>
                  <p className="mt-2 font-quran text-sm text-[#15241F] dark:text-[#F4EFE4]">
                    {rule.example}
                  </p>
                </article>
              ))}
            </div>
          )}

          {activeTab === 'gharib' && (
            <div className="space-y-3">
              <div className="relative">
                <Search
                  className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#586A63] dark:text-[#98ACA5]"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  data-testid="gharib-search-input"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="ابحث بكلمة قرآنية أو اسم سورة (مثل: الصمد، الكهف، الملك)..."
                  className="min-h-[44px] w-full rounded-xl border border-[#E4DAC2] bg-white pr-9 pl-16 text-sm text-[#15241F] dark:border-white/15 dark:bg-[#10211D] dark:text-[#F4EFE4]"
                />
                {query.trim() && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    className="absolute top-1/2 left-2.5 -translate-y-1/2 rounded-lg px-2 py-1 text-xs font-bold text-[#124E39] hover:bg-black/5 dark:text-[#E5C66F] dark:hover:bg-white/10"
                  >
                    مسح
                  </button>
                )}
              </div>

              <p className="text-xs text-[#586A63] tabular-nums dark:text-[#98ACA5]">
                عرض {formatArabicNumber(filteredGharib.length)} من{' '}
                {formatArabicNumber(GHARIB_QURAN_GLOSSARY.length)} مفردة قرآنية شائعة
              </p>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {filteredGharib.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-[#E6DEC8] bg-white p-3.5 dark:border-white/10 dark:bg-[#10211D]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-quran text-base font-bold text-[#124E39] dark:text-[#E9CE78]">
                        {item.word}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#586A63] dark:text-[#98ACA5]">
                        <BookOpen className="h-3 w-3" aria-hidden="true" />
                        {item.surahRef}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#15241F] dark:text-[#E6E2D6]">
                      {item.meaning}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
