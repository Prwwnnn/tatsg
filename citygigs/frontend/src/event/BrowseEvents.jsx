import { useEffect, useState } from "react"
import { useSearchParams } from "react-router-dom"
import { toast } from "react-toastify"
import api, { errMsg } from "../api"
import EventCard from "../components/EventCard"

// the events page. search, category, city, sort and page live in the url so links and the back button work
const BrowseEvents = () => {
  const [params, setParams] = useSearchParams()
  const q = params.get("q") || ""
  const category = params.get("category") || ""
  const city = params.get("city") || ""
  const sort = params.get("sort") || "soonest"
  const page = Number(params.get("page")) || 1

  const [data, setData] = useState({ result: [], total: 0, pages: 1, key: null })
  const [filters, setFilters] = useState({ categories: [], cities: [] })
  const [search, setSearch] = useState(q)

  useEffect(() => {
    api.get("/event/filters").then((res) => setFilters(res.data.result)).catch(() => {})
  }, [])

  // data remembers which query it belongs to, so we know when a new one is still loading
  const key = `${q}|${category}|${city}|${sort}|${page}`
  const loading = data.key !== key

  useEffect(() => {
    api.get("/event", { params: { q, category, city, sort, page, limit: 12 } })
      .then((res) => setData({ ...res.data, key }))
      .catch((error) => {
        toast.error(errMsg(error))
        setData({ result: [], total: 0, pages: 1, key })
      })
  }, [q, category, city, sort, page, key])

  const update = (changes) => {
    const next = new URLSearchParams(params)
    Object.entries(changes).forEach(([k, value]) => (value ? next.set(k, value) : next.delete(k)))
    if (!("page" in changes)) next.delete("page") // a new filter starts from page 1
    setParams(next)
  }

  const handleSearch = (e) => {
    e.preventDefault()
    update({ q: search.trim() })
  }

  return (
    <div className="container page">
      <h1>All upcoming events</h1>

      <div className="filters">
        <form onSubmit={handleSearch} className="row">
          <input
            type="search"
            placeholder="Search events"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search events"
          />
          <button className="btn">Search</button>
        </form>
        <div className="row">
          <select value={category} onChange={(e) => update({ category: e.target.value })} aria-label="Category">
            <option value="">All categories</option>
            {filters.categories.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <select value={city} onChange={(e) => update({ city: e.target.value })} aria-label="City">
            <option value="">All cities</option>
            {filters.cities.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <select value={sort} onChange={(e) => update({ sort: e.target.value })} aria-label="Sort by">
            <option value="soonest">Soonest first</option>
            <option value="price-asc">Cheapest first</option>
            <option value="price-desc">Priciest first</option>
          </select>
        </div>
      </div>

      {loading ? (
        <p className="muted">Loading...</p>
      ) : data.result.length === 0 ? (
        <p>No events match. <button className="link-button" onClick={() => { setSearch(""); setParams({}) }}>Clear filters</button></p>
      ) : (
        <>
          <p className="muted small">{data.total} {data.total === 1 ? "event" : "events"}</p>
          <div className="grid">
            {data.result.map((e) => <EventCard key={e._id} event={e} />)}
          </div>
          {data.pages > 1 && (
            <div className="row pager">
              <button className="btn secondary" disabled={page <= 1} onClick={() => update({ page: page - 1 })}>Previous</button>
              <span>Page {page} of {data.pages}</span>
              <button className="btn secondary" disabled={page >= data.pages} onClick={() => update({ page: page + 1 })}>Next</button>
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default BrowseEvents
