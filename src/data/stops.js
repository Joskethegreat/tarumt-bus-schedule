// src/data/stops.js
//
// One entry per real bus stop, for the "By stop" view. The schedule notes in
// schedules.js are typed straight from the PDFs, so the same stop can appear
// under slightly different names ("DK Suite Apartment" / "DK Suites Apartment").
// List every spelling under `aliases` so they all count as the same stop.
//
// - id: short, stable, used in the link (#stop=pv12). DO NOT change once live.
// - label: what students see in the stop picker.
// - aliases: every other name used for this stop in schedules.js notes.
// - campus: stops on campus. They're left out of the picker because every
//   route passes them (use "By route" for those).
//
// When a new schedule adds a stop name that isn't listed here, the dev
// console warns about it (see utils/stopIndex.js). Add it as an alias or a new stop.

export const stops = [
  { id: "wangsa-maju-s2", label: "Wangsa Maju Section 2" },
  { id: "hospital-atm", label: "Hospital ATM Tuanku Mizan", aliases: ["Hospital ATM Tunku Mizan"] },
  { id: "metroview", label: "Wangsa Metroview bus stop", aliases: ["Metroview bus stop", "Bus Stop Metroview", "Perhentian Bas Wangsa Metroview"] },
  { id: "lrt-wangsa-maju", label: "LRT Wangsa Maju", aliases: ["LRT"] },
  { id: "tarvilla", label: "Tarvilla" },
  { id: "melati-utama", label: "Melati Utama" },
  { id: "junction-mu", label: "Junction MU" },
  { id: "lrt-taman-melati", label: "Junction near LRT Taman Melati", aliases: ["LRT Taman Melati"] },
  { id: "dk-suites", label: "DK Suites Apartment", aliases: ["DK Suite Apartment", "DK Suites Apt", "DK Suite Apt"] },
  { id: "pv9", label: "PV9" },
  { id: "pv10", label: "PV10" },
  { id: "pv12", label: "PV12 (Mydin)", aliases: ["PV12", "PV12 Mydin"] },
  { id: "pv10-16", label: "PV10/12/13/15/16", aliases: ["PV10/12/13/15/16"] },
  { id: "pv18", label: "PV18" },
  { id: "pv128", label: "PV128" },
  { id: "teratai", label: "Teratai Residency", aliases: ["Teratai Residency Condo"] },
  { id: "prima-setapak", label: "Prima Setapak" },
  { id: "whole-fruit-market", label: "Whole Fruit Market" },
  { id: "the-nest", label: "The Nest" },
  { id: "colombia-hospital", label: "Colombia Hospital", aliases: ["Columbia Hospital", "Stop near Colombia Hospital"] },
  { id: "setapak-central", label: "Setapak Central" },
  { id: "near-setapak-central", label: "Stop near Setapak Central", aliases: ["Stop before Setapak Central"] },
  { id: "kem-wardieburn", label: "Kem Wardieburn" },

  // On campus: not offered in the picker.
  { id: "east-campus", label: "East Campus (Gate 7)", campus: true, aliases: ["East Campus(Gate 7)", "East Campus", "Gate 7 TAR UMT", "Gate 7 East Campus"] },
  { id: "tarumt", label: "TARUMT", campus: true },
  { id: "arena", label: "Arena", campus: true },
  { id: "citc-1", label: "Bus Stop 1 (CITC)", campus: true, aliases: ["Bus Stop 1(CITC)", "Bus Stop 1/2(CITC)", "Bus Stop 1"] },
  { id: "citc-3", label: "Bus Stop 3 (CITC)", campus: true, aliases: ["Bus Stop 3(CITC)", "Bus Stop 3", "CITC"] },
  { id: "citc-4", label: "Bus Stop 4 (CITC)", campus: true, aliases: ["Bus Stop 4(CITC)", "Bus Stop 4"] },
];
