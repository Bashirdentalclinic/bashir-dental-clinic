// ==========================================================================
// BASHIR DENTAL CLINIC - Shared Script
// ==========================================================================

const CLINIC_WHATSAPP = "923070745426";
const CLINIC_PHONE_TEL = "+923070745426";
const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzdj-lM-wpU7u-Vxh9EQ1zj_3R2fsZQ9DdHOFmVrjNal8EwQcvtVUp-IhheIgw3hn4O4g/exec";

// ---- Mobile nav toggle ----
function toggleNav() {
  const links = document.getElementById("navLinks");
  if (links) links.classList.toggle("open");
}

// ---- Highlight active nav link based on current page ----
document.addEventListener("DOMContentLoaded", function () {
  const path = window.location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav-links a").forEach(a => {
    const href = a.getAttribute("href");
    if (href === path || (path === "" && href === "index.html")) {
      a.classList.add("active");
    }
  });
});

// ---- Friday-off date validation (used on booking form) ----
function setupFridayBlock(dateInputId, msgId) {
  const input = document.getElementById(dateInputId);
  const msg = document.getElementById(msgId);
  if (!input) return;
  input.addEventListener("change", function () {
    const d = new Date(this.value + "T00:00:00");
    if (d.getDay() === 5) {
      if (msg) msg.style.display = "block";
      this.value = "";
    } else {
      if (msg) msg.style.display = "none";
    }
  });
}

