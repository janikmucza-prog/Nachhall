'use strict';
// ===================================================================
// NACHHALL  -  Karte und Aufgaben, die Rechnung: Wege zwischen den Orten, Flug, neue Aufgaben, was an einem Ort offen ist
// und draußen der kleine rote Pfeil zum nächsten Ausgang (SP.wegziel). Zu sehen ist die Karte in js/08r_karte_*.js. Übersicht: docs/karte.md
// Orte, Wege und Länder stehen weiter in KARTEN_ORTE, KARTEN_WEGE und WELT.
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
Object.assign(WEG_TOR, schonung.wegTor);              // die Tore im Park, js/08p_park_platz.js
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
  // Unterblau: die dunklen Stellen, die Kellertreppe und die dicke Muschel (TAUCHEN.stellen in js/08q_tauchen.js)
  ['inselkette', 'ub_riff', 'ubAbstieg', () => hatKunst('Tauchgang') && warIn('leuchtturm'), 'Dorthin geht es nur tauchend. Den Tauchgang lehrt Vera in Fundhafen.'], ['ub_riff', 'inselkette', 'ubSteig'],
  ['wrackbucht', 'ub_schiff', 'ubAbstieg', () => fl('ub_auf_schiff')], ['ub_schiff', 'wrackbucht', 'ubSteig'], ['klippenweg', 'ub_stadt', 'ubAbstieg', () => fl('ub_auf_stadt')], ['ub_stadt', 'klippenweg', 'ubSteig'],
  ['versunken', 'ub_tang', 'ubGasse', () => warIn('ub_stadt')], ['ub_tang', 'versunken', 'ubGasse', () => warIn('ub_stadt')], ['ub_tang', 'ub_lausch', 'ubLauschTor'],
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
  let x = p.x * 16 + 8 - kx / 2, y = p.y * 16 + 8 - ky / 2, w; const nah = x > 7 + BILD.l && x < BILD.gb - 7 - BILD.r && y > 7 + BILD.o && y < BILD.gh - 7 - BILD.u, h = Math.sin(bildNr / 13) * 1.5;
  if (nah) { w = p.y === 0 ? -Math.PI / 2 : p.x === 0 && k.w > 1 ? Math.PI : p.x === k.w - 1 ? 0 : Math.PI / 2; if (w === Math.PI / 2 && p.y !== k.h - 1) y -= 17; x += Math.cos(w) * h; y += Math.sin(w) * h; }
  else { const A = BILD.gb / 2, B = BILD.gh / 2, ax = A - 10 - Math.max(BILD.l, BILD.r), ay = B - 12 - Math.max(BILD.o, BILD.u); w = Math.atan2(y - B, x - A); const q = Math.min(Math.abs((ax + h) / (Math.cos(w) || 1e-6)), Math.abs((ay + h) / (Math.sin(w) || 1e-6))); x = A + Math.cos(w) * q; y = B + Math.sin(w) * q; }
  const drauf = W.fig.some(f => Math.abs(f.px + 8 - kx / 2 - x) < 11 && y > f.py - 28 - ky / 2 && y < f.py + 20 - ky / 2);      // vor Leuten und ihren Zeichen wird er blass
  ctx.save(); ctx.globalAlpha = (p.frei ? 0.86 : 0.42) * (drauf ? 0.4 : 1); ctx.translate(x, y); ctx.rotate(w); ctx.lineJoin = 'round'; for (const [f, d] of [['#fff4dc', 2.6], ['#d8402e', 0]]) { ctx.fillStyle = ctx.strokeStyle = f; ctx.lineWidth = d || 0.1; ctx.beginPath(); ctx.moveTo(5.5, 0); ctx.lineTo(-3.5, -4.6); ctx.lineTo(-1.6, 0); ctx.lineTo(-3.5, 4.6); ctx.closePath(); if (d) ctx.stroke(); ctx.fill(); } ctx.restore();
}; }

