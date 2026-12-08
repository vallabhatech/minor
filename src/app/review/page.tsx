"use client";

import { useState } from "react";
import Link from "next/link";
import { useResearch } from "@/context/research-context";
import { PageHeader } from "@/components/ui/PageHeader";
import type { Paper } from "@/types/research";

type Decision = "Pending" | "Included" | "Excluded";
type Tab = "Screening" | "Evidence matrix" | "Research gaps" | "Review draft" | "Evaluation";
const tabs: Tab[] = ["Screening", "Evidence matrix", "Research gaps", "Review draft", "Evaluation"];
const button = "rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium hover:border-[#9e1b32] focus-visible:outline-2 focus-visible:outline-[#9e1b32]";
const panel = "rounded-xl border border-gray-200 bg-white p-5";
function csvCell(value: string) {
  // Prevent spreadsheet formula execution.
  return '"' + (/^[\s]*[=+@-]/.test(value) ? "'" + value : value).replace(/"/g, '""') + '"';
}
function download(name: string, value: string, type: string) {
  const url = URL.createObjectURL(new Blob([value], { type }));
  const anchor = document.createElement("a");
  anchor.href = url; anchor.download = name; anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function source(p: Paper) { return `/workspace?paper=${encodeURIComponent(p.id)}`; }
export default function ReviewPage() {
  const { papers } = useResearch();
  const demo = papers.filter(p => p.isDemoData);
  const [tab, setTab] = useState<Tab>("Screening");
  const [query, setQuery] = useState("");
  const [question, setQuestion] = useState("");
  const [decisions, setDecisions] = useState<Record<string, Decision>>({});
  const [reasons, setReasons] = useState<Record<string, string>>({});
  const [draft, setDraft] = useState("");
  const [draftStale, setDraftStale] = useState(false);
  const included = demo.filter(p => decisions[p.id] === "Included");
  const excluded = demo.filter(p => decisions[p.id] === "Excluded");
  const filtered = demo.filter(p => [p.title, p.abstract, p.domain, ...p.tags].join(" ").toLowerCase().includes(query.trim().toLowerCase()));
  function choose(id: string, decision: Decision) {
    setDecisions(old => ({ ...old, [id]: decision }));
    setDraftStale(true);
  }
  function buildDraft() {
    setDraft(["# Demonstration literature review", "Synthetic corpus; not a publishable review.", "Research question: " + (question.trim() || "Not specified"), ...included.map((p, i) => `[${i+1}] ${p.title}\nMethod: ${p.comparison.methodology}\nDataset: ${p.comparison.datasets}\nReported fixture result: ${p.comparison.keyResults}\nLimitations: ${p.comparison.limitations}\nSource: ${source(p)}`), "Candidate gaps require validation against genuine papers."].join("\n\n"));
    setDraftStale(false);
  }
  function exportMatrix() {
    const rows = [["Demo only", "Title", "Methodology", "Dataset", "Results", "Limitations", "Reproducibility"], ...included.map(p => ["Synthetic", p.title, p.comparison.methodology, p.comparison.datasets, p.comparison.keyResults, p.comparison.limitations, p.comparison.reproducibility])];
    download("demo-evidence.csv", rows.map(row => row.map(csvCell).join(",")).join("\r\n"), "text/csv;charset=utf-8");
  }
  return <div className="space-y-5">
    <PageHeader eyebrow="ResearchIQ · Evidence synthesis" title="Literature Review" description="Discover, screen, extract and synthesize papers in one reproducible review workflow." />
    <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-950"><strong>Demonstration mode.</strong> This workspace uses synthetic library records. No live scholarly search, PDF extraction, AI inference or measured benchmark results. {papers.length-demo.length} unparsed/non-demo papers excluded.</div>
    <label className="block text-sm font-medium">Research question<input className="mt-2 block w-full rounded-lg border border-gray-300 bg-white p-3" value={question} onChange={e=>{setQuestion(e.target.value);setDraftStale(true)}} placeholder="What question should this review investigate?" /></label>
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">{[["Identified",demo.length],["Pending",demo.length-included.length-excluded.length],["Included",included.length],["Excluded",excluded.length]].map(([label,count])=><div className={panel} key={label}><p className="text-xs text-gray-500">{label}</p><p className="mt-2 text-2xl font-semibold tabular-nums">{count}</p></div>)}</div>
    <nav aria-label="Review stages" className="flex flex-wrap gap-2">{tabs.map(t=><button key={t} type="button" className={button+(tab===t?" !border-[#9e1b32] !bg-[#fdf2f4] text-[#9e1b32]":"")} aria-pressed={tab===t} onClick={()=>setTab(t)}>{t}</button>)}</nav>
    {tab==="Screening" && <section className={panel}>
      <h2 className="text-lg font-semibold">Discover and screen demo papers</h2>
      <label className="mt-3 block text-sm">Search title, topic or abstract<input className="mt-1 block w-full rounded-lg border border-gray-300 p-2" value={query} onChange={e=>setQuery(e.target.value)} /></label>
      <div className="my-3 flex flex-wrap gap-2"><button className={button} onClick={()=>{setDecisions(old=>({...old,...Object.fromEntries(filtered.map(p=>[p.id,"Included" as Decision]))}));setDraftStale(true)}} disabled={!filtered.length}>Include matching papers</button><button className={button} onClick={()=>{setDecisions({});setReasons({});setDraft("");setDraftStale(false)}}>Reset screening</button></div>
      <p className="text-sm text-gray-500">{filtered.length} matching records</p>
      {filtered.map(p=><article key={p.id} className="border-t border-gray-200 py-4"><div className="flex flex-wrap items-start justify-between gap-3"><Link className="font-semibold text-[#9e1b32] hover:underline" href={source(p)}>{p.title}</Link><label className="text-sm">Decision <select className="rounded border border-gray-300 p-1" value={decisions[p.id]??"Pending"} onChange={e=>choose(p.id,e.target.value as Decision)}>{["Pending","Included","Excluded"].map(d=><option key={d}>{d}</option>)}</select></label></div><p className="mt-1 text-xs text-gray-500">{p.year} · {p.domain} · Synthetic record</p><p className="mt-2 text-sm leading-relaxed">{p.abstract}</p>{decisions[p.id]==="Excluded"&&<label className="mt-2 block text-sm">Exclusion reason<input className="mt-1 block w-full rounded border border-gray-300 p-2" value={reasons[p.id]??""} onChange={e=>setReasons(old=>({...old,[p.id]:e.target.value}))} placeholder="Record why this paper was excluded" /></label>}</article>)}
      {!filtered.length&&<p className="py-5 text-sm text-gray-500">No matching papers. Try another term.</p>}
      <button className={button} onClick={()=>download("demo-screening.csv",[["Demo only","Paper","Decision","Reason"],...demo.map(p=>["Synthetic",p.title,decisions[p.id]??"Pending",reasons[p.id]??""])].map(r=>r.map(csvCell).join(",")).join("\r\n"),"text/csv;charset=utf-8")}>Export screening log</button>
    </section>}
    {tab==="Evidence matrix"&&<section className={panel}><div className="flex flex-wrap justify-between gap-3"><h2 className="text-lg font-semibold">Structured evidence extraction</h2><button className={button} disabled={!included.length} onClick={exportMatrix}>Export CSV</button></div>{!included.length?<p className="mt-3 text-sm text-gray-500">Include papers in Screening first.</p>:<div className="mt-4 overflow-x-auto"><table className="w-full min-w-[850px] text-left text-sm"><thead><tr>{["Paper","Method","Dataset","Results","Limitations","Reproducibility"].map(h=><th key={h} className="border-b border-gray-200 bg-gray-50 p-3">{h}</th>)}</tr></thead><tbody>{included.map(p=><tr key={p.id} className="border-b border-gray-100 align-top"><td className="p-3"><Link className="font-medium text-[#9e1b32] hover:underline" href={source(p)}>{p.shortTitle}</Link></td>{[p.comparison.methodology,p.comparison.datasets,p.comparison.keyResults,p.comparison.limitations,p.comparison.reproducibility].map((v,i)=><td className="p-3" key={i}>{v}</td>)}</tr>)}</tbody></table></div>}</section>}
    {tab==="Research gaps"&&<section className={panel}><h2 className="text-lg font-semibold">Candidate gaps and evidence</h2><p className="mt-1 text-sm text-gray-500">These are questions derived from stated fixture limitations, not verified novel discoveries.</p>{!included.length&&<p className="mt-4 text-sm">Include papers first.</p>}{included.map(p=><article className="mt-4 rounded-lg border border-gray-200 p-4" key={p.id}><Link href={source(p)} className="font-semibold text-[#9e1b32]">{p.shortTitle}</Link><p className="mt-2 text-sm"><strong>Reported limitation:</strong> {p.comparison.limitations}</p><p className="mt-2 text-sm"><strong>Follow-up question:</strong> How could a future study address this limitation under independent evaluation?</p>{p.sections.filter(s=>s.content.toLowerCase().includes("limit")).slice(0,2).map(s=><details className="mt-2 text-sm" key={s.id}><summary className="cursor-pointer">Inspect fixture section: {s.heading} ({s.pageRange})</summary><p className="mt-2">{s.content}</p></details>)}</article>)}</section>}
    {tab==="Review draft"&&<section className={panel}><div className="flex flex-wrap justify-between gap-2"><h2 className="text-lg font-semibold">Source-linked review draft</h2><button className={button} disabled={!included.length} onClick={buildDraft}>Generate from included papers</button></div><p className="mt-2 text-sm text-gray-500">Template-based synthesis, not an LLM output. Regenerating replaces edits.</p>{draftStale&&draft&&<p className="mt-2 text-sm text-amber-800">Screening or question changed; regenerate to update evidence.</p>}<label className="mt-4 block text-sm">Editable draft<textarea className="mt-2 min-h-80 w-full rounded-lg border border-gray-300 p-3 font-mono text-sm" value={draft} onChange={e=>setDraft(e.target.value)} placeholder="Include papers and generate a draft." /></label><div className="mt-3 flex flex-wrap gap-2"><button className={button} disabled={!draft.trim()||draftStale} onClick={()=>download("demo-review.md",draft,"text/markdown;charset=utf-8")}>Download Markdown</button><button className={button} disabled={!included.length} onClick={()=>download("demo-references.bib","% Synthetic demonstration references; verify before citing.\n"+included.map(p=>p.bibtex).join("\n\n"),"text/plain;charset=utf-8")}>Export demo BibTeX</button></div></section>}
    {tab==="Evaluation"&&<section className={panel}><h2 className="text-lg font-semibold">Evaluation and ablation plan</h2><p className="mt-2 text-sm text-gray-500">No model training or measured results are available. These are planned experiment configurations from the project abstract.</p><div className="mt-4 overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr>{["Configuration","Dataset","ROUGE / BERTScore","Factual consistency","Latency"].map(h=><th key={h} className="border-b p-3">{h}</th>)}</tr></thead><tbody>{["TextRank baseline","BART abstractive","T5 abstractive","Hybrid TextRank + transformer","Hybrid + retrieval (SBERT / FAISS)"].map(model=><tr key={model} className="border-b border-gray-100"><td className="p-3 font-medium">{model}</td><td className="p-3">arXiv / PubMed (planned)</td>{[0,1,2].map(i=><td className="p-3 text-gray-500" key={i}>Not measured</td>)}</tr>)}</tbody></table></div><p className="mt-4 text-sm">Next: freeze dataset splits, run each configuration on identical examples, report per-dataset metrics and runtime, and retain source evidence for factuality audits.</p></section>}
  </div>;
}
