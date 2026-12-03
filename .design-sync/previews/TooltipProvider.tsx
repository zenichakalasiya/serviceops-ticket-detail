import { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from '@figma/my-make-file';

/** The provider sets the shared open delay. This product's default is 700ms. */
export function Default() {
  return (
    <TooltipProvider delayDuration={700}>
      <div style={{ display: 'flex', gap: 40, padding: '72px 32px 32px', background: '#ffffff' }}>
        <Tooltip open>
          <TooltipTrigger asChild>
            <button style={{ height: 32, padding: '0 12px', border: '1px solid #DFE5ED', borderRadius: 4, background: '#fff', font: '400 13px/1 system-ui, sans-serif', color: '#364658' }}>
              Copy ID
            </button>
          </TooltipTrigger>
          <TooltipContent>Copy INC-32 to the clipboard</TooltipContent>
        </Tooltip>
      </div>
    </TooltipProvider>
  );
}
