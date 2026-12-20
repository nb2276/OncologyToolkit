// Shared URL parameter utilities for calculator pages.
//
// Data flow:
//   Page Load → parseUrlParams(ids) → applyUrlParams() → trigger update()
//   "Copy Link" → serializeToUrl(ids) → clipboard
//
// Param keys match HTML element IDs (e.g., bd-dose, bd-fx).
// Invalid/unknown keys are silently ignored.

function parseUrlParams(inputIds) {
  var params = new URLSearchParams(window.location.search);
  var result = {};
  inputIds.forEach(function (id) {
    var val = params.get(id);
    if (val !== null) {
      var num = parseFloat(val);
      if (!isNaN(num) && isFinite(num)) {
        result[id] = num;
      }
    }
  });
  return result;
}

function applyUrlParams(params) {
  Object.keys(params).forEach(function (id) {
    var el = document.getElementById(id);
    if (el) el.value = params[id];
  });
}

function serializeToUrl(inputIds) {
  var params = new URLSearchParams();
  inputIds.forEach(function (id) {
    var el = document.getElementById(id);
    if (el && el.value !== '') {
      params.set(id, el.value);
    }
  });
  return window.location.pathname + '?' + params.toString();
}

// Build a calculator URL from a target path + a params object.
// Used by the hub's recents row: serializeToUrl reads from the current DOM,
// which is unusable from the hub. buildToolUrl takes any { inputId: value }
// shape and produces a URL the target page's parseUrlParams can consume.
// Empty-string and null values are skipped, matching serializeToUrl behavior.
function buildToolUrl(toolPath, params) {
  var sp = new URLSearchParams();
  if (params) {
    Object.keys(params).forEach(function (k) {
      var v = params[k];
      if (v !== '' && v !== null && v !== undefined) {
        sp.set(k, v);
      }
    });
  }
  var qs = sp.toString();
  return qs ? toolPath + '?' + qs : toolPath;
}

function initUrlParams(inputIds, updateFn) {
  var params = parseUrlParams(inputIds);
  if (Object.keys(params).length > 0) {
    applyUrlParams(params);
  }
  if (updateFn) updateFn();
}

function setupCopyLinkButton(buttonId, inputIds) {
  var btn = document.getElementById(buttonId);
  if (!btn) return;
  btn.addEventListener('click', function () {
    var url = window.location.origin + window.location.pathname + '?' +
      new URLSearchParams(
        inputIds.reduce(function (acc, id) {
          var el = document.getElementById(id);
          if (el && el.value !== '') acc[id] = el.value;
          return acc;
        }, {})
      ).toString();
    copyToClipboard(url, function () {
      var orig = btn.textContent;
      btn.textContent = '\u2713 Link Copied!';
      setTimeout(function () { btn.textContent = orig; }, 1500);
    });
  });
}

// Point the address bar at a calculator state without telling analytics.
// gtag.js wraps history.replaceState and reports every call as a page view with
// the full URL, so a recalled PSA entry sent its pasted text (dates, and any
// name in the paste) to Google. The raw method is captured in each page's head
// before gtag.js loads (window.otRawReplaceState); the wrapped one is the
// fallback when it is missing (tests, a page without analytics).
function replaceUrlQuietly(url) {
  var raw = (typeof window.otRawReplaceState === 'function') ? window.otRawReplaceState : window.history.replaceState;
  raw.call(window.history, null, '', url);
}
