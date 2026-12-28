'use strict';
// ===================================================================
// NACHHALL  -  Aufgaben: Leute mit ? haben etwas zu tun fuer dich, bei ! kannst du abgeben.
// Stand je Aufgabe in SP.flags['q_' + id]: 1 angenommen, 2 erledigt.
// danach: was der Auftraggeber sagt, wenn alles erledigt ist, danachAn: dasselbe fuer den Empfaenger. Ohne danach gilt wieder sein alter Text.
// ===================================================================
const hatWesen = (...n) => n.some(x => SP.gebunden[wesenNr(x)]), warIn = (id) => !!(SP.besucht || {})[id];
const sammelZahl = (q) => q.dinge.filter((_, i) => fl('s_' + q.id + i)).length;
const AUFGABEN = [
  { id: 'kescher', name: 'Etwas Glitschiges', geber: ['wurzelheim', 'd:Mädchen mit Kescher'], ab: () => fl('starter'), ort: () => 'moosgarten',
    start: ['Ich versuche seit Tagen, ein Glitsch zu keschern. Ich habe schon drei Stiefel und einen Onkel.', 'Zeigst du mir eins, wenn du es gebunden hast? Im Moosgarten sollen welche wohnen.'], text: 'Binde ein Glitsch und zeig es dem Mädchen mit dem Kescher in Wurzelheim.', fertig: () => hatWesen('Glitsch'),
    ende: ['Boah! Es ist ja noch glitschiger, als es heißt!', 'Hier, die habe ich beim Keschern gefunden. Ich brauche sie nicht, ich will ja Fische.'], lohn: [['silbersiegel', 2], ['siegel', 3]] },
  { id: 'waesche', name: 'Verwehte Wäsche', geber: ['wurzelheim', 'd:Wäscherin mit Korb'], ab: () => fl('starter'), bild: 'waesche', wort: 'Ein Wäschestück hängt im Gebüsch. Es ist noch feucht.', dinge: [['farnpfad', 4, 16], ['moosgarten', 15, 5], ['lianenfurt', 24, 7]],
    start: ['Der Wind hat mir drei Stücke von der Leine geholt. Einfach so. Ohne zu fragen!', 'Eins ist nach Norden geflogen, zwei nach Süden. Bringst du sie mir?'], text: 'Finde drei Wäschestücke: im Moosgarten, auf dem Farnpfad und in Lianenfurt.',
    ende: ['Mein Hemd! Mein Laken! Und... das ist nicht von mir. Aber es ist hübsch, ich behalte es.', 'Nimm den Sud. Der hilft gegen Schrammen und Grasflecken.'], lohn: [['kraeutersud', 2]] },
  { id: 'paket', name: 'Ein eiliges Paket', geber: ['farnpfad', 'd:Müder Bote'], an: ['lianenfurt', 'd:Koch vor dem Rasthaus'], ab: () => fl('boKampf'), ort: () => 'lianenfurt',
    start: ['Meine Füße. Oh, meine Füße. Das Paket hier muss zum Koch nach Lianenfurt. Es ist eilig.', 'Seit vorgestern.'], text: 'Bring das Paket zum Koch vor dem Rasthaus in Lianenfurt.', fertig: () => true,
    ende: ['Mein Pfeffer! Zwei Tage lang hat hier alles nach nichts geschmeckt. Die Gäste haben es für Kunst gehalten.', 'Hier, dein Botenlohn. Mit Trinkgeld.'], geld: 400, lohn: [['heiltee', 2]] },
  { id: 'lupe', name: 'Zehn Sorten Fußabdruck', geber: ['farnpfad', 'd:Mädchen mit Lupe'], ab: () => fl('boKampf'), start: ['Ich sammle Fußabdrücke. Von jeder Art einen. Ich habe schon zwei, und einer ist meiner.', 'Wenn du zehn verschiedene Wesen gebunden hast, dürfen sie bei mir in den Matsch treten?'],
    text: () => 'Binde zehn verschiedene Wesen. Bisher: ' + Object.keys(SP.gebunden).length + ' von 10.', fertig: () => Object.keys(SP.gebunden).length >= 10, ende: ['Zehn! Und der eine hat gar keine Füße, der hat einen Strich gemacht. Das ist der beste!', 'Das ist mein Glitzerzeug. Du hast es verdient.'], lohn: [['silbersiegel', 3]] },
  { id: 'hammer', name: 'Der Hammer des Vaters', geber: ['lianenfurt', 'd:Alter Brückenbauer'], ab: () => fl('boKampf'), ort: () => 'flussaue', geheim: 'grotte',
    start: ['Diese Brücke hat mein Vater gebaut. Mit einem einzigen Hammer. Den hat er vor mir versteckt, damit ich etwas Vernünftiges lerne.', 'Er sagte immer: „Ganz oben an der Flussaue, wo zwei Steine tuscheln.“ Ich bin zu alt zum Suchen.'], text: () => fl('hammer') ? 'Du hast den Hammer. Bring ihn dem alten Brückenbauer in Lianenfurt.' : 'Such ganz oben links an der Flussaue bei den zwei Steinen nach einem Versteck.', fertig: () => fl('hammer'),
    ende: ['Das ist er. Das ist er wirklich. Er ist kleiner, als ich ihn in Erinnerung habe.', 'Oder ich bin größer geworden. Danke dir.'], geld: 600, lohn: [['goldsiegel', 1]] },
  { id: 'nachtlicht', name: 'Licht für die Nacht', geber: ['dickichtweg', 'd:Wanderin mit Laterne'], ab: () => fl('boKampf'), start: ['Meine Laterne geht immer aus, wenn es unheimlich wird. Also genau dann, wenn ich sie brauche.', 'Es gibt Wesen, die nachts von allein leuchten. Zeig mir eins, dann traue ich mich nach Hause.'],
    text: 'Binde ein Wesen, das leuchtet: Glimm, Funzel, Lampyr oder Funkelkorn. Die meisten kommen nur nachts heraus.', fertig: () => hatWesen('Glimm', 'Funzel', 'Lampyr', 'Funkelkorn', 'Flämmlein'), ende: ['Oh, das ist schön. Das ist viel schöner als meine Laterne. Und es atmet!', 'Dann gehe ich jetzt. Gleich. Noch fünf Minuten.'], lohn: [['klartee', 2], ['silbersiegel', 1]] },
  { id: 'hut', name: 'Ein Hut auf Reisen', geber: ['blaetterdach', 'd:Mann ohne Hut'], ab: () => fl('boKampf'), bild: 'hut', wort: 'Ein Hut liegt im Gras und sieht aus, als würde er zuhören.', dinge: [['tempelhain', 5, 3]],
    start: ['Früher hieß ich „Mann mit Hut“. Das war eine bessere Zeit.', 'Er ist von hier oben nach Nordwesten gesegelt, über den Dickichtweg, zu diesen alten Steinen.'], text: 'Der Hut ist zu den alten Steinen geflogen, nördlich vom Dickichtweg. Bring ihn zurück nach Blätterdach.', ort: () => 'tempelhain',
    ende: ['Mein Hut! Er riecht nach Weihrauch und Abenteuer.', 'Weißt du was? Er hat mehr erlebt als ich. Hier, für deine Mühe.'], lohn: [['goldsiegel', 1]],
    danach: ['Er sitzt wieder. Ich halte ihn mit beiden Händen fest.', 'Deshalb kann ich dir nicht winken. Denk dir das Winken bitte dazu.'] },
  { id: 'ende', name: 'Wo der Weg endet', geber: ['blaetterdach', 'd:Alte Geschichtenerzählerin'], ab: () => fl('gruen_fertig'), ort: () => 'farnpfad', geheim: 'lichtung',
    start: ['Ich kenne eine Geschichte über einen Weg, der endet. Aber nur für Leute, die umdrehen.', 'Auf dem Farnpfad gibt es so eine Stelle. Seit der Boden ruhig ist, träume ich jede Nacht davon. Schaust du für mich nach?'], text: () => warIn('lichtung') ? 'Du warst dort. Erzähl es der Geschichtenerzählerin in Blätterdach.' : 'Such auf dem Farnpfad die Stelle, an der der Weg endet.', fertig: () => warIn('lichtung'),
    ende: ['Ein Nest, das singt? Warte, langsam. Ich brauche etwas zu schreiben.', 'Jetzt hat meine Geschichte ein Ende. Und du kommst darin vor. Mit größerer Nase, für die Spannung.'], lohn: [['weckwurz', 2]], geld: 500 },
  { id: 'netze', name: 'Drei Netze auf Abwegen', geber: ['stelzenried', 'g:stelzenried3'], ab: () => true, bild: 'netz', wort: 'Ein Fischernetz hat sich hier verfangen. Es wehrt sich ein bisschen.', dinge: [['irrweg', 4, 10], ['schilfsee', 3, 14], ['torfstich', 4, 13]],
    start: ['Drei Netze sind mir davongeschwommen. Normal ist das nicht, sie waren trocken aufgehängt.', 'Eins ist zurück in den Irrweg, zwei nach Süden. Hilfst du mir?'], text: 'Finde drei Netze: im Irrweg, am Schilfsee und im Torfstich.', ende: ['Alle drei! Und in einem steckt eine Perle. Die gehört dann wohl dir, ich will nur Fische.'], lohn: [['flutperle', 1], ['kraeutersud', 1]] },
  { id: 'licht15', name: 'Das fünfzehnte Licht', geber: ['stelzenried', 'g:stelzenried5'], ab: () => true, ort: () => 'irrweg', start: ['Vierzehn Lichter, jede Nacht. Seit gestern sind es fünfzehn. Das macht mich ganz verrückt.', 'Fang mir eins! Ein Flämmlein. Dann stimmt die Rechnung wieder.'], text: 'Binde nachts im Nebelmoor ein Flämmlein.', fertig: () => hatWesen('Flämmlein'),
    ende: ['Vierzehn. Wunderbar. Jetzt kann ich schlafen.', '...Sechzehn? Wieso sechzehn?!'], lohn: [['silbersiegel', 3]] },
  { id: 'tasse', name: 'Omas gute Tasse', geber: ['torfstich', 'g:torfstich2'], ab: () => true, ort: () => 'torfstich', start: ['Der Torf gibt alles zurück, man muss nur graben. Meine Oma hat hier mal ihre gute Tasse verloren.', 'An den drei Torfhaufen darfst du graben. Finde zweimal etwas, dann bin ich sicher, dass du es kannst, und verrate dir den Trick.'], text: () => 'Finde beim Graben im Torfstich zweimal etwas. Bisher: ' + Math.min(2, SP.flags.funde || 0) + ' von 2.', fertig: () => (SP.flags.funde || 0) >= 2,
    ende: ['Du hast Talent! Der Trick: Nach zwei Stichen bleiben nur noch wenige Felder übrig. Rechnen statt Schaufeln.', 'Die Tasse? Ach, die steht zu Hause. Ich wollte nur sehen, ob du es durchziehst.'], geld: 700, lohn: [['weckwurz', 1]] },
  { id: 'boot', name: 'Ein Boot für niemanden', geber: ['altried', 'g:altried3'], ab: () => fl('k_g:altried3'), bild: 'holz', wort: 'Eine gute Planke, schwarz vom Moorwasser. Hält ewig.', dinge: [['irrweg', 13, 14], ['torfstich', 19, 13], ['schilfsee', 18, 12]], geheim: 'nebelinsel',
    start: ['Ich baue Boote für ein Dorf, das keins mehr braucht. Aber eins baue ich noch fertig. Für dich, wenn du willst.', 'Mir fehlen drei Planken Moorholz. Die liegen im Irrweg, am Schilfsee und im Torfstich.', 'Da draußen im Nebel ist nämlich eine Insel. Die steht auf keiner Karte. Mein Großvater ist einmal vorbeigefahren. Er hat danach nicht mehr viel geredet.'], text: 'Finde drei Planken Moorholz: im Irrweg, am Schilfsee und im Torfstich.',
    ende: ['Moorholz! Warte. Hier ein Nagel, da ein Nagel... fertig. Das Loch vom letzten Kampf habe ich auch gestopft.', 'Es liegt gleich hier am Ufer, rechts von uns. Fahr einfach geradeaus, bis du nichts mehr siehst. Dann bist du richtig.'], lohn: [['kraeutersud', 1]],
    danach: ['Dein Boot schwimmt. Das sage ich ohne Stolz. Mit ein bisschen Stolz.', 'Das nächste baue ich wieder für niemanden. Aber mit zwei Sitzen.'] },
];
function aufgabeVorbereiten(q) { q.bereit = 1; q.fertig = () => sammelZahl(q) === q.dinge.length; if (!q.ort) q.ort = () => (q.dinge.find((_, i) => !fl('s_' + q.id + i)) || [q.geber[0]])[0]; const alt = q.text; q.text = () => q.fertig() ? 'Alles gefunden! Bring es zurück: ' + geberName(q) + ', ' + KARTEN[q.geber[0]].titel + '.' : alt + (q.dinge.length > 1 ? ' Gefunden: ' + sammelZahl(q) + ' von ' + q.dinge.length + '.' : ''); }
for (const q of AUFGABEN) if (q.dinge) aufgabeVorbereiten(q);
const qStand = (q) => SP.flags['q_' + q.id] || 0, qText = (q) => typeof q.text === 'function' ? q.text() : q.text, qZiel = (q) => q.an || q.geber;
function geberName(q) { return q.geber[1].startsWith('d:') ? q.geber[1].slice(2) : (KARTEN[q.geber[0]].figuren.find(f => f.id === q.geber[1]) || {}).name || ''; }
function qOrt(q) { return q.fertig() ? qZiel(q)[0] : q.ort ? q.ort() : null; }
function verfolgteAufgabe() { const q = AUFGABEN.find(a => a.id === SP.flags.verfolgt); return q && qStand(q) === 1 ? q : null; }
// Wer gerade etwas zu vergeben oder abzunehmen hat, steht immer an seinem Platz
function istGeber(ort, id) { return AUFGABEN.some(q => (q.geber[0] === ort && q.geber[1] === id && (qStand(q) === 1 || (!qStand(q) && q.ab()))) || (q.an && q.an[0] === ort && q.an[1] === id && qStand(q) === 1)); }
function aufgabeBei(f) {                             // [Aufgabe, 'neu' | 'offen' | 'fertig']
  const o = W.karte.id; for (const q of AUFGABEN) { const s = qStand(q), z = qZiel(q); if (s === 1 && z[0] === o && z[1] === f.id && q.fertig()) return [q, 'fertig']; }
  for (const q of AUFGABEN) if (q.geber[0] === o && q.geber[1] === f.id && qStand(q) !== 2) { const s = qStand(q); if (s === 1) return [q, 'offen']; if (!s && q.ab()) return [q, 'neu']; } return null;
}
function lohnText(q) { return [].concat(q.geld ? [q.geld + ' Marken'] : [], (q.lohn || []).map(([i, n]) => (n > 1 ? n + ' ' : '') + ITEMS[i].name)).join(', '); }

