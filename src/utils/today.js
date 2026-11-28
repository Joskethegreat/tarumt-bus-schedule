// Date and time helpers for picking today's schedule and the next bus.
// Everything uses the phone's local clock.

// "YYYY-MM-DD" for today (local time, not UTC).
export function todayISO(now = new Date()) {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

// The period whose dates cover today, or undefined.
export function findCurrentPeriod(periods, now = new Date()) {
  const today = todayISO(now);
  return periods.find((p) =>
    p.type === "dates"
      ? p.validDates?.includes(today)
      : p.validFrom <= today && today <= p.validTo
  );
}

// The period to show: the one covering today; otherwise the next one to
// start; otherwise the one that ended most recently.
export function pickPeriod(periods, now = new Date()) {
  const current = findCurrentPeriod(periods, now);
  if (current) return current;
  const today = todayISO(now);
  const start = (p) => (p.type === "dates" ? [...p.validDates].sort()[0] : p.validFrom);
  const end = (p) => (p.type === "dates" ? [...p.validDates].sort().at(-1) : p.validTo);
  const upcoming = periods.filter((p) => start(p) > today).sort((a, b) => start(a).localeCompare(start(b)));
  if (upcoming.length) return upcoming[0];
  return [...periods].sort((a, b) => end(b).localeCompare(end(a)))[0];
}

// Which day tab today belongs to; null on Sunday (no service).
export function todayDayGroup(now = new Date()) {
  const day = now.getDay();
  if (day === 0) return null;
  if (day === 5) return "friday";
  if (day === 6) return "saturday";
  return "monThu";
}

// Minutes after midnight (455) -> "7:35 AM", the timetable's own format.
export function formatTime(minutes) {
  const h = Math.floor(minutes / 60) % 24;
  const m = String(minutes % 60).padStart(2, "0");
  return `${h % 12 || 12}:${m} ${h < 12 ? "AM" : "PM"}`;
}

// "7:35 AM" -> minutes after midnight (455); null if it can't be read.
export function parseTime(text) {
  const match = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(text?.trim() ?? "");
  if (!match) return null;
  let hours = Number(match[1]) % 12;
  if (match[3].toUpperCase() === "PM") hours += 12;
  return hours * 60 + Number(match[2]);
}
