'use strict';
// ===================================================================
// NACHHALL  -  Neue Routen in den alten Ländern (tief_kueste): Ablauf, Aufgaben und Aussehen. Karten: js/05e_wege_tief_kueste.js
// Doppelschacht: das Spiegelbild läuft mit, ein Feld ist nur frei, wenn es auf beiden Seiten frei ist. An den Lücken tauscht man die Seite.
// Schneckenmoor:    zwei Schnecken ziehen eine Runde, ihre Spur trägt zwölf Felder lang. Wer stehen bleibt, landet nass am letzten Ufer.
// Quallenbucht:     Quallen werfen einen weiter, rosa drei Felder, blaue fünf.
// Horchbucht:       Horchmuscheln schicken den eigenen Nachhall auf die letzte Platte zurück, er hält dort den Klaffer offen.
// ===================================================================
{
const { Blatt, P3, rausch2, klemm, weich, hell } = window.AR_PRUEFUNG.MALZEUG, { lichtpunkt } = window.AR_PRUEFUNG.MALZEUG.UMFELD;
const hier = (id) => !!W && W.karte && W.karte.id === id, frisch = {};          // frisch: was nur bis zum Verlassen der Karte gilt
const bildVon = (name, w, h, fn, rand) => stoff('wtk_' + name, () => { const b = new Blatt(w, h); fn(b); if (rand) b.rand(rand); return b.bild(); });
// Eine Zeile am unteren Rand, die nichts anhält. Gibt es im Spiel schon eine, gilt die, sonst malt zeigeEigeneZeile
const zeile = (text) => { if (typeof kurzmeldung === 'function') kurzmeldung(text); else W.wtkZeile = { text, ab: bildNr }; };
function zeigeEigeneZeile() { const q = W.wtkZeile; if (!q || UI.length) return; const t = 200 - (bildNr - q.ab); if (t <= 0) { W.wtkZeile = null; return; } const b = breite(q.text, 7) + 16, y = 140 + Math.max(0, 10 - t) * 2.4 + Math.max(0, t - 190) * 2.4; kasten(120 - b / 2, y, b, 16, { c: '#fff7e6' }); tx(q.text, 120, y + 4, { a: 'center', g: 7, c: '#3a2618' }); }
const RAND_T = [14, 11, 30], RAND_K = [44, 42, 52];
// Diese drei gehen nicht, davon handeln ihre Geschichten. Sie drehen sich nur zu dir um, und danach starren sie weiter
const STEHT = { oma_mitte: 3, oma_ettim: 2, widder: 2 }, neben = (f) => Math.abs(W.s.x - f.x) + Math.abs(W.s.y - f.y) === 1;
{ const alt = gehtHerum; gehtHerum = function (f) { return STEHT[f.id] === undefined && alt(f); }; }
function starren() {
  if (sperre || UI.length) return; for (const f of W.fig) if (STEHT[f.id] !== undefined) { f.t = 999; if (!neben(f)) f.dir = STEHT[f.id]; }
}

// ===================================================================
// 1  Doppelschacht
// ===================================================================
const SPIEGEL = KARTEN.zwillingsschacht.spiegel, ACHSE = SPIEGEL.achse, imSpiegel = (x, y) => x !== ACHSE && y >= SPIEGEL.von && y <= SPIEGEL.bis;
{ const alt = frei; frei = function (x, y) { return alt(x, y) && (!hier('zwillingsschacht') || !imSpiegel(x, y) || alt(2 * ACHSE - x, y)); }; }
// Das Spiegelbild: dieselbe Figur, seitenverkehrt und etwas kühler. Wer lange stillsteht, wird von ihm angesehen
function blasseFigur(farbe, dir, fr) {
  return stoff('wtk_blass' + farbe + dir + fr, () => { const c = document.createElement('canvas'); c.width = FIG_W; c.height = FIG_H; const X = c.getContext('2d'); X.drawImage(figurBild(LOOK.spieler), (dir * FIG_FRAMES + fr) * FIG_W, 0, FIG_W, FIG_H, 0, 0, FIG_W, FIG_H); X.globalCompositeOperation = 'source-atop'; X.fillStyle = farbe; X.fillRect(0, 0, FIG_W, FIG_H); X.globalCompositeOperation = 'source-over'; return c; });
}
const schrittBild = (s) => s.geht > 0 ? [1, 0, 2, 0][(s.schritt >> 3) & 3] : 0;
// Was drüben im Weg steht, sieht man auf der eigenen Seite nicht. Darum schimmert es dort in deiner Nähe als blasser Kristall auf: hier kommt dein Spiegelbild nicht mit
const fester = (x, y) => FEST.includes(kachel(x, y)) || !!figurBei(x, y), nurDrueben = (x, y) => imSpiegel(x, y) && !fester(x, y) && fester(2 * ACHSE - x, y);
const WAS_DRUEBEN = { '^': 'ein Brocken', A: 'eine Laterne', u: 'ein Busch', T: 'eine Kiste', '~': 'ein Teich', S: 'ein Schild' };
const stoerer = (x, y) => { const f = figurBei(x, y); return f ? f.name || 'jemand' : WAS_DRUEBEN[kachel(x, y)] || 'die Wand'; };
const schimmer = (n) => stoff('wtk_schimmer' + n, () => {
  const c = document.createElement('canvas'); c.width = 32; c.height = 34; const X = c.getContext('2d'); X.globalAlpha = n / 9; X.fillStyle = 'rgba(120,214,255,0.35)'; X.beginPath(); X.ellipse(16, 27, 14, 6, 0, 0, 7); X.fill(); X.strokeStyle = 'rgba(214,246,255,0.8)'; X.lineWidth = 1; X.stroke();
  for (const [x, w, h] of [[8, 5, 13], [24, 5, 11], [16, 7, 22]]) { const P = [[x - w / 2, 28], [x - w / 2, 28 - h * 0.7], [x, 28 - h], [x + w / 2, 28 - h * 0.7], [x + w / 2, 28]]; X.beginPath(); P.forEach(([a, b], i) => i ? X.lineTo(a, b) : X.moveTo(a, b)); X.closePath(); X.fillStyle = 'rgba(150,226,255,0.55)'; X.fill(); X.strokeStyle = 'rgba(236,252,255,0.95)'; X.stroke(); X.fillStyle = 'rgba(255,255,255,0.5)'; X.fillRect(Math.round(x - w / 2) + 1, Math.round(28 - h * 0.62), 1, Math.round(h * 0.5)); } return c;
});
function schimmerDinge() {
  const L = []; for (let y = SPIEGEL.von; y <= SPIEGEL.bis; y++) for (let x = 0; x < KARTEN.zwillingsschacht.w; x++) if (x !== ACHSE && !FEST.includes(KARTEN.zwillingsschacht.z[y][x])) L.push({ x: -1, y: -1, px: x * TS, py: y * TS, tief: -6, hoch: 2, schimmer: true, male() {
    const s = W.s, w = Math.hypot(s.px / TS - x, s.py / TS - y); if (w > 3.4 || (s.x < ACHSE) !== (x < ACHSE) || !imSpiegel(s.x, s.y) || frisch.tausch || !nurDrueben(x, y)) return null; const p = frisch.prall, stoss = p && p.x === 2 * ACHSE - x && p.y === y && bildNr - p.t < 30; return schimmer(stoss ? 9 : Math.max(1, Math.min(7, Math.ceil((3.4 - w) * 3))));
  } }); return L;
}
// Dein Begleiter hat drüben auch einen
function begleiterDrueben() {
  return { x: -1, y: -1, px: 0, py: -99, male(d) {
    const p = W.partner, k = SP.team[0], y = Math.round(p ? p.py / TS : 0); if (!p || !k || W.sprungW || !imSpiegel(-1, y) || !imSpiegel(-1, W.s.y) || Math.abs(p.px - ACHSE * TS) < 6) return null;
    const c = frisch.blatt = frisch.blatt || leinwand(96, 96), X = c.getContext('2d'); X.globalCompositeOperation = 'source-over'; X.clearRect(0, 0, 96, 96); maleGang(X, 48, 80, { nr: k.nr, glanz: k.glanz, dir: [0, 1, 3, 2][p.dir], weg: p.weg, geht: !!p.voll || p.ruhe === 0, ruhe: p.ruhe || 0, froh: p.herz > 0 });
    X.globalCompositeOperation = 'source-atop'; X.fillStyle = 'rgba(120,220,255,0.3)'; X.fillRect(0, 0, 96, 96); d.px = 2 * ACHSE * TS - p.px; d.py = p.py; d.hoch = -13; return c;
  } };
}
function zwillingDing() {
  return { x: -1, y: -1, px: 0, py: -99, male(d) {
    const s = W.s; if (frisch.tausch) { d.px = frisch.tausch.zx; d.py = s.py; return blasseFigur('rgba(120,220,255,0.3)', frisch.tausch.dir, (bildNr >> 3) % 2 + 1); }
    if (!imSpiegel(s.x, s.y) && !(s.geht > 0 && imSpiegel(s.vx, s.vy))) return null;
    const p = frisch.prall, st = p && bildNr - p.t < 16 ? Math.sin((bildNr - p.t) / 16 * Math.PI) * 4 : 0; d.px = 2 * ACHSE * TS - s.px + (st ? Math.sign(p.x - (2 * ACHSE - s.x)) * st : 0); d.py = s.py + (st ? Math.sign(p.y - s.y) * st : 0); frisch.still = s.geht > 0 || UI.length ? 0 : (frisch.still || 0) + 1;
    return blasseFigur('rgba(120,220,255,0.3)', frisch.still > 420 ? (s.x < ACHSE ? 2 : 3) : [0, 1, 3, 2][s.dir], schrittBild(s));
  } };
}
async function seiteTauschen() {
  const s = W.s, von = s.x, nach = 2 * ACHSE - s.x; if (!fl('spiegel_tausch')) { SP.flags.spiegel_tausch = 1; await sag('Hier ist ein Spalt im Kristall. Dein Spiegelbild will auch durch. Natürlich genau jetzt.'); await sag('„Nach dir.“ Ihr sagt es gleichzeitig. Ihr geht auch gleichzeitig. Es wird kurz eng, und es riecht nach dir.'); }
  s.dir = nach > von ? 3 : 2; const p = W.partner, pv = p && [p.px, p.py]; if (p) Object.assign(p, { dir: s.dir, voll: 0, schwimmt: false }); frisch.tausch = { zx: nach * TS, dir: 5 - s.dir }; ton(84, 0.3, 'sine', 0.06);
  for (let i = 1; i <= 32; i++) { s.px = (von + (nach - von) * i / 32) * TS; frisch.tausch.zx = (nach + (von - nach) * i / 32) * TS; s.geht = 8; s.schritt++; if (p) { p.px = pv[0] + (ACHSE * TS - pv[0]) * i / 32; p.py = pv[1] + (s.y * TS - pv[1]) * i / 32; p.weg = (p.weg || 0) + 1; p.ruhe = 0; } if (i === 16) ton(88, 0.4, 'sine', 0.06); await pause(1); }      // der Begleiter kommt hinterher und steht am Ende im Spalt
  s.geht = 0; s.vx = von; s.vy = s.y; s.x = nach; s.px = nach * TS; frisch.tausch = null; if (p) Object.assign(p, { x: ACHSE, y: s.y, px: ACHSE * TS, py: s.y * TS });
}
const RICHTUNG = [['down', 0], ['up', 1], ['left', 2], ['right', 3]], gedrueckt = () => { const q = RICHTUNG.find(([k]) => gehalten[k] || (ZIEH.rest > 0 && ZIEH.restDir === k)); return q ? q[1] : -1; };
function schachtSchritt() {                          // vor dem gewöhnlichen Schritt. true: heute übernimmt der Spiegel
  const s = W.s, d = gedrueckt(); if (sperre || UI.length || s.geht > 0 || W.wechsel || d < 0 || !imSpiegel(s.x, s.y) || drehtNur(d)) return false; const x = s.x + DX[d], y = s.y + DY[d];
  if (x === ACHSE && SPIEGEL.luecken.includes(y)) { ZIEH.rest = 0; ereignis(seiteTauschen); return true; }
  if (nurDrueben(x, y) && !(frisch.prall && bildNr - frisch.prall.t < 40)) {
    const m = 2 * ACHSE - x; s.dir = d; frisch.prall = { x: m, y, t: bildNr }; ton(52, 0.09, 'triangle', 0.07);
    if (!fl('spiegel_prall')) { SP.flags.spiegel_prall = 1; ereignis(() => sag('Bei dir ist frei. Aber drüben steht deinem Spiegelbild etwas im Weg. Und ohne dein Spiegelbild gehst du nirgendwohin. Solche Stellen schimmern blau.')); return true; }
    const was = stoerer(m, y); if (frisch.was !== was || bildNr - (frisch.gemeldet || -999) > 200) { frisch.gemeldet = bildNr; frisch.was = was; zeile('Drüben ist ' + was + ' im Weg.'); }
  }
  return false;
}

// ===================================================================
// 2  Schneckenmoor
// ===================================================================
const RUNDE = (() => { const P = KARTEN.schneckenmoor.runde, L = []; P.forEach(([x, y], i) => { const [u, v] = P[(i + 1) % P.length]; while (x !== u || y !== v) { L.push([x, y]); x += Math.sign(u - x); y += Math.sign(v - y); } }); return L; })(), TEMPO = 26, HALT = 12 * TEMPO;
function schneckenLos() {
  const n = RUNDE.length; W.spur = new Map(); W.festland = null; W.schnecken = [['gross', 4], ['klein', 4 + (n >> 1)]].map(([art, i]) => ({ art, i, t: 0, wart: 0, ding: { x: -1, y: -1, px: 0, py: 0 } }));
  for (const q of W.schnecken) for (let j = 1; j < 12; j++) W.spur.set(RUNDE[(q.i - j + n) % n].join(), HALT - j * TEMPO);
  for (const q of W.schnecken) { stelleSchnecke(q); q.ding.male = () => schneckenBild(q.art, q.dir, (bildNr >> 4) % 2); W.dinge.push(q.ding); }
  RUNDE.forEach(([x, y]) => W.dinge.push({ x: -1, y: -1, px: x * TS, py: y * TS, flach: true, hoch: -5, male: () => { const r = W.spur.get(x + ',' + y); return r > 0 ? schleimBild(Math.min(3, Math.floor(r / 78)), (x * 3 + y) % 3) : null; } }));
}
function stelleSchnecke(q) { const n = RUNDE.length, [x, y] = RUNDE[q.i], [u, v] = RUNDE[(q.i + 1) % n], t = q.t / TEMPO; q.dir = u > x ? 3 : u < x ? 2 : v > y ? 0 : 1; q.ding.px = (x + (u - x) * t) * TS; q.ding.py = (y + (v - y) * t) * TS; q.ding.hoch = -4; q.ding.tief = 1; q.feld = [x + ',' + y, q.t > 4 ? u + ',' + v : '']; }
const schneckeAuf = (x, y) => (W.schnecken || []).find(q => q.feld.includes(x + ',' + y));
{ const alt = frei; frei = function (x, y) { if (!hier('schneckenmoor') || !W.schnecken) return alt(x, y); if (schneckeAuf(x, y)) return false; return kachel(x, y) === '~' && !W.ritt ? W.spur.get(x + ',' + y) > 0 : alt(x, y); }; }
function moorSchritt() {
  if (!W.schnecken || sperre || UI.length || W.wechsel) return; const s = W.s, n = RUNDE.length;
  for (const [p, r] of W.spur) if (r <= 1) W.spur.delete(p); else W.spur.set(p, r - 1);
  for (const q of W.schnecken) {
    const [u, v] = RUNDE[(q.i + 1) % n], im = (s.x === u && s.y === v) || (s.geht > 0 && s.vx === u && s.vy === v);
    if (im && q.t <= 4) { q.wart++; if (q.wart === 60) { ton(62, 0.3, 'triangle', 0.06); zeile(q.art === 'gross' ? 'Rakete wartet. Rakete hat Zeit.' : 'Husch stupst dich an. Ganz sanft.'); } continue; }
    q.wart = 0; if (++q.t >= TEMPO) { W.spur.set(RUNDE[q.i].join(), HALT); q.i = (q.i + 1) % n; q.t = 0; } stelleSchnecke(q);
  }
  if (kachel(s.x, s.y) !== '~') { if (!W.festland || W.festland[0] !== s.x || W.festland[1] !== s.y) { W.festland = [s.x, s.y]; SP.flags.moor_ufer = s.x + ',' + s.y; } } else if (!W.ritt && s.geht <= 0 && !(W.spur.get(s.x + ',' + s.y) > 0) && !schneckeAuf(s.x, s.y)) ereignis(nasseFuesse);
}
// Wer auf der Spur gespeichert hat, die beim Laden woanders liegt, kommt an sein eigenes Ufer und nicht an das naechste
{ const alt = sichererPlatz; sichererPlatz = function (k, x, y) { if (k.id === 'schneckenmoor' && k.z[y] && k.z[y][x] === '~' && SP.flags.moor_ufer) { const [a, b] = String(SP.flags.moor_ufer).split(',').map(Number); if (kachel(a, b) !== '~' && frei(a, b)) return [a, b]; } return alt(k, x, y); }; }
async function nasseFuesse() {
  const s = W.s, [x, y] = W.festland || (SP.flags.moor_ufer ? String(SP.flags.moor_ufer).split(',').map(Number) : [11, 24]);      // wer auf der Spur speichert, kommt nach dem Laden an sein eigenes Ufer zurueck
   ton(50, 0.25, 'sine', 0.1); ton(43, 0.3, 'triangle', 0.07); W.platsch = { x: s.x, y: s.y, t: 0 }; for (let i = 1; i < 12; i++) { W.fade = i; await pause(1); }
  Object.assign(s, { x, y, vx: x, vy: y, px: x * TS, py: y * TS, geht: 0, sprung: 0 }); if (W.partner) Object.assign(W.partner, { x, y, px: x * TS, py: y * TS }); await pause(10);
  if (!fl('moor_nass')) { SP.flags.moor_nass = 1; await sag('Die Spur ist getrocknet, das Moor nicht. Du watest zum Ufer zurück. Nasse Hosen, sonst nichts.'); } else zeile(['Platsch. Zurück ans Ufer.', 'Die Hose war fast wieder trocken.', 'Das Moor kennt dich jetzt beim Namen.'][zufall(3)]);
}

// ===================================================================
// 3  Quallenbucht
// ===================================================================
const QUALLEN = KARTEN.quallenbucht.quallen, WEIT = [3, 5], qualleAuf = (x, y) => QUALLEN.find(q => q[0] === x && q[1] === y), PFEIFE = '20,12';
{ const alt = frei; frei = function (x, y) { return hier('quallenbucht') && (qualleAuf(x, y) || (W.ritt && KOENIGIN(x, y))) ? !W.ritt && !figurBei(x, y) : alt(x, y); }; }
function quallenLos() {
  W.wabbel = {}; for (const [x, y, art] of QUALLEN) W.dinge.push({ x: -1, y: -1, px: x * TS, py: y * TS, tief: -20, hoch: -6, male(d) { const p = x + ',' + y, w = W.wabbel[p] || 0; if (w > 0) W.wabbel[p]--; d.hoch = -6 + Math.round(Math.sin(bildNr / 26 + x) * 1.5); return qualleBild(art, w > 12 ? 2 : w > 6 ? 0 : (W.s.x === x && W.s.y === y && !W.qflug) ? 1 : 0, (bildNr >> 5) % 2); } });
  W.dinge.push({ x: -1, y: -1, px: 17.5 * TS, py: 17 * TS, tief: -34, hoch: 0, male(d) { d.hoch = Math.round(Math.sin(bildNr / 44) * 5); return koenigsqualle((bildNr >> 4) % 4); } });
}
function absprung(d) {                               // true: die Qualle wirft
  const s = W.s, q = qualleAuf(s.x, s.y); if (!q) return false; const n = WEIT[q[2]], x = s.x + DX[d] * n, y = s.y + DY[d] * n, land = frei(x, y) && kachel(x, y) !== '~' || !!qualleAuf(x, y) && !figurBei(x, y); s.dir = d;
  if (!land && frei(s.x + DX[d], s.y + DY[d])) return false;      // gleich daneben ist Ufer: einfach absteigen
  W.qflug = { x: s.x, y: s.y, zx: land ? x : s.x, zy: land ? y : s.y, t: 0, n: land ? 14 + n * 5 : 22, land }; W.wabbel[s.x + ',' + s.y] = 18; sperre++; ZIEH.rest = 0; ton(q[2] ? 55 : 62, 0.12, 'sine', 0.11); ton(q[2] ? 67 : 74, 0.18, 'triangle', 0.06); return true;
}
function flugSchritt() {
  const f = W.qflug, s = W.s, a = ++f.t / f.n; s.px = (f.x + (f.zx - f.x) * a) * TS; s.py = (f.y + (f.zy - f.y) * a) * TS - Math.sin(a * Math.PI) * (f.land ? 13 : 7); s.sprung = Math.max(1, Math.round(32 * (1 - a)));
  if (f.t < f.n) return; W.qflug = null; sperre--; s.vx = f.x; s.vy = f.y; s.x = f.zx; s.y = f.zy; s.px = s.x * TS; s.py = s.y * TS; s.sprung = 0; s.geht = 0; if (W.partner) Object.assign(W.partner, { x: s.x, y: s.y, px: s.px, py: s.py });
  const p = s.x + ',' + s.y; if (qualleAuf(s.x, s.y)) { W.wabbel[p] = 18; ton(50, 0.1, 'sine', 0.09); if (p === PFEIFE && SP.flags.q_pfeife === 1 && !fl('pfeife_raus')) return void ereignis(pfeifeRaus); if (!f.land && !fl('qualle_leer')) { SP.flags.qualle_leer = 1; return void ereignis(() => sag('Du hüpfst auf der Stelle. In dieser Richtung wäre nur Wasser gewesen. Die Qualle hat es vor dir gewusst.')); } } else { ton(45, 0.08, 'triangle', 0.08); staubfrei(s.x, s.y); }
  angekommen();
}
const staubfrei = (x, y) => { for (let i = 0; i < 8; i++) W.blaetter.push({ x: x * 32 + 6 + Math.random() * 20, y: y * 32 + 24 + Math.random() * 5, vx: (Math.random() - 0.5) * 2.4, vy: -0.4 - Math.random() * 0.8, t: 12 + Math.random() * 12, c: i % 2 ? '#f4e4b8' : '#d8c08c' }); };
async function pfeifeRaus() {
  const n = SP.flags.pfeife_hups = (SP.flags.pfeife_hups || 0) + 1, pfiff = async () => { for (let i = 0; i < 3; i++) { ton(93 + (i % 2), 0.12, 'square', 0.04); await pause(5); } };
  await pfiff(); if (n === 1) return sag('PFIIIP! Das war nicht dein Schuh. Diese Qualle hat eine Trillerpfeife im Bauch. Noch ein paar Hüpfer, dann hat sie genug davon.');
  if (n === 2) return sag('PFIIIP! Die Qualle schaut dich an, so gut sie kann. Einmal noch.'); W.wabbel[PFEIFE] = 40; await pfiff(); SP.flags.pfeife_raus = 1; await sag('HICKS! Die Trillerpfeife fliegt in hohem Bogen heraus und dir in die Hand. Sie ist ein bisschen glibberig. Die Qualle wirkt sehr erleichtert.');
}

// ===================================================================
// 4  Horchbucht
// ===================================================================
const HORCH = KARTEN.horchbucht.horch, platteAuf = (x, y) => HORCH.platten.findIndex(p => p[0] === x && p[1] === y), klafferAuf = (x, y) => HORCH.klaffer.find(g => g[0] === x && g[1] === y);
const gedrueckteplatte = (i) => { const [x, y] = HORCH.platten[i]; return (W.s.x === x && W.s.y === y) || W.nachhall.some(e => e.da && e.p === i); }, offenKlaffer = (g) => g[2].every(gedrueckteplatte);
const drinnen = (g) => (W.s.x - g[0]) * g[3] > 0 || (W.s.y - g[1]) * g[4] > 0 || (W.s.x === g[0] && W.s.y === g[1]);
{ const alt = frei; frei = function (x, y) { if (!alt(x, y)) return false; if (!hier('horchbucht') || !W.nachhall) return true; const g = klafferAuf(x, y); return !g || offenKlaffer(g) || drinnen(g); }; }
function horchLos() {
  W.nachhall = []; W.gang = [[W.s.x, W.s.y]]; W.klaffer = HORCH.klaffer.map(() => 0);
  HORCH.platten.forEach(([x, y], i) => W.dinge.push({ x: -1, y: -1, px: x * TS, py: y * TS, flach: true, hoch: 0, male: () => plattenBild(gedrueckteplatte(i)) }));
  HORCH.muscheln.forEach(([x, y, n], i) => W.dinge.push({ x: -1, y: -1, px: x * TS, py: y * TS, male: () => horchBild(n, W.lauscht && W.lauscht.i === i ? 1 : 0) }));
  HORCH.klaffer.forEach((g, i) => W.dinge.push({ x: -1, y: -1, px: g[0] * TS, py: g[1] * TS, tief: 8, hoch: -2, male(d) { const soll = offenKlaffer(g) || (W.s.x === g[0] && W.s.y === g[1]) || (W.s.geht > 0 && W.s.vx === g[0] && W.s.vy === g[1]) ? 12 : 0; W.klaffer[i] += Math.sign(soll - W.klaffer[i]); d.tief = W.klaffer[i] > 8 ? -6 : 8; return klafferBild(W.klaffer[i] > 8 ? 2 : W.klaffer[i] > 3 ? 1 : 0); } }));
}
function horchSchritt() {
  if (!W.nachhall) return; const s = W.s, letzt = W.gang[W.gang.length - 1]; if (s.geht <= 0 && (letzt[0] !== s.x || letzt[1] !== s.y)) { const i = W.gang.findIndex(p => p[0] === s.x && p[1] === s.y); W.gang.push([s.x, s.y]); if (W.gang.length > 900) W.gang.splice(0, 300); if (platteAuf(s.x, s.y) >= 0) ton(57, 0.12, 'triangle', 0.08); void i; }
  const auf = HORCH.klaffer.map(g => offenKlaffer(g)).join(); if (frisch.auf !== undefined && frisch.auf !== auf) { ton(auf > frisch.auf ? 64 : 48, 0.16, 'sawtooth', 0.04); ton(auf > frisch.auf ? 71 : 43, 0.3, 'triangle', 0.06); } frisch.auf = auf;
  for (const e of W.nachhall) { if (e.da) continue; const [x, y] = e.weg[e.i], z = e.weg[e.i + 1]; if (!z) { e.da = true; e.ding.px = x * TS; e.ding.py = y * TS; e.dir = 0; ton(76, 0.5, 'sine', 0.06); if (z === undefined && !fl('horch_da')) { SP.flags.horch_da = 1; zeile('Er steht. Der Klaffer glaubt es ihm.'); } continue; } e.dir = z[0] > x ? 3 : z[0] < x ? 2 : z[1] > y ? 0 : 1; e.t += 1 / 7; if (e.t >= 1) { e.t = 0; e.i++; e.ding.px = z[0] * TS; e.ding.py = z[1] * TS; } else { e.ding.px = (x + (z[0] - x) * e.t) * TS; e.ding.py = (y + (z[1] - y) * e.t) * TS; } }
}
function klafferStups() {                            // gegen einen geschlossenen Klaffer laufen: er klappt, und ab und zu sagt er, was fehlt
  const s = W.s, d = gedrueckt(); if (!W.nachhall || sperre || UI.length || s.geht > 0 || W.wechsel || d < 0) return; const x = s.x + DX[d], y = s.y + DY[d], g = klafferAuf(x, y); if (!g || frei(x, y) || bildNr - (frisch.klapp || -99) < 40) return;
  frisch.klapp = bildNr; ton(50, 0.07, 'square', 0.04); ton(43, 0.12, 'triangle', 0.08); if (bildNr - (frisch.gemeldet || -999) > 500) { frisch.gemeldet = bildNr; zeile(g[2].length > 1 ? 'Klapp. Zwei Platten, und es fehlt noch jemand.' : 'Klapp. Auf seiner Platte steht keiner.'); }
}
function heimweg(p) {                                // der eigene Weg zurück bis zur Platte, ohne die Umwege
  const [a, b] = HORCH.platten[p]; let j = W.gang.length - 1; while (j >= 0 && (W.gang[j][0] !== a || W.gang[j][1] !== b)) j--; const L = []; for (let i = W.gang.length - 1; i >= j; i--) { const q = W.gang[i], k = L.findIndex(r => r[0] === q[0] && r[1] === q[1]); if (k >= 0) L.length = k; L.push(q); } return L;
}
Object.assign(EREIGNIS, {
  async schneckenwegZu() { await sag('Hier ist alles zugeschleimt. Eine Schnecke hat das Tor von der anderen Seite zugeklebt, sehr ordentlich. Von dort bekommt man es bestimmt auf.'); },
  async quallenwegZu() { await sag('Eine rot-weiße Kette. „Quallenbucht. Eingang bitte beim Leuchtturm. Hier ist nur der Ausgang.“ Unterschrift: Ebb. Er hat das Wort „nur“ zweimal unterstrichen.'); },
  async horchmuschel(x, y) {
    const i = HORCH.muscheln.findIndex(m => m[0] === x && m[1] === y), n = HORCH.muscheln[i][2], P = []; for (let j = W.gang.length - 1; j >= 0 && P.length < n; j--) { const p = platteAuf(...W.gang[j]); if (p >= 0 && !P.includes(p)) P.push(p); }
    W.lauscht = { i, t: 0 }; ton(69, 0.7, 'sine', 0.06); ton(76, 0.9, 'sine', 0.03);
    if (!P.length) { await sag('Du hältst das Ohr an die Muschel. Sie hört dir auch zu. Sie wartet darauf, dass du irgendwo gestanden hast. Auf einer von den hellen Platten zum Beispiel.'); W.lauscht = null; return; }
    if (!fl('horch_erst')) { SP.flags.horch_erst = 1; await sag('Tapp, tapp, tapp. In der Muschel laufen Schritte. Es sind deine, von eben.'); await sag('Dann laufen sie heraus. Etwas Blasses mit deiner Mütze geht deinen Weg zurück, bis zu der Platte, auf der du zuletzt standest.'); } else if (n > 1 && P.length > 1 && !fl('horch_zwei')) { SP.flags.horch_zwei = 1; await sag('Tapp, tapp. Und noch einmal tapp, tapp, ein bisschen später. Zwei von dir gehen los. Sie grüßen sich nicht.'); }
    W.dinge = W.dinge.filter(d => !d.nachhall); W.nachhall = P.map((p, k) => { const e = { p, weg: heimweg(p), i: 0, t: -k * 1.6, da: false, dir: 0, ding: { nachhall: true, x: -1, y: -1, px: W.s.x * TS, py: W.s.y * TS } }; e.ding.male = () => e.t < 0 ? null : blasseFigur('rgba(220,250,255,0.52)', e.dir, e.da ? 0 : (bildNr >> 3) % 2 + 1); W.dinge.push(e.ding); return e; }); await pause(12); W.lauscht = null;
  },
  async riesenhorn() {
    ton(45, 1.6, 'sine', 0.09); ton(52, 1.8, 'sine', 0.05); if (fl('horn_kinder')) return sag(fl('seite5') ? 'Ein Horn, groß wie ein Haus. Tief drinnen läuft das Lachen noch. Du bist in jede Pfütze getreten. In jede einzelne.' : ['Ein Horn, groß wie ein Haus. Tief drinnen rauscht es. Nicht das Meer. Eher jemand, der so tut, als wäre er das Meer.', 'Du hältst das Ohr an. Ganz hinten platscht es noch.'][zufall(2)]);
    await sag('Ein Horn, größer als ein Haus. Es hat sehr lange nichts losgelassen. Du legst das Ohr an die Öffnung.'); await pause(20);
    // Die Kleine trägt deinen Pulli, noch ohne Mütze. Die Große bleibt am Ufer stehen und verblasst dort
    const WEG = [[38, 7], [41, 7], [41, 9], [40, 9], [40, 13], [42, 13], [42, 15]], laenge = WEG.slice(1).reduce((a, p, i) => a + Math.abs(p[0] - WEG[i][0]) + Math.abs(p[1] - WEG[i][1]), 0);
    const zwei = [['klein', Object.assign({}, LOOK.spieler, { hut: null }), 0, laenge, 0.72], ['gross', LOOK.ilva, 3, laenge - 2, 1]].map(([name, look, spaet, bis, g]) => { const d = { x: -1, y: -1, px: 38 * TS, py: 7 * TS }; const e = { d, spaet, bis, dir: 3, geht: 0, rest: g === 1 ? 7 : 0 }; d.male = () => { if (e.geht <= 0 || (e.geht >= 1 && e.rest < 1)) return null; const fr = e.geht < 1 ? (bildNr >> 3) % 2 + 1 : 0, al = e.geht < 1 ? 7 : Math.ceil(e.rest), dir = e.geht < 1 ? e.dir : 0; return stoff('wtk_horn' + name + dir + fr + al, () => { const c = document.createElement('canvas'); c.width = FIG_W; c.height = FIG_H; const X = c.getContext('2d'); X.globalAlpha = 0.88 * al / 7; X.drawImage(figurBild(look), (dir * FIG_FRAMES + fr) * FIG_W, 0, FIG_W, FIG_H, FIG_W * (1 - g) / 2, FIG_H * (1 - g), FIG_W * g, FIG_H * g); X.globalAlpha = 1; X.globalCompositeOperation = 'source-atop'; X.fillStyle = 'rgba(220,250,255,0.42)'; X.fillRect(0, 0, FIG_W, FIG_H); return c; }); }; W.dinge.push(d); return e; });
    const blick = (a) => { W.karte.kamera = -Math.round(112 * weich(klemm(a, 0, 1))); };      // der Blick geht ein Stück mit zum Wasser hinunter
    for (let t = 0; t < laenge * 8 + 100; t++) { blick((t - 20) / 70); for (const e of zwei) { let r = t / 8 - e.spaet; e.geht = r / e.bis; if (e.geht >= 1 && t > laenge * 8 + 50) e.rest -= 0.15; if (r <= 0 || r >= e.bis) continue; for (let i = 0; i < WEG.length - 1; i++) { const [a, b] = WEG[i], [u, v] = WEG[i + 1], l = Math.abs(u - a) + Math.abs(v - b); if (r <= l) { e.d.px = (a + (u - a) * r / l) * TS; e.d.py = (b + (v - b) * r / l) * TS; e.dir = u > a ? 3 : u < a ? 2 : v > b ? 0 : 1; break; } r -= l; } } if (t % 9 === 0 && t < laenge * 8) ton(76 + (t / 9 % 5) * 2, 0.08, 'sine', 0.035); if (t === laenge * 8) { ton(48, 0.3, 'sine', 0.1); W.platsch = { x: 42, y: 14, t: 0 }; } await pause(1); }
    W.dinge = W.dinge.filter(d => !zwei.some(e => e.d === d)); SP.flags.horn_kinder = 1; await sag('Ein Paar kleine Füße und ein Paar Stiefel, quer über den Strand. „Nicht so schnell!“, rufen die Stiefel. Die kleinen Füße sind schon im Wasser.'); for (let i = 40; i >= 0; i--) { blick(i / 40); await pause(1); } await sag(fl('seite5') ? 'Die Stiefel sind Ilvas. Das Platschen bist du.' : 'Das Horn ist älter als die Schritte. Aber nicht viel. Du weißt nicht, woher du das weißt.');
  },
  async kristallfalter() { await klaenge([72, 79, 84, 91], 0.4, 'sine', 5); await sag(['Ein Falter aus Kristall. Links und rechts sind bis auf den letzten Splitter gleich. Nur in der Mitte ist er einmalig.', 'Er sitzt hier, seit der Berg sich gespiegelt hat. Fliegen kann er nicht. Er kann sich nicht entscheiden, mit welchem Flügel er anfängt.'][zufall(2)]); },
  async schneckenhaus() { await sag(['Ein leeres Schneckenhaus, so groß wie ein Haus. Drinnen brennt Licht. Auf dem Klingelschild steht: „Weile. Bitte lange klingeln.“', 'Du klingelst. Nach einer Weile sagt Weile draußen neben dir: „Ich bin nicht da.“'][zufall(2)]); },
});
const T = (id, x, y, w, h, was) => { for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) KARTEN[id].taten[(x + a) + ',' + (y + b)] = was; };
T('horchbucht', 37, 3, 5, 3, 'riesenhorn'); T('zwillingsschacht', 6, 3, 3, 2, 'kristallfalter'); T('schneckenmoor', 16, 13, 5, 3, 'schneckenhaus'); for (const [x, y] of HORCH.muscheln) T('horchbucht', x, y, 1, 1, 'horchmuschel');
WUCHT_NICHT.push('zwillingsschacht', 'horchbucht');       // hier gehören die Felsen zum Weg

