#!/bin/bash

# Database initialization script
# This script runs Entity Framework migrations to create/update the database schema

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"

# Configuration
CONTAINER_NAME="${SERVER_CONTAINER_NAME:-apartment-server}"
DOCKER_COMPOSE_FILE="${PROJECT_ROOT}/docker-compose.yml"

echo "========================================="
echo "Initializing Database"
echo "========================================="

# Check if Server container is running
if ! docker ps --filter "name=${CONTAINER_NAME}" --format "{{.Names}}" | grep -q "${CONTAINER_NAME}"; then
    echo "Server container is not running. Starting with docker compose..."
    docker compose -f "$DOCKER_COMPOSE_FILE" up -d server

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

# Run migrations
echo "Running database migrations..."
docker exec "$CONTAINER_NAME" dotnet ef database update

if [ $? -eq 0 ]; then
    echo "✅ Database initialized successfully!"
else
    echo "❌ Failed to initialize database"
    exit 1
fi

echo "========================================="
echo "Done!"
echo "========================================="
