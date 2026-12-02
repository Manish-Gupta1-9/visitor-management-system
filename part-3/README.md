# Visitor Management System - Part 3 (Entry/Exit & Meeting Records)

**Author:** Prayansh Verma  
**Role:** Person 3 - Entry/Exit & Meeting Records  
**Tech Stack:** Node.js, Express.js, MongoDB, Mongoose, jsonwebtoken

## About This Module
This is my part of the Visitor Management System backend. It tracks visitor check-ins, whom they are meeting, their purpose of visit, and check-outs. Entry and exit times are always set on the server using `new Date()`, and checking out updates the same visit record rather than creating a new one.

## Files Included
- `models/Visit.js` - Visit schema (`visitorId` ref `Visitor`, `personToMeet`, `purpose`, `entryTime`, `exitTime`)
- `controllers/visitController.js` - Check-in, check-out, all visits, and active visits logic
- `routes/visitRoutes.js` - Visit routes protected by `authMiddleware`
- `models/Visitor.js`, `server.js`, `config/db.js`, `middlewares/authMiddleware.js` - Standalone setup for independent testing before Day 2 integration

## How to Run Locally
1. Install dependencies:
   ```bash
   npm install
   ```
2. Check `.env` (see `.env.example` for reference):
   ```env
   PORT=5002
   MONGO_URI=your_mongodb_connection_string
   JWT_SECRET=same_jwt_secret_as_person_1
   ```
3. Start the server:
   ```bash
   npm start
   ```
   The server runs on `http://localhost:5002`.

## API Endpoints
All routes require `Authorization: Bearer <token>` in the header (get the token from `/api/auth/login`).

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| POST | `/api/visits/checkin` | Check in a visitor (`entryTime` set on server, `exitTime: null`) |
| PUT | `/api/visits/checkout/:id` | Check out an active visit (`exitTime` set on server) |
| GET | `/api/visits` | Get all visit records with visitor details |
| GET | `/api/visits/active` | Get only currently checked-in visitors (`exitTime: null`) |

### Sample Request Body (`POST /api/visits/checkin`)
```json
{
  "visitorId": "<visitor_object_id>",
  "personToMeet": "Dr. Verma",
  "purpose": "Project Review"
}
```

## What I Tested in Postman
- Checking in an existing visitor (`201 Created`, `exitTime` is `null`)
- Checking in with an unknown or invalid `visitorId` (`404` / `400`)
- Trying to check in the same visitor twice before they check out (`409 Conflict`)
- Viewing currently active visits on `GET /api/visits/active` (`200 OK`)
- Checking out an active visit on `PUT /api/visits/checkout/:id` (`200 OK`)
- Trying to check out the same visit a second time (`400 Bad Request`)
- Checking out a non-existent visit ID (`404 Not Found`)

## Merging Into the Main App
Copy `models/Visit.js`, `controllers/visitController.js`, and `routes/visitRoutes.js` into `visitor-management-system/`, then mount in `server.js`:
```js
const visitRoutes = require("./routes/visitRoutes");
app.use("/api/visits", visitRoutes);
```
