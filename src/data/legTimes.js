// src/data/legTimes.js
//
// Typical driving time, in seconds, between consecutive stops, from Google
// Maps (via the Apify "Google Maps Directions, Traffic & Distance Matrix"
// actor, rastriq/google-maps-directions-traffic). Looked up once on
// 28 Nov 2026 for a Monday (7 Dec 2026) at four times of day, with Google's
// predicted traffic. Used to estimate when a bus reaches each stop.
//
// Keys match routeShapes.json: "lat,lng|lat,lng" of the two stops (see
// utils/routeLegs.js). A leg that isn't listed (a new or moved stop) simply
// gets no estimate until this file is updated.
//
// Values: [07:45, 12:30, 17:30, 20:30] departures.

export const slots = ["07:45", "12:30", "17:30", "20:30"];

export const legTimes = {
  "3.209014,101.732233|3.209188,101.737983": [180, 180, 180, 180], // Wangsa Maju Section 2 > Hospital ATM Tuanku Mizan
  "3.209188,101.737983|3.205532,101.735774": [120, 120, 120, 120], // Hospital ATM Tuanku Mizan > Wangsa Metroview bus stop
  "3.205532,101.735774|3.205656,101.731940": [420, 420, 480, 420], // Wangsa Metroview bus stop > LRT Wangsa Maju
  "3.205656,101.731940|3.207870,101.729148": [360, 360, 360, 360], // LRT Wangsa Maju > Tarvilla
  "3.207870,101.729148|3.216489,101.732347": [540, 480, 540, 480], // Tarvilla > East Campus(Gate 7)
  "3.215366,101.729204|3.207870,101.729148": [360, 360, 420, 360], // Arena > Tarvilla
  "3.207870,101.729148|3.205656,101.731940": [120, 60, 120, 120], // Tarvilla > LRT Wangsa Maju
  "3.205656,101.731940|3.209188,101.737983": [240, 180, 240, 240], // LRT Wangsa Maju > Hospital ATM Tuanku Mizan
  "3.205656,101.731940|3.216489,101.732347": [420, 420, 480, 420], // LRT Wangsa Maju > East Campus(Gate 7)
  "3.216489,101.732347|3.215366,101.729204": [120, 120, 120, 120], // East Campus(Gate 7) > Arena
  "3.203351,101.713047|3.200714,101.711265": [240, 240, 240, 240], // PV18 > Teratai Residency
  "3.200714,101.711265|3.197395,101.710796": [180, 180, 180, 180], // Teratai Residency > Prima Setapak
  "3.197395,101.710796|3.199101,101.716078": [180, 180, 180, 180], // Prima Setapak > The Nest
  "3.199101,101.716078|3.204864,101.720975": [180, 180, 180, 180], // The Nest > Setapak Central
  "3.204864,101.720975|3.216489,101.732347": [480, 480, 540, 480], // Setapak Central > East Campus(Gate 7)
  "3.216489,101.732347|3.214599,101.727130": [360, 360, 360, 360], // East Campus(Gate 7) > Bus Stop 4(CITC)
  "3.214599,101.727130|3.208658,101.719944": [300, 300, 360, 300], // Bus Stop 4(CITC) > DK Suites Apartment
  "3.208658,101.719944|3.206812,101.717404": [120, 120, 120, 120], // DK Suites Apartment > PV12
  "3.206812,101.717404|3.203351,101.713047": [180, 180, 180, 180], // PV12 > PV18
  "3.222680,101.731501|3.222778,101.727185": [180, 180, 180, 180], // Melati Utama > Junction MU
  "3.222778,101.727185|3.208658,101.719944": [360, 300, 360, 360], // Junction MU > DK Suites Apartment
  "3.208658,101.719944|3.204468,101.715763": [180, 180, 180, 180], // DK Suites Apartment > PV10
  "3.204468,101.715763|3.216489,101.732347": [540, 540, 600, 540], // PV10 > East Campus(Gate 7)
  "3.214433,101.727140|3.214125,101.727127": [60, 60, 60, 60], // Bus Stop 3(CITC) > Bus Stop 1(CITC)
  "3.214125,101.727127|3.222680,101.731501": [360, 360, 420, 360], // Bus Stop 1(CITC) > Melati Utama
  "3.206812,101.717404|3.204468,101.715763": [60, 60, 60, 60], // PV12 > PV10
  "3.216489,101.732347|3.214433,101.727140": [360, 360, 360, 360], // East Campus(Gate 7) > Bus Stop 3(CITC)
  "3.214433,101.727140|3.222680,101.731501": [360, 360, 420, 360], // Bus Stop 3(CITC) > Melati Utama
  "3.222680,101.731501|3.219745,101.723424": [240, 240, 240, 240], // Melati Utama > Junction near LRT Taman Melati
  "3.219745,101.723424|3.217682,101.725266": [120, 120, 120, 120], // Junction near LRT Taman Melati > PV9
  "3.217682,101.725266|3.208658,101.719944": [300, 300, 360, 360], // PV9 > DK Suites Apartment
  "3.204468,101.715763|3.214916,101.728359": [480, 480, 480, 420], // PV10 > TARUMT
  "3.214599,101.727130|3.214433,101.727140": [60, 60, 60, 60], // Bus Stop 4(CITC) > Bus Stop 3(CITC)
  "3.222778,101.727185|3.206812,101.717404": [420, 420, 480, 420], // Junction MU > PV12 Mydin
  "3.199101,101.716078|3.201261,101.717928": [60, 60, 60, 60], // The Nest > PV128
  "3.201261,101.717928|3.202404,101.720457": [60, 60, 120, 60], // PV128 > Stop near Setapak Central
  "3.202404,101.720457|3.216489,101.732347": [420, 420, 480, 420], // Stop near Setapak Central > East Campus(Gate 7)
  "3.197395,101.710796|3.196370,101.713136": [120, 120, 120, 120], // Prima Setapak > Whole Fruit Market
  "3.196370,101.713136|3.204864,101.720975": [180, 240, 240, 240], // Whole Fruit Market > Setapak Central
  "3.214599,101.727130|3.217682,101.725266": [240, 240, 240, 240], // Bus Stop 4(CITC) > PV9
  "3.199101,101.716078|3.200945,101.718459": [60, 60, 60, 60], // The Nest > Stop near Colombia Hospital
  "3.200945,101.718459|3.204864,101.720975": [120, 120, 180, 120], // Stop near Colombia Hospital > Setapak Central
  "3.200945,101.718459|3.214916,101.728359": [360, 360, 420, 360], // Stop near Colombia Hospital > TARUMT
  "3.214599,101.727130|3.214125,101.727127": [60, 60, 60, 60], // Bus Stop 4(CITC) > Bus Stop 1(CITC)
  "3.214125,101.727127|3.217682,101.725266": [240, 240, 240, 240], // Bus Stop 1(CITC) > PV9
  "3.217682,101.725266|3.206812,101.717404": [360, 420, 420, 420], // PV9 > PV12 Mydin
  "3.204468,101.715763|3.204864,101.720975": [240, 240, 240, 240], // PV10 > Setapak Central
  "3.204468,101.715763|3.200945,101.718459": [120, 120, 120, 180], // PV10 > Columbia Hospital
  "3.204864,101.720975|3.206073,101.725324": [240, 240, 240, 240], // Setapak Central > Kem Wardieburn
  "3.206073,101.725324|3.216489,101.732347": [300, 300, 300, 300], // Kem Wardieburn > East Campus(Gate 7)
  "3.214125,101.727127|3.204864,101.720975": [420, 420, 420, 360], // Bus Stop 1(CITC) > Setapak Central
  "3.204864,101.720975|3.206812,101.717404": [120, 120, 120, 120], // Setapak Central > PV12
  "3.216489,101.732347|3.214125,101.727127": [360, 360, 360, 360], // East Campus(Gate 7) > Bus Stop 1/2(CITC)
  "3.214125,101.727127|3.208658,101.719944": [300, 300, 360, 300], // Bus Stop 1(CITC) > DK Suites Apartment
  "3.204468,101.715763|3.202404,101.720457": [180, 180, 180, 180], // PV10 > Stop near Setapak Central
  "3.222778,101.727185|3.204864,101.720975": [540, 540, 600, 540], // Junction MU > Setapak Central
  "3.204864,101.720975|3.202501,101.716399": [360, 420, 420, 420], // Setapak Central > PV10/12/13/15/16
  "3.202501,101.716399|3.202404,101.720457": [180, 180, 180, 180], // PV10/12/13/15/16 > Stop near Setapak Central
};
