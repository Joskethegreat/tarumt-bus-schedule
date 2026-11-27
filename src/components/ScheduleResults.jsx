import { useState, useEffect } from "react";
import { schedules } from "../data/schedules";
import MapModal from "./MapModal";
import ScheduleCheck from "./ScheduleCheck";
import { useLanguage } from "../context/LanguageContext";
import { downloadSchedulePdf } from "../utils/schedulePdf";
import { findCurrentPeriod, todayDayGroup, parseTime } from "../utils/today";

// Shows the filtered bus times, with a Mon-Thu / Friday / Saturday toggle
// if the selected period has more than one day-group available.

// A route note ("A > B > C") rather than a time or a "Prayer break" row.
function isRouteNote(entry) {
  return !entry.time && entry.note && entry.note !== "Prayer break";
}

export default function ScheduleResults({ periodId, routeId, direction, periodMeta, routeMeta }) {
  const { t } = useLanguage();
  // Open on today's tab (Friday / Saturday) when this period has data for it.
  const [dayGroup, setDayGroup] = useState(() => {
    const today = todayDayGroup();
    return today && schedules?.[periodId]?.[routeId]?.[direction]?.[today] ? today : "monThu";
  });
  const [mapOpen, setMapOpen] = useState(false);
  const [selectedNote, setSelectedNote] = useState(null);
  const [focusStep, setFocusStep] = useState(null);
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
      await downloadSchedulePdf({ periodMeta, routeMeta, direction, periodId, routeId });
    } finally {
      setSaving(false);
    }
  }

  // Look up the actual times from the nested schedules object.
  // Optional chaining (?.) prevents errors if data hasn't been filled in yet.
  const times = schedules?.[periodId]?.[routeId]?.[direction]?.[dayGroup] || [];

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
  const nextIndex = isLive
    ? times.findIndex((entry) => {
        const mins = parseTime(entry.time);
        return mins !== null && mins >= nowMinutes;
      })
    : -1;

  function countdown(mins) {
    const diff = mins - nowMinutes;
    if (diff <= 0) return t("countdownNow");
    if (diff < 60) return t("countdownMin").replace("{m}", diff);
    return t("countdownHour")
      .replace("{h}", Math.floor(diff / 60))
      .replace("{m}", diff % 60);
  }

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
              disabled={!schedules?.[periodId]?.[routeId]?.[direction]?.[dg]}
            >
              {dayGroupLabels[dg]}
            </button>
          ))}
        </div>
      )}

      <h3>{t("timeHeading")}</h3>
      {times.length === 0 ? (
        <p className="no-data">
          {t("noScheduleData")}
        </p>
      ) : (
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
                          onClick={() => {
                            setSelectedNote(entry.note);
                            setFocusStep(i + 1);
                            setMapOpen(true);
                          }}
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
                        setSelectedNote(entry.note);
                        setFocusStep(null);
                        setMapOpen(true);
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
      )}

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
        key={`${routeId}-${direction}-${periodId}-${dayGroup}`}
        routeMeta={routeMeta}
        direction={direction}
        periodMeta={periodMeta}
        dayGroup={dayGroup}
      />

      <MapModal
        isOpen={mapOpen}
        onClose={() => setMapOpen(false)}
        note={selectedNote}
        focusStep={focusStep}
        subtitle={[routeMeta?.label, t(direction)].filter(Boolean).join(" · ")}
      />
    </div>
  );
}