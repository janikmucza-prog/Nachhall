# Nachhall: Kampfregeln, wie das Spiel sie ausführt

Grundlage sind die Dokumente „Mechanik“ und „Attacken und Typen“. Hier steht, was das Spiel daraus macht, besonders dort, wo die Dokumente offen lassen, wie ein Baustein genau wirkt. Der Code dazu liegt in `js/07_kampf.js`.

## Schaden

`Schaden = (((2 × Level ÷ 5 + 2) × Stärke × Angriff ÷ Verteidigung) ÷ 50 + 2) × Typ-Bonus × Typwirkung × Feld × Volltreffer × Zufall`

- Typ-Bonus 1,5, wenn der Typ der Attacke zu einem Typ der Kreatur passt. Schlichte Attacken bekommen keinen.
- Typwirkung aus `inhalte/typen.json`: stark 2, Abwehr 0,5, eigener Typ 0,5, keine Immunität. Bei zwei Typen wird multipliziert. Zwei haben aber nur Legenden und ein paar seltene letzte Gestalten: `js/04e_typen.js` gibt jeder Art einen Typ, damit ein Gegensatz verlässlich wirkt. `node tools/typentest.js` prüft das.
- Volltreffer mit 1 zu 16 und Faktor 1,5. Zufall von 0,85 bis 1,00.
- Körperlich nutzt Angriff und Verteidigung, speziell nutzt Spezial-Angriff und Spezial-Abwehr.

## Reihenfolge

Erst zählt die Priorität der Attacke (Erstschlag vor normal vor Nachzug), dann das Tempo, bei Gleichstand der Zufall. Wechseln und Siegel werfen kommen vor der Attacke des Gegners.

## Die 15 Zustände

Zustände an der Kreatur (höchstens einer gleichzeitig):

| Zustand | Wirkung |
|---|---|
| Brand | verliert je Runde ein Achtel der Kraftpunkte, körperlicher Schaden halbiert |
| Durchnässt | Tempo halbiert |
| Umrankt | kann drei Runden nicht wechseln |
| Starre | setzt mit 25 Prozent aus |
| Frostbiss | spezieller Schaden halbiert |
| Fäule | Schaden steigt jede Runde um ein Sechzehntel |
| Dröhnen | Zustandsattacken misslingen, drei Runden |
| Geblendet | Genauigkeit mal 0,7, vier Runden |
| Furcht | schreckt mit 40 Prozent zurück, zwei Runden |
| Schlaf | setzt eine bis drei Runden aus |
| Gewimmel | verliert je Runde ein Sechzehntel |

Zustände an der Seite (bleiben beim Wechseln bestehen):

| Zustand | Wirkung |
|---|---|
| Rückenwind | Tempo der eigenen Seite verdoppelt, vier Runden |
| Rüstung | der nächste Treffer wird halbiert |
| Durchbruch | eigene Attacken ignorieren Schild und Rüstung, drei Runden |
| Geröll | liegt auf der Seite des Gegners: wer dort eingewechselt wird, verliert ein Achtel, mal Typwirkung von Fels |

## Bausteine der Attacken

| Baustein | So führt das Spiel ihn aus |
|---|---|
| `zustand` | löst den Zustand aus. Trägt das Ziel schon einen, bleibt der alte |
| `wert` | hebt oder senkt Wertstufen von minus 6 bis plus 6. `team` wirkt auf die Kreatur, die gerade kämpft |
| `heilen` | `selbst` heilt den Anwender, `team` heilt alle Kreaturen der eigenen Seite, auch die auf der Bank |
| `saugen` | der Anwender erhält den Anteil des Schadens als Kraftpunkte |
| `rueckstoss` | der Anwender verliert den Anteil des Schadens |
| `mehrfach` | zwei bis fünf Treffer |
| `schild` | wehrt in dieser Runde alles ab. Zweimal hintereinander gelingt es nur mit 50 Prozent, dann 25 |
| `feld` | siehe unten |
| `aufladen` | erste Runde Kraft sammeln, zweite Runde zuschlagen |
| `fest` | fester Schaden, unabhängig von Werten und Typ |
| `kp_rest` | je weniger eigene Kraftpunkte, desto stärker, bis zur doppelten Stärke |
| `nachahmen` | führt die letzte Attacke des Gegners aus |
| `wechsel_erzwingen` | wilde Kreaturen werden vertrieben, der Kampf endet. Sonst kommt eine zufällige andere Kreatur |
| `stufen_weitergeben` | der Anwender wechselt aus, die neue Kreatur übernimmt seine Wertstufen |
| `opfer` | der Anwender geht nach der Attacke zu Boden |

## Felder

Die Dokumente sagen nur „Feldeffekt für fünf Runden“. Das Spiel legt fest:

- Es gibt immer nur ein Feld. Ein neues ersetzt das alte.
- Ein Feld gehört der Seite, die es gelegt hat, und hält fünf Runden.
- Attacken des Feldtyps treffen für diese Seite um 30 Prozent stärker.
- Diese Seite ist gegen den Zustand des Feldtyps geschützt (im Glut-Feld kein Brand).
- Bei Sturm, Erz, Kraft und Fels wirkt stattdessen der Seitenzustand, solange das Feld liegt: Rückenwind, Rüstung gegen den ersten Treffer jeder Runde, Durchbruch, Geröll beim Gegner.

## Lernlisten

Nach „Wer was lernt“: 14 Attacken je Art bis Level 60, die meisten aus den Typen ihrer Anlage (`w.anlage`, die Typen aus den Artenlisten), dazu eine aus einem Nebentyp, der gegen einen Schwächetyp stark ist. Keine Art lernt aus einem Typ, gegen den sie schwach ist. Bei jeder Entwicklung kommt eine Attacke dazu, die nicht auf der Lernliste steht. Signaturattacken stehen in `inhalte/signaturen.json`. `node tools/lerntest.js` prüft das für alle 390 Arten.

## Animationen

Jede Attacke bringt ihr Rezept mit (`anim`): Bewegung des Anwenders, Form, Treffereffekt. Die Farbe ist die des Typs. Größe und Dauer richten sich nach der Stärke. Die Dauern sind gegenüber dem Dokument auf etwa 60 Prozent gekürzt, damit Kämpfe flott bleiben.

## Erfahrung und Tauschen

Erfahrung und Übung bekommt nur die Kreatur, die beim Sieg im Kampf steht. Beim Aufstieg wachsen alle sechs Werte. Bei Trainern fragt das Spiel nach jedem besiegten Gegner, ob man tauschen will, der Tausch kostet dann keine Runde. Die Frage steht auf „Bleiben“, damit niemand aus Versehen tauscht. Prüfen: `python3 tools/schnelltest.py EP`.
