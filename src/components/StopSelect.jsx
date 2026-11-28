// A dropdown for choosing a bus stop (the By stop view).
// Props:
//  - stops: array of stops from stopsInPeriod()
//  - value: currently selected stop id
//  - onChange: function to call when user picks a new stop

import { useLanguage } from "../context/LanguageContext";

export default function StopSelect({ stops, value, onChange }) {
  const { t } = useLanguage();

  return (
    <div className="field">
      <label htmlFor="stop-select">{t("yourStopLabel")}</label>
      <select id="stop-select" value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">{t("selectStop")}</option>
        {stops.map((stop) => (
          <option key={stop.id} value={stop.id}>
            {stop.label}
          </option>
        ))}
      </select>
    </div>
  );
}