// ---------- Was an einem Ort geht ----------
const ortZahl = (n) => n === 1 ? 'ein Ort' : n + ' Orte';
function flugNach(id) {                               // { text, l, satz } oder { text, grund }
  const nein = (grund) => ({ text: 'Hinfliegen', grund }), w = werKann('Windritt'); if (KARTEN[id].region === 'unterblau') return nein('Dorthin fliegt kein Vogel. Er müsste tauchen.'); if (W.karte.region === 'unterblau' && w && hatKunst('Windritt')) return nein(wesenName(w) + ' macht die Flügel auf und bekommt Wasser hinein. Erst auftauchen.'); if (!warIn(id)) return nein('Hier warst du noch nie. Der Wind trägt dich nur dorthin, wo du schon warst.');
  if (!hatKunst('Windritt')) return nein('Dafür brauchst du den Windritt. Den bekommst du mit dem Standzeichen.'); if (!w) return nein('Im Team ist gerade niemand, der fliegt. Du brauchst einen Vogel, eine Wolke oder einen Drachen mit Flügeln.');
  if (W.karte.innen) return nein('Hier drinnen ist die Decke im Weg. Geh erst vor die Tür.'); if (W.karte.keinFlug) return nein('Etwas an diesem Ort hält den Wind fest. Geh ein Stück weiter weg.'); const hier = ortHier(); if (id === hier) return nein('Du bist schon da.');
  const L = landeplaetze(), da = L.find(l => l[1] === id); if (da) return { text: 'Hinfliegen', l: da, satz: wesenName(w) + ' bringt dich hin.' };
  const weit = (r) => r && !r.fehlt ? r.pfad.length - 1 : 99; let b = null; for (const l of L) { const n = weit(wegSuche(l[1], id)); if (n < 99 && (!b || n < b.n)) b = { n, l }; } if (!b) return nein('Hier kann niemand landen, und vom nächsten Landeplatz kennst du keinen Weg.');
  if (b.l[1] === hier || weit(wegNach(id)) <= b.n) return nein('Hier kann niemand landen. Zu Fuß bist du schon so nah dran wie jeder Landeplatz.'); return { text: 'Zum Landeplatz', l: b.l, satz: 'Landeplatz: ' + KARTEN[b.l[1]].titel + '. Von dort noch ' + ortZahl(b.n) + '.' };
}
function wegWahl(id) {
  const r = wegNach(id), hilfe = wegHilfe(r); if (SP.wegziel === id) return { text: 'Weg ausblenden', aus: true, hilfe, satz: hilfe || 'Auf der Karte rote Punkte, draußen ein roter Pfeil zum nächsten Ausgang.' };
  const hier = ortHier(), nein = (grund) => ({ text: 'Weg zeigen', grund }); if (id === hier) return nein(W.karte.id === id ? 'Du stehst schon hier.' : 'Du bist schon da. Nur noch zur Tür hinaus.');
  if (!r) return nein('Dorthin kennst du noch keinen Weg.'); if (r.fehlt) return nein(r.fehlt); const n = r.pfad.length - 2, e = r.pfad[1]; if (hilfe) return { text: 'Weg zeigen', hilfe, satz: 'Noch ' + ortZahl(n + 1) + '. ' + hilfe };
  return { text: 'Weg zeigen', satz: n ? (warIn(e) ? 'Zuerst: ' + KARTEN[e].titel : 'Zuerst dorthin, wo du noch nie warst') + '. Dann noch ' + ortZahl(n) + '.' : 'Gleich nebenan.' };
}
function hierOffen(id) { const L = ZIELE.filter(z => z.da()).map(z => [z, schrittVon(z)]).filter(([, s]) => s && kartenPlatz(s.ort()) === id).map(([z]) => ({ stern: true, name: z.name })); for (const q of AUFGABEN) if (qStand(q) === 1 && kartenPlatz(qOrt(q)) === id) L.push({ name: q.name, fertig: qGeschafft(q) }); return L; }
// Rasthaus und Krämer: art 'rasthaus' oder 'kraemer'. Den Weg zum nächsten Rasthaus kennt LG.rasthausWeg (js/08s_blatt.js)
const hatHaus = (id, art) => (KARTEN[id].tore || []).some(t => String(t[2]).startsWith(art));
const neueAufgaben = () => { const n = {}; for (const q of AUFGABEN) if (!qStand(q) && q.ab() && warIn(q.geber[0])) { const o = kartenPlatz(q.geber[0]); if (o) n[o] = (n[o] || 0) + 1; } return n; };
function kartenPlatz(id) { const o = id && KARTEN[id] ? ortAussen(id) : null; return o && !kartenGeheim(o) ? o : null; }      // geheime Orte bleiben geheim

// ---------- Einstieg ----------
// o: was die Karte gleich zeigt, etwa { seite: 'aufgaben' } oder { ort: 'farnpfad' }. Gemalt und bedient wird sie in js/08r_karte_grund.js und den beiden Dateien danach.
// KS.auf bringt den Landeplatz mit, wenn auf der Karte „Hinfliegen“ gewählt wurde
// Aus dem Lager kommt { lager: true }, aus dem Tagebuch { lager: 'Tagebuch' }: 'lager' heißt zurück dorthin, 'zu' heißt, dass alles zugehen soll (X, M oder ein Flug)
async function kartenMenue(o) { const l = await KS.auf(o); if (l === 'lager') return l; if (l) await windFlug(l); return 'zu'; }
