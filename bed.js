// calcBED, calcEQD2, isoeffDose, fmt, calcBEDTime, calcEQD2Time,
// repopulationBED, overallTimeDays provided by math.js
// copyToClipboard provided by clipboard.js
// parseUrlParams, applyUrlParams, serializeToUrl, initUrlParams, setupCopyLinkButton provided by url-state.js
// saveToHistory, renderHistory provided by history.js

var BED_INPUT_IDS = ['bd-dose', 'bd-fx', 'ab1', 'ab2', 'ab3', 'arb-fx'];

// Time-correction card inputs. They join history and Copy Link only while the
// card is open (see syncActiveIds), so a collapsed card means "no time
// correction" everywhere — a recalled entry or shared link reopens it exactly
// when it was in use. The preset <select> is not persisted: it is re-derived
// from Tk + K by matchTcPreset, which also keeps the params purely numeric
// (parseUrlParams drops non-numeric values).
var TC_INPUT_IDS = ['tc-T', 'tc-tk', 'tc-k'];

// The id list history/Copy Link read. Mutated in place, never reassigned:
// setupCopyLinkButton and renderHistory close over this exact array.
var activeIds = BED_INPUT_IDS.slice();

// Published repopulation parameters, transcribed from the sources themselves
// (tests.js pins every number against a hand copy). Each preset is either
// given directly as Tk + K, or as Tk + α + Tp, in which case K = ln2/(α·Tp) is
// derived here and rounded to the 2 decimals the K field shows — so the value
// in the field is exactly the value calculated with.
//
// Considered and left out, because the abstract alone could not establish
// units or the missing parameter: Geh 2006 oesophagus (0.59 Gy/day, units and
// Tk not stated in the abstract, PMID 16545878); Gao 2010 prostate (Tk 34 d,
// Td 12 d, but no α to turn Td into K, PMID 20712432); Withers 1988 H&N
// (0.6 Gy/day is a dose increment in ~2 Gy fractions, not a BED rate, PMID
// 3390344).
var TC_PRESETS = [
  {
    id: 'hn-rcr',
    label: 'Head & neck SCC — RCR 2019',
    tk: 28,
    k: 0.9,
    ab: 10,
    // RCR 2019 §5.4: "For head and neck cancers, Dale et al suggest a working
    // value for K of 0.9 Gy·day–1, in conjunction with a delay time of 28 days."
    source: 'RCR, <i>The timely delivery of radical radiotherapy</i>, 4th ed. (2019) §5.4 — working values for head &amp; neck from Dale RG et al., <i>Clin Oncol</i> 2002;14:382-93.',
    links: [
      { text: 'RCR 2019', href: 'https://www.rcr.ac.uk/media/z5jgmrhd/rcr-publications_the-timely-delivery-of-radical-radiotherapy-guidelines-for-the-management-of-unscheduled-treatment-interruptions-4th-edition_january-2019.pdf' },
      { text: 'PubMed', href: 'https://pubmed.ncbi.nlm.nih.gov/12555877/' }
    ]
  },
  {
    id: 'fowler',
    label: 'Head & neck SCC / NSCLC — Fowler 2010',
    tk: 21,
    alpha: 0.35,
    tp: 3,
    ab: 10,
    // Fowler 2010, summary box: "Tumour BED10 = nd(1+d/[α/β])−0.693(T−Tk)/0.35Tp
    // with Tk = 21–32 days and Tp = 3 days for lung or head and neck cancer.
    // α = 0.35". Tk = 21 is the value his own tables model with.
    source: 'Fowler JF, <i>Br J Radiol</i> 2010;83:554-68: T<sub>k</sub> 21 d (range 21–32), T<sub>p</sub> 3 d, α 0.35 Gy⁻¹ for lung or head &amp; neck.',
    links: [{ text: 'PubMed', href: 'https://pubmed.ncbi.nlm.nih.gov/20603408/' }]
  },
  {
    id: 'cervix-huang',
    label: 'Cervix — Huang 2012',
    tk: 19,
    alpha: 0.16,
    tp: 4.5,
    tpLabel: 'T<sub>d</sub>',
    ab: 14,
    // Huang 2012: best fit Tk = 19 d (uncertainty 11–22), with α = 0.16 Gy⁻¹,
    // α/β = 14 Gy and Td = 4.5 d adopted from the literature; 80 patients,
    // EBRT + LDR brachytherapy.
    source: 'Huang Z et al., <i>Int J Radiat Oncol Biol Phys</i> 2012;84:478-84: T<sub>k</sub> 19 d (range 11–22) fitted from 80 patients treated with EBRT + LDR brachytherapy, assuming α 0.16 Gy⁻¹, T<sub>d</sub> 4.5 d and α/β 14 Gy. Huang reports no K rate: K here is derived by this page (α 0.14–0.18 would give 0.86–1.10 Gy/day). In Huang&rsquo;s fit T is the whole course, EBRT plus brachytherapy, so enter that T; the result still covers only the regimen entered above.',
    links: [{ text: 'PubMed', href: 'https://pubmed.ncbi.nlm.nih.gov/22386374/' }]
  }
];

