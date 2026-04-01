# DevOps Artifacts Summary

This document summarizes all DevOps artifacts created for the Apartment Management monolith.

---

## 📦 Files Created

### 1. Docker Compose
**File:** `docker-compose.yml`

- Defines 3 services: `oracle`, `server`, `client`
- Network: `apartment-net`
- Volumes: `oracle_data`, `uploads`
- Service dependencies and health checks
- Environment variables from `.env` files
- Ports: Oracle (1521), Server (5000→8080), Client (3000→80)

---

### 2. Dockerfiles

#### Server Dockerfile
**File:** `src/Server/Dockerfile`

Multi-stage build:
- Stage 1: `mcr.microsoft.com/dotnet/sdk:8.0` → restores, builds, publishes
- Stage 2: `mcr.microsoft.com/dotnet/aspnet:8.0` → runs the published app
- Exposes port 8080
- Auto-creates `wwwroot/uploads` directory

#### Client Dockerfile
**File:** `src/Client/Dockerfile`

Multi-stage build:
- Stage 1: `node:20-alpine` → installs deps, builds with `npm run build` (Vite)
- Stage 2: `nginx:alpine` → serves built files from `/usr/share/nginx/html`
- Exposes port 80

---

### 3. Environment Files

#### `.env.local` (Development)
**File:** `.env.local`

Pre-configured for local development:
- Oracle: `ORACLE_PASSWORD=OraclePassword123`, `ORACLE_DB=apartment_db`
- JWT: Dev secret key
- SMTP: Defaults to Mailtrap.io settings (change as needed)
- ASPNETCORE_ENVIRONMENT=Development

#### `.env.production` (Production Template)
**File:** `.env.production`

Placeholder values; **must be edited before production use**:
- All secrets marked `CHANGE_ME_`
- Instructions to replace with secure values
- SMTP uses SendGrid example
- Log level set to Warning

---

### 4. GitHub Actions CI/CD

**File:** `.github/workflows/ci.yml`

Workflow triggers:
- Push to `main` or `develop`
- Pull requests to `main`

Jobs:
| Job | Purpose |
|-----|---------|
| `build-server` | Setup .NET 8.0 → restore → build → test → upload coverage to Codecov |
| `build-client` | Setup Node 20 → npm ci → lint → build → test |
| `docker` | On main push: build & push images to Docker Hub if secrets present; otherwise just build locally |

Uses:
- `actions/checkout@v4`
- `actions/setup-dotnet@v4`
- `actions/setup-node@v4`
- `docker/build-push-action@v5`
- `docker/login-action@v3`
- `codecov/codecov-action@v3`

Image tags: `latest` and Git SHA

---

### 5. Shell Scripts

**Directory:** `scripts/`

#### `init-db.sh`
- Runs `dotnet ef database update` inside the server container
- Waits for server health check if container is not running
- Starts server if needed with `docker compose up -d server`
- Exit codes for CI/CD integration

#### `seed-data.sh`
- Executes seeding program to create default roles and admin user
- Assumes a seeder program exists (e.g., `Server.Seed` project or endpoint)
- Prints default credentials reminder

**Both scripts are executable (chmod +x).**

---

### 6. Documentation

**File:** `README.md`

Comprehensive DevOps section covers:
- Quick start
- Prerequisites
- Environment configuration (`.env.local`, `.env.production`)
- Running with Docker Compose
- Database management (init, seed, manual operations)
- Full CI/CD pipeline setup and GitHub secrets
- Development workflows for Server and Client
- Production deployment checklist
- SSL/TLS with Traefik example
- Troubleshooting guide

---

### 7. Ignore Files

#### `.dockerignore`
Excludes from Docker build context:
- Git files
- IDE configs
- Build outputs (`bin/`, `obj/`)
- Dependencies (`node_modules/`, `packages/`)
- Test results
- Environment files
- Docker-related files
- CI/CD (`.github/`)
- Scripts
- Misc OS/editor files

