'use strict';
// ===================================================================
// NACHHALL  -  Spielkern: Eingabe, Anzeige, Welt, Kampf, Menues, Spielstand
// ===================================================================
const LW = 240, LH = 160, SCHRIFT = "'DotGothic16','Trebuchet MS',Verdana,sans-serif", SGR = 1.12, SPEICHER = 'nachhall_spielstand_v1';
let cv, ctx, SC = 4, bildNr = 0;
let SP = null;                          // Spielstand
let W = null;                           // Welt zur Laufzeit
let K = null;                           // laufender Kampf
const UI = [];                          // Stapel der Fenster
let sperre = 0, modus = 'titel';
const gehalten = {}, gedr = {};
const zufall = (n) => Math.floor(Math.random() * n);

// ---------- Ton ----------
let AC = null, tonAn = true, liedId = null, liedSchritt = 0, liedZeit = null;
const LIEDER = {
  titel: { t: 300, n: [57, 0, 64, 0, 69, 0, 64, 0, 60, 0, 67, 0, 72, 0, 67, 0, 55, 0, 62, 0, 67, 0, 62, 0, 57, 0, 64, 0, 69, 0, 76, 0] },
  dorf: { t: 230, n: [72, 0, 69, 67, 64, 0, 67, 0, 69, 72, 74, 0, 72, 0, 69, 0, 67, 0, 64, 62, 60, 0, 62, 0, 64, 67, 69, 0, 67, 0, 0, 0], b: [48, 53, 55, 48] },
  weg: { t: 190, n: [64, 67, 71, 0, 72, 71, 67, 0, 64, 62, 64, 0, 67, 0, 0, 0, 69, 71, 74, 0, 76, 74, 71, 0, 69, 67, 69, 0, 71, 0, 0, 0], b: [52, 48, 50, 52] },
  halle: { t: 210, n: [62, 0, 65, 69, 0, 67, 65, 0, 62, 0, 60, 62, 0, 0, 65, 0, 67, 0, 70, 74, 0, 72, 70, 0, 69, 0, 67, 65, 0, 0, 62, 0], b: [50, 46, 48, 50] },
  kampf: { t: 130, n: [69, 0, 69, 72, 0, 69, 76, 0, 74, 0, 72, 69, 0, 67, 69, 0, 65, 0, 65, 69, 0, 65, 72, 0, 71, 0, 69, 68, 0, 64, 68, 0], b: [45, 45, 41, 40] },
  sieg: { t: 150, n: [72, 76, 79, 84, 0, 79, 84, 0, 0, 0, 0, 0, 0, 0, 0, 0], b: [48, 48, 48, 48], einmal: true },
};
function tonStart() { if (AC || !tonAn) return; try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { AC = null; } }
function ton(midi, dauer, art, laut) {
  if (!AC || !tonAn) return;
  try { const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime; o.type = art || 'square'; o.frequency.value = 440 * Math.pow(2, (midi - 69) / 12); g.gain.setValueAtTime(laut || 0.05, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dauer); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + dauer + 0.02); } catch (e) { }
}
function klick() { ton(84, 0.05, 'square', 0.04); }
function lied(id) {
  if (liedId === id) return; liedId = id; liedSchritt = 0; if (liedZeit) clearTimeout(liedZeit);
  const tick = () => { const L = LIEDER[liedId]; if (!L) return; const i = liedSchritt % L.n.length; if (L.einmal && liedSchritt >= L.n.length) return; if (L.n[i]) ton(L.n[i], L.t / 1000 * 1.8, 'square', 0.035); if (L.b && i % 8 === 0) ton(L.b[(i / 8) % L.b.length], L.t / 1000 * 7, 'triangle', 0.07); liedSchritt++; liedZeit = setTimeout(tick, L.t); };
  tick();
}

// ---------- Zeichenhilfen ----------
function tx(s, x, y, o) {
  // fett: die duenne Rasterschrift bekommt eine feine Kontur in der eigenen Farbe, das bleibt sauberer als kuenstlicher Fettdruck
  o = o || {}; const g = (o.g || 8) * SGR; ctx.font = g + 'px ' + SCHRIFT; ctx.textBaseline = 'alphabetic'; ctx.textAlign = o.a || 'left';
  const yy = y + (o.g || 8), d = g / 16; ctx.lineJoin = 'miter'; ctx.miterLimit = 2; ctx.lineWidth = g / (g > 16 ? 22 : 38);
  if (o.schatten) { ctx.fillStyle = ctx.strokeStyle = o.schatten; ctx.fillText(s, x + d * 1.5, yy + d * 1.5); if (o.fett) ctx.strokeText(s, x + d * 1.5, yy + d * 1.5); }
  ctx.fillStyle = ctx.strokeStyle = o.c || '#2a2438'; ctx.fillText(s, x, yy); if (o.fett) ctx.strokeText(s, x, yy);
}
function breite(s, g) { ctx.font = (g || 8) * SGR + 'px ' + SCHRIFT; return ctx.measureText(s).width; }
function kasten(x, y, w, h, o) {
  // Rahmen in halben Punkten: dunkle Kontur mit runden Ecken, Goldrand mit Glanz und Schatten, innere Fuge, Flaeche
  o = o || {}; const r = (a, b, c, d, f) => { ctx.fillStyle = f; ctx.fillRect(x + a / 2, y + b / 2, c / 2, d / 2); }, W2 = w * 2, H2 = h * 2;
  r(2, 0, W2 - 4, H2, '#2a2438'); r(0, 2, W2, H2 - 4, '#2a2438'); r(1, 1, W2 - 2, H2 - 2, '#2a2438');
  r(2, 2, W2 - 4, H2 - 4, o.rand || '#d8a84a');
  r(2, 2, W2 - 4, 1, 'rgba(255,255,255,0.5)'); r(2, 2, 1, H2 - 4, 'rgba(255,255,255,0.5)');
  r(2, H2 - 3, W2 - 4, 1, 'rgba(60,30,0,0.35)'); r(W2 - 3, 2, 1, H2 - 4, 'rgba(60,30,0,0.35)');
  r(4, 4, W2 - 8, H2 - 8, '#4a3e50');
  r(5, 5, W2 - 10, H2 - 10, o.c || '#f6efdc');
  r(5, 5, W2 - 10, 1, 'rgba(255,255,255,0.7)'); r(5, H2 - 7, W2 - 10, 2, 'rgba(120,90,40,0.13)');
}
function balken(x, y, w, anteil, farbe) {
  ctx.fillStyle = '#2a2438'; ctx.fillRect(x - 1, y - 1, w + 2, 5); ctx.fillRect(x - 1.5, y - 0.5, w + 3, 4);
  ctx.fillStyle = '#4a4458'; ctx.fillRect(x, y, w, 3); ctx.fillStyle = '#625c70'; ctx.fillRect(x, y + 1.5, w, 1.5);
  const b = Math.max(anteil > 0 ? 1 : 0, Math.round(w * 2 * Math.max(0, Math.min(1, anteil))) / 2);
  ctx.fillStyle = farbe || (anteil > 0.5 ? '#58c058' : anteil > 0.2 ? '#e8c030' : '#e05040'); ctx.fillRect(x, y, b, 3);
  ctx.fillStyle = 'rgba(255,255,255,0.42)'; ctx.fillRect(x, y + 0.5, b, 1); ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.fillRect(x, y + 2.5, b, 0.5);
}
function umbruch(text, maxW, g) { const out = []; for (const absatz of String(text).split('\n')) { let z = ''; for (const wort of absatz.split(' ')) { const t = z ? z + ' ' + wort : wort; if (breite(t, g) > maxW && z) { out.push(z); z = wort; } else z = t; } out.push(z); } return out; }
const BILD_CACHE = {};
function wesenBild(nr, sicht, glanz, mini) { const key = nr + (sicht || 'f') + (glanz ? 'g' : '') + (mini ? 'm' : ''); if (!BILD_CACHE[key]) BILD_CACHE[key] = wesenCanvas(WESEN[nr], { view: sicht === 'r' || sicht === 'R' ? 'back' : 'front', gross: sicht === 'R', shiny: glanz, mini: mini }); return BILD_CACHE[key]; }
function schattenOval(cx, cy, rx, ry) { ctx.fillStyle = 'rgba(10,30,20,0.3)'; for (let j = -ry * 2; j < ry * 2; j++) { const d = (j + 0.5) / (ry * 2), hw = Math.round(Math.sqrt(1 - d * d) * rx * 2) / 2; ctx.fillRect(Math.round(cx * 2) / 2 - hw, Math.round(cy * 2) / 2 + j / 2, hw * 2, 0.5); } }
function typSchild(t, x, y) { ctx.fillStyle = '#2a2438'; ctx.fillRect(x + 0.5, y, 29, 9); ctx.fillRect(x, y + 0.5, 30, 8); ctx.fillStyle = TYP_RGB[t]; ctx.fillRect(x + 1, y + 1, 28, 7); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(x + 1, y + 1, 28, 1); ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fillRect(x + 1, y + 7, 28, 1); tx(TYP_NAME[t], x + 15, y + 1, { g: 6, a: 'center', c: ['licht', 'funke', 'sturm', 'frost', 'traum', 'erz', 'schlicht'].includes(t) ? '#2a2438' : '#fff' }); }

// ---------- Warten und Fenster ----------
const wartende = [];
function pause(n) { return new Promise(r => wartende.push({ n, r })); }
function fenster(w) { UI.push(w); return new Promise(r => { w.fertig = (v) => { const i = UI.indexOf(w); if (i >= 0) UI.splice(i, 1); r(v); }; }); }
function sag(text, o) {
  o = o || {}; const zeilen = umbruch(text, 222, 8), seiten = []; for (let i = 0; i < zeilen.length; i += 3) seiten.push(zeilen.slice(i, i + 3));
  let s = 0, z = 0; const lang = () => seiten[s].join('').length;
  return fenster({
    merk: 'text:' + String(text).slice(0, 60),
    zeichne() { z += 1.2; kasten(0, 116, 240, 44); if (o.wer) { kasten(4, 104, breite(o.wer, 7) + 12, 14, { c: '#fff7e6' }); tx(o.wer, 10, 107, { g: 7, c: '#8a4a2a' }); } let n = Math.floor(z); for (let i = 0; i < seiten[s].length; i++) { const t = seiten[s][i].slice(0, Math.max(0, n)); n -= seiten[s][i].length; tx(t, 9, 122 + i * 11.5); } if (z >= lang() && (bildNr >> 4) % 2) { ctx.fillStyle = '#c85040'; ctx.fillRect(226, 150, 5, 2); ctx.fillRect(227, 152, 3, 1); ctx.fillRect(228, 153, 1, 1); } },
    taste(k) { if (k !== 'a' && k !== 'b') return; if (z < lang()) { z = 999; return; } klick(); if (s < seiten.length - 1) { s++; z = 0; } else this.fertig(); },
  });
}
async function rede(texte, wer) { for (const t of [].concat(texte)) await sag(t, { wer }); }
function wahl(opts, o) {
  o = o || {}; const sp = o.spalten || 1, zh = o.zh || 12, sicht = o.sicht || 7; let i = o.start || 0, ab = 0;
  const w = o.w || Math.max(...opts.map(t => breite(String(t.text || t), 8))) * sp + 22 * sp, zeilen = Math.min(sicht, Math.ceil(opts.length / sp)), h = zeilen * zh + 10, x = o.x !== undefined ? o.x : 240 - w - 2, y = o.y !== undefined ? o.y : 114 - h;
  return fenster({
    merk: o.merk,
    zeichne() { kasten(x, y, w, h, o); if (o.titel) tx(o.titel, x + 6, y - 9, { g: 7, c: '#fff', schatten: '#2a2438' }); for (let k = 0; k < zeilen * sp; k++) { const n = ab * sp + k; if (n >= opts.length) break; const cx0 = x + 6 + (k % sp) * ((w - 8) / sp), cy0 = y + 6 + Math.floor(k / sp) * zh, e = opts[n]; if (n === i) { ctx.fillStyle = '#c85040'; ctx.fillRect(cx0, cy0 + 1, 2, 5); ctx.fillRect(cx0 + 2, cy0 + 2, 1, 3); ctx.fillRect(cx0 + 3, cy0 + 3, 1, 1); } tx(String(e.text || e), cx0 + 7, cy0 - 1, { c: e.grau ? '#9a94a8' : '#2a2438' }); if (e.rechts) tx(e.rechts, x + w - 6, cy0 - 1, { a: 'right', c: '#6a5a4a', g: 7 }); } if (o.info) o.info(i); },
    taste(k) { const alt = i; if (k === 'up') i -= sp; else if (k === 'down') i += sp; else if (k === 'left' && sp > 1) i--; else if (k === 'right' && sp > 1) i++; else if (k === 'a') { klick(); return this.fertig(i); } else if (k === 'b' && o.ab !== false) return this.fertig(-1); i = (i + opts.length) % opts.length; if (i !== alt) ton(76, 0.03, 'square', 0.03); if (i < ab * sp) ab = Math.floor(i / sp); if (i >= (ab + sicht) * sp) ab = Math.floor(i / sp) - sicht + 1; },
  });
}
async function frage(text, wer) { const p = sag(text, { wer }); await pause(1); const f = UI[UI.length - 1]; f.taste = () => { }; const r = await wahl(['Ja', 'Nein'], { x: 190, y: 78, w: 48, ab: true }); f.fertig(); await p; return r === 0; }

