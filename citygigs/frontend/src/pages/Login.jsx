import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { errMsg } from "../api"
import { useAuth } from "../context"

const Login = () => {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      await login(email, password)
      navigate("/")
    } catch (error) {
      alert(errMsg(error))
    }
  }

  return (
    <>
      <h1>Log in</h1>
      <form onSubmit={handleSubmit}>
        <p><label>Email<br /><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></label></p>
        <p><label>Password<br /><input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required /></label></p>
        <button>Log in</button>
      </form>
      <p>New here? <Link to="/register">Sign up</Link></p>
    </>
  )
}

export default Login
