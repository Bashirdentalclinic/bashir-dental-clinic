/* ==========================================================================
   BASHIR DENTAL CLINIC — site shell (header, footer, hours, language, gallery)
   Content comes from config.js ("EDIT HERE"); Urdu UI strings come from i18n.js.
   The booking function itself stays in script.js (unchanged).
   ========================================================================== */
(function () {
  "use strict";
  var C = window.CLINIC, UR = window.I18N_UR || {}, S = {}, DEFAULTS = null;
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
  function t(key, en) { var o = S.texts && S.texts[key]; if (lang === "ur") return (o && o.ur) || UR[key] || en; return (o && o.en) || en; }
  function L(o) { return o && typeof o === "object" && !Array.isArray(o) && ("en" in o) ? (lang === "ur" && o.ur ? o.ur : o.en) : o; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  window.BDC = { t: t, L: L, lang: function () { return lang; }, days: DAYS };

  function applyStatic() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ur" ? "rtl" : "ltr";
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      if (el.dataset.en === undefined) el.dataset.en = el.innerHTML;
      el.innerHTML = lang === "ur" ? (t(el.dataset.i18n, "") || el.dataset.en) : t(el.dataset.i18n, el.dataset.en);
    });
    [["data-i18n-ph", "placeholder"], ["data-i18n-aria", "aria-label"], ["data-i18n-alt", "alt"], ["data-i18n-title", "title"]].forEach(function (p) {
      document.querySelectorAll("[" + p[0] + "]").forEach(function (el) {
        var k = el.getAttribute(p[0]), a = p[1];
        if (el.dataset["en_" + a] === undefined) el.dataset["en_" + a] = el.getAttribute(a) || "";
        el.setAttribute(a, lang === "ur" ? (t(k, "") || el.dataset["en_" + a]) : t(k, el.dataset["en_" + a]));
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
  function visDentists() { return ((C.team && C.team.dentists) || []).filter(function (d) { return !d.archived; }); }
  function visStaff() { return ((C.team && C.team.staff) || []).filter(function (d) { return !d.archived && d.show !== false; }); }
  function dentistsFooter() { var d = visDentists(); return d.length ? "<li><strong>" + esc(t("foot.dentists", "Dentists")) + ":</strong> " + d.map(function (x) { return esc(L(x.name)); }).join(", ") + "</li>" : ""; }
  function renderShell() {
    var page = (location.pathname.split("/").pop() || "index.html");
    var nav = [["index.html", "nav.home", "Home"], ["services.html", "nav.services", "Services"], ["treatments.html", "nav.treatments", "Treatments"], ["estimate.html", "nav.estimate", "Estimate"], ["about.html", "nav.about", "About Us"], ["gallery.html", "nav.gallery", "Gallery"], ["contact.html", "nav.contact", "Contact"]];
    var h = document.getElementById("siteHeader");
    if (h) {
      h.className = "site-header";
      h.innerHTML =
        '<div class="topbar"><div class="wrap"><span class="tb-hide">' + icon("pin", "") .replace("<svg", '<svg width="13" height="13" style="vertical-align:-2px"') + " " + esc(L(C.address)) + '</span><span>' + phoneLinks() + '</span><span class="tb-social">' + C.social.map(function (s) { return '<a href="' + s.url + '" target="_blank" rel="noopener" aria-label="' + s.label + '" title="' + s.label + '">' + sIcon(s.id) + "</a>"; }).join("") + "</span></div></div>" +
        '<div class="nav"><a href="index.html" class="brand"><img src="assets/logo.png" width="46" height="46" alt="' + esc(t("alt.logo", "Bashir Dental Clinic logo")) + '"><span>' + esc(L(C.name)) + "</span></a>" +
        '<nav class="nav-links" id="navLinks" aria-label="' + esc(t("nav.main", "Main")) + '">' +
        nav.map(function (n) { return '<a href="' + n[0] + '"' + (n[0] === page ? ' class="active" aria-current="page"' : "") + ">" + esc(t(n[1], n[2])) + "</a>"; }).join("") +
        '<a href="tel:' + C.phones[0].tel + '" class="nav-call">' + C.phones[0].label + "</a></nav>" +
        '<div class="nav-tools"><a href="login.html" class="staff-link" aria-label="Staff login" title="Staff login">&#128274; ' + esc(t("nav.staff", "Staff")) + '</a><button type="button" class="lang-btn" id="langBtn" aria-label="' + (lang === "ur" ? "Switch to English" : "اردو میں دیکھیں") + '">' + (lang === "ur" ? "English" : "اردو") + "</button>" +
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
        '<div class="social">' + C.social.map(function (s) { return '<a href="' + s.url + '" target="_blank" rel="noopener" aria-label="' + s.label + '">' + sIcon(s.id) + "</a>"; }).join("") + '</div><div class="footer-social-links">' + C.social.map(function (s) { return '<a href="' + s.url + '" target="_blank" rel="noopener">' + s.label + "</a>"; }).join("") + "</div>" +
        '<div style="margin-top:14px">' + '<a class="btn btn-primary" href="' + C.googleReview + '" target="_blank" rel="noopener">★ ' + esc(t("rvg", "Review us on Google")) + "</a></div></div>" +
        "<div><h4>" + esc(t("foot.links", "Quick Links")) + "</h4><ul>" + nav.map(function (n) { return '<li><a href="' + n[0] + '">' + esc(t(n[1], n[2])) + "</a></li>"; }).join("") + "</ul></div>" +
        "<div><h4>" + esc(t("foot.services", "Services")) + '</h4><ul class="foot-svc">' + C.categories.map(function (c) { return '<li><a href="services.html">' + esc(L(c.title)) + "</a></li>"; }).join("") + "</ul></div>" +
        "<div><h4>" + esc(t("foot.contact", "Contact")) + "</h4><ul>" +
        C.phones.map(function (p, i) { return '<li><a href="tel:' + p.tel + '" dir="ltr">' + p.label + (i === 0 ? " (WhatsApp)" : "") + "</a></li>"; }).join("") +
        '<li><a href="mailto:' + C.email + '">' + C.email + "</a></li><li>" + esc(L(C.address)) + "</li>" +
        dentistsFooter() + "<li>" + esc(t("foot.hours", "Mon–Thu & Sat: 9 AM–2 PM, 3:30–7 PM · Sun: 9 AM–1 PM, 3:30–7 PM · Fri: closed")) + "</li></ul></div></div>" +
        '<div class="footer-bottom"><span>&copy; ' + new Date().getFullYear() + " " + esc(L(C.name)) + ". " + esc(t("foot.rights", "All rights reserved.")) + "</span><span>" + esc(t("foot.stock", "Some photos are generic stock images used for illustration.")) + "</span></div></div>";
    }
    var old = document.querySelectorAll(".mobile-bar,.fab"); old.forEach(function (e) { e.remove(); });
    var wa = "https://wa.me/" + C.whatsapp;
    document.body.insertAdjacentHTML("beforeend",
      '<a href="' + wa + '" target="_blank" rel="noopener" class="fab fab-whatsapp" aria-label="' + esc(t("fab.wa", "Chat on WhatsApp")) + '">' + sIcon("whatsapp") + "</a>" +
      '<div class="mobile-bar"><a class="mb-call" href="tel:' + C.phones[0].tel + '">' + icon("phone", "") + esc(t("mb.call", "Call")) + '</a><a class="mb-wa" href="' + wa + '" target="_blank" rel="noopener">' + sIcon("whatsapp") + "WhatsApp</a>" +
      '<a class="mb-book" href="contact.html#booking">' + icon("cal", "") + esc(t("mb.book", "Book")) + "</a></div>");
  }


  // ---- treatments / team helpers ----
  var PHOTOS = { checkup: ["images/tx/xray-tablet.webp", "images/xray-patient.webp"], braces: ["images/tx/braces-1.webp", "images/tx/braces-2.webp", "images/aligner.webp"], extraction: ["images/treatment.webp"], implants: ["images/implant-model.webp"], crown: ["images/tx/shade-guide.webp", "images/implant-model.webp"], veneers: ["images/tx/shade-guide.webp"], scaling: ["images/tx/scaling-patient.webp", "images/tx/scaling-3d-1.webp", "images/tx/scaling-3d-2.webp"], filling: ["images/tx/filling-composite.webp", "images/tx/filling-types.webp"], rct: ["images/tx/rct-3d.webp", "images/tx/rct-steps.webp", "images/tx/rct-diagram.webp"], gum: ["images/tx/scaling-3d-1.webp", "images/dental-exam.webp"], kids: ["images/toothbrush.webp"], whitening: ["images/tx/whitening-before-after.webp", "images/tx/whitening-light.webp"], dentures: ["images/dentist-tools.webp"], emergency: ["images/consultation.webp"] };
  function visTreatments() { return (C.treatments || []).filter(function (x) { return x.show !== false; }); }
  function priceTag(x) { var p = x.price; if (!p) return '<span class="tag">' + esc(t("ask", "Price confirmed at clinic")) + "</span>"; return '<span class="tag">' + esc(t("from", "from Rs") + " " + p.from + (p.to ? " – " + p.to : "")) + "</span>"; }
  function posterBtn(x, small) {
    return '<button type="button" class="vposter" data-video="' + x.id + '" aria-label="' + esc(t("vid.watch", "Watch how it is done") + ": " + L(x.title)) + '"><img src="images/video-posters/' + x.anim + '.webp" width="640" height="360" loading="lazy" alt="' + esc(L(x.title)) + '"><span class="play"><span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>' + esc(small ? L(x.title) : t("vid.watch", "Watch how it is done")) + "</span></span></button>";
  }
  function listHtml(arr, cls) { return '<ul class="' + (cls || "checks") + '">' + (arr || []).map(function (l) { return "<li>" + esc(l) + "</li>"; }).join("") + "</ul>"; }
  function sliderHtml(kind) {
    var cols = ["#E8D79F", "#fff"];
    function rowSvg(after) {
      var g = '<rect width="400" height="150" fill="#E6F2FA"/><path d="M0 100Q200 82 400 100V150H0Z" fill="#EE9DA3"/>', i, x;
      for (i = 0; i < 6; i++) {
        x = 22 + i * 58;
        if (kind === "braces") { var off = after ? [0, 0, 0, 0, 0, 0] : [0, 10, -6, 8, -8, 6], rot = after ? [0, 0, 0, 0, 0, 0] : [0, 7, -9, 6, -7, 5]; g += '<g transform="translate(' + (after ? 0 : (i % 2 ? 3 : -3)) + " " + off[i] * .6 + ") rotate(" + rot[i] + " " + (x + 25) + ' 60)"><rect x="' + x + '" y="30" width="50" height="70" rx="22" fill="#fff" stroke="#0470B5" stroke-width="2"/></g>'; }
        else g += '<rect x="' + x + '" y="30" width="50" height="70" rx="22" fill="' + (after ? cols[1] : cols[0]) + '" stroke="#0470B5" stroke-width="2"/>';
      }
      return '<svg viewBox="0 0 400 150" aria-hidden="true">' + g + "</svg>";
    }
    return '<div class="ba" data-ba><div class="before">' + rowSvg(false) + '</div><div class="after">' + rowSvg(true) + '</div><span class="tagb l">' + esc(t("ba.before", "Before")) + '</span><span class="tagb r">' + esc(t("ba.after", "After")) + '</span><input type="range" min="0" max="100" value="50" aria-label="' + esc(t("ba.slide", "Compare before and after")) + '"></div><p class="sample-note">' + esc(t("ba.sample", "Sample illustration — not a real patient. Results vary.")) + "</p>";
  }
  function txSection(x) {
    var p = x.price, price = "";
    if (p) price = '<div class="fact price"><small>' + esc(t("ref.price", "Reference price")) + "</small><b>" + esc(t("from", "from Rs") + " " + p.from + (p.to ? " – " + p.to : "")) + "</b>" + (p.note ? '<div style="font-size:.84rem;color:var(--muted);margin-top:4px">' + esc(L(p.note)) + "</div>" : "") + '<div style="font-size:.78rem;color:var(--muted);margin-top:4px">' + esc(t("ref.note", "Prices are for reference and can vary. The final cost is confirmed after a check-up.")) + "</div></div>";
    else price = '<div class="fact price"><small>' + esc(t("ref.price", "Reference price")) + "</small><b>" + esc(L(x.priceNote) || t("ask", "Price confirmed at clinic")) + "</b></div>";
    var photos = x.photo ? [x.photo] : (PHOTOS[x.id] || []);
    var faq = (x.faqs || []).map(function (f) { return "<details><summary>" + esc(L(f.q)) + "</summary><p>" + esc(L(f.a)) + "</p></details>"; }).join("");
    var cmp = C.show.comparison !== false && x.compare ? '<h4>' + esc(t("compare", "Compare the options")) + '</h4><div class="cmp">' + x.compare.map(function (c) { return '<div class="card"><h5>' + esc(L(c.title)) + "</h5><p>" + esc(L(c.text)) + "</p>" + (c.price ? "<b>" + esc(c.price) + "</b>" : "") + "</div>"; }).join("") + "</div>" : "";
    return '<section class="tx" id="' + x.id + '"><div class="wrap"><div class="tx-head"><div class="icon-box">' + icon(x.icon, "") + "</div><h2>" + esc(L(x.title)) + "</h2></div>" +
      '<div class="tx-grid"><div><p class="lead">' + esc(L(x.summary)) + '</p><h4>' + esc(t("when", "When is it needed?")) + "</h4>" + listHtml(L(x.when)) +
      '<div class="facts"><div class="fact"><small>' + esc(t("visits", "Visits")) + "</small><b>" + esc(L(x.visits)) + "</b></div>" + price + "</div>" +
      '<h4>' + esc(t("aftercare", "Aftercare")) + "</h4>" + listHtml(L(x.aftercare)) + (faq ? '<h4>' + esc(t("faq", "Common questions")) + '</h4><div class="faq" style="margin:0;max-width:none">' + faq + "</div>" : "") + cmp +
      '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:22px"><a class="btn btn-primary" href="contact.html?treatment=' + x.id + '#booking">' + icon("cal", "") + esc(t("booktx", "Book this treatment")) + '</a><button type="button" class="btn btn-outline" data-video="' + x.id + '">▶ ' + esc(t("vid.watch", "Watch how it is done")) + "</button></div></div>" +
      '<div><h4 style="margin-top:0">' + esc(t("howdone", "How it is done — step by step")) + "</h4>" + listHtml(L(x.steps), "timeline") + posterBtn(x) + '<p class="vlabel">' + esc(t("vid.label", "Illustrative animation — not a real patient.")) + "</p>" +
      (photos.length ? '<div class="tx-photos">' + photos.map(function (ph) { return '<div class="photo"><img src="' + ph + '" loading="lazy" alt="' + esc(L(x.title)) + " — " + esc(t("illus", "illustrative photo")) + '"></div>'; }).join("") + '</div><p class="vlabel">' + esc(t("illus.cap", "Generic stock photo, not our patient.")) + "</p>" : "") +
      (x.slider ? '<h4>' + esc(t("ba.title", "Before / after (sample)")) + "</h4>" + sliderHtml(x.slider) : "") + "</div></div></div></section>";
  }
  function initials(n) { return (n || "?").replace(/^dr\.?\s*/i, "").split(/\s+/).slice(0, 2).map(function (w) { return w[0]; }).join("").toUpperCase(); }
  function pcard(d, isDentist, full) {
    var sh = d.show || {}, show = function (k) { return sh[k] === true; }, name = L(d.name) || (d.name && d.name.en) || "";
    var avatar = '<div class="avatar">' + (d.photo ? '<img src="' + esc(d.photo) + '" alt="' + esc(L(d.alt) || name) + '" loading="lazy" width="120" height="120">' : esc(initials(name))) + "</div>";
    var role = L(d.designation) ? '<div class="role">' + esc(L(d.designation)) + "</div>" : "";
    var meta = [];
    if (isDentist) {
      if (show("qualifications") && L(d.qualifications)) meta.push(esc(L(d.qualifications)));
      if (show("experience") && d.experience) meta.push(esc(d.experience + " " + t("yrs", "years experience")));
    }
    var det = "";
    if (isDentist) {
      var li = [];
      if (show("pmdc") && d.pmdc) li.push("PMDC: " + esc(d.pmdc));
      if (show("specialities") && L(d.specialities)) li.push(esc(t("spec", "Speciality") + ": " + L(d.specialities)));
      if (show("past") && L(d.past) && L(d.past).length) L(d.past).forEach(function (x) { li.push(esc(x)); });
      if (show("languages") && d.languages) li.push(esc(t("langs", "Languages") + ": " + d.languages));
      if (show("timings") && L(d.timings)) li.push(esc(t("tim", "Timings") + ": " + L(d.timings)));
      if (show("phone") && d.phone) li.push('<a href="tel:' + esc(d.phone) + '" dir="ltr">' + esc(d.phone) + "</a>");
      if (show("note") && L(d.note)) li.push(esc(L(d.note)));
      var bio = show("bio") && L(d.bio) ? '<p class="bio">' + esc(L(d.bio)) + "</p>" : "";
      if (li.length || bio) det = (full ? '<div style="text-align:start">' : '<details><summary>' + esc(t("profile", "View profile")) + '</summary>') + bio + (li.length ? '<ul class="checks">' + li.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul>" : "") + (full ? "</div>" : "</details>");
    } else {
      if (L(d.qualifications)) meta.push(esc(L(d.qualifications)));
      var dl = "";
      if (d.phone) { var dg = d.phone.replace(/\D/g, ""), wa = dg.replace(/^0/, "92"); dl = '<div class="row-btns" style="margin-top:12px"><a class="btn btn-outline" href="tel:' + esc(d.phone) + '" dir="ltr">' + icon("phone", "") + esc(d.phone) + '</a><a class="btn btn-wa" href="https://wa.me/' + wa + '" target="_blank" rel="noopener">' + sIcon("whatsapp") + "WhatsApp</a></div>"; }
      det = (L(d.bio) ? '<p class="bio">' + esc(L(d.bio)) + "</p>" : "") + dl;
    }
    return '<article class="pcard">' + avatar + "<h3>" + esc(name) + "</h3>" + role + (meta.length ? '<div class="meta">' + meta.join(" · ") + "</div>" : "") + det + "</article>";
  }
  function updateLd() {
    var old = document.getElementById("ldDentist"); if (!old) return;
    var days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"], spec = [];
    days.forEach(function (d) { (C.hours[d] || []).forEach(function (r) { var p = r.split("-"); spec.push({ "@type": "OpeningHoursSpecification", dayOfWeek: d, opens: p[0], closes: p[1] }); }); });
    var base = location.href.split("#")[0].split("?")[0].replace(/[^\/]*$/, "");
    var ld = { "@context": "https://schema.org", "@type": "Dentist", name: C.name.en, url: base, logo: base + "assets/logo.png", image: base + "assets/poster.webp", telephone: C.phones[0].tel, email: C.email, priceRange: "Rs 1,000 - Rs 80,000",
      address: { "@type": "PostalAddress", streetAddress: C.location.plusCode + ", Fort Abbas - Haroonabad Rd", addressLocality: "Faqirwali", addressRegion: "Punjab", addressCountry: "PK" }, hasMap: mapUrls().search, openingHoursSpecification: spec,
      geo: (C.location.lat && C.location.lng) ? { "@type": "GeoCoordinates", latitude: C.location.lat, longitude: C.location.lng } : undefined,
      employee: visDentists().map(function (d) { return { "@type": "Person", name: d.name.en, jobTitle: (d.designation && d.designation.en) || "Dentist" }; }), sameAs: C.social.map(function (x) { return x.url; }) };
    old.textContent = JSON.stringify(ld);
  }
  function mapUrls() {
    var l = C.location || {}, q = (l.lat && l.lng) ? l.lat + "," + l.lng : (l.query || l.plusCode || ""), e = encodeURIComponent(q);
    return { embed: "https://www.google.com/maps?q=" + e + "&output=embed", search: "https://www.google.com/maps/search/?api=1&query=" + e, dir: "https://www.google.com/maps/dir/?api=1&destination=" + e };
  }
  function applyMaps() { var u = mapUrls().embed; document.querySelectorAll("iframe[data-map]").forEach(function (f) { if (f.getAttribute("src") !== u) f.setAttribute("src", u); }); }
  function applyImages() { var im = S.images || {}; document.querySelectorAll("[data-img]").forEach(function (el) { var u = im[el.dataset.img]; if (u) el.src = u; }); }
  function bindBA() { document.querySelectorAll("[data-ba]").forEach(function (b) { var r = b.querySelector("input"), a = b.querySelector(".after"), rtl = document.documentElement.dir === "rtl"; function set() { var v = +r.value; a.style.clipPath = rtl ? "inset(0 " + v + "% 0 0)" : "inset(0 0 0 " + v + "%)"; } r.oninput = set; set(); }); }

  // ---- settings (settings.json): merged over the defaults; theme ----
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function isObj(x) { return x && typeof x === "object" && !Array.isArray(x); }
  function merge(dst, src, path) {
    Object.keys(src || {}).forEach(function (k) {
      var p = path ? path + "." + k : k, v = src[k];
      if (isObj(v) && isObj(dst[k])) merge(dst[k], v, p);
      else if (Array.isArray(v) && Array.isArray(dst[k]) && (p === "treatments" || p === "facilities")) dst[k] = mergeById(dst[k], v);
      else dst[k] = v;
    });
  }
  function mergeById(def, over) {
    var out = [], seen = {};
    over.forEach(function (o, i) { var d = o.id ? def.filter(function (x) { return x.id === o.id; })[0] : def[i]; var r = d ? clone(d) : {}; merge(r, o, "_"); out.push(r); if (o.id) seen[o.id] = 1; });
    def.forEach(function (d) { if (d.id && !seen[d.id]) out.push(d); });
    return out;
  }
  function hex(c) { c = String(c || "").replace("#", ""); if (c.length === 3) c = c.replace(/(.)/g, "$1$1"); var n = parseInt(c, 16); return isNaN(n) ? [0, 0, 0] : [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function toHex(a) { return "#" + a.map(function (v) { return ("0" + Math.round(v).toString(16)).slice(-2); }).join(""); }
  function mix(a, b, t) { var x = hex(a), y = hex(b); return toHex([x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t]); }
  function lum(c) { var x = hex(c).map(function (v) { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * x[0] + .7152 * x[1] + .0722 * x[2]; }
  function applyTheme(th) {
    if (!th) return; var r = document.documentElement.style, p = th.primary || "#0470B5", sc = th.secondary || "#0B2A4A", ac = th.accent || "#F5A31A", bg = th.bg || "#FFFFFF", tx = th.text || "#12263A";
    var set = { "--primary": p, "--primary-dark": mix(p, "#000000", .3), "--navy": sc, "--navy-2": mix(sc, p, .45), "--accent": ac, "--sun": ac, "--accent-dark": mix(ac, "#000000", .15), "--on-accent": lum(ac) > .35 ? "#10294A" : "#FFFFFF",
      "--mint": mix(p, "#FFFFFF", .9), "--mint-2": mix(p, "#FFFFFF", .8), "--lilac": mix(p, "#FFFFFF", .93), "--cream": mix(p, "#FFFFFF", .95), "--paper": mix(p, "#FFFFFF", .96), "--line": mix(p, "#FFFFFF", .84), "--bg": bg, "--ink": tx, "--muted": mix(tx, "#FFFFFF", .3) };
    Object.keys(set).forEach(function (k) { r.setProperty(k, set[k]); });
    var m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = p;
  }
  function loadSettings() {
    if (location.search.indexOf("preview=1") > -1) { try { return Promise.resolve(JSON.parse(localStorage.getItem("bdc_draft") || "{}")); } catch (e) { return Promise.resolve({}); } }
    if (!window.fetch) return Promise.resolve({});
    var stat = fetch("settings.json", { cache: "no-cache" }).then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; });
    var F = window.BDC_FIREBASE || {};
    if (!(window.BDC_TEST_BACKEND || (F.apiKey && F.projectId))) return stat;
    // Live content saved by the staff login (Firestore, public read). Light-weight REST call — no Firebase SDK for patients. Falls back to settings.json.
    var base = window.BDC_TEST_BACKEND ? window.BDC_TEST_BACKEND + "/v1/projects/test/databases/(default)/documents" : "https://firestore.googleapis.com/v1/projects/" + F.projectId + "/databases/(default)/documents";
    var key = window.BDC_TEST_BACKEND ? "" : "?key=" + encodeURIComponent(F.apiKey);
    function get(path) { var ac = window.AbortController ? new AbortController() : null, to = setTimeout(function () { if (ac) ac.abort(); }, 3000); return fetch(base + path + (key && path.indexOf("?") > -1 ? "&" + key.slice(1) : key), { cache: "no-cache", signal: ac && ac.signal }).then(function (r) { clearTimeout(to); return r.ok ? r.json() : null; }).catch(function () { clearTimeout(to); return null; }); }
    var live = get("/siteContent/main").then(function (d) { try { var j = d && d.fields && d.fields.json && d.fields.json.stringValue; if (j) { localStorage.setItem("bdc_live_cache", j); return JSON.parse(j); } } catch (e) {} try { return JSON.parse(localStorage.getItem("bdc_live_cache") || "null"); } catch (e) { return null; } });
    var imgs = get("/siteImages?pageSize=60").then(function (d) { var m = {}; ((d && d.documents) || []).forEach(function (x) { var f = x.fields || {}; if (f.path && f.dataUrl) m[f.path.stringValue] = f.dataUrl.stringValue; }); return m; });
    return Promise.all([stat, live, imgs]).then(function (a) { var o = a[1] || a[0] || {}; window.BDC_FSIMG = a[2] || {}; return o; });
  }
  function applyFsImages() { var m = window.BDC_FSIMG || {}; if (!Object.keys(m).length) return; document.querySelectorAll("img").forEach(function (im) { var s = im.getAttribute("src"); if (s && m[s] && im.dataset.fs !== "1") { im.src = m[s]; im.dataset.fs = "1"; } }); }
  window.BDC.merge = merge; window.BDC.clone = clone; window.BDC.applyTheme = applyTheme;

  // ---- data-render blocks ----
  function priceRow(r) {
    var note = lang === "ur" ? r[4] : r[3];
    return '<div class="price-row"><span>' + esc(lang === "ur" ? r[1] : r[0]) + (r[5] ? ' <span class="tbc">' + esc(t("tbc", "price to be confirmed")) + "</span>" : "") + (note ? "<small>" + esc(note) + "</small>" : "") + "</span><b>" + esc(r[2]) + "</b></div>";
  }
  var RENDER = {
    highlights: function (el) { if (C.show.highlights === false || !C.highlights.length) { var sec = el.closest("section"); if (sec) sec.hidden = true; return ""; } return C.highlights.map(function (h) { return '<div class="stat"><b dir="ltr">' + esc(h.v) + "</b><span>" + esc(L(h)) + "</span></div>"; }).join(""); },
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
      var sec = el.closest("section");
      if (C.show.reviews !== true || !C.reviews || !C.reviews.length) { if (sec) sec.hidden = true; return ""; }
      if (sec) sec.hidden = false;
      return C.reviews.map(function (r) { return '<div class="card review-card"><div class="stars" aria-label="5 / 5">★★★★★</div><p>“' + esc(L(r.text)) + "”</p><div class=\"who\">— " + esc(r.name) + "</div></div>"; }).join("");
    },
    dentists: function (el) {
      var list = visDentists(), full = el.dataset.full === "1";
      if (C.show.team === false || !list.length) { var sec = el.closest("section"); if (sec) sec.hidden = true; return ""; }
      return list.map(function (d) { return pcard(d, true, full); }).join("");
    },
    team: function (el) {
      var st = visStaff(), ds = visDentists(), full = el.dataset.full === "1", sec = el.closest("section");
      var all = st.filter(function (x) { return x.position === "before"; }).map(function (x) { return pcard(x, false, false); })
        .concat(ds.map(function (x) { return pcard(x, true, full); }), st.filter(function (x) { return x.position !== "before"; }).map(function (x) { return pcard(x, false, false); }));
      if (C.show.team === false || !all.length) { if (sec) sec.hidden = true; return ""; }
      return all.join("");
    },
    staff: function (el) {
      var list = visStaff(), sec = el.closest("section");
      if (C.show.team === false || !list.length) { if (sec) sec.hidden = true; return ""; }
      if (sec) sec.hidden = false;
      return list.map(function (d) { return pcard(d, false, false); }).join("");
    },
    facilities: function (el) {
      var list = (C.facilities || []).filter(function (f) { return f.show !== false; }), sec = el.closest("section");
      if (C.show.facilities === false || !list.length) { if (sec) sec.hidden = true; return ""; }
      return list.map(function (f) { return '<div class="fac"><div class="icon-box">' + icon(f.icon, "") + "</div><h3>" + esc(L(f.title)) + "</h3><p>" + esc(L(f.text)) + "</p></div>"; }).join("");
    },
    treatgrid: function (el) {
      var list = visTreatments(), sec = el.closest("section");
      if (C.show.treatments === false || !list.length) { if (sec) sec.hidden = true; return ""; }
      var soon = C.show.implantsComingSoon === true ? '<div class="treat-tile" style="opacity:.8"><div class="icon-box">' + icon("tooth", "") + "</div><h3>" + esc(t("soon.t", "Dental implants")) + '</h3><span class="tag">' + esc(t("soon", "Coming soon")) + "</span></div>" : "";
      return soon === "" ? list.map(tile).join("") : list.map(tile).join("") + soon;
      function tile(x, i) { return '<a class="treat-tile hover-lift" href="treatments.html#' + x.id + '"><div class="icon-box">' + icon(x.icon, "") + "</div><h3>" + esc(L(x.title)) + "</h3><p>" + esc(L(x.summary)) + "</p>" + priceTag(x) + "</a>"; }
    },
    treatchips: function () { return '<div class="chips">' + visTreatments().map(function (x) { return '<a href="#' + x.id + '">' + esc(L(x.title)) + "</a>"; }).join("") + "</div>"; },
    treatments: function () { return visTreatments().map(txSection).join(""); },
    videostrip: function (el) {
      var list = visTreatments().slice(0, 4), sec = el.closest("section");
      if (C.show.videos === false) { if (sec) sec.hidden = true; return ""; }
      return list.map(function (x) { return posterBtn(x, true); }).join("");
    },
    media: function (el) {
      var M = C.media || {}, ps = (M.posters || []).filter(function (x) { return x && x.src && x.on !== false; }), vs = (M.videos || []).filter(function (x) { return x && x.src && x.on !== false; }), sec = el.closest("section");
      if (!ps.length && !vs.length) { if (sec) sec.hidden = true; return ""; }
      var h = "", rest = ps.slice(1);
      if (ps[0]) h += '<figure class="poster-fig"><img src="' + esc(ps[0].src) + '" alt="' + esc(L(ps[0].alt) || "Bashir Dental Clinic") + '" loading="eager"></figure>';
      if (rest.length) h += '<div class="poster-row">' + rest.map(function (x) { return '<figure class="poster-fig2"><img src="' + esc(x.src) + '" alt="' + esc(L(x.alt) || "Bashir Dental Clinic") + '" loading="lazy"></figure>'; }).join("") + "</div>";
      if (vs.length) h += '<div class="clinic-vids">' + vs.map(function (v) {
        if (/\.(mp4|webm)(\?.*)?$/i.test(v.src)) return '<video controls playsinline preload="none"' + (v.poster ? ' poster="' + esc(v.poster) + '"' : "") + ' src="' + esc(v.src) + '" aria-label="' + esc(L(v.title) || "Video") + '"></video>';
        return '<button type="button" class="btn btn-outline" data-vurl="' + esc(v.src) + '" data-vtitle="' + esc(L(v.title) || "") + '">▶ ' + esc(L(v.title) || t("vid.watch", "Watch video")) + "</button>";
      }).join("") + "</div>";
      return h + '<p class="sample-note">' + esc(L(C.name) || "Bashir Dental Clinic") + " · " + esc(L(C.address)) + "</p>";
    },
    videogallery: function (el) {
      var g = (C.videos && C.videos.gallery) || [], sec = el.closest("section");
      el.hidden = C.show.videos === false || !g.length; if (el.hidden) return "";
      return g.map(function (v, i) { return '<button type="button" data-vurl="' + esc(v.url) + '" data-vtitle="' + esc(L(v.title) || "") + '"><span class="pl"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></span><span>' + esc(L(v.title) || v.url) + "</span></button>"; }).join("");
    },
    reviewbtn: function () { return '<a class="btn btn-primary" href="' + C.googleReview + '" target="_blank" rel="noopener">★ ' + esc(t("rvg", "Review us on Google")) + "</a>"; },
    tiktokslot: function () { var u = C.videos && C.videos.tiktokFeatured; return u ? '<button type="button" class="btn btn-outline" data-vurl="' + esc(u) + '" data-vtitle="TikTok">▶ ' + esc(t("tt.watch", "Watch us on TikTok")) + "</button>" : ""; },
    social: function () { return C.social.map(function (s) { return '<a class="btn btn-outline" href="' + s.url + '" target="_blank" rel="noopener">' + sIcon(s.id).replace("<svg", '<svg style="fill:currentColor"') + s.label + "</a>"; }).join(" "); },
    address: function () { return esc(L(C.address)); },
    phones: function () { return phoneLinks(); },
    mapbtn: function () { var m = mapUrls(); return '<p class="loc"><strong>' + icon("pin", "") + " " + esc(t("pluscode", "Plus Code")) + ': <bdi dir="ltr">' + esc(C.location.plusCode) + "</bdi></strong><br>" + esc(L(C.location.address)) + '</p><div class="row-btns" style="justify-content:flex-start"><a class="btn btn-outline" href="' + m.search + '" target="_blank" rel="noopener">' + icon("pin", "") + esc(t("openmap", "Open in Google Maps")) + '</a><a class="btn btn-primary" href="' + m.dir + '" target="_blank" rel="noopener">' + esc(t("getdir", "Get directions")) + "</a></div>"; },
    mapbtn_old: function () { return '<a class="btn btn-outline" href="' + C.mapsLink + '" target="_blank" rel="noopener">' + icon("pin", "") + esc(t("openmap", "Open in Google Maps")) + "</a>"; },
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

  function renderAll() { renderShell(); renderBlocks(); applyStatic(); applyImages(); applyFsImages(); applyMaps(); bindBA(); updateLd(); document.dispatchEvent(new CustomEvent("bdc:render", { detail: { lang: lang } })); }
  function setLang(l) { lang = l; try { localStorage.setItem("bdc_lang", l); } catch (e) {} renderAll(); }
  function boot() {
    C.treatments = clone(window.CLINIC_TREATMENTS || []); C.facilities = clone(window.CLINIC_FACILITIES || []);
    DEFAULTS = clone(C); window.CLINIC_DEFAULTS = DEFAULTS;
    return loadSettings().then(function (st) { S = st || {}; window.CLINIC_SETTINGS = S; var ov = clone(S); delete ov.texts; delete ov.images; merge(C, ov, ""); applyTheme(C.theme); if (window.BDC_DESIGN) window.BDC_DESIGN.apply(C); });
  }
  document.addEventListener("click", function (e) {
    var v = e.target.closest("[data-video],[data-vurl]"); if (!v) return;
    e.preventDefault();
    function go() { if (v.dataset.video) BDCVideo.open(v.dataset.video); else BDCVideo.openUrl(v.dataset.vurl, v.dataset.vtitle); }
    if (window.BDCVideo) return go();
    var sc = document.createElement("script"); sc.src = "video.js"; sc.onload = go; document.body.appendChild(sc);
  });
  window.addEventListener("message", function (e) { if (e.origin === location.origin && e.data && e.data.type === "bdc-theme" && location.search.indexOf("preview=1") > -1) { applyTheme(e.data.theme); if (e.data.layout) { C.layout = e.data.layout; C.theme = e.data.theme; if (window.BDC_DESIGN) { BDC_DESIGN.apply(C); BDC_DESIGN.sections(C); } } } });
  window.BDC.boot = boot; window.BDC.renderAll = renderAll; window.BDC.setLang = setLang;
  document.addEventListener("DOMContentLoaded", function () { if (document.body.hasAttribute("data-noboot")) return; boot().then(function () { renderAll(); setupLightbox(); setInterval(function () { document.querySelectorAll("[data-render=badge]").forEach(function (el) { el.innerHTML = openBadgeHtml(); }); }, 60000); }); });
})();
