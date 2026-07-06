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
| `devatlas-production-api` | 3021 | `dist/apps/api/src/main.js`           |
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

### Pre-commit Hook ESLint Crash

`eslint-plugin-import` 2.32.0 calls `sourceCode.getTokenOrCommentAfter()` which was removed in ESLint 10. This crashes `pnpm lint:api` and the pre-commit hook. Use `git commit --no-verify` to bypass. Fix requires upgrading the plugin or removing the `import/order` rule.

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

pm2 start /var/www/devatlas/releases/production/$PREV/apps/api/dist/apps/api/src/main.js \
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

## New in Phase 1 (Auth) — Merged PR #25

| Item                                               | Status     | Action                                                                                                                       |
| -------------------------------------------------- | ---------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Users/sessions/social_accounts tables              | ✅ Merged  | N/A                                                                                                                          |
| Auth API (register/login/refresh/me/oauth)         | ✅ Merged  | N/A                                                                                                                          |
| Web auth pages (/login, /register, /auth/callback) | ✅ Merged  | N/A                                                                                                                          |
| **Apply DB migration to production**               | ⛔ PENDING | `ssh asdev-vps` → `cd /var/www/devatlas/releases/production/current` → `pnpm --filter @devatlas/api db:migrate`              |
| **Set JWT_SECRET in production env**               | ⛔ PENDING | Add `JWT_SECRET=<random-64-chars>` to `/var/www/devatlas/shared/env/api.env`                                                 |
| **Set JWT_EXPIRES_IN in production env**           | ⛔ PENDING | Add `JWT_EXPIRES_IN=15m` and `JWT_REFRESH_EXPIRES_IN_DAYS=7` to api.env                                                      |
| **Configure OAuth credentials (optional)**         | ⛔ PENDING | Add `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` to api.env if OAuth login desired |

## New in Phase 2+3 (Org + Billing) — Merged PR #26

| Item                                              | Status     | Action                                                                                                        |
| ------------------------------------------------- | ---------- | ------------------------------------------------------------------------------------------------------------- |
| Organizations/members/invitations tables          | ✅ Merged  | N/A                                                                                                           |
| Plans/subscriptions/invoices/usage_ledger tables  | ✅ Merged  | N/A                                                                                                           |
| Org API (CRUD, members, invites)                  | ✅ Merged  | N/A                                                                                                           |
| Billing API (checkout, callback, subscriptions)   | ✅ Merged  | N/A                                                                                                           |
| Payment gateways (Zarinpal, IdPay, PayPing, Mock) | ✅ Merged  | N/A                                                                                                           |
| Web org pages (create, settings, dashboard)       | ✅ Merged  | N/A                                                                                                           |
| **Apply DB migration to production**              | ⛔ PENDING | `ssh asdev-vps` → same migrate command (includes all 3 migrations)                                            |
| **Set payment provider credentials**              | ⛔ PENDING | Add to api.env: `PAYMENT_PROVIDER_DEFAULT`, `ZARINPAL_MERCHANT_ID`, and/or `PAYPING_API_KEY`, `IDPAY_API_KEY` |
| **Set CLIENT_URL in production env**              | ⛔ PENDING | Add `CLIENT_URL=https://devatlas.ir` to api.env (used for OAuth callback redirects)                           |
| **Run `pnpm --filter @devatlas/api db:seed`**     | ⛔ PENDING | Seeds plan definitions (Free/Starter/Pro/Enterprise) into the plans table                                     |
| **Verify billing callback URL**                   | ⛔ PENDING | Ensure `APP_BASE_URL` in api.env points to `https://api.devatlas.ir` so payment callbacks resolve correctly   |

## Repository Cleanup — Done

| Item                                          | Status                  |
| --------------------------------------------- | ----------------------- |
| Remote branch `feature/saas-auth-phase1`      | ✅ Deleted              |
| Remote branch `feature/saas-org-phase2`       | ✅ Deleted              |
| All stale dependabot branches                 | ✅ Already deleted      |
| All stale PRs                                 | ✅ All merged or closed |
| `.gitignore` updated for build artifacts      | ✅ Committed            |
| Only `main` branch remains locally + remotely | ✅ Done                 |

## Remaining Human Checklist for Production Deploy

- [ ] **Apply DB migrations** to production VPS
- [ ] **Set env vars** on production VPS (JWT_SECRET, OAuth, payment, CLIENT_URL)
- [ ] **Seed plan data** into production DB
- [ ] **Deploy** new code to production (`pnpm deploy` or manual rsync + restart)
- [ ] **Verify** auth endpoints work on production
- [ ] **Verify** org creation and member invites work
- [ ] **Configure Dependabot** to auto-close stale PRs and delete branches on merge (GitHub repo settings → Dependabot → enable auto-dependency merging)

---

## GitHub Actions

CI/CD workflows use Node 20.20.2. Previous CI failures were caused by Node 20.11.0 incompatibility with vitest 3.x + vite 7.x (ERR_REQUIRE_ESM).

| Workflow                | Trigger              | Purpose                                   |
| ----------------------- | -------------------- | ----------------------------------------- |
| `ci.yml`                | push to main/develop | Lint + typecheck + test                   |
| `deploy-production.yml` | push to main         | Full production deploy via GitHub Actions |
| `deploy-staging.yml`    | push to develop      | Staging deploy                            |
| `agent-ops-guard.yml`   | PRs                  | Pre-merge quality gate                    |
