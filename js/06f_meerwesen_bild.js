'use strict';
// ===================================================================
// NACHHALL  -  Unterblau: Gang und Bewegung der acht Arten aus js/04d_meerwesen.js
// Gemalt sind sie in js/02e_meer_gemalt.js, je einmal von vorn (Blick nach links) und von hinten (Blick nach rechts). Hier wird nichts gezeichnet: Alle Schritte entstehen aus dem einen kleinen Bild (48 Punkte), indem einzelne Teile um einen oder zwei Punkte wandern. Neue Bilder brauchen darum keine neuen Schritte, nur die Grenzen der Teile in TEIL müssen stimmen.
// Fünf Bilder nebeneinander: 0 ruht, 1 und 2 die beiden Schläge, 3 dazwischen, 4 seine Eigenart (im Stehen, alle paar Sekunden). gangBild und maleGang kommen aus js/06d_begleiter.js
// ===================================================================
{
  const S = Math.sin, R = Math.round, K = 48;
  const V = [0, 1, -1, 0, 0];                         // wohin es beim jeweiligen Bild schwingt
  // TEIL[Name](x, y, n, h): woher der Punkt (x, y) im Bild n kommt, h heißt von hinten. x zählt immer vom Gesicht aus, hinten ist also schon gespiegelt. Rückgabe [dx, dy]
  const TEIL = {
    // Die Locke wippt, die Füßchen trippeln. Eigenart: Es zieht den Kopf ein, die Locke rutscht tief herunter
    Kräusel: (x, y, n) => n === 4 ? (y < 27 ? [0, -4] : [0, 0]) : y > 41 ? [V[n], 0] : [y < 24 ? -V[n] * R((24 - y) / 6) : 0, 0],
    // Das Rad wiegt sich, die Füße tanzen. Eigenart: Es faltet das Rad zusammen (und schlägt es gleich wieder auf)
    Fransolin: (x, y, n, h) => {
      if (y > 39) return [0, n === 1 && x < (h ? 25 : 20) || n === 2 && x >= (h ? 25 : 20) ? 1 : 0]; const m = y > 25 ? Math.max(10, Math.min(27, x)) : h ? 22 : 24, eng = (f) => R((x - m) * f);
      if (x === m && y > 25) return [0, 0]; return n === 4 ? [eng(0.4), 0] : n === 3 ? [eng(0.15), 0] : [y < 30 ? V[n] * -R((30 - y) / 11) : 0, y >= 22 && (x < 10 || x > 30) ? (x < 24 ? V[n] : -V[n]) : 0];
    },
    // Der Schwanz schlägt, von hinten auch die Flossen. Eigenart: Es prustet (das Wackeln macht maleGang)
    Prustel: (x, y, n, h) => h ? (y > 37 && x > 17 && x < 30 ? [V[n], 0] : (x < 10 || x > 37) && y < 34 ? [0, V[n]] : [0, 0]) : x > 36 ? (n === 1 ? [R((x - 36) * 0.5), 0] : [0, n === 2 ? R((x - 36) * 0.2) : n === 4 ? -R((x - 36) * 0.3) : 0]) : [0, 0],
    // Der große Schwanz wedelt gemächlich. Eigenart: Er pumpt sich noch ein Stück weiter auf
    Plustrich: (x, y, n) => x > 35 ? (n === 1 ? [R((x - 35) * 0.571), 0] : n === 2 ? [0, R((x - 35) * 0.18)] : n === 4 ? [R((x - 35) * 0.375), 0] : [0, 0]) : [0, 0],
    // Die Beinchen laufen, das Haus schaukelt hinterher. Eigenart: Es macht die Augen zu, hebt das Haus an und summt mit
    Lauschel: (x, y, n) => y > 36 && x < 19 && n < 3 ? [0, (x >> 2 & 1) === (n === 1 ? 0 : 1) ? 1 : 0] : x > 16 && y < 36 ? [0, n === 1 || n === 4 ? 1 : 0] : [0, 0],
    // Sechs Beine, immer abwechselnd, und der Trichter wiegt sich mit. Eigenart: Er hebt den Trichter und bläst
    Nachhorn: (x, y, n) => y > 33 ? [0, (Math.floor(x / 6) & 1) === (n === 1 ? 0 : 1) && n < 3 ? (y > 38 ? 2 : 1) : 0] : y < 19 && x < (y < 12 ? 22 : 20) ? (n === 4 ? [R((x - 11) * -0.12), 0] : [V[n] * -R((19 - y) / 10), 0]) : [0, 0],
    // Ein Tropfen: Zipfel, Ärmchen und Schwänzchen schwingen jedes für sich. Eigenart: Es wird rund und pustet
    Blubbel: (x, y, n, h) => y < 17 ? [n === 4 ? 0 : -V[n], n === 4 && y < 14 ? -1 : 0] : h ? [0, y > 35 && (x < 16 ? n === 1 : x > 32 ? n === 2 : 0) ? 1 : 0] : x < 11 && y > 22 && y < 33 ? [0, V[n] || (n === 4 ? 1 : 0)] : x > 32 && y > 29 ? [0, R((x - 32) * 0.22 * (n === 4 ? 1 : V[n]))] : [0, 0],
    // Die Fäden wehen, durch die Schnur läuft eine Welle, und immer eine andere Lampe ist hell. Eigenart: Abstimmung, alle Lampen tauschen die Farbe
    Girlandra: (x, y, n, h) => { const w = n * 1.6; return x < (h ? 32 : 26) ? (y > 23 ? [R(S(y / 4.4 + w) * Math.min(1.3, (y - 23) / 7)), 0] : [0, 0]) : [0, y < 5 ? 0 : R(S(x / 5 + w) * 0.8 - 0.4)]; },
  };
  // Girlandras Lampen: Farbton der Punkte an der Schnur. Reihenfolge der Abstimmung, dahinter der helle Kern
  const LAMPEN = [[247, 63, 4], [210, 241, 32], [69, 243, 232], [243, 57, 229]], KERN = [[253, 141, 5], [255, 255, 170], [220, 255, 250], [255, 190, 250]], nah = (d, i, f) => Math.abs(d[i] - f[0]) + Math.abs(d[i + 1] - f[1]) + Math.abs(d[i + 2] - f[2]) < 90;
  function schritt(b, name, n, hinten) {
    const g = b.getContext('2d'), Q = g.getImageData(0, 0, K, K).data, c = leinwand(K, K), X = c.getContext('2d'), I = X.createImageData(K, K), D = I.data, T = TEIL[name], spiegel = hinten && name !== 'Girlandra';
    for (let y = 0; y < K; y++) for (let x = 0; x < K; x++) {
      const q = T(spiegel ? K - 1 - x : x, y, n, hinten), u = x + (spiegel ? -q[0] : q[0]), v = y + q[1]; if (u < 0 || v < 0 || u >= K || v >= K) continue; const i = (y * K + x) * 4, j = (v * K + u) * 4; if (!Q[j + 3]) continue;
      let f = Q, k = j; if (name === 'Girlandra' && x > 22) { const l = LAMPEN.findIndex(l => nah(Q, j, l)); if (l >= 0) { if (n === 4) { f = LAMPEN[(l + 1) % 4]; k = 0; } else if (l === n) { f = KERN[l]; k = 0; } } }
      D[i] = f[k]; D[i + 1] = f[k + 1]; D[i + 2] = f[k + 2]; D[i + 3] = Q[j + 3];
    }
    X.putImageData(I, 0, 0); return c;
  }

  // ---------- Gang ----------
  const GANG_M = {}, IST = (nr) => !!WESEN[nr].meer;
  { const alt = gangBild; gangBild = function (nr, sicht, glanz, zu) {
    if (!IST(nr)) return alt(nr, sicht, glanz, zu); const key = nr + sicht + (glanz ? 'g' : '') + (zu ? 'z' : ''); if (GANG_M[key]) return GANG_M[key];
    const name = WESEN[nr].name, c = leinwand(K * 5, K), g = c.getContext('2d'), b = wesenBild(nr, sicht, glanz, true, zu), r = bildRand(b), lauscht = name === 'Kräusel' || name === 'Lauschel' ? wesenBild(nr, sicht, glanz, true, true) : b;
    for (let n = 0; n < 5; n++) g.drawImage(n ? schritt(n === 4 ? lauscht : b, name, n, sicht === 'r') : b, n * K, 0);
    return GANG_M[key] = { b: c, w: K, h: K, r: { x0: r.x0, y0: r.y0, x1: r.x1, y1: r.y1 } };
  }; }
  // Wie jeder sich bewegt. takt: Weg je Bild. ruhe: Bilder je Schlag im Stehen, 0 hält still. schwebt: auch über Land. hoch: wie weit es über dem Grund schwimmt
  const ART = {
    Kräusel: { folge: [1, 0, 2, 0], takt: 5, ruhe: 30, hoch: 4 }, Fransolin: { folge: [1, 0, 2, 0], takt: 6, ruhe: 24, hoch: 3 }, Prustel: { folge: [1, 0, 2, 0], takt: 4, ruhe: 26, schwebt: 1, hoch: 6 }, Plustrich: { folge: [1, 0, 2, 0], takt: 7, ruhe: 34, schwebt: 1, hoch: 5 },
    Lauschel: { folge: [1, 0, 2, 0], takt: 4, ruhe: 0, hoch: 2 }, Nachhorn: { folge: [1, 0, 2, 0], takt: 5, ruhe: 0, hoch: 2 }, Blubbel: { folge: [1, 0, 2, 0], takt: 6, ruhe: 20, schwebt: 1, hoch: 5 }, Girlandra: { folge: [0, 1, 2, 3], takt: 6, ruhe: 24, schwebt: 1, hoch: 5 },
  };
  // Was bei der Eigenart in der Luft hängt: Blasen, Noten, Schall. x, y zählen vom Fuß aus, t läuft von 0 bis 1
  const perle = (X, x, y, r) => { x = R(x); y = R(y); X.fillStyle = '#d8f6ff'; if (r < 2) return X.fillRect(x, y, 2, 2); X.fillRect(x + 1, y, 2, 1); X.fillRect(x + 1, y + 3, 2, 1); X.fillRect(x, y + 1, 1, 2); X.fillRect(x + 3, y + 1, 1, 2); X.fillStyle = '#ffffff'; X.fillRect(x + 1, y + 1, 1, 1); };
  // s: gespiegelt, dann dreht sich die Note zurück
  const note = (X, x, y, s) => { x = R(x); y = R(y); for (const [f, d] of [['#3a2a52', 1], ['#fff6d8', 0]]) { X.fillStyle = f; X.fillRect(x + d, y + 5 + d, 3, 2); X.fillRect(x + d + (s ? 0 : 2), y + d, 1, 6); X.fillRect(x + d + (s ? -2 : 3), y + 1 + d, 2, 1); } };
  const LUFT = {
    Prustel: (X, t) => { for (let i = 0; i < 4; i++) { const q = (t * 2.4 + i * 0.25) % 1; perle(X, -15 - q * 7 + S(q * 9 + i) * 1.5, -17 - q * 20, i & 1 ? 1 : 2); } },
    Plustrich: (X, t) => { for (let i = 0; i < 2; i++) { const q = (t * 1.3 + i * 0.5) % 1; perle(X, -23 + S(q * 7) * 1.5, -25 - q * 16, 2); } },
    Blubbel: (X, t) => { for (let i = 0; i < 3; i++) { const q = (t * 1.6 + i * 0.34) % 1; perle(X, -14 - q * 10, -17 - q * 24 + S(q * 8 + i) * 1.5, q > 0.4 ? 2 : 1); } },
    Lauschel: (X, t, s) => { for (let i = 0; i < 2; i++) { const q = (t * 1.5 + i * 0.5) % 1; note(X, -14 + i * 15 + S(q * 6 + i) * 2, -30 - q * 13, s); } },
    Nachhorn: (X, t) => { const da = X.globalAlpha; X.strokeStyle = '#fff6d8'; X.lineWidth = 1.5; for (let i = 0; i < 3; i++) { const q = (t * 2 + i / 3) % 1; X.globalAlpha = da * (1 - q); X.beginPath(); X.arc(-13, -34, 6 + q * 14, 3.5, 5.0); X.stroke(); } X.globalAlpha = da; },
  };
  // o wie in 06d_begleiter.js, dazu o.tut: true zeigt die Eigenart sofort, false nie. Ohne Angabe kommt sie im Stehen alle paar Sekunden von selbst
  { const alt = maleGang; maleGang = function (X, mx, fy, o) {
    if (!IST(o.nr) || (o.ruhe > 1500 && !o.geht)) return alt(X, mx, fy, o);
    const wer = WESEN[o.nr].name, A = ART[wer], u = bildNr + o.nr * 97, frei = A.schwebt || gangart(o.nr) === 'schweb', P = o.weg || 0, tut = !o.geht && !o.froh && o.dir !== 1 && (o.tut || (o.tut !== false && u % 480 > 396)), G = gangBild(o.nr, o.dir === 1 ? 'r' : 'f', o.glanz, u % 210 < 7);
    let n = tut ? 4 : o.geht ? A.folge[Math.floor(P / A.takt) & 3] : A.ruhe ? A.folge[Math.floor(u / A.ruhe) & 3] : 0, hoch = (o.froh ? Math.abs(S(bildNr / 6)) * 6 : 0) + (frei ? A.hoch + S(u / 17) * 1.8 : 0), sx = 1, sy = 1, dreh = 0; const vor = o.dir === 3 ? 1 : o.dir === 2 ? -1 : 0;
    if (wer === 'Kräusel') { if (tut) { sx = 1.06; sy = 0.92; } else if (o.geht) { const q = Math.abs(S(P / 16 * Math.PI)); hoch += q * (frei ? 2.5 : 6); sy = 0.92 + q * 0.13; sx = 1.09 - q * 0.12; dreh = S(P / 16 * Math.PI) * 0.07; } else sy = 1 + S(u / 22) * 0.025; }      // hüpft und kippelt
    else if (wer === 'Fransolin') { if (tut) n = [4, 3, 0, 3][u >> 4 & 3]; dreh = S(o.geht ? P / 14 : u / 40) * (o.geht ? 0.06 : 0.035) + vor * (o.geht ? 0.04 : 0); if (o.geht) hoch += Math.abs(S(P / 14)) * 4; }      // tanzt, immer. Im Stehen klappt es sein Rad zu und auf
    else if (wer === 'Prustel') { if (tut) { const q = Math.abs(S(u / 3.2)); sx = 1.05 + q * 0.05; sy = 1.02 + (1 - q) * 0.05; hoch += q; } else if (o.geht) dreh = S(P / 5) * 0.08; }                // zappelt. Und dann muss es doch lachen
    else if (wer === 'Plustrich') { if (tut) sx = sy = 1.09; else if (o.geht) dreh = S(P / 13) * 0.04; }                                                                                              // schaukelt wie ein Ballon mit Rang
    else if (wer === 'Lauschel') { if (o.geht && !n) hoch += 1; dreh = o.geht ? S(P / 8) * 0.05 : 0; }
    else if (wer === 'Nachhorn') { if (o.geht && !n) hoch += 1; if (tut) sy = 1 + Math.abs(S(u / 9)) * 0.03; }
    else if (wer === 'Blubbel') { const q = S((o.geht ? P / 9 : u / 26)); sx = 1 + q * 0.04; sy = 1 - q * 0.04; if (tut) { sx += 0.04; sy += 0.02; } if (o.geht) dreh = vor * 0.08; }                  // wabbelt
    else if (o.geht) dreh = vor * 0.04 + S(P / 12) * 0.03;
    X.save(); X.fillStyle = 'rgba(16,24,20,0.28)'; X.beginPath(); const k = 1 - Math.min(0.45, hoch / 22); X.ellipse(mx, fy, Math.min(17, (G.r.x1 - G.r.x0) * 0.42) * k, 4.4 * k, 0, 0, 7); X.fill();
    X.translate(mx, fy - R(hoch)); if (dreh) X.rotate(dreh); X.scale(o.dir === 3 ? -sx : sx, sy); X.drawImage(G.b, n * G.w, 0, G.w, G.h, -(G.r.x0 + G.r.x1 + 1) / 2, -(G.r.y1 + 1), G.w, G.h); if (tut && LUFT[wer]) LUFT[wer](X, o.tut ? (u % 84) / 84 : (u % 480 - 396) / 84, o.dir === 3); X.restore();
  }; }
  // Girlandra steht in keiner Artenliste, sie wartet
  { const alt = fundorte; fundorte = function (name) { const L = alt(name); if (name === 'Girlandra' && !L.length && KARTEN.ub_grund) L.push(KARTEN.ub_grund.titel + ', wartet dort'); return L; }; }
}
