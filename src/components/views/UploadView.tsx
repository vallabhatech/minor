"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  FileText,
  FileUp,
  Link2,
  Loader2,
  Sparkles,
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
import {
  InputField,
  SelectField,
  SwitchField,
} from "@/components/ui/FormControls";
import { PageHeader } from "@/components/ui/PageHeader";
import { useResearch } from "@/context/research-context";
import { createLocalUnparsedPaper, formatFileSize } from "@/lib/local-paper";
import { cn } from "@/lib/utils";
import type { Paper, ResearchDomain, UploadQueueItem } from "@/types/research";

const SAMPLE_PRESETS = [
  {
    label: "Demo Sample: Mechanistic Sparse Probing (arXiv:2503.08192)",
    filename: "mechanistic-sparse-probing-2025.pdf",
    domain: "Machine Learning" as ResearchDomain,
    venue: "NeurIPS 2025 (Demo Preprint)",
    authors: ["K. Rao", "E. Lindqvist"],
  },
  {
    label: "Demo Sample: Alpine Cryosphere Feedbacks (Nature Geoscience)",
    filename: "alpine-cryosphere-albedo-feedbacks.pdf",
    domain: "Climate Systems" as ResearchDomain,
    venue: "Nature Geoscience (Demo)",
    authors: ["H. Solberg", "M. Alvarez"],
  },
  {
    label: "Demo Sample: Robotic Protocol Synthesis (Bioinformatics)",
    filename: "robotic-protocol-synthesis-2024.pdf",
    domain: "Computational Biology" as ResearchDomain,
    venue: "Bioinformatics (Demo)",
    authors: ["J. Kim", "R. Deshmukh"],
  },
];

let uploadSeqCounter = 0;
function nextQueueItemId(prefix: string): string {
  uploadSeqCounter += 1;
  return `${prefix}-${uploadSeqCounter}`;
}

