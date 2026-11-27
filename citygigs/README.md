# CityGigs — local event ticket booking (MERN)

Browse upcoming gigs, comedy, food fests and workshops, pick tickets, and book them (pay at the gate).
Organisers (admins) publish events, manage seats and update booking status.

- `backend/` Express 5 + Mongoose + JWT auth (port 8000)
- `frontend/` React 19 + Vite + React Router (port 5173)

## First-time setup

1. **MongoDB** (via Docker Desktop, already set up on this PC):
   ```
   docker start citygigs-mongo
   ```
   (First time only: `docker run -d --name citygigs-mongo -p 27017:27017 -v citygigs-data:/data/db --restart unless-stopped mongo:7`)

2. **Backend**
   ```
   cd backend
   npm install
   copy .env.example .env     # then set JWT_SECRET to a long random string
   npm run seed               # creates the admin account + sample events
   npm run dev
   ```

3. **Frontend** (new terminal)
   ```
   cd frontend
   npm install
   npm run dev
   ```
   Open http://localhost:5173

## Admin login
Email and password come from `ADMIN_EMAIL` / `ADMIN_PASSWORD` in `backend/.env` (defaults: `admin@citygigs.test` / `admin123`). Change them before deploying.

## API
| Method | Path | Who |
|---|---|---|
| POST | /auth/register, /auth/login | anyone |
| GET/PATCH | /auth/me | logged in |
| GET | /event?q=&category=&city=&sort=&page= | anyone |
| GET | /event/filters, /event/:id | anyone |
| POST/PATCH/DELETE | /event, /event/:id | admin |
| POST | /booking | logged in |
| GET | /booking/mine | logged in |
| PATCH | /booking/:id/cancel | owner, while pending |
| GET | /booking | admin |
| PATCH | /booking/:id/status | admin |
| GET/PATCH/DELETE | /user, /user/:id | admin |
