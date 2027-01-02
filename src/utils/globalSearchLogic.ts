import type { DuasTabSection } from '../components/DuasAndJournalView';
import type { MushafDirectoryTab } from '../components/FullQuranKhatmahView';
import { ADAB_MUSLIM_ITEMS, type AdabCategoryKey } from '../data/adabMuslimData';
import { ADHKAR_ITEMS } from '../data/adhkarData';
import { BEGINNER_ACADEMY_STAGES } from '../data/beginnerQuranAcademyData';
import { CURATED_DUAS } from '../data/duasAndRuqyahData';
import { RUQYAH_TARGETED_PROGRAMS } from '../data/duasMasterData';
import {
  HADITH_GEMS_ITEMS,
  type GemShelfKey,
} from '../data/hadithGemsAndShamailData';
import { HEART_REMEDIES } from '../data/heartRemediesData';
import { KNOWLEDGE_LESSONS } from '../data/islamicKnowledgeLessons';
import { ISLAMIC_QA_BANK } from '../data/islamicKnowledgeQAAndQuiz';
import {
  DUA_ANSWER_TIMES,
  KAFFARAH_GUIDES,
} from '../data/kaffarahAndDuaTimesData';
import {
  HAJJ_STEPS,
  RUQYAH_FAMILY_HOME_DUAS,
  RUQYAH_INTERACTIVE_DUAS,
  UMRAH_STEPS,
} from '../data/manasikAndRuqyahData';
import {
  QURAN_TOPIC_CATEGORIES,
  SAJDAH_TILAWAT_PLACES,
} from '../data/mushafExtendedData';
import {
  GHARIB_QURAN_GLOSSARY,
  TAJWEED_ESSENTIALS,
  WAQF_SIGNS,
} from '../data/mushafReaderReferenceData';
import {
  COMMON_MISTAKES_ITEMS,
  MAJOR_SINS_WARNING,
  SHARIA_DISTINCTIONS,
  VIRTUES_OF_DEEDS,
} from '../data/knowledgeEncyclopediaData';
import { NAWAWI_HADITHS } from '../data/nawawiHadithsData';
import {
  INSPIRING_STORIES,
  TWENTY_FIVE_PROPHETS,
} from '../data/prophetsAndCompanionsData';
import {
  FORGOTTEN_SUNNAHS,
  SEERAH_TIMELINE,
} from '../data/seerahAndSunnahData';
import { SURAH_CATALOG } from '../data/surahCatalog';
import { WORSHIP_GUIDES } from '../data/worshipGuideData';
import type {
  AdhkarCategoryKey,
  KnowledgeSectionKey,
  KnowledgeTrackKey,
  MuslimToolsSectionKey,
} from '../types/wird';
import { normalizeArabicForSearch } from './islamicToolsLogic';
import type { EncyclopediaSubTab } from './knowledgeMasterLogic';

export type GlobalSearchCategory =
  | 'quran'
  | 'mushaf_ref'
  | 'adhkar'
  | 'ruqyah'
  | 'duas'
  | 'lessons'
  | 'seerah'
  | 'sunnah'
  | 'nawawi'
  | 'gems'
  | 'adab'
  | 'stories'
  | 'worship'
  | 'kaffarah'
  | 'qa'
  | 'manasik'
  | 'heart';

export type GlobalSearchDestination =
  | { tab: 'today' }
  | {
      tab: 'quran';
      surahNumber?: number;
      directoryTab?: MushafDirectoryTab;
      topicsSubTab?: 'topics' | 'sajdah';
    }
  | {
      tab: 'library';
      section: 'adhkar' | 'tasbih' | 'ruqyah' | 'names';
      category?: AdhkarCategoryKey;
      searchQuery?: string;
    }
  | { tab: 'duas'; section?: DuasTabSection }
  | {
      tab: 'knowledge';
      section: KnowledgeSectionKey;
      track?: KnowledgeTrackKey;
      lessonId?: string;
      guideId?: string;
      qaQuery?: string;
      gemShelf?: GemShelfKey;
      adabCategory?: AdabCategoryKey | 'all';
      seerahSubTab?: 'timeline' | 'sunnahs' | 'flashcards';
      encyclopediaSubTab?: EncyclopediaSubTab;
    }
  | {
      tab: 'record';
      toolsSection: MuslimToolsSectionKey;
      heartStateId?: string;
    };

