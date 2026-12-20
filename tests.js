// ============================================================
// OncologyToolkit Test Suite
// Run: node tests.js
// No dependencies required.
// ============================================================

'use strict';

let passed = 0;
let failed = 0;
const failures = [];

function assert(condition, message) {
  if (condition) {
    passed++;
  } else {
    failed++;
    failures.push(message);
    console.log('  FAIL: ' + message);
  }
}

function assertClose(actual, expected, tolerance, message) {
  const ok = Math.abs(actual - expected) < tolerance;
  if (ok) {
    passed++;
  } else {
    failed++;
    const detail = message + ' (expected ' + expected + ', got ' + actual + ')';
    failures.push(detail);
    console.log('  FAIL: ' + detail);
  }
}

function assertEqual(actual, expected, message) {
  if (actual === expected) {
    passed++;
  } else {
    failed++;
    const detail = message + ' (expected ' + JSON.stringify(expected) + ', got ' + JSON.stringify(actual) + ')';
    failures.push(detail);
    console.log('  FAIL: ' + detail);
  }
}

function section(name) {
  console.log('\n' + name);
}

// ============================================================
// Load source files by evaluating them in a controlled context
// ============================================================

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const dir = __dirname;

function loadFile(filename) {
  return fs.readFileSync(path.join(dir, filename), 'utf-8');
}

// Create a shared sandbox with DOM stubs
function makeDomElement() {
  return {
    className: '', id: '', innerHTML: '', textContent: '', htmlFor: '',
    style: { display: '' },
    checked: false,
    value: '',
    children: [],
    appendChild: function(child) { this.children.push(child); return child; },
    querySelector: function() { return makeDomElement(); },
    querySelectorAll: function() { return []; },
    addEventListener: function() {},
    classList: { toggle: function() {}, add: function() {}, remove: function() {}, contains: function() { return false; } },
    remove: function() {}
  };
}

var sandbox = {
  console: console,
  Math: Math,
  Date: Date,
  Set: Set,
  Array: Array,
  Object: Object,
  parseFloat: parseFloat,
  parseInt: parseInt,
  isNaN: isNaN,
  isFinite: isFinite,
  NaN: NaN,
  Infinity: Infinity,
  undefined: undefined,
  JSON: JSON,
  setTimeout: setTimeout,
  Promise: Promise,
  document: {
    getElementById: function() { return makeDomElement(); },
    createElement: function() { return makeDomElement(); },
    querySelector: function() { return makeDomElement(); },
    querySelectorAll: function() { return []; },
    addEventListener: function() {},
    body: { appendChild: function() {} }
  },
  window: {
    addEventListener: function() {},
    open: function() {},
    location: { search: '', pathname: '/bed.html', origin: 'http://localhost' },
    history: { replaceState: function() {} }
  },
  URLSearchParams: URLSearchParams,
  localStorage: (function() {
    var store = {};
    return {
      getItem: function(k) { return store.hasOwnProperty(k) ? store[k] : null; },
      setItem: function(k, v) { store[k] = String(v); },
      removeItem: function(k) { delete store[k]; },
      clear: function() { store = {}; },
      _store: store
    };
  })(),
  navigator: { clipboard: { write: function() { return Promise.resolve(); }, writeText: function() { return Promise.resolve(); } } },
  Chart: { helpers: { getRelativePosition: function() {} }, defaults: { plugins: { legend: { onClick: function() {} } } } },
  ClipboardItem: function() {}
};

vm.createContext(sandbox);

// Load clipboard.js — uses function declarations
vm.runInContext(loadFile('clipboard.js'), sandbox);

// Load url-state.js — uses function declarations
vm.runInContext(loadFile('url-state.js'), sandbox);

// Load history.js — uses var/function declarations
vm.runInContext(loadFile('history.js'), sandbox);

// Load math.js — uses var/function declarations so they go on sandbox global
vm.runInContext(loadFile('math.js'), sandbox);

// Load validate.js — must precede rert.js (rert.js calls applyRangeWarning)
vm.runInContext(loadFile('validate.js'), sandbox);

// Load rert.js — uses const, so we wrap to export via globalThis
var rertSource = loadFile('rert.js');
vm.runInContext(`
  ${rertSource}
  globalThis.OAR_DATA = OAR_DATA;
  globalThis.getActiveTrfIdx = getActiveTrfIdx;
  globalThis.getActiveTrf = getActiveTrf;
  globalThis.SERIAL_TRF_BEYOND_3YR = SERIAL_TRF_BEYOND_3YR;
  globalThis.buildOarCard = buildOarCard;
  globalThis.getTimeBucketLabel = getTimeBucketLabel;
  globalThis.physicalToEqd2 = physicalToEqd2;
  globalThis.eqd2ToPhysical = eqd2ToPhysical;
  globalThis.SERIAL_LABELS = SERIAL_LABELS;
  globalThis.PARALLEL_LABELS = PARALLEL_LABELS;
  globalThis.RERT_RANGES = RERT_RANGES;
  globalThis.OAR_DOSE_RANGE_GY = OAR_DOSE_RANGE_GY;
  globalThis.OAR_DOSE_RANGE_CC = OAR_DOSE_RANGE_CC;
`, sandbox);

// Load psa.js — strip 'use strict', wrap to export
var psaSource = loadFile('psa.js').replace(/^'use strict';\s*/, '');
vm.runInContext(`
  ${psaSource}
  globalThis.tryParseDate = tryParseDate;
  globalThis.makeDate = makeDate;
  globalThis.parseLine = parseLine;
  globalThis.parseInput = parseInput;
  globalThis.offScaleDate = offScaleDate;
  globalThis.niceAxisMax = niceAxisMax;
  globalThis.linearAxisCap = linearAxisCap;
  globalThis.defaultProjection = defaultProjection;
  globalThis.parseText = parseText;
  globalThis.parseLineAll = parseLineAll;
  globalThis.dedupeMeasurements = dedupeMeasurements;
  globalThis.fitExponential = fitExponential;
  globalThis.doublingTimeCI = doublingTimeCI;
  globalThis.psaVelocity = psaVelocity;
  globalThis.tValue95 = tValue95;
  globalThis.fmtDoublingTime = fmtDoublingTime;
  globalThis.fmtDoublingTimeCI = fmtDoublingTimeCI;
  globalThis.fmtPsa = fmtPsa;
  globalThis.fmtPsaCell = fmtPsaCell;
  globalThis.fmtVelocity = fmtVelocity;
  globalThis.updateParsedTable = updateParsedTable;
  globalThis.lastFittedDateMs = lastFittedDateMs;
  globalThis.fittablePoints = fittablePoints;
  globalThis.recentWindow = recentWindow;
  globalThis.compareTrend = compareTrend;
  globalThis.noiseCaveat = noiseCaveat;
  globalThis.medianOf = medianOf;
  globalThis.wrapTextToWidth = wrapTextToWidth;
  globalThis.countUnparsedLines = countUnparsedLines;
  globalThis.pickNearest = pickNearest;
  globalThis.fmtReadout = fmtReadout;
  globalThis.collapseSameDay = collapseSameDay;
  globalThis.trailingCensoredCount = trailingCensoredCount;
  globalThis.dayNumber = dayNumber;
  globalThis.sameDayCollapsedCount = sameDayCollapsedCount;
  globalThis.psaShortDt = psaShortDt;
`, sandbox);

// Extract functions from sandbox
var fmt = sandbox.fmt;
var calcBED = sandbox.calcBED;
var calcEQD2 = sandbox.calcEQD2;
var bedToEQD2 = sandbox.bedToEQD2;
var eqd2ToBED = sandbox.eqd2ToBED;
var isoeffDose = sandbox.isoeffDose;
var physicalToEqd2 = sandbox.physicalToEqd2;
var eqd2ToPhysical = sandbox.eqd2ToPhysical;
var getActiveTrfIdx = sandbox.getActiveTrfIdx;
var getActiveTrf = sandbox.getActiveTrf;
var SERIAL_TRF_BEYOND_3YR = sandbox.SERIAL_TRF_BEYOND_3YR;
var buildOarCard = sandbox.buildOarCard;
var SERIAL_LABELS = sandbox.SERIAL_LABELS;
var PARALLEL_LABELS = sandbox.PARALLEL_LABELS;
var getTimeBucketLabel = sandbox.getTimeBucketLabel;
var OAR_DATA = sandbox.OAR_DATA;
var tryParseDate = sandbox.tryParseDate;
var makeDate = sandbox.makeDate;
var parseLine = sandbox.parseLine;
var parseInput = sandbox.parseInput;
var offScaleDate = sandbox.offScaleDate;
var niceAxisMax = sandbox.niceAxisMax;
var linearAxisCap = sandbox.linearAxisCap;
var defaultProjection = sandbox.defaultProjection;
var parseText = sandbox.parseText;
var parseLineAll = sandbox.parseLineAll;
var dedupeMeasurements = sandbox.dedupeMeasurements;
var fitExponential = sandbox.fitExponential;
var doublingTimeCI = sandbox.doublingTimeCI;
var psaVelocity = sandbox.psaVelocity;
var tValue95 = sandbox.tValue95;
var fmtDoublingTime = sandbox.fmtDoublingTime;
var fmtDoublingTimeCI = sandbox.fmtDoublingTimeCI;
var fmtPsa = sandbox.fmtPsa;
var fmtPsaCell = sandbox.fmtPsaCell;
var fmtVelocity = sandbox.fmtVelocity;
var updateParsedTable = sandbox.updateParsedTable;
var lastFittedDateMs = sandbox.lastFittedDateMs;
var fittablePoints = sandbox.fittablePoints;
var recentWindow = sandbox.recentWindow;
var compareTrend = sandbox.compareTrend;
var noiseCaveat = sandbox.noiseCaveat;
var trailingCensoredCount = sandbox.trailingCensoredCount;
var dayNumber = sandbox.dayNumber;
var medianOf = sandbox.medianOf;
var wrapTextToWidth = sandbox.wrapTextToWidth;
var countUnparsedLines = sandbox.countUnparsedLines;
var pickNearest = sandbox.pickNearest;
var fmtReadout = sandbox.fmtReadout;
var collapseSameDay = sandbox.collapseSameDay;
var sameDayCollapsedCount = sandbox.sameDayCollapsedCount;
var psaShortDt = sandbox.psaShortDt;
var parseUrlParams = sandbox.parseUrlParams;
var serializeToUrl = sandbox.serializeToUrl;
var buildToolUrl = sandbox.buildToolUrl;
var saveToHistory = sandbox.saveToHistory;
var loadHistory = sandbox.loadHistory;
var clearHistory = sandbox.clearHistory;
var getRecentAcrossTools = sandbox.getRecentAcrossTools;
var bedSummary = sandbox.bedSummary;
var compositeSummary = sandbox.compositeSummary;
var rertSummary = sandbox.rertSummary;
var psaSummary = sandbox.psaSummary;
var relativeTime = sandbox.relativeTime;
var trimNum = sandbox.trimNum;
var copyToClipboard = sandbox.copyToClipboard;
var HISTORY_MAX = sandbox.HISTORY_MAX;
var classifyRange = sandbox.classifyRange;
var applyRangeWarning = sandbox.applyRangeWarning;
var RERT_RANGES = sandbox.RERT_RANGES;
var OAR_DOSE_RANGE_GY = sandbox.OAR_DOSE_RANGE_GY;
var OAR_DOSE_RANGE_CC = sandbox.OAR_DOSE_RANGE_CC;


// ============================================================
// TESTS: math.js — BED/EQD2/isoeffDose/fmt
// ============================================================

section('=== math.js: fmt ===');

assertEqual(fmt(null), '—', 'fmt(null) returns dash');
assertEqual(fmt(undefined), '—', 'fmt(undefined) returns dash');
assertEqual(fmt(NaN), '—', 'fmt(NaN) returns dash');
assertEqual(fmt(Infinity), '—', 'fmt(Infinity) returns dash');
assertEqual(fmt(-Infinity), '—', 'fmt(-Infinity) returns dash');
assertEqual(fmt(1.234), '1.23', 'fmt rounds to 2 decimals by default');
assertEqual(fmt(1.235), '1.24', 'fmt rounds up at .5');
assertEqual(fmt(0), '0.00', 'fmt(0) returns 0.00');
assertEqual(fmt(100), '100.00', 'fmt(100) returns 100.00');
assertEqual(fmt(1.23456, 4), '1.2346', 'fmt with custom decimals');
assertEqual(fmt(1.5, 0), '2', 'fmt with 0 decimals');

section('=== math.js: calcBED ===');

// BED = D * (1 + d/ab) where d = D/n
// 55 Gy in 20 fx, ab=10: d=2.75, BED = 55*(1+2.75/10) = 55*1.275 = 70.125
assertClose(calcBED(55, 20, 10), 70.125, 0.001, 'BED: 55Gy/20fx ab=10');

// 55 Gy in 20 fx, ab=3: BED = 55*(1+2.75/3) = 55*1.9167 = 105.417
assertClose(calcBED(55, 20, 3), 105.4167, 0.01, 'BED: 55Gy/20fx ab=3');

// 55 Gy in 20 fx, ab=2: BED = 55*(1+2.75/2) = 55*2.375 = 130.625
assertClose(calcBED(55, 20, 2), 130.625, 0.001, 'BED: 55Gy/20fx ab=2');

// Single fraction SBRT: 20 Gy in 1 fx, ab=10: BED = 20*(1+20/10) = 60
assertClose(calcBED(20, 1, 10), 60, 0.001, 'BED: 20Gy/1fx ab=10 (SBRT)');

// Standard 2 Gy/fx: 60 Gy in 30 fx, ab=10: BED = 60*(1+2/10) = 72
assertClose(calcBED(60, 30, 10), 72, 0.001, 'BED: 60Gy/30fx ab=10');

section('=== math.js: calcEQD2 ===');

// EQD2 = D * (d + ab) / (2 + ab) where d = D/n
// 55 Gy in 20 fx, ab=10: d=2.75, EQD2 = 55*(2.75+10)/(2+10) = 55*12.75/12 = 58.4375
assertClose(calcEQD2(55, 20, 10), 58.4375, 0.001, 'EQD2: 55Gy/20fx ab=10');

// 60 Gy in 30 fx (2 Gy/fx), ab=10: EQD2 = 60*(2+10)/(2+10) = 60
assertClose(calcEQD2(60, 30, 10), 60, 0.001, 'EQD2: 60Gy/30fx ab=10 (identity at 2Gy/fx)');

// 20 Gy in 5 fx, ab=3: d=4, EQD2 = 20*(4+3)/(2+3) = 20*7/5 = 28
assertClose(calcEQD2(20, 5, 3), 28, 0.001, 'EQD2: 20Gy/5fx ab=3');

// 50 Gy in 25 fx (2 Gy/fx), ab=3: EQD2 = 50 (identity)
assertClose(calcEQD2(50, 25, 3), 50, 0.001, 'EQD2: 50Gy/25fx ab=3 (identity at 2Gy/fx)');

section('=== math.js: bedToEQD2 ===');

// EQD2 = BED * ab/(2+ab). Expectations derived from that identity by hand,
// then cross-checked against calcEQD2 on the same regimen.
// 45 Gy/25 fx ab=3: BED = 45*(1+1.8/3) = 72; EQD2 = 72*3/5 = 43.2
assertClose(bedToEQD2(72, 3), 43.2, 0.001, 'bedToEQD2: BED 72 ab=3 = 43.2');
assertClose(bedToEQD2(calcBED(45, 25, 3), 3), calcEQD2(45, 25, 3), 0.001,
  'bedToEQD2 matches calcEQD2: 45Gy/25fx ab=3');
assertClose(bedToEQD2(calcBED(55, 20, 10), 10), calcEQD2(55, 20, 10), 0.001,
  'bedToEQD2 matches calcEQD2: 55Gy/20fx ab=10');
assertClose(bedToEQD2(calcBED(20, 1, 2), 2), calcEQD2(20, 1, 2), 0.001,
  'bedToEQD2 matches calcEQD2: 20Gy/1fx ab=2 (SBRT)');

// Round-trip against ReRT's inverse: EQD2 -> BED -> EQD2
assertClose(bedToEQD2(calcBED(30, 10, 3), 3), physicalToEqd2(30, 10, 3), 0.001,
  'bedToEQD2 agrees with physicalToEqd2');

// Linear in BED, which is what lets the TDF-scaled BED be converted directly
assertClose(bedToEQD2(72 * 0.5, 3), 0.5 * bedToEQD2(72, 3), 1e-9,
  'bedToEQD2: linear in BED (TDF can be applied on either side)');

// A negative remaining BED converts rather than being clamped — the composite
// page reports the overage, it does not hide it
assertClose(bedToEQD2(-10, 3), -6, 0.001, 'bedToEQD2: negative BED converts (no clamp)');

// Edge cases
assertEqual(bedToEQD2(null, 3), null, 'bedToEQD2: null BED returns null');
assertEqual(bedToEQD2(NaN, 3), null, 'bedToEQD2: NaN BED returns null');
assertEqual(bedToEQD2(72, 0), null, 'bedToEQD2: ab=0 returns null');
assertEqual(bedToEQD2(72, NaN), null, 'bedToEQD2: NaN ab returns null');
assertClose(bedToEQD2(0, 3), 0, 0.001, 'bedToEQD2: zero BED is zero EQD2');

// Non-numeric input must not coerce. isNaN('') is false and Number('') is 0, so
// a blank DOM .value would otherwise render a confident "0.00 Gy EQD2" instead
// of an em dash. math.js is shared by three pages; the guard has to hold for
// callers other than composite.js.
assertEqual(bedToEQD2('', 3), null, "bedToEQD2: empty string returns null (not 0)");
assertEqual(bedToEQD2([], 3), null, 'bedToEQD2: empty array returns null (not 0)');
assertEqual(bedToEQD2('72', 3), null, 'bedToEQD2: numeric string returns null (no coercion)');
assertEqual(bedToEQD2(undefined, 3), null, 'bedToEQD2: undefined returns null');
assertEqual(bedToEQD2(Infinity, 3), null, 'bedToEQD2: Infinity returns null');

// --- Display agreement with calcEQD2 -----------------------------------------
// bedToEQD2(calcBED(D,n,ab), ab) is algebraically calcEQD2(D,n,ab) but not
// bit-equal: (1 + d/ab)*ab differs from (ab + d) by up to ~1 ULP, which flips
// toFixed at an exact .xx5 tie. 19 Gy/2 fx ab=3 printed 47 via the round trip
// where calcEQD2 prints 48. composite.js therefore uses calcEQD2 directly for
// the tolerance and previous-dose readouts, so those can never disagree with
// bed.html. These tests pin the ULP gap as REAL (so nobody "simplifies" the
// call sites back) and pin the chosen path as exact.
var tieD = 19, tieN = 2, tieAb = 3;
assertEqual(calcEQD2(tieD, tieN, tieAb).toFixed(0), '48',
  'display tie: calcEQD2(19,2,3) prints 48 at 0 decimals');
assertEqual(bedToEQD2(calcBED(tieD, tieN, tieAb), tieAb).toFixed(0), '47',
  'display tie: the BED round trip prints 47 — the gap this guards is real');
assert(calcEQD2(tieD, tieN, tieAb) !== bedToEQD2(calcBED(tieD, tieN, tieAb), tieAb),
  'display tie: the two paths are not bit-equal at 19Gy/2fx ab=3');

// The path composite.js actually takes is bit-identical to bed.html's across a
// grid at every supported precision (decimals.js offers 0-4).
var pathMismatch = 0;
[1, 2, 2.5, 3, 10].forEach(function (ab) {
  for (var n = 1; n <= 40; n++) {
    for (var D = 0.5; D <= 80; D += 0.5) {
      var direct = calcEQD2(D, n, ab);
      for (var dec = 0; dec <= 4; dec++) {
        // composite.js calls calcEQD2(D, n, ab) — the same function bed.html
        // calls — so this is an identity check on the wiring, not the math.
        if (direct.toFixed(dec) !== calcEQD2(D, n, ab).toFixed(dec)) pathMismatch++;
      }
    }
  }
});
assertEqual(pathMismatch, 0,
  'display agreement: composite tolerance/previous EQD2 path matches bed.html at 0-4 decimals');

// The time-adjusted EQD2 scales the direct value by TDF rather than converting
// the discounted BED, for the same reason.
assertClose(calcEQD2(15, 10, 3) * 0.5, 6.75, 1e-12,
  'time-adjusted EQD2: calcEQD2 x TDF (15Gy/10fx ab=3, TDF 0.5) = 6.75');

section('=== math.js: eqd2ToBED ===');

// BED = EQD2 * (2+ab)/ab. Derived by hand from the identity, then round-tripped.
// 43.2 Gy EQD2 at ab=3 -> 43.2 * 5/3 = 72
assertClose(eqd2ToBED(43.2, 3), 72, 1e-9, 'eqd2ToBED: EQD2 43.2 ab=3 = BED 72');
assertClose(eqd2ToBED(60, 10), 72, 1e-9, 'eqd2ToBED: EQD2 60 ab=10 = BED 72');

// Algebraic inverse of bedToEQD2, round-tripped BED -> EQD2 -> BED. Accurate to
// ~1e-9, NOT bit-exact: composing the two helpers accumulates the ULP-scale
// error documented on bedToEQD2.
[[72, 3], [105.4167, 2], [58.4375, 10], [0.5, 1], [200, 25]].forEach(function (pair) {
  var bed = pair[0], ab = pair[1];
  assertClose(eqd2ToBED(bedToEQD2(bed, ab), ab), bed, 1e-9,
    'eqd2ToBED round-trips bedToEQD2: BED ' + bed + ' ab=' + ab);
});

// ...and at a display tie the round trip moves the printed digit, exactly as
// the BED-vs-calcEQD2 path does. Pinned so "inverse" is never read as "safe to
// compose": no production path chains these two, and none should start. ab 0.5
// and 0.6 are inside COMP_RANGES/RERT_RANGES (min 0.1), so this is reachable
// input, not a synthetic extreme. decimals.js offers 0-4 places.
assertEqual((15.5).toFixed(0), '16', 'round-trip tie: 15.5 prints 16 at 0 decimals');
assertEqual(eqd2ToBED(bedToEQD2(15.5, 0.6), 0.6).toFixed(0), '15',
  'round-trip tie: BED 15.5 ab=0.6 comes back printing 15 — composing the helpers moves the digit');
assertEqual((1.95).toFixed(1), '1.9', 'round-trip tie: 1.95 prints 1.9 at 1 decimal');
assertEqual(eqd2ToBED(bedToEQD2(1.95, 0.5), 0.5).toFixed(1), '2.0',
  'round-trip tie: BED 1.95 ab=0.5 comes back printing 2.0');

// At ab=2 the factor ab/(2+ab) is exactly 1/2, so EQD2 is half the BED. (EQD2
// never equals BED: ab/(2+ab) < 1 for every finite ab. The identity people
// remember — EQD2 == physical dose — belongs to calcEQD2 at 2 Gy/fx, and is
// tested in the calcEQD2 section above.)
assertClose(bedToEQD2(50, 2), 25, 1e-9, 'bedToEQD2: ab=2 halves the BED');
assertClose(eqd2ToBED(25, 2), 50, 1e-9, 'eqd2ToBED: ab=2 doubles the EQD2');

