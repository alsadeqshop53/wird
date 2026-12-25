import { ADAB_MUSLIM_ITEMS, type AdabCategoryKey } from '../data/adabMuslimData';
import {
  HADITH_GEMS_ITEMS,
  type GemShelfKey,
} from '../data/hadithGemsAndShamailData';
import { KNOWLEDGE_LESSONS } from '../data/islamicKnowledgeLessons';
import { ISLAMIC_QA_BANK } from '../data/islamicKnowledgeQAAndQuiz';
import {
  COMMON_MISTAKES_ITEMS,
  MAJOR_SINS_WARNING,
  SHARIA_DISTINCTIONS,
  VIRTUES_OF_DEEDS,
  type CommonMistakeItem,
} from '../data/knowledgeEncyclopediaData';
import { NAWAWI_HADITHS, type NawawiHadith } from '../data/nawawiHadithsData';
import {
  INSPIRING_STORIES,
  TWENTY_FIVE_PROPHETS,
} from '../data/prophetsAndCompanionsData';
import {
  FORGOTTEN_SUNNAHS,
  SEERAH_TIMELINE,
  type ForgottenSunnahItem,
} from '../data/seerahAndSunnahData';
import { WORSHIP_GUIDES } from '../data/worshipGuideData';
import type {
  KnowledgeLesson,
  KnowledgeSectionKey,
  KnowledgeTrackKey,
} from '../types/wird';
import { normalizeArabicForSearch } from './islamicToolsLogic';

export type EncyclopediaSubTab =
  | 'mistakes'
  | 'distinctions'
  | 'virtues'
  | 'major_sins'
  | 'mirath';

// ===================== 1. BASIC EDUCATIONAL INHERITANCE SIMPLIFIER =====================

export interface InheritanceInput {
  totalEstate: number;
  funeralAndDebts: number;
  wasiyyahAmount: number;
  spouse: 'none' | 'husband' | 'wife';
  hasFather: boolean;
  hasMother: boolean;
  sonsCount: number;
  daughtersCount: number;
}

export interface InheritanceShareRow {
  heirLabel: string;
  fractionLabel: string;
  reason: string;
  amount: number;
  percentage: number;
  perPersonAmount?: number;
  count?: number;
}

export interface InheritanceResult {
  valid: boolean;
  errorMessage?: string;
  totalEstate: number;
  funeralAndDebts: number;
  netAfterDebts: number;
  maxAllowedWasiyyah: number;
  appliedWasiyyah: number;
  wasiyyahCapped: boolean;
  distributableEstate: number;
  shares: InheritanceShareRow[];
  unallocatedRemainder: number;
  hadAwl: boolean;
  notes: string[];
}

/**
 * Pure educational calculator for primary direct-family Quranic inheritance shares
 * (Spouse, Father, Mother, Sons, Daughters) following the 4 ordered rights:
 * 1) Funeral & Debts -> 2) Wasiyyah (capped at <= 1/3) -> 3) Primary Quranic Shares.
 */
