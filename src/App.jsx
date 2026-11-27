import { useState, useEffect } from "react";
import { periods } from "./data/periods";
import { routes } from "./data/routes";
import RouteSelect from "./components/RouteSelect";
import DirectionSelect from "./components/DirectionSelect";
import PeriodSelect from "./components/PeriodSelect";
import ScheduleResults from "./components/ScheduleResults";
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
  const [visits, setVisits] = useState(null);

  useEffect(() => {
    getVisitCount().then(setVisits);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(ROUTE_KEY, routeId);
      localStorage.setItem(DIRECTION_KEY, direction);
    } catch {
      // storage unavailable: choices just aren't remembered
    }
  }, [routeId, direction]);

  // Look up the full objects for whichever ids are selected,
  // so ScheduleResults can display labels without re-searching.
  const routeMeta = routes.find((r) => r.id === routeId);
  const periodMeta = periods.find((p) => p.id === periodId);

  // Only show results once all three choices are made.
  const showResults = routeId && direction && periodId;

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

      <RouteSelect routes={routes} value={routeId} onChange={setRouteId} />
      <DirectionSelect value={direction} onChange={setDirection} />
      <PeriodSelect period={periodMeta} />

      {showResults && (
        <ScheduleResults
          periodId={periodId}
          routeId={routeId}
          direction={direction}
          periodMeta={periodMeta}
          routeMeta={routeMeta}
        />
      )}

      {showResults && <ShareButtons visits={visits} />}

      <div className="support-row">
        <FeedbackButton context={describeView({ routeMeta, direction, periodMeta })} />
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