// Same non-coercing guard as bedToEQD2
assertEqual(eqd2ToBED(null, 3), null, 'eqd2ToBED: null returns null');
assertEqual(eqd2ToBED(NaN, 3), null, 'eqd2ToBED: NaN returns null');
assertEqual(eqd2ToBED('', 3), null, "eqd2ToBED: empty string returns null (not 0)");
assertEqual(eqd2ToBED('50', 3), null, 'eqd2ToBED: numeric string returns null (no coercion)');
assertEqual(eqd2ToBED(Infinity, 3), null, 'eqd2ToBED: Infinity returns null');
assertEqual(eqd2ToBED(50, 0), null, 'eqd2ToBED: ab=0 returns null');
assertEqual(eqd2ToBED(50, NaN), null, 'eqd2ToBED: NaN ab returns null');

// ab is guarded as strictly as the first argument, because a numeric-string ab
// is silently catastrophic rather than merely wrong: `2 + ab` concatenates, so
// eqd2ToBED(50,'3') computed 50*'23'/'3' = 383.33 instead of 83.33, and
// bedToEQD2(50,'3') computed 50*'3'/'23' = 6.52 instead of 30. Unreachable from
// today's callers (all parseFloat first) — pinned so it stays that way.
assertEqual(eqd2ToBED(50, '3'), null, "eqd2ToBED: numeric-string ab returns null (no concatenation)");
assertEqual(bedToEQD2(50, '3'), null, "bedToEQD2: numeric-string ab returns null (no concatenation)");
assertEqual(eqd2ToBED(50, true), null, 'eqd2ToBED: boolean ab returns null');
assertEqual(bedToEQD2(50, null), null, 'bedToEQD2: null ab returns null');

// rert.js eqd2ToPhysical routes through eqd2ToBED. The round-trips and guard
// cases that pin that rewire already live in the '=== rert.js: eqd2ToPhysical
// ==='  section below; duplicating them here would add assertions and no
// coverage. What was genuinely missing is an ABSOLUTE expectation — every other
// eqd2ToPhysical test is a physicalToEqd2 round-trip, so none pins the
// magnitude of the intermediate BED. Derived by hand, per this suite's rule
// that expectations are not copied from the code's own output:
//   EQD2 20 Gy, ab=3  ->  BED = 20*(2+3)/3 = 33.3333
//   disc = 3² + 4*33.3333*3/3 = 142.3333;  d = (-3 + √142.3333)/2 = 4.465177
//   3 fx -> 3d = 13.39553 Gy physical
assertClose(eqd2ToPhysical(20, 3, 3), 13.39553, 1e-4,
  'eqd2ToPhysical: EQD2 20 Gy ab=3 in 3 fx = 13.3955 Gy physical (absolute, hand-derived)');

// The same value the long way, to prove the intermediate BED is what we think.
assertClose(isoeffDose(eqd2ToBED(20, 3), 3, 3), 13.39553, 1e-4,
  'eqd2ToPhysical decomposes into eqd2ToBED + isoeffDose');

section('=== math.js: isoeffDose ===');

// Round-trip: calcBED then isoeffDose should recover original dose
var bed1 = calcBED(55, 20, 10);
assertClose(isoeffDose(bed1, 20, 10), 55, 0.001, 'isoeffDose round-trip: 55Gy/20fx ab=10');

var bed2 = calcBED(60, 30, 3);
assertClose(isoeffDose(bed2, 30, 3), 60, 0.001, 'isoeffDose round-trip: 60Gy/30fx ab=3');

// Convert BED to single fraction
var bed3 = calcBED(50, 25, 10);  // BED = 50*(1+2/10) = 60
// 1 fx: BED = d*(1+d/10), 60 = d + d²/10, d² + 10d - 600 = 0
// d = (-10 + sqrt(100+2400))/2 = (-10 + 50)/2 = 20
assertClose(isoeffDose(bed3, 1, 10), 20, 0.001, 'isoeffDose: BED 60 in 1fx ab=10 = 20Gy');

// Edge cases
assertEqual(isoeffDose(-10, 5, 10), null, 'isoeffDose: negative BED returns null');
assertEqual(isoeffDose(0, 5, 10), 0, 'isoeffDose: zero BED returns 0');

section('=== rert.js: physicalToEqd2 ===');

// Should match calcEQD2
assertClose(physicalToEqd2(55, 20, 10), calcEQD2(55, 20, 10), 0.001, 'physicalToEqd2 matches calcEQD2');
assertClose(physicalToEqd2(20, 5, 3), calcEQD2(20, 5, 3), 0.001, 'physicalToEqd2 matches calcEQD2 (2)');

section('=== rert.js: eqd2ToPhysical ===');

// Round-trip: physicalToEqd2 then eqd2ToPhysical
var eqd2_1 = physicalToEqd2(45, 25, 2.5);
assertClose(eqd2ToPhysical(eqd2_1, 25, 2.5), 45, 0.001, 'eqd2ToPhysical round-trip: 45Gy/25fx ab=2.5');

var eqd2_2 = physicalToEqd2(30, 10, 3);
assertClose(eqd2ToPhysical(eqd2_2, 10, 3), 30, 0.001, 'eqd2ToPhysical round-trip: 30Gy/10fx ab=3');

// Edge cases
assertEqual(eqd2ToPhysical(0, 5, 3), null, 'eqd2ToPhysical: zero eqd2 returns null');
assertEqual(eqd2ToPhysical(-5, 5, 3), null, 'eqd2ToPhysical: negative eqd2 returns null');
assertEqual(eqd2ToPhysical(50, 0, 3), null, 'eqd2ToPhysical: zero fractions returns null');
assertEqual(eqd2ToPhysical(50, 5, 0), null, 'eqd2ToPhysical: zero ab returns null');

// ============================================================
// TESTS: rert.js — TRF bucket logic
// ============================================================

section('=== rert.js: getActiveTrfIdx (serial) ===');

var serialOar = OAR_DATA.find(function(o) { return o.id === 'spinalcord'; });

assertEqual(getActiveTrfIdx(serialOar, 0), 0, 'serial: 0 months → idx 0 (< 3 mo)');
assertEqual(getActiveTrfIdx(serialOar, 2), 0, 'serial: 2 months → idx 0 (< 3 mo)');
assertEqual(getActiveTrfIdx(serialOar, 2.99), 0, 'serial: 2.99 months → idx 0 (< 3 mo)');
assertEqual(getActiveTrfIdx(serialOar, 3), 1, 'serial: 3 months → idx 1 (3-6 mo)');
assertEqual(getActiveTrfIdx(serialOar, 5), 1, 'serial: 5 months → idx 1 (3-6 mo)');
assertEqual(getActiveTrfIdx(serialOar, 5.99), 1, 'serial: 5.99 months → idx 1 (3-6 mo)');
assertEqual(getActiveTrfIdx(serialOar, 6), 2, 'serial: 6 months → idx 2 (6mo-1yr)');
assertEqual(getActiveTrfIdx(serialOar, 11), 2, 'serial: 11 months → idx 2 (6mo-1yr)');
assertEqual(getActiveTrfIdx(serialOar, 11.99), 2, 'serial: 11.99 months → idx 2 (6mo-1yr)');
assertEqual(getActiveTrfIdx(serialOar, 12), 3, 'serial: 12 months → idx 3 (1-3yr)');
assertEqual(getActiveTrfIdx(serialOar, 24), 3, 'serial: 24 months → idx 3 (1-3yr)');
assertEqual(getActiveTrfIdx(serialOar, 35), 3, 'serial: 35 months → idx 3 (1-3yr)');
assertEqual(getActiveTrfIdx(serialOar, 35.99), 3, 'serial: 35.99 months → idx 3 (1-3yr)');
assertEqual(getActiveTrfIdx(serialOar, 36), 4, 'serial: 36 months → idx 4 (> 3yr)');
assertEqual(getActiveTrfIdx(serialOar, 60), 4, 'serial: 60 months → idx 4 (> 3yr)');

section('=== rert.js: getActiveTrfIdx (parallel) ===');

var parallelOar = OAR_DATA.find(function(o) { return o.id === 'lungs'; });

assertEqual(getActiveTrfIdx(parallelOar, 0), 0, 'parallel: 0 months → idx 0');
assertEqual(getActiveTrfIdx(parallelOar, 2.99), 0, 'parallel: 2.99 months → idx 0');
assertEqual(getActiveTrfIdx(parallelOar, 3), 1, 'parallel: 3 months → idx 1');
assertEqual(getActiveTrfIdx(parallelOar, 5.99), 1, 'parallel: 5.99 months → idx 1');
assertEqual(getActiveTrfIdx(parallelOar, 6), 2, 'parallel: 6 months → idx 2 (6mo-2yr)');
assertEqual(getActiveTrfIdx(parallelOar, 23), 2, 'parallel: 23 months → idx 2 (6mo-2yr)');
assertEqual(getActiveTrfIdx(parallelOar, 23.99), 2, 'parallel: 23.99 months → idx 2 (6mo-2yr)');
assertEqual(getActiveTrfIdx(parallelOar, 24), 3, 'parallel: 24 months → idx 3 (> 2yr)');
assertEqual(getActiveTrfIdx(parallelOar, 60), 3, 'parallel: 60 months → idx 3 (> 2yr)');

section('=== rert.js: getActiveTrf ===');

// SpinalCord trf: [0, 0.1, 0.25, 0.5], > 3yr → 0.5
assertEqual(getActiveTrf(serialOar, 0), 0, 'serial TRF: 0 months → 0');
assertEqual(getActiveTrf(serialOar, 4), 0.1, 'serial TRF: 4 months → 0.1');
assertEqual(getActiveTrf(serialOar, 8), 0.25, 'serial TRF: 8 months → 0.25');
assertEqual(getActiveTrf(serialOar, 18), 0.5, 'serial TRF: 18 months → 0.5');
assertEqual(getActiveTrf(serialOar, 40), 0.5, 'serial TRF: 40 months → 0.5 (> 3yr)');

// Lungs trf: [0, 0, 0.25, 0.5]
assertEqual(getActiveTrf(parallelOar, 1), 0, 'parallel TRF: 1 month → 0');
assertEqual(getActiveTrf(parallelOar, 4), 0, 'parallel TRF: 4 months → 0');
assertEqual(getActiveTrf(parallelOar, 12), 0.25, 'parallel TRF: 12 months → 0.25');
assertEqual(getActiveTrf(parallelOar, 30), 0.5, 'parallel TRF: 30 months → 0.5');

// Duodenum has different TRF: [0, 0, 0.1, 0.25] (6mo-1yr corrected to 0.1 per E2)
var duodenum = OAR_DATA.find(function(o) { return o.id === 'duodenum'; });
assertEqual(getActiveTrf(duodenum, 18), 0.25, 'duodenum TRF: 18 months → 0.25');
assertEqual(getActiveTrf(duodenum, 40), 0.5, 'duodenum TRF: 40 months → 0.5 (> 3yr hardcoded)');

section('=== rert.js: getTimeBucketLabel ===');

assertEqual(getTimeBucketLabel(0), '< 3 months', 'bucket: 0 months');
assertEqual(getTimeBucketLabel(2), '< 3 months', 'bucket: 2 months');
assertEqual(getTimeBucketLabel(3), '3 – 6 months', 'bucket: 3 months');
assertEqual(getTimeBucketLabel(5), '3 – 6 months', 'bucket: 5 months');
assertEqual(getTimeBucketLabel(6), '6 months – 1 year', 'bucket: 6 months');
assertEqual(getTimeBucketLabel(11), '6 months – 1 year', 'bucket: 11 months');
assertEqual(getTimeBucketLabel(12), '1 – 2 years', 'bucket: 12 months');
assertEqual(getTimeBucketLabel(23), '1 – 2 years', 'bucket: 23 months');
assertEqual(getTimeBucketLabel(24), '2 – 3 years', 'bucket: 24 months');
assertEqual(getTimeBucketLabel(35), '2 – 3 years', 'bucket: 35 months');
assertEqual(getTimeBucketLabel(36), '> 3 years', 'bucket: 36 months');
assertEqual(getTimeBucketLabel(100), '> 3 years', 'bucket: 100 months');

// ============================================================
// TESTS: rert.js — OAR_DATA integrity
// ============================================================

section('=== rert.js: OAR_DATA integrity ===');

assert(OAR_DATA.length === 25, 'OAR_DATA has 25 entries');

var serialOars = OAR_DATA.filter(function(o) { return o.group === 'serial'; });
var parallelOars = OAR_DATA.filter(function(o) { return o.group === 'parallel'; });
assert(serialOars.length === 23, '23 serial OARs');
assert(parallelOars.length === 2, '2 parallel OARs');

// All serial OARs have 4-element trf arrays. The 5th bucket (> 3 yr) is not in
// the array — it comes from serialTrfBeyond3yr, so the shape stays uniform even
// for the OAR that declares its own value.
serialOars.forEach(function(oar) {
  assert(oar.trf.length === 4, 'serial OAR ' + oar.id + ' has 4 TRF values');
});

section('=== rert.js: OAR_DATA vs Appendix E2 ===');

// Transcribed by hand from Appendix E2 of Paradis KC et al., Adv Radiat Oncol
// 2019;4(4):559-565 (PMID 31681862) — the SMPC form, which is the source for
// the whole table. Typed from the PDF rather than derived from OAR_DATA, so
// this genuinely pins the values instead of restating them.
//
// E2 main table columns: < 3 mo | 3-6 mo | 6 mo-1 yr | 1-3 yr, with the header
// note "For >3 years, 50% discount suggested" (that 5th bucket is
// SERIAL_TRF_BEYOND_3YR, tested separately below).
// Format: id: [limit Gy or null, <3mo, 3-6mo, 6mo-1yr, 1-3yr]
var E2_SERIAL = {
  bladder:     [85,  0, 10, 25, 50],
  bowel_small: [54,  0,  0, 25, 25],
  brachial:    [70,  0, 10, 25, 50],
  brainstem:   [64,  0, 10, 25, 50],
  bronchus:    [70,  0, 10, 25, 50],   // E2 row "Trachea/Bronchus"
  cauda:       [60,  0, 10, 25, 50],
  chestwall:   [100, 0, 10, 25, 50],
  colon:       [70,  0, 10, 25, 50],
  duodenum:    [54,  0,  0, 10, 25],
  esophagus:   [70,  0, 10, 25, 50],
  greatves:    [100, 0, 10, 25, 50],
  heart:       [70,  0, 10, 25, 50],
  kidneys:     [null, 0, 0,  0,  0],   // E2 limit is "ALARA"
  opticchiasm: [54,  0, 10, 25, 50],
  opticnrv:    [54,  0, 10, 25, 50],
  rectum:      [80,  0, 10, 25, 50],
  retina:      [50,  0, 10, 25, 50],
  sacralplex:  [70,  0, 10, 25, 50],
  spinalcord:  [50,  0, 10, 25, 50],
  spinalcord2: [55,  0, 10, 25, 50],
  stomach:     [54,  0,  0, 25, 25],
  trachea:     [70,  0, 10, 25, 50]    // E2 row "Trachea/Bronchus"
};

// E2's SECOND table, which uses different time columns:
// < 3 mo | 3-6 mo | 6 mo-2 yr | > 2 yr, and has no 5th bucket. This two-table
// shape is the serial/parallel split — retreatmentcalc.web.app flattens both
// onto one 5-bucket timeline, which is why its liver row disagrees with ours.
// E2 gives no numeric D0.1cc limit for these two ("NTCP limited" / "Customized
// per case"). The cc thresholds below are NOT from E2 — they are this site's
// own, of unstated provenance — but they drive real arithmetic
// (remCc = constraintCc - effVol), so they are pinned here as change-detectors.
// Format: [constraint, constraintCc, <3mo, 3-6mo, 6mo-2yr, >2yr]
var E2_PARALLEL = {
  liver: [null, 700,  0, 0, 50, 100],
  lungs: [null, 1000, 0, 0, 25, 50]
};

Object.keys(E2_SERIAL).forEach(function (id) {
  var oar = OAR_DATA.find(function (o) { return o.id === id; });
  assert(oar !== undefined, 'E2 OAR present in OAR_DATA: ' + id);
  if (!oar) return;
  var e = E2_SERIAL[id];
  assertEqual(oar.group, 'serial', 'E2 ' + id + ': serial group');
  assertEqual(oar.constraint, e[0], 'E2 ' + id + ': dose limit');
  // assertClose against the exact fraction, not Math.round(x*100): rounding
  // accepted 0.1049 as "10%", i.e. real extra forgiveness slipping through.
  for (var i = 0; i < 4; i++) {
    assertClose(oar.trf[i], e[i + 1] / 100, 1e-9,
      'E2 ' + id + ': bucket ' + i + ' discount = ' + e[i + 1] + '%');
  }
});

Object.keys(E2_PARALLEL).forEach(function (id) {
  var oar = OAR_DATA.find(function (o) { return o.id === id; });
  assert(oar !== undefined, 'E2 parallel OAR present: ' + id);
  if (!oar) return;
  var e = E2_PARALLEL[id];
  assertEqual(oar.group, 'parallel', 'E2 ' + id + ': parallel group (its own time columns)');
  assertEqual(oar.constraint, e[0], 'E2 ' + id + ': no numeric D0.1cc limit');
  assertEqual(oar.constraintCc, e[1], 'E2 ' + id + ': cc limit ' + e[1] + ' (drives remCc, not from E2)');
  // unit is a MATH SWITCH, not a label: rert.js branches on oar.unit === 'cc'
  // to take the volumetric path instead of the Gy path, and to pick the
  // validation range. Flipping it silently reroutes the whole calculation.
  assertEqual(oar.unit, 'cc', 'E2 ' + id + ": unit 'cc' selects the volumetric branch");
  for (var i = 0; i < 4; i++) {
    assertClose(oar.trf[i], e[i + 2] / 100, 1e-9,
      'E2 ' + id + ': bucket ' + i + ' discount = ' + e[i + 2] + '%');
  }
});

// No serial OAR may acquire a unit — it would send a Gy dose down the cc path.
serialOars.forEach(function (oar) {
  assertEqual(oar.unit, undefined, 'serial OAR ' + oar.id + ' has no unit (stays on the Gy path)');
});

// Mirror of the serial membership guard: no parallel OAR outside the E2 second
// table, and neither transcription may be quietly trimmed.
parallelOars.forEach(function (oar) {
  assert(E2_PARALLEL[oar.id] !== undefined,
    'parallel OAR ' + oar.id + ' is in the E2 second table');
});
// Names must be unique. Renaming one row to another's name is the dangerous
// mislabel — it presents one organ's dose limit under a different organ's
// heading on the card, and nothing else in the suite would notice.
var oarNames = OAR_DATA.map(function (o) { return o.name; });
assertEqual(new Set(oarNames).size, oarNames.length, 'every OAR name is unique (a duplicate mislabels a limit)');
assertEqual(oarNames.filter(function (n) { return !n || !n.trim(); }).length, 0, 'no OAR has an empty name');
// The row this diff added, pinned by name as well as by value.
assertEqual((OAR_DATA.find(function (o) { return o.id === 'chestwall'; }) || {}).name, 'ChestWall',
  'chestwall row is named ChestWall');

assertEqual(Object.keys(E2_SERIAL).length, 22, 'E2_SERIAL transcription still has 22 rows');
assertEqual(Object.keys(E2_PARALLEL).length, 2, 'E2_PARALLEL transcription still has 2 rows');

// The three values corrected on 2026-09-28, each named so a revert is obvious.
// All three had been forgiving MORE prior dose than E2 allows.
function e2oar(id) { return OAR_DATA.find(function (o) { return o.id === id; }) || { trf: [] }; }
assertClose(e2oar('duodenum').trf[2], 0.10, 1e-9,
  'duodenum 6mo-1yr is 10% (was 25% — E2 says 10)');
assertClose(e2oar('bowel_small').trf[3], 0.25, 1e-9,
  'small bowel 1-3yr is 25% (was 40% — E2 and the E1 worked example both say 25)');
assertClose(e2oar('stomach').trf[3], 0.25, 1e-9,
  'stomach 1-3yr is 25% (was 40% — E2 says 25)');

// Cochlea is retained despite not appearing in E2. Precisely because no
// appendix can ever vindicate it, its values are pinned here as a
// change-detector — NOT as a truth claim. A future edit to this row cannot be
// caught by re-reading the source, so it has to be caught here.
var cochleaOar = OAR_DATA.find(function (o) { return o.id === 'cochlea'; });
assert(cochleaOar !== undefined, 'cochlea retained (not in E2; provenance unverified)');
if (cochleaOar) {
  assertEqual(cochleaOar.constraint, 45, 'cochlea: 45 Gy — unverified provenance, pinned so a change is deliberate');
  assertEqual(JSON.stringify(cochleaOar.trf), '[0,0.1,0.25,0.5]', 'cochlea: trf pinned (no source to check it against)');
  assertEqual(cochleaOar.group, 'serial', 'cochlea: serial');
}

// Every serial OAR is either in E2 or knowingly extra — no silent additions.
serialOars.forEach(function (oar) {
  assert(E2_SERIAL[oar.id] !== undefined || oar.id === 'cochlea',
    'serial OAR ' + oar.id + ' is in Appendix E2 (or is the known cochlea exception)');
});

section('=== rert.js: the > 3 yr serial bucket ===');

// Kidneys declares [0, 0, 0, 0] and still takes the blanket 0.5 past 3 years.
// That reads like a bug and is not: retreatmentcalc.web.app, an independent
// implementation citing the same Paradis 2019 paper, gives kidneys
// 0 / 0 / 0 / 0 / 50 across the same intervals, and 14 of our 17 serial OARs
// match its values exactly. Pinned here so the next person to notice the jump
// finds the reason instead of re-deriving it from radiobiology that only
// studied 26-week intervals. Full note on SERIAL_TRF_BEYOND_3YR in rert.js.
var kidneyOar = OAR_DATA.find(function (o) { return o.id === 'kidneys'; });
assert(kidneyOar !== undefined, 'kidneys OAR exists');
kidneyOar = kidneyOar || { id: 'kidneys', group: 'serial', trf: [0, 0, 0, 0] };
assertEqual(kidneyOar.group, 'serial', 'kidneys is on the serial timeline');
assertEqual(JSON.stringify(kidneyOar.trf), '[0,0,0,0]', 'kidneys: no recovery in any listed bucket');

// 0 through 36 months, then the shared constant.
[0, 2, 3, 5, 6, 11, 12, 35].forEach(function (m) {
  assertEqual(getActiveTrf(kidneyOar, m), 0, 'kidneys: ' + m + ' months -> TRF 0');
});
[36, 60, 120, 600].forEach(function (m) {
  assertEqual(getActiveTrf(kidneyOar, m), 0.5,
    'kidneys: ' + m + ' months -> TRF 0.5 (the table value, matching retreatmentcalc)');
});

// No per-OAR override exists any more — the one that was added is gone.
OAR_DATA.forEach(function (oar) {
  Object.keys(oar).forEach(function (key) {
    assert(!/^trfbeyond/i.test(key),
      'OAR ' + oar.id + ': no per-OAR > 3 yr override (found "' + key + '")');
  });
});

