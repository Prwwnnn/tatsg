// Vercel runs this file as the api. Every /api/... request ends up here (see vercel.json).

import mongoose from "mongoose"
import app from "../backend/app.js"

let connecting // the database connection is reused between requests

export default async function handler(req, res) {
    if (!process.env.JWT_SECRET || !process.env.DB_URL) {
        return res.status(500).json({ success: false, message: "Server is missing JWT_SECRET or DB_URL settings." })
    }
    try {
        connecting ??= mongoose.connect(process.env.DB_URL)
        await connecting
    } catch (error) {
        connecting = undefined // try again on the next request
        console.error(error)
        return res.status(500).json({ success: false, message: "Could not connect to the database." })
    }
    return app(req, res)
}
