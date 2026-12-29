'use strict';
// ===================================================================
// NACHHALL  -  Der Park: Aussehen und Spiel für Lugsand und Glutgarten.
// Karten stehen in js/05l_park_glut.js. Die Regel einer Zone meldet schonung.zone(kennung, { ... }) an, Übersicht am Kopf von js/08p_begegnung.js.
// ===================================================================
{
  // Platzhalter: Bis die Zone ihr eigenes Bild hat, leiht sie sich das der Schonung. landBild('pk_wueste', { ... }) ersetzt die Zeile
  for (const [id, neu] of [['pk_wueste', 'Lugaus'], ['pk_vulkan', 'Öfchen']]) { schonung.bild.leihe(id, 'sg_bambus'); schonung.zone(id, { neu }); }
}
