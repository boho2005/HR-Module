/* HR module: menu, sample "today" and the data shared by several pages.
   Everything here is invented sample data. A reload restores it. */
VS.site({
  module: "HR",
  user: "Hany Ibrahim", role: "HR Manager",
  today: "2026-12-23",
  quick: [
    { label: "New Job Posting", icon: "briefcase", href: "Recruitment.html" },
    { label: "New Document", icon: "file-text", href: "Documents.html" }
  ],
  menu: [
    { label: "Home", icon: "house", items: [{ label: "Dashboard", href: "index.html" }, { label: "Inbox", href: "Inbox.html" }] },
    { label: "People", icon: "users", items: [{ label: "Employees", href: "Employees.html" }, { label: "Organization Chart", href: "Organization_Chart.html" }, { label: "Documents", href: "Documents.html" }] },
    { label: "Leaves & Goals", icon: "plane", items: [{ label: "Leaves", href: "Leaves.html" }, { label: "Goals", href: "Goals.html" }] },
    { label: "Recruitment", icon: "briefcase", items: [{ label: "Job Postings", href: "Recruitment.html" }, { label: "Candidates", href: "Candidates.html" }, { label: "Candidate Board", href: "CandidateBoard.html" }] },
    { label: "Reporting", icon: "chart-column", open: false, items: [{ label: "Leave Balances", href: "report-leave-balances.html" }, { label: "Goal Results", href: "report-goals.html" }] },
    { label: "Settings", icon: "settings", open: false, items: [{ label: "Document Types", href: "DocTypes.html" }, { label: "Job Categories", href: "JobCategories.html" }] }
  ]
});

/* ---------- Read-only screens ----------
   The kit always draws New, Edit and Delete. Where HR may not change the data,
   the buttons stay visible but are disabled, with the reason as a tooltip.
   which: any of "new", "edit", "delete". */
