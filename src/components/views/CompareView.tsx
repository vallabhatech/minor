"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Check, Download, ExternalLink, X } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import { SwitchField } from "@/components/ui/FormControls";
import { PageHeader } from "@/components/ui/PageHeader";
import { useResearch } from "@/context/research-context";
import { cn, getStatusStyles } from "@/lib/utils";
import type { Paper } from "@/types/research";

const PRESET_SETS: Array<{ label: string; ids: string[] }> = [
  {
    label: "PDF Grounding Trio",
    ids: [
      "paper-sparse-routing-2025",
      "paper-citation-hallucination-2024",
      "paper-table-extraction-2025",
    ],
  },
  {
    label: "Constrained Scientific Diffusion",
    ids: ["paper-protein-diffusion-2024", "paper-climate-downscaling-2025"],
  },
  {
    label: "Scholarly Systems & HCI",
    ids: [
      "paper-hci-reading-workbench-2024",
      "paper-kv-cache-systems-2025",
      "paper-citation-hallucination-2024",
    ],
  },
];

interface ComparisonRow {
  key: string;
  label: string;
  accessor: (paper: Paper) => string;
}

const ROWS: ComparisonRow[] = [
  {
    key: "authors",
    label: "Authors & Venue",
    accessor: (p) => `${p.authors.join(", ")} (${p.venue}, ${p.year})`,
  },
  {
    key: "question",
    label: "Research Question",
    accessor: (p) => p.comparison.researchQuestion,
  },
  {
    key: "methodology",
    label: "Core Methodology",
    accessor: (p) => p.comparison.methodology,
  },
  {
    key: "datasets",
    label: "Datasets & Benchmarks",
    accessor: (p) => p.comparison.datasets,
  },
  {
    key: "results",
    label: "Quantitative Results",
    accessor: (p) => p.comparison.keyResults,
  },
  {
    key: "strengths",
    label: "Primary Strengths",
    accessor: (p) => p.comparison.strengths,
  },
  {
    key: "limitations",
    label: "Stated Limitations",
    accessor: (p) => p.comparison.limitations,
  },
  {
    key: "reproducibility",
    label: "Reproducibility",
    accessor: (p) => p.comparison.reproducibility,
  },
];

