# Nachhall: Dateiformat für die Attacken

Diese Datei legt fest, wie die 330 Attacken aus dem Dokument „Attacken und Typen“ gespeichert werden, damit das Spiel sie ohne Nacharbeit laden und ausführen kann.

Wie das Spiel jeden Baustein ausführt, steht in `docs/kampfregeln.md`.

## Speicherort

Alle Attacken stehen in **einer** Datei:

`inhalte/attacken.json` im Repo https://github.com/janikmucza-prog/Nachhall

Gültiges JSON, Zeichensatz UTF-8, keine Kommentare. Die Datei ist eine Liste von Objekten, ein Objekt je Attacke.

## Ein Datensatz

```json
{
  "id": "glut_01",
  "name": "Glutsplitter",
  "typ": "glut",
  "art": "koerperlich",
  "staerke": 40,
  "genauigkeit": 100,
  "einsaetze": 30,
  "prio": 0,
  "ziel": "gegner",
  "platz": "koerper_leicht",
  "effekte": [],
  "anim": { "bewegung": "vorstoss", "form": "splitter", "treffer": "aufblitzen" }
}
```

| Feld | Erlaubte Werte |
|---|---|
| `id` | Typ, Unterstrich, laufende Nummer: `glut_01` bis `glut_20`, `schlicht_01` bis `schlicht_30`. Eindeutig. |
| `name` | Eigener Name, höchstens 14 Zeichen, damit er ins Kampfmenü passt |
| `typ` | `glut` `flut` `ranke` `fels` `sturm` `funke` `frost` `moder` `kraft` `schall` `licht` `schatten` `traum` `erz` `schwarm` `schlicht` |
| `art` | `koerperlich` `speziell` `zustand` |
| `staerke` | 0 bei `zustand`, sonst 40 bis 120 |
| `genauigkeit` | 70 bis 100 |
| `einsaetze` | 5 bis 30 |
| `prio` | `1` Erstschlag, `0` normal, `-1` Nachzug |
| `ziel` | `gegner` `alle_gegner` `selbst` `team` |
| `platz` | Platz im Raster, siehe unten |
| `effekte` | Liste aus den Bausteinen unten, leer wenn es keinen Zusatzeffekt gibt |
| `anim` | Rezept aus dem Baukasten, siehe unten |

## Plätze im Raster

Je Typ 20 Attacken, jeder Platz genau einmal:

`koerper_leicht` `koerper_mittel` `koerper_stark` `koerper_gewaltig`
`spezial_leicht` `spezial_mittel` `spezial_stark` `spezial_gewaltig`
`erstschlag` `mehrfach`
`effekt_zustand` `effekt_wert` `effekt_saugen`
`zustand_typ` `zustand_staerken` `zustand_feld`
`schutz_schild` `schutz_hilfe`
`signatur_1` `signatur_2`

Für die 30 schlichten Attacken: `schaden` (8), `wert` (6), `hilfe` (6), `besonders` (6), `notfall` (4).

## Effekte

Nur diese Bausteine verwenden. Freier Text kann vom Spiel nicht ausgeführt werden.

| Baustein | Bedeutung |
|---|---|
| `{"was":"zustand","wert":"brand","chance":30}` | Löst einen Zustand beim Ziel aus. `chance` in Prozent. |
| `{"was":"wert","wert":"angriff","stufen":-1,"wen":"gegner","chance":100}` | Hebt oder senkt einen Wert um Stufen. `wen`: `gegner` `selbst` `team` |
| `{"was":"heilen","prozent":50,"wen":"selbst"}` | Heilt einen Anteil der maximalen Kraftpunkte. `wen`: `selbst` `team` |
| `{"was":"saugen","prozent":50}` | Der Anwender erhält diesen Anteil des Schadens als Kraftpunkte. |
| `{"was":"mehrfach","min":2,"max":5}` | Trifft mehrmals. |
| `{"was":"schild"}` | Schutz für eine Runde. |
| `{"was":"feld","wert":"geroell","runden":5}` | Feldeffekt für mehrere Runden. |
| `{"was":"rueckstoss","prozent":25}` | Der Anwender nimmt diesen Anteil des Schadens selbst. |
| `{"was":"aufladen"}` | Braucht eine Runde zum Aufladen. |
| `{"was":"fest","schaden":40}` | Fester Schaden, unabhängig von Werten. |
| `{"was":"kp_rest"}` | Schaden nach den verbliebenen Kraftpunkten des Anwenders. |
| `{"was":"nachahmen"}` | Ahmt die letzte Attacke des Gegners nach. |
| `{"was":"wechsel_erzwingen"}` | Der Gegner muss wechseln. |
| `{"was":"stufen_weitergeben"}` | Gibt die eigenen Wertstufen an die eingewechselte Kreatur weiter. |
| `{"was":"opfer"}` | Der Anwender geht zu Boden. |

Werte für `zustand` und `feld`, einer je Typ:

| Typ | Zustand |
|---|---|
| glut | `brand` |
| flut | `durchnaesst` |
| ranke | `umrankt` |
| fels | `geroell` |
| sturm | `rueckenwind` |
| funke | `starre` |
| frost | `frostbiss` |
| moder | `faeule` |
| kraft | `durchbruch` |
| schall | `droehnen` |
| licht | `geblendet` |
| schatten | `furcht` |
| traum | `schlaf` |
| erz | `ruestung` |
| schwarm | `gewimmel` |

Werte für `wert`: `angriff` `verteidigung` `spezangriff` `spezabwehr` `tempo` `genauigkeit` `ausweichen`.

## Animation

| Schlüssel | Erlaubte Werte |
|---|---|
| `bewegung` | `vorstoss` `sprung` `schuetteln` `aufladen` `zurueckweichen` `drehen` `stampfen` `aufleuchten` |
| `form` | `kugel` `strahl` `welle` `splitter` `wirbel` `regen` `bodenriss` `ring` `schnitt` `wolke` |
| `treffer` | `aufblitzen` `wackeln` `zurueckstossen` `einfaerben` `verdunkeln` `beben` |

Das Typ-Kleid ergibt sich aus `typ` und wird nicht eigens gespeichert.

## Prüfung vor der Abgabe

- 330 Einträge: 20 je Typ und 30 schlichte
- jede `id` und jeder `name` kommt nur einmal vor
- je Typ ist jeder der 20 Plätze genau einmal belegt
- kein Name stammt aus einem bestehenden Spiel
