'use strict';
// ===================================================================
// NACHHALL  -  Die vergessenen Laender: Spielregeln (Eis, Wuchtstoss, Kletterzug, Schwimmritt, Windritt, Leuchten), Laeden, Zeichen, Grenzschilder
// Die Wegkuenste selbst (wer kann was, ab wie vielen Zeichen) stehen als WEGKUENSTE in js/06b_menue.js.
// ===================================================================

// ---------- Kleine Helfer ----------
function kurzmeldung(text) { W.meldung = { text, t: 200 }; }        // Zeile am unteren Rand, die nichts anhaelt
function staub(x, y, n, farben, hub) {               // x, y in Feldern
  if (!W.blaetter) W.blaetter = []; for (let i = 0; i < n; i++) W.blaetter.push({ x: x * K2 + 6 + Math.random() * 20, y: y * K2 + 14 + Math.random() * 14, vx: (Math.random() - 0.5) * 2.4, vy: -(hub || 0.6) - Math.random() * 0.9, t: 16 + Math.random() * 16, c: farben[i % farben.length] });
}
// Fragt nach einer Wegkunst: genug Zeichen? Jemand im Team? Ja oder nein? Liefert die Kreatur oder nichts.
async function wegkunstFrage(name, lage, frageText, auchMuede) {
  const g = wegkunst(name), n = SP.zeichen.length;
  if (n < g.ab) { await sag(lage + ' Dafür brauchst du die Wegkunst ' + name + '.'); await sag('Die bekommst du mit ' + zeichenFuer(g.ab) + '. ' + (n ? 'Du hast ' + (n === 1 ? 'eins' : n) + '.' : 'Du hast noch keins.') + ' Es eilt nicht.'); return null; }
  const L = SP.team.filter(q => g.kann(WESEN[q.nr])), wer = L.find(q => q.kp > 0) || (auchMuede ? L[0] : null);
  if (!wer) { await sag(L.length ? lage + ' ' + wesenName(L[0]) + ' könnte das, muss sich aber erst ausruhen.' : lage + ' Für ' + name + ' brauchst du jemanden mit ' + g.wer + ' im Team. Auf der Statusseite steht, wer das kann.'); return null; }
  return (await frage(lage + ' ' + frageText(wesenName(wer)))) ? wer : null;
}
const wegHier = (k, x, y) => (k.wege || []).find(w => w.x === x && w.y === y && !SP.flags[w.flag]);
const zeigHelfer = (k) => ({ nr: k.nr, glanz: k.glanz, x: 0, y: 0, hoch: 0 });      // die Kreatur, die gerade eine Wegkunst zeigt, Versatz in feinen Punkten

// ---------- Was fest ist: Felsbloecke, Steilwaende, Wasser unter dem Reittier ----------
{ const alt = frei; frei = function (x, y) {
  const k = W && W.karte; if (k && k.wege && wegHier(k, x, y)) return false;
  return W && W.schwimmt && kachel(x, y) === '~' ? !figurBei(x, y) : alt(x, y);
}; }
{ const alt = betreten; betreten = function (id, k) {
  if (k.wege && !k.wegeBild) { k.wegeBild = true; k.extras = k.extras || []; for (const w of k.wege) k.extras.push({ bild: w.art === 'wucht' ? 'felsblock' : 'steilwand', x: w.x, y: w.y, mitte: 16, vor: w.art === 'wucht' ? 30 : -34, flag: w.flag }); k.neu = true; }
  if (k.wege) { const jetzt = k.wege.map(w => SP.flags[w.flag] ? 1 : 0).join(''); if (k.wegeStand !== jetzt) { k.wegeStand = jetzt; k.neu = true; } }
  alt(id, k); leuchtenBeginnt(k);
}; }

