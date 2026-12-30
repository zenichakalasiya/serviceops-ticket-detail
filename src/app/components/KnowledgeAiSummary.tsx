import { useState } from 'react';
import { Sparkles, ChevronDown, ChevronUp, RefreshCw } from 'lucide-react';
import { Tooltip, TooltipTrigger, TooltipContent } from './ui/tooltip';

/* AI summary at the top of a knowledge article, technician view only.
 *
 * A requester wants the article; a technician also has to judge whether it can be TRUSTED — is it
 * approved, is anyone scheduled to re-verify it, what do readers say, what does it affect. Those
 * answers are otherwise scattered across the tab strip, the right rail and the schedule popup, so
 * this block states them once and makes each one a link to where it lives. */

export function KnowledgeAiSummary({
  summary,
  context,
  points = [],
  generatedBy = 'ServiceOps AI',
  onDemand = false,
}: {
  /** What the article says, in one or two paragraphs — enough to act on without opening it. */
  summary: string[];
  /** How the article is doing — status, folder, readership, feedback. */
  context?: string;
  points?: string[];
  generatedBy?: string;
  /** Requester view: nothing is generated up front — a "Summarise KB" button does it on
   *  demand, and only then does the card show content + the regenerate icon. */
  onDemand?: boolean;
}) {
  const [open, setOpen] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [generated, setGenerated] = useState(!onDemand);
  const generate = () => {
    setRefreshing(true);
    setTimeout(() => { setRefreshing(false); setGenerated(true); setOpen(true); }, 1600);
  };

  return (
    <div
      data-ai-card="" className="rounded-xl border border-[color:var(--ai-summary-border,#E7E1F7)]"
      style={{ background: 'var(--ai-summary-bg, linear-gradient(118deg, #FCFBFF 0%, var(--purple-05,#F6F3FE) 55%, var(--magenta-05,#FCF3FA) 100%))' }}
    >
      <div className="flex items-center gap-2 px-4 py-3">
        <Sparkles size={16} className="flex-shrink-0 text-[color:var(--purple-60,#8B5CF6)]" />
        <span className="text-[13px] font-semibold text-[color:var(--detail-text,#364658)]">
          {refreshing ? 'Generating summary…' : 'AI Summary'}
        </span>
        <div className="ml-auto flex items-center gap-1">
          {!generated ? (
            <button
              onClick={generate}
              disabled={refreshing}
              className="flex items-center gap-1.5 rounded px-3 py-1.5 text-xs font-medium text-[color:var(--detail-text,#364658)] transition-opacity hover:opacity-80 disabled:opacity-60"
              style={{ background: 'linear-gradient(90deg, rgba(76, 177, 254, 0.12) 0%, rgba(115, 30, 251, 0.12) 41.49%, rgba(249, 17, 227, 0.12) 100%), var(--page-background-color,#fff)' }}
            >
              {refreshing ? 'Summarising…' : 'Summarise KB'}
            </button>
          ) : (
            <>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    onClick={generate}
                    disabled={refreshing}
                    className="flex size-7 items-center justify-center rounded transition-colors hover:bg-[color:var(--page-background-color,#fff)]/70"
                  >
                    <RefreshCw size={13} className={`text-[color:var(--detail-text-muted,#7B8FA5)] ${refreshing ? 'animate-spin' : ''}`} />
                  </button>
                </TooltipTrigger>
                <TooltipContent>Regenerate</TooltipContent>
              </Tooltip>
              <button
                onClick={() => setOpen(!open)}
                className="flex size-7 items-center justify-center rounded transition-colors hover:bg-[color:var(--page-background-color,#fff)]/70"
              >
                {open ? <ChevronUp size={15} className="text-[color:var(--detail-text-muted,#7B8FA5)]" /> : <ChevronDown size={15} className="text-[color:var(--detail-text-muted,#7B8FA5)]" />}
              </button>
            </>
          )}
        </div>
      </div>

      {open && generated && (
        <div className="px-4 pb-4">
          <div className="space-y-2.5">
            {summary.map((para, i) => (
              <p key={i} className="text-[13px] leading-relaxed text-[color:var(--detail-text,#364658)]">{para}</p>
            ))}
            {context && <p className="text-[13px] leading-relaxed text-[color:var(--detail-text-muted,#7B8FA5)]">{context}</p>}
          </div>

          {points.length > 0 && (
            <>
              <div className="mt-3 text-[11px] font-semibold uppercase tracking-[0.04em] text-[color:var(--detail-text-muted,#7B8FA5)]">Key points</div>
              <ul className="mt-1.5 space-y-1.5">
                {points.map((p, i) => (
                  <li key={i} className="flex items-start gap-2 text-[13px] leading-relaxed text-[color:var(--detail-text,#364658)]">
                    <span className="mt-[7px] size-1 flex-shrink-0 rounded-full bg-[color:var(--purple-60-fill,#8B5CF6)]" />
                    <span className="min-w-0">{p}</span>
                  </li>
                ))}
              </ul>
            </>
          )}

          <div className="mt-3 text-[11px] text-[color:var(--detail-text-faint,#A7B0BD)]">Generated by {generatedBy}</div>
        </div>
      )}
    </div>
  );
}
