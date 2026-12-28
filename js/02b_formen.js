'use strict';
// ===================================================================
// NACHHALL  -  Zeichenstift fuer die Kreaturen: matte Farbflaechen, feine Linien, die auslaufen, ein zarter Schatten von unten rechts
// Alle Masse gelten fuer ein Blatt von 128 mal 128, Boden bei 118.
// ===================================================================
// "x,y x,y! ..." wird eine weiche Kurve, ! ist eine Spitze. zu: geschlossen
function kurve(t, zu) {
  if (typeof t !== 'string') return t;
  const P = t.trim().split(/\s+/).map(s => { const e = s.endsWith('!'), a = (e ? s.slice(0, -1) : s).split(','); return [+a[0], +a[1], e]; }), n = P.length, out = [], bei = (i) => zu ? P[(i + n) % n] : P[Math.max(0, Math.min(n - 1, i))];
  for (let i = 0; i < (zu ? n : n - 1); i++) {
    const a = bei(i - 1), p = bei(i), z = bei(i + 1), c = bei(i + 2), m1 = p[2] ? [z[0] - p[0], z[1] - p[1]] : [(z[0] - a[0]) / 2, (z[1] - a[1]) / 2], m2 = z[2] ? [z[0] - p[0], z[1] - p[1]] : [(c[0] - p[0]) / 2, (c[1] - p[1]) / 2];
    for (let k = 0; k < 14; k++) { const s = k / 14, q = s * s, w = q * s, h1 = 2 * w - 3 * q + 1, h2 = w - 2 * q + s, h3 = 3 * q - 2 * w, h4 = w - q; out.push([h1 * p[0] + h2 * m1[0] + h3 * z[0] + h4 * m2[0], h1 * p[1] + h2 * m1[1] + h3 * z[1] + h4 * m2[1]]); }
  }
  if (!zu) out.push(P[n - 1]); return out;
}
class Stift {
  constructor(G, g) { this.c = document.createElement('canvas'); this.c.width = this.c.height = G; this.x = this.c.getContext('2d'); this.x.scale(G / 128, G / 128); this.g = g || 1; this.x.translate(64 * (1 - this.g), 118 * (1 - this.g)); this.x.scale(this.g, this.g); this.x.lineJoin = this.x.lineCap = 'round'; this.lw = G < 100 ? 1.5 : 0.74; this.fein = G >= 90; this.tinte = '#2b2430'; }
  pfad(F) { const x = this.x; x.beginPath(); for (const f of F) { const P = kurve(f, true); P.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath(); } }
  // Eine Gestalt aus mehreren Formen mit einer gemeinsamen Umrisslinie. o: schatten [dx, dy], ohne (keine Linie), flecken [[Form, Farbe, Linie]]
  gestalt(F, farbe, o) {
    o = o || {}; F = Array.isArray(F) ? F : [F]; const x = this.x;
    if (!o.ohne) { x.strokeStyle = o.tinte || this.tinte; x.lineWidth = this.lw * 2; for (const f of F) { this.pfad([f]); x.stroke(); } }
    x.fillStyle = farbe; for (const f of F) { this.pfad([f]); x.fill(); }
    x.save(); const M = new Path2D(); for (const f of F) { const p = new Path2D(), P = kurve(f, true); P.forEach((q, i) => i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])); p.closePath(); M.addPath(p); } x.clip(M, 'nonzero');
    for (const [f, c, l] of o.flecken || []) { this.pfad([f]); x.fillStyle = c; x.fill(); if (l) { x.strokeStyle = this.tinte; x.lineWidth = this.lw * 0.85; x.stroke(); } }
    if (o.schatten !== 0) { const [dx, dy] = o.schatten || [3.2, 5]; for (let i = 0; i < 9; i++) { const e = 0.7 + i * 0.07; this.aussen(F, -dx * e, -dy * e, 'rgba(74,48,78,0.04)'); } }
    for (const [f, a] of o.dunkel || []) { this.pfad([f]); x.fillStyle = 'rgba(74,48,78,' + (a || 0.26) + ')'; x.fill(); }
    for (const [f, a] of o.licht || []) { this.pfad([f]); x.fillStyle = 'rgba(255,255,255,' + (a || 0.22) + ')'; x.fill(); }
    x.restore(); return this;
  }
  // faerbt alles, was ausserhalb der verschobenen Gestalt liegt
  aussen(F, dx, dy, farbe) { const h = document.createElement('canvas'), G = this.c.width, H = h.getContext('2d'); h.width = h.height = G; H.fillStyle = farbe; H.fillRect(0, 0, G, G); H.setTransform(this.x.getTransform()); H.globalCompositeOperation = 'destination-out'; H.fillStyle = '#000'; H.translate(dx, dy); for (const f of F) { H.beginPath(); kurve(f, true).forEach((p, i) => i ? H.lineTo(p[0], p[1]) : H.moveTo(p[0], p[1])); H.fill(); } this.x.save(); this.x.setTransform(1, 0, 0, 1, 0, 0); this.x.drawImage(h, 0, 0); this.x.restore(); }
  // Strich, der zu beiden Enden hin duenn auslaeuft
  strich(t, d, farbe) { const P = kurve(t, false), n = P.length, x = this.x, w = (d || 1) * this.lw / 2, L = [], R = []; for (let i = 0; i < n; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, r = w * (0.25 + 0.85 * Math.pow(Math.sin(Math.PI * (0.06 + 0.88 * i / (n - 1))), 0.7)), u = -(b[1] - a[1]) / l * r, v = (b[0] - a[0]) / l * r; L.push([P[i][0] + u, P[i][1] + v]); R.push([P[i][0] - u, P[i][1] - v]); } x.beginPath(); L.concat(R.reverse()).forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath(); x.fillStyle = farbe || this.tinte; x.fill(); return this; }
  oval(cx, cy, a, b, w, farbe, linie) { const x = this.x; x.beginPath(); x.ellipse(cx, cy, a, b, w || 0, 0, Math.PI * 2); if (farbe) { x.fillStyle = farbe; x.fill(); } if (linie) { x.strokeStyle = this.tinte; x.lineWidth = this.lw * linie; x.stroke(); } return this; }
  // Feuer: spitze Zungen in zwei matten Rottoenen, gelbes Herz. form und kern als Kurven
  feuer(form, kern, licht) { this.gestalt(form, '#e8694a', { tinte: '#a8402f', schatten: 0, flecken: (licht || []).map(f => [f, '#f0906c']) }); this.gestalt(kern, '#f8d048', { ohne: 1, schatten: 0 }); return this; }
}
