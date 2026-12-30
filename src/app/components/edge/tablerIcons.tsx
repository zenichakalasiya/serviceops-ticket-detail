/* Tabler icons (tabler.io/icons, MIT licence, v3.64) used by Admin › Edge Servers. Copied here as paths instead of adding the
 * package: node_modules in this project is linked to another checkout's store, so pnpm refuses to install into it.
 * Same props as lucide (size, className, strokeWidth), so shared components accept them. */
import type { CSSProperties } from 'react';

export interface TablerProps { size?: number; className?: string; strokeWidth?: number; style?: CSSProperties }
const make = (d: string[]) => function TablerIcon({ size = 16, className, strokeWidth = 1.75, style }: TablerProps) {
  return <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className} style={style}>{d.map((p, i) => <path key={i} d={p} />)}</svg>;
};
export type TablerIcon = ReturnType<typeof make>;

export const IconServer2 = make(["M3 7a3 3 0 0 1 3 -3h12a3 3 0 0 1 3 3v2a3 3 0 0 1 -3 3h-12a3 3 0 0 1 -3 -3v-2","M3 15a3 3 0 0 1 3 -3h12a3 3 0 0 1 3 3v2a3 3 0 0 1 -3 3h-12a3 3 0 0 1 -3 -3l0 -2","M7 8l0 .01","M7 16l0 .01","M11 8h6","M11 16h6"]);
export const IconRadar2 = make(["M11 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0","M15.51 15.56a5 5 0 1 0 -3.51 1.44","M18.832 17.86a9 9 0 1 0 -6.832 3.14","M12 12v9"]);
export const IconPlugConnected = make(["M7 12l5 5l-1.5 1.5a3.536 3.536 0 1 1 -5 -5l1.5 -1.5","M17 12l-5 -5l1.5 -1.5a3.536 3.536 0 1 1 5 5l-1.5 1.5","M3 21l2.5 -2.5","M18.5 5.5l2.5 -2.5","M10 11l-2 2","M13 14l-2 2"]);
export const IconPuzzle = make(["M4 7h3a1 1 0 0 0 1 -1v-1a2 2 0 0 1 4 0v1a1 1 0 0 0 1 1h3a1 1 0 0 1 1 1v3a1 1 0 0 0 1 1h1a2 2 0 0 1 0 4h-1a1 1 0 0 0 -1 1v3a1 1 0 0 1 -1 1h-3a1 1 0 0 1 -1 -1v-1a2 2 0 0 0 -4 0v1a1 1 0 0 1 -1 1h-3a1 1 0 0 1 -1 -1v-3a1 1 0 0 1 1 -1h1a2 2 0 0 0 0 -4h-1a1 1 0 0 1 -1 -1v-3a1 1 0 0 1 1 -1"]);
export const IconInfoCircle = make(["M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0","M12 9h.01","M11 12h1v4h1"]);
export const IconPencil = make(["M4 20h4l10.5 -10.5a2.828 2.828 0 1 0 -4 -4l-10.5 10.5v4","M13.5 6.5l4 4"]);
export const IconArchive = make(["M3 6a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2","M5 8v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-10","M10 12l4 0"]);
export const IconArrowBackUp = make(["M9 14l-4 -4l4 -4","M5 10h11a4 4 0 1 1 0 8h-1"]);
export const IconTrash = make(["M4 7l16 0","M10 11l0 6","M14 11l0 6","M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12","M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3"]);
export const IconDownload = make(["M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2 -2v-2","M7 11l5 5l5 -5","M12 4l0 12"]);
export const IconRefresh = make(["M20 11a8.1 8.1 0 0 0 -15.5 -2m-.5 -4v4h4","M4 13a8.1 8.1 0 0 0 15.5 2m.5 4v-4h-4"]);
export const IconChevronDown = make(["M6 9l6 6l6 -6"]);
export const IconChevronRight = make(["M9 6l6 6l-6 6"]);
export const IconX = make(["M18 6l-12 12","M6 6l12 12"]);
export const IconArrowLeft = make(["M5 12l14 0","M5 12l6 6","M5 12l6 -6"]);
export const IconLock = make(["M5 13a2 2 0 0 1 2 -2h10a2 2 0 0 1 2 2v6a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2v-6","M11 16a1 1 0 1 0 2 0a1 1 0 0 0 -2 0","M8 11v-4a4 4 0 1 1 8 0v4"]);
export const IconCircleArrowUp = make(["M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0","M12 8l-4 4","M12 8v8","M16 12l-4 -4"]);
export const IconAlertTriangle = make(["M12 9v4","M10.363 3.591l-8.106 13.534a1.914 1.914 0 0 0 1.636 2.871h16.214a1.914 1.914 0 0 0 1.636 -2.87l-8.106 -13.536a1.914 1.914 0 0 0 -3.274 0","M12 16h.01"]);
export const IconPlayerStop = make(["M5 7a2 2 0 0 1 2 -2h10a2 2 0 0 1 2 2v10a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2l0 -10"]);
export const IconPlayerPlay = make(["M7 4v16l13 -8l-13 -8"]);
export const IconEye = make(["M10 12a2 2 0 1 0 4 0a2 2 0 0 0 -4 0","M21 12c-2.4 4 -5.4 6 -9 6c-3.6 0 -6.6 -2 -9 -6c2.4 -4 5.4 -6 9 -6c3.6 0 6.6 2 9 6"]);
export const IconPower = make(["M7 6a7.75 7.75 0 1 0 10 0","M12 4l0 8"]);
export const IconFileText = make(["M14 3v4a1 1 0 0 0 1 1h4","M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2","M9 9l1 0","M9 13l6 0","M9 17l6 0"]);
export const IconExternalLink = make(["M12 6h-6a2 2 0 0 0 -2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-6","M11 13l9 -9","M15 4h5v5"]);
export const IconCheck = make(["M5 12l5 5l10 -10"]);
export const IconCloud = make(["M6.657 18c-2.572 0 -4.657 -2.007 -4.657 -4.483c0 -2.475 2.085 -4.482 4.657 -4.482c.393 -1.762 1.794 -3.2 3.675 -3.773c1.88 -.572 3.956 -.193 5.444 1c1.488 1.19 2.162 3.007 1.77 4.769h.99c1.913 0 3.464 1.56 3.464 3.486c0 1.927 -1.551 3.487 -3.465 3.487h-11.878"]);
export const IconServerCog = make(["M3 7a3 3 0 0 1 3 -3h12a3 3 0 0 1 3 3v2a3 3 0 0 1 -3 3h-12a3 3 0 0 1 -3 -3v-2","M12 20h-6a3 3 0 0 1 -3 -3v-2a3 3 0 0 1 3 -3h10.5","M16 18a2 2 0 1 0 4 0a2 2 0 1 0 -4 0","M18 14.5v1.5","M18 20v1.5","M21.032 16.25l-1.299 .75","M16.27 19l-1.3 .75","M14.97 16.25l1.3 .75","M19.733 19l1.3 .75","M7 8v.01","M7 16v.01"]);
export const IconNetwork = make(["M6 9a6 6 0 1 0 12 0a6 6 0 0 0 -12 0","M12 3c1.333 .333 2 2.333 2 6s-.667 5.667 -2 6","M12 3c-1.333 .333 -2 2.333 -2 6s.667 5.667 2 6","M6 9h12","M3 20h7","M14 20h7","M10 20a2 2 0 1 0 4 0a2 2 0 0 0 -4 0","M12 15v3"]);
export const IconDatabase = make(["M4 6a8 3 0 1 0 16 0a8 3 0 1 0 -16 0","M4 6v6a8 3 0 0 0 16 0v-6","M4 12v6a8 3 0 0 0 16 0v-6"]);
export const IconCircleCheck = make(["M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0","M9 12l2 2l4 -4"]);
export const IconCircleX = make(["M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0","M10 10l4 4m0 -4l-4 4"]);
export const IconLoader2 = make(["M12 3a9 9 0 1 0 9 9"]);
export const IconRotateClockwise = make(["M4.05 11a8 8 0 1 1 .5 4m-.5 5v-5h5"]);
