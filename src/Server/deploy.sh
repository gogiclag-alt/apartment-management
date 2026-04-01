#!/bin/bash

# Apartment Management API - Deployment Script

set -e

echo "=================================="
echo "Apartment Management API Setup"
echo "=================================="

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "Docker is not installed. Please install Docker and Docker Compose first."
    exit 1
fi

# Build and start services
echo "Building and starting Docker containers..."
docker-compose up --build -d

# Wait for Oracle to be ready
echo "Waiting for Oracle database to be ready..."
sleep 180

# Run health check
echo "Checking API health..."
if curl -s http://localhost:5000/health > /dev/null; then
    echo "✓ API is running"
else
    echo "✗ API health check failed"
    docker-compose logs api
    exit 1
fi

# Display access information
echo ""
echo "=================================="
echo "Setup Complete!"
echo "=================================="
echo ""
echo "Services running:"
echo "  - API: http://localhost:5000"
echo "  - Swagger UI: http://localhost:5000/swagger"
echo "  - Oracle: localhost:1521"
echo ""
echo "Default admin credentials:"
echo "  Email: admin@apartmentmanagement.com"
echo "  Password: Admin123!"
echo ""
echo "To view logs:"
echo "  docker-compose logs -f api"
echo ""
echo "To stop:"
echo "  docker-compose down"
echo ""
