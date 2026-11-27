import { useEffect, useState } from "react"
import { Link, useNavigate, useParams } from "react-router-dom"
import { toast } from "react-toastify"
import api, { errMsg } from "../api"
import { useAuth } from "../context/AuthContext"
import { useTickets } from "../context/TicketContext"
import { money, formatDateTime, MAX_PER_EVENT } from "../config"

const EventDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { add } = useTickets()
  const [event, setEvent] = useState(null)
  const [qty, setQty] = useState(1)

  useEffect(() => {
    api.get(`/event/${id}`)
      .then((res) => setEvent(res.data.result))
      .catch((error) => {
        toast.error(errMsg(error))
        navigate("/events")
      })
  }, [id, navigate])

  if (!event) return <div className="container page muted">Loading...</div>

  const isPast = new Date(event.date) < new Date()
  const canBook = event.seats > 0 && !isPast
  const max = Math.min(event.seats, MAX_PER_EVENT)

  const handleAdd = () => {
    add(event, qty)
    toast.success(`${qty} ticket${qty > 1 ? "s" : ""} for ${event.title} added`)
  }

  return (
    <div className="container page">
      <p><Link to="/events">← All events</Link></p>
      <div className="detail">
        <div className={`detail-cover cat-${(event.category || "other").toLowerCase()}`}>
          {event.image ? <img src={event.image} alt={event.title} /> : <span>{event.category}</span>}
        </div>
        <div>
          <span className="tag">{event.category}</span>
          <h1>{event.title}</h1>
          <ul className="facts">
            <li><strong>When</strong>{formatDateTime(event.date)}</li>
            <li><strong>Where</strong>{event.venue}, {event.city}</li>
            <li><strong>Ticket</strong>{money(event.price)}</li>
          </ul>
          <p>{event.description}</p>
          <p className="muted">
            {isPast ? "This event has ended." : event.seats > 0 ? `${event.seats} seats left` : "Sold out"}
          </p>

          {canBook && (
            <div className="row">
              <input
                type="number"
                min="1"
                max={max}
                value={qty}
                onChange={(e) => setQty(Math.max(1, Math.min(Number(e.target.value) || 1, max)))}
                className="qty"
                aria-label="Number of tickets"
              />
              <button className="btn" onClick={handleAdd}>Add tickets</button>
            </div>
          )}

          {user?.role === "admin" && (
            <p><Link to={`/admin/events/${event._id}/edit`}>Edit this event</Link></p>
          )}
        </div>
      </div>
    </div>
  )
}

export default EventDetail