// ---------- Einhängen ----------
const LOS = { zwillingsschacht: () => { W.dinge.push(zwillingDing(), begleiterDrueben(), ...schimmerDinge()); for (const y of SPIEGEL.luecken) W.dinge.push({ x: -1, y: -1, px: ACHSE * TS, py: y * TS, flach: true, hoch: -2, male: () => luecke((bildNr >> 3) % 4) }); }, schneckenmoor: () => { SP.flags.weg_schnecke = 1; schneckenLos(); }, quallenbucht: () => { SP.flags.weg_qualle = 1; quallenLos(); }, horchbucht: horchLos };
{ const alt = betreten; betreten = function (id, k) { alt(id, k); for (const p in frisch) delete frisch[p]; delete KARTEN.horchbucht.kamera; if (LOS[id]) { W.dinge = W.dinge || []; LOS[id](); } }; }
{ const alt = weltSchritt; weltSchritt = function () {
  if (hier('zwillingsschacht')) {
    if (schachtSchritt()) return; if (!fl('spiegel_start') && !sperre && !UI.length && W.s.geht <= 0 && imSpiegel(W.s.x, W.s.y)) { SP.flags.spiegel_start = 1; return void ereignis(() => sag('Hinter dem Kristall ist jemand stehen geblieben, genau als du stehen geblieben bist. Dein Spiegelbild. Es geht nur, wenn du gehst, und du nur, wenn es geht. Wo drüben etwas im Weg steht, schimmert es bei dir blau.')); } alt(); starren(); const [a, b] = ['oma_mitte', 'oma_ettim'].map(id => W.fig.find(f => f.id === id));
    if (a && b) for (const [f, g] of [[a, b], [b, a]]) if (neben(f)) g.dir = [0, 1, 3, 2][f.dir];      // wer dich anschaut, wird drüben nachgemacht
    return;
  }
  if (hier('quallenbucht') && W.wabbel) { if (W.qflug) { alt(); if (W.qflug) flugSchritt(); return; } const d = gedrueckt(); if (!sperre && !UI.length && W.s.geht <= 0 && !W.wechsel && d >= 0 && !gedr.a && !gedr.m && qualleAuf(W.s.x, W.s.y) && !drehtNur(d) && absprung(d)) return; const v = W.s.geht; alt(); if (v > 0 && W.s.geht <= 0 && qualleAuf(W.s.x, W.s.y)) { W.wabbel[W.s.x + ',' + W.s.y] = 18; ton(52, 0.1, 'sine', 0.09); } return; }
  if (hier('horchbucht')) klafferStups(); alt(); if (hier('schneckenmoor')) moorSchritt(); else if (hier('horchbucht')) { horchSchritt(); starren(); }
}; }
// Was man in den vier Karten außerdem ansprechen kann: Rakete und Husch, die Klaffer, die Quallen
const KOENIGIN = (x, y) => x >= 15 && x <= 19 && y >= 13 && y <= 18 && !qualleAuf(x, y);
function klafferSagt(g) {
  if (offenKlaffer(g)) return sag('Der Klaffer hält die Luft an, bis du durch bist. Er zählt mit.'); ton(43, 0.12, 'triangle', 0.08);
  if (g[2].length > 1) return sag(['Der Klaffer schaut nach links. Der Klaffer schaut nach rechts. Er hat zwei Platten, und erst wenn auf beiden jemand steht, macht er den Mund auf.', 'Du sagst ihm, dass du allein bist. Der Klaffer schaut zur Doppelmuschel. Allein ist hier niemand, der gut zuhört.'][zufall(2)]);
  return sag(['Der Klaffer schaut dich an. Dann schaut er an dir vorbei, zu seiner hellen Platte. Da steht keiner. Er bleibt zu.', 'Du klopfst. „Klapp“, sagt der Klaffer. Er würde ja. Aber auf der Platte muss jemand stehen, und du bist hier.'][zufall(2)]);
}
function qualleSagt(x, y) {
  const q = qualleAuf(x, y), p = x + ',' + y; W.wabbel[p] = 18; ton(52, 0.1, 'sine', 0.09); if (p === PFEIFE && SP.flags.q_pfeife === 1 && !fl('pfeife_raus')) return sag('Du tippst die Qualle an. Sie schluckt. Tief drinnen macht es ganz leise pfiip.');
  return sag((q[2] ? ['Diese hier ist blau und sehr straff. Man könnte eine Münze darauf hüpfen lassen. Oder sich.', 'Du tippst sie mit einem Finger an. Der Finger kommt sehr schnell zurück.'] : ['Du tippst die Qualle an. Sie wabbelt. Sie wabbelt länger, als nötig wäre. Sie hat heute noch nichts vor.', 'Rosa, weich und ein bisschen warm. Du entschuldigst dich vorsorglich für deine Schuhe.'])[zufall(2)]);
}
async function koeniginSagt() {
  if (zufall(2)) return sag('Fünf goldene Knöpfe und kein Mantel dazu. Die Königsqualle hat ihn wohl abgelegt. Das Wasser ist ja warm.');
  await sag('Du verbeugst dich. Die Königsqualle sinkt ein kleines Stück ein.'); for (const [x, y] of QUALLEN) W.wabbel[x + ',' + y] = 18; ton(45, 0.5, 'sine', 0.09); await pause(14); return sag('Alle anderen Quallen auch. Man will ja nicht die Einzige sein, die steht.');
}
{ const alt = ansprechen; ansprechen = function () {
  const v = W.s, vx = v.x + DX[v.dir], vy = v.y + DY[v.dir], leer = !figurBei(vx, vy) && !(W.partner && SP.team.length && Math.round(W.partner.x) === vx && Math.round(W.partner.y) === vy);
  if (leer && hier('horchbucht') && W.nachhall) { const g = klafferAuf(vx, vy); if (g) return void ereignis(() => klafferSagt(g)); }
  if (leer && hier('quallenbucht') && W.wabbel) { if (qualleAuf(vx, vy)) return void ereignis(() => qualleSagt(vx, vy)); for (let i = 1, x = vx, y = vy; i <= 3 && kachel(x, y) === '~' && !qualleAuf(x, y); i++, x += DX[v.dir], y += DY[v.dir]) if (KOENIGIN(x, y)) return void ereignis(koeniginSagt); }
  if (hier('schneckenmoor') && W.schnecken) { const s = W.s, q = schneckeAuf(s.x + DX[s.dir], s.y + DY[s.dir]); if (q) return void ereignis(() => schneckeStreicheln(q)); } return alt();
}; }
async function schneckeStreicheln(q) {
  ton(60, 0.4, 'sine', 0.07); if (q.art === 'klein') return sag(['Husch zieht die Augen ein. Eins nach dem anderen. Das zweite braucht noch einen Moment.', 'Husch ist die Schnellere von beiden. Das sieht man aber nur, wenn man lange bleibt.'][zufall(2)]);
  if (SP.flags.q_schneckenpost === 1 && !fl('schneckenbrief')) {
    const n = RUNDE.length, wo = (W.s.x + ',' + W.s.y), da = (j) => RUNDE[(q.i + j + n) % n].join() === wo;
    if (da(1) || da(2)) return sag('Von vorne kommst du nicht an den Brief. Rakete schaut dich an, und du traust dich nicht.');
    if (!da(-1)) return sag('Der Brief klebt ganz hinten am Haus. Von der Seite fehlt dir ein halber Arm. Auf der Spur hinter ihr würde es gehen.');
    SP.flags.schneckenbrief = 1; await sag('Auf Raketes Haus klebt ein Brief. Vorne steht „EILT“, hinten steht „SEHR“. Du ziehst ihn vorsichtig ab. Es macht schlürf.'); return sag('Der Umschlag ist an den Dunkelangler am Unterfluss adressiert.');
  }
  return sag(['Rakete fühlt sich an wie ein sehr geduldiger Pudding.', 'Rakete schaut dich an. Sie überlegt. Das Ergebnis kommt vermutlich nächste Woche.'][zufall(2)]);
}

