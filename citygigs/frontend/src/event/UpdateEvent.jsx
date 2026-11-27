import { useEffect, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { toast } from "react-toastify"
import api, { errMsg } from "../api"
import EventForm from "./EventForm"

const UpdateEvent = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [event, setEvent] = useState(null)

  useEffect(() => {
    api.get(`/event/${id}`)
      .then((res) => setEvent(res.data.result))
      .catch((error) => {
        toast.error(errMsg(error))
        navigate("/admin/events")
      })
  }, [id, navigate])

  const handleSave = async (data) => {
    try {
      await api.patch(`/event/${id}`, data)
      toast.success("Event updated")
      navigate("/admin/events")
    } catch (error) {
      toast.error(errMsg(error))
    }
  }

  if (!event) return <div className="container page muted">Loading...</div>

  return (
    <div className="container page narrow">
      <h1>Edit event</h1>
      <EventForm initial={event} onSave={handleSave} submitLabel="Save changes" />
    </div>
  )
}

export default UpdateEvent
