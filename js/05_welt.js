'use strict';
// ===================================================================
// NACHHALL  -  Welt: Kacheln, Figuren, Karten der ersten Region (Grünwirr, Anfang)
// ===================================================================
const TS = 16;
const FEST = '#~^WRSFKPkc|ZHobTlwnuqxj';  // nicht begehbar
// Zeichen draussen: # Baum  . Wiese  , hohes Gras  = Weg  : Pflaster  ~ Wasser  B Steg  * Blumen  L Absatz  S Schild  T Fund  K Ranken  ^ Fels
//   R W D Haus mit Tuer  Z Zelt  H Halle  F Zaun  l Laterne  w Brunnen  n Bank  u Busch  q Stumpf  x Kiste und Fass  j Briefkasten
const LOOK = {
  spieler: { haar: '#3a2a1c', hemd: '#e0a030', hose: '#4a5a8a', hut: '#c85040' },
  bo: { haar: '#d8a038', hemd: '#3a8a6a', hose: '#5a4630' },
  ilva: { haar: '#b0522e', hemd: '#e8dcc0', hose: '#6a5a8a', lang: true, hut: '#6f8f34' },
  frau: { haar: '#6a4a8a', hemd: '#d06a8a', hose: '#5a4630', lang: true }, mann: { haar: '#30281c', hemd: '#5a8ac8', hose: '#5a4630' },
  alt: { haar: '#d8d8d0', hemd: '#8a6a48', hose: '#4a4a4a' }, kind: { haar: '#e0b050', hemd: '#6cc45f', hose: '#3a4a78' },
  heilerin: { haar: '#30281c', hemd: '#f4f0e0', hose: '#c86a4a', lang: true }, kraemer: { haar: '#8a5f38', hemd: '#c8a030', hose: '#5a4630', hut: '#5a3c22' },
  sammler: { haar: '#5a3c22', hemd: '#8a5ac8', hose: '#3a4a78', hut: '#e8dcc0' }, leise: { haar: '#2a2a3a', hemd: '#4a4a5a', hose: '#2a2a3a', hut: '#3a3a4a' },
  imme: { haar: '#30281c', hemd: '#e0a030', hose: '#30281c', lang: true }, schueler: { haar: '#8a5f38', hemd: '#e0c040', hose: '#30281c' },
};

