import {
  buildFallbackQuranPassages,
  buildQuranAudioUrl,
  isEveryAyahReciter,
  RECITER_OPTIONS,
  remapPassageReciter,
} from '../data/quranFallback';
import type { QuranPassage, QuranPassageKey, QuranVerse, ReciterId } from '../types/wird';
import { normalizeArabicForSearch } from '../utils/islamicToolsLogic';
import { stripLeadingBasmalah } from '../utils/wirdLogic';

const ALQURAN_API_BASE = 'https://api.alquran.cloud/v1';
const CACHE_PREFIX = 'wird_ali_quran_cache_v1_';
const SURAH_CACHE_PREFIX = 'wird_ali_surah_cache_v1_';

interface AyahEditionResponse {
  data?: Array<{
    number: number;
    numberInSurah: number;
    text?: string;
    audio?: string;
    surah?: { number: number };
    edition?: { identifier: string };
  }>;
}

interface SingleAyahEditionResponse {
  data?: {
    number: number;
    numberInSurah: number;
    text?: string;
    surah?: { number: number };
  };
}

interface SurahEditionResponse {
  data?: Array<{
    number: number;
    edition?: { identifier: string };
    ayahs: Array<{
      number: number;
      numberInSurah: number;
      text?: string;
      audio?: string;
    }>;
  }>;
}

interface SingleUthmaniSurahResponse {
  data?: {
    number: number;
    ayahs?: Array<{
      number: number;
      numberInSurah: number;
      text?: string;
    }>;
  };
}

export function getCachedQuranPassages(
  reciter: ReciterId
): Record<QuranPassageKey, QuranPassage> {
  const fallback = buildFallbackQuranPassages(reciter);
  if (typeof window === 'undefined') return fallback;

  try {
    const raw = window.localStorage.getItem(`${CACHE_PREFIX}${reciter}`);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<Record<QuranPassageKey, QuranPassage>>;
    if (
      parsed.ayat_kursi?.verses?.length === 1 &&
      parsed.baqarah_last3?.verses?.length === 3 &&
      parsed.falaq?.verses?.length === 5 &&
      parsed.nas?.verses?.length === 6
    ) {
      return parsed as Record<QuranPassageKey, QuranPassage>;
    }
  } catch {
    // Fall back to verified bundled Uthmani data
  }

  return fallback;
}

function saveCachedQuranPassages(
  reciter: ReciterId,
  passages: Record<QuranPassageKey, QuranPassage>
): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(`${CACHE_PREFIX}${reciter}`, JSON.stringify(passages));
  } catch {
    // Ignore storage quota errors
  }
}

async function fetchSingleAyah(
  ref: string,
  reciter: ReciterId,
  fallbackVerse: QuranVerse
): Promise<QuranVerse> {
  if (isEveryAyahReciter(reciter)) {
    const res = await fetch(`${ALQURAN_API_BASE}/ayah/${ref}/quran-uthmani`);
    if (!res.ok) return fallbackVerse;
    const json = (await res.json()) as SingleAyahEditionResponse;
    const d = json.data;
    if (!d) return fallbackVerse;
    const surahNum = d.surah?.number ?? fallbackVerse.surahNumber;
    const ayahNum = d.numberInSurah ?? fallbackVerse.numberInSurah;
    const globalNum = d.number ?? fallbackVerse.globalNumber;
    return {
      surahNumber: surahNum,
      numberInSurah: ayahNum,
      globalNumber: globalNum,
      text: d.text?.trim() || fallbackVerse.text,
      audioUrl: buildQuranAudioUrl(reciter, globalNum, surahNum, ayahNum),
    };
  }

  const res = await fetch(
    `${ALQURAN_API_BASE}/ayah/${ref}/editions/quran-uthmani,${reciter}`
  );
  if (!res.ok) return fallbackVerse;
  const json = (await res.json()) as AyahEditionResponse;
  if (!Array.isArray(json.data) || json.data.length < 2) return fallbackVerse;

  const textEdition =
    json.data.find((d) => d.edition?.identifier === 'quran-uthmani') ?? json.data[0];
  const audioEdition =
    json.data.find((d) => d.edition?.identifier === reciter) ?? json.data[1];

  const surahNum = textEdition.surah?.number ?? fallbackVerse.surahNumber;
  const ayahNum = textEdition.numberInSurah ?? fallbackVerse.numberInSurah;
  const globalNum = textEdition.number ?? fallbackVerse.globalNumber;

  return {
    surahNumber: surahNum,
    numberInSurah: ayahNum,
    globalNumber: globalNum,
    text: textEdition.text?.trim() || fallbackVerse.text,
    audioUrl:
      audioEdition.audio?.trim() ||
      buildQuranAudioUrl(reciter, globalNum, surahNum, ayahNum),
  };
}

