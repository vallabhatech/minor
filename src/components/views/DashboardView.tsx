"use client";

import React, { useMemo, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  AlertCircle,
  BookOpen,
  Calendar,
  Columns2,
  FileText,
  FileUp,
  Layers,
  Quote,
  Send,
  Sparkles,
  UploadCloud,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import { FormattedText } from "@/components/ui/FormattedText";
import { InputField, SelectField } from "@/components/ui/FormControls";
import { StatCard } from "@/components/ui/StatCard";
import { buildGroundedMockReply, useResearch } from "@/context/research-context";
import { createLocalUnparsedPaper } from "@/lib/local-paper";
import { cn, getProcessingStatusStyles } from "@/lib/utils";
import type { AssistantCitation } from "@/types/research";

const QUICK_QUESTIONS = [
  "How does layout metadata improve scientific table retrieval?",
  "Compare limitations across the indexed demo papers",
  "Summarize the SE(3) protein pocket methodology",
];

const subscribeNoop = () => () => {};
let cachedClientDate: string | null = null;
function getClientTodayLabel(): string {
  if (!cachedClientDate) {
    cachedClientDate = new Date().toLocaleDateString("en-US", {
      weekday: "long",
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }
  return cachedClientDate;
}
function getServerTodayLabel(): string {
  return "Workspace Session";
}

export function DashboardView() {
  const { papers, addPaper, compareIds, toggleCompareId, settings } =
    useResearch();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const todayLabel = useSyncExternalStore(
    subscribeNoop,
    getClientTodayLabel,
    getServerTodayLabel,
  );
  const [dragActive, setDragActive] = useState(false);
  const [localNotice, setLocalNotice] = useState<string>("");

  const [scopePaperId, setScopePaperId] = useState<string>("all");
  const [question, setQuestion] = useState<string>(
    "How do layout-aware routing and footnote verification improve scientific PDF QA?",
  );
  const [answerState, setAnswerState] = useState<{
    prompt: string;
    content: string;
    citations: AssistantCitation[];
    isDemoNotice?: boolean;
  }>(() => {
    const initial = buildGroundedMockReply(
      "How do layout-aware routing and footnote verification improve scientific PDF QA?",
      papers.slice(0, 3),
      true,
    );
    return {
      prompt:
        "How do layout-aware routing and footnote verification improve scientific PDF QA?",
      content: initial.content,
      citations: initial.citations,
      isDemoNotice: true,
    };
  });

  const demoPapers = useMemo(() => papers.filter((p) => p.isDemoData), [papers]);
  const localQueuedCount = papers.length - demoPapers.length;

  const totalIndexedCount = useMemo(
    () => demoPapers.filter((p) => p.processingStatus === "Indexed").length,
    [demoPapers],
  );
  const totalChunks = useMemo(
    () => demoPapers.reduce((acc, p) => acc + (p.chunkCount ?? 0), 0),
    [demoPapers],
  );
  const totalCitations = useMemo(
    () => demoPapers.reduce((acc, p) => acc + p.citationCount, 0),
    [demoPapers],
  );

  const twoRecentProcessed = useMemo(
    () =>
      demoPapers
        .filter((p) => p.processingStatus === "Indexed")
        .slice(0, 2),
    [demoPapers],
  );

  const handleLocalFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const addedNames: string[] = [];
    Array.from(files).forEach((file) => {
      const localPaper = createLocalUnparsedPaper(file);
      addPaper(localPaper);
      addedNames.push(`${file.name} (${localPaper.fileSizeLabel})`);
    });
    setLocalNotice(
      `Queued ${addedNames.join(", ")} using real local file metadata only. No backend PDF parser is connected yet, so page count, chunk count, and AI claims are left unpopulated rather than fabricated.`,
    );
  };

  const handleAskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = question.trim();
    if (!trimmed) return;

    const scoped =
      scopePaperId === "all"
        ? papers.filter((p) => p.isDemoData)
        : papers.filter((p) => p.id === scopePaperId);

    const reply = buildGroundedMockReply(
      trimmed,
      scoped,
      settings.strictCitationGrounding,
    );
    setAnswerState({
      prompt: trimmed,
      content: reply.content,
      citations: reply.citations,
      isDemoNotice: true,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header: Page title, current date, and Upload PDF button */}
      <div className="flex flex-col gap-3 border-b border-gray-200 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-semibold tracking-tight text-gray-900 sm:text-2xl">
              Dashboard
            </h1>
            <Badge tone="neutral">Demo Workspace Data</Badge>
          </div>
          <div className="mt-1 flex items-center gap-2 text-xs text-gray-500">
            <Calendar className="h-3.5 w-3.5 text-gray-400" aria-hidden="true" />
            <span>{todayLabel}</span>
            <span aria-hidden="true">·</span>
            <span>{settings.researcherName}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/library"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3.5 text-sm font-medium text-gray-800 shadow-2xs transition-colors hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9e1b32]"
          >
            <BookOpen className="h-4 w-4 text-gray-500" aria-hidden="true" />
            <span>Paper Library</span>
          </Link>
          <Link
            href="/upload"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#9e1b32] px-3.5 text-sm font-medium text-white shadow-2xs transition-colors hover:bg-[#811428] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9e1b32] focus-visible:ring-offset-2"
          >
            <FileUp className="h-4 w-4" aria-hidden="true" />
            <span>Upload PDF</span>
          </Link>
        </div>
      </div>

      {/* Three Summary Cards: Indexed Papers, Extracted Text Chunks, Citations */}
      <section
        aria-label="Corpus summary metrics"
        className="grid grid-cols-1 gap-4 md:grid-cols-3"
      >
        <StatCard
          label="Indexed Papers"
          value={totalIndexedCount}
          detail={
            localQueuedCount > 0
              ? `Demo corpus (${demoPapers.length} sample) · ${localQueuedCount} local file queued`
              : `Demo corpus · ${demoPapers.length} sample manuscripts`
          }
          icon={<BookOpen className="h-4 w-4" />}
          accent
        />
        <StatCard
          label="Extracted Text Chunks"
          value={totalChunks}
          detail="Demo layout-parsed sections & table blocks"
          icon={<Layers className="h-4 w-4" />}
        />
        <StatCard
          label="Citations"
          value={totalCitations}
          detail="Demo bibliographic references across corpus"
          icon={<Quote className="h-4 w-4" />}
        />
      </section>

      {/* Large PDF Drop Zone + AI Research Assistant Panel */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Large PDF Drop Zone */}
        <Card className="xl:col-span-5 flex flex-col justify-between">
          <CardHeader>
            <div>
              <CardTitle>Quick PDF Ingestion</CardTitle>
              <CardDescription>
                Queue a local PDF file or jump to full ingestion options
              </CardDescription>
            </div>
            <Badge tone="neutral">Client Preview</Badge>
          </CardHeader>
          <CardContent className="flex flex-1 flex-col justify-between space-y-4">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragActive(false);
                handleLocalFiles(e.dataTransfer.files);
              }}
              className={cn(
                "flex flex-1 flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors",
                dragActive
                  ? "border-[#9e1b32] bg-[#fdf2f4]/60"
                  : "border-gray-200 bg-gray-50/70 hover:border-gray-300",
              )}
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-full border border-gray-200 bg-white text-[#9e1b32] shadow-2xs">
                <UploadCloud className="h-5 w-5" aria-hidden="true" />
              </div>
              <p className="mt-3 text-sm font-semibold text-gray-900">
                Drop research PDFs here to queue
              </p>
              <p className="mt-1 max-w-xs text-xs leading-relaxed text-gray-500">
                Reads real filename and size locally without fabricating parsed text or citations.
              </p>

              <input
                ref={fileInputRef}
                id="dashboard-pdf-input"
                type="file"
                accept=".pdf,application/pdf"
                multiple
                onChange={(e) => {
                  handleLocalFiles(e.target.files);
                  e.target.value = "";
                }}
                className="sr-only"
              />

              <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
                <Button
                  variant="primary"
                  size="md"
                  onClick={() => fileInputRef.current?.click()}
                  leftIcon={<FileUp className="h-4 w-4" />}
                >
                  Browse PDF
                </Button>
                <Link
                  href="/upload"
                  className="inline-flex h-9 items-center rounded-lg border border-gray-200 bg-white px-3 text-xs font-medium text-gray-700 hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9e1b32]"
                >
                  Import by DOI / arXiv
                </Link>
              </div>
            </div>

            {localNotice ? (
              <div
                role="status"
                aria-live="polite"
                className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50/80 p-3 text-xs leading-relaxed text-amber-950"
              >
                <AlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0 text-amber-700"
                  aria-hidden="true"
                />
                <span>{localNotice}</span>
              </div>
            ) : null}
          </CardContent>
        </Card>

        {/* AI Research Assistant Panel */}
        <Card className="xl:col-span-7 flex flex-col justify-between">
          <CardHeader>
            <div>
              <CardTitle>AI Research Assistant</CardTitle>
              <CardDescription>
                Ask questions across demo manuscripts with visible paper and page citations
              </CardDescription>
            </div>
            <Badge tone="crimson">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              Demo Mock Q&amp;A
            </Badge>
          </CardHeader>

          <CardContent className="space-y-4">
            <form onSubmit={handleAskSubmit} className="space-y-3">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                <div className="sm:col-span-7">
                  <InputField
                    label="Research Question"
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    placeholder="Ask about methods, benchmarks, or limitations..."
                  />
                </div>
                <div className="sm:col-span-5">
                  <SelectField
                    label="Paper Scope"
                    value={scopePaperId}
                    onChange={(e) => setScopePaperId(e.target.value)}
                    options={[
                      { value: "all", label: "All Demo Papers" },
                      ...papers.map((p) => ({
                        value: p.id,
                        label: p.isDemoData
                          ? `[Demo] ${p.shortTitle}`
                          : `[Local Unparsed] ${p.shortTitle}`,
                      })),
                    ]}
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_QUESTIONS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => setQuestion(q)}
                      className="rounded-md border border-gray-200 bg-gray-50 px-2 py-1 text-[11px] font-medium text-gray-600 hover:border-[#9e1b32]/40 hover:text-[#9e1b32] cursor-pointer"
                    >
                      {q}
                    </button>
                  ))}
                </div>
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  rightIcon={<Send className="h-3.5 w-3.5" />}
                >
                  Ask
                </Button>
              </div>
            </form>

            {/* Grounded Mock Answer Output */}
            <div className="rounded-xl border border-gray-200 bg-gray-50/70 p-4">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2 border-b border-gray-200/80 pb-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                  Demo Synthesis Response
                </span>
                <Link
                  href="/assistant"
                  className="text-[11px] font-medium text-[#9e1b32] hover:underline"
                >
                  Open full AI Assistant →
                </Link>
              </div>

              <div className="text-xs text-gray-800">
                <FormattedText text={answerState.content} />
              </div>

              {answerState.citations.length > 0 ? (
                <div className="mt-3 border-t border-gray-200/80 pt-3">
                  <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-gray-500">
                    Visible Paper &amp; Page Citations (Demo Data)
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {answerState.citations.map((cite, idx) => (
                      <Link
                        key={`${cite.paperId}-${idx}`}
                        href={`/workspace?paper=${cite.paperId}`}
                        className="inline-flex items-center gap-1.5 rounded-md border border-[#f3c6ce] bg-white px-2.5 py-1 text-[11px] font-medium text-[#9e1b32] hover:bg-[#fdf2f4]"
                      >
                        <FileText className="h-3 w-3 shrink-0" aria-hidden="true" />
                        <span>
                          {cite.paperShortTitle} · {cite.pageLabel}
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Two Recently Processed Paper Cards */}
      <section aria-label="Recently processed demo papers">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-gray-900">
              Recently Processed Papers
            </h2>
            <p className="text-xs text-gray-500">
              Latest indexed sample manuscripts ready for reading and comparison
            </p>
          </div>
          <Link
            href="/compare"
            className="text-xs font-medium text-[#9e1b32] hover:underline"
          >
            Compare Matrix →
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {twoRecentProcessed.map((paper) => {
            const inCompare = compareIds.includes(paper.id);
            return (
              <Card key={paper.id} className="flex flex-col justify-between p-5">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge tone="emerald">{paper.processingStatus}</Badge>
                      <Badge tone="neutral">Demo Data</Badge>
                      <span className="font-mono text-[11px] text-gray-500">
                        {paper.parsingModel}
                      </span>
                    </div>
                    <span className="text-xs text-gray-400">{paper.addedAt}</span>
                  </div>

                  <h3 className="mt-2.5 text-sm font-semibold leading-snug text-gray-900">
                    <Link
                      href={`/workspace?paper=${paper.id}`}
                      className="hover:text-[#9e1b32]"
                    >
                      {paper.title}
                    </Link>
                  </h3>
                  <p className="mt-1 text-xs text-gray-500">
                    {paper.authors.join(", ")} · {paper.venue}
                  </p>
                  <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-gray-600">
                    {paper.summary.thesis}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 pt-3">
                  <div className="flex items-center gap-3 text-xs text-gray-500 tabular-nums">
                    <span>{paper.pages ?? "—"} pages</span>
                    <span aria-hidden="true">·</span>
                    <span>{paper.chunkCount ?? "—"} chunks</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      variant={inCompare ? "subtle" : "secondary"}
                      size="sm"
                      leftIcon={<Columns2 className="h-3.5 w-3.5" />}
                      onClick={() => toggleCompareId(paper.id)}
                      aria-pressed={inCompare}
                    >
                      {inCompare ? "In Matrix" : "Compare"}
                    </Button>
                    <Link
                      href={`/workspace?paper=${paper.id}`}
                      className="inline-flex h-8 items-center gap-1.5 rounded-md bg-gray-900 px-3 text-xs font-medium text-white hover:bg-[#9e1b32]"
                    >
                      <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Open Workspace</span>
                    </Link>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Recent Papers Table */}
      <Card className="overflow-hidden">
        <CardHeader>
          <div>
            <CardTitle>Recent Papers</CardTitle>
            <CardDescription>
              Processing status, model metadata, and extracted counts (sample demo entries plus any local queued PDFs)
            </CardDescription>
          </div>
          <Link
            href="/library"
            className="text-xs font-medium text-[#9e1b32] hover:underline"
          >
            View all in Library →
          </Link>
        </CardHeader>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50/80 text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                <th scope="col" className="px-4 py-3 min-w-[250px]">
                  Title / Author
                </th>
                <th scope="col" className="px-4 py-3 whitespace-nowrap">
                  Model
                </th>
                <th scope="col" className="px-4 py-3 whitespace-nowrap">
                  Processing Status
                </th>
                <th scope="col" className="px-4 py-3 text-right whitespace-nowrap">
                  Page Count
                </th>
                <th scope="col" className="px-4 py-3 text-right whitespace-nowrap">
                  Chunk Count
                </th>
                <th scope="col" className="px-4 py-3 text-right whitespace-nowrap">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {papers.slice(0, 6).map((paper) => (
                <tr
                  key={paper.id}
                  className="transition-colors hover:bg-gray-50/70"
                >
                  <td className="px-4 py-3.5 align-top">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Link
                        href={`/workspace?paper=${paper.id}`}
                        className="text-xs font-semibold text-gray-900 hover:text-[#9e1b32]"
                      >
                        {paper.title}
                      </Link>
                      <span className="rounded bg-gray-100 px-1.5 py-0.5 text-[10px] font-medium text-gray-600">
                        {paper.isDemoData ? "Demo" : "Local Upload"}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-gray-500">
                      {paper.authors.join(", ")} · {paper.venue}
                    </p>
                  </td>
                  <td className="px-4 py-3.5 align-top font-mono text-xs text-gray-700 whitespace-nowrap">
                    {paper.parsingModel}
                  </td>
                  <td className="px-4 py-3.5 align-top whitespace-nowrap">
                    <span
                      className={cn(
                        "inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium",
                        getProcessingStatusStyles(paper.processingStatus),
                      )}
                    >
                      {paper.processingStatus}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 align-top text-right text-xs font-medium text-gray-700 tabular-nums">
                    {paper.pages ?? "—"}
                  </td>
                  <td className="px-4 py-3.5 align-top text-right text-xs font-medium text-gray-700 tabular-nums">
                    {paper.chunkCount ?? "—"}
                  </td>
                  <td className="px-4 py-3.5 align-top text-right whitespace-nowrap">
                    <Link
                      href={`/workspace?paper=${paper.id}`}
                      className="inline-flex h-7 items-center gap-1 rounded-md border border-gray-200 bg-white px-2.5 text-xs font-medium text-gray-800 hover:border-[#9e1b32]/40 hover:text-[#9e1b32]"
                    >
                      <span>Open</span>
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
