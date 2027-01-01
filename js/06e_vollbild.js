'use strict';
// ===================================================================
// NACHHALL  -  Vollbild auf dem iPad quer: Die Welt füllt den ganzen Schirm, die Tasten liegen durchsichtig darüber
// Das Spiel malt weiter in 240 x 160. Zwei Leinwände liegen übereinander:
//   #bild   die Welt, so groß, dass sie den Schirm deckt. Was links und rechts oder oben und unten übersteht, sieht man nicht.
//           RAND sagt, wie viel das je Seite ist, in Punkten von 480 x 320. Die Kamera (weltKamera) darf um so viel weiter, darum bleibt jeder Rand der Karte zu sehen. RAND.oben ist der Platz für die Uhr des iPads, in Punkten von 240 x 160
//   #tafel  Gespräche, Auswahl, Kampf und Titel, ganz und unverzerrt zwischen Kreuz und A/B. Füllt ein Fenster sie aus, steht sie in der Mitte und die Welt wird dunkel.
//           Ein Fenster mit anOben: true hat seine Leiste am oberen Rand, dann steht die Tafel oben.
// Ohne Vollbild ist RAND null, es gibt nur #bild, und alles ist wie immer.
//
//   VOLL.an            gerade Vollbild            VOLL.taugt()       dieser Schirm kann es        VOLL.gewollt(), VOLL.setze(an)   der Schalter in den Optionen
//   VOLL.groesse()     aus groesse(): true, wenn Vollbild die Größen gesetzt hat                  VOLL.flaeche()    die Leinwand, auf die gerade getippt wird
//   VOLL.beginn(), VOLL.vorn(), VOLL.fertig()     aus bild(): Welt, dann Tafel, dann aufräumen
//   VOLL.oben(fn)      Schilder am oberen Rand der Welt ganz ins Sichtbare rücken                 VOLL.unten(fn)    eine Zeile am unteren Rand auf die Tafel malen
// ===================================================================
const RAND = { x: 0, y: 0, oben: 0 }, VOLL = { an: false };
function weltKamera(k, s) {
  const achse = (gross, sicht, rand, punkt) => gross <= sicht - 2 * rand ? -Math.floor((sicht - gross) / 2) : Math.round(Math.max(-rand, Math.min(gross - sicht + rand, punkt + 16 - sicht / 2)));
  return [achse(k.w * K2, 480, RAND.x, s.px * 2), achse(k.h * K2, 320, RAND.y, s.py * 2) - (k.kamera || 0)];
}
{
  const MEHR = 0.15, SCHMAL = 621;                     // höchstens so viel der Welt darf überstehen, sonst bleibt lieber ein Streifen
  let tafel = null, T = null, welt = null, benutzt = false, lage = '', kopf = null, ganz = false, platz = null;
  const halb = (v) => Math.round(v * 2) / 2;
  VOLL.taugt = () => innerWidth > innerHeight && innerHeight >= SCHMAL && !matchMedia('(hover: hover) and (pointer: fine)').matches; VOLL.gewollt = () => OPT.voll !== false; VOLL.setze = (an) => { OPT.voll = !!an; groesse(); };
  VOLL.flaeche = () => VOLL.an && (UI.length || K || modus === 'titel') ? tafel : cv;

  function legeTafel() { if (!VOLL.an) return; const { x, b, h, uhr, unten } = platz, y = ganz ? (innerHeight - h) / 2 : UI.length && UI[UI.length - 1].anOben ? uhr + 8 : innerHeight - h - 8 - unten, neu = [x, y, b, h, ganz].join(); if (neu === lage) return; lage = neu; Object.assign(tafel.style, { left: halb(x) + 'px', top: halb(y) + 'px', width: halb(b) + 'px', height: halb(h) + 'px' }); document.body.classList.toggle('tafelganz', ganz); }
  VOLL.groesse = () => {
    const an = VOLL.taugt() && VOLL.gewollt(); if (an !== VOLL.an) { VOLL.an = an; document.body.classList.toggle('voll', an); lage = ''; cv.style.translate = ''; if (!an) { RAND.x = RAND.y = RAND.oben = 0; ganz = false; document.body.classList.remove('tafelganz'); if (welt) ctx = welt; } } if (!an) return false;
    if (!tafel) { tafel = document.getElementById('tafel'); T = tafel.getContext('2d'); } welt = cv.getContext('2d');
    const B = innerWidth, H = innerHeight, f = Math.min(Math.max(B / LW, H / LH), B / LW / (1 - MEHR), H / LH / (1 - MEHR)), sc = Math.max(4, Math.min(8, 2 * Math.ceil(f * (devicePixelRatio || 1) / 2 - 0.02)));
    RAND.x = Math.max(0, Math.floor(240 - B / f)); RAND.y = Math.max(0, Math.floor(160 - H / f)); const innen = getComputedStyle(document.getElementById('seite')), uhr = parseFloat(innen.paddingTop) || 0, unten = parseFloat(innen.paddingBottom) || 0; RAND.oben = uhr / f; cv.style.width = LW * f + 'px'; cv.style.height = LH * f + 'px'; cv.style.imageRendering = 'auto';
    if (sc !== SC || cv.width !== LW * sc) { SC = sc; cv.width = LW * sc; cv.height = LH * sc; } if (tafel.width !== cv.width) { tafel.width = cv.width; tafel.height = cv.height; }
    const k = H >= 900 ? 1.2 : 1, links = mitKreuz ? 162 * k + 24 : 12, rechts = 92 * k + 22, b = Math.min(B - links - rechts, (H - 24 - uhr - unten) * 1.5); document.body.style.setProperty('--v', k); platz = { uhr, unten, b, h: b / 1.5, x: links + (B - links - rechts - b) / 2 }; lage = ''; legeTafel(); return true;
  };

  const richte = (c) => { ctx = c; c.setTransform(SC, 0, 0, SC, 0, 0); c.imageSmoothingEnabled = false; };
  VOLL.beginn = () => { if (!VOLL.an) return; if (benutzt) { T.setTransform(1, 0, 0, 1, 0, 0); T.globalAlpha = 1; T.clearRect(0, 0, tafel.width, tafel.height); benutzt = false; } richte(welt); if (modus === 'titel') { const b = kampfHintergrund(true); welt.drawImage(b, 0, 0, b.width, b.height, -20, 0, 280, 160); } };
  VOLL.vorn = () => { if (!VOLL.an || ctx === T) return; richte(T); benutzt = true; };
  VOLL.fertig = () => {                                // deckt das oberste Fenster die Ecke, ist es ein ganzes Bild. Nachgesehen wird nur, wenn sich etwas geändert hat
    if (!VOLL.an) return; const o = K || modus === 'titel' ? 'bild' : UI.length ? UI[0] : null; if (o && o !== 'bild' && (o !== kopf || bildNr % 30 === 0)) { const n = T.getImageData(6, 6, 1, 1).data[3] > 0; if (n !== ganz) ganz = n; } else if (o === 'bild') ganz = true; else if (!o) ganz = false; kopf = o; legeTafel(); ctx = welt;
  };
  VOLL.oben = (fn) => { if (!VOLL.an) return fn(); const q = 1 - RAND.x / 240; ctx.save(); ctx.translate(RAND.x / 2, RAND.y / 2 + RAND.oben); ctx.scale(q, q); try { fn(); } finally { ctx.restore(); } };
  VOLL.unten = (fn) => { if (!VOLL.an || ctx !== welt) return fn(); VOLL.vorn(); try { fn(); } finally { ctx = welt; } };
  VOLL.punkt = (e) => { const c = VOLL.flaeche(), r = c.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * LW, y: (e.clientY - r.top) / r.height * LH }; };
}
