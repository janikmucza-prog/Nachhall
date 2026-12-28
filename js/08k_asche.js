'use strict';
// ===================================================================
// NACHHALL  -  Ereignisse: Stadt und Dorf des Aschenlands (außen). Räume: js/08k_asche_innen.js
// Hammerglut ist die Stadt, die nicht aufhören kann. Rußheim ist das Dorf, das zu Fuß unterwegs ist.
// Flaggen: hg_keil (Keil geschmiedet), hg_versuche, hg_buch (Buch von Flüster), hg_glut (Schritte, die die Glut noch hält), hg_ofen0 bis 2, hg_mahl (Tag der letzten Mahlzeit),
//   hg_nachttag (Tag, an dem Norbert zugesagt hat), hg_mahltag (Tag, an dem der Keil hineinkam), rh_gefunden (kleines Haus gegrüßt), rh_versuche, Funde fund_hg_kohle, fund_hg_schrott, fund_hg_hof, fund_rh_matte
// Aufgaben: hg_mahlzeit, hg_nachtschicht, hg_buch, hg_glut, rh_haus.
// Nach hg_mahlzeit schlägt jeden Mittag der Große Hammer, von zwölf bis zwei wird am Kessel gegessen. Abends strecken in Rußheim die Häuser die Beine.
// Aufbau: Felder, Aussehen, Tageszeit und Plätze, Sätze, Anklopfen, Ansehen, Gluttragen, Schmieden, Aufgaben, Bilder, Einhängen.
// Alle Namen hier beginnen mit hg, HG oder rh.
// ===================================================================

// ---------- Felder und Tore: der Boden bleibt Punkt für Punkt der aus dem Entwurf ----------
{
  const setze = (id, L) => { for (const [x, y, c] of L) KARTEN[id].z[y][x] = c; }, aufraeumen = (id) => { const k = KARTEN[id]; k.taten = k.taten || {}; k.tore = k.tore.filter(t => (t[1] !== 0 && t[1] !== k.h - 1) || '=:'.includes(k.z[t[1]][t[0]])); };
  setze('hammerglut', [[39, 0, ':'], [40, 0, ':'], [41, 0, ':'], [20, 45, ':'], [21, 45, ':'], [22, 45, ':'], [25, 36, '|'], [50, 25, 'k']]); setze('russheim', [[15, 0, '#'], [11, 29, '#'], [11, 28, '#'], [11, 27, '#']]);
  aufraeumen('hammerglut'); aufraeumen('russheim');
  const alt = frei; frei = function (x, y) { return W.karte.id === 'hammerglut' && ((x === 25 && y === 36) || (x === 50 && y === 25)) ? true : alt(x, y); };      // Große Esse und Glutmesser: die Türen sind gemalt, man geht trotzdem hinein
}
const HG_ORT = { hammerglut: 1, russheim: 1 }, hgHier = (k) => !!k && !!HG_ORT[k.id] && KARTEN[k.id] === k;
// Die Streu am Boden macht um Leute einen Bogen. Hier gehen die Leute umher, also wird der Boden ohne sie gemalt
{ const alt = kartenTeile; kartenTeile = function (k) { if ((k.teile && !k.neu) || !HG_ORT[k.id]) return alt(k); const F = k.figuren; k.figuren = []; try { return alt(k); } finally { k.figuren = F; } }; }

// ---------- Aussehen ----------
Object.assign(LOOK, {
  hg_gisbert: { haar: '#8a7a70', hemd: '#3a5a6a', hose: '#2a3440', hut: '#2e4a58' }, hg_leberecht: { haar: '#e0d8d0', hemd: '#7a3a3a', hose: '#3a2c34', hut: '#5a2a30' }, hg_ortrud: { haar: '#c86a3a', hemd: '#5a4a5a', hose: '#e8b060', lang: true, hut: '#e8b060' },
  hg_henriette: { haar: '#4a3428', hemd: '#4a8a80', hose: '#6a4a3a', lang: true, hut: '#d8a048' }, hg_jakob: { haar: '#2a2226', hemd: '#2e2a34', hose: '#3e3844', hut: '#1e1a24' }, hg_dietlinde: { haar: '#e8c070', hemd: '#c8583a', hose: '#f0dcc0', lang: true },
  hg_hannelore: { haar: '#9a92a0', hemd: '#8a6a9a', hose: '#4a3a5a', lang: true, hut: '#c8a8d0' }, hg_ingeborg: { haar: '#a84a2a', hemd: '#d8a040', hose: '#4a4450', lang: true, hut: '#d8a040' },
  rh_frieder: { haar: '#d89a4a', hemd: '#5a9a5a', hose: '#6a4a3a' }, rh_edgar: { haar: '#6a5a50', hemd: '#c87a3a', hose: '#4a4a5a', hut: '#8a6a4a' }, rh_kunibert: { haar: '#f0e8e0', hemd: '#f4ecdc', hose: '#e8a08a' },
  rh_kleines: { haus: 1 },
});

// ---------- Tageszeit: vormittags, nachmittags, abends (ab 19 Uhr), nachts. Dazu die Mahlzeit von zwölf bis zwei, sobald der Hammer wieder schlägt ----------
const hgN = (id) => SP.flags['q_' + id] === 2, hgStunde = () => (7 + (SP.zeit % 2400) / 100) % 24, hgTag = () => Math.floor((SP.zeit + 700) / 2400) + 1;
const hgMahlTag = () => Math.floor((SP.zeit - 700) / 2400), hgMahlWar = () => hgN('hg_mahlzeit') && (SP.flags.hg_mahltag === undefined || hgMahlTag() > SP.flags.hg_mahltag);      // der erste Mittag mit Hammerschlag ist vorbei (hg_mahltag: Tag der Abgabe, alte Stände haben ihn nicht)
const hgMittag = () => hgStunde() >= 12 && hgStunde() < 14, hgZeit = () => nacht() ? 3 : hgN('hg_mahlzeit') && hgMittag() ? 4 : hgStunde() >= 19 ? 2 : hgStunde() >= 13 ? 1 : 0;
// Je Person fünf Plätze [x, y, Blick]: vormittags, nachmittags, abends, nachts, Mahlzeit. null = zu Hause. Wer hier fehlt, ist immer da
const HG_TAG = {
  hg_gisbert: [[38, 5, 3], [38, 5, 3], [38, 5, 3], null, [38, 5, 3]],
  hg_leberecht: [[17, 11, 0], [17, 11, 0], [17, 11, 0], [17, 11, 0], [21, 21, 1]],
  hg_ortrud: [[26, 19, 2], [26, 19, 2], [26, 19, 2], [26, 19, 2], [26, 19, 2]],
  hg_leise: [[37, 14, 2], [37, 14, 2], null, null, null],
  hg_henriette: [[40, 15, 0], [40, 15, 0], null, null, null],
  hg_jakob: [[46, 27, 1], [22, 11, 1], [30, 40, 0], null, [46, 27, 1]],
  hg_dietlinde: [[33, 28, 0], [33, 28, 0], [33, 28, 0], null, null],
  hg_hannelore: [[26, 41, 2], [26, 41, 2], [26, 41, 2], null, [26, 41, 2]],
  hg_ingeborg: [[12, 20, 3], [6, 20, 1], null, null, null],
  hg_wendel: [[12, 38, 3], [34, 40, 3], null, null, [12, 38, 3]],
  hg_lisa: [[14, 38, 2], [36, 40, 2], null, null, [14, 38, 2]],
  hg_norbert: [null, null, null, [26, 19, 2], null],
  hg_thorhild: [null, null, null, null, [19, 21, 3]],
  rh_frieder: [[19, 14, 0], [19, 14, 0], [24, 14, 0], null, [19, 14, 0]],
  rh_edgar: [[13, 19, 3], [13, 19, 3], [13, 19, 3], null, [13, 19, 3]],
  rh_kunibert: [[23, 16, 0], [12, 9, 0], [23, 16, 0], [16, 21, 0], [23, 16, 0]],
};
// Wer erst durch eine Aufgabe dazukommt
const HG_SPAETER = [
  { id: 'hg_norbert', karte: 'hammerglut', look: 'ai_norbert', name: 'Norbert Spät, Nachtschicht', fn: 'hgSteht', ab: () => hgN('hg_nachtschicht'), text: ['Ruhige Nacht. Der Kessel blubbert, ich nicke. Mehr muss man nicht bereden.', 'Fay hat um zehn „Gute Nacht“ gesagt. Zu MIR. Jetzt übt sie noch das Gehen. Bis zur Tür klappt es schon.'] },
  { id: 'hg_thorhild', karte: 'hammerglut', look: 'ai_thorhild', name: 'Schmiedemeisterin Thorhild Esser', fn: 'hgMahl', ab: () => hgN('hg_mahlzeit'), text: ['Ich sitze. Ich esse. Von hier unten ist die Esse riesig. Und ich dachte all die Jahre, ich wäre das.', 'Und jetzt HABE ich Hunger. Sag das keinem. Den Witz mit dem Namen hatte ich gerade erst hinter mir.'] },
  { id: 'rh_kleines', karte: 'hammerglut', platz: [43, 36, 0], look: 'rh_kleines', name: 'Kleines Haus', fn: 'rhGruss', ab: () => SP.flags.q_rh_haus === 1 && !fl('rh_gefunden'), text: ['...'] },
  { id: 'rh_kleines', karte: 'russheim', platz: [20, 16, 0], look: 'rh_kleines', name: 'Kleines Haus', ab: () => hgN('rh_haus'), text: ['Das kleine Haus sieht dich an. Mit dem einzigen Fenster, das es hat.', 'Es wackelt mit der Fußmatte.'] },
];

