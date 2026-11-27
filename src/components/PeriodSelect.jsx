// Shows which semester/exam/holiday period the timetable is for.
// It's picked automatically from today's date (see pickPeriod), so it's
// plain text rather than a dropdown.

import { useLanguage } from "../context/LanguageContext";

export default function PeriodSelect({ period }) {
  const { t } = useLanguage();

  return (
    <div className="field">
      <p className="field-heading">{t("semesterTypeLabel")}</p>
      <p className="period-text">{period ? period.label : t("noScheduleData")}</p>
    </div>
  );
}
