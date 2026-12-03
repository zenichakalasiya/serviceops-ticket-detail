import { useState } from 'react';
import { DrawerTabStrip } from '@figma/my-make-file';

const ITEMS = [
  { id: 'INC-32', subject: 'VPN drops every 20 minutes on the 14th floor', status: 'In Progress', priority: 'High', technician: 'Priya Raman' },
  { id: 'INC-35', subject: 'New joiner onboarding — Arjun Mehta', status: 'Open', priority: 'Medium', technician: 'Kiran Shah' },
  { id: 'PRB-4412', subject: 'Recurring switch failures in DC-2', status: 'Open', priority: 'High', technician: 'Devan Iyer' },
  { id: 'CHG-2091', subject: 'Firmware upgrade — core switches', status: 'Scheduled', priority: 'Low', technician: 'Priya Raman' },
];

/** Four open records; the active tab is always kept visible. */
export function Default() {
  const [active, setActive] = useState('INC-32');
  const [items, setItems] = useState(ITEMS);
  return (
    <div style={{ padding: 24, background: '#ffffff' }}>
      <div style={{ border: '1px solid #E5E7EB', borderRadius: 4 }}>
        <DrawerTabStrip
          items={items}
          activeId={active}
          onSelect={setActive}
          onClose={(id) => setItems((xs) => xs.filter((x) => x.id !== id))}
        />
      </div>
    </div>
  );
}

/** A single open record — no overflow, no dropdown. */
export function SingleTab() {
  const [active, setActive] = useState('INC-32');
  return (
    <div style={{ padding: 24, background: '#ffffff' }}>
      <div style={{ border: '1px solid #E5E7EB', borderRadius: 4 }}>
        <DrawerTabStrip items={[ITEMS[0]]} activeId={active} onSelect={setActive} onClose={() => {}} />
      </div>
    </div>
  );
}

/** More tabs than fit: the rest collapse behind "More (N)". */
export function Overflowing() {
  const [active, setActive] = useState('AST-4021');
  const many = [
    ...ITEMS,
    { id: 'AST-4021', subject: 'Dell PowerEdge R750', status: 'In Use', priority: 'Medium', technician: 'Devan Iyer' },
    { id: 'LIC-14', subject: 'Adobe Creative Cloud — 250 seats', status: 'Active', priority: 'Low', technician: 'Kiran Shah' },
    { id: 'PCH-4345', subject: 'Cumulative update for Windows 11', status: 'Approved', priority: 'High', technician: 'Priya Raman' },
  ];
  return (
    <div style={{ padding: 24, background: '#ffffff', maxWidth: 620 }}>
      <div style={{ border: '1px solid #E5E7EB', borderRadius: 4 }}>
        <DrawerTabStrip items={many} activeId={active} onSelect={setActive} onClose={() => {}} />
      </div>
    </div>
  );
}
