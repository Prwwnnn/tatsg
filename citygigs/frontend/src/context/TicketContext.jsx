/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useState } from "react"
import { MAX_PER_EVENT } from "../config"

const TicketContext = createContext(null)
export const useTickets = () => useContext(TicketContext)

const loadTickets = () => {
  try {
    return JSON.parse(localStorage.getItem("tickets")) || []
  } catch {
    return []
  }
}

// most you can hold for one event: seats left, capped per person
const limitFor = (seats) => Math.min(seats, MAX_PER_EVENT)

export const TicketProvider = ({ children }) => {
  const [items, setItems] = useState(loadTickets)

  useEffect(() => {
    localStorage.setItem("tickets", JSON.stringify(items))
  }, [items])

  // only what's needed to show the basket is stored. the server checks price and seats again at checkout
  const add = (event, qty = 1) => {
    setItems((prev) => {
      const found = prev.find((i) => i._id === event._id)
      if (found) {
        return prev.map((i) =>
          i._id === event._id ? { ...i, seats: event.seats, qty: Math.min(i.qty + qty, limitFor(event.seats)) } : i
        )
      }
      return [
        ...prev,
        {
          _id: event._id,
          title: event.title,
          date: event.date,
          venue: event.venue,
          price: event.price,
          seats: event.seats,
          qty: Math.min(qty, limitFor(event.seats)),
        },
      ]
    })
  }

  const setQty = (id, qty) => {
    setItems((prev) =>
      prev.map((i) => (i._id === id ? { ...i, qty: Math.max(1, Math.min(qty || 1, limitFor(i.seats))) } : i))
    )
  }

  const remove = (id) => setItems((prev) => prev.filter((i) => i._id !== id))
  const clear = () => setItems([])

  const count = items.reduce((sum, i) => sum + i.qty, 0)
  const total = items.reduce((sum, i) => sum + i.qty * i.price, 0)

  return (
    <TicketContext.Provider value={{ items, add, setQty, remove, clear, count, total }}>
      {children}
    </TicketContext.Provider>
  )
}
