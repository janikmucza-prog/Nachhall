'use strict';
// ===================================================================
// NACHHALL  -  Welt: Kacheln, Figuren, Karten der ersten Region (Grünwirr, Anfang)
// ===================================================================
const TS = 16;
const FEST = '#~^WRSFKPkc|ZHobTlwnuqxjYMAEdfstgpieOC';  // nicht begehbar; O = Riesenwurzel; C = Kronendach
// Zeichen draussen: # Baum  . Wiese  , hohes Gras  = Weg  : Pflaster  ~ Wasser  B Steg  * Blumen  L Absatz  S Schild  T Fund  K Ranken  ^ Fels  C Kronendach
//   R W D Haus mit Tuer  Z Zelt  H Halle  F Zaun  l Laterne  w Brunnen  n Bank  u Busch  q Stumpf  x Kiste und Fass  j Briefkasten
//   Y Bambus  M Marktstand  A Steinlaterne  E Brief von Ilva (wird gesetzt)
// Zeichen drinnen: | Wand  _ Boden  m Matte  k Regal  b Bett  c Tresen  o Korb  P Q Hallenpflanze
//   d Schreibtisch  t Tisch  f Farn  s Trophäenregal  g Gepäck  i Forschungstisch  p Säule  e Karte
//   r Teppich  h Arenaboden  a Stufe  v Papier  (r, h, a, v sind begehbar)
//   n Herd oder Bank  u Bienenkorb  w Honigtopf  l Nachttisch  q Stuhl  j Spüle oder Brett
const LOOK = {
  spieler: { haar: '#3a2a1c', hemd: '#e0a030', hose: '#4a5a8a', hut: '#c85040' },
  bo: { haar: '#d8a038', hemd: '#3a8a6a', hose: '#5a4630' },
  ilva: { haar: '#b0522e', hemd: '#e8dcc0', hose: '#6a5a8a', lang: true, hut: '#6f8f34' },
  frau: { haar: '#6a4a8a', hemd: '#d06a8a', hose: '#5a4630', lang: true }, mann: { haar: '#30281c', hemd: '#5a8ac8', hose: '#5a4630' },
  alt: { haar: '#d8d8d0', hemd: '#8a6a48', hose: '#4a4a4a' }, kind: { haar: '#e0b050', hemd: '#6cc45f', hose: '#3a4a78' },
  heilerin: { haar: '#30281c', hemd: '#f4f0e0', hose: '#c86a4a', lang: true }, kraemer: { haar: '#8a5f38', hemd: '#c8a030', hose: '#5a4630', hut: '#5a3c22' },
  sammler: { haar: '#5a3c22', hemd: '#8a5ac8', hose: '#3a4a78', hut: '#e8dcc0' }, leise: { haar: '#2a2a3a', hemd: '#4a4a5a', hose: '#2a2a3a', hut: '#3a3a4a' },
  imme: { haar: '#30281c', hemd: '#e0a030', hose: '#30281c', lang: true }, schueler: { haar: '#8a5f38', hemd: '#e0c040', hose: '#30281c' },
  oma: { haar: '#dcdcd4', hemd: '#8a6aa0', hose: '#5a4a6a', lang: true }, opa: { haar: '#c8c8c0', hemd: '#6a7a5a', hose: '#4a4038', hut: '#8a7a5a' },
  junge: { haar: '#5a3c22', hemd: '#e07a3a', hose: '#4a5a8a' }, maedchen: { haar: '#b0522e', hemd: '#f0c040', hose: '#8a4a6a', lang: true },
  baeuerin: { haar: '#8a5f38', hemd: '#5aa06a', hose: '#6a5a40', lang: true, hut: '#e8d48a' }, koch: { haar: '#30281c', hemd: '#f4f0e8', hose: '#5a5a62', hut: '#ffffff' },
  bote: { haar: '#5a3c22', hemd: '#4a6aa8', hose: '#3a3a4a', hut: '#3a4a78' }, haendlerin: { haar: '#30281c', hemd: '#b8486a', hose: '#5a3a4a', lang: true },
  wanderer: { haar: '#8a5f38', hemd: '#7a8a4a', hose: '#5a4630', hut: '#6a5a3a' }, fischer: { haar: '#6a6a6a', hemd: '#3e7a9a', hose: '#4a5a5a', hut: '#e8dcc0' },
  dame: { haar: '#e0b050', hemd: '#7a5ac8', hose: '#4a3a6a', lang: true }, handwerker: { haar: '#30281c', hemd: '#a86a3a', hose: '#4a4038' },
  // die zweite und dritte Reihe in den alten Hallen
  giesskind: { haar: '#e0b050', hemd: '#5a9ac8', hose: '#3e6a3a', lang: true, hut: '#7ab04a' }, raupenhirt: { haar: '#6a4a2a', hemd: '#8ab04a', hose: '#6a4a30', hut: '#d8b45a' },
  kerzenfrau: { haar: '#8a3a2a', hemd: '#e8d8b0', hose: '#6a3a3a', lang: true }, nachtwache: { haar: '#8a8a92', hemd: '#34466e', hose: '#2a2e42', hut: '#c89a3a' },
  auffang: { haar: '#30281c', hemd: '#e08aa0', hose: '#5a6a9a', lang: true }, ziegenhirt: { haar: '#c8b8a0', hemd: '#6a7a4a', hose: '#5a4632', hut: '#8a4a3a' },
  hornfrau: { haar: '#2a3a4a', hemd: '#e0a83a', hose: '#5a3a7a', lang: true }, rufer: { haar: '#b0522e', hemd: '#3a9a94', hose: '#3a3a5a' },
  stemmerin: { haar: '#5a3c22', hemd: '#c84a3a', hose: '#3a3a42', lang: true }, reimund: { haar: '#30281c', hemd: '#4a8a9a', hose: '#e0b040', hut: '#e0b040' },
};

