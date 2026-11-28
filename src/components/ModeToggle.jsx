// A small "Filter" menu button for switching between finding buses by route
// (pick a route, see its timetable) and by stop (pick stops, see the buses
// between them). Kept low-key, like a results filter, so the fields below
// stay the focus. Behaves like a menu: Escape or a tap outside closes it,
// arrow keys move between the options.
// Props:
//  - value: "route" or "stop"
//  - onChange: called with the new mode

import { useState, useEffect, useRef } from "react";
import { useLanguage } from "../context/LanguageContext";
import { FilterIcon, CheckIcon } from "./Icons";

const MODES = ["route", "stop"];

export default function ModeToggle({ value, onChange }) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const buttonRef = useRef(null);
  const itemRefs = useRef([]);
  const labels = { route: t("byRoute"), stop: t("byStop") };

  // While open: focus the chosen option, close on Escape or a tap outside.
  useEffect(() => {
    if (!open) return;
    itemRefs.current[Math.max(MODES.indexOf(value), 0)]?.focus();
    const onKey = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    const onDown = (e) => {
      if (!rootRef.current?.contains(e.target)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [open, value]);

  function choose(mode) {
    onChange(mode);
    setOpen(false);
    buttonRef.current?.focus();
  }

  // Up / Down move between the options, wrapping around.
  function onItemKey(e, index) {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const next = (index + (e.key === "ArrowDown" ? 1 : -1) + MODES.length) % MODES.length;
    itemRefs.current[next]?.focus();
  }

  return (
    <div className="mode-filter" ref={rootRef}>
      <button
        type="button"
        ref={buttonRef}
        className={open ? "filter-btn open" : "filter-btn"}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls="mode-menu"
        onClick={() => setOpen((o) => !o)}
      >
        {t("filterLabel")}
        <FilterIcon size={16} />
      </button>

      {open && (
        <div className="filter-menu" id="mode-menu" role="menu" aria-label={t("viewBy")}>
          <p className="filter-menu-heading" aria-hidden="true">
            {t("viewBy")}
          </p>
          {MODES.map((mode, index) => {
            const selected = mode === value;
            return (
              <button
                key={mode}
                type="button"
                role="menuitemradio"
                aria-checked={selected}
                ref={(el) => (itemRefs.current[index] = el)}
                className={selected ? "filter-option selected" : "filter-option"}
                onClick={() => choose(mode)}
                onKeyDown={(e) => onItemKey(e, index)}
              >
                <span className="filter-check">{selected && <CheckIcon size={16} />}</span>
                {labels[mode]}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
