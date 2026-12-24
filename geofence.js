/* BASHIR DENTAL CLINIC — location check for the staff login.
   HONESTY NOTE: a browser location check can be faked (dev tools / GPS-spoofing apps). It is a convenience / deterrent only.
   The real protection is Firebase Authentication + the email allow-list inside firestore.rules. */
(function (root, factory) { if (typeof module === "object" && module.exports) module.exports = factory(); else root.BDC_GEO = factory(); })(this, function () {
  function rad(d) { return d * Math.PI / 180; }
  function haversineM(a, b) { var R = 6371008.8, dLa = rad(b.lat - a.lat), dLo = rad(b.lng - a.lng), x = Math.sin(dLa / 2) * Math.sin(dLa / 2) + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLo / 2) * Math.sin(dLo / 2); return 2 * R * Math.asin(Math.sqrt(x)); }
  /* pos: {lat,lng,accuracy}; clinic {lat,lng}; opts {radiusM, maxAccuracyM}
     -> {status:"inside"|"outside"|"inaccurate", distanceM, accuracyM}
     A reading counts as inside only if distance - accuracy <= radius is NOT enough: we require distance <= radius AND accuracy <= maxAccuracy,
     otherwise "inaccurate" (asks the user to move/enable GPS) — never silently accept a poor fix. */
  function evaluate(pos, clinic, opts) {
    opts = opts || {}; var radius = opts.radiusM || 100, maxAcc = opts.maxAccuracyM || 150;
    var d = haversineM({ lat: pos.lat, lng: pos.lng }, clinic), acc = pos.accuracy == null ? 0 : pos.accuracy;
    if (d - acc > radius) return { status: "outside", distanceM: Math.round(d), accuracyM: Math.round(acc) };   // clearly outside even with the error margin
    if (acc > maxAcc) return { status: "inaccurate", distanceM: Math.round(d), accuracyM: Math.round(acc) };
    return { status: d <= radius ? "inside" : "outside", distanceM: Math.round(d), accuracyM: Math.round(acc) };
  }
  return { haversineM: haversineM, evaluate: evaluate };
});
