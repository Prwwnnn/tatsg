import { Link } from "react-router-dom"
import { money, dateBadge } from "../config"

const EventCard = ({ event }) => {
  const { day, month } = dateBadge(event.date)
  const soldOut = event.seats <= 0

  return (
    <Link to={`/events/${event._id}`} className={`event-card cat-${(event.category || "other").toLowerCase()}`}>
      <div className="event-cover">
        {event.image && <img src={event.image} alt="" />}
        <div className="date-badge">
          <strong>{day}</strong>
          <span>{month}</span>
        </div>
        <span className="tag">{event.category}</span>
      </div>
      <div className="event-body">
        <div className="event-title">{event.title}</div>
        <div className="muted small">{event.venue}, {event.city}</div>
        <div className="between event-foot">
          <strong>{money(event.price)}</strong>
          {soldOut ? <span className="status cancelled">Sold out</span>
            : event.seats <= 20 ? <span className="status pending">{event.seats} left</span> : null}
        </div>
      </div>
    </Link>
  )
}

export default EventCard
