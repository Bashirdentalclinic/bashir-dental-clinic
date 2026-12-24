/* ==========================================================================
   BASHIR DENTAL CLINIC — site shell (header, footer, hours, language, gallery)
   Content comes from config.js ("EDIT HERE"); Urdu UI strings come from i18n.js.
   The booking function itself stays in script.js (unchanged).
   ========================================================================== */
(function () {
  "use strict";
  var C = window.CLINIC, UR = window.I18N_UR || {};
  var DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  var lang = "en";
  try { lang = localStorage.getItem("bdc_lang") === "ur" ? "ur" : "en"; } catch (e) {}

  // ---- icons (stroke icons, 24x24) ----
  var P = {
    tooth: '<path d="M12 5.5C10 3.6 6.2 3.7 5 6.6c-1 2.5.4 4.6 1 7 .5 2 .7 5.9 2.3 5.9 1.8 0 1.2-4.3 3.7-4.3s1.9 4.3 3.7 4.3c1.6 0 1.8-3.900 2.300-5.9.6-2.400 2-4.500 1-7C17.800 3.700 14 3.600 12 5.500z"/>',
    sparkle: '<path d="M12 3l1.9 5.1L19 10l-5.100 1.900L12 17l-1.900-5.100L5 10l5.100-1.900L12 3zM19 16l.8 2.200L22 19l-2.200.8L19 22l-.8-2.200L16 19l2.200-.8L19 16z"/>',
    braces: '<rect x="2.500" y="8" width="19" height="8" rx="4"/><path d="M7 8v8M12 8v8M17 8v8M2.500 12h19"/>',
    root: '<path d="M12 4.500C10.200 3 6.700 3.200 5.600 5.800c-.900 2.200.3 4 .9 6 .4 1.400.4 3.200 1.300 3.200M12 4.500c1.800-1.500 5.300-1.300 6.400 1.300.9 2.200-.3 4-.9 6-.4 1.400-.4 3.200-1.300 3.200M9 15v5M15 15v5M12 15v3"/>',
    shield: '<path d="M12 3l8 3v6c0 4.500-3.300 7.800-8 9-4.700-1.200-8-4.500-8-9V6l8-3z"/><path d="M12 8.500v6M9 11.500h6"/>',
    crown: '<path d="M3 8l4.500 4L12 5l4.500 7L21 8l-2 11H5L3 8z"/>',
    scale: '<path d="M4 20l7-7M13 4l7 7-3.500 3.500-7-7L13 4zM5 15l4 4"/><circle cx="18.500" cy="5.500" r="1"/>',
    extract: '<path d="M12 3v10M8 9l4 4 4-4"/><path d="M5 17h14v3H5z"/>',
    denture: '<path d="M3 9c0-2.500 4-4 9-4s9 1.500 9 4c0 4-3 8-9 8s-9-4-9-8z"/><path d="M8 11v3M12 11v4M16 11v3"/>',
    xray: '<rect x="3" y="4" width="18" height="16" rx="2.500"/><path d="M8 9c.8-1.500 2.800-1.200 3 .5.200 1.800-.8 4 1 4s1.500-3.800 3-3.800c1.200 0 1.600-1.100 1-1.700"/>',
    phone: '<path d="M22 16.900v3a2 2 0 0 1-2.200 2 19.800 19.800 0 0 1-8.600-3.100 19.500 19.500 0 0 1-6-6A19.800 19.800 0 0 1 2.100 4.200 2 2 0 0 1 4.100 2h3a2 2 0 0 1 2 1.700c.1.900.3 1.800.6 2.700a2 2 0 0 1-.4 2.100L8.100 9.600a16 16 0 0 0 6.300 6.300l1.100-1.200a2 2 0 0 1 2.100-.4c.9.300 1.800.500 2.700.600a2 2 0 0 1 1.700 2z"/>',
    pin: '<path d="M12 22s7-6.100 7-12a7 7 0 1 0-14 0c0 5.900 7 12 7 12z"/><circle cx="12" cy="10" r="2.500"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.500 2"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
    cal: '<rect x="3" y="5" width="18" height="16" rx="2.500"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>'
  };
  var SOCIAL = {
    facebook: '<path d="M22 12a10 10 0 1 0-11.600 9.900v-7H7.900V12h2.500V9.800c0-2.500 1.500-3.900 3.800-3.900 1.100 0 2.200.2 2.200.2v2.500h-1.300c-1.200 0-1.600.8-1.600 1.600V12h2.800l-.4 2.900h-2.400v7A10 10 0 0 0 22 12z"/>',
    tiktok: '<path d="M16 8.200c-1.700 0-3-1.030-3.400-2.500V16a4.300 4.300 0 1 1-4.300-4.300c.3 0 .6.020.9.070v2.200a2.100 2.100 0 1 0 1.500 2V3.600h2c.15 1.400 1.350 2.500 2.800 2.600v1.600z"/>',
    instagram: '<path d="M7.500 2h9A5.500 5.500 0 0 1 22 7.500v9a5.500 5.500 0 0 1-5.500 5.500h-9A5.500 5.500 0 0 1 2 16.500v-9A5.500 5.500 0 0 1 7.500 2zm0 2A3.500 3.500 0 0 0 4 7.500v9A3.500 3.500 0 0 0 7.500 20h9a3.500 3.500 0 0 0 3.500-3.500v-9A3.500 3.500 0 0 0 16.500 4h-9zM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6zm5.300-3.300a1.200 1.200 0 1 1 0 2.400 1.200 1.200 0 0 1 0-2.400z"/>',
    whatsapp: '<path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.39 1.26 4.81L2 22l5.42-1.36a9.9 9.9 0 0 0 4.62 1.14h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.87 9.87 0 0 0 12.04 2Zm0 18.05h-.01a8.15 8.15 0 0 1-4.15-1.14l-.3-.18-3.09.81.83-3.02-.2-.31a8.14 8.14 0 0 1-1.25-4.4c0-4.51 3.67-8.18 8.19-8.18a8.13 8.13 0 0 1 5.79 2.4 8.11 8.11 0 0 1 2.4 5.79c0 4.51-3.68 8.19-8.21 8.19Zm4.49-6.13c-.25-.12-1.46-.72-1.69-.8-.23-.08-.39-.12-.56.12-.16.25-.64.8-.78.96-.14.16-.29.18-.53.06-.25-.12-1.05-.39-2-1.23a7.5 7.5 0 0 1-1.38-1.72c-.15-.25-.02-.38.11-.5.11-.11.25-.29.37-.43.12-.15.16-.25.24-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.36-.77-1.86-.2-.48-.41-.42-.56-.42-.14-.01-.31-.01-.48-.01-.16 0-.43.06-.66.31-.22.25-.87.85-.87 2.08 0 1.22.89 2.4 1.01 2.57.13.16 1.76 2.69 4.27 3.77.6.26 1.06.41 1.43.53.6.19 1.14.16 1.57.1.48-.07 1.46-.6 1.67-1.18.2-.58.2-1.07.14-1.18-.06-.11-.22-.17-.47-.29Z"/>'
  };
  function icon(n, cls) { return '<svg class="' + (cls || "") + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + (P[n] || P.tooth) + "</svg>"; }
  function sIcon(n) { return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + (SOCIAL[n] || SOCIAL.whatsapp) + "</svg>"; }
  window.BDC_ICON = icon;

  // ---- i18n helpers ----
  function t(key, en) { return lang === "ur" && UR[key] ? UR[key] : en; }
  function L(o) { return o && typeof o === "object" && !Array.isArray(o) && ("en" in o) ? (lang === "ur" && o.ur ? o.ur : o.en) : o; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  window.BDC = { t: t, L: L, lang: function () { return lang; }, days: DAYS };

  function applyStatic() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ur" ? "rtl" : "ltr";
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      if (el.dataset.en === undefined) el.dataset.en = el.innerHTML;
      el.innerHTML = lang === "ur" && UR[el.dataset.i18n] ? UR[el.dataset.i18n] : el.dataset.en;
    });
    [["data-i18n-ph", "placeholder"], ["data-i18n-aria", "aria-label"], ["data-i18n-alt", "alt"], ["data-i18n-title", "title"]].forEach(function (p) {
      document.querySelectorAll("[" + p[0] + "]").forEach(function (el) {
        var k = el.getAttribute(p[0]), a = p[1];
        if (el.dataset["en_" + a] === undefined) el.dataset["en_" + a] = el.getAttribute(a) || "";
        el.setAttribute(a, lang === "ur" && UR[k] ? UR[k] : el.dataset["en_" + a]);
      });
    });
    var tt = document.querySelector("title");
    if (tt) { if (!tt.dataset.en) tt.dataset.en = tt.textContent; var k = document.documentElement.dataset.titleKey; tt.textContent = lang === "ur" && k && UR[k] ? UR[k] : tt.dataset.en; }
  }

  // ---- time helpers (Pakistan time, UTC+5, no daylight saving) ----
  function pkNow() { return new Date(Date.now() + 5 * 3600 * 1000); }
  function toMin(s) { return parseInt(s.slice(0, 2), 10) * 60 + parseInt(s.slice(3, 5), 10); }
  function spans(dayName) { return (C.hours[dayName] || []).map(function (x) { var p = x.split("-"); return [toMin(p[0]), toMin(p[1])]; }); }
  function clock(m) { var h = Math.floor(m / 60), mm = m % 60; return ((h % 12) || 12) + ":" + (mm < 10 ? "0" : "") + mm + " " + (h < 12 ? (lang === "ur" ? "صبح" : "AM") : (lang === "ur" ? "شام" : "PM")); }
  function spanText(dayName) { return spans(dayName).map(function (s) { return clock(s[0]) + " – " + clock(s[1]); }); }
  function dayLabel(d) { return t("day." + d, d); }
  window.BDC.spans = spans; window.BDC.clock = clock; window.BDC.toMin = toMin; window.BDC.pkNow = pkNow;

  function openState() {
    var n = pkNow(), d = DAYS[n.getUTCDay()], m = n.getUTCHours() * 60 + n.getUTCMinutes(), sp = spans(d);
    var open = sp.some(function (s) { return m >= s[0] && m < s[1]; });
    var next = null;
    if (!open) {
      for (var i = 0; i < 8 && !next; i++) {
        var dn = DAYS[(n.getUTCDay() + i) % 7], ss = spans(dn);
        for (var j = 0; j < ss.length; j++) if (i > 0 || ss[j][0] > m) { next = { day: dn, i: i, start: ss[j][0] }; break; }
      }
    }
    var closes = null; if (open) sp.forEach(function (s) { if (m >= s[0] && m < s[1]) closes = s[1]; });
    return { open: open, day: d, next: next, closes: closes };
  }
  function openBadgeHtml() {
    var s = openState(), txt;
    if (s.open) txt = t("badge.open", "Open now") + " · " + t("badge.until", "until") + " " + clock(s.closes);
    else if (s.next) txt = t("badge.closed", "Closed now") + " · " + t("badge.opens", "opens") + " " + (s.next.i === 0 ? t("badge.today", "today") : s.next.i === 1 ? t("badge.tomorrow", "tomorrow") : dayLabel(s.next.day)) + " " + clock(s.next.start);
    else txt = t("badge.closed", "Closed now");
    return '<span class="open-badge ' + (s.open ? "is-open" : "is-closed") + '" role="status"><span class="dot"></span>' + esc(txt) + "</span>";
  }

  // ---- shell: header + footer + mobile bar ----
  function phoneLinks() { return C.phones.map(function (p) { return '<a href="tel:' + p.tel + '" dir="ltr">' + p.label + "</a>"; }).join(" · "); }
  function renderShell() {
    var page = (location.pathname.split("/").pop() || "index.html");
    var nav = [["index.html", "nav.home", "Home"], ["services.html", "nav.services", "Services"], ["about.html", "nav.about", "About Us"], ["gallery.html", "nav.gallery", "Gallery"], ["contact.html", "nav.contact", "Contact"]];
    var h = document.getElementById("siteHeader");
    if (h) {
      h.className = "site-header";
      h.innerHTML =
        '<div class="topbar"><div class="wrap"><span class="tb-hide">' + icon("pin", "") .replace("<svg", '<svg width="13" height="13" style="vertical-align:-2px"') + " " + esc(L(C.address)) + '</span><span>' + phoneLinks() + "</span></div></div>" +
        '<div class="nav"><a href="index.html" class="brand"><img src="assets/logo.png" width="46" height="46" alt="' + esc(t("alt.logo", "Bashir Dental Clinic logo")) + '"><span>' + esc(L(C.name)) + "</span></a>" +
        '<nav class="nav-links" id="navLinks" aria-label="' + esc(t("nav.main", "Main")) + '">' +
        nav.map(function (n) { return '<a href="' + n[0] + '"' + (n[0] === page ? ' class="active" aria-current="page"' : "") + ">" + esc(t(n[1], n[2])) + "</a>"; }).join("") +
        '<a href="tel:' + C.phones[0].tel + '" class="nav-call">' + C.phones[0].label + "</a></nav>" +
        '<div class="nav-tools"><button type="button" class="lang-btn" id="langBtn" aria-label="' + (lang === "ur" ? "Switch to English" : "اردو میں دیکھیں") + '">' + (lang === "ur" ? "English" : "اردو") + "</button>" +
        '<a href="contact.html#booking" class="nav-cta">' + esc(t("nav.book", "Book Appointment")) + "</a>" +
        '<button type="button" class="nav-toggle" id="navToggle" aria-expanded="false" aria-controls="navLinks" aria-label="' + esc(t("nav.menu", "Menu")) + '">' + icon("menu", "") .replace("<svg", '<svg width="24" height="24"') + "</button></div></div>";
      document.getElementById("langBtn").addEventListener("click", function () { setLang(lang === "ur" ? "en" : "ur"); });
      var tg = document.getElementById("navToggle"), nl = document.getElementById("navLinks");
      tg.addEventListener("click", function () { var o = nl.classList.toggle("open"); tg.setAttribute("aria-expanded", o ? "true" : "false"); });
    }
    var f = document.getElementById("siteFooter");
    if (f) {
      f.className = "site-footer";
      f.innerHTML = '<div class="wrap"><div class="footer-grid">' +
        '<div><a href="index.html" class="brand"><img src="assets/logo.png" width="46" height="46" alt="" loading="lazy"><span>' + esc(L(C.name)) + '</span></a><p class="tag-line">' + esc(t("foot.tag", "“We make you smile” — comprehensive dental care for the whole family, delivered with honesty and patience.")) + "</p>" +
        '<div class="social">' + C.social.map(function (s) { return '<a href="' + s.url + '" target="_blank" rel="noopener" aria-label="' + s.label + '">' + sIcon(s.id) + "</a>"; }).join("") + "</div></div>" +
        "<div><h4>" + esc(t("foot.links", "Quick Links")) + "</h4><ul>" + nav.map(function (n) { return '<li><a href="' + n[0] + '">' + esc(t(n[1], n[2])) + "</a></li>"; }).join("") + "</ul></div>" +
        "<div><h4>" + esc(t("foot.services", "Services")) + '</h4><ul class="foot-svc">' + C.categories.map(function (c) { return '<li><a href="services.html">' + esc(L(c.title)) + "</a></li>"; }).join("") + "</ul></div>" +
        "<div><h4>" + esc(t("foot.contact", "Contact")) + "</h4><ul>" +
        C.phones.map(function (p, i) { return '<li><a href="tel:' + p.tel + '" dir="ltr">' + p.label + (i === 0 ? " (WhatsApp)" : "") + "</a></li>"; }).join("") +
        '<li><a href="mailto:' + C.email + '">' + C.email + "</a></li><li>" + esc(L(C.address)) + "</li>" +
        "<li>" + esc(t("foot.hours", "Mon–Thu & Sat: 9 AM–2 PM, 3:30–7 PM · Sun: 9 AM–1 PM, 3:30–7 PM · Fri: closed")) + "</li></ul></div></div>" +
        '<div class="footer-bottom"><span>&copy; ' + new Date().getFullYear() + " " + esc(L(C.name)) + ". " + esc(t("foot.rights", "All rights reserved.")) + "</span><span>" + esc(t("foot.stock", "Some photos are generic stock images used for illustration.")) + "</span></div></div>";
    }
    var old = document.querySelectorAll(".mobile-bar,.fab"); old.forEach(function (e) { e.remove(); });
    var wa = "https://wa.me/" + C.whatsapp;
    document.body.insertAdjacentHTML("beforeend",
      '<a href="' + wa + '" target="_blank" rel="noopener" class="fab fab-whatsapp" aria-label="' + esc(t("fab.wa", "Chat on WhatsApp")) + '">' + sIcon("whatsapp") + "</a>" +
      '<div class="mobile-bar"><a class="mb-call" href="tel:' + C.phones[0].tel + '">' + icon("phone", "") + esc(t("mb.call", "Call")) + '</a><a class="mb-wa" href="' + wa + '" target="_blank" rel="noopener">' + sIcon("whatsapp") + "WhatsApp</a>" +
      '<a class="mb-book" href="contact.html#booking">' + icon("cal", "") + esc(t("mb.book", "Book")) + "</a></div>");
  }

  // ---- data-render blocks ----
  function priceRow(r) {
    var note = lang === "ur" ? r[4] : r[3];
    return '<div class="price-row"><span>' + esc(lang === "ur" ? r[1] : r[0]) + (r[5] ? ' <span class="tbc">' + esc(t("tbc", "price to be confirmed")) + "</span>" : "") + (note ? "<small>" + esc(note) + "</small>" : "") + "</span><b>" + esc(r[2]) + "</b></div>";
  }
  var RENDER = {
    highlights: function () { return C.highlights.map(function (h) { return '<div class="stat"><b dir="ltr">' + esc(h.v) + "</b><span>" + esc(L(h)) + "</span></div>"; }).join(""); },
    cards: function (el) {
      var link = el.dataset.link !== "no";
      return C.categories.map(function (c, i) {
        return '<a class="card svc-card t' + (i + 1) + ' hover-lift" href="services.html"><div class="icon-box">' + icon(c.icon, "") + "</div><h3>" + esc(L(c.title)) + "</h3><p>" + esc(L(c.text)) + '</p><span class="tag">' + esc(L(c.from)) + "</span>" + (link ? '<span class="more-link arrow">' + esc(t("more", "Learn more")) + "</span>" : "") + "</a>";
      }).join("");
    },
    categories: function () {
      return C.categories.map(function (c, i) {
        return '<div class="card svc-card t' + (i + 1) + '" id="svc' + i + '"><div style="display:flex;gap:16px;align-items:center"><div class="icon-box">' + icon(c.icon, "") + "</div><h3>" + esc(L(c.title)) + "</h3></div><p>" + esc(L(c.text)) + '</p><ul class="checks">' + L(c.items).map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + '</ul><span class="tag">' + esc(L(c.from)) + "</span></div>";
      }).join("");
    },
    more: function () {
      return C.moreServices.map(function (s, i) { return '<div class="card t' + ((i % 5) + 1) + '" style="display:flex;gap:14px"><div class="icon-box" style="width:48px;height:48px">' + icon(s.icon, "") + '</div><div><h4 style="font-size:1rem">' + esc(L(s)) + '</h4><p style="color:var(--muted);font-size:.88rem">' + esc(L(s.d)) + "</p></div></div>"; }).join("");
    },
    prices: function () { return C.prices.map(function (g) { return '<div class="price-card"><h3>' + esc(L(g.title)) + "</h3>" + g.rows.map(priceRow).join("") + "</div>"; }).join(""); },
    pricetop: function () {
      var pick = [[0, 0], [0, 1], [1, 0], [1, 2], [3, 0], [5, 0]];
      return '<div class="price-card" style="grid-column:1/-1"><h3>' + esc(t("pop.title", "Popular treatments")) + "</h3>" + pick.map(function (p) { return priceRow(C.prices[p[0]].rows[p[1]]); }).join("") + "</div>";
    },
    hours: function () {
      var today = openState().day;
      return [1, 2, 3, 4, 5, 6, 0].map(function (di) {
        var d = DAYS[di], tx = spanText(d), tbc = C.hoursTbc && C.hoursTbc[d];
        return '<div class="hr-row' + (d === today ? " today" : "") + (tx.length ? "" : " off") + '"><span>' + esc(dayLabel(d)) + '</span><b>' + (tx.length ? tx.join("<br>") : esc(t("closed", "Closed"))) + (tbc ? '<br><span class="tbc">' + esc(t("hours.tbc", "morning time to be confirmed")) + "</span>" : "") + "</b></div>";
      }).join("");
    },
    badge: function () { return openBadgeHtml(); },
    reviews: function (el) {
      if (!C.reviews || !C.reviews.length) { var s = el.closest("section"); if (s) s.hidden = true; return ""; }
      return C.reviews.map(function (r) { return '<div class="card review-card"><div class="stars" aria-label="5 / 5">★★★★★</div><p>“' + esc(L(r.text)) + "”</p><div class=\"who\">— " + esc(r.name) + "</div></div>"; }).join("");
    },
    doctor: function () {
      var d = C.doctor, full = document.body.dataset.page === "about";
      return '<div class="avatar" aria-hidden="true">WB</div><div><h3>' + esc(L(d.name)) + '</h3><p class="role">' + esc(L(d.title)) + " · " + esc(L(d.experience)) + '</p><ul class="checks">' + L(d.past).map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") +
        (d.pmdc && full ? "<li>PMDC: " + esc(d.pmdc === "TO BE CONFIRMED" ? t("tbc2", "registration number to be confirmed") : d.pmdc) + "</li>" : "") +
        "<li>" + esc(L(d.ladyDoctor)) + "</li></ul>" + (full ? "" : '<a class="btn btn-outline" style="margin-top:14px" href="about.html"><span class="arrow">' + esc(t("bio", "Read full bio")) + "</span></a>") + "</div>";
    },
    social: function () { return C.social.map(function (s) { return '<a class="btn btn-outline" href="' + s.url + '" target="_blank" rel="noopener">' + sIcon(s.id).replace("<svg", '<svg style="fill:currentColor"') + s.label + "</a>"; }).join(" "); },
    address: function () { return esc(L(C.address)); },
    phones: function () { return phoneLinks(); },
    mapbtn: function () { return '<a class="btn btn-outline" href="' + C.mapsLink + '" target="_blank" rel="noopener">' + icon("pin", "") + esc(t("openmap", "Open in Google Maps")) + "</a>"; },
    googlereview: function () { return '<a class="btn btn-outline" href="' + C.googleReviews + '" target="_blank" rel="noopener"><span class="arrow">' + esc(t("allreviews", "See all Google reviews")) + '</span></a> <a class="btn btn-outline" href="' + C.googleReview + '" target="_blank" rel="noopener">' + esc(t("writereview", "Write a review")) + "</a>"; },
    cta: function () { return '<a class="btn btn-primary" href="contact.html#booking">' + icon("cal", "") + esc(t("book", "Book Appointment")) + '</a> <a class="btn btn-wa" style="margin-inline-start:6px" href="https://wa.me/' + C.whatsapp + '" target="_blank" rel="noopener">' + sIcon("whatsapp") + "WhatsApp</a>"; },
    heroactions: function () { return '<a class="btn btn-primary" href="contact.html#booking">' + icon("cal", "") + esc(t("book", "Book Appointment")) + '</a><a class="btn btn-outline-white" href="services.html">' + esc(t("explore", "Explore Services")) + '</a><a class="btn btn-outline-white" href="tel:' + C.phones[0].tel + '">' + icon("phone", "") + C.phones[0].label + "</a>"; }
  };
  function renderBlocks() { document.querySelectorAll("[data-render]").forEach(function (el) { var f = RENDER[el.dataset.render]; if (f) el.innerHTML = f(el); }); }

  // ---- gallery lightbox ----
  function setupLightbox() {
    var items = Array.prototype.slice.call(document.querySelectorAll(".gallery-item"));
    if (!items.length) return;
    var lb = document.getElementById("lightbox");
    if (!lb) {
      lb = document.createElement("div"); lb.id = "lightbox"; lb.className = "lightbox"; lb.setAttribute("role", "dialog"); lb.setAttribute("aria-modal", "true"); lb.setAttribute("aria-label", "Image viewer");
      lb.innerHTML = '<button class="lb-btn lb-close" aria-label="Close">×</button><button class="lb-btn lb-prev" aria-label="Previous">‹</button><img alt=""><p></p><button class="lb-btn lb-next" aria-label="Next">›</button>';
      document.body.appendChild(lb);
    }
    var img = lb.querySelector("img"), cap = lb.querySelector("p"), idx = 0, last = null;
    function show(i) { idx = (i + items.length) % items.length; var im = items[idx].querySelector("img"); img.src = im.dataset.full || im.currentSrc || im.src; img.alt = im.alt; cap.textContent = (items[idx].querySelector(".gallery-caption") || {}).textContent || ""; }
    function open(i) { last = document.activeElement; show(i); lb.classList.add("open"); lb.querySelector(".lb-close").focus(); document.body.style.overflow = "hidden"; }
    function close() { lb.classList.remove("open"); document.body.style.overflow = ""; if (last) last.focus(); }
    items.forEach(function (it, i) { it.addEventListener("click", function () { open(i); }); });
    lb.querySelector(".lb-close").onclick = close; lb.querySelector(".lb-prev").onclick = function () { show(idx - 1); }; lb.querySelector(".lb-next").onclick = function () { show(idx + 1); };
    lb.addEventListener("click", function (e) { if (e.target === lb) close(); });
    document.addEventListener("keydown", function (e) { if (!lb.classList.contains("open")) return; if (e.key === "Escape") close(); if (e.key === "ArrowLeft") show(idx - (lang === "ur" ? -1 : 1)); if (e.key === "ArrowRight") show(idx + (lang === "ur" ? -1 : 1)); });
  }

  function renderAll() { renderShell(); renderBlocks(); applyStatic(); document.dispatchEvent(new CustomEvent("bdc:render", { detail: { lang: lang } })); }
  function setLang(l) { lang = l; try { localStorage.setItem("bdc_lang", l); } catch (e) {} renderAll(); }
  document.addEventListener("DOMContentLoaded", function () { renderAll(); setupLightbox(); setInterval(function () { document.querySelectorAll("[data-render=badge]").forEach(function (el) { el.innerHTML = openBadgeHtml(); }); }, 60000); });
})();
