import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CUSTOM_SHARE_URL_STORAGE_KEY,
  isTemporaryPreviewHost,
  sanitizeShareText,
  normalizeShareUrl,
  resolveEffectiveShareUrl,
  buildWhatsAppShareUrl,
  buildAppGiftShareMessage,
  formatDailyCardForShare,
  formatAyahForShare,
  formatDuaOrDhikrForShare,
  formatKnowledgeLessonForShare,
  formatKnowledgeQaForShare,
} from './shareUtils';

test('temporary preview hosts detected exactly, production host passes', () => {
  assert.equal(isTemporaryPreviewHost('localhost'), true);
  assert.equal(isTemporaryPreviewHost('127.0.0.1'), true);
  assert.equal(isTemporaryPreviewHost('ais-dev-abc123'), true);
  assert.equal(isTemporaryPreviewHost('ais-pre-xyz'), true);
  assert.equal(isTemporaryPreviewHost('worker.run.app'), true);
  assert.equal(isTemporaryPreviewHost('wirddaily.pages.dev'), false);
  assert.equal(isTemporaryPreviewHost('alsadeqshop53.github.io'), false);
  assert.equal(isTemporaryPreviewHost(''), false);
});

test('sanitizeShareText: bidi spoofing, control chars, newline injection all neutralized', () => {
  assert.equal(sanitizeShareText('نص نظيف'), 'نص نظيف');
  // رموز التحكم والأسطر تتحول لمسافة واحدة
  assert.equal(sanitizeShareText('أ\u0000ب\n\nج\tد'), 'أ ب ج د');
  // انتحال الاتجاه RTL/LR يُزال جذريًا
  assert.equal(sanitizeShareText('س\u202Eلام'), 'سلام');
  assert.equal(sanitizeShareText('س\u2066لام\u2069'), 'سلام');
  // سقف الطول يُحترم
  const long = 'ا'.repeat(300);
  assert.equal(sanitizeShareText(long).length, 200);
  assert.equal(sanitizeShareText('   '), '');
});

test('normalizeShareUrl accepts http(s) and bare domains, rejects schemes and junk', () => {
  assert.equal(normalizeShareUrl('https://wirddaily.pages.dev'), 'https://wirddaily.pages.dev');
  assert.equal(normalizeShareUrl('http://example.com/path'), 'http://example.com/path');
  assert.equal(normalizeShareUrl('wirddaily.pages.dev/app'), 'https://wirddaily.pages.dev/app');
  assert.equal(normalizeShareUrl('javascript:alert(1)'), '');
  assert.equal(normalizeShareUrl('not a url'), '');
  assert.equal(normalizeShareUrl('   '), '');
});

test('resolveEffectiveShareUrl priority: custom > env > origin', () => {
  assert.equal(
    resolveEffectiveShareUrl({
      customUrl: 'my-link.com',
      envUrl: 'https://env.example',
      windowOrigin: 'https://origin.example',
    }),
    'https://my-link.com'
  );
  assert.equal(
    resolveEffectiveShareUrl({
      envUrl: 'https://env.example',
      windowOrigin: 'https://origin.example',
    }),
    'https://env.example'
  );
  assert.equal(resolveEffectiveShareUrl({ windowOrigin: 'https://origin.example' }), 'https://origin.example');
  assert.equal(resolveEffectiveShareUrl({ windowOrigin: 'https://origin.example/' }), 'https://origin.example');
  assert.equal(resolveEffectiveShareUrl({ windowOrigin: 'https://origin.example', windowPathname: '/index.html' }), 'https://origin.example');
  assert.equal(resolveEffectiveShareUrl({ windowOrigin: 'https://origin.example', windowPathname: '/sub/' }), 'https://origin.example/sub/');
  assert.equal(resolveEffectiveShareUrl({}), '');
});

test('WhatsApp url builds a safely encoded wa.me link', () => {
  const url = buildWhatsAppShareUrl('نص عربي 🤍 & sign');
  assert.ok(url.startsWith('https://wa.me/?text='));
  const decoded = decodeURIComponent(url.replace('https://wa.me/?text=', ''));
  assert.equal(decoded, 'نص عربي 🤍 & sign');
});

