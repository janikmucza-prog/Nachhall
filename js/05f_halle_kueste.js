'use strict';
// ===================================================================
// NACHHALL  -  Karte: Halle von Fundhafen: Der Bauch der Möwe Sieben
// Ein Schiff liegt auf der Seite, wir stehen in seinem Bauch. Oben im Bild ist das Deck (jetzt eine Wand), unten der Kiel, links das Heck, rechts der Bug.
// Der Plan kennt vier Bodenhoehen und zwei Bruecken. Daraus entstehen die Karte und ihr Schalter "moewe_pegel" (0 halb, 1 voll, 2 leer):
//   _ immer trocken   b trocken bei leer und halb   a trocken nur bei leer   ~ immer nass   o Faesser, tragen bei halb   p Floss, traegt bei voll (wenn es losgebunden ist)
//   x fest, X fest und steht im tiefen Teil
// Bild, Pumpen und Hueterin: js/08j_halle_kueste.js. Hin kommt man mit dem Segelboot am Steg von Fundhafen (ringboot in js/08e_biotope.js), zurueck ueber die Matten (aus)
// ===================================================================
{
  const plan = [
    '||||||||||||||||||||||||||||||||||||||||',
    '||||||||||||||||||||||||||||||||||||||||',
    '||||||||||||||||||||||||||||||||||||||||',
    '||1_xx___~~~~_x___x____xx____~~~_x___|||',
    '||_______~~~~________________ooo_____|||',
    '||_______~~~~_______________x~~~____||||',
    '||_______~~~xxxxxxxxxxxxxppxx~~~____||||',
    '|||__x__baaaaaaaaaaaaaa~~pp~~~~~__x|||||',
    '|||_____baaaaaaaaXaaaaa~~pp~~~~~___|||||',
    '|||_____baaa2Xaaaaaaaab______x~~~~||||||',
    '||||____baaaaaaaaaaaaab_______~~~|||||||',
    '||||_____~~~bbbbbbbbxxb_______~~||||||||',
    '||||_____ooo_______xxx____x_3_~|||||||||',
    '|||||_x__~~~______S_xx_______x||||||||||',
    '||||||__x~~~x_x____xxx_xx___||||||||||||',
    '||||||||||||||||__||||||||||||||||||||||',
    '||||||||||||||||mm||||||||||||||||||||||'];
  const felder = [[], [], [], []], z = plan.map((r, y) => [...r].map((c, x) => { const n = 'abop'.indexOf(c); if (n >= 0) { felder[n].push([x, y]); return n === 1 || n === 2 ? '_' : '~'; } return c === 'X' ? 'x' : c; }).join(''));
  const kf = (team, geld, vor, nach) => ({ team, geld, vor, nach });
  Object.assign(INNEN_MEHR, {
    halle_kueste: {
      titel: 'Der Bauch der Möwe Sieben', innen: true, aus: ['fundhafen', 31, 19], boot: 'ringboot', stil: 'moewe', musik: 'halle', plan, z,
      schalter: { flag: 'moewe_pegel', auf: '_', zu: '~', zustand: [[1, 2], [3], [0, 1]], felder },
      schildtext: ['PUMPENORDNUNG der Möwe Sieben'],
      marken: {
        1: { item: 'starksud', n: 1, text: 'In der Koje des Kapitäns liegt eine Flasche Starker Sud. Sie ist zugedeckt.' },
        2: { item: 'goldsiegel', n: 2, text: 'Eine Seekiste, die nur bei leerem Bauch zu haben ist. Darin: zwei Goldsiegel und ein beleidigter Krebs.' },
        3: { item: 'flutperle', n: 1, text: 'In einem Gummistiefel steckt eine Flutperle. Der Stiefel ist links. Natürlich.' },
      },
      taten: { '5,7': 'moewePumpe', '14,3': 'moewePumpe', '26,12': 'moewePumpe', '17,8': 'moeweTau', '18,13': 'moeweTafel', '4,3': 'moeweKoje', '5,3': 'moeweKoje', '18,3': 'moeweOfen', '23,3': 'moeweTisch', '24,3': 'moeweTisch', '28,5': 'moeweAcht', '33,3': 'moeweGlocke', '34,7': 'moeweRad',
        '20,11': 'moeweMast', '21,11': 'moeweMast', '20,12': 'moeweMast', '20,13': 'moeweMast', '21,12': 'moeweMast', '21,13': 'moeweMast', '20,14': 'moeweMast', '21,14': 'moeweMast', '19,12': 'moeweKram', '19,14': 'moeweKram', '14,14': 'moeweKram', '12,14': 'moeweKram', '8,14': 'moeweKram', '6,13': 'moeweAnker', '13,9': 'moeweKram', '29,9': 'moeweKram', '29,13': 'moeweKram', '23,14': 'moeweNetz', '24,14': 'moeweNetz' },
      figuren: [
        { id: 'moewe_pitt', x: 12, y: 13, look: 'moewepitt', dir: 3, sicht: 4, name: 'Schiffsjunge Pitt', kampf: Object.assign({ name: 'Schiffsjunge Pitt' }, kf([['Krakeel', 36], ['Schuppfin', 36]], 1600, 'Willkommen an Bord! Oben ist links, seit wir umgefallen sind. Und ich bin hier der Festmacher!', 'Mir ist schlecht. Das ist hier aber die Regel, nicht die Ausnahme.')) },
        { id: 'moewe_bea', x: 7, y: 9, look: 'moewebea', dir: 0, sicht: 3, name: 'Taucherin Bea Blubb', kampf: Object.assign({ name: 'Taucherin Bea Blubb' }, kf([['Quallux', 36], ['Gleitpelz', 37]], 1640, 'Finger weg von Gerda! Bei halbem Wasser tauche ich hier nämlich gerade. Im Stehen.', 'Blubb. Das heißt: Bitte sehr, pump ruhig. Dann suche ich meine Flosse im Trockenen.')) },
        { id: 'moewe_knut', x: 28, y: 10, look: 'moeweknut', dir: 2, sicht: 5, name: 'Seilmacher Knut', kampf: Object.assign({ name: 'Seilmacher Knut' }, kf([['Dammwerk', 37], ['Spiralon', 37]], 1660, 'Den Knoten am Floß habe ich gemacht. Sieben Stunden. Wehe, du hast ihn angefasst!', 'Verloren. Und der Knoten? Sag es mir nicht. Sag es mir ganz langsam.')) },
        { id: 'moewe_oele', x: 18, y: 4, look: 'moeweoele', dir: 3, sicht: 6, name: 'Maschinistin Öle', kampf: Object.assign({ name: 'Maschinistin Öle' }, kf([['Kneifzang', 37], ['Reißkiefer', 38]], 1700, 'Erna läuft seit vierzig Jahren ohne Pause. Ich seit heute früh. Wir sind beide gereizt!', 'Erna sagt, du darfst. Erna sagt nie etwas. Du musst sie beeindruckt haben.')) },
        { id: 'moewe_lotte', x: 35, y: 4, look: 'lottelenz', dir: 2, fn: 'moeweLotte', name: 'Lotte Lenz' },
      ],
    },
  });
}
