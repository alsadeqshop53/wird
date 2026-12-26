import React, { useEffect, useMemo, useState } from 'react';
import {
  BookHeart,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Flame,
  Pencil,
  Pin,
  Search,
  Sparkles,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { DUA_JOURNAL_CATEGORIES } from '../data/duasMasterData';
import type { DuaJournalCategory, DuaJournalEntry } from '../types/wird';
import { speakArabicText, stopArabicSpeech } from '../utils/arabicSpeech';
import { downloadDhikrOrNameCardPng } from '../utils/dhikrCardImageExport';
import {
  computeDuaJournalStats,
  sortAndFilterJournalEntries,
} from '../utils/duasMasterLogic';
import { formatArabicNumber } from '../utils/wirdLogic';

interface DuaJournalPanelProps {
  entries: DuaJournalEntry[];
  todayCairo: string;
  onAddEntry: (
    text: string,
    options?: { category?: DuaJournalCategory; pinned?: boolean }
  ) => void;
  onEditEntry: (id: string, text: string, category: DuaJournalCategory) => void;
  onTogglePin: (id: string) => void;
  onTogglePersistToday: (id: string) => void;
  onToggleAnswered: (id: string) => void;
  onSaveGratitudeNote: (id: string, note: string) => void;
  onDeleteEntry: (id: string) => void;
}

const CATEGORY_LABELS: Record<DuaJournalCategory, string> =
  DUA_JOURNAL_CATEGORIES.reduce(
    (acc, item) => {
      acc[item.key] = item.label;
      return acc;
    },
    {} as Record<DuaJournalCategory, string>
  );

export const DuaJournalPanel: React.FC<DuaJournalPanelProps> = ({
  entries,
  todayCairo,
  onAddEntry,
  onEditEntry,
  onTogglePin,
  onTogglePersistToday,
  onToggleAnswered,
  onSaveGratitudeNote,
  onDeleteEntry,
}) => {
  const [draft, setDraft] = useState('');
  const [draftCategory, setDraftCategory] =
    useState<DuaJournalCategory>('general');
  const [draftPinned, setDraftPinned] = useState(false);

  const [statusFilter, setStatusFilter] = useState<
    'all' | 'pending' | 'answered' | 'pinned'
  >('all');
  const [categoryFilter, setCategoryFilter] = useState<
    'all' | DuaJournalCategory
  >('all');
  const [search, setSearch] = useState('');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState('');
  const [editCategory, setEditCategory] =
    useState<DuaJournalCategory>('general');

  const [gratitudeEditingId, setGratitudeEditingId] = useState<string | null>(
    null
  );
  const [gratitudeDraft, setGratitudeDraft] = useState('');

  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      stopArabicSpeech();
    };
  }, []);

  const stats = useMemo(() => computeDuaJournalStats(entries), [entries]);

  const visibleEntries = useMemo(
    () =>
      sortAndFilterJournalEntries(entries, {
        statusFilter,
        categoryFilter,
        query: search,
      }),
    [entries, statusFilter, categoryFilter, search]
  );

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = draft.trim();
    if (!clean) return;
    onAddEntry(clean, { category: draftCategory, pinned: draftPinned });
    setDraft('');
    setDraftCategory('general');
    setDraftPinned(false);
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard?.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((cur) => (cur === id ? null : cur));
      }, 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleSpeak = (id: string, text: string) => {
    if (speakingId === id) {
      stopArabicSpeech();
      setSpeakingId(null);
      return;
    }
    const ok = speakArabicText(text, {
      onEnd: () => setSpeakingId((cur) => (cur === id ? null : cur)),
      onError: () => setSpeakingId((cur) => (cur === id ? null : cur)),
    });
    if (ok) setSpeakingId(id);
  };

  return (
    <div className="space-y-4" data-testid="dua-journal-panel">
      {/* Stats Dashboard */}
      {entries.length > 0 && (
        <section
          data-testid="dua-journal-stats"
          className="sanctuary-card grid grid-cols-2 gap-3 rounded-3xl p-4 sm:grid-cols-4"
        >
          <div className="rounded-2xl bg-[#FBF8F1] p-3 text-center dark:bg-[#0B1815]">
            <p className="text-[11px] text-[#586A63] dark:text-[#98ACA5]">
              إجمالي الأدعية
            </p>
            <p className="mt-1 text-lg font-bold text-[#15241F] tabular-nums dark:text-[#F4EFE4]">
              {formatArabicNumber(stats.total)}
            </p>
          </div>
          <div className="rounded-2xl bg-[#FBF8F1] p-3 text-center dark:bg-[#0B1815]">
            <p className="text-[11px] text-[#586A63] dark:text-[#98ACA5]">
              استُجيب بحمد الله
            </p>
            <p className="mt-1 text-lg font-bold text-[#1E7A52] tabular-nums dark:text-[#6EE7A8]">
              {formatArabicNumber(stats.answeredCount)} ({formatArabicNumber(stats.answeredRatePct)}٪)
            </p>
          </div>
          <div className="rounded-2xl bg-[#FBF8F1] p-3 text-center dark:bg-[#0B1815]">
            <p className="text-[11px] text-[#586A63] dark:text-[#98ACA5]">
              أدعية مُلحّة مثبّتة
            </p>
            <p className="mt-1 text-lg font-bold text-[#8C6D1F] tabular-nums dark:text-[#E5C66F]">
              {formatArabicNumber(stats.pinnedCount)}
            </p>
          </div>
          <div className="rounded-2xl bg-[#FBF8F1] p-3 text-center dark:bg-[#0B1815]">
            <p className="text-[11px] text-[#586A63] dark:text-[#98ACA5]">
              أطول إلحاح
            </p>
            <p className="mt-1 text-lg font-bold text-[#124E39] tabular-nums dark:text-[#E5C66F]">
              {formatArabicNumber(stats.longestPersistenceCount)} يوم
            </p>
          </div>
        </section>
      )}

      {/* New Entry Form */}
      <form
        onSubmit={handleCreate}
        className="sanctuary-card rounded-3xl p-5 sm:p-6"
      >
        <div className="flex items-center gap-2 text-[#14533D] dark:text-[#D4AF37]">
          <BookHeart className="h-5 w-5" aria-hidden="true" />
          <h2 className="text-lg font-bold text-[#16221E] dark:text-[#F3EFE6]">
            دفتر الأدعية والخواطر اليومية
          </h2>
        </div>
        <p className="mt-1 text-xs text-[#5B6B65] dark:text-[#9EB0AA]">
          دوّن حاجاتك بالتاريخ الهجري والميلادي، ثبّت أدعية الإلحاح، ووثّق قصص استجابة الله وفضله لتتذكر نعمته دائماً.
        </p>

        <label htmlFor="dua-journal-input" className="sr-only">
          اكتب دعاء اليوم أو خاطرة
        </label>
        <textarea
          id="dua-journal-input"
          rows={3}
          maxLength={1000}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="اللهم إني أسألك اليوم..."
          className="mt-4 w-full rounded-2xl border border-[#E5DEC9] bg-[#FAF8F5] p-4 text-sm text-[#16221E] focus-visible:outline-2 focus-visible:outline-[#D4AF37] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#F3EFE6]"
        />

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <label className="flex items-center gap-1.5 text-xs">
              <span className="font-semibold text-[#586A63] dark:text-[#98ACA5]">
                التصنيف:
              </span>
              <select
                data-testid="journal-category-select"
                value={draftCategory}
                onChange={(e) =>
                  setDraftCategory(e.target.value as DuaJournalCategory)
                }
                className="min-h-[40px] rounded-xl border border-[#E4DAC2] bg-[#FBF8F1] px-2.5 text-xs font-bold text-[#15241F] dark:border-white/15 dark:bg-[#0B1815] dark:text-[#F4EFE4]"
              >
                {DUA_JOURNAL_CATEGORIES.map((cat) => (
                  <option key={cat.key} value={cat.key}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-xl border border-[#E4DAC2] bg-[#FBF8F1] px-3 text-xs font-semibold text-[#15241F] dark:border-white/15 dark:bg-[#0B1815] dark:text-[#F4EFE4]">
              <input
                type="checkbox"
                checked={draftPinned}
                onChange={(e) => setDraftPinned(e.target.checked)}
                className="h-4 w-4 accent-[#14533D]"
              />
              <span>تثبيت كدعاء إلحاح</span>
            </label>
          </div>

          <button
            type="submit"
            data-testid="journal-save-btn"
            disabled={!draft.trim()}
            className="btn-primary min-h-[44px] rounded-xl px-5 py-2 text-xs font-bold disabled:opacity-50"
          >
            حفظ في الدفتر
          </button>
        </div>
      </form>

      {/* Filter & Search Bar */}
      {entries.length > 0 && (
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { key: 'all', label: `الكل (${formatArabicNumber(stats.total)})` },
                  { key: 'pinned', label: `المثبّتة (${formatArabicNumber(stats.pinnedCount)})` },
                  { key: 'pending', label: `قيد الدعاء (${formatArabicNumber(stats.pendingCount)})` },
                  { key: 'answered', label: `مستجابة (${formatArabicNumber(stats.answeredCount)})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setStatusFilter(tab.key)}
                  className={`min-h-[38px] rounded-xl border px-3 text-xs font-bold whitespace-nowrap transition-colors ${
                    statusFilter === tab.key
                      ? 'border-[#14533D] bg-[#14533D] text-white dark:border-[#D4AF37] dark:bg-[#D4AF37] dark:text-[#0A1412]'
                      : 'border-[#E5DEC9] bg-white text-[#5B6B65] dark:border-white/10 dark:bg-[#111F1C] dark:text-[#9EB0AA]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="relative min-w-[200px] flex-1 sm:max-w-xs">
              <Search
                className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#5B6B65] dark:text-[#9EB0AA]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="بحث في الدفتر وقصص الشكر..."
                aria-label="بحث في دفتر الأدعية"
                className="min-h-[38px] w-full rounded-xl border border-[#E5DEC9] bg-white pr-9 pl-3 text-xs text-[#16221E] dark:border-white/10 dark:bg-[#111F1C] dark:text-[#F3EFE6]"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setCategoryFilter('all')}
              className={`min-h-[34px] rounded-xl border px-2.5 text-[11px] font-bold whitespace-nowrap ${
                categoryFilter === 'all'
                  ? 'border-[#124E39] bg-[#124E39]/10 text-[#124E39] dark:border-[#E5C66F] dark:text-[#E5C66F]'
                  : 'border-[#E5DEC9] bg-white text-[#5B6B65] dark:border-white/10 dark:bg-[#111F1C] dark:text-[#9EB0AA]'
              }`}
            >
              كل التصنيفات
            </button>
            {DUA_JOURNAL_CATEGORIES.map((cat) => (
              <button
                key={cat.key}
                type="button"
                onClick={() => setCategoryFilter(cat.key)}
                className={`min-h-[34px] rounded-xl border px-2.5 text-[11px] font-bold whitespace-nowrap ${
                  categoryFilter === cat.key
                    ? 'border-[#124E39] bg-[#124E39]/10 text-[#124E39] dark:border-[#E5C66F] dark:text-[#E5C66F]'
                    : 'border-[#E5DEC9] bg-white text-[#5B6B65] dark:border-white/10 dark:bg-[#111F1C] dark:text-[#9EB0AA]'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Journal Entries */}
      {visibleEntries.length === 0 ? (
        <div className="sanctuary-card rounded-3xl p-8 text-center text-sm text-[#5B6B65] dark:text-[#9EB0AA]">
          {entries.length === 0
            ? 'دفتر أدعيتك فارغ حالياً — اكتب أول دعاء لك اليوم ليُحفظ بتاريخه.'
            : 'لا توجد نتائج مطابقة لهذا الفلتر في الدفتر.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {visibleEntries.map((entry) => {
            const isCopied = copiedId === entry.id;
            const isSpeaking = speakingId === entry.id;
            const persistCount = entry.persistedDates?.length ?? 0;
            const persistedToday =
              entry.persistedDates?.includes(todayCairo) ?? false;
            const isEditing = editingId === entry.id;
            const isEditingGratitude = gratitudeEditingId === entry.id;

            return (
              <article
                key={entry.id}
                data-testid={`journal-entry-${entry.id}`}
                className={`rounded-3xl border p-5 transition-colors ${
                  entry.answered
                    ? 'border-[#2E9E6B]/45 bg-[#2E9E6B]/6 dark:border-[#2E9E6B]/35 dark:bg-[#0F241D]'
                    : entry.pinned
                      ? 'border-[#D4AF37]/50 bg-[#FBF7EC] dark:border-[#D4AF37]/35 dark:bg-[#13221D]'
                      : 'border-[#E5DEC9] bg-white dark:border-[#D4AF37]/15 dark:bg-[#111F1C]'
                }`}
              >
                {/* Meta & Quick Icons */}
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5B6B65] dark:text-[#9EB0AA]">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {entry.pinned && (
                      <span className="font-bold text-[#8C6D1F] dark:text-[#E5C66F]">
                        مثبّت ·
                      </span>
                    )}
                    <span className="font-semibold text-[#124E39] dark:text-[#E5C66F]">
                      {CATEGORY_LABELS[entry.category ?? 'general']}
                    </span>
                    <span>· {entry.hijriDate || entry.date}</span>
                    {entry.gregorianDate && <span>· {entry.gregorianDate}</span>}
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onTogglePin(entry.id)}
                      data-testid={`journal-pin-${entry.id}`}
                      aria-label={entry.pinned ? 'إلغاء التثبيت' : 'تثبيت الدعاء في الأعلى'}
                      className={`flex h-9 w-9 items-center justify-center rounded-xl transition-colors ${
                        entry.pinned
                          ? 'bg-[#D4AF37]/20 text-[#8C6D1F] dark:text-[#E5C66F]'
                          : 'text-[#5B6B65] hover:text-[#16221E] dark:text-[#9EB0AA]'
                      }`}
                    >
                      <Pin className="h-4 w-4" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSpeak(entry.id, entry.text)}
                      aria-label="الاستماع للدعاء"
                      className="flex h-9 w-9 items-center justify-center rounded-xl text-[#14533D] hover:bg-black/5 dark:text-[#D4AF37] dark:hover:bg-white/10"
                    >
                      {isSpeaking ? (
                        <VolumeX className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Volume2 className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(entry.id);
                        setEditDraft(entry.text);
                        setEditCategory(entry.category ?? 'general');
                      }}
                      aria-label="تعديل الدعاء"
                      className="flex h-9 w-9 items-center justify-center rounded-xl text-[#5B6B65] hover:text-[#16221E] dark:text-[#9EB0AA]"
                    >
                      <Pencil className="h-4 w-4" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        void handleCopy(entry.id, entry.text);
                      }}
                      aria-label="نسخ الدعاء"
                      className="flex h-9 w-9 items-center justify-center rounded-xl text-[#5B6B65] hover:text-[#16221E] dark:text-[#9EB0AA]"
                    >
                      {isCopied ? (
                        <Check
                          className="h-4 w-4 text-[#2E9E6B]"
                          aria-hidden="true"
                        />
                      ) : (
                        <Copy className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => onDeleteEntry(entry.id)}
                      aria-label="حذف هذا الدعاء من الدفتر"
                      className="flex h-9 w-9 items-center justify-center rounded-xl text-[#5B6B65] hover:text-rose-500 dark:text-[#9EB0AA]"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {/* Body or Inline Edit */}
                {isEditing ? (
                  <div className="mt-3 space-y-2.5">
                    <textarea
                      rows={3}
                      maxLength={1000}
                      value={editDraft}
                      onChange={(e) => setEditDraft(e.target.value)}
                      className="w-full rounded-2xl border border-[#E5DEC9] bg-[#FAF8F5] p-3 text-sm text-[#16221E] dark:border-white/15 dark:bg-[#0A1412] dark:text-[#F3EFE6]"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <select
                        value={editCategory}
                        onChange={(e) =>
                          setEditCategory(e.target.value as DuaJournalCategory)
                        }
                        className="min-h-[38px] rounded-xl border border-[#E4DAC2] bg-[#FBF8F1] px-2.5 text-xs font-bold text-[#15241F] dark:border-white/15 dark:bg-[#0B1815] dark:text-[#F4EFE4]"
                      >
                        {DUA_JOURNAL_CATEGORIES.map((cat) => (
                          <option key={cat.key} value={cat.key}>
                            {cat.label}
                          </option>
                        ))}
                      </select>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="btn-secondary min-h-[38px] rounded-xl px-3.5 text-xs font-bold"
                        >
                          إلغاء
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (editDraft.trim()) {
                              onEditEntry(entry.id, editDraft.trim(), editCategory);
                              setEditingId(null);
                            }
                          }}
                          className="btn-primary min-h-[38px] rounded-xl px-4 text-xs font-bold"
                        >
                          حفظ التعديل
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="font-quran mt-2.5 text-xl leading-[2] text-[#16221E] dark:text-[#F3EFE6]">
                    {entry.text}
                  </p>
                )}

                {/* Action Strip: Persist Today + Answered Toggle */}
                <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#E5DEC9]/70 pt-3 dark:border-white/10">
                  <button
                    type="button"
                    data-testid={`journal-persist-${entry.id}`}
                    aria-pressed={persistedToday}
                    onClick={() => onTogglePersistToday(entry.id)}
                    className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3 text-xs font-bold transition-colors ${
                      persistedToday
                        ? 'border border-[#D4AF37] bg-[#D4AF37]/20 text-[#8C6D1F] dark:text-[#E5C66F]'
                        : 'border border-[#E5DEC9] bg-[#FAF8F5] text-[#5B6B65] hover:text-[#16221E] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#9EB0AA]'
                    }`}
                  >
                    <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {persistedToday ? 'ألححتُ به اليوم ✓' : 'ألححتُ به اليوم'}
                    </span>
                    {persistCount > 0 && (
                      <span className="tabular-nums">
                        ({formatArabicNumber(persistCount)} يوم)
                      </span>
                    )}
                  </button>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onToggleAnswered(entry.id)}
                      data-testid={`journal-answered-${entry.id}`}
                      className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3 text-xs font-bold transition-colors ${
                        entry.answered
                          ? 'bg-[#2E9E6B]/20 text-[#14533D] dark:text-[#6EE7A8]'
                          : 'border border-[#E5DEC9] bg-[#FAF8F5] text-[#5B6B65] hover:text-[#16221E] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#9EB0AA]'
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        {entry.answered
                          ? 'استُجيب بحمد الله ✓'
                          : 'تحديد كمستجاب'}
                      </span>
                    </button>

                    {entry.answered && (
                      <button
                        type="button"
                        onClick={() =>
                          downloadDhikrOrNameCardPng({
                            badge: 'الحمد لله الذي بنعمته تتم الصالحات',
                            title: entry.answeredDate
                              ? `استُجيب بتاريخ ${entry.answeredDate}`
                              : 'ذكرى استجابة دعاء',
                            mainText: entry.text,
                            subtitle: entry.gratitudeNote
                              ? `شكر الله: ${entry.gratitudeNote}`
                              : 'وما بكم من نعمة فمن الله',
                            filePrefix: 'wird-answered-dua',
                          })
                        }
                        className="btn-secondary inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3 text-xs font-bold"
                      >
                        <Download className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>بطاقة ذكرى</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Answered Gratitude Story Section */}
                {entry.answered && (
                  <div className="mt-3 rounded-2xl border border-[#2E9E6B]/30 bg-white/75 p-3.5 dark:border-[#4AD295]/25 dark:bg-[#0B1815]">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="flex items-center gap-1.5 text-xs font-bold text-[#14533D] dark:text-[#6EE7A8]">
                        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>
                          الحمد لله على فضله
                          {entry.answeredDate
                            ? ` · وُثّق بتاريخ ${entry.answeredDate}`
                            : ''}
                        </span>
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          if (isEditingGratitude) {
                            setGratitudeEditingId(null);
                          } else {
                            setGratitudeEditingId(entry.id);
                            setGratitudeDraft(entry.gratitudeNote ?? '');
                          }
                        }}
                        className="text-[11px] font-bold text-[#124E39] underline-offset-2 hover:underline dark:text-[#E5C66F]"
                      >
                        {entry.gratitudeNote
                          ? 'تعديل قصة الاستجابة'
                          : '+ تدوين قصة الاستجابة والشكر'}
                      </button>
                    </div>

                    {entry.gratitudeNote && !isEditingGratitude && (
                      <p className="mt-1.5 text-xs leading-relaxed text-[#15241F] dark:text-[#E6E2D6]">
                        {entry.gratitudeNote}
                      </p>
                    )}

                    {isEditingGratitude && (
                      <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                        <input
                          type="text"
                          value={gratitudeDraft}
                          onChange={(e) => setGratitudeDraft(e.target.value)}
                          placeholder="كيف استجاب الله لك؟ دوّنها لتشكره وتقوّي يقينك..."
                          maxLength={400}
                          className="min-h-[40px] flex-1 rounded-xl border border-[#E4DAC2] bg-[#FBF8F1] px-3 text-xs text-[#15241F] dark:border-white/15 dark:bg-[#111F1C] dark:text-[#F4EFE4]"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            onSaveGratitudeNote(entry.id, gratitudeDraft.trim());
                            setGratitudeEditingId(null);
                          }}
                          className="btn-primary min-h-[40px] rounded-xl px-4 text-xs font-bold"
                        >
                          حفظ الشكر
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
