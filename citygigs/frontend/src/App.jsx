import Navbar from "./components/Navbar"
import AppRoutes from "./AppRoutes"
import { SITE_NAME } from "./config"

const App = () => {
  return (
    <div className="app">
      <Navbar />
      <main>
        <AppRoutes />
      </main>
      <footer className="footer">
        <div className="container between">
          <span>&copy; {new Date().getFullYear()} {SITE_NAME}. Local events, booked in seconds.</span>
          <span>Pay at the gate. Show your booking code on entry.</span>
        </div>
      </footer>
    </div>
  )
}

export default App
