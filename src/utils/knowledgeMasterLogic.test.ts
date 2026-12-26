import test from 'node:test';
import assert from 'node:assert/strict';
import {
  KNOWLEDGE_LESSONS,
  KNOWLEDGE_TRACKS,
} from '../data/islamicKnowledgeLessons';
import {
  ISLAMIC_QA_BANK,
  KNOWLEDGE_QUIZ_QUESTIONS,
  QA_CATEGORIES,
} from '../data/islamicKnowledgeQAAndQuiz';
import {
  COMMON_MISTAKES_ITEMS,
  MAJOR_SINS_WARNING,
  SHARIA_DISTINCTIONS,
  VIRTUES_OF_DEEDS,
} from '../data/knowledgeEncyclopediaData';
import {
  INSPIRING_STORIES,
  TWENTY_FIVE_PROPHETS,
} from '../data/prophetsAndCompanionsData';
import { WORSHIP_GUIDES } from '../data/worshipGuideData';
import {
  calculateBasicInheritance,
  getDailyKnowledgeWird,
  searchKnowledgeInternal,
} from './knowledgeMasterLogic';
import { parseAndValidateBackupPayload } from './wirdLogic';

test('All 7 new Knowledge pillars meet completeness and data integrity counts', () => {
  assert.equal(KNOWLEDGE_TRACKS.length, 10);
  assert.equal(KNOWLEDGE_LESSONS.length, 68);
  assert.equal(WORSHIP_GUIDES.length, 19);
  assert.equal(QA_CATEGORIES.length, 9);
  assert.equal(ISLAMIC_QA_BANK.length, 104);
  assert.equal(KNOWLEDGE_QUIZ_QUESTIONS.length, 84);
  assert.equal(COMMON_MISTAKES_ITEMS.length, 24);
  assert.equal(SHARIA_DISTINCTIONS.length, 18);
  assert.equal(VIRTUES_OF_DEEDS.length, 20);
  assert.equal(MAJOR_SINS_WARNING.length, 16);
  assert.equal(TWENTY_FIVE_PROPHETS.length, 25);
  assert.equal(INSPIRING_STORIES.length, 44);

  // Verify unique IDs across newly added datasets
  assert.equal(
    new Set(KNOWLEDGE_LESSONS.map((l) => l.id)).size,
    KNOWLEDGE_LESSONS.length
  );
  assert.equal(
    new Set(ISLAMIC_QA_BANK.map((q) => q.id)).size,
    ISLAMIC_QA_BANK.length
  );
  assert.equal(
    new Set(KNOWLEDGE_QUIZ_QUESTIONS.map((q) => q.id)).size,
    KNOWLEDGE_QUIZ_QUESTIONS.length
  );
  assert.equal(
    new Set(COMMON_MISTAKES_ITEMS.map((m) => m.id)).size,
    COMMON_MISTAKES_ITEMS.length
  );
  assert.equal(
    new Set(SHARIA_DISTINCTIONS.map((d) => d.id)).size,
    SHARIA_DISTINCTIONS.length
  );
  assert.equal(
    new Set(VIRTUES_OF_DEEDS.map((v) => v.id)).size,
    VIRTUES_OF_DEEDS.length
  );
  assert.equal(
    new Set(MAJOR_SINS_WARNING.map((s) => s.id)).size,
    MAJOR_SINS_WARNING.length
  );
  assert.equal(
    new Set(INSPIRING_STORIES.map((s) => s.id)).size,
    INSPIRING_STORIES.length
  );

  // Verify all 5 story categories have entries
  for (const cat of [
    'prophets',
    'companions',
    'mothers_sahabiyat',
    'scholars_imams',
    'quran_parables',
  ] as const) {
    assert.ok(
      INSPIRING_STORIES.some((s) => s.category === cat),
      `Missing story category: ${cat}`
    );
  }
});

test('calculateBasicInheritance computes exact Quranic shares for wife + mother + 1 son + 1 daughter', () => {
  const res = calculateBasicInheritance({
    totalEstate: 120000,
    funeralAndDebts: 0,
    wasiyyahAmount: 0,
    spouse: 'wife',
    hasFather: false,
    hasMother: true,
    sonsCount: 1,
    daughtersCount: 1,
  });
  assert.equal(res.valid, true);
  assert.equal(res.hadAwl, false);
  assert.equal(res.distributableEstate, 120000);
  assert.equal(res.unallocatedRemainder, 0);

  const wife = res.shares.find((s) => s.heirLabel === 'الزوجة');
  const mother = res.shares.find((s) => s.heirLabel === 'الأم');
  const son = res.shares.find((s) => s.heirLabel === 'الابن');
  const daughter = res.shares.find((s) => s.heirLabel === 'البنت');

  assert.ok(wife && Math.abs(wife.amount - 15000) < 0.01);
  assert.ok(mother && Math.abs(mother.amount - 20000) < 0.01);
  // Remainder 85000 split 2:1 -> son = 56666.67, daughter = 28333.33
  assert.ok(son && Math.abs(son.amount - (85000 * 2) / 3) < 0.01);
  assert.ok(daughter && Math.abs(daughter.amount - 85000 / 3) < 0.01);
});

