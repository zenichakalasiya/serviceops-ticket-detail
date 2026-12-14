/* ServiceOps host layer for the Workflow V2 builder (Admin › Automation › Workflow › V2).
 *
 * Loaded in the head of BOTH builder pages (workflow-canvas.html and linear/index.html). It changes
 * no behaviour of the builder — it only:
 *   1. marks the page `so-host`, which is what every rule in serviceops-host.css hangs off;
 *   2. copies this product's colour variables (the theme the admin picked: Blue / Black / Black Final)
 *      from the ServiceOps page into this page, always as the LIGHT values — the builder has no dark
 *      design, and V1's builder is light too;
 *   3. on the canvas page, puts a "Back to workflows" button at the left of the workflow bar.
 * Everything is same-origin, so it reads the top window directly. */
(function () {
  var html = document.documentElement;
  html.classList.add('so-host');

  var top;
  try { top = window.top && window.top !== window ? window.top : null; void (top && top.document); } catch (e) { top = null; }

  /* ---- 2. theme variables -------------------------------------------------------------------- */
  function tokenCss() {
    var out = [];
    var sheets = top ? top.document.styleSheets : [];
    for (var i = 0; i < sheets.length; i++) {
      var rules;
      try { rules = sheets[i].cssRules; } catch (e) { continue; } // cross-origin (fonts)
      collect(rules, out);
    }
    return out.join('\n');
  }
  function collect(rules, out) {
    for (var j = 0; j < rules.length; j++) {
      var r = rules[j];
      if (r.cssRules && !r.selectorText) { collect(r.cssRules, out); continue; } // @layer / @media
      var sel = r.selectorText;
      if (!sel || !/^\s*(:root|html)/.test(sel)) continue;
      // Only the selectors that are about <html> itself; anything reaching into the page is dropped.
      // Dark-mode selectors are kept as written: this page never carries data-theme, so they simply
      // do not match, and `:not([data-theme=…])` light blocks do.
      var parts = sel.split(',').map(function (s) { return s.trim(); })
        .filter(function (s) { return /^(:root|html)(\[[^\]]+\]|:not\([^)]*\))*$/.test(s); });
      if (!parts.length) continue;
      var decl = [];
      for (var k = 0; k < r.style.length; k++) {
        var p = r.style[k];
        if (p.indexOf('--') === 0) decl.push(p + ':' + r.style.getPropertyValue(p));
      }
      if (decl.length) out.push(parts.join(',') + '{' + decl.join(';') + '}');
    }
  }
  function syncAttrs() {
    if (!top) return;
    var th = top.document.documentElement;
    ['data-palette', 'data-variant'].forEach(function (a) {
      var v = th.getAttribute(a);
      if (v == null) html.removeAttribute(a); else html.setAttribute(a, v);
    });
    html.setAttribute('data-so-theme', 'light');
  }
  if (top) {
    var style = document.createElement('style');
    style.id = 'so-tokens';
    style.textContent = tokenCss();
    document.head.insertBefore(style, document.head.firstChild);
    syncAttrs();
    // The admin can switch the colour theme from the profile popup while the builder is open.
    new top.MutationObserver(syncAttrs).observe(top.document.documentElement, { attributes: true, attributeFilter: ['data-palette', 'data-variant'] });
  }

  /* ---- 3. back button (canvas page only) ----------------------------------------------------- */
  if (/\/linear\//.test(location.pathname)) return;
  function addBack() {
    var left = document.querySelector('.pagebar-left');
    if (!left || left.querySelector('.so-back')) return !!left;
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'so-back';
    b.setAttribute('aria-label', 'Back to workflows');
    b.setAttribute('data-tip', 'Back to workflows');
    b.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>';
    b.addEventListener('click', function () { (window.parent || window).postMessage({ wf2: 'back' }, '*'); });
    left.insertBefore(b, left.firstChild);
    return true;
  }
  /* Detach design: the source opens on "Detach 2 · Container only"; ServiceOps uses "Detach 3 · No detach"
     (Zeni, 10 Dec 2026). The switch is hidden, so its value is set here once; the builder sends the
     select's value to the Linear view when that view is ready, and on every change. */
  function setDetachDefault() {
    var sel = document.getElementById('dtRailSel');
    if (!sel || sel.dataset.soSet) return !!sel;
    sel.dataset.soSet = '1';
    sel.value = '3';
    sel.dispatchEvent(new Event('change'));
    return true;
  }
  var ready = function () { var a = addBack(), b = setDetachDefault(); return a && b; };
  document.addEventListener('DOMContentLoaded', function () {
    if (ready()) return;
    var mo = new MutationObserver(function () { if (ready()) mo.disconnect(); });
    mo.observe(document.body, { childList: true, subtree: true });
  });

  /* ---- 4. report saves to the workflow listing ------------------------------------------------ *
   * The builder has no backend; it says a save happened only on screen. Read those signals, never
   * change them: in the Node view, Publish / Save & Publish / Save as draft each show a toast; in the
   * Linear view, its own save panel posts { wf:'state', name, desc, published } to this page. The
   * listing then gets { wf2:'saved', name, desc, published }. */
  var SAVE_TOASTS = { 'Workflow published': true, 'Saved and published': true, 'Saved without publishing': true };
  var desc = '';
  function report(published, name) {
    var title = document.getElementById('pageTitle');
    var pill = document.getElementById('statePill');
    (window.parent || window).postMessage({
      wf2: 'saved',
      name: (name != null ? name : title ? title.textContent : '') || 'Untitled rule',
      desc: desc,
      published: published != null ? published : !!(pill && pill.classList.contains('live')),
    }, '*');
  }
  window.addEventListener('message', function (e) {
    var m = e.data;
    if (!m || m.wf !== 'state') return;
    desc = m.desc || '';
    // Let the builder update its own bar first (it handles the same message).
    setTimeout(function () { report(!!m.published, (m.name || '').trim() || 'Untitled rule'); }, 0);
  });
  document.addEventListener('input', function (e) { if (e.target && e.target.id === 'fdDesc') desc = e.target.value; }, true);
  var lastToast = '';
  new MutationObserver(function () {
    var t = document.querySelector('body > .toast');
    var text = t && t.classList.contains('show') ? t.textContent : '';
    if (text && text !== lastToast && SAVE_TOASTS[text]) setTimeout(function () { report(); }, 0);
    lastToast = text;
  }).observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['class'] });
})();
