/* ── Release listing ─────────────────────────────────────────────────────────
   The Change listing recipe cloned onto the Release queue: the shared listing chrome
   with all five layouts — List, List + KPI, Kanban, Dashboard and Calendar. The queue
   is the REAL mockReleases pool mapped onto the Ticket shape the grid renders
   (status/priority translated, a shared go-live window as the calendar axis); the
   original Release rides in a lookup so every click opens the real ReleaseDrawer.
   File-per-module clone, per the project rule — divergence here can never break Changes. */
import { useState, useEffect, useRef } from 'react';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { Toolbar } from './Toolbar';
import { TicketTable, useOpenFromUrl } from './TicketTable';
import { ArrowDown, ArrowLeft, ArrowUp, ChevronRight, ChevronUp, X } from 'lucide-react';

import { TicketStatsRow } from './TicketStatsRow';
import { TicketGridToolbar } from './TicketGridToolbar';
import { TicketViewsSidebar, getDefaultView, type TicketView } from './TicketViewsPanel';
import { applyFilters, type FilterRule } from './TicketFilterBar';
import { DEFAULT_CARD_FIELDS, TicketKanban, type KanbanGroup } from './TicketKanban';
import { TicketDashboardView } from './TicketDashboardView';
import { TicketCalendarView } from './TicketCalendarView';
import { TicketGanttView } from './TicketGanttView';
import { releaseDowntimeOf, releaseImpactOf, releaseRolloutOf, releaseRolloutPlanOf, releaseScheduleOf, mockReleases, type Release } from './ReleaseListPage';
import { CURRENT_USER, CURRENT_USER_INITIALS } from './technicianRoster';
import { Pagination } from './Pagination';
import { useDrawerStack } from './DrawerStack';
import { TicketDrawer } from './upstream/TicketDrawer';

// The Ticket shape stays canonical — imported, never re-declared, so the bench and the
// real listing can never drift apart on what a request IS.
import type { Ticket } from './TicketListPage';
import { dateOf, initialsOf, str, useCreatedRecords, type CreatedRecord } from './createFormStore';


/* A drill-down REPLACES the listing's own header rather than stacking on top of it. Arriving
   from a dashboard tile, the answer to "what am I looking at" is the tile — not "All Requests",
   not the queue-wide KPI strip, and not the AI grouping banner, all of which describe the whole
   queue and quietly contradict a filtered list. So this occupies the title row: the parent crumb
   doubles as the way back, the tile's own words become the page title, and the count says how
   much of the queue survived the filter. */
function DrillCrumb({
  label,
  shown,
  total,
  onBack,
}: {
  label: string;
  shown: number;
  total: number;
  onBack: () => void;
}) {
  return (
    <div className="bg-[color:var(--page-background-color,#fff)]">
      <div className="flex items-center gap-2.5 px-6 py-3">
        <button
          onClick={onBack}
          title="Back to the dashboard"
          className="group inline-flex h-8 flex-shrink-0 items-center gap-1.5 rounded px-2.5 text-[13px] font-medium text-[color:var(--page-link-color,#3D8BD0)] transition-colors hover:bg-[color:var(--detail-pill-bg,#EBF5FF)] hover:text-[color:var(--page-link-color,#2F7AB8)]"
        >
          <ArrowLeft size={15} className="flex-shrink-0 transition-transform group-hover:-translate-x-0.5" />
          Dashboard
        </button>
        <ChevronRight size={16} className="flex-shrink-0 text-[color:var(--input-placeholder-color,#CBD5E1)]" />
        <h1 className="truncate text-[17px] font-semibold text-[color:var(--page-text-color,#1E293B)]">{label}</h1>
        <span className="h-4 w-px flex-shrink-0 bg-[color:var(--neutral-lighter,#E5E7EB)]" />
        <span className="flex-shrink-0 text-[12px] text-[color:var(--detail-text-muted,#7B8FA5)]">
          <span className="font-medium tabular-nums text-[color:var(--detail-text,#364658)]">{shown}</span> of {total} releases
        </span>
      </div>
    </div>
  );
}

/* The queue: mockReleases mapped onto the Ticket shape the shared chrome renders, with
   the ORIGINAL Release kept aside so clicks open the real ReleaseDrawer. Go-live windows
   come from the shared schedule helper — evenings and release weekends, not office hours. */
