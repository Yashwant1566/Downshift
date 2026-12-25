# Development log

## 2026-12-23

- Added a checked model catalog for OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek, and Together AI.
- Added official source metadata and a documented checked date.
- Added task-tier placements and marked unsupported DeepSeek small-tier data as TODO.

## 2026-12-24

- Built the shared cost engine with current-cost, downgrade, routing, caching, batching, and committed-discount stages.
- Added input validation and explicit handling for unpriced models and unsupported batch pricing.
- Added browser workload validation and successive cost-stack aggregation.

## 2026-12-25

- Implemented React pages for authentication, landing, workloads, and results.
- Added browser-local draft persistence.
- Implemented Express authentication routes backed by PostgreSQL.
- Added Vitest coverage for the cost engine and frontend helpers.
- Produced submission-facing architecture, test, pricing, and product documents.

## Known follow-ups

- Replace illustrative/future-looking catalog entries with a validated live-pricing refresh process.
- Persist workload plans and usage analytics only after privacy and consent decisions.
- Add end-to-end browser tests.
- Add provider API integration or signed pricing snapshots if future automation is introduced.
