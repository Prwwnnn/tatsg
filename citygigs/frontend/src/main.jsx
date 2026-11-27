import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import './index.css'
import App from './App.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import { TicketProvider } from './context/TicketContext.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <TicketProvider>
          <ToastContainer autoClose={3000} position="bottom-right" theme="dark" />
          <App />
        </TicketProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)