export function CompareView() {
  const { papers, compareIds, toggleCompareId, setCompareIds } = useResearch();
  const [highlightMode, setHighlightMode] = useState(true);
  const [copiedMarkdown, setCopiedMarkdown] = useState(false);

  const selectedPapers = useMemo(
    () =>
      compareIds
        .map((id) => papers.find((p) => p.id === id))
        .filter((p): p is Paper => Boolean(p)),
    [papers, compareIds],
  );

  const handleExportMarkdown = async () => {
    if (selectedPapers.length === 0) return;
    const header = `| Dimension | ${selectedPapers.map((p) => p.shortTitle).join(" | ")} |`;
    const sep = `| --- | ${selectedPapers.map(() => "---").join(" | ")} |`;
    const body = ROWS.map(
      (row) =>
        `| ${row.label} | ${selectedPapers.map((p) => row.accessor(p)).join(" | ")} |`,
    ).join("\n");
    const md = `${header}\n${sep}\n${body}`;
    try {
      await navigator.clipboard.writeText(md);
    } catch {
      // Clipboard fallback
    }
    setCopiedMarkdown(true);
    window.setTimeout(() => setCopiedMarkdown(false), 1800);
  };

  return (
    <div>
      <PageHeader
        eyebrow="Cross-Document Triangulation"
        title="Paper Comparison Matrix"
        description="Compare 2 to 4 manuscripts side by side across research questions, methodology, benchmarks, and limitations."
        actions={
          <Button
            variant="secondary"
            disabled={selectedPapers.length === 0}
            onClick={handleExportMarkdown}
            leftIcon={
              copiedMarkdown ? (
                <Check className="h-4 w-4 text-emerald-700" />
              ) : (
                <Download className="h-4 w-4" />
              )
            }
          >
            {copiedMarkdown ? "Markdown Copied" : "Copy Markdown Table"}
          </Button>
        }
      />

      {/* Selection & Preset Bar */}
      <Card className="mb-5">
        <CardHeader className="py-3.5">
          <div>
            <CardTitle>Select Papers to Compare (up to 4)</CardTitle>
            <CardDescription>
              Toggle manuscripts below or apply a curated comparison preset
            </CardDescription>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {PRESET_SETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => setCompareIds(preset.ids)}
                className="rounded-md border border-gray-200 bg-gray-50 px-2.5 py-1 text-xs font-medium text-gray-700 hover:border-[#9e1b32]/40 hover:bg-[#fdf2f4]/50 hover:text-[#9e1b32] cursor-pointer"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </CardHeader>
        <CardContent className="space-y-4 p-4">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Toggle papers in comparison">
            {papers.map((paper) => {
              const active = compareIds.includes(paper.id);
              return (
                <button
                  key={paper.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleCompareId(paper.id)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9e1b32]",
                    active
                      ? "border-[#9e1b32] bg-[#fdf2f4] text-[#9e1b32]"
                      : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50",
                  )}
                >
                  <span>{paper.shortTitle}</span>
                  {active ? <X className="h-3 w-3" aria-hidden="true" /> : null}
                </button>
              );
            })}
          </div>

          <div className="border-t border-gray-100 pt-1">
            <SwitchField
              label="Emphasize Quantitative Results & Limitations"
              description="Subtly tint key evidence rows for faster cross-study scanning"
              checked={highlightMode}
              onChange={setHighlightMode}
            />
          </div>
        </CardContent>
      </Card>

      {selectedPapers.length < 2 ? (
        <Card className="p-10 text-center">
          <p className="text-sm font-semibold text-gray-900">
            Select at least 2 manuscripts to generate a comparison matrix
          </p>
          <p className="mt-1 text-xs text-gray-500">
            Currently selected: {selectedPapers.length}. Pick papers above or choose a preset.
          </p>
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50/90">
                  <th
                    scope="col"
                    className="sticky left-0 z-10 w-48 min-w-[180px] border-r border-gray-200 bg-gray-50 px-4 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500"
                  >
                    Dimension
                  </th>
                  {selectedPapers.map((paper) => (
                    <th
                      key={paper.id}
                      scope="col"
                      className="min-w-[240px] border-r border-gray-100 px-4 py-4 align-top last:border-r-0"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <Badge tone="neutral">{paper.domain}</Badge>
                            <span
                              className={cn(
                                "inline-flex items-center rounded border px-1.5 py-0.5 text-[10px] font-medium",
                                getStatusStyles(paper.status),
                              )}
                            >
                              {paper.status}
                            </span>
                          </div>
                          <Link
                            href={`/workspace?paper=${paper.id}`}
                            className="mt-1 inline-flex items-start gap-1 text-xs font-semibold text-gray-900 hover:text-[#9e1b32]"
                          >
                            <span>{paper.title}</span>
                            <ExternalLink className="mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" />
                          </Link>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleCompareId(paper.id)}
                          aria-label={`Remove ${paper.shortTitle} from comparison`}
                          className="rounded p-1 text-gray-400 hover:bg-gray-200/70 hover:text-gray-700 cursor-pointer"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {ROWS.map((row) => {
                  const emphasize =
                    highlightMode &&
                    (row.key === "results" || row.key === "limitations");
                  return (
                    <tr
                      key={row.key}
                      className={cn(
                        emphasize ? "bg-[#fdf2f4]/30" : "bg-white",
                      )}
                    >
                      <th
                        scope="row"
                        className={cn(
                          "sticky left-0 z-10 border-r border-gray-200 px-4 py-3.5 align-top text-xs font-semibold text-gray-700",
                          emphasize ? "bg-[#fdf6f7]" : "bg-gray-50/70",
                        )}
                      >
                        {row.label}
                      </th>
                      {selectedPapers.map((paper) => (
                        <td
                          key={paper.id}
                          className="border-r border-gray-100 px-4 py-3.5 align-top text-xs leading-relaxed text-gray-800 last:border-r-0"
                        >
                          {row.accessor(paper)}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