async function fetchSurahPassages(
  surahNumber: 113 | 114,
  reciter: ReciterId,
  fallbackPassage: QuranPassage
): Promise<QuranPassage> {
  if (isEveryAyahReciter(reciter)) {
    const res = await fetch(
      `${ALQURAN_API_BASE}/surah/${surahNumber}/quran-uthmani`
    );
    if (!res.ok) return fallbackPassage;
    const json = (await res.json()) as SingleUthmaniSurahResponse;
    const ayahs = json.data?.ayahs;
    if (!Array.isArray(ayahs) || ayahs.length === 0) return fallbackPassage;
    const verses: QuranVerse[] = ayahs.map((ayah, idx) => {
      const fb = fallbackPassage.verses[idx];
      const rawText = ayah.text?.trim() || fb?.text || '';
      const cleanedText =
        ayah.numberInSurah === 1 ? stripLeadingBasmalah(rawText) : rawText;
      return {
        surahNumber,
        numberInSurah: ayah.numberInSurah,
        globalNumber: ayah.number,
        text: cleanedText,
        audioUrl: buildQuranAudioUrl(
          reciter,
          ayah.number,
          surahNumber,
          ayah.numberInSurah
        ),
      };
    });
    return { ...fallbackPassage, reciter, verses };
  }

  const res = await fetch(
    `${ALQURAN_API_BASE}/surah/${surahNumber}/editions/quran-uthmani,${reciter}`
  );
  if (!res.ok) return fallbackPassage;
  const json = (await res.json()) as SurahEditionResponse;
  if (!Array.isArray(json.data) || json.data.length < 2) return fallbackPassage;

  const textEdition =
    json.data.find((d) => d.edition?.identifier === 'quran-uthmani') ?? json.data[0];
  const audioEdition =
    json.data.find((d) => d.edition?.identifier === reciter) ?? json.data[1];

  if (!textEdition.ayahs?.length) return fallbackPassage;

  const verses: QuranVerse[] = textEdition.ayahs.map((ayah, idx) => {
    const audioAyah = audioEdition.ayahs?.[idx];
    const fb = fallbackPassage.verses[idx];
    const rawText = ayah.text?.trim() || fb?.text || '';
    const cleanedText =
      ayah.numberInSurah === 1 ? stripLeadingBasmalah(rawText) : rawText;

    return {
      surahNumber,
      numberInSurah: ayah.numberInSurah,
      globalNumber: ayah.number,
      text: cleanedText,
      audioUrl:
        audioAyah?.audio?.trim() ||
        buildQuranAudioUrl(reciter, ayah.number, surahNumber, ayah.numberInSurah),
    };
  });

  return {
    ...fallbackPassage,
    reciter,
    verses,
  };
}

export async function fetchAllQuranPassages(
  reciter: ReciterId
): Promise<Record<QuranPassageKey, QuranPassage>> {
  const fallback = buildFallbackQuranPassages(reciter);

  try {
    const [kursiVerse, b284, b285, b286, falaqPassage, nasPassage] =
      await Promise.all([
        fetchSingleAyah('2:255', reciter, fallback.ayat_kursi.verses[0]),
        fetchSingleAyah('2:284', reciter, fallback.baqarah_last3.verses[0]),
        fetchSingleAyah('2:285', reciter, fallback.baqarah_last3.verses[1]),
        fetchSingleAyah('2:286', reciter, fallback.baqarah_last3.verses[2]),
        fetchSurahPassages(113, reciter, fallback.falaq),
        fetchSurahPassages(114, reciter, fallback.nas),
      ]);

    const result: Record<QuranPassageKey, QuranPassage> = {
      ayat_kursi: {
        ...fallback.ayat_kursi,
        reciter,
        verses: [kursiVerse],
      },
      baqarah_last3: {
        ...fallback.baqarah_last3,
        reciter,
        verses: [b284, b285, b286],
      },
      falaq: falaqPassage,
      nas: nasPassage,
    };

    saveCachedQuranPassages(reciter, result);
    return result;
  } catch {
    return getCachedQuranPassages(reciter);
  }
}

