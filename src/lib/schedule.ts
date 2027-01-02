export type WeekdayKey = "sun" | "mon" | "tue" | "wed" | "thu" | "fri" | "sat";

export const WEEKDAYS: Array<{ key: WeekdayKey; short: string; full: string }> = [
  { key: "sun", short: "Sun", full: "Sunday" },
  { key: "mon", short: "Mon", full: "Monday" },
  { key: "tue", short: "Tue", full: "Tuesday" },
  { key: "wed", short: "Wed", full: "Wednesday" },
  { key: "thu", short: "Thu", full: "Thursday" },
  { key: "fri", short: "Fri", full: "Friday" },
  { key: "sat", short: "Sat", full: "Saturday" },
];

export function getIstWeekdayKey(): WeekdayKey {
  const short = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Kolkata",
    weekday: "short",
  })
    .format(new Date())
    .toLowerCase()
    .slice(0, 3);

  const valid = WEEKDAYS.find((d) => d.key === short);
  return valid ? valid.key : "sun";
}

export function formatOpenDaysLabel(openDays: WeekdayKey[]): string {
  const normalized = WEEKDAYS.filter((d) => openDays.includes(d.key));
  if (normalized.length === 0) return "By Appointment";
  if (normalized.length === 7) return "Open Daily";
  if (normalized.length === 1) return `${normalized[0].full}s Only`;
  if (
    normalized.length === 6 &&
    !openDays.includes("sun")
  ) {
    return "Mon – Sat";
  }
  return normalized.map((d) => d.short).join(", ");
}
