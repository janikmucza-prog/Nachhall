'use strict';
// ===================================================================
// NACHHALL  -  Der Nesthof: Karte des Hofs und Hennas Stube
// Der Hof liegt rechts vom Lerchenweg, mitten im Korn, in einem uralten Nest. Der Rand des Hofs ist sein Geflecht.
// Wird nach js/05d_gebiete.js geladen und hängt sich darum selbst ein, so wie js/05e_hallen.js. Aussehen, Eier und Leute: js/08o_eier.js
// ===================================================================
{
  Object.assign(LOOK, { nest_henna: { haar: '#c25a2a', hemd: '#8c4a3a', hose: '#5a4630', lang: true, hut: '#f0dca8' }, nest_dotti: { haar: '#f2c23a', hemd: '#fbf4e2', hose: '#d8792a', lang: true } });
  const KARTE = {
    nesthof: { titel: 'Nesthof', region: 'heide', musik: 'heide', z: [
      '#############################',
      '#############################',
      '#############kkk#############',
      '#########..kkkkkk...#########',
      '#######..*.kkkkkk.....#######',
      '######.....kk1kkk.kkkk.######',
      '#####..kk...==.........*#####',
      '####..*.....=============####',
      '###.k.......=.........*.==###',
      '###...kk....=...kkkkkk...=###',
      '###S........=..k......k..=###',
      '==============.k......k..=###',
      '###...*.....=..k......k..=###',
      '###..kkkkk..=..k......k..=###',
      '####k.....k.=...kkkkkk..==###',
      '####k.......==...=====.==####',
      '#####k2...k..====.....==#####',
      '######kkkk..k...=======######',
      '########..k.*...k..k.########',
      '############.....############',
      '#############################',
      '#############################'],
      figuren: [
        { id: 'henna', x: 14, y: 8, look: 'nest_henna', dir: 2, fn: 'nestHenna', name: 'Henna' },
        { id: 'nest_dotti', x: 11, y: 12, look: 'nest_dotti', dir: 0, name: 'Dotti', text: ['Ich lerne hier. Bisher habe ich gelernt, wo man nicht hintritt.'] }],
      schilder: { '3,10': 'NESTHOF. Eier werden hier nicht verkauft. Eier werden hier auch nicht erklärt.' },
      items: [{ x: 6, y: 16, item: 'goldsiegel', n: 1, flag: 'fund_nesthof2', text: 'Ganz unten im Stroh steckt ein Goldsiegel. Wer hier geschlafen hat, hatte es weich und wusste es nicht.', unter: '.' }],
      tueren: [[13, 5, 'nesthof_stube', 7, 7]] },
    nesthof_stube: { titel: 'Hennas Stube', innen: true, musik: 'dorf', z: [
      '|||||||||||||||',
      '|||||||||||||||',
      '|||kkkkkkkkk|||',
      '||___________||',
      '||_________kk||',
      '||k_________k||',
      '|||_________|||',
      '||||_______||||',
      '|||||||m|||||||',
      '|||||||||||||||'],
      figuren: [], schilder: {}, items: [], tueren: [] },
  };
  for (const id in KARTE) {
    const k = KARTE[id], z = k.z.map(r => r.split('')); k.id = id; k.h = z.length; k.w = z[0].length; k.z = z; k.tore = []; k.extras = []; k.marke = {}; k.taten = {};
    if (z.some(r => r.length !== k.w)) throw new Error('Zeilen ungleich lang in ' + id);
    z.forEach((r, y) => r.forEach((c, x) => { if (c === '1') r[x] = '='; else if (c === '2') r[x] = 'T'; else if (c === 'm') k.tore.push([x, y, 'nesthof', 13, 6]); }));
    for (const t of k.tueren) k.tore.push(t); KARTEN[id] = k;
  }
  // Wer auf ein Nest, die Leine oder den Zaun schaut, bekommt einen Satz. Die Ereignisse stehen in js/08o_eier.js
  const tat = (id, name, ...F) => { for (const p of F) KARTEN[id].taten[p] = name; };
  tat('nesthof', 'nestPaar', '18,14', '19,14'); tat('nesthof', 'nestLeine', '18,5', '19,5', '20,5', '21,5'); tat('nesthof', 'nestBank', '7,6', '8,6'); tat('nesthof', 'nestHuhn', '6,9', '7,9');
  tat('nesthof', 'nestRiese', '5,13', '6,13', '7,13', '8,13', '9,13', '4,14', '10,14', '4,15', '5,16', '10,16', '6,17', '7,17', '8,17', '9,17'); tat('nesthof', 'nestKlein', '4,8', '12,17', '10,18', '16,18', '19,18');
  for (let x = 16; x < 22; x++) tat('nesthof', 'nestZaun', x + ',9', ...(x < 18 || x > 19 ? [x + ',14'] : [])); for (let y = 10; y < 14; y++) tat('nesthof', 'nestZaun', '15,' + y, '22,' + y);
  tat('nesthof_stube', 'nestSchalen', '5,2', '6,2', '7,2', '8,2', '9,2'); tat('nesthof_stube', 'nestOfen', '3,2', '4,2'); tat('nesthof_stube', 'nestBuch', '10,2', '11,2'); tat('nesthof_stube', 'nestTisch', '11,4', '12,4', '12,5'); tat('nesthof_stube', 'nestKorb', '2,5');
  // Das Tor: am rechten Rand des Lerchenwegs, gegenüber von Till. Darüber ein Stück Zaun statt Korn, sonst verschwindet man dahinter bis zum Gürtel
  const L = KARTEN.lerchenweg, zeile = 21; for (let x = 26; x < 30; x++) L.z[zeile][x] = '='; L.z[zeile - 1][28] = L.z[zeile - 1][29] = 'F'; L.tore.push([29, zeile, 'nesthof', 1, 11]); L.z[22][27] = 'S'; L.schilder['27,22'] = 'Rechts: NESTHOF. Bitte leise. Manche hier haben noch nie etwas gehört.';
  KARTEN.nesthof.tore.push([0, 11, 'lerchenweg', 28, zeile]);
}
