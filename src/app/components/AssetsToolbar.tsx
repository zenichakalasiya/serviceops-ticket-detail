import { ChevronDown, X, Search, Barcode, QrCode, ScanLine, FileDown, Download, RefreshCw, Columns3, MoreVertical } from 'lucide-react';

interface AssetsToolbarProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  title?: string;
  viewLabel?: string;
}

export function AssetsToolbar({ searchQuery, setSearchQuery, title = 'Hardware Assets', viewLabel = 'All Hardware IT Assets' }: AssetsToolbarProps) {
  const IconBtn = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <button className="flex h-[30px] w-[30px] items-center justify-center rounded text-[color:var(--detail-text-secondary,#6b7280)] hover:bg-[color:var(--detail-segment-active-bg,#f3f4f6)]" title={title}>
      {children}
    </button>
  );

  return (
    <div className="bg-[color:var(--page-background-color,#fff)]">
      {/* First Row: Title + view dropdown + actions */}
      <div className="flex items-center justify-between px-6 py-3">
        <div className="flex items-center gap-3">
          <h1 className="text-[16px] font-semibold text-[color:var(--detail-text,#364658)]">{title}</h1>
          <button className="flex items-center gap-1 text-[14px] font-medium text-[color:var(--detail-text,#364658)] hover:text-[color:var(--detail-accent,#3D8BD0)]">
            <span>{viewLabel}</span>
            <ChevronDown size={16} className="text-[color:var(--detail-text-secondary,#6b7280)]" />
          </button>
        </div>

        <div className="flex items-center gap-1">
          <IconBtn title="Barcode"><Barcode size={16} /></IconBtn>
          <IconBtn title="Scan"><ScanLine size={16} /></IconBtn>
          <IconBtn title="QR Code"><QrCode size={16} /></IconBtn>
          <IconBtn title="Export"><FileDown size={16} /></IconBtn>
          <IconBtn title="Download"><Download size={16} /></IconBtn>
          <IconBtn title="Refresh"><RefreshCw size={16} /></IconBtn>
          <IconBtn title="Columns"><Columns3 size={16} /></IconBtn>
          <IconBtn title="More"><MoreVertical size={16} /></IconBtn>
        </div>
      </div>

      {/* Second Row: Full-width Search */}
      <div className="px-6 pb-3">
        <div className="relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Select field or enter a keyword to search..."
            className="h-[36px] w-full rounded border border-[color:var(--field-border-color,#d1d5db)] bg-[color:var(--page-background-color,#fff)] pl-3 pr-10 text-[13px] text-[color:var(--detail-text,#364658)] placeholder:text-[color:var(--detail-text-faint,#9ca3af)] focus:border-[color:var(--focus-color,#3D8BD0)] focus:outline-none focus:ring-1 focus:ring-[color:var(--focus-color,#3D8BD0)]"
          />
          {searchQuery ? (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[color:var(--detail-text-faint,#9ca3af)] hover:text-[color:var(--detail-text,#364658)] transition-colors"
            >
              <X size={16} />
            </button>
          ) : (
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-[color:var(--detail-text-faint,#9ca3af)]" size={16} />
          )}
        </div>
      </div>
    </div>
  );
}
