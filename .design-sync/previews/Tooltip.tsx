import { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from '@figma/my-make-file';

/** The composed tooltip, forced open so the card shows what it does. */
export function Open() {
  return (
    <TooltipProvider>
      <div style={{ display: 'flex', padding: '72px 32px 32px', background: '#ffffff' }}>
        <Tooltip open>
          <TooltipTrigger asChild>
            <button style={{ height: 32, padding: '0 12px', border: '1px solid #DFE5ED', borderRadius: 4, background: '#fff', font: '400 13px/1 system-ui, sans-serif', color: '#364658' }}>
              Watch
            </button>
          </TooltipTrigger>
          <TooltipContent>Get notified about this request</TooltipContent>
        </Tooltip>
      </div>
    </TooltipProvider>
  );
}

/** Closed — the trigger alone, which is what a page shows at rest. */
export function Closed() {
  return (
    <TooltipProvider>
      <div style={{ display: 'flex', padding: 32, background: '#ffffff' }}>
        <Tooltip open={false}>
          <TooltipTrigger asChild>
            <button style={{ height: 32, padding: '0 12px', border: '1px solid #DFE5ED', borderRadius: 4, background: '#fff', font: '400 13px/1 system-ui, sans-serif', color: '#364658' }}>
              Watch
            </button>
          </TooltipTrigger>
          <TooltipContent>Get notified about this request</TooltipContent>
        </Tooltip>
      </div>
    </TooltipProvider>
  );
}
