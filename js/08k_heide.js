'use strict';
// ===================================================================
// NACHHALL  -  Ereignisse: Stadt und Dorf der Goldheide (außen). Räume: js/08k_heide_innen.js
// Flaggen: gw_ruf (die Riesenmühle hat „Kommt wieder“ gesagt), gw_trompete, gw_pauke, gw_dreieck (Windkapelle), gw_gehoert (erstes Konzert), gw_versteckt, gw_irmgard,
//   odila_kennt, odila_linie, odila_heide, odila_frost, odila_sand, odila_asche, odila_alle, Funde fund_gw_scheuche, fund_gw_weide, fund_sw_nadel
// Aufgaben: gw_post, gw_honig, gw_kapelle, sw_dienstag. Nach gw_kapelle spielt jeden Abend von 19 Uhr bis zur Nacht die Windkapelle am Springbrunnen.
// ===================================================================

// ---------- Felder und Tore: der Boden bleibt Punkt für Punkt der aus dem Entwurf ----------
// Der Kartenbau macht Marken zu Wegfeldern und schneidet Randtore breiter. Hier geht beides zurück, die überzähligen Tore fallen weg.
{
  const setze = (id, L) => { for (const [x, y, c] of L) KARTEN[id].z[y][x] = c; }, aufraeumen = (id) => { const k = KARTEN[id]; k.tore = k.tore.filter(t => (t[1] !== 0 && t[1] !== k.h - 1) || '=:'.includes(k.z[t[1]][t[0]])); };
  setze('grosswinden', [[16, 0, '#'], [16, 1, '#'], [16, 2, '#'], [16, 3, 'R'], [17, 0, ':'], [18, 0, ':'], [24, 45, ':'], [25, 45, ':'], [26, 45, ':'], [20, 37, '|']]); setze('strohweiler', [[6, 0, '#'], [6, 1, '#'], [6, 2, '#']]);
  aufraeumen('grosswinden'); aufraeumen('strohweiler');
  const alt = frei; frei = function (x, y) { return W.karte.id === 'grosswinden' && x === 20 && y === 37 ? true : alt(x, y); };      // das blaue Tor der Riesenmühle ist gemalt, man geht trotzdem hinein
}

// Die Streu am Boden macht um Leute einen Bogen. Hier gehen die Leute ohnehin umher, also wird der Boden ohne sie gemalt und bleibt der aus dem Entwurf
{ const alt = schmuecke; schmuecke = function (c, k) { if (k.id !== 'grosswinden' && k.id !== 'strohweiler') return alt(c, k); const L = k.figuren; k.figuren = []; try { return alt(c, k); } finally { k.figuren = L; } }; }

// ---------- Aussehen ----------
Object.assign(LOOK, {
  gw_zacharias: { haar: '#8a8278', hemd: '#4a5a8a', hose: '#3a3440', hut: '#2e3a5a' }, gw_notker: { haar: '#7a4a2a', hemd: '#c04a3a', hose: '#e8dcc0', hut: '#c04a3a' }, gw_ohm: { haar: '#c8b8a0', hemd: '#7a6a3a', hose: '#4a3a2c', hut: '#b89048' },
  gw_dorle: { haar: '#b8b0b8', hemd: '#7a7a9a', hose: '#5a5a72', lang: true, hut: '#9a9ab8' }, gw_hermine: { haar: '#a8582a', hemd: '#5a9a6a', hose: '#f0e4cc', lang: true, hut: '#f0e4cc' }, gw_kuni: { haar: '#3a2a22', hemd: '#3a7a8a', hose: '#2e4a5a', lang: true, hut: '#e0a83a' },
  gw_ruprecht: { haar: '#f4f0e8', hemd: '#ece4d4', hose: '#d0c4b0', haut: '#f0e2d0' }, gw_rosine: { haar: '#6a2e2a', hemd: '#b86a8a', hose: '#6a5a4a', lang: true, hut: '#f0dcc8' }, gw_hille: { haar: '#c8a868', hemd: '#e0b83a', hose: '#8a3a3a', lang: true, hut: '#8a3a3a' },
  gw_gesine: { haar: '#d8a050', hemd: '#f4ecd8', hose: '#4a8ab0', lang: true }, gw_annegret: { haar: '#4a3a5a', hemd: '#e07a4a', hose: '#4a6a7a', lang: true, hut: '#f4e8d0' }, gw_lutz: { haar: '#4a4038', hemd: '#3a3a52', hose: '#2e2e3a', hut: '#e0b040' },
  gw_dost: { haar: '#8a8078', hemd: '#d8dcec', hose: '#b8c0dc', hut: '#8a9ac8' }, gw_ludger: { haar: '#a89080', hemd: '#6a4a3a', hose: '#5a4a3a', hut: '#8a5a3a' }, gw_jost: { haar: '#e8c878', hemd: '#8aa04a', hose: '#6a5a3a', hut: '#d8b860' }, gw_marlene: { haar: '#e8d090', hemd: '#d86a6a', hose: '#f0e4d0', lang: true },
});

// ---------- Tageszeiten: vormittags, nachmittags, abends (ab 19 Uhr), nachts ----------
const gwStunde = () => (7 + (SP.zeit % 2400) / 100) % 24;
const gwZeit = () => nacht() ? 3 : gwStunde() >= 19 ? 2 : gwStunde() >= 13 ? 1 : 0;
const gwKonzert = () => SP.flags.q_gw_kapelle === 2 && gwZeit() === 2;
// Je Person vier Plätze [x, y, Blick] oder null, wenn sie gerade zu Hause ist. Wer hier fehlt, steht immer da
const GW_TAG = {
  gw_zacharias: [[19, 5, 0], [19, 5, 0], [25, 42, 0], null],
  gw_notker: [[26, 13, 0], [28, 23, 0], [21, 14, 0], null],
  gw_ebert: [[24, 11, 2], [24, 11, 2], [24, 11, 2], null],
  gw_zaehlkind: [[28, 14, 1], [28, 14, 1], null, null],
  gw_versteckt: [[41, 38, 2], [41, 38, 2], null, null],
  gw_ohm: [[37, 38, 3], [37, 38, 3], [44, 37, 0], null],
  gw_dorle: [[23, 29, 0], [29, 39, 0], null, null],
  gw_hermine: [[24, 31, 0], [24, 31, 0], null, null],
  gw_kuni: [[34, 25, 1], [34, 25, 1], [36, 40, 1], null],
  gw_schiff: [[34, 22, 3], [39, 14, 2], null, null],
  gw_ruprecht: [[15, 34, 2], [17, 39, 1], [15, 34, 2], null],
  gw_rosine: [[9, 20, 0], [9, 31, 0], null, null],
  gw_leiser: [[43, 15, 1], [44, 24, 0], [43, 15, 1], null],
  gw_schlange: [[48, 15, 3], [48, 15, 3], null, null],
  gw_hille: [[37, 11, 0], [37, 11, 0], null, null],
  gw_gesine: [[44, 32, 0], [44, 32, 0], null, null],
  gw_annegret: [[24, 43, 0], [24, 43, 0], null, null],
  gw_lutz: [[13, 39, 0], [13, 39, 0], [9, 24, 0], [24, 26, 0]],
  gw_dost: [null, null, null, [30, 30, 0]],
  gw_ludger: [[43, 28, 0], [15, 33, 1], null, null],
  sw_brunnen: [[26, 14, 2], [26, 14, 2], [26, 14, 2], null],
  sw_jost: [[19, 14, 3], [19, 14, 3], [27, 17, 0], null],
  sw_oswin: [[20, 17, 0], [20, 17, 0], [20, 17, 0], [17, 17, 0]],
  sw_puppe: [[13, 19, 0], [9, 8, 0], null, null],
  sw_knecht: [[20, 16, 0], [20, 16, 0], null, null],
};
// Leute, die erst später dazukommen, und die Kapelle
const GW_SPAETER = [
  { id: 'gw_dost', karte: 'grosswinden', look: 'gw_dost', name: 'Schlafloser Herr Dost', text: ['Wenn die Mühlen knarren, kann ich nicht schlafen. Wenn sie nicht knarren, horche ich.', 'Nachts sind wir zu dritt: Lutz, der Mond und ich. Der Mond sagt am wenigsten.'] },
  { id: 'gw_ludger', karte: 'grosswinden', look: 'gw_ludger', name: 'Onkel Ludger mit Koffer', ab: () => fl('gw_ruf'), text: ['Bertram hatte mich zum Kaffee eingeladen. Dann war der Weg weg. Ich bin trotzdem jeden Sonntag los und jedes Mal wieder bei mir zu Hause angekommen.', 'Heute winkt mir eine ganze Mühle zu. Da packt man. Er hat nichts gesagt, als ich kam. Er hat nur eine Tasse mehr hingestellt.'] },
  { id: 'sw_knecht', karte: 'strohweiler', look: 'handwerker', name: 'Knecht, zu Hause', ab: () => SP.flags.q_sw_dienstag === 2, text: ['Zzz... diesmal wirklich nur fünf Minuten... zzz... sie kann mich von der Tür aus sehen...'] },
];
const GW_BAND = [
  { id: 'gw_k_fidelius', x: 28, y: 30, dir: 1, look: 'hi_fidelius', name: 'Fidelius Bass', fn: 'gwKonzert' },
  { id: 'gw_k_bertram', x: 25, y: 28, dir: 0, look: 'hi_bertram', name: 'Bertram Krume, Trompete', fn: 'gwKonzert' },
  { id: 'gw_k_eichbert', x: 29, y: 29, dir: 0, look: 'hi_eichbert', name: 'Eichbert Reif, Pauke', fn: 'gwKonzert' },
  { id: 'gw_k_thekla', x: 26, y: 29, dir: 0, look: 'hi_thekla', name: 'Thekla Zirkel, Dreieck', fn: 'gwKonzert' },
];
const GW_DRAUSSEN = { gw_haus_k: ['gw_fidelius', 'Am Notenständer hängt ein Zettel: „Bin am Springbrunnen. Einatmen nicht vergessen.“'], gw_haus_e: ['gw_bertram', 'Auf dem Teig liegt ein Zettel: „Bin spielen. Geh ruhig schon mal auf.“'], gw_haus_m: ['gw_eichbert', 'An der Wand steht mit Kreide: „Esstisch und ich sind beim Konzert.“'], gw_haus_d: ['gw_thekla', 'An der Tafel steht: „Heute Abend Musik. Alle dürfen sitzen bleiben.“'] };

