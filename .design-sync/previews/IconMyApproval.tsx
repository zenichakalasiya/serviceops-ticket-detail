import { IconMyApproval } from '@figma/my-make-file';

const RAIL = '#F7F9FC';
const IDLE = '#7B8FA5';
const ACTIVE = '#3D8BD0';

/** The three sizes the product uses, at the sidebar's resting colour. */
export function Sizes() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 32, padding: 32, color: IDLE }}>
      {[16, 20, 24].map((size) => (
        <div key={size} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
          <IconMyApproval size={size} />
          <span style={{ font: '400 11px/1 system-ui, sans-serif', color: '#94A3B8' }}>{size}px</span>
        </div>
      ))}
    </div>
  );
}

/** Idle vs active — the icon carries no colour of its own, it inherits `color`. */
export function States() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 40, padding: 32 }}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, color: IDLE }}>
        <IconMyApproval size={20} />
        <span style={{ font: '400 11px/1 system-ui, sans-serif', color: '#94A3B8' }}>Idle</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, color: ACTIVE }}>
        <IconMyApproval size={20} />
        <span style={{ font: '400 11px/1 system-ui, sans-serif', color: '#94A3B8' }}>Active</span>
      </div>
    </div>
  );
}

/** How it actually appears: a 40px square slot in the product's icon rail. */
export function InRail() {
  return (
    <div style={{ display: 'flex', padding: 24 }}>
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 4,
          width: 56,
          padding: '8px 4px',
          background: RAIL,
          borderRight: '1px solid #E5E7EB',
          borderRadius: 4,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            height: 40,
            borderRadius: 4,
            background: '#E8F4FD',
            color: ACTIVE,
          }}
        >
          <IconMyApproval size={20} />
        </div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            height: 40,
            borderRadius: 4,
            color: IDLE,
          }}
        >
          <IconMyApproval size={20} />
        </div>
      </div>
    </div>
  );
}
