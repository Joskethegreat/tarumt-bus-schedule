// Sending feedback. Reports go to your inbox through Web3Forms (free key,
// public by design). Quick "schedule was correct" taps only bump an anonymous
// counter, so they don't use up the monthly email allowance.

const ACCESS_KEY = import.meta.env.VITE_WEB3FORMS_KEY;
const COUNTER = "https://abacus.jasoncameron.dev/hit/joskethegreat-tarumt-bus-schedule/schedule-correct";

export async function sendFeedback(subject, fields) {
  const res = await fetch("https://api.web3forms.com/submit", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ access_key: ACCESS_KEY, subject, ...fields }),
  });
  const data = await res.json();
  if (!data.success) throw new Error(data.message);
}

export function countScheduleConfirmed() {
  fetch(COUNTER).catch(() => {
    // counter unreachable: nothing to do
  });
}

// What the student was looking at, in English for the email.
export function describeView({ routeMeta, stopMeta, toStopMeta, direction, periodMeta, dayGroup }) {
  const days = { monThu: "Mon–Thu", friday: "Friday", saturday: "Saturday" };
  const fields = {};
  if (routeMeta) fields.route = routeMeta.label;
  if (stopMeta) fields.stop = stopMeta.label;
  if (toStopMeta) fields.to = toStopMeta.label;
  if (direction) fields.direction = direction === "toCampus" ? "To Campus" : "From Campus";
  if (periodMeta) fields.period = periodMeta.label;
  if (dayGroup) fields.day = days[dayGroup];
  return fields;
}
