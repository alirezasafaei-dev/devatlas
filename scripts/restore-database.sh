#!/bin/bash
# Database Restore Script for DevAtlas
# This script restores a PostgreSQL database from a backup

set -e

# Configuration
DB_HOST="${DB_HOST:-localhost}"
DB_PORT="${DB_PORT:-5432}"
DB_NAME="${DB_NAME:-devatlas}"
DB_USER="${DB_USER:-devatlas}"
BACKUP_DIR="${BACKUP_DIR:-./backups}"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if backup file is provided
if [ -z "$1" ]; then
    echo "Usage: $0 <backup-file.sql.gz>"
    echo ""
    echo "Available backups:"
    ls -1t "$BACKUP_DIR"/devatlas-backup-*.sql.gz 2>/dev/null || echo "No backups found"
    exit 1
fi

BACKUP_FILE="$1"

# Check if backup file exists
if [ ! -f "$BACKUP_FILE" ]; then
    echo -e "${RED}❌ Backup file not found: $BACKUP_FILE${NC}"
    exit 1
fi

echo "⚠️  WARNING: This will replace the current database!"
echo "Database: $DB_NAME"
echo "Backup file: $BACKUP_FILE"
echo ""

# Confirm restore
read -p "Are you sure you want to restore? (yes/no): " -r
if [[ ! $REPLY =~ ^yes$ ]]; then
    echo "Restore cancelled"
    exit 1
fi

echo "🔄 Starting database restore..."

# Create a backup of current database before restore
echo "📦 Creating emergency backup of current database..."
EMERGENCY_BACKUP="${BACKUP_DIR}/emergency-backup-$(date +%Y%m%d-%H%M%S).sql.gz"
if PGPASSWORD="${DB_PASSWORD:-}" pg_dump -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" | gzip > "$EMERGENCY_BACKUP"; then
    echo -e "${GREEN}✅ Emergency backup created: $EMERGENCY_BACKUP${NC}"
else
    echo -e "${YELLOW}⚠️  Emergency backup failed, continuing anyway${NC}"
fi

# Drop existing database (except template databases)
echo "🗑️  Dropping existing database..."
PGPASSWORD="${DB_PASSWORD:-}" psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d postgres -c "DROP DATABASE IF EXISTS $DB_NAME;"

# Create new database
echo "🏗️  Creating new database..."
PGPASSWORD="${DB_PASSWORD:-}" psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d postgres -c "CREATE DATABASE $DB_NAME;"

# Restore from backup
echo "📥 Restoring from backup..."
if gunzip -c "$BACKUP_FILE" | PGPASSWORD="${DB_PASSWORD:-}" psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME"; then
    echo -e "${GREEN}✅ Database restored successfully${NC}"
else
    echo -e "${RED}❌ Database restore failed${NC}"
    echo "Attempting to restore from emergency backup..."
    if [ -f "$EMERGENCY_BACKUP" ]; then
        gunzip -c "$EMERGENCY_BACKUP" | PGPASSWORD="${DB_PASSWORD:-}" psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME"
        echo -e "${GREEN}✅ Emergency restore completed${NC}"
    fi
    exit 1
fi

# Verify restore
echo "🔍 Verifying restore..."
if PGPASSWORD="${DB_PASSWORD:-}" psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" -c "SELECT COUNT(*) FROM guides;" > /dev/null 2>&1; then
    echo -e "${GREEN}✅ Restore verification passed${NC}"
else
    echo -e "${YELLOW}⚠️  Restore verification failed (tables may not exist yet)${NC}"
fi

echo "📊 Restore summary:"
echo "Restored from: $BACKUP_FILE"
echo "Emergency backup: $EMERGENCY_BACKUP"
echo "Database: $DB_NAME"
echo "Host: $DB_HOST:$DB_PORT"