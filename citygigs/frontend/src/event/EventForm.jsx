import { useState } from "react"
import { useNavigate } from "react-router-dom"

const emptyEvent = { title: "", date: "", venue: "", city: "", category: "", price: "", seats: "", image: "", description: "" }

// <input type="datetime-local"> wants "YYYY-MM-DDTHH:mm" in local time
const toLocalInput = (d) => {
  if (!d) return ""
  const date = new Date(d)
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
}

// used by both CreateEvent and UpdateEvent
const EventForm = ({ initial = emptyEvent, onSave, submitLabel }) => {
  const navigate = useNavigate()
  const [form, setForm] = useState({ ...emptyEvent, ...initial, date: toLocalInput(initial.date) })

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = (e) => {
    e.preventDefault()
    onSave({
      title: form.title,
      date: new Date(form.date).toISOString(),
      venue: form.venue,
      city: form.city || "Kathmandu",
      category: form.category || "Other",
      price: form.price,
      seats: form.seats,
      image: form.image,
      description: form.description,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="form">
      <div className="field">
        <label htmlFor="title">Event title</label>
        <input id="title" name="title" value={form.title} onChange={handleChange} required />
      </div>
      <div className="field">
        <label htmlFor="date">Date and time</label>
        <input id="date" name="date" type="datetime-local" value={form.date} onChange={handleChange} required />
      </div>
      <div className="field-row">
        <div className="field">
          <label htmlFor="venue">Venue</label>
          <input id="venue" name="venue" value={form.venue} onChange={handleChange} required />
        </div>
        <div className="field">
          <label htmlFor="city">City</label>
          <input id="city" name="city" value={form.city} onChange={handleChange} placeholder="Kathmandu" />
        </div>
      </div>
      <div className="field-row">
        <div className="field">
          <label htmlFor="price">Ticket price (Rs., 0 = free)</label>
          <input id="price" name="price" type="number" min="0" value={form.price} onChange={handleChange} required />
        </div>
        <div className="field">
          <label htmlFor="seats">Seats available</label>
          <input id="seats" name="seats" type="number" min="0" value={form.seats} onChange={handleChange} required />
        </div>
      </div>
      <div className="field">
        <label htmlFor="category">Category</label>
        <input id="category" name="category" list="categories" value={form.category} onChange={handleChange} placeholder="Music, Comedy, Food..." />
        <datalist id="categories">
          {["Music", "Comedy", "Food", "Workshop", "Tech", "Sports"].map((c) => <option key={c} value={c} />)}
        </datalist>
      </div>
      <div className="field">
        <label htmlFor="image">Cover image link</label>
        <input id="image" name="image" type="url" value={form.image} onChange={handleChange} placeholder="https://" />
      </div>
      <div className="field">
        <label htmlFor="description">Description</label>
        <textarea id="description" name="description" rows="5" value={form.description} onChange={handleChange} />
      </div>
      <div className="row">
        <button className="btn">{submitLabel}</button>
        <button type="button" className="btn secondary" onClick={() => navigate("/admin/events")}>Cancel</button>
      </div>
    </form>
  )
}

export default EventForm
