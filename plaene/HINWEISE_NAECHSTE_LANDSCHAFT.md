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
