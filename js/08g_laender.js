'use strict';
// ===================================================================
// NACHHALL  -  Die vergessenen Laender: Anschluss an das Spiel. Eis, Felsbloecke, Steilwaende, Wasser, Landeplaetze, Laeden, Grenzschilder, Weltkarte
// Die Wegkuenste selbst stehen in js/06b_menue.js und js/08g_hallen.js. Hier werden sie nur gefragt: hatKunst, werKann, kunstFehlt.
// Angaben an der Karte: { wucht: 1 } und { kletter: 1 } als Marke, schwimm: true, landung: [x, y], keinFlug: true, % fuer Eis
// ===================================================================

// ---------- Kleine Helfer ----------
function kurzmeldung(text) { W.meldung = { text, t: 200 }; }        // Zeile am unteren Rand, die nichts anhaelt
function staub(x, y, n, farben, hub) {               // x, y in Feldern
  if (!W.blaetter) W.blaetter = []; for (let i = 0; i < n; i++) W.blaetter.push({ x: x * K2 + 6 + Math.random() * 20, y: y * K2 + 14 + Math.random() * 14, vx: (Math.random() - 0.5) * 2.4, vy: -(hub || 0.6) - Math.random() * 0.9, t: 16 + Math.random() * 16, c: farben[i % farben.length] });
}
const NEULAND = ['heide', 'frost', 'sand', 'asche'];     // region der vier Laender
const wegHier = (k, x, y) => (k.wege || []).find(w => w.x === x && w.y === y && !SP.flags[w.flag]);

