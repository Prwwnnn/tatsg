import { useState } from "react"
import { Navigate, useNavigate } from "react-router-dom"
import { toast } from "react-toastify"
import api, { errMsg } from "../api"
import { useAuth } from "../context/AuthContext"
import { useTickets } from "../context/TicketContext"
import { money } from "../config"

const Checkout = () => {
  const { user, setUser } = useAuth()
  const { items, total, clear } = useTickets()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: user?.name || "", phone: user?.phone || "" })
  const [booking, setBooking] = useState(false)

  if (items.length === 0) return <Navigate to="/basket" replace />

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setBooking(true)
    try {
      await api.post("/booking", {
        tickets: items.map((i) => ({ event: i._id, qty: i.qty })),
        attendee: form,
      })
      // remember the phone for next time. not important if it fails
      api.patch("/auth/me", { phone: form.phone })
        .then((res) => setUser(res.data.result))
        .catch(() => {})

      toast.success("You're booked in!")
      navigate("/my-tickets")
      clear()
    } catch (error) {
      toast.error(errMsg(error))
      setBooking(false)
    }
  }

  return (
    <div className="container page">
      <h1>Confirm booking</h1>
      <div className="checkout">
        <form onSubmit={handleSubmit} className="form card">
          <h2>Who's going?</h2>
          <div className="field">
            <label htmlFor="name">Name on the booking</label>
            <input id="name" name="name" value={form.name} onChange={handleChange} required />
          </div>
          <div className="field">
            <label htmlFor="phone">Phone</label>
            <input id="phone" name="phone" type="tel" value={form.phone} onChange={handleChange} required />
          </div>
          <p className="muted small">Pay at the gate. Show your booking code on entry.</p>
          <button className="btn" disabled={booking}>{booking ? "Booking..." : "Book tickets"}</button>
        </form>

        <div className="card">
          <h2>Summary</h2>
          <table>
            <tbody>
              {items.map((i) => (
                <tr key={i._id}>
                  <td>{i.title} × {i.qty}</td>
                  <td className="right">{money(i.price * i.qty)}</td>
                </tr>
              ))}
              <tr>
                <td><strong>Total</strong></td>
                <td className="right"><strong>{money(total)}</strong></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default Checkout
