// Builds one HTML page: every old colour (Black Final) beside the shadcn colour that replaced it in Theme Final.
const fs = require('fs'); const path = require('path');
const report = require('./report.json'); const css = fs.readFileSync(path.join(__dirname, '../../src/styles/theme-final.css'), 'utf8');
const OUT = process.argv[2];
const blocks = css.split(/\n(?=html\[data-skin)/);
const grab = (txt, re) => Object.fromEntries([...txt.matchAll(re)].map(m => [m[1], m[2].trim()]));
const BL = blocks.find(b => b.includes('tier 1: primitives')), BD = blocks.find(b => b.includes('tier 2: semantic, Dark'));
const TW = grab(BL, /--tw-([a-z]+-\d+):\s*(#[0-9a-f]+)/g);
const SEML = grab(BL, /--sem-([a-z-]+):\s*([^;]+);/g), SEMD = grab(BD, /--sem-([a-z-]+):\s*([^;]+);/g);
const hex8 = {}; for (const [k, v] of Object.entries(TW)) hex8[v] = k;
function resolve(v, dark) { // -> {name, hex}
  let m = v.match(/^var\(--sem-([a-z-]+)\)$/); let sem = null; if (m) { sem = m[1]; v = (dark ? SEMD : SEML)[sem] || SEML[sem]; }
  m = v.match(/^var\(--tw-([a-z]+-\d+)\)$/); if (m) return { name: m[1], hex: TW[m[1]], sem };
  m = v.match(/^#([0-9a-f]{6})([0-9a-f]{2})?$/i); if (m) { const base = '#' + m[1].toLowerCase(); const a = m[2] ? Math.round(parseInt(m[2], 16) / 2.55) : null; const n = base === '#ffffff' ? 'white' : base === '#000000' ? 'black' : hex8[base] || base; return { name: n + (a != null ? ' · ' + a + '%' : ''), hex: v, sem }; }
  return { name: v.replace(/var\(--tw-([a-z]+-\d+)\)/g, '$1').slice(0, 60), hex: null, sem };
}
const norm = v => { const m = v.match(/^#([0-9a-f]{3,8})$/i); if (!m) return v; let h = m[1].toLowerCase(); if (h.length <= 4) h = [...h].map(c => c + c).join(''); return '#' + h; };
const rows = report.map(([scope, name, oldV, newV]) => { const dark = /dark/.test(scope); const r = resolve(newV, dark); return { s: scope.replace('dash-', 'Dashboard · ').replace('light', 'Light').replace('dark', 'Dark'), n: name, o: norm(oldV), nn: r.name, nh: r.hex, sem: r.sem || '' }; });
const html = `<!DOCTYPE html>
<html lang="en" data-theme="light"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Theme Final Colour Map</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Nunito+Sans:opsz,wght@6..12,400;6..12,600;6..12,700;6..12,800&display=swap" rel="stylesheet">
<style>
/* Layout idea: a reference sheet. Summary and text ladder on top, then one filterable table of old colour -> new colour. Light only. */
:root{color-scheme:light;--bg:#f6f9fc;--panel:#fff;--ink:#2e3438;--soft:#5c6870;--line:#e3e8ee;--fill:#f3f6f9;--accent:#0b6fb8;--accent-bg:#e5f4ff;--font:'Nunito Sans',ui-sans-serif,system-ui,sans-serif;--mono:ui-monospace,Consolas,monospace}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:400 14.5px/1.55 var(--font)}
.page{max-width:1180px;margin:0 auto;padding:28px 20px 80px;display:flex;flex-direction:column;gap:28px}
h1{font:800 30px/1.15 var(--font);margin:0}h2{font:800 19px/1.25 var(--font);margin:0}p{margin:0;max-width:76ch}.soft{color:var(--soft)}.small{font-size:13px}
section{display:flex;flex-direction:column;gap:12px}
.wrap{overflow-x:auto;border:1px solid var(--line);border-radius:8px;background:var(--panel)}
table{border-collapse:collapse;width:100%;min-width:760px;font-size:13.5px}th,td{text-align:left;padding:8px 12px;border-bottom:1px solid var(--line);vertical-align:middle}
th{font:800 10.5px var(--font);letter-spacing:.1em;text-transform:uppercase;color:#73828c;background:var(--fill);position:sticky;top:0}
tr:last-child td{border-bottom:0}code{font:12px var(--mono)}
.sw{display:inline-flex;align-items:center;gap:8px;white-space:nowrap}.sw i{width:22px;height:22px;border-radius:5px;border:1px solid rgba(0,0,0,.14);flex:none;background-image:linear-gradient(45deg,#ddd 25%,transparent 25%,transparent 75%,#ddd 75%),linear-gradient(45deg,#ddd 25%,#fff 25%,#fff 75%,#ddd 75%);background-size:8px 8px;background-position:0 0,4px 4px;position:relative;overflow:hidden}.sw i b{position:absolute;inset:0}
.bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.bar button{font:600 13px var(--font);color:var(--soft);background:var(--panel);border:1px solid var(--line);padding:6px 12px;border-radius:8px;cursor:pointer}
.bar button[aria-pressed=true]{background:var(--ink);color:#fff;border-color:var(--ink)}
.bar input{height:34px;border:1px solid var(--line);border-radius:8px;padding:0 12px;font:inherit;font-size:13px;min-width:240px;background:var(--panel);color:var(--ink)}
.bar input:focus-visible,.bar button:focus-visible{outline:2px solid var(--accent);outline-offset:1px}
.tag{display:inline-block;font:700 11px var(--font);padding:2px 8px;border-radius:99px;background:var(--accent-bg);color:var(--accent);white-space:nowrap}
.kp{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px}.kp div{background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:12px 14px}.kp b{display:block;font:800 22px var(--font)}.kp span{font-size:12.5px;color:var(--soft)}
.sample{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:12px}.sample>div{border-radius:10px;padding:18px 20px;border:1px solid var(--line);display:flex;flex-direction:column;gap:6px}
</style></head><body><div class="page">
<header style="display:flex;flex-direction:column;gap:8px"><h1>Theme Final Colour Map</h1>
<p class="soft" style="font-size:16px">Every colour of the old palette (Black Final) beside the shadcn colour that replaced it in Theme Final. Light uses slate, Dark uses zinc, accents come from the same palette.</p>
<p class="soft small">Built from the theme generator's own record on 15 Dec 2026. "Role" is filled when the colour is set by a rule (a text, surface or border role) and not by nearest match.</p></header>
<section><div class="kp" id="kp"></div></section>
<section><h2>Text colours, heading to paragraph</h2>
<div class="sample" id="sample"></div>
<div class="wrap"><table style="min-width:620px"><thead><tr><th>Use</th><th>Light</th><th>Dark</th><th>Contrast on the page (Light · Dark)</th></tr></thead><tbody id="ladder"></tbody></table></div></section>
<section><h2>Old colour to new colour</h2>
<div class="bar"><span id="scopes" class="bar"></span><span id="views" class="bar"></span><input id="q" type="search" placeholder="Find a variable, hex or shade" aria-label="Find"></div>
<p class="soft small" id="count"></p>
<div class="wrap" style="max-height:70vh;overflow-y:auto"><table><thead id="th"></thead><tbody id="tb"></tbody></table></div></section>
</div>
<script>
const ROWS=${JSON.stringify(rows)};
const TW=${JSON.stringify(TW)};
const LADDER=[['Big numbers, strongest text','slate-900','zinc-50','17.8 · 19.1'],['Headings and values','slate-800','zinc-200','14.6 · 15.7'],['Paragraph and secondary text','slate-600','zinc-400','7.6 · 7.6'],['Labels, table headers, axis text, placeholders','slate-500','zinc-400','4.8 · 7.6'],['Links','blue-600','blue-400','5.2 · 7.5']];
const esc=s=>String(s).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
const sw=(hex,label)=>'<span class="sw"><i><b style="background:'+(hex||'transparent')+'"></b></i><span>'+label+'</span></span>';
document.getElementById('ladder').innerHTML=LADDER.map(r=>'<tr><td><b>'+r[0]+'</b></td><td>'+sw(TW[r[1]],r[1]+' <code>'+TW[r[1]]+'</code>')+'</td><td>'+sw(TW[r[2]],r[2]+' <code>'+TW[r[2]]+'</code>')+'</td><td class="soft">'+r[3]+' : 1</td></tr>').join('');
document.getElementById('sample').innerHTML=[['Light','#ffffff',1],['Dark',TW['zinc-950'],2]].map(([n,bg,i])=>'<div style="background:'+bg+'"><span style="font:700 11px var(--font);letter-spacing:.1em;text-transform:uppercase;color:'+TW[LADDER[3][i]]+'">'+n+' · label</span><span style="font:800 26px var(--font);color:'+TW[LADDER[0][i]]+'">248</span><span style="font:700 16px var(--font);color:'+TW[LADDER[1][i]]+'">Outlook keeps crashing when opening attachments</span><span style="color:'+TW[LADDER[2][i]]+'">The requester reports that Outlook closes each time an attachment is opened.</span><span style="color:'+TW[LADDER[4][i]]+';text-decoration:underline">View more</span></div>').join('');
const SCOPES=['All','Light','Dark','Dashboard · Light','Dashboard · Dark'];let scope='Light',view='colour',q='';
const distinct=new Set(ROWS.map(r=>r.o)).size, shades=new Set(ROWS.map(r=>r.nn.split(' · ')[0])).size;
document.getElementById('kp').innerHTML=[[ROWS.length,'variable values replaced (Light and Dark)'],[distinct,'different old colour values'],[shades,'shadcn shades used'],[Object.keys(TW).length,'palette colours defined as primitives']].map(k=>'<div><b>'+k[0]+'</b><span>'+k[1]+'</span></div>').join('');
function draw(){
  document.getElementById('scopes').innerHTML=SCOPES.map(s=>'<button type="button" data-s="'+s+'" aria-pressed="'+(s===scope)+'">'+s+'</button>').join('');
  document.getElementById('views').innerHTML=[['colour','By colour'],['variable','By variable']].map(v=>'<button type="button" data-v="'+v[0]+'" aria-pressed="'+(v[0]===view)+'">'+v[1]+'</button>').join('');
  let rows=ROWS.filter(r=>scope==='All'||r.s===scope);const qq=q.toLowerCase();
  if(qq)rows=rows.filter(r=>(r.n+' '+r.o+' '+r.nn+' '+(r.nh||'')+' '+r.sem).toLowerCase().includes(qq));
  if(view==='colour'){const g={};for(const r of rows){const k=r.s+'|'+r.o+'|'+r.nn;(g[k]=g[k]||{r,vars:[]}).vars.push(r.n)}
    const list=Object.values(g).sort((a,b)=>b.vars.length-a.vars.length);
    document.getElementById('th').innerHTML='<tr><th>Theme</th><th>Old colour</th><th>New colour</th><th>Used by</th><th>Variables</th></tr>';
    document.getElementById('tb').innerHTML=list.map(x=>'<tr><td>'+x.r.s+'</td><td>'+sw(x.r.o.startsWith('#')?x.r.o:null,'<code>'+esc(x.r.o.slice(0,44))+'</code>')+'</td><td>'+sw(x.r.nh,'<b>'+esc(x.r.nn)+'</b>'+(x.r.nh&&x.r.nh.length<=9?' <code>'+x.r.nh+'</code>':''))+'</td><td>'+x.vars.length+'</td><td class="soft small" title="'+esc(x.vars.join(', '))+'">'+esc(x.vars.slice(0,3).join(', '))+(x.vars.length>3?' +'+(x.vars.length-3):'')+'</td></tr>').join('');
    document.getElementById('count').textContent=list.length+' colour changes, covering '+rows.length+' variable values.';
  }else{
    document.getElementById('th').innerHTML='<tr><th>Theme</th><th>Variable</th><th>Old colour</th><th>New colour</th><th>Role</th></tr>';
    document.getElementById('tb').innerHTML=rows.slice(0,1500).map(r=>'<tr><td>'+r.s+'</td><td><code>'+esc(r.n)+'</code></td><td>'+sw(r.o.startsWith('#')?r.o:null,'<code>'+esc(r.o.slice(0,44))+'</code>')+'</td><td>'+sw(r.nh,'<b>'+esc(r.nn)+'</b>'+(r.nh&&r.nh.length<=9?' <code>'+r.nh+'</code>':''))+'</td><td>'+(r.sem?'<span class="tag">'+r.sem+'</span>':'')+'</td></tr>').join('');
    document.getElementById('count').textContent=rows.length+' variable values.';
  }}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.s){scope=b.dataset.s;draw()}if(b.dataset.v){view=b.dataset.v;draw()}});
document.getElementById('q').addEventListener('input',e=>{q=e.target.value;const pos=e.target.selectionStart;draw();});
draw();
</script></body></html>`;
fs.writeFileSync(OUT, html); console.log('rows', rows.length, 'size', Math.round(html.length / 1024) + 'KB', 'unresolved', rows.filter(r => !r.nh).length);
