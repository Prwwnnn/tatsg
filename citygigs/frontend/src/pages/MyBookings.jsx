import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import api, { errMsg } from "../api"
import { money, showDate } from "../utils"

const MyBookings = () => {
  const [bookings, setBookings] = useState([])

  useEffect(() => {
    api.get("/booking/mine").then((res) => setBookings(res.data.result))
  }, [])

  const handleCancel = async (id) => {
    if (!window.confirm("Cancel this booking?")) return
    try {
      const res = await api.patch(`/booking/${id}/cancel`)
      setBookings(bookings.map((b) => (b._id === id ? res.data.result : b)))
    } catch (error) {
      alert(errMsg(error))
    }
  }

  return (
    <>
      <h1>My bookings</h1>
      {bookings.length === 0 && <p>No bookings yet. <Link to="/events">See what's on</Link>.</p>}

      {bookings.map((b) => (
        <div className="card" key={b._id}>
          <p>
            Booking code: <b>{b._id.slice(-6).toUpperCase()}</b> · Status: <b>{b.status}</b>
          </p>
          {b.tickets.map((t) => (
            <p key={t._id}>
              {t.title} × {t.qty} = {money(t.price * t.qty)}<br />
              <span className="small">{showDate(t.date)} · {t.venue}</span>
            </p>
          ))}
          <p>Total: <b>{money(b.total)}</b> (pay at the gate)</p>
          {b.status === "pending" && <button onClick={() => handleCancel(b._id)}>Cancel booking</button>}
        </div>
      ))}
    </>
  )
}

export default MyBookings
