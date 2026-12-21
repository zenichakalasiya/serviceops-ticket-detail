/* BOM — an SBOM's dependency tree: what each declared package pulls in. Search and "Vulnerable paths" keep only the
 * branches that lead to a match; "Standalone" lists the packages with nothing under them. */
import { useMemo, useRef, useState } from 'react';
import { ChevronRight, ChevronsDownUp, ChevronsUpDown, Package, Search, ShieldAlert, Unlink, X } from 'lucide-react';
import type { DepGraph, DepNode } from './bomStore';
import { body, btnSecondary, muted, ToneTag } from './BomUi';

const ROOTS = 25;   // direct dependencies drawn at first, and per "Show more"
const LIMIT = 400;  // rows drawn at most before asking for more
interface Item { id: string; node: DepNode; depth: number; parent: string | null; open: boolean; expandable: boolean }

/** Every node on a path to a node that passes the test. */
function pathsTo(tree: DepNode[], test: (n: DepNode) => boolean): Set<DepNode> {
  const keep = new Set<DepNode>();
  const walk = (n: DepNode): boolean => { const kids = n.children.map(walk).some(Boolean); const on = test(n) || kids; if (on) keep.add(n); return on; };
  tree.forEach(walk);
  return keep;
}

function Mark({ text, q }: { text: string; q: string }) {
  const i = q ? text.toLowerCase().indexOf(q) : -1;
  return i < 0 ? <>{text}</> : <>{text.slice(0, i)}<mark className="rounded-sm bg-[color:var(--yellow-20,#FDE68A)] text-inherit">{text.slice(i, i + q.length)}</mark>{text.slice(i + q.length)}</>;
}