// ---------- Spielstand ----------
function neuerStand(name) { return { v: 1, name, karte: 'haus_spieler', x: 4, y: 4, dir: 0, team: [], gehege: [], beutel: {}, geld: 500, zeichen: [], gesehen: {}, gebunden: {}, flags: {}, zeit: 0, rast: { karte: 'haus_spieler', x: 4, y: 4 }, briefe: 0 }; }
// Der Stand liegt immer im Browser. Laeuft das Spiel als Claude Artefakt, liegt er zusaetzlich im Konto und wandert so mit auf andere Geraete.
const WOLKE = { doc: null, bereit: false, stand: null, t: 0, laeuft: false, nochmal: false, zuletzt: 0, geladenT: 0, frage: false, fertig: null };
WOLKE.fertig = (async () => {
  try {
    if (!window.claude || typeof window.claude.use !== 'function') return;
    const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]); if (!db || !user) return;
    const id = await user.id(); if (!id) return;
    WOLKE.doc = db.doc('data/users/' + id + '/spielstand');
    const snap = await WOLKE.doc.get();
    if (snap && snap.exists) { const d = snap.data() || {}, st = JSON.parse(d.stand || 'null'); if (st && st.v === 1 && st.name) { WOLKE.stand = st; WOLKE.t = d.t || st.gespeichert || 1; } }
    else if (!snap || (snap.metadata && snap.metadata.fromCache)) return;      // nichts im Zwischenspeicher heisst nicht, dass nichts gespeichert ist: dann nie schreiben
    WOLKE.bereit = true;
    if (modus === 'welt' && SP && WOLKE.stand && WOLKE.t > WOLKE.geladenT + 1000) WOLKE.frage = true;   // Antwort kam erst nach dem Start
  } catch (e) { }
})();
async function wolkeSchreib() {
  if (!WOLKE.bereit || WOLKE.frage || !SP) return;
  if (WOLKE.laeuft) { WOLKE.nochmal = true; return; }
  WOLKE.laeuft = true; WOLKE.zuletzt = Date.now();
  try { await WOLKE.doc.set({ v: 1, t: SP.gespeichert || Date.now(), stand: JSON.stringify(SP) }); WOLKE.stand = null; } catch (e) { }
  WOLKE.laeuft = false; if (WOLKE.nochmal) { WOLKE.nochmal = false; wolkeSchreib(); }
}
function speichern(leise) {
  if (!SP || !W) return false; let ok = false;
  SP.karte = W.karte.id; SP.x = W.s.x; SP.y = W.s.y; SP.dir = W.s.dir; SP.gespeichert = Date.now();
  try { localStorage.setItem(SPEICHER, JSON.stringify(SP)); ok = true; } catch (e) { }
  if (WOLKE.bereit && !WOLKE.frage) { ok = true; if (!leise || Date.now() - WOLKE.zuletzt > 45000) wolkeSchreib(); }
  return ok;
}
function laden() {
  let lokal = null; try { const st = JSON.parse(localStorage.getItem(SPEICHER) || 'null'); if (st && st.v === 1 && st.name) lokal = st; } catch (e) { }
  if (WOLKE.stand && (!lokal || WOLKE.t > (lokal.gespeichert || 0))) return WOLKE.stand;
  return lokal;
}
function gib(item, n) { SP.beutel[item] = (SP.beutel[item] || 0) + (n || 1); if (SP.beutel[item] <= 0) delete SP.beutel[item]; }
function heileTeam() { for (const k of SP.team) { k.kp = maxKP(k); k.zustand = null; for (const a of k.att) a.e = ATTACKEN[a.id] ? ATTACKEN[a.id].einsaetze : 10; } }
function nacht() { const f = (SP.zeit % 2400) / 2400; return f >= 0.65 && f < 0.95; }
function ersterFitter() { return SP.team.find(k => k.kp > 0); }

// ---------- Welt ----------
function kachel(x, y) { const k = W.karte; return y < 0 || x < 0 || y >= k.h || x >= k.w ? '#' : k.z[y][x]; }
function sichererPlatz(k, x, y) {
  const start = (k.tore || [])[0]; if (!start) return [x, y];
  const seen = new Set(), offen = [[start[0], start[1]]]; let best = null, bd = 1e9;
  while (offen.length) { const [a, b] = offen.pop(); for (const [dx, dy] of N4) { const c = a + dx, e = b + dy, key = c + ',' + e; if (seen.has(key) || !frei(c, e)) continue; seen.add(key); offen.push([c, e]); const d = Math.abs(c - x) + Math.abs(e - y); if (d < bd && !(k.tore || []).some(t => t[0] === c && t[1] === e)) { bd = d; best = [c, e]; } } }
  return best || [x, y];
}
function ladeKarte(id, x, y, dir) {
  const k = KARTEN[id];
  W = { karte: k, s: { x, y, px: x * TS, py: y * TS, dir: dir === undefined ? (W ? W.s.dir : 0) : dir, geht: 0, schritt: 0 }, fig: [], wesen: [], titelT: 150 };
  for (const f of k.figuren || []) { if (f.id === 'wache' && SP.flags.starter) continue; if (f.id === 'bo_zelt' && SP.flags.boKampf) continue; if (f.id === 'ilva' && SP.flags.zeichen1) continue; W.fig.push(Object.assign({}, f)); }
  if (id === 'halle1' && SP.flags.halle1_offen) oeffneHalle();
  // Ein Spielstand aus einer frueheren Fassung kann auf einem Feld stehen, das heute ein Haus oder Baum ist: dann auf das naechste erreichbare Feld
  if (!frei(x, y) && !(k.tore || []).some(t => t[0] === x && t[1] === y)) { const p = sichererPlatz(k, x, y); W.s.x = p[0]; W.s.y = p[1]; W.s.px = p[0] * TS; W.s.py = p[1] * TS; }
  for (const it of k.items || []) if (SP.flags[it.flag] && k.z[it.y][it.x] !== '.') { k.z[it.y][it.x] = '.'; k.neu = true; }
  if (k.wesen) for (let i = 0; i < k.wesen.zahl; i++) setzeWesen();
  lied(k.musik || 'weg');
}
function setzeWesen() {
  const k = W.karte, n = nacht(), arten = k.wesen.arten.filter(a => a[4] === 'nacht' ? n : true), sum = arten.reduce((s, a) => s + a[3], 0);
  let r = Math.random() * sum, art = arten[0]; for (const a of arten) { r -= a[3]; if (r <= 0) { art = a; break; } }
  for (let v = 0; v < 60; v++) { const x = zufall(k.w), y = zufall(k.h); if (k.z[y][x] !== ',' || W.wesen.some(e => e.x === x && e.y === y) || (Math.abs(x - W.s.x) + Math.abs(y - W.s.y) < 4)) continue; W.wesen.push({ nr: wesenNr(art[0]), lv: art[1] + zufall(art[2] - art[1] + 1), x, y, px: x * TS, py: y * TS, t: 30 + zufall(90), selten: art[4] === 'selten', glanz: Math.random() < 1 / 8192 }); return; }
}
function figurBei(x, y) { return W.fig.find(f => f.x === x && f.y === y); }
function frei(x, y) { const c = kachel(x, y); return !FEST.includes(c) && c !== 'L' && !figurBei(x, y); }
const DX = [0, 0, -1, 1], DY = [1, -1, 0, 0];     // 0 unten, 1 oben, 2 links, 3 rechts
function oeffneHalle() { const z = KARTEN.halle1.z; for (let x = 1; x < 10; x++) z[3][x] = '_'; z[5][2] = 'Q'; z[5][8] = 'Q'; KARTEN.halle1.neu = true; }