// ---------- Reden, annehmen, abgeben ----------
EREIGNIS.aufgabe = async function (f) {
  const a = aufgabeBei(f), name = f.name; if (!a) return f.altFn ? EREIGNIS[f.altFn](f) : rede(f.text, name); const [q, art] = a;
  if (art === 'neu') {
    await rede(q.start, name); if (!(await frage('Aufgabe annehmen: „' + q.name + '“?'))) return rede('Kein Problem. Ich bin noch eine Weile hier.', name);
    SP.flags['q_' + q.id] = 1; if (!verfolgteAufgabe()) SP.flags.verfolgt = q.id; ton(72, 0.12, 'square', 0.05); await pause(6); ton(79, 0.25, 'square', 0.05); await sag('„' + q.name + '“ steht jetzt im Tagebuch unter Aufgaben.'); aufgabenDinge(W.karte.id, W.karte);
    if (!(q.fertig() && !q.an)) return; await rede('Moment, hast du das etwa schon?', name);
  } else if (art === 'offen') { if (f.altFn && f.altFn !== 'aufgabe') await EREIGNIS[f.altFn](f); else if (Math.random() < 0.5 && f.text) await rede(f.text, name); return sag(qText(q)); }
  await rede(q.ende, name); SP.flags['q_' + q.id] = 2; for (const [i, n] of q.lohn || []) gib(i, n); if (q.geld) SP.geld += q.geld; for (const t of [67, 72, 76, 79]) { ton(t, 0.16, 'square', 0.05); await pause(6); }
  await sag('Aufgabe erledigt: „' + q.name + '“. Du erhältst: ' + lohnText(q) + '.'); if (SP.flags.verfolgt === q.id) { const n = AUFGABEN.find(o => qStand(o) === 1); SP.flags.verfolgt = n ? n.id : 0; } danachReden(); aufgabenDinge(W.karte.id, W.karte);
};
function danachReden() {                             // wer seine Aufgabe los ist, erzaehlt nicht mehr davon, als waere sie noch offen
  for (const q of AUFGABEN) if (qStand(q) === 2) for (const [wer, t] of [[q.geber, q.danach], [q.an, q.danachAn]]) { const text = typeof t === 'function' ? t() : t, f = wer && text && wer[0] === W.karte.id && W.fig.find(e => e.id === wer[1]); if (!f) continue; if (f.kampf) { if (!fl('k_' + f.id)) continue; f.name = f.kampf.name; delete f.kampf; } f.text = text; }
}
function ruesteFiguren() {                           // Leute mit Aufgabe bekommen ihr Zeichen und hoeren auf herumzulaufen
  for (const f of W.fig) {
    if (f.fn !== 'aufgabe') { if (!AUFGABEN.some(q => (q.geber[0] === W.karte.id && q.geber[1] === f.id) || (q.an && q.an[0] === W.karte.id && q.an[1] === f.id))) continue; if (f.kampf) { if (!fl('k_' + f.id)) continue; f.text = f.kampf.nach; f.name = f.kampf.name; delete f.kampf; } if (!aufgabeBei(f)) continue; f.altFn = f.fn; f.fn = 'aufgabe'; }
    else if (!aufgabeBei(f)) { f.fn = f.altFn; }
  }
}
function zeichenVon(f) {                             // '?' hat etwas fuer dich, '!' wartet auf dich
  if (f.kampf && !fl('k_' + f.id)) return ''; const a = aufgabeBei(f); if (a) return a[1] === 'neu' ? '?' : a[1] === 'fertig' ? '!' : '';
  const fn = f.fn; if (fn === 'runhild') return fl('dorf') ? '' : fl('atem') ? '!' : '?'; if (fn === 'gloeckner') return fl('ebbe_altried') ? '' : fl('kloeppel') ? '!' : fl('glocke_tipp') ? '' : '?';
  if (fn === 'moosGaertnerin') return fl('horch_moosgarten') ? '' : '?'; if (fn === 'schleicherin') return fl('horch_verwachsen') ? '' : '?'; if (fn === 'namenlos') return fl('name_gerold') ? '' : fl('moorsatz') ? '!' : '?'; if (fn === 'schuhMann') return fl('schuh_ende') ? '' : '!'; return '';
}