// ---------- Karten ----------
// tore: [x,y,zielkarte,zx,zy]   figuren: {id,x,y,look,dir,text|fn,kampf,sicht}   wesen: [[Name,lvMin,lvMax,Gewicht,nacht?]]
const HAUS_INNEN = ['|||||||||', '|k_____b|', '|______b|', '|_______|', '|__c____|', '|_______|', '||||m||||'];
const RAST_INNEN = ['|||||||||', '|k_____k|', '|__ccc__|', '|_rrrrr_|', '|b_t_n_b|', '|f_____f|', '||||m||||'];
const KRAM_INNEN = ['|||||||||', '|k_____k|', '|__ccc__|', '|x_____x|', '|k_____k|', '|rrrrrrr|', '||||m||||'];
const KARTEN = {
  wurzelheim: {
    titel: 'Wurzelheim', musik: 'dorf',
    z: [
      '##########################',
      '#..^....**.=u....^...**..#',
      '#.RRRRR....=...RRRRRR..u.#',
      '#.RRRRR....=...RRRRRR....#',
      '#.WWDWW....=...WWDWWW....#',
      '#.j====================..#',
      '#...**..=......=......u..#',
      '#..u**..=OOOOOO=...ZZZZZ.#',
      '#...*...=OOOOOO=.x.ZZZZZ.#',
      '#..u....=OOOOOO=...ZZDZZ.#',
      '#.......================.#',
      '#..S..n..=w....n....^....#',
      '#..*....=..........*.....#',
      '#..***..=..........***...#',
      '#.......=============....#',
      '#.RRRRR.=.........RRRRR..#',
      '#.WWDWW.=.........WWDWW..#',
      '#..u....=........u.......#',
      '#.*....===..............*#',
      '#######===################',
    ],
    tore: [[4, 4, 'haus_spieler', 4, 5], [17, 4, 'haus_bo', 4, 5], [21, 9, 'zelt', 4, 5], [8, 19, 'farnpfad', 8, 1]],
    schilder: { '3,11': 'WURZELHEIM. Zwischen den Wurzeln ist Platz für alle.' },
    figuren: [
            { id: 'kind1', x: 13, y: 13, look: 'kind', dir: 3, text: ['Im hohen Gras raschelt es manchmal. Man sieht nicht, wer drin sitzt.', 'Wenn du hingehst, springt es heraus. Wenn du nicht willst, geh außen herum.'] },
      { id: 'wache', x: 8, y: 18, look: 'mann', dir: 1, fn: 'wacheWurzelheim' },
    ],
  },
  haus_spieler: {
    titel: 'Zuhause', innen: true, stil: 'heim', musik: 'dorf',
    z: ['|||||||||', '|k_d__lb|', '|f_____b|', '|n_j____|', '|qttc_f_|', '|_rrrrr_|', '||||m||||'],
    tore: [[4, 6, 'wurzelheim', 4, 5]], figuren: [{ id: 'mama', x: 5, y: 2, look: 'frau', dir: 0, fn: 'mama' }],
  },
  haus_bo: {
    titel: 'Bei Bo', innen: true, stil: 'bo', musik: 'dorf',
    z: ['|||||||||', '|s_e__lb|', '|g_____b|', '|_______|', '|q_tt_f_|', '|_rrrrr_|', '||||m||||'],
    tore: [[4, 6, 'wurzelheim', 17, 5]], figuren: [{ id: 'bopapa', x: 2, y: 3, look: 'mann', dir: 3, text: ['Bo ist schon wieder los. Der Junge sammelt alles.', 'Kreaturen, Steine, Ärger.'] }],
  },
  zelt: {
    titel: 'Ilvas Zelt', innen: true, stil: 'zelt', musik: 'dorf',
    z: ['|||||||||', '|k_ii__k|', '|_v__v__|', '|_o_o_o_|', '|_x_v__x|', '|v_____v|', '||||m||||'],
    tore: [[4, 6, 'wurzelheim', 21, 10]],
    figuren: [{ id: 'ilva', x: 4, y: 2, look: 'ilva', dir: 0, fn: 'ilva' }, { id: 'bo_zelt', x: 6, y: 4, look: 'bo', dir: 2, fn: 'boZelt' }],
    koerbe: { '2,3': 'Knospel', '4,3': 'Zündel', '6,3': 'Plitsch' },
  },
  farnpfad: {
    titel: 'Farnpfad', musik: 'weg',
    z: [
      '#######===##########',
      '##.....===........##',
      '##.,,..===...,,.,.##',
      '##,,*,,.=..,,*,.u.##',
      '##.,,,u.=...,,.,,^##',
      '##..,,..=....,,,..##',
      '##.,....=====..,..##',
      '##.*....=..*==.S..##',
      '##u,,...=.,,.==u*,##',
      '##,.,*..=.,,,==.,,##',
      '##.,,,..=...==.,.,##',
      '##.*.,..=.,,==..,,##',
      '##.LLL..=.,,.=.LL^##',
      '##......==........##',
      '##..^....=.....q..##',
      '##......A=nA......##',
      '##.......===......##',
      '##.,u....=..,,,.,.##',
      '##,,*,,..=..,q,,..##',
      '##.,,,...=...,,u..##',
      '##..,=====....,,..##',
      '##.*..=.....q...u.##',
      '##...==.........*.##',
      '##..===...........##',
      '####===#############',
    ],
    tore: [[8, 0, 'wurzelheim', 8, 18], [5, 24, 'lianenfurt', 5, 1]],
    schilder: { '15,7': 'Hier endet der Weg. Schön, dass du trotzdem gekommen bist.' },
    wesen: { zahl: 7, arten: [['Tschilp', 2, 4, 30], ['Nagwitz', 2, 4, 30], ['Raupert', 2, 3, 20], ['Kerno', 3, 4, 10], ['Mümmel', 3, 4, 6, 'selten'], ['Schuhu', 3, 4, 20, 'nacht'], ['Husch', 3, 4, 15, 'nacht']] },
    figuren: [{ id: 'wanderer', x: 12, y: 15, look: 'mann', dir: 2, text: ['Geschwächte Kreaturen lassen sich leichter binden.', 'Ein Siegel ist ein kleines Versprechen. Halte es.'] }],
  },
  lianenfurt: {
    titel: 'Lianenfurt', musik: 'dorf',
    z: [
      '####===#####################',
      '#...===....................#',
      '#...===...RRRRR....RRRRR...#',
      '#...===...RRRRR....RRRRR.Y.#',
      '#...===...WWDWW....WWDWW...#',
      '#....====================..#',
      '#.Y..=...M......n.........*#',
      '#....=.........x...........#',
      '#.::A=:A::::::::::::::::::.#',
      '#~BB~BB~~~~~~~~~~~~~~BBB~~~#',
      '#~~~~BB~~~~~~~~~~~~~~~~~~~~#',
      '#~BB~BB~~~~~~~~~~~~~~BBB~~~#',
      '#.:::=::::::::::::::::::::.#',
      '#.SA.=..A.RRRRRu...........#',
      '#....=....RRRRR.FFFF.RRRRR*#',
      '#....=....WWDWW.F**F.RRRRR.#',
      '#....========...FFFF.WW=WW.#',
      '#....===================...#',
      '#...===....................#',
      '####===#####################',
    ],
    tore: [[5, 0, 'farnpfad', 5, 23], [12, 4, 'rasthaus_l', 4, 5], [21, 4, 'kraemer_l', 4, 5], [12, 15, 'haus_l', 4, 5], [5, 19, 'dickichtweg', 5, 1]],
    schilder: { '2,13': 'LIANENFURT. Die Brücke wackelt. Das gehört so.' },
    figuren: [
      { id: 'schuh', x: 16, y: 13, look: 'mann', dir: 0, text: ['Mir fehlt schon wieder ein Schuh. Der linke!', 'Immer der linke. Wer stiehlt nur linke Schuhe?'] },
      { id: 'fluest', x: 20, y: 13, look: 'frau', dir: 0, text: ['Neulich hing hier ein Schild: „Bitte Ruhe“.', 'Darunter stand ganz klein: „Danke. Die Leisen.“'] },
    ],
  },
  rasthaus_l: { titel: 'Rasthaus', innen: true, stil: 'rast', musik: 'dorf', z: RAST_INNEN, tore: [[4, 6, 'lianenfurt', 12, 5]], figuren: [{ id: 'heil_l', x: 4, y: 1, look: 'heilerin', dir: 0, fn: 'rasthaus' }] },
  kraemer_l: { titel: 'Krämer', innen: true, stil: 'kram', musik: 'dorf', z: KRAM_INNEN, tore: [[4, 6, 'lianenfurt', 21, 5]], figuren: [{ id: 'kram_l', x: 4, y: 1, look: 'kraemer', dir: 0, fn: 'kraemer' }] },
  haus_l: {
    titel: 'Hütte', innen: true, stil: 'fischer', musik: 'dorf',
    z: ['|||||||||', '|o_x__lo|', '|g_____o|', '|_______|', '|q_tt_xg|', '|_rrrrr_|', '||||m||||'],
    tore: [[4, 6, 'lianenfurt', 12, 16]], figuren: [{ id: 'fischer', x: 5, y: 3, look: 'alt', dir: 2, text: ['Der Fluss trägt alles nach Süden.', 'Hüte, Schuhe, einmal sogar ein Schild mit der Bitte um Ruhe.'] }],
  },
  dickichtweg: {
    titel: 'Dickichtweg', musik: 'weg',
    z: [
      '####====############',
      '###.======##########',
      '###.=======,,,,#####',
      '###.=======,,,,#####',
      '###.=======,,,,#####',
      '###.======.LL.######',
      '####.=======.#######',
      '####.=======.#######',
      '####......==.#######',
      '########..=..#######',
      'KK........=..#######',
      '#......q..=..#######',
      '###.*.=====.......##',
      '###...=.......###.##',
      '###...=...........##',
      '###.,,=..###########',
      '###.,,=.A.###.######',
      '###...=...LL...#####',
      '###...======,,,#####',
      '######.....=,,,#####',
      '######..n..=....####',
      '######.....=..*#####',
      '###....###===.....##',
      '#########.===.....##',
      '##########===#######',
    ],
    tore: [[5, 0, 'lianenfurt', 5, 18], [11, 24, 'blaetterdach', 11, 1]],
    ranken: 'Dichte Ranken versperren den Weg. Dahinter geht es weiter. Dafür braucht es die Wegkunst Schneise.',
    wesen: { zahl: 8, arten: [['Piekel', 4, 6, 25], ['Grashupf', 4, 6, 25], ['Zirp', 4, 6, 20], ['Hangel', 5, 6, 12], ['Knollhut', 5, 6, 10], ['Plappel', 5, 6, 10], ['Fauch', 6, 7, 5, 'selten'], ['Glubsch', 4, 6, 12], ['Fädel', 5, 6, 20, 'nacht']] },
    figuren: [
      { id: 'sammler1', x: 7, y: 7, look: 'sammler', dir: 3, sicht: 3, kampf: { name: 'Sammlerin Tilda', team: [['Tschilp', 5], ['Nagwitz', 5]], geld: 120, vor: 'Halt! Ich brauche noch einen Eintrag in meiner Chronik. Zeig mal, was du hast!', nach: 'Na gut. Du hast die schöneren Kreaturen.' } },
      { id: 'leise1', x: 12, y: 13, look: 'leise', dir: 2, sicht: 4, kampf: { name: 'Ein Leiser', team: [['Mucks', 7]], geld: 200, vor: 'Pssst. Du trampelst. Du raschelst. Du SAMMELST. Das weckt nur, was schlafen soll.', nach: 'Auch gut. Aber geh auf Zehenspitzen. Bitte.' } },
      { id: 'sammler2', x: 8, y: 19, look: 'sammler', dir: 3, sicht: 3, kampf: { name: 'Sammler Jorin', team: [['Raupert', 6], ['Grashupf', 6], ['Kerno', 6]], geld: 160, vor: 'Drei habe ich schon gebunden. Du wirst sehen!', nach: 'Drei reichen wohl nicht.' } },
    ],
  },
  blaetterdach: {
    titel: 'Blätterdach', musik: 'dorf',
    z: [
      '##########===###############',
      '#CCCCCCCCC===CCCCCCCCCCCCCC#',
      '#CCRRRRRCCC=CCCCHHHHHHHHCCC#',
      '#CCRRRRRCCC=CCCCHHHHHHHHCCC#',
      '#CCWWDWWCCC=BCCCHHHHHHHHYCC#',
      '#CC=========CCCCHHHDHHHHCCC#',
      '#CCC=================CCCCCC#',
      '#CCC==nCCCC==lMMl=====CCCCC#',
      '#CCC==CCCCC===========CCCCC#',
      '#CCRRRRRCCC=CCCCCCCRRRRRCCC#',
      '#CCRRRRRCCC=BCCCCCCRRRRRCCC#',
      '#CCWWDWWCCC=BCCCCCCWWDWWCCC#',
      '#CC=========B==========CCCC#',
      '#CC=====================CCC#',
      '#CC==CCCCCC=CCCCCCCCC==CCCC#',
      '#CC==CCCCCC=CCCCCCCCCCCCCCC#',
      '#CC========BBB=========CCCC#',
      '#CCCCCCCCCC==CCCCCCCCCCCCCC#',
      '#CCCCCCCCCS=CCCCCCCCCCCCCCC#',
      '##########KKK###############',
    ],
    tore: [[11, 0, 'dickichtweg', 11, 23], [5, 4, 'haus_b', 4, 5], [19, 5, 'halle1', 5, 9], [5, 11, 'rasthaus_b', 4, 5], [21, 11, 'haus_b2', 4, 5]],
    schilder: { '10,18': 'BLÄTTERDACH. Halle der Hüterin Imme. Wer oben wohnt, hört den Wald zuerst.' },
    ranken: 'Hier geht die Reise bald weiter. Der Weg nach Süden wird noch freigeschnitten. (Fortsetzung folgt.)',
    figuren: [
      { id: 'reim', x: 16, y: 6, look: 'kind', dir: 0, text: ['Links gähnt, rechts lacht, die Mitte wacht!', 'Das singen wir beim Seilspringen. Keiner weiß, was es heißt.'] },
      { id: 'alt_b', x: 16, y: 13, look: 'alt', dir: 2, text: ['Imme hütet die Halle und einen alten Kinderreim.', 'Sie hält ihn für einen Zeitvertreib. Ich bin mir da nicht so sicher.'] },
    ],
  },
  haus_b: {
    titel: 'Hütte', innen: true, stil: 'tee', musik: 'dorf',
    z: ['|||||||||', '|k_d__lk|', '|f_____f|', '|_______|', '|q_tt__e|', '|_rrrrr_|', '||||m||||'],
    tore: [[4, 6, 'blaetterdach', 5, 5]], figuren: [{ id: 'haus_b_f', x: 5, y: 3, look: 'frau', dir: 2, text: ['Nachts leuchtet manchmal ein alter Schrein im Wald.', 'Geh nicht hin, sagen alle. Also gehen alle hin.'] }],
  },
  haus_b2: {
    titel: 'Hütte', innen: true, stil: 'seil', musik: 'dorf',
    z: ['|||||||||', '|k_x__lg|', '|g_____f|', '|_______|', '|q_tt_fg|', '|_rrrrr_|', '||||m||||'],
    tore: [[4, 6, 'blaetterdach', 21, 12]], figuren: [{ id: 'haus_b2_m', x: 2, y: 3, look: 'mann', dir: 3, text: ['Ein Zeichen der Hüterin öffnet neue Wege.', 'Mit dem zweiten lernst du, Ranken zu durchtrennen.'] }],
  },
  rasthaus_b: { titel: 'Rasthaus', innen: true, stil: 'rast', musik: 'dorf', z: RAST_INNEN, tore: [[4, 6, 'blaetterdach', 5, 12]], figuren: [{ id: 'heil_b', x: 4, y: 1, look: 'heilerin', dir: 0, fn: 'rasthaus' }, { id: 'kram_b', x: 6, y: 3, look: 'kraemer', dir: 2, fn: 'kraemer' }] },
  halle1: {
    titel: 'Halle von Blätterdach', innen: true, stil: 'halle', musik: 'halle',
    z: ['|||||||||||', '|p__aaa__p|', '|u__aaa__u|', '|KKKKKKKKK|', '|w_hhhhh_w|', '|_P__P__P_|', '|__hhhhh__|', '|__hhhhh__|', '|u_hhhhh_u|', '|w_hhhhh_w|', '|||||m|||||'],
    tore: [[5, 10, 'blaetterdach', 19, 6]],
    ranken: 'Die Ranken schlafen fest. Vielleicht weckt sie jemand, der den Reim kennt.',
    figuren: [
      { id: 'imme', x: 5, y: 1, look: 'imme', dir: 0, fn: 'imme' },
      { id: 'schueler1', x: 2, y: 7, look: 'schueler', dir: 3, sicht: 3, kampf: { name: 'Schüler Wim', team: [['Grashupf', 7], ['Piekel', 8]], geld: 180, vor: 'Erst an mir vorbei, dann zu den Pflanzen!', nach: 'Kennst du den Reim? Links gähnt, rechts lacht, die Mitte wacht.' } },
      // ruht: wer das Zeichen schon hat, wird nicht mehr angesprungen (js/08l_leute.js)
      { id: 'schueler1b', x: 8, y: 8, look: 'giesskind', dir: 2, sicht: 3, ruht: 'zeichen1', kampf: { name: 'Gießkind Pippa', team: [['Raupert', 7], ['Grashupf', 7]], geld: 170, vor: 'Psst! Die Linke hat schlecht geschlafen. Ich auch. Und jetzt kommst DU!', nach: 'Gut, ich gieße leiser. Aber die Mitte hat alles gesehen.' } },
      { id: 'schueler1c', x: 8, y: 2, look: 'raupenhirt', dir: 2, sicht: 3, ruht: 'zeichen1', kampf: { name: 'Raupenhirt Linus', team: [['Raupert', 8], ['Raupert', 8]], geld: 200, vor: 'Halt! Meine Raupen überqueren gerade die Halle. Das dauert bis Mittwoch. So lange kämpfen wir.', nach: 'Die erste ist drüben! ...Sie dreht wieder um.' } },
    ],
  },
};
(function pruefeKarten() { for (const id in KARTEN) { const k = KARTEN[id]; k.id = id; k.h = k.z.length; k.w = Math.max(...k.z.map(r => r.length)); k.z = k.z.map(r => r.padEnd(k.w, k.innen ? '|' : '#').split('')); } })();

