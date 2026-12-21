/* The BOM tab of an Endpoint (applications scanned on it) and of a CI (applications linked to it). A row opens the
 * application, where its BOMs are. */
import { useState } from 'react';
import { Layers } from 'lucide-react';
import { TabSearch } from '../vm/VmShared';
import { applicationsOfCi, applicationsOnEndpoint, bomSummary, useBom } from './bomStore';
import { BomTable } from './BomComponentPages';
import { body, BomStatusPill, CiPill, Dash, EndpointPill, idPill, muted, SourceTag, useBomLinks, sub } from './BomUi';
import { CountTile } from './RefId';

export function BomLinkedApps({ endpointId, ciId }: { endpointId?: string; ciId?: string }) {
  useBom();
  const links = useBomLinks();
  const [q, setQ] = useState('');
  const apps = endpointId ? applicationsOnEndpoint(endpointId) : applicationsOfCi(ciId ?? '');
  if (!apps.length) return (
    <div className="flex flex-col items-center px-6 py-20 text-center"><Layers size={26} className={muted} /><p className={`mt-3 text-[14px] font-semibold ${body}`}>No BOM {endpointId ? 'on this endpoint' : 'for this CI'}</p><p className={`mt-1 max-w-[440px] text-[13px] leading-[1.6] ${muted}`}>{endpointId ? 'No application in BOM scope is scanned here. Add one in Admin › BOM Management › BOM Scope.' : "No application in BOM scope is linked to this CI. Link one from an application's page, or from BOM Scope."}</p></div>
  );
  const s = q.trim().toLowerCase();
  const rows = apps.filter((a) => !s || [a.id, a.name, a.publisher, a.scanPath, a.agent?.hostName, a.linkedCi?.id, a.linkedCi?.name].some((x) => x?.toLowerCase().includes(s)));
  const num = (n: number) => (n ? n.toLocaleString() : <Dash />);
  return (
    <div className="px-6 py-5">
      <div className="mb-3"><TabSearch compact value={q} onChange={setQ} placeholder="Search applications" /></div>
      <BomTable rows={rows} rowKey={(a) => a.id} minW={1330} onRow={(a) => links.openApp(a)} empty={`No application matches “${q}”.`} cols={[
        { label: 'ID', w: 'w-[110px]', cell: (a) => <span className={idPill}>{a.id}</span> },
        { label: 'Application', w: 'w-[210px]', cell: (a) => <><span className="block truncate" title={a.name}>{a.name}</span><span className={`block truncate text-[12px] ${sub}`}>{a.publisher}{a.version !== '—' ? ` · v${a.version}` : ''}</span></> },
        ...(endpointId ? [
          { label: 'Scan Path', w: 'w-[200px]', cell: (a: (typeof apps)[number]) => (a.scanPath ? <span className="block truncate" title={a.scanPath}>{a.scanPath}</span> : <Dash />) },
          { label: 'CI', w: 'w-[110px]', cell: (a: (typeof apps)[number]) => (a.linkedCi ? <CiPill ci={a.linkedCi} onOpen={() => links.openCi(a.linkedCi!)} /> : <Dash />) },
        ] : [
          { label: 'BOM Source', w: 'w-[120px]', cell: (a: (typeof apps)[number]) => <SourceTag source={a.source} /> },
          { label: 'Endpoint', w: 'w-[120px]', cell: (a: (typeof apps)[number]) => (a.agent ? <EndpointPill agent={a.agent} onOpen={() => links.openEndpoint(a.agent!)} /> : <Dash />) },
        ]),
        { label: 'BOM Status', w: 'w-[120px]', cell: (a) => <BomStatusPill status={bomSummary(a).status} /> },
        { label: 'Software Components', w: 'w-[165px]', cell: (a) => num(bomSummary(a).components) },
        { label: 'Vulnerable Components', w: 'w-[175px]', cell: (a) => (a.scanState === 'Queued' ? <Dash /> : <CountTile n={bomSummary(a).vulnerabilities} />) },
        { label: 'Crypto Assets', w: 'w-[115px]', cell: (a) => num(bomSummary(a).cryptoAssets) }, { label: 'AI Components', w: 'w-[125px]', cell: (a) => num(bomSummary(a).aiComponents) },
        { label: 'Created Date', w: 'w-[180px]', cell: (a) => a.createdAt ?? a.addedOn }, { label: 'Last Updated Date', w: 'w-[180px]', cell: (a) => a.updatedAt ?? a.createdAt ?? a.addedOn },
      ]} />
    </div>
  );
}