// ---------- Felsbloecke und Steilwaende (k.wege): fest, bis die Wegkunst sie oeffnet, danach fuer immer frei ----------
{ const alt = frei; frei = function (x, y) { const k = W && W.karte; return k && k.wege && wegHier(k, x, y) ? false : alt(x, y); }; }
{ const alt = betreten; betreten = function (id, k) {
  if (k.wege && !k.wegeBild) { k.wegeBild = true; k.extras = k.extras || []; for (const w of k.wege) k.extras.push({ bild: w.art === 'wucht' ? 'felsblock' : 'kletterwand', x: w.x, y: w.y, mitte: 16, vor: w.art === 'wucht' ? 30 : -34, flag: w.flag }); k.neu = true; }
  if (k.wege) { const jetzt = k.wege.map(w => SP.flags[w.flag] ? 1 : 0).join(''); if (k.wegeStand !== jetzt) { k.wegeStand = jetzt; k.neu = true; } }
  alt(id, k);
}; }
Object.assign(EREIGNIS, {
  async wuchtfels(x, y) {                            // wie felsStoss, nur dass dahinter ein Weg liegt statt darunter eine Kleinigkeit
    const k = W.karte, w = wegHier(k, x, y); if (!w) return;
    const wer = hatKunst('Wuchtstoß') && werKann('Wuchtstoß'); if (!wer) return sag(kunstFehlt('Wuchtstoß') || 'Ein Felsblock. Er liegt genau da, wo du hinwillst, und das weiß er.');
    ton(34, 0.4, 'sawtooth', 0.08); ruettle(12, 0.02); W.staub = { x, y, t: 26 }; staub(x, y, 8, ['#d8ccb0', '#a89a80', '#f0e8d0'], 1); await pause(12);
    SP.flags[w.flag] = 1; k.neu = true; await pause(14); await sag('Rums! ' + wesenName(wer) + ' klopft sich den Staub ab. Der Block sieht von hinten auch nicht freundlicher aus. Der Weg bleibt frei.');
  },
  async kletterwand(x, y) {
    const k = W.karte, w = wegHier(k, x, y); if (!w) return;
    const wer = hatKunst('Kletterzug') && werKann('Kletterzug'); if (!wer) return sag(kunstFehlt('Kletterzug') || 'Eine Steilwand. Ganz oben winkt ein Grasbüschel. Du winkst zurück.');
    if (!(await frage('Soll ' + wesenName(wer) + ' dich hinaufziehen?'))) return;
    const s = W.s, d = s.dir, dx = DX[d], dy = DY[d]; for (let i = 0; i < 8; i++) { ton(50 + i * 3, 0.12, 'triangle', 0.06); await pause(5); }
    SP.flags[w.flag] = 1; k.neu = true; const drueben = frei(x + dx, y + dy) && !(k.tore || []).some(t => t[0] === x + dx && t[1] === y + dy) ? 2 : 1;
    for (let n = 0; n < drueben; n++) { s.vx = s.x; s.vy = s.y; s.x += dx; s.y += dy; for (let i = 1; i <= 20; i++) { s.px = (s.vx + dx * i / 20) * TS; s.py = (s.vy + dy * i / 20) * TS; s.schritt++; await pause(1); } }
    s.px = s.x * TS; s.py = s.y * TS; Object.assign(W.partner, { x: s.x, y: s.y, px: s.px, py: s.py }); ton(84, 0.25, 'triangle', 0.08);
    await sag('Geschafft! Das Seil bleibt hängen. ' + wesenName(wer) + ' tut so, als wäre das gar nicht hoch gewesen.');
  },
  // Im eigenen Laden (Karte kraemer_*) kauft er auch an und hat Saatgut, wie jeder Krämer. Am Stand verkauft er nur.
  // Wer etwas verkauft: fn 'laden' und dazu laden: ['item', ...], optional text (Begruessung)
  async laden(f) { if (/^kraemer_/.test(W.karte.id)) return EREIGNIS.kraemer(f); await handel((f.laden || ['heiltee']).filter(id => ITEMS[id]), f.name || 'Händler', f.text || 'Schau dich um. Anfassen ist erlaubt, Ablecken nicht.', 'Komm wieder, bevor alles weg ist.'); },
  // Grenzschilder der vergessenen Laender. Ein Land darf sie in seinem 08i ueberschreiben.
  async heideZu() { await sag('Ein Schild: „Ende der Karte. Dahinter ist nichts. Gezeichnet: niemand.“'); await sag('Das Nichts riecht nach frischem Brot. Darunter steht klein: „Eintritt ins Nichts nur mit Wimmelzeichen.“'); },
  async frostZu() { await sag('Ein vereistes Schild: „Hier ist kein Weg. Der Schnee gehört niemandem.“'); await sag('Jemand hat dazugekratzt: „Wer oben nicht stehen kann, rutscht unten weiter. Erst das Standzeichen, dann der Schnee.“'); },
  async sandZu() { await sag('Ein sandiges Schild: „Nichts zu sehen. Bitte weitersehen.“'); await sag('Dahinter flimmert es. Geh erst einmal ans Meer hinunter. Der Sand läuft nicht weg. Meistens.'); },
});
async function handel(waren, wer, hallo, tschuess) {    // Ladentisch: verkauft genau diese Dinge, in jeder Menge. Der Kraemer selbst steht in js/06c_gehege.js
  await rede(hallo, wer); const info = (id) => { kasten(0, 116, 240, 44); umbruch(ITEMS[id].text, 222).slice(0, 2).forEach((z, q) => tx(z, 9, 121 + q * 11)); tx('Im Beutel: ' + (SP.beutel[id] || 0), 9, 146, { g: 7, c: '#6a5a4a' }); };
  for (let i = 0; ;) {
    i = await wahl(waren.map(id => ({ text: ITEMS[id].name, rechts: ITEMS[id].preis + ' M' })).concat([{ text: 'Fertig' }]), { x: 96, y: 8, w: 140, start: i, titel: 'Geld: ' + SP.geld + ' M', info(n) { if (waren[n]) info(waren[n]); } }); if (i < 0 || i >= waren.length) break;
    const it = ITEMS[waren[i]], viel = Math.min(99, Math.floor(SP.geld / it.preis)); if (!viel) { await rede('Dafür reicht dein Geld nicht.', wer); continue; }
    const n = viel > 1 ? await mengenWahl(it.name, viel, it.preis, 'Kaufen') : 1; if (!n) continue; SP.geld -= it.preis * n; gib(waren[i], n); ton(84, 0.08, 'square', 0.05);
  }
  await rede(tschuess, wer);
}

