import { CopyableEmails } from '@figma/my-make-file';

/** A conversation header line — each address is click-to-copy. */
export function Default() {
  return (
    <div style={{ padding: 24, background: '#ffffff', font: '400 13px/1.6 system-ui, sans-serif', color: '#364658' }}>
      <CopyableEmails text="Replied to priya.raman@motadata.com" />
    </div>
  );
}

/** Several recipients in one run of text. */
export function MultipleRecipients() {
  return (
    <div style={{ padding: 24, background: '#ffffff', font: '400 13px/1.6 system-ui, sans-serif', color: '#364658' }}>
      <CopyableEmails text="Forwarded to arjun.mehta@motadata.com, priya.raman@motadata.com and network-ops@motadata.com" />
    </div>
  );
}

/** Plain text with no address passes straight through unchanged. */
export function NoEmail() {
  return (
    <div style={{ padding: 24, background: '#ffffff', font: '400 13px/1.6 system-ui, sans-serif', color: '#364658' }}>
      <CopyableEmails text="Assigned to the Network Operations group" />
    </div>
  );
}
