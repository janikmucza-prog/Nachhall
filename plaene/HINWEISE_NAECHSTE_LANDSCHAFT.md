Aus dem anderen Chat (97e7abf, 29.12. 11:01 UTC), für Küste und Moor, erst nach Ja des Nutzers einbauen:
1. plan.sand = true: Weg und Boden an der Küste beide sandfarben, Grenze je Karte aus dem Farbstich der '='- und '.'-Felder mitteln.
2. Moor und Küste färben Teile über umfaerben nach (08_gebiete.js:64, bioDing in 08d): gemalte Bilder davon ausnehmen.
3. An der Küste werden Häuser nach hausBild noch einmal ersetzt (08d:140): gemalte merken und zurücksetzen.
4. haus kennt "*" als Auffangname.
5. Aufgemalte Fundstücke der Küste stehen als f_* unter streuen.
Zeiten dort alt/neu: Fundhafen 0,80/1,39, Quallenbucht 1,00/1,31, Gezeiten 0,51/1,42, Inselkette 1,25, Horchbucht 1,26 s: müssen unter 1,2 s. Fundhafen braucht 15 bis 20 ms je Bild, alt wie neu: beim Einbau mit beheben.

## Stufenland (Entwürfe 1684c7c, Ja des Besitzers am 29.12., Einbau und Hochladen nach der Startwelt)
- Werkzeug werkstatt/baukasten/stufen/karte.py, Karten terrassen, gipfel, nebeltreppe, windgrat, spiegelhof, drehhof. Teile auf begehbaren Feldern (Bienenkörbe, Schrank, Tafel, Kompass, Windorgel) verschieben oder sperren, vorher Wege prüfen. o_ernststein ist einen Punkt höher als o_lachstein.
- Quelle: origin/claude/figuren-wesen-design werkstatt/haeuser/terrassen, Kopie in scratchpad/w29/terrassen.
- Wolkenschafe erst nach der Aufgabe „Die Wolkenherde“ zeigen. Geländestufen sind nur gezeichnet, Raster bleibt begehbar.
- Weitere fünf Entwürfe 014991d (scratchpad/w29/stufen_neu2): wendelstein, zungengrat, gipfeldach, wolkenbank, zwischenstufe. Ja des Besitzers am 29.12., gleiche Fassung 29. Zunge liegt auf „_“ und muss unter den Figuren gezeichnet werden, Anlauf der Sprungstellen (netz) ganz prüfen, Teile auf begehbaren Feldern verschieben. Schonung, Stillwasser, Mooshang, Archiv fehlen noch.
- Fester Stand für alle elf Karten: 2c20e2b (w29/stufen_neu2 ist darauf gebracht). Sechs Karten ruhen ab 014991d (Quelle also w29/stufen_neu2 nehmen, Punkt für Punkt gleich, karte.py neuer).
- Park (schonung, stillwasser, mooshang und die neuen Zonen) erst nach Fassung 27 malen lassen, dem anderen Chat dann Bescheid geben.
- Leisenarchiv: Entwurf 2229a0d (w29/archiv), Innenraum. Ja des Besitzers am 29.12. (mit in Fassung 29). Tisch, Kiste, Glocke, Leiter, Gläser, Bücherstapel stehen auf begehbaren Feldern.
- Tieflicht: Entwurf 31cfc97 (werkstatt/baukasten/tief, elf Karten). Noch KEIN Ja. Felder unter Spuren und Säulen (Spalten 10, 11, 15, 16, Reihe 7) sperren, pruefen.py nennt sie; Riesenbett in der Stille vor den Figuren bis Reihe 22.
- Tieflicht NEU: fester Stand bd31301, zwölf Karten samt Wispersaal, karten/NAME.licht.json mit Lichtern. Noch KEIN Ja. Grabungszeichen über den Rand zeichnen. Der andere Chat macht Pause.
