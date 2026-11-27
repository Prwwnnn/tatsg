import { Link } from "react-router-dom"

const NotFound = () => {
  return (
    <div className="container page narrow center">
      <h1>Nothing playing here</h1>
      <p className="muted">This page doesn't exist. <Link to="/events">See what's on</Link>.</p>
    </div>
  )
}

export default NotFound