function weltSchritt() {
  const s = W.s; SP.zeit += 1 / 60;
  if (W.titelT > 0) W.titelT--;
  // Kreaturen bewegen
  for (const e of W.wesen) {
    const zx = e.x * TS, zy = e.y * TS; if (e.px !== zx) e.px += Math.sign(zx - e.px) * 0.5; if (e.py !== zy) e.py += Math.sign(zy - e.py) * 0.5;
    if (--e.t > 0 || sperre || UI.length) continue; e.t = 40 + zufall(100);
    let d = zufall(4); const nah = Math.abs(e.x - s.x) + Math.abs(e.y - s.y);
    if (e.selten && nah < 4) { d = Math.abs(e.x - s.x) > Math.abs(e.y - s.y) ? (e.x > s.x ? 3 : 2) : (e.y > s.y ? 0 : 1); e.t = 12; }
    const nx = e.x + DX[d], ny = e.y + DY[d];
    if (kachel(nx, ny) === ',' && !W.wesen.some(o => o !== e && o.x === nx && o.y === ny)) { e.x = nx; e.y = ny; if (nx === s.x && ny === s.y && !s.geht) { wildKampf(e); return; } }
  }
  if (W.karte.wesen && W.wesen.length < W.karte.wesen.zahl && bildNr % 420 === 0) setzeWesen();
  if (sperre || UI.length) return;
  if (s.geht > 0) {
    const tempo = gehalten.b ? 2 : 1; s.geht -= tempo; s.px += DX[s.dir] * tempo; s.py += DY[s.dir] * tempo; s.schritt += tempo;
    if (s.geht <= 0) { s.px = s.x * TS; s.py = s.y * TS; angekommen(); }
    return;
  }
  if (gedr.m) { klick(); hauptMenue(); return; }
  if (gedr.a) { ansprechen(); return; }
  for (const [k, d] of [['down', 0], ['up', 1], ['left', 2], ['right', 3]]) if (gehalten[k]) {
    s.dir = d; let nx = s.x + DX[d], ny = s.y + DY[d];
    if (kachel(nx, ny) === 'L' && d === 0 && frei(nx, ny + 1)) { ny += 1; s.y = ny; s.geht = 32; ton(72, 0.1, 'square', 0.04); return; }
    if (frei(nx, ny)) { s.x = nx; s.y = ny; s.geht = 16; }
    return;
  }
}
function angekommen() {
  const s = W.s, k = W.karte;
  const tor = (k.tore || []).find(t => t[0] === s.x && t[1] === s.y);
  if (tor) { ton(60, 0.08, 'triangle', 0.06); ladeKarte(tor[2], tor[3], tor[4]); return; }
  const e = W.wesen.find(o => o.x === s.x && o.y === s.y); if (e) { wildKampf(e); return; }
  for (const f of W.fig) {       // Blickkontakt
    if (!f.kampf || SP.flags['k_' + f.id] || !f.sicht) continue;
    for (let i = 1; i <= f.sicht; i++) { const x = f.x + DX[f.dir] * i, y = f.y + DY[f.dir] * i; if (x === s.x && y === s.y) { trainerKampf(f, true); return; } if (!frei(x, y)) break; }
  }
}
async function ereignis(fn) { sperre++; try { await fn(); } catch (err) { console.error(err); UI.length = 0; K = null; } sperre--; if (sperre === 0 && modus === 'welt' && W && !K) speichern(true); }
function ansprechen() {
  const s = W.s; let x = s.x + DX[s.dir], y = s.y + DY[s.dir]; if (kachel(x, y) === 'c') { x += DX[s.dir]; y += DY[s.dir]; }
  const f = figurBei(x, y), c = kachel(x, y), k = W.karte, pos = x + ',' + y;
  if (f) { f.dir = [1, 0, 3, 2][s.dir]; if (f.kampf && !SP.flags['k_' + f.id]) return trainerKampf(f, false); if (f.kampf) return ereignis(() => rede(f.kampf.nach, f.kampf.name)); if (f.fn) return ereignis(() => EREIGNIS[f.fn](f)); return ereignis(() => rede(f.text)); }
  if (c === 'S' && k.schilder && k.schilder[pos]) return ereignis(() => sag(k.schilder[pos]));
  if (c === 'K') return ereignis(() => sag(k.ranken || 'Dichte Ranken.'));
  if (c === 'T') { const it = (k.items || []).find(i => i.x === x && i.y === y); if (it) return ereignis(async () => { ton(79, 0.2, 'square', 0.05); await sag(it.text); gib(it.item, it.n); SP.flags[it.flag] = 1; if (it.item === 'brief') SP.briefe++; k.z[y][x] = '.'; k.neu = true; await sag(ITEMS[it.item].name + ' eingesteckt.'); }); }
  if (c === 'o' && k.koerbe) return ereignis(() => EREIGNIS.korb(k.koerbe[pos]));
  if (c === 'P' || c === 'Q') return ereignis(() => EREIGNIS.pflanze(x));
  if (c === 'b') return ereignis(() => sag('Weich. Aber jetzt ist keine Zeit zum Schlafen.'));
  if (c === 'k') return ereignis(() => sag('Bücher, Gläser, getrocknete Blätter. Alles ein bisschen staubig.'));
}

const EREIGNIS = {
  async mama() { await rede(['Da bist du ja. Du siehst müde aus.', 'Setz dich kurz. So. Jetzt geht es allen wieder gut.'], 'Mama'); heileTeam(); ton(72, 0.3, 'triangle', 0.08); if (!SP.flags.starter) await rede('Ilva ist im Dorf! Ihr Zelt steht im Osten. Sie wollte dich sehen.', 'Mama'); },
  async wacheWurzelheim() { await rede(['Ohne Kreatur in den Farn? Kommt nicht in Frage.', 'Geh zu Ilva. Ihr Zelt steht dort drüben.'], 'Torwächter'); },
  async ilva() {
    if (!SP.flags.starter) return rede(['Ah! Du bist… Moment, ich hab es aufgeschrieben. Irgendwo.', 'Egal. In den drei Körben sitzen drei Kreaturen. Eine davon möchte mit dir gehen.', 'Schau in die Körbe. Und tritt nicht auf meine Notizen.'], 'Ilva');
    if (!SP.flags.boKampf) return rede('Bo scharrt schon mit den Füßen. Sprich mit ihm.', 'Ilva');
    await rede(['Jede Kreatur trägt einen Rest von etwas, das die Welt vergessen hat.', 'Jeder Eintrag in deiner Chronik holt ein Stück davon zurück. Ich halte das für Forschung.', 'Die Hüterin Imme in Blätterdach kennt einen alten Reim. Hör ihn dir an. Und schreib mir!'], 'Ilva');
  },
  async korb(name) {
    if (SP.flags.starter) return sag(name === SP.flags.starter ? 'Der Korb ist leer. Ein paar Haare liegen noch darin.' : 'Die Kreatur im Korb schaut dich an und gähnt.');
    const nr = wesenNr(name), w = WESEN[nr];
    const vorschau = { zeichne() { kasten(70, 12, 100, 100); ctx.drawImage(wesenBild(nr), 88, 16, 64, 64); tx(w.name, 120, 82, { a: 'center', fett: true }); typSchild(w.t1, 105, 95); }, taste() { } }, vp = fenster(vorschau);
    const ja = await frage('Im Korb sitzt ' + w.name + ', Typ ' + TYP_NAME[w.t1] + '. Möchtest du mit ' + w.name + ' gehen?');
    vorschau.fertig(); await vp;
    if (!ja) return;
    SP.team.push(neueKreatur(nr, 5)); SP.flags.starter = name; SP.gesehen[nr] = 1; SP.gebunden[nr] = 1; gib('siegel', 5); gib('heiltee', 2);
    ton(72, 0.12, 'square', 0.05); await pause(8); ton(79, 0.3, 'square', 0.05);
    await sag(w.name + ' klettert aus dem Korb und stupst dich an.');
    await rede(['Wunderbar! Hier, deine Chronik. Und fünf Siegel.', 'Ein Siegel ist ein kleines Versprechen: Du bindest eine Kreatur, und sie vertraut dir. Schwäch sie vorher, dann gelingt es leichter.'], 'Ilva');
    await sag('Chronik, 5 Siegel und 2 Heiltee erhalten.');
    W.fig = W.fig.filter(f => f.id !== 'wache');
  },
  async boZelt() {
    if (!SP.flags.starter) return rede(['Ich war zuerst da! Aber Ilva sagt, du darfst zuerst wählen.', 'Mach schon. Ich nehme dann die, die deine ärgert.'], 'Bo');
    const gegen = { Knospel: 'Zündel', Zündel: 'Plitsch', Plitsch: 'Knospel' }[SP.flags.starter];
    await rede(['Dann nehme ich ' + gegen + '. Ha!', 'Komm, einmal ausprobieren. Nur zum Spaß!'], 'Bo');
    const sieg = await kampf([neueKreatur(wesenNr(gegen), 5)], { name: 'Bo', geld: 100, ohneStrafe: true });
    heileTeam();
    await rede(sieg ? ['Nicht schlecht! Aber ich bin trotzdem zuerst in Blätterdach.', 'Bis dann, Schnecke!'] : ['Gewonnen! Mach dir nichts draus, ich bin halt schneller.', 'Wir sehen uns in Blätterdach!'], 'Bo');
    SP.flags.boKampf = 1; W.fig = W.fig.filter(f => f.id !== 'bo_zelt');
    await rede('Der Junge rennt immer. Geh du in Ruhe. Durch das Südtor kommst du auf den Farnpfad.', 'Ilva');
  },
  async rasthaus() {
    await rede('Willkommen im Rasthaus. Ruht euch aus, das kostet nichts.', 'Wirtin');
    heileTeam(); SP.rast = { karte: W.karte.id, x: 4, y: 3 }; for (const m of [60, 64, 67, 72]) { ton(m, 0.25, 'triangle', 0.08); await pause(9); }
    await rede('So. Alle wieder munter. Komm gut weiter!', 'Wirtin');
  },
  async kraemer() {
    await rede('Siegel, Tee und Sud. Was darf es sein?', 'Krämer');
    const waren = ['siegel', 'heiltee', 'kraeutersud', 'klartee', 'weckwurz']; if (SP.zeichen.length) waren.splice(1, 0, 'silbersiegel');
    for (; ;) {
      const i = await wahl(waren.map(id => ({ text: ITEMS[id].name, rechts: ITEMS[id].preis + ' M' })).concat([{ text: 'Fertig' }]), { x: 96, y: 8, w: 140, titel: 'Geld: ' + SP.geld + ' M', info(n) { if (waren[n]) { kasten(0, 116, 240, 44); umbruch(ITEMS[waren[n]].text, 222).forEach((z, q) => tx(z, 9, 122 + q * 11.5)); tx('Im Beutel: ' + (SP.beutel[waren[n]] || 0), 9, 146, { g: 7, c: '#6a5a4a' }); } } });
      if (i < 0 || i >= waren.length) break;
      const it = ITEMS[waren[i]]; if (SP.geld < it.preis) { await rede('Dafür reicht dein Geld nicht.', 'Krämer'); continue; }
      SP.geld -= it.preis; gib(waren[i], 1); ton(84, 0.08, 'square', 0.05);
    }
    await rede('Beehre mich bald wieder.', 'Krämer');
  },
  async pflanze(x) {
    if (SP.flags.halle1_offen) return sag('Die Pflanze wiegt sich wach hin und her.');
    const z = W.karte.z, folge = W.folge || (W.folge = []);
    if (x === 5) { W.folge = []; z[5][2] = 'P'; z[5][8] = 'P'; W.karte.neu = true; ton(50, 0.3, 'square', 0.06); return sag('Die mittlere Pflanze ist hellwach und schnappt nach dir. Die anderen schlafen erschrocken wieder ein.'); }
    const seite = x === 2 ? 'L' : 'R'; if (folge.includes(seite)) return sag('Diese Pflanze ist schon wach.');
    if (seite === 'R' && !folge.includes('L')) { ton(50, 0.3, 'square', 0.06); return sag('Die rechte Pflanze kichert kurz und schläft sofort wieder ein. Vielleicht ist die Reihenfolge falsch.'); }
    folge.push(seite); z[5][x] = 'Q'; W.karte.neu = true; ton(seite === 'L' ? 67 : 72, 0.25, 'triangle', 0.08);
    await sag(seite === 'L' ? 'Du stupst die linke Pflanze an. Sie gähnt und blinzelt.' : 'Du stupst die rechte Pflanze an. Sie lacht leise.');
    if (folge.length === 2) { SP.flags.halle1_offen = 1; oeffneHalle(); for (const m of [60, 64, 67, 72, 76]) { ton(m, 0.2, 'triangle', 0.08); await pause(6); } await sag('Die Ranken wachen auf und ziehen sich zurück. Der Weg zur Hüterin ist frei.'); }
  },
  async imme(f) {
    if (SP.flags.zeichen1) return rede(['Links gähnt, rechts lacht, die Mitte wacht. Seltsam, oder?', 'Seit du hier warst, summt die Halle nachts ein bisschen. Als würde sie sich erinnern.'], 'Imme');
    await rede(['Du hast die Pflanzen geweckt. Dann kennst du den Reim.', 'Ich bin Imme, Hüterin von Blätterdach. Meine Kreaturen sind klein und viele. Zeig mir, was du gebunden hast!'], 'Imme');
    const sieg = await kampf([neueKreatur(wesenNr('Piekel'), 9), neueKreatur(wesenNr('Grashupf'), 9), neueKreatur(wesenNr('Dornwacht'), 11)], { name: 'Hüterin Imme', geld: 600, lied: 'halle' });
    if (!sieg) return;
    SP.flags.zeichen1 = 1; SP.zeichen.push('Wimmelzeichen'); gib('silbersiegel', 3);
    for (const m of [67, 72, 76, 79, 84]) { ton(m, 0.25, 'square', 0.06); await pause(7); }
    await sag('Du erhältst das Wimmelzeichen und 3 Silbersiegel.');
    await rede(['Das Zeichen gehört dir. Und der Reim auch, wenn du willst.', 'Links gähnt, rechts lacht, die Mitte wacht. Meine Großmutter sagte, er sei älter als der Wald.', 'Ich halte das für einen Zeitvertreib. Aber die Ranken hören darauf. Komisch, nicht?'], 'Imme');
    await sag('Der Weg nach Süden wird noch freigeschnitten. Hier endet der erste Abschnitt von Nachhall. Fortsetzung folgt.');
  },
};

