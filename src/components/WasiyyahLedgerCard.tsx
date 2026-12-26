import React, { useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileText,
  Pencil,
  Plus,
  ScrollText,
  Share2,
  Trash2,
  UserCheck,
} from 'lucide-react';
import type {
  WasiyyahItem,
  WasiyyahItemKind,
  WasiyyahState,
} from '../types/wird';
import { WASIYYAH_SHARIA_TEMPLATE } from '../utils/toolsMasterLogic';
import { formatArabicNumber } from '../utils/wirdLogic';
import { PrivacyPinGate } from './PrivacyPinGate';

interface WasiyyahLedgerCardProps {
  wasiyyah: WasiyyahState;
  onUpdateWasiyyah: (next: WasiyyahState) => void;
  privacyPinHash?: string | null;
  isPrivacyUnlocked: boolean;
  onUnlockPrivacy: () => void;
}

const KIND_META: Record<WasiyyahItemKind, { label: string; short: string }> = {
  debt_owed_by_me: { label: 'دَين عليّ للناس (واجب السداد)', short: 'دَين عليّ' },
  debt_owed_to_me: { label: 'دَين لي عند الناس', short: 'دَين لي' },
  trust_amanah: { label: 'أمانة أو وديعة عندي', short: 'أمانة عندي' },
  sadaqah_jariyah: { label: 'وصية خير أو صدقة جارية', short: 'صدقة جارية' },
};

const KIND_KEYS: WasiyyahItemKind[] = [
  'debt_owed_by_me',
  'debt_owed_to_me',
  'trust_amanah',
  'sadaqah_jariyah',
];

