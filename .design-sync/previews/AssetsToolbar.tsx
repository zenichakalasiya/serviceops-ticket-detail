import { useState } from 'react';
import { AssetsToolbar } from '@figma/my-make-file';

/** The toolbar as it sits above a hardware asset list. Search is live. */
export function Default() {
  const [q, setQ] = useState('');
  return (
    <div style={{ padding: 24, background: '#ffffff' }}>
      <AssetsToolbar searchQuery={q} setSearchQuery={setQ} title="Hardware Assets" viewLabel="All Assets" />
    </div>
  );
}

/** Retitled for another module — title and view label are the only per-module props. */
export function PatchModule() {
  const [q, setQ] = useState('');
  return (
    <div style={{ padding: 24, background: '#ffffff' }}>
      <AssetsToolbar searchQuery={q} setSearchQuery={setQ} title="Patches" viewLabel="All Patches" />
    </div>
  );
}

/** With an active query typed in. */
export function Searching() {
  const [q, setQ] = useState('ThinkPad');
  return (
    <div style={{ padding: 24, background: '#ffffff' }}>
      <AssetsToolbar searchQuery={q} setSearchQuery={setQ} title="Hardware Assets" viewLabel="All Assets" />
    </div>
  );
}
