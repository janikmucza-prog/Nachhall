'use strict';
// ===================================================================
// NACHHALL  -  Unterblau, die Glockenhalle in Mittendrin: Karte. Der einzige Raum unter Wasser, in dem man keine eigene Blase hat
// Bauplan: meerKarte in js/05m_unterblau.js. Bild, Regeln, Marianne und das Perlzeichen: js/08q_halle_glocken.js
//
// GLOCKEN sagt, wo was steht. Danach richten sich Regeln, Bild und die Prüfungen (Abschnitt HG in tools/schnelltest.py):
//   haken    hier ist immer Luft, hier kommt man an         glocken  Name: Feld, über dem sie hängt. Man läuft darunter hindurch
//   muscheln die vier Strudelmuscheln. ziel: wohin sie auf eins und auf zwei blasen. '2' heißt weiter zu Muschel 2, 'l' und 'r' sind die Hälften der Großen Glocke
//   atem     so viele Schritte reicht die Luft. Mehr oder weniger: erst nachrechnen, sonst geht das Rätsel nicht auf oder von selbst
// ===================================================================
const GLOCKEN = {
  id: 'halle_glocken', atem: 13, haken: [11, 19], tor: [11, 5],
  glocken: { B: [11, 17], C: [4, 13], D: [16, 13], F: [16, 7], E: [11, 7] },
  muscheln: [{ n: '1', x: 3, y: 17, ziel: ['C', '2'] }, { n: '2', x: 3, y: 8, ziel: ['F', 'l'] }, { n: '3', x: 18, y: 17, ziel: ['D', '4'] }, { n: '4', x: 19, y: 8, ziel: ['', 'r'] }],
  // Welche Glocken voll sind: Man folgt den Blasen von Muschel 1 und Muschel 3 aus. T sind die vier Stellungen, 0 zu, 1 eins, 2 zwei
  voll(T) { const M = GLOCKEN.muscheln, V = new Set(['B']); for (const von of [0, 2]) { let i = von; for (let n = 0; n < 4 && T[i]; n++) { const z = M[i].ziel[T[i] - 1], w = M.findIndex(m => m.n === z); if (w < 0) { if (z) V.add(z); break; } i = w; } } if (V.has('l') && V.has('r')) V.add('E'); return V; },
};
{
  const T = [[11, 20, 'ub_stadt', 41, 17]], [gx, gy] = GLOCKEN.tor;
  meerKarte('halle_glocken', {
    titel: 'Glockenhalle', innen: true, ohneBlase: true, trocken: () => fl('tor_halle_glocken'), musik: 'glocken', blau: 0.07, tore: T, tuer: [[gx, gy]],
    z: [
      '|||||||||||||||||||||||',
      '|||||||||||||||||||||||',
      '|||||||k_______k|||||||',
      '|||||||_________|||||||',
      '|||||||_________|||||||',
      '|||||||||||k|||||||||||',
      '||___||||_____||||___||',
      '||_______|___|_______||',
      '||_k_||__|___|__||_k_||',
      '||___||__||_||__||___||',
      '||||_||_________||_||||',
      '||||_||||_|_|||||__||||',
      '||_____||_|_||___|___||',
      '||_____||_|_||_______||',
      '||_____||_|_||_______||',
      '||||_||||_|_||||_||||||',
      '||_____||_|_||_____||||',
      '||_k______________k__||',
      '||_____||_____||_____||',
      '|||||||||S___k|||||||||',
      '|||||||||||m|||||||||||',
      '|||||||||||||||||||||||',
      '|||||||||||||||||||||||',
    ],
    schilder: { '9,19': 'Dreizehn Schritte. Wer vierzehn sagt, hat gelogen.' },
    items: [{ x: 20, y: 12, item: 'goldsiegel', n: 1, flag: 'i_hg_siegel', text: 'In der Ecke liegt ein Goldsiegel. Jemand wollte es holen und hat dann lieber geatmet.' }],
    taten: { '13,19': 'hgHaken', '7,2': 'hgRegal', '15,2': 'hgSessel', [gx + ',' + gy]: 'hgGitter' },
    // Drei Schüler stehen neben ihrer Glocke, nie darunter. Kreaturen des Meeres, die es noch nicht gibt, setzt js/08q_halle_glocken.js ein
    figuren: [
      { id: 'hg_ebba', x: 2, y: 14, look: 'hg_ebba', dir: 3, name: 'Ebba', kampf: { name: 'Ebba', geld: 1500, team: [['Schlüpf', 42], ['Dammwerk', 43]],
        frage: ['Kurzer Kampf? Du musst dabei auch nichts anfassen.', 'Schön. Wer zuerst blubbert.', 'Auch gut. Ich halte dann weiter die Luft an. Zum Vergnügen.'],
        vor: ['Ich bin Ebba. Ich zähle meine Schritte im Schlaf. Bei dreizehn wache ich auf.', 'Unter der rosa Glocke darf man reden. Dazwischen lohnt es sich nicht.'],
        nach: ['Verloren. Und dabei hatte ich noch vier Schritte Luft.', 'Die Muscheln behalten, wie du sie gedreht hast. Aber nur bis zur letzten Luft.'] } },
      { id: 'hg_hein', x: 20, y: 14, look: 'hg_hein', dir: 2, name: 'Hein', kampf: { name: 'Hein', geld: 1500, team: [['Riffast', 42], ['Tortugar', 43]],
        frage: ['Magst du kämpfen? Marianne sagt, ich soll mehr unter Leute.', 'Oh. Ja? Dann hole ich mal eben Luft.', 'Macht nichts. Ich übe noch das Fragen.'],
        vor: ['Du bist auch zu Fuß da? Die meisten kommen getrieben.', 'Ich bin Hein. Ich drehe hier die Muscheln wieder zu, wenn keiner guckt.'],
        nach: ['Ich habe verloren, und keiner hat geläutet. Nett von allen.', 'Eine Muschel reicht nie bis ganz oben. Man muss die Blasen unterwegs umsteigen lassen.'] } },
      { id: 'hg_antje', x: 20, y: 6, look: 'hg_antje', dir: 2, name: 'Antje', kampf: { name: 'Antje', geld: 1600, team: [['Schlüpf', 43], ['Bleicholm', 44]],
        frage: ['Kampf? Ich flüstere auch.', 'Pssst. Los.', 'Dann nicht. Die Große hört sowieso zu.'],
        vor: ['Leise bitte. Wenn man hier laut ist, ist man es dreimal.', 'Ich bin Antje. Ich lausche, ob die Große etwas sagt. Bis jetzt räuspert sie sich.'],
        nach: ['Dreimal verloren. Einmal ich, zweimal der Hall.', 'Die Große hat zwei Backen. Von jeder Seite muss jemand pusten.'] } },
      { id: 'hg_marianne', x: 11, y: 3, look: 'marianne', dir: 0, name: 'Marianne', fn: 'hgMarianne' },
    ],
  });
}
