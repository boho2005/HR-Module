/* HR module: roles, menus, sample "today" and the data shared by several pages.
   Everything here is invented sample data. It is kept for the browser session (so what one role does shows up
   for the others); "Reset sample data" in the user menu restores it. */

/* ---------- Roles ----------
   The role is chosen in the user menu on the Dashboard and kept for the session. */
var ROLES = {
  employee: { user: "Sara Ahmed",   title: "Senior Developer", label: "Employee" },
  manager:  { user: "Karim Nour",   title: "Development Manager", label: "Manager" },
  hr:       { user: "Hany Ibrahim", title: "HR Manager", label: "HR Manager" }
};
var ROLE = ROLES[sessionStorage.getItem("hrRole")] ? sessionStorage.getItem("hrRole") : "hr";
var ME = ROLES[ROLE].user;
var PAGE = (location.pathname.split("/").pop() || "index.html").toLowerCase();

var MENU_SELF = [
  { label: "My Leaves & Goals", icon: "plane", items: [{ label: "My Leaves", href: "MyLeaves.html" }, { label: "My Goals", href: "MyGoals.html" }] },
  { label: "My File", icon: "user", items: [{ label: "My Profile", href: "MyProfile.html" }, { label: "My Documents", href: "MyDocuments.html" }, { label: "My Letter Requests", href: "MyLetters.html" }] }
];
var MENUS = {
  hr: [
    { label: "Home", icon: "house", items: [{ label: "Dashboard", href: "index.html" }, { label: "Inbox", href: "Inbox.html" }] },
    { label: "People", icon: "users", items: [{ label: "Employees", href: "Employees.html" }, { label: "Organization Chart", href: "Organization_Chart.html" }, { label: "Documents", href: "Documents.html" }, { label: "Letter Requests", href: "LetterRequests.html" }] },
    { label: "Leaves & Goals", icon: "plane", items: [{ label: "Leaves", href: "Leaves.html" }, { label: "Goals", href: "Goals.html" }] },
    { label: "Recruitment", icon: "briefcase", items: [{ label: "Job Postings", href: "Recruitment.html" }, { label: "Candidates", href: "Candidates.html" }, { label: "Candidate Board", href: "CandidateBoard.html" }] },
    { label: "Reporting", icon: "chart-column", open: false, items: [{ label: "Leave Balances", href: "report-leave-balances.html" }, { label: "Goal Results", href: "report-goals.html" }] },
    { label: "Settings", icon: "settings", open: false, items: [{ label: "Document Types", href: "DocTypes.html" }, { label: "Job Categories", href: "JobCategories.html" }, { label: "Goal Periods", href: "GoalPeriods.html" }, { label: "Public Holidays", href: "PublicHolidays.html" }] }
  ],
  manager: [
    { label: "Home", icon: "house", items: [{ label: "Dashboard", href: "index.html" }, { label: "Inbox", href: "Inbox.html" }] },
    { label: "My Team", icon: "users", items: [{ label: "Team Leaves", href: "TeamLeaves.html" }, { label: "Team Goals", href: "TeamGoals.html" }, { label: "Team Calendar", href: "TeamCalendar.html" }, { label: "Team Members", href: "MyTeam.html" }] }
  ].concat(MENU_SELF),
  employee: [
    { label: "Home", icon: "house", items: [{ label: "Dashboard", href: "index.html" }, { label: "Inbox", href: "Inbox.html" }] }
  ].concat(MENU_SELF)
};
var QUICK = {
  hr: [{ label: "New Job Posting", icon: "briefcase", href: "Recruitment.html" }, { label: "New Document", icon: "file-text", href: "Documents.html" }],
  employee: [{ label: "New leave request", icon: "plane", href: "MyLeaves.html" }, { label: "New goal", icon: "target", href: "MyGoals.html" }, { label: "Request a letter", icon: "file-text", href: "MyLetters.html" }],
  manager: [{ label: "New leave request", icon: "plane", href: "MyLeaves.html" }, { label: "New goal", icon: "target", href: "MyGoals.html" }, { label: "Add a team goal", icon: "users", href: "TeamGoals.html" }]
};
VS.site({ module: "HR", user: ME, role: ROLES[ROLE].title + " · viewing as " + ROLES[ROLE].label, today: "2026-12-23", quick: QUICK[ROLE], menu: MENUS[ROLE] });

/* User menu: "View as" (Dashboard only) and "Reset sample data" (every page). Added after the kit draws the header. */
document.addEventListener("DOMContentLoaded", function () {
  var menu = document.querySelector(".app-header .dropdown__menu--wide"); if (!menu) return;
  var html = "";
  if (PAGE === "index.html") {
    html += '<div class="dropdown__divider"></div><p class="dropdown__hint" style="padding: var(--space-2) var(--space-4) 0">View as</p>' +
      Object.keys(ROLES).map(function (k) {
        return '<a class="dropdown__item" href="#" data-role="' + k + '">' + VS.icon(k === ROLE ? "circle-check" : "user") + " " + VS.esc(ROLES[k].label + " (" + ROLES[k].user + ")") + "</a>";
      }).join("");
  }
  html += '<div class="dropdown__divider"></div><a class="dropdown__item dropdown__item--danger" href="#" data-reset>' + VS.icon("rotate-ccw") + " Reset sample data</a>";
  menu.insertAdjacentHTML("beforeend", html);
  menu.addEventListener("click", function (e) {
    var a = e.target.closest("[data-role],[data-reset]"); if (!a) return;
    e.preventDefault();
    if (a.hasAttribute("data-role")) { saveData(); sessionStorage.setItem("hrRole", a.getAttribute("data-role")); location.href = "index.html"; return; }
    if (!confirm("Reset the sample data? Everything changed in this session is lost.")) return;
    RESETTING = true; sessionStorage.removeItem("hrData"); location.reload();
  });
});

/* ---------- Kit fix: board filter panel ----------
   The kit's board toolbar has no rule for the Filters panel, so it opened to the left of the button and was cut off
   under the side menu. Here it opens under the toolbar's left edge (the search box), so the 640px panel also fits
   a 1280px screen. Remove once the kit has it. */
document.head.insertAdjacentHTML("beforeend", "<style>.pipeline-toolbar { position: relative; } .pipeline-toolbar > .filter-wrap { position: static; }" +
  " .pipeline-toolbar .filter-panel:not(.toolbar-pop) { left: 0; right: auto; }</style>");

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

/* ---------- Edit panels with nothing to save ----------
   Where a record is locked once sent, its Edit panel only offers actions (Withdraw, Approve...).
   lockSave(reason) disables Save in Edit panels that have nothing editable; the New form, and Edit panels
   with fields to change (e.g. a draft goal), keep it. */
function lockSave(reason) {
  new MutationObserver(function () {
    var d = document.querySelector(".drawer"); if (!d) return;
    var title = d.querySelector(".drawer__title"), save = d.querySelector("[type=submit]");
    if (!save || !title || !/^Edit /.test(title.textContent)) return;
    var editable = [].slice.call(d.querySelectorAll(".drawer__body input, .drawer__body select, .drawer__body textarea")).some(function (x) { return !x.readOnly && !x.disabled && x.type !== "file"; });
    if (save.disabled === !editable) return;
    save.disabled = !editable; save.title = editable ? "" : reason; save.style.opacity = editable ? "" : "0.4"; save.style.cursor = editable ? "" : "not-allowed";
  }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["readonly"] });
}

