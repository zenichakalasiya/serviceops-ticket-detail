/* BOM — Add / Edit Application (Admin › BOM Scope, and Edit on the application's own page).
 *
 * Two ways in: Endpoint = scan one folder on an endpoint; Ingest = upload the BOM files. Once saved, where the BOM comes
 * from is fixed: an edit can change what the application is called, not the endpoint, the path or the files. */
import { useMemo, useState } from 'react';
import { Check, CheckCircle2, Info, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { Tooltip, TooltipContent, TooltipTrigger } from '../ui/tooltip';
import { ErrorText, FieldLabel, RuleSelect } from '../FormRuleControls';
import { addApplication, BOM_TYPES, createService, endpointPool, isRootPath, itemNoun, manufacturers, osFamily, PATH_RULES, plural, updateApplication } from './bomStore';
import type { BomAgent, BomApp, BomSource, BomType, CiRef, IngestedFile } from './bomStore';
import { BomFileRows, TYPE_ICON, useBomFiles } from './BomFiles';
import { AddManufacturer, areaCls, EndpointPicker, inputCls, ServicePicker } from './BomPickers';
import type { CiDraft } from './BomPickers';
import { body, btnPrimary, btnSecondary, EndpointPill, idPill, linkBtn, muted, SideDrawer, sub } from './BomUi';

/** The application's name, and the CMDB Application Service it is (an existing one, or one to create on save). */
interface NameValue { name: string; existing: CiRef | null; draft: CiDraft | null }

const Section = ({ title, aside, children }: { title: string; aside?: string; children: React.ReactNode }) => (
  <section>
    <div className="mb-3 flex items-baseline gap-2"><h4 className={`text-[14px] font-semibold ${body}`}>{title}</h4>{aside && <span className={`text-[12px] ${muted}`}>{aside}</span>}</div>
    {children}
  </section>
);

export function BomApplicationForm({ mode, editing, onClose }: { mode: BomSource; editing?: BomApp; onClose: () => void }) {
  const source = editing?.source ?? mode;
  const scan = source === 'Agent';
  const [app, setApp] = useState<NameValue>({ name: editing?.name ?? '', existing: editing?.linkedCi ?? null, draft: null });
  const [version, setVersion] = useState(editing && editing.version !== '—' ? editing.version : '');
  const [maker, setMaker] = useState(editing?.publisher ?? '');
  const [desc, setDesc] = useState(editing?.description ?? '');
  const [agent, setAgent] = useState<BomAgent | null>(editing?.agent ?? null);
  const [path, setPath] = useState(editing?.scanPath ?? '');
  const [tried, setTried] = useState(false);
  const [picker, setPicker] = useState<'cmdb' | 'endpoint' | 'maker' | null>(null);
  const [done, setDone] = useState<{ app: BomApp; n: number } | null>(null);
  const files = useBomFiles();
  const pool = useMemo(endpointPool, []);
  const family = agent ? osFamily(agent.os) : null;
  const rule = family ? PATH_RULES[family] : null;
  const err = {
    name: app.name.trim() ? '' : 'Enter an application name.',
    maker: maker.trim() ? '' : 'Select a manufacturer.',
    agent: scan && !agent ? 'Select an endpoint.' : '',
    path: !scan || !agent || editing ? '' : !path.trim() ? 'Enter a scan path.' : !rule!.ok(path.trim()) ? `Enter a ${family} path, e.g. ${rule!.example}` : isRootPath(path) ? `Enter the application folder, not the root, e.g. ${rule!.example}` : '',
  };
  const invalid = Object.values(err).some(Boolean);
  const filesReady = files.ok.length > 0 && !files.bad.length && !files.reading.length;
  const show = (e: string) => (tried ? e : '');
  const linked = (): CiRef | null => app.existing ?? (app.draft ? createService({ name: app.draft.name.trim(), serviceType: 'Application Service', status: app.draft.status }, app.draft.name.trim()) : null);

  const save = () => {
    setTried(true);
    if (invalid || (!scan && !editing && !filesReady)) return;
    const common = { name: app.name.trim(), version: version.trim() || '—', publisher: maker.trim(), manufacturer: maker.trim(), description: desc.trim() };
    if (editing) {
      updateApplication(editing.id, { ...common, scanPath: editing.scanPath, linkedCi: linked() });
      toast.success(`${common.name} updated`);
      onClose();
      return;
    }
    const ingested = Object.fromEntries(files.ok.map((t) => { const s = files.slots[t]; return [t, { file: s.file!, format: s.format!, count: s.count, rows: s.rows, tool: s.tool }]; })) as Partial<Record<BomType, IngestedFile>>;
    const first = ingested.SBOM ?? ingested.CBOM ?? ingested['AI BOM'];
    const rec = addApplication({
      ...common, source, agent: scan ? agent : null, scanPath: scan ? path.trim() : null, linkedCi: linked(),
      sbomFile: scan ? null : first!.file, sbomFormat: scan ? null : first!.format, ingested: scan ? undefined : ingested,
    });
    if (!rec) return;
    if (scan) { toast.success(`${rec.name} added · first scan queued on ${agent!.hostName}`); onClose(); }
    else setDone({ app: rec, n: files.ok.length });
  };
  const another = () => { files.reset(); setDone(null); setTried(false); setApp({ name: '', existing: null, draft: null }); setVersion(''); setMaker(''); setDesc(''); };

  return (
    <SideDrawer width={640} title={editing ? `Edit Application · ${editing.id}` : `Add Application · ${scan ? 'Endpoint' : 'Ingest'}`} onClose={onClose} footer={<>
      <button type="button" onClick={onClose} className={`${btnSecondary} h-9 px-4`}>{done ? 'Close' : 'Cancel'}</button>
      {!done && <button type="button" onClick={save} disabled={!scan && !editing && !filesReady} className={`${btnPrimary} h-9 px-4`}>{editing ? 'Save' : scan ? 'Add' : files.ok.length ? `Ingest ${files.ok.length} BOM${plural(files.ok.length)}` : 'Ingest'}</button>}
    </>}>
      {done && (
        <div role="status" className="mb-5 flex items-start gap-2.5 rounded-lg bg-[color:var(--detail-tag-success-bg,#ECFDF3)] px-3.5 py-3">
          <CheckCircle2 size={17} className="mt-px flex-shrink-0 text-[color:var(--detail-tag-success-text,#22A06B)]" />
          <div className={`min-w-0 text-[13px] ${body}`}>
            <p className="font-semibold">Ingested {done.n} BOM{plural(done.n)} for {done.app.name}.</p>
            <p className="mt-0.5 text-[12px]">Listed under BOM › Applications as {done.app.id}. <button type="button" onClick={another} className={linkBtn}>Ingest another</button></p>
          </div>
        </div>
      )}
      <fieldset disabled={!!done} className="space-y-7 disabled:opacity-60">
        <Section title="Application details">
          <div className="space-y-4">
            <div>
              <div className="flex items-start gap-1">
                <FieldLabel required>Application</FieldLabel>
                <Tooltip delayDuration={0}>
                  <TooltipTrigger asChild><button type="button" aria-label="About linking this application to the CMDB" className={`mt-0.5 ${muted}`}><Info size={13} /></button></TooltipTrigger>
                  <TooltipContent className="max-w-[260px] text-wrap">Name of the application this BOM is for. Optionally, link it to an Application Service in the CMDB.</TooltipContent>
                </Tooltip>
              </div>
              <div className="flex gap-2">
                <input autoFocus={!editing} value={app.name} onChange={(e) => setApp({ name: e.target.value, existing: null, draft: null })} placeholder="e.g. Motadata ServiceOps" className={inputCls} />
                <button type="button" onClick={() => setPicker('cmdb')} className={`${btnSecondary} h-8 flex-shrink-0`}>Browse CMDB</button>
              </div>
              <ErrorText>{show(err.name)}</ErrorText>
              {app.existing && <p className={`mt-1.5 flex items-center gap-1.5 text-[12px] ${muted}`}><Check size={12} className="text-[color:var(--detail-tag-success-text,#22A06B)]" />Linked to CMDB · <span className={idPill}>{app.existing.id}</span><button type="button" onClick={() => setApp({ ...app, existing: null })} className={`ml-1 ${linkBtn}`}>Unlink</button></p>}
              {app.draft && <p className={`mt-1.5 flex items-center gap-1.5 text-[12px] ${muted}`}><Info size={12} />New Application Service · added to the CMDB when you save<button type="button" onClick={() => setApp({ ...app, draft: null })} className={`ml-1 ${linkBtn}`}>Don’t create</button></p>}
            </div>
            <div className="grid grid-cols-2 gap-x-5">
              <div><FieldLabel>Version</FieldLabel><input value={version} onChange={(e) => setVersion(e.target.value)} placeholder="e.g. 9.2.1" className={inputCls} /></div>
              <div>
                <FieldLabel required>Manufacturer</FieldLabel>
                <div className="flex gap-2">
                  <div className="min-w-0 flex-1"><RuleSelect className="!rounded" searchable value={maker ? [maker] : []} options={manufacturers().map((m) => ({ value: m.name, label: m.name }))} onChange={(v) => setMaker(v[0] ?? '')} placeholder="Select manufacturer" invalid={!!show(err.maker)} /></div>
                  <button type="button" aria-label="Add manufacturer" title="Add manufacturer" onClick={() => setPicker('maker')} className={`${btnSecondary} size-8 flex-shrink-0 !px-0`}><Plus size={15} /></button>
                </div>
                <ErrorText>{show(err.maker)}</ErrorText>
              </div>
            </div>
            <div><FieldLabel>Description</FieldLabel><textarea rows={3} value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="What this application is used for" className={areaCls} /></div>
          </div>
        </Section>

        {scan ? (
          <Section title="Where to scan">
            <div className="space-y-4">
              <div>
                <FieldLabel required>Endpoint</FieldLabel>
                {agent ? (
                  <div className="flex items-center gap-3 rounded border border-[color:var(--form-field-border,var(--detail-border,#DFE5ED))] px-3 py-2">
                    <EndpointPill agent={agent} />
                    <div className="min-w-0 flex-1"><p className={`truncate text-[13px] font-medium ${body}`}>{agent.hostName}</p><p className={`truncate text-[12px] ${sub}`}>{agent.os} · {agent.ipAddress}</p></div>
                    {!editing && <button type="button" onClick={() => setPicker('endpoint')} className={linkBtn}>Change</button>}
                  </div>
                ) : <button type="button" onClick={() => setPicker('endpoint')} className={`${btnSecondary} h-8`}><Plus size={14} />Select endpoint</button>}
                <ErrorText>{show(err.agent)}</ErrorText>
              </div>
              <div>
                <FieldLabel required>Scan path</FieldLabel>
                <input value={path} disabled={!agent || !!editing} onChange={(e) => setPath(e.target.value)} placeholder={rule ? `e.g. ${rule.example}` : 'Select an endpoint first'} className={`${inputCls} disabled:cursor-not-allowed disabled:opacity-70`} />
                {/* A path already typed is checked as it is typed; an empty one waits for Add. */}
                <ErrorText>{path.trim() ? err.path : show(err.path)}</ErrorText>
              </div>
            </div>
          </Section>
        ) : editing ? (
          <Section title="Bills of materials">
            <div className="divide-y divide-[color:var(--detail-border-soft,#EEF2F6)] rounded-lg border border-[color:var(--detail-border,#DFE5ED)]">
              {BOM_TYPES.map(({ type }) => {
                const f = editing.ingested?.[type] ?? (type === 'SBOM' && !editing.ingested && editing.sbomFile ? { file: editing.sbomFile, format: editing.sbomFormat ?? '—' } as IngestedFile : null);
                const Icon = TYPE_ICON[type];
                return (
                  <div key={type} className="flex items-center gap-3 px-3.5 py-2.5">
                    <Icon size={16} className={muted} /><span className={`w-14 flex-shrink-0 text-[13px] font-medium ${body}`}>{type}</span>
                    {f ? <div className="min-w-0 flex-1"><p className={`truncate text-[12px] ${body}`} title={f.file}>{f.file}</p><p className={`text-[12px] ${muted}`}>{f.format}{f.count !== undefined && ` · ${f.count.toLocaleString()} ${itemNoun(type, f.count)}`}</p></div> : <span className={`text-[12px] ${muted}`}>Not ingested</span>}
                  </div>
                );
              })}
            </div>
          </Section>
        ) : <Section title="Bills of materials" aside="At least one"><BomFileRows files={files} locked={!!done} /></Section>}
      </fieldset>

      {picker === 'cmdb' && <ServicePicker name={app.name} selectedId={app.existing?.id} onClose={() => setPicker(null)} onPick={(s) => { setApp({ name: s.name, existing: s, draft: null }); setPicker(null); }} onCreate={(d) => { setApp({ name: d.name, existing: null, draft: d }); setPicker(null); }} />}
      {picker === 'endpoint' && <EndpointPicker pool={pool} selectedId={agent?.id} onClose={() => setPicker(null)} onPick={(a) => { setAgent(a); setPicker(null); }} />}
      {picker === 'maker' && <AddManufacturer onClose={() => setPicker(null)} onAdded={(n) => { setMaker(n); setPicker(null); }} />}
    </SideDrawer>
  );
}
