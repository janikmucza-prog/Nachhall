'use strict';
// ===================================================================
// NACHHALL  -  Zeichenstift fuer die Kreaturen: matte Farbflaechen, feine Linien, feste Schattenstufen; pixeln() macht daraus ein sauberes Pixelbild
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
  constructor(G, g) { this.c = document.createElement('canvas'); this.c.width = this.c.height = G; this.x = this.c.getContext('2d'); this.x.scale(G / 128, G / 128); this.g = g || 1; this.x.translate(64 * (1 - this.g), 118 * (1 - this.g)); this.x.scale(this.g, this.g); this.x.lineJoin = this.x.lineCap = 'round'; this.lw = G < 200 ? 2 : 1; this.fein = G >= 90; this.tinte = '#2b2430'; }
  pfad(F) { const x = this.x; x.beginPath(); for (const f of F) { const P = kurve(f, true); P.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath(); } }
  // Eine Gestalt aus mehreren Formen mit einer gemeinsamen Umrisslinie. o: schatten [dx, dy], ohne (keine Linie), flecken [[Form, Farbe, Linie]]
  gestalt(F, farbe, o) {
    o = o || {}; F = !Array.isArray(F) || typeof F[0][0] === 'number' ? [F] : F; const x = this.x;
    if (!o.ohne) { x.strokeStyle = o.tinte || this.tinte; x.lineWidth = this.lw * 2; for (const f of F) { this.pfad([f]); x.stroke(); } }
    x.fillStyle = farbe; for (const f of F) { this.pfad([f]); x.fill(); }
    x.save(); const M = new Path2D(); for (const f of F) { const p = new Path2D(), P = kurve(f, true); P.forEach((q, i) => i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])); p.closePath(); M.addPath(p); } x.clip(M, 'nonzero');
    for (const [f, c, l] of o.flecken || []) { this.pfad([f]); x.fillStyle = c; x.fill(); if (l) { x.strokeStyle = this.tinte; x.lineWidth = this.lw * 0.85; x.stroke(); } }