test('calculateBasicInheritance handles Awl proportional reduction accurately', () => {
  // Husband (1/4) + 2 Daughters (2/3) + Father (1/6) + Mother (1/6) = 15/12 -> Awl to 15
  const res = calculateBasicInheritance({
    totalEstate: 150000,
    funeralAndDebts: 0,
    wasiyyahAmount: 0,
    spouse: 'husband',
    hasFather: true,
    hasMother: true,
    sonsCount: 0,
    daughtersCount: 2,
  });
  assert.equal(res.valid, true);
  assert.equal(res.hadAwl, true);
  const totalDistributed = res.shares.reduce((sum, s) => sum + s.amount, 0);
  assert.ok(Math.abs(totalDistributed - 150000) < 0.01);

  const husband = res.shares.find((s) => s.heirLabel === 'الزوج');
  const daughters = res.shares.find((s) => s.heirLabel.startsWith('البنات'));
  assert.ok(husband && Math.abs(husband.amount - 30000) < 0.01);
  assert.ok(daughters && Math.abs(daughters.amount - 80000) < 0.01);
});

test('calculateBasicInheritance caps wasiyyah at 1/3 and handles debts >= totalEstate', () => {
  const capped = calculateBasicInheritance({
    totalEstate: 100000,
    funeralAndDebts: 10000,
    wasiyyahAmount: 50000, // exceeds 1/3 of 90000 (= 30000)
    spouse: 'none',
    hasFather: true,
    hasMother: false,
    sonsCount: 1,
    daughtersCount: 0,
  });
  assert.equal(capped.wasiyyahCapped, true);
  assert.equal(capped.appliedWasiyyah, 30000);
  assert.equal(capped.distributableEstate, 60000);

  const debtFull = calculateBasicInheritance({
    totalEstate: 50000,
    funeralAndDebts: 60000,
    wasiyyahAmount: 5000,
    spouse: 'wife',
    hasFather: false,
    hasMother: false,
    sonsCount: 1,
    daughtersCount: 0,
  });
  assert.equal(debtFull.valid, true);
  assert.equal(debtFull.distributableEstate, 0);
  assert.equal(debtFull.shares.length, 0);
});

test('getDailyKnowledgeWird is deterministic per date and returns complete items', () => {
  const w1 = getDailyKnowledgeWird('2026-12-20');
  const w2 = getDailyKnowledgeWird('2026-12-20');
  assert.equal(w1.lesson.id, w2.lesson.id);
  assert.equal(w1.hadith.number, w2.hadith.number);
  assert.equal(w1.sunnah.id, w2.sunnah.id);
  assert.equal(w1.mistake.id, w2.mistake.id);
  assert.ok(w1.lesson.title.length > 0);
  assert.ok(w1.mistake.correctPractice.length > 0);
});

test('searchKnowledgeInternal locates content across all new encyclopedia and track tabs', () => {
  const terms = ['التجويد', 'المواريث', 'العقبين', 'الغبطة', 'البخاري', 'يونس'];
  for (const term of terms) {
    const hits = searchKnowledgeInternal(term);
    assert.ok(hits.length > 0, `Expected search hits for "${term}"`);
  }
  const mirathHits = searchKnowledgeInternal('المواريث');
  assert.ok(
    mirathHits.some((h) => h.id === 'enc-mirath-tool' && h.encyclopediaSubTab === 'mirath'),
    'Expected interactive mirath tool hit for المواريث'
  );
});

test('parseAndValidateBackupPayload preserves practicedVirtueIds and lessonNotes', () => {
  const raw = JSON.stringify({
    version: 3,
    app: 'wird-ali',
    exportedAt: '2026-12-20T12:00:00Z',
    logs: {},
    settings: {},
    duaJournal: [],
    customDuas: [],
    favoriteDuaIds: [],
    bookmarks: {},
    knowledgeProgress: {
      completedLessonIds: ['qt-1'],
      bookmarkedQaIds: ['qa-65'],
      practicedVirtueIds: ['vd-1', 'vd-4'],
      lessonNotes: {
        'qt-1': 'فائدة مهمة حول أحكام النون الساكنة',
        'us-1': 'الضبط التام شرط في الحديث الصحيح',
      },
      totalQuizzesTaken: 1,
      bestQuizScorePct: 85,
      lastStudiedAt: '2026-12-20T12:00:00Z',
    },
  });

  const parsed = parseAndValidateBackupPayload(raw);
  assert.equal(parsed.ok, true);
  if (parsed.ok) {
    assert.deepEqual(parsed.data.knowledgeProgress?.practicedVirtueIds, [
      'vd-1',
      'vd-4',
    ]);
    assert.equal(
      parsed.data.knowledgeProgress?.lessonNotes?.['qt-1'],
      'فائدة مهمة حول أحكام النون الساكنة'
    );
    assert.equal(
      parsed.data.knowledgeProgress?.lessonNotes?.['us-1'],
      'الضبط التام شرط في الحديث الصحيح'
    );
  }
});
