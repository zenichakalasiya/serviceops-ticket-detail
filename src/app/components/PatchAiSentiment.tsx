import { useLayoutEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronUp, ExternalLink, RotateCw} from 'lucide-react';
import { toast } from 'sonner';

/* AI Sentiment Analysis — Patch Overview. What admins across the web are saying about this patch:
   a verdict, a two-line summary, and the known issues sorted by mentions. Three issues show; "Show N
   more issues" drops away and the list grows into a taller box that scrolls with NO visible scrollbar —
   a soft fade at the bottom edge is what tells you there is more. Data is FINAL demo copy (Zeni). */

type Issue = { title: string; sev: 'high' | 'med' | 'low'; scope: string; mentions: number; workaround?: string; vendor?: boolean };

const ISSUES: Issue[] = [
  { title: 'VPN connections fail after install', sev: 'high', scope: 'Windows 11 23H2', mentions: 64, vendor: true, workaround: 'Apply out-of-band update KB5037853, or uninstall KB5036894 on affected devices.' },
  { title: 'Start menu and taskbar unresponsive after restart', sev: 'high', scope: 'Windows 11 23H2', mentions: 23 },
  { title: 'Remote Desktop sessions disconnect intermittently', sev: 'med', scope: 'Windows 11 23H2 · RDP clients', mentions: 18, workaround: 'Disable UDP transport for RDP through Group Policy until a fix ships.' },
  { title: 'BitLocker recovery screen on first boot', sev: 'high', scope: 'Devices with TPM 1.2', mentions: 16, vendor: true, workaround: 'Suspend BitLocker before installing, then resume after the restart.' },
  { title: 'Install fails with error 0x800f0922', sev: 'med', scope: 'Windows 11 22H2', mentions: 14, workaround: 'Increase the System Reserved partition to at least 250 MB and retry.' },
  { title: 'Network printers go offline', sev: 'med', scope: 'Print servers', mentions: 12, workaround: 'Restart the Print Spooler service or re-add the printer by IP.' },
  { title: 'Slow sign-in on domain-joined devices', sev: 'med', scope: 'Hybrid Azure AD', mentions: 11 },
  { title: 'Wi-Fi drops after waking from sleep', sev: 'med', scope: 'Intel AX2xx adapters', mentions: 9, workaround: 'Update the Intel wireless driver to 23.40 or later.' },
  { title: 'Outlook search returns no results', sev: 'low', scope: 'Microsoft 365 Apps', mentions: 8, workaround: 'Rebuild the Windows Search index.' },
  { title: 'Dual monitors flicker on docking stations', sev: 'low', scope: 'USB-C docks', mentions: 7 },
  { title: 'Windows Hello face sign-in stops working', sev: 'low', scope: 'Windows 11 23H2', mentions: 6, workaround: 'Remove and set up the face profile again.' },
  { title: 'File Explorer crashes when opening network shares', sev: 'med', scope: 'SMB shares', mentions: 6 },
  { title: 'Teams audio cuts out during calls', sev: 'low', scope: 'New Teams client', mentions: 5 },
  { title: 'Defender scans take longer than usual', sev: 'low', scope: 'Microsoft Defender', mentions: 4 },
  { title: 'Update shows as pending after a successful install', sev: 'low', scope: 'WSUS clients', mentions: 3, workaround: 'Run a detection cycle from the WSUS console.' },
];

const SEV_DOT: Record<Issue['sev'], string> = {
  high: 'bg-[color:var(--red-60,#DC2626)]',
  med: 'bg-[color:var(--orange-50,#F58518)]',
  low: 'bg-[color:var(--yellow-50,#EAB308)]',
};

const NEUTRAL = 'text-[color:var(--detail-text,#364658)]';

const SOURCES = [
  { name: 'Reddit r/sysadmin', n: 38 },
  { name: 'Microsoft Tech Community', n: 21 },
];

