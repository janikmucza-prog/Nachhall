# Kreaturen malen lassen (kostenlos, ohne Konto)

Läuft auf dem Rechner selbst, ohne Grafikkarte. Gemessen mit 4 Kernen: Vorderansicht in 384 Pixeln etwa 4,5 Minuten, Rückansicht mit Vorlage etwa 7 Minuten.

1. Python-Umgebung mit `stable-diffusion-cpp-python` (0.4.7), `pillow`, `numpy`.
2. Vier Dateien von huggingface.co in denselben Ordner laden (Lizenz laut Anbieterseite jeweils Apache 2.0):
   * `klein.gguf`: unsloth/FLUX.2-klein-4B-GGUF, flux-2-klein-4b-Q8_0.gguf
   * `qwen.gguf`: unsloth/Qwen3-4B-GGUF, Qwen3-4B-Q8_0.gguf
   * `vae.safetensors`: black-forest-labs/FLUX.2-klein-4B, vae/diffusion_pytorch_model.safetensors
   * `pixel_c.safetensors`: Limbicnation/pixel-art-lora, pytorch_lora_weights.comfyui.safetensors
3. Ordner `aus` anlegen, dann `python reihe.py j1.json` (Aufträge: Name, Startzahl, Breite, Stärke, Beschreibung, Vorlagen).
4. `python um.py aus/x.png aus/x_sp.png 100 14` macht daraus ein Spielbild (128 Pixel, freigestellt, wenige Farben).

`probe/` enthält die ersten Bilder der Donnermarder. Im Spiel wird davon noch nichts benutzt.
