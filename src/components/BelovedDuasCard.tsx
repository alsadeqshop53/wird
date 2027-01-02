import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  CheckCheck,
  ChevronLeft,
  Download,
  Heart,
  Pencil,
  Play,
  Plus,
  Sparkles,
  Trash2,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  BELOVED_SITUATION_TEMPLATES,
  DECEASED_SADAQAH_IDEAS,
} from '../data/duasMasterData';
import type {
  BelovedDuaPerson,
  BelovedDuaRelation,
  BelovedSituationKey,
} from '../types/wird';
import { speakArabicText, stopArabicSpeech } from '../utils/arabicSpeech';
import { downloadDhikrOrNameCardPng } from '../utils/dhikrCardImageExport';
import { filterBelovedPeople } from '../utils/duasMasterLogic';
import { formatArabicNumber } from '../utils/wirdLogic';
import { WhatsAppShareButton } from './WhatsAppShareButton';

interface BelovedDuasCardProps {
  people: BelovedDuaPerson[];
  todayCairo: string;
  onAddPerson: (
    name: string,
    relation: BelovedDuaRelation,
    customDua: string,
    extra?: {
      needs?: string[];
      situation?: BelovedSituationKey;
      sadaqahNote?: string;
    }
  ) => void;
  onEditPerson?: (
    id: string,
    updates: {
      name: string;
      relation: BelovedDuaRelation;
      customDua: string;
      needs?: string[];
      situation?: BelovedSituationKey;
      sadaqahNote?: string;
    }
  ) => void;
  onTogglePrayedToday: (id: string) => void;
  onPrayAllToday?: () => void;
  onDeletePerson: (id: string) => void;
}

const RELATION_META: Record<
  BelovedDuaRelation,
  { label: string; defaultDua: string }
> = {
  parents: {
    label: 'الوالدان',
    defaultDua:
      'ربِّ ارحمهما كما ربياني صغيرًا، وبارك في صحتهما وعمرهما وارزقني برّهما ورضاهما.',
  },
  family: {
    label: 'الأهل والذرية',
    defaultDua:
      'اللهم احفظهم بحفظك، وبارك لهم في أعمارهم وأرزاقهم، وأصلح قلوبهم واجمعنا في الفردوس.',
  },
  friend: {
    label: 'صديق / قريب',
    defaultDua:
      'اللهم يسّر أمره، وافتح له أبواب رزقك وهدايتك، واشرح صدره وأكرمه بما يسرّ قلبه.',
  },
  deceased: {
    label: 'متوفّى رحمه الله',
    defaultDua:
      'اللهم اغفر له وارحمه، وعافه واعفُ عنه، وأكرم نزله ووسّع مدخله واجعل قبره روضة من رياض الجنة.',
  },
  other: {
    label: 'أخرى',
    defaultDua:
      'اللهم احفظه ووفّقه لما تحب وترضى واكتب له الخير كله عاجله وآجله.',
  },
};

function parseNeedsInput(raw: string): string[] {
  return raw
    .split(/[،,\n]/)
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 8);
}

