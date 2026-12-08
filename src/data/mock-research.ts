import type {
  ActivityEntry,
  AssistantThread,
  KnowledgeEdge,
  KnowledgeNode,
  Paper,
  PaperAnnotation,
  WorkspaceSettings,
} from "@/types/research";

export const INITIAL_PAPERS: Paper[] = [
  {
    id: "paper-sparse-routing-2025",
    title:
      "Adaptive Token Routing for Long-Context Scientific Document Retrieval",
    shortTitle: "Adaptive Token Routing (2025)",
    authors: ["M. Takahashi", "L. Okafor", "R. Lindqvist"],
    year: 2025,
    venue: "ICML 2025",
    domain: "Machine Learning",
    doi: "10.48550/arXiv.2502.04192",
    arxivId: "2502.04192",
    pages: 14,
    chunkCount: 64,
    parsingModel: "LayoutGraph-v2",
    processingStatus: "Indexed",
    isDemoData: true,
    citationCount: 64,
    status: "Reading",
    progress: 68,
    starred: true,
    addedAt: "2 days ago",
    tags: ["Long-Context", "Sparse Attention", "Retrieval", "Transformers"],
    abstract:
      "Dense cross-attention over full-length academic manuscripts incurs quadratic memory growth when querying multi-document corpora. We introduce Adaptive Token Routing (ATR), a lightweight gating mechanism that allocates fine-grained attention exclusively to high-salience structural regions such as equations, tables, and empirical result clauses while compressing narrative filler. Across four scientific QA benchmarks spanning 64k-token contexts, ATR preserves 98.4% of full-attention recall while lowering inference latency by 41%.",
    summary: {
      thesis:
        "Structural salience priors allow transformer retrievers to skip redundant prose tokens without degrading citation-grounded accuracy in long manuscripts.",
      methodology:
        "Two-stage token router trained with differentiable top-k selection over section headers, LaTeX delimiters, and dense sentence embeddings.",
      findings: [
        "Reduces peak GPU memory by 3.2x at 64k context length compared to dense FlashAttention baselines.",
        "Maintains 98.4% exact evidence span recall on SciFact-Long and QASPER-Extended.",
        "Table and figure caption tokens account for 38% of routed attention weight despite representing 9% of document tokens.",
      ],
      limitations: [
        "Evaluated primarily on English-language STEM manuscripts with standardized LaTeX formatting.",
        "Router threshold calibration degrades slightly on scanned historical OCR documents with broken line breaks.",
      ],
    },
    sections: [
      {
        id: "sec-1",
        heading: "1. Introduction & Structural Sparsity",
        pageRange: "pp. 1–3",
        content:
          "Scientific literature exhibits predictable rhetorical scaffolding: claims appear in abstracts and conclusions, experimental parameters cluster in methodology tables, and derivations reside inside delimited mathematical blocks. Standard long-context encoders treat every token uniformly during key-value caching, devoting identical compute to transitional prose and core empirical claims. Adaptive Token Routing (ATR) exploits this structural asymmetry by scoring token windows prior to middle-layer cross-attention.",
        keyTakeaway:
          "Rhetorical structure in academic PDFs enables predictable compute savings without heuristic truncation.",
      },
      {
        id: "sec-2",
        heading: "2. Routing Architecture & Differentiable Gating",
        pageRange: "pp. 4–7",
        content:
          "Given an input token sequence parsed from layout-aware PDF blocks, a two-layer MLP router computes a per-block retention score conditioned on layout type (heading, paragraph, equation, table cell) and local query similarity. Top-k selection retains 28% of blocks at full token resolution, while the remaining 72% are pooled into single-vector section summaries. Straight-through Gumbel-Top-K gradients permit end-to-end optimization alongside standard contrastive retrieval loss.",
        keyTakeaway:
          "Hybrid full-resolution blocks plus pooled narrative vectors preserve both exact quotes and global context.",
      },
      {
        id: "sec-3",
        heading: "3. Empirical Evaluation & Ablations",
        pageRange: "pp. 8–11",
        content:
          "Across QASPER-Extended, PubMedQA-Full, and an internal 1,200-paper arXiv benchmark, ATR achieved an F1 evidence localization score of 79.6 compared to 80.9 for dense retrieval and 71.2 for fixed-stride chunking. Latency dropped from 1.84s to 1.08s per multi-paper query on a single A100-80GB node. Ablating layout type features reduced table-grounded question accuracy by 6.4 percentage points.",
        keyTakeaway:
          "Layout metadata is essential when routing scientific queries toward tables and numerical benchmarks.",
      },
      {
        id: "sec-4",
        heading: "4. Limitations & Future Work",
        pageRange: "pp. 12–14",
        content:
          "Current experiments rely on clean digital PDFs parsed via deterministic bounding-box heuristics. When applied to multi-column archival scans with noisy OCR character substitutions, routing precision falls by 4.8 points. Future iterations should jointly train OCR confidence embeddings within the routing gate.",
      },
    ],
    references: [
      "Beltagy et al. (2020) — Longformer: The Long-Document Transformer",
      "Dasigi et al. (2021) — A Dataset of Information-Seeking Questions and Answers Anchored in Research Papers (QASPER)",
      "Dao et al. (2022) — FlashAttention: Fast and Memory-Efficient Exact Attention",
    ],
    bibtex: `@inproceedings{takahashi2025atr,
  title={Adaptive Token Routing for Long-Context Scientific Document Retrieval},
  author={Takahashi, M. and Okafor, L. and Lindqvist, R.},
  booktitle={Proceedings of the International Conference on Machine Learning (ICML)},
  year={2025}
}`,
    comparison: {
      researchQuestion: "Can structural priors reduce quadratic attention cost in long scientific PDFs?",
      methodology: "Differentiable Top-K block router + pooled narrative summaries",
      datasets: "QASPER-Extended, PubMedQA-Full, SciFact-Long, arXiv-1.2k",
      keyResults: "98.4% recall retention; 41% lower inference latency; 79.6 evidence F1",
      strengths: "Strong layout-aware ablations; preserves exact numerical table citations",
      limitations: "Sensitive to noisy OCR on scanned historical PDFs; English STEM bias",
      reproducibility: "Public routing weights & evaluation scripts cited (MIT)",
    },
  },
  {
    id: "paper-protein-diffusion-2024",
    title:
      "Equivariant Score Matching for De Novo Allosteric Binding Pocket Design",
    shortTitle: "Equivariant Allosteric Design (2024)",
    authors: ["S. Subramanian", "A. Kowalski", "H. Chen"],
    year: 2024,
    venue: "Nature Computational Science",
    domain: "Computational Biology",
    doi: "10.1038/s43588-024-00712-x",
    pages: 18,
    chunkCount: 82,
    parsingModel: "ChemOCR-Parser",
    processingStatus: "Indexed",
    isDemoData: true,
    citationCount: 118,
    status: "Reviewed",
    progress: 100,
    starred: true,
    addedAt: "5 days ago",
    tags: ["Protein Design", "Diffusion Models", "SE(3)-Equivariant", "Drug Discovery"],
    abstract:
      "Designing small-molecule binding pockets distal to active catalytic sites remains difficult due to coupled backbone flexibility. We propose PocketDiff-SE3, an equivariant score-based generative model conditioned on target conformational ensembles rather than static crystal snapshots. In wet-lab validation across three kinase targets, 4 of 18 synthesized variants exhibited measurable allosteric inhibition with sub-micromolar stability.",
    summary: {
      thesis:
        "Conditioning SE(3)-equivariant diffusion on short molecular dynamics ensembles unlocks functional allosteric pocket generation.",
      methodology:
        "Riemannian score matching over backbone frames and side-chain chi angles trained on PDBBind + MD trajectories.",
      findings: [
        "Ensemble conditioning improved pocket druggability scores (Fpocket) by 27% over static-backbone diffusion.",
        "4 out of 18 experimentally expressed kinase designs showed verified allosteric modulation.",
        "Backbone RMSD drift remained below 1.35 Å across 200ns validation trajectories.",
      ],
      limitations: [
        "Requires precomputed 50ns MD trajectory ensembles per target scaffold (~14 GPU hours).",
        "Limited generalization to intrinsically disordered loop regions exceeding 22 residues.",
      ],
    },
    sections: [
      {
        id: "sec-1",
        heading: "1. Motivation: Beyond Static Crystal Pockets",
        pageRange: "pp. 1–4",
        content:
          "Conventional structure-based generative models treat receptor backbones as rigid coordinates extracted from X-ray crystallography. However, cryptic allosteric sites frequently open only transiently during thermal fluctuations. Ignoring conformational ensembles causes generated pockets to collapse in solution.",
      },
      {
        id: "sec-2",
        heading: "2. SE(3) Ensemble Conditioning",
        pageRange: "pp. 5–10",
        content:
          "PocketDiff-SE3 encodes a five-frame conformational summary extracted via time-lagged independent component analysis (TICA) from short molecular dynamics runs. An invariant point attention backbone denoises ligand-adjacent residue coordinates while respecting global rotational and translational symmetries.",
      },
      {
        id: "sec-3",
        heading: "3. In Silico & Wet-Lab Benchmarks",
        pageRange: "pp. 11–18",
        content:
          "Across 45 held-out allosteric benchmarks, PocketDiff-SE3 achieved a median DockQ improvement of +0.19 over GeoDiff-Pocket. Biochemical thermal-shift assays confirmed binding stabilization in 4 of 18 tested variants.",
      },
    ],
    references: [
      "Watson et al. (2023) — De novo design of protein structure and functionality with RFdiffusion",
      "Corso et al. (2023) — DiffDock: Diffusion Steps, Twists, and Turns for Molecular Docking",
    ],
    bibtex: `@article{subramanian2024pocketdiff,
  title={Equivariant Score Matching for De Novo Allosteric Binding Pocket Design},
  author={Subramanian, S. and Kowalski, A. and Chen, H.},
  journal={Nature Computational Science},
  year={2024}
}`,
    comparison: {
      researchQuestion: "Does MD ensemble conditioning improve de novo allosteric pocket stability?",
      methodology: "SE(3)-equivariant diffusion conditioned on TICA conformational frames",
      datasets: "PDBBind v2020, ATLAS MD trajectories, 45 allosteric kinase targets",
      keyResults: "+0.19 median DockQ gain; 4/18 synthesized designs active in wet-lab assay",
      strengths: "Experimental biochemical verification; avoids rigid-crystal collapse",
      limitations: "Requires 50ns MD precomputation; struggles on long disordered loops",
      reproducibility: "Inference checkpoints & assay tables published on Zenodo",
    },
  },
  {
    id: "paper-climate-downscaling-2025",
    title:
      "Physics-Constrained Neural Downscaling of Extreme Precipitation Over Complex Terrain",
    shortTitle: "Physics-Constrained Downscaling (2025)",
    authors: ["E. Morales", "J. Vance", "K. Lindholm"],
    year: 2025,
    venue: "Nature Climate Change",
    domain: "Climate Systems",
    doi: "10.1038/s41558-025-02104-8",
    pages: 12,
    chunkCount: 49,
    parsingModel: "ClimateTeX-v1",
    processingStatus: "Indexed",
    isDemoData: true,
    citationCount: 41,
    status: "Reading",
    progress: 42,
    starred: false,
    addedAt: "1 week ago",
    tags: ["Climate Modeling", "Downscaling", "Conservation Laws", "Hydrology"],
    abstract:
      "Purely statistical super-resolution of coarse general circulation models frequently violates regional mass and moisture conservation, inflating tail-risk projections. We embed a differentiable water-budget projection layer inside a conditional diffusion downscaler operating from 100 km to 4 km resolution across Alpine and Andean basins, cutting 99th-percentile bias by 34%.",
    summary: {
      thesis:
        "Hard moisture-flux conservation constraints inside diffusion downscalers eliminate unphysical precipitation spikes while preserving orographic sharpness.",
      methodology:
        "Residual latent diffusion augmented with a differentiable column-integrated water-budget projection step.",
      findings: [
        "Reduces 99th-percentile extreme rainfall bias by 34% across out-of-distribution mountain stations.",
        "Enforces <0.1% basin-wide mass-conservation error versus 7.8% in unconstrained UNet-GAN baselines.",
        "Runs 850x faster than dynamical WRF regional climate simulations.",
      ],
      limitations: [
        "Assumes stationary land-cover roughness parameters across multi-decadal warming projections.",
        "Evaluated only in mid-latitude high-relief basins; tropical convective regimes remain untested.",
      ],
    },
    sections: [
      {
        id: "sec-1",
        heading: "1. The Mass-Conservation Gap in Generative Downscaling",
        pageRange: "pp. 1–4",
        content:
          "Machine learning downscalers excel at recovering fine spatial texture from 1-degree GCM outputs, yet unconstrained stochastic sampling frequently injects spurious water mass when resolving steep mountain gradients.",
      },
      {
        id: "sec-2",
        heading: "2. Differentiable Moisture-Budget Projection",
        pageRange: "pp. 5–8",
        content:
          "At each reverse diffusion step, predicted 4 km precipitation fields are projected onto the affine subspace satisfying coarse-cell column water conservation weighted by elevation-aware orographic priors.",
      },
      {
        id: "sec-3",
        heading: "3. Alpine & Andean Basin Validation",
        pageRange: "pp. 9–12",
        content:
          "Compared against 1985–2022 rain-gauge networks, constrained diffusion outperformed quantile-mapping and unconstrained GANs on both continuous ranked probability score (CRPS 0.41 vs 0.56) and extreme event timing.",
      },
    ],
    references: [
      "Mardani et al. (2024) — Residual Corrective Diffusion Modeling for Km-scale Atmospheric Downscaling",
      "Maraun & Widmann (2018) — Statistical Downscaling and Bias Correction for Climate Research",
    ],
    bibtex: `@article{morales2025downscaling,
  title={Physics-Constrained Neural Downscaling of Extreme Precipitation Over Complex Terrain},
  author={Morales, E. and Vance, J. and Lindholm, K.},
  journal={Nature Climate Change},
  year={2025}
}`,
    comparison: {
      researchQuestion: "Can differentiable conservation layers stabilize extreme rainfall downscaling?",
      methodology: "Latent diffusion with affine water-budget projection layer",
      datasets: "ERA5-Land, CMIP6 GCMs, Alpine & Andean gauge networks (1985–2022)",
      keyResults: "34% lower P99 precipitation bias; <0.1% mass conservation error",
      strengths: "Guaranteed physical conservation; strong out-of-sample gauge validation",
      limitations: "Static land-cover assumption; untested on tropical deep convection",
      reproducibility: "Basin benchmarks & projection layer code released",
    },
  },
  {
    id: "paper-citation-hallucination-2024",
    title:
      "Auditing Claim-Evidence Entailment in Automated Literature Synthesis Pipelines",
    shortTitle: "Claim-Evidence Auditing (2024)",
    authors: ["N. Patel", "C. Bergstrom", "Y. Zhou"],
    year: 2024,
    venue: "ACL 2024",
    domain: "Machine Learning",
    doi: "10.18653/v1/2024.acl-long.418",
    arxivId: "2404.11803",
    pages: 16,
    chunkCount: 74,
    parsingModel: "CiteCheck-NLI",
    processingStatus: "Indexed",
    isDemoData: true,
    citationCount: 93,
    status: "Reviewed",
    progress: 100,
    starred: true,
    addedAt: "2 weeks ago",
    tags: ["Citation Grounding", "Hallucination", "NLI", "Scholarly NLP"],
    abstract:
      "Retrieval-augmented research assistants frequently attach plausible-looking citations to unsupported quantitative extrapolations. We present CiteCheck-24, a diagnostic corpus of 4,800 claim-passage pairs annotated by domain PhDs for subtle hedging distortion, denominator swaps, and cherry-picked subgroup findings. We show that sentence-level entailment verifiers miss 31% of cross-paragraph misattributions unless table footnotes are jointly indexed.",
    summary: {
      thesis:
        "Surface-level citation presence does not guarantee fidelity; accurate academic verification requires indexing table footnotes and experimental scope qualifiers.",
      methodology:
        "Annotation taxonomy of 5 scholarly distortion modes + joint text-and-table natural language inference verifier.",
      findings: [
        "22% of LLM-generated literature reviews exhibited scope overgeneralization (omitting sample-size or population bounds).",
        "Jointly indexing table footnotes reduced verification false positives by 31%.",
        "Providing exact section-anchored snippets improved human reviewer agreement from κ=0.61 to κ=0.84.",
      ],
      limitations: [
        "Annotation effort concentrated in biomedicine and NLP; theoretical proofs not included.",
        "Human evaluation timing metrics measured under controlled reading tasks rather than longitudinal workflows.",
      ],
    },
    sections: [
      {
        id: "sec-1",
        heading: "1. Taxonomy of Subtle Citation Distortion",
        pageRange: "pp. 1–5",
        content:
          "Unlike fabricated DOIs, subtle citation distortion preserves real paper titles while altering confidence bounds, dropping cohort exclusions, or inverting causal framing. Our five-category taxonomy captures scope widening, metric conflation, negated hedging, secondary attribution, and baseline mismatch.",
      },
      {
        id: "sec-2",
        heading: "2. CiteCheck-24 Corpus Construction",
        pageRange: "pp. 6–10",
        content:
          "Twelve doctoral annotators audited 600 synthesis paragraphs generated across four retrieval architectures, linking each sentence to its target PDF page, paragraph, and table footnote.",
      },
      {
        id: "sec-3",
        heading: "3. Joint Passage-Footnote Verification",
        pageRange: "pp. 11–16",
        content:
          "Verifiers conditioned only on body paragraphs fail when crucial cohort exclusions appear in table footnotes or supplementary appendices. Indexing footnote graphs recovers 31% of missed contradictions.",
      },
    ],
    references: [
      "Wadden et al. (2020) — Fact or Fiction: Verifying Scientific Claims (SciFact)",
      "Gao et al. (2023) — Enabling Large Language Models to Generate Text with Citations",
    ],
    bibtex: `@inproceedings{patel2024citecheck,
  title={Auditing Claim-Evidence Entailment in Automated Literature Synthesis Pipelines},
  author={Patel, N. and Bergstrom, C. and Zhou, Y.},
  booktitle={Proceedings of the Annual Meeting of the Association for Computational Linguistics (ACL)},
  year={2024}
}`,
    comparison: {
      researchQuestion: "Why do citation verifiers miss subtle scholarly distortions in LLM reviews?",
      methodology: "PhD-annotated 5-mode distortion taxonomy + passage-footnote NLI verifier",
      datasets: "CiteCheck-24 (4,800 claim-passage pairs across biomedicine & NLP)",
      keyResults: "31% drop in verification false positives; κ=0.84 reviewer agreement",
      strengths: "Directly addresses real-world footnote and scope omission pitfalls",
      limitations: "Excludes formal mathematical proofs; focused on English empirical studies",
      reproducibility: "CiteCheck-24 dataset & taxonomy schema available on HuggingFace",
    },
  },
  {
    id: "paper-hci-reading-workbench-2024",
    title:
      "Designing Scholarly Reading Interfaces for Cross-Document Triangulation",
    shortTitle: "Cross-Document Reading UI (2024)",
    authors: ["D. Alvarez", "M. Lindstrom"],
    year: 2024,
    venue: "ACM CHI 2024",
    domain: "Human-Computer Interaction",
    doi: "10.1145/3613904.3642190",
    pages: 15,
    chunkCount: 57,
    parsingModel: "LayoutGraph-v2",
    processingStatus: "Indexed",
    isDemoData: true,
    citationCount: 52,
    status: "Reviewed",
    progress: 100,
    starred: false,
    addedAt: "3 weeks ago",
    tags: ["Scholarly HCI", "Sensemaking", "Annotation", "Literature Review"],
    abstract:
      "Researchers conducting systematic reviews spend over 40% of reading time switching between PDF tabs and external note spreadsheets. Through a contextual inquiry with 28 faculty and doctoral researchers, we identify four triangulation bottlenecks and evaluate a split-pane workbench linking inline highlights to structured comparison matrices. Participants synthesized conflicting study findings 29% faster without increasing perceived cognitive load.",
    summary: {
      thesis:
        "Tightly coupling inline PDF margin notes with structured cross-paper attribute matrices eliminates costly tab-switching during literature triangulation.",
      methodology:
        "Mixed-methods contextual inquiry (N=28) followed by controlled within-subjects synthesis study.",
      findings: [
        "Tab-switching between PDFs and spreadsheets accounted for 41% of observed task interruptions.",
        "Inline-to-matrix note linking cut synthesis time by 29% (p < 0.01).",
        "Scholars preferred restrained visual density and serif body typography over chat-first layouts.",
      ],
      limitations: [
        "Controlled evaluation used 6-paper clusters; long-term 100-paper dissertation workflows require further field trials.",
      ],
    },
    sections: [
      {
        id: "sec-1",
        heading: "1. Triangulation Bottlenecks in Academic Reading",
        pageRange: "pp. 1–7",
        content:
          "Existing reference managers excel at bibliographic storage yet offer minimal support for comparing experimental protocols across studies simultaneously.",
      },
      {
        id: "sec-2",
        heading: "2. Workbench Design Principles",
        pageRange: "pp. 8–15",
        content:
          "Three principles emerged: persistent section outlines, zero-friction citation provenance on every note, and calm visual contrast prioritizing typographic legibility.",
      },
    ],
    references: [
      "Head et al. (2021) — Augmenting Scientific Papers with Just-in-Time, Position-Sensitive Definitions (ScholarPhi)",
      "Pirolli & Card (2005) — The Sensemaking Process and Leverage Points for Analyst Technology",
    ],
    bibtex: `@inproceedings{alvarez2024triangulation,
  title={Designing Scholarly Reading Interfaces for Cross-Document Triangulation},
  author={Alvarez, D. and Lindstrom, M.},
  booktitle={Proceedings of the ACM CHI Conference on Human Factors in Computing Systems},
  year={2024}
}`,
    comparison: {
      researchQuestion: "How do split-pane reading workbenches affect multi-paper synthesis speed?",
      methodology: "Contextual inquiry (N=28) + controlled within-subjects comparison study",
      datasets: "28 academic researchers; 6-paper triangulation tasks",
      keyResults: "29% faster cross-study synthesis; 41% reduction in context-switching overhead",
      strengths: "Actionable UI guidelines grounded in real doctoral reading workflows",
      limitations: "Short-session lab evaluation with 6-paper corpora",
      reproducibility: "Interview protocol and task rubric archived in ACM DL",
    },
  },
  {
    id: "paper-kv-cache-systems-2025",
    title:
      "Tiered CXL Memory Pooling for Multi-Tenant LLM Serving Workloads",
    shortTitle: "Tiered CXL Memory Pooling (2025)",
    authors: ["T. Nguyen", "B. Hoffman", "P. Reddy"],
    year: 2025,
    venue: "SOSP 2025",
    domain: "Distributed Systems",
    doi: "10.1145/3694715.3695981",
    pages: 16,
    chunkCount: 68,
    parsingModel: "SciParse-Pro",
    processingStatus: "Processing",
    isDemoData: true,
    citationCount: 29,
    status: "To Read",
    progress: 12,
    starred: false,
    addedAt: "3 weeks ago",
    tags: ["LLM Serving", "CXL", "KV-Cache", "Systems"],
    abstract:
      "Prefix-heavy document analysis workloads exhaust HBM capacity rapidly due to redundant key-value cache retention across concurrent sessions. We design StratumKV, a tiered memory manager offloading cold context prefixes over CXL 3.0 fabric with predictive prefetching tied to scheduler queue position, sustaining 94% of all-HBM throughput at 38% lower hardware cost.",
    summary: {
      thesis:
        "Queue-aware CXL prefix prefetching masks remote memory latency for shared-document LLM inference workloads.",
      methodology:
        "Two-tier HBM/CXL page allocator with scheduler-synchronized DMA prefetching.",
      findings: [
        "Sustains 94% of native HBM token-generation throughput under 8x tenant concurrency.",
        "Cuts tail time-to-first-token (P99 TTFT) by 52% compared to NVMe swap offloading.",
      ],
      limitations: [
        "Requires CXL 3.0 switch hardware support for cross-node cache-coherent pooling.",
      ],
    },
    sections: [
      {
        id: "sec-1",
        heading: "1. Prefix Bottlenecks in Document Workloads",
        pageRange: "pp. 1–7",
        content:
          "When teams query shared PDFs concurrently, KV caches become memory-bound before arithmetic units saturate.",
      },
      {
        id: "sec-2",
        heading: "2. Scheduler-Driven Prefetching",
        pageRange: "pp. 8–16",
        content:
          "StratumKV peeks two scheduling slots ahead to warm cold document prefixes from pooled CXL memory back into HBM before decode steps fire.",
      },
    ],
    references: [
      "Kwon et al. (2023) — Efficient Memory Management for Large Language Model Serving with PagedAttention",
    ],
    bibtex: `@inproceedings{nguyen2025stratumkv,
  title={Tiered CXL Memory Pooling for Multi-Tenant LLM Serving Workloads},
  author={Nguyen, T. and Hoffman, B. and Reddy, P.},
  booktitle={Proceedings of the ACM Symposium on Operating Systems Principles (SOSP)},
  year={2025}
}`,
    comparison: {
      researchQuestion: "Can CXL memory pooling replace expensive HBM expansion for shared KV caches?",
      methodology: "Queue-aware HBM/CXL page allocator with predictive DMA prefetch",
      datasets: "Multi-tenant academic PDF QA traces (64k prefix lengths)",
      keyResults: "94% HBM throughput retained; 52% lower P99 TTFT vs NVMe swap",
      strengths: "Realistic multi-tenant concurrency evaluation; zero accuracy loss",
      limitations: "Hardware dependency on CXL 3.0 fabric switches",
      reproducibility: "Simulator trace generator open-sourced",
    },
  },
  {
    id: "paper-clinical-uncertainty-2024",
    title:
      "Conformal Calibration of Multimodal Radiology Report Generators Under Distribution Shift",
    shortTitle: "Conformal Radiology Calibration (2024)",
    authors: ["F. Al-Mansoor", "G. Weiss", "I. Cho"],
    year: 2024,
    venue: "NEJM AI",
    domain: "Computational Biology",
    doi: "10.1056/AIoa2400182",
    pages: 13,
    chunkCount: 54,
    parsingModel: "ChemOCR-Parser",
    processingStatus: "Indexed",
    isDemoData: true,
    citationCount: 77,
    status: "To Read",
    progress: 0,
    starred: false,
    addedAt: "1 month ago",
    tags: ["Clinical AI", "Conformal Prediction", "Calibration", "Safety"],
    abstract:
      "Automated chest radiograph summarizers suffer silent confidence miscalibration when deployed across scanner manufacturers unseen during training. We wrap vision-language report models in split conformal risk control, abstaining selectively on uncertain anatomical findings and achieving guaranteed false-omission bounds across five external hospital cohorts.",
    summary: {
      thesis:
        "Split conformal abstention turns opaque multimodal clinical drafts into risk-bounded decision aids across shifted hospital scanners.",
      methodology:
        "Token-level claim decomposition paired with weighted conformal risk control calibrated on site-shift embeddings.",
      findings: [
        "Guarantees <2.5% critical false omission rate across five external validation hospitals.",
        "Flags 14% of ambiguous findings for mandatory radiologist verification without slowing routine clearance.",
      ],
      limitations: [
        "Requires 250 labeled local calibration studies per newly onboarded hospital site.",
      ],
    },
    sections: [
      {
        id: "sec-1",
        heading: "1. Scanner Shift & Silent Failures",
        pageRange: "pp. 1–6",
        content:
          "Hospital deployment shifts alter subtle contrast profiles, inducing fluent yet miscalibrated diagnostic phrasing.",
      },
      {
        id: "sec-2",
        heading: "2. Claim-Level Conformal Risk Control",
        pageRange: "pp. 7–13",
        content:
          "Instead of gating entire reports, atomic anatomical assertions are scored individually and flagged when nonconformity exceeds calibrated hospital quantiles.",
      },
    ],
    references: ["Angelopoulos et al. (2024) — Conformal Risk Control"],
    bibtex: `@article{almansoor2024conformal,
  title={Conformal Calibration of Multimodal Radiology Report Generators Under Distribution Shift},
  author={Al-Mansoor, F. and Weiss, G. and Cho, I.},
  journal={NEJM AI},
  year={2024}
}`,
    comparison: {
      researchQuestion: "Can conformal abstention bound critical omissions across unseen hospital scanners?",
      methodology: "Atomic claim decomposition + site-weighted conformal risk control",
      datasets: "MIMIC-CXR + 5 external multi-vendor hospital validation cohorts",
      keyResults: "<2.5% critical false omission guarantee; 14% selective abstention rate",
      strengths: "Strong formal coverage guarantees across external hospital sites",
      limitations: "Needs ~250 local calibration scans per new hospital deployment",
      reproducibility: "Calibration wrapper package released (Apache-2.0)",
    },
  },
  {
    id: "paper-table-extraction-2025",
    title:
      "Layout-Graph Reconstruction for Nested Scientific Tables in Archival PDFs",
    shortTitle: "Layout-Graph Table Parsing (2025)",
    authors: ["W. Zhao", "S. Banerjee"],
    year: 2025,
    venue: "EMNLP 2025",
    domain: "Machine Learning",
    doi: "10.18653/v1/2025.emnlp-main.112",
    arxivId: "2501.09314",
    pages: 11,
    chunkCount: 44,
    parsingModel: "LayoutGraph-v2",
    processingStatus: "Indexed",
    isDemoData: true,
    citationCount: 19,
    status: "Reading",
    progress: 30,
    starred: false,
    addedAt: "1 month ago",
    tags: ["PDF Parsing", "Table Extraction", "Document AI", "Graphs"],
    abstract:
      "Merged multi-level headers and inline significance asterisks frequently break Markdown conversion of academic empirical tables. We represent table primitives as heterogeneous spatial-semantic graphs, improving exact cell-header alignment by 14.2 points on PubTables-Complex while preserving footnote linkages.",
    summary: {
      thesis:
        "Modeling merged headers and footnote superscripts as explicit graph edges resolves alignment errors common in Markdown PDF parsers.",
      methodology:
        "Vision-layout bounding box encoder with heterogeneous graph attention predicting row/col/footnote edges.",
      findings: [
        "+14.2% TEDS-Struct accuracy on multi-level spanning headers over Pix2Struct baselines.",
        "Preserves 96.1% of statistical significance footnote links (*, †, p<0.01).",
      ],
      limitations: [
        "Latency is ~180ms per dense multi-page table on CPU-only extraction pipelines.",
      ],
    },
    sections: [
      {
        id: "sec-1",
        heading: "1. Why Flat Markdown Breaks Academic Tables",
        pageRange: "pp. 1–5",
        content:
          "Empirical papers pack nested ablations, standard errors, and p-value markers into multi-span cells that flatten ambiguously in naive HTML/Markdown extraction.",
      },
      {
        id: "sec-2",
        heading: "2. Spatial-Semantic Footnote Linking",
        pageRange: "pp. 6–11",
        content:
          "Our graph formulation pairs cell bounding boxes directly with superscript glyph anchors and bottom-of-table legend tokens.",
      },
    ],
    references: [
      "Smock et al. (2022) — PubTables-1M: Towards Comprehensive Table Extraction from Unstructured Documents",
    ],
    bibtex: `@inproceedings{zhao2025layoutgraph,
  title={Layout-Graph Reconstruction for Nested Scientific Tables in Archival PDFs},
  author={Zhao, W. and Banerjee, S.},
  booktitle={Proceedings of EMNLP},
  year={2025}
}`,
    comparison: {
      researchQuestion: "Can heterogeneous spatial graphs fix nested header and footnote errors in PDF tables?",
      methodology: "Spatial-semantic graph attention over cell bounding boxes and superscripts",
      datasets: "PubTables-1M, PubTables-Complex, FinTabNet-Sci",
      keyResults: "+14.2 TEDS-Struct improvement; 96.1% footnote-anchor accuracy",
      strengths: "Directly pairs table numbers with significance footnotes",
      limitations: "Higher CPU latency (180ms/table) on multi-page appendices",
      reproducibility: "Pretrained ONNX model and PubTables-Complex split available",
    },
  },
];

