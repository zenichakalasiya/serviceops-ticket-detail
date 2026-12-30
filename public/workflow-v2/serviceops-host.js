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
    ['data-palette', 'data-variant', 'data-skin', 'data-tf-canvasl'].forEach(function (a) {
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
    new top.MutationObserver(syncAttrs).observe(top.document.documentElement, { attributes: true, attributeFilter: ['data-palette', 'data-variant', 'data-skin', 'data-tf-canvasl'] });
  }

  /* ---- 2b. condition sentences name the record (Linear page only) ------------------------------ *
   * Dev reads "IF the Incident's VIP request is Yes"; the builder wrote "IF category is Hardware" (Zeni,
   * 22 Dec 2026: add the record name before the field). The record is the trigger's own word, so the
   * prefix changes with it; a time-based trigger has no record and gets no prefix. The words are a quiet
   * read-out, not a control: clicking the field still opens the field picker. */
  if (/\/linear\//.test(location.pathname)) {
    var paintRecord = function () {
      var t = document.querySelector('[data-anchor^="trig:"][data-anchor$=":module"]');
      var rec = t ? t.textContent.trim() : '';
      var fields = document.querySelectorAll('[data-anchor*="cond:"]');
      for (var i = 0; i < fields.length; i++) {
        var b = fields[i];
        if (!/^[a-z]*cond:/.test(b.dataset.anchor)) continue;
        var prev = b.previousElementSibling;
        var has = prev && prev.classList.contains('so-rec');
        var text = rec ? 'the ' + rec + '\u2019s' : '';
        if (!rec) { if (has) prev.remove(); continue; }
        if (has) { if (prev.textContent !== text) prev.textContent = text; continue; }
        var sp = document.createElement('span');
        sp.className = 'so-rec';
        sp.textContent = text;
        b.parentNode.insertBefore(sp, b);
      }
    };
    var queued = false;
    var mo2 = new MutationObserver(function () {
      if (queued) return; queued = true;
      requestAnimationFrame(function () { queued = false; mo2.disconnect(); paintRecord(); mo2.observe(document.body, { childList: true, subtree: true, characterData: true }); });
    });
    document.addEventListener('DOMContentLoaded', function () { paintRecord(); mo2.observe(document.body, { childList: true, subtree: true, characterData: true }); });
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

  /* ---- 3b. the More (⋮) menu is the PRODUCT's ---------------------------------------------- *
   * Dev opens Duplicate Workflow / Delete Workflow there (Zeni, 22 Dec 2026). The builder's own menu is
   * stopped before it opens; the ServiceOps page draws ours beside the button (it owns the record, so it
   * can really duplicate or delete it) and closes it on any press inside this frame. */
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest && e.target.closest('#moreMenu');
    if (!b) return;
    e.stopImmediatePropagation(); e.preventDefault();
    var r = b.getBoundingClientRect();
    (window.parent || window).postMessage({ wf2: 'more', rect: { left: r.left, top: r.top, right: r.right, bottom: r.bottom } }, '*');
  }, true);
  /* Version history is the PRODUCT's too (Zeni, 22 Dec 2026): a full page drawn by the ServiceOps
   * page over the builder. The builder's own history button is stopped and asks for it. */
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest && e.target.closest('#versionHistBtn');
    if (!b) return;
    e.stopImmediatePropagation(); e.preventDefault();
    var t = document.getElementById('pageTitle');
    (window.parent || window).postMessage({ wf2: 'history', name: t ? t.textContent.trim() : '' }, '*');
  }, true);
  document.addEventListener('pointerdown', function (e) {
    if (e.target && e.target.closest && e.target.closest('#moreMenu')) return;
    (window.parent || window).postMessage({ wf2: 'dismiss' }, '*');
  }, true);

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
