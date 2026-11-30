import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import api from "../api"
import EventCard from "../components/EventCard"
import { SITE_NAME } from "../utils"

const Home = () => {
  const [events, setEvents] = useState([])

  useEffect(() => {
    api.get("/event", { params: { limit: 6 } }).then((res) => setEvents(res.data.result))
  }, [])

  return (
    <>
      <h1>{SITE_NAME}</h1>
      <p>Find gigs, comedy, food festivals and workshops near you. Book online and pay at the gate.</p>

      <h2>Coming up next</h2>
      {events.length === 0 && <p>No upcoming events yet.</p>}
      <div className="grid">
        {events.map((e) => <EventCard key={e._id} event={e} />)}
      </div>
      <p><Link to="/events">See all events</Link></p>
    </>
  )
}

export default Home
