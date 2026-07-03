#!/bin/bash
# =============================================================================
# DevAtlas Production Deployment Script
# =============================================================================
# One-command production deployment: rsync, build, migrate, ingest, restart.
#
# Usage:
#   bash scripts/deploy/deploy.sh                    # full deploy
#   bash scripts/deploy/deploy.sh --skip-build       # skip local build
#   bash scripts/deploy/deploy.sh --skip-content     # skip content ingest
#   bash scripts/deploy/deploy.sh --skip-migrate     # skip DB migrations
#   bash scripts/deploy/deploy.sh --dry-run          # show what would happen
#   bash scripts/deploy/deploy.sh --status           # check VPS status only
#
# Environment variables (all optional, have defaults):
#   VPS_HOST       - production VPS IP (default: 193.93.169.32)
#   VPS_USER       - SSH user (default: ubuntu)
#   VPS_KEY        - SSH key path (default: ~/.ssh/id_ed25519)
#   RELEASE_LABEL  - custom release label (default: auto-generated timestamp)
# =============================================================================

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_DIR="$(cd "$SCRIPT_DIR/../.." && pwd)"

# ── Colors ──────────────────────────────────────────────────────────────────
RED='\033[0;31m'; GREEN='\033[0;32m'; YELLOW='\033[1;33m'; BLUE='\033[0;34m'; NC='\033[0m'

log()    { echo -e "${BLUE}[$(date '+%H:%M:%S')]${NC} $1"; }
ok()     { echo -e "${GREEN}[$(date '+%H:%M:%S')] ✓${NC} $1"; }
warn()   { echo -e "${YELLOW}[$(date '+%H:%M:%S')] ⚠${NC} $1"; }
fail()   { echo -e "${RED}[$(date '+%H:%M:%S')] ✗${NC} $1"; exit 1; }

# ── Configuration ───────────────────────────────────────────────────────────
VPS_HOST="${VPS_HOST:-193.93.169.32}"
VPS_USER="${VPS_USER:-ubuntu}"
VPS_KEY="${VPS_KEY:-$HOME/.ssh/id_ed25519}"
SSH_ARGS=(-i "$VPS_KEY" -o IdentitiesOnly=yes -o StrictHostKeyChecking=no -o ConnectTimeout=10)

DEPLOY_BASE="/var/www/devatlas"
SHARED_DIR="$DEPLOY_BASE/shared"
RELEASES_DIR="$DEPLOY_BASE/releases/production"
RELEASE_LABEL="${RELEASE_LABEL:-production-$(date +%Y%m%dT%H%M%SZ)}"
REMOTE_RELEASE="$RELEASES_DIR/$RELEASE_LABEL"
PRODUCTION_URL="https://devatlas.ir"
API_URL="https://api.devatlas.ir"

# ── Parse flags ─────────────────────────────────────────────────────────────
SKIP_BUILD=false
SKIP_CONTENT=false
SKIP_MIGRATE=false
DRY_RUN=false
STATUS_ONLY=false

for arg in "$@"; do
    case "$arg" in
        --skip-build)    SKIP_BUILD=true ;;
        --skip-content)  SKIP_CONTENT=true ;;
        --skip-migrate)  SKIP_MIGRATE=true ;;
        --dry-run)       DRY_RUN=true ;;
        --status)        STATUS_ONLY=true ;;
        --help|-h)
            echo "Usage: $0 [--skip-build] [--skip-content] [--skip-migrate] [--dry-run] [--status]"
            exit 0
            ;;
        *) warn "Unknown flag: $arg" ;;
    esac
done

# ── Remote helper ───────────────────────────────────────────────────────────
remote() {
    ssh "${SSH_ARGS[@]}" "${VPS_USER}@${VPS_HOST}" "$@"
}

# ── Status check mode ──────────────────────────────────────────────────────
if $STATUS_ONLY; then
    log "Checking VPS status..."
    echo ""
    remote "
        echo '=== VPS Host ==='
        hostname
        echo ''
        echo '=== Disk ==='
        df -h / | tail -1
        echo ''
        echo '=== Memory ==='
        free -h | grep Mem
        echo ''
        echo '=== PM2 Processes ==='
        pm2 list
        echo ''
        echo '=== Ports ==='
        ss -tlnp | grep -E '3020|3021' || echo 'No devatlas ports listening'
        echo ''
        echo '=== API Health ==='
        curl -s http://localhost:3021/api/v1/health/live 2>/dev/null || echo 'API not responding'
        echo ''
        echo '=== Web Health ==='
        curl -s -o /dev/null -w 'HTTP %{http_code}' http://localhost:3020 2>/dev/null || echo 'Web not responding'
        echo ''
        echo ''
        echo '=== Content Count ==='
        cd $DEPLOY_BASE/releases/production/\$(ls -t $RELEASES_DIR | head -1) 2>/dev/null && \
            export \$(cat $SHARED_DIR/env/production.env | xargs) && \
            psql \"\$DATABASE_URL\" -t -c 'SELECT count(*) FROM \"Guide\";' 2>/dev/null | tr -d ' ' || echo 'Could not query'
        echo ' guides'
        cd $DEPLOY_BASE/releases/production/\$(ls -t $RELEASES_DIR | head -1) 2>/dev/null && \
            export \$(cat $SHARED_DIR/env/production.env | xargs) && \
            psql \"\$DATABASE_URL\" -t -c 'SELECT count(*) FROM \"Tool\";' 2>/dev/null | tr -d ' ' || echo 'Could not query'
        echo ' tools'
        echo ''
        echo '=== Releases ==='
        ls -lt $RELEASES_DIR 2>/dev/null | head -5
    "
    exit 0
