'use strict';
// ===================================================================
// NACHHALL  -  Die vergessenen Laender: Anschluss an das Malen
// Jedes Land (und jede Stadt mit eigenem Aussehen) traegt sich mit landBild(...) ein. Die Karte waehlt es ueber region oder bio.
// ===================================================================
function landBild(id, L) {
  // L = { bio: Farben wie in BIO, laub, baum(nr), nieder(nr), haus(w, h, tuerX, art, seed), feld(m, o), hinter(n), stimmung(k, kx, ky, dunkel), umriss }
  BIO[id] = L.bio; for (const n of ['gras', 'hoch', 'wasser', 'erde', 'holz', 'stein', 'platz']) BIO[id][n + '3'] = BIO[id][n].map(farbe3);
  LAND[id] = L;
}
{ const alt = bioBaum; bioBaum = function (r, nr) { const L = LAND[r]; return L && L.baum ? stoff('landbaum' + r + nr, () => L.baum(nr)) : alt(r, nr); }; }
{ const alt = randBild; randBild = function (r, nr, tiefe) { const L = LAND[r]; return L && L.nieder && !tiefe ? stoff('landnieder' + r + nr, () => L.nieder(nr)) : alt(r, nr, tiefe); }; }
{ const alt = bioHaus; bioHaus = function (r, w, h, tx0, art, seed) { const L = LAND[r]; return L && L.haus ? stoff('landhaus' + [r, w, h, tx0, art, seed].join(), () => L.haus(w, h, tx0 * K2 + 28, art, seed)) : alt(r, w, h, tx0, art, seed); }; }
{ const alt = kampfHintergrund; kampfHintergrund = function (n) { const k = modus !== 'titel' && W ? W.karte : null, r = k && k.region, L = r && LAND[r]; if (!L) return alt(n); if (L.hinter && !k.innen) return stoff('landkampf' + r + (n ? 'n' : ''), () => L.hinter(n));
  W.karte = Object.create(k, { region: { value: '' } }); try { return alt(n); } finally { W.karte = k; } }; }      // im Haus: der Hintergrund für Innenräume. Die alten Biotope malen sonst einen Himmel, den sie für die Länder nicht haben
{ const alt = zeichneStimmung; zeichneStimmung = function (k, kx, ky, dunkel) { const L = LAND[k.region]; if (L && L.stimmung && !k.innen) L.stimmung(k, kx, ky, dunkel); alt(k, kx, ky, dunkel); }; }
