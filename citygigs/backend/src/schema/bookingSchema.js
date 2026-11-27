import { model, Schema } from "mongoose"

export const STATUSES = ["pending", "confirmed", "attended", "cancelled"]

let bookingSchema = Schema({
    user: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    // event details are copied at booking time so old tickets don't change when an event is edited
    tickets: [{
        event: { type: Schema.Types.ObjectId, ref: "Event" },
        title: String,
        date: Date,
        venue: String,
        price: Number,
        qty: Number,
    }],
    total: {
        type: Number,
        required: true,
    },
    attendee: {
        name: { type: String, required: true },
        phone: { type: String, required: true },
    },
    status: {
        type: String,
        enum: STATUSES,
        default: "pending",
    },
    paymentMethod: {
        type: String,
        default: "pay at the gate",
    },
}, { timestamps: true })

let Booking = model("Booking", bookingSchema)
export default Booking