// ---------- Was die Leute sagen, wenn sich etwas getan hat. Der erste passende Eintrag gilt ----------
const hgWarm = () => fl('asche_fertig'), hgNachtWar = () => hgN('hg_nachtschicht') && SP.flags.hg_nachttag !== hgTag();      // hgNachtWar: Norbert hatte schon mindestens eine Nacht
const HG_WORT = {
  hg_gisbert: [[() => hgZeit() === 4, ['Mahlzeit! Die Grenze ist bis zwei zu Tisch. Wer jetzt schmuggelt, soll sich bitte leise schämen.', 'Meine Suppe habe ich ordentlich verzollt. Ein Löffel ging ans Amt. Das Amt bin ich.']], [hgWarm, ['Der Berg ist warm. Und es rieselt. ASCHE! Ich habe Formulare ausgepackt, die noch zusammenklebten.', 'Drei Flocken, vierzehn Seiten. Den schönsten Tag meiner Laufbahn habe ich in dreifacher Ausfertigung.']]],
  hg_leberecht: [
    [() => hgZeit() === 4, ['Mahlzeit! Zwischen zwölf und zwei steht hinter jedem Namen ein Strich. Ein waagerechter. Das heißt: liegt.', 'Ich selbst esse im Dienst. Die Suppe hat sich ordnungsgemäß eingetragen.']],
    [() => hgN('hg_nachtschicht') && hgZeit() === 3, ['Spät, N. Pünktlich. Ich habe den Haken dreimal nachgezogen, damit er hält.', 'Und ich könnte jetzt auch heimgehen. Morgen. Ich taste mich heran.']],
    [() => hgN('hg_nachtschicht') && !hgNachtWar(), ['Er kommt? Heute? Um ZEHN? Dann muss ich den Bleistift noch einmal spitzen.', 'So. Jetzt ist er spitz. Und sehr kurz. Es wird für genau einen Haken reichen.']],
    [hgNachtWar, ['Früh: da. Spät: da. Nacht: DA. Die Liste ist voll. Ich habe sie eingerahmt und eine neue angefangen.', 'Zum ersten Mal wusste ich abends nicht, worauf ich warte. Da bin ich spazieren gegangen. Bis zur Laterne.']],
    [() => hgZeit() === 3, ['Zweiundzwanzig Uhr, Nachtschicht. Bitte eintreten. ...Bitte eintreten.', 'Ich sage es jede Nacht. Man soll nicht behaupten, es wäre nicht ausgerufen worden.']]],
  hg_ortrud: [
    [() => hgZeit() === 4, ['Mahlzeit! Ich habe die Suppe an den Kessel gestellt, dann muss ich ihn nicht allein lassen.', 'Er hat auch einen Teller. Er rührt ihn nicht an. Aber er riecht daran.']],
    [() => hgZeit() === 3, ['Nachts wache ich auch. Einer muss ja. Es war mal jemand anders eingeteilt.', 'Ich schlafe im Stehen, immer ein Auge nach dem anderen. Das linke ist ausgeruhter.']],
    [hgWarm, ['Der Berg heizt von unten mit. Ich habe heute zum ersten Mal einen Scheit ZURÜCKgelegt.', 'Der Kessel schnurrt seitdem. Ich habe nicht gewusst, dass er das kann. Er auch nicht.']],
    [hgNachtWar, ['Nachts passt jetzt Norbert auf. Ich lag gestern im BETT. Mit beiden Augen gleichzeitig zu.', 'Um drei bin ich kurz herüber, nachsehen. Er hat gesagt: „Alles warm.“ Da konnte ich wieder gehen.']]],
  hg_leise: [[hgWarm, ['Das Eisen ist heute so weich. Ich glaube, der Berg redet ihm gut zu.', 'Mein erster Nagel ist fertig. Er ist krumm. Die Meisterin sagt, dann hält er wenigstens etwas fest.']]],
  hg_henriette: [[hgWarm, ['Seit die Öfen wieder angehen, wollen alle Schrauben! Ich kann doch nicht einfach irgendwen mitgeben!', 'Gestern habe ich eine Sture verkauft. An einen Sturen. Die beiden melden sich jeden Tag.']]],
  hg_jakob: [
    [() => hgZeit() === 4, ['Mahlzeit! Zum Rauch kommt jetzt der Suppendampf. Den zähle ich nicht mit. Der hat Pause.', 'Dafür zähle ich die Löffel. Einer hat dauernd gefehlt. Den hatte ich im Mund.']],
    [() => hgWarm() && hgN('hg_glut'), ['ZEHN! Alle zehn Großen! Und die drei Kleinen, die auf der Liste mit dem Blümchenrand!', 'Zehn und drei. Ich habe fünfmal gezählt und dann meine Mutter geholt. Ohne Pfeife!']],
    [hgWarm, ['ZEHN! Alle zehn Großen! Ich habe fünfmal gezählt und dann meine Mutter geholt. Ohne Pfeife!', 'Und der vierte hustet nicht mehr. Er hat sich nur geräuspert. Die ganze Zeit. Er wollte etwas sagen.']],
    [() => hgN('hg_glut'), ['Drei neue Rauchfahnen! Ganz kleine. Sie stehen nicht auf meiner Liste. Das sind ja nur HÄUSER.', 'Ich habe ihnen eine eigene Liste angelegt. Eine mit Blümchenrand.']]],
  hg_dietlinde: [[hgWarm, ['Die Lava zieht wieder richtig! Eine Sekunde, und die Wurst ist durch. Früher konnte man dabei noch einen Brief schreiben.', 'Ich brauche eine längere Gabel. Die hier wird neuerdings von beiden Seiten braun.']]],
  hg_ingeborg: [[hgWarm, ['Der Kessel hat die Kohle GENOMMEN. Einfach so. Ich stand da mit der leeren Lore und hatte keinen Rückweg im Kopf.', 'Leer rollt sie ganz anders. Sie quietscht. Ich glaube, sie kichert.']]],
  hg_wendel: [[() => hgN('hg_mahlzeit'), ['Mahlzeit können wir schon! Man setzt sich hin, und dann ist man dran mit Sitzen.', 'Feierabend üben wir noch. Lisa ist schon beim zweiten „Haaach“.']]],
  hg_lisa: [
    [() => hgN('hg_mahlzeit') && !hgMahlWar() && hgZeit() !== 4, ['Der Große Hammer hat BUMM gemacht! Und mittags macht er es zwölfmal. Ich zähle mit den Fingern mit.', 'Es sind zu wenige. Wendel leiht mir zwei.']],
    [() => hgN('hg_mahlzeit'), ['Mama hat sich vorhin HINGESETZT. Am hellen Tag. Ich habe ihr eine Decke geholt, ich dachte, sie ist krank.', 'Sie hat gesagt: „Haaach.“ Es war ein ganz echtes!']]],
  rh_frieder: [[() => hgN('rh_haus'), ['Ich sage jetzt nicht mehr „Bis gleich“. Ich sage: „Bis nach dem Brotholen.“ Das versteht es.', 'Nachts legt es sich unter mein Fenster. Dann schläft das Haus am Haus.']], [() => fl('rh_gefunden'), ['Hast du es gesehen? Es ist da! Es hat mich fast umgerannt!']]],
  rh_edgar: [[hgWarm, ['Seit der Boden wieder warm ist, laufen sie weniger. Warme Füße, sagt Gesche. Da bleibt man auch mal sitzen.', 'Ich habe das Schild gestern zum ersten Mal losgelassen. Es blieb stehen. Ich auch. Wir haben uns angesehen.']]],
  rh_kunibert: [[() => hgZeit() === 3, ['Ich suche mein Zimmer. Vorhin war es noch rechts.', 'Der Arzt sagt, nachts soll man nicht herumlaufen. Das hat er aber MIR gesagt. Nicht dem Haus.']], [hgWarm, ['Der Berg ist warm, das Bad ist warm, die Suppe ist warm. Ich weiß gar nicht mehr, worüber ich auf der Karte klagen soll.', 'Ich habe geschrieben: „Wetter: ja.“ Mir fehlt die Übung im Zufriedensein.']]],
};
// Wie das Versprechen ausgegangen ist, merken hier vier Leute auf ihre Art: 1 alle erinnern sich, 2 keiner merkt etwas, 3 alle fangen neu an
const HG_ENDE = {
  hg_leberecht: { 1: 'Neulich fielen allen ihre alten Schichten wieder ein. Sie standen Schlange bis zum Markt. Jeder wollte nachträglich pünktlich gewesen sein.', 2: 'In meiner Liste stehen Namen, die keiner mehr kennt. Ich lese sie trotzdem jeden Morgen vor. Es wäre unhöflich, damit aufzuhören.', 3: 'Neue Liste, erste Seite, noch nichts durchgestrichen. Bei „Beruf“ hat gestern einer „mal sehen“ eingetragen. Ich habe es gelten lassen.' },
  hg_leise: { 1: 'Es wird jetzt überall wieder laut erzählt. Ich höre zu und radiere nichts. Das ist schwerer als Schmieden.', 2: 'Bei uns heißt es, es hat keiner gemerkt. Das Eisen schon. Es sieht mich manchmal so an.', 3: 'Alle fangen etwas Neues an. Da habe ich gefragt, ob ich auch darf. Die Meisterin hat mir den Hammer gegeben. Mit dem Stiel zu mir.' },
  rh_edgar: { 1: 'Seit sich alle erinnern, kommen Leute und sagen: „Das Dorf stand früher aber da drüben.“ Ja. Mittwoch auch.', 2: 'Auf der Karte von Fundhafen ist hier ein weißer Fleck. Ich stelle das Schild trotzdem auf. Irgendwo muss der Fleck ja wohnen.', 3: 'Ich male ein neues Schild. Unter „Rußheim“ ist noch Platz. Die Kinder wollen „fertig, los“ hinschreiben.' },
};
function hgWorte(f) { const q = (HG_WORT[f.id] || []).find(e => e[0]()), g = f.hgText = f.hgText || f.text; f.text = [].concat(q ? q[1] : g); const e = (HG_ENDE[f.id] || {})[SP.flags.ende]; if (e && hgZeit() !== 4) f.text.push(e); }

// ---------- Wer steht gerade wo ----------
function hgPlatz(f) { if (f.ab && !f.ab()) return null; if (f.platz) return f.platz; if (f.id === 'hg_ortrud' && hgZeit() === 3 && hgN('hg_nachtschicht')) return null; return HG_TAG[f.id] ? HG_TAG[f.id][hgZeit()] : [f.x, f.y, f.dir]; }
// Zur Tür unten links führt nur ein schmaler Weg. Dort bleibt keiner stehen
{ const alt = platzFuer; platzFuer = function (f, x, y) { return !(W.karte.id === 'hammerglut' && y === 41 && x < 12) && alt(f, x, y); }; }
const hgFern = (x, y) => Math.abs(x - W.s.x) > 10 || Math.abs(y - W.s.y) > 8;      // außerhalb des Bildes
function hgLeute(k, sofort) {
  for (const f of (k.leute || []).concat(HG_SPAETER.filter(q => q.karte === k.id))) {
    const p = hgPlatz(f), da = W.fig.find(q => q.id === f.id); if (!da && !p) continue; if (da && p && da.hx === p[0] && da.hy === p[1]) { hgWorte(da); continue; }
    if (!sofort && ((da && !hgFern(da.x, da.y)) || (p && !hgFern(p[0], p[1])))) { if (da) hgWorte(da); continue; }      // niemand verschwindet vor deinen Augen
    if (da) W.fig = W.fig.filter(q => q !== da); if (!p || (W.s.x === p[0] && W.s.y === p[1])) continue;
    const n = Object.assign({}, f, { x: p[0], y: p[1], dir: p[2], px: p[0] * TS, py: p[1] * TS, hx: p[0], hy: p[1], t: 50 + zufall(160), geht: 0, schritt: 0 }); hgWorte(n); if (hgZeit() === 4 && (f.id === 'hg_ortrud' || f.id === 'hg_leberecht')) n.fn = 'hgMahl'; W.fig.push(n);
  }
  ruesteFiguren();                                   // wer neu dasteht, hat seine Aufgabe sofort dabei
}
// Eine Figur zum ersten Mal zu malen dauert länger als ein Bild. Darum entstehen die Leute einzeln und vorher: die nächsten, solange noch zugeblendet ist, die übrigen nach und nach
let hgMalPause = 0; const HG_GEMALT = new WeakSet();
function hgVormalen() {
  const blende = W.wechsel && W.fade > 4; if (!blende && --hgMalPause > 0) return; let nah = null, best = blende ? 15 : 1e9;
  for (const f of W.fig) { const l = !f.wesen && LOOK[f.look]; if (!l || HG_GEMALT.has(l)) continue; const d = Math.max(Math.abs(f.x - W.s.x), Math.abs(f.y - W.s.y)); if (d < best) { best = d; nah = l; } }
  if (!nah) { hgMalPause = 30; return; } if (!blende && W.s.geht > 0 && hgMalPause > -40 && best > 11) return; figurBild(nah); HG_GEMALT.add(nah); hgMalPause = 14;
}
Object.assign(EREIGNIS, {
  async hgSteht(f) { await rede(f.text, f.name); },
  // Mahlzeit: wer sich dazusetzt, bekommt einen Teller. Einmal am Tag wird davon auch das Team satt
  async hgMahl(f) {
    await rede(f.text, f.name); if (SP.flags.hg_mahl === hgTag()) return; if (!(await frage('Dich dazusetzen und „Mahlzeit“ sagen?'))) return sag('Du bleibst stehen. Jemand rückt trotzdem ein Stück.');
    SP.flags.hg_mahl = hgTag(); await klaenge([55, 60, 64, 67], 0.4, 'triangle', 10); await sag('„Mahlzeit“, sagst du. „Mahlzeit“, sagt die ganze Stadt. Dann sagt eine Weile keiner etwas. Man hört nur Löffel.'); heileTeam(); await sag('Dein Team hat mitgegessen. Alle sind wieder satt und munter.');
  },
  // ---------- Hannelore liest aus Schuhsohlen, wo jemand war ----------
  async hgHannelore(f) {
    const war = (r) => Object.keys(SP.besucht || {}).some(id => KARTEN[id] && KARTEN[id].region === r && !KARTEN[id].innen), L = [];
    if (war('heide')) L.push('Stroh in der Naht. Goldheide. Einer hat dir beim Gehen hinterhergewinkt, das sieht man am Absatz.'); if (war('frost')) L.push('Ein Eiszapfen, vorn links. Frostkamm. Den lasse ich dran, der erledigt sich hier von selbst.'); if (war('sand')) L.push('Sand. Du gibst mir den, und die Düne ist sofort beleidigt. Flimmersand.');
    if (war('tief')) L.push('Es leuchtet zwischen den Zehen. Tieflicht. Das lasse ich, das ist praktisch.'); if (war('moor')) L.push('Moor. Das geht nie wieder raus. Das ist kein Vorwurf, das ist eine Freundschaft.');
    const spur = SP.flags.q_rh_haus === 1 && !fl('rh_gefunden');
    if (spur) { await rede(['Fuß hoch. ...Nein, warte. Schau mal da, auf dem Pflaster. Vier Füße. Rechteckig. Mit Fußmatte.', 'Heute früh ist mir ein Haus durchs Tor gelaufen. So klein! Es hat sich nicht putzen lassen. Es wollte in den Hof hinter dem Amboss.'], f.name); return; }
    if (hgZeit() === 4) { await rede(['Mahlzeit. Füße runter. Auch deine. Sohlen lese ich erst ab zwei wieder.', 'Mit vollem Mund soll man nicht vorlesen.'], f.name); return; }
    await rede('Fuß hoch. ...Aha.', f.name); if (L.length) { const i = (SP.flags.hg_sohle || 0) % L.length; SP.flags.hg_sohle = i + 1; await rede(L[i], f.name); } else await rede('Schlamm aus Wurzelheim. Und eine Kante, da läuft jemand gern los und bremst ungern.', f.name);
    await rede(hgWarm() ? 'So. Sauber. Und vorgewärmt, das macht der Boden jetzt gratis.' : 'So. Sauber. In dieser Stadt hält das bis zur nächsten Laterne.', f.name);
    const e = { 1: 'Seit neulich bringen sie mir ihre alten Schuhe. „Lies vor“, sagen sie, „ich weiß wieder, dass ich da war, ich will es nur hören.“', 2: 'Gestern war eine Sohle ganz glatt. Kein Weg mehr drauf. Der Mann sagte, er sei weit gelaufen. Ich habe es ihm geglaubt.', 3: 'Alle wollen neue Sohlen. Leer sind die langweilig. Aber gib ihnen eine Woche.' }[SP.flags.ende]; if (e) await rede(e, f.name);
  },
});

