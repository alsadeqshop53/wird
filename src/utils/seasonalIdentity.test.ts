import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveSeasonIdentity } from './seasonalIdentity';

const at = (iso: string) => new Date(`${iso}T12:00:00Z`);

test('resolveSeasonIdentity maps the sacred seasons of the Hijri year', () => {
  assert.equal(resolveSeasonIdentity(at('2026-02-20')).id, 'ramadan');
  assert.equal(resolveSeasonIdentity(at('2026-03-05')).id, 'ramadan');
  assert.equal(resolveSeasonIdentity(at('2026-03-10')).id, 'ramadan_last_ten');
  assert.equal(resolveSeasonIdentity(at('2026-03-22')).id, 'eid_al_fitr');
  assert.equal(resolveSeasonIdentity(at('2026-05-20')).id, 'dhul_hijjah_ten');
  assert.equal(resolveSeasonIdentity(at('2026-05-27')).id, 'eid_al_adha');
  assert.equal(resolveSeasonIdentity(at('2026-06-25')).id, 'ashura');
  assert.equal(resolveSeasonIdentity(at('2026-08-26')).id, 'white_days');
  assert.equal(resolveSeasonIdentity(at('2026-12-25')).id, 'rajab');
  assert.equal(resolveSeasonIdentity(at('2026-02-14')).id, 'shaban');
  assert.equal(resolveSeasonIdentity(at('2026-11-10')).id, 'normal');
});

test('active seasons always carry a warm Arabic label and a valid accent color', () => {
  for (const iso of ['2026-02-20', '2026-03-10', '2026-05-27', '2026-12-25']) {
    const season = resolveSeasonIdentity(at(iso));
    assert.ok(season.labelAr.length > 0, `label missing for ${iso}`);
    assert.ok(season.hintAr.length > 0, `hint missing for ${iso}`);
    assert.match(season.accentHex, /^#[0-9A-Fa-f]{6}$/);
  }
  const normal = resolveSeasonIdentity(at('2026-11-10'));
  assert.equal(normal.labelAr, '');
  assert.equal(normal.id, 'normal');
});

test('resolveSeasonIdentity survives invalid dates safely', () => {
  assert.equal(resolveSeasonIdentity(new Date('not-a-date')).id, 'normal');
});