#### `.gitignore`
Similar to `.dockerignore` but for Git:
- Build outputs
- IDE configs
- Environment files (`*.env*` except examples)
- Docker-compose files (to avoid local overrides)
- CI/CD (`github/`)

---

## ⚙️ Manual Steps Required

### Docker Hub Setup (Optional for CI/CD)
1. Create Docker Hub account
2. Create repository (e.g., `yourusername/apartment-management-server`)
3. Create repository (e.g., `yourusername/apartment-management-client`)
4. Generate access token: Docker Hub → Settings → Security → New Access Token
5. Add GitHub repository secrets:
   - `DOCKERHUB_USERNAME`
   - `DOCKERHUB_TOKEN`

### SMTP Configuration
1. Sign up for email service (Mailtrap for dev, SendGrid/Mailgun/AWS SES for prod)
2. Update `.env.local` with Mailtrap credentials (or your local SMTP)
3. Update `.env.production` with production SMTP credentials
4. Test email sending after deployment

### JWT Secrets
1. Generate strong random secret (min 256-bit):
   ```bash
   openssl rand -base64 32
   ```
2. Update `JWT_KEY` in `.env.production`
3. (Optional) Update in `.env.local` for consistent testing

### Seeder Program
The `seed-data.sh` script expects a dedicated seeder program. You have options:

**Option A: Create a separate .NET console project** (recommended)
- Create `Server.Seed/Server.Seed.csproj`
- Implement seeding logic using your DbContext
- The script will run `dotnet run --project /app/Server.Seed/Server.Seed.csproj`

**Option B: Use a DB script**
- Modify `seed-data.sh` to run `sqlplus` commands against Oracle container
- Or use EF Core's `DbInitializer` class if already present

**Option C: HTTP endpoint**
- Add `/api/seed` endpoint in Server (protected!)
- Modify script to call `curl` with authentication

---

## ✅ Verification Checklist

- [ ] All files present in expected locations
- [ ] `docker-compose.yml` valid YAML (run `docker compose config`)
- [ ] Dockerfiles build without errors (`docker compose build`)
- [ ] `.env.local` contains valid development values
- [ ] `.env.production` edited with real production secrets
- [ ] GitHub Actions workflow enabled and secrets set (if using Docker Hub)
- [ ] Shell scripts executable (`chmod +x scripts/*.sh`)
- [ ] README reviewed and customized (add your links, license, etc.)
- [ ] Server project build and tests pass locally
- [ ] Client project build and tests pass locally
- [ ] Database migrations apply successfully (`./scripts/init-db.sh`)
- [ ] Seeder program implemented and tested (`./scripts/seed-data.sh`)

---

## 🚨 Important Notes

1. **Never commit `.env.local` or `.env.production`** — they contain secrets. These are in `.gitignore`.

2. **First run Oracle may take 1-2 minutes** to initialize. Health check accounts for this.

3. **Upload persistence:** The `uploads` volume persists photos across container restarts. Back up this volume in production.

4. **Oracle credentials:** Default is `system`/`OraclePassword123`. Change in production.

5. **Health checks:** Server depends on Oracle health. Client depends on Server health. Useful for orchestrators.

6. **Logging:** Log level controlled via `Logging__LogLevel__Default` env var. Use `Debug` in dev, `Warning` or `Error` in prod.

7. **Ports:** Ensure ports 1521, 5000, 3000 are available on host. Change in `docker-compose.yml` if needed.

---

## 📚 Next Steps

1. Test local development stack:
   ```bash
   docker compose up -d
   docker compose logs -f
   ```
2. Verify health endpoints
3. Run database init and seed
4. Access http://localhost:3000
5. Set up CI/CD in GitHub repository
6. Plan production deployment (SSL, firewall, backups)

---

**All artifacts are now ready for deployment!** 🎉