// ===================================================================
// Aufgaben und was die Leute danach sagen
// ===================================================================
AUFGABEN.push(
  { id: 'mitte', name: 'Wer zuerst geht', geber: ['zwillingsschacht', 'oma_mitte'], an: ['zwillingsschacht', 'oma_ettim'], ab: () => true, ort: () => 'zwillingsschacht', start: ['Ich heiße Mitte. Meine Enkel heißen Links und Rechts. Wir sind keine einfallsreiche Familie.', 'Die da drüben starrt mich seit gestern an. Ich gehe erst, wenn SIE geht. Sag ihr das. Aber höflich, sie hat meine Knie.'], text: 'Geh durch einen Spalt auf die andere Seite des Kristalls und rede mit der Oma Mitte, die dort steht.', bote: 1, fertig: () => true,
    ende: ['Ach, SIE geht erst, wenn ich gehe? Das hat sie gesagt? Mit MEINEM Mund?', 'Dann eben gleichzeitig. Auf drei. Sag ihr, ich zähle. ...Sie zählt auch? Gut. Dann sind wir uns zum ersten Mal einig.', 'Hier, für deine Mühe. Von drüben bekommst du dasselbe, da musst du nur in einen Spiegel schauen.'], geld: 1200, lohn: [['heiltee', 3], ['silbersiegel', 2]],
    danach: () => ['Wir gehen auf drei. Ich bin bei zwei. Man soll nichts überstürzen.', fl('zwilling_heim') ? 'Zu Hause sagen jetzt beide Enkel, sie sind Links. Das haben sie von mir. Ich bin auch zwei.' : 'Und wenn du meinen Enkel siehst: Es gibt Nachtisch. Dann kommt der von allein.'], danachAn: ['Zwei. ...Sie ist auch bei zwei? Dann warte ich noch.', 'Drei kann jeder sagen.'] },
  { id: 'schneckenpost', name: 'Schneckenpost', geber: ['schneckenmoor', 'weile'], an: ['unterfluss', 'g:unterflussζ'], ab: () => true, ort: () => fl('schneckenbrief') ? 'unterfluss' : 'schneckenmoor', start: ['Rakete trägt auch Post aus. Auf ihrem Haus klebt ein Brief an den Dunkelangler. Eilzustellung.', 'Sie ist vor fünf Wochen damit los. Seitdem kommt sie alle naselang hier vorbei und schaut, als wäre es nicht mehr weit.', 'Nimmst du ihn ihr ab? Er klebt hinten, du musst also hinter ihr herlaufen. Und sag ihr nicht, dass es nicht eilt. Sie ist so stolz darauf.'], text: () => fl('schneckenbrief') ? 'Du hast den Brief. Bring ihn dem Dunkelangler am Unterfluss.' : 'Lauf im Schneckenmoor hinter der großen Schnecke Rakete her und nimm ihr den Brief ab.', fertig: () => fl('schneckenbrief'),
    ende: ['Ein Brief? Lies vor, ich sehe ja nichts. ...„Lieber Bruder, mach doch mal das Licht an. Der Schalter ist gleich neben dir.“', '...', 'Wochen. Seit WOCHEN angle ich im Dunkeln.', 'Weißt du was? Ich lasse es aus. Jetzt habe ich mich an die Überraschung gewöhnt.'], geld: 1350, lohn: [['flutperle', 1], ['starksud', 1]],
    danach: () => ['Der Brief ist da? Dann war die Eilzustellung ja doch schneller als gedacht.'].concat(fl('tief_fertig') ? ['Rakete hat schon einen neuen. Er ist an dich. Und seit der Große unten wieder atmet, hat sie Rückenwind. Gestern hat sie eine Kurve geschnitten!', 'Ich habe geklatscht. Dann war sie erst halb herum, und ich musste noch einmal klatschen.'] : ['Rakete hat schon einen neuen. Er ist an dich. Rechne im übernächsten Frühling damit.']),
    danachAn: () => { const f = AUFGABEN.find(q => q.id === 'fang'); return ['Der Schalter ist wirklich gleich neben mir. Ich habe ihn angefasst. Dann habe ich ihn in Ruhe gelassen.'].concat(SP.flags.q_fang === 2 && f ? f.danach : []); } },
  { id: 'pfeife', name: 'Qualle mit Pfiff', geber: ['quallenbucht', 'bade_flut'], ab: () => true, ort: () => 'quallenbucht', start: ['Ich bin Flut. Mein Bruder Ebb verbietet drüben alles. Ich erlaube hier alles. Aber ohne Trillerpfeife hört mir keiner zu, wenn ich es erlaube.', 'Eine Qualle hat sie verschluckt. Eine blaue, irgendwo da draußen. Wenn man auf ihr landet, müsste es pfeifen.', 'Rosa wirft dich drei Felder weit, Blau fünf. Und immer in die Richtung, in die du schaust. Viel Spaß! Der ist erlaubt.'], text: () => fl('pfeife_raus') ? 'Du hast die Trillerpfeife. Bring sie Bademeisterin Flut in der Quallenbucht.' : 'Eine blaue Qualle in der Quallenbucht pfeift, wenn man auf ihr landet. Spring auf ihr herum, bis sie die Trillerpfeife hergibt.', fertig: () => fl('pfeife_raus'),
    ende: ['Meine Pfeife! Sie ist glibberig! Das ist auch erlaubt!', 'PFIIIP! Alle mal herhören! RENNEN AM BECKENRAND! Mit Anlauf!', 'Hast du das gehört? Drüben hat mein Bruder „Nein!“ gerufen. Wir reden wieder miteinander.'], geld: 1550, lohn: [['klartee', 2], ['goldsiegel', 1]],
    danach: ['PFIIIP! Du da! Weitermachen!', 'Ebb hat einen Brief geschickt. Darin steht nur „Kein Pfeifen!“. Er hat ein Herz darunter gemalt und es wieder durchgestrichen.'] },
  { id: 'widerwort', name: 'Das letzte Wort', geber: ['horchbucht', 'widder'], an: ['wrackbucht', 'g:wrackbuchtκ'], ab: () => true, ort: () => 'wrackbucht', start: ['Diese Muschel und ich streiten seit dem Frühstück. Sie hat immer das letzte Wort. IMMER.', 'Ich habe „Schluss!“ gesagt. Ich habe „Schluss, aus!“ gesagt. Ich habe nichts gesagt, und da hat sie auch noch zugestimmt!', 'In der Wrackbucht ist eine, die verkauft Muscheln. Frag sie, wie man gegen die hier gewinnt. Ich halte solange die Stellung.'], text: 'Frag die Strandoma in der Wrackbucht, wie man gegen eine Horchmuschel das letzte Wort behält.', bote: 1, fertig: () => true,
    ende: ['Eine Horchmuschel? Seit dem FRÜHSTÜCK? Die Ärmste.', 'Mit denen streitet man nicht. Denen sagt man, was man selbst gern hören möchte. Dann kommt es nämlich zurück.', 'Sag ihm, er soll sagen: „Du hast recht.“ Und dann soll er zuhören. Das hier ist für den Weg, und für die Muschel ein Gruß.'], geld: 1450, lohn: [['kraeutersud', 2], ['silbersiegel', 3]],
    danach: ['„Du hast recht“, habe ich gesagt. Und weißt du, was sie gesagt hat? „RECHT!“', 'Sie gibt es ZU! Nach all den Stunden! Ich habe ihr einen Kaffee mitgebracht. Sie auch mir, sagt sie.'], danachAn: ['Und? Vertragen sie sich? Siehst du. Die meisten Leute brauchen keine Muschel. Nur jemanden, der sie ausreden lässt.'] },
);
for (const q of AUFGABEN) if (q.dinge && !q.bereit) aufgabeVorbereiten(q);