// ---------- Was die Leute sagen, wenn sich etwas getan hat. Der erste passende Eintrag gilt ----------
const GW_WORT = {
  gw_zacharias: [[() => fl('heide_fertig'), ['Drei Wagen, ein Bote und eine Ziege. An EINEM Vormittag.', 'Die Ziege habe ich mitgezählt. Sie wollte zu niemandem. Aber sie ist hereingekommen.']], [() => fl('gw_ruf'), ['Zwei! Erst du, dann ein Herr mit Koffer. Ich habe den Bleistift gespitzt.', 'Meine Frau sagt, ich soll mich setzen. Aber im Sitzen zählt es nicht.']]],
  gw_notker: [[() => gwZeit() === 1, ['Wir befinden uns nun auf dem Markt. Bitte nichts kaufen, wir haben keine Zeit.', 'Ich mache diese Führung jeden Tag. Verloren habe ich noch nie jemanden.']], [() => gwZeit() === 2, ['Damit endet unser Rundgang. Applaus ist nicht nötig.', '...Doch, ein bisschen. Danke. Morgen wieder, selbe Zeit, selbe Gruppe.']], [() => 1, ['Meine Damen und Herren, bitte zusammenbleiben! ...Danke. Sehr vorbildlich.', 'Dort steht die größte Korngarbe der Welt. Hier stehe ich. Fragen heben wir uns für den Schluss auf.']]],
  gw_ebert: [[() => fl('heide_fertig'), ['Sie ist wieder da! Mit Brötchen. Man kann damit Nägel einschlagen.', 'Sie sagt, es war eine Schlange beim Bäcker. Ich habe nicht weitergefragt. Morgen gehe ich. Dann sitzt SIE mal hier.']], [() => 1, ['Hier sitzt meine Schwester. Sie holt nur schnell Brötchen.', 'Setz dich ruhig dazu. Aber links. Rechts halte ich warm.']]],
  gw_zaehlkind: [[() => fl('gw_versteckt'), ['Nicht verraten! Ich weiß es ja. Der Heuwagen kichert, seit er da steht.', 'Ich suche morgen. Dann hat sie heute noch gewonnen.']], [() => 1, ['Ich gucke nicht. Ich gucke überhaupt nicht. Du musst mir sagen, ob du groß bist.', 'Eigentlich müsste ich längst suchen. Aber dann finde ich sie, und dann ist das Spiel aus.']]],
  gw_ohm: [[() => gwZeit() === 2, ['Bergab fährt der Karren von allein, bergauf ziehe ich. Das haben wir gerecht geteilt.', 'Bergauf ist nur immer nach Feierabend.']]],
  gw_schiff: [[() => fl('heide_fertig'), ['Eins ist zurückgekommen! GEGEN den Strom!', 'Jemand hat das Leck geflickt und einen Keks hineingelegt. Einen nassen. Aber einen Keks.']]],
  gw_rosine: [[() => fl('gw_ruf'), ['Vorsicht! Da ist ein Fußabdruck. Ein fremder. Von heute.', 'Um den kehre ich jetzt herum.']]],
  gw_gesine: [[() => fl('gw_ruf'), ['Ich kann jetzt auch „Kommt wieder“. Erst so. Dann so. Dann Arme auf.', 'Die Ente hat mich verstanden. Sie ist gegangen und wiedergekommen.']]],
  gw_kuni: [[() => gwZeit() === 2, ['Abends stehe ich an der unteren Brücke. Die obere kann das inzwischen allein.', 'Man muss sie nur loben, bevor man geht.']]],
  gw_lutz: [[() => gwZeit() === 2, ['Siebzehn Laternen. Ich sage jeder Guten Abend. Nur eine antwortet. Sie flackert.', 'Sie flackert auch, wenn ich nichts sage. Ich nehme es trotzdem persönlich.']], [() => gwZeit() === 3, ['Meine Mutter hat immer gesagt: Lass ein Licht an, dann finden sie heim.', 'Sie hat nicht gesagt, wer. Also lasse ich alle an.']]],
  gw_annegret: [[() => fl('gw_ruf'), ['Ich male ein neues. Vorn „Willkommen“, hinten „Bis gleich“.', 'Das alte hänge ich in die Küche. Mit der Rückseite nach vorn. Für meinen Mann, wenn er zu lange auf dem Stuhl kippelt.']]],
  gw_hille: [[() => fl('odila_heide'), ['Das Rathaus hat geöffnet! Amtlich! Mit Uhrzeit!', 'Jetzt klemmt die Tür zu. Zieh fest, sie meint es nicht so.']]],
  sw_brunnen: [[() => fl('heide_fertig'), ['Heute hat der Brunnen zum ersten Mal nicht geantwortet.', 'Dann kam es doch noch, ganz leise: „Recht.“ Ich glaube, er hat überlegt.']]],
  sw_oswin: [[() => gwZeit() === 3, ['Nachts passiert sogar noch weniger. Das ist die gefährlichste Zeit. Da könnte man einschlafen.']], [() => fl('heide_fertig'), ['Gestern hat ein Fremder nach dem Weg gefragt. Und dann hat er sich bedankt. ZWEI Sachen an einem Tag.', 'Ich habe einen Gehilfen beantragt.']]],
};
// Bewohner der Räume: diese Sätze treten an die Stelle der alten
const GW_INNENWORT = {
  gw_gurdrun: [[() => SP.flags.q_gw_post === 2, ['Ich habe geantwortet. Auf dem Umschlag steht nur: „An euch.“', 'Die Taube hat ihn sich angesehen und genickt. Sie ist noch nicht zurück. Das ist ein GUTES Zeichen.']]],
  gw_melisse: [[() => SP.flags.q_gw_honig === 2 && fl('gw_irmgard'), ['Imme kommt, Irmgard macht Pause. Zweitausendvierhundertelf. Es sind alle da.', 'Und jetzt weiß ich gar nicht, wie man ins Bett geht, wenn keine fehlt.']], [() => SP.flags.q_gw_honig === 2, ['Sie kommt? Und sie ist gewachsen? Wohin denn noch?', 'Dann nähe ich an die Schürze mit den Enten unten eine Ente an.']],
    [() => fl('gw_irmgard'), ['Auf dem Obstkorb? Sie macht PAUSE? Jeden Abend suche ich sie, und Irmgard macht Pause.', 'Lass sie. Aber sag ihr, das Abendbrot steht im dritten Rahmen links.']]],
  gw_grete: [[() => gwKonzert(), ['Die Tuba passt nicht durch die Tür. Ich spiele von hier aus.', 'Man hört mich. Man hört mich in Strohweiler.']]], gw_henner: [[() => gwKonzert(), ['Ich spiele den Wind. Draußen spielt er heute selbst.', 'Er ist besser als ich. Aber er hält sich nie an die Pausen.']]],
  gw_bertram: [[() => fl('gw_ruf'), ['Er war da. Er hat den Koffer hingestellt und gefragt, ob noch Brot da ist.', 'Ob noch BROT da ist! Ich habe ihm das eine gegeben, das jeden Tag zu viel war. Heute hat es genau gestimmt.']]],
  gw_wiebke: [[() => fl('gw_ruf'), ['Es hat geblinkt! Hinter den Feldern! Einmal!', 'Ich habe vor lauter Winken vergessen, es zu melden. Meldest du es bitte? Dir glaubt man.']]],
  gw_korbinian: [[() => fl('gw_ruf'), ['Das warst du. Ich habe es im Ellbogen gespürt. „Kommt wieder.“ So deutlich habe ich sie seit Jahren nicht gehört.', 'Heute hat sie vier Tropfen Öl bekommen. Vier sind zu viel. Aber heute darf sie.']]],
  gw_quirin: [[() => fl('gw_ruf'), ['Mein ganzes Haus hat mitgeknarrt! Ich saß beim Frühstück und habe „Kommt wieder“ gesagt. Mitsamt dem Ei.', 'Seitdem dreht es sich öfter Richtung Stadttor. Der Wind ist das nicht. Den habe ich gefragt.']]],
  gw_renke: [[() => fl('gw_ruf'), ['Die Freude hast du sauber gehalten. Nicht eine Falte im Tuch. Ich habe hier drinnen genickt.', 'Jetzt wollen sie alle neue Flügel. Wer erst einmal wieder redet, hört so schnell nicht auf.']]],
  sw_erdmann: [[() => fl('seite5'), ['Psst. Reihe vier wächst gerade.', 'Hier unten hört man, wer oben geht. Deinen Schritt kennt der Acker, sagt er. Jetzt weiß er auch wieder, woher. Du warst damals leichter.']]],
  gw_theodora: [[() => fl('odila_heide'), ['Im Feld „Ort“ steht jetzt etwas. Frau Strich hat es hineingemalt, mit Mühle.', 'Ich habe den Antrag sofort genehmigt. Dann musste ich mich setzen. Amtlich war das mein erster Arbeitstag.']]],
  gw_thekla: [[() => fl('odila_heide'), ['Erdkunde! Heute ist ERDKUNDE! Erste Frage: Wo sind wir?', 'Alle haben sich gemeldet. Ich auch.']]],
  gw_frieda: [[() => fl('odila_heide'), ['Ich habe mein kleines Großwinden an die Tafel gemalt. In Groß.', 'Es hat nicht draufgepasst. Wir haben die Wand dazugenommen.']]],
  gw_hubert: [[() => fl('odila_heide'), ['Sie ist da, die Karte! Ich habe draufgesehen, und da saß ich.', 'Also, das Rasthaus. Aber ich weiß ja, welcher Punkt ich bin.']]],
  sw_halma: [[() => SP.flags.q_sw_dienstag === 2, ['Er ist wieder da. Er hat gefragt, was es zu essen gibt.', 'Ich habe gesagt: Dienstag.']]],
};
const gwPasst = (T, f) => { const q = (T[f.id] || []).find(e => e[0]()); if (q) f.text = q[1]; };

// ---------- Wer steht gerade wo ----------
function gwPlatz(id) { const n = gwZeit(), s = GW_SPAETER.find(q => q.id === id); if (s && s.ab && !s.ab()) return null; if (id === 'sw_oswin' && SP.flags.q_sw_dienstag === 2 && n < 2) return null; if (id === 'gw_ruprecht' && gwKonzert()) return null; return GW_TAG[id] ? GW_TAG[id][n] : undefined; }
const gwFern = (x, y) => Math.abs(x - W.s.x) > 10 || Math.abs(y - W.s.y) > 8;      // außerhalb des Bildes
function gwLeute(k, sofort) {
  const L = (k.leute || []).concat(GW_SPAETER.filter(q => q.karte === k.id)), band = k.id === 'grosswinden' && gwKonzert(), rein = (f, x, y, dir) => W.fig.push(Object.assign({}, f, { x, y, dir, px: x * TS, py: y * TS, hx: x, hy: y, t: 50 + zufall(160), geht: 0, schritt: 0 }));
  for (const f of L) {
    const p = gwPlatz(f.id), da = W.fig.find(q => q.id === f.id); if (p === undefined) { if (da) gwPasst(GW_WORT, da); continue; }
    if (da && p && da.hx === p[0] && da.hy === p[1]) { gwPasst(GW_WORT, da); continue; } if (!da && !p) continue;
    if (!sofort && ((da && !gwFern(da.x, da.y)) || (p && !gwFern(p[0], p[1])))) continue;      // niemand verschwindet vor deinen Augen
    if (da) W.fig = W.fig.filter(q => q !== da); if (p && !(W.s.x === p[0] && W.s.y === p[1])) { rein(f, p[0], p[1], p[2]); gwPasst(GW_WORT, W.fig[W.fig.length - 1]); }
  }
  if (k.id !== 'grosswinden') return;
  const steht = W.fig.some(q => q.id === GW_BAND[0].id); if (band !== steht && (sofort || GW_BAND.every(q => gwFern(q.x, q.y)))) { W.fig = W.fig.filter(q => !q.id.startsWith('gw_k_')); if (band) for (const f of GW_BAND) if (!(W.s.x === f.x && W.s.y === f.y)) rein(f, f.x, f.y, f.dir); }
  k.musik = W.fig.some(q => q.id === GW_BAND[0].id) ? 'gwabend' : 'stadt'; if (!sofort) lied(k.musik);
}
Object.assign(LIEDER, { gwabend: { t: 176, n: [67, 0, 0, 71, 0, 74, 0, 0, 76, 0, 74, 71, 0, 0, 69, 0, 67, 0, 0, 69, 0, 71, 0, 0, 74, 0, 0, 0, 62, 64, 66, 0, 67, 0, 0, 71, 0, 74, 0, 0, 79, 0, 78, 76, 0, 0, 74, 0, 72, 0, 0, 71, 0, 69, 0, 66, 67, 0, 0, 0, 91, 0, 0, 0], b: [43, 48, 45, 50, 43, 48, 50, 43] } });