// K for a preset: given directly, or ln2/(α·Tp) rounded to the field's 2 dp.
function tcPresetK(p) {
  if (typeof p.k === 'number') return p.k;
  return Math.round(Math.LN2 / (p.alpha * p.tp) * 100) / 100;
}

// Which preset Tk + K correspond to, or null for custom values.
function matchTcPreset(tk, k) {
  for (var i = 0; i < TC_PRESETS.length; i++) {
    var p = TC_PRESETS[i];
    if (p.tk === tk && tcPresetK(p) === k) return p;
  }
  return null;
}

var TC_DEFAULT_PRESET = TC_PRESETS[0];

// Preset rows in the Alternative Fractionation table, in display order. Each
// needs a matching <tr> in bed.html (ids alt<n>-1..3) and, because the ≤700 px
// tier transposes that table into a CSS grid, a grid-area in style.css §10.
var ALT_FX = [1, 3, 5, 10];

// Input validation ranges. Max fractions is 80 — beyond that is essentially
// always a fat-finger error (max real-world regimen we'd expect is ~45 fx).
// `integer: true` on fractions because you can't deliver 25.5 sessions.
var BED_RANGES = {
  'bd-dose': { min: 0.1, max: 200, label: 'Typical: 1–80 Gy' },
  'bd-fx':   { min: 1,   max: 80,  label: 'Typical: 1–45 fx (>80 is rare)', integer: true },
  'ab1':     { min: 0.1, max: 30,  label: 'Typical: 1–20 Gy' },
  'ab2':     { min: 0.1, max: 30,  label: 'Typical: 1–20 Gy' },
  'ab3':     { min: 0.1, max: 30,  label: 'Typical: 1–20 Gy' },
  'arb-fx':  { min: 1,   max: 80,  label: 'Typical: 1–45 fx (>80 is rare)', integer: true },
  // Soft hints only — values outside are allowed. Tk spans the onsets in the
  // sources read (Huang 19 d, RCR 28 d, Fowler 21–32 d; Gasinska 2004 modelled
  // 21–35 d). K spans cervix ~0.26 (Gasinska 2004) to H&N ~0.99 (RCR §5.4).
  'tc-T':    { min: 0,   max: 70,  label: 'Typical: up to ~70 days', integer: true },
  'tc-tk':   { min: 19,  max: 35,  label: 'Published: ~19–35 days' },
  'tc-k':    { min: 0.2, max: 1.0, label: 'Published: ~0.2–1.0 Gy/day' }
};

function validateInputs() {
  Object.keys(BED_RANGES).forEach(function (id) {
    if (TC_INPUT_IDS.indexOf(id) !== -1 && !tcIsOpen()) return;
    var el = document.getElementById(id);
    var warn = document.getElementById('warn-' + id);
    if (!el || !warn) return;
    applyRangeWarning(el, warn, BED_RANGES[id]);
  });
}