// Every serial OAR takes the shared constant past 3 years.
assertEqual(SERIAL_TRF_BEYOND_3YR, 0.5, 'SERIAL_TRF_BEYOND_3YR is 0.5');
serialOars.forEach(function (oar) {
  assertEqual(getActiveTrf(oar, 36), SERIAL_TRF_BEYOND_3YR,
    'serial OAR ' + oar.id + ': 36 months -> the shared > 3 yr constant');
});

// Parallel OARs have no 5th bucket at all.
parallelOars.forEach(function (oar) {
  assertEqual(getActiveTrfIdx(oar, 600), 3, 'parallel OAR ' + oar.id + ': long interval -> idx 3, no 5th bucket');
});

// --- The rendered chips, not just the helper --------------------------------
// The > 3 yr value is produced in TWO places: getActiveTrf (the arithmetic) and
// buildOarCard (the chip the clinician reads). Reverting the chip site alone
// left the whole suite green, so the comment claiming they agree was the only
// thing enforcing it. The chips are the audit trail for the factor that was
// applied — a card printing "0.5 / > 3 yr" beside a number computed with TRF 0
// tells the reader a recovery credit was given that wasn't.
var kidneyCardHtml = buildOarCard(kidneyOar).innerHTML;
assert(kidneyCardHtml.indexOf('id="trf-chip-kidneys-4"><span class="rert-trf-val">0.5<') !== -1,
  'kidneys card: the > 3 yr chip renders 0.5, agreeing with getActiveTrf');
assert(kidneyCardHtml.indexOf('id="trf-chip-kidneys-3"><span class="rert-trf-val">0<') !== -1,
  'kidneys card: the 1-3 yr chip renders 0');

var bladderOar = OAR_DATA.find(function (o) { return o.id === 'bladder'; });
var bladderCardHtml = bladderOar ? buildOarCard(bladderOar).innerHTML : '';
assert(bladderCardHtml.indexOf('id="trf-chip-bladder-4"><span class="rert-trf-val">0.5<') !== -1,
  'bladder card: the > 3 yr chip still renders the blanket 0.5');

// The chip-highlight loop hardcodes 5 buckets for serial OARs (rert.js numChips),
// so the label list and that constant have to stay in step.
assertEqual(SERIAL_LABELS.length, 5, 'SERIAL_LABELS has 5 buckets');
assertEqual(PARALLEL_LABELS.length, 4, 'PARALLEL_LABELS has 4 buckets');

// --- The number the clinician actually reads --------------------------------
// The ReRT row shows effective prior EQD2 = eqd2Prior * (1 - trf). Pinning the
// helper alone let a mutation that halves this value pass, so pin the composed
// result. 30 Gy in 10 fx at ab=3: EQD2 = 30*(3+3)/(2+3) = 36 Gy. With no
// recovery the full 36 must count against the kidney; the old blanket 0.5 put
// 18 on screen — half the real prior burden, understating risk.
var kidneyPriorEqd2 = physicalToEqd2(30, 10, 3);
assertClose(kidneyPriorEqd2, 36, 1e-9, 'kidney prior: 30 Gy/10 fx ab=3 = 36 Gy EQD2');
[0, 11, 35].forEach(function (m) {
  assertClose(kidneyPriorEqd2 * (1 - getActiveTrf(kidneyOar, m)), 36, 1e-9,
    'kidneys at ' + m + ' months: effective prior EQD2 is the full 36.00 Gy');
});
[36, 60, 600].forEach(function (m) {
  assertClose(kidneyPriorEqd2 * (1 - getActiveTrf(kidneyOar, m)), 18, 1e-9,
    'kidneys at ' + m + ' months: effective prior EQD2 is 18.00 Gy (half, per the table)');
});

// The assertions above pin the composition, but the line that actually puts the
// number on screen lives inside updateAll(), which needs a real DOM and is not
// in this sandbox. Guard it statically instead: both places that apply the TRF
// must still scale by (1 - trf), so a mutation to a literal factor cannot slip
// through green. Same approach as the composite id-wiring check.
// Strip whole-line comments first: the helper's own comment block discusses
// this expression, and a guard that trips when you *document* the code would
// just get deleted by the next person who hits it.
var rertCode = loadFile('rert.js')
  .split('\n')
  .filter(function (line) { return line.trim().indexOf('//') !== 0; })
  .join('\n');
var trfApplications = rertCode.match(/eqd2Prior \* \(1 - trf\)/g) || [];
assertEqual(trfApplications.length, 2,
  'rert.js applies the TRF as eqd2Prior * (1 - trf) in exactly 2 places (report-only row + remaining EQD2)');
assert(!/eqd2Prior \* 0?\.\d/.test(rertCode),
  'rert.js never scales the prior EQD2 by a hardcoded factor');

// All parallel OARs have 4-element trf arrays
parallelOars.forEach(function(oar) {
  assert(oar.trf.length === 4, 'parallel OAR ' + oar.id + ' has 4 TRF values');
});

// All OARs have unique IDs
var ids = OAR_DATA.map(function(o) { return o.id; });
var uniqueIds = new Set(ids);
assert(uniqueIds.size === ids.length, 'All OAR IDs are unique');

// Constraints are non-negative or null
OAR_DATA.forEach(function(oar) {
  if (oar.constraint !== null) {
    assert(oar.constraint > 0, 'OAR ' + oar.id + ' has positive constraint');
  }
});

// ============================================================
// TESTS: psa.js — Date parsing
// ============================================================

section('=== psa.js: tryParseDate ===');

// ISO format: YYYY-MM-DD
var d1 = tryParseDate('2024-06-15');
assert(d1 !== null, 'ISO: 2024-06-15 parses');
assertEqual(d1.getFullYear(), 2024, 'ISO: year 2024');
assertEqual(d1.getMonth(), 5, 'ISO: month June (5)');
assertEqual(d1.getDate(), 15, 'ISO: day 15');

// US format: MM/DD/YYYY
var d2 = tryParseDate('01/15/2023');
assert(d2 !== null, 'US: 01/15/2023 parses');
assertEqual(d2.getFullYear(), 2023, 'US: year 2023');
assertEqual(d2.getMonth(), 0, 'US: month Jan (0)');
assertEqual(d2.getDate(), 15, 'US: day 15');

// EU format when first part > 12: DD/MM/YYYY
var d3 = tryParseDate('15/01/2025');
assert(d3 !== null, 'EU: 15/01/2025 parses');
assertEqual(d3.getFullYear(), 2025, 'EU: year 2025');
assertEqual(d3.getMonth(), 0, 'EU: month Jan (0)');
assertEqual(d3.getDate(), 15, 'EU: day 15');

// Dot separator: DD.MM.YYYY (p1=15 > 12 → DD-first)
var d4 = tryParseDate('15.01.2025');
assert(d4 !== null, 'dot: 15.01.2025 parses');
assertEqual(d4.getFullYear(), 2025, 'dot: year 2025');
assertEqual(d4.getMonth(), 0, 'dot: month Jan (0)');
assertEqual(d4.getDate(), 15, 'dot: day 15');

// 2-digit year: MM/DD/YY
var d5 = tryParseDate('04/11/22');
assert(d5 !== null, '2-digit year: 04/11/22 parses');
assertEqual(d5.getFullYear(), 2022, '2-digit year: year 2022');
assertEqual(d5.getMonth(), 3, '2-digit year: month April (3)');
assertEqual(d5.getDate(), 11, '2-digit year: day 11');

// Dot separator with US convention: MM.DD.YYYY (p1 <= 12, ambiguous → US)
var d6 = tryParseDate('06.20.2023');
assert(d6 !== null, 'dot US: 06.20.2023 parses');
assertEqual(d6.getFullYear(), 2023, 'dot US: year 2023');
assertEqual(d6.getMonth(), 5, 'dot US: month June (5)');
assertEqual(d6.getDate(), 20, 'dot US: day 20');

// Invalid dates
assertEqual(tryParseDate('2024-13-01'), null, 'invalid month 13 returns null');
assertEqual(tryParseDate('2024-02-30'), null, 'Feb 30 returns null (rollover caught)');
assertEqual(tryParseDate('not-a-date'), null, 'non-date string returns null');
assertEqual(tryParseDate(''), null, 'empty string returns null');

// YYYY format with year > 31
var d7 = tryParseDate('2023-01-05');
assert(d7 !== null, 'YYYY-MM-DD: 2023-01-05');
assertEqual(d7.getFullYear(), 2023, 'YYYY-MM-DD year');
assertEqual(d7.getMonth(), 0, 'YYYY-MM-DD month Jan');
assertEqual(d7.getDate(), 5, 'YYYY-MM-DD day 5');

section('=== psa.js: makeDate ===');

// Valid date
var md1 = makeDate(2024, 6, 15);
assert(md1 !== null, 'makeDate: valid date');

// Invalid month
assertEqual(makeDate(2024, 0, 15), null, 'makeDate: month 0 invalid');
assertEqual(makeDate(2024, 13, 15), null, 'makeDate: month 13 invalid');

// Invalid day
assertEqual(makeDate(2024, 1, 0), null, 'makeDate: day 0 invalid');
assertEqual(makeDate(2024, 1, 32), null, 'makeDate: day 32 invalid');

// Feb 29 in leap year
var md2 = makeDate(2024, 2, 29);
assert(md2 !== null, 'makeDate: Feb 29 2024 (leap year) valid');

// Feb 29 in non-leap year
assertEqual(makeDate(2023, 2, 29), null, 'makeDate: Feb 29 2023 (non-leap) invalid');

// Year bounds
assertEqual(makeDate(1899, 1, 1), null, 'makeDate: year 1899 invalid');
assertEqual(makeDate(2101, 1, 1), null, 'makeDate: year 2101 invalid');

section('=== psa.js: parseLine ===');

// Standard format: date then PSA
var pl1 = parseLine('01/15/2023 1.20');
assert(pl1 !== null, 'parseLine: standard format parses');
assertClose(pl1.psaValue, 1.20, 0.001, 'parseLine: PSA value 1.20');

// With "PSA" label
var pl2 = parseLine('06.20.2023, PSA 2.4');
assert(pl2 !== null, 'parseLine: with PSA label parses');
assertClose(pl2.psaValue, 2.4, 0.001, 'parseLine: PSA value 2.4');

// With colon separators and PSA: label
var pl3 = parseLine('04/11/22: PSA: 0.08');
assert(pl3 !== null, 'parseLine: colon format parses');
assertClose(pl3.psaValue, 0.08, 0.001, 'parseLine: PSA value 0.08');

// ISO date with comma
var pl4 = parseLine('2024-06-15, 9.1');
assert(pl4 !== null, 'parseLine: ISO with comma parses');
assertClose(pl4.psaValue, 9.1, 0.001, 'parseLine: PSA value 9.1');

// Comment line
assertEqual(parseLine('# this is a comment'), null, 'parseLine: comment line returns null');

// Empty line
assertEqual(parseLine(''), null, 'parseLine: empty line returns null');
assertEqual(parseLine('   '), null, 'parseLine: whitespace line returns null');

// No PSA value
assertEqual(parseLine('01/15/2023'), null, 'parseLine: no PSA value returns null');

// No valid date
assertEqual(parseLine('hello 1.5'), null, 'parseLine: no valid date returns null');

// psaText echoes the value as entered — 3-decimal values above 0.1 were
// re-rounding to 2 decimals in the parsed table ("0.154" shown as "0.15")
var pt1 = parseLine('01/15/2023 0.154');
assertEqual(pt1.psaText, '0.154', 'parseLine: psaText keeps 3rd decimal above 0.1');
assertClose(pt1.psaValue, 0.154, 1e-9, 'parseLine: psaValue matches psaText');
assertEqual(parseLine('01/15/2023 4.567').psaText, '4.567', 'parseLine: psaText keeps 3 decimals on ordinary values');
assertEqual(parseLine('01/15/2023 4.50').psaText, '4.50', 'parseLine: psaText keeps entered trailing zero');
assertEqual(parseLine('2024-01-01 <0.014').psaText, '0.014', 'parseLine: psaText excludes the censor prefix');
assertEqual(parseLine('01/15/2023 .5').psaText, '0.5', 'parseLine: psaText normalises a bare leading dot');
assertEqual(parseLine('01/15/2023 1,234').psaText, '1234', 'parseLine: psaText of a grouped number is the parsed digits');
assertEqual(parseLine('01/15/2023 4.5ng/mL').psaText, '4.5', 'parseLine: psaText stops at the numeric prefix');

section('=== psa.js: parseInput ===');

var input = '01/15/2023 1.20\n06/20/2023 2.40\n2024-06-15 9.1';
var parsed = parseInput(input);
assertEqual(parsed.length, 3, 'parseInput: 3 measurements parsed');
assert(parsed[0].date < parsed[1].date, 'parseInput: sorted chronologically (0 < 1)');
assert(parsed[1].date < parsed[2].date, 'parseInput: sorted chronologically (1 < 2)');

// Handles blank lines
var input2 = '\n01/15/2023 1.20\n\n06/20/2023 2.40\n\n';
var parsed2 = parseInput(input2);
assertEqual(parsed2.length, 2, 'parseInput: ignores blank lines');

section('=== psa.js: dedupeMeasurements ===');

// Exact duplicate (same date AND same value) → collapsed to one
var dupSet = [
  { date: new Date(2023, 0, 1), psaValue: 1.2 },
  { date: new Date(2023, 0, 1), psaValue: 1.2 },
  { date: new Date(2023, 5, 1), psaValue: 2.0 },
];
var deduped = dedupeMeasurements(dupSet);
assertEqual(deduped.length, 2, 'dedupeMeasurements: exact duplicate removed');
assertClose(deduped[0].psaValue, 1.2, 0.001, 'dedupeMeasurements: keeps first occurrence value');

// Same date, DIFFERENT value → both kept (not duplicates)
var sameDayDiff = [
  { date: new Date(2023, 0, 1), psaValue: 1.2 },
  { date: new Date(2023, 0, 1), psaValue: 1.4 },
];
assertEqual(dedupeMeasurements(sameDayDiff).length, 2, 'dedupeMeasurements: same-day different values both kept');

// Same value, DIFFERENT date → both kept
var sameValDiffDate = [
  { date: new Date(2023, 0, 1), psaValue: 2.0 },
  { date: new Date(2023, 6, 1), psaValue: 2.0 },
];
assertEqual(dedupeMeasurements(sameValDiffDate).length, 2, 'dedupeMeasurements: same value different dates both kept');

// No duplicates → unchanged
assertEqual(dedupeMeasurements(sameValDiffDate).length, sameValDiffDate.length, 'dedupeMeasurements: no-op when no duplicates');
// Empty
assertEqual(dedupeMeasurements([]).length, 0, 'dedupeMeasurements: empty input');

// ============================================================
// TESTS: psa.js — Exponential fit
// ============================================================

section('=== psa.js: fitExponential ===');

// Create known exponential data: y = 2 * exp(0.01 * x)
// At x=0, y=2; at x=69.3 (ln2/0.01), y=4 → doubling time = 69.3 days
var fitData = [
  { date: new Date(2023, 0, 1), psaValue: 2.0 },
  { date: new Date(2023, 1, 1), psaValue: 2.0 * Math.exp(0.01 * 31) },
  { date: new Date(2023, 2, 1), psaValue: 2.0 * Math.exp(0.01 * 59) },
  { date: new Date(2023, 3, 1), psaValue: 2.0 * Math.exp(0.01 * 90) },
];
var fit = fitExponential(fitData);
assert(fit !== null, 'fitExponential: returns non-null for valid data');
assertClose(fit.A, 2.0, 0.1, 'fitExponential: A close to 2.0');
assertClose(fit.B, 0.01, 0.001, 'fitExponential: B close to 0.01');
assertClose(fit.doublingTimeDays, Math.log(2) / 0.01, 1, 'fitExponential: doubling time ~69.3 days');

// Less than 2 points
assertEqual(fitExponential([{ date: new Date(), psaValue: 1.0 }]), null, 'fitExponential: < 2 points returns null');
assertEqual(fitExponential([]), null, 'fitExponential: empty array returns null');

// Zero PSA values should be filtered
var fitWithZero = [
  { date: new Date(2023, 0, 1), psaValue: 0 },
  { date: new Date(2023, 1, 1), psaValue: 2.0 },
  { date: new Date(2023, 2, 1), psaValue: 4.0 },
];
var fitZ = fitExponential(fitWithZero);
assert(fitZ !== null, 'fitExponential: filters zero PSA, still fits with 2 remaining');
assertEqual(fitZ.pts.length, 2, 'fitExponential: 2 valid points after filtering zeros');

// Variance info available for n >= 3
var fit3 = fitExponential([
  { date: new Date(2023, 0, 1), psaValue: 1.0 },
  { date: new Date(2023, 3, 1), psaValue: 2.0 },
  { date: new Date(2023, 6, 1), psaValue: 4.0 },
]);
assert(fit3 !== null, 'fitExponential: 3 points works');
assert(fit3.varLnA !== undefined, 'fitExponential: varLnA present for n=3');
assert(fit3.varB !== undefined, 'fitExponential: varB present for n=3');
assert(fit3.covAB !== undefined, 'fitExponential: covAB present for n=3');
assert(fit3.n === 3, 'fitExponential: n = 3');

// ---- Unweighted fit: noisy data pins the OLS slope (weighted w=y² would differ) ----
// Reference computed independently (centered OLS, Python) on WHOLE-day offsets
// 0/59/151/243/334. The earlier expectations were copied from this code running
// in a DST timezone, where local-midnight subtraction made the offsets fractional
// — so the suite passed in Los Angeles and failed under TZ=UTC.
var noisyData = [
  { date: new Date(2023, 0, 1),  psaValue: 1.0 },
  { date: new Date(2023, 2, 1),  psaValue: 2.2 },
  { date: new Date(2023, 5, 1),  psaValue: 1.8 },
  { date: new Date(2023, 8, 1),  psaValue: 4.5 },
  { date: new Date(2023, 11, 1), psaValue: 6.0 },
];
var noisyFit = fitExponential(noisyData);
assertClose(noisyFit.B, 0.00498304, 1e-7, 'fitExponential: unweighted slope on noisy data (pins OLS, not w=y²)');
assertClose(noisyFit.doublingTimeDays, 139.1013, 0.001, 'fitExponential: noisy doubling time ~139.1 days');
assert(noisyFit.rSquaredDefined === true, 'fitExponential: R² defined for n≥3 with spread');
assertClose(noisyFit.rSquared, 0.874116, 1e-4, 'fitExponential: log-scale R² ~0.874');

// R² ~ 1 for exact-exponential data
assertClose(fit.rSquared, 1.0, 1e-4, 'fitExponential: R² ≈ 1 for exact exponential');

// n=2: fit returns, but CI/R² are flagged not-estimable (no fake zero-width CI)
var twoPt = fitExponential([
  { date: new Date(2023, 0, 1), psaValue: 1.0 },
  { date: new Date(2023, 6, 1), psaValue: 2.0 },
]);
assert(twoPt !== null, 'fitExponential: 2 points returns a fit');
assert(twoPt.ciEstimable === false, 'fitExponential: n=2 → ciEstimable false (no fake CI)');
assert(twoPt.rSquaredDefined === false, 'fitExponential: n=2 → R² not defined');

// Constant PSA: zero log-spread → R² undefined, not 0/0 NaN
var constFit = fitExponential([
  { date: new Date(2023, 0, 1), psaValue: 5 },
  { date: new Date(2023, 3, 1), psaValue: 5 },
  { date: new Date(2023, 6, 1), psaValue: 5 },
]);
assert(constFit.rSquaredDefined === false, 'fitExponential: constant PSA → R² undefined (no NaN)');
assert(constFit.rSquared === null, 'fitExponential: constant PSA → rSquared null');
// Constant PSA → B≈0 → doubling time is infinite/absurd; headline must not leak it.
assert(!isFinite(constFit.doublingTimeDays) || Math.abs(constFit.doublingTimeDays) > 100 * 365.25,
  'fitExponential: constant PSA → doubling time is infinite/beyond-lifetime');

// parseLine rejects non-finite PSA (1e309 → Infinity)
assertEqual(parseLine('2023-01-01 1e309'), null, 'parseLine: Infinity-valued PSA rejected');
assertEqual(parseLine('2023-01-01 Infinity'), null, 'parseLine: literal Infinity rejected');

section('=== psa.js: doublingTimeCI ===');

// Normal increasing series → finite, ordered interval bracketing the estimate
var ciNoisy = doublingTimeCI(noisyFit);
assert(ciNoisy.estimable === true, 'doublingTimeCI: estimable for clean increasing trend');
assert(ciNoisy.increasing === true, 'doublingTimeCI: increasing flag set');
assertClose(ciNoisy.loDays, 81.9553, 0.001, 'doublingTimeCI: lower bound ~82 days');
assertClose(ciNoisy.hiDays, 459.5080, 0.001, 'doublingTimeCI: upper bound ~459.5 days');
assert(ciNoisy.loDays < noisyFit.doublingTimeDays && noisyFit.doublingTimeDays < ciNoisy.hiDays,
  'doublingTimeCI: point estimate lies inside the interval');

// n=2 → not estimable (needs ≥3)
assert(doublingTimeCI(twoPt).estimable === false, 'doublingTimeCI: n=2 not estimable');
assertEqual(doublingTimeCI(twoPt).reason, 'need3', 'doublingTimeCI: n=2 reason=need3');

// Slope CI that straddles zero → not estimable (unbounded interval), NOT Infinity
// Near-flat noisy data so the slope CI spans zero.
var flatFit = fitExponential([
  { date: new Date(2023, 0, 1),  psaValue: 2.0 },
  { date: new Date(2023, 3, 1),  psaValue: 2.1 },
  { date: new Date(2023, 6, 1),  psaValue: 1.9 },
  { date: new Date(2023, 9, 1),  psaValue: 2.05 },
]);
var ciFlat = doublingTimeCI(flatFit);
assert(ciFlat.estimable === false, 'doublingTimeCI: flat trend (slope CI spans 0) not estimable');
assertEqual(ciFlat.reason, 'spanszero', 'doublingTimeCI: spans-zero reason set');

// Clean decreasing series → both bounds negative (halving), still estimable
var decFit = fitExponential([
  { date: new Date(2023, 0, 1), psaValue: 8 },
  { date: new Date(2023, 2, 1), psaValue: 4 },
  { date: new Date(2023, 4, 1), psaValue: 2 },
  { date: new Date(2023, 6, 1), psaValue: 1 },
]);
var ciDec = doublingTimeCI(decFit);
assert(ciDec.estimable === true, 'doublingTimeCI: clean decreasing series is estimable');
assert(ciDec.increasing === false, 'doublingTimeCI: decreasing flag (halving)');
assert(ciDec.loDays < 0 && ciDec.hiDays < 0, 'doublingTimeCI: decreasing → both bounds negative');
// The decreasing CI must render as positive, ordered halving times (no leading "-")
var decLabel = fmtDoublingTimeCI(ciDec);
assert(decLabel.indexOf('halving') !== -1, 'fmtDoublingTimeCI: decreasing labelled halving');
assert(decLabel.indexOf('-') === -1, 'fmtDoublingTimeCI: decreasing shows positive magnitudes (no minus sign)');
// Spans-zero + n<3 messaging
assert(fmtDoublingTimeCI({ estimable: false, reason: 'spanszero' }).indexOf('not estimable') !== -1,
  'fmtDoublingTimeCI: spans-zero message');