// ---------- Wuchtstoss und Kletterzug ----------
Object.assign(EREIGNIS, {
  async wuchtfels(x, y) {
    const k = W.karte, w = wegHier(k, x, y); if (!w) return;
    const wer = await wegkunstFrage('Wuchtstoß', 'Ein Felsblock. Er liegt genau da, wo du hinwillst.', n => 'Soll ' + n + ' ihn mit Wuchtstoß wegschieben?'); if (!wer) return;
    const d = W.s.dir, dx = DX[d], dy = DY[d], rollt = frei(x + dx, y + dy) && !(k.tore || []).some(t => t[0] === x + dx && t[1] === y + dy) && !(k.taten || {})[(x + dx) + ',' + (y + dy)], h = W.helfer = zeigHelfer(wer);
    for (let i = 0; i < 14; i++) { h.x = -dx * i * 0.8; h.y = -dy * i * 0.8; await pause(1); }                      // Anlauf
    for (let i = 0; i < 5; i++) { h.x = -dx * 11 + dx * i * 6; h.y = -dy * 11 + dy * i * 6; await pause(1); }
    ton(33, 0.35, 'sawtooth', 0.09); ton(45, 0.12, 'square', 0.06); ruettle(12, 0.03); staub(x, y, 8, ['#d8ccb0', '#a89a80', '#f0e8d0']);
    SP.flags[w.flag] = 1; k.neu = true; const f = W.fels = { x: x * K2, y: y * K2, a: 1, w: 0 };
    for (let i = 1; i <= 32; i++) { if (rollt) { f.x = (x + dx * i / 32) * K2; f.y = (y + dy * i / 32) * K2; f.w = i * 0.06 * (dx || 1); } if (i % 7 === 0) { ton(30 + i % 4, 0.16, 'sawtooth', 0.05); staub(x + (rollt ? dx * i / 32 : 0), y + (rollt ? dy * i / 32 : 0), 2, ['#d8ccb0', '#a89a80']); } if (i > 20) { f.a = (32 - i) / 12; f.tief = (i - 20) * 1.6; } await pause(1); }
    W.fels = null; staub(x + (rollt ? dx : 0), y + (rollt ? dy : 0), 10, ['#d8ccb0', '#8a7e68', '#f0e8d0'], 1); ton(28, 0.5, 'triangle', 0.09); await pause(10); W.helfer = null;
    await sag('Rums! ' + (rollt ? 'Der Block rollt ein Stück und versinkt beleidigt im Boden.' : 'Der Block zerfällt zu Kieseln.') + ' ' + wesenName(wer) + ' klopft sich den Staub ab. Der Weg bleibt frei.');
  },
  async steilwand(x, y) {
    const k = W.karte, w = wegHier(k, x, y); if (!w) return;
    const wer = await wegkunstFrage('Kletterzug', 'Eine Steilwand. Ganz oben winkt ein Grasbüschel.', n => 'Soll ' + n + ' mit Kletterzug ein Seil nach oben bringen?'); if (!wer) return;
    const s = W.s, d = s.dir, dx = DX[d], dy = DY[d], h = W.helfer = zeigHelfer(wer); h.x = dx * 10; h.y = dy * 10;
    for (let i = 0; i < 40; i++) { h.x = dx * (10 + i * 0.75); h.y = dy * (10 + i * 0.75); h.hoch = 6 + Math.abs(Math.sin(i / 4)) * 5; if (i % 8 === 0) { ton(55 + i / 4, 0.09, 'square', 0.04); staub(x, y, 1, ['#d8ccb0', '#a89a80']); } await pause(1); }
    SP.flags[w.flag] = 1; k.neu = true; ton(79, 0.2, 'triangle', 0.08); await pause(14); W.helfer = null;
    const drueben = frei(x + dx, y + dy) && !(k.tore || []).some(t => t[0] === x + dx && t[1] === y + dy) ? 2 : 1;
    for (let n = 0; n < drueben; n++) { s.vx = s.x; s.vy = s.y; s.x += dx; s.y += dy; for (let i = 1; i <= 20; i++) { s.px = (s.vx + dx * i / 20) * TS; s.py = (s.vy + dy * i / 20) * TS; s.schritt++; if (i % 10 === 0) ton(60 + n * 5 + i / 5, 0.08, 'square', 0.04); await pause(1); } }
    s.px = s.x * TS; s.py = s.y * TS; Object.assign(W.partner, { x: s.x, y: s.y, px: s.px, py: s.py }); ton(84, 0.25, 'triangle', 0.08);
    await sag('Geschafft! Das Seil bleibt hängen. ' + wesenName(wer) + ' tut so, als wäre das gar nicht hoch gewesen.');
  },
  // Wer etwas verkauft: fn 'laden' und dazu laden: ['item', ...], optional text (Begruessung)
  async laden(f) { await handel((f.laden || ['heiltee']).filter(id => ITEMS[id]), f.name || 'Händler', f.text || 'Schau dich um. Anfassen ist erlaubt, Ablecken nicht.', 'Komm wieder, bevor alles weg ist.'); },
  // Grenzschilder der vergessenen Laender. Ein Land darf sie in seinem 08i ueberschreiben.
  async heideZu() { await sag('Ein Schild: „Ende der Karte. Dahinter ist nichts. Gezeichnet: niemand.“'); await sag('Das Nichts riecht nach frischem Brot. Darunter steht klein: „Eintritt ins Nichts nur mit Wimmelzeichen.“'); },
  async frostZu() { await sag('Ein vereistes Schild: „Hier ist kein Weg. Der Schnee gehört niemandem.“'); await sag('Jemand hat dazugekratzt: „Wer oben nicht stehen kann, rutscht unten weiter. Erst das Standzeichen, dann der Schnee.“'); },
  async sandZu() { await sag('Ein sandiges Schild: „Nichts zu sehen. Bitte weitersehen.“'); await sag('Dahinter flimmert es. Geh erst einmal ans Meer hinunter. Der Sand läuft nicht weg. Meistens.'); },
});

