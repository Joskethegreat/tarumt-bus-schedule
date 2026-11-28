import { useState, useEffect } from "react";
import { periods } from "./data/periods";
import { routes } from "./data/routes";
import RouteSelect from "./components/RouteSelect";
import PeriodSelect from "./components/PeriodSelect";
import ScheduleResults from "./components/ScheduleResults";
import ModeToggle from "./components/ModeToggle";
import StopPicker from "./components/StopPicker";
import StopResults from "./components/StopResults";
import { stopsInPeriod, findStop, connectedStops } from "./utils/stopIndex";
import ShareButtons from "./components/ShareButtons";
import LanguageToggle from "./components/LanguageToggle";
import FeedbackButton from "./components/FeedbackButton";
import HelpButton from "./components/HelpButton";
import CoffeeButton from "./components/CoffeeButton";
import ThemeToggle from "./components/ThemeToggle";
import Disclaimer from "./components/Disclaimer";
import { getVisitCount } from "./utils/visitCount";
import { pickPeriod } from "./utils/today";
import { describeView } from "./utils/feedback";
import { useLanguage } from "./context/LanguageContext";
import "./App.css";
import brandMark from "./assets/bus-wheel.png";
import heroArt from "./assets/hero-students.webp";

const ROUTE_KEY = "tarumt-bus-last-route";
// Saved by older versions, when To / From Campus had to be picked; now removed.
const OLD_DIRECTION_KEY = "tarumt-bus-last-direction";
// Saved by older versions, when Schedule was the default; dropped so everyone
// starts on Stations once, then their own choice is remembered.
const OLD_MODE_KEY = "tarumt-bus-mode";
const MODE_KEY = "tarumt-bus-mode-v2";
const STOP_KEY = "tarumt-bus-last-stop";
const TO_KEY = "tarumt-bus-last-to";

// Stop links: #stop=pv12 (pick-up), #to=arena (drop-off), or both:
// #stop=pv12&to=east-campus.
function stopsFromHash() {
  const params = new URLSearchParams(window.location.hash.slice(1));
  return { from: params.get("stop") ?? "", to: params.get("to") ?? "" };
}

// Whether a direct bus goes from `from` to `to` (true if either is empty).
function pairOk(periodId, from, to) {
  return !from || !to || connectedStops(periodId, from, "to").has(to);
}

// Last route / stop the student picked, if it's still a valid choice.
function readSaved(key, validValues) {
  try {
    const saved = localStorage.getItem(key);
    return validValues.includes(saved) ? saved : "";
  } catch {
    return "";
  }
}

