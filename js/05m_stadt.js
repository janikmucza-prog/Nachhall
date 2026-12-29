'use strict';
// ===================================================================
// NACHHALL  -  Unterblau: Karte von Mittendrin, der Stadt am Meeresgrund, und ihre sechs Räume
// Bauplan: meerKarte in js/05m_unterblau.js. Aussehen, Leute und Aufgaben: js/08q_stadt.js. Die Halle steht in js/05m_halle_glocken.js
// ===================================================================
{
  // Türen: [Raum, Kasten des Hauses, Tür x, Größe des Raums]. Der Raum hat seine Matte unten in der Mitte
  const HAUS = [['rasthaus_ub', [14, 11, 19, 15], 16, 'Zur Luft', 15, 11], ['ub_kram', [33, 21, 37, 25], 35, 'Kramladen', 9, 14], ['ub_haus_a', [6, 21, 11, 25], 8, 'Stube A', 12, 10], ['ub_haus_b', [15, 26, 20, 30], 17, 'Stube B', 11, 11], ['ub_haus_c', [42, 24, 47, 28], 44, 'Stube C', 13, 9], ['ub_glocke', [22, 13, 30, 19], 26, 'Große Glocke', 11, 9]];
  const T = [[24, 0, 'ub_wiese', 30, 22], [0, 18, 'ub_tang', 34, 20], [38, 37, 'ub_graben', 14, 1], [41, 16, 'halle_glocken', 11, 19]], K = [[38, 11, 45, 16, 41]];
  for (const [id, [x0, y0, x1, y1], t, titel, w, h] of HAUS) {
    const m = w >> 1; T.push([t, y1, id, m, h - 2]); K.push([x0, y0, x1, y1, t]); const M = [[m, h - 1, 'ub_stadt', t, y1 + 1]];
    meerKarte(id, { titel, innen: true, trocken: true, musik: 'mittendrin', stil: id === 'rasthaus_ub' ? 'rast' : id === 'ub_kram' ? 'kram' : undefined, tore: M, z: meerKarte.raum(w, h, M), figuren: id === 'rasthaus_ub' ? [{ id: 'heil_ub', x: m, y: 2, look: 'heilerin', dir: 0, fn: 'rasthaus' }] : [] });
  }
  meerKarte('ub_stadt', { titel: 'Mittendrin', bio: 'ub_stadt', musik: 'mittendrin', blau: 0.12, tore: T, steig: [46, 8], z: meerKarte.leer(52, 38, T, K) });
}
