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
//   per-stop times in the data, so the time at later stops is an estimate
//   built from typical Google Maps driving times (data/legTimes.js).

import { schedules } from "../data/schedules";
import { routes } from "../data/routes";
import { stops } from "../data/stops";
import { locations } from "../data/locations";
import { legTimes } from "../data/legTimes";
import { legKey } from "./routeLegs";
import { parseTime, formatTime } from "./today";

// Estimating when a bus reaches a stop: Google's typical driving time for
// each leg, made a bit slower for a bus, plus a short stop at each stop on the
// way. Both numbers are guesses; adjust them if real buses run consistently
// earlier or later than the estimates.
const BUS_FACTOR = 1.2; // buses take ~20% longer than the cars Google times
const STOP_SECONDS = 30; // time spent at each stop the bus passes on the way

// Which legTimes column to use for a leg starting at this time of day
// (minutes after midnight): 07:45, 12:30, 17:30 or 20:30 traffic.
function trafficSlot(minutes) {
  if (minutes < 10 * 60) return 0;
  if (minutes < 15 * 60 + 30) return 1;
  if (minutes < 19 * 60 + 15) return 2;
  return 3;
}

// Estimated minutes after midnight when a trip leaving sequence[from] at
// `departure` reaches sequence[to]; null if a leg has no travel time yet.
function estimateArrival(sequence, from, to, departure) {
  const points = sequence
    .slice(from, to + 1)
    .map((s) => locations[s.name])
    .filter(Boolean);
  let seconds = departure * 60;
  for (let i = 1; i < points.length; i++) {
    const [a, b] = [points[i - 1], points[i]];
    if (a.lat === b.lat && a.lng === b.lng) continue;
    const times = legTimes[legKey(a, b)];
    if (!times) return null;
    seconds += times[trafficSlot(seconds / 60)] * BUS_FACTOR;
  }
  seconds += Math.max(to - from - 1, 0) * STOP_SECONDS;
  return Math.round(seconds / 60);
}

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

// The stop a timetable name ("Bus Stop 1(CITC)", "LRT") belongs to, if any.
export function findStopByName(name) {
  return byName.get(normalize(name));
}

// "Bus Stop 4(CITC)" -> "Bus Stop 4 (CITC)" (timetable names, tidied for display).
function prettyName(name) {
  return name.replace(/\s*\(/, " (");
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

// Every timed trip in a period, as { routeId, direction, dayGroup, entry,
// note, sequence, startIndex, tag }. A trip follows the route note above it;
// a time note naming a stop on the route means it starts at that stop.
function* timedTrips(periodId) {
  for (const [routeId, direction, dayGroup, list] of lists(periodId)) {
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
      yield {
        routeId,
        direction,
        dayGroup,
        entry,
        note,
        sequence,
        startIndex: Math.max(markerIndex, 0),
        tag: markerIndex === -1 ? entry.note || null : null,
      };
    }
  }
}

// Stops a direct bus links to `stopId` in this period (any day, either
// direction): with role "to", stops you can ride to from it; with role
// "from", stops you can ride from to reach it.
const linkCache = new Map();
export function connectedStops(periodId, stopId, role) {
  if (!linkCache.has(periodId)) {
    const after = new Map();
    const before = new Map();
    const add = (map, a, b) => {
      if (!map.has(a)) map.set(a, new Set());
      map.get(a).add(b);
    };
    const seen = new Set();
    for (const { note, sequence, startIndex } of timedTrips(periodId)) {
      if (seen.has(`${note}|${startIndex}`)) continue;
      seen.add(`${note}|${startIndex}`);
      const ids = sequence.slice(startIndex).map((s) => s.stop?.id);
      ids.forEach((a, i) => {
        if (!a) return;
        for (const b of ids.slice(i + 1)) {
          if (!b || b === a) continue;
          add(after, a, b);
          add(before, b, a);
        }
      });
    }
    linkCache.set(periodId, { after, before });
  }
  const { after, before } = linkCache.get(periodId);
  return (role === "to" ? after : before).get(stopId) ?? new Set();
}

// The buses for a pick-up stop (`fromId`), a drop-off stop (`toId`), or a
// pair, on one day, earliest first. With only one stop, every bus at that
// stop; with both, only buses that reach `toId` after `fromId`. The same bus
// listed under two routes (same time, same stops) comes back once with both.
export function tripsBetween({ periodId, dayGroup, fromId, toId }) {
  const trips = new Map();

  for (const trip of timedTrips(periodId)) {
    const { routeId, direction, entry, note, sequence, startIndex, tag } = trip;
    if (trip.dayGroup !== dayGroup) continue;

    // Where you get on (or, with only a drop-off stop, where you get off).
    const boardIndex = fromId ? sequence.findIndex((s, i) => i >= startIndex && s.stop?.id === fromId) : -1;
    if (fromId && boardIndex === -1) continue;
    // The drop-off must come after the pick-up (or the first stop), past any
    // run of the same stop: "Bus Stop 4 > Bus Stop 3 > Bus Stop 1" is all
    // Main Campus, so a bus leaving it only "reaches" it at the end of its loop.
    let after = fromId ? boardIndex : startIndex;
    while (sequence[after + 1]?.stop && sequence[after + 1].stop === sequence[after].stop) after++;
    const alightIndex = toId ? sequence.findIndex((s, i) => i > after && s.stop?.id === toId) : -1;
    if (toId && alightIndex === -1) continue;
    const index = fromId ? boardIndex : alightIndex; // "this stop" for a single-stop view

    const key = `${direction}|${entry.time}|${note}|${startIndex}|${tag ?? ""}`;
    const existing = trips.get(key);
    if (existing) {
      if (!existing.routes.some((r) => r.id === routeId)) existing.routes.push({ id: routeId, label: routeLabel.get(routeId) ?? routeId });
      continue;
    }

    const start = sequence[startIndex];
    const departure = parseTime(entry.time);
    // Later stops get an estimated time; the first stop's time is the timetable's.
    const at = (i) => (i > startIndex && departure !== null ? estimateArrival(sequence, startIndex, i, departure) : null);
    const arrival = at(index);
    const dropOff = fromId && toId ? at(alightIndex) : null;
    const minutes = arrival ?? departure;

    trips.set(key, {
      key,
      direction,
      departTime: entry.time, // when the bus leaves its first stop (timetable)
      time: arrival !== null ? formatTime(arrival) : entry.time, // at this stop (pick-up, if given)
      minutes, // at this stop, for sorting and "next bus"
      estimated: arrival !== null,
      // With a pick-up and drop-off: estimated time at the drop-off and ride length.
      dropOffTime: dropOff !== null ? formatTime(dropOff) : null,
      // For a stop that groups several bus stops: which one this bus uses here.
      boardAt: sequence[index].stop?.group ? prettyName(sequence[index].name) : null,
      rideMinutes: dropOff !== null && minutes !== null ? dropOff - minutes : null,
      routes: [{ id: routeId, label: routeLabel.get(routeId) ?? routeId }],
      note, // full stop order, for the map
      focusStep: index + 1, // this stop's position in `note`, for the map
      position: index - startIndex + 1, // 1 = the trip starts here
      startLabel: start.stop?.label ?? start.name,
      tag,
    });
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
