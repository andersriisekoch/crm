/* Holdout test planner: the calculations. No dependency, no network access.
 * Works in a browser (window.HoldoutPlanner) and in Node (require). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.HoldoutPlanner = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // Two-sided confidence and power, as normal quantiles.
  var CONFIDENCE = { 90: 1.6448536, 95: 1.9599640 };
  var POWER = { 80: 0.8416212, 90: 1.2815516 };
  var SHARES = [0.05, 0.1, 0.2, 0.3, 0.5];
  var SPLIT_LIMIT = 3.2905267; // p < 0.001
  var FEW = 10;

  /** People needed in total to detect a change from `base` to `base * (1 + lift)`.
   * Two-proportion z-test with groups of unequal size (Fleiss, without continuity correction). */
  function peopleNeeded(o) {
    var p1 = o.base, p2 = o.base * (1 + o.lift), h = o.share;
    if (!(p1 > 0 && p1 < 1 && p2 > 0 && p2 <= 1 && h > 0 && h < 1) || p1 === p2) return null;
    var k = (1 - h) / h; // people messaged for each person held out
    var mean = (p1 + k * p2) / (1 + k);
    var root = CONFIDENCE[o.confidence] * Math.sqrt(mean * (1 - mean) * (1 + 1 / k)) +
      POWER[o.power] * Math.sqrt(p1 * (1 - p1) + p2 * (1 - p2) / k);
    var held = Math.ceil(root * root / ((p2 - p1) * (p2 - p1)));
    var messaged = Math.ceil(held * k - 1e-9);
    return { held: held, messaged: messaged, total: held + messaged };
  }

  /** Smallest lift that `people` can detect, or null if it would have to more than double conversions. */
  function smallestLift(o, people) {
    var low = 0, high = Math.min(1, 1 / o.base - 1);
    var enough = function (lift) {
      var n = peopleNeeded({ base: o.base, lift: lift, share: o.share, confidence: o.confidence, power: o.power });
      return n && n.total <= people;
    };
    if (!enough(high)) return null;
    for (var i = 0; i < 60; i++) { var mid = (low + high) / 2; if (enough(mid)) high = mid; else low = mid; }
    return high;
  }

  /** Plans a test. mode 'campaign': `people` is the audience. mode 'flow': `people` is how many enter each week. */
  function plan(o) {
    var need = peopleNeeded(o);
    if (!need || !(o.people > 0)) return null;
    var row = function (share) {
      var at = { base: o.base, lift: o.lift, share: share, confidence: o.confidence, power: o.power };
      var n = peopleNeeded(at);
      return o.mode === 'flow'
        ? { share: share, need: n, weeks: Math.ceil(n.total / o.people) }
        : { share: share, need: n, smallest: smallestLift(at, o.people), enough: n.total <= o.people };
    };
    var shares = SHARES.concat(SHARES.indexOf(o.share) < 0 ? [o.share] : []).sort(function (a, b) { return a - b; });
    var chosen = row(o.share);
    // Conversions given up by not messaging the holdout, if the lift is real.
    chosen.heldOut = o.mode === 'flow' ? need.held : Math.round(o.people * o.share);
    chosen.givenUp = chosen.heldOut * o.base * o.lift;
    chosen.rows = shares.map(row);
    return chosen;
  }

  /** Wilson score interval for one proportion. */
  function wilson(x, n, z) {
    var p = x / n, a = z * z / n;
    var mid = (p + a / 2) / (1 + a), half = z * Math.sqrt(p * (1 - p) / n + a / (4 * n)) / (1 + a);
    return [Math.max(0, mid - half), Math.min(1, mid + half)];
  }

  /** Reads a finished test. The range is the Newcombe score interval for a difference of two proportions. */
  function read(o) {
    var whole = [o.messaged, o.held, o.messagedConversions, o.heldConversions];
    if (!whole.every(function (v) { return v >= 0 && Math.floor(v) === v; })) return { error: 'numbers' };
    if (!o.messaged || !o.held) return { error: 'empty' };
    if (o.messagedConversions > o.messaged || o.heldConversions > o.held) return { error: 'too_many' };
    var z = CONFIDENCE[o.confidence];
    var p2 = o.messagedConversions / o.messaged, p1 = o.heldConversions / o.held, d = p2 - p1;
    var w2 = wilson(o.messagedConversions, o.messaged, z), w1 = wilson(o.heldConversions, o.held, z);
    var low = d - Math.sqrt(Math.pow(p2 - w2[0], 2) + Math.pow(w1[1] - p1, 2));
    var high = d + Math.sqrt(Math.pow(w2[1] - p2, 2) + Math.pow(p1 - w1[0], 2));
    var out = {
      messagedRate: p2, heldRate: p1, difference: d, low: low, high: high,
      lift: p1 > 0 ? d / p1 : null,
      caused: d * o.messaged, causedLow: low * o.messaged, causedHigh: high * o.messaged,
      verdict: low > 0 ? 'positive' : high < 0 ? 'negative' : 'unclear',
      few: Math.min(o.messagedConversions, o.heldConversions) < FEW
    };
    if (o.share > 0 && o.share < 1) {
      var n = o.messaged + o.held;
      out.splitOff = Math.abs(o.held - n * o.share) / Math.sqrt(n * o.share * (1 - o.share)) > SPLIT_LIMIT;
    }
    return out;
  }

  return { peopleNeeded: peopleNeeded, smallestLift: smallestLift, plan: plan, read: read, wilson: wilson, SHARES: SHARES };
});
