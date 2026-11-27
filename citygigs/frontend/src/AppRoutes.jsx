import { Route, Routes } from "react-router-dom"
import ProtectedRoute from "./components/ProtectedRoute"
import Home from "./pages/Home"
import NotFound from "./pages/NotFound"
import Login from "./user/Login"
import Register from "./user/Register"
import ReadAllUser from "./user/ReadAllUser"
import BrowseEvents from "./event/BrowseEvents"
import EventDetail from "./event/EventDetail"
import CreateEvent from "./event/CreateEvent"
import UpdateEvent from "./event/UpdateEvent"
import AdminEvents from "./event/AdminEvents"
import Basket from "./booking/Basket"
import Checkout from "./booking/Checkout"
import MyBookings from "./booking/MyBookings"
import AdminBookings from "./booking/AdminBookings"

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<Home />} />

      <Route path="/events" element={<BrowseEvents />} />
      <Route path="/events/:id" element={<EventDetail />} />

      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route path="/basket" element={<Basket />} />
      <Route path="/checkout" element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
      <Route path="/my-tickets" element={<ProtectedRoute><MyBookings /></ProtectedRoute>} />

      <Route path="/admin/events" element={<ProtectedRoute admin><AdminEvents /></ProtectedRoute>} />
      <Route path="/admin/events/new" element={<ProtectedRoute admin><CreateEvent /></ProtectedRoute>} />
      <Route path="/admin/events/:id/edit" element={<ProtectedRoute admin><UpdateEvent /></ProtectedRoute>} />
      <Route path="/admin/bookings" element={<ProtectedRoute admin><AdminBookings /></ProtectedRoute>} />
      <Route path="/admin/users" element={<ProtectedRoute admin><ReadAllUser /></ProtectedRoute>} />

      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}

export default AppRoutes
