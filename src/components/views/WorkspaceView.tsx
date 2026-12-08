"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  BookOpen,
  Check,
  Columns2,
  Copy,
  Highlighter,
  Send,
  Star,
  Trash2,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import {
  InputField,
  SelectField,
  TextareaField,
} from "@/components/ui/FormControls";
import { PageHeader } from "@/components/ui/PageHeader";
import { Tabs } from "@/components/ui/Tabs";
import { useResearch } from "@/context/research-context";
import { cn, formatCitation, getStatusStyles } from "@/lib/utils";
import type { CitationStyle, Paper, ReadingStatus } from "@/types/research";

function answerPaperQuestion(paper: Paper, question: string): string {
  if (!paper.isDemoData) {
    return `Cannot answer from "${paper.title}" yet: this local PDF (${paper.fileSizeLabel ?? "uploaded file"}) has not been parsed by a server extraction backend. No mock claims are fabricated for user uploads.`;
  }
  const q = question.toLowerCase();
  if (q.includes("limit") || q.includes("weak") || q.includes("gap")) {
    return `Stated limitations in ${paper.shortTitle}: ${paper.summary.limitations.join(" ")}`;
  }
  if (q.includes("method") || q.includes("how") || q.includes("architect")) {
    return `Methodology (${paper.sections[1]?.heading ?? "§2"}): ${paper.summary.methodology} ${paper.sections[1]?.content ?? ""}`;
  }
  if (q.includes("result") || q.includes("metric") || q.includes("find") || q.includes("dataset")) {
    return `Key empirical findings on ${paper.comparison.datasets}: ${paper.summary.findings.join(" ")}`;
  }
  return `Core thesis of ${paper.shortTitle}: ${paper.summary.thesis} (${paper.sections[0]?.heading ?? "Abstract"}).`;
}