fi

# ── Step 0: Pre-flight checks ──────────────────────────────────────────────
log "DevAtlas Production Deployment"
echo "================================"
echo "  VPS:       $VPS_USER@$VPS_HOST"
echo "  Release:   $RELEASE_LABEL"
echo "  URL:       $PRODUCTION_URL"
echo "  API:       $API_URL"
echo ""

# Check we're on main
BRANCH=$(git -C "$REPO_DIR" branch --show-current)
if [ "$BRANCH" != "main" ]; then
    warn "Not on main branch (current: $BRANCH)"
    read -p "Continue anyway? (y/N): " -n 1 -r
    echo
    [[ ! $REPLY =~ ^[Yy]$ ]] && exit 1
fi

# Check for uncommitted changes
if [ -n "$(git -C "$REPO_DIR" status --porcelain)" ]; then
    fail "Uncommitted changes. Commit or stash before deploying."
fi

# Check VPS connectivity
log "Checking VPS connectivity..."
if ! remote "echo ok" &>/dev/null; then
    fail "Cannot SSH to $VPS_USER@$VPS_HOST"
fi
ok "VPS reachable"

if $DRY_RUN; then
    log "DRY RUN — would deploy $RELEASE_LABEL to $VPS_HOST"
    exit 0
fi

# ── Step 1: Local build ─────────────────────────────────────────────────────
if ! $SKIP_BUILD; then
    log "Running full verification + build..."
    cd "$REPO_DIR"
    pnpm lint       || fail "Lint failed"
    pnpm typecheck  || fail "Typecheck failed"
    pnpm test       || fail "Tests failed"
    pnpm build      || fail "Build failed"
    ok "Build complete"
else
    warn "Skipping build (--skip-build)"
fi

# ── Step 2: Create release directory on VPS ─────────────────────────────────
log "Creating release directory on VPS..."
remote "mkdir -p $REMOTE_RELEASE"
ok "Release dir created"

# ── Step 3: Rsync code to VPS ──────────────────────────────────────────────
log "Syncing code to VPS (excluding .git, node_modules, dist, .next)..."
rsync -avz --quiet --progress \
    --exclude='.git' \
    --exclude='node_modules' \
    --exclude='.next' \
    --exclude='dist' \
    --exclude='tmp' \
    --exclude='.turbo' \
    --exclude='coverage' \
    -e "ssh ${SSH_ARGS[*]}" \
    "$REPO_DIR/" "${VPS_USER}@${VPS_HOST}:${REMOTE_RELEASE}/"
ok "Code synced"

# ── Step 4: Install deps + build on VPS ────────────────────────────────────
log "Installing dependencies on VPS..."
remote "cd $REMOTE_RELEASE && pnpm install --frozen-lockfile" || fail "Install failed"
ok "Dependencies installed"

