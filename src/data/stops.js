// src/data/stops.js
//
// One entry per real bus stop, for the "By stop" view. The schedule notes in
// schedules.js are typed straight from the PDFs, so the same stop can appear
// under slightly different names ("DK Suite Apartment" / "DK Suites Apartment").
// List every spelling under `aliases` so they all count as the same stop.
//
// - id: short, stable, used in the link (#stop=pv12). DO NOT change once live.
// - label: what students see.
// - aliases: every other name used for this stop in schedules.js notes.
// - area: which group the stop is listed under in the stop picker (see `areas`).
// - place: the Google Maps place the stop is named after (name + coordinates),
//   looked up with Apify's Google Maps Scraper on 28 Nov 2026. These are the
//   building's own position; the map pins in locations.js mark where the bus
//   actually stops, so the two can differ by up to ~200 m. Left out where
//   Google had no single matching place (junctions, roadside stops).
// - image: photo for the stop card and the map popup. Stops without one show
//   a "No image" placeholder (no photo in the map popup). To add one, save a
//   480x270 WebP in assets/stops, import it at the top and set `image`.
// - campus: stops on campus.
// - group: one stop in the picker that covers several nearby bus stops (the
//   aliases). Rows then say which of them the bus leaves from ("Board at
//   Bus Stop 4 (CITC)"), since that is where to wait.
//
// When a new schedule adds a stop name that isn't listed here, the dev
// console warns about it (see utils/stopIndex.js). Add it as an alias or a new stop.

import mainCampusPhoto from "../assets/stops/main-campus.webp";
import terataiPhoto from "../assets/stops/teratai.webp";
import setapakCentralPhoto from "../assets/stops/setapak-central.webp";
import nearSetapakCentralPhoto from "../assets/stops/near-setapak-central.webp";
import pv128Photo from "../assets/stops/pv128.webp";
import pv10Photo from "../assets/stops/pv10.webp";
import pv12Photo from "../assets/stops/pv12.webp";
import dkSuitesPhoto from "../assets/stops/dk-suites.webp";
import lrtTamanMelatiPhoto from "../assets/stops/lrt-taman-melati.webp";
import lrtWangsaMajuPhoto from "../assets/stops/lrt-wangsa-maju.webp";
import metroviewPhoto from "../assets/stops/metroview.webp";
import hospitalAtmPhoto from "../assets/stops/hospital-atm.webp";
import wangsaMajuS2Photo from "../assets/stops/wangsa-maju-s2.webp";
import eastCampusPhoto from "../assets/stops/east-campus.webp";

// Picker groups, in the order they're shown. Names come from the
// neighbourhood Google Maps gives for the stops in each group.
export const areas = [
  { id: "campus", label: "TAR UMT Campus" },
  { id: "wangsa-maju", label: "Wangsa Maju" },
  { id: "desa-setapak", label: "Desa Setapak" },
  { id: "taman-melati", label: "Taman Melati" },
  { id: "danau-kota", label: "Danau Kota" },
  { id: "setapak", label: "Setapak" },
];


