// Starts the api on your computer (npm run dev). On Vercel, api/index.js is used instead.

import "dotenv/config"
import mongoose from "mongoose"
import app from "./app.js"

if (!process.env.JWT_SECRET) {
    console.error("Missing JWT_SECRET. Copy .env.example to .env and fill it in.")
    process.exit(1)
}

await mongoose.connect(process.env.DB_URL || "mongodb://localhost:27017/citygigs")
const port = process.env.PORT || 8000
app.listen(port, () => console.log(`CityGigs api listening at http://localhost:${port}/api`))
