'use strict';
// ===================================================================
// NACHHALL  -  Beete, Ernte und Kochen (Beschreibung in docs/nebenbei.md)
// Beete in jedem Dorf und jeder Stadt, zwoelf Beeren in vier Wachstumsstufen, Kessel in den Rasthaeusern,
// jede roh mit eigener kleiner Wirkung, sechzehn Gerichte, ein Kochbuch, zwei Aufgaben. Spielstand: SP.beete (fehlt er, gelten die Vorgaben aus beetStand).
// Alles haengt sich von aussen an: betreten, frei, ansprechen, weltSchritt, setzeWesen, wahl, Beutel.
// ===================================================================
const BEET = {};                                      // was andere Dateien und die Pruefung brauchen
{
  // ---------- Sorten: dauer in Sekunden ohne Giessen, menge je Ernte, treu = waechst nach der Ernte noch so oft nach, heim = Land, in dem es schneller geht, roh = Wirkung ungekocht (klar: 1 fuer jeden Zustand oder eine Liste), kurz = dasselbe in Worten.
  // Die Kennungen stammen noch aus der Zeit, als hier Gemuese wuchs, sie bleiben wegen der Spielstaende ----------
  const SORTEN = {
    radieschen: { name: 'Rubibeere', saat: 'Rubisaat', dauer: 900, menge: 3, heim: 'gruen', saatPreis: 40, preis: 14, roh: { heil: 15 }, kurz: '15 KP', text: 'Wird erst rot, wenn man sie ruft.' },
    minze: { name: 'Mimbeere', saat: 'Mimsaat', dauer: 1200, menge: 3, treu: 2, heim: 'gruen', saatPreis: 60, preis: 14, roh: { klar: ['schlaf', 'faeule'] }, kurz: 'löst Schlaf und Fäule', text: 'Man weiß wieder, was man in der Küche wollte.' },
    bohne: { name: 'Lumbeere', saat: 'Lumsaat', dauer: 1500, menge: 3, treu: 2, heim: 'moor', saatPreis: 80, preis: 18, roh: { klar: ['droehnen'] }, kurz: 'löst Dröhnen', text: 'Hört gut zu und sagt es nur dem Topf.' },
    kohl: { name: 'Wolbeere', saat: 'Wolsaat', dauer: 2400, menge: 2, heim: 'stufen', saatPreis: 120, preis: 44, roh: { heil: 50 }, kurz: '50 KP', text: 'Innen Beere, außen Wetter. Am besten mit Schnur ernten.' },
    pilz: { name: 'Glimbeere', saat: 'Glimsaat', dauer: 1800, menge: 3, treu: 2, heim: 'tief', saatPreis: 90, preis: 22, roh: { klar: ['geblendet'] }, kurz: 'löst Geblendet', text: 'Leuchtet auch im Bauch, aber da sieht es keiner.' },
    salat: { name: 'Huibeere', saat: 'Huisaat', dauer: 1200, menge: 3, heim: 'kueste', saatPreis: 60, preis: 16, roh: { klar: ['umrankt', 'starre'] }, kurz: 'löst Umrankt und Starre', text: 'Zeigt, wohin der Wind wollte.' },
    kuerbis: { name: 'Brumbeere', saat: 'Brumsaat', dauer: 3000, menge: 2, heim: 'heide', saatPreis: 140, preis: 56, roh: { satt: 3 }, kurz: '3 Einsätze je Attacke', text: 'Brummt, sobald sie reif ist.' },
    moehre: { name: 'Fribeere', saat: 'Frisaat', dauer: 1800, menge: 3, heim: 'frost', saatPreis: 80, preis: 22, roh: { klar: ['brand'] }, kurz: 'löst Brand', text: 'Hat den ganzen Winter gefroren und ist davon süß geworden.' },
    kamille: { name: 'Gambeere', saat: 'Gamsaat', dauer: 1800, menge: 3, treu: 2, heim: 'frost', saatPreis: 90, preis: 22, roh: { klar: ['furcht', 'gewimmel'] }, kurz: 'löst Furcht und Gewimmel', text: 'Erst gähnt sie. Dann du. Dann alle.' },
    melone: { name: 'Dunbeere', saat: 'Dunsaat', dauer: 3000, menge: 2, heim: 'sand', saatPreis: 140, preis: 56, roh: { lieb: 5 }, kurz: 'Vertrauen +5', text: 'Wächst nur im Schatten. Den bringt sie selbst mit.' },
    tomate: { name: 'Glubeere', saat: 'Glusaat', dauer: 2400, menge: 3, heim: 'asche', saatPreis: 120, preis: 32, roh: { klar: ['frostbiss', 'durchnaesst'] }, kurz: 'löst Frostbiss und Nass', text: 'Mit drei davon braucht man keine Jacke.' },
    ohne: { name: 'Nixbeere', saat: 'Nixsaat', dauer: 1500, menge: 2, heim: '', saatPreis: 0, preis: 0, roh: { klar: 1 }, kurz: 'löst jeden Zustand', text: 'Hieß einmal anders. Sie wartet auf Vorschläge.' },
  };
  const S_NAMEN = Object.keys(SORTEN), NASS = 900, TAG = 2400;

  // ---------- Gerichte: rezept aus Sortennamen, 'fisch' steht fuer irgendeine Zutat aus dem Wasser. koch = Wirkung ----------
  const GERICHTE = {
    brot: { name: 'Rubibrot', aus: ['radieschen', 'radieschen'], koch: { heil: 40 }, text: '40 KP. Knackt so laut, dass sogar der Gegner kurz hinsieht.', tipp: 'Zweimal rot, einmal Brot.' },
    minztee: { name: 'Mimtee', aus: ['minze', 'minze'], koch: { heil: 20, klar: 1 }, text: '20 KP und löst jeden Zustand. Was war noch mal? Eben.', tipp: 'Zwei Handvoll gegen das Vergessen.' },
    suppe: { name: 'Ohrensuppe', aus: ['bohne', 'minze', 'radieschen'], koch: { heil: 35, team: 1 }, text: '35 KP für alle. Beim Essen redet man von selbst leiser.', tipp: 'Rot, still und eine Beere, die man sonst immer vergisst.' },
    mus: { name: 'Lumbrei', aus: ['bohne', 'bohne'], koch: { satt: 5 }, text: '5 Einsätze je Attacke. Beim zweiten Löffel fällt einem alles ein.', tipp: 'Zwei, die gut zuhören, püriert.' },
    kloss: { name: 'Wolkenkloß', aus: ['kohl', 'kohl', 'radieschen'], koch: { heil: 140 }, text: '140 KP. Vor dem Essen am Teller festbinden.', tipp: 'Doppelt Wetter und etwas Rotes, das es am Boden hält.' },
    pfanne: { name: 'Glimpfanne', aus: ['minze', 'pilz', 'pilz'], koch: { satt: 99 }, text: 'Füllt alle Einsätze einer Kreatur. Und das Licht im Zelt spart man sich.', tipp: 'Zwei Lichter und eine Beere, die daran denkt, sie auszumachen.' },
    wickel: { name: 'Windwickel', aus: ['bohne', 'moehre', 'salat'], koch: { heil: 80, klar: 1 }, text: '80 KP und löst jeden Zustand. Rollt sich bei Westwind selbst.', tipp: 'Etwas Süßes und etwas Stilles, eingerollt in den Wind.' },
    brumm: { name: 'Brumsuppe', aus: ['kuerbis', 'moehre'], koch: { heil: 70, team: 1 }, text: '70 KP für alle. Der Topf summt dazu. Meistens Bass.', tipp: 'Eine brummt, eine friert.' },
    weck: { name: 'Weckbrühe', aus: ['minze', 'radieschen', 'tomate'], koch: { weck: 1 }, text: 'Weckt Besiegte mit halber KP. Trinken muss man nicht, Riechen reicht.', tipp: 'Glut, Rot und etwas gegen das Vergessen. Das hört man noch zwei Zimmer weiter.' },
    gaehn: { name: 'Gähntee', aus: ['kamille', 'minze'], koch: { klar: 1, team: 1 }, text: 'Löst bei allen jeden Zustand. Bitte einmal kräftig strecken.', tipp: 'Die eine macht müde, die andere merkt es sich.' },
    duft: { name: 'Duftkuchen', aus: ['kamille', 'kuerbis'], koch: { duft: 600 }, text: 'Lockt 10 Minuten seltene Wesen ins Gras. Vom Kuchen kriegt keiner was.', tipp: 'Ein Gähnen und ein Brummen, goldbraun gebacken.' },
    happen: { name: 'Happen', aus: ['melone', 'moehre'], koch: { lieb: 20 }, text: 'Vertrauen +20. Man bekommt ein Stück zurück. Das kleinere.', tipp: 'Süß aus dem Schnee, süß aus dem Sand.' },
    eintopf: { name: 'Gluttopf', aus: ['bohne', 'kohl', 'tomate'], koch: { heil: 120, team: 1 }, text: '120 KP für alle. Bleibt warm, bis jemand „Danke“ sagt.', tipp: 'Feuer unten, Wetter oben, und in der Mitte hört jemand zu.' },
    fest: { name: 'Festmahl', aus: ['kuerbis', 'melone', 'tomate'], koch: { heil: 60, lieb: 8, satt: 3, team: 1 }, text: 'Für alle: 60 KP, 3 Einsätze, Vertrauen +8. Ein Stück bleibt übrig.', tipp: 'Gebrumm, Schatten und Glut. Alles auf einen Tisch und alle drum herum.' },
    fisch: { name: 'Fischsuppe', aus: ['fisch', 'tomate'], koch: { heil: 160 }, text: '160 KP. Der Fisch wurde gefragt. Er hat nicht widersprochen.', tipp: 'Etwas Nasses, etwas Warmes.' },
    kuchen: { name: 'Nixkuchen', aus: ['kuerbis', 'minze', 'ohne'], koch: { heil: 999, klar: 1, satt: 99, team: 1 }, text: 'Macht alle wieder ganz gesund. Jeder denkt dabei an jemanden.', tipp: 'Backe etwas, dem du selbst einen Namen gegeben hast. Dazu das Brummen und die Beere fürs Gedächtnis.' },
  };
  const REST = { name: 'Löffelding', koch: { heil: 25 }, text: '25 KP. Niemand weiß, was es ist. Es selbst auch nicht.' };
  const ESSBAR = (it) => it.koch || it.roh;       // Gericht oder rohe Beere, null fuer alles andere
  const MIT_FISCH = () => Object.values(ITEMS).some(it => it.fach === 'zutaten' && !it.beet);       // Zutaten aus dem Wasser legt js/08l_angeln.js an
  const G_NAMEN = Object.keys(GERICHTE), gerichteDa = () => G_NAMEN.filter(g => g !== 'fisch' || MIT_FISCH());

  // ---------- Dinge im Beutel ----------
  let verkauft = 0;                                   // 1, solange man beim Kraemer verkauft: Saat bringt dann nur ein Zehntel, sonst waere sie mehr wert als die Ernte
  for (const s of S_NAMEN) {
    const q = SORTEN[s]; ITEMS['ernte_' + s] = { name: q.name, fach: 'zutaten', preis: q.preis, beet: 'ernte', sorte: s, roh: q.roh, text: 'Roh: ' + q.kurz + '. ' + q.text };
  }
  for (const s of S_NAMEN) {                          // erst alle Beeren, dann alle Saat: so stehen sie auch im Beutel
    const q = SORTEN[s]; ITEMS['saat_' + s] = { name: q.saat, fach: 'zutaten', beet: 'saat', sorte: s, text: 'Reif in ' + Math.round(q.dauer / 60) + ' Minuten. ' + q.name + ' roh: ' + q.kurz + '.', get preis() { return verkauft ? Math.round(q.saatPreis / 5) : q.saatPreis; } };
  }
  // Die Nixbeere heisst, wie man sie nennt. Saat und Kuchen heissen mit, eine Endung „beere“ faellt dabei weg
  const getauft = () => (SP && SP.beete && SP.beete.name) || '', krautName = () => getauft() || SORTEN.ohne.name, stamm = () => getauft().replace(/beere$/i, '').trim() || getauft();
  const nenne = (id, was, fn) => Object.defineProperty(ITEMS[id], was, { enumerable: true, configurable: true, get: fn });
  nenne('ernte_ohne', 'name', krautName); nenne('ernte_ohne', 'text', () => 'Roh: ' + SORTEN.ohne.kurz + '. ' + (getauft() ? 'Der Name ist von dir. Er steht ihr gut.' : SORTEN.ohne.text));
  nenne('saat_ohne', 'name', () => getauft() ? stamm() + 'saat' : SORTEN.ohne.saat); nenne('saat_ohne', 'text', () => getauft() ? 'Fürs Beet. Vorn steht jetzt ein Name drauf. Von Hand, ein bisschen schief.' : 'Ein Tütchen ohne Aufschrift. Es raschelt, wenn man laut nachdenkt.');
  const wert = (aus) => aus.reduce((s, z) => s + (z === 'fisch' ? 30 : SORTEN[z].preis), 0);
  for (const g of G_NAMEN) { const q = GERICHTE[g]; q.id = g; q.aus.sort(); ITEMS['koch_' + g] = { name: q.name, fach: 'kueche', preis: q.aus.includes('ohne') ? 0 : wert(q.aus), koch: q.koch, text: q.text }; if (q.koch.weck) ITEMS['koch_' + g].weck = true; }
  nenne('koch_kuchen', 'name', () => getauft() ? stamm() + 'kuchen' : GERICHTE.kuchen.name);
  ITEMS.koch_rest = { name: REST.name, fach: 'kueche', preis: 0, koch: REST.koch, text: REST.text };
  ITEMS.kochbuch = { name: 'Kochbuch', fach: 'besonderes', preis: 0, text: 'Vorn steht „Rezepte“. Dann kommt lange nichts. Das liegt an dir.' };
  FAECHER.push(['kueche', 'Küche'], ['zutaten', 'Zutaten']);

  // ---------- Spielstand ----------
  // uhr laeuft mit der Spielzeit, aber nie rueckwaerts und auch dort weiter, wo die Sonne stehen bleibt (Flimmersand vor dem Ende seiner Geschichte)
  function beetStand() {
    const b = SP.beete || (SP.beete = {}); if (b.uhr === undefined) b.uhr = 0; if (b.sah === undefined) b.sah = SP.zeit || 0; if (!b.p) b.p = {}; if (!b.buch) b.buch = {}; if (!b.kennt) b.kennt = {}; return b;
  }
  function beetTick() { const b = beetStand(), z = SP.zeit || 0; b.uhr += z > b.sah ? z - b.sah : 1 / 60; b.sah = z; }
  // Ein Platz im Beet: { s Sorte, w Wachstum 0..1 beim Stand t, t Zeitpunkt, n nass bis, g wie oft gegossen, r wie oft nachgewachsen }
  const tempo = (o, land) => (SORTEN[o.s].heim === land ? 1.25 : 1) / SORTEN[o.s].dauer;
  function wuchs(o, land) {
    if (!o || !o.s) return 0; const u = beetStand().uhr, t = tempo(o, land), dt = Math.max(0, u - o.t), nass = Math.max(0, Math.min(dt, (o.n || 0) - o.t)); const w = o.w + (dt + nass) * t;
    return Math.min(o.s === 'ohne' && !SP.beete.name ? 0.98 : 1, w);
  }
  function festhalten(o, land) { o.w = wuchs(o, land); o.t = beetStand().uhr; }
  function restZeit(o, land) { const w = wuchs(o, land); if (w >= 1) return 0; const t = tempo(o, land), u = beetStand().uhr, nass = Math.max(0, (o.n || 0) - u), fehlt = (1 - w) / t; return fehlt <= nass * 2 ? fehlt / 2 : fehlt - nass; }
  const istNass = (o) => !!o && (o.n || 0) > beetStand().uhr;
  const stufe = (w) => w >= 1 ? 4 : w >= 0.62 ? 3 : w >= 0.24 ? 2 : 1;
  const minuten = (s) => { const m = Math.max(1, Math.ceil(s / 60)); return m === 1 ? 'einer Minute' : m + ' Minuten'; };

  // ---------- Wo die Beete stehen: Karte -> Land und Liste [x, y, Plaetze, Rahmen, was beim ersten Besuch schon waechst] ----------
  // Der erste Platz ist beim ersten Besuch reif, der zweite auf halbem Weg, der Rest leer. So verschenkt jedes Dorf seine Saat ohne ein Wort.
  const ORTE = {
    wurzelheim: ['gruen', [5, 7, 3, 'gruen', ['radieschen', 'minze']], [21, 12, 3, 'gruen', ['minze']]],
    lianenfurt: ['gruen', [10, 7, 3, 'gruen', ['bohne', 'radieschen']]],
    blaetterdach: ['gruen', [13, 12, 2, 'ast', ['minze', 'bohne']], [8, 12, 2, 'ast', ['radieschen']]],
    stelzenried: ['moor', [10, 7, 3, 'moor', ['bohne', 'minze']], [20, 13, 2, 'moor', ['bohne']]],
    altried: ['moor', [11, 11, 2, 'moor', ['bohne']]],
    terrassen: ['stufen', [19, 15, 3, 'stufen', ['kohl', 'bohne']], [12, 9, 3, 'stufen', ['kohl']]],
    gipfel: ['stufen', [17, 20, 3, 'stufen', ['kohl', 'radieschen']], [11, 20, 3, 'stufen', ['kohl']]],
    pilzgarten: ['tief', [27, 12, 3, 'tief', ['pilz', 'minze']], [24, 21, 3, 'tief', ['pilz']]],
    fundhafen: ['kueste', [19, 21, 3, 'kueste', ['salat', 'bohne']], [9, 9, 3, 'kueste', ['salat']]],
    strohweiler: ['heide', [4, 10, 3, 'heide', ['kuerbis', 'radieschen']], [18, 21, 3, 'heide', ['kuerbis']]],
    grosswinden: ['heide', [46, 25, 2, 'heide', ['kuerbis', 'salat']], [3, 37, 3, 'heide', ['kuerbis']]],
    daunendorf: ['frost', [14, 4, 3, 'frost', ['kamille', 'moehre']], [31, 7, 3, 'frost', ['kamille']]],
    hohenfrost: ['frost', [48, 20, 3, 'frost', ['moehre', 'kamille']], [42, 33, 3, 'frost', ['moehre']]],
    siebenbrunn: ['sand', [26, 17, 3, 'sand', ['melone', 'minze']], [35, 11, 3, 'sand', ['melone']]],
    tausendtor: ['sand', [39, 26, 3, 'sand', ['melone', 'tomate']], [35, 13, 3, 'sand', ['melone']]],
    russheim: ['asche', [2, 17, 3, 'asche', ['tomate', 'tomate']], [30, 21, 3, 'asche', ['tomate']]],
    hammerglut: ['asche', [4, 25, 2, 'asche', ['tomate', 'bohne']], [13, 27, 3, 'asche', ['tomate']]],
  };
  const beetLand = (id) => ORTE[id] ? ORTE[id][0] : '';
  // Alle Plaetze einer Karte: { key, x, y, beet }
  const plaetze = (id) => ORTE[id] ? ORTE[id].slice(1).flatMap((b, n) => Array.from({ length: b[2] }, (_, i) => ({ key: id + ':' + n + i, x: b[0] + i, y: b[1], n, i, b }))) : [];
  function platz(p) {                                 // was auf dem Platz waechst, beim ersten Hinsehen nach Vorgabe bestellt
    const b = beetStand(); if (b.p[p.key] !== undefined) return b.p[p.key];
    const s = p.b[4][p.i]; return b.p[p.key] = s ? { s, w: p.i ? 0.45 : 1, t: b.uhr, n: 0, g: 0, r: 0 } : 0;
  }
  // ---------- Malen: runde Koerper mit Licht von links oben, weiche Blaetter, farbige Kontur statt Schwarz ----------
  const T_ = (...h) => h.map(farbe3), css = (c) => 'rgb(' + c[0] + ',' + c[1] + ',' + c[2] + ')';
  const F = {
    gras: T_('#1f4a34', '#2c6a3a', '#418c42', '#63ae4c', '#92d066', '#c6ec96'), blau: T_('#1c4a48', '#256a5e', '#348c74', '#54ae8a', '#88d0a4', '#c4ecc8'), hell: T_('#3a6a2e', '#549038', '#78b446', '#a0d45c', '#c8ec86', '#ecfcc0'),
    rot: T_('#701f38', '#9c2a40', '#c83c48', '#e85c58', '#f88c78', '#ffc8b0'), rosa: T_('#7c3a70', '#a85490', '#d078ac', '#eca0c4', '#fac8dc', '#fff0f4'), weiss: T_('#8a90b0', '#aab4cc', '#c8d2e4', '#e0e8f2', '#f2f6fa', '#ffffff'),
    orange: T_('#8a3a1c', '#b8541c', '#e07a24', '#f69c38', '#ffc264', '#ffe8a4'), gelb: T_('#a0681c', '#c88c20', '#ecb430', '#fcd250', '#ffe888', '#fffad0'), glut: T_('#8c2420', '#c03c20', '#ec6020', '#ff8c30', '#ffc050', '#fff0a0'),
    glimm: T_('#1c5a7c', '#2484a0', '#38b4c0', '#60dcd4', '#a0f4e4', '#e8fff8'), lila: T_('#3c2c68', '#58428c', '#7a60b0', '#a084d0', '#c8b0ec', '#ecdcfc'), eis: T_('#4a64a0', '#6488c4', '#88b0e0', '#b0d4f2', '#d4ecfc', '#f8ffff'),
    melone: T_('#184838', '#20603c', '#308044', '#58a44c', '#94c860', '#d0ec94'), holz: T_('#4a2c24', '#6a4030', '#8c583c', '#ae784e', '#cc9c68', '#e6c490'), himmel: T_('#34509c', '#4a70c4', '#6a96e4', '#94bcf6', '#c0dcff', '#f0f8ff'),
    erde: T_('#3a2420', '#4c3028', '#603e30', '#76503a', '#8e6648', '#a8805c'), torf: T_('#2c2428', '#3a3032', '#4a3e3a', '#5c4e44', '#726250', '#8c7c62'), sand: T_('#7a5a40', '#94704c', '#ae885a', '#c6a270', '#dcbc8c', '#f0d8ac'), humus: T_('#2c2450', '#3a3064', '#4c4078', '#62548e', '#7e70a8', '#a094c4'), asche: T_('#33262e', '#43323a', '#564248', '#6a5458', '#82696a', '#9c8482'),
    stein: T_('#5a5468', '#74708a', '#928ea4', '#b0acba', '#ccc8ce', '#e8e6e4'), warm: T_('#6e5648', '#8c705a', '#aa8c70', '#c6aa8a', '#dec6a4', '#f2e2c4'), basalt: T_('#40384a', '#544a5c', '#6a5e70', '#827688', '#9c90a0', '#bab0bc'), moos: T_('#2a4a34', '#3a643c', '#528246', '#74a254', '#9cc26c', '#c8e294'), ziegel: T_('#8a4030', '#ac583c', '#cc744c', '#e49464', '#f4b484', '#ffd8b0'), tuerkis: T_('#126a74', '#1c8c94', '#30b0b0', '#5cd0c8', '#98eadc', '#dcfcf4'), messing: T_('#7a5020', '#9c6c28', '#c08c38', '#dcac50', '#f0cc78', '#fff0b4'), stroh: T_('#8a6428', '#ac8234', '#cca044', '#e4be5c', '#f4d880', '#fff0b8'), dun: T_('#1c1a3a', '#2a2652', '#3a346e', '#524a92', '#7a70ba', '#b8b0e4'), brum: T_('#8a5414', '#b4761c', '#dc9c24', '#f4bc3c', '#ffd870', '#fff0b4'), moor: T_('#3c3236', '#504246', '#665454', '#806a62', '#9c8674', '#b8a48c'),
  };
  // Runder Koerper. o: v Helligkeit, rau Koernung, bis unterer Schnitt, fn(nx, ny, v) aendert den Wert oder gibt eine andere Palette [P, v]
  function kug(m, cx, cy, rx, ry, P, o) {
    o = o || {}; const X = m.x; for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry, r = nx * nx + ny * ny; if (r >= 1 || (o.bis !== undefined && y > o.bis)) continue;
      let v = (o.v === undefined ? 0.56 : o.v) - nx * 0.24 - ny * 0.32 - Math.max(0, r - 0.5) * 0.42, Q = P; const g = Math.hypot(nx + 0.38, ny + 0.45); if (g < 0.24 && !o.matt) v += 0.3; if (o.rau) v += (rausch2(x, y, 3, o.s || 5) - 0.5) * o.rau;
      if (o.fn) { const q = o.fn(nx, ny, v, x, y); if (q === null) continue; if (Array.isArray(q)) { Q = q[0]; v = q[1]; } else v = q; } X.fillStyle = css(tonVon(Q, v, x, y, 0.5)); X.fillRect(x, y, 1, 1);
    }
  }
  // Blatt: beginnt bei x, y, laeuft im Winkel w (Grad, 0 = rechts, 90 = oben), biegt sich um bieg Grad, l lang, b breit
  function blatt(m, x, y, w, l, b, P, o) {
    o = o || {}; const X = m.x, n = Math.ceil(l * 2.4); let a = w * Math.PI / 180; const d = (o.bieg || 0) * Math.PI / 180 / n; let px = x, py = y; const V = o.v || 0;
    for (let i = 0; i <= n; i++) {
      const t = i / n, h = b * Math.pow(Math.sin(Math.PI * Math.min(1, Math.pow(t, o.form || 0.8) * 0.97 + 0.03)), 0.8) * (1 + (o.kraus ? Math.sin(t * 19) * o.kraus : 0)), qx = Math.sin(a), qy = Math.cos(a);
      for (let s = -h; s <= h; s += 0.45) { const u = s / (h || 1), licht = 0.54 + V + (qx * u < 0 || (Math.abs(qx) < 0.3 && u * qy < 0) ? 0.13 : -0.1) - Math.abs(u) * 0.12 + t * 0.12 + (Math.abs(s) < 0.45 && h > 1.4 ? 0.22 : 0); X.fillStyle = css(tonVon(P, licht, Math.round(px + qx * s), Math.round(py + qy * s), 0.4)); X.fillRect(Math.round(px + qx * s), Math.round(py + qy * s), 1, 1); }
      px += Math.cos(a) * l / n; py -= Math.sin(a) * l / n; a += d;
    }
    return [px, py];
  }
  function halm(m, P, pts, d) { for (let i = 0; i + 1 < pts.length; i++) { const [a, b] = pts[i], [c, e] = pts[i + 1], n = Math.ceil(Math.hypot(c - a, e - b)); for (let q = 0; q <= n; q++) { const x = a + (c - a) * q / n, y = b + (e - b) * q / n; for (let s = 0; s < d; s++) { m.x.fillStyle = css(P[Math.max(0, Math.min(P.length - 1, 3 - s * (d > 2 ? 1 : 2)))]); m.x.fillRect(Math.round(x - d / 2 + s), Math.round(y), 1, 1); } } } }
  const bogen = (x0, y0, x1, y1, hub, n) => Array.from({ length: (n || 8) + 1 }, (_, i) => { const t = i / (n || 8); return [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t - Math.sin(t * Math.PI) * hub]; });
  const PF_B = 48, PF_H = 66, GX = 24, GY = 60;      // Leinwand je Pflanze und der Punkt, an dem sie aus der Erde kommt
  function keim(m, P, extra) {                       // Stufe 1: Haeufchen Erde mit einem ersten Blattpaar in der Farbe der Sorte
    blatt(m, GX, GY - 1, 142, 7, 2.2, P, { bieg: 30 }); blatt(m, GX, GY - 1, 40, 7, 2.2, P, { bieg: -30 }); halm(m, P, [[GX, GY + 1], [GX, GY - 3]], 2); if (extra) extra(m);
  }
  const ranke = (m, hoch) => { for (const s of [-1, 1]) halm(m, F.holz, [[GX + s * 11, GY + 1], [GX - s * 1.5, GY - hoch]], 2); halm(m, F.holz, [[GX + 2, GY], [GX, GY - hoch - 2]], 2); };
  // Beeren in Sonderformen: Tropfen (spitz nach unten, um = -1 spitz nach oben), Stern, Wolke, dazu ein Kelch aus kleinen Blaettern
  const tropf = (m, x, y, rx, ry, P, um, o) => kug(m, x, y, rx, ry, P, Object.assign({}, o, { fn: (a, b, v, X, Y) => { const t = b * (um || 1); if (t > 0 && Math.abs(a) > Math.pow(1 - t, 0.72) * 1.02) return null; return o && o.fn ? o.fn(a, b, v, X, Y) : v; } }));
  const stern = (m, x, y, r, P, v) => kug(m, x, y, r, r, P, { v: v || 0.66, matt: 1, fn: (a, b, q) => { const h = Math.hypot(a, b), c = Math.cos(Math.atan2(-b, a) * 5 - Math.PI / 2 * 5); return h > 0.76 + 0.24 * c ? null : q + (1 - h) * 0.2 + c * 0.06; } });
  const wolke = (m, x, y, k) => { for (const [a, b, r, v] of [[-4.4, 1.4, 4, 0.74], [4.6, 1.6, 4, 0.62], [0, 2, 4.6, 0.7], [-1.6, -2.4, 4.6, 0.88], [3, -1.6, 3.8, 0.8]]) kug(m, x + a * k, y + b * k, r * k, r * 0.92 * k, F.weiss, { v, matt: 1 }); };
  const kelch = (m, x, y, l, P, W) => { for (const w of W || [25, 90, 155]) blatt(m, x, y, w, l, l * 0.3, P || F.hell); };
  const facette = (a, b, v) => v + (Math.floor((a * 1.5 + b + 4) * 2.1) % 2 ? 0.08 : -0.07) + (Math.floor((a * 1.5 - b + 4) * 2.1) % 2 ? 0.05 : -0.04);
  const hummel = (a, b, v) => Math.sin((b + a * a * 0.34) * 7.4 + 0.5) > 0.3 ? [F.holz, v * 0.62] : v + 0.08, nachthimmel = (a, b, v, X, Y) => hashI(X, Y, 31) > 0.955 && Math.hypot(a, b) < 0.86 ? [F.gelb, 0.86] : v;
  const gaehnt = (m, x, y, r) => { kug(m, x, y, r, r * 0.94, F.gelb, { v: 0.68 }); const X = Math.round(x), Y = Math.round(y), k = r > 7 ? 2 : 1; m.re(X - k, Y, k * 2, k * 2 + 1, '#7c3a34'); m.re(X - k, Y + k * 2, k * 2, 1, '#e07a6a'); m.re(X - k * 2 - 1, Y - k - (k > 1 ? 1 : 0), k + 1, 1, '#8a5420'); m.re(X + k, Y - k - (k > 1 ? 1 : 0), k + 1, 1, '#8a5420'); };
  const traube = (m, x, y, r, R) => { R.forEach((n, i) => { for (let q = 0; q < n; q++) kug(m, x + (q - (n - 1) / 2) * r * 1.7, y + i * r * 1.5, r, r * 0.98, F.eis, { v: 0.62 - i * 0.03 }); }); };
  const MAL_PFLANZE = {
    radieschen(m, n) {                                // Rubibeere: flache Rosette, geschliffene rote Tropfen an kurzen Boegen
      if (n === 1) return keim(m, F.hell); const l = [0, 0, 12, 17, 17][n], W = n === 2 ? [128, 52, 90] : [160, 20, 128, 52, 104, 76];
      W.forEach((w, i) => blatt(m, GX + (w < 90 ? 1 : -1) * (n === 4 ? 2 : 0), GY - (n === 4 ? 8 : 1), w, l, n === 2 ? 3.4 : 4.6, i % 2 ? F.gras : F.hell, { bieg: w > 90 ? 26 : -26, kraus: 0.12, form: 0.95 }));
      if (n === 3) for (const [x, y] of [[-9, 6], [8, 7], [0, 14]]) { for (let q = 0; q < 5; q++) blatt(m, GX + x, GY - y, q * 72 + 18, 4, 1.5, F.weiss, { v: 0.2 }); kug(m, GX + x, GY - y, 1.8, 1.6, F.rosa); }
      if (n === 4) for (const [x, y, r] of [[-15, 9, 4.6], [15, 10, 4.6], [-7, 4, 5.2], [8, 5, 5.2], [0, 10, 5.4]]) { halm(m, F.moos, bogen(GX, GY - 9, GX + x, GY - y - r, 3, 5), 1); tropf(m, GX + x, GY - y + 1, r, r * 1.2, F.rot, 1, { v: 0.6, fn: facette }); kelch(m, GX + x, GY - y - r, 4, F.hell, [10, 170, 60, 120]); }
    },
    minze(m, n) {                                     // Mimbeere: gefiederter Strauch voller rosa Pompons
      if (n === 1) return keim(m, F.blau); const T = n === 2 ? [[0, 15]] : n === 3 ? [[-9, 19], [9, 18], [0, 27]] : [[-14, 21], [14, 20], [-8, 31], [9, 30], [0, 38]];
      for (const [i, [x, h]] of T.entries()) {
        const X = (q) => GX + x * (0.2 + 0.8 * q * q); halm(m, F.moos, [[X(0), GY], [X(0.4), GY - h * 0.4], [X(0.75), GY - h * 0.75], [X(1), GY - h]], 2);
        for (let q = 5, k = 0; q < h - 3; q += 4, k++) { const g = (n === 2 ? 6.5 : 8) - k * 0.6; if (g < 3) break; blatt(m, X(q / h), GY - q, 158, g, 1.4, i % 2 ? F.gras : F.blau, { bieg: 24 }); blatt(m, X(q / h), GY - q, 22, g, 1.4, i % 2 ? F.hell : F.blau, { bieg: -24, v: 0.06 }); }
        if (n === 2) kelch(m, X(1), GY - h + 1, 6, F.hell); if (n === 3) kug(m, X(1), GY - h, 3, 3, F.hell, { v: 0.72, fn: (a, b, v) => b < -0.1 ? [F.rosa, v] : v });
      }
      if (n === 4) for (const [x, y, r] of [[-14, 21, 4.8], [14, 20, 4.8], [-8, 32, 5], [9, 31, 5], [0, 40, 5.4], [1, 23, 5], [-6, 12, 4.2], [8, 11, 4.2]]) { kug(m, GX + x, GY - y, r, r, F.rosa, { v: 0.6, fn: (a, b, v, X, Y) => v + ((X + Y * 2) % 3 === 0 ? 0.14 : -0.03) }); }
    },
    bohne(m, n) {                                     // Lumbeere: Ranke am Dreibein, die Beeren haengen zu zweit wie Ohren
      if (n === 1) return keim(m, F.gras); ranke(m, n === 2 ? 24 : 44); const hoch = [0, 0, 16, 38, 46][n], P = []; for (let q = 0; q <= 26; q++) { const t = q / 26 * hoch; P.push([GX + Math.sin(t / 5.4) * (10 - t * 0.17), GY - t]); } halm(m, F.gras, P, 2);
      for (let q = 3; q < 26; q += n === 2 ? 5 : n === 4 ? 4 : 3) { const [x, y] = P[q], r = x > GX; blatt(m, x, y, r ? 25 : 155, 8, 3.4, q % 2 ? F.gras : F.hell, { bieg: r ? -50 : 50, form: 0.65 }); }
      if (n === 3) for (const [x, y] of [[-8, 15], [8, 22], [-5, 33]]) { kug(m, GX + x - 1.6, GY - y, 2.2, 2.4, F.lila, { v: 0.82 }); kug(m, GX + x + 1.6, GY - y, 2.2, 2.4, F.lila, { v: 0.72 }); }
      if (n === 4) for (const [x, y] of [[-13, 17], [13, 24], [-10, 34], [10, 41], [9, 8]]) { halm(m, F.gras, [[GX + x * 0.7, GY - y - 7], [GX + x, GY - y - 5]], 1); kug(m, GX + x - 3, GY - y, 3.9, 4.7, F.lila, { v: 0.66 }); kug(m, GX + x + 3, GY - y + 0.6, 3.9, 4.7, F.lila, { v: 0.58 }); kelch(m, GX + x, GY - y - 4, 4, F.hell, [15, 165]); }
    },
    kohl(m, n) {                                      // Wolbeere: kleine Wolken an Schnueren ueber blaugruenen Blaettern
      if (n === 1) return keim(m, F.blau); const k = [0, 0, 0.62, 0.95, 1][n]; for (const [w, l] of [[166, 17], [14, 17], [136, 14], [44, 14]]) blatt(m, GX, GY - 1, w, l * k, 5 * k, F.blau, { bieg: w > 90 ? 26 : -26, form: 0.7 });
      if (n === 2) blatt(m, GX, GY - 2, 90, 9, 3, F.hell); if (n === 3) for (const [x, y] of [[-8, 18], [8, 21], [0, 28]]) { halm(m, F.stroh, bogen(GX + x * 0.3, GY - 5, GX + x, GY - y, 0, 4), 1); kug(m, GX + x, GY - y, 4, 3.6, F.weiss, { v: 0.74 }); kelch(m, GX + x, GY - y + 4, 5, F.hell, [35, 145]); }
      if (n === 4) for (const [x, y, s] of [[-12, 24, 0.94], [12, 28, 0.94], [-1, 43, 1.12]]) { halm(m, F.stroh, bogen(GX + x * 0.3, GY - 6, GX + x, GY - y + 5, 0, 5), 1); wolke(m, GX + x, GY - y, s); blatt(m, GX + x, GY - y + 6 * s, 200, 5, 1.8, F.hell); blatt(m, GX + x, GY - y + 6 * s, -20, 5, 1.8, F.hell); }
    },
    pilz(m, n) {                                      // Glimbeere: violette Farnwedel, daran leuchtende Laternen mit Huetchen
      if (n === 1) { kug(m, GX - 3, GY - 1, 3, 2.6, F.glimm); kug(m, GX + 4, GY, 2.4, 2, F.glimm); return; }
      const wedel = (x, h, s) => { const B = bogen(GX + x * 0.2, GY, GX + x, GY - h, s, 9); halm(m, F.humus, B, 2); for (let q = 1; q < 9; q++) for (const w of [-1, 1]) blatt(m, B[q][0], B[q][1], 90 + w * (62 - q * 2) + (x < 0 ? 24 : -24), 6 - Math.abs(q - 4) * 0.6, 1.4, F.lila, { v: -0.12 }); return B[9]; };
      if (n === 2) { wedel(-8, 13, 3); wedel(8, 15, 3); return; } const hell = n === 4; if (hell) { const G = m.x.createRadialGradient(GX, GY - 20, 4, GX, GY - 20, 24); G.addColorStop(0, 'rgba(130,250,230,0.5)'); G.addColorStop(1, 'rgba(130,250,230,0)'); m.schein = G; }
      for (const [x, h, r] of hell ? [[-15, 25, 5.4], [15, 27, 5.4], [0, 43, 6.4], [-6, 14, 4.4], [8, 13, 4.4]] : [[-13, 22, 3], [13, 24, 3], [0, 34, 3.4]]) { const [a, b] = h > 20 ? wedel(x, h, 6) : [GX + x, GY - h]; kug(m, a, b + r, r, r * 1.05, hell ? F.glimm : F.eis, { v: hell ? 0.72 : 0.5 }); kug(m, a, b + 0.6, r * 0.9, r * 0.5, F.lila, { bis: b + 1, v: 0.7 }); }
      if (hell) for (const [x, y] of [[-20, 34], [20, 38], [-8, 48]]) { m.px(GX + x, GY - y, '#e8fff8'); m.px(GX + x, GY - y - 1, '#a0f4e4'); }
    },
    salat(m, n) {                                     // Huibeere: alles haengt nach rechts, dahin, wo der Wind hinwollte
      if (n === 1) return keim(m, F.hell); const T = n === 2 ? [[14, 2, 11], [8, 1, 15]] : n === 3 ? [[17, 1, 10], [19, 0, 20], [11, -3, 28]] : [[20, 2, 9], [21, 0, 20], [18, -3, 31], [8, -5, 40]];
      for (const [i, [x, s, h]] of T.entries()) {
        const B = Array.from({ length: 11 }, (_, q) => { const t = q / 10; return [GX - 9 + s + x * t * t * 1.18, GY - h * Math.sin(t * Math.PI * 0.56)]; }); halm(m, F.moos, B, 2);
        for (const q of n === 2 ? [4, 7, 9] : [3, 5, 7, 9]) blatt(m, B[q][0], B[q][1], 34 - q * 3, 9.5 - q * 0.3, 2.3, (q + i) % 4 ? F.blau : F.gras, { bieg: -34 });
        const Q = n === 3 ? [[10, 2.4]] : n === 4 ? [[10, 4.4], [7, 3.9]] : []; for (const [q, r] of Q) { const [a, b] = B[q]; kug(m, a, b + r + 0.4, r, r, F.hell, { v: n === 4 ? 0.74 : 0.6, fn: (u, w, v) => v - (Math.abs(Math.sin(u * 4.4)) < 0.24 ? 0.16 : 0) }); if (n === 4) m.px(a - 1, b + 1, '#fffbe0'); }
      }
      if (n === 4) for (const [x, y] of [[17, 46], [21, 36]]) blatt(m, GX + x - 5, GY - y, 14, 5, 1.2, F.hell);
    },
    kuerbis(m, n) {                                   // Brumbeere: eine dicke gestreifte Kugel mit Fluegelblaettern
      if (n === 1) return keim(m, F.gras); const L = n === 2 ? [[-6, 7, 5], [6, 9, 5.5]] : n === 3 ? [[-14, 8, 6.5], [13, 10, 7], [-4, 16, 7]] : [[-15, 6, 6], [15, 6, 6]]; halm(m, F.gras, bogen(GX - 14, GY - 1, GX + 14, GY - 2, 6), 2);
      const dach = (x, y, r) => kug(m, GX + x, GY - y, r * 1.25, r * 0.9, F.gras, { rau: 0.22, s: x + 40, matt: 1, fn: (a, b, v) => Math.hypot(a, b) > 0.8 + Math.sin(Math.atan2(b, a) * 5) * 0.16 ? null : Math.abs(a) < 0.09 || Math.abs(Math.abs(a) - Math.abs(b) * 0.9) < 0.07 ? v + 0.16 : v });
      for (const [x, y, r] of L) dach(x, y, r); if (n === 3) for (const [x, y] of [[4, 6], [-9, 18]]) { for (let q = 0; q < 5; q++) blatt(m, GX + x, GY - y, 90 + (q - 2) * 40, 7, 2.2, F.gelb); kug(m, GX + x, GY - y, 2, 1.8, F.orange); }
      if (n === 4) { for (const [w, b] of [[142, 26], [38, -26]]) { blatt(m, GX, GY - 25, w, 15, 4.6, F.weiss, { bieg: b, v: 0.1, form: 1.2 }); blatt(m, GX, GY - 24, w + (w > 90 ? 26 : -26), 11, 3.4, F.eis, { bieg: b, v: 0.16, form: 1.2 }); } kug(m, GX, GY - 13, 14.5, 13, F.brum, { v: 0.6, rau: 0.14, fn: hummel }); for (const s of [-1, 1]) { halm(m, F.moos, bogen(GX + s, GY - 26, GX + s * 7, GY - 34, 2, 5), 1); kug(m, GX + s * 7, GY - 34, 1.6, 1.6, F.gelb); } }
    },
    moehre(m, n) {                                    // Fribeere: verschneite Zweige, die Beeren haengen als Eiszapfen herunter
      if (n === 1) return keim(m, F.eis); const T = n === 2 ? [[-7, 13], [6, 17]] : n === 3 ? [[-15, 25], [15, 28], [1, 35]] : [[-15, 31], [15, 34], [0, 44]];
      for (const [i, [x, h]] of T.entries()) {
        const B = bogen(GX + x * 0.1, GY, GX + x, GY - h, n === 2 ? 2 : 7, 8); halm(m, F.holz, B, 2); for (const q of [2, 4, 6]) { blatt(m, B[q][0], B[q][1], x < 0 ? 152 : 28, 7, 1.7, F.blau, { bieg: x < 0 ? 18 : -18 }); if (n > 2) m.re(B[q][0] - 2, B[q][1] - 2, 5, 1, '#f8ffff'); }
        if (n === 3) traube(m, GX + x, GY - h + 2, 1.7, [2, 1]); if (n === 4) { kug(m, GX + x, GY - h - 1, 6.4, 2.6, F.weiss, { v: 0.9, matt: 1 }); traube(m, GX + x, GY - h + 4, 2.9, i === 2 ? [3, 3, 2, 1] : [3, 2, 2, 1]); }
      }
      if (n === 4) for (const [x, y] of [[-6, 21], [8, 15], [-19, 44], [18, 48]]) { m.px(GX + x, GY - y, '#f8ffff'); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) m.px(GX + x + a, GY - y + b, '#b0d4f2'); }
    },
    kamille(m, n) {                                   // Gambeere: gelbe Beeren im weissen Kragen, jede gaehnt
      if (n === 1) return keim(m, F.hell); const T = n === 2 ? [[-4, 12, -1], [5, 15, 1]] : n === 3 ? [[-12, 20, -1], [-3, 30, -1], [7, 25, 1], [14, 17, 1]] : [[-13, 20, -1], [13, 22, 1], [0, 37, 1], [1, 14, 1]];
      for (const [x, h] of T) { halm(m, F.gras, bogen(GX + x * 0.35, GY, GX + x, GY - h, 1, 6), 1.6); for (let q = 5; q < h - 5; q += 5) { const a = GX + x * (0.35 + 0.65 * q / h); blatt(m, a, GY - q, 150, 6, 1.1, F.hell); blatt(m, a, GY - q, 30, 6, 1.1, F.gras); }
        if (n === 3) kug(m, GX + x, GY - h, 3.2, 3.2, F.hell, { v: 0.75, fn: (a, b, v) => b < -0.2 ? [F.gelb, v] : v }); if (n === 4) { for (let q = 0; q < 11; q++) blatt(m, GX + x, GY - h + 0.5, q * 32.7 + 8, 8.6, 2, F.weiss, { v: 0.2 }); gaehnt(m, GX + x, GY - h, 5.6); } }
    },
    melone(m, n) {                                    // Dunbeere: eine grosse Kugel Nacht unter ihrem eigenen Schirm
      if (n === 1) return keim(m, F.blau); halm(m, F.gras, bogen(GX - 15, GY - 1, GX + 13, GY - 1, 5), 2); const lap = (x, y, r) => kug(m, GX + x, GY - y, r * 1.2, r, F.blau, { matt: 1, fn: (a, b, v) => Math.hypot(a, b) > 0.72 + Math.cos(Math.atan2(b, a) * 7) * 0.24 ? null : v + (Math.abs(a) < 0.1 ? 0.18 : 0) });
      if (n === 2) { lap(-6, 7, 6); lap(7, 8, 6); return; } lap(-14, 7, 6); lap(14, 7, 6); if (n === 3) { lap(0, 15, 8); kug(m, GX + 1, GY - 4, 5.4, 4.8, F.dun, { v: 0.78 }); kug(m, GX - 9, GY - 14, 2.4, 2.2, F.gelb); return; }
      kug(m, GX, GY - 10, 13.5, 12, F.dun, { v: 0.6, fn: nachthimmel }); kelch(m, GX, GY - 21, 6, F.hell, [10, 50, 130, 170]);
      halm(m, F.moos, bogen(GX - 14, GY - 8, GX - 2, GY - 36, 2, 7), 2); for (const [w, l] of [[178, 18], [150, 17], [30, 18], [2, 20], [90, 11]]) blatt(m, GX - 1, GY - 35, w, l, 5.4, w % 4 ? F.blau : F.gras, { bieg: w > 90 ? 42 : w < 90 ? -42 : 0, form: 0.75, v: w === 90 ? 0.1 : 0 });
    },
    tomate(m, n) {                                    // Glubeere: am Stab, jede Beere eine kleine Flamme
      if (n === 1) return keim(m, F.gras); const h = [0, 0, 16, 34, 40][n]; if (n > 2) halm(m, F.holz, [[GX + 3, GY], [GX + 3, GY - 46]], 3); halm(m, F.moos, bogen(GX, GY, GX + 1, GY - h, 0, 5), 2);
      for (let q = 6; q < h + 2; q += 7) for (const s of [-1, 1]) { const l = 13 - q * 0.12; blatt(m, GX + 1, GY - q, s < 0 ? 158 : 22, l, 3.2, q % 2 ? F.gras : F.moos, { bieg: -s * 46, kraus: 0.3 }); }
      if (n === 3) for (const [x, y] of [[-9, 18], [9, 25], [-6, 33]]) { for (let q = 0; q < 5; q++) blatt(m, GX + x, GY - y, q * 72 + 18, 4, 1.2, F.gelb); }
      if (n === 4) { const G = m.x.createRadialGradient(GX, GY - 20, 4, GX, GY - 20, 24); G.addColorStop(0, 'rgba(255,150,60,0.42)'); G.addColorStop(1, 'rgba(255,150,60,0)'); m.schein = G; for (const [x, y, r] of [[-12, 12, 5.4], [11, 17, 5.6], [-10, 28, 5], [9, 33, 5], [0, 7, 5]]) { kelch(m, GX + x, GY - y + r, 6, F.hell, [30, 150]); tropf(m, GX + x, GY - y - 1, r, r * 1.55, F.glut, -1, { v: 0.62, fn: (a, b, v) => v + Math.max(0, 0.5 - Math.hypot(a, b - 0.36)) * 0.9 }); } }
    },
    ohne(m, n) {                                      // Nixbeere: eine blaue Knospe, dann Sterne
      if (n === 1) return keim(m, F.eis); halm(m, F.blau, bogen(GX, GY, GX + (n === 2 ? 1 : 3), GY - [0, 0, 14, 28, 30][n], 0, 5), 2); for (const [q, s] of [[5, -1], [9, 1], [16, -1], [20, 1]]) if (q < [0, 0, 12, 24, 26][n]) blatt(m, GX + 1, GY - q, s < 0 ? 145 : 35, 13 - q * 0.2, 3, F.blau, { bieg: -s * 40 });
      if (n === 2) kug(m, GX + 1, GY - 15, 2.6, 3, F.himmel); if (n === 3) { kug(m, GX + 3, GY - 33, 6, 7.5, F.himmel, { fn: (a, b, v) => v - (Math.abs(a - Math.sin(b * 3) * 0.3) < 0.1 ? 0.2 : 0) }); for (const w of [40, 90, 140]) blatt(m, GX + 3, GY - 27, w, 7, 2, F.hell); }
      if (n === 4) { const G = m.x.createRadialGradient(GX + 2, GY - 34, 3, GX + 2, GY - 34, 24); G.addColorStop(0, 'rgba(190,220,255,0.55)'); G.addColorStop(1, 'rgba(190,220,255,0)'); m.schein = G; for (const [x, y, r] of [[-11, 24, 7], [14, 26, 7], [2, 40, 9]]) { halm(m, F.blau, [[GX + 1, GY - 16], [GX + x, GY - y]], 1); kug(m, GX + x, GY - y, r, r * 0.95, F.himmel, { v: 0.6 }); stern(m, GX + x, GY - y - r * 0.1, r * 0.78, F.eis, 0.95); m.px(GX + x, GY - y - 1, '#5a7ec8'); } }
    },
  };
  const KONTUR = { pilz: '#2a2450', ohne: '#2a3060', kohl: '#24464c', tomate: '#4a2a26', kuerbis: '#3e3420', moehre: '#2a3c5c', melone: '#221e40', minze: '#3c2c48', bohne: '#2c2c48' };
  function pflanzenBild(s, n) {
    return stoff('beetpfl' + s + n, () => { const m = mal(PF_B, PF_H, 7 + n); MAL_PFLANZE[s](m, n); umriss(m.c, KONTUR[s] || '#26402e'); if (!m.schein) return m.c; const e = mal(PF_B, PF_H, 1); e.x.fillStyle = m.schein; e.x.fillRect(0, 0, PF_B, PF_H); e.x.drawImage(m.c, 0, 0); return e.c; });
  }

  // ---------- Die Beete selbst: jedes Land hat seinen Rahmen. hinten(m, w) liegt hinter den Pflanzen, vorn(m, w) davor ----------
  const RAND = 8, HOCH = 78, BO = HOCH - 34;          // BO: Oberkante des Feldes, das Beet fuellt es bis unten
  function boden(m, w, P, nass, o) {                  // Erde als weiches Kissen, nasse Felder dunkler mit Glanz
    o = o || {}; const x0 = 5, x1 = w - 5, y0 = BO + (o.oben || 5), y1 = BO + (o.unten || 29), n = nass.length;
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const u = Math.abs((x + 0.5 - w / 2) / ((x1 - x0) / 2)), q = Math.abs((y + 0.5 - (y0 + y1) / 2) / ((y1 - y0) / 2)); if (Math.pow(u, w > 80 ? 14 : 8) + Math.pow(q, 3.4) > 1) continue; const i = Math.max(0, Math.min(n - 1, Math.floor((x - RAND) / 32))), fx = (x - RAND - i * 32 - 16) / 16;
      let v = 0.5 - q * q * 0.22 + (rausch2(x, y, 6, 11) - 0.5) * 0.34 + (hashI(x, y, 5) > 0.93 ? 0.16 : hashI(x, y, 6) > 0.94 ? -0.16 : 0) + (1 - fx * fx) * 0.1 - (y < y0 + 4 ? 0.22 : 0) + (Math.sin((y - y0) * 1.05) > 0.7 ? 0.09 : 0); if (nass[i]) { v -= 0.24; if (hashI(x, y, 9) > 0.965) v += 0.5; }
      m.x.fillStyle = css(tonVon(P, v, x, y, 0.55)); m.x.fillRect(x, y, 1, 1);
    }
  }
  const reihe = (m, w, y, fn, schritt) => { const n = Math.round((w - 12) / schritt), d = (w - 12) / n; for (let i = 0; i <= n; i++) fn(6 + i * d, y, i, n); };
  const kante = (m, x0, x1, y0, h, P, fn) => { for (let y = 0; y < h; y++) for (let x = x0; x < x1; x++) { const e = Math.min(x - x0, x1 - 1 - x), r = Math.min(3, h / 3), d = Math.min(y, h - 1 - y); if (e < r && d < r && Math.hypot(r - e, r - d) > r + 0.4) continue; let v = 0.82 - y / h * 0.5 + (rausch2(x / 6, y, 2.2, 21) - 0.5) * 0.34; if (fn) { const q = fn(x, y, v); if (q === null) continue; v = q; } m.x.fillStyle = css(tonVon(P, v, x, y0 + y, 0.5)); m.x.fillRect(x, y0 + y, 1, 1); } };
  const LANDART = {
    // Gruenwirr: runde Hoelzer, Moos, ein paar Blueten
    gruen: { P: F.erde, hinten(m, w) { reihe(m, w, BO + 5, (x, y, i) => kug(m, x, y, 5, 4.4, F.holz, { rau: 0.3, s: i, v: 0.5 }), 9); }, vorn(m, w) { reihe(m, w, HOCH - 7, (x, y, i) => { kug(m, x, y + (i % 2), 5.4, 6, F.holz, { rau: 0.34, s: i + 9, v: 0.62 }); if (i % 3 === 1) kug(m, x + 3, y - 3, 5, 2.6, F.moos, { v: 0.7 }); }, 9.6); for (const [x, f] of [[9, '#f8d0dc'], [w - 12, '#fff0a0']]) { m.re(x, HOCH - 5, 3, 3, f); m.px(x + 1, HOCH - 4, '#c88c20'); } } },
    // Blaetterdach: ein ausgehoehlter Ast als Trog
    ast: { P: F.erde, unten: 27, hinten(m, w) { kante(m, 4, w - 4, BO + 5, 8, F.holz); }, vorn(m, w) { kante(m, 2, w - 2, HOCH - 14, 13, F.holz, (x, y, v) => v - (Math.abs(Math.sin(x * 0.09 + Math.sin(y * 0.6) * 0.5)) < 0.1 ? 0.2 : 0)); for (const x of [6, w - 7]) { kug(m, x, HOCH - 13, 6, 8, F.holz, { v: 0.72, fn: (a, b, v) => { const r = Math.hypot(a, b); return r < 0.72 ? [F.stroh, 0.6 + (Math.floor(r * 7) % 2) * 0.16 - b * 0.15] : v; } }); } for (let x = 18; x < w - 14; x += 17) { kug(m, x, HOCH - 14, 6.5, 2.6, F.moos, { v: 0.66 }); blatt(m, x + 3, HOCH - 13, 280, 8, 2.4, F.hell, { bieg: 20 }); } } },
    // Nebelmoor: Hochbeet aus dunklen Bohlen, oben Torf
    moor: { P: F.torf, unten: 24, oben: 1, hinten(m, w) { kante(m, 5, w - 5, BO - 1, 7, F.moor); }, vorn(m, w) { kante(m, 4, w - 4, HOCH - 19, 9, F.moor); kante(m, 4, w - 4, HOCH - 10, 8, F.moor, (x, y, v) => v - 0.12); for (const x of [4, w - 10]) { kante(m, x, x + 6, HOCH - 23, 22, F.moor, (a, b, v) => v + 0.1); kug(m, x + 3, HOCH - 23, 4, 2.6, F.moos, { v: 0.6 }); } for (let x = 20; x < w - 14; x += 23) { m.px(x, HOCH - 15, '#c0ac90'); m.px(x, HOCH - 6, '#b8a48c'); } for (const x of [w * 0.34, w * 0.7]) for (let q = 0; q < 3; q++) blatt(m, x + q * 2, HOCH - 2, 70 + q * 22, 9, 1.1, F.moos); } },
    // Stufenland: Trockenmauer aus hellen Steinen
    stufen: { P: F.erde, hinten(m, w) { reihe(m, w, BO + 5, (x, y, i) => kug(m, x, y, 5.4, 3.8, F.warm, { rau: 0.26, s: i, v: 0.56 }), 10); }, vorn(m, w) { reihe(m, w, HOCH - 5, (x, y, i) => kug(m, x, y, 6.2, 4.4, F.warm, { rau: 0.26, s: i + 4, v: 0.56 }), 11.4); reihe(m, w, HOCH - 11, (x, y, i, n) => { if (i < n) kug(m, x + 5, y, 6.4, 3.8, F.warm, { rau: 0.26, s: i + 30, v: 0.7 }); }, 11.4); kug(m, 15, HOCH - 13, 5, 2, F.moos, { v: 0.72 }); blatt(m, w - 9, HOCH - 11, 300, 8, 1.6, F.moos); blatt(m, w - 12, HOCH - 11, 250, 7, 1.4, F.hell); } },
    // Tieflicht: Humus zwischen kleinen Kristallen und Pilzchen
    tief: { P: F.humus, hinten(m, w) { reihe(m, w, BO + 6, (x, y, i) => kug(m, x, y, 5.4, 4, F.humus, { v: 0.62, rau: 0.2, s: i }), 10); for (const x of [10, w * 0.52, w - 14]) { vieleck(m, [[x - 3, BO + 7], [x - 1, BO - 4], [x + 2, BO - 6], [x + 4, BO + 7]], '#6488c4'); vieleck(m, [[x - 3, BO + 7], [x - 1, BO - 4], [x, BO + 7]], '#b0d4f2'); } }, vorn(m, w) { reihe(m, w, HOCH - 6, (x, y, i) => { kug(m, x, y, 6, 5, F.humus, { v: 0.72, rau: 0.24, s: i + 8 }); if (i % 3 === 0) { halm(m, F.weiss, [[x + 1, y - 1], [x + 1, y - 6]], 2); kug(m, x + 1, y - 7, 4, 3.4, i % 2 ? F.rosa : F.glimm, { bis: y - 6, v: 0.7 }); } }, 10.4); } },
    // Splitterkueste: ein halbes Boot, das niemand vermisst hat
    kueste: { P: F.sand, unten: 26, hinten(m, w) { kante(m, 6, w - 6, BO + 4, 7, F.himmel, (x, y, v) => v - 0.16); }, vorn(m, w) { const f = (x) => Math.pow(Math.abs(x - w / 2) / (w / 2), 4) * 7; for (let x = 1; x < w - 1; x++) for (let y = 0; y < 16 - f(x) * 0.5; y++) { const Y = Math.round(HOCH - 17 - f(x) + y), P = y < 4 ? F.weiss : y < 9 ? F.himmel : F.rot; m.x.fillStyle = css(tonVon(P, 0.82 - y * 0.026 - Math.max(0, x / w - 0.5) * 0.3 - (y === 4 || y === 9 ? 0.3 : 0) + (rausch2(x / 5, y, 2, 3) - 0.5) * 0.22, x, Y, 0.5)); m.x.fillRect(x, Y, 1, 1); } for (const x of [w * 0.28, w * 0.72]) { m.el(x, HOCH - 7, 3, 3, '#fff0b4'); m.el(x, HOCH - 7, 1.8, 1.8, '#4a70c4'); } } },
    // Goldheide: geflochtener Rand aus Weide
    heide: { P: F.erde, unten: 28, hinten(m, w) { reihe(m, w, BO + 5, (x, y, i) => kug(m, x, y, 5, 3, F.stroh, { v: i % 2 ? 0.44 : 0.6 }), 8); }, vorn(m, w) { const n = Math.round((w - 8) / 9), d = (w - 8) / n; for (let r = 0; r < 4; r++) for (let i = 0; i < n; i++) kug(m, 4 + d * (i + 0.5), HOCH - 14 + r * 3.7, d * 0.62, 2.7, F.stroh, { v: (i + r) % 2 ? 0.42 : 0.72, matt: 1 }); for (let i = 0; i <= n; i += 2) kug(m, 4 + d * i, HOCH - 10, 1.8, 7, F.holz, { v: 0.7 }); for (const x of [8, w - 9]) { for (let q = 0; q < 8; q++) blatt(m, x, HOCH - 5, q * 45, 5, 1.4, F.gelb); kug(m, x, HOCH - 5, 2.4, 2.2, F.holz); } } },
    // Frostkamm: warmer Stein und ein kleines Glashaus mit Schneehaube
    frost: { P: F.erde, hinten(m, w) { const R = w / 2 - 6, H = 56, X = m.x; for (let y = BO - 34; y < BO + 10; y++) for (let x = 6; x < w - 6; x++) { const u = Math.abs(x + 0.5 - w / 2) / R, o = BO + 22 - H * Math.pow(Math.max(0, 1 - Math.pow(u, 3.4)), 0.5); if (y < o) continue; const g = 0.34 + (((x * 0.8 + y) % 34) < 7 ? 0.24 : 0); X.fillStyle = 'rgba(214,238,250,' + g.toFixed(2) + ')'; X.fillRect(x, y, 1, 1); } for (const t of [0.02, 0.34, 0.66, 0.98]) { const x = 6 + (w - 12) * t, u = Math.abs(x - w / 2) / R, o = BO + 22 - H * Math.pow(Math.max(0, 1 - Math.pow(Math.min(1, u), 3.4)), 0.5); halm(m, F.messing, [[x, Math.min(BO + 6, o)], [x, BO + 8]], 2); } for (let x = 6; x < w - 6; x++) { const u = Math.abs(x + 0.5 - w / 2) / R, o = BO + 22 - H * Math.pow(Math.max(0, 1 - Math.pow(u, 3.4)), 0.5); if (o > BO + 6) continue; m.re(x, o - 1, 1, 2, '#c08c38'); const s = 3.5 + Math.sin(x * 0.21) * 1.3 + Math.sin(x * 0.07 + 1) * 1.4 - u * 2.6; if (s > 0) { m.re(x, o - 1 - s, 1, s, '#f8ffff'); m.re(x, o - 2, 1, 1, '#c8dcf0'); } } reihe(m, w, BO + 6, (x, y, i) => kug(m, x, y, 5.2, 3.6, F.stein, { v: 0.6, rau: 0.2, s: i }), 10); }, vorn(m, w) { reihe(m, w, HOCH - 7, (x, y, i) => { kug(m, x, y, 6.2, 5.6, F.stein, { v: 0.62, rau: 0.24, s: i + 3 }); if (i % 2) kug(m, x + 1, y - 4, 6, 2.6, F.weiss, { v: 0.9, matt: 1 }); }, 11); }, glanz(m, w) { m.x.fillStyle = 'rgba(255,255,255,0.3)'; for (const x of [14, w * 0.58]) for (let q = 0; q < 24; q++) m.x.fillRect(Math.round(x + q * 0.42), BO + 2 - q, 3, 1); } },
    // Flimmersand: Lehm mit tuerkisen Kacheln und einer Rinne voll Wasser
    sand: { P: F.sand, unten: 27, hinten(m, w) { kante(m, 4, w - 4, BO + 3, 6, F.ziegel); }, vorn(m, w) { kante(m, 3, w - 3, HOCH - 16, 15, F.ziegel, (x, y, v) => v - (y > 11 ? 0.12 : 0)); kante(m, 7, w - 7, HOCH - 15, 4, F.tuerkis, (x, y, v) => v + (((x + y * 3) % 19) < 3 ? 0.3 : 0)); const n = Math.round((w - 14) / 11), d = (w - 14) / n; for (let i = 0; i < n; i++) { const x = 7 + d * (i + 0.5), P = i % 3 === 1 ? F.gelb : F.tuerkis; for (let q = -4; q <= 4; q++) m.re(x - (4 - Math.abs(q)), HOCH - 6 + q, (4 - Math.abs(q)) * 2 + 1, 1, css(P[q < 0 ? 4 : 2])); } } },
    // Aschenland: Basalt, dazwischen glimmt es warm
    asche: { P: F.asche, hinten(m, w) { reihe(m, w, BO + 5, (x, y, i) => kug(m, x, y, 5.4, 4, F.basalt, { v: 0.56, rau: 0.2, s: i }), 10); }, vorn(m, w) { m.re(6, HOCH - 10, w - 12, 6, '#e06020'); m.re(8, HOCH - 8, w - 16, 3, '#ffb040'); reihe(m, w, HOCH - 7, (x, y, i) => kug(m, x, y + (i % 2 ? 0.6 : -0.4), 5.6, 5.8, F.basalt, { v: 0.62, rau: 0.26, s: i + 5, fn: (a, b, v) => a > 0.72 || a < -0.8 ? [F.glut, 0.55 - b * 0.2] : v }), 11); kug(m, 13, HOCH - 11, 5, 2.2, F.moos, { v: 0.7 }); kug(m, w - 16, HOCH - 11, 4, 2, F.moos, { v: 0.62 }); } },
  };
  const BEET_KONTUR = { gruen: '#38261e', ast: '#38261e', moor: '#2c2428', stufen: '#58463c', tief: '#221c44', kueste: '#2a3860', heide: '#5a4020', frost: '#4a5078', sand: '#6a3428', asche: '#30242e' };
  // Teile des Beets ohne Pflanzen: Rueckseite mit Erde, Vorderseite. Beides wird gemerkt, je nachdem was nass ist
  function beetTeile(art, n, nass) {
    const w = n * 32 + RAND * 2, L = LANDART[art];
    return { w, h: stoff('beeth' + art + n + nass.map(Number).join(''), () => { const m = mal(w, HOCH, 5); L.hinten(m, w); boden(m, w, L.P, nass, L); return umriss(m.c, BEET_KONTUR[art]); }), v: stoff('beetv' + art + n, () => { const m = mal(w, HOCH, 6); L.vorn(m, w); return umriss(m.c, BEET_KONTUR[art]); }), g: L.glanz ? stoff('beetg' + n, () => { const m = mal(w, HOCH, 6); L.glanz(m, w); return m.c; }) : null };
  }
  // Das ganze Beet mit Pflanzen. Z: je Platz [Sorte, Stufe, nass]. Die letzten Bilder werden aufgehoben
  const MERK = new Map();
  function beetBild(art, Z, glitzer) {
    const key = art + '|' + Z.map(z => (z[0] || '') + (z[1] || 0) + (z[2] ? 'n' : '')).join(',') + '|' + (glitzer || 0); let b = MERK.get(key); if (b) return b;
    const T = beetTeile(art, Z.length, Z.map(z => !!z[2])), m = mal(T.w, HOCH, 3); m.x.fillStyle = 'rgba(16,24,20,0.2)'; m.x.beginPath(); m.x.ellipse(T.w / 2 + 1, HOCH - 3, T.w / 2 - 1, 3, 0, 0, 7); m.x.fill(); m.x.drawImage(T.h, 0, 0);
    Z.forEach((z, i) => { if (z[0]) { if (z[1] === 1) for (const x of [-6, 5, 0]) kug(m, RAND + i * 32 + 16 + x, HOCH - 14 + (x ? 0 : 1), 5, 2.6, LANDART[art].P, { v: z[2] ? 0.36 : 0.62, rau: 0.2, s: i }); m.x.drawImage(pflanzenBild(z[0], z[1]), RAND + i * 32 + 16 - GX, HOCH - 15 - GY); } }); m.x.drawImage(T.v, 0, 0); if (T.g) m.x.drawImage(T.g, 0, 0);
    if (glitzer) Z.forEach((z, i) => { if (z[0] && z[1] === 4) { const [a, b2] = [[-9, 30], [8, 20], [2, 38]][(glitzer + i) % 3], x = RAND + i * 32 + 16 + a, y = HOCH - 15 - b2; for (const [p, q, f] of [[0, 0, '#ffffff'], [1, 0, '#fff6c8'], [-1, 0, '#fff6c8'], [0, 1, '#fff6c8'], [0, -1, '#fff6c8'], [2, 0, '#ffe890'], [-2, 0, '#ffe890'], [0, 2, '#ffe890'], [0, -2, '#ffe890']]) m.px(x + p, y + q, f); } });
    MERK.set(key, m.c); if (MERK.size > 90) MERK.delete(MERK.keys().next().value); return m.c;
  }

  // ---------- Bilder fuer den Beutel: 32 x 32 ----------
  const suppe = (m, P, S, dampf) => { kug(m, 16, 19, 13, 10, P, { fn: (a, b, v) => b < -0.12 ? null : v + 0.05 }); m.el(16, 18, 13, 4.4, css(P[4])); m.el(16, 18, 11.4, 3.4, css(P[1])); m.el(16, 18.4, 11, 3, css(S[2])); m.el(13, 17.8, 5, 1.2, css(S[4])); m.re(12, 28, 8, 2, css(P[1])); if (dampf) for (const [x, y] of [[11, 11], [12, 9], [11, 7], [19, 12], [20, 10], [19, 8], [20, 6]]) m.re(x, y, 1, 2, '#eef4f0'); };
  const teller = (m, P) => { m.el(16, 24, 14.5, 5, css((P || F.weiss)[1])); m.el(16, 23, 14.5, 5, css((P || F.weiss)[4])); m.el(16, 23, 10.5, 3.2, css((P || F.weiss)[3])); };
  const becher = (m, P, S) => { for (let y = 12; y < 28; y++) for (let x = 7; x < 23; x++) { const u = (x - 15) / 8; if (Math.abs(u) > 1 - Math.max(0, y - 24) * 0.09) continue; m.x.fillStyle = css(tonVon(P, 0.72 - u * 0.34 - (y - 12) * 0.012, x, y, 0.5)); m.x.fillRect(x, y, 1, 1); } halm(m, P, bogen(22, 15, 22, 23, 0, 1).concat(), 1); for (const [x, y] of [[23, 15], [24, 15], [25, 16], [26, 17], [26, 18], [26, 19], [26, 20], [25, 21], [24, 22], [23, 22]]) m.re(x, y, 1, 2, css(P[2])); m.el(15, 12, 8, 2.4, css(P[5])); m.el(15, 12.3, 6.6, 1.7, css(S[3])); m.el(13, 12, 2.6, 0.8, css(S[5])); for (const [x, y] of [[12, 8], [13, 6], [12, 4], [17, 8], [18, 6], [17, 3]]) m.re(x, y, 1, 2, '#eef4f0'); };
  const ERNTE_BILD = {
    radieschen(m) { for (const [x, y, r] of [[22, 20, 7], [12, 19, 9]]) { tropf(m, x, y, r, r * 1.2, F.rot, 1, { v: 0.6, fn: facette }); kelch(m, x, y - r * 0.92, r * 0.86, F.hell, [5, 45, 90, 135, 175]); } halm(m, F.moos, bogen(12, 11, 20, 4, 2, 4), 1); halm(m, F.moos, [[22, 13], [20, 4]], 1); },
    minze(m) { halm(m, F.moos, bogen(16, 30, 17, 5, 1, 4), 2); for (const [y, l] of [[27, 11], [23, 11]]) { blatt(m, 16, y, 160, l, 1.8, F.blau, { bieg: 20 }); blatt(m, 16, y, 20, l, 1.8, F.gras, { bieg: -20 }); } for (const [x, y, r] of [[9, 17, 6.6], [23, 16, 6.6], [16, 9, 7.4]]) kug(m, x, y, r, r, F.rosa, { v: 0.62, fn: (a, b, v, X, Y) => v + ((X + Y * 2) % 3 === 0 ? 0.13 : -0.03) }); },
    bohne(m) { blatt(m, 16, 10, 158, 12, 4, F.gras, { bieg: 30 }); blatt(m, 16, 10, 22, 12, 4, F.hell, { bieg: -30 }); halm(m, F.moos, [[16, 13], [18, 3]], 2); kug(m, 9.6, 19, 7.4, 9.6, F.lila, { v: 0.66 }); kug(m, 22.4, 19.6, 7.4, 9.6, F.lila, { v: 0.56 }); },
    kohl(m) { halm(m, F.stroh, bogen(16, 20, 20, 31, 0, 3), 1); wolke(m, 16, 14, 1.66); blatt(m, 15, 25, 168, 11, 3.4, F.blau, { bieg: -40 }); blatt(m, 17, 25, 12, 11, 3.4, F.blau, { bieg: 40 }); },
    pilz(m) { halm(m, F.humus, bogen(16, 8, 25, 2, 2, 4), 2); kug(m, 16, 19, 10.6, 11, F.glimm, { v: 0.74 }); kug(m, 16, 11, 10, 6.4, F.lila, { bis: 11, v: 0.7 }); for (const x of [8, 13, 19, 24]) kug(m, x, 12, 2.4, 2, F.lila, { v: 0.6 }); m.el(12, 17, 2, 2.6, '#ffffff'); },
    salat(m) { blatt(m, 6, 9, 20, 15, 3.6, F.blau, { bieg: -30 }); blatt(m, 5, 13, 40, 14, 3, F.gras, { bieg: -50 }); halm(m, F.moos, bogen(3, 14, 26, 9, 5, 7), 1); for (const [x, y, r] of [[11, 19, 7], [24, 17, 7.4], [19, 25, 5]]) kug(m, x, y, r, r, F.hell, { v: 0.74, fn: (u, w, v) => v - (Math.abs(Math.sin(u * 4.4)) < 0.2 ? 0.16 : 0) }); },
    kuerbis(m) { for (const [w, b] of [[150, 26], [30, -26]]) { blatt(m, 16, 9, w, 14, 4.4, F.weiss, { bieg: b, v: 0.08, form: 1.2 }); } kug(m, 16, 19, 12, 11, F.brum, { v: 0.6, rau: 0.1, fn: hummel }); for (const s of [-1, 1]) { halm(m, F.moos, bogen(16 + s, 8, 16 + s * 5, 3, 1, 3), 1); kug(m, 16 + s * 5, 3, 1.5, 1.5, F.gelb); } },
    moehre(m) { halm(m, F.holz, bogen(4, 9, 28, 7, 3, 6), 2); kug(m, 16, 6, 11, 3, F.weiss, { v: 0.9, matt: 1 }); blatt(m, 25, 8, 330, 7, 2, F.blau); traube(m, 15, 12, 3.7, [4, 3, 2, 1]); },
    kamille(m) { halm(m, F.gras, [[16, 31], [16, 20]], 2); blatt(m, 16, 30, 150, 8, 1.6, F.hell); blatt(m, 16, 29, 30, 8, 1.6, F.gras); for (let q = 0; q < 12; q++) blatt(m, 16, 14, q * 30 + 8, 13.5, 2.8, F.weiss, { v: 0.16 }); gaehnt(m, 16, 14, 8.6); },
    melone(m) { halm(m, F.moos, bogen(16, 9, 21, 2, 1, 3), 2); kug(m, 16, 19, 12.4, 11.4, F.dun, { v: 0.6, fn: nachthimmel }); kelch(m, 16, 8, 9, F.hell, [5, 40, 140, 175]); },
    tomate(m) { kelch(m, 16, 28, 13, F.hell, [25, 60, 120, 155]); tropf(m, 16, 17, 9.4, 15, F.glut, -1, { v: 0.62, fn: (a, b, v) => v + Math.max(0, 0.5 - Math.hypot(a, b - 0.36)) * 0.9 }); },
    ohne(m) { blatt(m, 16, 9, 158, 12, 3.6, F.blau, { bieg: 30 }); blatt(m, 16, 9, 22, 12, 3.6, F.blau, { bieg: -30 }); kug(m, 16, 19, 12, 11.4, F.himmel, { v: 0.62 }); stern(m, 16, 17, 8.4, F.eis, 0.95); stern(m, 16, 17, 4.6, F.blau, 0.4); m.px(8, 13, '#ffffff'); m.px(9, 12, '#ffffff'); },
  };
  for (const s of S_NAMEN) {
    DING_MALER['ernte_' + s] = ERNTE_BILD[s];
    DING_MALER['saat_' + s] = (m) => { const P = s === 'ohne' ? F.eis : F.stroh; for (let y = 3; y < 30; y++) for (let x = 6; x < 26; x++) { if (y < 6 && (x + (y - 3)) % 4 === 0) continue; m.x.fillStyle = css(tonVon(P, 0.78 - (x - 6) * 0.014 - (y - 3) * 0.008 + (rausch2(x, y, 4, 3) - 0.5) * 0.2 - (y === 9 ? 0.3 : 0), x, y, 0.4)); m.x.fillRect(x, y, 1, 1); } m.el(16, 19, 8.6, 8.6, css(P[5])); if (s === 'ohne') { m.re(12, 18, 8, 1, '#88b0e0'); m.re(13, 21, 6, 1, '#b0d4f2'); return; } const k = mal(32, 32, 9); ERNTE_BILD[s](k); umriss(k.c, '#5a4a3a'); m.x.drawImage(k.c, 8, 11, 16, 16); };
  }
  const KOCH_BILD = {
    brot(m) { teller(m); kug(m, 15, 18, 12, 6.6, F.stroh, { fn: (a, b, v) => Math.hypot(a, b) > 0.86 ? [F.holz, v] : v }); for (const [x, y] of [[9, 17], [15, 15], [21, 17], [13, 20], [19, 20]]) { m.el(x, y, 3.4, 2.6, '#c83c48'); m.el(x - 0.6, y - 0.4, 1.8, 1.2, '#f88c78'); m.px(x - 1, y - 1, '#ffe0d0'); } blatt(m, 17, 14, 60, 7, 2, F.hell); },
    minztee(m) { becher(m, F.tuerkis, F.rosa); kug(m, 14, 11, 3, 2.6, F.rosa, { v: 0.7 }); },
    suppe(m) { suppe(m, F.ziegel, F.rosa, 1); kug(m, 9, 14, 3.8, 5.6, F.lila, { v: 0.66 }); kug(m, 23, 14, 3.8, 5.6, F.lila, { v: 0.58 }); m.el(14, 18.6, 2, 1.2, '#c83c48'); m.el(18, 19, 1.6, 1, '#c83c48'); },
    mus(m) { suppe(m, F.himmel, F.lila); kug(m, 16, 14, 8, 6, F.lila, { v: 0.7, rau: 0.2 }); blatt(m, 17, 10, 70, 6, 2, F.gras); },
    kloss(m) { teller(m, F.eis); kug(m, 16, 15, 9.6, 8.6, F.weiss, { v: 0.76 }); kug(m, 8, 18, 5, 4, F.weiss, { v: 0.72 }); kug(m, 24, 18, 5, 4, F.weiss, { v: 0.62 }); halm(m, F.rot, bogen(8, 20, 24, 20, -3, 8), 1); kug(m, 16, 7, 2.4, 2.2, F.rot); },
    pfanne(m) { halm(m, F.holz, [[21, 21], [31, 27]], 4); m.el(14, 20, 13, 6, '#4a4458'); m.el(14, 19, 13, 6, '#74708a'); m.el(14, 19, 10.6, 4.4, '#58526c'); for (const [x, y, r] of [[9, 17, 5], [18, 16, 5.6], [14, 21, 4.4]]) kug(m, x, y, r, r * 0.76, F.glimm); blatt(m, 13, 15, 60, 6, 1.8, F.hell); },
    wickel(m) { teller(m); for (let q = 0; q < 16; q++) { const t = q / 15; kug(m, 7 + t * 16, 22 - t * 10, 6, 6, F.hell, { matt: 1, v: 0.6 + (q % 4 === 3 ? -0.18 : 0) }); } kug(m, 24, 11, 5, 5, F.stroh, { v: 0.8 }); m.el(24, 11, 3, 3, '#b0d4f2'); m.el(23, 10, 1.2, 1.2, '#7a60b0'); m.px(25, 12, '#f8ffff'); halm(m, F.rot, bogen(11, 15, 18, 22, 0, 4), 2); },
    brumm(m) { kug(m, 16, 20, 13.5, 10, F.brum, { fn: (a, b, v) => b < -0.34 ? null : b > 0.02 && b < 0.32 || b > 0.62 ? [F.holz, v * 0.7] : v + 0.06 }); m.el(16, 17, 12, 4, '#fff0b4'); m.el(16, 17.3, 10.4, 3.2, '#f4bc3c'); m.el(13, 16.6, 5, 1, '#ffd870'); for (const [x, y] of [[20, 18], [17, 19], [22, 17]]) m.el(x, y, 1.6, 1, '#d4ecfc'); for (const [x, y] of [[11, 10], [12, 8], [11, 6], [20, 10], [21, 8], [20, 5]]) m.re(x, y, 1, 2, '#eef4f0'); },
    weck(m) { suppe(m, F.weiss, F.glut, 1); kug(m, 19, 17, 2.6, 2, F.rosa, { v: 0.7 }); m.li(16, 1, 16, 4, '#fcd250'); m.li(6, 4, 8, 7, '#fcd250'); m.li(26, 4, 24, 7, '#fcd250'); },
    gaehn(m) { becher(m, F.lila, F.gelb); for (let q = 0; q < 7; q++) blatt(m, 14, 11, q * 51, 5, 1.4, F.weiss, { v: 0.2 }); kug(m, 14, 11, 2.6, 2.2, F.gelb, { v: 0.7 }); },
    duft(m) { teller(m, F.rosa); kug(m, 16, 19, 11, 7, F.brum, { v: 0.56, fn: (a, b, v) => b > 0.1 && b < 0.46 ? [F.holz, v] : v }); kug(m, 16, 14, 10.4, 5.4, F.weiss, { v: 0.86, matt: 1 }); for (const x of [8, 13, 19, 24]) kug(m, x, 18, 2, 3, F.weiss, { v: 0.8, matt: 1 }); for (let q = 0; q < 6; q++) blatt(m, 16, 10, q * 60, 5, 1.6, F.weiss, { v: 0.2 }); m.el(16, 10, 2, 1.8, '#ecb430'); },
    happen(m) { teller(m, F.eis); kug(m, 14, 16, 9.6, 8, F.dun, { v: 0.66, fn: nachthimmel }); kug(m, 14, 11, 8, 3.6, F.eis, { v: 0.86, matt: 1 }); for (const x of [8, 13, 19]) kug(m, x, 13.6, 1.8, 2.4, F.eis, { v: 0.8, matt: 1 }); kug(m, 26, 7, 3.4, 3.4, F.rosa, { v: 0.7 }); kug(m, 21.6, 7, 3.4, 3.4, F.rosa, { v: 0.76 }); vieleck(m, [[18.4, 8], [29.4, 8], [24, 14]], '#d078ac'); },
    eintopf(m) { for (const x of [3, 27]) m.el(x + 1, 17, 3, 2, '#40384a'); kug(m, 16, 20, 13, 10, F.basalt, { fn: (a, b, v) => b < -0.3 ? null : v }); m.el(16, 17, 12.4, 4, '#9c90a0'); m.el(16, 17.2, 10.8, 3.2, '#ec6020'); kug(m, 11, 16, 3, 2, F.glut); kug(m, 20, 17, 3, 2, F.lila, { v: 0.7 }); kug(m, 15, 18, 3, 1.8, F.weiss, { v: 0.8 }); for (const [x, y] of [[10, 9], [11, 7], [16, 10], [17, 8], [16, 5], [22, 9], [21, 7]]) m.re(x, y, 1, 2, '#ffe0c0'); },
    fest(m) { m.el(16, 25, 15.5, 5, '#9c6c28'); m.el(16, 24, 15.5, 5, '#f0cc78'); m.el(16, 24, 12, 3.4, '#dcac50'); kug(m, 9, 18, 7, 6, F.brum, { fn: hummel }); kug(m, 23, 18, 7, 6, F.dun, { v: 0.62, fn: nachthimmel }); tropf(m, 16, 10, 5.4, 8, F.glut, -1, { v: 0.62 }); kug(m, 16, 21, 5, 4, F.stroh); },
    fisch(m) { suppe(m, F.eis, F.tuerkis, 0); kug(m, 14, 13, 8, 4, F.himmel, { v: 0.64 }); vieleck(m, [[20, 13], [27, 8], [27, 18]], '#6a96e4'); m.px(9, 12, '#1c2a50'); m.px(9, 11, '#ffffff'); kug(m, 21, 19, 2.6, 1.6, F.glut); },
    kuchen(m) { teller(m); for (let y = 11; y < 24; y++) for (let x = 6; x < 26; x++) { m.x.fillStyle = css(tonVon(y > 16 && y < 19 ? F.weiss : F.brum, 0.7 - (x - 6) * 0.014, x, y, 0.4)); m.x.fillRect(x, y, 1, 1); } m.el(16, 24, 10, 2.6, '#b4761c'); m.el(16, 11, 10, 3.4, '#ffffff'); m.el(16, 11, 8.6, 2.6, '#e0e8f2'); for (const x of [8, 13, 18, 23]) kug(m, x, 13, 2, 3, F.weiss, { v: 0.85, matt: 1 }); kug(m, 16, 8, 5, 4.8, F.himmel, { v: 0.6 }); stern(m, 16, 7.6, 3.8, F.eis, 0.95); },
  };
  for (const g of G_NAMEN) DING_MALER['koch_' + g] = KOCH_BILD[g];
  DING_MALER.koch_rest = (m) => { suppe(m, F.moor, F.lila, 0); halm(m, F.stein, [[20, 16], [27, 4]], 2); m.el(28, 4, 2, 2.4, '#ccc8ce'); m.el(12, 18, 2, 1, '#63ae4c'); m.el(17, 19, 1.6, 1, '#f69c38'); };
  DING_MALER.kochbuch = (m) => { vieleck(m, [[5, 6], [26, 4], [28, 27], [7, 30]], '#f0e4c4'); vieleck(m, [[4, 5], [24, 3], [26, 25], [6, 28]], '#ac583c'); vieleck(m, [[4, 5], [8, 4.6], [10, 27.4], [6, 28]], '#7a3a2c'); m.li(9, 5, 24, 3, '#e49464'); m.el(17, 14, 5.6, 5, '#f4d880'); kug(m, 17, 15, 4, 3.4, F.orange); m.re(14, 9, 1, 2, '#fff6e0'); m.re(17, 8, 1, 2, '#fff6e0'); m.re(20, 9, 1, 2, '#fff6e0'); };

  // ---------- Herd: ein runder kleiner Ofen mit Topf, in den Farben des Landes ----------
  const HERD_FARBE = { gruen: ['moos', 'messing'], moor: ['moor', 'tuerkis'], stufen: ['warm', 'moos'], tief: ['humus', 'glimm'], kueste: ['himmel', 'messing'], frost: ['eis', 'rosa'], sand: ['ziegel', 'tuerkis'], asche: ['basalt', 'messing'] };
  function herdBild(land, n) {
    return stoff('beetherd' + land + n, () => {
      const [a, b] = HERD_FARBE[land].map(q => F[q]), m = mal(44, 60, 3); for (const x of [10, 30]) { m.re(x, 53, 4, 5, css(a[0])); } kug(m, 22, 42, 16, 14, a, { v: 0.58 }); kante(m, 7, 37, 29, 5, a, (x, y, v) => v + 0.12);
      m.el(22, 45, 8, 6.4, css(b[1])); m.el(22, 45, 6.6, 5.2, '#701f38'); for (const [x, y, r, f] of [[19, 47, 3, '#ec6020'], [25, 47, 3, '#ff8c30'], [22, 45 - (n % 2), 3.4, '#ffc050'], [22, 47, 2.4, '#fff0a0']]) m.el(x, y, r, r + (n === 1 ? 0.6 : 0), f); m.re(14, 45, 16, 1, css(b[2])); m.re(21, 40, 1, 11, css(b[2]));
      kug(m, 22, 24, 12, 9, b, { fn: (x, y, v) => y < -0.4 ? null : v + 0.04 }); m.el(22, 20, 12, 3.2, css(b[4])); m.el(22, 20.2, 10, 2.3, '#e8b060'); m.el(19 + n * 2, 20, 1.6, 0.9, '#fff0c0'); m.el(25 - n, 20.8, 1.2, 0.7, '#fff0c0'); for (const x of [9, 35]) kug(m, x, 22, 2.6, 2, b); halm(m, F.holz, [[27, 20], [32, 8]], 2); umriss(m.c, '#3a2a34');
      for (const [x, y] of [[17, 13 - n], [18, 10 - n], [17, 7 - n], [23, 14 - n], [24, 11 - n], [23, 8 - n]]) if (y > 0) { m.x.fillStyle = 'rgba(255,255,255,0.6)'; m.x.fillRect(x, y, 2, 2); } return m.c;
    });
  }
  // ---------- In der Welt: Dinge auf der Karte, ueber die niemand laeuft ----------
  function stelleBeete(id) {
    W.beete = null; const P = plaetze(id); if (!P.length) return; W.beete = new Map(P.map(p => [p.x + ',' + p.y, p])); W.dinge = W.dinge || []; const land = beetLand(id);
    for (let n = 0; n < ORTE[id].length - 1; n++) {
      const Q = P.filter(p => p.n === n), b = ORTE[id][n + 1]; Q.forEach(platz);
      W.dinge.push({ beet: n, x: -1, y: -1, px: (b[0] + (b[2] - 1) / 2) * TS, py: b[1] * TS, hoch: -2, male() { const g = Math.floor(bildNr / 40 + n * 3) % 9; return beetBild(b[3], Q.map(p => { const o = platz(p); return o && o.s ? [o.s, stufe(wuchs(o, land)), istNass(o)] : [null, 0, false]; }), g < 3 ? g + 1 : 0); } });
    }
  }
  // Kessel in den Rasthaeusern: wo schon ein Ofen steht, wird der genommen (neu: 0), sonst steht hier ein kleiner Herd mit Topf
  const HERDE = {
    rasthaus_l: [1, 2, 'gruen', 1], rasthaus_b: [1, 2, 'gruen', 1], rasthaus_s: [7, 2, 'moor', 1], rasthaus_t: [7, 2, 'stufen', 1], rasthaus_g: [7, 2, 'stufen', 1], rasthaus_p: [7, 2, 'tief', 1], rasthaus_f: [7, 2, 'kueste', 1],
    rasthaus_sw: [1, 1, 'heide', 0], rasthaus_gw: [2, 7, 'heide', 0], rasthaus_hh: [7, 1, 'frost', 0], rasthaus_dd: [6, 5, 'frost', 1], rasthaus_sb: [3, 7, 'sand', 1], rasthaus_tt: [10, 7, 'sand', 1], rasthaus_rh: [12, 9, 'asche', 1], rasthaus_hg: [11, 7, 'asche', 1], haus_spieler: [1, 3, 'gruen', 0],
  };
  function stelleHerd(id) {
    const h = HERDE[id]; W.herd = h ? h[0] + ',' + h[1] : null; if (!h || !h[3]) return; W.dinge = W.dinge || [];
    W.dinge.push({ herd: 1, x: -1, y: -1, px: h[0] * TS, py: h[1] * TS, hoch: 0, male: () => herdBild(h[2], (bildNr >> 4) % 3) });
  }
  const zu = (x, y) => W && ((W.beete && W.beete.has(x + ',' + y)) || (W.herd === x + ',' + y && HERDE[W.karte.id][3]));
  { const alt = betreten; betreten = function (id, k) { alt(id, k); beetStand(); stelleBeete(id); stelleHerd(id); }; }
  { const alt = frei; frei = function (x, y) { return zu(x, y) ? false : alt(x, y); }; }
  { const alt = sichererPlatz; sichererPlatz = function (k, x, y) {      // Altried: vom ersten Tor aus ist nichts zu erreichen, dann rueckt man vom Beet auf das naechste freie Feld
    const p = alt(k, x, y); if (!W || !W.beete || !W.beete.has(p[0] + ',' + p[1])) return p; const tor = (a, b) => (k.tore || []).some(t => t[0] === a && t[1] === b);
    for (let r = 1; r < 6; r++) for (let b = r; b >= -r; b--) for (const a of [Math.abs(b) - r, r - Math.abs(b)]) { const c = p[0] + a, e = p[1] + b; if (frei(c, e) && !tor(c, e) && N4.some(([d, f]) => frei(c + d, e + f))) return [c, e]; } return p;
  }; }
  { const alt = weltSchritt; weltSchritt = function () {
    alt(); if (!SP) return; beetTick(); const b = SP.beete; if (b.duft && b.uhr > b.duft && !UI.length && !sperre) { b.duft = 0; kurzmeldung('Der Kuchenduft ist verflogen.'); }
  }; }
  { const alt = ansprechen; ansprechen = function () {
    let x = W.s.x + DX[W.s.dir], y = W.s.y + DY[W.s.dir]; if (figurBei(x, y)) return alt(); const p = W.beete && W.beete.get(x + ',' + y); if (p) return void ereignis(() => beetTat(p));
    if (W.herd === x + ',' + y) return void ereignis(() => herdTat(x, y)); return alt();
  }; }

  // ---------- Am Beet: saeen, giessen, ernten. Alles mit einem Druck, Meldungen halten nichts an ----------
  const SCHILD = {
    gruen: 'Am Rand steckt ein Schild: „Wer gießt, darf ernten.“', moor: 'Auf der Bohle steht: „Wer hier etwas verliert, bekommt es als Beere zurück.“', stufen: 'Auf einem Stein steht: „Wolbeeren bitte anbinden.“ Daneben hängt eine Schnur. Sie ist gerissen.', tief: 'Auf einem Zettel steht: „Gießen bitte nur im Dunkeln.“ Es ist hier immer dunkel.',
    kueste: 'Am Bug stand einmal ein Name. Übrig ist nur: „die Zweite“. Seit sie Beeren trägt, fragt keiner mehr nach der Ersten.', heide: 'Am Korb hängt ein Zettel: „Beet eins bis drei. Beet vier ist gestern weggeweht.“', frost: 'Innen am Glas steht mit dem Finger geschrieben: „Tür zu!“ Es gibt keine Tür.', sand: 'In eine Kachel ist geritzt: „Mittag.“ Die Beeren wachsen trotzdem. Ihnen hat es wohl keiner gesagt.', asche: 'Auf einem Block steht: „Erde aus dem Grünwirr. Kam mit der Post.“ Sie fühlt sich an wie frisches Brot.',
  };
  const zahl = (n, name) => n + ' ' + name + (n > 1 && /beere$/.test(name) ? 'n' : ''), feucht = () => { ton(79, 0.08, 'sine', 0.05); setTimeout(() => ton(74, 0.08, 'sine', 0.05), 90); setTimeout(() => ton(81, 0.12, 'sine', 0.05), 180); };
  const WUCHS_WORT = ['', 'gerade gekeimt', 'noch klein', 'fast so weit'];
  async function beetTat(p) {
    const b = beetStand(), land = beetLand(W.karte.id); let o = platz(p); if (!b.kennt['@' + land]) { b.kennt['@' + land] = 1; await sag(SCHILD[land]); }
    if (!o) return saeen(p, land); const q = SORTEN[o.s], w = wuchs(o, land);
    if (o.s === 'ohne' && !b.name && w >= 0.98) return benennen(p, o, land);
    if (w >= 1) return ernten(p, o, land);
    if (istNass(o)) return kurzmeldung((o.s === 'ohne' ? krautName() : q.name) + ', ' + WUCHS_WORT[stufe(w)] + '. Reif in etwa ' + minuten(restZeit(o, land)) + '.');
    for (const r of plaetze(W.karte.id)) if (r.n === p.n) { const e = platz(r); if (!e || wuchs(e, land) >= 1 || istNass(e)) continue; festhalten(e, land); e.n = b.uhr + NASS; e.g = (e.g || 0) + 1; staub(r.x, r.y, 5, ['#8cd4f4', '#d8f4ff', '#5aa8dc'], 0.6); }
    feucht(); kurzmeldung('Gegossen. ' + (o.s === 'ohne' ? krautName() : q.name) + ' reif in etwa ' + minuten(restZeit(o, land)) + '.');
  }
  async function saeen(p, land) {
    const L = S_NAMEN.filter(s => SP.beutel['saat_' + s]); if (!L.length) return sag('Ein leeres Beet. Die Erde ist locker und hat Zeit. Saat gibt es beim Krämer oder von allem, was du erntest.');
    const b = beetStand(); L.sort((x, y) => (SORTEN[y].heim === land) - (SORTEN[x].heim === land)); const i = await wahl(L.map(s => ({ text: ITEMS['saat_' + s].name, rechts: 'x' + SP.beutel['saat_' + s] })).concat([{ text: 'Nichts' }]), { x: 88, y: 14, w: 148, zh: 14, sicht: 6, start: Math.max(0, L.indexOf(b.zuletzt)), info(n) {
      if (!L[n]) return; const q = SORTEN[L[n]], m = Math.round(1 / tempo({ s: L[n] }, land) / 60); kasten(0, 116, 240, 44); ctx.drawImage(dingBild('ernte_' + L[n]), 7, 122, 32, 32); tx('Roh: ' + q.kurz + '.', 46, 124, { g: 7 }); tx('Reif in ' + m + ' Minuten, gegossen eher.' + (q.heim === land ? ' Hier daheim.' : ''), 46, 135, { g: 7, c: '#6a5a4a' }); tx(q.treu ? 'Kommt nach der Ernte zweimal wieder.' : 'Gibt ' + q.menge + ' Stück und neue Saat.', 46, 146, { g: 7, c: '#6a5a4a' }); } });
    if (i < 0 || i >= L.length) return; const s = L[i], id = 'saat_' + s, setze = (r) => { gib(id, -1); b.p[r.key] = { s, w: 0, t: b.uhr, n: 0, g: 0, r: 0 }; staub(r.x, r.y, 6, ['#8a5a3a', '#6a4430', '#b08a5a'], 0.7); ton(52, 0.1, 'triangle', 0.08); }; b.zuletzt = s; setze(p); let n = 1;
    // Den Rest des Beets mit einem Druck. Wer einmal Nein sagt, wird hier nicht noch einmal gefragt
    const rest = plaetze(W.karte.id).filter(r => r.n === p.n && !platz(r)); if (rest.length && SP.beutel[id] && !W.einzeln) { if (await frage('Den Rest vom Beet auch mit ' + ITEMS[id].name + '?')) for (const r of rest) { if (SP.beutel[id]) { setze(r); n++; } } else W.einzeln = 1; }
    kurzmeldung((n > 1 ? n + ' Plätze: ' : '') + ITEMS['ernte_' + s].name + ' gesät. Wasser hilft beim Wachsen.');
  }
  async function ernten(p, o, land) {
    const b = beetStand(), q = SORTEN[o.s], n = q.menge + (o.g ? 1 : 0), saat = 1 + (o.g && Math.random() < 0.35 ? 1 : 0), name = ITEMS['ernte_' + o.s].name; gib('ernte_' + o.s, n); gib('saat_' + o.s, saat); b.ernten = (b.ernten || 0) + 1;
    if (q.treu && (o.r || 0) < q.treu) { o.r = (o.r || 0) + 1; o.w = 0.3; o.t = b.uhr; o.g = 0; o.n = 0; } else b.p[p.key] = 0;
    staub(p.x, p.y, 9, ['#92d066', '#63ae4c', '#ffe890'], 0.9); for (const [i, t] of [72, 76, 81].entries()) setTimeout(() => ton(t, 0.12, 'triangle', 0.07), i * 80);
    if (!b.kennt[o.s]) { b.kennt[o.s] = 1; await zeigeErnte(o.s, n, saat); } else kurzmeldung('Geerntet: ' + zahl(n, name) + ', ' + zahl(saat, 'Saat') + '.');
  }
  function zeigeErnte(s, n, saat) {                  // jede Sorte stellt sich genau einmal vor
    const it = ITEMS['ernte_' + s]; return fenster({ merk: 'ernte', zeichne() { kasten(42, 40, 156, 74); ctx.fillStyle = 'rgba(150,100,50,0.14)'; ctx.fillRect(50, 48, 40, 40); ctx.drawImage(dingBild('ernte_' + s), 54, 52, 32, 32); tx(it.name, 97, 48, { fett: true, c: TINTE }); umbruch(it.text, 92, 7).slice(0, 5).forEach((z, q) => tx(z, 97, 60 + q * 9, { g: 7, c: TINTE2 })); tx('Im Beutel: +' + n + ', Saat +' + saat, 50, 96, { g: 7, c: '#5a7a3a' }); },
      tipp() { klick(); this.fertig(); }, taste(k) { if (k === 'a' || k === 'b') { klick(); this.fertig(); } } });
  }
  async function benennen(p, o, land) {
    const b = beetStand(); await sag('Die Knospe ist zu. Sie dreht sich zu dir, so wie jemand, der seinen Namen hören möchte und ihn selbst nicht weiß.');
    if (!(await frage('Willst du ihr einen geben?'))) return sag('Sie nickt langsam. Sie hat schon länger gewartet.');
    const n = await namensFeld('Wie soll die Beere heißen?', ''); if (!n) return sag('Dir fällt gerade nichts ein. Ihr geht es genauso.'); b.name = n; o.w = 1; o.t = b.uhr;
    for (const [i, t] of [60, 64, 67, 72, 76, 79].entries()) setTimeout(() => ton(t, 0.5, 'sine', 0.07), i * 130); staub(p.x, p.y, 14, ['#c0dcff', '#ffffff', '#ffe890'], 1.2); await pause(40); await sag('„' + n + '“, sagst du.'); await sag('Die Knospe hält ganz still. Dann geht sie auf, als hätte sie nie etwas anderes vorgehabt.');
  }

  // ---------- Kochen ----------
  const roh = () => Object.keys(ITEMS).filter(id => SP.beutel[id] > 0 && ITEMS[id].fach === 'zutaten' && ITEMS[id].beet !== 'saat');
  const sorteVon = (id) => ITEMS[id].beet === 'ernte' ? ITEMS[id].sorte : 'fisch', findeGericht = (topf) => { const s = topf.map(sorteVon).sort().join(); return gerichteDa().find(g => GERICHTE[g].aus.join() === s); };
  function topfFuer(g) {                              // aus dem Beutel zusammensuchen, null wenn etwas fehlt
    const T = [], hat = Object.assign({}, SP.beutel); for (const z of GERICHTE[g].aus) { const id = z === 'fisch' ? roh().find(i => sorteVon(i) === 'fisch' && hat[i] > 0) : 'ernte_' + z; if (!id || !(hat[id] > 0)) return null; hat[id]--; T.push(id); } return T;
  }
  const KUECHE = { topf: [], i: 0, ab: 0, dran: 0, blub: 0, land: 'gruen' };          // dran: 0 Liste, 1 Umruehren, 2 Kochbuch
  const REIHEN = 5, topfBild = (land) => stoff('beettopf' + land, () => { const [a, b] = HERD_FARBE[land].map(q => F[q]), m = mal(150, 96, 4); kug(m, 75, 44, 56, 46, b, { fn: (x, y, v) => y < -0.36 ? null : v + 0.05 }); for (const x of [16, 134]) kug(m, x, 38, 9, 7, b, { fn: (u, w, v) => Math.hypot(u, w) < 0.45 ? null : v }); m.el(75, 28, 56, 12, css(b[4])); m.el(75, 28, 54, 10.6, css(b[1])); return umriss(m.c, '#2e2230'); });
  const farbeVon = (id) => { const s = sorteVon(id); return { radieschen: F.rot, minze: F.rosa, bohne: F.lila, kohl: F.weiss, pilz: F.glimm, salat: F.hell, kuerbis: F.brum, moehre: F.eis, kamille: F.gelb, melone: F.dun, tomate: F.glut, ohne: F.himmel, fisch: F.tuerkis }[s]; };
  function maleKueche() {
    const C = KUECHE, L = roh(), uebrig = (id) => SP.beutel[id] - C.topf.filter(t => t === id).length, g = C.topf.length > 1 && findeGericht(C.topf), kennt = g && beetStand().buch[g];
    mb(holzGrund(5, 0.06), 0, 0); mt('Kessel', 8, 4, { fett: true }); const n = C.topf.length, S = n ? C.topf.map(farbeVon) : [F.tuerkis], mitte = [0, 1, 2].map(k => Math.round(S.reduce((s, P) => s + P[3][k], 0) / S.length));
    ctx.save(); ctx.scale(0.5, 0.5); const X = ctx, zeit = bildNr; ctx.drawImage(topfBild(C.land), 22, 128); X.fillStyle = css(mitte); X.beginPath(); X.ellipse(97, 156, 51, 9.4, 0, 0, 7); X.fill(); X.fillStyle = 'rgba(255,255,255,0.35)'; X.beginPath(); X.ellipse(82, 153, 24, 3, 0, 0, 7); X.fill();
    for (let q = 0; q < (C.blub ? 9 : 4); q++) { const t = ((zeit * (C.blub ? 2.4 : 1) + q * 37) % 60) / 60, x = 58 + (q * 47) % 78, r = 2 + t * 4; if (t > 0.86) continue; X.fillStyle = css(mitte.map(v => Math.min(255, v + 40))); X.beginPath(); X.ellipse(x, 157 - (q % 3) * 3, r, r * 0.6, 0, 0, 7); X.fill(); }
    for (let q = 0; q < 5; q++) { const t = ((zeit + q * 26) % 130) / 130; X.fillStyle = 'rgba(255,250,240,' + (0.3 * (1 - t)).toFixed(2) + ')'; X.beginPath(); X.ellipse(56 + q * 20 + Math.sin(t * 6 + q) * 7, 144 - t * 60, 6 + t * 9, 5 + t * 7, 0, 0, 7); X.fill(); }
    const w = C.blub ? zeit / 5 : zeit / 40, lx = 97 + Math.sin(w) * (C.blub ? 34 : 8); X.lineCap = 'round'; X.strokeStyle = '#4a2c24'; X.lineWidth = 8; X.beginPath(); X.moveTo(lx, 156); X.lineTo(lx + 22, 84); X.stroke(); X.strokeStyle = '#ae784e'; X.lineWidth = 5; X.beginPath(); X.moveTo(lx, 156); X.lineTo(lx + 22, 84); X.stroke(); ctx.restore();
    for (let q = 0; q < 3; q++) { const x = 9 + q * 29; mb(pergament(52, 44, 60 + q), x, 17); if (C.topf[q]) ctx.drawImage(dingBild(C.topf[q]), x + 3, 18, 20, 20); else tx('leer', x + 13, 24, { g: 6, a: 'center', c: '#b49a70' }); }
    const kn = (t, y, an, geht) => { mb(holzTafel(172, 30, an, y), 6, y); mt(t, 49, y + 3.5, { a: 'center', g: 8, c: geht ? '#fff6d8' : '#a88c6c' }); }; tx(g ? (kennt ? ITEMS['koch_' + g].name : 'Riecht nach etwas!') : n > 1 ? 'Riecht nach Versuch.' : '', 49, 109, { a: 'center', g: 7, c: '#ffe08a', schatten: DUNKEL }); kn('Umrühren', 121, C.dran === 1, n > 1); kn('Kochbuch', 140, C.dran === 2, true);
    mb(pergament(274, 306, 44), 98, 4); tx('Zutaten', 106, 9, { fett: true, c: TINTE }); strich(105, 21, 122); if (!L.length) { umbruch('Der Beutel ist leer. Im nächsten Beet wächst bestimmt schon etwas.', 112, 7).forEach((z, q) => tx(z, 107, 30 + q * 10, { g: 7, c: TINTE2 })); return; }
    C.i = Math.max(0, Math.min(C.i, L.length - 1)); C.ab = Math.max(0, Math.min(Math.max(0, L.length - REIHEN), C.i < C.ab ? C.i : C.i >= C.ab + REIHEN ? C.i - REIHEN + 1 : C.ab));
    for (let q = 0; q < REIHEN && C.ab + q < L.length; q++) { const id = L[C.ab + q], y = 24 + q * 20, u = uebrig(id), an = C.ab + q === C.i; if (an) { ctx.fillStyle = C.dran ? 'rgba(216,150,60,0.2)' : 'rgba(216,150,60,0.42)'; ctx.fillRect(104, y, 126, 19); } ctx.globalAlpha = u ? 1 : 0.4; mb(dingBild(id), 106, y + 1.5); tx(ITEMS[id].name, 126, y + 5, { c: TINTE, fett: an, g: 7.5 }); tx('x' + u, 228, y + 5, { a: 'right', g: 7, c: TINTE2 }); ctx.globalAlpha = 1; }
    if (L.length > REIHEN) maleRolle(98, 126, 137, C.ab, L.length, REIHEN); umbruch(C.topf.length ? 'B nimmt die letzte Zutat wieder heraus.' : 'Zwei oder drei Zutaten in den Topf, dann umrühren.', 122, 6).slice(0, 2).forEach((z, q) => tx(z, 106, 141 + q * 7, { g: 6, c: TINTE2 }));
  }
  // Fusszeile zum Blaettern, fuer den Finger gross genug: links hoch, rechts runter
  function maleRolle(x, y, w, ab, n, sicht) { strich(x + 7, y - 1, w - 15); const pf = (cx, hoch, geht) => { ctx.fillStyle = geht ? '#8a4a2a' : '#d0b888'; for (let q = 0; q < 5; q++) ctx.fillRect(cx - (hoch ? q : 4 - q), y + 3 + q, (hoch ? q : 4 - q) * 2 + 1, 1); }; pf(x + 24, 1, ab > 0); pf(x + w - 26, 0, ab + sicht < n); tx((ab + 1) + ' bis ' + Math.min(n, ab + sicht) + ' von ' + n, x + w / 2, y + 2, { a: 'center', g: 6, c: TINTE2 }); }
  const rollTipp = (px, py, x, y, w) => py >= y - 1 && py < y + 14 && px >= x && px < x + w ? (px < x + w * 0.42 ? -1 : px > x + w * 0.58 ? 1 : 0) : null;
  function kuechenSchritt() {                         // liefert 'ruehren', 'buch' oder null zum Gehen
    const C = KUECHE, piep = () => ton(76, 0.03, 'square', 0.03), rein = (id) => { if (!id) return; if (C.topf.length > 2 || SP.beutel[id] <= C.topf.filter(t => t === id).length) return ton(44, 0.1, 'square', 0.04); C.topf.push(id); ton(60 + C.topf.length * 4, 0.12, 'sine', 0.08); if (C.topf.length === 3) C.dran = 1; }, raus = () => { C.topf.pop(); C.dran = 0; ton(56, 0.08, 'sine', 0.06); };
    return fenster({
      merk: 'kueche', zeiger() { return C.dran * 100 + C.i; }, zeichne() { },
      tipp(px, py) {
        if (px < 98) { if (py >= 119 && py < 138) { C.dran = 1; if (C.topf.length > 1) { klick(); this.fertig('ruehren'); } else ton(44, 0.1, 'square', 0.04); return; } if (py >= 138) { klick(); return this.fertig('buch'); } if (py > 15 && py < 42) { const q = Math.floor((px - 8) / 29); if (C.topf[q]) { C.topf.splice(q, 1); C.dran = 0; ton(56, 0.08, 'sine', 0.06); } } return; }
        const L = roh(); if (L.length > REIHEN) { const r = rollTipp(px, py, 98, 126, 137); if (r) { C.i = Math.max(0, Math.min(L.length - 1, C.i + r * REIHEN)); C.dran = 0; return piep(); } } const q = Math.floor((py - 24) / 20); if (q < 0 || q >= REIHEN || !L[C.ab + q]) return; C.i = C.ab + q; C.dran = 0; rein(L[C.i]);
      },
      taste(k) {
        const L = roh(), z = L.length; if (k === 'b') return C.topf.length ? raus() : this.fertig(null);
        if (k === 'left' || k === 'right') { C.dran = C.dran || !z ? (z ? 0 : 2) : C.topf.length > 1 ? 1 : 2; return piep(); }
        if (k === 'up' || k === 'down') { if (C.dran) C.dran = C.dran === 1 ? 2 : 1; else if (z) C.i = (C.i + (k === 'up' ? z - 1 : 1)) % z; return piep(); }
        if (k !== 'a') return; if (!z && !C.topf.length && C.dran !== 2) return this.fertig(null); if (C.dran === 2) { klick(); return this.fertig('buch'); } if (C.dran === 1) { if (C.topf.length < 2) return ton(44, 0.1, 'square', 0.04); klick(); return this.fertig('ruehren'); } rein(L[C.i]);
      },
    });
  }
  async function kochen(land) {
    const C = KUECHE, b = beetStand(); Object.assign(C, { topf: [], i: 0, ab: 0, dran: 0, blub: 0, land });
    await mitKulisse(maleKueche, async () => {
      for (; ;) {
        const t = await kuechenSchritt(); if (!t) return; if (t === 'buch') { C.dran = 0; const g = await kochbuch(true); if (g) { C.topf = topfFuer(g) || []; C.dran = C.topf.length ? 1 : 0; } continue; }
        const g = findeGericht(C.topf), id = 'koch_' + (g || 'rest'); C.dran = 0; C.blub = 1; for (let q = 0; q < 6; q++) { ton(48 + (q * 5) % 12, 0.16, 'sine', 0.06); await pause(9); } C.blub = 0;
        for (const z of C.topf) gib(z, -1); C.topf = []; gib(id, 1); b.gekocht = (b.gekocht || 0) + 1; const neu = g && !b.buch[g]; if (g) b.buch[g] = (b.buch[g] || 0) + 1;
        for (const [i, n] of (g ? neu ? [67, 72, 76, 79, 84] : [72, 76] : [60, 58, 57]).entries()) setTimeout(() => ton(n, 0.2, 'triangle', 0.07), i * 90); await zeigeGericht(id, neu);
      }
    });
  }
  function zeigeGericht(id, neu) {
    const it = ITEMS[id]; return fenster({ merk: 'gericht', zeichne() { ctx.fillStyle = 'rgba(30,16,12,0.45)'; ctx.fillRect(0, 0, 240, 160); kasten(34, 30, 172, 96); if (neu) { ctx.fillStyle = 'rgba(255,220,120,0.5)'; for (let q = 0; q < 8; q++) { const w = bildNr / 60 + q * Math.PI / 4; ctx.beginPath(); ctx.moveTo(64, 66); ctx.lineTo(64 + Math.cos(w) * 24, 66 + Math.sin(w) * 24); ctx.lineTo(64 + Math.cos(w + 0.3) * 24, 66 + Math.sin(w + 0.3) * 24); ctx.fill(); } } ctx.drawImage(dingBild(id), 44, 46, 40, 40); tx(it.name, 94, 40, { fett: true, c: TINTE }); umbruch(it.text, 104, 7).slice(0, 6).forEach((z, q) => tx(z, 94, 53 + q * 9.5, { g: 7, c: TINTE2 })); tx(neu ? 'Neu im Kochbuch!' : 'Im Beutel: ' + SP.beutel[id], 44, 110, { g: 7, c: neu ? '#b0402e' : '#5a7a3a' }); },
      tipp() { klick(); this.fertig(); }, taste(k) { if (k === 'a' || k === 'b') { klick(); this.fertig(); } } });
  }
  // Das Kochbuch: links alle Gerichte als Bildchen, rechts die Seite dazu. Unbekannte verraten sich mit einem Hinweis
  const BUCH = { i: 0 };
  const schemen = (id) => stoff('beetschemen' + id, () => { const m = mal(32, 32, 1); m.x.drawImage(dingBild(id), 0, 0); m.x.globalCompositeOperation = 'source-in'; m.x.fillStyle = '#c4a47a'; m.x.fillRect(0, 0, 32, 32); return m.c; });
  function kochbuch(amHerd) {
    const G = gerichteDa(), b = beetStand(), N = G.length, waehle = (f) => { const g = G[BUCH.i]; if (!amHerd) { klick(); return f.fertig(null); } if (b.buch[g] && topfFuer(g)) { klick(); return f.fertig(g); } ton(44, 0.1, 'square', 0.04); }; BUCH.i = Math.min(BUCH.i, N - 1);
    return fenster({
      merk: 'kochbuch', zeiger() { return BUCH.i; },
      zeichne() {
        mb(lederGrund(['#5a2a1c', '#74382a', '#8c4a34', '#a45e42'], 12), 0, 0); mb(pergament(220, 296, 71), 6, 6); mb(pergament(238, 296, 72), 116, 6); tx('Kochbuch', 13, 11, { fett: true, c: TINTE }); tx(G.filter(g => b.buch[g]).length + ' von ' + N, 108, 12, { a: 'right', g: 7, c: TINTE2 });
        G.forEach((g, n) => { const x = 11 + (n % 4) * 25.5, y = 26 + Math.floor(n / 4) * 30, kennt = b.buch[g]; ctx.fillStyle = n === BUCH.i ? 'rgba(216,150,60,0.5)' : 'rgba(150,100,50,0.12)'; ctx.fillRect(x, y, 23, 26); if (n === BUCH.i) goldRahmen(x - 0.5, y - 0.5, 24, 27); ctx.drawImage(kennt ? dingBild('koch_' + g) : schemen('koch_' + g), x + 1.5, y + 3, 20, 20); });
        const g = G[BUCH.i], q = GERICHTE[g]; if (!b.buch[g]) { tx('Noch leer', 175, 12, { a: 'center', fett: true, c: '#a8865a' }); ctx.drawImage(schemen('koch_' + g), 155, 28, 40, 40); umbruch('Am Rand steht: „' + q.tipp + '“', 100, 7).slice(0, 6).forEach((z, i) => tx(z, 125, 78 + i * 10, { g: 7, c: TINTE2 })); tx(q.aus.length + ' Zutaten', 175, 140, { a: 'center', g: 6, c: TINTE2 }); return; }
        tx(ITEMS['koch_' + g].name, 175, 12, { a: 'center', fett: true, c: TINTE }); ctx.drawImage(dingBild('koch_' + g), 157, 25, 36, 36); q.aus.forEach((z, i) => { const id = z === 'fisch' ? roh().find(r => sorteVon(r) === 'fisch') || Object.keys(ITEMS).find(r => ITEMS[r].fach === 'zutaten' && !ITEMS[r].beet) : 'ernte_' + z, x = 175 - q.aus.length * 13 + i * 26; mb(dingBild(id), x + 5, 64); tx(z === 'fisch' ? 'egal' : 'x' + (SP.beutel[id] || 0), x + 13, 81, { a: 'center', g: 6, c: SP.beutel[id] ? '#5a7a3a' : '#b0402e' }); });
        umbruch(q.text, 102, 7).slice(0, 5).forEach((z, i) => tx(z, 124, 91 + i * 9, { g: 7, c: TINTE2 })); tx(amHerd ? topfFuer(g) ? 'A: Zutaten in den Topf' : 'Dafür fehlt noch etwas.' : 'Bisher gekocht: ' + b.buch[g], 175, 141, { a: 'center', g: 6, c: amHerd && topfFuer(g) ? '#5a7a3a' : TINTE2 });
      },
      tipp(px, py) { const c = Math.floor((px - 11) / 25.5), r = Math.floor((py - 25) / 30), n = r * 4 + c; if (px < 114 && c >= 0 && c < 4 && r >= 0 && n < N) { if (n === BUCH.i) return waehle(this); BUCH.i = n; return ton(76, 0.03, 'square', 0.03); } if (px > 116) waehle(this); },
      taste(k) { const v = { left: -1, right: 1, up: -4, down: 4 }[k]; if (v) { BUCH.i = Math.abs(v) === 1 ? (BUCH.i + v + N) % N : BUCH.i + v < 0 ? BUCH.i + 4 * Math.floor((N - 1 - BUCH.i) / 4) : BUCH.i + v >= N ? BUCH.i % 4 : BUCH.i + v; ton(76, 0.03, 'square', 0.03); } else if (k === 'b') this.fertig(null); else if (k === 'a') waehle(this); },
    });
  }
  async function herdTat(x, y) {
    const tat = (W.karte.taten || {})[x + ',' + y], land = HERDE[W.karte.id][2]; if (tat) { const i = await wahl(['Kochen', 'Ansehen', 'Weitergehen'], { x: 142, y: 66, w: 92, zh: 14 }); if (i === 1) return EREIGNIS[tat](x, y); if (i !== 0) return; }
    if (!SP.beutel.kochbuch) { gib('kochbuch', 1); await sag('Ein Topf, ein Löffel und ein Buch voller leerer Seiten. Auf dem Umschlag steht: „Für den Nächsten.“'); await sag('Das bist dann wohl du. Du steckst das Kochbuch ein.'); }
    return kochen(land);
  }

  // ---------- Essen: Wirkung auf eine Kreatur oder das ganze Team, unterwegs und im Kampf ----------
  const voll = (a) => ATTACKEN[a.id] ? ATTACKEN[a.id].einsaetze : 10;
  const loest = (q, k) => !!(q.klar && k.zustand && (q.klar === 1 || q.klar.includes(k.zustand.art)));
  const schmeckt = (q, k) => k.kp > 0 && !!((q.heil && k.kp < maxKP(k)) || loest(q, k) || (q.satt && k.att.some(a => a.e < voll(a))) || (q.lieb && !K && k.vertraut < 255));
  const iss = (q, k) => { if (k.kp <= 0) return; if (q.heil) k.kp = Math.min(maxKP(k), k.kp + q.heil); if (loest(q, k)) k.zustand = null; if (q.satt) for (const a of k.att) a.e = Math.min(voll(a), a.e + q.satt); if (q.lieb) k.vertraut = Math.min(255, k.vertraut + q.lieb); };
  { const alt = hilftNicht; hilftNicht = function (it, k) {
    const q = ESSBAR(it); if (!q || q.weck) return alt(it, k); if (q.duft) return 'Den Duft hebst du besser fürs hohe Gras auf.'; if (q.team) return SP.team.some(t => schmeckt(q, t)) ? '' : 'Alle sind satt und munter.';
    if (k.kp <= 0) return wesenName(k) + ' ist besiegt. Das hilft jetzt nicht.'; if (schmeckt(q, k)) return ''; if (q.lieb) return wesenName(k) + ' vertraut dir schon so sehr, dass es lieber dir ein Stück gibt.';
    if (k.zustand) return ZUSTAND_NAME[k.zustand.art] + '? Dagegen hilft ' + it.name + ' nicht.'; if (it.roh && q.klar) return wesenName(k) + ' fehlt nichts.'; if (it.roh && q.satt) return wesenName(k) + ' hat noch alle Einsätze.'; return wesenName(k) + ' ist satt und munter.';
  }; }
  let kampfSatz = '';                                 // im Kampf meldet das Spiel nur die eine Kreatur, ein Teamgericht sagt dazu, dass alle etwas davon hatten
  { const alt = wendeAn; wendeAn = function (it, k) { const q = ESSBAR(it); if (!q || q.weck) return alt(it, k); if (q.team) { SP.team.forEach(t => iss(q, t)); if (K) kampfSatz = 'Das ganze Team löffelt mit. Allen geht es besser.'; } else iss(q, k); }; }
  { const alt = sag; sag = function (t, ...r) { if (kampfSatz) { if (K && /geht es besser\.$/.test(t)) t = kampfSatz; kampfSatz = ''; } return alt(t, ...r); }; }
  { const alt = setzeWesen; setzeWesen = function () {   // Duftkuchen: seltene Wesen rascheln fuenfmal so oft
    const k = W.karte, w = k.wesen; if (!SP.beete || !(SP.beete.duft > SP.beete.uhr)) return alt(); k.wesen = Object.assign({}, w, { arten: w.arten.map(a => a[4] === 'selten' ? [a[0], a[1], a[2], a[3] * 5, a[4]] : a) }); try { return alt(); } finally { k.wesen = w; }
  }; }
  async function beutelNutzen(id) {                   // im Menue: true, wenn das hier erledigt ist
    const it = ITEMS[id], q = ESSBAR(it), sage = (t) => mitKulisse(maleBeutel, () => sag(t)); if (id === 'kochbuch') { await kochbuch(false); return true; }
    if (it.beet === 'saat') { await sage('Saat gehört in ein Beet. In jedem Dorf steht eins.'); return true; } if (!q) return false;
    if (q.duft) { const b = beetStand(); if (b.duft > b.uhr) { await sage('Es riecht noch vom letzten Kuchen. Der nächste kann warten.'); return true; } if (!(await mitKulisse(maleBeutel, () => frage('Den Duftkuchen auspacken?')))) return true; gib(id, -1); b.duft = b.uhr + q.duft; if (W.karte.wesen) { W.wesen = []; for (let i = 0; i < W.karte.wesen.zahl; i++) setzeWesen(); } ton(72, 0.4, 'sine', 0.08); ton(79, 0.5, 'sine', 0.06); await sage('Du hebst nur das Tuch an. Irgendwo weit weg im Gras hebt jemand Seltenes die Nase.'); return true; }
    if (!SP.team.length) { await sage('Du hast noch niemanden dabei, der mitessen könnte.'); return true; }
    if (q.team) { const g = hilftNicht(it, SP.team[0]); if (g) { await sage(g); return true; } if (!(await mitKulisse(maleBeutel, () => frage(it.name + ' für alle?')))) return true; wendeAn(it); gib(id, -1); ton(72, 0.2, 'triangle', 0.07); ton(76, 0.3, 'triangle', 0.07); await sage('Kurz ist es ganz still. Dann kratzen alle ihren Napf aus.'); return true; }
    for (let n = Math.max(0, SP.team.findIndex(k => !hilftNicht(it, k))); SP.beutel[id];) {
      const o = { titel: it.name + ' (' + SP.beutel[id] + ') für wen?', start: n }; n = await teamListe(o); if (n < 0) break; const k = SP.team[n], amTeam = (t) => mitKulisse(() => maleTeam(o.titel, n, o), () => sag(t)), g = hilftNicht(it, k); if (g) { await amTeam(g); continue; }
      wendeAn(it, k); gib(id, -1); if (!q.lieb) k.vertraut = Math.min(255, k.vertraut + 1); ton(76, 0.2, 'triangle', 0.07); await amTeam(q.weck ? wesenName(k) + ' riecht daran und steht wieder.' : q.lieb ? wesenName(k) + ' kaut sehr lange und sieht dich dabei an.' : wesenName(k) + (it.roh ? ' schmatzt. Schon besser.' : ' leckt den Löffel ab.'));
    } return true;
  }

  // ---------- Beutel: fuenf Faecher als Bilder, lange Faecher lassen sich blaettern ----------
  const FACH_BILD = ['siegel', 'heiltee', 'brief', 'koch_suppe', 'ernte_radieschen'], FACH_X = (n, an) => 88 + n * 22 + (n > an ? 34 : 0), BR = 5, SICHT = (L) => L.length > 6 ? BR : 6, rolle = { ab: 0 };
  const fachBei = (px, py) => { if (py < 2 || py > 22) return -1; const an = BEUTEL_PLATZ.fach; for (let n = 0; n < FAECHER.length; n++) if (px >= FACH_X(n, an) - 1 && px < FACH_X(n, an) + (n === an ? 55 : 21)) return n; return -1; };
  maleBeutel = function () {
    const B = BEUTEL_PLATZ, L = beutelInhalt(B.fach), id = L[B.i]; mb(lederGrund(['#3a2014', '#52301e', '#6a4028', '#825234'], 2), 0, 0); mb(symbolBild('beutel'), 8, 5); mt(SP.geld + ' M', 80, 14, { a: 'right', c: '#ffe08a' });
    FAECHER.forEach((f, n) => { const an = n === B.fach, x = FACH_X(n, B.fach); mb(holzTafel(an ? 108 : 40, 32, an, n), x, 4); ctx.drawImage(dingBild(FACH_BILD[n] || 'leer'), x + 3, 5, 14, 14); if (an) mt(f[1], x + 35.5, 8, { a: 'center', g: breite(f[1], 7) > 34 ? 6 : 7, c: '#fff6d8' }); });
    mb(pergament(292, 262, 41), 88, 23); mb(pergament(156, 238, 42), 6, 35); if (!id) { umbruch(B.fach === 3 ? 'Noch nichts gekocht. In jedem Rasthaus steht ein Kessel.' : B.fach === 4 ? 'Keine Zutaten. In jedem Dorf steht ein Beet.' : 'In diesem Fach ist nichts.', 120, 7).forEach((z, q) => tx(z, 161, 76 + q * 10, { a: 'center', g: 7, c: TINTE2 })); return; }
    ctx.fillStyle = 'rgba(150,100,50,0.18)'; ctx.fillRect(22, 42, 46, 42); ctx.drawImage(dingBild(id), 29, 47, 32, 32); goldRahmen(21, 41, 48, 44); const nm = ITEMS[id].name; tx(nm, 45, 88, { a: 'center', fett: true, c: TINTE, g: breite(nm, 8) > 72 ? breite(nm, 7) > 72 ? 6 : 7 : 8 }); umbruch(ITEMS[id].text, 66, 7).slice(0, 5).forEach((z, q) => tx(z, 12, 101 + q * 9.5, { g: 7, c: TINTE2 }));
    const s = SICHT(L); rolle.ab = Math.max(0, Math.min(Math.max(0, L.length - s), B.i < rolle.ab ? B.i : B.i >= rolle.ab + s ? B.i - s + 1 : rolle.ab));
    L.slice(rolle.ab, rolle.ab + s).forEach((q, n) => { const y = 28 + n * 20, an = n + rolle.ab === B.i; if (an) { ctx.fillStyle = 'rgba(216,150,60,0.4)'; ctx.fillRect(93, y, 136, 19); } mb(dingBild(q), 96, y + 1.5); tx(ITEMS[q].name, 117, y + 5, { c: TINTE, fett: an }); tx('x' + SP.beutel[q], 225, y + 5, { a: 'right', g: 7, c: TINTE2 }); if (n) strich(94, y - 0.5, 134); }); if (L.length > 6) maleRolle(88, 131, 146, rolle.ab, L.length, BR);
  };
  function beutelBlatt() {
    const B = BEUTEL_PLATZ, Z = FAECHER.length, fach = (n) => { B.fach = (n + Z) % Z; B.i = 0; rolle.ab = 0; klick(); }; B.i = Math.max(0, Math.min(B.i, beutelInhalt(B.fach).length - 1));
    return fenster({
      merk: 'beutel', zeiger() { return B.i; }, zeichne: maleBeutel,
      tipp(px, py) { const n = fachBei(px, py); if (n >= 0) return fach(n); const L = beutelInhalt(B.fach), s = SICHT(L); if (L.length > 6) { const r = rollTipp(px, py, 88, 131, 146); if (r) { B.i = Math.max(0, Math.min(L.length - 1, B.i + r * BR)); return ton(76, 0.03, 'square', 0.03); } } const q = Math.floor((py - 28) / 20) + rolle.ab; if (px < 90 || py < 28 || q >= Math.min(L.length, rolle.ab + s)) return; if (q !== B.i) { B.i = q; return ton(76, 0.03, 'square', 0.03); } klick(); this.fertig(L[q]); },
      taste(k) { const L = beutelInhalt(B.fach), z = L.length; if (k === 'left') fach(B.fach - 1); else if (k === 'right') fach(B.fach + 1); else if (k === 'b') this.fertig(null); else if (!z) return; else if (k === 'up') { B.i = (B.i + z - 1) % z; ton(76, 0.03, 'square', 0.03); } else if (k === 'down') { B.i = (B.i + 1) % z; ton(76, 0.03, 'square', 0.03); } else if (k === 'a') { klick(); this.fertig(L[B.i]); } },
    });
  }
  beutelSeite = async function () { for (; ;) { const id = await beutelBlatt(); if (!id || K) return id; if (!(await beutelNutzen(id))) return id; } };
  { const alt = kampfBeutel; kampfBeutel = async function (wild) {   // wie im Bestand, dazu Gerichte und rohe Beeren: fuer alle ohne Nachfrage, fuer eine Kreatur mit Auswahl
    for (; ;) {
      const id = await beutelSeite(); if (!id) return null; const it = ITEMS[id], q = ESSBAR(it), sage = (t) => mitKulisse(maleBeutel, () => sag(t));
      if (!q) { const s = beutelSeite; let einmal = 1; beutelSeite = async () => einmal ? (einmal = 0, id) : null; let r; try { r = await alt(wild); } finally { beutelSeite = s; } if (r) return r; continue; }
      if (q.duft || (q.lieb && !q.heil)) { await sage('Dafür ist gerade zu viel los.'); continue; }
      if (q.team) { const g = hilftNicht(it, K.ich.k); if (g) { await sage(g); continue; } return { art: 'mittel', id, k: K.ich.k }; }
      const titel = it.name + ' für wen?', n = await teamListe({ titel, start: Math.max(0, SP.team.indexOf(K.ich.k)) }); if (n < 0) continue; const k = SP.team[n], g = hilftNicht(it, k); if (g) { await mitKulisse(() => maleTeam(titel, n), () => sag(g)); continue; } return { art: 'mittel', id, k };
    }
  }; }

  // ---------- Saat beim Kraemer: ein Punkt mehr in seiner Auswahl ----------
  const LADEN_LAND = { l: 'gruen', b: 'gruen', s: 'moor', t: 'stufen', g: 'stufen', p: 'tief', f: 'kueste', gw: 'heide', sw: 'heide', dd: 'frost', hh: 'frost', sb: 'sand', tt: 'sand', hg: 'asche', rh: 'asche' };
  const ladenSaat = () => { const id = W.karte.id, land = beetLand(id) || LADEN_LAND[id.split('_').pop()] || 'gruen'; return S_NAMEN.filter(s => SORTEN[s].saatPreis && (SORTEN[s].heim === land || s === 'radieschen' || s === 'minze')).sort((a, b) => (SORTEN[b].heim === land) - (SORTEN[a].heim === land)).map(s => 'saat_' + s); };
  let beimKraemer = 0;
  { const alt = EREIGNIS.kraemer; EREIGNIS.kraemer = async function (f) { beimKraemer++; try { return await alt(f); } finally { beimKraemer--; verkauft = 0; } }; }
  { const alt = handel; handel = function (waren, ...r) { return alt(/^kraemer_/.test(W.karte.id) && !beimKraemer ? waren.concat(ladenSaat().filter(s => !waren.includes(s))) : waren, ...r); }; }     // die Kraemer der vier spaeten Laender haben keine Auswahl davor, da liegt die Saat bei den Waren
  { const alt = wahl; wahl = async function (opts, o) {
    if (!beimKraemer || opts.length !== 3 || opts[0] !== 'Kaufen' || opts[1] !== 'Verkaufen') return alt(opts, o);
    for (let i = (o || {}).start || 0; ;) { i = await alt(['Kaufen', 'Verkaufen', 'Saatgut', opts[2]], Object.assign({}, o, { y: 54, start: i, titel: 'Geld: ' + SP.geld + ' M' })); verkauft = i === 1 ? 1 : 0; if (i !== 2) return i === 3 ? 2 : i; await handel(ladenSaat(), 'Krämer', 'Saatgut wächst von allein. Die Preise auch, darum lieber gleich.', 'Möge es sprießen.'); }
  }; }

  // ---------- Wer einen einfuehrt: die Gaertnerin an den Wurzeln in Wurzelheim ----------
  { const g = KARTEN.wurzelheim.figuren.find(f => f.id === 'd:Gärtnerin an den Wurzeln'); if (g) { g.alt = g.text; g.fn = 'beetGaertnerin'; } }
  const hatSaat = () => S_NAMEN.some(s => SP.beutel['saat_' + s]);      // ohne jede Saat ist die Gaertnerin immer draussen, damit man nie festsitzt
  { const alt = istGeber; istGeber = function (ort, id) { return (ort === 'wurzelheim' && id === 'd:Gärtnerin an den Wurzeln' && !!fl('starter') && (!fl('beet_start') || !hatSaat())) || alt(ort, id); }; }
  { const alt = zeichenVon; zeichenVon = function (f) { return f.fn === 'beetGaertnerin' ? fl('starter') && !fl('beet_start') ? '?' : '' : alt(f); }; }
  const GARTENREDE = ['Gießen heißt nicht ertränken. Das habe ich dem Regen auch schon gesagt.', 'Hier wird nichts faul, nur weil du unterwegs bist. Beeren sind geduldig. Bloß meine Kürbisse nicht.', 'Jede Beere hat ein Land, in dem sie zu Hause ist. Da wächst sie schneller. Mir geht es genauso, siehst du ja.', 'Mimbeeren, Lumbeeren, Glimbeeren und Gambeeren kommen nach der Ernte wieder. Die anderen musst du neu säen. Die sind dann beleidigt.', 'Ich rede mit den Rubibeeren. Sie antworten nicht. Aber sie werden rot.', 'Der Krämer verkauft Saat. Ich verschenke sie. Deshalb hat er ein Dach und ich eine Wurzel.', 'Roh hilft jede Beere gegen etwas anderes. Welche wogegen, steht im Beutel. Oder du probierst. Ich habe probiert.'];
  EREIGNIS.beetGaertnerin = async function (f) {      // f.alt ist ihr alter Text. Hat die Geschichte ihr einen neuen gegeben (DORF_SATZ), sagt sie den zuerst und danach reihum mit
    const N = 'Gärtnerin', neu = f.alt && f.text !== f.alt ? f.text : null; if (!fl('starter')) return rede(f.text, N); const b = beetStand();
    if (!fl('beet_start')) {
      SP.flags.beet_start = 1; if (neu) b.satz = SP.flags.dorf; await rede([].concat(f.text, 'Die Beete hier gehören übrigens allen. Das hat nur leider jeder vergessen. Ich dachte zuerst auch, es wären sehr kleine Zäune.', 'In jedem Dorf steht so eins. Saat hinein, ein Schluck Wasser, den Rest machen die Beeren. Sie wollen sowieso nicht, dass man zusieht.'), N);
      gib('saat_radieschen', 3); gib('saat_minze', 2); for (const t of [72, 76, 79]) { ton(t, 0.14, 'triangle', 0.07); await pause(6); } await sag('Du bekommst 3 Rubisaat und 2 Mimsaat.'); return rede('Die Beeren kannst du roh verfüttern. Aber im Rasthaus steht ein Kessel. Der langweilt sich so laut, dass er pfeift.', N);
    }
    if (!hatSaat() && !(b.gabe > b.uhr)) { b.gabe = b.uhr + TAG; gib('saat_radieschen', 2); await rede('Keine Saat mehr? Hier. Die habe ich in der Schürze gefunden. In der Schürze findet man immer welche.', N); return kurzmeldung('2 Rubisaat bekommen.'); }
    if (neu && b.satz !== SP.flags.dorf) { b.satz = SP.flags.dorf; return rede(neu, N); } const R = neu ? GARTENREDE.concat([neu]) : GARTENREDE;
    b.rede = ((b.rede === undefined ? -1 : b.rede) + 1) % R.length; return rede(R[b.rede], N);
  };

  // ---------- Zwei Aufgaben: das Suppenrezept in Lianenfurt, die Nixbeere im Pilzgarten ----------
  AUFGABEN.push(
    { id: 'suppe', name: 'Die dritte Zutat', geber: ['lianenfurt', 'd:Koch vor dem Rasthaus'], ab: () => fl('boKampf'), ort: () => 'rasthaus_l',
      start: ['Eine Dame mit sehr viel Papier wollte neulich mein Suppenrezept abschreiben. Da habe ich gemerkt: Mir fehlt die dritte Zutat.', 'Seit zwanzig Jahren koche ich Ohrensuppe. Rubibeere, Lumbeere und dann? Weg. Wie ausgelöscht.', 'Am Kessel im Rasthaus darfst du alles ausprobieren. Drüben im Beet wächst das meiste schon. Bring mir eine, die richtig schmeckt!'],
      text: () => SP.beutel.koch_suppe ? 'Die Ohrensuppe ist fertig. Bring sie dem Koch vor dem Rasthaus in Lianenfurt.' : 'Koch am Kessel im Rasthaus Ohrensuppe aus Rubibeere, Lumbeere und einer dritten Beere. Sie wächst im Grünwirr.', fertig: () => SP.beutel.koch_suppe > 0,
      ende: ['Rubibeere. Lumbeere. Und ganz hinten, warte... Mimbeere.', 'Mimbeere! Die nehme ich doch, DAMIT ich nichts vergesse.', 'Ich schreibe es sofort auf. Zweimal. Ein Zettel ist für die Dame, falls ihr euch trefft.'], geld: 300, lohn: [['kraeutersud', 2], ['saat_minze', 2]],
      danach: ['Das Rezept hängt jetzt über dem Herd, neben dem Bett und in meinem Hut.', 'Den Hut habe ich gestern gesucht. Aber ich wusste noch, was drinsteht.'] },
    { id: 'kraut', name: 'Die Nixbeere', geber: ['pilzgarten', 'g:pilzgartenκ'], ab: () => true, ort: () => 'pilzgarten',
      start: ['Beim Umgraben habe ich ein Tütchen gefunden. Vorn war einmal ein Name drauf. Jetzt ist da nur noch vorn.', 'Nixbeere, sage ich, weil nichts draufsteht. Sie keimt, schaut sich um und macht wieder zu. Ich glaube, sie wartet darauf, dass einer sie richtig ruft.', 'Mir fällt nichts Besseres ein. Ich heiße selber Hut. Nimm die Saat mit, egal in welches Beet. Und wenn die Knospe dich ansieht, sag ihr, wie sie heißt.'],
      text: () => SP.beete && SP.beete.name ? (SP.beutel.ernte_ohne ? 'Zeig Gärtner Hut im Pilzgarten, was aus der Saat geworden ist: ' + SP.beete.name + '.' : 'Ernte ' + SP.beete.name + ' und bring Gärtner Hut im Pilzgarten eine davon.') : 'Säe die Nixsaat in irgendein Beet, gieße sie, und gib der Knospe einen Namen.', fertig: () => !!(SP.beete && SP.beete.name) && SP.beutel.ernte_ohne > 0,
      get ende() { const n = krautName(); return ['Blau! Sie ist blau! Und wie heißt sie?', '„' + n + '“. Warte, das sage ich noch einmal: „' + n + '“. Sie dreht sich um. Sie weiß, dass sie gemeint ist.', 'Ich habe es gleich den Pilzen erzählt. Unter der Erde hängen die alle zusammen. So schnell geht der Name jetzt nicht mehr verloren.']; }, geld: 900, lohn: [['saat_ohne', 2], ['lichtsplitter', 1]],
      danach: () => ['Jeden Abend sage ich beim Gießen einmal „' + krautName() + '“. Sie nickt.', 'Meine Frau meint, das macht das Wasser. Das Wasser sagt aber nichts.'] },
  );
  { const alt = EREIGNIS.aufgabe; EREIGNIS.aufgabe = async function (f) {
    const st = (id) => SP.flags['q_' + id] || 0, vor = [st('suppe'), st('kraut')]; await alt(f);
    if (vor[0] !== 2 && st('suppe') === 2) gib('koch_suppe', -1);
    if (!vor[1] && st('kraut') === 1) { gib('saat_ohne', 2); await sag('Du bekommst zwei Körner. Sie sind sehr leicht und ein bisschen ratlos.'); }
    if (vor[1] !== 2 && st('kraut') === 2) { gib('ernte_ohne', -1); const b = beetStand(), p = plaetze('pilzgarten').find(q => q.n === 0 && !platz(q)); if (p) b.p[p.key] = { s: 'ohne', w: 1, t: b.uhr, n: 0, g: 0, r: 0 }; }
  }; }
  Object.assign(BEET, { SORTEN, GERICHTE, ORTE, HERDE, pflanzenBild, beetBild, herdBild, LANDART, stand: beetStand, plaetze, platz, wuchs, stufe, kochen, kochbuch, gerichteDa });
}