// ---------- Eis: man gleitet, bis etwas im Weg steht oder ein anderer Boden kommt ----------
async function eisGleiten() {
  const s = W.s, d = [DX[s.dir], DY[s.dir]]; let n = 0;
  await schieben((x, y) => { if (kachel(x, y) !== '%') return null; if (n++ % 2 === 0) staub(x, y, 1, ['#ffffff', '#c8ecfa'], 0.2); return d; }, 79);
  if (n > 1) ton(kachel(s.x, s.y) === '%' ? 48 : 62, 0.1, 'triangle', 0.07); s.lief = bildNr;       // wer gleitet, ist im Schwung: die nächste Richtung gilt sofort
}
{ const alt = angekommen; angekommen = function () {
  const s = W.s, k = W.karte, c = kachel(s.x, s.y); alt(); if (c !== '%' || sperre || K || W.wechsel) return;
  if (kachel(s.x + DX[s.dir], s.y + DY[s.dir]) === undefined || !frei(s.x + DX[s.dir], s.y + DY[s.dir])) return;
  ereignis(eisGleiten).then(() => { if (W.karte === k && W.s === s && !sperre && !K && !W.wechsel) alt(); });       // am Ende zaehlt das Feld wie nach einem Schritt
}; }

// ---------- Schwimmritt: auf Karten mit schwimm: true. Wer dort auch Fische will, traegt sie in RITT ein ----------
{ const alt = ansprechen; ansprechen = function () {
  const s = W.s, k = W.karte, x = s.x + DX[s.dir], y = s.y + DY[s.dir], pos = x + ',' + y;
  if (k.schwimm && !RITT[k.id] && !W.ritt && kachel(x, y) === '~' && !figurBei(x, y) && !(k.taten || {})[pos] && !(k.strom || {})[pos]) return void ereignis(() => EREIGNIS.ritt());
  alt();
}; }

// ---------- Wuchtstoss: In den neuen Laendern bleibt ein Fels liegen, wenn er sonst eine Abkuerzung aufmachen wuerde ----------
{
  const teile = (k, roll) => { const war = new Set(), fest = (x, y) => { const c = (k.z[y] || [])[x]; return c === undefined || (FEST.includes(c) && !(roll && c === '^')); }; let n = 0;
    for (let y = 0; y < k.h; y++) for (let x = 0; x < k.w; x++) { if (fest(x, y) || war.has(x + ',' + y)) continue; const o = [[x, y]]; let g = 0; war.add(x + ',' + y); while (o.length) { const [a, b] = o.pop(); g++; for (const [c, d] of N4) { const p = (a + c) + ',' + (b + d); if (!fest(a + c, b + d) && !war.has(p)) { war.add(p); o.push([a + c, b + d]); } } } if (g > 16) n++; } return n; };
  for (const id in KARTEN) { const k = KARTEN[id]; if (NEULAND.includes(k.region) && !k.innen && !WUCHT_NICHT.includes(id) && k.z.some(r => r.includes('^')) && teile(k, true) < teile(k)) WUCHT_NICHT.push(id); }
}

// ---------- Windritt: Rasthaeuser kennt er von allein. Eine Karte im Freien darf mit landung einen Platz vorschlagen, mit keinFlug haelt sie den Wind fest ----------
{ const alt = landeplaetze; landeplaetze = function () {
  const L = alt().map(l => { const p = KARTEN[l[1]].landung; return p ? [l[0], l[1], p[0], p[1]] : l; });
  for (const id in KARTEN) {                         // und Orte ohne Rasthaus: mit landung, sonst in den neuen Laendern beim ersten Tor von Dorf und Stadt
    const k = KARTEN[id]; if (k.innen || !warIn(id) || L.some(l => l[1] === id)) continue; let p = k.landung;
    if (!p && NEULAND.includes(k.region) && ['dorf', 'stadt'].includes((KARTEN_ORTE[id] || [])[2])) { const t = k.tore.find(q => q[1] === 0 || q[1] === k.h - 1); if (t) p = [t[0], t[1] ? t[1] - 1 : 1]; }
    if (p) L.push([k.titel, id, p[0], p[1]]);
  } return L;
}; }
{ const alt = windritt; windritt = async function () { return W.karte.keinFlug && werKann('Windritt') ? sag('Etwas an diesem Ort hält den Wind fest. Geh ein Stück weiter weg.') : alt(); }; }

