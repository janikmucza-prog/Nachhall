'use strict';
// ===================================================================
// NACHHALL  -  Karten: Stadt und Dorf der Goldheide
// PLATZHALTER: kleine Felder mit allen Toren, damit das Land rundherum schon begehbar ist.
// Wer Stadt und Dorf baut, ersetzt beide Karten ganz und behaelt nur die Marken der Tore (siehe unten).
//   strohweiler: α oben links -> mohnfelder, β oben rechts -> windallee, γ unten -> lerchenweg
//   grosswinden: α oben -> alterkanal, β unten -> mohnfelder
// ===================================================================
Object.assign(GEBIETE_MEHR, {
  strohweiler: { titel: 'Strohweiler', region: 'heide', musik: 'dorf', z: [
    '####α##########β####', '####=##########=####', '####=##########=####', '####=####......=####',
    '####=##.......==.###', '####===......==..###', '##....==...=S=....##', '#......=====......##',
    '#........==.......##', '##........=.......##', '###.......=......###', '##########=##.######',
    '##########=#########', '##########γ#########'],      // PLATZHALTER
    marken: { α: { an: 'mohnfelder', marke: 'α' }, β: { an: 'windallee', marke: 'α' }, γ: { an: 'lerchenweg', marke: 'β' } },
    schildtext: ['STROHWEILER. Links zu den Mohnfeldern, rechts zur Windallee, hinunter zum Lerchenweg.'] },
  grosswinden: { titel: 'Großwinden', region: 'heide', musik: 'dorf', z: [
    '########α#################', '########=#################', '########=....#############', '######..=.......##########',
    '#####...=.........########', '#####...==.........#######', '#####....==.......~~.#####', '#####.....=........~..####',
    '####......==.....S.....###', '####.......=..........####', '#####......=........######', '######.....=...###########',
    '###########=##############', '###########β##############'],      // PLATZHALTER
    marken: { α: { an: 'alterkanal', marke: 'β' }, β: { an: 'mohnfelder', marke: 'β' } },
    schildtext: ['GROSSWINDEN. Norden: Alter Kanal. Süden: Mohnfelder.'] },
});
