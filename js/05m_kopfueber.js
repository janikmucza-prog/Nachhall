'use strict';
// ===================================================================
// NACHHALL  -  Unterblau: Karten des Schiffs Kopfüber mit seinen drei Decks, des Schummergrabens und des Atemgrunds
// Bauplan: meerKarte in js/05m_unterblau.js. Aussehen und Ereignisse: js/08q_kopfueber.js
// ===================================================================
{
  { const T = [[0, 15, 'ub_wiese', 44, 10], [20, 18, 'ub_deck1', 4, 14]];      // das Leck ist eine Tür, D
    meerKarte('ub_schiff', { titel: 'Kopfüber', bio: 'ub_schiff', musik: 'zugabe', blau: 0.16, tore: T, steig: [30, 6], z: meerKarte.leer(38, 28, T, [[20, 18, 20, 18, 20]]) }); }
  { const T = [[4, 15, 'ub_schiff', 20, 19], [27, 0, 'ub_deck2', 14, 20]];
    meerKarte('ub_deck1', { titel: 'Kielgang', innen: true, musik: 'zugabe', blau: 0.16, tore: T, z: meerKarte.raum(30, 16, T) }); }
  { const T = [[14, 21, 'ub_deck1', 27, 1], [3, 0, 'ub_deck3', 9, 11]];
    meerKarte('ub_deck2', { titel: 'Tanzsaal', innen: true, musik: 'zugabe', blau: 0.16, tore: T, z: meerKarte.raum(28, 22, T) }); }
  { const T = [[9, 12, 'ub_deck2', 3, 1]];
    meerKarte('ub_deck3', { titel: 'Steuerhaus', innen: true, musik: 'zugabe', blau: 0.16, tore: T, z: meerKarte.raum(18, 13, T), taten: { '16,6': 'ubFenster' } }); }
  { const T = [[14, 0, 'ub_stadt', 38, 36], [16, 43, 'ub_grund', 20, 1]];
    meerKarte('ub_graben', { titel: 'Schummergraben', bio: 'ub_tief', musik: 'tiefe', blau: 0.34, dunkelheit: 1, stumm: 1, tore: T, z: meerKarte.leer(30, 44, T) }); }
  { const T = [[20, 0, 'ub_graben', 16, 42]];
    meerKarte('ub_grund', { titel: 'Atemgrund', bio: 'ub_tief', musik: 'tiefe', blau: 0.24, tore: T, z: meerKarte.leer(34, 26, T) }); }
}
