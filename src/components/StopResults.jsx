import { useState, useEffect } from "react";
import MapModal from "./MapModal";
import EtaInfo from "./EtaInfo";
import { useLanguage } from "../context/LanguageContext";
import { tripsBetween, hasDayGroup } from "../utils/stopIndex";
import { findCurrentPeriod, todayDayGroup } from "../utils/today";

// The buses for a pick-up stop, a drop-off stop, or both, earliest first,
// with the same Mon-Thu / Friday / Saturday tabs and "next bus" countdown as
// the route timetable. With only one stop: every bus there, from all routes
// and both directions. With both: only buses that go from one to the other,
// with pick-up and drop-off times. Tapping a trip opens the route map.

export default function StopResults({ periodId, fromMeta, toMeta, periodMeta }) {
  const { t } = useLanguage();
  // Open on today's tab when there's a timetable for it.
  const [dayGroup, setDayGroup] = useState(() => {
    const today = todayDayGroup();
    return today && hasDayGroup(periodId, null, today) ? today : "monThu";
  });
  const [mapTrip, setMapTrip] = useState(null);
  const [mapOpen, setMapOpen] = useState(false);
  const [showEarlier, setShowEarlier] = useState(false);
  const [now, setNow] = useState(() => new Date());

  // Keep the "next bus" countdown current.
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(id);
  }, []);

  const trips = tripsBetween({ periodId, dayGroup, fromId: fromMeta?.id, toId: toMeta?.id });
  const isPair = Boolean(fromMeta && toMeta);

  const availableDayGroups = ["monThu"];
  if (periodMeta?.hasFriday) availableDayGroups.push("friday");
  if (periodMeta?.hasSaturday) availableDayGroups.push("saturday");
  const dayGroupLabels = { monThu: t("monThu"), friday: t("friday"), saturday: t("saturday") };

  // Only mark departed / next buses when looking at today's timetable.
  const isLive =
    Boolean(periodMeta && findCurrentPeriod([periodMeta], now)) && dayGroup === todayDayGroup(now);
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const nextIndex = isLive ? trips.findIndex((trip) => trip.minutes !== null && trip.minutes >= nowMinutes) : -1;
  // On today's tab the list starts at the next bus; the ones that already
  // left fold into a "Show earlier buses" toggle so there's nothing to
  // scroll past. When every bus has left, they all fold away.
  const allDeparted = isLive && trips.length > 0 && nextIndex === -1;
  const earlierCount = !isLive ? 0 : allDeparted ? trips.length : nextIndex;
  const hiddenCount = showEarlier ? 0 : earlierCount;

  function countdown(mins) {
    const diff = mins - nowMinutes;
    if (diff <= 0) return t("countdownNow");
    if (diff < 60) return t("countdownMin").replace("{m}", diff);
    return t("countdownHour").replace("{h}", Math.floor(diff / 60)).replace("{m}", diff % 60);
  }

  function detail(trip) {
    if (trip.position > 1) {
      return t("stopLeavesAt").replace("{start}", trip.startLabel).replace("{time}", trip.departTime);
    }
    // Starts here: for a grouped stop (Main Campus), say which bus stop.
    return trip.boardAt ? t("stopBoardAt").replace("{stop}", trip.boardAt) : t("stopStartsHere");
  }

  // Explain what the times mean. When every bus starts here, say so once
  // instead of "Starts here" on every row; otherwise warn that the times at
  // this stop are estimates.
  // A drop-off time is always an estimate.
  const allStartHere = !toMeta && trips.every((trip) => trip.position === 1);
  const hint = allStartHere ? <p className="stop-hint">{t("stopHintStartsHere")}</p> : <EtaInfo />;

  // When every bus here goes the same way, or is on the same route(s), leave
  // that off the rows instead of repeating it on every one.
  const directions = new Set(trips.map((trip) => trip.direction));
  const sharedDirection = directions.size === 1 ? trips[0].direction : null;
  // With both stops picked the heading already says which way (A → B), and the
  // bus's own To / From Campus label can contradict it, so it's left off.
  const showDirection = !isPair;
  const routeSets = new Set(trips.map((trip) => trip.routes.map((r) => r.id).join("+")));
  const sharedRoutes = routeSets.size === 1 ? trips[0].routes : null;

  const heading = isPair
    ? t("stopHeadingPair").replace("{from}", fromMeta.label).replace("{to}", toMeta.label)
    : fromMeta
      ? t("stopHeading").replace("{stop}", fromMeta.label)
      : t("stopHeadingTo").replace("{stop}", toMeta.label);

  return (
    <div className="results">
      {availableDayGroups.length > 1 && (
        <div className="tabs">
          {availableDayGroups.map((dg) => (
            <button
              key={dg}
              className={dg === dayGroup ? "tab active" : "tab"}
              onClick={() => setDayGroup(dg)}
              disabled={!hasDayGroup(periodId, null, dg)}
            >
              {dayGroupLabels[dg]}
            </button>
          ))}
        </div>
      )}

      <h3 className="stop-heading">{heading}</h3>
      {/* Only the shared direction is repeated up here; a shared route is
          left off (it's in the map title when a trip is opened). */}
      {trips.length > 0 && showDirection && sharedDirection && <Chips direction={sharedDirection} className="stop-shared-routes" />}
      {trips.length > 0 && hint}

      {trips.length === 0 ? (
        <p className="no-data">{t(isPair ? "noDirectBus" : "stopNoTrips")}</p>
      ) : (
        <>
        {earlierCount > 0 && (
          <button
            type="button"
            className="earlier-toggle"
            aria-expanded={showEarlier}
            onClick={() => setShowEarlier((v) => !v)}
          >
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d={showEarlier ? "m6 15 6-6 6 6" : "m6 9 6 6 6-6"} />
            </svg>
            {showEarlier ? t("hideEarlierBuses") : t("showEarlierBuses").replace("{n}", earlierCount)}
          </button>
        )}
        {allDeparted && !showEarlier && <p className="no-data">{t("noMoreBusesToday")}</p>}
        <ul className="time-list stop-trips">
          {trips.slice(hiddenCount).map((trip, i) => {
            const index = i + hiddenCount;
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
                    {trip.estimated && <span className="eta-tag">{t("estShort")}</span>}
                    {trip.tag && <span className="note"> ({trip.tag})</span>}
                    {isNext && <span className="next-badge">{countdown(trip.minutes)}</span>}
                  </span>
                  {!((sharedDirection || !showDirection) && sharedRoutes) && (
                    <Chips
                      direction={showDirection && !sharedDirection ? trip.direction : null}
                      routes={sharedRoutes ? null : trip.routes}
                    />
                  )}
                  {trip.dropOffTime && (
                    <span className="stop-trip-arrive">
                      {t("arrivesAt").replace("{time}", trip.dropOffTime).replace("{m}", trip.rideMinutes)}
                    </span>
                  )}
                  {(!allStartHere || trip.boardAt) && <span className="stop-trip-detail">{detail(trip)}</span>}
                </button>
              </li>
            );
          })}
        </ul>
        </>
      )}

      <MapModal
        isOpen={mapOpen}
        onClose={() => setMapOpen(false)}
        note={mapTrip?.note}
        focusStep={mapTrip?.focusStep ?? null}
        subtitle={[mapTrip?.routes.map((r) => r.label).join(" + "), showDirection && mapTrip && t(mapTrip.direction)].filter(Boolean).join(" · ")}
      />
    </div>
  );
}

// Which way the bus goes (To / From Campus) and which route(s) it is.
function Chips({ direction, routes, className = "" }) {
  const { t } = useLanguage();
  return (
    <span className={`stop-trip-routes ${className}`.trim()}>
      {direction && <span className={`dir-chip ${direction}`}>{t(direction)}</span>}
      {routes?.map((route) => (
        <span key={route.id} className="route-chip">
          {route.label}
        </span>
      ))}
    </span>
  );
}
