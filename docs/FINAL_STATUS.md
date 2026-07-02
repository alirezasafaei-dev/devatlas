# DevAtlas Final Status Report

**Updated**: 2026-07-02
**Status**: Production Live on devatlas.ir

---

## Executive Summary

DevAtlas is **deployed and operational** on production. The platform serves 22 guides and 15 tools across 10 categories with full-text search. All infrastructure components are running and healthy.

---

## Production Environment

| Component | Value |
|-----------|-------|
| **URL** | https://devatlas.ir |
| **API** | https://api.devatlas.ir |
| **VPS** | 193.93.169.32 (Ubuntu) |
| **SSH** | `ssh asdev-vps` |
| **Deploy dir** | `/var/www/devatlas` |
| **Web port** | 3020 (PM2 → Nginx → HTTPS) |
| **API port** | 3021 (PM2 → Nginx → HTTPS) |
| **Database** | PostgreSQL `devatlas` on VPS |
| **SSL** | Let's Encrypt (expires 2026-09-29) |
| **DNS** | Arvan Cloud nameservers |

---

## PM2 Processes

| Process | Port | Status | Memory |
|---------|------|--------|--------|
| `devatlas-production-api` | 3021 | Online | ~110MB |
| `devatlas-production-web` | 3020 | Online | ~137MB |

---

## Content

| Type | Count |
|------|-------|
| Guides | 22 |
| Tools | 15 |
| Categories | 10 |
| Tags | 101 |
| Relations | 57 |
| Search Documents | 37 |

### Categories
Frontend, Backend, DevOps, Database, Security, AI/ML, Cloud, Testing, Mobile, Languages & Frameworks

---

## Other Sites on VPS (DO NOT MODIFY)

| Site | Port |
|------|------|
| persiantoolbox.ir | 3000 |
| staging.persiantoolbox.ir | 3001 |
| alirezasafaeisystems.ir | 3002 |
| audit.alirezasafaeisystems.ir | 3010 |

---

## Deployment Commands

```bash
pnpm deploy              # Full production deploy
pnpm deploy:status       # Check VPS health
pnpm deploy:status:full  # Detailed VPS check
pnpm deploy:content      # Sync content only
```

---

## What Was Fixed During Deployment

1. **API null-date crash**: `tool.mapper.ts` and `guide.mapper.ts` crashed on `null.createdAt.toISOString()` (174 restarts). Fixed with optional chaining.
2. **Port conflict**: `production.env` had PORT=3021, causing Web to bind to API port. Fixed with separate `api.env` and `web.env`.
3. **Static assets**: Next.js standalone directory was missing CSS/JS. Fixed by copying `.next/static/` into standalone.
4. **CI Node version**: Node 20.11.0 incompatible with vitest 3.x. Upgraded to 20.20.2.
5. **VPS IP**: Scripts referenced old IP 185.3.124.93. Updated to 193.93.169.32 with user `ubuntu`.

---

## Git Log (Recent)

```
f2a4fcd fix(deploy): update VPS IP, PM2-based deployment, fix port conflicts
1f0a3f0 fix(api): null-safe date handling in tool/guide mappers
8a39556 fix(ci): upgrade Node to 20.20.2, remove stale gitlab-ci.yml
2e2a16c test: add critical tests and fix code quality issues
fde4af8 docs: update all documentation to reflect current project state
85281c1 fix(web): title duplication, error boundaries, loading skeletons, type safety
c31ab01 feat(content): add production MDX content, fix pipeline issues, cleanup dead code
```

---

## Test Coverage

- **API**: 95 passing, 23 skipped (require test DB)
- **Web**: 149 passing
- **Total**: 244 passing
