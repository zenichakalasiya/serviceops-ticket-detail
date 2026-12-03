import { AssetAiSummary } from '@figma/my-make-file';

/** The card as it opens an asset Overview: one-line summary plus key points. */
export function Default() {
  return (
    <div style={{ padding: 24, background: '#ffffff' }}>
      <AssetAiSummary
        summary="This laptop is healthy but its warranty lapses in 24 days, and it is two patch cycles behind the fleet."
        points={[
          'Warranty expires 01 Oct 2026 — renewal not yet raised',
          'CrowdStrike Falcon active, last scan 4 hours ago',
          '3 missing patches, one rated Critical (KB5039212)',
          'Assigned to Priya Raman since 12 Mar 2026',
        ]}
      />
    </div>
  );
}

/** With suggested actions — the gradient pills that open the AI chat. */
export function WithActions() {
  return (
    <div style={{ padding: 24, background: '#ffffff' }}>
      <AssetAiSummary
        summary="Two issues need attention on this asset before the next audit."
        points={[
          'Warranty expires in 24 days',
          '3 missing patches, one rated Critical',
        ]}
        actions={[
          { label: 'Raise renewal request', question: 'How do I renew this warranty?' },
          { label: 'Deploy missing patches', question: 'Deploy the 3 missing patches' },
        ]}
        onAction={() => {}}
      />
    </div>
  );
}

/** Summary only — no bullet list. The card still has to read as finished. */
export function SummaryOnly() {
  return (
    <div style={{ padding: 24, background: '#ffffff' }}>
      <AssetAiSummary summary="No open issues. Warranty, patch level and antivirus are all within policy." />
    </div>
  );
}
