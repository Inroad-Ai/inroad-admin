# Inroad Admin

Private, server-side-only operations console for Inroad. It is not a customer
frontend and must never be deployed on the public application hostname.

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