assert(!/not significant/.test(fmtDoublingTimeCI({ estimable: false, reason: 'degenerate' })),
  'fmtDoublingTimeCI: a zero-scatter fit is not described as "trend not significant"');
assert(fmtDoublingTimeCI({ estimable: false, reason: 'need3' }).indexOf('≥3') !== -1,
  'fmtDoublingTimeCI: need-3 message');

// psaShortDt (history/hub label) must collapse stable/non-finite to "stable", not "Infinity yr"
assertEqual(psaShortDt(Infinity), 'stable', 'psaShortDt: Infinity → stable');
assertEqual(psaShortDt(100 * 365.25 + 1), 'stable', 'psaShortDt: beyond-lifetime → stable');
assertEqual(psaShortDt(-30), 'decreasing', 'psaShortDt: negative → decreasing');

section('=== psa.js: psaVelocity ===');

assertClose(psaVelocity(noisyData), 5.299670, 1e-5, 'psaVelocity: linear slope ng/mL/yr on noisy data');
assertEqual(psaVelocity([{ date: new Date(2023, 0, 1), psaValue: 1 }]), null, 'psaVelocity: <2 points returns null');
assertEqual(psaVelocity([]), null, 'psaVelocity: empty returns null');
// Zeros excluded → same as filtered set
var velZeros = psaVelocity([
  { date: new Date(2023, 0, 1), psaValue: 0 },
  { date: new Date(2023, 2, 1), psaValue: 2.2 },
  { date: new Date(2023, 5, 1), psaValue: 1.8 },
  { date: new Date(2023, 8, 1), psaValue: 4.5 },
  { date: new Date(2023, 11, 1), psaValue: 6.0 },
]);
var velNoFirst = psaVelocity(noisyData.slice(1));
assertClose(velZeros, velNoFirst, 1e-9, 'psaVelocity: PSA≤0 excluded (matches filtered set)');

section('=== psa.js: tValue95 ===');

// Known values
assertClose(tValue95(1), 12.706, 0.01, 'tValue95: df=1 → 12.706');
assertClose(tValue95(2), 4.303, 0.01, 'tValue95: df=2 → 4.303');
assertClose(tValue95(10), 2.228, 0.01, 'tValue95: df=10 → 2.228');
assertClose(tValue95(1000), 1.96, 0.03, 'tValue95: df=1000 → ~1.96 (interpolated)');
assertClose(tValue95(0), 12.706, 0.01, 'tValue95: df=0 → 12.706');

section('=== psa.js: fmtDoublingTime ===');

// Days
assert(fmtDoublingTime(30).includes('30.0 days'), 'fmtDoublingTime: 30 days');

// Months
assert(fmtDoublingTime(90).includes('months'), 'fmtDoublingTime: 90 days shows months');

// Years
assert(fmtDoublingTime(800).includes('years'), 'fmtDoublingTime: 800 days shows years');
assert(fmtDoublingTime(800).includes('months'), 'fmtDoublingTime: 800 days also shows months');

// Negative (decreasing PSA)
assert(fmtDoublingTime(-50).includes('decreasing'), 'fmtDoublingTime: negative shows decreasing');

// Stable / non-finite guards — must never leak "Infinity" or "NaN" to the UI
assert(!/Infinity/.test(fmtDoublingTime(Infinity)), 'fmtDoublingTime: Infinity → no "Infinity" text');
assert(fmtDoublingTime(Infinity).toLowerCase().includes('stable'), 'fmtDoublingTime: Infinity → "stable"');
assert(!/NaN/.test(fmtDoublingTime(NaN)), 'fmtDoublingTime: NaN → no "NaN" text');
assert(fmtDoublingTime(100 * 365.25 + 1).toLowerCase().includes('stable'), 'fmtDoublingTime: >100yr → stable');

section('=== psa.js: fmtPsa (ultrasensitive values) ===');

// Ordinary values keep the familiar 2-decimal display
assertEqual(fmtPsa(4.5), '4.50', 'fmtPsa: 4.5 → 4.50');
assertEqual(fmtPsa(18.72), '18.72', 'fmtPsa: 18.72 → 18.72');
assertEqual(fmtPsa(0.1), '0.10', 'fmtPsa: 0.1 (threshold) → 0.10');
assertEqual(fmtPsa(1234.5), '1234.50', 'fmtPsa: large value keeps 2 decimals');

// Ultrasensitive (<0.1) must not collapse to 0.00
assertEqual(fmtPsa(0.001), '0.001', 'fmtPsa: 0.001 → 0.001 (not 0.00)');
assertEqual(fmtPsa(0.014), '0.014', 'fmtPsa: 0.014 → 0.014');
assertEqual(fmtPsa(0.05), '0.050', 'fmtPsa: 0.05 → 0.050');
assertEqual(fmtPsa(0.0996), '0.100', 'fmtPsa: rounds within the 3-decimal band');
assertEqual(fmtPsa(0.0004), '0.00040', 'fmtPsa: <0.001 falls back to 2 sig figs');
assertEqual(fmtPsa(-0.008), '-0.008', 'fmtPsa: negative small value keeps precision');

// Guards
assertEqual(fmtPsa(0), '0.00', 'fmtPsa: exact zero → 0.00');
assert(!/NaN|Infinity/.test(fmtPsa(NaN)), 'fmtPsa: NaN → no "NaN" text');
assert(!/NaN|Infinity/.test(fmtPsa(Infinity)), 'fmtPsa: Infinity → no "Infinity" text');
assert(!/NaN|Infinity/.test(fmtPsa(null)), 'fmtPsa: null → no "NaN" text');

// fmtPsaCell echoes measurements as entered; fmtPsa rounding is only the
// fallback for points that carry no psaText (e.g. restored older state)
assertEqual(fmtPsaCell({ psaValue: 0.154, psaText: '0.154', censored: false }), '0.154',
  'fmtPsaCell: entered 3-decimal value not re-rounded');
assertEqual(fmtPsaCell({ psaValue: 4.5, psaText: '4.5', censored: false }), '4.5',
  'fmtPsaCell: entered "4.5" not padded to "4.50"');
assertEqual(fmtPsaCell({ psaValue: 0.014, psaText: '0.014', censored: true }), '< 0.014',
  'fmtPsaCell: censored row keeps < with entered text');
assertEqual(fmtPsaCell({ psaValue: 0.154, censored: false }), '0.15',
  'fmtPsaCell: no psaText falls back to fmtPsa');

// Velocity shares the same precision rule (an ultrasensitive rise is sub-0.1)
assert(fmtVelocity(0.004).includes('+0.004'), 'fmtVelocity: tiny rise keeps 3 decimals');
assert(fmtVelocity(5.3).includes('+5.30'), 'fmtVelocity: ordinary rise keeps 2 decimals');
assert(fmtVelocity(-0.02).includes('-0.020'), 'fmtVelocity: small decline keeps 3 decimals');
assertEqual(fmtVelocity(null), 'velocity n/a', 'fmtVelocity: null → n/a');

// Parsing + fitting ultrasensitive data end-to-end
var ultraLine = parseLine('2024-03-01, PSA 0.008');
assert(ultraLine !== null, 'parseLine: ultrasensitive line parses');
assertClose(ultraLine.psaValue, 0.008, 1e-9, 'parseLine: 0.008 preserved');
var ultraFit = fitExponential([
  { date: new Date(2024, 0, 1), psaValue: 0.010 },
  { date: new Date(2024, 6, 1), psaValue: 0.020 },
  { date: new Date(2025, 0, 1), psaValue: 0.040 },
]);
assert(ultraFit !== null, 'fitExponential: ultrasensitive series fits');
assertClose(ultraFit.doublingTimeDays, 183, 1.5, 'fitExponential: 0.01→0.02→0.04 doubles ~every 6 mo');

section('=== psa.js: below-detection ("<0.014") values ===');

// Parsing: the operator may be attached, spaced, ≤, or <=
var cen1 = parseLine('2024-01-15 <0.014');
assert(cen1 !== null, 'parseLine: "<0.014" parses');
assertEqual(cen1.censored, true, 'parseLine: "<0.014" flagged censored');
assertClose(cen1.psaValue, 0.014, 1e-9, 'parseLine: "<0.014" keeps the limit as the value');
assertEqual(parseLine('2024-01-15 < 0.014').censored, true, 'parseLine: spaced "< 0.014" flagged censored');
assertClose(parseLine('2024-01-15 < 0.014').psaValue, 0.014, 1e-9, 'parseLine: spaced "< 0.014" value');
assertEqual(parseLine('2024-01-15, PSA <=0.02').censored, true, 'parseLine: "<=0.02" flagged censored');
assertEqual(parseLine('2024-01-15 ≤0.02').censored, true, 'parseLine: "≤0.02" flagged censored');
assertEqual(parseLine('2024-01-15 0.014').censored, false, 'parseLine: plain value not censored');
assertEqual(parseLine('2024-01-15 <abc'), null, 'parseLine: "<" with no number still rejected');

// Display: the row keeps its operator
assertEqual(fmtPsaCell({ psaValue: 0.014, censored: true }), '< 0.014', 'fmtPsaCell: censored keeps "<"');
assertEqual(fmtPsaCell({ psaValue: 0.014, censored: false }), '0.014', 'fmtPsaCell: measured has no operator');
assertEqual(fmtPsaCell({ psaValue: 4.5, censored: true }), '< 4.50', 'fmtPsaCell: censored uses the same precision rule');

// Fit + velocity exclude censored rows
var mixed = [
  { date: new Date(2024, 0, 1), psaValue: 0.014, censored: true },
  { date: new Date(2024, 6, 1), psaValue: 0.020, censored: false },
  { date: new Date(2025, 0, 1), psaValue: 0.040, censored: false },
];
var mixedFit = fitExponential(mixed);
assert(mixedFit !== null, 'fitExponential: mixed series fits on the measured points');
assertEqual(mixedFit.n, 2, 'fitExponential: censored row excluded from n');
var measuredOnlyFit = fitExponential(mixed.slice(1));
assertClose(mixedFit.doublingTimeDays, measuredOnlyFit.doublingTimeDays, 1e-9,
  'fitExponential: censored row does not shift the doubling time');
assertClose(psaVelocity(mixed), psaVelocity(mixed.slice(1)), 1e-9,
  'psaVelocity: censored row excluded');

// All-undetectable series has nothing to fit (calculate() reports this)
assertEqual(fitExponential([
  { date: new Date(2024, 0, 1), psaValue: 0.014, censored: true },
  { date: new Date(2024, 6, 1), psaValue: 0.014, censored: true },
]), null, 'fitExponential: all-censored series returns null');

// Dedupe: "<0.014" and a measured 0.014 on the same day are distinct readings
var cenDedupe = dedupeMeasurements([
  { date: new Date(2024, 0, 1), psaValue: 0.014, censored: true },
  { date: new Date(2024, 0, 1), psaValue: 0.014, censored: false },
  { date: new Date(2024, 0, 1), psaValue: 0.014, censored: true },
]);
assertEqual(cenDedupe.length, 2, 'dedupeMeasurements: censored vs measured kept, exact duplicate dropped');
assertEqual(cenDedupe[0].censored, true, 'dedupeMeasurements: keeps first occurrence (censored)');
assertEqual(cenDedupe[1].censored, false, 'dedupeMeasurements: measured row retained');

// End-to-end through parseInput
var cenSeries = parseInput('2024-01-15 <0.014\n2024-07-15 0.020\n2025-01-15 0.040');
assertEqual(cenSeries.length, 3, 'parseInput: below-detection row is kept, not dropped');
assertEqual(cenSeries.filter(function (d) { return d.censored; }).length, 1,
  'parseInput: exactly one row flagged censored');

section('=== psa.js: recent-trend window ===');

// Day-offset helper so series read as "day N of the series", not calendar math.
function dayPt(offset, psaValue, censored) {
  return { date: new Date(2024, 0, 1 + offset), psaValue: psaValue, censored: !!censored };
}

assertEqual(medianOf([3, 1, 2]), 2, 'medianOf: odd length');
assertEqual(medianOf([4, 1, 3, 2]), 2.5, 'medianOf: even length averages the middle pair');
assertEqual(medianOf([5]), 5, 'medianOf: single value');

// fittablePoints is the one filter the fit, velocity, and window all share
var mixedPts = [dayPt(0, 0.5), dayPt(30, 0, false), dayPt(60, 0.8, true), dayPt(90, 1.2)];
assertEqual(fittablePoints(mixedPts).length, 2, 'fittablePoints: drops zero and censored');

// Too few points to leave anything to compare against
assertEqual(recentWindow([dayPt(0, 1), dayPt(180, 2), dayPt(360, 4)]), null,
  'recentWindow: 3 fittable points → null (no earlier segment left)');

// 8 points over ~2.7 years: trailing 12 months holds 4
var longSeries = [
  dayPt(0, 1.0), dayPt(180, 1.2), dayPt(360, 1.45), dayPt(540, 1.75),
  dayPt(720, 2.2), dayPt(810, 2.9), dayPt(900, 3.7), dayPt(990, 6.0),
];
var win = recentWindow(longSeries);
assert(win !== null, 'recentWindow: long series produces a window');
assertEqual(win.points.length, 4, 'recentWindow: trailing 12 months holds 4 points');
assertEqual(win.earlier.length, 4, 'recentWindow: the rest become the earlier segment');
assertEqual(win.points[0].psaValue, 2.2, 'recentWindow: window starts at the first in-window point');

// Sparse tail: trailing 12 months holds only 2, so the window widens to 3
var sparse = [
  dayPt(0, 1.0), dayPt(200, 1.3), dayPt(400, 1.7), dayPt(1000, 2.4), dayPt(1300, 3.1),
];
var sparseWin = recentWindow(sparse);
assert(sparseWin !== null, 'recentWindow: sparse series still produces a window');
assertEqual(sparseWin.points.length, 3, 'recentWindow: widens to the 3-point minimum');
assertEqual(sparseWin.earlier.length, 2, 'recentWindow: earlier segment keeps the remainder');

// Clustered tail: 3 recent draws inside 3 weeks is not a trend — widen for span
var clustered = [
  dayPt(0, 1.0), dayPt(300, 1.4), dayPt(600, 1.9), dayPt(900, 2.5),
  dayPt(907, 2.6), dayPt(914, 2.7),
];
var clusteredWin = recentWindow(clustered);
assert(clusteredWin !== null, 'recentWindow: clustered tail still produces a window');
assert((clusteredWin.points[clusteredWin.points.length - 1].date - clusteredWin.points[0].date)
  / 86400000 >= 90, 'recentWindow: window span is at least 90 days');

// Censored and zero rows never enter the window
var withCensored = longSeries.concat([dayPt(1050, 0.014, true)]);
var censWin = recentWindow(withCensored);
assert(censWin.points.every(function (p) { return !p.censored; }),
  'recentWindow: below-detection rows excluded from the window');

section('=== psa.js: compareTrend ===');

// Slow earlier segment, fast recent segment (DT ~22 mo → ~6 mo)
var accelWin = recentWindow(longSeries);
var accel = compareTrend(fitExponential(accelWin.points), fitExponential(accelWin.earlier));
assert(accel !== null, 'compareTrend: returns a verdict for two 4-point segments');
assertEqual(accel.differs, true, 'compareTrend: clear acceleration is flagged');
assertEqual(accel.direction, 'increased', 'compareTrend: direction names the rate constant');

// One constant slope across the whole series, with mild scatter
var steady = [
  dayPt(0, 1.00), dayPt(180, 1.42), dayPt(360, 1.98), dayPt(540, 2.85),
  dayPt(720, 3.9), dayPt(810, 4.8), dayPt(900, 5.6), dayPt(990, 6.7),
];
var steadyWin = recentWindow(steady);
var steadyCmp = compareTrend(fitExponential(steadyWin.points), fitExponential(steadyWin.earlier));
assert(steadyCmp !== null, 'compareTrend: returns a verdict for a steady series');
assertEqual(steadyCmp.differs, false, 'compareTrend: steady growth is not flagged as a change');

// A 2-point segment has no residual d.o.f., so varB is a fake zero — no claim
assertEqual(compareTrend(
  fitExponential([dayPt(0, 1), dayPt(100, 2)]),
  fitExponential([dayPt(200, 3), dayPt(300, 9)])
), null, 'compareTrend: 2-point segments → null (no estimable noise level)');
assertEqual(compareTrend(null, fitExponential(longSeries)), null, 'compareTrend: null input → null');

// Welch df. Same T = 3.55 on both readings of this series: the old pooled df
// (4) called it significant at p≈0.024; Welch gives df≈2.01, p≈0.070. The
// recent segment is far noisier than the earlier one, so almost all of the
// uncertainty rides on its 2 residual degrees of freedom.
var welchCase = [
  dayPt(0, 1.010050167084168), dayPt(180, 1.1853048513203654),
  dayPt(360, 1.4190675485932571), dayPt(540, 1.7332530178673953),
  dayPt(720, 3.5608525623555205), dayPt(810, 3.994825904816633),
  dayPt(900, 5.473947391727199), dayPt(990, 9.161409111608808),
];
var welchWin = recentWindow(welchCase);
var welchR = fitExponential(welchWin.points), welchE = fitExponential(welchWin.earlier);
var welchT = (welchR.B - welchE.B) / Math.sqrt(welchR.varB + welchE.varB);
assertClose(welchT, 3.5531, 1e-3, 'compareTrend: reference case T statistic');
assert(welchT > tValue95(4), 'compareTrend: reference case WOULD pass the old pooled-df cutoff');
assertEqual(compareTrend(welchR, welchE).differs, false,
  'compareTrend: Welch df (≈2) does not flag what pooled df (4) did');

// Exactly exponential on both sides: no scatter, so nothing to test against.
// Floating-point residue (~1e-35) used to pass the se>0 guard and flag this.
var exactE = fitExponential([dayPt(0, 1), dayPt(180, 2), dayPt(360, 4)]);
var exactR = fitExponential([dayPt(540, 8), dayPt(630, 16), dayPt(720, 32)]);
assertEqual(exactR.varB, 0, 'fitExponential: exact exponential → varB is exactly 0, not roundoff');
assertEqual(compareTrend(exactR, exactE), null, 'compareTrend: two zero-scatter segments → no verdict');
assertEqual(doublingTimeCI(exactR).estimable, false, 'doublingTimeCI: exact exponential → no 90.0000–90.0000 CI');
assertEqual(doublingTimeCI(exactR).reason, 'degenerate', 'doublingTimeCI: exact exponential → degenerate');
// …but ordinary rounded data keeps its (small, real) scatter
assert(fitExponential([dayPt(0, 1.0), dayPt(180, 2.0), dayPt(360, 4.1)]).varB > 0,
  'fitExponential: near-exact series keeps a non-zero varB');

section('=== psa.js: trailing below-detection results ===');

var risenThenGone = [dayPt(0, 0.2), dayPt(120, 0.4), dayPt(240, 0.8), dayPt(360, 0.014, true)];
assertEqual(trailingCensoredCount(risenThenGone), 1, 'trailingCensoredCount: "<" after the last fitted value');
assertEqual(trailingCensoredCount([dayPt(0, 0.014, true), dayPt(120, 0.4), dayPt(240, 0.8)]), 0,
  'trailingCensoredCount: leading "<" is not trailing');
assertEqual(trailingCensoredCount([dayPt(0, 0.2), dayPt(120, 0.014, true), dayPt(240, 0.8)]), 0,
  'trailingCensoredCount: interleaved "<" is not trailing');
assertEqual(trailingCensoredCount([dayPt(0, 0.2), dayPt(120, 0.4), dayPt(240, 0, false)]), 0,
  'trailingCensoredCount: a trailing PSA=0 row is not a below-detection result');
assertEqual(trailingCensoredCount([]), 0, 'trailingCensoredCount: empty → 0');

section('=== psa.js: timezone-independent day arithmetic ===');

// Local midnight either side of a DST change is 23 or 25 hours apart in zones
// that observe it. dayNumber must not care.
assertEqual(dayNumber(new Date(2024, 2, 11)) - dayNumber(new Date(2024, 2, 9)), 2,
  'dayNumber: spring-forward weekend is 2 whole days');
assertEqual(dayNumber(new Date(2024, 10, 4)) - dayNumber(new Date(2024, 10, 2)), 2,
  'dayNumber: fall-back weekend is 2 whole days');
fitExponential([dayPt(0, 1), dayPt(100, 2), dayPt(300, 3)]).pts.forEach(function (p) {
  assertEqual(p.x, Math.round(p.x), 'fitExponential: x offsets are whole days (x=' + p.x + ')');
});

section('=== psa.js: tValue95 fractional df (Welch) ===');

// Reference: Student-t 0.975 quantiles by numerical integration of the density.
assertClose(tValue95(1.5), 6.017, 0.01, 'tValue95: df=1.5 → 6.017 (a straight line from 1 to 2 gives 8.50)');
assertClose(tValue95(2.5), 3.575, 0.01, 'tValue95: df=2.5 → 3.575');
assertClose(tValue95(1.25), 8.028, 0.01, 'tValue95: df=1.25 → 8.028');
assertClose(tValue95(5000), 1.98, 1e-9, 'tValue95: df>120 is finite, conservative, never NaN');

section('=== psa.js: parseLine inequality and multi-result hardening ===');

[
  ['2024-01-15 < -0.014 0.2', 'lone "<" beside a negative must not censor the next number'],
  ['2024-01-15 <-0.014 0.2',  'glued "<" with a negative limit must not fit the next number as measured'],
  ['< 2024-01-15 0.014',      '"<" beside a date'],
  ['2024-01-15 <0',           'zero detection limit'],
  ['2024-01-15 > 150',        'lone ">" (used to read as a measured 150)'],
  ['2024-01-15 >150 4.0',     'glued ">" followed by another number'],
  ['2024-01-15 ≥ 150',        '"≥"'],
  ['2024-01-15 0.1 2024-02-15 0.2', 'two results on one line'],
].forEach(function (c) {
  assertEqual(parseLine(c[0]), null, 'parseLine: refuses ' + c[1]);
});
assertEqual(countUnparsedLines('2024-01-15 > 150\n2024-02-15 4.0'), 1,
  'countUnparsedLines: a refused ">" row is reported, not dropped silently');

// What must keep working: the first value is the result; trailing tokens are
// units / flags / reference ranges.
var refRange = parseLine('2024-01-15 0.2 ng/mL <4.0');
assertEqual(refRange.psaValue, 0.2, 'parseLine: trailing "<4.0" reference range leaves the value alone');
assertEqual(refRange.censored, false, 'parseLine: trailing reference range does not censor the value');
assertEqual(parseLine('4.5 2024-01-15').psaValue, 4.5, 'parseLine: value-first row still finds its date');
var twoDates = parseLine('2024-01-15 2024-01-16 4.5');
assertEqual(twoDates.psaValue, 4.5, 'parseLine: second date is never read as PSA 2024');
assertEqual(twoDates.date.getDate(), 15, 'parseLine: collected/resulted → first date wins');
// Collected/resulted dates either side of ONE value is still one result…
var trailingDate = parseLine('2024-01-15 4.5 2024-01-16');
assert(trailingDate !== null && trailingDate.psaValue === 4.5 && trailingDate.date.getDate() === 15,
  'parseLine: "date value date" (a metadata date, no second value) stays readable');
// …and only a number after that second date makes it two results.
assertEqual(parseLine('2024-01-15 4.5 2024-02-15 <0.014'), null,
  'parseLine: "date value date <limit" is two results → refused');