export function calculateBasicInheritance(
  raw: InheritanceInput
): InheritanceResult {
  const totalEstate = Math.max(0, Number(raw.totalEstate) || 0);
  const funeralAndDebts = Math.max(0, Number(raw.funeralAndDebts) || 0);
  const requestedWasiyyah = Math.max(0, Number(raw.wasiyyahAmount) || 0);
  const sonsCount = Math.max(0, Math.floor(Number(raw.sonsCount) || 0));
  const daughtersCount = Math.max(0, Math.floor(Number(raw.daughtersCount) || 0));

  if (totalEstate <= 0) {
    return {
      valid: false,
      errorMessage: 'أدخل إجمالي قيمة التركة (أكبر من صفر) لحساب الأنصبة التوضيحية.',
      totalEstate: 0,
      funeralAndDebts: 0,
      netAfterDebts: 0,
      maxAllowedWasiyyah: 0,
      appliedWasiyyah: 0,
      wasiyyahCapped: false,
      distributableEstate: 0,
      shares: [],
      unallocatedRemainder: 0,
      hadAwl: false,
      notes: [],
    };
  }

  const netAfterDebts = Math.max(0, totalEstate - funeralAndDebts);
  if (netAfterDebts <= 0) {
    return {
      valid: true,
      totalEstate,
      funeralAndDebts,
      netAfterDebts: 0,
      maxAllowedWasiyyah: 0,
      appliedWasiyyah: 0,
      wasiyyahCapped: false,
      distributableEstate: 0,
      shares: [],
      unallocatedRemainder: 0,
      hadAwl: false,
      notes: [
        'استغرقت الديون ومؤنة التجهيز كامل التركة؛ فلا تُنفّذ وصية ولا ميراث حتى تُقضى الديون أولاً.',
      ],
    };
  }

  const maxAllowedWasiyyah = netAfterDebts / 3;
  const wasiyyahCapped = requestedWasiyyah > maxAllowedWasiyyah + 0.001;
  const appliedWasiyyah = Math.min(requestedWasiyyah, maxAllowedWasiyyah);
  const distributable = Math.max(0, netAfterDebts - appliedWasiyyah);

  const hasChildren = sonsCount > 0 || daughtersCount > 0;
  const hasSons = sonsCount > 0;
  const notes: string[] = [];

  if (wasiyyahCapped) {
    notes.push(
      'تم تقييد الوصية تلقائياً عند الحد الشرعي الأقصى (ثلث ما بعد الديون)؛ وما زاد عن الثلث موقوف على إجازة الورثة.'
    );
  }

  // Track fractional fixed shares (fard) first
  interface FixedEntry {
    key: 'spouse' | 'father' | 'mother' | 'daughters';
    heirLabel: string;
    fractionLabel: string;
    reason: string;
    fraction: number;
    count?: number;
  }

  const fixedEntries: FixedEntry[] = [];

  if (raw.spouse === 'husband') {
    fixedEntries.push({
      key: 'spouse',
      heirLabel: 'الزوج',
      fractionLabel: hasChildren ? 'الربع (¼)' : 'النصف (½)',
      reason: hasChildren
        ? 'لوجود فرع وارث (أبناء أو بنات)'
        : 'لعدم وجود فرع وارث',
      fraction: hasChildren ? 1 / 4 : 1 / 2,
    });
  } else if (raw.spouse === 'wife') {
    fixedEntries.push({
      key: 'spouse',
      heirLabel: 'الزوجة',
      fractionLabel: hasChildren ? 'الثمن (⅛)' : 'الربع (¼)',
      reason: hasChildren
        ? 'لوجود فرع وارث (أبناء أو بنات)'
        : 'لعدم وجود فرع وارث',
      fraction: hasChildren ? 1 / 8 : 1 / 4,
    });
  }

  // Mother share (educational standard: 1/6 with children, 1/3 otherwise; Umariyyah note when spouse+both parents+no children)
  const isUmariyyah =
    !hasChildren && raw.hasFather && raw.hasMother && raw.spouse !== 'none';

  if (raw.hasMother) {
    if (hasChildren) {
      fixedEntries.push({
        key: 'mother',
        heirLabel: 'الأم',
        fractionLabel: 'السدس (⅙)',
        reason: 'لوجود فرع وارث',
        fraction: 1 / 6,
      });
    } else if (isUmariyyah) {
      const spouseFrac = raw.spouse === 'husband' ? 1 / 2 : 1 / 4;
      const motherFrac = (1 - spouseFrac) / 3;
      fixedEntries.push({
        key: 'mother',
        heirLabel: 'الأم',
        fractionLabel: 'ثلث الباقي (المسألة العُمرية)',
        reason: 'اجتمع أحد الزوجين مع الأبوين فقط دون فرع وارث',
        fraction: motherFrac,
      });
    } else {
      fixedEntries.push({
        key: 'mother',
        heirLabel: 'الأم',
        fractionLabel: 'الثلث (⅓)',
        reason: 'لعدم وجود فرع وارث (بافتراض عدم تعدد الإخوة)',
        fraction: 1 / 3,
      });
    }
  }

  // Father fixed share if children exist
  if (raw.hasFather && hasChildren) {
    fixedEntries.push({
      key: 'father',
      heirLabel: 'الأب',
      fractionLabel: hasSons ? 'السدس (⅙)' : 'السدس (⅙) + الباقي تعصيباً',
      reason: hasSons
        ? 'لوجود فرع وارث مذكر'
        : 'لوجود فرع وارث مؤنث فقط فيأخذ السدس فرضاً والباقي تعصيباً',
      fraction: 1 / 6,
    });
  }

  // Daughters fixed share ONLY when there are daughters and NO sons
  if (daughtersCount > 0 && !hasSons) {
    const isSingle = daughtersCount === 1;
    fixedEntries.push({
      key: 'daughters',
      heirLabel: isSingle ? 'البنت' : `البنات (${daughtersCount})`,
      fractionLabel: isSingle ? 'النصف (½)' : 'الثلثان (⅔)',
      reason: isSingle
        ? 'بنت واحدة منفردة دون معصّب (ابن)'
        : 'بنتان فأكثر دون معصّب (ابن)',
      fraction: isSingle ? 1 / 2 : 2 / 3,
      count: daughtersCount,
    });
  }

  const fixedSum = fixedEntries.reduce((acc, e) => acc + e.fraction, 0);
  const hadAwl = fixedSum > 1.00001;
  const shares: InheritanceShareRow[] = [];

  if (hadAwl) {
    // Awl (proportional reduction of fixed shares when fixedSum > 1)
    notes.push(
      'وقعت في هذه المسألة حالة «العَول» (زيادة مجموع الفروض عن أصل التركة)، فتم تخفيض الأنصبة بالتناسب العادل بين أصحاب الفروض.'
    );
    for (const entry of fixedEntries) {
      const ratio = entry.fraction / fixedSum;
      const amount = distributable * ratio;
      shares.push({
        heirLabel: entry.heirLabel,
        fractionLabel: `${entry.fractionLabel} (عَولاً)`,
        reason: entry.reason,
        amount,
        percentage: ratio * 100,
        count: entry.count,
        perPersonAmount:
          entry.count && entry.count > 1 ? amount / entry.count : undefined,
      });
    }
    return {
      valid: true,
      totalEstate,
      funeralAndDebts,
      netAfterDebts,
      maxAllowedWasiyyah,
      appliedWasiyyah,
      wasiyyahCapped,
      distributableEstate: distributable,
      shares,
      unallocatedRemainder: 0,
      hadAwl: true,
      notes,
    };
  }

  let remainderRatio = Math.max(0, 1 - fixedSum);

  // Add fixed entries first (father will be updated if he also takes residuary)
  const fatherFixedIdx = fixedEntries.findIndex((e) => e.key === 'father');
  for (const entry of fixedEntries) {
    const amount = distributable * entry.fraction;
    shares.push({
      heirLabel: entry.heirLabel,
      fractionLabel: entry.fractionLabel,
      reason: entry.reason,
      amount,
      percentage: entry.fraction * 100,
      count: entry.count,
      perPersonAmount:
        entry.count && entry.count > 1 ? amount / entry.count : undefined,
    });
  }

  // Residuary (العصبة): 1) Sons (+ Daughters 2:1), else 2) Father
  if (hasSons && remainderRatio > 0.00001) {
    const totalUnits = sonsCount * 2 + daughtersCount;
    const unitRatio = remainderRatio / totalUnits;

    const sonsRatio = unitRatio * 2 * sonsCount;
    const sonsAmount = distributable * sonsRatio;
    shares.push({
      heirLabel: sonsCount === 1 ? 'الابن' : `الأبناء الذكور (${sonsCount})`,
      fractionLabel:
        daughtersCount > 0 ? 'الباقي تعصيباً (للذكر مثل حظ الأنثيين)' : 'الباقي تعصيباً',
      reason: 'عصبة بالنفس يأخذون ما بقي بعد أصحاب الفروض',
      amount: sonsAmount,
      percentage: sonsRatio * 100,
      count: sonsCount,
      perPersonAmount: sonsCount > 1 ? sonsAmount / sonsCount : undefined,
    });

    if (daughtersCount > 0) {
      const daughtersRatio = unitRatio * daughtersCount;
      const daughtersAmount = distributable * daughtersRatio;
      shares.push({
        heirLabel: daughtersCount === 1 ? 'البنت' : `البنات (${daughtersCount})`,
        fractionLabel: 'الباقي تعصيباً مع الإخوة (نصف حظ الذكر)',
        reason: 'عصبة بالغير مع الأبناء الذكور ﴿للذكر مثل حظ الأنثيين﴾',
        amount: daughtersAmount,
        percentage: daughtersRatio * 100,
        count: daughtersCount,
        perPersonAmount:
          daughtersCount > 1 ? daughtersAmount / daughtersCount : undefined,
      });
    }
    remainderRatio = 0;
  } else if (raw.hasFather && remainderRatio > 0.00001) {
    if (fatherFixedIdx >= 0) {
      const existing = shares[fatherFixedIdx];
      const combinedRatio = existing.percentage / 100 + remainderRatio;
      existing.amount = distributable * combinedRatio;
      existing.percentage = combinedRatio * 100;
    } else {
      const amount = distributable * remainderRatio;
      shares.push({
        heirLabel: 'الأب',
        fractionLabel: 'الباقي تعصيباً',
        reason: 'لعدم وجود فرع وارث فيأخذ ما بقي بعد الفروض',
        amount,
        percentage: remainderRatio * 100,
      });
    }
    remainderRatio = 0;
  }

  const unallocatedRemainder =
    remainderRatio > 0.0001 ? distributable * remainderRatio : 0;

  if (unallocatedRemainder > 0.01) {
    notes.push(
      'بقي فائض لم يُستغرق لأن الورثة المباشرين المحددين لا يشملون عاصباً (كالإخوة أو الأعمام) أو مسألة «الردّ»؛ يُرجع في هذا الباقي لأهل العلم أو المحكمة الشرعية.'
    );
  }
  if (shares.length === 0) {
    notes.push(
      'اختر وارثاً واحداً على الأقل من الأسرة المباشرة لعرض تقسيم الأنصبة التوضيحية.'
    );
  }

  return {
    valid: true,
    totalEstate,
    funeralAndDebts,
    netAfterDebts,
    maxAllowedWasiyyah,
    appliedWasiyyah,
    wasiyyahCapped,
    distributableEstate: distributable,
    shares,
    unallocatedRemainder,
    hadAwl: false,
    notes,
  };
}

