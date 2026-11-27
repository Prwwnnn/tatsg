// change the site name here and it updates everywhere
export const SITE_NAME = "CityGigs"

export const STATUSES = ["pending", "confirmed", "attended", "cancelled"]

export const MAX_PER_EVENT = 10

export const money = (n) => (Number(n) > 0 ? `Rs. ${Number(n).toLocaleString("en-IN")}` : "Free")

export const formatDate = (d) =>
  new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })

export const formatDateTime = (d) =>
  new Date(d).toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })

// pieces for the date badge on event cards
export const dateBadge = (d) => {
  const date = new Date(d)
  return { day: date.getDate(), month: date.toLocaleDateString("en-GB", { month: "short" }) }
}