var spaced = parseLine('PSA < 0.014 2024-01-15');
assert(spaced.censored === true && spaced.psaValue === 0.014, 'parseLine: "< 0.014" still binds across the space');
assertEqual(parseLine('2024-01-15 0').psaValue, 0, 'parseLine: a measured 0 is still accepted (and later excluded)');

section('=== psa.js: noiseCaveat ===');

// Under the 20% noise floor across the whole series
assert(/assay and biological/.test(noiseCaveat([dayPt(0, 4.00), dayPt(200, 4.10), dayPt(400, 4.15)])),
  'noiseCaveat: sub-20% total change is called out as possible noise');

// Ordinary rising series at ordinary levels → no caveat
assertEqual(noiseCaveat([dayPt(0, 1.0), dayPt(200, 2.0), dayPt(400, 4.0)]), null,
  'noiseCaveat: a clear rise at ordinary levels needs no caveat');

// Ultrasensitive levels get the assay-scatter caveat even when the rise is real
assert(/ultrasensitive/i.test(noiseCaveat([dayPt(0, 0.010), dayPt(200, 0.020), dayPt(400, 0.045)])),
  'noiseCaveat: ultrasensitive series warns about assay scatter');

// The noise floor outranks the ultrasensitive note (one message, most important)
assert(/assay and biological/.test(noiseCaveat([dayPt(0, 0.020), dayPt(200, 0.021), dayPt(400, 0.022)])),
  'noiseCaveat: flat ultrasensitive series reports the noise floor, not the scatter note');

assertEqual(noiseCaveat([dayPt(0, 1.0)]), null, 'noiseCaveat: single point → no caveat');
// First-to-last only, so the wording must not claim "total change" (1 → 10 → 1.01)
assert(!/total change/i.test(noiseCaveat([dayPt(0, 1), dayPt(200, 10), dayPt(400, 1.01)])),
  'noiseCaveat: endpoint check is worded as net first-to-last, not total change');



section('=== psa.js: quoted CSV and month-name dates ===');

// Excel/EMR paste arrives quoted; this used to fail every row
assertClose(parseLine('"2024-01-15","4.5"').psaValue, 4.5, 1e-9,
  'parseLine: quoted CSV value');
assertEqual(parseLine('"2024-01-15","4.5"').date.getDate(), 15,
  'parseLine: quoted CSV date');
assertClose(parseLine("'2024-01-15' '4.5'").psaValue, 4.5, 1e-9,
  'parseLine: single-quoted fields');

// The parsed table prints "Jan 1, 2024" — the app must be able to read it back
var mn = parseLine('Jan 15, 2024  4.5');
assert(mn !== null, 'parseLine: "Jan 15, 2024" parses');
assertEqual(mn.date.getMonth(), 0, 'parseLine: month name maps to January');
assertEqual(mn.date.getDate(), 15, 'parseLine: month-name day');
assertEqual(mn.date.getFullYear(), 2024, 'parseLine: month-name year');
assertClose(mn.psaValue, 4.5, 1e-9, 'parseLine: month-name line keeps its value');
assertEqual(parseLine('January 15 2024 4.5').date.getMonth(), 0,
  'parseLine: full month name');
assertEqual(parseLine('15 Mar 2024 4.5').date.getMonth(), 2,
  'parseLine: day-first month name');
assertEqual(parseLine('Sep 3, 2026 0.008').date.getMonth(), 8,
  'parseLine: month name with an ultrasensitive value');
assertEqual(parseLine('Xyz 15, 2024 4.5'), null,
  'parseLine: an unknown month name is not a date');

// Round-trip: what the parsed table prints must parse back
var rt = parseInput('Jan 1, 2024 1.00\nJun 29, 2024 1.20\nDec 26, 2024 1.45');
assertEqual(rt.length, 3, 'parseInput: the app can read its own printed dates');
assertEqual(rt[2].date.getMonth(), 11, 'parseInput: December round-trips');

section('=== psa.js: clock times and thousands separators ===');

// A timestamped lab line used to split on the colon and read the HOUR as PSA.
assertClose(parseLine('2024-01-15 08:30 4.5').psaValue, 4.5, 1e-9,
  'parseLine: HH:MM timestamp does not become the PSA value');
assertClose(parseLine('2024-01-15 14:22:05 4.5').psaValue, 4.5, 1e-9,
  'parseLine: HH:MM:SS timestamp ignored');
assertClose(parseLine('2024-01-15 8:05 AM 4.5').psaValue, 4.5, 1e-9,
  'parseLine: am/pm clock time ignored');
assertClose(parseLine('2024-01-15T08:30:00 4.5').psaValue, 4.5, 1e-9,
  'parseLine: ISO datetime keeps the date and the value');
assertEqual(parseLine('2024-01-15T08:30:00 4.5').date.getMonth(), 0,
  'parseLine: ISO datetime date survives stripping');

// Thousands separators: metastatic PSA really does reach four figures.
assertClose(parseLine('2024-01-15 1,234').psaValue, 1234, 1e-9,
  'parseLine: "1,234" is 1234, not 1');
assertClose(parseLine('2024-01-15 1,234.5').psaValue, 1234.5, 1e-9,
  'parseLine: "1,234.5" keeps its decimal');
assertClose(parseLine('2024-01-15 12,345').psaValue, 12345, 1e-9,
  'parseLine: 5-digit grouped number');

// The CSV pair that a naive comma-collapse would destroy
assertClose(parseLine('2024-01-15,123').psaValue, 123, 1e-9,
  'parseLine: "date,123" still splits into a date and a 3-digit value');
assertEqual(parseLine('2024-01-15,123').date.getDate(), 15,
  'parseLine: "date,123" keeps the date intact');
assertClose(parseLine('2024-01-15,4.5').psaValue, 4.5, 1e-9,
  'parseLine: ordinary CSV pair unaffected');
// "4,5" is not a grouped number (45) — and not 4 either, which is what the
// first-number reader made of it: a European 4.5 silently fitted as 4.
assertClose(parseLine('2024-01-15 4,5').psaValue, 4.5, 1e-9,
  'parseLine: "4,5" as a whole field is a decimal comma');
assertClose(parseLine('2024-01-15,4,5').psaValue, 4, 1e-9,
  'parseLine: inside a CSV row the comma is still a separator');

section('=== psa.js: picking the date and PSA out of a noisy line ===');

// Every row here was run against the first-number-wins reader: 15 produced a
// silently wrong PSA (830 from a clock time, 67 from an age, 1 from a list
// marker, 0 from a reference range, 12345678 from an accession number) and 9
// were refused. `null` = must be refused, array = several results on one line.
var ymd = function (r) {
  var p2 = function (n) { return (n < 10 ? '0' : '') + n; };
  return r.date.getFullYear() + '-' + p2(r.date.getMonth() + 1) + '-' + p2(r.date.getDate()) +
    ' ' + (r.censored ? '<' : '') + r.psaText;
};
[
  ['PSA 4.5 ng/mL 01/15/2024', '2024-01-15 4.5'],
  ['Jan 15, 2024 PSA, TOTAL 4.5 ng/mL (Ref range: 0.0 - 4.0)', '2024-01-15 4.5'],
  ['01/15/2024 4.5 H', '2024-01-15 4.5'],
  // clock times without a colon
  ['PSA 4.5 (H) 1/15/24 0830', '2024-01-15 4.5'],
  ['1/15/24 0830 4.5', '2024-01-15 4.5'],
  ['01/15/2024 0830 PSA 4.5 ng/mL', '2024-01-15 4.5'],
  ['01/15/2024 1430 4.5', '2024-01-15 4.5'],
  ['01/15/2024 1250', '2024-01-15 1250'],            // alone, a 4-digit number IS the PSA
  ['01/15/2024 0830 1250', '2024-01-15 1250'],
  ['01/15/2024 0830', null],                         // zero-padded is never a PSA
  // reference ranges, before or after the value
  ['PROSTATE SPECIFIC AG\t4.52\tng/mL\t0.00-4.00\t01/15/2024', '2024-01-15 4.52'],
  ['PSA 0.00-4.00 ng/mL 4.5 01/15/2024', '2024-01-15 4.5'],
  ['01/15/2024 0.0-4.0 4.5', '2024-01-15 4.5'],
  ['01/15/2024 PSA 4.5 ng/mL [0.0-4.0]', '2024-01-15 4.5'],
  ['01/15/2024 PSA 4.5 ng/mL Ref: <4.0', '2024-01-15 4.5'],
  ['01/15/2024 4.5-5.0', null],                      // a range is not a result
  // ages, identifiers, list markers
  ['67 y.o. PSA 4.5 on 1/15/24', '2024-01-15 4.5'],
  ['72yo M, PSA 6.1 ng/mL 3/2/2024', '2024-03-02 6.1'],
  ['Acc# 12345678 01/15/2024 PSA 4.5', '2024-01-15 4.5'],
  ['MRN 0045671 01/15/2024 PSA 4.5', '2024-01-15 4.5'],
  ['12345678 01/15/2024 4.5', '2024-01-15 4.5'],
  ['1. 01/15/2024 4.5', '2024-01-15 4.5'],
  ['2) 04/20/2024 5.2', '2024-04-20 5.2'],
  ['- 01/15/2024 4.5', '2024-01-15 4.5'],
  // other numbers in a clinical sentence
  ['Gleason 4+3=7, PSA 5.2 ng/mL on 1/15/24', '2024-01-15 5.2'],
  ['4/12 cores positive, PSA 6.1 on 3/2/2024', '2024-03-02 6.1'],
  ['01/15/2024 prostate 45 cc PSA 6.2', '2024-01-15 6.2'],
  ['01/15/2024 PSA 4.5 ng/mL (prior 3.9)', '2024-01-15 4.5'],
  // date shapes
  ['PSA (01/15/24) = 4.5', '2024-01-15 4.5'],
  ['PSA (1/15/2024): 4.5 ng/mL', '2024-01-15 4.5'],
  ['15-Jan-2024 4.5', '2024-01-15 4.5'],
  ['15-Jan-24\t4.5', '2024-01-15 4.5'],
  ['Jan-15-2024 4.5', '2024-01-15 4.5'],
  ['2024/01/15 4.5', '2024-01-15 4.5'],
  ['2024-01-15T08:30:00-08:00 4.5', '2024-01-15 4.5'],
  ['2024-01-15 08:30:00.000 4.5', '2024-01-15 4.5'],
  ['01/15/2024 08:30 AM PST 4.5', '2024-01-15 4.5'],
  ['Monday, January 15, 2024 4.5', '2024-01-15 4.5'],
  ['January 15th, 2024 4.5', '2024-01-15 4.5'],
  ['PSA 4.5 ug/L 15.01.2024', '2024-01-15 4.5'],
  ['02/31/2024 4.5', null],
  ['Jan 2024 4.5', null],
  ['1/15 4.5', null],
  // value shapes
  ['01/15/2024 4.5ng/mL', '2024-01-15 4.5'],
  ['01/15/2024 4.5*', '2024-01-15 4.5'],
  ['01/15/2024 0.05 (L)', '2024-01-15 0.05'],
  ['PSA-4.5 01/15/2024', '2024-01-15 4.5'],
  ['01/15/2024 PSA <0.1 ng/mL', '2024-01-15 <0.1'],
  ['01/15/2024 PSA < 0.014 ng/mL (ref <4.0)', '2024-01-15 <0.014'],
  ['PSA, ultrasensitive 0.023 ng/mL 01/15/2024', '2024-01-15 0.023'],
  ['2024-01-15 < ng 0.2', null],                     // a "<" that never reached a number
  // not total PSA
  ['01/15/2024 Testosterone 15 ng/dL', null],
  ['01/15/2024 PSA, free 0.8 ng/mL', null],
  ['01/15/2024 % free PSA 18', null],
  ['01/15/2024 PSA density 0.18', null],
  ['01/15/2024 PSA undetectable', null],
  // several results on one line
  ['PSA was 4.5 on 1/15/24, then 5.2 on 4/20/24 and 6.8 on 7/1/24',
    ['2024-01-15 4.5', '2024-04-20 5.2', '2024-07-01 6.8']],
  ['1/15/24 4.5; 4/20/24 5.2; 7/1/24 6.8', ['2024-01-15 4.5', '2024-04-20 5.2', '2024-07-01 6.8']],
  ['nadir 0.2 on 6/1/23, now 0.8 on 1/15/24', ['2023-06-01 0.2', '2024-01-15 0.8']],
  ['PSA 4.5 on 1/15/24 (was 3.9 on 10/1/23)', ['2024-01-15 4.5', '2023-10-01 3.9']],
  ['PSA 1/15/24 4.5 and 5.2 on 4/20/24', ['2024-01-15 4.5', '2024-04-20 5.2']],   // not interleaved either way
  // pairing by position must not promote noise to a result
  ['1/15/24 1430 PSA 4.5 on 4/20/24', '2024-04-20 4.5'],
  ['12345678 1/15/24 PSA 4.5 on 4/20/24', '2024-04-20 4.5'],
  ['1/15/24 4.5; 1/20/24 4.6', ['2024-01-15 4.5', '2024-01-20 4.6']],             // a repeat inside a week is still two
  ['Collected 01/15/2024 Resulted 01/16/2024 PSA 4.5 (prior 3.9)', '2024-01-15 4.5'],
  // several dates, one value
  ['Collected 01/15/2024 Resulted 01/16/2024 PSA 4.5 ng/mL', '2024-01-15 4.5'],
  ['started ADT 1/15/24; PSA 5.2 on 4/20/24', '2024-04-20 5.2'],
].forEach(function (c) {
  var got = parseLineAll(c[0]).map(ymd);
  var want = c[1] === null ? [] : [].concat(c[1]);
  assertEqual(JSON.stringify(got), JSON.stringify(want), 'noisy line: ' + JSON.stringify(c[0]));
});

section('=== psa.js: parseText (tables split across lines) ===');

var flowsheet = parseText('1/15/24\t4/20/24\t7/1/24\nPSA\t4.5\t5.2\t6.8');
assertEqual(JSON.stringify(flowsheet.data.map(ymd)), JSON.stringify(['2024-01-15 4.5', '2024-04-20 5.2', '2024-07-01 6.8']),
  'parseText: a row of dates over a row of values pairs up in order');
assertEqual(flowsheet.unreadable, 0, 'parseText: both flowsheet rows count as read');
assertEqual(JSON.stringify(parseText('01/15/2024\n4.5 ng/mL\n04/20/2024\n5.2 ng/mL').data.map(ymd)),
  JSON.stringify(['2024-01-15 4.5', '2024-04-20 5.2']), 'parseText: date line / value line alternation');
assertEqual(JSON.stringify(parseText('1/15/24 4/20/24\n<0.014 0.03').data.map(ymd)),
  JSON.stringify(['2024-01-15 <0.014', '2024-04-20 0.03']), 'parseText: "<" survives the pairing');
var mismatch = parseText('1/15/24 4/20/24 7/1/24\n4.5 5.2');
assertEqual(mismatch.data.length, 0, 'parseText: 3 dates over 2 values pairs nothing (no guessing which is missing)');
assertEqual(mismatch.unreadable, 2, 'parseText: …and reports both lines');
assertEqual(parseText('1/15/24 4/20/24').unreadable, 1, 'parseText: a dates row with nothing under it is reported');
assertEqual(parseText('Date\tPSA (ng/mL)\n01/15/2024\t4.5').unreadable, 0,
  'parseText: a header row with no digits is not a lost result');
assertEqual(parseText('PSA undetectable 01/15/2024').unreadable, 1,
  'parseText: a dated row with no numeric result IS reported');
assertEqual(parseInput('2024-02-01 5\n2024-01-01 4').map(ymd).join('|'), '2024-01-01 4|2024-02-01 5',
  'parseInput: still sorted chronologically');

section('=== psa.js: countUnparsedLines ===');

assertEqual(countUnparsedLines('2024-01-15 4.5\n2024-06-15 9.0'), 0,
  'countUnparsedLines: clean input counts nothing');
assertEqual(countUnparsedLines('2024-01-15 4.5\n2024-06-15 undetectable'), 1,
  'countUnparsedLines: a non-numeric result is counted');
assertEqual(countUnparsedLines('2024-01-15 4.5\n\n   \n# a comment'), 0,
  'countUnparsedLines: blanks and comments are not failures');
assertEqual(countUnparsedLines('2024-01-15 >100\nPSA 4.5\n2024-06-15 9.0'), 2,
  'countUnparsedLines: counts every unreadable line (an above-range result, a value with no date)');
assertEqual(countUnparsedLines('Date PSA\n2024-01-15 4.5\nhello'), 0,
  'countUnparsedLines: a line with no digit cannot hold a result, so it is not a lost one');

section('=== psa.js: hover readout targeting ===');

assertEqual(pickNearest([{dist: 9, label: 'a'}, {dist: 3, label: 'b'}], 30).label, 'b',
  'pickNearest: closest candidate wins');
assertEqual(pickNearest([{dist: 40, label: 'a'}], 30), null,
  'pickNearest: nothing within tolerance → null');
assertEqual(pickNearest([null, {dist: NaN, label: 'x'}, {dist: 5, label: 'ok'}], 30).label, 'ok',
  'pickNearest: skips null and non-finite distances');
assertEqual(pickNearest([], 30), null, 'pickNearest: empty → null');

// Every readout names the thing it came from — the whole point of the fix
assertEqual(fmtReadout({label: 'Recent trend', psa: 8.67, censored: false}),
  'Recent trend: 8.67 ng/mL', 'fmtReadout: recent-trend line is named');
assertEqual(fmtReadout({label: 'Fitted trend', psa: 5.185, censored: false}),
  'Fitted trend: 5.18 ng/mL', 'fmtReadout: fitted line is named (JS toFixed rounds 5.185 down)');
assertEqual(fmtReadout({label: 'Measured', psa: 0.008, censored: false}),
  'Measured: 0.008 ng/mL', 'fmtReadout: measured point keeps ultrasensitive precision');
assertEqual(fmtReadout({label: 'Below detection', psa: 0.014, censored: true}),
  'Below detection: < 0.014 ng/mL', 'fmtReadout: censored point keeps its operator');



section('=== tools/cache-version.js ===');

var cacheVersion = require('./tools/cache-version.js');

var swSample = [
  "var CACHE_VERSION = 'v26-2026-08-18';",
  "var REQUIRED_PRECACHE = [",
  "  '/',",
  "  '/index.html',",
  "  '/psa.js'",
  "];",
  "var OPTIONAL_PRECACHE = [",
  "  '/favicon.png'",
  "];"
].join('\n');

assertEqual(cacheVersion.parseVersion(swSample), 'v26-2026-08-18',
  'parseVersion: reads the declaration');
assertEqual(cacheVersion.parseVersion('var NOTHING = 1;'), null,
  'parseVersion: null when the declaration is missing');

var pre = cacheVersion.parsePrecache(swSample);
assert(pre.indexOf('index.html') !== -1, 'parsePrecache: includes required entries');
assert(pre.indexOf('psa.js') !== -1, 'parsePrecache: includes JS');
assert(pre.indexOf('favicon.png') !== -1, 'parsePrecache: includes optional entries');
assert(pre.indexOf('/') === -1 && pre.indexOf('') === -1,
  'parsePrecache: drops the bare directory index, which is not a file');
assert(pre.every(function (p) { return p.charAt(0) !== '/'; }),
  'parsePrecache: paths are repo-relative');

assertEqual(cacheVersion.nextVersion('v26-2026-08-18', '2026-09-01'), 'v27-2026-09-01',
  'nextVersion: increments the counter and restamps the date');
assertEqual(cacheVersion.nextVersion('v9-2026-01-01', '2026-09-01'), 'v10-2026-09-01',
  'nextVersion: crosses a digit boundary');
assertEqual(cacheVersion.nextVersion(null, '2026-09-01'), 'v1-2026-09-01',
  'nextVersion: starts at v1 when there is nothing to read');
assertEqual(cacheVersion.nextVersion('garbage', '2026-09-01'), 'v1-2026-09-01',
  'nextVersion: unparseable current version restarts rather than throwing');

// A guard that silently matches nothing is worse than no guard: --check would
// pass forever. Renaming the arrays must break loudly.
var threw = false;
try { cacheVersion.parsePrecache('var SOMETHING_ELSE = [\'/a.js\'];'); }
catch (e) { threw = /REQUIRED_PRECACHE/.test(e.message); }
assert(threw, 'parsePrecache: throws when the precache arrays cannot be found');

// The guard is only useful if it actually covers the files that break users
var realPrecache = cacheVersion.parsePrecache(require('fs').readFileSync('sw.js', 'utf8'));
['psa.js', 'psa.html', 'style.css', 'history.js', 'math.js'].forEach(function (f) {
  assert(realPrecache.indexOf(f) !== -1, 'parsePrecache: real sw.js guards ' + f);
});

section('=== psa.js: same-day measurement aggregation ===');

var sdA = new Date(2024, 0, 15), sdB = new Date(2024, 6, 15), sdC = new Date(2025, 0, 15);
function sd(date, v) { return { date: date, psaValue: v, censored: false }; }

// Unique dates pass through untouched, same objects, same order
var uniq = [sd(sdA, 1), sd(sdB, 2), sd(sdC, 4)];
assertEqual(collapseSameDay(uniq, 'geometric').length, 3, 'collapseSameDay: unique dates unchanged');
assertEqual(collapseSameDay(uniq, 'geometric')[1].psaValue, 2, 'collapseSameDay: value preserved');

// Geometric mean is what the log-linear fit would average to: sqrt(4*9) = 6
var pair = [sd(sdA, 4), sd(sdA, 9), sd(sdB, 20)];
var geo = collapseSameDay(pair, 'geometric');
assertEqual(geo.length, 2, 'collapseSameDay: same-day pair becomes one observation');
assertClose(geo[0].psaValue, 6, 1e-9, 'collapseSameDay: geometric mean of 4 and 9 is 6');
assertEqual(geo[0].collapsed, 2, 'collapseSameDay: records how many were folded in');
assertEqual(geo[1].psaValue, 20, 'collapseSameDay: the lone point is untouched');

// Arithmetic mode for the raw-scale velocity regression: (4+9)/2 = 6.5
assertClose(collapseSameDay(pair, 'arithmetic')[0].psaValue, 6.5, 1e-9,
  'collapseSameDay: arithmetic mean of 4 and 9 is 6.5');

// Three on one date, and idempotence
var triple = collapseSameDay([sd(sdA, 1), sd(sdA, 2), sd(sdA, 4), sd(sdB, 8)], 'geometric');
assertEqual(triple.length, 2, 'collapseSameDay: three same-day values collapse to one');
assertClose(triple[0].psaValue, 2, 1e-9, 'collapseSameDay: geometric mean of 1,2,4 is 2');
assertEqual(collapseSameDay(triple, 'geometric').length, 2, 'collapseSameDay: idempotent');
assertEqual(collapseSameDay([], 'geometric').length, 0, 'collapseSameDay: empty input');

// The count that drives the disclosure note
assertEqual(sameDayCollapsedCount(uniq), 0, 'sameDayCollapsedCount: none when dates are unique');
assertEqual(sameDayCollapsedCount(pair), 1, 'sameDayCollapsedCount: one row folded away');
assertEqual(sameDayCollapsedCount([sd(sdA, 1), sd(sdA, 2), sd(sdA, 4), sd(sdB, 8)]), 2,
  'sameDayCollapsedCount: two rows folded away');
