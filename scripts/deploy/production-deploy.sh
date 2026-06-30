#!/bin/bash
# Production Deployment Script for DevAtlas
# This script handles production deployment with safety checks

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Configuration
PRODUCTION_HOST="${PRODUCTION_HOST:-}"
PRODUCTION_USER="${PRODUCTION_USER:-deploy}"
PRODUCTION_KEY="${PRODUCTION_KEY:-$HOME/.ssh/id_ed25519}"
REMOTE_SCRIPT="/var/www/devatlas/shared/scripts/deploy-production.sh"
SMOKE_URL="${SMOKE_URL:-https://api.yourdomain.com}"
WEB_URL="${WEB_URL:-https://yourdomain.com}"

# Safety checks
echo "🔒 Production Deployment Safety Checks"
echo "======================================"

# Check if production host is set
if [ -z "$PRODUCTION_HOST" ]; then
    echo -e "${RED}❌ PRODUCTION_HOST environment variable not set${NC}"
    echo "Please set: export PRODUCTION_HOST=your-production-host"
    exit 1
fi

# Check if we're on main branch
CURRENT_BRANCH=$(git branch --show-current)
if [ "$CURRENT_BRANCH" != "main" ]; then
    echo -e "${YELLOW}⚠️  Warning: Not on main branch (current: $CURRENT_BRANCH)${NC}"
    read -p "Continue anyway? (y/N): " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
fi

# Check for uncommitted changes
if [ -n "$(git status --porcelain)" ]; then
    echo -e "${RED}❌ Uncommitted changes detected${NC}"
    echo "Please commit or stash changes before deploying"
    exit 1
fi

# Run pre-deployment checks
echo "🔍 Running pre-deployment checks..."
echo "======================================"

# Typecheck
echo "📋 Running typecheck..."
pnpm typecheck || { echo -e "${RED}❌ Typecheck failed${NC}"; exit 1; }

# Lint
echo "📋 Running lint..."
pnpm lint || { echo -e "${RED}❌ Lint failed${NC}"; exit 1; }

# Tests
echo "📋 Running tests..."
pnpm test || { echo -e "${RED}❌ Tests failed${NC}"; exit 1; }

# Build
echo "📋 Building..."
pnpm build || { echo -e "${RED}❌ Build failed${NC}"; exit 1; }

echo -e "${GREEN}✅ All pre-deployment checks passed${NC}"

# Get release information
COMMIT_SHA=$(git rev-parse HEAD)
COMMIT_SHORT=$(git rev-parse --short HEAD)
COMMIT_MESSAGE=$(git log -1 --pretty=format:%s)
RELEASE_LABEL="production-$(date +%Y%m%d-%H%M%S)"

echo "📦 Release Information"
echo "======================"
echo "Commit: $COMMIT_SHORT"
echo "Message: $COMMIT_MESSAGE"
echo "Label: $RELEASE_LABEL"

# Confirm deployment
echo ""
echo -e "${YELLOW}⚠️  READY TO DEPLOY TO PRODUCTION${NC}"
echo "This will deploy commit $COMMIT_SHORT to production"
echo ""
read -p "Continue with production deployment? (y/N): " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "Deployment cancelled"
    exit 1
fi

# Deploy
echo "🚀 Starting production deployment..."
echo "======================================"

SSH_ARGS="-i $PRODUCTION_KEY -o IdentitiesOnly=yes -o StrictHostKeyChecking=no"

# Execute remote deployment script
ssh $SSH_ARGS ${PRODUCTION_USER}@${PRODUCTION_HOST} \
    "export DEVATLAS_RELEASE_LABEL=$RELEASE_LABEL && \
     export DEVATLAS_RELEASE_COMMIT=$COMMIT_SHORT && \
     export DEVATLAS_RELEASE_SHA=$COMMIT_SHA && \
     export DEVATLAS_RELEASE_MESSAGE='$COMMIT_MESSAGE' && \
     $REMOTE_SCRIPT"

# Post-deployment verification
echo "🔍 Running post-deployment verification..."
echo "======================================"

# Health checks
echo "Checking API health..."
curl -fsS "${SMOKE_URL}/api/v1/health/live" || { echo -e "${RED}❌ API health check failed${NC}"; exit 1; }
curl -fsS "${SMOKE_URL}/api/v1/health/ready" || { echo -e "${RED}❌ API ready check failed${NC}"; exit 1; }

echo "Checking web accessibility..."
curl -fsS "${WEB_URL}" || { echo -e "${RED}❌ Web health check failed${NC}"; exit 1; }

# Smoke test
echo "Running smoke test..."
pnpm search:smoke -- --api "${SMOKE_URL}" --query "React" || { echo -e "${RED}❌ Smoke test failed${NC}"; exit 1; }

echo -e "${GREEN}✅ Production deployment completed successfully${NC}"
echo "Release label: $RELEASE_LABEL"
echo "Commit: $COMMIT_SHORT"