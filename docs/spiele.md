# Kleine Spiele zu zweit

Für zwischendurch, in einem Fenster über der Welt. Start: Menü, Zu zweit, Zusammen spielen, oder den Freund ansprechen.

- `js/08z_spiele.js` ist der Rahmen: fragen, annehmen, Regeln, Abriss der Verbindung, Ende, Nochmal. Die Schnittstelle steht im Kopf der Datei.
- `js/05p_*.js` sind die Regeln, rein gerechnet, ohne Bild und Netz. `js/08z_*.js` sind Ablauf und Bild.

| Spiel | Wer entscheidet |
|---|---|
| Leuchtspur (`leuchtspur`) | Der Gastgeber gibt jeden Schritt vor, der Gast rechnet ihn nach |
| Dunkles Labyrinth (`dunkel`) | Das Gerät des Läufers. Das Labyrinth entsteht auf beiden aus derselben Zahl und ist immer zu schaffen |

## Neues Spiel
Regeln nach `js/05p_name.js`, Ablauf nach `js/08z_name.js` mit `SPIELE.neu({ ... })`, beide in `index.html`. Fragen, Menü und Ende kommen von allein.
Jede Nachricht geht durch `pruefe`. `melde` schickt jede Sekunde den ganzen eigenen Stand, damit nach einem Abriss nichts fehlt.

Bilder: `python3 tools/glutflutbogen.py …/glutflut/spiele spiele` packt sie nach `grafik/spiele.webp`. `SPIELE.bild(name)` gibt ein Stück oder null, solange es lädt. Dann zeichnet das Spiel schlicht selbst.

Prüfen: `node tools/spieletest.js` (Regeln), `tools/schnelltest.py SP` (ohne Netz), `tools/zuzweittest.py` (zwei Browser).
