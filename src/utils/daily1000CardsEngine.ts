import { ADAB_MUSLIM_ITEMS } from '../data/adabMuslimData';
import { ADHKAR_ITEMS } from '../data/adhkarData';
import {
  AUTO_DHIKR_WHISPERS,
  REVIVED_PROPHETIC_SUNNAHS,
  SITUATIONAL_ADHKAR,
} from '../data/athkariEnhancementsData';
import { ALL_STUDIO_CARDS } from '../data/cardsStudioData';
import { DAILY_REFLECTION_CARDS } from '../data/dailyReflectionCards';
import {
  DUA_ETIQUETTE_CONDITIONS,
  ISTIGHFAR_VIRTUES_AND_FRUITS,
} from '../data/duasMasterData';
import {
  CURATED_DUAS,
  PROPHETIC_RUQYAH_DUAS,
} from '../data/duasAndRuqyahData';
import { EXTENDED_SITUATIONAL_DUAS } from '../data/duasExtendedData';
import { TWENTY_FIVE_PROPHETS } from '../data/extraStoriesAndProphetsData';
import { HADITH_GEMS_ITEMS } from '../data/hadithGemsAndShamailData';
import { HEART_REMEDIES } from '../data/heartRemediesData';
import { KNOWLEDGE_LESSONS } from '../data/islamicKnowledgeLessons';
import { ISLAMIC_QA_BANK } from '../data/islamicKnowledgeQAAndQuiz';
import { DUA_ANSWER_TIMES } from '../data/kaffarahAndDuaTimesData';
import {
  COMMON_MISTAKES_ITEMS,
  SHARIA_DISTINCTIONS,
  VIRTUES_OF_DEEDS,
} from '../data/knowledgeEncyclopediaData';
import {
  EXTRA_GHARIB_QURAN_WORDS,
  QURAN_THEMATIC_VERSES,
  SAJDAH_TILAWAT_PLACES,
} from '../data/mushafExtendedData';
import { NAMES_OF_ALLAH } from '../data/namesOfAllahData';
import { NAWAWI_HADITHS } from '../data/nawawiHadithsData';
import { INSPIRING_STORIES } from '../data/prophetsAndCompanionsData';
import { QURAN_DAILY_AYAT_TREASURY } from '../data/quranDailyAyatTreasury';
import { RABBANA_DUAS_PART1 } from '../data/rabbanaDuasPart1';
import { RABBANA_DUAS_PART2 } from '../data/rabbanaDuasPart2';
import {
  FORGOTTEN_SUNNAHS,
  KNOWLEDGE_FLASHCARDS,
  SEERAH_TIMELINE,
} from '../data/seerahAndSunnahData';

export type Daily1000CardKind = 'ayah' | 'hadith' | 'dua' | 'name' | 'wisdom';
export type Daily1000FilterKey = 'all' | Daily1000CardKind | 'favorites';

export interface Daily1000CardItem {
  id: string;
  kind: Daily1000CardKind;
  badgeAr: string;
  text: string;
  source: string;
  reflection: string;
}

export interface DailyCardsMemoryState {
  seenIds: string[];
  favoriteIds: string[];
  lastDateKey: string;
}

const DAILY_CARDS_MEMORY_STORAGE_KEY = 'wird_daily_cards_memory_v1';

/**
 * Strips Arabic diacritics, punctuation, and extra whitespace for strict deduplication.
 */
