#!/bin/bash
# =============================================================================
# DevAtlas VPS Health Check
# =============================================================================
# Quick status check for the production VPS.
#
# Usage:
#   bash scripts/deploy/check-vps.sh           # summary
#   bash scripts/deploy/check-vps.sh --full    # detailed check
# =============================================================================

set -euo pipefail

VPS_HOST="${VPS_HOST:-193.93.169.32}"
VPS_USER="${VPS_USER:-ubuntu}"
VPS_KEY="${VPS_KEY:-$HOME/.ssh/id_ed25519}"
SSH_ARGS=(-i "$VPS_KEY" -o IdentitiesOnly=yes -o StrictHostKeyChecking=no -o ConnectTimeout=10)

RED='\033[0;31m'; GREEN='\033[0;32m'; YELLOW='\033[1;33m'; BLUE='\033[0;34m'; NC='\033[0m'

remote() { ssh "${SSH_ARGS[@]}" "${VPS_USER}@${VPS_HOST}" "$@"; }

FULL_CHECK=false
[[ "${1:-}" == "--full" ]] && FULL_CHECK=true

echo -e "${BLUE}DevAtlas VPS Health Check${NC}"
echo "========================="
echo ""

# Connectivity
if ! remote "echo ok" &>/dev/null; then
    echo -e "${RED}✗ Cannot reach VPS${NC}"
    exit 1
fi
echo -e "${GREEN}✓ VPS reachable${NC}"

# System resources
remote "
echo '--- System ---'
hostname
uptime
echo ''
echo '--- Disk ---'
df -h / | tail -1
echo ''
echo '--- Memory ---'
free -h | grep Mem
"

# PM2 processes
echo ""
echo -e "${BLUE}PM2 Processes${NC}"
remote "pm2 list"

# Port listeners
echo ""
remote "
echo '--- Port Listeners ---'
ss -tlnp | grep -E '3020|3021' || echo 'No devatlas ports listening'
"

# API health
echo ""
API_HEALTH=$(remote "curl -s http://localhost:3021/api/v1/health/live 2>/dev/null" || echo "FAIL")
if echo "$API_HEALTH" | grep -q '"status":"ok"'; then
    echo -e "${GREEN}✓ API health: OK${NC}"
else
    echo -e "${RED}✗ API health: FAIL${NC}"
    echo "  Response: $API_HEALTH"
fi

# Web health
WEB_CODE=$(remote "curl -s -o /dev/null -w '%{http_code}' http://localhost:3020 2>/dev/null" || echo "000")
if [ "$WEB_CODE" = "200" ]; then
    echo -e "${GREEN}✓ Web health: HTTP $WEB_CODE${NC}"
else
    echo -e "${RED}✗ Web health: HTTP $WEB_CODE${NC}"
fi

# External checks
echo ""
API_EXT=$(curl -fsS "https://api.devatlas.ir/api/v1/health/live" 2>/dev/null || echo "FAIL")
if echo "$API_EXT" | grep -q '"status":"ok"'; then
    echo -e "${GREEN}✓ External API: OK${NC}"
else
    echo -e "${RED}✗ External API: FAIL${NC}"
fi

WEB_EXT=$(curl -fsS -o /dev/null -w '%{http_code}' "https://devatlas.ir" 2>/dev/null || echo "000")
if [ "$WEB_EXT" = "200" ]; then
    echo -e "${GREEN}✓ External Web: HTTP $WEB_EXT${NC}"
else
    echo -e "${RED}✗ External Web: HTTP $WEB_EXT${NC}"
fi

# CSS check
CSS_EXT=$(curl -fsS -o /dev/null -w '%{http_code}' "https://devatlas.ir/_next/static/chunks/0sbwije3~2x-4.css" 2>/dev/null || echo "000")
if [ "$CSS_EXT" = "200" ]; then
    echo -e "${GREEN}✓ Static CSS: loaded${NC}"
else
    echo -e "${YELLOW}⚠ Static CSS: HTTP $CSS_EXT${NC}"
fi

if $FULL_CHECK; then
    echo ""
    echo -e "${BLUE}Full Content Check${NC}"
    remote "
        cd /var/www/devatlas/releases/production/\$(ls -t /var/www/devatlas/releases/production | head -1) 2>/dev/null && \
        export \$(cat /var/www/devatlas/shared/env/production.env | xargs) && \
        echo 'Guides:' && psql \"\$DATABASE_URL\" -t -c 'SELECT count(*) FROM \"Guide\";' 2>/dev/null && \
        echo 'Tools:' && psql \"\$DATABASE_URL\" -t -c 'SELECT count(*) FROM \"Tool\";' 2>/dev/null && \
        echo 'Tags:' && psql \"\$DATABASE_URL\" -t -c 'SELECT count(*) FROM \"Tag\";' 2>/dev/null && \
        echo 'Categories:' && psql \"\$DATABASE_URL\" -t -c 'SELECT count(*) FROM \"Category\";' 2>/dev/null && \
        echo 'Search Documents:' && psql \"\$DATABASE_URL\" -t -c 'SELECT count(*) FROM search_documents;' 2>/dev/null
    " || echo "Could not query database"

    echo ""
    echo -e "${BLUE}Releases${NC}"
    remote "ls -lt /var/www/devatlas/releases/production/ 2>/dev/null | head -5"

    echo ""
    echo -e "${BLUE}Nginx Sites${NC}"
    remote "ls /etc/nginx/sites-enabled/"

    echo ""
    echo -e "${BLUE}SSL Certificates${NC}"
    remote "sudo certbot certificates 2>/dev/null | grep -E 'Certificate|Expiry|Domains' || echo 'certbot not available'"
fi

echo ""
echo -e "${BLUE}=========================${NC}"
