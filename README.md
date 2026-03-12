# MachineTrack — Industrial Asset Anomaly Dashboard

> A single-file web application for warehouse and industrial technicians to log, track, and analyse machinery faults in real time. Built with vanilla HTML, CSS, and JavaScript — no frameworks, no installation, no backend.

---

## Quick Start

No installation needed — just open the file:

- **Double-click** `MachineTrack-dashboard.html` in your file explorer, or
- In VS Code: right-click → **Open with Live Server**

Works in Chrome, Edge, and Firefox.

> All data is saved to `localStorage` automatically — your reports survive page refresh and browser restarts.

---

## What It Does

MachineTrack simulates the core fault-reporting workflow found in professional industrial asset management systems like **SAP Plant Maintenance (SAP PM)**. A technician fills in a structured form every time they observe a machine fault. The report is stored, displayed in a live table, and immediately reflected in four KPI summary cards and four analytics bar charts — all without a page reload.

The **Remaining Useful Life (RUL)** slider is inspired by **predictive maintenance** principles used in Industry 4.0, encouraging technicians to think about machine health beyond just the current fault.

---

## Features

| Feature | Description |
|---|---|
| **Anomaly Report Form** | 9 fields — Machine ID, Area, Problem, Action, Severity toggle, RUL slider, Technician, Downtime, Notify |
| **Form Validation** | Required fields checked on submit — inline error messages, no page reload |
| **Live Report Table** | Rows appear instantly on submit — colour-coded severity, RUL, and action badges |
| **Resolve / Delete** | Mark issues closed or remove them — table and counters update immediately |
| **Live Search** | Filters table by machine, problem, or technician as you type — matching text highlighted in cyan |
| **3 Dropdown Filters** | Filter by Functional Area, Severity Level, and Status — all combinable simultaneously |
| **KPI Cards** | Total Reports, High Severity count, Resolved count, Average RUL — live updated |
| **Analytics Bar Charts** | 4 mini bar charts: by Area, by Action, by Severity, by Top Technician |
| **Export to CSV** | Downloads full report log as a dated `.csv` file — opens in Excel |
| **localStorage Persistence** | Data survives page refresh — no backend needed |
| **15 Seed Records** | Realistic pre-loaded demo data on first open |
| **Live Clock** | Real-time date and time in the header |

---

## How to Run

1. Download `MachineTrack-dashboard.html`
2. Open it in any modern browser:
   - **Double-click** from your file explorer, or
   - In VS Code: right-click → **Open with Live Server**
3. No Node.js, no npm, no internet connection required
4. Google Fonts loads from CDN — falls back gracefully if offline

---

## File Structure

Everything lives in a single `.html` file:

```
MachineTrack-dashboard.html
│
├── <head>              Google Fonts import
│
├── <style>             All CSS — dark industrial theme, layout, components
│
├── <body>
│   ├── <header>        Logo + live clock
│   ├── .kpi-bar        4 KPI summary cards
│   ├── <aside>         Sidebar form — 9 fields + submit button
│   └── <main>
│       ├── Toolbar     Search bar + 3 dropdown filters + Export + Clear All
│       ├── Analytics   4 mini horizontal bar charts
│       └── Table       Full report log with resolve/delete per row
│
└── <script>            All JavaScript — single block
    │
    ├── DATA & STATE
    │   ├── SEED_DATA           15 pre-loaded realistic records
    │   ├── reports[]           Main data array — single source of truth
    │   ├── selectedSeverity    Tracks active severity button
    │   └── reportCounter       Auto-incrementing report ID
    │
    ├── STARTUP
    │   ├── init()              Load from localStorage or seed data, boot app
    │   └── updateClock()       Live time/date — runs every second via setInterval
    │
    ├── FORM
    │   ├── updateRulDisplay()  Moves RUL bar and label on slider input
    │   ├── setSeverity()       Toggles Low / Medium / High buttons
    │   ├── showMsg()           Inline error / success message below form
    │   ├── validate()          Checks all required fields before submit
    │   ├── submitReport()      Builds report object, adds to array, updates UI
    │   └── resetForm()         Clears all fields after successful submit
    │
    ├── TABLE & FILTERS
    │   ├── applyFilters()      Combines search + 3 dropdowns with AND logic
    │   ├── renderTable()       Rebuilds table DOM from filtered data array
    │   └── boldMatch()         Wraps search matches in <mark> highlight tags
    │
    ├── REPORT ACTIONS
    │   ├── deleteReport()      Array.filter() to remove by ID
    │   ├── resolveReport()     Array.find() to flip status to resolved
    │   └── clearAll()          Empties array after confirm dialog
    │
    ├── KPI & ANALYTICS
    │   ├── updateKPIs()        filter() + reduce() → 4 live counter cards
    │   ├── updateAnalytics()   Calls countBy + renderStatBars for all 4 charts
    │   ├── countBy(key)        Groups data by any field, returns top 4 sorted
    │   └── renderStatBars()    Builds proportional bar chart HTML
    │
    └── UTILITIES
        ├── exportCSV()         Array.map() → Blob → browser file download
        ├── showToast()         Bottom-right notification, 3s auto-dismiss
        ├── escHtml()           Sanitises user input before DOM injection
        └── save()              JSON.stringify → localStorage
```

