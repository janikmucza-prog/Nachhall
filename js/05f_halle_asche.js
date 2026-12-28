'use strict';
// ===================================================================
// NACHHALL  -  Karte: Halle von Hammerglut: Der Schichtwechsel
// Eine Hoehle als Hufeisen um den grossen Schmelzkessel. Der Eingang liegt im linken Fuss, die Hueterin im rechten.
// Zeichen: g Halteplatz einer Lore (fest, liegt ueber der Lava)  x Einrichtung (was dort steht, sagt moebel)  ~ Lava
// gleise: Strecken in Feldern, jede von der Station bis zur naechsten Weiche oder Station. Gemalt und befahren in js/08j_halle_asche.js
// guss: Felder, die ein Abstich fuer kurze Zeit fest macht. schalter gibt es nur, damit tools/kartentest.js die Lava dort als
// begehbar zaehlt; im Spiel setzt es sie beim Betreten zurueck auf Lava.
// ===================================================================
Object.assign(LOOK, {
  schicht_nele: { haar: '#c8783a', hemd: '#e8a23a', hose: '#4a4458', hut: '#f2c23c', lang: true }, schicht_kalle: { haar: '#2a2028', hemd: '#8a3a30', hose: '#38303c', hut: '#4c5668' },
  schicht_gunda: { haar: '#e8d8c0', hemd: '#a85a34', hose: '#5a3a30', lang: true, hut: '#c4502c' }, schicht_fritz: { haar: '#5a3420', hemd: '#4a7a8c', hose: '#2e3444', hut: '#8ea4b4' },
  schicht_fay: { haar: '#d0401c', hemd: '#3a3444', hose: '#6a3a2a', lang: true, hut: '#ffcc4a' },
});
Object.assign(INNEN_MEHR, {
  halle_asche: {
    titel: 'Halle von Hammerglut', innen: true, dunkelheit: 1, musik: 'schicht', z: [
      '|||||||||||||||||||||||||||||||||||',
      '|||||||||||||||||||||||||||||||||||',
      '||||||||||||~_xx_3_x_~~||||||||||||',
      '|||||||||~~~_________~~~~6|||||||||',
      '|||||||~~~~g_________~~~~~~~|||||||',
      '||||||~~~~~~~x_____x~~~~~~~~~||||||',
      '|||||~~~~~~~~|||||||||~~~_xx~~|||||',
      '||||~~~~~~~~|||||||||||~~___~~~||||',
      '|||5x__~~~~~|||||||||||~~___~~~~|||',
      '|||____x~~~~|||||||||||~~~~~~~~~|||',
      '||x2____~~~~|||||||||||~~~~~~~~~~||',
      '||______~~~~|||||||||||x7~~____xx||',
      '||~____x~~~~|||||||||||__~~4_____||',
      '||~~~~g~~~~~|||||||||||__~~____xx||',
      '||~~~~~~~~~~|||||||||||~g~~x____~||',
      '|~~~~~~~~~~~|||||||||||~~~~~~g~~~||',
      '|~~~~~~~~~~~|||||||||||~~~~~~~~~~~|',
      '|~~~~~~~~~~~|||||||||||~~~~~~~~~~~|',
      '||~~~~~~~~~|||||||||||||~~~~~~~~~~|',
      '||~~~g~~~~~|||||||||||||~~~~~~~~~||',
      '||xS___xxx|||||||||||||||~~g~~~~~||',
      '||________x|||||||||||||x_x___8xx||',
      '||x______1_|||||||||||||_________||',
      '||x________|||||||||||||_________||',
      '|||______x|||||||||||||||x_____x|||',
      '||||x____|||||||||||||||||_____||||',
      '||||||m||||||||||||||||||||||||||||',
    ],
    schildtext: ['SCHICHTPLAN. Bitte lesen, bevor etwas schmilzt.'],
    marken: {
      1: { figur: 'Lehrling Nele Niete', id: 'schicht_nele', look: 'schicht_nele', dir: 2, sicht: 5, kampf: { team: [['Brandemse', 46], ['Glutrute', 46]], geld: 1880, vor: 'Halt! Ohne Helm darf hier keiner rein. Du hast einen Hut. Zählt das? Das klären wir im Kampf!', nach: 'Der Hut zählt. Ich schreibe es ins Heft. Unter „Helme, weiche“.' } },
      2: { figur: 'Heizer Koks-Kalle', id: 'schicht_kalle', look: 'schicht_kalle', dir: 3, sicht: 4, kampf: { team: [['Glutmolch', 46], ['Wutglut', 47]], geld: 1920, vor: 'Ich habe heute vier Tonnen Kohle geschippt. Du bist die erste Abwechslung. Bleib!', nach: 'Danke. Jetzt tut mir etwas ANDERES weh.' } },
      3: { figur: 'Gießerin Gunda Guss', id: 'schicht_gunda', look: 'schicht_gunda', dir: 0, sicht: 3, kampf: { team: [['Lavamol', 47], ['Schmelzpanz', 47], ['Glutmolch', 47]], geld: 1980, vor: 'Vorsicht, frisch gegossen! Das sollte eine Glocke werden. Es wurde ein Eimer. Jetzt bin ich in Stimmung.', nach: 'Du bist aus gutem Material. Wer hat dich gegossen?' } },
      4: { figur: 'Schweißer Fritz Funke', id: 'schicht_fritz', look: 'schicht_fritz', dir: 3, sicht: 4, kampf: { team: [['Wuselblitz', 47], ['Messeraar', 47], ['Rüstspuk', 48]], geld: 2050, vor: 'Pause! Und in der Pause schweiße ich privat. Zum Beispiel deine Gewinnchancen zu.', nach: 'Die Naht hat nicht gehalten. Willst du ein Brot? Es ist nur außen Kohle.' } },
      5: { item: 'starksud', n: 2, text: 'Zwei Flaschen Starker Sud, hinter der Kohle versteckt. Auf dem Zettel steht: „Gehört Kalle. Wirklich.“' },
      6: { item: 'glutkern', n: 1, text: 'Ein Glutkern, noch warm. Er lag auf der einzigen Insel ohne Geländer. Natürlich.' },
      7: { item: 'goldsiegel', n: 2, text: 'Zwei Goldsiegel in einer Brotdose. Darunter eine Gurke, die seit Jahren keine mehr ist.' },
      8: { figur: 'Fay Erabend', id: 'schicht_fay', look: 'schicht_fay', dir: 0, fn: 'fayErabend' },
    },
    taten: { '3,20': 'schichtTafel', '2,20': 'schichtUhr', '7,20': 'schichtSpind', '8,20': 'schichtSpind', '9,20': 'schichtSpind', '2,22': 'schichtKohle', '2,23': 'schichtKohle', '4,25': 'schichtLampe', '9,24': 'schichtHelme', '10,21': 'schichtTunnel', '24,21': 'schichtTunnel',
      '7,9': 'schichtAmboss', '2,10': 'schichtBarren', '7,12': 'schichtTrog', '14,2': 'schichtGuss', '15,2': 'schichtGuss', '13,5': 'schichtLampe', '19,5': 'schichtLampe', '14,6': 'schichtKessel', '15,6': 'schichtKessel', '16,6': 'schichtKessel', '17,6': 'schichtKessel', '18,6': 'schichtKessel',
      '32,11': 'schichtKaffee', '31,13': 'schichtBrote', '32,13': 'schichtBrote', '27,14': 'schichtLampe', '26,21': 'schichtEnde', '31,21': 'schichtPult', '32,21': 'schichtPult', '25,24': 'schichtSessel', '31,24': 'schichtKaktus',
      '4,8': 'schichtHebel', '26,6': 'schichtHebel', '23,11': 'schichtHebel', '19,2': 'schichtRad', '27,6': 'schichtRad', '31,11': 'schichtRad', '5,19': 'schichtLore', '6,13': 'schichtLore', '11,4': 'schichtLore', '29,15': 'schichtLore', '24,14': 'schichtLore', '27,20': 'schichtLore' },
    moebel: [['stechuhr', 2, 20], ['spind', 7, 20, 0], ['spind', 8, 20, 1], ['spind', 9, 20, 2], ['kohle', 2, 23], ['lampe', 4, 25], ['helme', 9, 24], ['amboss', 7, 9], ['barren', 2, 10], ['trog', 7, 12], ['form', 14, 2], ['lampe', 13, 5], ['lampe', 19, 5], ['kaffee', 32, 11], ['brote', 31, 13], ['lampe', 27, 14], ['ende', 26, 21], ['pult', 31, 21], ['sessel', 25, 24], ['kaktus', 31, 24]],
    // Haltestellen: Halteplatz, Feld zum Ein- und Aussteigen, welche Lore dort faehrt
    halte: { A: [5, 19, 5, 20, 1], B: [6, 13, 6, 12, 1], D: [11, 4, 12, 4, 1], E: [29, 15, 29, 14, 2], G: [24, 14, 24, 13, 2], F: [27, 20, 27, 21, 2] },
    weichen: { 1: { hebel: '4,8', ort: [5.9, 16.6], hin: ['B', 'D'] }, 2: { hebel: '26,6', ort: [29.5, 16.9], hin: ['G', '3'] }, 3: { hebel: '23,11', ort: [29.4, 18.4], hin: ['E', 'F'] } },
    gleise: {
      'A1': [[5.5, 19.5], [5.5, 18.2], [5.9, 16.6]], '1B': [[5.9, 16.6], [6.5, 15.2], [6.5, 13.5]], '1D': [[5.9, 16.6], [7.2, 15.6], [9.6, 14.6], [10.3, 12], [9.7, 8.6], [8.6, 6.4], [9.4, 4.7], [11.5, 4.5]],
      'E2': [[29.5, 15.5], [29.5, 16.9]], '2G': [[29.5, 16.9], [28.6, 18.1], [26.6, 18], [25, 17], [24.5, 15.8], [24.5, 14.5]], '23': [[29.5, 16.9], [29.4, 18.4]], '3E': [[29.4, 18.4], [30, 19.5], [31.4, 19.4], [32.1, 18.1], [32, 16.4], [31, 15.5], [29.5, 15.5]], '3F': [[29.4, 18.4], [28.8, 19.4], [27.5, 20.5]],
    },
    guss: { w: ['21,3', '22,3', '23,3', '24,3', '21,4', '22,4', '23,4', '24,4', '23,5', '24,5', '25,5', '24,6'], o: ['26,9', '27,9', '28,9', '27,10', '28,10', '29,10'] },
    schalter: { flag: 'schicht_nie', auf: '_', zu: '~', zustand: [[]], felder: [[
      [21, 3], [22, 3], [23, 3], [24, 3], [21, 4], [22, 4], [23, 4], [24, 4], [23, 5], [24, 5], [25, 5], [24, 6], [26, 9], [27, 9], [28, 9], [27, 10], [28, 10], [29, 10],
      [5, 18], [5, 17], [5, 16], [6, 16], [6, 15], [6, 14], [5, 14], [5, 13], [4, 19], [4, 18], [7, 13], [7, 14], [7, 15], [8, 15], [9, 14], [9, 13], [9, 12], [9, 11], [9, 10], [9, 9], [9, 8], [9, 7], [8, 7], [8, 6], [8, 5], [9, 5], [9, 4], [10, 4], [10, 3], [11, 3], [7, 16], [9, 15], [12, 2],
      [28, 14], [28, 15], [28, 16], [28, 17], [28, 18], [28, 19], [28, 20], [27, 18], [26, 18], [25, 17], [25, 16], [25, 15], [25, 14], [25, 13], [26, 17], [27, 17]]] },
  },
});
