# Human Action Checklist - Production Deployment

**Purpose**: This checklist contains all manual actions required to complete the production deployment of DevAtlas. All code work is complete; these are infrastructure and configuration tasks that require human intervention.

**Last Updated**: 2026-06-29
**Status**: Code Complete, Infrastructure Pending

---

## 🔴 CRITICAL BLOCKERS (Must Complete First)

### 1. Staging Server Access
- [ ] **Resolve SSL/connectivity issues** with staging.devatlas.ir
  - Current error: `SSL_ERROR_SYSCALL in connection to staging.devatlas.ir:443`
  - Test: `curl -k https://staging.devatlas.ir/api/v1/health/live`
  - Troubleshoot:
    - Check if staging server is running
    - Verify SSL certificate validity
    - Check firewall/network rules
    - Verify DNS resolution for staging.devatlas.ir

### 2. VPS Configuration
- [ ] **Configure VPS access credentials** in environment
  - Create or obtain VPS hosting credentials
  - Set environment variables:
    - `VPS` or `VPSNAME` in `.env.vps` or `.env`
    - SSH key path or password
    - VPS user (default: `dev13`)
    - VPS port (default: 22)
  - Test: `pnpm agent:vps --json` should show host and keyAvailable: true
  - Verify SSH access: `ssh <user>@<vps-host>`

### 3. GitHub Token Setup
- [ ] **Configure GitHub token** for remote CI/CD operations
  - Create GitHub Personal Access Token with repo permissions
  - Set environment variable:
    - `GITHUB_TOKEN` or `GH_TOKEN` in `.env.local` or system environment
  - Test: `pnpm agent:github status --json` should show remote workflow runs
  - Verify token has permissions for:
    - Repository read/write
    - Actions read/write
    - Workflow dispatch

---

## 🟡 HIGH PRIORITY (Required for Production)

### 4. Production Domain Configuration
- [ ] **Acquire production domain** (if not already owned)
  - Purchase domain from registrar
  - Choose domain name (e.g., devatlas.io, devatlas.com)
  - Configure DNS registrar account

- [ ] **Configure DNS records**
  - Point A record to production VPS IP
  - Configure CNAME for www subdomain (if needed)
  - Set up any required subdomains (api, docs, etc.)
  - Test DNS propagation: `nslookup <domain>`

### 5. SSL Certificate Setup
- [ ] **Obtain SSL certificate** for production domain
  - Option A: Let's Encrypt (free, auto-renewing)
  - Option B: Commercial SSL certificate
  - Configure certificate on VPS/web server
  - Test SSL: `curl https://<domain>/api/v1/health/live`
  - Verify certificate chain and expiration

### 6. Production Database Setup
- [ ] **Set up production database**
  - Create production database instance (PostgreSQL)
  - Set strong database password
  - Configure database firewall rules
  - Test connection: `psql -h <db-host> -U <user> -d <database>`

- [ ] **Configure production environment variables**
  - Set `DATABASE_URL` to production database
  - Set `APP_BASE_URL` to production API URL
  - Set `CORS_ORIGIN` to production web URL
  - Set `NEXT_PUBLIC_API_BASE_URL` to production API URL
  - Set `NEXT_PUBLIC_SITE_URL` to production web URL
  - Set `NODE_ENV=production`

---

## 🟢 MEDIUM PRIORITY (Operational Setup)

### 7. Production Monitoring Setup
- [ ] **Configure monitoring and alerting**
  - Set up uptime monitoring (e.g., UptimeRobot, Pingdom)
  - Configure error tracking (e.g., Sentry, Rollbar)
  - Set up log aggregation (e.g., LogDNA, Papertrail)
  - Configure alerting channels (email, Slack, SMS)

- [ ] **Test health endpoints**
  - Verify `/api/v1/health/live` responds correctly
  - Verify `/api/v1/health/ready` responds correctly
  - Verify `/api/v1/health/metrics` returns metrics
  - Set up monitoring for these endpoints

### 8. Backup and Recovery Setup
- [ ] **Configure database backups**
  - Set up automated database backups (daily at minimum)
  - Configure backup retention policy
  - Test backup restoration process
  - Document backup locations and access procedures

- [ ] **Configure application backups**
  - Set up code repository backups
  - Configure configuration backups
  - Document disaster recovery procedures

### 9. Security Hardening
- [ ] **Configure firewall rules**
  - Restrict SSH access to specific IPs
  - Only allow necessary ports (80, 443, 22)
  - Configure rate limiting at network level
  - Set up fail2ban or similar intrusion prevention

- [ ] **Security audit**
  - Review and update dependency vulnerabilities
  - Scan for security misconfigurations
  - Review API endpoint security
  - Test authentication and authorization

---

## 🔵 OPERATIONAL (Post-Deployment)

