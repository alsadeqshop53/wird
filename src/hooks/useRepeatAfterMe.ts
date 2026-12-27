import { useCallback, useEffect, useRef, useState } from 'react';
import { RECITER_OPTIONS } from '../data/quranFallback';
import type {
  ExtendedPassageKey,
  PlaybackSpeedRate,
  QuranPassage,
  SleepTimerMode,
} from '../types/wird';
import { computeRepeatDurationSeconds, formatArabicNumber } from '../utils/wirdLogic';

export type PlaybackMode = 'repeat' | 'continuous';
export type PlaybackPhase = 'idle' | 'loading' | 'listening' | 'repeating' | 'paused';

export interface ActiveRangeLoop {
  passageKey: ExtendedPassageKey;
  startIndex: number;
  endIndex: number;
  currentLoop: number;
  /** 0 means infinite loop until user stops */
  totalLoops: number;
}

export interface RepeatEngineState {
  activePassageKey: ExtendedPassageKey | null;
  currentVerseIndex: number;
  phase: PlaybackPhase;
  repeatRemainingSec: number;
  repeatTotalSec: number;
  repeatProgressPct: number;
  errorMessage: string | null;
  activeRange: ActiveRangeLoop | null;
  playbackRate: PlaybackSpeedRate;
  sleepTimerMode: SleepTimerMode;
  sleepRemainingSec: number | null;
}

interface UseRepeatAfterMeOptions {
  repeatMultiplier: number;
  onPassageComplete: (passageKey: ExtendedPassageKey) => void;
  onVerseAdvance?: (passageKey: ExtendedPassageKey, verseIndex: number) => void;
  hapticsEnabled: boolean;
}

const INITIAL_MODES: Partial<Record<ExtendedPassageKey, PlaybackMode>> = {
  ayat_kursi: 'repeat',
  baqarah_last3: 'repeat',
  falaq: 'repeat',
  nas: 'repeat',
  ruqyah: 'repeat',
  mulk: 'repeat',
  kahf: 'continuous',
};

function updateMediaSessionMetadata(
  passage: QuranPassage,
  verseIndex: number,
  playbackState: 'playing' | 'paused' | 'none'
): void {
  if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
  try {
    const verse = passage.verses[verseIndex];
    const reciterName =
      RECITER_OPTIONS.find((r) => r.id === passage.reciter)?.name ??
      'وِرد — الحفظ والتيسير';
    if (typeof MediaMetadata !== 'undefined') {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: verse
          ? `${passage.title} — الآية ${formatArabicNumber(verse.numberInSurah)}`
          : passage.title,
        artist: reciterName,
        album: 'وِرد — الحفظ والتيسير',
        artwork: [
          { src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: '/pwa-512x512.png', sizes: '512x512', type: 'image/png' },
        ],
      });
    }
    navigator.mediaSession.playbackState = playbackState;
  } catch {
    // Ignore unsupported MediaSession implementations
  }
}

