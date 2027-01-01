import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SIDEBAR_CHAPTERS,
  allSidebarPages,
  findSidebarPage,
  formatHijriTodayAr,
  isValidSidebarTarget,
} from './sidebarRegistry';

test('chapter and page ids are unique across the whole registry', () => {
  const chapterIds = SIDEBAR_CHAPTERS.map((c) => c.id);
  assert.equal(new Set(chapterIds).size, chapterIds.length);
  const pageIds = allSidebarPages().map((p) => p.id);
  assert.equal(new Set(pageIds).size, pageIds.length);
});

test('every page is complete: Arabic copy, valid target, real destination', () => {
  for (const chapter of SIDEBAR_CHAPTERS) {
    assert.ok(chapter.titleAr.trim());
    assert.ok(chapter.subtitleAr.trim());
    for (const page of chapter.pages) {
      assert.ok(page.titleAr.trim(), `page ${page.id} missing titleAr`);
      assert.ok(page.subtitleAr.trim(), `page ${page.id} missing subtitleAr`);
      assert.ok(
        isValidSidebarTarget(page.target),
        `page ${page.id} has invalid target`
      );
      for (const detail of page.details) {
        assert.ok(detail.titleAr.trim());
        assert.ok(detail.subtitleAr.trim());
      }
    }
  }
});

test('registry covers the six real tabs plus the live overlays', () => {
  const targets = new Set(allSidebarPages().map((p) => p.target));
  for (const tab of ['today', 'quran', 'library', 'duas', 'knowledge', 'record']) {
    assert.ok(targets.has(tab as never), `tab ${tab} not reachable from sidebar`);
  }
  assert.ok(targets.has('radio'));
  assert.ok(targets.has('khushu'));
  assert.ok(targets.has('search'));
  assert.ok(targets.has('quick-access'));
});

test('findSidebarPage resolves known ids and rejects everything else', () => {
  assert.equal(findSidebarPage('daily-wird')?.titleAr, 'وِرد اليوم — البوابة');
  assert.equal(findSidebarPage('nonexistent'), null);
  assert.equal(findSidebarPage(''), null);
  assert.equal(findSidebarPage('<script>'), null);
});

test('hijri formatter never throws and returns Arabic when available', () => {
  const result = formatHijriTodayAr(new Date('2026-12-26T12:00:00Z'));
  assert.equal(typeof result, 'string');
  assert.ok(result.length > 0);
});
