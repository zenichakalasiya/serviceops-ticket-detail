import { EditorSendActions } from '@figma/my-make-file';

/** Composer footer: icon-only Save as Draft plus the filled Send. */
export function Default() {
  return (
    <div style={{ padding: 24, background: '#ffffff', display: 'flex', justifyContent: 'flex-end' }}>
      <EditorSendActions onSend={() => {}} onSaveDraft={() => {}} showSaveDraft />
    </div>
  );
}

/** Send only — used where a draft makes no sense (an internal note). */
export function SendOnly() {
  return (
    <div style={{ padding: 24, background: '#ffffff', display: 'flex', justifyContent: 'flex-end' }}>
      <EditorSendActions onSend={() => {}} showSaveDraft={false} />
    </div>
  );
}
