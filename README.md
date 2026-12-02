# Visitor Management System (VMS) — Integrated Backend

Complete REST API backend combining **Part 1 (Auth)**, **Part 2 (Visitors)**, and **Part 3 (Visits)** into one deployable Express + MongoDB application.

## Team Modules & Branches

- **Part 1 (`auth-module` → `part-1/`):** Authentication (`User` model, Register, Login, Profile, JWT Middleware) — Manish Gupta
- **Part 2 (`visitor-module` → `part-2/`):** Visitor Management (`Visitor` CRUD & Search) — Mayank Rajpoot
- **Part 3 (`visit-module` → `part-3/`):** Visit Tracking (`Visit` Check-in, Check-out, All Visits, Active Visits) — Prayansh Verma

## API Endpoints

### Health Check
- `GET /` — API status
- `GET /check` — Server check (`200 OK`)

### Auth (`/api/auth`)
- `POST /api/auth/register` — Register a new user
- `POST /api/auth/login` — Login and get JWT token
- `GET /api/auth/profile` — Get logged-in user profile (Protected)

### Visitors (`/api/visitors`, Protected with `Bearer <token>`)
- `POST /api/visitors` — Add a visitor
- `GET /api/visitors` — Get all visitors (optional `?search=`)
- `GET /api/visitors/:id` — Get single visitor
- `PUT /api/visitors/:id` — Update visitor
- `DELETE /api/visitors/:id` — Delete visitor

### Visits (`/api/visits`, Protected with `Bearer <token>`)
- `POST /api/visits/checkin` — Check in a visitor
- `PUT /api/visits/checkout/:id` — Check out an active visit
- `GET /api/visits` — Get all visit records
- `GET /api/visits/active` — Get active checked-in visits

## Render Deployment

1. Connect this GitHub repository to Render (`Web Service`).
2. **Branch:** `main`
3. **Build Command:** `npm install`
4. **Start Command:** `npm start`
5. **Environment Variables:** `MONGO_URI`, `JWT_SECRET`, `PORT`
