# TARUMT Bus Finder

A fast, mobile-friendly web app for checking TARUMT (formerly TAR UC / TARC) campus bus times for the Setapak, Kuala Lumpur campus. Pick your stops or your route and see the next bus, instead of digging through PDFs.

**Live:** https://tarumtbusfinder.online (www.tarumtbusfinder.online redirects here)

> **Disclaimer:** This is an unofficial student project, not run by or connected to TARUMT. Times are copied by hand and may be wrong. Always check important trips with the [official TARUMT bus schedule](https://www.tarc.edu.my/dsa/a/transportation/bus-schedule/).

## Features

### Two ways to search
- **Stations (default):** pick where you get on (From) and where you get off (To), like a ride-hailing app.
  - Once one end is picked, the other only lists stops a direct bus connects to.
  - A swap button flips the two ends.
  - Leave one end empty to see every bus at a single stop, from all routes and both directions.
  - Stops are grouped by area (Campus, Wangsa Maju, Desa Setapak, Taman Melati, Danau Kota…), with search and a photo of each stop.
  - Nearby bus stops can be grouped as one stop. The row then says which one to wait at ("Board at Bus Stop 4 (CITC)").
- **Schedule:** pick a route and see its full timetable, To Campus and From Campus together. Routes:
  - Wangsa Maju
  - Melati Utama
  - PV18 / Teratai Residency / GK
  - PV10 / 12 / 13 / 15 / 16

### Timetables
- **Automatic period:** the schedule period (normal semester, exam week, semester holiday…) is picked from today's date. There is no period dropdown.
- **Day tabs:** Mon–Thu, Friday and Saturday tabs, opening on today's. There are no buses on Sundays or public holidays.
- **Next bus:** a live "next bus" countdown. In Stations, buses that already left fold into "Show earlier buses".
- **Estimated stop times:** times after a bus's first stop are marked "est.". They come from typical Google Maps driving times (`src/data/legTimes.js`), adjusted for a bus.
- **PDF download:** download a route's timetable as `Bus Schedule.pdf`, generated on the device with jsPDF (English only).

### Map
- Tap a trip to open its route on an interactive Leaflet / OpenStreetMap map.
- Route lines follow the actual roads. The paths are generated ahead of time from OSRM, so the site makes no routing calls.
- Each stop pin has directions links that open Google Maps or Waze.

### Everything else
- **Languages:** English, Bahasa Melayu and 简体中文. The browser language is detected and the choice is remembered.
- **Light / dark mode:** follows the phone's setting until you choose one.
- **Remembers your last search:** the last route, stops and mode are restored on your next visit.
- **Stop links:** links like `#stop=pv12&to=east-campus` open straight on those stops, and the address bar updates as you pick, so a search can be bookmarked or shared.
- **Feedback:** a "Was this schedule correct?" check under each timetable, plus a "Give feedback" form. Reports are emailed through Web3Forms. "Yes" taps only add to an anonymous counter.
- **Sharing:** share buttons (WhatsApp, Telegram and more) and an anonymous visit counter.
- **Help:** a FAQ panel and a disclaimer popup.
- **Buy me a coffee:** a payment QR code for banking apps and Touch 'n Go, which can be saved to the phone's gallery for scanning.
- **Legal pages:** [Terms](public/terms.html), [Privacy](public/privacy.html) and [Credits](public/credits.html), each in all three languages.

## Tech stack

- [React 19](https://react.dev/) + [Vite](https://vite.dev/)
- [Leaflet](https://leafletjs.com/) / [react-leaflet](https://react-leaflet.js.org/) with OpenStreetMap tiles; road paths from [OSRM](https://project-osrm.org/)
- [jsPDF](https://github.com/parallax/jsPDF) for PDF downloads
- [Web3Forms](https://web3forms.com/) for feedback email; [Abacus](https://abacus.jasoncameron.dev/) for the anonymous counters
- [Oxlint](https://oxc.rs/) for linting
- Hosted on GitHub Pages (deployed with `gh-pages`) at a custom domain

There is no backend and no database. All schedule data lives in `src/data/`.

## Getting started

```bash
npm install
cp .env.example .env   # then add your Web3Forms key (free at web3forms.com)
npm run dev            # start the dev server
npm run build          # production build into dist/
npm run preview        # preview the production build
npm run lint           # run Oxlint
npm run deploy         # build and publish dist/ to the gh-pages branch
```

Without `VITE_WEB3FORMS_KEY`, everything works except sending feedback.

## Project structure

```
index.html                 # Page shell, SEO title/description, theme set before first paint
public/
├── CNAME                  # Custom domain for GitHub Pages (tarumtbusfinder.online)
├── terms.html, privacy.html, credits.html
├── legal.css, legal.js    # Shared style and language switcher for the legal pages
└── favicon.svg
scripts/
└── build-route-shapes.mjs # Fetches road paths from OSRM into src/data/routeShapes.json
src/
├── App.jsx                # Main page: search mode, stop/route state, saved choices, stop links
├── components/
│   ├── ModeToggle.jsx     # Stations / Schedule switch
│   ├── StopPicker.jsx     # Stop sheet with areas, search and photos
│   ├── StopResults.jsx    # Buses between two stops (or at one stop)
│   ├── RouteSelect.jsx    # Route dropdown
│   ├── ScheduleResults.jsx# Route timetable with day tabs, countdown and PDF download
│   ├── PeriodSelect.jsx   # Shows the period picked from today's date
│   ├── MapModal.jsx       # Route map, stop pins and directions
│   ├── ScheduleCheck.jsx  # "Was this schedule correct?"
│   ├── FeedbackButton.jsx, HelpButton.jsx, Disclaimer.jsx, EtaInfo.jsx, RouteTypeInfo.jsx
│   ├── ShareButtons.jsx, CoffeeButton.jsx
│   ├── LanguageToggle.jsx, ThemeToggle.jsx
│   └── Icons.jsx
├── data/
│   ├── periods.js         # Schedule periods and the dates they cover
│   ├── schedules.js       # The actual bus times, per period / route / direction / day
│   ├── routes.js          # Routes and their stop lists
│   ├── stops.js           # Stops for the Stations view: names, aliases, areas, photos
│   ├── locations.js       # Map coordinates of every stop
│   ├── legTimes.js        # Driving time between stops, for "est." times
│   └── routeShapes.json   # Generated road paths (do not edit by hand)
├── utils/
│   ├── stopIndex.js       # Turns timetables into per-stop bus lists and estimates
│   ├── today.js           # Picks today's period, parses times
│   ├── schedulePdf.js     # PDF generation
│   ├── feedback.js, visitCount.js, theme.js, routeLegs.js
├── context/LanguageContext.jsx
├── i18n/translations.js   # All UI text and the FAQ in EN / BM / 中文
├── assets/                # Logo, hero image, coffee QR, stops/*.webp photos
└── styles/
```

## Updating the schedule

When TARUMT releases a new schedule PDF:

1. **`src/data/periods.js`:** add a new period with a new, unique `id` and its dates (a date range, or a list of exact dates). Never reuse an old id.
2. **`src/data/schedules.js`:** add the times under that period id, per route, direction (`toCampus` / `fromCampus`) and day (`monThu` / `friday` / `saturday`). Type times exactly as in the PDF (`"7:10 AM"`). A route note such as `"A > B > C"` sets the stop order for the times below it.
3. **New stop names:** the dev console warns about any name it doesn't recognise. Add it to `aliases` in `src/data/stops.js`, or add a new stop. Give a new stop coordinates in `src/data/locations.js`.
4. **New or moved stops:** run `node scripts/build-route-shapes.mjs` so the map follows the roads. Add the stop's driving times to `legTimes.js` to get "est." times there.
5. Update "Last updated" in the footer (`src/App.jsx`), then build and deploy.

## Deployment

`npm run deploy` builds the site and pushes `dist/` to the `gh-pages` branch. GitHub Pages serves it at **tarumtbusfinder.online**, the domain set in `public/CNAME`. `www.tarumtbusfinder.online` redirects to it. Vite's `base` is `/` because the site is served from the domain root.

## Contact

Designed by Joshua Lau. Report issues or suggestions with "Give feedback" on the site, or email **joshuahaojie@gmail.com**.
