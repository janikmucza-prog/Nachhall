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
// Finger: irgendwo ueber den Bildschirm wischen laeuft in diese Richtung, solange der Finger liegt. Tippen aufs Bild waehlt.
// Zu sehen ist davon nichts, es gibt keinen Knueppel. Die Richtung zaehlt vom Aufsetzpunkt aus, und der wandert mit.
const ZIEH = { id: null, ax: 0, ay: 0, x: 0, y: 0, dir: null, weit: false, tipp: null, rest: 0, restDir: null, t0: 0, sx: 0, sy: 0 }, ZIEH_TOT = 10, ZIEH_RENN = 44, ZIEH_MAX = 54, haltT = {};
let mitKreuz = true; try { mitKreuz = localStorage.getItem('nachhall_kreuz') !== '0'; } catch (e) { }       // Normalfall ist das Steuerkreuz, Wischen gibt es nur ohne
function setzeKreuz(an) { mitKreuz = !!an; document.body.classList.toggle('mitkreuz', mitKreuz); try { localStorage.setItem('nachhall_kreuz', mitKreuz ? '1' : '0'); } catch (e) { } if (cv) groesse(); }
// Sind die Zeilen auf diesem Bildschirm breit genug fuer den Finger, waehlt ein Tipp sofort. Sonst zeigt der erste Tipp nur hin.
function tippGenau(zeile) { return cv ? zeile * cv.getBoundingClientRect().width / LW >= 30 : true; }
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
  o = o || {}; const sp = o.spalten || 1, zh = o.zh || 12, sicht = o.sicht || 7; let i = o.start || 0, ab = Math.max(0, Math.floor(i / sp) - sicht + 1);
  const w = o.w || Math.max(...opts.map(t => breite(String(t.text || t), 8))) * sp + 22 * sp, zeilen = Math.min(sicht, Math.ceil(opts.length / sp)), h = zeilen * zh + 10, x = o.x !== undefined ? o.x : 240 - w - 2, y = o.y !== undefined ? o.y : 114 - h;
  return fenster({
    merk: o.merk,
    zeichne() { kasten(x, y, w, h, o); if (o.titel) tx(o.titel, x + 6, y - 9, { g: 7, c: '#fff', schatten: '#2a2438' }); for (let k = 0; k < zeilen * sp; k++) { const n = ab * sp + k; if (n >= opts.length) break; const cx0 = x + 6 + (k % sp) * ((w - 8) / sp), cy0 = y + 6 + Math.floor(k / sp) * zh, e = opts[n]; if (n === i) { ctx.fillStyle = '#c85040'; ctx.fillRect(cx0, cy0 + 1, 2, 5); ctx.fillRect(cx0 + 2, cy0 + 2, 1, 3); ctx.fillRect(cx0 + 3, cy0 + 3, 1, 1); } tx(String(e.text || e), cx0 + 7, cy0 - 1, { c: e.grau ? '#9a94a8' : '#2a2438' }); if (e.rechts) tx(e.rechts, x + w - 6, cy0 - 1, { a: 'right', c: '#6a5a4a', g: 7 }); } if (o.info) o.info(i); },
    zeiger() { return i; },
    tipp(px, py) {
      const bw = (w - 8) / sp;
      for (let k = 0; k < zeilen * sp; k++) {
        const n = ab * sp + k; if (n >= opts.length) break; const cx0 = x + 4 + (k % sp) * bw, cy0 = y + 5 + Math.floor(k / sp) * zh;
        if (px < cx0 || px >= cx0 + bw || py < cy0 || py >= cy0 + zh) continue;
        if (n !== i && (o.info || !tippGenau(zh))) { i = n; ton(76, 0.03, 'square', 0.03); return; }     // gehoert eine Beschreibung dazu, zeigt der erste Tipp sie erst
        i = n; klick(); return this.fertig(i);
      }
    },
    taste(k) { const alt = i; if (k === 'up') i -= sp; else if (k === 'down') i += sp; else if (k === 'left' && sp > 1) i--; else if (k === 'right' && sp > 1) i++; else if (k === 'a') { klick(); return this.fertig(i); } else if (k === 'b' && o.ab !== false) return this.fertig(-1); i = (i + opts.length) % opts.length; if (i !== alt) ton(76, 0.03, 'square', 0.03); if (i < ab * sp) ab = Math.floor(i / sp); if (i >= (ab + sicht) * sp) ab = Math.floor(i / sp) - sicht + 1; },
  });
}
async function frage(text, wer) { const p = sag(text, { wer }); await pause(1); const f = UI[UI.length - 1]; f.taste = () => { }; const r = await wahl(['Ja', 'Nein'], { x: 190, y: 78, w: 48, ab: true }); f.fertig(); await p; return r === 0; }