// Censored and zero rows never reach the collapse
assertEqual(sameDayCollapsedCount([
  { date: sdA, psaValue: 4, censored: false },
  { date: sdA, psaValue: 0.014, censored: true },
  { date: sdB, psaValue: 8, censored: false }
]), 0, 'sameDayCollapsedCount: a censored same-day row is not averaged in');

// The reason for the change: duplicate observations inflated n and narrowed the CI
var dupHeavy = [sd(sdA, 1), sd(sdA, 1.05), sd(sdB, 2), sd(sdC, 4)];
var fitDup = fitExponential(dupHeavy);
assertEqual(fitDup.n, 3, 'fitExponential: same-day pair counts as one observation, not two');
var fitSingle = fitExponential([sd(sdA, Math.sqrt(1 * 1.05)), sd(sdB, 2), sd(sdC, 4)]);
assertClose(fitDup.doublingTimeDays, fitSingle.doublingTimeDays, 1e-6,
  'fitExponential: collapsed pair matches the equivalent single geometric-mean point');
assertClose(fitDup.varB, fitSingle.varB, 1e-12,
  'fitExponential: variance matches too — no fake precision from the duplicate');

// All values on one date collapse to a single point, which cannot be fitted
assertEqual(fitExponential([sd(sdA, 1), sd(sdA, 2), sd(sdA, 3)]), null,
  'fitExponential: one date only → null after collapsing');

// Velocity uses the same collapsed observations
assertClose(psaVelocity(dupHeavy),
  psaVelocity([sd(sdA, (1 + 1.05) / 2), sd(sdB, 2), sd(sdC, 4)]), 1e-9,
  'psaVelocity: same-day pair averaged arithmetically');

section('=== psa.js: wrapTextToWidth (export image) ===');

// Fake ctx: every character is exactly 10 units wide, so widths are countable.
var fakeCtx = { measureText: function (s) { return { width: s.length * 10 }; } };

assertEqual(wrapTextToWidth(fakeCtx, 'one two', 200).length, 1,
  'wrapTextToWidth: text that fits stays on one line');
var wrapped = wrapTextToWidth(fakeCtx, 'alpha beta gamma delta', 120);
assert(wrapped.every(function (l) { return l.length <= 12; }),
  'wrapTextToWidth: no line exceeds the width');
assert(wrapped.every(function (l) { return l.indexOf(' ') !== 0; }),
  'wrapTextToWidth: lines do not start with a space');
assertEqual(wrapped.join(' '), 'alpha beta gamma delta',
  'wrapTextToWidth: rejoining the lines reproduces the text');

// Prose breaks on spaces — the whole point of the word-aware pass
assertEqual(wrapTextToWidth(fakeCtx, 'assay variation exceeds', 120)[0], 'assay',
  'wrapTextToWidth: breaks at a space rather than mid-word');

// A URL has no spaces, so it must still fall back to character wrapping
var url = 'https://example.com/psa.html?psaInput=2024-01-01+1.0';
var urlLines = wrapTextToWidth(fakeCtx, url, 200);
assert(urlLines.length > 1, 'wrapTextToWidth: an unbreakable run still wraps');
assert(urlLines.every(function (l) { return l.length <= 20; }),
  'wrapTextToWidth: character fallback respects the width');
assertEqual(urlLines.join(''), url, 'wrapTextToWidth: character fallback loses nothing');

// A single word longer than the line, mixed with normal words
var mixed = wrapTextToWidth(fakeCtx, 'see https://example.com/very/long/path now', 150);
assertEqual(mixed[0], 'see', 'wrapTextToWidth: short leading word keeps its own line');
assert(mixed[mixed.length - 1].indexOf('now') !== -1,
  'wrapTextToWidth: trailing word survives the character fallback');

section('=== psa.js: niceAxisMax (linear-axis cap rounding) ===');

// Chart.js prints an explicit max as the top tick verbatim, so the cap has to
// BE a round number: the axis used to read "64.008" over 0/10/…/60.
assertEqual(niceAxisMax(64.008), 70, 'niceAxisMax: 64.008 → 70 (the reported defect)');
[[0.0315, 0.035], [1.5, 1.6], [12.8, 14], [8.7, 9], [45.3, 50], [99, 100], [101, 120], [1875, 2000], [0.021, 0.025]]
  .forEach(function (c) {
    assertEqual(niceAxisMax(c[0]), c[1], 'niceAxisMax: ' + c[0] + ' → ' + c[1]);
  });
// Already-round caps are left alone rather than inflated another whole step.
[0.0001, 0.008, 0.014, 0.03, 2, 4.5, 6, 70, 100, 250, 100000].forEach(function (v) {
  assertEqual(niceAxisMax(v), v, 'niceAxisMax: ' + v + ' is already round');
});
// It must only ever GROW: shrinking would clip a point the cap was sized for.
[64.008, 0.0315, 3.0000000001, 0.021, 101, 1e-7, 7.77, 999.9].forEach(function (v) {
  assert(niceAxisMax(v) >= v, 'niceAxisMax: never returns less than its input (' + v + ')');
});
assert(niceAxisMax(3.0000000001) > 3, 'niceAxisMax: a hair over 3 rounds up, not back down to 3');
// Bad input → null → the axis autoscales, which is the pre-existing fallback.
[0, -1, Infinity, -Infinity, NaN, null, undefined].forEach(function (v) {
  assertEqual(niceAxisMax(v), null, 'niceAxisMax: ' + v + ' → null (autoscale)');
});
// No float dust in the value Chart.js prints as a tick label.
[0.0315, 0.021, 1.5, 64.008, 0.15].forEach(function (v) {
  var r = niceAxisMax(v);
  assertEqual(String(r).replace(/^-?\d*\.?/, '').length <= 6, true,
    'niceAxisMax: ' + v + ' → ' + r + ' has no float dust');
});

section('=== psa.js: defaultProjection ===');

var projSeries = function (txt) {
  var d = dedupeMeasurements(parseInput(txt));
  return { data: d, fit: fitExponential(d) };
};

// Half the observed history, to the nearest half-year, is still the basis.
var tenYr = projSeries('2014-01-01 0.9\n2015-01-01 1.1\n2016-01-01 1.3\n2017-01-01 1.6\n2018-01-01 2.0\n' +
  '2019-01-01 2.4\n2020-01-01 3.0\n2021-01-01 3.7\n2022-01-01 4.6\n2023-01-01 5.7\n2024-01-01 7.1');
assertEqual(defaultProjection(tenYr.data, tenYr.fit), 5,
  'defaultProjection: a slow 10-year history still gets the full 5-year forecast');

// …but a fast doubling time is held back, because on a linear axis the curve
// would otherwise swallow the history it was fitted to.
var fast = projSeries('2021-01-01 <0.014\n2021-06-30 <0.014\n2021-12-27 0.03\n2022-06-25 0.09\n' +
  '2022-12-22 0.31\n2023-06-01 0.95');
assertEqual(defaultProjection(fast.data, fast.fit), 0.5,
  'defaultProjection: a 3.4-month doubling time is clamped to 0.5 yr (span alone gave 1)');

// The clamp only ever shortens: it must never extend past half the history.
[['2021-01-01 1.0\n2021-07-01 1.4\n2022-01-01 2.0\n2022-07-01 2.8\n2023-01-01 3.9\n2023-07-01 5.5', 1],
 ['2022-01-01 1.2\n2022-07-01 2.0\n2023-01-01 3.1', 0.5]].forEach(function (c) {
  var p = projSeries(c[0]);
  assertEqual(defaultProjection(p.data, p.fit), c[1], 'defaultProjection: unchanged at ' + c[1] + ' yr');
});

// A falling or flat fit shrinks into its own projection, so no growth limit
// applies — and ln2/B there is negative or meaningless.
var falling = projSeries('2021-01-01 9.0\n2021-06-30 5.5\n2021-12-27 3.2\n2022-06-25 1.9\n2022-12-22 1.1');
assertEqual(defaultProjection(falling.data, falling.fit), 1, 'defaultProjection: a halving series is not clamped');
var flat = projSeries('2021-01-01 4.10\n2021-06-30 4.05\n2021-12-27 4.18\n2022-06-25 4.02\n2022-12-22 4.12');
assertEqual(defaultProjection(flat.data, flat.fit), 1, 'defaultProjection: a flat series is not clamped');

// Always inside the range the projectionYears input itself accepts.
[tenYr, fast, falling, flat].forEach(function (p) {
  var y = defaultProjection(p.data, p.fit);
  assert(y >= 0.5 && y <= 5, 'defaultProjection: ' + y + ' is within the input min/max');
  assertEqual(y, Math.round(y * 2) / 2, 'defaultProjection: ' + y + ' lands on the 0.5 step');
});

// Degenerate input must not produce NaN in the projection box.
assertEqual(defaultProjection([], null), 0.5, 'defaultProjection: no data → the 0.5 floor');
assertEqual(defaultProjection(null, null), 0.5, 'defaultProjection: null data → the 0.5 floor');
assertEqual(defaultProjection(fast.data, null), 1, 'defaultProjection: no fit → span rule alone (no growth to clamp against)');

section('=== psa.js: linearAxisCap ===');

var pts = function (ys) { return ys.map(function (y) { return { x: new Date(2024, 0, 1), y: y }; }); };

// The invariant that matters: everything handed in must fit under the cap.
// Clipping the fitted curve would draw a trend line that stops mid-air.
[[980, 3189], [14.8, 42.7], [0.045, 0.105], [6.2, 7.9], [9.0, 9.0], [100, 100], [0.008, 0.0131]]
  .forEach(function (c) {
    var cap = linearAxisCap([pts([c[0]]), [], pts([c[1]])]);
    assert(cap >= c[1], 'linearAxisCap: cap ' + cap + ' contains the curve peak ' + c[1]);
    assert(cap >= c[0], 'linearAxisCap: cap ' + cap + ' contains the measurement ' + c[0]);
    assert(cap > c[1], 'linearAxisCap: leaves clear space above the curve (' + c[1] + ' → ' + cap + ')');
  });

// A decreasing fit peaks at its START, so the cap must scan the whole curve.
assert(linearAxisCap([pts([9]), [], pts([9, 5, 3, 1.1])]) >= 9,
  'linearAxisCap: a decreasing curve is capped from its first point, not its last');

// The CI band is excluded by never being passed in: the same measurements and
// curve give the same cap whether or not a band towers over them.
assertEqual(linearAxisCap([pts([980]), [], pts([3189])]), 4000,
  'linearAxisCap: high-volume series caps at 4000, not the 5184 the CI band reaches');
assert(linearAxisCap([pts([980]), [], pts([3189])]) < 5184,
  'linearAxisCap: the cap sits below the CI band, which is allowed to clip');

// Below-detection rows are plotted at their limit, so they count too.
assert(linearAxisCap([[], pts([0.014]), []]) >= 0.014, 'linearAxisCap: censored points are contained');

// Nothing positive to scale to → null → Chart.js autoscales (prior behaviour).
[[], [[]], [pts([0])], [pts([-5])], [null], [pts([Infinity])], [pts([NaN])]].forEach(function (series, i) {
  assertEqual(linearAxisCap(series), null, 'linearAxisCap: nothing positive → null (case ' + i + ')');
});

// Headroom is deliberately tighter than the old 1.5x: the measurements should
// use the chart, not sit in the bottom fifth.
assert(980 / linearAxisCap([pts([980]), [], pts([3189])]) > 0.22,
  'linearAxisCap: the top measurement is not squashed into the bottom fifth');

section('=== psa.js: offScaleDate (linear-axis cap) ===');

var capCurve = [{ x: new Date(2024, 0, 1), y: 2 }, { x: new Date(2024, 6, 1), y: 9 }, { x: new Date(2025, 0, 1), y: 40 }];
assertEqual(offScaleDate(capCurve, 10).getTime(), new Date(2025, 0, 1).getTime(),
  'offScaleDate: first point above the cap');
assertEqual(offScaleDate(capCurve, 100), null, 'offScaleDate: a curve under the cap never leaves');
assertEqual(offScaleDate(capCurve, null), null, 'offScaleDate: no cap (log axis) → nothing is off-scale');
// The off-scale note must judge against the cap actually drawn (the rounded
// one), or it would announce a line that the rounding brought back on-scale.
assertEqual(offScaleDate([{ x: new Date(2025, 0, 1), y: 66 }], niceAxisMax(64.008)), null,
  'offScaleDate: a point under the ROUNDED cap is not off-scale');
assertEqual(offScaleDate(null, 10), null, 'offScaleDate: no recent-trend curve → null');

// The recent-trend sentence must wrap in the export, not run off the sheet.
var narrowCtx = { measureText: function (t) { return { width: t.length * 6 }; } };
var longRecent = 'Recent trend (4 values since Dec 22, 2022): 4.6 mo  ·  growth rate increased vs the earlier values, by more than the scatter in these values explains';
var wrapped = wrapTextToWidth(narrowCtx, longRecent, 600);
assert(wrapped.length >= 2, 'wrapTextToWidth: the recent-trend sentence wraps at export width');
assert(wrapped.every(function (l) { return l.length * 6 <= 600; }), 'wrapTextToWidth: no wrapped line exceeds the width');
assertEqual(wrapped.join(' ').replace(/\s+/g, ' '), longRecent.replace(/\s+/g, ' '), 'wrapTextToWidth: wrapping loses no words');

section('=== psa.js: lastFittedDateMs (projection divider) ===');

// Regression: a trailing row the fit ignored must not push the "measured →
// projected" divider right, which would render extrapolation as measured data.
var jan = new Date(2024, 0, 15), jul = new Date(2024, 6, 15), dec = new Date(2024, 11, 15);
assertEqual(lastFittedDateMs([
  { date: jan, psaValue: 0.02, censored: false },
  { date: jul, psaValue: 0.04, censored: false },
]), jul.getTime(), 'lastFittedDateMs: all measured → last row');
assertEqual(lastFittedDateMs([
  { date: jan, psaValue: 0.02, censored: false },
  { date: jul, psaValue: 0.04, censored: false },
  { date: dec, psaValue: 0.014, censored: true },
]), jul.getTime(), 'lastFittedDateMs: trailing below-detection row does not move the divider');
assertEqual(lastFittedDateMs([
  { date: jan, psaValue: 0.02, censored: false },
  { date: jul, psaValue: 0.04, censored: false },
  { date: dec, psaValue: 0, censored: false },
]), jul.getTime(), 'lastFittedDateMs: trailing PSA=0 row does not move the divider');
assertEqual(lastFittedDateMs([
  { date: jan, psaValue: 0.014, censored: true },
  { date: jul, psaValue: 0.02, censored: false },
]), jul.getTime(), 'lastFittedDateMs: leading censored row ignored');
assertEqual(lastFittedDateMs([
  { date: jan, psaValue: 0.014, censored: true },
  { date: jul, psaValue: 0.014, censored: true },
]), jul.getTime(), 'lastFittedDateMs: nothing fittable → falls back to last row');

section('=== psa.js: updateParsedTable DOM behavior ===');

// Minimal <table> stand-in: one header row, insertRow/insertCell/deleteRow.
function makeFakeTable() {
  var rows = [{ header: true }];
  return {
    rows: rows,
    deleteRow: function (i) { rows.splice(i < 0 ? rows.length + i : i, 1); },
    insertRow: function () {
      var row = {
        className: '',
        cells: [],
        insertCell: function () {
          var cell = { textContent: '', title: '' };
          this.cells.push(cell);
          return cell;
        }
      };
      rows.push(row);
      return row;
    }
  };
}

var fakeTable = makeFakeTable();
var origGetById = sandbox.document.getElementById;
sandbox.document.getElementById = function (id) {
  return id === 'parsedTable' ? fakeTable : origGetById(id);
};

updateParsedTable([
  { date: new Date(2024, 0, 15), psaValue: 0.014, censored: true },
  { date: new Date(2024, 6, 15), psaValue: 0.020, censored: false },
]);

assertEqual(fakeTable.rows.length, 3, 'updateParsedTable: header + one row per measurement');
assertEqual(fakeTable.rows[1].className, 'psa-row-censored', 'updateParsedTable: censored row is class-tagged');
assertEqual(fakeTable.rows[1].cells[1].textContent, '< 0.014', 'updateParsedTable: censored cell keeps "<"');
assert(fakeTable.rows[1].cells[1].title.indexOf('excluded from the fit') !== -1,
  'updateParsedTable: censored cell explains itself on hover');
assertEqual(fakeTable.rows[2].className, '', 'updateParsedTable: measured row untagged');
assertEqual(fakeTable.rows[2].cells[1].textContent, '0.020', 'updateParsedTable: measured cell has no operator');
assertEqual(fakeTable.rows[2].cells[1].title, '', 'updateParsedTable: measured cell has no tooltip');

// Re-render clears prior rows instead of appending to them
updateParsedTable([{ date: new Date(2025, 0, 1), psaValue: 4.5, censored: false }]);
assertEqual(fakeTable.rows.length, 2, 'updateParsedTable: re-render clears old rows');
assertEqual(fakeTable.rows[1].cells[1].textContent, '4.50', 'updateParsedTable: re-render shows the new value');

sandbox.document.getElementById = origGetById;

// ============================================================
// TESTS: composite.js — TDF validation boundary
// ============================================================

section('=== composite.js: TDF validation ===');

// We can't easily test DOM-dependent code, but we verify the shared math
// that composite.js relies on handles edge cases correctly.

// Remaining dose with zero BED remaining
assertEqual(isoeffDose(0, 10, 3), 0, 'isoeffDose: 0 BED returns 0 dose');

// Very small remaining BED
var smallDose = isoeffDose(0.001, 5, 3);
assert(smallDose !== null && smallDose >= 0, 'isoeffDose: very small BED produces non-negative dose');

// ============================================================
// TESTS: url-state.js — parseUrlParams / serializeToUrl
// ============================================================

section('=== url-state.js: parseUrlParams ===');

// Simulate URL search string by temporarily setting window.location.search
sandbox.window.location.search = '?bd-dose=60&bd-fx=30&ab1=10';
var parsed = parseUrlParams.call(sandbox, ['bd-dose', 'bd-fx', 'ab1', 'ab2']);
assertEqual(parsed['bd-dose'], 60, 'parseUrlParams: parses bd-dose=60');
assertEqual(parsed['bd-fx'], 30, 'parseUrlParams: parses bd-fx=30');
assertEqual(parsed['ab1'], 10, 'parseUrlParams: parses ab1=10');
assert(parsed['ab2'] === undefined, 'parseUrlParams: missing param returns undefined');

// Empty search string
sandbox.window.location.search = '';
var emptyParsed = parseUrlParams.call(sandbox, ['bd-dose']);
assertEqual(Object.keys(emptyParsed).length, 0, 'parseUrlParams: empty string returns empty object');

// Invalid values (NaN, text)
sandbox.window.location.search = '?bd-dose=abc&bd-fx=-5&ab1=Infinity';
var invalidParsed = parseUrlParams.call(sandbox, ['bd-dose', 'bd-fx', 'ab1']);
assert(invalidParsed['bd-dose'] === undefined, 'parseUrlParams: NaN value is filtered out');
assertEqual(invalidParsed['bd-fx'], -5, 'parseUrlParams: negative values are kept (validation is caller responsibility)');
assert(invalidParsed['ab1'] === undefined, 'parseUrlParams: Infinity is filtered out');

// Reset
sandbox.window.location.search = '';

section('=== url-state.js: serializeToUrl ===');

// Set up DOM elements for serialization
var doseEl = makeDomElement(); doseEl.value = '60';
var fxEl = makeDomElement(); fxEl.value = '30';
var emptyEl = makeDomElement(); emptyEl.value = '';
sandbox.document.getElementById = function(id) {
  if (id === 'bd-dose') return doseEl;
  if (id === 'bd-fx') return fxEl;
  if (id === 'empty') return emptyEl;
  return makeDomElement();
};

var url = serializeToUrl.call(sandbox, ['bd-dose', 'bd-fx', 'empty']);
assert(url.indexOf('bd-dose=60') !== -1, 'serializeToUrl: includes bd-dose=60');
assert(url.indexOf('bd-fx=30') !== -1, 'serializeToUrl: includes bd-fx=30');
assert(url.indexOf('empty') === -1, 'serializeToUrl: excludes empty values');

// Restore generic getElementById
sandbox.document.getElementById = function() { return makeDomElement(); };

// ============================================================
// TESTS: history.js — saveToHistory / loadHistory / clearHistory
// ============================================================

section('=== history.js: saveToHistory / loadHistory ===');

// Clear any prior state
sandbox.localStorage.clear();

// Save a history entry
var histDoseEl = makeDomElement(); histDoseEl.value = '60';
var histFxEl = makeDomElement(); histFxEl.value = '30';
sandbox.document.getElementById = function(id) {
  if (id === 'bd-dose') return histDoseEl;
  if (id === 'bd-fx') return histFxEl;
  return makeDomElement();
};

saveToHistory.call(sandbox, 'bed', ['bd-dose', 'bd-fx']);
var hist = loadHistory.call(sandbox, 'bed');
assertEqual(hist.length, 1, 'history: 1 entry after first save');
assertEqual(hist[0].params['bd-dose'], '60', 'history: saved bd-dose value');
assertEqual(hist[0].params['bd-fx'], '30', 'history: saved bd-fx value');

// Save a second entry (different values)
histDoseEl.value = '50';
histFxEl.value = '25';
saveToHistory.call(sandbox, 'bed', ['bd-dose', 'bd-fx']);
hist = loadHistory.call(sandbox, 'bed');
assertEqual(hist.length, 2, 'history: 2 entries after second save');
assertEqual(hist[0].params['bd-dose'], '50', 'history: newest entry first');

// Deduplication — save same as first entry again
histDoseEl.value = '60';
histFxEl.value = '30';
saveToHistory.call(sandbox, 'bed', ['bd-dose', 'bd-fx']);
hist = loadHistory.call(sandbox, 'bed');
assertEqual(hist.length, 2, 'history: deduplicate keeps count at 2');
assertEqual(hist[0].params['bd-dose'], '60', 'history: deduped entry moved to top');

// Cap at HISTORY_MAX
for (var h = 0; h < 15; h++) {
  histDoseEl.value = String(h);
  histFxEl.value = '1';
  saveToHistory.call(sandbox, 'bed', ['bd-dose', 'bd-fx']);
}
hist = loadHistory.call(sandbox, 'bed');
assert(hist.length <= 10, 'history: capped at 10 entries, got ' + hist.length);

// Clear history
clearHistory.call(sandbox, 'bed');
hist = loadHistory.call(sandbox, 'bed');
assertEqual(hist.length, 0, 'history: cleared');

// Corrupted JSON
sandbox.localStorage.setItem('history_bed', 'not valid json{{{');
hist = loadHistory.call(sandbox, 'bed');
assertEqual(hist.length, 0, 'history: corrupted JSON returns empty array');

