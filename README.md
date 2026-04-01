# Apartment Management Monolith

A comprehensive apartment management system with Oracle database backend, .NET server API, and modern web client.

## 🏗️ Architecture

- **Server**: ASP.NET Core 8.0 Web API with Oracle Database
- **Client**: Modern JavaScript frontend (Vue.js/React/Angular)
- **Database**: Oracle XE for data persistence
- **Deployment**: Docker Compose orchestration

---

## 📚 Table of Contents

- [Quick Start](#quick-start)
- [Prerequisites](#prerequisites)
- [Environment Configuration](#environment-configuration)
- [Running the Application](#running-the-application)
- [Database Management](#database-management)
- [CI/CD Pipeline](#cicd-pipeline)
- [Development](#development)
- [Production Deployment](#production-deployment)
- [Troubleshooting](#troubleshooting)

---

## 🚀 Quick Start

1. Clone the repository
2. Copy `.env.local` to configure local settings
3. Run `docker compose up -d`
4. Access the application:
   - Client: http://localhost:3000
   - API: http://localhost:5000
   - Oracle: localhost:1521 (XE service)

---

## 📋 Prerequisites

- Docker 20.10+
- Docker Compose 2.0+
- (Optional) .NET 8.0 SDK for local development
- (Optional) Node.js 20.x for frontend development

---

## 🔧 Environment Configuration

The application uses environment variables for configuration. Two files are provided:

### `.env.local` (Development)
Contains default values for local development. Already configured with:
- Oracle credentials
- JWT secrets
- SMTP defaults (using Mailtrap for testing)

Edit this file to customize your local setup.

### `.env.production` (Production)
Placeholder values for production deployment. **Must edit before deploying!**
- Set strong, unique passwords
- Configure real SMTP credentials
- Update API URLs to your domain
- Set proper JWT secrets

---

## 🏃 Running the Application

### Using Docker Compose (Recommended)

```bash
# Start all services
docker compose up -d

# View logs
docker compose logs -f

# Stop services
docker compose down

# Stop and remove volumes (WARNING: deletes data)
docker compose down -v
```

### Access Points

- **Web Client**: http://localhost:3000
- **API Server**: http://localhost:5000
- **Health Check**: http://localhost:5000/health
- **Oracle Database**: localhost:1521 (Service: XE)
  - Username: `system`
  - Password: From `.env.local` (default: `OraclePassword123`)

---

## 🗄️ Database Management

### Initializing the Database

The database is automatically initialized on first startup. However, you can manually run migrations:

```bash
# Run the init script
./scripts/init-db.sh

# Or manually via docker exec
docker exec apartment-server dotnet ef database update
```

### Seeding Initial Data

To create default roles and admin user:

```bash
./scripts/seed-data.sh

# Default admin credentials:
# Email: admin@apartment.com
# Password: Admin123!
```

**Important**: Change the admin password immediately after first login!

### Manual Database Operations

Connect to Oracle database:

```bash
# Using sqlplus inside the Oracle container
docker exec -it apartment-oracle sqlplus system/${ORACLE_PASSWORD}@//localhost:1521/${ORACLE_DB}

# Using a local client (if installed)
sqlplus system/${ORACLE_PASSWORD}@//localhost:1521/${ORACLE_DB}
```

---

## 🔄 CI/CD Pipeline

The project includes a GitHub Actions workflow (`.github/workflows/ci.yml`) that:

1. **Builds and tests Server** (.NET 8.0)
2. **Builds and tests Client** (Node.js 20.x)
3. **Builds and pushes Docker images** on push to `main` branch
   - Server image: `docker.io/username/apartment-management-server:latest`
   - Client image: `docker.io/username/apartment-management-client:latest`

### Setting up GitHub Secrets

For Docker Hub push, add these repository secrets:

| Secret | Description |
|--------|-------------|
| `DOCKERHUB_USERNAME` | Your Docker Hub username |
| `DOCKERHUB_TOKEN` | Docker Hub access token (Settings → Security → New Access Token) |

### Manual Docker Build

If you don't want to use GitHub Actions or need a local build:

```bash
# Build all images
docker compose build

# Build specific service
docker compose build server
docker compose build client

# View built images
docker images | grep apartment
```

---

## 💻 Development

### Server Development

```bash
cd src/Server

# Restore packages
dotnet restore

# Build
dotnet build

# Run with hot reload (outside Docker)
dotnet run --urls http://localhost:5000

# Add migration
dotnet ef migrations add MigrationName

# Apply migration
dotnet ef database update
```

### Client Development

```bash
cd src/Client

# Install dependencies
npm ci

# Development server (hot reload)
npm run dev

# Build for production
npm run build

# Lint
npm run lint
```

---

## 🚢 Production Deployment

### 1. Prepare Environment

- Set all variables in `.env.production`
- Configure DNS to point to your server
- Set up SMTP provider (SendGrid, Mailgun, AWS SES, etc.)
- Obtain SSL certificates (Let's Encrypt recommended)

### 2. Deploy to Server

```bash
# Clone repository on server
git clone <repository-url>
cd apartment-management

# Copy production env
cp .env.production .env

# Edit .env with actual values
nano .env  # or use your editor

# Pull and start services
docker compose pull
docker compose up -d

# Initialize database (if fresh deployment)
./scripts/init-db.sh

# Seed data (first time only)
./scripts/seed-data.sh
```

### 3. SSL/TLS with Traefik (Optional)

For automatic SSL, add Traefik to `docker-compose.yml`:

```yaml
services:
  traefik:
    image: traefik:v3.0
    command:
      - "--api.insecure=true"
      - "--providers.docker=true"
      - "--providers.docker.exposedbydefault=false"
      - "--entrypoints.web.address=:80"
      - "--entrypoints.websecure.address=:443"
      - "--certificatesresolvers.mytlschallenge.acme.tlschallenge=true"
      - "--certificatesresolvers.mytlschallenge.acme.email=your-email@example.com"
      - "--certificatesresolvers.mytlschallenge.acme.storage=/letsencrypt/acme.json"
    ports:
      - "80:80"
      - "443:443"
      - "8080:8080"  # Dashboard
    volumes:
      - /var/run/docker.sock:/var/run/docker.sock:ro
      - ./letsencrypt:/letsencrypt
    networks:
      - apartment-net
```

Then add `labels` to your services for Traefik routing.

---

## 🔍 Troubleshooting

### Server won't start / health check failing

Check logs:
```bash
docker compose logs server
docker compose logs oracle
```

Ensure Oracle is healthy before server starts:
```bash
docker compose ps
```

Oracle can take 1-2 minutes to initialize on first run.

### Database connection errors

Verify environment variables:
```bash
docker exec apartment-server env | grep -i oracle
```

Test connection:
```bash
docker exec apartment-server curl -s -f http://localhost:8080/health || echo "Server not healthy"
```

### Client cannot connect to API

Check `VUE_APP_API_URL` in `.env.local`. Should be `http://localhost:5000` for local dev.

### SMTP not working

Use Mailtrap for testing: https://mailtrap.io
Update SMTP credentials in `.env.local`.

---

## 📝 License

[Your License Here]

---

## 👥 Contributing

[Your Contributing Guidelines Here]

---

## 🆘 Support

For issues, feature requests, or questions:
- Open a GitHub issue
- Contact: [your contact info]

---

**Built with ❤️ by the GoGi Empire Tech Team**
