"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, FileText, Network, Search } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import { InputField } from "@/components/ui/FormControls";
import { PageHeader } from "@/components/ui/PageHeader";
import { useResearch } from "@/context/research-context";
import {
  INITIAL_KNOWLEDGE_EDGES,
  INITIAL_KNOWLEDGE_NODES,
} from "@/data/mock-research";
import { cn } from "@/lib/utils";
import type { ConceptCategory } from "@/types/research";

type CategoryFilter = "All" | ConceptCategory;

const CATEGORY_TONES: Record<ConceptCategory, "crimson" | "slate" | "emerald" | "amber"> = {
  Method: "crimson",
  Finding: "emerald",
  Dataset: "amber",
  Domain: "slate",
};

export function ExplorerView() {
  const { papers } = useResearch();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<CategoryFilter>("All");
  const [selectedNodeId, setSelectedNodeId] = useState<string>(
    INITIAL_KNOWLEDGE_NODES[0].id,
  );

  const filteredNodes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return INITIAL_KNOWLEDGE_NODES.filter((node) => {
      if (category !== "All" && node.category !== category) return false;
      if (!q) return true;
      return (
        node.label.toLowerCase().includes(q) ||
        node.description.toLowerCase().includes(q)
      );
    });
  }, [search, category]);

  const activeNode = useMemo(
    () =>
      INITIAL_KNOWLEDGE_NODES.find((n) => n.id === selectedNodeId) ??
      filteredNodes[0] ??
      INITIAL_KNOWLEDGE_NODES[0],
    [selectedNodeId, filteredNodes],
  );

  const connectedEdges = useMemo(
    () =>
      INITIAL_KNOWLEDGE_EDGES.filter(
        (e) => e.source === activeNode.id || e.target === activeNode.id,
      ),
    [activeNode.id],
  );

  const connectedNodeIds = useMemo(() => {
    const set = new Set<string>([activeNode.id]);
    connectedEdges.forEach((e) => {
      set.add(e.source);
      set.add(e.target);
    });
    return set;
  }, [activeNode.id, connectedEdges]);

  const linkedPapers = useMemo(
    () => papers.filter((p) => activeNode.paperIds.includes(p.id)),
    [papers, activeNode.paperIds],
  );

  return (
    <div>
      <PageHeader
        eyebrow="Conceptual Mapping"
        title="Knowledge Explorer"
        description="Navigate extracted methods, datasets, and empirical claims linking manuscripts across your research corpus."
      />

      {/* Filter Bar */}
      <Card className="mb-5">
        <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="w-full sm:max-w-xs">
            <InputField
              label="Filter concepts"
              hideLabel
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search concepts, methods, datasets..."
              leftAdornment={<Search className="h-4 w-4" aria-hidden="true" />}
            />
          </div>

          <div
            className="flex flex-wrap items-center gap-1.5"
            role="group"
            aria-label="Concept category filter"
          >
            {(["All", "Method", "Finding", "Dataset", "Domain"] as CategoryFilter[]).map(
              (cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setCategory(cat)}
                    className={cn(
                      "rounded-md border px-2.5 py-1 text-xs font-medium cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9e1b32]",
                      active
                        ? "border-[#f3c6ce] bg-[#fdf2f4] text-[#9e1b32]"
                        : "border-gray-200 bg-white text-gray-600 hover:bg-gray-50",
                    )}
                  >
                    {cat}
                  </button>
                );
              },
            )}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Interactive Concept Canvas + Accessible List */}
        <div className="space-y-5 xl:col-span-8">
          <Card className="overflow-hidden">
            <CardHeader className="py-3.5">
              <div>
                <CardTitle>Cross-Paper Concept Map</CardTitle>
                <CardDescription>
                  Click any node to trace methodological dependencies and supporting literature
                </CardDescription>
              </div>
              <Badge tone="neutral">
                <Network className="h-3 w-3" aria-hidden="true" />
                {filteredNodes.length} concepts
              </Badge>
            </CardHeader>
            <CardContent className="p-0">
              <div className="bg-academic-grid relative h-[380px] w-full overflow-hidden border-t border-gray-100 sm:h-[430px]">
                <svg
                  className="h-full w-full"
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  {INITIAL_KNOWLEDGE_EDGES.map((edge) => {
                    const source = INITIAL_KNOWLEDGE_NODES.find(
                      (n) => n.id === edge.source,
                    );
                    const target = INITIAL_KNOWLEDGE_NODES.find(
                      (n) => n.id === edge.target,
                    );
                    if (!source || !target) return null;

                    const isHighlighted =
                      edge.source === activeNode.id ||
                      edge.target === activeNode.id;

                    return (
                      <line
                        key={edge.id}
                        x1={source.x}
                        y1={source.y}
                        x2={target.x}
                        y2={target.y}
                        stroke={isHighlighted ? "#9e1b32" : "#d1d5db"}
                        strokeWidth={isHighlighted ? 0.55 : 0.35}
                        strokeDasharray={isHighlighted ? undefined : "1.2 1.2"}
                      />
                    );
                  })}
                </svg>

                {filteredNodes.map((node) => {
                  const isSelected = node.id === activeNode.id;
                  const isNeighbor = connectedNodeIds.has(node.id);
                  return (
                    <button
                      key={node.id}
                      type="button"
                      onClick={() => setSelectedNodeId(node.id)}
                      aria-pressed={isSelected}
                      style={{
                        left: `${node.x}%`,
                        top: `${node.y}%`,
                        transform: "translate(-50%, -50%)",
                      }}
                      className={cn(
                        "absolute max-w-[185px] rounded-xl border px-3 py-2 text-left shadow-xs transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9e1b32]",
                        isSelected
                          ? "z-20 border-[#9e1b32] bg-[#fdf2f4] ring-2 ring-[#9e1b32]/20"
                          : isNeighbor
                            ? "z-10 border-gray-300 bg-white hover:border-[#9e1b32]/50"
                            : "z-0 border-gray-200 bg-white/85 opacity-60 hover:opacity-100",
                      )}
                    >
                      <span
                        className={cn(
                          "block text-[10px] font-semibold uppercase tracking-wider",
                          isSelected ? "text-[#9e1b32]" : "text-gray-400",
                        )}
                      >
                        {node.category}
                      </span>
                      <span className="mt-0.5 block text-xs font-semibold leading-tight text-gray-900">
                        {node.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Accessible Directory Cards below Graph */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {filteredNodes.map((node) => {
              const selected = node.id === activeNode.id;
              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => setSelectedNodeId(node.id)}
                  className={cn(
                    "rounded-xl border p-4 text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9e1b32]",
                    selected
                      ? "border-[#9e1b32] bg-[#fdf2f4]/40"
                      : "border-gray-200 bg-white hover:bg-gray-50",
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-gray-900">
                      {node.label}
                    </span>
                    <Badge tone={CATEGORY_TONES[node.category]}>
                      {node.category}
                    </Badge>
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-xs text-gray-600">
                    {node.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Concept Inspector */}
        <aside aria-label="Concept details" className="xl:col-span-4">
          <Card className="sticky top-20">
            <CardHeader>
              <div>
                <Badge tone={CATEGORY_TONES[activeNode.category]}>
                  {activeNode.category}
                </Badge>
                <CardTitle className="mt-2 text-base">
                  {activeNode.label}
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-5 text-xs">
              <div>
                <h3 className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                  Definition
                </h3>
                <p className="mt-1.5 leading-relaxed text-gray-800">
                  {activeNode.description}
                </p>
              </div>

              <div className="rounded-lg border border-[#f3c6ce] bg-[#fdf2f4]/40 p-3">
                <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[#9e1b32]">
                  Cross-Paper Synthesis
                </h3>
                <p className="mt-1 leading-relaxed text-gray-800">
                  {activeNode.synthesisNote}
                </p>
              </div>

              <div>
                <h3 className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                  Connected Concepts ({connectedEdges.length})
                </h3>
                <ul className="mt-2 space-y-1.5">
                  {connectedEdges.map((edge) => {
                    const otherId =
                      edge.source === activeNode.id ? edge.target : edge.source;
                    const other = INITIAL_KNOWLEDGE_NODES.find(
                      (n) => n.id === otherId,
                    );
                    if (!other) return null;
                    return (
                      <li key={edge.id}>
                        <button
                          type="button"
                          onClick={() => setSelectedNodeId(other.id)}
                          className="flex w-full items-center justify-between rounded-lg border border-gray-200 bg-white px-3 py-2 text-left hover:border-[#9e1b32]/40 cursor-pointer"
                        >
                          <span>
                            <span className="font-semibold text-gray-900">
                              {other.label}
                            </span>
                            <span className="block text-[11px] text-gray-500">
                              {edge.relation}
                            </span>
                          </span>
                          <ArrowRight className="h-3.5 w-3.5 text-gray-400" aria-hidden="true" />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div className="border-t border-gray-100 pt-4">
                <h3 className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                  Supporting Manuscripts ({linkedPapers.length})
                </h3>
                <ul className="mt-2 space-y-2">
                  {linkedPapers.map((paper) => (
                    <li key={paper.id}>
                      <Link
                        href={`/workspace?paper=${paper.id}`}
                        className="block rounded-lg border border-gray-200 bg-gray-50/70 p-2.5 transition-colors hover:border-[#9e1b32]/40 hover:bg-white"
                      >
                        <div className="flex items-center gap-1.5 font-semibold text-gray-900">
                          <FileText className="h-3.5 w-3.5 shrink-0 text-[#9e1b32]" aria-hidden="true" />
                          <span className="truncate">{paper.shortTitle}</span>
                        </div>
                        <span className="mt-0.5 block text-[11px] text-gray-500">
                          {paper.authors.join(", ")} · {paper.venue}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}
