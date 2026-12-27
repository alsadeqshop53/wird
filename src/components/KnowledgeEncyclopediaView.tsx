import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Calculator,
  Check,
  CheckCircle2,
  Copy,
  Scale,
  Search,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import {
  COMMON_MISTAKES_ITEMS,
  COMMON_MISTAKE_CATEGORIES,
  MAJOR_SINS_WARNING,
  SHARIA_DISTINCTIONS,
  VIRTUES_OF_DEEDS,
  type CommonMistakeCategoryKey,
} from '../data/knowledgeEncyclopediaData';
import { normalizeArabicForSearch } from '../utils/islamicToolsLogic';
import {
  calculateBasicInheritance,
  type EncyclopediaSubTab,
  type InheritanceInput,
} from '../utils/knowledgeMasterLogic';
import { formatArabicNumber } from '../utils/wirdLogic';
import { WhatsAppShareButton } from './WhatsAppShareButton';

interface KnowledgeEncyclopediaViewProps {
  initialSubTab?: EncyclopediaSubTab;
  /** سلم الصفحات المستقلة: عند تمريره تختفي التبويبات الداخلية */
  lockedSubTab?: EncyclopediaSubTab;
  practicedVirtueIds: string[];
  onTogglePracticedVirtue: (virtueId: string) => void;
}

const SIX_QURANIC_SHARES = [
  { fraction: 'النصف (½)', heirs: 'الزوج بلا ولد · البنت الواحدة · الأخت الشقيقة المنفردة' },
  { fraction: 'الربع (¼)', heirs: 'الزوج مع الولد · الزوجة بلا ولد' },
  { fraction: 'الثمن (⅛)', heirs: 'الزوجة (أو الزوجات) مع وجود الولد' },
  { fraction: 'الثلثان (⅔)', heirs: 'البنتان فأكثر بلا ابن · الأختان الشقيقتان فأكثر' },
  { fraction: 'الثلث (⅓)', heirs: 'الأم بلا ولد ولا إخوة متعددين · الإخوة لأم (اثنان فأكثر)' },
  { fraction: 'السدس (⅙)', heirs: 'الأب مع الولد · الأم مع الولد أو الإخوة · الجد والجدة' },
];

function formatMoneyAr(val: number): string {
  return new Intl.NumberFormat('ar-EG', {
    maximumFractionDigits: 2,
  }).format(Math.round(val * 100) / 100);
}

export const KnowledgeEncyclopediaView: React.FC<
  KnowledgeEncyclopediaViewProps