if (o.schatten !== 0) { const [dx, dy] = o.schatten || [3.4, 4.6]; this.aussen(F, dx * 0.62, dy * 0.5, 'rgba(255,236,190,0.24)'); this.aussen(F, -dx, -dy, 'rgba(62,30,84,0.27)'); if (!o.schatten) this.aussen(F, -dx * 0.42, -dy * 0.42, 'rgba(48,20,80,0.24)'); }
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
  // macht aus der grossen Zeichnung (4 mal so fein) ein Pixelbild: je Punkt gewinnt die haeufigste Farbe, Linien zaehlen mehr, Umrisse nehmen die Farbe ihrer Nachbarn an
  pixeln(q) {
    const G = this.c.width, N = G / q, a = this.x.getImageData(0, 0, G, G).data, T = parseInt(this.tinte.slice(1), 16), F = new Int32Array(N * N).fill(-1), L = new Uint8Array(N * N);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const Z = new Map(); let da = 0; for (let j = 0; j < q; j++) for (let i = 0; i < q; i++) { const p = ((y * q + j) * G + x * q + i) * 4; if (a[p + 3] < 128) continue; da++; const c = (a[p] & 252) << 16 | (a[p + 1] & 252) << 8 | (a[p + 2] & 252); Z.set(c, (Z.get(c) || 0) + (c === (T & 0xfcfcfc) ? 1.7 : 1)); }
      if (da < q * q * 0.45) continue; let b = -1, m = 0; for (const [c, n] of Z) if (n > m) { m = n; b = c; } F[y * N + x] = b; if (b === (T & 0xfcfcfc)) L[y * N + x] = 1;
    }
    // seltene Mischfarben auf die naechste haeufige Farbe ziehen
    const H = new Map(); for (const c of F) if (c >= 0) H.set(c, (H.get(c) || 0) + 1); const gut = [...H].filter(e => e[1] >= N * N / 1800).map(e => e[0]), d = (u, v) => { const r = (u >> 16) - (v >> 16), g = (u >> 8 & 255) - (v >> 8 & 255), b = (u & 255) - (v & 255); return r * r * 2 + g * g * 3 + b * b; };
    for (let k = 0; k < F.length; k++) if (F[k] >= 0 && !L[k] && !gut.includes(F[k])) { let b = F[k], m = 1e9; for (const c of gut) { const e = d(F[k], c); if (e < m) { m = e; b = c; } } if (m < 9000) F[k] = b; if (F[k] === (T & 0xfcfcfc)) L[k] = 1; }
    const c = document.createElement('canvas'); c.width = c.height = N; const X = c.getContext('2d'), I = X.createImageData(N, N);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const k = y * N + x; if (F[k] < 0) continue; let r = F[k] >> 16, g = F[k] >> 8 & 255, b = F[k] & 255;
      if (L[k]) { let R = 0, Gn = 0, B = 0, n = 0, rand = x < 1 || y < 1 || x >= N - 1 || y >= N - 1; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const X1 = x + i, Y1 = y + j; if (X1 < 0 || Y1 < 0 || X1 >= N || Y1 >= N) continue; const e = Y1 * N + X1; if (F[e] < 0) { rand = true; continue; } if (L[e]) continue; R += F[e] >> 16; Gn += F[e] >> 8 & 255; B += F[e] & 255; n++; } if (n) { const f = rand ? 0.3 : 0.4; r = R / n * f + 8; g = Gn / n * f * 0.8 + 6; b = B / n * f + 14; } }
      const p = k * 4; I.data[p] = r; I.data[p + 1] = g; I.data[p + 2] = b; I.data[p + 3] = 255;
    }
    X.putImageData(I, 0, 0); return c;
  }
}
// ---------- Augen, fuer alle Kreaturen gleich gebaut ----------
{
// Kinderauge: x,y Mitte, k Groesse, f Irisfarbe, schmal fuer das ferne Auge (nimmt die Farbe des nahen)
let IRIS='';
Stift.auge=(s,x,y,k,f,zu,schmal)=>{const b=schmal?.6:1;if(zu){s.strich(`${x-5.4*k*b},${y} ${x},${y+3.2*k} ${x+5.4*k*b},${y-.4}`,2.3,'#241a2c');return;}if(f)IRIS=f;
 s.oval(x,y,5.8*k*b,7.4*k,schmal?.08:-.05,'#241a2c');s.oval(x+.1*k,y+1.9*k,4.5*k*b,4.9*k,0,IRIS);s.oval(x-.2*k,y+.2*k,2.7*k*b,4*k,0,'#241a2c');
 s.oval(x-(schmal?1.1:2)*k,y-3*k,(schmal?1.5:2.5)*k,2.7*k,0,'#ffffff');if(!schmal)s.oval(x+2*k,y+4.2*k,1.4*k,1.1*k,0,'#ffffff');};
// Blick der Grossen: Augenweiss, grosse Iris, nur das Oberlid ist kraeftig. art: e ernst, f freundlich, s stolz. fern spiegelt und macht schmal
const LIDER={e:['-7,-1.4 -2.6,-4.4 3,-6 7.6,-6.4','-5.8,-1 -2,-3.8 3,-5.4 6.6,-5.6 6.2,-.6 3.6,3.4 -.6,4.8 -4.2,3'],f:['-6.8,-1.6 -4,-5.4 .6,-6.8 5,-5 7.4,-1.4','-5.6,-1.4 -3.4,-4.6 .6,-5.8 4.4,-4.4 6,-1 4.6,3 .6,5 -3.6,3.6'],s:['-7.2,-2.6 -2,-4.4 3.4,-4.8 8,-3.6','-5.8,-2 -2,-3.6 3.2,-4 6.4,-3 5.6,1.4 2,4.2 -2,4.2 -5,1.8']};
Stift.blick=(s,x,y,k,f,zu,hell,art,fern)=>{const q=fern?-.62:1,T=(p)=>p.split(' ').map(z=>{const[a,b]=z.split(',').map(Number);return`${(x+a*k*q).toFixed(2)},${(y+b*k).toFixed(2)}`;}).join(' '),L=LIDER[art||'f'];
 if(zu){s.strich(T('-6.4,-.4 0,2.6 6.6,-1.2'),2.4,hell||'#241a2c');return;}
 s.gestalt(T(L[1]),'#fffdf6',{ohne:1,schatten:0});const m=fern?x-.7*k:x-.7*k,e=fern?.7:1;
 s.oval(m,y-.2*k,3.5*k*e,4.7*k,0,f);s.oval(m-.1*k,y-.2*k,1.9*k*e,3*k,0,'#241a2c');s.oval(m-1.5*k*e,y-2*k,1.3*k*e+.2,1.5*k,0,'#ffffff');
 s.strich(T('-3.4,4 -.6,4.9 2.6,4.2'),1.1,'#241a2c');s.strich(T(L[0]),2.5*k,'#241a2c');};
}
