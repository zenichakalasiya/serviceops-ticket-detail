import { useState } from 'react';
import { EditorQuickActions } from '@figma/my-make-file';

/** Row 1 of the composer toolbar, formatting row closed. */
export function Default() {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ padding: 24, background: '#ffffff' }}>
      <div style={{ border: '1px solid #E5E7EB', borderRadius: 4, padding: 8 }}>
        <EditorQuickActions formattingOpen={open} onToggleFormatting={() => setOpen((v) => !v)} />
      </div>
    </div>
  );
}

/** Formatting toggled on — the text-formatting control reads as active. */
export function FormattingOpen() {
  const [open, setOpen] = useState(true);
  return (
    <div style={{ padding: 24, background: '#ffffff' }}>
      <div style={{ border: '1px solid #E5E7EB', borderRadius: 4, padding: 8 }}>
        <EditorQuickActions formattingOpen={open} onToggleFormatting={() => setOpen((v) => !v)} />
      </div>
    </div>
  );
}
