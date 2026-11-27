import { Router } from "express"
import Booking, { STATUSES } from "../schema/bookingSchema.js"
import Event from "../schema/eventSchema.js"
import { protect, adminOnly } from "../middleware/auth.js"

let bookingRoute = Router()

const fail = (message, status = 400) => Object.assign(new Error(message), { status })

// cancelling gives the seats back
const releaseSeats = async (booking) => {
    for (const line of booking.tickets) {
        await Event.updateOne({ _id: line.event }, { $inc: { seats: line.qty } })
    }
}

bookingRoute
    .route("/")
    // book tickets. prices come from the database, never from the browser
    .post(protect, async (req, res) => {
        const { tickets, attendee } = req.body
        if (!Array.isArray(tickets) || tickets.length === 0) throw fail("You haven't picked any tickets.")

        const details = {
            name: String(attendee?.name || "").trim(),
            phone: String(attendee?.phone || "").trim(),
        }
        if (!details.name || !details.phone) throw fail("Name and phone are required.")

        // merge repeated events and check quantities
        const wanted = new Map()
        for (const ticket of tickets) {
            const qty = Number(ticket.qty)
            if (!Number.isInteger(qty) || qty < 1) throw fail("Invalid number of tickets.")
            const id = String(ticket.event)
            wanted.set(id, (wanted.get(id) || 0) + qty)
        }
        if ([...wanted.values()].some((qty) => qty > 10)) throw fail("You can book at most 10 tickets per event.")

        const events = await Event.find({ _id: { $in: [...wanted.keys()] } })
        if (events.length !== wanted.size) throw fail("One or more events no longer exist.")

        const past = events.find((e) => e.date < new Date())
        if (past) throw fail(`${past.title} has already happened.`)

        const lines = events.map((e) => ({
            event: e._id,
            title: e.title,
            date: e.date,
            venue: e.venue,
            price: e.price,
            qty: wanted.get(String(e._id)),
        }))

        // take seats one event at a time. the filter makes sure seats never go below zero,
        // and if any line fails, the seats already taken are put back
        const reserved = []
        try {
            for (const line of lines) {
                const taken = await Event.updateOne(
                    { _id: line.event, seats: { $gte: line.qty } },
                    { $inc: { seats: -line.qty } }
                )
                if (taken.modifiedCount === 0) throw fail(`Not enough seats left for ${line.title}.`)
                reserved.push(line)
            }

            const result = await Booking.create({
                user: req.user._id,
                tickets: lines,
                total: lines.reduce((sum, line) => sum + line.price * line.qty, 0),
                attendee: details,
            })

            res.status(201).json({ success: true, message: "Tickets booked successfully.", result: result })
        } catch (error) {
            await releaseSeats({ tickets: reserved })
            throw error
        }
    })
    // admin: all bookings
    .get(protect, adminOnly, async (req, res) => {
        let result = await Booking.find().populate("user", "name email").sort({ _id: -1 })
        res.status(200).json({ success: true, message: "Bookings read successfully", result: result })
    })

// must stay above "/:id"
bookingRoute
    .route("/mine")
    .get(protect, async (req, res) => {
        let result = await Booking.find({ user: req.user._id }).sort({ _id: -1 })
        res.status(200).json({ success: true, message: "Bookings read successfully", result: result })
    })

bookingRoute
    .route("/:id")
    .get(protect, async (req, res) => {
        let result = await Booking.findById(req.params.id).populate("user", "name email")
        const isOwner = result && String(result.user._id) === String(req.user._id)
        if (!result || (!isOwner && req.user.role !== "admin")) throw fail("Booking not found.", 404)
        res.status(200).json({ success: true, message: "Booking read successfully", result: result })
    })

// a customer can cancel their own booking while it is still pending
bookingRoute
    .route("/:id/cancel")
    .patch(protect, async (req, res) => {
        const booking = await Booking.findById(req.params.id)
        if (!booking || String(booking.user) !== String(req.user._id)) throw fail("Booking not found.", 404)
        if (booking.status !== "pending") throw fail("Only pending bookings can be cancelled.")

        await releaseSeats(booking)
        booking.status = "cancelled"
        await booking.save()
        res.status(200).json({ success: true, message: "Booking cancelled", result: booking })
    })

bookingRoute
    .route("/:id/status")
    .patch(protect, adminOnly, async (req, res) => {
        const { status } = req.body
        if (!STATUSES.includes(status)) throw fail("Invalid status.")

        const booking = await Booking.findById(req.params.id)
        if (!booking) throw fail("Booking not found.", 404)
        if (booking.status === "cancelled" && status !== "cancelled") {
            throw fail("A cancelled booking can't be reopened.")
        }

        if (status === "cancelled" && booking.status !== "cancelled") await releaseSeats(booking)

        booking.status = status
        await booking.save()
        res.status(200).json({ success: true, message: "Booking status updated", result: booking })
    })

export default bookingRoute
