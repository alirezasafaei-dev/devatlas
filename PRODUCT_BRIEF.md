# Product Brief — DevAtlas

## Positioning

DevAtlas should become a developer/product intelligence SaaS for founders and small technical teams that need to understand, organize and improve software projects.

## Current Repository Reality

DevAtlas is already a serious pnpm + Turborepo monorepo (production live):

- `apps/web`: public Next.js frontend (guides, tools, search, categories, tags, launch/pricing/impact/repo-intelligence/demo pages + dashboard)
- `apps/api`: NestJS + Drizzle (content, search, engine, health/metrics, relations, AI)
- shared packages: types, ui, utils, config, content (22 guides + 15 tools MDX), engine (scoring/graph), api-client
- Strong automation: agent:* scripts, devflow hooks, gapcode, smoke/ingest, health/doctor, gapcode
- Deployed: https://devatlas.ir + api, PM2/Nginx, Postgres, full sitemap/metadata, observability
- docs, scripts, infra/docker, .github workflows

## Target Users

- technical founders
- small software teams
- product owners working with multiple repositories
- AI-agent assisted builders who need project state, roadmap and handoff clarity

## Core Product Promise

Connect or describe a project, understand its current technical/product state, and turn it into a clear execution roadmap with agent-ready tasks.

## Core Workflow

1. User signs up.
2. User creates or connects a project.
3. DevAtlas analyzes structure, docs and status.
4. DevAtlas shows a project dashboard.
5. User receives prioritized tasks and handoff notes for coding agents.

## SaaS Layers

| Layer | Status | Notes |
|---|---|---|
| Public content | Live + rich | 22 guides, 15 tools, 10 categories, search, tags. YC launch pages live. Sitemap + SEO metadata. |
| API layer | Production | NestJS modules for content/search/engine/health + metrics, rate limits, security. |
| Database + ingest | Operational | Drizzle/Postgres + official ingest:search:smoke pipelines. |
| Engine / Intelligence | Demo + core | AST scoring (complexity/coupling/cohesion/maintainability), impact, graphs, demo dashboard. |
| Auth | Partial | Signup/login/OAuth work. Email verification flow added (Resend or log link). Protected SaaS dashboard still pending. |
| Dashboard (SaaS) | Partial (public demo) | `/dashboard` redirects to public `/demo/dashboard`. Full user project dashboard pending. |
| Onboarding | Needs P0 work | Mock flows in demo; real connect/onboard later. |
| Billing | Later | After core SaaS loop. |
| Observability & Agents | Advanced | Health/metrics, structured logs, full agent automation suite, gapcode, devflow. |

## P0 Outcome

Make the public intelligence platform rock-solid (done for content/search/engine/launch) and evolve into full SaaS: auth + personal dashboard + onboarding for repo connection.

Current public value: anyone can browse guides/tools, use search, and explore live repo intelligence/impact/demo without signup.

## Next 3 Tasks (SaaS evolution)

1. Enable engine on production VPS (`ENGINE_ROOT_DIR`) and validate repo-intelligence surfaces.
2. Build protected dashboard MVP with project list, activity log, and saved analyses.
3. Build onboarding flow for first project setup (mock or GitHub connect).