// ===================================================================
// Aussehen
// ===================================================================
const KR = [P3('#16284e', '#1f4a86', '#3a80c4', '#6ab8ee', '#b4e6ff', '#f4ffff'), P3('#2c144e', '#542486', '#8a48c0', '#bd7ee8', '#e4b8ff', '#fff2ff')], TUERK = P3('#0e3344', '#135560', '#1f8684', '#46b8a4', '#98ecd0', '#e6fff4');
const HAUS = P3('#2a1650', '#44267c', '#6a3ea8', '#9464d0', '#c096ec', '#eed4ff'), LEIB = P3('#233a5c', '#33587c', '#4a7c9a', '#6aa4b4', '#9accca', '#d4f2e4'), ROSA = P3('#8c3468', '#c0508c', '#e67cb0', '#f8a8cc', '#ffd2e4', '#fff4fa'), BLAU = P3('#1c4a94', '#2a70c4', '#4a9ce8', '#80c4fa', '#b8e4ff', '#f0fcff');
const SAND = P3('#7c5c48', '#a87e5c', '#d0a678', '#e8c898', '#f8e4be', '#fffaea'), PERL = P3('#a86a84', '#d294a4', '#f0bcc0', '#fcdcd8', '#fff2ea', '#ffffff'), GRAU = P3('#4a4858', '#686678', '#8c8a98', '#b0aeb6', '#d2d0d0', '#f0eee8');