/* ---------- Edit only when there is something to do ----------
   editWhen(list, why) enables or disables Edit per record, in the list rows and in the view.
   why(record) returns "" when Edit is allowed, otherwise the reason, shown as a tooltip. */
function editWhen(list, why) {
  function find(id) { return list.filter(function (r) { return r.id === id; })[0]; }
  function set(btn, rec) {
    if (!btn || !rec) return;
    var reason = why(rec), off = !!reason;
    if (btn.disabled === off && btn.title === (reason || "Edit")) return;
    btn.disabled = off; btn.title = reason || "Edit"; btn.style.opacity = off ? "0.4" : ""; btn.style.cursor = off ? "not-allowed" : "";
  }
  function apply() {
    document.querySelectorAll("tr[data-id]").forEach(function (tr) { set(tr.querySelector("[data-edit]"), find(tr.getAttribute("data-id"))); });
    var m = location.hash.match(/^#view\/(.+)$/);
    if (m) set(document.querySelector("[data-v-edit]"), find(decodeURIComponent(m[1])));
  }
  new MutationObserver(apply).observe(document.body, { childList: true, subtree: true });
  window.addEventListener("hashchange", apply);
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
        var file = picker.files[0];
        input.value = file.name; fileField.picked = true; sync();
        keepFile(file);
      });
      clear.addEventListener("click", function () { input.value = ""; fileField.picked = false; sync(); });
      sync();
    });
  }
  new MutationObserver(enhance).observe(document.body, { childList: true, subtree: true });
  enhance();
}

/* ---------- Opening a document's file ----------
   The mockup keeps a copy of files uploaded in this session (up to 1 MB each), so they open as they are.
   The sample documents have no real file: they open a preview page that says so.
   fileLink(name, title) returns a link; clicking it opens the file in a new tab. */