// ---------- Anklopfen: jedes gemalte Haus hat seinen festen Satz. ofen: hier fehlt die Glut (Aufgabe „Glut zum Mitnehmen“) ----------
const HG_KLOPF = [      // x von, x bis, y, Satz, Satz danach
  { f: [19, 21, 9], t: '„Wir haben Schicht!“, ruft jemand. Drinnen klappert Besteck. „Das ist AUCH eine Schicht!“' },
  { f: [26, 27, 9], t: 'Eine Klappe geht auf. Eine Hand nimmt an dir Maß, schüttelt den Finger und verschwindet. „Passt nicht“, sagt die Klappe.' },
  { f: [35, 38, 9], t: '„Bitte im Takt klopfen“, sagt eine Stimme. „Sonst kommt Großvater mit dem Zählen durcheinander.“ Großvater sagt: „Vier.“' },
  { f: [35, 37, 5], ofen: 1, ort: 'links vom Nordtor', t: '„Herein!“ Die Klinke ist kalt wie eine Nase. „Nein, lieber doch nicht. Wir haben den Ofen aus.“', d: '„Herein, es ist WARM!“ Drinnen sitzen sechs Leute um einen Ofen und sagen nichts. Sie hören ihm zu.' },
  { f: [49, 52, 8], t: '„Nicht so laut!“, zischt es. „Nebenan in der Glocke kommt gerade eine Antwort von gestern.“' },
  { f: [50, 52, 17], t: 'An der Tür steht: „Heute geschlossen.“ Darunter, älter: „Heute auch.“ Darunter ist nur noch Rost.' },
  { f: [11, 13, 18], t: '„Ist Feierabend?“, fragt es hoffnungsvoll. „Noch nicht.“ „Dann bin ich nicht da.“', wenn: () => hgN('hg_mahlzeit'), d: '„Ist schon Mittag?“, fragt es. Drinnen hält jemand seit dem Frühstück einen Löffel hoch.' },
  { f: [14, 15, 18], t: '„Wer klopft, kriegt Arbeit“, brummt es von drinnen. „Das war der Kessel“, sagst du. Drüben blubbert es empört.' },
  { f: [28, 29, 20], ofen: 0, ort: 'links neben dem Fingerhut', t: 'Drinnen klappern Zähne. Erst zwei, dann alle. „Der Ofen ist aus“, sagt jemand. „Sonst geht es uns gut.“', d: '„Komm bloß nicht rein, sonst zieht es!“ Dann, leiser: „Danke.“ Und noch leiser: „Tür.“' },
  { f: [34, 35, 20], t: 'Durch den Briefschlitz schaut eine Schutzbrille. Sie beschlägt. „Freude“, erklärt die Stimme dahinter. „Das vergeht wieder.“' },
  { f: [33, 35, 26], t: '„Zimmer mit Blick auf die Lava“, steht im Fenster. Und klein: „Augenbrauen werden nicht ersetzt.“' },
  { f: [36, 38, 26], t: '„Wir lüften!“, ruft es. Aus der Tür kommt eine Wolke, nickt dir zu und geht Richtung Markt.' },
  { f: [3, 4, 40], ofen: 2, ort: 'unten links neben der Retorte', t: '„Wer da?“ Eine alte Stimme, sehr eingepackt. „Wenn du der Frühling bist: Schuhe ausziehen und rein.“', d: '„Der Ofen schnurrt. Ich habe drei Schals ausgezogen. Einer war von meinem Mann. Den ziehe ich wieder an.“' },
  { f: [48, 52, 33], t: '„Ich darf nicht aufmachen, ich bin allein“, sagt ein Kind. Drei andere Kinder nicken. Man hört es.' },
  { f: [14, 15, 23], t: '„Klinken-Eilreparatur“, steht an der Tür. „Dauert drei Wochen.“ Eine Klinke hat sie nicht. Sie ist gerade zur Reparatur.' },
];
const HG_OFEN = [0, 1, 2].map(i => HG_KLOPF.find(h => h.ofen === i)), hgOefen = () => HG_OFEN.filter((_, i) => fl('hg_ofen' + i)).length;
const HG_FEUER = ['12,23', '13,23', '35,14', '9,10', '18,10'], HG_VOLL = 36;      // offene Feuer, an denen die Glut wieder munter wird, und wie viele Schritte sie hält
{
  const T = KARTEN.hammerglut.taten, zu = (h, fn) => { for (let x = h.f[0]; x <= h.f[1]; x++) T[x + ',' + h.f[2]] = fn; };
  for (const h of HG_KLOPF) zu(h, 'hgKlopf'); for (const p of HG_FEUER) T[p] = 'hgFeuer'; T['35,14'] = 'hgAmboss'; for (let y = 18; y < 21; y++) for (let x = 20; x < 25; x++) T[x + ',' + y] = 'hgKessel';
}
Object.assign(EREIGNIS, {
  async hgKlopf(x, y) {
    const h = HG_KLOPF.find(q => q.f[2] === y && x >= q.f[0] && x <= q.f[1]); if (!h) return; ton(45, 0.07, 'square', 0.05); await pause(9); ton(43, 0.07, 'square', 0.05); await pause(12);
    if (h.ofen !== undefined && SP.flags.q_hg_glut === 1 && !fl('hg_ofen' + h.ofen)) { if (SP.flags.hg_glut > 0) return hgOfenAn(h.ofen); await sag(h.t); return sag('Hier fehlt Glut. Im Kessel auf dem großen Platz ist genug davon.'); }
    await sag((h.ofen !== undefined ? fl('hg_ofen' + h.ofen) : h.wenn && h.wenn()) ? h.d : h.t);
  },
  async hgFeuer(x, y) {
    if (SP.flags.hg_glut > 0) { SP.flags.hg_glut = HG_VOLL; ton(60, 0.3, 'triangle', 0.07); staub(x, y, 8, ['#ffc848', '#ff8a1c', '#fff8c4'], 1.2); return sag('Du hältst die Pfanne ins Feuer. Die Glut gähnt, streckt sich und ist wieder hellwach.'); }
    return sag(y === 10 ? 'Eine Feuerschale am Hochofen. Sie brennt für alle, die noch kommen. Es kommt nur keiner auf die Idee.' : 'Eine offene Schmiede. Der Hammer ist unterwegs. Wo er lag, ist im Ruß ein sauberer Fleck, hammerförmig. Das Feuer wartet mit.');
  },
  async hgKessel() {
    if (SP.flags.q_hg_glut === 1 && hgOefen() < 3) {
      if (SP.flags.hg_glut === HG_VOLL) return sag('Die Pfanne ist voll Glut. Der Kessel sieht dir misstrauisch nach.'); if (!(await frage('Glut aus dem Kessel in die Pfanne nehmen?'))) return;
      SP.flags.hg_glut = HG_VOLL; ton(48, 0.4, 'triangle', 0.08); staub(W.s.x, W.s.y - 1, 10, ['#ffc848', '#ff8a1c', '#dc4810'], 1.4); return sag('Eine Pfanne voll Glut. Sie hält ' + HG_VOLL + ' Schritte. An jedem offenen Feuer wird sie wieder frisch.');
    }
    await sag(hgWarm() ? 'Der Schmelzkessel brodelt zufrieden. Obenauf platzt eine Blase. Sie klingt wie „Hm“.' : 'Der Schmelzkessel. Er kocht für die ganze Stadt, und die ganze Stadt schaut ab und zu nach, ob er noch kocht.');
    if (fl('asche_kokel') && !fl('asche_fertig')) await rede('Großer Topf. Keine Suppe. Wer macht denn so was?', 'Kokel');
  },
});
async function hgOfenAn(i) {
  const T = [
    ['Du kippst die Glut in den Ofen. Er hustet. Er überlegt. Dann macht er „Wumm“, und die Zähne hören auf zu klappern.', '„Wir haben hier sehr tapfer gefroren“, sagt jemand. „Es hat nur keiner gesehen.“'],
    ['Der Ofen zieht die Glut ein wie Suppe. Sechs Leute halten gleichzeitig die Hände hin. Zwölf Hände, ein Ofen. Es geht genau auf.', '„Bleib doch“, sagt einer. „Nein, geh“, sagt eine andere. „Er hat noch eine Tür.“'],
    ['Die alte Frau nimmt die Pfanne selbst. „Das kann ich noch.“ Der Ofen kennt sie. Er geht an, bevor die Glut ihn berührt.', '„Früher kam der Glutträger jeden Morgen“, sagt sie. „Er hat nie Guten Tag gesagt. Er hat Warmen Tag gesagt.“'],
  ][i];
  SP.flags.hg_glut = 0; SP.flags['hg_ofen' + i] = 1; ton(41, 0.5, 'triangle', 0.09); ruettle(8, 0.02); for (const t of T) await sag(t); await klaenge([60, 64, 67], 0.3, 'triangle', 7); const n = hgOefen();
  await sag(n === 3 ? 'Alle drei Öfen brennen. Sag Ortrud am Kessel Bescheid.' : 'Öfen, die wieder brennen: ' + n + ' von 3.');
}