export function getCachedBlessedSurah(
  surahKey: 'mulk' | 'kahf',
  reciter: ReciterId
): QuranPassage | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(
      `${SURAH_CACHE_PREFIX}${surahKey}_${reciter}`
    );
    if (raw) {
      const parsed = JSON.parse(raw) as QuranPassage;
      if (parsed && Array.isArray(parsed.verses) && parsed.verses.length > 0) {
        return parsed;
      }
    }
    // Instant offline reciter switch: reuse another reciter's cached text if available
    for (const opt of RECITER_OPTIONS) {
      if (opt.id === reciter) continue;
      const altRaw = window.localStorage.getItem(
        `${SURAH_CACHE_PREFIX}${surahKey}_${opt.id}`
      );
      if (altRaw) {
        const parsed = JSON.parse(altRaw) as QuranPassage;
        if (parsed && Array.isArray(parsed.verses) && parsed.verses.length > 0) {
          return remapPassageReciter(parsed, reciter);
        }
      }
    }
  } catch {
    // Ignore parse error
  }
  return null;
}

/**
 * Fetches and caches full Uthmani text + verse-by-verse audio segments for
 * Surah Al-Mulk (67) or Surah Al-Kahf (18) from api.alquran.cloud / EveryAyah.
 */
export async function fetchBlessedSurah(
  surahKey: 'mulk' | 'kahf',
  reciter: ReciterId
): Promise<QuranPassage> {
  const cached = getCachedBlessedSurah(surahKey, reciter);
  const surahNumber = surahKey === 'mulk' ? 67 : 18;
  const meta =
    surahKey === 'mulk'
      ? {
          title: 'سورة الملك',
          subtitle: 'سورة الملك · ٣٠ آية · المنجية قبل النوم',
          doneField: 'mulk_done' as const,
        }
      : {
          title: 'سورة الكهف',
          subtitle: 'سورة الكهف · ١١٠ آيات · نور ما بين الجمعتين',
          doneField: 'kahf_done' as const,
        };

  try {
    let verses: QuranVerse[] = [];
    if (isEveryAyahReciter(reciter)) {
      const res = await fetch(
        `${ALQURAN_API_BASE}/surah/${surahNumber}/quran-uthmani`
      );
      if (!res.ok) {
        if (cached) return cached;
        throw new Error('HTTP error');
      }
      const json = (await res.json()) as SingleUthmaniSurahResponse;
      const ayahs = json.data?.ayahs;
      if (!Array.isArray(ayahs) || ayahs.length === 0) {
        if (cached) return cached;
        throw new Error('Invalid payload');
      }
      verses = ayahs.map((ayah) => {
        const rawText = ayah.text?.trim() || '';
        const cleanedText =
          ayah.numberInSurah === 1 ? stripLeadingBasmalah(rawText) : rawText;
        return {
          surahNumber,
          numberInSurah: ayah.numberInSurah,
          globalNumber: ayah.number,
          text: cleanedText,
          audioUrl: buildQuranAudioUrl(
            reciter,
            ayah.number,
            surahNumber,
            ayah.numberInSurah
          ),
        };
      });
    } else {
      const res = await fetch(
        `${ALQURAN_API_BASE}/surah/${surahNumber}/editions/quran-uthmani,${reciter}`
      );
      if (!res.ok) {
        if (cached) return cached;
        throw new Error('HTTP error');
      }
      const json = (await res.json()) as SurahEditionResponse;
      if (!Array.isArray(json.data) || json.data.length < 2) {
        if (cached) return cached;
        throw new Error('Invalid payload');
      }

      const textEdition =
        json.data.find((d) => d.edition?.identifier === 'quran-uthmani') ?? json.data[0];
      const audioEdition =
        json.data.find((d) => d.edition?.identifier === reciter) ?? json.data[1];

      verses = textEdition.ayahs.map((ayah, idx) => {
        const audioAyah = audioEdition.ayahs?.[idx];
        const rawText = ayah.text?.trim() || '';
        const cleanedText =
          ayah.numberInSurah === 1 ? stripLeadingBasmalah(rawText) : rawText;

        return {
          surahNumber,
          numberInSurah: ayah.numberInSurah,
          globalNumber: ayah.number,
          text: cleanedText,
          audioUrl:
            audioAyah?.audio?.trim() ||
            buildQuranAudioUrl(reciter, ayah.number, surahNumber, ayah.numberInSurah),
        };
      });
    }

    const passage: QuranPassage = {
      key: surahKey,
      title: meta.title,
      subtitle: meta.subtitle,
      showBasmalah: true,
      doneField: meta.doneField,
      reciter,
      verses,
    };

    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(
          `${SURAH_CACHE_PREFIX}${surahKey}_${reciter}`,
          JSON.stringify(passage)
        );
      } catch {
        // Ignore storage quota errors
      }
    }

    return passage;
  } catch {
    if (cached) return cached;
    throw new Error('تعذّر تحميل السورة الآن. تأكد من الاتصال بالإنترنت للتحميل لأول مرة ثم ستعمل دون اتصال.');
  }
}