log "Building on VPS..."
remote "
  cd $REMOTE_RELEASE
  if [ -f \"$SHARED_DIR/env/web.env\" ]; then
    export \$(cat \"$SHARED_DIR/env/web.env\" | xargs)
  fi
  pnpm build
" || fail "Build failed"
ok "Build complete on VPS"

# ── Step 5: Copy static assets to standalone ────────────────────────────────
log "Copying static assets to Next.js standalone..."
remote "
    WEB='$REMOTE_RELEASE/apps/web'
    mkdir -p \"\$WEB/.next/standalone/apps/web/.next/static\"
    cp -r \"\$WEB/.next/static\"/* \"\$WEB/.next/standalone/apps/web/.next/static/\" 2>/dev/null || true
    mkdir -p \"\$WEB/.next/standalone/apps/web/public\"
    cp -r \"\$WEB/public\"/* \"\$WEB/.next/standalone/apps/web/public/\" 2>/dev/null || true
"
ok "Static assets copied"

# ── Step 6: Database migrations ─────────────────────────────────────────────
if ! $SKIP_MIGRATE; then
    log "Running database migrations..."
    remote "
        cd $REMOTE_RELEASE/apps/api
        export \$(cat $SHARED_DIR/env/production.env | xargs)
        pnpm --filter @devatlas/api db:migrate
    " || fail "Migrations failed"
    ok "Migrations complete"
else
    warn "Skipping migrations (--skip-migrate)"
fi

# ── Step 7: Content ingest + search reindex ─────────────────────────────────
if ! $SKIP_CONTENT; then
    log "Ingesting content..."
    remote "
        cd $REMOTE_RELEASE
        export \$(cat $SHARED_DIR/env/production.env | xargs)
        CONTENT_DIR=./packages/content/content pnpm --filter @devatlas/api content:ingest
    " || warn "Content ingest had issues (non-fatal)"
    ok "Content ingested"

    log "Rebuilding search index..."
    remote "
        cd $REMOTE_RELEASE
        export \$(cat $SHARED_DIR/env/production.env | xargs)
        CONTENT_DIR=./packages/content/content pnpm --filter @devatlas/api search:reindex
    " || warn "Search reindex had issues (non-fatal)"
    ok "Search index rebuilt"
else
    warn "Skipping content (--skip-content)"
fi

# ── Step 8: Restart PM2 processes ───────────────────────────────────────────
log "Restarting PM2 processes..."
remote "
    # Stop old processes
    pm2 stop devatlas-production-api devatlas-production-web 2>/dev/null || true
    pm2 delete devatlas-production-api devatlas-production-web 2>/dev/null || true
    sleep 2

    # Kill any orphaned processes on our ports
    kill -9 \$(lsof -ti:3020) 2>/dev/null || true
    kill -9 \$(lsof -ti:3021) 2>/dev/null || true
    sleep 1

    # Start API (port 3021)
    pm2 start $REMOTE_RELEASE/apps/api/dist/apps/api/src/main.js \
        --name devatlas-production-api \
        --cwd $REMOTE_RELEASE/apps/api \
        --node-args=\"--env-file=$SHARED_DIR/env/api.env\" \
        --max-memory-restart 400M \
        --exp-backoff-restart-delay 100 \
        --max-restarts 10 \
        --restart-delay 5000

    # Start Web (port 3020)
    pm2 start $REMOTE_RELEASE/apps/web/.next/standalone/apps/web/server.js \
        --name devatlas-production-web \
        --cwd $REMOTE_RELEASE/apps/web \
        --interpreter-args=\"--env-file=$SHARED_DIR/env/web.env\" \
        --max-memory-restart 400M \
        --exp-backoff-restart-delay 100 \
        --max-restarts 10 \
        --restart-delay 5000

    pm2 save
" || fail "PM2 restart failed"
ok "PM2 processes restarted"

# ── Step 9: Health checks ───────────────────────────────────────────────────
log "Waiting for services to start..."
sleep 5

log "Running health checks..."
MAX_RETRIES=10
RETRY=0
while [ $RETRY -lt $MAX_RETRIES ]; do
    if remote "curl -fsS http://localhost:3021/api/v1/health/live" &>/dev/null; then
        ok "API health check passed"
        break
    fi
    RETRY=$((RETRY + 1))
    warn "API health check attempt $RETRY/$MAX_RETRIES"
    sleep 3
done

if [ $RETRY -eq $MAX_RETRIES ]; then
    fail "API health check failed after $MAX_RETRIES attempts"
fi

if remote "curl -fsS http://localhost:3020" &>/dev/null; then
    ok "Web health check passed"
else
    warn "Web health check failed (may need more time)"
fi

# ── Step 10: External verification ──────────────────────────────────────────
log "Verifying external access..."
if curl -fsS "$API_URL/api/v1/health/live" &>/dev/null; then
    ok "External API access: $API_URL"
else
    warn "External API access failed (may be DNS propagation)"
fi

if curl -fsS "$PRODUCTION_URL" &>/dev/null; then
    ok "External web access: $PRODUCTION_URL"
else
    warn "External web access failed (may be DNS propagation)"
fi

# ── Step 11: Cleanup old releases (keep last 3) ────────────────────────────
log "Cleaning up old releases..."
remote "
    cd $RELEASES_DIR
    ls -dt */ | tail -n +4 | xargs -r rm -rf
"
ok "Old releases cleaned"

# ── Done ────────────────────────────────────────────────────────────────────
echo ""
echo -e "${GREEN}================================${NC}"
echo -e "${GREEN}  Deployment Complete!${NC}"
echo -e "${GREEN}================================${NC}"
echo "  Release:  $RELEASE_LABEL"
echo "  Web:      $PRODUCTION_URL"
echo "  API:      $API_URL"
echo "  Health:   $API_URL/api/v1/health/live"
echo ""
