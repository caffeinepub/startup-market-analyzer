# Startup Market Analyzer

## Current State
Project scaffolding exists (React frontend + Motoko backend shell), but:
- No `App.tsx` or any application-level component
- No backend Motoko code generated
- Build fails due to missing `App` module and `backend` bindings

## Requested Changes (Diff)

### Add
- Startup analysis form: collect startup name, industry, description, target market, business model, stage
- Market validation engine: TAM/SAM/SOM sizing logic, SWOT analysis, viability score
- Roadmap generator: milestone-based roadmap (idea → MVP → launch → scale) with time estimates
- Suggestions engine: recommendations based on industry and stage
- PDF export: generate downloadable PDF report containing the full analysis
- Saved analyses: store past analyses tied to user session (anonymous by default)

### Modify
- Nothing (greenfield)

### Remove
- Nothing

## Implementation Plan
1. Backend (Motoko): data types for StartupInput, AnalysisResult, Roadmap, Suggestion; functions: submitAnalysis, getAnalysis, listAnalyses, deleteAnalysis
2. Frontend: multi-step form → analysis result view → PDF download
3. PDF generation: client-side using jsPDF, generating a structured report
