'use strict';
// ===================================================================
// NACHHALL  -  Karte und Aufgaben auf einem Blatt: links die Orte, rechts Ziel und Aufgaben oder die Moeglichkeiten am gewaehlten Ort.
// Dazu die Wege zwischen den Orten und draussen der kleine rote Pfeil zum naechsten Ausgang (SP.wegziel). Uebersicht: docs/karte.md
// Orte, Wege auf dem Blatt und Biotope stehen weiter in KARTEN_ORTE, KARTEN_WEGE, BLATT und WELT.
// ===================================================================

// ---------- Welche Wege offen sind ----------
// Warum ein Tor zu ist, nach dem Ereignis, das dort jemanden aufhaelt
const WEG_TOR = {
  waldhueter: 'Der Waldhüter in Blätterdach lässt dich erst mit dem Wimmelzeichen in den Nebel.', heideZu: 'Nördlich von Lianenfurt geht es erst mit dem Wimmelzeichen weiter.',
  treppenWaechter: 'Die Treppe am Schilfsee ist gesperrt. Erst muss das Moor seinen Frieden haben.', abstiegZu: 'Die Treppe im Gipfeldorf ist noch zu. Der Berg hat noch nicht gelacht.',
  wacheWurzelheim: 'Der Torwächter lässt dich erst mit einer Kreatur hinaus.', frostZu: 'Vom Gipfeldorf hoch in den Schnee darfst du erst mit dem Standzeichen.', sandZu: 'Der Weg in den Sand geht erst auf, wenn du das Meer gesehen hast.',
  schneckenwegZu: 'Das Tor zum Schneckenmoor ist zugeschleimt. Es geht nur von der anderen Seite auf.', quallenwegZu: 'Vor der Quallenbucht hängt eine Kette. Hinein geht es beim Leuchtturm.',
  heideRiegel: 'Das Gatter am Lerchenweg klemmt, solange der Wind nicht nach Hause findet.', frostRodelZu: 'Die Rodelbahn ist zu, bis oben jemand den Startschuss gibt.',
  frostTorZu: 'Im Gletschertor steht noch eine Wand aus Eis.', ascheKraterZu: 'Vor dem Krater steht noch eine Wand aus kalter Asche.', ascheTunnelZu: 'Der Tunnel ist zu. Die Winde dafür steht am Nordufer der Lavafurt.',
  fsSeilUnten: 'Zum Treibsand hängt noch kein Seil. Das lässt man von oben herunter.', fsSeilOben: 'Am Pflock im Treibsand ist das Seil noch aufgerollt.',
};
// Uebergaenge ohne Tor: [von, nach, Ereignis an der Stelle, offen?, was sonst fehlt]. Ohne Satz ist der Uebergang einfach nicht da, solange er zu ist. Geheime Orte gelten nur, wenn man schon dort war
const WEG_STEGE = [
  ['farnpfad', 'lichtung', 'bogen'], ['flussaue', 'grotte', 'spalt'], ['flussaue', 'geroell', 'brocken'], ['altried', 'nebelinsel', 'bootFahrt'], ['nebelinsel', 'altried', 'bootZurueck'], ['torfstich', 'stollen', 'schacht'], ['stelzenried', 'irrlichthain', 'zumHain'],
  ['terrassen', 'wolkenbank', 'wolkeRauf'], ['nebeltreppe', 'zwischenstufe', 'lukeRunter'], ['gipfel', 'gipfeldach', 'steilwand'], ['drehhof', 'archiv', 'lachgesicht', () => fl('lach3'), 'Der Gang hinter dem dritten lachenden Gesicht ist noch zu.'],
  ['pilzgarten', 'tanzhoehle', 'zurTanzhoehle'], ['tropfstein', 'kristallherz', 'zumHerz'], ['kristallhalle', 'wispersaal', 'steinmund'],
  ['schwarzersee', 'klippenweg', 'bootKueste', () => fl('tief_fertig'), 'Auf dem Schwarzen See fehlt noch der Wind. Ohne ihn fährt kein Kahn.'], ['klippenweg', 'schwarzersee', 'bootTief'],
  ['fundhafen', 'lianenfurt', 'ringboot'], ['fundhafen', 'schwarzersee', 'ringboot'], ['lianenfurt', 'fundhafen', 'ringboot', () => warIn('fundhafen')], ['lianenfurt', 'schwarzersee', 'ringboot', () => warIn('fundhafen')],
  ['fundhafen', 'mondbucht', 'zurMondbucht'], ['fundhafen', 'versunken', 'boje'], ['fundhafen', 'flascheninsel', 'ringboot'], ['flascheninsel', 'fundhafen', 'flascheZurueck'],
  ['fundhafen', 'aschenstrand', 'ascheSchiff', () => fl('ende'), 'Zum schwarzen Strand fährt erst ein Schiff, wenn alles erzählt ist.'], ['aschenstrand', 'fundhafen', 'ascheHeim'],
  ['mohnfelder', 'ernteglueck', '', () => false, 'Dorthin kommt man nur im Schlaf. Der lila Mohn hilft dabei.'], ['ernteglueck', 'mohnfelder', 'heideErwachen'], ['eisspiegel', 'nordlicht', 'frostLeiter'], ['glaswueste', 'sternenoase', 'fsUnsichtbar'],
  ['treibsand', 'sanduhr1', '', () => fl('fs_ballast'), 'Der Strudel im Treibsand wirft dich noch hinaus. Du bist ihm zu leicht.'], ['glutpass', 'phoenixnest', 'ascheAufwind'],
];
// Karten mit einem Raetsel zwischen den Ausgaengen: Karte: [Ausgaenge, die jeder fuer sich auf einer eigenen Seite liegen (alle uebrigen gehoeren zusammen), was man dort tut, Flagge, Satz solange sie fehlt].
// Ohne Flagge stellt sich das Raetsel wieder zurueck: Der Weg gilt als offen, sobald man auf beiden Seiten schon war, und dabei steht, was dort wieder zu tun ist. Der Pruefabschnitt MA rechnet die Liste nach
const WEG_RIEGEL = {
  dickichtweg: [['verwachsen'], '', 'schnitt_dickichtweg', 'Im Dickichtweg hängen Ranken davor. Da hilft nur die Schneise.'],
  drehhof: [['gipfel', 'spiegelhof'], 'Im Drehscheibenhof musst du wohl wieder drehen.'], unterfluss: [['schwarzersee'], 'Im Unterfluss trägt dich die Strömung hinüber.'],
  gezeiten: [['fundhafen'], 'Im Gezeitenbecken drehst du wieder an den Rädern.'], inselkette: [['leuchtturm'], 'Auf der Inselkette geht es durch die Splitter.'],
  schneckenmoor: [['tropfstein'], 'Im Schneckenmoor läufst du der Schnecke nach.'], quallenbucht: [['leuchtturm'], 'In der Quallenbucht hüpfst du von Qualle zu Qualle.'],
  alterkanal: [['scheuchenfeld'], 'Am Alten Kanal helfen vielleicht die Kurbeln.'], lavafurt: [['hammerglut'], 'An der Lavafurt springst du über die Trittsteine.'],
  krater1: [['krater2'], 'Im Kraterring hören die Säulen auf die Glutschalen.'], krater2: [['krater3'], 'Im Einsturz hören die Säulen auf die Glutschalen.'], krater3: [['krater4'], 'In der Säulenhalle helfen dir die Glutschalen.'],
};
const kartenGeheim = (id) => KARTEN_ORTE[id][2] === 'geheim' && !warIn(id);