// Kristallwand: eine Reihe schmaler Spitzen, durch die man hindurchsieht
const spitzen = (n) => bildVon('wand' + n, 30, 62, (b) => {
  for (const [x, w, h, k] of [[4, 8, 34 + n * 4, 0], [18, 8, 40 - n * 3, 1], [10, 11, 52 - (n % 2) * 6, n % 2]]) { const P = KR[k], y0 = 60; b.form(x, y0 - h, x + w, y0, (X, Y) => { const t = (Y - (y0 - h)) / (w * 0.9), a = (X + 0.5 - x) / w; if (t < 1 && Math.abs(a - 0.5) > t * 0.5) return null; const v = a < 0.32 ? 4.4 : a < 0.7 ? 3.2 : 1.8, c = P[klemm(Math.round(v + (Y - y0) / h * -0.9 - 0.6 + (rausch2(X, Y, 5, n) - 0.5) * 0.8), 0, 5)]; return [c[0], c[1], c[2], 0.9]; }); b.re(x + 1, y0 - h + w, 1, h - w - 3, P[5], 0.8); }
}, RAND_T);
const luecke = (n) => bildVon('luecke' + n, 60, 34, (b) => { b.form(0, 0, 60, 34, (x, y) => { const a = (x - 29.5) / 30, c = (y - 17) / 17, d = a * a + c * c; if (d >= 1) return null; const p = Math.abs(((Math.abs(x - 29.5) * 0.5 + Math.abs(y - 17) * 0.9 - n * 2.5) % 10 + 10) % 10 - 5); return [200, 246, 255, (0.5 + (p < 1 ? 0.4 : 0)) * (1 - d)]; }); });      // ein Spalt, durch den Licht von beiden Seiten fällt
// Der Falter: ein Flügel aus Splittern, der andere ist derselbe noch einmal
EXTRA_BILD.kristallfalter = () => bildVon('falter', 190, 142, (b) => {
  const cx = 95, K = []; for (let i = 0; i < 46; i++) K.push([hashI(i, 1, 8) * 92, hashI(i, 2, 8) * 120, hashI(i, 3, 8)]);
  const drin = (u, y) => { const o = (u - 46) / 44, p = (y - 44 + (u - 46) * 0.42) / (30 - Math.max(0, 24 - u) * 0.5), q = (u - 34) / 31, r = (y - 88 - (u - 34) * 0.3) / 25; return o * o + p * p < 1 || q * q + r * r < 1; };
  b.form(0, 0, 190, 142, (x, y) => { const u = Math.abs(x + 0.5 - cx); if (u < 3 || !drin(u, y)) return null; let a = 1e9, c = 1e9, n = 0; K.forEach((k, i) => { const d = Math.hypot(u - k[0], (y - k[1]) * 1.1); if (d < a) { c = a; a = d; n = i; } else if (d < c) c = d; }); const kante = c - a < 1.3, rand = !drin(u + 2.4, y) || !drin(u, y - 2.4) || !drin(u, y + 2.4), P = u + (y - 60) * 0.3 < 34 + K[n][2] * 14 ? TUERK : u < 66 ? KR[0] : KR[1], w = y > 82 && u > 26 && u < 50 && Math.hypot(u - 38, y - 94) < 8 ? 5 : klemm(Math.round(1.6 + K[n][2] * 2.6 - (y - k0(u)) / 60), 1, 4); const f = P[rand ? 5 : kante ? Math.min(5, w + 1) : w]; return [f[0], f[1], f[2], rand ? 1 : 0.94]; });
  function k0(u) { return 40 + u * 0.1; }
  b.schlauch([[95, 26], [95, 70], [95, 126]], (t) => 3 + Math.sin(t * Math.PI) * 4, KR[0], { v: 0.16 }); for (const s of [-1, 1]) b.schlauch([[95 + s * 2, 26], [95 + s * 10, 12], [95 + s * 20, 7]], [1.6, 1.2], KR[1], { v: 0.3 }).kugel(95 + s * 20, 7, 3, 3, KR[1], { v: 0.3 });
  for (const [x, w, h] of [[70, 12, 24], [104, 12, 26], [84, 22, 16]]) b.form(x, 140 - h, x + w, 141, (X, Y) => { const t = (Y - 140 + h) / (w * 0.7), a = (X + 0.5 - x) / w; return t < 1 && Math.abs(a - 0.5) > t * 0.5 ? null : KR[0][a < 0.35 ? 4 : a < 0.7 ? 2 : 1]; });
  for (const [x, y] of [[38, 30], [152, 30], [60, 96], [130, 96]]) b.glanz(x, y, 3);
}, RAND_T);

