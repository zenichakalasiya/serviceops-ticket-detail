// Makes the Linear builder's Action picker match dev (Zeni, 22 Dec 2026).
import fs from 'fs';
const F = process.argv[2];
let s = fs.readFileSync(F, 'utf8');
const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error('anchor x' + n + ': ' + a.slice(0, 70)); s = s.replace(a, b); };

const rec = JSON.parse(fs.readFileSync(new URL('./records2.json', import.meta.url)));
const DESC = {
  'Request': 'Create, update, or fetch service requests and incidents.',
  'Problem': 'Create or update problem records linked to incidents.',
  'Change': 'Create or manage change requests and their approvals.',
  'Release': 'Create or update release records for deployments.',
  'Task': 'Create, update, or fetch task records.',
  'User': 'Update or fetch user records.',
  'Hardware Asset': 'Create, update, or fetch hardware asset records.',
  'Software Asset': 'Create, update, or fetch software asset records.',
  'Non-IT Asset': 'Create, update, or fetch non-IT asset records.',
  'CMDB': 'Create, update, or fetch configuration items in the CMDB.',
  'Asset Movement': 'Update or fetch asset movement records.',
};
const ICON = { 'Request':'ticket','Problem':'flag','Change':'repeat','Release':'up','Task':'task','User':'user','Hardware Asset':'box','Software Asset':'grid','Non-IT Asset':'tag','CMDB':'kanban','Asset Movement':'link' };
const data = Object.keys(DESC).map(m => ({ id: m.toLowerCase().replace(/[^a-z]+/g, '_'), label: m, sub: DESC[m], icon: ICON[m], items: rec[m] }));

// 1. data + label → step mapping, right after ACTION_GROUPS
rep(`// Channels for the on-canvas "Send a notification…" picker`, `// ServiceOps (Zeni, 22 Dec 2026): the Action picker's "Records" group, copied from dev — one row per module,
// each opening that module's own actions in dev's words. Every item maps onto a step this builder already has.
const RECORDS_MENU = ${JSON.stringify(data)};
const recordLeaf = (label) => {
  const L = label, k = L.toLowerCase(), lf = (a, extra) => ({ a, label: L, kw: k, ...(extra||{}) });
  if (/^get /.test(k)) { const noun = L.slice(4).replace(/s$/, ''); return { _get: noun, a: 'get', label: L, kw: k }; }
  if (/^create /.test(k)) return lf('create', { _arg: L.slice(7) });
  if (/^update /.test(k)) return lf('update');
  if (/^archive /.test(k)) return lf('archive');
  if (/related requests/.test(k)) return lf('close_related_requests');
  if (/related problems/.test(k)) return lf('close_related_problems');
  if (/^add tasks?/.test(k)) return lf('add_task');
  if (/^add relation/.test(k)) return lf('add_relation');
  if (/^add barcode/.test(k)) return lf('add_barcode');
  if (/priority matrix/.test(k)) return lf('priority_matrix');
  if (/auto assignment/.test(k)) return lf('set_auto_assignment');
  if (/smart suggestion/.test(k)) return lf('smart_suggestion');
  if (/app integration/.test(k)) return lf('execute_integration');
  if (/sync rule/.test(k)) return lf('sync_rule');
  if (/warranty sync/.test(k)) return lf('warranty_sync');
  if (/signature/.test(k)) return lf('request_signature');
  if (/^unblock/.test(k)) return lf('unblock_user');
  if (/^block/.test(k)) return lf('block_user');
  if (/to requester$/.test(k) && /^convert/.test(k)) return lf('convert_requester');
  if (/^convert to technician/.test(k)) return lf('convert_technician');
  if (/^send an email/.test(k)) return lf('send_email');
  if (/^send an sms/.test(k)) return lf('send_sms');
  return lf('update');
};

// Channels for the on-canvas "Send a notification…" picker`);

// 2. main menu: hide Set automatically, Close record and User management (dev has none of them at the
//    top level; they stay findable by search), drop the "Unavailable here" group, add Records.
rep(`      const rows = ACTION_GROUPS.map(row);
      const enabled = rows.filter(r=>!r.disabled), disabled = rows.filter(r=>r.disabled);`,
`      const DEV_HIDDEN = { auto_set:1, close:1, user:1 };   // ServiceOps: not in dev's Action picker
      const rows = ACTION_GROUPS.filter(g=>!DEV_HIDDEN[g.id]).map(row);
      const enabled = rows.filter(r=>!r.disabled), disabled = [];`);
rep(`      if (disabled.length){ out.push({header:"Unavailable here"}); disabled.forEach(r=>out.push(r)); }
      return out;`,
`      if (disabled.length){ out.push({header:"Unavailable here"}); disabled.forEach(r=>out.push(r)); }
      out.push({header:"Records"});
      RECORDS_MENU.forEach(m=>out.push({ id:"rec:"+m.id, label:m.label, sub:m.sub, icon:I[m.icon], tone:"util", cat:true, _rec:m, rightIcon:ACT_CHEV, help:{ ...NODE_HELP.action, title:m.label, body:m.sub } }));
      return out;`);
rep(`    onPick:(i, idx)=>{ if (i.cat) { setPop(actionGroupConfig(`,
`    onPick:(i, idx)=>{ if (i._rec) { setPop(recordsGroupConfig(path, anchor, i._rec, ()=>setPop({ ...actionMenuConfig(path, anchor, back, anchorKey, opts), initActive: idx }), opts)); return true; } if (i.cat) { setPop(actionGroupConfig(`);

// 3. the module's own list
rep(`  const actionGroupConfig = (path, anchor, g, back, anchorKey, opts={}) => ({`,
`  // ServiceOps: one Records module's actions, in dev's words and order.
  const recordsGroupConfig = (path, anchor, m, back, opts={}) => ({
    anchor, back, wide:true, title:m.label, help:{ ...NODE_HELP.action, title:m.label, body:m.sub },
    items: m.items.map((label, k)=>({ id:"r:"+m.id+":"+k, label, keywords:label.toLowerCase(), _leaf:recordLeaf(label) })),
    onPick:(i)=>{ const lf=i._leaf;
      if (lf._get) {
        if (opts.onGet) { opts.onGet(lf._get); return; }
        update(path, { kind:"get", action:undefined, arg:null, module:lf._get, qty:null, sort:null, sortBy:null, clauses:[{ field:null, op:"is", value:null }] });
        requestAnimationFrame(()=>pickGetQty(path, nodeAt(flow, path), null));
        return;
      }
      (opts.onLeaf || ((x)=>pickLeaf(path, x)))(lf); },
  });
  const actionGroupConfig = (path, anchor, g, back, anchorKey, opts={}) => ({`);

// 4. ADD mode: a Get item adds a Get records step where the action would have gone
rep(`{ onLeaf:(leaf)=>{ commitDrop(); addActionLeaf(targetPath, leaf, index); }, selected:null }`,
    `{ onLeaf:(leaf)=>{ commitDrop(); addActionLeaf(targetPath, leaf, index); }, onGet:()=>{ commitDrop(); addGetAndPick(targetPath, el, index); }, selected:null }`);
rep(`{ onLeaf:(leaf)=>addActionLeaf(parentPath, leaf, index), selected:null }`,
    `{ onLeaf:(leaf)=>addActionLeaf(parentPath, leaf, index), onGet:()=>addGetAndPick(parentPath, anchor, index), selected:null }`);

fs.writeFileSync(F, s);
console.log('patched', data.length, 'modules,', data.reduce((n, m) => n + m.items.length, 0), 'items');
