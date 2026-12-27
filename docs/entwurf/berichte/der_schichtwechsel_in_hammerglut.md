**Halle „Der Schichtwechsel“ (`halle_asche`) ist gebaut und durchgespielt.** Offen sind die Tür in Hammerglut und die Aufbauzeit: Beim Betreten ohne Vorarbeit liegt sie über den geforderten 200 ms.

Gesamtbild: `/tmp/claude-0/s/377240241359/scratchpad/unikat/fertig/halle_asche.png`

## Dateien
Nur diese zwei geschrieben, kein Git:
- `/home/user/Nachhall/js/05f_halle_asche.js`: Karte, Leute, Gleise, Weichen, Gussfelder, fünf Figurenlooks
- `/home/user/Nachhall/js/08j_halle_asche.js`: Bild, Rätsel, Ereignisse, Hüterin, Lied, Kampfbild

## Was gebaut ist
- **Raum:** Hufeisenhöhle, 35x27 Felder, mit einem riesigen Schmelzkessel auf einem Ofenkranz in der Mitte. Der Boden ist ein einziges Bild aus Schlackeplatten, die im Bogen um den Kessel liegen. Die Wände sind Basaltsäulen, die Ufer rund.
- **Lava und Licht:** Die Lava fließt sichtbar unter dem Bild. Der Raum ist dunkel, das Licht kommt von Glut und Lampen.
- **Bühnen:** Jede hat ihren eigenen Boden: eisernes Zahnrad, Kohlenstaub, Formsand mit Goldspritzern, Glutgitter, Fassdeckel, Kreidestriche, Bronzering mit Flamme.
- **Einrichtung:** 15 eigene Möbelarten, z. B. Stechuhr, Spinde, Amboss, glühende Barren, Kaffeekessel und ein Sessel in Folie. Nur die Grubenlampe steht viermal da, die Spinde sind drei verschiedene. Dazu Loren, Weichenlaternen, Hebel und Räder.
- **Rätsel:** Zwei Loren fahren mit der Figur darin. Drei Weichen haben Laterne und Lauflicht, ihre Hebel liegen auf anderen Bühnen. Drei rote Räder gießen Schlacke, die 14 Schritte trägt. Schmilzt sie unter den Füßen, springt man ans Ufer zurück. Steht eine Lore woanders, ruft man sie per Glocke.
- **Schüler:** Nele Niete, Koks-Kalle, Gunda Guss, Fritz Funke (Level 46 bis 48).
- **Hüterin:** Fay Erabend, die seit elf Jahren auf ihre Ablösung wartet (Level 47 bis 50, 4600 Münzen). Sie hat eine Rede vor und nach dem Kampf und einen Text für später und ruft `verleiheZeichen('zeichen_asche','Glutzeichen')` auf. Danach fährt eine „Feierabendlore“ als Abkürzung zwischen Eingang und Leitstand.
- **Sonst:** Hinweistafel und drei Funde (Starker Sud, Glutkern, Goldsiegel).

## Geprüft
- `node --check` ist sauber. `vielfalt.js` meldet nichts. `kartentest.js` meldet für diese Halle nur „hat keine Tür“.
- **Echter Durchlauf** in Playwright mit Tastendrücken, Probekarte nur im Speicher: hinein, alle vier Schüler, alle Funde, ganzes Rätsel, Kampf gegen Fay, Abkürzung, hinaus. Alle 37 Prüfpunkte ok, keine Codefehler. Das Team war Level 100 und wurde im Kampf laufend geheilt. Der Durchlauf belegt also den Ablauf, nicht die Schwierigkeit.
- **Speichern und Laden auf der Kruste:** Man steht danach sicher am Ufer.
- **Festsitzen:** Ein Suchlauf über alle 22 erreichbaren Zustände fand überall einen Weg zum Ausgang und zur Hüterin.
- **Zufallstasten** über gut 33.000 Bilder mit 42-mal Laden: keine Codefehler, nie auf einem falschen Feld. Ein gemeldeter „Hänger“ war mein zu strenger Test und ist erklärt.
- Bilder in mehr als vier Runden in ganzer Größe und in Spielgröße angesehen und nachgebessert.

## Offen
- **Aufbauzeit:**

| Fall | Zeit |
|---|---|
| Erstes Betreten ohne Vorarbeit | 330 bis 440 ms, bei voller Last auch über 700 ms |
| Reiner Neuaufbau, wenn der Code schon gelaufen ist | rund 150 bis 180 ms |
| Danach, nur Dinge neu | etwa 2 ms |

  Der Rechner war beim Messen stark belastet, ohne Last habe ich keinen Wert. Zum Ausgleich malt das Spiel in Etappen vor, sobald man auf der Karte mit der Hallentür stillsteht. Im Test blieben beim Betreten dann noch 25 ms.
- **Bildtakt:** etwa 9 ms je Bild unter Last, `halle_heide` zum Vergleich 4,5 ms.
- **Schwierigkeit** von Fay mit einem normalen Team um Level 47 ist nicht getestet.

## Nötige Anschlüsse
- In der Stadt `hammerglut` `'halle_asche'` in `tueren` eintragen. Die Matte liegt bei (6,26), man kommt bei (6,25) an. Das Vormalen hängt an dieser Tür und braucht nichts weiter.
- Falls Hammerglut Kartenhinweise oder Ziele hat, die Halle dort ergänzen.

**Ereignisse:** `schichtTafel, schichtUhr, schichtSpind, schichtKohle, schichtLampe, schichtHelme, schichtTunnel, schichtAmboss, schichtBarren, schichtTrog, schichtGuss, schichtKessel, schichtKaffee, schichtBrote, schichtEnde, schichtPult, schichtSessel, schichtKaktus, schichtHebel, schichtRad, schichtLore, fayErabend`

**Speicherflaggen:** alle mit `schicht_`, wichtig sind `w1` bis `w3` (Weichen), `l1`/`l2` (Loren) und `ufer`. **Lied:** `LIEDER.schicht`.

## Fremder Fehler, nur gemeldet
`kartentest.js` zeigt derzeit 6 Fehler; die angezeigten betreffen `halle_frost` (Fund und Figuren über das Eis nicht erreichbar). Vermutlich arbeitet dort noch jemand.