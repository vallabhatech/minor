"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  FileText,
  MessageSquarePlus,
  Send,
  ShieldCheck,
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
import { FormattedText } from "@/components/ui/FormattedText";
import { InputField, TextareaField } from "@/components/ui/FormControls";
import { PageHeader } from "@/components/ui/PageHeader";
import { useResearch } from "@/context/research-context";
import { cn } from "@/lib/utils";

const STARTER_PROMPTS = [
  "Compare methodologies and datasets across the selected papers",
  "Audit stated limitations and experimental blind spots",
  "Synthesize the core thesis of each paper into a related-work brief",
];

export function AssistantView() {
  const {
    papers,
    threads,
    settings,
    sendAssistantMessage,
    createAssistantThread,
    updateThreadScope,
  } = useResearch();

  const [activeThreadId, setActiveThreadId] = useState<string>(
    threads[0]?.id ?? "",
  );
  const [newThreadTitle, setNewThreadTitle] = useState("");
  const [composerText, setComposerText] = useState("");

  const activeThread = useMemo(
    () => threads.find((t) => t.id === activeThreadId) ?? threads[0],
    [threads, activeThreadId],
  );

  const handleCreateThread = (e: React.FormEvent) => {
    e.preventDefault();
    const defaultIds = papers.slice(0, 3).map((p) => p.id);
    const createdId = createAssistantThread(
      newThreadTitle || "Cross-Paper Literature Audit",
      defaultIds,
    );
    setActiveThreadId(createdId);
    setNewThreadTitle("");
  };

  const handleTogglePaperInScope = (paperId: string) => {
    if (!activeThread) return;
    const exists = activeThread.scopedPaperIds.includes(paperId);
    const nextIds = exists
      ? activeThread.scopedPaperIds.filter((id) => id !== paperId)
      : [...activeThread.scopedPaperIds, paperId];
    updateThreadScope(activeThread.id, nextIds);
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeThread || !composerText.trim()) return;
    sendAssistantMessage(activeThread.id, composerText);
    setComposerText("");
  };

  return (
    <div>
      <PageHeader
        eyebrow="Literature Synthesis"
        title="AI Research Assistant"
        description="Synthesize methodologies, compare empirical evidence, and draft literature notes grounded in your selected papers."
        actions={
          <Badge tone={settings.strictCitationGrounding ? "crimson" : "neutral"}>
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {settings.strictCitationGrounding
                ? "Strict Citation Grounding On"
                : "Flexible Synthesis Mode"}
            </span>
          </Badge>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Thread & Scope Rail */}
        <div className="space-y-5 lg:col-span-4">
          <Card>
            <CardHeader className="py-3.5">
              <div>
                <CardTitle>Synthesis Threads</CardTitle>
                <CardDescription>Saved literature discussions</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="space-y-3 p-3.5">
              <form onSubmit={handleCreateThread} className="flex gap-2">
                <InputField
                  label="New thread topic"
                  hideLabel
                  value={newThreadTitle}
                  onChange={(e) => setNewThreadTitle(e.target.value)}
                  placeholder="New synthesis topic..."
                />
                <Button
                  type="submit"
                  variant="secondary"
                  size="md"
                  aria-label="Create new synthesis thread"
                >
                  <MessageSquarePlus className="h-4 w-4" />
                </Button>
              </form>

              <ul className="space-y-1">
                {threads.map((thread) => {
                  const selected = thread.id === activeThread?.id;
                  return (
                    <li key={thread.id}>
                      <button
                        type="button"
                        onClick={() => setActiveThreadId(thread.id)}
                        className={cn(
                          "w-full rounded-lg border px-3 py-2.5 text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9e1b32]",
                          selected
                            ? "border-[#f3c6ce] bg-[#fdf2f4] text-[#9e1b32]"
                            : "border-transparent bg-gray-50/70 text-gray-800 hover:bg-gray-100",
                        )}
                      >
                        <p className="truncate text-xs font-semibold">
                          {thread.title}
                        </p>
                        <p className="mt-0.5 text-[11px] opacity-75">
                          {thread.scopedPaperIds.length} papers · {thread.updatedAt}
                        </p>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="py-3.5">
              <div>
                <CardTitle>Grounding Corpus Scope</CardTitle>
                <CardDescription>
                  Select manuscripts the assistant may cite
                </CardDescription>
              </div>
              {activeThread ? (
                <div className="flex gap-2 text-[11px]">
                  <button
                    type="button"
                    onClick={() =>
                      updateThreadScope(
                        activeThread.id,
                        papers.map((p) => p.id),
                      )
                    }
                    className="font-medium text-[#9e1b32] hover:underline cursor-pointer"
                  >
                    All
                  </button>
                  <span className="text-gray-300">|</span>
                  <button
                    type="button"
                    onClick={() => updateThreadScope(activeThread.id, [])}
                    className="text-gray-500 hover:text-gray-800 cursor-pointer"
                  >
                    Clear
                  </button>
                </div>
              ) : null}
            </CardHeader>
            <CardContent className="thin-scrollbar max-h-72 overflow-y-auto p-3 space-y-1.5">
              {papers.map((paper) => {
                const checked =
                  activeThread?.scopedPaperIds.includes(paper.id) ?? false;
                return (
                  <label
                    key={paper.id}
                    className={cn(
                      "flex cursor-pointer items-start gap-2.5 rounded-lg border px-2.5 py-2 text-xs transition-colors",
                      checked
                        ? "border-[#f3c6ce] bg-[#fdf2f4]/50"
                        : "border-gray-100 bg-white hover:bg-gray-50",
                    )}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => handleTogglePaperInScope(paper.id)}
                      className="mt-0.5 h-3.5 w-3.5 rounded border-gray-300 accent-[#9e1b32]"
                    />
                    <span className="min-w-0">
                      <span className="block font-medium text-gray-900 leading-snug">
                        {paper.shortTitle}
                      </span>
                      <span className="block text-[11px] text-gray-500">
                        {paper.venue} · {paper.domain}
                      </span>
                    </span>
                  </label>
                );
              })}
            </CardContent>
          </Card>
        </div>

        {/* Main Assistant Chat Workspace */}
        <div className="lg:col-span-8">
          <Card className="flex min-h-[620px] flex-col justify-between overflow-hidden">
            <CardHeader className="bg-gray-50/50 py-3.5">
              <div>
                <CardTitle>{activeThread?.title ?? "Assistant"}</CardTitle>
                <CardDescription>
                  Tone: {settings.synthesisTone} ·{" "}
                  {activeThread?.scopedPaperIds.length ?? 0} papers grounded
                </CardDescription>
              </div>
              <Link
                href="/compare"
                className="text-xs font-medium text-[#9e1b32] hover:underline"
              >
                Open in Comparison Matrix →
              </Link>
            </CardHeader>

            <div className="thin-scrollbar flex-1 space-y-5 overflow-y-auto p-5">
              {activeThread && activeThread.messages.length === 0 ? (
                <div className="mx-auto max-w-lg py-10 text-center">
                  <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-[#f3c6ce] bg-[#fdf2f4] text-[#9e1b32]">
                    <Sparkles className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-3 text-sm font-semibold text-gray-900">
                    Start a Citation-Grounded Synthesis
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-gray-500">
                    Select manuscripts in the left Grounding Scope panel and choose a prompt below or write your own research question.
                  </p>
                </div>
              ) : null}

              {activeThread?.messages.map((msg) => (
                <div
                  key={msg.id}
                  className={cn(
                    "flex flex-col",
                    msg.role === "user" ? "items-end" : "items-start",
                  )}
                >
                  <div
                    className={cn(
                      "max-w-[92%] rounded-xl px-4 py-3 text-sm leading-relaxed",
                      msg.role === "user"
                        ? "bg-gray-900 text-white"
                        : "border border-gray-200 bg-white text-gray-800 shadow-2xs",
                    )}
                  >
                    <div className="mb-1 flex items-center gap-2 text-[11px] opacity-70">
                      <span className="font-semibold">
                        {msg.role === "user"
                          ? settings.researcherName
                          : "ResearchIQ Assistant"}
                      </span>
                      <span>·</span>
                      <span>{msg.timestamp}</span>
                    </div>
                    <div className="text-[13px]">
                      <FormattedText text={msg.content} />
                    </div>

                    {msg.citations && msg.citations.length > 0 ? (
                      <div className="mt-3 border-t border-gray-100 pt-2.5">
                        <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-gray-400">
                          Grounded Section Sources
                        </p>
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          {msg.citations.map((cite, idx) => (
                            <Link
                              key={`${cite.paperId}-${idx}`}
                              href={`/workspace?paper=${cite.paperId}`}
                              className="group rounded-lg border border-gray-200 bg-gray-50/70 p-2 text-left transition-colors hover:border-[#f3c6ce] hover:bg-[#fdf2f4]/50"
                            >
                              <div className="flex items-center justify-between gap-1 text-[11px] font-semibold text-[#9e1b32]">
                                <span className="truncate">
                                  {cite.paperShortTitle}
                                </span>
                                <FileText className="h-3 w-3 shrink-0" aria-hidden="true" />
                              </div>
                              <p className="mt-0.5 text-[10px] font-medium text-gray-500">
                                {cite.sectionLabel} · {cite.pageLabel}
                              </p>
                              <p className="mt-1 line-clamp-2 text-[11px] text-gray-700">
                                &ldquo;{cite.snippet}&rdquo;
                              </p>
                            </Link>
                          ))}
                        </div>
                      </div>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-gray-200 bg-gray-50/60 p-4 space-y-3">
              <div className="flex flex-wrap gap-1.5">
                {STARTER_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => setComposerText(prompt)}
                    className="inline-flex items-center gap-1 rounded-md border border-gray-200 bg-white px-2.5 py-1 text-[11px] font-medium text-gray-700 hover:border-[#9e1b32]/40 hover:text-[#9e1b32] cursor-pointer"
                  >
                    <BookOpen className="h-3 w-3 text-[#9e1b32]" aria-hidden="true" />
                    <span>{prompt}</span>
                  </button>
                ))}
              </div>

              <form onSubmit={handleSend} className="flex items-end gap-2.5">
                <div className="flex-1">
                  <TextareaField
                    label="Ask ResearchIQ Assistant"
                    hideLabel
                    rows={2}
                    value={composerText}
                    onChange={(e) => setComposerText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        handleSend(e);
                      }
                    }}
                    placeholder="Ask across your selected papers (e.g., Compare methodologies, audit limitations, draft synthesis)..."
                    className="bg-white"
                  />
                </div>
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  disabled={!composerText.trim() || !activeThread}
                  rightIcon={<Send className="h-3.5 w-3.5" />}
                >
                  Synthesize
                </Button>
              </form>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