// ---------- Ansehen: jedes Ding, vor dem man stehen kann ----------
const HG_DING = { hammerglut: {}, russheim: {} };
const hgFund = (flag, texte, item, n, leer) => async () => { if (fl(flag)) return sag(leer); for (const t of texte) await sag(t); SP.flags[flag] = 1; ton(79, 0.2, 'square', 0.05); gib(item, n); await sag((n > 1 ? n + ' mal ' : '') + ITEMS[item].name + ' eingesteckt.'); };
Object.assign(EREIGNIS, { async hgAnsehen(x, y) { const d = HG_DING[W.karte.id][x + ',' + y]; if (typeof d === 'function') return d(x, y); for (const t of [].concat(d)) await sag(t); } });
{
  const lege = (id) => (felder, text) => { for (const p of felder.split(' ')) { HG_DING[id][p] = text; KARTEN[id].taten[p] = 'hgAnsehen'; } }, H = lege('hammerglut'), R = lege('russheim'), reihum = (felder, texte, L) => felder.split(' ').forEach((p, i) => L(p, texte[i % texte.length]));
  reihum('18,15 26,15 36,16 44,21 32,39 24,42 32,24 47,34 11,36', ['Eine Laterne aus einem alten Rohr. Drin wohnt ein Stück Glut. Es hat ein kleines Kissen.', 'Am Pfahl hängt ein Zettel: „Diese Laterne brennt auch am Tag. Sie will nichts verpassen.“', () => sag(nacht() ? 'Die Laterne brennt. Unter ihr ist ein heller Kreis, und genau in der Mitte liegt ein Butterbrotpapier.' : 'Die Laterne übt schon mal. Tagsüber sieht es ja keiner.'), 'Jemand hat „Feierabend“ in den Ruß geschrieben. Jemand anders hat ein Fragezeichen dahintergesetzt.', 'Die Laterne summt. Es ist immer derselbe Ton. Aber sie meint ihn jedes Mal anders.'], H);
  H('29,22', () => sag(hgMahlWar() || hgZeit() === 4 ? 'Eine Bank. In der Mitte ist jetzt eine blanke Stelle. Eine ganz frische.' : 'Eine Bank. Sie ist wie neu. In dieser Stadt hat noch nie jemand darauf gesessen.')); H('24,13', 'Zwischen zwei Töpfen steht eine Bank. Auf einem Schild steht: „Nur für Pausen.“ Das Schild ist verstaubt, die Bank auch.');
  H('36,38', 'Eine Bank vor der Bücherei. Darunter liegt ein Buch. Die Bank hat davon einen Bauch nach oben.'); H('14,40', 'Eine Bank mit Blick auf die Große Esse. Der Rabe daneben tut, als hätte er reserviert.');
  reihum('12,11 16,11 39,27 48,18 23,13 25,13 13,40', ['Grünzeug in einem alten Schmelztiegel. Es wächst hier nur, was sich nicht leicht erschreckt.', 'Ein Schild steckt in der Erde: „Bitte nicht gießen. Es zischt.“', 'Ein Topf mit Farn. Er rollt sich ein, wenn du hinsiehst, und wieder aus, wenn du wegsiehst. Ihr spielt das eine Weile.'], H);
  H('5,21 6,21', hgFund('fund_hg_kohle', ['Ein Haufen Kohle. Ganz unten steckt ein Zettel: „Nicht verheizen. Das wird noch was.“', 'Du gräbst nach. Ein Stück hat sehr lange gewartet und sehr viel Druck gehabt. Es ist jetzt ein Goldsiegel. Mit Ruß am Rand.'], 'goldsiegel', 1, 'Der Kohlenhaufen wartet weiter. Ein paar Stücke sehen schon sehr entschlossen aus.'));
  H('51,10', hgFund('fund_hg_schrott', ['Zahnräder, Rohre, ein Topf ohne Boden. Schild: „Nimm, was du brauchst. Bring, was du nicht mehr brauchst.“', 'Im Topf ohne Boden steht etwas. Es fällt dir erst auf, als du den Topf hochhebst. Zwei Flaschen.'], 'starksud', 2, 'Schrott. Aber sortiert. Du legst etwas dazu, das du nicht mehr brauchst: einen Seufzer.'));
  H('39,37', hgFund('fund_hg_hof', ['Ein Brunnen mit echtem Wasser! Er steht im Hof hinter der Mauer, damit ihn das Feuer nicht sieht und beleidigt ist.', 'Am Eimer hängt eine Dose: „Für den, der hier nur kurz sitzen wollte.“'], 'klartee', 2, 'Der Brunnen plätschert ganz leise. Er weiß, wo er hier ist.'));
  H('7,19', 'Eine Lore voll Kohle. Sie war heute schon zweimal am Kessel. Er hatte keinen Hunger.'); H('14,20', 'Eine Lore mit glühendem Erz. Schild: „Heiß! Frisch! Gestern auch schon!“'); H('3,19', 'Hier endet das Gleis. Auf dem Prellbock steht mit Kreide: „Umsteigen in die Gegenrichtung.“');
  H('25,21', 'Drei Gussformen. In der letzten Platte ist eine Delle in Fingerform. Wer das war, hat es genau einmal gemacht.');
  H('40,12 41,12', 'Glutpaprika, Rettich und Lavakartoffeln. Die Kartoffeln sind schon gar. Die kommen hier so aus der Erde.'); H('41,15 42,15', 'Henriettes Schrauben. Auf den Fächern steht: „geduldig“, „stur“, „will nur drehen“ und „bitte nicht ansprechen“.'); H('41,18 42,18', 'Kessel und Kannen. An einer hängt ein Zettel: „Pfeift nicht. Summt aber sehr schön.“');
  H('22,37 28,37', () => sag(hgMahlWar() || hgZeit() === 4 ? 'Eine Fahne mit einem Hammer. Mittags zuckt sie zwölfmal. Danach hängt sie wieder da und verdaut.' : 'Eine Fahne mit einem Hammer. Sie hängt still. Sie wartet auf den ersten Schlag.')); H('10,14', 'Eine Fahne mit einem Hammer. Jemand hat ihm mit Kreide ein lächelndes Gesicht gemalt. Er sieht jetzt aus wie ein Hut.');
  H('15,38', 'Ein Rabe. Er hat eine Mutter im Schnabel. Eine Schraubenmutter. Er schaut trotzdem gerührt.'); H('34,32', 'Der Rabe wärmt sich die Füße am Kesseldach. Links, rechts, links. Es sieht aus, als würde er tanzen. Er tanzt auch.');
  H('4,27', 'Ein Salamander liegt auf dem warmen Stein. Er macht genau das, was hier sonst keiner kann: nichts.'); H('49,27', 'Dieser Salamander glüht am Bauch. Auf seinem Rücken steht eine Tasse. Der Tee ist noch heiß.');
  H('27,40', ['OBEN: Nordtor und Glutpass. UNTEN: Südtor und Lavafurt. MITTE: Kessel.', 'ÜBERALL: Arbeit. Darunter hat jemand sehr klein geschrieben: „und danach?“']);
  reihum('38,3 42,3 19,42 23,42', ['Ein Rohrbogen. Wenn man das Ohr anlegt, hört man jemanden sehr weit weg „Moment noch“ sagen.', 'Der Torbogen gluckert. „Willkommen in Hammerglut“ steht daran, und klein: „Bitte nicht im Weg stehen.“'], H);
  H('49,25 51,25', () => sag(hgWarm() ? 'Der Glutmesser steht ganz oben. Jemand hat mit Kreide einen Strich darübergemalt und „Oha!“ dazugeschrieben.' : 'Der Glutmesser. Für jede Stunde gibt es einen Strich. Neben dem untersten steht: „Socken.“'));
  H('50,13', 'Glutlilien. Sie blühen nur auf warmem Boden. Diese hier haben die ganze Zeit einfach so getan, als wäre er warm.'); H('4,34 44,37', 'Ein paar Steine. Der oberste ist blank gesessen. Hier sitzt wohl heimlich jemand.');
  // Rußheim
  R('24,9 25,9', hgFund('fund_rh_matte', ['Ein Kohlenberg. Dahinter ist das Gras platt, in der Form eines Hauses. Hier hat neulich noch jemand gewohnt.', 'Die Fußmatte haben sie vergessen. Unter der Fußmatte liegt etwas. Unter Fußmatten liegt IMMER etwas.'], 'silbersiegel', 3, 'Der Abdruck eines Hauses im Gras. Es war wohl zufrieden hier. So lange bleibt es sonst nirgends sitzen.'));
  R('21,17', 'Der Topf steht auf drei kleinen Rädern. „Kommt mit“, steht darauf.'); R('14,13', 'Eine Bank. Sie hat vier Beine und benutzt sie nicht. Im Dorf hält man sie für ein bisschen träge.'); R('22,17', 'Kuniberts Bank. Auf der Lehne steht „Bitte sitzen bleiben“. Das gilt der Bank.');
  R('15,8', 'Eine Laterne mit einem Haken unten dran. Wenn das Dorf zieht, hängt sie sich beim letzten Haus ein.'); R('12,24', () => sag(nacht() ? 'Die Laterne brennt, damit die Häuser im Dunkeln nicht übereinander stolpern.' : 'An der Laterne hängt eine Leine. Am anderen Ende ist der Abdruck eines sehr kleinen Hauses.'));
  reihum('15,5 24,11 13,21 12,11', ['Glutlilien. Sie drehen sich nach dem wärmsten Haus. Zieht es um, haben sie einen Tag lang Halsweh.', 'Blüten, orange wie ein Kochlöffel aus Hammerglut. Eine Biene wartet, bis sie abgekühlt sind.', 'Hier stand mal ein Haus drauf. Die Blumen haben es ihm verziehen. Sie wachsen jetzt nur etwas flacher.', 'Ein Busch mit Glutbeeren. Man isst sie mit offenem Mund und viel Luft dazwischen.'], R); reihum('7,6 5,16', ['Ein Farn. Wenn nachts die Häuser vorbeikommen, zieht er die Blätter ein. Man hört es rascheln und sich entschuldigen.', 'Farn am warmen Teich. Er badet nur die Spitzen.'], R); R('24,17', 'Ein Kochtopf im Gras. Er ist einem Haus hinten herausgefallen. Bitte Bescheid sagen, wem er fehlt.'); R('16,25', 'Ein brauner Stein. Kein Haus. Die Kinder klopfen trotzdem jeden Tag an. Man weiß ja nie, wann einer schlüpft.');
  R('10,10', ['Ein Fernrohr auf einem Baumstumpf. Es zeigt auf Hammerglut. Davor liegt ein Keks für den, der gerade Wache hat.', 'Es hat keiner Wache. Es kommen nur sehr viele nachsehen, ob der Keks noch da ist.']); R('30,13', 'Der Briefkasten. Unter „Leerung“ steht: „Sobald der Briefträger uns findet.“ Innen raschelt es ungeduldig.');
  R('24,24', 'Ein Fass Pfeffer und ein Haufen Kohle. Beim Kochen sollte man genau hinsehen. Cordula hat es einmal nicht getan. Es wurde trotzdem aufgegessen.'); R('18,15', () => sag(hgWarm() ? 'Der Dorfbrunnen. Das Wasser ist wieder warm. Alle holen jetzt gleichzeitig Wasser und baden dann im Eimer.' : 'Der Dorfbrunnen. Er ist das Einzige, was hier nicht mitläuft. Darum kommen sie immer wieder zurück.'));
}

