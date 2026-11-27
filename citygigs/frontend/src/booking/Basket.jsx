import { Link, useNavigate } from "react-router-dom"
import { useTickets } from "../context/TicketContext"
import { money, formatDateTime, MAX_PER_EVENT } from "../config"

const Basket = () => {
  const { items, setQty, remove, total } = useTickets()
  const navigate = useNavigate()

  if (items.length === 0) {
    return (
      <div className="container page">
        <h1>Your tickets</h1>
        <p>You haven't picked any tickets yet. <Link to="/events">Find an event</Link>.</p>
      </div>
    )
  }

  return (
    <div className="container page">
      <h1>Your tickets</h1>
      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Event</th><th>Price</th><th>Tickets</th><th>Subtotal</th><th></th></tr>
          </thead>
          <tbody>
            {items.map((i) => (
              <tr key={i._id}>
                <td>
                  <Link to={`/events/${i._id}`}>{i.title}</Link><br />
                  <span className="muted small">{formatDateTime(i.date)} · {i.venue}</span>
                </td>
                <td>{money(i.price)}</td>
                <td>
                  <input
                    type="number"
                    min="1"
                    max={Math.min(i.seats, MAX_PER_EVENT)}
                    value={i.qty}
                    onChange={(e) => setQty(i._id, Number(e.target.value))}
                    className="qty"
                    aria-label={`Tickets for ${i.title}`}
                  />
                </td>
                <td>{money(i.price * i.qty)}</td>
                <td><button className="link-button danger" onClick={() => remove(i._id)}>Remove</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="summary">
        <p>Total: <strong>{money(total)}</strong></p>
        <button className="btn" onClick={() => navigate("/checkout")}>Continue to booking</button>
      </div>
    </div>
  )
}

export default Basket
