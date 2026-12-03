import { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from '@figma/my-make-file';

/** asChild — the trigger renders the child element rather than wrapping it. */
export function AsChild() {
  return (
    <TooltipProvider>
      <div style={{ display: 'flex', padding: '72px 32px 32px', background: '#ffffff' }}>
        <Tooltip open>
          <TooltipTrigger asChild>
            <button style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', height: 32, width: 32, border: '1px solid #DFE5ED', borderRadius: 4, background: '#fff', color: '#6B7280' }}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 12a8 8 0 0 1 8-8 8 8 0 0 1 8 8 8 8 0 0 1-8 8 8 8 0 0 1-8-8Z" />
                <path d="M12 8v4" />
                <path d="M12 16h.01" />
              </svg>
            </button>
          </TooltipTrigger>
          <TooltipContent>Boxed icon buttons are 32px in this product</TooltipContent>
        </Tooltip>
      </div>
    </TooltipProvider>
  );
}
