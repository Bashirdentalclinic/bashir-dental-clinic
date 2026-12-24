/* BASHIR DENTAL CLINIC — extras: notice bar, emergency strip, accessibility toolbar, back-to-top, share, counters, scroll reveal,
   design/layout engine, PWA registration, FAQ schema, treatment finder. Runs after site.js; re-renders on language change. */
(function () {
  var C = window.CLINIC, doc = document, root = doc.documentElement;
  function lang() { return window.BDC ? BDC.lang() : "en"; }
  function X(en, ur) { return lang() === "ur" && ur ? ur : en; }
  function L(o) { return window.BDC ? BDC.L(o) : (o && o.en) || ""; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var LS = { g: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, s: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };

  /* ---------- design / layout engine ---------- */
  function fontLink(id, fam, spec) { if (!spec || doc.getElementById(id)) return; var l = doc.createElement("link"); l.id = id; l.rel = "stylesheet"; l.href = "https://fonts.googleapis.com/css2?family=" + spec + "&display=swap"; doc.head.appendChild(l); }
  window.BDC_DESIGN = {
    apply: function (CC) {
      var Y = CC.layout || {}; root.dataset.hero = Y.hero || "split"; root.dataset.header = Y.header || "light"; root.dataset.cards = Y.cards || "soft"; root.dataset.design = Y.design || "classic";
      root.dataset.dark = (CC.theme && CC.theme.dark) || (Y.design === "dark") ? "1" : "0";
      root.style.setProperty("--radius", (Y.radius == null ? 18 : Y.radius) + "px");
      var fe = Y.fontEn || "Poppins", fu = Y.fontUr || "Noto Naskh Arabic";
      if (fe !== "Poppins") fontLink("fEn", fe, (window.CLINIC_FONTS || {})[fe]); if (fu !== "Noto Naskh Arabic") fontLink("fUr", fu, (window.CLINIC_FONTS_UR || {})[fu]);
      root.style.setProperty("--font", "'" + fe + "','Poppins',system-ui,'Segoe UI',Roboto,Arial,sans-serif"); root.style.setProperty("--font-ur", "'" + fu + "','Noto Naskh Arabic','Jameel Noori Nastaleeq','Segoe UI',Tahoma,serif");
    },
    sections: function (CC) {
      var main = doc.getElementById("main"); if (!main || !main.querySelector("[data-sec]")) return; main.classList.add("secs");
      var order = (CC.layout && CC.layout.order) || [], hid = (CC.layout && CC.layout.hidden) || {}, seen = {};
      order.forEach(function (k, i) { seen[k] = 1; var e = main.querySelector('[data-sec="' + k + '"]'); if (e) { e.style.order = i; e.hidden = !!hid[k] || e.dataset.forceHide === "1"; } });
      [].forEach.call(main.querySelectorAll("[data-sec]"), function (e) { if (!seen[e.dataset.sec]) e.style.order = 99; });
    }
  };

  /* ---------- notice bar + emergency strip ---------- */
  function noticeBar() {
    var old = doc.getElementById("noticeBar"); if (old) old.remove(); var old2 = doc.getElementById("emgStrip"); if (old2) old2.remove();
    var n = Object.assign({}, C.notice || {}), txt = L(n.text);
    var pk = BDC.pkNow().toISOString().slice(0, 10), soon = new Date(Date.parse(pk) + 7 * 864e5).toISOString().slice(0, 10);
    (C.closures || []).forEach(function (c) { if (c && c.from && c.to && c.from <= soon && c.to >= pk && L(c.note)) { n.on = true; n.tone = "warn"; txt = (txt ? txt + " · " : "") + L(c.note) + " (" + c.from + (c.to !== c.from ? " → " + c.to : "") + ")"; } });
    if (n.on && txt) { var d = doc.createElement("div"); d.id = "noticeBar"; d.className = "notice-bar " + (n.tone === "warn" ? "warn" : "info"); d.setAttribute("role", "status");
      d.innerHTML = "<span>" + esc(txt) + "</span>" + (n.link ? ' <a href="' + esc(n.link) + '">' + esc(X("Details", "تفصیل")) + "</a>" : ""); doc.body.insertBefore(d, doc.body.firstChild); }
    if (C.emergency && C.emergency.banner && !sessionStorage.getItem("bdc_emg_x") && !doc.body.hasAttribute("data-noboot")) {
      var h = doc.getElementById("siteHeader"); if (!h) return; var e = doc.createElement("div"); e.id = "emgStrip"; e.className = "emg-strip";
      e.innerHTML = '<a href="tel:' + C.phones[0].tel + '">🚑 <b>' + esc(L(C.emergency.text)) + "</b> · <span dir=\"ltr\">" + esc(C.phones[0].label) + "</span></a> · <a href=\"emergency.html\">" + esc(X("What to do", "کیا کریں")) + '</a><button type="button" aria-label="' + esc(X("Close", "بند کریں")) + '">×</button>';
      e.querySelector("button").onclick = function () { sessionStorage.setItem("bdc_emg_x", "1"); e.remove(); }; h.insertAdjacentElement("afterend", e);
    }
  }

  /* ---------- accessibility toolbar, back to top, share ---------- */
  var A = { size: +LS.g("bdc_fs") || 100, contrast: LS.g("bdc_hc") === "1", readable: LS.g("bdc_rf") === "1", still: LS.g("bdc_ms") === "1" };
  function applyA() { root.style.fontSize = A.size + "%"; root.classList.toggle("hc", A.contrast); root.classList.toggle("rf", A.readable); root.classList.toggle("still", A.still || reduce); }
  function tools() {
    if (doc.body.hasAttribute("data-noboot")) return; var f = C.features || {}, h = doc.getElementById("bdcTools"); if (h) h.remove();
    var w = doc.createElement("div"); w.id = "bdcTools"; w.className = "bdc-tools";
    var h2 = "";
    if (f.quickActions !== false) h2 += '<a class="tl-btn qa" style="background:#1FA855;display:grid;place-items:center;text-decoration:none" href="https://wa.me/923070745426" target="_blank" rel="noopener" aria-label="WhatsApp">💬</a><a class="tl-btn qa" style="display:grid;place-items:center;text-decoration:none" href="tel:' + C.phones[0].tel + '" aria-label="' + esc(X("Call the clinic", "کلینک کو کال کریں")) + '">📞</a>';
    if (f.backToTop !== false) h2 += '<button type="button" id="btTop" class="tl-btn top" aria-label="' + esc(X("Back to top", "اوپر جائیں")) + '" hidden>↑</button>';
    if (f.a11yToolbar !== false) h2 += '<button type="button" id="btA11y" class="tl-btn" aria-expanded="false" aria-controls="a11yPanel" aria-label="' + esc(X("Accessibility options", "رسائی کے اختیارات")) + '">Aa</button>' +
      '<div id="a11yPanel" class="a11y-panel" hidden><b>' + esc(X("Make it easier to read", "پڑھنا آسان بنائیں")) + '</b><div class="row"><button type="button" data-a="-">A−</button><button type="button" data-a="+">A+</button><button type="button" data-a="0">' + esc(X("Reset", "ری سیٹ")) + '</button></div>' +
      '<label><input type="checkbox" data-a="hc"' + (A.contrast ? " checked" : "") + '> ' + esc(X("High contrast", "زیادہ کنٹراسٹ")) + '</label><label><input type="checkbox" data-a="rf"' + (A.readable ? " checked" : "") + '> ' + esc(X("Simple, readable font", "سادہ فونٹ")) + '</label><label><input type="checkbox" data-a="ms"' + (A.still || reduce ? " checked" : "") + '> ' + esc(X("Reduce motion", "حرکت کم کریں")) + "</label></div>";
    w.innerHTML = h2; doc.body.appendChild(w); var top = doc.getElementById("btTop");
    if (top) { top.onclick = function () { window.scrollTo({ top: 0, behavior: A.still || reduce ? "auto" : "smooth" }); }; var on = function () { top.hidden = window.scrollY < 600; }; window.addEventListener("scroll", on, { passive: true }); on(); }
    var b = doc.getElementById("btA11y"), p = doc.getElementById("a11yPanel");
    if (b) { b.onclick = function () { var o = p.hidden; p.hidden = !o; b.setAttribute("aria-expanded", o ? "true" : "false"); }; p.addEventListener("click", function (e) { var a = e.target.dataset && e.target.dataset.a; if (!a || e.target.tagName !== "BUTTON") return; if (a === "+") A.size = Math.min(150, A.size + 10); if (a === "-") A.size = Math.max(85, A.size - 10); if (a === "0") { A.size = 100; A.contrast = A.readable = A.still = false; [].forEach.call(p.querySelectorAll("input"), function (i) { i.checked = false; }); } save(); });
      p.addEventListener("change", function (e) { var a = e.target.dataset.a; if (a === "hc") A.contrast = e.target.checked; if (a === "rf") A.readable = e.target.checked; if (a === "ms") A.still = e.target.checked; save(); }); }
  }
  function save() { LS.s("bdc_fs", A.size); LS.s("bdc_hc", A.contrast ? "1" : "0"); LS.s("bdc_rf", A.readable ? "1" : "0"); LS.s("bdc_ms", A.still ? "1" : "0"); applyA(); }

  function shareRow() {
    var url = location.origin + location.pathname.replace(/[^/]*$/, ""), title = L(C.name);
    return '<div class="share"><span>' + esc(X("Share", "شیئر کریں")) + ':</span><a target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(title + " " + url) + '">WhatsApp</a><a target="_blank" rel="noopener" href="https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(url) + '">Facebook</a><button type="button" data-copy="' + esc(url) + '">' + esc(X("Copy link", "لنک کاپی کریں")) + "</button></div>";
  }
  function footerExtras() {
    var f = doc.getElementById("siteFooter"); if (!f || doc.getElementById("fxLinks")) return;
    var links = [["estimate.html", "Build your estimate", "اپنا تخمینہ بنائیں"], ["first-visit.html", "Your first visit", "پہلی وزٹ"], ["emergency.html", "Dental emergency", "دانت کی ایمرجنسی"], ["tips.html", "Oral-health tips", "دانتوں کی دیکھ بھال"], ["privacy.html", "Privacy & patient rights", "رازداری اور مریض کے حقوق"], ["login.html", "Staff login", "عملے کا لاگ اِن"]];
    var d = doc.createElement("div"); d.id = "fxLinks"; d.className = "wrap fx-links";
    d.innerHTML = "<div>" + links.map(function (l) { return '<a href="' + l[0] + '">' + esc(X(l[1], l[2])) + "</a>"; }).join(" · ") + "</div>" + ((C.features || {}).share !== false ? shareRow() : "") + ((C.payments && C.payments.show && L(C.payments.text)) ? '<p class="pay"><b>' + esc(X("Payments", "ادائیگی")) + ":</b> " + esc(L(C.payments.text)) + "</p>" : "");
    var fb = f.querySelector(".footer-bottom"); if (fb) fb.parentNode.insertBefore(d, fb); else f.appendChild(d);
    d.addEventListener("click", function (e) { var b = e.target.closest("[data-copy]"); if (!b) return; var u = b.dataset.copy; (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { b.textContent = X("Copied ✓", "کاپی ہو گیا ✓"); }).catch(function () { prompt("Copy:", u); }); });
  }

  /* ---------- counters, reveal ---------- */
  function counters() {
    if ((C.features || {}).counters === false || A.still || reduce || !("IntersectionObserver" in window)) return;
    [].forEach.call(doc.querySelectorAll(".stat b"), function (b) { var m = /^(\d+)(\+?)$/.exec(b.textContent.trim()); if (!m || b.dataset.cnt) return; b.dataset.cnt = "1"; var n = +m[1], suf = m[2];
      var io = new IntersectionObserver(function (en) { if (!en[0].isIntersecting) return; io.disconnect(); var t0 = performance.now(); (function step(t) { var k = Math.min(1, (t - t0) / 900); b.textContent = Math.round(n * k) + (k === 1 ? suf : ""); if (k < 1) requestAnimationFrame(step); })(t0); }); io.observe(b); });
  }
  function reveal() {
    if (A.still || reduce || !("IntersectionObserver" in window) || doc.body.hasAttribute("data-noboot")) return;
    var io = new IntersectionObserver(function (en) { en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target); } }); }, { threshold: .08 });
    [].forEach.call(doc.querySelectorAll("main section .wrap > *"), function (e, i) { if (e.classList.contains("rv")) return; var r = e.getBoundingClientRect(); if (r.top < innerHeight) return; e.classList.add("rv"); io.observe(e); });
  }

  /* ---------- FAQ schema from the page ---------- */
  function faqLd() {
    var qs = [].map.call(doc.querySelectorAll("details.faq-item, .faq details"), function (d) { var s = d.querySelector("summary"), a = d.querySelector("summary + *"); return s && a ? { "@type": "Question", name: s.textContent.trim(), acceptedAnswer: { "@type": "Answer", text: a.textContent.trim() } } : null; }).filter(Boolean);
    var old = doc.getElementById("ldFaq"); if (old) old.remove(); if (!qs.length) return; var s = doc.createElement("script"); s.type = "application/ld+json"; s.id = "ldFaq"; s.textContent = JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: qs }); doc.head.appendChild(s);
  }

  /* ---------- treatment finder (rule-based, not a diagnosis) ---------- */
  function finder() {
    [].forEach.call(doc.querySelectorAll("[data-render=finder]"), function (el) {
      var D = window.BDC_EXTRA || {}, P = D.finder || []; if (!P.length || (C.features || {}).finder === false) { el.hidden = true; return; }
      var sel = el.dataset.sel || ""; el.innerHTML = '<div class="finder"><h3>' + esc(X("What is bothering you?", "آپ کو کیا مسئلہ ہے؟")) + "</h3><p class=\"muted\">" + esc(X("Pick what matches. This is a simple guide, not a diagnosis — only a dentist can say what you need.", "جو بات ملتی ہو چنیں۔ یہ سادہ رہنمائی ہے، تشخیص نہیں — کیا ضرورت ہے یہ صرف ڈاکٹر بتا سکتا ہے۔")) + '</p><div class="chips">' +
        P.map(function (p) { return '<button type="button" class="chip' + (sel === p.id ? " on" : "") + '" data-f="' + p.id + '">' + esc(X(p.q.en, p.q.ur)) + "</button>"; }).join("") + '</div><div class="f-out" aria-live="polite"></div></div>';
      var out = el.querySelector(".f-out");
      function show(id) { var p = P.filter(function (x) { return x.id === id; })[0]; if (!p) return; [].forEach.call(el.querySelectorAll(".chip"), function (c) { c.classList.toggle("on", c.dataset.f === id); });
        out.innerHTML = '<div class="f-card' + (p.urgent ? " urgent" : "") + '"><b>' + esc(X(p.title.en, p.title.ur)) + "</b><p>" + esc(X(p.text.en, p.text.ur)) + '</p><div class="f-links">' + p.t.map(function (t) { var tr = (C.treatments || []).filter(function (x) { return x.id === t; })[0]; return tr ? '<a class="btn btn-outline" href="treatments.html#' + t + '">' + esc(L(tr.title)) + "</a>" : ""; }).join("") +
          (p.urgent ? '<a class="btn btn-primary" href="tel:' + C.phones[0].tel + '">' + esc(X("Call now", "ابھی کال کریں")) + "</a>" : '<a class="btn btn-primary" href="contact.html#booking">' + esc(X("Book a check-up", "چیک اپ بک کریں")) + "</a>") + '<a class="btn btn-outline" href="estimate.html">' + esc(X("Build an estimate", "تخمینہ بنائیں")) + "</a></div></div>"; }
      el.onclick = function (e) { var b = e.target.closest("[data-f]"); if (b) show(b.dataset.f); }; if (sel) show(sel);
    });
  }

  function pwa() {
    if (!("serviceWorker" in navigator) || !(location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1") || doc.body.hasAttribute("data-noboot")) return;
    if (location.search.indexOf("preview=1") > -1) return; navigator.serviceWorker.register("sw.js").catch(function () {});
  }

  function render() { noticeBar(); tools(); footerExtras(); finder(); faqLd(); if (window.BDC_DESIGN) BDC_DESIGN.sections(C); counters(); reveal(); applyA(); }
  applyA(); document.addEventListener("bdc:render", render); pwa();
})();
