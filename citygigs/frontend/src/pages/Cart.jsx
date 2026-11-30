import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import api, { errMsg } from "../api"
import { useAuth, useCart } from "../context"
import { money, showDate } from "../utils"

// your picked tickets and the booking form on one page
const Cart = () => {
  const { user, setUser } = useAuth()
  const { items, setQty, remove, clear, total, max } = useCart()
  const navigate = useNavigate()
  const [name, setName] = useState(user?.name || "")
  const [phone, setPhone] = useState(user?.phone || "")

  if (items.length === 0) {
    return (
      <>
        <h1>Your tickets</h1>
        <p>You haven't picked any tickets yet. <Link to="/events">Find an event</Link>.</p>
      </>
    )
  }

  const handleBook = async (e) => {
    e.preventDefault()
    try {
      await api.post("/booking", {
        tickets: items.map((i) => ({ event: i.event._id, qty: i.qty })),
        attendee: { name, phone },
      })
      // remember the phone for next time (not important if this fails)
      api.patch("/auth/me", { phone }).then((res) => setUser(res.data.result)).catch(() => {})
      clear()
      alert("Booked! Show your booking code at the gate.")
      navigate("/my-bookings")
    } catch (error) {
      alert(errMsg(error))
    }
  }

  return (
    <>
      <h1>Your tickets</h1>
      <table>
        <thead>
          <tr><th>Event</th><th>Price</th><th>Tickets</th><th>Subtotal</th><th></th></tr>
        </thead>
        <tbody>
          {items.map(({ event, qty }) => (
            <tr key={event._id}>
              <td><Link to={`/events/${event._id}`}>{event.title}</Link><br /><span className="small">{showDate(event.date)}</span></td>
              <td>{money(event.price)}</td>
              <td>
                <input type="number" min="1" max={max(event)} value={qty} onChange={(e) => setQty(event._id, Number(e.target.value))} />
              </td>
              <td>{money(event.price * qty)}</td>
              <td><button className="link" onClick={() => remove(event._id)}>Remove</button></td>
            </tr>
          ))}
        </tbody>
      </table>
      <p><b>Total: {money(total)}</b> (pay at the gate)</p>

      <h2>Who's going?</h2>
      {user ? (
        <form onSubmit={handleBook}>
          <p><label>Name<br /><input value={name} onChange={(e) => setName(e.target.value)} required /></label></p>
          <p><label>Phone<br /><input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} required /></label></p>
          <button>Book tickets</button>
        </form>
      ) : (
        <p><Link to="/login">Log in</Link> or <Link to="/register">sign up</Link> to book.</p>
      )}
    </>
  )
}

export default Cart