// ---------- Eis: man gleitet, bis etwas im Weg steht oder ein anderer Boden kommt ----------
async function eisGleiten() {
  const s = W.s, d = [DX[s.dir], DY[s.dir]]; let n = 0;
  await schieben((x, y) => { if (kachel(x, y) !== '%') return null; if (n++ % 2 === 0) staub(x, y, 1, ['#ffffff', '#c8ecfa'], 0.2); return d; }, 79);
  if (n > 1) ton(kachel(s.x, s.y) === '%' ? 48 : 62, 0.1, 'triangle', 0.07);
}
{ const alt = angekommen; angekommen = function () {
  const s = W.s, k = W.karte, c = kachel(s.x, s.y);
  if (W.schwimmt) { if (c === '~') { if ((k.strom || {})[s.x + ',' + s.y]) alt(); return; } anLand(); }
  alt(); if (c !== '%' || sperre || K || W.wechsel) return;
  if (kachel(s.x + DX[s.dir], s.y + DY[s.dir]) === undefined || !frei(s.x + DX[s.dir], s.y + DY[s.dir])) return;
  ereignis(eisGleiten).then(() => { if (W.karte === k && W.s === s && !sperre && !K && !W.wechsel) alt(); });       // am Ende zaehlt das Feld wie nach einem Schritt
}; }