export const WasiyyahLedgerCard: React.FC<WasiyyahLedgerCardProps> = ({
  wasiyyah,
  onUpdateWasiyyah,
  privacyPinHash,
  isPrivacyUnlocked,
  onUnlockPrivacy,
}) => {
  const [messageDraft, setMessageDraft] = useState(wasiyyah.personalMessage);
  const [executorNameDraft, setExecutorNameDraft] = useState(
    wasiyyah.executorName ?? ''
  );
  const [executorPhoneDraft, setExecutorPhoneDraft] = useState(
    wasiyyah.executorPhone ?? ''
  );
  const [digitalNotesDraft, setDigitalNotesDraft] = useState(
    wasiyyah.digitalNotes ?? ''
  );
  const [savedFlash, setSavedFlash] = useState(false);
  const [copiedFlash, setCopiedFlash] = useState(false);

  const [kind, setKind] = useState<WasiyyahItemKind>('debt_owed_by_me');
  const [personName, setPersonName] = useState('');
  const [amountOrDetail, setAmountOrDetail] = useState('');
  const [notes, setNotes] = useState('');

  // Filtering
  const [statusFilter, setStatusFilter] = useState<'all' | 'open' | 'settled'>(
    'all'
  );
  const [kindFilter, setKindFilter] = useState<'all' | WasiyyahItemKind>('all');

  // Inline Editing
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editKind, setEditKind] = useState<WasiyyahItemKind>('debt_owed_by_me');
  const [editPerson, setEditPerson] = useState('');
  const [editDetail, setEditDetail] = useState('');
  const [editNotes, setEditNotes] = useState('');

  const unsettledCount = useMemo(
    () => wasiyyah.items.filter((i) => !i.settled).length,
    [wasiyyah.items]
  );

  const filteredItems = useMemo(() => {
    return wasiyyah.items.filter((item) => {
      if (statusFilter === 'open' && item.settled) return false;
      if (statusFilter === 'settled' && !item.settled) return false;
      if (kindFilter !== 'all' && item.kind !== kindFilter) return false;
      return true;
    });
  }, [wasiyyah.items, statusFilter, kindFilter]);

  const handleSaveWasiyyahDetails = () => {
    onUpdateWasiyyah({
      ...wasiyyah,
      personalMessage: messageDraft.trim(),
      executorName: executorNameDraft.trim() || undefined,
      executorPhone: executorPhoneDraft.trim() || undefined,
      digitalNotes: digitalNotesDraft.trim() || undefined,
      updatedAt: new Date().toISOString(),
    });
    setSavedFlash(true);
    window.setTimeout(() => setSavedFlash(false), 1600);
  };

  const handleInsertShariaTemplate = () => {
    setMessageDraft((prev) => {
      const trimmed = prev.trim();
      if (!trimmed) return WASIYYAH_SHARIA_TEMPLATE;
      if (trimmed.includes('هذا ما أوصى به العبد الفقير')) return prev;
      return `${WASIYYAH_SHARIA_TEMPLATE}\n\n${trimmed}`;
    });
  };

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    const person = personName.trim();
    const detail = amountOrDetail.trim();
    if (!person || !detail) return;

    const newItem: WasiyyahItem = {
      id: `ws-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      kind,
      personName: person,
      amountOrDetail: detail,
      notes: notes.trim() || undefined,
      settled: false,
      createdAt: new Date().toISOString(),
    };

    onUpdateWasiyyah({
      ...wasiyyah,
      items: [newItem, ...wasiyyah.items],
      updatedAt: new Date().toISOString(),
    });

    setPersonName('');
    setAmountOrDetail('');
    setNotes('');
  };

  const startEditItem = (item: WasiyyahItem) => {
    setEditingId(item.id);
    setEditKind(item.kind);
    setEditPerson(item.personName);
    setEditDetail(item.amountOrDetail);
    setEditNotes(item.notes ?? '');
  };

  const saveEditItem = (id: string) => {
    const p = editPerson.trim();
    const d = editDetail.trim();
    if (!p || !d) return;
    onUpdateWasiyyah({
      ...wasiyyah,
      items: wasiyyah.items.map((item) =>
        item.id === id
          ? {
              ...item,
              kind: editKind,
              personName: p,
              amountOrDetail: d,
              notes: editNotes.trim() || undefined,
            }
          : item
      ),
      updatedAt: new Date().toISOString(),
    });
    setEditingId(null);
  };

  const handleToggleSettled = (id: string) => {
    onUpdateWasiyyah({
      ...wasiyyah,
      items: wasiyyah.items.map((item) =>
        item.id === id ? { ...item, settled: !item.settled } : item
      ),
      updatedAt: new Date().toISOString(),
    });
  };

  const handleDeleteItem = (id: string) => {
    onUpdateWasiyyah({
      ...wasiyyah,
      items: wasiyyah.items.filter((item) => item.id !== id),
      updatedAt: new Date().toISOString(),
    });
    if (editingId === id) setEditingId(null);
  };

  const buildFormalDocument = (): string => {
    const lines: string[] = [
      '═══════════════════════════════════',
      '📜 وصيتي الشرعية ودفتر الديون والأمانات',
      '═══════════════════════════════════',
      '',
    ];
    if (messageDraft.trim()) {
      lines.push('— نص الوصية:', messageDraft.trim(), '');
    }
    if (executorNameDraft.trim() || executorPhoneDraft.trim()) {
      lines.push('— الوصيّ المؤتمن لتنفيذ الوصية:');
      if (executorNameDraft.trim()) lines.push(`الاسم: ${executorNameDraft.trim()}`);
      if (executorPhoneDraft.trim())
        lines.push(`الهاتف / التواصل: ${executorPhoneDraft.trim()}`);
      lines.push('');
    }
    if (digitalNotesDraft.trim()) {
      lines.push(
        '— ملاحظات الحسابات الرقمية والأوراق المهمة:',
        digitalNotesDraft.trim(),
        ''
      );
    }
    const openItems = wasiyyah.items.filter((i) => !i.settled);
    if (openItems.length > 0) {
      lines.push('— البنود القائمة (الديون والأمانات والصدقات الجارية):');
      for (const item of openItems) {
        lines.push(
          `• [${KIND_META[item.kind].short}] ${item.personName} — ${item.amountOrDetail}${item.notes ? ` (${item.notes})` : ''}`
        );
      }
    } else {
      lines.push('لا توجد ديون أو أمانات قائمة بحمد الله.');
    }
    lines.push('', `آخر تحديث: ${new Date().toLocaleDateString('ar-EG')}`);
    return lines.join('\n');
  };

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard?.writeText(buildFormalDocument());
      setCopiedFlash(true);
      window.setTimeout(() => setCopiedFlash(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleDownloadTxt = () => {
    try {
      const content = buildFormalDocument();
      const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `wasiyyah-${new Date().toISOString().slice(0, 10)}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      // Ignore download failure
    }
  };

  const handleWhatsAppShare = () => {
    const text = buildFormalDocument();
    if (typeof navigator !== 'undefined' && navigator.share) {
      void navigator.share({ title: 'وصيتي ودفتر الأمانات', text }).catch(() => {});
      return;
    }
    const waUrl = `https://wa.me/?text=${encodeURIComponent(text)}`;
    const link = document.createElement('a');
    link.href = waUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.click();
  };

  return (
    <PrivacyPinGate
      pinHash={privacyPinHash}
      isUnlocked={isPrivacyUnlocked}
      onUnlock={onUnlockPrivacy}
      sectionTitle="وصية المسلم ودفتر الأمانات"
      description="الوصية والديون والأمانات محفوظة محلياً فقط ومحمية برمزك السري."
    >
      <section
        aria-labelledby="wasiyyah-heading"
        data-testid="wasiyyah-ledger-card"
        className="sanctuary-card rounded-3xl p-5 sm:p-6"
      >
        {/* Header + Export Actions */}
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 text-[#14533D] dark:text-[#D4AF37]">
              <FileText className="h-5 w-5" aria-hidden="true" />
              <h2
                id="wasiyyah-heading"
                className="text-lg font-bold text-[#16221E] dark:text-[#F3EFE6]"
              >
                وصية المسلم ودفتر الديون والأمانات
              </h2>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-[#5B6B65] dark:text-[#9EB0AA]">
              «ما حق امرئ مسلم له شيء يوصي فيه يبيت ليلتين إلا ووصيته مكتوبة
              عنده» — محفوظة بخصوصية تامة على جهازك فقط.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              data-testid="wasiyyah-download-txt-btn"
              onClick={handleDownloadTxt}
              className="btn-secondary inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3 text-xs font-semibold whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>ملف TXT</span>
            </button>
            <button
              type="button"
              onClick={() => void handleCopySummary()}
              className="btn-secondary inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3 text-xs font-semibold whitespace-nowrap"
            >
              {copiedFlash ? (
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
            <button
              type="button"
              onClick={handleWhatsAppShare}
              aria-label="مشاركة الوصية"
              className="btn-secondary inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-xl text-xs font-semibold"
            >
              <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Personal Wasiyyah Letter + Sharia Template */}
        <div className="mt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="wasiyyah-message-input"
              className="block text-xs font-bold text-[#5B6B65] dark:text-[#9EB0AA]"
            >
              رسالتي ووصيتي لأهلي
            </label>
            <button
              type="button"
              data-testid="wasiyyah-template-btn"
              onClick={handleInsertShariaTemplate}
              className="inline-flex min-h-[32px] items-center gap-1.5 rounded-xl border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-2.5 text-[11px] font-bold text-[#14533D] hover:bg-[#D4AF37]/20 dark:text-[#E9CE78]"
            >
              <ScrollText className="h-3.5 w-3.5" aria-hidden="true" />
              <span>إدراج الصيغة الشرعية المأثورة</span>
            </button>
          </div>

          <textarea
            id="wasiyyah-message-input"
            data-testid="wasiyyah-message-input"
            rows={4}
            maxLength={4000}
            value={messageDraft}
            onChange={(e) => setMessageDraft(e.target.value)}
            placeholder="أوصيكم بتقوى الله، وصلة الرحم، وقضاء ما عليّ من ديون، والإكثار من الدعاء لي بالرحمة..."
            className="mt-1.5 w-full rounded-2xl border border-[#E5DEC9] bg-[#FAF8F5] p-3.5 text-sm leading-relaxed text-[#16221E] focus-visible:outline-2 focus-visible:outline-[#D4AF37] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#F3EFE6]"
          />

          {/* Trusted Executor & Digital Notes */}
          <div className="mt-3 rounded-2xl border border-[#E5DEC9]/80 bg-[#FAF8F5] p-3.5 dark:border-white/10 dark:bg-[#0A1412]/70">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#14533D] dark:text-[#E9CE78]">
              <UserCheck className="h-4 w-4" aria-hidden="true" />
              <span>الوصيّ المؤتمن وملاحظات الحسابات والأوراق المهمة</span>
            </div>
            <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <input
                type="text"
                data-testid="wasiyyah-executor-name-input"
                maxLength={100}
                value={executorNameDraft}
                onChange={(e) => setExecutorNameDraft(e.target.value)}
                aria-label="اسم الوصي المؤتمن"
                placeholder="اسم الوصيّ المؤتمن (أخي / زوجتي / صديق ثقة)"
                className="min-h-[40px] w-full rounded-xl border border-[#E5DEC9] bg-white px-3 text-xs text-[#16221E] dark:border-white/10 dark:bg-[#111F1C] dark:text-[#F3EFE6]"
              />
              <input
                type="text"
                data-testid="wasiyyah-executor-phone-input"
                maxLength={50}
                value={executorPhoneDraft}
                onChange={(e) => setExecutorPhoneDraft(e.target.value)}
                aria-label="رقم تواصل الوصي"
                placeholder="رقم الهاتف أو وسيلة التواصل (اختياري)"
                className="min-h-[40px] w-full rounded-xl border border-[#E5DEC9] bg-white px-3 text-xs text-[#16221E] dark:border-white/10 dark:bg-[#111F1C] dark:text-[#F3EFE6]"
              />
            </div>
            <textarea
              rows={2}
              data-testid="wasiyyah-digital-notes-input"
              maxLength={1500}
              value={digitalNotesDraft}
              onChange={(e) => setDigitalNotesDraft(e.target.value)}
              aria-label="ملاحظات الحسابات الرقمية والأوراق المهمة"
              placeholder="ملاحظة عن مكان الأوراق المهمة، الحسابات البنكية أو الرقمية، وما يُغلق منها..."
              className="mt-2.5 w-full rounded-xl border border-[#E5DEC9] bg-white p-2.5 text-xs leading-relaxed text-[#16221E] dark:border-white/10 dark:bg-[#111F1C] dark:text-[#F3EFE6]"
            />
          </div>

          <div className="mt-2.5 flex justify-end">
            <button
              type="button"
              data-testid="wasiyyah-save-message-btn"
              onClick={handleSaveWasiyyahDetails}
              className="btn-primary min-h-[40px] rounded-xl px-4 text-xs font-bold"
            >
              {savedFlash ? 'تم حفظ الوصية والبيانات ✓' : 'حفظ نص الوصية والوصيّ'}
            </button>
          </div>
        </div>

        {/* Add Debt / Trust / Sadaqah Jariyah Form */}
        <form
          onSubmit={handleAddItem}
          className="mt-5 space-y-3 border-t border-[#E5DEC9]/70 pt-4 dark:border-white/10"
        >
          <div className="flex items-center justify-between text-xs">
            <h3 className="font-bold text-[#16221E] dark:text-[#F3EFE6]">
              إضافة دَين أو أمانة أو وصية
            </h3>
            <span className="text-[#5B6B65] tabular-nums dark:text-[#9EB0AA]">
              قائمة حالياً: {formatArabicNumber(unsettledCount)}
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {KIND_KEYS.map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setKind(k)}
                className={`min-h-[36px] rounded-xl border px-3 text-xs font-semibold transition-colors ${
                  kind === k
                    ? 'border-[#14533D] bg-[#14533D] text-white dark:border-[#D4AF37] dark:bg-[#D4AF37] dark:text-[#0A1412]'
                    : 'border-[#E5DEC9] bg-[#FAF8F5] text-[#5B6B65] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#9EB0AA]'
                }`}
              >
                {KIND_META[k].short}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="wasiyyah-person"
                className="block text-xs font-semibold text-[#5B6B65] dark:text-[#9EB0AA]"
              >
                الاسم / الجهة
              </label>
              <input
                id="wasiyyah-person"
                data-testid="wasiyyah-person-input"
                type="text"
                required
                maxLength={100}
                value={personName}
                onChange={(e) => setPersonName(e.target.value)}
                placeholder="مثال: أخي محمد / جمعية خيرية"
                className="mt-1 min-h-[42px] w-full rounded-xl border border-[#E5DEC9] bg-[#FAF8F5] px-3 text-sm text-[#16221E] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#F3EFE6]"
              />
            </div>

            <div>
              <label
                htmlFor="wasiyyah-detail"
                className="block text-xs font-semibold text-[#5B6B65] dark:text-[#9EB0AA]"
              >
                المبلغ أو تفاصيل الأمانة
              </label>
              <input
                id="wasiyyah-detail"
                data-testid="wasiyyah-detail-input"
                type="text"
                required
                maxLength={160}
                value={amountOrDetail}
                onChange={(e) => setAmountOrDetail(e.target.value)}
                placeholder="مثال: ٢٠٠٠ جنيه / كتاب مُستعار"
                className="mt-1 min-h-[42px] w-full rounded-xl border border-[#E5DEC9] bg-[#FAF8F5] px-3 text-sm text-[#16221E] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#F3EFE6]"
              />
            </div>
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              maxLength={200}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              aria-label="ملاحظة إضافية"
              placeholder="ملاحظة اختيارية (مكان الحفظ أو موعد السداد)..."
              className="min-h-[42px] flex-1 rounded-xl border border-[#E5DEC9] bg-[#FAF8F5] px-3 text-xs text-[#16221E] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#F3EFE6]"
            />
            <button
              type="submit"
              data-testid="wasiyyah-add-btn"
              className="btn-primary inline-flex min-h-[42px] shrink-0 items-center gap-1 rounded-xl px-4 text-xs font-bold"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>إضافة</span>
            </button>
          </div>
        </form>

        {/* Filter Bar & Ledger List */}
        {wasiyyah.items.length > 0 && (
          <div className="mt-5 border-t border-[#E5DEC9]/70 pt-4 dark:border-white/10">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ['all', `الكل (${formatArabicNumber(wasiyyah.items.length)})`],
                    ['open', `قائمة (${formatArabicNumber(unsettledCount)})`],
                    [
                      'settled',
                      `مسدّدة (${formatArabicNumber(wasiyyah.items.length - unsettledCount)})`,
                    ],
                  ] as const
                ).map(([val, label]) => (
                  <button
                    key={val}
                    type="button"
                    data-testid={`wasiyyah-filter-status-${val}`}
                    onClick={() => setStatusFilter(val)}
                    className={`min-h-[34px] rounded-xl px-3 text-[11px] font-bold transition-colors ${
                      statusFilter === val
                        ? 'bg-[#14533D] text-white dark:bg-[#D4AF37] dark:text-[#0A1412]'
                        : 'border border-[#E5DEC9] bg-[#FAF8F5] text-[#5B6B65] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#9EB0AA]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <select
                aria-label="تصفية حسب النوع"
                value={kindFilter}
                onChange={(e) =>
                  setKindFilter(e.target.value as 'all' | WasiyyahItemKind)
                }
                className="min-h-[34px] rounded-xl border border-[#E5DEC9] bg-[#FAF8F5] px-2.5 text-[11px] font-semibold text-[#16221E] dark:border-white/10 dark:bg-[#0A1412] dark:text-[#F3EFE6]"
              >
                <option value="all">كل الأنواع</option>
                {KIND_KEYS.map((k) => (
                  <option key={k} value={k}>
                    {KIND_META[k].short}
                  </option>
                ))}
              </select>
            </div>

            {filteredItems.length === 0 ? (
              <p className="mt-3 text-center text-xs text-[#5B6B65] dark:text-[#9EB0AA]">
                لا توجد بنود مطابقة للتصفية الحالية.
              </p>
            ) : (
              <div className="mt-3 space-y-2.5">
                {filteredItems.map((item) => {
                  const isEditing = editingId === item.id;
                  return (
                    <article
                      key={item.id}
                      data-testid="wasiyyah-ledger-item"
                      className={`rounded-2xl border p-3.5 transition-colors ${
                        item.settled
                          ? 'border-[#2E9E6B]/30 bg-[#2E9E6B]/8 opacity-85'
                          : 'border-[#E5DEC9] bg-[#FAF8F5] dark:border-white/10 dark:bg-[#0A1412]'
                      }`}
                    >
                      {isEditing ? (
                        <div className="space-y-2">
                          <div className="flex flex-wrap gap-1.5">
                            {KIND_KEYS.map((k) => (
                              <button
                                key={k}
                                type="button"
                                onClick={() => setEditKind(k)}
                                className={`min-h-[32px] rounded-lg border px-2.5 text-[11px] font-bold ${
                                  editKind === k
                                    ? 'border-[#14533D] bg-[#14533D] text-white dark:border-[#D4AF37] dark:bg-[#D4AF37] dark:text-[#0A1412]'
                                    : 'border-[#E5DEC9] bg-white text-[#5B6B65] dark:border-white/10 dark:bg-[#111F1C] dark:text-[#9EB0AA]'
                                }`}
                              >
                                {KIND_META[k].short}
                              </button>
                            ))}
                          </div>
                          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                            <input
                              type="text"
                              value={editPerson}
                              onChange={(e) => setEditPerson(e.target.value)}
                              aria-label="تعديل الاسم"
                              className="min-h-[38px] rounded-xl border border-[#E5DEC9] bg-white px-3 text-xs text-[#16221E] dark:border-white/10 dark:bg-[#111F1C] dark:text-[#F3EFE6]"
                            />
                            <input
                              type="text"
                              value={editDetail}
                              onChange={(e) => setEditDetail(e.target.value)}
                              aria-label="تعديل التفاصيل"
                              className="min-h-[38px] rounded-xl border border-[#E5DEC9] bg-white px-3 text-xs text-[#16221E] dark:border-white/10 dark:bg-[#111F1C] dark:text-[#F3EFE6]"
                            />
                          </div>
                          <input
                            type="text"
                            value={editNotes}
                            onChange={(e) => setEditNotes(e.target.value)}
                            aria-label="تعديل الملاحظة"
                            placeholder="ملاحظة اختيارية..."
                            className="min-h-[38px] w-full rounded-xl border border-[#E5DEC9] bg-white px-3 text-xs text-[#16221E] dark:border-white/10 dark:bg-[#111F1C] dark:text-[#F3EFE6]"
                          />
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => saveEditItem(item.id)}
                              className="btn-primary min-h-[36px] rounded-xl px-3.5 text-xs font-bold"
                            >
                              حفظ التعديل
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingId(null)}
                              className="btn-secondary min-h-[36px] rounded-xl px-3 text-xs font-semibold"
                            >
                              إلغاء
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="min-w-0 flex-1">
                            <p className="text-[11px] font-bold text-[#14533D] dark:text-[#E9CE78]">
                              {KIND_META[item.kind].label}
                            </p>
                            <p
                              className={`mt-0.5 text-sm font-bold text-[#16221E] dark:text-[#F3EFE6] ${
                                item.settled ? 'line-through opacity-75' : ''
                              }`}
                            >
                              {item.personName} · {item.amountOrDetail}
                            </p>
                            {item.notes && (
                              <p className="mt-0.5 text-xs text-[#5B6B65] dark:text-[#9EB0AA]">
                                {item.notes}
                              </p>
                            )}
                          </div>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleToggleSettled(item.id)}
                              className={`inline-flex min-h-[36px] items-center gap-1 rounded-xl px-2.5 text-xs font-semibold ${
                                item.settled
                                  ? 'bg-[#2E9E6B]/20 text-[#14533D] dark:text-[#4AD295]'
                                  : 'border border-[#E5DEC9] bg-white text-[#5B6B65] dark:border-white/10 dark:bg-[#111F1C] dark:text-[#9EB0AA]'
                              }`}
                            >
                              <CheckCircle2
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                              <span>
                                {item.settled ? 'تمت التسوية ✓' : 'تحديد كمسدّد'}
                              </span>
                            </button>
                            <button
                              type="button"
                              data-testid="wasiyyah-edit-item-btn"
                              onClick={() => startEditItem(item)}
                              aria-label={`تعديل بند ${item.personName}`}
                              className="flex h-9 w-9 items-center justify-center rounded-xl text-[#5B6B65] hover:bg-black/5 dark:text-[#9EB0AA] dark:hover:bg-white/10"
                            >
                              <Pencil className="h-4 w-4" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteItem(item.id)}
                              aria-label={`حذف بند ${item.personName}`}
                              className="flex h-9 w-9 items-center justify-center rounded-xl text-[#5B6B65] hover:text-red-500 dark:text-[#9EB0AA]"
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </section>
    </PrivacyPinGate>
  );
};
