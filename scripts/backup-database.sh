#!/bin/bash
# Database Backup Script for DevAtlas
# This script creates automated backups of the PostgreSQL database

set -e

# Configuration
DB_HOST="${DB_HOST:-localhost}"
DB_PORT="${DB_PORT:-5432}"
DB_NAME="${DB_NAME:-devatlas}"
DB_USER="${DB_USER:-devatlas}"
BACKUP_DIR="${BACKUP_DIR:-./backups}"
RETENTION_DAYS="${RETENTION_DAYS:-7}"
TIMESTAMP=$(date +%Y%m%d-%H%M%S)
BACKUP_FILE="${BACKUP_DIR}/devatlas-backup-${TIMESTAMP}.sql.gz"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Create backup directory
mkdir -p "$BACKUP_DIR"

echo "🗄️  Starting database backup..."
echo "Database: $DB_NAME"
echo "Host: $DB_HOST:$DB_PORT"
echo "Backup file: $BACKUP_FILE"

# Create backup
if PGPASSWORD="${DB_PASSWORD:-}" pg_dump -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" | gzip > "$BACKUP_FILE"; then
    echo -e "${GREEN}✅ Backup created successfully${NC}"
    echo "File: $BACKUP_FILE"
    echo "Size: $(du -h "$BACKUP_FILE" | cut -f1)"
else
    echo -e "${RED}❌ Backup failed${NC}"
    exit 1
fi

# Cleanup old backups
echo "🧹 Cleaning up old backups (keeping last $RETENTION_DAYS days)..."
find "$BACKUP_DIR" -name "devatlas-backup-*.sql.gz" -mtime +$RETENTION_DAYS -delete
echo -e "${GREEN}✅ Old backups cleaned up${NC}"

# Verify backup
echo "🔍 Verifying backup..."
if gunzip -t "$BACKUP_FILE"; then
    echo -e "${GREEN}✅ Backup verification passed${NC}"
else
    echo -e "${RED}❌ Backup verification failed${NC}"
    exit 1
fi

echo "📊 Backup summary:"
echo "Latest backup: $BACKUP_FILE"
echo "Total backups: $(ls -1 "$BACKUP_DIR"/devatlas-backup-*.sql.gz 2>/dev/null | wc -l)"
echo "Total size: $(du -sh "$BACKUP_DIR" | cut -f1)"