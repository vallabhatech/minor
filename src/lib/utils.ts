import type { CitationStyle, Paper, ProcessingStatus } from "@/types/research";

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

export function formatCitation(paper: Paper, style: CitationStyle): string {
  const authorList = paper.authors.join(", ");
  switch (style) {
    case "BibTeX":
      return paper.bibtex;
    case "APA 7th":
      return `${authorList} (${paper.year}). ${paper.title}. ${paper.venue}. https://doi.org/${paper.doi}`;
    case "IEEE":
      return `${authorList}, "${paper.title}," in ${paper.venue}, ${paper.year}, doi: ${paper.doi}.`;
    case "Chicago":
      return `${authorList}. ${paper.year}. "${paper.title}." ${paper.venue}. https://doi.org/${paper.doi}.`;
  }
}

export function getStatusStyles(status: Paper["status"]): string {
  switch (status) {
    case "Reviewed":
      return "bg-emerald-50 text-emerald-800 border-emerald-200";
    case "Reading":
      return "bg-[#fdf2f4] text-[#9e1b32] border-[#f3c6ce]";
    case "To Read":
      return "bg-gray-100 text-gray-700 border-gray-200";
  }
}

export function getProcessingStatusStyles(status: ProcessingStatus): string {
  switch (status) {
    case "Indexed":
      return "bg-emerald-50 text-emerald-800 border-emerald-200";
    case "Processing":
      return "bg-amber-50 text-amber-800 border-amber-200";
    case "Local Preview (Unparsed)":
      return "bg-slate-100 text-slate-700 border-slate-200";
  }
}