export function useRepeatAfterMe({
  repeatMultiplier,
  onPassageComplete,
  onVerseAdvance,
  hapticsEnabled,
}: UseRepeatAfterMeOptions) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const timerRef = useRef<number | null>(null);
  const activePassageRef = useRef<QuranPassage | null>(null);
  const verseIndexRef = useRef<number>(0);
  const rangeRef = useRef<ActiveRangeLoop | null>(null);
  const modeByPassageRef = useRef<Partial<Record<ExtendedPassageKey, PlaybackMode>>>({
    ...INITIAL_MODES,
  });
  const multiplierRef = useRef<number>(repeatMultiplier);
  const onCompleteRef = useRef(onPassageComplete);
  const onAdvanceRef = useRef(onVerseAdvance);
  const hapticsRef = useRef(hapticsEnabled);
  const measuredDurationRef = useRef<number>(0);
  const repeatStartMsRef = useRef<number>(0);
  const repeatDurationMsRef = useRef<number>(0);
  const pausedRemainingMsRef = useRef<number>(0);
  const pausedFromPhaseRef = useRef<'listening' | 'repeating' | null>(null);
  const phaseRef = useRef<PlaybackPhase>('idle');
  const playbackRateRef = useRef<PlaybackSpeedRate>(1);
  const sleepModeRef = useRef<SleepTimerMode>('off');
  const sleepEndAtMsRef = useRef<number | null>(null);
  const sleepIntervalRef = useRef<number | null>(null);

  const [modes, setModes] = useState<Partial<Record<ExtendedPassageKey, PlaybackMode>>>({
    ...INITIAL_MODES,
  });

  const [state, setState] = useState<RepeatEngineState>({
    activePassageKey: null,
    currentVerseIndex: 0,
    phase: 'idle',
    repeatRemainingSec: 0,
    repeatTotalSec: 0,
    repeatProgressPct: 0,
    errorMessage: null,
    activeRange: null,
    playbackRate: 1,
    sleepTimerMode: 'off',
    sleepRemainingSec: null,
  });

  useEffect(() => {
    phaseRef.current = state.phase;
  }, [state.phase]);

  useEffect(() => {
    multiplierRef.current = repeatMultiplier;
  }, [repeatMultiplier]);

  useEffect(() => {
    onCompleteRef.current = onPassageComplete;
  }, [onPassageComplete]);

  useEffect(() => {
    onAdvanceRef.current = onVerseAdvance;
  }, [onVerseAdvance]);

  useEffect(() => {
    hapticsRef.current = hapticsEnabled;
  }, [hapticsEnabled]);

  const cancelRepeatTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const ensureAudioElement = useCallback((): HTMLAudioElement => {
    if (!audioRef.current) {
      const el = new Audio();
      el.preload = 'auto';
      audioRef.current = el;
    }
    return audioRef.current;
  }, []);

  const stopPlayback = useCallback(() => {
    cancelRepeatTimer();
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    if (typeof navigator !== 'undefined' && 'mediaSession' in navigator) {
      try {
        navigator.mediaSession.playbackState = 'none';
      } catch {
        // Ignore
      }
    }
    activePassageRef.current = null;
    rangeRef.current = null;
    pausedFromPhaseRef.current = null;
    pausedRemainingMsRef.current = 0;
    setState((prev) => ({
      ...prev,
      activePassageKey: null,
      currentVerseIndex: 0,
      phase: 'idle',
      repeatRemainingSec: 0,
      repeatTotalSec: 0,
      repeatProgressPct: 0,
      errorMessage: null,
      activeRange: null,
    }));
  }, [cancelRepeatTimer]);

  const clearRangeLoop = useCallback(() => {
    rangeRef.current = null;
    setState((prev) => ({ ...prev, activeRange: null }));
  }, []);

  const playVerseInternal = useCallback(
    (passage: QuranPassage, index: number) => {
      cancelRepeatTimer();
      activePassageRef.current = passage;
      verseIndexRef.current = index;
      if (rangeRef.current && rangeRef.current.passageKey !== passage.key) {
        rangeRef.current = null;
      }
      pausedFromPhaseRef.current = null;
      pausedRemainingMsRef.current = 0;
      measuredDurationRef.current = 0;

      const verse = passage.verses[index];
      if (!verse) {
        stopPlayback();
        return;
      }

      onAdvanceRef.current?.(passage.key, index);
      updateMediaSessionMetadata(passage, index, 'playing');

      const audio = ensureAudioElement();
      setState((prev) => ({
        ...prev,
        activePassageKey: passage.key,
        currentVerseIndex: index,
        phase: 'loading',
        repeatRemainingSec: 0,
        repeatTotalSec: 0,
        repeatProgressPct: 0,
        errorMessage: null,
        activeRange: rangeRef.current ? { ...rangeRef.current } : null,
      }));

      const advanceOrComplete = () => {
        const currentPassage = activePassageRef.current;
        if (!currentPassage) return;

        const range = rangeRef.current;
        if (range && range.passageKey === currentPassage.key) {
          if (verseIndexRef.current < range.endIndex) {
            playVerseInternal(currentPassage, verseIndexRef.current + 1);
            return;
          }
          // Completed one cycle of the A-B range
          if (range.totalLoops === 0 || range.currentLoop < range.totalLoops) {
            rangeRef.current = {
              ...range,
              currentLoop: range.currentLoop + 1,
            };
            playVerseInternal(currentPassage, range.startIndex);
            return;
          }
          // Finished all requested loops gracefully
          if (
            hapticsRef.current &&
            typeof navigator !== 'undefined' &&
            navigator.vibrate
          ) {
            navigator.vibrate([40, 30, 60]);
          }
          stopPlayback();
          return;
        }

        const nextIndex = verseIndexRef.current + 1;
        if (nextIndex < currentPassage.verses.length) {
          playVerseInternal(currentPassage, nextIndex);
        } else {
          if (
            hapticsRef.current &&
            typeof navigator !== 'undefined' &&
            navigator.vibrate
          ) {
            navigator.vibrate([40, 30, 60]);
          }
          const completedKey = currentPassage.key;
          stopPlayback();
          onCompleteRef.current(completedKey);
        }
      };

      const startRepeatPhase = (durationSec: number) => {
        const repeatSec = computeRepeatDurationSeconds(
          durationSec,
          multiplierRef.current,
          verse.text
        );
        const totalMs = repeatSec * 1000;
        repeatStartMsRef.current = Date.now();
        repeatDurationMsRef.current = totalMs;

        if (
          hapticsRef.current &&
          typeof navigator !== 'undefined' &&
          navigator.vibrate
        ) {
          navigator.vibrate(15);
        }

        const tick = () => {
          const elapsed = Date.now() - repeatStartMsRef.current;
          const remainingMs = Math.max(0, repeatDurationMsRef.current - elapsed);
          const pct = Math.min(100, (elapsed / repeatDurationMsRef.current) * 100);

          setState((prev) => ({
            ...prev,
            activePassageKey: passage.key,
            currentVerseIndex: index,
            phase: 'repeating',
            repeatRemainingSec: Math.ceil(remainingMs / 1000),
            repeatTotalSec: Math.ceil(repeatSec),
            repeatProgressPct: pct,
            errorMessage: null,
            activeRange: rangeRef.current ? { ...rangeRef.current } : null,
          }));

          if (remainingMs <= 0) {
            cancelRepeatTimer();
            advanceOrComplete();
          }
        };

        tick();
        // Background-resilient 100ms timer (never stalls like rAF when screen dims)
        timerRef.current = window.setInterval(tick, 100);
      };

      audio.onloadedmetadata = () => {
        if (Number.isFinite(audio.duration) && audio.duration > 0) {
          measuredDurationRef.current = audio.duration;
        }
      };

      audio.onplaying = () => {
        updateMediaSessionMetadata(passage, index, 'playing');
        setState((prev) => ({
          ...prev,
          activePassageKey: passage.key,
          currentVerseIndex: index,
          phase: 'listening',
          errorMessage: null,
          activeRange: rangeRef.current ? { ...rangeRef.current } : null,
        }));
      };

      audio.onended = () => {
        const capturedD =
          Number.isFinite(audio.duration) && audio.duration > 0
            ? audio.duration
            : measuredDurationRef.current;
        const mode = modeByPassageRef.current[passage.key] ?? 'repeat';
        if (mode === 'repeat') {
          startRepeatPhase(capturedD);
        } else {
          advanceOrComplete();
        }
      };

      audio.onerror = () => {
        setState((prev) => ({
          ...prev,
          activePassageKey: passage.key,
          currentVerseIndex: index,
          phase: 'idle',
          repeatRemainingSec: 0,
          repeatTotalSec: 0,
          repeatProgressPct: 0,
          errorMessage:
            'تعذّر تشغيل الصوت الآن (قد تكون دون اتصال ولم يُحفظ الصوت بعد). يمكنك تجهيز التلاوات من الإعدّادات أو القراءة الصامتة.',
          activeRange: null,
        }));
      };

      audio.src = verse.audioUrl;
      audio.playbackRate = playbackRateRef.current;
      audio.load();
      audio.playbackRate = playbackRateRef.current;
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          setState((prev) => ({
            ...prev,
            activePassageKey: passage.key,
            currentVerseIndex: index,
            phase: 'idle',
            repeatRemainingSec: 0,
            repeatTotalSec: 0,
            repeatProgressPct: 0,
            errorMessage:
              'لم يتمكن المتصفح من تشغيل الصوت تلقائيًا. اضغط تشغيل مرة أخرى أو اقرأ صامتًا.',
            activeRange: null,
          }));
        });
      }
    },
    [cancelRepeatTimer, ensureAudioElement, stopPlayback]
  );

  const startRangeLoop = useCallback(
    (
      passage: QuranPassage,
      startIndex: number,
      endIndex: number,
      totalLoops: number
    ) => {
      ensureAudioElement();
      const maxIdx = Math.max(0, passage.verses.length - 1);
      const safeStart = Math.max(0, Math.min(maxIdx, Math.min(startIndex, endIndex)));
      const safeEnd = Math.max(safeStart, Math.min(maxIdx, Math.max(startIndex, endIndex)));
      rangeRef.current = {
        passageKey: passage.key,
        startIndex: safeStart,
        endIndex: safeEnd,
        currentLoop: 1,
        totalLoops: Math.max(0, Math.floor(totalLoops)),
      };
      playVerseInternal(passage, safeStart);
    },
    [ensureAudioElement, playVerseInternal]
  );

  const startOrTogglePassage = useCallback(
    (passage: QuranPassage, startIndex = 0) => {
      ensureAudioElement();

      if (
        activePassageRef.current?.key === passage.key &&
        phaseRef.current !== 'idle'
      ) {
        if (phaseRef.current === 'listening') {
          audioRef.current?.pause();
          pausedFromPhaseRef.current = 'listening';
          updateMediaSessionMetadata(passage, verseIndexRef.current, 'paused');
          setState((prev) => ({ ...prev, phase: 'paused' }));
          return;
        }
        if (phaseRef.current === 'repeating') {
          cancelRepeatTimer();
          const elapsed = Date.now() - repeatStartMsRef.current;
          pausedRemainingMsRef.current = Math.max(
            0,
            repeatDurationMsRef.current - elapsed
          );
          pausedFromPhaseRef.current = 'repeating';
          updateMediaSessionMetadata(passage, verseIndexRef.current, 'paused');
          setState((prev) => ({ ...prev, phase: 'paused' }));
          return;
        }
        if (phaseRef.current === 'paused') {
          if (pausedFromPhaseRef.current === 'listening' && audioRef.current) {
            audioRef.current.play().catch(() => undefined);
            updateMediaSessionMetadata(passage, verseIndexRef.current, 'playing');
            setState((prev) => ({ ...prev, phase: 'listening' }));
            return;
          }
          if (pausedFromPhaseRef.current === 'repeating') {
            const rem = pausedRemainingMsRef.current;
            const total = repeatDurationMsRef.current || Math.max(rem, 1000);
            repeatStartMsRef.current = Date.now() - (total - rem);
            updateMediaSessionMetadata(passage, verseIndexRef.current, 'playing');

            const tick = () => {
              const elapsed = Date.now() - repeatStartMsRef.current;
              const remainingMs = Math.max(0, total - elapsed);
              const pct = Math.min(100, (elapsed / total) * 100);
              setState((prev) => ({
                ...prev,
                phase: 'repeating',
                repeatRemainingSec: Math.ceil(remainingMs / 1000),
                repeatProgressPct: pct,
              }));
              if (remainingMs <= 0) {
                cancelRepeatTimer();
                const currentPassage = activePassageRef.current;
                if (!currentPassage) return;
                const range = rangeRef.current;
                if (range && range.passageKey === currentPassage.key) {
                  if (verseIndexRef.current < range.endIndex) {
                    playVerseInternal(currentPassage, verseIndexRef.current + 1);
                  } else if (
                    range.totalLoops === 0 ||
                    range.currentLoop < range.totalLoops
                  ) {
                    rangeRef.current = {
                      ...range,
                      currentLoop: range.currentLoop + 1,
                    };
                    playVerseInternal(currentPassage, range.startIndex);
                  } else {
                    stopPlayback();
                  }
                  return;
                }
                const nextIndex = verseIndexRef.current + 1;
                if (nextIndex < currentPassage.verses.length) {
                  playVerseInternal(currentPassage, nextIndex);
                } else {
                  const completedKey = currentPassage.key;
                  stopPlayback();
                  onCompleteRef.current(completedKey);
                }
              }
            };
            tick();
            timerRef.current = window.setInterval(tick, 100);
            return;
          }
        }
      }

      rangeRef.current = null;
      playVerseInternal(passage, startIndex);
    },
    [cancelRepeatTimer, ensureAudioElement, playVerseInternal, stopPlayback]
  );

  const skipRepeatNow = useCallback(() => {
    const currentPassage = activePassageRef.current;
    if (!currentPassage) return;
    cancelRepeatTimer();
    const range = rangeRef.current;
    if (range && range.passageKey === currentPassage.key) {
      if (verseIndexRef.current < range.endIndex) {
        playVerseInternal(currentPassage, verseIndexRef.current + 1);
      } else if (range.totalLoops === 0 || range.currentLoop < range.totalLoops) {
        rangeRef.current = {
          ...range,
          currentLoop: range.currentLoop + 1,
        };
        playVerseInternal(currentPassage, range.startIndex);
      } else {
        stopPlayback();
      }
      return;
    }
    const nextIndex = verseIndexRef.current + 1;
    if (nextIndex < currentPassage.verses.length) {
      playVerseInternal(currentPassage, nextIndex);
    } else {
      const completedKey = currentPassage.key;
      stopPlayback();
      onCompleteRef.current(completedKey);
    }
  }, [cancelRepeatTimer, playVerseInternal, stopPlayback]);

  const replayCurrentVerse = useCallback(() => {
    const currentPassage = activePassageRef.current;
    if (!currentPassage) return;
    playVerseInternal(currentPassage, verseIndexRef.current);
  }, [playVerseInternal]);

  const setPassageMode = useCallback(
    (key: ExtendedPassageKey, mode: PlaybackMode) => {
      modeByPassageRef.current = {
        ...modeByPassageRef.current,
        [key]: mode,
      };
      setModes((prev) => ({ ...prev, [key]: mode }));
    },
    []
  );

  // Wire lock-screen Media Session action handlers
  useEffect(() => {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
    try {
      navigator.mediaSession.setActionHandler('play', () => {
        if (activePassageRef.current && phaseRef.current === 'paused') {
          startOrTogglePassage(activePassageRef.current, verseIndexRef.current);
        }
      });
      navigator.mediaSession.setActionHandler('pause', () => {
        if (
          activePassageRef.current &&
          (phaseRef.current === 'listening' || phaseRef.current === 'repeating')
        ) {
          startOrTogglePassage(activePassageRef.current, verseIndexRef.current);
        }
      });
      navigator.mediaSession.setActionHandler('nexttrack', () => {
        skipRepeatNow();
      });
      navigator.mediaSession.setActionHandler('previoustrack', () => {
        replayCurrentVerse();
      });
      navigator.mediaSession.setActionHandler('stop', () => {
        stopPlayback();
      });
    } catch {
      // Ignore unsupported handlers
    }
  }, [replayCurrentVerse, skipRepeatNow, startOrTogglePassage, stopPlayback]);

  const setPlaybackRate = useCallback((rate: PlaybackSpeedRate) => {
    playbackRateRef.current = rate;
    if (audioRef.current) {
      audioRef.current.playbackRate = rate;
    }
    setState((prev) => ({ ...prev, playbackRate: rate }));
  }, []);

  const clearSleepInterval = useCallback(() => {
    if (sleepIntervalRef.current !== null) {
      window.clearInterval(sleepIntervalRef.current);
      sleepIntervalRef.current = null;
    }
  }, []);

  const setSleepTimer = useCallback(
    (mode: SleepTimerMode) => {
      clearSleepInterval();
      sleepModeRef.current = mode;
      if (mode === 'off') {
        sleepEndAtMsRef.current = null;
        setState((prev) => ({
          ...prev,
          sleepTimerMode: 'off',
          sleepRemainingSec: null,
        }));
        return;
      }
      if (mode === 'end_of_surah') {
        sleepEndAtMsRef.current = null;
        setState((prev) => ({
          ...prev,
          sleepTimerMode: 'end_of_surah',
          sleepRemainingSec: null,
        }));
        return;
      }
      const durationSec = mode * 60;
      sleepEndAtMsRef.current = Date.now() + durationSec * 1000;
      setState((prev) => ({
        ...prev,
        sleepTimerMode: mode,
        sleepRemainingSec: durationSec,
      }));
      sleepIntervalRef.current = window.setInterval(() => {
        if (!sleepEndAtMsRef.current) return;
        const remSec = Math.max(
          0,
          Math.ceil((sleepEndAtMsRef.current - Date.now()) / 1000)
        );
        if (remSec <= 0) {
          clearSleepInterval();
          sleepModeRef.current = 'off';
          sleepEndAtMsRef.current = null;
          stopPlayback();
          setState((prev) => ({
            ...prev,
            sleepTimerMode: 'off',
            sleepRemainingSec: null,
          }));
        } else {
          setState((prev) => ({ ...prev, sleepRemainingSec: remSec }));
        }
      }, 1000);
    },
    [clearSleepInterval, stopPlayback]
  );

  // Reset end_of_surah flag gracefully when playback returns to idle
  useEffect(() => {
    if (state.phase === 'idle' && sleepModeRef.current === 'end_of_surah') {
      sleepModeRef.current = 'off';
      setState((prev) => ({
        ...prev,
        sleepTimerMode: 'off',
        sleepRemainingSec: null,
      }));
    }
  }, [state.phase]);

  useEffect(() => {
    return () => {
      cancelRepeatTimer();
      clearSleepInterval();
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = '';
      }
    };
  }, [cancelRepeatTimer, clearSleepInterval]);

  return {
    state,
    modes,
    setPassageMode,
    setPlaybackRate,
    setSleepTimer,
    startOrTogglePassage,
    playVerseAt: playVerseInternal,
    startRangeLoop,
    clearRangeLoop,
    skipRepeatNow,
    replayCurrentVerse,
    stopPlayback,
  };
}
