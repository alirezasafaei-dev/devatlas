#!/bin/bash
# Remote Production Deployment Script
# This script runs on the production server

set -e

# Configuration
DEPLOY_DIR="/var/www/devatlas"
REPO_DIR="${DEPLOY_DIR}/repo"
SHARED_DIR="${DEPLOY_DIR}/shared"
BACKUP_DIR="${DEPLOY_DIR}/backups"
LOG_FILE="${SHARED_DIR}/logs/deploy-$(date +%Y%m%d-%H%M%S).log"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Logging
log() {
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] $1" | tee -a "$LOG_FILE"
}

error() {
    echo -e "${RED}[ERROR] $1${NC}" | tee -a "$LOG_FILE"
}

success() {
    echo -e "${GREEN}[SUCCESS] $1${NC}" | tee -a "$LOG_FILE"
}

warning() {
    echo -e "${YELLOW}[WARNING] $1${NC}" | tee -a "$LOG_FILE"
}

# Environment variables from deploy script
RELEASE_LABEL="${DEVATLAS_RELEASE_LABEL:-production}"
RELEASE_COMMIT="${DEVATLAS_RELEASE_COMMIT:-unknown}"
RELEASE_SHA="${DEVATLAS_RELEASE_SHA:-unknown}"
RELEASE_MESSAGE="${DEVATLAS_RELEASE_MESSAGE:-no message}"

log "Starting production deployment"
log "Release: $RELEASE_LABEL"
log "Commit: $RELEASE_COMMIT"
log "Message: $RELEASE_MESSAGE"

# Create directories
mkdir -p "$BACKUP_DIR"
mkdir -p "$SHARED_DIR/logs"
mkdir -p "$SHARED_DIR/env"

# Backup current deployment
log "Creating backup of current deployment..."
if [ -d "$REPO_DIR" ]; then
    BACKUP_NAME="backup-$(date +%Y%m%d-%H%M%S)"
    cp -r "$REPO_DIR" "$BACKUP_DIR/$BACKUP_NAME"
    success "Backup created: $BACKUP_NAME"
else
    warning "No existing deployment to backup"
fi

# Pull latest code
log "Pulling latest code..."
if [ -d "$REPO_DIR" ]; then
    cd "$REPO_DIR"
    git fetch origin
    if [ -n "$DEVATLAS_TARGET_REF" ]; then
        git checkout "$DEVATLAS_TARGET_REF"
    else
        git checkout main
    fi
    git pull origin main
else
    log "Cloning repository..."
    git clone https://github.com/your-org/devatlas.git "$REPO_DIR"
    cd "$REPO_DIR"
fi

success "Code updated"

# Install dependencies
log "Installing dependencies..."
cd "$REPO_DIR"
pnpm install --frozen-lockfile --prod=false
success "Dependencies installed"

# Build
log "Building applications..."
if [ -f "$SHARED_DIR/env/web.env" ]; then
  export $(cat "$SHARED_DIR/env/web.env" | xargs)
fi
pnpm build

# Copy static assets for Next.js standalone mode
log "Copying static assets to standalone..."
WEB_DIR="$REPO_DIR/apps/web"
if [ -d "$WEB_DIR/.next" ]; then
    mkdir -p "$WEB_DIR/.next/standalone/apps/web/.next"
    cp -r "$WEB_DIR/.next/static" "$WEB_DIR/.next/standalone/apps/web/.next/static"
    if [ -d "$WEB_DIR/public" ]; then
        mkdir -p "$WEB_DIR/.next/standalone/apps/web/public"
        cp -r "$WEB_DIR/public"/* "$WEB_DIR/.next/standalone/apps/web/public/" 2>/dev/null || true
    fi
    success "Static assets copied to standalone"
fi

success "Build completed"

# Database migrations
log "Running database migrations..."
cd "$REPO_DIR/apps/api"
if [ -f "$SHARED_DIR/env/production.env" ]; then
    export $(cat "$SHARED_DIR/env/production.env" | xargs)
    pnpm --filter @devatlas/api db:migrate
    success "Database migrations completed"
else
    error "Production environment file not found"
    exit 1
fi

# Copy static assets to Next.js standalone
log "Copying static assets to standalone..."
WEB_DIR="$REPO_DIR/apps/web"
if [ -d "$WEB_DIR/.next" ]; then
    mkdir -p "$WEB_DIR/.next/standalone/apps/web/.next/static"
    cp -r "$WEB_DIR/.next/static"/* "$WEB_DIR/.next/standalone/apps/web/.next/static/"
    if [ -d "$WEB_DIR/public" ]; then
        mkdir -p "$WEB_DIR/.next/standalone/apps/web/public"
        cp -r "$WEB_DIR/public"/* "$WEB_DIR/.next/standalone/apps/web/public/" 2>/dev/null || true
    fi
    success "Static assets copied to standalone"
fi

# Restart services via PM2
log "Restarting services via PM2..."
RELEASE_PATH="$REPO_DIR"

# Stop old processes
pm2 stop devatlas-production-api devatlas-production-web 2>/dev/null || true
pm2 delete devatlas-production-api devatlas-production-web 2>/dev/null || true

# Start API (port 3021)
pm2 start "$RELEASE_PATH/apps/api/dist/apps/api/src/main.js" \
    --name devatlas-production-api \
    --cwd "$RELEASE_PATH/apps/api" \
    --node-args="--env-file=$SHARED_DIR/env/api.env" \
    --max-memory-restart 400M \
    --exp-backoff-restart-delay 100 \
    --max-restarts 10 \
    --restart-delay 5000

# Start Web (port 3020)
pm2 start "$RELEASE_PATH/apps/web/.next/standalone/apps/web/server.js" \
    --name devatlas-production-web \
    --cwd "$RELEASE_PATH/apps/web" \
    --interpreter-args="--env-file=$SHARED_DIR/env/web.env" \
    --max-memory-restart 400M \
    --exp-backoff-restart-delay 100 \
    --max-restarts 10 \
    --restart-delay 5000

pm2 save
success "Services restarted via PM2"

# Health checks
log "Running health checks..."
sleep 5

# Check API health (port 3021)
MAX_RETRIES=10
RETRY_COUNT=0
while [ $RETRY_COUNT -lt $MAX_RETRIES ]; do
    if curl -fsS http://localhost:3021/api/v1/health/live > /dev/null; then
        success "API health check passed"
        break
    else
        RETRY_COUNT=$((RETRY_COUNT + 1))
        warning "API health check failed (attempt $RETRY_COUNT/$MAX_RETRIES)"
        sleep 5
    fi
done

if [ $RETRY_COUNT -eq $MAX_RETRIES ]; then
    error "API health check failed after $MAX_RETRIES attempts"
    exit 1
fi

# Check web health (port 3020)
if curl -fsS http://localhost:3020 > /dev/null; then
    success "Web health check passed"
else
    warning "Web health check failed"
fi

# Cleanup old backups (keep last 5)
log "Cleaning up old backups..."
cd "$BACKUP_DIR"
ls -t | tail -n +6 | xargs -r rm -rf
success "Old backups cleaned up"

success "Production deployment completed successfully"
log "Deployment finished: $RELEASE_LABEL"