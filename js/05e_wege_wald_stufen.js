'use strict';
// ===================================================================
// NACHHALL  -  Vier Seitenwege in den ersten beiden Laendern und im Stufenland: nur die Karten
// Bilder, Regeln, Ereignisse und Aufgaben dazu stehen in js/08k_wege_wald_stufen.js
//   liegeriese   Wald:   ein umgestuerzter Baum, auf dem man geht und unter dem man durchgeht. Dasselbe Feld hat zwei Ebenen
//   treibwiese   Moor:   ein Stueck Wiese, das dorthin treibt, wo man sich gegen den Rand stemmt
//   zungengrat   Stufen: Anlauf. So viele gerade Schritte, so viele Wolken weit traegt der Sprung
//   wendelstein  Stufen: eine Runde um den Turm ist ein Stockwerk. Derselbe Ring, viermal uebereinander
// ===================================================================
Object.assign(GEBIETE_MEHR, {
  // ---------- Gruenwirr, hinter der Flussaue ----------
  // stamm: [x, y, breit, hoch]. oben = nur oben begehbar, bogen = unten durch UND oben drueber, rampe = dort wechselt man die Ebene
  liegeriese: { titel: 'Liegender Riese', musik: 'weg', z: [
    '#############1##########################', '#############=##########################', '######*......=#####kkkkkk###############',
    '#####........=.*..#k_7__k###.###########', '####.........=..,,,k____k.3...##########', '####.,,,,....=..,,,,#__#..,,,..#########',
    '###.,,,,,,...=..,,,,k__k.,,,,,u#########', '###.,,,,,,...=..,,,,k__k.,,,,,.#########', '###.,,,,,,...========__.=u,,,kkkkkkkkk##',
    '##kkkkk,,...S=......k__k=....kkkkkkkkk##', '##kkkkk......=.2....k__k=....kkkkkkkkk##', '##kkkkk......=*.....#__#==...kkkkkkkkk##',
    '##kkkkk_α________,,,_______9_____βkkkk##', '##kkkkk___,,______________,,,6____=kkk##', '##kkkkkkLLkkk__kkkkkkkkk__kkkkkkkk=#####',
    '##kkkkk......=...4...........kkkk.=.####', '##kkkkk.======..u..........========..###', '#####~~......===============..........##',
    '####~~~~*,,,,,.....*.,,,,,...5......8.##', '###~~~~~~,,,,,,.....,,,,,,,,...,,,,...##', '####~~~~.,,,,,,....u,,,,,,,....,,,,..###',
    '######....,,,,.......,,,,,...*.,,,,.####', '#####.......*............*.........#####', '##########...*............##############',
    '######################.#################', '########################################', '########################################'],
    stamm: { oben: [[7, 12, 27, 2], [20, 3, 4, 2], [21, 5, 2, 7]], bogen: [[13, 12, 2, 2], [15, 13, 5, 1], [24, 12, 2, 2], [21, 8, 2, 1]], rampe: [[34, 13]] },
    schildtext: ['LIEGENDER RIESE. Bitte nicht aufheben. (Darunter, mit Bleistift: Er ist von selbst umgefallen. Darunter, mit Kugelschreiber: Sagt wer?)'],
    marken: { 1: { an: 'flussaue', oben: false, x: 20 },
      2: { figur: 'Förster Korbinian', look: 'opa', dir: 0, text: ['Dreißig Jahre habe ich auf diesen Baum aufgepasst. Man hat ihm nichts angemerkt.', 'Er sich auch nicht, glaube ich. Er blüht immer noch.'] },
      3: { figur: 'Kind am Stamm', look: 'kind', dir: 1, text: ['Ich halte den nächsten Baum fest, wenn der Förster mal wegmuss.', 'Vor mir hat das mein Bruder gemacht. Der ist jetzt Maurer.'] },
      4: { figur: 'Leiser im Schatten', look: 'leise', dir: 0, sicht: 2, kampf: { name: 'Ein Leiser im Schatten', team: [['Mucks', 8], ['Munkel', 9]], geld: 230, vor: 'Ein ganzer Baum fällt um, und keiner kriegt es mit. DAS ist Können! Und du kommst hier an, mit SCHUHEN.', nach: 'Wir haben ihm einen Preis verliehen. Es hat keiner geklatscht. Sehr würdig.' } },
      5: { figur: 'Käfersammler Ottmar', look: 'sammler', dir: 1, sicht: 2, kampf: { team: [['Raupert', 8], ['Piekel', 8], ['Wickelruh', 9]], geld: 240, vor: 'Unter so einem Baum wohnen tausend Käfer. Bei neunhundert habe ich gemerkt, dass einer zurückzählt.', nach: 'Er ist jetzt bei dreizehn. Ich bin die Dreizehn.' } },
      6: { figur: 'Seiltänzerin Fenja', look: 'maedchen', dir: 3, sicht: 3, kampf: { team: [['Hangel', 9], ['Husch', 9]], geld: 260, vor: 'Hier oben ist Platz für genau eine! Und das bin seit heute früh ich!', nach: 'Mein Lehrer im Zirkus sagt immer: Nie nach unten sehen. Unten ist übrigens ein Meter.' } },
      7: { item: 'goldsiegel', n: 1, text: 'Ein Nest aus lauter linken Socken. Mittendrin liegt ein Goldsiegel und tut, als wäre es ein Ei.' },
      8: { item: 'silbersiegel', n: 2, text: 'Zwei Silbersiegel unter einem Blatt. Das Blatt war größer als du.' },
      9: { item: 'kraeutersud', n: 1, text: 'In einer Astgabel klemmt eine Flasche Sud. Daneben ein Zettel: „Bin gleich zurück.“ Der Zettel ist elf Jahre alt.' },
      α: { extra: '', event: 'riesenloch' }, β: { extra: '', event: 'riesenloch' } },
    taten: { '20,13': 'riesenloch' },
    wesen: { zahl: 9, arten: [['Raupert', 6, 8, 18], ['Knollhut', 6, 8, 18], ['Hangel', 7, 8, 14], ['Holzzahn', 7, 9, 16], ['Piekknirps', 7, 9, 14], ['Dösel', 8, 9, 4, 'selten'], ['Schuhu', 7, 9, 18, 'nacht']] } },
  // ---------- Nebelmoor, hinter dem Torfstich ----------
  // insel: [x, y, breit, hoch] = das Stueck Wiese in seinem Heimathafen. Es treibt, wenn man sich gegen den Rand stemmt. netz: was damit verbunden ist (fuer tools/kartentest.js)
  treibwiese: { titel: 'Treibwiese', region: 'moor', musik: 'moor', z: [
    '#########1############################', '#########=########~~##################', '######...=..*###~~~~##~#~#############',
    '####.2...=.,,,~~~~~~~~~~~~####..######', '###.,,,..=.,,~#~~~~~~~~~~##....*.7####', '##.,,,,,.==.,~~~~~~~~~~~~~.u.......###',
    '###*,,,,.==S.~~~~~~~~~~~~~~..,,,,,..##', '###..,,q.==.~~~~~~~~~~~~~~~..,,,,,..##', '###...**...,,.3~~~~~~~~~~~..4.,,,,.###',
    '###~##~~~~,..,,~~~~~~~~~#~~.......####', '####~~~~~~k,,.,~~##~~~~~#~~~~q....####', '####~~~~~~~~~~~~##~~~~~~~~~~~~~~~#~###',
    '###~#~~~~~~~~~~~##~~~~~~~~~~~~~~~#~#~#', '###~#~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~#', '#~~~##~~~~~~~~~~~~~~~~~##~~~~~~~~~~###',
    '#~~~~#~~~~~~~~~~~~~~~~~##~~~~~~~~~~###', '#~~~#~~~~~##~~~~~~~α~~~~~~.9~~~~~~~###', '#~~~#~~~~~##~~~~~~~~~~~~~~~~~~~##~~###',
    '###~~~~~~~~~~~~~~~~~~~~~~~~~~~~##~####', '###~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~####', '#####.~~~~~~~~~~~~~~~~~~~~~~~~~~~~####',
    '####....u~~~~~~##~~~~~~~~~~~~~~~~~####', '###......5~~~~~###~~~~~~~~~~~~~~##~###', '###..,,,...~~~~~~~~~~~~~u.~=~~~~##~###',
    '##.*,,,,...~~~~~~~~~~~....6=.l...~####', '##..,,,,...~~~~~~~~.~......===,,,,..##', '###.,,,,..~~~~~~~~~.,,,,,.....,,,,u.##',
    '###8.,,...#~~~~~~~~.,,,,n...β*,,,,.*##', '####.....#####~~~~~~~~,,,.......*#####', '###############~~~~~~~##......########',
    '######################~###############'],
    insel: [10, 8, 5, 3], netz: [[[11, 8], [27, 7]], [[11, 8], [10, 23]], [[11, 8], [26, 23]], [[11, 8], [26, 16]]],
    schildtext: ['TREIBWIESE. Betreten auf eigene Gefahr. Wer sich gegen den Rand stemmt, fährt mit. (Dieses Schild steht am Nordufer. Wenn nicht, bitte melden.)'],
    marken: { 1: { an: 'torfstich', oben: false, x: 20 },
      2: { figur: 'Fährmann Hauke', look: 'fischer', dir: 3, sicht: 4, kampf: { team: [['Paddel', 16], ['Stakser', 17]], geld: 540, vor: 'Vierzig Jahre war ich hier der Fährmann. Dann kam diese Wiese. Und die nimmt nicht mal GELD!', nach: 'Siehst du, verlieren mache ich auch umsonst. Man muss mit der Zeit gehen.' } },
      3: { figur: 'Alwin beim Mähen', look: 'mann', dir: 2, sicht: 1, text: ['Vorsicht, frisch gemäht! Und nicht gegen den Rand stemmen, sonst fährt sie wieder los.', 'Als ich hier angefangen habe, war da drüben noch ein Weg.'] },
      4: { figur: 'Kartenzeichnerin Swantje', look: 'swantje', dir: 2, sicht: 2, kampf: { team: [['Teichnadel', 17], ['Tintling', 17]], geld: 580, vor: 'Das ist meine neunte Karte von diesem See. HALT STILL! Nicht du. Das Ufer.', nach: 'Ich zeichne jetzt überall Wasser hin. Dann stimmt es wenigstens meistens.' } },
      5: { figur: 'Lehrling Jelle', look: 'junge', dir: 0, sicht: 3, kampf: { team: [['Matsch', 15], ['Asching', 16], ['Kriechhaus', 17]], geld: 560, vor: 'Im Torfstich steht, hier sei NICHTS und man soll nicht nachsehen. Ich sehe nur nach, ob auch keiner nachsieht!', nach: 'Sag Gesa, hier war nichts. Und niemand. Vor allem ich nicht.' } },
      6: { figur: 'Mette am Ufer', look: 'baeuerin', dir: 1, sicht: 1, text: ['Meine Schwester flickt Netze in Stelzenried. Bei der zieht nur das Haus um.', 'Bei mir zieht der Garten um. Mit dem Mann drauf.'] },
      7: { item: 'silbersiegel', n: 3, text: 'Drei Silbersiegel in einem Gummistiefel. Der andere Stiefel steht vermutlich drüben.' },
      8: { item: 'glutkern', n: 1, text: 'Etwas hat ein Loch ins nasse Gras gebrannt. Ein Glutkern. Drumherum sind die Pilze gar.' },
      9: { item: 'flutperle', n: 1, text: 'Eine Flutperle, mitten auf dem See. Wer die hier hingelegt hat, wollte sie nicht teilen.' },
      α: { extra: 'mw_wegweiser', event: 'mooswegweiser' }, β: { extra: 'mw_tisch', event: 'mittagstisch' } },
    wesen: { zahl: 9, arten: [['Stakser', 15, 17, 18], ['Glucks', 15, 17, 16], ['Teichnadel', 15, 17, 14], ['Müffel', 15, 17, 14], ['Tintling', 15, 17, 10], ['Pirsch', 16, 18, 5, 'selten'], ['Fahl', 15, 17, 18, 'nacht'], ['Wabernis', 15, 17, 12, 'nacht']] } },
  // ---------- Stufenland, unter dem Windgrat ----------
  // netz: Absprung und Landung. Wer n gerade Schritte Anlauf hat, fliegt n Wolkenfelder weit, hoechstens anlauf. Hin und zurueck muss immer gehen,
  // also vor jeder Kante so viele Felder gerade und frei halten, wie Wolken davor liegen (tools/kartentest.js rechnet es nach)
  zungengrat: { titel: 'Zungengrat', region: 'stufen', musik: 'stufen', z: [
    '######1##############################', '######=##############################', '######=##############################',
    '######=#######kkkkkkkkkkk############', '#####.=..#####kkkkkkkkkkk############', '#####.=..#####kkkkkkkkkkk############',
    '####..=..*.###kkkkkkkkkkk############', '###...=...,,,.kkkkkkkkkkk,,,,,,*..###', '###...=.S...A2kkkkkkkkkkk3...u.*.A.##',
    '###..u========================.....##', '##~*..q**.~~~~~~~~___~~~~~.......~.~#', '##~.,,,.,,~~~~~~~~___~~~~~*,,,...,.~#',
    '##~.,,,.,,~~~~~~~~___~~~~~.,,,*.*..~#', '##~~,,,..u~~~~~~~~___~~~~~~......~~~#', '##~~.u*...~~~~~~~~___~~~~~~~~~~~~~~~#',
    '##~.,....,~~~~~~~~___~~~~~~~~~~~~~~~#', '##~.,....,,~~~~~~~~~~~~~~~~~~~~~~~~~#', '##~~~.*..*~~~~~~~~~~~~~~~~~~....,~~~~',
    '##~~~~~~~~~~~~~~~~~~~~~~~~~~,...,,~~~', '##~~~~~~~~~~~~~~~~~~~~~~~~~~,...6,~~~', '##~~~~~~~~~~~~~~~~~~~~~~~~~~~....~~~~',
    '##~~~~~~~~~~~~*........~~~~~~~~~~~~~~', '##~~.....~~~.*u.......n.~~~~~~~~~~~~#', '##..*....~~~........,,...~~~~~~~~~~~#',
    '##......4~~~.,,,,...,,...~~...~~~~~~#', '##.,,...,~~~~,,,,...,,,..~~...~~~~~~#', '#~~,,..,,~~~~~,,,...,,,.~~~.5.~~~~~~~',
    '#~~,,...~~~~~~~~~~~~~~~~~~~~...~~~~~#', '##~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~#', '##~~~~~~~~~~~~.....**..*...~~~~~~~~~#',
    '##~##...~~~~,,,,,...,,,,..,,~~~~~~#~#', '#####...~~~~,,,,,...,,,,..,,~~~######', '#####.7.~~~~,,,,,...,,,,..,,~~~######',
    '#######~~~~~~.......,,,,.8~~~~~######', '########~~~~~~...........~~~~~~######', '############~~~~~~~~~~~~#############'],
    anlauf: 5, netz: [[[19, 15], [19, 21]], [[12, 23], [8, 23]], [[7, 17], [7, 22]], [[5, 27], [5, 30]], [[18, 26], [18, 29]], [[24, 24], [27, 24]], [[29, 20], [29, 24]], [[30, 13], [30, 17]]],
    schildtext: ['ZUNGENGRAT. Fünf Schritte Anlauf, fünf Wolken weit. Im hohen Gras kommt keiner in Schwung. Bitte nicht auf die Zunge spucken.'],
    marken: { 1: { an: 'windgrat', oben: false, x: 17 },
      2: { figur: 'Springerin Alma', look: 'maedchen', dir: 0, sicht: 2, kampf: { team: [['Lüftchen', 21], ['Pusteblum', 21], ['Meck', 22]], geld: 780, vor: 'Anlauf ist alles! Ich nehme meinen seit gestern Abend.', nach: 'Dann eben noch ein Stück weiter hinten. So bei der Flussaue.' } },
      3: { figur: 'Zungenforscher Balthasar', look: 'sammler', dir: 0, sicht: 1, kampf: { team: [['Schnäbel', 22], ['Krah', 22]], geld: 820, vor: 'Acht Wochen untersuche ich diese Zunge. Befund: belegt. Von mir!', nach: 'Sagen Sie mal Aaah. Nicht Sie. Er.' } },
      4: { figur: 'Wolkenangler Piet', look: 'fischer', dir: 3, sicht: 2, kampf: { team: [['Lüftchen', 22], ['Meck', 21], ['Krah', 22]], geld: 800, vor: 'Pssst! Seit Montag habe ich eine Wolke an der Leine. Gleich ist sie müde!', nach: 'Jetzt ist sie weg. Sie war SO groß. Nein, größer. Du stehst drunter.' } },
      5: { figur: 'Dichter Anselm', look: 'anselm', dir: 2, sicht: 1, text: ['Zwei Schritte Anlauf, und ich wäre frei. Nach dem ersten fällt mir immer etwas ein.', '„O Wolke, weiß wie ...“ Siehst du? Schon stehe ich wieder.'] },
      6: { item: 'goldsiegel', n: 2, text: 'Zwei Goldsiegel, sauber gestapelt. Wer hier war, hat Anlauf genommen und nicht mehr an sie gedacht.' },
      7: { item: 'lichtsplitter', n: 1, text: 'Ein Lichtsplitter, und davor zwei sehr tiefe Fußabdrücke. Da ist jemand gelandet und sofort weitergesprungen.' },
      8: { item: 'starksud', n: 2, text: 'Zwei Flaschen starker Sud unter einem Hut. Im Hut steht: „Gehört Böe. Wieder einmal.“' } },
    wesen: { zahl: 9, arten: [['Lüftchen', 20, 23, 16], ['Pusteblum', 20, 22, 18], ['Schnäbel', 20, 22, 14], ['Meck', 20, 22, 14], ['Krah', 20, 23, 14], ['Urschwing', 21, 23, 5, 'selten'], ['Schnuppe', 20, 23, 14, 'nacht']] } },
  // ---------- Stufenland, ueber der Nebeltreppe ----------
  // wendel: drei Stockwerke liegen nebeneinander, jedes breit Felder weit. Im Norden (Spalte mitte, Zeile unter grenze) geht eins ins naechste ueber. Alles bis Zeile gleich sieht auf jedem Stockwerk gleich aus
  wendelstein: { titel: 'Wendelstein', region: 'stufen', musik: 'stufen', z: [
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~', '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~', '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~.......~~~~~~~~~~~~~~~~~.......~~~~~~~~~~~~~~~~~.......~~~~~~~~~~', '~~~~~...........~~~~~~~~~~~~~...........~~~~~~~~~~~~~...........~~~~~~~~', '~~~~~..=======..~~~~~~~~~~~~~..=======..~~~~~~~~~~~~~..=======..~~~~~~~~',
    '~~~~..==uu^uq==..~~~~~~~~~~~..==uu^uq==..~~~~~~~~~~~..==uu^uq==..~~~~~~~', '~~~~.==kkkkkkk==.~~~~~~~~~~~.==kkkkkkk==.~~~~~~~~~~~.==kkkkkkk==.~~~~~~~', '~~~~.=.kkkkkkk.=.~~~~~~~~~~~.=.kkkkkkk.=.~~~~~~~~~~~.=.kkkkkkk.=.~~~~~~~',
    '~~~~.=.kkkkkkk.=.~~~~~~~~~~~.=.kkkkkkk.=.~~~~~~~~~~~.=.kkkkkkk.=.~~~~~~~', '~~~~.=.kkkkkkk.=.~~~~~~~~~~~.=.kkkkkkk.=.~~~~~~~~~~~.=.kkkkkkk.=.~~~~~~~', '~~~~.=.kkkkkkk.=.~~~~~~~~~~~.=.kkkkkkk.=.~~~~~~~~~~~.=.kkkkkkk.=.~~~~~~~',
    '~~~~...kkkkkkk,=,~~~~~~~~~~~,=.kkkkkkk,=,~~~~~~~~~~~,=,kkkkkkk.=,~~~~~~~', '#######kkkkkkk,=,~~~~~~~~~~~,=.kkkkkkk,=,~~~~~~~~~~~,=,kkkkkkk.=,~~~~~~~', '#######kkkkkkk,=,~##~~~~~~~~,=.kkkkkkk,=,~~~~~~~~~~~,=,kkkkkkk.=,~~~~~~~',
    '#######kkkkkkk.=#,##~~~~~~~~,=.kkkkkkk.=,~~~~~~~~~~~,=.kkkkkkk.=,~~~~~~~', '########.n..2..=,,##~~~~~~~~.A=....4..==.~~~~~~~~~~~.==5.....6==.~~~~~~~', '########A...,,.=3,##~~~~~~~~..=========.9~~~~~~~~~~~..=========..~~~~~~~',
    '########..======,8##~~~~~~~~~,,,,,..,,,.~~~~~~~~~~~~~.,,,,..A...~~~~~~~~', '########S.=,,,,,,###~~~~~~~~~,,,,,..,,,.~~~~~~~~~~~~~a,,,,..,,,7~~~~~~~~', '#########.=,,,,.####~~~~~~~~~~,,,,....n~~~~~~~~~~~~~~~..S...,,,~~~~~~~~~',
    '##########=#########~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~', '##########1#########~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~'],
    wendel: { breit: 24, mitte: 10, stock: 3, grenze: 7, gleich: 11 }, netz: [[[10, 5], [33, 5]], [[34, 5], [57, 5]]],
    schildtext: ['WENDELSTEIN. Einmal herum ist einmal hoch. Darunter hat Emil geschrieben: „Drei Stufen gezählt. Das kann nicht stimmen.“', 'OBEN. Höher geht es nicht. Sie dürfen aber trotzdem weiter herumgehen.'],
    marken: { 1: { an: 'nebeltreppe', oben: true, x: 19 },
      2: { figur: 'Resi mit dem Picknickkorb', look: 'haendlerin', dir: 0, sicht: 1, text: ['Ich bin unten. Das sieht man doch. Da ist der Schuh.', 'Poldi ruft, er ist auch unten. Er ruft es von oben.'] },
      3: { figur: 'Frau Zierl', look: 'dame', dir: 2, sicht: 2, kampf: { team: [['Krüglein', 20], ['Klopf', 20]], geld: 720, vor: 'Ich warte seit drei Tagen auf einen Schrank. Nebenbei kann ich auch gegen Sie kämpfen.', nach: 'Leer habe ich ihn bestellt! Damit er LEICHTER ist! Und wo bleibt der Träger?' } },
      4: { figur: 'Treppenläuferin Jette', look: 'jette', dir: 0, sicht: 4, kampf: { team: [['Wusch', 21], ['Kuller', 20], ['Wusch', 21]], geld: 740, vor: 'Neunundneunzig Runden heute! Oder drei. Ab der dritten sieht alles gleich aus!', nach: 'Jetzt weiß ich nicht mehr, wo rauf ist. Danke schön.' } },
      5: { figur: 'Steinmetz Veit', look: 'handwerker', dir: 3, sicht: 3, kampf: { team: [['Kullerkies', 21], ['Klopf', 22], ['Splitter', 21]], geld: 800, vor: 'Ich soll dem Turm die Nase richten. Er niest jedes Mal, wenn ich ansetze. Vorsicht!', nach: 'Siehst du? Jetzt ist sie wieder schief. Nur andersherum.' } },
      6: { figur: 'Poldi', look: 'alt', dir: 0, fn: 'poldi' },
      7: { extra: 'wd_rutsche', event: 'wendelrutsche' },
      8: { item: 'silbersiegel', n: 2, text: 'Zwei Silbersiegel. Sie sind von oben gefallen. Man sieht noch die Delle.' },
      9: { item: 'kraeutersud', n: 3, text: 'Drei Flaschen Kräutersud am äußersten Rand. Jemand hat sie dort abgestellt und dann nach unten geschaut.' },
      a: { item: 'goldsiegel', n: 2, text: 'Zwei Goldsiegel, eingewickelt in ein Taschentuch. Es ist so groß wie ein Segel. Er hat also schon geniest.' } },
    wesen: { zahl: 9, arten: [['Klopf', 19, 22, 16], ['Kuller', 19, 22, 16], ['Splitter', 19, 21, 14], ['Emsig', 19, 21, 14], ['Wusch', 19, 22, 12], ['Runzel', 20, 22, 5, 'selten'], ['Fuchsfunk', 19, 22, 14, 'nacht']] } },
});