function wegKanten(a) {                               // alle Ausgaenge einer Karte zu Orten der Weltkarte
  const L = [], k = KARTEN[a], dazu = (nach, offen, fehlt, ding) => {
    if (!KARTEN_ORTE[nach] || nach === a || kartenGeheim(nach)) return; const e = L.find(q => q.nach === nach), n = { nach, offen: !!offen, fehlt, ding }; if (!e) L.push(n); else if (offen && !e.offen) Object.assign(e, n); };
  for (const t of k.tore || []) { const nebel = k.nebel && t[2] === k.nebel.ziel && !fl(k.nebel.flag); dazu(t[2], (!t[5] || fl(t[5])) && !nebel, nebel ? 'Im Irrweg läufst du im Kreis, bis die drei Laternen brennen.' : WEG_TOR[t[6] || 'waldhueter'] || 'Da ist noch ein Tor zu.'); }
  for (const t of k.wasserTore || []) dazu(t[2], hatKunst('Schwimmritt'), 'Dorthin geht es nur auf dem Wasser, mit dem Schwimmritt.');
  for (const s of WEG_STEGE) if (s[0] === a && (!s[3] || s[3]() || s[4])) dazu(s[1], !s[3] || s[3](), s[4], s[2]); return L;
}
function wegStellen(k, e) {                           // die Felder, an denen es dort weitergeht
  if (k.sog && !(k.tore || []).some(t => t[2] === e.nach)) return Object.keys(k.sog).filter(p => k.sog[p] === 'mitte').slice(0, 1).map(p => p.split(',').map(Number));      // der Strudel im Treibsand
  if (e.ding === 'fsUnsichtbar') return (k.spiegel || []).filter(q => q[2] === 'tor').map(q => [q[0], q[1]]);
  if (e.ding) return Object.keys(k.taten || {}).filter(p => k.taten[p] === e.ding).map(p => p.split(',').map(Number)); return (k.tore || []).concat(k.wasserTore || []).filter(t => t[2] === e.nach).map(t => [t[0], t[1]]);
}
function wegBoden() {                                 // alles, was von hier aus gerade zu Fuss zu erreichen ist
  const k = W.karte, s = W.s, nass = W.ritt || (traegt(k) && hatKunst('Schwimmritt') && werKann('Schwimmritt')), rollt = !k.innen && !WUCHT_NICHT.includes(k.id) && hatKunst('Wuchtstoß') && werKann('Wuchtstoß'), da = new Set([s.x + ',' + s.y]), offen = [[s.x, s.y]];
  while (offen.length) { const [x, y] = offen.pop(); if ((x !== s.x || y !== s.y) && (k.tore || []).some(t => t[0] === x && t[1] === y)) continue; for (let d = 0; d < 4; d++) { const a = x + DX[d]; let b = y + DY[d], c = kachel(a, b); if (c === 'L') { if (d) continue; c = kachel(a, ++b); } if ((FEST.includes(c) && !(nass && c === '~') && !(rollt && c === '^')) || da.has(a + ',' + b)) continue; da.add(a + ',' + b); offen.push([a, b]); } } return da;
}
// Der kuerzeste Weg ueber die Karten. Zurueck kommt { pfad, fehlt, raetsel }: fehlt sagt, was unterwegs noch zu ist, raetsel ist die erste Karte, auf der man wieder etwas tun muss. Bekannte Orte gehen vor
function wegSuche(von, nach, boden) {
  const suche = (auchZu) => {
    const best = {}, offen = [{ id: von, vor: null, w: 0, pfad: [von], fehlt: null, raetsel: null }];
    while (offen.length) {
      offen.sort((a, b) => b.w - a.w); const z = offen.pop(), key = z.id + '|' + z.vor; if (z.id === nach) return z; if (best[key] !== undefined) continue; best[key] = 1; const g = WEG_RIEGEL[z.id], seite = (id) => g[0].indexOf(id);
      for (const e of wegKanten(z.id)) {
        if (z.pfad.includes(e.nach)) continue; let offenHier = e.offen, fehlt = e.fehlt, muehe = false, hin = true; if (!z.vor && boden) hin = wegStellen(W.karte, e).some(([x, y]) => boden.has(x + ',' + y) || N4.some(([a, b]) => boden.has((x + a) + ',' + (y + b))));
        const quer = g && (z.vor ? seite(z.vor) !== seite(e.nach) : boden ? !hin : false);
        // Ein Raetsel kostet so viel wie drei Karten, und zwar gleich viel, ob man davor steht oder erst hinkommt: sonst schickt der Pfeil einen zwischen zwei Karten hin und her
        if (quer && !(g[2] ? fl(g[2]) : warIn(e.nach) && (!z.vor || warIn(z.vor)))) { if (offenHier) fehlt = g[3] || (z.vor ? 'Unterwegs: ' + KARTEN[z.id].titel + '. Den Durchgang dort' : 'Den Durchgang hier') + ' musst du erst noch öffnen.'; offenHier = false; } else muehe = !hin || (quer && !g[2]);
        if (!offenHier && !auchZu) continue; offen.push({ id: e.nach, vor: z.id, w: z.w + 1 + (muehe ? 3 : 0) + (offenHier ? 0 : 60) + (e.nach === nach || warIn(e.nach) ? 0 : 20), pfad: z.pfad.concat(e.nach), fehlt: z.fehlt || (offenHier ? null : fehlt), raetsel: z.raetsel || (muehe && g ? z.id : null) });
      }
    } return null; };
  return suche(false) || suche(true);
}
const wegHilfe = (r) => r && r.raetsel ? WEG_RIEGEL[r.raetsel][1] : '';
const ortHier = () => ortAussen(W.karte.id) || 'wurzelheim';
function wegNach(id) { const da = ortHier(); return wegSuche(da, id, W.karte.id === da ? wegBoden() : null); }
function wegSchritt() {                               // wohin draussen der Pfeil zeigt: { x, y, nach, frei, hilfe }. frei: der Ausgang ist gerade zu Fuss zu erreichen, sonst sagt hilfe, was hier zu tun ist
  const z = SP.wegziel, k = W.karte; if (!z || !KARTEN_ORTE[z] || !KARTEN_ORTE[k.id] || k.id === z) return null; const b = wegBoden(), r = wegSuche(k.id, z, b); if (!r || r.fehlt) return null; const e = wegKanten(k.id).find(q => q.nach === r.pfad[1]), s = W.s;
  const L = wegStellen(k, e).map(([x, y]) => ({ x, y, nach: e.nach, frei: b.has(x + ',' + y) || N4.some(([a, c]) => b.has((x + a) + ',' + (y + c))) })), weit = (p) => Math.abs(p.x - s.x) + Math.abs(p.y - s.y) + (p.frei ? 0 : 500); if (!L.length) return null;
  const p = L.sort((a, c) => weit(a) - weit(c))[0]; if (!p.frei && r.raetsel === k.id) p.hilfe = wegHilfe(r); return p;
}
{ const alt = betreten; betreten = function (id, k) { alt(id, k); if (SP.wegziel === id) SP.wegziel = null; }; }
{ const alt = zeichneStimmung; zeichneStimmung = function (k, kx, ky, dunkel) {
  alt(k, kx, ky, dunkel); if (!SP.wegziel || UI.length || sperre || W.wechsel || W.titelT > 60) return; if (!W.weg || W.weg.ziel !== SP.wegziel || --W.weg.t <= 0) W.weg = { ziel: SP.wegziel, t: 90, p: wegSchritt() }; const p = W.weg.p; if (!p) return;
  if (p.hilfe && W.wegHilfe !== SP.wegziel && ![W.meldung, W.zeile].some(q => q && q.t > 0)) { W.wegHilfe = SP.wegziel; kurzmeldung(p.hilfe); }      // einmal je Karte, dann nur noch der blasse Pfeil
  p.da = Math.abs(p.x - W.s.x) + Math.abs(p.y - W.s.y) < 2; if (p.da) return;      // direkt vor dem Ausgang laege der Pfeil auf dem Gesicht
  let x = p.x * 16 + 8 - kx / 2, y = p.y * 16 + 8 - ky / 2, w; const nah = x > 7 && x < 233 && y > 7 && y < 153, h = Math.sin(bildNr / 13) * 1.5;
  if (nah) { w = p.y === 0 ? -Math.PI / 2 : p.x === 0 && k.w > 1 ? Math.PI : p.x === k.w - 1 ? 0 : Math.PI / 2; if (w === Math.PI / 2 && p.y !== k.h - 1) y -= 17; x += Math.cos(w) * h; y += Math.sin(w) * h; }
  else { w = Math.atan2(y - 80, x - 120); const q = Math.min(Math.abs((110 + h) / (Math.cos(w) || 1e-6)), Math.abs((68 + h) / (Math.sin(w) || 1e-6))); x = 120 + Math.cos(w) * q; y = 80 + Math.sin(w) * q; }
  const drauf = W.fig.some(f => Math.abs(f.px + 8 - kx / 2 - x) < 11 && y > f.py - 28 - ky / 2 && y < f.py + 20 - ky / 2);      // vor Leuten und ihren Zeichen wird er blass
  ctx.save(); ctx.globalAlpha = (p.frei ? 0.86 : 0.42) * (drauf ? 0.4 : 1); ctx.translate(x, y); ctx.rotate(w); ctx.lineJoin = 'round'; for (const [f, d] of [['#fff4dc', 2.6], ['#d8402e', 0]]) { ctx.fillStyle = ctx.strokeStyle = f; ctx.lineWidth = d || 0.1; ctx.beginPath(); ctx.moveTo(5.5, 0); ctx.lineTo(-3.5, -4.6); ctx.lineTo(-1.6, 0); ctx.lineTo(-3.5, 4.6); ctx.closePath(); if (d) ctx.stroke(); ctx.fill(); } ctx.restore();
}; }