var FILE_LIMIT = 1024 * 1024;
function keepFile(file) {
  if (!file || file.size > FILE_LIMIT) { if (file) VS.toast("Only the name is kept: files over 1 MB cannot be opened in this mockup."); return; }
  var reader = new FileReader();
  reader.onload = function () { DATA.files[file.name] = { data: reader.result, type: file.type || "application/octet-stream", size: file.size }; };
  reader.readAsDataURL(file);
}
function fileLink(name, title) {
  if (!name) return "";
  return '<a class="link" href="#" data-open-file="' + VS.esc(name) + '" data-file-title="' + VS.esc(title || name) + '" title="Open the file in a new tab">' + VS.icon("file-text") + " " + VS.esc(name) + "</a>";
}
function openFile(name, title) {
  var f = DATA.files[name];
  if (f) {   /* a file uploaded in this session: open it as it is */
    var bin = atob(f.data.split(",")[1]), bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    var url = URL.createObjectURL(new Blob([bytes], { type: f.type }));
    if (!window.open(url, "_blank")) VS.toast("Allow pop-ups to open the file.");
    return;
  }
  var w = window.open("", "_blank");   /* a sample document: a preview page */
  if (!w) { VS.toast("Allow pop-ups to open the file."); return; }
  w.document.write('<!doctype html><html><head><meta charset="utf-8"><title>' + VS.esc(name) + "</title><style>" +
    "body{margin:0;font-family:Inter,Arial,sans-serif;background:#eef1f5;color:#0d2740}header{background:#0d2740;color:#fff;padding:14px 24px;font-weight:700}" +
    "main{max-width:760px;margin:32px auto;background:#fff;border-radius:12px;box-shadow:0 4px 18px rgba(13,39,64,.12);padding:28px}" +
    "h1{font-size:18px;margin:0 0 4px}p{color:#475467;font-size:14px;line-height:1.6}.page{margin-top:20px;height:420px;border:2px dashed #c7d0dc;border-radius:8px;display:flex;align-items:center;justify-content:center;color:#98a2b3;font-size:14px;text-align:center;padding:20px}</style></head><body>" +
    "<header>Valleysoft · Document</header><main><h1>" + VS.esc(title || name) + "</h1><p>File: " + VS.esc(name) + "</p>" +
    '<div class="page">Sample document: the mockup has no real file for the sample data.<br>In the real system the scanned file opens here. Files HR uploads in this session open as they are.</div></main></body></html>');
  w.document.close();
}
document.addEventListener("click", function (e) {
  var a = e.target.closest && e.target.closest("[data-open-file]"); if (!a) return;
  e.preventDefault(); e.stopPropagation();
  openFile(a.getAttribute("data-open-file"), a.getAttribute("data-file-title"));
});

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

  /* Leaves: the employee sends a request; their direct manager (Organization Chart) approves or declines it.
     Requests wait while the manager is on leave. The CEO's requests are approved automatically.
     Approved (and Cancellation requested) requests use up the balance. Sick and Unpaid have no balance.
     overBalance = days beyond the balance when the request was sent; extra = what the manager chose for them. */
  leaveTypes: ["Regular", "Casual", "Sick", "Unpaid"],
  entitlement: { Regular: 21, Casual: 7 },
  leaves: [
    { ref: "LR-0001", employee: "Sara Ahmed",    type: "Regular", from: "2026-01-06", to: "2026-01-08", days: 3,  status: "Approved", requested: "2025-12-28", decided: "2025-12-29", decidedBy: "Karim Nour" },
    { ref: "LR-0002", employee: "Sara Ahmed",    type: "Casual",  from: "2026-02-16", to: "2026-02-16", days: 1,  status: "Approved", requested: "2026-02-15", decided: "2026-02-15", decidedBy: "Karim Nour" },
    { ref: "LR-0003", employee: "Sara Ahmed",    type: "Sick",    from: "2026-03-23", to: "2026-03-25", days: 3,  status: "Approved", requested: "2026-03-23", decided: "2026-03-23", decidedBy: "Karim Nour", reason: "Flu." },
    { ref: "LR-0004", employee: "Hany Ibrahim",  type: "Regular", from: "2026-04-12", to: "2026-04-16", days: 5,  status: "Approved", requested: "2026-03-30", decided: "2026-03-31", decidedBy: "Dina Khaled", reason: "Family trip to Aswan." },
    { ref: "LR-0005", employee: "Sara Ahmed",    type: "Regular", from: "2026-05-03", to: "2026-05-06", days: 4,  status: "Declined", requested: "2026-04-26", decided: "2026-04-27", decidedBy: "Karim Nour", reason: "House move.", note: "Release week: please choose other dates." },
    { ref: "LR-0006", employee: "Rania Adel",    type: "Regular", from: "2026-06-14", to: "2026-06-25", days: 10, status: "Approved", requested: "2026-05-24", decided: "2026-05-25", decidedBy: "Sara Fahmy", reason: "Summer holiday." },
    { ref: "LR-0007", employee: "Youssef Magdy", type: "Casual",  from: "2026-06-30", to: "2026-06-30", days: 1,  status: "Approved", requested: "2026-06-29", decided: "2026-06-29", decidedBy: "Mona Hassan" },
    { ref: "LR-0008", employee: "Sara Ahmed",    type: "Regular", from: "2026-07-12", to: "2026-07-23", days: 10, status: "Approved", requested: "2026-06-21", decided: "2026-06-22", decidedBy: "Karim Nour", reason: "Summer holiday in Dahab." },
    { ref: "LR-0009", employee: "Karim Nour",    type: "Regular", from: "2026-08-09", to: "2026-08-20", days: 10, status: "Approved", requested: "2026-07-19", decided: "2026-07-20", decidedBy: "Mona Hassan" },
    { ref: "LR-0010", employee: "Rania Adel",    type: "Regular", from: "2026-09-06", to: "2026-09-15", days: 8,  status: "Approved", requested: "2026-08-23", decided: "2026-08-24", decidedBy: "Sara Fahmy" },
    { ref: "LR-0011", employee: "Sara Ahmed",    type: "Regular", from: "2026-10-11", to: "2026-10-22", days: 10, status: "Declined", requested: "2026-09-27", decided: "2026-09-28", decidedBy: "Karim Nour", reason: "Trip abroad.", overBalance: 2, note: "Release month: please choose other dates." },
    { ref: "LR-0012", employee: "Nada Salah",    type: "Casual",  from: "2026-11-03", to: "2026-11-03", days: 1,  status: "Approved", requested: "2026-11-02", decided: "2026-11-02", decidedBy: "Dina Khaled" },
    { ref: "LR-0013", employee: "Omar Tarek",    type: "Sick",    from: "2026-11-17", to: "2026-11-18", days: 2,  status: "Approved", requested: "2026-11-17", decided: "2026-11-17", decidedBy: "Karim Nour" },
    { ref: "LR-0014", employee: "Dina Khaled",   type: "Regular", from: "2026-12-06", to: "2026-12-09", days: 4,  status: "Approved", requested: "2026-11-22", decided: "2026-11-23", decidedBy: "Ahmed Sayed" },
    { ref: "LR-0015", employee: "Rania Adel",    type: "Regular", from: "2026-12-21", to: "2026-12-23", days: 3,  status: "Approved", requested: "2026-12-06", decided: "2026-12-07", decidedBy: "Sara Fahmy" },
    { ref: "LR-0016", employee: "Nada Salah",    type: "Casual",  from: "2026-12-23", to: "2026-12-23", days: 1,  status: "Approved", requested: "2026-12-22", decided: "2026-12-22", decidedBy: "Dina Khaled" },
    { ref: "LR-0017", employee: "Rania Adel",    type: "Regular", from: "2026-12-27", to: "2026-12-28", days: 2,  status: "Approved", requested: "2026-12-22", decided: "2026-12-22", decidedBy: "Sara Fahmy", overBalance: 2, extra: "Taken from next year" },
    { ref: "LR-0018", employee: "Mona Hassan",   type: "Regular", from: "2026-12-27", to: "2026-12-31", days: 5,  status: "Pending",  requested: "2026-12-20" },
    { ref: "LR-0019", employee: "Layla Mostafa", type: "Casual",  from: "2026-12-28", to: "2026-12-28", days: 1,  status: "Pending",  requested: "2026-12-22", reason: "Family occasion." },
    { ref: "LR-0020", employee: "Sara Ahmed",    type: "Regular", from: "2026-11-15", to: "2026-11-19", days: 5,  status: "Approved", requested: "2026-11-01", decided: "2026-11-02", decidedBy: "Karim Nour", reason: "Family visit in Alexandria." },
    { ref: "LR-0021", employee: "Karim Nour",    type: "Regular", from: "2026-12-20", to: "2026-12-31", days: 10, status: "Approved", requested: "2026-11-29", decided: "2026-11-30", decidedBy: "Mona Hassan", reason: "Year-end holiday." },
    { ref: "LR-0022", employee: "Sara Ahmed",    type: "Regular", from: "2026-12-27", to: "2026-12-31", days: 5,  status: "Pending",  requested: "2026-12-21", reason: "Family trip to Luxor.", overBalance: 2 },
    { ref: "LR-0023", employee: "Omar Tarek",    type: "Casual",  from: "2026-12-30", to: "2026-12-30", days: 1,  status: "Cancellation requested", requested: "2026-12-10", decided: "2026-12-11", decidedBy: "Karim Nour", cancelReason: "The release moved; I need to be in the office." },
    { ref: "LR-0024", employee: "Youssef Magdy", type: "Unpaid",  from: "2026-09-20", to: "2026-09-22", days: 3,  status: "Approved", requested: "2026-09-06", decided: "2026-09-07", decidedBy: "Mona Hassan", reason: "Personal matter abroad." }
  ],

  /* Settings > Goal Periods: one row per quarter. Goals are added, edited, submitted and approved until addBy;
     the employee and then the manager rate them between rateFrom and rateTo. */
  goalPeriods: [
    { quarter: "Q1 2026", addBy: "2026-01-31", rateFrom: "2026-03-22", rateTo: "2026-04-09" },
    { quarter: "Q2 2026", addBy: "2026-04-30", rateFrom: "2026-06-21", rateTo: "2026-07-09" },
    { quarter: "Q3 2026", addBy: "2026-07-31", rateFrom: "2026-09-20", rateTo: "2026-10-08" },
    { quarter: "Q4 2026", addBy: "2026-10-15", rateFrom: "2026-12-15", rateTo: "2027-01-10" },
    { quarter: "Q1 2027", addBy: "2027-01-15", rateFrom: "2027-03-21", rateTo: "2027-04-08" }
  ],

  /* Settings > Public Holidays: one row per holiday, from one date to another (to empty = one day).
     Every date in the range is left out when leave days are counted. Lunar dates are estimates; HR confirms them each year. */
  holidays: [
    { name: "Coptic Christmas", from: "2026-01-07" }, { name: "Revolution Day (25 January)", from: "2026-01-25" },
    { name: "Eid al-Fitr", from: "2026-03-20", to: "2026-03-22" }, { name: "Sham El-Nessim", from: "2026-04-13" },
    { name: "Sinai Liberation Day", from: "2026-04-26" }, { name: "Labour Day", from: "2026-05-03" },
    { name: "Eid al-Adha", from: "2026-05-26", to: "2026-05-28" }, { name: "Islamic New Year", from: "2026-06-16" },
    { name: "30 June Revolution", from: "2026-06-30" }, { name: "Revolution Day (23 July)", from: "2026-07-23" },
    { name: "Prophet's Birthday", from: "2026-08-25" }, { name: "Armed Forces Day", from: "2026-10-06" },
    { name: "Coptic Christmas", from: "2027-01-07" }, { name: "Revolution Day (25 January)", from: "2027-01-25" },
    { name: "Eid al-Fitr", from: "2027-03-10", to: "2027-03-11" }, { name: "Sinai Liberation Day", from: "2027-04-25" },
    { name: "Sham El-Nessim", from: "2027-05-03" }, { name: "Eid al-Adha", from: "2027-05-16", to: "2027-05-17" },
    { name: "30 June Revolution", from: "2027-06-30" }, { name: "Revolution Day (23 July)", from: "2027-07-22" },
    { name: "Armed Forces Day", from: "2027-10-06" }
  ],

  /* Goals: Draft > Submitted > Approved (or returned to Draft with a comment) > Self-rated > Rated.
     selfResult is the employee's %, result the manager's, which is final. Goals the manager adds start as Approved. */
  goals: [
    { goal: "Ship the payroll export module to production",         employee: "Sara Ahmed",    quarter: "Q1 2026", added: "2026-01-09", approved: "2026-01-12", status: "Rated", selfResult: 100, result: 100 },
    { goal: "Complete the Advanced React certification",             employee: "Sara Ahmed",    quarter: "Q1 2026", added: "2026-01-15", approved: "2026-01-18", status: "Rated", selfResult: 80,  result: 75 },
    { goal: "Reduce API p95 latency below 200 ms",                   employee: "Sara Ahmed",    quarter: "Q1 2026", added: "2026-01-29", approved: "2026-01-30", status: "Rated", selfResult: 60,  result: 40 },
    { goal: "Mentor two junior developers through onboarding",       employee: "Sara Ahmed",    quarter: "Q2 2026", added: "2026-04-06", approved: "2026-04-08", status: "Rated", selfResult: 90,  result: 90 },
    { goal: "Speak at the regional tech conference",                 employee: "Sara Ahmed",    quarter: "Q2 2026", added: "2026-04-20", approved: "2026-04-23", status: "Rated", selfResult: 70,  result: 60 },
    { goal: "Launch the new onboarding checklist",                   employee: "Hany Ibrahim",  quarter: "Q2 2026", added: "2026-04-05", approved: "2026-04-07", status: "Rated", selfResult: 100, result: 100 },
    { goal: "Migrate the reporting service to the new data warehouse", employee: "Sara Ahmed",  quarter: "Q3 2026", added: "2026-07-05", approved: "2026-07-08", status: "Rated", selfResult: 90,  result: 85 },
    { goal: "Document the leave approval process",                   employee: "Rania Adel",    quarter: "Q3 2026", added: "2026-07-06", approved: "2026-07-09", status: "Rated", selfResult: 95,  result: 95 },
    { goal: "Automate the payroll regression suite",                 employee: "Youssef Magdy", quarter: "Q3 2026", added: "2026-07-07", approved: "2026-07-12", status: "Rated", selfResult: 60,  result: 45 },
    { goal: "Automate the code-review checklist",                   employee: "Sara Ahmed",    quarter: "Q3 2026", added: "2026-07-14", approved: "2026-07-16", status: "Approved", desc: "A bot that comments on every pull request with the checklist items it can verify." },
    { goal: "Cut sprint carry-over below 10%",                       employee: "Karim Nour",    quarter: "Q3 2026", added: "2026-07-05", approved: "2026-07-06", status: "Rated", selfResult: 75,  result: 70 },
    { goal: "Lead the design review for the mobile app revamp",      employee: "Sara Ahmed",    quarter: "Q4 2026", added: "2026-10-04", approved: "2026-10-06", status: "Approved" },
    { goal: "Write the payroll module developer guide",              employee: "Sara Ahmed",    quarter: "Q4 2026", added: "2026-10-07", approved: "2026-10-09", status: "Self-rated", selfResult: 90, selfRated: "2026-12-17" },
    { goal: "Run requirement workshops for the CRM upgrade",         employee: "Rania Adel",    quarter: "Q4 2026", added: "2026-10-05", approved: "2026-10-07", status: "Approved" },
    { goal: "Finish CBAP exam preparation",                          employee: "Rania Adel",    quarter: "Q4 2026", added: "2026-10-08", approved: "2026-10-12", status: "Approved" },
    { goal: "Raise automated test coverage to 70%",                  employee: "Youssef Magdy", quarter: "Q4 2026", added: "2026-10-05", approved: "2026-10-11", status: "Approved" },
    { goal: "Hire two developers for the payroll team",              employee: "Karim Nour",    quarter: "Q4 2026", added: "2026-10-04", approved: "2026-10-05", status: "Approved" },
    { goal: "Digitise all employee documents",                       employee: "Hany Ibrahim",  quarter: "Q4 2026", added: "2026-10-04", approved: "2026-10-05", status: "Approved" },
    { goal: "Complete onboarding and the first production release",  employee: "Omar Tarek",    quarter: "Q4 2026", added: "2026-10-08", approved: "2026-10-11", status: "Self-rated", selfResult: 80, selfRated: "2026-12-18" },
    { goal: "Finish the internal Angular training",                  employee: "Layla Mostafa", quarter: "Q4 2026", added: "2026-10-11", approved: "2026-10-11", status: "Approved", addedBy: "Karim Nour" },
    { goal: "Publish two internal tech talks",                       employee: "Sara Ahmed",    quarter: "Q1 2027", added: "2026-12-22", status: "Draft", desc: "One on Angular signals, one on our CI pipeline, recorded for the knowledge base." },
    { goal: "Automate the release pipeline for the payroll services", employee: "Omar Tarek",   quarter: "Q1 2027", added: "2026-12-20", status: "Submitted", desc: "One-click deployment to staging and production, with rollback." },
    { goal: "Build three screens of the leave module",               employee: "Layla Mostafa", quarter: "Q1 2027", added: "2026-12-18", status: "Draft", returnNote: "Please make it measurable: which screens, and by when?" }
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
    { employee: "Rania Adel",    type: "Passport",         desc: "Valid until 2031", file: "passport-emp-1050.png", uploaded: "2025-06-02" },
    { employee: "Karim Nour",    type: "Master Degree",    desc: "MSc Software Engineering, Ain Shams University", file: "master-degree-emp-1010.pdf", uploaded: "2024-01-15" },
    { employee: "Youssef Magdy", type: "Salary Certificate", desc: "For the embassy", file: "salary-certificate-emp-1060.pdf", uploaded: "2026-11-24" },
    /* printed letters (Letter Requests); some have the signed copy scanned back in, some not yet */
    { employee: "Sara Ahmed",    type: "Experience Certificate",   desc: "For a professional certification application", file: "experience-certificate-emp-1042.pdf", uploaded: "2026-06-11" },
    { employee: "Sara Ahmed",    type: "Salary Certificate",       desc: "For a car loan", file: "", uploaded: "" },
    { employee: "Karim Nour",    type: "No Objection Certificate", desc: "Visa for the year-end holiday in Spain", file: "no-objection-certificate-emp-1010.pdf", uploaded: "2026-11-30" },
    { employee: "Layla Mostafa", type: "Internship Certificate",   desc: "For the university graduation file", file: "", uploaded: "" }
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

/* Letter requests: the employee asks, HR prints. Printing adds the letter to Documents. */
/* Samples cover every case: waiting to be printed (one sent today), printed recently (the employee's inbox says
   "Letter ready") and long ago, withdrawn by the employee, and printed for a letter type since archived. */
DATA.letterRequests = [
  { ref: "LTR-0001", employee: "Youssef Magdy", type: "Salary Certificate",             purpose: "For the embassy",                        requested: "2026-11-22", status: "Printed",   printed: "2026-11-24" },
  { ref: "LTR-0002", employee: "Sara Ahmed",    type: "Employment Confirmation Letter", purpose: "For a bank loan application",            requested: "2026-12-21", status: "Requested" },
  { ref: "LTR-0003", employee: "Sara Ahmed",    type: "Experience Certificate",         purpose: "For a professional certification application", requested: "2026-06-10", status: "Printed", printed: "2026-06-11" },
  { ref: "LTR-0004", employee: "Sara Ahmed",    type: "No Objection Certificate",       purpose: "Travel to Jordan",                       requested: "2026-09-20", status: "Withdrawn", withdrawn: "2026-09-21" },
  { ref: "LTR-0005", employee: "Sara Ahmed",    type: "Salary Certificate",             purpose: "For a car loan",                         requested: "2026-12-08", status: "Printed",   printed: "2026-12-09" },
  { ref: "LTR-0006", employee: "Karim Nour",    type: "Salary Certificate",             purpose: "For a UK visa application",              requested: "2026-12-22", status: "Requested" },
  { ref: "LTR-0007", employee: "Karim Nour",    type: "No Objection Certificate",       purpose: "Visa for the year-end holiday in Spain", requested: "2026-11-28", status: "Printed",   printed: "2026-11-30" },
  { ref: "LTR-0008", employee: "Nada Salah",    type: "Employment Confirmation Letter", purpose: "For renting an apartment",               requested: "2026-12-23", status: "Requested" },
  { ref: "LTR-0009", employee: "Omar Tarek",    type: "Employment Confirmation Letter", purpose: "For opening a bank account",             requested: "2026-12-16", status: "Requested" },
  { ref: "LTR-0010", employee: "Rania Adel",    type: "Experience Certificate",         purpose: "For a master's degree application",      requested: "2026-12-10", status: "Withdrawn", withdrawn: "2026-12-11" },
  { ref: "LTR-0011", employee: "Layla Mostafa", type: "Internship Certificate",         purpose: "For the university graduation file",     requested: "2026-10-12", status: "Printed",   printed: "2026-10-13" }
];
DATA.inboxState = {};   /* read / done status of inbox items, per role */
DATA.files = {};        /* copies of files uploaded in this session, by file name, so they can be opened (mockup) */

/* ---------- Session: shared data across pages ----------
   The kit keeps records in memory, one page at a time. The data below is saved when a page is left and read back
   on the next page, so what one role does shows up for the others. A new browser session starts from the samples. */
var DATA_VERSION = 6, RESETTING = false, SAVE_HOOKS = [];
var PERSIST = ["employees", "roles", "leaves", "goals", "goalPeriods", "holidays", "docTypes", "jobCategories", "postings", "candidates", "documents", "letterRequests", "inboxState", "files"];
(function () {
  try {
    var saved = JSON.parse(sessionStorage.getItem("hrData") || "null");
    if (saved && saved.v === DATA_VERSION) PERSIST.forEach(function (k) { if (saved[k]) DATA[k] = saved[k]; });
  } catch (e) { /* unreadable: keep the samples */ }
})();
function saveData() {
  if (RESETTING) return;
  SAVE_HOOKS.forEach(function (f) { f(); });
  var out = { v: DATA_VERSION };
  PERSIST.forEach(function (k) { out[k] = DATA[k]; });
  try { sessionStorage.setItem("hrData", JSON.stringify(out)); }
  catch (e) { out.files = {}; DATA.files = {}; sessionStorage.setItem("hrData", JSON.stringify(out)); }   /* browser storage full: drop the file copies */
}
window.addEventListener("pagehide", saveData);
document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") saveData(); });

/* The kit copies the records it is given (records.map(...)), so records added or deleted on a page would never
   reach DATA. live(list) makes that first map work on the list itself; pass it as records: live(DATA.leaves). */
function live(list) {
  Object.defineProperty(list, "map", { configurable: true, writable: true, value: function (fn) {
    delete list.map; for (var i = 0; i < list.length; i++) fn(list[i], i, list); return list;
  } });
  return list;
}
function nextRef(list, prefix) {
  var n = list.reduce(function (m, r) { var x = parseInt(String(r.ref || "").replace(prefix, ""), 10); return isNaN(x) ? m : Math.max(m, x); }, 0) + 1;
  return prefix + ("000" + n).slice(-4);
}

DATA.employeeNames = DATA.employees.map(function (e) { return e.name; });
DATA.quarters = DATA.goalPeriods.map(function (p) { return p.quarter; });
DATA.team = function (manager) { return DATA.employees.filter(function (e) { return e.manager === manager; }); };

/* ---------- Leaves ---------- */
var LEAVE_STATUSES = ["Pending", "Approved", "Declined", "Withdrawn", "Cancellation requested", "Cancelled"];
var LEAVE_TONES = { Pending: "warning", Approved: "success", Declined: "danger", Withdrawn: "neutral", "Cancellation requested": "warning", Cancelled: "neutral" };
var LEAVE_ICONS = { Regular: ["plane", "call"], Casual: ["clock", "todo"], Sick: ["triangle-alert", "email"], Unpaid: ["wallet", "meeting"] };
function isTakenStatus(s) { return s === "Approved" || s === "Cancellation requested"; }

/* Working days between two dates: Fridays, Saturdays and public holidays are left out */
function holidayOn(iso) { return DATA.holidays.filter(function (h) { return h.from <= iso && (h.to || h.from) >= iso; })[0]; }
DATA.isHoliday = function (iso) { return !!holidayOn(iso); };
DATA.holidayName = function (iso) { var h = holidayOn(iso); return h ? h.name : ""; };
/* Days from one date to another, Fridays and Saturdays left out (used for the length of a holiday) */
DATA.weekdays = function (from, to) {
  to = to || from; if (!from || to < from) return 0;
  var n = 0, d = new Date(from + "T00:00:00"), end = new Date(to + "T00:00:00");
  for (; d <= end; d.setDate(d.getDate() + 1)) if (d.getDay() !== 5 && d.getDay() !== 6) n++;
  return n;
};
DATA.workingDays = function (from, to) {
  if (!from || !to || to < from) return 0;
  var n = 0, d = new Date(from + "T00:00:00"), end = new Date(to + "T00:00:00");
  for (; d <= end; d.setDate(d.getDate() + 1)) {
    var iso = d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
    if (d.getDay() !== 5 && d.getDay() !== 6 && !DATA.isHoliday(iso)) n++;
  }
  return n;
};
/* Balances are per calendar year; a request counts in the year it starts. Days "taken from next year"
   come off the following year's balance. */
function yearOf(iso) { return (iso || TODAY).slice(0, 4); }
/* Days of a type used from the year's balance: approved requests, less extra days the manager made unpaid */
DATA.taken = function (name, type, year) {
  year = year || yearOf(TODAY);
  return DATA.leaves.filter(function (l) { return l.employee === name && l.type === type && isTakenStatus(l.status) && yearOf(l.from) === year; })
    .reduce(function (t, l) { return t + Number(l.days) - (l.extra === "Unpaid" ? Number(l.overBalance) || 0 : 0); }, 0);
};
DATA.left = function (name, type, year) {   /* negative = days already taken from the next year */
  year = year || yearOf(TODAY);
  var prev = String(+year - 1), carried = +year > 2026 ? Math.max(0, -DATA.left(name, type, prev)) : 0;
  return DATA.entitlement[type] - carried - DATA.taken(name, type, year);
};
DATA.unpaidDays = function (name, year) {
  year = year || yearOf(TODAY);
  return DATA.leaves.filter(function (l) { return l.employee === name && isTakenStatus(l.status) && yearOf(l.from) === year; })
    .reduce(function (t, l) { return t + (l.type === "Unpaid" ? Number(l.days) : l.extra === "Unpaid" ? Number(l.overBalance) || 0 : 0); }, 0);
};
DATA.overBy = function (name, type, days, from) {
  if (!DATA.entitlement[type]) return 0;
  return Math.max(0, days - Math.max(0, DATA.left(name, type, yearOf(from))));
};
/* Another open or approved request of the same employee on any of these days */
DATA.overlapping = function (name, from, to, self) {
  return DATA.leaves.filter(function (l) {
    return l !== self && l.employee === name && (l.status === "Pending" || isTakenStatus(l.status)) && l.from <= to && l.to >= from;
  })[0];
};
DATA.onLeaveToday = function () {
  return DATA.leaves.filter(function (l) { return isTakenStatus(l.status) && l.from <= TODAY && l.to >= TODAY; });
};
DATA.approverOf = function (name) { return DATA.employee(name).manager || ""; };
DATA.awayUntil = function (name) {   /* the end of an approved leave covering today */
  var l = DATA.onLeaveToday().filter(function (x) { return x.employee === name; })[0];
  return l ? l.to : "";
};
DATA.waitingNote = function (l) {
  if (l.status !== "Pending" && l.status !== "Cancellation requested") return "";
  var a = DATA.approverOf(l.employee), until = a && DATA.awayUntil(a);
  if (!until) return "";
  return a === ME ? "Waiting for you: you are on leave until " + VS.fmtDate(until) + "." : "Waiting for " + a + ", on leave until " + VS.fmtDate(until) + ".";
};
function leaveStatusCell(v, r) {
  return VS.badge(v, LEAVE_TONES[v] || "neutral") + (Number(r.overBalance) > 0 && v !== "Declined" && v !== "Withdrawn" && v !== "Cancelled"
    ? " " + VS.badge(r.overBalance + " over balance", "warning") : "");
}
function leaveDatesText(l) { return VS.fmtDate(l.from) + (l.to !== l.from ? " – " + VS.fmtDate(l.to) : ""); }
/* Fields every leave view shows, after the request itself */
var LEAVE_RESULT_FIELDS = [   /* view only (form: false), so no section heading: it would show empty in the Edit panel */
  { name: "status", label: "Status", type: "status", form: false, options: LEAVE_STATUSES, tones: LEAVE_TONES, show: function (v, r) { return leaveStatusCell(v, r); } },
  { name: "overBalance", label: "Over balance", form: false, when: function (r) { return Number(r.overBalance) > 0; },
    show: function (v, r) { return VS.esc(v + " day" + (v > 1 ? "s" : "") + " more than the balance when it was sent") + (r.extra ? " · " + VS.badge(r.extra, "info") : ""); } },
  { name: "approver", label: "Approver", form: false, show: function (v, r) {
      var a = DATA.approverOf(r.employee), w = DATA.waitingNote(r);
      return a ? VS.person(a) + (w ? '<span class="cell-sub">' + VS.esc(w) + "</span>" : "") : "Approved automatically (no manager)";
    } },
  { name: "decidedBy", label: "Decided by", form: false, when: function (r) { return !!r.decided; } },
  { name: "decided", label: "Decided on", type: "date", form: false, when: function (r) { return !!r.decided; } },
  { name: "note", label: "Manager's note", form: false, full: true, when: function (r) { return !!r.note; } },
  { name: "cancelReason", label: "Reason for cancelling", form: false, full: true, when: function (r) { return !!r.cancelReason; } },
  { name: "cancelDeclineNote", label: "Cancellation declined", form: false, full: true, when: function (r) { return !!r.cancelDeclineNote; },
    show: function (v, r) { return VS.esc(v) + (r.cancelDecided ? '<span class="cell-sub">On ' + VS.fmtDate(r.cancelDecided) + "</span>" : ""); } }
];

/* Live note under the dates of the leave form: working days, the balance, and a warning when the request
   needs more days than are left. The request can still be sent; the manager decides. */
function leaveFormHint(employee) {
  function update(form) {
    var get = function (n) { var el = form.querySelector('[data-in="' + n + '"]'); return el ? el.value : ""; };
    var field = form.querySelector('[data-field="to"]'); if (!field) return;
    var box = field.querySelector("[data-leave-hint]");
    if (!box) { box = document.createElement("div"); box.setAttribute("data-leave-hint", ""); box.className = "field-help"; field.insertBefore(box, field.querySelector(".field-error")); }
    var type = get("type"), days = DATA.workingDays(get("from"), get("to"));
    if (!get("from") || !get("to") || !type) { box.innerHTML = "Fridays, Saturdays and public holidays are not counted."; return; }
    var text = "<strong>" + days + " working day" + (days === 1 ? "" : "s") + "</strong>";
    if (DATA.entitlement[type]) {
      var year = get("from").slice(0, 4), left = DATA.left(employee, type, year), over = DATA.overBy(employee, type, days, get("from"));
      text += " · " + Math.max(0, left) + " " + type.toLowerCase() + " day" + (left === 1 ? "" : "s") + " left in " + year + (left < 0 ? " (" + -left + " already taken from " + (+year + 1) + ")" : "");
      if (over) text += "<br>" + VS.badge(over + " day" + (over > 1 ? "s" : "") + " over your balance", "warning") + " You can still send it; your manager decides whether the extra days come from next year or are unpaid.";
    } else text += " · " + type + " leave has no balance; your manager still approves it.";
    box.innerHTML = text;
  }
  new MutationObserver(function () {
    document.querySelectorAll(".drawer form:not([data-hinted])").forEach(function (form) {
      if (!form.querySelector('[data-in="from"]')) return;
      form.setAttribute("data-hinted", "");
      ["input", "change"].forEach(function (ev) { form.addEventListener(ev, function () { update(form); }); });
      update(form);
    });
  }).observe(document.body, { childList: true, subtree: true });
}

/* ---------- Goals ---------- */
var GOAL_STATUSES = ["Draft", "Submitted", "Approved", "Self-rated", "Rated"];
var GOAL_TONES = { Draft: "neutral", Submitted: "warning", Approved: "info", "Self-rated": "primary", Rated: "success" };
DATA.period = function (q) { return DATA.goalPeriods.filter(function (p) { return p.quarter === q; })[0] || {}; };
DATA.canAddGoals = function (q) { var p = DATA.period(q); return !!p.addBy && TODAY <= p.addBy; };
DATA.canRate = function (q) { var p = DATA.period(q); return !!p.rateFrom && TODAY >= p.rateFrom && TODAY <= p.rateTo; };
DATA.openQuarters = function () { return DATA.quarters.filter(DATA.canAddGoals); };
DATA.rateWindowClosed = function (q) { var p = DATA.period(q); return !!p.rateTo && TODAY > p.rateTo; };
/* The manager rates a self-rated goal from the day rating opens, and an approved goal the employee never rated
   once the rating window has closed, so no goal is left without a final rating. */
DATA.managerCanRate = function (g) {
  var p = DATA.period(g.quarter);
  return (g.status === "Self-rated" && !!p.rateFrom && TODAY >= p.rateFrom) || (g.status === "Approved" && DATA.rateWindowClosed(g.quarter));
};
function resultCell(v) { return v == null || v === "" ? "" : pctMeter(Number(v), [80, 50]); }
/* Status badge, plus a flag when the employee missed the rating window (the manager then rates the goal alone) */
function goalStatusCell(g) {
  var missed = g.status === "Approved" && DATA.rateWindowClosed(g.quarter);
  var flag = missed ? VS.badge(g.employee === ME ? "You did not rate it" : "Not rated by employee", "warning").replace("<span ", '<span style="white-space:normal;max-width:110px;line-height:1.3" ') : "";
  return VS.badge(g.status, GOAL_TONES[g.status] || "neutral") + (flag ? '<span style="display:block;margin-top:4px">' + flag + "</span>" : "");
}
var GOAL_RESULT_FIELDS = [   /* view only, so no section heading (it would show empty in the Edit panel) */
  { name: "status", label: "Status", type: "status", form: false, options: GOAL_STATUSES, tones: GOAL_TONES, show: function (v, r) { return goalStatusCell(r); } },
  { name: "addedBy", label: "Added by", form: false, when: function (r) { return !!r.addedBy && r.addedBy !== r.employee; } },
  { name: "returnNote", label: "Manager's comment", form: false, full: true, when: function (r) { return !!r.returnNote; } },
  { name: "approved", label: "Approved on", type: "date", form: false, when: function (r) { return !!r.approved; } },
  { name: "selfResult", label: "Employee's rating", type: "number", form: false, when: function (r) { return (r.selfResult != null && r.selfResult !== "") || r.status === "Rated"; },
    show: function (v, r, inList) { return v == null || v === "" ? (r.status === "Rated" ? '<span class="cell-muted">Did not rate</span>' : "") : resultCell(v); } },
  { name: "result", label: "Manager's rating (final)", type: "number", form: false, show: function (v, r, inList) {
      return v == null || v === "" ? (inList ? "" : '<span class="cell-muted">Rated by the manager between ' + VS.fmtDate(DATA.period(r.quarter).rateFrom) + " and " + VS.fmtDate(DATA.period(r.quarter).rateTo) + "</span>") : resultCell(v);
    } }
];
var pct100 = function (v) { return v === "" || isNaN(Number(v)) || Number(v) < 0 || Number(v) > 100 ? "Enter a number from 0 to 100." : ""; };

/* ---------- Letters ---------- */
var LETTER_STATUSES = ["Requested", "Printed", "Withdrawn"], LETTER_TONES = { Requested: "warning", Printed: "success", Withdrawn: "neutral" };
DATA.letterTypes = function () { return DATA.docTypes.filter(function (t) { return t.active !== false && (t.template || "").trim(); }).map(function (t) { return t.name; }); };
/* Fills the document type's print template with the employee's details and opens it for printing */
function printLetter(r) {
  var e = DATA.employee(r.employee), long = { day: "numeric", month: "long", year: "numeric" };
  function d(iso) { return new Date(iso).toLocaleDateString("en-GB", long); }
  var values = { "Employee Name": e.name, "Employee ID": e.empId, "Job Title": e.role, "Department": e.department, "Join Date": d(e.contractStart),
    "Employment Type": (e.type || "").toLowerCase(), "Manager": e.manager, "Today": d(TODAY) };
  var body = DATA.docType(r.type).template.trim().split(/\n\s*\n/).map(function (p) {
    return "<p>" + VS.esc(p).replace(/\{\{\s*([^}]+?)\s*\}\}/g, function (m, f) { return f in values ? "<b>" + VS.esc(values[f]) + "</b>" : m; }) + "</p>";
  }).join("");
  var w = window.open("", "_blank");
  if (!w) { VS.toast("Allow pop-ups to print the letter."); return; }
  w.document.write('<!doctype html><html><head><meta charset="utf-8"><title>' + VS.esc(r.type + " – " + r.employee) + "</title><style>" +
    "@page{size:A4;margin:22mm 20mm}body{font-family:Georgia,serif;color:#1a1a1a;max-width:720px;margin:0 auto;padding:28px}" +
    "header{border-bottom:3px solid #2ec5e6;padding-bottom:12px;margin-bottom:26px;font:800 23px Arial,sans-serif;color:#0d2740}" +
    "h1{font-size:16px;text-transform:uppercase;text-align:center;text-decoration:underline;margin:0 0 24px}p{font-size:14px;line-height:1.9;text-align:justify}" +
    ".meta{font:12px Arial,sans-serif;color:#475467;margin-bottom:22px}.sign{margin-top:52px;font:14px Arial,sans-serif}</style></head><body>" +
    "<header>Valleysoft</header><div class=\"meta\">Date: " + VS.esc(values.Today) + "</div><h1>" + VS.esc(r.type) + "</h1>" + body +
    '<div class="sign">Hany Ibrahim<br>HR Manager</div><script>window.onload=function(){window.print()}<\/script></body></html>');
  w.document.close();
}

