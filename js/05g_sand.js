'use strict';
// ===================================================================
// NACHHALL  -  Karten: Stadt und Dorf des Flimmersands
// PLATZHALTER. Zwei kleine Plaetze, damit das Wegenetz schon haengt. Die echte Stadt und das echte Dorf ersetzen sie.
// Tore, die bleiben muessen (Marken und Ziele):
//   siebenbrunn: γ unten (Entwurf x 14) fuehrt zum duenenweg, Marke α dort.      δ oben (Entwurf x 25) fuehrt zur flimmerebene, Marke α dort.
//   tausendtor:  α unten (Entwurf x 22) fuehrt zur flimmerebene, Marke γ dort.   β oben (Entwurf x 36) fuehrt zur glaswueste, Marke α dort.
// ===================================================================
Object.assign(GEBIETE_MEHR, {
  // PLATZHALTER
  siebenbrunn: { titel: 'Siebenbrunn', region: 'sand', musik: 'sand', marken: { γ: { an: 'duenenweg', marke: 'α' }, δ: { an: 'flimmerebene', marke: 'α' } }, z: [
    '##############δ#####',
    '#####..#####..=..###',
    '###......u....=...##',
    '##...*........=....#',
    '##.....====.===..^.#',
    '#..~~~..===...*....#',
    '#.~~~~~.===........#',
    '#.~~~~~..==....u..##',
    '##.~~~...==........#',
    '##......==....,,...#',
    '###...===....,,,,.##',
    '###...=......,,..###',
    '#####.=....u..######',
    '######γ#############'] },
  // PLATZHALTER
  tausendtor: { titel: 'Tausendtor', region: 'sand', bio: 'sandstadt', musik: 'stadt', marken: { α: { an: 'flimmerebene', marke: 'γ' }, β: { an: 'glaswueste', marke: 'α' } }, z: [
    '############β#######',
    '######......=....###',
    '####........=.....##',
    '###...*.....==....##',
    '##...........::::..#',
    '##.u......::::w::..#',
    '##.....:::::::::...#',
    '#.....=:::::::::..##',
    '#....==::::::......#',
    '##...=.......*....##',
    '##...=...........###',
    '###..=....u.....####',
    '#####=....##########',
    '#####α##############'] },
});