// ---------- Leute aus inhalte/dialoge_gruenwirr.json: wer wo steht. [Figur, x, y, Aussehen, Blick] ----------
const ORT_NAME = { wurzelheim: 'Wurzelheim', farnpfad: 'Farnpfad', lianenfurt: 'Lianenfurt', dickichtweg: 'Dickichtweg', blaetterdach: 'Blätterdach', rasthaus_l: 'Lianenfurt', zelt: 'Wurzelheim', kraemer_l: 'Lianenfurt' };
const ORTSFIGUREN = {
  wurzelheim: [['Alte Frau am Brunnen', 12, 11, 'oma', 2], ['Barfüßiger Junge', 6, 5, 'junge', 0], ['Wäscherin mit Korb', 20, 5, 'baeuerin', 0], ['Schuster vor der Werkstatt', 15, 5, 'handwerker', 0], ['Mürrischer Opa am Zaun', 6, 9, 'opa', 2],
    ['Bos ältere Schwester', 16, 7, 'maedchen', 0], ['Gärtnerin an den Wurzeln', 13, 15, 'baeuerin', 3], ['Mädchen mit Kescher', 11, 15, 'maedchen', 3], ['Prahlerischer Dorfjunge', 5, 13, 'junge', 3], ['Neugierige Händlerin', 16, 11, 'haendlerin', 0], ['Kind vor Ilvas Zelt', 23, 10, 'kind', 2]],
  farnpfad: [['Spaziergänger mit Stock', 6, 5, 'opa', 0], ['Verlegener Sammler', 11, 5, 'sammler', 2], ['Strenge Kräuterfrau', 5, 7, 'baeuerin', 0], ['Kichernder Junge', 12, 8, 'junge', 2], ['Verwirrter Holzfäller', 6, 13, 'handwerker', 3], ['Mädchen mit Lupe', 13, 14, 'maedchen', 0],
    ['Erfahrener Waldläufer', 15, 16, 'wanderer', 2], ['Müder Bote', 7, 19, 'bote', 3], ['Stolzer Anfänger', 12, 19, 'kind', 2], ['Beerenpflückerin', 3, 20, 'dame', 3]],
  lianenfurt: [['Junge auf der Brücke', 6, 10, 'kind', 0], ['Fischer am Steg', 2, 9, 'fischer', 0], ['Krämer am Ufer', 22, 8, 'kraemer', 0], ['Fährmann am Fluss', 18, 8, 'wanderer', 0], ['Mädchen am Geländer', 3, 11, 'maedchen', 1], ['Koch vor dem Rasthaus', 8, 5, 'koch', 0],
    ['Stoffhändlerin', 25, 6, 'haendlerin', 2], ['Alter Brückenbauer', 7, 12, 'opa', 1], ['Reisende mit Chronik', 13, 7, 'dame', 0], ['Grinsender Anglerjunge', 15, 12, 'junge', 1], ['Wäscherin am Fluss', 18, 12, 'baeuerin', 1]],
  rasthaus_l: [['Wirtin vom Rasthaus', 6, 3, 'haendlerin', 2]],
  dickichtweg: [['Genervte Botin', 11, 8, 'bote', 0], ['Ungeduldiger Wanderer', 8, 7, 'wanderer', 3], ['Verschlafener Pilzsammler', 5, 11, 'opa', 0], ['Kind auf dem Baumstumpf', 11, 9, 'kind', 0], ['Ehrgeiziger Chronist', 4, 13, 'sammler', 0], ['Frau vor dem Nebenpfad', 3, 11, 'dame', 2],
    ['Junge mit Lupe', 7, 14, 'junge', 0], ['Wanderin mit Laterne', 5, 17, 'baeuerin', 0], ['Koch am Lagerfeuer', 13, 20, 'koch', 0], ['Alter Sammler', 10, 21, 'opa', 3], ['Mädchen mit Fernglas', 12, 20, 'maedchen', 1], ['Leiser auf Zehenspitzen', 8, 13, 'leise', 0]],
  blaetterdach: [['Wächterin am Aufstieg', 12, 1, 'dame', 2], ['Mann ohne Hut', 7, 6, 'mann', 0], ['Zufriedene Hutmacherin', 19, 7, 'haendlerin', 2], ['Junge mit langer Leiter', 4, 5, 'junge', 0], ['Frau auf der Hängebrücke', 12, 11, 'frau', 0], ['Gärtner auf der Plattform', 6, 16, 'handwerker', 2],
    ['Kind vor der Halle', 17, 7, 'kind', 1], ['Besucherin der Halle', 20, 6, 'dame', 2], ['Koch an der Tonschale', 18, 12, 'koch', 0], ['Alte Geschichtenerzählerin', 3, 15, 'oma', 0], ['Seilknüpferin', 22, 13, 'baeuerin', 0], ['Bote mit Posttasche', 7, 13, 'bote', 0]],
};
// Das Doesel, ueber das der halbe Dickichtweg redet, haengt wirklich quer ueber dem Pfad. Man geht aussen herum.
KARTEN.dickichtweg.figuren.push({ id: 'doesel', x: 9, y: 8, wesen: 'Dösel', dir: 0, text: ['Das Dösel hängt quer über dem Pfad und schläft.', 'Es lächelt im Traum und rührt keinen Finger.'] });
// ---------- Ilvas Briefe aus inhalte/briefe_mentorin.json: wo welcher liegt ----------
const BRIEFORTE = { 1: ['farnpfad', 3, 14], 4: ['farnpfad', 16, 13], 5: ['farnpfad', 16, 7], 16: ['farnpfad', 16, 20], 2: ['zelt', 1, 5], 3: ['zelt', 7, 5], 15: ['wurzelheim', 24, 7],
  6: ['rasthaus_l', 1, 3], 7: ['lianenfurt', 2, 12], 8: ['kraemer_l', 1, 5], 17: ['lianenfurt', 25, 12], 9: ['dickichtweg', 4, 8], 10: ['dickichtweg', 3, 12], 11: ['dickichtweg', 10, 14], 18: ['dickichtweg', 15, 23],
  12: ['blaetterdach', 10, 1], 13: ['blaetterdach', 20, 13], 14: ['blaetterdach', 4, 14], 19: ['blaetterdach', 22, 14], 20: ['blaetterdach', 17, 16] };
(function setzeInhalte() {
  for (const id in ORTSFIGUREN) for (const [figur, x, y, look, dir] of ORTSFIGUREN[id]) {
    const d = INHALT.dialoge.find(e => e.ort === ORT_NAME[id] && e.figur === figur); if (!d) throw new Error('Dialog fehlt in inhalte/dialoge_gruenwirr.json: ' + ORT_NAME[id] + ' / ' + figur);
    const k = KARTEN[id]; k.figuren = k.figuren || []; k.figuren.push({ id: 'd:' + figur, x, y, look, dir, text: d.text, name: figur });
  }
  for (const b of INHALT.briefe) { const o = BRIEFORTE[b.nr]; if (!o) throw new Error('Brief ohne Ort: ' + b.nr); const k = KARTEN[o[0]]; k.briefe = k.briefe || []; k.briefe.push({ nr: b.nr, x: o[1], y: o[2], unter: k.z[o[2]][o[1]] }); }
})();
