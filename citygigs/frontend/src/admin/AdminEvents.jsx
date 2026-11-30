import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import api, { errMsg } from "../api"
import { money, showDate } from "../utils"

const AdminEvents = () => {
  const [events, setEvents] = useState([])

  useEffect(() => {
    api.get("/event", { params: { limit: 48, past: 1, sort: "latest" } }).then((res) => setEvents(res.data.result))
  }, [])

  const handleDelete = async (event) => {
    if (!window.confirm(`Delete "${event.title}"?`)) return
    try {
      await api.delete(`/event/${event._id}`)
      setEvents(events.filter((e) => e._id !== event._id))
    } catch (error) {
      alert(errMsg(error))
    }
  }

  return (
    <>
      <h1>Manage events</h1>
      <p><Link to="/admin/events/new">+ New event</Link></p>
      <table>
        <thead>
          <tr><th>Event</th><th>When</th><th>City</th><th>Price</th><th>Seats left</th><th></th></tr>
        </thead>
        <tbody>
          {events.map((e) => (
            <tr key={e._id}>
              <td>{e.title}</td>
              <td>{showDate(e.date)}</td>
              <td>{e.city}</td>
              <td>{money(e.price)}</td>
              <td>{e.seats}</td>
              <td>
                <Link to={`/admin/events/${e._id}`}>Edit</Link>{" "}
                <button className="link red" onClick={() => handleDelete(e)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  )
}

export default AdminEvents
