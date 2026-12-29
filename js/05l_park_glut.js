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
      // Kommt mit den neun neuen Arten (js/04c_parkarten.js), vorher kennt das Spiel den Namen nicht:
      // ['Lugaus', 34, 37, 1, 'immer', 'melone', 'salat minze', '', 'neu'],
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
      // Kommt mit den neun neuen Arten (js/04c_parkarten.js), vorher kennt das Spiel den Namen nicht:
      // ['Öfchen', 40, 42, 1, 'immer', 'bohne', 'pilz kohl', '', 'ruhe'],
    ],
  };
  // Platzhalter, bis die Zone ihr eigenes Raster hat: ein Rand, ein Stück Weg vom Tor herein, drei Lockstellen und eine runde Wiese in der Mitte
  const leer = (w, h, [tx, ty], steine) => { const Z = Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => x < 2 || y < 2 || x > w - 3 || y > h - 3 ? '#' : '.')); const dx = tx === 0 ? 1 : tx === w - 1 ? -1 : 0, dy = ty === 0 ? 1 : ty === h - 1 ? -1 : 0; for (let i = 0; i < 7; i++) Z[ty + dy * i][tx + dx * i] = '='; for (const [x, y] of steine) Z[y][x] = 'q'; return Z.map(r => r.join('')); };
  const rund = (cx, cy, r) => { const L = []; for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (Math.hypot(x, y) < r + 0.3) L.push((cx + x) + ',' + (cy + y)); return L.join(' '); };
  parkKarten({
    // Tor bei (24, 0), Ankunft (24, 1). Beides ist mit dem Wartplatz verabredet und bleibt, wo es ist
    pk_wueste: { titel: 'Lugsand', bio: 'pk_wueste', musik: 'sg_wald', sgHoechst: 45, z: leer(50, 30, [24, 0], [[11, 14], [27, 21], [42, 11]]),
      tore: [[24, 0, 'sg_platz', 33, 32]], stellen: [[11, 14], [27, 21], [42, 11]], wiese: rund(25, 15, 5), items: [], figuren: [] },
    // Tor bei (20, 0), Ankunft (20, 1). Beides ist mit dem Wartplatz verabredet und bleibt, wo es ist
    pk_vulkan: { titel: 'Glutgarten', bio: 'pk_vulkan', musik: 'sg_wald', sgHoechst: 48, z: leer(40, 40, [20, 0], [[16, 20], [30, 18], [21, 34]]),
      tore: [[20, 0, 'sg_platz', 11, 32]], stellen: [[16, 20], [30, 18], [21, 34]], wiese: rund(20, 22, 5), items: [], figuren: [] },
  }, ARTEN);
}
