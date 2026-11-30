import { Link, Navigate, Route, Routes, useNavigate } from "react-router-dom"
import { useAuth, useCart } from "./context"
import { SITE_NAME } from "./utils"
import Home from "./pages/Home"
import Events from "./pages/Events"
import EventDetail from "./pages/EventDetail"
import Cart from "./pages/Cart"
import MyBookings from "./pages/MyBookings"
import Login from "./pages/Login"
import Register from "./pages/Register"
import AdminEvents from "./admin/AdminEvents"
import EventForm from "./admin/EventForm"
import AdminBookings from "./admin/AdminBookings"
import AdminUsers from "./admin/AdminUsers"

// shows the page only to logged in people (and only to admins if admin is set)
const Private = ({ admin, children }) => {
  const { user, loading } = useAuth()
  if (loading) return <p>Loading...</p>
  if (!user) return <Navigate to="/login" />
  if (admin && user.role !== "admin") return <Navigate to="/" />
  return children
}

const App = () => {
  const { user, logout } = useAuth()
  const { count } = useCart()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate("/")
  }

  return (
    <div className="wrap">
      <header>
        <Link to="/" className="logo">{SITE_NAME}</Link>
        <nav>
          <Link to="/events">Events</Link>
          <Link to="/cart">Tickets ({count})</Link>
          {user ? (
            <>
              <Link to="/my-bookings">My bookings</Link>
              <button className="link" onClick={handleLogout}>Log out</button>
            </>
          ) : (
            <>
              <Link to="/login">Log in</Link>
              <Link to="/register">Sign up</Link>
            </>
          )}
        </nav>
      </header>

      {user?.role === "admin" && (
        <nav className="admin">
          Admin:
          <Link to="/admin/events">Events</Link>
          <Link to="/admin/bookings">Bookings</Link>
          <Link to="/admin/users">Users</Link>
        </nav>
      )}

      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/events" element={<Events />} />
          <Route path="/events/:id" element={<EventDetail />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/my-bookings" element={<Private><MyBookings /></Private>} />

          <Route path="/admin/events" element={<Private admin><AdminEvents /></Private>} />
          <Route path="/admin/events/new" element={<Private admin><EventForm /></Private>} />
          <Route path="/admin/events/:id" element={<Private admin><EventForm /></Private>} />
          <Route path="/admin/bookings" element={<Private admin><AdminBookings /></Private>} />
          <Route path="/admin/users" element={<Private admin><AdminUsers /></Private>} />

          <Route path="*" element={<p>Page not found. <Link to="/events">See events</Link></p>} />
        </Routes>
      </main>

      <footer>&copy; {new Date().getFullYear()} {SITE_NAME}. Pay at the gate.</footer>
    </div>
  )
}

export default App
