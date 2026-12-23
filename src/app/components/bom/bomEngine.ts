// @ts-nocheck
/* BOM data engine — the mock data AND the rules behind it: applications in BOM scope, their SBOM / CBOM /
 * AI BOM at every version, CVE ratings, the BOM file reader and the change history.
 *
 * Recovered from the BOM project's published build (hppro9898.github.io/New-Demo-One, Nov 2026), so every
 * number matches that project by construction. Deterministic from the application id. Pages never import
 * this file: they use ./bomStore, which types it. */
import { mockEndpoints } from '../EndpointsListPage';

function unused(s11) {
  return function () {
    return s11;
  };
}
const ANTHROPIC_EOL_URL = "https://platform.claude.com/docs/en/docs/about-claude/model-deprecations";
const OPENAI_EOL_URL = "https://platform.openai.com/docs/deprecations";
const TRANSFORMERS_CVES = [{
  id: "CVE-2026-5241",
  severity: "critical",
  score: 9.6,
  fixedVersion: "5.5.0",
  description: "Arbitrary code execution during model initialization in the LightGlue model loading path"
}, {
  id: "CVE-2024-11392",
  severity: "high",
  score: 8.8,
  fixedVersion: "4.48.0",
  description: "Deserialization of untrusted data in Hugging Face Transformers"
}, {
  id: "CVE-2024-11393",
  severity: "high",
  score: 8.8,
  fixedVersion: "4.48.0",
  description: "Deserialization of untrusted data in Hugging Face Transformers"
}, {
  id: "CVE-2024-11394",
  severity: "high",
  score: 8.8,
  fixedVersion: "4.48.0",
  description: "Deserialization of untrusted data in Hugging Face Transformers"
}, {
  id: "CVE-2026-1839",
  severity: "high",
  score: 7.8,
  fixedVersion: "5.0.0rc3",
  description: "Arbitrary code execution in the Trainer class"
}, {
  id: "CVE-2026-4372",
  severity: "high",
  score: 7.8,
  fixedVersion: "5.3.0",
  description: "Remote code execution in HuggingFace transformers"
}, {
  id: "CVE-2025-2099",
  severity: "high",
  score: 7.5,
  fixedVersion: "4.50.0",
  description: "Regular expression denial of service"
}, {
  id: "CVE-2026-9856",
  severity: "high",
  score: 7.1,
  fixedVersion: "5.10.0",
  description: "save_pretrained path traversal allows arbitrary file writes through chat template names"
}, {
  id: "CVE-2024-12720",
  severity: "medium",
  score: 5.3,
  fixedVersion: "4.48.0",
  description: "Regular expression denial of service (ReDoS)"
}, {
  id: "CVE-2025-3263",
  severity: "medium",
  score: 5.3,
  fixedVersion: "4.51.0",
  description: "ReDoS in get_configuration_file can lead to catastrophic backtracking"
}, {
  id: "CVE-2025-3777",
  severity: "low",
  score: 3.5,
  fixedVersion: "4.52.1",
  description: "Improper input validation exploitable through username injection"
}];
const AI_CATALOG = [{
  ref: "airom:692bd1a7c92cf6ac",
  name: "claude-sonnet-4-6",
  type: "machine-learning-model",
  kind: "hosted-llm",
  provider: "anthropic",
  modelId: "claude-sonnet-4-6",
  confidence: 0.85,
  eol: {
    state: "supported",
    sourceUrl: ANTHROPIC_EOL_URL,
    verified: "2026-09-28"
  },
  params: {
    temperature: "0.2",
    maxTokens: "1024"
  },
  evidence: [{
    file: "assistant/summarise.py",
    line: 42,
    snippet: 'client.messages.create(model="claude-sonnet-4-6", max_tokens=1024'
  }, {
    file: "assistant/triage.py",
    line: 18,
    snippet: 'MODEL = "claude-sonnet-4-6"'
  }]
}, {
  ref: "airom:5a0c2e7d91b3f604",
  name: "claude-3-5-sonnet-20241022",
  type: "machine-learning-model",
  kind: "hosted-llm",
  provider: "anthropic",
  modelId: "claude-3-5-sonnet-20241022",
  confidence: 0.85,
  eol: {
    state: "retired",
    shutdown: "2025-10-28",
    replacement: "claude-sonnet-4-6",
    sourceUrl: ANTHROPIC_EOL_URL,
    verified: "2026-09-28"
  },
  params: {
    temperature: "0.0",
    maxTokens: "1024"
  },
  evidence: [{
    file: "legacy/kb_answer.py",
    line: 23,
    snippet: 'model="claude-3-5-sonnet-20241022", temperature=0.0'
  }]
}, {
  ref: "airom:3f1b9c04e2d7a815",
  name: "gpt-4o-mini",
  type: "machine-learning-model",
  kind: "hosted-llm",
  provider: "openai",
  modelId: "gpt-4o-mini",
  version: "2024-07-18",
  confidence: 0.9,
  params: {
    temperature: "0.1",
    maxTokens: "400"
  },
  evidence: [{
    file: "gateway/router.py",
    line: 20,
    snippet: 'completion(model="gpt-4o-mini", temperature=0.1, max_tokens=400)'
  }]
}, {
  ref: "airom:8d24e6b1f0c39a72",
  name: "gpt-4",
  type: "machine-learning-model",
  kind: "hosted-llm",
  provider: "openai",
  modelId: "gpt-4",
  confidence: 0.81,
  eol: {
    state: "deprecated",
    shutdown: "2026-10-23",
    replacement: "gpt-5.6-sol",
    sourceUrl: OPENAI_EOL_URL,
    verified: "2026-09-28"
  },
  params: {
    maxTokens: "800"
  },
  evidence: [{
    file: "web/src/loan-assist/chat.ts",
    line: 31,
    snippet: 'model: "gpt-4", max_tokens: 800'
  }]
}, {
  ref: "airom:c7e05a3b2f914d68",
  name: "gpt-4o",
  type: "machine-learning-model",
  kind: "hosted-llm",
  provider: "azure-openai",
  modelId: "prod-gpt4o",
  confidence: 0.8,
  params: {
    temperature: "0.2",
    maxTokens: "1024"
  },
  evidence: [{
    file: "web/src/kyc/extract.ts",
    line: 14,
    snippet: 'deployment: "prod-gpt4o"'
  }]
}, {
  ref: "airom:0edfb677d0cc0659",
  name: "sentence-transformers/all-minilm-l6-v2",
  type: "machine-learning-model",
  kind: "embedding-model",
  provider: "sentence-transformers",
  modelId: "sentence-transformers/all-minilm-l6-v2",
  confidence: 0.86,
  evidence: [{
    file: "kb/index.py",
    line: 12,
    snippet: 'SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2")'
  }]
}, {
  ref: "airom:41a9f2c6d8e07b35",
  name: "text-embedding-3-small",
  type: "machine-learning-model",
  kind: "embedding-model",
  provider: "openai",
  modelId: "text-embedding-3-small",
  confidence: 0.85,
  evidence: [{
    file: "web/src/search/embed.ts",
    line: 9,
    snippet: 'model: "text-embedding-3-small"'
  }]
}, {
  ref: "airom:9b6e1d0a4c27f583",
  name: "intfloat/e5-large-v2",
  type: "machine-learning-model",
  kind: "embedding-model",
  provider: "intfloat",
  modelId: "intfloat/e5-large-v2",
  confidence: 0.8,
  evidence: [{
    file: "services/docs/embedder.py",
    line: 6,
    snippet: 'AutoModel.from_pretrained("intfloat/e5-large-v2")'
  }]
}, {
  ref: "airom:243c3c460eb1aeda",
  name: "credit-scorer.pt",
  type: "machine-learning-model",
  kind: "local-model-file",
  provider: "local",
  purl: "pkg:generic/credit-scorer.pt?checksum=sha256:7072e107c42927b16285ea4e9b6464b5420faab96560e10a41ca435bee8985fd",
  confidence: 0.95,
  file: {
    format: "torch-pickle",
    sha256: "7072e107c42927b16285ea4e9b6464b5420faab96560e10a41ca435bee8985fd",
    pickleRisk: "high",
    pickleImports: ["os.system"]
  },
  evidence: [{
    file: "models/credit-scorer.pt"
  }],
  findings: [{
    id: "AIROM-RISK-PICKLE-IMPORT",
    severity: "high",
    symbol: "os.system",
    evidence: "models/credit-scorer.pt",
    description: "A pickle GLOBAL resolves to a code-execution callable; loading this artifact runs code before any model is produced."
  }]
}, {
  ref: "airom:6e3d8a1f5b0c9274",
  name: "rate-forecast.onnx",
  type: "machine-learning-model",
  kind: "local-model-file",
  provider: "local",
  purl: "pkg:generic/rate-forecast.onnx?checksum=sha256:ef8c667baca385c035a7bbfd30a4c3abf7b474c01c91d6364633ea75ccd7e44a",
  confidence: 0.95,
  file: {
    format: "onnx",
    sha256: "ef8c667baca385c035a7bbfd30a4c3abf7b474c01c91d6364633ea75ccd7e44a"
  },
  evidence: [{
    file: "models/rate-forecast.onnx"
  }]
}, {
  ref: "airom:a1f07c3e9d2b4685",
  name: "fraud-detector.h5",
  type: "machine-learning-model",
  kind: "local-model-file",
  provider: "local",
  purl: "pkg:generic/fraud-detector.h5?checksum=sha256:3b9e4f0a7c21d58e6f1a2b3c4d5e6f708192a3b4c5d6e7f8091a2b3c4d5e6f70",
  confidence: 0.85,
  file: {
    format: "hdf5",
    sha256: "3b9e4f0a7c21d58e6f1a2b3c4d5e6f708192a3b4c5d6e7f8091a2b3c4d5e6f70"
  },
  evidence: [{
    file: "scoring/models/fraud-detector.h5"
  }],
  findings: [{
    id: "AIROM-RISK-KERAS-LAMBDA",
    severity: "high",
    symbol: "Lambda",
    evidence: "scoring/models/fraud-detector.h5",
    description: "The Keras model config declares a Lambda layer, which marshals arbitrary Python that executes when the model is loaded."
  }]
}, {
  ref: "airom:113e832148731168",
  name: "sentence-transformers",
  type: "library",
  kind: "library",
  provider: "huggingface",
  version: "3.1.1",
  purl: "pkg:pypi/sentence-transformers@3.1.1",
  confidence: 0.9,
  evidence: [{
    file: "requirements.txt",
    line: 7,
    snippet: "sentence-transformers==3.1.1"
  }],
  findings: [{
    id: "CVE-2026-68770",
    severity: "critical",
    score: 9.8,
    fixedVersion: "5.6.0",
    description: "Local model loading bypasses trust_remote_code and executes custom Python"
  }]
}, {
  ref: "airom:d2a6f81b0e3c7945",
  name: "transformers",
  type: "framework",
  kind: "framework",
  provider: "huggingface",
  version: "4.44.2",
  purl: "pkg:pypi/transformers@4.44.2",
  confidence: 0.9,
  evidence: [{
    file: "requirements.txt",
    line: 8,
    snippet: "transformers==4.44.2"
  }],
  findings: TRANSFORMERS_CVES
}, {
  ref: "airom:5c8e2b7a1d4f9036",
  name: "langchain",
  type: "framework",
  kind: "framework",
  provider: "langchain",
  version: "0.2.16",
  purl: "pkg:pypi/langchain@0.2.16",
  confidence: 0.9,
  evidence: [{
    file: "requirements.txt",
    line: 4,
    snippet: "langchain==0.2.16"
  }, {
    file: "kb/chain.py",
    line: 3,
    snippet: "from langchain.chains import RetrievalQA"
  }],
  findings: [{
    id: "CVE-2026-45134",
    severity: "high",
    score: 7.1,
    fixedVersion: "0.3.30",
    description: "Public prompt pull deserializes untrusted manifests without a trust-boundary warning"
  }, {
    id: "CVE-2026-55443",
    severity: "medium",
    score: 5.5,
    fixedVersion: "1.3.9",
    description: "Path traversal and sandbox escape in file-search middleware and loaders"
  }]
}, {
  ref: "airom:e48b1c6d3a2f0975",
  name: "torch",
  type: "framework",
  kind: "framework",
  provider: "pytorch",
  version: "2.1.0",
  purl: "pkg:pypi/torch@2.1.0",
  confidence: 0.9,
  evidence: [{
    file: "scoring/load.py",
    line: 7,
    snippet: "model = torch.load(path, weights_only=False)"
  }],
  findings: [{
    id: "AIROM-RISK-UNSAFE-LOAD",
    severity: "medium",
    evidence: "scoring/load.py:7",
    description: "A call site deserializes a model through an unsafe path (torch.load with weights_only=False); a malicious file runs code on load."
  }]
}, {
  ref: "airom:7f2d0a9c4b1e6853",
  name: "scikit-learn",
  type: "framework",
  kind: "framework",
  provider: "scikit-learn",
  version: "1.4.0",
  purl: "pkg:pypi/scikit-learn@1.4.0",
  confidence: 0.8,
  evidence: [{
    file: "requirements.txt",
    line: 11,
    snippet: "scikit-learn==1.4.0"
  }]
}, {
  ref: "airom:2b9c4e7f0a1d3586",
  name: "onnxruntime",
  type: "framework",
  kind: "framework",
  provider: "microsoft",
  version: "1.17.0",
  purl: "pkg:pypi/onnxruntime@1.17.0",
  confidence: 0.8,
  evidence: [{
    file: "scoring/infer.py",
    line: 2,
    snippet: "import onnxruntime as ort"
  }]
}, {
  ref: "airom:0da81e6721608c1a",
  name: "anthropic",
  type: "library",
  kind: "library",
  provider: "anthropic",
  version: "0.34.2",
  purl: "pkg:pypi/anthropic@0.34.2",
  confidence: 0.75,
  uses: ["claude-sonnet-4-6", "claude-3-5-sonnet-20241022"],
  evidence: [{
    file: "requirements.txt",
    line: 2,
    snippet: "anthropic>=0.34.0"
  }]
}, {
  ref: "airom:4e7a2c9b1f0d6385",
  name: "openai",
  type: "library",
  kind: "library",
  provider: "openai",
  version: "1.40.0",
  purl: "pkg:pypi/openai@1.40.0",
  confidence: 0.75,
  uses: ["gpt-4o-mini"],
  evidence: [{
    file: "requirements.txt",
    line: 3,
    snippet: "openai>=1.40.0"
  }]
}, {
  ref: "airom:91c3e5a7b2d04f68",
  name: "litellm",
  type: "library",
  kind: "library",
  provider: "litellm",
  version: "1.90.1",
  purl: "pkg:pypi/litellm@1.90.1",
  confidence: 0.8,
  uses: ["gpt-4o-mini", "claude-sonnet-4-6"],
  evidence: [{
    file: "gateway/router.py",
    line: 1,
    snippet: "from litellm import completion"
  }],
  findings: [{
    id: "CVE-2026-84377",
    severity: "medium",
    score: 6.5,
    fixedVersion: "1.90.7",
    description: "Authenticated SSRF and provider-credential exfiltration via unvalidated request-body routing parameters"
  }]
}, {
  ref: "airom:b3f8d1e6a0c27954",
  name: "openai",
  type: "library",
  kind: "library",
  provider: "openai",
  version: "4.28.4",
  purl: "pkg:npm/openai@4.28.4",
  confidence: 0.75,
  uses: ["gpt-4", "text-embedding-3-small"],
  evidence: [{
    file: "web/package.json",
    line: 22,
    snippet: '"openai": "^4.28.4"'
  }]
}, {
  ref: "airom:6a0e9c2d4b7f1385",
  name: "langchain4j",
  type: "framework",
  kind: "framework",
  provider: "langchain",
  version: "0.36.2",
  purl: "pkg:maven/dev.langchain4j/langchain4j@0.36.2",
  confidence: 0.75,
  uses: ["gpt-4o"],
  evidence: [{
    file: "api/pom.xml",
    line: 88,
    snippet: "<artifactId>langchain4j-open-ai</artifactId>"
  }]
}, {
  ref: "airom:3e3a9735550d6b44",
  name: "chroma",
  type: "application",
  kind: "vector-db",
  provider: "chroma",
  version: "0.5.3",
  confidence: 0.7,
  evidence: [{
    file: "kb/store.py",
    line: 5,
    snippet: "chromadb.PersistentClient(path=INDEX_DIR)"
  }]
}, {
  ref: "airom:8c1f4a6e2b9d0735",
  name: "pgvector",
  type: "application",
  kind: "vector-db",
  provider: "pgvector",
  confidence: 0.7,
  evidence: [{
    file: "services/docs/schema.sql",
    line: 3,
    snippet: "CREATE EXTENSION IF NOT EXISTS vector;"
  }]
}, {
  ref: "airom:1d7789e0b7e68c35",
  name: "rag-pipeline",
  type: "application",
  kind: "rag-pipeline",
  provider: "",
  confidence: 0.6,
  uses: ["chroma", "sentence-transformers/all-minilm-l6-v2"],
  evidence: [{
    file: "kb/chain.py",
    line: 14
  }]
}, {
  ref: "airom:0c70f96ec3738a5b",
  name: "system-prompt",
  type: "data",
  kind: "prompt",
  provider: "",
  confidence: 0.66,
  evidence: [{
    file: "assistant/prompts.py",
    line: 8,
    snippet: "SYSTEM_PROMPT = ("
  }, {
    file: "assistant/triage.py",
    line: 31,
    snippet: "system=SYSTEM_PROMPT"
  }]
}, {
  ref: "airom:5f2a8d0c6e1b4973",
  name: "kyc-extraction",
  type: "data",
  kind: "prompt",
  provider: "",
  confidence: 0.66,
  dataset: {
    type: "prompt-template",
    size: 4120
  },
  evidence: [{
    file: "web/src/kyc/prompts/kyc-extraction.txt"
  }]
}, {
  ref: "airom:2a7d9e4c0b6f1358",
  name: "ticket-corpus-2025.jsonl",
  type: "data",
  kind: "dataset",
  provider: "",
  confidence: 0.85,
  dataset: {
    type: "jsonl",
    size: 18432210
  },
  evidence: [{
    file: "data/ticket-corpus-2025.jsonl"
  }]
}, {
  ref: "airom:00a52bad3582cb19",
  name: "aml-alerts-history.csv",
  type: "data",
  kind: "dataset",
  provider: "",
  confidence: 0.85,
  dataset: {
    type: "csv",
    size: 58611200
  },
  evidence: [{
    file: "data/aml-alerts-history.csv"
  }]
}, {
  ref: "airom:b7157e00a3ef8f98",
  name: "azure-openai",
  type: "application",
  kind: "service",
  provider: "azure-openai",
  confidence: 0.72,
  evidence: [{
    file: "api/src/main/resources/application.yml",
    line: 41,
    snippet: "endpoint: https://nb-prod.openai.azure.com/"
  }]
}, {
  ref: "airom:7b2e0f94c1d36a58",
  name: "gpt-4-turbo",
  type: "machine-learning-model",
  kind: "hosted-llm",
  provider: "openai",
  modelId: "gpt-4-turbo",
  confidence: 0.81,
  scope: "excluded",
  evidence: [{
    file: "tests/assistant/test_router.py",
    line: 27,
    snippet: 'mock_completion(model="gpt-4-turbo")'
  }]
}, {
  ref: "airom:c49a1e7d2b05f836",
  name: "tiny-random-bert.safetensors",
  type: "machine-learning-model",
  kind: "local-model-file",
  provider: "local",
  purl: "pkg:generic/tiny-random-bert.safetensors?checksum=sha256:5d1c3b7e9f0a2c4e6b8d0f1a3c5e7b9d1f3a5c7e9b1d3f5a7c9e1b3d5f7a9c1e",
  confidence: 0.95,
  scope: "excluded",
  file: {
    format: "safetensors",
    sha256: "5d1c3b7e9f0a2c4e6b8d0f1a3c5e7b9d1f3a5c7e9b1d3f5a7c9e1b3d5f7a9c1e"
  },
  evidence: [{
    file: "tests/fixtures/models/tiny-random-bert.safetensors"
  }]
}, {
  ref: "airom:e81f5a03b6c2d947",
  name: "umath-validation-set-sin.csv",
  type: "data",
  kind: "dataset",
  provider: "",
  confidence: 0.85,
  scope: "excluded",
  dataset: {
    type: "csv",
    size: 412870
  },
  evidence: [{
    file: "vendor/numpy/_core/tests/data/umath-validation-set-sin.csv"
  }]
}];
const AI_BY_APP = {
  "APS-001": ["claude-sonnet-4-6", "claude-3-5-sonnet-20241022", "gpt-4o-mini", "sentence-transformers/all-minilm-l6-v2", "anthropic", "pkg:pypi/openai@1.40.0", "litellm", "langchain", "transformers", "sentence-transformers", "chroma", "rag-pipeline", "system-prompt", "ticket-corpus-2025.jsonl", "gpt-4-turbo", "umath-validation-set-sin.csv"],
  "APS-002": ["credit-scorer.pt", "rate-forecast.onnx", "torch", "onnxruntime", "scikit-learn", "aml-alerts-history.csv", "tiny-random-bert.safetensors"],
  "APS-003": ["gpt-4", "gpt-4o", "azure-openai", "pkg:npm/openai@4.28.4", "langchain4j", "text-embedding-3-small", "intfloat/e5-large-v2", "pgvector", "kyc-extraction", "transformers"],
  "APS-004": ["fraud-detector.h5", "onnxruntime", "scikit-learn", "aml-alerts-history.csv"]
};
const findAiComponent = s11 => AI_CATALOG.find(n => n.ref === s11) ?? AI_CATALOG.find(n => n.purl === s11) ?? AI_CATALOG.find(n => n.name === s11) ?? null;
const aiByRef = s11 => AI_CATALOG.find(n => n.ref === s11) ?? null;
const aiByName = s11 => AI_CATALOG.find(n => n.name === s11) ?? null;
const aiComponentsOfApp = s11 => AI_BY_APP[s11] ? AI_BY_APP[s11].map(findAiComponent).filter(n => !!n) : null;
const evidenceLocation = s11 => s11.evidence[0] ? `${s11.evidence[0].file}${s11.evidence[0].line != null ? `:${s11.evidence[0].line}` : ""}` : void 0;
const AI_SCAN = {
  tool: "AIROM 0.4.6",
  format: "CycloneDX 1.6",
  cveLookup: true
};
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const isoToDisplay = s11 => {
  const [n, a, r] = s11.split("-").map(Number);
  return `${MONTHS[a - 1]} ${String(r).padStart(2, "0")}, ${n}`;
};
const toAiRow = s11 => {
  var n, a, r, i;
  return {
    ref: s11.ref,
    purl: s11.purl,
    excluded: s11.scope === "excluded",
    eolState: (n = s11.eol) == null ? void 0 : n.state,
    name: s11.name,
    provider: s11.provider,
    version: s11.version ?? s11.modelId ?? "—",
    task: s11.kind,
    license: "Not reported",
    parameters: s11.params && [s11.params.temperature && `temperature ${s11.params.temperature}`, s11.params.maxTokens && `max_tokens ${s11.params.maxTokens}`].filter(Boolean).join(" · ") || "—",
    source: s11.kind === "hosted-llm" || s11.kind === "service" || s11.kind === "embedding-model" && s11.provider === "openai" ? "Hosted API" : s11.kind === "local-model-file" || s11.kind === "embedding-model" ? "Local weights" : "Embedded",
    usage: evidenceLocation(s11) ?? "—",
    eol: (a = s11.eol) != null && a.shutdown ? isoToDisplay(s11.eol.shutdown) : void 0,
    risk: (r = s11.file) != null && r.pickleRisk ? `pickle-import risk (${(i = s11.file.pickleImports) == null ? void 0 : i.join(", ")})` : void 0,
    kind: ["hosted-llm", "local-model-file", "embedding-model", "framework", "vector-db", "prompt", "dataset", "infra", "rag-pipeline"].includes(s11.kind) ? s11.kind : s11.kind === "library" ? "framework" : s11.kind === "service" ? "infra" : "dataset",
    subtitle: s11.kind
  };
};
const RETENTION = {
  keepVersions: 10
};
const seededRandom = s11 => {
  let n = 2166136261;
  for (const a of s11) n ^= a.charCodeAt(0), n = Math.imul(n, 16777619);
  return () => (n ^= n << 13, n ^= n >>> 17, n ^= n << 5, (n >>> 0) % 1e5 / 1e5);
};
const endpointToCiId = s11 => s11.replace(/^EP-/, "CI-");
const hash = s11 => {
  let n = 0;
  for (let a = 0; a < s11.length; a++) n = n * 31 + s11.charCodeAt(a) >>> 0;
  return n;
};
const SBOM_CATALOG = [{
  name: "openssl",
  version: "3.0.1",
  type: "Library",
  ecosystem: "Deb",
  purl: "pkg:deb/ubuntu/openssl@3.0.1",
  license: "Apache-2.0",
  cves: ["CVE-2022-3602", "CVE-2022-3786", "CVE-2023-0286"]
}, {
  name: "zlib",
  version: "1.2.11",
  type: "Library",
  ecosystem: "Deb",
  purl: "pkg:deb/ubuntu/zlib@1.2.11",
  license: "Zlib",
  cves: ["CVE-2018-25032"]
}, {
  name: "log4j-core",
  version: "2.14.1",
  type: "Library",
  ecosystem: "Maven",
  purl: "pkg:maven/org.apache.logging.log4j/log4j-core@2.14.1",
  license: "Apache-2.0",
  cves: ["CVE-2021-44228", "CVE-2021-45046", "CVE-2021-44832"]
}, {
  name: "spring-core",
  version: "5.3.18",
  type: "Library",
  ecosystem: "Maven",
  purl: "pkg:maven/org.springframework/spring-core@5.3.18",
  license: "EPL-2.0",
  cves: ["CVE-2022-22968", "CVE-2022-22970"]
}, {
  name: "jackson-databind",
  version: "2.12.3",
  type: "Library",
  ecosystem: "Maven",
  purl: "pkg:maven/com.fasterxml.jackson.core/jackson-databind@2.12.3",
  license: "AGPL-3.0",
  cves: ["CVE-2022-42003", "CVE-2022-42004", "CVE-2020-36518"]
}, {
  name: "commons-text",
  version: "1.9",
  type: "Library",
  ecosystem: "Maven",
  purl: "pkg:maven/org.apache.commons/commons-text@1.9",
  license: "GPL-3.0",
  cves: ["CVE-2022-42889"]
}, {
  name: "commons-collections",
  version: "3.2.1",
  type: "Library",
  ecosystem: "Maven",
  purl: "pkg:maven/commons-collections/commons-collections@3.2.1",
  license: "Apache-2.0",
  cves: ["CVE-2015-6420"]
}, {
  name: "lodash",
  version: "4.17.20",
  type: "Library",
  ecosystem: "Npm",
  purl: "pkg:npm/lodash@4.17.20",
  license: "Commercial",
  cves: ["CVE-2021-23337", "CVE-2020-28500"]
}, {
  name: "node-forge",
  version: "1.2.1",
  type: "Library",
  ecosystem: "Npm",
  purl: "pkg:npm/node-forge@1.2.1",
  license: "BSD-3-Clause OR GPL-2.0",
  cves: ["CVE-2022-24771", "CVE-2022-24772", "CVE-2022-24773"]
}, {
  name: "axios",
  version: "1.6.2",
  type: "Library",
  ecosystem: "Npm",
  purl: "pkg:npm/axios@1.6.2",
  license: "Proprietary"
}, {
  name: "react",
  version: "18.3.1",
  type: "Library",
  ecosystem: "Npm",
  purl: "pkg:npm/react@18.3.1",
  license: "NOASSERTION"
}, {
  name: "pycryptodome",
  version: "3.9.8",
  type: "Library",
  ecosystem: "PyPI",
  purl: "pkg:pypi/pycryptodome@3.9.8",
  license: "BSD-2-Clause"
}, {
  name: "requests",
  version: "2.31.0",
  type: "Library",
  ecosystem: "PyPI",
  purl: "pkg:pypi/requests@2.31.0",
  license: "Apache-2.0"
}, {
  name: "urllib3",
  version: "1.26.5",
  type: "Library",
  ecosystem: "PyPI",
  purl: "pkg:pypi/urllib3@1.26.5",
  license: "MPL-2.0",
  cves: ["CVE-2023-43804", "CVE-2023-45803"]
}, {
  name: "golang.org/x/crypto",
  version: "0.16.0",
  type: "Library",
  ecosystem: "Golang",
  purl: "pkg:golang/golang.org/x/crypto@0.16.0",
  license: "NOASSERTION",
  cves: ["CVE-2023-48795"]
}, {
  name: "golang.org/x/net",
  version: "0.17.0",
  type: "Library",
  ecosystem: "Golang",
  purl: "pkg:golang/golang.org/x/net@0.17.0",
  license: "BSD-3-Clause"
}, {
  name: "Microsoft.NETCore.App.Runtime",
  version: "6.0.21",
  type: "Library",
  ecosystem: "NuGet",
  purl: "pkg:nuget/Microsoft.NETCore.App.Runtime@6.0.21",
  license: "MIT"
}, {
  name: "Newtonsoft.Json",
  version: "13.0.3",
  type: "Library",
  ecosystem: "NuGet",
  purl: "pkg:nuget/Newtonsoft.Json@13.0.3",
  license: "MIT"
}, {
  name: "Serilog",
  version: "3.1.1",
  type: "Library",
  ecosystem: "NuGet",
  purl: "pkg:nuget/Serilog@3.1.1",
  license: "Apache-2.0"
}, {
  name: "System.Text.Json",
  version: "8.0.4",
  type: "Library",
  ecosystem: "NuGet",
  purl: "pkg:nuget/System.Text.Json@8.0.4",
  license: "MIT"
}, {
  name: "apache-poi",
  version: "5.2.3",
  type: "Library",
  ecosystem: "Maven",
  purl: "pkg:maven/org.apache.poi/poi@5.2.3",
  license: "Apache-2.0"
}, {
  name: "hibernate-core",
  version: "6.4.1",
  type: "Library",
  ecosystem: "Maven",
  purl: "pkg:maven/org.hibernate/hibernate-core@6.4.1",
  license: "LGPL-2.1"
}, {
  name: "in.hdfc.auth-sdk",
  version: "1.4.2",
  type: "Library",
  ecosystem: "Maven",
  purl: "pkg:maven/in.hdfc/auth-sdk@1.4.2",
  license: "Not declared"
}, {
  name: "com.motadata.agent-core",
  version: "8.7.408",
  type: "Library",
  ecosystem: "Maven",
  purl: "pkg:maven/com.motadata/agent-core@8.7.408",
  license: "Proprietary"
}, {
  name: "com.motadata.telemetry",
  version: "3.2.19",
  type: "Library",
  ecosystem: "Maven",
  purl: "pkg:maven/com.motadata/telemetry@3.2.19",
  license: "Proprietary"
}, {
  name: "ca-certificates",
  version: "20230311ubuntu0.22.04.1",
  type: "Library",
  ecosystem: "Deb",
  purl: "pkg:deb/ubuntu/ca-certificates@20230311ubuntu0.22.04.1",
  license: "MPL-2.0"
}, {
  name: "falcon-sensor",
  version: "7.14.0-18110",
  type: "Library",
  ecosystem: "Deb",
  purl: "pkg:deb/ubuntu/falcon-sensor@7.14.0-18110",
  license: "Proprietary"
}, {
  name: "google-chrome-stable",
  version: "138.0.7204.97-1",
  type: "Library",
  ecosystem: "Deb",
  purl: "pkg:deb/ubuntu/google-chrome-stable@138.0.7204.97-1",
  license: "Not declared"
}, {
  name: "firefox",
  version: "141.0.2",
  type: "Library",
  ecosystem: "Deb",
  purl: "pkg:deb/ubuntu/firefox@141.0.2",
  license: "MPL-2.0"
}, {
  name: "p7zip-full",
  version: "16.02",
  type: "Library",
  ecosystem: "Deb",
  purl: "pkg:deb/ubuntu/p7zip-full@16.02",
  license: "LGPL-2.1"
}, {
  name: "libxml2",
  version: "2.9.13",
  type: "Library",
  ecosystem: "Deb",
  purl: "pkg:deb/ubuntu/libxml2@2.9.13",
  license: "MIT"
}, {
  name: "libc6",
  version: "2.35",
  type: "Library",
  ecosystem: "Deb",
  purl: "pkg:deb/ubuntu/libc6@2.35",
  license: "LGPL-2.1"
}, {
  name: "nginx",
  version: "1.24.0",
  type: "Library",
  ecosystem: "Deb",
  purl: "pkg:deb/ubuntu/nginx@1.24.0",
  license: "BSD-2-Clause"
}, {
  name: "postgresql-15",
  version: "15.6",
  type: "Library",
  ecosystem: "Deb",
  purl: "pkg:deb/ubuntu/postgresql-15@15.6",
  license: "PostgreSQL"
}, {
  name: "redis-server",
  version: "7.2.4",
  type: "Library",
  ecosystem: "Deb",
  purl: "pkg:deb/ubuntu/redis-server@7.2.4",
  license: "BSD-3-Clause"
}, {
  name: "tomcat9",
  version: "9.0.85",
  type: "Library",
  ecosystem: "Deb",
  purl: "pkg:deb/ubuntu/tomcat9@9.0.85",
  license: "Apache-2.0"
}, {
  name: "openjdk-17-jre-headless",
  version: "17.0.10",
  type: "Library",
  ecosystem: "Deb",
  purl: "pkg:deb/ubuntu/openjdk-17-jre-headless@17.0.10",
  license: "GPL-2.0-with-classpath-exception"
}, {
  name: "python3.11",
  version: "3.11.8",
  type: "Library",
  ecosystem: "Deb",
  purl: "pkg:deb/ubuntu/python3.11@3.11.8",
  license: "PSF-2.0"
}, {
  name: "nodejs",
  version: "20.11.1",
  type: "Library",
  ecosystem: "Deb",
  purl: "pkg:deb/ubuntu/nodejs@20.11.1",
  license: "MIT"
}, {
  name: "libcurl4",
  version: "8.4.0",
  type: "Library",
  ecosystem: "Deb",
  purl: "pkg:deb/ubuntu/libcurl4@8.4.0",
  license: "curl",
  cves: ["CVE-2023-46218"]
}];
const BROKEN_ALGO = /\b(MD5|SHA-?1|3?DES|RC4)\b/i;
const QUANTUM_WEAK_ALGO = /\b(RSA|ECDSA|ECDH|EdDSA|Ed25519|DSA|DH|X25519|EC|secp\d+r1|P-\d{3})\b/i;
const cryptoPosture = s11 => {
  if (s11.primitive === "Secret" || s11.primitive === "Token" || s11.primitive === "Private key") return "Exposed secret";
  const n = !["Certificate", "Public key", "Key material"].includes(s11.primitive),
    a = `${s11.algorithm} ${s11.signature ?? ""} ${n ? s11.name : ""}`;
  return BROKEN_ALGO.test(a) ? "Deprecated" : QUANTUM_WEAK_ALGO.test(a) ? "Quantum-vulnerable" : "Compliant";
};
const withPosture = s11 => ({
  ...s11,
  posture: cryptoPosture(s11)
});
const CBOM_CATALOG = [withPosture({
  name: "*.paymentsweb.internal",
  primitive: "Certificate",
  algorithm: "RSA",
  keyLength: "3072 bit",
  signature: "SHA256-RSA",
  issuer: "Bank Internal Issuing CA 2",
  validFrom: "Mar 14, 2025",
  expiry: "Mar 14, 2027",
  location: "conf/ssl/paymentsweb.crt"
}), withPosture({
  name: "RSA-3072",
  primitive: "Private key",
  algorithm: "RSA",
  keyLength: "3072 bit",
  expiry: null,
  location: "conf/ssl/paymentsweb.key"
}), withPosture({
  name: "generic-api-key",
  primitive: "Secret",
  algorithm: "—",
  keyLength: "—",
  expiry: null,
  location: "config/application.properties",
  line: 42,
  description: "Detected a Generic API Key, potentially exposing access to various services and sensitive operations."
}), withPosture({
  name: "db-replication",
  primitive: "Certificate",
  algorithm: "RSA",
  keyLength: "2048 bit",
  signature: "SHA256-RSA",
  issuer: "Bank Internal Issuing CA 2",
  validFrom: "Aug 30, 2024",
  expiry: "Aug 30, 2026",
  location: "conf/db/replication-client.pem"
}), withPosture({
  name: "SHA256",
  primitive: "Hash",
  algorithm: "SHA256",
  keyLength: "—",
  expiry: null,
  location: "jre/conf/security/java.security",
  oid: "2.16.840.1.101.3.4.2.1"
}), withPosture({
  name: "partner-mtls-client",
  primitive: "Certificate",
  algorithm: "ECDSA",
  keyLength: "—",
  signature: "SHA256-ECDSA",
  issuer: "Partner Gateway CA",
  validFrom: "Dec 01, 2025",
  expiry: "Dec 01, 2026",
  location: "conf/partners/mtls-client.crt"
}), withPosture({
  name: "jwt",
  primitive: "Token",
  algorithm: "—",
  keyLength: "—",
  expiry: null,
  location: "tests/fixtures/session.json",
  line: 7,
  description: "Uncovered a JSON Web Token, which may lead to unauthorized access to web applications and sensitive user data."
}), withPosture({
  name: "kafka-broker",
  primitive: "Certificate",
  algorithm: "RSA",
  keyLength: "2048 bit",
  signature: "SHA256-RSA",
  issuer: "Bank Internal Issuing CA 2",
  validFrom: "Apr 18, 2025",
  expiry: "Apr 18, 2027",
  location: "config/kafka/broker.crt"
}), withPosture({
  name: "ISRG Root X1",
  primitive: "Certificate",
  algorithm: "RSA",
  keyLength: "4096 bit",
  signature: "SHA256-RSA",
  issuer: "ISRG Root X1",
  validFrom: "Jun 04, 2015",
  expiry: "Jun 04, 2035",
  location: "lib/python3.11/site-packages/certifi/cacert.pem"
}), withPosture({
  name: "code-signing-2026",
  primitive: "Certificate",
  algorithm: "RSA",
  keyLength: "4096 bit",
  signature: "SHA384-RSA",
  issuer: "DigiCert Trusted G4 Code Signing RSA4096 SHA384 2021 CA1",
  validFrom: "Sep 02, 2025",
  expiry: "Sep 02, 2026",
  location: "build/signing/codesign.pem"
}), withPosture({
  name: "aws-access-token",
  primitive: "Secret",
  algorithm: "—",
  keyLength: "—",
  expiry: null,
  location: "scripts/backup.sh",
  line: 12,
  description: "Identified a pattern that may indicate AWS credentials, risking unauthorized cloud resource access and data breaches on AWS platforms."
}), withPosture({
  name: "connector-mtls-client",
  primitive: "Certificate",
  algorithm: "ECDSA",
  keyLength: "—",
  signature: "SHA256-ECDSA",
  issuer: "Bank Internal Issuing CA 2",
  validFrom: "Dec 03, 2025",
  expiry: "Dec 03, 2026",
  location: "conf/connectors/client.crt"
}), withPosture({
  name: "SHA1",
  primitive: "Hash",
  algorithm: "SHA1",
  keyLength: "—",
  expiry: null,
  location: "jre/conf/security/java.security",
  oid: "1.3.14.3.2.26"
}), withPosture({
  name: "vpn-gateway",
  primitive: "Certificate",
  algorithm: "RSA",
  keyLength: "2048 bit",
  signature: "SHA1-RSA",
  issuer: "Legacy Enterprise Root CA",
  validFrom: "Aug 19, 2023",
  expiry: "Aug 19, 2026",
  location: "conf/vpn/gateway.crt"
}), withPosture({
  name: "RSA-4096",
  primitive: "Public key",
  algorithm: "RSA",
  keyLength: "4096 bit",
  expiry: null,
  location: "conf/jwt/public.pem"
}), withPosture({
  name: "sso-saml-signing",
  primitive: "Certificate",
  algorithm: "RSA",
  keyLength: "2048 bit",
  signature: "SHA256-RSA",
  issuer: "sso-saml-signing",
  validFrom: "Aug 22, 2024",
  expiry: "Aug 22, 2026",
  location: "conf/saml/idp-signing.crt"
}), withPosture({
  name: "curl-auth-header",
  primitive: "Secret",
  algorithm: "—",
  keyLength: "—",
  expiry: null,
  location: "scripts/healthcheck.sh",
  line: 5,
  description: "Discovered a potential authorization token provided in a curl command header, which could compromise the curl accessed resource."
}), withPosture({
  name: "internal-ca-issuing",
  primitive: "Certificate",
  algorithm: "RSA",
  keyLength: "4096 bit",
  signature: "SHA256-RSA",
  issuer: "Bank Internal Root CA",
  validFrom: "Sep 10, 2021",
  expiry: "Sep 10, 2026",
  location: "conf/ca/issuing-ca.pem"
}), withPosture({
  name: "payments-api",
  primitive: "Certificate",
  algorithm: "ECDSA",
  keyLength: "—",
  signature: "SHA256-ECDSA",
  issuer: "Bank Internal Issuing CA 2",
  validFrom: "Oct 05, 2025",
  expiry: "Oct 05, 2026",
  location: "conf/ssl/payments-api.crt"
}), withPosture({
  name: "MD5",
  primitive: "Hash",
  algorithm: "MD5",
  keyLength: "—",
  expiry: null,
  location: "jre/conf/security/java.security",
  oid: "1.2.840.113549.2.5"
}), withPosture({
  name: "ldap-directory",
  primitive: "Certificate",
  algorithm: "RSA",
  keyLength: "3072 bit",
  signature: "SHA1-RSA",
  issuer: "Legacy Enterprise Root CA",
  validFrom: "Dec 28, 2023",
  expiry: "Dec 28, 2026",
  location: "conf/ldap/ldaps.crt"
}), withPosture({
  name: "private-key",
  primitive: "Secret",
  algorithm: "—",
  keyLength: "—",
  expiry: null,
  location: "docs/setup.md",
  line: 88,
  description: "Identified a Private Key, which may compromise cryptographic security and sensitive data encryption."
}), withPosture({
  name: "mq-broker",
  primitive: "Certificate",
  algorithm: "ECDSA",
  keyLength: "—",
  signature: "SHA384-ECDSA",
  issuer: "Bank Internal Issuing CA 2",
  validFrom: "Jan 30, 2026",
  expiry: "Jan 30, 2027",
  location: "config/mq/broker.crt"
}), withPosture({
  name: "ingress-wildcard",
  primitive: "Certificate",
  algorithm: "ECDSA",
  keyLength: "—",
  signature: "SHA256-ECDSA",
  issuer: "Bank Internal Issuing CA 2",
  validFrom: "Feb 14, 2026",
  expiry: "Feb 14, 2027",
  location: "deploy/ingress/tls.crt"
}), withPosture({
  name: "ECDSA",
  primitive: "Private key",
  algorithm: "ECDSA",
  keyLength: "—",
  expiry: null,
  location: "deploy/ingress/tls.key"
}), withPosture({
  name: "device-enrolment-ca",
  primitive: "Certificate",
  algorithm: "ECDSA",
  keyLength: "—",
  signature: "SHA384-ECDSA",
  issuer: "Bank Internal Root CA",
  validFrom: "Jun 20, 2024",
  expiry: "Jun 20, 2027",
  location: "conf/ca/enrolment-ca.pem"
})];
const AIBOM_CATALOG = [{
  name: "claude-sonnet-4-5",
  provider: "Anthropic",
  version: "2025-09-29",
  task: "Text generation",
  license: "Commercial API",
  parameters: "Undisclosed",
  source: "Hosted API",
  usage: "Ticket summarisation"
}, {
  name: "text-embedding-3-large",
  provider: "OpenAI",
  version: "3.0",
  task: "Embeddings",
  license: "Commercial API",
  parameters: "Undisclosed",
  source: "Hosted API",
  usage: "Knowledge search index"
}, {
  name: "all-MiniLM-L6-v2",
  provider: "Sentence-Transformers",
  version: "2.2.2",
  task: "Embeddings",
  license: "Apache-2.0",
  parameters: "22.7 M",
  source: "Local weights",
  usage: "Duplicate-request detection"
}, {
  name: "distilbert-base-uncased",
  provider: "Hugging Face",
  version: "1.0",
  task: "Classification",
  license: "Apache-2.0",
  parameters: "66 M",
  source: "Local weights",
  usage: "Request category prediction"
}, {
  name: "xgboost-anomaly",
  provider: "Motadata",
  version: "4.1.2",
  task: "Anomaly detection",
  license: "Proprietary",
  parameters: "1.8 M",
  source: "Embedded",
  usage: "Endpoint behaviour scoring"
}, {
  name: "whisper-small",
  provider: "OpenAI",
  version: "1.0",
  task: "Speech-to-text",
  license: "MIT",
  parameters: "244 M",
  source: "Local weights",
  usage: "Call-log transcription"
}, {
  name: "prophet-forecast",
  provider: "Meta",
  version: "1.1.5",
  task: "Forecasting",
  license: "MIT",
  parameters: "N/A",
  source: "Embedded",
  usage: "SLA breach prediction"
}, {
  name: "yolov8n",
  provider: "Ultralytics",
  version: "8.1.0",
  task: "Object detection",
  license: "AGPL-3.0",
  parameters: "3.2 M",
  source: "Local weights",
  usage: "Asset label recognition"
}, {
  name: "legacy-credit-scorer",
  provider: "In-house ML platform",
  version: "0.9.4",
  task: "Credit scoring",
  license: "Proprietary",
  parameters: "4.1 M",
  source: "Local weights",
  usage: "Loan pre-approval",
  eol: "Mar 31, 2026",
  modelCard: false
}, {
  name: "logreg-baseline (retired)",
  provider: "In-house ML platform",
  version: "0.2.0",
  task: "Classification",
  license: "Proprietary",
  parameters: "0.1 M",
  source: "Local weights",
  usage: "Baseline comparison",
  eol: "Dec 31, 2025",
  modelCard: false
}, {
  name: "legacy-scorer.pkl",
  provider: "In-house (legacy)",
  version: "0.1.0",
  task: "Credit scoring",
  license: "Proprietary",
  parameters: "Unknown",
  source: "Local weights",
  usage: "Nightly batch scoring",
  eol: "Jun 30, 2025",
  modelCard: false,
  risk: "pickle-import risk"
}, {
  name: "gpt-4o (loan-assist API)",
  provider: "OpenAI",
  version: "2024-08-06",
  task: "Text generation",
  license: "Commercial API",
  parameters: "Undisclosed",
  source: "Hosted API",
  usage: "Loan assistant",
  eol: "Nov 12, 2026",
  modelCard: false
}, {
  name: "report-summariser",
  provider: "OpenAI",
  version: "1.2",
  task: "Summarisation",
  license: "Commercial API",
  parameters: "Undisclosed",
  source: "Hosted API",
  usage: "Report summaries",
  eol: "Feb 13, 2027",
  modelCard: true
}, {
  name: "langchain",
  provider: "OSS",
  version: "0.1.16",
  task: "Orchestration",
  license: "MIT",
  parameters: "N/A",
  source: "Embedded",
  usage: "Agent orchestration",
  kind: "framework",
  subtitle: "ML framework",
  provenance: "Verified",
  licenseRisk: "LOW",
  eol: "Jun 25, 2026"
}, {
  name: "transformers",
  provider: "OSS",
  version: "4.38.2",
  task: "Model runtime",
  license: "Apache-2.0",
  parameters: "N/A",
  source: "Embedded",
  usage: "Local model loading",
  kind: "framework",
  subtitle: "ML framework",
  provenance: "Verified",
  licenseRisk: "LOW"
}, {
  name: "scikit-learn",
  provider: "OSS",
  version: "1.4.0",
  task: "Classical ML",
  license: "BSD-3-Clause",
  parameters: "N/A",
  source: "Embedded",
  usage: "Feature pipelines",
  kind: "framework",
  subtitle: "ML framework",
  provenance: "Verified",
  licenseRisk: "LOW",
  eol: "Jul 10, 2026"
}, {
  name: "onnxruntime",
  provider: "OSS",
  version: "1.17.0",
  task: "Inference runtime",
  license: "MIT",
  parameters: "N/A",
  source: "Embedded",
  usage: "Model inference",
  kind: "infra",
  subtitle: "Inference runtime",
  provenance: "Verified",
  licenseRisk: "LOW",
  eol: "Jan 25, 2026"
}, {
  name: "torch",
  provider: "OSS",
  version: "2.2.1",
  task: "Model runtime",
  license: "BSD-3-Clause",
  parameters: "N/A",
  source: "Embedded",
  usage: "Tensor runtime",
  kind: "infra",
  subtitle: "Inference runtime",
  provenance: "Verified",
  licenseRisk: "LOW"
}, {
  name: "interest-rate-predictor",
  provider: "In-house ML platform",
  version: "0.8.0",
  task: "Forecasting",
  license: "Proprietary",
  parameters: "0.6 M",
  source: "Local weights",
  usage: "Rate forecasting",
  kind: "local-model-file",
  subtitle: "Model · no model card",
  provenance: "Unverified",
  licenseRisk: "LOW",
  modelCard: false
}, {
  name: "aml-alerts-history",
  provider: "In-house",
  version: "2023-2025",
  task: "Training data",
  license: "Proprietary · PII",
  parameters: "N/A",
  source: "Embedded",
  usage: "Fraud model training",
  kind: "dataset",
  subtitle: "Training data",
  provenance: "Internal",
  licenseRisk: "HIGH"
}, {
  name: "kyc-documents-sample",
  provider: "In-house",
  version: "2024-Q4",
  task: "Training data",
  license: "Proprietary · PII",
  parameters: "N/A",
  source: "Embedded",
  usage: "KYC model evaluation",
  kind: "dataset",
  subtitle: "Training data · PII",
  provenance: "Internal",
  licenseRisk: "HIGH"
}, {
  name: "ticket-corpus-2025",
  provider: "In-house",
  version: "2025",
  task: "Training data",
  license: "Unknown",
  parameters: "N/A",
  source: "Embedded",
  usage: "Summariser fine-tuning",
  kind: "dataset",
  subtitle: "Training data",
  provenance: "Unverified",
  licenseRisk: "HIGH"
}, {
  name: "pgvector",
  provider: "OSS",
  version: "0.7.0",
  task: "Vector store",
  license: "PostgreSQL",
  parameters: "N/A",
  source: "Embedded",
  usage: "Knowledge embeddings",
  kind: "vector-db",
  subtitle: "Vector store · embeddings at rest",
  provenance: "Verified",
  licenseRisk: "LOW"
}, {
  name: "qdrant",
  provider: "Qdrant",
  version: "1.9.0",
  task: "Vector store",
  license: "Apache-2.0",
  parameters: "N/A",
  source: "Embedded",
  usage: "Similarity search",
  kind: "vector-db",
  subtitle: "Vector store · embeddings at rest",
  provenance: "Verified",
  licenseRisk: "LOW",
  eol: "Apr 30, 2026"
}, {
  name: "ticket-summary-prompt",
  provider: "In-house",
  version: "v3",
  task: "Prompt template",
  license: "Proprietary",
  parameters: "N/A",
  source: "Embedded",
  usage: "Ticket summarisation",
  kind: "prompt",
  subtitle: "Prompt template · sends ticket text",
  provenance: "Internal",
  licenseRisk: "LOW"
}, {
  name: "kyc-extraction-prompt",
  provider: "In-house",
  version: "v1",
  task: "Prompt template",
  license: "Proprietary · PII",
  parameters: "N/A",
  source: "Embedded",
  usage: "Document field extraction",
  kind: "prompt",
  subtitle: "Prompt template · sends PII",
  provenance: "Unverified",
  licenseRisk: "HIGH"
}, {
  name: "kb-search-rag",
  provider: "In-house",
  version: "2.1",
  task: "Retrieval pipeline",
  license: "Proprietary",
  parameters: "N/A",
  source: "Embedded",
  usage: "Knowledge-base answers",
  kind: "rag-pipeline",
  subtitle: "RAG pipeline · retrieval + generation",
  provenance: "Internal",
  licenseRisk: "LOW"
}, {
  name: "loan-docs-rag",
  provider: "In-house ML platform",
  version: "0.4",
  task: "Retrieval pipeline",
  license: "Proprietary",
  parameters: "N/A",
  source: "Embedded",
  usage: "Loan document Q&A",
  kind: "rag-pipeline",
  subtitle: "RAG pipeline · no evaluation record",
  provenance: "Unverified",
  licenseRisk: "LOW"
}, {
  name: "bge-small-en",
  provider: "BAAI",
  version: "1.5",
  task: "Embeddings",
  license: "MIT",
  parameters: "33 M",
  source: "Local weights",
  usage: "Ticket similarity",
  kind: "embedding-model",
  subtitle: "Embedding model",
  provenance: "Verified",
  licenseRisk: "LOW"
}];
const OS_PRODUCT_KEY = "os-base";
const EMPTY_DEMO_ENDPOINT = "EP-408";
const isUnscannedDemo = (s11, n) => s11 === EMPTY_DEMO_ENDPOINT && n !== OS_PRODUCT_KEY;
const SCAN_DATES = ["Jun 16, 2026", "Jun 15, 2026", "Jun 14, 2026", "Jun 12, 2026", "Jun 09, 2026", "Jun 04, 2026"];
const appAddedAt = /* @__PURE__ */new Map();
const DEMO_NOW = new Date(2026, 9, 6, 18, 0);
const setAppAddedAt = (s11, n) => {
  const a = n instanceof Date ? n : new Date(n);
  isNaN(a.getTime()) || appAddedAt.set(s11, a);
};
const MONTHS_2 = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const scanDateFor = (s11, n) => {
  const a = appAddedAt.get(s11);
  if (!a) return SCAN_DATES[n];
  const r = a.getTime() + 864e5,
    i = Math.max(0, DEMO_NOW.getTime() - r),
    c = new Date(r + (SCAN_DATES.length - 1 - n) / (SCAN_DATES.length - 1) * i);
  return `${MONTHS_2[c.getMonth()]} ${String(c.getDate()).padStart(2, "0")}, ${c.getFullYear()}`;
};
const isModel = s11 => !s11.excluded && (!s11.kind || s11.kind === "local-model-file" || s11.kind === "hosted-llm" || s11.kind === "embedding-model");
const notExcluded = s11 => !s11.excluded;
const aiRowsOf = s11 => {
  var a, r, i;
  const n = (a = ingestedRows.get(s11)) == null ? void 0 : a["AI BOM"];
  return n != null && n.length ? n.map(toAiBomRow) : (r = countOverrides.get(s11)) != null && r["AI BOM"] ? null : ((i = aiComponentsOfApp(s11)) == null ? void 0 : i.map(toAiRow)) ?? (s11.startsWith("APS-") ? [] : null);
};
const countOverrides = /* @__PURE__ */new Map();
const setCountOverride = (s11, n) => {
  countOverrides.set(s11, n);
};
const ingestedRows = /* @__PURE__ */new Map();
const setIngestedRows = (s11, n) => {
  ingestedRows.set(s11, n);
};
const ingestedAt = /* @__PURE__ */new Map();
const ingestedFormat = /* @__PURE__ */new Map();
const setIngestMeta = (s11, n, a = {}) => {
  ingestedAt.set(s11, n), Object.entries(a).forEach(([r, i]) => ingestedFormat.set(`${s11}:${r}`, i));
};
const ingestVersions = /* @__PURE__ */new Map();
const ingestSnapshots = /* @__PURE__ */new Map();
const recordIngest = (s11, n, a, r, i, c) => {
  const d = {
      ...(countOverrides.get(s11) ?? Object.fromEntries(a.map(f => [f, bomCount(s11, n, f)])))
    },
    h = {
      ...(ingestedRows.get(s11) ?? {})
    },
    p = {};
  return Object.entries(r).forEach(([f, j]) => {
    var x, m, w;
    const g = `${s11}:${f}`;
    if (!ingestSnapshots.has(g)) {
      const A = a.includes(f);
      ingestSnapshots.set(g, {
        versions: A ? bomVersions(s11, n, f) : [],
        pool: A ? inventoryOf(s11, n, f) : []
      });
    }
    d[f] = j.count, (x = j.rows) != null && x.length ? h[f] = j.rows : delete h[f], countOverrides.set(s11, d), ingestedRows.set(s11, h);
    const b = (m = j.rows) != null && m.length ? inventoryOf(s11, n, f) : null;
    ingestVersions.set(g, [...(ingestVersions.get(g) ?? []), {
      ...j,
      at: i,
      by: c,
      pool: b
    }]), p[f] = (w = bomVersions(s11, n, f)[0]) == null ? void 0 : w.v;
  }), p;
};
const currentFingerprint = (s11, n, a) => inventoryOf(s11, n, a).map(r => `${r.name}@${r.version}`).sort().join("|");
const fileFingerprint = (s11, n) => (s11 === "SBOM" ? n.map(toSbomRow).map(a => `${a.name}@${a.version}`) : s11 === "CBOM" ? n.map(toCryptoRow).map(a => `${a.name}@${cryptoVersion(a)}`) : n.map(toAiBomRow).filter(notExcluded).map(a => `${a.name}@${a.version}`)).sort().join("|");
const snapshotRows = (s11, n, a) => {
  var c, d;
  const r = ingestSnapshots.get(`${s11}:${n}`);
  if (!r) return;
  const i = r.versions.length ? Math.max(...r.versions.map(h => h.v)) : 0;
  return a <= i ? r.pool : ((d = (c = ingestVersions.get(`${s11}:${n}`)) == null ? void 0 : c[a - i - 1]) == null ? void 0 : d.pool) ?? null;
};
const snapshotDiff = (s11, n, a, r) => {
  const i = ingestSnapshots.get(`${s11}:${n}`);
  if (!i) return null;
  const c = i.versions.length ? Math.max(...i.versions.map(p => p.v)) : 0;
  if (r <= c) return null;
  const d = snapshotRows(s11, n, a),
    h = snapshotRows(s11, n, r);
  return !d || !h ? null : sbomDiff(d, h);
};
const ingestedVersions = (s11, n, a) => {
  const r = ingestVersions.get(`${s11}:${a}`);
  if (!(r != null && r.length)) return null;
  const i = ingestSnapshots.get(`${s11}:${a}`),
    c = i.versions.length ? Math.max(...i.versions.map(j => j.v)) : 0,
    d = a === "SBOM" ? "component" : a === "CBOM" ? "crypto asset" : "model",
    h = i.versions.map(j => ({
      ...j,
      state: "Superseded",
      expiresInDays: null
    }));
  let p = i.pool,
    f = i.pool.length;
  return r.forEach((j, g) => {
    const b = c + g + 1,
      x = g === r.length - 1,
      m = p && j.pool ? sbomDiff(p, j.pool) : null,
      w = m ? m.added.length : Math.max(0, j.count - f),
      A = m ? m.removed.length : Math.max(0, f - j.count),
      E = m ? m.updated.length : 0,
      z = m ? [...m.added, ...m.updated].reduce((C, T) => {
        var W;
        return C + (((W = T.cves) == null ? void 0 : W.length) ?? 0);
      }, 0) : 0,
      v = b === 1;
    h.unshift({
      v: b,
      generatedAt: j.at,
      state: x ? "Current" : "Superseded",
      expiresInDays: null,
      added: w,
      removed: A,
      updated: E,
      cves: z,
      change: v ? `${a} ingested` : [w ? `+${w} ${d}${w === 1 ? "" : "s"}` : null, E ? `${E} updated` : null, A ? `${A} removed` : null].filter(Boolean).join(" · ") || "no change",
      format: j.format,
      runs: [{
        timestamp: j.at,
        trigger: "manual",
        duration: "0m 01s",
        result: "Success",
        outcome: `${j.file} uploaded → v${b}`
      }],
      gapLabel: `Uploaded by ${j.by} · ${j.file}`
    }), p = j.pool, f = j.count;
  }), h;
};
const PURL_ECOSYSTEMS = {
  maven: "Maven",
  npm: "Npm",
  pypi: "PyPI",
  nuget: "NuGet",
  golang: "Golang",
  gem: "RubyGems",
  cargo: "Cargo",
  deb: "Deb",
  rpm: "RPM",
  apk: "APK",
  composer: "Composer"
};
const CDX_TYPE_LABEL = {
  "operating-system": "Operating-System"
};
const toSbomRow = s11 => {
  var i;
  const n = SBOM_CATALOG.find(c => c.name === s11.name && c.version === s11.version),
    a = s11.purl ?? "",
    r = (i = a.match(/^pkg:([a-z]+)\//)) == null ? void 0 : i[1];
  return {
    name: s11.name,
    version: s11.version ?? "—",
    type: CDX_TYPE_LABEL[s11.type] ?? "Library",
    ecosystem: r ? PURL_ECOSYSTEMS[r] ?? r : "Not reported",
    purl: a,
    license: s11.license ?? "Not declared",
    cves: n == null ? void 0 : n.cves
  };
};
const MONTHS_3 = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const CRYPTO_PRIMITIVES = {
  ae: "Cipher",
  "block-cipher": "Cipher",
  "stream-cipher": "Cipher",
  hash: "Hash",
  signature: "Signature",
  "key-agree": "Key agreement",
  kem: "Key agreement",
  mac: "MAC",
  pke: "Public-key encryption"
};
const KEY_MATERIAL = {
  "public-key": "Public key",
  "private-key": "Private key",
  token: "Token",
  "secret-key": "Secret"
};
const formatDate = s11 => {
  const n = s11 ? new Date(s11) : null;
  return n && !isNaN(n.getTime()) ? `${MONTHS_3[n.getMonth()]} ${String(n.getDate()).padStart(2, "0")}, ${n.getFullYear()}` : null;
};
const toCryptoRow = s11 => {
  const n = s11.crypto ?? {},
    a = n.assetType === "certificate" ? "Certificate" : n.assetType === "protocol" ? "Protocol" : n.assetType === "related-crypto-material" ? KEY_MATERIAL[n.materialType ?? ""] ?? (s11.description || s11.line != null ? "Secret" : "Key material") : CRYPTO_PRIMITIVES[n.primitive ?? ""] ?? "Algorithm",
    r = a === "Secret" || a === "Token",
    i = {
      name: s11.name,
      primitive: a,
      algorithm: r ? "—" : n.algorithm ?? (a === "Protocol" ? n.protocol ?? s11.name : s11.name.replace(/[-_ ]\d{3,5}$/, "")),
      keyLength: n.keyBits ? `${n.keyBits} bit` : "—",
      signature: n.signature,
      issuer: n.issuer,
      validFrom: formatDate(n.notValidBefore),
      expiry: formatDate(n.notValidAfter),
      location: s11.location ?? "—",
      line: s11.line,
      oid: n.oid,
      description: s11.description,
      protocol: n.protocol
    };
  return {
    ...i,
    posture: cryptoPosture(i)
  };
};
const cryptoLocation = s11 => s11.line != null ? `${s11.location}:${s11.line}` : s11.location;
const cryptoVersion = s11 => s11.primitive === "Certificate" ? s11.expiry ?? "" : ["Public key", "Private key", "Secret", "Token", "Key material"].includes(s11.primitive) ? cryptoLocation(s11) : "";
const AI_KINDS = ["hosted-llm", "local-model-file", "embedding-model", "framework", "vector-db", "prompt", "dataset", "infra", "rag-pipeline"];
const toAiBomRow = s11 => {
  const n = s11.props ?? {},
    a = n["airom:kind"] ?? (s11.type === "machine-learning-model" ? "local-model-file" : s11.type === "data" ? "dataset" : s11.type === "framework" || s11.type === "library" ? "framework" : "infra"),
    r = AI_KINDS.includes(a) ? a : a === "library" ? "framework" : a === "service" ? "infra" : "dataset",
    i = n["airom:eol.state"];
  return {
    ref: s11.bomRef,
    purl: s11.purl,
    excluded: s11.scope === "excluded",
    eolState: i === "supported" || i === "deprecated" || i === "retired" ? i : void 0,
    name: s11.name,
    provider: n["airom:model.provider"] ?? n["airom:provider"] ?? "—",
    version: s11.version ?? n["airom:model.id"] ?? "—",
    task: a,
    license: s11.license ?? "Not reported",
    parameters: "—",
    source: a === "hosted-llm" || a === "service" ? "Hosted API" : a === "local-model-file" || a === "embedding-model" ? "Local weights" : "Embedded",
    usage: s11.location ? `${s11.location}${s11.line != null ? `:${s11.line}` : ""}` : "—",
    kind: r,
    subtitle: a
  };
};
const bomCount = (s11, n, a) => {
  var c, d, h, p;
  const r = countOverrides.get(s11);
  if (r) return a === "AI BOM" && (d = (c = ingestedRows.get(s11)) == null ? void 0 : c["AI BOM"]) != null && d.length ? aiRowsOf(s11).filter(notExcluded).length : ((p = (h = ingestedRows.get(s11)) == null ? void 0 : h[a]) == null ? void 0 : p.length) ?? r[a] ?? 0;
  if (a === "AI BOM" && aiRowsOf(s11)) return aiRowsOf(s11).filter(notExcluded).length;
  const i = hash(`${s11}:${n}:${a}`);
  return isUnscannedDemo(s11, n) ? a === "SBOM" ? 8 + i % 34 : a === "CBOM" ? i % 4 : i % 3 : a === "SBOM" ? n === OS_PRODUCT_KEY ? 24 + i % 190 : 42 + i % 210 : a === "CBOM" ? 3 + i % 9 : n === OS_PRODUCT_KEY ? 0 : i % 6;
};
const retentionOf = (s11, n, a) => {
  var d;
  const {
      keepVersions: r
    } = RETENTION,
    i = ((d = ingestSnapshots.get(`${s11}:${a}`)) == null ? void 0 : d.versions.length) === 0;
  return {
    deleted: ingestedAt.has(s11) || i ? 0 : hash(`${s11}:${n}:${a}:retained`) % 6,
    keepVersions: r
  };
};
const SCAN_TIMES = ["08:33 AM", "06:12 AM", "06:40 PM", "11:20 PM", "02:47 PM", "09:05 AM"];
const BOM_FORMATS = {
  SBOM: "CycloneDX 1.7",
  CBOM: "CycloneDX 1.6",
  "AI BOM": "CycloneDX 1.6"
};
const SCAN_TOOLS = {
  SBOM: "Trivy 0.72.0",
  CBOM: "CBOMkit-theia",
  "AI BOM": "AIROM 0.4.6"
};
const bomVersions = (s11, n, a) => {
  const r = ingestedVersions(s11, n, a);
  if (r) return r;
  const i = bomCount(s11, n, a);
  if (i === 0) return [];
  const c = hash(`${s11}:${n}:${a}:versions`),
    d = ingestedAt.get(s11);
  if (d) {
    const f = countOverrides.has(s11);
    return [{
      v: 1,
      generatedAt: d,
      state: "Current",
      expiresInDays: null,
      added: i,
      removed: 0,
      updated: 0,
      cves: a === "SBOM" ? sbomRows(s11, n).reduce((j, g) => {
        var b;
        return j + (((b = g.cves) == null ? void 0 : b.length) ?? 0);
      }, 0) : 0,
      change: f ? `${a} ingested` : "initial agent scan",
      format: ingestedFormat.get(`${s11}:${a}`) ?? BOM_FORMATS[a],
      runs: [{
        timestamp: d,
        trigger: "manual",
        duration: "0m 01s",
        result: "Success",
        outcome: f ? `${a} ingested` : `first ${a} generated`
      }],
      gapLabel: f ? `${a} ingested` : `1 scan · initial agent scan, first ${a} generated`
    }];
  }
  const h = 3,
    p = [];
  for (let f = h; f >= 1; f--) {
    const j = hash(`${s11}:${n}:${a}:v${f}`),
      g = f === 1,
      b = g ? null : versionDiff(s11, n, a, f - 1, f),
      x = b ? b.added.length : i,
      m = b ? b.removed.length : 0,
      w = b ? b.updated.length : 0,
      A = b ? [...b.added, ...b.updated].reduce((W, _) => {
        var G;
        return W + (((G = _.cves) == null ? void 0 : G.length) ?? 0);
      }, 0) : a === "SBOM" ? sbomRows(s11, n).reduce((W, _) => {
        var G;
        return W + (((G = _.cves) == null ? void 0 : G.length) ?? 0);
      }, 0) : 0,
      E = g ? 1 : 1 + j % 3,
      z = Math.max(0, E - 1),
      v = Math.min(SCAN_DATES.length - 1, h - f + c % 3),
      C = [];
    for (let W = 0; W < E; W++) {
      const _ = hash(`${s11}:${n}:${a}:v${f}:r${W}`),
        G = !g && W === E - 1 && _ % 5 === 0;
      C.push({
        timestamp: `${scanDateFor(s11, Math.min(SCAN_DATES.length - 1, v + W))} ${SCAN_TIMES[(_ + W) % SCAN_TIMES.length]}`,
        trigger: _ % 3 === 0 ? "manual" : _ % 3 === 1 ? "scheduled" : "agent check-in",
        duration: `${1 + _ % 3}m ${String(_ % 60).padStart(2, "0")}s`,
        result: G ? "Failed" : "Success",
        outcome: G ? "—" : W === 0 ? g ? `first ${a} generated` : `+${x}${m ? ` · −${m}` : ""} → v${f}` : "no change"
      });
    }
    const T = C[0].timestamp;
    p.push({
      v: f,
      generatedAt: T,
      state: f === h ? "Current" : "Superseded",
      expiresInDays: null,
      added: x,
      removed: m,
      updated: w,
      cves: A,
      change: g ? "initial agent scan" : [x ? `+${x} component${x === 1 ? "" : "s"}` : null, w ? `${w} updated` : null, m ? `${m} removed` : null].filter(Boolean).join(" · ") || "metadata only",
      format: BOM_FORMATS[a],
      runs: C,
      gapLabel: g ? `1 scan · initial agent scan, first ${a} generated` : `${E} scan${E === 1 ? "" : "s"} between v${f - 1} and v${f}${z ? ` · ${z} found no change` : ""}`
    });
  }
  return p;
};
function takeFrom(s11, n, a) {
  const r = Math.min(a, s11.length);
  return Array.from({
    length: r
  }, (i, c) => s11[(n + c * 3) % s11.length]);
}
const bumpVersion = (s11, n) => {
  const a = s11.split("."),
    r = a.length - 1,
    i = parseInt(a[r].replace(/\D/g, ""), 10);
  return isNaN(i) ? `${s11}-${n}` : (a[r] = a[r].replace(/\d+/, String(i + n)), a.join("."));
};
const COMPONENT_POPULARITY = {
  openssl: 94,
  zlib: 92,
  libcurl4: 88,
  "Microsoft.NETCore.App.Runtime": 74,
  "openjdk-17-jre-headless": 62,
  "python3.11": 58,
  nodejs: 52,
  "falcon-sensor": 86,
  "com.motadata.agent-core": 84,
  "com.motadata.telemetry": 78,
  "google-chrome-stable": 80,
  "p7zip-full": 66,
  libxml2: 60,
  firefox: 44,
  libc6: 56,
  "ca-certificates": 34,
  "Newtonsoft.Json": 64,
  "System.Text.Json": 58,
  lodash: 62,
  axios: 46,
  react: 38,
  requests: 50,
  urllib3: 54,
  "golang.org/x/net": 36,
  "golang.org/x/crypto": 34,
  "node-forge": 24,
  pycryptodome: 22,
  Serilog: 30,
  nginx: 30,
  "postgresql-15": 24,
  "redis-server": 22,
  tomcat9: 28,
  "apache-poi": 20,
  "hibernate-core": 18,
  "spring-core": 32,
  "log4j-core": 48,
  "jackson-databind": 40,
  "commons-text": 26,
  "commons-collections": 20,
  "in.hdfc.auth-sdk": 12
};
const popularityOf = s11 => COMPONENT_POPULARITY[s11] ?? 30;
const PROPRIETARY = /* @__PURE__ */new Set(["falcon-sensor", "com.motadata.agent-core", "com.motadata.telemetry", "google-chrome-stable", "p7zip-full", "libxml2", "firefox", "libc6", "ca-certificates"]);
const isAppId = s11 => s11.startsWith("APS-");
const appOs = /* @__PURE__ */new Map();
const setAppOs = (s11, n) => {
  n ? appOs.set(s11, n) : appOs.delete(s11);
};
const packageManagerOf = s11 => s11 ? /windows|mac\s?os|darwin/i.test(s11) ? "none" : /red hat|rhel|oracle linux|centos|rocky|alma|fedora|suse/i.test(s11) ? "rpm" : "deb" : null;
const RPM_NAMES = {
  libcurl4: "libcurl",
  libc6: "glibc",
  "postgresql-15": "postgresql",
  "redis-server": "redis",
  tomcat9: "tomcat",
  "openjdk-17-jre-headless": "java-17-openjdk-headless",
  "p7zip-full": "p7zip"
};
const toRpm = (s11, n) => {
  var d;
  const a = ((d = n.match(/\b(\d+)\./)) == null ? void 0 : d[1]) ?? "9",
    r = /oracle/i.test(n) ? "oracle" : "redhat",
    i = RPM_NAMES[s11.name] ?? s11.name,
    c = `${s11.version.replace(/ubuntu.*$/, "")}-${1 + hash(`${i}@${s11.version}:el${a}`) % 40}.el${a}`;
  return {
    ...s11,
    name: i,
    version: c,
    ecosystem: "RPM",
    purl: `pkg:rpm/${r}/${i}@${c}?distro=${r === "oracle" ? "ol" : "rhel"}-${a}`
  };
};
const sbomRows = (s11, n) => {
  var m;
  const a = (m = ingestedRows.get(s11)) == null ? void 0 : m.SBOM;
  if (a != null && a.length) return a.map(toSbomRow);
  const r = bomCount(s11, n, "SBOM"),
    i = hash(`${s11}:${n}:sbom`),
    c = mockEndpoints.find(w => w.id === s11),
    d = n === OS_PRODUCT_KEY && !!c,
    h = (c == null ? void 0 : c.osName) ?? appOs.get(s11) ?? null,
    p = packageManagerOf(h),
    f = d ? Math.max(0, r - 1) : r,
    j = SBOM_CATALOG.filter(w => !isAppId(s11) || !PROPRIETARY.has(w.name)).filter(w => w.ecosystem !== "Deb" || p !== "none").map(w => ({
      c: w,
      k: hash(`${s11}:${n}:${w.name}`) % 1e3 / 10 - popularityOf(w.name)
    })).sort((w, A) => w.k - A.k).map(w => w.c),
    g = Math.min(j.length, 8 + i % 11),
    b = j.slice(0, g),
    x = [];
  for (let w = 0; w < f; w++) {
    const A = b[w % g],
      E = Math.floor(w / g);
    if (E === 0) {
      x.push(A);
      continue;
    }
    const z = bumpVersion(A.version, E),
      {
        cves: v,
        ...C
      } = A;
    x.push({
      ...C,
      version: z,
      purl: A.purl.replace(/@[^@]*$/, `@${z}`)
    });
  }
  return p === "rpm" && h && x.forEach((w, A) => {
    w.ecosystem === "Deb" && (x[A] = toRpm(w, h));
  }), d && c && x.unshift({
    name: c.osName,
    version: c.version ?? "—",
    type: "Operating-System",
    ecosystem: "Operating System",
    purl: "",
    license: "Not declared"
  }), x;
};
const cryptoRows = (s11, n) => {
  var a, r;
  return (r = (a = ingestedRows.get(s11)) == null ? void 0 : a.CBOM) != null && r.length ? ingestedRows.get(s11).CBOM.map(toCryptoRow) : takeFrom(CBOM_CATALOG, hash(`${s11}:${n}:cbom`), bomCount(s11, n, "CBOM"));
};
const aiModels = (s11, n) => {
  var a;
  return ((a = aiRowsOf(s11)) == null ? void 0 : a.filter(isModel)) ?? takeFrom(AIBOM_CATALOG.filter(r => !r.kind || r.kind === "local-model-file" || r.kind === "hosted-llm"), hash(`${s11}:${n}:aibom`), bomCount(s11, n, "AI BOM"));
};
const aiRows = (s11, n) => aiRowsOf(s11) ?? takeFrom(AIBOM_CATALOG, hash(`${s11}:${n}:aibom`), Math.min(AIBOM_CATALOG.length, bomCount(s11, n, "AI BOM")));
const aiComponents = (s11, n) => aiRows(s11, n).filter(notExcluded);
const previousVersion = (s11, n) => {
  const a = s11.split("."),
    r = n === "major" ? 0 : n === "minor" ? 1 : 2;
  for (; a.length <= r;) a.push("0");
  const i = parseInt(a[r].replace(/\D/g, ""), 10);
  a[r] = String((isNaN(i) ? 0 : i) + 1);
  for (let c = r + 1; c < a.length; c++) a[c] = "0";
  return a.join(".");
};
const inventoryOf = (s11, n, a) => a === "SBOM" ? sbomRows(s11, n).map(r => ({
  name: r.name,
  version: r.version,
  ecosystem: r.ecosystem,
  cves: r.cves,
  purl: r.purl,
  license: r.license,
  type: r.type
})) : a === "CBOM" ? cryptoRows(s11, n).map(r => ({
  name: r.name,
  version: cryptoVersion(r),
  ecosystem: r.algorithm,
  cves: void 0,
  type: r.primitive,
  crypto: r
})) : aiComponents(s11, n).map(r => ({
  name: r.name,
  version: r.version,
  ecosystem: r.provider,
  cves: void 0,
  purl: r.purl ?? r.ref,
  license: r.license,
  origin: r.source,
  type: r.task
}));
const sbomDiff = (s11, n) => {
  const a = g => ({
      name: g.name,
      ecosystem: g.ecosystem,
      cves: g.cves,
      purl: g.purl,
      license: g.license,
      origin: g.origin,
      componentType: g.type,
      crypto: g.crypto
    }),
    r = g => `${g.name}@${g.version ?? ""}`,
    i = /* @__PURE__ */new Map();
  s11.forEach(g => i.set(r(g), [...(i.get(r(g)) ?? []), g]));
  const c = [],
    d = [];
  n.forEach(g => {
    const b = i.get(r(g));
    b != null && b.length ? (b.pop(), c.push({
      kind: "Unchanged",
      ...a(g),
      version: g.version
    })) : d.push(g);
  });
  const h = [...i.values()].flat(),
    p = [],
    f = [];
  d.forEach(g => {
    const b = w => {
        var A;
        return (A = w.purl) == null ? void 0 : A.replace(/@[^@?#]*([?#].*)?$/, "");
      },
      x = h.findIndex(w => w.name === g.name && b(w) === b(g)),
      m = x >= 0 ? x : h.findIndex(w => w.name === g.name);
    if (m >= 0) {
      const w = h.splice(m, 1)[0];
      p.push({
        kind: "Updated",
        ...a(g),
        fromVersion: w.version,
        version: g.version
      });
    } else f.push({
      kind: "Added",
      ...a(g),
      version: g.version
    });
  });
  const j = h.map(g => ({
    kind: "Removed",
    ...a(g),
    version: g.version
  }));
  return {
    added: f,
    updated: p,
    removed: j,
    unchangedEntries: c,
    unchanged: c.length
  };
};
const versionDiff = (s11, n, a, r, i) => {
  const c = snapshotDiff(s11, a, r, i);
  if (c) return c;
  const d = inventoryOf(s11, n, a);
  if (!d.length) return {
    added: [],
    updated: [],
    removed: [],
    unchangedEntries: [],
    unchanged: 0
  };
  const h = hash(`${s11}:${n}:${a}:${r}-${i}`),
    p = 1 + h % 3,
    f = 1 + (h >>> 3) % 2,
    j = (h >>> 6) % 2,
    g = (v, C) => Array.from({
      length: C
    }, (T, W) => d[(h + v + W * 5) % d.length]),
    b = v => ({
      name: v.name,
      ecosystem: v.ecosystem,
      cves: v.cves,
      purl: v.purl,
      license: v.license,
      origin: v.origin,
      componentType: v.type,
      crypto: v.crypto
    }),
    x = g(11, p).map(v => ({
      kind: "Added",
      ...b(v),
      version: v.version
    })),
    m = a === "CBOM" ? d.filter(v => {
      var C;
      return ((C = v.crypto) == null ? void 0 : C.primitive) === "Certificate" && v.crypto.expiry;
    }) : [],
    w = a === "CBOM" ? (m.length ? Array.from({
      length: Math.min(f, m.length)
    }, (v, C) => m[(h + 41 + C * 5) % m.length]) : []).filter((v, C, T) => T.indexOf(v) === C).map(v => ({
      kind: "Updated",
      ...b(v),
      fromVersion: v.version.replace(/\d{4}$/, C => String(+C - 1)),
      version: v.version
    })) : g(41, f).map((v, C) => {
      const T = (h + C) % 5 === 0 ? "major" : (h + C) % 3 === 0 ? "minor" : "patch";
      return {
        kind: "Updated",
        ...b(v),
        fromVersion: v.version,
        version: previousVersion(v.version, T),
        bump: T
      };
    }),
    A = g(83, j).map(v => ({
      kind: "Removed",
      ...b(v),
      version: v.version
    })),
    E = new Set([...x, ...w, ...A].map(v => v.name)),
    z = d.filter(v => !E.has(v.name)).map(v => ({
      kind: "Unchanged",
      ...b(v),
      version: v.version
    }));
  return {
    added: x,
    updated: w,
    removed: A,
    unchangedEntries: z,
    unchanged: z.length
  };
};
const fullInventory = (s11, n, a) => a === "SBOM" ? sbomRows(s11, n).map(r => ({
  name: r.name,
  version: r.version,
  type: r.type.toLowerCase(),
  purl: r.purl,
  license: r.license
})) : a === "CBOM" ? cryptoRows(s11, n).map(r => ({
  name: r.name,
  version: cryptoVersion(r),
  type: "cryptographic-asset",
  crypto: r
})) : aiComponents(s11, n).map(r => ({
  name: r.name,
  version: r.version,
  type: r.task.toLowerCase(),
  purl: r.purl,
  license: r.license
}));
const dependencyGraph = (s11, n) => {
  const a = sbomRows(s11, n),
    r = G => `${G.name}@${G.version}`,
    i = G => G.slice(0, G.lastIndexOf("@")),
    c = seededRandom(`${s11}:${n}:deps`),
    d = [],
    h = /* @__PURE__ */new Set();
  a.forEach((G, Z) => {
    Z % 3 !== 0 || h.has(G.name) || (h.add(G.name), d.push(G));
  });
  const p = new Set(d.map(r)),
    f = a.filter(G => !p.has(r(G))),
    j = Math.round(f.length * 0.25),
    g = f.slice(0, f.length - j),
    b = f.slice(f.length - j),
    x = /* @__PURE__ */new Map(),
    m = /* @__PURE__ */new Map(),
    w = [0.34, 0.22, 0.16, 0.12, 0.09, 0.07];
  let A = d.map(r),
    E = 0;
  w.forEach((G, Z) => {
    const ye = Z === w.length - 1 ? g.length - E : Math.round(g.length * G),
      Y = g.slice(E, E + ye);
    E += ye, !(!Y.length || !A.length) && (Y.forEach(oe => {
      const me = r(oe),
        se = 1 + (c() < 0.18 ? 1 : 0),
        Se = [];
      for (let ge = 0; ge < se; ge++) {
        const P = A[Math.floor(c() * A.length)];
        P !== me && !Se.includes(P) && Se.push(P);
      }
      Se.forEach(ge => {
        const P = x.get(ge) ?? [];
        P.some($ => $ === me || i($) === oe.name) || (x.set(ge, [...P, me]), m.set(me, (m.get(me) ?? 0) + 1));
      });
    }), A = Y.map(r));
  });
  const z = new Map(a.map(G => [r(G), G])),
    v = /* @__PURE__ */new Set();
  let C = 0,
    T = 0;
  const W = (G, Z) => {
      var me;
      const ye = z.get(G);
      C = Math.max(C, Z);
      const Y = {
        key: G,
        name: (ye == null ? void 0 : ye.name) ?? G,
        version: (ye == null ? void 0 : ye.version) ?? "—",
        purl: (ye == null ? void 0 : ye.purl) ?? "",
        uses: m.get(G) ?? 1,
        cves: ((me = ye == null ? void 0 : ye.cves) == null ? void 0 : me.length) ?? 0,
        children: []
      };
      if (v.has(G)) return Y.repeat = true, Y;
      v.add(G);
      const oe = x.get(G) ?? [];
      return T += oe.length, Y.children = oe.map(se => W(se, Z + 1)), Y;
    },
    _ = d.map(G => W(r(G), 1));
  return {
    rootLabel: n === OS_PRODUCT_KEY ? "OS / base platform" : n,
    direct: d.length,
    transitive: g.length,
    maxDepth: C,
    notInGraph: j,
    standalone: b.map(G => {
      var Z;
      return {
        key: r(G),
        name: G.name,
        version: G.version,
        purl: G.purl,
        uses: 0,
        cves: ((Z = G.cves) == null ? void 0 : Z.length) ?? 0,
        children: []
      };
    }),
    total: a.length,
    edges: T + d.length,
    tree: _
  };
};
const CVE_RATINGS = {
  "CVE-2021-44228": {
    ratings: [{
      source: "nvd",
      severity: "Critical",
      score: 10
    }, {
      source: "ghsa",
      severity: "Critical",
      score: 10
    }],
    cwe: "CWE-917",
    published: "Dec 10, 2021",
    kev: true,
    description: "Apache Log4j2 JNDI features used in configuration, log messages and parameters do not protect against attacker-controlled LDAP and other JNDI endpoints. An attacker who can control log messages can execute arbitrary code loaded from those servers when message lookup substitution is enabled.",
    recommendation: "Upgrade log4j-core to version 2.15.0, 2.3.1, 2.12.2"
  },
  "CVE-2021-45046": {
    ratings: [{
      source: "nvd",
      severity: "Critical",
      score: 9
    }],
    cwe: "CWE-917",
    published: "Dec 14, 2021",
    kev: true,
    description: "The fix for CVE-2021-44228 in Apache Log4j 2.15.0 was incomplete in certain non-default configurations. Attackers controlling Thread Context Map input can still craft malicious input using a JNDI lookup pattern.",
    recommendation: "Upgrade log4j-core to version 2.16.0, 2.12.2"
  },
  "CVE-2021-44832": {
    ratings: [{
      source: "nvd",
      severity: "Medium",
      score: 6.6
    }],
    cwe: "CWE-20",
    published: "Dec 28, 2021",
    description: "Apache Log4j2 versions up to 2.17.0 are vulnerable to remote code execution when an attacker with permission to modify the logging configuration file sets up a JDBC Appender with a JNDI URI.",
    recommendation: "Upgrade log4j-core to version 2.17.1, 2.12.4, 2.3.2"
  },
  "CVE-2022-3602": {
    ratings: [{
      source: "nvd",
      severity: "High",
      score: 7.5
    }],
    cwe: "CWE-787",
    published: "Nov 01, 2022",
    description: "A buffer overrun can be triggered in X.509 certificate verification, specifically in name constraint checking. A crafted email address in a certificate can overflow four attacker-controlled bytes on the stack.",
    recommendation: "Upgrade openssl to version 3.0.7"
  },
  "CVE-2022-3786": {
    ratings: [{
      source: "nvd",
      severity: "High",
      score: 7.5
    }],
    cwe: "CWE-120",
    published: "Nov 01, 2022",
    description: 'A buffer overrun can be triggered in X.509 certificate verification, specifically in name constraint checking. A crafted email address can overflow an arbitrary number of bytes containing the "." character on the stack.',
    recommendation: "Upgrade openssl to version 3.0.7"
  },
  "CVE-2023-0286": {
    ratings: [{
      source: "nvd",
      severity: "High",
      score: 7.4
    }],
    cwe: "CWE-843",
    published: "Feb 08, 2023",
    description: "There is a type confusion vulnerability relating to X.400 address processing inside an X.509 GeneralName. An attacker may be able to read memory contents or cause a denial of service.",
    recommendation: "Upgrade openssl to version 3.0.8, 1.1.1t"
  },
  "CVE-2022-22968": {
    ratings: [{
      source: "nvd",
      severity: "Medium",
      score: 5.3
    }],
    cwe: "CWE-178",
    published: "Apr 14, 2022",
    description: "In Spring Framework, the patterns for disallowedFields on a DataBinder are case sensitive, so a field is not effectively protected unless it is listed with both upper and lower case for its first character.",
    recommendation: "Upgrade spring-core to version 5.3.19, 5.2.21"
  },
  "CVE-2022-22970": {
    ratings: [{
      source: "nvd",
      severity: "Medium",
      score: 5.3
    }],
    cwe: "CWE-770",
    published: "May 12, 2022",
    description: "Applications that handle file uploads are vulnerable to a denial-of-service attack if they rely on data binding to set a MultipartFile or javax.servlet.Part to a field in a model object.",
    recommendation: "Upgrade spring-core to version 5.3.20, 5.2.22"
  },
  "CVE-2022-42003": {
    ratings: [{
      source: "nvd",
      severity: "High",
      score: 7.5
    }],
    cwe: "CWE-502",
    published: "Oct 02, 2022",
    description: "In FasterXML jackson-databind, resource exhaustion can occur because of a lack of a check in primitive value deserializers to avoid deep wrapper array nesting, when the UNWRAP_SINGLE_VALUE_ARRAYS feature is enabled.",
    recommendation: "Upgrade jackson-databind to version 2.12.7.1, 2.13.4.2"
  },
  "CVE-2022-42004": {
    ratings: [{
      source: "nvd",
      severity: "High",
      score: 7.5
    }],
    cwe: "CWE-502",
    published: "Oct 02, 2022",
    description: "In FasterXML jackson-databind, resource exhaustion can occur because of a lack of a check in BeanDeserializer._deserializeFromArray to prevent use of deeply nested arrays.",
    recommendation: "Upgrade jackson-databind to version 2.12.7.1, 2.13.4"
  },
  "CVE-2020-36518": {
    ratings: [{
      source: "nvd",
      severity: "High",
      score: 7.5
    }],
    cwe: "CWE-787",
    published: "Mar 11, 2022",
    description: "jackson-databind before 2.13.0 allows a Java StackOverflow exception and denial of service via a large depth of nested objects.",
    recommendation: "Upgrade jackson-databind to version 2.12.6.1, 2.13.2.1"
  },
  "CVE-2022-42889": {
    ratings: [{
      source: "nvd",
      severity: "Critical",
      score: 9.8
    }],
    cwe: "CWE-94",
    published: "Oct 13, 2022",
    description: 'Apache Commons Text performs variable interpolation, and the default lookups "script", "dns" and "url" can execute arbitrary code or contact remote servers when the interpolated input is untrusted.',
    recommendation: "Upgrade commons-text to version 1.10.0"
  },
  "CVE-2015-6420": {
    ratings: [{
      source: "nvd",
      severity: "High",
      score: 7.5
    }],
    cwe: "CWE-502",
    published: "Dec 15, 2015",
    description: "Serialized-object interfaces in certain Java applications using the Apache Commons Collections library allow remote attackers to execute arbitrary commands via a crafted serialized Java object.",
    recommendation: "Upgrade commons-collections to version 3.2.2"
  },
  "CVE-2021-23337": {
    ratings: [{
      source: "nvd",
      severity: "High",
      score: 7.2
    }, {
      source: "ghsa",
      severity: "High",
      score: 7.2
    }],
    cwe: "CWE-94",
    published: "Feb 15, 2021",
    description: "Lodash versions prior to 4.17.21 are vulnerable to Command Injection via the template function.",
    recommendation: "Upgrade lodash to version 4.17.21"
  },
  "CVE-2020-28500": {
    ratings: [{
      source: "nvd",
      severity: "Medium",
      score: 5.3
    }],
    cwe: null,
    published: "Feb 15, 2021",
    description: "Lodash versions prior to 4.17.21 are vulnerable to Regular Expression Denial of Service (ReDoS) via the toNumber, trim and trimEnd functions.",
    recommendation: "Upgrade lodash to version 4.17.21"
  },
  "CVE-2022-24771": {
    ratings: [{
      source: "nvd",
      severity: "High",
      score: 7.5
    }],
    cwe: "CWE-347",
    published: "Mar 18, 2022",
    description: "Prior to version 1.3.0, RSA PKCS#1 v1.5 signature verification code in node-forge is lenient in checking the digest algorithm structure, which can allow a crafted structure to forge a signature.",
    recommendation: "Upgrade node-forge to version 1.3.0"
  },
  "CVE-2022-24772": {
    ratings: [{
      source: "nvd",
      severity: "High",
      score: 7.5
    }],
    cwe: "CWE-347",
    published: "Mar 18, 2022",
    description: "Prior to version 1.3.0, RSA PKCS#1 v1.5 signature verification code in node-forge does not check for trailing garbage bytes after decoding a DigestInfo ASN.1 structure.",
    recommendation: "Upgrade node-forge to version 1.3.0"
  },
  "CVE-2022-24773": {
    ratings: [{
      source: "nvd",
      severity: "Medium",
      score: 5.3
    }],
    cwe: "CWE-347",
    published: "Mar 18, 2022",
    description: "Prior to version 1.3.0, RSA PKCS#1 v1.5 signature verification code in node-forge does not properly check DigestInfo for a proper ASN.1 structure.",
    recommendation: "Upgrade node-forge to version 1.3.0"
  },
  "CVE-2023-43804": {
    ratings: [{
      source: "nvd",
      severity: "High",
      score: 8.1
    }, {
      source: "ghsa",
      severity: "Medium"
    }],
    cwe: "CWE-200",
    published: "Oct 04, 2023",
    description: "urllib3 does not treat the Cookie HTTP header specially, so a Cookie header set on a request can leak to a different host when a cross-origin redirect is followed.",
    recommendation: "Upgrade urllib3 to version 1.26.17, 2.0.6"
  },
  "CVE-2023-45803": {
    ratings: [{
      source: "nvd",
      severity: "Medium",
      score: 4.2
    }],
    cwe: "CWE-200",
    published: "Oct 17, 2023",
    description: 'urllib3 did not remove the HTTP request body when a 303 "See Other" redirect changed the request method to GET, which could leak a sensitive body to the redirect target.',
    recommendation: "Upgrade urllib3 to version 1.26.18, 2.0.7"
  },
  "CVE-2023-48795": {
    ratings: [{
      source: "nvd",
      severity: "Medium",
      score: 5.9
    }],
    cwe: "CWE-354",
    published: "Dec 18, 2023",
    description: "The SSH transport protocol with certain OpenSSH extensions allows remote attackers to bypass integrity checks so that some packets are omitted from the extension negotiation message (Terrapin).",
    recommendation: "Upgrade golang.org/x/crypto to version 0.17.0"
  },
  "CVE-2018-25032": {
    ratings: [{
      source: "nvd",
      severity: "High",
      score: 7.5
    }, {
      source: "vendor",
      severity: "Medium"
    }],
    cwe: "CWE-787",
    published: "Mar 25, 2022",
    description: "zlib before 1.2.12 allows memory corruption when deflating (compressing) if the input has many distant matches.",
    recommendation: "Upgrade zlib to version 1.2.12"
  },
  "CVE-2024-3094": {
    ratings: [{
      source: "nvd",
      severity: "Critical",
      score: 10
    }],
    cwe: "CWE-506",
    published: "Mar 29, 2024",
    description: "Malicious code was discovered in the upstream tarballs of xz, starting with version 5.6.0. Through a series of obfuscations, the liblzma build process extracts a prebuilt object file that modifies functions in the liblzma code.",
    recommendation: "Upgrade xz-utils to version 5.6.1+really5.4.5-1"
  },
  "CVE-2023-46218": {
    ratings: [{
      source: "nvd",
      severity: "Medium",
      score: 6.5
    }],
    cwe: null,
    published: "Dec 07, 2023",
    description: `A flaw in curl's cookie handling lets a malicious HTTP server set "super cookies" that are then passed back to more origins than allowed, because of a mixed-case domain check.`,
    recommendation: "Upgrade libcurl4 to version 8.5.0"
  }
};
const RATING_SOURCES = ["nvd", "ghsa", "vendor"];
const RATING_SOURCE_LABEL = {
  nvd: "NVD",
  ghsa: "GHSA",
  vendor: "Vendor"
};
const ratingOf = s11 => {
  const n = CVE_RATINGS[s11];
  if (!n) return null;
  const a = RATING_SOURCES.map(r => n.ratings.find(i => i.source === r)).find(Boolean);
  return {
    id: s11,
    severity: a.severity,
    ratedBy: RATING_SOURCE_LABEL[a.source],
    cvss: a.score ?? null,
    cwe: n.cwe,
    published: n.published,
    description: n.description,
    title: n.description.split(new RegExp("(?<=\\.)\\s"))[0],
    recommendation: n.recommendation,
    kev: !!n.kev
  };
};
const severityOf = s11 => {
  var n;
  return ((n = ratingOf(s11)) == null ? void 0 : n.severity) ?? null;
};
const isKev = s11 => {
  var n;
  return !!((n = CVE_RATINGS[s11]) != null && n.kev);
};
const versionParts = s11 => s11.split(/[.\-+]/).map(n => parseInt(n, 10)).map(n => Number.isNaN(n) ? 0 : n);
const compareVersions = (s11, n) => {
  const a = versionParts(s11),
    r = versionParts(n);
  for (let i = 0; i < Math.max(a.length, r.length); i++) if ((a[i] ?? 0) !== (r[i] ?? 0)) return (a[i] ?? 0) - (r[i] ?? 0);
  return 0;
};
const pickFix = (s11, n) => {
  var c, d;
  const r = (((d = (c = s11 == null ? void 0 : s11.match(/version (.+)$/)) == null ? void 0 : c[1]) == null ? void 0 : d.split(/,\s*/).filter(Boolean)) ?? []).filter(h => compareVersions(h, n) > 0).sort(compareVersions);
  if (!r.length) return null;
  const i = versionParts(n)[0];
  return r.find(h => versionParts(h)[0] === i) ?? r[0];
};
const fixVersionFor = (s11, n) => {
  const a = s11.map(r => {
    var i;
    return pickFix(((i = ratingOf(r)) == null ? void 0 : i.recommendation) ?? null, n);
  });
  return !a.length || a.some(r => r === null) ? null : a.sort(compareVersions).pop();
};
const REVIEW_LICENSES = ["AGPL-3.0", "GPL-3.0", "SSPL-1.0", "Commercial API", "Proprietary"];
const licenseNeedsReview = s11 => REVIEW_LICENSES.includes(s11);
const versionStats = (s11, n, a, r) => {
  const i = inventoryAt(s11, n, a, r),
    c = sbomRows(s11, n),
    d = new Map(c.map(b => [`${b.name}@${b.version}`, b])),
    h = new Map(c.map(b => [b.name, b])),
    p = {
      Critical: 0,
      High: 0,
      Medium: 0,
      Low: 0
    };
  let f = 0,
    j = 0,
    g = 0;
  return i.forEach(b => {
    var w;
    const x = d.get(`${b.name}@${b.version}`) ?? h.get(b.name),
      m = ((w = d.get(`${b.name}@${b.version}`)) == null ? void 0 : w.cves) ?? [];
    m.length && (j++, f += m.length), m.forEach(A => {
      const E = severityOf(A);
      E && p[E]++;
    }), licenseNeedsReview(b.license ?? (x == null ? void 0 : x.license) ?? "") && g++;
  }), {
    bySeverity: p,
    cves: f,
    vulnerablePackages: j,
    totalPackages: i.length,
    blockedLicenses: g
  };
};
const inventoryAt = (s11, n, a, r) => {
  const i = bomVersions(s11, n, a),
    c = i.length ? Math.max(...i.map(h => h.v)) : 1;
  let d = fullInventory(s11, n, a);
  for (let h = c; h > r; h--) {
    const p = versionDiff(s11, n, a, h - 1, h),
      f = b => `${b.name}@${b.version}`,
      j = new Set(p.added.map(f));
    d = d.filter(b => !j.has(f(b)));
    const g = new Map(p.updated.map(b => [f(b), b.fromVersion ?? b.version]));
    d = d.map(b => {
      var x;
      return g.has(f(b)) ? {
        ...b,
        version: g.get(f(b)),
        crypto: ((x = b.crypto) == null ? void 0 : x.primitive) === "Certificate" ? {
          ...b.crypto,
          expiry: g.get(f(b))
        } : b.crypto
      } : b;
    }), p.removed.forEach(b => {
      d.some(x => f(x) === f(b)) || d.push({
        name: b.name,
        version: b.version,
        type: b.crypto ? "cryptographic-asset" : "library",
        purl: b.purl,
        license: b.license,
        crypto: b.crypto
      });
    });
  }
  return [...new Map(d.map(h => [`${h.name}@${h.version}`, h])).values()];
};
const bomDocument = (s11, n, a, r) => {
  if (a === "CBOM") return cbomDocument(s11, n, r);
  const i = inventoryAt(s11, n, a, r),
    c = bomVersions(s11, n, a).find(b => b.v === r),
    d = mockEndpoints.find(b => b.id === s11),
    h = hash(`${s11}:${n}:${a}`),
    p = `urn:uuid:${h.toString(16).padStart(8, "0")}-4b2a-4f6c-9d31-${(h >>> 3).toString(16).padStart(8, "0")}`,
    f = [],
    [j, g] = SCAN_TOOLS[a].split(" ");
  return f.push("{"), f.push('  "bomFormat": "CycloneDX",'), f.push(`  "specVersion": "${BOM_FORMATS[a].replace("CycloneDX ", "")}",`), f.push(`  "serialNumber": "${p}",`), f.push(`  "version": ${r},`), f.push('  "metadata": {'), f.push(`    "timestamp": "${(c == null ? void 0 : c.generatedAt) ?? "—"}",`), f.push('    "tools": {'), f.push(`      "components": [{ "type": "application", ${a === "SBOM" ? '"group": "aquasecurity", ' : ""}"name": "${j.toLowerCase()}", "version": "${g ?? ""}" }]`), f.push("    },"), f.push('    "component": {'), a === "SBOM" ? (f.push('      "type": "application",'), f.push(`      "name": "${n === OS_PRODUCT_KEY ? "/" : n}"`)) : (f.push('      "type": "operating-system",'), f.push(`      "name": "${(d == null ? void 0 : d.osName) ?? "Unknown"}",`), f.push(`      "version": "${(d == null ? void 0 : d.version) ?? "—"}"`)), f.push("    }"), f.push("  },"), f.push('  "components": ['), i.forEach((b, x) => {
    const m = x === i.length - 1;
    f.push("    {"), f.push(`      "type": "${b.type}",`), f.push(`      "name": "${b.name}",`), f.push(`      "version": "${b.version}",`), b.license && b.license !== "Not declared" && f.push(/ (OR|AND) /.test(b.license) ? `      "licenses": [{ "expression": "${b.license}" }],` : `      "licenses": [{ "license": { "id": "${b.license}" } }],`), f.push(`      "purl": "${b.purl ?? ""}"`), f.push(m ? "    }" : "    },");
  }), f.push("  ]"), f.push("}"), f.join(`
`);
};
const CDX_PRIMITIVE = {
  Hash: "hash",
  Signature: "signature",
  Cipher: "block-cipher",
  "Key agreement": "key-agree",
  "Public-key encryption": "pke",
  MAC: "mac",
  Algorithm: "other"
};
const toIsoStamp = s11 => {
  const n = s11 ? new Date(s11) : null;
  return n && !isNaN(n.getTime()) ? `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}-${String(n.getDate()).padStart(2, "0")}T12:00:00Z` : void 0;
};
const cbomDocument = (s11, n, a) => {
  const r = inventoryAt(s11, n, "CBOM", a).map(h => h.crypto).filter(Boolean),
    i = bomVersions(s11, n, "CBOM").find(h => h.v === a),
    c = hash(`${s11}:${n}:CBOM`),
    d = [];
  return r.forEach((h, p) => {
    const f = `crypto-${p + 1}`,
      j = h.location && h.location !== "—" ? {
        occurrences: [{
          location: h.location,
          ...(h.line != null ? {
            line: h.line
          } : {})
        }]
      } : void 0,
      g = parseInt(h.keyLength, 10),
      b = {
        type: "cryptographic-asset",
        "bom-ref": f,
        name: h.name,
        ...(h.description ? {
          description: h.description
        } : {}),
        ...(j ? {
          evidence: j
        } : {})
      };
    if (h.primitive === "Certificate") {
      const x = h.signature ? `${f}-sig` : void 0,
        m = h.algorithm !== "—" ? `${f}-key` : void 0;
      d.push({
        ...b,
        cryptoProperties: {
          assetType: "certificate",
          certificateProperties: {
            subjectName: `CN=${h.name}`,
            ...(h.issuer ? {
              issuerName: `CN=${h.issuer}`
            } : {}),
            ...(toIsoStamp(h.validFrom) ? {
              notValidBefore: toIsoStamp(h.validFrom)
            } : {}),
            ...(toIsoStamp(h.expiry) ? {
              notValidAfter: toIsoStamp(h.expiry)
            } : {}),
            ...(x ? {
              signatureAlgorithmRef: x
            } : {}),
            ...(m ? {
              subjectPublicKeyRef: m
            } : {}),
            certificateFormat: "X.509"
          }
        }
      }), x && d.push({
        type: "cryptographic-asset",
        "bom-ref": x,
        name: h.signature,
        cryptoProperties: {
          assetType: "algorithm",
          algorithmProperties: {
            primitive: "signature"
          }
        }
      }), m && d.push({
        type: "cryptographic-asset",
        "bom-ref": m,
        name: isNaN(g) ? h.algorithm : `${h.algorithm}-${g}`,
        cryptoProperties: {
          assetType: "related-crypto-material",
          relatedCryptoMaterialProperties: {
            type: "public-key",
            ...(isNaN(g) ? {} : {
              size: g
            })
          }
        }
      });
    } else if (["Public key", "Private key", "Secret", "Token", "Key material"].includes(h.primitive)) {
      const x = h.primitive === "Public key" ? "public-key" : h.primitive === "Private key" ? "private-key" : h.primitive === "Token" ? "token" : h.primitive === "Secret" ? "key" : "unknown";
      d.push({
        ...b,
        cryptoProperties: {
          assetType: "related-crypto-material",
          relatedCryptoMaterialProperties: {
            type: x,
            ...(isNaN(g) ? {} : {
              size: g
            })
          }
        }
      });
    } else h.primitive === "Protocol" ? d.push({
      ...b,
      cryptoProperties: {
        assetType: "protocol",
        protocolProperties: {
          type: h.protocol ?? h.name
        }
      }
    }) : d.push({
      ...b,
      cryptoProperties: {
        assetType: "algorithm",
        algorithmProperties: {
          primitive: CDX_PRIMITIVE[h.primitive] ?? "other",
          ...(isNaN(g) ? {} : {
            parameterSetIdentifier: String(g)
          })
        },
        ...(h.oid ? {
          oid: h.oid
        } : {})
      }
    });
  }), JSON.stringify({
    bomFormat: "CycloneDX",
    specVersion: "1.6",
    serialNumber: `urn:uuid:${c.toString(16).padStart(8, "0")}-4b2a-4f6c-9d31-${(c >>> 5).toString(16).padStart(8, "0")}`,
    version: a,
    metadata: {
      timestamp: (i == null ? void 0 : i.generatedAt) ?? "—",
      tools: {
        components: [{
          type: "application",
          name: "cbomkit-theia",
          version: "edge"
        }]
      }
    },
    components: d
  }, null, 2);
};
const isRootPath = s11 => {
  const n = (s11 ?? "").trim();
  return n === "/" || /^[A-Za-z]:\\?$/.test(n);
};
const BOM_ENDPOINTS = [{
  id: "AGENT-1",
  hostName: "SOPS-APP-01",
  ipAddress: "10.20.40.61",
  os: "Ubuntu 22.04.4 LTS",
  deviceType: "Server",
  agentOnline: true,
  endpointId: null,
  cmdbId: "CI-911"
}, {
  id: "AGENT-2",
  hostName: "PAY-GW-01",
  ipAddress: "10.20.40.72",
  os: "Red Hat Enterprise Linux 9.4",
  deviceType: "Server",
  agentOnline: true,
  endpointId: null,
  cmdbId: "CI-912"
}, {
  id: "AGENT-3",
  hostName: "NETBANK-WEB-01",
  ipAddress: "10.20.40.84",
  os: "Microsoft Windows Server 2022",
  deviceType: "Server",
  agentOnline: false,
  endpointId: null,
  cmdbId: "CI-913"
}, {
  id: "AGENT-4",
  hostName: "DC1-APP-01",
  ipAddress: "10.20.40.21",
  os: "Red Hat Enterprise Linux 8.10",
  deviceType: "Server",
  agentOnline: true,
  endpointId: null,
  cmdbId: "CI-904"
}, {
  id: "AGENT-5",
  hostName: "DC1-DB-01",
  ipAddress: "10.20.40.33",
  os: "Oracle Linux 8.9",
  deviceType: "Server",
  agentOnline: true,
  endpointId: null,
  cmdbId: "CI-883"
}];
let endpointPoolCache = null;
const endpointPool = () => endpointPoolCache ?? (endpointPoolCache = [...BOM_ENDPOINTS, ...mockEndpoints.map((s11, n) => ({
  id: `AGENT-${BOM_ENDPOINTS.length + n + 1}`,
  hostName: s11.hostName,
  ipAddress: s11.ipAddress,
  os: s11.osName,
  deviceType: /server/i.test(s11.osName) ? "Server" : "Windows Laptop",
  agentOnline: s11.agentOnline,
  endpointId: s11.id,
  cmdbId: endpointToCiId(s11.id)
}))]);
const endpointCode = s11 => s11.endpointId ?? `EP-${s11.id.replace(/^AGENT-/, "")}`;
const endpointOffice = s11 => {
  var n;
  return s11.endpointId && ((n = mockEndpoints.find(a => a.id === s11.endpointId)) == null ? void 0 : n.remoteOffice) || (s11.endpointId ? "—" : "Data Center");
};
const AGENT_VERSIONS = ["8.7.800", "8.7.701", "8.7.601", "8.7.503", "8.7.500", "8.7.409"];
const SYNC_NOW = new Date(2026, 9, 6, 18, 0);
const agentVersionOf = s11 => AGENT_VERSIONS[hash(`${s11.id}:ver`) % AGENT_VERSIONS.length];
const lastSyncOf = s11 => {
  const n = hash(`${s11.id}:sync`),
    a = s11.agentOnline ? 5 + n % 300 : (2 + n % 12) * 1440 + n % 600,
    r = new Date(SYNC_NOW.getTime() - a * 6e4);
  return `${r.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric"
  })} ${r.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit"
  })}`;
};
const osFamily = s11 => /windows/i.test(s11) ? "Windows" : /mac\s?os|darwin/i.test(s11) ? "macOS" : "Linux";
let services = [{
  id: "CI-801",
  name: "Retail Banking",
  serviceType: "Business Service",
  status: "Operational"
}, {
  id: "CI-802",
  name: "Payments & Settlements",
  serviceType: "Business Service",
  status: "Operational"
}, {
  id: "CI-803",
  name: "IT Service Management",
  serviceType: "Business Service",
  status: "Operational"
}, {
  id: "CI-804",
  name: "Treasury Operations",
  serviceType: "Business Service",
  status: "Operational"
}, {
  id: "CI-805",
  name: "Human Resources",
  serviceType: "Business Service",
  status: "In Maintenance"
}, {
  id: "CI-806",
  name: "Lending",
  serviceType: "Business Service",
  status: "Operational"
}, {
  id: "CI-807",
  name: "Fraud & Risk Management",
  serviceType: "Business Service",
  status: "Operational"
}, {
  id: "CI-811",
  name: "Motadata ServiceOps",
  serviceType: "Application Service",
  status: "Operational"
}, {
  id: "CI-812",
  name: "Finacle Core Banking",
  serviceType: "Application Service",
  status: "Operational"
}, {
  id: "CI-813",
  name: "Online Banking Portal",
  serviceType: "Application Service",
  status: "Operational"
}, {
  id: "CI-814",
  name: "Payment Gateway Switch",
  serviceType: "Application Service",
  status: "Operational"
}, {
  id: "CI-815",
  name: "FICO Falcon Fraud Manager",
  serviceType: "Application Service",
  status: "Operational"
}, {
  id: "CI-816",
  name: "Darwinbox HRMS Connector",
  serviceType: "Application Service",
  status: "Operational"
}, {
  id: "CI-817",
  name: "Murex MX.3 Treasury",
  serviceType: "Application Service",
  status: "Operational"
}, {
  id: "CI-818",
  name: "Temenos Infinity",
  serviceType: "Application Service",
  status: "Operational"
}, {
  id: "CI-819",
  name: "Salesforce CRM Integration",
  serviceType: "Application Service",
  status: "Operational"
}, {
  id: "CI-820",
  name: "Customer KYC Gateway",
  serviceType: "Application Service",
  status: "In Maintenance"
}];
let serviceSeq = 820;
const allServices = () => services;
const serviceById = s11 => services.find(n => n.id === s11) ?? null;
const applicationServices = () => services.filter(s11 => s11.serviceType === "Application Service");
let cmdbLicence = true;
const hasCmdbLicence = () => cmdbLicence;
function createService(s11, n) {
  const a = {
    ...s11,
    id: `CI-${++serviceSeq}`,
    createdFrom: {
      productName: n,
      on: today()
    }
  };
  return services = [...services, a], emit(), a;
}
const endpointById = s11 => BOM_ENDPOINTS.find(n => n.id === s11);
const seedService = s11 => services.find(n => n.id === s11);
const APPLICATIONS_SEED = [{
  id: "APS-001",
  name: "Motadata ServiceOps",
  version: "9.2.1",
  publisher: "Motadata",
  manufacturer: "Mindarray Systems",
  description: "IT service management platform — service desk, asset, patch and BOM modules for internal IT.",
  source: "Agent",
  agent: endpointById("AGENT-1"),
  scanPath: "/opt/motadata/serviceops",
  sbomFile: null,
  sbomFormat: null,
  linkedCi: seedService("CI-811"),
  addedBy: "Priya Nair",
  addedOn: "Aug 04, 2026",
  scanState: "Scanned"
}, {
  id: "APS-002",
  name: "Finacle Core Banking",
  version: "10.2.25",
  publisher: "Infosys Finacle",
  manufacturer: "Infosys Ltd.",
  description: "Core banking system — customer accounts, deposits, loans and general ledger.",
  source: "Agent",
  agent: endpointById("AGENT-4"),
  scanPath: "/u01/app/finacle",
  sbomFile: null,
  sbomFormat: null,
  linkedCi: seedService("CI-812"),
  addedBy: "Vikram Sethi",
  addedOn: "Aug 11, 2026",
  scanState: "Scanned"
}, {
  id: "APS-003",
  name: "Online Banking Portal",
  version: "4.8.0",
  publisher: "Bank IT",
  manufacturer: "Bank IT (in-house)",
  description: "Customer-facing internet banking portal for retail and SME customers.",
  source: "Agent",
  agent: endpointById("AGENT-3"),
  scanPath: "D:\\Apps\\NetBanking",
  sbomFile: null,
  sbomFormat: null,
  linkedCi: seedService("CI-813"),
  addedBy: "Priya Nair",
  addedOn: "Aug 19, 2026",
  scanState: "Scanned"
}, {
  id: "APS-004",
  name: "Payment Gateway Switch",
  version: "3.1.4",
  publisher: "Bank IT",
  manufacturer: "Bank IT (in-house)",
  description: "Payment switch routing card, UPI and NEFT transactions between channels and the core.",
  source: "Agent",
  agent: endpointById("AGENT-2"),
  scanPath: "/opt/paygw/switch",
  sbomFile: null,
  sbomFormat: null,
  linkedCi: seedService("CI-814"),
  addedBy: "Imran Qureshi",
  addedOn: "Aug 22, 2026",
  scanState: "Scanned"
}, {
  id: "APS-005",
  name: "Murex MX.3 Treasury",
  version: "3.1.42",
  publisher: "Murex",
  manufacturer: "Murex S.A.S.",
  description: "Treasury and capital-markets platform — trading, risk and settlement.",
  source: "Agent",
  agent: endpointById("AGENT-4"),
  scanPath: "/opt/murex/mx3",
  sbomFile: null,
  sbomFormat: null,
  linkedCi: seedService("CI-817"),
  addedBy: "Vikram Sethi",
  addedOn: "Sep 30, 2026",
  scanState: "Scanned"
}, {
  id: "APS-006",
  name: "Darwinbox HRMS Connector",
  version: "2.4.0",
  publisher: "Darwinbox",
  manufacturer: "Darwinbox Digital Solutions",
  description: "Connector that syncs employee records between Darwinbox HRMS and the bank's directory.",
  source: "Ingest",
  agent: null,
  scanPath: null,
  sbomFile: "darwinbox-connector-2.4.0.cdx.json",
  sbomFormat: "CycloneDX 1.6",
  linkedCi: seedService("CI-816"),
  addedBy: "Neha Raje",
  addedOn: "Sep 02, 2026",
  scanState: "Scanned"
}, {
  id: "APS-007",
  name: "Loan Origination System",
  version: "0.9.0-rc2",
  publisher: "Bank IT",
  manufacturer: "Bank IT (in-house)",
  description: "In-house loan origination workflow — application intake, KYC and underwriting.",
  source: "Ingest",
  agent: null,
  scanPath: null,
  sbomFile: "los-build-1184.spdx.json",
  sbomFormat: "SPDX 2.3",
  linkedCi: null,
  addedBy: "Karan Malhotra",
  addedOn: "Sep 15, 2026",
  scanState: "Scanned"
}, {
  id: "APS-008",
  name: "FICO Falcon Fraud Manager",
  version: "6.5.2",
  publisher: "FICO",
  manufacturer: "Fair Isaac Corporation",
  description: "Real-time card and payment fraud detection from FICO.",
  source: "Ingest",
  agent: null,
  scanPath: null,
  sbomFile: "falcon-6.5.2-vendor-sbom.cdx.json",
  sbomFormat: "CycloneDX 1.5",
  linkedCi: seedService("CI-815"),
  addedBy: "Farah Sheikh",
  addedOn: "Sep 24, 2026",
  scanState: "Scanned"
}];
let applications = APPLICATIONS_SEED.map(s11 => {
  const n = seedTimes(s11);
  return n ? {
    ...s11,
    createdAt: stamp(n.created),
    updatedAt: stamp(n.updated)
  } : s11;
});
let appSeq = APPLICATIONS_SEED.length;
const seedById = new Map(applications.map(s11 => [s11.id, s11]));
applications.forEach(s11 => {
  var n;
  setAppAddedAt(s11.id, s11.createdAt ?? s11.addedOn), setAppOs(s11.id, ((n = s11.agent) == null ? void 0 : n.os) ?? null);
});
let storeVersion = 0;
const listeners = /* @__PURE__ */new Set();
const emit = () => {
  storeVersion += 1, listeners.forEach(s11 => s11());
};
const listApplications = () => applications;
const applicationById = s11 => applications.find(n => n.id === s11) ?? null;
const today = () => (/* @__PURE__ */new Date()).toLocaleDateString("en-US", {
  month: "short",
  day: "2-digit",
  year: "numeric"
});
function addApplication(s11) {
  var a;
  if (s11.source === "Agent" && (!s11.agent || !s11.scanPath)) return null;
  const n = {
    ...s11,
    agent: s11.source === "Ingest" ? null : s11.agent,
    id: `APS-${String(++appSeq).padStart(3, "0")}`,
    addedBy: CURRENT_ADMIN,
    addedOn: today(),
    createdAt: stamp(/* @__PURE__ */new Date()),
    scanState: s11.source === "Ingest" ? "Scanned" : "Queued"
  };
  return setAppAddedAt(n.id, n.createdAt ?? n.addedOn), setAppOs(n.id, ((a = n.agent) == null ? void 0 : a.os) ?? null), n.source === "Ingest" && n.ingested && (setCountOverride(n.id, Object.fromEntries(Object.entries(n.ingested).map(([r, i]) => [r, i.count]))), setIngestedRows(n.id, Object.fromEntries(Object.entries(n.ingested).filter(([, r]) => {
    var i;
    return (i = r.rows) == null ? void 0 : i.length;
  }).map(([r, i]) => [r, i.rows])))), setIngestMeta(n.id, n.createdAt, n.ingested ? Object.fromEntries(Object.entries(n.ingested).map(([r, i]) => [r, i.format])) : {}), applications = [n, ...applications], emit(), n;
}
let manufacturerSeq = 7872;
let manufacturerCache = null;
const EXTRA_MANUFACTURERS = ["Tenable", "Mstrix Comsec Pvt. Ltd.", "TCS", "HCL", "JetBrains", "Atlassian", "Mozilla Corporation", "Qualys, Inc.", "Canonical Ltd", "Intel", "Microsoft Corporation", "Oracle Corporation", "Red Hat, Inc.", "IBM"];
const manufacturers = () => manufacturerCache ?? (manufacturerCache = [... /* @__PURE__ */new Set([...applications.map(s11 => s11.publisher).filter(Boolean), ...EXTRA_MANUFACTURERS])].map(s11 => ({
  id: `MCAT-${manufacturerSeq--}`,
  name: s11,
  description: ""
})));
const manufacturerByName = s11 => manufacturers().find(n => n.name.trim().toLowerCase() === s11.trim().toLowerCase()) ?? null;
function addManufacturer(s11, n) {
  const a = {
    id: `MCAT-${7873 + manufacturers().length}`,
    name: s11.trim(),
    description: n.trim()
  };
  return manufacturerCache = [a, ...manufacturers()], a;
}
function removeApplication(s11) {
  const n = applications.length;
  applications = applications.filter(a => a.id !== s11), applications.length !== n && emit();
}
function updateApplication(s11, n) {
  const a = applicationById(s11),
    r = a ? changesBetween(a, n) : [],
    i = r.length ? {
      updatedAt: stamp(/* @__PURE__ */new Date())
    } : {};
  applications = applications.map(c => c.id === s11 ? {
    ...c,
    ...n,
    ...i
  } : c), a && r.length && logHistory(s11, {
    at: i.updatedAt,
    by: CURRENT_ADMIN,
    action: "Details updated",
    changes: r
  }), emit();
}
function ingestBoms(s11, n) {
  const a = applicationById(s11);
  if (!a || a.source !== "Ingest") return {};
  const r = stamp(/* @__PURE__ */new Date()),
    i = bomTypesOf(a),
    c = recordIngest(a.id, scopeKey(a), i, n, r, CURRENT_ADMIN),
    d = {
      ...(a.ingested ?? (a.sbomFile ? {
        SBOM: {
          file: a.sbomFile,
          format: a.sbomFormat ?? "—",
          count: bomCount(a.id, scopeKey(a), "SBOM")
        }
      } : {}))
    };
  Object.entries(n).forEach(([p, f]) => {
    d[p] = {
      file: f.file,
      format: f.format,
      count: f.count,
      rows: f.rows,
      tool: f.tool
    };
  });
  const h = n.SBOM;
  return applications = applications.map(p => p.id === s11 ? {
    ...p,
    ingested: d,
    ...(h ? {
      sbomFile: h.file,
      sbomFormat: h.format
    } : {}),
    updatedAt: r
  } : p), logHistory(s11, {
    at: r,
    by: CURRENT_ADMIN,
    action: "BOM ingested",
    detail: Object.entries(n).map(([p, f]) => `${p} ${i.includes(p) ? `v${c[p]} (new version)` : "v1 (first)"} · ${f.file} · ${f.format}`).join(" · ")
  }), c;
}
const CURRENT_ADMIN = "Admin Sharma";
const historyById = /* @__PURE__ */new Map();
const HISTORY_FIELDS = [["name", "Application", s11 => s11 ?? "—"], ["version", "Version", s11 => s11 ?? "—"], ["publisher", "Manufacturer", s11 => s11 ?? "—"], ["description", "Description", s11 => s11 || "—"], ["scanPath", "Scan Path", s11 => s11 ?? "—"], ["linkedCi", "CI", s11 => s11 ? `${s11.id} · ${s11.name}` : "Not linked"], ["sbomFile", "SBOM file", s11 => s11 ?? "—"]];
function changesBetween(s11, n) {
  return HISTORY_FIELDS.flatMap(([a, r, i]) => a in n && i(n[a]) !== i(s11[a]) ? [{
    field: r,
    from: i(s11[a]),
    to: i(n[a])
  }] : []);
}
function stamp(s11) {
  return `${s11.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric"
  })} ${s11.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit"
  })}`;
}
function seedHash(s11) {
  return [...s11].reduce((n, a) => n * 31 + a.charCodeAt(0) >>> 0, 7);
}
function seedTimes(s11) {
  const n = new Date(s11.addedOn);
  if (isNaN(n.getTime())) return null;
  const a = seedHash(s11.id);
  if (n.setHours(9 + a % 8, a % 60, 0, 0), s11.scanState === "Queued") return {
    created: n,
    updated: n
  };
  const r = seedHash(s11.id + ":u");
  let i = new Date(n.getTime() + (1 + r % 20) * 864e5 + r % 300 * 6e4);
  const c = new Date(2026, 9, 6, 18, 0);
  return i > c && (i = new Date(Math.max(n.getTime(), c.getTime() - r % 600 * 6e4))), {
    created: n,
    updated: i
  };
}
function logHistory(s11, n) {
  historyOf(s11), historyById.set(s11, [n, ...(historyById.get(s11) ?? [])]), emit();
}
function historyOf(s11) {
  const n = historyById.get(s11);
  if (n) return n;
  const a = seedById.get(s11) ?? applicationById(s11);
  if (!a) return [];
  const r = a.createdAt ?? a.addedOn,
    i = [{
      at: r,
      by: a.addedBy,
      action: "Application added to BOM scope",
      detail: a.source === "Agent" ? `BOM source Endpoint · ${a.agent ? endpointCode(a.agent) : "—"} · ${a.scanPath ?? "—"}` : `BOM source Ingest · ${a.ingested ? Object.entries(a.ingested).map(([d, h]) => `${d} ${h.file}`).join(" · ") : a.sbomFile ?? "—"}`
    }];
  a.linkedCi && i.unshift({
    at: r,
    by: a.addedBy,
    action: "Linked to the CMDB",
    changes: [{
      field: "CI",
      from: "Not linked",
      to: `${a.linkedCi.id} · ${a.linkedCi.name}`
    }]
  });
  const c = a.version.replace(/(\d+)(?!.*\d)/, d => Number(d) > 0 ? String(Number(d) - 1) : d);
  return seedById.has(s11) && a.updatedAt && a.updatedAt !== r && c !== a.version && i.unshift({
    at: a.updatedAt,
    by: a.addedBy,
    action: "Details updated",
    changes: [{
      field: "Version",
      from: c,
      to: a.version
    }]
  }), historyById.set(s11, i), i;
}
const subscribe = s11 => (listeners.add(s11), () => {
  listeners.delete(s11);
});
const getStoreVersion = () => storeVersion;
const scopeKey = s11 => s11.id.toLowerCase();
const bomTypesOf = s11 => s11.source === "Ingest" ? s11.ingested ? ["SBOM", "CBOM", "AI BOM"].filter(n => !!s11.ingested[n]) : ["SBOM"] : ["SBOM", "CBOM", "AI BOM"].filter(n => bomCount(s11.id, scopeKey(s11), n) > 0);
function productScopeOf(s11) {
  var a;
  const n = scopeKey(s11);
  return {
    key: n,
    name: s11.name,
    version: s11.version,
    path: s11.source === "Ingest" ? s11.sbomFile ?? "Ingested SBOM" : s11.scanPath ?? "—",
    source: s11.source === "Ingest" ? "manual · file upload" : "agent · directory scan",
    status: s11.scanState === "Queued" ? "Pending" : "Scanned",
    lastScan: s11.scanState === "Queued" ? "Queued" : ((a = bomVersions(s11.id, n, "SBOM")[0]) == null ? void 0 : a.generatedAt) ?? "—",
    findings: hash(`${s11.id}:${n}:find`) % 6,
    excludePaths: [],
    isDefault: true
  };
}
function bomSummary(s11) {
  var h;
  if (s11.scanState === "Queued") return {
    status: s11.source === "Ingest" ? null : "In Progress",
    components: 0,
    vulnerabilities: 0,
    cryptoAssets: 0,
    aiComponents: 0,
    lastGenerated: null
  };
  const n = scopeKey(s11),
    a = bomTypesOf(s11),
    r = p => a.includes(p) ? bomCount(s11.id, n, p) : 0,
    i = bomVersions(s11.id, n, "SBOM").find(p => p.state === "Current"),
    c = i ? versionStats(s11.id, n, "SBOM", i.v) : null,
    d = (h = bomVersions(s11.id, n, "SBOM")[0]) == null ? void 0 : h.runs[0];
  return {
    status: s11.source === "Ingest" ? null : (d == null ? void 0 : d.result) === "Failed" ? "Failed" : "Success",
    components: (c == null ? void 0 : c.totalPackages) ?? r("SBOM"),
    vulnerabilities: (c == null ? void 0 : c.vulnerablePackages) ?? 0,
    cryptoAssets: r("CBOM"),
    aiComponents: r("AI BOM"),
    lastGenerated: i ? i.generatedAt.split(" ").slice(0, 3).join(" ") : null
  };
}
const isWindowsEndpoint = s11 => !!s11 && /windows/i.test(s11.os);
const defaultScanPath = s11 => isWindowsEndpoint(s11.agent) ? `C:\\Program Files\\${s11.name}` : `/opt/${scopeKey(s11)}`;
const SERVICE_TREE = {
  "CI-801": ["CI-812", "CI-813", "CI-820"],
  "CI-802": ["CI-814"],
  "CI-803": ["CI-811"],
  "CI-804": ["CI-817"],
  "CI-805": ["CI-816"],
  "CI-806": ["CI-812", "CI-813"],
  "CI-807": ["CI-815", "CI-814"]
};
const childServices = s11 => SERVICE_TREE[s11] ?? [];
const applicationsOfCi = s11 => {
  const n = /* @__PURE__ */new Set([s11, ...childServices(s11)]);
  return applications.filter(a => !!a.linkedCi && n.has(a.linkedCi.id));
};
const applicationsOnEndpoint = s11 => applications.filter(n => !!n.agent && endpointCode(n.agent) === s11);
function serviceToCi(s11) {
  return {
    id: s11.id,
    name: s11.name,
    ciType: s11.serviceType,
    status: s11.status === "Operational" ? "Operational" : "Select",
    hostName: "---",
    ipAddress: "---",
    usedBy: null,
    managedByGroup: s11.serviceType === "Business Service" ? "Service Owners" : "Application Support",
    managedBy: null
  };
}
const MANIFEST_PATHS = {
  Maven: (s11, n) => `lib/${s11}-${n}.jar`,
  Npm: () => "package-lock.json",
  PyPI: (s11, n) => `site-packages/${s11}-${n}.dist-info/METADATA`,
  Golang: () => "go.mod",
  NuGet: () => "packages.lock.json",
  Deb: () => "/var/lib/dpkg/status",
  RPM: () => "/var/lib/rpm/rpmdb.sqlite"
};
function whereAiComponent(s11, n) {
  return applications.filter(a => a.source === "Agent" && a.scanState !== "Queued").flatMap(a => {
    const r = scopeKey(a),
      i = aiRows(a.id, r).find(p => s11 && p.ref ? p.ref === s11 : p.name === n);
    if (!i) return [];
    const c = (a.scanPath ?? "").replace(/[\\/]$/, ""),
      d = i.usage && i.usage !== "—" ? i.usage : "",
      h = d ? isWindowsEndpoint(a.agent) ? `${c}\\${d.replace(/\//g, "\\")}` : `${c}/${d}` : c;
    return [{
      product: a,
      version: i.version,
      foundIn: h
    }];
  });
}
function whereComponent(s11, n = []) {
  return applications.filter(r => r.scanState !== "Queued" && bomTypesOf(r).includes("SBOM") && sbomRows(r.id, scopeKey(r)).some(i => i.name === s11.name && i.version === s11.version)).map(r => {
    const i = s11.version,
      c = (MANIFEST_PATHS[s11.ecosystem] ?? MANIFEST_PATHS.Deb)(s11.name, i);
    let d;
    if (r.source === "Ingest") d = `${r.sbomFile ?? "Ingested SBOM"} · components[]`;else if (c.startsWith("/")) d = c;else {
      const h = isRootPath(r.scanPath) ? defaultScanPath(r) : r.scanPath ?? "";
      d = isWindowsEndpoint(r.agent) ? `${h}\\${c.replace(/\//g, "\\")}` : `${h.replace(/\/$/, "")}/${c}`;
    }
    return {
      product: r,
      version: i,
      foundIn: d
    };
  });
}
const PATH_RULES = {
  Windows: {
    example: "C:\\Program Files\\Motadata\\ServiceOps",
    hint: "Windows path — starts with a drive letter, e.g. D:\\Apps\\NetBanking",
    ok: s11 => /^[A-Za-z]:([\\/]|$)/.test(s11)
  },
  Linux: {
    example: "/opt/motadata/serviceops",
    hint: "Linux path — starts with /, e.g. /opt/murex/mx3",
    ok: s11 => s11.startsWith("/")
  },
  macOS: {
    example: "/Applications/ServiceOps.app",
    hint: "macOS path — starts with /, e.g. /Applications/App.app",
    ok: s11 => s11.startsWith("/")
  }
};
const DENIED_LICENCE = /^(AGPL|GPL-3)/i;
const RESTRICTED_LICENCE = /^(LGPL|MPL|EPL|GPL-2|CDDL|CPL)/i;
const UNKNOWN_LICENCE = /^(unknown|undeclared|noassertion|)$/i;
const licenceClass = s11 => {
  const n = (s11 ?? "").trim();
  return UNKNOWN_LICENCE.test(n) ? "undeclared" : DENIED_LICENCE.test(n) ? "denied" : RESTRICTED_LICENCE.test(n) ? "restricted" : "allowed";
};
const licenceFlagged = s11 => {
  const n = licenceClass(s11);
  return n === "denied" || n === "restricted";
};
const SEVERITY_RANK = {
  Critical: 4,
  High: 3,
  Medium: 2,
  Low: 1,
  None: 0
};
const withRisk = s11 => {
  const n = s11.cves.map(ratingOf);
  return {
    ...s11,
    vulnerabilities: s11.cves.length,
    topSeverity: n.reduce((a, r) => r && SEVERITY_RANK[r.severity] > SEVERITY_RANK[a] ? r.severity : a, "None"),
    kev: n.some(a => a == null ? void 0 : a.kev),
    fixVersion: s11.cves.length ? fixVersionFor(s11.cves, s11.version) : null
  };
};
const COMPONENT_SEED = [{
  id: "CMP-000412",
  name: "log4j-core",
  ecosystem: "Maven",
  version: "2.14.1",
  purl: "pkg:maven/org.apache.logging.log4j/log4j-core@2.14.1",
  cis: 23,
  products: 31,
  cves: ["CVE-2021-44228", "CVE-2021-45046", "CVE-2021-44832"],
  internetFacing: true,
  license: "Apache-2.0",
  licenseFlag: false,
  sources: ["agent", "vendor"]
}, {
  id: "CMP-000604",
  name: "openssl",
  ecosystem: "Deb",
  version: "3.0.1",
  purl: "pkg:deb/ubuntu/openssl@3.0.1",
  cis: 142,
  products: 142,
  cves: ["CVE-2022-3602", "CVE-2022-3786", "CVE-2023-0286"],
  internetFacing: true,
  license: "Apache-2.0",
  licenseFlag: false,
  sources: ["agent", "vendor"]
}, {
  id: "CMP-000617",
  name: "jackson-databind",
  ecosystem: "Maven",
  version: "2.12.3",
  purl: "pkg:maven/com.fasterxml.jackson.core/jackson-databind@2.12.3",
  cis: 44,
  products: 58,
  cves: ["CVE-2022-42003", "CVE-2022-42004", "CVE-2020-36518"],
  internetFacing: false,
  license: "AGPL-3.0",
  licenseFlag: false,
  sources: ["vendor"]
}, {
  id: "CMP-000503",
  name: "spring-core",
  ecosystem: "Maven",
  version: "5.3.18",
  purl: "pkg:maven/org.springframework/spring-core@5.3.18",
  cis: 31,
  products: 44,
  cves: ["CVE-2022-22968", "CVE-2022-22970"],
  internetFacing: true,
  license: "EPL-2.0",
  licenseFlag: false,
  sources: ["vendor"]
}, {
  id: "CMP-000702",
  name: "lodash",
  ecosystem: "Npm",
  version: "4.17.20",
  purl: "pkg:npm/lodash@4.17.20",
  cis: 67,
  products: 91,
  cves: ["CVE-2021-23337", "CVE-2020-28500"],
  internetFacing: true,
  license: "Commercial",
  licenseFlag: false,
  sources: ["agent", "vendor"]
}, {
  id: "CMP-000418",
  name: "xz-utils",
  ecosystem: "Deb",
  version: "5.6.0",
  purl: "pkg:deb/debian/xz-utils@5.6.0",
  cis: 8,
  products: 8,
  cves: ["CVE-2024-3094"],
  internetFacing: false,
  license: "GPL-2.0-or-later",
  licenseFlag: true,
  sources: ["agent", "vendor"]
}, {
  id: "CMP-000511",
  name: "commons-text",
  ecosystem: "Maven",
  version: "1.9",
  purl: "pkg:maven/org.apache.commons/commons-text@1.9",
  cis: 19,
  products: 23,
  cves: ["CVE-2022-42889"],
  internetFacing: false,
  license: "GPL-3.0",
  licenseFlag: false,
  sources: ["agent", "vendor"]
}, {
  id: "CMP-000745",
  name: "golang.org/x/crypto",
  ecosystem: "Golang",
  version: "0.16.0",
  purl: "pkg:golang/golang.org/x/crypto@0.16.0",
  cis: 28,
  products: 34,
  cves: ["CVE-2023-48795"],
  internetFacing: false,
  license: "NOASSERTION",
  licenseFlag: false,
  sources: ["vendor"]
}, {
  id: "CMP-000810",
  name: "node-forge",
  ecosystem: "Npm",
  version: "1.2.1",
  purl: "pkg:npm/node-forge@1.2.1",
  cis: 12,
  products: 12,
  cves: ["CVE-2022-24771", "CVE-2022-24772", "CVE-2022-24773"],
  internetFacing: true,
  license: "BSD-3-Clause OR GPL-2.0",
  licenseFlag: true,
  sources: ["agent"]
}, {
  id: "CMP-000826",
  name: "zlib",
  ecosystem: "Deb",
  version: "1.2.11",
  purl: "pkg:deb/ubuntu/zlib@1.2.11",
  cis: 156,
  products: 168,
  cves: ["CVE-2018-25032"],
  internetFacing: false,
  license: "Zlib",
  licenseFlag: false,
  sources: ["agent", "vendor"]
}, {
  id: "CMP-000933",
  name: "requests",
  ecosystem: "PyPI",
  version: "2.31.0",
  purl: "pkg:pypi/requests@2.31.0",
  cis: 54,
  products: 61,
  cves: [],
  internetFacing: false,
  license: "Apache-2.0",
  licenseFlag: false,
  sources: ["agent"]
}, {
  id: "CMP-000957",
  name: "Newtonsoft.Json",
  ecosystem: "NuGet",
  version: "13.0.3",
  purl: "pkg:nuget/Newtonsoft.Json@13.0.3",
  cis: 37,
  products: 45,
  cves: [],
  internetFacing: false,
  license: "MIT",
  licenseFlag: false,
  sources: ["vendor"]
}];
const COMPONENT_SEED_ROWS = COMPONENT_SEED.map(withRisk);
const componentIdFor = s11 => {
  let n = 7;
  for (const a of s11) n = n * 31 + a.charCodeAt(0) >>> 0;
  return `CMP-9${String(n % 99999).padStart(5, "0")}`;
};
const ECOSYSTEM_LABEL = {
  maven: "Maven",
  npm: "Npm",
  deb: "Deb",
  rpm: "RPM",
  golang: "Golang",
  pypi: "PyPI",
  nuget: "NuGet"
};
let componentCache = null;
let componentCacheVersion = -1;
function softwareComponents() {
  if (componentCache && componentCacheVersion === getStoreVersion()) return componentCache;
  const s11 = new Map(COMPONENT_SEED_ROWS.map(a => [`${a.name}@${a.version}`, a])),
    n = /* @__PURE__ */new Map();
  for (const a of listApplications()) if (!(a.scanState === "Queued" || !bomTypesOf(a).includes("SBOM"))) for (const r of sbomRows(a.id, scopeKey(a))) {
    const i = `${r.name}@${r.version}`;
    n.has(i) || n.set(i, r);
  }
  return componentCache = [...n.entries()].map(([a, r]) => {
    const i = s11.get(a);
    if (i) return {
      ...i,
      licenseFlag: licenceFlagged(i.license)
    };
    const c = whereComponent({
        name: r.name,
        version: r.version,
        ecosystem: r.ecosystem
      }),
      d = [...new Set(c.map(h => h.product.source === "Agent" ? "agent" : "vendor"))];
    return withRisk({
      id: componentIdFor(a),
      name: r.name,
      version: r.version,
      ecosystem: ECOSYSTEM_LABEL[r.ecosystem.toLowerCase()] ?? "Deb",
      purl: r.purl,
      cis: new Set(c.map(h => {
        var p;
        return (p = h.product.agent) == null ? void 0 : p.id;
      }).filter(Boolean)).size,
      products: c.length,
      cves: r.cves ?? [],
      internetFacing: false,
      license: r.license,
      licenseFlag: licenceFlagged(r.license),
      sources: d.length ? d : ["agent"]
    });
  }), componentCacheVersion = getStoreVersion(), componentCache;
}
const softwareComponent = (s11, n) => softwareComponents().find(a => a.name === s11 && a.version === n) ?? null;
const START_OF_TODAY = (() => {
  const s11 = /* @__PURE__ */new Date();
  return s11.setHours(0, 0, 0, 0), s11;
})();
const daysFromToday = s11 => {
  if (!s11) return null;
  const n = (/* @__PURE__ */new Date(`${s11} 00:00:00`)).getTime();
  return Number.isNaN(n) ? null : Math.round((n - START_OF_TODAY.getTime()) / 864e5);
};
const aiComponentId = s11 => {
  let n = 2166136261;
  for (const a of s11) n ^= a.charCodeAt(0), n = Math.imul(n, 16777619);
  return `AIC-${String((n >>> 0) % 1e6).padStart(6, "0")}`;
};
const AI_MODEL_CLASS = {
  "hosted-llm": "Model",
  "local-model-file": "Model",
  "embedding-model": "Model",
  framework: "Framework",
  "vector-db": "Vector-Db",
  prompt: "Prompt",
  dataset: "Dataset",
  infra: "Infra",
  "rag-pipeline": "Pipeline"
};
const FINDING_RANK = {
  critical: 4,
  high: 3,
  medium: 2,
  low: 1
};
const topFinding = s11 => s11.reduce((n, a) => !n || FINDING_RANK[a.severity] > FINDING_RANK[n] ? a.severity : n, null);
const EXTERNAL_PROVIDERS = ["openai", "azure-openai", "anthropic", "google", "aws-bedrock", "cohere", "mistral", "voyage"];
const toAiComponent = (s11, n, a) => {
  var h, p;
  const r = (h = s11.eol) != null && h.shutdown ? daysFromToday(s11.eol.shutdown.replace(/^(\d{4})-(\d{2})-(\d{2})$/, (f, j, g, b) => `${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][Number(g) - 1]} ${b}, ${j}`)) : null,
    i = s11.findings ?? [],
    c = i.filter(f => f.id.startsWith("CVE-")),
    d = i.filter(f => !f.id.startsWith("CVE-"));
  return {
    ...s11,
    id: aiComponentId(s11.ref || s11.purl || s11.name),
    apps: n,
    endpoints: a,
    excluded: s11.scope === "excluded",
    hosted: ["hosted-llm", "embedding-model", "service"].includes(s11.kind) && EXTERNAL_PROVIDERS.includes(s11.provider),
    eolState: ((p = s11.eol) == null ? void 0 : p.state) ?? null,
    eolDays: r,
    lifecycleLabel: s11.eol ? s11.eol.state === "supported" ? "Supported" : `Deprecated${r !== null ? r < 0 ? ` · shut down ${Math.abs(r)}d ago` : ` · shuts down in ${r}d` : s11.eol.state === "retired" ? " · shut down" : ""}` : "Not tracked",
    cves: c,
    risks: d,
    worst: topFinding(i)
  };
};
const AI_KIND_ORDER = ["hosted-llm", "embedding-model", "local-model-file", "service", "rag-pipeline", "prompt", "vector-db", "framework", "library", "dataset", "ai-config", "infra"];
const buildAiCatalog = () => {
  const s11 = /* @__PURE__ */new Map();
  for (const n of listApplications()) if (!(n.source !== "Agent" || n.scanState === "Queued")) for (const a of AI_BY_APP[n.id] ?? []) {
    const r = findAiComponent(a);
    if (!r) continue;
    let i = s11.get(r.ref);
    i || (i = {
      c: r,
      apps: /* @__PURE__ */new Set(),
      eps: /* @__PURE__ */new Set()
    }, s11.set(r.ref, i)), i.apps.add(n.id), n.agent && i.eps.add(n.agent.id);
  }
  return [...s11.values()].map(n => toAiComponent(n.c, n.apps.size, n.eps.size)).sort((n, a) => {
    const r = i => i.eolState === "retired" ? 0 : i.eolState === "deprecated" ? 1 : 2;
    return r(n) - r(a) || (a.worst ? FINDING_RANK[a.worst] : 0) - (n.worst ? FINDING_RANK[n.worst] : 0) || AI_KIND_ORDER.indexOf(n.kind) - AI_KIND_ORDER.indexOf(a.kind) || n.name.localeCompare(a.name);
  });
};
let aiCache = null;
let aiCacheVersion = -1;
const aiCatalog = () => ((!aiCache || aiCacheVersion !== getStoreVersion()) && (aiCache = buildAiCatalog(), aiCacheVersion = getStoreVersion()), aiCache);
const isRetired = s11 => s11.eolState === "retired" || s11.eolDays !== null && s11.eolDays < 0;
const isDeprecated = s11 => s11.eolState === "deprecated" && !isRetired(s11);
const aiTotals = () => {
  const s11 = aiCatalog().filter(r => !r.excluded),
    n = s11.filter(r => r.hosted),
    a = s11.filter(r => r.cves.length || r.risks.length);
  return {
    total: s11.length,
    pastEol: s11.filter(isRetired).length,
    eolSoon: s11.filter(isDeprecated).length,
    hosted: n.length,
    hostedProviders: [...new Set(n.map(r => r.provider))],
    vulnerable: a.length,
    cveCount: s11.reduce((r, i) => r + i.cves.length, 0),
    riskCount: s11.reduce((r, i) => r + i.risks.length, 0)
  };
};
const AI_KIND_LABEL = {
  "hosted-llm": "Hosted LLM",
  "embedding-model": "Embedding model",
  "local-model-file": "Model file",
  framework: "Framework",
  library: "SDK / library",
  "vector-db": "Vector DB",
  prompt: "Prompt",
  dataset: "Dataset",
  "ai-config": "AI config",
  infra: "Infra",
  service: "AI service",
  "rag-pipeline": "RAG pipeline"
};
const compareFix = (s11, n) => {
  const a = s11.split(/[.\-]/),
    r = n.split(/[.\-]/);
  for (let i = 0; i < Math.max(a.length, r.length); i++) {
    const c = parseInt(a[i] ?? "0", 10),
      d = parseInt(r[i] ?? "0", 10);
    if (!Number.isNaN(c) && !Number.isNaN(d) && c !== d) return c - d;
  }
  return 0;
};
const latestFix = s11 => s11.map(n => n.fixedVersion).filter(n => !!n).sort(compareFix).slice(-1)[0] ?? null;
const PROVIDER_KINDS = ["hosted-llm", "embedding-model", "local-model-file", "framework", "library", "vector-db", "service", "infra"];
const hasProvider = s11 => PROVIDER_KINDS.includes(s11);
const modelOrVersion = s11 => s11.kind === "hosted-llm" || s11.kind === "embedding-model" ? s11.modelId : s11.kind === "framework" || s11.kind === "library" ? s11.version : void 0;
const hasModelOrVersion = s11 => ["hosted-llm", "embedding-model", "framework", "library"].includes(s11);
const isAiComponent = s11 => s11.vulnType === "AI Component";
const VULN_RANK = {
  Critical: 4,
  High: 3,
  Medium: 2,
  Low: 1
};
function bomVulnerabilities() {
  var r, i;
  const s11 = /* @__PURE__ */new Map();
  for (const c of listApplications()) if (!(c.scanState === "Queued" || !bomTypesOf(c).includes("SBOM"))) for (const d of sbomRows(c.id, scopeKey(c))) {
    if (!((r = d.cves) != null && r.length)) continue;
    const h = `${d.name}@${d.version}`;
    s11.has(h) || s11.set(h, {
      name: d.name,
      version: d.version,
      ecosystem: d.ecosystem,
      purl: d.purl,
      license: d.license,
      cves: d.cves
    });
  }
  const n = /* @__PURE__ */new Map();
  for (const c of s11.values()) {
    const d = whereComponent({
        name: c.name,
        version: c.version,
        ecosystem: c.ecosystem
      }),
      h = softwareComponent(c.name, c.version);
    for (const p of c.cves) {
      const f = {
          componentId: (h == null ? void 0 : h.id) ?? null,
          name: c.name,
          version: c.version,
          ecosystem: c.ecosystem,
          purl: c.purl,
          license: c.license,
          vulnType: c.ecosystem === "Deb" || c.ecosystem === "RPM" ? "OS Package" : "Language Package",
          fixedIn: pickFix(((i = ratingOf(p)) == null ? void 0 : i.recommendation) ?? null, c.version),
          apps: d.map(g => g.product)
        },
        j = n.get(p) ?? {
          comps: [],
          affected: []
        };
      j.comps.push(f), j.affected.push(...d.map(g => ({
        product: g.product,
        component: f,
        foundIn: g.foundIn
      }))), n.set(p, j);
    }
  }
  const a = /* @__PURE__ */new Map();
  for (const c of aiCatalog()) {
    if (c.excluded) continue;
    const d = whereAiComponent(c.ref, c.name);
    for (const h of c.cves) {
      const p = {
          componentId: null,
          aiId: c.id,
          aiKind: AI_KIND_LABEL[c.kind],
          provider: c.provider,
          name: c.name,
          version: c.version ?? "—",
          ecosystem: "AI",
          purl: c.purl ?? "",
          license: "",
          vulnType: "AI Component",
          fixedIn: h.fixedVersion ?? null,
          apps: d.map(j => j.product)
        },
        f = n.get(h.id) ?? {
          comps: [],
          affected: []
        };
      if (f.comps.push(p), f.affected.push(...d.map(j => ({
        product: j.product,
        component: p,
        foundIn: j.foundIn
      }))), n.set(h.id, f), !a.has(h.id)) {
        const j = h.severity[0].toUpperCase() + h.severity.slice(1);
        a.set(h.id, {
          id: h.id,
          severity: j,
          ratedBy: "osv.dev",
          cvss: h.score ?? null,
          cwe: null,
          published: "",
          description: h.description,
          title: h.description,
          recommendation: h.fixedVersion ? `Upgrade ${c.name} to ${h.fixedVersion}` : null,
          kev: false
        });
      }
    }
  }
  return [...n.entries()].map(([c, {
    comps: d,
    affected: h
  }]) => {
    const p = ratingOf(c) ?? a.get(c) ?? null,
      f = [...new Set(h.map(g => g.product))],
      j = [...new Map(f.filter(g => g.agent).map(g => [g.agent.id, g.agent])).values()];
    return {
      id: c,
      adv: p,
      severity: (p == null ? void 0 : p.severity) ?? null,
      components: d,
      affected: h,
      apps: f,
      endpoints: j,
      vulnTypes: [...new Set(d.map(g => g.vulnType))],
      fixAvailable: d.every(g => !!g.fixedIn)
    };
  }).filter(c => c.apps.length > 0).sort((c, d) => {
    var h, p;
    return VULN_RANK[d.severity ?? "Low"] - VULN_RANK[c.severity ?? "Low"] || (((h = d.adv) == null ? void 0 : h.cvss) ?? 0) - (((p = c.adv) == null ? void 0 : p.cvss) ?? 0) || c.id.localeCompare(d.id);
  });
}
const bomVulnerability = s11 => bomVulnerabilities().find(n => n.id === s11) ?? null;
const advisoryUrl = s11 => s11.startsWith("GHSA-") ? `https://github.com/advisories/${s11}` : `https://nvd.nist.gov/vuln/detail/${s11}`;
function componentCves(s11) {
  const n = s11.ecosystem === "Deb" || s11.ecosystem === "RPM" ? "OS Package" : "Language Package";
  return s11.cves.map(a => {
    const r = ratingOf(a);
    return {
      id: a,
      title: (r == null ? void 0 : r.title) ?? "No description reported",
      description: (r == null ? void 0 : r.description) ?? "",
      severity: (r == null ? void 0 : r.severity) ?? null,
      ratedBy: (r == null ? void 0 : r.ratedBy) ?? null,
      cvss: (r == null ? void 0 : r.cvss) ?? null,
      cwe: (r == null ? void 0 : r.cwe) ?? null,
      published: (r == null ? void 0 : r.published) ?? null,
      exploited: !!(r != null && r.kev),
      vulnType: n,
      fixedIn: pickFix((r == null ? void 0 : r.recommendation) ?? null, s11.version)
    };
  });
}
const ECOSYSTEM_LANG = {
  Maven: "Java",
  Npm: "JavaScript",
  Generic: "Native",
  Deb: "Native",
  RPM: "Native",
  Golang: "Go",
  PyPI: "Python",
  NuGet: ".NET"
};
const daysUntil = s11 => Math.round((Date.parse(s11) - Date.now()) / 864e5);
const BOM_TYPES = [{
  type: "SBOM",
  art: "an",
  what: "Software components and dependencies",
  fmt: "SPDX 2.3 or CycloneDX 1.4–1.7",
  one: "component",
  many: "components",
  minCdx: 1.4
}, {
  type: "CBOM",
  art: "a",
  what: "Certificates, keys, secrets and algorithms",
  fmt: "CycloneDX 1.6+",
  one: "crypto asset",
  many: "crypto assets",
  minCdx: 1.6
}, {
  type: "AI BOM",
  art: "an",
  what: "Models, datasets, AI frameworks and SDKs",
  fmt: "CycloneDX 1.5+",
  one: "AI component",
  many: "AI components",
  minCdx: 1.5
}];
const bomTypeInfo = s11 => BOM_TYPES.find(n => n.type === s11);
const itemNoun = (s11, n) => n === 1 ? bomTypeInfo(s11).one : bomTypeInfo(s11).many;
const MAX_FILE_BYTES = 50 * 1024 * 1024;
const TOOL_KINDS = [[/\btrivy\b/i, "SBOM"], [/cbomkit/i, "CBOM"], [/\bairom\b/i, "AI BOM"]];
function toolOf(s11) {
  var i;
  const n = (i = s11 == null ? void 0 : s11.metadata) == null ? void 0 : i.tools,
    r = (Array.isArray(n) ? n : [...(Array.isArray(n == null ? void 0 : n.components) ? n.components : []), ...(Array.isArray(n == null ? void 0 : n.services) ? n.services : [])]).find(c => c == null ? void 0 : c.name);
  return r ? `${r.name}${r.version ? ` ${r.version}` : ""}` : void 0;
}
const kindFromTool = s11 => {
  var n;
  return s11 ? ((n = TOOL_KINDS.find(([a]) => a.test(s11))) == null ? void 0 : n[1]) ?? null : null;
};
function uniquePackages(s11) {
  const n = /* @__PURE__ */new Set();
  return s11.filter(a => {
    if (a.type === "application" || a.type === "file") return false;
    const r = a.purl ?? `${a.name}@${a.version ?? ""}`;
    return n.has(r) ? false : (n.add(r), true);
  });
}
function uniqueCrypto(s11) {
  const n = new Set(s11.flatMap(r => {
      var i;
      return ((i = r.crypto) == null ? void 0 : i.refs) ?? [];
    })),
    a = /* @__PURE__ */new Set();
  return s11.filter(r => {
    if (r.type !== "cryptographic-asset") return false;
    const i = r.crypto ?? {};
    if (i.assetType !== "certificate" && r.bomRef && n.has(r.bomRef)) return false;
    const c = i.assetType === "certificate" ? `cert|${r.name}|${i.notValidAfter ?? ""}|${i.algorithm ?? ""}|${i.keyBits ?? ""}` : i.assetType === "algorithm" ? `alg|${r.name}` : `${i.assetType}|${i.materialType ?? ""}|${r.name}|${r.location ?? ""}|${r.line ?? ""}`;
    return a.has(c) ? false : (a.add(c), true);
  });
}
function readCycloneDx(s11, n, a, r) {
  const i = {
      format: `CycloneDX ${s11}`,
      spec: parseFloat(s11),
      tool: r
    },
    c = a == null ? void 0 : a.map(readComponent);
  if (c) {
    const p = new Map(c.filter(f => f.bomRef).map(f => [f.bomRef, f]));
    c.forEach(f => resolveCryptoRefs(f, p));
  }
  const d = kindFromTool(r) ?? (n.some(p => p === "cryptographic-asset") ? "CBOM" : n.some(p => p === "machine-learning-model" || p === "data") || a != null && a.some(p => Array.isArray(p == null ? void 0 : p.properties) && p.properties.some(f => (f == null ? void 0 : f.name) === "airom:kind")) ? "AI BOM" : n.length ? "SBOM" : null);
  if (!d) return {
    ...i,
    kind: "SBOM",
    count: 0,
    rows: [],
    untyped: true
  };
  if (d === "CBOM") {
    const p = c ? uniqueCrypto(c) : void 0;
    return {
      ...i,
      kind: d,
      count: (p == null ? void 0 : p.length) ?? n.filter(f => f === "cryptographic-asset").length,
      rows: p
    };
  }
  if (d === "AI BOM") {
    const p = c ? c.filter(f => f.scope !== "excluded").length : n.length;
    return {
      ...i,
      kind: d,
      count: p,
      rows: c
    };
  }
  const h = c ? uniquePackages(c) : void 0;
  return {
    ...i,
    kind: d,
    count: (h == null ? void 0 : h.length) ?? n.filter(p => p !== "application" && p !== "file").length,
    rows: h
  };
}
const licenceOf = s11 => {
  const n = (Array.isArray(s11 == null ? void 0 : s11.licenses) ? s11.licenses : []).map(a => {
    var r, i;
    return ((r = a == null ? void 0 : a.license) == null ? void 0 : r.id) ?? ((i = a == null ? void 0 : a.license) == null ? void 0 : i.name) ?? (a == null ? void 0 : a.expression);
  }).filter(Boolean);
  return n.length ? [...new Set(n)].join(" OR ") : void 0;
};
function readComponent(s11) {
  var j, g, b, x;
  const n = {};
  (Array.isArray(s11 == null ? void 0 : s11.properties) ? s11.properties : []).forEach(m => {
    m != null && m.name && !(m.name in n) && (n[m.name] = String(m.value ?? ""));
  });
  const a = s11 == null ? void 0 : s11.cryptoProperties,
    r = (g = (j = s11 == null ? void 0 : s11.evidence) == null ? void 0 : j.occurrences) == null ? void 0 : g[0],
    i = a == null ? void 0 : a.algorithmProperties,
    c = a == null ? void 0 : a.certificateProperties,
    d = a == null ? void 0 : a.relatedCryptoMaterialProperties,
    h = i && ["block-cipher", "stream-cipher", "ae", "pke", "kem"].includes(i.primitive) ? i.parameterSetIdentifier : void 0,
    p = m => n[m] || void 0,
    f = a ? {
      assetType: a.assetType,
      primitive: (i == null ? void 0 : i.primitive) ?? p("crypto:primitive"),
      materialType: d == null ? void 0 : d.type,
      keyBits: (d == null ? void 0 : d.size) != null ? String(d.size) : h ?? p("crypto:keysize"),
      protocol: a.protocolProperties ? `${a.protocolProperties.type ?? ""} ${a.protocolProperties.version ?? ""}`.trim() : void 0,
      oid: a.oid,
      notValidBefore: c == null ? void 0 : c.notValidBefore,
      notValidAfter: c == null ? void 0 : c.notValidAfter,
      issuer: c == null ? void 0 : c.issuerName,
      refs: [c == null ? void 0 : c.signatureAlgorithmRef, c == null ? void 0 : c.subjectPublicKeyRef, d == null ? void 0 : d.algorithmRef].filter(Boolean)
    } : p("crypto:primitive") || p("crypto:algorithm") ? {
      assetType: p("crypto:assetType") ?? "algorithm",
      primitive: p("crypto:primitive"),
      keyBits: p("crypto:keysize"),
      protocol: p("crypto:protocol")
    } : void 0;
  return {
    name: String((s11 == null ? void 0 : s11.name) ?? "unnamed"),
    version: s11 != null && s11.version ? String(s11.version) : void 0,
    type: String((s11 == null ? void 0 : s11.type) ?? "library"),
    bomRef: s11 != null && s11["bom-ref"] ? String(s11["bom-ref"]) : void 0,
    scope: s11 == null ? void 0 : s11.scope,
    purl: s11 == null ? void 0 : s11.purl,
    license: licenceOf(s11),
    props: n,
    location: (r == null ? void 0 : r.location) ?? ((x = (b = n["crypto:locations"]) == null ? void 0 : b.split(/[,;]/)[0]) == null ? void 0 : x.trim()) ?? void 0,
    line: typeof (r == null ? void 0 : r.line) == "number" ? r.line : void 0,
    description: s11 == null ? void 0 : s11.description,
    crypto: f
  };
}
function resolveCryptoRefs(s11, n) {
  var i, c, d, h, p;
  const a = s11.crypto;
  if (!a || !((i = a.refs) != null && i.length)) return;
  const r = a.refs.map(f => n.get(f)).filter(Boolean);
  if (a.assetType === "certificate") {
    const f = r.find(b => {
        var x;
        return ((x = b.crypto) == null ? void 0 : x.assetType) === "related-crypto-material";
      }),
      j = r.find(b => {
        var x;
        return ((x = b.crypto) == null ? void 0 : x.assetType) === "algorithm";
      }),
      g = (d = (c = f == null ? void 0 : f.crypto) == null ? void 0 : c.refs) == null ? void 0 : d.map(b => n.get(b)).find(Boolean);
    a.algorithm = (h = (g == null ? void 0 : g.name) ?? (f == null ? void 0 : f.name)) == null ? void 0 : h.replace(/-\d+$/, ""), a.keyBits = a.keyBits ?? ((p = f == null ? void 0 : f.crypto) == null ? void 0 : p.keyBits), a.signature = j == null ? void 0 : j.name;
  } else if (a.assetType === "related-crypto-material") {
    const f = r.find(j => {
      var g;
      return ((g = j.crypto) == null ? void 0 : g.assetType) === "algorithm";
    });
    f && (a.algorithm = f.name.replace(/-\d+$/, ""));
  }
}
function readSpdxPackage(s11) {
  var r;
  const n = (r = (Array.isArray(s11 == null ? void 0 : s11.externalRefs) ? s11.externalRefs : []).find(i => (i == null ? void 0 : i.referenceType) === "purl")) == null ? void 0 : r.referenceLocator,
    a = [s11 == null ? void 0 : s11.licenseConcluded, s11 == null ? void 0 : s11.licenseDeclared].find(i => i && i !== "NOASSERTION" && i !== "NONE");
  return {
    name: String((s11 == null ? void 0 : s11.name) ?? "unnamed"),
    version: s11 == null ? void 0 : s11.versionInfo,
    type: "package",
    purl: n,
    license: a
  };
}
function parseBomFile(s11) {
  var a, r, i;
  const n = s11.trim();
  if (!n) throw new Error("This file is empty.");
  if (n[0] === "{") {
    let c;
    try {
      c = JSON.parse(n);
    } catch {
      throw new Error("This JSON file has a syntax error, so it can't be read.");
    }
    if ((c == null ? void 0 : c.bomFormat) === "CycloneDX") {
      const d = Array.isArray(c.components) ? c.components : [];
      return readCycloneDx(String(c.specVersion ?? ""), d.map(h => h == null ? void 0 : h.type), d, toolOf(c));
    }
    if (typeof (c == null ? void 0 : c.spdxVersion) == "string") {
      const d = Array.isArray(c.packages) ? c.packages : [],
        p = (r = (Array.isArray((a = c.creationInfo) == null ? void 0 : a.creators) ? c.creationInfo.creators : []).find(j => /^Tool:/.test(j))) == null ? void 0 : r.replace(/^Tool:\s*/, "").replace(/-(\d)/, " $1"),
        f = uniquePackages(d.map(readSpdxPackage).filter(j => j.purl));
      return {
        kind: "SBOM",
        format: c.spdxVersion.replace("SPDX-", "SPDX "),
        spec: null,
        count: f.length,
        rows: f,
        tool: p
      };
    }
    throw new Error("This JSON file isn't SPDX or CycloneDX.");
  }
  if (n[0] === "<") {
    const c = n.match(/cyclonedx\.org\/schema\/bom\/(\d+(?:\.\d+)?)/);
    if (!c) throw new Error("This XML file isn't a CycloneDX BOM.");
    const d = [],
      h = /<component\b[^>]*\btype="([^"]+)"/g;
    let p;
    for (; p = h.exec(n);) d.push(p[1]);
    return readCycloneDx(c[1], d);
  }
  if (/^SPDXVersion:/m.test(n)) return {
    kind: "SBOM",
    format: (((i = n.match(/^SPDXVersion:\s*(\S+)/m)) == null ? void 0 : i[1]) ?? "SPDX").replace("SPDX-", "SPDX "),
    spec: null,
    count: (n.match(/^PackageName:/gm) ?? []).length
  };
  throw new Error("Couldn't read this file. Use SPDX or CycloneDX, as JSON or XML.");
}
function checkBomFile(s11, n, a) {
  const r = bomTypeInfo(s11);
  if (n.untyped) return {
    status: "ok",
    file: a,
    format: n.format,
    count: 0,
    rows: [],
    tool: n.tool
  };
  if (n.kind !== s11) {
    const i = bomTypeInfo(n.kind);
    return {
      status: "error",
      file: a,
      result: n,
      message: `This is ${i.art} ${i.type} with ${n.count.toLocaleString()} ${n.unit ?? itemNoun(n.kind, n.count)}, not ${r.art} ${r.type}.`
    };
  }
  return n.spec != null && !isNaN(n.spec) && n.spec < r.minCdx ? {
    status: "error",
    file: a,
    message: `${r.type} needs CycloneDX ${r.minCdx} or later. This file is ${n.format}.`
  } : {
    status: "ok",
    file: a,
    format: n.format,
    count: n.count,
    rows: n.rows,
    unit: n.unit,
    tool: n.tool
  };
}
async function readBomFile(s11, n) {
  if (n.size > MAX_FILE_BYTES) return {
    status: "error",
    file: n.name,
    message: "Files over 50 MB can't be read in the browser."
  };
  let a;
  try {
    a = await n.text();
  } catch {
    return {
      status: "error",
      file: n.name,
      message: "Couldn't open this file."
    };
  }
  try {
    return checkBomFile(s11, parseBomFile(a), n.name);
  } catch (r) {
    return {
      status: "error",
      file: n.name,
      message: r.message
    };
  }
}
const DASH_TODAY = (() => {
  const s11 = /* @__PURE__ */new Date();
  return s11.setHours(0, 0, 0, 0), s11;
})();
const dashDays = s11 => {
  const n = Date.parse(s11);
  return Number.isNaN(n) ? null : Math.round((n - DASH_TODAY.getTime()) / 864e5);
};
const fullDetail = s11 => !!s11.purl && !!s11.version && s11.version !== "—" && licenceClass(s11.license) !== "undeclared";
const QUANTUM_KEYS = /^(RSA|ECDSA|ECDH|EdDSA|Ed25519|DSA|DH|X25519|EC)$/i;
const eolChipOf = s11 => {
  const n = s11.filter(i => i.past);
  if (n.length === 0) return {
    label: "all models supported",
    tone: "ok",
    urgent: false
  };
  const a = n.filter(i => i.reach > 0);
  return a.length === 0 ? {
    label: "none deployed",
    tone: "neutral",
    urgent: false
  } : {
    label: `oldest ${Math.max(...a.map(i => Math.abs(i.days)))}d past EOL`,
    tone: "danger",
    urgent: true
  };
};
const DASH_ECOSYSTEM = {
  maven: "Maven",
  npm: "Npm",
  deb: "Deb",
  rpm: "RPM",
  golang: "Golang",
  pypi: "PyPI",
  nuget: "NuGet"
};
const SEED_BY_BUILD = new Map(COMPONENT_SEED_ROWS.map(s11 => [`${s11.name}@${s11.version}`, s11]));
const buildId = componentIdFor;
const KNOWN_NAMES = {
  "CVE-2021-44228": "Log4Shell",
  "CVE-2021-45046": "Log4Shell",
  "CVE-2022-42889": "Text4Shell"
};
let dashCache = null;
let dashVersion = -1;
const bomDashboard = () => {
  if (dashCache && dashVersion === getStoreVersion()) return dashCache;
  dashVersion = getStoreVersion();
  const s11 = listApplications(),
    n = s11.filter(ve => ve.scanState !== "Queued"),
    a = /* @__PURE__ */new Map(),
    r = /* @__PURE__ */new Map(),
    i = /* @__PURE__ */new Map(),
    c = /* @__PURE__ */new Map(),
    d = /* @__PURE__ */new Map(),
    h = /* @__PURE__ */new Map(),
    p = /* @__PURE__ */new Set(),
    f = /* @__PURE__ */new Set();
  let j = 0,
    g = 0,
    b = 0;
  const x = /* @__PURE__ */new Map();
  for (const ve of n) {
    const Be = scopeKey(ve),
      ht = bomTypesOf(ve),
      Qe = {
        id: ve.id
      };
    for (const St of [{
      key: Be,
      name: ve.name
    }]) {
      for (const Te of ht.includes("SBOM") ? sbomRows(Qe.id, St.key) : []) {
        j++;
        const $e = `${Te.name}@${Te.version}`;
        let Xe = a.get($e);
        Xe || (Xe = {
          c: Te,
          cis: /* @__PURE__ */new Set(),
          products: /* @__PURE__ */new Set(),
          origins: /* @__PURE__ */new Set()
        }, a.set($e, Xe)), Xe.cis.add(Qe.id), Xe.products.add(St.name), Xe.origins.add(ve.source === "Ingest" ? "vendor" : "agent");
      }
      for (const Te of ht.includes("CBOM") ? cryptoRows(Qe.id, St.key) : []) {
        const $e = `${Te.name}|${Te.algorithm}|${Te.keyLength}|${Te.expiry ?? ""}|${Te.posture === "Exposed secret" ? `${Te.location}:${Te.line ?? ""}` : ""}`;
        if (x.has($e) || x.set($e, Te), Te.primitive !== "Certificate" || (g++, QUANTUM_KEYS.test(Te.algorithm) && b++, !Te.expiry)) continue;
        const Xe = dashDays(Te.expiry);
        if (Xe === null) continue;
        d.has(Te.name) || d.set(Te.name, /* @__PURE__ */new Set()), d.get(Te.name).add(Qe.id);
        const Je = r.get(Te.name);
        (!Je || Xe < Je.days) && r.set(Te.name, {
          key: Te.name,
          name: Te.name,
          productId: ve.id,
          productName: ve.name,
          reach: 0,
          detail: [Te.keyLength !== "—" ? `${Te.algorithm} ${Te.keyLength}` : Te.algorithm, Te.signature ? `signed ${Te.signature}` : null].filter(Boolean).join(" · "),
          days: Xe,
          quantumVulnerable: QUANTUM_KEYS.test(Te.algorithm)
        });
      }
      for (const Te of ht.includes("AI BOM") ? aiModels(Qe.id, St.key) : []) {
        if (p.add(Te.name), c.has(Te.name) || c.set(Te.name, {
          name: Te.name,
          productId: ve.id,
          productName: ve.name,
          provider: Te.provider,
          hosted: Te.source === "Hosted API",
          days: Te.eol ? dashDays(Te.eol) : null
        }), !Te.eol) continue;
        const $e = dashDays(Te.eol);
        if ($e === null || (f.add(Te.name), h.has(Te.name) || h.set(Te.name, /* @__PURE__ */new Set()), h.get(Te.name).add(Qe.id), i.has(Te.name))) continue;
        const Xe = Te.source === "Hosted API" ? "Hosted LLM API" : Te.source === "Embedded" ? "Embedded model" : "Model",
          Je = [Xe, Te.modelCard === false ? "no model card" : null, Te.risk ?? null, Te.provider].filter(Boolean);
        i.set(Te.name, {
          key: Te.name,
          name: Te.name,
          productId: ve.id,
          productName: ve.name,
          reach: 0,
          detail: Je.join(" · "),
          eol: Te.eol,
          provider: Te.provider,
          sourceLabel: Xe,
          days: $e,
          past: $e < 0
        });
      }
    }
  }
  const m = [...a.values()],
    w = m.filter(ve => fullDetail(ve.c)).length,
    A = {
      Critical: 4,
      High: 3,
      Medium: 2,
      Low: 1
    },
    E = ve => ve.reduce((Be, ht) => {
      const Qe = severityOf(ht);
      return Qe && (!Be || A[Qe] > A[Be]) ? Qe : Be;
    }, null),
    z = /* @__PURE__ */new Map();
  for (const {
    c: ve,
    cis: Be,
    products: ht
  } of m) {
    let Qe = z.get(ve.name);
    Qe || (Qe = {
      name: ve.name,
      cis: /* @__PURE__ */new Set(),
      products: /* @__PURE__ */new Set(),
      versions: /* @__PURE__ */new Map(),
      cves: /* @__PURE__ */new Set()
    }, z.set(ve.name, Qe)), Be.forEach(St => Qe.cis.add(St)), ht.forEach(St => Qe.products.add(St)), Qe.versions.set(ve.version, (Qe.versions.get(ve.version) ?? 0) + Be.size), (ve.cves ?? []).forEach(St => Qe.cves.add(St));
  }
  const v = [...z.values()].filter(ve => ve.cves.size > 0).map(ve => {
      var Be;
      return {
        key: ve.name,
        name: ve.name,
        version: ((Be = [...ve.versions.entries()].sort((ht, Qe) => Qe[1] - ht[1])[0]) == null ? void 0 : Be[0]) ?? "—",
        versions: ve.versions.size,
        reach: ve.cis.size,
        cves: [...ve.cves],
        products: [...ve.products],
        severity: E([...ve.cves])
      };
    }).sort((ve, Be) => Be.reach - ve.reach || (Be.severity ? A[Be.severity] : 0) - (ve.severity ? A[ve.severity] : 0) || Be.cves.length - ve.cves.length || ve.name.localeCompare(Be.name)).slice(0, 8),
    C = [...new Set(m.flatMap(ve => ve.c.cves ?? []))].sort(),
    T = {
      Critical: 0,
      High: 0,
      Medium: 0,
      Low: 0
    };
  for (const ve of C) {
    const Be = severityOf(ve);
    Be && T[Be]++;
  }
  const W = new Set(m.filter(ve => (ve.c.cves ?? []).length > 0).flatMap(ve => [...ve.cis])).size;
  let _ = null;
  for (const ve of C) {
    const Be = KNOWN_NAMES[ve];
    if (!Be) continue;
    const ht = m.filter(Xe => (Xe.c.cves ?? []).includes(ve)),
      Qe = new Set(ht.map(Xe => Xe.c.name)),
      St = new Set(ht.flatMap(Xe => [...Xe.cis])),
      Te = new Set(ht.flatMap(Xe => (Xe.c.cves ?? []).filter(Je => severityOf(Je) === "Critical"))).size;
    (!_ || St.size > _.reach || St.size === _.reach && severityOf(ve) === "Critical" && Te > _.critical) && (_ = {
      id: ve,
      label: Be,
      components: Qe.size,
      reach: St.size,
      critical: Te
    });
  }
  const G = /* @__PURE__ */new Map(),
    Z = {
      denied: 0,
      restricted: 0,
      undeclared: 0,
      allowed: 0
    };
  for (const ve of m) {
    const Be = licenceClass(ve.c.license) === "undeclared" ? "Undeclared" : ve.c.license;
    G.set(Be, (G.get(Be) ?? 0) + 1), Z[licenceClass(ve.c.license)]++;
  }
  const ye = m.length,
    Y = [...G.entries()].sort((ve, Be) => Be[1] - ve[1]),
    oe = 5,
    me = Y.slice(0, oe),
    se = Y.slice(oe).reduce((ve, [, Be]) => ve + Be, 0),
    Se = m.map(ve => {
      const Be = `${ve.c.name}@${ve.c.version}`,
        ht = SEED_BY_BUILD.get(Be),
        Qe = ve.c.cves ?? [],
        St = [...ve.origins].sort();
      return {
        ...(ht ?? {
          id: buildId(Be),
          name: ve.c.name,
          version: ve.c.version,
          ecosystem: DASH_ECOSYSTEM[ve.c.ecosystem.toLowerCase()] ?? "Deb",
          purl: ve.c.purl,
          cves: Qe,
          cis: 0,
          products: 0,
          vulnerabilities: 0,
          topSeverity: "None",
          kev: Qe.some(isKev),
          internetFacing: false,
          fixVersion: Qe.length ? fixVersionFor(Qe, ve.c.version) : null,
          license: ve.c.license,
          licenseFlag: licenceClass(ve.c.license) !== "allowed",
          sources: []
        }),
        cis: ve.cis.size,
        products: ve.products.size,
        cves: Qe,
        vulnerabilities: Qe.length,
        topSeverity: E(Qe) ?? "None",
        license: ve.c.license,
        licenseFlag: licenceClass(ve.c.license) !== "allowed",
        sources: St.length ? St : ["agent"]
      };
    }),
    ge = me.map(([ve, Be]) => ({
      licence: ve,
      count: Be,
      pct: Be / ye * 100,
      policy: ve === "Undeclared" ? "undeclared" : licenceClass(ve)
    }));
  se > 0 && ge.push({
    licence: "Other",
    count: se,
    pct: se / ye * 100,
    policy: "allowed"
  });
  const P = {
      "Exposed secret": "exposed",
      "Quantum-vulnerable": "quantum",
      Deprecated: "deprecated",
      Compliant: "compliant"
    },
    $ = [...x.values()],
    L = $.length,
    ne = {
      exposed: 0,
      quantum: 0,
      deprecated: 0,
      compliant: 0
    },
    H = /* @__PURE__ */new Map();
  for (const ve of $) {
    const Be = P[ve.posture];
    ne[Be]++;
    const ht = ve.algorithm === "—" ? ve.primitive : ve.algorithm,
      Qe = H.get(ht),
      St = ["exposed", "deprecated", "quantum", "compliant"],
      Te = ($e, Xe) => St[Math.min(St.indexOf($e), St.indexOf(Xe))];
    H.set(ht, Qe ? {
      n: Qe.n + 1,
      posture: Te(Qe.posture, Be)
    } : {
      n: 1,
      posture: Be
    });
  }
  const U = [...H.entries()].sort((ve, Be) => Be[1].n - ve[1].n),
    ee = U.slice(0, oe),
    de = U.slice(oe).reduce((ve, [, Be]) => ve + Be.n, 0),
    Me = ee.map(([ve, Be]) => ({
      algorithm: ve,
      count: Be.n,
      pct: Be.n / Math.max(1, L) * 100,
      posture: Be.posture
    })),
    De = U.slice(oe).map(([, ve]) => ve.posture).reduce((ve, Be) => ["exposed", "deprecated", "quantum", "compliant"].indexOf(Be) < ["exposed", "deprecated", "quantum", "compliant"].indexOf(ve) ? Be : ve, "compliant");
  de > 0 && Me.push({
    algorithm: "Other",
    count: de,
    pct: de / Math.max(1, L) * 100,
    posture: De
  });
  const ke = [...r.values()].map(ve => {
      var Be;
      return {
        ...ve,
        reach: ((Be = d.get(ve.name)) == null ? void 0 : Be.size) ?? 1
      };
    }).sort((ve, Be) => ve.days - Be.days),
    Ee = [...i.values()].map(ve => {
      var Be;
      return {
        ...ve,
        reach: ((Be = h.get(ve.name)) == null ? void 0 : Be.size) ?? 1
      };
    }).sort((ve, Be) => ve.days - Be.days),
    Pe = new Set(Ee.filter(ve => ve.past).flatMap(ve => [...(h.get(ve.name) ?? [])])).size,
    Re = s11.filter(ve => ve.source === "Agent").length,
    Le = s11.filter(ve => ve.source === "Ingest").length,
    Ge = [{
      kind: "agent-app",
      label: "Endpoint · application folder",
      products: Re,
      color: "#3D8BD0"
    }, {
      kind: "ingest",
      label: "Ingest · uploaded SBOM",
      products: Le,
      color: "#8B5CF6"
    }].filter(ve => ve.products > 0).sort((ve, Be) => Be.products - ve.products);
  return dashCache = {
    productTotal: s11.length,
    agentProducts: s11.filter(ve => ve.source === "Agent").length,
    ingestProducts: Le,
    queuedProducts: s11.length - n.length,
    bomProducts: n.length,
    declared: j,
    unique: m.length,
    fullDetail: w,
    fullDetailPct: m.length ? w / m.length * 100 : 0,
    cveIds: C,
    cveBySeverity: T,
    vulnerableProducts: W,
    leadVuln: _,
    affected: v,
    sharedProduct: v.length ? v[0].products.find(ve => v.every(Be => Be.products.includes(ve))) ?? null : null,
    licences: ge,
    components: Se,
    licenceTotal: ye,
    licenceCounts: Z,
    crypto: Me,
    cryptoTotal: L,
    cryptoCounts: ne,
    certs: ke,
    certBands: [{
      key: "expired",
      label: "expired",
      count: ke.filter(ve => ve.days < 0).length
    }, {
      key: "d30",
      label: "≤ 30 days",
      count: ke.filter(ve => ve.days >= 0 && ve.days <= 30).length
    }, {
      key: "d120",
      label: "31–120 days",
      count: ke.filter(ve => ve.days > 30 && ve.days <= 120).length
    }, {
      key: "d180",
      label: "120–180 days",
      count: ke.filter(ve => ve.days > 120 && ve.days <= 180).length
    }, {
      key: "beyond",
      label: "beyond 180d",
      count: g - ke.filter(ve => ve.days <= 180).length
    }],
    certsDueSoon: ke.filter(ve => ve.days < 120).length,
    certTotal: g,
    certQuantumVulnerable: b,
    models: Ee.slice(0, 6),
    sources: Ge,
    eolChip: eolChipOf(Ee),
    modelTotal: p.size,
    modelsNoEol: p.size - f.size,
    allModels: [...c.values()].sort((ve, Be) => (ve.days ?? Number.MAX_SAFE_INTEGER) - (Be.days ?? Number.MAX_SAFE_INTEGER) || ve.name.localeCompare(Be.name)),
    modelsPastEol: Ee.filter(ve => ve.past).length,
    modelsEolWithin6m: Ee.filter(ve => !ve.past && ve.days <= 180).length,
    eolModelProducts: Pe
  }, dashCache;
};

export {
  unused, ANTHROPIC_EOL_URL, OPENAI_EOL_URL, TRANSFORMERS_CVES, AI_CATALOG, AI_BY_APP, findAiComponent, aiByRef, aiByName, aiComponentsOfApp, evidenceLocation, AI_SCAN, MONTHS, isoToDisplay, toAiRow, RETENTION, seededRandom, endpointToCiId, hash, SBOM_CATALOG, BROKEN_ALGO, QUANTUM_WEAK_ALGO, cryptoPosture, withPosture, CBOM_CATALOG, AIBOM_CATALOG, OS_PRODUCT_KEY, EMPTY_DEMO_ENDPOINT, isUnscannedDemo, SCAN_DATES, appAddedAt, DEMO_NOW, setAppAddedAt, MONTHS_2, scanDateFor, isModel, notExcluded, aiRowsOf, countOverrides, setCountOverride, ingestedRows, setIngestedRows, ingestedAt, ingestedFormat, setIngestMeta, ingestVersions, ingestSnapshots, recordIngest, currentFingerprint, fileFingerprint, snapshotRows, snapshotDiff, ingestedVersions, PURL_ECOSYSTEMS, CDX_TYPE_LABEL, toSbomRow, MONTHS_3, CRYPTO_PRIMITIVES, KEY_MATERIAL, formatDate, toCryptoRow, cryptoLocation, cryptoVersion, AI_KINDS, toAiBomRow, bomCount, retentionOf, SCAN_TIMES, BOM_FORMATS, SCAN_TOOLS, bomVersions, takeFrom, bumpVersion, COMPONENT_POPULARITY, popularityOf, PROPRIETARY, isAppId, appOs, setAppOs, packageManagerOf, RPM_NAMES, toRpm, sbomRows, cryptoRows, aiModels, aiRows, aiComponents, previousVersion, inventoryOf, sbomDiff, versionDiff, fullInventory, dependencyGraph, CVE_RATINGS, RATING_SOURCES, RATING_SOURCE_LABEL, ratingOf, severityOf, isKev, versionParts, compareVersions, pickFix, fixVersionFor, REVIEW_LICENSES, licenseNeedsReview, versionStats, inventoryAt, bomDocument, CDX_PRIMITIVE, toIsoStamp, cbomDocument, isRootPath, BOM_ENDPOINTS, endpointPoolCache, endpointPool, endpointCode, endpointOffice, AGENT_VERSIONS, SYNC_NOW, agentVersionOf, lastSyncOf, osFamily, services, serviceSeq, allServices, serviceById, applicationServices, cmdbLicence, hasCmdbLicence, createService, endpointById, seedService, APPLICATIONS_SEED, applications, appSeq, seedById, storeVersion, listeners, emit, listApplications, applicationById, today, addApplication, manufacturerSeq, manufacturerCache, EXTRA_MANUFACTURERS, manufacturers, manufacturerByName, addManufacturer, removeApplication, updateApplication, ingestBoms, CURRENT_ADMIN, historyById, HISTORY_FIELDS, changesBetween, stamp, seedHash, seedTimes, logHistory, historyOf, subscribe, getStoreVersion, scopeKey, bomTypesOf, productScopeOf, bomSummary, isWindowsEndpoint, defaultScanPath, SERVICE_TREE, childServices, applicationsOfCi, applicationsOnEndpoint, serviceToCi, MANIFEST_PATHS, whereAiComponent, whereComponent, PATH_RULES, DENIED_LICENCE, RESTRICTED_LICENCE, UNKNOWN_LICENCE, licenceClass, licenceFlagged, SEVERITY_RANK, withRisk, COMPONENT_SEED, COMPONENT_SEED_ROWS, componentIdFor, ECOSYSTEM_LABEL, componentCache, componentCacheVersion, softwareComponents, softwareComponent, START_OF_TODAY, daysFromToday, aiComponentId, AI_MODEL_CLASS, FINDING_RANK, topFinding, EXTERNAL_PROVIDERS, toAiComponent, AI_KIND_ORDER, buildAiCatalog, aiCache, aiCacheVersion, aiCatalog, isRetired, isDeprecated, aiTotals, AI_KIND_LABEL, compareFix, latestFix, PROVIDER_KINDS, hasProvider, modelOrVersion, hasModelOrVersion, isAiComponent, VULN_RANK, bomVulnerabilities, bomVulnerability, advisoryUrl, componentCves, ECOSYSTEM_LANG, daysUntil, BOM_TYPES, bomTypeInfo, itemNoun, MAX_FILE_BYTES, TOOL_KINDS, toolOf, kindFromTool, uniquePackages, uniqueCrypto, readCycloneDx, licenceOf, readComponent, resolveCryptoRefs, readSpdxPackage, parseBomFile, checkBomFile, readBomFile, DASH_TODAY, dashDays, fullDetail, QUANTUM_KEYS, eolChipOf, DASH_ECOSYSTEM, SEED_BY_BUILD, buildId, KNOWN_NAMES, dashCache, dashVersion, bomDashboard,
};