export const INITIAL_ANNOTATIONS: PaperAnnotation[] = [
  {
    id: "ann-1",
    paperId: "paper-sparse-routing-2025",
    sectionId: "sec-2",
    sectionLabel: "§2. Routing Architecture",
    quote:
      "Top-k selection retains 28% of blocks at full token resolution, while the remaining 72% are pooled into single-vector section summaries.",
    note: "Verify whether 28% retention cap still holds for dense methodology appendices with >8 tables.",
    color: "crimson",
    createdAt: "Yesterday, 16:40",
  },
  {
    id: "ann-2",
    paperId: "paper-sparse-routing-2025",
    sectionId: "sec-3",
    sectionLabel: "§3. Empirical Evaluation",
    quote:
      "Ablating layout type features reduced table-grounded question accuracy by 6.4 percentage points.",
    note: "Strong synergy with Zhao & Banerjee (2025) graph-based table extraction.",
    color: "amber",
    createdAt: "2 days ago",
  },
  {
    id: "ann-3",
    paperId: "paper-citation-hallucination-2024",
    sectionId: "sec-3",
    sectionLabel: "§3. Joint Verification",
    quote:
      "Verifiers conditioned only on body paragraphs fail when crucial cohort exclusions appear in table footnotes.",
    note: "Key design requirement for our Literature Synthesis assistant's footnote grounding.",
    color: "crimson",
    createdAt: "Last week",
  },
  {
    id: "ann-4",
    paperId: "paper-protein-diffusion-2024",
    sectionId: "sec-2",
    sectionLabel: "§2. SE(3) Conditioning",
    quote:
      "PocketDiff-SE3 encodes a five-frame conformational summary extracted via TICA from short MD runs.",
    note: "Check compute cost trade-off: 14 GPU hrs per target scaffold before diffusion sampling.",
    color: "slate",
    createdAt: "5 days ago",
  },
];

