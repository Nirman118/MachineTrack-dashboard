
  /*
   * MachineTrack — Industrial Asset Anomaly Dashboard
   * --------------------------------------------------
   * This script handles everything: storing reports, rendering
   * the table, filtering, validation, and updating the KPI cards.
   * All data lives in a simple JavaScript array called `reports`.
   * localStorage is used so data survives a page refresh.
   */


  // -----------------------------------------------------------
  // SEED DATA — 15 pre-loaded historical records
  // These are shown on first load so the dashboard isn't empty.
  // Each record is a plain JS object with 12 fields.
  // -----------------------------------------------------------
  const SEED_DATA = [
    { id:1,  machine:'CNC-Mill-01',     area:'Production Line',    problem:'Spindle overheating after 2h continuous operation. Temp sensor reading 94°C — threshold is 80°C.',    action:'repair',     severity:'high',   rul:18, downtime:'6',  tech:'A. Fischer',   notify:'Plant Manager, Safety Lead',    status:'open',     timestamp:'05/03/2026, 07:14:22' },
    { id:2,  machine:'Conveyor-B2',     area:'Warehouse Storage',  problem:'Belt tension misaligned on left side — packages drifting off-center by ~5 cm per metre.',             action:'repair',     severity:'medium', rul:52, downtime:'2',  tech:'J. Martinez',  notify:'Warehouse Supervisor',          status:'resolved', timestamp:'05/03/2026, 09:32:05' },
    { id:3,  machine:'Forklift-F04',    area:'Loading Dock',       problem:'Hydraulic fluid leak under lift arm. Small puddle observed on floor after every cycle.',               action:'replace',    severity:'high',   rul:12, downtime:'8',  tech:'R. Kowalski',  notify:'Fleet Manager, Safety Officer', status:'open',     timestamp:'05/03/2026, 11:47:58' },
    { id:4,  machine:'HVAC-Unit-3',     area:'HVAC / Utilities',   problem:'Compressor cycling on/off every 4 min. Suspected refrigerant low or faulty pressure switch.',         action:'inspection', severity:'medium', rul:45, downtime:'3',  tech:'L. Bauer',     notify:'Facilities Team',               status:'open',     timestamp:'06/03/2026, 08:05:11' },
    { id:5,  machine:'Press-P07',       area:'Production Line',    problem:'Hydraulic pressure dropping from 220 bar to 185 bar mid-cycle during stamping operation.',            action:'repair',     severity:'high',   rul:22, downtime:'10', tech:'A. Fischer',   notify:'Production Manager',            status:'open',     timestamp:'06/03/2026, 10:19:44' },
    { id:6,  machine:'Robot-Arm-R2',    area:'Assembly Zone',      problem:'Axis 3 joint showing 0.3mm positional drift after calibration reset. Weld seams off-spec.',           action:'inspection', severity:'medium', rul:67, downtime:'4',  tech:'S. Patel',     notify:'QA Team, Line Supervisor',      status:'resolved', timestamp:'06/03/2026, 13:28:37' },
    { id:7,  machine:'AGV-Cart-09',     area:'Warehouse Storage',  problem:'Navigation laser sensor intermittently losing floor marker track — cart halting mid-route.',          action:'replace',    severity:'medium', rul:38, downtime:'3',  tech:'J. Martinez',  notify:'Logistics Supervisor',          status:'open',     timestamp:'07/03/2026, 07:55:02' },
    { id:8,  machine:'Compressor-C1',   area:'Production Line',    problem:'Abnormal vibration at 1450 RPM, noise exceeds 85 dB. Bearing wear suspected — metal shavings in oil.',action:'replace',    severity:'high',   rul:8,  downtime:'12', tech:'R. Kowalski',  notify:'Maintenance Manager',           status:'open',     timestamp:'07/03/2026, 09:03:16' },
    { id:9,  machine:'Packaging-M3',    area:'Packaging Unit',     problem:'Label applicator head misfeeding every 15–20 cycles. Labels creasing on top-right corner.',           action:'repair',     severity:'low',    rul:71, downtime:'1',  tech:'T. Nguyen',    notify:'Packaging Supervisor',          status:'resolved', timestamp:'07/03/2026, 11:40:29' },
    { id:10, machine:'Motor-Drive-M6',  area:'Electrical Systems', problem:'VFD drive throwing fault E-08 (overcurrent). Motor drawing 12A versus rated 9A continuously.',       action:'inspection', severity:'high',   rul:15, downtime:'7',  tech:'L. Bauer',     notify:'Electrical Engineer',           status:'open',     timestamp:'07/03/2026, 14:22:51' },
    { id:11, machine:'Lathe-CX-02',     area:'Production Line',    problem:'Tool changer carousel sticking on position 6. Manual push needed each cycle — cycle time +40s.',      action:'repair',     severity:'medium', rul:55, downtime:'2',  tech:'A. Fischer',   notify:'Production Supervisor',         status:'resolved', timestamp:'08/03/2026, 08:11:05' },
    { id:12, machine:'Pump-P11',        area:'HVAC / Utilities',   problem:'Water pump pressure fluctuating ±15 PSI. Zone 2 flow rate inconsistent — cooling insufficient.',     action:'monitor',    severity:'low',    rul:82, downtime:'—',  tech:'S. Patel',     notify:'Facilities Team',               status:'open',     timestamp:'08/03/2026, 10:36:48' },
    { id:13, machine:'Welder-W03',      area:'Assembly Zone',      problem:'Arc instability during MIG welding at 180A. Spatter increased by ~40%. Wire feed suspected.',        action:'inspection', severity:'medium', rul:44, downtime:'3',  tech:'T. Nguyen',    notify:'QA Lead, Weld Supervisor',      status:'open',     timestamp:'08/03/2026, 13:05:33' },
    { id:14, machine:'Safety-Gate-S2',  area:'Safety Systems',     problem:'Emergency stop interlock switch failing to reset correctly after activation — safety risk.',          action:'replace',    severity:'high',   rul:10, downtime:'5',  tech:'R. Kowalski',  notify:'Safety Officer, Manager',       status:'open',     timestamp:'08/03/2026, 15:50:17' },
    { id:15, machine:'Conveyor-A1',     area:'Packaging Unit',     problem:'Drive roller bearing emitting grinding noise at belt speed above 0.8 m/s. Vibration detectable.',    action:'replace',    severity:'medium', rul:29, downtime:'4',  tech:'J. Martinez',  notify:'Packaging Team',                status:'resolved', timestamp:'09/03/2026, 07:28:44' }
  ];


  // -----------------------------------------------------------
  // GLOBAL STATE
  // `reports` is the main data array — everything reads from here.
  // `selectedSeverity` tracks which severity button is active.
  // `reportCounter` gives each new report a unique ID.
  // -----------------------------------------------------------
  const STORAGE_KEY = 'machinetrack-v3'; // key used for localStorage
  let reports = [];
  let selectedSeverity = '';
  let reportCounter = 0;


  // -----------------------------------------------------------
  // init()
  // Runs once when the page loads. Checks if we have saved data
  // in localStorage — if yes, load it. If not, use the seed data.
  // Then kick off the clock, render everything, and we're live.
  // -----------------------------------------------------------
  function init() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      // returning user — restore their previous session
      try {
        reports = JSON.parse(saved);
        reportCounter = reports.length ? Math.max(...reports.map(r => r.id)) : 0;
      } catch (e) {
        // corrupted storage — fall back to seed data
        console.warn('Failed to parse stored reports, resetting to seed data:', e);
        reports = null;
      }
    }
    if (!saved || !reports) {
      // first time opening — load the demo history
      reports = SEED_DATA.map(r => Object.assign({}, r)); // shallow copy so we don't mutate SEED_DATA
      reportCounter = 15;
      save();
    }

    // wire up all static event listeners here so the HTML stays free of inline handlers
    document.getElementById('f-rul').addEventListener('input', function () { updateRulDisplay(this.value); });
    document.querySelectorAll('.sev-btn').forEach(btn => {
      btn.addEventListener('click', function () { setSeverity(this); });
    });
    document.getElementById('btn-submit').addEventListener('click', submitReport);
    document.getElementById('search-box').addEventListener('input', applyFilters);
    document.getElementById('filter-area').addEventListener('change', applyFilters);
    document.getElementById('filter-sev').addEventListener('change', applyFilters);
    document.getElementById('filter-status').addEventListener('change', applyFilters);
    document.getElementById('btn-export').addEventListener('click', exportCSV);
    document.getElementById('btn-clear').addEventListener('click', clearAll);

    // event delegation for dynamically-created resolve / delete buttons in the table
    document.getElementById('reports-body').addEventListener('click', function (e) {
      const btn = e.target.closest('button');
      if (!btn) return;
      const id = parseInt(btn.dataset.reportId, 10);
      if (!id) return;
      if (btn.classList.contains('resolve-btn')) resolveReport(id);
      else if (btn.classList.contains('delete-btn')) deleteReport(id);
    });

    updateClock();
    setInterval(updateClock, 1000); // tick every second
    updateRulDisplay(75);           // set RUL bar to default position
    applyFilters();                 // render the table
    updateKPIs();                   // fill in the top counter cards
    updateAnalytics();              // draw the mini bar charts
  }


  // -----------------------------------------------------------
  // updateClock()
  // Called every second via setInterval. Grabs current time and
  // date and injects them into the header elements.
  // -----------------------------------------------------------
  function updateClock() {
    const now = new Date();
    document.getElementById('live-clock').textContent = now.toLocaleTimeString('en-GB');
    document.getElementById('live-date').textContent =
      now.toLocaleDateString('en-GB', { day:'2-digit', month:'short', year:'numeric' }).toUpperCase();
  }


  // -----------------------------------------------------------
  // updateRulDisplay(val)
  // Fired by the range slider's oninput event.
  // Moves the coloured bar and updates the % label.
  // Colour changes based on how critical the RUL value is:
  //   < 25% = red (critical), < 55% = yellow (warning), else green
  // -----------------------------------------------------------
  function updateRulDisplay(val) {
    document.getElementById('rul-bar').style.width = val + '%';
    const label = document.getElementById('rul-label');
    label.textContent = val + '%';
    const n = parseInt(val);
    if (n < 25)      label.style.color = 'var(--danger)'; // red — needs immediate attention
    else if (n < 55) label.style.color = 'var(--warn)';   // yellow — keep an eye on it
    else             label.style.color = 'var(--accent3)'; // green — healthy
  }


  // -----------------------------------------------------------
  // setSeverity(btn)
  // Handles the Low / Medium / High toggle buttons.
  // First resets all buttons to default, then marks the clicked
  // one as active and stores the value in selectedSeverity.
  // -----------------------------------------------------------
  function setSeverity(btn) {
    // validate against allowlist — ignore any tampered data-sev values
    const VALID_SEVERITIES = ['low', 'medium', 'high'];
    const sev = btn.dataset.sev;
    if (!VALID_SEVERITIES.includes(sev)) return;
    // clear active state from all severity buttons first
    document.querySelectorAll('.sev-btn').forEach(b => { b.className = 'sev-btn'; });
    selectedSeverity = sev; // read the data-sev attribute from the HTML
    btn.classList.add('active-' + selectedSeverity); // e.g. adds 'active-high'
  }


  // -----------------------------------------------------------
  // showMsg(msg, isError)
  // Shows a small inline message below the submit button.
  // Red for errors, green for success. Success messages auto-clear.
  // -----------------------------------------------------------
  function showMsg(msg, isError) {
    const el = document.getElementById('val-msg');
    el.textContent = msg;
    el.style.color = isError ? 'var(--danger)' : 'var(--accent3)';
    // auto-clear success messages after 3 seconds
    if (!isError) setTimeout(() => { el.textContent = ''; }, 3000);
  }


  // -----------------------------------------------------------
  // validate()
  // Checks all required fields before allowing a report to be
  // submitted. Returns true only if everything looks good.
  // Stops at the first missing field and shows an error message.
  // -----------------------------------------------------------
  function validate() {
    const machine = document.getElementById('f-machine').value.trim();
    const area    = document.getElementById('f-area').value;
    const problem = document.getElementById('f-problem').value.trim();
    const action  = document.getElementById('f-action').value;
    const tech    = document.getElementById('f-tech').value.trim();

    if (!machine)          { showMsg('⚠ Machine ID is required.', true);           return false; }
    if (!area)             { showMsg('⚠ Functional area is required.', true);      return false; }
    if (!problem)          { showMsg('⚠ Problem description is required.', true);  return false; }
    if (!action)           { showMsg('⚠ Required action must be selected.', true); return false; }
    if (!selectedSeverity) { showMsg('⚠ Severity level must be selected.', true);  return false; }
    if (!tech)             { showMsg('⚠ Technician name is required.', true);      return false; }

    return true; // all good — proceed with submit
  }


  // -----------------------------------------------------------
  // submitReport()
  // Triggered by the "LOG ANOMALY REPORT" button.
  // Validates the form, builds a new report object, adds it to
  // the top of the reports array, saves to localStorage, and
  // refreshes the table + KPIs + analytics.
  // -----------------------------------------------------------
  function submitReport() {
    if (!validate()) return; // stop here if form has errors

    reportCounter++; // increment ID counter before creating the report

    const now = new Date();

    // build the report object from all form values
    const report = {
      id:        reportCounter,
      machine:   document.getElementById('f-machine').value.trim(),
      area:      document.getElementById('f-area').value,
      problem:   document.getElementById('f-problem').value.trim(),
      action:    document.getElementById('f-action').value,
      severity:  selectedSeverity,
      rul:       parseInt(document.getElementById('f-rul').value),
      downtime:  document.getElementById('f-downtime').value || '—', // default to dash if empty
      tech:      document.getElementById('f-tech').value.trim(),
      notify:    document.getElementById('f-notify').value.trim() || '—',
      status:    'open',      // all new reports start as open
      timestamp: now.toLocaleString('en-GB')
    };

    reports.unshift(report); // add to front so newest shows at top of table
    save();
    applyFilters();   // re-render table respecting current filters
    updateKPIs();     // update the counter cards
    updateAnalytics(); // refresh bar charts
    resetForm();
    showMsg('✔ Report logged successfully.', false);
    showToast('Anomaly report #' + report.id + ' logged!', false);
  }

  // -----------------------------------------------------------
  // resetForm()
  // Clears all form fields after a successful submission so the
  // technician is ready to log the next report right away.
  // Also resets the RUL slider and severity button back to default.
  // -----------------------------------------------------------
  function resetForm() {
    // clear all text inputs and selects in one loop
    ['f-machine','f-area','f-problem','f-action','f-tech','f-downtime','f-notify']
      .forEach(id => { document.getElementById(id).value = ''; });
    document.getElementById('f-rul').value = 75; // reset slider to 75%
    updateRulDisplay(75);
    document.querySelectorAll('.sev-btn').forEach(b => { b.className = 'sev-btn'; }); // deactivate all
    selectedSeverity = ''; // clear the stored severity value too
  }


  // -----------------------------------------------------------
  // applyFilters()
  // The main filter engine. Reads the search box and all three
  // dropdown filters, then runs Array.filter() on the reports
  // array with all conditions combined using AND logic.
  // Called on every keystroke in the search box and every
  // dropdown change — results update instantly.
  // -----------------------------------------------------------
  function applyFilters() {
    const query  = document.getElementById('search-box').value.trim().toLowerCase();
    const area   = document.getElementById('filter-area').value;
    const sev    = document.getElementById('filter-sev').value;
    const status = document.getElementById('filter-status').value;

    const filtered = reports.filter(r => {
      // search across machine name, problem text, and technician name
      const matchSearch = !query ||
        r.machine.toLowerCase().includes(query) ||
        r.problem.toLowerCase().includes(query) ||
        r.tech.toLowerCase().includes(query);

      // dropdown filters — empty string means "show all"
      const matchArea   = !area   || r.area === area;
      const matchSev    = !sev    || r.severity === sev;
      const matchStatus = !status || r.status === status;

      // report must pass ALL active filters to be shown
      return matchSearch && matchArea && matchSev && matchStatus;
    });

    renderTable(filtered, query); // pass query so we can highlight matches
  }


  // -----------------------------------------------------------
  // renderTable(data, highlight)
  // Takes a filtered array of reports and builds the HTML table
  // rows dynamically using DOM manipulation.
  // `highlight` is the search term — used to wrap matching text
  // in a <mark> tag so it appears highlighted in cyan.
  // -----------------------------------------------------------
  function renderTable(data, highlight) {
    const tbody = document.getElementById('reports-body');
    const table = document.getElementById('reports-table');
    const empty = document.getElementById('empty-state');

    tbody.innerHTML = ''; // wipe existing rows before re-drawing

    // show the empty state message if nothing matches
    if (!data.length) {
      table.style.display = 'none';
      empty.style.display = 'block';
      return;
    }

    table.style.display = 'table';
    empty.style.display = 'none';

    // lookup maps so we don't repeat if/else chains inside the loop
    const aClass = { repair:'action-repair', replace:'action-replace', inspection:'action-inspection', monitor:'action-monitor' };
    const aLabel = { repair:'Repair', replace:'Replace', inspection:'Inspection', monitor:'Monitor' };
    // validate action against known-good values; fall back to 'Unknown' for unexpected input
    const VALID_ACTIONS = ['repair', 'replace', 'inspection', 'monitor'];

    data.forEach((r, idx) => {
      // coerce id to a safe integer so it can never carry code into onclick
      const safeId = parseInt(r.id, 10) || 0;

      // decide RUL colour class based on percentage (derived locally — always safe)
      const rulVal  = parseInt(r.rul, 10);
      const rulClass = rulVal < 25 ? 'critical' : rulVal < 55 ? 'warning' : 'ok';

      const safeAction  = VALID_ACTIONS.includes(r.action) ? r.action : null;
      const VALID_SEV    = ['low', 'medium', 'high'];
      const safeSev      = VALID_SEV.includes(r.severity) ? r.severity : 'low';
      const safeStatus   = r.status === 'resolved' ? 'resolved' : 'open';
      const statusLabel  = safeStatus === 'open' ? '● OPEN' : '✔ RESOLVED';

      const tr = document.createElement('tr');
      tr.style.animationDelay = (idx * 0.035) + 's'; // stagger row fade-in animation

      // apply search highlight to machine name and problem text if there's a query
      const machineTxt = highlight ? boldMatch(escHtml(r.machine), highlight) : escHtml(r.machine);
      const problemTxt = highlight ? boldMatch(escHtml(r.problem), highlight) : escHtml(r.problem);

      // build the full row HTML using template literals
      // every field from storage is passed through escHtml() before injection
      tr.innerHTML =
        `<td style="font-family:var(--font-mono);font-size:0.75rem;color:var(--muted);font-weight:600;">#${safeId}</td>` +
        `<td><div class="machine-name">${machineTxt}</div></td>` +
        `<td>${escHtml(r.area)}</td>` +
        `<td style="max-width:200px;color:#b8cce0;">${problemTxt}</td>` +
        `<td><span class="action-badge ${safeAction ? aClass[safeAction] : ''}">${safeAction ? aLabel[safeAction] : 'Unknown'}</span></td>` +
        `<td><span class="badge badge-${safeSev}">${safeSev}</span></td>` +
        `<td><span class="rul-cell ${rulClass}">${escHtml(String(rulVal))}%</span></td>` +
        `<td style="font-family:var(--font-mono);font-size:0.8rem;font-weight:600;">${escHtml(String(r.downtime))}h</td>` +
        `<td>${escHtml(r.tech)}</td>` +
        `<td style="color:var(--muted);font-size:0.8rem;">${escHtml(r.notify)}</td>` +
        `<td><span class="status-cell status-${safeStatus}">${statusLabel}</span></td>` +
        `<td style="font-family:var(--font-mono);font-size:0.7rem;color:var(--muted);white-space:nowrap;">${escHtml(r.timestamp)}</td>` +
        `<td style="white-space:nowrap;">` +
          // data-report-id is used by the delegated event listener on reports-body
          (safeStatus==='open' ? `<button class="resolve-btn" data-report-id="${safeId}">✔ Resolve</button>` : '') +
          `<button class="delete-btn" data-report-id="${safeId}">✕</button></td>`;

      tbody.appendChild(tr);
    });
  }


  // -----------------------------------------------------------
  // boldMatch(text, query)
  // Wraps any occurrence of `query` inside `text` with a <mark>
  // tag. Uses a RegExp so it's case-insensitive.
  // The special characters escape prevents regex crashes if the
  // user types something like "(" or "." in the search box.
  // -----------------------------------------------------------
  function boldMatch(text, query) {
    if (!query) return text;
    // escape any regex special characters in the search term
    const re = new RegExp('(' + query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'gi');
    return text.replace(re, '<mark class="search-highlight">$1</mark>');
  }


  // -----------------------------------------------------------
  // deleteReport(id)
  // Removes a report permanently using Array.filter().
  // Creates a new array that excludes the matching ID, then
  // saves and re-renders everything.
  // -----------------------------------------------------------
  function deleteReport(id) {
    reports = reports.filter(r => r.id !== id); // keep everything except this ID
    save();
    applyFilters();
    updateKPIs();
    updateAnalytics();
    showToast('Report #' + id + ' deleted.', false);
  }


  // -----------------------------------------------------------
  // resolveReport(id)
  // Finds a report by ID using Array.find() and flips its
  // status to 'resolved'. The row stays in the log but the
  // status badge and resolve button update accordingly.
  // -----------------------------------------------------------
  function resolveReport(id) {
    const r = reports.find(r => r.id === id); // locate the specific report object
    if (r) { r.status = 'resolved'; }         // mutate it directly in the array
    save();
    applyFilters();
    updateKPIs();
    updateAnalytics();
    showToast('Report #' + id + ' marked as resolved ✔', false);
  }


  // -----------------------------------------------------------
  // clearAll()
  // Wipes every report after a confirmation prompt.
  // Resets the counter too so IDs start fresh from 1 again.
  // -----------------------------------------------------------
  function clearAll() {
    if (!reports.length) return; // nothing to clear
    if (!confirm('Clear all reports? This cannot be undone.')) return; // browser confirm dialog
    reports = [];
    reportCounter = 0;
    save();
    applyFilters();
    updateKPIs();
    updateAnalytics();
    showToast('All reports cleared.', false);
  }


  // -----------------------------------------------------------
  // updateKPIs()
  // Recalculates and updates the 4 summary cards at the top.
  // Uses Array.filter() for counts and Array.reduce() to sum
  // up all RUL values for the average calculation.
  // -----------------------------------------------------------
  function updateKPIs() {
    const total   = reports.length;
    const highSev = reports.filter(r => r.severity === 'high').length;
    const resolved = reports.filter(r => r.status === 'resolved').length;

    // sum all RUL values then divide — only if there are reports
    const avgRul = total
      ? Math.round(reports.reduce((sum, r) => sum + r.rul, 0) / total)
      : null;

    // inject values into the DOM
    document.getElementById('kpi-total').textContent    = total;
    document.getElementById('kpi-high').textContent     = highSev;
    document.getElementById('kpi-resolved').textContent = resolved;
    document.getElementById('kpi-rul').textContent      = avgRul !== null ? avgRul + '%' : '—';
  }


  // -----------------------------------------------------------
  // updateAnalytics()
  // Triggers all 4 mini bar charts to redraw.
  // Each chart gets its own countBy() result and accent colour.
  // -----------------------------------------------------------
  function updateAnalytics() {
    renderStatBars('stat-area',     countBy('area'),     '#00d4ff');
    renderStatBars('stat-action',   countBy('action'),   '#ff6b35');
    renderStatBars('stat-severity', countBy('severity'), '#ffbe0b');
    renderStatBars('stat-tech',     countBy('tech'),     '#39ff14');
  }


  // -----------------------------------------------------------
  // countBy(key)
  // Groups the reports array by a given field and counts how
  // many reports share each value. Returns the top 4 sorted by
  // count descending — used to power the analytics bar charts.
  // Example: countBy('severity') → [['high',6],['medium',5],...]
  // -----------------------------------------------------------
  function countBy(key) {
    const map = {};
    reports.forEach(r => {
      const val = r[key] || 'Unknown';
      map[val] = (map[val] || 0) + 1; // increment or initialise to 1
    });
    // convert to array, sort by count (highest first), take top 4
    return Object.entries(map).sort((a, b) => b[1] - a[1]).slice(0, 4);
  }


  // -----------------------------------------------------------
  // renderStatBars(containerId, entries, color)
  // Builds the mini horizontal bar chart HTML for each analytics
  // tile. Bar width is calculated as a percentage of the max value
  // so the top item always fills 100% and others scale relative.
  // -----------------------------------------------------------
  function renderStatBars(containerId, entries, color) {
    const el = document.getElementById(containerId);
    if (!entries.length) {
      el.innerHTML = '<div style="font-family:var(--font-mono);font-size:0.72rem;color:var(--muted);margin-top:6px;">No data</div>';
      return;
    }
    const max = entries[0][1]; // highest count — used as the 100% reference
    el.innerHTML = entries.map(([label, count]) =>
      `<div class="stat-bar-row">` +
        `<span class="stat-bar-label" title="${escHtml(label)}">${escHtml(label)}</span>` +
        `<div class="stat-bar-track">` +
          `<div class="stat-bar-fill" style="width:${Math.round((count/max)*100)}%;background:${color};"></div>` +
        `</div>` +
        `<span class="stat-bar-count">${count}</span>` +
      `</div>`
    ).join('');
  }


  // -----------------------------------------------------------
  // csvEscape(val)
  // Prevents CSV formula injection (=, +, -, @, | prefixes that
  // spreadsheet apps may execute as formulas) and handles commas,
  // newlines, and embedded quotes per RFC 4180.
  // -----------------------------------------------------------
  function csvEscape(val) {
    const s = String(val == null ? '' : val);
    // prefix formula-triggering characters with a single quote
    const safe = /^[=+\-@|]/.test(s) ? "'" + s : s;
    // quote the cell if it contains a comma, newline, or double-quote
    if (safe.includes(',') || safe.includes('\n') || safe.includes('"')) {
      return '"' + safe.replace(/"/g, '""') + '"';
    }
    return safe;
  }


  // -----------------------------------------------------------
  // exportCSV()
  // Converts the reports array into a CSV string and triggers
  // a browser file download. Every field is sanitised through
  // csvEscape() to prevent formula injection and handle commas.
  // -----------------------------------------------------------
  function exportCSV() {
    if (!reports.length) { showToast('No reports to export.', true); return; }

    const headers = ['ID','Machine','Area','Problem','Action','Severity','RUL%','Downtime(h)','Technician','Notify','Status','Timestamp'];

    const rows = reports.map(r => [
      r.id, r.machine, r.area, r.problem,
      r.action, r.severity, r.rul, r.downtime,
      r.tech, r.notify, r.status, r.timestamp
    ].map(csvEscape));

    const csv  = [headers.map(csvEscape), ...rows].map(row => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const a    = document.createElement('a');
    a.href     = URL.createObjectURL(blob);
    a.download = 'machinetrack-' + new Date().toISOString().slice(0, 10) + '.csv';
    a.click(); // programmatically trigger the download
    showToast('CSV exported successfully!', false);
  }


  // -----------------------------------------------------------
  // showToast(msg, isError)
  // Pops up a small notification in the bottom-right corner.
  // Automatically disappears after 3 seconds.
  // -----------------------------------------------------------
  function showToast(msg, isError) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.className = isError ? 'show error' : 'show'; // red border for errors, blue for success
    setTimeout(() => { t.className = ''; }, 3000);
  }


  // -----------------------------------------------------------
  // escHtml(s)
  // Safety utility — converts special HTML characters to their
  // safe equivalents before injecting user input into the DOM.
  // This prevents any accidental HTML injection from form fields.
  // -----------------------------------------------------------
  function escHtml(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }


  // -----------------------------------------------------------
  // save()
  // Serialises the reports array to a JSON string and stores it
  // in localStorage under our app key. This makes the data
  // survive page refreshes and browser restarts.
  // -----------------------------------------------------------
  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
  }


  // start everything up when the page is ready
  init();

