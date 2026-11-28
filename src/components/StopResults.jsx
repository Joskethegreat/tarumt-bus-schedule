import { useState, useEffect } from "react";
import MapModal from "./MapModal";
import { useLanguage } from "../context/LanguageContext";
import { tripsAtStop, hasDayGroup } from "../utils/stopIndex";
import { findCurrentPeriod, todayDayGroup } from "../utils/today";

// Every bus that passes one stop, from all routes, earliest first, with the
// same Mon-Thu / Friday / Saturday tabs and "next bus" countdown as the route
// timetable. Tapping a trip opens the route map zoomed to this stop.

export default function StopResults({ periodId, stopMeta, direction, periodMeta }) {
  const { t } = useLanguage();
  // Open on today's tab when there's a timetable for it.
  const [dayGroup, setDayGroup] = useState(() => {
    const today = todayDayGroup();
    return today && hasDayGroup(periodId, direction, today) ? today : "monThu";
  });
  const [mapTrip, setMapTrip] = useState(null);
  const [mapOpen, setMapOpen] = useState(false);
  const [now, setNow] = useState(() => new Date());

  // Keep the "next bus" countdown current.
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(id);
  }, []);

  const trips = tripsAtStop({ periodId, direction, dayGroup, stopId: stopMeta.id });

  const availableDayGroups = ["monThu"];
  if (periodMeta?.hasFriday) availableDayGroups.push("friday");
  if (periodMeta?.hasSaturday) availableDayGroups.push("saturday");
  const dayGroupLabels = { monThu: t("monThu"), friday: t("friday"), saturday: t("saturday") };

  // Only mark departed / next buses when looking at today's timetable.
  const isLive =
    Boolean(periodMeta && findCurrentPeriod([periodMeta], now)) && dayGroup === todayDayGroup(now);
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const nextIndex = isLive ? trips.findIndex((trip) => trip.minutes !== null && trip.minutes >= nowMinutes) : -1;

  function countdown(mins) {
    const diff = mins - nowMinutes;
    if (diff <= 0) return t("countdownNow");
    if (diff < 60) return t("countdownMin").replace("{m}", diff);
    return t("countdownHour").replace("{h}", Math.floor(diff / 60)).replace("{m}", diff % 60);
  }

  function detail(trip) {
    if (trip.position === 1) return t("stopStartsHere");
    const start = t("stopLeavesFrom").replace("{start}", trip.startLabel);
    return `${start} · ${t("stopPosition").replace("{n}", trip.position)}`;
  }

  // The "times are for the first stop" reminder only matters when some bus
  // reaches this stop after starting somewhere else.
  // When every bus starts here, say so once instead of on every row.
  // Off campus, a From Campus time is always when the bus left campus.
  const allStartHere = trips.every((trip) => trip.position === 1);
  const hint = allStartHere
    ? t("stopHintStartsHere")
    : direction === "fromCampus" && !stopMeta.campus
      ? t("stopHintFrom")
      : t("stopHintTo");

  // When every bus here is on the same route(s), name them once under the
  // heading instead of on every row.
  const routeSets = new Set(trips.map((trip) => trip.routes.map((r) => r.id).join("+")));
  const sharedRoutes = routeSets.size === 1 ? trips[0].routes : null;

  // "Buses to campus from East Campus" reads oddly, so campus stops say
  // "To Campus buses at East Campus" instead.
  const heading = (
    stopMeta.campus
      ? t("stopHeadingCampus").replace("{type}", t(direction))
      : t(direction === "toCampus" ? "stopHeadingTo" : "stopHeadingFrom")
  ).replace("{stop}", stopMeta.label);

  return (
    <div className="results">
      {availableDayGroups.length > 1 && (
        <div className="tabs">
          {availableDayGroups.map((dg) => (
            <button
              key={dg}
              className={dg === dayGroup ? "tab active" : "tab"}
              onClick={() => setDayGroup(dg)}
              disabled={!hasDayGroup(periodId, direction, dg)}
            >
              {dayGroupLabels[dg]}
            </button>
          ))}
        </div>
      )}

      <h3 className="stop-heading">{heading}</h3>
      {sharedRoutes && <RouteChips routes={sharedRoutes} className="stop-shared-routes" />}
      {hint && trips.length > 0 && <p className="stop-hint">{hint}</p>}

      {trips.length === 0 ? (
        <p className="no-data">{t("stopNoTrips")}</p>
      ) : (
        <ul className="time-list stop-trips">
          {trips.map((trip, index) => {
            const departed = isLive && trip.minutes !== null && trip.minutes < nowMinutes;
            const isNext = index === nextIndex;
            const className = [departed && "departed", isNext && "next"].filter(Boolean).join(" ");

            return (
              <li key={trip.key} className={className || undefined} aria-current={isNext ? "time" : undefined}>
                <button type="button" className="stop-trip" title={t("showOnMap")} onClick={() => {
                    setMapTrip(trip);
                    setMapOpen(true);
                  }}>
                  <span className="stop-trip-top">
                    <span className="stop-trip-time">{trip.time}</span>
                    {trip.tag && <span className="note"> ({trip.tag})</span>}
                    {isNext && <span className="next-badge">{countdown(trip.minutes)}</span>}
                  </span>
                  {!sharedRoutes && <RouteChips routes={trip.routes} />}
                  {!allStartHere && <span className="stop-trip-detail">{detail(trip)}</span>}
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <MapModal
        isOpen={mapOpen}
        onClose={() => setMapOpen(false)}
        note={mapTrip?.note}
        focusStep={mapTrip?.focusStep ?? null}
        subtitle={[mapTrip?.routes.map((r) => r.label).join(" + "), t(direction)].filter(Boolean).join(" · ")}
      />
    </div>
  );
}

function RouteChips({ routes, className = "" }) {
  return (
    <span className={`stop-trip-routes ${className}`.trim()}>
      {routes.map((route) => (
        <span key={route.id} className="route-chip">
          {route.label}
        </span>
      ))}
    </span>
  );
}
