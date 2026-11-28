// Shows which semester/exam/holiday period the timetable is for.
// It's picked automatically from today's date (see pickPeriod), so it's one
// quiet line of info rather than a field: "Normal Semester · 02 Nov – 20 Dec 2026".

import { useLanguage } from "../context/LanguageContext";
import { CalendarIcon } from "./Icons";

export default function PeriodSelect({ period }) {
  const { t } = useLanguage();
  const text = period ? period.label.replace(/\s*\((.+)\)\s*$/, " · $1") : t("noScheduleData");

  return (
    <p className="period-line">
      <CalendarIcon size={16} />
      <span>
        <span className="visually-hidden">{t("semesterTypeLabel")}: </span>
        {text}
      </span>
    </p>
  );
}
