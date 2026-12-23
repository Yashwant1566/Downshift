# Cost engine tests

Run with:

```powershell
npm run test --prefix backend
npm run typecheck --prefix backend
npm run lint --prefix backend
```

`backend/tests/cost-engine.test.js` covers:

1. Catalog checked date and official source URLs for every priced model.
2. DeepSeek's unverified third model remains an unpriced TODO.
3. Current input and output token cost.
4. Cache-read and explicit cache-write token pricing.
5. No cache savings where the source has no cache price.
6. Cheapest same-provider model satisfying the selected task quality tier.
7. The 50% routing split to a small model.
8. No routing when frontier quality is required.
9. Batch pricing for only the batchable request share and no batch savings without a published rate.
10. The configured committed-capacity discount.
11. A batch no-double-count test: 100% batchable traffic at a 50% rate costs half after batching, then the Meterline 20% scenario discount is applied once.
12. Ordered end-to-end optimization stages.

All functions are deterministic and pure: they read the supplied workload/catalog/config and return numbers or structured results without network, storage, Express, or UI dependencies.