// Schnecken: von der Seite, von vorn, von hinten
function haus(b, x, y, r, P, saat) {               // rundes Gewinde
  b.form(x - r - 1, y - r - 1, x + r + 1, y + r + 1, (X, Y) => { const a = (X + 0.5 - x) / r, c = (Y + 0.5 - y) / r, d = a * a + c * c; if (d >= 1) return null; const m = Math.hypot(a + 0.12, c + 0.06), w = Math.atan2(c + 0.06, a + 0.12), g = ((Math.log(m + 0.04) * 1.35 - w / 6.283) % 1 + 1) % 1, z = Math.sqrt(1 - d); let v = 0.3 + z * 0.34 - a * 0.18 - c * 0.26 + (rausch2(X, Y, 5, saat) - 0.5) * 0.14; if (g < 0.16) v -= 0.26; else if (g < 0.34) v += 0.16; v += Math.sin(w * 16) * 0.025; return tonVon(P, v, X, Y, 0.5); });
}
function schneckenBild(art, dir, fr) {               // der Brief klebt hinten: bis man ihn abzieht, und nach der Aufgabe wieder ein neuer
  const post = art === 'gross' && (!fl('schneckenbrief') || SP.flags.q_schneckenpost === 2), zettel = (b, x, y) => { b.re(x - 7, y, 14, 10, [244, 232, 206]); b.re(x - 7, y, 14, 1, [255, 255, 255]); b.re(x - 2, y + 4, 4, 3, [206, 70, 60]); }, wie = 'schnecke' + art + dir + fr + (post ? 'post' : '');
  const g = art === 'gross' ? 1 : 0.62, P = art === 'gross' ? HAUS : TUERK, L = LEIB;
  if (dir > 1) return bildVon(wie, Math.round(112 * g), Math.round(84 * g), (b) => {
    const X = (x) => (dir === 3 ? x : 112 - x) * g, k = fr * 2; b.schlauch([[X(4), 78 * g], [X(24), 74 * g], [X(60), 71 * g], [X(88 + k), 68 * g], [X(97 + k), 54 * g]], (t) => (t < 0.3 ? 3 + t * 20 : t > 0.8 ? 9 - (t - 0.8) * 6 : 9) * g, L, { v: 0.08 }); b.kugel(X(98 + k), 50 * g, 9 * g, 8 * g, L, { v: 0.12 });
    haus(b, X(46), 40 * g, 33 * g, P, 5); for (const [u, v] of [[90, 24], [103, 25]]) { b.schlauch([[X(u + 5 + k), 45 * g], [X(u + 5 + k), 32 * g], [X(u + 4 + k * 2), v * g]], [2 * g, 1.6 * g], L, { v: 0.16 }); b.kugel(X(u + 4 + k * 2), v * g, 4 * g, 4 * g, P3('#d8e8e0', '#f0fff8', '#ffffff'), {}); b.re(X(u + 5 + k * 2) - 1, v * g - 1, 2, 3, [16, 14, 34]); } b.re(Math.min(X(101 + k), X(105 + k)), 54 * g, 4 * g, 1, [30, 40, 70]); b.glanz(X(34), 24 * g, 2); if (post) zettel(b, X(25), 38);
  }, RAND_T);
  return bildVon(wie, Math.round(74 * g), Math.round(94 * g), (b) => {
    const k = fr * 2; if (dir === 1) b.schlauch([[37 * g, 20 * g], [37 * g, 8 * g]], [8 * g, 7 * g], L, { v: 0.1 }); b.schlauch([[37 * g, 40 * g], [37 * g, 70 * g], [37 * g, (dir ? 90 : 82) * g]], (t) => (dir ? 13 - t * 10 : 12) * g, L, { v: 0.06 });
    if (dir === 1) for (const u of [28, 46]) b.schlauch([[u * g, 14 * g], [(u - 37) * 1.2 * g + 37 * g, 3 * g]], [2 * g, 2 * g], L, { v: 0.2 });
    haus(b, 37 * g, (dir ? 48 : 38) * g, 33 * g, P, 5); if (dir && post) zettel(b, 37, 58);
    if (!dir) { b.kugel(37 * g, 74 * g, 14 * g, 12 * g, L, { v: 0.14 }); for (const u of [27, 47]) { b.schlauch([[u * g, 68 * g], [(u + (u < 37 ? -3 : 3)) * g, (52 - k) * g]], [2.4 * g, 2 * g], L, { v: 0.2 }); b.kugel((u + (u < 37 ? -3 : 3)) * g, (51 - k) * g, 4.4 * g, 4.4 * g, P3('#d8e8e0', '#f0fff8', '#ffffff'), {}); b.re((u + (u < 37 ? -3 : 3)) * g - 1, (52 - k) * g - 1, 2, 3, [16, 14, 34]); } b.re(33 * g, 78 * g, 8 * g, 1, [30, 40, 70]); }
  }, RAND_T);
}
const schleimBild = (n, v) => bildVon('schleim' + n + v, 46, 42, (b) => b.form(0, 0, 46, 42, (x, y) => { const a = (x - 22.5) / 23, c = (y - 20.5) / 21, d = a * a + c * c + (rausch2(x, y, 7, v + 3) - 0.5) * 0.3; if (d > 1) return null; const s = [0.24, 0.42, 0.6, 0.72][n] * weich(klemm((1 - d) * 2.2, 0, 1)), g = rausch2(x, y, 4, v + 9); return g > 0.72 ? [226, 255, 240, s] : g > 0.5 ? [150, 240, 214, s] : [84, 196, 190, s]; }));
// Ein leeres Haus, in dem jemand wohnt
EXTRA_BILD.schneckenhaus = () => bildVon('gehaeuse', 196, 170, (b) => {
  b.schatten(100, 156, 92, 14, 0.5); b.schlauch([[14, 158], [60, 160], [140, 160], [184, 152]], [7, 9], P3('#1c2448', '#2a3a68', '#40588c', '#5c7cae', '#88aad0'), { v: 0 }); haus(b, 92, 82, 78, HAUS, 11);
  b.kugel(150, 122, 38, 36, HAUS, { v: 0.06, s: 7 }); b.form(120, 92, 184, 164, (x, y) => { const a = (x - 152) / 25, c = (y - 132) / 31, d = a * a + c * c; if (d > 1.2 || y > 160) return null; return d > 0.92 ? tonVon(PERL, 0.5 - a * 0.2, x, y, 0.4) : null; });
  b.form(132, 104, 173, 160, (x, y) => { const a = (x - 152) / 19, c = (y - 124) / 20; if (y < 124 && a * a + c * c > 1) return null; if (Math.abs(a) > 1) return null; const br = Math.floor((x - 132) / 7); return tonVon(P3('#3a2032', '#5c3440', '#84504c', '#a8705c', '#cc9878'), 0.5 - a * 0.14 + (hashI(br, 1, 4) - 0.5) * 0.2 - ((x - 132) % 7 < 1 ? 0.3 : 0), x, y, 0.4); }); b.kugel(166, 136, 2.4, 2.4, P3('#b07828', '#f0c860', '#fff4c0'), {});
  for (const [x, y, r] of [[52, 70, 13], [96, 44, 10], [70, 116, 9]]) { b.kugel(x, y, r + 3, r + 3, HAUS, { v: -0.12 }); b.form(x - r, y - r, x + r, y + r, (u, v) => { const d = Math.hypot(u + 0.5 - x, v + 0.5 - y) / r; if (d > 1) return null; if (Math.abs(u - x) < 1 || Math.abs(v - y) < 1) return [92, 52, 60]; return [255, 224 - d * 40, 140 - d * 40]; }); }
  b.schlauch([[60, 12], [62, 2]], [6, 7], P3('#3c2a50', '#5c4474', '#806498', '#a88cc0'), {}); for (let i = 0; i < 40; i++) { const w = hashI(i, 5, 2) * 6.28, r = 60 + hashI(i, 6, 2) * 16, x = 92 + Math.cos(w) * r, y = 82 + Math.sin(w) * r; if (y < 76) b.kugel(x, y, 3 + hashI(i, 7, 2) * 4, 2 + hashI(i, 8, 2) * 2, TUERK, { v: 0.08, s: i }); }
}, RAND_T);

