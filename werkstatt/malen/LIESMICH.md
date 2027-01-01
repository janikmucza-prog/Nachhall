# Kreaturen malen und ins Spiel bringen

Alle Kreaturen, auch die neun Starter (Nr 1 bis 9, `entwurf_8.json`), werden gemalt und dann in kleine Spielbilder umgerechnet.

1. **Entwurf:** `entwurf/entwurf_1..7.json`. Je Kreatur Idee, Farben, Höhe und die englische Beschreibung für vorn und hinten.
2. **Malen:** `KOPFDATEI=datei python wolke.py KONTO vorn|hinten STARTZAHL [nr ...]`. Malt über Cloudflare Workers AI (FLUX.2 klein 4B, Apache 2.0), wenige Sekunden je Bild. Das Gratiskontingent reicht für etwa 380 Vorderseiten oder 310 Rückseiten am Tag und beginnt um 0 Uhr UTC neu. Der Schlüssel gehört nie ins Projekt.
3. **Einbauen:** Eintrag in `einbau.json` (Augen für das Blinzeln, Glanzfarben, Höhe; alle Felder stehen oben in `einbau.py`), dann `python einbau.py`. Das schreibt `js/02e_gemalt.js`. Unveränderte Kreaturen kommen aus dem Ordner `zwischen/`.
4. **Ansehen:** `node blick.js Name ... --raus bild.png` zeigt sie so, wie das Spiel sie zeichnet.

**Rückseiten:** `DREHEN=1 python wolke.py KONTO hinten ZAHL nr ...` liefert die besten Bilder. Mit `SATZ="..."` lässt sich der Auftrag selbst schreiben, falls der Dienst eine Kreatur ablehnt oder sie wieder nach links schaut.

**Blick ändern:** Mit `FLICKDATEI=datei.json python wolke.py KONTO flick ZAHL nr ...` ein Bild nachbessern lassen, dann `python augen.py auswahl.json ZIELZAHL`. Das übernimmt nur die Augen, Maul, Zähne und Beine bleiben Punkt für Punkt stehen. Erste Stufe süß, zweite frech, dritte ernst.

**Parkwesen und Vorstufen aus dem Ei** (Nr 387 bis 399, `entwurf_9.json`): gemalt wie alle anderen. Damit man sie sieht, müssen ihre alten Handbilder aus: in `js/06e_park_bild.js` und `js/06e_kueken_bild.js` `const NEU = {}` setzen, in `06e_park_bild.js` dazu `IST = (nr) => !!NEU[WESEN[nr].name]`. Dann laufen sie mit dem gewöhnlichen Gang aus `06d_begleiter.js`. Räkel darf dabei nicht hüpfen, es hat eine Pfütze unter sich und soll treiben. Die kleinen Eigenarten im Stehen gibt es für die gemalten Bilder nicht.

Nur was in `einbau.json` steht, ist im Spiel. Für alle anderen gilt die ältere Zeichnung.

## Ohne Konto auf dem eigenen Rechner

Langsamer: ohne Grafikkarte, gemessen mit 4 Kernen: Vorderansicht in 384 Pixeln etwa 4,5 Minuten, Rückansicht mit Vorlage etwa 7 Minuten.

1. Python-Umgebung mit `stable-diffusion-cpp-python` (0.4.7), `pillow`, `numpy`.
2. Vier Dateien von huggingface.co in denselben Ordner laden (Lizenz laut Anbieterseite jeweils Apache 2.0):
   * `klein.gguf`: unsloth/FLUX.2-klein-4B-GGUF, flux-2-klein-4b-Q8_0.gguf
   * `qwen.gguf`: unsloth/Qwen3-4B-GGUF, Qwen3-4B-Q8_0.gguf
   * `vae.safetensors`: black-forest-labs/FLUX.2-klein-4B, vae/diffusion_pytorch_model.safetensors
   * `pixel_c.safetensors`: Limbicnation/pixel-art-lora, pytorch_lora_weights.comfyui.safetensors
3. Ordner `aus` anlegen, dann `python reihe.py j1.json` (Aufträge: Name, Startzahl, Breite, Stärke, Beschreibung, Vorlagen).
4. `python um.py aus/x.png aus/x_sp.png 100 14` macht daraus ein Spielbild (128 Pixel, freigestellt, wenige Farben).

`probe/` enthält die ersten Versuche.
