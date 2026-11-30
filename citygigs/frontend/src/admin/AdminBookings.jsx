import { useEffect, useState } from "react"
import api, { errMsg } from "../api"
import { STATUSES, money, showDate } from "../utils"

const AdminBookings = () => {
  const [bookings, setBookings] = useState([])

  useEffect(() => {
    api.get("/booking").then((res) => setBookings(res.data.result))
  }, [])

  const handleStatus = async (id, status) => {
    try {
      const res = await api.patch(`/booking/${id}/status`, { status })
      setBookings(bookings.map((b) => (b._id === id ? { ...b, status: res.data.result.status } : b)))
    } catch (error) {
      alert(errMsg(error))
    }
  }

  return (
    <>
      <h1>Bookings</h1>
      {bookings.length === 0 && <p>No bookings yet.</p>}
      {bookings.length > 0 && (
        <table>
          <thead>
            <tr><th>Code</th><th>Booked</th><th>Attendee</th><th>Tickets</th><th>Total</th><th>Status</th></tr>
          </thead>
          <tbody>
            {bookings.map((b) => (
              <tr key={b._id}>
                <td>{b._id.slice(-6).toUpperCase()}</td>
                <td>{showDate(b.createdAt)}</td>
                <td>{b.attendee.name}<br /><span className="small">{b.attendee.phone}</span></td>
                <td>{b.tickets.map((t) => `${t.title} × ${t.qty}`).join(", ")}</td>
                <td>{money(b.total)}</td>
                <td>
                  <select value={b.status} disabled={b.status === "cancelled"} onChange={(e) => handleStatus(b._id, e.target.value)}>
                    {STATUSES.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  )
}

export default AdminBookings