// ---------- Karten ----------
// tore: [x,y,zielkarte,zx,zy]   figuren: {id,x,y,look,dir,text|fn,kampf,sicht}   wesen: [[Name,lvMin,lvMax,Gewicht,nacht?]]
const HAUS_INNEN = ['|||||||||', '|k_____b|', '|______b|', '|_______|', '|__c____|', '|_______|', '||||m||||'];
const KARTEN = {
  wurzelheim: {
    titel: 'Wurzelheim', musik: 'dorf',
    z: ['##########################', '#..u....*.......u......*.#', '#.RRRRR........RRRRR...u.#', '#.RRRRR...*....RRRRR.....#', '#.WWDWW........WWDWW..*..#', '#..j=.....l......=j......#', '#...==============.......#', '#.*.....=:::::=....ZZZZZ.#', '#u......=::w::=....ZZZZZ.#', '#FFFFF.n=:::::=l...ZZDZZ.#', '#.......==============...#', '#..S....=...*......u.....#', '#.......=......q.........#', '#.*.....=..........*...u.#', '#.......=...FFFFFFF......#', '#..u....=...F.***.F...*..#', '#.......=...FFF.FFF......#', '#.*.....=.........n......#', '#...u...=....*.........u.#', '########=#################'],
    tore: [[4, 4, 'haus_spieler', 4, 5], [17, 4, 'haus_bo', 4, 5], [21, 9, 'zelt', 4, 5], [8, 19, 'farnpfad', 8, 1]],
    schilder: { '3,11': 'WURZELHEIM. Zwischen den Wurzeln ist Platz für alle.' },
    figuren: [
      { id: 'oma', x: 12, y: 8, look: 'alt', dir: 2, text: ['Früher hat der Wald nachts gesungen.', 'Oder ich war jünger. Eins von beiden.'] },
      { id: 'kind1', x: 13, y: 13, look: 'kind', dir: 3, text: ['Im Farn wackelt es! Wenn du hinläufst, kommt was raus.', 'Manche laufen weg. Die sind die besten.'] },
      { id: 'wache', x: 8, y: 18, look: 'mann', dir: 1, fn: 'wacheWurzelheim' },
    ],
  },
  haus_spieler: { titel: 'Zuhause', innen: true, musik: 'dorf', z: HAUS_INNEN, tore: [[4, 6, 'wurzelheim', 4, 5]], figuren: [{ id: 'mama', x: 5, y: 2, look: 'frau', dir: 0, fn: 'mama' }] },
  haus_bo: { titel: 'Bei Bo', innen: true, musik: 'dorf', z: HAUS_INNEN, tore: [[4, 6, 'wurzelheim', 17, 5]], figuren: [{ id: 'bopapa', x: 2, y: 3, look: 'mann', dir: 3, text: ['Bo ist schon wieder los. Der Junge sammelt alles.', 'Kreaturen, Steine, Ärger.'] }] },
  zelt: {
    titel: 'Ilvas Zelt', innen: true, musik: 'dorf',
    z: ['|||||||||', '|k__k__k|', '|_______|', '|_o_o_o_|', '|_______|', '|_______|', '||||m||||'],
    tore: [[4, 6, 'wurzelheim', 21, 10]],
    figuren: [{ id: 'ilva', x: 4, y: 2, look: 'ilva', dir: 0, fn: 'ilva' }, { id: 'bo_zelt', x: 6, y: 4, look: 'bo', dir: 2, fn: 'boZelt' }],
    koerbe: { '2,3': 'Knospel', '4,3': 'Zündel', '6,3': 'Plitsch' },
  },
  farnpfad: {
    titel: 'Farnpfad', musik: 'weg',
    z: ['########=###########', '#.......=..........#', '#..,,,..=..,,,,....#', '#..,,,..=..,,,,..#.#', '#..,,,..=....,,..#.#', '#.......===......#.#', '####..#...=..###.#.#', '#......#..=..#S....#', '#.,,,..#..=..#######', '#.,,,,....=........#', '#.,,,,....=..,,,,..#', '#.........=..,,,,..#', '#LLLLLL...=..,,,...#', '#.........=........#', '#..T......=....*...#', '#####.....=..#######', '#.........=........#', '#..,,,,...=...,,,..#', '#..,,,,...=...,,,..#', '#.........=........#', '#....======........#', '#....=.............#', '#....=....*........#', '#....=.............#', '#####=##############'],
    tore: [[8, 0, 'wurzelheim', 8, 18], [5, 24, 'lianenfurt', 5, 1]],
    schilder: { '14,7': 'Hier endet der Weg. Schön, dass du trotzdem gekommen bist.' },
    items: [{ x: 3, y: 14, item: 'brief', n: 1, flag: 'brief1', text: 'Ein zerknitterter Brief: „Liebe Finderin, lieber Finder: Ich habe meinen Hut verloren. Er ist grün. Der Wald auch. Ilva“' }],
    wesen: { zahl: 7, arten: [['Tschilp', 2, 4, 30], ['Nagwitz', 2, 4, 30], ['Raupert', 2, 3, 20], ['Kerno', 3, 4, 10], ['Mümmel', 3, 4, 6, 'selten'], ['Schuhu', 3, 4, 20, 'nacht'], ['Husch', 3, 4, 15, 'nacht']] },
    figuren: [{ id: 'wanderer', x: 12, y: 16, look: 'mann', dir: 2, text: ['Geschwächte Kreaturen lassen sich leichter binden.', 'Ein Siegel ist ein kleines Versprechen. Halte es.'] }],
  },
  lianenfurt: {
    titel: 'Lianenfurt', musik: 'dorf',
    z: ['#####=######################', '#..u.=....*.......u......*.#', '#....=...RRRRRR....RRRRR...#', '#.*..=...RRRRRR....RRRRR.u.#', '#....=...WWWDWW....WWDWW...#', '#....=....l.=.......x=.....#', '#....=================..*..#', '#.u..=...x......n....l.....#', '#....=..........*.......u..#', '~~~~~B~~~~~~~~~~~~~~~~~~~~~~', '~~~~~B~~~~~~~~~~~~~~~~~~~~~~', '~~~~~B~~~~~~~~~~~~~~~~~~~~~~', '#....=.........*......u....#', '#.S..=....RRRRR............#', '#....=....RRRRR....q...*...#', '#..*.=....WWDWW............#', '#....========....u.........#', '#.u..=..........*.....n....#', '#....=...*..............u..#', '#####=######################'],
    tore: [[5, 0, 'farnpfad', 5, 23], [12, 4, 'rasthaus_l', 4, 5], [21, 4, 'kraemer_l', 4, 5], [12, 15, 'haus_l', 4, 5], [5, 19, 'dickichtweg', 5, 1]],
    schilder: { '2,13': 'LIANENFURT. Die Brücke wackelt. Das gehört so.' },
    figuren: [
      { id: 'bruecke', x: 6, y: 8, look: 'kind', dir: 0, text: ['Wenn du über die Brücke rennst, wackelt sie.', 'Das ist das Beste an ihr.'] },
      { id: 'schuh', x: 14, y: 12, look: 'mann', dir: 0, text: ['Mir fehlt schon wieder ein Schuh. Der linke!', 'Immer der linke. Wer stiehlt nur linke Schuhe?'] },
      { id: 'fluest', x: 20, y: 17, look: 'frau', dir: 2, text: ['Neulich hing hier ein Schild: „Bitte Ruhe“.', 'Darunter stand ganz klein: „Danke. Die Leisen.“'] },
    ],
  },
  rasthaus_l: { titel: 'Rasthaus', innen: true, musik: 'dorf', z: ['|||||||||', '|k_____k|', '|__ccc__|', '|_______|', '|b_____b|', '|_______|', '||||m||||'], tore: [[4, 6, 'lianenfurt', 12, 5]], figuren: [{ id: 'heil_l', x: 4, y: 1, look: 'heilerin', dir: 0, fn: 'rasthaus' }] },
  kraemer_l: { titel: 'Krämer', innen: true, musik: 'dorf', z: ['|||||||||', '|k_____k|', '|__ccc__|', '|_______|', '|k_____k|', '|_______|', '||||m||||'], tore: [[4, 6, 'lianenfurt', 21, 5]], figuren: [{ id: 'kram_l', x: 4, y: 1, look: 'kraemer', dir: 0, fn: 'kraemer' }] },
  haus_l: { titel: 'Hütte', innen: true, musik: 'dorf', z: HAUS_INNEN, tore: [[4, 6, 'lianenfurt', 12, 16]], figuren: [{ id: 'fischer', x: 5, y: 3, look: 'alt', dir: 2, text: ['Der Fluss trägt alles nach Süden.', 'Hüte, Schuhe, einmal sogar ein Schild mit der Bitte um Ruhe.'] }] },
  dickichtweg: {
    titel: 'Dickichtweg', musik: 'weg',
    z: ['#####=##############', '#....=.............#', '#....=..,,,,,......#', '#....=..,,,,,..##..#', '#....=.........##..#', '#....=====.........#', '###......=....,,,..#', '#........=....,,,..#', '#..,,,...=.........#', '#..,,,...=..########', 'KK.......=.........#', '#........=======...#', '########.......=...#', '#..............=...#', '#..............=...#', '#..,,,,........=...#', '#..,,,,....=====...#', '#..........=.......#', '#....*.....=..,,,..#', '#..........=..,,,..#', '#..........=.......#', '#####......=....####', '#..........=.......#', '#..........=.......#', '###########=########'],
    tore: [[5, 0, 'lianenfurt', 5, 18], [11, 24, 'blaetterdach', 11, 1]],
    ranken: 'Dichte Ranken versperren den Weg. Dahinter geht es weiter. Dafür braucht es die Wegkunst Schneise.',
    wesen: { zahl: 8, arten: [['Piekel', 4, 6, 25], ['Grashupf', 4, 6, 25], ['Zirp', 4, 6, 20], ['Hangel', 5, 6, 12], ['Knollhut', 5, 6, 10], ['Plappel', 5, 6, 10], ['Fauch', 6, 7, 5, 'selten'], ['Glubsch', 4, 6, 12], ['Fädel', 5, 6, 20, 'nacht']] },
    figuren: [
      { id: 'sammler1', x: 12, y: 7, look: 'sammler', dir: 2, sicht: 3, kampf: { name: 'Sammlerin Tilda', team: [['Tschilp', 5], ['Nagwitz', 5]], geld: 120, vor: 'Halt! Ich brauche noch einen Eintrag in meiner Chronik. Zeig mal, was du hast!', nach: 'Na gut. Du hast die schöneren Kreaturen.' } },
      { id: 'leise1', x: 13, y: 13, look: 'leise', dir: 2, sicht: 4, kampf: { name: 'Ein Leiser', team: [['Mucks', 7]], geld: 200, vor: 'Pssst. Du trampelst. Du raschelst. Du SAMMELST. Das weckt nur, was schlafen soll.', nach: 'Auch gut. Aber geh auf Zehenspitzen. Bitte.' } },
      { id: 'sammler2', x: 6, y: 19, look: 'sammler', dir: 3, sicht: 3, kampf: { name: 'Sammler Jorin', team: [['Raupert', 6], ['Grashupf', 6], ['Kerno', 6]], geld: 160, vor: 'Drei habe ich schon gebunden. Du wirst sehen!', nach: 'Drei reichen wohl nicht.' } },
    ],
  },
  blaetterdach: {
    titel: 'Blätterdach', musik: 'dorf',
    z: ['###########=################', '#..u.......=.....*.......u.#', '#.RRRRR....=....HHHHHHHH...#', '#.RRRRR.*..=....HHHHHHHH...#', '#.WWDWW....=....HHHHHHHH...#', '#..j=......=..l.HHHDHHHH.l.#', '#...================.......#', '#.*........=......u........#', '#..........=...............#', '#.RRRRRR..:::::....RRRRR.*.#', '#.RRRRRR..::w::....RRRRR...#', '#.WWWDWW..:::::....WWDWW...#', '#....=.....=........j=.....#', '#....=================.....#', '#.u........=......*.....u..#', '#..........=...q...........#', '#...FFFFF..=.....n.....*...#', '#.*.F***F..=...............#', '#...FFFFF.S=......u........#', '###########K################'],
    tore: [[11, 0, 'dickichtweg', 11, 23], [4, 4, 'haus_b', 4, 5], [19, 5, 'halle1', 5, 9], [5, 11, 'rasthaus_b', 4, 5], [21, 11, 'haus_b2', 4, 5]],
    schilder: { '10,18': 'BLÄTTERDACH. Halle der Hüterin Imme. Wer oben wohnt, hört den Wald zuerst.' },
    ranken: 'Hier geht die Reise bald weiter. Der Weg nach Süden wird noch freigeschnitten. (Fortsetzung folgt.)',
    figuren: [
      { id: 'reim', x: 13, y: 8, look: 'kind', dir: 0, text: ['Links gähnt, rechts lacht, die Mitte wacht!', 'Das singen wir beim Seilspringen. Keiner weiß, was es heißt.'] },
      { id: 'alt_b', x: 16, y: 15, look: 'alt', dir: 2, text: ['Imme hütet die Halle und einen alten Kinderreim.', 'Sie hält ihn für einen Zeitvertreib. Ich bin mir da nicht so sicher.'] },
    ],
  },
  haus_b: { titel: 'Hütte', innen: true, musik: 'dorf', z: HAUS_INNEN, tore: [[4, 6, 'blaetterdach', 4, 5]], figuren: [{ id: 'haus_b_f', x: 5, y: 3, look: 'frau', dir: 2, text: ['Nachts leuchtet manchmal ein alter Schrein im Wald.', 'Geh nicht hin, sagen alle. Also gehen alle hin.'] }] },
  haus_b2: { titel: 'Hütte', innen: true, musik: 'dorf', z: HAUS_INNEN, tore: [[4, 6, 'blaetterdach', 21, 12]], figuren: [{ id: 'haus_b2_m', x: 2, y: 3, look: 'mann', dir: 3, text: ['Ein Zeichen der Hüterin öffnet neue Wege.', 'Mit dem zweiten lernst du, Ranken zu durchtrennen.'] }] },
  rasthaus_b: { titel: 'Rasthaus', innen: true, musik: 'dorf', z: ['|||||||||', '|k_____k|', '|__ccc__|', '|_______|', '|b_____b|', '|_______|', '||||m||||'], tore: [[4, 6, 'blaetterdach', 5, 12]], figuren: [{ id: 'heil_b', x: 4, y: 1, look: 'heilerin', dir: 0, fn: 'rasthaus' }, { id: 'kram_b', x: 6, y: 3, look: 'kraemer', dir: 2, fn: 'kraemer' }] },
  halle1: {
    titel: 'Halle von Blätterdach', innen: true, musik: 'halle',
    z: ['|||||||||||', '|_________|', '|_________|', '|KKKKKKKKK|', '|_________|', '|_P__P__P_|', '|_________|', '|_________|', '|_________|', '|_________|', '|||||m|||||'],
    tore: [[5, 10, 'blaetterdach', 19, 6]],
    ranken: 'Die Ranken schlafen fest. Vielleicht weckt sie jemand, der den Reim kennt.',
    figuren: [
      { id: 'imme', x: 5, y: 1, look: 'imme', dir: 0, fn: 'imme' },
      { id: 'schueler1', x: 2, y: 7, look: 'schueler', dir: 3, sicht: 3, kampf: { name: 'Schüler Wim', team: [['Grashupf', 7], ['Piekel', 8]], geld: 180, vor: 'Erst an mir vorbei, dann zu den Pflanzen!', nach: 'Kennst du den Reim? Links gähnt, rechts lacht, die Mitte wacht.' } },
    ],
  },
};
(function pruefeKarten() { for (const id in KARTEN) { const k = KARTEN[id]; k.id = id; k.h = k.z.length; k.w = Math.max(...k.z.map(r => r.length)); k.z = k.z.map(r => r.padEnd(k.w, k.innen ? '|' : '#').split('')); } })();