// ===================== 2. DAILY KNOWLEDGE WIRD (ROTATING) =====================

export interface DailyKnowledgeWird {
  dateKey: string;
  lesson: KnowledgeLesson;
  hadith: NawawiHadith;
  sunnah: ForgottenSunnahItem;
  mistake: CommonMistakeItem;
}

function hashDateKey(dateKey: string): number {
  let hash = 0;
  for (let i = 0; i < dateKey.length; i += 1) {
    hash = (hash * 31 + dateKey.charCodeAt(i)) >>> 0;
  }
  return hash;
}

/**
 * Deterministic daily rotating knowledge curriculum:
 * 1 lesson + 1 Nawawi hadith + 1 forgotten sunnah + 1 common mistake correction.
 */
export function getDailyKnowledgeWird(dateKey: string): DailyKnowledgeWird {
  const seed = hashDateKey(dateKey || '2026-01-01');
  const lesson = KNOWLEDGE_LESSONS[seed % KNOWLEDGE_LESSONS.length];
  const hadith = NAWAWI_HADITHS[(seed * 3 + 7) % NAWAWI_HADITHS.length];
  const sunnah = FORGOTTEN_SUNNAHS[(seed * 5 + 11) % FORGOTTEN_SUNNAHS.length];
  const mistake =
    COMMON_MISTAKES_ITEMS[(seed * 7 + 13) % COMMON_MISTAKES_ITEMS.length];

  return {
    dateKey,
    lesson,
    hadith,
    sunnah,
    mistake,
  };
}

