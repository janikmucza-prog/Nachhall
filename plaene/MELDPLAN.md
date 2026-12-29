# Meldungen des Besitzers vom 28.12. (gehören zu Fassung 23)

Wortlaut des Besitzers:
1. „Im GipfelDorf wird man von den NPC angegriffen"
2. „In den Arenen ist auch immer nur ein Gegner abgesehen vom Arenaleiter"
3. „Ich würde mich mit dem Steuerkreuz auch gerne auf der Stelle drehen können, weil manchmal muss man sich ja in einer engen Ecke auch einfach nur mal um sich selbst drehen, ohne dass der Charakter dann gleich eine losläuft"
4. „Ich finde Karten und Aufgaben sollten irgendwie zusammen sein, links die Karte und rechts die Aufgaben"
5. „Wenn ich einen Ort auf der Karte auswähle, möchte ich dann auch gleich Optionen. Wie fliegen oder weg. Angezeigt bekommen."
6. „bei der Aufgabe des 16. Licht finde ich das letzte Licht im Irrweg nicht"

## Gemeinsame Regeln
- Es gelten die Regeln aus NEBENPLAN.md (gleicher Ordner): Texte auf dem Niveau des Bestands, keine Gedankenstriche, alte Orte bleiben im Aussehen, nirgends Schwarz, bedienbar mit Finger, Tasten und Kreuz, alte Spielstände laufen weiter, Rat, Lied und Enden unberührt, js/07_kampf.js, js/09_update.js und version.json nicht ändern.
- js/06_spiel.js darf hier geändert werden, aber nur für Punkt 3 und so klein wie möglich.
- Gleichzeitig bauen andere an js/08l_angeln.js, js/08l_beete.js, js/08l_revanche.js, docs/nebenbei.md, tools/schnelltest.py und am Tagebuch in js/08b_geschichte.js. Vor jeder Änderung die Datei frisch lesen, nur gezielte kleine Ersetzungen, nichts Fremdes zurücksetzen. Kein git commit, push, stash, checkout.
- Python: /tmp/claude-0/s/377240241359/scratchpad/venv/bin/python3. Hilfen zum Fotografieren: /tmp/claude-0/s/377240241359/scratchpad/meld/w.py mit licht.js und weg.js als Beispiel. Höchstens ein Browser je Bearbeiter, kein playwright install.
- Prüfungen gezielt auf den betroffenen Karten, nicht das ganze Spiel. Keine vorhandene Prüfung abschwächen. Wo sich das Verhalten gewollt ändert (kurzer Tipp dreht nur), wird das Testwerkzeug an die neue Bedienung angepasst und das offen genannt.

## A. Karte und Aufgaben auf einem Blatt, Ort wählen mit Möglichkeiten (Punkte 4 und 5)
Quelle: kartenMenue in js/08_gebiete.js, Aufgabenliste und Ziele in js/08b_geschichte.js und js/08c_aufgaben.js, windritt und landeplaetze in js/08g_hallen.js, Menüeinträge in js/06b_menue.js.
- Ein Blatt: links die Karte, rechts die Aufgaben. Rechts zuerst das Ziel der Geschichte, darunter die offenen Aufgaben, kurz und gut lesbar, mit Zeichen, ob sie zum gezeigten Blatt gehören. Wählt man rechts eine Aufgabe, springt links die Karte an den passenden Ort (auch auf ein anderes Blatt) und der Aufgabentext ist zu lesen. Verfolgen wie bisher.
- Wählt man links einen Ort, erscheinen sofort die Möglichkeiten dafür: „Hinfliegen" (nur wo der Windritt landen kann, mit kurzem ehrlichem Satz, wenn die Wegkunst fehlt, man drinnen ist oder dort noch nie war; im Dorf ohne eigenes Rasthaus ist es der nächste Landeplatz, dann heißt es auch so), „Weg zeigen" (zeichnet den Weg über die Ausgänge auf die Karte und merkt sich das Ziel; draußen sieht man danach unaufdringlich, welcher Ausgang der nächste ist, bis man da ist oder es abstellt; nur über Wege, die schon offen sind, sonst sagen, was fehlt), „Was gibt es hier" (die bisherige Seite mit Wesen, Häusern, offenen Aufgaben hier), „Zurück".
- Mit dem Finger: ein Tipp auf den Ort wählt ihn UND zeigt die Möglichkeiten. Nichts Vorhandenes geht verloren (Welt, Reiter der Länder, Fahne, Sterne, unbekannte Orte mit Hinweis). Geheime Orte werden nicht verraten.
- Der Menüpunkt heißt so, dass man beides darin erwartet. Im Tagebuch bleiben Ziel, Seiten, Revanchen und Briefe; der Reiter Aufgaben darf dorthin führen, aber nichts doppelt gepflegt werden.
- Lesbar auf dem kleinen Handy, hochkant und quer. Schrift nicht kleiner als bisher.

