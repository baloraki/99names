# Coding standards (technology-neutral)

| Rule | Practical intent |
|---|---|
| Strong contracts and validation | Validate untrusted data at every trust boundary; use explicit types and meaningful names. |
| Readable control flow | Prefer guard clauses and small functions over deeply nested decisions and clever shorthand. |
| Explicit units and state | Document units; avoid ambiguous values, impossible states and magic flags. Use exact decimal/minor units when dealing with money. |
| Separation of concerns | Keep UI, transport, business logic and persistence separated according to the existing architecture. Favor pure functions for calculations/state transitions, isolate I/O. |
| Error handling | Handle failures at the boundary where they can be meaningfully translated, retried or reported. Never silently swallow an error or create a false success. |
| API contracts | Validate requests and return predictable error responses; use HTTP methods with their correct semantics (POST creation/action, PATCH partial update, PUT full replacement). |
| Safe data evolution | Version changes in migrations/contracts, prefer additive changes, review backfills, constraints, indexes, compatibility and rollback. |
| Concurrency | Make state changes atomic when needed; protect retried/event-driven operations with idempotency and verify stale/concurrent actions. |
| Performance | Paginate large lists, avoid N+1, filter on server, measure before tuning; understand cache invalidation. |
| Dependencies | Prefer established project dependencies and native APIs. Justify new libraries; check security, maintenance and cost. |
| Accessibility | Use native semantic elements, keyboard support, meaningful labels, focus and error states; add appropriate ARIA only where necessary. |
| Tests | Test behavior and failure modes; add regression coverage for defects; use synthetic data. Do not delete or weaken meaningful tests. |
| Docs | Update affected factsheet, README, ADR or config example; document decisions and real behavior rather than aspirational architecture. |
| Maintainability | Delete obsolete code intentionally; avoid giant mixed refactors. Link actionable TODOs to a ticket when the project uses tracking. |

Apply relevant language/framework profiles; they do not prescribe an unrelated framework to a project.
