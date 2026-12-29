'use strict';
// ===================================================================
// NACHHALL  -  Unterblau: Karte von Mittendrin, der Stadt am Meeresgrund, und ihre sechs Räume
// Bauplan: meerKarte in js/05m_unterblau.js. Aussehen, Leute und Aufgaben: js/08q_stadt.js. Die Halle steht in js/05m_halle_glocken.js
// ===================================================================
{
  const tier = (...N) => (typeof WESEN_NAME === 'undefined' ? N[0] : N.find(n => WESEN_NAME[n])) || 'Klappschal';      // die neuen Arten kommen aus js/04d_meerwesen.js
  // Die sechs Räume. Tür ist das Feld D oder W des Hauses in der Stadt, die Matte liegt unten in der Mitte. c ist eine Theke, k sind Dinge, gemalt wird in js/08q_stadt_innen.js
  const RAEUME = [
    ['rasthaus_ub', 16, 15, 'Zur Luft', [      // eine liegende Amphore, der Hals zeigt nach rechts
      '|||||||||||||||', '||||k____k|||||', '||k__ccc__k||||', '|kk_______k||||', '|kk_________k||', '|____kk______k|', '|kk__kk______k|', '|kk_________k||', '||________k||||', '||k______||||||', '|||||||m|||||||'],
      [{ id: 'heil_ub', x: 6, y: 1, look: 'ub_loreley', dir: 0, fn: 'rasthaus', name: 'Loreley' }, { id: 'ub_rh_gast', x: 7, y: 6, wesen: tier('Kräusel', 'Paddel'), dir: 2, text: ['Es hat einen eigenen Stuhl, einen eigenen Löffel und eine eigene Meinung zur Suppe.'] }], { stil: 'rast' }],
    ['ub_kram', 35, 25, 'Kramladen', [      // eine Turmschnecke: drei Windungen, jede enger
      '|||||||||', '|||||||||', '|||___|||', '||k___k||', '||k___k||', '||k___k||', '||__k__||', '||k___k||', '|k_____k|', '|k_ccc_k|', '|k_____k|', '|k_____k|', '||_____||', '||||m||||'],
      [{ id: 'ub_krabbert', x: 4, y: 8, look: 'ub_krabbert', dir: 0, name: 'Krabbert', fn: 'kraemer', laden: ['silbersiegel', 'goldsiegel', 'heiltee', 'kraeutersud', 'starksud', 'klartee', 'weckwurz'], text: 'Siegel, Tee und Sud. Bitte den Bauch einziehen, der Laden ist neun Schritte lang und einen halben breit.', tschuess: 'Komm wieder. Rückwärts geht es am besten hinaus.' }, { id: 'ub_prustel', x: 4, y: 2, wesen: tier('Prustel', 'Glubsch'), dir: 0, fn: 'ubPrustel' }], { stil: 'kram' }],
    ['ub_haus_a', 8, 25, 'Bente und Silja', [      // ein umgedrehtes Boot
      '||||||||||||', '||||||||||||', '|||kk_kkk|||', '||kk_____k||', '|kk_______k|', '|___kk_____|', '||__kk____||', '||k______k||', '||||____||||', '||||||m|||||'],
      [{ id: 'ub_bente', x: 6, y: 4, look: 'ub_bente', dir: 0, name: 'Bente', text: ['Pscht. Ich zähle, wer heute schon da war. Neunzehn Rüdigers.', 'Mama ist mit der Leiter unterwegs. Sie macht das Dunkel gemütlich.'] }, { id: 'ub_ha_w', x: 7, y: 6, wesen: tier('Blubbel', 'Wabbel'), dir: 2, text: ['Es sitzt auf seinem Stuhl und pustet Blasen in die Schale zurück. Eine nach der anderen. Es hat Zeit.'] }]],
    ['ub_haus_b', 17, 30, 'Onnos Kringel', [      // ein Schneckenhaus: man geht einmal ganz herum
      '|||||||||||', '||||___||||', '|||_____|||', '||__kkk__||', '|__kk_kk__|', '|__k___k__|', '|__k_____k|', '||__kkkkk||', '||______|||', '||||___||||', '|||||m|||||'],
      [{ id: 'ub_onno', x: 5, y: 4, look: 'ub_onno', dir: 0, name: 'Onno', text: ['Nachts trage ich die Bank nicht herein. Ich habe es probiert. Sie passt nicht durch die Windung.', 'Setz dich. Der andere Stuhl ist besetzt. Der redet nur nicht viel.'] }, { id: 'ub_hb_w', x: 4, y: 5, wesen: tier('Schlürf', 'Schneckhupf', 'Klappschal'), dir: 3, text: ['Klappschal hat den besseren Stuhl. Das war nie eine Frage.'] }]],
    ['ub_haus_c', 44, 28, 'Museum Oben', [      // in der Truhe: Dinge von oben, alle falsch beschriftet
      '|||||||||||||', '|||||||||||||', '|k_k_kkk_k_k|', '|___________|', '|k__k_k_k__k|', '|___________|', '|k__k_k_k__k|', '|_k______k__|', '||||||m||||||'],
      [{ id: 'ub_kunigunde', x: 9, y: 3, look: 'ub_kunigunde', dir: 0, name: 'Kunigunde', text: ['Oben wohnt ihr GETRENNT? Ihr hier, die Kreaturen da? Und wer weckt euch dann?', 'Alles in diesem Haus ist von oben. Ich habe es selbst beschriftet. Einer muss ja Bescheid wissen.'] }, { id: 'ub_hc_w', x: 10, y: 5, wesen: tier('Zwack'), dir: 0, text: ['Zwack sitzt auf einem Stuhl. Auf dem Schild steht „Stuhl“.', 'Es ist das einzige richtige Schild im ganzen Haus. Zwack hat es selbst geschrieben.'] }]],
    ['ub_glocke', 26, 19, 'Atemstube', [      // unter der Großen Glocke, in der Mitte steht das Wasser im Boden
      '|||||||||||', '|||||||||||', '|||||||||||', '||k_____k||', '|k_______k|', '|___kkk___|', '|___kkk___|', '|k_______k|', '||_______||', '|||||m|||||'],
      [{ id: 'ub_senta', x: 5, y: 4, look: 'ub_senta', dir: 0, name: 'Senta', fn: 'ubSenta' }, { id: 'ub_gl_w', x: 8, y: 7, wesen: tier('Lauschel', 'Tiefenlock'), dir: 2, text: ['Es hat ein Ohr an den Boden gelegt und den Rest auf einen Stuhl.', 'Ab und zu nickt es. Dann ist unten alles in Ordnung.'] }]],
  ];
  const T = [[24, 0, 'ub_wiese', 30, 22], [23, 0, 'ub_wiese', 30, 22], [25, 0, 'ub_wiese', 30, 22], [0, 18, 'ub_tang', 34, 20], [0, 17, 'ub_tang', 34, 20], [0, 19, 'ub_tang', 34, 20], [38, 37, 'ub_graben', 14, 1], [37, 37, 'ub_graben', 14, 1], [39, 37, 'ub_graben', 14, 1], [41, 16, 'halle_glocken', 11, 19]];
  for (const [id, t, y1, titel, z, figuren, o] of RAEUME) {
    const m = z[0].length >> 1; T.push([t, y1, id, m, z.length - 2]); meerKarte(id, Object.assign({ titel, innen: true, trocken: true, musik: 'mittendrin', tore: [[m, z.length - 1, 'ub_stadt', t, y1 + 1]], z, figuren }, o));
    for (const r of z) if (r.length !== z[0].length) throw new Error('Raster ' + id + ' ' + r);
  }
  // ---------- Die Stadt: Ringe um die Große Glocke, vier Straßen hinein, die Ränder sind Gärten ----------
  // Häuser: [x0, y0, x1, y1, Tür x oder 0, Bauart, Farbe, zweite Farbe]. Ohne Raum dahinter klopft man an (UB_KLOPF in js/08q_stadt.js)
  const haeuser = [
    [6, 4, 9, 7, 8, 'muschel', 'rosa'], [10, 3, 13, 7, 12, 'glocke', 'patina'], [14, 4, 17, 7, 15, 'amphore', 'ton'], [18, 3, 21, 7, 20, 'helm', 'kupfer'], [27, 3, 29, 7, 28, 'boje', 'rot'], [30, 4, 33, 7, 31, 'buddel', 'glas'], [34, 3, 37, 7, 36, 'igel', 'lila'], [38, 4, 41, 7, 39, 'schnecke', 'creme', 'blau'],
    [2, 11, 5, 14, 4, 'schnecke', 'tuerkis'], [9, 12, 13, 15, 11, 'kajuete', 'tuerkis'], [14, 11, 19, 15, 16, 'liegend', 'ton'], [33, 12, 37, 16, 35, 'helm', 'patina'], [38, 11, 45, 16, 41, 'halle', 'perle'], [22, 13, 30, 19, 26, 'gross'],
    [6, 21, 11, 25, 8, 'boot', 'kupfer'], [14, 21, 18, 24, 16, 'muschel', 'senf'], [15, 26, 20, 30, 17, 'schnecke', 'creme', 'kupfer'], [21, 27, 24, 30, 22, 'buddel', 'blau'], [28, 28, 32, 31, 30, 'amphore', 'tuerkis'], [33, 28, 37, 31, 35, 'kajuete', 'rot'], [33, 21, 37, 25, 35, 'turm', 'lila'], [42, 24, 47, 28, 44, 'truhe', 'rot'],
  ];
  // Was in den Gärten wächst: [Art, Farbe, Wuchs, x, y]. Auf dem Feld steht man nicht, es wird zu k. Art tang ist hoher Tang, Farbe dann die Höhe
  const gewaechs = [['faecher', 'rosa', 5, 5, 9], ['orgel', 'lila', 4, 1, 16], ['tisch', 'tuerkis', 5, 3, 22], ['geweih', 'orange', 5, 2, 24], ['hirn', 'rosa', 1, 43, 22], ['faecher', 'gelb', 5, 47, 20], ['kissen', 'blau', 1, 48, 22], ['orgel', 'orange', 5, 42, 33], ['faecher', 'lila', 5, 31, 34], ['kissen', 'rosa', 5, 19, 33], ['becher', 'tuerkis', 4, 12, 33], ['geweih', 'rosa', 4, 28, 34], ['becher', 'orange', 4, 44, 4], ['tisch', 'rosa', 4, 46, 6], ['orgel', 'gelb', 1, 42, 7], ['kissen', 'tuerkis', 4, 6, 28], ['faecher', 'orange', 1, 23, 33], ['geweih', 'lila', 4, 47, 30],
    ['tang', 96, 0, 2, 16], ['tang', 84, 1, 4, 16], ['tang', 60, 1, 5, 20], ['tang', 60, 0, 7, 20], ['tang', 66, 1, 11, 20], ['tang', 66, 0, 1, 23], ['tang', 90, 1, 16, 34], ['tang', 84, 0, 30, 34], ['tang', 90, 1, 48, 27], ['tang', 84, 0, 48, 20], ['kissen', 'lila', 1, 30, 10], ['becher', 'rosa', 1, 16, 10], ['anemone', 'orange', 1, 38, 10], ['geweih', 'tuerkis', 1, 20, 25], ['becher', 'lila', 1, 47, 23]];
  const k = meerKarte('ub_stadt', { titel: 'Mittendrin', bio: 'ub_stadt', musik: 'mittendrin', blau: 0.12, tore: T, steig: [46, 8], haeuser, gewaechs,
    glueh: [[22, 22, 120], [30, 22, 120], [26, 20, 150], [12, 18, 90], [40, 18, 100], [24, 8, 90], [38, 9, 80], [12, 9, 80], [26, 31, 90], [40, 28, 80], [47, 13, 70], [7, 28, 70]],
    figuren: [
      { id: 'ub_onno', x: 44, y: 10, look: 'ub_onno', dir: 0, name: 'Onno', text: ['Hier rechts sitzt niemand. Links sitze ich. Die Mitte ist frei.', 'Das ist keine Lücke. Das ist ein Angebot.'] },
      { id: 'ub_bente', x: 24, y: 23, look: 'ub_bente', dir: 0, name: 'Bente', text: ['Die da heißt Rüdiger. Die daneben Rüdiger zwei. ...Oh. Jetzt nur noch Rüdiger zwei.', 'Oben gehen sie alle auf. Deshalb sage ich die Namen schnell.'] },
      { id: 'ub_ebbo', x: 31, y: 24, look: 'ub_ebbo', dir: 2, name: 'Ebbo', text: ['Suppe! Heiße Suppe! Bitte mit Deckel gehen, sonst schwimmt sie weg.', 'Drei Sorten: Tang, Tang mit Tang, und die gute. Die gute ist mit Tang.'] },
      { id: 'ub_tida', x: 24, y: 6, look: 'ub_tida', dir: 0, name: 'Tida', text: ['Ich hänge hier die Wäsche auf. Trocken wird sie nie. Aber sie sieht dann so aus, als hätte sie es vor.', 'Einmal im Jahr wasche ich die Leine. Das wird sauberer.'] },
      { id: 'ub_kunigunde', x: 9, y: 18, look: 'ub_kunigunde', dir: 0, name: 'Kunigunde', text: ['Oben wart ihr mal, ja? Oben, wo das Wasser immer von OBEN kommt? Und ihr stellt keine Schüssel drunter?', 'Ich war nie da. Muss ich auch nicht. Ich habe Gabeln gesehen.'] },
      { id: 'ub_silja', x: 27, y: 23, look: 'ub_silja', dir: 0, name: 'Silja', kampf: { name: 'Silja', geld: 2900, team: [['Tiefglimm', 42], ['Quallux', 42], ['Tiefenlock', 43]], vor: ['Zweiundzwanzig Laternen, jeden Abend. Die letzte zünde ich immer mit einem Kampf an. Sonst schlafe ich beim Laufen ein.'], frage: ['Hilfst du mir mit der letzten?', 'Fein. Wer verliert, trägt die Leiter.', 'Dann eben mit Streichhölzern. Unter Wasser. Das dauert.'], nach: ['Hell genug. Ich trage die Leiter.', 'Gute Nacht. Oder guten Morgen. Hier unten legt sich da keiner fest.'] } },
      { id: 'ub_w_blub', x: 38, y: 18, wesen: tier('Blubbel', 'Wabbel'), dir: 0, text: ['Es schwebt neben der Tür der Halle und lässt jeden zweimal grüßen.', 'Du grüßt zweimal. Es ist sehr zufrieden mit dir.'] },
      { id: 'ub_w_klapp', x: 13, y: 32, wesen: tier('Klappschal'), dir: 2, text: ['Klappschal bewacht das Gemüse. Klappe zu heißt: noch nicht reif. Klappe auf heißt: schon gegessen.'] },
      { id: 'ub_w_zwack', x: 30, y: 9, wesen: tier('Zwack'), dir: 3, text: ['Zwack trägt seit heute früh denselben Stein von links nach rechts.', 'Er sieht nicht aus, als hätte er das falsche Leben gewählt.'] },
      { id: 'ub_w_stern', x: 36, y: 32, wesen: tier('Sandstern'), dir: 0, text: ['Sandstern zählt die Stufen hinunter zum Graben. Bis fünf. Dann fängt es wieder an.'] },
    ],
    taten: { '45,10': 'ubBank', '46,10': 'ubBankRechts', '4,28': 'ubPost', '43,7': 'ubPost', '45,21': 'ubStiefel', '22,22': 'ubBrunnen', '23,22': 'ubBrunnen', '12,20': 'ubPfosten' },
    fische: [[8, 13, 'gold', 6, 2.4], [28, 33, 'rosa', 7, 3], [45, 6, 'blau', 5, 2], [40, 20, 'gelb', 5, 2.4]],
    items: [{ x: 14, y: 2, item: 'superbeere', n: 2, flag: 'ub_st1' }, { x: 46, y: 31, item: 'goldsiegel', n: 1, flag: 'ub_st2' }],
    schilder: { '26,2': 'MITTENDRIN. Tag. Du hast Glück, es ist Suppe da.', '2,20': 'Zum Tangwald. Wer flüstert, kommt schneller durch.', '43,20': 'GLOCKENHALLE. Bitte leise eintreten. Laut wird es von allein.', '47,9': 'Nach oben. Bitte Mund zu.' },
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
      '###:::::=====================================:=S:###',
      '###::::==:k::::k,,,k==:#######:==k:k::::k::::kk=:###',
      '##RRRR:=::::::RRRRRR==:#######:==:::::RRRRRRRR:==:##',
      '#:RRRR==:RRRRRRRRRRR==::#####::==RRRRRRRRRRRRR:==::#',
      '#:RRRR==:RRRRRRRRRRR==RRRRRRRRR==RRRRRRRRRRRRR:==::#',
      '#:WWWW==:RRRRRRRRRRR==RRRRRRRRR==RRRRRRRRRRRRR:==::#',
      '#:::::==:WWWWWWWDWWW==RRRRRRRRR==RRRRRRRRRRRRR:==::#',
      '#:======k::::k::::k:==RRRRRRRRR==WWWWWWWWDWWWW:==::#',
      '======================RRRRRRRRR==================::#',
      '======================RRRRRRRRR=================::##',
      '======================WWWWDWWWW===========::::::::##',
      '##S:k::::k::k=:::::k:===========:k:::::===kS::::::##',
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
  for (const [, , , x, y] of gewaechs) if (':,='.includes(k.z[y][x])) k.z[y][x] = 'k'; else throw new Error('Gewächs auf ' + x + ',' + y + k.z[y][x]);
}