// ---------- Was an einem Ort geht ----------
const kartenZahl = (n) => n === 1 ? 'eine Karte' : n + ' Karten';
function flugNach(id) {                               // { text, l, satz } oder { text, grund }
  const nein = (grund) => ({ text: 'Hinfliegen', grund }), w = werKann('Windritt'); if (!warIn(id)) return nein('Hier warst du noch nie. Der Wind trägt dich nur dorthin, wo du schon warst.');
  if (!hatKunst('Windritt')) return nein('Dafür brauchst du den Windritt. Den bekommst du mit dem Standzeichen.'); if (!w) return nein('Im Team ist gerade niemand, der fliegt. Du brauchst einen Vogel, eine Wolke oder einen Drachen mit Flügeln.');
  if (W.karte.innen) return nein('Hier drinnen ist die Decke im Weg. Geh erst vor die Tür.'); if (W.karte.keinFlug) return nein('Etwas an diesem Ort hält den Wind fest. Geh ein Stück weiter weg.'); const hier = ortHier(); if (id === hier) return nein('Du bist schon da.');
  const L = landeplaetze(), da = L.find(l => l[1] === id); if (da) return { text: 'Hinfliegen', l: da, satz: wesenName(w) + ' bringt dich hin.' };
  const weit = (r) => r && !r.fehlt ? r.pfad.length - 1 : 99; let b = null; for (const l of L) { const n = weit(wegSuche(l[1], id)); if (n < 99 && (!b || n < b.n)) b = { n, l }; } if (!b) return nein('Hier kann niemand landen, und vom nächsten Landeplatz kennst du keinen Weg.');
  if (b.l[1] === hier || weit(wegNach(id)) <= b.n) return nein('Hier kann niemand landen. Zu Fuß bist du schon so nah dran wie jeder Landeplatz.'); return { text: 'Zum Landeplatz', l: b.l, satz: 'Landeplatz: ' + KARTEN[b.l[1]].titel + '. Von dort noch ' + kartenZahl(b.n) + '.' };
}
function wegWahl(id) {
  const r = wegNach(id), hilfe = wegHilfe(r); if (SP.wegziel === id) return { text: 'Weg ausblenden', aus: true, hilfe, satz: hilfe || 'Auf der Karte rote Punkte, draußen ein roter Pfeil zum nächsten Ausgang.' };
  const hier = ortHier(), nein = (grund) => ({ text: 'Weg zeigen', grund }); if (id === hier) return nein(W.karte.id === id ? 'Du stehst schon hier.' : 'Du bist schon da. Nur noch zur Tür hinaus.');
  if (!r) return nein('Dorthin kennst du noch keinen Weg.'); if (r.fehlt) return nein(r.fehlt); const n = r.pfad.length - 2, e = r.pfad[1]; if (hilfe) return { text: 'Weg zeigen', hilfe, satz: 'Noch ' + kartenZahl(n + 1) + '. ' + hilfe };
  return { text: 'Weg zeigen', satz: n ? (warIn(e) ? 'Zuerst: ' + KARTEN[e].titel : 'Zuerst dorthin, wo du noch nie warst') + '. Dann noch ' + kartenZahl(n) + '.' : 'Gleich die nächste Karte.' };
}
function hierOffen(id) { const L = ZIELE.filter(z => z.da()).map(z => [z, schrittVon(z)]).filter(([, s]) => s && kartenPlatz(s.ort()) === id).map(([z]) => ({ stern: true, name: z.name })); for (const q of AUFGABEN) if (qStand(q) === 1 && kartenPlatz(qOrt(q)) === id) L.push({ name: q.name, fertig: q.fertig() }); return L; }
const neueAufgaben = () => { const n = {}; for (const q of AUFGABEN) if (!qStand(q) && q.ab() && warIn(q.geber[0])) { const o = kartenPlatz(q.geber[0]); if (o) n[o] = (n[o] || 0) + 1; } return n; };
function kartenPlatz(id) { const o = id && KARTEN[id] ? ortAussen(id) : null; return o && !kartenGeheim(o) ? o : null; }      // geheime Orte bleiben geheim