// ---------- Die Glut in der Pfanne: jeder Schritt kostet ----------
{ const alt = angekommen; angekommen = function () {
  if (SP.flags.hg_glut > 0 && W.karte.id === 'hammerglut') { const n = --SP.flags.hg_glut; if (n === 8) kurzmeldung('Die Glut wird dunkelrot. Noch acht Schritte.'); if (n === 0) { ton(40, 0.3, 'triangle', 0.06); kurzmeldung('Pfff. Die Glut ist aus. Im Kessel ist mehr davon.'); } }
  alt();
}; }
// Rauch: zehn große Schornsteine hat die Stadt. Drei rauchen immer (Große Esse, Hochofen, Teekessel), der vierte hustet (Blasebalg), die übrigen sechs erst, wenn der Berg wieder heizt.
// Dazu die drei kleinen Öfen aus „Glut zum Mitnehmen“, dünn und kerzengerade. Alle anderen Dächer rauchen nicht, sonst stimmt keine Zählung mehr. [x, y in Punkten der Karte, Stärke, Drift]
const HG_SCHLOT = { immer: [[817, 838, 1.9, 1], [465, 100, 1.8, 1], [1360, 706, 1.25, 1]], hustet: [274, 933, 1.35, 1], spaeter: [[752, 97, 1.3, 1], [1078, 153, 1.2, 1], [400, 922, 1.2, 1], [608, 931, 1.2, 1], [1170, 1025, 1.2, 1], [1600, 1107, 1.1, 1]], klein: [[932, 552, 0.7, 0], [1134, 68, 0.7, 0], [122, 1188, 0.7, 0]] };
function hgRauch() { return { ruhig: HG_SCHLOT.immer.concat(hgWarm() ? [HG_SCHLOT.hustet, ...HG_SCHLOT.spaeter] : [], HG_SCHLOT.klein.filter((_, i) => fl('hg_ofen' + i))), hustet: hgWarm() ? null : HG_SCHLOT.hustet }; }
function hgWolke(x, y, t, r, i, hell) {          // ein Ballen Rauch: unten dunkler Rand, oben links Licht
  const a = Math.min(1, t * 7) * (1 - t) ** 0.8; for (const [dx, dy, g, f] of [[0.4, 0.5, 1, hell ? '170,158,174,' : '122,110,126,'], [-0.2, -0.3, 0.78, hell ? '232,226,232,' : i % 2 ? '222,212,220,' : '204,192,206,']]) { ctx.fillStyle = 'rgba(' + f + ((hell ? 0.62 : 0.6) * a).toFixed(3) + ')'; ctx.beginPath(); ctx.arc(x + dx * r * 0.5, y + dy * r * 0.5, r * g, 0, 7); ctx.fill(); }
}
function hgRauchMalen(kx, ky) {
  const R = hgRauch(), da = (x, y) => x > -90 && x < 270 && y > -10 && y < 260;
  for (const [a, b, s, drift] of R.ruhig) { const X = (a - kx) / 2, Y = (b - ky) / 2 + 2; if (!da(X, Y)) continue; const n = drift ? 12 : 9; for (let i = 0; i < n; i++) { const t = ((bildNr * 0.55 + i * 252 / n + a * 3) % 252) / 252; if (drift) hgWolke(X + t * t * 26 * s + Math.sin(t * 6 + a) * 1.6, Y - t * 38 * s, t, (1.8 + t * 5.4) * s, i); else hgWolke(X + Math.sin(t * 5 + a) * 0.5, Y - t * 34, t, 1.3 + t * 2.8, i, true); } }
  if (R.hustet) { const [a, b, s] = R.hustet, X = (a - kx) / 2, Y = (b - ky) / 2 + 2, z = bildNr % 420; if (da(X, Y)) [0, 12, 21, 110, 122].forEach((ab, i) => { const t = (z - ab) / 130; if (t > 0 && t < 1) hgWolke(X + t * 18 + i % 3 - 1, Y - Math.sqrt(t) * 30, t, (1.6 + Math.sqrt(t) * 5) * s, i); }); }
}
// Ausgeschaltet wird der übliche Rauch an beiden Stellen, an denen er sonst entsteht (am Bild des Hauses und an der Karte)
{ const alt = zeichneStimmung; zeichneStimmung = function (k, kx, ky, dunkel) {
  if (k.id === 'hammerglut' && k.teile) { k.teile.rauch = null; for (const o of k.teile.dinge) if (o.b && o.b.rauch && o.b.rauch.length) o.b.rauch = []; hgRauchMalen(kx, ky); } alt(k, kx, ky, dunkel);
}; }

// ===================================================================
// Der Keil: Stadträtsel und Handwerk. Farbe weiß Hartmut Klein (Eidotter), Schläge weiß Fortunat Bolz (fünf), Abkühlen weiß Justus Nass (Asche)
// ===================================================================
const HG_FARBEN = [['wie Rotkohl', 110], ['wie eine reife Kirsche', 105], ['wie eine Apfelsine', 100], ['wie ein Eidotter', 115], ['wie der Vollmond', 90]];
function hgStufe(b) { let i = 0; while (i < HG_FARBEN.length && b >= HG_FARBEN[i][1]) b -= HG_FARBEN[i++][1]; return i; }      // 5: geschmolzen
async function hgSchmieden() {
  const Z = { teil: 0, t0: bildNr, hitze: 0, schlag: 0, hieb: 0, funken: [] }; let kuehl = -1;
  await mitKulisse(() => hgSchmiedeBild(Z), async () => {
    await fenster({ merk: 'hgfeuer', zeichne() { Z.hitze = Math.min(520, bildNr - Z.t0); if (hgStufe(Z.hitze) > 4 && !Z.zu) { Z.zu = 1; ton(38, 0.4, 'sawtooth', 0.05); this.fertig(); } }, taste(k) { if ((k === 'a' || k === 'b') && bildNr - Z.t0 > 20) { klick(); this.fertig(); } } });
    Z.stufe = hgStufe(Z.hitze); if (Z.stufe > 4) { await pause(30); return; } Z.teil = 1; ton(55, 0.2, 'triangle', 0.08); await pause(16);
    await fenster({ merk: 'hgschlag', zeichne() { }, taste(k) {
      if (k === 'b' && Z.schlag) { klick(); return this.fertig(); } if (k !== 'a' || bildNr - Z.hieb < 14) return; Z.schlag++; Z.hieb = bildNr; ton(72, 0.18, 'triangle', 0.09); ton(79 + Z.schlag % 2, 0.5, 'sine', 0.05); ton(34, 0.12, 'square', 0.05);
      for (let i = 0; i < 14; i++) Z.funken.push([152, 96, (Math.random() - 0.5) * 3.4, -Math.random() * 2.6 - 0.4, 26 + zufall(14)]); if (Z.schlag > 8) this.fertig();
    } });
    await pause(16); Z.teil = 2; kuehl = await wahl(['In kaltes Wasser', 'In Öl', 'In warme Asche', 'An die frische Luft'], { x: 118, y: 30, w: 118, titel: 'Womit abkühlen?', ab: false });
  });
  if (Z.stufe > 4) return 'Das Eisen wird weiß, dann weich, dann weg. In der Glut liegt eine Pfütze. Sie ist immerhin sehr spitz.';
  if (Z.stufe < 3) return Z.stufe === 0 ? 'Klonk. Das Eisen ist höflich wach geworden, aber überredet ist es nicht. Zu kalt.' : 'Es gibt ein bisschen nach und federt dann zurück. Daraus wird höchstens eine Stecknadel. Zu kalt.';
  if (Z.stufe > 3) return 'Beim ersten Schlag spritzt es wie Pfannkuchenteig. Zu heiß. Du hast jetzt sieben sehr kleine Keile.';
  if (Z.schlag < 5) return 'Das ist noch kein Keil. Das ist eine Stange mit guten Vorsätzen. Da fehlen Schläge.'; if (Z.schlag > 5) return Z.schlag > 7 ? 'Das ist jetzt ein Blech. Ein schönes. Die Leise will es sich an die Wand hängen. Zu viele Schläge.' : 'Der letzte Schlag war der stolzeste. Er ging daneben. Du hältst einen Löffel in der Hand.';
  if (kuehl !== 2) return ['Zisch! Knack. Jetzt sind es zwei Keile. Beide sind erschrocken.', 'Es riecht nach Bratkartoffeln. Der Keil ist außen hart und innen beleidigt. Er klingt hohl.', 'x', 'Der Wind pustet mal links, mal rechts. Der Keil weiß nicht, was er werden soll, und wird eine Banane.'][kuehl]; return '';
}
Object.assign(EREIGNIS, {
  async hgAmboss(x, y) {
    const leise = W.fig.some(f => f.id === 'hg_leise'), N = 'Leise, Lehrling'; if (SP.flags.hg_glut > 0) return EREIGNIS.hgFeuer(x, y);
    if (fl('hg_keil') || hgN('hg_mahlzeit')) return sag('Der Amboss. In die Kante ist ein kleiner Keil geritzt. Daneben steht: „Fünf. Danke.“'); if (SP.flags.q_hg_mahlzeit !== 1) return sag('Ein Amboss, ein Feuer, ein Eimer Wasser, ein Topf Öl und eine Wanne warme Asche. Man müsste nur wissen, wofür.');
    if (!(await frage('Den Keil für den Großen Hammer schmieden?'))) return; if (!fl('hg_versuche') && leise) await rede('Ich halte das Licht. Und entschuldige mich schon mal für dich.', N);
    const t = await hgSchmieden(); SP.flags.hg_versuche = (SP.flags.hg_versuche || 0) + 1;
    if (t) { await sag(t); if (SP.flags.hg_versuche % 2 === 0 || SP.flags.hg_versuche === 1) await rede(['Macht nichts. Eisen ist nicht nachtragend.', 'Drei Leute hier wissen, wie es geht. Jeder ein Drittel. Hartmut weiß die Farbe, Herr Bolz die Schläge und Herr Nass das Abkühlen.'], leise ? N : 'Zettel am Amboss'); return; }
    SP.flags.hg_keil = 1; await sag('Du legst ihn in die Asche und wartest. Es dauert so lange wie ein Sonntagabend. Dann ist er da: ein Keil. Klein, grau, genau richtig.'); await klaenge([60, 64, 67, 72], 0.3, 'triangle', 8);
    if (leise) await rede('Oh. Der ist schön. Der sagt gar nichts. Der hält einfach.', N); await sag('Bring den Keil zu Thorhild Esser in die Große Esse.');
  },
});