---

## JavaScript Concepts Used

| Concept | Where |
|---|---|
| DOM Manipulation | `renderTable()`, `updateKPIs()`, `renderStatBars()` |
| Event Handling | `onclick`, `oninput`, `onchange` throughout |
| Objects | Each report stored as a 12-property JS object |
| Arrays | `reports[]` — central data store for all reports |
| `Array.filter()` | Search + filter logic in `applyFilters()`, counting in `updateKPIs()` |
| `Array.find()` | Locating a report by ID in `resolveReport()` |
| `Array.reduce()` | Summing RUL values for average calculation |
| `Array.map()` | CSV row generation, bar chart HTML in `renderStatBars()` |
| `Object.entries()` | Converting grouped data to sortable array in `countBy()` |
| Template Literals | Dynamic HTML row generation in `renderTable()` |
| Regular Expressions | Case-insensitive search highlighting in `boldMatch()` |
| localStorage API | Data persistence across sessions via `save()` and `init()` |
| `JSON.stringify/parse` | Serialising and restoring the reports array |
| `setInterval` | Live clock — ticks every 1000ms |
| `Blob` + `URL.createObjectURL` | In-browser CSV file download in `exportCSV()` |

---

## Line Count

| Language | Non-blank Lines |
|---|---|
| HTML | ~210 |
| CSS | ~505 |
| JavaScript (with comments) | ~454 |
| **HTML + JS Total** | **~664** |
| Full file | ~1,332 |

> Meets the assignment requirement of 500–700 combined HTML + JavaScript lines.

---

## Assignment Checklist

| Requirement | Status |
|---|---|
| HTML, CSS, and JavaScript | ✅ |
| Text fields and input handling | ✅ 9 form fields |
| Buttons and click events | ✅ Submit, Resolve, Delete, Severity toggles, Export, Clear All |
| Dynamic page content updates | ✅ Table, KPIs, analytics — no page reload |
| At least one interactive feature | ✅ Five distinct interactive features |
| DOM manipulation | ✅ `createElement`, `innerHTML`, `appendChild`, `style`, `textContent` |
| JavaScript event handling | ✅ `onclick`, `oninput`, `onchange` |
| Arrays and objects | ✅ `reports[]` array of 12-property objects |


---

## Design Decisions

- **Dark industrial theme** — matches the visual environment of a warehouse or factory control room, and mirrors the look of real industrial HMI (Human Machine Interface) dashboards
- **Red / Yellow / Green colour coding** — follows standard industrial alert conventions: red = critical, yellow = warning, green = healthy
- **RUL slider** — the Remaining Useful Life concept comes from predictive maintenance, a discipline central to Industry 4.0 that uses data to anticipate machine failure before it happens
- **SAP PM inspiration** — the report form structure (machine ID, functional area, fault description, required action, assigned technician) mirrors the fields in a SAP PM Notification, the industry-standard format for logging equipment faults in large manufacturing facilities

---

## Project Report

A full written project report accompanies this application covering:

- **Section 1** — Title, objective, target users, real-world context
- **Section 2** — All features documented with screenshots
- **Section 3** — Code snippets and explanations for 3 core features
- **Section 4** — Challenges, lessons learned, and future improvement ideas

---

*Built as a front-end web development assignment — single HTML file, zero dependencies, zero frameworks.*