// ---------- Dinge, die nur waehrend einer Aufgabe herumliegen ----------
function aufgabenDinge(id, k) {
  for (const q of AUFGABEN) if (q.dinge) q.dinge.forEach((d, i) => { if (d[0] === id) neuesExtra(k, q.bild, d[1], d[2], 'aufheben', 30, qStand(q) === 1 && !fl('s_' + q.id + i)); });
  if (id === 'flussaue') neuesExtra(k, 'spalt', 8, 1, 'spalt', 34, qStand(AUFGABEN.find(q => q.id === 'hammer')) > 0 || fl('spalt'));
  if (id === 'altried') neuesExtra(k, 'boot', 6, 15, 'bootFahrt', 30, fl('q_boot') && SP.flags.q_boot === 2);
}
Object.assign(EREIGNIS, {
  async aufheben(x, y) {
    for (const q of AUFGABEN) for (let i = 0; q.dinge && i < q.dinge.length; i++) { const d = q.dinge[i]; if (d[0] !== W.karte.id || d[1] !== x || d[2] !== y || qStand(q) !== 1 || fl('s_' + q.id + i)) continue; ton(79, 0.2, 'square', 0.05); await sag(q.wort); SP.flags['s_' + q.id + i] = 1; aufgabenDinge(W.karte.id, W.karte); return sag('„' + q.name + '“: ' + sammelZahl(q) + ' von ' + q.dinge.length + ' gefunden.' + (q.fertig() ? ' Das ist alles! ' + geberName(q) + ' wartet schon. Ort: ' + KARTEN[q.geber[0]].titel + '.' : '')); }
  },
  async spalt() { if (!fl('spalt')) { SP.flags.spalt = 1; await sag('Zwei Steine, die so dicht beieinander liegen, als würden sie tuscheln. Dazwischen ist ein Spalt. Kalte Luft kommt heraus.'); await sag('Du ziehst den Bauch ein.'); } starteWechsel('grotte', 8, 8, 1); },
  async hammer() { if (fl('hammer')) return sag('An der Wand sind Striche: Größe eines Kindes, Jahr für Jahr. Irgendwann hören sie auf.'); SP.flags.hammer = 1; ton(79, 0.2, 'square', 0.05); await sag('Auf einem Sockel liegt ein kleiner Hammer. Der Griff ist blank vom Anfassen.'); await sag('Daneben hat jemand an die Wand geschrieben: „Falls du das findest, mein Junge: Bau, was du willst.“'); await sag('Du nimmst den Hammer mit.'); },
  async bootFahrt() { if (!(await frage(warIn('nebelinsel') ? 'Zur Insel im Nebel fahren?' : 'Ein kleines Boot. In den Nebel hinausfahren?'))) return; if (!warIn('nebelinsel')) await sag('Du ruderst geradeaus, bis du nichts mehr siehst. Dann noch ein Stück.'); starteWechsel('nebelinsel', 8, 11, 1); },
  async bootZurueck() { if (await frage('Zurück nach Altried rudern?')) starteWechsel('altried', 5, 13, 0); },
  async ersterName() {
    await sag('Ein winziger Schrein, kaum höher als dein Knie. Davor liegen Kiesel, sauber im Kreis.'); await rede(['„Hier wohnte das Kleinste von uns.“', '„Sein Name war der erste, den ihr vergessen habt. Es hat drei Tage am Ufer gewartet. Dann hat es aufgehört zu warten.“'], 'Schrein');
    if (!fl('erster_name')) { SP.flags.erster_name = 1; await sag('Die Schrift ist gekratzt, nicht gemeißelt. So wie die Seite der Leisen.'); await sag('Du legst einen Kiesel dazu. Etwas Kleines raschelt im Schilf und läuft ein Stück neben dir her.'); gib('lichtsplitter', 1); await sag('Als du dich umdrehst, liegt dort ein Lichtsplitter.'); }
  },
});
Object.assign(EXTRA_BILD, {
  waesche: () => stoff('x_waesche', () => { const m = mal(40, 34, 3); m.el(20, 26, 16, 7, '#3f8a48'); m.el(14, 22, 8, 6, '#5cb45a'); vieleck(m, [[10, 8], [30, 6], [33, 22], [22, 25], [9, 21]], '#f0ece0'); vieleck(m, [[10, 8], [18, 7], [15, 23], [9, 21]], '#ffffff'); m.li(22, 7, 24, 24, '#c8c4d0'); m.re(12, 12, 17, 2, '#d86a6a'); m.re(12, 16, 18, 2, '#d86a6a'); return umriss(m.c, '#2a2438'); }),
  hut: () => stoff('x_hut', () => { const m = mal(38, 26, 3); m.el(19, 20, 17, 4, '#6a4a34'); m.el(19, 18, 16, 3, '#94704a'); m.el(19, 12, 10, 8, '#7a5a40'); m.el(16, 10, 6, 5, '#a88460'); m.re(9, 14, 20, 3, '#b8403a'); m.li(27, 13, 33, 3, '#e8e0d0'); return umriss(m.c, '#24180f'); }),
  netz: () => stoff('x_netz', () => { const m = mal(42, 32, 3); m.el(21, 24, 18, 7, '#4a5a4a'); for (let i = 0; i < 8; i++) { m.li(5 + i * 4, 28, 10 + i * 4, 10, '#c8b888'); m.li(36 - i * 4, 28, 31 - i * 4, 10, '#a89868'); } m.el(9, 26, 3, 3, '#d85a3a'); m.el(32, 27, 3, 3, '#d85a3a'); m.el(22, 12, 3, 3, '#e8b040'); return umriss(m.c, '#221c14'); }),
  holz: () => stoff('x_holz', () => { const m = mal(48, 24, 3); for (const [x, y, f] of [[4, 14, '#3a2c28'], [8, 8, '#4a3a34']]) { m.re(x, y, 38, 7, f); m.re(x, y, 38, 1, '#7a665a'); m.re(x + 36, y, 2, 7, '#a89080'); m.re(x + 8, y + 3, 12, 1, '#2a1e1c'); } m.re(10, 17, 5, 2, '#5a7a4a'); return umriss(m.c, '#14100e'); }),
  hammer: () => stoff('x_hammer', () => { const m = mal(40, 48, 3), P = STEIN.map(hexVon); m.re(8, 26, 24, 20, P[2]); m.re(8, 26, 24, 3, P[4]); m.re(8, 26, 3, 20, P[3]); m.re(29, 26, 3, 20, P[1]); m.li(12, 24, 28, 12, '#b07a44'); m.li(12, 25, 28, 13, '#7a5030'); m.re(24, 6, 9, 10, '#8a929c'); m.re(24, 6, 9, 2, '#d0d8e0'); return umriss(m.c, '#16181c'); }),
  spalt: () => stoff('x_spalt', () => { const m = mal(52, 46, 3), P = STEIN.map(hexVon); m.el(14, 28, 13, 17, P[2]); m.el(11, 24, 8, 11, P[4]); m.el(39, 28, 13, 17, P[2]); m.el(41, 23, 7, 10, P[3]); vieleck(m, [[26, 8], [31, 24], [29, 45], [22, 45], [21, 26]], '#0c0e12'); m.el(8, 40, 7, 4, '#437a44'); m.el(44, 41, 7, 4, '#437a44'); return umriss(m.c, '#16181c'); }),
  boot: () => stoff('x_boot', () => { const m = mal(64, 40, 3); m.el(32, 34, 30, 5, 'rgba(190,230,226,0.35)'); vieleck(m, [[3, 16], [61, 16], [52, 33], [12, 33]], '#5a4030'); vieleck(m, [[3, 16], [61, 16], [58, 21], [6, 21]], '#8a6646'); m.re(8, 17, 48, 3, '#2a1c16'); m.re(18, 15, 5, 8, '#a07c54'); m.re(40, 15, 5, 8, '#a07c54'); m.li(26, 4, 46, 26, '#c49a64'); m.li(27, 4, 47, 26, '#8a6438'); m.el(26, 4, 3, 4, '#c49a64'); return umriss(m.c, '#160f0c'); }),
});

