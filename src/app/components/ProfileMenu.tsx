/* The header avatar's profile popup (Zeni, 15 Oct 2026 — the "compact card" she picked):
 *   who you are (avatar · name · email · role and group)
 *   Theme — Light / Dark, ONLY on Dashboard screens: the Dashboard is the one module with a dark
 *           theme, so offering it anywhere else would promise something the page cannot do
 *   Switch to Support Portal — the requester's view of the default portal (#/portal)
 *   Sign out
 * Portalled to the body with fixed positioning, right-aligned under the avatar; Escape or a click
 * outside closes it. */
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeftRight, LogOut, Moon, Sun } from 'lucide-react';
import { toast } from 'sonner';
import { CURRENT_USER, CURRENT_USER_INITIALS, groupOfTechnician } from './technicianRoster';
import { store } from './dashboard/store.js';
import { useDashStore } from './dashboard/reactivity.js';
import { MONO_PAGES, setAppPalette, setAppTheme, useAppPalette, useAppTheme } from './appTheme';

const EMAIL = CURRENT_USER.toLowerCase().replace(/\s+/g, '.') + '@motadata.com';
const onHash = (f: () => void) => { window.addEventListener('hashchange', f); return () => window.removeEventListener('hashchange', f); };
const readHash = () => window.location.hash;

export function ProfileMenu() {
  useDashStore();
  const hash = useSyncExternalStore(onHash, readHash, readHash);
  const onDashboard = /^#\/dashboards?(\/|$)/.test(hash);
  const btn = useRef<HTMLButtonElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ top: number; right: number } | null>(null);

  const close = () => setPos(null);
  const toggle = () => {
    if (pos) return close();
    const r = btn.current!.getBoundingClientRect();
    setPos({ top: r.bottom + 8, right: Math.max(8, window.innerWidth - r.right) });
  };
  useEffect(() => {
    if (!pos) return;
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
    const down = (e: MouseEvent) => {
      const t = e.target as Node;
      if (!card.current?.contains(t) && !btn.current?.contains(t)) close();
    };
    addEventListener('keydown', key);
    addEventListener('mousedown', down);
    return () => { removeEventListener('keydown', key); removeEventListener('mousedown', down); };
  }, [pos]);

  /* Screens on the new palette have the product's own light / dark theme (appTheme); the Dashboard keeps its own. */
  const rethemed = MONO_PAGES.has(hash.slice(2).split('/')[0].split('?')[0]);
  const palette = useAppPalette();
  const onMono = rethemed && palette !== 'blue';
  const appTheme = useAppTheme();
  const theme = onMono ? appTheme : store.ui.theme === 'dark' ? 'dark' : 'light';
  /* On the Black theme one Mode switch drives everything, the Dashboard's own tokens included. */
  const setTheme = (t: 'light' | 'dark') => { if (onMono) { setAppTheme(t); store.ui.theme = t; } else store.ui.theme = t; };
  useEffect(() => { if (onMono && onDashboard && store.ui.theme !== appTheme) store.ui.theme = appTheme; }, [onMono, onDashboard, appTheme]);
  const row = 'flex w-full items-center gap-2.5 rounded px-3 py-2 text-left text-[13px] text-[color:var(--detail-text,#364658)] transition-colors hover:bg-[color:var(--dropdown-hover-background,#F5F7FA)]';

  return (
    <>
      <button
        ref={btn}
        onClick={toggle}
        title={CURRENT_USER}
        aria-haspopup="dialog"
        aria-expanded={!!pos}
        className="flex h-[32px] w-[32px] items-center justify-center rounded bg-[color:var(--avatar-technician-bg,#3D8BD0)] text-[11px] font-semibold text-[color:var(--on-fill,#fff)] hover:brightness-95"
      >
        {CURRENT_USER_INITIALS}
      </button>
      {pos && createPortal(
        <div
          ref={card}
          role="dialog"
          aria-label="Profile"
          style={{ top: pos.top, right: pos.right }}
          className="fixed z-[10060] w-[280px] overflow-hidden rounded-lg border border-[color:var(--detail-border,#E5E7EB)] bg-[color:var(--page-background-color,#fff)] shadow-[0_12px_32px_rgba(16,24,40,0.14)]"
        >
          <div className="flex items-start gap-3 px-4 py-3.5">
            <span className="flex size-10 flex-none items-center justify-center rounded bg-[color:var(--avatar-technician-bg,#3D8BD0)] text-[13px] font-semibold text-[color:var(--on-fill,#fff)]">{CURRENT_USER_INITIALS}</span>
            <div className="min-w-0">
              <div className="truncate text-[14px] font-semibold text-[color:var(--detail-text,#364658)]">{CURRENT_USER}</div>
              <div className="truncate text-[12px] text-[color:var(--detail-text-muted,#7B8FA5)]">{EMAIL}</div>
              <div className="truncate text-[12px] text-[color:var(--detail-text-muted,#7B8FA5)]">Technician · {groupOfTechnician(CURRENT_USER)}</div>
            </div>
          </div>

          {rethemed && (
            <div className="border-t border-[color:var(--detail-border-soft,#EEF2F6)] px-4 py-3">
              <div className="mb-1.5 text-[12px] text-[color:var(--detail-text-muted,#7B8FA5)]">Colour theme</div>
              <div className="pill-track w-full" role="radiogroup" aria-label="Colour theme" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', height: 'auto', gap: 2 }}>
                <button type="button" aria-pressed={palette === 'blue'} onClick={() => setAppPalette('blue')}>Blue</button>
                <button type="button" aria-pressed={palette === 'black'} onClick={() => setAppPalette('black')}>Black</button>
                <button type="button" aria-pressed={palette === 'black-final'} onClick={() => setAppPalette('black-final')}>Black Final</button>
                <button type="button" aria-pressed={palette === 'theme-final'} onClick={() => setAppPalette('theme-final')}>Theme Final</button>
              </div>
            </div>
          )}

          {(onDashboard || onMono) && (
            <div className="border-t border-[color:var(--detail-border-soft,#EEF2F6)] px-4 py-3">
              <div className="mb-1.5 text-[12px] text-[color:var(--detail-text-muted,#7B8FA5)]">Mode</div>
              <div className="pill-track w-full" role="radiogroup" aria-label="Theme">
                <button type="button" aria-pressed={theme === 'light'} onClick={() => setTheme('light')} className="inline-flex items-center justify-center gap-1.5">
                  <Sun size={14} /> Light
                </button>
                <button type="button" aria-pressed={theme === 'dark'} onClick={() => setTheme('dark')} className="inline-flex items-center justify-center gap-1.5">
                  <Moon size={14} /> Dark
                </button>
              </div>
            </div>
          )}

          <div className="border-t border-[color:var(--detail-border-soft,#EEF2F6)] p-1.5">
            <button className={row} onClick={() => { close(); window.location.hash = '#/portal'; }}>
              <ArrowLeftRight size={15} className="text-[color:var(--detail-text-secondary,#64748B)]" /> Switch to Support Portal
            </button>
          </div>
          <div className="border-t border-[color:var(--detail-border-soft,#EEF2F6)] p-1.5">
            <button className={row} onClick={() => { close(); toast('Sign out is not available in this prototype'); }}>
              <LogOut size={15} className="text-[color:var(--detail-text-secondary,#64748B)]" /> Sign out
            </button>
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}
