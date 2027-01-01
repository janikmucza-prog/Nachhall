'use strict';
// ===================================================================
// NACHHALL  -  Glut und Flut: was man sieht. Abfragen nur über GLUTFLUT, hier wird nichts entschieden
// STUECK[name](bild) gibt ein kleines Bild zurück. Noch sind es einfache Platzhalter aus Code. Die gemalten Bilder kommen vom Zeichen-Chat (Liste in docs/glutflut.md),
// dann wird nur dieses Verzeichnis getauscht. Unterkante gleich Unterkante des Feldes, Mitte gleich Mitte.
// ===================================================================
{
  const G = GLUTFLUT, Z = ZUZWEIT, FEST_UNTEN = -9990;
  // Jedes Tor hat Farbe und Zeichen, seine Platte dieselben. Ein Hebel hat zwei Tore in seiner Farbe und zeigt auf das offene
  const FARBE = { a: '#f0b840', b: '#58b8f0', c: '#e088d0', d: '#86d070', e: '#f08850', y: '#f4e08a', z: '#9ae8dc', 0: '#f0b840', 1: '#b898f8', 2: '#86d070' }, FORM = { a: 'kreis', b: 'raute', c: 'kreuz', d: 'eck', e: 'dreieck', y: 'uhr', z: 'uhr' }, TORHEBEL = { H: 0, I: 0, J: 1, K: 1, L: 2, M: 2 };
  function zeichen(m, x, y, form, f) {
    if (form === 'kreis') { m.el(x, y, 4, 4, f); m.el(x, y, 1.6, 1.6, '#23262c'); } else if (form === 'raute') vieleck(m, [[x, y - 5], [x + 5, y], [x, y + 5], [x - 5, y]], f); else if (form === 'kreuz') { m.re(x - 1, y - 4, 3, 9, f); m.re(x - 4, y - 1, 9, 3, f); } else if (form === 'eck') m.re(x - 4, y - 4, 8, 8, f);
    else if (form === 'dreieck') vieleck(m, [[x, y - 5], [x + 5, y + 4], [x - 5, y + 4]], f); else if (form === 'uhr') { vieleck(m, [[x - 4, y - 5], [x + 5, y - 5], [x, y]], f); vieleck(m, [[x, y], [x + 5, y + 5], [x - 4, y + 5]], f); } else if (form === 'links') vieleck(m, [[x - 5, y], [x + 4, y - 5], [x + 4, y + 5]], f); else if (form === 'rechts') vieleck(m, [[x + 5, y], [x - 4, y - 5], [x - 4, y + 5]], f);
  }
  const P = STEIN.map(hexVon), malt = (key, w, h, fn, rand) => stoff('gf_' + key, () => { const m = mal(w, h, 7); fn(m); return rand ? umriss(m.c, rand) : m.c; });
  const STUECK = {
    feuer: (n) => malt('feuer' + n, 32, 42, (m) => { m.re(0, 12, 32, 30, '#5a1e14'); for (let i = 0; i < 26; i++) m.re(hashI(i, 1, 9) * 30, 12 + hashI(i, 2, 9) * 28, 3, 2, i % 3 ? '#8a2c16' : '#d8561c'); for (const [x, y, k] of [[5, 26, 0], [16, 24, 1], [27, 26, 2], [10, 40, 3], [22, 40, 4]]) { const h = 15 + 5 * Math.sin((n + k * 1.7) * 1.57), b = (Math.cos((n + k) * 1.57)) * 2; vieleck(m, [[x - 6, y], [x - 4, y - h * 0.5], [x + b, y - h], [x + 4, y - h * 0.45], [x + 6, y]], '#e8541c'); vieleck(m, [[x - 4, y], [x + b * 0.5, y - h * 0.7], [x + 4, y]], '#f8a024'); vieleck(m, [[x - 2, y], [x, y - h * 0.4], [x + 2, y]], '#fff0a0'); } }),
    wasser: (n) => malt('wasser' + n, 32, 32, (m) => { for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { const w = Math.sin((x + y * 0.5) / 32 * Math.PI * 4 + n * 2.1) + Math.sin((y * 2 - x) / 32 * Math.PI * 2 - n * 2.1); m.px(x, y, w > 1.5 ? '#bdf0f4' : w > 0.6 ? '#3f9cd0' : w > -0.8 ? '#2f80bc' : '#266ca6'); } }),
    schlick: () => malt('schlick', 32, 32, (m) => { for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { const w = Math.sin(x / 32 * Math.PI * 4 + Math.sin(y / 32 * Math.PI * 2) * 2) + Math.sin(y / 32 * Math.PI * 6); m.px(x, y, w > 1.3 ? '#8a9a3a' : w > 0 ? '#5f7030' : '#4a5a28'); } for (const [x, y, r] of [[8, 9, 3], [22, 20, 4], [12, 26, 2]]) { m.el(x, y, r, r, '#9cac4a'); m.el(x - 1, y - 1, r * 0.4, r * 0.4, '#dce8a0'); } }),
    platte: (art, tief) => malt('platte' + art + tief, 32, 28, (m) => { const t = tief ? 3 : 0, f = FARBE[art]; m.re(3, 7, 26, 19, '#23262c'); m.re(4, 4 + t, 24, 18, P[4]); m.re(4, 4 + t, 24, 2, P[5]); m.re(4, 22 + t, 24, 4 - t, P[2]); m.re(7, 7 + t, 18, 12, tief ? f : P[2]); zeichen(m, 16, 13 + t, FORM[art], tief ? '#fffdf0' : f); }),
    tor: (form, f) => malt('tor' + form + f, 32, 48, (m) => { m.re(1, 2, 30, 45, P[2]); m.re(1, 2, 30, 3, P[5]); m.re(1, 2, 4, 45, P[4]); m.re(27, 2, 4, 45, P[1]); for (let i = 0; i < 4; i++) m.re(6 + i * 6, 6, 2, 41, P[1]); for (const [a, b, c, d] of [[2, 10, 30, 20], [3, 40, 28, 30], [8, 4, 4, 30]]) { m.li(a, b, c, d, '#6a4a2c'); m.li(a, b + 1, c, d + 1, '#4a321e'); } m.el(16, 24, 10, 10, '#23262c'); m.el(16, 24, 9, 9, P[1]); zeichen(m, 16, 24, form, f); }, '#16181c'),
    torOffen: (f) => malt('torOffen' + f, 32, 32, (m) => { m.re(1, 22, 30, 8, '#16181c'); m.re(2, 23, 28, 3, P[3]); m.re(13, 23, 6, 2, f); }),
    steg: () => malt('steg', 32, 32, (m) => { m.re(0, 0, 32, 32, '#3a4620'); for (let i = 0; i < 2; i++) { m.re(2, 1 + i * 16, 28, 13, P[3]); m.re(2, 1 + i * 16, 28, 2, P[5]); m.re(2, 13 + i * 16, 28, 2, P[1]); } }),
    hebel: (n, an) => malt('hebel' + n + an, 32, 38, (m) => { const f = FARBE[n], x = an ? 26 : 6; m.re(5, 26, 22, 10, P[2]); m.re(5, 26, 22, 2, P[5]); m.re(13, 23, 6, 4, P[1]); for (let i = -1; i < 2; i++) m.li(16 + i, 25, x + i, 9, '#8a6a44'); m.el(x, 8, 4.5, 4.5, f); m.el(x - 1, 7, 1.5, 1.5, '#fffdf0'); zeichen(m, 16, 31, an ? 'rechts' : 'links', f); }, '#16181c'),
    stein: (glut) => malt('stein' + glut, 18, 20, (m) => { const [a, b, c] = glut ? ['#b02828', '#f05a48', '#ffd0c0'] : ['#2850b0', '#4a96f0', '#d0f0ff']; vieleck(m, [[9, 2], [16, 8], [9, 18], [2, 8]], b); vieleck(m, [[9, 2], [16, 8], [9, 18]], a); m.re(5, 6, 4, 2, c); }, '#1a1420'),
    ziel: (glut) => malt('ziel' + glut, 32, 32, (m) => { const f = glut ? '#e86a30' : '#4aa0e8'; m.el(16, 16, 15, 14, P[1]); m.el(16, 16, 14, 13, f); m.el(16, 16, 11, 10, P[3]); if (glut) { vieleck(m, [[9, 22], [11, 13], [16, 7], [20, 14], [23, 22]], f); vieleck(m, [[13, 22], [16, 14], [19, 22]], '#ffe08a'); } else for (let i = 0; i < 3; i++) for (let x = 0; x < 15; x++) m.re(9 + x, 11 + i * 5 + Math.sin(x / 2.3) * 1.6, 1, 2, i === 1 ? '#d0f0ff' : f); }),
    laterne: (glut) => malt('laterne' + glut, 12, 17, (m) => { const [a, b] = glut ? ['#f8a024', '#fff0a0'] : ['#4aa8f0', '#d8f6ff']; m.re(4, 1, 4, 2, '#8a7a5a'); m.re(2, 4, 8, 2, '#8a7a5a'); m.re(3, 6, 6, 7, a); m.re(5, 7, 2, 5, b); m.re(2, 13, 8, 2, '#6a5a3e'); }, '#1a1420'),
    eingang: () => malt('eingang', 68, 78, (m) => { m.re(8, 18, 52, 58, P[2]); m.re(8, 18, 52, 3, P[5]); m.re(8, 18, 5, 58, P[4]); m.re(55, 18, 5, 58, P[1]); for (let y = 26; y < 74; y += 12) { m.re(8, y, 52, 1, P[1]); } m.el(34, 46, 15, 16, '#14161c'); m.re(19, 46, 30, 30, '#14161c'); for (const [x, s] of [[6, 1], [62, -1], [20, 1], [46, -1]]) for (let j = 0; j < 64; j++) { const q = x + Math.sin(j / 9 + x) * 4 * s; m.re(q - 2, 12 + j, 5, 1, j % 5 ? '#6a4a2c' : '#8a6440'); m.re(q + 2, 12 + j, 1, 1, '#3e2a1a'); } for (let i = 0; i < 40; i++) m.re(6 + m.r() * 54, 12 + m.r() * 12, 4, 2, i % 2 ? '#2e5a38' : '#6a9c52'); }, '#16181c'),
  };

  // ---------- Der Raum: alter Tempelstein. Fehlt das gemalte Bild, malt ihn der vorhandene Tempelboden ----------
  for (const id in G.RAEUME) UMGEBUNG[id] = UMGEBUNG.tempel1;
  { const alt = innenBild; innenBild = function (k) { return k.glutflut ? tempelBoden(Object.assign({}, k, { tempel: 1, tore: [] })) : alt(k); }; }
  { const alt = kartenTeile; kartenTeile = function (k) { const t = alt(k); if (k.glutflut && !t.saeulen) { t.saeulen = true; saeulen(k, t.dinge); } return t; }; }

  // ---------- Alles, was darin liegt und steht ----------
  function raum(X, k, kx, ky, nr, bew) {
    const L = G.lies(G.RAEUME[k.glutflut]), l = G.lauf, wo = (x, y) => [x * 32 - kx, y * 32 - ky], male = (b, x, y, h) => { const [a, c] = wo(x, y); X.drawImage(b, a + 16 - (b.width >> 1), c + 32 - b.height - (h || 0)); }, stein = l.fertig ? -1 : G.steine(), hebel = G.hebel();
    bew.push({ y: FEST_UNTEN, z() {
      for (const p in L.becken) { const [x, y] = p.split(',').map(Number), c = L.becken[p]; if (c !== '^') male(c === '~' ? STUECK.wasser((nr >> 4) % 3) : STUECK.schlick(), x, y); } for (const p in L.becken) if (L.becken[p] === '^') { const [x, y] = p.split(',').map(Number); male(STUECK.feuer(((nr >> 3) + x * 3 + y) & 3), x, y); }
      male(STUECK.ziel(true), ...L.ziel.glut); male(STUECK.ziel(false), ...L.ziel.flut); const wir = [[W.s.x, W.s.y]], w = Z.woIst(); if (w && w.karte === k.id) wir.push([w.x, w.y]);
      for (const p of L.platten) { const tief = wir.some(q => q[0] === p.x && q[1] === p.y); male(STUECK.platte(p.art, tief ? 1 : 0), p.x, p.y, 2); const r = 'yz'.includes(p.art) && G.sandRest(p.art); if (r) { const [a, c] = wo(p.x, p.y); X.fillStyle = '#16181c'; X.fillRect(a + 3, c - 5, 26, 5); X.fillStyle = FARBE[p.art]; X.fillRect(a + 4, c - 4, 24 * r, 3); } }
      for (const q in L.tore) { const t = L.tore[q]; if (G.tor(t)) male(t.steg ? STUECK.steg() : STUECK.torOffen(farbe(t.art)), t.x, t.y); else if (t.steg) { male(STUECK.schlick(), t.x, t.y); const [a, c] = wo(t.x, t.y); X.globalAlpha = 0.35; X.drawImage(STUECK.steg(), a, c); X.globalAlpha = 1; } }
    } });
    for (const q in L.tore) { const t = L.tore[q]; if (!t.steg && !G.tor(t)) bew.push({ y: t.y * 32 + 0.2, z: () => male(STUECK.tor(form(t.art), farbe(t.art)), t.x, t.y) }); }
    L.hebel.forEach((h, n) => bew.push({ y: h.y * 32 + 0.2, z: () => male(STUECK.hebel(n, hebel >> n & 1), h.x, h.y) })); L.steine.forEach((s, i) => { if (!(stein >> i & 1)) bew.push({ y: s.y * 32 + 0.1, z: () => male(STUECK.stein(s.glut), s.x, s.y, 6 + Math.round(Math.sin(nr / 16 + i * 2) * 2)) }); });
    const traeger = (px, py, dir, glut, y) => bew.push({ y: dir === 1 ? y - 0.05 : y + 0.05, z() { const x = Math.round(px * 2) - kx + 16 + [11, 11, -9, 9][dir], u = Math.round(py * 2) - ky + 21, b = STUECK.laterne(glut), r = 44 + Math.sin(nr / 7) * 2, g = X.createRadialGradient(x, u, 2, x, u, r); g.addColorStop(0, glut ? 'rgba(255,170,60,0.42)' : 'rgba(90,190,255,0.42)'); g.addColorStop(1, 'rgba(0,0,0,0)'); X.fillStyle = g; X.fillRect(x - r, u - r, r * 2, r * 2); X.drawImage(b, x - (b.width >> 1), u - 7); } });
    traeger(W.s.px, W.s.py, W.s.dir, l.glut, W.s.py * 2 + 1); const F = Z.freund; if (F && F.karte === k.id) traeger(F.px, F.py, F.dir, !l.glut, F.py * 2 + 0.5);
  }
  const farbe = (art) => FARBE[TORHEBEL[art] !== undefined ? TORHEBEL[art] : art.toLowerCase()], form = (art) => TORHEBEL[art] !== undefined ? 'HJL'.includes(art) ? 'links' : 'rechts' : FORM[art.toLowerCase()];
  function tuer(X, T, kx, ky, bew) { const [[x, y], [x1]] = T.tuer.felder, b = STUECK.eingang(), a = (x + x1 + 1) * 16 - (b.width >> 1) - kx, c = y * 32 + 32 - b.height - ky; bew.push({ y: y * 32 + 0.5, z() { X.drawImage(b, a, c); X.drawImage(STUECK.laterne(true), a + 10, c + 34); X.drawImage(STUECK.laterne(false), a + b.width - 22, c + 34); } }); }
  { const alt = zeichneKarte; zeichneKarte = function (X, k, kx, ky, vw, vh, nr, bew, ...r) {
    if (bew && W && k === W.karte) { const neu = []; if (k.glutflut && G.lauf && G.lauf.raum === k.glutflut) raum(X, k, kx, ky, nr, neu); for (const T of G.TEMPEL) if (T.tuer.karte === k.id) tuer(X, T, kx, ky, neu); bew.unshift(...neu); } return alt(X, k, kx, ky, vw, vh, nr, bew, ...r); }; }      // vorn anstellen: die eigene Figur bleibt der letzte Eintrag
  G.STUECK = STUECK;
}
