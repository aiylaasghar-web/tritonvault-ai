import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  Shield,
  ShieldCheck,
  ShieldAlert,
  Home,
  LayoutDashboard,
  FileSearch,
  Bot,
  Database,
  UploadCloud,
  FileText,
  CheckCircle2,
  AlertTriangle,
  ChevronRight,
  ChevronDown,
  Lock,
  X,
  Plus,
  Trash2,
  Download,
  Loader2,
  ArrowRight,
  Search,
  Clock,
  Cpu,
  ScanSearch,
  Gavel,
  Menu,
} from "lucide-react";

/* ============================================================
   TritonVault AI — single-file interactive demo
   Sections: Landing / Dashboard / RAG Workspace / Agents / Policies
   ============================================================ */

const NAV = [
  { key: "landing", label: "Landing Page", icon: Home },
  { key: "dashboard", label: "Main Dashboard", icon: LayoutDashboard },
  { key: "workspace", label: "RAG Document Workspace", icon: FileSearch },
  { key: "agents", label: "Agent Orchestration", icon: Bot },
  { key: "policies", label: "Policy Repository", icon: Database },
];

const INITIAL_POLICIES = [
  { id: "POL-014", category: "Vendor / Third-Party", rule: "Third-party vendors handling client funds require re-attestation of AML controls every 12 months.", status: "Active" },
  { id: "POL-019", category: "AML / KYC", rule: "Enhanced due diligence is mandatory for any counterparty domiciled in a FATF grey-list jurisdiction.", status: "Active" },
  { id: "POL-022", category: "Data Retention", rule: "Transaction records tied to flagged accounts must be retained for a minimum of 7 years.", status: "Active" },
  { id: "POL-031", category: "Settlement", rule: "Cross-border settlements above $50,000 require dual sign-off from Compliance and Treasury.", status: "Active" },
  { id: "POL-033", category: "Vendor / Third-Party", rule: "Indemnification caps in vendor contracts may not fall below an internal floor of 2x annual contract value.", status: "Active" },
  { id: "POL-040", category: "Reporting", rule: "Suspicious activity assessments must be escalated to the MLRO within 24 hours of detection.", status: "Under Review" },
];

const AUDIT_LOG = [
  { ts: "Jun 25, 2026 · 14:02", officer: "A. Reyes", action: "Verified risk mapping", doc: "DOC-2291", hash: "9f3a-c1e0", status: "Verified", detail: "Verified via RAG cross-check against POL-014 and POL-019. No further action required." },
  { ts: "Jun 24, 2026 · 09:14", officer: "R. Okafor", action: "Uploaded document", doc: "DOC-2291", hash: "7b21-48aa", status: "Parsed", detail: "Vector indexing completed in 3.2s across 11 document chunks." },
  { ts: "Jun 23, 2026 · 17:51", officer: "M. Calder", action: "Flagged clause for legal review", doc: "DOC-2287", hash: "e44d-0192", status: "Flagged", detail: "Indemnification clause conflicts with POL-033 internal floor requirement." },
  { ts: "Jun 22, 2026 · 16:42", officer: "M. Calder", action: "Uploaded document", doc: "DOC-2287", hash: "1ac9-7730", status: "Parsed", detail: "Vector indexing completed in 2.8s across 9 document chunks." },
  { ts: "Jun 20, 2026 · 10:30", officer: "S. Niemi", action: "Verified risk mapping", doc: "DOC-2281", hash: "5d6e-b204", status: "Verified", detail: "Guardrail Auditor Agent confirmed no unsupported claims in final report." },
];

const DOC_TEXT = [
  "Amendment 14 — Third-Party Vendor Due Diligence Policy",
  "Effective: July 1, 2026. Supersedes Amendment 13 in full.",
  "",
  "1. Scope. This amendment applies to all vendor agreements executed after the effective date.",
  "2. Indemnification. Vendor liability under Section 8 shall be capped at an amount equal to twelve (12) months of aggregate fees paid under this agreement.",
  "3. Audit Rights. The Company retains the right to audit vendor AML and KYC controls no more than once per fiscal year, with thirty (30) days' written notice.",
  "4. Re-Attestation. Vendor shall provide written re-attestation of its AML control environment, but no more frequently than once every 24 months.",
  "5. Sub-Processing. Vendor may engage sub-processors outside Schedule C jurisdictions without prior written consent, provided notice is given within 10 business days.",
  "6. Data Handling. Vendor shall retain transaction-level records for a minimum of 3 years following termination of the agreement.",
  "7. Governing Law. This agreement is governed by the laws of the jurisdiction in which the Company's principal office is located.",
];

