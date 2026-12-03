<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/inroad-logo-dark.png">
    <img alt="Inroad" src=".github/assets/inroad-logo-light.png" height="56">
  </picture>
</p>

<h3 align="center">inroad-admin</h3>

<p align="center">
  The admin panel for Inroad maintainers.
</p>

<p align="center">
  <a href="https://github.com/Inroad-Ai/inroad-docs">Docs</a> ·
  <a href="https://github.com/Inroad-Ai/inroad-admin/issues">Issues</a> ·
  <a href="https://github.com/Inroad-Ai/inroad-api/blob/staging/CONTRIBUTING.md">Contributing</a> ·
  <a href="https://www.devweekends.com/dwosi">DWOSI</a>
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue" alt="MIT license"></a>
  <a href="https://www.devweekends.com/dwosi"><img src="https://img.shields.io/badge/part%20of-DWOSI-f2a91c" alt="Part of DWOSI"></a>
</p>

The admin panel for Inroad maintainers: user lookup, service health, usage
stats and an audit log of admin actions. It is a private, server-side-only
operations console, never deployed on the public application hostname.

Inroad is a platform for people job hunting who have decided the job board is
a dead end: build a profile once, and the platform finds companies that fit,
researches each one properly, and drafts outreach that sounds like a real
person did the homework.

## How it fits

```
inroad-web (Next.js) ──> inroad-api (FastAPI + arq worker) ──> inroad-sourcing (public company data)
                                     └──> inroad-intelligence (opportunity feed) ──> inroad-sourcing
```

- The admin panel talks only to [`inroad-api`](https://github.com/Inroad-Ai/inroad-api), through
  its separate, feature-gated admin deployment (port 8003 locally). It never calls the other
  services or their databases directly.
- How the services fit together:
  [system architecture](https://github.com/Inroad-Ai/inroad-docs/blob/main/docs/architecture/system-architecture.md).

## Local setup

1. Copy `.env.example` to `.env.local` and set the same independent,
   high-entropy `INROAD_ADMIN_JWT_SECRET` used by the separate admin API.
2. Configure `inroad-api/.env` with the same admin secret, the independent
   admin service-token key, and Google redirect URI
   `http://127.0.0.1:8003/admin/auth/google/callback`. Keep
   `INROAD_ADMIN_ENABLED=false` in the file: the admin launcher enables it
   only for the private process on port `8003`.
3. Run database migrations and provision an owner outside any HTTP route:

   ```bash
   cd ../inroad-api
   uv run alembic upgrade head
   uv run python -m scripts.create_admin_owner \
     --email admin@example.com --name "Admin Owner"
   ```

4. Start the complete admin backend (API, migrations, and worker) from one
   terminal:

   ```bash
   cd ../inroad-api
   ./scripts/admin-dev.sh
   ```

   The API and worker remain separate operating-system processes for queue
   isolation, but this command starts and stops both together. It does not
   enable admin routes on the public API.

5. Install only the pinned lockfile dependencies and run the frontend from a
   second terminal:

   ```bash
   cd ../inroad-admin
   pnpm install --frozen-lockfile
   pnpm dev
   ```

Open <http://127.0.0.1:3001/login>. For the complete product stack across all
six repositories, use `inroad-docs/local/inroad-local.sh up dev` instead.

The admin session is an `HttpOnly`, `SameSite=Strict` cookie. Browser code
must never receive or store its value. See [SECURITY.md](SECURITY.md) and
[repository-security.md](docs/repository-security.md) before the first PR.

## Console layout

[docs/admin-ui.md](docs/admin-ui.md) lists every page, how to find things in
the console, and the shared components, chart rules and states each page uses.

GitHub rulesets, repository visibility, deployment secrets, and a second
approved CODEOWNER are organization-level controls. They cannot be created by
local code; follow the checklist in `docs/repository-security.md` before any
deployment.

## Contributing

Start with the shared
[contributing guide](https://github.com/Inroad-Ai/inroad-api/blob/staging/CONTRIBUTING.md).

## Security

Report vulnerabilities privately, never in a public issue. See [`SECURITY.md`](SECURITY.md).

## License

[MIT](LICENSE).

---

<p align="center">
  <a href="https://www.devweekends.com/dwosi">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://www.devweekends.com/brand/dw-wordmark-white.png">
      <img alt="Dev Weekends" src="https://www.devweekends.com/brand/dw-wordmark-black.png" height="32">
    </picture>
  </a>
</p>

<p align="center">
  <strong>Inroad is part of <a href="https://www.devweekends.com/dwosi">DWOSI</a>, the Dev Weekends Open Source Initiative.</strong><br>
  DWOSI is an initiative of <a href="https://devweekends.com/">Dev Weekends</a>. Free and open to every contributor.
</p>

<p align="center">
  <a href="https://devweekends.com/">Website</a> ·
  <a href="https://www.devweekends.com/dwosi">DWOSI</a> ·
  <a href="https://www.linkedin.com/company/devweekends/">LinkedIn</a> ·
  <a href="https://www.instagram.com/devweekends">Instagram</a> ·
  <a href="https://www.youtube.com/@devweekends">YouTube</a> ·
  <a href="https://discord.gg/Cy7Rgkf4Up">Discord</a>
</p>

<p align="center">
  Maintained by <strong>Abdul Moiz</strong> ·
  <a href="https://github.com/Abdul-Moiz31">GitHub</a> ·
  <a href="https://www.linkedin.com/in/im-abdulmoiz/">LinkedIn</a> ·
  <a href="https://medium.com/@iam-abdulmoiz">Medium</a> ·
  <a href="https://iamabdul-moiz.vercel.app/">Portfolio</a><br>
  <a href="mailto:abdul.moiz@devweekends.com">abdul.moiz@devweekends.com</a> ·
  <a href="mailto:abdulmoiz3140@gmail.com">abdulmoiz3140@gmail.com</a>
</p>
