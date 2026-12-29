'use strict';
// ===================================================================
// NACHHALL  -  Unterblau, das zehnte Biotop: Karten der hellen Wege (Buntriff, Wogenwiese, Tangwald, Lauschsaal) und der Bauplan für alle Unterwasserkarten
// Regeln, Blase, Licht und Klang: js/08q_tauchen.js. Aussehen: js/08q_unterblau.js (UBMAL). Übersicht: docs/biotop_bauen.md
//
// meerKarte(kennung, { titel, z: [Zeilen], tore: [[x, y, Ziel, zx, zy]], ... }) legt eine Karte an. Dazu, was es überall gibt: figuren, items, taten, extras, schilder, wesen, musik
//   innen: true         Raum. trocken: true (oder Funktion): Luft statt Wasser. ohneBlase: true: nass ohne eigene Blase, nur in der Glockenhalle
//   blau: 0 bis 0.4     wie blau das Wasser hier ist. glueh: [[x, y, Punkte]] Lampen, die ein warmes Loch in das Blau machen
//   steig: [x, y]       Steigblasen, dort geht es nach oben. Wohin, steht in TAUCHEN.stellen
//   items               { x, y, item, n, flag, text }, das Feld wird von selbst T
//   summ: [[nr, x, y]]  Summmuscheln. Ohne Angabe liegt jede dort, wo SUMMORT sagt, man muss also nichts tun. Bild, Töne, Sätze und Lohn stehen in js/08q_unterblau.js (UBMAL.summ)
// Zeichen: # Riff, Tang oder Fels, : Sand, = Weg, , Seegras, ^ Stein für den Wuchtstoß, S Schild, k fester Gegenstand, R W D Haus. Niemals ~ . oder * (Plan 2.5 und 2.6)
// ===================================================================
// Die zwölf Summmuscheln: Nummer, x, y. Das Feld wird k und bekommt die Tat ubSumm. summ: [] an der Karte lässt sie weg
const SUMMORT = { ub_riff: [[1, 12, 14], [2, 34, 25]], ub_wiese: [[3, 13, 5], [4, 41, 4]], ub_tang: [[5, 15, 14], [6, 27, 29]], ub_schiff: [[7, 34, 23]], ub_deck2: [[8, 24, 17]], ub_stadt: [[9, 11, 28]], ub_graben: [[10, 6, 19], [11, 11, 35]], ub_grund: [[12, 29, 20]] };
const meerKarte = (id, o) => {
  const z = o.z.map(r => typeof r === 'string' ? r.split('') : r), k = Object.assign({ musik: 'unterblau', figuren: [], schilder: {}, items: [], extras: [], taten: {}, marke: {}, tore: [] }, o, { id, z, h: z.length, w: z[0].length, region: 'unterblau', keinFlug: true, kahl: true, schmuckdicht: 0 });
  z.forEach((r, y) => { if (r.length !== k.w) throw new Error('Zeile ' + y + ' in ' + id + ' ist ' + r.length + ' statt ' + k.w); });
  for (const f of k.figuren) if (f.kampf && !f.kampf.name) f.kampf.name = f.name;
  for (const i of k.items) { z[i.y][i.x] = 'T'; if (!i.unter) i.unter = k.innen ? '_' : ':'; }
  k.summ = k.summ || SUMMORT[id] || []; for (const [, x, y] of k.summ) { z[y][x] = 'k'; k.taten = k.taten || {}; k.taten[x + ',' + y] = 'ubSumm'; }
  if (k.steig) { const [x, y] = k.steig; z[y][x] = 'k'; k.taten[x + ',' + y] = 'ubSteig'; }
  return KARTEN[id] = k;
};
// Platzhalter in der richtigen Größe: Rand aus #, innen Sand. Tore und Türen kommen von selbst an ihre Stelle. haeuser: [x0, y0, x1, y1, Tür x]
meerKarte.leer = (w, h, tore, haeuser) => {
  const z = Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => x < 1 || y < 1 || x > w - 2 || y > h - 2 ? '#' : ':'));
  for (const [x0, y0, x1, y1, t] of haeuser || []) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) z[y][x] = y < y1 ? 'R' : x === t ? 'D' : 'W';
  for (const [x, y] of tore || []) if (z[y][x] !== 'D') z[y][x] = '='; return z;
};
// Platzhalter für einen Raum: zwei Reihen Wand oben, Matte unten, Treppen als a
meerKarte.raum = (w, h, tore) => {
  const z = Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => x < 1 || y < 2 || x > w - 2 || y > h - 2 ? '|' : '_'));
  for (const [x, y] of tore || []) { z[y][x] = y === 0 ? 'a' : 'm'; if (y === 0) z[1][x] = '_'; } return z;
};
{
  // Neue Wesen (js/04d_meerwesen.js), und wer an ihrer Stelle steht, solange es sie nicht gibt
  const ubDa = (n, sonst) => typeof WESEN !== 'undefined' && !WESEN.some(w => w && w.name === n) ? sonst : n;
  const ORGEL = [[15, 7], [16, 6], [17, 5], [19, 4], [20, 4], [22, 3], [24, 4], [25, 4], [27, 5], [28, 6], [29, 7]];      // Füße der elf Pfeifen, von links nach rechts immer höher im Ton
  Object.assign(LOOK, { ub_gunnar: { haar: '#c8b49a', hemd: '#e0a82c', hose: '#3c5470', hut: '#e8b838' }, ub_rosamunde: { haar: '#d8d4e4', hemd: '#c04c7c', hose: '#6c3464', lang: true, hut: '#e48cac' }, ub_fiete: { haar: '#b8582c', hemd: '#3c94b4', hose: '#d8c490' }, ub_tamsen: { haar: '#7c4c2c', hemd: '#4c9c78', hose: '#6c5438', lang: true, hut: '#e4c86c' }, ub_wencke: { haar: '#a8a048', hemd: '#8c4c2c', hose: '#4c5c28', lang: true }, ub_nuschel: { haar: '#e4e0d4', hemd: '#4c6c44', hose: '#7c5c34', hut: '#5c4428' } });
  // ---------- Buntriff: ein Kessel aus runden Kammern, in der Mitte der Platz mit dem Korallentisch, im Norden die Orgel ----------
  meerKarte('ub_riff', { titel: 'Buntriff', blau: 0.08, steig: [8, 9], tore: [[39, 13, 'ub_wiese', 1, 11], [39, 14, 'ub_wiese', 1, 12], [39, 15, 'ub_wiese', 1, 13], [17, 29, 'ub_tang', 19, 1], [18, 29, 'ub_tang', 20, 1], [19, 29, 'ub_tang', 21, 1]],
    z: [ // riff
      '########################################',
      '########################################',
      '########################################',
      '######################k#################',
      '###################kk:::kk##############',
      '#################k:::::::::k############',
      '######::::,#####k:::::::::::k###::::::##',
      '#####:::::,,:::k::::::=::::::k::::::::##',
      '#####:::::::##::,,,:::=:::,,:::::#:::###',
      '####::::::S::##::,,:::=:::::::###::::###',
      '####:::::==::######:::=::::####:,,,,,###',
      '####::::::===:######==::#######,,,,,,:##',
      '#####,,,::=:===:::===:::::#####:,,,,:###',
      '########::#::::==:=:::::::::####:::::::=',
      '#########:=:::#:==::kkkk:::::::::=======',
      '#########:=:::##:=::kkkk:==========::::=',
      '#########:=::####==::kk::=,:::::::######',
      '#########:=:#####:==:::==,,###:::#######',
      '######::::=:######:=====:####::,,,::####',
      '#####:,,,:==:#####:==#######:,,,,,,::###',
      '####:,,,,,:::#####:=:#######,,,,,,,,:###',
      '####:,,,,,::::####==#########,,,,,,:####',
      '#####,,,,:::::###:=:###########::::::###',
      '#####::::::::::##:=:###############::###',
      '#####^:#:::##:::::=:#############::::###',
      '####::########::::=:###########kk::::###',
      '####::###########:=:##########::::::::##',
      '####::###########:=:###########::::::###',
      '#################:=:####################',
      '#################===####################',
    ],
    orgel: ORGEL, blubb: [[13, 12], [30, 15], [18, 26], [33, 18], [9, 22]], fische: [[10, 7, 'gold', 6, 2], [6, 12, 'blau', 5, 2], [22, 9, 'silber', 8, 5], [33, 11, 'gelb', 6, 3], [8, 20, 'gold', 7, 2], [32, 20, 'rosa', 6, 3], [20, 22, 'blau', 6, 2]],
    schilder: { '10,9': 'BUNTRIFF. Bitte nichts anfassen. Es fasst sonst zurück.' },
    taten: Object.assign({ '31,25': 'ubRiesenmuschel', '32,25': 'ubRiesenmuschel' }, Object.fromEntries(ORGEL.map(p => [p.join(), 'ubPfeife'])), Object.fromEntries([20, 21, 22, 23].flatMap(x => [14, 15].map(y => [x + ',' + y, 'ubTisch'])))),
    items: [{ x: 36, y: 26, item: 'goldsiegel', n: 1, flag: 'f_ub_riff1', text: 'Hinter der großen Muschel liegt ein Goldsiegel. Sie hat es bewacht. Sagt sie, falls jemand fragt.' }, { x: 4, y: 26, item: 'flutperle', n: 1, flag: 'f_ub_riff2', text: 'Unter dem Fels war eine Flutperle. Sie blinzelt ins Licht, soweit Perlen das können.' }, { x: 36, y: 9, item: 'starksud', n: 1, flag: 'f_ub_riff3', text: 'Eine Flasche Starksud. Der Korken sitzt so fest, dass drinnen noch Luft von oben ist.' }],
    figuren: [
      { id: 'ub_gunnar', x: 27, y: 13, look: 'ub_gunnar', dir: 0, name: 'Gunnar', sicht: 3, kampf: kf([[ubDa('Prustel', 'Riffast'), 39], ['Korallkron', 39]], 1560, ['Ich bin seit heute früh hier unten. Oder seit gestern. Es war sehr blau dazwischen.', 'Du atmest zu laut. Das klären wir.'], ['Schon gut. Ich atme jetzt mit.', 'Bei der Orgel im Norden hört man jede Pfeife einzeln. Man muss nur nah genug heran.']) },
      { id: 'ub_rosamunde', x: 25, y: 7, look: 'ub_rosamunde', dir: 2, name: 'Rosamunde', sicht: 3, kampf: kf([['Sandstern', 38], ['Fünfarm', 39], ['Perlmuta', 39]], 1600, ['Psst! Sie spielt gleich.', 'Jetzt hast du hineingetreten. Dann gibt es eben erst den Kampf und danach das Konzert.'], ['Hach. Beides war schön.', 'Die Orgel kennt nur Lieder, die man ihr vorspielt. Bei einem ist sie mitten in der Nacht aufgewacht und wollte wissen, wie es weitergeht.']) },
    ],
    wesen: { zahl: 8, arten: [[ubDa('Kräusel', 'Schlüpf'), 38, 39, 16], [ubDa('Prustel', 'Riffast'), 38, 39, 14], ['Riffast', 38, 39, 12], ['Sandstern', 38, 39, 12], ['Kneifzang', 38, 39, 12], ['Korallkron', 39, 40, 8], ['Quallux', 38, 39, 10, 'nacht'], ['Perlmuta', 39, 40, 5, 'selten']] } });
  // ---------- Wogenwiese: Gras in langen Schwüngen, der Weg ist selbst eine Welle ----------
  meerKarte('ub_wiese', { titel: 'Wogenwiese', bio: 'ub_wiese', blau: 0.10, tore: [[0, 11, 'ub_riff', 38, 13], [0, 12, 'ub_riff', 38, 14], [0, 13, 'ub_riff', 38, 15], [45, 9, 'ub_schiff', 1, 15], [45, 10, 'ub_schiff', 1, 15], [45, 11, 'ub_schiff', 1, 15], [29, 23, 'ub_stadt', 24, 1], [30, 23, 'ub_stadt', 24, 1], [31, 23, 'ub_stadt', 24, 1]],
    z: [ // wiese
      '##############################################',
      '#########::,,,,,,#################,,:::::::::#',
      '########::,,,,,:,,,,,,,,,,,#######,::kkkkkkk##',
      '#####::,,,,,,,,,:::,,,,,,,,,,,,,,,:,kk:::::kk#',
      '###:::,,,,,,,,,,,:::,,,,,,,,,,,,,:,,k:::::::k#',
      '##::::,,::,,:::,,,::::,,,,,,,,:::,kkk:::::::k#',
      '##,,,,,::::::::,,,,:::,,,,,,,::,,:kkkk:::::kk#',
      '#,,,,,::======:,,,,,::,,,,,,::,,,::::k::kkkk:#',
      '#,,,,:===::::==:,,,,:::::::::,,,,,::::::kk::,#',
      '#,::===::::,,::==::,,::::::::,,,,,,:========:=',
      '#:===:::,,,,,,::==::,:::::::,,,,,:============',
      '===:::::,,,,,,,::==::,:::::,,,:::==:,::::::::=',
      '==:::::,:::::,,,::==:,,,,,,,,::===:,,,,:,,,::#',
      '=:,,,:::::::::,,:::==:,,,,,,::==::,,,,,,,,,,,#',
      '#,,,,::::::::::,,,,:==:,,,,:===::::::,,:::::,#',
      '###,,:::::::,,:,,,,,:===::===::,,::::,:::::::#',
      '###,,::,,,,,,,,:,,,,,::=======:,,,::::::::::##',
      '###:::,,,,,,,,,:,,,,,,:::::::==,,,,:,::::#::##',
      '##::::::::::::::::::::::::::::=:,,:,,,,,,#^###',
      '##,,::::::::::::::::::::::::::=:::,,,,,,,#:###',
      '##,,,,,,,##,,,,,,,,,:,,,,:,,::=:###,,,,,,#####',
      '#,,,,,#######,,,,,,,::,:::::::=:#####,,,,,,###',
      '#,,,###################:::::#:=:########,,,###',
      '#############################===##############',
    ],
    // Strömung: zwei Felder breit nach Osten. Sie setzt am Ende auf (27,18) ab, zurück geht es zu Fuß
    strom: Object.fromEntries([18, 19].flatMap(y => Array.from({ length: 21 }, (_, i) => [(i + 6) + ',' + y, y === 19 && i === 20 ? [0, -1] : [1, 0]]))),
    blubb: [[9, 12], [20, 6], [34, 14], [26, 21]], fische: [[22, 8, 'silber', 9, 5], [34, 13, 'gelb', 6, 3], [6, 16, 'blau', 6, 3], [40, 12, 'rosa', 6, 4]],
    taten: Object.assign({ '5,17': 'ubHalt', '28,17': 'ubHalt' }, Object.fromEntries([[34, 5], [35, 5], [34, 6], [35, 6], [36, 6]].map(p => [p.join(), 'ubAlte']))),
    items: [{ x: 42, y: 19, item: 'goldsiegel', n: 2, flag: 'f_ub_wiese1', text: 'Unter dem Fels war es dunkel und gemütlich. Da wollten die zwei Goldsiegel eigentlich bleiben.' }, { x: 43, y: 5, item: 'starksud', n: 1, flag: 'f_ub_wiese2', text: 'Zwischen zwei Buckeln steckt eine Flasche Starksud. Der Hügel hatte sie wohl für später.' }],
    welle: [24, 4],      // hier liegt etwas im Gras, das man nur sieht, wenn die Welle darüber geht
    figuren: [
      { id: 'ub_fiete', x: 9, y: 13, look: 'ub_fiete', dir: 3, name: 'Fiete', sicht: 4, kampf: kf([[ubDa('Lauschel', 'Schlüpf'), 39], ['Gleitwog', 40]], 1600, ['Ich lasse einen Rochen steigen. Er lässt sich gern steigen. Glaube ich.', 'Halt mal. Nein, warte. Erst kämpfen, dann halten.'], ['Angeln? Hier unten bist du der Köder.', 'Wenn die Welle kommt, schau ins Gras. Dann sieht man, wo einer sitzt. Wer, sieht man nicht. Das wäre ja auch unhöflich.']) },
      { id: 'ub_tamsen', x: 34, y: 13, look: 'ub_tamsen', dir: 1, name: 'Tamsen', sicht: 3, kampf: kf([['Tintling', 39], ['Tortugar', 40], [ubDa('Kräusel', 'Schlüpf'), 40]], 1640, ['Ich mähe hier. Alle acht Sekunden steht es wieder.', 'Man braucht für diesen Beruf eine gewisse Haltung. Ich zeige sie dir.'], ['Siehst du? Haltung.', 'Der Muschelhügel oben rechts war letzte Woche noch woanders. Ich sage nichts. Ich mähe nur drumherum.']) },
    ],
    wesen: { zahl: 9, arten: [[ubDa('Kräusel', 'Schlüpf'), 38, 40, 16], [ubDa('Lauschel', 'Kneifzang'), 38, 40, 12], ['Schlüpf', 38, 40, 14], ['Tintling', 38, 40, 14], ['Gleitwog', 39, 40, 8], ['Tortugar', 40, 41, 6], ['Fahl', 38, 40, 10, 'nacht'], ['Fünfarm', 40, 41, 4, 'selten']] } });
  // ---------- Tangwald: ein Weg im Zickzack unter hohen Stämmen, runde Kammern dahinter ----------
  meerKarte('ub_tang', { titel: 'Tangwald', bio: 'ub_tang', blau: 0.14, tore: [[19, 0, 'ub_riff', 17, 28], [20, 0, 'ub_riff', 18, 28], [21, 0, 'ub_riff', 19, 28], [35, 19, 'ub_stadt', 1, 18], [35, 20, 'ub_stadt', 1, 18], [35, 21, 'ub_stadt', 1, 18]],
    z: [ // tang
      '###################===##############',
      '###################:=:##############',
      '###################:==##############',
      '####################==##############',
      '###k::#############:==::##:,,,######',
      '###::::############:=::::,,,,,,::###',
      '##k::::###########:==::::,,,::,,,###',
      '###::=:#####::::::==:###:,,::::,,###',
      '##::::==:#:========,####:,,,:::,,###',
      '####:::==:==::::::######:,,,,,,,:###',
      '########:=::#############:,,,,::####',
      '########:=:###############::::######',
      '########:=:###kkkkk########:::##::##',
      '########:=:::::::::::######::##::::#',
      '########:=:::::::::::::###::::K::::#',
      '########:=:###::::::#:::##:::###::##',
      '#########==:##########::##:::#######',
      '#########,==:##########::#:::#######',
      '########:::===,,#####:::::#::#######',
      '#######:::#::=====:========::####:==',
      '#######::####:::=====:::::=====,====',
      '#######::##################::=====:=',
      '#######::###################:::#####',
      '#######::####################::#####',
      '#######::###################:::#####',
      '######:::::###############:,:,:#####',
      '#####:,,,,,:###::,:::###:,,,,,,,####',
      '####:,,,,,,,:##:,,,,,:#::,,,,,,,####',
      '####:,,,,,,,:K:,,,,,,:K::,,,,,,,####',
      '#####k:,,,,,###:,,,,,###::,,,,,:####',
      '#####:::,::####:,,,,:####:::,::#####',
      '####################################',
      '####################################',
      '####################################',
    ],
    // Zwei Vorhänge aus Tang, die nur einer Schneise weichen. Ist einer durch, bleibt er durch (f_ub_v…)
    oeffnen: [[13, 28], [22, 28], [30, 14]], vorhaenge: { '13,28': 'ub_vor1', '22,28': 'ub_vor1', '30,14': 'ub_vor2' }, streifen: [[8, 11, 3], [26, 17, 3], [19, 3, 3]],
    blubb: [[16, 14], [28, 9], [8, 25], [30, 21]], fische: [[17, 6, 'gold', 5, 2], [27, 6, 'gelb', 6, 3], [9, 26, 'silber', 6, 2], [23, 20, 'gold', 7, 2], [27, 26, 'gelb', 5, 3]],
    taten: Object.assign({ '2,6': 'ubGasse', '3,4': 'ubLaterne', '5,29': 'ubLauschTor', '13,28': 'ubVorhang', '22,28': 'ubVorhang', '30,14': 'ubVorhang' }, Object.fromEntries([14, 15, 16, 17, 18].map(x => [x + ',12', 'ubWebstuhl']))),
    items: [{ x: 18, y: 27, item: 'goldsiegel', n: 2, flag: 'f_ub_tang1', text: 'Hinter dem Vorhang liegen zwei Goldsiegel. Ordentlich gestapelt. Jemand hat hier Mittagsruhe gehalten.' }, { x: 33, y: 13, item: 'flutperle', n: 1, flag: 'f_ub_tang2', text: 'Eine Flutperle, eingewickelt in ein Tangblatt. Wie ein Pausenbrot.' }, { x: 31, y: 5, item: 'starksud', n: 1, flag: 'f_ub_tang3', text: 'Eine Flasche Starksud hängt im Tang. Sie ist reif.' }],
    figuren: [
      { id: 'ub_wencke', x: 19, y: 13, look: 'ub_wencke', dir: 0, name: 'Wencke', sicht: 2, kampf: kf([[ubDa('Prustel', 'Schlüpf'), 40], ['Spiralon', 41], ['Dammwerk', 41]], 1700, ['Ich webe Vorhänge. Der ganze Wald ist von mir.', 'Du bist mitten durch drei Stück gelaufen. Ohne anzuklopfen!'], ['Na gut. Stoff verzeiht viel.', 'Zwei Vorhänge habe ich so fest gewebt, dass nur eine Schneise hilft. Was dahinter liegt, weiß ich nicht mehr. Deswegen ja der Vorhang.']) },
      { id: 'ub_nuschel', x: 28, y: 22, look: 'ub_nuschel', dir: 1, name: 'Nuschel', sicht: 3, kampf: kf([[ubDa('Lauschel', 'Schlüpf'), 40], ['Paddel', 41]], 1660, ['Mmpf mmh Kampf mmpf?', 'Verzeihung. Ich hatte Tang im Mund. Kampf?'], ['Mmpf gut gemacht.', 'Die dicke Muschel im Westen macht nur auf, wenn man ihr nach dem Mund redet. Tief, mittel, hoch. Genau wie sie. Mmpf.']) },
    ],
    wesen: { zahl: 9, arten: [[ubDa('Prustel', 'Schlüpf'), 39, 41, 14], [ubDa('Lauschel', 'Kneifzang'), 39, 41, 14], ['Dammwerk', 39, 41, 10], ['Spiralon', 40, 42, 12], ['Paddel', 39, 41, 12], ['Bleicholm', 40, 42, 10, 'nacht'], ['Teichlord', 41, 42, 5, 'selten'], [ubDa('Fransolin', 'Teichlord'), 42, 42, 3, 'selten']] } });
  // ---------- Lauschsaal ----------
  { const T = [[8, 12, 'ub_tang', 5, 30]];
    meerKarte('ub_lausch', { titel: 'Lauschsaal', innen: true, trocken: true, geheim: true, musik: 'stille', tore: T, eigenlicht: true, glanz: [ubDa('Blubbel', 'Quallux'), 42], taten: { '9,5': 'glanzPlatz', '8,4': 'ubLauschWand' },
      items: [{ x: 15, y: 5, item: 'lichtsplitter', n: 1, flag: 'f_ub_lausch', text: 'Ein Lichtkiesel. Er liegt da, als wäre er auf Zehenspitzen hereingekommen.' }],
      z: [ // lausch
      '|||||||||||||||||',
      '|||||||___|||||||',
      '||||_________||||',
      '|||___||||||__|||',
      '|||_|||||||||__||',
      '||__||___k||||__|',
      '||_||__|||||||__|',
      '||_|||__||||||_||',
      '||__|||________||',
      '|||_|||||____||||',
      '|||____||||||||||',
      '|||||____||||||||',
      '||||||||m||||||||',
    ] }); }
}