function formatDateReadable(dateStr) {
  if (!dateStr) return "-";
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

// ---- Booking text, in Urdu or English (patient's choice) ----
var BK_UR = { Female: "خاتون", Male: "مرد", "Prefer not to say": "بتانا نہیں چاہتا/چاہتی", "15–30 min": "مختصر (15–30 منٹ)", "30–60 min": "عام (30–60 منٹ)", "60+ min": "طویل / پروسیجر (60+ منٹ)" };
function bookingText(data, o) {
  o = o || {}; var ur = o.lang === "ur", U = function (en, u) { return ur ? u : en; }, L = [], row = function (en, u, v) { if (v) L.push(U(en, u) + ": " + v); };
  var uiUr = window.I18N_UR || {}, svc = data.serviceKey && ur && uiUr[data.serviceKey] ? uiUr[data.serviceKey] : (data.service || data.dentist || "-");
  L.push(U("🦷 New appointment request (website)", "🦷 نئی اپائنٹمنٹ کی درخواست (ویب سائٹ)"), "");
  row("Name", "نام", data.name || "-"); row("Phone/WhatsApp", "فون/واٹس ایپ", data.phoneFull || data.phone || "-"); row("City", "شہر", data.city); row("Address", "پتہ", data.address); row("Age", "عمر", data.age);
  row("Gender", "جنس", ur && BK_UR[data.gender] ? BK_UR[data.gender] : data.gender); row("Date", "تاریخ", formatDateReadable(data.date)); row("Time", "وقت", data.time || "-"); row("Service", "علاج/سروس", svc); row("Dentist", "ڈاکٹر", data.dentist);
  row("Visit length", "دورانیہ", ur && BK_UR[data.duration] ? BK_UR[data.duration] : data.duration); row("Problem/notes", "مسئلہ/نوٹ", data.reason);
  if (o.code) L.push(U("Photos: uploaded on the website — reference code " + o.code + " (the dentist can open them after staff login).", "تصاویر: ویب سائٹ پر اپ لوڈ کی ہیں — حوالہ کوڈ " + o.code + " (ڈاکٹر اسٹاف لاگ اِن کے بعد دیکھ سکتے ہیں)۔"));
  else if (o.photos) L.push(U("Photos: I am sending " + o.photos + " photo(s) in this chat.", "تصاویر: میں اس چیٹ میں " + o.photos + " تصویر/تصاویر بھیج رہا/رہی ہوں۔"));
  L.push("", U("👉 Please message the patient on the number above (" + (data.phone || "-") + ") on WhatsApp to confirm the appointment.", "👉 براہِ مہربانی اوپر دیے گئے نمبر (" + (data.phone || "-") + ") پر مریض کو واٹس ایپ کر کے اپائنٹمنٹ کی تصدیق کریں۔"));
  return L.join("\n");
}
function bookingUrl(data, o) { return "https://wa.me/" + CLINIC_WHATSAPP + "?text=" + encodeURIComponent(bookingText(data, o)); }

// ---- Submit booking: opens WhatsApp to the clinic IMMEDIATELY when there is no upload step (before any await,
// so the browser does not treat it as a blocked popup); then saves to the Google Sheet in the background ----
function submitBooking(data, statusEl, o) {
  o = o || {}; var ur = window.BDC && BDC.lang && BDC.lang() === "ur";
  statusEl.className = ""; statusEl.style.display = "none";
  const waUrl = bookingUrl(data, o);
  const waWindow = window.open(waUrl, "_blank");
  setTimeout(function () { showPreparedNotice(waUrl, o); }, 300);
  statusEl.dir = ur ? "rtl" : "ltr";
  statusEl.innerHTML = waWindow
    ? (ur ? "⚠️ <b style='color:#a33;'>ضروری:</b> واٹس ایپ کھل گیا ہے۔ وہاں <b style='color:#a33;'>Send بٹن ضرور دبائیں</b> — ورنہ آپ کی درخواست کلینک تک <u>نہیں پہنچے گی</u>!" : "⚠️ <b style='color:#a33;'>IMPORTANT:</b> WhatsApp has opened. Press the <b style='color:#a33;'>Send button there</b> — otherwise your request will <u>not reach</u> the clinic!")
    : (ur ? "⚠️ <b style='color:#a33;'>واٹس ایپ خود نہیں کھلا</b> (براؤزر نے روک دیا)۔ نیچے والا بٹن دبائیں یا اس نمبر پر خود واٹس ایپ کریں: <a href='" + waUrl + "' target='_blank' rel='noopener' style='color:#0052cc;font-weight:700;'>واٹس ایپ کھولیں</a>" : "⚠️ <b style='color:#a33;'>WhatsApp did not open</b> (the browser blocked it). Tap this link, or message the clinic on WhatsApp yourself: <a href='" + waUrl + "' target='_blank' rel='noopener' style='color:#0052cc;font-weight:700;'>Open WhatsApp</a>");
  statusEl.className = "err";
  if (GOOGLE_SCRIPT_URL.indexOf("PASTE_YOUR") === -1) {
    var rec = Object.assign({}, data); if (o.code) rec.uploadCode = o.code;
    fetch(GOOGLE_SCRIPT_URL, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain" }, body: JSON.stringify(rec) }).catch(function () {});
  }
}

// Honest notice: the website cannot know whether the patient pressed SEND in WhatsApp, so it says the message is only PREPARED.
function showPreparedNotice(waUrl, o) {
  o = o || {}; var ur = window.BDC && BDC.lang && BDC.lang() === "ur";
  var old = document.getElementById("preparedNotice"); if (old) old.remove();
  var d = document.createElement("div"); d.id = "preparedNotice"; d.setAttribute("role", "alertdialog"); d.setAttribute("aria-modal", "true"); d.setAttribute("aria-labelledby", "pnT");
  d.style.cssText = "position:fixed;inset:0;background:rgba(5,20,40,.6);z-index:2000;display:grid;place-items:center;padding:16px";
  var code = o.code ? '<p style="margin:0 0 12px;line-height:1.6">' + (ur ? "📷 آپ کی تصاویر اپ لوڈ ہو گئیں۔ حوالہ کوڈ: " : "📷 Your photos were uploaded. Reference code: ") + '<b dir="ltr" id="pnCode">' + o.code + "</b></p>" : "";
  var open = waUrl ? '<a id="pnWa" href="' + waUrl + '" target="_blank" rel="noopener" style="display:block;text-align:center;margin:0 0 10px;padding:12px;border-radius:12px;background:#1FA855;color:#fff;font-weight:700;text-decoration:none">💬 ' + (ur ? "واٹس ایپ کھولیں" : "Open WhatsApp") + "</a>" : "";
  d.innerHTML = '<div style="background:#fff;color:#13283D;max-width:440px;width:100%;border-radius:18px;padding:22px;box-shadow:0 20px 60px rgba(0,0,0,.4);max-height:92vh;overflow:auto" dir="' + (ur ? "rtl" : "ltr") + '"><h3 id="pnT" style="margin:0 0 8px">' + (ur ? "پیغام تیار ہے — Send دبائیں" : "Message prepared — please press Send") + '</h3><p style="margin:0 0 14px;line-height:1.6">' + (ur ? "آپ کا پیغام کلینک کے واٹس ایپ کے لیے تیار کر دیا گیا ہے — براہِ کرم <b>Send</b> دبائیں۔ آپ کی اپائنٹمنٹ ابھی <b>تصدیق شدہ نہیں</b> ہے؛ ٹیم واٹس ایپ پر آپ سے رابطہ کر کے تصدیق کرے گی۔" : "Your message has been prepared for the clinic’s WhatsApp — please press <b>Send</b>. Your appointment is <b>NOT confirmed yet</b>; the team will contact you on WhatsApp to confirm.") + "</p>" + code + open + '<button type="button" id="pnOk" style="width:100%;padding:12px;border:0;border-radius:12px;background:#0470B5;color:#fff;font:inherit;font-weight:700;cursor:pointer">' + (ur ? "ٹھیک ہے" : "OK, understood") + "</button></div>";
  document.body.appendChild(d); var b = d.querySelector("#pnOk"); b.focus(); b.onclick = function () { d.remove(); };
  d.addEventListener("keydown", function (e) { if (e.key === "Escape") d.remove(); });
}
