'use strict';
// ===================================================================
// NACHHALL  -  Glut und Flut: der leere Raum in alter Zeichnung, aus dem vorhandenen Tempelstein. Man sieht ihn nur, wenn das gemalte Bild (js/08t_land_innen.js) nicht lädt.
// Das gemalte Bild nimmt von hier die Umrisse der Säulen, damit sie vor den Figuren stehen können. Darum muss diese Datei vor js/08t_land.js geladen werden
// ===================================================================
{
  for (const id in GLUTFLUT.RAEUME) UMGEBUNG[id] = UMGEBUNG.tempel1;
  { const alt = innenBild; innenBild = function (k) { return k.glutflut ? tempelBoden(Object.assign({}, k, { tempel: 1, tore: [] })) : alt(k); }; }
  { const alt = kartenTeile; kartenTeile = function (k) { const t = alt(k); if (k.glutflut && !t.saeulen) { t.saeulen = true; saeulen(k, t.dinge); } return t; }; }
}
