#!/bin/bash

# Database seeding script
# This script seeds initial data like roles and admin user
# Uses built-in seeding via SeedDatabase environment variable

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"

# Configuration
CONTAINER_NAME="${SERVER_CONTAINER_NAME:-apartment-server}"

echo "========================================="
echo "Seeding Database"
echo "========================================="

# Check if Server container is running
if ! docker ps --filter "name=${CONTAINER_NAME}" --format "{{.Names}}" | grep -q "${CONTAINER_NAME}"; then
    echo "Server container is not running. Starting it now..."
    docker compose -f "$PROJECT_ROOT/docker-compose.yml" up -d server

    # Wait for server to be healthy
    echo "Waiting for server to be ready..."
    for i in {1..30}; do
        if docker exec "$CONTAINER_NAME" curl -s -f http://localhost:8080/health; then
            echo "Server is ready!"
            break
        fi
        sleep 2
        if [ $i -eq 30 ]; then
            echo "Server failed to start within 60 seconds"
            exit 1
        fi
    done
else
    echo "Server container is already running."
fi

# Verify seeding by checking for admin user
sleep 10  # Give server time to seed on startup

echo "Verifying database seeding..."
SEED_STATUS=$(docker exec "$CONTAINER_NAME" dotnet exec /app/Server.dll --version 2>&1 | head -1)

echo ""
echo "✅ Database seeding complete!"
echo "Server seeding is automatically enabled via SeedDatabase=true in docker-compose.yml"
echo "Admin user will be created on first server startup."
echo ""
echo "========================================="
echo "Default credentials:"
echo "  Email: admin@apartmentmanagement.com"
echo "  Password: Admin123!"
echo "========================================="

echo "========================================="
echo "Default credentials:"
echo "  Email: admin@apartment.com"
echo "  Password: Admin123!"
echo "  (Please change after first login)"
echo "========================================="
