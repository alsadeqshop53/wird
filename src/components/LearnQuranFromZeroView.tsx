import React, { useEffect, useRef, useState } from 'react';
import {
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  GraduationCap,
  HeartHandshake,
  Headphones,
  Play,
  RotateCcw,
  Lightbulb,
  Sparkles,
  Square,
  Volume2,
} from 'lucide-react';
import {
  ARABIC_LETTERS_28,
  BEGINNER_ACADEMY_QUIZ,
  BEGINNER_ACADEMY_STAGES,
  BEGINNER_FIRST_15_SURAHS,
  FATIHAH_CORRECTION_LAB,
  HARAKAT_DRILL_WORDS,
  LAM_HAMZAH_DRILLS,
  MADD_DAGGER_DRILLS,
  SHADDAH_TANWEEN_DRILLS,
  SUKUN_DRILLS,
  type ArabicLetterGuide,
} from '../data/beginnerQuranAcademyData';
import type { HifzProgressMap } from '../types/wird';
import {
  BEGINNER_AUDIO_SPEEDS,
  buildHusaryAyahUrl,
  buildHusaryFallbackUrl,
  speakArabicPhrase,
  stopArabicSpeech,
  type BeginnerAudioSpeed,
} from '../utils/beginnerAudioHelper';
import { formatArabicNumber } from '../utils/wirdLogic';

interface LearnQuranFromZeroViewProps {
  completedStageIds: string[];
  onToggleStageComplete: (stageId: string) => void;
  hifzProgress: HifzProgressMap;
  onStartBeginnerSurah: (surahNumber: number) => void;
}

