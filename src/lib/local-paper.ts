import type { Paper, ResearchDomain } from "@/types/research";

export function formatFileSize(bytes: number): string {
  const kb = Math.max(1, Math.round(bytes / 1024));
  return kb >= 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`;
}

/**
 * Creates a transparent local-file placeholder entry using only actual File metadata.
 * Never fabricates parsed pages, chunks, or claims for user-uploaded binary PDFs.
 */
export function createLocalUnparsedPaper(
  file: File,
  domain: ResearchDomain = "Machine Learning",
): Paper {
  const baseName = file.name.replace(/\.pdf$/i, "");
  const sizeLabel = formatFileSize(file.size);
  const id = `local-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

  return {
    id,
    title: file.name,
    shortTitle: `${baseName.slice(0, 30)} (Local)`,
    authors: [`Local Upload (${sizeLabel})`],
    year: new Date().getFullYear(),
    venue: "Client Preview Queue",
    domain,
    doi: "Pending extraction",
    pages: null,
    chunkCount: null,
    parsingModel: "Pending Backend",
    processingStatus: "Local Preview (Unparsed)",
    isDemoData: false,
    fileSizeLabel: sizeLabel,
    citationCount: 0,
    status: "To Read",
    progress: 0,
    starred: false,
    addedAt: "Just now",
    tags: ["Local Upload", "Unparsed"],
    abstract:
      "Local PDF metadata captured in browser session. No server-side PDF extraction or LLM indexing backend is connected yet, so page count, chunk count, and full-text answers are intentionally left unpopulated rather than fabricated.",
    summary: {
      thesis:
        "Awaiting backend PDF text extraction before thesis synthesis can be generated.",
      methodology: "Not yet parsed (client-side preview only).",
      findings: [
        `Captured local file "${file.name}" (${sizeLabel}).`,
        "Connect a PDF parsing API to extract real pages, sections, and citations.",
      ],
      limitations: [
        "No client-side binary PDF extraction is performed in demo mode.",
      ],
    },
    sections: [],
    references: [],
    bibtex: `% Local file "${file.name}" (${sizeLabel}) — awaiting bibliographic extraction`,
    comparison: {
      researchQuestion: "Pending backend extraction",
      methodology: "Pending backend extraction",
      datasets: "Pending backend extraction",
      keyResults: "Pending backend extraction",
      strengths: "Real local file queued cleanly",
      limitations: "Binary PDF not parsed in client-only demo",
      reproducibility: "Local file",
    },
  };
}