// ---------- Spielstand ----------
function neuerStand(name) { return { v: 1, name, karte: 'haus_spieler', x: 4, y: 4, dir: 0, team: [], gehege: [], beutel: {}, geld: 500, zeichen: [], gesehen: {}, gebunden: {}, flags: {}, zeit: 0, rast: { karte: 'haus_spieler', x: 4, y: 4 }, briefe: 0, post: [] }; }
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
  const k = KARTEN[id], alt = W && W.s;
  W = { karte: k, s: { x, y, px: x * TS, py: y * TS, dir: dir === undefined ? (alt ? alt.dir : 0) : dir, geht: 0, schritt: 0, sprung: 0 }, fig: [], wesen: [], titelT: 170, titelEin: 18, blaetter: [], fade: W && W.fade ? W.fade : 0 };
  const py0 = y + 1 < k.h && !FEST.includes(k.z[Math.min(k.h - 1, y + 1)][x]) ? y + 1 : y;
  W.partner = { x, y: py0, px: x * TS, py: py0 * TS, dir: W.s.dir, herz: 0, geht: 0 };
  for (const f of k.figuren || []) { if (f.id === 'wache' && SP.flags.starter) continue; if (f.id === 'bo_zelt' && SP.flags.boKampf) continue; if (f.id === 'ilva' && SP.flags.zeichen1) continue; W.fig.push(Object.assign({}, f)); }
  if (id === 'halle1' && SP.flags.halle1_offen) oeffneHalle();
  // Ein Spielstand aus einer frueheren Fassung kann auf einem Feld stehen, das heute ein Haus oder Baum ist: dann auf das naechste erreichbare Feld
  if (!frei(x, y) && !(k.tore || []).some(t => t[0] === x && t[1] === y)) { const p = sichererPlatz(k, x, y); W.s.x = p[0]; W.s.y = p[1]; W.s.px = p[0] * TS; W.s.py = p[1] * TS; }
  if (!SP.post) SP.post = []; if (SP.flags.brief1 && !SP.post.includes(1)) SP.post.push(1);            // Staende aus der ersten Fassung
  for (const it of k.items || []) { const soll = SP.flags[it.flag] ? '.' : 'T'; if (k.z[it.y][it.x] !== soll) { k.z[it.y][it.x] = soll; k.neu = true; } }
  for (const b of k.briefe || []) { const soll = SP.post.includes(b.nr) ? b.unter : 'E'; if (k.z[b.y][b.x] !== soll) { k.z[b.y][b.x] = soll; k.neu = true; } }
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
function partnerSchritt() {
  if (!W.partner || !SP.team.length) return;
  const p = W.partner, s = W.s;
  const zx = p.x * TS, zy = p.y * TS;
  if (p.px !== zx) p.px += Math.sign(zx - p.px) * 1.1;
  if (p.py !== zy) p.py += Math.sign(zy - p.py) * 1.1;
  if (p.herz > 0) p.herz--;
  if (s.geht > 0 && Math.abs(p.px - zx) < 0.2 && Math.abs(p.py - zy) < 0.2) {
    const vx = s.x - DX[s.dir], vy = s.y - DY[s.dir];
    if (vx !== p.x || vy !== p.y) { p.x = vx; p.y = vy; p.dir = s.dir; }
  }
}
function blaetterFlug() {
  if (!W.blaetter) W.blaetter = [];
  if (W.blaetter.length > 18 || bildNr % 3) return;
  W.blaetter.push({ x: W.s.px * 2 + 8 + Math.random() * 16, y: W.s.py * 2 + 10, vx: (Math.random() - 0.5) * 1.4, vy: -0.6 - Math.random() * 0.8, t: 22 + Math.random() * 10, c: Math.random() < 0.5 ? '#6ec86a' : '#3e9a52' });
}
function starteWechsel(ziel, x, y, dir) {
  if (W.wechsel) return;
  W.wechsel = { ziel, x, y, dir, t: 12, phase: 'aus' };
}
function wechselSchritt() {
  if (!W.wechsel) { if (W.fade > 0) W.fade--; return; }
  const w = W.wechsel; w.t--;
  if (w.phase === 'aus') { W.fade = Math.min(12, 12 - w.t); if (w.t <= 0) { ladeKarte(w.ziel, w.x, w.y, w.dir); W.wechsel = { phase: 'ein', t: 12 }; W.fade = 12; } }
  else { W.fade = Math.max(0, w.t); if (w.t <= 0) W.wechsel = null; }
}

