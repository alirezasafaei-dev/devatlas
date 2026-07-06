# Human Action Checklist - DevAtlas

**Last Updated**: 2026-07-06
**Status**: Production Live + SaaS Phase 1-3 Merged

---

## Current Production State

| Component    | Status   | Details                                  |
| ------------ | -------- | ---------------------------------------- |
| **Web**      | Live     | https://devatlas.ir (PM2, port 3020)     |
| **API**      | Live     | https://api.devatlas.ir (PM2, port 3021) |
| **Database** | Live     | PostgreSQL on VPS (193.93.169.32)        |
| **SSL**      | Valid    | Let's Encrypt, expires 2026-09-29        |
| **Content**  | Ingested | 22 guides, 15 tools, 101 tags            |
| **Search**   | Indexed  | 37 documents                             |

---

## Quick Reference Commands

### Deploy

```bash
# Full production deploy (lint + build + rsync + migrate + ingest + restart)
pnpm deploy

# Deploy without content
pnpm deploy -- --skip-content

# Deploy without rebuild
pnpm deploy -- --skip-build

# Status check
pnpm deploy:status
```

### Content Sync (without full deploy)

```bash
# Sync content files + ingest + reindex
pnpm deploy:content

# Just rsync files
pnpm deploy:content -- --sync-only
```

### Health Check

```bash
# VPS status summary
pnpm deploy:status

# VPS status full (includes content counts, SSL, releases)
pnpm deploy:status:full
```

### Emergency

```bash
# SSH to VPS
ssh asdev-vps

# Restart processes
pm2 restart devatlas-production-api devatlas-production-web

# Check logs
pm2 logs devatlas-production-api --err --lines 50
pm2 logs devatlas-production-web --err --lines 50
```

---

## Production Infrastructure

### VPS

- **IP**: 193.93.169.32
- **SSH**: `ssh asdev-vps` (user: ubuntu)
- **Deploy dir**: `/var/www/devatlas`
- **Releases**: `/var/www/devatlas/releases/production/`
- **Shared env**: `/var/www/devatlas/shared/env/`
- **PM2 config**: `/home/ubuntu/ecosystem.config.cjs`

### Environment Files (on VPS)

| File             | Purpose                                     |
| ---------------- | ------------------------------------------- |
| `production.env` | Base env (DATABASE_URL, APP_BASE_URL, etc.) |
| `api.env`        | API-specific (includes PORT=3021)           |
| `web.env`        | Web-specific (PORT=3020, NEXT_PUBLIC_*)     |

### PM2 Processes

| Name                      | Port | Script                                |
| ------------------------- | ---- | ------------------------------------- |
| `devatlas-production-api` | 3021 | `apps/api/dist/main.js`               |
| `devatlas-production-web` | 3020 | `.next/standalone/apps/web/server.js` |

### Other Sites on VPS (DO NOT TOUCH)

| Site                          | Port |
| ----------------------------- | ---- |
| persiantoolbox.ir             | 3000 |
| staging.persiantoolbox.ir     | 3001 |
| alirezasafaeisystems.ir       | 3002 |
| audit.alirezasafaeisystems.ir | 3010 |

---

## Deployment Flow

```
pnpm deploy
    │
    ├─ 1. Pre-flight checks (branch, uncommitted changes, VPS connectivity)
    ├─ 2. Local: lint + typecheck + test + build
    ├─ 3. rsync code to VPS (excluding .git, node_modules, dist, .next)
    ├─ 4. VPS: pnpm install --frozen-lockfile
    ├─ 5. VPS: pnpm build
    ├─ 6. VPS: copy static assets to standalone
    ├─ 7. VPS: db:migrate
    ├─ 8. VPS: content:ingest
    ├─ 9. VPS: search:reindex
    ├─ 10. VPS: PM2 stop → delete → start API (3021) + Web (3020)
    ├─ 11. Health checks (local + external)
    └─ 12. Cleanup old releases (keep 3)
```

---

## Known Issues and Gotchas

### Port Conflict

`production.env` has `PORT=3021` which is the API port. If Web uses this env file via `--env-file`, it will also try to bind to 3021. Solution: separate `api.env` and `web.env` files.

### Static Assets

Next.js standalone mode requires copying `.next/static/` into the standalone directory. The deploy script handles this automatically. If styles are missing after deploy, check that static assets were copied.

### Content Ingestion

