# Inroad Admin rules

This is the private operations frontend for Inroad. It follows the canonical
rules in `../inroad-docs/CLAUDE.md` and the Phase 0 security plan.

- This application is UI only. It calls only the admin deployment of
  `inroad-api`; it never queries a database or another Inroad service.
- Keep the admin session in its HttpOnly cookie. Browser JavaScript must never
  receive, read, persist, or forward the session token.
- API reads run in Server Components and writes in Server Actions/route
  handlers. Client components must not import `lib/api/*` or `lib/auth/session`.
- `styles/tokens.css` must remain byte-identical to `inroad-web`; use copied
  `components/ui` primitives rather than creating a second design system.
- Do not add a dependency, build-script allow-list entry, or security-header
  exception without CODEOWNERS review.
- Follow `docs/admin-ui.md` for page anatomy, tables, charts and states. New
  statuses go in `components/ui/StatusBadge.tsx`; new time charts use
  `components/ui/charts/TimeChart.tsx`.
