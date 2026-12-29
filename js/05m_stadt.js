'use strict';
// ===================================================================
// NACHHALL  -  Unterblau: Karte von Mittendrin, der Stadt am Meeresgrund, und ihre sechs Räume
// Bauplan: meerKarte in js/05m_unterblau.js. Aussehen, Leute und Aufgaben: js/08q_stadt.js. Die Halle steht in js/05m_halle_glocken.js
// ===================================================================
{
  // Türen: [Raum, Kasten des Hauses, Tür x, Größe des Raums]. Der Raum hat seine Matte unten in der Mitte
  const HAUS = [['rasthaus_ub', [14, 11, 19, 15], 16, 'Zur Luft', 15, 11], ['ub_kram', [33, 21, 37, 25], 35, 'Kramladen', 9, 14], ['ub_haus_a', [6, 21, 11, 25], 8, 'Stube A', 12, 10], ['ub_haus_b', [15, 26, 20, 30], 17, 'Stube B', 11, 11], ['ub_haus_c', [42, 24, 47, 28], 44, 'Stube C', 13, 9], ['ub_glocke', [22, 13, 30, 19], 26, 'Große Glocke', 11, 9]];
  const T = [[24, 0, 'ub_wiese', 30, 22], [0, 18, 'ub_tang', 34, 20], [38, 37, 'ub_graben', 14, 1], [41, 16, 'halle_glocken', 11, 19]];
  for (const [id, [x0, y0, x1, y1], t, titel, w, h] of HAUS) {
    const m = w >> 1; T.push([t, y1, id, m, h - 2]); const M = [[m, h - 1, 'ub_stadt', t, y1 + 1]];
    meerKarte(id, { titel, innen: true, trocken: true, musik: 'mittendrin', stil: id === 'rasthaus_ub' ? 'rast' : id === 'ub_kram' ? 'kram' : undefined, tore: M, z: meerKarte.raum(w, h, M), figuren: id === 'rasthaus_ub' ? [{ id: 'heil_ub', x: m, y: 2, look: 'heilerin', dir: 0, fn: 'rasthaus' }] : [] });
  }
  // ---------- Die Stadt: Ringe um die Große Glocke, vier Straßen hinein, die Ränder sind Gärten ----------
  // Häuser: [x0, y0, x1, y1, Tür x oder 0, Bauart, Farbe, zweite Farbe]. Ohne Raum dahinter klopft man an (UB_KLOPF in js/08q_stadt.js)
  const haeuser = [
    [6, 4, 9, 7, 8, 'muschel', 'rosa'], [10, 3, 13, 7, 12, 'glocke', 'patina'], [14, 4, 17, 7, 15, 'amphore', 'ton'], [18, 3, 21, 7, 20, 'helm', 'kupfer'], [27, 3, 29, 7, 28, 'boje', 'rot'], [30, 4, 33, 7, 31, 'buddel', 'glas'], [34, 3, 37, 7, 36, 'igel', 'lila'], [38, 4, 41, 7, 39, 'schnecke', 'creme', 'blau'],
    [2, 11, 5, 14, 4, 'schnecke', 'tuerkis'], [9, 12, 13, 15, 11, 'kajuete', 'tuerkis'], [14, 11, 19, 15, 16, 'liegend', 'ton'], [33, 12, 37, 16, 35, 'helm', 'patina'], [38, 11, 45, 16, 41, 'halle', 'perle'], [22, 13, 30, 19, 26, 'gross'],
    [6, 21, 11, 25, 8, 'boot', 'kupfer'], [14, 21, 18, 24, 16, 'muschel', 'senf'], [15, 26, 20, 30, 17, 'schnecke', 'creme', 'kupfer'], [21, 27, 24, 30, 22, 'buddel', 'blau'], [28, 28, 32, 31, 30, 'amphore', 'tuerkis'], [33, 28, 37, 31, 35, 'kajuete', 'rot'], [33, 21, 37, 25, 35, 'turm', 'lila'], [42, 24, 47, 28, 44, 'truhe', 'rot'],
  ];
  // Was in den Gärten wächst: [Art, Farbe, Wuchs, x, y]. Auf dem Feld steht man nicht, es wird zu k. Art tang ist hoher Tang, Farbe dann die Höhe
  const gewaechs = [['faecher', 'rosa', 5, 5, 9], ['orgel', 'lila', 4, 1, 16], ['tisch', 'tuerkis', 5, 3, 22], ['geweih', 'orange', 5, 2, 24], ['hirn', 'rosa', 1, 43, 22], ['faecher', 'gelb', 5, 47, 20], ['kissen', 'blau', 1, 48, 22], ['orgel', 'orange', 5, 42, 33], ['faecher', 'lila', 5, 31, 34], ['kissen', 'rosa', 5, 19, 33], ['becher', 'tuerkis', 4, 12, 33], ['geweih', 'rosa', 4, 28, 34], ['becher', 'orange', 4, 45, 4], ['tisch', 'rosa', 4, 47, 6], ['orgel', 'gelb', 1, 42, 7], ['kissen', 'tuerkis', 4, 6, 28], ['faecher', 'orange', 1, 23, 33], ['geweih', 'lila', 4, 46, 30],
    ['tang', 96, 0, 2, 16], ['tang', 84, 1, 5, 16], ['tang', 96, 1, 7, 16], ['tang', 60, 1, 5, 20], ['tang', 60, 0, 7, 20], ['tang', 66, 1, 11, 20], ['tang', 66, 0, 1, 23], ['tang', 90, 1, 16, 34], ['tang', 84, 0, 30, 34], ['tang', 90, 1, 48, 27], ['tang', 84, 0, 48, 20], ['kissen', 'lila', 1, 29, 10], ['becher', 'rosa', 1, 16, 10], ['anemone', 'orange', 1, 38, 10], ['anemone', 'rosa', 1, 13, 25], ['kissen', 'gelb', 1, 32, 26], ['geweih', 'tuerkis', 1, 20, 25], ['becher', 'lila', 1, 47, 23], ['anemone', 'gelb', 2, 25, 30]];
  const k = meerKarte('ub_stadt', { titel: 'Mittendrin', bio: 'ub_stadt', musik: 'mittendrin', blau: 0.12, tore: T, steig: [46, 8], haeuser, gewaechs,
    glueh: [[22, 22, 120], [30, 22, 120], [26, 20, 150], [12, 18, 90], [40, 18, 100], [24, 8, 90], [38, 9, 80], [12, 9, 80], [26, 31, 90], [40, 28, 80], [47, 13, 70], [7, 28, 70]],
    items: [{ x: 14, y: 2, item: 'superbeere', n: 2, flag: 'ub_st1' }, { x: 47, y: 31, item: 'goldsiegel', n: 1, flag: 'ub_st2' }],
    schilder: { '26,2': 'MITTENDRIN. Tag. Du hast Glück, es ist Suppe da.', '2,20': 'Zum Tangwald. Wer flüstert, kommt schneller durch.', '45,19': 'GLOCKENHALLE. Bitte leise eintreten. Laut wird es von allein.', '48,9': 'Nach oben. Bitte Mund zu.' },
    z: [
      '#######################===##########################',
      '#######################===##########################',
      '##############::::,,,::===S:::###########:##########',
      '#########:RRRR::::RRRRk===:RRR::::RRRR:::,,,########',
      '######RRRRRRRRRRRRRRRR:===:RRRRRRRRRRRRRRR:::#######',
      '#####:RRRRRRRRRRRRRRRRk===:RRRRRRRRRRRRRRR::::######',
      '####::RRRRRRRRRRRRRRRR:===:RRRRRRRRRRRRRRR:::::#####',
      '####::WWWWWWWWWWWWWWWW:===kWWWWWWWWWWWWWWW:k::::####',
      '####::::::==============================::::::::####',
      '###:::::===================================k=:=:S###',
      '###::::==:k::::k,,,k==:#######:==k:k::::k:::kkk=:###',
      '##RRRR:=::::::RRRRRR==:#######:==:::::RRRRRRRR:==:##',
      '#:RRRR==:RRRRRRRRRRR==::#####::==RRRRRRRRRRRRR:==::#',
      '#:RRRR==:RRRRRRRRRRR==RRRRRRRRR==RRRRRRRRRRRRR:==::#',
      '#:WWWW==:RRRRRRRRRRR==RRRRRRRRR==RRRRRRRRRRRRR:==::#',
      '#:::::==:WWWWWWWDWWW==RRRRRRRRR==RRRRRRRRRRRRR:==::#',
      '#:======k::::k::::k:==RRRRRRRRR==WWWWWWWWDWWWW:==::#',
      '======================RRRRRRRRR==================::#',
      '======================RRRRRRRRR=================::##',
      '======================WWWWDWWWW===========:::S::::##',
      '##S:k::::k::k=:::::k:===========:k:::::===k:::::::##',
      '##::::RRRRRR==RRRRR:==========kk=RRRRR:===:::k:,,:##',
      '##:,,:RRRRRR==RRRRRkk=kk=========RRRRR:===:,,::,,###',
      '#:,,,,RRRRRR==RRRRR==============RRRRR:===:::::::###',
      '#:,,,,RRRRRR==WWWWW:=========kk==RRRRR:===RRRRRR:###',
      '#:::::WWDWWW========:===========:WWDWW:===RRRRRR:###',
      '#:,,::::=:::==:RRRRRR:::k=================RRRRRR:###',
      '##,,::::=:k:==:RRRRRRRRRR===k:::::::::k===RRRRRR::##',
      '###:k:::=:::==:RRRRRRRRRR===RRRRRRRRRR:===WWDWWW::##',
      '###:::::=:::==:RRRRRRRRRR===RRRRRRRRRR:========::###',
      '####::::===:==kWWDWWWWWWW===RRRRRRRRRR:========:####',
      '#####:::::=====::::::::::===WWWWWWWWWW:==k::::#:####',
      '#######:::::::===================:::====::::,#######',
      '########::::::::::::::::::::============::::########',
      '##########:::,,,,,:::::,,,:::,,,::::k===:::#########',
      '###########:::,,####::,,,,,::######::===:###########',
      '########################,,:##########===############',
      '#####################################===############',
    ] });
  for (const [, , , x, y] of gewaechs) if (':,'.includes(k.z[y][x])) k.z[y][x] = 'k'; else throw new Error('Gewächs auf ' + x + ',' + y + k.z[y][x]);
}