// Quallen: Hut von schräg oben. druck 0 rund, 1 eingesunken, 2 platt
const qualleBild = (art, druck, fr) => bildVon('qualle' + art + druck + fr, 52, 48, (b) => {
  const P = art ? BLAU : ROSA, r = 19 + druck * 2.4, h = [15, 12, 8][druck], cy = 22 + (15 - h) * 0.6; b.form(2, 24, 50, 46, (x, y) => { const a = (x - 26) / 22, c = (y - 32) / 12, d = a * a + c * c; return d < 1 ? [16, 60, 100, 0.3 * (1 - d)] : null; });
  for (let i = 0; i < 7; i++) { const x = 11 + i * 5; b.schlauch([[x, cy + 6], [x + Math.sin(i * 2 + fr * 2) * 3, cy + 14], [x + Math.sin(i * 2 + 1 + fr * 2) * 4, cy + 20 + (i % 3) * 2]], [1.6, 0.8], P, { v: 0.12 }); }
  b.form(0, 0, 52, 48, (x, y) => { const a = (x + 0.5 - 26) / r, c = (y + 0.5 - cy) / (y < cy ? h : h * 0.62 + Math.sin(a * 13) * 0.9), d = a * a + c * c; if (d > 1) return null; const z = Math.sqrt(1 - d); let v = 0.32 + z * 0.3 - a * 0.14 - c * 0.24; const q = Math.hypot(a, (y + 0.5 - cy + h * 0.25) / h); if (Math.abs(q - 0.5) < 0.07 + Math.cos(Math.atan2(c + 0.2, a) * 4) * 0.03) v += 0.2; if (c > 0.55) v += 0.16; const f = tonVon(P, v, x, y, 0.5); return [f[0], f[1], f[2], 0.93]; }); b.re(17, cy - h * 0.6, 7, 2, [255, 255, 255], 0.9); b.re(15, cy - h * 0.6 + 3, 3, 2, [255, 255, 255], 0.7);
}, RAND_K);
const koenigsqualle = (fr) => bildVon('koenig' + fr, 150, 156, (b) => {
  const w = fr * 1.57, GOLD = P3('#a8641c', '#e8a83c', '#ffe08c', '#fffbe0'); for (let i = 0; i < 13; i++) { const x = 22 + i * 9, l = 40 + (i * 7 % 4) * 9; b.schlauch([[x, 76], [x + Math.sin(i + w) * 6, 76 + l * 0.5], [x + Math.sin(i + 1.6 + w) * 10, 76 + l]], [i % 3 ? 2 : 3.4, 1], i % 2 ? ROSA : BLAU, { v: 0.1 }); } for (const x of [50, 74, 98]) b.schlauch([[x, 72], [x + Math.sin(x + w) * 8, 98], [x - Math.sin(x + w) * 7, 124]], (t) => 7 - t * 5, PERL, { v: 0.05, ringe: 24 });
  const r = 68 + Math.sin(w) * 2, h = 62 - Math.sin(w) * 2, cy = 68; b.form(0, 0, 150, 100, (x, y) => { const a = (x + 0.5 - 75) / r, c = (y + 0.5 - cy) / (y < cy ? h : 20 + Math.sin(a * 22 + w) * 2.4), d = a * a + c * c; if (d > 1) return null; const z = Math.sqrt(1 - d), s = Math.abs(((Math.atan2(a, -(y - cy - 26) / h) * 5.2) % 1 + 1) % 1 - 0.5); let v = 0.24 + z * 0.34 - a * 0.14 - c * 0.2 + (s < 0.09 ? 0.18 : 0); const P = y < cy ? (c < -0.5 + Math.sin(a * 9) * 0.06 ? BLAU : ROSA) : ROSA; if (c > 0.5) v += 0.2; const f = tonVon(P, v, x, y, 0.5); return [f[0], f[1], f[2], 0.9]; });
  for (const [x, y, q] of [[45, 40, 7], [76, 24, 8], [106, 40, 7], [60, 60, 5], [92, 60, 5]]) b.kugel(x, y, q, q * 0.8, GOLD, { v: 0.2 }); b.re(40, 22, 16, 3, [255, 255, 255], 0.85); b.re(34, 28, 7, 3, [255, 255, 255], 0.7);
}, RAND_K);

// Horchbucht
const plattenBild = (an) => bildVon('platte' + (an ? 1 : 0), 34, 30, (b) => { b.scheibe(17, 16, 16, 13, SAND, 0.3, {}); b.scheibe(17, an ? 15 : 13.5, 14.5, 11.5, PERL, an ? 0.86 : 0.6, { ring: 0.76 }); for (const q of [0.34, 0.62]) b.form(2, 2, 32, 28, (x, y) => { const d = Math.hypot((x + 0.5 - 17) / 14.5, (y + 0.5 - (an ? 15 : 13.5)) / 11.5); return Math.abs(d - q) < 0.04 ? (an ? [255, 214, 120] : [190, 120, 134]) : null; }); if (an) b.glanz(17, 14, 3); });
const horchBild = (n, an) => bildVon('horch' + n + an, 46, 52, (b) => { b.schatten(24, 47, 18, 5, 0.4); b.kugel(23, 44, 15, 7, GRAU, { v: 0.02, rau: 0.3 }); b.schlauch([[23, 42], [23, 32]], [6, 5], GRAU, { v: 0.06 }); const M = (x, y, r, s) => { b.kugel(x, y, r, r * 0.92, SAND, { v: 0.12 }); b.form(x - r, y - r, x + r, y + r, (X, Y) => { const a = (X + 0.5 - x) * s / r, c = (Y + 0.5 - y) / r, d = a * a + c * c * 1.18; if (d > 1) return null; const w = Math.atan2(c, a), g = ((Math.log(Math.sqrt(d) + 0.05) * 1.2 - w / 6.283) % 1 + 1) % 1; return g < 0.18 ? SAND[1] : null; }); b.form(x - r, y - r, x + r, y + r, (X, Y) => { const q = Math.hypot((X - x - s * r * 0.52) / (r * 0.42), (Y - y - r * 0.2) / (r * 0.6)); return q < 1 ? q > 0.78 ? PERL[4] : q > 0.5 ? PERL[1] : an ? [255, 236, 180] : [96, 40, 62] : null; }); }; if (n > 1) { M(14, 19, 12, -1); M(32, 18, 12, 1); } else M(23, 19, 15, 1); }, RAND_K);
const klafferBild = (auf) => bildVon('klaffer' + auf, 54, 60, (b) => {
  const cx = 27, KL = P3('#3c5a72', '#54809a', '#78a8ba', '#a4ccd4', '#d0e8e6', '#f8ffff'); b.schatten(cx, 52, 25, 7, 0.4); const deckel = (cy, h, k) => b.form(0, 0, 54, 60, (x, y) => { const a = (x + 0.5 - cx) / 25, r = Math.sin(a * 19) * 2.4, c = (y + 0.5 - cy) / (k > 0 ? h + r : h + r); if (Math.abs(a) > 1 || (k > 0 ? c < 0 : c > 0) || a * a + c * c > 1) return null; return tonVon(KL, 0.5 + Math.sin(a * 19) * 0.16 - a * 0.14 - (k > 0 ? c * 0.3 : -0.1 - c * 0.24), x, y, 0.5); });
  if (auf < 2) { const hub = auf * 9; deckel(36 - hub, 26 - auf * 4, -1); if (auf) b.form(4, 26, 50, 40, (x, y) => { const d = Math.hypot((x - cx) / 23, (y - 33) / 7); return d < 1 ? d > 0.7 ? PERL[2] : [70, 26, 48] : null; }); deckel(36, 17, 1); b.form(2, 32, 52, 41, (x, y) => { const a = (x - cx) / 25, z = 36 - hub * 0 + Math.sin(a * 19) * 2.6; return Math.abs(y - z) < 1.4 && Math.abs(a) < 0.97 ? (auf ? PERL[3] : [32, 44, 60]) : null; }); for (const x of [18, 34]) { b.kugel(x, 22 - hub, 4.4, 4.4, P3('#c8dce0', '#ffffff'), {}); b.re(x - 1, 21 - hub, 2, 4, [30, 26, 40]); } }
  else { b.form(0, 0, 54, 60, (x, y) => {            // die obere Schale steht hochgeklappt und läuft unten ins Schloss, dort ist es dunkel
    const t = klemm((y - 14) / 22, 0, 1), a = (x + 0.5 - cx) / (25 - t * t * 5), r = Math.sin(a * 19) * 1.6, c = (y - 14) / (12 + r); if (Math.abs(a) > 1 || y > 38 || (y < 14 && a * a + c * c > 1)) return null;
    const rand = y < 14 ? a * a + c * c > 0.76 : Math.abs(a) > 0.9; if (rand) return tonVon(KL, 0.66 - a * 0.14 - t * 0.2, x, y, 0.4); return tonVon(t > 0.5 ? P3('#3c1a34', '#6c2c48', '#a85470', '#dc8c9c', '#f8c4c4') : PERL, t > 0.5 ? 0.62 - (t - 0.5) * 1.1 - a * 0.1 : 0.62 - a * 0.2 - t * 0.7 + Math.sin(a * 19) * 0.08, x, y, 0.4); }); b.form(0, 30, 54, 60, (x, y) => { const a = (x + 0.5 - cx) / 26, c = (y - 43) / (12 + Math.sin(a * 19) * 1.4), d = a * a + c * c; if (d > 1) return null; return d > 0.8 ? tonVon(KL, 0.62 - a * 0.14, x, y, 0.4) : tonVon(PERL, 0.62 - d * 0.3 - a * 0.1, x, y, 0.4); }); }
}, RAND_K);
EXTRA_BILD.riesenhorn = () => bildVon('horn', 224, 186, (b) => {         // ein Tritonshorn auf der Seite: Windungen von der Spitze links oben bis zur weiten Mündung rechts unten
  const F = P3('#8a4a3c', '#b8745a', '#dca07c', '#f2c8a0', '#fde6c8', '#fffaf0'), INNEN = P3('#3a1430', '#6c2848', '#a8506c', '#dc8494', '#f8b8b8', '#ffe0d8'); b.schatten(122, 170, 94, 14, 0.42); const N = 8, w = 0.6, co = Math.cos(w), si = Math.sin(w);
  for (let i = 0; i < N; i++) { const t = i / (N - 1), x = 20 + t * 104 + t * t * 8, y = 22 + t * 72 + t * t * 8, r = 6 + t * 30 + t * t * 30, l = r * 0.74; b.form(x - r * 1.3, y - r * 1.3, x + r * 1.3, y + r * 1.3, (X, Y) => {
    const u = X + 0.5 - x, v = Y + 0.5 - y, a = (u * co + v * si) / l, c = (-u * si + v * co) / r, d = Math.pow(Math.abs(a), 2.6) + c * c; if (d >= 1) return null; const z = Math.sqrt(1 - Math.min(1, c * c)); let h = 0.2 + z * 0.4 - c * 0.26 + (rausch2(X, Y, 7, i) - 0.5) * 0.12; const s = a + c * 0.24; if (s < -0.6) h -= 0.24; else if (s < -0.42) h += 0.14; if (Math.abs(((c * 5.4 + Math.sin(a * 3) * 0.3) % 1 + 1) % 1 - 0.5) < 0.1 && s > -0.4) h -= 0.09; if (rausch2(X * 0.7, Y * 1.3, 9, 31 + i) > 0.68) h -= 0.15; return tonVon(F, h, X, Y, 0.5); }); }
  b.form(104, 50, 224, 184, (x, y) => { const u = x - 163, v = y - 118, a = (u * 0.95 + v * 0.31) / 46, c = (-u * 0.31 + v * 0.95) / 58, e = Math.atan2(c, a), d = Math.hypot(a, c) / (1 + Math.sin(e * 13) * 0.025 + (Math.abs(e + 1.9) < 0.5 ? 0.06 : 0)); if (d > 1) return null; if (d > 0.88) return tonVon(PERL, 0.74 + Math.sin(e * 26) * 0.12 - c * 0.12, x, y, 0.4);
    const q = Math.hypot(a + 0.2, c + 0.26) / 1.12, g = Math.sin(e * 9 + d * 5) * 0.04; return tonVon(INNEN, q * 1.02 - 0.06 + g + (rausch2(x, y, 9, 4) - 0.5) * 0.08, x, y, 0.5); });
  for (let i = 0; i < 26; i++) { const t = hashI(i, 3, 6), q = hashI(i, 4, 6), x = 30 + t * 96, y = 30 + t * 78 + (q - 0.5) * (14 + t * 60); b.kugel(x, y, 2 + hashI(i, 5, 6) * 4, 1.6 + hashI(i, 6, 6) * 3, i % 4 ? P3('#3c6a4c', '#5c9058', '#90bc74', '#c8e0a0') : PERL, { v: 0.1, s: i }); }
  for (const [x, y, r] of [[92, 158, 14], [116, 168, 11], [72, 164, 9], [204, 172, 10], [184, 178, 7]]) b.kugel(x, y, r, r * 0.62, GRAU, { v: 0.04, s: r, rau: 0.2 }); b.glanz(72, 34, 4); b.glanz(110, 58, 3);
}, RAND_K);
// Felsnadeln zwischen den Kammern und im Wasser: graue Säulen mit Graskappe, wie der Rand der Küste
const nadel = (n) => stoff('wtk_nadel' + n, () => {
  const m = mal(58, 74, n + 3), St = BIO.kueste.stein3, G = ['#2c5a40', '#3f7a48', '#629a50', '#94c468', '#cfe694'].map(farbe3); for (const [x, w, h] of [[[3, 26, 46], [24, 30, 62], [12, 28, 24]], [[4, 32, 58], [30, 24, 38], [20, 26, 22]], [[2, 24, 34], [16, 32, 66], [32, 22, 28]], [[6, 28, 40], [26, 28, 54], [2, 24, 20]], [[8, 40, 50], [2, 24, 26], [34, 22, 20]], [[4, 28, 30], [27, 27, 26], [15, 26, 19]]][n]) {
    felsen(m, x, 72 - h, w, h, St, n * 5 + x); if (h > 30) knolle(m, x + w * 0.5, 75 - h, w * 0.3, 5, G, x + n, { rau: 0.5, rausch: 0.4 }); if (h > 44) for (let i = 0; i < 4; i++) m.re(x + w * 0.3 + i * 4, 76 - h, 1, 5 + (i * 5 + n) % 6, i % 2 ? '#3f7a48' : '#629a50'); }
  if (n % 2) { m.el(12, 66, 4, 3, '#e8a090'); m.el(12, 65, 3, 2, '#ffe0d0'); } return umriss(m.c, '#2c2a34');
});
const hochsitz = () => bildVon('hochsitz', 54, 92, (b) => { const H = P3('#6a3a2c', '#9c5c3c', '#cc8a58', '#ecb880', '#fce0b0'); b.schatten(28, 88, 24, 5, 0.4); for (const [a, c] of [[10, 5], [42, 47]]) b.schlauch([[a, 40], [c, 88]], [2.4, 2.8], H, { v: 0.1 }); for (const y of [54, 66, 78]) b.kiste(8, y, 37, 2, 3, 1, H, { maser: 1 }); b.kiste(6, 34, 40, 9, 5, 2, H, { maser: 1 }); b.kiste(9, 12, 34, 4, 22, 2, P3('#c84468', '#e8709c', '#fcb0cc', '#ffe0ec'), {}); b.form(12, 18, 40, 36, (x, y) => (Math.floor((x - 12) / 7) % 2 ? [255, 244, 236] : null)); b.schlauch([[44, 36], [44, 6]], [1.6, 1.4], H, {}); b.form(45, 5, 54, 15, (x, y) => (x - 45) / 9 < 1 - Math.abs(y - 10) / 7 ? [96, 190, 240] : null); }, RAND_K);
SCHMUCK.quallenbucht = [[hochsitz, 7.55, 11]]; SCHMUCK.horchbucht = [];
for (const id of ['quallenbucht', 'horchbucht']) { const k = KARTEN[id]; for (let y = 0; y < k.h; y++) for (let x = 0; x < k.w; x++) if (k.z[y][x] === 'k' && !k.taten[x + ',' + y] && !(id === 'quallenbucht' && x === 8 && y === 11)) SCHMUCK[id].push([() => nadel(klafferAuf(x, y - 1) && id === 'horchbucht' ? 5 : Math.floor(hashI(x, y, 45) * 5)), x + (hashI(x, y, 44) - 0.5) * 0.3 - 0.41, y]); }

