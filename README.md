# Secure Task Management System

A secure, role-based task management system built with NestJS and Angular in an NX monorepo. Implements comprehensive RBAC with JWT authentication, organization-level data isolation, and audit logging.

## 📋 Table of Contents

- [Setup Instructions](#setup-instructions)
- [Architecture Overview](#architecture-overview)
- [Data Model](#data-model)
- [Access Control Implementation](#access-control-implementation)
- [API Documentation](#api-documentation)
- [Testing](#testing)
- [Future Considerations](#future-considerations)

## 🚀 Setup Instructions

### Prerequisites

- **Node.js** v18 or higher
- **npm** (comes with Node.js)
- **Git** (for cloning the repository)

### Installation

1. **Clone the repository** (if applicable):
   ```bash
   git clone <repository-url>
   cd secure-task-management-system
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

### Environment Configuration

The application uses default configuration for development. For production, create a `.env` file in the root directory:

```env
# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=1h

# Database Configuration
DB_TYPE=sqlite
DB_DATABASE=secure-task-management.sqlite

# Server Configuration
PORT=3000
```

**Note:** The current implementation uses hardcoded JWT secret (`'your-secret-key'`) for development. In production, use environment variables.

### Running the Application

#### Start Backend (NestJS)

```bash
npm run start:dev
```

The backend will start on `http://localhost:3000`

On first startup, the seed service automatically creates:
- **Organization**: "Main Org"
- **Test Users** (all with password: `password123`):
  - `owner@test.com` (OWNER role)
  - `admin@test.com` (ADMIN role)
  - `viewer@test.com` (VIEWER role)

#### Start Frontend (Angular)

In a **new terminal window**:

```bash
npm run serve:frontend
```

The frontend will start on `http://localhost:4200`

#### Access the Application

1. Open your browser and navigate to: `http://localhost:4200`
2. You'll be redirected to the login page
3. Use one of the test credentials above to log in

### Quick Start Commands

```bash
# Install dependencies
npm install

# Start backend (Terminal 1)
npm run start:dev

# Start frontend (Terminal 2)
npm run serve:frontend

# Build frontend for production
npm run build:frontend

# Run backend tests
npm test
```

## 🏗️ Architecture Overview

### NX Monorepo Structure

```
secure-task-management-system/
├── apps/
│   └── dashboard/              # Angular 19 frontend application
│       └── src/
│           ├── app/
│           │   ├── auth/       # Authentication components & services
│           │   ├── tasks/      # Task management components
│           │   └── core/       # Core services (JWT interceptor)
│           ├── environments/    # Environment configuration
│           └── main.ts         # Application bootstrap
│
├── src/                        # NestJS backend (equivalent to apps/api/)
│   ├── auth/                  # Authentication module (JWT, guards, strategies)
│   ├── tasks/                 # Task management module
│   ├── users/                 # User entity
│   ├── organizations/         # Organization entity
│   ├── audit/                 # Audit logging service
│   ├── seed/                  # Database seeding service
│   ├── app.module.ts          # Root module
│   └── main.ts                # Application entry point
│
├── dist/                       # Build output directory
├── node_modules/              # Dependencies
├── package.json               # Project dependencies and scripts
├── nx.json                    # NX workspace configuration
├── tsconfig.json              # TypeScript configuration
└── README.md                  # This file
```

### Architecture Rationale

**NX Monorepo Benefits:**
- **Code Sharing**: Shared TypeScript interfaces and types between frontend and backend
- **Unified Build**: Single command to build/test all applications
- **Dependency Management**: Centralized package management
- **Developer Experience**: Consistent tooling and configuration

**Modular Design:**
- **Backend**: NestJS modules for clear separation of concerns (auth, tasks, audit)
- **Frontend**: Angular standalone components with feature-based organization
- **Shared Logic**: RBAC decorators and guards reusable across modules

### Shared Libraries

While the current implementation embeds shared logic within modules, the architecture supports extraction to `libs/`:

- **libs/data/**: Would contain shared DTOs and TypeScript interfaces
- **libs/auth/**: Would contain reusable RBAC decorators and guards

Current implementation keeps these within `src/auth/` for simplicity, but they're designed to be easily extractable.

## 📊 Data Model

### Entity Relationship Diagram

```
┌─────────────────┐
│  Organization   │
├─────────────────┤
│ id (PK)         │
│ name            │
│ parentId (FK)   │──┐
└─────────────────┘  │
       │             │
       │ 1           │ (self-reference)
       │             │
       │ *           │
┌──────▼─────────────▼──┐
│       User            │
├───────────────────────┤
│ id (PK)               │
│ email (unique)        │
│ passwordHash          │
│ role (OWNER/ADMIN/    │
│       VIEWER)         │
│ organizationId (FK)   │
└───────────────────────┘
       │
       │ 1
       │
       │ *
┌──────▼──────────────┐
│       Task           │
├──────────────────────┤
│ id (PK)              │
│ title                │
│ description          │
│ category             │
│ status (Todo/In       │
│        Progress/Done)│
│ organizationId (FK)  │
│ createdById (FK)     │
│ createdAt            │
│ updatedAt            │
└──────────────────────┘
```

### Schema Details

#### Organization Entity

- **Purpose**: Represents organizational units with 2-level hierarchy support
- **Fields**:
  - `id`: Primary key
  - `name`: Unique organization name
  - `parentId`: Reference to parent organization (null for root organizations)
- **Relationships**:
  - One-to-Many with `User`
  - One-to-Many with `Task`

#### User Entity

- **Purpose**: Represents system users with role-based access
- **Fields**:
  - `id`: Primary key
  - `email`: Unique email address (used for authentication)
  - `passwordHash`: Bcrypt-hashed password (never stored in plain text)
  - `role`: Enum (`OWNER`, `ADMIN`, `VIEWER`)
  - `organizationId`: Foreign key to Organization
- **Security**: Passwords are hashed using bcrypt with salt rounds

#### Task Entity

- **Purpose**: Represents tasks that users can manage
- **Fields**:
  - `id`: Primary key
  - `title`: Task title (required)
  - `description`: Task description (optional)
  - `category`: Task category (e.g., "Work", "Personal")
  - `status`: Enum (`Todo`, `InProgress`, `Done`)
  - `organizationId`: Foreign key to Organization (for data isolation)
  - `createdById`: Foreign key to User (task creator)
  - `createdAt`: Timestamp of creation
  - `updatedAt`: Timestamp of last update
- **Access Control**: Tasks are scoped by organization

### Organization Hierarchy

The system supports a **2-level hierarchy**:
- **Root Organizations**: `parentId = null`
- **Child Organizations**: `parentId` references parent organization ID

**Current Implementation**: For simplicity, the system enforces **same-organization-only** access. Users can only access tasks from their own organization, not parent/child organizations. This can be extended to support hierarchical visibility.

## 🔐 Access Control Implementation

### Role-Based Access Control (RBAC)

#### Roles and Permissions

| Action | OWNER | ADMIN | VIEWER |
|--------|-------|-------|--------|
| View Tasks | ✅ | ✅ | ✅ |
| Create Tasks | ✅ | ✅ | ❌ |
| Update Tasks | ✅ | ✅ | ❌ |
| Delete Tasks | ✅ | ✅ | ❌ |
| View Audit Log | ✅ | ✅ | ❌ |

#### Role Inheritance

The system implements **role inheritance** with the following hierarchy:

```
OWNER (highest privileges)
  └── ADMIN
      └── VIEWER (lowest privileges)
```

**Implementation Logic:**
- **OWNER**: Can perform all actions (OWNER, ADMIN, and VIEWER actions)
- **ADMIN**: Can perform ADMIN and VIEWER actions
- **VIEWER**: Can only perform VIEWER actions

**Code Location**: `src/auth/roles.guard.ts` implements the inheritance logic:

```typescript
const roleHierarchy = {
  OWNER: ['OWNER', 'ADMIN', 'VIEWER'],
  ADMIN: ['ADMIN', 'VIEWER'],
  VIEWER: ['VIEWER']
};
```

### JWT Authentication Integration

#### Token Structure

JWT tokens contain the following payload:
```json
{
  "sub": 1,              // User ID
  "role": "ADMIN",       // User role
  "orgId": 1,            // Organization ID
  "iat": 1234567890,     // Issued at
  "exp": 1234571490      // Expiration
}
```

#### Authentication Flow

1. **Login**: User submits email/password to `POST /auth/login`
2. **Validation**: Backend validates credentials against database
3. **Token Generation**: Backend generates JWT with user ID, role, and organization ID
4. **Token Storage**: Frontend stores token in `localStorage`
5. **Request Interception**: Angular interceptor (`jwt.interceptor.ts`) automatically attaches token to all API requests
6. **Token Verification**: Backend verifies token on each request using `JwtAuthGuard`
7. **Role Checking**: `RolesGuard` validates user has required role for the action

#### Guards and Decorators

**Backend Guards** (`src/auth/`):
- `JwtAuthGuard`: Verifies JWT token validity
- `RolesGuard`: Checks if user has required role (with inheritance)
- `@Roles()` decorator: Specifies required roles for endpoints

**Frontend Guards** (`apps/dashboard/src/app/auth/`):
- `authGuard`: Protects routes, redirects to login if not authenticated
- `jwtInterceptor`: Automatically adds JWT token to HTTP requests

### Organization-Level Data Isolation

**Implementation**: All task queries are automatically scoped to the user's organization:

```typescript
// Tasks are filtered by organizationId from JWT token
const tasks = await this.taskRepository.find({
  where: { organization: { id: userOrgId } }
});
```

**Security**: Users cannot access tasks from other organizations, even if they know the task ID (returns 404 for security).

### Access Control Decorators

**Usage Example**:
```typescript
@Controller('tasks')
@UseGuards(JwtAuthGuard)  // Verify JWT token
export class TasksController {
  @Post()
  @UseGuards(RolesGuard)   // Check role
  @Roles('OWNER', 'ADMIN') // Required roles
  async create(@Body() dto: CreateTaskDto) {
    // Only OWNER and ADMIN can access
  }
}
```

## 📡 API Documentation

### Base URL

```
http://localhost:3000
```

### Authentication

All protected endpoints require a JWT token in the `Authorization` header:

```
Authorization: Bearer <your-jwt-token>
```

### Endpoints

#### POST /auth/login

Authenticate and receive JWT token.

**Request:**
```json
{
  "email": "admin@test.com",
  "password": "password123"
}
```

**Response:** `201 Created`
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Error Responses:**
- `401 Unauthorized`: Invalid credentials

---

#### GET /tasks

List all tasks in the user's organization.

**Authentication:** Required (JWT)

**Permissions:** OWNER, ADMIN, VIEWER

**Response:** `200 OK`
```json
[
  {
    "id": 1,
    "title": "Complete project documentation",
    "description": "Write comprehensive README",
    "category": "Work",
    "status": "Todo",
    "organization": {
      "id": 1,
      "name": "Main Org"
    },
    "createdBy": {
      "id": 2,
      "email": "admin@test.com"
    },
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T10:30:00.000Z"
  }
]
```

---

#### POST /tasks

Create a new task.

**Authentication:** Required (JWT)

**Permissions:** OWNER, ADMIN only

**Request:**
```json
{
  "title": "New Task",
  "description": "Task description (optional)",
  "category": "Work",
  "status": "Todo"
}
```

**Response:** `201 Created`
```json
{
  "id": 2,
  "title": "New Task",
  "description": "Task description (optional)",
  "category": "Work",
  "status": "Todo",
  "organization": { "id": 1, "name": "Main Org" },
  "createdBy": { "id": 2, "email": "admin@test.com" },
  "createdAt": "2024-01-15T11:00:00.000Z",
  "updatedAt": "2024-01-15T11:00:00.000Z"
}
```

**Error Responses:**
- `401 Unauthorized`: Missing or invalid token
- `403 Forbidden`: Insufficient permissions (VIEWER role)
- `400 Bad Request`: Validation errors

---

#### PUT /tasks/:id

Update an existing task.

**Authentication:** Required (JWT)

**Permissions:** OWNER, ADMIN only

**Request:**
```json
{
  "title": "Updated Title",
  "status": "In Progress"
}
```

**Response:** `200 OK`
```json
{
  "id": 1,
  "title": "Updated Title",
  "description": "Original description",
  "category": "Work",
  "status": "In Progress",
  "organization": { "id": 1, "name": "Main Org" },
  "createdBy": { "id": 2, "email": "admin@test.com" },
  "createdAt": "2024-01-15T10:30:00.000Z",
  "updatedAt": "2024-01-15T11:15:00.000Z"
}
```

**Error Responses:**
- `401 Unauthorized`: Missing or invalid token
- `403 Forbidden`: Insufficient permissions
- `404 Not Found`: Task not found or belongs to different organization

---

#### DELETE /tasks/:id

Delete a task.

**Authentication:** Required (JWT)

**Permissions:** OWNER, ADMIN only

**Response:** `200 OK`
```json
{
  "message": "Task deleted successfully"
}
```

**Error Responses:**
- `401 Unauthorized`: Missing or invalid token
- `403 Forbidden`: Insufficient permissions
- `404 Not Found`: Task not found or belongs to different organization

---

#### GET /audit-log

Get audit log entries.

**Authentication:** Required (JWT)

**Permissions:** OWNER, ADMIN only

**Response:** `200 OK`
```json
[
  {
    "timestamp": "2024-01-15T10:30:00.000Z",
    "action": "TASK_CREATED",
    "userId": 2,
    "userEmail": "admin@test.com",
    "userRole": "ADMIN",
    "details": "Task 'Complete project documentation' created"
  },
  {
    "timestamp": "2024-01-15T11:00:00.000Z",
    "action": "TASK_UPDATED",
    "userId": 2,
    "userEmail": "admin@test.com",
    "userRole": "ADMIN",
    "details": "Task ID 1 status changed to 'In Progress'"
  }
]
```

**Error Responses:**
- `401 Unauthorized`: Missing or invalid token
- `403 Forbidden`: Insufficient permissions (VIEWER role)

---

### Error Response Format

All errors follow this format:

```json
{
  "statusCode": 403,
  "message": "Access denied. Required role: OWNER or ADMIN, User role: VIEWER",
  "error": "Forbidden"
}
```

**Common Status Codes:**
- `400`: Bad Request (validation errors)
- `401`: Unauthorized (missing/invalid token)
- `403`: Forbidden (insufficient permissions)
- `404`: Not Found (resource doesn't exist)
- `500`: Internal Server Error

## 🧪 Testing

### Backend Testing

Run backend tests with Jest:

```bash
npm test
```

**Test Coverage:**
- Authentication (JWT validation)
- RBAC logic (role inheritance)
- Task CRUD operations
- Organization-level data isolation
- Audit logging

**Test Files:**
- `src/auth/*.spec.ts`: Authentication and authorization tests
- `src/tasks/*.spec.ts`: Task management tests

### Frontend Testing

Run frontend tests:

```bash
npm run test:frontend
```

**Test Coverage:**
- Component rendering
- Authentication flow
- Task management UI
- Route guards
- HTTP interceptors

### Manual Testing

**Test Users:**
- `owner@test.com` / `password123` (OWNER)
- `admin@test.com` / `password123` (ADMIN)
- `viewer@test.com` / `password123` (VIEWER)

**Test Scenarios:**
1. Login with each role and verify permissions
2. Create task as ADMIN (should succeed)
3. Create task as VIEWER (should fail with 403)
4. View tasks as VIEWER (should succeed)
5. Update task as ADMIN (should succeed)
6. Update task as VIEWER (should fail with 403)
7. View audit log as ADMIN (should succeed)
8. View audit log as VIEWER (should fail with 403)

## 🔮 Future Considerations

### Advanced Role Delegation

**Current State**: Roles are assigned at user creation and remain static.

**Future Enhancement**: Implement dynamic role assignment and delegation:
- Allow OWNER to delegate ADMIN role to specific users
- Time-limited role assignments
- Role delegation audit trail

### Production-Ready Security

**Current State**: Development-focused security implementation.

**Future Enhancements**:

1. **JWT Refresh Tokens**:
   - Implement refresh token rotation
   - Short-lived access tokens (15 minutes)
   - Long-lived refresh tokens (7 days)
   - Token blacklisting for logout

2. **CSRF Protection**:
   - Implement CSRF tokens for state-changing operations
   - SameSite cookie attributes
   - Double-submit cookie pattern

3. **Rate Limiting**:
   - Implement rate limiting per user/IP
   - Prevent brute-force attacks on login
   - API rate limiting middleware

4. **Input Validation**:
   - Enhanced DTO validation with class-validator
   - SQL injection prevention (already handled by TypeORM)
   - XSS prevention in frontend

5. **Security Headers**:
   - Content Security Policy (CSP)
   - X-Frame-Options
   - X-Content-Type-Options
   - Strict-Transport-Security (HSTS)

### RBAC Caching

**Current State**: Role checks are performed on every request.

**Future Enhancement**: Implement caching for permission checks:
- Cache user roles and permissions in Redis
- Invalidate cache on role changes
- Reduce database queries for high-traffic scenarios

### Scaling Permission Checks

**Current State**: Permission checks are synchronous and database-bound.

**Future Enhancements**:

1. **Permission Caching**:
   - Cache role hierarchies
   - Cache organization relationships
   - Reduce database load

2. **Async Permission Evaluation**:
   - Background permission pre-computation
   - Permission result caching

3. **Hierarchical Organization Access**:
   - Extend current same-org-only to support parent/child org visibility
   - Implement org hierarchy traversal
   - Configurable visibility rules

### Additional Features

1. **Task Assignment**:
   - Assign tasks to specific users
   - Task ownership transfer
   - Assignment notifications

2. **Advanced Filtering**:
   - Filter by assignee, status, category, date range
   - Saved filter presets
   - Full-text search

3. **Task Dependencies**:
   - Task relationships (blocks, depends on)
   - Dependency visualization
   - Circular dependency detection

4. **Notifications**:
   - Real-time task updates via WebSockets
   - Email notifications for task assignments
   - In-app notification center

5. **Reporting & Analytics**:
   - Task completion statistics
   - User activity reports
   - Organization-level dashboards

## 📝 Notes

- **Database**: Uses SQLite for development simplicity. For production, migrate to PostgreSQL.
- **Migrations**: Currently uses `synchronize: true` for development. Implement TypeORM migrations for production.
- **Environment Variables**: JWT secret is hardcoded for development. Use environment variables in production.
- **CORS**: Currently allows all origins. Restrict to specific domains in production.

## 👥 Test Users

All test users belong to "Main Org" and have password: `password123`

| Role | Email | Password | Permissions |
|------|-------|----------|-------------|
| OWNER | owner@test.com | password123 | Full access |
| ADMIN | admin@test.com | password123 | Create/Edit/Delete tasks |
| VIEWER | viewer@test.com | password123 | View tasks only |

---

**Built with:** NestJS, Angular 19, TypeORM, SQLite, TailwindCSS, NX Monorepo