const ANY_SURAH_CACHE_PREFIX = 'wird_ali_any_surah_v1_';

export function getCachedAnySurah(
  surahNumber: number,
  reciter: ReciterId
): QuranPassage | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(
      `${ANY_SURAH_CACHE_PREFIX}${surahNumber}_${reciter}`
    );
    if (raw) {
      const parsed = JSON.parse(raw) as QuranPassage;
      if (parsed && Array.isArray(parsed.verses) && parsed.verses.length > 0) {
        return parsed;
      }
    }
    // Instant offline reciter switch: reuse another cached reciter's Uthmani text
    for (const opt of RECITER_OPTIONS) {
      if (opt.id === reciter) continue;
      const altRaw = window.localStorage.getItem(
        `${ANY_SURAH_CACHE_PREFIX}${surahNumber}_${opt.id}`
      );
      if (altRaw) {
        const parsed = JSON.parse(altRaw) as QuranPassage;
        if (parsed && Array.isArray(parsed.verses) && parsed.verses.length > 0) {
          return remapPassageReciter(parsed, reciter);
        }
      }
    }
  } catch {
    // Ignore corrupted cache
  }
  return null;
}

/**
 * Fetches and caches any of the 114 Surahs of the Holy Quran (Uthmani text + audio)
 * so Ali can read and listen to the complete Mushaf with offline persistence.
 */
export async function fetchAnySurah(
  surahNumber: number,
  surahNameAr: string,
  ayahCount: number,
  revelationType: 'مكية' | 'مدنية',
  reciter: ReciterId
): Promise<QuranPassage> {
  const cached = getCachedAnySurah(surahNumber, reciter);
  const key =
    surahNumber === 67
      ? 'mulk'
      : surahNumber === 18
        ? 'kahf'
        : (`surah_${surahNumber}` as const);

  try {
    let verses: QuranVerse[] = [];
    if (isEveryAyahReciter(reciter)) {
      const res = await fetch(
        `${ALQURAN_API_BASE}/surah/${surahNumber}/quran-uthmani`
      );
      if (!res.ok) {
        if (cached) return cached;
        throw new Error('HTTP error');
      }
      const json = (await res.json()) as SingleUthmaniSurahResponse;
      const ayahs = json.data?.ayahs;
      if (!Array.isArray(ayahs) || ayahs.length === 0) {
        if (cached) return cached;
        throw new Error('Invalid payload');
      }
      verses = ayahs.map((ayah) => {
        const rawText = ayah.text?.trim() || '';
        const cleanedText =
          surahNumber !== 1 && ayah.numberInSurah === 1
            ? stripLeadingBasmalah(rawText)
            : rawText;
        return {
          surahNumber,
          numberInSurah: ayah.numberInSurah,
          globalNumber: ayah.number,
          text: cleanedText,
          audioUrl: buildQuranAudioUrl(
            reciter,
            ayah.number,
            surahNumber,
            ayah.numberInSurah
          ),
        };
      });
    } else {
      const res = await fetch(
        `${ALQURAN_API_BASE}/surah/${surahNumber}/editions/quran-uthmani,${reciter}`
      );
      if (!res.ok) {
        if (cached) return cached;
        throw new Error('HTTP error');
      }
      const json = (await res.json()) as SurahEditionResponse;
      if (!Array.isArray(json.data) || json.data.length < 2) {
        if (cached) return cached;
        throw new Error('Invalid payload');
      }

      const textEdition =
        json.data.find((d) => d.edition?.identifier === 'quran-uthmani') ?? json.data[0];
      const audioEdition =
        json.data.find((d) => d.edition?.identifier === reciter) ?? json.data[1];

      verses = textEdition.ayahs.map((ayah, idx) => {
        const audioAyah = audioEdition.ayahs?.[idx];
        const rawText = ayah.text?.trim() || '';
        const cleanedText =
          surahNumber !== 1 && ayah.numberInSurah === 1
            ? stripLeadingBasmalah(rawText)
            : rawText;

        return {
          surahNumber,
          numberInSurah: ayah.numberInSurah,
          globalNumber: ayah.number,
          text: cleanedText,
          audioUrl:
            audioAyah?.audio?.trim() ||
            buildQuranAudioUrl(reciter, ayah.number, surahNumber, ayah.numberInSurah),
        };
      });
    }

    const passage: QuranPassage = {
      key,
      title: `سورة ${surahNameAr}`,
      subtitle: `${revelationType} · ${ayahCount} آية`,
      showBasmalah: surahNumber !== 1 && surahNumber !== 9,
      doneField:
        surahNumber === 67
          ? 'mulk_done'
          : surahNumber === 18
            ? 'kahf_done'
            : undefined,
      reciter,
      verses,
    };

    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(
          `${ANY_SURAH_CACHE_PREFIX}${surahNumber}_${reciter}`,
          JSON.stringify(passage)
        );
      } catch {
        // Ignore storage quota overflow
      }
    }

    return passage;
  } catch {
    if (cached) return cached;
    throw new Error(
      'تعذّر تحميل السورة الآن. يلزم الاتصال بالإنترنت في المرة الأولى ثم تُحفظ تلقائياً على جهازك.'
    );
  }
}