// ===================================================================
// Das kleine Haus
// ===================================================================
Object.assign(EREIGNIS, {
  async rhGruss(f) {
    if (!fl('rh_versuche')) await sag('Zwischen Amboss und Mauer steht ein Haus. Es reicht dir bis zur Brust. Als du näher kommst, macht es den Fensterladen zu.');
    const i = await wahl(['„Ist da jemand?“', '„Schönes Haus.“', '„Ich bin wieder da!“', 'Einfach anklopfen'], { x: 104, y: 52, w: 132, titel: 'Wie grüßt man ein Haus?' }); if (i < 0) return sag('Du gehst einen Schritt zurück. Das Haus auch.');
    if (i !== 2) {
      SP.flags.rh_versuche = (SP.flags.rh_versuche || 0) + 1; await sag(['Drinnen hält jemand die Luft an. Wahrscheinlich das Haus.', 'Es wird rot. Vor allem am Dach. Aber es rührt sich nicht. Schön findet es sich selber.', '', 'Es klopft zurück. Mit dem Fuß. Auf deinen.'][i]);
      if (SP.flags.rh_versuche > 1) await sag('Vielleicht gibt es dafür ein bestimmtes Wort. In Rußheim zieht jemand Häuser auf. Die wüsste das.'); return;
    }
    await sag('Einen Moment ist es still. Dann geht die Tür auf. Es riecht nach Abendbrot, obwohl gar niemand drin ist.'); SP.flags.rh_gefunden = 1; await klaenge([60, 64, 67, 72, 76], 0.25, 'triangle', 6); for (let i = 0; i < 3; i++) { f.py -= 5; await pause(5); f.py += 5; ton(38 + i * 3, 0.1, 'triangle', 0.08); staub(f.x, f.y, 4, ['#a89a9e', '#7c6e78'], 0.5); await pause(5); }
    await sag('Es hüpft dreimal auf der Stelle, dreht sich um und rennt los. Nach Hause. Also genau genommen rennt es sich selber hinterher.');
    for (let i = 0; i < 46; i++) { f.dir = i < 14 ? 2 : 0; f.schritt += 4; f.geht = 8; if (i < 14) f.px -= 2.2; else f.py += 2.2; if (i % 6 === 0) ton(43, 0.05, 'square', 0.04); await pause(1); } W.fig = W.fig.filter(q => q !== f); await sag('Gib Frieder in Rußheim Bescheid. Es kommt bestimmt vor dir an.');
  },
});

// ===================================================================
// Aufgaben
// ===================================================================
AUFGABEN.push(
  { id: 'hg_mahlzeit', name: 'Mahlzeit!', geber: ['hg_esse', 'hg_thorhild'], ab: () => true, ort: () => 'hammerglut', fertig: () => fl('hg_keil'),
    start: ['Hörst du das? Nein. Eben. Der Große Hammer hat jeden Mittag zwölf geschlagen. Dann haben alle „Mahlzeit“ gesagt und sich hingesetzt.', 'Seit der Keil im Hammerkopf gebrochen ist, schlägt keiner mehr Mittag. Und wer hört schon gern als Erster auf?', 'Ich habe den Keil vierzigmal geschmiedet. Er wurde vierzigmal ein Türstopper.', 'Meine Hände denken zu groß. Nimm du den offenen Amboss draußen, bei der Leisen.'],
    text: () => fl('hg_keil') ? 'Der Keil ist fertig. Bring ihn Thorhild Esser in die Große Esse.' : 'Schmiede den Keil für den Großen Hammer, am offenen Amboss in Hammerglut. Drei Handwerker wissen je ein Drittel davon.',
    ende: ['Zeig her. ...Hm. HM. Der ist so klein, dass man ihn für nichts hält. Genau so muss er sein.', 'Klopf, klopf. Sitzt. Ab heute schlägt er jeden Mittag zwölf. Dann setzen wir uns an den Kessel. Alle. Bis zwei.', 'Ich übe das Wort schon mal. Mahl. Zeit. Es klingt wie etwas, das einem zusteht.'], lohn: [['glutkern', 1], ['goldsiegel', 1]], geld: 2400 },
  { id: 'hg_nachtschicht', name: 'Die Nachtschicht', geber: ['hammerglut', 'hg_leberecht'], an: ['hg_esse_unten', 'hg_norbert'], ab: () => fl('zeichen_asche'), ort: () => 'hammerglut', fertig: () => true,
    start: ['Du hast das Glutzeichen. Dann DARF Fay jetzt sitzen. Ihr Rücken glaubt es noch nicht. Und heimgehen kann sie erst, wenn einer sie ablöst.', 'Hier: Früh, Haken. Spät, Haken. Nacht: „Spät, N.“, und dahinter nichts. Kein Haken, kein Kreuz. Ich halte seit Jahren den Bleistift spitz.', 'Unter der Großen Esse brennt nachts Licht. Geh du mal hinunter. Ich darf nicht. Ich bin die Pforte.'], text: 'Unter der Großen Esse in Hammerglut brennt noch Licht. Sieh nach, ob dort unten die Nachtschicht sitzt.',
    ende: ['Bin ich dran? Hat jemand gerufen? ...Leberecht hat meinen NAMEN gesagt? Mit Nachnamen?', 'Ich dachte, die da oben rufen, wenn sie mich brauchen. Und die da oben dachten, ich komme, wenn ich kann. Wir waren alle sehr rücksichtsvoll.', 'Gut. Dann gehe ich hoch. Um zehn. Das Butterbrot nehme ich mit. Am Kessel wird es vielleicht wieder weich.'], lohn: [['silbersiegel', 3], ['weckwurz', 1]], geld: 2200 },
  { id: 'hg_buch', name: 'Sehr überfällig', geber: ['hg_haus_j', 'hg_wilhelmine'], ab: () => warIn('archiv'), ort: () => fl('hg_buch') ? 'hammerglut' : 'archiv', fertig: () => fl('hg_buch'),
    start: ['„Das Schweigen in drei Bänden.“ Band eins: da. Band drei: da. Dazwischen eine Lücke, in der man eine Katze parken kann.', 'Ausgeliehen vor dreißig Jahren, an einen Archivar Flüster vom Archiv der Leisen. Grund: „Es raschelt nicht.“ Natürlich nicht. Es ist aus Eisen.', 'Die Leihfrist war vierzehn Tage. Holst du es? Und bitte mit geradem Rücken.'],
    text: () => fl('hg_buch') ? 'Du trägst Band zwei. Es zieht dich ein wenig nach links. Bring ihn Wilhelmine Schwer in die Eisenbücherei von Hammerglut.' : 'Hol das eiserne Buch bei Archivar Flüster im Archiv der Leisen. Der Weg dorthin führt über den Drehscheibenhof.',
    ende: ['Band zwei! Zeig. Kein Eselsohr. Es hat drei Pfund abgenommen. Er hat es wirklich gelesen.', 'Die Mahngebühr beträgt... ach. Weißt du was? Er hat die ganze Zeit darauf aufgepasst. Das ist kein Verzug. Das ist Lagerung.', 'Hier. Das steckte als Lesezeichen drin. Bei Seite vier. Da ist es am stillsten.'], lohn: [['goldsiegel', 2]], geld: 2800 },
  { id: 'hg_glut', name: 'Glut zum Mitnehmen', geber: ['hammerglut', 'hg_ortrud'], ab: () => true, ort: () => 'hammerglut', fertig: () => hgOefen() === 3,
    get start() { return [hgWarm() ? 'Der Berg heizt wieder, aber nur die Großen. Drei kleine Öfen hat er übersehen. Und so ein Hammergluter Ofen nimmt kein Feuer von Fremden.' : 'Drei Öfen kriegen wir nicht an. Mit Streichhölzern haben wir es versucht. Aber so ein Hammergluter Ofen nimmt kein Feuer von Fremden.', 'Er will Glut aus DIESEM Kessel. Früher ging der Glutträger jeden Morgen von Tür zu Tür. Dann hatte keiner mehr eine Karte, auf der Türen waren.', 'Nimm die Pfanne. Sechsunddreißig Schritte hält die Glut, dann ist sie beleidigt. An jedem offenen Feuer wird sie wieder munter.']; },
    text: () => hgOefen() === 3 ? 'Alle drei Öfen brennen. Sag Ortrud am Schmelzkessel in Hammerglut Bescheid.' : 'Bring Glut aus dem Schmelzkessel von Hammerglut zu den kalten Häusern: ' + HG_OFEN.filter((_, i) => !fl('hg_ofen' + i)).map(h => h.ort).join(', ') + '.',
    ende: ['Drei Rauchfahnen mehr. Und kerzengerade. So raucht ein Ofen, der sich freut.', 'Mir hat eben jemand Warmen Tag gesagt. Im Vorbeigehen. Das habe ich seit einer Ewigkeit nicht gehört. Mir ist ganz... es zieht hier nicht mal.', 'Die Pfanne bleibt bei mir. Sie hat dich gern. Das sieht man, sie hat dir den Ärmel angesengt.'], lohn: [['kraeutersud', 3], ['silbersiegel', 2]], geld: 2200 },
  { id: 'rh_haus', name: 'Das Kleine ist weg', geber: ['russheim', 'rh_frieder'], ab: () => true, ort: () => fl('rh_gefunden') ? 'russheim' : 'hammerglut', fertig: () => fl('rh_gefunden'),
    start: ['Hast du ein Haus gesehen? So hoch, ein Fenster, vier Beine. Es ist noch klein. Es kennt den Rückweg nicht.', 'Ich habe nur „Bis gleich“ gesagt und bin Brot holen gegangen. Für ein Haus ist „gleich“ sehr lang.', 'Es mag Licht. Nachts hat es immer nach Hammerglut geschaut. Da haben sie so viele Fenster.'],
    text: () => fl('rh_gefunden') ? 'Das kleine Haus ist heimgerannt. Sprich mit Frieder in Rußheim.' : 'Such das kleine Haus in Hammerglut. Es ist durchs Südtor gelaufen. Und finde heraus, wie man ein Haus richtig grüßt.',
    ende: ['Es ist DA! Es hat Ruß am Dach. Und es hat den ganzen Weg die Tür zugehalten, damit nichts herausfällt!', 'Was hast du zu ihm gesagt? ...Ach so. Stimmt. Das sage ich ja auch immer. Ich wusste nur nicht, dass es zuhört.', 'Das lag auf der Fußmatte. Ich glaube, das ist Miete. Für dich, weil du es gebracht hast.'], lohn: [['goldsiegel', 1], ['klartee', 2]], geld: 2000 },
);
// Archivar Flüster gibt das Buch heraus. Vorher muss man ihn einmal besiegt haben, das ist seine Art von Leseausweis
const HG_FLUESTER = 'g:archivε', hgBuchOffen = () => SP.flags.q_hg_buch === 1 && !fl('hg_buch');
function hgFluester() { const f = W.karte.id === 'archiv' && W.fig.find(q => q.id === HG_FLUESTER); if (f && hgBuchOffen() && fl('k_' + HG_FLUESTER) && f.fn !== 'hgFluester') { f.name = 'Archivar Flüster'; delete f.kampf; f.fn = 'hgFluester'; } }
Object.assign(EREIGNIS, {
  async hgFluester(f) {
    const N = f.name; if (fl('hg_buch')) return rede('Pscht. Ich lese gerade nichts. Es ist nicht dasselbe.', N);
    await rede(['Pscht! ...Ach. DAS Buch. Es ist das einzige hier, das nicht raschelt. Man klemmt sich nur die Finger. Das „Au“ muss dann leise sein.', { 1: 'Seit alle wieder wissen, was war, ist es hier ein einziges Gemurmel. Band zwei war mein Kopfkissen. Ich gebe es ungern her.', 2: 'Hier wird es jeden Tag stiller, und keiner merkt es. Da brauche ich kein Buch mehr darüber.', 3: 'Die neuen Bücher sind alle noch leer. Dagegen kommt mir das hier fast geschwätzig vor.' }[SP.flags.ende] || 'Vierzehn Tage, sagst du? Hier unten gibt es keine Tage. Nur Regale.', 'Nimm es mit. Ich habe es ausgelesen. Es steht nichts drin. Das aber sehr gut geschrieben.'], N);
    SP.flags.hg_buch = 1; ton(31, 0.5, 'triangle', 0.1); ruettle(6, 0.02); await sag('Du nimmst Band zwei entgegen. Dein Arm wird ein Stück länger.'); await sag('Bring ihn Wilhelmine Schwer in die Eisenbücherei von Hammerglut.');
  },
});
{ const alt = zeichenVon; zeichenVon = function (f) { if (f.fn === 'hgFluester') return hgBuchOffen() ? '!' : ''; return alt(f); }; }
// Fay bekommt nach der Nachtschicht endlich etwas anderes zu erzählen. Die Halle wird erst nach dieser Datei geladen, darum wird beim ersten Betreten umhüllt
function hgFay() {
  const alt = EREIGNIS.fayErabend; if (!alt || alt.hg) return; EREIGNIS.fayErabend = async function (f) {
  if (!fl('zeichen_asche') || !hgN('hg_nachtschicht')) return alt.call(this, f); if (nacht()) return rede(['Ich weiß, ich weiß. Ich gehe ja gleich. Ich zeige Norbert nur noch, wo... nein. Er kann das.', 'Ich gehe jetzt. Siehst du? Ich stehe schon ganz in Richtung Tür.'], 'Fay Erabend');
  if (!hgNachtWar()) return rede(['Norbert kommt? Heute? Um zehn? Dann muss ich... nein. Dann DARF ich. Moment.', 'Ich setze mich kurz. Oh. Das ging ja ganz leicht.'], 'Fay Erabend');
  return rede(['Er ist gekommen. Um zehn. Er hat „Abend“ gesagt, ich habe „Abend“ gesagt. Dann stand ich draußen und wusste nicht mehr, wo ich wohne.', 'Leberecht hat mir den Weg aufgemalt. Zwei Straßen. Und dann habe ich geschlafen wie ein Amboss. Mit offenem Fenster. Man hört den Kessel bis ins Bett.'], 'Fay Erabend');
  }; EREIGNIS.fayErabend.hg = 1;
}
// Nach einer Abgabe gilt sofort das Neue
{ const alt = EREIGNIS.aufgabe; EREIGNIS.aufgabe = async function (f) {
  const vor = ['hg_mahlzeit', 'rh_haus', 'hg_nachtschicht'].map(q => SP.flags['q_' + q]); await alt.call(this, f); if (!W) return;
  if (vor[0] !== 2 && hgN('hg_mahlzeit')) { SP.flags.hg_mahltag = hgMahlTag(); ton(28, 1.2, 'triangle', 0.14); ruettle(22, 0.04); await sag('Über dir holt etwas sehr Großes Luft. BUMM. Nur einmal, zur Probe. Draußen in der Stadt fragt jemand laut: „Mahlzeit?“'); }
  if (vor[2] !== 2 && hgN('hg_nachtschicht')) SP.flags.hg_nachttag = hgTag();
  if (hgHier(W.karte)) { hgLeute(W.karte, false); for (const q of W.fig) if (HG_TAG[q.id]) hgWorte(q); }
  if (vor[1] !== 2 && hgN('rh_haus') && W.karte.id === 'russheim' && !W.fig.some(q => q.id === 'rh_kleines')) { const s = W.s, P = [[20, 16], [21, 15], [17, 17], [20, 14], [23, 15]].find(([x, y]) => frei(x, y) && !(x === s.x && y === s.y)); if (P) { const q = HG_SPAETER.find(o => o.karte === 'russheim'); W.fig.push(Object.assign({}, q, { x: P[0], y: P[1], dir: 0, px: P[0] * TS, py: P[1] * TS, hx: q.platz[0], hy: q.platz[1], t: 60, geht: 0, schritt: 0 })); staub(P[0], P[1], 10, ['#a89a9e', '#7c6e78', '#dcd2d0'], 0.9); ton(38, 0.15, 'triangle', 0.09); await sag('Hinter Frieder biegt etwas um die Ecke, bremst zu spät und setzt sich hin. Es hat eine Tür, ein Fenster und sehr gute Laune.'); } }
}; }

