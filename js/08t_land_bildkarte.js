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
//
// BEDINGUNGEN (wenn): 'lach1' Merker gesetzt, '!griff' nicht gesetzt, 'q_horn=2' Merker hat diesen Wert, '@spiegel' Frage aus BILDKARTE.frage. Mit & verbunden müssen alle gelten
// ===================================================================
const BILDKARTE = { ordner: {}, frage: {}, regt: {} };
{
const { neu } = LANDBILD;

// ---------- Anmelden ----------
// angaben: von Hand (docs/bildkarten.md). mehr: { ordner, boden(X, k), innen } für das, was nicht in Angaben passt
BILDKARTE.karte = (id, angaben, mehr = {}) => { BILDKARTE.ordner[id] = { angaben, mehr }; };
BILDKARTE.bogen = (id, daten) => {
  const { angaben, mehr } = BILDKARTE.ordner[id];
  LANDBILD.melde('bild_' + id, Object.assign({ karten: [id], baum: [], eigen: { lade, teile, male }, ordner: 'stufen', sperren: angaben.sperren || [] }, daten, mehr, { hochbild: daten.hoch, hoch: 'hoch' }));
};

// ---------- Laden ----------
const hole = (L, datei) => new Promise((gut, schlecht) => { const i = new Image(); i.onload = () => (i.decode ? i.decode().then(() => gut(i), () => gut(i)) : gut(i)); i.onerror = () => schlecht(new Error('fehlt: ' + datei)); i.src = 'grafik/land/' + L.ordner + '/' + datei + '.webp?' + L.stand; });
const stueck = (bild, [x, y, w, h]) => { const [c, X] = neu(w, h); X.drawImage(bild, x, y, w, h, 0, 0, w, h); return c; };
async function lade(L) {
  const id = L.karten[0], [grund, bogen] = await Promise.all([hole(L, id), hole(L, id + '_teile')]), aus = (d) => Object.assign({}, d, { b: stueck(bogen, d.b), g: d.g ? stueck(bogen, d.g) : null });
  L.grund = grund; L.bild = L.hochbild ? { hoch: stueck(bogen, L.hochbild) } : {};
  L.masken = L.stanzen.map(s => stueck(bogen, s)); L.scheiben = L.licht.map(s => ({ b: stueck(bogen, s), x: s[4], t: s[5], y: s[6], l: s[7] })); L.lose = L.dinge.map(aus); L.neuExtra = {};
  for (const n in L.extras) L.neuExtra[n] = L.extras[n].map(d => typeof d === 'object' ? aus(d) : d);
}

// ---------- Bedingungen ----------
Object.assign(BILDKARTE.frage, {
  spiegel: (o) => !!spiegelStand(o.fx, o.fy), sturmaar: () => !!SP.gebunden[wesenNr('Sturmaar')], aeonechs: () => !!SP.gebunden[wesenNr('Äonechs')], fels: (o, k) => k.z[o.fy][o.fx] === '^',
});
const gilt = BILDKARTE.gilt = (o, k, wenn = o.wenn) => !wenn || wenn.split('&').every(t => {
  const nicht = t[0] === '!', n = nicht ? t.slice(1) : t, [name, wert] = n.split('='), ja = n[0] === '@' ? BILDKARTE.frage[n.slice(1)](o, k) : wert === undefined ? fl(name) : String(SP.flags[name] || 0) === wert; return !!ja !== nicht;
});

// ---------- Eine Karte zusammensetzen ----------
const LEER = neu(1, 1)[0];
function grundBild(k, L) {
  const [c, X] = neu(k.w * K2, k.h * K2), stand = k.schalter ? (SP.flags[k.schalter.flag] || 0) % (L.flicken.length + 1) : 0; X.drawImage(L.grund, 0, 0);
  for (const [sx, sy, x, y] of stand ? L.flicken[stand - 1] : []) X.drawImage(L.grund, sx * K2, sy * K2, K2, K2, x * K2, y * K2, K2, K2);
  if (L.boden) L.boden(X, k); return c;
}
function teile(k, L) {
  const alt = k.teile || (k.bodenJe && k.bodenJe[k.bodenStand] && { boden: k.bodenJe[k.bodenStand] }), boden = alt ? alt.boden : [grundBild(k, L)], D = [];
  const vorn = (alt && alt.vorn) || L.stanzen.map(([, , w, h, x, t, y], i) => { const [b, X] = neu(w, h); X.drawImage(L.masken[i], 0, 0); X.globalCompositeOperation = 'source-in'; X.drawImage(boden[0], x, t, w, h, 0, 0, w, h); return { x, t, y, b, stanze: true }; });
  D.push(...vorn); for (const o of L.lose) D.push(Object.assign({}, o, { extra: true, bild: o.b }));
  for (let y = 0; y < k.h; y++) for (let x = 0; x < k.w; x++) if ('TE'.includes(k.z[y][x])) { const f = k.z[y][x] === 'T', b = zubehoer(f ? 'beutel' : 'brief'); D.push({ extra: true, x: x * K2 + 16 - (b.width >> 1), t: y * K2 + (f ? 27 : 25) - b.height, y: y * K2 + 31, b }); }
  for (const e of k.extras || []) {
    const wahl = L.neuExtra[e.bild], mitte = e.x * K2 + (e.mitte === undefined ? 16 : e.mitte), y = e.y * K2 + (e.vor || 30);
    if (!wahl) { const b = EXTRA_BILD[e.bild](e, k); if (b) D.push({ extra: true, x: mitte - (b.width >> 1), t: (e.y + 1) * K2 - b.height, y, b }); }
    else if (wahl.length) D.push({ extra: true, mitte, unten: (e.y + 1) * K2, y, wahl, fx: e.x, fy: e.y, x: mitte, t: 0, b: LEER });
  }
  const t = { boden, dinge: D, vorn, kaesten: [], leben: D.filter(o => o.wenn || o.wahl || o.regt) }; for (const o of t.leben) stellen(o, k); return t;
}
// Was gerade zu sehen ist: Bedingung prüfen, bei Aufgabendingen die passende Fassung nehmen. Geändert wird nur, wenn eine andere gilt
function stellen(o, k) {
  if (!o.wahl) { const an = gilt(o, k); if (o.jetzt !== an) { o.jetzt = an; o.b = an ? o.bild : LEER; } return; }
  const w = o.wahl.find(q => typeof q === 'object' && gilt(o, k, q.wenn)) || null; if (o.jetzt === w) return; o.jetzt = w; o.b = w ? w.b : LEER; if (!w) return;
  o.g = w.g; o.l = w.l; o.regt = w.regt; o.x = o.mitte - (w.b.width >> 1) + (w.dx || 0); o.t = o.unten - w.b.height + (w.dy || 0);
}

// ---------- Bewegung ----------
// Jede Art malt ihr Bild b an die Stelle x, y. nr zählt die Bilder, saat ist je Ding anders
const streifen = (X, b, x, y, breit, hub) => { for (let i = 0; i < b.width; i += breit) X.drawImage(b, i, 0, Math.min(breit, b.width - i), b.height, x + i, y + Math.round(hub(i)), Math.min(breit, b.width - i), b.height); };
Object.assign(BILDKARTE.regt, {
  schaf(X, b, x, y, nr, saat) { const t = nr + saat * 7; X.drawImage(b, x + Math.round(Math.sin(t / 190) * 5), y + Math.round(Math.sin(t / 46) * 1.5)); },      // treibt auf der Wolke
  schnur(X, b, x, y, nr, saat) { streifen(X, b, x, y, 4, i => Math.sin(i / b.width * Math.PI) * Math.sin((nr + saat * 9) / 38) * 1.6); },      // an den Enden fest
  fahnen(X, b, x, y, nr, saat) { streifen(X, b, x, y, 3, i => i < 8 || i > b.width - 10 ? 0 : Math.sin(nr / 11 - i / 9 + saat) * 1.4); },
  pendel(X, b, x, y, nr, saat) { const w = Math.sin((nr + saat * 5) / 30) * 2; for (let j = 0; j < b.height; j += 4) X.drawImage(b, 0, j, b.width, 4, x + Math.round(w * j / b.height), y + j, b.width, 4); },
});
const maleDing = (X, o, b, kx, ky, nr) => (BILDKARTE.regt[o.regt] || ((Y, c, x, y) => Y.drawImage(c, x, y)))(X, b, o.x - kx, o.t - ky, nr, (o.x + o.t) % 97);

// ---------- Zeichnen ----------
const glanz = (r, f) => stoff('bildglanz' + r + f, () => { const [c, X] = neu(r * 2, r * 2), g = X.createRadialGradient(r, r, 0, r, r, r); g.addColorStop(0, 'rgba(' + f + ',0.42)'); g.addColorStop(0.35, 'rgba(' + f + ',0.19)'); g.addColorStop(1, 'rgba(' + f + ',0)'); X.fillStyle = g; X.fillRect(0, 0, r * 2, r * 2); return c; });
function male(X, k, L, kx, ky, vw, vh, nr, bew, dunkel, danach) {
  const t = kartenTeile(k), sicht = [], im = (o, rand = 0) => o.x - rand < kx + vw && o.x + o.b.width + rand > kx && o.t - rand < ky + vh && o.t + o.b.height + rand > ky; if (L.innen) dunkel = 0;
  X.fillStyle = L.farbe; X.fillRect(0, 0, vw, vh); X.drawImage(t.boden[0], -kx, -ky); for (const o of t.leben) stellen(o, k);
  for (const o of t.dinge) if (im(o)) sicht.push(o); for (const o of bew) sicht.push(o); sicht.sort((a, b) => a.y - b.y);
  for (const o of sicht) if (o.regt) maleDing(X, o, o.b, kx, ky, nr); else if (o.b) X.drawImage(o.b, o.x - kx, o.t - ky); else o.z(X);
  if (danach) danach(X); rauch(X, L, kx, ky, vw, vh, nr); if (dunkel > 0) nacht(X, L, t, kx, ky, vw, vh, nr, dunkel, im);
}
function nacht(X, L, t, kx, ky, vw, vh, nr, dunkel, im) {
  const lampen = [...L.scheiben.map(s => ({ o: s, b: s.b, l: [s.l] })), ...t.dinge.filter(o => o.g && o.b !== LEER).map(o => ({ o, b: o.g, l: o.l.map(l => [o.x + l[0], o.t + l[1], l[2], l[3]]) }))].filter(q => im(q.o, 50));
  X.save(); X.fillStyle = 'rgba(18,22,78,' + (0.48 * dunkel).toFixed(3) + ')'; X.fillRect(0, 0, vw, vh);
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
