import { Paginated } from '@figma/my-make-file';

const ROWS = Array.from({ length: 47 }, (_, i) => ({
  id: 'AST-' + (4000 + i),
  name: ['Dell PowerEdge R750', 'ThinkPad X1 Carbon', 'Cisco Catalyst 9300', 'MacBook Pro 16', 'HP EliteDesk 800'][i % 5],
  owner: ['Priya Raman', 'Arjun Mehta', 'Devan Iyer', 'Kiran Shah'][i % 4],
}));

function Table({ rows }) {
  return (
    <table style={{ width: '100%', borderCollapse: 'collapse', font: '400 13px/1.4 system-ui, sans-serif' }}>
      <thead>
        <tr>
          {['ID', 'Name', 'Managed By'].map((h) => (
            <th key={h} style={{ textAlign: 'left', padding: '10px 16px', font: '600 12px/1 system-ui, sans-serif', color: '#364658', letterSpacing: '0.05em', borderBottom: '1px solid #e5e7eb' }}>
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.id} style={{ borderBottom: '1px solid #e5e7eb' }}>
            <td style={{ padding: '12px 16px', color: '#3D8BD0' }}>{r.id}</td>
            <td style={{ padding: '12px 16px', color: '#364658' }}>{r.name}</td>
            <td style={{ padding: '12px 16px', color: '#364658' }}>{r.owner}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** 47 rows — the pager appears because they overflow one page. */
export function Default() {
  return (
    <div style={{ padding: 24, background: '#ffffff' }}>
      <Paginated rows={ROWS} perPage={10}>
        {(pageRows) => <Table rows={pageRows} />}
      </Paginated>
    </div>
  );
}

/** Six rows — under the threshold, so the pager hides itself entirely. */
export function FitsOnePage() {
  return (
    <div style={{ padding: 24, background: '#ffffff' }}>
      <Paginated rows={ROWS.slice(0, 6)} perPage={10}>
        {(pageRows) => <Table rows={pageRows} />}
      </Paginated>
    </div>
  );
}
