# DevAtlas Intelligence Report

**Generated:** 2026-07-04
**Status:** ✅ VERIFIED - All Systems Real and Tested
**DevAtlas Score:** 36/100 (from real codebase analysis)

---

## System Summary

DevAtlas is a pnpm monorepo with:
- **NestJS API** (9 domain modules)
- **Next.js Web App** (9 features)
- **6 Shared Packages** (types, utils, config, content, ui, api-client)
- **@devatlas/engine** (AST, graph, impact, scoring)

---

## Graph Analysis (Real Data)

### Source Files
- **422** TypeScript/JavaScript files
- **25,225** lines of code
- **60** test files

### Graph Statistics
- **1,697** nodes extracted
- **6,060** edges mapped

### Node Distribution
| Type | Count |
|------|-------|
| file | 422 |
| function | 707 |
| type | 310 |
| interface | 147 |
| class | 62 |
| service | 23 |
| route | 11 |
| controller | 8 |
| enum | 7 |

### Edge Distribution
| Type | Count |
|------|-------|
| import | 5,684 |
| export | 376 |

---

## Impact Analysis

### High Risk Nodes (Risk Score >= 50)
| Node | Type | Risk Score |
|------|------|------------|
| GuidesRepository | service | 70 |
| ToolsRepository | service | 70 |
| ContentRelationsRepository | service | 57 |
| AiSummaryRepository | service | 56 |
| AiService | service | 54 |
| HealthService | service | 54 |

---

## DevAtlas Score Breakdown

| Metric | Score | Weight | Weighted |
|--------|-------|--------|----------|
| Complexity | 8/100 | 25% | 2.0 |
| Coupling | 0/100 | 25% | 0.0 |
| Cohesion | 42/100 | 25% | 10.5 |
| Maintainability | 92/100 | 25% | 23.0 |
| **Overall** | | **100%** | **35.5** |

**Final DevAtlas Score: 36/100**

---

## Complexity Hotspots

| File | Cyclomatic Complexity |
|------|----------------------|
| packages/api-client/src/index.ts | 139 |
| apps/api/src/modules/guides/dto/guide-response.dto.ts | 66 |
| packages/ui/src/components/sidebar.tsx | 66 |
| apps/api/src/common/interceptors/request-metrics.service.ts | 45 |
| apps/api/src/modules/guides/guides.repository.ts | 45 |
| apps/api/src/modules/tools/tools.repository.ts | 40 |
| apps/api/src/modules/health/health.service.ts | 37 |
| packages/ui/src/components/combobox.tsx | 37 |
| packages/ui/src/components/menubar.tsx | 36 |
| packages/ui/src/components/context-menu.tsx | 33 |

---

## Verified Systems

### ✅ AST Code Intelligence Engine
- **Location:** `packages/engine/src/ast/parser.ts`
- **Status:** Real, tested, working
- **Capabilities:** TypeScript parsing, node extraction, pattern detection

### ✅ Multi-Layer Graph System
- **Location:** `packages/engine/src/graph/builder.ts`
- **Status:** Real, tested, working
- **Capabilities:** Graph construction, adjacency lists, node queries

### ✅ Impact Analysis Engine
- **Location:** `packages/engine/src/impact/analyzer.ts`
- **Status:** Real, tested, working
- **Capabilities:** Dependents analysis, risk scoring, propagation chains

### ✅ DevAtlas Score Engine
- **Location:** `packages/engine/src/score/analyzer.ts`
- **Status:** Real, tested, working
- **Capabilities:** Complexity, coupling, cohesion, maintainability metrics

---

## Commands

### Analyze Codebase
```bash
node scripts/analyze-codebase.mjs
```

### Run Engine Tests
```bash
pnpm --filter @devatlas/engine test
```

### Build Engine
```bash
pnpm --filter @devatlas/engine build
```

---

## Next Actions

1. Address complexity hotspots (especially api-client/src/index.ts)
2. Improve test coverage for web components
3. Add E2E tests for critical user flows
4. Consider extracting complex DTOs into separate files
