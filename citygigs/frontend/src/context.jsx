/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useState } from "react"
import api from "./api"

// ---------- who is logged in ----------
const AuthContext = createContext(null)
export const useAuth = () => useContext(AuthContext)

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(!!localStorage.getItem("token"))

  // if a token was saved, find out who it belongs to
  useEffect(() => {
    if (!localStorage.getItem("token")) return
    api.get("/auth/me")
      .then((res) => setUser(res.data.result))
      .catch(() => localStorage.removeItem("token"))
      .finally(() => setLoading(false))
  }, [])

  const login = async (email, password) => {
    const res = await api.post("/auth/login", { email, password })
    localStorage.setItem("token", res.data.token)
    setUser(res.data.result)
  }

  const register = async (form) => {
    const res = await api.post("/auth/register", form)
    localStorage.setItem("token", res.data.token)
    setUser(res.data.result)
  }

  const logout = () => {
    localStorage.removeItem("token")
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, setUser, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

// ---------- the tickets you picked ----------
const CartContext = createContext(null)
export const useCart = () => useContext(CartContext)

export const CartProvider = ({ children }) => {
  // each item: { event: {...the event...}, qty: 2 }
  const [items, setItems] = useState(() => JSON.parse(localStorage.getItem("cart")) || [])

  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(items))
  }, [items])

  const max = (event) => Math.min(event.seats, 10) // at most 10 per event

  const add = (event, qty) => {
    const found = items.find((i) => i.event._id === event._id)
    if (found) {
      setItems(items.map((i) => (i === found ? { event, qty: Math.min(i.qty + qty, max(event)) } : i)))
    } else {
      setItems([...items, { event, qty: Math.min(qty, max(event)) }])
    }
  }

  const setQty = (id, qty) =>
    setItems(items.map((i) => (i.event._id === id ? { ...i, qty: Math.max(1, Math.min(qty || 1, max(i.event))) } : i)))

  const remove = (id) => setItems(items.filter((i) => i.event._id !== id))
  const clear = () => setItems([])

  const count = items.reduce((sum, i) => sum + i.qty, 0)
  const total = items.reduce((sum, i) => sum + i.qty * i.event.price, 0)

  return (
    <CartContext.Provider value={{ items, add, setQty, remove, clear, count, total, max }}>
      {children}
    </CartContext.Provider>
  )
}