const RELEASE_STATUS = (st: string): Ticket['status'] =>
  /cancel/i.test(st)
    ? 'Cancelled'
    : /pending|approval/i.test(st)
      ? 'Pending'
      : /progress|build|testing|deployment/i.test(st)
        ? 'In Progress'
        : /closed|completed/i.test(st)
          ? 'Completed'
          : 'Open';
const RELEASE_PRIORITY = (pr: string): Ticket['priority'] =>
  /p1|urgent/i.test(pr) ? 'Urgent' : /high|p2/i.test(pr) ? 'High' : /low|p4/i.test(pr) ? 'Low' : 'Medium';
/** One release as a queue row — the mock releases and ones created this session alike.
 *  `i` is its place in the mock pool (-1 for a created release); `window` is the window the
 *  Create Release page set, which wins over the schedule helper's. */
const releaseRow = (c: Release, i: number, window?: { start: Date; end: Date }): Ticket => {
    /* The planned go-live window comes from the shared schedule helper — one source
       of truth for the calendar grid, the rail and the tooltip. */
    const win = window ?? releaseScheduleOf(c);
    return {
      id: c.id,
      subject: c.subject,
      requester: c.requester,
      dueBy: win.start,
      dueEnd: win.end,
      windowNote: releaseImpactOf(c),
      rollout: { ...releaseRolloutOf(c), note: releaseRolloutPlanOf(c) },
      downtime: releaseDowntimeOf(c) ?? undefined,
      createdBy: c.createdDate,
      /* A slice of the queue belongs to the signed-in technician, so the "My …" views
         and the dashboard's My-view scope have something real to show. */
      assignedTo:
        i % 5 === 2
          ? { name: CURRENT_USER, initials: CURRENT_USER_INITIALS }
          : { name: c.assignee.name, initials: c.assignee.initials },
      status: RELEASE_STATUS(c.status),
      stageStatus: c.status,
      changeType: c.releaseType,
      changeRisk: c.releaseRisk,
      priority: RELEASE_PRIORITY(c.priority),
    } as Ticket;
};
const RELEASES: { rows: Ticket[]; byId: Map<string, Release> } = (() => {
  const byId = new Map<string, Release>();
  mockReleases.forEach((c) => byId.set(c.id, c));
  return { rows: mockReleases.map((c, i) => releaseRow(c, i)), byId };
})();

/** A release saved on the Create Release page (the 'release' keys in createFormSpecs). A new
 *  release starts at Submitted: Requested — the first stage of its lifecycle. */
const releaseFromForm = (r: CreatedRecord): { release: Release; window?: { start: Date; end: Date } } => {
  const v = r.values;
  const assignee = str(v.assignee, 'Unassigned');
  const start = dateOf(v.startDate), end = dateOf(v.endDate);
  return {
    release: {
      id: r.id,
      subject: str(v.subject),
      requester: str(v.requester),
      createdDate: r.createdAt,
      assignee: { name: assignee, initials: assignee === 'Unassigned' ? '' : initialsOf(assignee), color: 'var(--detail-accent,#3D8BD0)' },
      status: 'Submitted: Requested',
      priority: str(v.priority, 'Medium') as Release['priority'],
      releaseType: (str(v.releaseType) || null) as Release['releaseType'],
      releaseRisk: (str(v.risk) || null) as Release['releaseRisk'],
    },
    window: start && end ? { start, end } : undefined,
  };
};