export function PatchAiSentiment() {
  const [open, setOpen] = useState(true);
  const [all, setAll] = useState(false);
  const [atEnd, setAtEnd] = useState(false);
  const [spin, setSpin] = useState(false);
  // Scroll-hint versions to compare (Zeni): S1 peek · S2 counter line · S3 inner shadow · S4 nudge on open.
  const hint = 's3' as 's1' | 's2' | 's3' | 's4'; // S3 FINAL (Zeni, 10 Dec 2026): half of the 6th row + inner bottom shadow. S1/S2/S4 stay built.
  const boxRef = useRef<HTMLDivElement>(null);
  const [boxH, setBoxH] = useState<number | undefined>();
  const [seen, setSeen] = useState(5);
  // Height = 5 full rows (S2, S4) or 5 rows + half of the 6th (S1, S3: the cut-off row says 'there is more').
  useLayoutEffect(() => {
    const el = boxRef.current; if (!all || !el) { setBoxH(undefined); return; }
    const rows = Array.from(el.children) as HTMLElement[];
    const five = rows.slice(0, 5).reduce((s, r) => s + r.offsetHeight, 0);
    setBoxH(hint === 's1' || hint === 's3' ? five + Math.round((rows[5]?.offsetHeight ?? 0) / 2) : five);
    el.scrollTop = 0; setAtEnd(false); setSeen(5);
    if (hint === 's4') { const t1 = setTimeout(() => el.scrollTo({ top: 28, behavior: 'smooth' }), 250); const t2 = setTimeout(() => el.scrollTo({ top: 0, behavior: 'smooth' }), 750); return () => { clearTimeout(t1); clearTimeout(t2); }; }
  }, [all, hint]);
  const withWorkaround = ISSUES.filter((i) => i.workaround).length;
  const shown = all ? ISSUES : ISSUES.slice(0, 3);

  const refresh = () => {
    setSpin(true);
    setTimeout(() => { setSpin(false); toast.success('Sentiment analysis refreshed'); }, 900);
  };

  return (
    <div className="relative mb-6 rounded-lg border border-[color:var(--detail-border,#DFE5ED)]">
      {/* Same 3% gradient layer as the Request page's AI Summary */}
      <div className="pointer-events-none absolute inset-0 rounded-lg" style={{ opacity: 0.03, background: 'linear-gradient(90deg, var(--pal-blue-30,#4CB1FE) 0%, var(--pal-purple-70,#731EFB) 24.52%, var(--pal-purple-70,#F911E3) 100%)' }} />
      <div className="relative flex w-full items-center justify-between px-6 py-3">
        <div className="flex cursor-pointer items-center gap-2" onClick={() => setOpen((v) => !v)}>
          <svg width="18" height="18" viewBox="0 0 20 20" style={{ flexShrink: 0 }}>
            <defs>
              <linearGradient id="sentiment-sparkle" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="var(--pal-blue-30,#4CB1FE)" />
                <stop offset="20.44%" stopColor="var(--pal-purple-70,#731EFB)" />
                <stop offset="99.68%" stopColor="var(--pal-purple-70,#F911E3)" />
              </linearGradient>
            </defs>
                        <path fill="url(#sentiment-sparkle)" d="M15,5h.83v.83c0,.46.37.83.83.83.46,0,.83-.37.83-.83v-.83h.83c.46,0,.83-.37.83-.83,0-.46-.37-.83-.83-.83h-.83v-.83c0-.46-.37-.83-.83-.83-.46,0-.83.37-.83.83v.83h-.83c-.46,0-.83.37-.83.83,0,.46.37.83.83.83ZM18.97,9.33l-.06-.08-.07-.08c-.16-.18-.37-.3-.6-.37h-.01s-5.11-1.32-5.11-1.32c-.14-.04-.28-.11-.38-.22-.11-.11-.18-.24-.22-.38l-1.32-5.11v-.02s-.04-.1-.04-.1c-.08-.22-.23-.42-.42-.56-.22-.16-.48-.25-.76-.25-.24,0-.47.07-.67.2l-.08.06c-.22.16-.37.4-.45.66v.02s-1.32,5.11-1.32,5.11c-.04.14-.11.28-.22.38-.08.08-.17.14-.28.18l-.11.04-5.11,1.32s-.01,0-.02,0c-.23.06-.43.19-.59.37l-.07.08c-.14.19-.23.42-.25.65v.1s0,.1,0,.1c.02.24.1.46.25.65.16.22.39.37.66.45,0,0,.01,0,.02,0l5.11,1.32c.14.04.28.11.38.22.11.11.18.24.22.38l1.32,5.11s0,.01,0,.02c.07.26.23.49.45.66.22.16.48.25.76.25.27,0,.54-.09.75-.25.22-.16.37-.4.45-.66,0,0,0-.01,0-.02l1.32-5.11c.04-.14.11-.28.22-.38.11-.11.24-.18.38-.22l5.11-1.32h.01c.26-.08.5-.23.66-.45.17-.22.25-.48.25-.76,0-.24-.07-.47-.2-.67ZM12.71,10.91c-.43.11-.83.34-1.14.65-.32.32-.54.71-.65,1.14l-.91,3.54-.91-3.54c-.11-.43-.34-.83-.65-1.14-.32-.32-.71-.54-1.14-.65l-3.54-.91,3.54-.91c.43-.11.83-.34,1.14-.65.32-.32.54-.71.65-1.14l.91-3.54.91,3.54.05.16c.12.37.33.71.61.98.32.32.71.54,1.14.65l3.54.91-3.54.91ZM4.25,14.17h-.09c0-.46-.37-.84-.83-.84-.46,0-.83.37-.83.83h-.08c-.42.05-.75.4-.75.83s.33.79.75.83h.08s0,.09,0,.09c.04.42.4.75.83.75.43,0,.79-.33.83-.75v-.08s.09,0,.09,0c.42-.04.75-.4.75-.83s-.33-.79-.75-.83Z"/>
          </svg>
          <span className="text-[14px] font-semibold text-[color:var(--detail-text,#364658)]">AI Sentiment Analysis</span>
          <span className="inline-flex items-center rounded-sm bg-[color:var(--red-10,#FDECEC)] px-1.5 py-0.5 text-[11px] font-medium text-[color:var(--detail-tag-danger-text,#B42318)]">Negative</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-[11px] text-[color:var(--detail-text-faint,#9CA3AF)]">Analyzed 2h ago</span>
          <button onClick={refresh} title="Refresh analysis" className="flex size-6 items-center justify-center rounded text-[color:var(--detail-text-faint,#9CA3AF)] hover:bg-[color:var(--dropdown-hover-background,#F3F4F6)]">
            <RotateCw size={14} className={spin ? 'animate-spin' : ''} />
          </button>
          <button onClick={() => setOpen((v) => !v)} title={open ? 'Collapse' : 'Expand'} className="flex size-6 items-center justify-center rounded text-[color:var(--detail-text-faint,#9CA3AF)] hover:bg-[color:var(--dropdown-hover-background,#F3F4F6)]">
            {open ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="relative z-10 px-6 pb-4 pt-2">
          <p className="mb-4 text-[13px] leading-relaxed text-[color:var(--detail-text,#364658)]">
            Admins report broad VPN breakage after installing this cumulative update, and several threads describe an unresponsive Start menu after the first restart. Most recommend holding the rollout until the out-of-band fix is approved.
          </p>

          {/* Microsoft's own known-issues page: dotted underline in the heading's colour at rest; blue text, icon and solid underline on hover. */}
          <a
            href="https://learn.microsoft.com/en-us/windows/release-health/status-windows-11-23h2"
            target="_blank"
            rel="noreferrer"
            className="group mb-2 inline-flex items-center gap-1 text-[11px] font-semibold text-[color:var(--detail-text-muted,#7B8FA5)] underline decoration-dotted underline-offset-[3px] hover:text-[color:var(--page-link-color,#3D8BD0)] hover:decoration-solid"
          >
            KNOWN ISSUES BY MICROSOFT
            <ExternalLink size={11} className="shrink-0" />
          </a>

          <div className="relative overflow-hidden rounded-lg border border-[color:var(--detail-border,#DFE5ED)] bg-[color:var(--page-background-color,#fff)]">
            <div
              ref={boxRef}
              className={all ? 'scrollbar-hide overflow-y-auto' : ''}
              style={all && boxH ? { maxHeight: boxH } : undefined}
              onScroll={(e) => { const el = e.currentTarget; setAtEnd(el.scrollTop + el.clientHeight >= el.scrollHeight - 4); const rows = Array.from(el.children) as HTMLElement[]; setSeen(rows.filter((r) => r.offsetTop + r.offsetHeight <= el.scrollTop + el.clientHeight + 2).length); }}
            >
              {shown.map((i) => (
                <div key={i.title} className="flex gap-3 border-b border-[color:var(--detail-border-soft,#F1F3F5)] px-4 py-3 last:border-b-0">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                      <span className="text-[13px] font-medium text-[color:var(--detail-text,#364658)]">{i.title}</span>
                      <span className="ml-auto whitespace-nowrap text-[12px] text-[color:var(--detail-text-muted,#7B8FA5)]">
                        {i.scope} · {i.mentions} mentions{i.vendor && <> · <span className={NEUTRAL}>Vendor acknowledged</span></>}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            {all && !atEnd && hint === 's3' && (
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-4 shadow-[inset_0_-10px_10px_-8px_rgba(16,24,40,0.18)]" />
            )}
            {all && !atEnd && hint !== 's3' && (
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[color:var(--page-background-color,#fff)] to-transparent" />
            )}
          </div>
          {all && hint === 's2' && (
            <div className="mt-1.5 text-[11px] text-[color:var(--detail-text-muted,#7B8FA5)]">
              Showing {Math.min(seen, ISSUES.length)} of {ISSUES.length}{!atEnd && <> · scroll for more ↓</>}
            </div>
          )}

          <div className="mt-2 flex items-center justify-between gap-4">
          <button
            onClick={() => { setAll((v) => !v); setAtEnd(false); }}
            className="-ml-1 inline-flex shrink-0 items-center gap-1 rounded px-1 py-0.5 text-[12px] font-medium text-[color:var(--page-link-color,#3D8BD0)] hover:bg-[color:var(--dropdown-hover-background,#F3F4F6)]"
          >
            {all ? <>Show less <ChevronUp size={14} /></> : <>Show {ISSUES.length - 3} more issues <ChevronDown size={14} /></>}
          </button>

          <div className="text-right text-[11px] text-[color:var(--detail-text-faint,#9CA3AF)]">
            Generated by AI from 87 discussions on{' '}
            {SOURCES.map((s) => (<span key={s.name}><span className={NEUTRAL}>{s.name}</span> ({s.n}){' '}</span>))}
            <span className={NEUTRAL}>+3 more</span> · 10/12/2026 14:31
          </div>
          </div>
        </div>
      )}
    </div>
  );
}
