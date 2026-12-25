# Retrospective

## What worked

- Keeping the cost engine in `shared/` gave frontend and tests one calculation source.
- Explicit catalog statuses and source URLs made unverified prices visible instead of silently estimated.
- Stage-based optimization made each savings mechanism independently testable.
- Browser-only workload storage established a simple privacy-friendly default.

## What did not work

- Catalog maintenance is labor-intensive because model names and pricing pages can change.
- The initial product mixes public pricing assumptions with a configured discount scenario, so users need clear labels to avoid treating it as a provider quote.
- Authentication was added before a complete account/workspace data model, limiting persistence beyond the session.

## Key decisions

- Do not recommend unpriced or TODO models.
- Keep routing and downgrade assumptions separate.
- Apply caching, batch, and committed-capacity discounts in a documented order.
- Keep workload drafts out of the API.

## Next iteration

- Establish a timestamped catalog verification workflow.
- Add confidence/estimate labels to the results UI.
- Validate the example against an externally observed workload.
- Add end-to-end tests and a production database migration strategy.
- Add privacy-preserving, aggregated product analytics only after defining consent.