## B. Drehen, Dorfleute, Arenen (Punkte 1, 2, 3)
- Drehen: Steht die Figur und schaut woandershin, dreht ein kurzer Druck sie nur. Wird die Taste länger gehalten (Richtwert 7 bis 9 Bilder), läuft sie los. Schaut sie schon in die Richtung, geht sie sofort los. Aus dem Laufen heraus wechselt sie die Richtung ohne Verzögerung. Gilt für Tasten und Steuerkreuz auf dem Bildschirm, nicht fürs Ziehen und Tippen zum Laufen. Rennen, Rutschen auf Eis, Schieben, Absätze, Schwimmen, Türen und Rätsel laufen weiter. Muss sich flüssig anfühlen.
- Dorfleute: In Dörfern und Städten greift niemand ungefragt an. Im Gipfeldorf sind es Glockengießer Bim und Schneeschipper Karl. Spricht man sie an, fragen sie, ob man kämpfen möchte, mit eigenem Satz bei Ja und Nein. Alle Siedlungen durchsehen, nicht nur diese. Auf Wegen, in Höhlen und Hallen bleibt es, wie es ist.
- Arenen: Blätterdach, Stelzenried, Gipfeldorf und Pilzgarten haben nur einen Gegner vor dem Hüter, die fünf jüngeren Hallen je vier. Die vier alten bekommen zusammen drei (Blätterdach darf wegen der kleinen Halle zwei bis drei haben). Die Werkstätten von Berta und Rohrbert je zwei. Neue Leute mit eigenem Namen, Aussehen, Team passend zu Typ und Level der Halle, eigenem Satz vorher und nachher. Sie stehen so, dass man ihnen auf dem Weg begegnet, verstellen nichts und stören das Rätsel nicht (auch nicht auf alten Spielständen, die mitten in der Halle stehen). Räume und Aussehen bleiben, wie sie sind.
  Stärke nachmessen: Der Weg durch die Halle samt Hüter muss mit einem Team auf dem üblichen Stand gut schaffbar bleiben, besonders bei Imme ganz am Anfang.
  Die Revanchen führen eine Liste aller Trainer (TRAINER in js/08l_revanche.js, der Prüfabschnitt RE verlangt für jeden einen Eintrag): für neue Trainer dort Sätze ergänzen. Wer den Hüter schon besiegt hat, wird von neuen Leuten in der Halle nicht mehr angesprungen, darf sie aber ansprechen.

## C. Verdeckte Dinge (Punkt 6)
- Befund: Das dritte Licht der Aufgabe „Das sechzehnte Licht" liegt im Irrweg auf 9,19 vollständig unter den Baumkronen am unteren Rand. Man kann es aufheben (von 10,19 nach links), aber nicht sehen.
- Das Licht an eine gut sichtbare Stelle legen, die zur Geschichte passt. Wer die Aufgabe gerade offen hat, findet es dort (Flaggen bleiben gleich).
- Danach ALLE Aufgabendinge, Fundstücke, Briefe, Seiten, Laternen und sonstigen Dinge zum Ansprechen auf allen Karten im echten Bild messen: mit und ohne das Ding zeichnen und zählen, wie viel davon zu sehen ist (bei Tag, bei Nacht, im dicksten Nebel nach Freischaltung). Alles, was zu weniger als etwa der Hälfte zu sehen ist, so verschieben oder die verdeckende Krone oder Zier dort weglassen, dass man es sieht. Absichtlich Verstecktes nur dann lassen, wenn ein Text im Spiel einen klaren Hinweis darauf gibt. Auch Leute und Türen so prüfen.
- Die Messung als Werkzeug tools/sichttest.py behalten und in docs erwähnen.
- Aufgaben mit mehreren Fundorten durchsehen: Sagt der Text, wo noch etwas fehlt? Der Aufgabentext soll nennen, welcher Ort noch offen ist, wenn schon ein Teil gefunden ist.

## Nachtrag 28.12.: kurze Namen
Der Besitzer findet Namen im Spiel oft umständlich lang. Neue Leute, Orte, Dinge und Menüpunkte bekommen kurze Namen, höchstens 12 Zeichen (nur ein Vorname oder nur ein Beruf). Die vorhandenen Namen werden später gesammelt gekürzt, hier nicht anfassen.
