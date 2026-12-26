# Shared agent working agreement

1. Read the local AGENTS.md and current project facts, architecture/ADRs, relevant code, schema, tests and issue context before editing. Verify facts; check similar work and open PRs first.
2. Follow the repository's stack, conventions, package manager and source of truth. Use the local instruction file for project-specific paths, commands, domain invariants and acceptance criteria.
3. Solve the requested scope with small reviewable changes. Make reversible decisions autonomously where authorized; clarify material ambiguity/risk. Avoid unrelated refactors, broad dependency upgrades, needless changes and duplicate work.
4. Separate product requirements from technical implementation. Preserve working user journeys and accessibility; test the actual entry point, edge cases and negative cases. Do not weaken safeguards or delete tests to get green checks.
5. Never publish credentials, private data, internal financial details or unsupported claims. Distinguish verified facts from assumptions. See SECURITY.md.
6. Build once after meaningful changes. Use RELEASE.md for CI, staged rollouts and cost control. Respect local authorization and environment boundaries.
7. Definition of Done: acceptance criteria met; diff reviewed, relevant lint/typecheck/tests/build and security/DB checks actually passed; documentation updated; exact deployment verified if released. Report concrete checks, residual risks and blockers. If a check cannot run, say so.
   
Local requirements may be stricter. Apply the security floor everywhere. Resolve contradictory project instructions explicitly; don't silently replace project-specific constraints.
