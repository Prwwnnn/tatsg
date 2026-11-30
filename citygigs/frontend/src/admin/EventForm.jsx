import { useEffect, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import api, { errMsg } from "../api"

const empty = { title: "", date: "", venue: "", city: "Kathmandu", category: "", price: "", seats: "", description: "" }

// the date box wants "YYYY-MM-DDTHH:mm" in local time
const toInput = (d) => {
  const date = new Date(d)
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
}

// one form for both "new event" (no id in the url) and "edit event" (id in the url)
const EventForm = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [form, setForm] = useState(empty)

  useEffect(() => {
    if (!id) return
    api.get(`/event/${id}`).then((res) => setForm({ ...empty, ...res.data.result, date: toInput(res.data.result.date) }))
  }, [id])

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    const { title, venue, city, price, seats, description } = form
    const data = { title, venue, city, price, seats, description, date: new Date(form.date).toISOString(), category: form.category || "Other" }
    try {
      if (id) await api.patch(`/event/${id}`, data)
      else await api.post("/event", data)
      navigate("/admin/events")
    } catch (error) {
      alert(errMsg(error))
    }
  }

  return (
    <>
      <h1>{id ? "Edit event" : "New event"}</h1>
      <form onSubmit={handleSubmit}>
        <p><label>Title<br /><input name="title" value={form.title} onChange={handleChange} required /></label></p>
        <p><label>Date and time<br /><input name="date" type="datetime-local" value={form.date} onChange={handleChange} required /></label></p>
        <p><label>Venue<br /><input name="venue" value={form.venue} onChange={handleChange} required /></label></p>
        <p><label>City<br /><input name="city" value={form.city} onChange={handleChange} /></label></p>
        <p><label>Category (Music, Comedy, Food...)<br /><input name="category" value={form.category} onChange={handleChange} /></label></p>
        <p><label>Ticket price in Rs. (0 = free)<br /><input name="price" type="number" min="0" value={form.price} onChange={handleChange} required /></label></p>
        <p><label>Seats available<br /><input name="seats" type="number" min="0" value={form.seats} onChange={handleChange} required /></label></p>
        <p><label>Description<br /><textarea name="description" rows="4" value={form.description} onChange={handleChange} /></label></p>
        <button>Save</button>{" "}
        <button type="button" onClick={() => navigate("/admin/events")}>Cancel</button>
      </form>
    </>
  )
}

export default EventForm
