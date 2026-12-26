# React / Next.js profile

- Read the docs for the installed version; App Router and older Pages Router differ. Follow current project routing, localization, SEO, UI primitives and design tokens.
- Server by default; keep client boundaries narrow when hooks/interactivity require them. Server Components may render Client Components, but must not invoke browser-only APIs; Client Components may not import server-only modules or secrets.
- Derived state should be calculated, not synchronized via unnecessary effects. Avoid premature memoization; use measured performance and stable references where justified.
- Prefer composition/context when prop drilling causes real complexity. Avoid gratuitous global state libraries; stable list keys for changing lists.
- Semantic controls, alt text (empty when decorative), keyboard/focus, accessible validation and loading/error/empty states; use native validation unless custom behavior warrants replacing it.
- Treat dangerouslySetInnerHTML and untrusted markup as high risk: proven contextual sanitization when necessary, never just a homemade escape function for arbitrary HTML.
- Maintain the project's canonical URLs, sitemap, robots, hreflang, accessibility and PWA behavior. Verify HTML and effects in the actual deployed environment.
