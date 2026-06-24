# HH AI Job Search Ops

A public case study showing how a job search on HH.ru can be organized as an AI Operations workflow: vacancy collection, scoring, tracking, market analytics, cover letter drafts, and quality review before applying.

The repository contains only synthetic examples. It does not include personal data, real resume links, cookies, tokens, browser sessions, raw exports, or automated external actions.

## What It Demonstrates

- explainable rule-based vacancy scoring;
- an operational funnel: `search -> parse -> score -> review -> draft -> manual approval`;
- a multi-agent process configuration;
- prompt templates for scoring, cover letters, reply analysis, and quality review;
- demo data and scripts that can be run locally;
- privacy and safety rules for turning private automation work into a public portfolio case.

## Quick Start

Requires Node.js 20+.

```bash
npm run check
```

Individual commands:

```bash
npm run score
npm run report
npm run dashboard
```

Generated demo artifacts:

- `examples/sample_scoring_output.json`
- `examples/sample_apply_report.md`
- `examples/sample_dashboard.html`

## Scope

This is not a production mass-application bot. The public version intentionally excludes live authorization, browser profile data, site bypass logic, real employer contacts, real resumes, account IDs, and final submit automation.

The core idea is simple: the agent acts as an operations layer over a job market funnel. It structures data, explains recommendations, drafts materials, and leaves final external actions to a human.
