/* Tiny client-side ZIP writer (store only, no compression) — used by the admin to download patient uploads. window.BDC_ZIP.build([{name, data:Uint8Array}]) → Blob */
(function () {
  var T = (function () { var t = [], c, n, k; for (n = 0; n < 256; n++) { c = n; for (k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function crc(u) { var c = 0xFFFFFFFF; for (var i = 0; i < u.length; i++) c = T[(c ^ u[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  function u16(n) { return [n & 255, (n >>> 8) & 255]; } function u32(n) { return [n & 255, (n >>> 8) & 255, (n >>> 16) & 255, (n >>> 24) & 255]; }
  function build(files) {
    var enc = new TextEncoder(), parts = [], cd = [], off = 0, d = new Date(), dt = ((d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1)), dd = (((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate());
    files.forEach(function (f) { var nm = enc.encode(f.name), c = crc(f.data), h = [].concat([0x50, 0x4b, 3, 4], u16(20), u16(0x0800), u16(0), u16(dt), u16(dd), u32(c), u32(f.data.length), u32(f.data.length), u16(nm.length), u16(0));
      parts.push(new Uint8Array(h), nm, f.data); cd.push([].concat([0x50, 0x4b, 1, 2], u16(20), u16(20), u16(0x0800), u16(0), u16(dt), u16(dd), u32(c), u32(f.data.length), u32(f.data.length), u16(nm.length), u16(0), u16(0), u16(0), u16(0), u32(0), u32(off)), Array.prototype.slice.call(nm)); off += h.length + nm.length + f.data.length; });
    var cdLen = 0; cd.forEach(function (a) { parts.push(new Uint8Array(a)); cdLen += a.length; });
    parts.push(new Uint8Array([].concat([0x50, 0x4b, 5, 6], u16(0), u16(0), u16(files.length), u16(files.length), u32(cdLen), u32(off), u16(0)))); return new Blob(parts, { type: "application/zip" });
  }
  window.BDC_ZIP = { build: build, crc32: crc };
})();