// ---------- Kampf ----------
function stufenMal(n) { return n >= 0 ? (2 + n) / 2 : 2 / (2 - n); }
function kWert(seite, i) {                 // Kampfwert mit Stufen und Zustand
  const k = seite.k; let v = wertVon(k, i) * stufenMal(seite.st[i] || 0);
  if (i === 5) { if (k.zustand && k.zustand.art === 'durchnaesst') v *= 0.5; if (seite.rueckenwind > 0) v *= 2; }
  return v;
}
function wildKampf(e) { ereignis(async () => { W.wesen = W.wesen.filter(o => o !== e); const k = neueKreatur(e.nr, e.lv); k.glanz = e.glanz; await kampf([k], { wild: true }); }); }
function trainerKampf(f, gesehen) {
  ereignis(async () => {
    if (gesehen) { f.ruf = 40; ton(88, 0.15, 'square', 0.06); await pause(40); }
    await rede(f.kampf.vor, f.kampf.name);
    const sieg = await kampf(f.kampf.team.map(t => neueKreatur(wesenNr(t[0]), t[1])), { name: f.kampf.name, geld: f.kampf.geld });
    if (sieg) { SP.flags['k_' + f.id] = 1; await rede(f.kampf.nach, f.kampf.name); }
  });
}
async function kampf(gegner, o) {
  o = o || {}; const altesLied = liedId; lied(o.lied || 'kampf');
  const neuSeite = (k, eigen) => ({ k, eigen, st: {}, zeig: k.kp, x: 0, blink: 0, rueckenwind: 0, ruestung: false, weg: false, teil: true });
  K = { ich: neuSeite(ersterFitter(), true), er: neuSeite(gegner[0], false), o, gegner, fx: null, text: '', flucht: 0, ein: 60 };
  const melde = async (t) => { await sag(t); };
  const sehe = (k) => { SP.gesehen[k.nr] = 1; }; sehe(K.er.k);
  const teil = new Set([K.ich.k]);
  await pause(40);
  await melde(o.wild ? 'Ein wildes ' + wesenName(K.er.k) + (K.er.k.glanz ? ' mit seltsamem Glanz' : '') + ' taucht auf!' : o.name + ' fordert dich heraus!');
  if (!o.wild) await melde(o.name + ' schickt ' + wesenName(K.er.k) + '.');
  let ergebnis = null;                      // 'sieg' | 'niederlage' | 'flucht' | 'gebunden'

  const schaden = (von, ziel, a) => {
    const lv = von.k.lv, koerp = a.art === 'koerperlich';
    let A = kWert(von, koerp ? 1 : 3), D = kWert(ziel, koerp ? 2 : 4);
    const zu = von.k.zustand && von.k.zustand.art; if (koerp && zu === 'brand') A *= 0.5; if (!koerp && zu === 'frostbiss') A *= 0.5;
    const w = WESEN[ziel.k.nr], v = WESEN[von.k.nr], typ = typWirkung(a.typ, w.t1, w.t2), bonus = a.typ !== 'schlicht' && (v.t1 === a.typ || v.t2 === a.typ) ? 1.5 : 1, voll = Math.random() < 1 / 16;
    let s = Math.floor((Math.floor(2 * lv / 5 + 2) * a.staerke * A / D) / 50 + 2) * bonus * typ * (voll ? 1.5 : 1) * (0.85 + Math.random() * 0.15);
    if (ziel.ruestung) { s *= 0.5; ziel.ruestung = false; }
    return { s: Math.max(1, Math.floor(s)), typ, voll };
  };
  const setzeZustand = async (ziel, art) => {
    if (EIGEN_ZUSTAND.includes(art)) return;
    if (ziel.k.zustand || ziel.k.kp <= 0) return;
    const dauer = { schlaf: 1 + zufall(3), furcht: 2, umrankt: 3, droehnen: 3, geblendet: 4 }[art] || 99;
    ziel.k.zustand = { art, n: 0, rest: dauer }; ziel.blink = 24; ton(52, 0.2, 'sawtooth', 0.05);
    await melde(wesenName(ziel.k) + ' ' + ZUSTAND_TEXT[art] + '!');
  };
  const aendereWert = async (seite, wert, n) => {
    const i = WERT_IDX[wert] || wert; const alt = seite.st[i] || 0, neu = Math.max(-6, Math.min(6, alt + n));
    if (neu === alt) return melde(WERT_NAME[wert] + ' von ' + wesenName(seite.k) + ' ändert sich nicht mehr.');
    seite.st[i] = neu; ton(n > 0 ? 76 : 55, 0.15, 'square', 0.05); await melde(WERT_NAME[wert] + ' von ' + wesenName(seite.k) + (n > 0 ? ' steigt' : ' sinkt') + (Math.abs(n) > 1 ? ' stark!' : '.'));
  };
  const zeigeKP = async (seite) => { for (let i = 0; i < 40 && Math.abs(seite.zeig - seite.k.kp) > 0.5; i++) await pause(1); seite.zeig = seite.k.kp; };
  const fuehreAus = async (von, ziel, att) => {
    const a = ATTACKEN[att.id] || ATTACKEN.schlicht_27, k = von.k, zu = k.zustand;
    if (k.kp <= 0) return;
    if (zu) {
      if (zu.art === 'schlaf') { if (zu.rest-- > 0) return melde(wesenName(k) + ' schläft tief und fest.'); k.zustand = null; await melde(wesenName(k) + ' wacht auf!'); }
      else if (zu.art === 'starre' && Math.random() < 0.25) return melde(wesenName(k) + ' ist starr und kann sich nicht rühren.');
      else if (zu.art === 'furcht') { if (--zu.rest <= 0) k.zustand = null; if (Math.random() < 0.4) return melde(wesenName(k) + ' schreckt zurück.'); }
      else if (zu.art === 'droehnen' && a.art === 'zustand') { if (--zu.rest <= 0) k.zustand = null; return melde(wesenName(k) + ' dröhnt der Kopf. Die Attacke misslingt.'); }
    }
    if (att.e > 0) att.e--;
    await melde(wesenName(k) + ' setzt ' + a.name + ' ein!');
    const blind = k.zustand && k.zustand.art === 'geblendet' ? 0.7 : 1;
    if (a.ziel !== 'selbst' && a.ziel !== 'team' && Math.random() * 100 >= (a.genauigkeit || 100) * blind * stufenMal((von.st.gen || 0) - (ziel.st.aus || 0))) { await pause(10); return melde('Daneben!'); }
    const eff = a.effekte || [], farbe = TYP_RGB[a.typ] || '#fff';
    if (a.art !== 'zustand' && a.staerke > 0) {
      const mf = eff.find(e => e.was === 'mehrfach'), anzahl = mf ? mf.min + zufall(mf.max - mf.min + 1) : 1; let gesamt = 0, r = null;
      for (let n = 0; n < anzahl && ziel.k.kp > 0; n++) {
        K.fx = { art: a.art === 'koerperlich' ? 'stoss' : 'kugel', von, ziel, t: 0, farbe, form: (a.anim || {}).form }; await pause(a.art === 'koerperlich' ? 14 : 22); K.fx = null;
        r = schaden(von, ziel, a); const fest = eff.find(e => e.was === 'fest'); if (fest) r.s = fest.schaden;
        ziel.k.kp = Math.max(0, ziel.k.kp - r.s); gesamt += r.s; ziel.blink = 20; ton(r.typ > 1 ? 45 : 50, 0.15, 'sawtooth', r.typ > 1 ? 0.09 : 0.06); await zeigeKP(ziel);
      }
      if (r.voll) await melde('Ein Volltreffer!');
      if (r.typ > 1) await melde('Das wirkt stark!'); else if (r.typ < 1) await melde('Das wirkt kaum.');
      if (anzahl > 1) await melde(anzahl + ' Treffer!');
      const sg = eff.find(e => e.was === 'saugen'); if (sg && k.kp > 0) { k.kp = Math.min(maxKP(k), k.kp + Math.max(1, Math.floor(gesamt * sg.prozent / 100))); await zeigeKP(von); await melde(wesenName(k) + ' saugt Kraft ab.'); }
      const rs = eff.find(e => e.was === 'rueckstoss'); if (rs) { k.kp = Math.max(0, k.kp - Math.max(1, Math.floor(gesamt * rs.prozent / 100))); await zeigeKP(von); await melde(wesenName(k) + ' trifft der Rückstoß.'); }
    } else { K.fx = { art: 'aura', von: a.ziel === 'selbst' ? von : ziel, ziel, t: 0, farbe }; await pause(24); K.fx = null; }
    for (const e of eff) {
      if (ziel.k.kp <= 0 && e.wen !== 'selbst' && e.was !== 'heilen') continue;
      if (e.chance !== undefined && Math.random() * 100 >= e.chance) continue;
      if (e.was === 'zustand') { if (e.wert === 'rueckenwind') { von.rueckenwind = 4; await melde('Rückenwind kommt auf!'); } else if (e.wert === 'ruestung') { von.ruestung = true; await melde(wesenName(k) + ' wappnet sich.'); } else if (ziel.k.zustand && a.art === 'zustand') await melde('Es zeigt keine Wirkung.'); else await setzeZustand(ziel, e.wert); }
      else if (e.was === 'wert') await aendereWert(e.wen === 'gegner' ? ziel : von, e.wert, e.stufen);
      else if (e.was === 'heilen') { k.kp = Math.min(maxKP(k), k.kp + Math.floor(maxKP(k) * e.prozent / 100)); ton(76, 0.2, 'triangle', 0.07); await zeigeKP(von); await melde(wesenName(k) + ' erholt sich.'); }
    }
  };
  const rundenEnde = async (seite) => {
    const k = seite.k, zu = k.zustand; if (seite.rueckenwind > 0) seite.rueckenwind--;
    if (!zu || k.kp <= 0) return;
    let s = 0;
    if (zu.art === 'brand') s = maxKP(k) / 8; else if (zu.art === 'faeule') { zu.n++; s = maxKP(k) * zu.n / 16; } else if (zu.art === 'gewimmel') s = maxKP(k) / 16;
    else if (['umrankt', 'geblendet'].includes(zu.art) && --zu.rest <= 0) { k.zustand = null; return melde(wesenName(k) + ' ist wieder frei.'); }
    if (s > 0) { k.kp = Math.max(0, k.kp - Math.max(1, Math.floor(s))); seite.blink = 16; await zeigeKP(seite); await melde(wesenName(k) + ' leidet unter ' + ZUSTAND_NAME[zu.art] + '.'); }
  };
  const lerne = async (k, id) => {
    const a = ATTACKEN[id]; if (!a || k.att.some(x => x.id === id)) return;
    if (k.att.length < 4) { k.att.push({ id, e: a.einsaetze }); ton(79, 0.2, 'square', 0.05); return melde(wesenName(k) + ' erinnert sich an ' + a.name + '!'); }
    if (!(await frage(wesenName(k) + ' könnte sich an ' + a.name + ' erinnern, müsste dafür aber eine Attacke vergessen. Vergessen?'))) return;
    const i = await wahl(k.att.map(x => ATTACKEN[x.id].name), { x: 120, y: 60, w: 116, titel: 'Welche vergessen?' }); if (i < 0) return;
    const alt = ATTACKEN[k.att[i].id].name; k.att[i] = { id, e: a.einsaetze }; await melde(wesenName(k) + ' vergisst ' + alt + ' und erinnert sich an ' + a.name + '.');
  };
  const erfahrung = async (besiegt) => {
    const w = WESEN[besiegt.nr], fit = SP.team.filter(k => k.kp > 0);
    const ueb = w.basis.indexOf(Math.max(...w.basis));
    for (const k of fit) {
      const dabei = teil.has(k), faktor = Math.min(1, Math.pow((2 * besiegt.lv + 10) / (besiegt.lv + k.lv + 10), 2.5));
      const ep = Math.max(1, Math.floor(w.ep * besiegt.lv / 7 * (o.wild ? 1 : 1.5) * faktor * (dabei ? 1 : 0.5)));
      if (dabei) { const sum = k.ueb.reduce((a, b) => a + b, 0); if (sum < 510 && k.ueb[ueb] < 252) k.ueb[ueb] += Math.min(w.k + 1, 510 - sum); }
      if (k.lv >= 100) continue; k.ep += ep;
      if (k === K.ich.k) await melde(wesenName(k) + ' erhält ' + ep + ' Erfahrung.');
      while (k.lv < 100 && k.ep >= epFuerLevel(WESEN[k.nr].wachs, k.lv + 1)) {
        const vor = maxKP(k); k.lv++; k.kp += maxKP(k) - vor; k.vertraut = Math.min(255, k.vertraut + 3); if (k === K.ich.k) K.ich.zeig = k.kp;
        ton(72, 0.1, 'square', 0.05); await pause(5); ton(79, 0.2, 'square', 0.05);
        await melde(wesenName(k) + ' erreicht Level ' + k.lv + '!');
        for (const e of lernliste(WESEN[k.nr])) if (e[0] === k.lv) await lerne(k, e[1]);
      }
    }
    if (fit.length > 1) await melde('Das ganze Team sammelt Erfahrung.');
  };
  const waehleNaechsten = async (zwang) => {
    for (; ;) {
      const i = await teamListe({ titel: 'Wen schickst du?', ab: !zwang, start: SP.team.findIndex(q => q.kp > 0 && q !== K.ich.k) }); if (i < 0) return false;
      const k = SP.team[i]; if (k.kp <= 0) { await melde(wesenName(k) + ' kann nicht mehr kämpfen.'); continue; } if (k === K.ich.k) { await melde(wesenName(k) + ' kämpft schon.'); continue; }
      K.ich = neuSeite(k, true); teil.add(k); await melde('Los, ' + wesenName(k) + '!'); return true;
    }
  };

  while (!ergebnis) {
    // ---- Wahl des Spielers ----
    let zug = null;
    while (!zug) {
      const i = await wahl(['Kampf', 'Siegel', 'Team', o.wild ? 'Flucht' : 'Aufgeben'], { x: 138, y: 118, w: 100, spalten: 2, zh: 16, ab: false, c: '#fff7e6', merk: 'kampf' });
      if (i === 0) {
        const att = K.ich.k.att, leer = att.every(a => a.e <= 0);
        if (leer) { zug = { art: 'att', att: { id: 'schlicht_27', e: 1 } }; break; }
        const j = await wahl(att.map(a => ({ text: ATTACKEN[a.id].name, grau: a.e <= 0 })), { x: 0, y: 116, w: 150, spalten: 2, zh: 16, c: '#fff7e6', info(n) { const a = ATTACKEN[att[n].id]; kasten(150, 116, 90, 44, { c: '#fff7e6' }); typSchild(a.typ, 156, 121); tx(a.art === 'zustand' ? 'Zustand' : a.art === 'koerperlich' ? 'Körper' : 'Spezial', 190, 122, { g: 6, c: '#6a5a4a' }); tx('Stärke ' + (a.staerke || '-'), 156, 133, { g: 7 }); tx('Einsätze ' + att[n].e + '/' + a.einsaetze, 156, 144, { g: 7 }); } });
        if (j >= 0) { if (att[j].e <= 0) await melde('Keine Einsätze mehr übrig.'); else zug = { art: 'att', att: att[j] }; }
      } else if (i === 1) {
        if (!o.wild) { await melde('Kreaturen anderer lassen sich nicht binden.'); continue; }
        const vorrat = ['siegel', 'silbersiegel', 'goldsiegel'].filter(id => SP.beutel[id]); if (!vorrat.length) { await melde('Du hast keine Siegel mehr.'); continue; }
        const j = vorrat.length === 1 ? 0 : await wahl(vorrat.map(id => ({ text: ITEMS[id].name, rechts: 'x' + SP.beutel[id] })), { x: 120, y: 70, w: 116 });
        if (j >= 0) zug = { art: 'siegel', id: vorrat[j] };
      } else if (i === 2) { const alt = K.ich; if (alt.k.zustand && alt.k.zustand.art === 'umrankt') { await melde(wesenName(alt.k) + ' ist umrankt und kann nicht weg.'); continue; } if (await waehleNaechsten(false)) zug = { art: 'wechsel' }; }
      else if (o.wild) zug = { art: 'flucht' }; else if (await frage('Wirklich aufgeben?')) { ergebnis = 'niederlage'; break; }
    }
    if (ergebnis) break;
    // ---- Zug des Gegners ----
    const ea = K.er.k.att.filter(a => a.e > 0); let gz = ea.length ? ea[zufall(ea.length)] : { id: 'schlicht_27', e: 1 };
    if (!o.wild && ea.length) { const w = WESEN[K.ich.k.nr]; let best = -1; for (const a of ea) { const A = ATTACKEN[a.id], p = (A.staerke || 25) * typWirkung(A.typ, w.t1, w.t2) * (0.8 + Math.random() * 0.4); if (p > best) { best = p; gz = a; } } }
    // ---- Reihenfolge ----
    if (zug.art === 'siegel') {
      gib(zug.id, -1); K.fx = { art: 'wurf', t: 0 }; await melde('Du wirfst ein ' + ITEMS[zug.id].name + '!'); await pause(20);
      const k = K.er.k, mk = maxKP(k), st = k.zustand ? (k.zustand.art === 'schlaf' ? 2 : 1.5) : 1;
      const a = Math.floor((3 * mk - 2 * k.kp) * WESEN[k.nr].fang * ITEMS[zug.id].bind / (3 * mk) * st), b = a >= 255 ? 65536 : 1048560 / Math.sqrt(Math.sqrt(16711680 / Math.max(1, a)));
      let wackel = 0; K.er.weg = true; for (; wackel < 4; wackel++) { if (zufall(65536) >= b) break; if (wackel < 3) { K.fx = { art: 'wackel', t: 0 }; ton(60, 0.08, 'square', 0.05); await pause(34); } }
      if (wackel >= 4) {
        K.fx = { art: 'gebunden', t: 0 }; for (const m of [72, 76, 79, 84]) { ton(m, 0.2, 'square', 0.05); await pause(7); }
        await melde(wesenName(k) + ' ist gebunden. Das Versprechen gilt.');
        const neu = !SP.gebunden[k.nr]; SP.gebunden[k.nr] = 1; SP.gesehen[k.nr] = 1; k.zustand = k.zustand;
        if (neu) await melde('Die Chronik erhält einen neuen Eintrag: ' + WESEN[k.nr].name + '.');
        if (SP.team.length < 6) SP.team.push(k); else { SP.gehege.push(k); await melde('Dein Team ist voll. ' + wesenName(k) + ' kommt ins Gehege.'); }
        ergebnis = 'gebunden'; break;
      }
      K.er.weg = false; K.fx = null; await melde(['Das Siegel hält nicht.', 'Fast! Es hat kurz gewackelt.', 'Beinahe gebunden!', 'So knapp!'][Math.min(3, wackel)]);
      await fuehreAus(K.er, K.ich, gz);
    } else if (zug.art === 'flucht') {
      K.flucht++; const sp = kWert(K.ich, 5), se = kWert(K.er, 5);
      if (sp >= se || zufall(256) < (Math.floor(sp * 128 / Math.max(1, se)) + 30 * K.flucht) % 256) { ton(67, 0.15, 'square', 0.05); await melde('Du entkommst.'); ergebnis = 'flucht'; break; }
      await melde('Du kommst nicht weg!'); await fuehreAus(K.er, K.ich, gz);
    } else if (zug.art === 'wechsel') { await fuehreAus(K.er, K.ich, gz); }
    else {
      const pa = (ATTACKEN[zug.att.id] || {}).prio || 0, pe = (ATTACKEN[gz.id] || {}).prio || 0, si = kWert(K.ich, 5), se = kWert(K.er, 5);
      const zuerst = pa !== pe ? pa > pe : si !== se ? si > se : Math.random() < 0.5;
      const reihe = zuerst ? [[K.ich, K.er, zug.att], [K.er, K.ich, gz]] : [[K.er, K.ich, gz], [K.ich, K.er, zug.att]];
      for (const [von, ziel, att] of reihe) { if (von.k.kp > 0 && ziel.k.kp > 0) await fuehreAus(von, ziel, att); }
    }
    if (K.ich.k.kp > 0 && K.er.k.kp > 0) { await rundenEnde(K.ich); await rundenEnde(K.er); }
    // ---- Ausfaelle ----
    if (K.er.k.kp <= 0) {
      K.er.weg = true; ton(40, 0.3, 'sawtooth', 0.07); await melde(wesenName(K.er.k) + ' ist besiegt!');
      await erfahrung(K.er.k);
      const rest = gegner.filter(g => g.kp > 0);
      if (!rest.length) ergebnis = 'sieg'; else { K.er = neuSeite(rest[0], false); sehe(rest[0]); await melde(o.name + ' schickt ' + wesenName(rest[0]) + '.'); }
    }
    if (!ergebnis && K.ich.k.kp <= 0) {
      K.ich.weg = true; K.ich.k.vertraut = Math.max(0, K.ich.k.vertraut - 1); ton(40, 0.3, 'sawtooth', 0.07); await melde(wesenName(K.ich.k) + ' kann nicht mehr.');
      if (!ersterFitter()) ergebnis = 'niederlage'; else await waehleNaechsten(true);
    }
  }
  // ---- Ende ----
  if (ergebnis === 'sieg') {
    lied('sieg');
    if (!o.wild) { await melde('Du hast ' + o.name + ' besiegt!'); if (o.geld) { SP.geld += o.geld; await melde('Du erhältst ' + o.geld + ' Münzen.'); } }
  }
  if (ergebnis === 'sieg' || ergebnis === 'gebunden' || ergebnis === 'flucht') for (const k of SP.team) await pruefeEntwicklung(k);
  if (ergebnis === 'niederlage' && !o.ohneStrafe) {
    const ab = Math.floor(SP.geld * 0.1); SP.geld -= ab;
    await melde('Dein Team kann nicht mehr. Du verlierst ' + ab + ' Münzen und eilst zum letzten Rasthaus.');
    K = null; heileTeam(); ladeKarte(SP.rast.karte, SP.rast.x, SP.rast.y, 0); return false;
  }
  for (const k of SP.team) if (k.zustand && ['furcht', 'umrankt', 'droehnen', 'geblendet'].includes(k.zustand.art)) k.zustand = null;
  K = null; liedId = null; lied(altesLied || W.karte.musik);
  return ergebnis === 'sieg' || ergebnis === 'gebunden';
}
async function pruefeEntwicklung(k) {
  const e = WESEN[k.nr].evo; if (!e || k.kp <= 0) return;
  const ok = e.art === 'level' ? k.lv >= e.lv : e.art === 'nacht' ? k.lv >= e.lv && nacht() : e.art === 'tag' ? k.lv >= e.lv && !nacht() : e.art === 'vertraut' ? k.vertraut >= 160 && k.lv >= 12 : false;
  if (!ok || k.keinEvo === k.lv) return;
  await sag('Was ist das? ' + wesenName(k) + ' erinnert sich an eine ältere Gestalt…');
  let t = 0, abbruch = false; const alt = k.nr, neu = e.zu;
  await fenster({ zeichne() { t++; ctx.fillStyle = '#1c1830'; ctx.fillRect(0, 0, 240, 116); const wechsel = Math.floor(t / Math.max(2, 14 - t / 12)) % 2; const b = wesenBild(t > 170 ? neu : wechsel ? neu : alt, 'f', k.glanz); ctx.globalAlpha = 1; ctx.drawImage(b, 88, 24, 64, 64); for (let i = 0; i < 8; i++) { const a = t / 20 + i * Math.PI / 4, r = 40 + Math.sin(t / 9) * 6; ctx.fillStyle = '#f0e0a0'; ctx.fillRect(120 + Math.cos(a) * r, 56 + Math.sin(a) * r * 0.7, 2, 2); } if (t % 20 === 0 && t < 170) ton(60 + t / 10, 0.1, 'triangle', 0.05); if (t > 200) this.fertig(); kasten(0, 116, 240, 44); tx(t < 170 ? 'Mit B lässt sich die Erinnerung anhalten.' : '', 9, 122, { g: 7, c: '#6a5a4a' }); }, taste(kk) { if (kk === 'b' && t < 170) { abbruch = true; this.fertig(); } } });
  if (abbruch) { k.keinEvo = k.lv; return sag(wesenName(k) + ' schüttelt sich und bleibt, wie es ist.'); }
  const altName = wesenName(k), vor = maxKP(k); k.nr = neu; k.kp += maxKP(k) - vor; SP.gesehen[neu] = 1; SP.gebunden[neu] = 1;
  for (const m of [72, 76, 79, 84]) { ton(m, 0.2, 'square', 0.05); await pause(6); }
  await sag(altName + ' ist jetzt ' + WESEN[neu].name + '!');
}