function weltSchritt() {
  const s = W.s; SP.zeit += 1 / 60;
  if (W.titelT > 0) W.titelT--;
  if (W.titelEin > 0) W.titelEin--;
  wechselSchritt();
  if (W.wechsel) return;
  if (W.blaetter) for (let i = W.blaetter.length - 1; i >= 0; i--) { const b = W.blaetter[i]; b.x += b.vx; b.y += b.vy; b.vy += 0.04; if (--b.t <= 0) W.blaetter.splice(i, 1); }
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
  if (sperre || UI.length) { ZIEH.rest = 0; return; }
  if (s.geht > 0) {
    const tempo = gehalten.b || ZIEH.weit ? 2 : 1; s.geht -= tempo; s.px += DX[s.dir] * tempo; s.py += DY[s.dir] * tempo; s.schritt += tempo;
    if (s.sprung > 0) s.sprung--;
    partnerSchritt();
    if (kachel(s.x, s.y) === ',' || kachel(s.x - DX[s.dir], s.y - DY[s.dir]) === ',') blaetterFlug();
    if (s.geht <= 0) { s.px = s.x * TS; s.py = s.y * TS; s.sprung = 0; angekommen(); }
    return;
  }
  partnerSchritt();
  if (gedr.m) { klick(); hauptMenue(); return; }
  if (gedr.a) { ansprechen(); return; }
  if (ZIEH.rest > 0 && (gehalten.up || gehalten.down || gehalten.left || gehalten.right)) ZIEH.rest = 0;
  for (const [k, d] of [['down', 0], ['up', 1], ['left', 2], ['right', 3]]) if (gehalten[k] || (ZIEH.rest > 0 && ZIEH.restDir === k)) {
    if (ZIEH.rest > 0) ZIEH.rest--;
    s.dir = d; let nx = s.x + DX[d], ny = s.y + DY[d];
    if (kachel(nx, ny) === 'L' && d === 0 && frei(nx, ny + 1)) { ny += 1; s.y = ny; s.geht = 32; s.sprung = 32; ton(72, 0.1, 'square', 0.04); return; }
    if (frei(nx, ny)) { s.x = nx; s.y = ny; s.geht = 16; } else ZIEH.rest = 0;
    return;
  }
}
function angekommen() {
  const s = W.s, k = W.karte;
  const tor = (k.tore || []).find(t => t[0] === s.x && t[1] === s.y);
  if (tor) { ton(60, 0.08, 'triangle', 0.06); starteWechsel(tor[2], tor[3], tor[4]); return; }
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
  if (W.partner && SP.team.length && Math.round(W.partner.x) === x && Math.round(W.partner.y) === y) { W.partner.herz = 50; W.partner.dir = [1, 0, 3, 2][s.dir]; return; }
  if (f) { f.dir = [1, 0, 3, 2][s.dir]; if (f.kampf && !SP.flags['k_' + f.id]) return trainerKampf(f, false); if (f.kampf) return ereignis(() => rede(f.kampf.nach, f.kampf.name)); if (f.fn) return ereignis(() => EREIGNIS[f.fn](f)); return ereignis(() => rede(f.text, f.name)); }
  if (c === 'S' && k.schilder && k.schilder[pos]) return ereignis(() => sag(k.schilder[pos]));
  if (c === 'K') return ereignis(() => sag(k.ranken || 'Dichte Ranken.'));
  if (c === 'T') { const it = (k.items || []).find(i => i.x === x && i.y === y); if (it) return ereignis(async () => { ton(79, 0.2, 'square', 0.05); await sag(it.text); gib(it.item, it.n); SP.flags[it.flag] = 1; if (it.item === 'brief') SP.briefe++; k.z[y][x] = '.'; k.neu = true; await sag(ITEMS[it.item].name + ' eingesteckt.'); }); }
  if (c === 'E') { const b = (k.briefe || []).find(i => i.x === x && i.y === y); if (b) return ereignis(async () => { ton(79, 0.2, 'square', 0.05); await sag('Ein Zettel in Ilvas Handschrift.'); await zeigeBrief(b.nr); if (!SP.post.includes(b.nr)) SP.post.push(b.nr); k.z[y][x] = b.unter; k.neu = true; await sag('Brief ' + SP.post.length + ' von ' + INHALT.briefe.length + ' eingesteckt. Du findest ihn im Menü unter Briefe.'); }); }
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

// ---------- Menues ----------
function teamListe(o) {
  o = o || {}; let i = Math.max(0, o.start || 0);
  return fenster({
    zeichne() { ctx.fillStyle = '#3a5a48'; ctx.fillRect(0, 0, 240, 160); tx(o.titel || 'Team', 8, 4, { c: '#fff', fett: true }); SP.team.forEach((k, n) => { const y = 16 + n * 23; kasten(6, y, 228, 22, { c: n === i ? '#fff7e6' : '#e6dcc4', rand: n === i ? '#c85040' : '#b8a878' }); ctx.drawImage(wesenBild(k.nr, 'f', k.glanz, true), 9, y - 2, 24, 24); tx(wesenName(k), 36, y + 3, { fett: true }); tx('Lv ' + k.lv, 36, y + 12, { g: 7, c: '#6a5a4a' }); balken(120, y + 7, 70, k.kp / maxKP(k)); tx(k.kp + '/' + maxKP(k), 228, y + 3, { a: 'right', g: 7 }); if (k.zustand) tx(ZUSTAND_NAME[k.zustand.art], 120, y + 12, { g: 6, c: '#c85040' }); else if (k.kp <= 0) tx('besiegt', 120, y + 12, { g: 6, c: '#c85040' }); }); },
    tipp(px, py) { const n = Math.floor((py - 16) / 23); if (px < 6 || px > 234 || n < 0 || n >= SP.team.length || py - 16 - n * 23 > 22) return; if (n !== i && !tippGenau(23)) { i = n; return; } i = n; klick(); this.fertig(i); },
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
const CHRONIK_TEXT = INHALT.chronik;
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
    tipp(px, py) { const q = Math.floor((py - 29) / 12), ab = Math.max(0, Math.min(n - 10, i - 4)); if (px >= 4 && px < 116 && q >= 0 && q < 10 && ab + q !== i) { i = ab + q; ton(76, 0.03, 'square', 0.03); } },
    taste(k) { if (k === 'up') i = (i + n - 1) % n; else if (k === 'down') i = (i + 1) % n; else if (k === 'left') i = Math.max(0, i - 10); else if (k === 'right') i = Math.min(n - 1, i + 10); else if (k === 'b') this.fertig(); },
  });
}
// Ein Brief von Ilva: Text und, eigens abgesetzt, ihre Kritzelei
async function zeigeBrief(nr) {
  const b = INHALT.briefe.find(e => e.nr === nr); if (!b) return;
  const teile = b.text.replace(/\{SPIELER\}/g, SP.name).split(/\[Kritzelei: ([^\]]*)\]/);
  for (let i = 0; i < teile.length; i++) { const t = teile[i].trim(); if (!t) continue; await sag(i % 2 ? '(Am Rand eine Kritzelei: ' + t + ')' : t, { wer: 'Ilvas Brief ' + nr }); }
}
async function briefMenue() {
  if (!SP.post.length) return sag('Du hast noch keinen Brief von Ilva gefunden. Sie verliert sie überall.');
  for (let start = 0; ;) {
    const liste = SP.post.slice().sort((a, b) => a - b), i = await wahl(liste.map(nr => ({ text: 'Brief ' + nr, rechts: (INHALT.briefe.find(e => e.nr === nr) || {}).fundort })), { x: 100, y: 4, w: 136, sicht: 8, start, titel: SP.post.length + ' von ' + INHALT.briefe.length });
    if (i < 0) return; start = i; await zeigeBrief(liste[i]);
  }
}
function hauptMenue() {
  ereignis(async () => {
    for (; ;) {
      const tasten = getComputedStyle(document.getElementById('steuer')).display !== 'none';       // nur wo es Tasten auf dem Bildschirm gibt
      const e = ['Chronik', 'Team', 'Beutel', 'Briefe', 'Zeichen', 'Speichern', tonAn ? 'Ton aus' : 'Ton an'].concat(tasten ? [mitKreuz ? 'Kreuz aus' : 'Kreuz an'] : [], ['Zurück']);
      const i = await wahl(e.map((t, n) => ({ text: t, grau: n === 1 && !SP.team.length })), { x: 160, y: 4, w: 76, titel: '', sicht: 9 });
      if (i < 0 || i === e.length - 1) return;
      if (i === 0) await chronikMenue(); else if (i === 1) { if (SP.team.length) await teamMenue(); } else if (i === 2) await beutelMenue(); else if (i === 3) await briefMenue();
      else if (i === 4) await sag(SP.zeichen.length ? 'Deine Zeichen: ' + SP.zeichen.join(', ') + '.' : 'Du hast noch kein Zeichen einer Hüterin oder eines Hüters.');
      else if (i === 5) await sag(speichern() ? (WOLKE.bereit ? 'Gespeichert. Der Stand liegt in deinem Claude Konto und wandert mit auf andere Geräte.' : 'Gespeichert. Der Stand liegt in diesem Browser auf diesem Gerät.') + ' Das Spiel speichert auch von selbst.' : 'Speichern ist hier gerade nicht möglich.');
      else if (i === 6) { tonAn = !tonAn; if (tonAn) { tonStart(); liedId = null; lied(W.karte.musik); } else if (liedZeit) clearTimeout(liedZeit); }
      else if (i === 7) { setzeKreuz(!mitKreuz); await sag(mitKreuz ? 'Das Steuerkreuz ist wieder da.' : 'Das Steuerkreuz ist weg. Wisch über den Bildschirm, um zu laufen.'); }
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
function zeichneAtmo(dunkel) {
  const nachtJetzt = dunkel > 0.35, n = nachtJetzt ? 14 : 20;
  for (let i = 0; i < n; i++) {
    const drift = nachtJetzt ? 0.08 : 0.14;
    const x = ((hashI(i, 3, 21) * 480 + bildNr * drift + Math.sin(bildNr / 46 + i * 0.9) * 10) % 480 + 480) % 480;
    const y = ((hashI(i, 7, 29) * 320 + Math.sin(bildNr / 58 + i * 1.1) * 12 + bildNr * 0.03) % 320 + 320) % 320;
    const px = Math.round(x), py = Math.round(y);
    if (nachtJetzt) {
      const puls = 0.35 + 0.5 * (0.5 + 0.5 * Math.sin(bildNr / 11 + i * 1.7));
      ctx.fillStyle = 'rgba(180,255,110,' + (0.18 * puls).toFixed(3) + ')';
      ctx.fillRect(px - 1, py - 1, 4, 4);
      ctx.fillStyle = 'rgba(220,255,140,' + (puls * Math.min(1, dunkel + 0.25)).toFixed(3) + ')';
      ctx.fillRect(px, py, 2, 2);
      ctx.fillStyle = 'rgba(255,255,210,' + (puls * 0.7).toFixed(3) + ')';
      ctx.fillRect(px, py, 1, 1);
    } else {
      ctx.fillStyle = 'rgba(255,246,185,' + (0.28 + hashI(i, 9, 4) * 0.16).toFixed(3) + ')';
      ctx.fillRect(px, py, 2, 2);
      ctx.fillStyle = 'rgba(255,252,220,0.22)';
      ctx.fillRect(px, py, 1, 1);
    }
  }
}
function zeichneWelt() {
  const s = W.s, k = W.karte, bw = k.w * K2, bh = k.h * K2;
  const kx = bw <= 480 ? -Math.floor((480 - bw) / 2) : Math.round(Math.max(0, Math.min(bw - 480, s.px * 2 + 16 - 240)));
  const ky = bh <= 320 ? -Math.floor((320 - bh) / 2) : Math.round(Math.max(0, Math.min(bh - 320, s.py * 2 + 16 - 160)));
  ctx.setTransform(SC / 2, 0, 0, SC / 2, 0, 0);                    // feine Ebene: 480 x 320
  if (k.innen) { ctx.fillStyle = '#14101c'; ctx.fillRect(0, 0, 480, 320); }
  const bew = [], schatten = (x, y) => { ctx.fillStyle = 'rgba(16,24,20,0.28)'; ctx.beginPath(); ctx.ellipse(x + 16, y + 30, 12, 4.4, 0, 0, Math.PI * 2); ctx.fill(); };
  const figur = (look, dir, fr, x, y) => ctx.drawImage(figurBild(look), dir * FIG_FRAMES * FIG_W, 0, FIG_W, FIG_H, x - 8, y - 24, FIG_W, FIG_H);
  const grasVorn = (tx, ty) => { if (kachel(tx, ty) === ',') { const dx = Math.round(Math.sin(bildNr / 10 + tx) * 1.4); ctx.drawImage(hochBild(hochSaat(tx, ty), true), tx * K2 - 3 - kx + dx, ty * K2 - 3 - ky); } };
  // Wesen im hohen Gras bleiben verborgen: man sieht nur das Rascheln. Seltene rascheln kuerzer und seltener.
  for (const e of W.wesen) bew.push({ y: e.y * K2 + 2, z() {
    const unterwegs = e.px !== e.x * TS || e.py !== e.y * TS, takt = (bildNr + e.x * 37 + e.y * 91) % (e.selten ? 230 : 110); if (!unterwegs && takt >= (e.selten ? 20 : 38)) return;
    const x = Math.round(e.px * 2) - kx, y = Math.round(e.py * 2) - ky, dx = ((bildNr >> 2) & 1) ? 1 : -1;
    ctx.drawImage(hochBild(hochSaat(e.x, e.y), false), x - 3 + dx, y - 4);
    for (let i = 0; i < 3; i++) { const p = ((bildNr + i * 9 + e.x * 5) % 26) / 26; ctx.fillStyle = i % 2 ? '#a2e684' : '#66c05e'; ctx.fillRect(Math.round(x + 7 + i * 8 + Math.sin(p * 6 + i) * 3), Math.round(y + 12 - p * 16), 2, 2); }
  } });
  for (const f of W.fig) bew.push({ y: f.y * K2, z() { const x = f.x * K2 - kx, y = f.y * K2 - ky; schatten(x, y); if (f.wesen) ctx.drawImage(wesenBild(wesenNr(f.wesen), 'f', false, true), x - 8, y - 20 + Math.round(Math.sin(bildNr / 40) * 1)); else figur(LOOK[f.look], f.dir, 0, x, y); grasVorn(f.x, f.y); if (f.ruf > 0) { f.ruf--; ctx.fillStyle = '#fffaf0'; ctx.fillRect(x + 8, y - 46, 16, 18); ctx.fillStyle = '#c85040'; ctx.fillRect(x + 14, y - 42, 4, 8); ctx.fillRect(x + 14, y - 32, 4, 3); } } });
  if (SP.team.length && W.partner && !k.innen) bew.push({ y: W.partner.py * 2, z() {
    const p = W.partner, x = Math.round(p.px * 2) - kx, y = Math.round(p.py * 2) - ky, fr = (Math.abs(p.px - p.x * TS) + Math.abs(p.py - p.y * TS) > 0.4) ? ((bildNr >> 3) & 1) : 0;
    schatten(x, y); ctx.drawImage(wesenBild(SP.team[0].nr, p.dir === 1 ? 'r' : 'f', SP.team[0].glanz, true), x - 8, y - 22 + (fr ? -1 : 0), 48, 48);
    if (p.herz > 0) { ctx.fillStyle = '#f07090'; ctx.fillRect(x + 12, y - 36 - Math.round((50 - p.herz) / 8), 3, 3); ctx.fillRect(x + 16, y - 36 - Math.round((50 - p.herz) / 8), 3, 3); ctx.fillRect(x + 13, y - 34 - Math.round((50 - p.herz) / 8), 5, 3); }
  } });
  const spieler = (geist) => {
    const fr = s.geht > 0 ? [1, 0, 2, 0][(s.schritt >> 3) & 3] : 0, hop = (s.sprung > 0 || s.geht > 16) ? -Math.round(Math.sin((32 - (s.sprung || s.geht)) / 32 * Math.PI) * 14) : 0, x = Math.round(s.px * 2) - kx, y = Math.round(s.py * 2) - ky;
    if (geist) ctx.globalAlpha = 0.3; else { schatten(x, y + (hop ? 4 : 0)); if (hop) { ctx.fillStyle = 'rgba(16,24,20,0.18)'; ctx.beginPath(); ctx.ellipse(x + 16, y + 30, 8, 3, 0, 0, Math.PI * 2); ctx.fill(); } }
    figur(LOOK.spieler, s.dir, fr, x, y + hop); ctx.globalAlpha = 1;
    if (!geist && !hop) { grasVorn(s.x, s.y); if (s.geht > 0) grasVorn(s.x - DX[s.dir], s.y - DY[s.dir]); }
  };
  bew.push({ y: s.py * 2 + 1, z() { spieler(false); } });
  const f = (SP.zeit % 2400) / 2400, dunkel = k.innen ? 0 : f >= 0.65 && f < 0.95 ? 1 : f >= 0.58 && f < 0.65 ? (f - 0.58) / 0.07 : f >= 0.95 ? (1 - f) / 0.05 : 0;
  zeichneKarte(ctx, k, kx, ky, 480, 320, bildNr, bew, dunkel, () => spieler(true));     // der blasse zweite Abdruck haelt die Figur hinter Kronen und Daechern sichtbar
  if (!k.innen) {
    zeichneAtmo(dunkel);
    for (let y = Math.floor(ky / K2); y <= Math.floor((ky + 320) / K2); y++) for (let x = Math.floor(kx / K2); x <= Math.floor((kx + 480) / K2); x++) {
      if (y < 0 || x < 0 || y >= k.h || x >= k.w) continue;
      const ch = k.z[y][x], ox = x * K2 - kx, oy = y * K2 - ky, sway = Math.round(Math.sin(bildNr / 14 + x * 0.7 + y) * 1.5);
      if (ch === '*' || (ch === '.' && hashI(x, y, 90) < 0.34)) { ctx.fillStyle = '#f27aa2'; ctx.fillRect(ox + 10 + sway, oy + 12, 2, 2); ctx.fillStyle = '#f8d64e'; ctx.fillRect(ox + 18 - sway, oy + 18, 2, 2); }
      if (k.titel === 'Lianenfurt' && ch === '~') { ctx.fillStyle = 'rgba(200,244,250,' + (0.18 + 0.1 * Math.sin(bildNr / 8 + x)).toFixed(3) + ')'; ctx.fillRect(ox + ((bildNr + x * 3) % 20), oy + 10 + ((y + (bildNr >> 3)) % 8), 8, 1); }
    }
    for (const b of W.blaetter || []) { ctx.fillStyle = b.c; ctx.fillRect(Math.round(b.x - kx), Math.round(b.y - ky), 2, 2); }
  }
  if (W.fade > 0) { ctx.fillStyle = 'rgba(8,10,16,' + (W.fade / 12).toFixed(3) + ')'; ctx.fillRect(0, 0, 480, 320); }
  ctx.setTransform(SC, 0, 0, SC, 0, 0);
  if (W.titelT > 0 && !UI.length) {
    const ein = W.titelEin > 0 ? (18 - W.titelEin) / 18 : 1, aus = W.titelT < 28 ? W.titelT / 28 : 1, a = Math.min(ein, aus);
    const w = breite(k.titel, 8) + 16, bx = 4 - (1 - ein) * (w + 8);
    ctx.globalAlpha = a; kasten(bx, 4, w, 16); tx(k.titel, bx + 8, 8); ctx.globalAlpha = 1;
  }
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
  // Finger: ein Tipp aufs Bild waehlt den getroffenen Eintrag. Wo es nichts zu treffen gibt, gilt er als A.
  if (ZIEH.tipp) { const p = ZIEH.tipp, f = UI[UI.length - 1]; ZIEH.tipp = null; if (f && f.tipp) f.tipp(p.x, p.y); else gedr.a = true; }
  // Eine gehaltene Richtung wiederholt sich in Fenstern, damit lange Listen nicht Druck fuer Druck gehen.
  // Wer die Richtung schon aus der Welt mitbringt, loest nichts aus, bis er einmal loslaesst.
  for (const k of ['up', 'down', 'left', 'right']) { if (!gehalten[k] || !UI.length) haltT[k] = gehalten[k] ? -1 : 0; else if (haltT[k] >= 0 && ++haltT[k] > 22 && haltT[k] % 6 === 0) gedr[k] = true; }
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
  cv = document.getElementById('bild'); ctx = cv.getContext('2d'); document.body.classList.toggle('mitkreuz', mitKreuz); baueBaeume(); groesse(); addEventListener('resize', groesse); addEventListener('orientationchange', () => setTimeout(groesse, 200)); if (window.ResizeObserver) new ResizeObserver(groesse).observe(document.getElementById('rahmen'));
  for (const n of ['gesturestart', 'gesturechange', 'dblclick', 'contextmenu']) document.addEventListener(n, e => e.preventDefault()); document.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
  const wecken = () => { tonStart(); if (AC && AC.state === 'suspended') AC.resume(); }; for (const n of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(n, wecken);
  const TASTEN = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right', z: 'a', y: 'a', Enter: 'a', ' ': 'a', x: 'b', Escape: 'b', Backspace: 'b', m: 'm', Shift: 'm', Tab: 'm' };
  addEventListener('keydown', e => { const k = TASTEN[e.key] || TASTEN[e.key.toLowerCase()]; if (k) { druck(k, true); e.preventDefault(); } });
  addEventListener('keyup', e => { const k = TASTEN[e.key] || TASTEN[e.key.toLowerCase()]; if (k) { druck(k, false); e.preventDefault(); } });
  for (const b of document.querySelectorAll('[data-t]')) {
    const k = b.dataset.t, an = (e) => { e.preventDefault(); b.classList.add('an'); druck(k, true); }, aus = (e) => { e.preventDefault(); b.classList.remove('an'); druck(k, false); };
    b.addEventListener('pointerdown', an); b.addEventListener('pointerup', aus); b.addEventListener('pointercancel', aus); b.addEventListener('pointerleave', aus); b.addEventListener('contextmenu', e => e.preventDefault());
  }
  // Finger (und Maus) ueberall ausser auf den Tasten: wischen haelt eine Richtung, ein kurzer Tipp aufs Bild waehlt
  const finger = new Map();
  const imBild = (e) => { const r = cv.getBoundingClientRect(); return e.clientX >= r.left && e.clientX < r.right && e.clientY >= r.top && e.clientY < r.bottom ? { x: (e.clientX - r.left) / r.width * LW, y: (e.clientY - r.top) / r.height * LH } : null; };
  const ziehe = () => {
    let dx = ZIEH.x - ZIEH.ax, dy = ZIEH.y - ZIEH.ay, d = Math.hypot(dx, dy);
    if (d > ZIEH_MAX) { const f = (d - ZIEH_MAX) / d; ZIEH.ax += dx * f; ZIEH.ay += dy * f; dx -= dx * f; dy -= dy * f; d = ZIEH_MAX; }     // der Aufsetzpunkt wandert mit, so bleibt jede Wende kurz
    let neu = null;
    if (d >= (ZIEH.dir ? ZIEH_TOT * 0.6 : ZIEH_TOT)) {
      const alt = ZIEH.dir, altQuer = alt === 'left' || alt === 'right', ax = Math.abs(dx), ay = Math.abs(dy);
      const quer = !alt ? ax > ay : altQuer ? ax * 1.35 > ay : !(ay * 1.35 > ax);                                                  // die bisherige Achse haelt, bis die andere deutlich ueberwiegt
      neu = quer ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
    }
    if (neu !== ZIEH.dir) { if (ZIEH.dir) druck(ZIEH.dir, false); if (neu) druck(neu, true); ZIEH.dir = neu; }
    ZIEH.weit = !!neu && d >= ZIEH_RENN;
  };
  const loslassen = (id, sauber) => {
    finger.delete(id); if (id !== ZIEH.id) return;
    if (sauber && ZIEH.dir && performance.now() - ZIEH.t0 < 320) {                       // kurzer Wisch: so weit gehen, wie gewischt wurde
      const quer = ZIEH.dir === 'left' || ZIEH.dir === 'right', feld = cv.getBoundingClientRect().width / 15, weg = Math.abs(quer ? ZIEH.x - ZIEH.sx : ZIEH.y - ZIEH.sy);
      ZIEH.restDir = ZIEH.dir; ZIEH.rest = Math.max(1, Math.min(6, Math.round(weg / feld)));
    }
    if (ZIEH.dir) druck(ZIEH.dir, false); ZIEH.id = null; ZIEH.dir = null; ZIEH.weit = false;
  };
  document.addEventListener('pointerdown', e => {
    if ((e.target.closest && e.target.closest('[data-t]')) || (e.pointerType === 'mouse' && e.button !== 0)) return;
    finger.set(e.pointerId, { x: e.clientX, y: e.clientY, t: performance.now(), still: true, bild: !!imBild(e) });
    if (!mitKreuz && ZIEH.id === null) { ZIEH.id = e.pointerId; ZIEH.ax = ZIEH.x = ZIEH.sx = e.clientX; ZIEH.ay = ZIEH.y = ZIEH.sy = e.clientY; ZIEH.t0 = performance.now(); ZIEH.rest = 0; ZIEH.dir = null; ZIEH.weit = false; }
  });
  document.addEventListener('pointermove', e => {
    const f = finger.get(e.pointerId); if (!f) return; if (Math.hypot(e.clientX - f.x, e.clientY - f.y) >= ZIEH_TOT) f.still = false;
    if (e.pointerId === ZIEH.id) { ZIEH.x = e.clientX; ZIEH.y = e.clientY; ziehe(); }
  });
  document.addEventListener('pointerup', e => { const f = finger.get(e.pointerId), p = imBild(e); if (f && f.still && f.bild && p && performance.now() - f.t < 500) ZIEH.tipp = p; loslassen(e.pointerId, true); });
  document.addEventListener('pointercancel', e => loslassen(e.pointerId));
  const alleLos = () => { for (const id of [...finger.keys()]) loslassen(id); }; addEventListener('blur', alleLos); document.addEventListener('visibilitychange', () => { if (document.hidden) alleLos(); });
  cv.addEventListener('touchstart', e => e.preventDefault(), { passive: false });     // keine Lupe, kein Doppeltipp-Zoom auf dem Bild
  // fester Takt von 60 Schritten je Sekunde, egal wie schnell der Bildschirm ist (iPad Pro zeigt 120 Bilder)
  let letzte = 0, rest = 0;
  const lauf = (t) => { rest += Math.min(100, t - (letzte || t)); letzte = t; let n = 0; while (rest >= 15 && n < 4) { rest -= 1000 / 60; n++; try { bild(); } catch (err) { console.error(err); } } if (n === 4 || rest < -5) rest = 0; requestAnimationFrame(lauf); };
  if (!window.__ohneSchleife) requestAnimationFrame(lauf);
  if (window.claude && window.claude.hot && window.claude.hot.snapshot) try { window.claude.hot.snapshot(() => (SP && W ? (speichern(true), SP) : {})); } catch (e) { }
  if (heiss && heiss.v === 1 && heiss.name) { SP = heiss; WOLKE.geladenT = SP.gespeichert || 0; modus = 'welt'; ladeKarte(SP.karte, SP.x, SP.y, SP.dir); } else titel();
  const sichern = () => { if (modus === 'welt' && W && SP && !K && sperre === 0) { speichern(true); wolkeSchreib(); } }; document.addEventListener('visibilitychange', () => { if (document.hidden) sichern(); }); addEventListener('pagehide', sichern);
}
