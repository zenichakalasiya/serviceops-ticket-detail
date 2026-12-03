import { useState } from 'react';
import { RichComposerArea } from '@figma/my-make-file';

/** The typing surface with content already in it. */
export function Default() {
  const [v, setV] = useState('Checked the switch logs — the drops line up with the DHCP lease renewal window.');
  return (
    <div style={{ padding: 24, background: '#ffffff' }}>
      <div style={{ border: '1px solid #E5E7EB', borderRadius: 4, padding: 12, minHeight: 96 }}>
        <RichComposerArea value={v} onChange={setV} placeholder="Add a note…" />
      </div>
    </div>
  );
}

/** Empty, showing the placeholder. */
export function Empty() {
  const [v, setV] = useState('');
  return (
    <div style={{ padding: 24, background: '#ffffff' }}>
      <div style={{ border: '1px solid #E5E7EB', borderRadius: 4, padding: 12, minHeight: 96 }}>
        <RichComposerArea value={v} onChange={setV} placeholder="Add a note…" />
      </div>
    </div>
  );
}