function update() {
  var D  = parseFloat(document.getElementById('bd-dose').value);
  var n  = parseFloat(document.getElementById('bd-fx').value);
  var ab = [
    parseFloat(document.getElementById('ab1').value),
    parseFloat(document.getElementById('ab2').value),
    parseFloat(document.getElementById('ab3').value),
  ];

  // Reflect current α/β values in the alternative fractionation header
  for (var i = 0; i < 3; i++) {
    var el = document.getElementById('ab' + (i + 1) + '-disp');
    if (el) el.textContent = isNaN(ab[i]) ? '?' : ab[i];
  }

  // Dose per fraction display
  var dpfEl = document.getElementById('dpf-val');
  if (dpfEl) {
    dpfEl.textContent = (D > 0 && n >= 1) ? fmt(D / n) : '—';
  }

  var valid = !isNaN(D) && !isNaN(n) && D > 0 && n >= 1 && ab.every(function (a) { return !isNaN(a) && a > 0; });
  var beds = valid ? ab.map(function (a) { return calcBED(D, n, a); })  : [null, null, null];
  var eqds = valid ? ab.map(function (a) { return calcEQD2(D, n, a); }) : [null, null, null];

  for (var i = 0; i < 3; i++) {
    document.getElementById('bed' + (i + 1)).textContent = fmt(beds[i]);
    document.getElementById('eqd' + (i + 1)).textContent = fmt(eqds[i]);
  }

  var arbFx = parseFloat(document.getElementById('arb-fx').value);
  var arbOk = !isNaN(arbFx) && arbFx >= 1;

  for (var i = 0; i < 3; i++) {
    var b = beds[i];
    var a = ab[i];
    var goodBed = b !== null && !isNaN(a) && a > 0;

    // One list, so adding a preset row is a change here plus the matching <tr>
    // (and its mobile grid-area in style.css §10) rather than a fourth copy of
    // the same line. Matches the composite page's defaultFx.
    ALT_FX.forEach(function (n) {
      document.getElementById('alt' + n + '-' + (i + 1)).textContent =
        goodBed ? fmt(isoeffDose(b, n, a)) + ' Gy' : '—';
    });
    document.getElementById('altA-' + (i + 1)).textContent =
      (goodBed && arbOk) ? fmt(isoeffDose(b, arbFx, a)) + ' Gy' : '—';
  }

  var tcOk = renderTimeCorrection(D, n, ab[0], valid);

  validateInputs();

  // Save to history on valid calculation. With the card open, its inputs are
  // part of the entry, so they must be usable too — otherwise a negative K
  // typed on the way to a real value lands in history as a recallable case.
  if (valid && (!tcIsOpen() || tcOk)) {
    saveToHistory('bed', activeIds);
    // bedSummary is defined in history.js — single source of truth so the
    // per-page history list and the hub's recents pill render identical text.
    renderHistory('bed', activeIds, update, bedSummary, restoreBedEntry);
  }
}

// ---------------------------------------------------------------------------
// Time-corrected tumor BED card
// ---------------------------------------------------------------------------

var tcCard = document.getElementById('tc-card');
var tcPresetEl = document.getElementById('tc-preset');
var tcTEl = document.getElementById('tc-T');
var tcTkEl = document.getElementById('tc-tk');
var tcKEl = document.getElementById('tc-k');

// T follows the fraction count (overallTimeDays) until the user types a value
// that differs from that estimate. Typing the estimate back re-attaches it.
var tcTAuto = true;

function tcIsOpen() {
  return !!(tcCard && tcCard.open);
}

function syncActiveIds() {
  activeIds.length = 0;
  Array.prototype.push.apply(activeIds,
    tcIsOpen() ? BED_INPUT_IDS.concat(TC_INPUT_IDS) : BED_INPUT_IDS);
}

function fillTcPreset(p) {
  tcTkEl.value = p.tk;
  tcKEl.value = tcPresetK(p);
}

function buildTcPresetOptions() {
  if (!tcPresetEl) return;
  tcPresetEl.innerHTML = '';
  TC_PRESETS.forEach(function (p) {
    var o = document.createElement('option');
    o.value = p.id;
    o.textContent = p.label;
    tcPresetEl.appendChild(o);
  });
  var custom = document.createElement('option');
  custom.value = '';
  custom.textContent = 'Custom';
  tcPresetEl.appendChild(custom);
}

function currentTcPreset() {
  return matchTcPreset(parseFloat(tcTkEl.value), parseFloat(tcKEl.value));
}