export function WorkspaceView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const {
    papers,
    annotations,
    settings,
    compareIds,
    toggleStar,
    toggleCompareId,
    updatePaperStatus,
    addAnnotation,
    deleteAnnotation,
  } = useResearch();

  const requestedId = searchParams.get("paper");
  const activePaper = useMemo(
    () => papers.find((p) => p.id === requestedId) ?? papers[0],
    [papers, requestedId],
  );

  const [activeSectionId, setActiveSectionId] = useState<string>("abstract");
  const [rightTab, setRightTab] = useState<string>("summary");
  const [noteQuote, setNoteQuote] = useState("");
  const [noteText, setNoteText] = useState("");
  const [noteSectionId, setNoteSectionId] = useState<string>("sec-1");
  const [noteColor, setNoteColor] = useState<"crimson" | "amber" | "slate">("crimson");
  const [citeStyle, setCiteStyle] = useState<CitationStyle>(
    settings.defaultCitationStyle,
  );
  const [copiedCite, setCopiedCite] = useState(false);

  const [paperQuestion, setPaperQuestion] = useState("");
  const [qaHistory, setQaHistory] = useState<
    Array<{ id: string; q: string; a: string; paperId: string }>
  >([]);

  if (!activePaper) {
    return (
      <Card className="p-8 text-center">
        <p className="text-sm text-gray-600">No papers available in library.</p>
      </Card>
    );
  }

  const paperAnnotations = annotations.filter((a) => a.paperId === activePaper.id);
  const paperQa = qaHistory.filter((item) => item.paperId === activePaper.id);
  const isCompared = compareIds.includes(activePaper.id);
  const formattedCite = formatCitation(activePaper, citeStyle);

  const handleSelectPaper = (paperId: string) => {
    setActiveSectionId("abstract");
    router.push(`/workspace?paper=${paperId}`);
  };

  const handleStartHighlight = (sectionId: string, sectionContent: string) => {
    const firstSentence =
      sectionContent.split(/(?<=[.!?])\s+/)[0] ?? sectionContent.slice(0, 160);
    setNoteSectionId(sectionId);
    setNoteQuote(firstSentence);
    setRightTab("notes");
  };

  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    const sec = activePaper.sections.find((s) => s.id === noteSectionId);
    addAnnotation({
      paperId: activePaper.id,
      sectionId: noteSectionId,
      sectionLabel: sec ? sec.heading.split(" ").slice(0, 2).join(" ") : "Abstract",
      quote: noteQuote.trim() || activePaper.summary.thesis,
      note: noteText.trim(),
      color: noteColor,
    });
    setNoteQuote("");
    setNoteText("");
  };

  const handleAskPaper = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = paperQuestion.trim();
    if (!trimmed) return;
    const answer = answerPaperQuestion(activePaper, trimmed);
    setQaHistory((prev) => [
      ...prev,
      {
        id: `qa-${Date.now()}`,
        q: trimmed,
        a: answer,
        paperId: activePaper.id,
      },
    ]);
    setPaperQuestion("");
  };

  const handleCopyCite = async () => {
    try {
      await navigator.clipboard.writeText(formattedCite);
    } catch {
      // Clipboard fallback
    }
    setCopiedCite(true);
    window.setTimeout(() => setCopiedCite(false), 1800);
  };

  return (
    <div>
      <PageHeader
        eyebrow="Reading & Annotation Workbench"
        title="Paper Workspace"
        description="Read structured sections, anchor margin notes to claims, and query evidence scoped to a single manuscript."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <div className="w-56">
              <SelectField
                label="Switch active paper"
                hideLabel
                value={activePaper.id}
                onChange={(e) => handleSelectPaper(e.target.value)}
                className="truncate"
                options={papers.map((p) => ({
                  value: p.id,
                  label: p.shortTitle,
                }))}
              />
            </div>

            <Button
              variant={isCompared ? "subtle" : "secondary"}
              size="md"
              leftIcon={<Columns2 className="h-4 w-4" />}
              onClick={() => toggleCompareId(activePaper.id)}
              aria-pressed={isCompared}
            >
              {isCompared ? "In Comparison" : "Add to Compare"}
            </Button>

            <Button
              variant="secondary"
              size="md"
              aria-label={activePaper.starred ? "Unstar paper" : "Star paper"}
              aria-pressed={activePaper.starred}
              onClick={() => toggleStar(activePaper.id)}
            >
              <Star
                className={cn(
                  "h-4 w-4",
                  activePaper.starred ? "fill-[#9e1b32] text-[#9e1b32]" : "text-gray-500",
                )}
              />
            </Button>
          </div>
        }
      />

      {/* Reading Status & Progress Strip */}
      <Card className="mb-5">
        <CardContent className="flex flex-wrap items-center justify-between gap-4 px-5 py-3.5">
          <div className="flex flex-wrap items-center gap-3">
            <Badge tone="neutral">{activePaper.domain}</Badge>
            <span className="text-xs font-medium text-gray-700">
              {activePaper.venue} · {activePaper.year}
            </span>
            <span className="font-mono text-xs text-gray-500">
              DOI: {activePaper.doi}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label
              htmlFor="workspace-reading-status"
              className="text-xs font-medium text-gray-600"
            >
              Status
            </label>
            <select
              id="workspace-reading-status"
              value={activePaper.status}
              onChange={(e) =>
                updatePaperStatus(
                  activePaper.id,
                  e.target.value as ReadingStatus,
                )
              }
              className={cn(
                "rounded-md border px-2.5 py-1 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#9e1b32]",
                getStatusStyles(activePaper.status),
              )}
            >
              <option value="To Read">To Read</option>
              <option value="Reading">Reading</option>
              <option value="Reviewed">Reviewed</option>
            </select>

            <div className="flex items-center gap-1.5 border-l border-gray-200 pl-3">
              <span className="text-xs text-gray-500">Progress:</span>
              {[25, 50, 75, 100].map((pct) => (
                <button
                  key={pct}
                  type="button"
                  onClick={() =>
                    updatePaperStatus(
                      activePaper.id,
                      pct === 100 ? "Reviewed" : "Reading",
                      pct,
                    )
                  }
                  className={cn(
                    "rounded px-2 py-0.5 text-[11px] font-medium tabular-nums cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9e1b32]",
                    activePaper.progress >= pct
                      ? "bg-[#fdf2f4] text-[#9e1b32] border border-[#f3c6ce]"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200",
                  )}
                >
                  {pct}%
                </button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 3-Pane Workspace Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Outline & Metadata */}
        <aside aria-label="Document outline and metadata" className="space-y-4 lg:col-span-3">
          <Card>
            <CardHeader className="py-3.5">
              <CardTitle>Document Outline</CardTitle>
            </CardHeader>
            <CardContent className="p-2">
              <nav aria-label="Paper sections">
                <ul className="space-y-0.5">
                  <li>
                    <a
                      href="#section-abstract"
                      onClick={() => setActiveSectionId("abstract")}
                      className={cn(
                        "block rounded-lg px-3 py-2 text-xs font-medium transition-colors",
                        activeSectionId === "abstract"
                          ? "bg-[#fdf2f4] text-[#9e1b32]"
                          : "text-gray-600 hover:bg-gray-50 hover:text-gray-900",
                      )}
                    >
                      Abstract
                    </a>
                  </li>
                  {activePaper.sections.map((section) => {
                    const count = paperAnnotations.filter(
                      (a) => a.sectionId === section.id,
                    ).length;
                    return (
                      <li key={section.id}>
                        <a
                          href={`#section-${section.id}`}
                          onClick={() => setActiveSectionId(section.id)}
                          className={cn(
                            "flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors",
                            activeSectionId === section.id
                              ? "bg-[#fdf2f4] text-[#9e1b32]"
                              : "text-gray-600 hover:bg-gray-50 hover:text-gray-900",
                          )}
                        >
                          <span className="truncate">{section.heading}</span>
                          {count > 0 ? (
                            <span className="shrink-0 rounded bg-[#9e1b32]/10 px-1.5 py-0.5 text-[10px] text-[#9e1b32] tabular-nums">
                              {count}
                            </span>
                          ) : null}
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </nav>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="py-3.5">
              <CardTitle>Bibliographic Metadata</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                  Authors
                </p>
                <p className="mt-1 text-gray-800">{activePaper.authors.join(", ")}</p>
              </div>
              <div className="grid grid-cols-2 gap-2">
                  <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                    Pages / Chunks
                  </p>
                  <p className="mt-0.5 font-medium text-gray-800 tabular-nums">
                    {activePaper.pages ?? "—"} pp. / {activePaper.chunkCount ?? "—"} chunks
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                    Citations
                  </p>
                  <p className="mt-0.5 font-medium text-gray-800 tabular-nums">
                    {activePaper.citationCount}
                  </p>
                </div>
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                  Keywords
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {activePaper.tags.map((tag) => (
                    <Badge key={tag} tone="neutral">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </aside>

        {/* Center Spacious Academic Reader */}
        <article
          aria-label="Manuscript reader"
          className="lg:col-span-5 space-y-4"
        >
          <Card className="p-6 sm:p-7">
            <div className="border-b border-gray-100 pb-5">
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <BookOpen className="h-3.5 w-3.5 text-[#9e1b32]" aria-hidden="true" />
                <span>{activePaper.venue}</span>
                <span>·</span>
                <span>{activePaper.year}</span>
              </div>
              <h2 className="mt-2 font-serif text-xl font-semibold leading-snug text-gray-900 sm:text-2xl">
                {activePaper.title}
              </h2>
              <p className="mt-2 text-xs font-medium text-gray-600">
                {activePaper.authors.join(" · ")}
              </p>
            </div>

            <section id="section-abstract" className="mt-5 scroll-mt-20">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                Abstract
              </h3>
              <p className="mt-2 font-serif text-[15px] leading-relaxed text-gray-800">
                {activePaper.abstract}
              </p>
            </section>

            <div className="mt-6 space-y-6 border-t border-gray-100 pt-6">
              {activePaper.sections.length === 0 ? (
                <div className="rounded-lg border border-amber-200 bg-amber-50/70 p-4 text-xs leading-relaxed text-amber-950">
                  This local PDF ({activePaper.fileSizeLabel ?? "uploaded file"}) has not been parsed by a server extraction pipeline yet. No fake sections or page text are fabricated.
                </div>
              ) : null}
              {activePaper.sections.map((section) => {
                const sectionNotes = paperAnnotations.filter(
                  (a) => a.sectionId === section.id,
                );
                return (
                  <section
                    key={section.id}
                    id={`section-${section.id}`}
                    className={cn(
                      "scroll-mt-20 rounded-lg border p-4 transition-colors",
                      sectionNotes.length > 0
                        ? "border-l-[3px] border-gray-200 border-l-[#9e1b32] bg-[#fdf2f4]/15"
                        : "border-gray-100 bg-white",
                    )}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold text-gray-900">
                        {section.heading}
                      </h3>
                      <button
                        type="button"
                        onClick={() =>
                          handleStartHighlight(section.id, section.content)
                        }
                        className="inline-flex items-center gap-1 rounded-md border border-gray-200 bg-white px-2 py-1 text-[11px] font-medium text-gray-700 hover:border-[#9e1b32]/40 hover:text-[#9e1b32] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9e1b32]"
                      >
                        <Highlighter className="h-3 w-3" aria-hidden="true" />
                        <span>Annotate</span>
                      </button>
                    </div>

                    <p className="mt-2.5 font-serif text-[15px] leading-relaxed text-gray-800">
                      {section.content}
                    </p>

                    {section.keyTakeaway ? (
                      <div className="mt-3 rounded-md border border-gray-200/80 bg-gray-50 px-3 py-2 text-xs text-gray-700">
                        <span className="font-semibold text-[#9e1b32]">
                          Key Takeaway:{" "}
                        </span>
                        {section.keyTakeaway}
                      </div>
                    ) : null}
                  </section>
                );
              })}
            </div>
          </Card>
        </article>

        {/* Right Tabbed Assistant & Notes Panel */}
        <aside aria-label="Paper summary, annotations, and Q&A" className="lg:col-span-4">
          <Card className="sticky top-20">
            <CardHeader className="pb-3">
              <Tabs
                ariaLabel="Workspace inspector tabs"
                activeId={rightTab}
                onChange={setRightTab}
                className="w-full justify-between"
                tabs={[
                  { id: "summary", label: "Brief" },
                  { id: "notes", label: "Notes", count: paperAnnotations.length },
                  { id: "ask", label: "Ask" },
                  { id: "cite", label: "Cite" },
                ]}
              />
            </CardHeader>

            <CardContent className="thin-scrollbar max-h-[calc(100vh-14rem)] overflow-y-auto">
              {rightTab === "summary" ? (
                <div className="space-y-4 text-xs">
                  <div>
                    <h3 className="font-semibold uppercase tracking-wider text-[11px] text-[#9e1b32]">
                      Core Thesis
                    </h3>
                    <p className="mt-1.5 leading-relaxed text-gray-800">
                      {activePaper.summary.thesis}
                    </p>
                  </div>

                  <div className="border-t border-gray-100 pt-3">
                    <h3 className="font-semibold uppercase tracking-wider text-[11px] text-gray-500">
                      Methodology
                    </h3>
                    <p className="mt-1.5 leading-relaxed text-gray-700">
                      {activePaper.summary.methodology}
                    </p>
                  </div>

                  <div className="border-t border-gray-100 pt-3">
                    <h3 className="font-semibold uppercase tracking-wider text-[11px] text-gray-500">
                      Empirical Findings
                    </h3>
                    <ul className="mt-1.5 space-y-1.5 text-gray-700">
                      {activePaper.summary.findings.map((finding, idx) => (
                        <li key={idx} className="flex gap-2">
                          <span className="font-semibold text-[#9e1b32]">•</span>
                          <span>{finding}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="border-t border-gray-100 pt-3">
                    <h3 className="font-semibold uppercase tracking-wider text-[11px] text-gray-500">
                      Stated Limitations
                    </h3>
                    <ul className="mt-1.5 space-y-1.5 text-gray-600">
                      {activePaper.summary.limitations.map((lim, idx) => (
                        <li key={idx} className="flex gap-2">
                          <span className="text-gray-400">–</span>
                          <span>{lim}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ) : null}

              {rightTab === "notes" ? (
                <div className="space-y-4">
                  <form onSubmit={handleSaveNote} className="space-y-3 rounded-lg border border-gray-200 bg-gray-50/70 p-3">
                    <p className="text-xs font-semibold text-gray-900">
                      Add Section Annotation
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      <SelectField
                        label="Target section"
                        value={noteSectionId}
                        onChange={(e) => setNoteSectionId(e.target.value)}
                        options={
                          activePaper.sections.length > 0
                            ? activePaper.sections.map((s) => ({
                                value: s.id,
                                label: s.heading.slice(0, 26),
                              }))
                            : [{ value: "abstract", label: "General File Note" }]
                        }
                      />
                      <SelectField
                        label="Highlight color"
                        value={noteColor}
                        onChange={(e) =>
                          setNoteColor(
                            e.target.value as "crimson" | "amber" | "slate",
                          )
                        }
                        options={[
                          { value: "crimson", label: "Crimson Claim" },
                          { value: "amber", label: "Method Question" },
                          { value: "slate", label: "Reference Note" },
                        ]}
                      />
                    </div>
                    <InputField
                      label="Excerpt (optional)"
                      value={noteQuote}
                      onChange={(e) => setNoteQuote(e.target.value)}
                      placeholder="Paste or quote passage..."
                    />
                    <TextareaField
                      label="Annotation Note"
                      rows={2}
                      value={noteText}
                      onChange={(e) => setNoteText(e.target.value)}
                      placeholder="Write synthesis note or methodological critique..."
                    />
                    <div className="flex justify-end">
                      <Button type="submit" variant="primary" size="sm">
                        Save Annotation
                      </Button>
                    </div>
                  </form>

                  {paperAnnotations.length === 0 ? (
                    <p className="py-4 text-center text-xs text-gray-500">
                      No annotations on this manuscript yet. Click &ldquo;Annotate&rdquo; on any section to start.
                    </p>
                  ) : (
                    <ul className="space-y-2.5">
                      {paperAnnotations.map((ann) => (
                        <li
                          key={ann.id}
                          className={cn(
                            "rounded-lg border border-gray-200 bg-white p-3 border-l-[3px]",
                            ann.color === "crimson"
                              ? "border-l-[#9e1b32]"
                              : ann.color === "amber"
                                ? "border-l-amber-500"
                                : "border-l-slate-500",
                          )}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-semibold text-gray-700">
                              {ann.sectionLabel}
                            </span>
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] text-gray-400">
                                {ann.createdAt}
                              </span>
                              <button
                                type="button"
                                onClick={() => deleteAnnotation(ann.id)}
                                aria-label="Delete annotation"
                                className="rounded p-0.5 text-gray-400 hover:text-red-700 cursor-pointer"
                              >
                                <Trash2 className="h-3 w-3" />
                              </button>
                            </div>
                          </div>
                          {ann.quote ? (
                            <blockquote className="mt-1.5 border-l-2 border-gray-200 pl-2 font-serif text-[11px] italic text-gray-600">
                              &ldquo;{ann.quote}&rdquo;
                            </blockquote>
                          ) : null}
                          <p className="mt-1.5 text-xs text-gray-900">{ann.note}</p>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ) : null}

              {rightTab === "ask" ? (
                <div className="space-y-3">
                  <div className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2.5 text-xs text-gray-600">
                    Ask questions scoped strictly to{" "}
                    <span className="font-semibold text-gray-900">
                      {activePaper.shortTitle}
                    </span>
                    .
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {[
                      "What are the key limitations?",
                      "Summarize the methodology",
                      "What datasets were evaluated?",
                    ].map((starter) => (
                      <button
                        key={starter}
                        type="button"
                        onClick={() => setPaperQuestion(starter)}
                        className="rounded-md border border-gray-200 bg-white px-2 py-1 text-[11px] text-gray-700 hover:border-[#9e1b32]/40 hover:text-[#9e1b32] cursor-pointer"
                      >
                        {starter}
                      </button>
                    ))}
                  </div>

                  <div className="space-y-2.5">
                    {paperQa.map((item) => (
                      <div key={item.id} className="space-y-1.5 text-xs">
                        <div className="rounded-lg bg-gray-100 px-3 py-2 font-medium text-gray-900">
                          {item.q}
                        </div>
                        <div className="rounded-lg border border-[#f3c6ce] bg-[#fdf2f4]/40 px-3 py-2.5 leading-relaxed text-gray-800">
                          {item.a}
                        </div>
                      </div>
                    ))}
                  </div>

                  <form onSubmit={handleAskPaper} className="flex gap-2 pt-1">
                    <InputField
                      label="Ask a question about this paper"
                      hideLabel
                      value={paperQuestion}
                      onChange={(e) => setPaperQuestion(e.target.value)}
                      placeholder="Ask about methods, tables, limits..."
                    />
                    <Button
                      type="submit"
                      variant="primary"
                      size="md"
                      aria-label="Send paper question"
                    >
                      <Send className="h-3.5 w-3.5" />
                    </Button>
                  </form>

                  <div className="border-t border-gray-100 pt-2 text-right">
                    <Link
                      href="/assistant"
                      className="text-[11px] font-medium text-[#9e1b32] hover:underline"
                    >
                      Open multi-paper AI Assistant →
                    </Link>
                  </div>
                </div>
              ) : null}

              {rightTab === "cite" ? (
                <div className="space-y-4">
                  <SelectField
                    label="Citation Format"
                    value={citeStyle}
                    onChange={(e) => setCiteStyle(e.target.value as CitationStyle)}
                    options={[
                      { value: "BibTeX", label: "BibTeX" },
                      { value: "APA 7th", label: "APA 7th Edition" },
                      { value: "IEEE", label: "IEEE" },
                      { value: "Chicago", label: "Chicago" },
                    ]}
                  />

                  <div className="relative rounded-lg border border-gray-200 bg-gray-50 p-3">
                    <pre className="overflow-x-auto whitespace-pre-wrap font-mono text-[11px] leading-relaxed text-gray-800">
                      {formattedCite}
                    </pre>
                    <div className="mt-3 flex justify-end">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={handleCopyCite}
                        leftIcon={
                          copiedCite ? (
                            <Check className="h-3.5 w-3.5 text-emerald-700" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )
                        }
                      >
                        {copiedCite ? "Copied Citation" : "Copy Citation"}
                      </Button>
                    </div>
                  </div>

                  <div className="border-t border-gray-100 pt-3">
                    <h3 className="text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                      Key Referenced Works
                    </h3>
                    <ul className="mt-2 space-y-1.5 text-xs text-gray-600">
                      {activePaper.references.map((ref, idx) => (
                        <li key={idx} className="leading-snug">
                          [{idx + 1}] {ref}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ) : null}
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}