export interface QuranSearchHit {
  surahNumber: number;
  surahName: string;
  ayahNumber: number;
  text: string;
  source: 'offline' | 'online';
}

interface AlQuranSearchResponse {
  data?: {
    matches?: Array<{
      numberInSurah: number;
      text?: string;
      surah?: {
        number: number;
        name?: string;
      };
    }>;
  };
}

/**
 * Hybrid Quran keyword search: searches locally cached Surahs immediately (100% offline),
 * then augments with full-Quran search via Al-Quran Cloud (`quran-simple-clean`) when online.
 */
export async function searchQuranAcrossSurahs(
  rawQuery: string
): Promise<{ hits: QuranSearchHit[]; searchedOnline: boolean }> {
  const normalized = normalizeArabicForSearch(rawQuery);
  if (normalized.length < 2) {
    return { hits: [], searchedOnline: false };
  }

  const seen = new Set<string>();
  const hits: QuranSearchHit[] = [];

  // 1. Offline search across all locally cached Surahs
  if (typeof window !== 'undefined') {
    try {
      for (let i = 0; i < window.localStorage.length; i += 1) {
        const key = window.localStorage.key(i);
        if (!key || !key.startsWith(ANY_SURAH_CACHE_PREFIX)) continue;
        const raw = window.localStorage.getItem(key);
        if (!raw) continue;
        const passage = JSON.parse(raw) as QuranPassage;
        if (!passage || !Array.isArray(passage.verses)) continue;
        const cleanTitle = passage.title.replace(/^سورة\s+/, '');
        for (const v of passage.verses) {
          const hitId = `${v.surahNumber}:${v.numberInSurah}`;
          if (seen.has(hitId)) continue;
          if (normalizeArabicForSearch(v.text).includes(normalized)) {
            seen.add(hitId);
            hits.push({
              surahNumber: v.surahNumber,
              surahName: cleanTitle,
              ayahNumber: v.numberInSurah,
              text: v.text,
              source: 'offline',
            });
            if (hits.length >= 40) break;
          }
        }
        if (hits.length >= 40) break;
      }
    } catch {
      // Ignore malformed local cache entries
    }
  }

  // 2. Full-Quran online keyword search when connected
  let searchedOnline = false;
  if (typeof navigator === 'undefined' || navigator.onLine !== false) {
    try {
      const res = await fetch(
        `${ALQURAN_API_BASE}/search/${encodeURIComponent(normalized)}/all/quran-simple-clean`
      );
      if (res.ok) {
        searchedOnline = true;
        const json = (await res.json()) as AlQuranSearchResponse;
        const matches = json.data?.matches ?? [];
        for (const m of matches) {
          const sNum = m.surah?.number;
          const aNum = m.numberInSurah;
          if (!sNum || !aNum || !m.text) continue;
          const hitId = `${sNum}:${aNum}`;
          if (seen.has(hitId)) continue;
          seen.add(hitId);
          hits.push({
            surahNumber: sNum,
            surahName: (m.surah?.name ?? '').replace(/^سُورَةُ\s+|^سورة\s+/, ''),
            ayahNumber: aNum,
            text: m.text.trim(),
            source: 'online',
          });
          if (hits.length >= 40) break;
        }
      }
    } catch {
      // Keep offline hits gracefully
    }
  }

  return { hits, searchedOnline };
}

const OFFLINE_AUDIO_CACHE_NAME = 'wird-ali-quran-audio-v1';

export interface OfflinePackProgress {
  completed: number;
  total: number;
  cachedCount: number;
}

/**
 * Downloads and caches all core protection passages (Kursi, Baqarah last 3, Falaq, Nas),
 * Ruqyah verses, and Surah Al-Mulk (text + MP3 audio) into localStorage and Cache Storage
 * so daily Quran recitations work reliably offline.
 */
