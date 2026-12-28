'use strict';
// ===================================================================
// NACHHALL  -  Angeln an ausgesuchten Gewässern, drei Ruten, Fangbuch
// Nur an den Gewässern in ORTE beißt etwas, und nur in echtem Wasser: keine Wolken, keine Lava, keine Luftspiegelungen. Überall sonst bleibt alles, wie es ist.
// Alles hängt sich von außen an: ansprechen, betreten, Beutel, Chronik, Leute. Stand: SP.angel
// Der Steg im Schilfsee mit seiner Geschichte (EREIGNIS.angeln in 08b) bleibt unberührt.
// ===================================================================
{
  // ---------- Wo geangelt wird: Karte -> Land und Art des Wassers. deckel: Löcher im Eis, die man vom Ufer aus erreicht. zeichen: womit die Karte ihr Wasser schreibt, sonst ~ ----------
  const ORTE = {
    lianenfurt: ['gruen', 'wasser', { lv: [3, 5] }], flussaue: ['gruen', 'wasser'], quellsee: ['gruen', 'wasser', { lv: [12, 14] }],
    schilfsee: ['moor', 'wasser'], stelzenried: ['moor', 'wasser'], altried: ['moor', 'wasser'],
    alterkanal: ['heide', 'wasser'], grosswinden: ['heide', 'wasser'],
    eisspiegel: ['frost', 'eis', { deckel: ['22,5', '9,20', '19,22', '27,17'] }], daunendorf: ['frost', 'wasser'],
    schwarzersee: ['tief', 'wasser'], unterfluss: ['tief', 'wasser'],
    fundhafen: ['kueste', 'wasser'], inselkette: ['kueste', 'wasser'], quallenbucht: ['kueste', 'wasser'],
    tausendtor: ['sand', 'wasser'], sternenoase: ['sand', 'wasser'],           // nicht Siebenbrunn: dort sind sechs der sieben Wasser Trugbilder aus Sand, und das echte gehört zu einer Aufgabe
    aschenstrand: ['asche', 'wasser', { zeichen: 'p' }],                       // ~ ist im Aschenland Lava, das Meer steht dort als p
  };
  // ---------- Was beißt. lv: Spanne je Rute. wesen: [Name, { Rute: Gewicht }, Zusatz]. nacht/tag: dann beißt es dreimal so gern, selten: wird mit der Serie häufiger ----------
  // klein: drei Beigaben fürs Fangbuch, die dritte ist ein Fundstück
  const LAENDER = {
    gruen: { name: 'Grünwirr', buchstabe: 'E', lv: [[5, 7], [15, 18], [24, 27]], klein: ['moosforelle', 'fluesterbarsch', 'muschel'], saat: 'radieschen', lohn: [['goldsiegel', 1], ['kraeutersud', 2]],
      wesen: [['Glitsch', { 1: 6 }], ['Plansch', { 1: 4 }], ['Schuppfin', { 2: 5 }], ['Gleitpelz', { 2: 4, 3: 2 }], ['Haifürst', { 3: 5 }], ['Dammwerk', { 3: 1 }, 'selten']] },
    moor: { name: 'Nebelmoor', buchstabe: 'N', lv: [[10, 13], [17, 20], [26, 29]], klein: ['nebelschleie', 'schilfstecher', 'klingel'], saat: 'bohne', lohn: [['goldsiegel', 1], ['weckwurz', 1]],
      wesen: [['Matsch', { 1: 6 }], ['Tintling', { 1: 4 }], ['Quallux', { 2: 5 }], ['Moorwatz', { 2: 4, 3: 2 }], ['Moorunke', { 3: 5 }], ['Bleicholm', { 3: 1.5 }, 'selten nacht']] },
    heide: { name: 'Goldheide', buchstabe: 'G', lv: [[9, 12], [17, 20], [27, 30]], klein: ['treidelkarpfen', 'strohbrasse', 'drachenschwanz'], saat: 'kuerbis', lohn: [['goldsiegel', 1], ['klartee', 3]],
      wesen: [['Glubsch', { 1: 6 }], ['Teichnadel', { 1: 4 }, 'tag'], ['Kneifzang', { 2: 5 }], ['Tupfquak', { 2: 4 }, 'nacht'], ['Pfeilgift', { 3: 5 }], ['Tortugar', { 3: 1 }, 'selten']] },
    frost: { name: 'Frostkamm', buchstabe: 'E', lv: [[21, 24], [27, 30], [33, 35]], klein: ['lachforelle', 'bettflunder', 'nieser'], saat: 'kamille', lohn: [['goldsiegel', 1], ['frostkristall', 1]],
      wesen: [['Watschel', { 1: 6 }], ['Heuler', { 1: 4 }], ['Rutschwin', { 2: 5 }], ['Zapfenzahn', { 2: 1, 3: 1 }, 'selten'], ['Walrox', { 3: 3 }], ['Stromotter', { 3: 5 }, 'nacht']] },
    tief: { name: 'Tieflicht', buchstabe: 'L', lv: [[24, 27], [30, 33], [36, 38]], klein: ['lampenzander', 'dunkelbarsch', 'haken'], saat: 'pilz', lohn: [['goldsiegel', 1], ['lichtsplitter', 1]],
      wesen: [['Ködrich', { 1: 6 }], ['Riffast', { 1: 4 }], ['Tiefglimm', { 2: 5 }], ['Tiefenlock', { 2: 2, 3: 5 }], ['Nesselkron', { 3: 1 }, 'selten'], ['Lagunix', {}, 'stelle']] },
    kueste: { name: 'Splitterküste', buchstabe: 'B', lv: [[31, 34], [36, 38], [41, 43]], klein: ['kofferfisch', 'ebbsprotte', 'dienstag'], saat: 'salat', lohn: [['goldsiegel', 1], ['flutperle', 1]],
      wesen: [['Zwack', { 1: 6 }, 'tag'], ['Sandstern', { 1: 4 }, 'nacht'], ['Zuckaal', { 2: 5 }], ['Krakonos', { 2: 4 }], ['Korallkron', { 3: 5 }], ['Brandungar', { 3: 0.8 }, 'selten']] },
    sand: { name: 'Flimmersand', buchstabe: 'E', lv: [[32, 35], [37, 40], [43, 45]], klein: ['duenenhecht', 'wunschbarsch', 'wasser8'], saat: 'melone', lohn: [['goldsiegel', 2], ['weckwurz', 1]],
      wesen: [['Teichkeim', { 1: 6 }, 'tag'], ['Schnuppe', { 1: 4 }, 'nacht'], ['Fünfarm', { 2: 5 }], ['Perlmuta', { 2: 3 }], ['Lotosia', { 3: 5 }], ['Nixengeist', { 3: 1 }, 'selten']] },
    asche: { name: 'Aschenland', buchstabe: 'R', lv: [[39, 42], [44, 47], [49, 51]], klein: ['aschenbutt', 'dampfmakrele', 'schwimmstein'], saat: 'tomate', lohn: [['goldsiegel', 1], ['glutkern', 1]],
      wesen: [['Kriechhaus', { 1: 6 }], ['Klabaut', { 1: 4 }, 'nacht'], ['Spiralon', { 2: 5 }], ['Wrackspuk', { 2: 4 }, 'nacht'], ['Riffknack', { 3: 5 }], ['Reißkiefer', { 2: 0.6, 3: 1 }, 'selten']] },
  };
  const LAND_IDS = Object.keys(LAENDER), STELLE = { wesen: 'Lagunix', land: 'tief', orte: ['unterfluss', 'quallenbucht'], zahl: 6 };
  const SEITEN8 = LAND_IDS.length, BESITZER = LAND_IDS.map(l => LAENDER[l].buchstabe).join('') + 'T';       // ENGELBERT: jede volle Seite bringt einen Buchstaben zurück, das T hat er noch
  // Namen: ein Wort, höchstens 12 Zeichen, der Witz steht im Text. ruten: nur mit diesen Ruten. cm: Spanne. dick: Gramm bei 10 cm. Maß bei Fundstücken als fester Text
  const KLEIN = {
    moosforelle: { name: 'Moosling', ruten: [1], cm: [22, 46], dick: 11, preis: 30, text: 'Trägt hinten Moos. Vorne auch, aber da steht es ihm nicht.' },
    fluesterbarsch: { name: 'Flüsterer', cm: [12, 29], dick: 14, preis: 30, text: 'Sagt beim Anbeißen leise Entschuldigung.' },
    muschel: { name: 'Muschel', fund: 1, mass: '6 cm, sehr blank', preis: 40, text: 'Gutes Geld. Leider nur unter Plansch.' },
    nebelschleie: { name: 'Schleie', ruten: [1], cm: [20, 52], dick: 15, preis: 30, zeit: 'nacht', text: 'Man fängt sie öfter, als man sie sieht.' },
    schilfstecher: { name: 'Halmfisch', cm: [24, 61], dick: 5, preis: 30, text: 'Steht senkrecht im Schilf und hält das für ein Versteck. Es ist eins.' },
    klingel: { name: 'Klingel', fund: 1, mass: 'ein Ton, etwas nass', preis: 60, text: 'Aus Altried. Sie geht noch. Es stand nur lange keiner mehr davor.' },
    treidelkarpfen: { name: 'Treidling', ruten: [1], cm: [34, 78], dick: 17, preis: 40, text: 'Schwimmt nur, wenn ihn jemand zieht. Du ziehst gerade.' },
    strohbrasse: { name: 'Raschler', cm: [18, 41], dick: 13, preis: 30, zeit: 'tag', text: 'Schwimmt bei Wind lieber oben. Da raschelt es so schön.' },
    drachenschwanz: { name: 'Schweif', fund: 1, mass: '3 m, elf Schleifen', preis: 60, text: 'Der Drachen dazu fliegt noch. Er weiß nur nicht mehr, wo hinten ist.' },
    lachforelle: { name: 'Lachforelle', ruten: [2, 3], cm: [19, 44], dick: 10, preis: 50, text: 'Sie lacht nicht über dich. Sie lacht über das, was hinter dir steht.' },
    bettflunder: { name: 'Bettflunder', ruten: [1, 2], cm: [21, 55], dick: 12, preis: 50, zeit: 'nacht', text: 'Flach, warm und morgens nicht aus dem Loch zu kriegen.' },
    nieser: { name: 'Nieser', fund: 1, mass: 'ein halbes Hatschi', preis: 90, text: 'Gefroren. Beim Auftauen kommt der Rest. Halt ein Taschentuch bereit.' },
    lampenzander: { name: 'Funzler', ruten: [1], cm: [30, 72], dick: 9, preis: 50, text: 'Macht vorne Licht, damit er hinten nachkommt.' },
    dunkelbarsch: { name: 'Dunkling', cm: [15, 36], dick: 14, preis: 50, text: 'Hat wunderschöne Farben. Sagt er.' },
    haken: { name: 'Haken', fund: 1, mass: '4 cm, ziemlich krumm', preis: 90, text: 'Er hing an deinem. Irgendwo wundert sich jetzt jemand.' },
    kofferfisch: { name: 'Kofferfisch', ruten: [1], cm: [25, 58], dick: 19, preis: 60, text: 'Handgepäck. Im Fundbüro wollten sie ihn nicht, er hat gezappelt.' },
    ebbsprotte: { name: 'Ebbsprotte', cm: [9, 21], dick: 8, preis: 50, text: 'Kommt und geht zweimal am Tag. Die Flut richtet sich nach ihr.' },
    dienstag: { name: 'Dienstag', fund: 1, mass: '24 Stunden lang', preis: 120, text: 'Ein ganzer Dienstag, kaum benutzt. Hinten klebt noch etwas Montag.' },
    duenenhecht: { name: 'Dünenhecht', ruten: [1], cm: [38, 88], dick: 7, preis: 60, text: 'Wartet seit Jahren auf die Flut. Er sieht es ihr nicht nach.' },
    wunschbarsch: { name: 'Wünschel', cm: [13, 31], dick: 13, preis: 60, zeit: 'nacht', text: 'Du hast einen Wunsch frei. Er auch. Seiner ist naheliegend.' },
    wasser8: { name: 'Achtwasser', fund: 1, mass: 'eine Flasche voll', preis: 120, text: 'Siebenbrunn hat sieben Brunnen. Das hier ist aus dem anderen.' },
    aschenbutt: { name: 'Aschenbutt', ruten: [1], cm: [20, 47], dick: 12, preis: 60, text: 'Liegt tagsüber in der Asche. Einen Schuh hat er schon verloren.' },
    dampfmakrele: { name: 'Zischel', cm: [18, 42], dick: 8, preis: 60, zeit: 'nacht', text: 'Dampft, wenn man sie herausholt. Nicht vor Hitze. Sie ist einfach sauer.' },
    schwimmstein: { name: 'Bims', fund: 1, mass: 'faustgroß, wiegt fast nichts', preis: 120, text: 'Er geht nicht unter. Sag ihm bitte nicht, dass er ein Stein ist.' },
  };
  const RUTEN = [null,
    { id: 'angel_rute1', name: 'Weidenrute', satz: 'Lockt die Kleinen und die Neugierigen.', text: 'Biegt sich, wenn ein Fisch nur an sie denkt. Für die Kleinen.' },
    { id: 'angel_rute2', name: 'Summrute', satz: 'Summt, wenn unten etwas Größeres kommt.', text: 'Summt, wenn unten jemand ist. Bei Großen summt sie tiefer.' },
    { id: 'angel_rute3', name: 'Tiefenrute', satz: 'Reicht bis zu denen, die keiner mehr kennt.', text: 'Ihre Schnur reicht bis vorgestern. Dort stehen die ganz Großen.' },
  ];
  for (let n = 1; n < 4; n++) ITEMS[RUTEN[n].id] = { name: RUTEN[n].name, fach: 'besonderes', preis: 0, text: RUTEN[n].text };
  ITEMS.angel_buch = { name: 'Fangbuch', fach: 'besonderes', preis: 0, text: 'Acht Seiten, acht Länder. Vom Namen vorn ist nur ein T übrig.' };
  ITEMS.angel_schwimmer = { name: 'Schwimmer', fach: 'besonderes', preis: 0, text: 'Zwei Namen stehen darauf: Engelbert und deiner.' };
  for (const id in KLEIN) { const q = KLEIN[id]; ITEMS['angel_' + id] = { name: q.name, fach: q.fund ? 'besonderes' : 'zutaten', preis: q.preis, text: q.text }; }
  const landVon = {}; for (const l of LAND_IDS) for (const id of LAENDER[l].klein) landVon[id] = l;
  const orteVon = (l) => Object.keys(ORTE).filter(o => ORTE[o][0] === l), istEs = (e, was) => !!e[2] && e[2].split(' ').includes(was);
  const nass = (id) => { const q = ORTE[id]; return q && q[2] && q[2].zeichen || '~'; };
  // Eine Kreatur, die sonst erst durch Entwicklung entsteht, kommt nie jünger vor als dort
  const abLv = (name) => { const nr = wesenNr(name), w = WESEN[nr], v = w.k > 0 ? WESEN[nr - 1].evo : null; return v && v.lv ? v.lv : 1; };

  // ---------- Stand ----------
  // SP.angel = { rute zuletzt benutzt, b: { Beigabe: { n, cm, o } }, w: { 'Land:Name': { n, lv, o } }, halb: { Land: 1 }, voll: { Land: 1 }, s: Serie, wuerfe, ... }
  function stand() { const a = SP.angel || (SP.angel = {}); if (!a.b) a.b = {}; if (!a.w) a.w = {}; if (!a.halb) a.halb = {}; if (!a.voll) a.voll = {}; if (!a.rute) a.rute = 1; return a; }
  const hat = (n) => !!(SP && SP.beutel[RUTEN[n].id] > 0), ruten = () => [1, 2, 3].filter(hat), gold = () => SP.beutel.angel_schwimmer > 0;
  const kennt = (id) => !!stand().b[id], kenntW = (l, name) => !!stand().w[l + ':' + name];
  const vollZahl = () => LAND_IDS.filter(l => stand().voll[l]).length, tagNr = () => Math.floor((SP.zeit || 0) / 2400);
  const SERIE_MAX = 10, serie = () => { const s = SP.angel && SP.angel.s; return s && W && s.o === W.karte.id && s.x === W.s.x && s.y === W.s.y ? s.n : 0; };
  function serieHoch() { const a = stand(), n = serie(); a.s = { o: W.karte.id, x: W.s.x, y: W.s.y, n: Math.min(SERIE_MAX, n + (gold() ? 2 : 1)) }; }
  const serieEnde = () => { if (SP.angel) SP.angel.s = null; };
  const glanzLose = (n) => 1 + 2 * Math.min(SERIE_MAX, n);                   // so viele Lose auf 1 zu 8192, höchstens 21

  // ---------- Würfeln: Was hängt am Haken? rnd lässt sich für Messungen austauschen ----------
  const ANTEIL = { wesen: 0.7, klein: 0.2 };                                 // der Rest sind Fundstücke
  function ziehe(L, gewicht, rnd) { let s = 0; const G = L.map(e => { const g = gewicht(e); s += g; return g; }); let r = rnd() * s; for (let i = 0; i < L.length; i++) if ((r -= G[i]) < 0) return L[i]; return L[L.length - 1]; }
  const zeitFaktor = (was, n) => was === 'nacht' ? (n ? 1.5 : 0.5) : was === 'tag' ? (n ? 0.5 : 1.5) : 1;
  function wuerfle(o) {                              // o: ort, rute, serie, nacht, stelle (stiller Fleck), nebel, will (gesuchte Beigabe), hoechst (nichts, was viel stärker ist als dein Team: Weide zwei Level darunter, die anderen zwei darüber)
    const rnd = o.rnd || Math.random, [land, , z] = ORTE[o.ort], L = LAENDER[land], sp = o.rute === 1 && z && z.lv || L.lv[o.rute - 1], ein = (name, a) => { const lv = Math.max(abLv(name), Math.min(o.hoechst || 99, a[0] + Math.floor(rnd() * (a[1] - a[0] + 1)))); return { art: 'wesen', name, lv, land }; };
    if (o.stelle && o.rute > 1 && rnd() < 0.5) return Object.assign(ein(STELLE.wesen, [L.lv[1][0], L.lv[1][1]]), { stelle: 1, land: STELLE.land });
    if (o.will && rnd() < 0.45) return { art: KLEIN[o.will].fund ? 'fund' : 'klein', id: o.will, land };
    const r = rnd();
    if (r < ANTEIL.wesen) {
      const e = ziehe(L.wesen.filter(q => q[1][o.rute]), q => q[1][o.rute] * (istEs(q, 'selten') ? 1 + 0.3 * o.serie : 1) * zeitFaktor(istEs(q, 'nacht') ? 'nacht' : istEs(q, 'tag') ? 'tag' : '', o.nacht) * (o.nebel && q[0] === 'Bleicholm' ? 2 : 1), rnd);
      return ein(e[0], sp);
    }
    const K2 = L.klein.filter(id => !KLEIN[id].fund && (!KLEIN[id].ruten || KLEIN[id].ruten.includes(o.rute)));
    if (r < ANTEIL.wesen + ANTEIL.klein && K2.length) return { art: 'klein', id: ziehe(K2, id => zeitFaktor(KLEIN[id].zeit, o.nacht), rnd), land };
    return { art: 'fund', id: L.klein[2], land };
  }
  function messen(id, rute, rnd) { rnd = rnd || Math.random; const [a, b] = KLEIN[id].cm; let t = (rnd() + rnd() + rnd()) / 3; if (rute > 1) t = Math.max(t, (rnd() + rnd() + rnd()) / 3); const cm = Math.round(a + (b - a) * t); return cm; }
  const gewicht = (id, cm) => Math.max(5, Math.round(KLEIN[id].dick * Math.pow(cm / 10, 3) / 5) * 5), gramm = (g) => g >= 1000 ? (g / 1000).toFixed(1).replace('.', ',') + ' kg' : g + ' g';

  // ---------- Stille Stellen: an zwei Gewässern je Spieltag sechs Uferstellen, an denen das Wasser spiegelglatt liegt ----------
  const UFER = {};
  function ufer(id) {                                // alle Wasserfelder, die man vom Land aus vor sich haben kann
    if (UFER[id]) return UFER[id]; const k = KARTEN[id], N = nass(id), da = new Set(), L = [], z = (x, y) => (k.z[y] || [])[x], land = (x, y) => { const c = z(x, y); return c !== undefined && c !== '~' && !FEST.includes(c); };
    const o = (k.tore || []).map(t => [t[0], t[1]]); for (const [x, y] of o) da.add(x + ',' + y); while (o.length) { const [x, y] = o.pop(); for (const [a, b] of N4) { const p = (x + a) + ',' + (y + b); if (!da.has(p) && land(x + a, y + b)) { da.add(p); o.push([x + a, y + b]); } } }
    for (let y = 0; y < k.h; y++) for (let x = 0; x < k.w; x++) if (z(x, y) === N && !gesperrt(k, x, y) && N4.some(([a, b]) => da.has((x + a) + ',' + (y + b)))) L.push([x, y]); return UFER[id] = L;
  }
  function gesperrt(k, x, y) {                       // Rätselwasser, Strömung und alles, womit hier schon etwas anderes gemeint ist
    const p = x + ',' + y; if ((k.taten && k.taten[p]) || (k.strom && k.strom[p]) || (k.wasserTore || []).some(t => t[0] === x && t[1] === y)) return true;
    if (k.ebbe && k.ebbe.some(q => q[0] === x && q[1] === y)) return true; if (k.schalter && k.schalter.felder.some(F => F.some(q => q[0] === x && q[1] === y))) return true;
    if ((k.quallen || []).some(q => q[0] === x && q[1] === y)) return true; return !!(W && W.karte === k && W.verg && W.verg[0] === x && W.verg[1] === y);
  }
  function stellen(id, tag) {                        // jeden Spieltag woanders, weit genug auseinander
    if (!STELLE.orte.includes(id)) return []; const L = ufer(id), t = tag === undefined ? tagNr() : tag, M = L.map((p, i) => [hashI(i, t, 77 + id.length), p]).sort((a, b) => a[0] - b[0]), aus = [];
    for (const weit of [6, 4, 3, 2, 1]) for (const [, p] of M) { if (aus.length >= STELLE.zahl) break; if (!aus.some(q => Math.abs(q[0] - p[0]) + Math.abs(q[1] - p[1]) < weit)) aus.push(p); } return aus;
  }
  const istStelle = (id, x, y) => stellen(id).some(p => p[0] === x && p[1] === y);

  // ---------- Malen: 96 x 64 feine Punkte, Licht von links oben, farbige Kontur. Alle Fische schauen nach links ----------
  const T_ = (...h) => h.map(farbe3), css = (c) => 'rgb(' + c[0] + ',' + c[1] + ',' + c[2] + ')', B_ = 96, H_ = 64;
  const F = {
    moos: T_('#22402e', '#35603a', '#4f8246', '#74a854', '#a4cc6a', '#d8f0a0'), oliv: T_('#3a3a26', '#565634', '#787842', '#a09c56', '#c8c07a', '#ece6b0'), bauch: T_('#8c8468', '#b0a684', '#cec49e', '#e4dcba', '#f4eed6', '#fffdf0'),
    silber: T_('#4c5a78', '#6c7e9c', '#8fa2bc', '#b4c6d8', '#d8e6ee', '#ffffff'), nebel: T_('#5c6a74', '#7a8a92', '#98a8ac', '#b6c4c4', '#d4dedc', '#f2f8f6'), braun: T_('#4a2c24', '#6c4230', '#905e3c', '#b4804e', '#d4a86c', '#f0d49c'),
    stroh: T_('#7c5420', '#a4762a', '#c89a38', '#e6bc52', '#f8da80', '#fff4c0'), rosa: T_('#74385c', '#a05078', '#cc7498', '#ea9cb4', '#fac4d0', '#fff0f2'), rot: T_('#701f38', '#9c2a40', '#c83c48', '#e85c58', '#f88c78', '#ffc8b0'),
    himmel: T_('#3c5c9c', '#5480bc', '#78a6d8', '#a2caec', '#cce6f8', '#f6fdff'), warm: T_('#8c4a24', '#b86c2c', '#e09440', '#f6b864', '#ffd898', '#fff4d4'), eis: T_('#466c9c', '#6492c0', '#88b8dc', '#b0daf0', '#d8f2fc', '#ffffff'),
    lila: T_('#2e2456', '#463878', '#64529c', '#8a74c0', '#b49ee0', '#e4d6fa'), nacht: T_('#182444', '#243660', '#345080', '#4c70a4', '#78a0c8', '#b8dcf0'), glimm: T_('#1c5a7c', '#2484a0', '#38b4c0', '#60dcd4', '#a0f4e4', '#e8fff8'),
    tuerkis: T_('#126a74', '#1c8c94', '#30b0b0', '#5cd0c8', '#98eadc', '#dcfcf4'), leder: T_('#4a241c', '#6e3626', '#945034', '#b87048', '#d8986a', '#f4c89c'), sand: T_('#7a5a40', '#9a7650', '#bc9664', '#d8b880', '#eed4a4', '#fff0d0'),
    gold: T_('#7a5020', '#a47428', '#cc9c38', '#ecc454', '#fce488', '#fffbd0'), glut: T_('#8c2420', '#c03c20', '#ec6020', '#ff8c30', '#ffc050', '#fff0a0'), kohle: T_('#3a2834', '#4e3842', '#684c52', '#866466', '#a88480', '#d0aca0'),
    papier: T_('#9c8a6c', '#beac88', '#d8caa6', '#eae0c2', '#f8f2de', '#ffffff'), stein: T_('#5a5468', '#74708a', '#928ea4', '#b0acba', '#ccc8ce', '#e8e6e4'), warmstein: T_('#6e5648', '#8c705a', '#aa8c70', '#c6aa8a', '#dec6a4', '#f2e2c4'), holz: T_('#4a2c24', '#6a4030', '#8c583c', '#ae784e', '#cc9c68', '#e6c490'), messing: T_('#7a5020', '#9c6c28', '#c08c38', '#dcac50', '#f0cc78', '#fff0b4'), eisen: T_('#38384c', '#50526a', '#6e728a', '#9296aa', '#bcc0cc', '#eceef2'),
  };
  const punkt = (m, x, y, c) => { m.x.fillStyle = Array.isArray(c) ? css(c) : c; m.x.fillRect(Math.round(x), Math.round(y), 1, 1); };
  function kug(m, cx, cy, rx, ry, P, o) {
    o = o || {}; for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry, r = nx * nx + ny * ny; if (r >= 1) continue; let v = (o.v === undefined ? 0.58 : o.v) - nx * 0.22 - ny * 0.32 - Math.max(0, r - 0.5) * 0.4, Q = P; if (Math.hypot(nx + 0.38, ny + 0.45) < 0.22 && !o.matt) v += 0.3;
      if (o.fn) { const q = o.fn(nx, ny, v, x, y); if (q === null) continue; if (Array.isArray(q)) { Q = q[0]; v = q[1]; } else v = q; } punkt(m, x, y, tonVon(Q, v, x, y, 0.45));
    }
  }
  // Flosse: Fläche zwischen zwei Linien, mit Strahlen. a: Ansatz [[x, y], [x, y]], s: Spitzen [[x, y], ...]
  function flosse(m, a, s, P, o) {
    o = o || {}; const n = 40, an = (L, t) => { const q = t * (L.length - 1), i = Math.min(L.length - 2, Math.floor(q)), f = q - i; return [L[i][0] + (L[i + 1][0] - L[i][0]) * f, L[i][1] + (L[i + 1][1] - L[i][1]) * f]; }, strahl = o.strahl || 7;
    for (let i = 0; i <= n * 3; i++) { const t = i / (n * 3), [x0, y0] = an(a, t), [x1, y1] = an(s, t), l = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.6), welle = Math.abs(((t * strahl) % 1) - 0.5); for (let q = 0; q <= l; q++) { const f = q / l; if (o.zack && f > 1 - welle * o.zack) continue; const x = Math.round(x0 + (x1 - x0) * f), y = Math.round(y0 + (y1 - y0) * f); punkt(m, x, y, tonVon(P, (o.v || 0.5) + f * 0.3 - (welle < 0.13 ? 0.26 : 0) + (f > 0.86 ? 0.12 : 0), x, y, 0.3)); } }
  }
  // Fischleib. o: x0 Maul, x1 Schwanzansatz, cy, oben/unten halbe Höhe, form (0 Maul .. 1 Schwanz) -> 0..1, P Rücken, Q Bauch, grenze -1..1, fn(u, ny, v, x, y)
  const FORM = { forelle: t => Math.pow(Math.sin(Math.PI * Math.min(1, Math.pow(t, 0.72) * 0.9 + 0.05)), 0.8) * (1 - t * 0.12) + 0.05, barsch: t => Math.pow(Math.sin(Math.PI * Math.min(1, Math.pow(t, 0.62) * 0.92 + 0.05)), 0.85) + 0.02, hecht: t => Math.min(1, 0.22 + t * 2.1) * (t > 0.7 ? 1 - (t - 0.7) * 2.1 : 1), schlank: t => Math.pow(Math.sin(Math.PI * Math.min(1, t * 0.88 + 0.07)), 0.55) };
  function leib(m, o) {
    const f = o.form || FORM.forelle; for (let x = o.x0; x <= o.x1; x++) {
      const u = (x - o.x0) / (o.x1 - o.x0), h = f(u), cy = o.cy + (o.bogen ? Math.sin(u * Math.PI) * o.bogen : 0), a = cy - o.oben * h, b = cy + o.unten * h;
      for (let y = Math.round(a); y < Math.round(b); y++) {
        const ny = (y + 0.5 - cy) / (y < cy ? o.oben * h : o.unten * h), kante = Math.abs(ny); let v = 0.6 - ny * 0.3 - Math.max(0, kante - 0.72) * 0.7 - u * 0.06, Q = o.P; if (ny > -0.62 && ny < -0.4) v += 0.13;
        const g = o.grenze === undefined ? 0.28 : o.grenze; if (o.Q && ny > g + Math.sin(x / 3) * 0.05) { Q = o.Q; v = 0.78 - (ny - g) * 0.5; } else if (!o.glatt && u > 0.24 && u < 0.94 && ((x + (y & 2 ? 2 : 0)) % 4 === 0 && y % 2 === 0)) v -= 0.13;
        if (o.fn) { const q = o.fn(u, ny, v, x, y, Q); if (q === null) continue; if (Array.isArray(q)) { Q = q[0]; v = q[1]; } else if (q !== undefined) v = q; } punkt(m, x, y, tonVon(Q, v, x, y, 0.45));
      }
    }
    if (o.kiemen !== 0) { const kx = o.x0 + (o.x1 - o.x0) * (o.kiemen || 0.25), h = f(o.kiemen || 0.25); for (let q = -0.62; q < 0.7; q += 0.04) punkt(m, kx + (1 - q * q) * 3, o.cy + q * (q < 0 ? o.oben : o.unten) * h, o.P[1]); }
  }
  function auge(m, x, y, r, c, blick) { m.el(x, y, r + 1, r + 1, c || '#2a2438'); m.el(x, y, r, r, '#fffdf0'); const p = Math.max(1, r * 0.62), b = blick || [-0.3, 0]; m.el(x + b[0] * r, y + b[1] * r, p, p, '#2a2040'); punkt(m, x + b[0] * r - 1, y + b[1] * r - 1, '#ffffff'); }
  const maul = (m, x, y, l, c, neig) => { for (let i = 0; i < l; i++) punkt(m, x + i, y + Math.round(Math.sin(i / l * Math.PI) * (neig === undefined ? 1.4 : neig)), c || '#3a2438'); };
  const schwanz = (m, x, y, l, h, P, o) => flosse(m, [[x, y - 3], [x, y + 3]], (o && o.gabel === 0) ? [[x + l * 0.8, y - h], [x + l, y - h * 0.4], [x + l, y + h * 0.4], [x + l * 0.8, y + h]] : [[x + l, y - h], [x + l * 0.7, y - h * 0.4], [x + l * 0.5, y], [x + l * 0.7, y + h * 0.4], [x + l, y + h]], P, Object.assign({ strahl: 8 }, o));
  const zieh = (m, pts, d, P, v) => { for (let i = 0; i + 1 < pts.length; i++) { const [a, b] = pts[i], [c, e] = pts[i + 1], n = Math.ceil(Math.hypot(c - a, e - b) * 1.5) || 1, w = Math.abs(c - a) > Math.abs(e - b); for (let q = 0; q <= n; q++) { const x = a + (c - a) * q / n, y = b + (e - b) * q / n; for (let s = 0; s < d; s++) punkt(m, x + (w ? 0 : s - d / 2), y + (w ? s - d / 2 : 0), tonVon(P, (v === undefined ? 0.72 : v) - s / d * 0.45, Math.round(x), Math.round(y), 0.3)); } } };
  const bogen = (x0, y0, x1, y1, hub, n) => Array.from({ length: (n || 10) + 1 }, (_, i) => { const t = i / (n || 10); return [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t - Math.sin(t * Math.PI) * hub]; });

  const MAL = {
    moosforelle(m) {
      schwanz(m, 72, 32, 17, 13, F.oliv); flosse(m, [[34, 20], [50, 20]], [[38, 8], [54, 13]], F.oliv); flosse(m, [[52, 42], [62, 40]], [[56, 52], [66, 47]], F.oliv);
      leib(m, { x0: 10, x1: 74, cy: 32, oben: 14, unten: 13, P: F.oliv, Q: F.bauch, fn: (u, ny, v, x, y) => ny < 0.2 && u > 0.3 && hashI(x >> 1, y >> 1, 4) > 0.9 ? [F.rot, 0.6] : v }); flosse(m, [[32, 40], [38, 42]], [[36, 52], [45, 49]], F.bauch, { v: 0.3 });
      for (let i = 0; i < 46; i++) { const t = m.r(), x = 40 + t * 38, y = 32 - 14 * FORM.forelle((x - 10) / 64) + m.r() * 9 - 2; kug(m, x, y, 2 + m.r() * 2.2, 1.6 + m.r() * 1.6, F.moos, { v: 0.5 + m.r() * 0.2, matt: 1 }); } for (const [x, y] of [[50, 17], [61, 21], [70, 26]]) { zieh(m, [[x, y], [x + 1, y - 5]], 1, F.moos, 0.8); kug(m, x + 1.5, y - 6, 1.8, 1.8, F.rosa); }
      for (let i = 0; i < 5; i++) kug(m, 13 + i * 2.2, 23 - i * 0.9, 1.8, 1.3, F.moos, { matt: 1 }); auge(m, 21, 28, 3); maul(m, 11, 34, 8);
    },
    fluesterbarsch(m) {
      flosse(m, [[30, 18], [56, 19]], [[32, 5], [40, 7], [50, 9], [60, 14]], F.moos, { zack: 0.34, strahl: 7 }); schwanz(m, 70, 33, 16, 12, F.rot, { gabel: 0 }); flosse(m, [[48, 46], [60, 43]], [[52, 57], [65, 50]], F.rot);
      leib(m, { x0: 12, x1: 72, cy: 33, oben: 17, unten: 15, form: FORM.barsch, P: F.moos, Q: F.bauch, grenze: 0.34, fn: (u, ny, v, x) => u > 0.28 && u < 0.9 && ny < 0.45 && ((x + ny * 2) % 11 + 11) % 11 < 4 ? v - 0.3 : v });
      flosse(m, [[34, 38], [38, 41]], [[46, 44], [44, 51]], F.rot); auge(m, 24, 28, 3.4, '#2a3a2a', [-0.2, -0.3]); m.el(13, 36, 2.2, 1.8, '#5a2a38'); m.el(13, 35.6, 1.2, 0.9, '#9c4c5c');
      zieh(m, [[13, 40], [9, 47]], 2, F.moos, 0.9); zieh(m, [[8, 46], [8, 41], [10, 37]], 2, F.moos, 0.95); for (const [x, y, r] of [[5, 29, 1.4], [3, 24, 1]]) m.el(x, y, r, r, '#d8f2f0');
    },
    muschel(m) {
      const P = F.rosa; for (let y = 8; y < 54; y++) for (let x = 14; x < 84; x++) { const dx = x - 49, dy = y - 52, w = Math.atan2(-dy, dx), r = Math.hypot(dx, dy * 1.08); if (dy > 0 || r > 43 - Math.abs(Math.sin(w * 9)) * 3.4 || r < 3 || w < 0.24 || w > 2.9) continue; const q = Math.abs(((w * 9 / Math.PI) % 1 + 1) % 1 - 0.5) * 2, v = 0.42 + q * 0.34 + (r / 43) * 0.14 - (x - 49) / 200 - (Math.abs(r % 11 - 5) < 0.8 ? 0.13 : 0); punkt(m, x, y, tonVon(r > 33 ? P : r > 20 ? F.warm : F.papier, v, x, y, 0.4)); }
      kug(m, 49, 53, 11, 5, F.rosa, { v: 0.5 }); for (const [x, y, l] of [[32, 24, 8], [30, 30, 4]]) { zieh(m, [[x, y], [x + l * 0.7, y - l]], 2, F.papier, 1); }
      for (const [x, y, s] of [[70, 12, 5], [80, 24, 3], [22, 12, 3]]) { m.re(x - s, y, s * 2 + 1, 1, '#fff6d8'); m.re(x, y - s, 1, s * 2 + 1, '#fff6d8'); }
    },
    nebelschleie(m) {
      schwanz(m, 72, 34, 16, 12, F.nebel, { gabel: 0 }); flosse(m, [[38, 20], [56, 21]], [[42, 9], [58, 13]], F.nebel);
      leib(m, { x0: 11, x1: 74, cy: 34, oben: 15, unten: 14, form: FORM.barsch, P: F.nebel, Q: F.papier, grenze: 0.42, glatt: 1, fn: (u, ny, v, x, y) => v + (rausch2(x, y, 9, 4) - 0.5) * 0.26 }); auge(m, 23, 30, 2.8, '#4a5660'); maul(m, 12, 37, 7, '#4a5660'); zieh(m, bogen(14, 39, 10, 48, 1), 1, F.nebel, 0.5); zieh(m, bogen(18, 40, 17, 50, 1), 1, F.nebel, 0.5);
    },
    schilfstecher(m) {
      const S = (x, h, k) => { zieh(m, [[x, 62], [x + 1, 62 - h]], 2, F.moos, 0.6); if (k) { for (let i = 0; i < 13; i++) m.re(x - 1, 62 - h - i, 4, 1, ['#6a4030', '#8c583c', '#ae784e'][i % 3 === 0 ? 2 : i % 2]); } }; S(24, 34, 1); S(74, 38, 1); S(66, 26); S(32, 24); S(84, 22); S(16, 20);
      const P = F.oliv; for (let y = 3; y < 60; y++) { const t = (y - 3) / 57, w = t < 0.26 ? 1.6 + t * 6 : t < 0.8 ? 5.6 - Math.abs(t - 0.45) * 5 : 4 - (t - 0.8) * 14; for (let x = Math.round(48 - w); x < 48 + w; x++) { const nx = (x + 0.5 - 48) / w, gurt = t > 0.3 && t < 0.86 && y % 7 < 2; punkt(m, x, y, tonVon(nx > 0.45 ? F.bauch : P, 0.62 - nx * 0.3 - (gurt ? 0.24 : 0), x, y, 0.4)); } }
      flosse(m, [[52, 32], [52, 42]], [[62, 30], [60, 44]], F.oliv); flosse(m, [[44, 25], [44, 30]], [[37, 26], [38, 33]], F.oliv); flosse(m, [[46, 56], [50, 56]], [[42, 63], [54, 63]], F.oliv); auge(m, 46.5, 18, 2.2, '#3a3a26', [0, 0]);
      for (const y of [58, 61]) for (let x = 12; x < 90; x++) if ((x * 7 + y) % 11 > 3) punkt(m, x, y, y > 59 ? '#7fb0ac' : '#bfe0d8');
    },
    klingel(m) {
      kug(m, 48, 34, 30, 20, F.holz, { matt: 1, v: 0.42, fn: (nx, ny, v, x, y) => v + (rausch2(x, y * 3, 9, 6) - 0.5) * 0.3 }); kug(m, 47, 31, 21, 16, F.messing); kug(m, 47, 30, 14, 10.5, F.messing, { v: 0.5 }); kug(m, 47, 29, 6, 5, F.rosa, { v: 0.66 }); for (const a of [0, 1, 2, 3]) { const x = 48 + Math.cos(a * 1.57 + 0.78) * 24, y = 34 + Math.sin(a * 1.57 + 0.78) * 15; m.el(x, y, 1.6, 1.6, '#5a4028'); punkt(m, x - 1, y - 1, '#f0cc78'); }
      for (const [x, y] of [[68, 45], [73, 40], [30, 48], [24, 42]]) { kug(m, x, y, 4, 2.6, F.moos, { matt: 1 }); } for (const r of [27, 33]) for (let w = -1.1; w < -0.35; w += 0.04) punkt(m, 47 + Math.cos(w) * r * 1.1, 28 + Math.sin(w) * r * 0.9, '#f8e8b0'); for (const [x, y] of [[40, 54], [57, 55]]) { m.re(x, y, 2, 4, '#9cd4dc'); m.re(x, y + 4, 2, 2, '#d8f2f4'); }
    },
    treidelkarpfen(m) {
      schwanz(m, 74, 35, 16, 14, F.warm); flosse(m, [[34, 16], [62, 21]], [[38, 5], [50, 9], [66, 13]], F.warm); leib(m, { x0: 11, x1: 76, cy: 35, oben: 19, unten: 16, form: FORM.barsch, P: F.warm, Q: F.bauch, grenze: 0.4, fn: (u, ny, v, x, y) => u > 0.28 && u < 0.92 && ny < 0.4 ? v - (((x + (Math.floor(y / 5) % 2) * 4) % 8 < 1.2 || y % 5 === 0) ? 0.16 : -0.04) : v });
      flosse(m, [[34, 46], [42, 49]], [[40, 59], [52, 56]], F.warm); auge(m, 23, 31, 3); maul(m, 11, 39, 6, '#6a3424'); zieh(m, bogen(14, 41, 11, 50, 1), 1, F.warm, 0.4); zieh(m, bogen(18, 43, 18, 52, -1), 1, F.warm, 0.4);
      for (let y = 17; y < 51; y++) { const b = 1 - Math.pow((y - 34) / 19, 2) * 0.4; m.re(45 + b * 2, y, 4, 1, y % 4 < 2 ? '#d8c08c' : '#a88850'); } zieh(m, bogen(48, 20, 92, 4, -6), 2, F.sand, 0.8); kug(m, 49, 20, 3.4, 3, F.sand);
    },
    strohbrasse(m) {
      flosse(m, [[36, 15], [56, 18]], [[40, 3], [50, 5], [60, 11]], F.stroh, { zack: 0.4, strahl: 9 }); flosse(m, [[72, 30], [72, 38]], [[90, 18], [86, 26], [82, 34], [87, 42], [90, 52]], F.stroh, { zack: 0.4, strahl: 11 }); flosse(m, [[44, 50], [60, 46]], [[48, 61], [66, 54]], F.stroh, { zack: 0.4, strahl: 8 });
      leib(m, { x0: 13, x1: 74, cy: 34, oben: 21, unten: 18, form: FORM.barsch, P: F.stroh, grenze: 2, glatt: 1, fn: (u, ny, v, x, y) => u > 0.24 ? v + (rausch2(x / 5, y + u * 6, 1.6, 7) - 0.5) * 0.6 : v }); for (const x of [40, 56]) for (let y = 14; y < 54; y++) if (Math.abs(y - 34) < 20 - (x - 40) * 0.12) m.re(x + Math.round(Math.sin((y - 34) / 14) * 0 + Math.cos((y - 34) / 13) * 3), y, 2, 1, y % 3 ? '#c84a44' : '#f08a70');
      auge(m, 24, 29, 3.2); maul(m, 14, 37, 7, '#6a4420'); for (const [x, y] of [[82, 8], [74, 56], [90, 58]]) zieh(m, [[x, y], [x + 6, y - 3]], 1, F.stroh, 0.9);
    },
    drachenschwanz(m) {
      const L = []; for (let i = 0; i <= 60; i++) { const t = i / 60; L.push([8 + t * 80, 32 + Math.sin(t * 8.4) * 17 * (1 - t * 0.25)]); } zieh(m, L, 2, F.papier, 0.7); const C = [F.rot, F.gold, F.tuerkis, F.rosa, F.moos, F.himmel];
      for (let n = 0; n < 6; n++) { const i = 5 + n * 10, [x, y] = L[i], [a, b] = L[i + 1], w = Math.atan2(b - y, a - x) + Math.PI / 2, P = C[n], c = Math.cos(w), s = Math.sin(w); for (const d of [-1, 1]) flosse(m, [[x, y], [x + 1, y + 1]], [[x + (c * 10 + s * 4) * d, y + (s * 10 - c * 4) * d], [x + (c * 10 - s * 4) * d, y + (s * 10 + c * 4) * d]], P, { strahl: 3 }); kug(m, x, y, 2.6, 2.6, P, { v: 0.7 }); }
    },
    lachforelle(m) {
      schwanz(m, 72, 32, 17, 13, F.rosa); flosse(m, [[36, 20], [52, 20]], [[42, 9], [56, 13]], F.rosa); flosse(m, [[50, 43], [60, 41]], [[54, 53], [66, 48]], F.rosa); leib(m, { x0: 10, x1: 74, cy: 32, oben: 14, unten: 14, P: F.silber, Q: F.rosa, grenze: 0.1, fn: (u, ny, v, x, y) => ny < 0 && u > 0.3 && hashI(x >> 1, y >> 1, 9) > 0.9 ? [F.nacht, 0.5] : v });
      flosse(m, [[34, 40], [40, 42]], [[36, 54], [48, 50]], F.rosa); m.el(18, 36, 7, 5.6, '#7a2c44'); vieleck(m, [[10, 26], [27, 31], [27, 34], [10, 33]], css(F.silber[4])); m.el(19, 38.6, 4.6, 2.6, '#f08a98'); m.re(12, 33, 13, 1, '#fffdf0'); m.re(13, 34, 11, 1, '#fffdf0');
      for (const [x, y] of [[21, 25], [30, 27]]) { for (let i = -3; i < 4; i++) punkt(m, x + i, y - Math.round((9 - i * i) / 4), '#2a2438'); for (let i = -2; i < 3; i++) punkt(m, x + i, y - Math.round((4 - i * i) / 3) - 1, '#2a2438'); } m.el(27, 23, 1.2, 1.8, '#a8e0f4'); m.el(33, 22, 1, 1.4, '#a8e0f4');
    },
    bettflunder(m) {
      const C = [F.eis, F.rosa, F.himmel, F.papier]; flosse(m, [[16, 40], [76, 40]], [[8, 47], [26, 56], [48, 59], [70, 55], [84, 46]], F.eis, { strahl: 16, v: 0.62 }); flosse(m, [[18, 24], [74, 24]], [[10, 17], [28, 8], [48, 5], [68, 9], [82, 18]], F.eis, { strahl: 16, v: 0.62 }); schwanz(m, 78, 32, 14, 10, F.eis, { gabel: 0 });
      kug(m, 46, 32, 36, 19, F.eis, { matt: 1, fn: (nx, ny, v, x, y) => { const a = Math.floor((x + y) / 11), b = Math.floor((x - y + 200) / 11), e = (((x + y) % 11) + 11) % 11 < 1 || (((x - y + 200) % 11) + 11) % 11 < 1; return nx < -0.52 ? [F.papier, v + 0.24] : [C[(a * 3 + b) % 4], v + 0.12 - (e ? 0.24 : 0)]; } }); zieh(m, bogen(28, 15, 28, 49, 0), 2, F.papier, 0.95);
      for (const [x, y] of [[17, 26], [20, 35]]) for (let i = -3; i < 4; i++) punkt(m, x + i, y + Math.round((9 - i * i) / 5), '#466c9c'); maul(m, 11, 33, 4, '#a05078', 1); for (const [x, y, s] of [[4, 18, 3], [1, 8, 4]]) { m.re(x, y, s, 1, '#b0daf0'); for (let i = 0; i < s; i++) punkt(m, x + s - 1 - i, y + 1 + i, '#b0daf0'); m.re(x, y + s, s, 1, '#b0daf0'); }
    },
    nieser(m) {
      const E = F.eis; for (let y = 8; y < 56; y++) for (let x = 22; x < 76; x++) { const e = Math.min(x - 22, 75 - x, y - 8, 55 - y), k = Math.min(x - 22, 75 - x) + Math.min(y - 8, 55 - y); if (k < 5) continue; const oben = y - 8 < 11 - (x - 22) * 0.03, seit = x > 64; let v = oben ? 0.86 : seit ? 0.44 : 0.64; v += (rausch2(x, y, 14, 3) - 0.5) * 0.26 - (e < 2 ? -0.16 : 0); punkt(m, x, y, tonVon(E, v, x, y, 0.4)); }
      for (let n = 0; n < 34; n++) { const w = n / 34 * 6.283, l = 9 + (n % 3) * 4 + m.r() * 3, x = 45 + Math.cos(w) * l * 1.15, y = 38 + Math.sin(w) * l * 0.8; if (y > 20 && y < 54 && x > 25 && x < 64) kug(m, x, y, 1.8, 1.6, F.papier, { v: 0.9 }); } kug(m, 45, 38, 8.6, 7, F.papier, { v: 0.84 }); for (const w of [0.3, 1.5, 2.6, 3.8, 5.1]) zieh(m, [[45 + Math.cos(w) * 9, 38 + Math.sin(w) * 6], [45 + Math.cos(w) * 15, 38 + Math.sin(w) * 11]], 2, F.papier, 0.95);
      zieh(m, [[28, 23], [28, 40]], 2, F.papier, 1); zieh(m, [[32, 23], [32, 30]], 1, F.papier, 1); for (const x of [30, 48, 66]) { m.re(x, 56, 3, 3, '#88b8dc'); m.re(x + 1, 59, 1, 3, '#b0daf0'); } kug(m, 48, 9, 16, 3, F.papier, { v: 0.95, matt: 1 });
    },
    lampenzander(m) {
      schwanz(m, 74, 38, 15, 11, F.lila); flosse(m, [[40, 28], [62, 29]], [[42, 16], [54, 17], [68, 23]], F.lila, { zack: 0.35, strahl: 8 }); leib(m, { x0: 16, x1: 76, cy: 38, oben: 13, unten: 13, form: FORM.hecht, P: F.lila, Q: F.nacht, grenze: 0.36, fn: (u, ny, v) => v + Math.max(0, 0.36 - u) * 0.9 - 0.1 }); flosse(m, [[40, 47], [48, 48]], [[44, 58], [56, 55]], F.lila);
      const g = m.x.createRadialGradient(11, 17, 1, 11, 17, 15); g.addColorStop(0, 'rgba(255,236,150,0.95)'); g.addColorStop(1, 'rgba(255,214,110,0)'); zieh(m, bogen(34, 27, 12, 14, 12), 2, F.lila, 0.8); m.x.fillStyle = g; m.x.fillRect(0, 0, 30, 34); kug(m, 11, 17, 4.6, 5.4, F.gold, { v: 0.9 }); m.re(8, 11, 7, 2, '#7a5020'); m.re(9, 22, 5, 2, '#7a5020'); auge(m, 29, 34, 3.2, '#2e2456', [-0.4, -0.3]); maul(m, 16, 41, 12, '#b8dcf0'); for (const x of [18, 21, 24]) m.re(x, 42, 1, 2, '#ffffff');
    },
    dunkelbarsch(m) {
      schwanz(m, 72, 34, 16, 13, F.nacht); flosse(m, [[34, 17], [58, 20]], [[36, 5], [48, 7], [62, 13]], F.nacht, { zack: 0.32 }); flosse(m, [[48, 47], [60, 44]], [[52, 58], [66, 51]], F.nacht); leib(m, { x0: 12, x1: 74, cy: 34, oben: 18, unten: 16, form: FORM.barsch, P: F.nacht, Q: F.lila, grenze: 0.5, fn: (u, ny, v, x, y) => { const n = hashI(x >> 2, y >> 2, 6); return u > 0.32 && n > 0.88 && Math.abs(ny) < 0.8 ? [n > 0.96 ? F.gold : n > 0.92 ? F.glimm : F.rosa, 0.5] : v - 0.16; } });
      flosse(m, [[34, 40], [39, 42]], [[48, 42], [46, 51]], F.lila); auge(m, 25, 30, 4.4, '#182444', [-0.1, 0]); maul(m, 13, 39, 6, '#78a0c8');
    },
    haken(m) {
      const P = F.eisen, L = []; for (let y = 8; y <= 36; y++) L.push([58, y]); for (let w = 0; w <= Math.PI; w += 0.12) L.push([45 + Math.cos(w) * 13, 36 + Math.sin(w) * 14]); L.push([32, 30]); L.push([33, 24]); zieh(m, L, 4, P, 0.8); vieleck(m, [[31, 25], [35, 22], [41, 30], [35, 29]], css(P[3])); for (let w = 0; w < 6.3; w += 0.1) for (const r of [3, 4]) punkt(m, 58 + Math.cos(w) * r, 6 + Math.sin(w) * r, P[r === 3 ? 2 : 4]);
      zieh(m, bogen(58, 3, 95, 12, -9, 14), 1, F.papier, 0.8); for (const [x, y, r] of [[49, 38, 3], [54, 47, 2.4]]) kug(m, x, y, r, r, F.braun, { v: 0.5, matt: 1 }); kug(m, 24, 48, 6, 6.6, F.rot); kug(m, 24, 51, 5.8, 4, F.papier, { v: 0.8 }); m.re(23, 38, 2, 4, '#7a5020'); zieh(m, bogen(24, 38, 34, 24, 3), 1, F.papier, 0.8);
    },
    kofferfisch(m) {
      schwanz(m, 74, 34, 15, 11, F.leder); for (let y = 14; y < 55; y++) for (let x = 11; x < 77; x++) { const e = Math.min(x - 11, 76 - x) + Math.min(y - 14, 54 - y), k = Math.min(x - 11, 76 - x, y - 14, 54 - y); if (e < 5) continue; const eck = e < 17 && k < 13; let v = 0.62 - (y - 34) / 90 - (x - 44) / 260 + (rausch2(x, y, 5, 7) - 0.5) * 0.24, P = F.leder; if (eck) { P = F.messing; v += 0.06; } if (k < 2) v -= 0.12; if (k === 4 && (x + y) % 4 < 2 && !eck) { P = F.papier; v = 0.6; } if (y === 33 || y === 34) v -= 0.34; punkt(m, x, y, tonVon(P, v, x, y, 0.4)); }
      for (const x of [33, 58]) { m.re(x, 15, 5, 39, '#6e3626'); m.re(x, 15, 1, 39, '#d8986a'); m.re(x - 1, 31, 7, 7, '#dcac50'); m.re(x + 1, 33, 3, 3, '#7a5020'); } zieh(m, bogen(38, 14, 58, 14, 8), 4, F.leder, 0.7); flosse(m, [[46, 50], [54, 50]], [[44, 61], [60, 61]], F.leder); flosse(m, [[45, 36], [47, 42]], [[56, 36], [54, 46]], F.leder); auge(m, 22, 28, 3.8, '#4a241c'); m.el(11, 42, 3, 2.6, '#7a2c34'); m.el(10.6, 42, 1.6, 1.2, '#e88a88');
      vieleck(m, [[62, 42], [73, 40], [74, 48], [63, 50]], '#d8eef0'); m.re(65, 44, 6, 1, '#4c70a4'); m.re(65, 46, 5, 1, '#4c70a4');
    },
    ebbsprotte(m) {
      schwanz(m, 66, 26, 13, 9, F.tuerkis); leib(m, { x0: 16, x1: 68, cy: 26, oben: 10, unten: 10, form: FORM.schlank, P: F.tuerkis, Q: F.silber, grenze: 0.05 }); flosse(m, [[38, 17], [48, 17]], [[42, 9], [52, 12]], F.tuerkis); auge(m, 25, 23, 2.8); maul(m, 16, 28, 6, '#126a74');
      kug(m, 44, 27, 6, 6, F.papier, { v: 0.9 }); zieh(m, [[44, 27], [44, 23]], 1, F.nacht, 0.4); zieh(m, [[44, 27], [47, 28]], 1, F.nacht, 0.4); for (let i = 0; i < 4; i++) punkt(m, 44 + [0, 5, 0, -5][i], 27 + [-5, 0, 5, 0][i], '#a47428');
      for (let y = 42; y < 58; y++) for (let x = 6; x < 90; x++) { const h = 47 + Math.sin(x / 7) * 3.4; if (y < h) continue; if (y > 55 + Math.sin(x / 5) * 1.5) continue; punkt(m, x, y, y < h + 1.6 ? '#f4fffc' : tonVon(F.tuerkis, 0.7 - (y - 47) / 22 + Math.sin(x / 7 + y) * 0.08, x, y, 0.4)); }
    },
    dienstag(m) {
      for (let y = 7; y < 58; y++) for (let x = 24; x < 74; x++) { const s = (y - 32) * 0.05, X = x + s, welle = Math.sin(y / 6) * 0.05, rest = y > 52 && x < 34 + (58 - y); if (rest) continue; punkt(m, X, y, tonVon(y < 20 ? F.rot : F.papier, (y < 20 ? 0.62 : 0.82) + welle + (rausch2(x, y, 12, 5) - 0.5) * 0.2 - (x > 71 ? 0.14 : 0), x, y, 0.4)); }
      for (const x of [31, 40, 49, 58, 67]) { m.el(x, 8, 2, 2, '#5a2430'); zieh(m, bogen(x, 8, x + 1, 2, 1), 2, F.eisen, 0.9); } const D = ['1110.0111', '1001.0010', '1001.0010', '1001.0010', '1110.0111']; D.forEach((r, j) => [...r].forEach((c, i) => c === '1' && m.re(35 + i * 3 + (i > 4 ? 1 : 0), 26 + j * 3, 3, 3, '#345080'))); m.re(34, 45, 30, 1, '#beac88'); m.re(34, 48, 24, 1, '#beac88');
      zieh(m, [[24, 56], [30, 55], [33, 51]], 2, F.papier, 0.5); for (const [x, y] of [[24, 24], [73, 38], [28, 46]]) kug(m, x, y, 3.4, 2, F.moos, { matt: 1 }); for (const [x, y] of [[66, 58], [50, 60]]) { m.re(x, y, 2, 3, '#98d8e0'); }
    },
    duenenhecht(m) {
      schwanz(m, 78, 33, 13, 10, F.sand); flosse(m, [[60, 25], [70, 26]], [[64, 14], [76, 19]], F.sand); flosse(m, [[60, 40], [70, 39]], [[64, 50], [76, 45]], F.sand); leib(m, { x0: 5, x1: 80, cy: 33, oben: 10, unten: 9, form: FORM.hecht, P: F.sand, Q: F.papier, grenze: 0.42, fn: (u, ny, v, x) => u > 0.3 && ny < 0.42 ? v - (Math.sin(x / 2.6 + Math.sin(ny * 3) * 2) > 0.5 ? 0.18 : 0) : v });
      flosse(m, [[34, 40], [40, 41]], [[36, 50], [48, 47]], F.sand); auge(m, 25, 29, 2.8, '#7a5a40', [-0.3, 0.2]); m.re(21, 25, 8, 1, '#7a5a40'); maul(m, 5, 34, 17, '#7a5a40', 0.6); for (const x of [8, 12, 16]) m.re(x, 35, 1, 2, '#ffffff'); for (let x = 4; x < 92; x++) { const h = 57 + Math.sin(x / 8) * 2.4; for (let y = Math.round(h); y < 62; y++) punkt(m, x, y, tonVon(F.sand, 0.86 - (y - h) * 0.08, x, y, 0.4)); }
    },
    wunschbarsch(m) {
      flosse(m, [[32, 17], [56, 18]], [[30, 3], [42, 5], [54, 5], [66, 10]], F.gold, { strahl: 8 }); flosse(m, [[70, 28], [70, 38]], [[92, 8], [84, 22], [78, 33], [84, 44], [92, 58]], F.gold, { strahl: 10 }); flosse(m, [[46, 49], [58, 46]], [[52, 62], [70, 56]], F.gold); leib(m, { x0: 12, x1: 72, cy: 33, oben: 18, unten: 17, form: FORM.barsch, P: F.nacht, Q: F.gold, grenze: 0.36 });
      const S = (x, y, r) => { for (let q = -r; q <= r; q++) { m.re(x - (r - Math.abs(q)) * 0.34, y + q, Math.max(1, (r - Math.abs(q)) * 0.7), 1, '#fff6c0'); m.re(x + q, y - (r - Math.abs(q)) * 0.34, 1, Math.max(1, (r - Math.abs(q)) * 0.7), '#fff6c0'); } }; S(42, 26, 5); S(54, 33, 4); S(60, 24, 3); S(47, 39, 2); S(34, 35, 2); flosse(m, [[32, 39], [37, 42]], [[42, 50], [48, 45]], F.gold); auge(m, 24, 28, 3.8, '#182444', [0, -0.35]); maul(m, 13, 37, 6, '#7a5020'); for (const [x, y] of [[8, 12], [82, 34], [16, 54]]) { m.re(x - 2, y, 5, 1, '#fce488'); m.re(x, y - 2, 1, 5, '#fce488'); }
    },
    wasser8(m) {
      for (let y = 4; y < 60; y++) for (let x = 24; x < 72; x++) { const h = y < 12 ? 6 : y < 20 ? 6 + (y - 12) * 1.7 : 20, nx = (x + 0.5 - 48) / h; if (Math.abs(nx) >= 1 || (y > 57 && Math.abs(nx) > 0.9)) continue; if (y < 9) { punkt(m, x, y, tonVon(F.holz, 0.7 - nx * 0.3, x, y)); continue; } const nass = y > 21 + Math.sin(x / 4) * 0.8, rand = Math.abs(nx) > 0.86; punkt(m, x, y, tonVon(nass ? F.tuerkis : F.eis, (nass ? 0.62 : 0.86) - nx * 0.24 - (y - 30) / 160 + (rand ? 0.18 : 0), x, y, 0.4)); }
      zieh(m, [[35, 24], [34, 50]], 3, F.papier, 1); m.re(40, 27, 22, 24, '#f8f2de'); m.re(40, 27, 22, 1, '#beac88'); m.re(40, 50, 22, 1, '#beac88'); for (const y of [33, 43]) for (let w = 0; w < 6.3; w += 0.08) for (const r of [3, 4, 5]) punkt(m, 51 + Math.cos(w) * r, y + Math.sin(w) * r * (y > 40 ? 1.1 : 0.9), r === 5 ? '#4c70a4' : '#345080'); for (const [x, y] of [[29, 40], [66, 32], [64, 54]]) m.el(x, y, 1.4, 1.4, '#e8fffa'); zieh(m, bogen(41, 14, 56, 14, -2), 2, F.sand, 0.7);
    },
    aschenbutt(m) {
      const S = { strahl: 15, v: 0.56 }; flosse(m, [[13, 35], [70, 35]], [[6, 41], [22, 50], [42, 53], [62, 49], [76, 41]], F.stein, S); flosse(m, [[15, 19], [68, 19]], [[8, 12], [24, 4], [42, 1], [60, 4], [74, 13]], F.stein, S); schwanz(m, 71, 27, 14, 10, F.stein, { gabel: 0 });
      kug(m, 41, 27, 34, 16, F.kohle, { matt: 1, v: 0.54, fn: (nx, ny, v, x, y) => v + (rausch2(x, y, 5, 21) - 0.5) * 0.3 }); for (const [x, y, r] of [[37, 19, 3.4], [51, 33, 4], [57, 21, 2.8], [38, 36, 2.4], [66, 28, 2.2], [47, 25, 1.6]]) { m.el(x, y, r + 1, r * 0.8 + 1, '#4e3842'); m.el(x, y, r, r * 0.8, '#b0acba'); m.el(x - 0.5, y - 0.6, r * 0.55, r * 0.45, '#e8e6e4'); }
      auge(m, 17, 20, 3.2, '#3a2834', [-0.2, 0.2]); auge(m, 22, 30, 3, '#3a2834', [-0.2, 0.1]); maul(m, 8, 30, 6, '#3a2834', -1.2); for (const [x, y, r] of [[10, 58, 5], [20, 60, 6], [31, 59, 5], [42, 61, 5]]) kug(m, x, y, r, r * 0.5, F.kohle, { matt: 1, v: 0.6 });
      vieleck(m, [[64, 46], [68, 45], [73, 50], [81, 56], [89, 57], [92, 60], [91, 62], [77, 62], [70, 56], [68, 62], [65, 62]], '#78a6d8'); vieleck(m, [[65, 47], [68, 46], [73, 51], [81, 57], [89, 58], [90, 60], [78, 60], [70, 54], [67, 52], [66, 58]], '#cce6f8'); zieh(m, [[67, 48], [73, 54], [79, 58]], 1, F.papier, 1); for (const [x, y] of [[84, 48], [58, 56]]) { m.re(x - 2, y, 5, 1, '#fff6d8'); m.re(x, y - 2, 1, 5, '#fff6d8'); }
    },
    dampfmakrele(m) {
      schwanz(m, 74, 40, 16, 13, F.nacht); flosse(m, [[34, 31], [46, 31]], [[36, 21], [50, 25]], F.nacht, { zack: 0.25 }); flosse(m, [[56, 50], [66, 47]], [[60, 57], [70, 52]], F.silber); for (const x of [58, 63, 68]) flosse(m, [[x, 34], [x + 3, 35]], [[x + 3, 29], [x + 6, 31]], F.nacht);
      leib(m, { x0: 8, x1: 76, cy: 40, oben: 11, unten: 11, form: FORM.schlank, P: F.nacht, Q: F.silber, grenze: 0.02, fn: (u, ny, v, x) => ny < 0 && u > 0.26 && ((x + Math.sin(ny * 7) * 3) % 7 + 7) % 7 < 3 ? [F.tuerkis, v + 0.05] : v }); flosse(m, [[30, 44], [36, 45]], [[42, 49], [40, 54]], F.silber);
      auge(m, 19, 37, 3, '#182444', [-0.3, 0.2]); zieh(m, [[14, 32], [23, 35]], 2, F.nacht, 0.1); maul(m, 9, 44, 8, '#182444', -1.6); for (const [x, y, r] of [[24, 22, 4], [28, 14, 5.4], [25, 6, 3.6], [44, 15, 3.6], [47, 8, 4.6], [62, 22, 3.4], [66, 14, 4.6], [63, 6, 3]]) kug(m, x, y, r * 1.15, r * 0.85, F.papier, { v: 0.92, matt: 1 });
    },
    schwimmstein(m) {
      for (const [x, y, u, w, v] of [[62, 32, 15, 14, 0.56], [32, 33, 14, 13, 0.7], [46, 29, 21, 20, 0.7], [58, 20, 9, 8, 0.7]]) kug(m, x, y, u, w, F.stein, { matt: 1, v, fn: (nx, ny, q, X, Y) => q + (rausch2(X, Y, 6, 9) - 0.5) * 0.28 }); for (let i = 0; i < 40; i++) { const w = hashI(i, 1, 7) * 6.283, q = Math.sqrt(hashI(i, 2, 7)) * 0.8, x = 46 + Math.cos(w) * 27 * q, y = 28 + Math.sin(w) * 18 * q, r = 0.9 + hashI(i, 3, 7) * 2; m.el(x, y, r + 0.6, r * 0.8 + 0.5, '#928ea4'); m.el(x + 0.3, y + 0.3, r, r * 0.7, '#5a5468'); punkt(m, x + r, y + r * 0.8, '#e8e6e4'); }
      for (let y = 38; y < 60; y++) for (let x = 5; x < 92; x++) { const h = 42 + Math.sin(x / 6) * 2.4, unten = 57 + Math.sin(x / 5) * 1.6; if (y < h || y > unten) continue; const imStein = Math.pow((x - 47) / 27, 2) + Math.pow((y - 30) / 21, 2) < 1; punkt(m, x, y, y < h + 1.6 ? '#f4fffc' : tonVon(imStein ? F.himmel : F.nacht, (imStein ? 0.36 : 0.72) - (y - 42) / 34 + Math.sin(x / 9 + y) * 0.05, x, y, 0.4)); }
      for (const [x, y] of [[14, 22], [80, 16]]) { m.re(x - 2, y, 5, 1, '#fff6d8'); m.re(x, y - 2, 1, 5, '#fff6d8'); }
    },
  };
  // Verkleinern mit Mittelwert, damit aus dem großen Bild ein ruhiges kleines wird
  function klein(c, w, h) {
    const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, fx = c.width / w, fy = c.height / h, o = document.createElement('canvas'); o.width = w; o.height = h; const x = o.getContext('2d'), im = x.createImageData(w, h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { let r = 0, g = 0, b = 0, a = 0, n = 0; for (let v = Math.floor(j * fy); v < Math.min(c.height, (j + 1) * fy); v++) for (let u = Math.floor(i * fx); u < Math.min(c.width, (i + 1) * fx); u++) { const p = (v * c.width + u) * 4, q = d[p + 3]; r += d[p] * q; g += d[p + 1] * q; b += d[p + 2] * q; a += q; n++; } const p = (j * w + i) * 4; if (a / n > 88) { im.data[p] = r / a; im.data[p + 1] = g / a; im.data[p + 2] = b / a; im.data[p + 3] = 255; } } x.putImageData(im, 0, 0); return o;
  }
  function verwehen(m) {                             // hinten geht die Schleie in Nebel über
    m.x.globalCompositeOperation = 'destination-out'; for (let x = 44; x < B_; x++) { m.x.fillStyle = 'rgba(0,0,0,' + Math.min(0.94, (x - 44) / 44).toFixed(2) + ')'; m.x.fillRect(x, 0, 1, H_); } m.x.globalCompositeOperation = 'source-over';
    for (const [x, y, r, a] of [[66, 27, 9, 0.5], [78, 38, 11, 0.55], [60, 47, 8, 0.4], [86, 24, 7, 0.5], [50, 20, 6, 0.25]]) { m.x.globalAlpha = a; kug(m, x, y, r, r * 0.5, F.nebel, { v: 0.9, matt: 1 }); } m.x.globalAlpha = 1;
  }
  const gross = (id) => stoff('angel_' + id, () => { const m = mal(B_, H_, 13 + id.length); MAL[id](m); umriss(m.c, '#2a2038'); if (id === 'nebelschleie') verwehen(m); return m.c; });
  const schemen = (id) => schattenriss(gross(id), 'angel_' + id, '#b08e60');

  // Ruten: 64 x 64, von links unten nach rechts oben. n = 1 Weide mit Korken, 2 dunkles Holz mit Glöckchen, 3 lang mit Laterne
  function ruteBild(n) {
    return stoff('angel_rute' + n, () => {
      const m = mal(64, 64, 5 + n), P = [null, F.moos, F.nacht, F.gold][n], G = [null, F.holz, F.himmel, F.kohle][n], L = bogen(9, 55, 56, 7, [0, 4, 2, 6][n], 16);
      L.forEach((p, i) => { if (i) zieh(m, [L[i - 1], p], i < 5 ? 5 : i < 10 ? 3 : 2, i < 5 ? G : P, 0.8); }); for (const i of [5, 8, 11, 14]) { const [x, y] = L[i]; kug(m, x, y + 2, 2.2, 2.2, F.messing); }
      if (n > 1) { kug(m, 21, 47, n === 3 ? 6 : 4.6, n === 3 ? 6 : 4.6, F.messing); kug(m, 21, 47, 2, 2, G); } else for (const i of [2, 4]) { const [x, y] = L[i]; zieh(m, [[x - 3, y - 2], [x + 2, y + 3]], 2, F.rot, 0.7); } if (n === 1) { kug(m, 47, 14, 3, 1.8, F.moos); kug(m, 36, 21, 3, 1.8, F.moos); }
      zieh(m, bogen(56, 7, 57, 32, 0), 1, F.papier, 0.9); m.x.drawImage(schwimmerBild(n), 57 - 8, 30); return umriss(m.c, '#2a2038');
    });
  }
  function schwimmerBild(n) {                        // 16 x 22, Wasserlinie bei y = 13. 1 Korken, 2 Glöckchen, 3 Laterne, 4 der goldene mit den Namen
    return stoff('angel_schwimmer' + n, () => {
      const m = mal(16, 22, 4); m.re(7, 1, 2, 6, n === 4 ? '#fce488' : '#fff4d0'); if (n === 1) { kug(m, 8, 10.5, 5, 5, F.rot, { v: 0.66 }); kug(m, 8, 13.5, 5, 4, F.papier, { v: 0.8, fn: (nx, ny, v) => ny < -0.1 ? null : v }); }
      else if (n === 2) { kug(m, 8, 10, 4, 4, F.himmel, { v: 0.7 }); vieleck(m, [[4, 10], [12, 10], [14, 16], [2, 16]], css(F.himmel[3])); vieleck(m, [[4, 10], [7, 10], [6, 16], [2, 16]], css(F.himmel[4])); m.re(2, 15, 12, 2, '#5480bc'); m.el(8, 18, 1.8, 1.8, '#ecc454'); } else if (n === 3) { m.re(4, 6, 8, 2, '#7a5020'); kug(m, 8, 12, 4.8, 5.4, F.gold, { v: 0.86 }); m.re(4, 16, 8, 2, '#7a5020'); } else { kug(m, 8, 12, 5, 6.4, F.gold, { v: 0.72 }); m.re(4, 11, 8, 1, '#a47428'); m.re(5, 13, 6, 1, '#a47428'); m.re(4, 7, 8, 1, '#c83c48'); }
      return umriss(m.c, '#2a2038');
    });
  }
  const setzMitte = (m, b) => m.x.drawImage(b, Math.round((32 - b.width) / 2), Math.round((32 - b.height) / 2));
  for (const id in KLEIN) DING_MALER['angel_' + id] = (m) => { const a = mal(B_, H_, 13 + id.length); MAL[id](a); setzMitte(m, klein(a.c, 30, 20)); };
  for (let n = 1; n < 4; n++) DING_MALER['angel_rute' + n] = (m) => setzMitte(m, klein(ruteBild(n), 30, 30));
  DING_MALER.angel_schwimmer = (m) => { const b = schwimmerBild(4); m.x.drawImage(b, 8, 5); for (const [x, y] of [[5, 8], [26, 12], [24, 25]]) { m.re(x - 1, y, 3, 1, '#fce488'); m.re(x, y - 1, 1, 3, '#fce488'); } };
  DING_MALER.angel_buch = (m) => { m.re(6, 5, 21, 23, '#1c5a68'); m.re(6, 5, 21, 2, '#4ab0b4'); m.re(6, 5, 3, 23, '#123e4c'); m.re(9, 25, 18, 2, '#f4eed6'); m.re(9, 26, 18, 1, '#beac88'); m.re(23, 7, 1, 17, '#2c7c88'); m.el(17, 15, 6, 4, '#d8f2f0'); vieleck(m, [[21, 15], [26, 11], [26, 19]], '#d8f2f0'); m.re(14, 14, 1, 1, '#1c5a68'); m.re(10, 8, 13, 1, '#4ab0b4'); m.re(10, 22, 13, 1, '#4ab0b4'); m.re(24, 2, 2, 7, '#c83c48'); };
  function deckelBild(auf) {                         // Loch im Eis mit Holzdeckel. 64 x 44, flach auf dem Eis
    return stoff('angel_deckel' + (auf ? 1 : 0), () => {
      const m = mal(72, 44, 3); m.el(30, 26, 19, 12, '#b8d8ec'); m.el(30, 25.5, 17.6, 11, '#f4fcff'); m.el(30, 26, 14.6, 8.6, '#2c5c8c'); m.el(30, 27.4, 13, 6.6, '#3c78a8'); m.re(22, 28, 6, 1, '#88c4e0'); m.re(33, 25, 7, 1, '#88c4e0'); const cx = auf ? 54 : 30, cy = auf ? 17 : 24;
      m.el(cx, cy + 2.4, 14.6, 9, '#6a4030'); for (let y = -9; y < 9; y++) { const w = Math.sqrt(Math.max(0, 1 - (y + 0.5) * (y + 0.5) / 81)) * 14.6; for (let x = Math.round(-w); x < w; x++) { const b = Math.floor((x + 15) / 6), f = (x + 15) % 6 === 0; punkt(m, cx + x, cy + y, tonVon(F.holz, (f ? 0.34 : 0.72) + (rausch2(x * 3 + b * 9, y, 6, 4 + b) - 0.5) * 0.3 - y * 0.012, x + 20, y + 20, 0.4)); } }
      zieh(m, bogen(cx - 5, cy, cx + 5, cy, 5), 2, F.sand, 0.9); kug(m, cx - 9, cy - 5, 3.6, 1.8, F.papier, { v: 0.95, matt: 1 }); kug(m, cx + 7, cy + 5, 3, 1.4, F.papier, { v: 0.95, matt: 1 }); return umriss(m.c, '#4a6a94');
    });
  }

  // ---------- Am Wasser: darf hier geangelt werden, und wohin? ----------
  const hierWasser = () => { const q = W && W.karte && ORTE[W.karte.id]; return q && KARTEN[W.karte.id] === W.karte && !W.ritt && !W.wechsel ? q : null; };
  function vorn() {                                  // das Wasserfeld vor den Füßen, sonst null
    const q = hierWasser(); if (!q) return null; const s = W.s, x = s.x + DX[s.dir], y = s.y + DY[s.dir], k = W.karte, N = nass(k.id); if (figurBei(x, y) || gesperrt(k, x, y)) return null;
    if (q[1] === 'eis') return s.dir !== 1 && q[2].deckel.includes(x + ',' + y) ? { x, y, art: 'eis' } : null; if (kachel(x, y) !== N) return null;
    let zx = x, zy = y; for (let i = 0; i < 2; i++) { const a = zx + DX[s.dir], b = zy + DY[s.dir]; if (a < 1 || b < 2 || a > k.w - 2 || b > k.h - 2 || kachel(a, b) !== N || figurBei(a, b) || gesperrt(k, a, b)) break; zx = a; zy = b; } return { x, y, zx, zy, art: q[1] };
  }
  const kopfImWeg = () => { const q = hierWasser(), s = W.s; return q && q[1] === 'eis' && s.dir === 1 && q[2].deckel.includes(s.x + ',' + (s.y - 1)) && !figurBei(s.x, s.y - 1) ? { art: 'eis', kopf: 1 } : null; };      // von unten verdeckt die Figur Loch und Schwimmer, dort wird nicht geangelt
  { const alt = ansprechen; ansprechen = function () {
    const s = W.s, f = figurBei(s.x + DX[s.dir], s.y + DY[s.dir]), r = f && geberRede(f); if (r) { f.dir = [1, 0, 3, 2][s.dir]; return void ereignis(r); }
    const p = vorn() || kopfImWeg(); if (!p || (p.art !== 'eis' && !ruten().length)) return alt();
    // Erst darf alles andere antworten. Nur wenn sonst nichts geschieht oder bloß der Schwimmritt fragt, ist die Angel dran
    const u = UI.length, sp = sperre, herz = W.partner && W.partner.herz, m = W.zeile, m2 = W.meldung, ritt = EREIGNIS.ritt; let schwimmt = false; EREIGNIS.ritt = async () => { schwimmt = true; }; try { alt(); } finally { EREIGNIS.ritt = ritt; }
    if (!schwimmt && (UI.length !== u || sperre !== sp || W.wechsel || W.ritt || W.zeile !== m || W.meldung !== m2 || (W.partner && W.partner.herz !== herz))) return;
    if (!ruten().length) return void ereignis(() => sag(['Ein Deckel auf dem Eis. Darunter gluckst es.', 'Ein Holzdeckel mit einer Schnur daran. Jemand möchte, dass hier keiner hineinfällt. Oder herausklettert.'][zufall(2)]));
    if (p.kopf) return void ereignis(() => sag('Von hier aus ist dir dein eigener Kopf im Weg. Stell dich lieber neben das Loch.'));
    if (!landung(p)) return void ereignis(schwimmt ? ritt : () => sag('Hier ist zu viel im Weg, du siehst das Wasser kaum. Such dir ein freieres Stück Ufer.'));
    return void ereignis(() => amWasser(p, schwimmt && ritt));
  }; }

  // ---------- Rute wählen: ein Druck genügt, die zuletzt benutzte liegt schon in der Hand ----------
  async function amWasser(p, ritt) {
    const a = stand(), R = ruten(), schwimmen = ritt && hatKunst('Schwimmritt'); let n = R.includes(a.rute) ? a.rute : R[R.length - 1];
    if (R.length > 1 || schwimmen) { const w = await ruteWahl(R, n, schwimmen); if (w === 'schwimmen') return ritt(); if (w === 'buch') return fangbuch(ORTE[W.karte.id][0]); if (!w) return; n = w; }
    a.rute = n; if (!SP.team.some(k => k.kp > 0)) return sag('Allein angeln ist schön. Aber wer weiß, was anbeißt. Besser, dein Team ruht sich erst aus.');
    return angeln(p, n);
  }
  function perlen(x, y, n) {                         // die Fangserie: eine Schnur mit zehn Perlen
    if (!n) return; ctx.fillStyle = 'rgba(244,236,214,0.8)'; ctx.fillRect(x, y + 2, SERIE_MAX * 5 - 1, 0.5); for (let i = 0; i < SERIE_MAX; i++) { const an = i < n, c = i >= 8 ? '#f0bc3c' : i >= 4 ? '#58c8c0' : '#f08a70'; ctx.fillStyle = an ? '#4a2c24' : 'rgba(30,20,20,0.5)'; ctx.fillRect(x + i * 5, y + 0.5, 4, 3.5); ctx.fillRect(x + i * 5 + 0.5, y, 3, 4.5); ctx.fillStyle = an ? c : 'rgba(210,190,160,0.35)'; ctx.fillRect(x + i * 5 + 0.5, y + 0.5, 3, 3.5); if (an) { ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.fillRect(x + i * 5 + 1, y + 1, 1, 1); } }
  }
  function ruteWahl(R, start, schwimmen) {
    const L = R.map(n => ({ v: n, b: () => ruteBild(n), t: RUTEN[n].name, s: RUTEN[n].satz })); if (schwimmen) L.push({ v: 'schwimmen', t: 'Schwimmritt', s: 'Lieber selbst hinaus auf das Wasser.' }); L.push({ v: 'buch', b: () => dingBild('angel_buch'), t: 'Fangbuch', s: 'Nachsehen, wer hier noch fehlt.' });
    let i = Math.max(0, L.findIndex(q => q.v === start)); const X = (n) => 8 + n * 34, oben = leisteOben(62, W.s.y + DY[W.s.dir]), Y = () => oben ? 4 : 98;
    return fenster({
      merk: 'angelwahl', zeiger: () => i, eintraege: L.map(q => q.v),
      zeichne() {
        const y = Y(), n = serie(); kasten(0, y, 240, 58); L.forEach((q, j) => { mb(holzTafel(64, 56, j === i, j), X(j), y + 5); if (q.v === 'schwimmen') { const w = werKann('Schwimmritt'); if (w) ctx.drawImage(wesenBild(w.nr, 'f', w.glanz, true), X(j) + 3, y + 5, 26, 26); else ctx.drawImage(dingBild('flutperle'), X(j) + 8, y + 11, 16, 16); } else if (q.v === 'buch') ctx.drawImage(q.b(), X(j) + 8, y + 11, 16, 16); else ctx.drawImage(q.b(), X(j) + 3, y + 6, 26, 26); });
        if (n) { tx('Serie', 233, y + 8, { a: 'right', g: 6, c: TINTE2 }); perlen(184, y + 17, n); } tx(L[i].t, 10, y + 35, { fett: true, c: TINTE }); tx(L[i].s, 10, y + 45, { g: 7, c: TINTE2 });
      },
      tipp(px, py) { const y = Y(), j = Math.floor((px - 7) / 34); if (py >= y + 3 && py < y + 36 && j >= 0 && j < L.length) { klick(); i = j; return this.fertig(L[j].v); } if (py >= y && py < y + 58) { klick(); return this.fertig(L[i].v); } this.fertig(0); },
      taste(k) { if (k === 'left' || k === 'right') { i = (i + (k === 'left' ? L.length - 1 : 1)) % L.length; ton(76, 0.03, 'square', 0.03); } else if (k === 'a') { klick(); this.fertig(L[i].v); } else if (k === 'b' || k === 'm') this.fertig(0); },
    });
  }

  // ---------- Drill: eine kleine Rechnung ohne Bild, damit man sie messen kann ----------
  // s Spannung 0..1, v ihre Bewegung, fort 0..1 wie nah der Fang ist, faden 0..1 was die Schnur noch aushält
  const ART = {
    klein: { zone: 0.46, soll: 250, zug: (t) => Math.sin(t / 19) * 0.0004 },
    last: { zone: 0.5, soll: 270, zug: (t) => 0.00035 + Math.sin(t / 41) * 0.00025 },
    mittel: { zone: 0.42, soll: 330, takt: 118, ruck: 26, zug: (t, o) => Math.sin(t / 23) * 0.0004 + (o.ruck(t) ? 0.0011 : 0) },
    gross: { zone: 0.38, soll: 420, takt: 150, ruck: 48, zug: (t, o) => o.ruck(t) ? 0.0014 : -0.0003 },
    riese: { zone: 0.36, soll: 520, takt: 132, ruck: 46, zug: (t, o) => o.ruck(t) ? (Math.floor(t / 132) % 3 === 2 ? -0.0011 : 0.0015) : 0 },
  };
  const DRILL_MITTE = 0.56;
  function drillNeu(art, rute, schwimmer) { const A = ART[art]; return { art, s: 0.3, v: 0, t: 0, fort: 0, faden: 1, zone: A.zone + (rute - 1) * 0.02 + (schwimmer ? 0.03 : 0), soll: A.soll }; }
  const ruckt = (art, t) => { const A = ART[art]; return !!A.takt && t > 40 && t % A.takt > A.takt - A.ruck; };
  function drillSchritt(d, halt) {                   // ein Bild weiter. Ergebnis: '' läuft, 'da', 'riss', 'los'
    const A = ART[d.art]; d.t++; d.ruck = ruckt(d.art, d.t); d.v = d.v * 0.8 + (halt ? 0.0018 : -0.0017) + A.zug(d.t, { ruck: (t) => ruckt(d.art, t) }); d.s += d.v; if (d.s < 0) { d.s = 0; d.v = 0; } if (d.s > 1) { d.s = 1; d.v = 0; }
    const ab = d.s - DRILL_MITTE, weit = Math.abs(ab) - d.zone / 2; d.lage = weit <= 0 ? 0 : ab > 0 ? 1 : -1;
    if (!d.lage) { d.fort += 1 / d.soll; d.faden = Math.min(1, d.faden + 0.0026); } else { d.faden -= d.lage > 0 ? 0.003 + weit * 0.016 : 0.0024 + weit * 0.01; if (d.lage < 0) d.fort = Math.max(0, d.fort - 0.0005); }
    return d.fort >= 1 ? 'da' : d.faden <= 0 ? (d.lage > 0 ? 'riss' : 'los') : '';
  }

  // ---------- Finger: gehalten zählt überall auf dem Schirm, außer auf den Tasten ----------
  const FINGER = { an: new Set(), fn: null };
  const imBildPunkt = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 240, (e.clientY - r.top) / r.height * 160]; };
  document.addEventListener('pointerdown', (e) => { if (!FINGER.fn || (e.target && e.target.closest && e.target.closest('[data-t],#update')) || (e.pointerType === 'mouse' && e.button !== 0)) return; FINGER.an.add(e.pointerId); FINGER.fn(...imBildPunkt(e)); });
  for (const n of ['pointerup', 'pointercancel']) document.addEventListener(n, (e) => FINGER.an.delete(e.pointerId)); if (typeof addEventListener === 'function') addEventListener('blur', () => FINGER.an.clear());
  const haelt = () => !!gehalten.a || FINGER.an.size > 0;

  // ---------- Das Bild in der Welt: Schwimmer, Schatten, Schnur und Rute stehen als Dinge in der Karte, also mit Licht und Nebel ----------
  const FARBEN = {
    wasser: { schatten: 'rgba(8,30,56,0.55)', schnur: '#fffcec', ring: '#eafcff', tropfen: ['#ffffff', '#c8f0fa', '#8cd0ea'] }, eis: { schatten: 'rgba(8,30,56,0.6)', schnur: '#4a5e80', ring: '#eafcff', tropfen: ['#ffffff', '#d8f4ff', '#8cc4e4'] },
  };
  const FEIN = 384, LEINWAND = []; const leinwand = (n) => { const c = LEINWAND[n] || (LEINWAND[n] = document.createElement('canvas')); if (c.width !== FEIN) { c.width = FEIN; c.height = FEIN; } const x = c.getContext('2d'); x.clearRect(0, 0, FEIN, FEIN); x.imageSmoothingEnabled = false; return x; };
  function fischSchatten(x, cx, cy, l, w, wedel, f, rand) { // von oben gesehen: Leib, Schwanz, Flossen. w Blickrichtung im Bogenmaß
    x.save(); x.translate(cx, cy); x.scale(1, 0.72); x.rotate(w); if (rand) { x.fillStyle = rand; x.beginPath(); x.ellipse(0, 0, l + 2.5, l * 0.36 + 2.5, 0, 0, 7); x.fill(); } x.fillStyle = f; x.beginPath(); x.ellipse(0, 0, l, l * 0.36, 0, 0, 7); x.fill(); const q = Math.sin(wedel) * l * 0.28; x.beginPath(); x.moveTo(-l * 0.82, 0); x.lineTo(-l * 1.55, -l * 0.42 + q); x.lineTo(-l * 1.36, q * 0.9); x.lineTo(-l * 1.55, l * 0.42 + q); x.fill(); for (const s of [-1, 1]) { x.beginPath(); x.moveTo(l * 0.25, s * l * 0.26); x.lineTo(-l * 0.18, s * l * 0.66); x.lineTo(-l * 0.14, s * l * 0.24); x.fill(); } x.restore();
  }
  function ring(x, cx, cy, r, a, f) { if (a <= 0 || r <= 0) return; x.globalAlpha = Math.min(1, a); x.strokeStyle = f; x.lineWidth = 1.5; x.beginPath(); x.ellipse(cx, cy, r, r * 0.46, 0, 0, 7); x.stroke(); x.globalAlpha = 1; }
  function spritzer(x, cx, cy, t, n, kraft, F2) { for (let i = 0; i < n; i++) { const w = hashI(i, 3, n) * 6.283, k = (0.5 + hashI(i, 5, n) * 0.8) * kraft, px = cx + Math.cos(w) * k * t * 0.5, h = k * t * 1.1 - t * t * 0.07; if (h < 0) continue; x.fillStyle = F2.tropfen[i % 3]; const g = 1 + (hashI(i, 7, n) > 0.5 ? 1 : 0); x.fillRect(Math.round(px), Math.round(cy + Math.sin(w) * k * t * 0.2 - h), g, g); } }

  const rufBild = () => stoff('angel_ruf', () => {   // die Sprechblase des Schwimmers
    const m = mal(28, 34, 3); m.el(13, 12, 12, 11.5, '#fff8e0'); vieleck(m, [[9, 21], [18, 21], [13, 30]], '#fff8e0'); m.el(13, 11, 9, 8, '#fffdf2'); for (let y = 4; y < 14; y++) { const w = y < 8 ? 3 : 2; m.re(13 - w, y, w * 2, 1, y < 6 ? '#f0705a' : '#d8443c'); } m.re(11, 16, 4, 4, '#d8443c'); m.re(11, 16, 4, 1, '#f0705a'); return umriss(m.c, '#5a2a30');
  });

  // Liegt die Leiste oben oder unten? Da, wo sie Figur und Schwimmer am wenigsten verdeckt. hoch: ihre Höhe samt Hinweis, zy: Feld des Schwimmers
  function leisteOben(hoch, zy) {
    const oy = kam()[1] / 2, s = W.s, a = [s.y * 16 - oy - 10, s.y * 16 - oy + 16], b = [zy * 16 - oy, zy * 16 - oy + 14], deckt = (u, o) => [a, b].reduce((n, [v, w]) => n + Math.max(0, Math.min(w, o) - Math.max(v, u)), 0), oben = deckt(0, hoch), unten = deckt(160 - hoch, 160);
    return oben === unten ? s.dir === 0 : oben < unten;
  }

  // Wohin fliegt der Schwimmer? So weit hinaus wie möglich, aber nicht hinter Dach, Baum oder Turm. Gemessen wird am echten Kartenbild: einmal mit hellem, einmal mit dunklem Fleck
  const PROBE = document.createElement('canvas'); PROBE.width = PROBE.height = 64;
  function zuSehen(fx, fy, tiefe) {
    const x = PROBE.getContext('2d', { willReadFrequently: true }), bild = (f) => { zeichneKarte(x, W.karte, fx - 32, fy - 32, 64, 64, 0, [{ y: tiefe, z() { x.fillStyle = f; x.fillRect(27, 22, 11, 13); } }], 0, () => { }); return x.getImageData(27, 22, 11, 13).data; }, a = bild('#ffffff'), b = bild('#000000'); let n = 0; for (let i = 0; i < a.length; i += 4) if (a[i] - b[i] > 40) n++; return n / 143;
  }
  function landung(p) {                              // zx, zy: Feld. dx: neben den Kopf, wenn das Wasser gleich über der Figur aufhört. null: hier sieht man vor lauter Dach oder Baum kein Wasser, also wird nicht geangelt
    const s = W.s, d = s.dir; if (p.art === 'eis') return { zx: p.x, zy: p.y, dx: 0 }; const N = nass(W.karte.id), tiefe = s.y * 32 + (d === 1 ? -6 : 48);
    for (let i = Math.abs(p.zx - p.x) + Math.abs(p.zy - p.y); i >= 0; i--) { const zx = p.x + DX[d] * i, zy = p.y + DY[d] * i, dx = d === 1 && !i ? (kachel(zx + 1, zy) === N ? 24 : kachel(zx - 1, zy) === N ? -24 : 0) : 0; if (d === 1 && !i && !dx) break; if (zuSehen(zx * 32 + 16 + dx, zy * 32 + 18, tiefe) > 0.65) return { zx, zy, dx }; }
    return null;
  }

  // ---------- Eine Runde am Wasser ----------
  // Phasen: wurf, warten, biss, drill, heraus. Ergebnis: 'da', 'weg' (verpasst), 'riss', 'los', 'auf' (nach dem Biss eingeholt), 'ab' (vorher eingeholt)
  function runde(p, rute, fang) {
    const ziel = landung(p) || { zx: p.zx, zy: p.zy, dx: 0 }, s = W.s, eis = p.art === 'eis', F2 = FARBEN[p.art], hell = ORTE[W.karte.id][0] === 'asche', dunkel = p.art === 'wasser' && (ORTE[W.karte.id][0] === 'tief' || nachtHier()), dir = s.dir, M = FEIN / 2, sx = s.x * 32 + 16, sy = s.y * 32 + 20, zx = ziel.zx * 32 + 16 + ziel.dx, zy = ziel.zy * 32 + 18, stillT = fang.eilig ? 70 : 100 + zufall(110);
    const S = { phase: 'wurf', t: 0, art: fang.klasse, gr: { klein: 11, last: 13, mittel: 17, gross: 23, riese: 30 }[fang.klasse], zupf: [], frueh: 0, wedel: 0, x: zx, y: zy, sw: 1, spr: null, d: null, hin: 0, winkel: 0, unten: 0, ende: '' };
    const start = Math.random() * 6.283; S.fx = zx + Math.cos(start) * 60; S.fy = zy + Math.sin(start) * 34; S.fw = start + Math.PI; S.biss = stillT; const plan = () => { S.zupf = []; let t = Math.round(S.biss * 0.45); if (Math.random() < 0.7) S.zupf.push(t); if (S.biss > 150) S.zupf.push(Math.round(S.biss * 0.72)); }; plan();
    // Punkte der Rute in feinen Weltkoordinaten: Hand und Spitze
    const HAND = [[9, -2], [9, -12], [-7, -6], [7, -6]][dir], SPITZE = [[15, 16], [15, -44], [-38, -34], [38, -34]][dir];
    const spitze = () => { const d = S.d, z = S.phase === 'drill' ? d.s : S.phase === 'biss' ? 0.7 : 0, t = S.t; let [a, b] = SPITZE; if (S.phase === 'wurf') { const q = Math.min(1, t / 22), w = q < 0.5 ? -q * 1.5 : -0.75 + (q - 0.5) * 1.5; a += (dir === 2 ? -1 : dir === 3 ? 1 : 0) * w * 40; b += w * 24; } const zug = z * 11, l = Math.hypot(S.x - (sx + a), S.y - (sy + b)) || 1; return [sx + a + (S.x - sx - a) / l * zug, sy + b + (S.y - sy - b) / l * zug + (S.phase === 'drill' && d.ruck ? Math.sin(t * 1.7) * 1.6 : 0)]; };
    const NASS = []; if (!eis) { const N = nass(W.karte.id); for (let j = -7; j < 8; j++) for (let i = -7; i < 8; i++) if (kachel(s.x + i, s.y + j) === N) NASS.push([M + i * 32 - 16, M + j * 32 - 20]); }      // nur hier darf ein Schatten zu sehen sein, nicht auf Steg und Ufer
    const flach = () => {                            // unter den Figuren: Loch, Schatten, Ringe, Schwimmer
      const x = leinwand(0), o = [sx - M, sy - M]; if (eis) x.drawImage(deckelBild(1), Math.round(zx - o[0]) - 30, Math.round(zy - o[1]) - 24);
      const cx = S.x - o[0], cy = S.y - o[1], t = bildNr; x.save(); x.beginPath(); if (eis) x.ellipse(cx, cy + 2, 14, 8, 0, 0, 7); else for (const [i, j] of NASS) x.rect(i, j, 32, 32); x.clip();
      if (S.phase === 'warten' || S.phase === 'biss' || S.phase === 'drill') { S.wedel += S.phase === 'drill' ? 0.5 : 0.16; const a = S.phase === 'warten' ? Math.min(1, S.t / 50) : 1; x.globalAlpha = a; fischSchatten(x, S.fx - o[0], S.fy - o[1], S.gr * (eis ? 0.6 : 1), S.fw, S.wedel, hell ? 'rgba(104,166,190,0.5)' : dunkel ? 'rgba(4,14,34,0.72)' : F2.schatten, dunkel && !hell ? 'rgba(130,226,232,0.34)' : null); x.globalAlpha = 1; } x.restore();
      if (S.phase === 'warten') { ring(x, cx, cy, 6 + (t % 60) / 5, 0.5 - (t % 60) / 120, F2.ring); for (const z of S.zupf) if (S.t >= z && S.t < z + 16) ring(x, cx, cy, 5 + (S.t - z) * 0.7, 0.8 - (S.t - z) / 20, F2.ring); }
      if (S.phase === 'biss') for (const n of [0, 9]) { const q = (S.t + n) % 18; ring(x, cx, cy, 7 + q * 1.1, 1 - q / 18, F2.ring); }
      if (S.phase === 'drill') { const q = t % 16; ring(x, cx, cy, 6 + q, (S.d.ruck ? 1 : 0.6) - q / 18, F2.ring); if (S.d.ruck) spritzer(x, cx, cy, (S.d.t * 1) % 15, 7, 1.4, F2); }
      if (S.spr !== null && bildNr - S.spr < 28) { const q = bildNr - S.spr; spritzer(x, cx, cy, q, S.phase === 'heraus' ? 26 : 10, S.phase === 'heraus' ? 2.5 : 1.5, F2); ring(x, cx, cy, 6 + q * 1.4, 1 - q / 28, F2.ring); ring(x, cx, cy, 2 + q, 0.8 - q / 28, F2.ring); }
      return x.canvas;
    };
    const vornBild = () => {                         // Schwimmer, Schnur und Rute
      const x = leinwand(1), o = [sx - M, sy - M], [a, b] = spitze(), h = [sx + HAND[0] - o[0], sy + HAND[1] - o[1]], sp2 = [a - o[0], b - o[1]], B = schwimmerBild(gold() ? 4 : rute); let cx = S.x - o[0], cy = S.y - o[1], tief = 0;
      if (S.phase === 'wurf') { const q = Math.max(0, Math.min(1, (S.t - 12) / 16)); cx = sp2[0] + (zx - o[0] - sp2[0]) * q; cy = sp2[1] + (zy - o[1] - sp2[1]) * q - Math.sin(q * Math.PI) * 26 + (q ? 0 : 10); } else if (S.phase === 'warten') { tief = Math.sin(bildNr / 17) * 1.2; for (const z of S.zupf) if (S.t >= z && S.t < z + 14) tief += Math.sin((S.t - z) / 14 * Math.PI) * 4; } else if (S.phase === 'biss') tief = 10 + Math.sin(S.t) * 1.5; else if (S.phase === 'drill') tief = 7 + Math.sin(bildNr / 3) * 1.4;
      if (S.phase !== 'heraus') { const y = Math.round(cy - 13 + tief), sicht = S.phase === 'wurf' ? 22 : Math.max(3, Math.round(15 - tief)); x.drawImage(B, 0, 0, 16, sicht, Math.round(cx) - 8, y, 16, sicht); if (S.phase !== 'wurf') { x.fillStyle = F2.ring; x.globalAlpha = 0.75; x.fillRect(Math.round(cx) - 7, y + sicht - 1, 14, 1); x.globalAlpha = 1; } }
      const cz = S.phase === 'heraus' ? heraus() : [cx, cy - 12 + tief], locker = S.phase === 'drill' ? (1 - S.d.s) * 14 : S.phase === 'biss' ? 1 : S.phase === 'wurf' ? 6 : 10, L = 26; for (let i = 0; i <= L * 2; i++) { const q = i / (L * 2), px = sp2[0] + (cz[0] - sp2[0]) * q, py = sp2[1] + (cz[1] - sp2[1]) * q + Math.sin(q * Math.PI) * locker; x.fillStyle = S.phase === 'drill' && S.d.lage > 0 ? (F2.schnur[1] === 'f' ? '#ff9a7a' : '#d04838') : F2.schnur; x.fillRect(Math.round(px), Math.round(py), 1, 1); }
      const P = [null, F.moos, F.himmel, F.gold][rute], G = [null, F.holz, F.nacht, F.kohle][rute], mx = (h[0] + sp2[0]) / 2 - (sp2[1] - h[1]) * 0.09, my = (h[1] + sp2[1]) / 2 - Math.abs(sp2[0] - h[0]) * 0.1 - 2, pt = (q) => [(1 - q) * (1 - q) * h[0] + 2 * q * (1 - q) * mx + q * q * sp2[0], (1 - q) * (1 - q) * h[1] + 2 * q * (1 - q) * my + q * q * sp2[1]];
      const R = Array.from({ length: 41 }, (_, i) => pt(i / 40)); x.fillStyle = '#33253a'; R.forEach(([u, v], i) => { const d = i < 14 ? 5 : i < 28 ? 4 : 3; x.fillRect(Math.round(u - d / 2), Math.round(v - d / 2), d, d); }); R.forEach(([u, v], i) => { const d = i < 14 ? 3 : i < 28 ? 2 : 1, T = i < 13 ? G : P; x.fillStyle = css(T[2]); x.fillRect(Math.round(u - d / 2), Math.round(v - d / 2), d, d); x.fillStyle = css(T[4]); x.fillRect(Math.round(u - d / 2), Math.round(v - d / 2), 1, 1); });
      if (S.phase === 'heraus') { const [u, v] = heraus(); if (fang.art !== 'wesen') { const b2 = dingBild('angel_' + fang.id); x.drawImage(b2, Math.round(u) - 16, Math.round(v) - 10); } else { const b2 = schattenriss(wesenBild(wesenNr(fang.name), 'f', false, true), 'angelfang' + p.art + fang.name, eis ? '#6f92c8' : '#f4fbff'), g = S.gr * 2 + 12; x.globalAlpha = 0.9; x.drawImage(b2, Math.round(u - g / 2), Math.round(v - g / 2), g, g); x.globalAlpha = 1; } }
      if (S.phase === 'biss') { const b2 = rufBild(), h2 = Math.min(1, S.t / 6); x.drawImage(b2, Math.round(cx) - 13, Math.round(cy - 20 - 34 * h2 - Math.abs(Math.sin(S.t / 6)) * 4)); }
      return x.canvas;
    };
    const heraus = () => { const q = Math.min(1, S.t / 26), o = [sx - M, sy - M]; return [S.x - o[0] + (sx - S.x) * q * 0.8, S.y - o[1] + (sy - 40 - S.y) * q * 0.8 - Math.sin(q * Math.PI) * 44]; };
    const D1 = { angel: 1, x: -1, y: -1, px: (sx - 16) / 2, py: (sy + M - 32) / 2, flach: 1, male: flach }, D2 = { angel: 1, x: -1, y: -1, px: (sx - 16) / 2, py: (sy + M - 32) / 2, tief: dir === 1 ? -M + 6 : -M + 60, male: vornBild };
    W.dinge = (W.dinge || []).filter(d => !d.angel).concat(D1, D2); W.angelt = 1; FINGER.an.clear();
    const oben = leisteOben(54, ziel.zy), panelY = () => oben ? 3 : 121, aus = { x: 196, w: 38 }, wieder = (n) => { S.biss = S.t + n; S.fx = zx + (S.fx - zx) * 1.2; plan(); S.zupf = S.zupf.filter(z => z > S.t + 8); };
    const f = {
      merk: 'angelspiel', S, fang, phase: () => S.phase,
      schritt() {
        S.t++; const zu = (tx2, ty2, v) => { const a = tx2 - S.fx, b = ty2 - S.fy, l = Math.hypot(a, b); if (l > 1) { S.fx += a / l * Math.min(l, v); S.fy += b / l * Math.min(l, v); const w = Math.atan2(b, a); let e = w - S.fw; while (e > Math.PI) e -= 6.283; while (e < -Math.PI) e += 6.283; S.fw += e * 0.12; } return l; };
        if (S.phase === 'wurf') { if (S.t === 4) ton(66, 0.18, 'triangle', 0.05); if (S.t >= 28) { S.phase = 'warten'; S.t = 0; S.spr = bildNr; ton(55, 0.16, 'sine', 0.09); ton(79, 0.1, 'sine', 0.04); } }
        else if (S.phase === 'warten') {
          const rest = S.biss - S.t, nah = rest < 46, kreis = S.t / 30 + start; if (S.flucht > 0) { S.flucht--; zu(zx + Math.cos(start) * 80, zy + Math.sin(start) * 50, 2.6); } else zu(zx + (nah ? 0 : Math.cos(kreis) * 34), zy + (nah ? 2 : Math.sin(kreis) * 20), nah ? 1.5 : 1.1);
          if (S.zupf.includes(S.t)) ton(72, 0.05, 'sine', 0.05); if (rute > 1 && rest === 60) ton(S.art === 'riese' ? 38 : S.art === 'gross' ? 43 : S.art === 'mittel' ? 50 : 57, 0.7, 'sine', 0.05);
          if (rest <= 0) { S.phase = 'biss'; S.t = 0; S.spr = bildNr; ton(81, 0.09, 'square', 0.06); ton(88, 0.14, 'square', 0.05); }
        } else if (S.phase === 'biss') { if (S.t > (rute === 1 ? 72 : 64)) return this.schluss('weg'); }
        else if (S.phase === 'drill') {
          const erg = drillSchritt(S.d, haelt()), q = S.d.fort, breit = S.art === 'klein' ? 9 : S.art === 'last' ? 3 : S.d.ruck ? 21 : 12; S.hin += S.d.ruck ? 0.13 : 0.05; const wx = eis ? zx : zx + (p.x * 32 + 16 + ziel.dx - zx) * q, wy = eis ? zy : zy + (p.y * 32 + 18 - zy) * q; S.x = wx + (eis ? 0 : Math.sin(S.hin) * breit * (DX[dir] ? 0.4 : 1)); S.y = wy + (eis ? 0 : Math.sin(S.hin * 0.8) * breit * (DY[dir] ? 0.3 : 0.6)); zu(S.x + Math.cos(S.hin * 1.3) * 5, S.y + 3, 3.4);
          if (haelt() && S.d.t % 9 === 0) ton(60 + Math.round(S.d.s * 14), 0.03, 'square', 0.018); if (S.d.lage > 0 && S.d.t % 12 === 0) ton(86, 0.04, 'sawtooth', 0.03); if (S.d.ruck && !S.war) ton(41, 0.25, 'triangle', 0.08); S.war = S.d.ruck;
          if (erg === 'da') { S.phase = 'heraus'; S.t = 0; S.spr = bildNr; for (const [n, i] of [[67, 0], [72, 90], [79, 180]]) setTimeout(() => ton(n, 0.2, 'triangle', 0.07), i); } else if (erg) return this.schluss(erg);
        } else if (S.t > 30) return this.schluss('da');
      },
      schluss(e) { W.dinge = (W.dinge || []).filter(d => !d.angel); W.angelt = 0; FINGER.fn = null; FINGER.an.clear(); ZIEH.tipp = null; if (e === 'riss') { ton(90, 0.12, 'sawtooth', 0.07); ton(45, 0.3, 'triangle', 0.07); } else if (e === 'los' || e === 'weg' || e === 'auf') ton(52, 0.3, 'sine', 0.08); this.fertig(e); },
      druck() {                                      // A oder Finger, sobald er aufsetzt
        if (S.phase === 'biss' && S.t > 2) { S.d = drillNeu(S.art, rute, gold()); S.phase = 'drill'; S.t = 0; ton(74, 0.08, 'square', 0.05); return; }
        if (S.phase === 'warten' && S.t > 14 && !(S.flucht > 0)) { S.frueh++; S.flucht = 26; S.spr = bildNr; ton(58, 0.12, 'sine', 0.06); if (S.frueh > 2) return this.schluss('frueh'); wieder(110 + zufall(60)); }
      },
      zeichne() {
        const y = panelY(), n = serie(), d = S.d; if (S.phase !== 'heraus') mb(holzTafel(480 - 8, 72, false, 3), 2, y); if (S.phase !== 'heraus') { mb(holzTafel(aus.w * 2, 50, false, 5), aus.x, y + 6); mt('Einholen', aus.x + aus.w / 2, y + 14, { a: 'center', g: 6.5 }); }
        if (S.phase === 'drill') {
          const X = 14, B = 172, z0 = X + (DRILL_MITTE - d.zone / 2) * B, z1 = X + (DRILL_MITTE + d.zone / 2) * B, bar = (a, b, c1, c2) => { ctx.fillStyle = c1; ctx.fillRect(a, y + 7, b - a, 9); ctx.fillStyle = c2; ctx.fillRect(a, y + 7.5, b - a, 2.5); }; ctx.fillStyle = '#20120e'; ctx.fillRect(X - 1, y + 6, B + 2, 11); bar(X, z0, '#5878a8', '#7ea0cc'); bar(z0, z1, '#4fae4e', '#96dc6c'); bar(z1, X + B, '#cc4a3c', '#f0866a'); ctx.fillStyle = 'rgba(30,16,12,0.7)'; ctx.fillRect(z0 - 0.5, y + 7, 1, 9); ctx.fillRect(z1 - 0.5, y + 7, 1, 9);
          const px = X + d.s * B; ctx.fillStyle = '#2a1510'; ctx.fillRect(px - 3, y + 4, 6, 15); ctx.fillStyle = d.lage ? '#ffd0b0' : '#fff8dc'; ctx.fillRect(px - 2, y + 5, 4, 13); ctx.fillStyle = d.lage > 0 ? '#e05040' : d.lage < 0 ? '#5a80b8' : '#58b050'; ctx.fillRect(px - 2, y + 10, 4, 3);
          const LX = X, LB = B - 18; ctx.fillStyle = '#20120e'; ctx.fillRect(LX, y + 24.5, LB, 3); ctx.fillStyle = '#f0d9a0'; ctx.fillRect(LX, y + 25, LB * d.fort, 2); const fx = LX + LB * d.fort; const b2 = fang.art === 'wesen' ? schattenriss(ruteFisch(), 'angelzeiger', '#fff4d0') : ruteFisch(); ctx.drawImage(b2, fx - 7, y + 20.5, 15, 10); ctx.drawImage(ruteBild(rute), X + B - 16, y + 18, 14, 14);
          if (d.faden < 0.99) { ctx.fillStyle = d.faden < 0.4 && (bildNr >> 2) % 2 ? '#ff7058' : '#f4e4bc'; const w = aus.w * d.faden; ctx.fillRect(aus.x, y + 3, w, 1.5); ctx.fillStyle = 'rgba(20,10,8,0.6)'; ctx.fillRect(aus.x + w, y + 3, aus.w - w, 1.5); }
        } else if (S.phase !== 'heraus') { const t = S.phase === 'biss' ? 'Jetzt!' : S.flucht > 0 ? 'Zu früh. Er hat sich nur erschrocken.' : S.phase === 'wurf' ? '' : (stand().wuerfe || 0) < 4 ? 'Warte, bis der Schwimmer untergeht.' : ''; if (t) mt(t, 14, y + (n ? 7 : 13), { g: S.phase === 'biss' ? 10 : 7.5, fett: S.phase === 'biss', c: S.phase === 'biss' ? '#ffe06a' : HELL }); if (n) { perlen(14, y + 23, n); mt('Serie ' + n, 68, y + 20, { g: 6, c: '#e4caa2' }); } else if (S.phase === 'biss') mt('Drücken und halten', 60, y + 14, { g: 7 }); if (n && S.phase === 'biss') mt('Drücken und halten', 60, y + 9, { g: 7 }); }
        if (S.phase === 'drill' && ((stand().gefangen || 0) < 3)) { const t = d.lage > 0 ? 'Loslassen, die Schnur ist zu straff!' : d.lage < 0 ? 'Halten, die Schnur ist zu locker!' : 'Halten zieht. Loslassen gibt Schnur.', b = breite(t, 7) + 12, ty = oben ? y + 38 : y - 15; kasten(120 - b / 2, ty, b, 14, { c: '#fff7e6' }); tx(t, 120, ty + 3, { a: 'center', g: 7, c: d.lage ? '#a03828' : TINTE }); }
        this.schritt();
      },
      tipp() { }, taste(k) { if (k === 'a') this.druck(); else if (k === 'b' || k === 'm') this.einholen(); },
      einholen() { if (S.phase !== 'heraus') this.schluss(S.phase === 'biss' || S.phase === 'drill' ? 'auf' : 'ab'); },
    };
    FINGER.fn = (px, py) => { const y = panelY(); if (px >= aus.x - 2 && px < 240 && py >= y && py < y + 36) { FINGER.an.clear(); f.einholen(); return; } f.druck(); };
    return fenster(f);
  }
  const ruteFisch = () => stoff('angel_zeigerfisch', () => { const m = mal(30, 20, 1); m.el(12, 10, 9, 6, '#f0c878'); m.el(12, 8.6, 7.6, 3.4, '#ffe8a8'); vieleck(m, [[19, 10], [28, 3], [26, 10], [28, 17]], '#e0a850'); m.re(7, 8, 2, 2, '#3a2038'); return umriss(m.c, '#3a2030'); });

  // ---------- Vom Auswerfen bis zum Fang ----------
  const SPRUCH = {
    weg: ['Weg ist er. Den Köder hat er mitgenommen.', 'Zu spät. Unten wird jetzt geteilt.', 'Er hat nur mal gekostet.'], frueh: ['Dreimal erschrocken. Er kommt später wieder.', 'Da unten hat sich herumgesprochen, dass du zuckst.'],
    riss: ['Zu straff. Die Schnur ist gerissen.', 'Ping. Jetzt hat er ein Stück Schnur und viel zu erzählen.', 'Die Schnur ist ab. Er schwimmt mit Schleppe davon.'], los: ['Zu locker. Er hat sich höflich verabschiedet.', 'Er ist einfach weitergeschwommen. Es hat ihn ja keiner gehalten.', 'Losgelassen hast du. Er auch.'],
    auf: ['Eingeholt. Der Haken ist da, der Rest hat gekündigt.', 'Du lässt ihn ziehen. Er erzählt es unten anders.'],
  };
  const nachtHier = () => nacht() || !!W.karte.immerNacht;
  const nebelig = () => W.karte.region === 'moor' && !fl('moor_fertig');
  const klasseVon = (q) => q.stelle ? 'riese' : q.art === 'klein' ? 'klein' : q.art === 'fund' ? 'last' : WESEN[wesenNr(q.name)].k > 0 || q.lv >= 36 ? 'gross' : 'mittel';
  function gesucht(rute) {                           // was jemand gerade von dir gefangen haben möchte
    const a = stand(), o = W.karte.id; if (o === 'fundhafen' && a.dienstag === 1 && rute > 1 && !SP.beutel.angel_dienstag) return 'dienstag'; if (o === 'eisspiegel' && rute > 1 && !a.b.lachforelle) return 'lachforelle'; return null;
  }
  async function angeln(p, rute) {
    const a = stand(), n = serie(), o = W.karte.id; a.wuerfe = (a.wuerfe || 0) + 1; const fang = wuerfle({ ort: o, rute, serie: n, nacht: nachtHier(), nebel: nebelig(), stelle: istStelle(o, p.x, p.y), will: gesucht(rute), hoechst: Math.max(2, Math.max(...SP.team.map(k => k.lv)) + (rute === 1 ? -2 : 2)) }); fang.klasse = klasseVon(fang); fang.eilig = a.dank; a.dank = 0;
    const erg = await runde(p, rute, fang); if (erg === 'ab') return;      // vor dem Biss einholen kostet nichts, danach ist der Fisch weg und mit ihm die Serie
    if (erg !== 'da') { serieEnde(); return kurzmeldung(SPRUCH[erg][zufall(SPRUCH[erg].length)]); }
    a.gefangen = (a.gefangen || 0) + 1; serieHoch(); return fang.art === 'wesen' ? wesenFang(fang, n) : dingFang(fang, rute);
  }
  function fangWesen(fang, n) {                      // die Kreatur zum Fang, mit den Glanzlosen der Serie
    const k = neueKreatur(wesenNr(fang.name), fang.lv); for (let i = 1; i < glanzLose(n) && !k.glanz; i++) if (Math.random() < 1 / 8192) k.glanz = true;
    if (fang.stelle) { const L = [0, 1, 2, 3, 4, 5].sort(() => Math.random() - 0.5); for (const i of L.slice(0, 3)) k.anl[i] = 31; k.kp = maxKP(k); } return k;      // wer an der stillen Stelle beißt, hat drei volle Anlagen
  }
  async function wesenFang(fang, n) {
    const a = stand(), k = fangWesen(fang, n), key = fang.land + ':' + fang.name, w = a.w[key], ort = W.karte; a.w[key] = { n: (w ? w.n : 0) + 1, lv: Math.max(w ? w.lv : 0, fang.lv), o: ort.id };
    await kampf([k], { wild: true }); if (W && W.karte === ort && SP.team.some(q => q.kp > 0)) await pruefeSeite(fang.land);
  }
  async function dingFang(fang, rute) {
    const a = stand(), id = fang.id, q = KLEIN[id], alt = a.b[id]; let saat = q.fund && alt && !(id === 'dienstag' && a.dienstag === 1) && Math.random() < 0.35 && ITEMS['saat_' + LAENDER[fang.land].saat] ? 'saat_' + LAENDER[fang.land].saat : null;
    if (saat) { gib(saat, 2); ton(79, 0.2, 'square', 0.05); return sag('Eine Flasche mit Kork. Darin: zweimal ' + ITEMS[saat].name + ', trocken und keimfähig. Irgendwer hat da sehr weit vorausgedacht.'); }
    const cm = q.cm ? messen(id, rute) : 0, rekord = !!alt && cm > (alt.cm || 0); a.b[id] = { n: (alt ? alt.n : 0) + 1, cm: Math.max(alt && alt.cm || 0, cm), o: rekord || !alt ? W.karte.id : alt.o }; ton(79, 0.2, 'square', 0.05);
    const w = await fangKarte(id, cm, !alt, rekord); if (q.fund || w !== 1) gib('angel_' + id, 1); else { a.dank = 1; ton(60, 0.2, 'sine', 0.08); kurzmeldung(['Platsch. Er dreht sich noch einmal um.', 'Schwupp. Unten wird erzählt, dass du nett bist.', 'Er taucht ab. Der nächste traut sich schon schneller.'][zufall(3)]); } return pruefeSeite(fang.land);
  }
  let zuletztKarte = 0;
  function fangKarte(id, cm, neu, rekord) {
    const q = KLEIN[id], fund = q.fund, K1 = fund ? ['Einstecken'] : ['Behalten', 'Zurücksetzen']; let i = fund ? 0 : zuletztKarte, t = 0; const KX = (n) => fund ? 88 : 49 + n * 73, KW = fund ? 64 : 69;
    return fenster({
      merk: 'angelfang', id, cm, zeiger: () => i,
      zeichne() {
        t++; ctx.fillStyle = 'rgba(30,16,12,0.4)'; ctx.fillRect(0, 0, 240, 160); kasten(36, 14, 168, 132); const g = ctx.createRadialGradient(120, 50, 4, 120, 50, 40); g.addColorStop(0, neu ? 'rgba(255,214,110,0.75)' : 'rgba(120,200,210,0.5)'); g.addColorStop(1, 'rgba(255,240,200,0)'); ctx.fillStyle = g; ctx.fillRect(42, 20, 156, 60);
        const b = gross(id), auf = Math.min(1, t / 10), s = 1.25 + (1 - auf) * 0.4; ctx.globalAlpha = auf; ctx.drawImage(b, 120 - 48 * s / 1.25 * 0.75, 50 - 32 * s / 1.25 * 0.75 + Math.sin(bildNr / 22) * 0.8, 96 * s / 1.25 * 0.75, 64 * s / 1.25 * 0.75); ctx.globalAlpha = 1; tx(q.name, 120, 78, { a: 'center', fett: true, g: 9, c: TINTE });
        tx(fund ? q.mass : cm + ' cm, ' + gramm(gewicht(id, cm)), 120, 90, { a: 'center', g: 7, c: TINTE2 }); umbruch(q.text, 150, 7).slice(0, 2).forEach((z, n) => tx(z, 120, 101 + n * 9, { a: 'center', g: 7, c: TINTE })); if (neu || rekord) { mb(stoff('angel_neu' + (neu ? 1 : 0), () => { const m = mal(64, 22, 2); m.re(2, 2, 60, 18, '#c84438'); m.re(2, 2, 60, 2, '#ee7c5e'); m.re(2, 18, 60, 2, '#8a2a24'); return umriss(m.c, '#4a1a20'); }), 42, 19); tx(neu ? 'Neu!' : 'Größter!', 58, 20, { a: 'center', g: 7, c: '#fff6d8' }); }
        K1.forEach((z, n) => { mb(holzTafel(KW * 2, 34, n === i, n), KX(n), 124); mt(z, KX(n) + KW / 2, 128, { a: 'center', g: 7.5, c: n === i ? '#fff6d8' : '#d8bc94' }); });
      },
      nimm(n) { if (t < 12) return; klick(); if (!fund) zuletztKarte = n; this.fertig(n); },
      tipp(px, py) { if (py >= 118) for (let n = 0; n < K1.length; n++) if (px >= KX(n) - 2 && px < KX(n) + KW + 2) return this.nimm(n); if (fund) this.nimm(0); },
      taste(k) { if (!fund && (k === 'left' || k === 'right')) { i = 1 - i; ton(76, 0.03, 'square', 0.03); } else if (k === 'a') this.nimm(i); else if (k === 'b') this.nimm(fund ? 0 : 1); },
    });
  }

  // ---------- Volle Seiten ----------
  const kleinVoll = (l) => LAENDER[l].klein.every(kennt), wesenVoll = (l) => LAENDER[l].wesen.every(q => kenntW(l, q[0]));
  const lohnWort = (L) => L.map(([i, n]) => (n > 1 ? n + ' ' : '') + ITEMS[i].name).join(' und ');
  async function pruefeSeite(l) {
    const a = stand(), L = LAENDER[l]; if (!a.halb[l] && kleinVoll(l)) { a.halb[l] = 1; gib('silbersiegel', 1); await klaenge([67, 72, 76], 0.3, 'triangle', 7); await sag('Alle drei kleinen Funde aus dem Land ' + L.name + ' sind im Buch. Zwischen den Seiten klemmt ein Silbersiegel.'); }
    if (a.voll[l] || !kleinVoll(l) || !wesenVoll(l)) return; a.voll[l] = 1; for (const [i, n] of L.lohn) gib(i, n); await klaenge([60, 64, 67, 72, 79], 0.5, 'triangle', 8);
    await sag('Die Seite ' + L.name + ' ist voll. Unten auf dem Blatt kommt langsam ein Buchstabe durch das Papier: ' + L.buchstabe + '.'); await sag('Du bekommst: ' + lohnWort(L.lohn) + '.');
    if (vollZahl() === SEITEN8) await sag('Acht Buchstaben. Zu einem Namen fehlt noch einer, und den hat jemand am Steg in Lianenfurt in der Tasche.');
  }

  // ---------- Das Fangbuch: acht Seiten. Oben die Reiter, auf denen nach und nach ein Name steht ----------
  const BUCH = { land: 0, i: 0 };
  const rutenWort = (L) => L.length === 3 ? 'jeder Rute' : L.map(n => RUTEN[n].name).join(' oder ');
  function eintraege(l) { const L = LAENDER[l]; return L.klein.map(id => ({ id })).concat(L.wesen.map(q => ({ wesen: q[0], q }))); }
  function woUndWomit(l, e) {                        // Hinweis für Unbekanntes: welche Rute, welche Zeit
    if (e.id) { const q = KLEIN[e.id]; return ['Beißt an ' + (q.ruten ? 'der ' + q.ruten.map(n => RUTEN[n].name).join(' und der ') : 'jeder Rute') + '.', q.zeit === 'nacht' ? 'Lieber nachts.' : q.zeit === 'tag' ? 'Lieber am Tag.' : '']; }
    if (istEs(e.q, 'stelle')) return ['Nur mit Summrute oder Tiefenrute, und nur dort, wo das Wasser spiegelglatt liegt.', 'Jeden Tag woanders: ' + STELLE.orte.map(o => KARTEN[o].titel).join(', ') + '.'];
    const R = Object.keys(e.q[1]).map(Number); return ['Beißt an der ' + R.map(n => RUTEN[n].name).join(' und der ') + '.', istEs(e.q, 'nacht') ? 'Lieber nachts.' : istEs(e.q, 'tag') ? 'Lieber am Tag.' : istEs(e.q, 'selten') ? 'Selten. Eine lange Serie hilft.' : ''];
  }
  function fangbuch(l) {
    if (l) { BUCH.land = Math.max(0, LAND_IDS.indexOf(l)); BUCH.i = 0; } const a = stand(), setz = (n) => { BUCH.land = (n + SEITEN8) % SEITEN8; ton(64, 0.05, 'square', 0.03); }, zelle = (i) => [15 + (i % 3) * 34, i < 3 ? 40 : 82 + (Math.floor(i / 3) - 1) * 31];
    return fenster({
      merk: 'fangbuch', zeiger: () => BUCH.land * 10 + BUCH.i, land: () => LAND_IDS[BUCH.land],
      zeichne() {
        const l = LAND_IDS[BUCH.land], L = LAENDER[l], E = eintraege(l); mb(buchBild(), 0, 0);
        LAND_IDS.forEach((o, n) => { const da = a.voll[o], an = n === BUCH.land; mb(holzTafel(40, 30, an, n), 7 + n * 22, 0); if (da) mt(LAENDER[o].buchstabe, 17 + n * 22, 2.5, { a: 'center', g: 9, fett: true, c: '#ffe49a' }); else { ctx.fillStyle = an ? '#fff0c0' : '#c4a47a'; ctx.fillRect(16 + n * 22, 7, 2, 2); } }); mt('T', 17 + SEITEN8 * 22, 2.5, { a: 'center', g: 9, fett: true, c: '#b89468' }); mt(vollZahl() + '/' + SEITEN8, 235, 3, { a: 'right', g: 7, c: '#e4caa2' });
        tx(L.name, 15, 19, { g: 9, fett: true, c: TINTE }); const zahl = E.filter(e => e.id ? kennt(e.id) : kenntW(l, e.wesen)).length; tx(zahl + ' von ' + E.length, 116, 21, { a: 'right', g: 6.5, c: a.voll[l] ? '#a8402e' : TINTE2 }); strich(15, 30.5, 101);
        tx('Fische und Fundstücke', 15, 31.5, { g: 6, c: TINTE2 }); tx('Wesen', 15, 73.5, { g: 6, c: TINTE2 });
        E.forEach((e, i) => { const [x, y] = zelle(i), da = e.id ? kennt(e.id) : kenntW(l, e.wesen), geb = e.wesen && SP.gebunden[wesenNr(e.wesen)]; ctx.fillStyle = da ? 'rgba(255,252,236,0.75)' : 'rgba(150,104,60,0.13)'; ctx.fillRect(x, y, 32, 29); ctx.strokeStyle = 'rgba(112,70,40,0.45)'; ctx.lineWidth = 0.5; ctx.strokeRect(x + 0.25, y + 0.25, 31.5, 28.5);
          if (e.id) { if (da) ctx.drawImage(stoff('angel_zelle' + e.id, () => klein(gross(e.id), 60, 40)), x + 1, y + 4.5, 30, 20); else ctx.drawImage(stoff('angel_zelles' + e.id, () => klein(schemen(e.id), 60, 40)), x + 1, y + 4.5, 30, 20); } else { ctx.save(); ctx.beginPath(); ctx.rect(x + 0.5, y + 0.5, 31, 28); ctx.clip(); miniMitte(wesenNr(e.wesen), x + 16, y + 27, false, da ? '' : 'riss'); ctx.restore(); if (geb) ctx.drawImage(dingBild('siegel'), x + 24, y + 1, 7, 7); } if (i === BUCH.i) goldRahmen(x - 1, y - 1, 34, 31); });
        const e = E[BUCH.i], X = 129, B = 95, da = e.id ? kennt(e.id) : kenntW(l, e.wesen), q = e.id && KLEIN[e.id], nr = e.wesen && wesenNr(e.wesen), P = (t, y, c, g, max) => { umbruch(t, B, g || 7).slice(0, max || 9).forEach(z => { tx(z, X, y, { g: g || 7, c }); y += (g || 7) + 1.8; }); return y; };
        tx(da ? passend(e.id ? q.name : WESEN[nr].name, B, 8.5) : e.wesen && SP.gesehen[nr] ? WESEN[nr].name : '? ? ?', X, 19.5, { g: 8.5, fett: true, c: TINTE }); mb(typBuehne(e.id ? 'flut' : WESEN[nr].t1, 190, 92, !da), X, 32); ctx.save(); ctx.beginPath(); ctx.rect(X, 32, B, 46); ctx.clip();
        if (e.id) ctx.drawImage(da ? gross(e.id) : schattenriss(gross(e.id), 'angel_' + e.id, '#6e5238'), X + B / 2 - 32, 34, 64, 42.7); else if (da) grossMitte(nr, X + B / 2, 77, 43, false); else { const c = schattenriss(wesenBild(nr, 'f'), 'g' + nr, '#6e5238'), r = ausschnitt(wesenBild(nr, 'f')); ctx.drawImage(c, r.x, r.y, r.w, r.h, X + B / 2 - r.w / 4, 77 - r.h / 2 + Math.max(0, r.h - 86) / 4, r.w / 2, r.h / 2); } ctx.restore(); goldRahmen(X - 1, 31, B + 2, 48); let y = 82;
        if (!da) { const [w, z] = woUndWomit(l, e); y = P(w, y, TINTE, 7, 5); if (z) y = P(z, y + 1, TINTE2, 7, 4); if (y < 126) P(orteVon(l).filter(o => !KARTEN[o].geheim || warIn(o)).map(o => KARTEN[o].titel).join(', '), 128, TINTE2, 6, 2); return; }
        if (e.id) { const b = a.b[e.id]; y = P(q.text, y, TINTE, 7, 4); y = Math.max(y + 1, 117); strich(X, y - 1, B); tx(q.fund ? q.mass : 'Größter: ' + b.cm + ' cm, ' + gramm(gewicht(e.id, b.cm)), X, y + 1, { g: 6.5, c: TINTE }); tx(b.n + ' mal, ' + (KARTEN[b.o] ? KARTEN[b.o].titel : ''), X, y + 10, { g: 6.5, c: TINTE2 }); }
        else { const b = a.w[l + ':' + e.wesen], z = woUndWomit(l, e); y = P(z[0], y, TINTE, 7, 4); if (z[1]) y = P(z[1], y, TINTE2, 6.5, 2); y = Math.max(y + 1, 117); strich(X, y - 1, B); tx('Bis Lv ' + b.lv + ', ' + b.n + ' mal am Haken', X, y + 1, { g: 6.5, c: TINTE }); tx(passend((SP.gebunden[nr] ? 'Gebunden. ' : 'Noch nicht gebunden. ') + (SP.gebunden[nr] && KARTEN[b.o] ? KARTEN[b.o].titel : ''), B, 6.5), X, y + 10, { g: 6.5, c: SP.gebunden[nr] ? '#5a7a3a' : TINTE2 }); }
      },
      tipp(px, py) { if (py < 16 && px >= 6 && px < 205) { const n = Math.floor((px - 6) / 22); if (n >= 0 && n < SEITEN8) { BUCH.land = n; klick(); } return; } for (let i = 0; i < 9; i++) { const [x, y] = zelle(i); if (px >= x - 1 && px < x + 33 && py >= y - 1 && py < y + 30) { BUCH.i = i; ton(76, 0.03, 'square', 0.03); return; } } if (px > 126) setz(BUCH.land + 1); },
      taste(k) { const i = BUCH.i, c = i % 3; if (k === 'b' || k === 'm') { klick(); return this.fertig(); } if (k === 'a') return setz(BUCH.land + 1); if (k === 'left') { if (c) BUCH.i--; else { setz(BUCH.land - 1); BUCH.i += 2; return; } } else if (k === 'right') { if (c < 2) BUCH.i++; else { setz(BUCH.land + 1); BUCH.i -= 2; return; } } else if (k === 'up') BUCH.i = (i + 6) % 9; else if (k === 'down') BUCH.i = (i + 3) % 9; ton(76, 0.03, 'square', 0.03); },
    });
  }
  { const alt = beutelSeite; beutelSeite = async function () { for (; ;) { const id = await alt(); if (id !== 'angel_buch' || K) return id; await fangbuch(W && ORTE[W.karte.id] ? ORTE[W.karte.id][0] : null); } }; }
  { const alt = fundorte; fundorte = function (name) { const o = alt(name); if (SP && SP.beutel && SP.beutel.angel_buch) for (const l of LAND_IDS) if (kenntW(l, name)) o.push('an der Angel, ' + LAENDER[l].name); return o; }; }

  // ---------- Leute: drei Ruten von dreien, die sie nicht mehr brauchen. Dazu zwei, die von den stillen Stellen wissen ----------
  const ENGEL = 'd:Fischer am Steg', TJARK = 'g:eisspiegelε', STEG = 'g:fundhafenλ', DUNKEL = 'g:unterflussζ', GLAS = 'g:quallenbuchtζ';
  const muster = () => LAND_IDS.map(l => stand().voll[l] ? LAENDER[l].buchstabe : '_').join(' ') + ' T';
  // Rute und Zubehör gehen immer im selben Schritt in den Beutel wie das, was man dafür gibt. Gezeigt wird danach. Sonst geht etwas verloren, wenn mitten in den Sätzen gespeichert und neu geladen wird
  const nimmRute = (n) => { if (!hat(n)) gib(RUTEN[n].id, 1); stand().rute = n; };
  async function bekommen(n) { nimmRute(n); await klaenge([[60, 64, 67], [60, 67, 72], [60, 67, 72, 79]][n - 1], 0.35, 'triangle', 7); await zeigeRute(n); }
  function zeigeRute(n) { let t = 0; return fenster({ merk: 'angelrute', zeichne() { t++; ctx.fillStyle = 'rgba(30,16,12,0.4)'; ctx.fillRect(0, 0, 240, 160); kasten(36, 34, 168, 78); ctx.drawImage(ruteBild(n), 42, 40, 64, 64); tx(RUTEN[n].name, 112, 42, { fett: true, g: 9, c: TINTE }); umbruch(RUTEN[n].text, 86, 7).slice(0, 5).forEach((z, q) => tx(z, 112, 56 + q * 9.5, { g: 7, c: TINTE2 })); }, tipp() { if (t > 15) { klick(); this.fertig(); } }, taste(k) { if (t > 15 && (k === 'a' || k === 'b')) { klick(); this.fertig(); } } }); }
  const alleTexte = (f) => [].concat(f.text || (f.kampf && f.kampf.nach) || []);
  async function fischer(f) {
    const N = stand().name ? 'Engelbert' : 'Fischer', a = stand();
    if (!hat(1)) {
      await rede(alleTexte(f), N); await rede(['Seitdem angle ich gar nicht mehr. Ich stelle morgens den Eimer hin und warte auf Kundschaft.'], N); ton(55, 0.16, 'sine', 0.09); await sag('Platsch. Ein Plansch schaut über den Stegrand, sucht sich etwas aus, legt eine Muschel hin und nickt.');
      await rede(['Siehst du? Stammkunde.', 'Meine Rute steht jetzt nur noch im Weg. Nimm du sie. Weide, selbst gebogen. Beim ersten Mal hat sie zurückgebogen.'], N); gib('angel_buch', 1); await bekommen(1);
      await rede(['Und das Buch dazu. Ist mir mal ins Wasser gefallen, seitdem ist es leer. Vorne stand mein Name drin.', 'Seitdem bin ich „der vom Steg“. Neun Buchstaben waren es. Das T ist mir geblieben. Falls dir da draußen einer von den anderen acht an den Haken geht: Ich nehme sie auch einzeln.'], N); ton(79, 0.2, 'square', 0.05);
      await rede(['Und sei nett zu dem, was herauskommt. Es ist nass und hat schlechte Laune. Mit Feuer brauchst du ihm da nicht zu kommen.'], N);
      await sag('Du steckst das Fangbuch ein. Es liegt im Beutel unter Besonderes.'); return sag('Wo ab und zu etwas aus dem Wasser springt, kannst du angeln: hinstellen, A drücken, fertig. Hier am Fluss zum Beispiel.');
    }
    if (!SP.beutel.angel_buch) { gib('angel_buch', 1); ton(79, 0.2, 'square', 0.05); await rede('Halt, dein Buch! Das lag noch hier. Es ist ein bisschen feucht. Das war es vorher auch schon.', N); }
    const n = vollZahl(); if (n === SEITEN8 && !a.name) {
      await sag('Du schlägst das Buch auf und hältst es ihm hin. Acht Seiten, acht Buchstaben.'); await rede(['E. N. G. E. L... Moment. B, E, R. Und hinten mein T!', 'Engelbert. ENGELBERT! Das bin ja ich!', 'Und ich dachte die ganzen Jahre, es hätte etwas mit Angeln zu tun.'], N); a.name = 1; gib('angel_schwimmer', 1); f.name = 'Engelbert'; await klaenge([60, 64, 67, 72, 76, 79], 0.6, 'triangle', 9);
      await sag('Er sagt ihn noch einmal leise, dann laut, dann zum Fluss. Drüben legt der Plansch zwei Muscheln hin.'); await rede(['Hier. Mein allererster Schwimmer. Den habe ich nie weggegeben, weil mein Name draufsteht. Ich konnte nur nicht mehr lesen, dass es meiner ist.', 'Warte. ...So. Jetzt steht deiner darunter. Dann weiß das Wasser, dass wir zusammengehören.'], 'Engelbert'); ton(79, 0.3, 'square', 0.05);
      return sag('Du bekommst den Schwimmer mit den zwei Namen. Er schwimmt ab jetzt an jeder Rute: Deine Serie wächst doppelt so schnell, und die Schnur verzeiht mehr.');
    }
    if (a.name) return rede([['Engelbert mein Name. Entschuldige, ich sage das heute jedem.', 'Meine Frau nennt mich jetzt auch so. Vorher hat sie immer „Du da“ gesagt. Vierzig Jahre. Ich dachte, das wäre ein Kosename.'], ['Der Plansch hat jetzt auch einen Namen. Kundschaft. Er hört darauf.', 'Engelbert. Es passt mir noch. Ich hatte Angst, es wäre eingelaufen.']][zufall(2)], 'Engelbert');
    const z = a.b.muschel && !a.muschel; if (z) { a.muschel = 1; await rede(['Eine von den blanken! Aus dem Wasser gezogen? Dann zahlt er da unten auch.', 'Ich bin nicht der Einzige. Das muss ich erst mal verdauen.'], N); }
    if (n) return rede(['Zeig mal her. „' + muster() + '“', n < 4 ? 'Doch. Doch, das bin ich. Hinten das T, das erkenne ich sofort.' : n < 6 ? 'Es liegt mir auf der Zunge. Da liegt es seit Jahren. Sag nichts!' : 'Gleich habe ich es. Oder du. Einer von uns hat es gleich.'], N);
    if (!z) return rede([['Und, beißt etwas? Bei mir beißt nur die Kundschaft.', 'Wenn eine Seite voll ist, zeig sie mir. Vielleicht kommt mir etwas bekannt vor.'], ['Nicht zu straff und nicht zu locker. Das hat mir jemand beigebracht. Ich hoffe, ich war es selbst.', 'Und bleib stehen, wo es gut läuft. Das Wasser merkt sich, wer nett war.']][zufall(2)], N);
  }
  async function tjark(f) {
    const N = 'Tjark', a = stand(); if (!hat(2)) {
      await rede(alleTexte(f), N); if (!hat(1)) return rede(['Hast du überhaupt schon mal geangelt? In Lianenfurt steht einer am Steg, der gibt seine Rute her.', 'Fang damit an. Mit etwas, das nicht lacht.'], N);
      await rede(['Seit Wochen geht das so. Kaum packe ich ein, lacht es da unten.', 'Ich habe extra diese Rute gebaut. Die Schnur summt, wenn einer kommt. Jetzt summt sie. Und er lacht. Zweistimmig!'], N); await rede(['Nimm du sie. Vor mir hat er die Achtung verloren.', 'Die Löcher mit den Deckeln sind von mir, vier Stück, alle am Ufer. Danach bitte wieder zumachen. Ich bin in jedes schon mal hineingefallen.'], N); return bekommen(2);
    }
    if (a.b.lachforelle && !a.gelacht) { a.gelacht = 1; gib('silbersiegel', 2); await rede(['Eine Lachforelle. EINE. So klein.', 'Und worüber hat sie die ganze Zeit... Ach so.', 'Meine Mütze. Ja gut. Das hätte sie auch gleich sagen können.'], N); ton(79, 0.2, 'square', 0.05); return sag('Tjark zieht zwei Silbersiegel aus der Mütze. Es ist wirklich eine sehr lustige Mütze.'); }
    if (a.gelacht) return rede(['Wir lachen jetzt zusammen. Sie fängt an, ich komme ein bisschen später.', 'Am Abend erzähle ich ihr einen Witz ins Loch. Am Morgen versteht sie ihn.'], N);
    return rede(['Pssst. Hörst du? Da. Schon wieder.', 'Vier Deckel, alle vom Ufer aus zu erreichen. Hol ihn mir hoch, ich will nur wissen, worüber.'], N);
  }
  async function stegAngler(f) {
    const N = 'Stegangler', a = stand(); if (hat(3)) return rede([['Heute ist Dienstag. Den ganzen Tag schon.', 'Ich bin beim Nachmittag. Es regnet ein bisschen darin. Schön.'], ['Pssst. Ich habe frei.', 'Wenn da unten ein Sonntag schwimmt: Den darfst du behalten. Die sind immer so schnell vorbei.']][zufall(2)], N);
    if (a.dienstag === 1 && SP.beutel.angel_dienstag) {
      await rede(['Das ist er. Ein ganzer Dienstag. Und kaum benutzt.'], N); gib('angel_dienstag', -1); a.dienstag = 2; nimmRute(3); await sag('Er trocknet ihn am Ärmel ab, klappt ihn auf und setzt sich hinein wie in einen Liegestuhl.');
      await rede(['Ich habe seit dem Frühjahr keinen freien Tag gehabt. Jetzt habe ich einen, da schreibt mir keiner etwas hinein.', 'Die Rute brauche ich heute also nicht. Nimm sie. Sie war mir immer zu lang, sie reicht bis vorgestern.', 'Da unten stehen die Großen. Die wissen noch gar nicht, dass sie keiner mehr kennt.'], N); return bekommen(3);
    }
    if (a.dienstag === 2) { await rede(['Moment. Deine Rute steht noch hier. Ich habe mich hingesetzt, und dann war Vormittag.'], N); return bekommen(3); }      // falls der Dienstag schon weg ist, die Rute aber fehlt
    await rede(alleTexte(f), N); if (!hat(1)) return; if (!hat(2)) return rede(['Fangen kann ich ihn nicht. Dazu müsste die Schnur zuhören. Auf dem Eisspiegel im Frostkamm soll einer so eine haben.'], N);
    if (!a.dienstag) { a.dienstag = 1; if (SP.beutel.angel_dienstag) { await rede(['Kalenderblatt, einmal ganz. Jemand muss ihn verloren haben.', 'Moment. Was hängt dir da aus dem Beutel?'], N); return stegAngler(f); }
      return rede(['Kalenderblatt, einmal ganz. Jemand muss ihn verloren haben. Mit meiner Schnur komme ich nicht heran, die ist zu lang. Ich fange immer nur, was darunter ist.', 'Aber deine, die summt ja. Wirf hier im Hafen aus. Und fass ihn am Abend an, vorne ist er noch glitschig.'], N); }
    return rede(['Ein Dienstag braucht Geduld. Man kann ihn nicht vor dem Montag herausziehen.', 'Hier im Hafen, mit der Schnur, die summt.'], N);
  }
  function wegwort() {                               // von hier zur nächsten stillen Stelle, in Schritten
    const s = W.s, L = stellen(W.karte.id).map(([x, y]) => [Math.abs(x - s.x) + Math.abs(y - s.y), x - s.x, y - s.y]).sort((a, b) => a[0] - b[0]), q = L[Math.min(1, L.length - 1)]; if (!q) return ''; const [, dx, dy] = q, Z = ['', 'einen Schritt', 'zwei Schritte', 'drei Schritte', 'vier Schritte', 'fünf Schritte', 'sechs Schritte', 'sieben Schritte', 'acht Schritte', 'neun Schritte', 'zehn Schritte', 'elf Schritte', 'zwölf Schritte'], n = (v) => Z[Math.abs(v)] || Math.abs(v) + ' Schritte';
    return [dy ? n(dy) + ' nach ' + (dy < 0 ? 'oben' : 'unten') : '', dx ? n(dx) + ' nach ' + (dx < 0 ? 'links' : 'rechts') : ''].filter(Boolean).join(' und ');
  }
  async function hinweis(f, N, vorher, nachher) { await rede(alleTexte(f), N); const w = wegwort(); await rede(vorher.concat(w ? nachher(w) : []), N); }
  // Wer sagt etwas zum Angeln? Gibt eine Funktion zurück oder nichts, dann redet die Figur wie immer
  function geberRede(f) {
    if (!SP || !SP.team.length || !W || K) return null; const o = W.karte.id, frei2 = f.fn !== 'aufgabe' && !(f.kampf && !fl('k_' + f.id));
    if (o === 'lianenfurt' && f.id === ENGEL) return () => fischer(f); if (!frei2) return null; if (o === 'eisspiegel' && f.id === TJARK) return () => tjark(f); if (o === 'fundhafen' && f.id === STEG) return () => stegAngler(f); if (!hat(1)) return null;
    if (o === 'unterfluss' && f.id === DUNKEL) return () => hinweis(f, 'Dunkelangler', hat(2) || hat(3) ? ['Gestern hatte ich etwas sehr Langes dran. Hinten habe ich noch gezogen, da war es vorne schon wieder weg.'] : ['Manchmal ist da etwas sehr Langes. Mit der Weide kriegst du es nicht. Da lacht es nur, und das ist kein schöner Klang im Dunkeln.'], (w) => hat(2) || hat(3) ? ['Es liegt gern, wo das Wasser ganz glatt ist. Ich sehe es nicht, ich höre es: Da plätschert nichts.', 'Heute plätschert nichts ungefähr ' + w + '. Morgen ist es woanders still.'] : []);
    if (o === 'quallenbucht' && f.id === GLAS) return () => hinweis(f, 'Glas', ['Und zwischen den Quallen zieht auch noch so ein Langer umher. Wo der liegt, hüpft gar nichts mehr. Spiegelglatt. Unheimlich.'], (w) => hat(2) || hat(3) ? ['Heute liegt er ungefähr ' + w + ' von hier. Ich schaue da nicht hin. Schau du.'] : ['Aber mit so einer Weidenrute? Nein. Es müsste eine sein, die summt.']); return null;
  }
  function geberZeichen(f) {                         // '?' hat etwas für dich, '!' wartet auf dich
    const o = W && W.karte && W.karte.id; if (!SP || !SP.team.length) return ''; const a = SP.angel || {}; if (o === 'lianenfurt' && f.id === ENGEL) return !hat(1) ? '?' : vollZahl() === SEITEN8 && !a.name ? '!' : ''; if (f.kampf && !fl('k_' + f.id)) return '';
    if (o === 'eisspiegel' && f.id === TJARK) return hat(1) && !hat(2) ? '?' : hat(2) && a.b && a.b.lachforelle && !a.gelacht ? '!' : ''; if (o === 'fundhafen' && f.id === STEG) return hat(2) && !hat(3) ? (a.dienstag === 2 ? '!' : a.dienstag === 1 ? (SP.beutel.angel_dienstag ? '!' : '') : '?') : ''; return '';
  }
  { const alt = zeichenVon; zeichenVon = function (f) { return alt(f) || geberZeichen(f); }; }
  { const alt = istGeber; istGeber = function (ort, id) { return (ort === 'lianenfurt' && id === ENGEL) || alt(ort, id); }; }     // Er steht immer am Steg. Kundschaft kommt schließlich jederzeit

  // ---------- Was man am Wasser sieht: ab und zu springt etwas. Und wo es ganz still ist, glänzt es wie ein Spiegel ----------
  const kam = () => { const k = W.karte, s = W.s, bw = k.w * 32, bh = k.h * 32; return [bw <= 480 ? -(480 - bw) / 2 : Math.max(0, Math.min(bw - 480, s.px * 2 - 224)), bh <= 320 ? -(320 - bh) / 2 : Math.max(0, Math.min(bh - 320, s.py * 2 - 144))]; };
  const SPRUNG = { t: 0, naechster: 120 };
  function sprungDing(q) {                           // ein Ding, das im Wasser springt, taucht und wieder von vorn beginnt
    const d = { angelsee: 1, x: -1, y: -1, px: 0, py: 0, hoch: 0, tief: 0, male() {
      if (W.angelt || W.karte.id !== q.id || W.ritt) return null; SPRUNG.t++; if (SPRUNG.t < SPRUNG.naechster) return null;
      if (SPRUNG.t === SPRUNG.naechster) { const p = sprungPlatz(q); if (!p) { SPRUNG.t = 0; SPRUNG.naechster = 60; return null; } Object.assign(SPRUNG, { x: p[0], y: p[1], r: Math.random() < 0.5 ? -1 : 1, g: 0.8 + Math.random() * 0.5 }); d.px = p[0] * 16; d.py = p[1] * 16 + 16; }
      const t = SPRUNG.t - SPRUNG.naechster; if (t > 74) { SPRUNG.t = 0; SPRUNG.naechster = 170 + zufall(210); return null; } return sprungBild(q.art, t);
    } }; return d;
  }
  function sprungPlatz(q) {
    const [kx, ky] = kam(), k = W.karte, s = W.s, N = nass(q.id); for (let v = 0; v < 40; v++) { const x = Math.floor(kx / 32) + 1 + zufall(13), y = Math.floor(ky / 32) + 2 + zufall(7); if (q.deckel) { const L = q.deckel.map(z => z.split(',').map(Number)).filter(z => z[0] * 32 > kx - 16 && z[0] * 32 < kx + 470 && z[1] * 32 > ky && z[1] * 32 < ky + 300); return L.length ? L[zufall(L.length)] : null; }
      if (['', '1,0', '-1,0', '0,1'].every(o => { const [a, b] = o ? o.split(',').map(Number) : [0, 0]; return kachel(x + a, y + b) === N; }) && !gesperrt(k, x, y) && !figurBei(x, y) && Math.abs(x - s.x) + Math.abs(y - s.y) > 1) return [x, y]; } return null;
  }
  const sprungLein = document.createElement('canvas'); sprungLein.width = 96; sprungLein.height = 96;
  function sprungBild(art, t) {
    const c = sprungLein, x = c.getContext('2d'), F2 = FARBEN[art], cy = 58, r = SPRUNG.r; x.clearRect(0, 0, 96, 96); if (art === 'eis') {           // der Deckel hüpft ein wenig, darunter blubbert es
      if (t < 44) { const h = Math.abs(Math.sin(t / 44 * Math.PI * 3)) * 5; x.drawImage(deckelBild(0), 0, 0, 72, 44, 18, 28 - h, 72, 44); for (let i = 0; i < 6; i++) { const q = (t + i * 7) % 24; x.globalAlpha = 1 - q / 24; x.fillStyle = F2.tropfen[i % 3]; x.fillRect(Math.round(48 + (i - 2.5) * 6), Math.round(46 - q * 0.8), 2, 2); } x.globalAlpha = 1; } return c; }
    const T = 30, ax = 48 - r * 17, bx = 48 + r * 17; if (t < 26) { ring(x, ax, cy, 3 + t, 0.9 - t / 28, F2.ring); spritzer(x, ax, cy, t, 7, 1.1, F2); } if (t >= T && t < T + 30) { const q = t - T; ring(x, bx, cy, 3 + q, 1 - q / 30, F2.ring); ring(x, bx, cy, q * 0.6, 0.8 - q / 30, F2.ring); spritzer(x, bx, cy, q, 9, 1.4, F2); }
    if (t < T) { const q = t / T, px = ax + (bx - ax) * q, py = cy - Math.sin(q * Math.PI) * 30 * SPRUNG.g, w = Math.atan2(-Math.cos(q * Math.PI) * 30, r * 22); x.save(); x.translate(px, py); x.rotate(r > 0 ? w : Math.PI - w); if (r < 0) x.scale(1, 1); const P = F.silber; if (r < 0) { x.rotate(Math.PI); x.scale(-1, 1); x.rotate(0); }
      x.fillStyle = css(P[0]); x.beginPath(); x.ellipse(0, 0, 9, 4.6, 0, 0, 7); x.fill(); x.beginPath(); x.moveTo(-6, 0); x.lineTo(-14, -5); x.lineTo(-14, 5); x.fill(); x.fillStyle = css(P[2]); x.beginPath(); x.ellipse(0, 0, 7.6, 3.3, 0, 0, 7); x.fill(); x.fillStyle = css(P[4]); x.beginPath(); x.ellipse(1, -1.2, 5, 1.4, 0, 0, 7); x.fill(); x.fillStyle = css(P[2]); x.beginPath(); x.moveTo(-7, 0); x.lineTo(-12, -3); x.lineTo(-12, 3); x.fill(); x.fillStyle = '#2a2038'; x.fillRect(4, -2, 2, 2); x.restore(); }
    return c;
  }
  const spiegelBild = (n) => stoff('angel_spiegel' + n, () => {                  // spiegelglatt: ein ruhiges Oval, über das langsam ein Glanz zieht
    const m = mal(64, 44, 6), g = n / 24 * 90 - 14; for (let y = 0; y < 44; y++) for (let x = 0; x < 64; x++) { const r = Math.hypot((x - 32) / 25, (y - 22) / 13); if (r >= 1) continue; const rand = r > 0.9, d = Math.abs(x + (22 - y) * 0.5 - g), a = rand ? 0.34 : d < 4 ? 0.44 : d < 8 ? 0.24 : 0.13; m.x.fillStyle = 'rgba(' + (rand ? '196,240,240,' : '236,252,250,') + a + ')'; m.x.fillRect(x, y, 1, 1); } return m.c;
  });
  function stellenDinge(id) {
    const tag = tagNr(); W.angelTag = tag; W.dinge = (W.dinge || []).filter(d => !d.angelstelle).concat(stellen(id).map(([x, y], i) => ({ angelstelle: 1, x: -1, y: -1, px: x * 16, py: y * 16 + 3, flach: 1, male: () => W.karte.id !== id ? null : spiegelBild(Math.floor(((bildNr + i * 41) % 192) / 8)) })));
  }
  { const alt = betreten; betreten = function (id, k) {
    alt(id, k); if (KARTEN[id] !== k) return; if (id === 'lianenfurt' && SP.angel && SP.angel.name) for (const f of W.fig) if (f.id === ENGEL) f.name = 'Engelbert'; const q = ORTE[id]; if (!q) return; SPRUNG.t = 0; SPRUNG.naechster = 90 + zufall(90);
    W.dinge = (W.dinge || []).concat(sprungDing({ id, art: q[1], deckel: q[2] && q[2].deckel })); if (q[2] && q[2].deckel) for (const p of q[2].deckel) { const [x, y] = p.split(',').map(Number); W.dinge.push({ angeldeckel: p, x: -1, y: -1, px: x * 16 + 3, py: y * 16 + 4, flach: 1, male: () => (W.angelt && W.s.x + DX[W.s.dir] === x && W.s.y + DY[W.s.dir] === y) || (SPRUNG.t >= SPRUNG.naechster && SPRUNG.x === x && SPRUNG.y === y && SPRUNG.t - SPRUNG.naechster < 44) ? null : deckelBild(0) }); }
    if (STELLE.orte.includes(id)) stellenDinge(id);
  }; }
  { const alt = weltSchritt; weltSchritt = function () { alt(); if (W && !K && W.angelTag !== undefined && bildNr % 120 === 11 && STELLE.orte.includes(W.karte.id) && W.angelTag !== tagNr() && !sperre) stellenDinge(W.karte.id); }; }

  // Für die Prüfung in tools/schnelltest.py und für Messungen
  window.ANGELN = { ORTE, LAENDER, KLEIN, RUTEN, STELLE, ART, BESITZER, DRILL_MITTE, FINGER, wuerfle, fangWesen, messen, gewicht, stellen, ufer, vorn, drillNeu, drillSchritt, klasseVon, abLv, serie, glanzLose, stand, gross, ruteBild, schwimmerBild, deckelBild, fangbuch, fangKarte, zeigeRute, pruefeSeite, wegwort, geberRede, geberZeichen, amWasser, runde, leisteOben, landung, nachtHier };
}
