'use strict';
// ===================================================================
// NACHHALL  -  Unterblau: Karte der Glockenhalle, der Halle des zehnten Biotops
// Bauplan: meerKarte in js/05m_unterblau.js. Bild, Regeln und Marianne: js/08q_halle_glocken.js
// ===================================================================
{
  const T = [[11, 20, 'ub_stadt', 41, 17]];
  meerKarte('halle_glocken', { titel: 'Glockenhalle', innen: true, ohneBlase: true, trocken: () => fl('tor_halle_glocken'), musik: 'glocken', blau: 0.12, tore: T, z: [...meerKarte.raum(23, 21, T), '|'.repeat(23)] });
}