const RAG_CLAUSES = [
  { id: "c1", line: 4, risk: "High", policy: "POL-033", summary: "Indemnification cap falls below the internal floor.", detail: "Section 2 caps liability at 12 months of fees. POL-033 requires a floor of 2x annual contract value." },
  { id: "c2", line: 6, risk: "High", policy: "POL-014", summary: "Re-attestation cadence conflicts with policy.", detail: "POL-014 requires re-attestation at least every 12 months; this clause permits 24 months." },
  { id: "c3", line: 7, risk: "Medium", policy: "POL-019", summary: "Sub-processor jurisdiction change lacks a screening gate.", detail: "Notice-only sub-processor changes could introduce a grey-list jurisdiction without enhanced diligence." },
  { id: "c4", line: 8, risk: "Medium", policy: "POL-022", summary: "Retention window shorter than internal standard.", detail: "POL-022 requires 7-year retention for flagged accounts; this clause states 3 years." },
  { id: "c5", line: 5, risk: "Low", policy: "POL-014", summary: "Audit cadence aligns with current policy.", detail: "Annual audit rights are consistent with existing practice." },
];

const RISK_STYLE = {
  High: "bg-red-50 text-red-700 border-red-200",
  Medium: "bg-amber-50 text-amber-700 border-amber-200",
  Low: "bg-emerald-50 text-emerald-700 border-emerald-200",
};
const RISK_DOT = { High: "bg-red-500", Medium: "bg-amber-500", Low: "bg-emerald-500" };

const STATUS_STYLE = {
  Parsed: "bg-amber-50 text-amber-700",
  Verified: "bg-emerald-50 text-emerald-700",
  Flagged: "bg-red-50 text-red-700",
};

/* ---------------------------- shared bits ---------------------------- */

