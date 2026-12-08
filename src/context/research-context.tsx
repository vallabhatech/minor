"use client";

import React, { createContext, useCallback, useContext, useMemo, useState } from "react";
import {
  INITIAL_ACTIVITY,
  INITIAL_ANNOTATIONS,
  INITIAL_ASSISTANT_THREADS,
  INITIAL_PAPERS,
  INITIAL_SETTINGS,
} from "@/data/mock-research";
import type {
  ActivityEntry,
  AssistantCitation,
  AssistantMessage,
  AssistantThread,
  Paper,
  PaperAnnotation,
  ReadingStatus,
  WorkspaceSettings,
} from "@/types/research";

interface ResearchContextValue {
  papers: Paper[];
  annotations: PaperAnnotation[];
  threads: AssistantThread[];
  activities: ActivityEntry[];
  settings: WorkspaceSettings;
  compareIds: string[];
  toggleStar: (paperId: string) => void;
  updatePaperStatus: (paperId: string, status: ReadingStatus, progress?: number) => void;
  addPaper: (paper: Paper) => void;
  addAnnotation: (annotation: Omit<PaperAnnotation, "id" | "createdAt">) => void;
  deleteAnnotation: (id: string) => void;
  toggleCompareId: (paperId: string) => void;
  setCompareIds: (ids: string[]) => void;
  sendAssistantMessage: (threadId: string, content: string) => void;
  createAssistantThread: (title: string, scopedPaperIds: string[]) => string;
  updateThreadScope: (threadId: string, scopedPaperIds: string[]) => void;
  updateSettings: (next: Partial<WorkspaceSettings>) => void;
  resetDemoWorkspace: () => void;
}

const ResearchContext = createContext<ResearchContextValue | null>(null);

export function buildGroundedMockReply(
  prompt: string,
  scopedPapers: Paper[],
  strictGrounding: boolean,
): { content: string; citations: AssistantCitation[] } {
  if (scopedPapers.length === 0) {
    return {
      content:
        "No papers are currently selected in scope. Choose at least one demo paper so the assistant can return grounded citations.",
      citations: [],
    };
  }

  const demoPapers = scopedPapers.filter((p) => p.isDemoData);
  const unparsedLocalPapers = scopedPapers.filter((p) => !p.isDemoData);

  if (demoPapers.length === 0 && unparsedLocalPapers.length > 0) {
    return {
      content: `Cannot answer from "${unparsedLocalPapers[0].title}" yet: this locally selected PDF is queued in client-only preview mode without a server PDF parser or vector index. Connect an extraction backend to query actual uploaded documents (demo mock answers are disabled for unparsed user PDFs).`,
      citations: [],
    };
  }

  const lower = prompt.toLowerCase();
  const isLimitations =
    lower.includes("limitation") || lower.includes("gap") || lower.includes("weakness");
  const isMethods =
    lower.includes("method") || lower.includes("architecture") || lower.includes("dataset");
  const isCompare =
    lower.includes("compare") || lower.includes("differ") || lower.includes("versus");

  const citations: AssistantCitation[] = demoPapers.slice(0, 3).map((paper) => {
    const targetSection = paper.sections[1] ?? paper.sections[0];
    return {
      paperId: paper.id,
      paperShortTitle: paper.shortTitle,
      sectionLabel: targetSection ? targetSection.heading : "Abstract",
      pageLabel: targetSection ? targetSection.pageRange : "p. 1",
      snippet: paper.summary.findings[0] ?? paper.summary.thesis,
    };
  });

  const headerLine = strictGrounding
    ? `Demo Mock Answer across ${demoPapers.length} indexed demo ${demoPapers.length === 1 ? "paper" : "papers"} (strict citation grounding):`
    : `Demo Mock Answer across ${demoPapers.length} indexed demo ${demoPapers.length === 1 ? "paper" : "papers"}:`;

  const bullets = demoPapers.slice(0, 4).map((paper) => {
    if (isLimitations) {
      const lim = paper.summary.limitations[0] ?? paper.comparison.limitations;
      return `• **${paper.shortTitle}** (${paper.venue}): ${lim}`;
    }
    if (isMethods) {
      return `• **${paper.shortTitle}**: Uses ${paper.comparison.methodology} evaluated on ${paper.comparison.datasets}.`;
    }
    if (isCompare) {
      return `• **${paper.shortTitle}** — Focus: ${paper.comparison.researchQuestion} Outcome: ${paper.comparison.keyResults}.`;
    }
    return `• **${paper.shortTitle}**: ${paper.summary.thesis} Key result: ${paper.comparison.keyResults}.`;
  });

  const unparsedNotice =
    unparsedLocalPapers.length > 0
      ? `\n\nNote: Excluded ${unparsedLocalPapers.length} unparsed local upload(s) (${unparsedLocalPapers.map((p) => p.shortTitle).join(", ")}) because no server PDF text extractor is connected.`
      : "";

  const synthesisClosing = isLimitations
    ? "\n\n**Cross-paper observation:** Most empirical gains rely on clean digital formatting or precomputed local calibration; stress-testing under noisy domain shift remains an open gap."
    : "\n\n**Next step:** Open any cited section in **Paper Workspace** or compare selected entries side by side in **Paper Comparison**.";

  return {
    content: `${headerLine}\n\n${bullets.join("\n")}${unparsedNotice}${synthesisClosing}`,
    citations,
  };
}