// ===================================================================
// Bilder
// ===================================================================
// Das kleine Haus als Figur: vier Richtungen, je drei Schrittbilder, im Format der Leute
{ const alt = figurBild; figurBild = function (look) { if (!look || !look.haus) return alt(look); return stoff('rhkleines', () => {
  const P = asche.P, B = asche.blatt(FIG_W * 12, FIG_H), wand = asche.lang('#3a2230', '#6e4438', '#a87850', '#dcac74', '#f6d8a4', '#fff4d4');
  for (let d = 0; d < 4; d++) for (let fr = 0; fr < 3; fr++) {
    const X = (d * 3 + fr) * FIG_W + 24, hub = fr ? 1 : 0, seite = d > 1, s = d === 2 ? -1 : 1, bein = (x, h, y) => { B.saeule(X + x, 42, y - h, 3.6, P.basalt, { fuss: 1 }); B.kugel(X + x + (seite ? s * 1.6 : 0), y - h, 5, 3, P.basalt, { hell: 0.06, ab: y - h + 1 }); };
    if (seite) { bein(-8, fr === 1 ? 3 : 0, 51); bein(8, fr === 2 ? 3 : 0, 51); bein(-5, fr === 2 ? 3 : 0, 53); bein(10, fr === 1 ? 3 : 0, 53); } else { bein(-9, fr === 1 ? 4 : 0, 53); bein(9, fr === 2 ? 4 : 0, 53); }
    B.saeule(X, 23 - hub, 43 - hub, (t) => 14.5 + t * 1.5, wand, { fuss: 3 }); B.kugel(X, 24 - hub, 18, 12, P.moos, { ab: 26 - hub, rau: 0.18, korn: 0.2, s: 3 + d }); B.kugel(X, 25 - hub, 17, 3, P.moos, { hell: -0.16 }); B.saeule(X + 8, 7 - hub, 14 - hub, 3.4, P.kupfer, { fuss: 1 }); B.deckel(X + 8, 7 - hub, 3.4, 1.5, P.basalt, 0.2);
    for (const [a, b] of [[-9, 17], [-3, 15], [2, 20]]) B.px(X + a, b - hub, P.glut[12]);
    if (d === 0) { B.kugel(X - 4, 35 - hub, 5, 7.4, P.kupfer, { ab: 43 - hub }); B.px(X - 1, 37 - hub, P.glut[14]); B.kugel(X + 8, 34 - hub, 3.8, 3.8, P.glut, { hell: 0.3 }); for (let i = -2; i < 3; i++) B.px(X + 8 + i, 34 - hub, P.kupfer[4]); B.kugel(X - 4, 44 - hub, 7, 1.7, P.rot, {}); }
    if (seite) { B.kugel(X + s * 5, 34 - hub, 4, 4, P.glut, { hell: 0.3 }); for (let i = -3; i < 4; i++) B.px(X + s * 5, 34 - hub + i, P.kupfer[4]); }
  }
  return B.rand().fertig();
}); }; }
// Ein Bein für die großen Häuser: Stein, dick, mit Zehen
const rhBein = () => stoff('rhbein', () => { const P = asche.P, B = asche.blatt(44, 40); B.saeule(22, 0, 30, (t) => 10 + t * 2, P.basalt, { fuss: 2, tex: (x, y) => ((y >> 2) + (x > 2 ? 1 : 0)) % 5 ? 0 : -0.1 }); for (const x of [12, 22, 32]) B.kugel(x, 33, 7, 5, P.basalt, { hell: 0.05 }); B.kugel(15, 8, 6, 4, P.moos, { rau: 0.3 }); return B.rand().fertig(); });
const hgPfanne = () => stoff('hgpfanne', () => { const P = asche.P, B = asche.blatt(40, 26); B.schein(16, 10, 15, P.glut[11], 0.5); B.rohr([[24, 15], [38, 11]], 3.4, P.holz); B.kugel(15, 15, 11, 6, P.basalt, { hell: 0.04 }); B.deckel(15, 12, 10, 4, P.glut, 0.5); for (const [x, y, r] of [[10, 11, 3], [16, 9, 3.6], [20, 12, 3]]) B.kugel(x, y, r, r * 0.8, P.glut, { hell: 0.18 }); return B.rand().fertig(); });

