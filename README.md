# Assignment 01 - Next.js Task Management App

This is a Next.js application with user authentication and task management features.

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Ensure MongoDB is running locally on port 27017, or set the `MONGODB_URI` environment variable.

3. Set the `JWT_SECRET` environment variable for JWT token signing (optional, defaults to 'your-secret-key').

4. Run the development server:

   ```bash
   npm run dev
   ```

5. Visit `http://localhost:3000/dashboard` to access the task dashboard (requires login).

## Pages

### /dashboard

A React-based task dashboard with:

- Task creation form
- Task list with status indicators
- Inline editing for tasks
- Delete functionality with confirmation
- Responsive design using Tailwind CSS

## API Routes

### POST /api/auth/register

Registers a new user.

**Request Body:**

```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**

- 201: User registered successfully
- 400: Email and password are required / User already exists
- 405: Method not allowed
- 500: Internal server error

### POST /api/auth/login

Logs in a user and sets an HTTP-only cookie with JWT token.

**Request Body:**

```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**

- 200: Login successful (token set in HTTP-only cookie)
- 400: Email and password are required
- 401: Invalid credentials
- 405: Method not allowed
- 500: Internal server error

### POST /api/tasks/create

Creates a new task for the authenticated user.

**Headers:**

- Cookie: token=<jwt_token>

**Request Body:**

```json
{
  "title": "Task Title",
  "description": "Task description (optional)",
  "status": "pending" // optional, defaults to 'pending'
}
```

**Response:**

- 201: Task created successfully (returns task object)
- 400: Title is required
- 401: No token provided / Invalid token
- 405: Method not allowed
- 500: Internal server error

### GET /api/tasks/list

Retrieves a paginated list of tasks for the authenticated user.

**Headers:**

- Cookie: token=<jwt_token>

**Query Parameters:**

- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)
- `status` (optional): Filter by status ('pending', 'in-progress', 'completed')
- `search` (optional): Search in task title (case-insensitive)

**Response:**

- 200: Paginated task list
  ```json
  {
    "tasks": [...],
    "total": 25,
    "page": 1,
    "limit": 10,
    "totalPages": 3
  }
  ```
- 401: No token provided / Invalid token
- 405: Method not allowed
- 500: Internal server error

### PUT /api/tasks/update

Updates an existing task for the authenticated user.

**Headers:**

- Cookie: token=<jwt_token>

**Request Body:**

```json
{
  "id": "task_id",
  "title": "Updated Title (optional)",
  "description": "Updated description (optional)",
  "status": "completed (optional)"
}
```

**Response:**

- 200: Task updated successfully (returns updated task object)
- 400: Task ID is required
- 401: No token provided / Invalid token
- 404: Task not found or not authorized
- 405: Method not allowed
- 500: Internal server error

### DELETE /api/tasks/delete

Deletes a task for the authenticated user.

**Headers:**

- Cookie: token=<jwt_token>

**Request Body:**

```json
{
  "id": "task_id"
}
```

**Response:**

- 200: Task deleted successfully
- 400: Task ID is required
- 401: No token provided / Invalid token
- 404: Task not found or not authorized
- 405: Method not allowed
- 500: Internal server error

## Models

### User

- email: String (required, unique)
- password: String (required, hashed)

### Task

- userId: ObjectId (ref: User, required)
- title: String (required)
- description: String (optional)
- status: String (enum: 'pending', 'in-progress', 'completed', default: 'pending')
- createdAt: Date (default: current date)

## Dependencies

- Next.js
- Mongoose
- bcryptjs
- jsonwebtoken