export const INITIAL_ASSISTANT_THREADS: AssistantThread[] = [
  {
    id: "thread-grounding",
    title: "Cross-paper evidence & table grounding",
    updatedAt: "Today, 14:15",
    scopedPaperIds: [
      "paper-sparse-routing-2025",
      "paper-citation-hallucination-2024",
      "paper-table-extraction-2025",
    ],
    messages: [
      {
        id: "m-1",
        role: "user",
        content:
          "How do these three papers complement each other for building an accurate scientific PDF question-answering pipeline?",
        timestamp: "14:12",
      },
      {
        id: "m-2",
        role: "assistant",
        timestamp: "14:12",
        content:
          "Together, the three selected demo papers address complementary bottlenecks along an end-to-end scholarly retrieval pipeline:\n\n1. **Ingestion & Table Fidelity:** Zhao & Banerjee (2025) resolve structural loss during PDF parsing by modeling multi-span headers and significance footnotes as spatial-semantic graphs, preserving 96.1% of footnote anchors.\n2. **Scalable Context Routing:** Takahashi et al. (2025) exploit those layout cues during inference via Adaptive Token Routing, keeping 28% of high-salience regions (tables, equations, headings) at full token resolution while compressing narrative blocks—cutting latency by 41%.\n3. **Claim Verification:** Patel et al. (2024) show that downstream verification still drops 31% of subtle misattributions unless table footnotes remain jointly indexed with body paragraphs.\n\n**Synthesis gap:** None of the three studies test end-to-end error propagation when noisy archival OCR degrades both layout-graph edges and token routing weights simultaneously.",
        citations: [
          {
            paperId: "paper-table-extraction-2025",
            paperShortTitle: "Layout-Graph Table Parsing (2025)",
            sectionLabel: "§2. Spatial-Semantic Linking",
            pageLabel: "p. 7",
            snippet: "Preserves 96.1% of statistical significance footnote links.",
          },
          {
            paperId: "paper-sparse-routing-2025",
            paperShortTitle: "Adaptive Token Routing (2025)",
            sectionLabel: "§3. Empirical Evaluation",
            pageLabel: "p. 9",
            snippet:
              "Ablating layout type features reduced table-grounded question accuracy by 6.4 percentage points.",
          },
          {
            paperId: "paper-citation-hallucination-2024",
            paperShortTitle: "Claim-Evidence Auditing (2024)",
            sectionLabel: "§3. Joint Verification",
            pageLabel: "p. 12",
            snippet:
              "Jointly indexing table footnotes reduced verification false positives by 31%.",
          },
        ],
      },
    ],
  },
  {
    id: "thread-diffusion",
    title: "Diffusion constraints in science domains",
    updatedAt: "Yesterday",
    scopedPaperIds: [
      "paper-protein-diffusion-2024",
      "paper-climate-downscaling-2025",
    ],
    messages: [
      {
        id: "m-3",
        role: "user",
        content:
          "Compare how physical or structural constraints are enforced in PocketDiff-SE3 vs the climate downscaling model.",
        timestamp: "Yesterday",
      },
      {
        id: "m-4",
        role: "assistant",
        timestamp: "Yesterday",
        content:
          "Both demo papers curb unconstrained generative drift by embedding domain symmetries directly into the reverse diffusion process, though at different levels:\n\n• **Geometric & Ensemble Constraints (Computational Biology):** Subramanian et al. (2024) enforce SE(3) rotational/translational equivariance in point attention and condition denoising on 5-frame TICA MD ensembles so pockets do not collapse outside static crystal states.\n• **Conservation Subspace Projection (Climate Systems):** Morales et al. (2025) apply an explicit differentiable column water-budget projection at every reverse diffusion step, holding basin-wide mass error below 0.1% and lowering 99th-percentile extreme rainfall bias by 34%.",
        citations: [
          {
            paperId: "paper-protein-diffusion-2024",
            paperShortTitle: "Equivariant Allosteric Design (2024)",
            sectionLabel: "§2. SE(3) Ensemble Conditioning",
            pageLabel: "p. 6",
            snippet: "Encodes a five-frame conformational summary extracted via TICA.",
          },
          {
            paperId: "paper-climate-downscaling-2025",
            paperShortTitle: "Physics-Constrained Downscaling (2025)",
            sectionLabel: "§2. Moisture-Budget Projection",
            pageLabel: "p. 6",
            snippet:
              "Projected onto the affine subspace satisfying coarse-cell column water conservation.",
          },
        ],
      },
    ],
  },
];

