// A small filter row for switching between finding buses by route (pick a
// route, see its timetable) and by stop (pick stops, see the buses between
// them). Kept low-key, like a results filter, so the fields below stay the focus.
// Props:
//  - value: "route" or "stop"
//  - onChange: called with the new mode

import { useLanguage } from "../context/LanguageContext";
import { FilterIcon } from "./Icons";

const MODES = ["route", "stop"];

export default function ModeToggle({ value, onChange }) {
  const { t } = useLanguage();
  const labels = { route: t("byRoute"), stop: t("byStop") };

  return (
    <div className="mode-filter" role="group" aria-labelledby="mode-heading">
      <span className="mode-filter-label" id="mode-heading">
        <FilterIcon size={16} />
        {t("viewBy")}
      </span>
      {MODES.map((mode) => (
        <button
          key={mode}
          type="button"
          className={mode === value ? "mode-chip active" : "mode-chip"}
          aria-pressed={mode === value}
          onClick={() => onChange(mode)}
        >
          {labels[mode]}
        </button>
      ))}
    </div>
  );
}
