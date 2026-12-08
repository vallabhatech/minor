export type ReadingStatus = "To Read" | "Reading" | "Reviewed";

export type ProcessingStatus =
  | "Indexed"
  | "Processing"
  | "Local Preview (Unparsed)";

export type ResearchDomain =
  | "Machine Learning"
  | "Computational Biology"
  | "Climate Systems"
  | "Human-Computer Interaction"
  | "Distributed Systems";

export interface PaperSection {
  id: string;
  heading: string;
  pageRange: string;
  content: string;
  keyTakeaway?: string;
}

export interface PaperAnnotation {
  id: string;
  paperId: string;
  sectionId: string;
  sectionLabel: string;
  quote: string;
  note: string;
  color: "crimson" | "amber" | "slate";
  createdAt: string;
}

export interface PaperComparisonProfile {
  researchQuestion: string;
  methodology: string;
  datasets: string;
  keyResults: string;
  strengths: string;
  limitations: string;
  reproducibility: string;
}

export interface Paper {
  id: string;
  title: string;
  shortTitle: string;
  authors: string[];
  year: number;
  venue: string;
  domain: ResearchDomain;
  doi: string;
  arxivId?: string;
  pages: number | null;
  chunkCount: number | null;
  parsingModel: string;
  processingStatus: ProcessingStatus;
  isDemoData: boolean;
  fileSizeLabel?: string;
  citationCount: number;
  status: ReadingStatus;
  progress: number;
  starred: boolean;
  addedAt: string;
  tags: string[];
  abstract: string;
  summary: {
    thesis: string;
    methodology: string;
    findings: string[];
    limitations: string[];
  };
  sections: PaperSection[];
  references: string[];
  bibtex: string;
  comparison: PaperComparisonProfile;
}

export interface AssistantCitation {
  paperId: string;
  paperShortTitle: string;
  sectionLabel: string;
  pageLabel: string;
  snippet: string;
}

export interface AssistantMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  citations?: AssistantCitation[];
}

export interface AssistantThread {
  id: string;
  title: string;
  updatedAt: string;
  scopedPaperIds: string[];
  messages: AssistantMessage[];
}

export type ConceptCategory = "Method" | "Dataset" | "Finding" | "Domain";

export interface KnowledgeNode {
  id: string;
  label: string;
  category: ConceptCategory;
  description: string;
  paperIds: string[];
  x: number;
  y: number;
  synthesisNote: string;
}

export interface KnowledgeEdge {
  id: string;
  source: string;
  target: string;
  relation: string;
}

export interface ActivityEntry {
  id: string;
  type: "upload" | "note" | "comparison" | "review";
  title: string;
  detail: string;
  timestamp: string;
  paperId?: string;
}

export interface UploadQueueItem {
  id: string;
  filename: string;
  fileSize: string;
  sourceLabel: string;
  isRealLocalFile: boolean;
  stage:
    | "Reading File Metadata"
    | "Extracting Text"
    | "Parsing Citations"
    | "Indexing Concepts"
    | "Ready"
    | "Queued (No Parser Backend)";
  progress: number;
  domain: ResearchDomain;
  createdPaperId?: string;
}

export type CitationStyle = "BibTeX" | "APA 7th" | "IEEE" | "Chicago";
export type SynthesisTone = "Concise Academic" | "Detailed Peer Review" | "Executive Brief";

export interface WorkspaceSettings {
  researcherName: string;
  institution: string;
  discipline: string;
  orcid: string;
  synthesisTone: SynthesisTone;
  strictCitationGrounding: boolean;
  autoExtractTables: boolean;
  autoGenerateBrief: boolean;
  defaultCitationStyle: CitationStyle;
  includeAbstractInExport: boolean;
  compactSidebarDefault: boolean;
}
