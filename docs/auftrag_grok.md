# Auftrag für Grok: Texte für Nachhall

Du hilfst bei einem eigenen Sammel-Rollenspiel mit dem Arbeitstitel **Nachhall**. Deine Aufgabe sind reine Texte. Am Programmcode änderst du nichts.

## Wo alles liegt

Repo: https://github.com/janikmucza-prog/Nachhall

Lies zuerst:

- `docs/welt.md` (Figuren, Orte, Begriffe, Typen)
- `docs/kreaturen_liste.md` (alle 386 Kreaturen mit Nummer, Name, Typen, Gestalt, Stufe)

## Wohin du speicherst

Nur in den Ordner `inhalte/` im Repo. Genau diese drei Dateien, keine anderen:

1. `inhalte/chronik_texte.json`
2. `inhalte/dialoge_gruenwirr.json`
3. `inhalte/briefe_mentorin.json`

In jeder Datei stehen schon Beispiele. Behalte das Format exakt bei und ergänze die Einträge. Gültiges JSON, Zeichensatz UTF-8, keine Kommentare in den Dateien.

Wenn du nicht ins Repo schreiben kannst: Lege die drei Dateien lokal im Ordner `Nachhall/inhalte/` ab und sag Jari Bescheid, er gibt sie weiter.

## Aufgabe 1: Chroniktexte (wichtigste Aufgabe)

Datei `inhalte/chronik_texte.json`. Ein Eintrag je Kreatur, Schlüssel ist die Nummer aus der Liste als Text, also `"1"` bis `"386"`.

- Höchstens 110 Zeichen je Text, ein bis zwei kurze Sätze.
- Passt zu Name, Typen und Gestalt aus der Liste. Entwicklungsstufen einer Reihe dürfen aufeinander anspielen.
- Ton: verspielt und warm, gern trocken witzig. Etwa jeder zehnte Text darf leise auf das Thema Erinnern und Vergessen anspielen.
- Keine Kampfwerte, keine Zahlen, keine Anrede des Spielers.

## Aufgabe 2: Dialoge für die erste Region

Datei `inhalte/dialoge_gruenwirr.json`. Eine Liste von Objekten mit `ort`, `figur` und `text`.

- `ort` ist einer von: Wurzelheim, Farnpfad, Lianenfurt, Dickichtweg, Blätterdach.
- `figur` ist eine kurze Beschreibung, zum Beispiel „Fischer am Steg“.
- `text` ist eine Liste von ein bis drei Textfeldern, jedes höchstens 120 Zeichen.
- 12 Figuren je Ort, also 60 Einträge.
- Jeder Ort hat ein kleines eigenes Problem mit einer Kreatur (Beispiel aus dem Konzept: ein Dieb, der nur linke Schuhe stiehlt). Drei bis vier Figuren je Ort sprechen darüber, der Rest redet über Alltag, Wetter, Kreaturen, Gerüchte.
- In jedem Ort erwähnt genau eine Figur die Zunft der Leisen, komisch und nicht bedrohlich.

## Aufgabe 3: Briefe der Mentorin

Datei `inhalte/briefe_mentorin.json`. Eine Liste von Objekten mit `nr`, `fundort` und `text`.

- 20 Briefe von Ilva Kritz, nummeriert ab 1.
- `fundort` ist einer der fünf Orte oben.
- Höchstens 300 Zeichen je Brief. Zerstreut, liebevoll, voller Abschweifungen.
- Jeder Brief enthält genau eine beschriebene Kritzelei in eckigen Klammern, zum Beispiel `[Kritzelei: ein Hut mit Fragezeichen]`.
- Der Platzhalter `{SPIELER}` steht für den Namen der Spielfigur.
- In den Briefen 15 bis 20 deutet sich an, dass Ilva vor Jahren etwas Großes versehentlich angestupst hat. Nicht auflösen.

## Feste Regeln für alles

- Alles ist eigene Schöpfung. Keine Namen, Figuren, Orte, Sprüche oder Begriffe aus Pokémon oder anderen Spielen, Filmen und Büchern.
- Nutze nur die Begriffe aus `docs/welt.md`: Chronik, Binden, Siegel, Halle, Hüter, Zeichen, Rasthaus, Gehege, Wegkunst.
- Deutsch, Du-Form in Dialogen, keine Gedankenstriche, keine Emojis.
- Erfinde keine neuen Kreaturennamen. Wenn eine Kreatur vorkommt, nimm einen Namen aus der Liste.
- Ändere keine Datei außerhalb von `inhalte/`.

## Abgabe

Wenn du fertig bist, nenne je Datei die Zahl der Einträge und prüfe selbst, dass jede Datei gültiges JSON ist und kein Text die Zeichengrenze überschreitet.
