// small helpers used on many pages

export const SITE_NAME = "CityGigs"

export const money = (n) => (Number(n) > 0 ? "Rs. " + Number(n) : "Free")

export const showDate = (d) =>
  new Date(d).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })

export const STATUSES = ["pending", "confirmed", "attended", "cancelled"]
