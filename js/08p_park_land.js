'use strict';
// ===================================================================
// NACHHALL  -  Der Park: Aussehen und Spiel für Kornmeer und Spurenhang.
// Karten stehen in js/05l_park_land.js. Die Regel einer Zone meldet schonung.zone(kennung, { ... }) an, Übersicht am Kopf von js/08p_begegnung.js.
// ===================================================================
{
  // Platzhalter: Bis die Zone ihr eigenes Bild hat, leiht sie sich das der Schonung. landBild('pk_heide', { ... }) ersetzt die Zeile
  for (const [id, neu] of [['pk_heide', 'Ährwin'], ['pk_schnee', 'Stapfel']]) { schonung.bild.leihe(id, 'sg_bambus'); schonung.zone(id, { neu }); }
}
