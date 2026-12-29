'use strict';
// ===================================================================
// NACHHALL  -  Der Park: Karten für Lugsand und Glutgarten, zwei Zonen am Wartplatz.
// Aussehen und Spielregel stehen in js/08p_park_glut.js, angemeldet wird mit parkKarten (js/05k_schonung.js), die Tore zum Platz stehen fest.
// ===================================================================
{
  // [Name, von, bis, Gewicht, wann, Lieblingsbeere, frisst auch, was, Eigenart]. was: n = kommt übers Wasser, s = selten, u = ganz selten, nur am Lockstein und nur zur Lieblingsbeere. Eigenart: scheu, ohr, ruhe, neu.
  // Neue Arten kommen als weitere Zeile dazu, mehr ist nicht nötig
  const ARTEN = {
    pk_wueste: [
      ['Dünenstich', 32, 34, 4, 'immer', 'tomate', 'ohne pilz', '', 'neu'],
      ['Gürtelpanz', 32, 34, 4, 'tag', 'moehre', 'kohl minze', '', 'ruhe'],
      ['Panzwurm', 32, 34, 3, 'immer', 'kuerbis', 'bohne salat', '', 'neu'],
      ['Grabbax', 33, 35, 3, 'immer', 'radieschen', 'moehre melone', '', 'scheu'],
      ['Nagbold', 32, 34, 3, 'tag', 'bohne', 'kamille tomate', '', 'scheu'],
      ['Grottzang', 33, 35, 2, 'immer', 'kohl', 'radieschen kuerbis', '', 'ruhe'],
      ['Spinnax', 32, 34, 3, 'nacht', 'pilz', 'minze kohl', '', 'ohr'],
      ['Klapperzahn', 34, 36, 2, 'nacht', 'minze', 'kamille melone', '', 'ohr'],
      ['Sphinxa', 37, 37, 1, 'immer', 'kamille', '', 'u', 'ruhe'],
      ['Lugaus', 34, 37, 1, 'immer', 'melone', 'salat minze', '', 'neu'],
    ],
    pk_vulkan: [
      ['Brandemse', 38, 40, 4, 'immer', 'radieschen', 'ohne moehre', '', 'neu'],
      ['Schmelzpanz', 38, 40, 4, 'immer', 'kuerbis', 'kohl bohne', '', 'neu'],
      ['Glutrute', 38, 40, 3, 'immer', 'kamille', 'minze salat', '', 'ohr'],
      ['Lavamol', 39, 41, 3, 'tag', 'kohl', 'pilz melone', '', 'ruhe'],
      ['Wutglut', 40, 42, 2, 'immer', 'tomate', 'radieschen bohne', '', 'ruhe'],
      ['Lodrian', 38, 41, 2, 'tag', 'minze', 'salat kuerbis', '', 'scheu'],
      ['Glutmolch', 39, 41, 3, 'nacht', 'pilz', 'tomate minze', '', 'ohr'],
      ['Irrwisch', 38, 40, 3, 'nacht', 'salat', 'melone kamille', '', 'scheu'],
      ['Kratergroll', 42, 42, 1, 'immer', 'melone', '', 'u', 'ruhe'],
      ['Öfchen', 40, 42, 1, 'immer', 'bohne', 'pilz kohl', '', 'ruhe'],
    ],
  };
  // Das Gras steht als Komma im Raster, k.wiese liest es daraus. So kann niemand eine der beiden Listen vergessen
  const gras = (z) => z.flatMap((r, y) => [...r].flatMap((c, x) => c === ',' ? [x + ',' + y] : [])).join(' ');
  const fund = (x, y, item, n, nr, text) => ({ x, y, item, n, flag: 'fund_pk_glut' + nr, text }), wer = (id, name, x, y, dir) => ({ id, name, x, y, dir, look: id, fn: 'sgBesucher' });
  const LUGSAND = [
    '########################=#########################',
    '########################:#########################',
    '#####################..S:...######################',
    '###################.....:.....,.........##...#####',
    '###....##...,,,.##..n.:::..A.^,,...........::..###',
    '###T.......,,,,,.....::.......,....,,,...:::....##',
    '##..........,,,.::::::............,,,,,...:...,.##',
    '###.,,,,,....::::...........###.....,,.......,,,##',
    '###.,,,,,,..::.......,,,....##...............,,###',
    '####.,,,...:..A,,....,,,,.................:...,,##',
    '#####.........,,,.##.,,,......####........::..,.##',
    '####..........,,######....,..######.....::q:....##',
    '####.......:...,######..,,,,,######....::::.....##',
    '###........::...######..,,,,,,###A..:..:........##',
    '###.......:q:.....##,,...,,,,...,,,::...........##',
    '##........::.......,,,,.........,,::............##',
    '##.........:.......,,,,.........,::..........,,,##',
    '###.................,,........::::...........,####',
    '###.............###..............###.,,,,.########',
    '####.,.....:....###.........:....##..,,,,..#######',
    '####,,,,...::::............::..........####.######',
    '###,,,,,......::........:::q:.......^..^###...####',
    '###..,,...,,,..::::::.....::.....n...........^.^##',
    '###.......,,,,.................,,...............##',
    '###.....^....###.A,,,,........,,,,.....,,,,.....##',
    '###......T..####..,,,,........,,,,....,,,,,,....##',
    '####...............,,,.................,,,,,...T##',
    '#####........#........#############............###',
    '##################################################',
    '##################################################'];
  const GLUTGARTEN = [
    '####################=###################',
    '####################=###################',
    '#################..S=...################',
    '#################...=..A################',
    '###############...====..n.##############',
    '#############....==.,==...##############',
    '###########.###===.,,.==..###,.#########',
    '##########..###=.=.,,,,========.########',
    '#########..====..=..,,..^.,,,,=.,#######',
    '#######...==.,,..=A...^^^^^,,,,...######',
    '#######...=,,,,,.=...^^^^^^^^...^.,#####',
    '######...==..,...=...^^....^^.......####',
    '#####..^.=.......=.........^^^......####',
    '#####........,,.............^^^.....####',
    '#####.......,,,,.^.,,........^^^^^^#####',
    '#######.....,,,,...,,,........^^^^^#####',
    '#######......,,,,,,,,,,..^........^#####',
    '###^##^^^^^...^^.,,,,,,,..............##',
    '###^^^^^^^^^^^^^^.,,,,,,..,...q...,...##',
    '##.........^^^....,,,,,,,,,,....,,,...##',
    '##..T..,,,......q.,,,..,,,,,,..,^^,,T.##',
    '##.....,,,,.......,,,,..,,,,...,^^,,..##',
    '###....,,,,...^..,,,,...,....A.,^^,,..##',
    '###....,,,.......,........^....^^^,,..##',
    '###..^^^..........^..^.........^^.,,,,##',
    '####^^^^^^^.....^^^..^^....^..^^^.,,,###',
    '####^^..^^^^^^^^^^^..^^^.....^^^...,,###',
    '####,,,...^^^^^^^.....^^^^..^^^....,,###',
    '####.,,,,...^..........^^^^^^^^......###',
    '#####.,.......,,..^..,,,.^^^^.....^.####',
    '######,......,,,,...,,,......,,,....####',
    '#######..^...,,,,,.,,,,.^....,,,,,######',
    '########......,,,...,,......,,,,,#######',
    '#########...A...n.............,.########',
    '##########..####.....q......##,#########',
    '###########..##........,,...############',
    '############..........,,,....###########',
    '#################...T...,###############',
    '########################################',
    '########################################'];
  parkKarten({
    // Tor bei (24, 0), Ankunft (24, 1). Beides ist mit dem Wartplatz verabredet und bleibt, wo es ist
    // kessel: [Mitte x, y, halbe Breite, halbe Höhe], lug: Lugstellen je Kessel, gross: [Bild, x, y, Versatz]. Gemalt und gespielt wird das in js/08p_park_glut.js
    pk_wueste: { titel: 'Lugsand', bio: 'pk_wueste', musik: 'sg_wald', sgHoechst: 45, z: LUGSAND, wiese: gras(LUGSAND),
      kessel: [[10,15,6.6,5.3],[26,20,6.8,5.3],[41,12,6.4,5.2]], lug: [[[6,13],[7,17],[9,11],[14,17],[15,13],[10,18]],[[21,18],[24,16],[29,16],[31,20],[29,24],[23,23]],[[37,10],[40,8],[45,9],[45,14],[41,15],[37,15]]],
      gross: [['schirm', 29, 4], ['bogen', 37.5, 21], ['brunnen', 8, 24], ['ohren', 46, 22]], leer: '29,4 36,21 39,21 8,24 45,22 47,22',
      tore: [[24, 0, 'sg_platz', 33, 32]], stellen: [[11, 14], [27, 21], [42, 11]], taten: { '29,4': 'pkSchirm', '20,4': 'sgBank', '33,22': 'sgBank', '8,24': 'pkBrunnen', '45,22': 'pkOhren', '47,22': 'pkOhren', '36,21': 'pkBogen', '39,21': 'pkBogen' },
      schilder: { '23,2': 'Lugsand. Bitte nicht im Takt.' },
      items: [fund(3, 5, 'ernte_melone', 2, 1, 'Zwei Dunbeeren im Schatten einer sehr kleinen Düne. Der Schatten ist schon weitergezogen. Sie warten auf ihn.'), fund(47, 26, 'goldsiegel', 1, 2, 'Ein Goldsiegel, halb im Sand. Es schaut heraus, ob jemand da ist.'), fund(9, 25, 'heiltee', 2, 3, 'Zwei Becher Tee am Brunnen ohne Brunnen. Irgendwo muss man ja anfangen.')],
      figuren: [wer('pk_yusra', 'Yusra', 25, 3, 0), wer('pk_zeno', 'Zeno', 35, 21, 0)] },
    // Tor bei (20, 0), Ankunft (20, 1). Beides ist mit dem Wartplatz verabredet und bleibt, wo es ist
    // glut: vier Stellen, an denen man sich eine Glut nimmt, schale: [x, y, groß], dampf: Löcher, die im Takt pusten. Was davon ein ^ im Raster ist, malt js/08p_park_glut.js selbst, alle anderen ^ sind erstarrte Lava
    pk_vulkan: { titel: 'Glutgarten', bio: 'pk_vulkan', musik: 'sg_wald', sgHoechst: 48, z: GLUTGARTEN, wiese: gras(GLUTGARTEN),
      glut: [[7,12],[32,10],[34,29],[9,31]], schale: [[17,14,0],[18,29,0],[24,31,0],[25,16,1],[14,22,1],[26,23,1],[24,8,0]], dampf: [[13,12],[24,6],[36,18],[5,21],[12,29],[31,28],[22,21],[20,27],[17,10]], gross: [['rost', 27, 25]], leer: '7,12 32,10 34,29 9,31 17,14 18,29 24,31 25,16 14,22 26,23 24,8 27,25',
      tore: [[20, 0, 'sg_platz', 11, 32]], stellen: [[16, 20], [30, 18], [21, 34]], taten: { '7,12': 'pkGlut', '32,10': 'pkGlut', '34,29': 'pkGlut', '9,31': 'pkGlut', '17,14': 'pkSchale', '18,29': 'pkSchale', '24,31': 'pkSchale', '25,16': 'pkSchale', '14,22': 'pkSchale', '26,23': 'pkSchale', '24,8': 'pkSchale', '27,25': 'pkRost', '24,4': 'sgBank', '16,33': 'sgBank' },
      schilder: { '19,2': 'Glutgarten. Bitte zurückbringen, was warm ist.' },
      items: [fund(4, 20, 'ernte_tomate', 2, 4, 'Zwei Beeren auf einem warmen Stein. Sie sind schon fast Suppe und sehr zufrieden damit.'), fund(36, 20, 'silbersiegel', 1, 5, 'Ein Silbersiegel in der Asche. Jemand hat es warm gehalten und dann vergessen, für wen.'), fund(20, 37, 'starksud', 1, 6, 'Eine Flasche Sud, bis zum Hals eingegraben. Sie ist genau richtig warm. Das war Absicht.')],
      figuren: [wer('pk_brunhild', 'Brunhild', 21, 3, 0), Object.assign(wer('pk_fanni', 'Fanni', 26, 25, 0), { fn: 'pkFanni' })] },
  }, ARTEN);
}
