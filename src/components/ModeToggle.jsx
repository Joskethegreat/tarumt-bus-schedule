// "Search by" switch: two side-by-side buttons, Stations (pick stops, see the
// buses between them) and Schedule (pick a route, see its timetable). Both choices stay visible so students know stop search exists.
// Works as a radio group: Left / Right (or Up / Down) arrows move between them.
// Props:
//  - value: "route" or "stop"
//  - onChange: called with the new mode

import { useRef } from "react";
import { useLanguage } from "../context/LanguageContext";
import { BusIcon, StopIcon } from "./Icons";

// Stations first: it is the default and the one students used to miss.
const MODES = [
  { id: "stop", Icon: StopIcon, label: "byStop", hint: "byStopHint" },
  { id: "route", Icon: BusIcon, label: "byRoute", hint: "byRouteHint" },
];

export default function ModeToggle({ value, onChange }) {
  const { t } = useLanguage();
  const refs = useRef([]);

  function onKey(e, index) {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = (index + step + MODES.length) % MODES.length;
    onChange(MODES[next].id);
    refs.current[next]?.focus();
  }

  return (
    <div className="mode-switch" role="radiogroup" aria-label={t("viewBy")}>
      {MODES.map(({ id, Icon, label, hint }, index) => {
        const selected = id === value;
        return (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={selected}
            tabIndex={selected ? 0 : -1}
            ref={(el) => (refs.current[index] = el)}
            className={selected ? "mode-option active" : "mode-option"}
            onClick={() => onChange(id)}
            onKeyDown={(e) => onKey(e, index)}
          >
            <Icon size={20} />
            <span className="mode-text">
              <span className="mode-label">{t(label)}</span>
              <span className="mode-hint">{t(hint)}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
