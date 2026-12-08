"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Check,
  Columns2,
  Copy,
  FileText,
  FileUp,
  LayoutGrid,
  List,
  Search,
  Star,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { InputField, SelectField } from "@/components/ui/FormControls";
import { PageHeader } from "@/components/ui/PageHeader";
import { useResearch } from "@/context/research-context";
import { cn, formatCitation, getStatusStyles } from "@/lib/utils";
import type { Paper, ReadingStatus } from "@/types/research";

type StatusFilter = "All" | ReadingStatus | "Starred";
type SortBy = "recent" | "year" | "citations" | "progress";

export function LibraryView() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") ?? "";

  const {
    papers,
    settings,
    compareIds,
    toggleStar,
    toggleCompareId,
    updatePaperStatus,
  } = useResearch();

  const [query, setQuery] = useState(initialQuery);
  const [domainFilter, setDomainFilter] = useState<string>("All");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");
  const [sortBy, setSortBy] = useState<SortBy>("recent");
  const [viewMode, setViewMode] = useState<"table" | "grid">("table");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredPapers = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = papers.filter((paper) => {
      if (domainFilter !== "All" && paper.domain !== domainFilter) return false;
      if (statusFilter === "Starred" && !paper.starred) return false;
      if (
        statusFilter !== "All" &&
        statusFilter !== "Starred" &&
        paper.status !== statusFilter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        paper.title.toLowerCase().includes(q) ||
        paper.authors.some((a) => a.toLowerCase().includes(q)) ||
        paper.venue.toLowerCase().includes(q) ||
        paper.doi.toLowerCase().includes(q) ||
        paper.tags.some((t) => t.toLowerCase().includes(q))
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === "year") return b.year - a.year;
      if (sortBy === "citations") return b.citationCount - a.citationCount;
      if (sortBy === "progress") return b.progress - a.progress;
      return 0;
    });
  }, [papers, query, domainFilter, statusFilter, sortBy]);

  const handleCopyCitation = async (paper: Paper) => {
    const text = formatCitation(paper, settings.defaultCitationStyle);
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Clipboard fallback
    }
    setCopiedId(paper.id);
    window.setTimeout(() => {
      setCopiedId((current) => (current === paper.id ? null : current));
    }, 1800);
  };

  const statusTabs: StatusFilter[] = ["All", "Reading", "To Read", "Reviewed", "Starred"];

  return (
    <div>
      <PageHeader
        eyebrow="Repository"
        title="Paper Library"
        description="Search, filter, and organize indexed demo manuscripts and queued uploads across your collections."
        actions={
          <>
            {compareIds.length > 0 ? (
              <Link
                href="/compare"
                className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#f3c6ce] bg-[#fdf2f4] px-3.5 text-sm font-medium text-[#9e1b32] transition-colors hover:bg-[#fae6ea] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9e1b32]"
              >
                <Columns2 className="h-4 w-4" aria-hidden="true" />
                <span>Compare ({compareIds.length})</span>
              </Link>
            ) : null}
            <Link
              href="/upload"
              className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#9e1b32] px-3.5 text-sm font-medium text-white shadow-2xs transition-colors hover:bg-[#811428] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9e1b32] focus-visible:ring-offset-2"
            >
              <FileUp className="h-4 w-4" aria-hidden="true" />
              <span>Add Paper</span>
            </Link>
          </>
        }
      />

      {/* Filter & Search Toolbar */}
      <Card className="mb-5">
        <CardContent className="space-y-4 p-4">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
            <div className="md:col-span-4">
              <InputField
                label="Search library"
                hideLabel
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search title, author, DOI, tag..."
                leftAdornment={<Search className="h-4 w-4" aria-hidden="true" />}
              />
            </div>

            <div className="md:col-span-3">
              <SelectField
                label="Filter by research domain"
                hideLabel
                value={domainFilter}
                onChange={(e) => setDomainFilter(e.target.value)}
                options={[
                  { value: "All", label: "All Domains" },
                  { value: "Machine Learning", label: "Machine Learning" },
                  { value: "Computational Biology", label: "Computational Biology" },
                  { value: "Climate Systems", label: "Climate Systems" },
                  {
                    value: "Human-Computer Interaction",
                    label: "HCI & Interfaces",
                  },
                  { value: "Distributed Systems", label: "Distributed Systems" },
                ]}
              />
            </div>

            <div className="md:col-span-3">
              <SelectField
                label="Sort papers by"
                hideLabel
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortBy)}
                options={[
                  { value: "recent", label: "Sort: Recent" },
                  { value: "year", label: "Sort: Year (Newest)" },
                  { value: "citations", label: "Sort: Most Cited" },
                  { value: "progress", label: "Sort: Progress" },
                ]}
              />
            </div>

            <div className="flex items-center justify-end gap-1 md:col-span-2">
              <button
                type="button"
                onClick={() => setViewMode("table")}
                aria-label="Table view"
                aria-pressed={viewMode === "table"}
                className={cn(
                  "inline-flex h-9 w-9 items-center justify-center rounded-lg border cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9e1b32]",
                  viewMode === "table"
                    ? "border-[#f3c6ce] bg-[#fdf2f4] text-[#9e1b32]"
                    : "border-gray-200 bg-white text-gray-500 hover:bg-gray-50",
                )}
              >
                <List className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                aria-label="Card grid view"
                aria-pressed={viewMode === "grid"}
                className={cn(
                  "inline-flex h-9 w-9 items-center justify-center rounded-lg border cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9e1b32]",
                  viewMode === "grid"
                    ? "border-[#f3c6ce] bg-[#fdf2f4] text-[#9e1b32]"
                    : "border-gray-200 bg-white text-gray-500 hover:bg-gray-50",
                )}
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-3">
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Reading status filter">
              {statusTabs.map((status) => {
                const active = statusFilter === status;
                return (
                  <button
                    key={status}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setStatusFilter(status)}
                    className={cn(
                      "rounded-md border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9e1b32]",
                      active
                        ? "border-[#f3c6ce] bg-[#fdf2f4] text-[#9e1b32]"
                        : "border-gray-200 bg-white text-gray-600 hover:bg-gray-50",
                    )}
                  >
                    {status}
                  </button>
                );
              })}
            </div>

            <p className="text-xs text-gray-500 tabular-nums">
              Showing <span className="font-semibold text-gray-900">{filteredPapers.length}</span> of{" "}
              {papers.length} papers
            </p>
          </div>
        </CardContent>
      </Card>

      {filteredPapers.length === 0 ? (
        <Card className="p-10 text-center">
          <p className="text-sm font-medium text-gray-900">
            No matching manuscripts found
          </p>
          <p className="mt-1 text-xs text-gray-500">
            Clear your active search query or adjust domain and status filters.
          </p>
          <div className="mt-4">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setQuery("");
                setDomainFilter("All");
                setStatusFilter("All");
              }}
            >
              Reset filters
            </Button>
          </div>
        </Card>
      ) : viewMode === "table" ? (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50/80 text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                  <th scope="col" className="w-9 px-3 py-3">
                    <span className="sr-only">Star</span>
                  </th>
                  <th scope="col" className="px-3 py-3 min-w-[220px]">
                    Manuscript &amp; Authors
                  </th>
                  <th scope="col" className="px-3 py-3 whitespace-nowrap">
                    Venue · Domain
                  </th>
                  <th scope="col" className="px-3 py-3 whitespace-nowrap">
                    Status
                  </th>
                  <th scope="col" className="px-3 py-3 text-right whitespace-nowrap">
                    Cites
                  </th>
                  <th scope="col" className="px-3 py-3 text-right whitespace-nowrap">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredPapers.map((paper) => {
                  const inCompare = compareIds.includes(paper.id);
                  const isCopied = copiedId === paper.id;
                  return (
                    <tr
                      key={paper.id}
                      className="transition-colors hover:bg-gray-50/70"
                    >
                      <td className="px-3 py-3.5 align-top">
                        <button
                          type="button"
                          onClick={() => toggleStar(paper.id)}
                          aria-label={
                            paper.starred
                              ? `Remove star from ${paper.shortTitle}`
                              : `Star ${paper.shortTitle}`
                          }
                          aria-pressed={paper.starred}
                          className="mt-0.5 cursor-pointer rounded p-1 text-gray-400 hover:text-[#9e1b32] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9e1b32]"
                        >
                          <Star
                            className={cn(
                              "h-4 w-4",
                              paper.starred
                                ? "fill-[#9e1b32] text-[#9e1b32]"
                                : "",
                            )}
                          />
                        </button>
                      </td>
                      <td className="px-3 py-3.5 align-top">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Link
                            href={`/workspace?paper=${paper.id}`}
                            className="text-xs font-semibold text-gray-900 hover:text-[#9e1b32] focus-visible:outline-none focus-visible:underline"
                          >
                            {paper.title}
                          </Link>
                          <span className="rounded bg-gray-100 px-1.5 py-0.5 text-[10px] font-medium text-gray-600">
                            {paper.isDemoData ? "Demo" : "Local"}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-gray-500">
                          {paper.authors.join(", ")} ·{" "}
                          <span className="font-mono text-[11px]">{paper.doi}</span>
                        </p>
                      </td>
                      <td className="px-3 py-3.5 align-top whitespace-nowrap">
                        <div className="text-xs font-medium text-gray-800">
                          {paper.venue} ({paper.year})
                        </div>
                        <div className="mt-1">
                          <Badge tone="neutral">{paper.domain}</Badge>
                        </div>
                      </td>
                      <td className="px-3 py-3.5 align-top whitespace-nowrap">
                        <select
                          aria-label={`Reading status for ${paper.shortTitle}`}
                          value={paper.status}
                          onChange={(e) =>
                            updatePaperStatus(
                              paper.id,
                              e.target.value as ReadingStatus,
                            )
                          }
                          className={cn(
                            "rounded-md border px-2 py-1 text-[11px] font-medium focus:outline-none focus:ring-2 focus:ring-[#9e1b32]",
                            getStatusStyles(paper.status),
                          )}
                        >
                          <option value="To Read">To Read</option>
                          <option value="Reading">Reading</option>
                          <option value="Reviewed">Reviewed</option>
                        </select>
                      </td>
                      <td className="px-3 py-3.5 align-top text-right text-xs font-medium text-gray-700 tabular-nums whitespace-nowrap">
                        {paper.citationCount}
                      </td>
                      <td className="px-3 py-3.5 align-top text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => toggleCompareId(paper.id)}
                            aria-pressed={inCompare}
                            title={
                              inCompare
                                ? "Remove from comparison matrix"
                                : "Add to comparison matrix"
                            }
                            className={cn(
                              "inline-flex h-7 items-center gap-1 rounded-md border px-2 text-[11px] font-medium cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9e1b32]",
                              inCompare
                                ? "border-[#f3c6ce] bg-[#fdf2f4] text-[#9e1b32]"
                                : "border-gray-200 bg-white text-gray-600 hover:bg-gray-50",
                            )}
                          >
                            <Columns2 className="h-3 w-3" aria-hidden="true" />
                            <span>{inCompare ? "Added" : "Compare"}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleCopyCitation(paper)}
                            aria-label={`Copy ${settings.defaultCitationStyle} citation for ${paper.shortTitle}`}
                            className="inline-flex h-7 items-center gap-1 rounded-md border border-gray-200 bg-white px-2 text-[11px] font-medium text-gray-600 hover:bg-gray-50 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9e1b32]"
                          >
                            {isCopied ? (
                              <Check className="h-3 w-3 text-emerald-700" />
                            ) : (
                              <Copy className="h-3 w-3" />
                            )}
                            <span>{isCopied ? "Copied" : "Cite"}</span>
                          </button>

                          <Link
                            href={`/workspace?paper=${paper.id}`}
                            className="inline-flex h-7 items-center gap-1 rounded-md bg-gray-900 px-2.5 text-[11px] font-medium text-white hover:bg-[#9e1b32] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9e1b32]"
                          >
                            <FileText className="h-3 w-3" aria-hidden="true" />
                            <span>Read</span>
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredPapers.map((paper) => {
            const inCompare = compareIds.includes(paper.id);
            const isCopied = copiedId === paper.id;
            return (
              <Card key={paper.id} className="flex flex-col justify-between p-5">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={cn(
                          "inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium",
                          getStatusStyles(paper.status),
                        )}
                      >
                        {paper.status}
                      </span>
                      <Badge tone="neutral">{paper.domain}</Badge>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleStar(paper.id)}
                      aria-label={
                        paper.starred
                          ? `Remove star from ${paper.shortTitle}`
                          : `Star ${paper.shortTitle}`
                      }
                      aria-pressed={paper.starred}
                      className="cursor-pointer rounded p-1 text-gray-400 hover:text-[#9e1b32] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9e1b32]"
                    >
                      <Star
                        className={cn(
                          "h-4 w-4",
                          paper.starred ? "fill-[#9e1b32] text-[#9e1b32]" : "",
                        )}
                      />
                    </button>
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
                    {paper.authors.join(", ")} · {paper.venue} ({paper.year})
                  </p>
                  <p className="mt-2.5 line-clamp-3 text-xs leading-relaxed text-gray-600">
                    {paper.abstract}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2 border-t border-gray-100 pt-3">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => toggleCompareId(paper.id)}
                      aria-pressed={inCompare}
                      className={cn(
                        "inline-flex h-7 items-center gap-1 rounded-md border px-2 text-[11px] font-medium cursor-pointer",
                        inCompare
                          ? "border-[#f3c6ce] bg-[#fdf2f4] text-[#9e1b32]"
                          : "border-gray-200 bg-white text-gray-600 hover:bg-gray-50",
                      )}
                    >
                      <Columns2 className="h-3 w-3" />
                      <span>{inCompare ? "In Matrix" : "Compare"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopyCitation(paper)}
                      className="inline-flex h-7 items-center gap-1 rounded-md border border-gray-200 bg-white px-2 text-[11px] font-medium text-gray-600 hover:bg-gray-50 cursor-pointer"
                    >
                      {isCopied ? (
                        <Check className="h-3 w-3 text-emerald-700" />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                      <span>{isCopied ? "Copied" : "Cite"}</span>
                    </button>
                  </div>
                  <Link
                    href={`/workspace?paper=${paper.id}`}
                    className="inline-flex h-7 items-center gap-1 rounded-md bg-gray-900 px-2.5 text-[11px] font-medium text-white hover:bg-[#9e1b32]"
                  >
                    <span>Workspace</span>
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