// ---------- Schwimmritt: auf Karten mit schwimm: true ----------
function anLand() { const s = W.s; W.schwimmt = null; Object.assign(W.partner, { x: s.x, y: s.y, px: s.px, py: s.py }); ton(67, 0.12, 'triangle', 0.07); ton(50, 0.2, 'sine', 0.06); staub(s.x, s.y, 7, ['#d8f4ff', '#8ccfe8', '#ffffff'], 0.9); }
async function schwimmStart(x, y) {
  const wer = await wegkunstFrage('Schwimmritt', 'Das Wasser ist tief und ein bisschen zu nass zum Laufen.', n => 'Auf ' + n + ' hinüberreiten?', true); if (!wer) return;
  const s = W.s; s.vx = s.x; s.vy = s.y; W.schwimmt = { nr: wer.nr, glanz: wer.glanz, ein: 0 }; ton(60, 0.1, 'triangle', 0.07);
  for (let i = 1; i <= 18; i++) { s.px = (s.vx + (x - s.vx) * i / 18) * TS; s.py = (s.vy + (y - s.vy) * i / 18) * TS; W.schwimmt.ein = i / 18; await pause(1); }
  s.x = x; s.y = y; s.px = x * TS; s.py = y * TS; ton(45, 0.35, 'sine', 0.1); ton(57, 0.2, 'triangle', 0.05); staub(x, y, 12, ['#d8f4ff', '#8ccfe8', '#ffffff'], 1.2); kurzmeldung('Platsch! ' + wesenName(wer) + ' trägt dich.');
}
{ const alt = ansprechen; ansprechen = function () {
  const s = W.s, k = W.karte, x = s.x + DX[s.dir], y = s.y + DY[s.dir], pos = x + ',' + y;
  if (k.schwimm && !W.schwimmt && kachel(x, y) === '~' && !figurBei(x, y) && !(k.taten || {})[pos] && !(k.strom || {})[pos]) return void ereignis(() => schwimmStart(x, y));
  alt();
}; }

// ---------- Windritt: von der Karte aus in ein Dorf oder eine Stadt, die man kennt ----------
function fliegOrt(id) { const o = KARTEN_ORTE[id]; return !!o && (o[2] === 'dorf' || o[2] === 'stadt') && !!(SP.besucht || {})[id] && id !== W.karte.id; }
function landungVon(id) {                            // Wunschplatz der Karte, sonst vor dem Rasthaus, sonst vor irgendeiner Tuer
  const k = KARTEN[id], gut = (x, y) => k.z[y] && k.z[y][x] !== undefined && !FEST.includes(k.z[y][x]) && !'L%'.includes(k.z[y][x]) && !(k.figuren || []).some(f => f.x === x && f.y === y) && !(k.tore || []).some(t => t[0] === x && t[1] === y);
  if (k.landung && gut(...k.landung)) return k.landung.slice();
  const T = (k.tore || []).filter(t => k.z[t[1]][t[0]] === 'D'), L = T.filter(t => String(t[2]).startsWith('rast')).concat(T); for (const t of L) for (const [dx, dy] of [[0, 1], [0, 2], [1, 1], [-1, 1], [1, 2], [-1, 2]]) if (gut(t[0] + dx, t[1] + dy)) return [t[0] + dx, t[1] + dy];
  const t = k.tore[0], y = t[1] === 0 ? 1 : t[1] - 1; return [t[0], y];
}
function flugVerbot(k) {
  if (k.innen) return 'Hier drinnen ist die Decke im Weg. Geh erst nach draußen.'; const art = (KARTEN_ORTE[k.id] || [])[2];
  if (W.schwimmt) return 'Mitten auf dem Wasser umsteigen? Lieber erst an Land.';
  if (k.region === 'tief' && art !== 'dorf') return 'Unter der Erde gibt es viel Fels und wenig Himmel. Such dir einen anderen Platz zum Abheben.';
  if (k.geheim || art === 'geheim' || art === 'tempel' || k.keinFlug) return 'Etwas an diesem Ort hält den Wind fest. Geh ein Stück weiter weg.';
  return k.nebel && !SP.flags[k.nebel.flag] ? 'In dieser Suppe sieht man die eigenen Flügel nicht. Erst muss der Nebel weg.' : '';
}
async function windritt(ziel) {                      // true: geflogen, das Menue kann zubleiben
  const nein = SP.zeichen.length >= wegkunst('Windritt').ab && flugVerbot(W.karte); if (nein) { await sag(nein); return false; }
  const name = KARTEN[ziel].titel, wer = await wegkunstFrage('Windritt', name + ' ist ein ganzes Stück weg.', n => 'Auf ' + n + ' hinfliegen?'); if (!wer) return false;
  const tier = { nr: wer.nr, glanz: wer.glanz }, wind = ['#ffffff', '#dff0ff', '#c0dcf0'];
  let f = W.flug = Object.assign({ h: 0 }, tier); W.s.dir = 0; staub(W.s.x, W.s.y, 10, wind, 1);
  for (let i = 1; i <= 58; i++) { f.h = i < 14 ? Math.sin(i / 14 * Math.PI) * 5 : Math.pow((i - 14) / 44, 1.7) * 330; if (i === 14) staub(W.s.x, W.s.y, 14, wind, 1.4); if (i % 8 === 6) ton(52 + i / 2, 0.22, 'triangle', 0.06); if (i > 46) W.fade = i - 45; await pause(1); }
  const [x, y] = landungVon(ziel); ladeKarte(ziel, x, y, 0); Object.assign(W.partner, { x, y, px: x * TS, py: y * TS }); W.fade = 13; f = W.flug = Object.assign({ h: 330 }, tier); await pause(1);
  for (let i = 1; i <= 50; i++) { f.h = Math.pow(1 - i / 50, 1.8) * 330; if (i < 13) W.fade = 13 - i; if (i % 8 === 4) ton(82 - i / 2, 0.2, 'triangle', 0.05); await pause(1); }
  W.flug = null; W.fade = 0; staub(x, y, 14, wind, 1); ton(43, 0.25, 'triangle', 0.09); ruettle(8, 0.02);
  kurzmeldung(['Gelandet. Fast elegant.', wesenName(wer) + ' verbeugt sich. Niemand klatscht.', 'Da wären wir. Die Frisur kommt nach.'][zufall(3)]); return true;
}