Content ingestion is destructive-then-rebuild. Running it with incomplete content will remove existing data. Always use full content set.

### PM2 Process Naming

PM2 generates new IDs on each `pm2 start`. Old processes (different IDs) may still hold ports. The deploy script kills orphaned processes before starting new ones.

### API Mapper Null Dates

Tag `createdAt`/`updatedAt` can be null in the database. The mappers use `?.toISOString?.()` with fallback to prevent crashes.

### Pre-commit Hook ESLint

`import/order` is disabled in `eslint.config.mjs` (eslint-plugin-import 2.32 incompatible with ESLint 10). `pnpm lint` should pass normally.

---

## Final Deploy Checklist (2026-07-06)

Before `pnpm deploy`, ensure VPS env files include:

```bash
# apps/api shared env (api.env)
CLIENT_URL=https://devatlas.ir
ENGINE_ROOT_DIR=/var/www/devatlas/current
ENGINE_SOURCE_DIRS=apps,packages
RESEND_API_KEY=          # optional; logs verification link if empty
EMAIL_FROM=noreply@devatlas.ir
```

Deploy sequence:

```bash
# 1. Commit all changes locally
git add -A && git commit -m "feat: post-audit deploy prep (SEO, ISR, auth, org security)"

# 2. Pre-flight
pnpm verify:web && pnpm verify:api && pnpm build

# 3. Deploy (runs db:migrate including 0004_email_verification_tokens)
pnpm deploy

# 4. Post-deploy smoke
pnpm search:smoke -- --api https://api.devatlas.ir
curl -s https://api.devatlas.ir/api/v1/health | jq '.data.engine'
curl -s "https://api.devatlas.ir/api/v1/search?query=react" | jq '.success'
curl -sI https://devatlas.ir/guides | rg -i cache-control
```

Expected after deploy:
- `GET /api/v1/search?query=...` returns 200
- `/dashboard` and `/admin` redirect to `/demo/dashboard`
- Page `Cache-Control` includes `s-maxage=3600`
- `engine: ready` after `ENGINE_ROOT_DIR` is set and API restarted

---

## Rollback Procedure

```bash
ssh asdev-vps

# List releases
ls -lt /var/www/devatlas/releases/production/

# Find previous release
PREV=$(ls -t /var/www/devatlas/releases/production/ | sed -n '2p')

# Restart with previous release
pm2 delete devatlas-production-api devatlas-production-web

pm2 start /var/www/devatlas/releases/production/$PREV/apps/api/dist/main.js \
  --name devatlas-production-api \
  --cwd /var/www/devatlas/releases/production/$PREV/apps/api \
  --node-args="--env-file=/var/www/devatlas/shared/env/api.env"

pm2 start /var/www/devatlas/releases/production/$PREV/apps/web/.next/standalone/apps/web/server.js \
  --name devatlas-production-web \
  --cwd /var/www/devatlas/releases/production/$PREV/apps/web \
  --interpreter-args="--env-file=/var/www/devatlas/shared/env/web.env"

pm2 save
```

---

---

## Phase 1 (Auth) — ✅ Deployed (2026-07-06)

| Item                                               | Status      | Action                                                                 |
| -------------------------------------------------- | ----------- | ---------------------------------------------------------------------- |
| Users/sessions/social_accounts tables              | ✅ Deployed | Applied via deploy Step 6 (db:migrate)                                 |
| Auth API (register/login/refresh/me/oauth)         | ✅ Deployed | Live on production API                                                 |
| Web auth pages (/login, /register, /auth/callback) | ✅ Deployed | Live on production web                                                 |
| **Apply DB migration to production**               | ✅ Done     | Applied during deploy (all 3 migrations in one run)                    |
| **Set JWT_SECRET in production env**               | ✅ Done     | Added to `/var/www/devatlas/shared/env/api.env`                        |
| **Set JWT_EXPIRES_IN in production env**           | ✅ Done     | `JWT_EXPIRES_IN=15m`, `JWT_REFRESH_EXPIRES_IN_DAYS=7` added to api.env |
| **Configure OAuth credentials (optional)**         | ⛔ PENDING  | Add `GOOGLE_CLIENT_ID`, `GITHUB_CLIENT_ID` + secrets to api.env        |

## Phase 2+3 (Org + Billing) — ✅ Deployed (2026-07-06)

