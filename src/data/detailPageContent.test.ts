import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALL_DETAIL_CONTENT,
  TOTAL_DETAIL_PAGES,
  findDetailContentById,
  findDetailContext,
  isKnownDetailId,
} from './detailPageContent';
import { allSidebarPages, isValidSidebarTarget } from './sidebarRegistry';

/** كل تفصيل بلا هدف في السجل يجب أن يصير صفحة كاملة — لا نسيان مسموح.
 *  التفاصيل ذات الـtarget تتوجَّه إلى صفحتها المستقلة القائمة فلا تحتاج محتوى مكررًا. */
const REGISTRY_DETAIL_IDS: string[] = allSidebarPages().flatMap((page) =>
  (page.details as readonly { id: string; target?: string }[])
    .filter((detail) => !detail.target)
    .map((detail) => detail.id)
);

test('target-bearing details always point to a real sidebar target', () => {
  for (const page of allSidebarPages()) {
    for (const detail of page.details as readonly { id: string; target?: string }[]) {
      if (detail.target) {
        assert.ok(
          isValidSidebarTarget(detail.target),
          `detail ${detail.id} carries an invalid target ${String(detail.target)}`
        );
      }
    }
  }
});

test('coverage is 1:1 — every registry detail has a page, no orphans', () => {
  const registrySet = new Set(REGISTRY_DETAIL_IDS);
  const contentSet = new Set(ALL_DETAIL_CONTENT.map((d) => d.id));
  assert.equal(
    ALL_DETAIL_CONTENT.length,
    REGISTRY_DETAIL_IDS.length,
    'content count must match registry details count'
  );
  for (const id of REGISTRY_DETAIL_IDS) {
    assert.ok(contentSet.has(id), `registry detail ${id} has no page content`);
  }
  for (const entry of ALL_DETAIL_CONTENT) {
    assert.ok(registrySet.has(entry.id), `orphan content ${entry.id}`);
  }
  assert.equal(TOTAL_DETAIL_PAGES, ALL_DETAIL_CONTENT.length);
});

test('content ids are unique and never collide with page ids', () => {
  const ids = ALL_DETAIL_CONTENT.map((d) => d.id);
  assert.equal(new Set(ids).size, ids.length);
  const pageIds = new Set(allSidebarPages().map((p) => p.id));
  for (const id of ids) {
    assert.ok(!pageIds.has(id), `detail id ${id} collides with a page id`);
  }
});

test('every page carries a rich honest Arabic body and three real tips', () => {
  for (const entry of ALL_DETAIL_CONTENT) {
    assert.ok(entry.bodyAr.length >= 140, `${entry.id} body too thin`);
    assert.equal(entry.tipsAr.length, 3, `${entry.id} must have exactly 3 tips`);
    for (const tip of entry.tipsAr) {
      assert.ok(tip.trim().length >= 15, `${entry.id} tip too thin`);
    }
    assert.ok(entry.actionLabelAr.trim(), `${entry.id} missing action label`);
    assert.ok(
      isValidSidebarTarget(entry.actionTarget),
      `${entry.id} has invalid action target`
    );
  }
});

test('related pages: exactly two, real, distinct, never self', () => {
  for (const entry of ALL_DETAIL_CONTENT) {
    assert.equal(
      entry.relatedDetailIds.length,
      2,
      `${entry.id} must relate to exactly 2 pages`
    );
    assert.ok(
      new Set(entry.relatedDetailIds).size === 2,
      `${entry.id} related ids must be distinct`
    );
    for (const relatedId of entry.relatedDetailIds) {
      assert.ok(
        isKnownDetailId(relatedId),
        `${entry.id} relates to unknown ${relatedId}`
      );
      assert.notEqual(relatedId, entry.id, `${entry.id} relates to itself`);
    }
  }
});

test('lookup helpers resolve the full context chain', () => {
  const context = findDetailContext('daily-wird-tahlil');
  assert.ok(context);
  assert.equal(context?.page.id, 'daily-wird');
  assert.equal(context?.chapter.id, 'daily-commitment');
  assert.equal(findDetailContentById('nonexistent'), null);
  assert.equal(findDetailContext('nonexistent'), null);
  assert.equal(isKnownDetailId('<script>'), false);
});
