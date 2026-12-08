import { test } from 'node:test';
import assert from 'node:assert/strict';
import { barHeights, change, pathOf, pickSaved, siteHome, siteLabel } from '../shared/format.js';

test('change: better and worse, the position the other way round, nothing before', () => {
  assert.deepEqual(change(120, 100), { text: '+20%', tone: 'success' });
  assert.deepEqual(change(80, 100), { text: '−20%', tone: 'destructive' });
  assert.deepEqual(change(4, 5, { lowerIsBetter: true }), { text: '−20%', tone: 'success' });
  assert.deepEqual(change(100, 100.2), { text: '0%', tone: 'muted' });
  assert.equal(change(5, 0), null);
});

test('barHeights: relative to the highest, small values still visible, zero stays zero', () => {
  assert.deepEqual(barHeights([{ v: 0 }, { v: 1 }, { v: 100 }], 'v'), [0, 2, 100]);
  assert.deepEqual(barHeights([{ v: 0 }], 'v'), [0]);
  assert.deepEqual(barHeights([], 'v'), []);
});

test('site labels and addresses', () => {
  assert.equal(siteLabel('sc-domain:x.nl'), 'x.nl');
  assert.equal(siteLabel('https://www.x.nl/'), 'www.x.nl');
  assert.equal(siteHome('sc-domain:x.nl'), 'https://x.nl/');
  assert.equal(siteHome('https://www.x.nl/'), 'https://www.x.nl/');
  assert.equal(pathOf('https://x.nl/blog/a?b=1'), '/blog/a?b=1');
  assert.equal(pathOf('not a url'), 'not a url');
});

test('pickSaved: the saved choice while it is there, else the first', () => {
  assert.equal(pickSaved(['a', 'b'], 'b'), 'b');
  assert.equal(pickSaved(['a', 'b'], 'c'), 'a');
  assert.equal(pickSaved([], 'c'), null);
});
