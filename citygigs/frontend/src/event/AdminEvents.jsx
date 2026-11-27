import { useEffect, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { toast } from "react-toastify"
import api, { errMsg } from "../api"
import { money, formatDateTime } from "../config"

const AdminEvents = () => {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [refresh, setRefresh] = useState(0)
  const navigate = useNavigate()

  useEffect(() => {
    api.get("/event", { params: { limit: 48, past: 1, sort: "latest" } })
      .then((res) => setEvents(res.data.result))
      .catch((error) => toast.error(errMsg(error)))
      .finally(() => setLoading(false))
  }, [refresh])

  const handleDelete = async (event) => {
    if (!window.confirm(`Delete "${event.title}"? This can't be undone.`)) return
    try {
      await api.delete(`/event/${event._id}`)
      toast.success("Event deleted")
      setRefresh((n) => n + 1)
    } catch (error) {
      toast.error(errMsg(error))
    }
  }

  const now = new Date()

  return (
    <div className="container page">
      <div className="between">
        <h1>Manage events</h1>
        <button className="btn" onClick={() => navigate("/admin/events/new")}>New event</button>
      </div>

      {loading ? (
        <p className="muted">Loading...</p>
      ) : events.length === 0 ? (
        <p>No events yet. Publish your first one.</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Event</th><th>When</th><th>City</th><th>Price</th><th>Seats left</th><th></th></tr>
            </thead>
            <tbody>
              {events.map((e) => (
                <tr key={e._id} className={new Date(e.date) < now ? "past" : ""}>
                  <td><Link to={`/events/${e._id}`}>{e.title}</Link><br /><span className="muted small">{e.category}</span></td>
                  <td>{formatDateTime(e.date)}</td>
                  <td>{e.city}</td>
                  <td>{money(e.price)}</td>
                  <td>{e.seats}</td>
                  <td className="actions">
                    <Link to={`/admin/events/${e._id}/edit`}>Edit</Link>
                    <button className="link-button danger" onClick={() => handleDelete(e)}>Delete</button>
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

export default AdminEvents