export async function downloadOfflineQuranPack(
  reciter: ReciterId,
  extraAudioUrls: string[],
  onProgress?: (progress: OfflinePackProgress) => void
): Promise<OfflinePackProgress> {
  const [corePassages, mulkPassage] = await Promise.all([
    fetchAllQuranPassages(reciter),
    fetchBlessedSurah('mulk', reciter).catch(() => null),
  ]);

  const urlSet = new Set<string>();
  for (const passage of Object.values(corePassages)) {
    for (const v of passage.verses) {
      if (v.audioUrl) urlSet.add(v.audioUrl);
    }
  }
  if (mulkPassage) {
    for (const v of mulkPassage.verses) {
      if (v.audioUrl) urlSet.add(v.audioUrl);
    }
  }
  for (const u of extraAudioUrls) {
    if (u) urlSet.add(u);
  }

  const urls = Array.from(urlSet);
  const total = urls.length;
  let completed = 0;
  let cachedCount = 0;

  const canUseCaches = typeof window !== 'undefined' && 'caches' in window;
  const cache = canUseCaches
    ? await window.caches.open(OFFLINE_AUDIO_CACHE_NAME).catch(() => null)
    : null;

  onProgress?.({ completed, total, cachedCount });

  // Fetch in small parallel batches of 4 so we don't overwhelm mobile bandwidth
  const batchSize = 4;
  for (let i = 0; i < urls.length; i += batchSize) {
    const batch = urls.slice(i, i + batchSize);
    await Promise.all(
      batch.map(async (url) => {
        try {
          if (cache) {
            const existing = await cache.match(url);
            if (existing) {
              cachedCount += 1;
              return;
            }
          }
          const res = await fetch(url, { mode: 'cors' }).catch(() =>
            fetch(url, { mode: 'no-cors' })
          );
          if (cache && res && (res.ok || res.type === 'opaque')) {
            await cache.put(url, res.clone());
            cachedCount += 1;
          }
        } catch {
          // Skip failed individual segments silently
        } finally {
          completed += 1;
        }
      })
    );
    onProgress?.({ completed, total, cachedCount });
  }

  return { completed, total, cachedCount };
}

export async function getOfflineCachedAudioCount(): Promise<number> {
  if (typeof window === 'undefined' || !('caches' in window)) return 0;
  try {
    const cache = await window.caches.open(OFFLINE_AUDIO_CACHE_NAME);
    const keys = await cache.keys();
    return keys.length;
  } catch {
    return 0;
  }
}

/**
 * Checks how many verse audio files of a Surah passage are already cached offline.
 */
export async function getSurahOfflineAudioStatus(
  passage: QuranPassage
): Promise<{ cached: number; total: number; isComplete: boolean }> {
  const urls = passage.verses.map((v) => v.audioUrl).filter(Boolean);
  const total = urls.length;
  if (typeof window === 'undefined' || !('caches' in window) || total === 0) {
    return { cached: 0, total, isComplete: false };
  }
  try {
    const cache = await window.caches.open(OFFLINE_AUDIO_CACHE_NAME);
    let cached = 0;
    for (const url of urls) {
      const hit = await cache.match(url);
      if (hit) cached += 1;
    }
    return { cached, total, isComplete: cached === total };
  } catch {
    return { cached: 0, total, isComplete: false };
  }
}

/**
 * Downloads all verse audio files for a single Surah (and its Tafsir) into Cache Storage
 * so Ali can listen to any Surah completely offline inside the Mushaf.
 */
export async function downloadSurahAudioOffline(
  passage: QuranPassage,
  onProgress?: (progress: OfflinePackProgress) => void
): Promise<OfflinePackProgress> {
  const urls = Array.from(
    new Set(passage.verses.map((v) => v.audioUrl).filter(Boolean))
  );
  const total = urls.length;
  let completed = 0;
  let cachedCount = 0;

  const canUseCaches = typeof window !== 'undefined' && 'caches' in window;
  const cache = canUseCaches
    ? await window.caches.open(OFFLINE_AUDIO_CACHE_NAME).catch(() => null)
    : null;

  onProgress?.({ completed, total, cachedCount });

  const batchSize = 4;
  for (let i = 0; i < urls.length; i += batchSize) {
    const batch = urls.slice(i, i + batchSize);
    await Promise.all(
      batch.map(async (url) => {
        try {
          if (cache) {
            const existing = await cache.match(url);
            if (existing) {
              cachedCount += 1;
              return;
            }
          }
          const res = await fetch(url, { mode: 'cors' }).catch(() =>
            fetch(url, { mode: 'no-cors' })
          );
          if (cache && res && (res.ok || res.type === 'opaque')) {
            await cache.put(url, res.clone());
            cachedCount += 1;
          }
        } catch {
          // Skip individual segment errors gracefully
        } finally {
          completed += 1;
        }
      })
    );
    onProgress?.({ completed, total, cachedCount });
  }

  return { completed, total, cachedCount };
}