// ---------- Menues ----------
function teamListe(o) {
  o = o || {}; let i = Math.max(0, o.start || 0);
  return fenster({
    zeichne() { ctx.fillStyle = '#3a5a48'; ctx.fillRect(0, 0, 240, 160); tx(o.titel || 'Team', 8, 4, { c: '#fff', fett: true }); SP.team.forEach((k, n) => { const y = 16 + n * 23; kasten(6, y, 228, 22, { c: n === i ? '#fff7e6' : '#e6dcc4', rand: n === i ? '#c85040' : '#b8a878' }); ctx.drawImage(wesenBild(k.nr, 'f', k.glanz, true), 9, y - 2, 24, 24); tx(wesenName(k), 36, y + 3, { fett: true }); tx('Lv ' + k.lv, 36, y + 12, { g: 7, c: '#6a5a4a' }); balken(120, y + 7, 70, k.kp / maxKP(k)); tx(k.kp + '/' + maxKP(k), 228, y + 3, { a: 'right', g: 7 }); if (k.zustand) tx(ZUSTAND_NAME[k.zustand.art], 120, y + 12, { g: 6, c: '#c85040' }); else if (k.kp <= 0) tx('besiegt', 120, y + 12, { g: 6, c: '#c85040' }); }); },
    taste(k) { if (k === 'up') i = (i + SP.team.length - 1) % SP.team.length; else if (k === 'down') i = (i + 1) % SP.team.length; else if (k === 'a') { klick(); this.fertig(i); } else if (k === 'b' && o.ab !== false) this.fertig(-1); },
  });
}
function statusBild(k) {
  let seite = 0;
  return fenster({
    zeichne() {
      const w = WESEN[k.nr]; ctx.fillStyle = '#2f4a5a'; ctx.fillRect(0, 0, 240, 160); kasten(4, 4, 84, 100, { c: '#dfeedd' }); ctx.drawImage(wesenBild(k.nr, 'f', k.glanz), 14, 8, 64, 64);
      tx(wesenName(k), 46, 74, { a: 'center', fett: true }); tx('Lv ' + k.lv + (k.geschl === 1 ? '  ♂' : k.geschl === 2 ? '  ♀' : ''), 46, 85, { a: 'center', g: 7 }); typSchild(w.t1, w.t2 ? 14 : 31, 93); if (w.t2) typSchild(w.t2, 47, 93);
      kasten(4, 106, 84, 50); tx('Gemüt: ' + GEMUET[k.gem].name, 9, 110, { g: 7 }); tx('Vertrauen: ' + (k.vertraut > 200 ? 'innig' : k.vertraut > 120 ? 'gut' : 'scheu'), 9, 120, { g: 7 }); const next = epFuerLevel(w.wachs, k.lv + 1), jetzt = epFuerLevel(w.wachs, k.lv); tx('Bis Level ' + (k.lv + 1) + ':', 9, 132, { g: 7 }); balken(9, 144, 72, (k.ep - jetzt) / Math.max(1, next - jetzt), '#58a8e0');
      kasten(92, 4, 144, 152);
      if (seite === 0) {
        tx('Werte', 98, 8, { fett: true }); tx('Anlage', 176, 9, { g: 6, c: '#6a5a4a' }); tx('Übung', 207, 9, { g: 6, c: '#6a5a4a' }); const g = GEMUET[k.gem];
        for (let i = 0; i < 6; i++) { const y = 22 + i * 15, c = g.up !== g.dn && g.up === i ? '#c85040' : g.up !== g.dn && g.dn === i ? '#3a6ab8' : '#2a2438'; tx(WERT_KURZ[i], 98, y, { c }); tx(String(i === 0 ? k.kp + '/' + wertVon(k, 0) : wertVon(k, i)), 170, y, { a: 'right', fett: true }); balken(176, y + 3, 24, k.anl[i] / 31, '#e8a030'); tx(String(k.anl[i]), 176, y + 7, { g: 5, c: '#6a5a4a' }); balken(206, y + 3, 24, k.ueb[i] / 252, '#58a8e0'); tx(String(k.ueb[i]), 206, y + 7, { g: 5, c: '#6a5a4a' }); }
        tx('Rot steigt durch das Gemüt, Blau sinkt.', 98, 116, { g: 6, c: '#6a5a4a' }); tx('Übung gesamt: ' + k.ueb.reduce((a, b) => a + b, 0) + ' / 510', 98, 126, { g: 7 });
      } else {
        tx('Attacken', 98, 8, { fett: true }); k.att.forEach((a, n) => { const A = ATTACKEN[a.id], y = 22 + n * 30; typSchild(A.typ, 98, y); tx(A.name, 132, y, { fett: true }); tx((A.art === 'zustand' ? 'Zustand' : (A.art === 'koerperlich' ? 'Körper' : 'Spezial') + '  Stärke ' + A.staerke) + '  Genau ' + A.genauigkeit, 98, y + 11, { g: 6, c: '#6a5a4a' }); tx('Einsätze ' + a.e + '/' + A.einsaetze, 98, y + 19, { g: 6, c: '#6a5a4a' }); });
      }
      tx(seite ? '◀ Werte' : 'Attacken ▶', 232, 144, { a: 'right', g: 7, c: '#8a4a2a' });
    },
    taste(t) { if (t === 'left' || t === 'right' || t === 'a') { seite = 1 - seite; klick(); } else if (t === 'b') this.fertig(); },
  });
}
async function teamMenue() {
  for (; ;) {
    const i = await teamListe(); if (i < 0) return; const k = SP.team[i];
    const j = await wahl(['Ansehen', 'Nach vorn', 'Zurück'], { x: 150, y: 60, w: 84 });
    if (j === 0) await statusBild(k); else if (j === 1) { SP.team.splice(i, 1); SP.team.unshift(k); }
  }
}
async function beutelMenue() {
  for (; ;) {
    const ids = Object.keys(SP.beutel); if (!ids.length) return sag('Der Beutel ist leer.');
    const i = await wahl(ids.map(id => ({ text: ITEMS[id].name, rechts: 'x' + SP.beutel[id] })), { x: 6, y: 14, w: 150, sicht: 7, titel: 'Beutel   ' + SP.geld + ' M', info(n) { kasten(0, 116, 240, 44); umbruch(ITEMS[ids[n]].text, 222).forEach((z, q) => tx(z, 9, 122 + q * 11.5)); } });
    if (i < 0) return; const it = ITEMS[ids[i]];
    if (it.heil || it.klar || it.weck) {
      const n = await teamListe({ titel: it.name + ' für wen?' }); if (n < 0) continue; const k = SP.team[n];
      if (it.weck) { if (k.kp > 0) { await sag('Das hilft nur besiegten Kreaturen.'); continue; } k.kp = Math.floor(maxKP(k) / 2); }
      else if (k.kp <= 0) { await sag(wesenName(k) + ' ist besiegt. Das hilft jetzt nicht.'); continue; }
      else if (it.heil) { if (k.kp >= maxKP(k)) { await sag(wesenName(k) + ' ist schon gesund.'); continue; } k.kp = Math.min(maxKP(k), k.kp + it.heil); }
      else if (it.klar) { if (!k.zustand) { await sag(wesenName(k) + ' fehlt nichts.'); continue; } k.zustand = null; }
      gib(ids[i], -1); ton(76, 0.2, 'triangle', 0.07); await sag(wesenName(k) + ' geht es besser.');
    } else if (ids[i] === 'brief') await sag('Du hast ' + SP.briefe + ' Brief' + (SP.briefe === 1 ? '' : 'e') + ' von Ilva gefunden. Sie riechen nach Tinte und Farn.');
    else await sag('Das lässt sich hier nicht benutzen.');
  }
}
let CHRONIK_TEXT = {};
function chronikMenue() {
  let i = 0; const n = WESEN_ANZAHL, geb = Object.keys(SP.gebunden).length, ges = Object.keys(SP.gesehen).length;
  return fenster({
    zeichne() {
      ctx.fillStyle = '#5a3a2a'; ctx.fillRect(0, 0, 240, 160); kasten(4, 4, 112, 152, { c: '#f4ead0' }); tx('Chronik', 10, 8, { fett: true }); tx(geb + ' gebunden, ' + ges + ' gesehen', 10, 19, { g: 6, c: '#6a5a4a' });
      const ab = Math.max(0, Math.min(n - 10, i - 4)); for (let q = 0; q < 10; q++) { const nr = ab + q + 1, y = 30 + q * 12, s = SP.gesehen[nr]; if (nr - 1 === i) { ctx.fillStyle = '#e8c890'; ctx.fillRect(7, y - 1, 106, 11); } tx(String(nr).padStart(3, '0'), 10, y, { g: 7, c: '#8a6a4a' }); tx(s ? WESEN[nr].name : '? ? ?', 32, y, { c: s ? '#2a2438' : '#a89878' }); if (SP.gebunden[nr]) { ctx.fillStyle = '#c85040'; ctx.fillRect(105, y + 2, 4, 4); } }
      kasten(120, 4, 116, 152, { c: '#f4ead0' }); const nr = i + 1, w = WESEN[nr];
      if (SP.gesehen[nr]) { ctx.drawImage(wesenBild(nr), 146, 6, 64, 64); tx(w.name, 178, 72, { a: 'center', fett: true }); typSchild(w.t1, w.t2 ? 146 : 163, 84); if (w.t2) typSchild(w.t2, 180, 84); const t = SP.gebunden[nr] ? (CHRONIK_TEXT[nr] || 'Ein Eintrag der Chronik. Der Text dazu wird noch geschrieben.') : 'Gesehen, aber noch nicht gebunden.'; umbruch(t, 104, 7).slice(0, 5).forEach((z, q) => tx(z, 126, 98 + q * 10, { g: 7 })); }
      else { tx('?', 178, 40, { g: 30, a: 'center', c: '#d8c8a0' }); tx('Noch nicht entdeckt.', 178, 98, { a: 'center', g: 7, c: '#8a6a4a' }); }
    },
    taste(k) { if (k === 'up') i = (i + n - 1) % n; else if (k === 'down') i = (i + 1) % n; else if (k === 'left') i = Math.max(0, i - 10); else if (k === 'right') i = Math.min(n - 1, i + 10); else if (k === 'b') this.fertig(); },
  });
}
function hauptMenue() {
  ereignis(async () => {
    for (; ;) {
      const e = ['Chronik', 'Team', 'Beutel', 'Zeichen', 'Speichern', tonAn ? 'Ton aus' : 'Ton an', 'Zurück'];
      const i = await wahl(e.map((t, n) => ({ text: t, grau: n === 1 && !SP.team.length })), { x: 160, y: 4, w: 76, titel: '' });
      if (i < 0 || i === 6) return;
      if (i === 0) await chronikMenue(); else if (i === 1) { if (SP.team.length) await teamMenue(); } else if (i === 2) await beutelMenue();
      else if (i === 3) await sag(SP.zeichen.length ? 'Deine Zeichen: ' + SP.zeichen.join(', ') + '.' : 'Du hast noch kein Zeichen einer Hüterin oder eines Hüters.');
      else if (i === 4) await sag(speichern() ? (WOLKE.bereit ? 'Gespeichert. Der Stand liegt in deinem Claude Konto und wandert mit auf andere Geräte.' : 'Gespeichert. Der Stand liegt in diesem Browser auf diesem Gerät.') + ' Das Spiel speichert auch von selbst.' : 'Speichern ist hier gerade nicht möglich.');
      else if (i === 5) { tonAn = !tonAn; if (tonAn) { tonStart(); liedId = null; lied(W.karte.musik); } else if (liedZeit) clearTimeout(liedZeit); }
    }
  });
}

