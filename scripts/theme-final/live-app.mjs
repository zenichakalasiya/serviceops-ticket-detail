// Builds the REAL app with relative paths so it runs inside an artifact frame.  node live-app.mjs <outDir>
// Writes <outDir>/app/** (the app + a small bridge the gallery page talks to). The normal build is not touched.
import { build } from 'vite'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'); const OUT = path.resolve(process.argv[2]); process.chdir(ROOT);
await build({ root: ROOT, base: './', logLevel: 'warn', build: { outDir: path.join(OUT, 'app'), emptyOutDir: false, modulePreload: { polyfill: false }, rollupOptions: { output: { entryFileNames: 'assets/main.js', chunkFileNames: 'assets/[name].js', assetFileNames: 'assets/[name][extname]', manualChunks(id) { if (/vm(Data|Index)\.json/.test(id)) return 'vm-data'; if (/node_modules/.test(id)) return 'vendor'; if (id.includes('vite/') || id.startsWith('\0')) return 'vendor'; return 'product'; } } } } });
/* The bridge runs before the app. Each frame gets its OWN in-memory storage (so two frames can show Light and Dark side by side),
 * starts from window.name, and takes {tf:'set'} messages to switch mode / looks / screen without a reload. */
const bridge = `<script>(function(){var S={};try{S=JSON.parse(window.name||'{}')}catch(e){}
function mem(seed){var m=Object.assign({},seed);return{getItem:function(k){return Object.prototype.hasOwnProperty.call(m,k)?m[k]:null},setItem:function(k,v){m[k]=String(v)},removeItem:function(k){delete m[k]},clear:function(){m={}},key:function(i){return Object.keys(m)[i]||null},get length(){return Object.keys(m).length}}}
var L=mem({appPalette:'theme-final',appTheme:S.mode||'dark',themeFinalTweaks3:JSON.stringify(S.tweaks||{})}),T=mem({hasSeenTicketDetailsOnboarding:'true'});
try{Object.defineProperty(window,'localStorage',{configurable:true,get:function(){return L}});Object.defineProperty(window,'sessionStorage',{configurable:true,get:function(){return T}})}catch(e){}
var PG={request:'request',problem:'problem',change:'change',release:'release',asset:'hardware-assets',ci:'cmdb',purchase:'purchases',project:'projects',contract:'contracts'};function go(r,first){var m=/^create\\/(\\w+)$/.exec(r||'');var h=m?PG[m[1]]:r;if(first&&!location.hash)try{history.replaceState(null,'','#/'+h)}catch(e){location.hash='#/'+h}else if(location.hash!=='#/'+h)location.hash='#/'+h;if(m){var n=0,t=setInterval(function(){n++;if(document.querySelector('tbody tr')||n>40){clearInterval(t);setTimeout(function(){window.dispatchEvent(new CustomEvent('tf-open-create',{detail:m[1]}))},300)}},250)}}
if(S.route)go(S.route,true)
/* colours being tried in the gallery's Review tab; never part of the product */
function tryCss(c){var x=document.getElementById('tf-try');if(!x){x=document.createElement('style');x.id='tf-try';document.documentElement.appendChild(x)}x.textContent=c||''}
if(S.css)tryCss(S.css);
window.addEventListener('message',function(e){var d=e.data;if(!d||d.tf!=='set'||e.source!==parent)return;
if(d.mode){L.setItem('appTheme',d.mode);window.dispatchEvent(new Event('app-theme'))}
if(d.tweaks)window.dispatchEvent(new CustomEvent('tf-tweaks-set',{detail:d.tweaks}));
if(d.css!=null)tryCss(d.css);
/* review options may place things on the screen, e.g. the AI pill at an edge (events the app already listens to); fired after the looks land */
if(d.events&&d.events.length)setTimeout(function(){d.events.forEach(function(v){var r=v.rel;window.dispatchEvent(new CustomEvent(v.name,{detail:r?{x:r.x*innerWidth,y:r.y*innerHeight}:v.detail}))})},120);
if(d.route!=null)go(d.route)});
var say=function(){parent.postMessage({tf:'at',route:location.hash.replace(/^#\\/?/,'')},'*')};window.addEventListener('hashchange',say);
['pushState','replaceState'].forEach(function(k){var o=history[k];history[k]=function(){var r=o.apply(this,arguments);setTimeout(say,0);return r}});window.addEventListener('load',say)})();</script>`;
const f = path.join(OUT, 'app/index.html'); let h = fs.readFileSync(f, 'utf8'); fs.writeFileSync(f, h.replace(/<head>/, '<head>' + bridge + '<style>[class*="z-[10300]"]{display:none!important}</style>'));
/* In the gallery the app is itself framed: the workflow builder must read the app's colours, not the gallery page's. */
{ const w = path.join(OUT, 'app/workflow-v2/serviceops-host.js'); const t = fs.readFileSync(w, 'utf8'); const APP = '(function(w){while(w!==w.parent&&!/\\/app\\/index\\.html/.test(w.location.pathname))w=w.parent;return w})(window)'; fs.writeFileSync(w, t.replace(/window\.top/g, APP)); }
const all = []; (function walk(d) { for (const x of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, x.name); x.isDirectory() ? walk(p) : all.push(p); } })(path.join(OUT, 'app'));
const pub = all.filter(p => !/[\\/]app[\\/](tasks|samples|portal-layouts)[\\/]/.test(p) && !/\.nojekyll$/.test(p)); fs.writeFileSync(path.join(OUT, 'files.json'), JSON.stringify(pub.map(p => ({ as: path.relative(OUT, p).replace(/\\/g, '/'), path: p }))));
console.log('files', pub.length, (pub.reduce((n, p) => n + fs.statSync(p).size, 0) / 1048576).toFixed(1) + 'MB');
