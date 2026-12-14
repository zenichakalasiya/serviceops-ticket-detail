/* Reshape skeletons 8 · 9 · 10 (user 2026-11-21) — inspired by opendashboards.com's loading state, where placeholder
   cards keep rearranging (slide, swap, resize — 760ms cubic-bezier(.7,0,.2,1)) so the screen feels alive while data loads.
   Here the "cards" are workflow steps: the same few skeleton steps keep re-forming real workflow shapes, in both views.
     8 · Reshape — a straight chain → IF / Else fork → Branch (3 lanes) → split paths joining a Merge
     9 · Shuffle — one chain whose steps swap places and change type (trigger, action, IF, wait), so they resize
    10 · Grow    — the flow builds out from the trigger, fans into branches, rebalances, then folds back
   Picked from the top bar's Loading preview menu (SkelV2.set('8'|'9'|'10') → SkelRe.set). html.skel-re hides the other
   skeletons. Node view = left → right; Linear view = top → bottom (rails, indented branches), from the SAME frames. */
(function(){
  const root = document.documentElement;
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SVG = 'http://www.w3.org/2000/svg';
  const STEP = 1050;                      // time on each shape (user 2026-11-21: faster; the move itself is 520ms, in CSS)
  let timers = [], idx = 0, ver = null, built = [];
  const later = (f, ms) => timers.push(setTimeout(f, ms));
  const clear = () => { timers.forEach(clearTimeout); timers = []; };

  /* card kinds: size in each view + which inner rows show */
  // = the real skeleton node cards (Skeleton 2, .ns-card): 250 wide; a plain step 68 tall (icon + title + description line),
  // the trigger 76, IF / Else and Branch 136 with their two rows (user 2026-11-21: no made-up card shapes)
  const NK = { trig:{ w:250, h:76 }, act:{ w:250, h:68 }, cond:{ w:250, h:136 }, wait:{ w:250, h:68 }, br:{ w:250, h:68 }, lane:{ w:250, h:76 }, merge:{ w:250, h:68 } };
  const LK = { trig:34, act:96, cond:34, wait:34, br:34, merge:56 };   // Linear row height (an action carries its card)

  /* a frame = steps { id, k(kind), p(parents), c(col), r(row) — Node view grid; d(depth) — Linear view indent }.
     Linear order = list order. A step missing from a frame hides into its parent. */
  const F = (...rows) => rows.map(([id, k, p, c, r, d]) => ({ id, k, p: p ? p.split(',') : [], c, r, d }));
  const SETS = {
    '8': [
      F(['a','trig','',0,1,0], ['b','act','a',1,1,0], ['c','wait','b',2,1,0], ['d','act','c',3,1,0]),
      F(['a','trig','',0,1,0], ['b','cond','a',1,1,0], ['c','act','b',2,.35,1], ['e','act','c',3,.35,1], ['d','wait','b',2,1.65,1]),
      F(['a','trig','',0,1,0], ['b','br','a',1,1,0], ['c','lane','b',2,0,1], ['d','lane','b',2,1,1], ['f','act','d',3,1,1], ['e','lane','b',2,2,1]),
      F(['a','trig','',0,1,0], ['b','act','a',1,.3,1], ['d','wait','b',2,.3,1], ['c','act','a',1,1.7,1], ['e','act','c',2,1.7,1], ['f','merge','d,e',3,1,0]),
    ],
    '9': [
      F(['a','trig','',0,1,0], ['b','act','a',1,1,0], ['c','cond','b',2,1,0], ['d','wait','c',3,1,0], ['e','act','d',4,1,0]),
      F(['a','trig','',0,1,0], ['c','wait','a',1,1,0], ['b','act','c',2,1,0], ['e','cond','b',3,1,0], ['d','act','e',4,1,0]),
      F(['a','trig','',0,1,0], ['e','act','a',1,1,0], ['d','cond','e',2,1,0], ['b','wait','d',3,1,0], ['c','act','b',4,1,0]),
      F(['a','trig','',0,1,0], ['d','cond','a',1,1,0], ['b','act','d',2,1,0], ['c','act','b',3,1,0], ['e','wait','c',4,1,0]),
    ],
    '10': [
      F(['a','trig','',0,1,0]),
      F(['a','trig','',0,1,0], ['b','act','a',1,1,0]),
      F(['a','trig','',0,1,0], ['b','act','a',1,1,0], ['c','cond','b',2,1,0]),
      F(['a','trig','',0,1,0], ['b','act','a',1,1,0], ['c','cond','b',2,1,0], ['d','act','c',3,.4,1], ['e','wait','c',3,1.6,1]),
      F(['a','trig','',0,1,0], ['b','act','a',1,1,0], ['c','br','b',2,1,0], ['d','lane','c',3,0,1], ['e','lane','c',3,1,1], ['f','lane','c',3,2,1]),
      F(['a','trig','',0,1,0], ['b','act','a',1,1,0], ['c','br','b',2,1,0], ['d','lane','c',3,.5,1], ['e','lane','c',3,1.5,1], ['f','merge','d,e',4,1,0]),
    ],
  };
  const IDS = ['a','b','c','d','e','f'];

  /* ---------- geometry */
  const NODE = { colW:350, rowH:150, x0:0, y0:30 };   // 100px between cards, like the real skeleton
  function nodeLayout(frame){
    const pos = {};
    frame.forEach(s => { const z = NK[s.k]; pos[s.id] = { x: NODE.x0 + s.c * NODE.colW, y: NODE.y0 + s.r * NODE.rowH + (NK.cond.h - z.h) / 2, w: z.w, h: z.h, k: s.k, on: true }; });
    return pos;
  }
  const LIN = { indent:46, gap:18, x0:30 };
  function linearLayout(frame){
    const pos = {}; let y = 6;
    frame.forEach(s => { const h = LK[s.k]; pos[s.id] = { x: LIN.x0 + s.d * LIN.indent, y, w: 520 - s.d * LIN.indent, h, k: s.k, on: true }; y += h + LIN.gap; });
    return { pos, height: y };
  }
  // a hidden step sits inside its parent (or where it last was), invisible — so it grows OUT of the parent next time
  function fill(pos, frame, prev){
    IDS.forEach(id => { if (pos[id]) return; const s = SETS[ver].flat().find(x => x.id === id); const par = s && s.p[0];
      const at = (par && pos[par]) || (prev && prev[id]) || pos.a; pos[id] = { ...at, on: false }; });
    return pos;
  }
  const PORT_Y = { t:70, f:102 };   // IF row / Else row centres inside the 136px IF / Else card (CSS .rs-step[data-k=cond])
  // every node edge = M · L · C (the same commands, so CSS can morph any edge into any other). An IF / Else edge runs
  // straight off its row past its Is True / Is False pill, THEN bends — like the real card's connectors.
  const nodeEdge = (a, b, port) => { const x1 = a.x + a.w, y1 = a.y + (port ? PORT_Y[port] : a.h / 2), x2 = b.x, y2 = b.y + b.h / 2;
    const xs = port ? Math.min(x1 + 78, x2 - 12) : x1, m = (x2 - xs) / 2;
    return `M ${x1} ${y1} L ${xs} ${y1} C ${xs + m} ${y1} ${x2 - m} ${y2} ${x2} ${y2}`; };
  const linEdge = (a, b) => { const x1 = a.x - 18, y1 = a.y + 17, x2 = b.x - 18, y2 = b.y + 17, r = x2 > x1 ? 12 : 0;
    return `M ${x1} ${y1} L ${x1} ${y2 - r} Q ${x1} ${y2} ${x1 + r} ${y2} L ${x2} ${y2}`; };

  /* ---------- DOM */
  function cardHTML(view){
    return view === 'n'
      ? `<span class="sk rs-tag"></span><span class="rs-top"><span class="sk deep rs-ic"></span><span class="sk rs-t1"></span></span>`
        + `<span class="rs-row r1"><span class="sk soft rs-chip"></span><span class="sk soft rs-bar"></span></span>`
        + `<span class="rs-row r2"><span class="sk soft rs-chip"></span><span class="sk soft rs-bar"></span></span><span class="sk soft rs-desc"></span><span class="sk soft rs-lbox"></span>`
      : `<span class="rs-mk"></span><span class="rs-line"><span class="sk deep rs-pill"></span><span class="sk rs-w1"></span><span class="sk soft rs-w2"></span><span class="sk rs-w3"></span></span>`
        + `<span class="rs-card"><span class="sk soft rs-cic"></span><span class="sk rs-cl"></span><span class="sk soft rs-cb"></span></span>`;
  }
  function build(host, view){
    let box = host.querySelector(':scope > .rs');
    if (!box) { box = document.createElement('div'); box.className = 'rs rs-' + view; box.setAttribute('aria-hidden', 'true');
      box.innerHTML = `<svg class="rs-lines"></svg><span class="rs-status"><i></i>Loading your workflow</span>`; host.appendChild(box); }
    const svg = box.querySelector('.rs-lines');
    svg.innerHTML = ''; box.querySelectorAll('.rs-step').forEach(e => e.remove());
    const steps = {}, edges = {};
    IDS.forEach(id => { const el = document.createElement('div'); el.className = 'rs-step'; el.innerHTML = cardHTML(view); box.insertBefore(el, svg.nextSibling); steps[id] = el; });
    // every edge any frame of this version uses, made up front so it can morph (CSS transitions the path's `d`)
    SETS[ver].forEach(fr => fr.forEach(s => s.p.forEach(p => { const k = p + '>' + s.id; if (edges[k]) return;
      const path = document.createElementNS(SVG, 'path'); path.setAttribute('class', 'rs-edge'); svg.appendChild(path);
      // the "Is True" / "Is False" pill an IF / Else connector carries (shown only while its parent is an IF / Else)
      const tag = document.createElement('span'); tag.className = 'rs-etag'; box.appendChild(tag);
      edges[k] = path; path._tag = tag; })));
    return { box, svg, steps, edges, view, last: null };
  }
  function paint(b, frame){
    let pos, height;
    if (b.view === 'n') { pos = nodeLayout(frame); height = NODE.y0 * 2 + 2 * NODE.rowH + NK.cond.h; }
    else { const L = linearLayout(frame); pos = L.pos; height = Math.max(L.height, 300); }
    pos = fill(pos, frame, b.last); b.last = pos;
    const W = b.view === 'n' ? Math.max(...Object.values(pos).filter(p => p.on).map(p => p.x + p.w)) : 560;
    b.box.style.width = W + 'px'; b.box.style.height = height + 'px';
    b.svg.setAttribute('width', W); b.svg.setAttribute('height', height);
    IDS.forEach(id => { const p = pos[id], el = b.steps[id];
      el.dataset.k = p.k; el.classList.toggle('off', !p.on);
      el.style.left = p.x + 'px'; el.style.top = p.y + 'px'; el.style.width = p.w + 'px'; el.style.height = p.h + 'px'; });
    const live = new Set(); frame.forEach(s => s.p.forEach(par => live.add(par + '>' + s.id)));
    // an IF / Else's children: the upper one hangs off IF (Is True), the lower one off Else (Is False)
    const portOf = {}; frame.filter(s => s.k === 'cond').forEach(c => { const kids = frame.filter(s => s.p.includes(c.id)).sort((x, y) => pos[x.id].y - pos[y.id].y);
      kids.forEach((s, i) => { portOf[c.id + '>' + s.id] = i === 0 ? 't' : 'f'; }); });
    Object.entries(b.edges).forEach(([k, path]) => { const [pa, ch] = k.split('>'), A = pos[pa], B = pos[ch], on = live.has(k);
      const port = b.view === 'n' && on ? portOf[k] : null;
      // a gone edge shrinks into its parent's exit, so it can grow back out of it
      const d = b.view === 'n' ? nodeEdge(A, on ? B : { ...A, x: A.x + A.w, w: 0 }, port) : linEdge(A, on ? B : { ...A, y: A.y });
      path.setAttribute('d', d); path.style.d = `path("${d}")`; path.classList.toggle('off', !on);
      const tag = path._tag; if (tag) { tag.className = 'rs-etag' + (port ? ' on ' + port : '');
        tag.style.left = (A.x + A.w + 14) + 'px'; tag.style.top = (A.y + (port ? PORT_Y[port] : A.h / 2) - 10) + 'px'; } });
  }
  function tick(){
    const frames = SETS[ver]; if (!frames) return;
    const fr = frames[idx % frames.length]; built.forEach(b => paint(b, fr));
    if (reduce) return;
    idx++; later(tick, STEP + (idx % frames.length === 0 ? 250 : 0));   // a short breath before the loop restarts
  }
  function start(v){
    stop(); ver = v; idx = 0; root.classList.add('skel-re');
    ['8','9','10'].forEach(k => root.classList.toggle('re' + k, k === v));
    const n = document.getElementById('nodeSkel'), l = document.querySelector('.lskel');
    built = [n && build(n, 'n')].filter(Boolean);   // Linear keeps step by step (user 2026-11-21)
    // first frame without motion, then let the transitions run
    built.forEach(b => b.box.classList.add('rs-still')); tick();
    requestAnimationFrame(() => requestAnimationFrame(() => built.forEach(b => b.box.classList.remove('rs-still'))));
  }
  function stop(){ clear(); ver = null; root.classList.remove('skel-re', 're8', 're9', 're10'); built.forEach(b => b.box.remove()); built = []; }
  window.SkelRe = { set(v){ if (['8','9','10'].includes(String(v))) start(String(v)); else stop(); } };
})();
