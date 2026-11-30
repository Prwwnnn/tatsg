import { useEffect, useState } from "react"
import api from "../api"
import EventCard from "../components/EventCard"

const Events = () => {
  const [events, setEvents] = useState([])
  const [filters, setFilters] = useState({ categories: [], cities: [] })
  const [q, setQ] = useState("")
  const [category, setCategory] = useState("")
  const [city, setCity] = useState("")

  // the lists for the two dropdowns
  useEffect(() => {
    api.get("/event/filters").then((res) => setFilters(res.data.result))
  }, [])

  // load events again whenever the search or a dropdown changes
  useEffect(() => {
    api.get("/event", { params: { q, category, city, limit: 48 } }).then((res) => setEvents(res.data.result))
  }, [q, category, city])

  return (
    <>
      <h1>All events</h1>

      <p className="row">
        <input placeholder="Search events" value={q} onChange={(e) => setQ(e.target.value)} />
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All categories</option>
          {filters.categories.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select value={city} onChange={(e) => setCity(e.target.value)}>
          <option value="">All cities</option>
          {filters.cities.map((c) => <option key={c}>{c}</option>)}
        </select>
      </p>

      {events.length === 0 && <p>No events found.</p>}
      <div className="grid">
        {events.map((e) => <EventCard key={e._id} event={e} />)}
      </div>
    </>
  )
}

export default Events
