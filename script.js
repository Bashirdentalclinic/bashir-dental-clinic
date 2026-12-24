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

// ---- Submit booking: opens WhatsApp to clinic IMMEDIATELY (before any await,
// taake browser isay popup na samajh kr block kr de), phir background mein
// Google Sheet ko data bhejta hai ----
function submitBooking(data, statusEl) {
  statusEl.className = "";
  statusEl.style.display = "none";

  let msg = "🦷 Nayi Appointment Request\n\n";
  msg += "Naam: " + (data.name || "-") + "\n";
  msg += "Phone/WhatsApp: " + (data.phoneFull || data.phone || "-") + "\n";
  if (data.city) msg += "City: " + data.city + "\n";
  if (data.address) msg += "Address: " + data.address + "\n";
  if (data.age) msg += "Age: " + data.age + "\n";
  if (data.gender) msg += "Gender: " + data.gender + "\n";
  msg += "Date: " + formatDateReadable(data.date) + "\n";
  msg += "Time: " + (data.time || "-") + "\n";
  msg += "Service: " + (data.service || data.dentist || "-") + "\n";
  if (data.dentist) msg += "Dentist: " + data.dentist + "\n";
  if (data.duration) msg += "Visit length: " + data.duration + "\n";
  if (data.reason) msg += "Problem/notes: " + data.reason + "\n";
  msg += "\n👉 Braye meherbani upar diye gaye number (" + (data.phone || "-") + ") pr patient ko WhatsApp kr k appointment confirm karein.";

  const waUrl = "https://wa.me/" + CLINIC_WHATSAPP + "?text=" + encodeURIComponent(msg);

  // ZAROORI FIX: window.open() ko YAHAN, FORAN, bina kisi await ke chalate
  // hain (click ke turant baad) - taake browser isay genuine user-action
  // samjhe aur popup block na kare
  const waWindow = window.open(waUrl, "_blank");

  setTimeout(function () { showPreparedNotice(); }, 300);

  if (!waWindow) {
    statusEl.innerHTML = "⚠️ <b style='color:#a33;'>WhatsApp khulne mein masla hua</b> (browser ne popup block kiya). Neeche diye button ko dobara dabayein, ya seedha is number pr WhatsApp karein: <a href='" + waUrl + "' target='_blank' style='color:#0052cc;font-weight:700;'>0307-0745426</a>";
  } else {
    statusEl.innerHTML = "⚠️ <b style='color:#a33;'>ZAROORI:</b> WhatsApp khul gaya hai, ab wahan <b style='color:#a33;'>\"SEND\" button zaroor dabayein</b> — warna aapki appointment request clinic tak <u>nahi pahunchegi</u>!";
  }
  statusEl.className = "err";

  // Google Sheet mein bhi save karne ki koshish karein (background mein,
  // is se WhatsApp khulne mein koi taakhir nahi hoti)
  if (GOOGLE_SCRIPT_URL.indexOf("PASTE_YOUR") === -1) {
    fetch(GOOGLE_SCRIPT_URL, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "text/plain" },
      body: JSON.stringify(data)
    }).catch(function (err) {
      // Sheet save fail ho bhi jaye, WhatsApp se confirm ho jayega
    });
  }
}


// Honest notice: the website cannot know whether the patient pressed SEND in WhatsApp, so it says the message is only PREPARED.
function showPreparedNotice() {
  var ur = window.BDC && BDC.lang && BDC.lang() === "ur";
  var old = document.getElementById("preparedNotice"); if (old) old.remove();
  var d = document.createElement("div"); d.id = "preparedNotice"; d.setAttribute("role", "alertdialog"); d.setAttribute("aria-modal", "true"); d.setAttribute("aria-labelledby", "pnT");
  d.style.cssText = "position:fixed;inset:0;background:rgba(5,20,40,.6);z-index:2000;display:grid;place-items:center;padding:16px";
  d.innerHTML = '<div style="background:#fff;color:#13283D;max-width:440px;width:100%;border-radius:18px;padding:22px;box-shadow:0 20px 60px rgba(0,0,0,.4)" dir="' + (ur ? "rtl" : "ltr") + '"><h3 id="pnT" style="margin:0 0 8px">' + (ur ? "پیغام تیار ہے — Send دبائیں" : "Message prepared — please press Send") + '</h3><p style="margin:0 0 14px;line-height:1.6">' + (ur ? "آپ کا پیغام کلینک کے واٹس ایپ کے لیے تیار کر دیا گیا ہے — براہِ کرم <b>Send</b> دبائیں۔ آپ کی اپائنٹمنٹ ابھی <b>تصدیق شدہ نہیں</b> ہے؛ ٹیم واٹس ایپ پر آپ سے رابطہ کر کے تصدیق کرے گی۔" : "Your message has been prepared for the clinic’s WhatsApp — please press <b>Send</b>. Your appointment is <b>NOT confirmed yet</b>; the team will contact you on WhatsApp to confirm.") + '</p><button type="button" id="pnOk" style="width:100%;padding:12px;border:0;border-radius:12px;background:#0470B5;color:#fff;font:inherit;font-weight:700;cursor:pointer">' + (ur ? "ٹھیک ہے" : "OK, understood") + '</button></div>';
  document.body.appendChild(d); var b = d.querySelector("#pnOk"); b.focus(); b.onclick = function () { d.remove(); };
  d.addEventListener("keydown", function (e) { if (e.key === "Escape") d.remove(); });
}