// ===================== 3. UNIFIED INTERNAL KNOWLEDGE SEARCH =====================

export interface KnowledgeInternalSearchHit {
  id: string;
  badge: string;
  title: string;
  snippet: string;
  section: KnowledgeSectionKey;
  track?: KnowledgeTrackKey;
  lessonId?: string;
  guideId?: string;
  qaQuery?: string;
  gemShelf?: GemShelfKey;
  adabCategory?: AdabCategoryKey | 'all';
  seerahSubTab?: 'timeline' | 'sunnahs' | 'flashcards';
  encyclopediaSubTab?: EncyclopediaSubTab;
  score: number;
}

function matchScore(normQuery: string, title: string, body: string): number {
  const nt = normalizeArabicForSearch(title);
  if (nt === normQuery) return 100;
  if (nt.startsWith(normQuery)) return 85;
  if (nt.includes(normQuery)) return 70;
  const nb = normalizeArabicForSearch(body);
  if (nb.includes(normQuery)) return 45;
  const tokens = normQuery.split(' ').filter((t) => t.length >= 2);
  if (tokens.length > 1) {
    const combined = `${nt} ${nb}`;
    if (tokens.every((t) => combined.includes(t))) return 55;
  }
  return 0;
}

/**
 * Unified 100% offline search across every single internal tab of «زاد العلم».
 */
