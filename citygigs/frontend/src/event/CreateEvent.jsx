import { useNavigate } from "react-router-dom"
import { toast } from "react-toastify"
import api, { errMsg } from "../api"
import EventForm from "./EventForm"

const CreateEvent = () => {
  const navigate = useNavigate()

  const handleSave = async (data) => {
    try {
      await api.post("/event", data)
      toast.success("Event created")
      navigate("/admin/events")
    } catch (error) {
      toast.error(errMsg(error))
    }
  }

  return (
    <div className="container page narrow">
      <h1>New event</h1>
      <EventForm onSave={handleSave} submitLabel="Publish event" />
    </div>
  )
}

export default CreateEvent