const TAFSIR_CACHE_PREFIX = 'wird_ali_tafsir_muyassar_v1_';

/**
 * Bundled authentic Al-Tafsir Al-Muyassar fallback for Al-Fatihah, Ayat al-Kursi,
 * last 3 verses of Al-Baqarah, Al-Ikhlas, Al-Falaq, and An-Nas so core verses
 * always have instant offline Tafsir even before the first network fetch.
 */
const BUNDLED_TAFSIR_BY_SURAH: Record<number, Record<number, string>> = {
  1: {
    1: 'أبتدئ قراءة القرآن باسم الله مستعيناً به، اللهِ المعبودِ بحق، الرحمنِ ذي الرحمة العامة، الرحيمِ بالمؤمنين.',
    2: 'الثناء الكامل لله بصفاته التي كلها أوصاف كمال، وبنعمه الظاهرة والباطنة، وهو رب كل شيء ومالكه ومدبره.',
    3: 'الرحمن الذي وسعت رحمته جميع الخلق، الرحيم بالمؤمنين يوم القيامة.',
    4: 'هو سبحانه وحده مالك يوم الجزاء والحساب، لا يملك أحد معه شيئاً في ذلك اليوم.',
    5: 'إياك وحدك نعبد بالذل والخضوع، وإياك وحدك نستعين في أمور ديننا ودنيانا كلها.',
    6: 'دلّنا وأرشدنا ووفّقنا إلى الطريق المستقيم الواضح الموصل إلى رضوانك وجنتك، وهو الإسلام.',
    7: 'طريق الذين أنعمت عليهم من النبيين والصديقين والشهداء والصالحين، غير طريق من غضبت عليهم لعلمهم بالحق وتركهم له، ولا طريق التائهين عن الحق بجهل.',
  },
  2: {
    255: 'الله وحده المستحق للعبادة، الحيُّ حياةً كاملة دائمة، القيُّوم القائم على تدبير كل شيء، لا يعتريه نعاس ولا نوم، له ملك السماوات والأرض، لا يشفع أحد عنده إلا بإذنه، يعلم ماضي الخلق وحاضرهم ومستقبلهم، ولا يدرك الخلق من علمه إلا ما أطلعهم عليه، وسع كرسيه السماوات والأرض، ولا يثقله حفظهما، وهو العلي فوق خلقه، العظيم في ذاته وصفاته.',
    284: 'لله وحده ملك السماوات والأرض وما فيهما، وهو مطّلع على ما تُظهرونه وما تُخفونه في نفوسكم، ويحاسبكم عليه، فيغفر لمن يشاء بفضله ويعذّب من يشاء بعدله، وهو على كل شيء قدير.',
    285: 'صدّق الرسول والمؤمنون بما أُنزل من الله، فآمنوا بالله وملائكته وكتبه ورسله دون تفريق بين أحد منهم، وقالوا: سمعنا أمرك يا ربنا وأطعنا، نرجو مغفرتك وإليك وحدك المرجع والمصير.',
    286: 'لا يكلّف الله نفساً من العباد إلا ما تطيقه، لها ثواب ما عملت من خير، وعليها عقاب ما اكتسبت من شر. ودعا المؤمنون: ربنا لا تعاقبنا إن نسينا أو أخطأنا، ولا تحمّلنا من التكاليف الشاقة ما حمّلتَ من قبلنا، واعفُ عنا واغفر لنا وارحمنا، أنت مولانا وناصرنا فانصرنا على القوم الكافرين.',
  },
  112: {
    1: 'قل أيها الرسول: هو الله المتفرد بالألوهية والربوبية والأسماء والصفات، لا شريك له.',
    2: 'الله المقصود في جميع الحوائج، الكامل في غناه وسؤدده، الذي يفتقر إليه كل الخلق ولا يحتاج لأحد.',
    3: 'لم يتخذ ولداً، ولم يولد من والد، لكمال غناه وتنزّهه عن النقص والمشابهة.',
    4: 'ولم يكن له مثيل ولا نظير ولا مكافئ في ذاته ولا صفاته ولا أفعاله سبحانه.',
  },
  113: {
    1: 'قل أيها الرسول: أعتصم وألجأ إلى الله رب الصبح الذي يفلق ظلمة الليل بنوره.',
    2: 'من شر كل مخلوق فيه شر وأذى من إنس وجن ودواب وغيرها.',
    3: 'ومن شر الليل إذا اشتدت ظلمته وما ينتشر فيه من الشرور والمؤذيات.',
    4: 'ومن شر الساحرات اللاتي ينفثن في عقد الخيوط لإيذاء الناس بالسحر.',
    5: 'ومن شر كل حاسد يتمنى زوال النعمة عن غيره إذا أظهر حسده وعمل بمقتضاه.',
  },
  114: {
    1: 'قل أيها الرسول: أعتصم وأتحصن بالله رب الناس ومربيهم والمدبّر لشؤونهم.',
    2: 'ملك الناس المتصرف فيهم كيف يشاء، لا ملك حقيقي إلا له.',
    3: 'معبود الناس بحق، الذي لا يستحق العبادة سواه.',
    4: 'من شر الشيطان الذي يوسوس في الصدور عند الغفلة، ويخنس ويتراجع عند ذكر الله.',
    5: 'الذي يُلقي الشكوك والشرور في قلوب الناس ليصدّهم عن الخير.',
    6: 'وهؤلاء الموسوسون يكونون من شياطين الجن ومن شياطين الإنس، فاللهم احفظنا منهم جميعاً.',
  },
};