// ---------- Rasthaus: Wer in einem Haus mit eigenem Grundriss schlaeft, wacht dort auf, wo er stand ----------
{ const alt = EREIGNIS.rasthaus; EREIGNIS.rasthaus = async function (...a) { const k = W.karte, x = W.s.x, y = W.s.y; await alt(...a); if (SP.rast && SP.rast.karte === k.id && k.z.map(r => r.join('')).join() !== RAST_INNEN.join()) Object.assign(SP.rast, { x, y }); }; }

// ---------- Zeile am unteren Rand ----------
// Eingehängt erst, wenn alle Dateien geladen sind: So liegt sie über jeder Stimmung, auch über schweren Lidern im Mohn
document.addEventListener('DOMContentLoaded', () => { const alt = zeichneStimmung; zeichneStimmung = function (k, kx, ky, dunkel) {
  alt(k, kx, ky, dunkel);
  if (W.meldung && W.meldung.t > 0 && !UI.length) { const q = W.meldung; q.t--; const b = breite(q.text, 7) + 16, y = 140 + Math.max(0, 10 - q.t) * 2.4 + Math.max(0, q.t - 190) * 2.4; kasten(120 - b / 2, y, b, 16, { c: '#fff7e6' }); tx(q.text, 120, y + 4, { a: 'center', g: 7, c: '#3a2618' }); }
}; });
{ const alt = zeichneKarte; zeichneKarte = function (X, k, ...r) { if (k.innen && k.neu && k.teile && k.hatEis) k.teile = null; return alt(X, k, ...r); }; }      // Innenraeume malt das Spiel ganz neu, dann muss auch das Eis wieder darauf

