# Implementation Status — DevAtlas

## Current State

DevAtlas is a pnpm/Turborepo monorepo with web and API apps plus shared packages. Production live at https://devatlas.ir (API at api.devatlas.ir) on VPS with PM2/Nginx/Postgres. Includes Next.js 16 web, NestJS API, Drizzle + PostgreSQL, full content (22 guides + 15 tools), search, engine scoring, and agent tooling.

Recent: YC launch vertical slice (launch, pricing, impact, repo-intelligence, demo pages + navigation/sitemap/metadata). All health checks green.

## Working Features

- [x] Monorepo structure exists.
- [x] Web app package exists.
- [x] API app package exists.
- [x] Shared packages exist (@devatlas/ui, types, content, engine, api-client, utils, config).
- [x] API runtime surface includes health, guides, tools, categories, tags, search, content relations, AI, database, dashboard, engine modules.
- [x] Content ingestion pipeline (MDX → DB/search/relations), full-text + semantic search, reindex.
- [x] Engine: AST cyclomatic/cognitive complexity, coupling, cohesion, maintainability scoring, graph analysis.
- [x] Web: public guides/tools/categories/tags/search, YC launch pages (/launch /pricing /impact /repo-intelligence /demo + dashboard), sitemap, metadata/OG.
- [x] Production deployment, health/metrics endpoints, structured logging, rate limiting, security headers.
- [x] Agent automation (autopilot, devflow, gapcode, preflight, verify, ops), scripts for smoke/ingest/staging.
- [x] Common commands are documented (pnpm verify:*, doctor, health, build:*, agent:*).

## Missing or P0 Features

- [ ] Full authentication: signup, login, session and password reset.
- [ ] Protected dashboard route.
- [ ] User project list.
- [ ] Activity log.
- [ ] Onboarding wizard.
- [ ] Project connection or mock project setup flow.

## Environment and Setup

| Item | Value |
|---|---|
| Package manager | pnpm 10+ |
| Monorepo | Turborepo |
| Web | Next.js 16 / React 19 (static + dynamic routes) |
| API | NestJS 11 + Drizzle |
| Database | PostgreSQL 15+ with Drizzle ORM |
| Test tooling | Vitest |
| Deploy | VPS (PM2 + Nginx + Let's Encrypt), Docker artifacts present |
| Observability | /health, /health/metrics, traceId logging, agent scripts |

## Build and Check Commands

```bash
pnpm install
pnpm lint:api && pnpm lint:web
pnpm test:api && pnpm test:web
pnpm typecheck:api && pnpm typecheck:web
pnpm verify:api && pnpm verify:web
pnpm doctor && pnpm health
pnpm build:api && pnpm build:web
pnpm agent:autopilot
pnpm gapcode:bootstrap --scope apps/web
```

## Known Blockers (SaaS features)

- Auth design needs to be selected before full protected dashboard.
- Project model + persistence for user-owned repos.
- Onboarding / real GitHub connect flow (current demo uses engine mock/live).

## Next 3 Tasks (aspirational SaaS)

| Priority | Task | Suggested Tool |
|---|---|---|
| P0 | Implement authentication and protected routes | Grok / OpenCode / Devin CLI |
| P0 | Build dashboard MVP (project list, activity) | OpenCode / Antigravity |
| P1 | Build onboarding wizard + first-project value | Grok / Gemini CLI |
