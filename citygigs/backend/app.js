// The Express app. Used by backend/index.js (your computer) and api/index.js (Vercel).
// Everything lives under /api, the same address the website calls.

import express from "express"
import authRoute from "./src/routes/authRoute.js"
import eventRoute from "./src/routes/eventRoute.js"
import userRoute from "./src/routes/userRoute.js"
import bookingRoute from "./src/routes/bookingRoute.js"

const app = express()

app.use(express.json()) // lets the api read json sent by the website

app.get("/api", (req, res) => res.json({ success: true, message: "CityGigs api is running" }))
app.use("/api/auth", authRoute)
app.use("/api/event", eventRoute)
app.use("/api/user", userRoute)
app.use("/api/booking", bookingRoute)

// unknown url
app.use((req, res) => res.status(404).json({ success: false, message: "Route not found." }))

// any error thrown in a route ends up here
app.use((error, req, res, next) => {
    let status = error.status || 500
    let message = error.message

    if (error.name === "ValidationError") status = 400
    if (error.name === "CastError") { status = 400; message = "Invalid id." }
    if (error.code === 11000) { status = 400; message = "That value already exists." }
    if (status === 500) { console.error(error); message = "Something went wrong on the server." }

    res.status(status).json({ success: false, message })
})

export default app
