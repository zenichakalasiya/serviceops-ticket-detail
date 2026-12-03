import { EditorFormattingRow } from '@figma/my-make-file';

/** The formatting row. It floats above its anchor, so the card leaves room overhead. */
export function Default() {
  return (
    <div style={{ padding: 24, paddingTop: 120, background: '#ffffff' }}>
      <div style={{ position: 'relative', border: '1px solid #E5E7EB', borderRadius: 4, height: 40 }}>
        <EditorFormattingRow />
      </div>
    </div>
  );
}
