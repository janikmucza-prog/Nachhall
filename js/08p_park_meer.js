'use strict';
// ===================================================================
// NACHHALL  -  Der Park: Aussehen und Spiel für Riffgarten und Glimmgang.
// Karten stehen in js/05l_park_meer.js. Die Regel einer Zone meldet schonung.zone(kennung, { ... }) an, Übersicht am Kopf von js/08p_begegnung.js.
// ===================================================================
{
  // Platzhalter: Bis die Zone ihr eigenes Bild hat, leiht sie sich das der Schonung. landBild('pk_lagune', { ... }) ersetzt die Zeile
  for (const [id, neu] of [['pk_lagune', 'Rüschel'], ['pk_kristall', 'Dimmel']]) { schonung.bild.leihe(id, 'sg_bambus'); schonung.zone(id, { neu }); }
}