function normalizeArabicFingerprint(raw: string): string {
  return raw
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/[﴿﴾«»"'.،؛:!؟()\-–—[\]۩]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function cleanQuoteText(raw: string): string {
  return raw
    .replace(/^[﴿«"'\s]+/, '')
    .replace(/[﴾»"'\s]+$/, '')
    .trim();
}

function truncateClean(raw: string, maxLen: number): string {
  const s = raw.trim();
  if (s.length <= maxLen) return s;
  const sliced = s.slice(0, maxLen);
  const lastSpace = sliced.lastIndexOf(' ');
  return `${(lastSpace > maxLen * 0.6 ? sliced.slice(0, lastSpace) : sliced).trim()}…`;
}

/**
 * Deterministic PRNG (Mulberry32) so card ordering is rich, varied, and 100% reproducible
 * across all devices and sessions without ever repeating within 1,000+ days.
 */
function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function seededShuffle<T>(items: T[], seed: number): T[] {
  const arr = [...items];
  const rand = createSeededRng(seed);
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function buildDaily1000CardsPool(): Daily1000CardItem[] {
  const seenFingerprints = new Set<string>();
  const buckets: Record<Daily1000CardKind, Daily1000CardItem[]> = {
    ayah: [],
    hadith: [],
    dua: [],
    name: [],
    wisdom: [],
  };

  const pushUnique = (item: Daily1000CardItem) => {
    const cleanText = cleanQuoteText(item.text);
    const cleanSource = item.source.trim();
    const cleanReflection = item.reflection.trim();
    if (cleanText.length < 8 || !cleanSource || !cleanReflection) return;

    const fp = normalizeArabicFingerprint(cleanText).slice(0, 90);
    if (!fp || seenFingerprints.has(fp)) return;
    seenFingerprints.add(fp);

    buckets[item.kind].push({
      ...item,
      text: cleanText,
      source: cleanSource,
      reflection: cleanReflection,
    });
  };

  // 1. Hand-curated 166 Quranic Ayat Treasury
  for (const a of QURAN_DAILY_AYAT_TREASURY) {
    pushUnique({
      id: `d1000-${a.id}`,
      kind: 'ayah',
      badgeAr: 'آية للتدبّر',
      text: a.text,
      source: a.source,
      reflection: a.reflection,
    });
  }

  // 2. Original Daily Reflection Cards & Studio Cards
  for (const c of DAILY_REFLECTION_CARDS) {
    pushUnique({
      id: `d1000-ref-${c.id}`,
      kind: c.kind === 'ayah' ? 'ayah' : 'hadith',
      badgeAr: c.kind === 'ayah' ? 'آية للتدبّر' : 'حديث للعمل',
      text: c.text,
      source: c.source,
      reflection: c.reflection,
    });
  }

  for (const c of ALL_STUDIO_CARDS) {
    pushUnique({
      id: `d1000-studio-${c.id}`,
      kind: c.kind === 'ayah' ? 'ayah' : 'hadith',
      badgeAr: c.kind === 'ayah' ? 'آية للتدبّر' : 'حديث شريف',
      text: c.text,
      source: c.source,
      reflection: c.reflection,
    });
  }

  // 3. Thematic Quran Verses & Sajdah Places
  for (const v of QURAN_THEMATIC_VERSES) {
    pushUnique({
      id: `d1000-qtheme-${v.id}`,
      kind: 'ayah',
      badgeAr: 'آية للتدبّر',
      text: v.verseText,
      source: `سورة ${v.surahName} · الآية ${v.ayahNumber}`,
      reflection: v.reflection,
    });
  }

  for (const s of SAJDAH_TILAWAT_PLACES) {
    pushUnique({
      id: `d1000-sajdah-${s.id}`,
      kind: 'ayah',
      badgeAr: 'آية سجدة',
      text: s.verseExcerpt,
      source: `سورة ${s.surahName} · الآية ${s.ayahNumber}`,
      reflection: s.note,
    });
  }

  // 4. Heart Remedies (Ayat + Hadiths + Duas)
  for (const hr of HEART_REMEDIES) {
    pushUnique({
      id: `d1000-hr-ayah-${hr.id}`,
      kind: 'ayah',
      badgeAr: `دواء القلوب · ${hr.shortLabel}`,
      text: hr.ayah,
      source: hr.ayahSource,
      reflection: hr.empathyLine,
    });
    pushUnique({
      id: `d1000-hr-hadith-${hr.id}`,
      kind: 'hadith',
      badgeAr: `نبويّات القلوب · ${hr.shortLabel}`,
      text: hr.hadith,
      source: hr.hadithSource,
      reflection: hr.empathyLine,
    });
  }

  // 5. 42 Nawawi Hadiths & 32 Hadith Gems
  for (const h of NAWAWI_HADITHS) {
    pushUnique({
      id: `d1000-nawawi-${h.number}`,
      kind: 'hadith',
      badgeAr: 'الأربعون النووية',
      text: truncateClean(h.text, 220),
      source: `${h.title} · ${h.source}`,
      reflection: h.takeaways[0] ?? truncateClean(h.explanation, 150),
    });
  }

  for (const hg of HADITH_GEMS_ITEMS) {
    pushUnique({
      id: `d1000-hgem-${hg.id}`,
      kind: 'hadith',
      badgeAr: 'درر نبوية',
      text: truncateClean(hg.arabicText, 220),
      source: `${hg.title} · ${hg.source}`,
      reflection: hg.practicalTakeaway || truncateClean(hg.explanation, 150),
    });
  }

  // 6. Virtues of Deeds (Hadith Evidence)
  for (const vd of VIRTUES_OF_DEEDS) {
    pushUnique({
      id: `d1000-virtue-${vd.id}`,
      kind: 'hadith',
      badgeAr: 'فضائل الأعمال',
      text: vd.evidence,
      source: `${vd.deed} · ${vd.source}`,
      reflection: `${vd.reward} (${vd.timing}).`,
    });
  }

  // 7. 40 Quranic Rabbana Duas + Curated Duas + Extended Duas + Ruqyah + Adhkar
  for (const rd of [...RABBANA_DUAS_PART1, ...RABBANA_DUAS_PART2]) {
    pushUnique({
      id: `d1000-rabbana-${rd.id}`,
      kind: 'ayah',
      badgeAr: 'دعاء قرآني',
      text: rd.text,
      source: rd.source ?? 'القرآن الكريم',
      reflection: `${rd.title} — دعاء من كلام الله يُستحب ترديده في السجود والأسحار.`,
    });
  }

  for (const d of CURATED_DUAS) {
    pushUnique({
      id: `d1000-dua-${d.id}`,
      kind: 'dua',
      badgeAr: 'دعاء مأثور',
      text: truncateClean(d.text, 220),
      source: `${d.title} · ${d.source}`,
      reflection: `دعاء جامع في «${d.title}» — ردّده بقلب حاضر ويقين بالإجابة.`,
    });
  }

  for (const d of EXTENDED_SITUATIONAL_DUAS) {
    pushUnique({
      id: `d1000-extdua-${d.id}`,
      kind: 'dua',
      badgeAr: 'دعاء نبوي',
      text: truncateClean(d.text, 220),
      source: `${d.title} · ${d.source}`,
      reflection: `من جوامع الدعاء في «${d.title}»؛ احفظه وداوم عليه.`,
    });
  }

  for (const rq of PROPHETIC_RUQYAH_DUAS) {
    pushUnique({
      id: `d1000-ruqyah-${rq.id}`,
      kind: 'dua',
      badgeAr: 'تحصين ورقية',
      text: truncateClean(rq.text, 220),
      source: rq.title,
      reflection: `${rq.repeatNote} — تحصين نبويّ للقلب والبدن والأهل.`,
    });
  }

  for (const dh of ADHKAR_ITEMS) {
    pushUnique({
      id: `d1000-dhikr-${dh.id}`,
      kind: 'dua',
      badgeAr: 'ذكر يومي',
      text: truncateClean(dh.text, 220),
      source: dh.title ?? 'حصن المسلم',
      reflection: dh.virtue || 'من الأذكار النبوية المباركة التي تحفظ القلب وتملؤه طمأنينة.',
    });
  }

  for (const w of AUTO_DHIKR_WHISPERS) {
    pushUnique({
      id: `d1000-whisper-${w.id}`,
      kind: 'dua',
      badgeAr: 'نفحة ذكر',
      text: w.text,
      source: w.source,
      reflection: w.virtue,
    });
  }

  for (const sit of SITUATIONAL_ADHKAR) {
    pushUnique({
      id: `d1000-sit-${sit.id}`,
      kind: 'dua',
      badgeAr: 'أذكار المواقف',
      text: sit.text,
      source: `${sit.title} · ${sit.source}`,
      reflection: sit.tip || `يُقال عند: ${sit.occasion}.`,
    });
  }

  // 8. 99 Names of Allah
  for (const n of NAMES_OF_ALLAH) {
    pushUnique({
      id: `d1000-name-${n.number}`,
      kind: 'name',
      badgeAr: 'أسماء الله الحسنى',
      text: `من أسماء الله الحسنى: «${n.name}»`,
      source: `الاسم رقم ${n.number} من أسماء الله الحسنى`,
      reflection: `${n.meaning} — ادعُ الله اليوم بهذا الاسم واستحضر معناه في قلبك.`,
    });
  }

  // 9. Revived Sunnahs, Forgotten Sunnahs, Adab, Seerah, Knowledge Gems, Stories
  for (const rs of REVIVED_PROPHETIC_SUNNAHS) {
    pushUnique({
      id: `d1000-rsunnah-${rs.id}`,
      kind: 'wisdom',
      badgeAr: 'سُنّة مُحياة',
      text: rs.title,
      source: rs.source,
      reflection: `${rs.action}`,
    });
  }

  for (const fs of FORGOTTEN_SUNNAHS) {
    pushUnique({
      id: `d1000-fsunnah-${fs.id}`,
      kind: 'wisdom',
      badgeAr: 'سُنّة نبوية',
      text: fs.title,
      source: fs.evidence,
      reflection: fs.howTo,
    });
  }

  for (const ad of ADAB_MUSLIM_ITEMS) {
    pushUnique({
      id: `d1000-adab-${ad.id}`,
      kind: 'wisdom',
      badgeAr: 'آداب المسلم',
      text: ad.evidence,
      source: `${ad.title} · ${ad.evidenceSource}`,
      reflection: ad.summary,
    });
  }

  for (const st of SEERAH_TIMELINE) {
    pushUnique({
      id: `d1000-seerah-${st.id}`,
      kind: 'wisdom',
      badgeAr: 'قبس من السيرة',
      text: `${st.title} (${st.dateLabel})`,
      source: 'السيرة النبوية الشريفة',
      reflection: st.lesson,
    });
  }

  for (const fc of KNOWLEDGE_FLASHCARDS) {
    pushUnique({
      id: `d1000-fc-${fc.id}`,
      kind: 'wisdom',
      badgeAr: 'فائدة شرعية',
      text: fc.question,
      source: fc.reference,
      reflection: fc.answer,
    });
  }

  for (const kl of KNOWLEDGE_LESSONS) {
    pushUnique({
      id: `d1000-lesson-${kl.id}`,
      kind: 'wisdom',
      badgeAr: 'زاد العلم',
      text: kl.evidence || kl.title,
      source: `${kl.title} · ${kl.evidenceSource}`,
      reflection: kl.practicalLife || kl.summary,
    });
  }

  for (const cm of COMMON_MISTAKES_ITEMS) {
    pushUnique({
      id: `d1000-mistake-${cm.id}`,
      kind: 'wisdom',
      badgeAr: 'تصحيح شائع',
      text: cm.title,
      source: cm.evidence,
      reflection: `الصواب: ${cm.correctPractice}`,
    });
  }

  for (const sd of SHARIA_DISTINCTIONS) {
    pushUnique({
      id: `d1000-dist-${sd.id}`,
      kind: 'wisdom',
      badgeAr: 'فروق شرعية',
      text: sd.title,
      source: sd.evidence,
      reflection: sd.practicalExample,
    });
  }

  for (const story of INSPIRING_STORIES) {
    pushUnique({
      id: `d1000-story-${story.id}`,
      kind: 'wisdom',
      badgeAr: 'عبرة من القصص',
      text: story.memorableQuote,
      source: `${story.name} — ${story.title}`,
      reflection: story.lessons[0] ?? truncateClean(story.story, 140),
    });
  }

  for (const p of TWENTY_FIVE_PROPHETS) {
    pushUnique({
      id: `d1000-prophet-${p.number}`,
      kind: 'wisdom',
      badgeAr: 'من هدي الأنبياء',
      text: `${p.name} (${p.title}): ${p.coreLesson}`,
      source: `قصة ${p.name} · ذُكر في القرآن ${p.quranMentionCount} مرة`,
      reflection: `أُرسل إلى: ${p.peopleOrPlace}.`,
    });
  }

  for (const gw of EXTRA_GHARIB_QURAN_WORDS) {
    pushUnique({
      id: `d1000-gharib-${gw.id}`,
      kind: 'ayah',
      badgeAr: 'معنى كلمة قرآنية',
      text: `معنى كلمة «${gw.word}» في القرآن الكريم`,
      source: `غريب القرآن · ${gw.surahRef}`,
      reflection: gw.meaning,
    });
  }

  for (const qa of ISLAMIC_QA_BANK) {
    pushUnique({
      id: `d1000-qa-${qa.id}`,
      kind: 'wisdom',
      badgeAr: 'سؤال وجواب شرعي',
      text: qa.question,
      source: truncateClean(qa.evidence, 95),
      reflection: truncateClean(qa.shortAnswer, 180),
    });
  }

  for (const de of DUA_ETIQUETTE_CONDITIONS) {
    pushUnique({
      id: `d1000-dua-et-${de.id}`,
      kind: 'dua',
      badgeAr: 'آداب استجابة الدعاء',
      text: de.title,
      source: truncateClean(de.evidence, 95),
      reflection: truncateClean(de.detail, 175),
    });
  }

  for (const iv of ISTIGHFAR_VIRTUES_AND_FRUITS) {
    pushUnique({
      id: `d1000-istighfar-${iv.id}`,
      kind: 'dua',
      badgeAr: 'ثمرات الاستغفار',
      text: iv.title,
      source: truncateClean(iv.evidence, 95),
      reflection: truncateClean(iv.detail, 175),
    });
  }

  for (const dt of DUA_ANSWER_TIMES) {
    pushUnique({
      id: `d1000-duatime-${dt.id}`,
      kind: 'dua',
      badgeAr: 'أوقات الإجابة',
      text: `${dt.title} — ${dt.timingBadge}`,
      source: 'مواطن إجابة الدعاء',
      reflection: truncateClean(dt.practicalTip || dt.virtue, 175),
    });
  }

  // Deterministic seeded shuffle per bucket, then interleave so every consecutive day
  // feels fresh and alternates naturally (Ayah -> Hadith -> Dua -> Ayah -> Name/Wisdom).
  const shuffledAyah = seededShuffle(buckets.ayah, 144701);
  const shuffledHadith = seededShuffle(buckets.hadith, 144702);
  const shuffledDua = seededShuffle(buckets.dua, 144703);
  const shuffledName = seededShuffle(buckets.name, 144704);
  const shuffledWisdom = seededShuffle(buckets.wisdom, 144705);

  const pattern: Daily1000CardKind[] = [
    'ayah',
    'hadith',
    'dua',
    'ayah',
    'name',
    'dua',
    'wisdom',
  ];
  const queues: Record<Daily1000CardKind, Daily1000CardItem[]> = {
    ayah: shuffledAyah,
    hadith: shuffledHadith,
    dua: shuffledDua,
    name: shuffledName,
    wisdom: shuffledWisdom,
  };
  const cursors: Record<Daily1000CardKind, number> = {
    ayah: 0,
    hadith: 0,
    dua: 0,
    name: 0,
    wisdom: 0,
  };

  const interleaved: Daily1000CardItem[] = [];
  let added = true;
  while (added) {
    added = false;
    for (const k of pattern) {
      const idx = cursors[k];
      if (idx < queues[k].length) {
        interleaved.push(queues[k][idx]);
        cursors[k] = idx + 1;
        added = true;
      }
    }
  }

  return interleaved;
}

/**
 * Full 1,000+ unique, deduplicated, deterministically interleaved Islamic daily cards bank.
 */
export const DAILY_1000_CARDS_POOL: Daily1000CardItem[] =
  buildDaily1000CardsPool();

const EPOCH_UTC_DAY = Math.floor(Date.UTC(2026, 0, 1) / 86_400_000);

/**
 * Converts a YYYY-MM-DD date string to an exact sequential day number since 2026-01-01.
 * Guarantees 1,000 consecutive calendar days map to 1,000 strictly distinct indices (no hash collisions!).
 */
export function getSequentialDayIndex(dateKey: string): number {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateKey.trim());
  if (!match) return 0;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const utcDay = Math.floor(Date.UTC(year, month - 1, day) / 86_400_000);
  return utcDay - EPOCH_UTC_DAY;
}

export function filterDaily1000Pool(
  filter: Daily1000FilterKey,
  favoriteIds: string[] = []
): Daily1000CardItem[] {
  if (filter === 'all') return DAILY_1000_CARDS_POOL;
  if (filter === 'favorites') {
    const favSet = new Set(favoriteIds);
    const matches = DAILY_1000_CARDS_POOL.filter((c) => favSet.has(c.id));
    return matches.length > 0 ? matches : DAILY_1000_CARDS_POOL;
  }
  return DAILY_1000_CARDS_POOL.filter((c) => c.kind === filter);
}

export interface DailyCardSelection {
  card: Daily1000CardItem;
  poolIndex: number;
  dayInCycle: number;
  cycleTotal: number;
}

/**
 * Returns the exact daily card for any YYYY-MM-DD date + optional offset.
 * Across 1,000 consecutive days, `dayInCycle` runs 1..pool.length with ZERO repetition.
 */
export function getDailyCardForDate(
  dateKey: string,
  filter: Daily1000FilterKey = 'all',
  offset = 0,
  favoriteIds: string[] = []
): DailyCardSelection {
  const pool = filterDaily1000Pool(filter, favoriteIds);
  const total = pool.length;
  const seqDay = getSequentialDayIndex(dateKey);
  const rawIndex = seqDay + offset;
  const poolIndex = ((rawIndex % total) + total) % total;

  return {
    card: pool[poolIndex] ?? DAILY_1000_CARDS_POOL[0],
    poolIndex,
    dayInCycle: poolIndex + 1,
    cycleTotal: total,
  };
}

/**
 * Picks an unseen offset inside the active pool so pressing «بطاقة متجددة»
 * always reveals a fresh unseen card before ever cycling back.
 */
export function pickNextUnseenOffset(
  dateKey: string,
  filter: Daily1000FilterKey,
  currentOffset: number,
  seenIds: string[],
  favoriteIds: string[] = []
): number {
  const pool = filterDaily1000Pool(filter, favoriteIds);
  const total = pool.length;
  if (total <= 1) return 0;

  const seenSet = new Set(seenIds);
  const baseIdx = getSequentialDayIndex(dateKey);

  // Start scanning from currentOffset + 1 for the next unseen card
  for (let step = 1; step < total; step += 1) {
    const candidateOffset = currentOffset + step;
    const idx = (((baseIdx + candidateOffset) % total) + total) % total;
    if (!seenSet.has(pool[idx].id)) {
      return candidateOffset;
    }
  }

  // If all cards in this filter have been seen, advance cleanly by +1
  return currentOffset + 1;
}

export function loadDailyCardsMemory(): DailyCardsMemoryState {
  if (typeof window === 'undefined') {
    return { seenIds: [], favoriteIds: [], lastDateKey: '' };
  }
  try {
    const raw = window.localStorage.getItem(DAILY_CARDS_MEMORY_STORAGE_KEY);
    if (!raw) return { seenIds: [], favoriteIds: [], lastDateKey: '' };
    const parsed = JSON.parse(raw) as Partial<DailyCardsMemoryState>;
    return {
      seenIds: Array.isArray(parsed.seenIds)
        ? parsed.seenIds.filter((x): x is string => typeof x === 'string')
        : [],
      favoriteIds: Array.isArray(parsed.favoriteIds)
        ? parsed.favoriteIds.filter((x): x is string => typeof x === 'string')
        : [],
      lastDateKey:
        typeof parsed.lastDateKey === 'string' ? parsed.lastDateKey : '',
    };
  } catch {
    return { seenIds: [], favoriteIds: [], lastDateKey: '' };
  }
}

export function saveDailyCardsMemory(state: DailyCardsMemoryState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      DAILY_CARDS_MEMORY_STORAGE_KEY,
      JSON.stringify({
        seenIds: state.seenIds.slice(-1500),
        favoriteIds: state.favoriteIds.slice(-500),
        lastDateKey: state.lastDateKey,
      })
    );
  } catch {
    // Ignore quota errors cleanly
  }
}

export function recordDailyCardSeen(
  state: DailyCardsMemoryState,
  cardId: string,
  dateKey: string
): DailyCardsMemoryState {
  if (state.seenIds.includes(cardId) && state.lastDateKey === dateKey) {
    return state;
  }
  const nextSeen = state.seenIds.includes(cardId)
    ? state.seenIds
    : [...state.seenIds, cardId];
  return {
    ...state,
    seenIds: nextSeen,
    lastDateKey: dateKey,
  };
}

export function toggleDailyCardFavorite(
  state: DailyCardsMemoryState,
  cardId: string
): DailyCardsMemoryState {
  const exists = state.favoriteIds.includes(cardId);
  return {
    ...state,
    favoriteIds: exists
      ? state.favoriteIds.filter((id) => id !== cardId)
      : [...state.favoriteIds, cardId],
  };
}