// ---------- Das Blatt ----------
// Die rechte Seite ist schmal: ein Wort, das allein zu breit ist, wird an seiner Fuge getrennt. Der Pruefabschnitt MA misst jeden Text
const kartenZeilen = (t, w, g) => umbruch(String(t).split(' ').map(q => breite(q, g) > w ? q.replace(/^(\S*?(?:Geschichten|Muschel|Pantoffel))(?=[a-zäöü]{4})/, '$1- ') : q).join(' '), w, g);
// Rechts liegt immer eine von sechs Seiten: liste (Ziel und Aufgaben), neu, erledigt, text (eine Aufgabe), ort (Moeglichkeiten, auf der Welt das Biotop), info (was es dort gibt)
async function kartenMenue() { const l = await kartenBlattMenue(); if (l) await windFlug(l); }
// Solange das Blatt offen ist, ruecken im Querformat Bild und Knoepfe auseinander (body.blattoffen in index.html), damit nichts auf den Aufgaben liegt
const blattPlatz = (an) => { document.body.classList.toggle('blattoffen', an); groesse(); };
function kartenBlattMenue() {
  const B = SP.besucht = SP.besucht || {}; if (SP.flags.starter) B.wurzelheim = 1; if (SP.flags.zeichen1) for (const n of ['farnpfad', 'lianenfurt', 'dickichtweg', 'blaetterdach']) B[n] = 1;
  const ids = Object.keys(KARTEN_ORTE), hier = ortHier(), da = [], T = [-1].concat(BLATT.map((b, n) => n)), TB = Math.min(46, Math.floor(196 / T.length) - 2), TX = (q) => 40 + q * (TB + 2), X = 166, BREIT = 67; let blatt = kartenBlatt(hier), i = 0;
  const kennt = (w) => biotopOrte(w).some(id => B[id]), VOLL = WELT.length > 7, WP = WELT.map((w, n) => { const a = -Math.PI / 2 + n * Math.PI * 2 / WELT.length; return [81 + Math.cos(a) * (VOLL ? 55 : 49), 86 + Math.sin(a) * (VOLL ? 49 : 44)]; });
  const baue = () => { da.length = 0; if (blatt < 0) { da.push(...WELT); i = Math.max(0, WELT.indexOf(biotopVon(hier))); return; } da.push(...ids.filter(q => kartenBlatt(q) === blatt && (B[q] || KARTEN_ORTE[q][2] !== 'geheim'))); i = da.indexOf(hier); if (i < 0) i = Math.max(0, da.indexOf(BLATT[blatt][1])); };
  const ort = (n) => blatt < 0 ? WP[n] : KARTEN_ORTE[da[n]]; baue();
  // seite: was rechts liegt. fokus: wo die Tasten wirken (rechts, karte, reiter). r: Zeile oder Knopf rechts.
  // Steht der Fokus auf der Karte, liegen rechts immer die Moeglichkeiten am Ort. B fuehrt zurueck zu den Aufgaben, noch einmal B schliesst
  let seite = 'liste', fokus = 'rechts', r = 0, merkR = 0, vonSeite = 'liste', thema = null, teil = 0, vonRechts = false, hinweis = null, wahlen = [], route = null, ziele = [], zeilen = [];
  const piep = () => ton(76, 0.03, 'square', 0.03), rechne = () => { const w = SP.wegziel && KARTEN_ORTE[SP.wegziel] ? wegNach(SP.wegziel) : null; route = w && !w.fehlt ? w.pfad : null; ziele = typeof zielOrte === 'function' ? zielOrte() : []; }; rechne();
  const wo = (q) => kartenPlatz(q.z ? (schrittVon(q.z) || { ort: () => null }).ort() : q.q ? qOrt(q.q) : q.ort);
  // Wie ein Ort heißt, weiß man auch ungesehen, wenn ihn das Ziel oder eine angenommene Aufgabe beim Namen nennt
  const genannt = (id) => !!id && [...ZIELE.filter(z => z.da()).map(schrittVon).filter(Boolean).map(s => [() => s.ort(), () => satzVon(s)]), ...AUFGABEN.filter(q => qStand(q) === 1).map(q => [() => qOrt(q), () => qText(q)])].some(([o, t]) => kartenPlatz(o()) === id && t().includes(KARTEN[id].titel));
  const kopfZeilen = (z) => { if (!z.Z) { const L = z.Z = kartenZeilen(satzVon(schrittVon(z.z)), BREIT, 7); if (L.length > 6) { L.length = 5; while (breite(L[4] + ' ...', 7) > BREIT) L[4] = L[4].replace(/ ?[^ ]*$/, ''); L[4] += ' ...'; } } return z.Z; };      // das Ziel bis sechs Zeilen ganz, sonst fünf: Antippen zeigt den Rest
  const baueListe = () => {
    zeilen = []; if (seite === 'neu') { const n = neueAufgaben(); for (const id in n) zeilen.push({ art: 'neuort', ort: id, name: KARTEN[id].titel, zahl: n[id] }); return; } if (seite === 'erledigt') { for (const q of AUFGABEN) if (qStand(q) === 2) zeilen.push({ art: 'aufgabe', q, name: q.name }); return; }
    const satz = zielHier(), Z = ZIELE.filter(z => z.da() && schrittVon(z)), vorn = Z.find(z => satz && satzVon(schrittVon(z)) === satz) || Z[0], F = AUFGABEN.filter(q => qStand(q) === 1), v = verfolgteAufgabe(); if (vorn) zeilen.push({ art: 'ziel', z: vorn, name: vorn.name, kopf: true });
    if (SP.wegziel && route) zeilen.push({ art: 'weg', ort: SP.wegziel, name: 'Dein Weg' }); if (v) zeilen.push({ art: 'aufgabe', q: v, name: v.name }); for (const q of F) if (q !== v) zeilen.push({ art: 'aufgabe', q, name: q.name }); for (const z of Z) if (z !== vorn) zeilen.push({ art: 'ziel', z, name: z.name });
    const n = Object.keys(neueAufgaben()).length, e = AUFGABEN.filter(q => qStand(q) === 2).length; if (n) zeilen.push({ art: 'zu', nach: 'neu', name: 'Neue Aufgaben', unter: n === 1 ? 'an einem Ort' : 'an ' + n + ' Orten' }); if (e) zeilen.push({ art: 'zu', nach: 'erledigt', name: 'Erledigt', unter: e + ' von ' + AUFGABEN.length });
  }; baueListe();
  // Zeilen auf Blaetter verteilen: [Zeile, y, Hoehe]
  const H = 16.5, seiten = () => { const S = [[]]; let y = seite === 'liste' ? 16.5 : 29; zeilen.forEach((z, n) => { z.L = z.L || kartenZeilen(z.name, 61, 7); const h = z.kopf ? 21 + 9 * Math.max(3, kopfZeilen(z).length) : H + (z.L.length - 1) * 8; if (y + h > 142.5) { S.push([]); y = seite === 'liste' ? 16.5 : 29; } S[S.length - 1].push([z, y, h, n]); y += h; }); return S; }, seiteVon = () => Math.max(0, seiten().findIndex(s => s.some(q => q[3] === r)));
  const zurListe = () => { const von = seite; seite = von === 'text' ? vonSeite : 'liste'; hinweis = null; baueListe(); r = von === 'text' ? Math.min(merkR, Math.max(0, zeilen.length - 1)) : 0; fokus = 'rechts'; };
  const zeigeOrt = () => { seite = 'ort'; hinweis = null; teil = 0; if (blatt < 0) { wahlen = [{ text: 'Blatt öffnen', tut: 'blatt' }, { text: 'Zurück', tut: 'zurueck' }]; r = 0; return; } const id = da[i]; if (!id) return zurListe(); const f = flugNach(id), w = wegWahl(id); wahlen = [Object.assign(f, { tut: 'flug' }), Object.assign(w, { tut: 'weg' })]; if (B[id]) wahlen.push({ text: 'Was gibt es hier', tut: 'info', satz: hierSatz(id) }); wahlen.push({ text: 'Zurück', tut: 'zurueck', satz: 'Zurück zu Ziel und Aufgaben.' }); r = Math.max(0, wahlen.findIndex(q => !q.grund)); };
  const hierSatz = (id) => { const k = KARTEN[id], A = k.wesen ? [...new Set(k.wesen.arten.map(a => a[0]))] : [], n = hierOffen(id).length; return (A.length ? 'Wesen: ' + A.filter(q => SP.gebunden[wesenNr(q)]).length + ' von ' + A.length + ' gebunden. ' : 'Häuser und Leute. ') + (n ? n === 1 ? 'Hier ist etwas zu tun.' : 'Hier sind ' + n + ' Dinge zu tun.' : ''); };
  const springe = (id) => { if (!id) return false; blatt = kartenBlatt(id); baue(); const n = da.indexOf(id); if (n < 0) return false; i = n; return true; };
  const aufKarte = () => { fokus = 'karte'; if (seite !== 'ort') zeigeOrt(); }, blaettern = (n) => { blatt = n; baue(); if (seite === 'ort' || seite === 'info' || seite === 'text') { seite = 'liste'; baueListe(); r = 0; } klick(); };
  const oeffne = (z) => { klick(); if (!z) return; if (z.art === 'zu') { seite = z.nach; r = 0; baueListe(); return; } if (z.art === 'weg' || z.art === 'neuort') { springe(z.ort); fokus = 'rechts'; return zeigeOrt(); } vonSeite = seite; merkR = zeilen.indexOf(z); thema = z; teil = 0; seite = 'text'; r = 0; springe(wo(z)); };
  const tu = (f, w) => {
    if (!w) return; klick(); if (w.tut === 'zurueck') return zurListe(); if (w.tut === 'blatt') { blaettern(WELT[i].blatt); return aufKarte(); } if (w.grund) { hinweis = w.grund; return ton(50, 0.12, 'triangle', 0.05); }
    if (w.tut === 'flug') return f.fertig(w.l); if (w.tut === 'info') { seite = 'info'; teil = 0; return; } const id = da[i], an = !w.aus; SP.wegziel = an ? id : null; rechne(); zeigeOrt(); r = 1; hinweis = an ? 'Gemerkt! ' + (w.hilfe || 'Draußen zeigt dir ein roter Pfeil den nächsten Ausgang.') : 'Gut. Du findest das schon.'; if (an) ton(79, 0.15, 'square', 0.05);
  };
  const knoepfe = () => { const q = thema.q, L = []; if (kartenPlatz(wo(thema))) L.push({ x: 163, w: 37, text: 'Zum Ort', tut() { fokus = 'rechts'; springe(wo(thema)); zeigeOrt(); } }); if (q && qStand(q) === 1) L.push({ x: 201.5, w: 18, stern: SP.flags.verfolgt === q.id, tut() { SP.flags.verfolgt = SP.flags.verfolgt === q.id ? 0 : q.id; ton(79, 0.1, 'square', 0.05); rechne(); } }); L.push({ x: 221, w: 15, text: '◄', tut: zurListe }); return L; };
  const infoTeile = () => { const k = KARTEN[da[i]], h = (k.tore || []).map(t => KARTEN[t[2]].titel).filter((t, q, l) => !KARTEN_ORTE[k.tore[q][2]] && l.indexOf(t) === q), L = hierOffen(da[i]), n = neueAufgaben()[da[i]] || 0, Z = []; if (h.length) { Z.push(['kopf', 'Hier gibt es']); h.forEach(t => kartenZeilen(t, BREIT, 7).forEach((q, k) => Z.push(['haus', (k && breite('  ' + q, 7) <= BREIT ? '  ' : '') + q]))); } if (L.length || n) { Z.push(['kopf', 'Zu tun']); L.forEach(q => kartenZeilen(q.name, 61, 7).forEach((t, k) => Z.push([k ? 'mehr' : q.stern ? 'stern' : q.fertig ? 'fertig' : 'offen', t]))); if (n) kartenZeilen(n === 1 ? 'Neue Aufgabe' : n + ' neue Aufgaben', 61, 7).forEach((t, k) => Z.push([k ? 'mehr' : 'neu', t])); } const S = []; if (k.wesen) S.push('wesen'); while (Z.length) { const z = Z.splice(0, 9); if (Z.length && z[8][0] === 'kopf') Z.unshift(z.pop()); S.push(z); } return S.length ? S : [[['haus', 'Weg und Wetter.']]]; };
  const textTeile = () => { const q = thema.q, s = thema.z && schrittVon(thema.z), weg = q && qStand(q) === 2, L = [], P = (t, g, c) => { for (const z of kartenZeilen(t, BREIT, g)) L.push([z, g, c]); }; if (thema.z) P(s ? satzVon(s) : thema.z.fertig, 7, s ? TINTE : '#3a7a3a'); else { if (weg) P('Erledigt. ' + (q.geheim ? 'Dabei hast du einen Ort gefunden, der auf keiner Karte stand: ' + KARTEN[q.geheim].titel + '.' : 'Gut gemacht.'), 7, '#3a7a3a'); else { if (q.fertig() && !q.dinge) P('Geschafft! Geh zurück und erzähl davon.', 7, '#3a7a3a'); P(qText(q), 7, TINTE); } P('Lohn: ' + lohnText(q).replace(/(\d) /g, '$1\u00a0'), 6, TINTE2); } const y0 = thema.kopfHoehe || 40, je = Math.floor(((thema.q && qStand(thema.q) === 1 ? 131.5 : 139) - y0) / 9.3), S = []; while (L.length) S.push(L.splice(0, je)); return S.length ? S : [[]]; };
  // ---------- Malen ----------
  const wolke = (cx, cy, rx, ry, f) => { ctx.fillStyle = f; for (let j = -ry; j < ry; j++) { const hw = Math.sqrt(1 - ((j + 0.5) / ry) ** 2) * rx + Math.sin(j * 0.9) * 2; ctx.fillRect(cx - hw, cy + j, hw * 2, 1); } };
  const punkte = (p, q, f, g, lauf) => { const n = Math.round(Math.hypot(p[0] - q[0], p[1] - q[1]) / 4); ctx.fillStyle = f; for (let k = 1; k < n; k++) { const v = lauf && (k * 3 - (bildNr >> 2) % 9 + 9) % 9 < 3 ? 0.5 : 0; ctx.fillRect(Math.round((p[0] + (q[0] - p[0]) * k / n) * 2) / 2 - v, Math.round((p[1] + (q[1] - p[1]) * k / n) * 2) / 2 - v, (g || 1.5) + 2 * v, (g || 1.5) + 2 * v); } };
  const fahne = (x, y) => { if ((bildNr >> 4) % 2) { ctx.fillStyle = '#2a1a16'; ctx.fillRect(x - 2.5, y - 16, 5, 5); ctx.fillStyle = '#e8483a'; ctx.fillRect(x - 2, y - 15.5, 4, 4); ctx.fillRect(x - 1, y - 11.5, 2, 2); } };
  const sternBild = () => stoff('zielstern', () => { const m = mal(18, 18, 1); vieleck(m, [[9, 0], [11, 6], [18, 7], [13, 11], [14, 18], [9, 14], [4, 18], [5, 11], [0, 7], [7, 6]], '#ffd04a'); return umriss(m.c, '#5a3410'); }), stern = (x, y) => mb(sternBild(), x + 2, y - 14 - Math.abs(Math.sin(bildNr / 16)) * 2), kleinStern = (x, y, blass) => { const c = sternBild(); ctx.globalAlpha = blass ? 0.35 : 1; ctx.drawImage(c, x, y, 7, 7); ctx.globalAlpha = 1; };
  const wimpel = (x, y) => { ctx.fillStyle = '#4a2a18'; ctx.fillRect(x, y, 1, 8); ctx.fillStyle = '#d8402e'; ctx.beginPath(); ctx.moveTo(x + 1, y); ctx.lineTo(x + 6.5, y + 2.2); ctx.lineTo(x + 1, y + 4.4); ctx.fill(); };
  const brett = (x, y, w, h, t, an, matt, n) => { mb(holzTafel(w * 2, h * 2, an, n), x, y); if (t) mt(t, x + w / 2, y + h / 2 - 5, { a: 'center', g: 7, c: matt ? '#a88c6c' : an ? '#fff6d8' : '#e4caa2' }); if (an && fokus === 'rechts') goldRahmen(x - 0.5, y - 0.5, w + 1, h + 1); };
  const marke = (z, x, y) => { if (z.art === 'ziel') return kleinStern(x, y); if (z.art === 'weg') return wimpel(x + 0.5, y); if (z.art === 'zu' || z.art === 'neuort') return tx(z.nach === 'erledigt' ? '✓' : '?', x + 3, y - 1, { a: 'center', g: 7, fett: true, c: z.nach === 'erledigt' ? '#3a7a3a' : '#b0702e' }); if (SP.flags.verfolgt === z.q.id && qStand(z.q) === 1) return kleinStern(x, y); ctx.fillStyle = '#6a4426'; ctx.fillRect(x + 1, y + 1.5, 5, 5); ctx.fillStyle = qStand(z.q) === 2 ? '#5aa050' : z.q.fertig() ? '#7ae068' : '#e8d8b0'; ctx.fillRect(x + 1.5, y + 2, 4, 4); };
  const ortZeile = (z) => { if (z.unter) return [z.unter, false]; if (z.zahl) return [z.zahl === 1 ? 'eine neue Aufgabe' : z.zahl + ' neue Aufgaben', kartenBlatt(z.ort) === blatt]; if (z.q && qStand(z.q) === 2) return [KARTEN[z.q.geber[0]].titel, false]; const id = wo(z); if (!id) return [z.q && !qOrt(z.q) ? 'kein fester Ort' : 'Ort unbekannt', false]; const b = kartenBlatt(id), t = B[id] || genannt(id) ? KARTEN[id].titel : '? ? ?'; const lang = BLATT[b][0] + ': ' + t; return b === blatt ? [t, true] : [breite(lang, 6) > 61 ? t : lang, false]; };       // passt das Land nicht davor, steht der Ort allein: er ist wichtiger, und beim Antippen zeigt die Karte das Land
  const maleListe = () => {
    const S = seiten(), n = seiteVon(); if (seite !== 'liste') { tx(seite === 'neu' ? 'Neue Aufgaben' : 'Erledigt', X, 15, { fett: true, c: TINTE }); strich(X, 26, BREIT); }
    for (const [z, y, h, m] of S[n]) {
      const an = m === r && fokus === 'rechts'; if (an) { ctx.fillStyle = 'rgba(216,150,60,0.4)'; ctx.fillRect(163, y - (z.kopf ? 1.5 : 0.5), 73, h - 1); goldRahmen(162.5, y - (z.kopf ? 2 : 1), 74, h + (z.kopf ? 0.5 : 0)); } const [t, hierBlatt] = ortZeile(z);
      if (z.kopf) { marke(z, 164, y); tx('Dein Ziel', 173, y, { g: 6, c: '#b0402e' }); const L = kopfZeilen(z), u = y + h - 48; L.forEach((q, k) => tx(q, X, y + 8 + k * 9, { g: 7, c: TINTE })); if (hierBlatt) { ctx.fillStyle = '#d8402e'; ctx.fillRect(X, u + 39, 2.5, 2.5); } tx(passend(t, BREIT - 5, 6), X + (hierBlatt ? 5 : 0), u + 36, { g: 6, c: hierBlatt ? '#8a4a2a' : '#94785c' }); if (!an) strich(X, u + 45.5, BREIT); continue; }
      marke(z, 164, y + 0.5); z.L.forEach((q, k) => tx(q, 173, y - 0.5 + k * 8, { g: 7, c: TINTE })); const u = y + (z.L.length - 1) * 8; if (hierBlatt) { ctx.fillStyle = '#d8402e'; ctx.fillRect(173, u + 10, 2.5, 2.5); } tx(passend(t, hierBlatt ? 56 : 61, 6), hierBlatt ? 178 : 173, u + 7, { g: 6, c: hierBlatt ? '#8a4a2a' : '#94785c' });
    }
    if (!zeilen.length || (seite === 'liste' && !zeilen.some(z => z.art !== 'zu'))) kartenZeilen(seite === 'neu' ? 'An den Orten, die du kennst, braucht gerade niemand Hilfe.' : seite === 'erledigt' ? 'Noch nichts erledigt.' : 'Gerade ist nichts offen. Genieß es.', BREIT, 7).forEach((t, k) => tx(t, X, 60 + k * 9.5, { g: 7, c: TINTE2 }));
    if (S.length > 1) { tx('◄', 167, 144.5, { g: 7, c: n ? '#b0402e' : '#c8ac84' }); tx((n + 1) + ' von ' + S.length, 199.5, 145, { a: 'center', g: 6, c: TINTE2 }); tx('►', 232, 144.5, { a: 'right', g: 7, c: n < S.length - 1 ? '#b0402e' : '#c8ac84' }); } if (seite !== 'liste') tx('◄', 234, 15, { a: 'right', g: 7, c: '#b0402e' });
  };
  const titelZeilen = (t) => { const G = [8, 7.5, 7, 6.5].find(g => breite(t, g) <= BREIT) || 6.5, N = kartenZeilen(t, BREIT, G), zwei = N.length > 1; N.slice(0, 3).forEach((z, q) => tx(z, X, (zwei ? 14 : 16) + q * 8, { g: G, fett: true, c: TINTE })); return N.length; };
  const maleOrt = () => {
    if (blatt < 0) return maleBiotop(); const id = da[i], k = KARTEN[id]; if (!k) return; let y = 41;
    if (!B[id]) { const w = biotopVon(id); if (genannt(id)) { const n = titelZeilen(k.titel); tx('Noch nie dort', X, n > 1 ? 30.5 : 28, { g: 6, c: TINTE2 }); strich(X, 38.5, BREIT); } else { tx(kennt(w) ? 'Unbekannt' : w.name, X, 16, { fett: true, c: TINTE }); strich(X, 27, BREIT); y = 30; } } else { const n = titelZeilen(k.titel); tx(id === hier ? 'Du bist hier' : biotopVon(id).name, X, n > 1 ? 30.5 : 28, { g: 6, c: id === hier ? '#b83a2c' : TINTE2 }); strich(X, 38.5, BREIT); }
    wahlen.forEach((w, q) => { brett(163, y, 73, 14.5, w.text, q === r, w.grund, q + 3); y += 15.5; }); const w = biotopVon(id), s = wahlen[r] || {}, t = hinweis || (!B[id] ? (kennt(w) ? 'Hier warst du noch nicht. ' + (KARTEN_HINWEIS[id] || 'Ein Weg führt hin.') : w.weg) : s.grund || s.satz || ''); const G = [7, 6.5, 6].find(g => kartenZeilen(t, BREIT, g).length * (g + 2.2) <= 156 - y) || 6; kartenZeilen(t, BREIT, G).slice(0, Math.floor((156 - y) / (G + 2.2))).forEach((z, q) => tx(z, X, y + 0.5 + q * (G + 2.2), { g: G, c: hinweis ? TINTE : TINTE2 }));      // ein langer Hinweis wird kleiner, nie abgeschnitten
  };
  const maleBiotop = () => {
    const w = WELT[i], O = biotopOrte(w), O2 = O.filter(id => KARTEN_ORTE[id][2] !== 'geheim'), G = O.filter(id => KARTEN_ORTE[id][2] === 'geheim' && B[id]).length; tx(w.name, X, 16, { fett: true, c: TINTE }); if (w === biotopVon(hier)) tx('Du bist hier', X, 27, { g: 6, c: '#b83a2c' }); strich(X, 36, BREIT);
    if (!kennt(w)) { tx('Noch nicht entdeckt', X, 39, { g: 6, c: TINTE2 }); kartenZeilen(w.weg, BREIT, 7).forEach((t, q) => tx(t, X, 49 + q * 9.5, { g: 7, c: TINTE })); } else {
      const A = [...new Set(O.flatMap(id => KARTEN[id].wesen ? KARTEN[id].wesen.arten.map(a => a[0]) : []))]; [['Orte', O2.filter(id => B[id]).length + ' von ' + O2.length], ['Geheimes', String(G)], ['Gebunden', A.filter(n => SP.gebunden[wesenNr(n)]).length + ' von ' + A.length]].forEach((z, q) => { tx(z[0], X, 38 + q * 10, { g: 7, c: TINTE2 }); tx(z[1], X + BREIT, 38 + q * 10, { g: 7, a: 'right', c: TINTE }); });
      tx('Dörfer und Städte', X, 70, { g: 6, c: TINTE2 }); O2.filter(id => ['dorf', 'stadt'].includes(KARTEN_ORTE[id][2])).slice(0, 4).forEach((id, q) => tx(B[id] ? passend(KARTEN[id].titel, BREIT, 7) : '? ? ?', X, 78 + q * 9.5, { g: 7, c: B[id] ? TINTE : TINTE2 })); }
    wahlen.forEach((w, q) => brett(163, 124.5 + q * 15.5, 73, 14.5, w.text, q === r, false, q + 3));
  };
  const maleText = () => {
    const G = [8, 7.5, 7].find(g => kartenZeilen(thema.name, BREIT, g).length < 3) || 7, N = kartenZeilen(thema.name, BREIT, G).slice(0, 3); let y = 14; N.forEach(t => { tx(t, X, y, { g: G, fett: true, c: TINTE }); y += 9; }); for (const t of thema.q ? kartenZeilen(geberName(thema.q) + ', ' + KARTEN[thema.q.geber[0]].titel, BREIT, 6).slice(0, 3) : ['Ziel der Geschichte']) { tx(t, X, y + 1, { g: 6, c: TINTE2 }); y += 7; } y -= 7; strich(X, y + 10, BREIT); thema.kopfHoehe = y + 12;
    const S = textTeile(); teil = Math.min(teil, S.length - 1); S[teil].forEach(([t, g, c], q) => tx(t, X, y + 12 + q * 9.3 + (g < 7 ? 1 : 0), { g, c })); if (thema.q && qStand(thema.q) === 1) { const an = SP.flags.verfolgt === thema.q.id; kleinStern(X, 131.5, !an); tx(an ? 'verfolgt' : 'verfolgen', X + 9, 131.5, { g: 6, c: '#b0402e' }); } if (S.length > 1) tx('mehr ' + (teil < S.length - 1 ? '▼' : '▲'), 235, 131.5, { a: 'right', g: 6, c: '#b0402e' });
    knoepfe().forEach((b, q) => { brett(b.x, 141, b.w, 14.5, b.text, q === r, false, q + 5); if (b.stern !== undefined) kleinStern(b.x + b.w / 2 - 3.5, 144.5, !b.stern); });
  };
  const maleInfo = () => {
    const k = KARTEN[da[i]], S = infoTeile(); teil %= S.length; const n = titelZeilen(k.titel); tx(da[i] === hier ? 'Du bist hier' : biotopVon(da[i]).name, X, n > 1 ? 30.5 : 28, { g: 6, c: da[i] === hier ? '#b83a2c' : TINTE2 }); strich(X, 38.5, BREIT); const q = S[teil];
    if (q === 'wesen') { const A = [...new Set(k.wesen.arten.map(a => a[0]))]; tx('Wesen hier', X, 40, { g: 6, c: TINTE2 }); A.slice(0, 12).forEach((n, q) => { const nr = wesenNr(n), x = X + 8 + (q % 3) * 22, y = 69 + Math.floor(q / 3) * 22; miniMitte(nr, x + 3, y, false, SP.gebunden[nr] ? '' : SP.gesehen[nr] ? 'skizze' : 'riss'); }); tx(A.filter(n => SP.gebunden[wesenNr(n)]).length + ' von ' + A.length + ' gebunden', X, 136, { g: 6, c: TINTE }); }
    else { let y = 40; for (const [art, t] of q) { if (art === 'kopf') { tx(t, X, y + 1, { g: 6, c: TINTE2 }); y += 9; continue; } if (art === 'haus') tx(passend(t, BREIT, 7), X, y, { g: 7, c: TINTE }); else { if (art === 'stern') kleinStern(X, y + 1); else if (art === 'neu') tx('?', X + 3, y, { a: 'center', g: 7, fett: true, c: '#b0702e' }); else if (art !== 'mehr') { ctx.fillStyle = '#6a4426'; ctx.fillRect(X + 1, y + 2, 5, 5); ctx.fillStyle = art === 'fertig' ? '#7ae068' : '#e8d8b0'; ctx.fillRect(X + 1.5, y + 2.5, 4, 4); } tx(passend(t, 61, 7), X + 9, y, { g: 7, c: TINTE }); } y += 10.5; } }
    tx('◄ Zurück', X, 146, { g: 6, c: '#b0402e' }); if (S.length > 1) tx((teil + 1) + ' von ' + S.length + ' ►', 235, 146, { a: 'right', g: 6, c: '#b0402e' });
  };
  const maleKarte = () => {
    if (blatt < 0) {
      WELT.forEach((w, n) => wolke(WP[n][0], WP[n][1], VOLL ? 21 : 25, 21, kennt(w) ? w.farbe : 'rgba(150,110,70,0.13)')); WELT.forEach((w, n) => { const q = (n + 1) % WELT.length; punkte(WP[n], WP[q], kennt(w) && kennt(WELT[q]) ? '#8a4a2a' : 'rgba(138,74,42,0.35)'); });
      if (route) for (let n = 1; n < route.length; n++) { const a = biotopVon(route[n - 1]), b = biotopVon(route[n]); if (a !== b) punkte(WP[WELT.indexOf(a)], WP[WELT.indexOf(b)], '#d8402e', 2, true); }
      WELT.forEach((w, n) => { const [x, y] = WP[n], z = kartenZeichen(w.art), k = kennt(w); ctx.drawImage(k ? z : schattenriss(z, 'kz' + w.art, '#b89468'), x - 10, y - 13, 20, 20); if (!k) tx('?', x, y - 9, { a: 'center', g: 10, fett: true, c: '#fff4d8' }); tx(w.name, x, y + 8, { a: 'center', g: VOLL ? 5.5 : 6.5, c: k ? w.schrift : '#94785c' }); if (n === i) goldRahmen(x - 13, y - 16, 26, 25); if (w === biotopVon(hier)) fahne(x, y - 4); });
      if (route) { const p = WP[WELT.indexOf(biotopVon(SP.wegziel))]; wimpel(p[0] - 10, p[1] - 17); } for (const w of new Set(ziele.filter(z => KARTEN_ORTE[z]).map(biotopVon))) stern(WP[WELT.indexOf(w)][0] + 5, WP[WELT.indexOf(w)][1]); return;
    }
    const R = WELT.filter(w => w.blatt === blatt); R.forEach((w, n) => { const k = kennt(w), f = k ? w.farbe : 'rgba(150,110,70,0.12)'; if (n) wolke(...w.fleck, f); else { wolke(R.length > 1 ? 66 : 76, R.length > 1 ? 74 : 82, R.length > 1 ? 54 : 66, R.length > 1 ? 56 : 60, f); } tx(w.name, n ? w.fleck[0] - 24 : 13, n ? w.fleck[1] - w.fleck[3] - 4 : 16, { g: n ? 6 : 7, c: k ? w.schrift : '#94785c' }); });
    for (const [a, b] of KARTEN_WEGE) if (da.includes(a) && da.includes(b)) punkte(KARTEN_ORTE[a], KARTEN_ORTE[b], B[a] && B[b] ? '#8a4a2a' : 'rgba(138,74,42,0.35)');
    if (route) for (let n = 1; n < route.length; n++) if (da.includes(route[n - 1]) && da.includes(route[n])) punkte(KARTEN_ORTE[route[n - 1]], KARTEN_ORTE[route[n]], '#d8402e', 2, true);
    da.forEach((id, n) => { const o = KARTEN_ORTE[id], z = kartenZeichen(o[2]); ctx.drawImage(B[id] ? z : schattenriss(z, 'kz' + o[2], '#b89468'), o[0] - 7, o[1] - 8, 14, 14); if (!B[id]) tx('?', o[0], o[1] - 5, { a: 'center', g: 8, fett: true, c: '#fff4d8' }); if (n === i) { goldRahmen(o[0] - 9, o[1] - 10, 18, 18); } if (id === hier) fahne(o[0], o[1]); if (route && id === SP.wegziel) wimpel(o[0] - 8, o[1] - 12); });
    for (const z of ziele) if (da.includes(z)) stern(KARTEN_ORTE[z][0], KARTEN_ORTE[z][1]);
  };
  // ---------- Bedienen ----------
  const waehle = (n) => { i = n; zeigeOrt(); };
  blattPlatz(true); const O = fenster({
    merk: 'karte', zeiger() { return i; }, stand() { return { blatt, ort: da[i], seite, fokus, r, teil, teile: seite === 'info' ? infoTeile() : null, hinweis, route, zeilen, wahlen, thema }; },
    zeichne() {
      mb(holzGrund(3), 0, 0); mb(pergament(310, 288, 61), 4, 12); mt('Karte', 8, 1, { fett: true }); T.forEach((n, q) => { mb(holzTafel(TB * 2, 24, n === blatt, n + 1), TX(q), 0); mt(n < 0 ? 'Welt' : BLATT[n][0], TX(q) + TB / 2, 1.5, { a: 'center', g: T.length > 6 ? 5.5 : 7, c: n === blatt ? '#fff6d8' : '#c8a880' }); if (n === blatt && fokus === 'reiter') goldRahmen(TX(q) - 0.5, 0, TB + 1, 12.5); if (route && n >= 0 && n !== blatt && kartenBlatt(SP.wegziel) === n) for (let v = 0; v < 3; v++) { ctx.fillStyle = '#ff6a4e'; ctx.fillRect(TX(q) + TB / 2 - 4 + v * 3, 9.6, 1.5, 1.5); } });
      maleKarte(); mb(pergament(158, 288, 62), 160, 12); if (seite === 'ort') maleOrt(); else if (seite === 'info') maleInfo(); else if (seite === 'text') maleText(); else maleListe();
      // Kleine Zeichen fuer Tasten und Kreuz: links geht es zur Karte, ueber der obersten Zeile zu den Laendern
      if (fokus === 'rechts' && (seite !== 'text' && seite !== 'info')) { const h = Math.sin(bildNr / 13) * 0.8, zeichen = (x, y, dx, dy) => { ctx.fillStyle = '#b0402e'; ctx.beginPath(); ctx.moveTo(x + dx * 4, y + dy * 4); ctx.lineTo(x + dy * 3.2, y + dx * 3.2); ctx.lineTo(x - dy * 3.2, y - dx * 3.2); ctx.fill(); }; zeichen(158 + h, 84, -1, 0); if (seite !== 'ort' && !r) zeichen(231, 15.5 + h / 2, 0, -1); }
    },
    tipp(px, py) {
      if (py < 13) { const q = Math.floor((px - 40) / (TB + 2)); if (px >= 40 && q < T.length) { fokus = 'rechts'; blaettern(T[q]); } return; }
      if (px < 160) { let b = null; da.forEach((_, n) => { const o = ort(n), d = Math.hypot(px - o[0], py - o[1]); if (d < (blatt < 0 ? 22 : 13) && (!b || d < b[0])) b = [d, n]; }); if (!b) return; fokus = 'karte'; if (blatt < 0 && seite === 'ort' && b[1] === i) { blaettern(WELT[i].blatt); fokus = 'rechts'; return; } klick(); return waehle(b[1]); }
      fokus = 'rechts'; if (seite === 'ort') { const y0 = blatt < 0 ? 124.5 : B[da[i]] || genannt(da[i]) ? 41 : 30, q = Math.floor((py - y0) / 15.5); if (py >= y0 && q < wahlen.length) { r = q; tu(this, wahlen[q]); } return; }
      if (seite === 'info') { klick(); if (py > 138 && px < 200) { zeigeOrt(); return; } teil++; return; } if (seite === 'text') { if (py >= 137) { const L = knoepfe(), q = L.findIndex(b => px >= b.x - 1 && px < b.x + b.w + 1); if (q >= 0) { r = q; klick(); L[q].tut(); } return; } const n = textTeile().length; if (n > 1) { teil = (teil + 1) % n; klick(); } return; }
      if (seite !== 'liste' && py < 28 && px > 215) { klick(); return zurListe(); } const S = seiten(), n = seiteVon(); if (py >= 141 && S.length > 1) { const z = S[n + (px < 199 ? -1 : 1)]; if (z) { r = z[0][3]; klick(); } return; } const z = S[n].find(q => py >= q[1] - 1 && py < q[1] + q[2] - 1); if (z) { r = z[3]; oeffne(z[0]); }
    },
    taste(k) {
      if (k === 'm') return this.fertig(); if (k === 'b') { if (seite === 'liste') return this.fertig(); klick(); if (seite === 'info') { zeigeOrt(); r = wahlen.findIndex(w => w.tut === 'info'); return; } return zurListe(); }
      if (fokus === 'reiter') { const q = T.indexOf(blatt); if (k === 'left' || k === 'right') { blaettern(T[(q + (k === 'left' ? T.length - 1 : 1)) % T.length]); } else if (k === 'down' && vonRechts) { fokus = 'rechts'; r = 0; piep(); } else if (k === 'down' || k === 'a') { aufKarte(); piep(); } return; }
      if (fokus === 'karte') {
        if (k === 'a') { klick(); if (blatt < 0) { blaettern(WELT[i].blatt); return aufKarte(); } fokus = 'rechts'; return; } const R = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[k]; if (!R) return; if (!da.length) { fokus = 'reiter'; vonRechts = false; return; } const p = ort(i); let b = null;
        da.forEach((_, n) => { const o = ort(n), a = (o[0] - p[0]) * R[0] + (o[1] - p[1]) * R[1], q = Math.abs((o[0] - p[0]) * R[1]) + Math.abs((o[1] - p[1]) * R[0]); if (n !== i && a > 2 && a + 0.1 > q * 0.45) { const w = a + q * 1.6; if (!b || w < b[0]) b = [w, n]; } });
        if (b) { waehle(b[1]); piep(); } else if (k === 'up') { fokus = 'reiter'; vonRechts = false; piep(); } else if (k === 'right') { fokus = 'rechts'; piep(); } return;
      }
      if (seite === 'ort') { const n = wahlen.length; if (k === 'a') return tu(this, wahlen[r]); if (k === 'left') { fokus = 'karte'; return piep(); } if (k === 'up' || k === 'down') { r = (r + (k === 'up' ? n - 1 : 1)) % n; hinweis = null; piep(); } return; }
      if (seite === 'info') { teil += k === 'left' || k === 'up' ? infoTeile().length - 1 : 1; return klick(); }
      if (seite === 'text') { const L = knoepfe(); if (k === 'a') { klick(); return L[Math.min(r, L.length - 1)].tut(); } if (k === 'left' || k === 'right') { r = (r + (k === 'left' ? L.length - 1 : 1)) % L.length; return piep(); } const n = textTeile().length; if (n > 1) { teil = Math.max(0, Math.min(n - 1, teil + (k === 'up' ? -1 : 1))); piep(); } return; }
      const n = zeilen.length; if (k === 'left') { aufKarte(); return piep(); } if (k === 'up' && !r) { fokus = 'reiter'; vonRechts = true; return piep(); } if (!n) return; if (k === 'a') return oeffne(zeilen[r]); if (k === 'up' || k === 'down') { r = (r + (k === 'up' ? n - 1 : 1)) % n; piep(); } else if (k === 'right') { const S = seiten(); r = S[(seiteVon() + 1) % S.length][0][3]; piep(); }
    },
  });
  return O.then(v => { blattPlatz(false); return v; });
}
