import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { toast } from "react-toastify"
import api, { errMsg } from "../api"
import EventCard from "../components/EventCard"
import { SITE_NAME } from "../config"

const Home = () => {
  const [events, setEvents] = useState([])
  const [filters, setFilters] = useState({ categories: [], cities: [] })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([api.get("/event", { params: { limit: 6 } }), api.get("/event/filters")])
      .then(([e, f]) => {
        setEvents(e.data.result)
        setFilters(f.data.result)
      })
      .catch((error) => toast.error(errMsg(error)))
      .finally(() => setLoading(false))
  }, [])

  return (
    <>
      <section className="hero">
        <div className="container">
          <p className="eyebrow">What's on near you</p>
          <h1>Gigs, comedy, food fests and workshops.<br />Grab a seat before it's gone.</h1>
          <p className="lead">{SITE_NAME} lists the best small events in town. Book in a few taps and pay at the gate.</p>
          <div className="row">
            <Link className="btn" to="/events">Browse events</Link>
            {filters.cities.map((c) => (
              <Link key={c} className="btn ghost" to={`/events?city=${encodeURIComponent(c)}`}>{c}</Link>
            ))}
          </div>
        </div>
      </section>

      <div className="container page">
        {filters.categories.length > 0 && (
          <section>
            <h2>Browse by vibe</h2>
            <div className="row">
              {filters.categories.map((c) => (
                <Link key={c} className={`chip cat-${c.toLowerCase()}`} to={`/events?category=${encodeURIComponent(c)}`}>{c}</Link>
              ))}
            </div>
          </section>
        )}

        <section>
          <div className="between">
            <h2>Coming up next</h2>
            <Link to="/events">See all</Link>
          </div>
          {loading ? (
            <p className="muted">Loading...</p>
          ) : events.length === 0 ? (
            <p className="muted">No upcoming events yet.</p>
          ) : (
            <div className="grid">
              {events.map((e) => <EventCard key={e._id} event={e} />)}
            </div>
          )}
        </section>
      </div>
    </>
  )
}

export default Home
