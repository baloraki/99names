# Security and privacy baseline

- Authentication and authorization are separate. Enforce both on the server with least privilege and deny-by-default. Derive identity, roles and resource scope only from trusted, verified server state/claims. Check object ownership or tenant scope for every relevant request. Treat all client parameters, redirects and hidden UI as untrusted.
- Validate, normalize and allowlist inputs; parameterize database queries. Explicitly allowlist API response fields; never expose raw sensitive models. Apply output encoding or context-appropriate proven sanitization; do not hand-roll general HTML sanitizers.
- Keep secrets server-only and environment-specific. Never put real values in source, docs, examples, logs, fixtures or public client variables. Do not log prefixes of secrets either. Use ephemeral/scoped credentials, secret managers, rotation and revocation. Test with synthetic fixtures, never real customer records.
- Keep test, preview and production separate. Do not execute real payments, customer communications or destructive migration/test actions in production without authorization. Secure safe defaults and verify preview configuration can't silently affect production.
- Use trusted provider events/server verification, signatures, replay protection, idempotency and atomic state transitions for critical operations. Check privileges again for high-risk actions, especially after revocation or role changes.
- Audit important state changes with actor, action, target, timestamp and safe metadata; use append-only/protected logs with retention and data minimization. Structured errors without internal secrets or PII.
- Review permission changes, tenant boundaries, migrations, public endpoints, rate limits, dependency impact and abuse paths. Add negative tests against unauthorized/cross-tenant access. Never relax access controls solely to pass tests.
- Avoid collecting unnecessary personal information; document actual analytics, storage and third-party data processing. Privacy statements must match actual behavior.
- If credentials appear in docs or code, don't propagate them. Notify owner privately and recommend rotation/removal if valid.