export const LearnQuranFromZeroView: React.FC<LearnQuranFromZeroViewProps> = ({
  completedStageIds,
  onToggleStageComplete,
  hifzProgress,
  onStartBeginnerSurah,
}) => {
  const [activeStageId, setActiveStageId] = useState<string>(
    BEGINNER_ACADEMY_STAGES[0].id
  );
  const [selectedLetter, setSelectedLetter] = useState<ArabicLetterGuide>(
    ARABIC_LETTERS_28[0]
  );

  // Unified beginner audio state (both Sheikh Al-Husary MP3 & slow Arabic pronunciation)
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fatihahSeqActiveRef = useRef(false);
  const [audioSpeed, setAudioSpeed] = useState<BeginnerAudioSpeed>(0.85);
  const [activeAudioKey, setActiveAudioKey] = useState<string | null>(null);
  const [playingFatihahAll, setPlayingFatihahAll] = useState(false);
  const [audioNotice, setAudioNotice] = useState<string | null>(null);

  // Beginner practice quiz state
  const [quizOpen, setQuizOpen] = useState(false);
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizSelected, setQuizSelected] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);

  const stopAllAudio = () => {
    fatihahSeqActiveRef.current = false;
    setPlayingFatihahAll(false);
    stopArabicSpeech();
    if (audioRef.current) {
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
      audioRef.current.pause();
    }
    setActiveAudioKey(null);
  };

  useEffect(() => {
    return () => {
      fatihahSeqActiveRef.current = false;
      stopArabicSpeech();
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = '';
      }
    };
  }, []);

  // Update playback rate live if an MP3 is currently playing
  useEffect(() => {
    if (audioRef.current && !audioRef.current.paused) {
      audioRef.current.playbackRate = audioSpeed;
    }
  }, [audioSpeed]);

  const playHusaryAyah = (
    key: string,
    surahNumber: number,
    ayahNumber: number,
    onDone?: () => void
  ) => {
    setAudioNotice(null);
    if (activeAudioKey === key && !onDone) {
      stopAllAudio();
      return;
    }

    stopArabicSpeech();
    if (!onDone) {
      fatihahSeqActiveRef.current = false;
      setPlayingFatihahAll(false);
    }

    if (!audioRef.current) {
      audioRef.current = new Audio();
    }
    const audio = audioRef.current;
    audio.pause();

    const primaryUrl = buildHusaryAyahUrl(surahNumber, ayahNumber);
    const fallbackUrl = buildHusaryFallbackUrl(surahNumber, ayahNumber);
    let triedFallback = false;

    const startPlayback = (url: string) => {
      audio.src = url;
      audio.playbackRate = audioSpeed;
      setActiveAudioKey(key);
      audio.onended = () => {
        if (onDone) {
          onDone();
        } else {
          setActiveAudioKey(null);
        }
      };
      audio.onerror = () => {
        if (!triedFallback) {
          triedFallback = true;
          startPlayback(fallbackUrl);
          return;
        }
        fatihahSeqActiveRef.current = false;
        setPlayingFatihahAll(false);
        setActiveAudioKey(null);
        setAudioNotice(
          'تعذّر تحميل التلاوة الآن (يتطلب اتصالًا بالإنترنت لأول مرة، ويمكنك استخدام زر «نطق الكلمة» أو توجيهات النطق المرفقة).'
        );
      };
      audio.play().catch(() => {
        fatihahSeqActiveRef.current = false;
        setPlayingFatihahAll(false);
        setActiveAudioKey(null);
      });
    };

    startPlayback(primaryUrl);
  };

  const handleSpeakDrill = (key: string, text: string) => {
    setAudioNotice(null);
    if (activeAudioKey === key) {
      stopAllAudio();
      return;
    }
    stopAllAudio();
    const ok = speakArabicPhrase(text, audioSpeed, {
      onStart: () => setActiveAudioKey(key),
      onEnd: () =>
        setActiveAudioKey((cur) => (cur === key ? null : cur)),
      onUnavailable: () => {
        setActiveAudioKey(null);
        setAudioNotice(
          'النطق الآلي غير مفعّل في هذا المتصفح — اضغط على زر «آية بالحصري» للاستماع لصوت الشيخ الحصري مباشرة.'
        );
      },
    });
    if (!ok) {
      setActiveAudioKey(null);
    }
  };

  const handlePlayAllFatihah = () => {
    if (playingFatihahAll) {
      stopAllAudio();
      return;
    }
    stopAllAudio();
    fatihahSeqActiveRef.current = true;
    setPlayingFatihahAll(true);

    const playStep = (idx: number) => {
      if (!fatihahSeqActiveRef.current || idx >= FATIHAH_CORRECTION_LAB.length) {
        fatihahSeqActiveRef.current = false;
        setPlayingFatihahAll(false);
        setActiveAudioKey(null);
        return;
      }
      const ayah = FATIHAH_CORRECTION_LAB[idx];
      playHusaryAyah(`fatihah-${ayah.ayahNumber}`, 1, ayah.ayahNumber, () => {
        if (fatihahSeqActiveRef.current) {
          playStep(idx + 1);
        }
      });
    };

    playStep(0);
  };

  const completedCount = BEGINNER_ACADEMY_STAGES.filter((s) =>
    completedStageIds.includes(s.id)
  ).length;
  const pct = Math.round(
    (completedCount / BEGINNER_ACADEMY_STAGES.length) * 100
  );
  const activeStage =
    BEGINNER_ACADEMY_STAGES.find((s) => s.id === activeStageId) ??
    BEGINNER_ACADEMY_STAGES[0];
  const isStageDone = completedStageIds.includes(activeStage.id);

  const currentQuestion = BEGINNER_ACADEMY_QUIZ[quizIdx];

  const handleAnswerQuiz = (optIdx: number) => {
    if (quizSelected !== null) return;
    setQuizSelected(optIdx);
    if (optIdx === currentQuestion.correctIndex) {
      setQuizScore((s) => s + 1);
    }
  };

  const handleNextQuiz = () => {
    if (quizIdx + 1 < BEGINNER_ACADEMY_QUIZ.length) {
      setQuizIdx((i) => i + 1);
      setQuizSelected(null);
    } else {
      setQuizFinished(true);
    }
  };

  const handleResetQuiz = () => {
    setQuizIdx(0);
    setQuizSelected(null);
    setQuizScore(0);
    setQuizFinished(false);
  };

  return (
    <div
      data-testid="learn-quran-from-zero-view"
      className="animate-panel-enter space-y-5"
    >
      {/* Warm Encouraging Welcome Banner */}
      <section className="sanctuary-card rounded-3xl p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2.5">
              <span className="icon-tile h-10 w-10 shrink-0">
                <GraduationCap className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-lg font-bold text-[#15241F] sm:text-xl dark:text-[#F4EFE4]">
                  تعلّم القرآن من الصفر — بالصوت والتلقين خطوة بخطوة
                </h2>
                <p className="mt-0.5 text-xs text-[#586A63] dark:text-[#98ACA5]">
                  «وَالَّذِي يَقْرَأُ الْقُرْآنَ وَيَتَتَعْتَعُ فِيهِ وَهُوَ عَلَيْهِ شَاقٌّ لَهُ أَجْرَانِ» — متفق عليه
                </p>
              </div>
            </div>

            <div className="mt-3 rounded-2xl border border-[#D4AF37]/30 bg-[#FBF7EC] p-3.5 text-xs leading-[1.9] text-[#15241F] dark:bg-[#0A1815] dark:text-[#F4EFE4]">
              <p className="flex items-start gap-2">
                <HeartHandshake
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#C9A033]"
                  aria-hidden="true"
                />
                <span>
                  كل مرحلة هنا مدعومة بالصوت: يمكنك سماع نطق الحروف والكلمات ببطء، والاستماع فورًا لمثال قرآني حقيقي بصوت الشيخ محمود خليل الحصري، من أول حرف وحتى حفظ أول ١٥ سورة.
                </span>
              </p>
            </div>
          </div>

          <div className="text-left">
            <p className="text-[11px] text-[#586A63] dark:text-[#98ACA5]">
              تقدّمك التأسيسي
            </p>
            <p
              data-testid="beginner-academy-pct"
              className="text-2xl font-bold text-[#124E39] tabular-nums dark:text-[#E5C66F]"
            >
              {formatArabicNumber(pct)}٪
            </p>
            <p className="text-[11px] text-[#586A63] tabular-nums dark:text-[#98ACA5]">
              {formatArabicNumber(completedCount)} /{' '}
              {formatArabicNumber(BEGINNER_ACADEMY_STAGES.length)} مراحل
            </p>
          </div>
        </div>

        <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-[#ECE5D5] dark:bg-[#081512]">
          <div
            className="h-full rounded-full bg-gradient-to-l from-[#14533D] to-[#2E9E6B] transition-[width] duration-200 dark:from-[#E5C66F] dark:to-[#C9A033]"
            style={{ width: `${pct}%` }}
          />
        </div>

        {/* 8-Stage Balanced Grid (2x4 mobile, 4x2 desktop) */}
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {BEGINNER_ACADEMY_STAGES.map((stage) => {
            const done = completedStageIds.includes(stage.id);
            const selected = activeStageId === stage.id;
            return (
              <button
                key={stage.id}
                type="button"
                data-testid={`beginner-stage-btn-${stage.order}`}
                onClick={() => {
                  stopAllAudio();
                  setAudioNotice(null);
                  setActiveStageId(stage.id);
                }}
                className={`flex min-h-[70px] flex-col justify-between rounded-2xl border p-3 text-right transition-colors ${
                  selected
                    ? 'border-[#124E39] bg-[#124E39] text-white dark:border-[#E5C66F] dark:bg-[#E5C66F]/18 dark:text-[#F4EFE4]'
                    : 'border-[#E6DEC8] bg-[#FBF8F1] text-[#15241F] hover:border-[#D4AF37]/60 dark:border-white/10 dark:bg-[#0A1815] dark:text-[#F4EFE4]'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span
                    className={`text-[11px] font-bold tabular-nums ${
                      selected
                        ? 'text-white/85 dark:text-[#E9CE78]'
                        : 'text-[#124E39] dark:text-[#E5C66F]'
                    }`}
                  >
                    المرحلة {formatArabicNumber(stage.order)}
                  </span>
                  {done && (
                    <CheckCircle2
                      className={`h-4 w-4 shrink-0 ${
                        selected
                          ? 'text-[#6EE7A8]'
                          : 'text-[#2E9E6B] dark:text-[#4AD295]'
                      }`}
                      aria-hidden="true"
                    />
                  )}
                </div>
                <span className="mt-1 line-clamp-2 text-xs font-bold leading-snug">
                  {stage.title}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Active Stage Interactive Lesson Workspace */}
      <section
        data-testid="beginner-stage-workspace"
        className="sanctuary-card rounded-3xl p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E6DEC8]/80 pb-4 dark:border-white/10">
          <div>
            <span className="text-xs font-bold text-[#124E39] dark:text-[#E5C66F]">
              المرحلة {formatArabicNumber(activeStage.order)} من{' '}
              {formatArabicNumber(BEGINNER_ACADEMY_STAGES.length)} ·{' '}
              {activeStage.estimatedMinutes}
            </span>
            <h3 className="mt-0.5 text-lg font-bold text-[#15241F] dark:text-[#F4EFE4]">
              {activeStage.title}
            </h3>
            <p className="mt-0.5 text-xs text-[#586A63] dark:text-[#98ACA5]">
              {activeStage.subtitle}
            </p>
          </div>

          <button
            type="button"
            data-testid={`beginner-stage-complete-${activeStage.order}`}
            onClick={() => onToggleStageComplete(activeStage.id)}
            className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border px-4 text-xs font-bold transition-colors ${
              isStageDone
                ? 'border-[#2E9E6B]/50 bg-[#2E9E6B]/15 text-[#124E39] dark:text-[#4AD295]'
                : 'btn-primary'
            }`}
          >
            <Check className="h-4 w-4" aria-hidden="true" />
            <span>{isStageDone ? 'أتممت هذه المرحلة ✓' : 'تحديد إتمام المرحلة'}</span>
          </button>
        </div>

        {/* Unified Speed & Audio Control Strip (Stages 1..7) */}
        {activeStage.id !== 'stage-8-first-15' && (
          <div
            data-testid="beginner-audio-bar"
            className="mt-4 flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-[#E6DEC8] bg-[#FBF8F1] px-3.5 py-2.5 dark:border-white/10 dark:bg-[#0A1815]"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#124E39] dark:text-[#E9CE78]">
                <Headphones className="h-4 w-4" aria-hidden="true" />
                <span>سرعة الصوت:</span>
              </span>
              <div className="flex flex-wrap items-center gap-1">
                {BEGINNER_AUDIO_SPEEDS.map((sp) => (
                  <button
                    key={sp.rate}
                    type="button"
                    data-testid={`beginner-speed-${sp.rate}`}
                    onClick={() => setAudioSpeed(sp.rate)}
                    className={`min-h-[34px] rounded-lg border px-2.5 text-[11px] font-bold transition-colors ${
                      audioSpeed === sp.rate
                        ? 'border-[#124E39] bg-[#124E39] text-white dark:border-[#E5C66F] dark:bg-[#E5C66F] dark:text-[#081512]'
                        : 'border-[#E4DAC2] bg-white text-[#586A63] hover:text-[#15241F] dark:border-white/10 dark:bg-[#0D1C19] dark:text-[#98ACA5]'
                    }`}
                  >
                    {sp.label}
                  </button>
                ))}
              </div>
            </div>

            {activeAudioKey && (
              <button
                type="button"
                data-testid="beginner-stop-audio"
                onClick={stopAllAudio}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-rose-500/35 bg-rose-500/10 px-3 text-[11px] font-bold text-rose-700 dark:text-rose-300"
              >
                <Square className="h-3 w-3" aria-hidden="true" />
                <span>إيقاف الصوت</span>
              </button>
            )}
          </div>
        )}

        {audioNotice && (
          <p
            data-testid="beginner-audio-notice"
            className="mt-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-800 dark:text-amber-200"
          >
            {audioNotice}
          </p>
        )}

        {/* STAGE 1: 28 LETTERS ARTICULATION & AUDIO EXPLORER */}
        {activeStage.id === 'stage-1-letters' && (
          <div className="mt-4 space-y-4">
            <p className="text-xs leading-relaxed text-[#586A63] dark:text-[#98ACA5]">
              اضغط على أي حرف من الحروف الـ ٢٨ لمعرفة اسمه ومخرجه والاستماع لصوته بالحركات وبمثال قرآني حقيقي بصوت الشيخ الحصري. الحروف الملوّنة بالذهبي هي حروف التفخيم السبعة <strong>(خص ضغط قظ)</strong>.
            </p>

            <div className="grid grid-cols-7 gap-1.5 sm:grid-cols-14">
              {ARABIC_LETTERS_28.map((item) => {
                const isSelected = selectedLetter.letter === item.letter;
                const isHeavy = item.quality === 'مفخّم';
                return (
                  <button
                    key={item.letter}
                    type="button"
                    data-testid={`letter-btn-${item.letter}`}
                    onClick={() => setSelectedLetter(item)}
                    className={`flex min-h-[46px] items-center justify-center rounded-xl border font-quran text-xl font-bold transition-all ${
                      isSelected
                        ? 'border-[#124E39] bg-[#124E39] text-white shadow-sm dark:border-[#E5C66F] dark:bg-[#E5C66F] dark:text-[#081512]'
                        : isHeavy
                          ? 'border-[#D4AF37]/45 bg-[#D4AF37]/12 text-[#8C6A10] hover:border-[#D4AF37] dark:text-[#E9CE78]'
                          : 'border-[#E6DEC8] bg-[#FBF8F1] text-[#15241F] hover:border-[#D4AF37]/50 dark:border-white/10 dark:bg-[#0A1815] dark:text-[#F4EFE4]'
                    }`}
                  >
                    {item.letter}
                  </button>
                );
              })}
            </div>

            <div
              data-testid="selected-letter-card"
              className="rounded-2xl border border-[#D4AF37]/35 bg-[#FBF7EC] p-4 dark:bg-[#0A1815]"
            >
              <div className="flex flex-wrap items-center gap-4">
                <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-[#D4AF37]/40 bg-white font-quran text-4xl font-bold text-[#124E39] dark:bg-[#0D1C19] dark:text-[#E9CE78]">
                  {selectedLetter.letter}
                </span>
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="text-base font-bold text-[#15241F] dark:text-[#F4EFE4]">
                      حرف الـ {selectedLetter.name}
                    </h4>
                    <span className="rounded-lg bg-[#124E39]/12 px-2 py-0.5 text-[11px] font-bold text-[#124E39] dark:bg-[#D4AF37]/18 dark:text-[#E9CE78]">
                      {selectedLetter.quality}
                    </span>
                    <span
                      data-testid="selected-letter-harakat"
                      className="rounded-lg border border-[#D4AF37]/30 bg-white px-2.5 py-0.5 font-quran text-base font-bold text-[#124E39] dark:bg-[#0D1C19] dark:text-[#E9CE78]"
                    >
                      {selectedLetter.harakatSample}
                    </span>
                  </div>
                  <p className="text-xs text-[#586A63] dark:text-[#B4C5BF]">
                    <strong>المخرج المبسط: </strong>
                    {selectedLetter.makhraj}
                  </p>
                  {selectedLetter.specialNote && (
                    <p className="text-xs font-semibold text-[#124E39] dark:text-[#4AD295]">
                      <Lightbulb className="inline-block h-3.5 w-3.5 align-[-1.5px]" aria-hidden="true" /> {selectedLetter.specialNote}
                    </p>
                  )}
                </div>
              </div>

              {/* Dual Audio Buttons for Selected Letter */}
              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#D4AF37]/25 pt-3">
                <button
                  type="button"
                  data-testid="letter-speak-btn"
                  onClick={() =>
                    handleSpeakDrill(
                      `letter-speak-${selectedLetter.letter}`,
                      selectedLetter.speechText
                    )
                  }
                  className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold transition-colors ${
                    activeAudioKey === `letter-speak-${selectedLetter.letter}`
                      ? 'btn-primary'
                      : 'btn-secondary'
                  }`}
                >
                  {activeAudioKey === `letter-speak-${selectedLetter.letter}` ? (
                    <>
                      <Square className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>إيقاف النطق</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>اسمع نطق الحرف بالحركات</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  data-testid="letter-husary-btn"
                  onClick={() =>
                    playHusaryAyah(
                      `letter-husary-${selectedLetter.letter}`,
                      selectedLetter.exampleSurah,
                      selectedLetter.exampleAyah
                    )
                  }
                  className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold transition-colors ${
                    activeAudioKey === `letter-husary-${selectedLetter.letter}`
                      ? 'btn-primary'
                      : 'border border-[#124E39]/25 bg-[#124E39]/10 text-[#124E39] hover:bg-[#124E39]/15 dark:border-[#E5C66F]/30 dark:bg-[#E5C66F]/14 dark:text-[#E9CE78]'
                  }`}
                >
                  {activeAudioKey === `letter-husary-${selectedLetter.letter}` ? (
                    <>
                      <Square className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>إيقاف التلاوة</span>
                    </>
                  ) : (
                    <>
                      <Headphones className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        مثال بالحصري: ﴿{selectedLetter.quranExampleWord}﴾ (
                        {selectedLetter.quranSurahRef})
                      </span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* STAGE 2: HARAKAT DRILLS WITH AUDIO */}
        {activeStage.id === 'stage-2-harakat' && (
          <div className="mt-4 space-y-4">
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {[
                {
                  id: 'fatha',
                  title: 'الفتحة (ـَ) — مثل: بَ',
                  desc: 'تُوضع فوق الحرف وتفتح الفم للأعلى بقدر طبيعي بلا إمالة ولا إطالة.',
                  speech: 'الفتحة: بَ، تَ، كَ، سَ',
                },
                {
                  id: 'kasra',
                  title: 'الكسرة (ـِ) — مثل: بِ',
                  desc: 'تُوضع تحت الحرف وتُخفض الفك السفلي بوضوح حتى لا تختلط بالفتحة.',
                  speech: 'الكسرة: بِ، تِ، كِ، سِ',
                },
                {
                  id: 'damma',
                  title: 'الضمة (ـُ) — مثل: بُ',
                  desc: 'تُوضع فوق الحرف وتضمّ الشفتين للأمام بوضوح عند النطق.',
                  speech: 'الضمة: بُ، تُ، كُ، سُ',
                },
              ].map((h) => {
                const key = `harakah-intro-${h.id}`;
                const playing = activeAudioKey === key;
                return (
                  <div
                    key={h.id}
                    className="flex flex-col justify-between rounded-2xl border border-[#E6DEC8] bg-[#FBF8F1] p-3.5 dark:border-white/10 dark:bg-[#0A1815]"
                  >
                    <div>
                      <p className="text-sm font-bold text-[#124E39] dark:text-[#E9CE78]">
                        {h.title}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-[#586A63] dark:text-[#98ACA5]">
                        {h.desc}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleSpeakDrill(key, h.speech)}
                      className={`mt-2.5 inline-flex min-h-[34px] w-fit items-center gap-1.5 rounded-lg px-2.5 text-[11px] font-bold ${
                        playing ? 'btn-primary' : 'btn-secondary'
                      }`}
                    >
                      {playing ? (
                        <Square className="h-3 w-3" aria-hidden="true" />
                      ) : (
                        <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>{playing ? 'إيقاف' : 'اسمع صوت الحركة'}</span>
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {HARAKAT_DRILL_WORDS.map((item, idx) => {
                const speakKey = `harakat-speak-${idx}`;
                const husaryKey = `harakat-husary-${idx}`;
                return (
                  <div
                    key={item.word}
                    className="flex flex-col justify-between rounded-2xl border border-[#E6DEC8] bg-white p-4 dark:border-white/10 dark:bg-[#0D1C19]"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-quran text-2xl font-bold text-[#124E39] dark:text-[#E9CE78]">
                          {item.word}
                        </span>
                        <span className="rounded-lg bg-[#FBF8F1] px-2.5 py-1 font-quran text-base font-bold text-[#15241F] dark:bg-[#0A1815] dark:text-[#F4EFE4]">
                          {item.lettersBreakdown}
                        </span>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-[#586A63] dark:text-[#B4C5BF]">
                        {item.readingGuide}
                      </p>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-[#E6DEC8]/70 pt-2.5 dark:border-white/10">
                      <button
                        type="button"
                        data-testid={`harakat-speak-${idx}`}
                        onClick={() => handleSpeakDrill(speakKey, item.speechText)}
                        className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-2.5 text-[11px] font-bold ${
                          activeAudioKey === speakKey ? 'btn-primary' : 'btn-secondary'
                        }`}
                      >
                        {activeAudioKey === speakKey ? (
                          <Square className="h-3 w-3" aria-hidden="true" />
                        ) : (
                          <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        <span>نطق الكلمة</span>
                      </button>
                      <button
                        type="button"
                        data-testid={`harakat-husary-${idx}`}
                        onClick={() =>
                          playHusaryAyah(
                            husaryKey,
                            item.exampleSurah,
                            item.exampleAyah
                          )
                        }
                        className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-2.5 text-[11px] font-bold ${
                          activeAudioKey === husaryKey
                            ? 'btn-primary'
                            : 'border border-[#124E39]/20 bg-[#124E39]/8 text-[#124E39] hover:bg-[#124E39]/14 dark:border-[#E5C66F]/25 dark:bg-[#E5C66F]/12 dark:text-[#E9CE78]'
                        }`}
                      >
                        {activeAudioKey === husaryKey ? (
                          <Square className="h-3 w-3" aria-hidden="true" />
                        ) : (
                          <Headphones className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        <span>آية بالحصري ({item.surahHint})</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* STAGE 3: SUKUN & QALQALAH WITH AUDIO */}
        {activeStage.id === 'stage-3-sukun' && (
          <div className="mt-4 space-y-3">
            <p className="text-xs leading-relaxed text-[#586A63] dark:text-[#B4C5BF]">
              الحرف الساكن في المصحف فوقه علامة تشبه رأس الحاء الصغيرة (ـْ). لا يُنطق وحده أبدًا، بل يُنطق مع الحرف المتحرك قبله دفعة واحدة. وإذا كان من حروف <strong>(قُطْبُ جَدّ)</strong> أظهرنا له نبرة قلقلة لطيفة.
            </p>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {SUKUN_DRILLS.map((d, idx) => {
                const speakKey = `sukun-speak-${idx}`;
                const husaryKey = `sukun-husary-${idx}`;
                return (
                  <div
                    key={d.word}
                    className="flex flex-col justify-between rounded-2xl border border-[#E6DEC8] bg-white p-4 dark:border-white/10 dark:bg-[#0D1C19]"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-quran text-2xl font-bold text-[#124E39] dark:text-[#E9CE78]">
                          {d.word}
                        </span>
                        <span className="font-quran text-base text-[#586A63] dark:text-[#B4C5BF]">
                          {d.breakdown}
                        </span>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-[#15241F] dark:text-[#E6E2D6]">
                        {d.tip}
                      </p>
                    </div>
                    <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-[#E6DEC8]/70 pt-2.5 dark:border-white/10">
                      <button
                        type="button"
                        data-testid={`sukun-speak-${idx}`}
                        onClick={() => handleSpeakDrill(speakKey, d.speechText)}
                        className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-2.5 text-[11px] font-bold ${
                          activeAudioKey === speakKey ? 'btn-primary' : 'btn-secondary'
                        }`}
                      >
                        {activeAudioKey === speakKey ? (
                          <Square className="h-3 w-3" aria-hidden="true" />
                        ) : (
                          <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        <span>نطق الكلمة</span>
                      </button>
                      <button
                        type="button"
                        data-testid={`sukun-husary-${idx}`}
                        onClick={() =>
                          playHusaryAyah(husaryKey, d.exampleSurah, d.exampleAyah)
                        }
                        className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-2.5 text-[11px] font-bold ${
                          activeAudioKey === husaryKey
                            ? 'btn-primary'
                            : 'border border-[#124E39]/20 bg-[#124E39]/8 text-[#124E39] hover:bg-[#124E39]/14 dark:border-[#E5C66F]/25 dark:bg-[#E5C66F]/12 dark:text-[#E9CE78]'
                        }`}
                      >
                        {activeAudioKey === husaryKey ? (
                          <Square className="h-3 w-3" aria-hidden="true" />
                        ) : (
                          <Headphones className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        <span>آية بالحصري ({d.surahHint})</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* STAGE 4: SHADDAH & TANWEEN WITH AUDIO */}
        {activeStage.id === 'stage-4-shaddah-tanween' && (
          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {SHADDAH_TANWEEN_DRILLS.map((d, idx) => {
              const speakKey = `shaddah-speak-${idx}`;
              const husaryKey = `shaddah-husary-${idx}`;
              return (
                <div
                  key={d.word}
                  className="flex flex-col justify-between rounded-2xl border border-[#E6DEC8] bg-white p-4 dark:border-white/10 dark:bg-[#0D1C19]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-quran text-2xl font-bold text-[#124E39] dark:text-[#E9CE78]">
                        {d.word}
                      </span>
                      <span className="rounded-lg bg-[#D4AF37]/15 px-2 py-0.5 text-[11px] font-bold text-[#8C6A10] dark:text-[#E9CE78]">
                        {d.type}
                      </span>
                    </div>
                    <p className="mt-1.5 font-quran text-base text-[#15241F] dark:text-[#F4EFE4]">
                      التفكيك: {d.breakdown}
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#586A63] dark:text-[#B4C5BF]">
                      {d.tip}
                    </p>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-[#E6DEC8]/70 pt-2.5 dark:border-white/10">
                    <button
                      type="button"
                      onClick={() => handleSpeakDrill(speakKey, d.speechText)}
                      className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-2.5 text-[11px] font-bold ${
                        activeAudioKey === speakKey ? 'btn-primary' : 'btn-secondary'
                      }`}
                    >
                      {activeAudioKey === speakKey ? (
                        <Square className="h-3 w-3" aria-hidden="true" />
                      ) : (
                        <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>نطق الكلمة</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        playHusaryAyah(husaryKey, d.exampleSurah, d.exampleAyah)
                      }
                      className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-2.5 text-[11px] font-bold ${
                        activeAudioKey === husaryKey
                          ? 'btn-primary'
                          : 'border border-[#124E39]/20 bg-[#124E39]/8 text-[#124E39] hover:bg-[#124E39]/14 dark:border-[#E5C66F]/25 dark:bg-[#E5C66F]/12 dark:text-[#E9CE78]'
                      }`}
                    >
                      {activeAudioKey === husaryKey ? (
                        <Square className="h-3 w-3" aria-hidden="true" />
                      ) : (
                        <Headphones className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>آية بالحصري ({d.surahHint})</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* STAGE 5: MADD & DAGGER ALIF WITH AUDIO */}
        {activeStage.id === 'stage-5-madd-dagger' && (
          <div className="mt-4 space-y-3">
            {MADD_DAGGER_DRILLS.map((d, idx) => {
              const speakKey = `madd-speak-${idx}`;
              const husaryKey = `madd-husary-${idx}`;
              return (
                <div
                  key={d.rule}
                  className="rounded-2xl border border-[#E6DEC8] bg-white p-4 dark:border-white/10 dark:bg-[#0D1C19]"
                >
                  <p className="text-xs font-bold text-[#124E39] dark:text-[#E5C66F]">
                    {d.rule}
                  </p>
                  <p className="font-quran mt-1.5 text-xl text-[#15241F] dark:text-[#F4EFE4]">
                    {d.word}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#586A63] dark:text-[#B4C5BF]">
                    {d.tip}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-[#E6DEC8]/70 pt-2.5 dark:border-white/10">
                    <button
                      type="button"
                      onClick={() => handleSpeakDrill(speakKey, d.speechText)}
                      className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-2.5 text-[11px] font-bold ${
                        activeAudioKey === speakKey ? 'btn-primary' : 'btn-secondary'
                      }`}
                    >
                      {activeAudioKey === speakKey ? (
                        <Square className="h-3 w-3" aria-hidden="true" />
                      ) : (
                        <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>نطق الأمثلة</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        playHusaryAyah(husaryKey, d.exampleSurah, d.exampleAyah)
                      }
                      className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-2.5 text-[11px] font-bold ${
                        activeAudioKey === husaryKey
                          ? 'btn-primary'
                          : 'border border-[#124E39]/20 bg-[#124E39]/8 text-[#124E39] hover:bg-[#124E39]/14 dark:border-[#E5C66F]/25 dark:bg-[#E5C66F]/12 dark:text-[#E9CE78]'
                      }`}
                    >
                      {activeAudioKey === husaryKey ? (
                        <Square className="h-3 w-3" aria-hidden="true" />
                      ) : (
                        <Headphones className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>اسمع المدّ بالحصري ({d.surahHint})</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* STAGE 6: SHAMSIYYAH, QAMARIYYAH & HAMZAT AL-WASL WITH AUDIO */}
        {activeStage.id === 'stage-6-lam-hamzah' && (
          <div className="mt-4 space-y-3">
            {LAM_HAMZAH_DRILLS.map((d, idx) => {
              const speakKey = `lam-speak-${idx}`;
              const husaryKey = `lam-husary-${idx}`;
              return (
                <div
                  key={d.title}
                  className="rounded-2xl border border-[#E6DEC8] bg-white p-4 dark:border-white/10 dark:bg-[#0D1C19]"
                >
                  <h4 className="text-sm font-bold text-[#124E39] dark:text-[#E9CE78]">
                    {d.title}
                  </h4>
                  <p className="font-quran mt-1.5 text-xl text-[#15241F] dark:text-[#F4EFE4]">
                    {d.example}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#586A63] dark:text-[#B4C5BF]">
                    {d.tip}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-[#E6DEC8]/70 pt-2.5 dark:border-white/10">
                    <button
                      type="button"
                      onClick={() => handleSpeakDrill(speakKey, d.speechText)}
                      className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-2.5 text-[11px] font-bold ${
                        activeAudioKey === speakKey ? 'btn-primary' : 'btn-secondary'
                      }`}
                    >
                      {activeAudioKey === speakKey ? (
                        <Square className="h-3 w-3" aria-hidden="true" />
                      ) : (
                        <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>نطق الأمثلة</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        playHusaryAyah(husaryKey, d.exampleSurah, d.exampleAyah)
                      }
                      className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-2.5 text-[11px] font-bold ${
                        activeAudioKey === husaryKey
                          ? 'btn-primary'
                          : 'border border-[#124E39]/20 bg-[#124E39]/8 text-[#124E39] hover:bg-[#124E39]/14 dark:border-[#E5C66F]/25 dark:bg-[#E5C66F]/12 dark:text-[#E9CE78]'
                      }`}
                    >
                      {activeAudioKey === husaryKey ? (
                        <Square className="h-3 w-3" aria-hidden="true" />
                      ) : (
                        <Headphones className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>اسمع المثال بالحصري ({d.surahHint})</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* STAGE 7: AL-FATIHAH AUDIO CORRECTION LAB */}
        {activeStage.id === 'stage-7-fatihah-lab' && (
          <div data-testid="fatihah-correction-lab" className="mt-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#D4AF37]/30 bg-[#FBF7EC] p-3.5 dark:bg-[#0A1815]">
              <p className="min-w-0 flex-1 text-xs leading-relaxed text-[#15241F] dark:text-[#F4EFE4]">
                استمع لكل آية بصوت الشيخ محمود خليل الحصري (المعلّم) بسرعة هادئة ثم ردّدها مع ملاحظة الخطأ الشائع وتصحيحه.
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  data-testid="fatihah-play-all"
                  onClick={handlePlayAllFatihah}
                  className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold ${
                    playingFatihahAll ? 'btn-primary' : 'btn-secondary'
                  }`}
                >
                  {playingFatihahAll ? (
                    <>
                      <Square className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>إيقاف الفاتحة</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>تشغيل الفاتحة كاملة (١–٧)</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => onStartBeginnerSurah(1)}
                  className="btn-primary inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl px-4 text-xs font-bold"
                >
                  <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>فتح الفاتحة بوضع المعلّم</span>
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {FATIHAH_CORRECTION_LAB.map((item) => {
                const key = `fatihah-${item.ayahNumber}`;
                const isPlaying = activeAudioKey === key;
                return (
                  <article
                    key={item.ayahNumber}
                    className={`rounded-2xl border p-4 transition-colors ${
                      isPlaying
                        ? 'border-[#124E39] bg-[#124E39]/[0.05] dark:border-[#E5C66F] dark:bg-[#E5C66F]/[0.08]'
                        : 'border-[#E6DEC8] bg-white dark:border-white/10 dark:bg-[#0D1C19]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#124E39] tabular-nums dark:text-[#E5C66F]">
                        الآية {formatArabicNumber(item.ayahNumber)} من سورة الفاتحة
                      </span>
                      <button
                        type="button"
                        data-testid={`fatihah-play-${item.ayahNumber}`}
                        onClick={() =>
                          playHusaryAyah(key, 1, item.ayahNumber)
                        }
                        className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3 text-xs font-bold ${
                          isPlaying ? 'btn-primary' : 'btn-secondary'
                        }`}
                      >
                        {isPlaying ? (
                          <>
                            <Square className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>إيقاف</span>
                          </>
                        ) : (
                          <>
                            <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>استمع للشيخ الحصري</span>
                          </>
                        )}
                      </button>
                    </div>

                    <p className="font-quran mt-2.5 text-2xl leading-[2.1] text-[#15241F] dark:text-[#F4EFE4]">
                      ﴿{item.text}﴾
                    </p>

                    <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <div className="rounded-xl border border-rose-500/20 bg-rose-500/[0.06] px-3 py-2 text-xs leading-relaxed text-[#15241F] dark:text-[#F4EFE4]">
                        <span className="font-bold text-rose-700 dark:text-rose-300">
                          الخطأ الشائع:{' '}
                        </span>
                        {item.commonMistake}
                      </div>
                      <div className="rounded-xl border border-[#2E9E6B]/25 bg-[#2E9E6B]/[0.07] px-3 py-2 text-xs leading-relaxed text-[#15241F] dark:text-[#F4EFE4]">
                        <span className="font-bold text-[#124E39] dark:text-[#4AD295]">
                          النطق الصحيح:{' '}
                        </span>
                        {item.correctWay}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}

        {/* STAGE 8: FIRST 15 SURAHS MEMORIZATION LADDER */}
        {activeStage.id === 'stage-8-first-15' && (
          <div data-testid="beginner-first-15-list" className="mt-4 space-y-4">
            <div className="rounded-2xl border border-[#D4AF37]/30 bg-[#FBF7EC] p-4 text-xs leading-[1.9] text-[#15241F] dark:bg-[#0A1815] dark:text-[#F4EFE4]">
              <p className="font-bold text-[#124E39] dark:text-[#E9CE78]">
                قاعدة التلقين الذهبية (٣ × ٣ × ٣) للحفظ من الصفر:
              </p>
              <p className="mt-1">
                ١) استمع للآية من الشيخ الحصري ٣ مرات وأنت تنظر للكلمات بالتشكيل. ٢) اقرأها خلفه ٣ مرات ببطء (سرعة 0.85x). ٣) أخفِ الآية بزر «تسميع وإخفاء» وردّدها ٣ مرات من حفظك ثم اربطها بالآية التي قبلها.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {BEGINNER_FIRST_15_SURAHS.map((step) => {
                const status = hifzProgress[step.surahNumber]?.status ?? 'none';
                return (
                  <article
                    key={step.surahNumber}
                    className="flex flex-col justify-between rounded-2xl border border-[#E6DEC8] bg-white p-4 dark:border-white/10 dark:bg-[#0D1C19]"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-2">
                          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#124E39]/12 text-xs font-bold text-[#124E39] tabular-nums dark:bg-[#D4AF37]/18 dark:text-[#E9CE78]">
                            {formatArabicNumber(step.order)}
                          </span>
                          <span className="text-sm font-bold text-[#15241F] dark:text-[#F4EFE4]">
                            سورة {step.surahName}
                          </span>
                        </span>
                        {status === 'memorized' ? (
                          <span className="rounded-md bg-[#2E9E6B]/15 px-2 py-0.5 text-[10px] font-bold text-[#124E39] dark:text-[#4AD295]">
                            محفوظة ✓
                          </span>
                        ) : (
                          <span className="text-[11px] font-semibold text-[#586A63] tabular-nums dark:text-[#98ACA5]">
                            {formatArabicNumber(step.ayahCount)} آيات · {step.estimatedDays}
                          </span>
                        )}
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-[#586A63] dark:text-[#B4C5BF]">
                        {step.whyStartHere}
                      </p>
                    </div>

                    <button
                      type="button"
                      data-testid={`beginner-launch-surah-${step.surahNumber}`}
                      onClick={() => onStartBeginnerSurah(step.surahNumber)}
                      className="btn-primary mt-3 inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl text-xs font-bold"
                    >
                      <Play className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>ابدأ التعلّم والتلقين</span>
                    </button>
                  </article>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* Interactive Beginner Practice Check (8 Questions) */}
      <section className="sanctuary-card rounded-3xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="icon-tile h-10 w-10 shrink-0">
              <Sparkles className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-base font-bold text-[#15241F] dark:text-[#F4EFE4]">
                اختبار القراءة الأساسية للمبتدئ (٨ أسئلة)
              </h3>
              <p className="text-xs text-[#586A63] dark:text-[#98ACA5]">
                تأكد من إتقانك للمخارج والألف الخنجرية والفاتحة واللام الشمسية
              </p>
            </div>
          </div>

          <button
            type="button"
            data-testid="toggle-beginner-quiz-btn"
            onClick={() => {
              setQuizOpen((prev) => !prev);
              handleResetQuiz();
            }}
            className="btn-secondary min-h-[42px] rounded-xl px-4 text-xs font-bold"
          >
            {quizOpen ? 'إغلاق الاختبار' : 'ابدأ اختبار القراءة'}
          </button>
        </div>

        {quizOpen && (
          <div
            data-testid="beginner-quiz-panel"
            className="animate-panel-enter mt-4 rounded-2xl border border-[#D4AF37]/30 bg-[#FBF7EC] p-4 dark:bg-[#0A1815]"
          >
            {quizFinished ? (
              <div className="space-y-3 text-center">
                <Award
                  className="mx-auto h-10 w-10 text-[#C9A033]"
                  aria-hidden="true"
                />
                <p className="text-lg font-bold text-[#124E39] dark:text-[#E9CE78]">
                  أحسنت! نتيجتك: {formatArabicNumber(quizScore)} من{' '}
                  {formatArabicNumber(BEGINNER_ACADEMY_QUIZ.length)}
                </p>
                <p className="text-xs text-[#586A63] dark:text-[#B4C5BF]">
                  استمر على التدرب اليومي ولو ٥ دقائق؛ فالمجاهدة في قراءة القرآن لها أجران عند الله.
                </p>
                <button
                  type="button"
                  onClick={handleResetQuiz}
                  className="btn-primary inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-5 text-xs font-bold"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>إعادة الاختبار</span>
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-xs font-bold text-[#124E39] tabular-nums dark:text-[#E5C66F]">
                  السؤال {formatArabicNumber(quizIdx + 1)} من{' '}
                  {formatArabicNumber(BEGINNER_ACADEMY_QUIZ.length)}
                </p>
                <p className="text-sm font-bold leading-relaxed text-[#15241F] sm:text-base dark:text-[#F4EFE4]">
                  {currentQuestion.question}
                </p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {currentQuestion.options.map((opt, idx) => {
                    const isPicked = quizSelected === idx;
                    const isCorrect = idx === currentQuestion.correctIndex;
                    let cls =
                      'border-[#E6DEC8] bg-white text-[#15241F] hover:border-[#D4AF37] dark:border-white/10 dark:bg-[#0D1C19] dark:text-[#F4EFE4]';
                    if (quizSelected !== null) {
                      if (isCorrect) {
                        cls =
                          'border-[#2E9E6B] bg-[#2E9E6B]/15 text-[#124E39] dark:text-[#4AD295]';
                      } else if (isPicked) {
                        cls =
                          'border-rose-500 bg-rose-500/12 text-rose-800 dark:text-rose-200';
                      }
                    }
                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={quizSelected !== null}
                        onClick={() => handleAnswerQuiz(idx)}
                        className={`min-h-[44px] rounded-xl border px-3.5 py-2.5 text-right text-xs font-bold transition-colors ${cls}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {quizSelected !== null && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#D4AF37]/30 bg-white p-3 dark:bg-[#0D1C19]">
                    <p className="flex-1 text-xs leading-relaxed text-[#15241F] dark:text-[#E6EAE8]">
                      <Lightbulb className="inline-block h-3.5 w-3.5 align-[-1.5px]" aria-hidden="true" /> {currentQuestion.explanation}
                    </p>
                    <button
                      type="button"
                      onClick={handleNextQuiz}
                      className="btn-primary min-h-[38px] shrink-0 rounded-xl px-4 text-xs font-bold"
                    >
                      {quizIdx + 1 < BEGINNER_ACADEMY_QUIZ.length
                        ? 'السؤال التالي'
                        : 'عرض النتيجة'}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
};
