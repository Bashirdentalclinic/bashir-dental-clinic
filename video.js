/* ==========================================================================
   BASHIR DENTAL CLINIC — "Watch how it is done" videos (loaded only when a visitor clicks a video button)
   1) Built-in illustrative animations (SVG, step-by-step, captions come from the treatment steps, EN + UR)
   2) Embeds of the clinic's own YouTube / Facebook / Instagram / TikTok links (official embeds only)
   3) The clinic's own uploaded MP4
   Nothing is downloaded from other platforms. No autoplay with sound.
   ========================================================================== */
(function () {
  "use strict";
  var C = window.CLINIC, B = window.BDC;
  var cid = 0;
  var K = { enamel: "#fff", dentin: "#F3E4B9", pulp: "#F29C9C", bone: "#F6D9CF", gum: "#EE9DA3", blue: "#0470B5", navy: "#0B2A4A", decay: "#5B3D22", fill: "#8DB3D6", gutta: "#F2C230", metal: "#9AA7B4", bg: "#E6F2FA", warm: "#F5A31A" };
  var P = "M12 42C12 12 32 2 50 10C68 2 88 12 88 42C88 62 80 74 77 100C75 125 74 158 66 158C58 158 56 120 50 104C44 120 42 158 34 158C26 158 25 125 23 100C20 74 12 62 12 42Z";
  var PULP = "M36 44C36 32 64 32 64 44C64 56 58 60 57 72L53 132L47 132L43 72C42 60 36 56 36 44Z";
  var DEC1 = "M22 24C22 14 40 12 44 22C46 32 30 36 22 24Z", DEC2 = "M22 12C36 20 42 32 47 46L37 50C26 42 16 26 22 12Z";

  // ---- drawing helpers (return SVG strings) ----
  function an(cls, delay, inner, extra) { return '<g class="' + cls + '" style="animation-delay:' + (delay || 0) + 's"' + (extra || "") + ">" + inner + "</g>"; }
  function tooth(x, y, s, o) {
    o = o || {}; var id = "c" + (++cid), g = "";
    if (o.bone !== false) g += '<path d="M-40 82C-10 74 20 80 50 76C80 80 110 74 140 82L140 175L-40 175Z" fill="' + K.bone + '"/><path d="M-40 82C-10 74 20 80 50 76C80 80 110 74 140 82" fill="none" stroke="' + K.gum + '" stroke-width="7"/>';
    if (o.missing) { g += '<path d="' + P + '" fill="#D77F86" opacity=".55" transform="translate(0 4)"/>'; if (o.gauze) g += '<rect x="22" y="58" width="56" height="30" rx="6" fill="#fff" stroke="#c9d6e2" stroke-width="2"/>'; return '<g transform="translate(' + x + " " + y + ") scale(" + s + ')">' + g + "</g>"; }
    g += '<clipPath id="' + id + '"><path d="' + P + '"/></clipPath><path d="' + P + '" fill="' + K.enamel + '" stroke="' + K.blue + '" stroke-width="2.5"/>';
    g += '<path d="' + P + '" fill="' + K.dentin + '" transform="translate(50 80) scale(.8 .8) translate(-50 -80)"/>';
    var pf = o.rct === "clean" ? K.bg : o.rct === "med" ? "#9ecbe8" : o.rct === "filled" ? K.gutta : (o.pulp || K.pulp);
    g += '<path d="' + PULP + '" fill="' + pf + '"/>';
    g += '<g clip-path="url(#' + id + ')">';
    if (o.decay) g += '<path d="' + (o.decay === 2 ? DEC2 : DEC1) + '" fill="' + K.decay + '"/>';
    if (o.cavity) g += an("a-grow", 0, '<path d="' + (o.cavity === 2 ? DEC2 : DEC1) + '" fill="' + K.bg + '" stroke="#b9cfe0" stroke-width="1.5"/>');
    if (o.fill) g += an("a-fillup", 0, '<path d="' + (o.fill === 2 ? DEC2 : DEC1) + '" fill="' + (o.fillColor || K.fill) + '"/>');
    if (o.prep) g += '<path d="M0 0H27L19 14L14 40L12 70H0Z M100 0H73L81 14L86 40L88 70H100Z" fill="' + K.bg + '"/>';
    g += "</g>";
    if (o.abscess) g += an("a-pulse", 0, '<circle cx="38" cy="157" r="7" fill="#F4D35E" stroke="#d9a400"/>');
    if (o.crown) g += an(o.crownAnim || "a-down", 0, '<path d="M5 52C5 4 32 -6 50 5C68 -6 95 4 95 52L90 62L10 62Z" fill="' + (o.crownColor || "#D6E8F6") + '" stroke="' + K.blue + '" stroke-width="2.5" ' + (o.dashed ? 'stroke-dasharray="6 4" fill-opacity=".45"' : "") + "/>");
    return '<g transform="translate(' + x + " " + y + ") scale(" + s + ')">' + g + "</g>";
  }
  function row(x, y, o) {
    o = o || {}; var n = o.n || 6, w = 46, gap = 4, g = "", colr = o.color || "#fff", cr = o.crowd || [];
    g += '<path d="M-14 66Q' + (n * (w + gap) / 2) + " 54 " + (n * (w + gap) + 10) + ' 66L' + (n * (w + gap) + 10) + ' 130L-14 130Z" fill="' + (o.gumColor || K.gum) + '"/>';
    for (var i = 0; i < n; i++) {
      if (o.missing && o.missing.indexOf(i) > -1) continue;
      var c = cr[i] || [0, 0, 0], cx = i * (w + gap) + w / 2;
      g += '<g transform="translate(' + c[0] + " " + c[1] + ") rotate(" + c[2] + " " + cx + ' 36)"><rect x="' + (i * (w + gap)) + '" y="-14" width="' + w + '" height="76" rx="20" fill="' + (Array.isArray(colr) ? colr[i] : colr) + '" stroke="' + K.blue + '" stroke-width="2"/>';
      if (o.tartar) g += '<ellipse cx="' + cx + '" cy="56" rx="17" ry="7" fill="' + K.decay + '" opacity=".75" class="' + (o.tartarGone ? "a-fadeout" : "") + '"/>';
      if (o.brackets) g += '<rect x="' + (cx - 8) + '" y="18" width="16" height="14" rx="3" fill="' + K.metal + '" stroke="#6a7885"/>';
      g += "</g>";
    }
    if (o.wire) g += an("a-draw", 0, '<path d="M-6 25H' + (n * (w + gap)) + '" stroke="#6a7885" stroke-width="3" fill="none"/>');
    return '<g transform="translate(' + x + " " + y + ')">' + g + "</g>";
  }
  function cap(x, y, w, h, fill, txt, tc) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="10" fill="' + fill + '"/>' + (txt ? '<text x="' + (x + w / 2) + '" y="' + (y + h / 2 + 6) + '" text-anchor="middle" font-size="17" font-weight="700" fill="' + (tc || "#fff") + '">' + txt + "</text>" : ""); }
  function drill(x, y, r) { return an("a-vib", 0, '<g transform="translate(' + x + " " + y + ") rotate(" + (r || 0) + ')"><rect x="-6" y="-70" width="12" height="60" rx="5" fill="#C5D0DA" stroke="#7d8c9a"/><rect x="-9" y="-130" width="18" height="64" rx="8" fill="' + K.blue + '"/><path d="M-3 -10L0 4L3 -10Z" fill="#555"/></g>'); }
  function needle(x, y, r) { return an("a-down", 0, '<g transform="translate(' + x + " " + y + ") rotate(" + (r || 0) + ')"><rect x="-10" y="-110" width="20" height="70" rx="5" fill="#fff" stroke="' + K.blue + '" stroke-width="2.5"/><rect x="-14" y="-118" width="28" height="9" rx="3" fill="' + K.blue + '"/><path d="M0 -40V0" stroke="#7d8c9a" stroke-width="3"/></g>'); }
  function tool(x, y, r, c) { return '<g transform="translate(' + x + " " + y + ") rotate(" + (r || 0) + ')"><rect x="-4" y="-100" width="8" height="70" rx="4" fill="' + (c || K.metal) + '" stroke="#6a7885"/><path d="M-3 -30L0 0L3 -30Z" fill="#6a7885"/></g>'; }
  function check(x, y) { return an("a-fade", 1, '<circle cx="' + x + '" cy="' + y + '" r="22" fill="#2FA866"/><path d="M' + (x - 10) + " " + y + "l8 8 14-16" + '" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'); }
  function spark(x, y) { return an("a-pulse", 0.4, '<path d="M' + x + " " + (y - 16) + "L" + (x + 5) + " " + (y - 5) + "L" + (x + 16) + " " + y + "L" + (x + 5) + " " + (y + 5) + "L" + x + " " + (y + 16) + "L" + (x - 5) + " " + (y + 5) + "L" + (x - 16) + " " + y + "L" + (x - 5) + " " + (y - 5) + 'Z" fill="' + K.warm + '"/>'); }
  function drops(x, y) { return an("a-drop", 0, '<g fill="#6BB6E8"><circle cx="' + x + '" cy="' + y + '" r="5"/><circle cx="' + (x + 16) + '" cy="' + (y + 14) + '" r="4"/><circle cx="' + (x - 14) + '" cy="' + (y + 18) + '" r="4"/></g>'); }
  function xrayPanel(x, y, w, h, inner) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="12" fill="#10243b" stroke="' + K.blue + '" stroke-width="4"/>' + inner; }
  function ghostTooth(x, y, s, ring) { var id = "g" + (++cid); return '<g transform="translate(' + x + " " + y + ") scale(" + s + ')"><path d="' + P + '" fill="#cfd8e0" stroke="#fff" stroke-width="1.5" opacity=".9"/><path d="' + PULP + '" fill="#6f7f8e"/>' + (ring ? an("a-pulse", 0, '<circle cx="34" cy="30" r="16" fill="none" stroke="' + K.warm + '" stroke-width="4"/>') : "") + "</g>"; }
  function label(x, y, t) { return '<text x="' + x + '" y="' + y + '" font-size="16" font-weight="700" fill="' + K.navy + '">' + t + "</text>"; }
  var TX = 270, TY = 40, TS = 1.75;
  function T(o) { return tooth(TX, TY, TS, o); }

  // ---- scene library: each entry = array of functions (one per step) ----
  var SCENES = {
    xray: [
      function () { return row(150, 150, {}) + an("a-move", 0, '<g transform="translate(200 90)"><circle r="30" fill="#EAF6FF" stroke="' + K.blue + '" stroke-width="4"/><rect x="-5" y="28" width="10" height="90" rx="5" fill="' + K.metal + '"/></g>'); },
      function () { return row(150, 150, {}) + an("a-move", 0, tool(330, 140, 25)); },
      function () { return xrayPanel(170, 40, 300, 240, ghostTooth(240, 60, 1.2) + ghostTooth(340, 60, 1.2)) + an("a-scan", 0, '<rect x="170" y="40" width="6" height="240" fill="#6BD0FF" opacity=".8"/>') + an("a-fade", 0, '<rect x="470" y="150" width="60" height="26" rx="6" fill="' + K.blue + '"/>'); },
      function () { return xrayPanel(170, 40, 300, 240, ghostTooth(240, 60, 1.2, true) + ghostTooth(340, 60, 1.2)) + cap(190, 296, 260, 40, K.blue, "✔", "#fff"); }],
    scaling: [
      function () { return row(100, 120, { n: 8, tartar: true }) + an("a-move", 0, '<circle cx="520" cy="80" r="22" fill="#EAF6FF" stroke="' + K.blue + '" stroke-width="4"/>'); },
      function () { return row(100, 120, { n: 8, tartar: true }) + an("a-move", 0, tool(300, 110, 35, K.blue)) + drops(250, 90); },
      function () { return row(100, 120, { n: 8, tartar: true, tartarGone: true }) + an("a-move", 0, tool(220, 110, 20)); },
      function () { return row(100, 120, { n: 8 }) + an("a-move", 0, '<circle cx="280" cy="86" r="26" fill="' + K.blue + '"/><rect x="274" y="-10" width="12" height="70" fill="' + K.metal + '"/>') + spark(500, 100); },
      function () { return row(100, 120, { n: 8 }) + spark(180, 100) + spark(420, 90) + check(540, 290); }],
    filling: [
      function () { return T({ decay: 1 }) + needle(330, 130, 20); },
      function () { return T({ decay: 1 }) + drill(290, 110, 18); },
      function () { return T({ cavity: 1 }) + drops(300, 60); },
      function () { return T({ cavity: 1, fill: 1 }) + an("a-move", 0, tool(360, 120, 40, K.metal)); },
      function () { return T({ fill: 1 }) + an("a-fade", 0, '<path d="M280 60L360 -10L380 60Z" fill="#7fd1ff" opacity=".45"/>') + spark(350, 70) + check(520, 280); }],
    rct: [
      function () { return T({ decay: 2, pulp: "#E36D6D", abscess: true }) + ghostTooth(520, 120, .8, true); },
      function () { return T({ cavity: 2, pulp: "#E36D6D" }) + drill(300, 100, 18); },
      function () { return T({ cavity: 2, pulp: "#E36D6D" }) + an("a-file", 0, tool(318, 140, 6, K.blue)); },
      function () { return T({ cavity: 2, rct: "med" }) + drops(330, 70); },
      function () { return T({ cavity: 2, rct: "filled" }) + an("a-fade", 0, '<text x="440" y="140" font-size="16" font-weight="700" fill="' + K.navy + '">gutta-percha</text>'); },
      function () { return T({ rct: "filled", crown: true }) + check(520, 280); }],
    crown: [
      function () { return T({ decay: 2 }) + ghostTooth(520, 120, .8, true); },
      function () { return T({ prep: true }) + drill(300, 100, 14); },
      function () { return T({ prep: true }) + '<g transform="translate(470 210)">' + cap(0, 0, 110, 50, "#D8C9A3") + cap(0, 56, 24, 24, "#F6EBD2") + cap(30, 56, 24, 24, "#EBD8A8") + cap(60, 56, 24, 24, "#DCC88F") + "</g>" + label(468, 200, "Shade"); },
      function () { return T({ prep: true, crown: true, dashed: true, crownAnim: "a-pulse" }) + label(230, 330, "Temporary"); },
      function () { return T({ prep: true, crown: true, crownColor: "#F4F9FD" }) + spark(380, 60) + check(520, 280); }],
    veneer: [
      function () { return row(110, 120, { n: 6, color: ["#f3ecd0", "#fff", "#efe3b8", "#fff", "#f6efd5", "#fff"], crowd: [[0, 0, 0], [0, 8, 3], [0, 0, 0], [2, 0, -4], [0, 6, 0], [0, 0, 0]] }); },
      function () { return row(110, 120, { n: 6 }) + an("a-move", 0, drill(300, 110, 30)); },
      function () { return row(110, 120, { n: 6 }) + '<g transform="translate(470 220)">' + cap(0, 0, 110, 40, "#D8C9A3") + cap(0, 46, 22, 22, "#F6EBD2") + cap(28, 46, 22, 22, "#EBD8A8") + "</g>"; },
      function () { return row(110, 120, { n: 6 }) + spark(200, 100) + spark(400, 100) + check(540, 290); }],
    extraction: [
      function () { return xrayPanel(170, 40, 300, 240, ghostTooth(290, 60, 1.3, true)); },
      function () { return T({ decay: 2 }) + needle(330, 130, 20); },
      function () { return T({}) + an("a-pull", 0, '<g transform="translate(300 -20)"><rect x="-8" y="0" width="16" height="130" rx="6" fill="' + K.metal + '" stroke="#6a7885" transform="rotate(-18)"/><rect x="26" y="0" width="16" height="130" rx="6" fill="' + K.metal + '" stroke="#6a7885" transform="rotate(14)"/></g>'); },
      function () { return T({ missing: true, gauze: true }); },
      function () { return T({ missing: true }) + '<g transform="translate(470 80)"><circle r="40" fill="#fff" stroke="' + K.blue + '" stroke-width="4"/><path d="M0 0V-22M0 0L14 8" stroke="' + K.navy + '" stroke-width="4" stroke-linecap="round"/></g>' + label(450, 150, "24 h") + check(540, 290); }],
    braces: [
      function () { return row(90, 130, { n: 8, crowd: [[0, 0, 0], [0, 10, 6], [4, -6, -8], [0, 8, 5], [-4, 0, -6], [0, 10, 4], [2, -4, -5], [0, 0, 0]] }); },
      function () { return row(90, 130, { n: 8, crowd: [[0, 0, 0], [0, 10, 6], [4, -6, -8], [0, 8, 5], [-4, 0, -6], [0, 10, 4], [2, -4, -5], [0, 0, 0]] }) + '<g transform="translate(450 250)">' + cap(0, 0, 120, 70, "#fff") + '<text x="60" y="42" text-anchor="middle" font-size="16" font-weight="700" fill="' + K.blue + '">Plan</text></g>'; },
      function () { return row(90, 130, { n: 8, brackets: true, wire: true, crowd: [[0, 0, 0], [0, 10, 6], [4, -6, -8], [0, 8, 5], [-4, 0, -6], [0, 10, 4], [2, -4, -5], [0, 0, 0]] }); },
      function () { return row(90, 130, { n: 8, brackets: true, wire: true, crowd: [[0, 0, 0], [0, 4, 3], [2, -3, -4], [0, 4, 2], [-2, 0, -3], [0, 4, 2], [1, -2, -2], [0, 0, 0]] }) + an("a-fade", 0, '<path d="M300 250h120" stroke="' + K.warm + '" stroke-width="5" marker-end="url(#ar)"/>'); },
      function () { return row(90, 130, { n: 8 }) + an("a-fade", 0, '<path d="M95 200Q400 235 705 200" stroke="' + K.blue + '" stroke-width="5" fill="none" opacity=".6" transform="scale(.9 1)"/>') + check(540, 290); }],
    whitening: [
      function () { return row(110, 110, { n: 6, color: "#EBDDA8" }) + '<g transform="translate(470 220)">' + cap(0, 0, 24, 40, "#EBDDA8") + cap(30, 0, 24, 40, "#F3E9C6") + cap(60, 0, 24, 40, "#FAF4E0") + cap(90, 0, 24, 40, "#fff") + "</g>"; },
      function () { return row(110, 110, { n: 6, color: "#EBDDA8" }) + an("a-fade", 0, '<rect x="130" y="270" width="320" height="40" rx="18" fill="#C9E4F6" stroke="' + K.blue + '" stroke-width="3"/>' + label(190, 297, "Bleaching kit")); },
      function () { return row(110, 110, { n: 6, color: "#F5EDD2" }) + an("a-fade", 0, '<path d="M200 30L420 30L460 100L160 100Z" fill="#7fd1ff" opacity=".35"/>') + spark(300, 90); },
      function () { return row(110, 110, { n: 6, color: "#fff" }) + spark(200, 100) + spark(420, 100) + '<g transform="translate(470 220)">' + cap(0, 0, 24, 40, "#EBDDA8") + cap(30, 0, 24, 40, "#F3E9C6") + cap(60, 0, 24, 40, "#FAF4E0") + cap(90, 0, 24, 40, "#fff") + "</g>" + check(520, 300); }],
    denture: [
      function () { return row(100, 120, { n: 8, missing: [2, 3, 4] }); },
      function () { return row(100, 120, { n: 8, missing: [2, 3, 4] }) + '<g transform="translate(250 230)"><path d="M0 0H200V50Q100 80 0 50Z" fill="#F6C9CC" stroke="' + K.blue + '" stroke-width="3"/></g>' + label(255, 330, "Impression"); },
      function () { return row(100, 120, { n: 8, missing: [2, 3, 4] }) + an("a-down", 0, '<g transform="translate(200 40)"><rect x="0" y="0" width="150" height="70" rx="22" fill="#F0DFC6" stroke="#c9a96f" stroke-width="2.5"/></g>'); },
      function () { return '<g transform="translate(220 90)"><rect width="220" height="170" rx="16" fill="#fff" stroke="' + K.blue + '" stroke-width="3"/><path d="M30 120H190" stroke="' + K.metal + '" stroke-width="6"/><circle cx="110" cy="70" r="30" fill="none" stroke="' + K.blue + '" stroke-width="6" stroke-dasharray="14 8" class="a-spin"/></g>' + label(270, 300, "Dental lab"); },
      function () { return row(100, 120, { n: 8, missing: [2, 3, 4] }) + an("a-fade", 0, '<rect x="196" y="98" width="150" height="70" rx="22" fill="#fff" stroke="' + K.blue + '" stroke-width="2.5"/>') + check(540, 290); }],
    kids: [
      function () { return tooth(280, 90, 1.2, { bone: true }) + '<g transform="translate(290 215)"><circle cx="30" cy="20" r="16" fill="#fff" stroke="' + K.blue + '" stroke-width="3"/></g>' + an("a-move", 0, '<g transform="translate(450 120)"><circle r="26" fill="#EAF6FF" stroke="' + K.blue + '" stroke-width="4"/><rect x="-5" y="24" width="10" height="70" rx="5" fill="' + K.metal + '"/></g>'); },
      function () { return tooth(280, 90, 1.2, {}) + an("a-move", 0, '<rect x="360" y="100" width="90" height="14" rx="7" fill="#F5A31A" transform="rotate(-25 360 100)"/>') + label(450, 300, "Fluoride"); },
      function () { return tooth(280, 90, 1.2, {}) + an("a-fade", 0, '<path d="M300 98Q330 80 360 98" stroke="#7fd1ff" stroke-width="8" fill="none" stroke-linecap="round"/>') + label(450, 300, "Sealant"); },
      function () { return tooth(280, 90, 1.2, { cavity: 1, fill: 1 }) + drill(330, 120, 18); },
      function () { return '<g transform="translate(180 170) rotate(-12)"><rect width="260" height="34" rx="12" fill="#fff" stroke="' + K.blue + '" stroke-width="3"/><rect x="214" width="46" height="34" rx="12" fill="' + K.blue + '"/><circle cx="238" cy="-6" r="10" fill="#fff" stroke="' + K.blue + '" stroke-width="2"/></g>' + label(180, 280, "Twice a day") + check(540, 290); }],
    gum: [
      function () { return row(100, 120, { n: 8, gumColor: "#D9535B" }); },
      function () { return row(100, 120, { n: 8, gumColor: "#E2757B", tartar: true }) + an("a-move", 0, tool(300, 190, 160, K.blue)); },
      function () { return tooth(270, 40, 1.75, { pulp: "#F29C9C" }) + an("a-move", 0, tool(360, 220, 80)); },
      function () { return row(100, 120, { n: 8, gumColor: "#E6858A" }) + '<g transform="translate(470 230)"><rect width="60" height="90" rx="12" fill="#fff" stroke="' + K.blue + '" stroke-width="3"/><rect x="8" y="38" width="44" height="44" rx="6" fill="#9ecbe8"/></g>'; },
      function () { return row(100, 120, { n: 8, gumColor: "#F2A9AE" }) + spark(220, 100) + check(540, 290); }],
    emergency: [
      function () { return '<g transform="translate(250 30)"><rect width="140" height="260" rx="22" fill="#fff" stroke="' + K.blue + '" stroke-width="5"/><rect x="18" y="40" width="104" height="48" rx="12" fill="#25D366"/><rect x="18" y="100" width="80" height="40" rx="12" fill="#E6F2FA"/><circle cx="70" cy="226" r="14" fill="#E6F2FA"/></g>'; },
      function () { return xrayPanel(170, 40, 300, 240, ghostTooth(290, 60, 1.3, true)); },
      function () { return T({ decay: 2, pulp: "#E36D6D" }) + needle(330, 130, 20); },
      function () { return T({ fill: 1, cavity: 1 }) + drill(300, 100, 18); },
      function () { return '<g transform="translate(230 70)"><rect width="180" height="180" rx="18" fill="#fff" stroke="' + K.blue + '" stroke-width="4"/><rect width="180" height="44" rx="14" fill="' + K.blue + '"/><path d="M40 110l24 24 56-60" stroke="#2FA866" stroke-width="12" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>' + check(540, 290); }],
    implant: [
      function () { return T({ missing: true }) + ghostTooth(520, 120, .8); },
      function () { return T({ missing: true }) + an("a-down", 0, '<g transform="translate(310 20)"><rect x="-6" y="0" width="14" height="80" rx="4" fill="' + K.metal + '" stroke="#6a7885"/></g>'); },
      function () { return T({ missing: true }) + '<g transform="translate(300 110)"><rect x="-6" y="0" width="14" height="80" rx="4" fill="' + K.metal + '" stroke="#6a7885"/></g>' + '<g transform="translate(450 230)"><circle r="40" fill="#fff" stroke="' + K.blue + '" stroke-width="4"/><path d="M0 0V-22M0 0L14 8" stroke="' + K.navy + '" stroke-width="4" stroke-linecap="round"/></g>'; },
      function () { return T({ missing: true }) + '<g transform="translate(300 110)"><rect x="-6" y="0" width="14" height="80" rx="4" fill="' + K.metal + '" stroke="#6a7885"/></g>' + an("a-down", 0, '<path d="M262 100C262 52 290 42 310 52C330 42 358 52 358 100L350 110L270 110Z" fill="#F4F9FD" stroke="' + K.blue + '" stroke-width="3"/>') + check(540, 290); }]
  };
  var SECS = 6;

  // ---- player ----
  function player(box, tr) {
    var lang = B.lang(), steps = (lang === "ur" ? tr.steps.ur : tr.steps.en), fns = SCENES[tr.anim] || SCENES.xray, n = Math.min(steps.length, fns.length);
    var idx = 0, playing = true, timer = null, t0 = 0, elapsed = 0;
    box.innerHTML = '<div class="anim-stage"><svg viewBox="0 0 640 360" role="img" aria-label="' + (lang === "ur" ? "مثالی اینیمیشن" : "Illustrative animation") + '"><defs><marker id="ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10Z" fill="' + K.warm + '"/></marker></defs><rect width="640" height="360" fill="' + K.bg + '"/><g id="scene"></g></svg><span class="anim-badge"></span></div>' +
      '<p class="anim-cap" aria-live="polite"></p><div class="anim-ctl"><button type="button" class="anim-btn" data-a="pp" aria-label="Play/Pause"></button><button type="button" class="anim-btn" data-a="re" aria-label="Replay">↻</button><div class="anim-bar" role="group" aria-label="Steps"></div><span class="anim-count"></span></div>';
    box.querySelector(".anim-badge").textContent = lang === "ur" ? "مثالی اینیمیشن" : "Illustrative animation";
    var bar = box.querySelector(".anim-bar");
    for (var i = 0; i < n; i++) { var b = document.createElement("button"); b.type = "button"; b.className = "anim-step"; b.setAttribute("aria-label", (lang === "ur" ? "مرحلہ " : "Step ") + (i + 1)); b.innerHTML = "<i><b></b></i>"; (function (k) { b.onclick = function () { go(k); }; })(i); bar.appendChild(b); }
    var pp = box.querySelector('[data-a=pp]');
    function show(k) {
      idx = k; box.querySelector("#scene").innerHTML = fns[k]();
      var cap = box.querySelector(".anim-cap"); cap.textContent = steps[k]; cap.classList.remove("in"); void cap.offsetWidth; cap.classList.add("in");
      box.querySelector(".anim-count").textContent = (k + 1) + " / " + n;
      [].forEach.call(bar.children, function (c, j) { c.classList.toggle("done", j < k); c.firstChild.firstChild.style.width = j < k ? "100%" : "0"; c.firstChild.firstChild.style.transition = "none"; });
      elapsed = 0; t0 = Date.now(); fill();
    }
    function fill() { var cur = bar.children[idx]; if (!cur) return; var i = cur.firstChild.firstChild; i.style.transition = "none"; i.style.width = (elapsed / (SECS * 1000) * 100) + "%"; void i.offsetWidth; if (playing) { i.style.transition = "width " + ((SECS * 1000 - elapsed) / 1000) + "s linear"; i.style.width = "100%"; } }
    function tick() { clearTimeout(timer); if (!playing) return; timer = setTimeout(function () { if (idx < n - 1) { show(idx + 1); tick(); } else { playing = false; ui(); } }, SECS * 1000 - elapsed); }
    function ui() { pp.textContent = playing ? "❚❚" : "▶"; box.classList.toggle("paused", !playing); }
    function go(k) { clearTimeout(timer); show(k); ui(); tick(); }
    pp.onclick = function () { if (playing) { elapsed += Date.now() - t0; playing = false; clearTimeout(timer); fill(); } else { if (idx === n - 1 && elapsed >= SECS * 1000 - 50) { playing = true; go(0); return; } playing = true; t0 = Date.now(); fill(); tick(); } ui(); };
    box.querySelector("[data-a=re]").onclick = function () { playing = true; go(0); };
    box.__stop = function () { clearTimeout(timer); };
    show(0); ui(); tick();
  }

  // ---- parse + embeds ----
  function parse(url) {
    url = (url || "").trim(); if (!url) return null; var m;
    if ((m = url.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/))) return { type: "youtube", id: m[1], url: url };
    if ((m = url.match(/tiktok\.com\/@[^\/]+\/video\/(\d+)/))) return { type: "tiktok", id: m[1], url: url };
    if (/tiktok\.com\//.test(url)) return { type: "tiktok", id: "", url: url };
    if (/(?:facebook\.com|fb\.watch|fb\.com)\//.test(url)) return { type: "facebook", url: url };
    if ((m = url.match(/instagram\.com\/(?:p|reel|tv)\/([\w-]+)/))) return { type: "instagram", id: m[1], url: url };
    if (/\.(mp4|webm)(\?.*)?$/i.test(url)) return { type: "mp4", url: url };
    return { type: "link", url: url };
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  var NAMES = { tiktok: "TikTok", facebook: "Facebook", instagram: "Instagram", youtube: "YouTube", link: "" };
  function fallback(box, v) { box.innerHTML = '<div class="embed-fallback"><p>' + esc(B.t("vid.fb", "This video could not be shown here.")) + '</p><a class="btn btn-primary" target="_blank" rel="noopener" href="' + esc(v.url) + '">' + esc(B.t("vid.watchon", "Watch on")) + " " + (NAMES[v.type] || "") + "</a></div>"; }
  function loadScript(src, cb, err) { var s = document.createElement("script"); s.src = src; s.async = true; s.onload = cb; s.onerror = err; document.body.appendChild(s); }
  function embed(box, v) {
    if (v.type === "youtube") { box.innerHTML = '<div class="embed-frame"><iframe src="https://www.youtube-nocookie.com/embed/' + v.id + '?rel=0" title="Video" loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>'; return; }
    if (v.type === "facebook") { box.innerHTML = '<div class="embed-frame"><iframe src="https://www.facebook.com/plugins/video.php?href=' + encodeURIComponent(v.url) + '&show_text=false&autoplay=false" title="Video" loading="lazy" allowfullscreen></iframe></div>'; setTimeout(function () { if (box.isConnected && !box.querySelector("iframe")) fallback(box, v); }, 6000); return; }
    if (v.type === "mp4") { box.innerHTML = '<video class="embed-video" controls playsinline preload="metadata" src="' + esc(v.url) + '"></video>'; return; }
    if (v.type === "tiktok" && v.id) { box.innerHTML = '<div class="embed-wait">…</div><blockquote class="tiktok-embed" cite="' + esc(v.url) + '" data-video-id="' + v.id + '" style="max-width:605px;min-width:300px"><section></section></blockquote>'; var ok = false; function chk() { if (!box.isConnected) return; if (!box.querySelector("iframe")) fallback(box, v); } loadScript("https://www.tiktok.com/embed.js", function () { setTimeout(chk, 5000); }, function () { fallback(box, v); }); return; }
    if (v.type === "instagram") { box.innerHTML = '<blockquote class="instagram-media" data-instgrm-permalink="' + esc(v.url) + '" data-instgrm-version="14" style="max-width:540px;width:100%"></blockquote>'; loadScript("https://www.instagram.com/embed.js", function () { setTimeout(function () { if (box.isConnected && !box.querySelector("iframe")) fallback(box, v); }, 5000); }, function () { fallback(box, v); }); return; }
    fallback(box, v);
  }

  // ---- modal ----
  var modal, lastFocus;
  function close() { if (!modal) return; var b = modal.querySelector(".vbox"); if (b && b.__stop) b.__stop(); modal.remove(); modal = null; document.body.style.overflow = ""; document.removeEventListener("keydown", onKey); if (lastFocus && lastFocus.focus) lastFocus.focus(); }
  function onKey(e) { if (e.key === "Escape") close(); if (e.key === "Tab" && modal) { var f = modal.querySelectorAll("button,a[href],iframe,video"); if (!f.length) return; var a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { z.focus(); e.preventDefault(); } else if (!e.shiftKey && document.activeElement === z) { a.focus(); e.preventDefault(); } } }
  function openModal(title) {
    close(); lastFocus = document.activeElement;
    modal = document.createElement("div"); modal.className = "vmodal"; modal.setAttribute("role", "dialog"); modal.setAttribute("aria-modal", "true"); modal.setAttribute("aria-label", title);
    modal.innerHTML = '<div class="vdlg"><div class="vhead"><strong>' + esc(title) + '</strong><button type="button" class="vclose" aria-label="' + esc(B.t("vid.close", "Close")) + '">×</button></div><div class="vbox"></div></div>';
    modal.addEventListener("click", function (e) { if (e.target === modal) close(); });
    modal.querySelector(".vclose").onclick = close;
    document.body.appendChild(modal); document.body.style.overflow = "hidden"; document.addEventListener("keydown", onKey);
    modal.querySelector(".vclose").focus();
    return modal.querySelector(".vbox");
  }
  function treatment(id) { return (C.treatments || []).filter(function (t) { return t.id === id; })[0]; }
  function open(id) {
    var tr = treatment(id); if (!tr) return;
    var box = openModal(B.L(tr.title)), cfg = (C.videos && C.videos.byTreatment && C.videos.byTreatment[id]) || {};
    var v = cfg.url ? parse(cfg.url) : null;
    if (v && v.type !== "link") embed(box, v); else if (v) fallback(box, v); else player(box, tr);
  }
  function openUrl(url, title) { var box = openModal(title || ""), v = parse(url); if (v && v.type !== "link") embed(box, v); else fallback(box, v || { url: url, type: "link" }); }
  window.BDCVideo = { scenes: SCENES, sceneSvg: function (a, i) { return SCENES[a][i](); }, open: open, openUrl: openUrl, parse: parse, close: close };
})();
