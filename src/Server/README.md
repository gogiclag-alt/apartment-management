# Apartment Management API - .NET 8

A production-grade RESTful Web API for apartment management built with .NET 8, Oracle Database, JWT authentication, and comprehensive audit logging.

## Features

- **Authentication & Authorization**: JWT-based authentication with role-based policies (Admin, Manager, Tenant)
- **CRUD Operations**: Full Create, Read, Update, Delete for Apartments, Tenants, and Users
- **File Uploads**: Photo uploads for apartments with automatic storage in wwwroot/uploads
- **Email Notifications**: Built-in email service for lease expiry warnings, maintenance updates, and welcome emails
- **Audit Logging**: Complete audit trail with before/after values for all changes
- **Serilog Integration**: Structured logging to console and daily rolling files
- **Health Checks**: Built-in health endpoints for monitoring
- **Oracle Database**: Uses Oracle.EntityFrameworkCore provider
- **Docker Support**: Multi-container Docker Compose setup for easy deployment

## Tech Stack

- **.NET 8** (ASP.NET Core Web API)
- **Oracle Database** (XE for development, any for production)
- **Entity Framework Core** with Oracle provider
- **JWT Bearer Authentication**
- **BCrypt** for password hashing
- **Serilog** for structured logging
- **FluentValidation** for DTO validation
- **SMTP Email** service
- **Docker & Docker Compose**

## Project Structure

```
src/Server/
├── ApartmentManagement.csproj
├── Program.cs
├── appsettings.json
├── appsettings.Development.json
├── appsettings.Production.json
├── Dockerfile
├── docker-compose.yml
├── scripts/
│   └── init-db.sql
├── wwwroot/
│   └── uploads/ (auto-created)
├── Models/
│   ├── Enums.cs
│   ├── Apartment.cs
│   ├── Tenant.cs
│   ├── User.cs
│   ├── AuditLog.cs
│   └── DTOs/
│       ├── AuthDTOs.cs
│       ├── ApartmentDTOs.cs
│       ├── TenantDTOs.cs
│       ├── UserDTOs.cs
│       ├── AuditLogDTOs.cs
│       └── PaginationDto.cs
├── Data/
│   ├── AppDbContext.cs
│   └── DbInitializer.cs
├── Services/
│   ├── IEmailService.cs
│   ├── SmtpEmailService.cs
│   ├── IFileUploadService.cs
│   ├── FileUploadService.cs
│   ├── IAuditService.cs
│   ├── AuditService.cs
│   ├── IJwtTokenService.cs
│   ├── JwtTokenService.cs
│   └── EmailHealthCheck.cs
├── Middleware/
│   ├── ExceptionMiddleware.cs
│   └── FluentValidationFilter.cs
├── Validators/
│   └── Validators.cs
├── Controllers/
│   ├── AuthController.cs
│   ├── ApartmentsController.cs
│   ├── TenantsController.cs
│   ├── UsersController.cs
│   └── AuditLogsController.cs
├── logs/ (auto-created)
└── bin/ (auto-created)
```

## Prerequisites

