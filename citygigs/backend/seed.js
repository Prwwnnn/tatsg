// npm run seed
// creates an admin account and some sample events (only if there are none yet)

import "dotenv/config"
import bcrypt from "bcryptjs"
import mongoose from "mongoose"

import User from "./src/schema/userSchema.js"
import Event from "./src/schema/eventSchema.js"

// dates are relative to today so the sample events are always upcoming
const daysFromNow = (days, hour = 18) => {
    const d = new Date()
    d.setDate(d.getDate() + days)
    d.setHours(hour, 0, 0, 0)
    return d
}

const events = [
    { title: "Rooftop Jazz Night", date: daysFromNow(3, 19), venue: "Skyline Terrace", city: "Kathmandu", category: "Music", price: 1200, seats: 80, description: "A live jazz quartet under the city lights. One welcome drink included." },
    { title: "Indie Bands Showcase", date: daysFromNow(9, 17), venue: "The Basement Club", city: "Kathmandu", category: "Music", price: 800, seats: 150, description: "Five up-and-coming local bands, one stage, all evening." },
    { title: "Lakeside Acoustic Sessions", date: daysFromNow(14, 16), venue: "Lakeside Amphitheatre", city: "Pokhara", category: "Music", price: 600, seats: 200, description: "Unplugged sets by the lake at sunset. Bring a mat." },
    { title: "Stand-up Comedy Open Mic", date: daysFromNow(5, 20), venue: "Laugh Lounge", city: "Kathmandu", category: "Comedy", price: 500, seats: 60, description: "New comics, fresh material. Strictly 16+." },
    { title: "Comedy Headliner Special", date: daysFromNow(21, 19), venue: "City Hall Auditorium", city: "Lalitpur", category: "Comedy", price: 1500, seats: 300, description: "A full 90-minute set from a touring headliner." },
    { title: "Street Food Festival", date: daysFromNow(7, 11), venue: "Old Durbar Grounds", city: "Bhaktapur", category: "Food", price: 300, seats: 500, description: "Forty stalls, live cooking demos and a dessert tent. Entry ticket only, food sold separately." },
    { title: "Craft Coffee Tasting", date: daysFromNow(4, 10), venue: "Roastery Lab", city: "Lalitpur", category: "Food", price: 900, seats: 20, description: "Taste six single-origin coffees with a head roaster. Small group." },
    { title: "Beginner Pottery Workshop", date: daysFromNow(6, 14), venue: "Clay Studio", city: "Bhaktapur", category: "Workshop", price: 2500, seats: 12, description: "Three hours on the wheel. Clay, glaze and firing included." },
    { title: "Intro to Photography Walk", date: daysFromNow(10, 7), venue: "Basantapur Square", city: "Kathmandu", category: "Workshop", price: 1000, seats: 15, description: "A guided morning walk on composition and light. Any camera or phone works." },
    { title: "Startup Pitch Night", date: daysFromNow(12, 18), venue: "Hub Co-working", city: "Kathmandu", category: "Tech", price: 0, seats: 100, description: "Ten startups pitch to a panel. Free entry, booking required." },
    { title: "Web Dev Meetup", date: daysFromNow(18, 17), venue: "Hub Co-working", city: "Kathmandu", category: "Tech", price: 0, seats: 0, description: "Talks on React and Node. Fully booked, check back for freed seats." },
    { title: "Sunrise Trail Run 10K", date: daysFromNow(16, 6), venue: "Sarangkot Trailhead", city: "Pokhara", category: "Sports", price: 1800, seats: 250, description: "Timed 10K trail run with a medal and breakfast at the finish." },
]

await mongoose.connect(process.env.DB_URL || "mongodb://localhost:27017/citygigs")
// shows where the data is going (never prints the password)
console.log(`seeding database "${mongoose.connection.name}" on ${mongoose.connection.host}`)

const email = (process.env.ADMIN_EMAIL || "admin@citygigs.test").toLowerCase()
const password = process.env.ADMIN_PASSWORD || "admin123"
if (!(await User.findOne({ email }))) {
    await User.create({ name: "Admin", email, password: await bcrypt.hash(password, 10), role: "admin" })
    console.log(`admin created: ${email}`)
} else {
    console.log("admin already exists")
}

if ((await Event.countDocuments()) === 0) {
    await Event.insertMany(events)
    console.log(`added ${events.length} events`)
} else {
    console.log("events already exist, skipped")
}

await mongoose.disconnect()
