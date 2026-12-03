import { EditorToolbarActions } from '@figma/my-make-file';

/**
 * The self-contained composer toolbar a drawer drops in with one tag. It owns its own
 * formatting-row toggle, so the row is closed at rest and anchors to this element.
 * (`fullWidthRow` only changes the floating row's width, which is not visible while
 * that row is closed — so there is one story rather than two identical ones.)
 */
export function Default() {
  return (
    <div style={{ padding: 24, paddingTop: 96, background: '#ffffff' }}>
      <div style={{ position: 'relative', border: '1px solid #E5E7EB', borderRadius: 4, padding: 8 }}>
        <EditorToolbarActions />
      </div>
    </div>
  );
}