// ---------- Bilder: Felsblock, Steilwand (das Eis malt js/08h_land_bild_a.js) ----------
Object.assign(EXTRA_BILD, {
  felsblock: (e) => e.flag && SP && SP.flags[e.flag] ? null : stoff('x_felsblock', () => {
    const m = mal(46, 44, 11), P = ['#4c463e', '#6c6458', '#8c8272', '#aca08c', '#ccc2aa', '#e8e0ca']; vieleck(m, [[5, 40], [1, 26], [6, 12], [17, 3], [31, 4], [41, 13], [45, 28], [40, 41]], P[1]); vieleck(m, [[7, 36], [3, 25], [8, 12], [18, 4], [30, 5], [36, 14], [34, 30], [22, 38]], P[2]); vieleck(m, [[8, 26], [9, 13], [18, 5], [29, 6], [30, 16], [20, 26]], P[3]); vieleck(m, [[11, 17], [12, 12], [19, 6], [27, 7], [24, 14], [16, 19]], P[4]); vieleck(m, [[14, 12], [19, 7], [25, 7], [19, 12]], P[5]);
    m.li(30, 16, 36, 28, P[0]); m.li(36, 28, 33, 38, P[0]); m.li(9, 28, 16, 33, P[1]); m.li(16, 33, 15, 38, P[1]); for (let i = 0; i < 26; i++) m.re(6 + m.r() * 34, 10 + m.r() * 28, 1 + m.r() * 2, 1, P[i % 2 ? 1 : 4]); for (const [x, y] of [[4, 37], [9, 40], [35, 40], [40, 36]]) { m.el(x + 2, y, 4, 2, '#4f8a4a'); m.re(x, y - 2, 3, 1, '#7cc068'); }
    m.el(20, 21, 2, 2.4, P[0]); m.el(30, 21, 2, 2.4, P[0]); m.re(17, 17, 6, 1, P[0]); m.re(28, 17, 6, 1, P[0]); m.re(21, 28, 8, 1, P[0]); m.re(20, 27, 1, 1, P[0]); m.re(29, 27, 1, 1, P[0]); return umriss(m.c, '#26221e'); }),        // er schaut etwas stur
  kletterwand: (e, k) => { if ((k || W.karte).region === 'frost') return EXTRA_BILD.steilwand(e, k); const auf = !!(e.flag && SP && SP.flags[e.flag]); return stoff('x_kletterwand' + auf, () => {
    const m = mal(36, 46, 5), P = ['#463e3a', '#665a50', '#867766', '#a69680', '#c6b69a', '#e6dcc2'];
    for (let y = 7; y < 44; y++) for (let x = 1; x < 35; x++) { const w = x + Math.sin(y / 5) * 1.6 + (rausch2(x, y, 9, 5) - 0.5) * 6, r = ((w % 11) + 11) % 11, t = r < 1.2 ? 0 : r < 3.4 ? 4 : r < 6.4 ? 3 : r < 9 ? 2 : 1, s = rausch2(x * 1.6, y, 6, 8) > 0.66 ? -1 : 0; m.re(x, y, 1, 1, P[Math.max(0, Math.min(5, t + s - (y > 38 ? 1 : 0)))]); }
    for (const [x, y, w] of [[4, 17, 9], [19, 14, 10], [10, 27, 11], [24, 30, 8], [3, 36, 8]]) { m.re(x, y, w, 1, P[5]); m.re(x, y + 1, w, 1, P[4]); m.re(x + 1, y + 2, w, 2, P[0]); }
    m.re(0, 3, 36, 4, '#2c6a38'); m.re(0, 1, 36, 2, '#7cc068'); m.re(0, 3, 36, 1, '#4f9a4e'); for (let i = 0; i < 12; i++) { const l = 2 + (i * 7) % 5; m.re(i * 3, 6, 2, l, '#2c6a38'); m.re(i * 3, 5, 1, l - 1, '#4f9a4e'); }
    if (auf) { for (const x of [12, 23]) { m.re(x, 0, 2, 44, '#e8c878'); m.re(x + 1, 0, 1, 44, '#a87c3c'); } for (let y = 5; y < 43; y += 6) { m.re(11, y, 15, 2, '#f0d890'); m.re(11, y + 2, 15, 1, '#8a6430'); } } return umriss(m.c, '#26201c'); }); },
});
// ---------- Abzeichen der vier Laender: bild: 'heide', 'frost', 'sand' oder 'asche' in ZEICHEN.push ----------
{
  const abzScheibe = (m, hell, mittel, dunkel, innen) => { m.el(14.5, 16, 13, 13.5, dunkel); m.el(14, 15.5, 12.4, 12.8, mittel); m.el(13.2, 14.6, 11, 11.4, hell); m.el(14.5, 16, 10.4, 10.8, innen); };
  const abz = (name, nr, fn) => { ABZEICHEN[name] = () => { const m = mal(30, 32, nr); fn(m); return umriss(m.c, '#2a1a20'); }; };
  abz('heide', 4, (m) => { // Boeen: vier Muehlenfluegel vor Kornhimmel
    abzScheibe(m, '#fff2b0', '#e0b048', '#94641e', '#5a9ec8'); m.re(5, 21, 19, 2, '#e8c050'); m.re(7, 23, 15, 2, '#c89830'); m.re(10, 25, 9, 1, '#a87820');
    for (const [a, b] of [[-0.35, -0.94], [0.94, -0.35], [0.35, 0.94], [-0.94, 0.35]]) { const q = [-b, a]; vieleck(m, [[14.5, 16], [14.5 + a * 10, 16 + b * 10], [14.5 + a * 10 + q[0] * 4.4, 16 + b * 10 + q[1] * 4.4], [14.5 + q[0] * 2.4 + a * 2, 16 + q[1] * 2.4 + b * 2]], '#fffaf0'); vieleck(m, [[14.5, 16], [14.5 + a * 10, 16 + b * 10], [14.5 + a * 9.6 + q[0] * 1.6, 16 + b * 9.6 + q[1] * 1.6]], '#c85a40'); } m.el(14.5, 16, 2.4, 2.4, '#6a4426'); m.el(14, 15.4, 1, 1, '#f0d090');
  });
  abz('frost', 5, (m) => { // Reif: Schneestern aus sechs Zacken
    const P = []; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, l = i % 2 ? 9.5 : 14.5; P.push([14.5 + Math.sin(a) * l, 16 - Math.cos(a) * l]); } vieleck(m, P, '#3f7eaa'); vieleck(m, P.map(([x, y]) => [14.5 + (x - 14.5) * 0.88, 16 + (y - 16) * 0.88]), '#a8dcf0'); m.el(14.5, 16, 7.6, 7.6, '#5aa6cc');
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, s = Math.sin(a), c = -Math.cos(a); m.li(14.5, 16, 14.5 + s * 11, 16 + c * 11, '#ffffff'); for (const v of [-1, 1]) m.li(14.5 + s * 6, 16 + c * 6, 14.5 + s * 8.4 - c * 2.6 * v, 16 + c * 8.4 + s * 2.6 * v, '#e8f8ff'); } m.el(14.5, 16, 2, 2, '#ffffff');
  });
  abz('sand', 6, (m) => { // Trug: Raute mit Auge und Spiegelbild
    vieleck(m, [[14.5, 1], [28, 16], [14.5, 31], [1, 16]], '#8a5418'); vieleck(m, [[14.5, 2.6], [26.6, 16], [14.5, 29.4], [2.4, 16]], '#ffdc8c'); vieleck(m, [[14.5, 5.4], [24, 16], [5, 16]], '#e88a4c'); vieleck(m, [[14.5, 26.6], [24, 16], [5, 16]], '#6a4a9c'); vieleck(m, [[6, 16], [14.5, 10.6], [23, 16], [14.5, 21.4]], '#fff6dc'); m.el(14.5, 16, 3.6, 3.8, '#2c9a94'); m.re(13.5, 13, 2, 6, '#141822'); m.re(12, 13, 1, 2, '#ffffff'); m.re(5, 16, 3, 1, '#fff6dc'); m.re(22, 16, 3, 1, '#fff6dc');
  });
  abz('asche', 7, (m) => { // Glut: Flamme auf Amboss
    abzScheibe(m, '#ffb070', '#c4502c', '#5a1c18', '#2a1c24'); vieleck(m, [[8, 20], [9, 13], [12, 15], [13, 6], [18, 12], [20, 10], [21.6, 20]], '#e8482c'); vieleck(m, [[10.4, 20], [11.4, 16], [13.4, 17], [14.6, 10], [18, 15.4], [19.4, 20]], '#ff9c3c'); vieleck(m, [[12.6, 20], [14.8, 14.6], [17.4, 20]], '#fff0a0'); m.re(7, 20, 16, 2, '#c8ccd8'); m.re(8, 22, 13, 1, '#7a8098'); m.re(12, 23, 6, 2, '#5c6278'); m.re(10, 25, 10, 1, '#8a90a8');
  });
}
// Die Hallen der Laender rufen das hier nach dem Sieg. Ist das Zeichen angemeldet, uebernimmt zeichenBekommen, sonst gibt es erst einmal nur die Siegel
async function verleiheZeichen(flag, name) {
  if (SP.flags[flag]) return false; gib('goldsiegel', 3); if (ZEICHEN.some(z => z.name === name)) { await zeichenBekommen(name, flag, '3 Goldsiegel', []); return true; }
  SP.flags[flag] = 1; await klaenge([67, 72, 76, 79, 84], 0.25, 'square', 7); await sag('Du erhältst 3 Goldsiegel.'); return true;
}