> = ({
  initialSubTab = 'mistakes',
  lockedSubTab,
  practicedVirtueIds,
  onTogglePracticedVirtue,
}) => {
  const [subTab, setSubTab] = useState<EncyclopediaSubTab>(initialSubTab);
  const effectiveSubTab = lockedSubTab ?? subTab;
  const [mistakeCat, setMistakeCat] = useState<'all' | CommonMistakeCategoryKey>(
    'all'
  );
  const [search, setSearch] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Interactive Basic Inheritance Simplifier State
  const [mirathInput, setMirathInput] = useState<InheritanceInput>({
    totalEstate: 120000,
    funeralAndDebts: 0,
    wasiyyahAmount: 0,
    spouse: 'wife',
    hasFather: false,
    hasMother: true,
    sonsCount: 1,
    daughtersCount: 1,
  });

  const practicedSet = useMemo(
    () => new Set(practicedVirtueIds),
    [practicedVirtueIds]
  );

  const mirathResult = useMemo(
    () => calculateBasicInheritance(mirathInput),
    [mirathInput]
  );

  const qNorm = useMemo(() => normalizeArabicForSearch(search), [search]);

  const filteredMistakes = useMemo(
    () =>
      COMMON_MISTAKES_ITEMS.filter((item) => {
        if (mistakeCat !== 'all' && item.category !== mistakeCat) return false;
        if (!qNorm) return true;
        return normalizeArabicForSearch(
          `${item.title} ${item.wrongPractice} ${item.correctPractice} ${item.evidence}`
        ).includes(qNorm);
      }),
    [mistakeCat, qNorm]
  );

  const filteredDistinctions = useMemo(
    () =>
      SHARIA_DISTINCTIONS.filter((item) => {
        if (!qNorm) return true;
        return normalizeArabicForSearch(
          `${item.title} ${item.termA} ${item.definitionA} ${item.termB} ${item.definitionB} ${item.practicalExample}`
        ).includes(qNorm);
      }),
    [qNorm]
  );

  const filteredVirtues = useMemo(
    () =>
      VIRTUES_OF_DEEDS.filter((item) => {
        if (!qNorm) return true;
        return normalizeArabicForSearch(
          `${item.deed} ${item.reward} ${item.timing} ${item.evidence}`
        ).includes(qNorm);
      }),
    [qNorm]
  );

  const filteredMajorSins = useMemo(
    () =>
      MAJOR_SINS_WARNING.filter((item) => {
        if (!qNorm) return true;
        return normalizeArabicForSearch(
          `${item.title} ${item.definition} ${item.evidence} ${item.preventionAndRepentance}`
        ).includes(qNorm);
      }),
    [qNorm]
  );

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
      data-testid="knowledge-encyclopedia-view"
      className="sanctuary-card animate-panel-enter space-y-5 rounded-3xl p-5 sm:p-6"
    >
      {/* Header */}
      <div className="border-b border-[#E5DEC9]/75 pb-4 dark:border-white/10">
        <div className="flex items-center gap-2.5">
          <span className="icon-tile h-9 w-9 shrink-0">
            <Scale className="h-4.5 w-4.5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-lg font-bold text-[#16221E] sm:text-xl dark:text-[#F3EFE6]">
              الموسوعات والتنبيهات الشرعية الجامعة
            </h2>
            <p className="mt-0.5 text-xs text-[#5B6B65] sm:text-sm dark:text-[#9EB0AA]">
              تصحيح الأخطاء الشائعة · الفروق الشرعية · فضائل الأعمال · التحذير من الكبائر · مُبسِّط المواريث
            </p>
          </div>
        </div>

        {/* 5 Sub-Tabs — مخفية في الصفحات المستقلة */}
        {!lockedSubTab && (
        <div
          role="tablist"
          aria-label="أبواب الموسوعات الشرعية"
          className="mt-4 grid grid-cols-2 gap-1.5 sm:grid-cols-3 lg:grid-cols-5"
        >
          {(
            [
              {
                key: 'mistakes',
                label: `الأخطاء الشائعة (${formatArabicNumber(COMMON_MISTAKES_ITEMS.length)})`,
              },
              {
                key: 'distinctions',
                label: `الفروق الشرعية (${formatArabicNumber(SHARIA_DISTINCTIONS.length)})`,
              },
              {
                key: 'virtues',
                label: `فضائل الأعمال (${formatArabicNumber(VIRTUES_OF_DEEDS.length)})`,
              },
              {
                key: 'major_sins',
                label: `التحذير من الكبائر (${formatArabicNumber(MAJOR_SINS_WARNING.length)})`,
              },
              {
                key: 'mirath',
                label: 'مُبسِّط المواريث',
              },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              role="tab"
              data-testid={`encyclopedia-tab-${tab.key}`}
              aria-selected={subTab === tab.key}
              onClick={() => {
                setSubTab(tab.key);
                setSearch('');
              }}
              className={`min-h-[42px] rounded-xl border px-3 text-xs font-bold whitespace-nowrap transition-colors ${
                subTab === tab.key
                  ? 'border-[#14533D] bg-[#14533D] text-white dark:border-[#D4AF37] dark:bg-[#D4AF37] dark:text-[#0A1412]'
                  : 'border-[#E5DEC9] bg-[#FAF8F5] text-[#5B6B65] hover:text-[#16221E] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#9EB0AA]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        )}
      </div>

      {/* Shared Search Input for the 4 text encyclopedias */}
      {effectiveSubTab !== 'mirath' && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          {effectiveSubTab === 'mistakes' ? (
            <div className="flex flex-wrap gap-1.5">
              {COMMON_MISTAKE_CATEGORIES.map((cat) => (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => setMistakeCat(cat.key)}
                  className={`min-h-[38px] rounded-xl px-3 text-xs font-semibold whitespace-nowrap transition-colors ${
                    mistakeCat === cat.key
                      ? 'bg-[#14533D] text-white dark:bg-[#D4AF37] dark:text-[#0A1412]'
                      : 'border border-[#E5DEC9] bg-[#FAF8F5] text-[#5B6B65] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#9EB0AA]'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          ) : subTab === 'virtues' ? (
            <p className="text-xs font-bold text-[#14533D] tabular-nums dark:text-[#E9CE78]">
              أعمال طبّقتها من هذه القائمة:{' '}
              {formatArabicNumber(
                VIRTUES_OF_DEEDS.filter((v) => practicedSet.has(v.id)).length
              )}{' '}
              / {formatArabicNumber(VIRTUES_OF_DEEDS.length)}
            </p>
          ) : (
            <p className="text-xs text-[#5B6B65] dark:text-[#9EB0AA]">
              {effectiveSubTab === 'distinctions'
                ? 'مقارنات واضحة تُزيل اللبس بين المصطلحات الشرعية المتقاربة'
                : 'تنبيه عملي موثّق بالآيات والأحاديث للوقاية والتوبة الصادقة'}
            </p>
          )}

          <div className="relative w-full sm:w-72">
            <Search
              className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-[#5B6B65] dark:text-[#9EB0AA]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ابحث داخل هذا الباب..."
              aria-label="ابحث في الموسوعة الشرعية"
              className="min-h-[44px] w-full rounded-2xl border border-[#E5DEC9] bg-[#FAF8F5] pr-10 pl-4 text-sm text-[#16221E] focus-visible:outline-2 focus-visible:outline-[#D4AF37] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#F3EFE6]"
            />
          </div>
        </div>
      )}

      {/* ==================== 1. COMMON MISTAKES ==================== */}
      {effectiveSubTab === 'mistakes' && (
        <div
          data-testid="encyclopedia-mistakes-list"
          className="grid grid-cols-1 gap-3.5 lg:grid-cols-2"
        >
          {filteredMistakes.length === 0 ? (
            <div className="col-span-full rounded-2xl bg-[#FAF8F5] p-8 text-center text-sm text-[#5B6B65] dark:bg-[#0A1412] dark:text-[#9EB0AA]">
              لا توجد نتائج مطابقة للبحث.
            </div>
          ) : (
            filteredMistakes.map((item) => {
              const shareText = [
                `⚠️ تصحيح خطأ شائع: ${item.title}`,
                `❌ الخطأ: ${item.wrongPractice}`,
                `✅ الصواب: ${item.correctPractice}`,
                `📖 الدليل: ${item.evidence}`,
                'من «زاد العلم الشرعي» — تطبيق وِرد',
              ].join('\n');

              return (
                <article
                  key={item.id}
                  className="flex flex-col justify-between space-y-3 rounded-2xl border border-[#E5DEC9] bg-[#FAF8F5] p-4 dark:border-white/10 dark:bg-[#0A1412]/75"
                >
                  <div className="space-y-2.5">
                    <h3 className="flex items-start gap-2 text-sm font-bold text-[#16221E] sm:text-base dark:text-[#F3EFE6]">
                      <AlertTriangle
                        className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-[#E9CE78]"
                        aria-hidden="true"
                      />
                      <span>{item.title}</span>
                    </h3>

                    <div className="rounded-xl border border-rose-500/25 bg-rose-500/5 px-3.5 py-2.5 text-xs leading-relaxed text-[#16221E] sm:text-sm dark:text-[#E6EAE8]">
                      <span className="font-bold text-rose-700 dark:text-rose-300">
                        الخطأ الشائع:{' '}
                      </span>
                      {item.wrongPractice}
                    </div>

                    <div className="rounded-xl border border-[#2E9E6B]/30 bg-[#2E9E6B]/8 px-3.5 py-2.5 text-xs leading-relaxed text-[#16221E] sm:text-sm dark:text-[#E6EAE8]">
                      <span className="font-bold text-[#14533D] dark:text-[#4AD295]">
                        الصواب الموثّق:{' '}
                      </span>
                      {item.correctPractice}
                    </div>

                    <p className="text-xs leading-relaxed text-[#5B6B65] dark:text-[#C5D1CC]">
                      <strong className="text-[#14533D] dark:text-[#E9CE78]">
                        الدليل:{' '}
                      </strong>
                      {item.evidence}
                    </p>
                  </div>

                  <div className="flex items-center justify-end gap-2 border-t border-[#E5DEC9]/60 pt-2.5 dark:border-white/10">
                    <WhatsAppShareButton
                      variant="compact"
                      label="واتساب"
                      ariaLabel={`مشاركة تصحيح: ${item.title}`}
                      text={shareText}
                    />
                    <button
                      type="button"
                      onClick={() => void handleCopy(item.id, shareText)}
                      className="btn-secondary inline-flex min-h-[36px] items-center gap-1 rounded-xl px-3 text-xs font-semibold"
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
                </article>
              );
            })
          )}
        </div>
      )}

      {/* ==================== 2. SHARIA DISTINCTIONS ==================== */}
      {effectiveSubTab === 'distinctions' && (
        <div
          data-testid="encyclopedia-distinctions-list"
          className="space-y-3.5"
        >
          {filteredDistinctions.length === 0 ? (
            <div className="rounded-2xl bg-[#FAF8F5] p-8 text-center text-sm text-[#5B6B65] dark:bg-[#0A1412] dark:text-[#9EB0AA]">
              لا توجد نتائج مطابقة للبحث.
            </div>
          ) : (
            filteredDistinctions.map((item) => (
              <article
                key={item.id}
                className="space-y-3 rounded-2xl border border-[#E5DEC9] bg-[#FAF8F5] p-4 sm:p-5 dark:border-white/10 dark:bg-[#0A1412]/75"
              >
                <h3 className="flex items-center gap-2 text-sm font-bold text-[#16221E] sm:text-base dark:text-[#F3EFE6]">
                  <Scale
                    className="h-4 w-4 shrink-0 text-[#14533D] dark:text-[#D4AF37]"
                    aria-hidden="true"
                  />
                  <span>{item.title}</span>
                </h3>

                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  <div className="rounded-xl border border-[#D4AF37]/30 bg-white p-3.5 dark:bg-[#111F1C]">
                    <p className="text-xs font-bold text-[#14533D] dark:text-[#E9CE78]">
                      {item.termA}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#16221E] sm:text-sm dark:text-[#DCE4E0]">
                      {item.definitionA}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#14533D]/25 bg-white p-3.5 dark:border-white/15 dark:bg-[#111F1C]">
                    <p className="text-xs font-bold text-[#14533D] dark:text-[#4AD295]">
                      {item.termB}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#16221E] sm:text-sm dark:text-[#DCE4E0]">
                      {item.definitionB}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-1 text-xs text-[#5B6B65] sm:flex-row sm:items-center sm:justify-between dark:text-[#9EB0AA]">
                  <p>
                    <strong className="text-[#16221E] dark:text-[#F3EFE6]">
                      مثال عملي:{' '}
                    </strong>
                    {item.practicalExample}
                  </p>
                  <span className="shrink-0 font-semibold text-[#14533D] dark:text-[#E9CE78]">
                    {item.evidence}
                  </span>
                </div>
              </article>
            ))
          )}
        </div>
      )}

      {/* ==================== 3. VIRTUES OF DEEDS ==================== */}
      {effectiveSubTab === 'virtues' && (
        <div
          data-testid="encyclopedia-virtues-list"
          className="grid grid-cols-1 gap-3.5 lg:grid-cols-2"
        >
          {filteredVirtues.length === 0 ? (
            <div className="col-span-full rounded-2xl bg-[#FAF8F5] p-8 text-center text-sm text-[#5B6B65] dark:bg-[#0A1412] dark:text-[#9EB0AA]">
              لا توجد نتائج مطابقة للبحث.
            </div>
          ) : (
            filteredVirtues.map((item) => {
              const isPracticed = practicedSet.has(item.id);
              return (
                <article
                  key={item.id}
                  className={`flex flex-col justify-between space-y-3 rounded-2xl border p-4 transition-colors ${
                    isPracticed
                      ? 'border-[#2E9E6B]/45 bg-[#2E9E6B]/6 dark:bg-[#10261E]'
                      : 'border-[#E5DEC9] bg-[#FAF8F5] dark:border-white/10 dark:bg-[#0A1412]/75'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="flex items-start gap-2 text-sm font-bold text-[#16221E] sm:text-base dark:text-[#F3EFE6]">
                        <Sparkles
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#D4AF37]"
                          aria-hidden="true"
                        />
                        <span>{item.deed}</span>
                      </h3>
                    </div>
                    <p className="text-xs font-bold leading-relaxed text-[#14533D] sm:text-sm dark:text-[#4AD295]">
                      الأجر والثمرة: {item.reward}
                    </p>
                    <p className="text-xs text-[#5B6B65] dark:text-[#9EB0AA]">
                      الوقت المناسب: {item.timing} · {item.source}
                    </p>
                    <p className="rounded-xl border border-[#D4AF37]/25 bg-white px-3 py-2 text-xs leading-relaxed text-[#16221E] dark:bg-[#111F1C] dark:text-[#E9CE78]">
                      {item.evidence}
                    </p>
                  </div>

                  <div className="pt-1">
                    <button
                      type="button"
                      data-testid={`virtue-toggle-${item.id}`}
                      onClick={() => onTogglePracticedVirtue(item.id)}
                      className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl px-4 text-xs font-bold transition-colors ${
                        isPracticed
                          ? 'border border-[#2E9E6B] bg-[#2E9E6B] text-white dark:border-[#4AD295]/70 dark:bg-[#1E7A52] dark:text-[#F4EFE4]'
                          : 'border border-[#E5DEC9] bg-white text-[#16221E] hover:border-[#D4AF37]/60 dark:border-white/15 dark:bg-[#111F1C] dark:text-[#F3EFE6]'
                      }`}
                    >
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      <span>
                        {isPracticed
                          ? 'داومتُ على هذا العمل بحمد الله ✓'
                          : 'إضافة لأعمالي المطبّقة'}
                      </span>
                    </button>
                  </div>
                </article>
              );
            })
          )}
        </div>
      )}

      {/* ==================== 4. MAJOR SINS WARNING ==================== */}
      {effectiveSubTab === 'major_sins' && (
        <div
          data-testid="encyclopedia-major-sins-list"
          className="grid grid-cols-1 gap-3.5 lg:grid-cols-2"
        >
          {filteredMajorSins.length === 0 ? (
            <div className="col-span-full rounded-2xl bg-[#FAF8F5] p-8 text-center text-sm text-[#5B6B65] dark:bg-[#0A1412] dark:text-[#9EB0AA]">
              لا توجد نتائج مطابقة للبحث.
            </div>
          ) : (
            filteredMajorSins.map((item) => (
              <article
                key={item.id}
                className="space-y-2.5 rounded-2xl border border-[#E5DEC9] bg-[#FAF8F5] p-4 dark:border-white/10 dark:bg-[#0A1412]/75"
              >
                <div className="flex items-start gap-2.5">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-rose-500/12 text-xs font-bold text-rose-700 tabular-nums dark:text-rose-300">
                    {formatArabicNumber(item.number)}
                  </span>
                  <div>
                    <h3 className="flex items-center gap-1.5 text-sm font-bold text-[#16221E] sm:text-base dark:text-[#F3EFE6]">
                      <ShieldAlert
                        className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-300"
                        aria-hidden="true"
                      />
                      <span>{item.title}</span>
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#586A63] sm:text-sm dark:text-[#C5D1CC]">
                      {item.definition}
                    </p>
                  </div>
                </div>

                <p className="rounded-xl border border-[#D4AF37]/25 bg-white px-3 py-2 text-xs leading-relaxed text-[#14533D] dark:bg-[#111F1C] dark:text-[#E9CE78]">
                  {item.evidence}
                </p>

                <p className="text-xs leading-relaxed text-[#16221E] dark:text-[#DCE4E0]">
                  <strong className="text-[#14533D] dark:text-[#4AD295]">
                    الوقاية والتوبة:{' '}
                  </strong>
                  {item.preventionAndRepentance}
                </p>
              </article>
            ))
          )}
        </div>
      )}

      {/* ==================== 5. MIRATH & EDUCATIONAL INHERITANCE SIMPLIFIER ==================== */}
      {effectiveSubTab === 'mirath' && (
        <div data-testid="encyclopedia-mirath-section" className="space-y-5">
          {/* Quick Reference of the 6 Quranic Shares */}
          <div className="overflow-hidden rounded-2xl border border-[#D4AF37]/30">
            <div className="flex items-center gap-2 bg-[#14533D]/8 px-4 py-3 text-xs font-bold text-[#14533D] sm:text-sm dark:bg-[#D4AF37]/15 dark:text-[#E9CE78]">
              <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>الفروض الستة المقدّرة في كتاب الله تعالى (سورة النساء)</span>
            </div>
            <div className="divide-y divide-[#E5DEC9]/70 dark:divide-white/10">
              {SIX_QURANIC_SHARES.map((row) => (
                <div
                  key={row.fraction}
                  className="flex flex-col justify-between gap-1 bg-white px-4 py-2.5 text-xs sm:flex-row sm:items-center sm:text-sm dark:bg-[#0D1A17]"
                >
                  <span className="font-bold text-[#14533D] dark:text-[#E9CE78]">
                    {row.fraction}
                  </span>
                  <span className="text-[#586A63] dark:text-[#C5D1CC]">
                    {row.heirs}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Interactive Educational Inheritance Simplifier */}
          <div className="rounded-2xl border border-[#E5DEC9] bg-[#FAF8F5] p-4 sm:p-5 dark:border-white/10 dark:bg-[#0A1412]/80">
            <div className="flex items-center gap-2">
              <Calculator
                className="h-5 w-5 text-[#14533D] dark:text-[#D4AF37]"
                aria-hidden="true"
              />
              <h3 className="text-base font-bold text-[#16221E] dark:text-[#F3EFE6]">
                مُبسِّط الأنصبة الأساسية للميراث (للأسرة المباشرة)
              </h3>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-[#5B6B65] dark:text-[#9EB0AA]">
              أداة تعليمية توضح الحقوق المرتّبة (التجهيز والديون ثم الوصية بحد أقصى الثلث ثم قسمة الورثة المباشرين). في القضايا الواقعية المعقدة (الإخوة والأجداد والجدات والحجب) يُرجع للمحكمة الشرعية أو دار الإفتاء.
            </p>

            {/* Financial Inputs */}
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <label className="block space-y-1 text-xs font-semibold text-[#16221E] dark:text-[#E6EAE8]">
                <span>إجمالي قيمة التركة</span>
                <input
                  type="number"
                  min={0}
                  data-testid="mirath-total-input"
                  value={mirathInput.totalEstate || ''}
                  onChange={(e) =>
                    setMirathInput((prev) => ({
                      ...prev,
                      totalEstate: Math.max(0, Number(e.target.value) || 0),
                    }))
                  }
                  className="min-h-[44px] w-full rounded-xl border border-[#E5DEC9] bg-white px-3 text-sm font-bold tabular-nums text-[#16221E] dark:border-white/15 dark:bg-[#111F1C] dark:text-[#F3EFE6]"
                />
              </label>

              <label className="block space-y-1 text-xs font-semibold text-[#16221E] dark:text-[#E6EAE8]">
                <span>الديون ومؤنة التجهيز</span>
                <input
                  type="number"
                  min={0}
                  data-testid="mirath-debts-input"
                  value={mirathInput.funeralAndDebts || ''}
                  onChange={(e) =>
                    setMirathInput((prev) => ({
                      ...prev,
                      funeralAndDebts: Math.max(0, Number(e.target.value) || 0),
                    }))
                  }
                  className="min-h-[44px] w-full rounded-xl border border-[#E5DEC9] bg-white px-3 text-sm font-bold tabular-nums text-[#16221E] dark:border-white/15 dark:bg-[#111F1C] dark:text-[#F3EFE6]"
                />
              </label>

              <label className="block space-y-1 text-xs font-semibold text-[#16221E] dark:text-[#E6EAE8]">
                <span>وصية لغير وارث (بحد أقصى ⅓)</span>
                <input
                  type="number"
                  min={0}
                  data-testid="mirath-wasiyyah-input"
                  value={mirathInput.wasiyyahAmount || ''}
                  onChange={(e) =>
                    setMirathInput((prev) => ({
                      ...prev,
                      wasiyyahAmount: Math.max(0, Number(e.target.value) || 0),
                    }))
                  }
                  className="min-h-[44px] w-full rounded-xl border border-[#E5DEC9] bg-white px-3 text-sm font-bold tabular-nums text-[#16221E] dark:border-white/15 dark:bg-[#111F1C] dark:text-[#F3EFE6]"
                />
              </label>
            </div>

            {/* Heirs Controls */}
            <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
              {/* Spouse */}
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-[#16221E] dark:text-[#E6EAE8]">
                  أحد الزوجين
                </p>
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      { key: 'none', label: 'لا يوجد' },
                      { key: 'husband', label: 'زوج' },
                      { key: 'wife', label: 'زوجة' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.key}
                      type="button"
                      data-testid={`mirath-spouse-${opt.key}`}
                      onClick={() =>
                        setMirathInput((prev) => ({ ...prev, spouse: opt.key }))
                      }
                      className={`min-h-[42px] rounded-xl border text-xs font-bold transition-colors ${
                        mirathInput.spouse === opt.key
                          ? 'border-[#14533D] bg-[#14533D] text-white dark:border-[#D4AF37] dark:bg-[#D4AF37] dark:text-[#0A1412]'
                          : 'border-[#E5DEC9] bg-white text-[#5B6B65] dark:border-white/10 dark:bg-[#111F1C] dark:text-[#9EB0AA]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Parents */}
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-[#16221E] dark:text-[#E6EAE8]">
                  الوالدان على قيد الحياة
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    data-testid="mirath-toggle-father"
                    onClick={() =>
                      setMirathInput((prev) => ({
                        ...prev,
                        hasFather: !prev.hasFather,
                      }))
                    }
                    className={`min-h-[42px] rounded-xl border text-xs font-bold transition-colors ${
                      mirathInput.hasFather
                        ? 'border-[#14533D] bg-[#14533D] text-white dark:border-[#D4AF37] dark:bg-[#D4AF37] dark:text-[#0A1412]'
                        : 'border-[#E5DEC9] bg-white text-[#5B6B65] dark:border-white/10 dark:bg-[#111F1C] dark:text-[#9EB0AA]'
                    }`}
                  >
                    الأب {mirathInput.hasFather ? '✓' : ''}
                  </button>
                  <button
                    type="button"
                    data-testid="mirath-toggle-mother"
                    onClick={() =>
                      setMirathInput((prev) => ({
                        ...prev,
                        hasMother: !prev.hasMother,
                      }))
                    }
                    className={`min-h-[42px] rounded-xl border text-xs font-bold transition-colors ${
                      mirathInput.hasMother
                        ? 'border-[#14533D] bg-[#14533D] text-white dark:border-[#D4AF37] dark:bg-[#D4AF37] dark:text-[#0A1412]'
                        : 'border-[#E5DEC9] bg-white text-[#5B6B65] dark:border-white/10 dark:bg-[#111F1C] dark:text-[#9EB0AA]'
                    }`}
                  >
                    الأم {mirathInput.hasMother ? '✓' : ''}
                  </button>
                </div>
              </div>

              {/* Sons & Daughters Counters */}
              <div className="flex items-center justify-between rounded-xl border border-[#E5DEC9] bg-white px-3.5 py-2 dark:border-white/10 dark:bg-[#111F1C]">
                <span className="text-xs font-bold text-[#16221E] dark:text-[#F3EFE6]">
                  عدد الأبناء الذكور
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="إنقاص عدد الأبناء"
                    onClick={() =>
                      setMirathInput((prev) => ({
                        ...prev,
                        sonsCount: Math.max(0, prev.sonsCount - 1),
                      }))
                    }
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5DEC9] text-sm font-bold dark:border-white/15"
                  >
                    -
                  </button>
                  <span
                    data-testid="mirath-sons-count"
                    className="w-6 text-center text-sm font-bold tabular-nums"
                  >
                    {formatArabicNumber(mirathInput.sonsCount)}
                  </span>
                  <button
                    type="button"
                    aria-label="زيادة عدد الأبناء"
                    onClick={() =>
                      setMirathInput((prev) => ({
                        ...prev,
                        sonsCount: Math.min(15, prev.sonsCount + 1),
                      }))
                    }
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5DEC9] text-sm font-bold dark:border-white/15"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-[#E5DEC9] bg-white px-3.5 py-2 dark:border-white/10 dark:bg-[#111F1C]">
                <span className="text-xs font-bold text-[#16221E] dark:text-[#F3EFE6]">
                  عدد البنات
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="إنقاص عدد البنات"
                    onClick={() =>
                      setMirathInput((prev) => ({
                        ...prev,
                        daughtersCount: Math.max(0, prev.daughtersCount - 1),
                      }))
                    }
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5DEC9] text-sm font-bold dark:border-white/15"
                  >
                    -
                  </button>
                  <span
                    data-testid="mirath-daughters-count"
                    className="w-6 text-center text-sm font-bold tabular-nums"
                  >
                    {formatArabicNumber(mirathInput.daughtersCount)}
                  </span>
                  <button
                    type="button"
                    aria-label="زيادة عدد البنات"
                    onClick={() =>
                      setMirathInput((prev) => ({
                        ...prev,
                        daughtersCount: Math.min(15, prev.daughtersCount + 1),
                      }))
                    }
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5DEC9] text-sm font-bold dark:border-white/15"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            {/* Calculation Results */}
            <div
              data-testid="mirath-result-box"
              className="mt-5 space-y-3 rounded-2xl border border-[#D4AF37]/30 bg-white p-4 dark:bg-[#111F1C]"
            >
              {!mirathResult.valid ? (
                <p className="text-xs font-semibold text-amber-700 dark:text-amber-300">
                  {mirathResult.errorMessage}
                </p>
              ) : (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5DEC9]/70 pb-3 text-xs tabular-nums dark:border-white/10">
                    <span className="text-[#5B6B65] dark:text-[#9EB0AA]">
                      صافي التركة القابلة للقسمة:{' '}
                      <strong className="text-sm text-[#14533D] dark:text-[#E9CE78]">
                        {formatMoneyAr(mirathResult.distributableEstate)}
                      </strong>
                    </span>
                    {mirathResult.appliedWasiyyah > 0 && (
                      <span className="text-[#5B6B65] dark:text-[#9EB0AA]">
                        الوصية المنفّذة:{' '}
                        <strong>{formatMoneyAr(mirathResult.appliedWasiyyah)}</strong>
                      </span>
                    )}
                  </div>

                  {mirathResult.shares.length > 0 && (
                    <div className="space-y-2.5">
                      {mirathResult.shares.map((row) => (
                        <div
                          key={row.heirLabel}
                          className="flex flex-col justify-between gap-2 rounded-xl border border-[#E5DEC9] bg-[#FAF8F5] px-3.5 py-3 sm:flex-row sm:items-center dark:border-white/10 dark:bg-[#0A1412]"
                        >
                          <div>
                            <p className="text-sm font-bold text-[#16221E] dark:text-[#F3EFE6]">
                              {row.heirLabel}{' '}
                              <span className="text-xs font-semibold text-[#14533D] dark:text-[#E9CE78]">
                                — {row.fractionLabel}
                              </span>
                            </p>
                            <p className="mt-0.5 text-xs text-[#5B6B65] dark:text-[#9EB0AA]">
                              {row.reason}
                            </p>
                          </div>

                          <div className="text-right tabular-nums sm:text-left">
                            <p className="text-sm font-bold text-[#14533D] dark:text-[#4AD295]">
                              {formatMoneyAr(row.amount)} ({formatMoneyAr(row.percentage)}٪)
                            </p>
                            {row.perPersonAmount !== undefined && (
                              <p className="text-xs text-[#5B6B65] dark:text-[#9EB0AA]">
                                لكل فرد: {formatMoneyAr(row.perPersonAmount)}
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {mirathResult.unallocatedRemainder > 0.01 && (
                    <p className="text-xs font-semibold text-amber-700 tabular-nums dark:text-amber-300">
                      المتبقي بعد الفروض المذكورة:{' '}
                      {formatMoneyAr(mirathResult.unallocatedRemainder)}
                    </p>
                  )}

                  {mirathResult.notes.map((n, i) => (
                    <p
                      key={i}
                      className="text-xs leading-relaxed text-[#586A63] dark:text-[#9EB0AA]"
                    >
                      • {n}
                    </p>
                  ))}
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