function lockButtons(which, reason) {
  var map = { "new": "[data-new]", edit: "[data-edit],[data-v-edit]", "delete": "[data-delete],[data-v-delete],[data-trash]" };
  var sel = which.map(function (w) { return map[w]; }).join(",");
  function apply() {
    document.querySelectorAll(sel).forEach(function (b) {
      if (b.disabled) return;
      b.disabled = true; b.title = reason; b.setAttribute("aria-disabled", "true");
      b.style.opacity = "0.4"; b.style.cursor = "not-allowed";
    });
  }
  new MutationObserver(apply).observe(document.body, { childList: true, subtree: true });
  document.addEventListener("click", function (e) { if (e.target.closest && e.target.closest(sel)) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  apply();
}

/* ---------- File fields ----------
   The kit has no upload control. fileField("file") turns that text field of every form into a
   read-only box with an Upload icon (opens the browser's file dialog and writes the chosen file's name)
   and a Clear icon (empties it). Only the name is kept: this is a mockup.
   fileField.picked is true after a file was chosen in the open form, so beforeSave can stamp the upload date. */
function fileField(name) {
  function btn(icon, label, attr) {
    return '<button class="icon-btn icon-btn--sm" type="button" ' + attr + ' aria-label="' + label + '" title="' + label + '">' + VS.icon(icon) + "</button>";
  }
  function enhance() {
    document.querySelectorAll('input[data-in="' + name + '"]:not([data-file])').forEach(function (input) {
      input.setAttribute("data-file", ""); input.readOnly = true; input.style.cursor = "pointer";
      input.placeholder = "No file chosen"; input.classList.add("input--post");
      fileField.picked = false;
      var wrap = document.createElement("div"); wrap.className = "input-affix";
      input.parentNode.insertBefore(wrap, input); wrap.appendChild(input);
      var side = document.createElement("span");
      side.className = "input-affix__text input-affix__text--post"; side.style.padding = "0 var(--space-1)"; side.style.gap = "var(--space-1)";
      side.innerHTML = btn("upload", "Upload file", "data-file-up") + btn("x", "Clear file", "data-file-clear") + '<input type="file" hidden>';
      wrap.appendChild(side);
      var picker = side.querySelector("[type=file]"), clear = side.querySelector("[data-file-clear]");
      function sync() { clear.disabled = !input.value; clear.style.opacity = input.value ? "" : "0.4"; }
      function open() { picker.value = ""; picker.click(); }
      side.querySelector("[data-file-up]").addEventListener("click", open);
      input.addEventListener("click", open);
      picker.addEventListener("change", function () {
        if (!picker.files.length) return;
        input.value = picker.files[0].name; fileField.picked = true; sync();
      });
      clear.addEventListener("click", function () { input.value = ""; fileField.picked = false; sync(); });
      sync();
    });
  }
  new MutationObserver(enhance).observe(document.body, { childList: true, subtree: true });
  enhance();
}

/* ---------- Tabs in a record's view ----------
   The kit's full-screen view has no tabs. viewTabs() puts one tabbed card at the top of the view:
   "Details" (the kit's Details card, moved in) followed by the tabs you give, built with VS.ui.table.
   They are read-only, like the rest of the view; names inside link to the record on its own page.
   o.tabs(name) returns [{ label, icon, count, body }] for the record whose title is name.
   The open tab is kept when the view is redrawn (e.g. after Save) and reset for another record.
   Returns { refresh() } to redraw the tabs after a change. */
function viewTabs(o) {
  var state = { name: "", index: "0" };
  function show(box, i) {
    box.querySelectorAll("[data-ui-tab]").forEach(function (x) { x.classList.toggle("is-active", x.getAttribute("data-ui-tab") === i); });
    box.querySelectorAll("[data-ui-panel]").forEach(function (p) { p.hidden = p.getAttribute("data-ui-panel") !== i; });
  }
  function add() {
    var main = document.querySelector(".detail-main");
    if (!main || !/^#view\//.test(location.hash) || main.querySelector("[data-view-tabs]")) return;
    var title = [].slice.call(document.querySelectorAll("h1")).filter(function (h) { return !h.closest("[hidden]"); })[0];   /* the view's title, not the hidden list's */
    var name = title ? title.textContent.trim() : "", details = main.querySelector(".detail-card .detail-grid");
    if (!details) return;
    var tabs = [{ label: "Details", icon: o.icon || "file-text", body: '<div data-view-details style="padding: 0 var(--space-6) var(--space-6)"></div>' }].concat(o.tabs(name));
    main.insertAdjacentHTML("afterbegin", "<div data-view-tabs>" + VS.ui.tabs(tabs) + "</div>");
    var box = main.querySelector("[data-view-tabs]"), oldCard = details.closest(".detail-card");
    box.querySelector("[data-view-details]").appendChild(details);
    oldCard.remove();
    if (state.name !== name) state = { name: name, index: "0" };
    show(box, state.index);
  }
  document.addEventListener("click", function (e) {   /* switching tabs (the kit wires this only on dashboards) */
    var t = e.target.closest && e.target.closest("[data-view-tabs] [data-ui-tab]"); if (!t) return;
    state.index = t.getAttribute("data-ui-tab");
    show(t.closest("[data-ui-tabs]"), state.index);
  });
  new MutationObserver(add).observe(document.body, { childList: true, subtree: true });
  add();
  /* Redraws the tabs after Details (counts and tables), e.g. after a related record was added */
  return { refresh: function () {
    var box = document.querySelector("[data-view-tabs]"); if (!box) return;
    var tmp = document.createElement("div"), parts;
    tmp.innerHTML = VS.ui.tabs([{ label: "Details", body: "" }].concat(o.tabs(state.name)));
    parts = { tab: tmp.querySelectorAll("[data-ui-tab]"), panel: tmp.querySelectorAll("[data-ui-panel]") };
    box.querySelectorAll("[data-ui-tab]").forEach(function (t, i) { if (i) t.innerHTML = parts.tab[i].innerHTML; });
    box.querySelectorAll("[data-ui-panel]").forEach(function (x, i) { if (i) x.innerHTML = parts.panel[i].innerHTML; });
  } };
}
/* A table body for a view tab; an empty list shows one line of text. */
function tabTable(head, rows, emptyText) {
  return VS.ui.table(head, rows.length ? rows : [[emptyText].concat(new Array(head.length - 1).fill(""))]);
}
function recordLink(page, text) { return '<a class="link" href="' + page + "#view/" + VS.slug(text) + '">' + VS.esc(text) + "</a>"; }

/* ---------- Shared helpers ---------- */
function daysBetween(fromIso, toIso) { return Math.round((new Date(toIso) - new Date(fromIso)) / 86400000); }
function stamp(iso, time) { var p = iso.split("-"); return p[2] + "/" + p[1] + "/" + p[0] + ", " + (time || "09:00"); }   // audit "created" text
function addDays(iso, n) { var d = new Date(iso); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); }
function pctMeter(v, thresholds) {          // thresholds [good, mid]; returns kit meter html
  var t = v >= thresholds[0] ? " meter--success" : v >= thresholds[1] ? " meter--warning" : " meter--danger";
  return '<div class="target-cell target-cell--stack"><span class="meter' + t + '"><span class="meter__fill" style="width:' + Math.min(100, v) + '%"></span></span><span class="target-cell__text"><strong>' + v + "%</strong></span></div>";
}

var TODAY = "2026-12-23";

var DATA = {
  departments: ["Executive", "Technology", "Development", "Analysis", "Testing", "Operations", "Human Resources", "Finance", "Sales"],

  /* Read from SharePoint: id, name, email, phone, role, department, manager.
     Kept in the HR module: everything else. */
  employees: [
    { empId: "EMP-1001", name: "Ahmed Sayed",   role: "Chief Executive Officer",  department: "Executive",       manager: "",            phone: "+20 100 555 0101", type: "Full-time", status: "Working", contractStart: "2015-03-01", contractEnd: "", probationEnd: "2015-06-01", nationalId: "27803150101234", passport: "A20481193", ssn: "1001-778-301", skills: "Strategy, Sales leadership", training: "Executive leadership programme, AUC 2022", certificates: "" },
    { empId: "EMP-1002", name: "Mona Hassan",   role: "Chief Technology Officer", department: "Technology",      manager: "Ahmed Sayed", phone: "+20 100 555 0102", type: "Full-time", status: "Working", contractStart: "2016-09-04", contractEnd: "", probationEnd: "2016-12-04", nationalId: "28401220102345", passport: "A18820417", ssn: "1002-554-118", skills: "Architecture, .NET, Azure", training: "", certificates: "Azure Solutions Architect Expert" },
    { empId: "EMP-1003", name: "Dina Khaled",   role: "Operations Manager",       department: "Operations",      manager: "Ahmed Sayed", phone: "+20 100 555 0103", type: "Full-time", status: "Working", contractStart: "2017-01-15", contractEnd: "", probationEnd: "2017-04-15", nationalId: "28607110103456", passport: "", ssn: "1003-219-844", skills: "Operations, Budgeting", training: "", certificates: "PMP" },
    { empId: "EMP-1010", name: "Karim Nour",    role: "Development Manager",      department: "Development",     manager: "Mona Hassan", phone: "+20 100 555 0110", type: "Full-time", status: "Working", contractStart: "2018-05-06", contractEnd: "", probationEnd: "2018-08-06", nationalId: "28812230104567", passport: "A21177302", ssn: "1010-662-905", skills: "Angular, .NET, Team leadership", training: "Scrum Master training 2023", certificates: "PSM I" },
    { empId: "EMP-1011", name: "Sara Fahmy",    role: "Analysis Manager",         department: "Analysis",        manager: "Mona Hassan", phone: "+20 100 555 0111", type: "Full-time", status: "Working", contractStart: "2019-02-10", contractEnd: "", probationEnd: "2019-05-10", nationalId: "28905040105678", passport: "", ssn: "1011-305-772", skills: "Requirements, BPMN", training: "", certificates: "CBAP" },
    { empId: "EMP-1020", name: "Hany Ibrahim",  role: "HR Manager",               department: "Human Resources", manager: "Dina Khaled", phone: "+20 100 555 0120", type: "Full-time", status: "Working", contractStart: "2019-08-01", contractEnd: "", probationEnd: "2019-11-01", nationalId: "28702180106789", passport: "A19930548", ssn: "1020-448-219", skills: "Recruitment, Labour law", training: "Egyptian labour law update 2025", certificates: "" },
    { empId: "EMP-1021", name: "Nada Salah",    role: "Finance Manager",          department: "Finance",         manager: "Dina Khaled", phone: "+20 100 555 0121", type: "Contract",  status: "Working", contractStart: "2025-02-09", contractEnd: "2027-02-08", probationEnd: "2025-05-09", nationalId: "29009300107890", passport: "", ssn: "1021-870-334", skills: "IFRS, Payroll", training: "", certificates: "CMA" },
    { empId: "EMP-1042", name: "Sara Ahmed",    role: "Senior Developer",         department: "Development",     manager: "Karim Nour",  phone: "+20 100 555 0142", type: "Full-time", status: "Working", contractStart: "2021-03-14", contractEnd: "", probationEnd: "2021-06-14", nationalId: "29501010108901", passport: "A12345678", ssn: "1042-117-560", skills: "Angular, TypeScript, SQL", training: "Advanced React course 2026", certificates: "Advanced React certification" },
    { empId: "EMP-1050", name: "Rania Adel",    role: "Senior Business Analyst",  department: "Analysis",        manager: "Sara Fahmy",  phone: "+20 100 555 0150", type: "Full-time", status: "Working", contractStart: "2021-12-19", contractEnd: "", probationEnd: "2022-03-19", nationalId: "29306120109012", passport: "A16654021", ssn: "1050-993-417", skills: "Workshops, User stories", training: "", certificates: "" },
    { empId: "EMP-1060", name: "Youssef Magdy", role: "Senior QA Engineer",       department: "Testing",         manager: "Mona Hassan", phone: "+20 100 555 0160", type: "Contract",  status: "Working", contractStart: "2025-02-16", contractEnd: "2027-02-15", probationEnd: "2025-05-16", nationalId: "29408250100123", passport: "", ssn: "1060-251-688", skills: "Test automation, Playwright", training: "", certificates: "ISTQB Advanced" },
    { empId: "EMP-1071", name: "Omar Tarek",    role: "Senior Developer",         department: "Development",     manager: "Karim Nour",  phone: "+20 100 555 0171", type: "Full-time", status: "Working", contractStart: "2026-10-04", contractEnd: "", probationEnd: "2027-01-03", nationalId: "29211170101234", passport: "", ssn: "1071-604-129", skills: ".NET, Microservices", training: "", certificates: "" },
    { empId: "EMP-1072", name: "Layla Mostafa", role: "Junior Developer",         department: "Development",     manager: "Karim Nour",  phone: "+20 100 555 0172", type: "Full-time", status: "Working", contractStart: "2026-10-07", contractEnd: "", probationEnd: "2027-01-06", nationalId: "30103090102345", passport: "", ssn: "1072-388-541", skills: "JavaScript, HTML/CSS", training: "Internal Angular training (in progress)", certificates: "" }
  ],

  /* Organization chart, read from SharePoint. level = depth under the CEO. */
  roles: [
    { title: "Chief Executive Officer",  department: "Executive",       person: "Ahmed Sayed",   level: 0 },
    { title: "Chief Technology Officer", department: "Technology",      person: "Mona Hassan",   level: 1, reportsTo: "Chief Executive Officer" },
    { title: "Development Manager",      department: "Development",     person: "Karim Nour",    level: 2, reportsTo: "Chief Technology Officer" },
    { title: "Senior Developer",         department: "Development",     person: "Sara Ahmed",    level: 3, reportsTo: "Development Manager" },
    { title: "Senior Developer",         department: "Development",     person: "Omar Tarek",    level: 3, reportsTo: "Development Manager" },
    { title: "Junior Developer",         department: "Development",     person: "Layla Mostafa", level: 3, reportsTo: "Development Manager" },
    { title: "Junior Developer",         department: "Development",     person: "",              level: 3, reportsTo: "Development Manager" },
    { title: "Analysis Manager",         department: "Analysis",        person: "Sara Fahmy",    level: 2, reportsTo: "Chief Technology Officer" },
    { title: "Senior Business Analyst",  department: "Analysis",        person: "Rania Adel",    level: 3, reportsTo: "Analysis Manager" },
    { title: "Business Analyst",         department: "Analysis",        person: "",              level: 3, reportsTo: "Analysis Manager" },
    { title: "QA Manager",               department: "Testing",         person: "",              level: 2, reportsTo: "Chief Technology Officer" },
    { title: "Senior QA Engineer",       department: "Testing",         person: "Youssef Magdy", level: 3, reportsTo: "QA Manager" },
    { title: "Operations Manager",       department: "Operations",      person: "Dina Khaled",   level: 1, reportsTo: "Chief Executive Officer" },
    { title: "HR Manager",               department: "Human Resources", person: "Hany Ibrahim",  level: 2, reportsTo: "Operations Manager" },
    { title: "Finance Manager",          department: "Finance",         person: "Nada Salah",    level: 2, reportsTo: "Operations Manager" },
    { title: "Sales Manager",            department: "Sales",           person: "",              level: 1, reportsTo: "Chief Executive Officer" }
  ],

  /* Leaves: sent by the employee to their manager in the employee portal; HR only sees them.
     Only Approved requests use up the balance. Sick leave has no balance. */
  leaveTypes: ["Regular", "Casual", "Sick"],
  entitlement: { Regular: 21, Casual: 7 },
  leaves: [
    { ref: "LR-0001", employee: "Sara Ahmed",    type: "Regular", from: "2026-01-06", to: "2026-01-08", days: 3,  status: "Approved",       requested: "2025-12-28", decided: "2025-12-29" },
    { ref: "LR-0002", employee: "Sara Ahmed",    type: "Casual",  from: "2026-02-16", to: "2026-02-16", days: 1,  status: "Approved",       requested: "2026-02-15", decided: "2026-02-15" },
    { ref: "LR-0003", employee: "Sara Ahmed",    type: "Sick",    from: "2026-03-23", to: "2026-03-25", days: 3,  status: "Approved",       requested: "2026-03-23", decided: "2026-03-23", reason: "Flu." },
    { ref: "LR-0004", employee: "Hany Ibrahim",  type: "Regular", from: "2026-04-12", to: "2026-04-16", days: 5,  status: "Approved",       requested: "2026-03-30", decided: "2026-03-31", reason: "Family trip to Aswan." },
    { ref: "LR-0005", employee: "Sara Ahmed",    type: "Regular", from: "2026-05-03", to: "2026-05-06", days: 4,  status: "Declined",       requested: "2026-04-26", decided: "2026-04-27", reason: "House move.", note: "Release week: please choose other dates." },
    { ref: "LR-0006", employee: "Rania Adel",    type: "Regular", from: "2026-06-14", to: "2026-06-25", days: 10, status: "Approved",       requested: "2026-05-24", decided: "2026-05-25", reason: "Summer holiday." },
    { ref: "LR-0007", employee: "Youssef Magdy", type: "Casual",  from: "2026-06-30", to: "2026-06-30", days: 1,  status: "Approved",       requested: "2026-06-29", decided: "2026-06-29" },
    { ref: "LR-0008", employee: "Sara Ahmed",    type: "Regular", from: "2026-07-12", to: "2026-07-23", days: 10, status: "Approved",       requested: "2026-06-21", decided: "2026-06-22", reason: "Summer holiday in Dahab." },
    { ref: "LR-0009", employee: "Karim Nour",    type: "Regular", from: "2026-08-09", to: "2026-08-20", days: 10, status: "Approved",       requested: "2026-07-19", decided: "2026-07-20" },
    { ref: "LR-0010", employee: "Rania Adel",    type: "Regular", from: "2026-09-06", to: "2026-09-15", days: 8,  status: "Approved",       requested: "2026-08-23", decided: "2026-08-24" },
    { ref: "LR-0011", employee: "Sara Ahmed",    type: "Regular", from: "2026-10-11", to: "2026-10-22", days: 10, status: "Out of Balance", requested: "2026-09-27", decided: "2026-09-27", reason: "Trip abroad.", note: "Requested 10 days, 8 left." },
    { ref: "LR-0012", employee: "Nada Salah",    type: "Casual",  from: "2026-11-03", to: "2026-11-03", days: 1,  status: "Approved",       requested: "2026-11-02", decided: "2026-11-02" },
    { ref: "LR-0013", employee: "Omar Tarek",    type: "Sick",    from: "2026-11-17", to: "2026-11-18", days: 2,  status: "Approved",       requested: "2026-11-17", decided: "2026-11-17" },
    { ref: "LR-0014", employee: "Dina Khaled",   type: "Regular", from: "2026-12-06", to: "2026-12-09", days: 4,  status: "Approved",       requested: "2026-11-22", decided: "2026-11-23" },
    { ref: "LR-0015", employee: "Rania Adel",    type: "Regular", from: "2026-12-21", to: "2026-12-23", days: 3,  status: "Approved",       requested: "2026-12-06", decided: "2026-12-07" },
    { ref: "LR-0016", employee: "Nada Salah",    type: "Casual",  from: "2026-12-23", to: "2026-12-23", days: 1,  status: "Approved",       requested: "2026-12-22", decided: "2026-12-22" },
    { ref: "LR-0017", employee: "Rania Adel",    type: "Regular", from: "2026-12-27", to: "2026-12-28", days: 2,  status: "Out of Balance", requested: "2026-12-22", decided: "2026-12-22", note: "Requested 2 days, 0 left." },
    { ref: "LR-0018", employee: "Mona Hassan",   type: "Regular", from: "2026-12-27", to: "2026-12-31", days: 5,  status: "Pending",        requested: "2026-12-20" },
    { ref: "LR-0019", employee: "Layla Mostafa", type: "Casual",  from: "2026-12-28", to: "2026-12-28", days: 1,  status: "Pending",        requested: "2026-12-22" }
  ],

  /* Goals: chosen by the employee each quarter, approved by their manager.
     result = % accomplished, entered by the manager after the quarter ends. */
  quarters: ["Q1 2026", "Q2 2026", "Q3 2026", "Q4 2026"],
  goals: [
    { goal: "Ship the payroll export module to production",         employee: "Sara Ahmed",    quarter: "Q1 2026", added: "2026-01-09", approved: "2026-01-12", status: "Approved", result: 100 },
    { goal: "Complete the Advanced React certification",             employee: "Sara Ahmed",    quarter: "Q1 2026", added: "2026-01-15", approved: "2026-01-18", status: "Approved", result: 75 },
    { goal: "Reduce API p95 latency below 200 ms",                   employee: "Sara Ahmed",    quarter: "Q1 2026", added: "2026-02-02", approved: "2026-02-05", status: "Approved", result: 40 },
    { goal: "Mentor two junior developers through onboarding",       employee: "Sara Ahmed",    quarter: "Q2 2026", added: "2026-04-06", approved: "2026-04-08", status: "Approved", result: 90 },
    { goal: "Speak at the regional tech conference",                 employee: "Sara Ahmed",    quarter: "Q2 2026", added: "2026-04-20", approved: "2026-04-23", status: "Approved", result: 60 },
    { goal: "Launch the new onboarding checklist",                   employee: "Hany Ibrahim",  quarter: "Q2 2026", added: "2026-04-05", approved: "2026-04-07", status: "Approved", result: 100 },
    { goal: "Migrate the reporting service to the new data warehouse", employee: "Sara Ahmed",  quarter: "Q3 2026", added: "2026-07-05", approved: "2026-07-08", status: "Approved", result: 85 },
    { goal: "Document the leave approval process",                   employee: "Rania Adel",    quarter: "Q3 2026", added: "2026-07-06", approved: "2026-07-09", status: "Approved", result: 95 },
    { goal: "Automate the payroll regression suite",                 employee: "Youssef Magdy", quarter: "Q3 2026", added: "2026-07-07", approved: "2026-07-12", status: "Approved", result: 45 },
    { goal: "Cut sprint carry-over below 10%",                       employee: "Karim Nour",    quarter: "Q3 2026", added: "2026-07-05", approved: "2026-07-06", status: "Approved", result: 70 },
    { goal: "Lead the design review for the mobile app revamp",      employee: "Sara Ahmed",    quarter: "Q4 2026", added: "2026-10-04", approved: "2026-10-06", status: "Approved" },
    { goal: "Write the payroll module developer guide",              employee: "Sara Ahmed",    quarter: "Q4 2026", added: "2026-10-07", status: "Pending" },
    { goal: "Run requirement workshops for the CRM upgrade",         employee: "Rania Adel",    quarter: "Q4 2026", added: "2026-10-05", approved: "2026-10-07", status: "Approved" },
    { goal: "Finish CBAP exam preparation",                          employee: "Rania Adel",    quarter: "Q4 2026", added: "2026-10-08", status: "Pending" },
    { goal: "Raise automated test coverage to 70%",                  employee: "Youssef Magdy", quarter: "Q4 2026", added: "2026-10-05", approved: "2026-10-11", status: "Approved" },
    { goal: "Hire two developers for the payroll team",              employee: "Karim Nour",    quarter: "Q4 2026", added: "2026-10-04", approved: "2026-10-05", status: "Approved" },
    { goal: "Digitise all employee documents",                       employee: "Hany Ibrahim",  quarter: "Q4 2026", added: "2026-10-04", approved: "2026-10-05", status: "Approved" },
    { goal: "Complete onboarding and the first production release",  employee: "Omar Tarek",    quarter: "Q4 2026", added: "2026-10-08", approved: "2026-10-11", status: "Approved" },
    { goal: "Finish the internal Angular training",                  employee: "Layla Mostafa", quarter: "Q4 2026", added: "2026-10-11", status: "Pending" }
  ],

  /* Settings > Document Types. Placeholders in a print template are filled with the employee's details. */
  templateFields: ["Employee Name", "Employee ID", "Job Title", "Department", "Join Date", "Employment Type", "Manager", "Today"],
  docTypes: [
    { name: "National ID",          desc: "Front and back scan of the national ID card", mandatory: true },
    { name: "Birth Certificate",    desc: "Official birth certificate", mandatory: true },
    { name: "Employment Contract",  desc: "Signed copy of the employment contract", mandatory: true },
    { name: "Passport",             desc: "Photo page of a valid passport" },
    { name: "Bachelor Degree",      desc: "University degree certificate" },
    { name: "Master Degree",        desc: "Postgraduate degree certificate" },
    { name: "Driving License",      desc: "Valid driving license" },
    { name: "Social Security Card", desc: "Social insurance registration" },
    { name: "Medical Certificate",  desc: "Pre-employment medical check" },
    { name: "Photograph",           desc: "Recent passport-size photo" },
    { name: "Employment Confirmation Letter", desc: "HR letter confirming current employment", template:
      "To Whom It May Concern,\n\nThis is to certify that {{Employee Name}}, holding employee ID {{Employee ID}}, is currently employed at Valleysoft as a {{Job Title}} in the {{Department}} department on a {{Employment Type}} basis. The employee has been a member of our team since {{Join Date}}.\n\nThis letter has been issued upon the employee's request and does not entail any liability on the part of the company." },
    { name: "Experience Certificate", desc: "Certificate of work experience", template:
      "This is to certify that {{Employee Name}} (ID {{Employee ID}}) has been working with Valleysoft as a {{Job Title}} in the {{Department}} department from {{Join Date}} to the present date.\n\nDuring this period, the employee has been found hardworking, diligent and professional in the performance of all assigned duties." },
    { name: "Salary Certificate", desc: "Certificate stating the monthly salary", template:
      "This is to certify that {{Employee Name}}, {{Job Title}} in the {{Department}} department, is a {{Employment Type}} employee of Valleysoft, employed since {{Join Date}}.\n\nThe employee currently draws a total monthly salary of ____________________.\n\nThis certificate is issued upon the employee's request for whatever legal purpose it may serve." },
    { name: "No Objection Certificate", desc: "NOC for travel or visa applications", template:
      "This is to certify that {{Employee Name}} (ID {{Employee ID}}) is employed at Valleysoft as a {{Job Title}} since {{Join Date}}.\n\nThe company has no objection to the employee travelling abroad during the approved leave period. The employee is expected to resume duties thereafter." },
    { name: "Internship Certificate", desc: "Certificate of a completed internship", active: false, template:
      "This is to certify that {{Employee Name}} has successfully completed an internship at Valleysoft in the {{Department}} department." },
    { name: "Other", desc: "Any document that does not fit another type" }
  ],

  /* Settings > Job Categories, with the questions every applicant answers */
  jobCategories: [
    { name: "Software Development", desc: "Developers of every level", created: "05/01/2026, 10:00", questions: [
      { text: "Years of professional experience", mandatory: true, type: "Number" },
      { text: "Primary programming language", mandatory: true, type: "List", listValues: "JavaScript, TypeScript, C#, Java, Python" },
      { text: "Link to your GitHub or portfolio", mandatory: false, type: "Text" },
      { text: "Are you willing to work from the office?", mandatory: true, type: "CheckBox" },
      { text: "Notice period", mandatory: false, type: "List", listValues: "Immediately, 2 weeks, 1 month, 2 months" } ] },
    { name: "Business Analysis", desc: "Business and system analysts", created: "05/01/2026, 10:12", questions: [
      { text: "Years of analysis experience", mandatory: true, type: "Number" },
      { text: "Modelling notation you use most", mandatory: false, type: "List", listValues: "BPMN, UML, None" },
      { text: "Notice period", mandatory: false, type: "List", listValues: "Immediately, 2 weeks, 1 month, 2 months" } ] },
    { name: "Quality Assurance", desc: "Manual and automation testers", created: "05/01/2026, 10:20", questions: [
      { text: "Years of testing experience", mandatory: true, type: "Number" },
      { text: "Have you written automated tests?", mandatory: true, type: "CheckBox" },
      { text: "Notice period", mandatory: false, type: "List", listValues: "Immediately, 2 weeks, 1 month, 2 months" } ] }
  ],

  postings: [
    { title: "Backend Engineer", category: "Software Development", status: "Open", internal: "2026-12-01", external: "2026-12-08",
      description: "Build and maintain the .NET services behind our HR and payroll products.",
      qualifications: "3+ years with C# or TypeScript on the server. SQL Server. REST APIs.",
      aiPrompt: "CVs with no backend experience are disqualified.\nCVs with no SQL experience lower the rating by 10%.", created: "26/11/2026, 11:05" },
    { title: "Business Analyst", category: "Business Analysis", status: "Open", internal: "2026-12-10", external: "2026-12-20",
      description: "Gather and document requirements for our ERP customers.",
      qualifications: "2+ years as a business analyst. Fluent Arabic and English.",
      aiPrompt: "CVs with no analysis experience are disqualified.\nCVs with no BPMN or UML lower the rating by 5%.", created: "07/12/2026, 09:40" },
    { title: "QA Manager", category: "Quality Assurance", status: "Open", internal: "2026-12-14", external: "2027-01-04",
      description: "Lead the testing team and own the release quality gates.",
      qualifications: "6+ years in QA, 2 of them leading a team. ISTQB.",
      aiPrompt: "CVs with no team-lead experience are disqualified.", created: "13/12/2026, 14:20" },
    { title: "Junior Developer", category: "Software Development", status: "Draft", internal: "2027-01-10", external: "2027-01-17",
      description: "Join the payroll team and grow with mentoring from senior developers.",
      qualifications: "Computer science degree or bootcamp. Some JavaScript.",
      aiPrompt: "CVs with no programming projects are disqualified.", created: "21/12/2026, 16:02" },
    { title: "Senior Developer", category: "Software Development", status: "Closed", internal: "2026-07-01", external: "2026-07-08",
      description: "Senior .NET developer for the HR products.", qualifications: "5+ years .NET.",
      aiPrompt: "CVs with less than 5 years of experience are disqualified.", closeReason: "Position filled", created: "28/06/2026, 10:30", updated: "20/09/2026, 12:00" }
  ],

  candidateStatuses: ["Applied", "Selected", "Pending Interview", "Interviewed", "Accepted", "Waiting For Hiring", "Waiting List", "Dismissed", "Rejected"],
  candidateTones: { Applied: "neutral", Selected: "info", "Pending Interview": "warning", Interviewed: "primary", Accepted: "success", "Waiting For Hiring": "success", "Waiting List": "neutral", Dismissed: "danger", Rejected: "danger" },
  /* ai / human are percentages; human 0 = not reviewed yet. answers follow the questions of the posting's category. */
  candidates: [
    { name: "Omar Khaled",   email: "omar.khaled@example.com",   posting: "Backend Engineer", applied: "2026-12-09", ai: 91, human: 0,  status: "Applied",           answers: [6, "TypeScript", "github.com/omarkhaled", true, "1 month"] },
    { name: "Sara Mansour",  email: "sara.mansour@example.com",  posting: "Backend Engineer", applied: "2026-12-09", ai: 88, human: 82, status: "Interviewed",       answers: [5, "JavaScript", "sara-mansour.dev", true, "2 weeks"] },
    { name: "Kareem Adel",   email: "kareem.adel@example.com",   posting: "Backend Engineer", applied: "2026-12-10", ai: 76, human: 0,  status: "Pending Interview", answers: [4, "TypeScript", "", false, "Immediately"] },
    { name: "Nour Hassan",   email: "nour.hassan@example.com",   posting: "Backend Engineer", applied: "2026-12-11", ai: 84, human: 90, status: "Accepted",          answers: [7, "JavaScript", "github.com/nourhassan", true, "2 months"] },
    { name: "Youssef Samir", email: "youssef.samir@example.com", posting: "Backend Engineer", applied: "2026-12-12", ai: 69, human: 0,  status: "Applied",           answers: [3, "C#", "", true, ""] },
    { name: "Mona Fathy",    email: "mona.fathy@example.com",    posting: "Backend Engineer", applied: "2026-12-13", ai: 95, human: 74, status: "Waiting List",      answers: [8, "TypeScript", "monafathy.io", false, "1 month"] },
    { name: "Ahmed Zaki",    email: "ahmed.zaki@example.com",    posting: "Backend Engineer", applied: "2026-12-14", ai: 58, human: 40, status: "Rejected",          answers: [2, "Python", "github.com/ahmedzaki", true, "Immediately"] },
    { name: "Salma Ibrahim", email: "salma.ibrahim@example.com", posting: "Business Analyst", applied: "2026-12-20", ai: 81, human: 0,  status: "Applied",           answers: [3, "BPMN", "2 weeks"] },
    { name: "Tarek Nabil",   email: "tarek.nabil@example.com",   posting: "Business Analyst", applied: "2026-12-21", ai: 72, human: 78, status: "Selected",          answers: [4, "UML", "1 month"] },
    { name: "Hala Mourad",   email: "hala.mourad@example.com",   posting: "QA Manager",       applied: "2026-12-16", ai: 87, human: 0,  status: "Applied",           answers: [9, true, "2 months"] },
    { name: "Walid Fouad",   email: "walid.fouad@example.com",   posting: "Senior Developer", applied: "2026-07-10", ai: 83, human: 88, status: "Dismissed",         answers: [6, "C#", "", true, "1 month"], created: "10/07/2026, 13:12", updated: "02/09/2026, 10:00" }
  ]
};

/* ---------- Derived data, used by several pages ---------- */
DATA.employeeNames = DATA.employees.map(function (e) { return e.name; });
DATA.employee = function (name) { return DATA.employees.filter(function (e) { return e.name === name; })[0] || {}; };
DATA.emailOf = function (name) { return name.toLowerCase().replace(/\s+/g, ".") + "@valleysoft.example"; };
DATA.employees.forEach(function (e) { e.email = DATA.emailOf(e.name); });
DATA.docType = function (name) { return DATA.docTypes.filter(function (t) { return t.name === name; })[0] || {}; };
DATA.posting = function (title) { return DATA.postings.filter(function (p) { return p.title === title; })[0] || {}; };
DATA.category = function (name) { return DATA.jobCategories.filter(function (c) { return c.name === name; })[0] || { questions: [] }; };

/* Documents: the three mandatory types for everyone, a few missing their file, plus some extras */
DATA.documents = (function () {
  var missing = { "Sara Ahmed": ["Birth Certificate"], "Omar Tarek": ["Employment Contract"], "Layla Mostafa": ["National ID", "Employment Contract"], "Nada Salah": ["Birth Certificate"] };
  var list = [];
  DATA.employees.forEach(function (e) {
    ["National ID", "Birth Certificate", "Employment Contract"].forEach(function (t) {
      var gone = (missing[e.name] || []).indexOf(t) !== -1;
      list.push({ employee: e.name, type: t, file: gone ? "" : VS.slug(t) + "-" + e.empId.toLowerCase() + (t === "National ID" ? ".png" : ".pdf"), uploaded: gone ? "" : e.contractStart < "2024-01-01" ? "2024-01-15" : e.contractStart });
    });
  });
  return list.concat([
    { employee: "Sara Ahmed",    type: "Bachelor Degree",  desc: "Faculty of Engineering, Cairo University, 2017", file: "bachelor-degree-emp-1042.pdf", uploaded: "2024-01-15" },
    { employee: "Sara Ahmed",    type: "Employment Confirmation Letter", desc: "For a bank loan application", file: "", uploaded: "" },
    { employee: "Rania Adel",    type: "Passport",         desc: "Valid until 2031", file: "passport-emp-1050.png", uploaded: "2025-06-02" },
    { employee: "Karim Nour",    type: "Master Degree",    desc: "MSc Software Engineering, Ain Shams University", file: "master-degree-emp-1010.pdf", uploaded: "2024-01-15" },
    { employee: "Youssef Magdy", type: "Salary Certificate", desc: "For the embassy", file: "salary-certificate-emp-1060.pdf", uploaded: "2026-11-24" }
  ]);
})();
DATA.documents.forEach(function (d) { d.title = d.type + " – " + d.employee; d.mandatory = !!DATA.docType(d.type).mandatory; });

/* Mandatory documents without a file, per employee */
DATA.missingDocs = function () {
  var out = {};
  DATA.documents.forEach(function (d) { if (d.mandatory && !d.file) (out[d.employee] = out[d.employee] || []).push(d.type); });
  return out;
};

/* Probation ending within 15 days, contract ending within 2 months */
DATA.alerts = function () {
  var out = [];
  DATA.employees.forEach(function (e) {
    var p = daysBetween(TODAY, e.probationEnd), c = e.contractEnd ? daysBetween(TODAY, e.contractEnd) : -1;
    if (p >= 0 && p <= 15) out.push({ kind: "Probation", employee: e.name, role: e.role, date: e.probationEnd, days: p });
    if (c >= 0 && c <= 60) out.push({ kind: "Contract", employee: e.name, role: e.role, date: e.contractEnd, days: c });
  });
  return out.sort(function (a, b) { return a.days - b.days; });
};

/* Leave days used (Approved only) */
DATA.taken = function (name, type) {
  return DATA.leaves.filter(function (l) { return l.employee === name && l.type === type && l.status === "Approved"; }).reduce(function (t, l) { return t + l.days; }, 0);
};
DATA.onLeaveToday = function () {
  return DATA.leaves.filter(function (l) { return l.status === "Approved" && l.from <= TODAY && l.to >= TODAY; });
};
DATA.score = function (c) { return Number(c.human) > 0 ? Number(c.human) : Number(c.ai); };

/* Candidates: the list and the board show the same records with the same form */
var CANDIDATES = {
  group: "Recruitment", singular: "Candidate", name: "name",
  desc: "Applicants, ranked by human evaluation, or by AI evaluation until someone reviews them.",
  formDesc: "Set the human evaluation and move the candidate through the hiring process.",
  note: "Candidates are ranked by <strong>human evaluation</strong>, or by <strong>AI evaluation</strong> when no one has reviewed them yet. Set the human evaluation to 0 to mark a candidate as not reviewed. Their answers to the job category questions are in the full view.",
  fields: [
    { section: "Candidate" },
    { name: "name", label: "Full name", required: true },
    { name: "email", label: "Email", type: "email", required: true },
    { name: "posting", label: "Job posting", type: "lookup", required: true, options: DATA.postings.map(function (p) { return p.title; }),
      link: function (v) { return "Recruitment.html#view/" + VS.slug(v); } },
    { name: "applied", label: "Applied on", type: "date", required: true },
    { name: "cv", label: "CV", full: true, help: "Upload the candidate's CV (PDF or Word).",
      show: function (v) { return v ? '<span class="person">' + VS.icon("file-text") + VS.esc(v) + "</span>" : VS.badge("No CV", "neutral"); } },
    { section: "Evaluation" },
    { name: "ai", label: "AI evaluation", type: "number", suffix: "%", readonly: true, help: "Calculated by the AI from the CV, the job posting and its AI prompt.",
      show: function (v) { return pctMeter(Number(v) || 0, [80, 50]); } },
    { name: "human", label: "Human evaluation", type: "number", suffix: "%", min: 0, max: 100, default: 0, help: "0 = not reviewed.",
      show: function (v) { return Number(v) > 0 ? pctMeter(Number(v), [80, 50]) : '<span class="cell-muted">Not reviewed</span>'; } },
    { name: "score", label: "Ranking score", type: "number", suffix: "%", form: false,
      show: function (v, r) { return VS.esc(v + "%") + ' <span class="cell-muted">' + (Number(r.human) > 0 ? "human" : "AI") + "</span>"; } },
    { name: "status", label: "Status", type: "status", options: DATA.candidateStatuses, tones: DATA.candidateTones, default: "Applied", help: "Where the candidate is in the hiring process." },
    { name: "answers", label: "Answers to the job category questions", form: false, fullView: true,
      show: function (v, r, inList) {
        var qs = DATA.category(DATA.posting(r.posting).category).questions;
        if (!qs.length || !v) return "—";
        return '<dl class="detail-grid detail-grid--single">' + qs.map(function (q, i) {
          var a = v[i]; a = a === true ? "Yes" : a === false ? "No" : a === "" || a == null ? "—" : String(a);
          return '<div class="detail"><dt>' + VS.esc(q.text) + (q.mandatory ? " *" : "") + "</dt><dd>" + VS.esc(a) + "</dd></div>";
        }).join("") + "</dl>";
      } }
  ],
  beforeSave: function (r) { r.human = Math.max(0, Math.min(100, Number(r.human) || 0)); r.score = DATA.score(r); },
  filters: ["posting", "status", "applied"],
  records: DATA.candidates.map(function (c) { return Object.assign({ created: stamp(c.applied, "12:40"), score: DATA.score(c), cv: "cv-" + VS.slug(c.name) + ".pdf" }, c); })
};
