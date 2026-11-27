// A "leg" is the road between two consecutive stops. Legs are keyed by their
// two coordinates, so the same stretch shared by several routes is stored
// once, and editing a stop's position simply falls back to a straight line
// until scripts/build-route-shapes.mjs is run again.

const fix = (n) => n.toFixed(6);

export function legKey(from, to) {
  return `${fix(from.lat)},${fix(from.lng)}|${fix(to.lat)},${fix(to.lng)}`;
}
