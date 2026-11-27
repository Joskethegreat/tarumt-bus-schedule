import { useState, useEffect, useRef } from "react";
import { useLanguage } from "../context/LanguageContext";
import qr from "../assets/coffee-qr.png";
import { CoffeeIcon, DownloadIcon } from "./Icons";
import "../styles/Coffee.css";
import "../styles/glass.css";

const IS_IOS =
  typeof navigator !== "undefined" &&
  (/iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1));

// A phone can't scan its own screen, so offer to save the QR: banking apps
// and TNG can scan it from the photo gallery. iPhone saves to Photos through
// the share sheet ("Save Image"); elsewhere it downloads the file.
async function saveQr() {
  if (IS_IOS && navigator.canShare) {
    try {
      const blob = await (await fetch(qr)).blob();
      const file = new File([blob], "duitnow-qr.png", { type: blob.type || "image/png" });
      if (navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file] });
        return;
      }
    } catch (err) {
      if (err?.name === "AbortError") return; // closed the share sheet
    }
  }
  const link = document.createElement("a");
  link.href = qr;
  link.download = "duitnow-qr.png";
  document.body.appendChild(link);
  link.click();
  link.remove();
}

// "Buy me a coffee": a quiet text link that opens a panel with an
// open-amount DuitNow / TNG QR.
export default function CoffeeButton() {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const toggleRef = useRef(null);
  const panelRef = useRef(null);

  // Focus into the panel on open, back to the link on close.
  useEffect(() => {
    if (!open) return;
    panelRef.current?.focus();
    const root = rootRef.current;
    const toggle = toggleRef.current;
    return () => {
      const active = document.activeElement;
      if (!active || active === document.body || root?.contains(active)) {
        toggle?.focus({ preventScroll: true });
      }
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    const onDown = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  return (
    <div className="coffee" ref={rootRef}>
      <button
        type="button"
        ref={toggleRef}
        className="coffee-link"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
      >
        <CoffeeIcon size={16} />
        {t("coffeeLabel")}
      </button>

      {open && (
        <div
          className="coffee-panel glass"
          ref={panelRef}
          tabIndex={-1}
          role="dialog"
          aria-label={t("coffeeLabel")}
        >
          <h3 className="coffee-title">{t("coffeeTitle")}</h3>
          <p className="coffee-text">{t("coffeeText")}</p>

          <img className="coffee-qr" src={qr} alt={t("coffeeQrAlt")} />
          <button type="button" className="coffee-save" onClick={saveQr}>
            <DownloadIcon size={18} />
            {t("coffeeSave")}
          </button>
          <p className="coffee-hint">{t("coffeeScan")}</p>
        </div>
      )}
    </div>
  );
}