function renderTcSource(p) {
  var el = document.getElementById('tc-source');
  if (!el) return;
  if (!p) {
    el.innerHTML = 'Custom T<sub>k</sub> and K.';
    return;
  }
  var html = p.source;
  if (typeof p.k !== 'number') {
    var tl = p.tpLabel || 'T<sub>p</sub>';
    html += ' K = ln 2 / (α · ' + tl + ') = 0.693 / (' + p.alpha + ' × ' + p.tp +
      ') = ' + tcPresetK(p).toFixed(2) + ' Gy/day.';
  }
  // The preset was derived at its own alpha/beta; say so when the page's differs.
  var abNow = parseFloat(document.getElementById('ab1').value);
  if (typeof p.ab === 'number' && !isNaN(abNow) && abNow !== p.ab) {
    html += ' <strong>These values were derived at α/β ' + p.ab + ' Gy; the Tumor α/β above is ' + abNow + ' Gy.</strong>';
  }
  html += ' ' + p.links.map(function (l) {
    return '<a href="' + l.href + '" target="_blank" rel="noopener noreferrer">' + l.text + ' &#8599;</a>';
  }).join(' · ');
  el.innerHTML = html;
}

// Shows a signed loss. A zero loss prints as 0, not "−0.00".
function fmtLoss(v) {
  if (v === null || v === undefined || !isFinite(v)) return '—';
  return v > 0 ? '−' + fmt(v) : fmt(0);
}

function renderTimeCorrection(D, n, ab, valid) {
  var abEl = document.getElementById('tc-ab');
  if (abEl) abEl.textContent = isNaN(ab) ? '?' : ab;

  // Keep T on the estimate while it is attached, even with the card closed,
  // so opening the card shows a T that matches the current fraction count.
  var est = (!isNaN(n)) ? overallTimeDays(n) : null;
  if (tcTAuto) tcTEl.value = (est === null) ? '' : est;

  var p = currentTcPreset();
  if (tcPresetEl) tcPresetEl.value = p ? p.id : '';
  renderTcSource(p);

  var tNote = document.getElementById('tc-t-note');
  if (tNote) {
    if (est === null) {
      tNote.textContent = '';
    } else if (tcTAuto) {
      tNote.innerHTML = 'Estimated from ' + n + ' fractions, 5 per week from a Monday start. Edit for breaks or a mid-week start.';
    } else {
      tNote.innerHTML = 'Entered by you. Estimate for ' + n + ' fractions: ' + est +
        ' days. <button type="button" class="tc-link-btn" id="tc-use-est">Use ' + est + ' days</button>';
      var btn = document.getElementById('tc-use-est');
      if (btn) btn.addEventListener('click', function () {
        tcTAuto = true;
        update();
        tcTEl.focus();
      });
    }
  }

  var T = parseFloat(tcTEl.value);
  var Tk = parseFloat(tcTkEl.value);
  var K = parseFloat(tcKEl.value);
  // T is whole days (its field warns otherwise); a fractional T is not used.
  var ok = valid && !isNaN(T) && !isNaN(Tk) && !isNaN(K) && T >= 0 && Tk >= 0 && K >= 0 && Math.floor(T) === T;

  var bed0 = valid ? calcBED(D, n, ab) : null;
  var eqd0 = valid ? calcEQD2(D, n, ab) : null;
  var loss = ok ? repopulationBED(T, Tk, K) : null;
  var lossEqd = (loss !== null) ? bedToEQD2(loss, ab) : null;
  var bedT = ok ? calcBEDTime(D, n, ab, T, Tk, K) : null;
  var eqdT = ok ? calcEQD2Time(D, n, ab, T, Tk, K) : null;

  var noteEl = document.getElementById('tc-note');
  var note = '';
  if (ok && bedT !== null && bedT <= 0) {
    // Physically meaningless: the model has subtracted more than was given.
    bedT = null; eqdT = null;
    note = 'Repopulation exceeds the delivered BED — these parameters are outside the range where the model means anything.';
  } else if (ok && T <= Tk) {
    note = 'T (' + T + ' d) does not exceed T\u2096 (' + Tk + ' d): no repopulation is subtracted.';
  } else if (ok) {
    note = (Math.round((T - Tk) * 100) / 100) + ' days past T\u2096 \u00d7 ' + K + ' Gy/day = ' + fmt(loss) + ' Gy BED lost.';
  }
  if (noteEl) noteEl.textContent = note;

  document.getElementById('tc-bed0').textContent = fmt(bed0);
  document.getElementById('tc-eqd0').textContent = fmt(eqd0);
  document.getElementById('tc-bedloss').textContent = fmtLoss(loss);
  document.getElementById('tc-eqdloss').textContent = fmtLoss(lossEqd);
  document.getElementById('tc-bed').textContent = fmt(bedT);
  document.getElementById('tc-eqd').textContent = fmt(eqdT);
  return bedT !== null;
}