const list = [
  // Wangsa Maju
  { id: "wangsa-maju-s2", label: "Wangsa Maju Section 2", area: "wangsa-maju", image: wangsaMajuS2Photo },
  {
    id: "hospital-atm",
    label: "Hospital ATM Tuanku Mizan",
    area: "wangsa-maju",
    image: hospitalAtmPhoto,
    aliases: ["Hospital ATM Tunku Mizan"],
    place: { name: "Hospital Angkatan Tentera Tuanku Mizan", lat: 3.2098305, lng: 101.7382215 },
  },
  {
    id: "metroview",
    label: "Wangsa Metroview bus stop",
    area: "wangsa-maju",
    image: metroviewPhoto,
    aliases: ["Metroview bus stop", "Bus Stop Metroview", "Perhentian Bas Wangsa Metroview"],
    place: { name: "Wangsa Metroview", lat: 3.2041975, lng: 101.7361963 },
  },
  {
    id: "kem-wardieburn",
    label: "Kem Wardieburn",
    area: "wangsa-maju",
    place: { name: "Wardieburn Camp Masjid", lat: 3.2056611, lng: 101.7245176 },
  },

  // Desa Setapak
  {
    id: "lrt-wangsa-maju",
    label: "LRT Wangsa Maju",
    area: "desa-setapak",
    image: lrtWangsaMajuPhoto,
    aliases: ["LRT"],
    place: { name: "LRT Wangsa Maju station", lat: 3.2057122, lng: 101.7319628 },
  },
  {
    id: "tarvilla",
    label: "Tarvilla",
    area: "desa-setapak",
    place: { name: "Tar Villa Setapak", lat: 3.2082833, lng: 101.7292935 },
  },

  // Taman Melati
  { id: "melati-utama", label: "Melati Utama", area: "taman-melati" },
  { id: "junction-mu", label: "Junction MU", area: "taman-melati" },
  {
    id: "lrt-taman-melati",
    label: "Junction near LRT Taman Melati",
    area: "taman-melati",
    image: lrtTamanMelatiPhoto,
    aliases: ["LRT Taman Melati"],
    place: { name: "LRT Taman Melati station", lat: 3.2195559, lng: 101.7218958 },
  },
  {
    id: "pv9",
    label: "PV9",
    area: "taman-melati",
    place: { name: "PV 9 Residence", lat: 3.2179226, lng: 101.7251751 },
  },

  // Danau Kota
  {
    id: "dk-suites",
    label: "DK Suites Apartment",
    area: "danau-kota",
    image: dkSuitesPhoto,
    aliases: ["DK Suite Apartment", "DK Suites Apt", "DK Suite Apt"],
    place: { name: "Danau Kota Suite Apartments", lat: 3.2089163, lng: 101.7188186 },
  },
  {
    id: "pv10",
    label: "PV10",
    area: "danau-kota",
    image: pv10Photo,
    place: { name: "PV10 Platinum Lake Condo", lat: 3.2037347, lng: 101.7150454 },
  },
  {
    id: "pv12",
    label: "PV12 (Mydin)",
    area: "danau-kota",
    image: pv12Photo,
    aliases: ["PV12", "PV12 Mydin"],
    place: { name: "PV12 Platinum Lake Condominium", lat: 3.2064076, lng: 101.7171801 },
  },
  {
    id: "pv10-16",
    label: "PV10/12/13/15/16",
    area: "danau-kota",
    aliases: ["PV10/12/13/15/16"],
    place: { name: "PV15 Platinum Lake Condominium", lat: 3.2025011, lng: 101.7163989 },
  },
  {
    id: "pv128",
    label: "PV128",
    area: "danau-kota",
    image: pv128Photo,
    place: { name: "PV 128", lat: 3.2003577, lng: 101.7170966 },
  },
  {
    id: "colombia-hospital",
    label: "Columbia Asia Hospital",
    area: "danau-kota",
    aliases: ["Colombia Hospital", "Columbia Hospital", "Stop near Colombia Hospital"],
    place: { name: "Columbia Asia Hospital Setapak", lat: 3.2012916, lng: 101.7181943 },
  },
  {
    id: "setapak-central",
    label: "Setapak Central",
    area: "danau-kota",
    image: setapakCentralPhoto,
    place: { name: "KIPMall Setapak", lat: 3.2043282, lng: 101.7210854 },
  },
  {
    id: "near-setapak-central",
    label: "Stop near Setapak Central",
    area: "danau-kota",
    image: nearSetapakCentralPhoto,
    aliases: ["Stop before Setapak Central"],
  },
  {
    id: "the-nest",
    label: "The Nest",
    area: "danau-kota",
    place: { name: "The Nest Setapak", lat: 3.1989961, lng: 101.7142598 },
  },

  // Setapak
  {
    id: "pv18",
    label: "PV18",
    area: "setapak",
    place: { name: "PV18 Residence Setapak", lat: 3.203576, lng: 101.7131588 },
  },
  {
    id: "teratai",
    label: "Teratai Residency",
    area: "setapak",
    image: terataiPhoto,
    aliases: ["Teratai Residency Condo"],
    place: { name: "Residensi Teratai, Setapak", lat: 3.2006747, lng: 101.7114623 },
  },
  {
    id: "prima-setapak",
    label: "Prima Setapak",
    area: "setapak",
    place: { name: "Prima Setapak Condominium", lat: 3.1976328, lng: 101.7110315 },
  },
  {
    id: "whole-fruit-market",
    label: "Whole Fruit Market",
    area: "setapak",
    place: { name: "Whole Foods Express Setapak Genting Klang", lat: 3.1961915, lng: 101.71285 },
  },

  // On campus. From Campus buses start here, so these give exact departure times.
  // The CITC bus stops (1, 3, 4), Arena and the "TARUMT" stop are all on the
  // main campus within ~250 m of each other, so they are one stop here; East
  // Campus (Gate 7) is a separate gate ~600 m away and stays on its own.
  {
    id: "main-campus",
    label: "Main Campus (CITC & Arena)",
    area: "campus",
    campus: true,
    group: true,
    image: mainCampusPhoto,
    aliases: [
      "Bus Stop 1(CITC)",
      "Bus Stop 1/2(CITC)",
      "Bus Stop 1",
      "Bus Stop 3(CITC)",
      "Bus Stop 3",
      "Bus Stop 4(CITC)",
      "Bus Stop 4",
      "CITC",
      "Arena",
      "TARUMT",
    ],
    place: { name: "TAR UMT Cyber Centre (CITC)", lat: 3.2139482, lng: 101.7265786 },
  },
  {
    id: "east-campus",
    label: "East Campus (Gate 7)",
    area: "campus",
    image: eastCampusPhoto,
    campus: true,
    aliases: ["East Campus(Gate 7)", "East Campus", "Gate 7 TAR UMT", "Gate 7 East Campus"],
    place: { name: "TAR UMT East Campus Gate 7", lat: 3.2156889, lng: 101.7329539 },
  },
];

export const stops = list.map((stop) => ({ image: null, ...stop }));