// ---------- Leuchten: der Lichtkreis im Dunkeln wird groesser ----------
const LEUCHT = { an: false, t: 0, mitte: null };
const dunklerOrt = (k) => !!(k.dunkelheit || k.echo || k.tempel || k.region === 'tief');
function leuchtenBeginnt(k) {
  const g = wegkunst('Leuchten'), wer = dunklerOrt(k) && SP.zeichen.length >= g.ab && SP.team.find(q => q.kp > 0 && g.kann(WESEN[q.nr])), war = LEUCHT.an; LEUCHT.an = !!wer; if (!wer) { LEUCHT.t = 0; return; }
  if (war) { LEUCHT.t = 1; return; } LEUCHT.t = 0; W.leuchtNeu = wesenName(wer);
}
{ const alt = lichtLoch; lichtLoch = function (x, cx, cy, r) { const M = LEUCHT.mitte; alt(x, cx, cy, M && M[0] === cx && M[1] === cy ? r * (1 + LEUCHT.t * 0.75) : r); }; }
{ const alt = zeichneStimmung; zeichneStimmung = function (k, kx, ky, dunkel) {
  if (LEUCHT.an && W.leuchtNeu && !W.wechsel) { kurzmeldung(W.leuchtNeu + ' macht Licht.'); W.leuchtNeu = null; ton(76, 0.3, 'sine', 0.08); ton(83, 0.5, 'sine', 0.06); }
  if (LEUCHT.an && !W.leuchtNeu) LEUCHT.t = Math.min(1, LEUCHT.t + 0.025);
  LEUCHT.mitte = LEUCHT.an ? [W.s.px + 8 - kx / 2, W.s.py + 4 - ky / 2] : null; alt(k, kx, ky, dunkel); LEUCHT.mitte = null;
  if (W.meldung && W.meldung.t > 0 && !UI.length) { const q = W.meldung; q.t--; const b = breite(q.text, 7) + 16, y = 140 + Math.max(0, 10 - q.t) * 2.4 + Math.max(0, q.t - 190) * 2.4; kasten(120 - b / 2, y, b, 16, { c: '#fff7e6' }); tx(q.text, 120, y + 4, { a: 'center', g: 7, c: '#3a2618' }); }
}; }

