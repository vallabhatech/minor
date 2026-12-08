# Literature Review Workbench

Open `/review` from the sidebar after `npm ci` and `npm run dev`.

1. Enter a research question and search the synthetic corpus.
2. Include or exclude records and record exclusion reasons. Export the screening log.
3. Inspect the evidence matrix and export CSV.
4. Inspect candidate research gaps and follow links to the paper workspace.
5. Generate and edit a template-based Markdown review; export synthetic BibTeX separately.
6. Inspect planned TextRank/BART/T5/hybrid/RAG experiments. Metrics are intentionally unmeasured.

All data is synthetic; unparsed uploads are excluded. Review state is session-local and resets on page reload. No real scholarly retrieval, model inference, PDF parsing, factuality verification or PRISMA-compliant review is claimed. CSV values are escaped to reduce formula injection risk.

## Production integration
- FastAPI PDF parsing and chunking with page provenance.
- TextRank plus BART/T5 summarization and SBERT/FAISS retrieval.
- Scholarly discovery through a documented metadata provider; validate identifiers and provenance.
- Persist screening decisions and review drafts; deduplicate papers.
- Evaluate on fixed arXiv and PubMed splits using ROUGE, BERTScore, factuality and latency. Report only measured results.

## Verification checklist
Run `npm run lint`, `npx tsc --noEmit`, and `npm run build`. In browser, check empty and filtered searches, inclusion/exclusion counts, exclusion reasons, CSV export, source links, editable draft export and stale-draft warning, and unmeasured evaluation labels. No live API keys are required for the review demo.