{ const alt = betreten; betreten = function (id, k) {
  alt(id, k); if (KARTEN[id] !== k) return;
  if (id === 'grosswinden') gwDinge(k); if (id === 'grosswinden' || id === 'strohweiler') return gwLeute(k, true);
  if (id === 'mohnfelder' && SP.flags.q_sw_dienstag === 2) W.fig = W.fig.filter(f => f.id !== 'g:mohnfelderζ');       // er liegt jetzt zu Hause
  if (id === 'halle1' && SP.flags.q_gw_honig === 1) for (const f of W.fig) if (f.id === 'imme') f.name = 'Imme';
  if (!/^(gw_|sw_|rathaus$|rasthaus_[gs]w$)/.test(id)) return;
  for (const f of W.fig) { gwPasst(GW_INNENWORT, f); const T = GW_TEILE[f.id]; if (T && SP.flags.q_gw_kapelle === 1 && !fl(T[0])) { f.altesFn = f.fn; f.fn = 'gwInstrument'; } }
  gwFideliusDa();
  const d = GW_DRAUSSEN[id]; if (d && gwKonzert()) { W.fig = W.fig.filter(f => f.id !== d[0]); kurzmeldung(d[1]); }
}; }
{ const alt = weltSchritt; weltSchritt = function () { alt(); const k = W && W.karte; if (k && GW_ORT[k.id]) gwVormalen(); if (k && bildNr % 90 === 0 && !W.wechsel && !sperre && !UI.length && (k.id === 'grosswinden' || k.id === 'strohweiler')) gwLeute(k, false); }; }

// Eine Figur zum ersten Mal zu malen dauert länger als ein Bild. Darum entstehen die Leute einzeln und vorher: die nächsten, solange noch zugeblendet ist, die übrigen nach und nach, am liebsten im Stehen
let gwMalPause = 0; const GW_GEMALT = new WeakSet();
function gwVormalen() {
  const blende = W.wechsel && W.fade > 4; if (!blende && --gwMalPause > 0) return; let nah = null, best = blende ? 15 : 1e9;
  for (const f of W.fig) { const l = !f.wesen && LOOK[f.look]; if (!l) continue; const d = Math.max(Math.abs(f.x - W.s.x), Math.abs(f.y - W.s.y)); if (d < best && !GW_GEMALT.has(l)) { best = d; nah = l; } }
  if (!nah) { gwMalPause = 30; return; } if (!blende && W.s.geht > 0 && gwMalPause > -40 && best > 11) return; figurBild(nah); GW_GEMALT.add(nah); gwMalPause = 14;
}

