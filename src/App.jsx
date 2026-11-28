import { useState, useEffect } from "react";
import { periods } from "./data/periods";
import { routes } from "./data/routes";
import RouteSelect from "./components/RouteSelect";
import DirectionSelect from "./components/DirectionSelect";
import PeriodSelect from "./components/PeriodSelect";
import ScheduleResults from "./components/ScheduleResults";
import ModeToggle from "./components/ModeToggle";
import StopPicker from "./components/StopPicker";
import StopResults from "./components/StopResults";
import { stopsInPeriod, findStop } from "./utils/stopIndex";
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
import logo from "./assets/bus-logo.png";
import logoDark from "./assets/bus-logo-dark.png";

const ROUTE_KEY = "tarumt-bus-last-route";
const DIRECTION_KEY = "tarumt-bus-last-direction";
const MODE_KEY = "tarumt-bus-mode";
const STOP_KEY = "tarumt-bus-last-stop";

// A stop link looks like #stop=pv12.
function stopFromHash() {
  const match = /^#stop=([\w-]+)$/.exec(window.location.hash);
  return match ? match[1] : "";
}

// Last route / direction the student picked, if it's still a valid choice.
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

  // These hold the student's current selections. Route and direction come
  // back from the last visit; the period is picked from today's date.
  const [routeId, setRouteId] = useState(() => readSaved(ROUTE_KEY, routes.map((r) => r.id)));
  const [direction, setDirection] = useState(() => readSaved(DIRECTION_KEY, ["toCampus", "fromCampus"]));
  // The period is chosen from today's date; there is no picker.
  const [periodId] = useState(() => pickPeriod(periods)?.id ?? "");
  // Stops served in this period, for the By stop picker.
  const [stopOptions] = useState(() => stopsInPeriod(periodId));
  // A #stop= link opens By stop on that stop; otherwise both come back from the last visit.
  const [linkedStop] = useState(() => {
    const id = stopFromHash();
    return stopOptions.some((s) => s.id === id) ? id : "";
  });
  const [stopId, setStopId] = useState(() => linkedStop || readSaved(STOP_KEY, stopOptions.map((s) => s.id)));
  const [mode, setMode] = useState(() => (linkedStop ? "stop" : readSaved(MODE_KEY, ["route", "stop"]) || "route"));
  const [visits, setVisits] = useState(null);

  useEffect(() => {
    getVisitCount().then(setVisits);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(ROUTE_KEY, routeId);
      localStorage.setItem(DIRECTION_KEY, direction);
      localStorage.setItem(MODE_KEY, mode);
      localStorage.setItem(STOP_KEY, stopId);
    } catch {
      // storage unavailable: choices just aren't remembered
    }
  }, [routeId, direction, mode, stopId]);

  // Keep the address bar on the stop being viewed, so it can be bookmarked.
  useEffect(() => {
    const hash = mode === "stop" && stopId ? `#stop=${stopId}` : "";
    const current = window.location.hash;
    if (hash === current || (!hash && !current.startsWith("#stop="))) return;
    window.history.replaceState(null, "", window.location.pathname + window.location.search + hash);
  }, [mode, stopId]);

  // A stop link opened in a tab that already has the site open.
  useEffect(() => {
    const onHashChange = () => {
      const id = stopFromHash();
      if (!stopOptions.some((s) => s.id === id)) return;
      setStopId(id);
      setMode("stop");
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, [stopOptions]);

  // Look up the full objects for whichever ids are selected,
  // so ScheduleResults can display labels without re-searching.
  const routeMeta = routes.find((r) => r.id === routeId);
  const periodMeta = periods.find((p) => p.id === periodId);
  const stopMeta = findStop(stopId);

  // Only show results once the choices are made. By stop shows both
  // directions together, so it needs only the stop.
  const showRouteResults = mode === "route" && routeId && direction && periodId;
  const showStopResults = mode === "stop" && stopMeta && periodId;
  const showResults = showRouteResults || showStopResults;

  return (
    <>
      <header className="top-bar">
        <HelpButton />
        <LanguageToggle />
        <ThemeToggle />
      </header>
      <div className="app">
      <img
        src={logo}
        alt="Illustration of a TARUMT bus front"
        className="bus-logo"
      />
      <img
        src={logoDark}
        alt="Illustration of a TARUMT bus front"
        className="bus-logo bus-logo-dark"
      />
      <h1>TARUMT</h1>
      <h2>{t("appSubtitle")}</h2>
      <br></br>
      <p>
        {t("introText")}
      </p>
      <Disclaimer />
      <div style={{ height: "20px" }}></div> 

      <ModeToggle value={mode} onChange={setMode} />
      {mode === "route" ? (
        <>
          <RouteSelect routes={routes} value={routeId} onChange={setRouteId} />
          <DirectionSelect value={direction} onChange={setDirection} />
        </>
      ) : (
        <StopPicker stops={stopOptions} value={stopId} onChange={setStopId} />
      )}
      <PeriodSelect period={periodMeta} />

      {showRouteResults && (
        <ScheduleResults
          periodId={periodId}
          routeId={routeId}
          direction={direction}
          periodMeta={periodMeta}
          routeMeta={routeMeta}
        />
      )}

      {showStopResults && (
        <StopResults
          key={stopId}
          periodId={periodId}
          stopMeta={stopMeta}
          periodMeta={periodMeta}
        />
      )}

      {showResults && <ShareButtons visits={visits} />}

      <div className="support-row">
        <FeedbackButton
          context={describeView(
            mode === "stop" ? { stopMeta, periodMeta } : { routeMeta, direction, periodMeta }
          )}
        />
        <CoffeeButton />
      </div>

      <footer className="app-footer">
        <p className="footer-text">
          {t("footerDesigned")}
        </p>

        <p className="footer-text"><i>{t("footerLastUpdated")} 1 Nov 2026</i></p>

        <nav className="footer-links" aria-label={t("footerInfo")}>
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