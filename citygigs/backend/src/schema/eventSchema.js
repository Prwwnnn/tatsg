import { model, Schema } from "mongoose"

let eventSchema = Schema({
    title: {
        type: String,
        required: [true, "title is required."],
        trim: true,
    },
    date: {
        type: Date,
        required: [true, "date is required."],
    },
    venue: {
        type: String,
        required: [true, "venue is required."],
        trim: true,
    },
    city: {
        type: String,
        trim: true,
        default: "Kathmandu",
    },
    category: {
        type: String,
        trim: true,
        default: "Other",
    },
    price: {
        type: Number,
        required: [true, "ticket price is required."],
        min: [0, "price can't be negative."],
    },
    seats: {
        type: Number,
        required: [true, "seats is required."],
        min: [0, "seats can't be negative."],
    },
    description: {
        type: String,
        trim: true,
    },
    image: {
        type: String, // image url
        trim: true,
    },
}, { timestamps: true })

let Event = model("Event", eventSchema)
export default Event
