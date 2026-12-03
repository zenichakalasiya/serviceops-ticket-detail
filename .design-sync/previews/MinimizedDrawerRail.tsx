import { useState } from 'react';
import { MinimizedDrawerRail } from '@figma/my-make-file';

const ITEMS = [
  { id: 'INC-32', subject: 'VPN drops every 20 minutes on the 14th floor' },
  { id: 'INC-35', subject: 'New joiner onboarding — Arjun Mehta' },
  { id: 'PRB-4412', subject: 'Recurring switch failures in DC-2' },
];

/** The rail as it overlays a list page: narrow, right-edge, chips stacked from the top. */
export function Default() {
  const [active, setActive] = useState('INC-32');
  return (
    <div style={{ position: 'relative', height: 320, background: '#F7F9FC', border: '1px solid #E5E7EB', borderRadius: 4, overflow: 'hidden' }}>
      <div style={{ padding: 16, font: '400 12px/1.6 system-ui, sans-serif', color: '#94A3B8' }}>
        The list page stays usable behind the rail.
      </div>
      <MinimizedDrawerRail items={ITEMS} activeId={active} onSelect={setActive} onRestore={() => {}} />
    </div>
  );
}

/** One minimized record. */
export function SingleItem() {
  return (
    <div style={{ position: 'relative', height: 240, background: '#F7F9FC', border: '1px solid #E5E7EB', borderRadius: 4, overflow: 'hidden' }}>
      <MinimizedDrawerRail items={[ITEMS[0]]} activeId="INC-32" onSelect={() => {}} onRestore={() => {}} />
    </div>
  );
}
