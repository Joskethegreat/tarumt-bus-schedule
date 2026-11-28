// Switch between finding buses by route (pick a route, see its timetable) and
// by stop (pick a stop, see every bus that passes it).
// Props:
//  - value: "route" or "stop"
//  - onChange: called with the new mode

import { useLanguage } from "../context/LanguageContext";

const MODES = ["route", "stop"];

export default function ModeToggle({ value, onChange }) {
  const { t } = useLanguage();
  const labels = { route: t("byRoute"), stop: t("byStop") };

  return (
    <div className="field">
      <p className="field-heading" id="mode-heading">{t("viewBy")}</p>
      <div className="mode-toggle" role="group" aria-labelledby="mode-heading">
        {MODES.map((mode) => (
          <button
            key={mode}
            type="button"
            className={mode === value ? "mode-option active" : "mode-option"}
            aria-pressed={mode === value}
            onClick={() => onChange(mode)}
          >
            {labels[mode]}
          </button>
        ))}
      </div>
    </div>
  );
}