export function getBundledVerseTafsir(
  surahNumber: number,
  ayahNumber: number
): string | null {
  return BUNDLED_TAFSIR_BY_SURAH[surahNumber]?.[ayahNumber] ?? null;
}

export function getCachedSurahTafsir(
  surahNumber: number,
  edition: 'muyassar' | 'jalalayn' = 'muyassar'
): Record<number, string> | null {
  const bundled =
    edition === 'muyassar' ? BUNDLED_TAFSIR_BY_SURAH[surahNumber] : undefined;
  const keyPrefix =
    edition === 'jalalayn'
      ? 'wird_ali_tafsir_jalalayn_v1_'
      : TAFSIR_CACHE_PREFIX;

  if (typeof window === 'undefined') {
    return bundled ? { ...bundled } : null;
  }

  try {
    const raw = window.localStorage.getItem(`${keyPrefix}${surahNumber}`);
    if (raw) {
      const parsed = JSON.parse(raw) as Record<string, string>;
      if (parsed && typeof parsed === 'object') {
        const numericMap: Record<number, string> = {};
        for (const [k, v] of Object.entries(parsed)) {
          const num = Number(k);
          if (Number.isFinite(num) && typeof v === 'string' && v.trim()) {
            numericMap[num] = v.trim();
          }
        }
        if (Object.keys(numericMap).length > 0) {
          return bundled ? { ...bundled, ...numericMap } : numericMap;
        }
      }
    }
  } catch {
    // Ignore corrupted Tafsir cache
  }

  return bundled ? { ...bundled } : null;
}

interface SingleEditionSurahResponse {
  data?: {
    ayahs?: Array<{
      numberInSurah: number;
      text?: string;
    }>;
  };
}

/**
 * Fetches Al-Tafsir Al-Muyassar (`ar.muyassar`) or Tafsir Al-Jalalayn (`ar.jalalayn`)
 * for an entire Surah from api.alquran.cloud and caches it permanently in localStorage.
 */
export async function fetchSurahTafsir(
  surahNumber: number,
  edition: 'muyassar' | 'jalalayn' = 'muyassar'
): Promise<Record<number, string>> {
  const cached = getCachedSurahTafsir(surahNumber, edition);
  const apiEdition = edition === 'jalalayn' ? 'ar.jalalayn' : 'ar.muyassar';
  const keyPrefix =
    edition === 'jalalayn'
      ? 'wird_ali_tafsir_jalalayn_v1_'
      : TAFSIR_CACHE_PREFIX;

  try {
    const res = await fetch(`${ALQURAN_API_BASE}/surah/${surahNumber}/${apiEdition}`);
    if (!res.ok) {
      if (cached) return cached;
      throw new Error('HTTP error');
    }
    const json = (await res.json()) as SingleEditionSurahResponse;
    const ayahs = json.data?.ayahs;
    if (!Array.isArray(ayahs) || ayahs.length === 0) {
      if (cached) return cached;
      throw new Error('Invalid Tafsir payload');
    }

    const map: Record<number, string> = {};
    for (const a of ayahs) {
      if (a.numberInSurah && a.text?.trim()) {
        map[a.numberInSurah] = a.text.trim();
      }
    }

    if (typeof window !== 'undefined' && Object.keys(map).length > 0) {
      try {
        window.localStorage.setItem(
          `${keyPrefix}${surahNumber}`,
          JSON.stringify(map)
        );
      } catch {
        // Ignore storage quota overflow
      }
    }

    return map;
  } catch {
    if (cached) return cached;
    throw new Error(
      'تعذّر تحميل التفسير الآن. يلزم الاتصال بالإنترنت عند الفتح لأول مرة ثم يُحفظ تلقائياً على جهازك.'
    );
  }
}



