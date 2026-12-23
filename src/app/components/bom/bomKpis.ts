/* BOM KPI cards and columns — the shared facts behind them (BOM-KPI-and-Columns-Decision.md, 23 Dec 2026).
 * Rule 6 of that decision: the same KPI shows the same number on every page, and a card's count equals the rows its
 * filter leaves in the list. So every page that shows one of these figures reads it from here, never its own copy. */
import { aiCatalog, bomSummary, bomTypesOf, bomVersions, inventoryAt, isDeprecated, isRetired, listApplications, sbomRows, scopeKey, severityOf, softwareComponents, whereAiComponent, whereComponent } from './bomStore';
import type { AiComponent, BomApp, SoftComponent } from './bomStore';

/** Distinct CVEs in an application's current SBOM, and how many are Critical / High. null = nothing scanned yet. */
export function appCves(a: BomApp): { ids: string[]; critical: number; high: number } | null {
  if (a.scanState === 'Queued' || !bomTypesOf(a).includes('SBOM')) return null;
  const key = scopeKey(a);
  const versions = bomVersions(a.id, key, 'SBOM');
  const current = versions.find((v) => v.state === 'Current') ?? versions[0];
  if (!current) return null;
  const byBuild = new Map(sbomRows(a.id, key).map((r) => [`${r.name}@${r.version}`, r]));
  const ids = new Set<string>();
  inventoryAt(a.id, key, 'SBOM', current.v).forEach((p) => (byBuild.get(`${p.name}@${p.version}`)?.cves ?? []).forEach((c) => ids.add(c)));
  const list = [...ids];
  return { ids: list, critical: list.filter((c) => severityOf(c) === 'Critical').length, high: list.filter((c) => severityOf(c) === 'High').length };
}

/** Software components that are listed (found in at least one application) — the Software Components page's rows. */
export const listedComponents = (): SoftComponent[] => softwareComponents().filter((c) => whereComponent(c).length > 0);
/** A newer version clears every CVE of the component. */
export const isFixable = (c: SoftComponent) => c.vulnerabilities > 0 && !!c.fixVersion;
export const componentEndpoints = (c: SoftComponent) => new Set(whereComponent(c).map((w) => w.product.agent?.id).filter(Boolean)).size;

/** AI components that are listed (not excluded from scope) — the AI Components page's rows. */
export const listedAi = (): AiComponent[] => aiCatalog().filter((c) => !c.excluded);
export const isDeprecatedAi = (c: AiComponent) => isRetired(c) || isDeprecated(c);
export const aiFindings = (c: AiComponent) => c.cves.length + c.risks.length;
/** The applications that hold an AI component: the same count as the Applications list's AI Components column (> 0), so
 *  an uploaded AI BOM counts too. */
export const appsUsingAi = (): BomApp[] => listApplications().filter((a) => bomSummary(a).aiComponents > 0);

/** Proper provider names (decision 4.6 / 5.2): the scanner reports slugs such as "openai". */
const PROVIDER: Record<string, string> = {
  openai: 'OpenAI', 'azure-openai': 'Azure OpenAI', anthropic: 'Anthropic', google: 'Google', 'aws-bedrock': 'AWS Bedrock', cohere: 'Cohere', mistral: 'Mistral', voyage: 'Voyage AI',
  huggingface: 'Hugging Face', langchain: 'LangChain', litellm: 'LiteLLM', chroma: 'Chroma', microsoft: 'Microsoft', pytorch: 'PyTorch', 'sentence-transformers': 'Sentence-Transformers', local: 'Local',
};
export const providerName = (p?: string | null) => (p ? PROVIDER[p.toLowerCase()] ?? p : '');

/** End of life: the provider's shutdown date, and whether it has passed. */
export function aiShutdown(c: AiComponent): { date: string; past: boolean } | null {
  const iso = (c as any).eol?.shutdown as string | undefined;
  if (!iso) return null;
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return null;
  return { date: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }), past: isRetired(c) };
}
/** Version (decision 5.2): a library's or framework's version; hosted and embedding models show none. */
export const aiVersion = (c: AiComponent) => (c.kind === 'hosted-llm' || c.kind === 'embedding-model' ? '' : c.version ?? '');

/** Plain text from an advisory title that may carry markdown. */
export const plainText = (s: string) => s.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[*_`#>]+/g, '').replace(/\s+/g, ' ').trim();
export const commas = (n: number) => n.toLocaleString('en-US');
