'use strict';
// ===================================================================
// NACHHALL  -  Beete, Ernte und Kochen (Beschreibung in docs/nebenbei.md)
// Beete in jedem Dorf und jeder Stadt, zwoelf Sorten in vier Wachstumsstufen, Kessel in den Rasthaeusern,
// sechzehn Gerichte, ein Kochbuch, zwei Aufgaben. Spielstand: SP.beete (fehlt er, gelten die Vorgaben aus beetStand).
// Alles haengt sich von aussen an: betreten, frei, ansprechen, weltSchritt, setzeWesen, wahl, Beutel.
// ===================================================================
const BEET = {};                                      // was andere Dateien und die Pruefung brauchen
{
  // ---------- Sorten: dauer in Sekunden ohne Giessen, menge je Ernte, treu = waechst nach der Ernte noch so oft nach, heim = Land, in dem es schneller geht ----------
  const SORTEN = {
    radieschen: { name: 'Rufradieschen', saat: 'Radieschensaat', dauer: 900, menge: 3, heim: 'gruen', saatPreis: 40, preis: 14, text: 'Wird erst rot, wenn man es ruft. Vorher tut es wie ein Kiesel.' },
    minze: { name: 'Merkminze', saat: 'Minzsaat', dauer: 1200, menge: 3, treu: 2, heim: 'gruen', saatPreis: 60, preis: 14, text: 'Ein Blatt gekaut, und man weiß wieder, warum man in die Küche gegangen ist.' },
    bohne: { name: 'Lauschbohne', saat: 'Bohnensaat', dauer: 1500, menge: 3, treu: 2, heim: 'moor', saatPreis: 80, preis: 18, text: 'Hängt still in der Schote und hört zu. Erzähl ihr ruhig etwas. Sie sagt es nur dem Topf.' },
    kohl: { name: 'Wolkenkohl', saat: 'Kohlsaat', dauer: 2400, menge: 2, heim: 'stufen', saatPreis: 120, preis: 44, text: 'Innen Kohl, außen Wetter. Man erntet ihn am besten mit Schnur.' },
    pilz: { name: 'Glimmpilz', saat: 'Pilzbrut', dauer: 1800, menge: 3, treu: 2, heim: 'tief', saatPreis: 90, preis: 22, text: 'Leuchtet im Dunkeln. Im Bauch auch, aber da sieht es keiner.' },
    salat: { name: 'Windsalat', saat: 'Salatsaat', dauer: 1200, menge: 3, heim: 'kueste', saatPreis: 60, preis: 16, text: 'Alle Blätter zeigen dahin, wo der Wind hinwollte.' },
    kuerbis: { name: 'Brummkürbis', saat: 'Kürbiskerne', dauer: 3000, menge: 2, heim: 'heide', saatPreis: 140, preis: 56, text: 'Brummt, sobald er reif ist. Unreife üben noch.' },
    moehre: { name: 'Frostmöhre', saat: 'Möhrensaat', dauer: 1800, menge: 3, heim: 'frost', saatPreis: 80, preis: 22, text: 'Hat den ganzen Winter gefroren und ist davon süß geworden. Das klappt nicht bei jedem.' },
    kamille: { name: 'Gähnkamille', saat: 'Kamillensaat', dauer: 1800, menge: 3, treu: 2, heim: 'frost', saatPreis: 90, preis: 22, text: 'Zuerst gähnt sie. Dann du. Dann die ganze Straße.' },
    melone: { name: 'Schattenmelone', saat: 'Melonenkerne', dauer: 3000, menge: 2, heim: 'sand', saatPreis: 140, preis: 56, text: 'Wächst nur im Schatten. Den bringt sie selbst mit.' },
    tomate: { name: 'Gluttomate', saat: 'Tomatensaat', dauer: 2400, menge: 3, heim: 'asche', saatPreis: 120, preis: 32, text: 'Von innen warm. Wer drei davon trägt, braucht keine Jacke.' },
    ohne: { name: 'Kraut ohne Namen', saat: 'Saat ohne Namen', dauer: 1500, menge: 2, heim: '', saatPreis: 0, preis: 0, text: 'Es hat einmal anders geheißen. Es wartet, dass jemand etwas vorschlägt.' },
  };
  const S_NAMEN = Object.keys(SORTEN), NASS = 900, TAG = 2400;

  // ---------- Gerichte: rezept aus Sortennamen, 'fisch' steht fuer irgendeine Zutat aus dem Wasser. koch = Wirkung ----------
  const GERICHTE = {
    brot: { name: 'Radieschenbrot', aus: ['radieschen', 'radieschen'], koch: { heil: 30 }, text: 'Stellt 30 KP her. Knackt so laut, dass sogar der Gegner kurz hinsieht.', tipp: 'Zweimal rot, einmal Brot.' },
    minztee: { name: 'Merkminztee', aus: ['minze', 'minze'], koch: { heil: 20, klar: 1 }, text: 'Löst einen Zustand und stellt 20 KP her. Wer vergiftet war, vergisst es wieder.', tipp: 'Zwei Handvoll gegen das Vergessen.' },
    suppe: { name: 'Suppe mit Ohren', aus: ['bohne', 'minze', 'radieschen'], koch: { heil: 35, team: 1 }, text: 'Stellt dem ganzen Team 35 KP her. Beim Essen redet man automatisch leiser.', tipp: 'Rot, still und eine Zutat, die man sonst immer vergisst.' },
    mus: { name: 'Bohnenmus', aus: ['bohne', 'bohne'], koch: { satt: 5 }, text: 'Jede Attacke bekommt 5 Einsätze zurück. Nach dem zweiten Löffel fällt einem alles wieder ein.', tipp: 'Zwei, die gut zuhören, püriert.' },
    kloss: { name: 'Wolkenkloß', aus: ['kohl', 'kohl', 'radieschen'], koch: { heil: 110 }, text: 'Stellt 110 KP her. Vor dem Essen am Teller festbinden.', tipp: 'Doppelt Wetter und etwas Rotes, das es am Boden hält.' },
    pfanne: { name: 'Glimmpfanne', aus: ['minze', 'pilz', 'pilz'], koch: { satt: 99 }, text: 'Alle Attacken einer Kreatur sind wieder ganz aufgefüllt. Macht außerdem das Licht im Zelt überflüssig.', tipp: 'Zwei Lichter und ein Blatt dagegen, dass man sie anlässt.' },
    wickel: { name: 'Windwickel', aus: ['bohne', 'moehre', 'salat'], koch: { heil: 80, klar: 1 }, text: 'Löst einen Zustand und stellt 80 KP her. Rollt sich bei Westwind von selbst.', tipp: 'Etwas Süßes und etwas Stilles, eingerollt in den Wind.' },
    brumm: { name: 'Brummsuppe', aus: ['kuerbis', 'moehre'], koch: { heil: 70, team: 1 }, text: 'Stellt dem ganzen Team 70 KP her. Der Topf summt dazu. Meistens Bass.', tipp: 'Einer brummt, eine friert.' },
    weck: { name: 'Weckbrühe', aus: ['minze', 'radieschen', 'tomate'], koch: { weck: 1 }, text: 'Bringt eine besiegte Kreatur mit halber KP zurück. Man muss sie nicht trinken. Riechen genügt.', tipp: 'Glut, Rot und ein Blatt. Das hört man noch zwei Zimmer weiter.' },
    gaehn: { name: 'Gähntee', aus: ['kamille', 'minze'], koch: { klar: 1, team: 1 }, text: 'Löst beim ganzen Team alle Zustände. Bitte vor dem Kampf einmal kräftig strecken.', tipp: 'Das eine macht müde, das andere merkt es sich.' },
    duft: { name: 'Duftkuchen', aus: ['kamille', 'kuerbis'], koch: { duft: 600 }, text: 'Zehn Minuten lang rascheln seltene Wesen viel öfter im Gras. Den Kuchen selbst bekommt niemand ab.', tipp: 'Ein Gähnen, das nach Kuchen riecht. Kürbiskuchen.' },
    happen: { name: 'Lieblingshappen', aus: ['melone', 'moehre'], koch: { lieb: 20 }, text: 'Hebt das Vertrauen einer Kreatur kräftig. Sie bricht dir ein Stück ab. Das kleinere.', tipp: 'Süß aus dem Schnee, süß aus dem Sand.' },
    eintopf: { name: 'Gluteintopf', aus: ['bohne', 'kohl', 'tomate'], koch: { heil: 120, team: 1 }, text: 'Stellt dem ganzen Team 120 KP her. Bleibt warm, bis jemand „Danke“ sagt.', tipp: 'Feuer unten, Wetter oben, und in der Mitte hört jemand zu.' },
    fest: { name: 'Festmahl für sechs', aus: ['kuerbis', 'melone', 'tomate'], koch: { heil: 60, lieb: 8, satt: 3, team: 1 }, text: 'Für das ganze Team: 60 KP, je 3 Einsätze und etwas mehr Vertrauen. Reicht genau. Es bleibt immer ein Stück übrig.', tipp: 'Die drei Größten vom Markt, alle auf einmal.' },
    fisch: { name: 'Fischsuppe', aus: ['fisch', 'tomate'], koch: { heil: 160 }, text: 'Stellt 160 KP her. Der Fisch wurde vorher gefragt. Er hat nicht widersprochen.', tipp: 'Etwas Nasses, etwas Warmes.' },
    kuchen: { name: 'Kuchen mit Namen', aus: ['kuerbis', 'minze', 'ohne'], koch: { heil: 999, klar: 1, satt: 99, team: 1 }, text: 'Das ganze Team ist wieder gesund und munter, mit allen Einsätzen. Beim ersten Bissen denkt jeder an jemanden.', tipp: 'Backe etwas, dem du selbst einen Namen gegeben hast. Mit dem Größten vom Feld und dem Blatt fürs Gedächtnis.' },
  };
  const REST = { name: 'Etwas mit Löffel', koch: { heil: 25 }, text: 'Stellt 25 KP her. Niemand weiß, was es ist. Es weiß es selbst nicht.' };
  const MIT_FISCH = () => Object.values(ITEMS).some(it => it.fach === 'zutaten' && !it.beet);       // Zutaten aus dem Wasser legt js/08l_angeln.js an
  const G_NAMEN = Object.keys(GERICHTE), gerichteDa = () => G_NAMEN.filter(g => g !== 'fisch' || MIT_FISCH());

  // ---------- Dinge im Beutel ----------
  for (const s of S_NAMEN) {
    const q = SORTEN[s]; ITEMS['saat_' + s] = { name: q.saat, fach: 'zutaten', preis: q.saatPreis, beet: 'saat', sorte: s, text: s === 'ohne' ? 'Ein Tütchen ohne Aufschrift. Es raschelt, wenn man laut nachdenkt.' : 'Für ein Beet. In etwa ' + Math.round(q.dauer / 60) + ' Minuten steht da ' + q.name + '.' };
    ITEMS['ernte_' + s] = { name: q.name, fach: 'zutaten', preis: q.preis, beet: 'ernte', sorte: s, text: q.text };
  }
  const krautName = () => (SP && SP.beete && SP.beete.name) || SORTEN.ohne.name;
  Object.defineProperty(ITEMS.ernte_ohne, 'name', { enumerable: true, configurable: true, get: krautName });
  Object.defineProperty(ITEMS.ernte_ohne, 'text', { enumerable: true, configurable: true, get: () => SP && SP.beete && SP.beete.name ? 'Den Namen hast du ihm gegeben. Es hält sich seitdem sehr gerade.' : SORTEN.ohne.text });
  Object.defineProperty(ITEMS.saat_ohne, 'name', { enumerable: true, configurable: true, get: () => SP && SP.beete && SP.beete.name ? 'Saat ' + SP.beete.name : SORTEN.ohne.saat });
  const wert = (aus) => aus.reduce((s, z) => s + (z === 'fisch' ? 30 : SORTEN[z].preis), 0);
  for (const g of G_NAMEN) { const q = GERICHTE[g]; q.id = g; q.aus.sort(); ITEMS['koch_' + g] = { name: q.name, fach: 'kueche', preis: q.aus.includes('ohne') ? 0 : wert(q.aus), koch: q.koch, text: q.text }; if (q.koch.weck) ITEMS['koch_' + g].weck = true; }
  ITEMS.koch_rest = { name: REST.name, fach: 'kueche', preis: 0, koch: REST.koch, text: REST.text };
  ITEMS.kochbuch = { name: 'Kochbuch', fach: 'besonderes', preis: 0, text: 'Vorn steht „Rezepte“. Danach kommt erst einmal lange nichts. Das liegt an dir.' };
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
    wurzelheim: ['gruen', [2, 12, 3, 'gruen', ['radieschen', 'minze']], [21, 12, 3, 'gruen', ['minze']]],
    lianenfurt: ['gruen', [10, 7, 3, 'gruen', ['bohne', 'radieschen']]],
    blaetterdach: ['gruen', [14, 12, 3, 'ast', ['minze', 'bohne']], [8, 12, 2, 'ast', ['radieschen']]],
    stelzenried: ['moor', [10, 7, 3, 'moor', ['bohne', 'minze']], [23, 13, 2, 'moor', ['bohne']]],
    altried: ['moor', [14, 11, 2, 'moor', ['bohne']]],
    terrassen: ['stufen', [19, 15, 3, 'stufen', ['kohl', 'bohne']], [12, 9, 3, 'stufen', ['kohl']]],
    gipfel: ['stufen', [17, 20, 3, 'stufen', ['kohl', 'radieschen']], [11, 20, 3, 'stufen', ['kohl']]],
    pilzgarten: ['tief', [27, 12, 3, 'tief', ['pilz', 'minze']], [24, 21, 3, 'tief', ['pilz']]],
    fundhafen: ['kueste', [19, 21, 3, 'kueste', ['salat', 'bohne']], [9, 9, 3, 'kueste', ['salat']]],
    strohweiler: ['heide', [4, 10, 3, 'heide', ['kuerbis', 'radieschen']], [18, 21, 3, 'heide', ['kuerbis']]],
    grosswinden: ['heide', [46, 25, 2, 'heide', ['kuerbis', 'salat']], [3, 37, 3, 'heide', ['kuerbis']]],
    daunendorf: ['frost', [14, 4, 3, 'frost', ['kamille', 'moehre']], [31, 7, 3, 'frost', ['kamille']]],
    hohenfrost: ['frost', [46, 12, 3, 'frost', ['moehre', 'kamille']], [42, 33, 3, 'frost', ['moehre']]],
    siebenbrunn: ['sand', [26, 17, 3, 'sand', ['melone', 'minze']], [35, 11, 3, 'sand', ['melone']]],
    tausendtor: ['sand', [39, 26, 3, 'sand', ['melone', 'tomate']], [29, 39, 3, 'sand', ['melone']]],
    russheim: ['asche', [2, 17, 3, 'asche', ['tomate', 'radieschen']], [30, 21, 3, 'asche', ['tomate']]],
    hammerglut: ['asche', [7, 21, 2, 'asche', ['tomate', 'bohne']], [13, 27, 3, 'asche', ['tomate']]],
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
    stein: T_('#5a5468', '#74708a', '#928ea4', '#b0acba', '#ccc8ce', '#e8e6e4'), warm: T_('#6e5648', '#8c705a', '#aa8c70', '#c6aa8a', '#dec6a4', '#f2e2c4'), basalt: T_('#40384a', '#544a5c', '#6a5e70', '#827688', '#9c90a0', '#bab0bc'), moos: T_('#2a4a34', '#3a643c', '#528246', '#74a254', '#9cc26c', '#c8e294'), ziegel: T_('#8a4030', '#ac583c', '#cc744c', '#e49464', '#f4b484', '#ffd8b0'), tuerkis: T_('#126a74', '#1c8c94', '#30b0b0', '#5cd0c8', '#98eadc', '#dcfcf4'), messing: T_('#7a5020', '#9c6c28', '#c08c38', '#dcac50', '#f0cc78', '#fff0b4'), stroh: T_('#8a6428', '#ac8234', '#cca044', '#e4be5c', '#f4d880', '#fff0b8'), moor: T_('#3c3236', '#504246', '#665454', '#806a62', '#9c8674', '#b8a48c'),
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
  const MAL_PFLANZE = {
    radieschen(m, n) {
      if (n === 1) return keim(m, F.hell); const l = [0, 0, 13, 18, 18][n], W = n === 2 ? [118, 62, 90] : [142, 38, 118, 62, 92];
      if (n === 4) for (const [x, y, r] of [[-8, 0, 4.6], [8, 1, 4.6], [0, 2, 5.6]]) kug(m, GX + x, GY + y - 2, r, r + 0.6, F.rot, { fn: (a, b, v) => b > 0.62 ? [F.weiss, v + 0.35] : v });
      W.forEach((w, i) => blatt(m, GX + (n === 4 ? [-7, 7, -2, 3, 0][i] : (i - 2) * 1.2), GY - (n === 4 ? 6 : 1), w, l * (w === 92 ? 1.08 : 1), n === 2 ? 3 : 4.4, i % 2 ? F.gras : F.hell, { bieg: w > 90 ? 34 : -34, kraus: 0.16, form: 1.3 }));
      if (n === 3) for (const x of [-5, 5]) kug(m, GX + x, GY - 1, 3, 2.6, F.rosa);
    },
    minze(m, n) {
      if (n === 1) return keim(m, F.blau); const T = n === 2 ? [[0, 14]] : n === 3 ? [[-7, 20], [7, 18], [0, 26]] : [[-10, 25], [10, 23], [-4, 31], [5, 33], [0, 27]];
      for (const [x, h] of T) { halm(m, F.moos, [[GX + x * 0.4, GY], [GX + x * 0.8, GY - h * 0.6], [GX + x, GY - h]], 2); for (let q = 0; q < h / 6; q++) { const y = GY - 5 - q * 6, k = GX + x * (0.4 + 0.6 * (GY - y) / h), g = 7.5 - q * 0.7; blatt(m, k, y, 162, g, 2.7, F.blau, { bieg: 40, kraus: 0.12 }); blatt(m, k, y, 18, g, 2.7, F.blau, { bieg: -40, kraus: 0.12, v: -0.04 }); } blatt(m, GX + x, GY - h + 1, 100, 5, 2, F.hell);
        if (n === 4) for (let q = 0; q < 4; q++) { kug(m, GX + x + (q % 2 ? 1.4 : -1.4), GY - h - 1 - q * 2.2, 2.3 - q * 0.3, 1.9, F.lila, { v: 0.72 }); } }
    },
    bohne(m, n) {
      if (n === 1) return keim(m, F.gras); ranke(m, n === 2 ? 24 : 44); const hoch = [0, 0, 16, 38, 46][n], P = []; for (let q = 0; q <= 26; q++) { const t = q / 26 * hoch; P.push([GX + Math.sin(t / 5.4) * (10 - t * 0.17), GY - t]); } halm(m, F.gras, P, 2);
      for (let q = 3; q < 26; q += n === 2 ? 5 : 3) { const [x, y] = P[q], r = x > GX; blatt(m, x, y, r ? 25 : 155, 8.5, 3.6, q % 2 ? F.gras : F.hell, { bieg: r ? -50 : 50, form: 0.65 }); }
      if (n === 3) for (const [x, y] of [[-8, 15], [8, 22], [-5, 33]]) { kug(m, GX + x, GY - y, 2.6, 2.4, F.rosa, { v: 0.75 }); m.px(GX + x, GY - y, '#fff6c0'); }
      if (n === 4) for (const [x, y, s] of [[-13, 21, -1], [12, 27, 1], [-10, 37, -1], [9, 13, 1]]) { for (let q = 0; q < 4; q++) kug(m, GX + x + s * Math.sin(q * 0.9) * 1.8, GY - y + q * 3.3, 3, 2.7, F.hell, { v: 0.62 - q * 0.03 }); halm(m, F.gras, [[GX + x * 0.8, GY - y - 5], [GX + x, GY - y - 2]], 1); }
    },
    kohl(m, n) {
      if (n === 1) return keim(m, F.blau); const k = [0, 0, 0.6, 0.95, 1][n]; for (const [w, l] of [[168, 17], [12, 17], [140, 15], [40, 15]]) blatt(m, GX, GY - 1, w, l * k, 6 * k, F.blau, { bieg: w > 90 ? 26 : -26, kraus: 0.1, form: 0.62 });
      if (n === 2) kug(m, GX, GY - 5, 4.5, 4, F.hell); if (n === 3) { kug(m, GX, GY - 8, 9, 8, F.blau, { v: 0.72 }); blatt(m, GX - 1, GY - 1, 100, 13, 6, F.hell, { form: 0.7 }); }
      if (n === 4) { for (const x of [-7, 0, 7]) halm(m, F.stroh, bogen(GX + x * 0.5, GY - 6, GX + x, GY - 25, 0, 4), 1); const w = (x, y, r, v) => kug(m, GX + x, GY - y, r, r * 0.86, F.weiss, { v, matt: 1 }); w(-10, 31, 7, 0.72); w(11, 32, 7, 0.62); w(0, 30, 9, 0.7); w(-5, 39, 8, 0.86); w(6, 38, 7.5, 0.8); for (const [a, b, c, d] of [[-7, 30, -2, 36], [4, 28, 7, 36], [-1, 26, 1, 32]]) halm(m, F.eis, bogen(GX + a, GY - b, GX + c, GY - d, 2, 5), 1); blatt(m, GX - 7, GY - 25, 200, 7, 3, F.hell, { bieg: -40 }); blatt(m, GX + 8, GY - 25, -20, 7, 3, F.hell, { bieg: 40 }); }
    },
    pilz(m, n) {
      const hut = (x, h, r, P) => { halm(m, F.weiss, bogen(GX + x * 0.7, GY, GX + x, GY - h, 0, 4), Math.max(3, r * 0.55)); kug(m, GX + x, GY - h, r, r * 0.86, P, { bis: GY - h + 1, v: 0.6, fn: (a, b, v, X, Y) => { for (const [u, w, g] of [[-0.35, -0.45, 0.2], [0.42, -0.3, 0.17], [0.02, -0.75, 0.15], [-0.72, -0.12, 0.13]]) if (Math.hypot(a - u, (b - w) * 0.8) < g) return [F.glimm, 1]; return b > -0.02 ? v - 0.2 : v; } }); };
      if (n === 1) { kug(m, GX - 3, GY - 1, 3, 2.6, F.glimm); kug(m, GX + 4, GY, 2.4, 2, F.glimm); return; }
      if (n === 2) { hut(-6, 6, 4.6, F.lila); hut(6, 8, 5, F.lila); return; } if (n === 3) { hut(-10, 10, 6, F.lila); hut(9, 9, 6, F.lila); hut(0, 18, 8, F.lila); return; }
      const G = m.x.createRadialGradient(GX, GY - 18, 4, GX, GY - 18, 24); G.addColorStop(0, 'rgba(130,250,230,0.5)'); G.addColorStop(1, 'rgba(130,250,230,0)'); m.schein = G; hut(-12, 13, 7.5, F.glimm); hut(12, 11, 7, F.glimm); hut(0, 26, 11, F.glimm); for (const [x, y] of [[-17, 30], [15, 32], [-6, 45], [20, 21]]) { m.px(GX + x, GY - y, '#e8fff8'); m.px(GX + x, GY - y - 1, '#a0f4e4'); }
    },
    salat(m, n) {
      if (n === 1) return keim(m, F.hell); const k = [0, 0, 0.56, 0.86, 1.06][n]; [[130, 13, -70], [100, 17, -62], [78, 20, -56], [54, 21, -48], [30, 20, -30], [10, 15, -10]].slice(n === 2 ? 1 : 0).forEach(([w, l, b], i) => blatt(m, GX - 6 + i * 1.6, GY - 1, w, l * k, (n === 4 ? 5.6 : 4.4) * k, i % 2 ? F.gras : F.hell, { bieg: b, kraus: 0.24, form: 1.15 }));
      if (n === 4) { [[112, 29, -66], [92, 31, -58], [70, 28, -44], [48, 22, -24]].forEach(([w, l, b], i) => blatt(m, GX - 6 + i * 3, GY, w, l, 5.4, i % 2 ? F.gras : F.hell, { bieg: b, kraus: 0.3, form: 1.35, v: 0.1 - i * 0.03 })); for (const [x, y] of [[13, 34], [20, 27]]) blatt(m, GX + x - 3, GY - y, 15, 5, 1.3, F.hell); }
    },
    kuerbis(m, n) {
      if (n === 1) return keim(m, F.gras); const L = n === 2 ? [[-6, 7, 5], [6, 9, 5.5]] : [[-14, 8, 6.5], [13, 10, 7], [-4, 16, 7]]; halm(m, F.gras, bogen(GX - 14, GY - 1, GX + 14, GY - 2, 6), 2);
      const dach = (x, y, r) => kug(m, GX + x, GY - y, r * 1.25, r * 0.9, F.gras, { rau: 0.22, s: x + 40, matt: 1, fn: (a, b, v) => Math.hypot(a, b) > 0.8 + Math.sin(Math.atan2(b, a) * 5) * 0.16 ? null : Math.abs(a) < 0.09 || Math.abs(Math.abs(a) - Math.abs(b) * 0.9) < 0.07 ? v + 0.16 : v });
      for (const [x, y, r] of L) dach(x, y, r); if (n === 3) for (const [x, y] of [[4, 6], [-9, 18]]) { for (let q = 0; q < 5; q++) blatt(m, GX + x, GY - y, 90 + (q - 2) * 40, 7, 2.2, F.gelb); kug(m, GX + x, GY - y, 2, 1.8, F.orange); }
      if (n === 4) { kug(m, GX + 1, GY - 11, 17, 13.5, F.orange, { fn: (a, b, v) => v + 0.05 - Math.pow(Math.abs(Math.sin(Math.asin(Math.max(-1, Math.min(1, a / Math.sqrt(Math.max(0.05, 1 - b * b * 0.8))))) * 3.1)), 7) * 0.3 }); halm(m, F.moos, bogen(GX + 1, GY - 23, GX + 5, GY - 30, 1, 4), 4); blatt(m, GX + 3, GY - 26, 190, 11, 4.6, F.hell, { bieg: 30 }); halm(m, F.hell, bogen(GX + 5, GY - 27, GX + 14, GY - 24, 4, 8), 1); }
    },
    moehre(m, n) {
      if (n === 1) return keim(m, F.gras); const T = n === 2 ? [0] : [-8, 8, 0], h = [0, 0, 14, 20, 21][n];
      for (const x of T) { if (n === 4) { kug(m, GX + x, GY - 1 + (x ? 0 : 1), 4.6, 6.5, F.orange, { fn: (a, b, v, X, Y) => b < -0.42 + rausch2(X, Y, 3, 7) * 0.3 ? [F.eis, v + 0.25] : (Y % 3 === 0 && a < 0.2 ? v - 0.12 : v) }); } const y0 = GY - (n === 4 ? 6 : 1);
        for (const w of [118, 92, 64]) { const e = blatt(m, GX + x, y0, w, h, 0.9, F.blau, { bieg: w > 92 ? 22 : w < 92 ? -22 : 0 }); for (let q = 2; q < h - 1; q += 3) { const t = q / h, a = GX + x + (e[0] - GX - x) * t, b = y0 + (e[1] - y0) * t, l = 5.4 * Math.sin(Math.PI * (0.25 + t * 0.7)); blatt(m, a, b, w + 48, l, 1.2, F.gras, { v: 0.06 }); blatt(m, a, b, w - 48, l, 1.2, F.blau); } } }
      if (n === 4) for (const [x, y] of [[-16, 18], [6, 34], [17, 15], [-4, 27]]) { m.px(GX + x, GY - y, '#f8ffff'); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) m.px(GX + x + a, GY - y + b, '#b0d4f2'); }
    },
    kamille(m, n) {
      if (n === 1) return keim(m, F.hell); const T = n === 2 ? [[-4, 12, -1], [5, 15, 1]] : [[-12, 20, -1], [-4, 30, -1], [5, 25, 1], [13, 19, 1], [1, 17, 1]];
      for (const [x, h, s] of T) { halm(m, F.gras, bogen(GX + x * 0.35, GY, GX + x, GY - h, 1, 6), 1.6); for (let q = 5; q < h - 5; q += 5) { const a = GX + x * (0.35 + 0.65 * q / h); blatt(m, a, GY - q, 150, 6, 1.1, F.hell); blatt(m, a, GY - q, 30, 6, 1.1, F.gras); }
        if (n === 3) kug(m, GX + x, GY - h, 3, 3, F.hell, { v: 0.75, fn: (a, b, v) => b < -0.2 ? [F.weiss, v] : v }); if (n === 4) { for (let q = 0; q < 9; q++) blatt(m, GX + x, GY - h + 0.5, q * 40 + 8, 6.6, 1.7, F.weiss, { v: 0.2 }); kug(m, GX + x, GY - h, 3, 2.6, F.gelb, { v: 0.7 }); } }
    },
    melone(m, n) {
      if (n === 1) return keim(m, F.blau); halm(m, F.gras, bogen(GX - 15, GY - 1, GX + 13, GY - 1, 5), 2); const lap = (x, y, r) => kug(m, GX + x, GY - y, r * 1.2, r, F.blau, { matt: 1, fn: (a, b, v) => Math.hypot(a, b) > 0.72 + Math.cos(Math.atan2(b, a) * 7) * 0.24 ? null : v + (Math.abs(a) < 0.1 ? 0.18 : 0) });
      if (n === 2) { lap(-6, 7, 6); lap(7, 8, 6); return; } lap(-14, 7, 6); lap(14, 7, 6); if (n === 3) { lap(0, 14, 8); kug(m, GX + 1, GY - 3, 5, 4.4, F.melone, { v: 0.7 }); kug(m, GX - 9, GY - 14, 2.4, 2.2, F.gelb); return; }
      const Z = (a, b, v, X, Y) => { const s = Math.sin(a * 9 + Math.sin(b * 6 + X * 0.4) * 0.7); return s > 0.25 ? v - 0.26 : v + 0.16; }; kug(m, GX, GY - 9, 15, 11.5, F.melone, { fn: Z });
      halm(m, F.moos, bogen(GX - 13, GY - 8, GX - 2, GY - 34, 2, 7), 2); for (const [w, l] of [[178, 18], [150, 17], [30, 18], [2, 20], [90, 11]]) blatt(m, GX - 1, GY - 33, w, l, 5.4, w % 4 ? F.blau : F.gras, { bieg: w > 90 ? 42 : w < 90 ? -42 : 0, form: 0.75, v: w === 90 ? 0.1 : 0 });
    },
    tomate(m, n) {
      if (n === 1) return keim(m, F.gras); const h = [0, 0, 16, 34, 42][n]; if (n > 2) halm(m, F.holz, [[GX + 3, GY], [GX + 3, GY - 46]], 3); halm(m, F.moos, bogen(GX, GY, GX + 1, GY - h, 0, 5), 2);
      for (let q = 6; q < h + 2; q += 7) for (const s of [-1, 1]) { const l = 13 - q * 0.12; blatt(m, GX + 1, GY - q, s < 0 ? 158 : 22, l, 3.2, q % 2 ? F.gras : F.moos, { bieg: -s * 46, kraus: 0.3 }); }
      if (n === 3) for (const [x, y] of [[-9, 18], [9, 25], [-6, 33]]) { for (let q = 0; q < 5; q++) blatt(m, GX + x, GY - y, q * 72 + 18, 4, 1.2, F.gelb); }
      if (n === 4) { const G = m.x.createRadialGradient(GX, GY - 20, 4, GX, GY - 20, 24); G.addColorStop(0, 'rgba(255,150,60,0.42)'); G.addColorStop(1, 'rgba(255,150,60,0)'); m.schein = G; for (const [x, y, r] of [[-11, 13, 6], [10, 18, 6.2], [-9, 29, 5.4], [8, 33, 5], [0, 8, 5.6]]) { kug(m, GX + x, GY - y, r, r * 0.94, F.glut, { v: 0.6 }); for (const w of [30, 90, 150]) blatt(m, GX + x, GY - y - r + 1.5, w, 3.6, 0.9, F.hell); } }
    },
    ohne(m, n) {
      if (n === 1) return keim(m, F.eis); halm(m, F.blau, bogen(GX, GY, GX + (n === 2 ? 1 : 3), GY - [0, 0, 14, 28, 32][n], 0, 5), 2); for (const [q, s] of [[5, -1], [9, 1], [16, -1], [20, 1]]) if (q < [0, 0, 12, 24, 26][n]) blatt(m, GX + 1, GY - q, s < 0 ? 145 : 35, 13 - q * 0.2, 3, F.blau, { bieg: -s * 40 });
      if (n === 2) kug(m, GX + 1, GY - 15, 2.6, 3, F.himmel); if (n === 3) { kug(m, GX + 3, GY - 33, 6, 7.5, F.himmel, { fn: (a, b, v) => v - (Math.abs(a - Math.sin(b * 3) * 0.3) < 0.1 ? 0.2 : 0) }); for (const w of [40, 90, 140]) blatt(m, GX + 3, GY - 27, w, 7, 2, F.hell); }
      if (n === 4) { const G = m.x.createRadialGradient(GX + 2, GY - 34, 3, GX + 2, GY - 34, 24); G.addColorStop(0, 'rgba(190,220,255,0.55)'); G.addColorStop(1, 'rgba(190,220,255,0)'); m.schein = G; for (const [x, y, k] of [[-10, 27, 0.72], [13, 30, 0.76], [2, 38, 1.05]]) { halm(m, F.blau, [[GX + 1, GY - 18], [GX + x, GY - y]], 1); for (let q = 0; q < 5; q++) { const w = (q * 72 + 90) * Math.PI / 180; kug(m, GX + x + Math.cos(w) * 6 * k, GY - y - Math.sin(w) * 6 * k, 4.6 * k, 4.4 * k, F.himmel, { v: 0.7 }); } kug(m, GX + x, GY - y, 3 * k, 2.8 * k, F.gelb, { v: 0.8 }); } }
    },
  };
  const KONTUR = { pilz: '#2a2450', ohne: '#2a3060', kohl: '#24464c', tomate: '#4a2a26', kuerbis: '#3e3420', moehre: '#2a3c44' };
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
    radieschen(m) { for (const [w, l] of [[120, 13], [92, 14], [62, 13]]) blatt(m, 17, 14, w, l, 3.4, w === 92 ? F.hell : F.gras, { bieg: w > 92 ? 20 : -20, kraus: 0.14, form: 1.3 }); kug(m, 16, 20, 8, 7.6, F.rot, { fn: (a, b, v) => b > 0.6 ? [F.weiss, v + 0.4] : v }); halm(m, F.weiss, [[16, 27], [18, 30]], 1); },
    minze(m) { halm(m, F.moos, bogen(13, 31, 17, 6, 3, 5), 2); for (const [x, y, l, w] of [[14, 27, 9, 2], [15, 19, 11, 3], [16, 12, 8, 2.6]]) { blatt(m, x, y, 172, l, w + 1.6, F.blau, { bieg: -40, kraus: 0.1, form: 1.5 }); blatt(m, x + 1, y - 1, 12, l, w + 1.6, F.blau, { bieg: 44, kraus: 0.1, form: 1.5 }); } blatt(m, 17, 9, 120, 7, 2.6, F.hell); blatt(m, 17, 9, 55, 7, 2.6, F.hell); for (const [x, y] of [[17, 5], [15, 3], [19, 3], [17, 1]]) kug(m, x, y + 1, 1.8, 1.6, F.lila, { v: 0.8 }); },
    bohne(m) { for (let q = 0; q < 6; q++) kug(m, 7 + q * 3.7, 9 + q * 2.9 + Math.sin(q * 0.62) * 3, 4.3, 3.9, F.hell, { v: 0.62 }); halm(m, F.gras, [[4, 5], [7, 8]], 2); for (let q = 0; q < 4; q++) kug(m, 5 + q * 3.6, 19 + q * 2.8, 3.4, 3, F.gras, { v: 0.62 }); },
    kohl(m) { const w = (x, y, r, v) => kug(m, x, y, r, r * 0.88, F.weiss, { v, matt: 1 }); w(9, 16, 7, 0.68); w(23, 16, 7, 0.58); w(16, 11, 8, 0.84); w(16, 18, 8, 0.72); blatt(m, 15, 26, 160, 12, 4.4, F.blau, { bieg: -50 }); blatt(m, 17, 26, 20, 12, 4.4, F.blau, { bieg: 50 }); halm(m, F.stroh, bogen(16, 24, 21, 31, 0, 3), 1); },
    pilz(m) { halm(m, F.weiss, [[16, 28], [16, 14]], 7); kug(m, 16, 15, 12.5, 11, F.glimm, { bis: 16, fn: (a, b, v) => { for (const [u, w, g] of [[-0.4, -0.4, 0.2], [0.4, -0.3, 0.16], [0, -0.74, 0.15]]) if (Math.hypot(a - u, b - w) < g) return [F.glimm, 1]; return b > 0 ? v - 0.2 : v; } }); },
    salat(m) { [[125, 17, -40], [100, 21, -36], [76, 23, -34], [52, 22, -26], [28, 17, -14]].forEach(([w, l, b], i) => blatt(m, 11 + i * 1.3, 28, w, l, 5.4, i % 2 ? F.gras : F.hell, { bieg: b, kraus: 0.26, form: 1.2 })); },
    kuerbis(m) { kug(m, 16, 19, 13.5, 10.6, F.orange, { fn: (a, b, v) => v + 0.05 - Math.pow(Math.abs(Math.sin(Math.asin(Math.max(-1, Math.min(1, a / Math.sqrt(Math.max(0.05, 1 - b * b * 0.8))))) * 3.1)), 7) * 0.3 }); halm(m, F.moos, bogen(16, 9, 19, 3, 1, 3), 3); blatt(m, 17, 8, 200, 9, 3.4, F.hell, { bieg: 20 }); },
    moehre(m) { for (const w of [130, 100, 72, 48]) blatt(m, 21, 11, w - 20, 11, 1.7, w % 4 ? F.blau : F.gras, { kraus: 0.4 }); for (let q = 0; q < 24; q++) { const t = q / 23, r = 5.6 * (1 - t * 0.86); kug(m, 21 - t * 15, 13 + t * 15, r, r, q < 5 ? F.eis : F.orange, { matt: 1, v: 0.6 - (q % 6 === 5 ? 0.16 : 0) }); } },
    kamille(m) { halm(m, F.gras, bogen(16, 31, 16, 15, 0, 3), 2); blatt(m, 16, 27, 150, 8, 1.6, F.hell); blatt(m, 16, 25, 30, 8, 1.6, F.gras); for (let q = 0; q < 10; q++) blatt(m, 16, 13, q * 36 + 8, 11.5, 2.4, F.weiss, { v: 0.16 }); kug(m, 16, 13, 4.6, 4.2, F.gelb, { v: 0.7 }); },
    melone(m) { kug(m, 15, 19, 13, 10.4, F.melone, { fn: (a, b, v, X) => Math.sin(a * 9 + Math.sin(b * 6 + X * 0.4) * 0.7) > 0.25 ? v - 0.26 : v + 0.16 }); vieleck(m, [[17, 16], [31, 20], [21, 30]], '#e85c58'); vieleck(m, [[21, 30], [31, 20], [31, 23], [23, 31]], '#58a44c'); for (const [x, y] of [[21, 20], [25, 21], [22, 24]]) m.re(x, y, 1, 2, '#5a2430'); },
    tomate(m) { kug(m, 16, 18, 12, 10.6, F.glut, { v: 0.62 }); for (const w of [20, 60, 120, 160, 90]) blatt(m, 16, 9, w, 8, 1.7, F.hell, { bieg: w > 90 ? 50 : w < 90 ? -50 : 0 }); },
    ohne(m) { halm(m, F.blau, bogen(16, 31, 16, 14, 0, 3), 2); blatt(m, 16, 28, 145, 10, 3, F.blau); blatt(m, 16, 26, 35, 10, 3, F.blau); for (let q = 0; q < 5; q++) { const w = (q * 72 + 90) * Math.PI / 180; kug(m, 16 + Math.cos(w) * 6.4, 12 - Math.sin(w) * 6.2, 5.2, 5, F.himmel, { v: 0.7 }); } kug(m, 16, 12, 3.4, 3.2, F.gelb, { v: 0.8 }); },
  };
  for (const s of S_NAMEN) {
    DING_MALER['ernte_' + s] = ERNTE_BILD[s];
    DING_MALER['saat_' + s] = (m) => { const P = s === 'ohne' ? F.eis : F.stroh; for (let y = 3; y < 30; y++) for (let x = 6; x < 26; x++) { if (y < 6 && (x + (y - 3)) % 4 === 0) continue; m.x.fillStyle = css(tonVon(P, 0.78 - (x - 6) * 0.014 - (y - 3) * 0.008 + (rausch2(x, y, 4, 3) - 0.5) * 0.2 - (y === 9 ? 0.3 : 0), x, y, 0.4)); m.x.fillRect(x, y, 1, 1); } m.el(16, 19, 8.6, 8.6, css(P[5])); if (s === 'ohne') { m.re(12, 18, 8, 1, '#88b0e0'); m.re(13, 21, 6, 1, '#b0d4f2'); return; } const k = mal(32, 32, 9); ERNTE_BILD[s](k); umriss(k.c, '#5a4a3a'); m.x.drawImage(k.c, 8, 11, 16, 16); };
  }
  const KOCH_BILD = {
    brot(m) { teller(m); kug(m, 15, 18, 12, 6.6, F.stroh, { fn: (a, b, v) => Math.hypot(a, b) > 0.86 ? [F.holz, v] : v }); for (const [x, y] of [[9, 17], [15, 15], [21, 17], [13, 20], [19, 20]]) { m.el(x, y, 3.4, 2.6, '#c83c48'); m.el(x, y, 2.4, 1.7, '#ffffff'); } blatt(m, 17, 14, 60, 7, 2, F.hell); },
    minztee(m) { becher(m, F.tuerkis, F.hell); blatt(m, 14, 12, 60, 7, 2.2, F.blau); },
    suppe(m) { suppe(m, F.ziegel, F.hell, 1); kug(m, 8, 16, 3.4, 4.6, F.hell); kug(m, 24, 16, 3.4, 4.6, F.hell); m.el(16, 18, 2, 1.2, '#c83c48'); m.el(20, 19, 1.6, 1, '#c83c48'); },
    mus(m) { suppe(m, F.himmel, F.hell); kug(m, 16, 14, 8, 6, F.hell, { v: 0.66, rau: 0.2 }); blatt(m, 17, 10, 70, 6, 2, F.gras); },
    kloss(m) { teller(m, F.eis); kug(m, 16, 15, 9.6, 8.6, F.weiss, { v: 0.76 }); kug(m, 8, 18, 5, 4, F.weiss, { v: 0.72 }); kug(m, 24, 18, 5, 4, F.weiss, { v: 0.62 }); halm(m, F.rot, bogen(8, 20, 24, 20, -3, 8), 1); kug(m, 16, 7, 2.4, 2.2, F.rot); },
    pfanne(m) { halm(m, F.holz, [[21, 21], [31, 27]], 4); m.el(14, 20, 13, 6, '#4a4458'); m.el(14, 19, 13, 6, '#74708a'); m.el(14, 19, 10.6, 4.4, '#58526c'); for (const [x, y, r] of [[9, 17, 5], [18, 16, 5.6], [14, 21, 4.4]]) kug(m, x, y, r, r * 0.76, F.glimm); blatt(m, 13, 15, 60, 6, 1.8, F.hell); },
    wickel(m) { teller(m); for (let q = 0; q < 16; q++) { const t = q / 15; kug(m, 7 + t * 16, 22 - t * 10, 6, 6, F.hell, { matt: 1, v: 0.6 + (q % 4 === 3 ? -0.18 : 0) }); } kug(m, 24, 11, 5, 5, F.stroh, { v: 0.8 }); m.el(24, 11, 2.6, 2.6, '#f69c38'); m.px(23, 10, '#78b446'); m.px(25, 12, '#78b446'); halm(m, F.rot, bogen(11, 15, 18, 22, 0, 4), 2); },
    brumm(m) { kug(m, 16, 20, 13.5, 10, F.orange, { fn: (a, b, v) => b < -0.34 ? null : v + 0.05 - Math.pow(Math.abs(Math.sin(a * 4)), 7) * 0.28 }); m.el(16, 17, 12, 4, '#f0c890'); m.el(16, 17.3, 10.4, 3.2, '#ec9430'); m.el(13, 16.6, 5, 1, '#ffd890'); m.el(20, 18, 1.8, 1, '#d4ecfc'); for (const [x, y] of [[11, 10], [12, 8], [11, 6], [20, 10], [21, 8], [20, 5]]) m.re(x, y, 1, 2, '#eef4f0'); },
    weck(m) { suppe(m, F.weiss, F.glut, 1); blatt(m, 16, 18, 30, 6, 1.8, F.blau); m.li(16, 1, 16, 4, '#fcd250'); m.li(6, 4, 8, 7, '#fcd250'); m.li(26, 4, 24, 7, '#fcd250'); },
    gaehn(m) { becher(m, F.lila, F.gelb); for (let q = 0; q < 7; q++) blatt(m, 14, 12, q * 51, 4, 1.3, F.weiss, { v: 0.2 }); m.el(14, 12, 1.5, 1.2, '#ecb430'); },
    duft(m) { teller(m, F.rosa); kug(m, 16, 19, 11, 7, F.orange, { v: 0.62 }); kug(m, 16, 14, 10.4, 5.4, F.weiss, { v: 0.86, matt: 1 }); for (const x of [8, 13, 19, 24]) kug(m, x, 18, 2, 3, F.weiss, { v: 0.8, matt: 1 }); for (let q = 0; q < 6; q++) blatt(m, 16, 10, q * 60, 5, 1.6, F.weiss, { v: 0.2 }); m.el(16, 10, 2, 1.8, '#ecb430'); },
    happen(m) { teller(m, F.eis); vieleck(m, [[6, 21], [26, 21], [16, 5]], '#e85c58'); vieleck(m, [[5, 21], [27, 21], [25, 25], [7, 25]], '#58a44c'); m.re(6, 21, 20, 1, '#ecfcc0'); for (const [x, y] of [[13, 17], [18, 18], [16, 12]]) m.re(x, y, 1, 2, '#5a2430'); kug(m, 25, 9, 4, 4, F.rosa, { v: 0.7 }); kug(m, 21, 9, 4, 4, F.rosa, { v: 0.76 }); vieleck(m, [[17, 10], [29, 10], [23, 17]], '#d078ac'); },
    eintopf(m) { for (const x of [3, 27]) m.el(x + 1, 17, 3, 2, '#40384a'); kug(m, 16, 20, 13, 10, F.basalt, { fn: (a, b, v) => b < -0.3 ? null : v }); m.el(16, 17, 12.4, 4, '#9c90a0'); m.el(16, 17.2, 10.8, 3.2, '#ec6020'); kug(m, 11, 16, 3, 2, F.glut); kug(m, 20, 17, 3, 2, F.hell); kug(m, 15, 18, 2.6, 1.6, F.weiss); for (const [x, y] of [[10, 9], [11, 7], [16, 10], [17, 8], [16, 5], [22, 9], [21, 7]]) m.re(x, y, 1, 2, '#ffe0c0'); },
    fest(m) { m.el(16, 25, 15.5, 5, '#9c6c28'); m.el(16, 24, 15.5, 5, '#f0cc78'); m.el(16, 24, 12, 3.4, '#dcac50'); kug(m, 9, 18, 7, 5.6, F.orange, { fn: (a, b, v) => v - Math.pow(Math.abs(Math.sin(a * 4)), 7) * 0.24 }); kug(m, 23, 18, 7, 5.6, F.melone, { fn: (a, b, v) => Math.sin(a * 10) > 0.3 ? v - 0.24 : v + 0.1 }); kug(m, 16, 12, 6, 5.4, F.glut); kug(m, 16, 21, 5, 4, F.stroh); for (const w of [40, 90, 140]) blatt(m, 16, 7, w, 5, 1.2, F.hell); },
    fisch(m) { suppe(m, F.eis, F.tuerkis, 0); kug(m, 14, 13, 8, 4, F.himmel, { v: 0.64 }); vieleck(m, [[20, 13], [27, 8], [27, 18]], '#6a96e4'); m.px(9, 12, '#1c2a50'); m.px(9, 11, '#ffffff'); kug(m, 21, 19, 2.6, 1.6, F.glut); },
    kuchen(m) { teller(m); for (let y = 11; y < 24; y++) for (let x = 6; x < 26; x++) { m.x.fillStyle = css(tonVon(y > 16 && y < 19 ? F.weiss : F.orange, 0.7 - (x - 6) * 0.014, x, y, 0.4)); m.x.fillRect(x, y, 1, 1); } m.el(16, 24, 10, 2.6, '#e07a24'); m.el(16, 11, 10, 3.4, '#ffffff'); m.el(16, 11, 8.6, 2.6, '#e0e8f2'); for (const x of [8, 13, 18, 23]) kug(m, x, 13, 2, 3, F.weiss, { v: 0.85, matt: 1 }); for (let q = 0; q < 5; q++) { const w = (q * 72 + 90) * Math.PI / 180; m.el(16 + Math.cos(w) * 3.2, 8 - Math.sin(w) * 3, 2.3, 2.2, '#94bcf6'); } m.el(16, 8, 1.6, 1.5, '#fcd250'); },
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
  { const alt = weltSchritt; weltSchritt = function () {
    alt(); if (!SP) return; beetTick(); const b = SP.beete; if (b.duft && b.uhr > b.duft && !UI.length && !sperre) { b.duft = 0; kurzmeldung('Der Kuchenduft ist verflogen.'); }
  }; }
  { const alt = ansprechen; ansprechen = function () {
    let x = W.s.x + DX[W.s.dir], y = W.s.y + DY[W.s.dir]; if (figurBei(x, y)) return alt(); const p = W.beete && W.beete.get(x + ',' + y); if (p) return void ereignis(() => beetTat(p));
    if (W.herd === x + ',' + y) return void ereignis(() => herdTat(x, y)); return alt();
  }; }

  // ---------- Am Beet: saeen, giessen, ernten. Alles mit einem Druck, Meldungen halten nichts an ----------
  const SCHILD = {
    gruen: 'Am Rand steckt ein Schild: „Wer gießt, darf ernten.“', moor: 'Auf der Bohle steht: „Wer hier etwas verliert, bekommt es als Bohne zurück.“', stufen: 'Auf einem Stein steht: „Kohl bitte anbinden.“ Daneben hängt eine Schnur. Sie ist gerissen.', tief: 'Auf einem Zettel steht: „Gießen bitte nur im Dunkeln.“ Es ist hier immer dunkel.',
    kueste: 'Am Bug stand einmal ein Name. Übrig ist nur: „die Zweite“. Seit sie Salat trägt, fragt keiner mehr nach der Ersten.', heide: 'Am Korb hängt ein Zettel: „Beet eins bis drei. Beet vier ist gestern weggeweht.“', frost: 'Innen am Glas steht mit dem Finger geschrieben: „Tür zu!“ Es gibt keine Tür.', sand: 'In eine Kachel ist geritzt: „Mittag.“ Die Melonen wachsen trotzdem. Ihnen hat es wohl keiner gesagt.', asche: 'Auf einem Block steht: „Erde aus dem Grünwirr. Kam mit der Post.“ Sie fühlt sich an wie frisches Brot.',
  };
  const zahl = (n, name) => n + ' ' + name, feucht = () => { ton(79, 0.08, 'sine', 0.05); setTimeout(() => ton(74, 0.08, 'sine', 0.05), 90); setTimeout(() => ton(81, 0.12, 'sine', 0.05), 180); };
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
    const i = await wahl(L.map(s => ({ text: ITEMS['saat_' + s].name, rechts: 'x' + SP.beutel['saat_' + s] })).concat([{ text: 'Nichts' }]), { x: 88, y: 14, w: 148, zh: 14, sicht: 6, titel: 'Was soll hier wachsen?', info(n) { if (!L[n]) return; const q = SORTEN[L[n]]; kasten(0, 116, 240, 44); ctx.drawImage(dingBild('ernte_' + L[n]), 7, 122, 32, 32); tx(q.heim === land ? 'Ist hier zu Hause und wächst schneller.' : 'Wächst hier, wie überall sonst.', 46, 124, { g: 7 }); tx('Reif nach etwa ' + Math.round(1 / tempo({ s: L[n] }, land) / 60) + ' Minuten, gegossen eher.', 46, 135, { g: 7, c: '#6a5a4a' }); tx(q.treu ? 'Kommt nach der Ernte zweimal wieder.' : 'Gibt ' + q.menge + ' Stück und neue Saat.', 46, 146, { g: 7, c: '#6a5a4a' }); } });
    if (i < 0 || i >= L.length) return; const s = L[i], b = beetStand(); gib('saat_' + s, -1); b.p[p.key] = { s, w: 0, t: b.uhr, n: 0, g: 0, r: 0 }; staub(p.x, p.y, 6, ['#8a5a3a', '#6a4430', '#b08a5a'], 0.7); ton(52, 0.1, 'triangle', 0.08); kurzmeldung(ITEMS['ernte_' + s].name + ' gesät. Wasser hilft beim Wachsen.');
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
    const n = await namensFeld('Wie soll das Kraut heißen?', ''); if (!n) return sag('Dir fällt gerade nichts ein. Ihr geht es genauso.'); b.name = n; o.w = 1; o.t = b.uhr;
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
  const farbeVon = (id) => { const s = sorteVon(id); return { radieschen: F.rot, minze: F.blau, bohne: F.hell, kohl: F.weiss, pilz: F.glimm, salat: F.gras, kuerbis: F.orange, moehre: F.orange, kamille: F.gelb, melone: F.rot, tomate: F.glut, ohne: F.himmel, fisch: F.tuerkis }[s]; };
  function maleKueche() {
    const C = KUECHE, L = roh(), uebrig = (id) => SP.beutel[id] - C.topf.filter(t => t === id).length, g = C.topf.length > 1 && findeGericht(C.topf), kennt = g && beetStand().buch[g];
    mb(holzGrund(5, 0.06), 0, 0); mt('Kessel', 8, 4, { fett: true }); const n = C.topf.length, S = n ? C.topf.map(farbeVon) : [F.tuerkis], mitte = [0, 1, 2].map(k => Math.round(S.reduce((s, P) => s + P[3][k], 0) / S.length));
    ctx.save(); ctx.scale(0.5, 0.5); const X = ctx, zeit = bildNr; ctx.drawImage(topfBild(C.land), 22, 128); X.fillStyle = css(mitte); X.beginPath(); X.ellipse(97, 156, 51, 9.4, 0, 0, 7); X.fill(); X.fillStyle = 'rgba(255,255,255,0.35)'; X.beginPath(); X.ellipse(82, 153, 24, 3, 0, 0, 7); X.fill();
    for (let q = 0; q < (C.blub ? 9 : 4); q++) { const t = ((zeit * (C.blub ? 2.4 : 1) + q * 37) % 60) / 60, x = 58 + (q * 47) % 78, r = 2 + t * 4; if (t > 0.86) continue; X.fillStyle = css(mitte.map(v => Math.min(255, v + 40))); X.beginPath(); X.ellipse(x, 157 - (q % 3) * 3, r, r * 0.6, 0, 0, 7); X.fill(); }
    for (let q = 0; q < 5; q++) { const t = ((zeit + q * 26) % 130) / 130; X.fillStyle = 'rgba(255,250,240,' + (0.3 * (1 - t)).toFixed(2) + ')'; X.beginPath(); X.ellipse(56 + q * 20 + Math.sin(t * 6 + q) * 7, 144 - t * 60, 6 + t * 9, 5 + t * 7, 0, 0, 7); X.fill(); }
    const w = C.blub ? zeit / 5 : zeit / 40, lx = 97 + Math.sin(w) * (C.blub ? 34 : 8); X.lineCap = 'round'; X.strokeStyle = '#4a2c24'; X.lineWidth = 8; X.beginPath(); X.moveTo(lx, 156); X.lineTo(lx + 22, 84); X.stroke(); X.strokeStyle = '#ae784e'; X.lineWidth = 5; X.beginPath(); X.moveTo(lx, 156); X.lineTo(lx + 22, 84); X.stroke(); ctx.restore();
    for (let q = 0; q < 3; q++) { const x = 9 + q * 29; mb(pergament(52, 44, 60 + q), x, 17); if (C.topf[q]) ctx.drawImage(dingBild(C.topf[q]), x + 3, 18, 20, 20); else tx('leer', x + 13, 24, { g: 6, a: 'center', c: '#b49a70' }); }
    const kn = (t, y, an, geht) => { mb(holzTafel(172, 30, an, y), 6, y); mt(t, 49, y + 3.5, { a: 'center', g: 8, c: geht ? '#fff6d8' : '#a88c6c' }); }; tx(g ? (kennt ? GERICHTE[g].name : 'Riecht nach etwas!') : n > 1 ? 'Riecht nach Versuch.' : '', 49, 109, { a: 'center', g: 7, c: '#ffe08a', schatten: DUNKEL }); kn('Umrühren', 121, C.dran === 1, n > 1); kn('Kochbuch', 140, C.dran === 2, true);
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
        tx(q.name, 175, 12, { a: 'center', fett: true, c: TINTE }); ctx.drawImage(dingBild('koch_' + g), 157, 25, 36, 36); q.aus.forEach((z, i) => { const id = z === 'fisch' ? roh().find(r => sorteVon(r) === 'fisch') || Object.keys(ITEMS).find(r => ITEMS[r].fach === 'zutaten' && !ITEMS[r].beet) : 'ernte_' + z, x = 175 - q.aus.length * 13 + i * 26; mb(dingBild(id), x + 5, 64); tx(z === 'fisch' ? 'egal' : 'x' + (SP.beutel[id] || 0), x + 13, 81, { a: 'center', g: 6, c: SP.beutel[id] ? '#5a7a3a' : '#b0402e' }); });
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
  const schmeckt = (q, k) => k.kp > 0 && !!((q.heil && k.kp < maxKP(k)) || (q.klar && k.zustand) || (q.satt && k.att.some(a => a.e < voll(a))) || (q.lieb && !K && k.vertraut < 255));
  const iss = (q, k) => { if (k.kp <= 0) return; if (q.heil) k.kp = Math.min(maxKP(k), k.kp + q.heil); if (q.klar) k.zustand = null; if (q.satt) for (const a of k.att) a.e = Math.min(voll(a), a.e + q.satt); if (q.lieb) k.vertraut = Math.min(255, k.vertraut + q.lieb); };
  { const alt = hilftNicht; hilftNicht = function (it, k) {
    const q = it.koch; if (!q || q.weck) return alt(it, k); if (q.duft) return 'Den Duft hebst du besser fürs hohe Gras auf.'; if (q.team) return SP.team.some(t => schmeckt(q, t)) ? '' : 'Alle sind satt und munter.';
    if (k.kp <= 0) return wesenName(k) + ' ist besiegt. Das hilft jetzt nicht.'; return schmeckt(q, k) ? '' : q.lieb ? wesenName(k) + ' vertraut dir schon so sehr, dass es lieber dir ein Stück gibt.' : wesenName(k) + ' ist satt und munter.';
  }; }
  { const alt = wendeAn; wendeAn = function (it, k) { const q = it.koch; if (!q || q.weck) return alt(it, k); if (q.team) SP.team.forEach(t => iss(q, t)); else iss(q, k); }; }
  { const alt = setzeWesen; setzeWesen = function () {   // Duftkuchen: seltene Wesen rascheln fuenfmal so oft
    const k = W.karte, w = k.wesen; if (!SP.beete || !(SP.beete.duft > SP.beete.uhr)) return alt(); k.wesen = Object.assign({}, w, { arten: w.arten.map(a => a[4] === 'selten' ? [a[0], a[1], a[2], a[3] * 5, a[4]] : a) }); try { return alt(); } finally { k.wesen = w; }
  }; }
  async function beutelNutzen(id) {                   // im Menue: true, wenn das hier erledigt ist
    const it = ITEMS[id], q = it.koch, sage = (t) => mitKulisse(maleBeutel, () => sag(t)); if (id === 'kochbuch') { await kochbuch(false); return true; }
    if (it.beet === 'saat') { await sage('Saat gehört in ein Beet. In jedem Dorf steht eins.'); return true; } if (it.beet === 'ernte') { await sage('Roh geht auch. Aber in jedem Rasthaus steht ein Kessel und langweilt sich.'); return true; } if (!q) return false;
    if (q.duft) { const b = beetStand(); if (b.duft > b.uhr) { await sage('Es riecht noch vom letzten Kuchen. Der nächste kann warten.'); return true; } if (!(await mitKulisse(maleBeutel, () => frage('Den Duftkuchen auspacken?')))) return true; gib(id, -1); b.duft = b.uhr + q.duft; if (W.karte.wesen) { W.wesen = []; for (let i = 0; i < W.karte.wesen.zahl; i++) setzeWesen(); } ton(72, 0.4, 'sine', 0.08); ton(79, 0.5, 'sine', 0.06); await sage('Du hebst nur das Tuch an. Irgendwo weit weg im Gras hebt jemand Seltenes die Nase.'); return true; }
    if (!SP.team.length) { await sage('Du hast noch niemanden dabei, der mitessen könnte.'); return true; }
    if (q.team) { const g = hilftNicht(it, SP.team[0]); if (g) { await sage(g); return true; } if (!(await mitKulisse(maleBeutel, () => frage(it.name + ' für alle?')))) return true; wendeAn(it); gib(id, -1); ton(72, 0.2, 'triangle', 0.07); ton(76, 0.3, 'triangle', 0.07); await sage('Kurz ist es ganz still. Dann kratzen alle ihren Napf aus.'); return true; }
    for (let n = Math.max(0, SP.team.findIndex(k => !hilftNicht(it, k))); SP.beutel[id];) {
      const o = { titel: it.name + ' (' + SP.beutel[id] + ') für wen?', start: n }; n = await teamListe(o); if (n < 0) break; const k = SP.team[n], amTeam = (t) => mitKulisse(() => maleTeam(o.titel, n, o), () => sag(t)), g = hilftNicht(it, k); if (g) { await amTeam(g); continue; }
      wendeAn(it, k); gib(id, -1); if (!q.lieb) k.vertraut = Math.min(255, k.vertraut + 1); ton(76, 0.2, 'triangle', 0.07); await amTeam(q.weck ? wesenName(k) + ' riecht daran und steht wieder.' : q.lieb ? wesenName(k) + ' kaut sehr lange und sieht dich dabei an.' : wesenName(k) + ' leckt den Löffel ab.');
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
  { const alt = kampfBeutel; kampfBeutel = async function (wild) {   // wie im Bestand, dazu Gerichte: fuer alle ohne Nachfrage, fuer eine Kreatur mit Auswahl
    for (; ;) {
      const id = await beutelSeite(); if (!id) return null; const it = ITEMS[id], q = it.koch, sage = (t) => mitKulisse(maleBeutel, () => sag(t));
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
  { const alt = EREIGNIS.kraemer; EREIGNIS.kraemer = async function (f) { beimKraemer++; try { return await alt(f); } finally { beimKraemer--; } }; }
  { const alt = wahl; wahl = async function (opts, o) {
    if (!beimKraemer || opts.length !== 3 || opts[0] !== 'Kaufen' || opts[1] !== 'Verkaufen') return alt(opts, o);
    for (let i = (o || {}).start || 0; ;) { i = await alt(['Kaufen', 'Verkaufen', 'Saatgut', opts[2]], Object.assign({}, o, { y: 54, start: i, titel: 'Geld: ' + SP.geld + ' M' })); if (i !== 2) return i === 3 ? 2 : i; await handel(ladenSaat(), 'Krämer', 'Saatgut wächst von allein. Die Preise auch, darum lieber gleich.', 'Möge es sprießen.'); }
  }; }

  // ---------- Wer einen einfuehrt: die Gaertnerin an den Wurzeln in Wurzelheim ----------
  { const g = KARTEN.wurzelheim.figuren.find(f => f.id === 'd:Gärtnerin an den Wurzeln'); if (g) { g.alt = g.text; g.fn = 'beetGaertnerin'; } }
  { const alt = istGeber; istGeber = function (ort, id) { return (ort === 'wurzelheim' && id === 'd:Gärtnerin an den Wurzeln' && !!fl('starter') && !fl('beet_start')) || alt(ort, id); }; }
  { const alt = zeichenVon; zeichenVon = function (f) { return f.fn === 'beetGaertnerin' ? fl('starter') && !fl('beet_start') ? '?' : '' : alt(f); }; }
  const GARTENREDE = ['Gießen heißt nicht ertränken. Das habe ich dem Regen auch schon gesagt.', 'Hier wird nichts faul, nur weil du unterwegs bist. Gemüse ist geduldig. Bloß die Kürbisse nicht.', 'Jede Pflanze hat ein Land, in dem sie zu Hause ist. Da wächst sie schneller. Mir geht es genauso, siehst du ja.', 'Minze, Bohnen, Kamille und Pilze kommen nach der Ernte wieder. Den Rest musst du neu säen. Die sind dann beleidigt.', 'Ich rede mit den Radieschen. Sie antworten nicht. Aber sie werden rot.', 'Der Krämer verkauft Saat. Ich verschenke sie. Deshalb hat er ein Dach und ich eine Wurzel.'];
  EREIGNIS.beetGaertnerin = async function (f) {
    const N = 'Gärtnerin'; if (!fl('starter')) return rede(f.alt || f.text, N);
    if (!fl('beet_start')) {
      SP.flags.beet_start = 1; await rede([].concat(f.alt || f.text, 'Die Beete hier gehören übrigens allen. Das hat nur leider jeder vergessen. Ich dachte zuerst auch, es wären sehr kleine Zäune.', 'In jedem Dorf steht so eins. Saat hinein, ein Schluck Wasser, den Rest macht das Gemüse. Es will sowieso nicht, dass man zusieht.'), N);
      gib('saat_radieschen', 3); gib('saat_minze', 2); for (const t of [72, 76, 79]) { ton(t, 0.14, 'triangle', 0.07); await pause(6); } await sag('Du bekommst Radieschensaat und Minzsaat.'); return rede('Und wenn du etwas geerntet hast: Im Rasthaus steht ein Kessel. Der langweilt sich so laut, dass er pfeift.', N);
    }
    const b = beetStand(); if (!S_NAMEN.some(s => SP.beutel['saat_' + s]) && !(b.gabe > b.uhr)) { b.gabe = b.uhr + TAG; gib('saat_radieschen', 2); await rede('Keine Saat mehr? Hier. Die habe ich in der Schürze gefunden. In der Schürze findet man immer welche.', N); return kurzmeldung('2 Radieschensaat bekommen.'); }
    b.rede = ((b.rede === undefined ? -1 : b.rede) + 1) % GARTENREDE.length; return rede(GARTENREDE[b.rede], N);
  };

  // ---------- Zwei Aufgaben: das Suppenrezept in Lianenfurt, das Kraut ohne Namen im Pilzgarten ----------
  AUFGABEN.push(
    { id: 'suppe', name: 'Die dritte Zutat', geber: ['lianenfurt', 'd:Koch vor dem Rasthaus'], ab: () => fl('boKampf'), ort: () => 'rasthaus_l',
      start: ['Eine Dame mit sehr viel Papier wollte neulich mein Suppenrezept abschreiben. Da habe ich gemerkt: Mir fehlt die dritte Zutat.', 'Seit zwanzig Jahren koche ich die Suppe mit Ohren. Rufradieschen, Lauschbohne und dann? Weg. Wie ausgelöscht.', 'Am Kessel im Rasthaus darfst du alles ausprobieren. Drüben im Beet wächst das meiste schon. Bring mir eine, die richtig schmeckt!'],
      text: () => SP.beutel.koch_suppe ? 'Die Suppe mit Ohren ist fertig. Bring sie dem Koch vor dem Rasthaus in Lianenfurt.' : 'Koch am Kessel im Rasthaus aus Rufradieschen, Lauschbohne und einer dritten Zutat die Suppe mit Ohren. Etwas aus dem Grünwirr fehlt.', fertig: () => SP.beutel.koch_suppe > 0,
      ende: ['Radieschen. Bohne. Und ganz hinten, warte... Merkminze.', 'Merkminze! Die nehme ich doch, DAMIT ich nichts vergesse.', 'Ich schreibe es sofort auf. Zweimal. Ein Zettel ist für die Dame, falls ihr euch trefft.'], geld: 300, lohn: [['kraeutersud', 2], ['saat_minze', 2]],
      danach: ['Das Rezept hängt jetzt über dem Herd, neben dem Bett und in meinem Hut.', 'Den Hut habe ich gestern gesucht. Aber ich wusste noch, was drinsteht.'] },
    { id: 'kraut', name: 'Das Kraut ohne Namen', geber: ['pilzgarten', 'g:pilzgartenκ'], ab: () => true, ort: () => 'pilzgarten',
      start: ['Beim Umgraben habe ich ein Tütchen gefunden. Vorn war einmal ein Name drauf. Jetzt ist da nur noch vorn.', 'Ich habe es gesät. Es keimt, es schaut sich um, und dann macht es wieder zu. Ich glaube, es wartet darauf, dass einer es ruft.', 'Mir fällt nichts ein. Ich heiße selber Hut. Nimm die Saat mit, egal in welches Beet. Und wenn die Knospe dich ansieht, sag ihr, wie sie heißt.'],
      text: () => SP.beete && SP.beete.name ? (SP.beutel.ernte_ohne ? 'Zeig Gärtner Hut im Pilzgarten, was aus der Saat geworden ist: ' + SP.beete.name + '.' : 'Ernte ' + SP.beete.name + ' und bring Gärtner Hut im Pilzgarten ein Stück davon.') : 'Säe die Saat ohne Namen in irgendein Beet, gieße sie, und gib der Knospe einen Namen.', fertig: () => !!(SP.beete && SP.beete.name) && SP.beutel.ernte_ohne > 0,
      get ende() { const n = krautName(); return ['Blau! Es ist blau! Und wie heißt es?', '„' + n + '“. Warte, das sage ich noch einmal: „' + n + '“. Es dreht sich um. Es weiß, dass es gemeint ist.', 'Ich habe es gleich den Pilzen erzählt. Unter der Erde hängen die alle zusammen. So schnell geht der Name jetzt nicht mehr verloren.']; }, geld: 900, lohn: [['saat_ohne', 2], ['lichtsplitter', 1]],
      danach: () => ['Jeden Abend sage ich beim Gießen einmal „' + krautName() + '“. Es nickt.', 'Meine Frau meint, das macht das Wasser. Das Wasser sagt aber nichts.'] },
  );
  { const alt = EREIGNIS.aufgabe; EREIGNIS.aufgabe = async function (f) {
    const st = (id) => SP.flags['q_' + id] || 0, vor = [st('suppe'), st('kraut')]; await alt(f);
    if (vor[0] !== 2 && st('suppe') === 2) gib('koch_suppe', -1);
    if (!vor[1] && st('kraut') === 1) { gib('saat_ohne', 2); await sag('Du bekommst zwei Körner. Sie sind sehr leicht und ein bisschen ratlos.'); }
    if (vor[1] !== 2 && st('kraut') === 2) { gib('ernte_ohne', -1); const b = beetStand(), p = plaetze('pilzgarten').find(q => q.n === 0 && !platz(q)); if (p) b.p[p.key] = { s: 'ohne', w: 1, t: b.uhr, n: 0, g: 0, r: 0 }; }
  }; }
  Object.assign(BEET, { SORTEN, GERICHTE, ORTE, HERDE, pflanzenBild, beetBild, herdBild, LANDART, stand: beetStand, plaetze, platz, wuchs, stufe, kochen, kochbuch, gerichteDa });
}
