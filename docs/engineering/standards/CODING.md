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

## UI and interaction design

Required for new user-facing projects and new or materially changed views in existing projects. Apply incrementally, preserve established visual identity and working journeys; do not redesign an existing product solely to enforce this standard. Use its own design system and components; no framework or palette is mandated.

- Write direct, plain copy. Remove words the user does not need to act; use one consistent term per concept and action-specific button labels. Avoid clever section titles, decorative numbering, jargon and ornamental separators. Put optional explanations behind accessible disclosure only when useful; essential instructions remain visible.
- Remove visual noise: no gratuitous gradients, glows, pulsing indicators, decorative KPI tiles, stacked/nested card borders or colored left accents. Reserve badges and semantic colors for important states or exceptions, not routine decoration. Never rely on color alone.
- Establish hierarchy with typography, whitespace and proximity. Group related things, place controls beside their subject, and use one clear focal point and normally one filled primary action per view. Prefer a readable sans-serif or the established accessible typeface; allow comfortable line height, line length and resizing. Monospace is for code and machine-readable identifiers.
- Use obvious interaction affordances before hover; make a navigational row clickable as a whole where it has one action, with a semantic link or button. Keep secondary actions distinct and accessible. Limit lengthy lists with useful pagination or accessible expansion. Keep shareable, non-sensitive filters and tabs in the URL where appropriate; never place personal data, tokens or sensitive answers there.
- Avoid nested dialogs, surprise movement on hover, and inconsistent sibling screens. Reuse components and one consistent loading pattern where loading is needed. Review the rendered view, compare with established usable interface patterns, then remove what distracts.
- Design for mobile and accessibility from the start. Aim for WCAG 2.2 AA: meaningful labels, keyboard operation, visible focus, normal-text contrast of at least 4.5:1, reflow at 320 CSS pixels, text enlargement/spacing and adequate pointer targets. Test actual journeys on desktop and mobile, including loading, empty, error and keyboard states. Automated checks support, but do not certify, accessibility. [WCAG 2.2 quick reference](https://www.w3.org/WAI/WCAG22/quickref/).
- Build localization into new multilingual products: separate user-facing strings from logic, support stable identifiers, named placeholders, locale-sensitive formats and text expansion, and enable only complete, reviewed translations. Keep existing supported language behavior intact.
