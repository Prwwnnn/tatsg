import { Link } from "react-router-dom"
import { money, showDate } from "../utils"

const EventCard = ({ event }) => (
  <div className="card">
    <h3><Link to={`/events/${event._id}`}>{event.title}</Link></h3>
    <p className="small">{showDate(event.date)}<br />{event.venue}, {event.city}</p>
    <p>
      <b>{money(event.price)}</b> · {event.category}
      {event.seats <= 0 && <span className="red"> · Sold out</span>}
    </p>
  </div>
)

export default EventCard
