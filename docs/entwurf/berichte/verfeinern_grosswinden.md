**Großwinden und Strohweiler (Goldheide): zweite Runde fertig, Bericht für den Kartenbauer**

Alle Punkte des Art Directors sind umgesetzt. Die 9 ist mein Ziel, das Urteil liegt bei ihm.

**Dateien**
- Projektdatei (die einzige geänderte): `/home/user/Nachhall/js/08h_stil_heide.js`
- Stadt: `/tmp/claude-0/s/377240241359/scratchpad/entwurf/grosswinden.js`, dazu `grosswinden.png` und `grosswinden_tafel.png` im selben Ordner. 56×46 Felder, 17 Häuser.
- Dorf: `/tmp/claude-0/s/377240241359/scratchpad/entwurf/grosswinden_dorf.js`, dazu `grosswinden_dorf.png` und `grosswinden_dorf_tafel.png`. 38×30 Felder, 8 Häuser, jedes in anderer Form.
- **Achtung, Quelle:** Die Stildatei entsteht aus Teilen in `/tmp/claude-0/s/377240241359/scratchpad/entwurf/gw2/` über `python3 flick.py`. Wer die Stildatei von Hand ändert, darf `flick.py` nicht mehr laufen lassen, sonst sind die Änderungen weg.

**Was sich geändert hat**
- **Häuser:** Neu sind Zwillingstürme, Taubenturm, Schleppdachhaus, Bockmühle, Backhaus mit Ofen, Wassermühle am Bach und Fasshaus.
- **Uhrturm:** Er steht frei auf der Wiese, sein Zifferblatt ist eine Sonnenblume.
- **Wasser:** Brücken sind gewölbt, mit Geländer auf beiden Seiten, Schatten und Feldsteinen. Die Ufer laufen glatt, der Bach geht mit Schilf bis an den unteren Kartenrand.
- **Wiesen:** Gemüsegarten, Obstwiese mit Bienenkörben, Trauerweide mit Gänsen, Wäscheleine, Hühner und Heuwagen. Pappeln stehen nur noch in Gruppen zu 2–3.
- **Strohweiler:** Angerdorf mit S-förmiger Gasse, Dorflinde mit Rundbank und Brunnen, ohne Teich.

**Bauformen: so wird gewählt**

Startzahl = `(x0*5 + yT*3) % 12`. x0 ist die linke Spalte, yT die unterste Zeile (Türzeile). Ein verschobenes Haus ändert also seine Form. Die Liste gilt für 0 bis 11.

| Stadt (`heidestadt`), Breite | Formen 0–11 |
|---|---|
| 4 | scheuer, korb, muetze, schlepp, rund, muehle, fass, bock, back, tauben, rad, zwilling |
| 5 | bock, muehle, rad, turm, muetze, fass, zwilling, korb, tauben, schlepp, rund, back |
| 6 | koerbe, scheuer, turmLaib, zwilling, rad, back, bock, muehleAnbau, schlepp, fass, laib, taubenLaib |
| 7 und mehr | laibTurm, scheuerKorb, back, muetzeLaib, rad, turmKoerbe, laibMuehle, gross, schleppKorb, zwillingAnbau, fass, laibBock |

| Dorf (`heide`), Breite | Formen für Startzahl % 8 = 0–7 |
|---|---|
| bis 4 | Korb, Schleppdach, Erdhaus, Moos-Rundkate, Kate, Fass, Schäferwagen, Heuhaus |
| ab 5 | Storchenkate, Heuhaus, Erdhaus, Grasdachkate, Rundkate mit Heuhaus, Pfostenscheune, Kate mit Heuhaus, Langkate |

- Die Höhe streckt Wand und Dach.
- Halle, Rasthaus und Krämer haben je Karte eine feste eigene Form.
- Die Wassermühle (`rad`) hat ihr Rad auf der Seite gegenüber der Tür. Liegt der Bach links, gehört die Tür nach rechts.

**Neue Möbel für `deko`** (alle brauchen `k`-Felder darunter; bei gerader Breite ist x das linke mittlere Feld)

| Möbel | Breite in Feldern |
|---|---|
| gemuesegarten (3 Reihen tief) | 5 |
| dorflinde, trauerweide, heuwagen, heidewaesche | 3 |
| huehner, gaense, schafe, bienenkoerbe | 2 |
| obstbaum (4 Sorten), muehlsteine | 1 |

`marktbude` 0 bis 3 sind vier verschiedene Stände. `dorflinde` ist nur für das Dorf gedacht. Die Wäscheleine heißt `heidewaesche`, weil der Sandstil schon eine `waescheleine` hat.

**Regeln für schöne Karten in diesem Land**
1. Keine Form doppelt. Nach jedem Verschieben die Startzahl neu prüfen.
2. Jede leere Wiese bekommt genau eine größere Sache, nicht mehrere kleine.
3. `B`-Felder immer als volles Rechteck mit Land auf beiden Seiten, sonst werden es flache Bohlen.
4. Wasser mindestens 2 Felder breit und mit versetzten Kanten, die Glättung macht daraus runde Ufer.
5. Laternen neben den Weg setzen, nicht darauf, sonst wirkt der Weg abgerissen.
6. Stadt: runder Platz mit Ringpflaster. Dorf: krumme Gasse aus `=`, kein See.

**Geprüft**
- `node --check` ist sauber. Die Seite lädt ohne Fehler.
- `kartentest`: 107 Karten in Ordnung.
- **Alte Orte:** Alle 107 vorhandenen Karten sind mit der Stildatei vor und nach dieser Runde Bildpunkt für Bildpunkt gleich. Eine Gegenprobe mit der neuen Stadt zeigt, dass der Vergleich Unterschiede erkennt.
- **Nacht:** Die Fenster der Stadt leuchten, verdeckte Fenster nicht mehr. Die Nachtfassung des Dorfs habe ich gerendert, aber nicht einzeln angesehen.
- **Rechenzeit:** Ein Hausbild braucht meist 5–40 ms. Darüber lagen einzelne auf der letzten Tafel: die ersten drei mit 180, 64 und 42 ms, ein weiteres mit 48 ms und die Halle mit 59 ms. Der erste Aufbau dauert bei der Stadt rund 2,3 s, beim Dorf rund 0,7 s.

**Offen für dich**
- Die Zielnamen in `tore` sind Platzhalter. Strohweiler hat ein Tor nach Großwinden (26,43), die Stadt aber noch keines zurück. Ihre Tore führen nach `windallee` und `mohnfelder`.
- Die Dorftore liegen jetzt oben und unten statt an den Seiten, wie im Bauplan verlangt.
- Beim Bau der Stadt überdecken Rasthaus, haus_h und haus_m je ein Wegfeld. Im Bild fällt das nicht auf, alle Türen sind erreichbar.
- Es wurde kein git-Befehl ausgeführt, der etwas ändert.