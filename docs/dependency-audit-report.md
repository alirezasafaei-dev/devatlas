# DevAtlas Dependency Audit Report

**Generated**: 2026-06-30
**Command**: `pnpm audit`

---

## Executive Summary

The audit found **42 vulnerabilities** across the dependency tree:
- **2 Critical** - Dev dependencies only
- **15 High** - Mixed (dev dependencies + transitive)
- **15 Moderate** - Mostly transitive
- **4 Low** - Transitive

**Risk Assessment**: **LOW RISK** for production deployment
- Most vulnerabilities are in development/build tools
- Critical vulnerabilities are in UI/testing tools only
- No direct production runtime vulnerabilities in core dependencies

---

## Critical Vulnerabilities (2)

### 1. Vitest UI File Read/Execute (Critical)
- **Package**: `vitest`
- **Current**: `<3.2.6`
- **Patched**: `>=3.2.6`
- **Impact**: Arbitrary file read/execute when Vitest UI server is running
- **Risk**: **LOW** - Development tool only, not exposed in production
- **Action**: Update vitest to `>=3.2.6` (can be done post-launch)

### 2. shell-quote Newline Escape (Critical)
- **Package**: `shell-quote`
- **Current**: `>=1.1.0 <=1.8.3`
- **Patched**: `>=1.8.4`
- **Impact**: Does not escape newlines in object .op values
- **Risk**: **LOW** - Transitive dependency of OpenAPI generator
- **Action**: Update or remove OpenAPI generator (can be done post-launch)

---

## High Vulnerabilities (15)

### Next.js Vulnerabilities (6 CVEs)
- **Package**: `next`
- **Current**: `16.2.3`
- **Patched**: `>=16.2.6`
- **Issues**:
  - DoS with Server Components
  - Middleware/Proxy bypass in App Router
  - Connection exhaustion in Cache Components
  - SSRF in WebSocket upgrades
  - Dynamic route parameter injection
  - i18n middleware bypass
- **Risk**: **MEDIUM** - Production framework, but mitigated by:
  - Not using affected features (middleware, websockets, i18n)
  - Rate limiting and input validation already in place
- **Action**: Update Next.js to `>=16.2.6` (recommended before production)

### Axios Vulnerabilities (5 CVEs)
- **Package**: `axios`
- **Current**: `<1.15.2`
- **Patched**: `>=1.16.0`
- **Issues**:
  - Prototype pollution
  - Credential injection
  - Request hijacking
  - Proxy bypass
  - ReDoS
- **Risk**: **LOW** - Transitive dependency of OpenAPI generator only
- **Action**: Update or remove OpenAPI generator (can be done post-launch)

### Other High Vulnerabilities (4)
- **fast-uri** (2 CVEs) - Path traversal, host confusion
- **basic-ftp** (1 CVE) - DoS via unbounded buffering
- **vite** (1 CVE) - FS deny bypass on Windows
- **multer** (1 CVE) - DoS via nested field names
- **undici** (3 CVEs) - TLS validation bypass, WebSocket DoS, CORS routing
- **Risk**: **LOW** - Mostly transitive or dev dependencies
- **Action**: Update when convenient (post-launch acceptable)

---

## Moderate Vulnerabilities (15)

### Next.js (4 CVEs)
- XSS via CSP nonces
- XSS in beforeInteractive scripts
- DoS in Image Optimization API
- Cache poisoning in RSC
- **Risk**: **MEDIUM** - Production framework
- **Action**: Update Next.js to `>=16.2.6` (same as high CVEs)

### Other Moderate (11 CVEs)
- postcss, qs, brace-expansion, ip-address, axios
- **Risk**: **LOW** - Transitive dependencies
- **Action**: Update when convenient

---

## Low Vulnerabilities (4)

All transitive dependencies in development tools.
- **Risk**: **MINIMAL**
- **Action**: No immediate action required

---

## Production Deployment Recommendation

### Immediate Actions (Before Production)
1. **Update Next.js** to `>=16.2.6` to address framework vulnerabilities
   ```bash
   pnpm update next@16.2.6
   ```

### Post-Launch Actions (Within 1-2 weeks)
1. Update vitest to `>=3.2.6` (UI vulnerability)
2. Update or remove OpenAPI generator to address axios/shell-quote issues
3. Update other development dependencies

### Acceptable Risks for Launch
- Development tool vulnerabilities (vitest, OpenAPI generator)
- Transitive dependencies not exposed in production
- Vulnerabilities in features not used (middleware, websockets, i18n)

---

## Mitigation Strategies

### Current Mitigations Already in Place
- ✅ Rate limiting on all public endpoints
- ✅ Input validation with class-validator + Zod
- ✅ Security headers (CSP, nosniff, etc.)
- ✅ CORS configuration
- ✅ No middleware or i18n features in current implementation
- ✅ No WebSocket support
- ✅ No file upload features (multer not used)

### Additional Mitigations (Optional)
- Add strict CSP headers
- Implement request size limits
- Add response caching with proper validation
- Monitor for unusual request patterns

---

## Dependency Health Score

| Category | Score | Notes |
|----------|-------|-------|
| Production Runtime | 7/10 | Next.js needs update |
| Development Tools | 6/10 | Vitest, OpenAPI generator |
| Transitive Dependencies | 8/10 | Most are low risk |
| Overall | 7/10 | Acceptable for launch with Next.js update |

---

## Recommended Update Timeline

### Phase 1: Pre-Production (Immediate)
- [ ] Update Next.js to `16.2.6`
- [ ] Run full test suite
- [ ] Verify build process

### Phase 2: Post-Launch Week 1
- [ ] Update vitest to `3.2.6`
- [ ] Evaluate OpenAPI generator necessity
- [ ] Update vite and other dev tools

### Phase 3: Post-Launch Week 2-4
- [ ] Update all remaining dependencies
- [ ] Run security audit
- [ ] Update documentation

---

## Conclusion

The current dependency state is **acceptable for production deployment** with one immediate action required:

1. **MUST**: Update Next.js to `>=16.2.6` before production launch
2. **SHOULD**: Update vitest and OpenAPI generator within 1-2 weeks post-launch
3. **CAN**: Update remaining dependencies during regular maintenance

The vulnerabilities are primarily in development tools and transitive dependencies, with minimal impact on production runtime. The existing security measures (rate limiting, input validation, security headers) provide adequate protection against the remaining risks.