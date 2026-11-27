import { Link, NavLink, useNavigate } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import { useTickets } from "../context/TicketContext"
import { SITE_NAME } from "../config"

const Navbar = () => {
  const { user, logout } = useAuth()
  const { count } = useTickets()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate("/")
  }

  return (
    <header className="header">
      <div className="container header-inner">
        <Link to="/" className="brand"><span className="brand-mark">●</span> {SITE_NAME}</Link>
        <nav className="nav">
          <NavLink to="/events">Events</NavLink>
          <NavLink to="/basket">Tickets <span className="pill">{count}</span></NavLink>
          {user ? (
            <>
              <NavLink to="/my-tickets">My bookings</NavLink>
              <button className="link-button" onClick={handleLogout}>Log out</button>
            </>
          ) : (
            <>
              <NavLink to="/login">Log in</NavLink>
              <NavLink to="/register" className="btn small-btn">Sign up</NavLink>
            </>
          )}
        </nav>
      </div>
      {user?.role === "admin" && (
        <div className="admin-bar">
          <div className="container header-inner">
            <span className="tag">Organiser</span>
            <nav className="nav">
              <NavLink to="/admin/events">Events</NavLink>
              <NavLink to="/admin/bookings">Bookings</NavLink>
              <NavLink to="/admin/users">Users</NavLink>
            </nav>
          </div>
        </div>
      )}
    </header>
  )
}

export default Navbar