export const BelovedDuasCard: React.FC<BelovedDuasCardProps> = ({
  people,
  todayCairo,
  onAddPerson,
  onEditPerson,
  onTogglePrayedToday,
  onPrayAllToday,
  onDeletePerson,
}) => {
  const [name, setName] = useState('');
  const [relation, setRelation] = useState<BelovedDuaRelation>('parents');
  const [situation, setSituation] = useState<BelovedSituationKey>('general');
  const [customDua, setCustomDua] = useState('');
  const [needsInput, setNeedsInput] = useState('');
  const [sadaqahNote, setSadaqahNote] = useState('');

  const [filter, setFilter] = useState<
    'all' | 'unprayed_today' | BelovedDuaRelation
  >('all');

  // Guided card-by-card session state
  const [sessionActive, setSessionActive] = useState(false);
  const [sessionIndex, setSessionIndex] = useState(0);

  // Inline edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editRelation, setEditRelation] =
    useState<BelovedDuaRelation>('parents');
  const [editSituation, setEditSituation] =
    useState<BelovedSituationKey>('general');
  const [editDua, setEditDua] = useState('');
  const [editNeedsInput, setEditNeedsInput] = useState('');
  const [editSadaqahNote, setEditSadaqahNote] = useState('');

  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [showSadaqahIdeas, setShowSadaqahIdeas] = useState(false);

  useEffect(() => {
    return () => {
      stopArabicSpeech();
    };
  }, []);

  const prayedTodayCount = useMemo(
    () => people.filter((p) => p.prayedDates.includes(todayCairo)).length,
    [people, todayCairo]
  );

  const unprayedCount = people.length - prayedTodayCount;

  const hasDeceased = useMemo(
    () => people.some((p) => p.relation === 'deceased'),
    [people]
  );

  const visiblePeople = useMemo(
    () => filterBelovedPeople(people, filter, todayCairo),
    [people, filter, todayCairo]
  );

  const sessionQueue = useMemo(() => {
    const unprayed = people.filter((p) => !p.prayedDates.includes(todayCairo));
    return unprayed.length > 0 ? unprayed : people;
  }, [people, todayCairo]);

  const currentSessionPerson =
    sessionActive && sessionQueue.length > 0
      ? sessionQueue[Math.min(sessionIndex, sessionQueue.length - 1)]
      : null;

  const handleApplySituationTemplate = (key: BelovedSituationKey) => {
    setSituation(key);
    const tpl = BELOVED_SITUATION_TEMPLATES.find((t) => t.key === key);
    if (tpl) {
      setCustomDua(tpl.sampleDua);
      if (key === 'deceased') {
        setRelation('deceased');
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    if (!cleanName) return;
    const cleanDua = customDua.trim() || RELATION_META[relation].defaultDua;
    const needs = parseNeedsInput(needsInput);
    onAddPerson(cleanName, relation, cleanDua, {
      needs: needs.length > 0 ? needs : undefined,
      situation,
      sadaqahNote:
        relation === 'deceased' && sadaqahNote.trim()
          ? sadaqahNote.trim()
          : undefined,
    });
    setName('');
    setCustomDua('');
    setNeedsInput('');
    setSadaqahNote('');
    setSituation('general');
  };

  const handleStartEdit = (person: BelovedDuaPerson) => {
    setEditingId(person.id);
    setEditName(person.name);
    setEditRelation(person.relation);
    setEditSituation(person.situation ?? 'general');
    setEditDua(person.customDua);
    setEditNeedsInput((person.needs ?? []).join('، '));
    setEditSadaqahNote(person.sadaqahNote ?? '');
  };

  const handleSaveEdit = (id: string) => {
    const cleanName = editName.trim();
    const cleanDua = editDua.trim();
    if (!cleanName || !cleanDua || !onEditPerson) return;
    const needs = parseNeedsInput(editNeedsInput);
    onEditPerson(id, {
      name: cleanName,
      relation: editRelation,
      situation: editSituation,
      customDua: cleanDua,
      needs: needs.length > 0 ? needs : undefined,
      sadaqahNote:
        editRelation === 'deceased' && editSadaqahNote.trim()
          ? editSadaqahNote.trim()
          : undefined,
    });
    setEditingId(null);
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

  const handleSessionAmeenNext = () => {
    if (!currentSessionPerson) return;
    if (!currentSessionPerson.prayedDates.includes(todayCairo)) {
      onTogglePrayedToday(currentSessionPerson.id);
    }
    if (sessionIndex + 1 >= sessionQueue.length) {
      setSessionActive(false);
      setSessionIndex(0);
    } else {
      setSessionIndex((i) => i + 1);
    }
  };

  return (
    <div className="space-y-4" data-testid="beloved-duas-section">
      {/* Header, Hadith & Session Controls */}
      <section className="sanctuary-card rounded-3xl p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="icon-tile h-11 w-11 shrink-0">
              <Heart className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-base font-bold text-[#15241F] sm:text-lg dark:text-[#F4EFE4]">
                دعوات لمن أحب بظهر الغيب
              </h2>
              <p className="mt-0.5 text-xs leading-relaxed text-[#586A63] dark:text-[#98ACA5]">
                «دعوة المرء المسلم لأخيه بظهر الغيب مستجابة؛ عند رأسه ملك موكّل كلما دعا لأخيه بخير قال الملك: آمين ولك بمثل» — صحيح مسلم.
              </p>
            </div>
          </div>

          <div className="text-left">
            <p className="text-[11px] text-[#586A63] dark:text-[#98ACA5]">
              دعوتُ لهم اليوم
            </p>
            <p
              data-testid="beloved-prayed-today-count"
              className="text-lg font-bold text-[#124E39] tabular-nums dark:text-[#E5C66F]"
            >
              {formatArabicNumber(prayedTodayCount)} /{' '}
              {formatArabicNumber(people.length)}
            </p>
          </div>
        </div>

        {/* Guided Session & Pray All Controls */}
        {people.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#E6DEC8]/80 pt-3.5 dark:border-white/10">
            <button
              type="button"
              data-testid="beloved-start-session-btn"
              onClick={() => {
                setSessionIndex(0);
                setSessionActive((v) => !v);
              }}
              className="btn-primary inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-4 text-xs font-bold whitespace-nowrap"
            >
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {sessionActive
                  ? 'إنهاء جلسة الدعاء'
                  : 'جلسة الدعاء للأحباب (بطاقة ببطاقة)'}
              </span>
            </button>

            {onPrayAllToday && unprayedCount > 0 && (
              <button
                type="button"
                data-testid="beloved-pray-all-btn"
                onClick={onPrayAllToday}
                className="btn-secondary inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-4 text-xs font-bold whitespace-nowrap"
              >
                <CheckCheck className="h-4 w-4" aria-hidden="true" />
                <span>دعوتُ للجميع اليوم ({formatArabicNumber(unprayedCount)})</span>
              </button>
            )}
          </div>
        )}

        {/* Guided Session Card-by-Card View */}
        {sessionActive && currentSessionPerson && (
          <div
            data-testid="beloved-guided-session"
            className="mt-4 rounded-2xl border border-[#D4AF37]/50 bg-[#FBF7EC] p-5 dark:border-[#D4AF37]/35 dark:bg-[#0A1815]"
          >
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-bold text-[#124E39] dark:text-[#E5C66F]">
                جلسة المناجاة للأحباب · بطاقة{' '}
                {formatArabicNumber(
                  Math.min(sessionIndex + 1, sessionQueue.length)
                )}{' '}
                من {formatArabicNumber(sessionQueue.length)}
              </span>
              <button
                type="button"
                onClick={() => setSessionActive(false)}
                aria-label="إغلاق جلسة الدعاء"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[#586A63] hover:bg-black/5 dark:text-[#98ACA5]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-3 text-center">
              <p className="text-xl font-bold text-[#15241F] dark:text-[#F4EFE4]">
                {currentSessionPerson.name}
              </p>
              <p className="mt-0.5 text-xs font-semibold text-[#124E39] dark:text-[#E5C66F]">
                {RELATION_META[currentSessionPerson.relation].label}
              </p>

              {currentSessionPerson.needs &&
                currentSessionPerson.needs.length > 0 && (
                  <p className="mt-2 text-xs text-[#586A63] dark:text-[#98ACA5]">
                    حاجات خاصة: {currentSessionPerson.needs.join(' · ')}
                  </p>
                )}

              <p className="font-quran mt-4 rounded-2xl border border-[#E6DEC8] bg-white p-4 text-xl leading-[2.05] text-[#15241F] dark:border-white/10 dark:bg-[#0D1C19] dark:text-[#F4EFE4]">
                {currentSessionPerson.customDua}
              </p>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() =>
                  handleSpeak(
                    `session-${currentSessionPerson.id}`,
                    currentSessionPerson.customDua
                  )
                }
                className="btn-secondary inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold"
              >
                {speakingId === `session-${currentSessionPerson.id}` ? (
                  <VolumeX className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Volume2 className="h-4 w-4" aria-hidden="true" />
                )}
                <span>استماع</span>
              </button>

              <button
                type="button"
                data-testid="beloved-session-ameen-btn"
                onClick={handleSessionAmeenNext}
                className="btn-primary inline-flex min-h-[44px] items-center gap-2 rounded-xl px-5 text-xs font-bold"
              >
                <span>
                  {sessionIndex + 1 >= sessionQueue.length
                    ? 'آمين — إتمام الجلسة ✓'
                    : 'آمين — التالي'}
                </span>
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        {/* Add Beloved Form */}
        <form
          onSubmit={handleSubmit}
          className="mt-4 space-y-3 border-t border-[#E6DEC8]/80 pt-4 dark:border-white/10"
        >
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <label className="block text-xs">
              <span className="font-semibold text-[#586A63] dark:text-[#98ACA5]">
                الاسم (مثل: أمي، أبي، أخي...)
              </span>
              <input
                type="text"
                data-testid="beloved-name-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="اكتب اسم من تحب..."
                maxLength={60}
                className="mt-1 min-h-[44px] w-full rounded-xl border border-[#E4DAC2] bg-[#FBF8F1] px-3 text-sm text-[#15241F] dark:border-white/15 dark:bg-[#0A1815] dark:text-[#F4EFE4]"
              />
            </label>

            <label className="block text-xs">
              <span className="font-semibold text-[#586A63] dark:text-[#98ACA5]">
                الصلة
              </span>
              <select
                data-testid="beloved-relation-select"
                value={relation}
                onChange={(e) =>
                  setRelation(e.target.value as BelovedDuaRelation)
                }
                className="mt-1 min-h-[44px] w-full rounded-xl border border-[#E4DAC2] bg-[#FBF8F1] px-3 text-sm font-semibold text-[#15241F] dark:border-white/15 dark:bg-[#0A1815] dark:text-[#F4EFE4]"
              >
                {(Object.keys(RELATION_META) as BelovedDuaRelation[]).map(
                  (key) => (
                    <option key={key} value={key}>
                      {RELATION_META[key].label}
                    </option>
                  )
                )}
              </select>
            </label>
          </div>

          {/* Situation Quick Templates */}
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-[#586A63] dark:text-[#98ACA5]">
              قوالب دعاء جاهزة حسب الحال (اختياري):
            </p>
            <div className="flex flex-wrap gap-1.5">
              {BELOVED_SITUATION_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.key}
                  type="button"
                  onClick={() => handleApplySituationTemplate(tpl.key)}
                  className={`min-h-[34px] rounded-xl border px-3 text-[11px] font-bold whitespace-nowrap transition-colors ${
                    situation === tpl.key
                      ? 'border-[#14533D] bg-[#14533D] text-white dark:border-[#D4AF37] dark:bg-[#D4AF37] dark:text-[#0A1412]'
                      : 'border-[#E5DEC9] bg-[#FBF8F1] text-[#5B6B65] dark:border-white/10 dark:bg-[#0A1815] dark:text-[#98ACA5]'
                  }`}
                >
                  {tpl.label}
                </button>
              ))}
            </div>
          </div>

          <label className="block text-xs">
            <span className="font-semibold text-[#586A63] dark:text-[#98ACA5]">
              دعاء خاص له (اختياري — يُملأ تلقائيًا بدعاء مأثور إن تركته فارغًا)
            </span>
            <textarea
              data-testid="beloved-dua-input"
              rows={2}
              value={customDua}
              onChange={(e) => setCustomDua(e.target.value)}
              placeholder={RELATION_META[relation].defaultDua}
              maxLength={450}
              className="mt-1 w-full rounded-xl border border-[#E4DAC2] bg-[#FBF8F1] p-3 text-sm leading-relaxed text-[#15241F] dark:border-white/15 dark:bg-[#0A1815] dark:text-[#F4EFE4]"
            />
          </label>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <label className="block text-xs">
              <span className="font-semibold text-[#586A63] dark:text-[#98ACA5]">
                حاجات محددة (افصل بينها بفاصلة: شفاء، رزق، توفيق...)
              </span>
              <input
                type="text"
                value={needsInput}
                onChange={(e) => setNeedsInput(e.target.value)}
                placeholder="مثال: شفاء عاجل، سعة رزق، هداية"
                maxLength={180}
                className="mt-1 min-h-[42px] w-full rounded-xl border border-[#E4DAC2] bg-[#FBF8F1] px-3 text-xs text-[#15241F] dark:border-white/15 dark:bg-[#0A1815] dark:text-[#F4EFE4]"
              />
            </label>

            {relation === 'deceased' && (
              <label className="block text-xs">
                <span className="font-semibold text-[#586A63] dark:text-[#98ACA5]">
                  نية صدقة جارية أو ذكرى للمتوفّى (اختياري)
                </span>
                <input
                  type="text"
                  value={sadaqahNote}
                  onChange={(e) => setSadaqahNote(e.target.value)}
                  placeholder="مثال: سقيا ماء أو كفالة أو مصحف صدقة جارية"
                  maxLength={160}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[#E4DAC2] bg-[#FBF8F1] px-3 text-xs text-[#15241F] dark:border-white/15 dark:bg-[#0A1815] dark:text-[#F4EFE4]"
                />
              </label>
            )}
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              data-testid="beloved-add-btn"
              disabled={!name.trim()}
              className="btn-primary inline-flex min-h-[44px] items-center gap-2 rounded-xl px-5 text-xs font-bold disabled:opacity-45"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>إضافة لقائمة الأحباب</span>
            </button>
          </div>
        </form>
      </section>

      {/* Deceased Sadaqah Jariyah Card */}
      {(hasDeceased || filter === 'deceased' || relation === 'deceased') && (
        <section className="sanctuary-card rounded-3xl p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[#124E39] dark:text-[#E5C66F]">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <h3 className="text-xs font-bold sm:text-sm">
                ما يصل إلى المتوفى بإذن الله (الدعاء والصدقة الجارية)
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setShowSadaqahIdeas((v) => !v)}
              className="text-xs font-bold text-[#124E39] underline-offset-2 hover:underline dark:text-[#E5C66F]"
            >
              {showSadaqahIdeas ? 'إخفاء الأفكار' : 'عرض أفكار الصدقة الجارية'}
            </button>
          </div>
          {showSadaqahIdeas && (
            <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {DECEASED_SADAQAH_IDEAS.map((idea) => (
                <li
                  key={idea}
                  className="rounded-xl border border-[#E6DEC8] bg-[#FBF8F1] px-3 py-2 text-xs leading-relaxed text-[#15241F] dark:border-white/10 dark:bg-[#0A1815] dark:text-[#E6E2D6]"
                >
                  {idea}
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {/* Relation & Unprayed Filter Strip */}
      {people.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              {
                key: 'all',
                label: `الكل (${formatArabicNumber(people.length)})`,
              },
              {
                key: 'unprayed_today',
                label: `لم أدعُ لهم اليوم (${formatArabicNumber(unprayedCount)})`,
              },
              ...(Object.keys(RELATION_META) as BelovedDuaRelation[]).map(
                (k) => ({
                  key: k,
                  label: RELATION_META[k].label,
                })
              ),
            ] as const
          ).map((item) => {
            const active = filter === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setFilter(item.key)}
                className={`min-h-[38px] rounded-xl border px-3 text-xs font-bold whitespace-nowrap transition-colors ${
                  active
                    ? 'border-[#124E39] bg-[#124E39] text-white dark:border-[#E5C66F] dark:bg-[#E5C66F] dark:text-[#081512]'
                    : 'btn-secondary'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      )}

      {/* People List */}
      {visiblePeople.length === 0 ? (
        <div className="sanctuary-card rounded-3xl p-8 text-center">
          <Users
            className="mx-auto h-8 w-8 text-[#8A9A94] dark:text-[#98ACA5]"
            aria-hidden="true"
          />
          <p className="mt-3 text-sm font-bold text-[#15241F] dark:text-[#F4EFE4]">
            {people.length === 0
              ? 'قائمة الأحباب بانتظار أول اسم غالٍ على قلبك'
              : filter === 'unprayed_today'
                ? 'ما شاء الله! دعوتَ لكل أحبابك اليوم'
                : 'لا توجد أسماء ضمن هذا التصنيف حاليًا'}
          </p>
          <p className="mt-1 text-xs text-[#586A63] dark:text-[#98ACA5]">
            أضف والديك وأهلك ومن تحب أو من رحلوا إلى رحمة الله لتتذكرهم في دعائك كل يوم.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {visiblePeople.map((person) => {
            const prayedToday = person.prayedDates.includes(todayCairo);
            const isEditing = editingId === person.id;
            const isSpeaking = speakingId === person.id;

            return (
              <article
                key={person.id}
                data-testid={`beloved-card-${person.id}`}
                className={`sanctuary-card rounded-3xl p-4 sm:p-5 transition-colors ${
                  prayedToday
                    ? 'border-[#2E9E6B]/50 bg-[#2E9E6B]/5 dark:border-[#4AD295]/40'
                    : ''
                }`}
              >
                {isEditing ? (
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        maxLength={60}
                        className="min-h-[42px] rounded-xl border border-[#E4DAC2] bg-[#FBF8F1] px-3 text-sm font-bold text-[#15241F] dark:border-white/15 dark:bg-[#0A1815] dark:text-[#F4EFE4]"
                      />
                      <select
                        value={editRelation}
                        onChange={(e) =>
                          setEditRelation(e.target.value as BelovedDuaRelation)
                        }
                        className="min-h-[42px] rounded-xl border border-[#E4DAC2] bg-[#FBF8F1] px-3 text-xs font-bold text-[#15241F] dark:border-white/15 dark:bg-[#0A1815] dark:text-[#F4EFE4]"
                      >
                        {(Object.keys(RELATION_META) as BelovedDuaRelation[]).map(
                          (k) => (
                            <option key={k} value={k}>
                              {RELATION_META[k].label}
                            </option>
                          )
                        )}
                      </select>
                    </div>

                    <textarea
                      rows={2}
                      value={editDua}
                      onChange={(e) => setEditDua(e.target.value)}
                      maxLength={450}
                      className="w-full rounded-xl border border-[#E4DAC2] bg-[#FBF8F1] p-3 text-sm text-[#15241F] dark:border-white/15 dark:bg-[#0A1815] dark:text-[#F4EFE4]"
                    />

                    <input
                      type="text"
                      value={editNeedsInput}
                      onChange={(e) => setEditNeedsInput(e.target.value)}
                      placeholder="حاجات محددة مفصولة بفاصلة..."
                      maxLength={180}
                      className="min-h-[40px] w-full rounded-xl border border-[#E4DAC2] bg-[#FBF8F1] px-3 text-xs text-[#15241F] dark:border-white/15 dark:bg-[#0A1815] dark:text-[#F4EFE4]"
                    />

                    {editRelation === 'deceased' && (
                      <input
                        type="text"
                        value={editSadaqahNote}
                        onChange={(e) => setEditSadaqahNote(e.target.value)}
                        placeholder="ملاحظة الصدقة الجارية للمتوفى..."
                        maxLength={160}
                        className="min-h-[40px] w-full rounded-xl border border-[#E4DAC2] bg-[#FBF8F1] px-3 text-xs text-[#15241F] dark:border-white/15 dark:bg-[#0A1815] dark:text-[#F4EFE4]"
                      />
                    )}

                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="btn-secondary min-h-[38px] rounded-xl px-3.5 text-xs font-bold"
                      >
                        إلغاء
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSaveEdit(person.id)}
                        className="btn-primary min-h-[38px] rounded-xl px-4 text-xs font-bold"
                      >
                        حفظ التعديل
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-base font-bold text-[#15241F] dark:text-[#F4EFE4]">
                            {person.name}
                          </h3>
                          <span className="text-xs font-semibold text-[#124E39] dark:text-[#E5C66F]">
                            · {RELATION_META[person.relation].label}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[11px] text-[#586A63] tabular-nums dark:text-[#98ACA5]">
                          إجمالي أيام الدعاء:{' '}
                          {formatArabicNumber(person.prayedDates.length)}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleSpeak(person.id, person.customDua)}
                          aria-label={`الاستماع لدعاء ${person.name}`}
                          className="btn-secondary flex min-h-[38px] min-w-[38px] items-center justify-center rounded-xl text-[#14533D] dark:text-[#D4AF37]"
                        >
                          {isSpeaking ? (
                            <VolumeX className="h-4 w-4" aria-hidden="true" />
                          ) : (
                            <Volume2 className="h-4 w-4" aria-hidden="true" />
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            downloadDhikrOrNameCardPng({
                              badge: 'هدية دعاء بظهر الغيب',
                              title: `دعوتُ لك اليوم يا ${person.name}`,
                              mainText: person.customDua,
                              subtitle:
                                '«دعوة المرء المسلم لأخيه بظهر الغيب مستجابة» — صحيح مسلم',
                              filePrefix: 'wird-beloved-gift',
                            })
                          }
                          aria-label={`حفظ بطاقة هدية دعاء لـ ${person.name}`}
                          className="btn-secondary inline-flex min-h-[38px] items-center gap-1 rounded-xl px-2.5 text-[11px] font-bold"
                        >
                          <Download className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>بطاقة هدية</span>
                        </button>

                        <WhatsAppShareButton
                          variant="compact"
                          label="مشاركة"
                          ariaLabel={`مشاركة دعاء لـ ${person.name}`}
                          text={`دعوتُ لك اليوم يا ${person.name} بظهر الغيب:\n${person.customDua}`}
                        />

                        {onEditPerson && (
                          <button
                            type="button"
                            onClick={() => handleStartEdit(person)}
                            aria-label={`تعديل بيانات ${person.name}`}
                            className="btn-secondary flex min-h-[38px] min-w-[38px] items-center justify-center rounded-xl"
                          >
                            <Pencil className="h-4 w-4" aria-hidden="true" />
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => onDeletePerson(person.id)}
                          aria-label={`حذف ${person.name} من القائمة`}
                          className="btn-secondary flex min-h-[38px] min-w-[38px] items-center justify-center rounded-xl text-rose-600 dark:text-rose-400"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    {person.needs && person.needs.length > 0 && (
                      <p className="mt-2.5 text-xs font-semibold text-[#124E39] dark:text-[#E5C66F]">
                        حاجات خاصة: {person.needs.join(' · ')}
                      </p>
                    )}

                    <p className="mt-2.5 rounded-2xl bg-[#FBF8F1] p-3.5 font-quran text-base leading-[1.95] text-[#15241F] dark:bg-[#0A1815] dark:text-[#F4EFE4]">
                      {person.customDua}
                    </p>

                    {person.relation === 'deceased' && person.sadaqahNote && (
                      <p className="mt-2 text-xs text-[#586A63] dark:text-[#98ACA5]">
                        الصدقة الجارية / الذكرى: {person.sadaqahNote}
                      </p>
                    )}

                    <div className="mt-3 flex justify-end">
                      <button
                        type="button"
                        data-testid={`beloved-pray-toggle-${person.id}`}
                        aria-pressed={prayedToday}
                        onClick={() => onTogglePrayedToday(person.id)}
                        className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 text-xs font-bold transition-colors ${
                          prayedToday
                            ? 'border border-[#2E9E6B] bg-[#2E9E6B] text-white shadow-xs dark:border-[#4AD295]/70 dark:bg-[#1E7A52] dark:text-[#F4EFE4]'
                            : 'btn-primary'
                        }`}
                      >
                        <Check className="h-4 w-4" aria-hidden="true" />
                        <span>
                          {prayedToday
                            ? 'دعوتُ له اليوم ✓'
                            : 'تسجيل: دعوتُ له اليوم'}
                        </span>
                      </button>
                    </div>
                  </>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
