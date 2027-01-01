'use strict';
// ===================================================================
// NACHHALL  -  Glut und Flut: der leere Raum in alter Zeichnung, aus dem vorhandenen Tempelstein. Man sieht ihn nur, wenn das gemalte Bild (js/08t_land_innen.js) nicht lädt.
// Das gemalte Bild nimmt von hier die Umrisse der Säulen, damit sie vor den Figuren stehen können. Darum muss diese Datei vor js/08t_land.js geladen werden
// ===================================================================
{
  for (const id in GLUTFLUT.RAEUME) UMGEBUNG[id] = UMGEBUNG.tempel1;
  { const alt = innenBild; innenBild = function (k) { return k.glutflut ? tempelBoden(Object.assign({}, k, { tempel: 1, tore: [] })) : alt(k); }; }
  // Im Wurzeltempel stehen hohe Säulen, in den Tempeln danach Stümpfe, die genau in ihr Feld passen
  const stumpf = () => stoff('gf_stumpf', () => { const m = mal(32, 32, 1); m.el(16, 27, 15, 5, '#2c2834'); m.re(2, 8, 28, 19, '#8a8094'); m.re(2, 8, 5, 19, '#b8aeb8'); m.re(25, 8, 5, 19, '#5c5468'); m.re(2, 17, 28, 2, '#5c5468'); m.el(16, 8, 14, 5, '#b8aeb8'); return m.c; });
  const stuempfe = (k, D) => k.z.forEach((z, y) => [...z].forEach((c, x) => { if (c === 'c') D.push({ x: x * 32, y: y * 32 + 31, t: y * 32, b: stumpf() }); }));
  { const alt = kartenTeile; kartenTeile = function (k) { const t = alt(k); if (k.glutflut && !t.saeulen) { t.saeulen = true; (GLUTFLUT.RAEUME[k.glutflut].tempel ? stuempfe : saeulen)(k, t.dinge); } return t; }; }
}
