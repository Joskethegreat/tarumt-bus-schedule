// Turns the route-by-route timetables into "every bus that passes this stop",
// for the By stop view. Nothing here is stored separately: it is all worked
// out from schedules.js, so updating a timetable updates this view too.
//
// How the timetable lists are read:
// - A route note ("A > B > C") starts a section. The times under it follow
//   that stop order, until the next route note.
// - A time's own note that names a stop on the route ("PV18", "Teratai
//   Residency", "LRT") means that trip starts at that stop, so stops before it
//   aren't served. Any other note ("MU/PV10") is shown as a tag.
// - Times are when the trip leaves its first stop (see the FAQ). There are no
//   per-stop times in the data, so the view says which stop the time is for.

import { schedules } from "../data/schedules";
import { routes } from "../data/routes";
import { stops } from "../data/stops";
import { parseTime } from "./today";

const normalize = (name) => name.toLowerCase().replace(/\s+/g, " ").replace(/\s*\(\s*/g, "(").trim();

const byName = new Map();
for (const stop of stops) {
  for (const name of [stop.label, ...(stop.aliases ?? [])]) byName.set(normalize(name), stop);
}

const stopsById = new Map(stops.map((s) => [s.id, s]));
// Short names ("PV18 / Teratai") so a route fits beside To / From Campus on a row.
const routeLabel = new Map(routes.map((r) => [r.id, r.shortLabel ?? r.label]));

export function findStop(id) {
  return stopsById.get(id);
}

// A route note ("A > B > C") rather than a time or a "Prayer break" row.
export function isRouteNote(entry) {
  return !entry.time && entry.note && entry.note !== "Prayer break";
}

// "A > B > C" -> [{ name: "A", stop }, ...]; stop is null for an unknown name.
function parseNote(note) {
  return note
    .split(">")
    .map((s) => s.trim())
    .filter(Boolean)
    .map((name) => ({ name, stop: byName.get(normalize(name)) ?? null }));
}

// Every [routeId, direction, dayGroup, list] in a period.
function* lists(periodId) {
  for (const [routeId, directions] of Object.entries(schedules[periodId] ?? {})) {
    for (const [direction, dayGroups] of Object.entries(directions)) {
      for (const [dayGroup, list] of Object.entries(dayGroups)) yield [routeId, direction, dayGroup, list];
    }
  }
}

// Stops that appear anywhere in this period, in stops.js order,
// each with the (short) names of the routes that pass it: [{ ...stop, routes: ["Melati Utama", ...] }].
export function stopsInPeriod(periodId) {
  const routesByStop = new Map();
  for (const [routeId, , , list] of lists(periodId)) {
    for (const entry of list) {
      if (!isRouteNote(entry)) continue;
      for (const { stop } of parseNote(entry.note)) {
        if (!stop) continue;
        if (!routesByStop.has(stop.id)) routesByStop.set(stop.id, new Set());
        routesByStop.get(stop.id).add(routeId);
      }
    }
  }
  return stops
    .filter((stop) => routesByStop.has(stop.id))
    .map((stop) => ({
      ...stop,
      routes: routes.filter((r) => routesByStop.get(stop.id).has(r.id)).map((r) => r.shortLabel ?? r.label),
    }));
}

// Whether any route has a timetable for this day (in this direction, if given).
export function hasDayGroup(periodId, direction, dayGroup) {
  const dirs = direction ? [direction] : ["toCampus", "fromCampus"];
  return Object.values(schedules[periodId] ?? {}).some((r) => dirs.some((d) => r?.[d]?.[dayGroup]?.length));
}

// Every trip that passes `stopId`, earliest first, in both directions unless
// `direction` is given. The same bus listed under two routes (same time,
// same stops) comes back once with both routes.
export function tripsAtStop({ periodId, direction, dayGroup, stopId }) {
  const trips = new Map();

  for (const [routeId, dir, group, list] of lists(periodId)) {
    if ((direction && dir !== direction) || group !== dayGroup) continue;
    let sequence = null;
    let note = null;

    for (const entry of list) {
      if (isRouteNote(entry)) {
        sequence = parseNote(entry.note);
        note = entry.note;
        continue;
      }
      if (!entry.time || !sequence) continue;

      const marker = entry.note ? byName.get(normalize(entry.note)) : null;
      const markerIndex = marker ? sequence.findIndex((s) => s.stop === marker) : -1;
      const startIndex = Math.max(markerIndex, 0);
      const index = sequence.findIndex((s, i) => i >= startIndex && s.stop?.id === stopId);
      if (index === -1) continue;

      const tag = markerIndex === -1 ? entry.note || null : null;
      const key = `${dir}|${entry.time}|${note}|${startIndex}|${tag ?? ""}`;
      const existing = trips.get(key);
      if (existing) {
        if (!existing.routes.some((r) => r.id === routeId)) existing.routes.push({ id: routeId, label: routeLabel.get(routeId) ?? routeId });
        continue;
      }
      const start = sequence[startIndex];
      trips.set(key, {
        key,
        direction: dir,
        time: entry.time,
        minutes: parseTime(entry.time),
        routes: [{ id: routeId, label: routeLabel.get(routeId) ?? routeId }],
        note, // full stop order, for the map
        focusStep: index + 1, // this stop's position in `note`, for the map
        position: index - startIndex + 1, // 1 = the trip starts here
        startLabel: start.stop?.label ?? start.name,
        tag,
      });
    }
  }

  return [...trips.values()].sort((a, b) => (a.minutes ?? Infinity) - (b.minutes ?? Infinity));
}

// While developing, flag stop names in the timetables that stops.js doesn't know.
if (import.meta.env?.DEV) {
  const unknown = new Set();
  for (const periodId of Object.keys(schedules)) {
    for (const [, , , list] of lists(periodId)) {
      for (const entry of list) {
        if (isRouteNote(entry)) for (const { name, stop } of parseNote(entry.note)) if (!stop) unknown.add(name);
      }
    }
  }
  if (unknown.size) console.warn("[stops] Add these names to src/data/stops.js:", [...unknown]);
}