// Boden im Schacht: drüben ist alles einen Ton kühler, und an der Wand liegt Licht
{ const alt = kartenTeile; kartenTeile = function (k) {
  const erst = !k.teile, t = alt(k); if (!erst || k.id !== 'zwillingsschacht') return t;
  for (const c of t.boden) { const X = c.getContext('2d'), y0 = SPIEGEL.von * K2, h = (SPIEGEL.bis - SPIEGEL.von + 1) * K2, x0 = ACHSE * K2; X.fillStyle = 'rgba(96,190,255,0.13)'; X.fillRect(x0 + 16, y0, 7 * K2, h); const g = X.createLinearGradient(x0 - 44, 0, x0 + 76, 0); g.addColorStop(0, 'rgba(150,230,255,0)'); g.addColorStop(0.5, 'rgba(190,244,255,0.42)'); g.addColorStop(1, 'rgba(150,230,255,0)'); X.fillStyle = g; X.fillRect(x0 - 44, y0, 120, h); }
  return t;
}; }
SCHMUCK.zwillingsschacht = []; for (let y = SPIEGEL.von - 1; y <= SPIEGEL.bis + 1; y++) if (!SPIEGEL.luecken.includes(y)) SCHMUCK.zwillingsschacht.push([() => spitzen((y * 7) % 4), ACHSE + 0.03, y]);

// Licht: Schnecken, Spur, Falter und Lücken leuchten im Dunkel, dazu Ringe auf dem Wasser und der Stupser am Spiegel
const LEUCHTET = { zwillingsschacht: [[7, 4, 74], ...SPIEGEL.luecken.map(y => [7, y, 34])], schneckenmoor: [[18, 14, 70], [19, 15, 44]] };
{ const alt = zeichneStimmung; zeichneStimmung = function (k, kx, ky, dunkel) {
  const eigen = LEUCHTET[k.id]; if (eigen && k.glueh && !k.eigenLicht) { k.eigenLicht = k.glueh; }
  if (eigen && k.eigenLicht) { k.glueh = k.eigenLicht.concat(eigen); for (const q of W.schnecken || []) k.glueh.push([q.ding.px / TS, q.ding.py / TS - 0.6, q.art === 'gross' ? 52 : 38]); if (W.spur) RUNDE.forEach(([x, y], i) => { if (i % 3 === 0 && W.spur.get(x + ',' + y) > 60) k.glueh.push([x, y, 22]); }); }
  alt(k, kx, ky, dunkel); if (!LOS[k.id]) return;
  const X = (x) => x * 16 + 8 - kx / 2, Y = (y) => y * 16 + 10 - ky / 2, ring = (x, y, r, a, f) => { ctx.strokeStyle = 'rgba(' + f + ',' + a.toFixed(2) + ')'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.5, 0, 0, 7); ctx.stroke(); };
  const p = frisch.prall; if (p && bildNr - p.t < 26) ring(X(p.x), Y(p.y), 5 + (bildNr - p.t) * 0.4, 1 - (bildNr - p.t) / 26, '190,244,255');
  const n = W.platsch; if (n) { n.t++; if (n.t > 50) W.platsch = null; else for (const v of [0, 12]) if (n.t > v) ring(X(n.x), Y(n.y), (n.t - v) * 0.5 + 2, Math.max(0, 1 - n.t / 50), '220,250,255'); }
  for (const e of W.nachhall || []) { const t = (bildNr + e.p * 20) % 70; if (e.da) ring(e.ding.px + 8 - kx / 2, e.ding.py + 13 - ky / 2, 6 + t * 0.2, 0.7 * (1 - t / 70), '255,255,255'); }
  if (W.lauscht) { const m = HORCH.muscheln[W.lauscht.i], t = W.lauscht.t = (W.lauscht.t + 1) % 40; ring(X(m[0]), Y(m[1]) - 14, 4 + t * 0.5, 0.8 * (1 - t / 40), '255,240,200'); }
  if (k.id === 'quallenbucht' && dunkel > 0.1) { ctx.globalCompositeOperation = 'lighter'; const L = QUALLEN.map(q => [q[0], q[1], 17, q[2] ? '60,140,220' : '220,90,150']).concat([[17.5, 14, 50, '190,90,170']]); for (const [x, y, r, f] of L) { const a = X(x), b = Y(y) - 4, g = ctx.createRadialGradient(a, b, 1, a, b, r); g.addColorStop(0, 'rgba(' + f + ',' + (0.42 * dunkel).toFixed(2) + ')'); g.addColorStop(1, 'rgba(' + f + ',0)'); ctx.fillStyle = g; ctx.fillRect(a - r, b - r, r * 2, r * 2); } ctx.globalCompositeOperation = 'source-over'; }
  zeigeEigeneZeile();
}; }

// ---------- Weltkarte ----------
Object.assign(KARTEN_ORTE, { zwillingsschacht: [16, 78, 'hoehle', 2], schneckenmoor: [97, 92, 'moor', 2], quallenbucht: [98, 122, 'strand', 3], horchbucht: [52, 134, 'strand', 3] });
KARTEN_WEGE.push(['kristallhalle', 'zwillingsschacht'], ['schwarzersee', 'schneckenmoor'], ['schneckenmoor', 'tropfstein'], ['leuchtturm', 'quallenbucht'], ['quallenbucht', 'gezeiten'], ['kritzklippe', 'horchbucht']);
Object.assign(KARTEN_HINWEIS, { zwillingsschacht: 'In der Kristallhalle links oben. Man kommt nie allein dorthin.', schneckenmoor: 'Vom Schwarzen See nach Norden, rechts oben. Zeit mitbringen.', quallenbucht: 'Vom Leuchtturm nach Süden, rechts neben dem Weg.', horchbucht: 'Hinter der Kritzklippe, ganz unten.' });
window.WTK_PRUEFUNG = { SPIEGEL, RUNDE, QUALLEN, WEIT, HORCH, LOS };
}
