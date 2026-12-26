import React, { useMemo, useState } from 'react';
import { BookOpenCheck, Check, Copy, HeartHandshake, Search } from 'lucide-react';
import {
  ADAB_CATEGORIES,
  ADAB_MUSLIM_ITEMS,
  type AdabCategoryKey,
} from '../data/adabMuslimData';
import { normalizeArabicForSearch } from '../utils/islamicToolsLogic';
import { formatArabicNumber } from '../utils/wirdLogic';
import { WhatsAppShareButton } from './WhatsAppShareButton';

interface AdabMuslimViewProps {
  readAdabIds: string[];
  onToggleReadAdab: (adabId: string) => void;
  initialCategory?: AdabCategoryKey | 'all';
}

export const AdabMuslimView: React.FC<AdabMuslimViewProps> = ({
  readAdabIds,
  onToggleReadAdab,
  initialCategory = 'all',
}) => {
  const [category, setCategory] = useState<AdabCategoryKey | 'all'>(
    initialCategory
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const readSet = useMemo(() => new Set(readAdabIds), [readAdabIds]);

  const items = useMemo(() => {
    const q = normalizeArabicForSearch(searchQuery);
    return ADAB_MUSLIM_ITEMS.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (!q) return true;
      const hay = normalizeArabicForSearch(
        `${item.title} ${item.summary} ${item.practices.join(' ')} ${item.evidence}`
      );
      return hay.includes(q);
    });
  }, [category, searchQuery]);

  const totalRead = ADAB_MUSLIM_ITEMS.filter((i) => readSet.has(i.id)).length;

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
      data-testid="adab-muslim-view"
      aria-labelledby="adab-muslim-heading"
      className="sanctuary-card animate-panel-enter rounded-3xl p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-[#14533D] dark:text-[#D4AF37]">
            <HeartHandshake className="h-5 w-5" aria-hidden="true" />
            <h2
              id="adab-muslim-heading"
              className="text-lg font-bold text-[#15241F] dark:text-[#F4EFE4]"
            >
              موسوعة آداب المسلم في اليوم والليلة
            </h2>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-[#586A63] dark:text-[#98ACA5]">
            آداب الطعام والنوم والمسجد والوالدين والجار واللسان والسفر والهاتف — أتممت{' '}
            {formatArabicNumber(totalRead)} من{' '}
            {formatArabicNumber(ADAB_MUSLIM_ITEMS.length)} باباً عملياً.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-[#586A63] dark:text-[#98ACA5]"
            aria-hidden="true"
          />
          <input
            type="search"
            data-testid="adab-search-input"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ابحث مثل: الغضب، الجار، الهاتف، النوم..."
            aria-label="ابحث في موسوعة آداب المسلم"
            className="min-h-[44px] w-full rounded-2xl border border-[#E5DEC9] bg-[#FAF8F5] pr-10 pl-4 text-xs text-[#15241F] focus-visible:outline-2 focus-visible:outline-[#D4AF37] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#F4EFE4]"
          />
        </div>
      </div>

      {/* Category Filter Buttons */}
      <div className="mt-4 flex flex-wrap gap-1.5">
        {ADAB_CATEGORIES.map((cat) => (
          <button
            key={cat.key}
            type="button"
            data-testid={`adab-cat-${cat.key}`}
            onClick={() => setCategory(cat.key)}
            className={`min-h-[38px] rounded-xl px-3 text-xs font-semibold whitespace-nowrap transition-colors ${
              category === cat.key
                ? 'bg-[#14533D] text-white dark:bg-[#D4AF37] dark:text-[#0A1412]'
                : 'border border-[#E5DEC9] bg-[#FAF8F5] text-[#586A63] hover:text-[#15241F] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#98ACA5]'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {items.length === 0 ? (
        <p className="mt-6 rounded-2xl bg-[#FAF8F5] p-6 text-center text-xs text-[#586A63] dark:bg-[#0A1412] dark:text-[#98ACA5]">
          لا يوجد باب مطابق للبحث حالياً.
        </p>
      ) : (
        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          {items.map((item) => {
            const isRead = readSet.has(item.id);
            const sharePayload = [
              `🌿 من آداب المسلم: ${item.title}`,
              item.summary,
              '',
              ...item.practices.map((p, idx) => `${idx + 1}. ${p}`),
              '',
              `📖 الدليل: ${item.evidence} (${item.evidenceSource})`,
              '— تطبيق وِرد',
            ].join('\n');

            return (
              <article
                key={item.id}
                className={`flex flex-col justify-between rounded-2xl border p-4 transition-colors ${
                  isRead
                    ? 'border-[#2E9E6B]/40 bg-[#2E9E6B]/6'
                    : 'border-[#E5DEC9] bg-[#FAF8F5] dark:border-white/10 dark:bg-[#0A1412]/70'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-bold text-[#15241F] dark:text-[#F4EFE4]">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-xs text-[#586A63] dark:text-[#98ACA5]">
                        {item.summary}
                      </p>
                    </div>
                    <button
                      type="button"
                      data-testid={`adab-read-toggle-${item.id}`}
                      aria-pressed={isRead}
                      aria-label={isRead ? `تمت قراءة ${item.title}` : `تحديد ${item.title} كمقروء`}
                      onClick={() => onToggleReadAdab(item.id)}
                      className={`flex min-h-[38px] min-w-[38px] shrink-0 items-center justify-center rounded-xl transition-colors ${
                        isRead
                          ? 'bg-[#2E9E6B] text-white'
                          : 'border border-[#E5DEC9] bg-white text-[#14533D] dark:border-white/15 dark:bg-[#111F1C] dark:text-[#E9CE78]'
                      }`}
                    >
                      <BookOpenCheck className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>

                  <ul className="mt-3 space-y-1.5 text-xs leading-relaxed text-[#253630] dark:text-[#D5DFDB]">
                    {item.practices.map((p, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="font-bold text-[#14533D] tabular-nums dark:text-[#E9CE78]">
                          {formatArabicNumber(idx + 1)}.
                        </span>
                        <span>{p}</span>
                      </li>
                    ))}
                  </ul>

                  <p className="mt-3 rounded-xl border border-[#D4AF37]/25 bg-white px-3 py-2 text-xs leading-relaxed text-[#14533D] dark:bg-[#111F1C] dark:text-[#E9CE78]">
                    <strong>الدليل:</strong> {item.evidence}{' '}
                    <span className="text-[#586A63] dark:text-[#98ACA5]">
                      ({item.evidenceSource})
                    </span>
                  </p>
                </div>

                <div className="mt-3 flex items-center justify-end gap-2 border-t border-[#E5DEC9]/60 pt-2.5 dark:border-white/10">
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
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
