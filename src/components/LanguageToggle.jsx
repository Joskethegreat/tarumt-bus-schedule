import { useState, useEffect, useRef } from "react";
import { useLanguage } from "../context/LanguageContext";
import { GlobeIcon, ChevronDownIcon, CheckIcon } from "./Icons";

// Language picker: shows the current language and opens a short list of all
// three, so nobody has to tap through languages they can't read.
// Escape or a tap outside closes it; arrow keys move between the options.
const LANGS = [
  { id: "en", code: "EN", name: "English" },
  { id: "ms", code: "BM", name: "Bahasa Melayu" },
  { id: "zh", code: "中文", name: "中文" },
];

export default function LanguageToggle() {
  const { language, chooseLanguage, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const buttonRef = useRef(null);
  const itemRefs = useRef([]);
  const current = LANGS.find((l) => l.id === language) ?? LANGS[0];

  useEffect(() => {
    if (!open) return;
    itemRefs.current[Math.max(LANGS.findIndex((l) => l.id === language), 0)]?.focus();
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
  }, [open, language]);

  function choose(id) {
    chooseLanguage(id);
    setOpen(false);
    buttonRef.current?.focus();
  }

  function onItemKey(e, index) {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const next = (index + (e.key === "ArrowDown" ? 1 : -1) + LANGS.length) % LANGS.length;
    itemRefs.current[next]?.focus();
  }

  return (
    <div className="lang-picker" ref={rootRef}>
      <button
        type="button"
        ref={buttonRef}
        className="bar-btn language-toggle"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls="lang-menu"
        aria-label={`${t("languageLabel")}: ${current.name}`}
        title={t("languageLabel")}
        onClick={() => setOpen((o) => !o)}
      >
        <GlobeIcon size={18} />
        <span aria-hidden="true">{current.code}</span>
        <ChevronDownIcon size={14} />
      </button>

      {open && (
        <div className="filter-menu lang-menu" id="lang-menu" role="menu" aria-label={t("languageLabel")}>
          {LANGS.map((lang, index) => {
            const selected = lang.id === language;
            return (
              <button
                key={lang.id}
                type="button"
                role="menuitemradio"
                aria-checked={selected}
                lang={lang.id === "zh" ? "zh-Hans" : lang.id}
                ref={(el) => (itemRefs.current[index] = el)}
                className={selected ? "filter-option selected" : "filter-option"}
                onClick={() => choose(lang.id)}
                onKeyDown={(e) => onItemKey(e, index)}
              >
                <span className="filter-check">{selected && <CheckIcon size={16} />}</span>
                {lang.name}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
