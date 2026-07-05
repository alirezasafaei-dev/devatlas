# Changelog

تمام تغییرات مهم این پروژه در این فایل ثبت می‌شود.

این سند با فرمت استاندارد [Keep a Changelog](https://keepachangelog.com/) نوشته شده و از نسخه‌گذاری [Semantic Versioning](https://semver.org/) پیروی می‌کند.

## [Unreleased]

### Added
- **YC Launch Vertical Slice**: New public pages for launch, pricing, impact analysis, repo intelligence, and interactive demo. Updated navigation, sitemap coverage for all new routes, and page-specific metadata/OG for SEO. All static pages prerendered.
- **Engine & Dashboard Modules**: Full backend for repo intelligence (AST scoring, coupling/cohesion/maintainability, impact analysis, graph stats, code search, hotspots) and live demo dashboard. EngineModule + DashboardModule in API, health integration (engine ready status in liveness/readiness/metrics), extended @devatlas/api-client, config for ENGINE_*, web dashboard components, types. @devatlas/engine package with tsup build. Dev init script and .env support.
- Merged docs from phase-3 branch (implementation status, product brief) and safe dependabot workflow action bumps (setup-node v6, upload-artifact v7, dependency-review v5).

### Fixed
- **Production build env**: `deploy.sh` and `remote-production-deploy.sh` now export `web.env` (NEXT_PUBLIC_*) before `pnpm build` on VPS. This ensures correct production URLs in web bundles, metadata, sitemap, and client API calls (previously localhost leaked despite runtime env and passing health checks).

## [1.0.0] - 2026-07-02

### Added
- **Production Content**: 22 guides + 15 tools MDX content in `packages/content/content/`
- **Category Display Names**: Human-readable category names (e.g., "ai-ml" → "AI/ML")
- **Tool GitHub Field**: Schema and indexer now support `github` URL for tools
- **Security Headers**: CSP, HSTS, X-Frame-Options via Next.js config
- **Category/Tag Pages**: Detail pages with filtered content at `/categories/[slug]` and `/tags/[slug]`
- **Search Page**: URL-persistent search with loading/error states
- **Breadcrumbs**: Navigation breadcrumbs on detail pages
- **Sitemap & Robots**: SEO metadata generation
- **OpenGraph Image**: Social media preview image
- **Dark Mode**: Theme support in web UI
- **Rate Limiting**: Configurable rate limits on search/ai endpoints
- **Admin API Key Guard**: Protected endpoints for reindex operations
- **Health Metrics**: Prometheus-compatible metrics endpoint
- **Structured Logging**: Trace IDs and error codes in API logs

### Changed
- **Content Pipeline**: Category names now display as human-readable labels instead of raw slugs
- **Tool Indexer**: Uses `github` from frontmatter instead of hardcoded `null`
- **Content Schema**: Added `github` field to tool frontmatter schema

### Removed
- **Dead Code**: 8 excluded files cleaned from `packages/content/` (pipeline.ts, db-mapper.ts, relation-indexer.ts, content-pipeline.ts, validator/, types/guide.ts, types/tool.ts)
- **Empty Directory**: Removed empty `packages/types/src/guides/` directory
- **Redundant Types**: 22 `.d.ts` files removed from `packages/types/src/` (redundant with `.ts` sources)

### Fixed
- **NestJS DI**: Value imports for security guards to fix dependency injection
- **Public Search**: Removed ApiKeyGuard from public search endpoint
- **Build Assets**: Static assets copied to standalone dir in deploy script