export const INITIAL_KNOWLEDGE_NODES: KnowledgeNode[] = [
  {
    id: "node-sparse-attn",
    label: "Adaptive Token Routing",
    category: "Method",
    description:
      "Differentiable top-k block retention conditioned on document layout metadata and query salience.",
    paperIds: ["paper-sparse-routing-2025", "paper-kv-cache-systems-2025"],
    x: 24,
    y: 26,
    synthesisNote:
      "Bridges algorithmic attention compression with tiered KV-cache memory management for shared scientific PDFs.",
  },
  {
    id: "node-layout-graphs",
    label: "Layout-Graph Parsing",
    category: "Method",
    description:
      "Representing PDF tables, merged headers, and footnote superscripts as explicit spatial-semantic graphs.",
    paperIds: ["paper-table-extraction-2025", "paper-sparse-routing-2025"],
    x: 50,
    y: 18,
    synthesisNote:
      "Upstream layout extraction directly drives the +6.4% table QA accuracy observed in layout-aware routing.",
  },
  {
    id: "node-citation-grounding",
    label: "Footnote Verification",
    category: "Finding",
    description:
      "Jointly indexing body claims and table footnotes cuts subtle scholarly misattribution by 31%.",
    paperIds: [
      "paper-citation-hallucination-2024",
      "paper-table-extraction-2025",
      "paper-hci-reading-workbench-2024",
    ],
    x: 75,
    y: 30,
    synthesisNote:
      "Core requirement connecting NLP entailment verification with HCI triangulation interfaces.",
  },
  {
    id: "node-triangulation-ui",
    label: "Cross-Doc Synthesis",
    category: "Domain",
    description:
      "Split-pane scholarly workbenches linking inline highlights to structured evidence matrices.",
    paperIds: [
      "paper-hci-reading-workbench-2024",
      "paper-citation-hallucination-2024",
    ],
    x: 73,
    y: 66,
    synthesisNote:
      "Reduces context switching by 41% and accelerates resolution of conflicting quantitative findings.",
  },
  {
    id: "node-constrained-diffusion",
    label: "Constrained Diffusion",
    category: "Method",
    description:
      "Embedding equivariance or physical conservation projections directly inside reverse diffusion sampling.",
    paperIds: [
      "paper-protein-diffusion-2024",
      "paper-climate-downscaling-2025",
    ],
    x: 22,
    y: 70,
    synthesisNote:
      "Shared methodological pattern across structural biology (SE(3)) and climate downscaling (mass conservation).",
  },
  {
    id: "node-conformal-safety",
    label: "Conformal Risk Control",
    category: "Finding",
    description:
      "Calibrated selective abstention bounding false-omission rates under clinical distribution shift.",
    paperIds: [
      "paper-clinical-uncertainty-2024",
      "paper-citation-hallucination-2024",
    ],
    x: 48,
    y: 52,
    synthesisNote:
      "Claim-level uncertainty thresholds provide an auditable bridge between clinical AI safety and citation entailment.",
  },
  {
    id: "node-citecheck-dataset",
    label: "CiteCheck-24 / QASPER",
    category: "Dataset",
    description:
      "Benchmark corpora pairing scientific questions and claims with page-level and footnote-level ground truth.",
    paperIds: [
      "paper-citation-hallucination-2024",
      "paper-sparse-routing-2025",
    ],
    x: 49,
    y: 82,
    synthesisNote:
      "Primary evaluation benchmarks for retrieval recall and distortion auditing across STEM papers.",
  },
];

