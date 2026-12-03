import { useState } from 'react';
import { Sidebar } from '@figma/my-make-file';

/** The product's icon rail, Requests active. */
export function Default() {
  const [page, setPage] = useState('request');
  return (
    <div style={{ display: 'flex', height: 560, background: '#ffffff' }}>
      <Sidebar activePage={page} onNavigate={setPage} />
    </div>
  );
}

/** A different module selected — the active slot moves. */
export function AssetsActive() {
  const [page, setPage] = useState('hardware-assets');
  return (
    <div style={{ display: 'flex', height: 560, background: '#ffffff' }}>
      <Sidebar activePage={page} onNavigate={setPage} />
    </div>
  );
}
