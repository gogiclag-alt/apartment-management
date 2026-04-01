# Apartment Management System - React Client

A modern, responsive web application for managing apartment complexes, tenants, and maintenance requests. Built with React 19, Ant Design, and Redux Toolkit.

![React](https://img.shields.io/badge/React-19.1.0-61dafb)
![Ant Design](https://img.shields.io/badge/Ant_Design-5.22.0-1890ff)
![Redux Toolkit](https://img.shields.io/badge/Redux_Toolkit-2.4.0-764abc)
![Vite](https://img.shields.io/badge/Vite-6.2.0-646cff)

## Features

### Authentication & Authorization
- User registration and login
- Role-based access control (Admin, Manager, Tenant)
- JWT token management with automatic refresh
- Secure API communication

### Dashboard (Role-based)
**Admin Dashboard:**
- Total apartments, occupancy rate, revenue estimates
- User management overview
- System logs monitoring

**Manager Dashboard:**
- Apartment and tenant overview
- Lease expiration alerts
- Quick action shortcuts

**Tenant Dashboard:**
- Personal apartment details
- Maintenance request history
- Lease document access

### Apartment Management
- Full CRUD operations
- Multiple photo upload with preview
- Photo deletion support
- Address, city, square meters, rooms, pricing
- Availability toggle (Available/Occupied)
- Search and filter capabilities

### Tenant Management
- Personal information management
- Email and phone validation
- Lease date tracking with validation
- Apartment assignment
- Status management (Active/Inactive/Pending)
- Email links (mailto:)

### Maintenance Request System
- Request creation and tracking
- Priority levels (Low, Medium, High, Urgent)
- Status workflow (Open, In Progress, Resolved, Closed)
- Assignment to staff members
- Photo attachments
- Timestamp tracking

### User Management (Admin)
- Create, edit, delete system users
- Role assignment (Admin, Manager, Tenant)
- Active/inactive status control
- Contact information management

### Technical Features
- Responsive layout with Ant Design Grid
- Loading states and error handling
- Form validation (required, email, phone, date ranges)
- Optimistic updates with Redux
- Real-time API caching with RTK Query
- Protected routes based on roles
- PWA-ready (optional)

## Technology Stack

| Component | Version | Purpose |
|-----------|---------|---------|
| React | 19.1.0 | UI Framework |
| React Router | 6.28.0 | Client-side routing |
| Redux Toolkit | 2.4.0 | State management |
| RTK Query | with RTK | API data fetching |
| Ant Design | 5.22.0 | UI components |
| Axios | 1.7.7 | HTTP client (fallback) |
| Vite | 6.2.0 | Build tool |
| Vitest | 3.1.4 | Testing framework |

## Project Structure

```
src/
├── components/
│   ├── Layout.jsx                  # Main layout with sidebar
│   ├── ProtectedRoute.jsx          # Route guard
│   ├── common/
│   │   └── ErrorBoundary.jsx       # Error handling wrapper
│   └── loading/
│       └── Spinner.jsx             # Loading indicator
├── hooks/
│   └── useAuth.js                  # Authentication hook
├── pages/
│   ├── Login.jsx
│   ├── Register.jsx
│   ├── Profile.jsx
│   ├── dashboard/
│   │   ├── AdminDashboard.jsx
│   │   ├── ManagerDashboard.jsx
│   │   └── TenantDashboard.jsx
│   ├── apartments/
│   │   ├── ApartmentList.jsx
│   │   ├── ApartmentForm.jsx
│   │   └── ApartmentDetail.jsx
│   ├── tenants/
│   │   ├── TenantList.jsx
│   │   ├── TenantForm.jsx
│   │   └── TenantDetail.jsx
│   ├── maintenance/
│   │   ├── MaintenanceList.jsx
│   │   └── MaintenanceForm.jsx
│   └── users/
│       ├── UserList.jsx
│       └── UserForm.jsx
├── store/
│   ├── index.js                    # Store configuration
│   ├── api.js                      # RTK Query base API
│   ├── api/
│   │   ├── authApi.js
│   │   ├── apartmentApi.js
│   │   ├── tenantApi.js
│   │   ├── maintenanceApi.js
│   │   ├── userApi.js
│   │   └── dashboardApi.js
│   └── slices/
│       ├── authSlice.js
│       ├── apartmentSlice.js
│       ├── tenantSlice.js
│       ├── maintenanceSlice.js
│       └── userSlice.js
├── styles/
│   └── app.css                     # Global styles
├── utils/
│   ├── constants.js                # App constants
│   ├── validators.js               # Form validation
│   └── storage.js                  # Local storage wrapper
├── test/
│   ├── setup.js                    # Test configuration
│   └── auth.test.jsx               # Example tests
├── main.jsx                        # App entry point
└── App.jsx                         # Main app with routing
```

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Backend API server running (compliant with endpoints defined in API section)

### Installation

1. **Clone the repository**
```bash
cd /home/lab/.openclaw/workspace-all/projects/apartment-management/src/Client
```

2. **Install dependencies**
```bash
npm install
```

3. **Configure environment**

Create `.env.development` and `.env.production` files (see Configuration section below).

4. **Start development server**
```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

5. **Build for production**
```bash
npm run build
```

6. **Preview production build**
```bash
npm run preview
```

## Configuration

### Environment Variables

#### `.env.development`
```env
VITE_API_URL=http://localhost:3000/api
VITE_APP_NAME=Apartment Management System
```

#### `.env.production`
```env
VITE_API_URL=https://api.yourdomain.com
VITE_APP_NAME=Apartment Management System
```

### Available Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build locally |
| `npm run test` | Run tests |
| `npm run test:ui` | Run tests with UI |
| `npm run coverage` | Generate test coverage report |
| `npm run lint` | Run ESLint |

## Docker Deployment

### Build and run with Docker

**Build the image:**
```bash
docker build -t apartment-management-client .
```

**Run container:**
```bash
docker run -d -p 80:80 --env-file .env.production apartment-management-client
```

### Docker Compose

Create `docker-compose.yml`:

```yaml
version: '3.8'
services:
  client:
    build: .
    ports:
      - "80:80"
    environment:
      - NODE_ENV=production
    restart: unless-stopped
```

Run:
```bash
docker-compose up -d
```

## API Integration

The client uses RTK Query to communicate with a RESTful backend API. All requests include the JWT token in the Authorization header.

### Expected API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `POST /auth/login` | Login user |
| `POST /auth/register` | Register new user |
| `POST /auth/logout` | Logout user |
| `GET /auth/me` | Get current user |
| `PUT /auth/profile` | Update profile |
| `POST /auth/change-password` | Change password |
| `GET /apartments` | List apartments (with filters) |
| `GET /apartments/:id` | Get apartment details |
| `POST /apartments` | Create apartment |
| `PUT /apartments/:id` | Update apartment |
| `DELETE /apartments/:id` | Delete apartment |
| `POST /apartments/:id/photos` | Upload photo |
| `DELETE /apartments/:id/photos/:photoId` | Delete photo |
| `GET /tenants` | List tenants |
| `GET /tenants/:id` | Get tenant details |
| `POST /tenants` | Create tenant |
| `PUT /tenants/:id` | Update tenant |
| `DELETE /tenants/:id` | Delete tenant |
| `GET /maintenance` | List maintenance requests |
| `GET /maintenance/:id` | Get request details |
| `POST /maintenance` | Create request |
| `PUT /maintenance/:id` | Update request |
| `DELETE /maintenance/:id` | Delete request |
| `GET /users` | List users (admin only) |
| `GET /dashboard/metrics` | Get admin metrics |
| `GET /dashboard/logs` | Get system logs (admin only) |
| `GET /dashboard/lease-alerts` | Get lease expiration alerts |

### Request/Response Formats

#### Login Request
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

#### Login Response
```json
{
  "token": "jwt_token_here",
  "user": {
    "_id": "userId",
    "firstName": "John",
    "lastName": "Doe",
    "email": "user@example.com",
    "role": "manager",
    "phone": "+1234567890"
  }
}
```

## Testing

### Run tests

```bash
npm test
```

### Run tests with coverage

```bash
npm run coverage
```

## Deployment

### Static Hosting

The `dist/` folder contains the compiled static assets. Upload to any static hosting service:

- **Netlify:** Drag & drop the `dist` folder
- **Vercel:** Import from GitHub and set output directory to `dist`
- **AWS S3 + CloudFront:** Upload to S3, configure CloudFront
- **Firebase Hosting:** `firebase deploy`

### Production Checklist

- [ ] Set correct `VITE_API_URL` in production environment
- [ ] Enable HTTPS
- [ ] Configure CORS on backend to allow client origin
- [ ] Set up CDN for static assets (optional)
- [ ] Enable gzip/brotli compression (handled by nginx in Docker)
- [ ] Test on staging environment first

## Development Guidelines

### Code Style

- Use functional components with React hooks
- Follow Ant Design component patterns
- Use TypeScript for type safety (recommended for new components)
- Implement proper error boundaries
- Use Redux Toolkit for state management
- Follow RTK Query patterns for API calls

### Component Structure

1. **Presentational components** - Only UI, no logic
2. **Container components** - Connect to Redux, contain business logic
3. **Page components** - Route components, coordinate containers

### Form Handling

- Use Ant Design Form components
- Leverage built-in validation rules
- Custom validators in `utils/validators.js`
- Server-side errors displayed in form fields

### API Integration

- Use RTK Query for all server communication
- Define endpoints in `store/api/` files
- Use generated hooks for data fetching
- Leverage automatic caching and refetching
- Use `invalidatesTags` for cache management

## Contributing

When adding new features:

1. Create API endpoints in appropriate `api/*.js` file
2. Add Redux slice if needed in `store/slices/`
3. Create page/component files
4. Add routes in `App.jsx`
5. Update documentation
6. Write tests for new functionality
7. Run linter and tests before committing

## Security Notes

- Always validate on the server
- Never store sensitive data in localStorage (except JWT)
- Use HTTPS in production
- Implement proper CORS on backend
- Set secure cookie attributes if using cookies
- Sanitize user inputs to prevent XSS
- Use Content Security Policy headers

## License

Proprietary - All Rights Reserved

## Support

For technical issues or questions, contact the development team.

---

**Built with React 19, Ant Design, and Redux Toolkit**