import { Router } from "express";
import Event from "../schema/eventSchema.js";
import { protect, adminOnly } from "../middleware/auth.js";

let eventRoute = Router()

const fail = (message, status = 400) => Object.assign(new Error(message), { status })
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")

// GET /event?q=jazz&category=Music&city=Pokhara&sort=soonest&page=1&limit=12&past=1
// past events are hidden unless past=1 (the admin page uses it)
eventRoute
    .route("/")
    .get(async (req, res) => {
        const { q, category, city, sort } = req.query
        const page = Math.max(1, Number(req.query.page) || 1)
        const limit = Math.min(48, Math.max(1, Number(req.query.limit) || 12))

        const filter = {}
        if (q) filter.title = { $regex: escapeRegex(String(q)), $options: "i" }
        if (category) filter.category = String(category)
        if (city) filter.city = String(city)
        if (req.query.past !== "1") filter.date = { $gte: new Date() }

        const sorts = {
            soonest: { date: 1 },
            latest: { date: -1 },
            "price-asc": { price: 1 },
            "price-desc": { price: -1 },
        }

        const total = await Event.countDocuments(filter)
        const result = await Event.find(filter)
            .sort(sorts[sort] || sorts.soonest)
            .skip((page - 1) * limit)
            .limit(limit)

        res.status(200).json({
            success: true,
            message: "Events read successfully",
            result: result,
            total: total,
            page: page,
            pages: Math.max(1, Math.ceil(total / limit)),
        })
    })
    .post(protect, adminOnly, async (req, res) => {
        let result = await Event.create(req.body)
        res.status(201).json({
            success: true,
            message: "Event created successfully.",
            result: result,
        })
    })

// must stay above "/:id" or "filters" would be read as an id
eventRoute
    .route("/filters")
    .get(async (req, res) => {
        const [categories, cities] = await Promise.all([Event.distinct("category"), Event.distinct("city")])
        res.status(200).json({
            success: true,
            message: "Filters read successfully",
            result: {
                categories: categories.filter(Boolean).sort(),
                cities: cities.filter(Boolean).sort(),
            },
        })
    })

eventRoute
    .route("/:id")
    .get(async (req, res) => {
        let result = await Event.findById(req.params.id)
        if (!result) throw fail("Event not found.", 404)
        res.status(200).json({
            success: true,
            message: "Event read successfully",
            result: result,
        })
    })
    .patch(protect, adminOnly, async (req, res) => {
        let result = await Event.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
        if (!result) throw fail("Event not found.", 404)
        res.status(200).json({
            success: true,
            message: "Event updated successfully",
            result: result,
        })
    })
    .delete(protect, adminOnly, async (req, res) => {
        let result = await Event.findByIdAndDelete(req.params.id)
        if (!result) throw fail("Event not found.", 404)
        res.status(200).json({
            success: true,
            message: "Event deleted successfully",
            result: result,
        })
    })

export default eventRoute
