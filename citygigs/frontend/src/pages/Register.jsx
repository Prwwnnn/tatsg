import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { errMsg } from "../api"
import { useAuth } from "../context"

const Register = () => {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      await register({ name, email, password })
      navigate("/")
    } catch (error) {
      alert(errMsg(error))
    }
  }

  return (
    <>
      <h1>Sign up</h1>
      <form onSubmit={handleSubmit}>
        <p><label>Name<br /><input value={name} onChange={(e) => setName(e.target.value)} required /></label></p>
        <p><label>Email<br /><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></label></p>
        <p><label>Password (at least 6 characters)<br /><input type="password" minLength="6" value={password} onChange={(e) => setPassword(e.target.value)} required /></label></p>
        <button>Create account</button>
      </form>
      <p>Already have an account? <Link to="/login">Log in</Link></p>
    </>
  )
}

export default Register