### 10. Content Migration
- [ ] **Prepare production content**
  - Gather production-ready guide/tool content
  - Organize content in appropriate directory structure
  - Validate content format and metadata
  - Test content parsing locally

- [ ] **Execute content ingestion**
  - `rsync -avz packages/content/content/ <vps-user>@<vps-host>:~/devatlas/packages/content/content/`
  - Verify: `ssh <vps> ls ~/devatlas/packages/content/content/guides/ | wc -l` should show 22

- [ ] **Execute content ingestion on VPS**
  - `CONTENT_DIR=./packages/content/content pnpm --filter @devatlas/api content:ingest`
  - Verify: output includes `{"event":"content-ingest-complete","summary":{"categories":10,"tags":101,"guides":22,"tools":15,...}}`

- [ ] **Run search reindex on VPS**
  - `pnpm --filter @devatlas/api search:reindex`
  - Verify: output includes `{"event":"search-reindex-complete","summary":{"guides":22,"tools":15,"total":37}}`

- [ ] **Verify production smoke tests**
  - `pnpm search:smoke --api https://api.devatlas.ir --query React --require-positive`

### 11. Performance Optimization
- [ ] **Configure CDN** (if applicable)
  - Set up CDN for static assets
  - Configure cache headers
  - Test CDN performance

- [ ] **Load testing**
  - Run load tests on production endpoints
  - Identify performance bottlenecks
  - Optimize database queries if needed
  - Configure caching strategies

### 12. Documentation Updates
- [ ] **Update production documentation**
  - Update API documentation with production URLs
  - Update runbooks with production procedures
  - Create incident response procedures
  - Document escalation paths

---

## 📋 VERIFICATION STEPS

### Pre-Deployment Verification
- [ ] Run: `pnpm lint && pnpm typecheck && pnpm test && pnpm build`
- [ ] Run: `pnpm health`
- [ ] Run: `pnpm doctor`
- [ ] Verify all tests pass locally
- [ ] Check dependency vulnerabilities: `pnpm audit`

### Staging Verification (Once Accessible)
- [ ] Run: `pnpm staging:readiness -- --sync-remote --insecure --smoke-query React`
- [ ] Run: `pnpm deploy:staging -- --sync-remote --smoke-query React`
- [ ] Test staging search: `pnpm search:smoke -- --api https://staging.devatlas.ir --query React --insecure`
- [ ] Verify staging health endpoints
- [ ] Test staging data rehearsal

### Production Deployment
- [ ] Deploy API to production
- [ ] Deploy Web to production
- [ ] Run database migrations: `DATABASE_URL=<prod-url> pnpm --filter @devatlas/api db:migrate`
- [ ] Ingest production content: `CONTENT_DIR=<path> pnpm --filter @devatlas/api content:ingest`
- [ ] Rebuild search index: `pnpm --filter @devatlas/api search:reindex`
- [ ] Test production health endpoints
- [ ] Test production search functionality
- [ ] Verify SSL certificate
- [ ] Test DNS resolution

### Post-Deployment Verification
- [ ] Test all main user flows
- [ ] Verify error monitoring is working
- [ ] Check logs for errors
- [ ] Test rollback procedures
- [ ] Document any issues encountered

---

## 🚨 EMERGENCY PROCEDURES

### Rollback Plan
- [ ] Identify last known good commit
- [ ] Test rollback procedure on staging
- [ ] Document rollback command
- [ ] Verify database rollback plan: `pnpm --filter @devatlas/api db:rollback:plan`

### Incident Response
- [ ] Set up incident communication channels
- [ ] Define severity levels
- [ ] Create escalation procedures
- [ ] Document incident response process

---

## 📞 SUPPORT CONTACTS

### Infrastructure Support
- VPS Provider: [Contact information]
- Domain Registrar: [Contact information]
- SSL Provider: [Contact information]

### Development Support
- Repository: https://github.com/alirezasafaei-dev/devatlas
- Documentation: `docs/deployment/operations-runbook.md`
- Issues: GitHub Issues

---

## ✅ COMPLETION CRITERIA

This checklist is complete when:
1. All 🔴 CRITICAL items are done
2. All 🟡 HIGH PRIORITY items are done
3. Production deployment is successful
4. All verification steps pass
5. Monitoring and alerting are operational
6. Backup and recovery procedures are tested

---

## 📝 NOTES

- All code work is complete - these are purely infrastructure tasks
- Refer to `docs/FINAL_STATUS.md` for complete system status
- Refer to `docs/deployment/operations-runbook.md` for operational procedures
- Refer to `docs/deployment/production-launch-checklist.md` for launch checklist

## 🔄 MAINTENANCE

This checklist should be reviewed and updated:
- After each production deployment
- When infrastructure changes
- When new security requirements are introduced
- Annually for general review