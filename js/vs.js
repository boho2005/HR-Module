/* Valleysoft UI kit: portal shell + list / full-screen view / edit drawer / board / dashboard / report.
   Plain JavaScript, no dependencies, works from file://. Do not edit it per project: pages are
   described with VS.site(), VS.list(), VS.board(), VS.page() and VS.report().
   The options are documented in references/kit-reference.md. Data lives in memory: a reload restores it. */
(function () {
  "use strict";
  var VS = window.VS = { version: "1.1.0" };
  var site = {};

  /* ---- 1. Small helpers ------------------------------------------------ */
  function esc(t) {
    return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; });
  }
  function icon(name, cls) { return '<svg class="icon' + (cls ? " " + cls : "") + '"><use href="#i-' + name + '"/></svg>'; }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function on(el, type, fn) { if (el) el.addEventListener(type, fn); }
  function slug(t) { return String(t).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, ""); }
  function initials(n) { var p = String(n).trim().split(/\s+/); return ((p[0] || "?")[0] + (p.length > 1 ? p[p.length - 1][0] : "")).toUpperCase(); }
  function num(v) { return v == null || v === "" ? NaN : Number(String(v).replace(/,/g, "")); }
  function thousands(v) { var n = num(v); return isNaN(n) ? String(v == null ? "" : v) : n.toLocaleString("en-US"); }
  function empty(v) { return v == null || v === "" || (Array.isArray(v) && !v.length); }
  function pad(n) { return ("0" + n).slice(-2); }
  function isoOf(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function today() { return site.today || isoOf(new Date()); }
  function fmtDate(iso) {
    if (!iso) return "—";
    var d = new Date(iso + "T00:00:00");
    return d.getDate() + " " + d.toLocaleString("en-US", { month: "short" }) + " " + d.getFullYear();
  }
  function now() { var d = new Date(), t = today().split("-"); return t[2] + "/" + t[1] + "/" + t[0] + ", " + pad(d.getHours()) + ":" + pad(d.getMinutes()); }
  function badge(text, tone) { return '<span class="badge badge--' + (tone || "neutral") + '">' + esc(text) + "</span>"; }
  function avatar(n) { return '<span class="avatar avatar--sm" title="' + esc(n) + '">' + esc(initials(n)) + "</span>"; }
  function person(n) { return '<span class="person">' + avatar(n) + esc(n) + "</span>"; }
  /* "Leave Requests" -> "leave requests"; abbreviations such as "HR" keep their capitals */
  function lower(t) { return t.split(" ").map(function (w) { return w.length > 1 && w === w.toUpperCase() ? w : w.toLowerCase(); }).join(" "); }
  VS.esc = esc; VS.icon = icon; VS.badge = badge; VS.fmtDate = fmtDate; VS.today = today; VS.slug = slug; VS.person = person; VS.num = num;

  /* ---- 2. Shell -------------------------------------------------------- */
  var PRIORITY = ["Normal", "Medium", "High", "Very high"];
  var CURRENCIES = ["EGP", "USD", "EUR", "SAR", "AED"];

  VS.site = function (s) { site = s; };

  function homePage() { return (site.menu && site.menu[0] && site.menu[0].items[0].href) || "index.html"; }

  function shell(title) {
    var file = (location.pathname.split("/").pop() || "index.html").toLowerCase(), home = homePage();
    var menu = (site.menu || []).map(function (g, i) {
      var has = g.items.some(function (it) { return it.href.toLowerCase() === file; });
      var open = has || g.open !== false;
      return '<li><button class="side-nav__group-btn" type="button" aria-expanded="' + open + '" aria-controls="nav-' + i + '">' + icon(g.icon, "icon--nav") +
        '<span class="side-nav__group-label">' + esc(g.label) + "</span>" + icon("chevron-right", "icon--sm side-nav__chevron") + "</button>" +
        '<ul class="side-nav__children" id="nav-' + i + '"' + (open ? "" : " hidden") + ">" + g.items.map(function (it) {
          var here = it.href.toLowerCase() === file;
          return '<li><a class="side-nav__child' + (here ? " is-active" : "") + '"' + (here ? ' aria-current="page"' : "") + ' href="' + esc(it.href) + '">' + esc(it.label) + "</a></li>";
        }).join("") + "</ul></li>";
    }).join("");
    var quick = !site.quick ? "" : '<div class="dropdown" data-dropdown><button class="btn btn--primary btn--sm" type="button" aria-expanded="false">' + icon("plus") + " New " + icon("chevron-down", "icon--sm") +
      '</button><div class="dropdown__menu">' + site.quick.map(function (q) { return '<a class="dropdown__item" href="' + esc(q.href) + '">' + icon(q.icon || "plus") + " " + esc(q.label) + "</a>"; }).join("") + "</div></div>";
    var user = site.user || "Ahmed Hassan", d = new Date();
    var time = ((d.getHours() + 11) % 12 + 1) + ":" + pad(d.getMinutes()) + (d.getHours() < 12 ? " AM" : " PM");
    var root = document.createElement("div");
    root.innerHTML = '<div class="app"><header class="app-header">' +
      '<button class="app-header__menu-toggle" type="button" data-nav-toggle aria-label="Open navigation">' + icon("menu", "icon--xl") + "</button>" +
      '<a class="app-header__brand" href="' + esc(home) + '"><img src="assets/logo.png" alt="Valleysoft" width="109" height="28"></a><div class="app-header__slot"></div>' +
      '<div class="app-header__content"><span class="app-header__date">' + today() + " " + time + "</span></div>" +
      '<div class="app-header__actions">' + quick + '<div class="dropdown" data-dropdown><button class="user-btn" type="button" aria-expanded="false"><span class="avatar avatar--sm avatar--chrome">' + esc(initials(user)) +
      '</span><span class="user-btn__name">' + esc(user) + "</span>" + icon("chevron-down", "icon--sm") + '</button><div class="dropdown__menu dropdown__menu--wide"><div class="dropdown__header"><p class="dropdown__title">' + esc(user) +
      '</p><p class="dropdown__meta">' + esc(site.role || "") + "</p></div></div></div></div></header>" +
      '<div class="app-body"><aside class="side-nav" aria-label="' + esc(site.module) + ' navigation"><ul class="side-nav__list">' + menu +
      '</ul></aside><div class="nav-backdrop"></div><main class="app-content"></main></div></div>';
    var app = root.firstChild;
    document.body.appendChild(app);
    document.title = title + " · " + site.module + " · Valleysoft";
    $$(".side-nav__group-btn", app).forEach(function (b) {
      on(b, "click", function () { var o = b.getAttribute("aria-expanded") !== "true"; b.setAttribute("aria-expanded", o); b.nextElementSibling.hidden = !o; });
    });
    on($("[data-nav-toggle]", app), "click", function () { app.classList.toggle("nav-open"); });
    on($(".nav-backdrop", app), "click", function () { app.classList.remove("nav-open"); });
    $$("[data-dropdown]", app).forEach(function (dd) {
      on($("button", dd), "click", function () { dd.classList.toggle("is-open"); $("button", dd).setAttribute("aria-expanded", dd.classList.contains("is-open")); });
    });
    var t = document.createElement("div");
    t.className = "toast"; t.hidden = true; t.setAttribute("role", "status");
    t.innerHTML = icon("circle-check", "icon--lg") + '<span class="toast__text"></span><button class="icon-btn icon-btn--sm" type="button" aria-label="Dismiss">' + icon("x") + "</button>";
    document.body.appendChild(t);
    on($("button", t), "click", function () { t.hidden = true; });
    return $("main", app);
  }

  var toastTimer;
  function toast(text) {
    var t = $(".toast"); $(".toast__text", t).textContent = text; t.hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.hidden = true; }, 3200);
  }
  VS.toast = toast;

  function header(o) {
    var crumbs = ['<a href="' + esc(homePage()) + '">' + esc(site.module) + "</a>"];
    if (o.group) crumbs.push('<span class="cell-muted">' + esc(o.group) + "</span>");
    if (o.back) crumbs.push('<a class="cell-muted" href="#">' + esc(o.back) + "</a>");
    crumbs.push("<span>" + esc(o.title) + "</span>");
    return '<div class="page-header"><div class="page-header__text"><nav class="breadcrumb" aria-label="Breadcrumb">' + crumbs.join(icon("chevron-right")) + '</nav><h1 class="page-header__title" tabindex="-1">' + esc(o.title) +
      '</h1><p class="page-header__desc">' + esc(o.desc || "") + '</p></div><div class="page-header__actions">' + (o.actions || "") + "</div></div>";
  }

  /* Popovers (filters, columns): one open at a time, closed by an outside click or Escape */
  function closePops(except) {
    $$("[data-pop]").forEach(function (b) { if (b !== except) { b.setAttribute("aria-expanded", "false"); b.nextElementSibling.hidden = true; } });
    $$("[data-dropdown].is-open").forEach(function (d) { if (d !== except) d.classList.remove("is-open"); });
  }
  document.addEventListener("click", function (e) {
    var w = e.target.closest(".filter-wrap"), dd = e.target.closest("[data-dropdown]");
    closePops(dd || (w && $("[data-pop]", w)));
    var b = e.target.closest("[data-pop]");
    if (b) { var o = b.getAttribute("aria-expanded") !== "true"; b.setAttribute("aria-expanded", o); b.nextElementSibling.hidden = !o; }
  });

  /* ---- 3. Fields: how a value is shown, sorted, edited ------------------ */
  function currencyKey(f) { return f.name + "_currency"; }
  function tileOf(f, v) {
    var t = (f.icons || {})[v];
    return t ? '<span class="activity__icon activity__icon--' + (t[1] || "call") + '" title="' + esc(v) + '">' + icon(t[0]) + "</span>" : "";
  }
  function stars(v) {
    v = Number(v) || 0;
    return v ? '<span class="stars" title="' + PRIORITY[v] + '">' + [1, 2, 3].map(function (i) { return icon("star", i <= v ? "is-on" : ""); }).join("") + "</span>" : "";
  }
  /* compact = in a list or card; otherwise in the full-screen view */
  function show(f, rec, compact) {
    var v = rec[f.name];
    if (f.show) return f.show(v, rec, compact);
    if (f.type === "active") return v === false ? badge("Archived", "neutral") : badge("Active", "success");
    if (f.type === "check") return v ? '<span class="bool bool--yes">' + icon("check", "icon--sm") + " Yes</span>" : '<span class="cell-muted">No</span>';
    if (f.type === "priority") return Number(v) ? '<span class="title-line">' + stars(v) + (compact ? "" : PRIORITY[Number(v)]) + "</span>" : (compact ? "" : PRIORITY[0]);
    if (empty(v)) return "—";
    switch (f.type) {
      case "status": return badge(v, (f.tones || {})[v]);
      case "person": return compact && f.avatarOnly ? avatar(v) : person(v);
      case "people": return compact ? '<span class="avatar-stack">' + v.map(avatar).join("") + "</span>" : '<span class="people">' + v.map(person).join("") + "</span>";
      case "tags": return v.map(function (t) { return '<span class="tag-chip tag--' + ((f.tones || {})[t] || "slate") + '">' + esc(t) + "</span>"; }).join(" ");
      case "chips": return esc(v.join(", "));
      case "date": return '<span class="nowrap">' + fmtDate(v) + "</span>";
      case "money": return '<span class="nowrap">' + esc((rec[currencyKey(f)] || "EGP") + " " + thousands(v)) + "</span>";
      case "number": return esc((f.prefix ? f.prefix + " " : "") + thousands(v) + (f.suffix ? (f.suffix === "%" ? "%" : " " + f.suffix) : ""));
      case "color": return '<span class="tag-chip tag--' + esc(v) + '">' + esc(v.charAt(0).toUpperCase() + v.slice(1)) + "</span>";
    }
    if (f.link) return '<a class="link" href="' + esc(typeof f.link === "function" ? f.link(v, rec) : f.link + "#view/" + slug(v)) + '">' + esc(v) + "</a>";
    if (f.icons && !compact) return '<span class="person">' + tileOf(f, v) + esc(v) + "</span>";
    return esc(v);
  }
  function sortKey(f, rec) {
    var v = rec[f.name];
    if (f.type === "money" || f.type === "number" || f.type === "priority") { var n = num(v); return isNaN(n) ? -Infinity : n; }
    if (f.type === "active") return v === false ? 1 : 0;
    if (f.type === "status" && Array.isArray(f.options)) return f.options.indexOf(v);
    return (Array.isArray(v) ? v.join() : String(v == null ? "" : v)).toLowerCase();
  }
  function choices(f, value) {
    var o = (typeof f.options === "function" ? f.options() : f.options || []).slice();
    if (value && !Array.isArray(value) && o.indexOf(value) === -1) o.unshift(value);
    return o;
  }

  var COLORS = ["slate", "blue", "navy", "cyan", "green", "amber", "orange", "red"];
  function comboHtml(id, ph, value, attrs) {
    return '<div class="combobox" ' + (attrs || "") + '><div class="input-icon">' + icon("search") + '<input class="input" id="' + id + '" type="text" role="combobox" autocomplete="off" aria-expanded="false" aria-controls="' + id +
      '-list" placeholder="' + esc(ph) + '" value="' + esc(value) + '"><button class="combobox__clear" type="button" aria-label="Clear"' + (value ? "" : " hidden") + ">" + icon("x", "icon--sm") +
      '</button></div><ul class="combobox__list" id="' + id + '-list" role="listbox" hidden></ul></div>';
  }
  /* Type to search, pick one. o = {options(), value, pick(v), multi} */
  function wireCombo(box, o) {
    var input = $("input", box), list = $(".combobox__list", box), clear = $(".combobox__clear", box), value = o.value || "", at = -1;
    function items() { return $$("[role=option]", list); }
    function mark(i) {
      var all = items();
      all.forEach(function (x) { x.classList.remove("is-active"); });
      at = all.length ? (i + all.length) % all.length : -1;
      if (at >= 0) { all[at].classList.add("is-active"); all[at].scrollIntoView({ block: "nearest" }); }
    }
    function open(words) {
      words = words.trim().toLowerCase();
      var all = o.options().filter(function (v) { return v.toLowerCase().indexOf(words) !== -1; });
      list.innerHTML = all.map(function (v) { return '<li role="option" aria-selected="' + (v === value) + '" data-value="' + esc(v) + '">' + esc(v) + "</li>"; }).join("") || '<li class="combobox__none">No match found</li>';
      list.hidden = false; input.setAttribute("aria-expanded", "true"); at = -1;
      if (words && all.length) mark(0);
    }
    function close() { list.hidden = true; input.setAttribute("aria-expanded", "false"); input.value = value; }
    function set(v) { value = o.multi ? "" : v; clear.hidden = !value; close(); }
    function pick(v) { set(v); o.pick(v); }
    on(input, "focus", function () { input.select(); open(""); });
    on(input, "click", function () { if (list.hidden) open(""); });
    on(input, "input", function () { open(input.value); });
    on(input, "blur", close);
    on(input, "keydown", function (e) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); if (list.hidden) open(""); else mark(at + (e.key === "ArrowDown" ? 1 : at < 0 ? 0 : -1)); }
      else if (e.key === "Enter") { if (!list.hidden) { e.preventDefault(); if (at >= 0) pick(items()[at].getAttribute("data-value")); } }
      else if (e.key === "Escape" && !list.hidden) { e.stopPropagation(); close(); }
    });
    on(list, "mousedown", function (e) { e.preventDefault(); });
    on(list, "click", function (e) { var li = e.target.closest("[role=option]"); if (li) pick(li.getAttribute("data-value")); });
    on(clear, "click", function () { pick(""); });
    return { set: set };
  }

  function chip(f, x) {
    return '<span class="chip" data-chip="' + esc(x) + '">' + (f.type === "people" ? avatar(x) : "") + "<span>" + esc(x) + '</span><button type="button" aria-label="Remove">' + icon("x", "icon--xs") + "</button></span>";
  }
  function selectHtml(id, name, opts, val, cls) {
    return '<span class="select-wrap ' + (cls || "select-wrap--block") + '"><select class="select" data-in="' + name + '" id="' + id + '">' + opts.map(function (x) {
      return '<option value="' + esc(x) + '"' + (x === val ? " selected" : "") + ">" + esc(x || "Select…") + "</option>";
    }).join("") + "</select>" + icon("chevron-down") + "</span>";
  }
  function radios(f, id, v, values, body) {
    return values.map(function (x) { return '<label' + (f.type === "color" ? ' class="swatch" title="' + x + '"' : "") + '><input type="radio" name="' + id + '" value="' + esc(x) + '"' + (x === v ? " checked" : "") + ">" + body(x) + "</label>"; }).join("");
  }
  function control(f, rec, p) {
    var id = p + f.name, v = rec[f.name], ph = ' placeholder="' + esc(f.placeholder || "") + '"', ro = f.readonly ? " readonly" : "";
    switch (f.type) {
      case "textarea": return '<textarea class="textarea" id="' + id + '" data-in="' + f.name + '"' + ph + ro + ">" + esc(v) + "</textarea>";
      case "select": case "status":
        var o = choices(f, v); if (empty(v)) o.unshift("");
        return selectHtml(id, f.name, o, v);
      case "choice": return '<div class="segmented" role="radiogroup" data-radio="' + f.name + '">' + radios(f, id, v, f.options, function (x) { return "<span>" + (f.icons && f.icons[x] ? icon(f.icons[x][0], "icon--sm") : "") + esc(x) + "</span>"; }) + "</div>";
      case "color": return '<div class="swatches" role="radiogroup" data-radio="' + f.name + '">' + radios(f, id, v, COLORS, function (x) { return '<span class="tag--' + x + '">' + icon("check", "icon--sm") + "</span>"; }) + "</div>";
      case "priority": return '<div class="star-input" data-radio="' + f.name + '">' + [3, 2, 1].map(function (n) {
        return '<input type="radio" id="' + id + n + '" name="' + id + '" value="' + n + '"' + (Number(v) === n ? " checked" : "") + '><label for="' + id + n + '" title="' + PRIORITY[n] + '">' + icon("star") + "</label>";
      }).join("") + "</div>";
      case "lookup": case "person": return comboHtml(id, f.placeholder || "Search…", v || "", 'data-combo="' + f.name + '" data-value="' + esc(v) + '"');
      case "people": case "tags": case "chips":
        var free = f.type === "chips";
        return '<div class="chips-input" data-chips="' + f.name + '">' + (v || []).map(function (x) { return chip(f, x); }).join("") + (free ? '<input type="text" id="' + id + '" placeholder="' + esc(f.placeholder || "Type and press Enter…") + '">' : "") + "</div>" +
          (free ? "" : '<div class="chips-add" data-chips-add="' + f.name + '">' + comboHtml(id, f.placeholder || "Add…", "") + "</div>");
      case "active": case "check":
        return '<label class="check"><input type="checkbox" id="' + id + '" data-in="' + f.name + '"' + ((f.type === "active" ? v !== false : v) ? " checked" : "") + '><span><span class="check__label">' +
          esc(f.checkLabel || (f.type === "active" ? "Active" : f.label)) + "</span>" + (f.help ? '<span class="check__help">' + esc(f.help) + "</span>" : "") + "</span></label>";
      case "money":
        return '<div class="input-affix">' + selectHtml(p + currencyKey(f), currencyKey(f), f.currencies || CURRENCIES, rec[currencyKey(f)] || "EGP", "input-affix__select") +
          '<input class="input input--pre" id="' + id + '" data-in="' + f.name + '" type="text" inputmode="numeric" placeholder="0" value="' + esc(empty(v) ? "" : thousands(v)) + '"></div>';
      case "number":
        var box = '<input class="input' + (f.prefix ? " input--pre" : "") + (f.suffix ? " input--post" : "") + '" id="' + id + '" data-in="' + f.name + '" type="number"' + (f.min != null ? ' min="' + f.min + '"' : "") +
          (f.max != null ? ' max="' + f.max + '"' : "") + ' value="' + esc(v) + '"' + ph + ro + ">";
        if (!f.prefix && !f.suffix) return box;
        return '<div class="input-affix">' + (f.prefix ? '<span class="input-affix__text input-affix__text--pre">' + esc(f.prefix) + "</span>" : "") + box + (f.suffix ? '<span class="input-affix__text input-affix__text--post">' + esc(f.suffix) + "</span>" : "") + "</div>";
    }
    return '<input class="input" id="' + id + '" data-in="' + f.name + '" type="' + ({ date: "date", email: "email", tel: "tel" }[f.type] || "text") + '" value="' + esc(v) + '"' + ph + ro + ">";
  }

  function formHtml(fields, rec, p) {
    return '<div class="form-grid">' + fields.map(function (f) {
      if (f.section) return '<p class="form-section">' + esc(f.section) + "</p>";
      var box = f.type === "active" || f.type === "check";
      var full = f.full || box || f.type === "textarea" || f.type === "choice" || f.type === "people";
      return '<div class="form-field' + (full ? " form-field--full" : "") + '" data-field="' + f.name + '">' +
        (box ? "" : '<label class="field-label" for="' + p + f.name + '">' + esc(f.label) + (f.required ? ' <span class="req">*</span>' : "") + "</label>") + control(f, rec, p) +
        (f.help && !box ? '<p class="field-help">' + esc(f.help) + "</p>" : "") + '<p class="field-error" hidden></p></div>';
    }).join("") + "</div>";
  }
  function wireForm(root, fields) {
    fields.forEach(function (f) {
      var c = $('[data-combo="' + f.name + '"]', root), box = $('[data-chips="' + f.name + '"]', root);
      if (c) wireCombo(c, { options: function () { return choices(f); }, value: c.getAttribute("data-value"), pick: function (v) { c.setAttribute("data-value", v); } });
      if (!box) return;
      function have() { return $$("[data-chip]", box).map(function (x) { return x.getAttribute("data-chip"); }); }
      function add(v) {
        if (!v || have().indexOf(v) !== -1) return;
        var t = document.createElement("div"); t.innerHTML = chip(f, v);
        box.insertBefore(t.firstChild, $("input", box));
      }
      on(box, "click", function (e) { var b = e.target.closest(".chip button"); if (b) b.closest(".chip").remove(); });
      var extra = $('[data-chips-add="' + f.name + '"] .combobox', root);
      if (extra) wireCombo(extra, { multi: true, options: function () { var h = have(); return choices(f).filter(function (x) { return h.indexOf(x) === -1; }); }, pick: add });
      else on($("input", box), "keydown", function (e) { if (e.key === "Enter" || e.key === ",") { e.preventDefault(); add(e.target.value.trim()); e.target.value = ""; } });
    });
  }
  function readForm(root) {
    var out = {};
    $$("[data-in]", root).forEach(function (i) { out[i.getAttribute("data-in")] = i.type === "checkbox" ? i.checked : i.inputMode === "numeric" && i.value ? thousands(i.value) : i.value.trim(); });
    $$("[data-radio]", root).forEach(function (r) { var c = $("input:checked", r); out[r.getAttribute("data-radio")] = c ? c.value : ""; });
    $$("[data-combo]", root).forEach(function (c) { out[c.getAttribute("data-combo")] = c.getAttribute("data-value"); });
    $$("[data-chips]", root).forEach(function (b) { out[b.getAttribute("data-chips")] = $$("[data-chip]", b).map(function (x) { return x.getAttribute("data-chip"); }); });
    return out;
  }
  function validate(root, fields, values) {
    var first = null;
    fields.forEach(function (f) {
      if (!f.name) return;
      var v = values[f.name], msg = "";
      if (f.required && empty(v)) msg = f.label + " is required.";
      else if (f.type === "email" && v && !/^\S+@\S+\.\S+$/.test(v)) msg = "Enter a valid email address.";
      else if ((f.type === "money" || f.type === "number") && !empty(v) && isNaN(num(v))) msg = "Enter a number.";
      else if (f.validate) msg = f.validate(v, values) || "";
      var box = $('[data-field="' + f.name + '"]', root), er = $(".field-error", box), inp = $(".input, .select, .textarea", box);
      er.textContent = msg; er.hidden = !msg;
      if (inp) inp.classList.toggle("is-invalid", !!msg);
      if (msg && !first) first = inp || box;
    });
    if (first && first.focus) first.focus();
    return !first;
  }

  /* ---- 4. Dialog: confirmations and small forms -------------------------- */
  function dialog(o) {
    var m = document.createElement("div");
    m.className = "modal";
    m.innerHTML = '<div class="modal__backdrop"></div><form class="modal__panel' + (o.fields ? " modal__panel--form" : "") + '" role="dialog" aria-modal="true" novalidate><div class="modal__row"><span class="modal__icon' +
      (o.danger ? "" : " modal__icon--primary") + '">' + icon(o.icon || (o.danger ? "triangle-alert" : "pencil"), "icon--lg") + '</span><div class="modal__content"><h2 class="modal__title">' + esc(o.title) +
      '</h2><p class="modal__message">' + esc(o.message || "") + "</p>" + (o.html || "") + (o.fields ? '<div class="modal__form">' + formHtml(o.fields, o.record || {}, "m-") + "</div>" : "") + "</div></div>" +
      '<div class="modal__actions">' + (o.remove ? '<button class="btn btn--danger-outline modal__actions-start" type="button" data-remove>' + icon("trash-2") + " Delete</button>" : "") +
      '<button class="btn btn--secondary" type="button" data-cancel>' + (o.submit ? "Cancel" : "Close") + "</button>" +
      (o.submit ? '<button class="btn ' + (o.danger ? "btn--destructive" : "btn--primary") + '" type="submit">' + esc(o.submit) + "</button>" : "") + "</div></form>";
    document.body.appendChild(m);
    function close() { m.remove(); }
    on($("[data-cancel]", m), "click", close); on($(".modal__backdrop", m), "click", close);
    on($("[data-remove]", m), "click", function () { close(); o.remove(); });
    if (o.fields) wireForm(m, o.fields);
    on($("form", m), "submit", function (e) {
      e.preventDefault();
      var v = o.fields ? readForm(m) : {};
      if (o.fields && !validate(m, o.fields, v)) return;
      close(); if (o.done) o.done(v);
    });
    if (o.ready) o.ready(m, close);
    var first = $("input:not([readonly]):not([role=combobox]), select, textarea, [type=submit], [data-cancel]", m);
    if (first) first.focus();
    return close;
  }
  VS.dialog = dialog;
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    var ms = $$(".modal"), dr = $(".drawer");
    if (ms.length) ms[ms.length - 1].remove(); else if ($("[data-pop][aria-expanded=true]")) closePops(); else if (dr) dr.remove();
  });

  /* ---- 5. Records page: list or board, full-screen view, edit drawer ------ */
  VS.list = records;
  VS.board = records;

  function records(cfg) {
    var fields = cfg.fields.filter(function (f) { return f.name; }), F = {};
    fields.forEach(function (f) { F[f.name] = f; });
    var nameField = F[cfg.name || fields[0].name], child = cfg.child, board = cfg.board;
    var used = {}, rows = cfg.records.map(prepare), trash = [], viewed = null, noun = lower(cfg.singular), many = lower(cfg.title);
    var st = { q: "", tab: 0, page: 1, size: 20, filters: {}, hidden: {}, comfy: false, sort: cfg.sort || (cfg.sortable ? null : { name: nameField.name, dir: 1 }) };
    var main = shell(cfg.title), baseTitle = document.title;
    var filterFields = (cfg.filters || []).map(function (n) { return F[n]; });

    function prepare(r) {
      var id = r.id || slug(r[nameField.name]) || "record", n = 2, base = id;
      while (used[id]) id = base + "-" + n++;
      used[id] = true; r.id = id;
      r.created = r.created || now(); r.updated = r.updated || r.created;
      if (child) r[child.key] = r[child.key] || [];
      return r;
    }
    function touch(r) { r.updated = now(); }
    function find(id) { return rows.filter(function (r) { return r.id === id; })[0] || null; }

    /* 5a. Screens */
    main.innerHTML = '<div class="screen" data-list>' + header({ group: cfg.group, title: cfg.title, desc: cfg.desc }) + '<div class="page-body">' +
      (cfg.note ? '<div class="note">' + icon("info") + "<p>" + cfg.note + "</p></div>" : "") + (board ? boardShell() : listShell()) + '</div></div><div class="screen" data-view hidden></div>';
    var listEl = $("[data-list]", main), viewEl = $("[data-view]", main);

    function searchBox() { return '<label class="toolbar-search">' + icon("search") + '<span class="sr-only">Search</span><input type="search" data-search placeholder="Search ' + esc(many) + '…"></label>'; }
    function isCombo(f) { return f.type === "lookup" || f.type === "person" || f.filter === "combo" || ((!f.type || f.type === "text") && !f.options); }
    function optionsOf(f) { return f.type === "active" ? ["Active", "Archived"] : f.type === "check" ? ["Yes", "No"] : f.type === "priority" ? PRIORITY.slice().reverse() : choices(f); }
    function valuesOf(f, r) {
      var v = r[f.name];
      return f.type === "active" ? [v === false ? "Archived" : "Active"] : f.type === "check" ? [v ? "Yes" : "No"] : f.type === "priority" ? [PRIORITY[Number(v) || 0]] : [].concat(empty(v) ? [] : v);
    }
    function filterButton() {
      if (!filterFields.length) return "";
      var combos = filterFields.filter(isCombo), rest = filterFields.filter(function (f) { return !isCombo(f); });
      return '<div class="filter-wrap"><button class="btn btn--secondary btn--toolbar" type="button" data-pop aria-expanded="false">' + icon("list-filter") +
        ' Filters <span class="count-pill count-pill--primary" data-filter-count hidden></span></button><div class="filter-panel" role="dialog" aria-label="Filters" hidden>' +
        '<div class="filter-panel__head"><strong>Filters</strong><button class="btn btn--link" type="button" data-clear>Clear all</button></div><div class="filter-panel__body">' +
        (combos.length ? '<div class="filter-combos">' + combos.map(function (f) {
          return '<div><label class="field-label" for="q-' + f.name + '">' + esc(f.label) + "</label>" + comboHtml("q-" + f.name, "All", "", 'data-qcombo="' + f.name + '"') + "</div>";
        }).join("") + "</div>" : "") +
        rest.map(function (f) {
          return '<fieldset class="filter-group"><legend>' + esc(f.label) + "</legend>" + (f.type === "date" ? ["from", "to"].map(function (k) {
            return '<label class="filter-date">' + (k === "from" ? "From" : "To") + ' <input class="input" type="date" data-qdate="' + f.name + '" data-end="' + k + '"></label>';
          }).join("") : optionsOf(f).map(function (o) {
            return '<label class="check"><input type="checkbox" data-qcheck="' + f.name + '" value="' + esc(o) + '"><span>' + esc(o) + "</span></label>";
          }).join("")) + "</fieldset>";
        }).join("") + "</div></div></div>";
    }
    function viewSwitch() {
      if (!cfg.switchTo) return "";
      function link(isBoard, ic, label) { var here = isBoard === !!board; return "<a" + (here ? ' class="is-active"' : "") + ' href="' + (here ? "#" : esc(cfg.switchTo)) + '" title="' + label + '">' + icon(ic) + "</a>"; }
      return '<div class="view-switch">' + link(true, "square-kanban", "Board") + link(false, "list", "List") + "</div>";
    }
    function newButton() { return '<button class="btn btn--primary btn--sm" type="button" data-new>' + icon("plus") + " " + esc(cfg.newLabel || "New " + noun) + "</button>"; }
    function listShell() {
      return '<section class="card table-card">' + (cfg.tabs ? '<div class="tabs card-tabs" role="tablist">' + cfg.tabs.map(function (t, i) {
        return '<button class="tab" type="button" role="tab" data-tab="' + i + '">' + esc(t.label) + ' <span class="count-pill' + (t.danger ? " count-pill--danger" : "") + '"></span></button>';
      }).join("") + "</div>" : "") + '<div class="table-toolbar">' + searchBox() + filterButton() + '<div class="toolbar-end"><span class="toolbar-count" data-count></span>' +
        '<button class="icon-btn icon-btn--secondary" type="button" title="Refresh" data-refresh>' + icon("refresh-cw") + '</button><button class="icon-btn icon-btn--secondary" type="button" title="Row height" data-density>' + icon("rows-3") + "</button>" +
        '<div class="filter-wrap"><button class="icon-btn icon-btn--secondary" type="button" title="Columns" data-pop aria-expanded="false">' + icon("columns-3") + '</button><div class="filter-panel toolbar-pop" hidden><div class="filter-panel__head"><strong>Columns</strong></div><div class="filter-panel__body">' +
        cfg.columns.slice(1).map(function (n) { return '<label class="check"><input type="checkbox" data-col="' + n + '" checked><span>' + esc(F[n].label) + "</span></label>"; }).join("") + "</div></div></div>" + viewSwitch() +
        '<button class="btn btn--secondary btn--toolbar" type="button" data-trash>' + icon("trash-2") + " Trash</button>" + newButton() + '</div></div><div class="filter-chips" data-chips-row hidden></div>' +
        '<div class="table-wrap"><table class="table table--wrap"><thead></thead><tbody></tbody></table></div><div class="pagination"><div class="pagination__info"><span data-range></span><label class="pagination__size">Rows per page <span class="select-wrap">' +
        '<select class="select select--compact" data-size><option>10</option><option selected>20</option><option>50</option></select>' + icon("chevron-down") + '</span></label></div><div class="pagination__pages" data-pages></div></div></section>';
    }

    /* 5b. Search, tabs, filters. Choices inside a group widen the result, groups narrow it. */
    function comboPass(r, except) {
      return filterFields.every(function (f) { return !isCombo(f) || f.name === except || !st.filters[f.name] || valuesOf(f, r).indexOf(st.filters[f.name]) !== -1; });
    }
    function matches(r) {
      if (st.q) {
        var text = fields.map(function (f) { var v = r[f.name]; return Array.isArray(v) ? v.join(" ") : typeof v === "boolean" ? "" : v; }).join(" ").toLowerCase();
        if (text.indexOf(st.q) === -1) return false;
      }
      return comboPass(r) && filterFields.every(function (f) {
        var q = st.filters[f.name];
        if (isCombo(f) || !q) return true;
        if (f.type === "date") return (!q.from && !q.to) || (r[f.name] && (!q.from || r[f.name] >= q.from) && (!q.to || r[f.name] <= q.to));
        return !q.length || valuesOf(f, r).some(function (v) { return q.indexOf(v) !== -1; });
      });
    }
    function activeFilters() {
      var out = [];
      filterFields.forEach(function (f) {
        var q = st.filters[f.name];
        if (!q) return;
        if (isCombo(f)) out.push([f.label + ": " + q, function () { delete st.filters[f.name]; }]);
        else if (f.type === "date") ["from", "to"].forEach(function (k) { if (q[k]) out.push([f.label + " " + k + " " + fmtDate(q[k]), function () { delete q[k]; }]); });
        else q.forEach(function (v) { out.push([f.label + ": " + v, function () { q.splice(q.indexOf(v), 1); }]); });
      });
      return out;
    }
    var qcombos = {};
    function syncFilters() { /* the panel follows the state, e.g. after a chip is removed */
      $$("[data-qcheck]", listEl).forEach(function (i) { i.checked = (st.filters[i.getAttribute("data-qcheck")] || []).indexOf(i.value) !== -1; });
      $$("[data-qdate]", listEl).forEach(function (i) { i.value = (st.filters[i.getAttribute("data-qdate")] || {})[i.getAttribute("data-end")] || ""; });
      Object.keys(qcombos).forEach(function (n) { qcombos[n].set(st.filters[n] || ""); });
      var list = activeFilters(), box = $("[data-chips-row]", listEl), pill = $("[data-filter-count]", listEl);
      if (pill) { pill.hidden = !list.length; pill.textContent = list.length; }
      box.hidden = !list.length;
      box.innerHTML = list.map(function (a, i) { return '<span class="filter-chip">' + esc(a[0]) + '<button type="button" data-unfilter="' + i + '" aria-label="Remove filter">' + icon("x", "icon--xs") + "</button></span>"; }).join("") +
        '<button class="btn btn--link btn--sm" type="button" data-clear>Clear all</button>';
    }
    function refilter() { st.page = 1; render(); }
    function wireToolbar() {
      on($("[data-search]", listEl), "input", function (e) { st.q = e.target.value.trim().toLowerCase(); refilter(); });
      var combos = filterFields.filter(isCombo);
      combos.forEach(function (f) {
        qcombos[f.name] = wireCombo($('[data-qcombo="' + f.name + '"]', listEl), {
          /* only values that exist and fit the other comboboxes: choosing one narrows the next */
          options: function () { var s = {}; rows.forEach(function (r) { if (comboPass(r, f.name)) valuesOf(f, r).forEach(function (v) { s[v] = 1; }); }); return Object.keys(s).sort(); },
          pick: function (v) {
            if (v) st.filters[f.name] = v; else delete st.filters[f.name];
            combos.forEach(function (g) { if (g !== f && st.filters[g.name] && !rows.some(function (r) { return comboPass(r); })) delete st.filters[g.name]; });
            refilter();
          }
        });
      });
      on(listEl, "change", function (e) {
        var t = e.target, n, q;
        if ((n = t.getAttribute("data-qcheck"))) { q = st.filters[n] = st.filters[n] || []; if (t.checked) q.push(t.value); else q.splice(q.indexOf(t.value), 1); }
        else if ((n = t.getAttribute("data-qdate"))) (st.filters[n] = st.filters[n] || {})[t.getAttribute("data-end")] = t.value;
        else if ((n = t.getAttribute("data-col"))) st.hidden[n] = !t.checked;
        else if (t.hasAttribute("data-size")) st.size = Number(t.value);
        else return;
        refilter();
      });
      on(listEl, "click", function (e) {
        var b = e.target.closest("button, th[data-sort]"); if (!b) return;
        var row = b.closest("[data-id]"), rec = row && find(row.getAttribute("data-id")), n;
        if (b.hasAttribute("data-tab")) { st.tab = Number(b.getAttribute("data-tab")); refilter(); }
        else if ((n = b.getAttribute("data-sort"))) { st.sort = { name: n, dir: st.sort && st.sort.name === n ? -st.sort.dir : 1 }; render(); }
        else if (b.hasAttribute("data-page")) { st.page = Number(b.getAttribute("data-page")); render(); }
        else if (b.hasAttribute("data-clear")) { st.filters = {}; refilter(); }
        else if (b.hasAttribute("data-unfilter")) { activeFilters()[Number(b.getAttribute("data-unfilter"))][1](); refilter(); }
        else if (b.hasAttribute("data-refresh")) { render(); toast("List refreshed."); }
        else if (b.hasAttribute("data-density")) { st.comfy = !st.comfy; render(); }
        else if (b.hasAttribute("data-trash")) openTrash();
        else if (b.hasAttribute("data-new")) edit(null, b.hasAttribute("data-preset") ? JSON.parse(b.getAttribute("data-preset")) : null);
        else if (b.hasAttribute("data-open")) location.hash = "view/" + rec.id;
        else if (b.hasAttribute("data-edit")) edit(rec);
        else if (b.hasAttribute("data-delete")) remove(rec);
        else if (b.hasAttribute("data-card-child")) editChild(rec, child.next(rec) || null, render);
      });
    }

    /* 5c. List */
    function isNum(f) { return f.type === "money" || f.type === "number"; }
    function cell(n, r, i) {
      var f = F[n];
      if (i) return '<td class="' + (isNum(f) ? "num" : "") + '">' + show(f, r, true) + "</td>";
      var sub = !cfg.sub ? "" : typeof cfg.sub === "function" ? cfg.sub(r) : Array.isArray(r[cfg.sub]) ? r[cfg.sub].join(", ") : r[cfg.sub];
      var lead = cfg.tile ? tileOf(F[cfg.tile], r[cfg.tile]) : f.type === "person" ? avatar(r[n]) : cfg.dot ? '<span class="dot bg-' + cfg.dot(r) + '"></span>' : "";
      return '<td class="first"><span class="name-cell">' + lead + '<span><span class="title-line"><a class="cell-title" href="#view/' + esc(r.id) + '">' + esc(r[n] || "—") + "</a>" + (cfg.stars ? stars(r[cfg.stars]) : "") + "</span>" +
        (sub ? '<span class="cell-sub">' + esc(sub) + "</span>" : "") + "</span></span></td>";
    }
    function rowButton(ic, label, attr) { return '<button class="icon-btn icon-btn--row" type="button" title="' + label + '" ' + attr + ">" + icon(ic) + "</button>"; }
    function renderList(pool) {
      if (cfg.tabs) $$("[data-tab]", listEl).forEach(function (b, i) {
        b.classList.toggle("is-active", i === st.tab); b.setAttribute("aria-selected", i === st.tab);
        $(".count-pill", b).textContent = pool.filter(cfg.tabs[i].where).length;
      });
      var out = cfg.tabs ? pool.filter(cfg.tabs[st.tab].where) : pool.slice();
      if (st.sort) { var sf = F[st.sort.name]; out.sort(function (a, b) { var x = sortKey(sf, a), y = sortKey(sf, b); return (x < y ? -1 : x > y ? 1 : 0) * st.sort.dir; }); }
      var pages = Math.max(1, Math.ceil(out.length / st.size)); st.page = Math.min(st.page, pages);
      var from = (st.page - 1) * st.size, shown = out.slice(from, from + st.size), cols = cfg.columns.filter(function (n) { return !st.hidden[n]; });
      $("thead", listEl).innerHTML = "<tr>" + (cfg.sortable ? '<th class="first col-handle"><span class="sr-only">Reorder</span></th><th class="num">#</th>' : "") + cols.map(function (n, i) {
        var f = F[n], s = st.sort && st.sort.name === n;
        return "<th " + (cfg.sortable ? "" : 'data-sort="' + n + '" ') + 'class="' + (i || cfg.sortable ? "" : "first ") + (isNum(f) ? "num " : "") + (s ? "is-sorted" : "") + '"><span class="sort">' + esc(f.label) +
          (cfg.sortable ? "" : " " + icon(s ? (st.sort.dir > 0 ? "arrow-up" : "arrow-down") : "chevrons-up-down")) + "</span></th>";
      }).join("") + '<th class="last right">Actions</th></tr>';
      $("tbody", listEl).innerHTML = shown.map(function (r) {
        return '<tr data-id="' + esc(r.id) + '"' + (r.active === false ? ' class="is-archived"' : "") + ">" +
          (cfg.sortable ? '<td class="first"><button class="drag-handle" type="button" title="Drag to reorder" aria-label="Reorder">' + icon("grip-vertical") + '</button></td><td class="num cell-muted">' + (rows.indexOf(r) + 1) + "</td>" : "") +
          cols.map(function (n, i) { return cell(n, r, i); }).join("") +
          '<td class="last"><div class="row-actions">' + rowButton("eye", "View", "data-open") + rowButton("pencil", "Edit", "data-edit") + rowButton("trash-2", "Delete", "data-delete") + "</div></td></tr>";
      }).join("") || '<tr><td class="first" colspan="' + (cols.length + 3) + '"><div class="empty">' + icon("inbox", "icon--xl") + "<strong>" + (rows.length ? "No " + esc(many) + " match your search, tab or filters" : "No " + esc(many) + " yet") + "</strong></div></td></tr>";
      $("table", listEl).classList.toggle("table--comfortable", st.comfy);
      $("[data-count]", listEl).textContent = out.length + (out.length === 1 ? " result" : " results");
      $("[data-range]", listEl).innerHTML = "Showing <strong>" + (out.length ? from + 1 + "–" + (from + shown.length) : 0) + "</strong> of <strong>" + out.length + "</strong>";
      function pageBtn(label, p, dis, name) { return '<button class="page-btn' + (p === st.page && !name ? " is-current" : "") + '" type="button" data-page="' + p + '"' + (dis ? " disabled" : "") + (name ? ' aria-label="' + name + '"' : "") + ">" + label + "</button>"; }
      var nums = ""; for (var p = 1; p <= pages; p++) nums += pageBtn(p, p, false);
      $("[data-pages]", listEl).innerHTML = pageBtn(icon("chevron-left"), st.page - 1, st.page === 1, "Previous page") + nums + pageBtn(icon("chevron-right"), st.page + 1, st.page === pages, "Next page");
      if (cfg.sortable) $$(".drag-handle", listEl).forEach(wireDrag);
    }
    function wireDrag(h) { /* the neighbours move around the dragged row, so it keeps the pointer */
      var tr = h.closest("tr"), body = tr.parentElement, start = null;
      function mid(x) { var r = x.getBoundingClientRect(); return r.top + r.height / 2; }
      function move(up) { var s = up ? tr.previousElementSibling : tr.nextElementSibling; if (s) body.insertBefore(s, up ? tr.nextElementSibling : tr); }
      function save(from) {
        if (tr.sectionRowIndex === from) return;
        var recs = $$("tr", body).map(function (t) { return find(t.getAttribute("data-id")); });
        var slots = recs.map(function (r) { return rows.indexOf(r); }).sort(function (a, b) { return a - b; });
        slots.forEach(function (s, i) { rows[s] = recs[i]; });
        var r = find(tr.getAttribute("data-id"));
        render(); toast(r[nameField.name] + " moved to position " + (rows.indexOf(r) + 1) + ".");
        $('[data-id="' + r.id + '"] .drag-handle', listEl).focus();
      }
      on(h, "pointerdown", function (e) { if (e.button) return; start = tr.sectionRowIndex; h.setPointerCapture(e.pointerId); tr.classList.add("is-dragging"); });
      on(h, "pointermove", function (e) {
        if (start === null) return;
        while (tr.previousElementSibling && e.clientY < mid(tr.previousElementSibling)) move(true);
        while (tr.nextElementSibling && e.clientY > mid(tr.nextElementSibling)) move(false);
      });
      ["pointerup", "pointercancel"].forEach(function (t) { on(h, t, function () { if (start === null) return; var s = start; start = null; tr.classList.remove("is-dragging"); save(s); }); });
      on(h, "keydown", function (e) { if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return; e.preventDefault(); var s = tr.sectionRowIndex; move(e.key === "ArrowUp"); save(s); });
    }

    /* 5d. Board */
    function boardShell() {
      return '<div class="pipeline-page"><div class="pipeline-toolbar">' + searchBox() + filterButton() + '<div class="toolbar-end">' + viewSwitch() + '<button class="btn btn--secondary btn--toolbar" type="button" data-trash>' + icon("trash-2") + " Trash</button>" + newButton() +
        '</div></div><div class="filter-chips" data-chips-row hidden></div><div class="pipeline-summary" data-summary></div><div class="kanban">' + board.columns.map(function (c) {
          var preset = {}; preset[board.field] = c.value;
          return '<section class="kanban__col' + (c.folded ? " is-folded" : "") + '" data-col-value="' + esc(c.value) + '"><header class="kanban__head"><div class="kanban__title-row"><h2 class="kanban__title">' + esc(c.value) + '</h2><span class="kanban__count"></span>' +
            (c.folded || c.action ? "" : '<button class="icon-btn icon-btn--sm kanban__add" type="button" title="Add to ' + esc(c.value) + '" data-new data-preset="' + esc(JSON.stringify(preset)) + '">' + icon("plus") + "</button>") + "</div>" +
            (board.sum ? '<p class="kanban__sum"><strong></strong></p>' : "") + '<div class="kanban__bar bg-' + (c.tone || "neutral") + '"></div></header><div class="kanban__cards"></div></section>';
        }).join("") + "</div></div>";
    }
    function sum(list, f) { /* currencies are listed side by side, never added up */
      var by = {};
      list.forEach(function (r) { var c = r[currencyKey(f)] || "EGP"; by[c] = (by[c] || 0) + (num(r[f.name]) || 0); });
      return Object.keys(by).map(function (c) { return c + " " + by[c].toLocaleString("en-US"); }).join(" + ") || "EGP 0";
    }
    function cardHtml(r) {
      var next = child && child.next ? child.next(r) : null;
      return '<article class="kanban-card" draggable="true" data-id="' + esc(r.id) + '"><a class="kanban-card__title" draggable="false" href="#view/' + esc(r.id) + '">' + esc(r[nameField.name]) + "</a>" +
        (board.sub ? '<span class="kanban-card__customer">' + esc(r[board.sub]) + "</span>" : "") + (board.sum ? '<span class="kanban-card__amount">' + show(F[board.sum], r) + "</span>" : "") +
        (board.tags && !empty(r[board.tags]) ? '<div class="kanban-card__tags">' + show(F[board.tags], r) + "</div>" : "") + '<div class="kanban-card__foot">' + (board.stars ? stars(r[board.stars]) : "") +
        (child && child.next ? '<button class="next-act next-act--' + (next ? (child.tone ? child.tone(next) : "planned") : "none") + '" type="button" data-card-child>' + (next ? child.short(next) : icon("calendar-plus", "icon--sm") + "Add") + "</button>" : "") +
        (board.owner && r[board.owner] ? '<span class="kanban-card__end">' + avatar(r[board.owner]) + "</span>" : "") + "</div></article>";
    }
    function colOf(c) { return $('[data-col-value="' + c.value + '"]', listEl); }
    function renderBoard(pool) {
      board.columns.forEach(function (c) {
        var col = colOf(c), mine = pool.filter(function (r) { return r[board.field] === c.value; });
        $(".kanban__count", col).textContent = mine.length;
        if (board.sum) $(".kanban__sum strong", col).textContent = sum(mine, F[board.sum]);
        $(".kanban__cards", col).innerHTML = mine.map(cardHtml).join("");
      });
      $("[data-summary]", listEl).innerHTML = board.summary ? board.summary(pool, function (l) { return sum(l, F[board.sum]); }) : "<span><strong>" + pool.length + "</strong> " + esc(many) + "</span>";
    }
    function wireBoard() {
      var dragged = null;
      on(listEl, "dragstart", function (e) {
        var c = e.target.closest && e.target.closest(".kanban-card"); if (!c) return;
        dragged = c.getAttribute("data-id"); c.classList.add("is-dragging");
        e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", dragged);
      });
      on(listEl, "dragend", function () { dragged = null; $$(".is-dragging, .is-over", listEl).forEach(function (x) { x.classList.remove("is-dragging", "is-over"); }); });
      board.columns.forEach(function (c) {
        var col = colOf(c), zone = $(".kanban__cards", col);
        on(col, "dragover", function (e) { if (dragged) { e.preventDefault(); zone.classList.add("is-over"); } });
        on(col, "dragleave", function (e) { if (!col.contains(e.relatedTarget)) zone.classList.remove("is-over"); });
        on(col, "drop", function (e) {
          e.preventDefault(); zone.classList.remove("is-over");
          var r = find(dragged); if (!r || r[board.field] === c.value) return;
          var a = c.action && (cfg.editActions || []).filter(function (x) { return x.label === c.action; })[0];
          if (a) { runAction(a, r); return; } /* e.g. a reason is asked first; Cancel leaves the card in place */
          r[board.field] = c.value; touch(r); render(); toast(r[nameField.name] + " moved to " + c.value + ".");
        });
        on($(".kanban__head", col), "click", function (e) { if (c.folded && !e.target.closest("button")) col.classList.toggle("is-folded"); });
      });
    }

    /* 5e. Full-screen view: read-only, only Edit and Delete */
    function openCount(r) { return r[child.key].filter(function (x) { return !child.toggle || !x[child.toggle.field]; }).length; }
    function childItems(r, editable) {
      var items = r[child.key].slice(); if (child.sort) items.sort(child.sort);
      return '<ul class="act-list">' + (items.map(function (x) {
        var b = child.badge ? child.badge(x) : null, done = child.toggle && x[child.toggle.field], ic = child.icon ? child.icon(x) : null;
        var meta = child.meta ? child.meta(x) : child.fields.slice(1).filter(function (f) { return !empty(x[f.name]) && f.type !== "check"; }).map(function (f) { return show(f, x); }).join(" · ");
        return '<li class="act-item' + (ic ? "" : " act-item--plain") + (done ? " is-done" : "") + '" data-i="' + r[child.key].indexOf(x) + '">' + (ic ? '<span class="activity__icon activity__icon--' + ic[1] + '">' + icon(ic[0]) + "</span>" : "") +
          '<div class="act-item__main"><p class="act-item__summary">' + esc(child.titleOf ? child.titleOf(x) : x[child.fields[0].name]) + '</p><p class="act-item__meta">' + meta + "</p></div>" + (b ? badge(b[0], b[1]) : "<span></span>") +
          (editable ? '<div class="row-actions">' + (child.toggle ? rowButton(done ? "rotate-ccw" : "check", esc(done ? child.toggle.off : child.toggle.on), "data-c-toggle") : "") + rowButton("pencil", "Edit", "data-c-edit") + rowButton("trash-2", "Remove", "data-c-del") + "</div>" : "") + "</li>";
      }).join("") || '<li class="act-empty">No ' + esc(lower(child.title)) + ".</li>") + "</ul>";
    }
    function renderView() {
      var r = viewed;
      function item(f) {
        return '<div class="detail' + (f.type === "textarea" || f.type === "people" || f.fullView ? " detail--full" : "") + '"><dt>' + esc(f.label) + "</dt><dd>" +
          (f.type === "textarea" && !f.show ? '<span data-as="text">' + (esc(r[f.name]) || "—") + "</span>" : show(f, r)) + "</dd></div>";
      }
      viewEl.innerHTML = header({ group: cfg.group, back: cfg.title, title: r[nameField.name], desc: cfg.desc,
        actions: '<button class="btn btn--secondary btn--toolbar" type="button" data-v-edit>' + icon("pencil") + ' Edit</button><button class="btn btn--secondary btn--toolbar btn--delete" type="button" data-v-delete>' + icon("trash-2") + " Delete</button>" }) +
        '<div class="page-body"><div class="detail-layout"><div class="detail-main"><section class="card detail-card"><h2 class="card__title">Details</h2><dl class="detail-grid">' +
        fields.filter(function (f) { return f.view !== false && (!f.when || f.when(r)); }).map(item).join("") + "</dl></section>" +
        (child ? '<section class="card detail-card"><div class="act-panel__head"><h2 class="card__title">' + esc(child.title) + ' <span class="count-pill">' + openCount(r) + "</span></h2></div>" + childItems(r, false) + "</section>" : "") +
        '</div><section class="card detail-card"><h2 class="card__title">Audit</h2><dl class="detail-grid detail-grid--single"><div class="detail"><dt>Created</dt><dd>' + esc(r.created) + '</dd></div><div class="detail"><dt>Updated</dt><dd>' + esc(r.updated) + "</dd></div></dl></section></div></div>";
      on($("[data-v-edit]", viewEl), "click", function () { edit(r); });
      on($("[data-v-delete]", viewEl), "click", function () { remove(r); });
      document.title = r[nameField.name] + " · " + baseTitle;
    }
    function route() {
      var m = location.hash.match(/^#view\/(.+)$/), d = $(".drawer");
      if (d) d.remove();
      viewed = m ? find(decodeURIComponent(m[1])) : null;
      listEl.hidden = !!viewed; viewEl.hidden = !viewed;
      if (viewed) { renderView(); $("h1", viewEl).focus(); } else document.title = baseTitle;
    }

    /* 5f. Edit drawer: the only place where a record and its child items change */
    function defaults(preset) {
      var r = {};
      fields.forEach(function (f) { if (f.default !== undefined) r[f.name] = typeof f.default === "function" ? f.default() : f.default; });
      Object.keys(preset || {}).forEach(function (k) { r[k] = preset[k]; });
      return r;
    }
    function refresh(rec) { render(); if (viewed && viewed === rec) renderView(); }
    function edit(rec, preset) {
      var isNew = !rec, data = rec || defaults(preset), withChild = child && !isNew;
      var list = cfg.fields.filter(function (f) { return f.section || (f.form !== false && (!f.formWhen || f.formWhen(data, isNew))); }), inputs = list.filter(function (f) { return f.name; });
      var actions = isNew ? [] : (cfg.editActions || []).filter(function (a) { return !a.when || a.when(rec); });
      var d = document.createElement("div");
      d.className = "drawer";
      d.innerHTML = '<div class="drawer__backdrop"></div><form class="drawer__panel" novalidate role="dialog" aria-modal="true"><div class="drawer__header"><div><h2 class="drawer__title">' + esc(isNew ? cfg.newLabel || "New " + noun : "Edit " + noun) +
        '</h2><p class="drawer__desc">' + esc(cfg.formDesc || "") + '</p></div><button class="icon-btn" type="button" data-close aria-label="Close">' + icon("x", "icon--lg") + "</button></div>" +
        (withChild ? '<div class="tabs drawer__tabs"><button class="tab is-active" type="button" data-dt>Details</button><button class="tab" type="button" data-dt>' + esc(child.title) + ' <span class="count-pill" data-c-count></span></button></div>' : "") +
        '<div class="drawer__body"><div data-dp>' + formHtml(list, data, "f-") + "</div>" + (withChild ? "<div data-dp hidden></div>" : "") + '</div><div class="drawer__footer">' +
        (actions.length ? '<div class="drawer__footer-start">' + actions.map(function (a, i) {
          return '<button class="btn btn--' + ({ success: "success-outline", danger: "danger-outline" }[a.tone] || "secondary") + '" type="button" data-act="' + i + '">' + (a.icon ? icon(a.icon) + " " : "") + esc(a.label) + "</button>";
        }).join("") + "</div>" : "") + '<button class="btn btn--secondary" type="button" data-close>Cancel</button><button class="btn btn--primary" type="submit">Save</button></div></form>';
      document.body.appendChild(d);
      var form = $("form", d), panes = $$("[data-dp]", d), tabs = $$("[data-dt]", d);
      wireForm(panes[0], inputs);
      $$("[data-close], .drawer__backdrop", d).forEach(function (b) { on(b, "click", function () { d.remove(); }); });
      function showTab(i) { tabs.forEach(function (t, k) { t.classList.toggle("is-active", k === i); }); panes.forEach(function (p, k) { p.hidden = k !== i; }); }
      tabs.forEach(function (t, i) { on(t, "click", function () { showTab(i); }); });
      function save() {
        var v = readForm(panes[0]);
        if (!validate(panes[0], inputs, v)) { showTab(0); return false; }
        Object.keys(v).forEach(function (k) { data[k] = v[k]; });
        if (cfg.beforeSave) cfg.beforeSave(data, isNew);
        if (isNew) rows.push(prepare(data)); else touch(data);
        return true;
      }
      if (withChild) {
        var paint = function () {
          $("[data-c-count]", d).textContent = openCount(rec);
          panes[1].innerHTML = '<div class="act-panel__head"><p class="act-panel__title">' + esc(child.hint || "Changes here are saved immediately.") + '</p><button class="btn btn--secondary btn--sm" type="button" data-c-add>' + icon("plus") + " Add " + esc(lower(child.singular)) + "</button></div>" + childItems(rec, true);
        };
        var changed = function () { paint(); refresh(rec); };
        paint();
        on(panes[1], "click", function (e) {
          var b = e.target.closest("button"); if (!b) return;
          if (b.hasAttribute("data-c-add")) { editChild(rec, null, changed); return; }
          var i = Number(b.closest("[data-i]").getAttribute("data-i")), x = rec[child.key][i];
          if (b.hasAttribute("data-c-edit")) editChild(rec, x, changed);
          else if (b.hasAttribute("data-c-toggle")) { x[child.toggle.field] = !x[child.toggle.field]; touch(rec); changed(); toast(child.singular + (x[child.toggle.field] ? " done." : " reopened.")); }
          else { rec[child.key].splice(i, 1); touch(rec); changed(); toast(child.singular + " removed."); }
        });
      }
      $$("[data-act]", d).forEach(function (b, i) { on(b, "click", function () { if (save()) { refresh(rec); runAction(actions[i], rec, function () { d.remove(); }); } }); });
      on(form, "submit", function (e) { e.preventDefault(); if (save()) { d.remove(); refresh(data); toast(cfg.singular + " saved."); } });
      var first = $(".input:not([role=combobox]):not([readonly]), .select", panes[0]); if (first) first.focus();
    }
    function editChild(rec, x, done) {
      var start = x || {};
      if (!x) child.fields.forEach(function (f) { if (f.default !== undefined) start[f.name] = typeof f.default === "function" ? f.default(rec) : f.default; });
      dialog({
        title: (x ? "Edit " : "Add ") + lower(child.singular), message: rec[nameField.name], icon: child.dialogIcon || "list-filter", fields: child.fields, record: start, submit: "Save",
        remove: x ? function () { rec[child.key].splice(rec[child.key].indexOf(x), 1); touch(rec); done(); toast(child.singular + " removed."); } : null,
        done: function (v) { Object.keys(v).forEach(function (k) { start[k] = v[k]; }); if (!x) rec[child.key].push(start); touch(rec); done(); toast(child.singular + (x ? " updated." : " added.")); }
      });
    }
    function runAction(a, rec, after) {
      function finish(v) {
        if (typeof a.set === "function") a.set(rec, v); else Object.keys(a.set || {}).forEach(function (k) { rec[k] = a.set[k]; });
        touch(rec); if (after) after(); refresh(rec); toast(a.toast || cfg.singular + " updated.");
      }
      if (a.fields || a.message) dialog({ title: a.title || a.label, message: a.message, icon: a.icon, danger: a.tone === "danger", fields: a.fields, record: a.record ? a.record(rec) : {}, submit: a.submit || a.label, done: finish });
      else finish({});
    }

    /* 5g. Delete moves to Trash, from where a record can be restored */
    function remove(r) {
      dialog({ danger: true, title: "Delete " + noun + "?", message: "“" + r[nameField.name] + "” will be moved to Trash." + (cfg.deleteHint ? " " + cfg.deleteHint : ""), submit: "Delete", done: function () {
        rows.splice(rows.indexOf(r), 1); trash.unshift(r);
        if (viewed === r) location.hash = "";
        render(); toast("Moved to Trash.");
      } });
    }
    function openTrash() {
      dialog({
        title: "Trash", icon: "trash-2", message: trash.length ? "Deleted " + many + ". Restore one to put it back." : "Trash is empty.",
        html: '<ul class="trash-list">' + trash.map(function (r, i) { return "<li><span>" + esc(r[nameField.name]) + '</span><button class="btn btn--secondary btn--sm" type="button" data-restore="' + i + '">Restore</button></li>'; }).join("") + "</ul>",
        ready: function (m, close) {
          $$("[data-restore]", m).forEach(function (b) { on(b, "click", function () { var r = trash.splice(Number(b.getAttribute("data-restore")), 1)[0]; rows.push(r); close(); render(); toast(r[nameField.name] + " restored."); }); });
        }
      });
    }

    function render() { var pool = rows.filter(matches); if (board) renderBoard(pool); else renderList(pool); syncFilters(); }
    wireToolbar(); if (board) wireBoard();
    render(); window.addEventListener("hashchange", route); route();
  }

  /* ---- 6. Free pages: dashboards and reports ---------------------------- */
  VS.page = function (o) {
    var main = shell(o.title);
    main.innerHTML = header(o) + '<div class="page-body"><div class="dash">' + (typeof o.body === "function" ? o.body() : o.body) + "</div></div>";
    on(main, "click", function (e) {
      var t = e.target.closest("[data-ui-tab]"); if (!t) return;
      var box = t.closest("[data-ui-tabs]"), i = t.getAttribute("data-ui-tab");
      $$("[data-ui-tab]", box).forEach(function (x) { x.classList.toggle("is-active", x === t); });
      $$("[data-ui-panel]", box).forEach(function (p) { p.hidden = p.getAttribute("data-ui-panel") !== i; });
    });
    if (o.ready) o.ready(main);
  };
  /* A report redraws itself with the chosen filter values: render(values) returns the html */
  VS.report = function (o) {
    var values = {}; o.filters.forEach(function (f) { values[f.name] = f.options[0]; });
    VS.page({
      group: o.group || "Reporting", title: o.title, desc: o.desc,
      body: '<div class="report-filters">' + o.filters.map(function (f) {
        return '<div class="filter-field"><label for="r-' + f.name + '">' + esc(f.label) + '</label><span class="select-wrap"><select class="select select--toolbar" id="r-' + f.name + '" data-report="' + f.name + '">' +
          f.options.map(function (x) { return "<option>" + esc(x) + "</option>"; }).join("") + "</select>" + icon("chevron-down") + "</span></div>";
      }).join("") + '</div><div class="dash" data-out></div>',
      ready: function (main) {
        function draw() { $("[data-out]", main).innerHTML = o.render(values); }
        on(main, "change", function (e) { var n = e.target.getAttribute("data-report"); if (n) { values[n] = e.target.value; draw(); } });
        draw();
      }
    });
  };

  var UI = VS.ui = {};
  UI.row = function (parts) { return '<section class="dash-row dash-row--' + ({ 2: "2", 3: "3", 4: "kpi4", 6: "kpi" }[parts.length] || "2") + '">' + parts.join("") + "</section>"; };
  /* {label, value, icon, unit, delta: "12%", down, good: false, note, danger} */
  UI.stat = function (s) {
    return '<article class="stat"><div class="stat__head"><span class="stat__icon' + (s.danger ? " stat__icon--danger" : "") + '">' + icon(s.icon || "chart-column") + '</span><span class="stat__label">' + esc(s.label) +
      '</span></div><div class="stat__value-row"><span class="stat__value' + (s.danger ? " stat__value--danger" : "") + '">' + esc(s.value) + (s.unit ? ' <span class="stat__unit">' + esc(s.unit) + "</span>" : "") + '</span></div><p class="stat__delta">' +
      (s.delta ? '<span class="delta delta--' + (s.good === false ? "bad" : "good") + '">' + icon(s.down ? "trending-down" : "trending-up", "icon--xs") + esc(s.delta) + "</span>" : "") + '<span class="stat__delta-label">' + esc(s.note || "") + "</span></p></article>";
  };
  /* {title, subtitle, body, legend: [[label, tone]], footer, link: [text, href], flush: true for tables} */
  UI.card = function (o) {
    return '<article class="card"><header class="card__header"><div class="card__heading"><h2 class="card__title">' + esc(o.title) + '</h2><p class="card__subtitle">' + esc(o.subtitle || "") + "</p></div>" + (o.legend ? UI.legend(o.legend) : "") +
      '</header><div class="card__body' + (o.flush ? " card__body--flush table-wrap" : "") + '">' + o.body + "</div>" + (o.link || o.footer ? '<footer class="card__footer"><span>' + (o.footer || "") + "</span>" +
      (o.link ? '<a class="link" href="' + esc(o.link[1]) + '">' + esc(o.link[0]) + " " + icon("arrow-right", "icon--sm") + "</a>" : "") + "</footer>" : "") + "</article>";
  };
  UI.legend = function (items) {
    return '<div class="legend">' + items.map(function (i) { return '<span class="legend__item"><span class="legend__swatch bg-' + i[1] + '"></span>' + esc(i[0]) + "</span>"; }).join("") + "</div>";
  };
  /* categories, [{name, values, tone}], {stacked, format} */
  UI.columns = function (cats, series, o) {
    o = o || {};
    var fmt = o.format || function (v) { return v.toLocaleString("en-US"); };
    var top = Math.max.apply(null, cats.map(function (_, i) { return series.reduce(function (m, s) { return o.stacked ? m + s.values[i] : Math.max(m, s.values[i]); }, 0); })) || 1;
    var mag = Math.pow(10, Math.floor(Math.log(top / 4) / Math.LN10));
    var step = [1, 2, 2.5, 5, 10].map(function (k) { return k * mag; }).filter(function (k) { return k * 4 >= top; })[0];
    if (step < 1) step = 1;
    var max = step * 4, X = 52, W = 540, Y = 16, H = 192, g = W / cats.length, n = o.stacked ? 1 : series.length, bw = Math.min(26, g * 0.62 / n), s = "";
    for (var k = 0; k <= 4; k++) {
      var y = Y + H - H * k / 4;
      s += '<line class="grid" x1="' + X + '" x2="' + (X + W) + '" y1="' + y + '" y2="' + y + '"/><text class="axis-label" x="' + (X - 8) + '" y="' + (y + 3) + '" text-anchor="end">' + esc(k ? fmt(step * k) : 0) + "</text>";
    }
    cats.forEach(function (c, i) {
      var cx = X + g * (i + 0.5), base = Y + H;
      series.forEach(function (r, j) {
        var h = H * r.values[i] / max, x = o.stacked ? cx - bw / 2 : cx - (n * bw + (n - 1) * 4) / 2 + j * (bw + 4), yy = base - h;
        s += '<rect class="bar fill-' + r.tone + '" x="' + x.toFixed(1) + '" y="' + yy.toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + h.toFixed(1) + '"><title>' + esc(c + ": " + r.name + " " + fmt(r.values[i])) + "</title></rect>";
        if (o.stacked) base = yy;
      });
      s += '<text class="axis-label" x="' + cx.toFixed(1) + '" y="228" text-anchor="middle">' + esc(c) + "</text>";
    });
    return '<svg class="column-chart" viewBox="0 0 600 236" role="img">' + s + "</svg>";
  };
  /* [{label, value, tone}], caption */
  UI.donut = function (parts, caption) {
    var C = 2 * Math.PI * 52, total = parts.reduce(function (t, p) { return t + p.value; }, 0), off = 0, arcs = "";
    parts.forEach(function (p) {
      var x = total ? p.value / total * C : 0, d = Math.max(0, x - 2);
      arcs += '<circle class="donut__seg stroke-' + p.tone + '" cx="64" cy="64" r="52" stroke-dasharray="' + d.toFixed(2) + " " + (C - d).toFixed(2) + '" stroke-dashoffset="' + (-off).toFixed(2) + '"><title>' + esc(p.label + ": " + p.value) + "</title></circle>";
      off += x;
    });
    return '<div class="donut-host"><div class="donut"><div class="donut__chart"><svg viewBox="0 0 128 128" role="img"><circle class="donut__track" cx="64" cy="64" r="52"/>' + arcs + '</svg><div class="donut__center"><span class="donut__total">' + total.toLocaleString("en-US") +
      '</span><span class="donut__caption">' + esc(caption || "total") + '</span></div></div><ul class="donut__legend">' + parts.map(function (p) {
        return '<li class="donut__row"><span class="dot bg-' + p.tone + '"></span><span class="donut__label">' + esc(p.label) + '</span><span class="donut__value">' + p.value.toLocaleString("en-US") + '</span><span class="donut__share">' + (total ? (p.value * 100 / total).toFixed(1) : 0) + "%</span></li>";
      }).join("") + "</ul></div></div>";
  };
  /* [{label, hint, value, text, tone}], max */
  UI.bars = function (items, max) {
    max = max || Math.max.apply(null, items.map(function (i) { return i.value; })) || 1;
    return '<ul class="bar-list">' + items.map(function (i) {
      return '<li class="bar-list__row"><div class="bar-list__meta"><span class="bar-list__label">' + esc(i.label) + (i.hint ? ' <span class="bar-list__hint">· ' + esc(i.hint) + "</span>" : "") + '</span><span class="bar-list__value">' +
        esc(i.text == null ? i.value.toLocaleString("en-US") : i.text) + '</span></div><div class="bar-list__track"><span class="bar-list__fill bg-' + (i.tone || "chart-1") + '" style="width:' + Math.min(100, i.value * 100 / max).toFixed(1) + '%"></span></div></li>';
    }).join("") + "</ul>";
  };
  UI.meter = function (pct, text) {
    var t = pct >= 100 ? " meter--success" : pct >= 75 ? "" : pct >= 50 ? " meter--warning" : " meter--danger";
    return '<div class="target-cell target-cell--stack"><span class="meter' + t + '"><span class="meter__fill" style="width:' + Math.min(100, pct) + '%"></span></span><span class="target-cell__text"><strong>' + pct + "%</strong> " + esc(text || "") + "</span></div>";
  };
  /* head: ["Name", {label, num: true}]; rows and total: arrays of html (escape text with VS.esc) */
  UI.table = function (head, rows, total) {
    var n = head.length;
    function line(cells, tag) { return "<tr>" + cells.map(function (v, i) { return "<" + tag + ' class="' + (i === 0 ? "first " : i === n - 1 ? "last " : "") + (head[i].num ? "num" : "") + '">' + v + "</" + tag + ">"; }).join("") + "</tr>"; }
    return '<table class="table table--wrap"><thead>' + line(head.map(function (h) { return esc(h.label || h); }), "th") + "</thead><tbody>" + rows.map(function (r) { return line(r, "td"); }).join("") + "</tbody>" + (total ? "<tfoot>" + line(total, "td") + "</tfoot>" : "") + "</table>";
  };
  /* one card with tabs: [{label, icon, count, body}] */
  UI.tabs = function (tabs) {
    return '<section class="card dash-tabs-card" data-ui-tabs><div class="tabs tabs--inset" role="tablist">' + tabs.map(function (t, i) {
      return '<button class="tab' + (i ? "" : " is-active") + '" type="button" role="tab" data-ui-tab="' + i + '">' + (t.icon ? icon(t.icon) + " " : "") + esc(t.label) + (t.count != null ? ' <span class="count-pill">' + t.count + "</span>" : "") + "</button>";
    }).join("") + "</div>" + tabs.map(function (t, i) { return '<div class="tab-panel table-wrap" data-ui-panel="' + i + '"' + (i ? " hidden" : "") + ">" + t.body + "</div>"; }).join("") + "</section>";
  };
})();
