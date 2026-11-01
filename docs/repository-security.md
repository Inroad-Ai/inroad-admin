# Repository security setup

The repository files provide checks, but GitHub settings enforce them. A repo
owner must complete this checklist before the first feature pull request:

- Make the repository private and restrict write access to the two approved
  core engineers.
- Add a second real approved core engineer to `.github/CODEOWNERS`; its first
  verified owner mirrors `inroad-web`.
- Add a ruleset for `main` and `staging`: pull request required, one approving
  CODEOWNER review, stale approvals dismissed, linear history, signed commits,
  no force pushes, no branch deletion, and no direct push.
- Require `branch-flow`, the trusted-workflow `malware-scan` check, CI's
  malware and `gitleaks` checks, `frontend`, `tokens-drift`, and `audit`
  before merge. Use distinct check names in the ruleset so both malware
  protections are selected.
- Enable GitHub secret scanning and push protection.
- Add `TOKENS_DRIFT_TOKEN`: a read-only fine-grained token that can read only
  `Inroad-Ai/inroad-web` contents.
- Restrict GitHub Actions to the pinned actions used in workflow files and set
  the default `GITHUB_TOKEN` permission to read-only.

These settings cannot be committed as source files and are intentionally not
automated with an administrator token.