// ---------- Ansehen: jedes Ding, vor dem man stehen kann ----------
const GW_DING = {
  grosswinden: [
    ['uhr', '20-22,9'], ['kuebel', '25,10 29,10 24,22 30,22 34,27'], ['bank1', '24,14'], ['bank2', '30,14'], ['bank3', '31,31'], ['bank4', '40,14'], ['bank5', '12,40'], ['garbe', '27,13'], ['weide', '44-46,12 45,13'], ['gaense', '44,13'],
    ['apfel', '11,15 17,15 10,16'], ['pflaume', '53,15'], ['bienen', '13-14,15 12,16 15,16'], ['katze', '19,15'], ['linde', '21-23,15'], ['linde2', '31-33,15'], ['brotwagen', '29-30,25'], ['beet', '39-40,26'], ['huehner', '6-7,28'], ['brunnen', '26-28,28'],
    ['gemuese', '30-31,28'], ['tauben', '22-23,31 30-31,40'], ['obst', '25-26,31'], ['kruege', '28-29,33'], ['steine', '14,34'], ['waesche', '14-16,36'], ['kraeuter', '14-15,38'], ['saecke', '18,38'], ['faesser', '29,38'], ['heu', '38-40,38'], ['scheuche', '3-7,39 7,40'],
    ['wegweiser_n', '20,3'], ['wegweiser_s', '23,40'], ['hecke', '8,41 10-11,41 13-20,41 22-23,41 27,41 29,41 32,41'],
  ],
  strohweiler: [['wegweiser', '10,5'], ['birne', '12,4 22,6'], ['kuebel', '14,8 30,13'], ['bank1', '12,12'], ['bank2', '19,16'], ['gaense', '20-21,13'], ['schafe', '32-33,14'], ['linde', '15-17,15'], ['karren', '22-23,15'], ['waesche', '3-5,18'], ['huehner', '9-10,18'], ['bienen', '9-10,23'], ['heu', '18-20,24'], ['brunnen', '25,13']],
};
const GW_TEXT = {
  uhr: () => 'Eine Sonnenblume als Uhr. ' + ['Kurz nach', 'Viertel nach', 'Halb', 'Viertel vor'][Math.floor(gwStunde() % 1 * 4)] + ' ' + ['zwölf', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf'][(Math.floor(gwStunde()) + (gwStunde() % 1 >= 0.5 ? 1 : 0)) % 12] + '. Sie geht richtig. Sie ist nur beleidigt, weil keiner fragt.',
  kuebel: 'Blumen in einem alten Butterfass. Sie riechen ein bisschen nach Frühstück.', bank1: 'In die Lehne sind zwei Namen geritzt: Ebert und Ebert. Der rechte ist blanker. Da wird öfter nachgewischt.', bank2: 'Ein Schild: „Frisch gestrichen.“ Die Bank ist knochentrocken. Es wollte nur keiner der Erste sein.',
  bank3: 'Eine Bank mit Blick auf den Markt. Sie knarrt erst, wenn man aufsteht.', bank4: 'Von hier aus kann man die Enten beobachten. Die Enten machen sich Notizen.', bank5: 'Auf der Bank liegt ein Kissen. Die Delle darin hat genau die Form von Lutz. Sie ist noch warm.',
  garbe: 'Die größte Korngarbe der Welt. Auf der Tafel steht: „Geerntet von allen.“ Darunter: „Das ist KEIN Vorrat, Bertram.“', weide: 'fn:gwWeide', gaense: 'Die Gänse bewachen nichts Bestimmtes. Das aber sehr gut.', apfel: 'Lauter reife Äpfel. Einer wackelt schon sehr und tut, als wäre das der Wind.', pflaume: 'Ein Obstbaum am Rand der Stadt. Er lehnt sich so weit hinaus, wie er kann, und schaut, ob einer kommt.',
  bienen: 'fn:gwBienen', katze: 'Die Katze liegt in der Sonne. Die Sonne ist längst weitergewandert. Das sieht die Katze nicht ein.', linde: 'Die Linde summt. Man muss nur das Ohr anlegen. Danach hat man ein Blatt im Ohr.', linde2: 'In der Rinde sind zwei Buchstaben und ein Herz. Der eine Buchstabe ist zugewachsen. Das Herz nicht.',
  brotwagen: 'Brot vom Vormittag. Die Kruste knackt leise vor sich hin. Wenn du dich vorbeugst, hört sie auf.', beet: 'Ein Beet. Du lobst eine Blume, nur so im Vorbeigehen. Die daneben stellt sich sofort gerader hin.', huehner: 'Drei Hühner scharren im Kreis. Das vierte ist Vorarbeiter.', brunnen: 'fn:gwBrunnen', gemuese: 'Kohl, Lauch und Rettich. Der Rettich ist im Angebot. Er weiß es und wirkt bedrückt.',
  tauben: 'Tauben. Eine sieht dich an, als hättest DU den Brief vergessen.', obst: 'Obst in Reih und Glied. Jeder Apfel zeigt mit der schönen Seite nach vorn. Seit Jahren. Es könnte ja jemand kommen.', kruege: 'Krüge unter einem Schirm. „Handgemacht“ steht dran. „Von der linken Hand“ steht am schiefen.', steine: 'Zwei alte Mühlsteine. In den oberen ist ein Damebrett geritzt. Weiß ist am Zug. Seit Längerem.',
  waesche: 'Ein Hemd auf der Leine winkt. Du winkst zurück. Man weiß ja nie.', kraeuter: 'Kräuter und Blumen in einem runden Beet. Eins duftet nach Zitrone, eins nach Regen. Das dritte schweigt.', saecke: 'Mehlsäcke für auswärts. Ganz oben liegt ein Lieferschein. Das Feld „Ort“ ist dreimal durchgestrichen.', faesser: 'Fässer von Eichbert Reif. Auf dem Deckel steht: „Unbewohnt.“',
  heu: 'Im Heu kichert es. Du hörst es ganz deutlich nicht.', scheuche: 'fn:gwScheuche', wegweiser_n: 'NACH OBEN: Alter Kanal. GROSSWINDEN: hier. Unter „hier“ hat jemand drei Striche gemacht. Der letzte hat das Brett durchbohrt.',
  wegweiser_s: ['UNTEN: Mohnfelder und Strohweiler. OBEN: Markt, Rathaus, Drehmühle. RECHTS über den Bach: Museum und Kaufhaus Allerlei.', 'LINKS: Riesenmühle. Hebel rechts neben der Tür. Nur ziehen, wenn man etwas zu sagen hat.'], hecke: 'Eine niedrige Hecke. Dahinter Dächer, dahinter Felder, dahinter lange nichts.',
  // Strohweiler
  s_wegweiser: 'LINKS HINAUF: Mohnfelder. RECHTS HINAUF: Windallee. HINUNTER: Lerchenweg. In die Mitte hat jemand gemalt: „Oder einfach mal bleiben.“', s_birne: 'Die Leiter lehnt am Baum. Auf der ersten Sprosse steht: „Bis hier und nicht weiter. Rieke.“', s_kuebel: 'Jemand hat das Unkraut im Fass gelassen und ihm einen Namen gegeben. Es heißt jetzt Blume.', s_bank1: 'Eine Bank mit einem Kissen für Gäste. Das Kissen ist noch ganz neu. Es ist nur schon sehr alt.', s_bank2: () => SP.flags.q_sw_dienstag === 2 ? 'Auf der Bank liegt ein Zettel: „Bitte wecken. Unbedingt. Halma.“' : 'Oswins Bank. In der Mitte ist sie heller. Da sitzt er, wenn nichts passiert.',
  s_gaense: 'Die vorderste Gans sieht dich an und schüttelt den Kopf. Du gehst sofort gerader.', s_schafe: 'Drei Schafe. Du zählst nach. Eins, zwei... Du reißt dich zusammen und schaust weg.', s_linde: 'fn:swLinde', s_karren: 'Frische Brote aus Großwinden. Auf dem Schild steht: „Eins zu viel. Bitte helfen. Bertram.“', s_waesche: 'Zwei Hemden und ein gestreiftes Tuch. Die Klammern halten zusammen, die Hemden nicht.', s_huehner: 'Die Hühner haben sich gestritten. Jetzt scharren sie mit dem Rücken zueinander.',
  s_bienen: 'Aus dem Korb brummt es: tief, zufrieden und nicht ganz im Takt. Auf dem Brett steht: „Zweigstelle Melisse.“', s_heu: 'fn:swNadel', s_brunnen: 'Du rufst „Hallo“ hinein. „Hallo“, sagt der Brunnen, nur tiefer. Es klingt, als wüsste er mehr.',
};
{ const felder = (t, fn) => { for (const teil of t.split(' ')) { const [xs, y] = teil.split(','), [a, b] = xs.split('-').map(Number); for (let x = a; x <= (b === undefined ? a : b); x++) fn(x, +y); } }; for (const id in GW_DING) { const k = KARTEN[id]; k.gwDing = {}; for (const [n, t] of GW_DING[id]) felder(t, (x, y) => { k.gwDing[x + ',' + y] = (id === 'strohweiler' ? 's_' : '') + n; k.taten[x + ',' + y] = 'gwAnsehen'; }); } }

// ---------- Gemalte Haustüren: jede Tür hat genau einen Satz ----------
const GW_KLOPF = {
  '10,3': '„Wir sind nicht da!“, ruft jemand. „Keiner von uns fünf!“', '46,4': 'Du klopfst. Drinnen klopft es zurück, genauso oft. Dann kichert es.', '48,5': 'Ein Schild: „Bitte dreimal klopfen.“ Nach dem dritten Mal sagt eine Stimme: „Danke. Das wollte ich nur mal wieder hören.“',
  '51,5': '„Ist das der Besuch?“ „Nein, das ist nur Klopfen.“ „Schade. Klopfen hatten wir gestern schon.“', '12,13': '„Moment, ich komme!“ Schritte. Eine Treppe. Noch eine Treppe. Dann werden die Schritte wieder leiser.', '15,13': '„Frisch gestrichen“, steht an der Tür. Jetzt steht deine Hand daneben.',
  '10,19': 'Hinter der Tür übt jemand eine Begrüßung. Nach „Herzlich“ fängt er jedes Mal wieder von vorn an.', '11,24': 'Drinnen wird es still. Dann flüstert jemand: „Ist da wer?“ Und jemand anders: „Frag nicht so laut. Sonst geht er.“', '12,32': 'Ein Kornspeicher. Du klopfst, und innen rutscht etwas nach. Du klopfst lieber nicht noch einmal.',
  '12,37': 'Auf der Fußmatte steht „Willkommen“. Sie ist so sauber, dass man sie nicht betreten möchte. Es hat auch noch keiner getan.', '28,36': '„Bitte klingeln!“, ruft es von drinnen. Es gibt keine Klingel. „Ich weiß!“, ruft es.', '46,21': 'Es riecht nach Kuchen. Eine Stimme mit vollem Mund antwortet. Du verstehst nur „später“ und „Krümel“.',
  '45,30': 'Der Türklopfer ist eine Katze aus Messing. Sie wird ungern gestört. Man sieht es ihr an.', '23,24': '„Wer da?“ Du sagst deinen Namen durch das Schlüsselloch. „Kenne ich nicht“, sagt das Schlüsselloch. „Aber schön, dass du es versuchst.“',
  '31,24': 'Aus dem Brotfenster schiebt sich ein Zettel: „Ausverkauft.“ Dahinter liegen vierzig Brote. Der Zettel ist nur für das gute Gefühl.', '32,31': 'Über der Tür wackelt der Kranhaken. „Unten bleiben!“, ruft es von oben. „Nein, rauf! Nein, doch unten!“ Dann seufzt es. „Es ist ohnehin nichts dran.“',
  '23,37': 'Die Werkstatt der Riesenmühle. Ein Zettel: „Bin kurz Öl holen.“ Das Öl läuft unter der Tür durch.',
};
for (const p in GW_KLOPF) KARTEN.grosswinden.taten[p] = 'gwKlopf'; KARTEN.grosswinden.taten['21,37'] = 'gwHebel';

Object.assign(EREIGNIS, {
  async gwKlopf(x, y) { ton(38, 0.07, 'square', 0.06); await pause(9); ton(38, 0.07, 'square', 0.06); await pause(14); await sag(GW_KLOPF[x + ',' + y]); },
  async gwAnsehen(x, y) { const t = GW_TEXT[W.karte.gwDing[x + ',' + y]], s = [].concat(typeof t === 'function' ? t() : t); if (s[0].startsWith('fn:')) return EREIGNIS[s[0].slice(3)](x, y); for (const q of s) await sag(q); },
  async gwVersteckt(f) { await rede(fl('gw_versteckt') ? ['Bist du immer noch da? Dann geht das Spiel ja jetzt zu dritt.', 'Leg dich hin. Und atme nicht wie ein Pferd.'] : ['Psst. Ich bin nicht da. Ich bin schon seit dem Frühstück nicht da.', 'Das ist das beste Versteck der Welt. Mich hat noch NIE jemand gefunden. ...Sucht er überhaupt noch?'], f.name); SP.flags.gw_versteckt = 1; gwLeute(W.karte, false); },
  // ---------- Versteckte Funde ----------
  async gwScheuche() {
    if (fl('fund_gw_scheuche')) return sag('Die Krähe wohnt jetzt in beiden Taschen. Sie hat einen Vorhang angebracht.');
    await sag('Die Vogelscheuche trägt einen guten Mantel. In der linken Tasche sind Krümel. In der rechten sitzt eine Krähe.'); await sag('Sie sieht dich lange an. Dann rückt sie ein Stück. Unter ihr liegt ein Goldsiegel. Es ist noch warm.'); SP.flags.fund_gw_scheuche = 1; ton(79, 0.2, 'square', 0.05); gib('goldsiegel', 1); await sag('Goldsiegel eingesteckt. Die Krähe hebt eine Kralle: Das bleibt unter uns.');
  },
  async gwWeide() {
    if (fl('fund_gw_weide')) return sag('Die Trauerweide lässt alles hängen. Aber sie wirkt, als hätte sie heute schon mit jemandem gesprochen.');
    await sag('In den Zweigen hängt ein Zettel: „Nicht trösten. Sie ist gern so.“'); if (!await frage('Trotzdem fragen, wie es ihr geht?')) return sag('Du respektierst das. Ein Blatt fällt dir auf die Schulter und bleibt liegen.');
    await sag('Es raschelt. Zwischen den Wurzeln steht eine Flasche Starker Sud mit einer Schleife. „Für den, der trotzdem fragt.“'); SP.flags.fund_gw_weide = 1; ton(79, 0.2, 'square', 0.05); gib('starksud', 1); await sag('Starker Sud eingesteckt.');
  },
  async swNadel() {
    if (fl('fund_sw_nadel')) return sag('Du könntest noch einmal hineingreifen. Dein Daumen ist dagegen.');
    await sag('Ein Heuwagen. Du greifst hinein. Autsch! Eine Nadel. Eine richtige Nadel im Heuhaufen, einfach so, beim ersten Griff.'); await sag('Viel besser versteckt sind die zwei Silbersiegel daneben. Die hätte wirklich niemand gefunden.'); SP.flags.fund_sw_nadel = 1; ton(79, 0.2, 'square', 0.05); gib('silbersiegel', 2); await sag('Zwei Silbersiegel eingesteckt. Die Nadel steckst du zurück. Irgendwer sucht die bestimmt noch.');
  },
  async gwBienen() { if (fl('gw_irmgard')) return sag('Irmgard sitzt auf dem mittleren Korb und lässt die Beine baumeln. Alle sechs.'); await sag('Drei Körbe, ein großes Gebrumm. Nur auf dem mittleren sitzt eine Biene ganz allein und tut nichts.'); await sag('Auf ihrem Rücken klebt ein winziges Schild. Du musst sehr nah heran: „Irmgard“.'); SP.flags.gw_irmgard = 1; },
  async gwBrunnen() { if (gwKonzert()) return sag('Das Wasser plätschert mit. Es ist ein bisschen zu früh dran, aber es meint es gut.'); await sag('Auf dem Grund liegen lauter Münzen. Alle von hier. Die Leute haben sich gegenseitig etwas gewünscht.'); },
  async swLinde() { await sag('Eine alte Linde mit einer Bank rundherum. In den Stamm ist ein Herz geschnitzt.'); await sag(SP.flags.q_sw_dienstag === 2 ? 'Neben „Halma“ steht jetzt ganz frisch: „Fünf Minuten noch.“ Jemand hat ein kleines Kissen dazugemalt.' : 'Darin stehen zwei Namen. Einer davon ist „Halma“. Der andere ist ein bisschen verschlafen geschrieben.'); },
  // ---------- Windkapelle ----------
  async gwInstrument(f) {
    const T = GW_TEILE[f.id]; if (!T) return; await rede(T[1], f.name); SP.flags[T[0]] = 1; f.fn = f.altesFn; await klaenge(T[2], T[3], T[4], 9);
    const n = ['gw_trompete', 'gw_pauke', 'gw_dreieck'].filter(q => fl(q)).length; await sag(n === 3 ? 'Alle drei machen mit. Sag Fidelius Bass im Probenhaus Bescheid.' : T[5] + ' ist dabei. Es fehlt noch: ' + gwFehlt() + '.');
  },
  // Wie bei Lumi in der Glaswüste: auf den Abend kann man zusammen warten
  async gwFidelius(f) {
    await rede(['Jeden Abend um sieben am Springbrunnen! Mit Schluss. Den Schluss haben wir nie geübt.', 'Er ist jedes Mal anders. Die Leute halten das für Absicht.'], f.name); await gwWarten(f);
  },
  async gwKonzert(f) {
    const erst = !fl('gw_gehoert'), L = {
      gw_k_fidelius: erst ? ['Psst. Und eins, und zwei... Du stehst genau richtig. Da hat noch nie jemand gestanden.', 'Das Stück heißt „Einer kommt bestimmt“. Der Titel war mal traurig gemeint.'] : ['„Einer kommt bestimmt“, vierter Satz. Den Schluss erfinden wir jeden Abend neu.', 'Heute war es fast derselbe wie gestern. Ich glaube, wir werden gut.'],
      gw_k_bertram: ['Moment, da ist noch Mehl drin.', '...Tröt. Siehst du? Jetzt schneit es.'], gw_k_eichbert: ['Bumm. Das war ich. Bumm. Das auch.', 'Beim dritten Bumm bekomme ich Hunger. Es ist halt mein Esstisch.'], gw_k_thekla: ['Ich habe sieben Takte Pause. Ich zähle sie laut, dann lernen die Tauben auch etwas.', 'Pling. Richtig! Setzen.'],
    }[f.id];
    await rede(L, f.name); if (!erst || f.id !== 'gw_k_fidelius') return; SP.flags.gw_gehoert = 1; await klaenge([67, 71, 74, 79, 78, 74, 79, 91], 0.6, 'triangle', 12);
    await sag('Sie spielen es ganz, mit Schluss. Beim letzten Ton hält sogar der Springbrunnen kurz die Luft an.'); await sag('Dann verbeugen sie sich vor dir. Alle vier. Ein bisschen zu tief, sie haben das lange nicht gemacht.'); heileTeam(); await sag('Dein Team hat bei jedem Bumm gehüpft und ist hellwach. Alle sind wieder munter.');
  },
  // ---------- Mühlensprache: der Hebel rechts neben der Tür der Riesenmühle ----------
  async gwHebel() {
    if (fl('gw_ruf')) return sag('Der Hebel steht noch genau da, wo du ihn gelassen hast. „Kommt wieder.“ Du fasst ihn lieber nicht an. Es stimmt ja schon.');
    await sag('Ein Hebel mit einem Griff aus Kupfer, blank vom Anfassen. Daneben: „Drei Stellungen sind ein Satz. Bitte vorher überlegen.“'); if (!await frage('Etwas sagen?')) return sag('Du überlegst noch. Die Mühle hat Zeit. Seit Jahren.');
    const Z = { w: 0.5, ziel: 0.5, fest: [] }, WINKEL = [0, -0.26, 0.26, Math.PI / 4]; let ab = false;
    await mitKulisse(() => gwFluegelBild(Z), async () => {
      for (let n = 0; n < 3; n++) {
        const i = await wahl(['Gerade, wie ein Plus', 'Kurz vor ganz oben', 'Kurz nach ganz oben', 'Schräg, wie offene Arme', 'Loslassen'], { x: 100, y: 78, w: 136, titel: ['Erste', 'Zweite', 'Dritte'][n] + ' Stellung' });
        if (i < 0 || i > 3) { ab = true; return; } const von = Z.w, zu = WINKEL[i]; ton(43, 0.4, 'sawtooth', 0.04); for (let t = 1; t <= 34; t++) { const q = t / 34; Z.w = von + (zu - von) * q * q * (3 - 2 * q); if (t % 9 === 0) ton(36 + n * 3, 0.12, 'triangle', 0.07); await pause(1); } Z.fest.push(i); ton(50 + n * 5, 0.25, 'triangle', 0.08); await pause(26);
      }
    });
    if (ab) return sag('Du lässt los. Die Flügel pendeln aus. Das heißt in Mühlensprache: „Ach, nichts.“');
    const [a, b, c] = Z.fest; if (a === 0 && b === 1 && c === 3) {
      SP.flags.gw_ruf = 1; await klaenge([60, 64, 67, 72, 76], 0.6, 'triangle', 11); await sag('Achtung. Freude. Offene Arme. Das Knarren läuft durch die ganze Stadt, von Dach zu Dach.'); ruettle(26, 0.02); await sag('Eine Mühle nach der anderen stellt ihre Flügel schräg. Unten auf dem Markt bleiben die Leute stehen.');
      await pause(30); await sag('Dann ist es still. Weit draußen, hinter den Feldern, blinkt etwas zurück. Einmal.'); gib('lichtsplitter', 1); await sag('Aus dem Spalt am Hebel rollt ein Lichtsplitter. Der hat wohl gewartet, bis jemand etwas zu sagen hat.'); gwDinge(W.karte); return gwLeute(W.karte, false);
    }
    if (a === 0 && b === 2) return sag('Achtung. Trauer. Überall in der Stadt nehmen die Leute den Hut ab. Jemand stellt dir eine Suppe hin. Du sagst, es war ein Versehen. Die Suppe darfst du behalten.');
    if (a === 0 && b === 0 && c === 0) return sag('Achtung. Achtung. Achtung. In drei Häusern gehen die Fenster auf. „WAS denn?“');
    if (a === 0 && b === 1) return sag('Achtung. Freude. Und dann? Ein Nachbar ruft herüber: „Fang noch mal an, der Schluss war genuschelt!“');
    if (a !== 0 && (b === 0 || c === 0)) return sag('Die kleine Mühle gegenüber wackelt mit den Flügeln: „Wie bitte?“ Man muss die Leute wohl zuerst aufmerksam machen.');
    if (a !== 0) return sag('Keiner schaut hin. Du hast einfach losgeredet.'); return sag('Die Flügel knarren etwas, das wie „Schrank“ klingt. In der Stadt schüttelt man freundlich den Kopf.');
  },
});
// Instrumente: Flagge, Text, Töne, Dauer, Klang, Name
const GW_TEILE = {
  gw_bertram: ['gw_trompete', ['Die Trompete? Damit fülle ich Mehl um. Das geht wunderbar. Nur haben die Brötchen jetzt alle dasselbe Lied im Bauch.', 'Spielen? Vor Leuten? Seit wann haben wir denn Leute? ...Ach. Dich. Gut. Einer ist die Mehrzahl von keiner.'], [67, 71, 74], 0.25, 'square', 'Die Trompete'],
  gw_eichbert: ['gw_pauke', ['Das ist keine Pauke, das ist mein Esstisch. Die Suppe macht darauf bumm.', 'Na gut. Aber hinterher trage ich sie wieder heim. Im Stehen essen ist kein Zustand.'], [36, 36, 31], 0.3, 'triangle', 'Die Pauke'],
  gw_thekla: ['gw_dreieck', ['Das Dreieck hängt an der Tafel. Drei Seiten, zwei Ecken und eine Lücke. Die Kinder fragen jeden Tag, was da hinauswill.', 'Ein TON? Das ist die beste Antwort, die ich je bekommen habe. Ich bringe es mit.'], [91, 96], 0.8, 'sine', 'Das Dreieck'],
};
const gwFehlt = () => [['gw_trompete', 'Bäcker Bertram mit der Trompete'], ['gw_pauke', 'Küfer Eichbert mit der Pauke'], ['gw_dreieck', 'Lehrerin Thekla mit dem Dreieck']].filter(q => !fl(q[0])).map(q => q[1]).join(', ');
{ const alt = zeichenVon; zeichenVon = function (f) { if (f.fn === 'gwInstrument') return '!'; if (f.fn === 'gwOdila') return ODILA.some(q => fl('karte_' + q.id) && !fl('odila_' + q.id)) || (fl('gm_lineal') && fl('odila_kennt') && !fl('odila_linie')) ? '!' : fl('odila_kennt') ? '' : '?'; return alt(f); }; }

// ---------- Odila Strich ----------
const ODILA = [
  { id: 'heide', name: 'Goldheide', lohn: [['goldsiegel', 1]], text: () => ['Die Goldheide! Da, wo ich sitze! Moment. Dann sitze ich ja irgendwo.', fl('seite5') ? 'Zwei Handschriften. Die eine drückt zu fest auf. Die andere hat gewackelt, vor Lachen. ...Kennst du jemanden, der so schreibt?' : 'Zwei Handschriften. Die eine drückt zu fest auf, die andere wackelt vor Lachen. So zeichnet kein Amt. So zeichnet man zu zweit auf einem Knie.', 'So. Jetzt sind wir drin. „Großwinden.“ Ich habe es doppelt dick gemalt. Das radiert keiner mehr in einer Mittagspause.'] },
  { id: 'frost', name: 'Frostkamm', lohn: [['frostkristall', 1]], text: ['Der Frostkamm! Huch, ist der kalt. Nicht das Land. Der Zettel.', '„Und kommt doch rein.“ Das steht da wirklich? Bei mir war an der Stelle die ganze Zeit ein Kaffeefleck. Ein sehr einladender.'] },
  { id: 'sand', name: 'Flimmersand', lohn: [['starksud', 3]], text: ['Der Flimmersand. Er rieselt schon auf den Tisch. Schön, dann muss ich die Dünen nicht zeichnen, nur pusten.', 'Eine Stadt mit tausend Toren? Ich male eins und schreibe „und so weiter“ daneben.'] },
  { id: 'asche', name: 'Aschenland', lohn: [['glutkern', 1]], text: ['Das Aschenland! Der Rand ist noch warm. Den lasse ich angekokelt, der ist ehrlich.', 'Alle dachten, das Land sei verbrannt. Dabei war es nur der Zettel.'] },
];
Object.assign(EREIGNIS, {
  async gwOdila(f) {
    const N = f.name || 'Odila Strich', rest = () => ODILA.filter(q => !fl('odila_' + q.id));
    if (!fl('odila_kennt')) {
      await rede(['Bleib so stehen! ...Schade. Jetzt habe ich dich gesehen. Dann kann ich dich nicht mehr zeichnen.', 'Odila Strich, Kartografin. Ich zeichne nur, was ich nicht gesehen habe. Alles andere kann ja jeder.', 'Aber eins muss ich wissen: Wo ist bei dir oben?'], N);
      const i = await wahl(['Da, wo der Himmel ist', 'Da, wo ich hinwill', 'Weiß ich nicht'], { x: 100, y: 66, w: 136, ab: false });
      await rede(['Himmel. Solide. Das sagen die Enten auch.', 'Wo du hinwillst! Dann stimmt die Karte nicht mehr, sobald du da bist. Wunderbar. Das trage ich ein.', 'Ehrlich. Die meisten zeigen einfach an die Decke.'][i], N);
      await rede(['Mir fehlen vier Länder. Es gibt sie noch. Es gibt nur keinen mehr, der sagt, wo.', 'Bring mir, was davon übrig ist. Ein Fetzen genügt. Den Rest kann ich mir gut nicht vorstellen, und genau so arbeite ich.', 'Der Schuhabdruck da auf der Karte? Der ist alt. Da ist mal jemand lachend quer drübergelaufen. In deiner Größe. ...Egal. Den Schuh gab es wohl öfter.'], N); SP.flags.odila_kennt = 1;
    }
    if (fl('gm_lineal') && !fl('odila_linie')) {
      SP.flags.odila_linie = 1; await sag('Du richtest aus, was der Leise mit dem Lineal gesagt hat: „Die Linie war schön.“'); await rede(['...Das hat er gesagt?', 'Er hat sie ganz vorsichtig weggemacht, weißt du. Mit einem weichen Tuch. Die anderen haben gekratzt.', 'Darum konnte ich sie nachziehen. Ich schicke ihm ein Lineal. Ein krummes. Er wird es verstehen.'], N);
    }
    let da = 0; for (const q of ODILA) {
      if (!fl('karte_' + q.id) || fl('odila_' + q.id)) continue; da = 1; ton(79, 0.3, 'square', 0.05); await sag('Du gibst ihr den Kartenfetzen: ' + q.name + '.'); await rede(typeof q.text === 'function' ? q.text() : q.text, N); SP.flags['odila_' + q.id] = 1; for (const [i, n] of q.lohn) gib(i, n); await klaenge([67, 72, 76, 79], 0.35, 'triangle', 8);
      await EREIGNIS.gwKarte(); await sag('Odila drückt dir etwas in die Hand: ' + q.lohn.map(([i, n]) => (n > 1 ? n + ' ' : '') + ITEMS[i].name).join(', ') + '.'); const r = rest().length; if (r) await rede(['', 'Ein Loch noch. Das ist das zugigste.', 'Noch zwei Löcher. Durch das eine zieht es.', 'Noch drei Löcher. Ich stelle schon mal Tee hin, das wird dauern.'][r], N);
    }
    if (!rest().length && !fl('odila_alle')) {
      await rede(['Vier Länder, vier Wege hinein. Den Weg hinaus habe ich vergessen einzuzeichnen. Mit Absicht.', 'Unten rechts ist noch Platz für den Namen. Da kommt deiner hin. Meiner steht schon auf dem Stift.', 'Und das hier ist für dich. Ich habe es für den aufgehoben, der die Karte fertig macht. Ich dachte, das wäre ich.'], N); SP.flags.odila_alle = 1; gib('goldsiegel', 5); gib('weckwurz', 2); SP.geld += 3000; await klaenge([60, 64, 67, 72, 76, 79, 84], 0.5, 'triangle', 9); return sag('Du erhältst 5 Goldsiegel, 2 Weckwurz und 3000 Marken.');
    }
    if (da) return; if (fl('odila_alle')) return rede(['Fertig ist ein Wort für Leute, die nicht vor die Tür gehen. Ich ziehe jeden Morgen eine Linie nach.', 'Heute deine. Du läufst übrigens nie geradeaus. Das sieht sehr hübsch aus.'], N);
    const r = rest().map(q => q.name); await rede('Mir ' + (r.length > 1 ? 'fehlen' : 'fehlt') + ' noch: ' + r.join(', ').replace(/, ([^,]*)$/, ' und $1') + '. Irgendwo da draußen klemmt so ein Fetzen und langweilt sich.', N);
  },
  async gwKarte() { const t0 = bildNr; await fenster({ merk: 'odilakarte', zeichne() { gwKarteMalen(Math.min(1, (bildNr - t0) / 40)); }, taste(k) { if ((k === 'a' || k === 'b') && bildNr - t0 > 12) { klick(); this.fertig(); } } }); },
});

// ---------- Aufgaben ----------
AUFGABEN.push(
  { id: 'gw_post', name: 'Empfänger unbekannt', geber: ['gw_haus_f', 'gw_gurdrun'], ab: () => true, bild: 'gwbrief', wort: 'Ein Brief mit rotem Stempel: „Ort unbekannt.“ Er hat Eselsohren und wirkt trotzdem stolz, weil er gereist ist.', dinge: [['grosswinden', 47, 6], ['grosswinden', 3, 29], ['grosswinden', 33, 42]],
    start: ['Jeden Morgen schicke ich hundert Briefe hinaus. Jeden Abend kommen sie zurück: „Ort unbekannt.“', 'Heute sind es nur siebenundneunzig. Entweder sind drei angekommen, oder der Wind hat sie. Ich tippe auf den Wind.', 'Er lässt sie immer am Rand der Stadt fallen. Oben rechts, ganz links und unten am Kanal. Suchst du sie mir?'],
    text: 'Finde drei verwehte Briefe am Rand von Großwinden: oben rechts hinter dem Teich, ganz links und unten am Kanal.',
    ende: ['Alle drei! Warte. Der hier ist gar nicht von mir. Fremde Schrift. Fremde Marke.', '„An alle in Großwinden, falls es euch gibt. Uns gibt es auch. Viele Grüße.“ Kein Absender.', 'Das ist der erste Brief seit... Entschuldige. Es zieht hier. Es zieht hier immer so in den Augen.'], lohn: [['silbersiegel', 3]], geld: 400 },
  { id: 'gw_honig', name: 'Ein Glas für Imme', geber: ['gw_haus_g', 'gw_melisse'], an: ['halle1', 'imme'], ab: () => fl('zeichen1'), ort: () => 'halle1', fertig: () => true,
    start: ['Du kennst Imme? Meine Nichte, die in Blätterdach die Halle hütet? Zu jedem Geburtstag schicke ich ihr ein Glas Honig.', 'Elf Gläser sind zurückgekommen. Dieses hier geht nicht mit der Post. Dieses geht mit dir.'], text: 'Bring das Glas Honig zu Hüterin Imme in die Halle von Blätterdach.',
    ende: ['Honig? Von Tante Melisse? ...Ich dachte, ich hätte sie mir ausgedacht. Damit wenigstens einer an meinen Geburtstag denkt.', 'Heide, Linde, ein bisschen Rauch. So hat ihre Küche gerochen. Das denkt man sich nicht aus.', 'Sag ihr, ich komme. Und sag ihr, ich bin gewachsen. Sonst näht sie mir wieder die Schürze mit den Enten.'], lohn: [['goldsiegel', 1], ['kraeutersud', 2]], geld: 500 },
  { id: 'gw_kapelle', name: 'Drei Stimmen fehlen', geber: ['gw_haus_k', 'gw_fidelius'], ab: () => true, ort: () => 'grosswinden', fertig: () => fl('gw_trompete') && fl('gw_pauke') && fl('gw_dreieck'),
    start: ['Und eins, und zwei, und... nein. Hörst du das? Da fehlen drei Stimmen. Man hört ganz deutlich, wie sie nicht spielen.', 'Bertram, Eichbert und Thekla haben ihre Instrumente noch. Sie benutzen sie nur für ANDERE Sachen.', 'Sag ihnen, dass jemand zuhört. Das glauben sie mir nicht mehr. Dir vielleicht.'],
    text: () => fl('gw_trompete') && fl('gw_pauke') && fl('gw_dreieck') ? 'Alle drei machen mit. Sag Fidelius Bass im Probenhaus Bescheid.' : 'Überrede die fehlenden Musiker in Großwinden. Es fehlt noch: ' + gwFehlt() + '.',
    ende: ['Alle drei? Mit INSTRUMENTEN? Und du hörst zu? Dann sind wir ausverkauft.', 'Heute Abend um sieben am Springbrunnen. Und morgen. Und übermorgen. Wir haben viel nachzuspielen. Und eins, und zwei...'], lohn: [['silbersiegel', 2], ['klartee', 2]], geld: 500 },
  { id: 'sw_dienstag', name: 'Seit Dienstag', geber: ['sw_haus_a', 'sw_halma'], an: ['mohnfelder', 'g:mohnfelderζ'], ab: () => true, ort: () => 'mohnfelder', fertig: () => true,
    start: ['Fünf Minuten, hat er gesagt. Am Dienstag. Ich halte sein Essen seitdem warm. Es ist jetzt sehr warm.', 'Bringst du es ihm? Er liegt in den Mohnfeldern. Geh einfach dahin, wo es schnarcht.'], text: 'Bring das warme Essen zum schlafenden Knecht in den Mohnfeldern.',
    ende: ['Zzz... es riecht nach Klößen... zzz... Moment. Ist heute Mittwoch?', 'Sie hat es WARM gehalten? Die ganze Zeit? Dann gehe ich. Gleich. Sofort. Ich nehme nur noch den Löffel mit.', 'Hier, das lag unter meinem Kopf. Ich habe mich schon gewundert, warum der Mohn so hart ist.'], lohn: [['goldsiegel', 1], ['weckwurz', 1]], geld: 300 },
);
for (const q of AUFGABEN) if (q.dinge && !q.bereit) aufgabeVorbereiten(q);
// Drei Briefe auf EINER Karte: neuesExtra erkennt ein Ding am Bildnamen, also bekommt jeder Brief seinen eigenen
{ const alt = aufgabenDinge, q = AUFGABEN.find(o => o.id === 'gw_post'); aufgabenDinge = function (id, k) { const D = q.dinge; q.dinge = null; try { alt(id, k); } finally { q.dinge = D; } D.forEach((d, i) => { if (d[0] === id) neuesExtra(k, 'gwbrief' + i, d[1], d[2], 'aufheben', 30, qStand(q) === 1 && !fl('s_' + q.id + i)); }); }; }
// Nach einer Abgabe sagen die Leute sofort das Neue
{ const alt = EREIGNIS.aufgabe; EREIGNIS.aufgabe = async function (f) {
  await alt(f); if (!W) return; gwPasst(GW_INNENWORT, f); if (W.karte.id === 'gw_haus_k' && gwKonzert()) await rede('Heute Abend, sagte ich? Es IST Abend! Ich muss los! Du auch!', f.name);
  else if (f.id === 'gw_fidelius' && SP.flags.q_gw_kapelle === 2) { gwFideliusDa(); await gwWarten(f); }
  if (W.karte.id === 'mohnfelder' && SP.flags.q_sw_dienstag === 2 && f.id === 'g:mohnfelderζ' && W.fig.includes(f)) { await sag('Er steht auf, geht drei Schritte, gähnt und dreht noch einmal um. Den Löffel. Dann läuft er wirklich los.'); staub(f.x, f.y, 8, ['#f0603e', '#fff2ee'], 0.8); W.fig = W.fig.filter(q => q !== f); }
}; }
{ const z = ZIELE.find(q => q.region === 'heide'); if (z) z.schritte.push({ t: 'Bring den Kartenfetzen zu Odila Strich. Ihr Kartenhaus steht in Großwinden ganz links: die Scheune mit dem riesigen Tor.', ok: () => fl('odila_heide'), ort: () => 'grosswinden' }); }
for (const r of ['frost', 'sand', 'asche']) { const z = ZIELE.find(q => q.region === r); if (z) z.schritte.push({ t: 'Der Kartenfetzen gehört auf die große Karte. Bring ihn Odila Strich in ihr Kartenhaus in Großwinden, in der Goldheide.', ok: () => fl('odila_' + r), ort: () => 'grosswinden' }); }

// ---------- Bilder ----------
// Kleine Druckbuchstaben, fünf Punkte breit und sieben hoch: für Schilder, die man wirklich lesen soll
const GW_BUCHSTABEN = { A: ['01110', '11011', '11011', '11111', '11011', '11011', '11011'], E: ['11111', '11000', '11000', '11110', '11000', '11000', '11111'], F: ['11111', '11000', '11000', '11110', '11000', '11000', '11000'], H: ['11011', '11011', '11011', '11111', '11011', '11011', '11011'], I: ['11', '11', '11', '11', '11', '11', '11'], K: ['11011', '11011', '11110', '11100', '11110', '11011', '11011'], L: ['11000', '11000', '11000', '11000', '11000', '11000', '11111'], N: ['10001', '11001', '11101', '11111', '10111', '10011', '10001'], O: ['01110', '11011', '11011', '11011', '11011', '11011', '01110'], R: ['11110', '11011', '11011', '11110', '11110', '11011', '11011'], S: ['01111', '11000', '11000', '01110', '00011', '00011', '11110'], U: ['11011', '11011', '11011', '11011', '11011', '11011', '01110'], W: ['10001', '10001', '10101', '10101', '11111', '11011', '10001'] };
const gwSchriftBreite = (t) => [...t].reduce((n, z) => n + GW_BUCHSTABEN[z][0].length + 1, -1);
function gwSchrift(B, t, x, y, P, v) { for (const z of t) { const M = GW_BUCHSTABEN[z]; M.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] === '1') B.p(x + i, y + j, P, v); }); x += M[0].length + 1; } }
// Der Hebel der Riesenmühle: ein Pfosten mit Messingbogen, drei Kerben und einem Kupfergriff. Nach dem Ruf bleibt er auf „Arme auf“ stehen
const gwHebelBild = (um) => () => heideBild('gwhebel' + um, 44, 66, (B) => {
  B.kugel(22, 59, 14, 5.4, HP.stein, { v: 0.5 }); B.kasten(16, 26, 12, 33, 3, HP.holz, (i, j) => 0.62 - i * 0.02 + heideFein(i * 3, j * 0.5) * 0.18); for (const y of [36, 50]) B.kasten(15, y, 14, 3, 1, HP.eisen, () => 0.6);
  for (let y = 10; y < 30; y++) for (let x = 6; x < 38; x++) { const r = Math.hypot(x + 0.5 - 22, (y + 0.5 - 28) * 1.05); if (r < 15.6 && y < 29) B.p(x, y, r > 13.4 || r < 4 ? HP.gold : HP.tuch, r > 13.4 ? 0.62 - (x - 22) * 0.012 : 0.74 - r * 0.012); }
  for (const a of [-1.05, 0, 1.05]) B.strich(22 + Math.sin(a) * 9, 28 - Math.cos(a) * 9, 22 + Math.sin(a) * 12.4, 28 - Math.cos(a) * 12.4, 1.8, HP.mohn, 0.5);
  const a = um ? 0.78 : -0.62, ex = 22 + Math.sin(a) * 23, ey = 28 - Math.cos(a) * 23; B.strich(22, 28, ex, ey, 4.4, HP.eisen, 0.5); B.kugel(22, 28, 4.6, 4.6, HP.kupfer, { v: 0.5 }); B.kugel(ex, ey, 5.8, 5.8, HP.kupfer, { v: 0.62 }); B.kugel(ex - 1.8, ey - 2, 1.7, 1.7, HP.kalk, { v: 0.9 }); B.rand(0.34);
}, [22, 61, 15, 4]);
EXTRA_BILD.gwhebel0 = gwHebelBild(0); EXTRA_BILD.gwhebel1 = gwHebelBild(1);
// Das Schild am Kaufhaus hängt an zwei Seilen vom Reetrand
EXTRA_BILD.gwallerlei = () => heideBild('gwallerlei', 78, 48, (B) => {
  B.strich(14, 1, 12, 14, 2, HP.halm, 0.6); B.strich(64, 1, 66, 14, 2, HP.halm, 0.6);
  const rund = (x) => Math.round(((x - 39) / 36) ** 2 * 3); for (let x = 3; x < 75; x++) { const s = rund(x), e = Math.min(x - 3, 74 - x), k = e < 3 ? 3 - e : 0; for (let y = 10 + s + k; y < 37 + s - k; y++) { const r = Math.min(y - 10 - s - k, 36 + s - k - y, e); B.p(x, y, r < 3 ? HP.holz : HP.tuch, r < 3 ? 0.66 - (y - 10) * 0.012 : 0.8 - (y - 12) * 0.006 + heideFein(x, y * 3) * 0.07); } }
  const wort = (t, y, P) => { let x = Math.round(39 - gwSchriftBreite(t) / 2); for (const z of t) { gwSchrift(B, z, x, y + rund(x + 2), P, 0.34); x += gwSchriftBreite(z) + 1; } }; wort('KAUFHAUS', 14, HP.mohn); wort('ALLERLEI', 25, HP.lila); B.rand(0.34);
});
function gwDinge(k) { const r = fl('gw_ruf'); k.taten['21,37'] = 'gwHebel'; k.extras = (k.extras || []).filter(e => !/^gw(hebel|allerlei)/.test(e.bild)).concat({ bild: 'gwhebel' + (r ? 1 : 0), x: 21, y: 37, vor: 31, mitte: 34 }, { bild: 'gwallerlei', x: 50, y: 12, vor: 33, mitte: 15 }); if (k.gwHebelStand !== undefined && k.gwHebelStand !== r) k.neu = true; k.gwHebelStand = r; }

