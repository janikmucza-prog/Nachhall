'use strict';
// ===================================================================
// NACHHALL  -  Karten: Stadt und Dorf des Aschenlands
// PLATZHALTER: Hammerglut und Rußheim sind hier nur zwei kleine Felder mit den richtigen Toren. Die echte Stadt und das echte Dorf ersetzen sie.
// Was bleiben muss: titel, region, die Kennungen hammerglut und russheim und die beiden Marken je Ort (α oben, β unten).
// hammerglut: α oben -> Glutpass, β unten -> Lavafurt.   russheim: α oben -> Schwefelweg, β unten -> Aschenstrand.
// ===================================================================
Object.assign(GEBIETE_MEHR, {
  hammerglut: { titel: 'Hammerglut', region: 'asche', musik: 'stadt', landung: [10, 7], z: [      // PLATZHALTER
    '############α#######',
    '############=#######',
    '####..######=#####.#',
    '###.....##..==....##',
    '##..*....:::=:...###',
    '##......:::::::...##',
    '##.....::::::::...##',
    '###..S.::::::::..*##',
    '##.....::::::::...##',
    '##......:::::::..###',
    '###..*...::=::...###',
    '####......==.....###',
    '#####...##=####.####',
    '##########β#########'],
    schildtext: ['Hammerglut wird gerade ausgepackt. Bitte noch einen Moment.'], marken: { α: { an: 'glutpass', marke: 'α' }, β: { an: 'lavafurt', marke: 'α' } } },
  russheim: { titel: 'Rußheim', region: 'asche', musik: 'dorf', landung: [9, 7], z: [      // PLATZHALTER
    '#########α##########',
    '#########=##########',
    '######..#=####..####',
    '####....==.......###',
    '###..*...=...S....##',
    '##......====......##',
    '##....========..*.##',
    '###...========....##',
    '##.....======.....##',
    '##..*...====....####',
    '####....==.....#####',
    '#####..==...########',
    '######=#############',
    '######β#############'],
    schildtext: ['Rußheim. Die Häuser kommen noch. Sie sind zu Fuß unterwegs.'], marken: { α: { an: 'schwefelweg', marke: 'α' }, β: { an: 'aschenstrand', marke: 'α' } } },
});
