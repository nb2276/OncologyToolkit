// Shared radiation biology math used by BED, Composite, and Reirradiation calculators.

function fmt(val, decimals) {
  if (val === null || val === undefined || isNaN(val) || !isFinite(val)) return '—';
  var d = (decimals !== undefined)
    ? decimals
    : (typeof getDecimals === 'function' ? getDecimals() : 2);
  return val.toFixed(d);
}

function calcBED(D, n, ab) {
  var d = D / n;
  return D * (1 + d / ab);
}

function calcEQD2(D, n, ab) {
  var d = D / n;
  return D * (d + ab) / (2 + ab);
}

// EQD2 equivalent of a BED at the same α/β.
// BED = D(ab+d)/ab and EQD2 = D(ab+d)/(2+ab), so EQD2 = BED * ab/(2+ab).
// Linear in BED, so a time-discounted BED converts to the correspondingly
// discounted EQD2.
//
// Exact in algebra, NOT bit-exact in IEEE 754: (1 + d/ab)*ab is not bit-equal
// to (ab + d), so bedToEQD2(calcBED(D,n,ab), ab) can land ~1 ULP below
// calcEQD2(D,n,ab) and round the other way at an exact .xx5 tie (19 Gy/2 fx
// α/β=3 printed 47 where bed.html printed 48). Call this ONLY for a derived
// BED with no dose/fractionation of its own — remaining BED, a TDF-discounted
// BED. Whenever D and n are in hand, use calcEQD2 directly so two pages of the
// site can never disagree about the same regimen. tests.js pins that.
//
// Both arguments must be real numbers — neither is coerced. isNaN('') is false,
// so a blank DOM .value would otherwise sail through as a confident 0.00. And a
// numeric-string ab is worse than it looks: `2 + ab` concatenates, so a bare
// `!(ab > 0)` check let bedToEQD2(50, '3') return 6.52 instead of 30 and
// eqd2ToBED(50, '3') return 383.33 instead of 83.33. Today's callers all
// parseFloat first, but this is shared math and a silently 4.6x-wrong dose is
// exactly what the guards here exist to stop.
function bedToEQD2(bed, ab) {
  if (typeof bed !== 'number' || !isFinite(bed)) return null;
  if (typeof ab !== 'number' || !(ab > 0)) return null;
  return bed * ab / (2 + ab);
}

// Inverse of bedToEQD2: the BED that yields this EQD2 at the same α/β.
// EQD2 = BED * ab/(2+ab), so BED = EQD2 * (2+ab)/ab.
// Lives here next to its forward direction so a future change to the α/β
// convention touches both at once — it was inlined in rert.js, where nothing
// linked the two halves of the identity.
// Same non-coercing guard on both arguments as bedToEQD2, and for the same
// reason — see the note there.
function eqd2ToBED(eqd2, ab) {
  if (typeof eqd2 !== 'number' || !isFinite(eqd2)) return null;
  if (typeof ab !== 'number' || !(ab > 0)) return null;
  return eqd2 * (2 + ab) / ab;
}

// Tumor BED lost to repopulation: K · max(0, T − Tk).
//   T  — overall treatment time, days from the first fraction to the last
//        (70 Gy/35 fx Monday–Friday is T = 46, the RCR's own worked example)
//   Tk — kick-off (onset) day of accelerated repopulation
//   K  — BED lost per day after Tk, Gy/day. Sources that give α and a doubling
//        time Tp instead are the same quantity: K = ln2 / (α·Tp).
// Before Tk nothing is lost, so the subtraction never adds dose back.
// Same non-coercing guard as bedToEQD2: a blank DOM value or numeric string
// returns null rather than a confident zero. Negative inputs are refused —
// there is no such thing as negative elapsed time or negative repopulation.
function repopulationBED(T, Tk, K) {
  var args = [T, Tk, K];
  for (var i = 0; i < args.length; i++) {
    if (typeof args[i] !== 'number' || !isFinite(args[i]) || args[i] < 0) return null;
  }
  return K * Math.max(0, T - Tk);
}

// Time-corrected tumor BED: nd(1 + d/(α/β)) − K·max(0, T − Tk).
// Built on calcBED so that, with no repopulation, it is bit-identical to the
// uncorrected BED the page prints beside it.
function calcBEDTime(D, n, ab, T, Tk, K) {
  var loss = repopulationBED(T, Tk, K);
  if (loss === null) return null;
  return calcBED(D, n, ab) - loss;
}

// EQD2 of the time-corrected BED. EQD2 is linear in BED, so this is the
// regimen's own calcEQD2 minus the EQD2 of the repopulation loss — NOT
// bedToEQD2(calcBEDTime(...)). Routing the whole BED through bedToEQD2 would
// reintroduce the ~1 ULP gap documented above and could print a different
// EQD2 than the main table when T ≤ Tk and nothing was lost. Only the loss,
// which genuinely has no D and n of its own, goes through bedToEQD2.
function calcEQD2Time(D, n, ab, T, Tk, K) {
  var loss = repopulationBED(T, Tk, K);
  if (loss === null) return null;
  var lossEqd2 = bedToEQD2(loss, ab);
  if (lossEqd2 === null) return null;
  return calcEQD2(D, n, ab) - lossEqd2;
}

// Elapsed days from first to last fraction for n daily fractions, 5 per week,
// starting on a Monday: 35 fx → 46 d (RCR 2019 worked example), 20 fx → 25 d
// (RCR 2008 3rd ed. Example 6, not in the 2019 edition). A mid-week start
// crosses one more weekend (RCR 2008: 20 fx from a
// Wednesday is 27 d) and breaks add days, so this is only a default the user
// overrides — it is never presented as the patient's actual overall time.
function overallTimeDays(n) {
  if (typeof n !== 'number' || !isFinite(n) || n < 1 || n % 1 !== 0) return null;
  var after = n - 1;
  return 7 * Math.floor(after / 5) + (after % 5);
}

// Given a BED, find the isoeffective total dose in nNew fractions.
// Solves BED = nNew * d * (1 + d/ab) for d, then returns nNew * d.
function isoeffDose(bed, nNew, ab) {
  var disc = ab * ab + 4 * bed * ab / nNew;
  if (disc < 0) return null;
  var d = 0.5 * (-ab + Math.sqrt(disc));
  if (d < 0) return null;
  return d * nNew;
}