// ---------- Mit Fidelius auf den Abend warten ----------
function gwFideliusDa() { if (SP.flags.q_gw_kapelle !== 2 || W.karte.id !== 'gw_haus_k') return; for (const f of W.fig) if (f.id === 'gw_fidelius') { if (f.fn === 'aufgabe') f.altFn = 'gwFidelius'; else f.fn = 'gwFidelius'; } }
async function gwWarten(f) {
  if (gwKonzert() || W.karte.id !== 'gw_haus_k') return; const t = SP.zeit % 2400, morgen = t >= 1200; if (!await frage(morgen && t < 1700 ? 'Bis morgen Abend um sieben hierbleiben?' : 'Bis heute Abend um sieben hierbleiben?')) return rede('Dann bis nachher. Wir fangen pünktlich an. Wir haben ja lange genug gewartet.', f.name);
  for (let i = 0; i <= 12; i++) { W.fade = i; await pause(2); } SP.zeit = Math.floor(SP.zeit / 2400) * 2400 + (morgen ? 2400 : 0) + 1206; W.fig = W.fig.filter(q => q !== f); W.fade = 12; await pause(20);
  await sag('Ihr übt den Schluss. Sieben Anläufe, sieben verschiedene. Fidelius ist sehr zufrieden.'); await sag('Dann ist es sieben, und er rennt los. Der Taktstock liegt noch da. Er dirigiert ohnehin mit den Augenbrauen.');
}

