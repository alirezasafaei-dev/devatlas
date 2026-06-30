#!/bin/bash
# Next.js Update Script for DevAtlas
# This script updates Next.js to address security vulnerabilities

set -e

echo "🔄 Updating Next.js to address security vulnerabilities..."

# Check current Next.js version
echo "📋 Current Next.js version:"
pnpm list next

# Update Next.js to 16.2.6
echo "⬆️  Updating Next.js to 16.2.6..."
pnpm update next@16.2.6

# Update React if needed (Next.js 16.2.6 requires React 19+)
echo "⬆️  Updating React to compatible version..."
pnpm update react@19.2.4 react-dom@19.2.4

# Verify versions
echo "✅ Updated versions:"
pnpm list next react react-dom

# Run typecheck
echo "🔍 Running typecheck..."
pnpm typecheck:web

# Run tests
echo "🧪 Running tests..."
pnpm test:web

# Build
echo "🏗️  Building..."
pnpm build:web

echo "✅ Next.js update completed successfully!"
echo "📝 Please review the changes and test the application thoroughly."