// ---------- Einhaengen ----------
{ const alt = betreten; betreten = function (id, k) { alt(id, k); aufgabenDinge(id, k); danachReden(); ruesteFiguren(); }; }
{ const alt = zielOrte; zielOrte = function () { const L = alt(), q = verfolgteAufgabe(), o = q && qOrt(q); return o && !L.includes(o) ? L.concat(o) : L; }; }
{ const alt = zeichneStimmung; zeichneStimmung = function (k, kx, ky, dunkel) {
  alt(k, kx, ky, dunkel); if (!sperre && bildNr % 8 === 0) ruesteFiguren(); if (UI.length) return;
  for (const f of W.fig) { const z = zeichenVon(f); if (!z) continue; const x = f.px + 8 - kx / 2, y = f.py - 25 - ky / 2 + Math.round(Math.sin(bildNr / 14 + f.x) * 3) / 2; if (x < -10 || x > 250 || y < -14 || y > 170) continue; mb(stoff('marke' + z, () => { const m = mal(18, 28, 1), F = z === '?' ? ['#ffd84a', '#fff4b0'] : ['#7ae068', '#dcffc8'];
    if (z === '?') { m.re(4, 2, 10, 4, F[0]); m.re(2, 4, 4, 6, F[0]); m.re(12, 4, 4, 7, F[0]); m.re(9, 10, 5, 4, F[0]); m.re(7, 13, 4, 5, F[0]); m.re(7, 21, 4, 4, F[0]); m.re(4, 2, 9, 1, F[1]); m.re(2, 4, 1, 5, F[1]); } else { m.re(6, 2, 6, 16, F[0]); m.re(6, 21, 6, 5, F[0]); m.re(6, 2, 2, 15, F[1]); m.re(6, 21, 2, 4, F[1]); } return umriss(m.c, '#2a1a10'); }), x - 4.5, y - 7); }
}; }