// ---------- Abendlicht und blasse Abdrücke ----------
// Ab kurz nach sechs wird es über den Dächern warm, um sieben brennen die ersten Fenster. Die richtige Dämmerung kommt danach
const gwAbend = () => { const t = SP.zeit % 2400, a = Math.max(0, Math.min(1, (t - 1110) / 110)); return t > 1700 ? 0 : a * a * (3 - 2 * a); };
const GW_ORT = { grosswinden: 1, strohweiler: 1 };
// Wer hinter einem Dach oder einer Krone steht, scheint als blasser Abdruck hindurch: der Spieler kräftiger als im übrigen Land, die Leute genauso
let GW_PROBE = null;
function gwVerdeckt(t, x, y) {                          // wie viel Prozent einer Figur auf diesem Feld hinter Dingen steckt
  const M = t.gwDeck || (t.gwDeck = new Map()), key = x + ',' + y; if (M.has(key)) return M.get(key);
  if (!GW_PROBE) { const c = document.createElement('canvas'); c.width = 24; c.height = 44; GW_PROBE = c.getContext('2d', { willReadFrequently: true }); } const X = GW_PROBE, l = x * 32 + 4, o = y * 32 - 14, u = y * 32 + 30; X.clearRect(0, 0, 24, 44);
  for (const d of t.dinge) if (d.y > u && d.b && !(t.dreht || []).includes(d) && d.x < l + 24 && d.x + d.b.width > l && d.t < o + 44 && d.t + d.b.height > o) if (!d.b.getContext) return 0; else X.drawImage(d.b, Math.round(d.x) - l, Math.round(d.t) - o);
  const D = X.getImageData(0, 0, 24, 44).data; let n = 0; for (let i = 3; i < D.length; i += 4) if (D[i] > 120) n++; const p = Math.round(n / (24 * 44) * 100); M.set(key, p); return p;
}
{ const alt = zeichneKarte; zeichneKarte = function (X, k, kx, ky, vw, vh, nr, bew, dunkel, danach) {
  if (!GW_ORT[k.id] || KARTEN[k.id] !== k || !W || W.karte !== k) return alt(X, k, kx, ky, vw, vh, nr, bew, dunkel, danach);
  const geist = !danach ? danach : () => {
    const t = k.teile; if (t) for (const f of W.fig) { if (f.wesen || !LOOK[f.look] || Math.abs(f.x - W.s.x) > 9 || Math.abs(f.y - W.s.y) > 7 || gwVerdeckt(t, f.x, f.y) < 30) continue; X.globalAlpha = 0.5; X.drawImage(figurBild(LOOK[f.look]), f.dir * FIG_FRAMES * FIG_W, 0, FIG_W, FIG_H, Math.round(f.px * 2) - kx - 8, Math.round(f.py * 2) - ky - 24, FIG_W, FIG_H); X.globalAlpha = 1; }
    danach(); danach(); danach(); };
  const an = gwAbend() * (1 - (dunkel || 0)); alt(X, k, kx, ky, vw, vh, nr, bew, Math.max(dunkel || 0, gwAbend() * 0.36), geist);
  if (an > 0) { X.fillStyle = 'rgba(255,226,140,' + (0.72 * an).toFixed(3) + ')'; for (const o of k.teile.dinge) if (o.fenster && o.x < kx + vw && o.x + o.b.width > kx && o.t < ky + vh && o.t + o.b.height > ky) for (const f of o.fenster) X.fillRect(o.x - kx + f[0], o.t - ky + f[1], f[2], f[3]); }
}; }