function createSyntheticDemoPaper(
  filename: string,
  domain: ResearchDomain,
  sourceLabel: string,
  customAuthors?: string[],
  customVenue?: string,
): Paper {
  const cleanBase = filename
    .replace(/\.pdf$/i, "")
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
  const id = `paper-demo-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  const authors = customAuthors ?? ["Demo Author A", "Demo Author B"];
  const venue = customVenue ?? "Demo Preprint Corpus";

  return {
    id,
    title: `${cleanBase} (Sample Demo Paper)`,
    shortTitle: `${cleanBase.slice(0, 30)} (Demo)`,
    authors,
    year: 2025,
    venue,
    domain,
    doi: `10.5555/demo.${String(Date.now()).slice(-6)}`,
    pages: 12,
    chunkCount: 46,
    parsingModel: "LayoutGraph-v2",
    processingStatus: "Indexed",
    isDemoData: true,
    citationCount: 14,
    status: "To Read",
    progress: 0,
    starred: false,
    addedAt: "Just now",
    tags: [domain, "Demo Sample", "Indexed"],
    abstract: `Simulated demo manuscript for "${cleanBase}" (${sourceLabel}). Used to demonstrate layout-aware chunking, structured summaries, and section-cited assistant responses without claiming extraction from a user binary PDF.`,
    summary: {
      thesis: `Demo thesis summary illustrating structured extraction for ${cleanBase}.`,
      methodology:
        "Demo pipeline: layout-aware block segmentation with section hierarchy parsing.",
      findings: [
        "Simulated 12-page structure segmented into 46 demo text chunks.",
        "Ready for highlighting, note anchoring, and comparison matrix testing.",
      ],
      limitations: [
        "Pre-seeded demo sample text; real user PDFs require a server extraction backend.",
      ],
    },
    sections: [
      {
        id: "sec-1",
        heading: "1. Introduction & Problem Framing",
        pageRange: "pp. 1–4",
        content: `This sample demo manuscript (${filename}) demonstrates how ResearchIQ segments scholarly text into navigable blocks inside Paper Workspace.`,
        keyTakeaway: "Demo samples show full workspace highlighting and Q&A capabilities.",
      },
      {
        id: "sec-2",
        heading: "2. Experimental Design & Corpus",
        pageRange: "pp. 5–8",
        content:
          "Structured metadata includes author affiliations, domain classification, and comparison fields so the paper works across every ResearchIQ route.",
      },
      {
        id: "sec-3",
        heading: "3. Findings & Discussion",
        pageRange: "pp. 9–12",
        content:
          "All demo claims remain anchored to section identifiers and page ranges (§1–§3) for citation inspection.",
      },
    ],
    references: ["Sample bibliographic reference entry"],
    bibtex: `@misc{demo${String(Date.now()).slice(-4)},
  title={${cleanBase}},
  author={${authors.join(" and ")}},
  year={2025},
  note={${sourceLabel}}
}`,
    comparison: {
      researchQuestion: `Demo research question for ${cleanBase}`,
      methodology: "Simulated demo empirical & analytical workflow",
      datasets: "Demo evaluation suite",
      keyResults: "46 demo chunks indexed across 12 sample pages",
      strengths: "Complete interactive workspace & matrix demo coverage",
      limitations: "Synthetic demo dataset entry",
      reproducibility: "Demo sample fixture",
    },
  };
}

export function UploadView() {
  const { addPaper, settings } = useResearch();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const timersRef = useRef<number[]>([]);

  const [dragActive, setDragActive] = useState(false);
  const [selectedDomain, setSelectedDomain] =
    useState<ResearchDomain>("Machine Learning");
  const [extractTables, setExtractTables] = useState(settings.autoExtractTables);
  const [generateBrief, setGenerateBrief] = useState(settings.autoGenerateBrief);
  const [identifierInput, setIdentifierInput] = useState("");
  const [identifierError, setIdentifierError] = useState("");
  const [queue, setQueue] = useState<UploadQueueItem[]>([]);

  useEffect(() => {
    const activeTimers = timersRef.current;
    return () => {
      activeTimers.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  const enqueueDemoPreset = (
    filename: string,
    fileSize: string,
    sourceLabel: string,
    domain: ResearchDomain,
    authors?: string[],
    venue?: string,
  ) => {
    const queueId = nextQueueItemId("q");
    const newItem: UploadQueueItem = {
      id: queueId,
      filename,
      fileSize,
      sourceLabel,
      isRealLocalFile: false,
      stage: "Extracting Text",
      progress: 24,
      domain,
    };

    setQueue((prev) => [newItem, ...prev]);

    const t1 = window.setTimeout(() => {
      setQueue((prev) =>
        prev.map((item) =>
          item.id === queueId
            ? { ...item, stage: "Parsing Citations", progress: 58 }
            : item,
        ),
      );
    }, 550);

    const t2 = window.setTimeout(() => {
      setQueue((prev) =>
        prev.map((item) =>
          item.id === queueId
            ? { ...item, stage: "Indexing Concepts", progress: 86 }
            : item,
        ),
      );
    }, 1100);

    const t3 = window.setTimeout(() => {
      const createdPaper = createSyntheticDemoPaper(
        filename,
        domain,
        sourceLabel,
        authors,
        venue,
      );
      addPaper(createdPaper);
      setQueue((prev) =>
        prev.map((item) =>
          item.id === queueId
            ? {
                ...item,
                stage: "Ready",
                progress: 100,
                createdPaperId: createdPaper.id,
              }
            : item,
        ),
      );
    }, 1650);

    timersRef.current.push(t1, t2, t3);
  };

  const handleRealLocalFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    Array.from(files).forEach((file) => {
      const sizeText = formatFileSize(file.size);
      const localPaper = createLocalUnparsedPaper(file, selectedDomain);
      addPaper(localPaper);

      const queueId = nextQueueItemId("q-local");
      setQueue((prev) => [
        {
          id: queueId,
          filename: file.name,
          fileSize: sizeText,
          sourceLabel: "Local PDF (Metadata Only)",
          isRealLocalFile: true,
          stage: "Queued (No Parser Backend)",
          progress: 100,
          domain: selectedDomain,
          createdPaperId: localPaper.id,
        },
        ...prev,
      ]);
    });
  };

  const handleIdentifierImport = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = identifierInput.trim();
    if (!trimmed) {
      setIdentifierError("Enter an arXiv ID (e.g. 2502.04192) or DOI.");
      return;
    }
    setIdentifierError("");
    const safeName = `${trimmed.replace(/[^\w.-]+/g, "_")}.pdf`;
    enqueueDemoPreset(
      safeName,
      "1.4 MB (Demo Simulation)",
      `Demo Identifier: ${trimmed}`,
      selectedDomain,
    );
    setIdentifierInput("");
  };

  return (
    <div>
      <PageHeader
        eyebrow="Document Ingestion"
        title="PDF Upload & Indexing"
        description="Stage local PDF files honestly in client preview mode, or run a clearly labeled demo sample ingestion."
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Upload & Identifier Column */}
        <div className="space-y-6 xl:col-span-7">
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Upload Manuscript PDF</CardTitle>
                <CardDescription>
                  Local uploads record real filename and byte size without fabricating fake extracted text
                </CardDescription>
              </div>
              <Badge tone="neutral">Client-Only Mode</Badge>
            </CardHeader>
            <CardContent>
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragActive(true);
                }}
                onDragLeave={() => setDragActive(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragActive(false);
                  handleRealLocalFiles(e.dataTransfer.files);
                }}
                className={cn(
                  "flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors",
                  dragActive
                    ? "border-[#9e1b32] bg-[#fdf2f4]/60"
                    : "border-gray-200 bg-gray-50/60 hover:border-gray-300",
                )}
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-full border border-gray-200 bg-white text-[#9e1b32] shadow-2xs">
                  <FileUp className="h-5 w-5" aria-hidden="true" />
                </div>
                <p className="mt-3 text-sm font-semibold text-gray-900">
                  Drag and drop research PDFs here
                </p>
                <p className="mt-1 max-w-md text-xs text-gray-500">
                  Select a `.pdf` file from your device to queue it with its actual metadata, or test the full extraction flow below with a demo sample.
                </p>

                <input
                  ref={fileInputRef}
                  id="pdf-file-upload"
                  type="file"
                  accept=".pdf,application/pdf"
                  multiple
                  onChange={(e) => {
                    handleRealLocalFiles(e.target.files);
                    e.target.value = "";
                  }}
                  className="sr-only"
                />

                <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                  <Button
                    variant="primary"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    Browse PDF Files
                  </Button>
                </div>
              </div>

              {/* Sample Quick Presets */}
              <div className="mt-5 border-t border-gray-100 pt-4">
                <p className="mb-2 text-xs font-medium text-gray-700">
                  Or load a clearly labeled Demo Sample (pre-parsed mock data):
                </p>
                <div className="flex flex-wrap gap-2">
                  {SAMPLE_PRESETS.map((preset) => (
                    <button
                      key={preset.filename}
                      type="button"
                      onClick={() =>
                        enqueueDemoPreset(
                          preset.filename,
                          "2.1 MB (Demo)",
                          "Demo Sample Preset",
                          preset.domain,
                          preset.authors,
                          preset.venue,
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-medium text-gray-700 hover:border-[#9e1b32]/50 hover:text-[#9e1b32] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9e1b32]"
                    >
                      <Sparkles className="h-3 w-3 text-[#9e1b32]" aria-hidden="true" />
                      <span>{preset.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Import by DOI / arXiv */}
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Demo Import via arXiv ID or DOI</CardTitle>
                <CardDescription>
                  Simulates metadata resolution using a demo template entry
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={handleIdentifierImport}
                className="flex flex-col gap-3 sm:flex-row sm:items-start"
              >
                <div className="flex-1">
                  <InputField
                    label="arXiv ID or DOI"
                    hideLabel
                    value={identifierInput}
                    onChange={(e) => {
                      setIdentifierInput(e.target.value);
                      if (identifierError) setIdentifierError("");
                    }}
                    error={identifierError}
                    placeholder="e.g., 2502.04192 or 10.1038/s41558-025-02104-8"
                    leftAdornment={<Link2 className="h-4 w-4" aria-hidden="true" />}
                  />
                </div>
                <Button type="submit" variant="secondary" className="shrink-0">
                  Simulate Import
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Configuration & Live Queue Column */}
        <div className="space-y-6 xl:col-span-5">
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Extraction Pipeline Settings</CardTitle>
                <CardDescription>
                  Applied to incoming documents in this session
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <SelectField
                label="Assign Primary Domain"
                value={selectedDomain}
                onChange={(e) => setSelectedDomain(e.target.value as ResearchDomain)}
                options={[
                  { value: "Machine Learning", label: "Machine Learning" },
                  { value: "Computational Biology", label: "Computational Biology" },
                  { value: "Climate Systems", label: "Climate Systems" },
                  {
                    value: "Human-Computer Interaction",
                    label: "Human-Computer Interaction",
                  },
                  { value: "Distributed Systems", label: "Distributed Systems" },
                ]}
              />

              <div className="divide-y divide-gray-100 border-t border-gray-100">
                <SwitchField
                  label="Extract Tables & Footnotes"
                  description="Preserve multi-span headers and statistical significance anchors"
                  checked={extractTables}
                  onChange={setExtractTables}
                />
                <SwitchField
                  label="Auto-Generate Research Brief"
                  description="Draft initial thesis, methodology, and limitation bullets"
                  checked={generateBrief}
                  onChange={setGenerateBrief}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div>
                <CardTitle>Ingestion Queue</CardTitle>
                <CardDescription>
                  Status of real local uploads and demo indexing runs
                </CardDescription>
              </div>
              <Badge tone="neutral">{queue.length} items</Badge>
            </CardHeader>
            <CardContent>
              {queue.length === 0 ? (
                <div className="rounded-lg border border-dashed border-gray-200 bg-gray-50/70 p-6 text-center">
                  <FileText
                    className="mx-auto h-6 w-6 text-gray-400"
                    aria-hidden="true"
                  />
                  <p className="mt-2 text-xs font-medium text-gray-700">
                    No active ingestion jobs
                  </p>
                  <p className="mt-1 text-[11px] text-gray-500">
                    Browse a local PDF or pick a labeled demo sample to test the queue.
                  </p>
                </div>
              ) : (
                <ul className="space-y-3" aria-live="polite">
                  {queue.map((item) => {
                    const done = item.stage === "Ready";
                    const isLocal = item.isRealLocalFile;
                    return (
                      <li
                        key={item.id}
                        className="rounded-lg border border-gray-200 bg-white p-3.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="truncate text-xs font-semibold text-gray-900">
                              {item.filename}
                            </p>
                            <p className="mt-0.5 text-[11px] text-gray-500">
                              {item.sourceLabel} · {item.fileSize} · {item.domain}
                            </p>
                          </div>
                          {isLocal ? (
                            <Badge tone="amber">
                              <AlertCircle className="h-3 w-3" aria-hidden="true" />
                              Pending Backend
                            </Badge>
                          ) : done ? (
                            <Badge tone="emerald">
                              <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                              Ready (Demo)
                            </Badge>
                          ) : (
                            <Badge tone="crimson">
                              <Loader2
                                className="h-3 w-3 animate-spin"
                                aria-hidden="true"
                              />
                              {item.stage}
                            </Badge>
                          )}
                        </div>

                        {!isLocal ? (
                          <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
                            <div
                              className={cn(
                                "h-full rounded-full transition-all duration-300",
                                done ? "bg-emerald-600" : "bg-[#9e1b32]",
                              )}
                              style={{ width: `${item.progress}%` }}
                            />
                          </div>
                        ) : (
                          <p className="mt-2 text-[11px] leading-relaxed text-amber-900 bg-amber-50/70 rounded px-2.5 py-1.5 border border-amber-200/80">
                            Local file queued honestly without fabricated text. Connect a backend PDF parser to extract pages and chunks.
                          </p>
                        )}

                        {(done || isLocal) && item.createdPaperId ? (
                          <div className="mt-2.5 flex items-center justify-between border-t border-gray-100 pt-2">
                            <span className="text-[11px] font-medium text-gray-600">
                              {isLocal ? "Queued in Library" : "Demo Sample Added"}
                            </span>
                            <Link
                              href={`/workspace?paper=${item.createdPaperId}`}
                              className="inline-flex items-center gap-1 text-xs font-medium text-[#9e1b32] hover:underline"
                            >
                              <span>Open Workspace</span>
                              <ArrowRight className="h-3 w-3" aria-hidden="true" />
                            </Link>
                          </div>
                        ) : null}
                      </li>
                    );
                  })}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