// Schmiede von nahem: links die Esse, rechts der Amboss auf dem Holzklotz
const hgSchmiede = () => stoff('hgschmiede', () => {
  const P = asche.P, B = asche.blatt(480, 320), wand = asche.lang('#1c1420', '#34262e', '#54403e', '#7c5f52', '#a88868', '#d8bc94');
  for (let y = 0; y < 320; y++) for (let x = 0; x < 480; x++) {
    const reihe = Math.floor(y / 34), u = x + (reihe % 2) * 31 + rausch2(x, y, 40, 5) * 6, st = Math.floor(u / 62), fx = u - st * 62, fy = y - reihe * 34, kante = Math.min(fx, 62 - fx, fy, 34 - fy), nah = Math.max(0, 1 - Math.hypot(x - 110, y - 170) / 260);
    if (y > 268) { B.px(x, y, asche.ton(P.holz, 0.34 + nah * 0.2 + (Math.floor((x + Math.floor(y / 14) * 40) / 96) % 2) * 0.05 - (y % 14 < 1.5 ? 0.16 : 0) + (rausch2(x * 0.3, y * 2, 9, 2) - 0.5) * 0.14, x, y)); continue; }
    B.px(x, y, asche.ton(wand, 0.24 + nah * 0.34 + hashI(st, reihe, 9) * 0.1 - (kante < 2 ? 0.16 : kante < 5 ? 0.03 : 0) + (rausch2(x, y, 7, 3) - 0.5) * 0.1, x, y));
  }
  for (let y = 96; y < 268; y++) for (let x = 14; x < 214; x++) { const a = (x + 0.5 - 114) / 98, b = y < 176 ? (y + 0.5 - 176) / 80 : 0, r = Math.hypot(a, b); if (r > 1) continue; if (r > 0.8) { const w = Math.atan2(b * 80, a * 98), q = y < 176 ? ((w * 9 + 30) % 1) : ((y / 22) % 1); B.px(x, y, asche.ton(P.kalk, 0.32 + (a < 0 ? 0.14 : 0) + (q < 0.08 ? -0.18 : 0) - (r < 0.84 ? 0.12 : 0) + (rausch2(x, y, 6, 8) - 0.5) * 0.1, x, y)); } else B.px(x, y, asche.ton(P.glut, y < 200 ? 0.1 + Math.max(0, (y - 110) / 260) + (rausch2(x, y, 18, 4) - 0.5) * 0.12 : 0.44, x, y)); }
  for (let i = 0; i < 90; i++) { const x = 44 + hashI(i, 1, 61) * 140, y = 214 + hashI(i, 2, 61) * 26 + Math.abs(x - 114) * 0.1, r = 6 + hashI(i, 3, 61) * 6, h = hashI(i, 4, 61); B.kugel(x, y, r, r * 0.8, h < 0.3 ? P.basalt : P.glut, { hell: h < 0.3 ? -0.08 : -0.16 + h * 0.34, rau: 0.2, s: i }); }
  for (let y = 236; y < 272; y++) for (let x = 14; x < 214; x++) B.px(x, y, asche.ton(P.kalk, 0.44 - (y - 236) * 0.007 - (x % 50 < 2 ? 0.14 : 0) + (y < 240 ? 0.16 : 0) + (rausch2(x, y, 6, 6) - 0.5) * 0.1, x, y));
  B.schein(114, 200, 190, P.glut[9], 0.3); B.saeule(322, 236, 296, (t) => 50 + t * 5, P.holz, { fuss: 9, tex: (x) => Math.sin(x * 0.7) * 0.05 }); B.deckel(322, 236, 50, 9, P.holz, 0.55); for (const y of [250, 284]) for (let x = 266; x < 379; x++) for (let j = 0; j < 5; j++) if (Math.abs(x - 322) < 52) B.px(x, y + j + Math.sqrt(Math.max(0, 1 - ((x - 322) / 54) ** 2)) * 8, asche.ton(P.basalt, 0.5 - Math.abs(x - 310) / 160 - j * 0.03, x, y + j));
  B.saeule(322, 196, 232, (t) => 38 - Math.sin(t * Math.PI) * 14 + t * 6, P.basalt, { fuss: 5 }); B.rohr([[286, 184], [236, 178], [214, 172]], (t) => 26 - t * 20, P.basalt, { hell: 0.06 }); for (let y = 168; y < 202; y++) for (let x = 268; x < 394; x++) { const r = 5, ex = Math.max(0, 268 + r - x, x - 393 + r), ey = Math.max(0, 168 + r - y, y - 201 + r); if (ex * ex + ey * ey > r * r) continue; B.px(x, y, asche.ton(P.basalt, y < 176 ? 0.82 - (x - 268) * 0.0014 : 0.56 - (y - 176) * 0.012 - (x - 268) * 0.0012, x, y)); }
  for (const [x, P2, Q] of [[428, P.meer, P.holz], [462, P.asche, P.kupfer]]) { B.saeule(x, 262, 300, (t) => 21 - t * 3, Q, { fuss: 5 }); B.deckel(x, 262, 21, 6, P2, 0.6); } return B.rand(P.basalt).fertig();
});
const HG_GLUEH = ['#4a1a22,#7e2028,#a82c2a,#c84034', '#7e1010,#b81c14,#e03820,#f4643c', '#c03c08,#ec6a14,#ff9230,#ffbc60', '#e08a10,#ffb828,#ffd850,#fff0a0', '#ffd070,#ffecb0,#fffbe4,#ffffff'];
function hgEisen(stufe, n) { return stoff('hgeisen' + stufe + '_' + n, () => {      // aus der Stange wird mit jedem Schlag ein Keil
  const B = asche.blatt(120, 44), Q = asche.lang(...HG_GLUEH[Math.min(4, stufe)].split(',')), k = Math.min(1, n / 5), flach = Math.max(0, n - 5); for (let x = 8; x < 112; x++) { const t = (x - 8) / 104, h = (11 - flach * 2.2) * (1 - k * t * 0.86) + 1.4, y0 = 34 - h * 2; for (let y = Math.floor(y0); y < 34; y++) { const q = (y - y0) / (h * 2); B.px(x, y, asche.ton(Q, 0.86 - q * 0.6 - (t > 0.94 ? 0.1 : 0) + (rausch2(x, y, 6, 4) - 0.5) * 0.14, x, y)); } } return B.rand(asche.lang('#2a0a0c', '#4a1410')).fertig();
}); }
const hgHammer = () => stoff('hghammer', () => { const P = asche.P, B = asche.blatt(150, 60); B.rohr([[34, 30], [146, 34]], 9, P.holz); B.saeule(22, 6, 52, 14, P.basalt, { fuss: 3, hell: 0.08 }); B.deckel(22, 7, 14, 4, P.basalt, 0.78); return B.rand().fertig(); });
function hgSchmiedeBild(Z) {
  mb(hgSchmiede(), 0, 0); const st = Math.min(4, Z.stufe === undefined ? hgStufe(Z.hitze) : Z.stufe), puls = 0.16 + Math.sin(bildNr / 9) * 0.03; ctx.fillStyle = 'rgba(255,140,40,' + puls.toFixed(3) + ')'; ctx.beginPath(); ctx.ellipse(57, 112, 46, 20, 0, 0, 7); ctx.fill();
  for (let i = 0; i < 9; i++) { const t = ((bildNr / 60 + i / 9) % 1); ctx.fillStyle = i % 2 ? '#ffc848' : '#ff8a1c'; ctx.globalAlpha = 1 - t; ctx.fillRect(30 + hashI(i, 3, 8) * 56 + Math.sin(t * 6 + i) * 3, 112 - t * 46, 1.2, 1.2); ctx.globalAlpha = 1; }
  const b = hgEisen(st, Z.schlag); if (Z.teil === 0) { if (hgStufe(Z.hitze) < 5) mb(b, 28, 92); } else if (Z.teil > 0 && Z.stufe < 5) mb(b, 128, 68);
  if (Z.teil === 1) { const d = bildNr - Z.hieb, w = Z.hieb && d < 14 ? (d < 3 ? 0 : -(d - 3) / 11 * 0.8) : -0.8 + Math.sin(bildNr / 20) * 0.03; ctx.save(); ctx.translate(222, 86); ctx.rotate(w + 0.06); mb(hgHammer(), -73, -28); ctx.restore(); }
  Z.funken = Z.funken.filter(f => (f[0] += f[2], f[1] += f[3], f[3] += 0.12, --f[4] > 0)); for (const f of Z.funken) { ctx.fillStyle = f[4] % 3 ? '#ffd850' : '#ffffff'; ctx.fillRect(f[0], f[1], 1.4, 1.4); }
  mb(holzTafel(464, 34, false, 12), 4, 4); mt(Z.teil === 0 ? 'Das Eisen glüht ' + HG_FARBEN[st][0] + '.' : Z.teil === 1 ? 'Kling! Zähl gut mit.' : 'Und jetzt?', 11, 8, { g: 8 }); if (Z.teil < 2) mt(Z.teil ? 'A: Schlag   B: genug' : 'A: herausnehmen', Z.teil ? 146 : 160, 8, { g: 7 });
}

// Fußspuren des kleinen Hauses, vom Südtor bis in den Hof: je Feld vier Abdrücke
const RH_SPUR = [[21, 43], [21, 41], [23, 40], [26, 41], [29, 40], [32, 41], [35, 40], [38, 40], [41, 40], [41, 38], [42, 37]];
const rhStreckt = () => W && W.karte.id === 'russheim' && hgStunde() >= 19 && !nacht();      // abends strecken die Häuser die Beine
const rhHub = (i) => { const t = ((SP.zeit * 60 + i * 400) % 2800) / 240; return t >= 1 ? 0 : Math.sin(t * Math.PI) ** 0.6 * 18; };
{ const alt = zeichneKarte; zeichneKarte = function (X, k, kx, ky, vw, vh, nr, bew, ...r) {
  if (!hgHier(k) || !W || W.karte !== k || !bew.length) return alt(X, k, kx, ky, vw, vh, nr, bew, ...r); const zurueck = [];
  if (k.id === 'hammerglut') {
    if (SP.flags.q_rh_haus === 1 && !fl('rh_gefunden')) for (const [x, y] of RH_SPUR) bew.push({ y: -900, z() { X.fillStyle = 'rgba(28,18,30,0.42)'; for (const [a, b] of [[7, 9], [20, 9], [7, 21], [20, 21]]) { X.beginPath(); X.ellipse(x * 32 - kx + a + 2, y * 32 - ky + b + 2, 4, 3, 0, 0, 7); X.fill(); } } });
    if (SP.flags.hg_glut > 0) { const s = W.s; bew.push({ y: s.py * 2 + (s.dir === 1 ? 0.5 : 1.5), z() { const l = s.dir === 2; X.save(); X.translate(Math.round(s.px * 2) - kx + (l ? 4 : 28), Math.round(s.py * 2) - ky + 4 + (s.geht > 0 ? (s.schritt >> 3) & 1 : 0)); if (!l) X.scale(-1, 1); X.globalAlpha = 1; X.drawImage(hgPfanne(), -14, -6); X.restore(); } }); }
  } else if (rhStreckt()) {
    const t = kartenTeile(k), T = k.tore.filter(q => k.z[q[1]][q[0]] === 'D');
    T.forEach((q, i) => { const h = rhHub(i); if (h < 0.5 || (W.s.x === q[0] && Math.abs(W.s.y - q[1]) < 3)) return; const o = t.dinge.find(d => d.b && !d.baum && d.b.width > 100 && Math.abs(d.t + d.b.height - q[1] * 32 - 32) < 8 && d.x < q[0] * 32 && d.x + d.b.width > q[0] * 32 + 32); if (!o) return;
      if (!W.rhGesehen && Math.abs(q[0] - W.s.x) < 7 && Math.abs(q[1] - W.s.y) < 6) { W.rhGesehen = 1; kurzmeldung('Ein Haus steht auf und streckt die Beine.'); }
      const y = o.t, wackel = h > 16 ? Math.sin(bildNr / 3) * 0.8 : 0, x = o.x; zurueck.push(() => { o.t = y; o.x = x; }); o.t = y - Math.round(h); o.x = x + Math.round(wackel); for (const a of [0.24, 0.76]) { const b = rhBein(); bew.push({ y: o.y - 0.5, z() { const u = Math.round(x + o.b.width * a - b.width / 2 - kx), v = q[1] * 32 - 5 - ky; X.drawImage(b, u, v); } }); }
    });
  }
  try { return alt(X, k, kx, ky, vw, vh, nr, bew, ...r); } finally { for (const f of zurueck) f(); }
}; }

// ---------- Mittag: der Große Hammer schlägt zwölf ----------
function hgHammerUhr() {
  const s = hgStunde(), m = hgN('hg_mahlzeit'); if (W.karte.id !== 'hammerglut') return; const H = W.hgHammer = W.hgHammer || { alt: s, n: 0, t: 0 };
  if (H.alt < 12 && s >= 12 && s < 12.5) { if (m) { H.n = 12; H.t = 0; } else kurzmeldung('Es ist Mittag. Man merkt es daran, dass keiner aufhört.'); } H.alt = s;
  if (H.n > 0 && --H.t <= 0) { H.t = 46; H.n--; ton(29, 0.9, 'triangle', 0.12); ton(41, 0.3, 'sine', 0.05); W.ruettel = Math.max(W.ruettel || 0, 5); if (H.n === 9) kurzmeldung('Der Große Hammer schlägt. „MAHLZEIT!“, ruft die Stadt.'); if (H.n === 0) hgLeute(W.karte, false); }
}

// ---------- Einhängen ----------
{ const alt = betreten; betreten = function (id, k) {
  alt(id, k); if (KARTEN[id] !== k) return; if (SP.flags.hg_glut > 0 && id !== 'hammerglut') { SP.flags.hg_glut = 0; kurzmeldung('Zwischen Tür und Angel zieht es. Die Glut ist aus.'); }
  if (hgHier(k)) { hgLeute(k, true); W.hgHammer = null; if (id === 'hammerglut') { if (hgZeit() === 4) kurzmeldung('Mahlzeit! Bis zwei wird am Kessel gegessen.'); } return; }
  if (id === 'halle_asche') hgFay(); if (id === 'archiv') return hgFluester(); if (id === 'hg_esse_unten' && hgN('hg_nachtschicht') && nacht()) { W.fig = W.fig.filter(f => f.id !== 'hg_norbert'); kurzmeldung('Der Hocker ist leer. Er sieht zum ersten Mal ausgeruht aus.'); }
  if (id === 'hg_esse' && hgZeit() === 4) { W.fig = W.fig.filter(f => f.id !== 'hg_thorhild'); kurzmeldung('An der Schürze am Haken steckt ein Zettel: „Mahlzeit.“'); }
}; }
{ const alt = weltSchritt; weltSchritt = function () { alt(); const k = W && W.karte; if (hgHier(k)) hgVormalen(); if (!k || W.wechsel || sperre || UI.length) return; if (hgHier(k)) { hgHammerUhr(); if (bildNr % 90 === 0) hgLeute(k, false); } else if (k.id === 'archiv' && bildNr % 60 === 0) hgFluester(); }; }
// Anzeige, wie viele Schritte die Glut noch hält
{ const alt = zeichneStimmung; zeichneStimmung = function (k, kx, ky, dunkel) {
  alt(k, kx, ky, dunkel); const n = SP.flags.hg_glut; if (!(n > 0) || k.id !== 'hammerglut' || !W || W.karte !== k || UI.length) return; mb(holzTafel(156, 34, false, 8), 158, 4); mb(hgPfanne(), 163, 6); mt(n + (n === 1 ? ' Schritt' : ' Schritte'), 185, 8, n < 9 ? { g: 7, c: '#ffb070' } : { g: 7 });
}; }