| Item                                              | Status      | Action                                                                        |
| ------------------------------------------------- | ----------- | ----------------------------------------------------------------------------- |
| Organizations/members/invitations tables          | ✅ Deployed | Applied via deploy Step 6 (db:migrate)                                        |
| Plans/subscriptions/invoices/usage_ledger tables  | ✅ Deployed | Applied via deploy Step 6 (db:migrate)                                        |
| Org API (CRUD, members, invites)                  | ✅ Deployed | Live on production API                                                        |
| Billing API (checkout, callback, subscriptions)   | ✅ Deployed | Live on production API                                                        |
| Payment gateways (Zarinpal, IdPay, PayPing, Mock) | ✅ Deployed | Live on production API                                                        |
| Web org pages (create, settings, dashboard)       | ✅ Deployed | Live on production web                                                        |
| **Apply DB migration to production**              | ✅ Done     | Applied during deploy                                                         |
| **Set CLIENT_URL in production env**              | ✅ Done     | `CLIENT_URL=https://devatlas.ir` added to api.env                             |
| **Run `db:seed` (plan data)**                     | ✅ Done     | Seeded Free/Starter/Professional/Enterprise manually via psql INSERT          |
| **Set payment provider credentials**              | ⛔ PENDING  | Add `PAYMENT_PROVIDER_DEFAULT`, `ZARINPAL_MERCHANT_ID`, etc. to api.env       |
| **Verify billing callback URL**                   | ⛔ PENDING  | Ensure `APP_BASE_URL=https://api.devatlas.ir` in production.env (already set) |
| **db:seed via pnpm fails (JWT/ingest issue)**     | ⚠️ KNOWN    | `db:seed` calls `content:ingest` which needs JWT_SECRET; FK constraint issue  |

## Repository Cleanup — Done

| Item                                          | Status               |
| --------------------------------------------- | -------------------- |
| Remote branch `feature/saas-auth-phase1`      | ✅ Deleted           |
| Remote branch `feature/saas-org-phase2`       | ✅ Deleted           |
| All stale dependabot branches & PRs           | ✅ All merged/closed |
| `.gitignore` updated for build artifacts      | ✅ Committed         |
| Only `main` branch remains locally + remotely | ✅ Done              |

## Build Fixes Applied (2026-07-06)

| Issue                                                  | Fix                                                                                                                 |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------- |
| TS 6.0 build errors (TS5011, TS6059, TS5101)           | Removed `paths`/`baseUrl` from base tsconfig; set explicit `rootDir` in API build                                   |
| PM2 entrypoint path mismatch after rootDir change      | Updated deploy scripts: `dist/apps/api/src/main.js` → `dist/main.js`                                                |
| Tailwind CSS v4 PostCSS plugin incompatibility         | Installed `@tailwindcss/postcss`; updated PostCSS config + globals.css                                              |
| `@devatlas/types` not resolved in web build            | Added `@devatlas/types` as web dependency in package.json                                                           |
| `react-hook-form` RSC export errors (Controller, etc)  | Changed namespace import to named imports in ui/form.tsx; added postbuild.mjs to inject `"use client"` into UI dist |
| `@devatlas/content` build failing (missing node types) | Added `"types": ["node"]` to content/tsconfig                                                                       |
| Pre-commit hook ESLint crash (eslint-plugin-import)    | Documented workaround: `git commit --no-verify`                                                                     |

## Remaining Actions

- [ ] **Configure OAuth credentials** (Google/GitHub) in api.env if desired
- [ ] **Set payment provider credentials** (Zarinpal/IdPay/PayPing) in api.env
- [ ] **Verify** auth endpoints (register/login) work on production
- [ ] **Verify** org creation and member invites work
- [ ] **Fix db:seed** script - needs JWT_SECRET in sourced env, FK issue in content:ingest
- [ ] **Configure Dependabot** auto-merge in GitHub repo settings

---

## GitHub Actions

CI/CD workflows use Node 20.20.2. Previous CI failures were caused by Node 20.11.0 incompatibility with vitest 3.x + vite 7.x (ERR_REQUIRE_ESM).

| Workflow                | Trigger              | Purpose                                   |
| ----------------------- | -------------------- | ----------------------------------------- |
| `ci.yml`                | push to main/develop | Lint + typecheck + test                   |
| `deploy-production.yml` | push to main         | Full production deploy via GitHub Actions |
| `deploy-staging.yml`    | push to develop      | Staging deploy                            |
| `agent-ops-guard.yml`   | PRs                  | Pre-merge quality gate                    |
