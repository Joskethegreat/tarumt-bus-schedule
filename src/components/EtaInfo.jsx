import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { useLanguage } from "../context/LanguageContext";
import "../styles/RouteTypeInfo.css";

// One-line warning that "est." times are guesses, with a "Learn more" popup
// explaining how they're worked out. Same popup style as the Route Type "?".
export default function EtaInfo() {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const closeRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const previouslyFocused = document.activeElement;
    closeRef.current?.focus();
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      previouslyFocused?.focus?.({ preventScroll: true });
    };
  }, [open]);

  const sections = [
    ["etaInfoHowTitle", "etaInfoHow"],
    ["etaInfoWhyTitle", "etaInfoWhy"],
    ["etaInfoTipTitle", "etaInfoTip"],
  ];

  return (
    <>
      <p className="stop-hint">
        {t("etaShort")}{" "}
        <button type="button" className="link-btn" aria-haspopup="dialog" onClick={() => setOpen(true)}>
          {t("etaLearnMore")}
        </button>
      </p>

      {open &&
        createPortal(
          <div className="disclaimer-overlay" onClick={() => setOpen(false)}>
            <div
              className="disclaimer-card info-card"
              role="dialog"
              aria-modal="true"
              aria-labelledby="eta-info-title"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="info-title" id="eta-info-title">
                {t("etaInfoTitle")}
              </h3>
              {sections.map(([title, body]) => (
                <div className="info-item" key={title}>
                  <h4>{t(title)}</h4>
                  <p>{t(body)}</p>
                </div>
              ))}
              <button type="button" ref={closeRef} className="disclaimer-close" onClick={() => setOpen(false)}>
                {t("disclaimerDismiss")}
              </button>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
