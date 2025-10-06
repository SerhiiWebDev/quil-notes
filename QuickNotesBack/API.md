# QuickNotes API Documentation

## Overview

This is the backend API for QuickNotes, a personal note-taking application with Redis caching and Prometheus metrics.

## Base URL

```
http://localhost:3000
```

## Authentication

All endpoints (except health and metrics) require JWT authentication. Include the JWT token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

## Endpoints

### Health & Monitoring

#### GET /health

Health check endpoint for load balancer.

**Response:**

```json
{
  "status": "ok",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "uptime": 123.45
}
```

#### GET /metrics

Prometheus metrics endpoint.

**Response:** Plain text Prometheus metrics format

### Authentication

#### POST /auth/register

Register a new user.

**Request Body:**

```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**

```json
{
  "access_token": "jwt-token-here",
  "user": {
    "id": 1,
    "email": "user@example.com"
  }
}
```

#### POST /auth/login

Login with existing user.

**Request Body:**

```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**

```json
{
  "access_token": "jwt-token-here",
  "user": {
    "id": 1,
    "email": "user@example.com"
  }
}
```

### Notes

#### POST /notes

Create a new note.

**Request Body:**

```json
{
  "title": "My Note",
  "content": "Note content here",
  "tags": ["work", "important"]
}
```

**Response:**

```json
{
  "id": 1,
  "title": "My Note",
  "content": "Note content here",
  "tags": ["work", "important"],
  "userId": 1,
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z"
}
```

#### GET /notes

Get all notes for the authenticated user with optional filtering and pagination.

**Query Parameters:**

- `search` (optional): Search in title and content
- `tags` (optional): Comma-separated list of tags to filter by
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)

**Example:** `GET /notes?search=work&tags=important,urgent&page=1&limit=5`

**Response:**

```json
{
  "notes": [
    {
      "id": 1,
      "title": "Work Note",
      "content": "Important work task",
      "tags": ["work", "important"],
      "userId": 1,
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    }
  ],
  "total": 1,
  "page": 1,
  "limit": 10
}
```

#### GET /notes/tags

Get all unique tags for the authenticated user.

**Response:**

```json
["work", "important", "personal", "urgent"]
```

#### GET /notes/:id

Get a specific note by ID.

**Response:**

```json
{
  "id": 1,
  "title": "My Note",
  "content": "Note content here",
  "tags": ["work", "important"],
  "userId": 1,
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z"
}
```

#### PATCH /notes/:id

Update a note.

**Request Body:**

```json
{
  "title": "Updated Title",
  "content": "Updated content",
  "tags": ["updated", "tags"]
}
```

**Response:**

```json
{
  "id": 1,
  "title": "Updated Title",
  "content": "Updated content",
  "tags": ["updated", "tags"],
  "userId": 1,
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z"
}
```

#### DELETE /notes/:id

Delete a note.

**Response:** `204 No Content`

## Error Responses

### 400 Bad Request

```json
{
  "statusCode": 400,
  "message": ["title should not be empty"],
  "error": "Bad Request"
}
```

### 401 Unauthorized

```json
{
  "statusCode": 401,
  "message": "Unauthorized"
}
```

### 403 Forbidden

```json
{
  "statusCode": 403,
  "message": "Access denied"
}
```

### 404 Not Found

```json
{
  "statusCode": 404,
  "message": "Note not found"
}
```

## Features

### Redis Caching

- Search results are cached for 5 minutes
- Tags are cached for 10 minutes
- Cache is automatically invalidated when notes are created, updated, or deleted

### Prometheus Metrics

- HTTP request duration and count
- Notes CRUD operation counts
- Available at `/metrics` endpoint

### Database

- PostgreSQL with Prisma ORM
- User authentication with JWT
- Notes with tags support
- Soft delete not implemented (hard delete)

## Environment Variables

```env
DATABASE_URL="postgresql://user:password@localhost:5432/quicknotes"
REDIS_HOST="localhost"
REDIS_PORT="6379"
JWT_SECRET="your-secret-key"
JWT_EXPIRES_IN="1d"
```

## Rate Limiting

Currently not implemented, but can be added with `@nestjs/throttler`.

## CORS

Currently not configured, but can be added with `@nestjs/cors` for frontend integration.
