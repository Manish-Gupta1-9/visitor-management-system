# Visitor Management System - Part 2 (Visitor Registration & Management)

**Author:** Mayank Rajpoot  
**Role:** Person 2 - Visitor Registration & Management  
**Tech Stack:** Node.js, Express.js, MongoDB, Mongoose, jsonwebtoken

## About This Module
This is my part of the Visitor Management System backend. It handles registering visitors, viewing all visitors (with optional search), looking up a single visitor by ID, and updating or deleting visitor records. All routes are protected with JWT authentication.

## Files Included
- `models/Visitor.js` - Visitor schema (`name`, `phone`, `email`, `address`)
- `controllers/visitorController.js` - CRUD and search handlers with ID/input validation
- `routes/visitorRoutes.js` - Visitor routes protected by `authMiddleware`
- `server.js`, `config/db.js`, `middlewares/authMiddleware.js` - Standalone setup so I can test my module independently before merging

## How to Run Locally
1. Install dependencies:
   ```bash
   npm install
   ```
2. Check `.env` (see `.env.example` for reference):
   ```env
   PORT=5001
   MONGO_URI=your_mongodb_connection_string
   JWT_SECRET=same_jwt_secret_as_person_1
   ```
3. Start the server:
   ```bash
   npm start
   ```
   The server runs on `http://localhost:5001`.

## API Endpoints
All routes require `Authorization: Bearer <token>` in the header (get the token from `/api/auth/login`).

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| POST | `/api/visitors` | Register a new visitor |
| GET | `/api/visitors` | List all visitors (optional `?search=` by name, phone, or email) |
| GET | `/api/visitors/:id` | Get a single visitor by ID |
| PUT | `/api/visitors/:id` | Update visitor details |
| DELETE | `/api/visitors/:id` | Delete a visitor |

### Sample Request Body (`POST /api/visitors`)
```json
{
  "name": "Rahul Sharma",
  "phone": "9876543210",
  "email": "rahul@example.com",
  "address": "Sector 14, Noida"
}
```

## What I Tested in Postman
- Creating a visitor with valid data (`201 Created`)
- Sending missing or blank fields (`400 Bad Request`)
- Calling `/api/visitors` without a Bearer token (`401 Unauthorized`)
- Looking up a malformed ID like `/api/visitors/123` (`400 Bad Request`)
- Looking up a non-existent MongoDB ID (`404 Not Found`)

## Merging Into the Main App
Copy `models/Visitor.js`, `controllers/visitorController.js`, and `routes/visitorRoutes.js` into `visitor-management-system/`, then mount in `server.js`:
```js
const visitorRoutes = require("./routes/visitorRoutes");
app.use("/api/visitors", visitorRoutes);
```