// ---------- Anzeige: Reittiere, Helfer, rollender Fels ----------
function maleReiter(X, tier, dir, x, y, art) {       // Kreatur mit der Figur darauf, x und y in feinen Punkten
  const b = wesenBild(tier.nr, dir === 1 ? 'r' : 'f', tier.glanz, true), bob = Math.round(Math.sin(bildNr / 14) * 1.5), a = ausschnitt(b), mass = Math.min(56 / a.w, 50 / a.h), bw = a.w * mass, bh = a.h * mass, sitz = Math.min(27, bh * 0.58), tief = art === 'wasser' ? Math.min(12, bh * 0.24) : 0, u = y + 29 + bob + tief;
  const figur = () => X.drawImage(figurBild(LOOK.spieler), dir * FIG_FRAMES * FIG_W, 0, FIG_W, FIG_H - 9, x - 8, u - bh - FIG_H + 9 + bh - sitz, FIG_W, FIG_H - 9);
  if (dir === 0) figur(); X.drawImage(b, a.x, a.y, a.w, a.h * (1 - tief / bh), Math.round(x + 16 - bw / 2), Math.round(u - bh), bw, bh - tief); if (dir !== 0) figur();
}
{ const alt = zeichneKarte; zeichneKarte = function (X, k, kx, ky, vw, vh, nr, bew, dunkel, danach) {
  if (k.innen && k.neu && k.teile && k.hatEis) k.teile = null;                        // Innenraeume malt das Spiel ganz neu, dann muss auch das Eis wieder darauf
  if (!W || k !== W.karte || !bew.length || !danach) return alt(X, k, kx, ky, vw, vh, nr, bew, dunkel, danach);
  const s = W.s, x = Math.round(s.px * 2) - kx, y = Math.round(s.py * 2) - ky, R = W.schwimmt, F = W.flug;
  if (R || F) {
    bew.pop(); if (SP.team.length && W.partner && !k.innen) bew.pop(); danach = null;             // Figur und Begleiter malt jetzt das Reittier
    if (F) bew.push({ y: 1e7, z() { const q = Math.max(0.25, 1 - F.h / 260); X.fillStyle = 'rgba(16,24,20,' + (0.3 * q).toFixed(3) + ')'; X.beginPath(); X.ellipse(x + 16, y + 30, 16 * q + 3, 5.5 * q + 1, 0, 0, 7); X.fill(); maleReiter(X, F, s.dir, x, y - Math.round(F.h), 'luft'); } });
    else bew.push({ y: s.py * 2 + 1, z() {
      const hop = R.ein < 1 ? Math.round(Math.sin(R.ein * Math.PI) * 16) : 0;
      if (R.ein > 0.6) for (let i = 0; i < 3; i++) { const p = ((bildNr + i * 22) % 66) / 66; X.strokeStyle = 'rgba(236,252,255,' + (0.75 * (1 - p)).toFixed(3) + ')'; X.lineWidth = 1.5; X.beginPath(); X.ellipse(x + 16, y + 27, 13 + p * 17, 5 + p * 7, 0, 0, 7); X.stroke(); }
      maleReiter(X, R, s.dir, x, y - hop, 'wasser');
      if (R.ein > 0.6) { X.fillStyle = 'rgba(240,253,255,0.9)'; for (let i = 0; i < 9; i++) X.fillRect(Math.round(x + 1 + i * 3.6), Math.round(y + 27 + Math.sin(bildNr / 9 + i * 1.3) * 1.6), 3, 2); }
    } });
  }
  const H = W.helfer, seite = DX[s.dir] * 10 || 21; if (H)      // nach oben und unten laeuft der Helfer neben der Figur, sonst saehe man ihn nicht
    bew.push({ y: s.py * 2 + H.y + (DY[s.dir] < 0 ? -2 : 6), z() { X.fillStyle = 'rgba(16,24,20,0.28)'; X.beginPath(); X.ellipse(x + 16 + H.x + seite, y + 30 + H.y + DY[s.dir] * 6, 13, 4.6, 0, 0, 7); X.fill(); X.drawImage(wesenBild(H.nr, s.dir === 1 ? 'r' : 'f', H.glanz, true), Math.round(x - 8 + H.x + seite), Math.round(y - 22 + H.y + DY[s.dir] * 6 - H.hoch), 48, 48); } });
  const f = W.fels; if (f) bew.push({ y: f.y + 24, z() { const b = EXTRA_BILD.felsblock({}); X.save(); X.globalAlpha = f.a; X.translate(f.x - kx + 16, f.y - ky + 14 + (f.tief || 0)); X.rotate(Math.sin(f.w * 3) * 0.16); X.drawImage(b, -b.width / 2, 18 - b.height); X.restore(); } });
  alt(X, k, kx, ky, vw, vh, nr, bew, dunkel, danach);
}; }

