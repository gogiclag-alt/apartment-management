#!/bin/bash

# Database seeding script
# This script seeds initial data like roles and admin user

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"

# Configuration
CONTAINER_NAME="${SERVER_CONTAINER_NAME:-apartment-server}"
SEED_PROGRAM="${SEED_PROGRAM:-Server.Seeder}"

echo "========================================="
echo "Seeding Database"
echo "========================================="

# Check if Server container is running
if ! docker ps --filter "name=${CONTAINER_NAME}" --format "{{.Names}}" | grep -q "${CONTAINER_NAME}"; then
    echo "Server container is not running. Please start it first with:"
    echo "  docker compose up -d"
    echo "Or run init-db.sh first to initialize the database."
    exit 1
fi

# Run seeder
echo "Running seeder program..."
docker exec "$CONTAINER_NAME" dotnet run --project /app/Server.Seed/Server.Seed.csproj

if [ $? -eq 0 ]; then
    echo "✅ Database seeded successfully!"
else
    echo "❌ Failed to seed database"
    exit 1
fi

echo "========================================="
echo "Default credentials:"
echo "  Email: admin@apartment.com"
echo "  Password: Admin123!"
echo "  (Please change after first login)"
echo "========================================="
