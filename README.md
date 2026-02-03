# DBA_W - Authentication System with ABAC

A Node.js backend authentication system implementing Attribute-Based Access Control (ABAC) with JWT tokens, user roles, departments, and custom access rules.

## Features

- User registration and login with JWT authentication
- Role-based access control (admin, user, manager)
- Department-based access control
- Custom rules (working hours restriction)
- Resource ownership validation

## Prerequisites

- Node.js (v14 or higher)
- MySQL server

## Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up the database:
   - Start your MySQL server
   - Run the schema file:
     ```bash
     mysql -u root -p < schema.sql
     ```

4. Configure environment variables:
   - Copy `.env` and update the values as needed

5. Start the server:
   ```bash
   npm start
   ```
   
   For development with auto-restart:
   ```bash
   npm run dev
   ```

The server will run on http://localhost:3000

## API Endpoints

### Authentication
- `POST /api/register` - Register a new user (validates username ≥3 chars, password ≥6 chars, optional role/department)
- `POST /api/login` - Login and get JWT token (validates required username/password)

### Protected Routes
- `GET /api/admin` - Admin only access
- `GET /api/finance` - Finance department access
- `GET /api/profile/:id` - User profile access (owner or admin)
- `GET /api/work` - Access during working hours (8 AM - 5 PM)

## Usage

Include the JWT token in the Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

## Environment Variables

- `JWT_SECRET` - Secret key for JWT signing
- `DB_HOST` - MySQL host
- `DB_USER` - MySQL username
- `DB_PASSWORD` - MySQL password
- `DB_NAME` - MySQL database name
- `PORT` - Server port (default: 3000)