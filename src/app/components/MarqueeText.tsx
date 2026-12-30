import { useLayoutEffect, useRef, useState } from 'react';
import { Tooltip, TooltipContent, TooltipTrigger } from './ui/tooltip';

/**
 * One line of text that truncates with "…" at rest. When it IS cut and the pointer is over it:
 * an instant tooltip shows the full text, and the text scrolls left in a continuous loop
 * (the text, a gap, the text again), so it can also be read in place. It stops and goes back
 * to "…" when the pointer leaves. Untruncated text behaves like a plain span.
 * Speed: SPEED px a second. Reduced motion: no scroll, tooltip only.
 */
const SPEED = 40;
const GAP = 32;

export function MarqueeText({ text, className = '', hover: hoverProp, tooltip = true }: {
  text: string;
  className?: string;
  /** Pass when a parent (e.g. the whole button) owns the hover. */
  hover?: boolean;
  tooltip?: boolean;
}) {
  const box = useRef<HTMLSpanElement>(null);
  const [own, setOwn] = useState(false);
  const [cut, setCut] = useState(false);
  const [w, setW] = useState(0);
  const hover = hoverProp ?? own;

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => {
      const probe = el.querySelector<HTMLElement>('[data-mq-probe]');
      const full = probe ? probe.scrollWidth : el.scrollWidth;
      setW(full);
      setCut(full > el.clientWidth + 1);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [text]);

  const moving = hover && cut;
  const body = (
    <span
      ref={box}
      data-mq-cut={cut ? "" : undefined}
      onMouseEnter={() => setOwn(true)}
      onMouseLeave={() => setOwn(false)}
      className={`relative block min-w-0 overflow-hidden whitespace-nowrap ${className}`}
    >
      {moving ? (
        <span
          className="mq-run inline-flex"
          style={{ ['--mq-shift' as string]: `-${w + GAP}px`, animationDuration: `${(w + GAP) / SPEED}s` }}
        >
          <span data-mq-probe="">{text}</span>
          <span aria-hidden="true" style={{ paddingLeft: GAP }}>{text}</span>
        </span>
      ) : (
        <span data-mq-probe="" className="block truncate">{text}</span>
      )}
    </span>
  );

  // The wrapper is always rendered: swapping it in only once the text is cut would remount the
  // span, and the size watcher would keep watching the old, detached one.
  if (!tooltip) return body;
  return (
    <Tooltip open={moving} delayDuration={0}>
      <TooltipTrigger asChild>{body}</TooltipTrigger>
      <TooltipContent side="top" className="text-wrap">{text}</TooltipContent>
    </Tooltip>
  );
}
