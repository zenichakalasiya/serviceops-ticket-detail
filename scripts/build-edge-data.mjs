/* Edge Servers — reads PMG's edge-servers.html in a browser and writes its data to src/app/components/edge/edgeData.json,
 * so our screens carry exactly the numbers of that page. Run: node scripts/build-edge-data.mjs <edge-servers.html> <playwright-core/index.mjs> */
import { pathToFileURL } from 'node:url';
import { writeFileSync } from 'node:fs';
const [html, pw] = process.argv.slice(2);
const { chromium } = await import(pathToFileURL(pw).href);
const b = await chromium.launch({ channel: 'chrome', headless: true });
const p = await b.newPage();
await p.goto(pathToFileURL(html).href);
await p.waitForTimeout(500);
const data = await p.evaluate(() => {
  const load = Object.fromEntries(NODES.filter((n) => n.caps.fileserver).map((n) => [n.id, fsLoad(n.id).count]));
  const job = (j, jobs) => ({
    id: j.jid, patch: j.patch, name: j.name, deps: j.deps, state: j.state, result: j.result, pausedBy: j.pausedBy, attempt: j.attempt, pct: +(+j.pct || 0).toFixed(1),
    mb: j.mb, rate: j.rate, src: j.src, at: j.at, started: j.t0 ? fsjStamp(j.t0) : null, dur: j.dur, day: j.atMs ? fsjNow() - j.atMs < 864e5 : undefined,
  });
  return {
    latest: LATEST_BUILD, urls: patchUrls(), seats: DISCOVERY_SEATS, offices: REMOTE_OFFICES, deployments: Object.fromEntries(Object.entries(FS_DEPLOYMENTS).map(([k, v]) => [k, v.name])),
    nodes: NODES.map((n) => {
      const f = n.caps.fileserver, pl = n.caps.poller, ic = n.caps.connector;
      const base = (c, k) => ({ cid: c.cid, active: c.active, version: c.version, upg: c.upg, lastSync: c.lastSync, state: capState(n, k).state, detail: capState(n, k).detail });
      const out = { id: n.id, aid: n.aid, master: !!n.master, name: n.name, ip: n.ip, os: n.os, version: n.version, credential: n.credential, arch: n.arch, url: esUrl(n), caps: {} };
      if (f) {
        const x = fsCtx(n), J = fsJobs(n), N = fsNet(n, x, J);
        out.caps.fileserver = { ...base(f, 'fileserver'), main: !!f.local, office: f.local ? 'Local Office' : f.office ? f.office.name : null, reach: x.reachable, internet: x.internet, store: fsStorePath(n), used: x.used, cap: x.cap, files: load[n.id], speed: N.avg,
          jobs: J.active.map((j) => job(j)), done: J.done.map((j) => job(j)) };
      }
      if (pl) out.caps.poller = { ...base(pl, 'poller'), role: pl.role, nmap: pl.nmap, current: pl.process.current, recent: pl.process.recent };
      if (ic) out.caps.connector = { ...base(ic, 'connector'), role: ic.role, syncing: !!ic.syncing, rows: icTaskRows(ic).map((r) => ({ name: r.name, result: r.result })) };
      out.audit = (n.audit || []).map((r) => ({ time: r[0], user: r[1], event: auditEventName(r[2], r[4]), cid: String(r[3]).split(' · ').pop(), text: r[4], result: r[5] }));
      return out;
    }),
  };
});
await b.close();
writeFileSync('src/app/components/edge/edgeData.json', JSON.stringify(data));
console.log(data.nodes.length, 'servers', JSON.stringify(data).length, 'bytes');