// ---------- Titel ----------
async function titel() {
  modus = 'titel'; lied('titel');
  if (window.claude && typeof window.claude.use === 'function' && !WOLKE.gewartet) {       // kurz auf den Stand aus dem Konto warten, damit kein aelterer Stand weitergespielt wird
    WOLKE.gewartet = true; const p = fenster({ merk: 'wolke', zeichne() { tx('Spielstand wird gesucht' + '.'.repeat(1 + (bildNr >> 4) % 3), 192, 126, { a: 'center', g: 7, c: '#d8e6ff', schatten: '#0c1030' }); }, taste() { } }), f = UI[UI.length - 1];
    await Promise.race([WOLKE.fertig, new Promise(r => setTimeout(r, 4000))]); f.fertig(); await p;
  }
  for (; ;) {
    const stand = laden(), opts = stand ? ['Weiterspielen', 'Neues Spiel'] : ['Neues Spiel'];
    const i = await wahl(opts, { x: 148, y: stand ? 110 : 122, w: 86, ab: false, c: '#fff7e6' });
    if (stand && i === 0) { SP = stand; WOLKE.geladenT = stand.gespeichert || 0; break; }
    if (stand && !(await frage('Der alte Spielstand wird dabei überschrieben. Neu anfangen?'))) continue;
    await rede(['Vor langer Zeit hat die Welt etwas vergessen. Mit Absicht.', 'Jede Kreatur trägt einen Rest davon in sich. Wer sie bindet und in die Chronik schreibt, holt ein Stück zurück.', 'Die einen nennen das Forschung. Die anderen eine Riesendummheit.']);
    await sag('Wie heißt du?');
    const namen = ['Mika', 'Runa', 'Tavi', 'Enna', 'Koro', 'Lio', 'Suri', 'Jaro'], n = await wahl(namen, { x: 60, y: 30, w: 120, spalten: 2, ab: false });
    SP = neuerStand(namen[n]); break;
  }
  modus = 'welt'; ladeKarte(SP.karte, SP.x, SP.y, SP.dir);
  if (!SP.flags.intro) { SP.flags.intro = 1; ereignis(() => rede(['Guten Morgen, ' + SP.name + '!', 'Ilva ist im Dorf. Ihr Zelt steht im Osten von Wurzelheim. Sie hat nach dir gefragt.'], 'Mama')); }
}