export function searchKnowledgeInternal(
  rawQuery: string,
  maxResults = 18
): KnowledgeInternalSearchHit[] {
  const q = normalizeArabicForSearch(rawQuery);
  if (q.length < 2) return [];

  const hits: KnowledgeInternalSearchHit[] = [];

  for (const l of KNOWLEDGE_LESSONS) {
    const score = matchScore(
      q,
      l.title,
      `${l.subtitle} ${l.summary} ${l.keyPoints.join(' ')} ${l.evidence}`
    );
    if (score > 0) {
      hits.push({
        id: `kl-${l.id}`,
        badge: 'درس منهجي',
        title: l.title,
        snippet: l.subtitle,
        section: 'lessons',
        track: l.track,
        lessonId: l.id,
        score: score + 6,
      });
    }
  }

  for (const m of COMMON_MISTAKES_ITEMS) {
    const score = matchScore(
      q,
      m.title,
      `${m.wrongPractice} ${m.correctPractice} ${m.evidence} اخطاء شائعة`
    );
    if (score > 0) {
      hits.push({
        id: `cm-${m.id}`,
        badge: 'تصحيح خطأ شائع',
        title: m.title,
        snippet: m.correctPractice.slice(0, 90),
        section: 'encyclopedia',
        encyclopediaSubTab: 'mistakes',
        score: score + 5,
      });
    }
  }

  for (const d of SHARIA_DISTINCTIONS) {
    const score = matchScore(
      q,
      d.title,
      `${d.termA} ${d.definitionA} ${d.termB} ${d.definitionB} ${d.practicalExample} فروق شرعية`
    );
    if (score > 0) {
      hits.push({
        id: `sd-${d.id}`,
        badge: 'فروق شرعية',
        title: d.title,
        snippet: d.practicalExample.slice(0, 90),
        section: 'encyclopedia',
        encyclopediaSubTab: 'distinctions',
        score: score + 5,
      });
    }
  }

  for (const v of VIRTUES_OF_DEEDS) {
    const score = matchScore(
      q,
      v.deed,
      `${v.reward} ${v.evidence} ${v.timing} فضائل الاعمال`
    );
    if (score > 0) {
      hits.push({
        id: `vd-${v.id}`,
        badge: 'فضائل الأعمال',
        title: v.deed,
        snippet: v.reward,
        section: 'encyclopedia',
        encyclopediaSubTab: 'virtues',
        score: score + 4,
      });
    }
  }

  for (const s of MAJOR_SINS_WARNING) {
    const score = matchScore(
      q,
      s.title,
      `${s.definition} ${s.evidence} ${s.preventionAndRepentance} الكبائر`
    );
    if (score > 0) {
      hits.push({
        id: `ms-${s.id}`,
        badge: 'التحذير من الكبائر',
        title: s.title,
        snippet: s.definition,
        section: 'encyclopedia',
        encyclopediaSubTab: 'major_sins',
        score: score + 4,
      });
    }
  }

  if (
    matchScore(
      q,
      'مبسط المواريث والوصية الفروض الستة',
      'الميراث المواريث التركة الورثة الوصية الثلث الزوج الزوجة الابن البنت'
    ) > 0
  ) {
    hits.push({
      id: 'enc-mirath-tool',
      badge: 'أداة تفاعلية',
      title: 'مُبسِّط الأنصبة الأساسية للميراث والفروض الستة',
      snippet: 'احسب الأنصبة التعليمية للأسرة المباشرة بوضوح بعد الديون والوصية',
      section: 'encyclopedia',
      encyclopediaSubTab: 'mirath',
      score: 95,
    });
  }

  for (const qa of ISLAMIC_QA_BANK) {
    const score = matchScore(
      q,
      qa.question,
      `${qa.shortAnswer} ${qa.detailedAnswer} ${qa.evidence}`
    );
    if (score > 0) {
      hits.push({
        id: `qa-${qa.id}`,
        badge: 'سؤال وجواب',
        title: qa.question,
        snippet: qa.shortAnswer,
        section: 'qa',
        qaQuery: rawQuery.trim(),
        score: score + 4,
      });
    }
  }

  for (const g of WORSHIP_GUIDES) {
    const score = matchScore(
      q,
      g.title,
      `${g.subtitle} ${g.summary} ${g.steps.map((st) => st.title).join(' ')}`
    );
    if (score > 0) {
      hits.push({
        id: `wg-${g.id}`,
        badge: 'دليل العبادات',
        title: g.title,
        snippet: g.subtitle,
        section: 'worship',
        guideId: g.id,
        score: score + 5,
      });
    }
  }

  for (const h of NAWAWI_HADITHS) {
    const score = matchScore(q, h.title, `${h.text} ${h.explanation}`);
    if (score > 0) {
      hits.push({
        id: `nw-${h.number}`,
        badge: 'الأربعون النووية',
        title: `الحديث ${h.number}: ${h.title}`,
        snippet: h.explanation.slice(0, 88),
        section: 'nawawi',
        score: score + 2,
      });
    }
  }

  for (const st of INSPIRING_STORIES) {
    const score = matchScore(
      q,
      `${st.name} — ${st.title}`,
      `${st.story} ${st.eraOrTitle}`
    );
    if (score > 0) {
      hits.push({
        id: `st-${st.id}`,
        badge: 'قصص وقدوات',
        title: `${st.name} — ${st.title}`,
        snippet: st.eraOrTitle,
        section: 'stories',
        score: score + 2,
      });
    }
  }

  for (const p of TWENTY_FIVE_PROPHETS) {
    const score = matchScore(
      q,
      `النبي ${p.name}`,
      `${p.title} ${p.peopleOrPlace} ${p.coreLesson} الانبياء`
    );
    if (score > 0) {
      hits.push({
        id: `pr-${p.number}`,
        badge: 'الأنبياء الـ ٢٥',
        title: `${p.name} — ${p.title}`,
        snippet: p.coreLesson,
        section: 'stories',
        score: score + 1,
      });
    }
  }

  for (const s of FORGOTTEN_SUNNAHS) {
    const score = matchScore(q, s.title, `${s.category} ${s.howTo} ${s.evidence}`);
    if (score > 0) {
      hits.push({
        id: `sn-${s.id}`,
        badge: 'سُنّة مهجورة',
        title: s.title,
        snippet: s.howTo.slice(0, 85),
        section: 'seerah_sunnah',
        seerahSubTab: 'sunnahs',
        score: score + 3,
      });
    }
  }

  for (const m of SEERAH_TIMELINE) {
    const score = matchScore(q, m.title, `${m.dateLabel} ${m.summary} ${m.lesson}`);
    if (score > 0) {
      hits.push({
        id: `sr-${m.id}`,
        badge: 'السيرة النبوية',
        title: `${m.title} (${m.dateLabel})`,
        snippet: m.summary.slice(0, 85),
        section: 'seerah_sunnah',
        seerahSubTab: 'timeline',
        score: score + 2,
      });
    }
  }

  for (const gem of HADITH_GEMS_ITEMS) {
    const score = matchScore(q, gem.title, `${gem.topic} ${gem.arabicText}`);
    if (score > 0) {
      hits.push({
        id: `gm-${gem.id}`,
        badge: 'رياض والشمائل',
        title: gem.title,
        snippet: gem.topic,
        section: 'gems',
        gemShelf: gem.shelf,
        score: score + 2,
      });
    }
  }

  for (const ad of ADAB_MUSLIM_ITEMS) {
    const score = matchScore(q, ad.title, `${ad.summary} ${ad.practices.join(' ')}`);
    if (score > 0) {
      hits.push({
        id: `ad-${ad.id}`,
        badge: 'آداب المسلم',
        title: ad.title,
        snippet: ad.summary,
        section: 'adab',
        adabCategory: ad.category,
        score: score + 2,
      });
    }
  }

  return hits.sort((a, b) => b.score - a.score).slice(0, maxResults);
}
