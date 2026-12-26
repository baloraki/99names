# TypeScript / JavaScript profile

- Strict TS; prefer `const`, never `var`, no implicit/explicit `any` without justified interoperability boundary. Parse untrusted values as `unknown` and validate; discriminated unions for mutually exclusive states.
- Prefer braces for conditionals, guard clauses, limited nested ternaries; use `async/await` and `for...of` for sequential async operations, Promise.all only for independent operations.
- Use `as const`, `satisfies`, readonly public contracts and domain constants when useful. Use optional chaining and `??` only when their semantics match the domain; preserve zero/empty string where meaningful.
- Keep array transformations pure, avoid side effects and circular imports. Use consistent export style according to repository conventions, string interpolation where clearer.
- Handle I/O errors at owning boundaries rather than catching/rethrowing every await. Safe JSON parsing with runtime type guards. Never log secrets or PII.
