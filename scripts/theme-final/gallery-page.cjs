// Builds the Theme Final gallery page from the screenshots made by gallery.mjs.  node gallery-page.cjs <galleryDir>
const fs = require('fs'); const path = require('path'); const DIR = process.argv[2];
const items = JSON.parse(fs.readFileSync(path.join(DIR, 'items.json'), 'utf8')); const scan = { ...JSON.parse(fs.readFileSync(path.join(DIR, 'scan-light.json'), 'utf8')), ...JSON.parse(fs.readFileSync(path.join(DIR, 'scan-dark.json'), 'utf8')) };
const css = fs.readFileSync(path.join(__dirname, '../../src/styles/theme-final.css'), 'utf8');
const TW = Object.fromEntries([...css.matchAll(/--tw-([a-z]+-\d+):\s*(#[0-9a-f]+)/g)].map(m => [m[1], m[2]]));
// the full palette for the pill lab (families the product uses)
const tw = fs.readFileSync(path.join(__dirname, 'tw-theme.css'), 'utf8'); const lab2 = (L, C, H) => { const a = C * Math.cos(H), b = C * Math.sin(H); const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3; const g = v => Math.round(Math.min(1, Math.max(0, v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055)) * 255); return '#' + [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s].map(v => g(v).toString(16).padStart(2, '0')).join(''); };
const PAL = {}; for (const m of tw.matchAll(/--color-([a-z]+)-(\d+):\s*oklch\(([\d.]+)%\s+([\d.]+)\s+([\d.]+|none)\)/g)) PAL[m[1] + '-' + m[2]] = lab2(+m[3] / 100, +m[4], (m[5] === 'none' ? 0 : +m[5]) * Math.PI / 180);
const NAMES = { request: 'Requests', problem: 'Problems', change: 'Changes', release: 'Releases', cmdb: 'CMDB', bom: 'BOM Inventory' };
const nice = (kind, pg, title) => { const t = (title || '').split(' · ')[0]; if (t && !/Motadata ServiceOps$/.test(t) && t !== 'Admin') return t; return NAMES[pg] || pg.replace(/^admin\/?/, '').replace(/[-_/]/g, ' ').replace(/\b\w/g, c => c.toUpperCase()) || 'Admin overview'; };
const list = items.map(([kind, pg, title]) => { const f = kind + '--' + pg.replace(/\//g, '_'); const s = t => scan[t + ':' + kind + ':' + pg] || { n: 0, bad: 0 }; return { kind, pg, name: nice(kind, pg, title), f, l: [s('light').n, s('light').bad], d: [s('dark').n, s('dark').bad] }; });
const html = `<!DOCTYPE html><html lang="en" data-theme="light"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Theme Final Screens</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Nunito+Sans:opsz,wght@6..12,400;6..12,600;6..12,700;6..12,800&display=swap" rel="stylesheet">
<style>
/* Layout idea: a screen browser. Left list of screens by kind, main area one real screenshot with a Light / Dark switch; a second view is the live pill lab. Light chrome only. */
:root{color-scheme:light;--bg:#f6f9fc;--panel:#fff;--ink:#2e3438;--soft:#5c6870;--line:#e3e8ee;--fill:#f3f6f9;--accent:#0b6fb8;--font:'Nunito Sans',ui-sans-serif,system-ui,sans-serif;--mono:ui-monospace,Consolas,monospace}
*{box-sizing:border-box}html,body{height:100%}body{margin:0;background:var(--bg);color:var(--ink);font:400 14px/1.5 var(--font)}
.app{display:grid;grid-template-columns:250px minmax(0,1fr);height:100%}
aside{border-right:1px solid var(--line);overflow-y:auto;padding:14px 10px 40px;display:flex;flex-direction:column;gap:12px}
.brand{font-weight:800;font-size:15px;padding:0 6px}.brand small{display:block;font-weight:600;font-size:11.5px;color:var(--soft)}
aside h6{margin:6px 0 2px;padding:0 6px;font:800 10.5px var(--font);letter-spacing:.14em;text-transform:uppercase;color:#73828c}
aside button{display:flex;width:100%;align-items:center;gap:8px;padding:5px 8px;border:0;background:none;border-radius:5px;font:inherit;font-size:13px;color:var(--ink);cursor:pointer;text-align:left}
aside button:hover{background:#eef1f4}aside button[aria-current=true]{background:var(--ink);color:#fff;font-weight:700}
aside button i{margin-left:auto;font-style:normal;font-size:10.5px;font-weight:700;color:#b45309}aside button[aria-current=true] i{color:#fcd34d}
main{overflow-y:auto;display:flex;flex-direction:column}
.bar{position:sticky;top:0;z-index:2;background:var(--panel);border-bottom:1px solid var(--line);display:flex;flex-wrap:wrap;align-items:center;gap:12px;padding:8px 20px;min-height:48px}
.bar h1{font:800 16px var(--font);margin:0}.bar .meta{color:var(--soft);font-size:12.5px}
.seg{display:inline-flex;background:#eef2f6;border-radius:8px;padding:3px;gap:2px}.seg button{border:0;background:none;font:600 12.5px var(--font);color:var(--soft);padding:5px 12px;border-radius:6px;cursor:pointer}.seg button[aria-pressed=true]{background:#fff;color:var(--ink);box-shadow:0 1px 2px rgba(0,0,0,.12)}
button:focus-visible{outline:2px solid var(--accent);outline-offset:1px}
.stage{padding:16px 20px 60px;display:flex;flex-direction:column;gap:12px}
.shot{border:1px solid var(--line);border-radius:10px;overflow:hidden;background:#fff;box-shadow:0 6px 24px rgba(15,23,43,.08)}.shot img{display:block;width:100%;height:auto}
.two{display:grid;grid-template-columns:1fr 1fr;gap:12px}@media(max-width:1100px){.two{grid-template-columns:1fr}}
.lab{display:grid;grid-template-columns:repeat(auto-fit,minmax(420px,1fr));gap:14px}.surf{border-radius:10px;padding:16px 18px;border:1px solid var(--line);display:flex;flex-direction:column;gap:12px}
.surf h3{margin:0;font:700 13px var(--font)}.row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.pill{display:inline-flex;align-items:center;gap:6px;height:22px;padding:0 8px;border-radius:4px;font:600 12px var(--font);white-space:nowrap}
.note{color:var(--soft);font-size:13px;max-width:80ch}table{border-collapse:collapse;font-size:13px;background:#fff;border:1px solid var(--line);border-radius:8px;overflow:hidden}th,td{padding:7px 12px;border-bottom:1px solid var(--line);text-align:left}th{font:800 10.5px var(--font);letter-spacing:.1em;text-transform:uppercase;color:#73828c;background:var(--fill)}
@media(max-width:760px){.app{grid-template-columns:1fr;height:auto}aside{max-height:240px;border-right:0;border-bottom:1px solid var(--line)}main{overflow:visible}}
</style></head><body><div class="app">
<aside><div class="brand">Theme Final screens<small>shadcn palette · slate in Light, zinc in Dark</small></div><nav id="nav"></nav></aside>
<main><div class="bar" id="bar"></div><div class="stage" id="stage"></div></main></div>
<script>
const LIST=${JSON.stringify(list)};const PAL=${JSON.stringify(PAL)};
const KINDS=[['lab','Colour lab',[{f:'lab',name:'Accent pills and text'}]],['listing','Listing pages'],['detail','Detail pages'],['admin','Admin']];
let cur='lab',mode='dark',view='one',tone='soft';
const esc=s=>String(s).replace(/[&<>]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[m]));
function nav(){document.getElementById('nav').innerHTML=KINDS.map(([k,label,fixed])=>{const it=fixed||LIST.filter(x=>x.kind===k);return '<h6>'+label+' · '+it.length+'</h6>'+it.map(x=>{const bad=x.l?x.l[1]+x.d[1]:0;return '<button type="button" data-f="'+x.f+'" aria-current="'+(x.f===cur)+'">'+esc(x.name)+(bad?'<i title="text runs below AA, Light + Dark">'+bad+'</i>':'')+'</button>'}).join('')}).join('')}
const lin=c=>{c/=255;return c<=.04045?c/12.92:((c+.055)/1.055)**2.4};const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));const lum=h=>{const[r,g,b]=rgb(h).map(lin);return .2126*r+.7152*g+.0722*b};
const mix=(f,b,a)=>'#'+rgb(f).map((v,i)=>Math.round(v*a+rgb(b)[i]*(1-a)).toString(16).padStart(2,'0')).join('');const cr=(a,b)=>{const x=lum(a),y=lum(b);return((Math.max(x,y)+.05)/(Math.min(x,y)+.05)).toFixed(1)};
const FAM=[['red','Danger'],['orange','Warning'],['yellow','Medium'],['emerald','Success'],['blue','Info'],['violet','Violet'],['zincslate','Neutral']];
function pillOf(f,dark,surface){const n=f==='zincslate';const fam=n?(dark?'zinc':'slate'):f;let bg,tx;
  if(dark){if(n){bg=PAL['zinc-800'];tx=PAL['zinc-300']}else if(tone==='soft'){bg=mix(PAL[fam+'-950'],surface,.5);tx=(cr(PAL[fam+'-500'],PAL['zinc-950'])>=5.5?PAL[fam+'-500']:PAL[fam+'-400'])}else if(tone==='balanced'){bg=PAL[fam+'-950'];tx=PAL[fam+'-400']}else{bg=mix(PAL[fam+'-900'],surface,.5);tx=PAL[fam+'-300']}}
  else{if(n){bg=PAL['slate-100'];tx=PAL['slate-700']}else if(tone==='soft'){bg=PAL[fam+'-50'];tx=PAL[fam+'-700']}else if(tone==='balanced'){bg=PAL[fam+'-100'];tx=PAL[fam+'-800']}else{bg=PAL[fam+'-100'];tx=(cr(PAL[fam+'-600'],PAL[fam+'-100'])>=4.5?PAL[fam+'-600']:PAL[fam+'-700'])}}
  return{bg,tx,c:cr(tx,bg)}}
function lab(){const S=[['Light · page',false,'#ffffff','#0f172a'],['Light · card header',false,PAL['slate-50'],'#0f172a'],['Dark · page',true,PAL['zinc-950'],PAL['zinc-200']],['Dark · card',true,PAL['zinc-900'],PAL['zinc-200']],['Dark · popup',true,PAL['zinc-800'],PAL['zinc-200']]];
  const LAD=[['Heading','slate-900','zinc-200',700,16],['Value / body','slate-800','zinc-300',500,14],['Secondary','slate-600','zinc-400',400,13],['Label','slate-500','zinc-400',600,11]];
  return '<p class="note">Live, drawn from the palette values. <b>Soft</b> is the default in the product: in Dark the tile is the 950 shade at half strength and the text is the 500 shade (400 where 500 would fall under 5.5 : 1 on the page); in Light the tile is the 50 shade and the text the 700 shade. The small number on each pill is its text-to-tile contrast.</p>'
  +'<div class="lab">'+S.map(([name,dark,bg,ink])=>'<div class="surf" style="background:'+bg+';border-color:'+(dark?PAL['zinc-800']:'#e3e8ee')+'"><h3 style="color:'+ink+'">'+name+'</h3><div class="row">'+FAM.map(([f,l])=>{const p=pillOf(f,dark,bg);return '<span class="pill" style="background:'+p.bg+';color:'+p.tx+'">'+l+' <span style="opacity:.7;font-weight:400">'+p.c+'</span></span>'}).join('')+'</div><div class="row">'+FAM.slice(0,5).map(([f,l])=>{const p=pillOf(f,dark,bg);return '<span style="font:600 12px var(--font);color:'+p.tx+'">'+l+' word '+cr(p.tx,bg)+'</span>'}).join('')+'</div><div style="display:flex;flex-direction:column;gap:2px">'+LAD.map(x=>{const c=PAL[dark?x[2]:x[1]];return '<span style="color:'+c+';font:'+x[3]+' '+x[4]+'px var(--font)">'+x[0]+' · '+(dark?x[2]:x[1])+' · '+cr(c,bg)+' : 1</span>'}).join('')+'</div></div>').join('')+'</div>'}
const asked={};function load(pk){if(asked[pk])return;asked[pk]=1;const e=document.createElement('script');e.src='shots-'+pk+'.js';e.onload=draw;document.head.appendChild(e)}
function draw(){nav();const it=LIST.find(x=>x.f===cur);const bar=document.getElementById('bar'),st=document.getElementById('stage');
  if(cur==='lab'){bar.innerHTML='<h1>Accent pills and text</h1><span class="seg" role="group" aria-label="Accent tone">'+['soft','balanced','vivid'].map(t=>'<button type="button" data-tone="'+t+'" aria-pressed="'+(t===tone)+'">'+t[0].toUpperCase()+t.slice(1)+'</button>').join('')+'</span><span class="meta">The same three tones are in the product: Tweaks panel, Accent tone.</span>';st.innerHTML=lab();return}
  const s=mode==='dark'?it.d:it.l;
  bar.innerHTML='<h1>'+esc(it.name)+'</h1><span class="seg" role="group" aria-label="Mode">'+[['light','Light'],['dark','Dark']].map(m=>'<button type="button" data-mode="'+m[0]+'" aria-pressed="'+(view==='one'&&m[0]===mode)+'">'+m[1]+'</button>').join('')+'<button type="button" data-view="two" aria-pressed="'+(view==='two')+'">Side by side</button></span><span class="meta">'+(view==='one'?s[1]+' of '+s[0]+' text runs below AA in this view':'Light '+it.l[1]+' of '+it.l[0]+' · Dark '+it.d[1]+' of '+it.d[0]+' below AA')+' · #/'+esc(it.pg)+'</span>';
  const img=m=>{const pk=it.kind+'-'+m;const d=(window.SHOTS||{})[it.f+'--'+m];if(!d)load(pk);return d?'<div class="shot"><img alt="'+esc(it.name)+', '+m+'" src="data:image/jpeg;base64,'+d+'"></div>':'<div class="shot" style="padding:60px;text-align:center;color:#5c6870">Loading '+it.kind+' screens…</div>'};
  st.innerHTML=view==='two'?'<div class="two">'+img('light')+img('dark')+'</div>':img(mode)}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.f){cur=b.dataset.f}else if(b.dataset.mode){mode=b.dataset.mode;view='one'}else if(b.dataset.view){view='two'}else if(b.dataset.tone){tone=b.dataset.tone}else return;draw();if(b.dataset.f)document.querySelector('main').scrollTop=0});
document.addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;const flat=[{f:'lab'},...LIST];const i=flat.findIndex(x=>x.f===cur);if(e.key==='ArrowDown'&&i<flat.length-1){cur=flat[i+1].f;draw();e.preventDefault()}if(e.key==='ArrowUp'&&i>0){cur=flat[i-1].f;draw();e.preventDefault()}});
draw();
</script></body></html>`;
fs.writeFileSync(path.join(DIR, 'index.html'), html); console.log('screens', list.length, 'page', Math.round(html.length / 1024) + 'KB');

for (const kind of ['listing','detail','admin']) for (const m of ['light','dark']) { const o = {}; for (const x of list.filter(x => x.kind === kind)) { const p = path.join(DIR, x.f + '--' + m + '.jpg'); if (fs.existsSync(p)) o[x.f + '--' + m] = fs.readFileSync(p).toString('base64'); else console.log('missing', p); } const out = 'window.SHOTS=Object.assign(window.SHOTS||{},' + JSON.stringify(o) + ');'; fs.writeFileSync(path.join(DIR, 'shots-' + kind + '-' + m + '.js'), out); console.log(kind, m, Object.keys(o).length, (out.length / 1048576).toFixed(1) + 'MB'); }