function App() {
  const { t } = useLanguage();

  // These hold the student's current selections. The route comes back from
  // the last visit; the period is picked from today's date.
  const [routeId, setRouteId] = useState(() => readSaved(ROUTE_KEY, routes.map((r) => r.id)));
  // The period is chosen from today's date; there is no picker.
  const [periodId] = useState(() => pickPeriod(periods)?.id ?? "");
  // Stops served in this period, for the By stop picker.
  const [stopOptions] = useState(() => stopsInPeriod(periodId));
  // A stop link opens By stop on those stops; otherwise they come back from the last visit.
  const [linked] = useState(() => {
    const ids = stopOptions.map((s) => s.id);
    const { from, to } = stopsFromHash();
    return { from: ids.includes(from) ? from : "", to: ids.includes(to) ? to : "" };
  });
  const hasLink = Boolean(linked.from || linked.to);
  // Pick-up (From) and drop-off (To) stops for By stop; either may be empty.
  const [stopId, setStopId] = useState(() =>
    hasLink ? linked.from : readSaved(STOP_KEY, stopOptions.map((s) => s.id))
  );
  const [toStopId, setToStopId] = useState(() => {
    const to = hasLink ? linked.to : readSaved(TO_KEY, stopOptions.map((s) => s.id));
    return pairOk(periodId, stopId, to) ? to : "";
  });
  const [mode, setMode] = useState(() => (hasLink ? "stop" : readSaved(MODE_KEY, ["route", "stop"]) || "stop"));
  const [visits, setVisits] = useState(null);

  useEffect(() => {
    getVisitCount().then(setVisits);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(ROUTE_KEY, routeId);
      localStorage.removeItem(OLD_DIRECTION_KEY);
      localStorage.removeItem(OLD_MODE_KEY);
      localStorage.setItem(MODE_KEY, mode);
      localStorage.setItem(STOP_KEY, stopId);
      localStorage.setItem(TO_KEY, toStopId);
    } catch {
      // storage unavailable: choices just aren't remembered
    }
  }, [routeId, mode, stopId, toStopId]);

  // Keep the address bar on the stops being viewed, so it can be bookmarked.
  useEffect(() => {
    const params = new URLSearchParams();
    if (mode === "stop" && stopId) params.set("stop", stopId);
    if (mode === "stop" && toStopId) params.set("to", toStopId);
    const hash = params.size ? `#${params}` : "";
    const current = window.location.hash;
    if (hash === current || (!hash && !/^#(stop|to)=/.test(current))) return;
    window.history.replaceState(null, "", window.location.pathname + window.location.search + hash);
  }, [mode, stopId, toStopId]);

  // A stop link opened in a tab that already has the site open.
  useEffect(() => {
    const onHashChange = () => {
      const ids = stopOptions.map((s) => s.id);
      const { from, to } = stopsFromHash();
      const fromId = ids.includes(from) ? from : "";
      const toId = ids.includes(to) ? to : "";
      if (!fromId && !toId) return;
      setStopId(fromId);
      setToStopId(pairOk(periodId, fromId, toId) ? toId : "");
      setMode("stop");
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, [stopOptions, periodId]);

  // Picking one end keeps the other only if a direct bus still links them.
  function pickFrom(id) {
    setStopId(id);
    if (!pairOk(periodId, id, toStopId)) setToStopId("");
  }
  function pickTo(id) {
    setToStopId(id);
    if (!pairOk(periodId, stopId, id)) setStopId("");
  }
  // Like a ride-hailing app: swap the two ends (the new drop-off is cleared
  // if no direct bus runs that way).
  function swapStops() {
    const [from, to] = [toStopId, stopId];
    setStopId(from);
    setToStopId(pairOk(periodId, from, to) ? to : "");
  }

  // Each picker only offers stops a direct bus links to the other end.
  const fromOptions = toStopId
    ? stopOptions.filter((s) => connectedStops(periodId, toStopId, "from").has(s.id))
    : stopOptions;
  const toOptions = stopId
    ? stopOptions.filter((s) => connectedStops(periodId, stopId, "to").has(s.id))
    : stopOptions;

  // Look up the full objects for whichever ids are selected,
  // so ScheduleResults can display labels without re-searching.
  const routeMeta = routes.find((r) => r.id === routeId);
  const periodMeta = periods.find((p) => p.id === periodId);
  const fromMeta = findStop(stopId);
  const toMeta = findStop(toStopId);

  // Only show results once the choices are made. Both views show To Campus
  // and From Campus together, so a route or a stop is all they need.
  const showRouteResults = mode === "route" && routeId && periodId;
  const showStopResults = mode === "stop" && (fromMeta || toMeta) && periodId;
  const showResults = showRouteResults || showStopResults;

  // Heading with "Bus Schedule" underlined; where it sits differs by language.
  const [titleBefore, titleAfter = ""] = t("heroTitle").split("{em}");

  return (
    <>
      <header className="top-bar">
        <div className="header-bar glass">
          <a className="brand" href={import.meta.env.BASE_URL}>
            <img className="brand-mark" src={brandMark} alt="" width="28" height="28" />
            <span className="brand-text">
              <span className="brand-name">TARUMT Bus</span>
              <span className="brand-tag">{t("unofficial")}</span>
            </span>
          </a>
          <div className="toolbar" role="toolbar" aria-label={t("settingsLabel")}>
            <HelpButton />
            <span className="toolbar-sep" aria-hidden="true" />
            <LanguageToggle />
            <span className="toolbar-sep" aria-hidden="true" />
            <ThemeToggle />
          </div>
        </div>
      </header>
      <div className="app">
      <div className="page-intro">
        <img className="hero-art" src={heroArt} alt="" width="960" height="317" />
        <h1 className="page-title">
          {titleBefore}
          <span className="title-em">{t("heroTitleEm")}</span>
          {titleAfter}
          <Disclaimer />
        </h1>
      </div>

      <ModeToggle value={mode} onChange={setMode} />
      {mode === "route" ? (
        <RouteSelect routes={routes} value={routeId} onChange={setRouteId} />
      ) : (
        <div className="trip-picker">
          <div className="trip-card">
            <StopPicker
              id="from-stop"
              marker="from"
              label={t("fromLabel")}
              placeholder={t("selectFrom")}
              title={t("chooseFrom")}
              note={toMeta ? t("sheetOnlyFrom").replace("{stop}", toMeta.label) : null}
              stops={fromOptions}
              allStops={stopOptions}
              value={stopId}
              onChange={pickFrom}
              onClear={() => setStopId("")}
            />
            <StopPicker
              id="to-stop"
              marker="to"
              label={t("toLabel")}
              placeholder={t("selectTo")}
              title={t("chooseTo")}
              note={fromMeta ? t("sheetOnlyTo").replace("{stop}", fromMeta.label) : null}
              stops={toOptions}
              allStops={stopOptions}
              value={toStopId}
              onChange={pickTo}
              onClear={() => setToStopId("")}
            />
          </div>
          <button
            type="button"
            className="swap-btn"
            onClick={swapStops}
            disabled={!stopId && !toStopId}
            aria-label={t("swapStops")}
            title={t("swapStops")}
          >
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M8 4v15M4 8l4-4 4 4M16 20V5M20 16l-4 4-4-4" />
            </svg>
          </button>
        </div>
      )}
      <PeriodSelect period={periodMeta} />

      {showRouteResults && (
        <ScheduleResults
          periodId={periodId}
          routeId={routeId}
          periodMeta={periodMeta}
          routeMeta={routeMeta}
        />
      )}

      {showStopResults && (
        <StopResults
          key={`${stopId}>${toStopId}`}
          periodId={periodId}
          fromMeta={fromMeta}
          toMeta={toMeta}
          periodMeta={periodMeta}
        />
      )}

      {showResults && <ShareButtons visits={visits} />}

      <footer className="app-footer">
        <p className="footer-text">
          {t("footerDesigned")}
        </p>

        <p className="footer-text"><i>{t("footerLastUpdated")} 28 Nov 2026</i></p>

        <nav className="footer-links" aria-label={t("footerInfo")}>
          <FeedbackButton
            context={describeView(
              mode === "stop"
                ? { stopMeta: fromMeta, toStopMeta: toMeta, periodMeta }
                : { routeMeta, periodMeta }
            )}
          />
          <CoffeeButton />
          <a href={`${import.meta.env.BASE_URL}terms.html`}>{t("footerTerms")}</a>
          <a href={`${import.meta.env.BASE_URL}privacy.html`}>{t("footerPrivacy")}</a>
          <a href={`${import.meta.env.BASE_URL}credits.html`}>{t("footerCredits")}</a>
        </nav>
      </footer>
      </div>
    </>
  );
}

export default App;