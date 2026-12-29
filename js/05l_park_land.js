'use strict';
// ===================================================================
// NACHHALL  -  Der Park: Karten für Kornmeer und Spurenhang, zwei Zonen am Wartplatz.
// Aussehen und Spielregel stehen in js/08p_park_land.js, angemeldet wird mit parkKarten (js/05k_schonung.js), die Tore zum Platz stehen fest.
// ===================================================================
{
  // [Name, von, bis, Gewicht, wann, Lieblingsbeere, frisst auch, was, Eigenart]. was: n = kommt übers Wasser, s = selten, u = ganz selten, nur am Lockstein und nur zur Lieblingsbeere. Eigenart: scheu, ohr, ruhe, neu.
  // Neue Arten kommen als weitere Zeile dazu, mehr ist nicht nötig
  const ARTEN = {
    pk_heide: [
      ['Sprungohr', 20, 23, 4, 'immer', 'salat', 'moehre ohne', '', 'scheu'],
      ['Federik', 20, 22, 4, 'tag', 'radieschen', 'minze kohl', '', 'ohr'],
      ['Schirmflug', 22, 24, 3, 'tag', 'minze', 'bohne tomate', '', 'neu'],
      ['Florabell', 21, 24, 3, 'immer', 'bohne', 'kamille radieschen', '', 'ruhe'],
      ['Brummbass', 22, 25, 3, 'immer', 'kuerbis', 'minze melone', '', 'ruhe'],
      ['Liedrik', 21, 24, 2, 'tag', 'kohl', 'pilz', '', 'neu'],
      ['Fiedelbein', 20, 22, 3, 'nacht', 'kamille', 'kohl radieschen', '', 'ohr'],
      ['Samtpfot', 22, 24, 3, 'nacht', 'pilz', 'tomate salat', '', 'scheu'],
      ['Konzertan', 28, 28, 1, 'immer', 'melone', '', 'u', 'ohr'],
      // Kommt mit den neun neuen Arten (js/04c_parkarten.js), vorher kennt das Spiel den Namen nicht:
      // ['Ährwin', 22, 25, 1, 'immer', 'tomate', 'pilz kuerbis', '', 'scheu'],
    ],
    pk_schnee: [
      ['Bibber', 24, 26, 4, 'immer', 'tomate', 'kohl ohne', '', 'neu'],
      ['Zottel', 24, 26, 4, 'immer', 'kohl', 'radieschen kuerbis', '', 'ruhe'],
      ['Rutschwin', 24, 27, 3, 'tag', 'minze', 'melone salat', '', 'neu'],
      ['Nadelrund', 25, 28, 3, 'immer', 'moehre', 'pilz bohne', '', 'ohr'],
      ['Polartatz', 28, 30, 2, 'tag', 'melone', 'kamille moehre', '', 'ruhe'],
      ['Schneenas', 25, 27, 2, 'immer', 'radieschen', 'minze kamille', 's', 'scheu'],
      ['Jaulwolf', 28, 30, 3, 'nacht', 'kuerbis', 'tomate salat', '', 'ohr'],
      ['Flöckchen', 24, 26, 2, 'nacht', 'salat', 'kohl melone', '', 'scheu'],
      ['Polarfux', 31, 31, 1, 'immer', 'pilz', '', 'u', 'scheu'],
      // Kommt mit den neun neuen Arten (js/04c_parkarten.js), vorher kennt das Spiel den Namen nicht:
      // ['Stapfel', 26, 29, 1, 'immer', 'bohne', 'salat minze', '', 'ruhe'],
    ],
  };
  // Platzhalter, bis die Zone ihr eigenes Raster hat: ein Rand, ein Stück Weg vom Tor herein, drei Lockstellen und eine runde Wiese in der Mitte
  const leer = (w, h, [tx, ty], steine) => { const Z = Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => x < 2 || y < 2 || x > w - 3 || y > h - 3 ? '#' : '.')); const dx = tx === 0 ? 1 : tx === w - 1 ? -1 : 0, dy = ty === 0 ? 1 : ty === h - 1 ? -1 : 0; for (let i = 0; i < 7; i++) Z[ty + dy * i][tx + dx * i] = '='; for (const [x, y] of steine) Z[y][x] = 'q'; return Z.map(r => r.join('')); };
  const rund = (cx, cy, r) => { const L = []; for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (Math.hypot(x, y) < r + 0.3) L.push((cx + x) + ',' + (cy + y)); return L.join(' '); };
  parkKarten({
    // Tor bei (47, 16), Ankunft (46, 16). Beides ist mit dem Wartplatz verabredet und bleibt, wo es ist
    pk_heide: { titel: 'Kornmeer', bio: 'pk_heide', musik: 'sg_wald', sgHoechst: 36, z: leer(48, 34, [47, 16], [[12, 13], [25, 9], [34, 24]]),
      tore: [[47, 16, 'sg_platz', 1, 9]], stellen: [[12, 13], [25, 9], [34, 24]], wiese: rund(24, 17, 5), items: [], figuren: [] },
    // Tor bei (35, 22), Ankunft (34, 22). Beides ist mit dem Wartplatz verabredet und bleibt, wo es ist
    pk_schnee: { titel: 'Spurenhang', bio: 'pk_schnee', musik: 'sg_wald', sgHoechst: 40, z: leer(36, 44, [35, 22], [[9, 14], [27, 24], [18, 38]]),
      tore: [[35, 22, 'sg_platz', 1, 20]], stellen: [[9, 14], [27, 24], [18, 38]], wiese: rund(18, 22, 5), items: [], figuren: [] },
  }, ARTEN);
}