DATA.score = function (c) { return Number(c.human) > 0 ? Number(c.human) : Number(c.ai); };

/* ---------- Inbox: items the system raises, per role ----------
   key = stable id, so read / done survives between pages (DATA.inboxState). */
DATA.inboxFor = function (role, me) {
  var items = [], recent = addDays(TODAY, -30);
  function add(o) { o.status = (DATA.inboxState[role + ":" + o.title] || o.status || "Unread"); items.push(o); }
  if (role === "hr") {
    DATA.alerts().forEach(function (a) {
      add(a.kind === "Probation"
        ? { title: "Probation ending – " + a.employee, type: "Probation", kind: "Action needed", received: addDays(a.date, -15),
            details: "Probation ends on " + VS.fmtDate(a.date) + " (in " + a.days + " days). Confirm the employee or extend the probation.", link: "Employees.html#view/" + VS.slug(a.employee) }
        : { title: "Contract ending – " + a.employee, type: "Contract renewal", kind: "Action needed", received: addDays(a.date, -60),
            details: "The contract ends on " + VS.fmtDate(a.date) + " (in " + a.days + " days). Prepare a renewal or offboarding.", link: "Employees.html#view/" + VS.slug(a.employee) });
    });
    var missing = DATA.missingDocs();
    Object.keys(missing).forEach(function (n) {
      add({ title: "Missing document – " + n, type: "Document", kind: "Action needed", received: "2026-12-20", status: n === "Nada Salah" ? "Read" : "Unread",
        details: missing[n].join(" and ") + (missing[n].length > 1 ? " are" : " is") + " mandatory but no file has been uploaded.", link: "Documents.html" });
    });
    DATA.letterRequests.filter(function (l) { return l.status === "Requested"; }).forEach(function (l) {
      add({ title: "Letter request – " + l.employee, type: "Letter", kind: "Action needed", received: l.requested,
        details: l.type + ", " + l.purpose + ". Print it from Letter Requests.", link: "LetterRequests.html#view/" + VS.slug(l.ref) });
    });
    DATA.candidates.filter(function (c) { return !(Number(c.human) > 0) && c.ai >= 85 && DATA.posting(c.posting).status === "Open"; }).forEach(function (c) {
      add({ title: "New candidate – " + c.posting, type: "Recruitment", kind: "Action needed", received: c.applied,
        details: c.name + " scored " + c.ai + "% on the AI evaluation. Ready for human review.", link: "Candidates.html#view/" + VS.slug(c.name) });
    });
    add({ title: "Birthday today – Karim Nour", type: "Birthday", kind: "Information", received: TODAY, details: "Karim from Development is celebrating his birthday today." });
    add({ title: "Work anniversary – Rania Adel", type: "Anniversary", kind: "Information", received: "2026-12-19", status: "Read", details: "Rania completed 5 years at Valleysoft on 19 Dec 2026." });
    return items;
  }
  if (role === "manager") {   /* what waits for the manager, then the manager's own items below */
    DATA.leaves.filter(function (l) { return DATA.approverOf(l.employee) === me && (l.status === "Pending" || l.status === "Cancellation requested"); }).forEach(function (l) {
      var cancel = l.status === "Cancellation requested";
      add({ title: (cancel ? "Cancellation request – " : "Leave request – ") + l.employee + " (" + l.ref + ")", type: "Leave", kind: "Action needed", received: cancel ? addDays(l.from, -20) : l.requested,
        details: l.type + " leave, " + leaveDatesText(l) + ", " + l.days + " day" + (l.days > 1 ? "s" : "") + "." + (Number(l.overBalance) > 0 && !cancel ? " " + l.overBalance + " days over balance." : "") + (cancel ? " " + (l.cancelReason || "") : ""),
        link: "TeamLeaves.html#view/" + VS.slug(l.ref) });
    });
    DATA.goals.filter(function (g) { return DATA.approverOf(g.employee) === me && ((g.status === "Submitted" && DATA.canAddGoals(g.quarter)) || DATA.managerCanRate(g)); }).forEach(function (g) {
      var rate = g.status !== "Submitted", unrated = g.status === "Approved";
      add({ title: (rate ? "Goal to rate – " : "Goal to approve – ") + g.employee + ": " + g.goal, type: "Goal", kind: "Action needed", received: rate ? g.selfRated || DATA.period(g.quarter).rateTo : g.added,
        details: unrated ? g.employee + " did not rate it before " + VS.fmtDate(DATA.period(g.quarter).rateTo) + ". Give the final rating."
          : rate ? g.employee + " rated it " + g.selfResult + "%. Give your final rating." : g.quarter + ". Approve it or return it with a comment by " + VS.fmtDate(DATA.period(g.quarter).addBy) + ".",
        link: "TeamGoals.html#view/" + VS.slug(g.goal) });
    });
    DATA.alerts().filter(function (a) { return DATA.approverOf(a.employee) === me; }).forEach(function (a) {
      add({ title: a.kind + " ending – " + a.employee, type: a.kind === "Probation" ? "Probation" : "Contract renewal", kind: "Information", received: addDays(a.date, -15),
        details: (a.kind === "Probation" ? "Probation" : "The contract") + " ends on " + VS.fmtDate(a.date) + ". HR will ask for your feedback.", link: "MyTeam.html#view/" + VS.slug(a.employee) });
    });
  }
  /* the user's own items (employee and manager) */
  DATA.leaves.filter(function (l) { return l.employee === me && l.decided && l.decided >= recent && ["Approved", "Declined", "Cancelled"].indexOf(l.status) !== -1; }).forEach(function (l) {
    add({ title: "Leave " + l.status.toLowerCase() + " – " + l.ref, type: "Leave", kind: "Information", received: l.decided,
      details: "Your " + l.type.toLowerCase() + " leave, " + leaveDatesText(l) + ", was " + l.status.toLowerCase() + " by " + (l.decidedBy || "your manager") + "." + (l.note ? " " + l.note : ""),
      link: "MyLeaves.html#view/" + VS.slug(l.ref) });
  });
  DATA.leaves.filter(function (l) { return l.employee === me && l.cancelDeclineNote && l.cancelDecided >= recent; }).forEach(function (l) {
    add({ title: "Cancellation declined – " + l.ref, type: "Leave", kind: "Information", received: l.cancelDecided,
      details: "Your " + l.type.toLowerCase() + " leave, " + leaveDatesText(l) + ", stays approved. " + l.cancelDeclineNote, link: "MyLeaves.html#view/" + VS.slug(l.ref) });
  });
  DATA.goals.filter(function (g) { return g.employee === me; }).forEach(function (g) {
    if (g.status === "Draft" && g.returnNote) add({ title: "Goal returned – " + g.goal, type: "Goal", kind: "Action needed", received: g.added,
      details: "Your manager's comment: " + g.returnNote, link: "MyGoals.html#view/" + VS.slug(g.goal) });
    if (g.status === "Approved" && g.approved >= recent && g.addedBy !== me) add({ title: "Goal approved – " + g.goal, type: "Goal", kind: "Information", received: g.approved,
      details: (g.addedBy && g.addedBy !== me ? "Added by " + g.addedBy + ". " : "Your manager approved it. ") + g.quarter + ".", link: "MyGoals.html#view/" + VS.slug(g.goal) });
    if (g.status === "Rated" && g.rated >= recent) add({ title: "Goal rated – " + g.goal, type: "Goal", kind: "Information", received: g.rated,
      details: "Final rating " + g.result + "% (your own rating " + g.selfResult + "%).", link: "MyGoals.html#view/" + VS.slug(g.goal) });
    if (g.status === "Approved" && DATA.canRate(g.quarter)) add({ title: "Rate your goal – " + g.goal, type: "Goal", kind: "Action needed", received: DATA.period(g.quarter).rateFrom,
      details: "Enter how much you accomplished by " + VS.fmtDate(DATA.period(g.quarter).rateTo) + ". Your manager rates it after you.", link: "MyGoals.html#view/" + VS.slug(g.goal) });
  });
  DATA.letterRequests.filter(function (l) { return l.employee === me && l.status === "Printed" && l.printed >= recent; }).forEach(function (l) {
    add({ title: "Letter ready – " + l.type, type: "Letter", kind: "Information", received: l.printed, details: "Collect it from HR.", link: "MyLetters.html#view/" + VS.slug(l.ref) });
  });
  (DATA.missingDocs()[me] || []).forEach(function (t) {
    add({ title: "Bring your " + t + " to HR", type: "Document", kind: "Action needed", received: "2026-12-20", details: "It is mandatory and HR has no copy yet.", link: "MyDocuments.html" });
  });
  return items;
};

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
      show: function (v, r) { return v ? fileLink(v, "CV – " + r.name) : VS.badge("No CV", "neutral"); } },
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
  filters: ["posting", "status", "applied"]
};
DATA.candidates.forEach(function (c) {   /* audit date, ranking score and CV name on the shared records */
  if (!c.created) c.created = stamp(c.applied, "12:40");
  if (c.score == null) c.score = DATA.score(c);
  if (c.cv == null) c.cv = "cv-" + VS.slug(c.name) + ".pdf";
});
