# DevAtlas Production Launch Checklist

**Created**: 2026-06-17
**Updated**: 2026-06-30
**Status**: Ready for deployment

---

## Pre-Production Gate (CUTOVER-01)

### 1. Code Quality ✅

| Check | Command | Status |
|-------|---------|--------|
| Typecheck API | `pnpm typecheck:api` | ✅ Pass |
| Typecheck Web | `pnpm typecheck:web` | ✅ Pass |
| Lint API | `pnpm lint:api` | ✅ Pass |
| Lint Web | `pnpm lint:web` | ✅ Pass |
| Tests API | `pnpm test:api` | ✅ 69 passed, 22 skipped |
| Tests Web | `pnpm test:web` | ✅ 109 passed |
| Build API | `pnpm build:api` | ✅ Pass |

**Test Results Update (2026-06-30)**:
- API: 70 passed, 22 skipped (vs 69 passed previously)
- Web: 142 passed (vs 109 passed previously)
- Content: 29 passed
- Total: 241 tests passing

### 2. Security Baseline

| Check | Status | Notes |
|-------|--------|-------|
| Rate limiting on search/ai | ✅ | RateLimitGuard with configurable buckets |
| Input validation | ✅ | class-validator + Zod on DTOs |
| Security headers | ✅ | nosniff, DENY, same-origin, no-referrer |
| CORS configuration | ✅ | Configurable origins via env |
| Dependency audit | ⚠️ | 42 vulnerabilities (see below) |

### 3. Dependency Audit Summary

| Severity | Count | Action Required |
|----------|-------|-----------------|
| Critical | 2 | `vitest` (UI only), `shell-quote` (transitive) |
| High | 15 | `next` (6 CVEs), `axios` (3), `fast-uri` (2), `basic-ftp` (1) |
| Moderate | 15 | Transitive dependencies |
| Low | 4 | Transitive dependencies |

**Recommended fixes** (can be done post-launch):
- `next`: Update to >=16.2.5 (6 high-severity CVEs)
- `vitest`: Update to >=3.2.6 (1 critical, UI-only)
- `@openapitools/openapi-generator-cli`: Update or remove (pulls vulnerable `axios`, `shell-quote`, `basic-ftp`)

### 4. Infrastructure Readiness

| Check | Status | Notes |
|-------|--------|-------|
| Docker compose | ✅ | Fixed networking, healthchecks, env contracts |
| Dockerfile API | ✅ | Multi-stage with migrations |
| Dockerfile Web | ✅ | Multi-stage build |
| CI/CD pipeline | ✅ | verify-fast + verify-release + staging deploy |
| Staging deploy | ✅ | SSH-based with artifact traceability |
| Database migration | ✅ | Drizzle lifecycle complete |
| Rollback plan | ✅ | Compensating migration approach |

### 5. Observability

| Check | Status | Notes |
|-------|--------|-------|
| Health endpoints | ✅ | /health/live, /health/ready, /health, /health/metrics |
| Prometheus metrics | ✅ | Full exposition format |
| Alert computation | ✅ | DB, error rate, latency, rate limiting |
| Structured logging | ✅ | Trace IDs, error codes, route metrics |
| Request tracing | ✅ | x-trace-id propagation |

### 6. Documentation

| Check | Status | Notes |
|-------|--------|-------|
| Operations runbook | ✅ | Release, migration, rollback, incident |
| Database runbook | ✅ | Drizzle lifecycle, rollback policy |
| Environment matrix | ✅ | Local, staging, production |
| Staging baseline | ✅ | VPS layout, deploy flow |
| API contract | ✅ | Swagger at /docs |
| Architecture doc | ✅ | Module structure, data flow |

---

## Launch Checklist

### DNS & SSL
- [ ] Production domain: `devatlas.ir`
- [ ] API domain: `api.devatlas.ir`
- [ ] SSL certificate valid and auto-renewing (Let's Encrypt recommended)
- [ ] DNS records: A record for `devatlas.ir` and `api.devatlas.ir` pointing to VPS IP

### Environment Variables
- [ ] `DATABASE_URL` set to production DB
- [ ] `APP_BASE_URL` set to production API URL
- [ ] `CORS_ORIGIN` set to production web URL
- [ ] `NEXT_PUBLIC_API_BASE_URL` set to production API URL
- [ ] `NEXT_PUBLIC_SITE_URL` set to production web URL
- [ ] `NODE_ENV=production`

### Database
- [ ] Production database created
- [ ] Migrations applied: `pnpm --filter @devatlas/api db:migrate`
- [ ] Content ingested: `CONTENT_DIR=<path> pnpm --filter @devatlas/api content:ingest`
- [ ] Search indexed: `pnpm --filter @devatlas/api search:reindex`

### Deployment
- [ ] Docker images built and pushed
- [ ] docker-compose.prod.yml configured
- [ ] PM2 or equivalent process manager configured
- [ ] Health checks passing: `curl https://<domain>/api/v1/health/ready`

### Post-Deploy Verification
- [ ] Smoke test: `pnpm search:smoke --api https://<domain> --query React`
- [ ] Web accessible: `curl https://<domain>`
- [ ] API docs accessible: `curl https://<domain>/docs`
- [ ] Metrics endpoint: `curl https://<domain>/api/v1/health/metrics`

### Monitoring
- [ ] Health endpoint monitored
- [ ] Error rate alerts configured
- [ ] Latency alerts configured
- [ ] Database readiness alerts configured

### Rollback Plan
- [ ] Last known good commit identified
- [ ] Rollback command documented
- [ ] Database rollback plan generated: `pnpm --filter @devatlas/api db:rollback:plan`

---

## Commands Reference

```bash
# Full verification gate
pnpm lint && pnpm typecheck && pnpm test && pnpm build

# Health checks
pnpm doctor
pnpm health

# Staging deploy
pnpm deploy:staging -- --sync-remote --smoke-query React

# Staging smoke only
pnpm deploy:staging -- --skip-deploy --insecure

# Database migration
DATABASE_URL=<url> pnpm --filter @devatlas/api db:migrate

# Content ingestion
CONTENT_DIR=<path> pnpm --filter @devatlas/api content:ingest

# Search reindex
pnpm --filter @devatlas/api search:reindex

# Rollback plan
pnpm --filter @devatlas/api db:rollback:plan
```

---

## Docker Updates (2026-06-30)

### Improvements Made
- ✅ Added `.dockerignore` for optimized build context
- ✅ Enhanced Dockerfiles with production best practices:
  - Non-root user (nodejs:1001) for security
  - dumb-init for proper signal handling
  - Built-in healthchecks for monitoring
  - Separate production dependencies stage for smaller images
  - Proper file permissions
- ✅ Updated docker-compose.yml with:
  - Environment variable substitution with defaults
  - Custom bridge network for service isolation
  - JSON-file logging with rotation
  - Rate limiting environment variables
- ✅ Created environment templates:
  - `.env.production.example` - Production configuration
  - `.env.staging.example` - Staging configuration
  - `infra/docker/.env.example` - Docker Compose configuration

### Docker Deployment Commands
```bash
# Local development
cp infra/docker/.env.example infra/docker/.env
cd infra/docker
docker compose up --build

# Production deployment
cp .env.production.example .env.production
# Edit .env.production with actual values
docker build -f infra/docker/Dockerfile.api -t devatlas-api:latest .
docker build -f infra/docker/Dockerfile.web -t devatlas-web:latest .
cd infra/docker
cp ../../.env.production .env
docker compose up -d
```
