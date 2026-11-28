// Choosing a bus stop (the By stop view): a field that opens a sheet of stop
// cards, grouped by area, with a search box on top. Used twice, for the
// pick-up (From) and drop-off (To) stops.
// Props:
//  - id, label, placeholder: the field's id, label (shown small above the stop) and empty text
//  - marker: "from" (hollow circle) or "to" (filled pin), linked by a dotted line
//  - title: the sheet's heading
//  - note: optional line under the search box (why the list is shorter)
//  - stops: the stops to offer, from stopsInPeriod() (label, area, image, routes)
//  - value: currently selected stop id
//  - onChange: called with the picked stop id
//  - onClear: called by the field's × button

import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { areas } from "../data/stops";
import { useLanguage } from "../context/LanguageContext";
import { NoImageIcon, PinIcon } from "./Icons";
import "../styles/StopPicker.css";

const areaLabel = new Map(areas.map((a) => [a.id, a.label]));

// What a student might type to find a stop: its names and its area. Route
// names are left out, or "Teratai" would match every stop on that route.
function searchText(stop) {
  return [stop.label, ...(stop.aliases ?? []), areaLabel.get(stop.area), stop.place?.name]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

export default function StopPicker({ id, label, marker = "from", placeholder, title, note, stops, allStops, value, onChange, onClear }) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  // The chosen stop may not be in a filtered list, so look it up in all stops.
  const selected = (allStops ?? stops).find((s) => s.id === value);

  return (
    <div className={`stop-row stop-row-${marker}`}>
      <span className="stop-marker" aria-hidden="true">
        {marker === "to" ? <PinIcon size={18} /> : <span className="stop-marker-dot" />}
      </span>
      <button
        type="button"
        id={id}
        className={selected ? "stop-trigger" : "stop-trigger empty"}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
      >
        <span className="stop-trigger-label">{label}</span>
        {selected ? (
          <>
            <span className="stop-trigger-name">{selected.label}</span>
            <span className="stop-trigger-area">{areaLabel.get(selected.area)}</span>
          </>
        ) : (
          <span className="stop-trigger-placeholder">{placeholder}</span>
        )}
      </button>
      {selected && onClear && (
        <button type="button" className="stop-clear" onClick={onClear} aria-label={`${t("clearStop")}: ${label}`}>
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
            <path d="M7 7l10 10M17 7 7 17" />
          </svg>
        </button>
      )}

      {open && (
        <StopSheet
          title={title}
          note={note}
          stops={stops}
          value={value}
          onPick={(id) => {
            onChange(id);
            setOpen(false);
          }}
          onClose={() => setOpen(false)}
        />
      )}
    </div>
  );
}

function StopSheet({ title, note, stops, value, onPick, onClose }) {
  const { t } = useLanguage();
  const [query, setQuery] = useState("");
  const sheetRef = useRef(null);
  const searchRef = useRef(null);
  // Latest onClose, so a parent re-render doesn't re-run the dialog setup below.
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  });

  // Dialog behaviour: focus moves in (to the search box with a mouse; on phones
  // to the sheet itself, so the keyboard doesn't cover the cards), Escape closes, Tab stays inside,
  // the page behind doesn't scroll, and focus goes back to the field on close.
  useEffect(() => {
    const previouslyFocused = document.activeElement;
    const target = window.matchMedia("(pointer: fine)").matches ? searchRef.current : sheetRef.current;
    target?.focus({ preventScroll: true });
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (e) => {
      if (e.key === "Escape") closeRef.current();
      if (e.key !== "Tab" || !sheetRef.current) return;
      const items = [...sheetRef.current.querySelectorAll("button, input")];
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      previouslyFocused?.focus?.({ preventScroll: true });
    };
  }, []);

  // Reopening the sheet: scroll to the chosen stop's area, heading included.
  useEffect(() => {
    sheetRef.current?.querySelector(".stop-card.selected")?.closest(".stop-area")?.scrollIntoView({ block: "start" });
  }, []);

  const q = query.trim().toLowerCase();
  const shown = q ? stops.filter((s) => searchText(s).includes(q)) : stops;
  const groups = areas
    .map((area) => ({ ...area, stops: shown.filter((s) => s.area === area.id) }))
    .filter((g) => g.stops.length);

  return createPortal(
    <div className="stop-sheet-overlay" onClick={onClose}>
      <div
        className="stop-sheet"
        ref={sheetRef}
        role="dialog"
        aria-modal="true"
        tabIndex={-1}
        aria-labelledby="stop-sheet-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="stop-sheet-header">
          <h2 id="stop-sheet-title">{title}</h2>
          <button type="button" className="stop-sheet-close" onClick={onClose} aria-label={t("close")}>
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>

        <div className="stop-search">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            ref={searchRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("searchStops")}
            aria-label={t("searchStops")}
            enterKeyHint="search"
          />
        </div>

        {note && <p className="stop-sheet-note">{note}</p>}

        <div className="stop-sheet-body">
          {groups.length === 0 && (
            <p className="stop-sheet-empty">
              {stops.length === 0 ? t("noLinkedStops") : t("noStopsMatch").replace("{q}", query.trim())}
            </p>
          )}
          {groups.map((group) => (
            <section key={group.id} className="stop-area" aria-labelledby={`area-${group.id}`}>
              <h3 id={`area-${group.id}`} className="stop-area-title">
                {group.label}
                <span className="stop-area-count">{group.stops.length}</span>
              </h3>
              <div className="stop-grid">
                {group.stops.map((stop) => {
                  const isSelected = stop.id === value;
                  return (
                    <button
                      key={stop.id}
                      type="button"
                      className={isSelected ? "stop-card selected" : "stop-card"}
                      aria-pressed={isSelected}
                      onClick={() => onPick(stop.id)}
                    >
                      <span className="stop-card-photo">
                        {stop.image ? (
                          <>
                            <img src={stop.image} alt="" loading="lazy" decoding="async" />
                            {/* Stop photos are Google Street View captures, which must show Google's credit. */}
                            <span className="photo-credit">© Google</span>
                          </>
                        ) : (
                          <span className="stop-card-no-image">
                            <NoImageIcon size={22} />
                            {t("noImage")}
                          </span>
                        )}
                        {isSelected && (
                          <span className="stop-card-check" aria-hidden="true">
                            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M5 12.5 10 17l9-10" />
                            </svg>
                          </span>
                        )}
                      </span>
                      <span className="stop-card-body">
                        <span className="stop-card-name">{stop.label}</span>
                        <span className="stop-card-routes">{stop.routes.join(" · ")}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>,
    document.body
  );
}
