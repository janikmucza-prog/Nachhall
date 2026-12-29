'use strict';
// ===================================================================
// NACHHALL  -  Der Park: Karten für Riffgarten und Glimmgang, zwei Zonen am Wartplatz.
// Aussehen und Spielregel stehen in js/08p_park_meer.js, angemeldet wird mit parkKarten (js/05k_schonung.js), die Tore zum Platz stehen fest.
// ===================================================================
{
  // [Name, von, bis, Gewicht, wann, Lieblingsbeere, frisst auch, was, Eigenart]. was: n = kommt übers Wasser, s = selten, u = ganz selten, nur am Lockstein und nur zur Lieblingsbeere. Eigenart: scheu, ohr, ruhe, neu.
  // Neue Arten kommen als weitere Zeile dazu, mehr ist nicht nötig
  const ARTEN = {
    pk_lagune: [
      ['Sandstern', 30, 31, 4, 'immer', 'salat', 'radieschen ohne', 'n', 'ruhe'],
      ['Schuppfin', 30, 32, 4, 'tag', 'radieschen', 'bohne moehre', 'n', 'scheu'],
      ['Klappschal', 30, 32, 3, 'immer', 'kohl', 'minze pilz', 'n', 'neu'],
      ['Gleitwog', 30, 33, 3, 'tag', 'minze', 'melone tomate', 'n', 'scheu'],
      ['Heuler', 30, 33, 3, 'immer', 'melone', 'kuerbis kohl moehre', 'n', 'neu'],
      ['Korallkron', 32, 34, 2, 'immer', 'bohne', 'kamille salat', 'ns', 'ruhe'],
      ['Tintling', 30, 32, 3, 'nacht', 'pilz', 'tomate radieschen', 'n', 'ohr'],
      ['Nesselkron', 33, 35, 2, 'nacht', 'kamille', 'minze bohne', 'n', 'ohr'],
      ['Perlmuta', 35, 35, 1, 'immer', 'moehre', '', 'nu', 'ruhe'],
      // Kommt mit den neun neuen Arten (js/04c_parkarten.js), vorher kennt das Spiel den Namen nicht:
      // ['Rüschel', 32, 35, 1, 'immer', 'tomate', 'kamille kuerbis', 'n', 'ruhe'],
    ],
    pk_kristall: [
      ['Glitz', 26, 28, 4, 'immer', 'minze', 'ohne bohne', '', 'ruhe'],
      ['Splitter', 26, 28, 4, 'immer', 'salat', 'radieschen kohl', '', 'neu'],
      ['Flimmer', 27, 29, 3, 'tag', 'tomate', 'melone kamille', '', 'ohr'],
      ['Treppan', 28, 30, 3, 'immer', 'kohl', 'moehre kuerbis', '', 'ohr'],
      ['Bernbrumm', 30, 31, 2, 'immer', 'kuerbis', 'bohne tomate', 's', 'ruhe'],
      ['Leuchtan', 28, 30, 2, 'tag', 'bohne', 'pilz minze', '', 'neu'],
      ['Flattrix', 26, 28, 3, 'nacht', 'pilz', 'kamille salat', '', 'ohr'],
      ['Mucks', 26, 28, 3, 'nacht', 'radieschen', 'melone moehre', '', 'scheu'],
      ['Störgeist', 34, 34, 1, 'immer', 'kamille', '', 'u', 'scheu'],
      // Kommt mit den neun neuen Arten (js/04c_parkarten.js), vorher kennt das Spiel den Namen nicht:
      // ['Dimmel', 28, 31, 1, 'immer', 'melone', 'pilz radieschen', '', 'scheu'],
    ],
  };
  // Platzhalter, bis die Zone ihr eigenes Raster hat: ein Rand, ein Stück Weg vom Tor herein, drei Lockstellen und eine runde Wiese in der Mitte
  const leer = (w, h, [tx, ty], steine) => { const Z = Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => x < 2 || y < 2 || x > w - 3 || y > h - 3 ? '#' : '.')); const dx = tx === 0 ? 1 : tx === w - 1 ? -1 : 0, dy = ty === 0 ? 1 : ty === h - 1 ? -1 : 0; for (let i = 0; i < 7; i++) Z[ty + dy * i][tx + dx * i] = '='; for (const [x, y] of steine) Z[y][x] = 'q'; return Z.map(r => r.join('')); };
  const rund = (cx, cy, r) => { const L = []; for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (Math.hypot(x, y) < r + 0.3) L.push((cx + x) + ',' + (cy + y)); return L.join(' '); };
  parkKarten({
    // Tor bei (0, 18), Ankunft (1, 18). Beides ist mit dem Wartplatz verabredet und bleibt, wo es ist
    pk_lagune: { titel: 'Riffgarten', bio: 'pk_lagune', musik: 'sg_wald', sgHoechst: 44, z: leer(44, 38, [0, 18], [[4, 12], [3, 24], [6, 31]]),
      tore: [[0, 18, 'sg_platz', 42, 18]], stellen: [[4, 12], [3, 24], [6, 31]], wiese: rund(22, 19, 5), items: [], figuren: [] },
    // Tor bei (22, 33), Ankunft (22, 32). Beides ist mit dem Wartplatz verabredet und bleibt, wo es ist
    pk_kristall: { titel: 'Glimmgang', bio: 'pk_kristall', musik: 'sg_wald', sgHoechst: 42, z: leer(44, 34, [22, 33], [[8, 9], [31, 7], [37, 17]]),
      tore: [[22, 33, 'sg_platz', 34, 4]], stellen: [[8, 9], [31, 7], [37, 17]], wiese: rund(22, 17, 5), items: [], figuren: [] },
  }, ARTEN);
}