export const INITIAL_KNOWLEDGE_EDGES: KnowledgeEdge[] = [
  {
    id: "e1",
    source: "node-layout-graphs",
    target: "node-sparse-attn",
    relation: "feeds layout priors",
  },
  {
    id: "e2",
    source: "node-layout-graphs",
    target: "node-citation-grounding",
    relation: "preserves footnotes",
  },
  {
    id: "e3",
    source: "node-citation-grounding",
    target: "node-triangulation-ui",
    relation: "grounds matrix cells",
  },
  {
    id: "e4",
    source: "node-citation-grounding",
    target: "node-conformal-safety",
    relation: "shares claim audit",
  },
  {
    id: "e5",
    source: "node-sparse-attn",
    target: "node-citecheck-dataset",
    relation: "evaluated on",
  },
  {
    id: "e6",
    source: "node-citation-grounding",
    target: "node-citecheck-dataset",
    relation: "benchmarked via",
  },
  {
    id: "e7",
    source: "node-conformal-safety",
    target: "node-constrained-diffusion",
    relation: "bounds generative risk",
  },
];

export const INITIAL_ACTIVITY: ActivityEntry[] = [
  {
    id: "act-1",
    type: "note",
    title: "Added highlight note in §2. Routing Architecture",
    detail: "Flagged 28% block retention threshold for multi-table appendices",
    timestamp: "Yesterday, 16:40",
    paperId: "paper-sparse-routing-2025",
  },
  {
    id: "act-2",
    type: "comparison",
    title: "Saved comparison brief: Scientific PDF Grounding",
    detail: "Compared Takahashi (2025), Patel (2024), and Zhao (2025)",
    timestamp: "2 days ago",
    paperId: "paper-citation-hallucination-2024",
  },
  {
    id: "act-3",
    type: "review",
    title: "Marked Equivariant Allosteric Design as Reviewed",
    detail: "Completed 100% reading pass and exported BibTeX entry",
    timestamp: "5 days ago",
    paperId: "paper-protein-diffusion-2024",
  },
  {
    id: "act-4",
    type: "upload",
    title: "Indexed Physics-Constrained Neural Downscaling",
    detail: "Extracted 12 pages, 3 sections, and conservation equations",
    timestamp: "1 week ago",
    paperId: "paper-climate-downscaling-2025",
  },
];

export const INITIAL_SETTINGS: WorkspaceSettings = {
  researcherName: "Dr. Elena Vance",
  institution: "Center for Scientific Computing",
  discipline: "Applied Machine Learning & Earth Systems",
  orcid: "0000-0002-4819-7304",
  synthesisTone: "Concise Academic",
  strictCitationGrounding: true,
  autoExtractTables: true,
  autoGenerateBrief: true,
  defaultCitationStyle: "BibTeX",
  includeAbstractInExport: false,
  compactSidebarDefault: false,
};