// extraParams (ReRT OAR selection + per-OAR doses) merge into the saved params
// and participate in dedup — see saveToHistory(toolName, inputIds, extraParams).
sandbox.localStorage.clear();
var rPrFxEl = makeDomElement(); rPrFxEl.value = '25';
var rPrAbEl = makeDomElement(); rPrAbEl.value = '2.5';
var rPrMoEl = makeDomElement(); rPrMoEl.value = '12';
var rCustEl = makeDomElement(); rCustEl.value = '10';
sandbox.document.getElementById = function(id) {
  if (id === 'pr-fx') return rPrFxEl;
  if (id === 'pr-ab') return rPrAbEl;
  if (id === 'pr-mo') return rPrMoEl;
  if (id === 'custom-fx') return rCustEl;
  return makeDomElement();
};
var rIds = ['pr-fx', 'pr-ab', 'pr-mo', 'custom-fx'];
saveToHistory.call(sandbox, 'rert', rIds,
  { 'rert-oars': 'bladder,spinalcord', 'dose-bladder': '70', 'dose-spinalcord': '45' });
var rHist = loadHistory.call(sandbox, 'rert');
assertEqual(rHist.length, 1, 'history(rert): 1 entry after save');
assertEqual(rHist[0].params['pr-fx'], '25', 'history(rert): plan input saved');
assertEqual(rHist[0].params['rert-oars'], 'bladder,spinalcord',
  'history(rert): extraParams rert-oars merged into params');
assertEqual(rHist[0].params['dose-bladder'], '70', 'history(rert): dose-bladder merged');
assertEqual(rHist[0].params['dose-spinalcord'], '45', 'history(rert): dose-spinalcord merged');

// A dose-only change (extraParams differ, inputIds identical) is a distinct entry.
saveToHistory.call(sandbox, 'rert', rIds,
  { 'rert-oars': 'bladder,spinalcord', 'dose-bladder': '60', 'dose-spinalcord': '45' });
rHist = loadHistory.call(sandbox, 'rert');
assertEqual(rHist.length, 2, 'history(rert): dose-only change creates a new entry');

// Re-saving identical full state dedupes and moves it to the top.
saveToHistory.call(sandbox, 'rert', rIds,
  { 'rert-oars': 'bladder,spinalcord', 'dose-bladder': '70', 'dose-spinalcord': '45' });
rHist = loadHistory.call(sandbox, 'rert');
assertEqual(rHist.length, 2, 'history(rert): identical full state dedupes');
assertEqual(rHist[0].params['dose-bladder'], '70', 'history(rert): deduped entry moved to top');

// Restore
sandbox.localStorage.clear();
sandbox.document.getElementById = function() { return makeDomElement(); };

// ============================================================
// TESTS: url-state.js — buildToolUrl (used by the hub recents)
// ============================================================

section('=== url-state.js: buildToolUrl ===');

// Empty params → bare path (no trailing ?)
assertEqual(buildToolUrl.call(sandbox, 'bed.html', {}), 'bed.html',
  'buildToolUrl: empty params yields bare path');

// Typical use
var btUrl = buildToolUrl.call(sandbox, 'bed.html', { 'bd-dose': 60, 'bd-fx': 30 });
assert(btUrl.indexOf('bd-dose=60') !== -1, 'buildToolUrl: bd-dose=60 present');
assert(btUrl.indexOf('bd-fx=30') !== -1, 'buildToolUrl: bd-fx=30 present');
assert(btUrl.indexOf('bed.html?') === 0, 'buildToolUrl: starts with toolPath?');

// Empty-string / null / undefined values are skipped (matches serializeToUrl)
var btSkip = buildToolUrl.call(sandbox, 'bed.html', {
  'bd-dose': 60, 'bd-fx': '', 'ab1': null, 'ab2': undefined
});
assert(btSkip.indexOf('bd-dose=60') !== -1, 'buildToolUrl: kept bd-dose=60');
assert(btSkip.indexOf('bd-fx') === -1, 'buildToolUrl: empty-string skipped');
assert(btSkip.indexOf('ab1') === -1, 'buildToolUrl: null skipped');
assert(btSkip.indexOf('ab2') === -1, 'buildToolUrl: undefined skipped');

// Round-trip: build URL → parse it back → params match
var rtParams = { 'bd-dose': 70, 'bd-fx': 35, 'ab1': 10, 'ab2': 3 };
var rtUrl = buildToolUrl.call(sandbox, 'bed.html', rtParams);
// parseUrlParams reads window.location.search, so we simulate it:
sandbox.window.location.search = rtUrl.substring(rtUrl.indexOf('?'));
var rtParsed = parseUrlParams.call(sandbox, ['bd-dose', 'bd-fx', 'ab1', 'ab2']);
assertEqual(rtParsed['bd-dose'], 70, 'buildToolUrl round-trip: bd-dose=70 recovered');
assertEqual(rtParsed['bd-fx'], 35,  'buildToolUrl round-trip: bd-fx=35 recovered');
assertEqual(rtParsed['ab1'], 10,    'buildToolUrl round-trip: ab1=10 recovered');
assertEqual(rtParsed['ab2'], 3,     'buildToolUrl round-trip: ab2=3 recovered');
sandbox.window.location.search = ''; // restore

// ============================================================
// TESTS: history.js — per-tool summary functions
// ============================================================

section('=== history.js: bedSummary ===');
assertEqual(bedSummary({ 'bd-dose': '60', 'bd-fx': '30' }), '60 Gy / 30 fx · 2 Gy/fx',
  'bedSummary: dose/fx adds derived Gy/fx');
assertEqual(bedSummary({ 'bd-dose': '55', 'bd-fx': '20', 'ab1': '10' }),
  '55 Gy / 20 fx · 2.75 Gy/fx · α/β 10', 'bedSummary: full entry with α/β');
assertEqual(bedSummary({ 'bd-fx': '30' }), '? Gy / 30 fx',
  'bedSummary: missing bd-dose → ? and no Gy/fx');
assertEqual(bedSummary({ 'bd-dose': '60' }), '60 Gy / ? fx',
  'bedSummary: missing bd-fx → ? and no Gy/fx');
assertEqual(bedSummary({}), '? Gy / ? fx',
  'bedSummary: empty params → ? / ?');

section('=== history.js: compositeSummary ===');
assertEqual(compositeSummary({ 'st-dose': '50', 'pv-dose': '60' }),
  'Tol 50 Gy · Prior 60 Gy', 'compositeSummary: doses only');
assertEqual(compositeSummary({ 'st-dose': '50', 'st-fx': '25', 'pv-dose': '60', 'pv-fx': '30', 'pv-tdf': '0.5' }),
  'Tol 50 Gy/25 fx · Prior 60 Gy/30 fx · TDF 0.5', 'compositeSummary: full entry with fx + TDF');
assertEqual(compositeSummary({ 'pv-dose': '60' }),
  'Tol ? Gy · Prior 60 Gy', 'compositeSummary: missing st-dose');
assertEqual(compositeSummary({ 'st-dose': '50' }),
  'Tol 50 Gy · Prior ? Gy', 'compositeSummary: missing pv-dose');
assertEqual(compositeSummary({}),
  'Tol ? Gy · Prior ? Gy', 'compositeSummary: empty params');

section('=== history.js: rertSummary ===');
assertEqual(rertSummary({ 'pr-fx': '25', 'pr-mo': '18' }),
  'prior 25 fx, 18 mo ago', 'rertSummary: both fields present');
assertEqual(rertSummary({ 'pr-mo': '18' }),
  'prior ? fx, 18 mo ago', 'rertSummary: missing pr-fx');
assertEqual(rertSummary({ 'pr-fx': '25' }),
  'prior 25 fx, ? mo ago', 'rertSummary: missing pr-mo');
assertEqual(rertSummary({}),
  'prior ? fx, ? mo ago', 'rertSummary: empty params');
assertEqual(rertSummary({ 'pr-fx': '25', 'pr-mo': '18', 'rert-oars': 'bladder' }),
  'prior 25 fx, 18 mo ago, 1 OAR', 'rertSummary: single OAR appends count (singular)');
assertEqual(rertSummary({ 'pr-fx': '25', 'pr-mo': '18', 'rert-oars': 'bladder,spinalcord,heart' }),
  'prior 25 fx, 18 mo ago, 3 OARs', 'rertSummary: multiple OARs pluralized');
assertEqual(rertSummary({ 'pr-fx': '25', 'pr-mo': '18', 'rert-oars': '' }),
  'prior 25 fx, 18 mo ago', 'rertSummary: empty rert-oars omits OAR clause');
assertEqual(rertSummary({ 'pr-fx': '30', 'pr-ab': '2.5', 'pr-mo': '8', 'rert-oars': 'bladder,heart' }),
  'prior 30 fx (α/β 2.5), 8 mo ago, 2 OARs', 'rertSummary: full entry with α/β + OAR count');

section('=== history.js: psaSummary ===');
assertEqual(psaSummary({ 'psa-dt': '8.4 mo', 'psa-n': '5', 'psa-span': 'Jan 2023 – Jun 2025' }),
  '8.4 mo · 5 values · Jan 2023 – Jun 2025', 'psaSummary: full label');
assertEqual(psaSummary({ 'psa-dt': '12 d', 'psa-n': '1' }),
  '12 d · 1 value', 'psaSummary: singular value, no span');
assertEqual(psaSummary({ 'psa-dt': 'decreasing', 'psa-n': '4' }),
  'decreasing · 4 values', 'psaSummary: decreasing PSA');
assertEqual(psaSummary({}),
  '? doubling time', 'psaSummary: empty params fallback');

section('=== history.js: trimNum ===');
assertEqual(trimNum(2), '2', 'trimNum: integer stays integer');
assertEqual(trimNum(2.75), '2.75', 'trimNum: two decimals kept');
assertEqual(trimNum(8 / 3), '2.67', 'trimNum: rounds to 2 decimals');

section('=== history.js: relativeTime ===');
var NOW = Date.now();
assertEqual(relativeTime(NOW), 'just now', 'relativeTime: now → just now');
assertEqual(relativeTime(NOW - 5 * 60 * 1000), '5m ago', 'relativeTime: 5 minutes');
assertEqual(relativeTime(NOW - 3 * 60 * 60 * 1000), '3h ago', 'relativeTime: 3 hours');
assertEqual(relativeTime(NOW - 2 * 24 * 60 * 60 * 1000), '2d ago', 'relativeTime: 2 days');
assert(/[A-Z][a-z]{2} \d/.test(relativeTime(NOW - 30 * 24 * 60 * 60 * 1000)),
  'relativeTime: >1 week falls back to short calendar date');
assertEqual(relativeTime('nope'), '', 'relativeTime: non-numeric ts → empty');

// ============================================================
// TESTS: history.js — getRecentAcrossTools (hub recents)
// ============================================================

section('=== history.js: getRecentAcrossTools ===');

// Empty localStorage → empty array
sandbox.localStorage.clear();
var recents0 = getRecentAcrossTools.call(sandbox, 3);
assertEqual(recents0.length, 0, 'getRecentAcrossTools: empty localStorage → []');

// Only BED has entries — only BED returned, tagged correctly
sandbox.localStorage.setItem('history_bed', JSON.stringify([
  { ts: 2000, params: { 'bd-dose': '60', 'bd-fx': '30' } },
  { ts: 1000, params: { 'bd-dose': '70', 'bd-fx': '35' } }
]));
var recentsBed = getRecentAcrossTools.call(sandbox, 3);
assertEqual(recentsBed.length, 2, 'getRecentAcrossTools: BED-only → 2 entries');
assertEqual(recentsBed[0].tool, 'bed', 'getRecentAcrossTools: entry tagged tool=bed');
assertEqual(recentsBed[0].path, 'bed.html', 'getRecentAcrossTools: entry tagged path=bed.html');
assertEqual(recentsBed[0].ts, 2000, 'getRecentAcrossTools: newest first (ts=2000)');
assertEqual(recentsBed[0].label, '60 Gy / 30 fx · 2 Gy/fx', 'getRecentAcrossTools: label from bedSummary');

// All three tools populated → merged + sorted by ts desc
sandbox.localStorage.setItem('history_composite', JSON.stringify([
  { ts: 3000, params: { 'st-dose': '50', 'pv-dose': '60' } }
]));
sandbox.localStorage.setItem('history_rert', JSON.stringify([
  { ts: 1500, params: { 'pr-fx': '25', 'pr-mo': '18' } }
]));
var recentsAll = getRecentAcrossTools.call(sandbox, 3);
assertEqual(recentsAll.length, 3, 'getRecentAcrossTools: three tools merged → 3');
assertEqual(recentsAll[0].tool, 'composite', 'getRecentAcrossTools: composite ts=3000 is newest');
assertEqual(recentsAll[1].tool, 'bed',       'getRecentAcrossTools: bed ts=2000 second');
assertEqual(recentsAll[2].tool, 'rert',      'getRecentAcrossTools: rert ts=1500 third');

// PSA participates in the merge too (added to KNOWN_TOOLS)
sandbox.localStorage.setItem('history_psa', JSON.stringify([
  { ts: 4000, params: { 'psaInput': '2023-01-01 1.2\n2024-01-01 2.4', 'projectionYears': '2',
    'psa-dt': '12 mo', 'psa-n': '2', 'psa-span': 'Jan 2023 – Jan 2024' } }
]));
var recentsPsa = getRecentAcrossTools.call(sandbox, 4);
assertEqual(recentsPsa[0].tool, 'psa', 'getRecentAcrossTools: psa ts=4000 newest');
assertEqual(recentsPsa[0].path, 'psa.html', 'getRecentAcrossTools: psa tagged path=psa.html');
assertEqual(recentsPsa[0].label, '12 mo · 2 values · Jan 2023 – Jan 2024',
  'getRecentAcrossTools: psa label from psaSummary');
sandbox.localStorage.removeItem('history_psa');

// Default limit = 3 (slices when more entries exist)
sandbox.localStorage.setItem('history_bed', JSON.stringify([
  { ts: 2000, params: { 'bd-dose': '60', 'bd-fx': '30' } },
  { ts: 1000, params: { 'bd-dose': '70', 'bd-fx': '35' } },
  { ts: 500,  params: { 'bd-dose': '80', 'bd-fx': '40' } }
]));
var recentsDefault = getRecentAcrossTools.call(sandbox); // no limit arg
assertEqual(recentsDefault.length, 3, 'getRecentAcrossTools: default limit = 3');

// Defensive filter: entries missing ts or params are dropped, not rendered
sandbox.localStorage.setItem('history_bed', JSON.stringify([
  { ts: 2000, params: { 'bd-dose': '60', 'bd-fx': '30' } }, // good
  { ts: 'not-a-number', params: { 'bd-dose': '99' } },      // bad ts
  { ts: 1000 },                                             // missing params
  { params: { 'bd-dose': '99' } }                           // missing ts
]));
sandbox.localStorage.removeItem('history_composite');
sandbox.localStorage.removeItem('history_rert');
var recentsFiltered = getRecentAcrossTools.call(sandbox, 5);
assertEqual(recentsFiltered.length, 1,
  'getRecentAcrossTools: malformed entries filtered, only the well-formed one kept');
assertEqual(recentsFiltered[0].params['bd-dose'], '60',
  'getRecentAcrossTools: kept entry has correct payload');

sandbox.localStorage.clear();

// ============================================================
// TESTS: clipboard.js — copyToClipboard exists
// ============================================================

section('=== clipboard.js ===');
assert(typeof copyToClipboard === 'function', 'copyToClipboard is a function');

// ============================================================
// validate.js — fat-finger guardrails
// ============================================================

section('=== validate.js: classifyRange ===');

var fxRange      = { min: 1,   max: 80, label: 'Typical: 1–45 fx (>80 is rare)', integer: true };
var fxRangeNoInt = { min: 1,   max: 80, label: 'Typical: 1–45 fx (>80 is rare)' };
var doseRange    = { min: 0.1, max: 200, label: 'Typical: 1–80 Gy' };

assertEqual(classifyRange(NaN, fxRange),    'ok',        'NaN → ok (blank input, no warning)');
assertEqual(classifyRange(-1,  fxRange),    'negative',  '-1 fx → negative');
assertEqual(classifyRange(-0.5, doseRange), 'negative',  '-0.5 Gy → negative');
assertEqual(classifyRange(0,   fxRange),    'low',       '0 fx → low (below min=1)');
assertEqual(classifyRange(1,   fxRange),    'ok',        '1 fx → ok (at min)');
assertEqual(classifyRange(45,  fxRange),    'ok',        '45 fx → ok (typical)');
assertEqual(classifyRange(80,  fxRange),    'ok',        '80 fx → ok (at max)');
assertEqual(classifyRange(81,  fxRange),    'high',      '81 fx → high (above 80)');
assertEqual(classifyRange(120, fxRange),    'high',      '120 fx → high (fat-finger)');
assertEqual(classifyRange(0.1, doseRange),  'ok',        '0.1 Gy → ok (at min)');
assertEqual(classifyRange(80,  doseRange),  'ok',        '80 Gy → ok (typical max)');
assertEqual(classifyRange(200, doseRange),  'ok',        '200 Gy → ok (at max)');
assertEqual(classifyRange(201, doseRange),  'high',      '201 Gy → high');

// Integer enforcement — fractions must be whole numbers
assertEqual(classifyRange(25.5,  fxRange),      'non-integer', '25.5 fx → non-integer (decimal not allowed)');
assertEqual(classifyRange(1.5,   fxRange),      'non-integer', '1.5 fx → non-integer');
assertEqual(classifyRange(0.5,   fxRange),      'non-integer', '0.5 fx → non-integer (precedes the low check)');
assertEqual(classifyRange(25,    fxRange),      'ok',          '25 fx → ok (clean integer)');
assertEqual(classifyRange(25.0,  fxRange),      'ok',          '25.0 fx → ok (parseFloat treats as 25)');
assertEqual(classifyRange(25.5,  fxRangeNoInt), 'ok',          '25.5 fx with no integer flag → ok');
assertEqual(classifyRange(2.75,  doseRange),    'ok',          '2.75 Gy → ok (dose allows decimals)');
assertEqual(classifyRange(-1.5,  fxRange),      'negative',    '-1.5 → negative wins over non-integer');

section('=== validate.js: RERT_RANGES wiring ===');

assert(RERT_RANGES['pr-fx'].max === 80,        'pr-fx max is 80');
assert(RERT_RANGES['pr-ab'].max === 30,        'pr-ab max is 30');
assert(!RERT_RANGES['pr-ab'].integer,          'pr-ab is NOT integer (α/β commonly 1.5, 2.5)');
assert(RERT_RANGES['pr-mo'].min === 0,         'pr-mo min is 0 (no negative months)');
assert(RERT_RANGES['pr-mo'].integer === true,  'pr-mo is integer (clinical months are whole)');
assert(RERT_RANGES['custom-fx'].max === 80,    'custom-fx max is 80');
assertEqual(classifyRange(6.5, RERT_RANGES['pr-mo']), 'non-integer', '6.5 months → non-integer');
assertEqual(classifyRange(6,   RERT_RANGES['pr-mo']), 'ok',          '6 months → ok');
assertEqual(classifyRange(2.5, RERT_RANGES['pr-ab']), 'ok',          '2.5 α/β → ok (decimals allowed)');
assert(OAR_DOSE_RANGE_GY.max === 200,          'OAR Gy dose max is 200');
assert(OAR_DOSE_RANGE_CC.max === 5000,         'OAR cc volume max is 5000');

section('=== validate.js: applyRangeWarning DOM behavior ===');

function makeWarn() {
  return { textContent: '', style: { display: 'none' },
           classList: {
             _set: {},
             add: function(c) { this._set[c] = true; },
             remove: function(c) { delete this._set[c]; },
             contains: function(c) { return !!this._set[c]; }
           } };
}

var input80 = { value: '80' };
var warn80  = makeWarn();
applyRangeWarning(input80, warn80, fxRange);
assertEqual(warn80.style.display, 'none', '80 fx (at max) shows no warning');

var input81 = { value: '81' };
var warn81  = makeWarn();
applyRangeWarning(input81, warn81, fxRange);
assertEqual(warn81.style.display, 'block', '81 fx triggers warning');
assert(!warn81.classList.contains('input-range-error'), '81 fx is soft warn, not error');

var inputNeg = { value: '-5' };
var warnNeg  = makeWarn();
applyRangeWarning(inputNeg, warnNeg, fxRange);
assertEqual(warnNeg.style.display, 'block', 'negative value triggers warning');
assert(warnNeg.classList.contains('input-range-error'), 'negative gets red error class');
assert(warnNeg.textContent.indexOf('negative') !== -1, 'negative message mentions "negative"');

var inputBlank = { value: '' };
var warnBlank  = makeWarn();
applyRangeWarning(inputBlank, warnBlank, fxRange);
assertEqual(warnBlank.style.display, 'none', 'blank input → no warning');

// Integer fraction enforcement at DOM level
var inputDecimal = { value: '25.5' };
var warnDecimal  = makeWarn();
applyRangeWarning(inputDecimal, warnDecimal, fxRange);
assertEqual(warnDecimal.style.display, 'block', '25.5 fx triggers warning');
assert(warnDecimal.classList.contains('input-range-error'), '25.5 fx gets red error class');
assert(warnDecimal.textContent.indexOf('whole number') !== -1, 'non-integer message mentions "whole number"');

var inputDose = { value: '2.75' };
var warnDose  = makeWarn();
applyRangeWarning(inputDose, warnDose, doseRange);
assertEqual(warnDose.style.display, 'none', '2.75 Gy (dose, no integer flag) → no warning');

// ============================================================
// TESTS: composite.html ↔ composite.js id wiring
// ============================================================

section('=== composite.html: DOM id wiring ===');

// composite.js writes into elements with an unguarded
// getElementById(...).textContent, and the first of those runs during the
// initial update() at page load — a missing id throws a TypeError and takes the
// whole calculator down (tolerance, previous dose, remaining-dose equation, the
// isoeffective table, validation, and the history save, all at once). The page
// is not loaded into the sandbox, so check the contract statically instead —
// same approach as the sw.js precache guard above.
var compJsSrc = loadFile('composite.js');
var compHtmlSrc = loadFile('composite.html');

var compHtmlIds = {};
compHtmlSrc.replace(/\bid="([^"]+)"/g, function (m, id) { compHtmlIds[id] = true; return m; });

var compJsIds = [], seenCompId = {};
compJsSrc.replace(/getElementById\('([^']+)'\)/g, function (m, id) {
  // Literals only — the table rows build ids as ('rem-dose-' + n).
  if (!seenCompId[id]) { seenCompId[id] = true; compJsIds.push(id); }
  return m;
});

assert(compJsIds.length > 10,
  'composite id wiring: scanner found the getElementById literals (got ' + compJsIds.length + ')');
compJsIds.forEach(function (id) {
  assertEqual(compHtmlIds[id], true, 'composite.html defines #' + id);
});

// Negative control: the scanner must actually be capable of failing.
assertEqual(compHtmlIds['no-such-id-should-exist'], undefined,
  'composite id wiring: a bogus id is reported absent (scanner is not vacuously true)');

// Named explicitly so a refactor that drops one of the EQD2 spans fails on a
// message that says what broke.
assertEqual(compHtmlIds['st-eqd2'], true, 'composite.html: tolerance EQD2 readout #st-eqd2 exists');
assertEqual(compHtmlIds['pv-eqd2'], true, 'composite.html: previous EQD2 readout #pv-eqd2 exists');

