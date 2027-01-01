'use strict';
// ===================================================================
// NACHHALL  -  Bildkarten: Landschaften, die als fertiges Bild gemalt sind (Stufenland, Leisenarchiv). Anleitung: docs/bildkarten.md
//
// Jede Karte ist eine eigene Landschaft (LANDBILD.melde in js/08t_land.js). Laden, Blende und Rückfall auf die alte Zeichnung gelten also wie überall.
// js/08t_land.js fragt für sie nur drei Dinge: L.eigen.lade (Bilder holen), L.eigen.teile (Boden und Dinge der Karte), L.eigen.male (zeichnen).
//
// WORAUS EINE BILDKARTE BESTEHT (grafik/land/<ordner>/<karte>.webp und <karte>_teile.webp, geschrieben von tools/stufenbogen.py)
//   grund     das ganze Bild. Unten hängen bei Karten mit Schalter die Felder, die in anderen Ständen anders aussehen (flicken)
//   stanzen   Schablonen: Was vor einer Figur steht, wird aus dem Grund ausgeschnitten und nach ihr noch einmal gemalt
//   dinge     Bewegliches und alles mit Bedingung, mit eigenem Bild
//   extras    neue Bilder für die Aufgabendinge der Karte (k.extras). Fehlt ein Name, bleibt das alte Bild. Eine leere Liste heißt: steckt schon im Grund
//   licht     helle Scheiben und Lampen für die Nacht
//   strom     Schablonen für Lava: Der Grund fließt dort und leuchtet nachts
//   <karte>_<zweit>.webp  ein Bild, aus dem boden(X, k) Stücke holt (Wartplatz: alle Ländertore offen). stanzen und licht nennen dort am Ende ihr Tor: [Kennung, 0 zu oder 1 offen]
//   <karte>_kalt.webp  ein zweiter Grund. Er gilt, solange mehr.kalt(k) es sagt (Krater im Aschenland)
//
// BEDINGUNGEN (wenn): 'lach1' Merker gesetzt, '!griff' nicht gesetzt, 'q_horn=2' Merker hat diesen Wert, '@spiegel' Frage aus BILDKARTE.frage. Mit & verbunden müssen alle gelten
// ===================================================================
const BILDKARTE = { ordner: {}, frage: {}, regt: {} };
{
const { neu } = LANDBILD;

// ---------- Anmelden ----------
// angaben: von Hand (docs/bildkarten.md). mehr: { ordner, boden(X, k), innen, kette, dazu(k, t), finster(licht, k), kalt(k), kaltStrom: auch im kalten Bild fließt es } für das, was nicht in Angaben passt
BILDKARTE.karte = (id, angaben, mehr = {}) => { BILDKARTE.ordner[id] = { angaben, mehr }; };
BILDKARTE.bogen = (id, daten) => {
  const { angaben, mehr } = BILDKARTE.ordner[id];
  LANDBILD.melde('bild_' + id, Object.assign({ karten: [id], baum: [], eigen: { lade, teile, male }, ordner: 'stufen', sperren: angaben.sperren || [] }, daten, mehr, { hochbild: daten.hoch, hoch: daten.hoch ? 'hoch' : undefined }));
};

// ---------- Laden ----------
const hole = (L, datei) => new Promise((gut, schlecht) => { const i = new Image(); i.onload = () => (i.decode ? i.decode().then(() => gut(i), () => gut(i)) : gut(i)); i.onerror = () => schlecht(new Error('fehlt: ' + datei)); i.src = 'grafik/land/' + L.ordner + '/' + datei + '.webp?' + L.stand; });
const stueck = (bild, [x, y, w, h]) => { const [c, X] = neu(w, h); X.drawImage(bild, x, y, w, h, 0, 0, w, h); return c; };
async function lade(L) {
  const id = L.karten[0], [grund, bogen] = await Promise.all([hole(L, id), hole(L, id + '_teile')]), aus = (d) => Object.assign({}, d, { b: stueck(bogen, d.b), g: d.g ? stueck(bogen, d.g) : null });
  if (L.kalt) L.grundKalt = await hole(L, id + '_kalt'); if (L.zweit) L.grundZweit = await hole(L, id + '_' + L.zweit); L.stroeme = (L.strom || []).map(s => ({ b: stueck(bogen, s), x: s[4], t: s[5] }));
  L.grund = grund; L.bild = L.hochbild ? { hoch: stueck(bogen, L.hochbild) } : {};
  L.masken = L.stanzen.map(s => stueck(bogen, s)); L.scheiben = L.licht.map(s => ({ b: stueck(bogen, s), x: s[4], t: s[5], y: s[6], l: s[7], tor: s[8] })); L.lose = L.dinge.map(aus); L.neuExtra = {};
  L.lager = {}; for (const n in L.vorrat) L.lager[n] = stueck(bogen, L.vorrat[n]);
  for (const n in L.extras) L.neuExtra[n] = L.extras[n].map(d => typeof d === 'object' ? aus(d) : d);
}

// Ein Bild aus dem Vorrat der Karte k (Angabe vorrat). Ältere Dateien stellen damit ihre Dinge gemalt hin. null, solange die alte Zeichnung zu sehen ist
BILDKARTE.vorrat = (k, n) => { const L = k.gemalt && LANDBILD.laender['bild_' + k.id]; return (L && L.lager && L.lager[n]) || null; };

// Der kalte Grund der Karte k, null ohne gemaltes Bild
BILDKARTE.kaltBild = (k) => { const L = k.gemalt && LANDBILD.laender['bild_' + k.id]; return (L && L.grundKalt) || null; };

// ---------- Bedingungen ----------
Object.assign(BILDKARTE.frage, {
  spiegel: (o) => !!spiegelStand(o.fx, o.fy), sturmaar: () => !!SP.gebunden[wesenNr('Sturmaar')], schleuseleer: () => [8, 9].includes(SP.flags.heide_schleuse || 0), aeonechs: () => !!SP.gebunden[wesenNr('Äonechs')], fels: (o, k) => k.z[o.fy][o.fx] === '^',
});
const gilt = BILDKARTE.gilt = (o, k, wenn = o.wenn) => !wenn || wenn.split('&').every(t => {
  const nicht = t[0] === '!', n = nicht ? t.slice(1) : t, [name, wert] = n.split('='), ja = n[0] === '@' ? BILDKARTE.frage[n.slice(1)](o, k) : wert === undefined ? fl(name) : String(SP.flags[name] || 0) === wert; return !!ja !== nicht;
});

// ---------- Eine Karte zusammensetzen ----------
const LEER = neu(1, 1)[0], istKalt = (k, L) => !!(L.kalt && L.kalt(k));
function grundBild(k, L) {
  const [c, X] = neu(k.w * K2, k.h * K2), stand = k.schalter ? (SP.flags[k.schalter.flag] || 0) % (L.flicken.length + 1) : 0; X.drawImage(istKalt(k, L) ? L.grundKalt : L.grund, 0, 0);
  for (const [sx, sy, x, y] of stand ? L.flicken[stand - 1] : []) X.drawImage(L.grund, sx * K2, sy * K2, K2, K2, x * K2, y * K2, K2, K2);
  if (L.boden) L.boden(X, k); return c;
}
function teile(k, L) {
  const alt = k.teile || (k.bodenJe && k.bodenJe[k.bodenStand] && { boden: k.bodenJe[k.bodenStand] }), boden = alt ? alt.boden : [grundBild(k, L)], D = [];
  const vorn = (alt && alt.vorn) || vordergrund(L, boden[0]);
  D.push(...vorn); for (const o of L.lose) D.push(Object.assign({}, o, { extra: true, bild: o.b }));
  for (let y = 0; y < k.h; y++) for (let x = 0; x < k.w; x++) if ('TE'.includes(k.z[y][x])) { const f = k.z[y][x] === 'T', b = zubehoer(f ? 'beutel' : 'brief'); D.push({ extra: true, x: x * K2 + 16 - (b.width >> 1), t: y * K2 + (f ? 27 : 25) - b.height, y: y * K2 + 31, b }); }
  for (const e of k.extras || []) {
    const wahl = L.neuExtra[e.bild], mitte = e.x * K2 + (e.mitte === undefined ? 16 : e.mitte), y = e.y * K2 + (e.vor || 30);
    if (!wahl) { const b = EXTRA_BILD[e.bild](e, k); if (b) D.push({ extra: true, x: mitte - (b.width >> 1), t: (e.y + 1) * K2 - b.height, y, b }); }
    else if (wahl.length) D.push({ extra: true, mitte, unten: (e.y + 1) * K2, y, wahl, fx: e.x, fy: e.y, x: mitte, t: 0, b: LEER });
  }
  const t = { boden, dinge: D, vorn, kalt: alt ? !!alt.kalt : istKalt(k, L), kaesten: [], leben: D.filter(o => o.wenn || o.wahl || o.regt) }; for (const o of t.leben) stellen(o, k); if (L.dazu) L.dazu(k, t); return t;
}
const vordergrund = (L, boden) => L.stanzen.map(([, , w, h, x, t, y, tor], i) => { const [b, X] = neu(w, h); X.drawImage(L.masken[i], 0, 0); X.globalCompositeOperation = 'source-in'; X.drawImage(boden, x, t, w, h, 0, 0, w, h); return { x, t, y, b, tor, stanze: true, extra: true }; });
// Was gerade zu sehen ist: Bedingung prüfen, bei Aufgabendingen die passende Fassung nehmen. Geändert wird nur, wenn eine andere gilt
function stellen(o, k) {
  if (!o.wahl) { const an = gilt(o, k); if (o.jetzt !== an) { o.jetzt = an; o.b = an ? o.bild : LEER; } return; }
  const w = o.wahl.find(q => typeof q === 'object' && gilt(o, k, q.wenn)) || null; if (o.jetzt === w) return; o.jetzt = w; o.b = w ? w.b : LEER; if (!w) return;
  o.g = w.g; o.l = w.l; o.regt = w.regt; o.x = o.mitte - (w.b.width >> 1) + (w.dx || 0); o.t = o.unten - w.b.height + (w.dy || 0);
}

// ---------- Bewegung ----------
// Jede Art malt ihr Bild b an die Stelle x, y. nr zählt die Bilder, saat ist je Ding anders
const streifen = (X, b, x, y, breit, hub) => { for (let i = 0; i < b.width; i += breit) X.drawImage(b, i, 0, Math.min(breit, b.width - i), b.height, x + i, y + Math.round(hub(i)), Math.min(breit, b.width - i), b.height); };
const windWinkel = (nr) => nr / 137;      // der Winkel der großen Mühle
// Ein Wasserrad mit zehn Speichen: Gischt und Achse bleiben stehen, das Rad dreht sich. Es entsteht aus einem sauberen Fünftel des Bilds, das beim Winkel ab beginnt. Die Achse ist bei achse frei zu sehen
const wasserrad = (ab, achse) => (X, b, x, y, nr) => {
  const mx = 52, my = 42, r = 36, tief = 64, grad = Math.PI / 180, rad = stoff('wasserrad' + ab, () => { const [c, Y] = neu(r * 2, r * 2); for (let i = 0; i < 5; i++) { Y.save(); Y.translate(r, r); Y.rotate(i * 72 * grad); Y.beginPath(); Y.moveTo(0, 0); Y.arc(0, 0, r, (ab - 0.6) * grad, (ab + 72.6) * grad); Y.clip(); Y.drawImage(b, -mx, -my); Y.restore(); } return c; });
  X.save(); X.beginPath(); X.rect(x, y, b.width, b.height); X.arc(x + mx, y + my, r, 0, 7); X.clip('evenodd'); X.drawImage(b, x, y); X.restore();
  X.drawImage(b, achse, my - 5, 8, 10, x + (achse > mx ? mx : mx - r), y + my - 5, r, 10);
  X.save(); X.beginPath(); X.rect(x, y, b.width, tief); X.clip(); X.translate(x + mx, y + my); X.rotate(nr / 60 * (achse > mx ? 1 : -1)); X.drawImage(rad, -r, -r); X.restore(); X.drawImage(b, 0, tief, b.width, b.height - tief, x, y + tief, b.width, b.height - tief);
};
// Tropfen, die von einem Punkt nach beiden Seiten fallen
const spritzer = (mx, my) => (X, b, x, y, nr) => { X.drawImage(b, x, y); X.fillStyle = 'rgba(214,246,255,0.9)'; for (let i = 0; i < 8; i++) { const p = (nr / 44 + i * 0.37) % 1, s = i & 1 ? 1 : -1; X.fillRect(Math.round(x + mx + s * (3 + p * (12 + i * 2))), Math.round(y + my - Math.sin(p * Math.PI) * 9 + p * 24), 2, 2); } };
Object.assign(BILDKARTE.regt, {
  schaf(X, b, x, y, nr, saat) { const t = nr + saat * 7; X.drawImage(b, x + Math.round(Math.sin(t / 190) * 5), y + Math.round(Math.sin(t / 46) * 1.5)); },      // treibt auf der Wolke
  schnur(X, b, x, y, nr, saat) { streifen(X, b, x, y, 4, i => Math.sin(i / b.width * Math.PI) * Math.sin((nr + saat * 9) / 38) * 1.6); },      // an den Enden fest
  feuer(X, b, x, y, nr, saat) { for (let j = 0; j < b.height; j += 2) { const p = Math.min(1, Math.max(0, 1 - (j + 4) / b.height * 1.5)); X.drawImage(b, 0, j, b.width, 2, x + Math.round(p * (Math.sin(nr / 7 + j / 7 + saat) * 2.4 + Math.sin(nr / 4.3 - j / 5) * 1.2)), y + j, b.width, 2); } },      // unten fest, oben züngelt es
  dampf(X, b, x, y, nr, saat) { const p = (nr / 260 + saat / 97) % 1, vor = X.globalAlpha; X.globalAlpha = vor * Math.sin(p * Math.PI) * 0.85; X.drawImage(b, x + Math.round(Math.sin(p * 5 + saat) * 6), y + 16 - Math.round(p * 34)); X.globalAlpha = vor; },
  fahnen(X, b, x, y, nr, saat) { streifen(X, b, x, y, 3, i => i < 8 || i > b.width - 10 ? 0 : Math.sin(nr / 11 - i / 9 + saat) * 1.4); },
  boot(X, b, x, y, nr) { X.drawImage(b, x, y + Math.round(Math.sin(nr / 40) * 1.6)); },
  drachen(X, b, x, y, nr, saat) { X.drawImage(b, x + Math.round(Math.sin(nr / 50 + saat) * 30), y + Math.round(Math.sin(nr / 34 + saat) * 14)); },
  wetterhahn(X, b, x, y, nr) { const f = Math.cos(nr / 9 + 1), w = Math.max(2, Math.abs(f) * b.width); X.save(); X.translate(x + b.width / 2, y); X.scale(f < 0 ? -w / b.width : w / b.width, 1); X.drawImage(b, -b.width / 2, 0); X.restore(); },      // findet die Richtung nicht
  picken(X, b, x, y, nr, saat) { const w = Math.ceil(b.width / 3); for (let i = 0; i < 3; i++) { const p = Math.sin((nr + saat * 13 + i * 71) / 23) > 0.72 && nr >> 3 & 1 ? 1 : 0, br = Math.min(w, b.width - i * w); X.drawImage(b, i * w, 0, br, b.height, x + i * w, y + p, br, b.height); } },      // drei Tiere nebeneinander, mal nickt das eine, mal das andere
  windmuehle(X, b, x, y, nr) { X.save(); X.translate(x + b.width / 2, y + b.height / 2); X.rotate(windWinkel(nr)); X.drawImage(b, -b.width / 2, -b.height / 2); X.restore(); },
  radlinks: wasserrad(278, 6), radrechts: wasserrad(190, 88),      // wohin die Achse zeigt
  brunnen: spritzer(61, 66), springbrunnen: spritzer(55, 34),
  sanduhr(X, b, x, y, nr) { X.drawImage(SANDUHRTURM.glas(nr), x, y); },      // das große Glas in Tausendtor zeigt die Stunde im Spiel
  uhrturm(X, b, x, y) { X.drawImage(b, x, y); const alt = stadtBild('uhrturm', 0, STADT_DING.uhrturm.phase()); X.save(); X.beginPath(); X.arc(x + 62.5, y + 104, 18, 0, 7); X.clip(); X.drawImage(alt, x, y); X.restore(); },      // das Zifferblatt zeigt die Stunde im Spiel
  pendel(X, b, x, y, nr, saat) { const w = Math.sin((nr + saat * 5) / 30) * 2; for (let j = 0; j < b.height; j += 4) X.drawImage(b, 0, j, b.width, 4, x + Math.round(w * j / b.height), y + j, b.width, 4); },
});
const maleDing = (X, o, b, kx, ky, nr) => (BILDKARTE.regt[o.regt] || ((Y, c, x, y) => Y.drawImage(c, x, y)))(X, b, o.x - kx, o.t - ky, nr, (o.x + o.t) % 97);

// ---------- Zeichnen ----------
const glanz = (r, f) => stoff('bildglanz' + r + f, () => { const [c, X] = neu(r * 2, r * 2), g = X.createRadialGradient(r, r, 0, r, r, r); g.addColorStop(0, 'rgba(' + f + ',0.42)'); g.addColorStop(0.35, 'rgba(' + f + ',0.19)'); g.addColorStop(1, 'rgba(' + f + ',0)'); X.fillStyle = g; X.fillRect(0, 0, r * 2, r * 2); return c; });
function male(X, k, L, kx, ky, vw, vh, nr, bew, dunkel, danach) {
  if (L.kalt && k.teile && k.teile.kalt !== istKalt(k, L)) bodenFrei(k);
  const t = kartenTeile(k), sicht = [], im = (o, rand = 0) => o.x - rand < kx + vw && o.x + o.b.width + rand > kx && o.t - rand < ky + vh && o.t + o.b.height + rand > ky; if (L.innen) dunkel = 0;
  X.fillStyle = L.farbe; X.fillRect(0, 0, vw, vh); X.drawImage(t.boden[0], -kx, -ky); if (!t.kalt || L.kaltStrom) fliessen(X, L, t, kx, ky, vw, vh, nr); for (const o of t.leben) stellen(o, k); if (L.bewege) L.bewege(k, t, nr);
  for (const o of t.dinge) if (im(o, o.rand)) sicht.push(o); for (const o of bew) sicht.push(o); sicht.sort((a, b) => a.y - b.y);
  for (const o of sicht) if (o.regt) maleDing(X, o, o.b, kx, ky, nr); else if (o.b) X.drawImage(o.b, o.x - kx, o.t - ky); else o.z(X);
  if (danach) danach(X); rauch(X, L, kx, ky, vw, vh, nr); if (dunkel > 0) nacht(X, k, L, t, kx, ky, vw, vh, nr, dunkel, im);
}
// ---------- Lava ----------
// Der Grund schwankt zeilenweise hinter der Schablone. Nachts bleibt die Dunkelheit über der Lava weg, auch über dem, was davor steht: Es wird ja angeleuchtet
const BLATT = {}, blatt = (n, w, h) => { const b = BLATT[n] || (BLATT[n] = neu(w, h)); if (b[0].width < w || b[0].height < h) { b[0].width = Math.max(b[0].width, w); b[0].height = Math.max(b[0].height, h); } else b[1].clearRect(0, 0, w, h); b[1].globalCompositeOperation = 'source-over'; b[1].globalAlpha = 1; return b; };
const ZEILE = 3, inSicht = (s, kx, ky, vw, vh) => s.x < kx + vw && s.x + s.b.width > kx && s.t < ky + vh && s.t + s.b.height > ky;
function fliessen(X, L, t, kx, ky, vw, vh, nr) {
  for (const s of L.stroeme) {
    if (!inSicht(s, kx, ky, vw, vh)) continue; const x0 = Math.max(s.x, kx), y0 = Math.max(s.t, ky), w = Math.ceil(Math.min(s.x + s.b.width, kx + vw) - x0), h = Math.ceil(Math.min(s.t + s.b.height, ky + vh) - y0), [c, Y] = blatt('lava', w, h), ab = ((y0 % ZEILE) + ZEILE) % ZEILE;
    for (let j = -ab; j < h; j += ZEILE) { const y = y0 + j; Y.drawImage(t.boden[0], x0, y, w, ZEILE, Math.round(Math.sin(y / 13 + nr / 31) * 2.6 + Math.sin(y / 5.3 - nr / 47) * 1.4), j, w, ZEILE); }
    Y.globalCompositeOperation = 'destination-in'; Y.drawImage(s.b, x0 - s.x, y0 - s.t, w, h, 0, 0, w, h); X.drawImage(c, 0, 0, w, h, x0 - kx, y0 - ky, w, h);
  }
}
function schatten(X, stroeme, kx, ky, vw, vh, dunkel) {
  const farbe = 'rgba(18,22,78,' + (0.48 * dunkel).toFixed(3) + ')', da = stroeme.filter(s => inSicht(s, kx, ky, vw, vh)); if (!da.length) { X.fillStyle = farbe; X.fillRect(0, 0, vw, vh); return; }
  const w = Math.ceil(vw), h = Math.ceil(vh), [c, Y] = blatt('nacht', w, h); Y.fillStyle = farbe; Y.fillRect(0, 0, w, h); Y.globalCompositeOperation = 'destination-out'; Y.globalAlpha = 0.85; for (const s of da) Y.drawImage(s.b, s.x - kx, s.t - ky); X.drawImage(c, 0, 0, w, h, 0, 0, w, h);
}
function trifftFluegel(o, x, y, nr) {
  const b = o.b, w = windWinkel(nr), dx = x - o.x - b.width / 2, dy = y - o.t - b.height / 2, a = Math.round(dx * Math.cos(w) + dy * Math.sin(w) + b.width / 2), c = Math.round(dy * Math.cos(w) - dx * Math.sin(w) + b.height / 2); if (a < 0 || c < 0 || a >= b.width || c >= b.height) return false;
  o.dicht = o.dicht || b.getContext('2d').getImageData(0, 0, b.width, b.height).data; return o.dicht[(c * b.width + a) * 4 + 3] > 120;
}
function nacht(X, k, L, t, kx, ky, vw, vh, nr, dunkel, im) {
  const fluegel = t.dinge.filter(o => o.regt === 'windmuehle' && im(o));      // was ein Flügel gerade verdeckt, leuchtet nicht
  const lampen = [...(L.finster ? L.scheiben.filter(s => !L.finster(s, k)) : L.scheiben).map(s => ({ o: s, b: s.b, l: [s.l] })), ...t.dinge.filter(o => o.g && o.b !== LEER).map(o => ({ o, b: o.g, l: o.l.map(l => [o.x + l[0], o.t + l[1], l[2], l[3]]) }))].filter(q => im(q.o, 50) && !fluegel.some(f => f.y > q.o.y && q.l.some(l => trifftFluegel(f, l[0], l[1], nr))));
  X.save(); schatten(X, t.kalt && !L.kaltStrom ? [] : L.stroeme, kx, ky, vw, vh, dunkel);
  for (const { o, b, l } of lampen) {
    X.globalAlpha = Math.min(1, dunkel); X.globalCompositeOperation = 'source-over'; if (o.regt) maleDing(X, o, b, kx, ky, nr); else X.drawImage(b, o.x - kx, o.t - ky); X.globalCompositeOperation = 'lighter';
    for (const [x, y, r, art] of l) { X.globalAlpha = dunkel * (art === 1 ? 0.6 : 1); if (art === 2) X.globalAlpha = dunkel * (0.8 + 0.2 * Math.sin(nr / 5 + x) * Math.sin(nr / 7)); const R = r < 4 ? 10 : Math.min(art === 2 ? 60 : 40, 16 + r * 2), g = glanz(R, art === 1 ? '255,206,130' : art === 2 ? '255,150,60' : '255,184,88'); X.drawImage(g, Math.round(x - R - kx), Math.round(y - R - ky)); }
  }
  X.restore();
}
function rauch(X, L, kx, ky, vw, vh, nr) {
  for (const [x, y] of L.rauch || []) { if (x + 40 < kx || x - 20 > kx + vw || y < ky || y - 60 > ky + vh) continue; for (let i = 0; i < 5; i++) { const p = ((nr / 150 + i / 5 + x * 0.013) % 1), r = 2.5 + p * 7; X.fillStyle = 'rgba(244,240,236,' + (0.34 * (1 - p) * Math.min(1, p * 6)).toFixed(3) + ')'; X.beginPath(); X.ellipse(x - kx + Math.sin(p * 5 + i) * 3 + p * 12, y - ky - p * 44, r, r * 0.8, 0, 0, 7); X.fill(); } }
}
}
