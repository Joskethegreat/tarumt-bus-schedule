import { useState, useRef, useEffect } from "react";
import { useLanguage } from "../context/LanguageContext";
import { ThumbsUpIcon, ThumbsDownIcon } from "./Icons";
import { sendFeedback, countScheduleConfirmed, describeView } from "../utils/feedback";
import "../styles/Feedback.css";

const MAX_CHARS = 500;
// Sent in English so every report reads the same in your inbox.
const ISSUES_EN = ["A time is wrong", "The bus didn't come", "Stops or route are wrong"];

// "Was this schedule correct?" under the timetable. Yes is one tap;
// No opens a short report that already knows which timetable it's about.
export default function ScheduleCheck({ routeMeta, direction, periodMeta, dayGroup }) {
  const { t } = useLanguage();
  const [step, setStep] = useState("ask"); // ask | up | down | sent
  const [issues, setIssues] = useState([]);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);
  const formRef = useRef(null);

  // Opening the report moves focus to its first choice.
  useEffect(() => {
    if (step === "down") formRef.current?.querySelector("button")?.focus();
  }, [step]);

  function confirm() {
    countScheduleConfirmed();
    setStep("up");
  }

  function toggleIssue(i) {
    setIssues((prev) => (prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i]));
  }

  const canSend = (issues.length > 0 || text.trim()) && !sending;

  async function submit(e) {
    e.preventDefault();
    if (!canSend) return;
    setSending(true);
    setFailed(false);
    try {
      await sendFeedback(`TARUMT Bus Schedule report: ${routeMeta?.label ?? "schedule"}`, {
        issue: issues.length ? issues.map((i) => ISSUES_EN[i]).join(", ") : "(none picked)",
        message: text || "(no comment)",
        ...describeView({ routeMeta, direction, periodMeta, dayGroup }),
      });
      setStep("sent");
    } catch {
      setFailed(true);
    } finally {
      setSending(false);
    }
  }

  if (step === "up" || step === "sent") {
    return (
      <p className="schedule-check schedule-check-done" role="status">
        {step === "up" ? t("checkThanks") : t("checkSent")}
      </p>
    );
  }

  if (step === "down") {
    return (
      <form className="schedule-check-form" ref={formRef} onSubmit={submit}>
        <p className="feedback-prompt">{t("checkWhatsWrong")}</p>
        <div className="suggestions">
          {t("checkIssues").map((label, i) => (
            <button
              type="button"
              key={label}
              className={issues.includes(i) ? "suggestion selected" : "suggestion"}
              aria-pressed={issues.includes(i)}
              onClick={() => toggleIssue(i)}
            >
              {label}
            </button>
          ))}
        </div>
        <textarea
          className="feedback-text"
          value={text}
          maxLength={MAX_CHARS}
          rows={3}
          placeholder={t("checkDetails")}
          onChange={(e) => setText(e.target.value)}
        />
        {failed && <p className="feedback-error">{t("feedbackError")}</p>}
        <div className="schedule-check-actions">
          <button type="button" className="schedule-check-cancel" onClick={() => setStep("ask")}>
            {t("checkCancel")}
          </button>
          <button type="submit" className="feedback-send" disabled={!canSend}>
            {sending ? t("feedbackSending") : t("checkSend")}
          </button>
        </div>
      </form>
    );
  }

  return (
    <div className="schedule-check">
      <span>{t("checkQuestion")}</span>
      <button type="button" className="check-btn" onClick={confirm} aria-label={t("checkYes")} title={t("checkYes")}>
        <ThumbsUpIcon />
      </button>
      <button type="button" className="check-btn" onClick={() => setStep("down")} aria-label={t("checkNo")} title={t("checkNo")}>
        <ThumbsDownIcon />
      </button>
    </div>
  );
}
