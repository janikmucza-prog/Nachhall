'use strict';
// ===================================================================
// NACHHALL  -  Karten: Stadt und Dorf des Frostkamms
// PLATZHALTER. Zwei kleine Plaetze, damit das Wegenetz schon haengt. Die echte Stadt und das echte Dorf ersetzen sie.
// Tore, die bleiben muessen (Marken und Ziele):
//   daunendorf: α unten (Entwurf x 13 und 14, y 31) fuehrt zum schneepass, Marke β dort.      β oben (Entwurf x 20 und 21, y 0) fuehrt zum eisspiegel, Marke α dort.
//   hohenfrost: α unten (Entwurf x 27 bis 30, y 45) fuehrt zum eisspiegel, Marke β dort.      β oben (Entwurf x 12 und 13, y 0) fuehrt zum lawinenhang, Marke α dort.
// ===================================================================
Object.assign(GEBIETE_MEHR, {
  // PLATZHALTER
  daunendorf: { titel: 'Daunendorf', region: 'frost', musik: 'dorf', landung: [10, 7], marken: { α: { an: 'schneepass', marke: 'β' }, β: { an: 'eisspiegel', marke: 'α' } }, z: [
    '#############β######', '#####..#####.=.#####', '####....u...==..####', '###........==....###', '##..*....===......##', '##.....===....u...##', '##...===..........##',
    '###..=......*....###', '###..==...........##', '##....==....u....###', '###....=........####', '#####..=...#########', '######.=.###########', '#######α############'] },
  // PLATZHALTER
  hohenfrost: { titel: 'Hohenfrost', region: 'frost', bio: 'froststadt', musik: 'stadt', landung: [10, 6], marken: { α: { an: 'eisspiegel', marke: 'β' }, β: { an: 'lawinenhang', marke: 'α' } }, z: [
    '#####β##############', '####.=.#############', '####.==....####..###', '###...=......u....##', '##....==..........##', '##.....:::::......##', '##....:::::::....###',
    '###...:::::::==..###', '###....:::::..=...##', '##.u..........==..##', '##.............=.###', '####....u......=####', '#########....#.=.###', '###############α####'] },
});