// ---------- Anzeige ----------
function zeichneWelt() {
  const s = W.s, k = W.karte, bw = k.w * K2, bh = k.h * K2;
  const kx = bw <= 480 ? -Math.floor((480 - bw) / 2) : Math.round(Math.max(0, Math.min(bw - 480, s.px * 2 + 16 - 240)));
  const ky = bh <= 320 ? -Math.floor((320 - bh) / 2) : Math.round(Math.max(0, Math.min(bh - 320, s.py * 2 + 16 - 160)));
  ctx.setTransform(SC / 2, 0, 0, SC / 2, 0, 0);                    // feine Ebene: 480 x 320
  if (k.innen) { ctx.fillStyle = '#14101c'; ctx.fillRect(0, 0, 480, 320); }
  const bew = [], schatten = (x, y) => { ctx.fillStyle = 'rgba(12,44,34,0.3)'; ctx.fillRect(x + 7, y + 27, 18, 4); ctx.fillRect(x + 10, y + 26, 12, 6); };
  const grasVorn = (tx, ty) => { if (kachel(tx, ty) === ',') ctx.drawImage(hochBild(hochSaat(tx, ty), true), tx * K2 - 3 - kx, ty * K2 - 3 - ky); };
  // Wesen im hohen Gras bleiben verborgen: man sieht nur das Rascheln. Seltene rascheln kuerzer und seltener.
  for (const e of W.wesen) bew.push({ y: e.y * K2 + 2, z() {
    const unterwegs = e.px !== e.x * TS || e.py !== e.y * TS, takt = (bildNr + e.x * 37 + e.y * 91) % (e.selten ? 230 : 110); if (!unterwegs && takt >= (e.selten ? 20 : 38)) return;
    const x = Math.round(e.px * 2) - kx, y = Math.round(e.py * 2) - ky, dx = ((bildNr >> 2) & 1) ? 1 : -1;
    ctx.drawImage(hochBild(hochSaat(e.x, e.y), false), x - 3 + dx, y - 4);
    for (let i = 0; i < 3; i++) { const p = ((bildNr + i * 9 + e.x * 5) % 26) / 26; ctx.fillStyle = i % 2 ? '#a2e684' : '#66c05e'; ctx.fillRect(Math.round(x + 7 + i * 8 + Math.sin(p * 6 + i) * 3), Math.round(y + 12 - p * 16), 2, 2); }
  } });
  for (const f of W.fig) bew.push({ y: f.y * K2, z() { const x = f.x * K2 - kx, y = f.y * K2 - ky; schatten(x, y); ctx.drawImage(figurBild(LOOK[f.look]), f.dir * 2 * 34, 0, 34, 44, x - 1, y - 14, 34, 44); grasVorn(f.x, f.y); if (f.ruf > 0) { f.ruf--; kasten(x + 8, y - 40, 16, 24, { c: '#fff' }); tx('!', x + 16, y - 37, { a: 'center', fett: true, c: '#c85040', g: 16 }); } } });
  const spieler = (geist) => {
    const fr = s.geht > 0 ? (s.schritt >> 3) % 2 : 0, hop = s.geht > 16 ? -Math.round(Math.sin((32 - s.geht) / 32 * Math.PI) * 12) : 0, x = Math.round(s.px * 2) - kx, y = Math.round(s.py * 2) - ky;
    if (geist) ctx.globalAlpha = 0.3; else schatten(x, y);
    ctx.drawImage(figurBild(LOOK.spieler), (s.dir * 2 + fr) * 34, 0, 34, 44, x - 1, y - 14 + hop, 34, 44); ctx.globalAlpha = 1;
    if (!geist && !hop) { grasVorn(s.x, s.y); if (s.geht > 0) grasVorn(s.x - DX[s.dir], s.y - DY[s.dir]); }
  };
  bew.push({ y: s.py * 2 + 1, z() { spieler(false); } });
  const f = (SP.zeit % 2400) / 2400, dunkel = k.innen ? 0 : f >= 0.65 && f < 0.95 ? 1 : f >= 0.58 && f < 0.65 ? (f - 0.58) / 0.07 : f >= 0.95 ? (1 - f) / 0.05 : 0;
  zeichneKarte(ctx, k, kx, ky, 480, 320, bildNr, bew, dunkel, () => spieler(true));     // der blasse zweite Abdruck haelt die Figur hinter Kronen und Daechern sichtbar
  ctx.setTransform(SC, 0, 0, SC, 0, 0);
  if (W.titelT > 0 && !UI.length) { const a = Math.min(1, W.titelT / 30), w = breite(k.titel, 8) + 16; ctx.globalAlpha = a; kasten(4, 4, w, 16); tx(k.titel, 12, 8); ctx.globalAlpha = 1; }
}
function zeichneKampf() {
  ctx.setTransform(SC / 2, 0, 0, SC / 2, 0, 0); ctx.drawImage(kampfHintergrund(nacht()), 0, 0); ctx.setTransform(SC, 0, 0, SC, 0, 0);
  if (K.ein > 0) K.ein -= 2;
  for (const seite of [K.er, K.ich]) {
    const k = seite.k; seite.zeig += (k.kp - seite.zeig) * 0.15; if (seite.blink > 0) seite.blink--;
    const gr = seite.eigen ? 96 : 64; let x = seite.eigen ? 12 - K.ein * 2 : 146 + K.ein * 2, y = seite.eigen ? 26 : 3; const fx = K.fx;
    if (fx && fx.art === 'stoss' && fx.von === seite) { fx.t++; const d = Math.sin(Math.min(1, fx.t / 12) * Math.PI) * 14; x += seite.eigen ? d : -d; y += seite.eigen ? -d * 0.4 : d * 0.4; }
    if (!seite.weg && !(seite.blink > 0 && (seite.blink >> 1) % 2)) { schattenOval(x + gr / 2, y + gr * 0.925, gr * 0.3, gr * 0.05); ctx.drawImage(wesenBild(k.nr, seite.eigen ? 'R' : 'f', k.glanz), Math.round(x), Math.round(y), gr, gr); }
    const bx = seite.eigen ? 124 : 6, by = seite.eigen ? 80 : 8; kasten(bx, by, 110, seite.eigen ? 34 : 26, { c: '#fff7e6' });
    tx(wesenName(k), bx + 6, by + 4, { fett: true }); tx('Lv ' + k.lv, bx + 104, by + 5, { a: 'right', g: 7 }); balken(bx + 30, by + 17, 72, seite.zeig / maxKP(k)); tx('KP', bx + 8, by + 14, { g: 7, c: '#c87020' });
    if (k.zustand) { ctx.fillStyle = '#c85040'; ctx.fillRect(bx + 6, by + (seite.eigen ? 24 : -8), 34, 8); tx(ZUSTAND_NAME[k.zustand.art], bx + 23, by + (seite.eigen ? 25 : -7), { g: 6, a: 'center', c: '#fff' }); }
    if (seite.eigen) { tx(Math.max(0, Math.round(seite.zeig)) + ' / ' + maxKP(k), bx + 104, by + 23, { a: 'right', g: 7 }); const w = WESEN[k.nr], j = epFuerLevel(w.wachs, k.lv), nx = epFuerLevel(w.wachs, k.lv + 1); ctx.fillStyle = '#58a8e0'; ctx.fillRect(bx + 6, by + 31, Math.round(98 * Math.max(0, Math.min(1, (k.ep - j) / Math.max(1, nx - j)))), 1); }
  }
  const fx = K.fx;
  if (fx && fx.art === 'kugel') { fx.t++; const p = Math.min(1, fx.t / 18), a = fx.von.eigen ? [64, 78] : [178, 36], b = fx.von.eigen ? [178, 36] : [64, 78], x = a[0] + (b[0] - a[0]) * p, y = a[1] + (b[1] - a[1]) * p - Math.sin(p * Math.PI) * 14; ctx.fillStyle = fx.farbe; for (let i = 0; i < 5; i++) { const q = i / 5 * 6.28 + fx.t / 3; ctx.fillRect(x + Math.cos(q) * 5 - 1, y + Math.sin(q) * 5 - 1, 3, 3); } ctx.beginPath(); ctx.arc(x, y, 4, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillRect(x - 1, y - 2, 2, 2); }
  if (fx && fx.art === 'aura') { fx.t++; const c = fx.von.eigen ? [60, 80] : [178, 36]; ctx.strokeStyle = fx.farbe; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(c[0], c[1], 8 + fx.t, 6 + fx.t * 0.7, 0, 0, 7); ctx.stroke(); }
  if (fx && (fx.art === 'wurf' || fx.art === 'wackel' || fx.art === 'gebunden')) { fx.t++; let x = 178, y = 40; if (fx.art === 'wurf') { const p = Math.min(1, fx.t / 18); x = 60 + 118 * p; y = 90 - 50 * p - Math.sin(p * Math.PI) * 26; } else if (fx.art === 'wackel') x += Math.sin(fx.t / 3) * 3; ctx.fillStyle = '#2a2438'; ctx.fillRect(x - 6, y - 6, 12, 12); ctx.fillStyle = fx.art === 'gebunden' ? '#e8c860' : '#d8a84a'; ctx.fillRect(x - 5, y - 5, 10, 10); ctx.fillStyle = '#c85040'; ctx.fillRect(x - 2, y - 2, 4, 4); }
  kasten(0, 116, 240, 44);
}
function zeichneTitel() {
  ctx.setTransform(SC / 2, 0, 0, SC / 2, 0, 0); ctx.fillStyle = '#1a1f52'; ctx.fillRect(0, 0, 480, 320); ctx.drawImage(kampfHintergrund(true), 0, 88); ctx.setTransform(SC, 0, 0, SC, 0, 0);
  for (let i = 0; i < 5; i++) { const r = ((bildNr / 2 + i * 40) % 200); ctx.strokeStyle = 'rgba(240,224,160,' + (0.3 * (1 - r / 200)).toFixed(3) + ')'; ctx.lineWidth = 0.5; ctx.beginPath(); ctx.ellipse(120, 40, r, r * 0.42, 0, 0, 7); ctx.stroke(); }
  { const titel = [...'NACHHALL'], g = 30; ctx.font = g * SGR + 'px ' + SCHRIFT; const ws = titel.map(ch => ctx.measureText(ch).width + 3); let x = 120 - ws.reduce((a, b) => a + b, 0) / 2 + 1.5;
    titel.forEach((ch, i) => { const y = 16 + Math.round(Math.sin(bildNr / 28 - i * 0.7) * 3) / 2; tx(ch, x, y + 1.5, { g, c: '#a8782c', fett: true, schatten: '#0c1030' }); tx(ch, x, y, { g, c: '#f6e6a8', fett: true }); x += ws[i]; }); }
  tx('Ein Sammelspiel vom Erinnern', 120, 54, { a: 'center', c: '#d8e6ff', schatten: '#0c1030' });
  const zeig = [wesenNr('Knospel'), wesenNr('Zündel'), wesenNr('Plitsch')]; zeig.forEach((nr, i) => { const x = 2 + i * 46, y = 84 + (i === 1 ? 6 : 0) - Math.round(Math.abs(Math.sin(bildNr / 24 + i * 1.3)) * 3); schattenOval(x + 32, 143 + (i === 1 ? 6 : 0), 13, 2.5); ctx.drawImage(wesenBild(nr), x, y, 64, 64); });
}
function bild() {
  bildNr++;
  // wartende Pausen
  for (let i = wartende.length - 1; i >= 0; i--) if (--wartende[i].n <= 0) wartende.splice(i, 1)[0].r();
  // Eingabe an das oberste Fenster oder die Welt
  const oben = UI[UI.length - 1];
  if (oben) { for (const k in gedr) if (gedr[k] && oben.taste) { oben.taste(k); if (UI[UI.length - 1] !== oben) break; } }
  if (modus === 'welt' && W && !K) weltSchritt();
  if (WOLKE.frage && WOLKE.stand && modus === 'welt' && W && !K && !UI.length && sperre === 0) ereignis(async () => { const neu = WOLKE.stand; if (await frage('Auf einem anderen Gerät liegt ein neuerer Spielstand. Den laden?')) { SP = neu; WOLKE.geladenT = WOLKE.t; ladeKarte(SP.karte, SP.x, SP.y, SP.dir); } WOLKE.frage = false; });
  for (const k in gedr) gedr[k] = false;
  ctx.setTransform(SC, 0, 0, SC, 0, 0); ctx.imageSmoothingEnabled = false;
  if (modus === 'titel') zeichneTitel(); else if (K) zeichneKampf(); else if (W) zeichneWelt();
  for (const f of UI.slice()) f.zeichne();
}
function druck(k, an) { if (an && !gehalten[k]) { gedr[k] = true; tonStart(); if (AC && AC.state === 'suspended') AC.resume(); } gehalten[k] = an; }
function groesse() {
  // Das Bild fuellt den Rahmen. Gerechnet wird mit dem naechsten geraden Massstab darueber und dann weich verkleinert:
  // so bleiben alle Bildpunkte gleich gross, auch wenn der Bildschirm kein glattes Vielfaches hergibt.
  const r = document.getElementById('rahmen'), breit = Math.max(120, r.clientWidth - 12), hoch = Math.max(80, r.clientHeight - 12);
  const f = Math.min(breit / LW, hoch / LH), ziel = f * (window.devicePixelRatio || 1), neu = Math.max(2, Math.min(10, 2 * Math.ceil(ziel / 2 - 0.02)));
  cv.style.width = Math.floor(LW * f) + 'px'; cv.style.height = Math.floor(LH * f) + 'px'; cv.style.imageRendering = neu >= ziel - 0.05 ? 'auto' : 'pixelated';
  if (neu !== SC || cv.width !== LW * neu) { SC = neu; cv.width = LW * SC; cv.height = LH * SC; }
}
function start(heiss) {
  cv = document.getElementById('bild'); ctx = cv.getContext('2d'); baueBaeume(); groesse(); addEventListener('resize', groesse); addEventListener('orientationchange', () => setTimeout(groesse, 200)); if (window.ResizeObserver) new ResizeObserver(groesse).observe(document.getElementById('rahmen'));
  for (const n of ['gesturestart', 'gesturechange', 'dblclick', 'contextmenu']) document.addEventListener(n, e => e.preventDefault()); document.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
  const wecken = () => { tonStart(); if (AC && AC.state === 'suspended') AC.resume(); }; for (const n of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(n, wecken);
  const TASTEN = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right', z: 'a', y: 'a', Enter: 'a', ' ': 'a', x: 'b', Escape: 'b', Backspace: 'b', m: 'm', Shift: 'm', Tab: 'm' };
  addEventListener('keydown', e => { const k = TASTEN[e.key] || TASTEN[e.key.toLowerCase()]; if (k) { druck(k, true); e.preventDefault(); } });
  addEventListener('keyup', e => { const k = TASTEN[e.key] || TASTEN[e.key.toLowerCase()]; if (k) { druck(k, false); e.preventDefault(); } });
  for (const b of document.querySelectorAll('[data-t]')) {
    const k = b.dataset.t, an = (e) => { e.preventDefault(); b.classList.add('an'); druck(k, true); }, aus = (e) => { e.preventDefault(); b.classList.remove('an'); druck(k, false); };
    b.addEventListener('pointerdown', an); b.addEventListener('pointerup', aus); b.addEventListener('pointercancel', aus); b.addEventListener('pointerleave', aus); b.addEventListener('contextmenu', e => e.preventDefault());
  }
  // fester Takt von 60 Schritten je Sekunde, egal wie schnell der Bildschirm ist (iPad Pro zeigt 120 Bilder)
  let letzte = 0, rest = 0;
  const lauf = (t) => { rest += Math.min(100, t - (letzte || t)); letzte = t; let n = 0; while (rest >= 15 && n < 4) { rest -= 1000 / 60; n++; try { bild(); } catch (err) { console.error(err); } } if (n === 4 || rest < -5) rest = 0; requestAnimationFrame(lauf); };
  if (!window.__ohneSchleife) requestAnimationFrame(lauf);
  if (window.claude && window.claude.hot && window.claude.hot.snapshot) try { window.claude.hot.snapshot(() => (SP && W ? (speichern(true), SP) : {})); } catch (e) { }
  if (heiss && heiss.v === 1 && heiss.name) { SP = heiss; WOLKE.geladenT = SP.gespeichert || 0; modus = 'welt'; ladeKarte(SP.karte, SP.x, SP.y, SP.dir); } else titel();
  const sichern = () => { if (modus === 'welt' && W && SP && !K && sperre === 0) { speichern(true); wolkeSchreib(); } }; document.addEventListener('visibilitychange', () => { if (document.hidden) sichern(); }); addEventListener('pagehide', sichern);
  // Texte nachladen, wenn vorhanden
  try { fetch('inhalte/chronik_texte.json').then(r => r.ok ? r.json() : null).then(j => { if (j) CHRONIK_TEXT = j; }).catch(() => { }); fetch('inhalte/attacken.json').then(r => r.ok ? r.json() : null).then(j => { if (j) ladeAttacken(j); }).catch(() => { }); } catch (e) { }
}