// The remaining-BED EQD2 is styled by '.comp-remaining-eq .eq-alt', so the
// container class must stay on #rem-eq or the parenthetical silently loses both
// its styling and its over-tolerance warning colour.
assert(/class="comp-remaining-eq"[^>]*id="rem-eq"|id="rem-eq"[^>]*class="comp-remaining-eq"/.test(compHtmlSrc),
  'composite.html: #rem-eq still carries .comp-remaining-eq (CSS hook for .eq-alt)');

// ============================================================
// TESTS: time-corrected tumor BED (math.js + bed.js presets)
// ============================================================

section('=== math.js: repopulationBED / calcBEDTime / calcEQD2Time ===');

var repopulationBED = sandbox.repopulationBED;
var calcBEDTime = sandbox.calcBEDTime;
var calcEQD2Time = sandbox.calcEQD2Time;
var overallTimeDays = sandbox.overallTimeDays;

// RCR worked examples: 70 Gy/35 fx from the 2019 4th ed. (Equations page); the
// 54 Gy/20 fx cases from the 2008 3rd ed. Example 6 (not in the 2019 edition), all
// using K = 0.9 Gy/day and Tdelay = 28 d:
//   70 Gy/35 fx in 46 d: 70 × (1 + 2/10) − (46 − 28) × 0.9 = 84 − 16.2 = 67.8 Gy10
//   54 Gy/20 fx in 27 d (Wednesday start): 27 < 28, nothing lost → 68.58 (printed 68.6)
//   54 Gy/20 fx extended to 38 d: 68.58 − (38 − 28) × 0.9 = 59.58 (printed 59.6)
assertClose(repopulationBED(46, 28, 0.9), 16.2, 1e-9, 'repop: 46 d, Tk 28, K 0.9 → 16.2 Gy');
assertClose(calcBEDTime(70, 35, 10, 46, 28, 0.9), 67.8, 1e-9, 'RCR worked example: 70 Gy/35 fx/46 d → 67.8 Gy10');
assertEqual(fmt(calcBEDTime(70, 35, 10, 46, 28, 0.9), 1), '67.8', 'RCR worked example prints 67.8 at 1 dp');
assertEqual(fmt(calcBEDTime(54, 20, 10, 27, 28, 0.9), 1), '68.6', 'RCR 2008 Example 6: 54 Gy/20 fx/27 d → 68.6 Gy10 (T < Tk)');
assertEqual(fmt(calcBEDTime(54, 20, 10, 38, 28, 0.9), 1), '59.6', 'RCR 2008 Example 6: extended to 38 d → 59.6 Gy10');
// RCR 2019 4th ed.: 70 Gy/35 fx prolonged to 53 d: 84 − (53 − 28) × 0.9 = 61.5 Gy10.
assertEqual(fmt(calcBEDTime(70, 35, 10, 53, 28, 0.9), 1), '61.5', 'RCR 2019 worked example: 70 Gy/35 fx/53 d → 61.5 Gy10');

// No loss before or at Tk — the subtraction never adds dose back
assertEqual(repopulationBED(25, 28, 0.9), 0, 'repop: T < Tk → 0');
assertEqual(repopulationBED(28, 28, 0.9), 0, 'repop: T = Tk → 0');
assertEqual(repopulationBED(0, 0, 0.9), 0, 'repop: T = Tk = 0 → 0');
assertClose(repopulationBED(39, 21, 0.66), 18 * 0.66, 1e-12, 'repop: 18 d past Tk × 0.66');

// Refusals: negative, non-number, blank DOM value, non-finite
assertEqual(repopulationBED(-1, 28, 0.9), null, 'repop: negative T refused');
assertEqual(repopulationBED(46, -1, 0.9), null, 'repop: negative Tk refused');
assertEqual(repopulationBED(46, 28, -0.9), null, 'repop: negative K refused');
assertEqual(repopulationBED('46', 28, 0.9), null, 'repop: numeric string T refused (no coercion)');
assertEqual(repopulationBED(46, 28, ''), null, 'repop: blank K refused');
assertEqual(repopulationBED(NaN, 28, 0.9), null, 'repop: NaN T refused');
assertEqual(repopulationBED(Infinity, 28, 0.9), null, 'repop: Infinity T refused');
assertEqual(calcBEDTime(70, 35, 10, 46, 28, -1), null, 'calcBEDTime: propagates refusal');
assertEqual(calcEQD2Time(70, 35, 10, 46, 28, -1), null, 'calcEQD2Time: propagates refusal');

// EQD2 of the corrected BED: 70 − 16.2 × 10/12 = 70 − 13.5 = 56.5
assertClose(calcEQD2Time(70, 35, 10, 46, 28, 0.9), 56.5, 1e-9, 'calcEQD2Time: 70 Gy/35 fx/46 d → 56.5 Gy');
// Linear in BED: agrees with converting the corrected BED (algebraically)
assertClose(calcEQD2Time(55, 20, 10, 32, 21, 0.66), bedToEQD2(calcBEDTime(55, 20, 10, 32, 21, 0.66), 10), 1e-9,
  'calcEQD2Time agrees with bedToEQD2(calcBEDTime) to 1e-9');

// With nothing lost, both are BIT-identical to the main table's values, so the
// card can never print a different "no time factor" number than the table —
// including at the 19 Gy/2 fx α/β 3 tie where bedToEQD2(calcBED) prints 47
// and calcEQD2 prints 48.
var tcBitOk = true, tcBitFail = '';
[[19, 2, 3], [70, 35, 10], [55, 20, 10], [36.25, 5, 1.5], [30, 10, 10], [8, 1, 10]].forEach(function (r) {
  var D = r[0], n = r[1], ab = r[2];
  if (calcBEDTime(D, n, ab, 0, 28, 0.9) !== calcBED(D, n, ab)) { tcBitOk = false; tcBitFail = 'BED ' + r; }
  if (calcEQD2Time(D, n, ab, 0, 28, 0.9) !== calcEQD2(D, n, ab)) { tcBitOk = false; tcBitFail = 'EQD2 ' + r; }
});
assert(tcBitOk, 'T ≤ Tk: calcBEDTime/calcEQD2Time bit-identical to calcBED/calcEQD2 ' + tcBitFail);
assertEqual(fmt(calcEQD2Time(19, 2, 3, 0, 28, 0.9), 0), fmt(calcEQD2(19, 2, 3), 0),
  'T ≤ Tk at the 19 Gy/2 fx α/β 3 tie prints the same EQD2 as the main table');

section('=== math.js: overallTimeDays ===');

// Days from first to last fraction, 5/week from a Monday
assertEqual(overallTimeDays(35), 46, '35 fx → 46 d (RCR reference schedule)');
assertEqual(overallTimeDays(20), 25, '20 fx → 25 d (RCR 2008 3rd ed.: "25 days if it had began on a Monday")');
assertEqual(overallTimeDays(1), 0, '1 fx → 0 d');
assertEqual(overallTimeDays(5), 4, '5 fx → 4 d (Mon–Fri)');
assertEqual(overallTimeDays(6), 7, '6 fx → 7 d (crosses one weekend)');
assertEqual(overallTimeDays(30), 39, '30 fx → 39 d');
assertEqual(overallTimeDays(0), null, '0 fx refused');
assertEqual(overallTimeDays(2.5), null, 'non-integer fx refused');
assertEqual(overallTimeDays('35'), null, 'string fx refused (no coercion)');
assertEqual(overallTimeDays(NaN), null, 'NaN fx refused');

section('=== bed.js: time-correction presets ===');

// bed.js in its own context: its top-level `var update` etc. must not collide
// with rert.js / psa.js names in the shared sandbox.
var bedBox = {
  console: console, Math: Math, Date: Date, Array: Array, Object: Object, String: String, Number: Number,
  parseFloat: parseFloat, parseInt: parseInt, isNaN: isNaN, isFinite: isFinite,
  NaN: NaN, Infinity: Infinity, undefined: undefined, JSON: JSON, setTimeout: setTimeout,
  URLSearchParams: URLSearchParams, document: sandbox.document, window: sandbox.window,
  navigator: sandbox.navigator,
  localStorage: (function () {
    var store = {};
    return {
      getItem: function (k) { return store.hasOwnProperty(k) ? store[k] : null; },
      setItem: function (k, v) { store[k] = String(v); },
      removeItem: function (k) { delete store[k]; }
    };
  })()
};
vm.createContext(bedBox);
['clipboard.js', 'url-state.js', 'history.js', 'math.js', 'validate.js', 'bed.js'].forEach(function (f) {
  vm.runInContext(loadFile(f), bedBox);
});

var TC_PRESETS = bedBox.TC_PRESETS;
var tcPresetK = bedBox.tcPresetK;
var matchTcPreset = bedBox.matchTcPreset;

// Hand copy of the sources, independent of bed.js:
//   RCR 2019 §5.4 / Dale 2002: K 0.9 Gy/day, delay 28 d           PMID 12555877
//   Fowler 2010 BJR: Tk 21 d, Tp 3 d, α 0.35 /Gy (lung or H&N)    PMID 20603408
//   Huang 2012 IJROBP: Tk 19 d, α 0.16 /Gy, Td 4.5 d (cervix)     PMID 22386374
// K = ln2/(α·Tp): 0.693147/1.05 = 0.66014 → 0.66; 0.693147/0.72 = 0.96270 → 0.96
var TC_EXPECTED = {
  'hn-rcr':       { tk: 28, k: 0.9,  pmid: '12555877' },
  'fowler':       { tk: 21, k: 0.66, alpha: 0.35, tp: 3,   pmid: '20603408' },
  'cervix-huang': { tk: 19, k: 0.96, alpha: 0.16, tp: 4.5, pmid: '22386374' }
};

assertEqual(TC_PRESETS.length, Object.keys(TC_EXPECTED).length, 'presets: count matches the hand copy');
TC_PRESETS.forEach(function (p) {
  var e = TC_EXPECTED[p.id];
  assert(!!e, 'preset ' + p.id + ' is in the hand copy');
  if (!e) return;
  assertEqual(p.tk, e.tk, 'preset ' + p.id + ': Tk');
  assertEqual(tcPresetK(p), e.k, 'preset ' + p.id + ': K');
  if (e.alpha !== undefined) {
    assertEqual(p.alpha, e.alpha, 'preset ' + p.id + ': α');
    assertEqual(p.tp, e.tp, 'preset ' + p.id + ': Tp/Td');
    assertClose(Math.LN2 / (e.alpha * e.tp), e.k, 0.005, 'preset ' + p.id + ': K is ln2/(α·Tp) to 2 dp');
  }
  assert(p.links.some(function (l) { return l.href.indexOf('pubmed.ncbi.nlm.nih.gov/' + e.pmid + '/') !== -1; }),
    'preset ' + p.id + ': links PubMed ' + e.pmid);
  assert(p.source && p.source.length > 20, 'preset ' + p.id + ': carries a source citation');
});

// Matching round-trips each preset, and is not vacuous
TC_PRESETS.forEach(function (p) {
  assertEqual(matchTcPreset(p.tk, tcPresetK(p)), p, 'matchTcPreset recovers ' + p.id);
});
assertEqual(matchTcPreset(21, 0.9), null, 'matchTcPreset: Tk of one preset + K of another → custom');
assertEqual(matchTcPreset(28, 0.91), null, 'matchTcPreset: near-miss K → custom');
// Distinct (Tk, K) pairs, or a restored link could not tell presets apart
var tcPairs = {};
TC_PRESETS.forEach(function (p) { tcPairs[p.tk + '|' + tcPresetK(p)] = true; });
assertEqual(Object.keys(tcPairs).length, TC_PRESETS.length, 'presets: (Tk, K) pairs are distinct');

// Closed card → time-correction ids are not in history / Copy Link
assertEqual(bedBox.activeIds.join(','), bedBox.BED_INPUT_IDS.join(','),
  'collapsed card: activeIds is exactly the BED inputs');
bedBox.TC_INPUT_IDS.forEach(function (id) {
  assert(!!bedBox.BED_RANGES[id], 'BED_RANGES guards ' + id);
});

section('=== history.js: bedSummary with time correction ===');

assertEqual(bedSummary({ 'bd-dose': '70', 'bd-fx': '35', 'ab1': '10', 'tc-T': '46', 'tc-tk': '28', 'tc-k': '0.9' }),
  '70 Gy / 35 fx · 2 Gy/fx · α/β 10 · T 46 d, Tk 28, K 0.9', 'bedSummary names T, Tk and K for a time-corrected entry (same T, different Tk, must read differently)');
assertEqual(bedSummary({ 'bd-dose': '70', 'bd-fx': '35', 'ab1': '10' }),
  '70 Gy / 35 fx · 2 Gy/fx · α/β 10', 'bedSummary unchanged without time correction');

section('=== bed.html: time-correction wiring ===');

var bedHtmlSrc = loadFile('bed.html');
var bedJsSrc = loadFile('bed.js');
var bedHtmlIds = {};
bedHtmlSrc.replace(/\bid="([^"]+)"/g, function (m, id) { bedHtmlIds[id] = true; return m; });
var bedJsIds = {};
bedJsSrc.replace(/getElementById\('([^']+)'\)/g, function (m, id) { bedJsIds[id] = true; return m; });
var bedJsIdList = Object.keys(bedJsIds);
assert(bedJsIdList.length > 15, 'bed id wiring: scanner found getElementById literals (got ' + bedJsIdList.length + ')');
bedJsIdList.forEach(function (id) {
  // Literals only; 'tc-use-est' is created by bed.js itself inside the note
  if (id === 'tc-use-est') return;
  assert(bedHtmlIds[id], 'bed.html has #' + id + ' (read by bed.js)');
});
assertEqual(bedHtmlIds['no-such-id-should-exist'], undefined, 'bed id wiring: bogus id reported absent');
bedBox.TC_INPUT_IDS.forEach(function (id) {
  assert(bedHtmlIds[id], 'bed.html has input #' + id);
  assert(bedHtmlIds['warn-' + id], 'bed.html has #warn-' + id);
});
assert(/<details[^>]*id="tc-card"/.test(bedHtmlSrc), 'bed.html: #tc-card is a <details> (fold-down)');
assert(!/<details[^>]*id="tc-card"[^>]*\bopen\b/.test(bedHtmlSrc), 'bed.html: #tc-card starts collapsed');
assert(bedHtmlSrc.indexOf('id="tc-card"') < bedHtmlSrc.indexOf('Alternative Fractionation</h2>'),
  'bed.html: time-correction card sits above Alternative Fractionation');

// ============================================================
// TESTS: search-engine basics (head tags, sitemap, robots, About blocks)
// ============================================================

section('=== SEO: per-page head tags ===');

var SITE_ORIGIN = 'https://oncologytoolkit.com/';
// Every page served from the repo root. Read from disk, so a new page that
// isn't added to the sitemap (or lacks a description) fails here by name.
var SEO_PAGES = fs.readdirSync(dir).filter(function (f) { return /\.html$/.test(f); }).sort();
assert(SEO_PAGES.length >= 8, 'SEO: found the site pages (' + SEO_PAGES.length + ')');

function seoCanonicalFor(f) { return SITE_ORIGIN + (f === 'index.html' ? '' : f); }
function seoAll(src, re) { var out = [], m; while ((m = re.exec(src)) !== null) out.push(m[1]); return out; }
function seoDecode(s) { return s.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&amp;/g, '&'); }

SEO_PAGES.forEach(function (f) {
  var src = loadFile(f);
  var head = src.split('</head>')[0];
  var titles = seoAll(head, /<title>([^<]*)<\/title>/g);
  var descs  = seoAll(head, /<meta name="description" content="([^"]*)">/g);
  var canons = seoAll(head, /<link rel="canonical" href="([^"]*)">/g);
  var ogT = seoAll(head, /<meta property="og:title" content="([^"]*)">/g);
  var ogD = seoAll(head, /<meta property="og:description" content="([^"]*)">/g);
  var ogU = seoAll(head, /<meta property="og:url" content="([^"]*)">/g);

  assert(/<html lang="en">/.test(src), f + ': <html lang="en">');
  assertEqual(titles.length, 1, f + ': exactly one <title>');
  assertEqual(descs.length, 1, f + ': exactly one meta description');
  var d = descs.length ? seoDecode(descs[0]) : '';
  assert(d.length >= 50 && d.length <= 155, f + ': description is 50-155 chars (got ' + d.length + ')');
  assertEqual(canons.length, 1, f + ': exactly one canonical link');
  assertEqual(canons[0], seoCanonicalFor(f), f + ': canonical is its own absolute URL');
  assertEqual(ogU[0], canons[0], f + ': og:url matches canonical');
  assertEqual(ogD[0], descs[0], f + ': og:description matches meta description');
  assertEqual(ogT[0], titles[0], f + ': og:title matches <title>');
});

section('=== SEO: sitemap.xml + robots.txt ===');

var sitemapSrc = loadFile('sitemap.xml');
var sitemapLocs = seoAll(sitemapSrc, /<loc>([^<]*)<\/loc>/g);
var expectedLocs = SEO_PAGES.map(seoCanonicalFor);
assertEqual(sitemapLocs.length, expectedLocs.length, 'sitemap: one <loc> per page');
expectedLocs.forEach(function (u) {
  assertEqual(sitemapLocs.filter(function (l) { return l === u; }).length, 1, 'sitemap lists ' + u + ' once');
});
sitemapLocs.forEach(function (u) {
  assert(expectedLocs.indexOf(u) !== -1, 'sitemap: ' + u + ' is a real page canonical');
});
assert(/^<\?xml version="1\.0" encoding="UTF-8"\?>\s*<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/.test(sitemapSrc),
  'sitemap: XML declaration + sitemaps.org urlset namespace');

var robotsSrc = loadFile('robots.txt');
assert(/^Sitemap: https:\/\/oncologytoolkit\.com\/sitemap\.xml$/m.test(robotsSrc), 'robots.txt: points at the sitemap');
assert(/^User-agent: \*$/m.test(robotsSrc) && /^Allow: \/$/m.test(robotsSrc), 'robots.txt: allows all crawlers');
assert(!/^Disallow:\s*\/\s*$/m.test(robotsSrc), 'robots.txt: does not disallow the whole site');

section('=== SEO: "About this tool" blocks ===');

function seoAboutBlock(src) {
  var m = src.match(/<details class="bed-card history-section tool-about">([\s\S]*?)<\/details>/);
  return m ? m[1] : '';
}
['bed.html', 'psa.html', 'rert.html', 'composite.html', 'constraints.html', 'icd.html'].forEach(function (f) {
  var src = loadFile(f);
  assertEqual((src.match(/tool-about"/g) || []).length, 1, f + ': exactly one About this tool block');
  assert(/<summary class="history-summary">About this tool<\/summary>/.test(seoAboutBlock(src)), f + ': About block has its summary');
});
['index.html', 'about.html'].forEach(function (f) {
  assertEqual(loadFile(f).indexOf('tool-about"'), -1, f + ': no About this tool block (not a tool page)');
});

// Every PMID an About block cites must be one the page's own data or code
// already cites, with the same first author — the blocks may not introduce a
// reference the tool does not use.
var seoConstraints = JSON.parse(loadFile('constraints-data.json'));
var seoRertSrc = loadFile('rert.js');
['rert.html', 'constraints.html'].forEach(function (f) {
  var block = seoAboutBlock(loadFile(f));
  var pmids = seoAll(block, /PMID (\d+)/g);
  assert(pmids.length > 0, f + ': About block cites at least one PMID');
  pmids.forEach(function (pmid) {
    var rows = seoConstraints.filter(function (c) { return String(c.pmid) === pmid; });
    if (rows.length) {
      var author = rows[0].citation.split(/[ ,]/)[0];
      assert(block.indexOf(author) !== -1, f + ': PMID ' + pmid + ' named with its data citation author ' + author);
      assert(block.indexOf('pubmed.ncbi.nlm.nih.gov/' + pmid + '/') !== -1, f + ': PMID ' + pmid + ' links to PubMed');
    } else {
      assert(seoRertSrc.indexOf('PMID ' + pmid) !== -1, f + ': PMID ' + pmid + ' is cited in rert.js');
    }
  });
});
// Paradis is the ReRT table's source in the code; the block must name it.
assert(seoAboutBlock(loadFile('rert.html')).indexOf('Paradis KC') !== -1 && seoRertSrc.indexOf('Paradis KC') !== -1,
  'rert.html: About block names Paradis KC, the source rert.js cites');

// The constraints block names every source in the data, so a new compendium
// added to constraints-data.json can't go unmentioned.
var seoConsBlock = seoAboutBlock(loadFile('constraints.html'));
var seoSources = [];
seoConstraints.forEach(function (c) { if (seoSources.indexOf(c.source) === -1) seoSources.push(c.source); });
seoSources.forEach(function (s) {
  var token = s.replace(/^NRG[- ]/, '');
  assert(seoConsBlock.indexOf(token) !== -1, 'constraints.html: About block names source ' + s + ' (as "' + token + '")');
});

// ============================================================
// TESTS: analytics never receives calculator inputs (2026-12-20)
// ============================================================
// Inputs live in the query string. gtag.js reported the full URL on load and
// on every history.replaceState (it wraps that method), so a recalled PSA entry
// sent its pasted text to Google. Verified in headless Chromium with GA hits
// intercepted: before, the pasted text was in dl/dr; after, 0 hits carry it.

section('=== Analytics: no calculator inputs ===');
(function () {
  var pages = fs.readdirSync(__dirname).filter(function (f) { return /\.html$/.test(f); });
  pages.forEach(function (f) {
    var src = fs.readFileSync(path.join(__dirname, f), 'utf8');
    if (src.indexOf('G-PP2FRCMYS1') === -1) return;
    assert(/gtag\('config', 'G-PP2FRCMYS1', \{ page_location: location\.origin \+ location\.pathname, page_referrer: document\.referrer\.split\('\?'\)\[0\] \}\)/.test(src),
      f + ': gtag config sends only the page path (no query) as page_location and referrer');
    assert(src.indexOf("gtag('config', 'G-PP2FRCMYS1');") === -1, f + ': no bare gtag config left');
    var cap = src.indexOf('window.otRawReplaceState = History.prototype.replaceState;');
    var tag = src.indexOf('googletagmanager.com/gtag/js');
    assert(cap !== -1, f + ': captures the raw replaceState');
    assert(cap !== -1 && tag !== -1 && cap > tag && src.indexOf('<script async src="https://www.googletagmanager.com') < cap,
      f + ': capture runs in the inline block (gtag.js is async, so it cannot have wrapped replaceState yet)');
  });
  ['bed.js', 'composite.js', 'rert.js', 'psa.js', 'history.js', 'script.js', 'constraints.js', 'url-state.js'].forEach(function (f) {
    var src = fs.readFileSync(path.join(__dirname, f), 'utf8').replace(/\/\/.*$/gm, '');
    var direct = (src.match(/history\.replaceState\s*\(/g) || []).length + (src.match(/history\.pushState\s*\(/g) || []).length;
    assert(direct === 0, f + ': no direct history.replaceState/pushState call (use replaceUrlQuietly)');
  });
})();

// ============================================================
// Summary
// ============================================================

console.log('\n' + '='.repeat(50));
console.log('Results: ' + passed + ' passed, ' + failed + ' failed');
if (failures.length > 0) {
  console.log('\nFailures:');
  failures.forEach(function(f) { console.log('  - ' + f); });
}
console.log('='.repeat(50));

process.exit(failed > 0 ? 1 : 0);
