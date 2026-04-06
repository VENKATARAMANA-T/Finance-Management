# Finance Data Processing and Access Control Backend

An Express and MongoDB backend for a finance dashboard with JWT authentication, role-based access control, financial records management, and dashboard summary analytics.

## Tech Stack

- Node.js
- Express.js
- MongoDB with Mongoose
- JWT authentication
- MVC architecture
- EJS rendered frontend views

## Features

- JWT-based login and authenticated profile lookup
- Role-based access control for viewer, analyst, and admin users
- User management with active/inactive status
- Financial transaction CRUD with filtering and soft delete
- Dashboard summary API with income, expense, net balance, category totals, monthly trends, and recent activity
- Input validation and centralized error handling
- Seeded default admin support through environment variables

## Project Structure

- `src/app.js` application setup and route mounting
- `src/server.js` server bootstrap
- `src/config` database connection
- `src/models` Mongoose schemas
- `src/controllers` request handlers
- `src/routes` API routes
- `src/middleware` auth, validation, and error handling
- `src/services` aggregation and query logic
- `src/utils` shared helpers and admin seeding
- `src/views` EJS templates for rendered frontend pages
- `src/public` static CSS for the UI

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create a `.env` file from `.env.example`.

3. Start MongoDB locally or provide a MongoDB Atlas connection string.

4. Run the project:

```bash
npm run dev
```

## Environment Variables

- `PORT` server port
- `MONGODB_URI` MongoDB connection string
- `JWT_SECRET` signing secret for tokens
- `JWT_EXPIRES_IN` token lifetime, for example `1d`
- `ADMIN_NAME` optional seeded admin name
- `ADMIN_EMAIL` optional seeded admin email
- `ADMIN_PASSWORD` optional seeded admin password

If `ADMIN_EMAIL` and `ADMIN_PASSWORD` are set, the app seeds a default admin user on startup when one does not already exist.

## Authentication Flow

1. Start the server with a seeded admin or an existing admin account.
2. Call `POST /api/v1/auth/login` with email and password.
3. Use the returned JWT in `Authorization: Bearer <token>` for protected routes.
4. Use `GET /api/v1/auth/me` to read the authenticated user profile.

## Roles

- `viewer`: read-only dashboard and transaction access
- `analyst`: read-only dashboard and transaction access, intended for reporting/insights
- `admin`: full access to users and transaction management

## API Overview

Full API documentation: [API_DOCUMENTATION.md](API_DOCUMENTATION.md)

### Auth

- `POST /api/v1/auth/login`
- `GET /api/v1/auth/me`

### Users

All user routes require `admin`.

- `GET /api/v1/users`
- `POST /api/v1/users`
- `GET /api/v1/users/:id`
- `PATCH /api/v1/users/:id`
- `PATCH /api/v1/users/:id/status`

### Transactions

- `GET /api/v1/transactions` available to all authenticated roles
- `GET /api/v1/transactions/:id` available to all authenticated roles
- `POST /api/v1/transactions` admin only
- `PATCH /api/v1/transactions/:id` admin only
- `DELETE /api/v1/transactions/:id` admin only, implemented as soft delete

Query params supported on `GET /api/v1/transactions`:

- `page`
- `limit`
- `type`
- `category`
- `search`
- `startDate`
- `endDate`

### Dashboard

- `GET /api/v1/dashboard/summary`

Optional query params:

- `startDate`
- `endDate`

Response includes:

- total income
- total expenses
- net balance
- transaction count
- category-wise totals
- monthly trends
- recent activity

## EJS Frontend Views

The project also renders a simple server-side UI with EJS at these routes:

- `GET /` home page
- `GET /login` login form that posts to the JWT API
- `GET /dashboard` dashboard summary view
- `GET /transactions` transaction table view
- `GET /users` user table view

These pages are intended to demonstrate frontend output from the backend while keeping the main API intact.

## Assumptions

- Users are managed by admins rather than open public registration.
- Inactive users are blocked at authentication middleware level even if their token is still valid.
- Transaction deletion is soft delete so records can be preserved for reporting integrity.
- Viewer and analyst roles can read dashboards and transactions, while admin handles all write operations.

## Notes

This project is intentionally kept focused on backend design, access control, validation, and dashboard aggregation rather than production-hardening extras such as queues, background jobs, or multi-tenant isolation.