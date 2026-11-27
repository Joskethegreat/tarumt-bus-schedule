// One-off: ask OSRM for the road path between every pair of consecutive stops
// used in the schedules, and save it to src/data/routeShapes.json so the map
// can draw lines that follow the road (no routing calls from the website).
//
// Run again whenever stops or route notes change:
//   node scripts/build-route-shapes.mjs
//
// Legs already in the file are kept, so it only fetches what's new.
// Pass --all to refetch everything.

import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { schedules } from "../src/data/schedules.js";
import { locations } from "../src/data/locations.js";
import { legKey } from "../src/utils/routeLegs.js";

const OUT = new URL("../src/data/routeShapes.json", import.meta.url);
const OSRM = "https://router.project-osrm.org/route/v1/driving/";
const refetchAll = process.argv.includes("--all");

const round = (n) => Math.round(n * 1e5) / 1e5;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Every route note ("A > B > C") anywhere in the schedules.
function collectNotes(node, out) {
  if (Array.isArray(node)) {
    for (const entry of node) {
      if (!entry.time && entry.note?.includes(">")) out.add(entry.note);
    }
  } else if (node && typeof node === "object") {
    for (const value of Object.values(node)) collectNotes(value, out);
  }
  return out;
}

// Same parsing as MapModal: only stops with known coordinates are drawn.
function stopsOf(note) {
  return note
    .split(">")
    .map((s) => s.trim())
    .filter(Boolean)
    .map((name) => locations[name])
    .filter(Boolean);
}

const shapes = !refetchAll && existsSync(OUT) ? JSON.parse(readFileSync(OUT, "utf8")) : {};
const notes = [...collectNotes(schedules, new Set())];
const missingStops = new Set();
for (const note of notes) {
  for (const name of note.split(">").map((s) => s.trim()).filter(Boolean)) {
    if (!locations[name]) missingStops.add(name);
  }
}

let fetched = 0;
let failed = 0;
for (const note of notes) {
  const stops = stopsOf(note);
  const legs = [];
  for (let i = 0; i < stops.length - 1; i++) {
    const [a, b] = [stops[i], stops[i + 1]];
    if (a.lat === b.lat && a.lng === b.lng) continue;
    legs.push({ a, b, i, key: legKey(a, b) });
  }
  if (legs.every((leg) => shapes[leg.key])) continue;

  // One request for the whole route; each leg's path is its steps joined up.
  const coords = stops.map((s) => `${s.lng},${s.lat}`).join(";");
  const url = `${OSRM}${coords}?overview=false&steps=true&geometries=geojson&continue_straight=true`;
  try {
    const res = await fetch(url, { headers: { "User-Agent": "bus-schedule-route-shapes/1.0" } });
    const data = await res.json();
    if (data.code !== "Ok") throw new Error(data.message || data.code);
    for (const leg of legs) {
      const points = data.routes[0].legs[leg.i].steps.flatMap((step) =>
        step.geometry.coordinates.map(([lng, lat]) => [round(lat), round(lng)])
      );
      // Start and end exactly on the pins, drop consecutive duplicates.
      const path = [[round(leg.a.lat), round(leg.a.lng)], ...points, [round(leg.b.lat), round(leg.b.lng)]];
      shapes[leg.key] = path.filter((p, j) => j === 0 || p[0] !== path[j - 1][0] || p[1] !== path[j - 1][1]);
    }
    fetched++;
    console.log(`ok   ${note.slice(0, 70)}`);
  } catch (err) {
    failed++;
    console.warn(`FAIL ${note.slice(0, 70)}: ${err.message}`);
  }
  await sleep(1100); // be polite to the free demo server
}

const sorted = Object.fromEntries(Object.keys(shapes).sort().map((k) => [k, shapes[k]]));
writeFileSync(OUT, JSON.stringify(sorted) + "\n");
console.log(`\n${notes.length} routes, ${fetched} fetched, ${failed} failed, ${Object.keys(sorted).length} legs saved.`);
if (missingStops.size) {
  console.log(`Stops with no coordinates in locations.js (not drawn): ${[...missingStops].join(", ")}`);
}
