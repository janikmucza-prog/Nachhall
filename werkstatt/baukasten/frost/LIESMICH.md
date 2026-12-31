# Frostkamm: gemalte Karten (Entwurf, nichts davon laeuft im Spiel)

Zwoelf Karten: Schneepass, Eisspiegel, Tannengrund, Lawinenhang, Gletschertor, Daunendorf, Hohenfrost (alle mit `karte.py`), dazu Blauer Gang, Spaltenfeld, Flusslinie Drei, Eiskathedrale und Nordlicht (mit `hoehle.py`). Die fertigen Ansichten liegen in `karten/NAME.entwurf.png`. Raster, Tore, Figuren, Funde und Schilder stammen unveraendert aus Fassung 28.

## Dateien
* `stuecke.json` Beschreibungen, `roh/` gemalte Bilder auf rosa Grund (Schnee ist weiss, darum kein weisser Grund), `wahl.json` gewaehltes Bild je Teil, `ausschneiden.py [namen]` schneidet aus und verkleinert.
* Die fertigen Teile stammen aus den ungekuerzten Rohbildern. `roh/` ist auf 256 Farben verkleinert, ein neues Ausschneiden kann um einen Punkt abweichen.
* `karten/NAME.json` was wo steht, `karten/NAME.plan.json` das Raster, `karten/NAME.licht.json` Lichtpunkte der Hoehlen.
* `stadt/` Haeuser und Sachen von Daunendorf und Hohenfrost, aus dem laufenden Spiel uebernommen, siehe unten bei den neuen Haeusern. Neu sind ausserdem Schnee, Wald, Felskanten und Steg. In Hohenfrost bleibt auch das Pflaster (`stadt/hohenfrost/boden.png`).
* `wesen/` Winterra und Polarhorn aus dem Spiel, nur zur Ansicht.
* `pruefen.py NAME FIGUREN` rechnet nach, ob ein Teil auf Weg, Wasser, Fluss oder einer Figur steht und ob danach noch jedes Feld erreichbar ist. Ergebnis: ueberall 0 Treffer. Einzige Folge: am Gletschertor ist das leere Feld 25,6 neben dem Bogen nicht mehr erreichbar.

## Beim Einbau beachten
* `pruefen.py` nennt je Karte die Felder zum Sperren (neue Spuren der Bewohner auf bisher freien Feldern).
* Wortbloecke (`k_block`, Blauer Gang und Spaltenfeld) sind leer. Die Woerter schreibt weiterhin das Spiel, ebenso den Spruch in der Eiskathedrale.
* Bruecken im Blauen Gang und Spaltenfeld sind im Entwurf alle offen. Das Spiel schaltet sie wie bisher (`brueckeZu`).
* Eisstau und Weiche der Flusslinie, die Lawinen, der Eisbogen am Gletschertor und das Wetter in den sechs Kehren bewegen sich im Spiel. Hier sind sie nur als Standbild gezeichnet.
* Rodeltor (`r_tor`): man geht hindurch, nicht sperren.
* Zwei Schneemaenner in Hohenfrost standen im alten Bodenbild, sie sind jetzt eigene Teile bei 31,4 und 52,39.

## Haeuser neu gemalt (Fassung nach der Rueckmeldung des Besitzers)
Der Besitzer fand, dass die Haeuser neben der neuen Landschaft gar nicht anders aussehen. Darum sind jetzt alle Haeuser und kleinen Dinge beider Orte neu gemalt.
* `haeuser/ORT/ID.png` neue Bilder. Gleiche Bildgroesse, gleiche Lage, gleiche Nummern wie `stadt/ORT/ID.png`, sie koennen eins zu eins getauscht werden. Raster und Tueren aendern sich nicht.
* `haeuser/stuecke.json` Beschreibungen, `haeuser/vorlage/` altes Haus auf rosa Grund als Vorlage, `haeuser/roh/` gemaltes Bild, `haeuser/wahl.json` Wahl je Teil.
* `../haus_neu.py ORDNER [namen]` baut die Spielbilder: Zeichnung vom neuen Bild, Farbflaechen vom alten Haus.
* `karte.py` nimmt zuerst `haeuser/`, sonst `stadt/`. Schatten, Boden und nicht neu gemalte Teile kommen weiter aus `stadt/`.
* In Hohenfrost bleiben Boden, Eis und Badebecken aus dem alten Bild. Die Badenden haben eigene neue Bilder (193, 196, 200, Ente 205).
* Eigene Hausformen in Hohenfrost: alle gewoehnlichen Haeuser sind ersetzt, `haeuser/zeilen.json` sagt was in welchem Bild steht, `zeile.py [id]` baut die Bilder. Bildgroesse und Lage bleiben. Alle diese Haeuser sind Kulisse auf gesperrten Feldern (`|`), die 15 begehbaren Haeuser und ihre Tueren sind gleich geblieben. `zeile.py` fuellt die Luecken selbst mit Tannen, Bueschen, Holz und Eis, alles liegt auf gesperrten Feldern.
* `haeuser/hohenfrost/boden.png` (aus `boden_hell.py`) ersetzt `stadt/hohenfrost/boden.png`: die dunklen Durchgangskaesten der alten Tore sind heraus.
* Schneewehen an den Hauswaenden in Daunendorf stehen unter `gross` in `karten/daunendorf.json`, nichts davon muss gesperrt werden.