// ---------- Weltkarte: vier Biotope, vier Blaetter. Orte und Wege (KARTEN_ORTE, KARTEN_WEGE) traegt jedes Land in seiner js/08i_ selbst ein ----------
{ const alt = kartenZeichen; kartenZeichen = function (art) {
  const M = {
    stadt(m) { m.re(2, 15, 24, 9, '#b8a88c'); m.re(2, 15, 24, 1, '#ece0c4'); for (let x = 2; x < 26; x += 4) m.re(x, 13, 2, 2, '#d8c8a8'); m.re(12, 18, 5, 6, '#4a3020'); m.re(13, 17, 3, 1, '#4a3020'); for (const [x, y, w, f, g] of [[4, 8, 5, '#4a8ac0', '#7ab4e0'], [11, 4, 6, '#c85040', '#e87a5a'], [19, 7, 5, '#4a8a5a', '#7cc088']]) { m.re(x, y, w, 15 - y, '#f4e6c4'); m.re(x + w - 1, y, 1, 15 - y, '#c8b48c'); vieleck(m, [[x - 1, y], [x + w / 2, y - 6], [x + w + 1, y]], f); vieleck(m, [[x - 1, y], [x + w / 2, y - 6], [x + w / 2, y]], g); m.re(x + (w >> 1), y + 3, 1, 3, '#6a4426'); } m.re(14, 0, 1, 2, '#ffe080'); },
    heide(m) { m.el(14, 23, 12, 4, '#d8a83c'); m.el(12, 22, 8, 2, '#f4d470'); vieleck(m, [[10, 23], [12, 10], [17, 10], [19, 23]], '#f0e0bc'); m.re(16, 11, 2, 12, '#c8b088'); vieleck(m, [[10, 11], [14.5, 4], [19, 11]], '#a8542c'); for (const [a, b] of [[-9, -5], [9, 5], [5, -9], [-5, 9]]) { m.li(14, 11, 14 + a, 11 + b, '#6a4426'); m.re(14 + a - 1, 11 + b - 1, 3, 3, '#fff4d8'); } },
    frost(m) { vieleck(m, [[2, 25], [11, 5], [16, 15], [19, 10], [26, 25]], '#6a94b8'); vieleck(m, [[2, 25], [11, 5], [12, 14], [9, 25]], '#a8cce4'); vieleck(m, [[11, 5], [7.5, 13], [10, 12], [12, 14], [14.5, 12]], '#ffffff'); vieleck(m, [[19, 10], [17, 14.5], [19, 14], [21, 14.5]], '#ffffff'); m.re(3, 23, 22, 2, '#e8f4fc'); },
    sand(m) { m.el(20, 7, 4, 4, '#ffd868'); vieleck(m, [[1, 24], [10, 12], [17, 24]], '#f0b46c'); vieleck(m, [[10, 12], [17, 24], [11, 24]], '#c47c44'); vieleck(m, [[10, 24], [20, 15], [27, 24]], '#f8cc88'); vieleck(m, [[20, 15], [27, 24], [21, 24]], '#d89454'); },
    asche(m) { vieleck(m, [[1, 25], [10, 9], [18, 9], [27, 25]], '#4a3c48'); vieleck(m, [[1, 25], [10, 9], [12, 9], [9, 25]], '#75606c'); m.re(10, 8, 8, 2, '#ffb03c'); vieleck(m, [[13, 9], [16, 9], [17, 17], [14, 22], [13, 15]], '#f0602c'); m.el(13, 4, 4, 2.4, '#8a7c88'); m.el(17, 2.6, 3, 2, '#a89ca8'); },
  }[art]; return M ? stoff('kz' + art, () => { const m = mal(28, 28, 2); M(m); return umriss(m.c, '#3a2618'); }) : alt(art);
}; }
{
  const n = BLATT.length; BLATT.push(['Heide', 'lerchenweg'], ['Frost', 'schneepass'], ['Sand', 'duenenweg'], ['Asche', 'aschenstrand']);
  WELT.push(
    { name: 'Goldheide', blatt: n, art: 'heide', farbe: 'rgba(224,180,50,0.3)', schrift: '#8a5a14', weg: 'Nördlich von Lianenfurt endet die Karte. Der Weg nicht. Dafür brauchst du das Wimmelzeichen.' },
    { name: 'Frostkamm', blatt: n + 1, art: 'frost', farbe: 'rgba(120,180,230,0.34)', schrift: '#2a5a8a', weg: 'Hinter dem Gipfeldorf. Granita lässt nur durch, wer oben stehen kann.' },
    { name: 'Flimmersand', blatt: n + 2, art: 'sand', farbe: 'rgba(236,140,70,0.27)', schrift: '#a04a18', weg: 'Vom Klippenweg aus landeinwärts, wenn du das Meer gesehen hast.' },
    { name: 'Aschenland', blatt: n + 3, art: 'asche', farbe: 'rgba(90,60,64,0.32)', schrift: '#7a2a1c', weg: 'Weit draußen, wo das Meer raucht. Dorthin fährt erst ein Schiff, wenn alles erzählt ist.' });
}
// Der Ziel-Hinweis am oberen Rand: Ein Land mit eigenen Schritten (ZIELE.push({ region: 'heide', ... })) zeigt sie, wenn man dort ist
{ const alt = zielHier; zielHier = function () { const k = W.karte, r = k.region || (KARTEN[ortAussen(k.id)] || {}).region, L = NEULAND.includes(r) ? ZIELE.filter(z => z.region === r) : []; if (!L.length) return alt(); const s = schrittVon(L.find(schrittVon) || L[0]); return s ? satzVon(s) : ''; }; }

