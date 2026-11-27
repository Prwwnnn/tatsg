import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { toast } from "react-toastify"
import api, { errMsg } from "../api"
import { formatDate, formatDateTime, money } from "../config"

const MyBookings = () => {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get("/booking/mine")
      .then((res) => setBookings(res.data.result))
      .catch((error) => toast.error(errMsg(error)))
      .finally(() => setLoading(false))
  }, [])

  const handleCancel = async (id) => {
    if (!window.confirm("Cancel this booking? Your seats will be released.")) return
    try {
      const res = await api.patch(`/booking/${id}/cancel`)
      setBookings((prev) => prev.map((b) => (b._id === id ? res.data.result : b)))
      toast.success("Booking cancelled")
    } catch (error) {
      toast.error(errMsg(error))
    }
  }

  if (loading) return <div className="container page muted">Loading...</div>

  return (
    <div className="container page">
      <h1>My bookings</h1>
      {bookings.length === 0 ? (
        <p>No bookings yet. <Link to="/events">See what's on</Link>.</p>
      ) : (
        bookings.map((b) => (
          <div key={b._id} className="ticket">
            <div className="between">
              <div>
                <span className="muted small">Booking code</span><br />
                <strong className="code">{b._id.slice(-6).toUpperCase()}</strong>
              </div>
              <span className={`status ${b.status}`}>{b.status}</span>
            </div>
            <table>
              <tbody>
                {b.tickets.map((t) => (
                  <tr key={t._id}>
                    <td>
                      {t.title} × {t.qty}<br />
                      <span className="muted small">{formatDateTime(t.date)} · {t.venue}</span>
                    </td>
                    <td className="right">{money(t.price * t.qty)}</td>
                  </tr>
                ))}
                <tr>
                  <td><strong>Total, pay at the gate</strong></td>
                  <td className="right"><strong>{money(b.total)}</strong></td>
                </tr>
              </tbody>
            </table>
            <div className="between">
              <span className="muted small">Booked on {formatDate(b.createdAt)} for {b.attendee.name}</span>
              {b.status === "pending" && (
                <button className="link-button danger" onClick={() => handleCancel(b._id)}>Cancel booking</button>
              )}
            </div>
          </div>
        ))
      )}
    </div>
  )
}

export default MyBookings
