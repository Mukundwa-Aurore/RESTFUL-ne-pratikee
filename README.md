# Fire Extinguisher Management System

## RESTful Microservices-Based System for TZW LTD

**Developer:** Mukundwa Aurore

### Overview

A full-stack Fire Extinguisher Management System built with RESTful microservices architecture. The system enables users to manage fire safety equipment, schedule inspections, log maintenance activities, monitor compliance, and generate real-time reports.

---

## Tech Stack

### Backend
- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** PostgreSQL
- **ORM:** Prisma
- **Authentication:** JWT (JSON Web Tokens)
- **API Documentation:** Swagger/OpenAPI

### Frontend
- **Framework:** React 18 (Vite)
- **Styling:** TailwindCSS
- **Routing:** React Router DOM
- **HTTP Client:** Axios
- **Notifications:** React Hot Toast

---

## Microservices

1. **User Management Service** - Registration, roles, profile management
2. **Authentication Service** - JWT-based login/logout, RBAC
3. **Fire Extinguisher Management Service** - CRUD for extinguishers
4. **Inspection & Maintenance Service** - Scheduling, logging
5. **Reporting Service** - Real-time reports, PDF/CSV export
6. **Notification Service** - User notifications

---

## User Roles

| Role | Permissions |
|------|------------|
| **Admin** | Full system access, user management, reports |
| **Inspector** | Inspections, maintenance logging, extinguisher management |
| **User** | View extinguishers, schedule inspections, view history |

---

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL 14+
- npm or yarn

### Backend Setup

```bash
cd backend
npm install
```

1. Configure `.env` file with your PostgreSQL connection string:
```
DATABASE_URL="postgresql://postgres:password@localhost:5432/fire_extinguisher_db?schema=public"
JWT_SECRET="your-secret-key"
```

2. Run database migrations:
```bash
npx prisma migrate dev --name init
```

3. Seed the database:
```bash
npm run prisma:seed
```

4. Start the server:
```bash
npm run dev
```



Server runs at `http://localhost:5000`
API docs at `http://localhost:5000/api-docs`

### Run automated tests (backend)

```bash
cd backend
npm test
```

See [docs/TEST_PLAN.md](docs/TEST_PLAN.md) for what each test suite covers.

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at `http://localhost:3000`

---

## Default Credentials (After Seeding)

| Role | Email | Password |
|------|-------|----------|
| Admin | mukundwaa35@gmail.com | mukundwaa35 |
| Inspector | inspector@tzwltd.com | Inspector@123 |
| User | user@tzwltd.com | User@123 |

### Email (account creation & password reset)

Configure SMTP in `backend/.env` (required for users to receive passwords by email):

```
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password-no-spaces
EMAIL_FROM=your-email@gmail.com
FRONTEND_URL=http://localhost:3000
```

For Gmail, use an [App Password](https://myaccount.google.com/apppasswords) (16 characters, spaces are stripped automatically).

**Admin password reset:** Users → key icon → new password is emailed with subject **"Your Password Has Been Reset — TZW LTD"**.

Without SMTP, credentials are logged to the backend console only.

---

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `POST /api/auth/logout` - Logout
- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/reset-password` - Reset password

### Users
- `GET /api/users/profile` - Get profile
- `PUT /api/users/profile` - Update profile
- `PUT /api/users/change-password` - Change password
- `GET /api/users` - List all users (Admin)
- `PUT /api/users/:id` - Update user (Admin)
- `DELETE /api/users/:id` - Delete user (Admin)

### Fire Extinguishers
- `GET /api/extinguishers` - List all
- `GET /api/extinguishers/:id` - Get details
- `POST /api/extinguishers` - Register new
- `PUT /api/extinguishers/:id` - Update
- `DELETE /api/extinguishers/:id` - Delete

### Inspections
- `GET /api/inspections` - List all
- `GET /api/inspections/:id` - Get details
- `POST /api/inspections` - Schedule new
- `PUT /api/inspections/:id` - Update
- `PUT /api/inspections/:id/complete` - Complete inspection
- `DELETE /api/inspections/:id` - Delete

### Maintenance
- `GET /api/maintenance` - List all logs
- `GET /api/maintenance/:id` - Get details
- `POST /api/maintenance` - Log new activity
- `PUT /api/maintenance/:id` - Update
- `DELETE /api/maintenance/:id` - Delete

### Reports
- `GET /api/reports/dashboard` - Dashboard summary
- `GET /api/reports/inventory` - Inventory report
- `GET /api/reports/inspections` - Inspection report
- `GET /api/reports/compliance` - Compliance report
- `GET /api/reports/maintenance` - Maintenance report
- `GET /api/reports/export/pdf?type=` - Export as PDF
- `GET /api/reports/export/csv?type=` - Export as CSV

### Notifications
- `GET /api/notifications` - Get notifications
- `PUT /api/notifications/:id/read` - Mark as read
- `PUT /api/notifications/read-all` - Mark all as read

---

## Database Schema (ERD)

### Tables
- **users** - User accounts with roles
- **fire_extinguishers** - Equipment records
- **inspections** - Scheduled/completed inspections
- **maintenance_logs** - Maintenance activities
- **notifications** - User notifications

### Relationships
- User → Inspections (1:N)
- User → MaintenanceLogs (1:N)
- User → Notifications (1:N)
- FireExtinguisher → Inspections (1:N)
- FireExtinguisher → MaintenanceLogs (1:N)

---

## Report Export

Reports can be exported in:
- **PDF** format - Professional formatted documents
- **CSV** format - For spreadsheet analysis

---

## Documentation & presentation

| Document | Purpose |
|----------|---------|
| [PREPAREME.md](PREPAREME.md) | **Presentation guide** — demo script, Q&A, slide outline |
| [docs/PROJECT_FLOW.md](docs/PROJECT_FLOW.md) | **Flow diagrams** (Mermaid) + AI prompt to regenerate |
| [ARCHITECTURE.md](ARCHITECTURE.md) | Technical architecture |

## Database backup (SQL)

| File / folder | Purpose |
|---------------|---------|
| `database/schema_reference.sql` | Full schema from Prisma migrations |
| `database/backups/` | Full dumps (schema + data) via script |

**Create backup (Windows):**
```powershell
.\scripts\backup-database.ps1
```

**Restore:**
```powershell
.\scripts\restore-database.ps1 -BackupFile "database\backups\fire_extinguisher_db_YYYYMMDD_HHMMSS.sql"
```

See [database/backups/README.md](database/backups/README.md) for details.

---

## License

TZW LTD — Fire Extinguisher Management System. Developer: Mukundwa Aurore.
