import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { useLanguage } from "../context/LanguageContext";
import { InfoIcon } from "./Icons";
import "../styles/Disclaimer.css";

const SEEN_KEY = "tarumt-bus-disclaimer-seen";
const OFFICIAL_SCHEDULE = "https://www.tarc.edu.my/dsa/a/transportation/bus-schedule/";

function readSeen() {
  try {
    return localStorage.getItem(SEEN_KEY) === "1";
  } catch {
    return false;
  }
}

// Small circled "i" at the top right of the heading's "Bus Schedule"; opens
// the disclaimer popup. Red until it has been read once, then grey.
export default function Disclaimer() {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [seen, setSeen] = useState(readSeen);

  function show() {
    setOpen(true);
    setSeen(true);
    try {
      localStorage.setItem(SEEN_KEY, "1");
    } catch {
      // storage unavailable: it just greys out for this visit
    }
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <button
        type="button"
        className={seen ? "disclaimer-icon seen" : "disclaimer-icon"}
        onClick={show}
        aria-label={t("disclaimerButton")}
        title={t("disclaimerButton")}
      >
        <InfoIcon size={16} />
      </button>

      {open &&
        createPortal(
          <div className="disclaimer-overlay" onClick={() => setOpen(false)}>
            <div
              className="disclaimer-card"
              role="dialog"
              aria-modal="true"
              aria-label={t("disclaimerButton")}
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="disclaimer-title">{t("disclaimerButton")}</h3>
              <p className="disclaimer-body">{t("disclaimer")}</p>
              <a
                className="disclaimer-link"
                href={OFFICIAL_SCHEDULE}
                target="_blank"
                rel="noopener noreferrer"
              >
                {t("officialScheduleLink")}
              </a>
              <button type="button" className="disclaimer-close" onClick={() => setOpen(false)}>
                {t("disclaimerDismiss")}
              </button>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
