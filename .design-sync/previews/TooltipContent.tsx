import { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from '@figma/my-make-file';

function Trigger({ label }) {
  return (
    <TooltipTrigger asChild>
      <button style={{ height: 32, padding: '0 12px', border: '1px solid #DFE5ED', borderRadius: 4, background: '#fff', font: '400 13px/1 system-ui, sans-serif', color: '#364658' }}>
        {label}
      </button>
    </TooltipTrigger>
  );
}

/** The default dark tooltip with its arrow. */
export function Default() {
  return (
    <TooltipProvider>
      <div style={{ display: 'flex', padding: '72px 32px 32px', background: '#ffffff' }}>
        <Tooltip open>
          <Trigger label="Add Relation" />
          <TooltipContent>Link another record to this one</TooltipContent>
        </Tooltip>
      </div>
    </TooltipProvider>
  );
}

/** Arrow suppressed. */
export function NoArrow() {
  return (
    <TooltipProvider>
      <div style={{ display: 'flex', padding: '72px 32px 32px', background: '#ffffff' }}>
        <Tooltip open>
          <Trigger label="Add Relation" />
          <TooltipContent hideArrow>Link another record to this one</TooltipContent>
        </Tooltip>
      </div>
    </TooltipProvider>
  );
}

/** Opening to the right — the side the sidebar's nav items use. */
export function SideRight() {
  return (
    <TooltipProvider>
      <div style={{ display: 'flex', padding: '32px 32px 32px 140px', background: '#ffffff' }}>
        <Tooltip open>
          <Trigger label="Requests" />
          <TooltipContent side="right">Requests</TooltipContent>
        </Tooltip>
      </div>
    </TooltipProvider>
  );
}
