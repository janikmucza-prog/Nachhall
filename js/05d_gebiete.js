'use strict';
// ===================================================================
// NACHHALL  -  Weitere Gebiete: Moosgarten, Flussaue, Tempelhain mit dem versunkenen Tempel, Nebelmoor
// Ziffern in den Karten sind Marken. Was dort steht, liegt oder wohin es fuehrt, sagt die Liste "marken".
// Randtore werden ueber Paare verbunden ("an"). So bleiben die Karten der anderen Dateien unberuehrt.
// ===================================================================
const GEBIETE = {
  // ---------- Gruenwirr, freiwillige Zonen ----------
  moosgarten: { titel: 'Moosgarten', musik: 'weg', z: [
    '######################', '#####...^^.....#######', '###..,,,...,,,...#####', '##..,,,,,.,,,,,u..####', '##.u.,,,..,,,,,,..1###', '##......^..,,,...#####', '###..~~~~~......######', '##..~~~~~~~..,,,..####', '##.*~~~~~~~.,,,,,..###', '##.**~~~~~...,,,,u.###', '##..2.......==.,...###', '##.,,,..======...*.###', '###.,,,.=...u..3*.####', '####....=....,,...####', '#####...==..,,,..#####', '######...=...,..######', '#########4############'],
    marken: { 1: { item: 'silbersiegel', n: 1, text: 'Unter dem Moos glänzt etwas.' }, 2: { figur: 'Moosgärtnerin', look: 'baeuerin', text: ['Moos wächst langsam. Ich auch, sagt mein Mann.', 'Hier kommen Wesen trinken, die auf dem Farnpfad keiner sieht.'] }, 3: { figur: 'Kind mit Eimer', look: 'junge', text: ['Ich sammle Tau. Eimer eins ist fast voll. Seit Montag.'] }, 4: { an: 'wurzelheim', oben: true, x: 12 } },
    wesen: { zahl: 7, arten: [['Plansch', 3, 5, 25], ['Schnurr', 3, 5, 22], ['Zirp', 3, 5, 18], ['Tauknosp', 4, 5, 10], ['Glitsch', 3, 4, 15], ['Tupfkitz', 4, 5, 8, 'selten'], ['Funzel', 3, 5, 25, 'nacht'], ['Dämmerpilz', 4, 5, 18, 'nacht']] } },
  flussaue: { titel: 'Flussaue', musik: 'weg', z: [
    '##########################', '####...^^..~~~~~....######', '###..,,,,..~~~~~..,,.1####', '##..,,,,,,.~~~~..,,,,..###', '##.u,,,,,..~~~~.,,,,,,.###', '##...,,...~~~~~..,,,,..###', '###......~~~~~~...2....###', '##..===BBBBBBBB====..u.###', '##..=....~~~~~~...=...####', '##.*=.,,.~~~~~~~..=,,..###', '##.*=.,,,.~~~~~~~.=,,,.###', '##..=.,,,,.~~~~~~.=,,,.###', '###.=..,,,..~~~~..=.,..###', '##..==......~~~...===..###', '##.q.=.,,,.......,,.=..###', '##...=,,,,,.3..,,,,.=.4###', '###..=.,,,....,,,,..=..###', '####.=...*.........u..####', '#####5####################'],
    marken: { 1: { item: 'kraeutersud', n: 2, text: 'Eine Flasche hat sich im Schilf verfangen.' }, 2: { figur: 'Anglerin Runa', look: 'fischer', dir: 0, sicht: 3, kampf: { team: [['Glitsch', 7], ['Zwack', 8]], geld: 170, vor: 'Leise! Du verscheuchst mir... ach, jetzt ist es auch egal. Kampf!', nach: 'Mein Köder war besser als mein Plan.' } }, 3: { figur: 'Mann mit einem Schuh', look: 'mann', text: ['Der Schuhdieb ist hier durch. Die Spur ist ganz klar.', 'Lauter linke Abdrücke.'] }, 4: { item: 'glutkern', n: 1, text: 'Ein warmer Stein zwischen kalten Kieseln.' }, 5: { an: 'lianenfurt', oben: true, x: 23 } },
    wesen: { zahl: 9, arten: [['Glitsch', 5, 7, 22], ['Zwack', 5, 7, 20], ['Gründel', 6, 7, 18], ['Holzzahn', 5, 7, 18], ['Wabbel', 6, 8, 12], ['Schuppmaul', 6, 8, 10], ['Piep', 5, 7, 12], ['Klappschal', 7, 8, 5, 'selten'], ['Teichkeim', 6, 8, 18, 'nacht'], ['Fahl', 7, 8, 10, 'nacht']] } },
  tempelhain: { titel: 'Tempelhain', musik: 'halle', z: [
    '##########################', '######...............#####', '####..u..kkkkkkk...u..####', '###......kkkkkkk.......###', '###.^....kkkkkkk.....^.###', '##..,,...kkkkkkk....,,..##', '##.,,,,..kkkkkkk...,,,,.##', '##.,,,,..kkk1kkk...,,,,.##', '##..,,..A...=....A..,,..##', '###........:::........####', '####.^.,,..:::..,,.^..####', '##...,,,,..:::..,,,,...###', '##.2..,,..A:::A..,,..3.###', '##.........:::.........###', '###..u..^...=...^..u..####', '##..,,,.....=....,,,...###', '##.,,,,,..5.=...,,,,,..###', '##..,,,.....=....,,,..####', '####.......===.......#####', '#######.....=....#########', '############4#############'],
    marken: { 1: { innen: 'tempel1' }, 2: { item: 'goldsiegel', n: 1, text: 'Ein Goldsiegel, halb im Boden versunken.' }, 3: { figur: 'Leiser auf Wache', look: 'leise', dir: 2, sicht: 6, kampf: { name: 'Ein Leiser', team: [['Mucks', 9], ['Husch', 9]], geld: 220, vor: 'Hier steht nichts. Nur ein Hügel. Mit Treppe. Und Tür. GEH NACH HAUSE.', nach: 'Drinnen ist es auch nicht schöner. Sagen wir jedenfalls allen.' } }, 4: { an: 'dickichtweg', oben: true, x: 11 }, 5: { figur: 'Ruinenforscherin Oda', look: 'wanderer', text: ['Dieser Tempel steht auf keiner Karte. Jemand hat ihn aus allen herausradiert.', 'An den Wänden sind drei Gesichter. Eins gähnt, eins lacht, eins schaut einfach zurück.', 'Es gibt doch diesen Kinderreim in Blätterdach. Wie ging der gleich?'] } },
    extras: [{ bild: 'tempel', x: 9, y: 7 }],
    wesen: { zahl: 9, arten: [['Happs', 7, 9, 18], ['Zissel', 7, 9, 18], ['Tröt', 7, 9, 14], ['Knollrich', 7, 9, 18], ['Flechtling', 7, 9, 14], ['Pirsch', 8, 9, 8], ['Rassel', 8, 9, 7, 'selten'], ['Munkel', 8, 9, 20, 'nacht'], ['Glimm', 7, 9, 20, 'nacht']] } },
  verwachsen: { titel: 'Verwachsener Pfad', musik: 'weg', z: [
    '######################', '#######........#######', '#####....**2*....#####', '####...,,,..,,,...####', '####..,,,,..,,,,..####', '###..,,,,....,,,,..###', '###..,,,..^^..,,,..###', '####......^^......####', '###.u..,,....,,..u.###', '###...,,,,..,,,,...###', '##.1..,,,....,,,..####', '####......==......####', '######....=....#######', '########..=..#########', '##########3###########'],
    marken: { 1: { item: 'goldsiegel', n: 1, text: 'Zwischen den Wurzeln steckt ein Goldsiegel. Hier war lange niemand.' }, 2: { tat: 'farnwedel' }, 3: { an: 'dickichtweg', feld: [0, 10] } },
    wesen: { zahl: 8, arten: [['Knollrich', 8, 11, 18], ['Piekknirps', 8, 11, 16], ['Happs', 9, 11, 14], ['Flechtling', 9, 11, 14], ['Tupfkitz', 9, 11, 12], ['Tauknosp', 8, 11, 14], ['Pirsch', 9, 11, 8], ['Merk', 11, 12, 3, 'selten'], ['Dämmerpilz', 8, 11, 20, 'nacht'], ['Funkelkorn', 9, 11, 14, 'nacht']] } },
  // ---------- Der versunkene Tempel ----------
  tempel1: { titel: 'Tempel, Halle der Gesichter', innen: true, tempel: 1, musik: 'halle', z: [
    '|||||||||||||||||||', '|c___c||_3_||c___c|', '|_1___||___||___2_|', '|_____||KKK||_____|', '|c___c||___||c___c|', '|||_|||___|||||_|||', '|_________________|', '|_c__,,__4__,,__c_|', '|___,,,_____,,,___|', '|____,_______,____|', '|_c_____c_c_____c_|', '|_________________|', '||||||||_m_||||||||', '||||||||||||||||||||'],
    marken: { 1: { innen: 'tempel2' }, 2: { item: 'weckwurz', n: 1, text: 'In einer Opferschale liegt eine frische Weckwurz. Frisch?' }, 3: { innen: 'tempel3' }, 4: { figur: 'Leiser mit Radiergummi', look: 'leise', dir: 0, sicht: 4, kampf: { name: 'Ein Leiser mit Radiergummi', team: [['Buh', 10], ['Fratz', 10]], geld: 260, vor: 'Ich radiere hier seit neun Jahren. Diese Wand ist einfach zu GROSS.', nach: 'Na schön. Dann liest du es eben. Aber lies es leise.' } } },
    gesichter: [[4, 6, 'L'], [14, 6, 'R'], [9, 9, 'M']],
    wesen: { zahl: 3, arten: [['Glitz', 8, 10, 20], ['Buh', 8, 10, 25], ['Kerb', 10, 11, 5, 'selten'], ['Bimmel', 8, 10, 20]] } },
  tempel2: { titel: 'Tempel, Dach der Winde', innen: true, tempel: 2, musik: 'halle', z: [
    '|||||||||||||||', '|c_____c_____c|', '|_1__,,_,,__2_|', '|___,,,_,,,___|', '|c__,,___,,__c|', '|______o______|', '|_~~__________|', '|_~~~___c___c_|', '|c_~____3_____|', '|_____________|', '|c_____c_____c|', '||||||||||||||||'],
    marken: { 1: { innen: 'tempel1' }, 2: { item: 'lichtsplitter', n: 1, text: 'Ein Splitter, der das Licht festhält, obwohl die Sonne schon weitergezogen ist.' }, 3: { figur: 'Kletterin Fenja', look: 'dame', dir: 0, text: ['Ich bin außen hoch. Treppen sind etwas für Leute mit Zeit.', 'Schau dort durch das alte Fernrohr. Und sag mir, dass ich nicht spinne.'] } },
    taten: { '7,5': 'fernrohr' },
    wesen: { zahl: 4, arten: [['Piep', 9, 11, 20], ['Träller', 9, 11, 20], ['Glitz', 9, 11, 14], ['Schnuppe', 10, 11, 6, 'selten'], ['Wabernis', 9, 11, 25, 'nacht']] } },
  tempel3: { titel: 'Tempel, Kammer der Schläfer', innen: true, tempel: 3, musik: 'halle', z: [
    '||||||||||||||||||||', '|c___kkkkkkkkk___c|', '|____kkkkkkkkk____|', '|_________________|', '|_c___c_____c___c_|', '|_________________|', '|~~~~~__:::__~~~~~|', '|~~~~~__:::__~~~~~|', '|_________________|', '|_2__,,_____,,__o_|', '|___,,,,___,,,,___|', '|____,,_____,,____|', '|c_______1_______c|', '|||||||||||||||||||'],
    marken: { 1: { innen: 'tempel1' }, 2: { item: 'goldsiegel', n: 2, text: 'Zwei Goldsiegel. Daneben, in Stein geritzt: „Für den, der fragt.“' } },
    ranken: 'x', extras: [{ bild: 'tafel', x: 5, y: 2 }],
    taten: { '5,2': 'tafel', '6,2': 'tafel', '7,2': 'tafel', '8,2': 'tafel', '9,2': 'tafel', '10,2': 'tafel', '11,2': 'tafel', '12,2': 'tafel', '13,2': 'tafel', '16,9': 'totem' },
    wesen: { zahl: 4, arten: [['Glitz', 10, 12, 20], ['Munkel', 10, 12, 20], ['Kerb', 11, 12, 6, 'selten'], ['Tränchen', 10, 12, 16], ['Dämmerpilz', 10, 12, 14]] } },
  // ---------- Nebelmoor ----------
  irrweg: { titel: 'Irrweg', region: 'moor', musik: 'moor', z: [
    '############1#############', '####........=........#####', '##..,,,.....==..S,,,..####', '##.,,,,,..~~.=..,,,,,..###', '##..,,,..~~~~=...,,,...###', '##......~~~~~==..q..,,.###', '###..l..~~~~~.=....,,,,###', '##..,,.~~~~~..==....,,.###', '##.,,,,.~~~.,,.=..^^...###', '##..,,...~..,,,=..^l^..###', '###........,,,.=...,...###', '##..^......,,..==.,,,..###', '##.2...~~~......=.,,,,.###', '##....~~~~~..q..=..,,.####', '###,,.~~~~~~....=......###', '##,,,,.~~~~..,,.==..3..###', '##.,,...~~..,,,,.=.....###', '##....n......,,..=.~~..###', '##...l...^.......=~~~~.###', '###..............=.~~.####', '####.....,,,.....=...#####', '#################4########'],
    marken: { 1: { an: 'blaetterdach', oben: false, x: 11 }, 2: { item: 'klartee', n: 2, text: 'Jemand hat hier Tee vergessen. Er ist noch warm.' }, 3: { figur: 'Verirrter Bote', look: 'bote', text: ['Ich trage diesen Brief seit drei Tagen im Kreis.', 'Der Nebel mag Laternen. Aber nur in der richtigen Reihenfolge.', 'Auf dem Schild steht es. Ich kann bloß bei Nebel nicht lesen.'] }, 4: { an: 'stelzenried', marke: 1 } },
    schildtext: ['Erst trinkt die Flamme, dann ruht sie sich aus, zuletzt klettert sie hinauf. Wer es anders macht, geht im Kreis.'],
    nebel: { flag: 'irrweg_frei', ziel: 'stelzenried', start: [12, 1], laternen: ['5,6', '5,18', '19,9'] },
    wesen: { zahl: 9, arten: [['Matsch', 11, 13, 22], ['Glucks', 11, 13, 20], ['Müffel', 11, 13, 18], ['Schwel', 11, 13, 12], ['Tränchen', 12, 13, 12], ['Wuschel', 11, 13, 12], ['Klabaut', 12, 14, 5, 'selten'], ['Flämmlein', 11, 13, 22, 'nacht'], ['Wimmer', 12, 14, 18, 'nacht']] } },
  stelzenried: { titel: 'Stelzenried', region: 'moor', musik: 'dorf', z: [
    '#############1##############', '##~~~~~~~~~~~B~~~~~~~~~~~~##', '#~~RRRRR~~~~~B~~~~~RRRRR~~~#', '#~~RRRRR~~~~~B~~~~~RRRRR~~~#', '#~~WWDWW~~~~~B~~~~~WWDWW~~~#', '#~~BBBBBBBBBBBBBBBBBBBBB~~~#', '#~~BlBBB~~~~BBB~~~BBBBlB~~~#', '#~~~~B~~~~BBBBBBB~~~~B~~~~~#', '#~~~~B~~~BBBB2BBBB~~~B~~~~~#', '#~~~~B~~~BlBBBBMlB~~~B~~~~~#', '#~~BBBBB~BBBBBB4BB~~~B~~~~~#', '#~~BB3BBBBBBBBBBBBBBBBBBB~~#', '#~~BBBBB~~BBBBBB~~~~BB5BB~~#', '#~~~~~~~~~~~BB~~~~~~BBBBB~~#', '#~RRRRR~~~~~BB~~~~~~~~B~~~~#', '#~RRRRR~~~~~BB~~~~~~BBB~~~~#', '#~WWDWW~~~~~BB~~~~~~B6B~~~~#', '#~~~BBBBBBBBBB~~~~~~BBB~~~~#', '#~~~~~~~~~~~BB~~~~~~~~~~~~~#', '#~~~~~~~~~~~BB~~~~~~~~~~~~~#', '############7###############'],
    marken: { 1: { an: 'irrweg', marke: 4 }, 2: { figur: 'Bo', id: 'bo_moor', look: 'bo', dir: 1, fn: 'boMoor', nurBis: 'bo_moor' }, 3: { figur: 'Netzflickerin', look: 'baeuerin', text: ['Wir bauen auf Stelzen, weil der Boden hier manchmal umzieht.', 'Letztes Jahr stand mein Haus noch links.'] }, 4: { figur: 'Fahrender Händler Pim', look: 'haendlerin', dir: 0, fn: 'haendlerPim' }, 5: { figur: 'Alte Irrlichtzählerin', look: 'oma', text: ['Gestern waren es vierzehn Lichter. Heute fünfzehn.', 'Und eins davon hatte ein Geweih.'] }, 6: { item: 'flutperle', n: 1, text: 'Etwas rollt zwischen den Planken hin und her.' }, 7: { an: 'schilfsee', marke: 1 } },
    tueren: ['rasthaus_s', 'haus_archiv', 'haus_stelz'],
    },
  schilfsee: { titel: 'Schilfsee', region: 'moor', musik: 'moor', z: [
    '###########1##############', '#####......=......########', '###..,,,,..=..,,,,..######', '##..,,,,,,.=.,,,,,,..#####', '##.~~,,,,..=..,,,,.~~.####', '##~~~~.....==.....~~~~.###', '##~~~~~~...B~~~~~~~~~~.###', '##.~~~~~~~~B~~~~~~~~~..###', '##..~~~~~~~B~~~2~~~....###', '##.,,.~~~BBBBBBBBB..,,.###', '##,,,,.~~B~~~~~~~=.,,,,###', '##.,,,.~~B~~~~~~.=.,,,.###', '###....~~B~~~~...=..,..###', '##..3.~~~B~~~..^.==....###', '##...~~~~B~~......=.q..###', '##.,,.~~~BB...,,..=....###', '##,,,,...==..,,,,.=.4..###', '##.,,,....====,,..=...####', '####......S.5======..#####', '#####...............######', '######............########', '##########################'],
    marken: { 1: { an: 'stelzenried', marke: 7 }, 2: { extra: 'insel' }, 3: { item: 'frostkristall', n: 1, text: 'Ein Kristall, so kalt, dass der Nebel um ihn herum fällt.' }, 4: { figur: 'Sammler Hanno', look: 'sammler', dir: 2, sicht: 2, kampf: { team: [['Matsch', 14], ['Glucks', 14], ['Schwel', 15]], geld: 420, vor: 'Im Moor findet man alles. Nur nie den Ausgang. Kämpfen wir so lange!', nach: 'Du findest bestimmt hinaus. Nimm mich mit?' } }, 5: { figur: 'Treppenwächter', look: 'wanderer', dir: 1, fn: 'treppenWaechter' } },
    schildtext: ['STUFENLAND. 11.482 Stufen. Bitte nicht drängeln.'],
    wesen: { zahl: 10, arten: [['Glucks', 13, 15, 16], ['Paddel', 13, 15, 14], ['Tintling', 13, 15, 12], ['Sandstern', 13, 15, 12], ['Ködrich', 14, 16, 10], ['Schlüpf', 14, 16, 8], ['Züngel', 13, 15, 14], ['Gleitwog', 15, 16, 4, 'selten'], ['Flämmlein', 14, 16, 18, 'nacht'], ['Grauwelp', 14, 16, 14, 'nacht']] } },
};
const GEBIETE_INNEN = {
  rasthaus_s: { titel: 'Rasthaus auf Stelzen', innen: true, musik: 'dorf', z: ['|||||||||', '|k_____k|', '|__ccc__|', '|_______|', '|b_____b|', '|_______|', '||||m||||'], figuren: [{ id: 'heil_s', x: 4, y: 1, look: 'heilerin', dir: 0, fn: 'rasthaus' }] },
  haus_archiv: { titel: 'Verlassenes Haus', innen: true, musik: 'halle', z: ['|||||||||', '|k_k_k_k|', '|_______|', '|__o____|', '|_______|', '|_______|', '||||m||||'], taten: { '1,1': 'archivRegal', '3,1': 'archivRegal', '5,1': 'archivRegal', '7,1': 'archivRegal', '3,3': 'archivKorb' } },
  haus_stelz: { titel: 'Hütte auf Stelzen', innen: true, musik: 'dorf', z: HAUS_INNEN, figuren: [{ id: 'g:stelz', x: 2, y: 3, look: 'opa', dir: 3, name: 'Alter Moorgänger', text: ['Mein Großvater sprach von einem Versprechen. Zwischen uns und ihnen.', 'Was genau versprochen war, wusste er nicht mehr. Nur, dass wir es waren, die es gebrochen haben.'] }] },
};
KARTEN.haus_b2.figuren[0].text = ['Ein Zeichen der Hüterin öffnet neue Wege.', 'Mit dem ersten kannst du Ranken durchtrennen lassen. Wegkunst Schneise heißt das.'];
(function baueGebiete() {
  const rand = [];
  for (const id in GEBIETE) {
    const k = GEBIETE[id]; k.id = id; k.tore = []; k.figuren = []; k.items = []; k.schilder = {}; k.taten = k.taten || {}; k.extras = k.extras || []; k.marke = {};
    const z = k.z.map(r => r.split('')); let schild = 0, tuer = 0; k.w = Math.max(...z.map(r => r.length)); k.h = z.length;
    const steg = (x, y) => [[0, -1], [0, 1], [1, 0], [-1, 0]].some(([a, b]) => z[y + b] && z[y + b][x + a] === 'B'), weg = (x, y) => [[0, -1], [0, 1], [1, 0], [-1, 0]].some(([a, b]) => z[y + b] && z[y + b][x + a] === '=');
    for (let y = 0; y < k.h; y++) for (let x = 0; x < z[y].length; x++) {
      const c = z[y][x]; if (c === 'S') k.schilder[x + ',' + y] = k.schildtext[schild++];
      if (c === 'D') { const ziel = k.tueren[tuer++], h = GEBIETE_INNEN[ziel]; k.tore.push([x, y, ziel, 4, 5]); h.tore = [[4, 6, id, x, y + 1]]; }
      const m = k.marken[c]; if (!m || c < '0' || c > '9') continue; k.marke[c] = [x, y]; const grund = k.innen ? '_' : steg(x, y) ? 'B' : weg(x, y) && m.kampf ? '=' : '.';
      if (m.an) { z[y][x] = '='; rand.push([id, x, y, m]); }
      else if (m.innen) { z[y][x] = '='; rand.push([id, x, y, m]); }
      else if (m.item) { z[y][x] = 'T'; k.items.push({ x, y, item: m.item, n: m.n, flag: 'fund_' + id + c, text: m.text, unter: grund }); }
      else if (m.tat) { z[y][x] = 'u'; k.taten[x + ',' + y] = m.tat; }
      else if (m.extra) { z[y][x] = 'k'; k.extras.push({ bild: m.extra, x, y }); k.taten[x + ',' + y] = m.extra; }
      else { z[y][x] = grund; const f = { id: m.id || 'g:' + id + c, x, y, look: m.look, dir: m.dir || 0, name: m.figur }; for (const e of ['text', 'fn', 'sicht', 'nurBis']) if (m[e]) f[e] = m[e]; if (m.kampf) f.kampf = Object.assign({ name: m.figur }, m.kampf); k.figuren.push(f); }
    }
    k.z = z.map(r => { while (r.length < k.w) r.push(k.innen ? '|' : '#'); return r; }); KARTEN[id] = k;
  }
  // unsichtbar feste Felder unter den drei Gesichtern im Tempel
  for (const [x, y] of GEBIETE.tempel1.gesichter) { GEBIETE.tempel1.z[y][x] = 'P'; GEBIETE.tempel1.taten[x + ',' + y] = 'gesicht'; }
  for (const l of GEBIETE.irrweg.nebel.laternen) GEBIETE.irrweg.taten[l] = 'moorlaterne';
  for (let x = 0; x < GEBIETE.tempel1.w; x++) if (GEBIETE.tempel1.z[3][x] === 'K') GEBIETE.tempel1.taten[x + ',3'] = 'tempelwurzeln';
  for (const id in GEBIETE_INNEN) { const k = GEBIETE_INNEN[id]; k.id = id; k.h = k.z.length; k.w = 9; k.z = k.z.map(r => r.split('')); KARTEN[id] = k; }
  // Ein Tor in den Rand einer vorhandenen Karte schneiden: an der Stelle, die dem Wunsch am naechsten liegt und frei anschliesst
  const oeffne = (id, oben, wunsch) => {
    const k = KARTEN[id], ry = oben ? 0 : k.h - 1, s = oben ? 1 : -1, gut = (x, y) => '.=:*,'.includes(k.z[y][x]) && !(k.figuren || []).some(f => f.x === x && f.y === y) && !(k.briefe || []).some(b => b.x === x && b.y === y);
    if ((k.tore || []).some(t => t[0] === wunsch && t[1] === ry)) throw new Error('Tor belegt: ' + id);
    const erreicht = new Set(), offen = [k.tore[0].slice(0, 2)]; while (offen.length) { const [x, y] = offen.pop(), key = x + ',' + y; if (erreicht.has(key) || y < 0 || x < 0 || y >= k.h || x >= k.w || (FEST.includes(k.z[y][x]) && !k.tore.some(t => t[0] === x && t[1] === y)) || k.z[y][x] === 'L') continue; erreicht.add(key); offen.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]); }
    let best = null; for (let x = 2; x < k.w - 2; x++) { if (k.tore.some(t => Math.abs(t[0] - x) < 6 && t[1] === ry)) continue; let t = 1; while (t < 8 && k.z[ry + s * t][x] === '#') t++; if (t > 6 || !gut(x, ry + s * t) || !erreicht.has(x + ',' + (ry + s * t))) continue; const wert = Math.abs(x - wunsch) + t * 1.5; if (!best || wert < best[0]) best = [wert, x, t]; }
    if (!best) throw new Error('Kein Platz fuer ein Tor: ' + id); for (let t = 0; t <= best[2]; t++) k.z[ry + s * t][best[1]] = '='; return [best[1], ry];
  };
  for (const [id, x, y, m] of rand) {
    const k = KARTEN[id], innenFeld = (kk, a, b) => kk.innen ? (kk.z[b + 1] && '_:'.includes(kk.z[b + 1][a]) ? [a, b + 1] : [a, b - 1]) : [a, b === 0 ? 1 : b === kk.h - 1 ? b - 1 : b + 1];
    if (m.innen) { const z = KARTEN[m.innen], z0 = z.marke && rand.find(r => r[0] === m.innen && r[3].innen === id); if (z0) { const a = innenFeld(z, z0[1], z0[2]); k.tore.push([x, y, m.innen, a[0], a[1]]); } else { let mx = 0, my = 0; z.z.forEach((r, q) => r.forEach((c, p) => { if (c === 'm') { mx = p; my = q; } })); k.tore.push([x, y, m.innen, mx, my - 1]); z.tore.push([mx, my, id, x, y + 1]); } continue; }
    if (m.marke !== undefined) { const z = KARTEN[m.an], [a, b] = z.marke[m.marke], p = innenFeld(z, a, b); k.tore.push([x, y, m.an, p[0], p[1]]); continue; }
    if (m.feld) { const D = KARTEN[m.an], [a, b] = m.feld; D.schneise = []; D.taten = D.taten || {}; for (let q = 0; q < D.w && D.z[b][a + q] === 'K'; q++) { D.schneise.push([a + q, b]); D.taten[(a + q) + ',' + b] = 'schneise'; } if (!D.schneise.length) throw new Error('Keine Ranken fuer die Schneise: ' + m.an); for (const f of D.figuren) if (f.y === b && f.x <= a + D.schneise.length) f.y++;       // niemand steht direkt vor den Ranken
      D.tore.push([a, b, id, x, y - 1]); k.tore.push([x, y, m.an, a + 1, b]); continue; }
    if (m.an === 'blaetterdach') { const B = KARTEN.blaetterdach; for (let q = 0; q < B.w; q++) if (B.z[B.h - 1][q] === 'K') B.z[B.h - 1][q] = q === 11 ? '=' : '#'; B.tore.push([11, B.h - 1, id, x, y + 1, 'zeichen1']); k.tore.push([x, y, 'blaetterdach', 11, B.h - 2]); B.figuren.push({ id: 'waldhueter', x: 11, y: B.h - 2, look: 'wanderer', dir: 1, fn: 'waldhueter', nurBis: 'zeichen1' }); continue; }
    const [a, b] = oeffne(m.an, m.oben, m.x); KARTEN[m.an].tore.push([a, b, id, x, y - 1]); k.tore.push([x, y, m.an, a, b === 0 ? 1 : b - 1]);
  }
  // Randtore drei Felder breit machen, damit die Baumkronen sie nicht verdecken
  for (const id in KARTEN) {
    const k = KARTEN[id]; if (k.innen) continue;
    for (const t of k.tore.slice()) {
      const [x, y] = t; if (y !== 0 && y !== k.h - 1) continue; if (!GEBIETE[id] && !GEBIETE[t[2]]) continue; const s = y ? -1 : 1;
      for (const a of [x - 1, x + 1]) { for (let q = 0; q < 4; q++) { const f = k.z[y + s * q][a]; if (f === '#') k.z[y + s * q][a] = k.region === 'moor' && k.titel === 'Stelzenried' && q ? '~' : '='; else if (q) break; } if (!FEST.includes(k.z[y][a]) && !k.tore.some(o => o[0] === a && o[1] === y)) k.tore.push([a, y, ...t.slice(2)]); }
    }
  }
  // Jedes Wegfeld am Kartenrand ist ein Ausgang, nicht nur das mittlere: es gehoert zum naechsten Tor derselben Oeffnung
  for (const id in KARTEN) { const k = KARTEN[id]; if (k.innen) continue; for (const y of [0, k.h - 1]) for (let r = 0; r < 4; r++) for (let x = 0; x < k.w; x++) { if (FEST.includes(k.z[y][x]) || k.tore.some(t => t[0] === x && t[1] === y)) continue; const n = k.tore.find(t => t[1] === y && Math.abs(t[0] - x) === 1); if (n) k.tore.push([x, y, ...n.slice(2)]); } }
})();