// ---------- Bilder: Felsblock, Steilwand (das Eis malt js/08h_land_bild_a.js) ----------
Object.assign(EXTRA_BILD, {
  felsblock: (e) => e.flag && SP && SP.flags[e.flag] ? null : stoff('x_felsblock', () => {
    const m = mal(46, 44, 11), P = ['#4c463e', '#6c6458', '#8c8272', '#aca08c', '#ccc2aa', '#e8e0ca']; vieleck(m, [[5, 40], [1, 26], [6, 12], [17, 3], [31, 4], [41, 13], [45, 28], [40, 41]], P[1]); vieleck(m, [[7, 36], [3, 25], [8, 12], [18, 4], [30, 5], [36, 14], [34, 30], [22, 38]], P[2]); vieleck(m, [[8, 26], [9, 13], [18, 5], [29, 6], [30, 16], [20, 26]], P[3]); vieleck(m, [[11, 17], [12, 12], [19, 6], [27, 7], [24, 14], [16, 19]], P[4]); vieleck(m, [[14, 12], [19, 7], [25, 7], [19, 12]], P[5]);
    m.li(30, 16, 36, 28, P[0]); m.li(36, 28, 33, 38, P[0]); m.li(9, 28, 16, 33, P[1]); m.li(16, 33, 15, 38, P[1]); for (let i = 0; i < 26; i++) m.re(6 + m.r() * 34, 10 + m.r() * 28, 1 + m.r() * 2, 1, P[i % 2 ? 1 : 4]); for (const [x, y] of [[4, 37], [9, 40], [35, 40], [40, 36]]) { m.el(x + 2, y, 4, 2, '#4f8a4a'); m.re(x, y - 2, 3, 1, '#7cc068'); }
    m.el(20, 21, 2, 2.4, P[0]); m.el(30, 21, 2, 2.4, P[0]); m.re(17, 17, 6, 1, P[0]); m.re(28, 17, 6, 1, P[0]); m.re(21, 28, 8, 1, P[0]); m.re(20, 27, 1, 1, P[0]); m.re(29, 27, 1, 1, P[0]); return umriss(m.c, '#26221e'); }),        // er schaut etwas stur
  steilwand: (e, k) => { const auf = !!(e.flag && SP && SP.flags[e.flag]); return stoff('x_steilwand' + auf, () => {
    const m = mal(36, 46, 5), P = ['#463e3a', '#665a50', '#867766', '#a69680', '#c6b69a', '#e6dcc2'];
    for (let y = 7; y < 44; y++) for (let x = 1; x < 35; x++) { const w = x + Math.sin(y / 5) * 1.6 + (rausch2(x, y, 9, 5) - 0.5) * 6, r = ((w % 11) + 11) % 11, t = r < 1.2 ? 0 : r < 3.4 ? 4 : r < 6.4 ? 3 : r < 9 ? 2 : 1, s = rausch2(x * 1.6, y, 6, 8) > 0.66 ? -1 : 0; m.re(x, y, 1, 1, P[Math.max(0, Math.min(5, t + s - (y > 38 ? 1 : 0)))]); }
    for (const [x, y, w] of [[4, 17, 9], [19, 14, 10], [10, 27, 11], [24, 30, 8], [3, 36, 8]]) { m.re(x, y, w, 1, P[5]); m.re(x, y + 1, w, 1, P[4]); m.re(x + 1, y + 2, w, 2, P[0]); }
    m.re(0, 3, 36, 4, '#2c6a38'); m.re(0, 1, 36, 2, '#7cc068'); m.re(0, 3, 36, 1, '#4f9a4e'); for (let i = 0; i < 12; i++) { const l = 2 + (i * 7) % 5; m.re(i * 3, 6, 2, l, '#2c6a38'); m.re(i * 3, 5, 1, l - 1, '#4f9a4e'); }
    if (auf) { for (const x of [12, 23]) { m.re(x, 0, 2, 44, '#e8c878'); m.re(x + 1, 0, 1, 44, '#a87c3c'); } for (let y = 5; y < 43; y += 6) { m.re(11, y, 15, 2, '#f0d890'); m.re(11, y + 2, 15, 1, '#8a6430'); } } return umriss(m.c, '#26201c'); }); },
});
// ---------- Zeichen verleihen ----------
const KUNST_NEU = {
  Schneise: 'Kreaturen mit Klauen oder Klingen durchtrennen jetzt Ranken.', Wuchtstoß: 'Starke und steinerne Kreaturen schieben jetzt Felsblöcke aus dem Weg.', Windritt: 'Wähl auf der Karte ein Dorf oder eine Stadt, die du kennst, und drück A. Dann fliegst du hin.',
  Leuchten: 'Kreaturen mit Licht, Glut oder Funken machen dunkle Orte heller. Ganz von selbst.', Schwimmritt: 'Stell dich an tiefes Wasser und drück A. Nicht jedes Wasser trägt, aber jedes ist nass.', Kletterzug: 'Steilwände sind ab jetzt nur noch eine Meinung.',
};
async function verleiheZeichen(flag, name) {         // setzt Flagge, Zeichen und Belohnung. Gibt es das Zeichen schon, passiert nichts
  if (SP.flags[flag]) return false; SP.flags[flag] = 1; if (!SP.zeichen.includes(name)) SP.zeichen.push(name); gib('goldsiegel', 3);
  const nr = ZEICHEN.findIndex(z => z.name === name), t0 = bildNr;
  await mitKulisse(() => {
    const t = Math.min(1, (bildNr - t0) / 40), b = abzeichenBild(Math.max(0, nr)), y = 62 - Math.sin(t * Math.PI / 2) * 6; ctx.fillStyle = 'rgba(12,10,24,' + (0.55 * t).toFixed(2) + ')'; ctx.fillRect(0, 0, 240, 160);
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 + bildNr / 160, l = (i % 2 ? 40 : 54) * t; ctx.fillStyle = 'rgba(255,226,140,' + (0.2 * t).toFixed(2) + ')'; ctx.beginPath(); ctx.moveTo(120, y); ctx.lineTo(120 + Math.cos(a - 0.1) * l, y + Math.sin(a - 0.1) * l); ctx.lineTo(120 + Math.cos(a + 0.1) * l, y + Math.sin(a + 0.1) * l); ctx.fill(); }
    ctx.imageSmoothingEnabled = false; ctx.drawImage(b, 120 - b.width * t, y - b.height * t, b.width * 2 * t, b.height * 2 * t); if (t >= 1) mt(name, 120, 12, { a: 'center', g: 10, fett: true, c: '#ffe08a' });
  }, async () => { await klaenge([67, 72, 76, 79, 84], 0.25, 'square', 7); await sag('Du erhältst das ' + name + ' und 3 Goldsiegel.'); });
  const n = SP.zeichen.length, g = WEGKUENSTE.find(q => q.ab === n); if (g) await sag('Neue Wegkunst: ' + g.name + '! ' + KUNST_NEU[g.name]);
  if (n === 7) await sag('Sieben Zeichen. Eins fehlt noch, und du weißt, dass du es holen wirst.'); if (n === 8) await sag('Das waren alle acht Zeichen. In Großwinden tagt der Rat der Hüter. Man hat dir einen Stuhl hingestellt.');
  return true;
}
