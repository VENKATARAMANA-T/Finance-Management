# API Documentation

Finance Data Processing and Access Control Backend

Base URL: /api/v1

## Authentication

All protected routes require a Bearer token in the Authorization header.

Example:

Authorization: Bearer <token>

## Health Check

GET /health

Response:

{
  "success": true,
  "message": "Finance backend is running"
}

## Auth

### POST /auth/login

Login with email and password.

Request body:

{
  "email": "admin@example.com",
  "password": "password123"
}

Response:

{
  "success": true,
  "token": "jwt-token",
  "user": {
    "id": "user-id",
    "name": "System Admin",
    "email": "admin@example.com",
    "role": "admin",
    "status": "active"
  }
}

### GET /auth/me

Returns the authenticated user profile.

Protected: Yes

## Users

All user routes require admin access.

### GET /users

List users with optional filters.

Query params:

- page
- limit
- role
- status
- search

### POST /users

Create a new user.

Request body:

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "viewer",
  "status": "active"
}

### GET /users/:id

Get a user by ID.

### PATCH /users/:id

Update a user.

### PATCH /users/:id/status

Update only the user status.

Request body:

{
  "status": "inactive"
}

## Transactions

### GET /transactions

List financial records with pagination and filtering.

Allowed roles: viewer, analyst, admin

Query params:

- page
- limit
- type
- category
- search
- startDate
- endDate

### GET /transactions/:id

Get a transaction by ID.

Allowed roles: viewer, analyst, admin

### POST /transactions

Create a transaction.

Allowed roles: admin

Request body:

{
  "amount": 2500,
  "type": "income",
  "category": "Salary",
  "date": "2026-04-06",
  "notes": "Monthly salary"
}

### PATCH /transactions/:id

Update a transaction.

Allowed roles: admin

### DELETE /transactions/:id

Soft delete a transaction.

Allowed roles: admin

## Dashboard

### GET /dashboard/summary

Returns summary analytics for the dashboard.

Allowed roles: viewer, analyst, admin

Optional query params:

- startDate
- endDate

Response includes:

- total income
- total expenses
- net balance
- transaction count
- category totals
- monthly trends
- recent activity

## Error Handling

Validation errors return 400.
Unauthorized access returns 401.
Forbidden access returns 403.
Missing resources return 404.

## Notes

This project uses MongoDB with Mongoose, JWT authentication, role-based access control, validation, pagination, search, and soft delete for transactions.