// ---------- Grosse Staedte: Speicher und Tempo ----------
// Kartenbilder sind gross (4 KB je Feld und Wasserbild). Deshalb zaehlt die Flaeche: Es bleibt fertig gemalt, was zusammen in den Platz passt, die letzten Orte zuerst.
const FELDER_MAX = 11000;                            // etwa 43 MB. Eine grosse Stadt mit Wasser braucht 7700, ihre Haeuser bleiben daneben liegen
function bildFelder(k) { const wasser = !k.innen && k.z.some(r => r.includes('~')); return k.w * k.h * (wasser ? 3 : 1) * (1 + Object.keys(k.bodenJe || {}).length); }
speicherSparen = function (id) { const n = FRISCH.indexOf(id); if (n >= 0) FRISCH.splice(n, 1); FRISCH.push(id); let summe = 0; for (let i = FRISCH.length - 1; i >= 0; i--) { summe += bildFelder(KARTEN[FRISCH[i]]); if (summe > FELDER_MAX && i < FRISCH.length - 1) { for (const alt of FRISCH.splice(0, i + 1)) bodenFrei(KARTEN[alt]); break; } } };
umfaerben = function (c, wahlTon) {                  // rechnet dasselbe wie in js/08_gebiete.js, nur mit weniger Umwegen
  const n = document.createElement('canvas'); n.width = c.width; n.height = c.height; const x = n.getContext('2d'); x.drawImage(c, 0, 0); const im = x.getImageData(0, 0, n.width, n.height), d = im.data, B = n.width;
  for (let i = 0, a = 0, y = 0; i < d.length; i += 4) {
    const h = a; if (++a === B) a = 0; const z = y; if (!a) y++; if (d[i + 3] < 10) continue; const r = d[i], g = d[i + 1], b = d[i + 2], P = wahlTon(r, g, b, h, z); if (!P) continue;
    const l = Math.min(3.999, Math.max(0, ((r * 0.3 + g * 0.55 + b * 0.15) / 255 - 0.1) * 5.4)), t = l | 0, f = l - t, u = P[t], v = P[t + 1]; d[i] = u[0] + (v[0] - u[0]) * f; d[i + 1] = u[1] + (v[1] - u[1]) * f; d[i + 2] = u[2] + (v[2] - u[2]) * f;
  }
  x.putImageData(im, 0, 0); return n;
};
