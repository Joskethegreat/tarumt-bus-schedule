import { useState, useEffect } from "react";
import { schedules } from "../data/schedules";
import MapModal from "./MapModal";
import ScheduleCheck from "./ScheduleCheck";
import RouteTypeInfo from "./RouteTypeInfo";
import { useLanguage } from "../context/LanguageContext";
import { downloadSchedulePdf } from "../utils/schedulePdf";
import { findCurrentPeriod, todayDayGroup, parseTime } from "../utils/today";

// Shows a route's bus times for one day group (Mon-Thu / Friday / Saturday
// toggle), To Campus first and From Campus below it, so there is no
// direction to pick: the two only differ in their times and stop order.

const DIRECTIONS = ["toCampus", "fromCampus"];

// A route note ("A > B > C") rather than a time or a "Prayer break" row.
function isRouteNote(entry) {
  return !entry.time && entry.note && entry.note !== "Prayer break";
}

export default function ScheduleResults({ periodId, routeId, periodMeta, routeMeta }) {
  const { t } = useLanguage();
  const route = schedules?.[periodId]?.[routeId];
  const hasDay = (dg) => DIRECTIONS.some((d) => route?.[d]?.[dg]?.length);
  // Open on today's tab (Friday / Saturday) when this period has data for it.
  const [dayGroup, setDayGroup] = useState(() => {
    const today = todayDayGroup();
    return today && hasDay(today) ? today : "monThu";
  });
  const [map, setMap] = useState(null); // { note, direction, focusStep } while open
  const [saving, setSaving] = useState(false);
  const [now, setNow] = useState(() => new Date());

  // Keep the "next bus" countdown current.
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(id);
  }, []);

  async function savePdf() {
    setSaving(true);
    try {
      await downloadSchedulePdf({ periodMeta, routeMeta, periodId, routeId });
    } finally {
      setSaving(false);
    }
  }

  // Figure out which day-group tabs to show, based on period metadata.
  const availableDayGroups = ["monThu"];
  if (periodMeta?.hasFriday) availableDayGroups.push("friday");
  if (periodMeta?.hasSaturday) availableDayGroups.push("saturday");

  const dayGroupLabels = {
    monThu: t("monThu"),
    friday: t("friday"),
    saturday: t("saturday"),
  };

  // Only mark departed / next buses when looking at today's timetable.
  const isLive =
    Boolean(periodMeta && findCurrentPeriod([periodMeta], now)) &&
    dayGroup === todayDayGroup(now);
  const nowMinutes = now.getHours() * 60 + now.getMinutes();

  function countdown(mins) {
    const diff = mins - nowMinutes;
    if (diff <= 0) return t("countdownNow");
    if (diff < 60) return t("countdownMin").replace("{m}", diff);
    return t("countdownHour")
      .replace("{h}", Math.floor(diff / 60))
      .replace("{m}", diff % 60);
  }

  const blocks = DIRECTIONS.map((direction) => ({
    direction,
    times: route?.[direction]?.[dayGroup] || [],
  })).filter((b) => b.times.length > 0);

  return (
    <div className="results">
      {/* Only show day-group tabs if there's more than one option */}
      {availableDayGroups.length > 1 && (
        <div className="tabs">
          {availableDayGroups.map((dg) => (
            <button
              key={dg}
              className={dg === dayGroup ? "tab active" : "tab"}
              onClick={() => setDayGroup(dg)}
              disabled={!hasDay(dg)}
            >
              {dayGroupLabels[dg]}
            </button>
          ))}
        </div>
      )}

      {blocks.length === 0 && <p className="no-data">{t("noScheduleData")}</p>}

      {blocks.map(({ direction, times }, blockIndex) => {
        // Each direction has its own next bus.
        const nextIndex = isLive
          ? times.findIndex((entry) => {
              const mins = parseTime(entry.time);
              return mins !== null && mins >= nowMinutes;
            })
          : -1;

        return (
          <section key={direction} className="direction-block" aria-labelledby={`dir-${direction}`}>
            <div className="direction-head">
              <h3 id={`dir-${direction}`}>{t(direction)}</h3>
              {/* One "?" explains both directions, so only the first heading has it. */}
              {blockIndex === 0 && <RouteTypeInfo />}
            </div>
            <ul className="time-list">
              {times.map((entry, index) => {
                if (isRouteNote(entry)) {
                  const stops = entry.note.split(">").map((s) => s.trim()).filter(Boolean);
                  return (
                    <li key={index} className="route-row">
                      <ol className="route-stops">
                        {stops.map((stop, i) => (
                          <li key={i}>
                            <button
                              type="button"
                              className="route-stop-btn"
                              title={t("showOnMap")}
                              onClick={() => setMap({ note: entry.note, direction, focusStep: i + 1 })}
                            >
                              {stop}
                            </button>
                          </li>
                        ))}
                      </ol>
                      <div className="map-link-container">
                        <a
                          href="#"
                          className="map-link"
                          onClick={(e) => {
                            e.preventDefault();
                            setMap({ note: entry.note, direction, focusStep: null });
                          }}
                        >
                          {t("clickToViewRoute")}
                        </a>
                      </div>
                    </li>
                  );
                }

                const mins = isLive ? parseTime(entry.time) : null;
                const departed = mins !== null && mins < nowMinutes;
                const isNext = index === nextIndex;
                const className = [departed && "departed", isNext && "next"].filter(Boolean).join(" ");

                return (
                  <li key={index} className={className || undefined} aria-current={isNext ? "time" : undefined}>
                    {entry.time}
                    {entry.note ? <span className="note"> ({entry.note})</span> : null}
                    {isNext && <span className="next-badge">{countdown(mins)}</span>}
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}

      <button
        type="button"
        className="save-pdf"
        onClick={savePdf}
        disabled={saving}
        aria-label={t("savePdf")}
        title={t("savePdf")}
      >
        <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 3v12m0 0-4-4m4 4 4-4M5 21h14" />
        </svg>
      </button>

      {/* Fresh question for each timetable the student looks at */}
      <ScheduleCheck
        key={`${routeId}-${periodId}-${dayGroup}`}
        routeMeta={routeMeta}
        periodMeta={periodMeta}
        dayGroup={dayGroup}
      />

      <MapModal
        isOpen={Boolean(map)}
        onClose={() => setMap(null)}
        note={map?.note ?? null}
        focusStep={map?.focusStep ?? null}
        subtitle={[routeMeta?.label, map && t(map.direction)].filter(Boolean).join(" · ")}
      />
    </div>
  );
}
