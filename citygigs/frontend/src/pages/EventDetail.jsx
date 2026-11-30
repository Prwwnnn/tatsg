import { useEffect, useState } from "react"
import { Link, useNavigate, useParams } from "react-router-dom"
import api, { errMsg } from "../api"
import { useAuth, useCart } from "../context"
import { money, showDate } from "../utils"

const EventDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { add, max } = useCart()
  const [event, setEvent] = useState(null)
  const [qty, setQty] = useState(1)

  useEffect(() => {
    api.get(`/event/${id}`)
      .then((res) => setEvent(res.data.result))
      .catch((error) => {
        alert(errMsg(error))
        navigate("/events")
      })
  }, [id, navigate])

  if (!event) return <p>Loading...</p>

  const isPast = new Date(event.date) < new Date()
  const canBook = event.seats > 0 && !isPast

  const handleAdd = () => {
    add(event, qty)
    navigate("/cart")
  }

  return (
    <>
      <p><Link to="/events">← All events</Link></p>
      <h1>{event.title}</h1>
      <p>
        <b>When:</b> {showDate(event.date)}<br />
        <b>Where:</b> {event.venue}, {event.city}<br />
        <b>Ticket:</b> {money(event.price)}<br />
        <b>Category:</b> {event.category}
      </p>
      <p>{event.description}</p>

      {isPast && <p className="red">This event has ended.</p>}
      {!isPast && event.seats <= 0 && <p className="red">Sold out.</p>}
      {canBook && (
        <p className="row">
          {event.seats} seats left.
          <input
            type="number"
            min="1"
            max={max(event)}
            value={qty}
            onChange={(e) => setQty(Math.max(1, Math.min(Number(e.target.value) || 1, max(event))))}
          />
          <button onClick={handleAdd}>Add tickets</button>
        </p>
      )}

      {user?.role === "admin" && <p><Link to={`/admin/events/${event._id}`}>Edit this event</Link></p>}
    </>
  )
}

export default EventDetail
