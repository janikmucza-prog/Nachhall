# Goldheide (neun Karten)

Nur Entwürfe, nichts davon läuft im Spiel. `karte.py NAME ZIEL.png [FIGUREN.json]` setzt eine Karte auf dem echten Raster zusammen, `pruefen.py NAME FIGUREN.json` rechnet nach, ob eine Spur auf einem Weg oder einer Figur steht, und nennt die Felder zum Sperren.
Reihenfolge beim Neubauen: `klein.py` (in werkstatt/unterblau, mit ORDNER), dann `nachputzen.py`, dann `karte.py`.

Schalter in `karten/NAME.json`:

* `rand`: `korn` (Lerchenweg), `mais` (Scheuchenfeld), `hecke` (außen Hecke, dahinter Korn), `traum` (Ernteglück), `nest` (Nesthof, die Wand ist aus Ästen gerechnet, `nest` nennt die Mitte).
* `stoppel`: ab welchem Wert tief im Korn abgeerntete Felder mit Ballen und Garben liegen (im Mais sind es Kürbisse und Sonnenblumen).
* `baeume`, `baumdichte`, `waldrand`, `gitter`: welche Bäume, wie viele, ob sie in Reihen stehen. Über Häusern, `beete` und Figuren wächst nichts Hohes.
* `gras`: welche Pflanze in welchem Bereich das hohe Gras ist, die Blumeninseln im Mohn kommen daher.
* `tore` (Alter Kanal): Schleusentore, letzte Zahl 0 ist zu (Brücke), 1 ist offen. Im Spiel schaltet das der Spielstand.
* `zaun` (Nesthof): runde Koppel. Das große Nest liegt flach, man läuft hindurch.
* `stadt`: Strohweiler und Großwinden behalten ihre Häuser und Sachen (`stadt/`, aus dem laufenden Spiel geholt, Fassung 28). Neu sind Gras, Korn, Hecken, Bäume. In Großwinden bleiben auch Pflaster, Brücken und Ufer.

Die Scheuchen (`v_*`) stehen an ihrem ersten Platz aus HEIDE_SCHEUCHEN, `v_vogt` vor der Mühlentür. Kein Bild trägt Schrift.
