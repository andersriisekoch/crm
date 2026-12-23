const test = require('node:test');
const assert = require('node:assert');
const P = require('../src/planner.js');
const near = (a, b, tol) => assert.ok(Math.abs(a - b) <= tol, `${a} is not within ${tol} of ${b}`);
const std = { confidence: 95, power: 80 };

// A small seeded generator, so the simulated tests give the same result every time.
function random(seed) {
  return () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function simulate({ base, lift, share, total, runs, seed }) {
  const r = random(seed), held = Math.round(total * share), messaged = total - held;
  const draw = (n, p) => { let x = 0; for (let i = 0; i < n; i++) if (r() < p) x++; return x; };
  let positive = 0, any = 0, covered = 0;
  for (let i = 0; i < runs; i++) {
    const out = P.read({ messaged, held, messagedConversions: draw(messaged, base * (1 + lift)), heldConversions: draw(held, base), confidence: 95 });
    if (out.verdict === 'positive') positive++;
    if (out.verdict !== 'unclear') any++;
    if (out.low <= base * lift && base * lift <= out.high) covered++;
  }
  return { positive: positive / runs, any: any / runs, covered: covered / runs };
}

test('equal groups match the textbook formula', () => {
  // 10% against 12%, 95% confidence, 80% power: worked out by hand from the formula.
  const n = P.peopleNeeded({ base: 0.1, lift: 0.2, share: 0.5, ...std });
  const m = 0.11, byHand = Math.pow(1.959964 * Math.sqrt(2 * m * (1 - m)) + 0.841621 * Math.sqrt(0.09 + 0.12 * 0.88), 2) / 0.0004;
  assert.equal(n.held, Math.ceil(byHand));
  assert.equal(n.messaged, n.held);
});

test('a smaller holdout needs more people in total, but fewer held out', () => {
  const at = (share) => P.peopleNeeded({ base: 0.03, lift: 0.1, share, ...std });
  assert.ok(at(0.1).total > at(0.5).total);
  assert.ok(at(0.1).held < at(0.5).held);
  near(at(0.1).held / at(0.1).total, 0.1, 0.001);
});

test('stricter settings and smaller lifts need more people', () => {
  const n = (x) => P.peopleNeeded({ base: 0.03, lift: 0.1, share: 0.2, ...std, ...x }).total;
  assert.ok(n({ confidence: 90 }) < n({}));
  assert.ok(n({ power: 90 }) > n({}));
  assert.ok(n({ lift: 0.05 }) > 3.5 * n({}));
});

test('impossible inputs give no plan', () => {
  assert.equal(P.peopleNeeded({ base: 0, lift: 0.1, share: 0.1, ...std }), null);
  assert.equal(P.peopleNeeded({ base: 0.8, lift: 0.5, share: 0.1, ...std }), null);
  assert.equal(P.peopleNeeded({ base: 0.1, lift: 0, share: 0.1, ...std }), null);
  assert.equal(P.plan({ mode: 'campaign', people: 0, base: 0.1, lift: 0.1, share: 0.1, ...std }), null);
});

test('the smallest lift is the one that needs exactly this audience', () => {
  const o = { base: 0.02, share: 0.1, ...std };
  const lift = P.smallestLift(o, 100000);
  near(P.peopleNeeded({ ...o, lift }).total, 100000, 20);
  assert.equal(P.smallestLift(o, 20), null);
});

test('campaign and flow plans', () => {
  const o = { base: 0.02, lift: 0.1, share: 0.1, ...std };
  const c = P.plan({ ...o, mode: 'campaign', people: 50000 });
  assert.equal(c.enough, false);
  assert.ok(c.smallest > 0.1);
  assert.equal(c.heldOut, 5000);
  near(c.givenUp, 10, 1e-9);
  assert.equal(c.rows.length, 5);
  const f = P.plan({ ...o, share: 0.15, mode: 'flow', people: 10000 });
  assert.equal(f.weeks, Math.ceil(f.need.total / 10000));
  assert.deepEqual(f.rows.map((r) => r.share), [0.05, 0.1, 0.15, 0.2, 0.3, 0.5]);
});

test('reading a result: known Newcombe example', () => {
  // Newcombe (1998), 56/70 against 48/80: difference 0.2, 95% interval 0.0524 to 0.3339.
  const r = P.read({ messaged: 70, messagedConversions: 56, held: 80, heldConversions: 48, confidence: 95 });
  near(r.difference, 0.2, 1e-9);
  near(r.low, 0.0524, 0.0001);
  near(r.high, 0.3339, 0.0001);
  assert.equal(r.verdict, 'positive');
  near(r.caused, 14, 1e-9);
});

test('unclear, negative, few conversions and wrong input', () => {
  const r = (a, b, c, d, more) => P.read({ messaged: a, messagedConversions: b, held: c, heldConversions: d, confidence: 95, ...more });
  assert.equal(r(9000, 180, 1000, 19).verdict, 'unclear');
  assert.equal(r(9000, 90, 1000, 40).verdict, 'negative');
  assert.equal(r(900, 9, 100, 0).lift, null);
  assert.equal(r(900, 9, 100, 0).few, true);
  assert.equal(r(10, 11, 10, 1).error, 'too_many');
  assert.equal(r(0, 0, 10, 1).error, 'empty');
  assert.equal(r(10, 1.5, 10, 1).error, 'numbers');
  assert.equal(r(NaN, 1, 10, 1).error, 'numbers');
});

test('a split far from the plan is flagged', () => {
  const r = (held) => P.read({ messaged: 100000 - held, messagedConversions: 2000, held, heldConversions: 180, confidence: 95, share: 0.1 }).splitOff;
  assert.equal(r(10050), false);
  assert.equal(r(9500), true);
});

test('simulated tests of the planned size find the lift about 80% of the time', () => {
  for (const share of [0.1, 0.5]) {
    const { total } = P.peopleNeeded({ base: 0.05, lift: 0.3, share, ...std });
    const s = simulate({ base: 0.05, lift: 0.3, share, total, runs: 3000, seed: 7 });
    near(s.positive, 0.8, 0.035);
    near(s.covered, 0.95, 0.015);
  }
});

test('simulated tests with no real effect give a false alarm about 5% of the time', () => {
  const s = simulate({ base: 0.05, lift: 0, share: 0.1, total: 10000, runs: 3000, seed: 11 });
  near(s.any, 0.05, 0.015);
});

test('both languages have the same text keys and no long dashes', () => {
  const S = require('../src/strings.js');
  const keys = (o, p = '') => Object.entries(o).flatMap(([k, v]) => (typeof v === 'object' ? keys(v, p + k + '.') : [p + k])).sort();
  assert.deepEqual(keys(S.en), keys(S.fr));
  assert.doesNotMatch(JSON.stringify(S), /\u2014/);
});