export function ReleaseListingPage({ onNavigate }: { onNavigate?: (page: string) => void }) {
  const [tickets, setTickets] = useState<Ticket[]>(RELEASES.rows);
  /* Releases created on the Create Release page join the top of the queue (edits made in
     the grid stay — only rows the queue does not have yet are added). */
  const created = useCreatedRecords('release');
  const createdById = new Map(created.map((r) => [r.id, releaseFromForm(r).release]));
  useEffect(() => {
    setTickets((ts) => {
      const have = new Set(ts.map((t) => t.id));
      const fresh = created.filter((r) => !have.has(r.id)).map((r) => { const x = releaseFromForm(r); return releaseRow(x.release, -1, x.window); });
      return fresh.length ? [...fresh, ...ts] : ts;
    });
  }, [created]);
  // Assignee / Status / Priority are editable straight from the grid.
  const updateTicket = (id: string, patch: Partial<Ticket>) =>
    setTickets((ts) => ts.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  const [selectedTickets, setSelectedTickets] = useState<Set<string>>(new Set());
  const [currentPage, setCurrentPage] = useState(1);
  // While the grid is grouped it pages per group — the outer bar becomes a pinned summary.
  const [isGrouped, setIsGrouped] = useState(false);
  const [groupInfo, setGroupInfo] = useState<{ label: string; groups: number; total: number; list?: { key: string; count: number }[] } | null>(null);
  const [jumpOpen, setJumpOpen] = useState(false);
  const [jumpQuery, setJumpQuery] = useState('');
  const [clearGroupTick, setClearGroupTick] = useState(0);
  const [itemsPerPage, setItemsPerPage] = useState(25);
  /* Multi-column sort: an ORDERED chain, first entry wins ties-first. A bare header
     click cycles that column asc → desc → off, appending to the chain rather than
     replacing it, so sorting by assignee THEN priority is one click each. */
  const [sorts, setSorts] = useState<{ column: keyof Ticket; dir: 'asc' | 'desc' }[]>([]);
  const startView = getDefaultView('release');
  const [filterRules, setFilterRules] = useState<FilterRule[]>(
    () => startView?.rules.map((r, i) => ({ ...r, id: `view-${startView.name}-${i}` })) ?? [],
  );
  const [view, setView] = useState<'list' | 'list-kpi' | 'kanban' | 'dashboard' | 'calendar' | 'gantt'>('list-kpi');
  /* Set only when the list was reached by clicking something on the dashboard. It carries the
     trail back: what was clicked, and the filters that were in force before the drill. */
  const [drillFrom, setDrillFrom] = useState<{ label: string; rules: FilterRule[] } | null>(null);
  const backToDashboard = () => {
    if (drillFrom) setFilterRules(drillFrom.rules);
    setDrillFrom(null);
    setCurrentPage(1);
    setView('dashboard');
  };
  /* Dashboard scope. Lives here rather than in the dashboard because the toolbar owns the
     switch and the dashboard owns the charts. */
  const [dashScope, setDashScope] = useState<'all' | 'mine'>('all');
  const [kanbanGroup, setKanbanGroup] = useState<KanbanGroup>('status');
  const [kanbanSubGroup, setKanbanSubGroup] = useState<KanbanGroup | null>(null);
  // Extra fields on every kanban card, in the order the user added them.
  const [cardFields, setCardFields] = useState<string[]>(DEFAULT_CARD_FIELDS);
  const [kanbanLanes, setKanbanLanes] = useState<{ label: string; total: number; groups: number; list: { key: string; count: number }[] } | null>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const [stickyH, setStickyH] = useState(0);
  useEffect(() => {
    const el = stickyRef.current;
    if (!el) return;
    const measure = () => setStickyH(el.offsetHeight);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const sortColumn = sorts[0]?.column ?? null;
  const sortDirection = sorts[0]?.dir ?? 'asc';
  const [openTickets, setOpenTickets] = useState<Ticket[]>([]);
  const [activeTicketId, setActiveTicketId] = useState<string | null>(null);
  const [activeView, setActiveView] = useState(startView?.name ?? 'All Releases');
  const [viewsOpen, setViewsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Reset to first page when search query changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  const { open: openInStack } = useDrawerStack();

  const handleOpenTicket = (ticket: Ticket) => {
    // Every row is a release — open the real ReleaseDrawer with the original record.
    openInStack('release', ticket.id, ticket.subject, RELEASES.byId.get(ticket.id) ?? createdById.get(ticket.id) ?? ticket);
  };

  /* A row opened in a new browser tab lands here with ?open=<id>. */
  useOpenFromUrl(tickets, handleOpenTicket);

  const handleCloseDrawer = () => {
    setOpenTickets([]);
    setActiveTicketId(null);
  };

  const handleCloseTab = (ticketId: string) => {
    const newOpenTickets = openTickets.filter(t => t.id !== ticketId);
    setOpenTickets(newOpenTickets);
    
    // If closing active ticket, switch to another tab or close drawer
    if (activeTicketId === ticketId) {
      if (newOpenTickets.length > 0) {
        setActiveTicketId(newOpenTickets[newOpenTickets.length - 1].id);
      } else {
        setActiveTicketId(null);
      }
    }
  };

  const handleTabChange = (ticketId: string) => {
    setActiveTicketId(ticketId);
  };

  // Open a clicked relation (Problem / Change / Release / Asset …) as a new tab in the same drawer.
  const handleOpenRelation = (rel: { ticketId: string; subject: string; status: string; priority: string; assignedTo: { name: string } }) => {
    const mapStatus = (s: string): Ticket['status'] => {
      const v = (s || '').toLowerCase();
      if (v.includes('progress')) return 'In Progress';
      if (v.includes('resolved') || v.includes('complete')) return 'Completed';
      if (v.includes('pending')) return 'Pending';
      if (v.includes('closed')) return 'Closed';
      if (v.includes('cancel')) return 'Cancelled';
      return 'Open';
    };
    const mapPriority = (p: string): Ticket['priority'] => {
      const v = (p || '').toLowerCase();
      if (v.includes('urgent') || v === 'p1') return 'Urgent';
      if (v.includes('high') || v === 'p2') return 'High';
      if (v.includes('low') || v === 'p4') return 'Low';
      return 'Medium';
    };
    const name = rel.assignedTo?.name || 'Unassigned';
    handleOpenTicket({
      id: rel.ticketId,
      subject: rel.subject,
      requester: name,
      dueBy: new Date(),
      createdBy: new Date(),
      assignedTo: { name, initials: name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase() },
      status: mapStatus(rel.status),
      priority: mapPriority(rel.priority),
    });
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      const currentTicketIds = new Set(
        tickets.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage).map(t => t.id)
      );
      setSelectedTickets(currentTicketIds);
    } else {
      setSelectedTickets(new Set());
    }
  };

  const handleSelectTicket = (ticketId: string, checked: boolean) => {
    const newSelected = new Set(selectedTickets);
    if (checked) {
      newSelected.add(ticketId);
    } else {
      newSelected.delete(ticketId);
    }
    setSelectedTickets(newSelected);
  };

  /* `dir` comes from the column header menu ("Sort A → Z" / "Z → A"); a bare click on a
     sortable header still toggles. */
  const handleSort = (column: keyof Ticket, dir?: "asc" | "desc") => {
    setCurrentPage(1);
    setSorts((prev) => {
      const i = prev.findIndex((s) => s.column === column);
      // Menu picks an explicit direction: set it in place, or append the column.
      if (dir) {
        if (i < 0) return [...prev, { column, dir }];
        const next = [...prev];
        next[i] = { column, dir };
        return next;
      }
      if (i < 0) return [...prev, { column, dir: 'asc' }];
      if (prev[i].dir === 'asc') {
        const next = [...prev];
        next[i] = { column, dir: 'desc' };
        return next;
      }
      // Third click drops the column out of the chain — no dead end.
      return prev.filter((s) => s.column !== column);
    });
  };

  // Filter tickets based on search query
  let filteredTickets = tickets;
  if (searchQuery.trim()) {
    const query = searchQuery.toLowerCase().trim();
    filteredTickets = tickets.filter(ticket => {
      // Search by ticket ID
      if (ticket.id.toLowerCase().includes(query)) return true;
      // Search by subject
      if (ticket.subject.toLowerCase().includes(query)) return true;
      // Search by requester
      if (ticket.requester.toLowerCase().includes(query)) return true;
      // Search by assignee name
      if (ticket.assignedTo.name.toLowerCase().includes(query)) return true;
      // Search by status
      if (ticket.status.toLowerCase().includes(query)) return true;
      // Search by priority
      if (ticket.priority.toLowerCase().includes(query)) return true;
      return false;
    });
  }

  filteredTickets = applyFilters(filteredTickets, filterRules);

  // Sort tickets
  let sortedTickets = [...filteredTickets];
  if (sorts.length) {
    sortedTickets.sort((a, b) => {
      for (const { column, dir } of sorts) {
        let aVal: any = a[column];
        let bVal: any = b[column];
        if (column === 'assignedTo') {
          aVal = (a.assignedTo as any).name;
          bVal = (b.assignedTo as any).name;
        }
        let cmp = 0;
        if (aVal instanceof Date && bVal instanceof Date) cmp = aVal.getTime() - bVal.getTime();
        else if (typeof aVal === 'string' && typeof bVal === 'string') cmp = aVal.localeCompare(bVal);
        else if (typeof aVal === 'number' && typeof bVal === 'number') cmp = aVal - bVal;
        if (cmp !== 0) return dir === 'asc' ? cmp : -cmp;
      }
      return 0;
    });
  }

  // Paginate
  const totalPages = Math.ceil(sortedTickets.length / itemsPerPage);
  const paginatedTickets = sortedTickets.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const currentPageTickets = paginatedTickets.map(t => t.id);
  const allCurrentPageSelected = currentPageTickets.every(id => selectedTickets.has(id)) && currentPageTickets.length > 0;

  return (
    <div className="flex h-screen bg-[color:var(--detail-surface,#f9fafb)]">
      <Sidebar activePage="release" onNavigate={onNavigate} />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header selectedCount={selectedTickets.size} />
        <div className="flex min-h-0 flex-1 overflow-hidden">
          {/* Its toggle lives in the header a drill-down replaces, so the rail steps aside too
              rather than sitting there unclosable. `viewsOpen` is untouched — going back
              restores it exactly as it was. */}
          {viewsOpen && !drillFrom && (
            <TicketViewsSidebar
              store="release"
              active={activeView}
              onSelect={(v: TicketView) => {
                setActiveView(v.name);
                setFilterRules(v.rules.map((r, i) => ({ ...r, id: `view-${v.name}-${i}` })));
                setCurrentPage(1);
                // Picking a view is a fresh start — the dashboard trail no longer applies.
                setDrillFrom(null);
              }}
            />
          )}
          <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {drillFrom ? (
          <DrillCrumb
            label={drillFrom.label}
            shown={sortedTickets.length}
            total={tickets.length}
            onBack={backToDashboard}
          />
        ) : (
          <Toolbar
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            activeView={activeView}
            viewsOpen={viewsOpen}
            onToggleViews={() => setViewsOpen((v) => !v)}
          />
        )}
        <main className="flex-1 overflow-hidden flex flex-col">
          <div
            className={`flex-1 bg-[color:var(--page-background-color,#fff)] min-h-0 ${
              view === 'kanban' || view === 'calendar' || view === 'gantt' ? 'flex flex-col overflow-hidden' : 'overflow-auto [scrollbar-gutter:stable]'
            }`}
            style={{ ['--tb' as any]: `${stickyH}px` }}
          >
          <div className="sticky left-0 bg-[color:var(--page-background-color,#fff)] pt-0.5">
          {/* Both of these speak for the WHOLE queue, so a drill-down hides them — leaving one
              screen that is only ever about the thing the user clicked. */}
          {view === 'list-kpi' && !drillFrom && (
            <TicketStatsRow
              noun="release"
              tickets={tickets}
              rules={filterRules}
              onApplyFilter={(r) => { setFilterRules(r); setCurrentPage(1); }}
            />
          )}
          {/* The AI grouping banner is about triaging a QUEUE — on a calendar its four
              clusters have no place to land, and it eats the height the month grid
              needs. Hidden there, kept everywhere else. */}
          </div>
          <div ref={stickyRef} className="sticky left-0 top-0 z-[45] bg-[color:var(--page-background-color,#fff)] pt-0.5">
          <TicketGridToolbar
            noun="release"
            viewsStore="release"
            searchQuery={searchQuery}
            setSearchQuery={(v) => { setSearchQuery(v); setCurrentPage(1); }}
            rules={filterRules}
            setRules={(r) => { setFilterRules(r); setCurrentPage(1); }}
            sorts={sorts}
            onSort={handleSort}
            onClearSorts={() => setSorts([])}
            activeView={activeView}
            onViewSaved={(v: TicketView) => setActiveView(v.name)}
            onRemoveSort={(column) => setSorts((prev) => prev.filter((s) => s.column !== column))}
            onReorderSorts={(order) =>
              setSorts((prev) => order.map((c) => prev.find((s) => s.column === c)!).filter(Boolean))
            }
            listGroupLabel={isGrouped ? groupInfo?.label ?? null : null}
            view={view}
            setView={(v) => {
              /* Reaching the dashboard by the view switcher has to undo the drill too —
                 otherwise the charts would silently redraw over the drilled-down subset. */
              if (v === 'dashboard' && drillFrom) return backToDashboard();
              setView(v);
            }}
            kanbanGroup={kanbanGroup}
            setKanbanGroup={(g) => {
              setKanbanGroup(g);
              // The columns and the lanes can never be the same field.
              if (kanbanSubGroup === g) setKanbanSubGroup(null);
            }}
            kanbanSubGroup={kanbanSubGroup}
            setKanbanSubGroup={setKanbanSubGroup}
            cardFields={cardFields}
            setCardFields={setCardFields}
            dashScope={dashScope}
            setDashScope={setDashScope}
            /* No Kanban here — a release train is read on its timeline, not as a
               drag-between-columns board; Calendar and Gantt cover that need. */
            layouts={['list', 'list-kpi', 'dashboard']}
            showCalendar
            showGantt
          />
          </div>
          {view === 'gantt' ? (
            <TicketGanttView tickets={sortedTickets} noun="release" onTicketClick={handleOpenTicket} />
          ) : view === 'calendar' ? (
            <TicketCalendarView tickets={sortedTickets} noun="release" onTicketClick={handleOpenTicket} />
          ) : view === 'kanban' ? (
            <TicketKanban
              noun="release"
              tickets={sortedTickets}
              group={kanbanGroup}
              subGroup={kanbanSubGroup}
              cardFields={cardFields}
              onLanesChange={setKanbanLanes}
              onTicketClick={handleOpenTicket}
              onUpdateTicket={updateTicket}
            />
          ) : view === 'dashboard' ? (
            <TicketDashboardView
              /* Deliberately the UNFILTERED set: the dashboard narrows itself with the
                 Overall/Mine switch, and its filter row is hidden, so honouring list
                 filters here would silently redraw every chart with no way to see why. */
              tickets={tickets}
              scope={dashScope}
              noun="release"
              onTicketClick={handleOpenTicket}
              onDrillDown={(r, label) => {
                /* Remember what the list looked like BEFORE the drill — a saved view's rules
                   would otherwise be lost, and "back" has to put them back. */
                setDrillFrom({ label, rules: filterRules });
                setFilterRules(r.map((x, i) => ({ ...x, id: `dash-${x.field}-${i}` })));
                setCurrentPage(1);
                setView('list-kpi');
              }}
            />
          ) : (
            <TicketTable
              openPage="release"
              noun="release"
              moduleCols="release"
              tickets={paginatedTickets}
              selectedTickets={selectedTickets}
              allSelected={allCurrentPageSelected}
              onSelectAll={handleSelectAll}
              onSelectTicket={handleSelectTicket}
              onSort={handleSort}
              sortColumn={sortColumn}
              sortDirection={sortDirection}
              sorts={sorts}
              onTicketClick={handleOpenTicket}
              onUpdateTicket={updateTicket}
              allTickets={sortedTickets}
              onGroupedChange={(g, info) => { setIsGrouped(g); setGroupInfo(g ? info ?? null : null); }}
              clearGroupingSignal={clearGroupTick}
              emptyFiltered={searchQuery.trim() !== '' || filterRules.length > 0}
              onClearFilters={() => { setSearchQuery(''); setFilterRules([]); setCurrentPage(1); }}
            />
          )}
            
          </div>
            {!isGrouped && (view === 'list' || view === 'list-kpi') && (
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              itemsPerPage={itemsPerPage}
              totalItems={sortedTickets.length}
              onPageChange={setCurrentPage}
              onItemsPerPageChange={(value) => {
                setItemsPerPage(value);
                setCurrentPage(1);
              }}
            />
            )}
            {/* Grouped mode keeps a PINNED footer — paging lives inside the groups, so
                this bar summarises the grouping instead of duplicating page controls. */}
            {(() => {
              // The dashboard has no rows and no groups, so it gets no grouping footer.
              const footerGroup =
                view === 'dashboard'
                  ? null
                  : view === 'kanban'
                    ? kanbanSubGroup
                      ? kanbanLanes
                      : null
                    : isGrouped
                      ? groupInfo
                      : null;
              const clearGrouping = () =>
                view === 'kanban' ? setKanbanSubGroup(null) : setClearGroupTick((t) => t + 1);
              return (
            footerGroup && (
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[color:var(--detail-border,#e5e7eb)] bg-[color:var(--page-background-color,#fff)] px-6 py-2.5">
                <span className="text-[12px] text-[color:var(--detail-text-secondary,#64748B)] tabular-nums">
                  Showing <span className="font-medium text-[color:var(--detail-text,#364658)]">{footerGroup.total}</span> releases in{' '}
                  <span className="font-medium text-[color:var(--detail-text,#364658)]">{footerGroup.groups}</span> groups
                </span>
                <span className="flex items-center gap-2 text-[12px] text-[color:var(--detail-text-secondary,#64748B)]">
                  {(footerGroup.list?.length ?? 0) > 1 && (
                    <span className="relative mr-1">
                      <button
                        onClick={() => {
                          setJumpOpen((v) => !v);
                          setJumpQuery('');
                        }}
                        className="inline-flex h-7 items-center gap-1.5 rounded border border-[color:var(--default-button-border,#DFE5ED)] bg-[color:var(--page-background-color,#fff)] px-2.5 text-[12px] font-medium text-[color:var(--default-button-text,#364658)] transition-colors hover:border-[color:var(--detail-accent,#3D8BD0)] hover:bg-[color:var(--dropdown-hover-background,#F5FAFF)]"
                      >
                        Jump to group
                        <ChevronUp size={13} className={`text-[color:var(--detail-text-faint,#9CA3AF)] transition-transform ${jumpOpen ? 'rotate-180' : ''}`} />
                      </button>
                      {jumpOpen && (
                        <div className="app-menu absolute bottom-full right-0 z-50 mb-1.5 w-[280px] overflow-hidden rounded-lg border border-[color:var(--detail-border,#DFE5ED)] bg-[color:var(--dropdown-background,#fff)] shadow-xl">
                          <div className="p-2">
                            <input
                              autoFocus
                              value={jumpQuery}
                              onChange={(e) => setJumpQuery(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Escape') setJumpOpen(false);
                              }}
                              onBlur={() => setJumpOpen(false)}
                              placeholder={'Search ' + footerGroup.label.toLowerCase() + '...'}
                              className="h-8 w-full rounded border border-[color:var(--field-border-color,#E5E7EB)] bg-[color:var(--detail-surface,#F9FAFB)] px-2.5 text-[12px] text-[color:var(--detail-text,#364658)] placeholder:text-[color:var(--detail-text-faint,#9CA3AF)] focus:border-[color:var(--focus-color,#3D8BD0)] focus:bg-[color:var(--page-background-color,#fff)] focus:outline-none"
                            />
                          </div>
                          {/* onMouseDown beats the input blur so the pick lands. */}
                          <div className="max-h-[300px] overflow-y-auto pb-1">
                            {(() => {
                              const q = jumpQuery.trim().toLowerCase();
                              const rows = (footerGroup.list ?? []).filter((g) => !q || g.key.toLowerCase().includes(q));
                              if (!rows.length) return <div className="px-3 py-2.5 text-[12px] text-[color:var(--detail-text-faint,#94A3B8)]">No matching groups</div>;
                              return rows.map((g) => (
                                <button
                                  key={g.key}
                                  onMouseDown={(e) => {
                                    e.preventDefault();
                                    window.dispatchEvent(new CustomEvent('jump-to-group', { detail: g.key }));
                                    setJumpOpen(false);
                                  }}
                                  className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left transition-colors hover:bg-[color:var(--dropdown-hover-background,#F9FAFB)]"
                                >
                                  <span className="min-w-0 flex-1 truncate text-[13px] text-[color:var(--detail-text,#364658)]">{g.key}</span>
                                  <span className="flex-shrink-0 rounded-sm bg-[color:var(--detail-segment-active-bg,#F1F5F9)] px-1.5 py-0.5 text-[11px] font-medium tabular-nums text-[color:var(--detail-text-secondary,#64748B)]">{g.count}</span>
                                </button>
                              ));
                            })()}
                          </div>
                        </div>
                      )}
                    </span>
                  )}
                  Grouped by <span className="font-medium text-[color:var(--detail-text,#364658)]">{footerGroup.label}</span>
                  <button
                    onClick={clearGrouping}
                    className="rounded px-1.5 py-0.5 text-[12px] font-medium text-[color:var(--page-link-color,#3D8BD0)] transition-colors hover:bg-[color:var(--detail-pill-bg,#EBF5FF)] hover:text-[color:var(--page-link-color,#2F7AB8)]"
                  >
                    Clear
                  </button>
                </span>
              </div>
            )
              );
            })()}
        </main>
          </div>
        </div>
      </div>

      <TicketDrawer
        openTickets={openTickets}
        activeTicketId={activeTicketId}
        onClose={handleCloseDrawer}
        onCloseTab={handleCloseTab}
        onTabChange={handleTabChange}
        onOpenRelation={handleOpenRelation}
      />
    </div>
  );
}