export interface GlobalSearchResult {
  id: string;
  category: GlobalSearchCategory;
  categoryLabel: string;
  title: string;
  snippet: string;
  destination: GlobalSearchDestination;
  score: number;
}

function scoreMatch(normQuery: string, title: string, body: string): number {
  const nTitle = normalizeArabicForSearch(title);
  if (nTitle === normQuery) return 100;
  if (nTitle.startsWith(normQuery)) return 85;
  if (nTitle.includes(normQuery)) return 70;
  const nBody = normalizeArabicForSearch(body);
  if (nBody.includes(normQuery)) return 40;
  // Support multi-word queries where all tokens match title+body
  const tokens = normQuery.split(' ').filter((t) => t.length >= 2);
  if (tokens.length > 1) {
    const combined = `${nTitle} ${nBody}`;
    if (tokens.every((t) => combined.includes(t))) {
      return 55;
    }
  }
  return 0;
}

/**
 * Pure, 100% offline diacritic-insensitive Arabic search across all sections of the app.
 */
export function searchGlobalAppContent(
  rawQuery: string,
  maxResults = 32
): GlobalSearchResult[] {
  const normQuery = normalizeArabicForSearch(rawQuery);
  if (normQuery.length < 2) return [];

  const results: GlobalSearchResult[] = [];

  // 1. Surahs (114)
  for (const s of SURAH_CATALOG) {
    const score = scoreMatch(
      normQuery,
      `سورة ${s.name}`,
      `${s.name} ${s.revelationType} جزء ${s.juz} صفحة ${s.startPage}`
    );
    if (score > 0) {
      results.push({
        id: `surah-${s.number}`,
        category: 'quran',
        categoryLabel: 'المصحف الشريف',
        title: `سورة ${s.name}`,
        snippet: `${s.revelationType} · ${s.ayahCount} آية · الجزء ${s.juz} · صفحة ${s.startPage}`,
        destination: { tab: 'quran', surahNumber: s.number },
        score: score + 10,
      });
    }
  }

  // 1b. Learn Quran From Zero Academy (8 stages)
  for (const stage of BEGINNER_ACADEMY_STAGES) {
    const score = scoreMatch(
      normQuery,
      `تعلّم القرآن من الصفر ${stage.title}`,
      `${stage.subtitle} ${stage.estimatedMinutes} الحروف التشكيل الفاتحة مبتدئ`
    );
    if (score > 0) {
      results.push({
        id: `beginner-stage-${stage.id}`,
        category: 'quran',
        categoryLabel: 'تعلّم القرآن من الصفر',
        title: stage.title,
        snippet: stage.subtitle,
        destination: { tab: 'quran', directoryTab: 'learn_zero' },
        score: score + 9,
      });
    }
  }

  // 1c. 15 Sajdat al-Tilawah & Thematic Quran Topics
  for (const sajdah of SAJDAH_TILAWAT_PLACES) {
    const score = scoreMatch(
      normQuery,
      `سجدة تلاوة سورة ${sajdah.surahName}`,
      `${sajdah.verseExcerpt} ${sajdah.note} سجود التلاوة دعاء السجدة`
    );
    if (score > 0) {
      results.push({
        id: `sajdah-${sajdah.id}`,
        category: 'mushaf_ref',
        categoryLabel: 'سجدات التلاوة',
        title: `سجدة التلاوة في سورة ${sajdah.surahName} (آية ${sajdah.ayahNumber})`,
        snippet: sajdah.note,
        destination: { tab: 'quran', surahNumber: sajdah.surahNumber },
        score: score + 6,
      });
    }
  }

  for (const topic of QURAN_TOPIC_CATEGORIES) {
    const score = scoreMatch(
      normQuery,
      topic.label,
      `${topic.description} موضوعات قرآنية آيات مختارة`
    );
    if (score > 0) {
      results.push({
        id: `quran-topic-${topic.key}`,
        category: 'quran',
        categoryLabel: 'موضوعات قرآنية',
        title: topic.label,
        snippet: topic.description,
        destination: {
          tab: 'quran',
          directoryTab: 'topics_sajdah',
          topicsSubTab: 'topics',
        },
        score: score + 7,
      });
    }
  }

  // 2. Umrah & Hajj Manasik
  for (const step of [...UMRAH_STEPS, ...HAJJ_STEPS]) {
    const isUmrah = step.id.startsWith('umrah');
    const score = scoreMatch(
      normQuery,
      step.title,
      `${isUmrah ? 'العمرة' : 'الحج'} ${step.subtitle} ${step.details} ${step.duaOrDhikr ?? ''}`
    );
    if (score > 0) {
      results.push({
        id: `manasik-${step.id}`,
        category: 'manasik',
        categoryLabel: isUmrah ? 'مناسك العمرة' : 'مناسك الحج',
        title: step.title,
        snippet: step.subtitle,
        destination: { tab: 'record', toolsSection: 'manasik' },
        score: score + 8,
      });
    }
  }

  // 3. Worship Guides (15 guides: Wudu, Prayer, Sujud Sahw, Fasting Advanced, Traveler/Patient, Zakat Advanced, etc.)
  for (const guide of WORSHIP_GUIDES) {
    const body = `${guide.subtitle} ${guide.summary} ${guide.steps.map((st) => `${st.title} ${st.detail}`).join(' ')}`;
    const score = scoreMatch(normQuery, guide.title, body);
    if (score > 0) {
      results.push({
        id: `guide-${guide.id}`,
        category: 'worship',
        categoryLabel: 'دليل العبادات',
        title: guide.title,
        snippet: guide.subtitle,
        destination: { tab: 'knowledge', section: 'worship', guideId: guide.id },
        score: score + 6,
      });
    }
  }

  // 4. Knowledge Lessons (10 tracks including Muamalat)
  for (const lesson of KNOWLEDGE_LESSONS) {
    const body = `${lesson.subtitle} ${lesson.summary} ${lesson.keyPoints.join(' ')} ${lesson.practicalLife}`;
    const score = scoreMatch(normQuery, lesson.title, body);
    if (score > 0) {
      results.push({
        id: `lesson-${lesson.id}`,
        category: 'lessons',
        categoryLabel: 'مسارات العلم',
        title: lesson.title,
        snippet: lesson.subtitle,
        destination: {
          tab: 'knowledge',
          section: 'lessons',
          track: lesson.track,
          lessonId: lesson.id,
        },
        score: score + 5,
      });
    }
  }

  // 5. Ruqyah Encyclopedia Duas (Prophetic + Children & Home Protection)
  for (const r of [...RUQYAH_INTERACTIVE_DUAS, ...RUQYAH_FAMILY_HOME_DUAS]) {
    const score = scoreMatch(
      normQuery,
      `الرقية الشرعية ${r.title}`,
      `${r.text} ${r.instruction} ${r.source} رقية الأطفال تحصين البيت`
    );
    if (score > 0) {
      results.push({
        id: `ruqyah-${r.id}`,
        category: 'ruqyah',
        categoryLabel: 'الرقية الشرعية',
        title: r.title,
        snippet: r.instruction,
        destination: { tab: 'library', section: 'ruqyah' },
        score: score + 5,
      });
    }
  }

  // 5b. Post-Prayer Automatic Tasbih (33-33-33-1) & Electronic Tasbih
  if (
    scoreMatch(
      normQuery,
      'تسبيح بعد الصلاة التلقائي السبحة الحرة',
      'سبحان الله الحمد لله الله اكبر ٣٣ ٣٣ ٣٣ ١ دبر الصلاة السبحة الالكترونية'
    ) > 0
  ) {
    results.push({
      id: 'post-prayer-tasbih-entry',
      category: 'adhkar',
      categoryLabel: 'السبحة الحرة',
      title: 'تسبيح بعد الصلاة التلقائي (٣٣–٣٣–٣٣–١) والسبحة الحرة',
      snippet: 'عدّاد تلقائي لدبر الصلوات ووضع ملء الشاشة دون النظر',
      destination: { tab: 'library', section: 'tasbih' },
      score: 92,
    });
  }

  // 6. Adab al-Muslim (17 chapters)
  for (const adab of ADAB_MUSLIM_ITEMS) {
    const score = scoreMatch(
      normQuery,
      adab.title,
      `${adab.summary} ${adab.practices.join(' ')} ${adab.evidence}`
    );
    if (score > 0) {
      results.push({
        id: `adab-${adab.id}`,
        category: 'adab',
        categoryLabel: 'آداب المسلم',
        title: adab.title,
        snippet: adab.summary,
        destination: {
          tab: 'knowledge',
          section: 'adab',
          adabCategory: adab.category,
        },
        score: score + 4,
      });
    }
  }

  // 7. Hadith Qudsi, Riyad & Shamail (32 items)
  for (const gem of HADITH_GEMS_ITEMS) {
    const score = scoreMatch(
      normQuery,
      gem.title,
      `${gem.topic} ${gem.arabicText} ${gem.explanation}`
    );
    if (score > 0) {
      results.push({
        id: `gem-${gem.id}`,
        category: 'gems',
        categoryLabel:
          gem.shelf === 'qudsi'
            ? 'أحاديث قدسية'
            : gem.shelf === 'riyad'
              ? 'رياض الصالحين'
              : 'الشمائل المحمدية',
        title: gem.title,
        snippet: `${gem.topic} · ${gem.source}`,
        destination: {
          tab: 'knowledge',
          section: 'gems',
          gemShelf: gem.shelf,
        },
        score: score + 4,
      });
    }
  }

  // 8. Q&A Bank (104 questions)
  for (const qa of ISLAMIC_QA_BANK) {
    const score = scoreMatch(
      normQuery,
      qa.question,
      `${qa.shortAnswer} ${qa.detailedAnswer} ${qa.evidence}`
    );
    if (score > 0) {
      results.push({
        id: `qa-${qa.id}`,
        category: 'qa',
        categoryLabel: 'سؤال وجواب',
        title: qa.question,
        snippet: qa.shortAnswer,
        destination: { tab: 'knowledge', section: 'qa', qaQuery: rawQuery.trim() },
        score: score + 3,
      });
    }
  }

  // 9. Heart Pharmacy (10 emotional states)
  for (const remedy of HEART_REMEDIES) {
    const score = scoreMatch(
      normQuery,
      remedy.label,
      `${remedy.shortLabel} ${remedy.empathyLine} ${remedy.dua} ${remedy.allahName}`
    );
    if (score > 0) {
      results.push({
        id: `heart-${remedy.id}`,
        category: 'heart',
        categoryLabel: 'صيدلية القلوب',
        title: `عندما تشعر بأنك: ${remedy.label}`,
        snippet: remedy.empathyLine,
        destination: {
          tab: 'record',
          toolsSection: 'heart_daily',
          heartStateId: remedy.id,
        },
        score: score + 3,
      });
    }
  }

  // 10. Adhkar (95+ items)
  for (const dhikr of ADHKAR_ITEMS) {
    const dhikrTitle = dhikr.title ?? dhikr.text.slice(0, 45);
    const score = scoreMatch(
      normQuery,
      dhikrTitle,
      `${dhikr.text} ${dhikr.virtue ?? ''}`
    );
    if (score > 0) {
      results.push({
        id: `dhikr-${dhikr.id}`,
        category: 'adhkar',
        categoryLabel: 'الأذكار اليومية',
        title: dhikrTitle,
        snippet: dhikr.text.slice(0, 90),
        destination: {
          tab: 'library',
          section: 'adhkar',
          category: dhikr.category,
          searchQuery: rawQuery.trim(),
        },
        score,
      });
    }
  }

  // 11. Curated Duas
  for (const dua of CURATED_DUAS) {
    const score = scoreMatch(
      normQuery,
      dua.title,
      `${dua.text} ${dua.source ?? ''}`
    );
    if (score > 0) {
      results.push({
        id: `dua-${dua.id}`,
        category: 'duas',
        categoryLabel: 'الأدعية المأثورة',
        title: dua.title,
        snippet: dua.text.slice(0, 90),
        destination: { tab: 'duas' },
        score: score - 1,
      });
    }
  }

  // 12. Nawawi 42 Hadiths
  for (const h of NAWAWI_HADITHS) {
    const score = scoreMatch(
      normQuery,
      h.title,
      `${h.text} ${h.explanation} ${h.narrator}`
    );
    if (score > 0) {
      results.push({
        id: `nawawi-${h.number}`,
        category: 'nawawi',
        categoryLabel: 'الأربعون النووية',
        title: `الحديث ${h.number}: ${h.title}`,
        snippet: h.explanation.slice(0, 95),
        destination: { tab: 'knowledge', section: 'nawawi' },
        score: score - 2,
      });
    }
  }

  // 13. Stories (20 stories)
  for (const st of INSPIRING_STORIES) {
    const score = scoreMatch(
      normQuery,
      `${st.name} — ${st.title}`,
      `${st.story} ${st.memorableQuote}`
    );
    if (score > 0) {
      results.push({
        id: `story-${st.id}`,
        category: 'stories',
        categoryLabel: 'قصص وقدوات',
        title: `${st.name} — ${st.title}`,
        snippet: st.eraOrTitle,
        destination: { tab: 'knowledge', section: 'stories' },
        score: score - 2,
      });
    }
  }

  // 14. Forgotten Sunnahs (30 sunnahs)
  for (const s of FORGOTTEN_SUNNAHS) {
    const score = scoreMatch(
      normQuery,
      `سنة مهجورة ${s.title}`,
      `${s.category} ${s.howTo} ${s.evidence} السنن المهجورة`
    );
    if (score > 0) {
      results.push({
        id: `sunnah-${s.id}`,
        category: 'sunnah',
        categoryLabel: 'السنن المهجورة',
        title: s.title,
        snippet: `${s.category} · ${s.howTo.slice(0, 75)}`,
        destination: {
          tab: 'knowledge',
          section: 'seerah_sunnah',
          seerahSubTab: 'sunnahs',
        },
        score: score + 4,
      });
    }
  }

  // 15. Seerah Timeline Milestones (16)
  for (const m of SEERAH_TIMELINE) {
    const score = scoreMatch(
      normQuery,
      `السيرة النبوية ${m.title}`,
      `${m.dateLabel} ${m.era} ${m.summary} ${m.lesson}`
    );
    if (score > 0) {
      results.push({
        id: `seerah-${m.id}`,
        category: 'seerah',
        categoryLabel: 'الخط الزمني للسيرة',
        title: `${m.title} (${m.dateLabel})`,
        snippet: m.summary.slice(0, 90),
        destination: {
          tab: 'knowledge',
          section: 'seerah_sunnah',
          seerahSubTab: 'timeline',
        },
        score: score + 3,
      });
    }
  }

  // 16. Kaffarah & Fidyah Guides
  for (const k of KAFFARAH_GUIDES) {
    const score = scoreMatch(
      normQuery,
      k.title,
      `${k.trigger} ${k.orderOfObligation.join(' ')} ${k.evidence} الكفارات والفدية`
    );
    if (score > 0) {
      results.push({
        id: `kaffarah-${k.id}`,
        category: 'kaffarah',
        categoryLabel: 'الكفارات والفدية',
        title: k.title,
        snippet: k.trigger,
        destination: {
          tab: 'knowledge',
          section: 'worship',
          guideId: 'kaffarah_fidyah',
        },
        score: score + 6,
      });
    }
  }

  // 17. Blessed Times of Dua Answering
  for (const t of DUA_ANSWER_TIMES) {
    const score = scoreMatch(
      normQuery,
      `أوقات إجابة الدعاء ${t.title}`,
      `${t.timingBadge} ${t.virtue} ${t.practicalTip} ${t.duas.map((d) => d.text).join(' ')}`
    );
    if (score > 0) {
      results.push({
        id: `duatime-${t.id}`,
        category: 'duas',
        categoryLabel: 'أوقات الإجابة',
        title: t.title,
        snippet: t.timingBadge,
        destination: { tab: 'duas', section: 'times' },
        score: score + 3,
      });
    }
  }

  // 18. Mushaf Reference (Gharib Quran, Waqf Signs, Tajweed)
  for (const g of GHARIB_QURAN_GLOSSARY) {
    const score = scoreMatch(
      normQuery,
      `غريب القرآن ${g.word}`,
      `${g.meaning} ${g.surahRef}`
    );
    if (score > 0) {
      results.push({
        id: `gharib-${g.id}`,
        category: 'mushaf_ref',
        categoryLabel: 'غريب القرآن',
        title: `معنى «${g.word}» (${g.surahRef})`,
        snippet: g.meaning,
        destination: { tab: 'quran' },
        score: score + 2,
      });
    }
  }

  for (const w of WAQF_SIGNS) {
    const score = scoreMatch(
      normQuery,
      `علامات الوقف ${w.name}`,
      `${w.rule} ${w.meaning} ${w.example}`
    );
    if (score > 0) {
      results.push({
        id: `waqf-${w.id}`,
        category: 'mushaf_ref',
        categoryLabel: 'علامات الوقف',
        title: `علامة الوقف (${w.symbol}) — ${w.name}`,
        snippet: w.rule,
        destination: { tab: 'quran' },
        score: score + 2,
      });
    }
  }

  for (const tj of TAJWEED_ESSENTIALS) {
    const score = scoreMatch(
      normQuery,
      `أحكام التجويد ${tj.title}`,
      `${tj.summary} ${tj.example}`
    );
    if (score > 0) {
      results.push({
        id: `tajweed-${tj.id}`,
        category: 'mushaf_ref',
        categoryLabel: 'أحكام التجويد',
        title: tj.title,
        snippet: tj.summary,
        destination: { tab: 'quran' },
        score: score + 2,
      });
    }
  }

  // 19. Common Mistakes, Sharia Distinctions, Virtues, Major Sins, 25 Prophets & Mirath Simplifier
  for (const m of COMMON_MISTAKES_ITEMS) {
    const score = scoreMatch(
      normQuery,
      `خطأ شائع ${m.title}`,
      `${m.wrongPractice} ${m.correctPractice} ${m.evidence}`
    );
    if (score > 0) {
      results.push({
        id: `mistake-${m.id}`,
        category: 'lessons',
        categoryLabel: 'تصحيح الأخطاء الشائعة',
        title: m.title,
        snippet: m.correctPractice.slice(0, 90),
        destination: {
          tab: 'knowledge',
          section: 'encyclopedia',
          encyclopediaSubTab: 'mistakes',
        },
        score: score + 5,
      });
    }
  }

  for (const d of SHARIA_DISTINCTIONS) {
    const score = scoreMatch(
      normQuery,
      d.title,
      `${d.termA} ${d.definitionA} ${d.termB} ${d.definitionB} الفروق الشرعية`
    );
    if (score > 0) {
      results.push({
        id: `distinction-${d.id}`,
        category: 'lessons',
        categoryLabel: 'الفروق الشرعية',
        title: d.title,
        snippet: d.practicalExample.slice(0, 90),
        destination: {
          tab: 'knowledge',
          section: 'encyclopedia',
          encyclopediaSubTab: 'distinctions',
        },
        score: score + 5,
      });
    }
  }

  for (const v of VIRTUES_OF_DEEDS) {
    const score = scoreMatch(
      normQuery,
      v.deed,
      `${v.reward} ${v.evidence} فضائل الاعمال`
    );
    if (score > 0) {
      results.push({
        id: `virtue-${v.id}`,
        category: 'lessons',
        categoryLabel: 'فضائل الأعمال',
        title: v.deed,
        snippet: v.reward,
        destination: {
          tab: 'knowledge',
          section: 'encyclopedia',
          encyclopediaSubTab: 'virtues',
        },
        score: score + 4,
      });
    }
  }

  for (const ms of MAJOR_SINS_WARNING) {
    const score = scoreMatch(
      normQuery,
      ms.title,
      `${ms.definition} ${ms.preventionAndRepentance} الكبائر`
    );
    if (score > 0) {
      results.push({
        id: `majorsin-${ms.id}`,
        category: 'lessons',
        categoryLabel: 'التحذير من الكبائر',
        title: ms.title,
        snippet: ms.definition,
        destination: {
          tab: 'knowledge',
          section: 'encyclopedia',
          encyclopediaSubTab: 'major_sins',
        },
        score: score + 4,
      });
    }
  }

  if (
    scoreMatch(
      normQuery,
      'مبسط المواريث والوصية الفروض الستة',
      'الميراث المواريث التركة الورثة الوصية الثلث'
    ) > 0
  ) {
    results.push({
      id: 'mirath-simplifier',
      category: 'worship',
      categoryLabel: 'مُبسِّط المواريث',
      title: 'مُبسِّط الأنصبة الأساسية للميراث والفروض الستة',
      snippet: 'حاسبة تعليمية للأسرة المباشرة + جدول الفروض القرآنية',
      destination: {
        tab: 'knowledge',
        section: 'encyclopedia',
        encyclopediaSubTab: 'mirath',
      },
      score: 95,
    });
  }

  for (const p of TWENTY_FIVE_PROPHETS) {
    const score = scoreMatch(
      normQuery,
      `النبي ${p.name}`,
      `${p.title} ${p.peopleOrPlace} ${p.coreLesson}`
    );
    if (score > 0) {
      results.push({
        id: `prophet25-${p.number}`,
        category: 'stories',
        categoryLabel: 'الأنبياء الـ ٢٥',
        title: `${p.name} — ${p.title}`,
        snippet: p.coreLesson,
        destination: { tab: 'knowledge', section: 'stories' },
        score: score + 1,
      });
    }
  }

  // 20. Targeted Ruqyah Programs, Shifa/Sakinah Ayahs, Interactive Istikhara & 99 Names Dua Builder
  for (const prog of RUQYAH_TARGETED_PROGRAMS) {
    const score = scoreMatch(
      normQuery,
      `رقية ${prog.title}`,
      `${prog.focus} ${prog.durationLabel} ${prog.steps.join(' ')}`
    );
    if (score > 0) {
      results.push({
        id: `ruqyah-prog-${prog.id}`,
        category: 'ruqyah',
        categoryLabel: 'برامج الرقية الشرعية',
        title: prog.title,
        snippet: prog.focus,
        destination: { tab: 'library', section: 'ruqyah' },
        score: score + 6,
      });
    }
  }

  const section3Highlights: Array<{
    id: string;
    category: GlobalSearchCategory;
    categoryLabel: string;
    title: string;
    keywords: string;
    snippet: string;
    destination: GlobalSearchDestination;
  }> = [
    {
      id: 'ruqyah-shifa-ayahs',
      category: 'ruqyah',
      categoryLabel: 'الرقية الشرعية',
      title: 'آيات الشفاء الست بالصوت والترديد',
      keywords: 'آيات الشفاء الست رقية المرض الشفاء ويشف صدور قوم مؤمنين',
      snippet: 'الآيات الست التي ورد فيها ذكر الشفاء في القرآن الكريم بالتلاوة الصوتية.',
      destination: { tab: 'library', section: 'ruqyah' },
    },
    {
      id: 'ruqyah-sakinah-ayahs',
      category: 'ruqyah',
      categoryLabel: 'الرقية الشرعية',
      title: 'آيات السكينة الست بالصوت والترديد',
      keywords: 'آيات السكينة الست الطمأنينة الهم القلق الوسواس هو الذي أنزل السكينة',
      snippet: 'الآيات الست التي ورد فيها إنزال السكينة والطمأنينة في القرآن الكريم.',
      destination: { tab: 'library', section: 'ruqyah' },
    },
    {
      id: 'istikhara-interactive-wizard',
      category: 'duas',
      categoryLabel: 'أوقات الإجابة والاستخارة',
      title: 'معالج صلاة الاستخارة التفاعلي وسجل الاستخارات',
      keywords: 'صلاة الاستخارة دعاء الاستخارة اللهم إني أستخيرك بعلمك سجل الاستخارات',
      snippet: 'اكتب الأمر الذي تستخير فيه ليُدمج في الدعاء النبوي الصحيح مع حفظ السجل.',
      destination: { tab: 'duas', section: 'times' },
    },
    {
      id: 'names-dua-builder',
      category: 'duas',
      categoryLabel: 'أسماء الله الحسنى',
      title: 'مُنشئ الدعاء بأسماء الله الحسنى وبطاقات الحفظ',
      keywords: 'منشئ الدعاء أسماء الله الحسنى 99 بطاقات الحفظ التفاعلية التوسل',
      snippet: 'اختر ١–٣ أسماء حسنى لحاجة قلبك وركّب دعاءً وفق آداب السنة واحفظه بدفترك.',
      destination: { tab: 'library', section: 'names' },
    },
  ];

  for (const h of section3Highlights) {
    const score = scoreMatch(normQuery, h.title, `${h.keywords} ${h.snippet}`);
    if (score > 0) {
      results.push({
        id: h.id,
        category: h.category,
        categoryLabel: h.categoryLabel,
        title: h.title,
        snippet: h.snippet,
        destination: h.destination,
        score: score + 7,
      });
    }
  }

  return results
    .sort((a, b) => b.score - a.score)
    .slice(0, maxResults);
}