EXTRA_BILD.gwbrief = EXTRA_BILD.gwbrief0 = EXTRA_BILD.gwbrief1 = EXTRA_BILD.gwbrief2 = () => heideBild('gwbrief', 34, 26, (B) => {
  B.feld([[4, 7], [30, 4], [31, 20], [6, 23]], HP.kalk, (x, y) => 0.72 - (x - 4) * 0.005 - (y - 4) * 0.008 + heideFein(x, y) * 0.08); B.zug(4, 7, 14, 17, 18, 15, 1.4, HP.holz, 0.6); B.zug(18, 15, 24, 12, 30, 4, 1.4, HP.holz, 0.6); B.kugel(24, 17, 4, 4, HP.mohn, { v: 0.5 }); B.strich(22, 16, 26, 18, 1, HP.kalk, 0.8); B.rand(0.36);
}, [18, 22, 13, 4]);
// Die vier Flügel von nahem: gemalt in Stoffbahnen, die Welle in der Mitte
const gwFluegel = () => heideBild('gwfluegel', 62, 190, (B) => {
  B.strich(31, 4, 31, 186, 5, HP.holz, 0.6); for (let i = 0; i < 9; i++) B.strich(31, 12 + i * 15, 56 - Math.sin(i / 8 * 3.1) * 3, 14 + i * 15, 2.2, HP.holz, 0.55);
  for (let i = 0; i < 5; i++) { const y = 10 + i * 25; B.feld([[34, y], [57 - (i % 2) * 2, y + 2 + (i % 3)], [55 + (i % 2) * 2, y + 25], [34, y + 23]], i % 2 ? HP.mohn : HP.kalk, (x, yy) => 0.7 - (x - 34) * 0.006 + Math.sin(yy * 0.24 + x * 0.05) * 0.06 + heideFein(x, yy) * 0.07); }
  B.zug(57, 10, 60, 70, 55, 136, 2.4, HP.holz, 0.66); B.rand(0.34);
});
const gwNabe = () => heideBild('gwnabe', 44, 44, (B) => { B.kugel(22, 22, 19, 19, HP.kupfer, { v: 0.44 }); B.kugel(20, 19, 9, 9, HP.gold, { v: 0.5 }); B.rand(0.34); });
function gwFluegelBild(Z) {
  const g = ctx.createLinearGradient(0, 0, 0, 160), n = gwZeit(), F = n === 3 ? ['#141a34', '#2c3458'] : n === 2 ? ['#c86a4a', '#f4c884'] : ['#7ab4d8', '#e4ecd4']; g.addColorStop(0, F[0]); g.addColorStop(1, F[1]); ctx.fillStyle = g; ctx.fillRect(0, 0, 240, 160);
  ctx.fillStyle = n === 3 ? '#1e2848' : '#6a86c0'; ctx.beginPath(); ctx.moveTo(-8, 160); ctx.quadraticCurveTo(0, 70, 26, 58); ctx.quadraticCurveTo(52, 48, 78, 58); ctx.quadraticCurveTo(104, 72, 110, 160); ctx.fill(); ctx.fillStyle = n === 3 ? '#26345a' : '#8aa4d8'; ctx.beginPath(); ctx.moveTo(14, 160); ctx.quadraticCurveTo(18, 84, 40, 64); ctx.quadraticCurveTo(50, 90, 44, 160); ctx.fill();
  const b = gwFluegel(); for (let i = 0; i < 4; i++) { ctx.save(); ctx.translate(52, 78); ctx.rotate(Z.w + i * Math.PI / 2 + Math.sin(bildNr / 50) * 0.008); ctx.drawImage(b, -13, -84, 26, 80); ctx.restore(); } heideMalKlein(gwNabe(), 41, 67);
  if (Z.fest.length) { mb(holzTafel(248, 30, false, 5), 108, 8); mt(Z.fest.map(i => ['Achtung', 'Freude?', 'Trauer?', 'Arme auf'][i]).map((t, i) => i ? '...' : 'Es knarrt ...').join(' '), 118, 12, { g: 7 }); }
}
// Odilas große Karte: ein Pergament mit vier Ländern. Was fehlt, ist nur gestrichelt
function gwKarteMalen(t) {
  ctx.fillStyle = 'rgba(20,12,10,' + (0.6 * t).toFixed(2) + ')'; ctx.fillRect(0, 0, 240, 160); ctx.save(); ctx.globalAlpha = t; mb(pergament(420, 280, 41), 15, 10);
  const b = stoff('gwkarte' + ODILA.map(q => fl('odila_' + q.id) ? 1 : 0).join(''), () => {
    const c = document.createElement('canvas'); c.width = 420; c.height = 280; const X = c.getContext('2d'), r = mulberry(917), blob = (cx, cy, rx, ry, s) => { const P = []; for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, d = 0.86 + 0.24 * hashI(i, s, 5); P.push([cx + Math.cos(a) * rx * d, cy + Math.sin(a) * ry * d]); } X.beginPath(); for (let i = 0; i < 14; i++) { const p = P[i], q = P[(i + 1) % 14], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; if (!i) X.moveTo((P[13][0] + p[0]) / 2, (P[13][1] + p[1]) / 2); X.quadraticCurveTo(p[0], p[1], m[0], m[1]); } X.closePath(); };
    const tinte = '#5a3a24', strich = (P, w, f) => { X.strokeStyle = f || tinte; X.lineWidth = w || 2; X.lineCap = X.lineJoin = 'round'; X.beginPath(); P.forEach((p, i) => i ? X.quadraticCurveTo(p[2] === undefined ? p[0] : p[2], p[3] === undefined ? p[1] : p[3], p[0], p[1]) : X.moveTo(p[0], p[1])); X.stroke(); };
    X.globalAlpha = 0.9; blob(210, 146, 62, 42, 3); X.fillStyle = '#a8b878'; X.fill(); X.strokeStyle = tinte; X.lineWidth = 2; X.stroke(); X.fillStyle = tinte; X.font = 'bold 12px serif'; X.textAlign = 'center'; for (let i = 0; i < 9; i++) { const x = 172 + (i % 5) * 19 + hashI(i, 4, 9) * 10 - 5, y = 126 + (i / 5 | 0) * 32 + hashI(i, 7, 2) * 16 - 6; X.fillStyle = '#6a8a4a'; X.beginPath(); X.arc(x, y, 6, 0, 7); X.arc(x + 6, y + 2, 5, 0, 7); X.fill(); strich([[x + 2, y + 5], [x + 2, y + 11]], 2); }
    const O = { heide: [104, 78, 76, 46, '#e8c464'], frost: [316, 78, 76, 46, '#c4d8e8'], sand: [104, 212, 76, 42, '#e8b878'], asche: [316, 212, 76, 42, '#b89a90'] };
    for (const q of ODILA) {
      const [x, y, rx, ry, f] = O[q.id], da = fl('odila_' + q.id); blob(x, y, rx, ry, q.id.length * 7); if (!da) { X.setLineDash([5, 7]); X.strokeStyle = 'rgba(90,58,36,0.55)'; X.lineWidth = 2; X.stroke(); X.setLineDash([]); X.fillStyle = 'rgba(90,58,36,0.5)'; X.font = 'bold 30px serif'; X.fillText('?', x, y + 10); continue; }
      X.fillStyle = f; X.fill(); X.strokeStyle = tinte; X.lineWidth = 2.4; X.stroke(); X.save(); blob(x, y, rx, ry, q.id.length * 7); X.clip();
      if (q.id === 'heide') { for (let i = 0; i < 26; i++) { const a = x - 66 + i * 5.2, b = y + 24 + hashI(i, 2, 3) * 8; strich([[a, b], [a + 2, b - 12, a - 1, b - 6]], 1.6, '#a87820'); } X.fillStyle = '#c8603a'; X.beginPath(); X.moveTo(x - 9, y + 16); X.lineTo(x - 5, y - 12); X.lineTo(x + 5, y - 12); X.lineTo(x + 9, y + 16); X.fill(); X.fillStyle = '#4a68a8'; X.beginPath(); X.arc(x, y - 13, 7, Math.PI, 0); X.fill(); for (let i = 0; i < 4; i++) { const w = 0.78 + i * Math.PI / 2; strich([[x, y - 14], [x + Math.cos(w) * 24, y - 14 + Math.sin(w) * 24]], 4, '#fff4dc'); strich([[x, y - 14], [x + Math.cos(w) * 24, y - 14 + Math.sin(w) * 24]], 1.6); } }
      if (q.id === 'frost') for (const [a, h] of [[-40, 30], [38, 34], [-4, 50]]) { X.fillStyle = '#7a94b8'; X.beginPath(); X.moveTo(x + a - h * 0.8, y + 26); X.quadraticCurveTo(x + a - 6, y + 20 - h, x + a, y + 22 - h); X.quadraticCurveTo(x + a + 8, y + 24 - h, x + a + h * 0.8, y + 26); X.fill(); X.fillStyle = '#ffffff'; X.beginPath(); X.moveTo(x + a - h * 0.26, y + 34 - h * 0.86); X.quadraticCurveTo(x + a, y + 14 - h, x + a + h * 0.28, y + 34 - h * 0.86); X.quadraticCurveTo(x + a + 4, y + 30 - h * 0.7, x + a, y + 36 - h * 0.8); X.fill(); }
      if (q.id === 'sand') { for (let i = 0; i < 4; i++) strich([[x - 70, y + 2 + i * 9], [x, y + 4 + i * 9, x - 36, y - 12 + i * 9], [x + 70, y + i * 9, x + 36, y + 18 + i * 9]], 2, '#b87838'); X.fillStyle = '#c87a4a'; X.beginPath(); X.moveTo(x - 15, y + 4); X.lineTo(x - 15, y - 12); X.quadraticCurveTo(x, y - 34, x + 15, y - 12); X.lineTo(x + 15, y + 4); X.fill(); X.fillStyle = '#5a2e24'; X.beginPath(); X.moveTo(x - 6, y + 4); X.quadraticCurveTo(x, y - 20, x + 6, y + 4); X.fill(); }
      if (q.id === 'asche') { X.fillStyle = '#5a4448'; X.beginPath(); X.moveTo(x - 46, y + 26); X.quadraticCurveTo(x - 14, y + 8, x - 10, y - 16); X.lineTo(x + 12, y - 16); X.quadraticCurveTo(x + 18, y + 10, x + 48, y + 26); X.fill(); strich([[x, y - 15], [x + 7, y + 22, x - 9, y + 4]], 5, '#f07830'); X.fillStyle = 'rgba(120,96,96,0.7)'; for (const [a, b, d] of [[2, -26, 8], [12, -33, 7], [-5, -34, 6]]) { X.beginPath(); X.arc(x + a, y + b, d, 0, 7); X.fill(); } }
      X.restore(); X.fillStyle = tinte; X.font = 'bold 13px serif'; X.fillText(q.name, x, y + ry + 13);
    }
    for (const [a, b, d, e, m, n] of [[166, 108, 178, 124, 170, 118], [254, 108, 242, 124, 250, 118], [166, 188, 178, 170, 170, 178], [254, 188, 242, 170, 250, 178]]) { X.setLineDash([4, 5]); strich([[a, b], [d, e, m, n]], 2.4, '#a8483a'); X.setLineDash([]); }
    if (fl('odila_alle')) { X.font = 'italic bold 13px serif'; X.fillStyle = '#7a3a2a'; X.fillText('gezeichnet: ' + (SP.name || 'Du'), 210, 268); } return c;
  }); mb(b, 15, 10); ctx.restore();
}
// Noten steigen vom Springbrunnen auf, solange die Kapelle spielt
{ const alt = zeichneStimmung; zeichneStimmung = function (k, kx, ky, dunkel) {
  const a = GW_ORT[k.id] ? gwAbend() * (1 - dunkel) : 0; if (a > 0) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = a * 0.7; const g = ctx.createLinearGradient(0, 0, 240, 160); g.addColorStop(0, '#ffd2a0'); g.addColorStop(1, '#f6b0a4'); ctx.fillStyle = g; ctx.fillRect(0, 0, 240, 160); ctx.restore(); }
  alt(k, kx, ky, dunkel); if (k.id !== 'grosswinden' || UI.length || !W.fig.some(f => f.id === 'gw_k_fidelius')) return;
  for (let i = 0; i < 7; i++) { const f = GW_BAND[i % 4], t = ((bildNr + i * 47) % 260) / 260, x = f.x * 16 + 8 - kx / 2 + Math.sin(t * 9 + i) * 7 + (i % 3 - 1) * 5, y = f.y * 16 - 14 - ky / 2 - t * 46; if (x < -8 || x > 248 || y < -12 || y > 168) continue; ctx.save(); ctx.globalAlpha = Math.min(1, t * 6, (1 - t) * 2.4); ctx.translate(x, y); ctx.rotate(Math.sin(t * 7 + i) * 0.25); for (const [d, c] of [[0.7, '#3a2418'], [0, ['#fff0b0', '#ffc890', '#ffffff'][i % 3]]]) { ctx.fillStyle = ctx.strokeStyle = c; ctx.lineWidth = 0.9 + d; ctx.beginPath(); ctx.ellipse(0, 0, 2.2 + d, 1.6 + d, -0.4, 0, 7); ctx.fill(); ctx.beginPath(); ctx.moveTo(1.8, -0.4); ctx.lineTo(1.8, -7); ctx.quadraticCurveTo(4.6, -6, 4.4, -3.4); ctx.stroke(); } ctx.restore(); }
}; }