- [.NET 8 SDK](https://dotnet.microsoft.com/download/dotnet/8.0) (for local development)
- [Docker & Docker Compose](https://docs.docker.com/compose/install/) (recommended)
- Oracle Database (XE for dev, Standard/Enterprise for prod)
- SMTP email server credentials

## Quick Start (Docker - Recommended)

1. **Clone/Extract and Navigate**:
   ```bash
   cd /home/lab/.openclaw/workspace-all/projects/apartment-management/src/Server
   ```

2. **Start the Stack**:
   ```bash
   docker-compose up --build
   ```
   - This builds the API image, starts Oracle XE and the API
   - The API will be available at `http://localhost:5000`
   - Swagger UI at `http://localhost:5000/swagger`

3. **Initialize Database**:
   - The API includes automatic seeding (when `SeedDatabase=true` in config)
   - First run: an admin user is created with credentials:
     - Email: `admin@apartmentmanagement.com`
     - Password: `Admin123!`
     - Role: Admin

4. **Test the API**:
   - Use Swagger UI at `/swagger` to explore endpoints
   - Register a new user or login with admin credentials
   - Use the Bearer token in Authorization header

## Local Development (without Docker)

1. **Setup Oracle XE locally**:
   - Install Oracle Database XE or run via Docker:
     ```bash
     docker run -d \
       --name oracle-xe \
       -p 1521:1521 \
       -e ORACLE_PASSWORD=StrongPassword123! \
       -e ORACLE_DATABASE=XE \
       gvenzl/oracle-xe:21-slim
     ```
   - Wait ~5 minutes for database to be ready

2. **Create Database User**:
   - Connect as SYS:
     ```sql
     sqlplus sys/StrongPassword123!@localhost:1521/XE as sysdba
     ```
   - Run `scripts/init-db.sql` to create `apartment_user` with necessary privileges

3. **Configure AppSettings**:
   - Update `appsettings.Development.json` with your Oracle connection string:
     ```json
     "ConnectionStrings": {
       "OracleDb": "Host=localhost;Port=1521;ServiceName=XE;User Id=apartment_user;Password=YourPassword;"
     }
     ```
   - Set JWT key, email settings, etc.

4. **Restore & Build**:
   ```bash
   dotnet restore
   dotnet build
   ```

5. **Run EF Core Migrations**:
   ```bash
   dotnet ef migrations add InitialCreate
   dotnet ef database update
   ```

   *Note: If ef tool not installed:*
   ```bash
   dotnet tool install --global dotnet-ef
   ```

6. **Run the API**:
   ```bash
   dotnet run
   ```
   - API will listen on `http://localhost:5000` by default

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user (anyone)
- `POST /api/auth/login` - Login and receive JWT token (anyone)

### Apartments
- `GET /api/apartments` - List all apartments (supports pagination)
- `GET /api/apartments/{id}` - Get apartment by ID
- `GET /api/apartments/available` - Get available apartments
- `POST /api/apartments` - Create apartment (Admin/Manager only)
- `PUT /api/apartments/{id}` - Update apartment (Admin/Manager only)
- `DELETE /api/apartments/{id}` - Delete apartment (Admin/Manager only) - *only if not occupied*
- `POST /api/apartments/{id}/photos` - Upload photos (Admin/Manager only)
- `DELETE /api/apartments/{id}/photos/{photoIndex}` - Delete photo (Admin/Manager only)

### Tenants
- `GET /api/tenants` - List all tenants (with pagination)
- `GET /api/tenants/{id}` - Get tenant by ID
- `POST /api/tenants` - Create tenant (Admin/Manager only)
- `PUT /api/tenants/{id}` - Update tenant (Admin/Manager only)
- `DELETE /api/tenants/{id}` - Delete tenant (Admin/Manager only)
- `GET /api/tenants/expiring` - Get tenants with expiring leases (Admin/Manager only)
- `POST /api/tenants/{id}/send-lease-expiry` - Send lease expiry email (Admin/Manager only)

### Users (Admin only)
- `GET /api/users` - List all users
- `GET /api/users/{id}` - Get user by ID
- `POST /api/users` - Create user
- `PUT /api/users/{id}` - Update user
- `DELETE /api/users/{id}` - Delete user

### Audit Logs (Admin/Manager only)
- `GET /api/auditlogs` - List audit logs (with pagination)
- `GET /api/auditlogs/{id}` - Get audit log by ID
- `GET /api/auditlogs/entity/{entityType}/{entityId}` - Get logs for specific entity

### System
- `GET /health` - Health check endpoint
- `GET /` - API info page

## Using the API

1. **Authenticate**:
   - Send POST to `/api/auth/login` with credentials:
     ```json
     {
       "email": "admin@apartmentmanagement.com",
       "password": "Admin123!"
     }
     ```
   - Receive JWT token in response

2. **Call Protected Endpoints**:
   - Include token in Authorization header: `Bearer <token>`
   - Use appropriate role (Admin/Manager) for restricted endpoints

3. **Create Apartment**:
   ```json
   {
     "name": "Sunset Apt 101",
     "description": "Beautiful ocean view",
     "address": "123 Beach Blvd",
     "city": "Miami",
     "squareMeters": 85,
     "rooms": 2,
     "price": 1500.00,
     "isAvailable": true
   }
   ```

4. **Create Tenant**:
   ```json
   {
     "firstName": "John",
     "lastName": "Doe",
     "email": "john.doe@example.com",
     "phone": "+1-555-1234",
     "leaseStart": "2024-01-01T00:00:00Z",
     "leaseEnd": "2024-12-31T23:59:59Z",
     "apartmentId": 1
   }
   ```
   - This automatically marks the apartment as occupied

5. **Upload Photos**:
   - Use `multipart/form-data` to `POST /api/apartments/{id}/photos`
   - Photos are saved to `wwwroot/uploads/apartments/{id}/`
   - Paths are stored as relative paths in the apartment's `photoPaths` array

## Configuration

### Environment Variables (Docker/Production)

You can override any `appsettings.json` value via environment variables using `:` as separator:

- `ConnectionStrings__OracleDb` - Oracle connection string
- `Jwt__Key` - JWT signing key (min 32 characters)
- `Jwt__ExpiryInMinutes` - Token expiry in minutes
- `Email__Host` - SMTP host
- `Email__Port` - SMTP port
- `Email__UserName` - SMTP username
- `Email__Password` - SMTP password
- `Email__FromEmail` - From email address
- `Email__FromName` - From display name
- `SeedDatabase` - `true` to seed admin user on startup

### Connection String Format

The Oracle EF Core provider uses this format:
```
Host=localhost;Port=1521;ServiceName=XE;User Id=apartment_user;Password=StrongPassword123!;
```

## Logging

Logs are written to:
- Console (during development)
- Daily rolling files in `logs/apartments-.log`

Log levels can be configured in `appsettings.json` under `Serilog:MinimumLevel`.

All CRUD operations are logged with before/after values for audit purposes.

## Database Schema

### Tables

- `APARTMENTS` - Apartments data
- `TENANTS` - Tenants with lease information
- `USERS` - Application users for auth
- `AUDIT_LOGS` - Complete audit trail

### Relationships

- Tenant → Apartment (many-to-one)
- Apartment → Tenant (optional, for current occupant)
- AuditLog → User

EF Core migrations are used for schema management. Run `dotnet ef migrations add <name>` then `dotnet ef database update`.

## Production Deployment

### Build Production Docker Image

```bash
docker build -t apartment-api:prod --target final .
```

### Use Production appsettings

Set `ASPNETCORE_ENVIRONMENT=Production` in your container or hosting environment. Ensure:

1. Strong JWT key (32+ chars) stored securely
2. Production SMTP credentials configured
3. Oracle connection string points to production DB
4. `SeedDatabase=false` to avoid unwanted seeding
5. HTTPS enabled in production (set up reverse proxy like Nginx/Traefik)

### Health Checks

The API includes health checks for:
- Database connectivity
- Email service configuration

Check at `GET /health` for overall status.

## Troubleshooting

### Oracle Connection Issues

- Ensure Oracle XE container is healthy: `docker ps` and check logs
- Verify credentials in connection string
- Wait 2-3 minutes after starting Oracle for DB to be ready
- Use `sqlplus apartment_user/StrongPassword123!@localhost:1521/XE` to test connectivity

### Migrations Failures

- Ensure `Oracle.EntityFrameworkCore` package is installed
- Check that the `apartment_user` has CREATE privileges
- Oracle may require sequences for auto-increment IDs; use `ValueGeneratedOnAdd()`

### File Upload Permissions

- Docker: ensure volume permissions allow write
- Local: ensure `wwwroot/uploads` writable by the app user

### JWT Authentication Fails

- Verify token is sent as `Authorization: Bearer <token>`
- Check `Jwt:Key` matches between token generation and validation
- Keys must be identical; use at least 32 characters

## Contributing

This is a production-grade codebase. Please:

- Write unit tests for new features
- Use meaningful commit messages
- Follow existing naming conventions
- Update this README for any new configuration options

## License

Internal use only - GoGi Empire

---

**Built with ❤️ by Neo (Lead Developer)**