export function ResearchProvider({ children }: { children: React.ReactNode }) {
  const [papers, setPapers] = useState<Paper[]>(INITIAL_PAPERS);
  const [annotations, setAnnotations] = useState<PaperAnnotation[]>(INITIAL_ANNOTATIONS);
  const [threads, setThreads] = useState<AssistantThread[]>(INITIAL_ASSISTANT_THREADS);
  const [activities, setActivities] = useState<ActivityEntry[]>(INITIAL_ACTIVITY);
  const [settings, setSettings] = useState<WorkspaceSettings>(INITIAL_SETTINGS);
  const [compareIds, setCompareIds] = useState<string[]>([
    "paper-sparse-routing-2025",
    "paper-citation-hallucination-2024",
    "paper-table-extraction-2025",
  ]);

  const toggleStar = useCallback((paperId: string) => {
    setPapers((prev) =>
      prev.map((p) => (p.id === paperId ? { ...p, starred: !p.starred } : p)),
    );
  }, []);

  const updatePaperStatus = useCallback(
    (paperId: string, status: ReadingStatus, progress?: number) => {
      setPapers((prev) =>
        prev.map((p) => {
          if (p.id !== paperId) return p;
          const nextProgress =
            progress !== undefined
              ? progress
              : status === "Reviewed"
                ? 100
                : status === "To Read"
                  ? 0
                  : Math.max(p.progress, 25);
          return { ...p, status, progress: nextProgress };
        }),
      );
    },
    [],
  );

  const addPaper = useCallback((paper: Paper) => {
    setPapers((prev) => [paper, ...prev]);
    setActivities((prev) => [
      {
        id: `act-${Date.now()}`,
        type: "upload",
        title: paper.isDemoData
          ? `Indexed demo paper ${paper.shortTitle}`
          : `Queued local PDF "${paper.title}" (metadata only)`,
        detail: paper.isDemoData
          ? `${paper.pages ?? 0} pages • ${paper.chunkCount ?? 0} chunks • ${paper.domain}`
          : `${paper.fileSizeLabel ?? "Local file"} • Awaiting server extraction backend`,
        timestamp: "Just now",
        paperId: paper.id,
      },
      ...prev,
    ]);
  }, []);

  const addAnnotation = useCallback(
    (annotation: Omit<PaperAnnotation, "id" | "createdAt">) => {
      const created: PaperAnnotation = {
        ...annotation,
        id: `ann-${Date.now()}`,
        createdAt: "Just now",
      };
      setAnnotations((prev) => [created, ...prev]);
      setActivities((prev) => [
        {
          id: `act-${Date.now()}-note`,
          type: "note",
          title: `Saved annotation in ${annotation.sectionLabel}`,
          detail: annotation.note,
          timestamp: "Just now",
          paperId: annotation.paperId,
        },
        ...prev,
      ]);
    },
    [],
  );

  const deleteAnnotation = useCallback((id: string) => {
    setAnnotations((prev) => prev.filter((a) => a.id !== id));
  }, []);

  const toggleCompareId = useCallback((paperId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(paperId)) {
        return prev.filter((id) => id !== paperId);
      }
      if (prev.length >= 4) {
        return [...prev.slice(1), paperId];
      }
      return [...prev, paperId];
    });
  }, []);

  const sendAssistantMessage = useCallback(
    (threadId: string, content: string) => {
      const trimmed = content.trim();
      if (!trimmed) return;

      const timeLabel = new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });

      setThreads((prev) =>
        prev.map((thread) => {
          if (thread.id !== threadId) return thread;
          const scopedPapers = papers.filter((p) =>
            thread.scopedPaperIds.includes(p.id),
          );
          const reply = buildGroundedMockReply(
            trimmed,
            scopedPapers,
            settings.strictCitationGrounding,
          );
          const userMsg: AssistantMessage = {
            id: `msg-u-${Date.now()}`,
            role: "user",
            content: trimmed,
            timestamp: timeLabel,
          };
          const assistantMsg: AssistantMessage = {
            id: `msg-a-${Date.now() + 1}`,
            role: "assistant",
            content: reply.content,
            timestamp: timeLabel,
            citations: reply.citations,
          };
          return {
            ...thread,
            updatedAt: "Just now",
            messages: [...thread.messages, userMsg, assistantMsg],
          };
        }),
      );
    },
    [papers, settings.strictCitationGrounding],
  );

  const createAssistantThread = useCallback(
    (title: string, scopedPaperIds: string[]) => {
      const id = `thread-${Date.now()}`;
      const newThread: AssistantThread = {
        id,
        title: title.trim() || "Untitled Synthesis Thread",
        updatedAt: "Just now",
        scopedPaperIds,
        messages: [],
      };
      setThreads((prev) => [newThread, ...prev]);
      return id;
    },
    [],
  );

  const updateThreadScope = useCallback((threadId: string, scopedPaperIds: string[]) => {
    setThreads((prev) =>
      prev.map((t) => (t.id === threadId ? { ...t, scopedPaperIds } : t)),
    );
  }, []);

  const updateSettings = useCallback((next: Partial<WorkspaceSettings>) => {
    setSettings((prev) => ({ ...prev, ...next }));
  }, []);

  const resetDemoWorkspace = useCallback(() => {
    setPapers(INITIAL_PAPERS);
    setAnnotations(INITIAL_ANNOTATIONS);
    setThreads(INITIAL_ASSISTANT_THREADS);
    setActivities(INITIAL_ACTIVITY);
    setSettings(INITIAL_SETTINGS);
    setCompareIds([
      "paper-sparse-routing-2025",
      "paper-citation-hallucination-2024",
      "paper-table-extraction-2025",
    ]);
  }, []);

  const value = useMemo<ResearchContextValue>(
    () => ({
      papers,
      annotations,
      threads,
      activities,
      settings,
      compareIds,
      toggleStar,
      updatePaperStatus,
      addPaper,
      addAnnotation,
      deleteAnnotation,
      toggleCompareId,
      setCompareIds,
      sendAssistantMessage,
      createAssistantThread,
      updateThreadScope,
      updateSettings,
      resetDemoWorkspace,
    }),
    [
      papers,
      annotations,
      threads,
      activities,
      settings,
      compareIds,
      toggleStar,
      updatePaperStatus,
      addPaper,
      addAnnotation,
      deleteAnnotation,
      toggleCompareId,
      sendAssistantMessage,
      createAssistantThread,
      updateThreadScope,
      updateSettings,
      resetDemoWorkspace,
    ],
  );

  return (
    <ResearchContext.Provider value={value}>{children}</ResearchContext.Provider>
  );
}

export function useResearch(): ResearchContextValue {
  const ctx = useContext(ResearchContext);
  if (!ctx) {
    throw new Error("useResearch must be used within a ResearchProvider");
  }
  return ctx;
}