// History restore. The generic loop in renderHistory can't open or close the
// card, and would leave a stale T attached to the estimate.
function restoreBedEntry(params) {
  var hasTc = TC_INPUT_IDS.some(function (id) { return params[id] !== undefined && params[id] !== ''; });
  BED_INPUT_IDS.concat(TC_INPUT_IDS).forEach(function (id) {
    if (params[id] !== undefined) document.getElementById(id).value = params[id];
  });
  if (!hasTc) {
    fillTcPreset(TC_DEFAULT_PRESET);
    tcTAuto = true;
  } else {
    if (params['tc-tk'] === undefined || params['tc-tk'] === '') tcTkEl.value = '';
    if (params['tc-k'] === undefined || params['tc-k'] === '') tcKEl.value = '';
    tcTAuto = params['tc-T'] === undefined || params['tc-T'] === '' || tcTMatchesEstimate();
  }
  if (presetEl) presetEl.value = '';
  setTcOpen(hasTc);
  update();
  replaceUrlQuietly(serializeToUrl(activeIds));
}

function tcTMatchesEstimate() {
  var est = overallTimeDays(parseFloat(document.getElementById('bd-fx').value));
  var t = tcTEl.value;
  return t === '' || (est !== null && parseFloat(t) === est);
}

// Opening/closing the card programmatically. The 'toggle' event then fires
// (asynchronously), but syncActiveIds runs here too so the caller's very next
// update() already sees the right id list.
function setTcOpen(open) {
  if (!tcCard) return;
  tcCard.open = open;
  syncActiveIds();
}

// Preset dropdown
var presetEl = document.getElementById('bed-preset');
if (presetEl) {
  presetEl.addEventListener('change', function () {
    var val = presetEl.value;
    if (!val) return;
    var parts = val.split(',');
    document.getElementById('bd-dose').value = parts[0];
    document.getElementById('bd-fx').value = parts[1];
    update();
  });
}

BED_INPUT_IDS.forEach(function (id) {
  document.getElementById(id).addEventListener('input', function () {
    // Reset preset to Custom when user manually edits
    if (presetEl) presetEl.value = '';
    update();
  });
});

// Time-correction card wiring
buildTcPresetOptions();
fillTcPreset(TC_DEFAULT_PRESET);

if (tcPresetEl) {
  tcPresetEl.addEventListener('change', function () {
    var id = tcPresetEl.value;
    for (var i = 0; i < TC_PRESETS.length; i++) {
      if (TC_PRESETS[i].id === id) { fillTcPreset(TC_PRESETS[i]); break; }
    }
    // "Custom" leaves the current values in place for editing.
    update();
  });
}

tcTEl.addEventListener('input', function () {
  tcTAuto = tcTEl.value !== '' && tcTMatchesEstimate();
  update();
});
[tcTkEl, tcKEl].forEach(function (el) {
  el.addEventListener('input', update);
});

if (tcCard) {
  tcCard.addEventListener('toggle', function () {
    syncActiveIds();
    update();
    // Keep an already-shared URL honest about whether the card is in use.
    if (window.location.search) {
      replaceUrlQuietly(serializeToUrl(activeIds));
    }
  });
}

// URL params + Copy Link. A link carrying any time-correction param opens the
// card; one without it leaves the card closed.
(function initFromUrl() {
  var params = parseUrlParams(BED_INPUT_IDS.concat(TC_INPUT_IDS));
  applyUrlParams(params);
  var hasTc = TC_INPUT_IDS.some(function (id) { return params[id] !== undefined; });
  if (hasTc) {
    // A link carries only the fields that had a value. Tk and K it does not
    // carry stay empty (the default preset would show a result the sender
    // never saw); T follows the fraction count by design.
    if (params['tc-tk'] === undefined) tcTkEl.value = '';
    if (params['tc-k'] === undefined) tcKEl.value = '';
    tcTAuto = params['tc-T'] === undefined || tcTMatchesEstimate();
    setTcOpen(true);
  }
})();
setupCopyLinkButton('copy-link-btn', activeIds);

// Re-render when the global decimal-places preference changes
document.addEventListener('decimalschange', update);

// Initial render
update();
