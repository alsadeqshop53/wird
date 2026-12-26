import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpenCheck,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Compass,
  Copy,
  Download,
  Plus,
  Sparkles,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  DUA_BARRIERS,
  DUA_ETIQUETTE_CONDITIONS,
  DUA_OPENING_CHECKLIST,
  ISTIKHARA_STEPS,
} from '../data/duasMasterData';
import { DUA_ANSWER_TIMES } from '../data/kaffarahAndDuaTimesData';
import type {
  CairoPrayerSchedule,
  IstikharaOutcome,
  IstikharaRecord,
} from '../types/wird';
import { speakArabicText, stopArabicSpeech } from '../utils/arabicSpeech';
import { downloadDhikrOrNameCardPng } from '../utils/dhikrCardImageExport';
import {
  buildPersonalizedIstikharaDua,
  evaluateLiveDuaAnswerTime,
  formatMinutesAsArabicDuration,
} from '../utils/duasMasterLogic';
import { formatDuaOrDhikrForShare } from '../utils/shareUtils';
import { formatArabicNumber } from '../utils/wirdLogic';
import { WhatsAppShareButton } from './WhatsAppShareButton';

interface DuaTimesAndIstikharaPanelProps {
  prayerSchedule?: CairoPrayerSchedule | null;
  nowMinutesFromMidnight: number;
  isFriday: boolean;
  istikharaLog: IstikharaRecord[];
  onAddIstikharaRecord: (matter: string, notes?: string) => void;
  onUpdateIstikharaOutcome: (
    id: string,
    outcome: IstikharaOutcome,
    notes?: string
  ) => void;
  onDeleteIstikharaRecord: (id: string) => void;
}

const OUTCOME_META: Record<
  IstikharaOutcome,
  { label: string; badgeClass: string }
> = {
  pending: {
    label: 'قيد الانتظار والتيسير',
    badgeClass: 'text-[#8C6D1F] dark:text-[#E5C66F]',
  },
  ease: {
    label: 'تيسّر الأمر وانشرح الصدر ✓',
    badgeClass: 'text-[#1E7A52] dark:text-[#6EE7A8]',
  },
  turned_away: {
    label: 'صرفه الله عني وعوّضني خيراً',
    badgeClass: 'text-[#586A63] dark:text-[#98ACA5]',
  },
};

export const DuaTimesAndIstikharaPanel: React.FC<
  DuaTimesAndIstikharaPanelProps
