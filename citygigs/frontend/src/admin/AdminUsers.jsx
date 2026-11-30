import { useEffect, useState } from "react"
import api, { errMsg } from "../api"
import { useAuth } from "../context"
import { showDate } from "../utils"

const AdminUsers = () => {
  const { user: me } = useAuth()
  const [users, setUsers] = useState([])

  useEffect(() => {
    api.get("/user").then((res) => setUsers(res.data.result))
  }, [])

  const handleDelete = async (u) => {
    if (!window.confirm(`Delete the account for ${u.email}?`)) return
    try {
      await api.delete(`/user/${u._id}`)
      setUsers(users.filter((x) => x._id !== u._id))
    } catch (error) {
      alert(errMsg(error))
    }
  }

  return (
    <>
      <h1>Users</h1>
      <table>
        <thead>
          <tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th><th></th></tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u._id}>
              <td>{u.name}</td>
              <td>{u.email}</td>
              <td>{u.role}</td>
              <td>{showDate(u.createdAt)}</td>
              <td>{u._id !== me._id && <button className="link red" onClick={() => handleDelete(u)}>Delete</button>}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  )
}

export default AdminUsers