export function BomDependencyTree({ graph, onInspect }: { graph: DepGraph; onInspect: (name: string) => void }) {
  const [query, setQuery] = useState('');
  const [vulnerable, setVulnerable] = useState(false);
  const [alone, setAlone] = useState(false);
  const [all, setAll] = useState(false);
  /* Nodes that differ from `all`: opened while it is off, closed while it is on. */
  const [flipped, setFlipped] = useState<Set<string>>(new Set());
  const [roots, setRoots] = useState(ROOTS);
  const [limit, setLimit] = useState(LIMIT);
  const [focus, setFocus] = useState<string | null>(null);
  const refs = useRef(new Map<string, HTMLDivElement>());
  const q = query.trim().toLowerCase();
  const hit = (n: DepNode) => !!q && (n.name.toLowerCase().includes(q) || n.purl.toLowerCase().includes(q));

  const { branches, standalone, vulnerableRoots } = useMemo(() => ({
    branches: graph.tree.filter((n) => n.children.length > 0),
    standalone: [...graph.standalone, ...graph.tree.filter((n) => n.children.length === 0)].sort((a, b) => a.name.localeCompare(b.name)),
    vulnerableRoots: graph.tree.filter((n) => pathsTo([n], (x) => x.cves > 0).has(n)).length,
  }), [graph]);

  const narrowed = !!q || vulnerable;
  const { items, more, cut, hits } = useMemo(() => {
    const a = vulnerable ? pathsTo(branches, (n) => n.cves > 0) : null;
    const b = q ? pathsTo(branches, hit) : null;
    const on = (n: DepNode) => (!a || a.has(n)) && (!b || b.has(n));
    const out: Item[] = [];
    let full = false;
    const walk = (n: DepNode, parent: string | null, depth: number) => {
      if (!on(n)) return;
      if (out.length >= limit) { full = true; return; }
      const id = `${parent ?? ''}/${n.key}`;
      const kids = n.children.filter(on);
      /* A narrowed tree is drawn open: the match is at the end of the branch. */
      const open = kids.length > 0 && (narrowed || flipped.has(id) !== all);
      out.push({ id, node: n, depth, parent, open, expandable: kids.length > 0 });
      if (open) kids.forEach((k) => walk(k, id, depth + 1));
    };
    const top = branches.filter(on);
    top.slice(0, roots).forEach((n) => walk(n, null, 1));
    return { items: out, more: Math.max(0, top.length - roots), cut: full, hits: out.filter((i) => hit(i.node)).length };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [branches, q, vulnerable, all, flipped, roots, limit]);

  const toggle = (id: string) => setFlipped((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const go = (i?: Item) => { if (i) { setFocus(i.id); refs.current.get(i.id)?.focus(); } };
  const onKey = (e: React.KeyboardEvent, i: Item) => {
    const at = items.indexOf(i);
    const moves: Record<string, () => void> = {
      ArrowDown: () => go(items[at + 1]), ArrowUp: () => go(items[at - 1]), Home: () => go(items[0]), End: () => go(items[items.length - 1]),
      ArrowRight: () => (i.expandable && !i.open ? toggle(i.id) : i.open && go(items[at + 1])),
      ArrowLeft: () => (i.expandable && i.open ? toggle(i.id) : go(items.find((x) => x.id === i.parent))),
      Enter: () => (i.expandable ? toggle(i.id) : onInspect(i.node.name)), ' ': () => (i.expandable ? toggle(i.id) : onInspect(i.node.name)),
    };
    if (moves[e.key]) { e.preventDefault(); moves[e.key](); }
  };
  const pill = (on: boolean) => `inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded border px-3 text-[13px] font-medium transition-colors ${on ? 'border-[color:var(--detail-accent,#3D8BD0)] bg-[color:var(--detail-pill-bg,#EBF5FF)] text-[color:var(--detail-pill-text,var(--detail-accent,#3D8BD0))]' : 'border-[color:var(--default-button-border,#DFE5ED)] text-[color:var(--default-button-text,#364658)] hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)]'}`;
  const cveTag = (n: number) => (n > 0 ? <ToneTag tone="danger" title={`${n} known vulnerabilit${n === 1 ? 'y' : 'ies'} in this build`}><ShieldAlert size={11} />{n}</ToneTag> : null);
  const aloneRows = standalone.filter((n) => !q || hit(n));

  return (
    <>
      <div className="flex flex-shrink-0 flex-wrap items-center gap-2 px-5 py-3">
        <div className="relative w-[280px]">
          <Search size={14} className={`absolute left-2.5 top-1/2 -translate-y-1/2 ${muted}`} />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Find a package..." className={`h-8 w-full rounded border border-[color:var(--field-border-color,#DFE5ED)] bg-transparent pl-8 pr-7 text-[13px] focus:border-[color:var(--focus-color,#3D8BD0)] focus:outline-none ${body}`} />
          {query && <button type="button" aria-label="Clear search" onClick={() => setQuery('')} className={`absolute right-2 top-1/2 -translate-y-1/2 ${muted}`}><X size={14} /></button>}
        </div>
        {q && !alone && <span className={`text-[12px] ${muted}`}>{hits} match{hits === 1 ? '' : 'es'}</span>}
        <button type="button" aria-pressed={vulnerable} onClick={() => { setVulnerable((v) => !v); setAlone(false); }} className={pill(vulnerable)}><ShieldAlert size={14} />Vulnerable paths · {vulnerableRoots}</button>
        <button type="button" aria-pressed={alone} onClick={() => { setAlone((v) => !v); setVulnerable(false); }} className={pill(alone)}
          title={`${standalone.length} components with nothing underneath them: ${graph.standalone.length} the scanner could not place at all, and ${standalone.length - graph.standalone.length} declared directly that pull nothing in. Neither draws a branch, so neither is in the tree.`}><Unlink size={14} />Standalone · {standalone.length}</button>
        {!alone && <button type="button" onClick={() => { setAll((v) => !v); setFlipped(new Set()); setLimit(LIMIT); }} className={`${btnSecondary} ml-auto h-8`}>{all ? <ChevronsDownUp size={14} /> : <ChevronsUpDown size={14} />}{all ? 'Collapse all' : 'Expand all'}</button>}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-6">
        {alone ? (<>
          <p className={`pb-2 text-[12px] ${muted}`}>Nothing depends on these · {standalone.length} of {graph.total} · no components hang off them</p>
          {aloneRows.map((n) => (
            <button key={n.key} type="button" onClick={() => onInspect(n.name)} className={`flex h-9 w-full items-center gap-2 rounded px-2 text-left text-[13px] hover:bg-[color:var(--dropdown-hover-background,#F9FAFB)] ${body}`}><Package size={13} className={muted} /><span className="truncate font-medium"><Mark text={n.name} q={q} /></span><span className={muted}>{n.version}</span>{cveTag(n.cves)}</button>
          ))}
          {aloneRows.length === 0 && <p className={`py-14 text-center text-[13px] ${muted}`}>{q ? 'Nothing matches that search. Search runs over package names and PURLs.' : 'Every component in this scope has dependencies under it.'}</p>}
        </>) : items.length === 0 ? (
          <p className={`py-14 text-center text-[13px] ${muted}`}>{q ? 'Nothing matches that search. Search runs over package names and PURLs.' : 'No vulnerable dependency paths. Every declared dependency and everything under it is clean.'}</p>
        ) : (<>
          <div role="tree" aria-label="Dependency tree">
            {items.map((i, at) => {
              const n = i.node;
              const facts = [i.expandable && `${n.children.length} ${n.children.length === 1 ? 'dependency' : 'dependencies'}`, n.uses > 1 && `×${n.uses} used`, n.repeat && 'shown above'].filter(Boolean).join(' · ');
              return (
                <div key={i.id} ref={(el) => { if (el) refs.current.set(i.id, el); else refs.current.delete(i.id); }} role="treeitem" aria-level={i.depth} aria-expanded={i.expandable ? i.open : undefined} aria-label={`${n.name} ${n.version}`}
                  tabIndex={(focus ? focus === i.id : at === 0) ? 0 : -1} onFocus={() => setFocus(i.id)} onKeyDown={(e) => onKey(e, i)} onClick={() => i.expandable && !narrowed && toggle(i.id)}
                  style={{ paddingLeft: 4 + (i.depth - 1) * 22 }} className={`group flex h-9 items-center gap-2 rounded pr-2 text-[13px] outline-none hover:bg-[color:var(--dropdown-hover-background,#F9FAFB)] focus-visible:ring-1 focus-visible:ring-[color:var(--focus-color,#3D8BD0)] ${i.expandable ? 'cursor-pointer' : ''} ${body}`}>
                  <span className={`flex size-4 flex-shrink-0 items-center justify-center ${muted}`}>{i.expandable && <ChevronRight size={14} className={`transition-transform ${i.open ? 'rotate-90' : ''}`} />}</span>
                  <Package size={13} className={`flex-shrink-0 ${muted}`} />
                  <span className="truncate font-medium"><Mark text={n.name} q={q} /></span>
                  <span className={`flex-shrink-0 ${muted}`}>{n.version}</span>
                  {cveTag(n.cves)}
                  <span className={`ml-auto flex flex-shrink-0 items-center gap-3 pl-4 text-[12px] ${muted}`}>{facts}
                    <button type="button" tabIndex={-1} onClick={(e) => { e.stopPropagation(); onInspect(n.name); }} className="text-[12px] font-medium text-[color:var(--page-link-color,#3D8BD0)] hidden hover:underline group-hover:inline">View component</button>
                  </span>
                </div>
              );
            })}
          </div>
          {cut && <button type="button" onClick={() => setLimit((l) => l + LIMIT)} className={`${btnSecondary} mt-3 h-8`}>Show deeper branches</button>}
          {more > 0 && !cut && <button type="button" onClick={() => setRoots((r) => r + ROOTS)} className={`${btnSecondary} mt-3 h-8`}>Show {Math.min(ROOTS, more)} more direct dependenc{Math.min(ROOTS, more) === 1 ? 'y' : 'ies'}</button>}
        </>)}
      </div>
    </>
  );
}
