import { useEffect, useState } from "react"
import { toast } from "react-toastify"
import api, { errMsg } from "../api"
import { STATUSES, formatDate, money } from "../config"

const AdminBookings = () => {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get("/booking")
      .then((res) => setBookings(res.data.result))
      .catch((error) => toast.error(errMsg(error)))
      .finally(() => setLoading(false))
  }, [])

  const handleStatus = async (id, status) => {
    try {
      const res = await api.patch(`/booking/${id}/status`, { status })
      setBookings((prev) => prev.map((b) => (b._id === id ? { ...b, status: res.data.result.status } : b)))
      toast.success("Booking status updated")
    } catch (error) {
      toast.error(errMsg(error))
    }
  }

  if (loading) return <div className="container page muted">Loading...</div>

  return (
    <div className="container page">
      <h1>Bookings</h1>
      {bookings.length === 0 ? (
        <p>No bookings yet.</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Code</th><th>Booked</th><th>Attendee</th><th>Tickets</th><th>Total</th><th>Status</th></tr>
            </thead>
            <tbody>
              {bookings.map((b) => (
                <tr key={b._id}>
                  <td className="code">{b._id.slice(-6).toUpperCase()}</td>
                  <td>{formatDate(b.createdAt)}</td>
                  <td>
                    {b.attendee.name}<br />
                    <span className="muted small">{b.attendee.phone}{b.user?.email ? `, ${b.user.email}` : ""}</span>
                  </td>
                  <td>{b.tickets.map((t) => `${t.title} × ${t.qty}`).join(", ")}</td>
                  <td>{money(b.total)}</td>
                  <td>
                    <select
                      value={b.status}
                      disabled={b.status === "cancelled"}
                      onChange={(e) => handleStatus(b._id, e.target.value)}
                      aria-label={`Status for booking ${b._id.slice(-6)}`}
                    >
                      {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export default AdminBookings