test('gift message: recipient, note and url branches + sanitized injection', () => {
  const full = buildAppGiftShareMessage({
    recipientName: 'محمد',
    personalNote: 'يارب تنفعك',
    appUrl: 'https://wirddaily.pages.dev',
  });
  assert.ok(full.includes('هدية طيبة لـ محمد'));
  assert.ok(full.includes('💌 يارب تنفعك'));
  assert.ok(full.includes('https://wirddaily.pages.dev'));
  assert.ok(full.includes('ويكتب لنا ولكم الأجر'));

  const bare = buildAppGiftShareMessage({ appUrl: 'https://wirddaily.pages.dev' });
  assert.ok(bare.includes('هدية طيبة لك'));
  assert.ok(!bare.includes('💌'));

  // محاولة حقن أسطر داخل الملاحظة تُسطّح قبل البناء
  const injected = buildAppGiftShareMessage({
    personalNote: 'سطر\u202Eمزوّر\n\nآخر',
    appUrl: 'https://wirddaily.pages.dev',
  });
  assert.ok(injected.includes('💌 سطرمزوّر آخر'));
  assert.ok(!injected.includes('مزوّر\n'));
});

test('daily card share: ayah uses Quran brackets, others use quotes', () => {
  const ayah = formatDailyCardForShare({
    kind: 'ayah',
    text: 'إِنَّ مَعَ الْعُسْرِ يُسْرًا',
    source: 'الشرح ٦',
    reflection: 'بعد العسر فتحًا.',
  });
  assert.ok(ayah.includes('﴿إِنَّ مَعَ الْعُسْرِ يُسْرًا﴾'));
  assert.ok(ayah.includes('— الشرح ٦'));
  assert.ok(ayah.startsWith('🌿 آية للتدبّر'));

  const hadith = formatDailyCardForShare({
    kind: 'hadith',
    text: 'الطُّهور شطر الإيمان',
    source: 'مسلم',
    reflection: 'طهارة القلب قبل الجسد.',
  });
  assert.ok(hadith.includes('«الطُّهور شطر الإيمان»'));
  assert.ok(hadith.startsWith('🌿 حديث للعمل'));

  const badge = formatDailyCardForShare({
    kind: 'wisdom',
    badgeAr: 'حكمة اليوم',
    text: 'الصبر مفتاح الفرج',
    source: 'كتاب',
    reflection: 'ثبات.',
  });
  assert.ok(badge.startsWith('🌿 حكمة اليوم'));
});

test('ayah share: tafsir optional, structure stable', () => {
  const withTafsir = formatAyahForShare({
    surahTitle: 'سورة الشرح',
    ayahNumber: 6,
    verseText: 'إِنَّ مَعَ الْعُسْرِ يُسْرًا',
    tafsir: 'مع العسر يسرًا آخر.',
  });
  assert.ok(withTafsir.includes('📖 سورة الشرح — الآية (6)'));
  assert.ok(withTafsir.includes('✨ التفسير الميسّر:'));

  const noTafsir = formatAyahForShare({
    surahTitle: 'سورة الشرح',
    ayahNumber: 6,
    verseText: 'إِنَّ مَعَ الْعُسْرِ يُسْرًا',
  });
  assert.ok(!noTafsir.includes('التفسير الميسّر'));
  assert.ok(noTafsir.endsWith('من تطبيق «وِرد»'));
});

test('dua and knowledge formatters keep required labels and app signature', () => {
  const dua = formatDuaOrDhikrForShare({
    title: 'دعاء الكرب',
    text: '  لا إله إلا الله العظيم الحليم  ',
    sourceOrVirtue: 'صحيح البخاري',
  });
  assert.ok(dua.includes('🤲 دعاء الكرب'));
  assert.ok(dua.includes('لا إله إلا الله العظيم الحليم'));
  assert.ok(dua.includes('— صحيح البخاري'));

  const plain = formatDuaOrDhikrForShare({ text: 'سبحان الله' });
  assert.ok(plain.startsWith('سبحان الله'));
  assert.ok(!plain.includes('🤲'));

  const lesson = formatKnowledgeLessonForShare({
    title: 'أدخلوا السلام',
    summary: 'إفشاء السلام من الشعب.',
    evidence: 'حديث في مسلم',
    evidenceSource: 'صحيح مسلم',
    howToReply: 'رد السلام بمثله أو أفضل.',
  });
  assert.ok(lesson.includes('📚 أدخلوا السلام'));
  assert.ok(lesson.includes('✨ الدليل: حديث في مسلم (صحيح مسلم)'));
  assert.ok(lesson.includes('💬 كيف تردّ بحكمة:'));

  const qa = formatKnowledgeQaForShare({
    question: 'هل يجوز الجمع بين الصلاتين؟',
    shortAnswer: 'نعم في الأعراف المشروعة.',
    detailedAnswer: 'التفصيل في الكتب الفقهية.',
    evidence: 'حديث معاذ',
  });
  assert.ok(qa.includes('❓ س: هل يجوز الجمع بين الصلاتين؟'));
  assert.ok(qa.includes('✅ ج:'));
  assert.ok(qa.includes('📖 الدليل: حديث معاذ'));
  assert.ok(qa.endsWith('من «زاد العلم الشرعي» — وِرد'));
});
