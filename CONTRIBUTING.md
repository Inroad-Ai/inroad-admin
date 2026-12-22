# Contributing to inroad-admin

Thanks for helping out. The shared rules for every Inroad repo (branch flow,
commit messages) live in
[inroad-api's guide](https://github.com/Inroad-Ai/inroad-api/blob/staging/CONTRIBUTING.md).

- Branch from `main` and open your pull request into `main`, unless a maintainer says otherwise.
- Keep each pull request to one change. Wait for one approval and a green CI run.
- This is the admin panel. Anything that touches authentication, permissions or the audit log gets an extra security review before it merges. Say so in the pull request.
- Never commit `.env` files, keys, tokens or real user data. Use made-up data in tests and screenshots.
- Sign off every commit (`git commit -s`). That is the
  [Developer Certificate of Origin](https://developercertificate.org): you wrote the change or have the right to submit it under this repo's license.
- Report vulnerabilities privately. See [SECURITY.md](SECURITY.md).
- This project follows the [Code of Conduct](CODE_OF_CONDUCT.md).
