'use strict';
// ===================================================================
// NACHHALL  -  Die acht Hallen und die Orte hinter den Wegkuensten: Karten. Raetsel und Hueter stehen in js/08g_hallen.js
// Gebaut wird nach js/05d_gebiete.js, die Karten der anderen Dateien bekommen hier nur ihre neuen Haeuser eingesetzt.
// ===================================================================
const HALLEN_KARTEN = {
  // ---------- Hallen. Zeichen: 1 bis 9 stehen in "marken" ----------
  halle_kraft: { titel: 'Bertas Ringstube', tempel: 2, z: [
    '|||||||||||||||', '|c___________c|', '|_____________|', '|||||||K|||||||', '|_____________|', '|_____|||_____|', '|_:_________9_|', '|___|||_|||___|', '|_|:|____:|_|_|', '|_____________|', '|||||||m|||||||', '|||||||||||||||'],
    aus: ['wurzelheim', 13, 17], tuer: [[7, 3]], bloecke: [[3, 6], [7, 6], [8, 8]],
    marken: { 9: { extra: 'hebel', event: 'hallenHebel' } },
    figuren: [{ id: 'baumstark', x: 7, y: 1, look: 'baeuerin', dir: 0, fn: 'baumstark', name: 'Berta Baumstark' }, { id: 'schueler_k', x: 2, y: 2, look: 'handwerker', dir: 3, sicht: 6, name: 'Ringer Paul Plumps', kampf: { name: 'Ringer Paul Plumps', team: [['Taps', 11], ['Knuff', 11]], geld: 260, vor: 'Hier wird gerungen! Mit Kreaturen. Und mit sich selbst. Ich verliere meistens gegen mich.', nach: 'Plumps. Darum heiße ich so.' } },
      { id: 'schueler_k2', x: 1, y: 9, look: 'stemmerin', dir: 3, sicht: 6, ruht: 'zeichen_kraft', name: 'Stemmerin Ronja', kampf: { name: 'Stemmerin Ronja', team: [['Kläff', 10], ['Fauch', 11]], geld: 250, vor: 'Ich stemme jeden Tag denselben Baum. Er wächst noch. Mal sehen, wer von uns zuerst aufgibt!', nach: 'Für heute ich. Aber der Baum schwitzt auch schon. Berta sagt, das ist Harz.' } }] },
  halle_flut: { titel: 'Werkstatt der hundert Rohre', tempel: 4, z: [
    '|||||||||||||||||', '|c_____________c|', '|_______________|', '|||||||~~~|||||||', '|_______________|', '|___1::::::::___|', '|____:::::::____|', '|____:::::::____|', '|____::::::::2__|', '|_______________|', '|c_____________c|', '||||||||m||||||||', '|||||||||||||||||'],
    aus: ['lianenfurt', 23, 17], tuer: [[7, 3], [8, 3], [9, 3]], marken: { 1: { extra: 'quellkopf', event: 'rohrQuelle' }, 2: { extra: 'becken', event: 'rohrBecken' } },
    figuren: [{ id: 'rohrbert', x: 8, y: 1, look: 'koch', dir: 0, fn: 'rohrbert', name: 'Rohrbert' }, { id: 'schueler_f', x: 3, y: 2, look: 'maedchen', dir: 3, sicht: 6, name: 'Lehrling Tropfi', kampf: { name: 'Lehrling Tropfi', team: [['Glitsch', 12], ['Schuppfin', 13]], geld: 300, vor: 'Rohrbert sagt, ich darf erst nach Hause, wenn ich dicht bin!', nach: 'Undicht. Schon wieder.' } },
      { id: 'schueler_f2', x: 2, y: 9, look: 'reimund', dir: 3, sicht: 6, ruht: 'zeichen_flut', name: 'Abdichter Reimund', kampf: { name: 'Abdichter Reimund', team: [['Gründel', 12], ['Zwack', 13]], geld: 290, vor: 'Ich bin hier der Dichter. Fuge, Ritze, keine Witze! Kampf davor, sonst tropft das Rohr!', nach: 'Leck, o Schreck. Es reimt sich. Dicht ist es trotzdem nicht.' } }] },
  halle_kerze: { titel: 'Halle der letzten Kerze', tempel: 3, z: [
    '|||||||||||||', '|c_________c|', '|___________|', '|||||||||||||', '|___________|', '|__k__k__k__|', '|___________|', '|__k__k__k__|', '|___________|', '|__k__k__k__|', '|___________|', '||||||m||||||', '|||||||||||||'],
    aus: ['stelzenried', 17, 16], tuer: [[5, 3], [6, 3], [7, 3]], marken: {},
    figuren: [{ id: 'grautvornix', x: 6, y: 1, look: 'opa', dir: 0, fn: 'grautvornix', name: 'Grautvornix' }, { id: 'schueler_m', x: 2, y: 2, look: 'schueler', dir: 3, sicht: 4, name: 'Schülerin Bibber', kampf: { name: 'Schülerin Bibber', team: [['Fädel', 15], ['Flattrix', 16]], geld: 520, vor: 'W-w-wer ist da? Ach so. Ein Mensch. Puh. Oder noch schlimmer?', nach: 'Ich hatte die ganze Zeit die Augen zu. Habe ich gewonnen?' } },
      { id: 'schueler_m2', x: 11, y: 8, look: 'kerzenfrau', dir: 2, sicht: 6, ruht: 'zeichen_kerze', name: 'Kerzenzieherin Talga', kampf: { name: 'Kerzenzieherin Talga', team: [['Flämmlein', 15], ['Buh', 15]], geld: 500, vor: 'Nicht pusten! Nicht niesen! Am besten gar nicht atmen. Kämpfen geht. Aber durch die Nase!', nach: 'Du hast geatmet. Ich habe es genau gehört. Es war aber sehr rücksichtsvoll.' } },
      { id: 'schueler_m3', x: 1, y: 6, look: 'nachtwache', dir: 3, sicht: 6, ruht: 'zeichen_kerze', name: 'Nachtwächter Dusel', kampf: { name: 'Nachtwächter Dusel', team: [['Husch', 15], ['Munkel', 16]], geld: 540, vor: 'Ich passe auf, dass hier keiner einschläft. Das ist sehr... das ist seeehr... HA! Kampf!', nach: 'Danke. So wach war ich im Dienst noch nie. Ich lege mich gleich hin.' } }] },
  halle_fund: { titel: 'Halle der Dinge, die zurückwollen', tempel: 2, innenton: 'meer', z: [
    '|||||||||||||||', '|c___________c|', '|_____________|', '||||||kkk||||||', '|_____________|', '|_____________|', '|_____________|', '|_k_k_k_k_k_k_|', '|_____________|', '|||||||m|||||||', '|||||||||||||||'],
    aus: ['fundhafen', 27, 15], tuer: [[6, 3], [7, 3], [8, 3]], marken: {},
    figuren: [{ id: 'vera', x: 7, y: 1, look: 'oma', dir: 0, fn: 'veraGessen', name: 'Vera Gessen' }, { id: 'sucher0', x: 2, y: 5, look: 'mann', dir: 0, fn: 'sucher', name: 'Herr mit Lücke' }, { id: 'sucher1', x: 7, y: 5, look: 'dame', dir: 0, fn: 'sucher', name: 'Dame ohne Anrede' }, { id: 'sucher2', x: 12, y: 5, look: 'junge', dir: 0, fn: 'sucher', name: 'Junge, der stehen blieb' }] },
  // ---------- Orte hinter den Wegkuensten ----------
  geroell: { titel: 'Kammer hinter dem Brocken', tempel: 1, geheim: true, aus: ['flussaue', 21, 9], z: [
    '|||||||||||||||||', '|c____1|||____2c|', '|_,,___|||___,,_|', '|,,,,__|c|__,,,_|', '|_,,_________,__|', '|______,,,______|', '|||__c,,,,,c__|||', '|||___,,,,,___|||', '|c_____,,,_____c|', '|__,,_______,,__|', '|_,,,___3___,,,_|', '|c_____________c|', '||||||||m||||||||', '|||||||||||||||||'],
    marken: { 1: { item: 'goldsiegel', n: 2, text: 'Zwei Goldsiegel, sauber in eine Felsritze geklemmt. Da passt keine Pfote hinein.' }, 2: { extra: 'glanznest', event: 'glanzPlatz' }, 3: { extra: 'spruch', event: 'geroellSpruch' } }, glanz: ['Gürtelpanz', 19],
    wesen: { zahl: 6, arten: [['Kullerkies', 12, 14, 22], ['Knuff', 12, 14, 16], ['Buddel', 12, 14, 16], ['Kuller', 12, 14, 16], ['Meck', 13, 15, 12], ['Grunzel', 13, 15, 12], ['Zottel', 14, 15, 5, 'selten']] } },
  quellsee: { titel: 'Quellsee', musik: 'weg', geheim: true, draussen: true, z: [
    '########################', '######....~~~~....######', '####.,,*.~~~~~~.*,,.####', '###.,,,,.~~~~~~.,,,,.###', '##..,,,.~~~~~~~~.,,..###', '##.*...~~~~~~~~~~...*.##', '##...~~~~~~..~~~~~~...##', '##..~~~~~~.1*.~~~~~~..##', '##..~~~~~~*..~~~~~~~..##', '##.,.~~~~~~~~~~~~~~.,.##', '##,,,.~~~~~~~~~~~~.,,,##', '##,2,,..~~~~~~~~..,3,,##', '###,,,*..~~~~~~..*,,,###', '####......~~~~......####', '##########~~~~##########'],
    wasserTore: [10, 11, 12, 13].map(x => [x, 14, 'flussaue', 13, 2]),
    marken: { 1: { extra: 'glanznest', event: 'glanzPlatz' }, 2: { item: 'flutperle', n: 1, text: 'Eine Flutperle. Sie lag einfach im Gras, als hätte die Quelle sie verschluckt und sich verschluckt.' }, 3: { figur: 'Quellwart Nass', look: 'fischer', dir: 2, text: ['Hier kommt der ganze Fluss her. Ich drehe ihn morgens auf und abends vergesse ich es.', 'Mein Bruder Rohrbert macht die Rohre. Ich mache das Wasser. Wir reden nicht viel. Wir plätschern.'] } }, glanz: ['Teichlord', 22],
    wesen: { zahl: 8, arten: [['Gründel', 14, 16, 18], ['Teichkeim', 14, 16, 14], ['Kriechhaus', 14, 16, 14], ['Stakser', 14, 16, 16], ['Holzzahn', 14, 16, 16], ['Tauknosp', 14, 16, 14], ['Paddel', 15, 17, 6, 'selten'], ['Fahl', 15, 17, 18, 'nacht'], ['Funzel', 14, 16, 12, 'nacht']] } },
  stollen: { titel: 'Der vergessene Stollen', tempel: 3, geheim: true, aus: ['torfstich', 8, 14], z: [
    '|||||||||||||||||||', '|c__|_____|____|1c|', '|___|_,,,_|_||_|__|', '|_|||_,,,_|_||_||_|', '|_____||_||_|_____|', '||||_|||____|_|||||', '|____|___||_|_____|', '|_||||_|_||_|||||_|', '|_,,___|________|_|', '|_,,_|||||_|,,_|__|', '|____|2__|_|,,_|_||', '||||_|_|_|_|||_|__|', '|______|________|c|', '|c__,,,___3__,,__c|', '|||||||||m|||||||||', '|||||||||||||||||||'],
    marken: { 1: { extra: 'glanznest', event: 'glanzPlatz' }, 2: { item: 'lichtsplitter', n: 1, text: 'Ein Lichtsplitter, in Zeitungspapier gewickelt. Die Schlagzeile ist ausradiert.' }, 3: { extra: 'spruch', event: 'stollenSpruch' } }, glanz: ['Kettgeist', 30],
    wesen: { zahl: 7, arten: [['Fädel', 17, 18, 20], ['Husch', 17, 18, 10], ['Flattrix', 18, 20, 18], ['Grauwelp', 18, 20, 14], ['Buddel', 18, 20, 14], ['Rostfleck', 19, 20, 8], ['Dunkelkrab', 18, 20, 14]] } },
  wispersaal: { titel: 'Der Wispersaal', tempel: 2, innenton: 'tief', geheim: true, aus: ['kristallhalle', 19, 6], z: [
    '|||||||||||||||', '|c____c_c____c|', '|_,,_______,,_|', '|_,,,_:::_,,,_|', '|c____:1:____c|', '|_____:::_____|', '|_,,_______,,_|', '|_,,,_____,,,_|', '|c__2_____3__c|', '|_____________|', '|||||||m|||||||', '|||||||||||||||'],
    marken: { 1: { extra: 'glanznest', event: 'glanzPlatz' }, 2: { item: 'goldsiegel', n: 2, text: 'Zwei Goldsiegel. Beim Aufheben flüstert jemand: „Psst, nimm.“' }, 3: { extra: 'spruch', event: 'wisperSpruch' } }, glanz: ['Widerhall', 35],
    wesen: { zahl: 5, arten: [['Glitz', 29, 31, 20], ['Bimmel', 29, 31, 12], ['Merk', 29, 31, 14], ['Flimmer', 29, 31, 16], ['Widerhall', 34, 35, 6, 'selten']] } },
  versunken: { titel: 'Die versunkene Gasse', tempel: 4, geheim: true, aus: ['fundhafen', 27, 19], z: [
    '|||||||||||||||||||||', '|c________1________c|', '|_kkk__,,___,,__kkk_|', '|_kdk__,,,_,,,__kek_|', '|______,,___,,______|', '|_______________,,,_|', '|_,,,__kkk_kkk__,,,_|', '|_,,,__kfk_kgk___,__|', '|__,_____________,__|', '|______,,,_,,,______|', '|c____,,,,_,,,,____c|', '|____2,,_____,,3____|', '||||||||||m||||||||||', '|||||||||||||||||||||'],
    marken: { 1: { extra: 'glanznest', event: 'glanzPlatz' }, 2: { item: 'flutperle', n: 1, text: 'Eine Flutperle in einem Briefkasten. Adresse: „An den, der taucht“.' }, 3: { extra: 'spruch', event: 'gassenSpruch' }, d: { extra: 'dach', event: 'gassenHaus' }, e: { extra: 'dach', event: 'gassenHaus' }, f: { extra: 'dach', event: 'gassenHaus' }, g: { extra: 'dach', event: 'gassenHaus' } }, glanz: ['Perlmuta', 41],
    wesen: { zahl: 7, arten: [['Klappschal', 36, 38, 14], ['Zuckaal', 36, 38, 14], ['Tiefglimm', 36, 38, 14], ['Nixengeist', 37, 39, 14], ['Krakonos', 37, 39, 10], ['Fünfarm', 36, 38, 14], ['Lagunix', 48, 48, 2, 'selten']] } },
  gipfeldach: { titel: 'Das Dach der Welt', region: 'stufen', musik: 'halle', geheim: true, draussen: true, z: [
    '#######################', '#~~~~~~~~~~~~~~~~~~~~~#', '#~~~~~~^.......^~~~~~~#', '#~~~~^...........^~~~~#', '#~~~^..:::::::::..^~~~#', '#~~~...:::::::::...~~~#', '#~~~...::::1::::...~~~#', '#~~~...:::::::::...~~~#', '#~~~^..:::::::::..^~~~#', '#~~~~^.....=.....^~~~~#', '#~~~~~^....=....^~~~~~#', '#~~~,,,...S=...,,,~~~~#', '#~~,,,,,...=..,,,,,~~~#', '#~~~,,,....=...,,,~~~~#', '#~~~~~~~...=...~~~~~~~#', '#~~~~~~~~##=##~~~~~~~~#', '###########2###########'],
    schildtext: ['DACH DER WELT. Ab hier geht es nur noch nach innen.'], marken: { 1: { extra: 'ratsfeuer', event: 'ratsfeuer' }, 2: { zu: ['gipfel', 23, 5] } },
    wesen: { zahl: 7, arten: [['Gipfelram', 42, 44, 16], ['Eisfrack', 42, 44, 14], ['Glockenhall', 42, 44, 12], ['Reihkönig', 42, 44, 14], ['Kristallon', 42, 44, 14], ['Prachtara', 42, 44, 14], ['Mondluchs', 42, 44, 18, 'nacht']] } },
};
(function baueHallen() {
  for (const id in HALLEN_KARTEN) {
    const k = HALLEN_KARTEN[id]; k.id = id; k.innen = !k.draussen; if (k.innen) k.musik = 'halle'; k.tore = []; k.items = []; k.schilder = {}; k.taten = {}; k.extras = []; k.marke = {}; k.figuren = k.figuren || [];
    const z = k.z.map(r => r.split('')); k.h = z.length; k.w = z[0].length; let schild = 0;
    for (let y = 0; y < k.h; y++) { if (z[y].length !== k.w) throw new Error('Zeile ' + y + ' in ' + id + ' ist ' + z[y].length + ' statt ' + k.w); for (let x = 0; x < k.w; x++) {
      const c = z[y][x], pos = x + ',' + y; if (c === 'S') k.schilder[pos] = k.schildtext[schild++]; if (c === 'm') k.tore.push([x, y, ...k.aus]); const m = k.marken[c]; if (!m) continue; k.marke[c] = [x, y];
      if (m.zu) { z[y][x] = '='; k.tore.push([x, y, ...m.zu]); } else if (m.item) { z[y][x] = 'T'; k.items.push({ x, y, item: m.item, n: m.n, flag: 'fund_' + id + c, text: m.text, unter: k.innen ? '_' : '.' }); }
      else if (m.extra) { z[y][x] = 'k'; k.extras.push({ bild: m.extra, x, y, mitte: 16 }); k.taten[pos] = m.event; } else { z[y][x] = '.'; k.figuren.push({ id: 'g:' + id + c, x, y, look: m.look, dir: m.dir || 0, name: m.figur, text: m.text }); }
    } }
    k.z = z; KARTEN[id] = k;
  }
  const schreib = (id, y, x, t) => [...t].forEach((c, i) => { KARTEN[id].z[y][x + i] = c; });
  // Ein Haus auf eine vorhandene Karte setzen: sieben Felder breit, Tuer in der Mitte unten
  const haus = (id, x, y, halle, wenn) => { const k = KARTEN[id], g = KARTEN[halle]; let mx = 0, my = 0; g.z.forEach((r, b) => r.forEach((c, a) => { if (c === 'm') { mx = a; my = b; } })); k.tore.push([x, y, halle, mx, my - 1].concat(wenn ? [wenn, 'halleZu'] : [])); };
  // Wurzelheim: die Halle der Wurzelringer im freien Sueden des Dorfs
  { const k = KARTEN.wurzelheim; schreib('wurzelheim', 13, 8, '==========='); schreib('wurzelheim', 14, 8, '=.RRRRRRR....'); schreib('wurzelheim', 15, 10, 'RRRRRRR'); schreib('wurzelheim', 16, 10, 'WWWDWWW'); schreib('wurzelheim', 17, 9, '======S.'); k.schilder['15,17'] = 'RINGSTUBE. Berta Baumstark lehrt den Wuchtstoß. Schuhe ausziehen, Mut anlassen.'; haus('wurzelheim', 13, 16, 'halle_kraft', 'zeichen1'); for (const f of k.figuren) { if (f.x === 13 && f.y === 15) { f.x = 5; f.y = 11; } if (f.x === 11 && f.y === 15) { f.x = 18; f.y = 12; } if (f.x === 13 && f.y === 13) { f.x = 9; f.y = 12; } } }
  // Lianenfurt: das Haus unten rechts bekommt endlich eine Tuer
  KARTEN.lianenfurt.z[16][23] = 'D'; haus('lianenfurt', 23, 16, 'halle_flut', 'zeichen1'); schreib('lianenfurt', 18, 21, 'S'); KARTEN.lianenfurt.schilder['21,18'] = 'WERKSTATT DER HUNDERT ROHRE. Rohrbert lehrt den Schwimmritt. Wer tropft, bleibt draußen.';
  // Stelzenried: eine Huette auf neuen Stelzen neben dem langen Steg
  schreib('stelzenried', 13, 15, 'RRRRR'); schreib('stelzenried', 14, 15, 'RRRRR'); schreib('stelzenried', 15, 15, 'WWDWW'); schreib('stelzenried', 16, 14, 'BBBBBB'); haus('stelzenried', 17, 15, 'halle_kerze');
  // Fundhafen: neben dem Kraemer am Hang
  schreib('fundhafen', 12, 25, 'RRRRR'); schreib('fundhafen', 13, 25, 'RRRRR'); schreib('fundhafen', 14, 25, 'WWDWW'); schreib('fundhafen', 15, 24, '...=...'); schreib('fundhafen', 16, 24, '...=.'); schreib('fundhafen', 17, 22, '======.'); haus('fundhafen', 27, 14, 'halle_fund');
  // Inseln und Funde, die nur schwimmend zu erreichen sind
  const fund = (id, x, y, item, n, text) => { const k = KARTEN[id]; k.z[y][x] = 'T'; k.items = k.items || []; k.items.push({ x, y, item, n, flag: 'fund_' + id + 'W', text, unter: '.' }); };
  fund('moosgarten', 7, 8, 'goldsiegel', 1, 'Mitten im Teich, auf einem Stein, liegt ein Goldsiegel. Ein Frosch hat darauf gesessen. Seit Jahren.');
  fund('schilfsee', 20, 6, 'flutperle', 1, 'Eine Flutperle im Nest eines Vogels. Der Vogel war noch nie beim Optiker.');
  fund('torfstich', 19, 6, 'glutkern', 1, 'Ein Glutkern, mitten im kalten Wasser. Er zischt beleidigt.');
  // Die Quelle: der Fluss kommt jetzt sichtbar von Norden
  { const k = KARTEN.flussaue; for (const x of [12, 13, 14]) k.z[0][x] = '~'; k.wasserTore = [12, 13, 14].map(x => [x, 0, 'quellsee', 11, 13]); }
  // Zugaenge zu den Orten hinter den Wegkuensten
  const ding = (id, bild, x, y, tat, vor) => { const k = KARTEN[id]; k.z[y][x] = 'k'; k.extras = k.extras || []; k.taten = k.taten || {}; k.extras.push({ bild, x, y, mitte: 16, vor }); k.taten[x + ',' + y] = tat; };
  ding('flussaue', 'brocken', 21, 8, 'brocken'); ding('torfstich', 'schacht', 8, 13, 'schacht'); ding('kristallhalle', 'mund', 19, 5, 'steinmund'); ding('gipfel', 'steilwand', 23, 4, 'steilwand'); ding('fundhafen', 'boje', 27, 20, 'boje');
  KARTEN.stille.figuren.push({ id: 'saeusel_halle', x: 18, y: 10, look: 'saeusel', dir: 0, fn: 'saeuselHalle', name: 'Säusel', nurAb: 'ende' });
})();
