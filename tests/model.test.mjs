import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {validate, squaredDistance, recursive, optimal, receipt, initial, toggle, undo} from '../site/model.mjs';

const fixtures = JSON.parse(readFileSync(new URL('../site/scenarios.json', import.meta.url)));
const [wave, step, line] = fixtures;

function independentDistance(p, a, b) {
  const ux = b[0] - a[0];
  const uy = b[1] - a[1];
  const vx = p[0] - a[0];
  const vy = p[1] - a[1];
  const dot = ux * vx + uy * vy;
  const norm = ux * ux + uy * uy;
  if (norm === 0 || dot <= 0) return vx * vx + vy * vy;
  if (dot >= norm) return (p[0] - b[0]) ** 2 + (p[1] - b[1]) ** 2;
  return (ux * vy - uy * vx) ** 2 / norm;
}

function oracle(points, tolerance, pins) {
  let best = Infinity;
  let bestLists = [];
  for (let mask = 0; mask < 2 ** (points.length - 2); mask++) {
    const ids = [0];
    for (let i = 1; i < points.length - 1; i++) {
      if (mask & (1 << (i - 1))) ids.push(i);
    }
    ids.push(points.length - 1);
    if (ids.length > best || !pins.every(i => ids.includes(i))) continue;
    let valid = true;
    for (let j = 1; j < ids.length; j++) {
      for (let k = ids[j - 1] + 1; k < ids[j]; k++) {
        if (independentDistance(points[k], points[ids[j - 1]], points[ids[j]]) >
            tolerance * tolerance + 1e-9) valid = false;
      }
    }
    if (!valid) continue;
    if (ids.length < best) {
      best = ids.length;
      bestLists = [];
    }
    bestLists.push(ids);
  }
  bestLists.sort((a, b) => {
    for (let i = 0; i < a.length; i++) {
      if (a[i] !== b[i]) return a[i] - b[i];
    }
    return 0;
  });
  return bestLists[0];
}

test('three bounded invented fixtures', () => {
  assert.equal(fixtures.length, 3);
  fixtures.forEach(f => validate(f.points));
  assert.throws(() => validate([[1, 2]]));
  assert.throws(() => validate([[1, 2], [102, 4]]));
  assert.throws(() => validate([[1, 2], [2.5, 4]]));
});

test('independent exhaustive subsequence oracle across 54 fixture/tolerance/anchor combinations', () => {
  let checked = 0;
  for (const s of fixtures) {
    for (const t of [0, 2, 4, 7, 12, 20]) {
      for (const pins of [[], [3], [2, 6]]) {
        const exact = optimal(s.points, t, pins);
        const rdp = recursive(s.points, t, pins);
        assert.deepEqual(exact, oracle(s.points, t, pins));
        for (const result of [exact, rdp]) {
          assert.ok(pins.every(p => result.includes(p)));
          assert.ok(receipt(s.points, result).maxError <= t + 1e-7);
        }
        assert.ok(exact.length <= rdp.length);
        checked++;
      }
    }
  }
  assert.equal(checked, 54);
});

test('visible method difference and exact input-subsequence tie-break', () => {
  assert.equal(recursive(wave.points, 4).length, 9);
  assert.equal(optimal(wave.points, 4).length, 8);
  assert.deepEqual(optimal(step.points, 9), [0, 1, 9, 12]);
  assert.equal(recursive(step.points, 9).length, 6);
});

test('independent distance geometry including clamped projection and zero segment', () => {
  const examples = [
    [[5, 3], [0, 0], [10, 0]],
    [[-2, 3], [0, 0], [10, 0]],
    [[12, 3], [0, 0], [10, 0]],
    [[3, 4], [0, 0], [0, 0]],
    [[5, 1], [1, 2], [8, 4]]
  ];
  for (const [p, a, b] of examples) {
    assert.ok(Math.abs(squaredDistance(p, a, b) - independentDistance(p, a, b)) < 1e-9);
  }
  assert.equal(squaredDistance([5, 3], [0, 0], [10, 0]), 9);
  assert.equal(squaredDistance([3, 4], [0, 0], [0, 0]), 25);
});

test('collinear/repeated points and retained anchors at zero tolerance', () => {
  for (const method of [recursive, optimal]) {
    assert.deepEqual(method(line.points, 0), [0, 9]);
    assert.deepEqual(method(line.points, 0, [2, 3]), [0, 2, 3, 9]);
    assert.equal(receipt(line.points, [0, 9]).maxError, 0);
  }
});

test('tolerance monotonicity for exact optimum and receipt bounds', () => {
  for (const s of fixtures) {
    let previous = s.points.length;
    for (let t = 0; t <= 20; t++) {
      const result = optimal(s.points, t, [3]);
      assert.ok(result.length <= previous);
      const details = receipt(s.points, result);
      assert.equal(details.errors.length, s.points.length);
      assert.ok(result.every(i => details.errors[i] === 0));
      assert.ok(details.maxError <= t + 1e-7);
      previous = result.length;
    }
  }
});

test('immutable anchor toggle, undo and rejection', () => {
  const a = initial();
  const b = toggle(a, 3, wave.points);
  const c = toggle(b, 6, wave.points);
  assert.deepEqual(a.pins, []);
  assert.deepEqual(undo(c).pins, [3]);
  assert.equal(undo(c).previous, null);
  assert.throws(() => toggle(a, 0, wave.points));
  assert.throws(() => toggle(a, 12, wave.points));
  assert.throws(() => optimal(wave.points, 21));
  assert.throws(() => recursive(wave.points, 4, [3, 3]));
  assert.throws(() => receipt(wave.points, [0, 5, 3, 12]));
});

test('static local script, CSP, canonical and unknown route', () => {
  const html = readFileSync(new URL('../site/index.html', import.meta.url), 'utf8');
  assert.match(html, /connect-src 'self'/);
  assert.match(html, /rel="canonical"/);
  assert.match(html, /no actual map/i);
  assert.doesNotMatch(html, /<script[^>]+src="https?:/);
  assert.match(readFileSync(new URL('../site/404.html', import.meta.url), 'utf8'), /noindex/);
});
