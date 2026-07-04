# Product Brief — DevAtlas

## Positioning

DevAtlas should become a developer/product intelligence SaaS for founders and small technical teams that need to understand, organize and improve software projects.

## Current Repository Reality

DevAtlas is already a serious pnpm + Turborepo monorepo with:

- `apps/web`: public frontend using Next.js and React
- `apps/api`: API using NestJS and Drizzle ORM
- shared packages for types, UI, utils, config, content and API client
- docs and scripts folders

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
| Public content | Present | Guides and tools routes exist according to README. |
| API layer | Present | NestJS API with modules and Swagger surface. |
| Database | Present foundation | Drizzle + PostgreSQL are listed. |
| Auth | Needs P0 work | Signup, login, session and protected dashboard are the next priority. |
| Dashboard | Needs P0 work | Needs project list, activity log and onboarding entry points. |
| Onboarding | Needs P0 work | Should guide the user to first project value quickly. |
| Billing | Later | Add after core workflow is useful. |

## P0 Outcome

Make DevAtlas usable as a SaaS scaffold: auth, dashboard and onboarding must work together.

## Next 3 Tasks

1. Implement authentication and protected routes.
2. Build dashboard MVP with project list and activity log.
3. Build onboarding flow for first project setup.
