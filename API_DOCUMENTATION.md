# API Documentation

Finance Data Processing and Access Control Backend

## Overview

This backend provides authenticated finance record management, role-based access control, and dashboard summary analytics.

Base URL:

- Local development: `http://localhost:5000/api/v1`
- Health check: `GET /api/v1/health`

## Authentication

Protected routes require this header:

```http
Authorization: Bearer <token>
```

The token is returned by the login endpoint.

## Common Response Format

Successful responses generally follow this pattern:

```json
{
  "success": true,
  "data": {}
}
```

Validation and access errors return a clear message with an HTTP status code such as 400, 401, 403, or 404.

## Health Check

### GET /api/v1/health

Confirms that the API is running.

Example response:

```json
{
  "success": true,
  "message": "Finance backend is running"
}
```

## Auth

### POST /api/v1/auth/login

Authenticates a user and returns a JWT token.

Request body:

```json
{
  "email": "admin@example.com",
  "password": "password123"
}
```

Example response:

```json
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
```

### GET /api/v1/auth/me

Returns the currently authenticated user profile.

Protected roles: viewer, analyst, admin

## Users

All user routes require admin access.

### GET /api/v1/users

Lists users with pagination and optional filters.

Query params:

- `page`
- `limit`
- `role`
- `status`
- `search`

### POST /api/v1/users

Creates a new user.

Request body:

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "viewer",
  "status": "active"
}
```

### GET /api/v1/users/:id

Returns a single user by ID.

### PATCH /api/v1/users/:id

Updates one or more user fields.

### PATCH /api/v1/users/:id/status

Updates only the user status.

Request body:

```json
{
  "status": "inactive"
}
```

## Transactions

### GET /api/v1/transactions

Lists financial records with pagination and filtering.

Protected roles: viewer, analyst, admin

Query params:

- `page`
- `limit`
- `type`
- `category`
- `search`
- `startDate`
- `endDate`

### GET /api/v1/transactions/:id

Returns a single transaction by ID.

Protected roles: viewer, analyst, admin

### POST /api/v1/transactions

Creates a financial record.

Protected roles: admin

Request body:

```json
{
  "amount": 2500,
  "type": "income",
  "category": "Salary",
  "date": "2026-04-06",
  "notes": "Monthly salary"
}
```

### PATCH /api/v1/transactions/:id

Updates a transaction.

Protected roles: admin

### DELETE /api/v1/transactions/:id

Soft deletes a transaction instead of removing it permanently.

Protected roles: admin

## Dashboard

### GET /api/v1/dashboard/summary

Returns summary analytics for dashboard use.

Protected roles: viewer, analyst, admin

Optional query params:

- `startDate`
- `endDate`

The summary includes:

- total income
- total expenses
- net balance
- transaction count
- category-wise totals
- monthly trends
- recent activity

## Access Control Summary

- Viewer: can view dashboard data and transaction records
- Analyst: can view dashboard data, transaction records, and insights
- Admin: can manage users and full transaction CRUD

## Error Handling

- `400 Bad Request`: invalid or missing input
- `401 Unauthorized`: missing or invalid token
- `403 Forbidden`: authenticated but not allowed
- `404 Not Found`: resource does not exist

## Notes

This project uses MongoDB with Mongoose, JWT authentication, role-based access control, validation, pagination, search, and soft delete for transactions.