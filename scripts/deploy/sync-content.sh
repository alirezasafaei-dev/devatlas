#!/bin/bash
# =============================================================================
# DevAtlas Content Sync
# =============================================================================
# Sync MDX content to VPS, ingest into DB, rebuild search index.
#
# Usage:
#   bash scripts/deploy/sync-content.sh              # sync + ingest + reindex
#   bash scripts/deploy/sync-content.sh --sync-only  # just rsync files
#   bash scripts/deploy/sync-content.sh --ingest-only # just ingest + reindex (no rsync)
# =============================================================================

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_DIR="$(cd "$SCRIPT_DIR/../.." && pwd)"

VPS_HOST="${VPS_HOST:-193.93.169.32}"
VPS_USER="${VPS_USER:-ubuntu}"
VPS_KEY="${VPS_KEY:-$HOME/.ssh/id_ed25519}"
SSH_ARGS=(-i "$VPS_KEY" -o IdentitiesOnly=yes -o StrictHostKeyChecking=no -o ConnectTimeout=10)

DEPLOY_BASE="/var/www/devatlas"
SHARED_DIR="$DEPLOY_BASE/shared"
RELEASES_DIR="$DEPLOY_BASE/releases/production"

RED='\033[0;31m'; GREEN='\033[0;32m'; YELLOW='\033[1;33m'; BLUE='\033[0;34m'; NC='\033[0m'
log()  { echo -e "${BLUE}[$(date '+%H:%M:%S')]${NC} $1"; }
ok()   { echo -e "${GREEN}[$(date '+%H:%M:%S')] ✓${NC} $1"; }
warn() { echo -e "${YELLOW}[$(date '+%H:%M:%S')] ⚠${NC} $1"; }
fail() { echo -e "${RED}[$(date '+%H:%M:%S')] ✗${NC} $1"; exit 1; }

remote() { ssh "${SSH_ARGS[@]}" "${VPS_USER}@${VPS_HOST}" "$@"; }

SYNC_ONLY=false
INGEST_ONLY=false
for arg in "$@"; do
    case "$arg" in
        --sync-only)   SYNC_ONLY=true ;;
        --ingest-only) INGEST_ONLY=true ;;
        --help|-h)
            echo "Usage: $0 [--sync-only] [--ingest-only]"
            exit 0
            ;;
    esac
done

# Find latest release
LATEST_RELEASE=$(remote "ls -t $RELEASES_DIR 2>/dev/null | head -1")
if [ -z "$LATEST_RELEASE" ]; then
    fail "No releases found on VPS. Run deploy.sh first."
fi
REMOTE_RELEASE="$RELEASES_DIR/$LATEST_RELEASE"
log "Using release: $LATEST_RELEASE"

# Step 1: Rsync content
if ! $INGEST_ONLY; then
    log "Syncing content files to VPS..."
    rsync -avz --quiet --progress \
        -e "ssh ${SSH_ARGS[*]}" \
        "$REPO_DIR/packages/content/content/" \
        "${VPS_USER}@${VPS_HOST}:${REMOTE_RELEASE}/packages/content/content/"
    ok "Content files synced"
fi

if $SYNC_ONLY; then
    ok "Sync complete (--sync-only mode)"
    exit 0
fi

# Step 2: Ingest content
log "Ingesting content into database..."
remote "
    cd $REMOTE_RELEASE
    export \$(cat $SHARED_DIR/env/production.env | xargs)
    CONTENT_DIR=./packages/content/content pnpm --filter @devatlas/api content:ingest
" || fail "Content ingest failed"
ok "Content ingested"

# Step 3: Rebuild search index
log "Rebuilding search index..."
remote "
    cd $REMOTE_RELEASE
    export \$(cat $SHARED_DIR/env/production.env | xargs)
    CONTENT_DIR=./packages/content/content pnpm --filter @devatlas/api search:reindex
" || fail "Search reindex failed"
ok "Search index rebuilt"

# Step 4: Verify
log "Verifying content..."
remote "
    export \$(cat $SHARED_DIR/env/production.env | xargs)
    echo 'Guides:' && psql \"\$DATABASE_URL\" -t -c 'SELECT count(*) FROM \"Guide\";' 2>/dev/null | tr -d ' '
    echo 'Tools:' && psql \"\$DATABASE_URL\" -t -c 'SELECT count(*) FROM \"Tool\";' 2>/dev/null | tr -d ' '
    echo 'Search Docs:' && psql \"\$DATABASE_URL\" -t -c 'SELECT count(*) FROM search_documents;' 2>/dev/null | tr -d ' '
" || warn "Verification query failed"

echo ""
ok "Content sync complete!"