// ---------- Tagebuch: Seite Aufgaben ----------
// Erledigtes ist zugeklappt, bis man den Knopf unter der Liste drueckt. Der Knopf ist immer der letzte Eintrag
const aufgabenErledigt = () => AUFGABEN.filter(q => qStand(q) === 2);
function aufgabenListe() { return SP.zeigErledigt ? aufgabenErledigt() : AUFGABEN.filter(q => qStand(q) === 1); }
const aufgabenAb = (i, n) => Math.max(0, Math.min(n - 5, Math.min(i, n - 1) - 2));
function maleAufgaben(i) {
  const L = aufgabenListe(), da = aufgabenErledigt().length, offen = AUFGABEN.filter(q => qStand(q) === 1).length, zeig = SP.zeigErledigt, P = (t, x, y, w, c) => { for (const z of umbruch(t, w, 7)) { tx(z, x, y, { g: 7, c }); y += 9.5; } return y; }; mb(pergament(286, 272, 73), 92, 20);
  const ab = aufgabenAb(i, L.length); L.slice(ab, ab + 5).forEach((q, k) => { const y = 21 + k * 22, an = ab + k === i, weg = qStand(q) === 2, v = SP.flags.verfolgt === q.id && !weg; mb(holzTafel(166, 40, an, k), 5, y); mt(passend(q.name, 68, 7), 17, y + 5.5, { g: 7, c: weg ? '#b89c78' : an ? '#fff6d8' : '#e4caa2' }); ctx.fillStyle = weg ? '#5aa050' : q.fertig() ? '#7ae068' : v ? '#ffd04a' : '#6a4a34'; ctx.fillRect(10, y + 7.5, 4, 4); });
  if (ab > 0) mt('▲', 86, 23, { a: 'right', g: 6, c: '#ffd890' }); if (ab + 5 < L.length) mt('▼', 86, 119, { a: 'right', g: 6, c: '#ffd890' }); if (!L.length) umbruch(zeig ? 'Noch nichts erledigt.' : 'Gerade ist nichts offen.', 78, 7).forEach((t, k) => mt(t, 10, 28 + k * 10, { g: 7, c: '#d8bc94' }));
  { const an = i >= L.length; mb(holzTafel(166, 40, an, 7), 5, 135); mt(zeig ? 'Offene zeigen: ' + offen : 'Erledigte zeigen: ' + da, 46, 141, { a: 'center', g: 7, c: an ? '#fff6d8' : '#e4caa2' }); }
  if (i >= L.length) {
    tx('Aufgaben', 101, 27, { fett: true, c: TINTE }); strich(101, 38, 124); [['Offen', offen], ['Erledigt', da + ' von ' + AUFGABEN.length]].forEach((z, k) => { tx(z[0], 101, 42 + k * 10, { g: 7, c: TINTE2 }); tx(String(z[1]), 225, 42 + k * 10, { g: 7, a: 'right', c: TINTE }); });
    const neu = {}; for (const q of AUFGABEN) if (!qStand(q) && q.ab() && warIn(q.geber[0])) neu[q.geber[0]] = (neu[q.geber[0]] || 0) + 1; const O = Object.keys(neu); tx('Hier braucht noch jemand Hilfe', 101, 67, { g: 6, c: TINTE2 }); if (!O.length) P('An den Orten, die du kennst, gibt es gerade keine neuen Aufgaben.', 101, 76, 124, TINTE); O.slice(0, 4).forEach((id, k) => { tx(passend(KARTEN[id].titel, 100, 7), 101, 76 + k * 9.5, { g: 7, c: TINTE }); tx(String(neu[id]), 225, 76 + k * 9.5, { g: 7, a: 'right', c: TINTE }); }); if (O.length > 4) tx('und an ' + (O.length - 4) + ' weiteren Orten', 101, 114, { g: 6, c: TINTE2 });
    P('Gelbes ? über dem Kopf: neue Aufgabe. Grünes !: hier abgeben.', 101, 126, 124, TINTE2); return;
  }
  const q = L[i], weg = qStand(q) === 2, reif = !weg && q.fertig(); let y = 27; for (const t of umbruch(q.name, 124, 8)) { tx(t, 101, y, { fett: true, c: TINTE }); y += 10; } tx(passend(geberName(q) + ', ' + KARTEN[q.geber[0]].titel, 124, 6), 101, y + 1, { g: 6, c: TINTE2 }); strich(101, y + 11, 124); y += 16;
  if (weg) P('Erledigt. ' + (q.geheim ? 'Dabei hast du einen Ort gefunden, der auf keiner Karte stand: ' + KARTEN[q.geheim].titel + '.' : 'Gut gemacht.'), 101, y, 124, '#3a7a3a'); else { if (reif && !q.dinge) y = P('Geschafft! Geh zurück und erzähl davon.', 101, y, 124, '#3a7a3a') + 3; P(qText(q), 101, y, 124, TINTE); }
  tx('Lohn', 101, 118, { g: 6, c: TINTE2 }); umbruch(lohnText(q), 124, 6).slice(0, 2).forEach((t, k) => tx(t, 101, 126 + k * 8, { g: 6, c: TINTE })); if (!weg) tx(SP.flags.verfolgt === q.id ? 'Stern auf der Karte: an' : 'A: Stern auf der Karte setzen', 226, 144, { g: 6, a: 'right', c: '#b0402e' });
}
