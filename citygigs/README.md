# CityGigs

Browse local events, pick tickets and book them (pay at the gate). Admins manage events, bookings and users.

- `frontend/` React + Vite website
- `backend/` Express + Mongoose api (routes under `/api`)
- `api/index.js` the file Vercel runs as the api
- `vercel.json` tells Vercel how to build and route

## Run on your computer

1. Start MongoDB: `docker start citygigs-mongo` (first time: `docker run -d --name citygigs-mongo -p 27017:27017 -v citygigs-data:/data/db mongo:7`)
2. In this folder:
   ```
   npm install
   copy .env.example .env      (then set JWT_SECRET to any long random text)
   npm run seed                (admin account + sample events)
   npm run dev                 (api on http://localhost:8000)
   ```
3. In a second terminal:
   ```
   cd frontend
   npm install
   npm run dev                 (website on http://localhost:5173)
   ```

Admin login: `ADMIN_EMAIL` / `ADMIN_PASSWORD` from `.env` (default `admin@citygigs.test` / `admin123`).

## Deploy on Vercel

Vercel can't run a database, so the data lives in **MongoDB Atlas** (free).

**1. Database (Atlas)**
1. Sign up at https://www.mongodb.com/cloud/atlas and create a free **M0** cluster.
2. **Database Access** → Add user → username + password (letters and numbers only keeps it simple).
3. **Network Access** → Add IP address → **Allow access from anywhere** (`0.0.0.0/0`). Vercel's addresses change, so this is needed.
4. **Connect** → Drivers → copy the connection string. Replace `<password>` with your password and put the database name after the `/`:
   `mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/citygigs?retryWrites=true&w=majority`

**2. Website (Vercel)**
1. Push this project to GitHub.
2. At https://vercel.com → **Add New → Project** → import the repo.
3. **Root Directory**: choose `citygigs` (the folder that contains `vercel.json`). Leave everything else as it is.
4. Open **Environment Variables** and add:
   | Name | Value |
   |---|---|
   | `DB_URL` | the Atlas connection string from step 1 |
   | `JWT_SECRET` | any long random text (30+ characters) |
5. Click **Deploy**.

**3. Fill the database (once, from your computer)**

PowerShell, in this folder:
```
$env:DB_URL="paste the Atlas connection string here"
$env:ADMIN_PASSWORD="choose an admin password"
npm run seed
```
This creates the admin account and 12 sample events in Atlas.

**4. Open your Vercel address**, log in as `admin@citygigs.test` with the password you chose.

After this, every `git push` to `main` deploys automatically.

## Notes
- Never commit `.env`. Secrets live in Vercel's Environment Variables.
- Seeds only add data when the database is empty, so running `npm run seed` again is safe.