> = ({
  prayerSchedule = null,
  nowMinutesFromMidnight,
  isFriday,
  istikharaLog,
  onAddIstikharaRecord,
  onUpdateIstikharaOutcome,
  onDeleteIstikharaRecord,
}) => {
  const [checkedOpeningIds, setCheckedOpeningIds] = useState<string[]>([]);
  const [showEtiquetteGuide, setShowEtiquetteGuide] = useState(false);
  const [showIstikharaWizard, setShowIstikharaWizard] = useState(true);
  const [istikharaMatter, setIstikharaMatter] = useState('');
  const [istikharaNote, setIstikharaNote] = useState('');
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [editingNoteDraft, setEditingNoteDraft] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      stopArabicSpeech();
    };
  }, []);

  const liveStatus = useMemo(
    () =>
      evaluateLiveDuaAnswerTime(
        prayerSchedule ?? { cairoDate: '', prayers: [] },
        nowMinutesFromMidnight,
        isFriday
      ),
    [prayerSchedule, nowMinutesFromMidnight, isFriday]
  );

  const personalizedIstikharaText = useMemo(
    () => buildPersonalizedIstikharaDua(istikharaMatter),
    [istikharaMatter]
  );

  const toggleOpeningStep = (id: string) => {
    setCheckedOpeningIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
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

  const handleSaveIstikhara = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = istikharaMatter.trim();
    if (!clean) return;
    onAddIstikharaRecord(clean, istikharaNote.trim() || undefined);
    setIstikharaMatter('');
    setIstikharaNote('');
  };

  return (
    <div
      data-testid="dua-answer-times-section"
      className="space-y-5"
    >
      {/* 1. Live Dua Answer Time Indicator & Countdowns */}
      <section
        data-testid="live-dua-time-banner"
        className={`sanctuary-card rounded-3xl p-5 sm:p-6 ${
          liveStatus.isBlessedNow
            ? 'border-[#D4AF37]/60 bg-gradient-to-l from-[#14533D]/8 to-[#D4AF37]/8 dark:from-[#165E45]/25 dark:to-[#D4AF37]/10'
            : ''
        }`}
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="icon-tile h-12 w-12 shrink-0">
              <Clock className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-[11px] font-bold tracking-wide text-[#124E39] dark:text-[#E5C66F]">
                {liveStatus.isBlessedNow
                  ? 'وقت إجابة مبارك الآن'
                  : 'مؤشر أوقات الاستجابة الحي'}
              </p>
              <h2 className="mt-0.5 text-base font-bold text-[#15241F] sm:text-lg dark:text-[#F4EFE4]">
                {liveStatus.headline}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#586A63] dark:text-[#98ACA5]">
                {liveStatus.detail}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5 text-xs tabular-nums">
            <div className="rounded-2xl border border-[#E6DEC8] bg-[#FBF8F1] px-3.5 py-2.5 dark:border-white/10 dark:bg-[#0B1815]">
              <p className="text-[11px] text-[#586A63] dark:text-[#98ACA5]">
                الثلث الأخير ({liveStatus.lastThirdStart12Ar})
              </p>
              <p className="mt-0.5 font-bold text-[#124E39] dark:text-[#E5C66F]">
                {liveStatus.minutesUntilLastThird === 0
                  ? 'نحن فيه الآن'
                  : `بعد ${formatMinutesAsArabicDuration(liveStatus.minutesUntilLastThird)}`}
              </p>
            </div>

            <div className="rounded-2xl border border-[#D4AF37]/45 bg-[#FBF7EC] px-3.5 py-2.5 dark:border-[#D4AF37]/30 dark:bg-[#132620]">
              <p className="text-[11px] text-[#8C6D1F] dark:text-[#E5C66F]">
                ساعة إجابة الجمعة
              </p>
              <p className="mt-0.5 font-bold text-[#124E39] dark:text-[#F4EFE4]">
                {liveStatus.isFridayHourNow ? 'الآن حتى المغرب' : liveStatus.fridayHourNote}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Opening & Closing Munajat Checklist */}
      <section className="sanctuary-card rounded-3xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Sparkles
              className="h-5 w-5 text-[#14533D] dark:text-[#D4AF37]"
              aria-hidden="true"
            />
            <div>
              <h3 className="text-sm font-bold text-[#15241F] sm:text-base dark:text-[#F4EFE4]">
                خطوات افتتاح وختام الدعاء المستجاب
              </h3>
              <p className="text-xs text-[#586A63] dark:text-[#98ACA5]">
                علّم كل خطوة قبل أن ترفع يديك لتبدأ دعاءك على السنة النبوية
              </p>
            </div>
          </div>

          <span className="text-xs font-bold text-[#124E39] tabular-nums dark:text-[#E5C66F]">
            {formatArabicNumber(checkedOpeningIds.length)} /{' '}
            {formatArabicNumber(DUA_OPENING_CHECKLIST.length)}
          </span>
        </div>

        <div className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {DUA_OPENING_CHECKLIST.map((step) => {
            const done = checkedOpeningIds.includes(step.id);
            return (
              <button
                key={step.id}
                type="button"
                aria-pressed={done}
                onClick={() => toggleOpeningStep(step.id)}
                className={`flex min-h-[54px] items-start gap-3 rounded-2xl border p-3.5 text-right transition-colors ${
                  done
                    ? 'border-[#2E9E6B]/60 bg-[#2E9E6B]/10 dark:border-[#4AD295]/50 dark:bg-[#153528]'
                    : 'border-[#E6DEC8] bg-[#FBF8F1] hover:border-[#D4AF37]/50 dark:border-white/10 dark:bg-[#0B1815]'
                }`}
              >
                <span
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                    done
                      ? 'border-[#2E9E6B] bg-[#2E9E6B] text-white'
                      : 'border-[#98ACA5]'
                  }`}
                >
                  {done && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-[#15241F] dark:text-[#F4EFE4]">
                    {step.title}
                  </p>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-[#586A63] dark:text-[#98ACA5]">
                    {step.sampleText}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. Interactive Istikhara Wizard & Persistent Log */}
      <section
        data-testid="istikhara-wizard-section"
        className="sanctuary-card rounded-3xl p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="icon-tile h-11 w-11 shrink-0">
              <Compass className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-base font-bold text-[#15241F] dark:text-[#F4EFE4]">
                معالج صلاة الاستخارة وسجل استخاراتي
              </h3>
              <p className="mt-0.5 text-xs text-[#586A63] dark:text-[#98ACA5]">
                اكتب الأمر الذي تستخير الله فيه ليُدرج تلقائياً داخل نص دعاء الاستخارة الصحيح وتُتابع نتيجته
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowIstikharaWizard((v) => !v)}
            className="btn-secondary inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold whitespace-nowrap"
          >
            <span>{showIstikharaWizard ? 'طي المعالج' : 'فتح المعالج'}</span>
            {showIstikharaWizard ? (
              <ChevronUp className="h-4 w-4" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>

        {showIstikharaWizard && (
          <div className="mt-4 space-y-4 border-t border-[#E6DEC8]/80 pt-4 dark:border-white/10">
            {/* 4 Authentic Steps */}
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              {ISTIKHARA_STEPS.map((st, idx) => (
                <div
                  key={st.stepNumber}
                  className="rounded-2xl border border-[#E6DEC8] bg-[#FBF8F1] p-3.5 dark:border-white/10 dark:bg-[#0B1815]"
                >
                  <p className="text-[11px] font-bold text-[#124E39] dark:text-[#E5C66F]">
                    الخطوة {formatArabicNumber(idx + 1)}
                  </p>
                  <p className="mt-1 text-xs font-bold text-[#15241F] dark:text-[#F4EFE4]">
                    {st.title}
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed text-[#586A63] dark:text-[#98ACA5]">
                    {st.detail}
                  </p>
                </div>
              ))}
            </div>

            {/* Matter input + Live Personalized Dua */}
            <form onSubmit={handleSaveIstikhara} className="space-y-3">
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <label className="block text-xs">
                  <span className="font-semibold text-[#586A63] dark:text-[#98ACA5]">
                    ما الأمر الذي تستخير الله فيه؟
                  </span>
                  <input
                    type="text"
                    data-testid="istikhara-matter-input"
                    value={istikharaMatter}
                    onChange={(e) => setIstikharaMatter(e.target.value)}
                    placeholder="مثال: قبول عرض العمل الجديد / السفر / الزواج..."
                    maxLength={140}
                    className="mt-1 min-h-[44px] w-full rounded-xl border border-[#E4DAC2] bg-[#FBF8F1] px-3.5 text-sm text-[#15241F] dark:border-white/15 dark:bg-[#0B1815] dark:text-[#F4EFE4]"
                  />
                </label>

                <label className="block text-xs">
                  <span className="font-semibold text-[#586A63] dark:text-[#98ACA5]">
                    ملاحظة أو سبب الاستخارة (اختياري)
                  </span>
                  <input
                    type="text"
                    value={istikharaNote}
                    onChange={(e) => setIstikharaNote(e.target.value)}
                    placeholder="مثال: محتار بين خيارين وأسأل الله التيسير..."
                    maxLength={200}
                    className="mt-1 min-h-[44px] w-full rounded-xl border border-[#E4DAC2] bg-[#FBF8F1] px-3.5 text-sm text-[#15241F] dark:border-white/15 dark:bg-[#0B1815] dark:text-[#F4EFE4]"
                  />
                </label>
              </div>

              {/* Personalized Sahih al-Bukhari Dua Preview */}
              <div className="rounded-2xl border border-[#D4AF37]/35 bg-[#FBF7EC] p-4 dark:border-[#D4AF37]/25 dark:bg-[#0B1815]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#124E39] dark:text-[#E5C66F]">
                    دعاء الاستخارة الصحيح (صحيح البخاري)
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() =>
                        handleSpeak('istikhara-dua', personalizedIstikharaText)
                      }
                      aria-label="الاستماع لدعاء الاستخارة"
                      className="flex h-9 w-9 items-center justify-center rounded-xl text-[#14533D] hover:bg-black/5 dark:text-[#D4AF37] dark:hover:bg-white/10"
                    >
                      {speakingId === 'istikhara-dua' ? (
                        <VolumeX className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Volume2 className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        void handleCopy('istikhara-dua', personalizedIstikharaText)
                      }
                      aria-label="نسخ دعاء الاستخارة"
                      className="flex h-9 w-9 items-center justify-center rounded-xl text-[#586A63] hover:bg-black/5 dark:text-[#98ACA5] dark:hover:bg-white/10"
                    >
                      {copiedId === 'istikhara-dua' ? (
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
                      onClick={() =>
                        downloadDhikrOrNameCardPng({
                          badge: 'صلاة الاستخارة',
                          title: istikharaMatter.trim()
                            ? `استخارة في: ${istikharaMatter.trim()}`
                            : 'دعاء صلاة الاستخارة الكامل',
                          mainText: personalizedIstikharaText,
                          subtitle: 'صحيح البخاري — ما خاب من استخار',
                          filePrefix: 'wird-istikhara',
                        })
                      }
                      aria-label="حفظ دعاء الاستخارة كصورة"
                      className="flex h-9 w-9 items-center justify-center rounded-xl text-[#586A63] hover:bg-black/5 dark:text-[#98ACA5] dark:hover:bg-white/10"
                    >
                      <Download className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
                <p
                  data-testid="istikhara-personalized-dua"
                  className="font-quran mt-2.5 text-lg leading-[2.05] text-[#15241F] dark:text-[#F4EFE4]"
                >
                  {personalizedIstikharaText}
                </p>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  data-testid="istikhara-save-btn"
                  disabled={!istikharaMatter.trim()}
                  className="btn-primary inline-flex min-h-[44px] items-center gap-2 rounded-xl px-5 text-xs font-bold disabled:opacity-45"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>حفظ في سجل استخاراتي</span>
                </button>
              </div>
            </form>

            {/* Persistent Istikhara Log */}
            {istikharaLog.length > 0 && (
              <div className="space-y-2.5 border-t border-[#E6DEC8]/80 pt-4 dark:border-white/10">
                <p className="text-xs font-bold text-[#15241F] dark:text-[#F4EFE4]">
                  سجل استخاراتك ({formatArabicNumber(istikharaLog.length)})
                </p>
                <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                {istikharaLog.map((rec) => (
                  <article
                    key={rec.id}
                    data-testid={`istikhara-record-${rec.id}`}
                    className="rounded-2xl border border-[#E6DEC8] bg-[#FBF8F1] p-4 dark:border-white/10 dark:bg-[#0B1815]"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-[#15241F] dark:text-[#F4EFE4]">
                          {rec.matter}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#586A63] dark:text-[#98ACA5]">
                          {rec.hijriDate || rec.date} ·{' '}
                          <span className={`font-bold ${OUTCOME_META[rec.outcome].badgeClass}`}>
                            {OUTCOME_META[rec.outcome].label}
                          </span>
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteIstikharaRecord(rec.id)}
                        aria-label={`حذف استخارة ${rec.matter}`}
                        className="flex h-9 w-9 items-center justify-center rounded-xl text-[#586A63] hover:text-rose-500 dark:text-[#98ACA5]"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>

                    {rec.note && editingNoteId !== rec.id && (
                      <p className="mt-2 text-xs leading-relaxed text-[#586A63] dark:text-[#B4C4BE]">
                        ملاحظة: {rec.note}
                      </p>
                    )}

                    <div className="mt-3 flex flex-wrap items-center gap-1.5">
                      {(
                        [
                          { key: 'pending', label: 'قيد التيسير' },
                          { key: 'ease', label: 'تيسّر بفضل الله' },
                          { key: 'turned_away', label: 'صرفه الله خيراً لي' },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.key}
                          type="button"
                          onClick={() =>
                            onUpdateIstikharaOutcome(rec.id, opt.key, rec.note)
                          }
                          className={`min-h-[36px] rounded-xl border px-3 text-[11px] font-bold whitespace-nowrap transition-colors ${
                            rec.outcome === opt.key
                              ? 'border-[#14533D] bg-[#14533D] text-white dark:border-[#D4AF37] dark:bg-[#D4AF37] dark:text-[#0A1412]'
                              : 'border-[#E5DEC9] bg-white text-[#5B6B65] dark:border-white/10 dark:bg-[#111F1C] dark:text-[#9EB0AA]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}

                      <button
                        type="button"
                        onClick={() => {
                          if (editingNoteId === rec.id) {
                            setEditingNoteId(null);
                          } else {
                            setEditingNoteId(rec.id);
                            setEditingNoteDraft(rec.note ?? '');
                          }
                        }}
                        className="min-h-[36px] rounded-xl border border-[#E5DEC9] bg-white px-3 text-[11px] font-semibold text-[#5B6B65] dark:border-white/10 dark:bg-[#111F1C] dark:text-[#9EB0AA]"
                      >
                        {rec.note ? 'تعديل الملاحظة' : 'تدوين النتيجة'}
                      </button>
                    </div>

                    {editingNoteId === rec.id && (
                      <div className="mt-2.5 flex gap-2">
                        <input
                          type="text"
                          value={editingNoteDraft}
                          onChange={(e) => setEditingNoteDraft(e.target.value)}
                          placeholder="كيف يسّر الله الأمر أو صرفه؟"
                          maxLength={240}
                          className="min-h-[40px] flex-1 rounded-xl border border-[#E4DAC2] bg-white px-3 text-xs text-[#15241F] dark:border-white/15 dark:bg-[#111F1C] dark:text-[#F4EFE4]"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            onUpdateIstikharaOutcome(
                              rec.id,
                              rec.outcome,
                              editingNoteDraft.trim() || undefined
                            );
                            setEditingNoteId(null);
                          }}
                          className="btn-primary min-h-[40px] rounded-xl px-4 text-xs font-bold"
                        >
                          حفظ
                        </button>
                      </div>
                    )}
                  </article>
                ))}
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {/* 4. Collapsible Etiquette, Conditions & Barriers Guide */}
      <section className="sanctuary-card rounded-3xl p-5">
        <button
          type="button"
          onClick={() => setShowEtiquetteGuide((v) => !v)}
          className="flex w-full items-center justify-between gap-3 text-right"
        >
          <div className="flex items-center gap-3">
            <span className="icon-tile h-10 w-10 shrink-0">
              <BookOpenCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-sm font-bold text-[#15241F] sm:text-base dark:text-[#F4EFE4]">
                دليل آداب وشروط استجابة الدعاء وموانعه
              </h3>
              <p className="text-xs text-[#586A63] dark:text-[#98ACA5]">
                ٦ أسباب معينة على الإجابة و٥ موانع ينبغي الحذر منها بدليلها الشرعي
              </p>
            </div>
          </div>
          {showEtiquetteGuide ? (
            <ChevronUp className="h-5 w-5 shrink-0 text-[#586A63]" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-5 w-5 shrink-0 text-[#586A63]" aria-hidden="true" />
          )}
        </button>

        {showEtiquetteGuide && (
          <div className="mt-4 grid grid-cols-1 gap-4 border-t border-[#E6DEC8]/80 pt-4 md:grid-cols-2 dark:border-white/10">
            <div className="space-y-2.5">
              <h4 className="flex items-center gap-1.5 text-xs font-bold text-[#124E39] dark:text-[#6EE7A8]">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>شروط وآداب استجابة الدعاء</span>
              </h4>
              {DUA_ETIQUETTE_CONDITIONS.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl border border-[#E6DEC8] bg-[#FBF8F1] p-3.5 dark:border-white/10 dark:bg-[#0B1815]"
                >
                  <p className="text-xs font-bold text-[#15241F] dark:text-[#F4EFE4]">
                    {item.title}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#586A63] dark:text-[#B4C4BE]">
                    {item.detail}
                  </p>
                  <p className="mt-1 text-[11px] font-semibold text-[#124E39] dark:text-[#E5C66F]">
                    {item.evidence}
                  </p>
                </div>
              ))}
            </div>

            <div className="space-y-2.5">
              <h4 className="flex items-center gap-1.5 text-xs font-bold text-amber-700 dark:text-amber-300">
                <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                <span>موانع استجابة الدعاء التي يُحذر منها</span>
              </h4>
              {DUA_BARRIERS.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl border border-[#E6DEC8] bg-[#FBF8F1] p-3.5 dark:border-white/10 dark:bg-[#0B1815]"
                >
                  <p className="text-xs font-bold text-[#15241F] dark:text-[#F4EFE4]">
                    {item.title}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#586A63] dark:text-[#B4C4BE]">
                    {item.detail}
                  </p>
                  <p className="mt-1 text-[11px] font-semibold text-[#8C6D1F] dark:text-[#E5C66F]">
                    العلاج: {item.remedy}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* 5. All 8 Authentic Dua Answer Times Cards (Upgraded with Audio + PNG) */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {DUA_ANSWER_TIMES.map((slot) => (
          <article
            key={slot.id}
            className="sanctuary-card flex flex-col justify-between rounded-3xl p-5"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-base font-bold text-[#124E39] dark:text-[#E9CE78]">
                  {slot.title}
                </h3>
                <span className="shrink-0 text-[11px] font-bold text-[#2E9E6B] dark:text-[#6EE7A8]">
                  {slot.timingBadge}
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#586A63] dark:text-[#B4C4BE]">
                {slot.virtue}
              </p>
              <div className="mt-2.5 flex items-start gap-1.5 rounded-xl bg-[#FBF7EC] px-3 py-2 text-xs leading-relaxed text-[#15241F] dark:bg-[#0B1815] dark:text-[#E6E2D6]">
                <Sparkles
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C9A033]"
                  aria-hidden="true"
                />
                <span>{slot.practicalTip}</span>
              </div>

              <div className="mt-3 space-y-2.5">
                {slot.duas.map((d, idx) => {
                  const copyKey = `${slot.id}-${idx}`;
                  const isCopied = copiedId === copyKey;
                  const isSpeaking = speakingId === copyKey;
                  return (
                    <div
                      key={copyKey}
                      className="rounded-2xl border border-[#E6DEC8] bg-[#FBF8F1] p-3.5 dark:border-white/10 dark:bg-[#0B1815]"
                    >
                      <p className="font-quran text-lg leading-[2] text-[#15241F] dark:text-[#F4EFE4]">
                        {d.text}
                      </p>
                      <div className="mt-2 flex items-center justify-between gap-2 border-t border-[#E6DEC8]/70 pt-2 dark:border-white/10">
                        <span className="text-[11px] font-semibold text-[#586A63] dark:text-[#98ACA5]">
                          {d.source}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleSpeak(copyKey, d.text)}
                            aria-label={`الاستماع لدعاء ${slot.title}`}
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#14533D] hover:bg-black/5 dark:text-[#D4AF37] dark:hover:bg-white/10"
                          >
                            {isSpeaking ? (
                              <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                            ) : (
                              <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              downloadDhikrOrNameCardPng({
                                badge: slot.timingBadge,
                                title: slot.title,
                                mainText: d.text,
                                subtitle: d.source,
                                filePrefix: `wird-dua-time-${slot.id}`,
                              })
                            }
                            aria-label={`حفظ دعاء ${slot.title} كصورة`}
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#586A63] hover:bg-black/5 dark:text-[#98ACA5] dark:hover:bg-white/10"
                          >
                            <Download className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              void handleCopy(copyKey, d.text);
                            }}
                            aria-label={`نسخ دعاء ${slot.title}`}
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#586A63] hover:bg-black/5 dark:text-[#98ACA5] dark:hover:bg-white/10"
                          >
                            {isCopied ? (
                              <Check
                                className="h-3.5 w-3.5 text-[#2E9E6B]"
                                aria-hidden="true"
                              />
                            ) : (
                              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                          </button>
                          <WhatsAppShareButton
                            variant="icon"
                            ariaLabel={`مشاركة دعاء ${slot.title}`}
                            text={formatDuaOrDhikrForShare({
                              title: slot.title,
                              text: d.text,
                              sourceOrVirtue: d.source,
                            })}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};
