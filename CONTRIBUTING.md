# Contributing to Inroad Admin

`inroad-admin` is a private operations interface. Treat every change as
security-sensitive: it can eventually access data across customer accounts.

## Before opening a pull request

Run the complete local check set:

```bash
pnpm format:check
pnpm typecheck
pnpm lint
pnpm build
pnpm check-tokens
```

The Git hooks additionally run the malware scanners and prevent accidental
secret commits. Do not bypass them with `--no-verify`.

## Rules specific to this repository

- Server-only modules under `lib/api/` and `lib/auth/session.ts` must never
  be imported by a Client Component.
- Reads belong in Server Components. Future writes must use Server Actions,
  require an audit reason, and be authorized by the API.
- The API is the permission source of truth. The UI may hide unavailable
  controls but must never grant access by itself.
- `styles/tokens.css` is copied from `inroad-web`. Change it there first,
  then copy it here and run `pnpm check-tokens`.
- Do not add `NEXT_PUBLIC_` environment variables or put session tokens in
  browser storage, URLs, logs, or error messages.
- Do not add a dependency without documenting why in the pull request.

## Pull requests

Target `staging`, keep the change focused, and complete the security sections
in the pull-request template. GitHub branch rules, CODEOWNER approval, and CI
are required before merging.
