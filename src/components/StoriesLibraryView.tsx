import React, { useMemo, useState } from 'react';
import {
  BookHeart,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Search,
} from 'lucide-react';
import {
  INSPIRING_STORIES,
  TWENTY_FIVE_PROPHETS,
  type StoryCategoryKey,
} from '../data/prophetsAndCompanionsData';
import { normalizeArabicForSearch } from '../utils/islamicToolsLogic';
import { formatArabicNumber } from '../utils/wirdLogic';
import { WhatsAppShareButton } from './WhatsAppShareButton';

interface StoriesLibraryViewProps {
  readStoryIds: string[];
  onToggleReadStory: (storyId: string) => void;
}

const STORY_CATEGORY_BADGE: Record<StoryCategoryKey, string> = {
  prophets: 'نبي',
  companions: 'صحابي',
  mothers_sahabiyat: 'صحابية',
  scholars_imams: 'إمام',
  quran_parables: 'قرآن',
};

export const StoriesLibraryView: React.FC<StoriesLibraryViewProps> = ({
  readStoryIds,
  onToggleReadStory,
}) => {
  const [category, setCategory] = useState<
    'all' | StoryCategoryKey | 'prophets_25'
  >('all');
  const [search, setSearch] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(
    INSPIRING_STORIES[0]?.id ?? null
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const readSet = useMemo(() => new Set(readStoryIds), [readStoryIds]);
  const readCount = INSPIRING_STORIES.filter((s) => readSet.has(s.id)).length;
  const totalCount = INSPIRING_STORIES.length;
  const pct = totalCount > 0 ? Math.round((readCount / totalCount) * 100) : 0;

  const categoryCounts = useMemo(() => {
    const map: Record<StoryCategoryKey, number> = {
      prophets: 0,
      companions: 0,
      mothers_sahabiyat: 0,
      scholars_imams: 0,
      quran_parables: 0,
    };
    for (const s of INSPIRING_STORIES) {
      map[s.category] += 1;
    }
    return map;
  }, []);

  const filtered = useMemo(() => {
    if (category === 'prophets_25') return [];
    const q = normalizeArabicForSearch(search);
    return INSPIRING_STORIES.filter((s) => {
      if (category !== 'all' && s.category !== category) return false;
      if (!q) return true;
      const hay = normalizeArabicForSearch(
        `${s.name} ${s.title} ${s.eraOrTitle} ${s.story} ${s.memorableQuote}`
      );
      return hay.includes(q);
    });
  }, [category, search]);

  const filteredProphets25 = useMemo(() => {
    const q = normalizeArabicForSearch(search);
    if (!q) return TWENTY_FIVE_PROPHETS;
    return TWENTY_FIVE_PROPHETS.filter((p) =>
      normalizeArabicForSearch(
        `${p.name} ${p.title} ${p.peopleOrPlace} ${p.coreLesson}`
      ).includes(q)
    );
  }, [search]);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <section
      data-testid="stories-library-view"
      className="sanctuary-card animate-panel-enter space-y-5 rounded-3xl p-5 sm:p-6"
    >
      {/* Header & Progress */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E5DEC9]/75 pb-4 dark:border-white/10">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2.5">
            <span className="icon-tile h-9 w-9 shrink-0">
              <BookHeart className="h-4.5 w-4.5" aria-hidden="true" />
            </span>
            <h2 className="text-lg font-bold text-[#16221E] sm:text-xl dark:text-[#F3EFE6]">
              موسوعة السِيَر والقصص والقدوات ({formatArabicNumber(totalCount)} سيرة + الأنبياء الـ ٢٥)
            </h2>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-[#5B6B65] sm:text-sm dark:text-[#9EB0AA]">
            الأنبياء الـ ٢٥ المذكورون في القرآن، الصحابة وأمهات المؤمنين والصحابيات، الأئمة الأربعة وعلماء الأمة، وقصص وأمثال القرآن الكريم.
          </p>
        </div>

        <div className="text-left">
          <p className="text-xs text-[#5B6B65] dark:text-[#9EB0AA]">المقروء</p>
          <p
            data-testid="stories-read-count"
            className="text-xl font-bold text-[#14533D] tabular-nums dark:text-[#D4AF37]"
          >
            {formatArabicNumber(readCount)} / {formatArabicNumber(totalCount)}
          </p>
        </div>
      </div>

      <div className="h-2 w-full overflow-hidden rounded-full bg-[#EAE4D8] dark:bg-[#0A1412]">
        <div
          className="h-full rounded-full bg-[#14533D] transition-[width] duration-200 dark:bg-[#D4AF37]"
          style={{ width: `${pct}%` }}
        />
      </div>

      {/* Category & Search */}
      <div className="space-y-3">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { key: 'all', label: `الكل (${formatArabicNumber(totalCount)})` },
              { key: 'prophets_25', label: 'الأنبياء الـ ٢٥ في القرآن' },
              {
                key: 'prophets',
                label: `قصص الأنبياء (${formatArabicNumber(categoryCounts.prophets)})`,
              },
              {
                key: 'companions',
                label: `الصحابة (${formatArabicNumber(categoryCounts.companions)})`,
              },
              {
                key: 'mothers_sahabiyat',
                label: `أمهات المؤمنين والصحابيات (${formatArabicNumber(categoryCounts.mothers_sahabiyat)})`,
              },
              {
                key: 'scholars_imams',
                label: `الأئمة والعلماء (${formatArabicNumber(categoryCounts.scholars_imams)})`,
              },
              {
                key: 'quran_parables',
                label: `قصص القرآن (${formatArabicNumber(categoryCounts.quran_parables)})`,
              },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              data-testid={`stories-cat-${tab.key}`}
              onClick={() => setCategory(tab.key)}
              className={`min-h-[40px] rounded-xl px-3.5 text-xs font-bold whitespace-nowrap transition-colors ${
                category === tab.key
                  ? 'bg-[#14533D] text-white dark:bg-[#D4AF37] dark:text-[#0A1412]'
                  : 'border border-[#E5DEC9] bg-[#FAF8F5] text-[#5B6B65] hover:text-[#16221E] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#9EB0AA]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-80">
          <Search
            className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-[#5B6B65] dark:text-[#9EB0AA]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ابحث باسم نبي، صحابي، صحابية، إمام، أو قصة..."
            aria-label="ابحث في القصص والسير"
            className="min-h-[44px] w-full rounded-2xl border border-[#E5DEC9] bg-[#FAF8F5] pr-10 pl-4 text-sm text-[#16221E] focus-visible:outline-2 focus-visible:outline-[#D4AF37] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#F3EFE6]"
          />
        </div>
      </div>

      {/* Special Directory: All 25 Prophets in the Quran */}
      {category === 'prophets_25' ? (
        <div
          data-testid="prophets-25-grid"
          className="grid grid-cols-1 gap-3 md:grid-cols-2"
        >
          {filteredProphets25.map((p) => (
            <article
              key={p.number}
              className="rounded-2xl border border-[#E5DEC9] bg-[#FAF8F5] p-4 dark:border-white/10 dark:bg-[#0A1412]/75"
            >
              <div className="flex items-start gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#14533D]/12 text-xs font-bold text-[#14533D] tabular-nums dark:bg-[#D4AF37]/15 dark:text-[#E9CE78]">
                  {formatArabicNumber(p.number)}
                </span>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-[#16221E] sm:text-base dark:text-[#F3EFE6]">
                      {p.name}
                    </h3>
                    <span className="text-xs font-semibold text-[#14533D] dark:text-[#E9CE78]">
                      ذُكر في القرآن: {p.quranMentionCount}
                    </span>
                  </div>
                  <p className="text-xs font-medium text-[#586A63] dark:text-[#C5D1CC]">
                    {p.title} · {p.peopleOrPlace}
                  </p>
                  <p className="pt-1 text-xs leading-relaxed text-[#16221E] dark:text-[#DCE4E0]">
                    <strong className="text-[#14533D] dark:text-[#4AD295]">
                      العبرة:{' '}
                    </strong>
                    {p.coreLesson}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl bg-[#FAF8F5] p-8 text-center text-sm text-[#5B6B65] dark:bg-[#0A1412] dark:text-[#9EB0AA]">
          لا توجد قصة مطابقة للبحث حالياً.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => {
            const isOpen = expandedId === item.id;
            const isRead = readSet.has(item.id);
            const shareText = [
              `✨ ${item.name} — ${item.title}`,
              '',
              item.story,
              '',
              `📖 ${item.evidence}`,
              `💎 ${item.memorableQuote}`,
              '',
              'من تطبيق وِرد',
            ].join('\n');

            return (
              <article
                key={item.id}
                className={`rounded-2xl border transition-colors ${
                  isOpen
                    ? 'border-[#D4AF37]/45 bg-[#FAF8F5] dark:bg-[#0A1412]/80'
                    : 'border-[#E5DEC9] bg-white dark:border-white/10 dark:bg-[#0F1B18]'
                }`}
              >
                <button
                  type="button"
                  data-testid={`story-row-${item.id}`}
                  aria-expanded={isOpen}
                  onClick={() => setExpandedId(isOpen ? null : item.id)}
                  className="flex min-h-[60px] w-full items-center justify-between gap-3 px-4 py-3.5 text-right"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className={`flex h-9 min-w-[44px] shrink-0 items-center justify-center rounded-xl px-1.5 text-[11px] font-bold ${
                        isRead
                          ? 'bg-[#2E9E6B]/16 text-[#14533D] dark:text-[#4AD295]'
                          : 'bg-[#14533D]/10 text-[#14533D] dark:bg-[#D4AF37]/15 dark:text-[#E9CE78]'
                      }`}
                    >
                      {isRead ? (
                        <Check className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        STORY_CATEGORY_BADGE[item.category]
                      )}
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-[#16221E] sm:text-base dark:text-[#F3EFE6]">
                        {item.name} — {item.title}
                      </h3>
                      <p className="mt-0.5 text-xs text-[#5B6B65] dark:text-[#9EB0AA]">
                        {item.eraOrTitle}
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
                    <p className="text-sm leading-[1.95] text-[#16221E] dark:text-[#E6EAE8]">
                      {item.story}
                    </p>

                    <div className="rounded-2xl border border-[#D4AF37]/30 bg-white px-4 py-3 dark:bg-[#101F1C]">
                      <p className="font-quran text-lg leading-[1.95] text-[#14533D] dark:text-[#E9CE78]">
                        {item.evidence}
                      </p>
                      <p className="mt-2 text-xs font-semibold text-[#586A63] dark:text-[#98ACA5]">
                        العبارة الخالدة: {item.memorableQuote}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs font-bold text-[#586A63] dark:text-[#98ACA5]">
                        العبرة العملية لحياتك
                      </p>
                      <ul className="mt-1.5 space-y-1.5 text-xs leading-relaxed text-[#16221E] sm:text-sm dark:text-[#D9E2DE]">
                        {item.lessons.map((lesson, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span className="font-bold text-[#14533D] dark:text-[#D4AF37]">
                              •
                            </span>
                            <span>{lesson}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <button
                        type="button"
                        data-testid={`story-read-toggle-${item.id}`}
                        onClick={() => onToggleReadStory(item.id)}
                        className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold ${
                          isRead
                            ? 'bg-[#2E9E6B]/16 text-[#124E39] dark:text-[#4AD295]'
                            : 'btn-primary'
                        }`}
                      >
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        <span>
                          {isRead ? 'أتممت قراءة القصة ✓' : 'تحديد كمقروءة'}
                        </span>
                      </button>

                      <div className="flex items-center gap-2">
                        <WhatsAppShareButton
                          variant="compact"
                          label="واتساب"
                          ariaLabel={`مشاركة قصة ${item.name} على واتساب`}
                          text={shareText}
                        />
                        <button
                          type="button"
                          onClick={() => void handleCopy(item.id, shareText)}
                          className="btn-secondary inline-flex min-h-[36px] items-center gap-1.5 rounded-xl px-3 text-xs font-semibold"
                        >
                          {copiedId === item.id ? (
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