function Seal({ size = 22, className = "" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className}>
      <path d="M16 1.6 28.6 8.8V23.2L16 30.4 3.4 23.2V8.8Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M11 16.2 14.6 19.8 21.4 12.4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function RiskBadge({ level }) {
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full border whitespace-nowrap ${RISK_STYLE[level]}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${RISK_DOT[level]}`} />
      {level} risk
    </span>
  );
}

function StatusBadge({ status }) {
  return (
    <span className={`inline-flex items-center text-xs font-semibold px-2.5 py-1 rounded-full whitespace-nowrap ${STATUS_STYLE[status] || "bg-slate-100 text-slate-700"}`}>
      {status}
    </span>
  );
}

function Toggle({ checked, onChange, label }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`flex items-center gap-3 focus:outline-none`}
      aria-pressed={checked}
    >
      <span
        className={`w-12 h-6 rounded-full flex items-center px-0.5 transition-colors duration-200 shrink-0 ${
          checked ? "bg-emerald-500 justify-end" : "bg-slate-300 justify-start"
        }`}
      >
        <span className="w-5 h-5 bg-white rounded-full shadow" />
      </span>
      {label && <span className="text-sm font-medium text-slate-700">{label}</span>}
    </button>
  );
}

/* ============================================================
   LANDING PAGE
   ============================================================ */

function Landing({ goTo }) {
  return (
    <div className="bg-white">
      {/* hero */}
      <section className="bg-gradient-to-b from-slate-950 to-slate-900 text-white px-5 sm:px-14 py-14 sm:py-20">
        <div className="max-w-4xl">
          <div className="inline-flex items-center gap-2 text-amber-400 text-xs font-semibold tracking-widest uppercase border border-amber-400/30 bg-amber-400/10 rounded-full px-3 py-1 mb-6">
            <Seal size={13} /> Enterprise Compliance Intelligence
          </div>
          <h1 className="text-3xl sm:text-5xl font-bold leading-tight mb-5">
            Read every financial document like your strictest auditor already has.
          </h1>
          <p className="text-slate-300 text-base sm:text-lg max-w-2xl mb-8">
            TritonVault AI combines Retrieval-Augmented Generation, multi-agent orchestration, and strict guardrails
            to parse contracts and regulatory updates, cross-reference your internal policy library, and surface
            risk before it reaches a signature.
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => goTo("dashboard")}
              className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold px-6 py-3 rounded-lg flex items-center gap-2 transition-colors"
            >
              View Dashboard <ArrowRight size={16} />
            </button>
            <button
              onClick={() => goTo("workspace")}
              className="border border-slate-600 hover:border-slate-400 text-slate-100 font-semibold px-6 py-3 rounded-lg transition-colors"
            >
              Try the RAG Workspace
            </button>
          </div>
        </div>
      </section>

      {/* feature pillars */}
      <section className="px-5 sm:px-14 py-12 sm:py-16 bg-slate-50 border-b border-slate-200">
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mb-2">How TritonVault reads a document</h2>
        <p className="text-slate-500 mb-10 max-w-2xl text-sm sm:text-base">
          Three coordinated layers turn an unstructured PDF into a verified, citation-backed risk assessment.
        </p>
        <div className="grid sm:grid-cols-3 gap-6">
          {[
            {
              icon: ScanSearch,
              title: "Retrieval-Augmented Generation",
              text: "Every clause is embedded and matched against your live policy repository, so findings are grounded in your actual rules — not general knowledge.",
            },
            {
              icon: Cpu,
              title: "Multi-Agent Orchestration",
              text: "A Legal Reader, Risk Evaluator, and Guardrail Auditor run in sequence, each reviewing and constraining the agent before it.",
            },
            {
              icon: Gavel,
              title: "Strict Guardrails",
              text: "A final auditing pass blocks unverified claims from reaching the report, with every decision logged to an immutable audit trail.",
            },
          ].map((f) => (
            <div key={f.title} className="bg-white border border-slate-200 rounded-xl p-6">
              <div className="w-10 h-10 rounded-lg bg-slate-900 text-amber-400 flex items-center justify-center mb-4">
                <f.icon size={18} />
              </div>
              <h3 className="font-semibold text-slate-900 mb-2">{f.title}</h3>
              <p className="text-sm text-slate-500 leading-relaxed">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* pricing */}
      <section className="px-5 sm:px-14 py-12 sm:py-16 bg-white">
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mb-2 text-center">Pricing</h2>
        <p className="text-slate-500 mb-10 text-center text-sm sm:text-base">Built for compliance teams that can't afford to miss a clause.</p>
        <div className="flex flex-col sm:flex-row gap-6 max-w-3xl mx-auto items-stretch">
          <div className="flex-1 border border-slate-200 rounded-xl p-7">
            <h3 className="font-semibold text-slate-900 mb-1">Starter</h3>
            <p className="text-sm text-slate-500 mb-5">For small compliance teams getting started.</p>
            <div className="text-3xl font-bold text-slate-900 mb-5">$49<span className="text-sm font-medium text-slate-400">/month</span></div>
            <ul className="space-y-2 text-sm text-slate-600 mb-6">
              <li className="flex gap-2"><CheckCircle2 size={16} className="text-slate-400 mt-0.5 shrink-0" /> 25 documents / month</li>
              <li className="flex gap-2"><CheckCircle2 size={16} className="text-slate-400 mt-0.5 shrink-0" /> Standard RAG matching</li>
              <li className="flex gap-2"><CheckCircle2 size={16} className="text-slate-400 mt-0.5 shrink-0" /> Single-agent review</li>
            </ul>
            <button className="w-full border border-slate-300 text-slate-700 font-semibold py-2.5 rounded-lg hover:bg-slate-50">
              Get Started
            </button>
          </div>

          <div className="flex-1 border-2 border-amber-400 rounded-xl p-7 relative bg-slate-950 text-white shadow-xl">
            <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-amber-500 text-slate-950 text-xs font-bold px-3 py-1 rounded-full whitespace-nowrap">
              Most Popular
            </span>
            <h3 className="font-semibold mb-1">Premium Plan</h3>
            <p className="text-sm text-slate-300 mb-5">For compliance officers who need full orchestration and audit-grade output.</p>
            <div className="text-3xl font-bold mb-5">$199<span className="text-sm font-medium text-slate-400">/month</span></div>
            <ul className="space-y-2 text-sm text-slate-200 mb-6">
              <li className="flex gap-2"><CheckCircle2 size={16} className="text-amber-400 mt-0.5 shrink-0" /> Unlimited document parsing</li>
              <li className="flex gap-2"><CheckCircle2 size={16} className="text-amber-400 mt-0.5 shrink-0" /> Full 3-agent orchestration chain</li>
              <li className="flex gap-2"><CheckCircle2 size={16} className="text-amber-400 mt-0.5 shrink-0" /> Strict guardrails &amp; exportable reports</li>
              <li className="flex gap-2"><CheckCircle2 size={16} className="text-amber-400 mt-0.5 shrink-0" /> Full audit trail &amp; policy repository</li>
            </ul>
            <button
              onClick={() => goTo("workspace")}
              className="w-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold py-2.5 rounded-lg transition-colors"
            >
              Start Premium
            </button>
          </div>
        </div>
      </section>

      <footer className="px-5 sm:px-14 py-8 border-t border-slate-200 text-xs text-slate-400 flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left">
        <span className="flex items-center gap-2"><Seal size={13} /> TritonVault AI · SOC 2 Type II in progress</span>
        <span>© 2026 TritonVault AI</span>
      </footer>
    </div>
  );
}

/* ============================================================
   MAIN DASHBOARD
   ============================================================ */

function Dashboard() {
  const [expanded, setExpanded] = useState(null);

  return (
    <div className="p-4 sm:p-8">
      <h1 className="text-xl sm:text-2xl font-bold text-slate-900 mb-1">Main Dashboard</h1>
      <p className="text-slate-500 mb-6 text-sm sm:text-base">Snapshot of compliance activity across your organization.</p>

      <div className="grid sm:grid-cols-3 gap-4 sm:gap-5 mb-8">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Documents Analyzed</span>
            <FileText size={16} className="text-slate-400 shrink-0" />
          </div>
          <div className="text-3xl font-bold text-slate-900">1,284</div>
          <div className="text-xs text-emerald-600 mt-1">+62 this week</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Active Risks Found</span>
            <AlertTriangle size={16} className="text-amber-500 shrink-0" />
          </div>
          <div className="text-3xl font-bold text-slate-900">23</div>
          <div className="text-xs text-red-600 mt-1">7 flagged High</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Guardrail Pass Rate</span>
            <ShieldCheck size={16} className="text-emerald-500 shrink-0" />
          </div>
          <div className="text-3xl font-bold text-slate-900">97.2%</div>
          <div className="text-xs text-slate-400 mt-1">Last 30 days</div>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
          <h2 className="font-semibold text-slate-900 text-sm">Audit Trail</h2>
          <span className="text-xs text-slate-400 hidden sm:inline">Click a row to expand details</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[680px]">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wide text-slate-500 bg-slate-50">
                <th className="px-5 py-3">Timestamp</th>
                <th className="px-5 py-3">Officer</th>
                <th className="px-5 py-3">Action</th>
                <th className="px-5 py-3">Document</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 w-8"></th>
              </tr>
            </thead>
            <tbody>
              {AUDIT_LOG.map((a, i) => (
                <React.Fragment key={i}>
                  <tr
                    onClick={() => setExpanded(expanded === i ? null : i)}
                    className="border-t border-slate-100 cursor-pointer hover:bg-slate-50"
                  >
                    <td className="px-5 py-3 font-mono text-xs text-slate-500 whitespace-nowrap">
                      <Clock size={12} className="inline mr-1.5 -mt-0.5" />
                      {a.ts}
                    </td>
                    <td className="px-5 py-3 text-slate-700 whitespace-nowrap">{a.officer}</td>
                    <td className="px-5 py-3 text-slate-700 whitespace-nowrap">{a.action}</td>
                    <td className="px-5 py-3 font-mono text-xs text-slate-600 whitespace-nowrap">{a.doc}</td>
                    <td className="px-5 py-3"><StatusBadge status={a.status} /></td>
                    <td className="px-5 py-3 text-slate-400">
                      {expanded === i ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
                    </td>
                  </tr>
                  {expanded === i && (
                    <tr className="bg-slate-50 border-t border-slate-100">
                      <td colSpan={6} className="px-5 py-3 text-xs text-slate-500">
                        <span className="font-mono mr-2">hash: {a.hash}</span> — {a.detail}
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   RAG DOCUMENT WORKSPACE
   ============================================================ */

function RagWorkspace() {
  const [status, setStatus] = useState("idle"); // idle | indexing | ready
  const [progress, setProgress] = useState(0);
  const [activeClause, setActiveClause] = useState(null);
  const [exported, setExported] = useState(false);
  const intervalRef = useRef(null);
  const exportTimeoutRef = useRef(null);

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (exportTimeoutRef.current) clearTimeout(exportTimeoutRef.current);
    };
  }, []);

  const startIndexing = () => {
    if (status === "indexing") return;
    setStatus("indexing");
    setProgress(0);
    setActiveClause(null);
    let p = 0;
    intervalRef.current = setInterval(() => {
      p += Math.random() * 14 + 8;
      if (p >= 100) {
        p = 100;
        setProgress(100);
        clearInterval(intervalRef.current);
        setTimeout(() => setStatus("ready"), 350);
      } else {
        setProgress(p);
      }
    }, 200);
  };

  const overallRisk = RAG_CLAUSES.some((c) => c.risk === "High")
    ? "High"
    : RAG_CLAUSES.some((c) => c.risk === "Medium")
    ? "Medium"
    : "Low";

  const handleExport = () => {
    setExported(true);
    if (exportTimeoutRef.current) clearTimeout(exportTimeoutRef.current);
    exportTimeoutRef.current = setTimeout(() => setExported(false), 2800);
  };

  return (
    <div className="p-4 sm:p-8">
      <h1 className="text-xl sm:text-2xl font-bold text-slate-900 mb-1">RAG Document Workspace</h1>
      <p className="text-slate-500 mb-6 text-sm sm:text-base">
        Index a document into the vector store, then review the RAG-matched risk analysis alongside it.
      </p>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* left: drop zone / text */}
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col min-h-[420px] sm:min-h-[480px]">
          <div className="px-5 py-3 border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
            Source Document
          </div>

          {status === "idle" && (
            <button
              onClick={startIndexing}
              className="flex-1 flex flex-col items-center justify-center gap-3 text-center p-6 sm:p-10 hover:bg-slate-50 transition-colors"
            >
              <div className="w-14 h-14 rounded-full border-2 border-dashed border-slate-300 flex items-center justify-center text-slate-400">
                <UploadCloud size={24} />
              </div>
              <div>
                <div className="font-semibold text-slate-800">Click to simulate a document drop</div>
                <div className="text-sm text-slate-400 mt-1 break-all">Amendment_14_Vendor_DueDiligence.pdf</div>
              </div>
              <span className="text-xs text-slate-400 flex items-center gap-1 mt-2 text-center">
                <Lock size={11} className="shrink-0" /> Indexed locally into an isolated vector namespace
              </span>
            </button>
          )}

          {status === "indexing" && (
            <div className="flex-1 flex flex-col items-center justify-center gap-4 p-6 sm:p-10">
              <Loader2 size={28} className="text-slate-400 animate-spin" />
              <div className="text-sm font-medium text-slate-700">Vector Database Indexing…</div>
              <div className="w-full max-w-xs bg-slate-100 rounded-full h-2 overflow-hidden">
                <div
                  className="bg-slate-900 h-2 rounded-full transition-all duration-200"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <div className="text-xs font-mono text-slate-400">{Math.min(100, Math.round(progress))}%</div>
            </div>
          )}

          {status === "ready" && (
            <div className="flex-1 overflow-y-auto overflow-x-auto p-4 sm:p-5 font-mono text-[12px] sm:text-[13px] leading-7 text-slate-700">
              {DOC_TEXT.map((line, idx) => {
                const clause = RAG_CLAUSES.find((c) => c.line === idx);
                const isActive = clause && activeClause === clause.id;
                if (idx === 0) {
                  return (
                    <p key={idx} className="font-sans font-semibold text-slate-900 text-sm mb-1">
                      {line}
                    </p>
                  );
                }
                if (!clause) return <p key={idx}>{line || "\u00A0"}</p>;
                return (
                  <p key={idx}>
                    <span
                      onClick={() => setActiveClause(clause.id)}
                      className={`cursor-pointer rounded px-0.5 ${
                        clause.risk === "High"
                          ? "bg-red-100"
                          : clause.risk === "Medium"
                          ? "bg-amber-100"
                          : "bg-emerald-100"
                      } ${isActive ? "ring-2 ring-slate-900" : ""}`}
                    >
                      {line}
                    </span>
                  </p>
                );
              })}
            </div>
          )}
        </div>

        {/* right: RAG analysis panel */}
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col min-h-[420px] sm:min-h-[480px]">
          <div className="px-5 py-3 border-b border-slate-200 bg-slate-50 flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 flex items-center gap-1.5">
              <ScanSearch size={14} className="shrink-0" /> RAG Analysis Panel
            </span>
            {status === "ready" && <RiskBadge level={overallRisk} />}
          </div>

          {status !== "ready" && (
            <div className="flex-1 flex flex-col items-center justify-center gap-2 text-center p-6 sm:p-10 text-slate-400">
              <Seal size={36} className="text-slate-300" />
              <span className="text-sm">Analysis appears once the document finishes indexing.</span>
            </div>
          )}

          {status === "ready" && (
            <>
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {RAG_CLAUSES.map((c) => (
                  <div
                    key={c.id}
                    onClick={() => setActiveClause(c.id)}
                    className={`border rounded-lg p-3.5 cursor-pointer transition-shadow ${
                      activeClause === c.id ? "border-slate-400 shadow-sm bg-slate-50" : "border-slate-200"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-2 flex-wrap">
                      <RiskBadge level={c.risk} />
                      <span className="font-mono text-xs text-slate-400">{c.policy}</span>
                    </div>
                    <div className="text-sm font-semibold text-slate-800 mb-1">{c.summary}</div>
                    <div className="text-xs text-slate-500 leading-relaxed">{c.detail}</div>
                  </div>
                ))}
              </div>
              <div className="p-4 border-t border-slate-200">
                <button
                  onClick={handleExport}
                  className="w-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold py-2.5 rounded-lg flex items-center justify-center gap-2 transition-colors"
                >
                  <Download size={16} /> Export Compliance Report
                </button>
                {exported && (
                  <div className="mt-2 text-xs text-emerald-600 flex items-center gap-1.5 justify-center">
                    <CheckCircle2 size={13} /> Report exported and logged to the audit trail.
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   AGENT ORCHESTRATION & GUARDRAILS
   ============================================================ */

const AGENTS = [
  { key: "legal", label: "Legal Reader Agent", icon: FileText, desc: "Extracts and structures clauses from raw document text." },
  { key: "risk", label: "Risk Evaluator Agent", icon: AlertTriangle, desc: "Cross-references clauses against the policy repository via RAG." },
  { key: "guardrail", label: "Guardrail Auditor Agent", icon: ShieldCheck, desc: "Audits findings and blocks unverified claims before export." },
];

function AgentOrchestration() {
  const [agentStatus, setAgentStatus] = useState({ legal: "idle", risk: "idle", guardrail: "idle" });
  const [logs, setLogs] = useState([
    { id: 0, time: "—", text: "Pipeline idle. Press Run Analysis to begin.", type: "info" },
  ]);
  const [guardrailsOn, setGuardrailsOn] = useState(true);
  const [running, setRunning] = useState(false);
  const timeouts = useRef([]);
  const logEndRef = useRef(null);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  useEffect(() => () => timeouts.current.forEach(clearTimeout), []);

  const addLog = (text, type) =>
    setLogs((prev) => [
      ...prev,
      { id: prev.length, time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }), text, type },
    ]);

  const runPipeline = () => {
    if (running) return;
    timeouts.current.forEach(clearTimeout);
    timeouts.current = [];
    setRunning(true);
    setAgentStatus({ legal: "idle", risk: "idle", guardrail: "idle" });
    setLogs([{ id: 0, time: "00:00:00", text: "Run started — orchestration chain initialized.", type: "info" }]);

    const t1 = setTimeout(() => {
      setAgentStatus((s) => ({ ...s, legal: "active" }));
      addLog("Legal Reader Agent: scanning document for clauses…", "info");
    }, 300);

    const t2 = setTimeout(() => {
      setAgentStatus((s) => ({ ...s, legal: "done", risk: "active" }));
      addLog("Legal Reader Agent: extracted 5 clauses from source document.", "success");
      addLog("Risk Evaluator Agent: cross-referencing policy repository via RAG…", "info");
    }, 1500);

    const t3 = setTimeout(() => {
      setAgentStatus((s) => ({ ...s, risk: "done", guardrail: "active" }));
      addLog("Risk Evaluator Agent: flagged 2 High and 2 Medium risk clauses.", "warning");
      addLog("Guardrail Auditor Agent: applying compliance guardrails…", "info");
    }, 2900);

    const t4 = setTimeout(() => {
      if (guardrailsOn) {
        addLog("Guardrail Auditor Agent: strict guardrails ENFORCED — unverified claims blocked.", "success");
      } else {
        addLog("Guardrail Auditor Agent: WARNING — strict guardrails are DISABLED for this run.", "danger");
      }
      addLog("Pipeline complete. Findings ready for export.", "success");
      setAgentStatus((s) => ({ ...s, guardrail: "done" }));
      setRunning(false);
    }, 3900);

    timeouts.current = [t1, t2, t3, t4];
  };

  const statusRing = (s) =>
    s === "active"
      ? "border-amber-400 shadow-[0_0_0_4px_rgba(251,191,36,0.15)]"
      : s === "done"
      ? "border-emerald-400"
      : "border-slate-200";

  const logColor = { info: "text-slate-400", success: "text-emerald-400", warning: "text-amber-400", danger: "text-red-400" };

  return (
    <div className="p-4 sm:p-8">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 mb-1">Agent Orchestration &amp; Guardrails</h1>
          <p className="text-slate-500 text-sm sm:text-base">Watch the multi-agent chain reason over a document, end to end.</p>
        </div>
        <div className="flex items-center gap-4 flex-wrap">
          <Toggle checked={guardrailsOn} onChange={setGuardrailsOn} label="Strict Compliance Guardrails" />
          <button
            onClick={runPipeline}
            disabled={running}
            className="bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white font-semibold px-5 py-2.5 rounded-lg flex items-center gap-2 transition-colors whitespace-nowrap"
          >
            {running ? <Loader2 size={16} className="animate-spin" /> : <Bot size={16} />}
            {running ? "Running…" : "Run Analysis"}
          </button>
        </div>
      </div>

      {/* agent chain */}
      <div className="flex items-stretch gap-2 mb-6 overflow-x-auto pb-2">
        {AGENTS.map((a, i) => (
          <React.Fragment key={a.key}>
            <div
              className={`flex-1 min-w-[220px] bg-white border-2 rounded-xl p-5 transition-shadow ${statusRing(agentStatus[a.key])}`}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="w-9 h-9 rounded-lg bg-slate-900 text-amber-400 flex items-center justify-center">
                  <a.icon size={16} />
                </div>
                {agentStatus[a.key] === "active" && <Loader2 size={15} className="text-amber-500 animate-spin" />}
                {agentStatus[a.key] === "done" && <CheckCircle2 size={16} className="text-emerald-500" />}
                {agentStatus[a.key] === "idle" && <span className="w-2 h-2 rounded-full bg-slate-300" />}
              </div>
              <div className="font-semibold text-slate-900 text-sm mb-1">{a.label}</div>
              <div className="text-xs text-slate-500 leading-relaxed">{a.desc}</div>
            </div>
            {i < AGENTS.length - 1 && (
              <div className="flex items-center justify-center px-1 text-slate-300 shrink-0">
                <ArrowRight size={18} />
              </div>
            )}
          </React.Fragment>
        ))}
      </div>

      {/* eval log */}
      <div className="bg-slate-950 rounded-xl border border-slate-800 overflow-hidden">
        <div className="px-5 py-3 border-b border-slate-800 flex items-center justify-between gap-2 flex-wrap">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">Evals — Live Log</span>
          <span className="flex items-center gap-1.5 text-xs text-slate-500">
            <span className={`w-1.5 h-1.5 rounded-full ${guardrailsOn ? "bg-emerald-500" : "bg-red-500"}`} />
            Guardrails {guardrailsOn ? "ON" : "OFF"}
          </span>
        </div>
        <div className="h-56 overflow-y-auto overflow-x-auto px-5 py-4 font-mono text-[12.5px] space-y-1.5">
          {logs.map((l) => (
            <div key={l.id} className="flex gap-3 whitespace-nowrap">
              <span className="text-slate-600 shrink-0">{l.time}</span>
              <span className={logColor[l.type]}>{l.text}</span>
            </div>
          ))}
          <div ref={logEndRef} />
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   POLICY REPOSITORY
   ============================================================ */

const CATEGORIES = ["Vendor / Third-Party", "AML / KYC", "Data Retention", "Settlement", "Reporting"];

function PolicyRepository() {
  const [policies, setPolicies] = useState(INITIAL_POLICIES);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ category: CATEGORIES[0], rule: "", status: "Active" });
  const [highlightId, setHighlightId] = useState(null);

  const nextId = () => {
    const max = Math.max(...policies.map((p) => parseInt(p.id.split("-")[1], 10)));
    return `POL-${String(max + 1).padStart(3, "0")}`;
  };

  const submit = () => {
    if (!form.rule.trim()) return;
    const id = nextId();
    setPolicies((prev) => [{ id, category: form.category, rule: form.rule.trim(), status: form.status }, ...prev]);
    setShowModal(false);
    setForm({ category: CATEGORIES[0], rule: "", status: "Active" });
    setHighlightId(id);
    setTimeout(() => setHighlightId(null), 2200);
  };

  const remove = (id) => setPolicies((prev) => prev.filter((p) => p.id !== id));

  return (
    <div className="p-4 sm:p-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 mb-1">Policy Repository</h1>
          <p className="text-slate-500 text-sm sm:text-base">The internal rule set used as the baseline for every risk mapping.</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="bg-slate-900 hover:bg-slate-800 text-white font-semibold px-4 py-2.5 rounded-lg flex items-center gap-2 transition-colors whitespace-nowrap self-start sm:self-auto"
        >
          <Plus size={16} /> New Policy
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[640px]">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wide text-slate-500 bg-slate-50">
                <th className="px-5 py-3">Policy ID</th>
                <th className="px-5 py-3">Category</th>
                <th className="px-5 py-3">Rule</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 w-10"></th>
              </tr>
            </thead>
            <tbody>
              {policies.map((p) => (
                <tr
                  key={p.id}
                  className={`border-t border-slate-100 transition-colors ${highlightId === p.id ? "bg-amber-50" : ""}`}
                >
                  <td className="px-5 py-3 font-mono text-xs text-slate-500 whitespace-nowrap">{p.id}</td>
                  <td className="px-5 py-3">
                    <span className="text-xs font-medium bg-slate-100 text-slate-600 px-2 py-1 rounded whitespace-nowrap">{p.category}</span>
                  </td>
                  <td className="px-5 py-3 text-slate-700 max-w-md">{p.rule}</td>
                  <td className="px-5 py-3">
                    <span
                      className={`text-xs font-semibold px-2.5 py-1 rounded-full whitespace-nowrap ${
                        p.status === "Active" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {p.status}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <button onClick={() => remove(p.id)} className="text-slate-300 hover:text-red-500 transition-colors">
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <div className="absolute inset-0 bg-slate-950 opacity-60" onClick={() => setShowModal(false)} />
          <div className="relative bg-white rounded-xl shadow-xl w-full max-w-md p-6 z-10 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-semibold text-slate-900 text-lg">New Policy</h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">
                <X size={18} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Category</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-800 focus:outline-none focus:border-slate-500"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Rule</label>
                <textarea
                  value={form.rule}
                  onChange={(e) => setForm((f) => ({ ...f, rule: e.target.value }))}
                  rows={3}
                  placeholder="Describe the compliance rule…"
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-800 focus:outline-none focus:border-slate-500 resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Status</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-800 focus:outline-none focus:border-slate-500"
                >
                  <option>Active</option>
                  <option>Under Review</option>
                </select>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 border border-slate-300 text-slate-600 font-semibold py-2.5 rounded-lg hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={submit}
                className="flex-1 bg-slate-900 hover:bg-slate-800 text-white font-semibold py-2.5 rounded-lg"
              >
                Add Policy
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================
   APP SHELL
   ============================================================ */

export default function TritonVaultApp() {
  const [tab, setTab] = useState("landing");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleNav = (key) => {
    setTab(key);
    setSidebarOpen(false);
  };

  return (
    <div className="flex h-screen w-full bg-slate-50 font-sans text-slate-800 overflow-hidden relative">
      {/* mobile overlay backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-950/60 z-30 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* sidebar — fixed drawer on mobile, static column on md+ */}
      <aside
        className={`w-64 shrink-0 bg-slate-950 text-slate-300 flex flex-col fixed inset-y-0 left-0 z-40 transform transition-transform duration-200 md:static md:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between gap-2.5 px-5 py-5 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <Seal size={24} className="text-amber-400 shrink-0" />
            <div>
              <div className="text-white font-bold text-sm leading-tight">TritonVault AI</div>
              <div className="text-[10px] uppercase tracking-widest text-amber-400 mt-0.5">Compliance Console</div>
            </div>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="text-slate-400 hover:text-white md:hidden"
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {NAV.map((n) => (
            <button
              key={n.key}
              onClick={() => handleNav(n.key)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                tab === n.key ? "bg-amber-400/10 text-white shadow-[inset_2px_0_0_0_#fbbf24]" : "text-slate-400 hover:bg-white/5 hover:text-white"
              }`}
            >
              <n.icon size={16} className="shrink-0" />
              <span className="text-left">{n.label}</span>
            </button>
          ))}
        </nav>

        <div className="px-5 py-4 border-t border-slate-800">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
            AES-256 session active
          </div>
        </div>
      </aside>

      {/* main */}
      <main className="flex-1 flex flex-col overflow-hidden min-w-0">
        <header className="h-14 shrink-0 bg-white border-b border-slate-200 flex items-center justify-between px-3 sm:px-6 gap-3">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <button
              onClick={() => setSidebarOpen(true)}
              className="text-slate-500 hover:text-slate-800 md:hidden shrink-0"
              aria-label="Open menu"
            >
              <Menu size={22} />
            </button>
            <div className="hidden sm:flex items-center gap-2 text-sm text-slate-400 bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 w-full max-w-xs">
              <Search size={14} className="shrink-0" />
              <span className="truncate">Search documents, policies, audit records…</span>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm font-medium text-slate-700 shrink-0">
            <div className="w-7 h-7 rounded-full bg-slate-200 flex items-center justify-center text-xs font-semibold text-slate-600 shrink-0">
              AR
            </div>
            <span className="hidden sm:inline">A. Reyes</span>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto">
          {tab === "landing" && <Landing goTo={handleNav} />}
          {tab === "dashboard" && <Dashboard />}
          {tab === "workspace" && <RagWorkspace />}
          {tab === "agents" && <AgentOrchestration />}
          {tab === "policies" && <PolicyRepository />}
        </div>
      </main>
    </div>
  );
}
