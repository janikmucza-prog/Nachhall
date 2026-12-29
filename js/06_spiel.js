'use strict';
// ===================================================================
// NACHHALL  -  Spielkern: Eingabe, Anzeige, Welt, Kampf, Menues, Spielstand
// ===================================================================
const LW = 240, LH = 160, SCHRIFT = "'DotGothic16','Trebuchet MS',Verdana,sans-serif", SGR = 1.12, SPEICHER = 'nachhall_spielstand_v1';
let cv, ctx, SC = 4, bildNr = 0;
let SP = null;                          // Spielstand
let W = null;                           // Welt zur Laufzeit
let K = null;                           // laufender Kampf
const UI = [];                          // Stapel der Fenster
let sperre = 0, modus = 'titel';
const gehalten = {}, gedr = {};
// Finger: irgendwo ueber den Bildschirm wischen laeuft in diese Richtung, solange der Finger liegt. Tippen aufs Bild waehlt.
// Zu sehen ist davon nichts, es gibt keinen Knueppel. Die Richtung zaehlt vom Aufsetzpunkt aus, und der wandert mit.
const ZIEH = { id: null, ax: 0, ay: 0, x: 0, y: 0, dir: null, fern: false, weit: false, tipp: null, rest: 0, restDir: null, t0: 0, sx: 0, sy: 0, getan: 0 }, ZIEH_TOT = 10, ZIEH_RENN = 44, ZIEH_MAX = 54, ZIEH_KURZ = 320, haltT = {};
let mitKreuz = true; try { mitKreuz = localStorage.getItem('nachhall_kreuz') !== '0'; } catch (e) { }       // Normalfall ist das Steuerkreuz, Wischen gibt es nur ohne
function setzeKreuz(an) { mitKreuz = !!an; document.body.classList.toggle('mitkreuz', mitKreuz); try { localStorage.setItem('nachhall_kreuz', mitKreuz ? '1' : '0'); } catch (e) { } if (cv) groesse(); }
// Sind die Zeilen auf diesem Bildschirm breit genug fuer den Finger, waehlt ein Tipp sofort. Sonst zeigt der erste Tipp nur hin.
function tippGenau(zeile) { return cv ? zeile * cv.getBoundingClientRect().width / BILD.gb >= 30 : true; }
const zufall = (n) => Math.floor(Math.random() * n);

// ---------- Bildgröße ----------
// Wie viel Welt auf den Schirm passt. Auf Handy und Computer immer 480 x 320, auf dem Tablet füllt das Bild den ganzen Schirm. Anleitung: docs/bild.md
// Fein sind die Punkte der Welt (Feld = 32), grob die der Fenster (Feld = 16). Fenster behalten ihr eigenes Blatt von 240 x 160, es liegt nur an einer anderen Stelle im Bild.
const BILD = {
  b: 480, h: 320, gb: 240, gh: 160,                  // Breite und Höhe, fein und grob
  voll: false, punkt: 4, hinter: 0,                  // voll: das Bild füllt den Schirm. punkt: CSS-Punkte je grobem Punkt. hinter: so viele grobe Punkte liegen links und oben hinter dem Schirmrand
  l: 0, o: 0, r: 0, u: 0,                            // was am Rand frei bleiben soll, grob (Notch, Uhr, Strich unten)
  fx: 0, fy: 0, mx: 0, my: 0,                        // Ecke des Fensterblatts: unten über den Tasten (f) und in der Mitte (m)
  x0: 0, y0: 0,                                      // Ecke des Blatts, auf dem gerade gemalt wird. In der Welt 0, 0
  x: (v) => v - 240 + BILD.gb, y: (v) => v - 160 + BILD.gh, X: (v) => v - 480 + BILD.b, Y: (v) => v - 320 + BILD.h,      // ein Maß, das zu 240 (160, 480, 320) gehört und mit dem Bild wachsen soll
  n: (v) => Math.round(v * BILD.b * BILD.h / 153600),                       // so viele Flocken, Funken, Blätter, damit es überall gleich dicht bleibt
  get weit() { return 150 * (Math.hypot(BILD.gb, BILD.gh) / Math.hypot(240, 160)); },      // Radius einer Randabdunklung, die bei 240 x 160 bis 150 reicht
  // Der Boden einer kleinen Karte geht über ihren Rand hinaus weiter: Das äußerste Feld wird nach außen immer wieder gespiegelt angesetzt, so läuft auch ein Weg bis an den Schirmrand. bw, bh: Größe der Karte
  // k.saumfeld: Breite des Streifens, der sich wiederholt. k.saumtief: Farbe, in die der Rand nach außen versinkt (ein Berg, der steil abfällt)
  weiter(X, c, x, y, bw, bh, vw, vh, k) {
    const S = k && k.saumfeld || 32, teil = (sx, sy, w, h, zx, zy, m, n) => { if (zx >= vw || zy >= vh || zx + w <= 0 || zy + h <= 0) return; X.save(); X.translate(zx + (m ? w : 0), zy + (n ? h : 0)); X.scale(m ? -1 : 1, n ? -1 : 1); X.drawImage(c, sx, sy, w, h, 0, 0, w, h); X.restore(); };
    const L = [], O = []; for (let i = 0; x - i * S > 0; i++) L.push([0, x - (i + 1) * S, !(i & 1)]); for (let i = 0; x + bw + i * S < vw; i++) L.push([bw - S, x + bw + i * S, !(i & 1)]); for (let i = 0; y - i * S > 0; i++) O.push([0, y - (i + 1) * S, !(i & 1)]); for (let i = 0; y + bh + i * S < vh; i++) O.push([bh - S, y + bh + i * S, !(i & 1)]);
    for (const [sx, zx, m] of L) { teil(sx, 0, S, bh, zx, y, m, false); for (const [sy, zy, n] of O) teil(sx, sy, S, S, zx, zy, m, n); } for (const [sy, zy, n] of O) teil(0, sy, bw, S, x, zy, false, n);
    if (k && k.saumtief) for (const [a, b, d, e, w, h] of [[0, y, 0, y - 190, vw, y], [0, y + bh, 0, y + bh + 190, vw, vh - y - bh], [x, 0, x - 190, 0, x, vh], [x + bw, 0, x + bw + 190, 0, vw - x - bw, vh]]) if (w > 0 && h > 0) { const g = X.createLinearGradient(a, b, d, e); g.addColorStop(0, 'rgba(' + k.saumtief + ',0)'); g.addColorStop(1, 'rgba(' + k.saumtief + ',0.8)'); X.fillStyle = g; X.fillRect(a > d ? 0 : a, b > e ? 0 : b, w, h); }
  },
  spiegel(X, c, x, y, w, h) { const W = c.width, H = c.height; w = w || BILD.b; h = h || BILD.h; for (let j = Math.floor(-y / H); y + j * H < h; j++) for (let i = Math.floor(-x / W); x + i * W < w; i++) { const m = i & 1, n = j & 1; if (!m && !n) { X.drawImage(c, x + i * W, y + j * H); continue; } X.save(); X.translate(x + (i + m) * W, y + (j + n) * H); X.scale(m ? -1 : 1, n ? -1 : 1); X.drawImage(c, 0, 0); X.restore(); } },      // ein gemaltes Bild gespiegelt weiterführen, bis der Schirm voll ist
  blaetter: [],
  blatt(c, teil) { BILD.blaetter.push([c, teil || 2]); c.width = BILD.b / (teil || 2); c.height = BILD.h / (teil || 2); return c; },      // eine Zwischenfläche, die immer so groß ist wie das Bild. teil 2: in groben Punkten
  setze(b, h) { if (b === BILD.b && h === BILD.h) return; BILD.b = b; BILD.h = h; BILD.gb = b / 2; BILD.gh = h / 2; for (const [c, t] of BILD.blaetter) { c.width = b / t; c.height = h / t; } },
  grob(X) { (X || ctx).setTransform(SC, 0, 0, SC, BILD.x0 * SC, BILD.y0 * SC); },
  fein(X) { (X || ctx).setTransform(SC / 2, 0, 0, SC / 2, BILD.x0 * SC, BILD.y0 * SC); },
  decke(X) { X = X || ctx; const m = X.getTransform(); X.fillRect(-m.e / m.a, -m.f / m.d, X.canvas.width / m.a, X.canvas.height / m.d); },      // den ganzen Schirm mit der eingestellten Farbe füllen, egal auf welchem Blatt man gerade malt
  mitte: () => !!K || modus === 'titel' || UI.some(f => f.buehne),           // Kampf, Titel und ganze Bilder stehen in der Mitte, alles andere unten
  ecke: () => BILD.mitte() ? [BILD.mx, BILD.my] : [BILD.fx, BILD.fy],
  auf(x, y, tu) { const a = BILD.x0, b = BILD.y0; BILD.x0 = x; BILD.y0 = y; BILD.grob(); try { return tu(); } finally { BILD.x0 = a; BILD.y0 = b; BILD.grob(); } },
  imFenster: (tu) => BILD.auf(...BILD.ecke(), tu),                          // malt auf dem Fensterblatt, auch mitten aus der Welt heraus
  finger(e, frei) { const r = cv.getBoundingClientRect(); if (!frei && !(e.clientX >= r.left && e.clientX < r.right && e.clientY >= r.top && e.clientY < r.bottom)) return null; const [x, y] = BILD.ecke(); return { x: (e.clientX - r.left) / r.width * BILD.gb - x, y: (e.clientY - r.top) / r.height * BILD.gh - y }; },      // wo der Finger auf dem Fensterblatt liegt
  kamera(k, px, py) {                                 // linke obere Ecke des Bildes auf der Karte, fein. Kleine Karten stehen in der Mitte
    const bw = k.w * K2, bh = k.h * K2, B = BILD.b, H = BILD.h;
    return [bw <= B ? -Math.floor((B - bw) / 2) : Math.round(Math.max(0, Math.min(bw - B, px * 2 + 16 - B / 2))), (bh <= H ? -Math.floor((H - bh) / 2) : Math.round(Math.max(0, Math.min(bh - H, py * 2 + 16 - H / 2)))) - (BILD.voll && bh <= H ? 0 : k.kamera || 0)];      // ist die ganze Karte zu sehen, muss der Blick nicht wandern
  },
  saum: (k, sx, sy) => [Math.max(sx, Math.ceil((BILD.b - k.w * K2) / 2) + 8), Math.max(sy, Math.ceil((BILD.h - k.h * K2) / 2) + 8)],      // wie weit eine gemalte Umgebung links und oben über die Karte hinausreichen muss, fein. sx, sy: mindestens
  // Kampf und ganze Bilder haben 240 x 160. Drumherum liegt die Landschaft, in der man gerade steht, abgedunkelt wie hinter einem Bilderrahmen
  umfeld: null,
  buehne(wer, tu) {
    if (!BILD.voll) return tu(); let U = BILD.umfeld; const k = W && W.karte;
    if (!U || U.wer !== wer || U.k !== k || U.c.width !== BILD.b || U.c.height !== BILD.h) {
      const c = document.createElement('canvas'), X = c.getContext('2d'); c.width = BILD.b; c.height = BILD.h; X.imageSmoothingEnabled = false;
      if (k) { const [kx, ky] = BILD.kamera(k, W.s.px, W.s.py); X.fillStyle = '#14101c'; X.fillRect(0, 0, BILD.b, BILD.h); try { zeichneKarte(X, k, kx, ky, BILD.b, BILD.h, bildNr, [{ y: -1e7, z() { } }], k.innen ? 0 : nachtTiefe(), () => { }); } catch (e) { console.error(e); } }
      X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = 1; X.globalCompositeOperation = 'source-over'; X.fillStyle = 'rgba(34,22,30,0.52)'; X.fillRect(0, 0, BILD.b, BILD.h); if (U) U.c.width = U.c.height = 0; U = BILD.umfeld = { wer, k, c };
    }
    ctx.save(); ctx.setTransform(SC / 2, 0, 0, SC / 2, 0, 0); ctx.globalAlpha = 1; ctx.drawImage(U.c, 0, 0); BILD.grob(); ctx.fillStyle = 'rgba(16,8,14,0.28)'; ctx.fillRect(-5, -3, 250, 170); for (const [d, f] of [[2.5, '#2a2438'], [2, '#d8a84a'], [1, '#2a2438']]) { ctx.fillStyle = f; ctx.fillRect(-d, -d, 240 + 2 * d, 160 + 2 * d); }
    ctx.beginPath(); ctx.rect(0, 0, 240, 160); ctx.clip(); try { tu(); } finally { ctx.restore(); BILD.grob(); }
  },
};
// Die kurze Zeile unten: Auf dem Handy rutscht sie vom Rand herein, auf dem Tablet steht sie mitten über der Welt und wird sichtbar und wieder blass
function zeileMalen(q) { const b = breite(q.text, 7) + 16, y = 140 + (BILD.voll ? 0 : Math.max(0, 10 - q.t) * 2.4 + Math.max(0, q.t - 190) * 2.4); BILD.imFenster(() => { ctx.save(); if (BILD.voll) ctx.globalAlpha = Math.max(0, Math.min(1, q.t / 10)); kasten(120 - b / 2, y, b, 16, { c: '#fff7e6' }); tx(q.text, 120, y + 4, { a: 'center', g: 7, c: '#3a2618' }); ctx.restore(); }); }
function nachtTiefe() { const f = (SP.zeit % 2400) / 2400; return f >= 0.65 && f < 0.95 ? 1 : f >= 0.58 && f < 0.65 ? (f - 0.58) / 0.07 : f >= 0.95 ? (1 - f) / 0.05 : 0; }      // 0 Tag, 1 Nacht

// ---------- Ton ----------
let AC = null, tonAn = true, liedId = null, liedSchritt = 0, liedZeit = null;
const LIEDER = {
  titel: { t: 300, n: [57, 0, 64, 0, 69, 0, 64, 0, 60, 0, 67, 0, 72, 0, 67, 0, 55, 0, 62, 0, 67, 0, 62, 0, 57, 0, 64, 0, 69, 0, 76, 0] },
  dorf: { t: 230, n: [72, 0, 69, 67, 64, 0, 67, 0, 69, 72, 74, 0, 72, 0, 69, 0, 67, 0, 64, 62, 60, 0, 62, 0, 64, 67, 69, 0, 67, 0, 0, 0], b: [48, 53, 55, 48] },
  weg: { t: 190, n: [64, 67, 71, 0, 72, 71, 67, 0, 64, 62, 64, 0, 67, 0, 0, 0, 69, 71, 74, 0, 76, 74, 71, 0, 69, 67, 69, 0, 71, 0, 0, 0], b: [52, 48, 50, 52] },
  halle: { t: 210, n: [62, 0, 65, 69, 0, 67, 65, 0, 62, 0, 60, 62, 0, 0, 65, 0, 67, 0, 70, 74, 0, 72, 70, 0, 69, 0, 67, 65, 0, 0, 62, 0], b: [50, 46, 48, 50] },
  kampf: { t: 130, n: [69, 0, 69, 72, 0, 69, 76, 0, 74, 0, 72, 69, 0, 67, 69, 0, 65, 0, 65, 69, 0, 65, 72, 0, 71, 0, 69, 68, 0, 64, 68, 0], b: [45, 45, 41, 40] },
  sieg: { t: 150, n: [72, 76, 79, 84, 0, 79, 84, 0, 0, 0, 0, 0, 0, 0, 0, 0], b: [48, 48, 48, 48], einmal: true },
};
function tonStart() { if (AC || !tonAn) return; try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { AC = null; } }
function ton(midi, dauer, art, laut) {
  if (!AC || !tonAn) return;
  try { const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime; o.type = art || 'square'; o.frequency.value = 440 * Math.pow(2, (midi - 69) / 12); g.gain.setValueAtTime(laut || 0.05, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dauer); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + dauer + 0.02); } catch (e) { }
}
function klick() { ton(84, 0.05, 'square', 0.04); }
function lied(id) {
  if (liedId === id) return; liedId = id; liedSchritt = 0; if (liedZeit) clearTimeout(liedZeit);
  const tick = () => { const L = LIEDER[liedId]; if (!L) return; const i = liedSchritt % L.n.length; if (L.einmal && liedSchritt >= L.n.length) return; if (L.n[i] && OPT.musik) ton(L.n[i], L.t / 1000 * 1.8, 'square', 0.035); if (L.b && i % 8 === 0 && OPT.musik) ton(L.b[(i / 8) % L.b.length], L.t / 1000 * 7, 'triangle', 0.07); liedSchritt++; liedZeit = setTimeout(tick, L.t); };
  tick();
}

// ---------- Zeichenhilfen ----------
function tx(s, x, y, o) {
  // fett: die duenne Rasterschrift bekommt eine feine Kontur in der eigenen Farbe, das bleibt sauberer als kuenstlicher Fettdruck
  o = o || {}; const g = (o.g || 8) * SGR; ctx.font = g + 'px ' + SCHRIFT; ctx.textBaseline = 'alphabetic'; ctx.textAlign = o.a || 'left';
  const yy = y + (o.g || 8), d = g / 16; ctx.lineJoin = 'miter'; ctx.miterLimit = 2; ctx.lineWidth = g / (g > 16 ? 22 : 38);
  if (o.schatten) { ctx.fillStyle = ctx.strokeStyle = o.schatten; ctx.fillText(s, x + d * 1.5, yy + d * 1.5); if (o.fett) ctx.strokeText(s, x + d * 1.5, yy + d * 1.5); }
  ctx.fillStyle = ctx.strokeStyle = o.c || '#2a2438'; ctx.fillText(s, x, yy); if (o.fett) ctx.strokeText(s, x, yy);
}
function breite(s, g) { ctx.font = (g || 8) * SGR + 'px ' + SCHRIFT; return ctx.measureText(s).width; }
function kasten(x, y, w, h, o) {
  // Rahmen in halben Punkten: dunkle Kontur mit runden Ecken, Goldrand mit Glanz und Schatten, innere Fuge, Flaeche
  o = o || {}; const r = (a, b, c, d, f) => { ctx.fillStyle = f; ctx.fillRect(x + a / 2, y + b / 2, c / 2, d / 2); }, W2 = w * 2, H2 = h * 2;
  r(2, 0, W2 - 4, H2, '#2a2438'); r(0, 2, W2, H2 - 4, '#2a2438'); r(1, 1, W2 - 2, H2 - 2, '#2a2438');
  r(2, 2, W2 - 4, H2 - 4, o.rand || '#d8a84a');
  r(2, 2, W2 - 4, 1, 'rgba(255,255,255,0.5)'); r(2, 2, 1, H2 - 4, 'rgba(255,255,255,0.5)');
  r(2, H2 - 3, W2 - 4, 1, 'rgba(60,30,0,0.35)'); r(W2 - 3, 2, 1, H2 - 4, 'rgba(60,30,0,0.35)');
  r(4, 4, W2 - 8, H2 - 8, '#4a3e50');
  r(5, 5, W2 - 10, H2 - 10, o.c || '#f6efdc');
  r(5, 5, W2 - 10, 1, 'rgba(255,255,255,0.7)'); r(5, H2 - 7, W2 - 10, 2, 'rgba(120,90,40,0.13)');
}
function balken(x, y, w, anteil, farbe) {
  ctx.fillStyle = '#2a2438'; ctx.fillRect(x - 1, y - 1, w + 2, 5); ctx.fillRect(x - 1.5, y - 0.5, w + 3, 4);
  ctx.fillStyle = '#4a4458'; ctx.fillRect(x, y, w, 3); ctx.fillStyle = '#625c70'; ctx.fillRect(x, y + 1.5, w, 1.5);
  const b = Math.max(anteil > 0 ? 1 : 0, Math.round(w * 2 * Math.max(0, Math.min(1, anteil))) / 2);
  ctx.fillStyle = farbe || (anteil > 0.5 ? '#58c058' : anteil > 0.2 ? '#e8c030' : '#e05040'); ctx.fillRect(x, y, b, 3);
  ctx.fillStyle = 'rgba(255,255,255,0.42)'; ctx.fillRect(x, y + 0.5, b, 1); ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.fillRect(x, y + 2.5, b, 0.5);
}
function umbruch(text, maxW, g) { const out = []; for (const absatz of String(text).split('\n')) { let z = ''; for (const wort of absatz.split(' ')) { const t = z ? z + ' ' + wort : wort; if (breite(t, g) > maxW && z) { out.push(z); z = wort; } else z = t; } out.push(z); } return out; }
const BILD_CACHE = {};
function wesenBild(nr, sicht, glanz, mini, zu) { const key = nr + (sicht || 'f') + (glanz ? 'g' : '') + (mini ? 'm' : '') + (zu ? 'z' : ''); if (!BILD_CACHE[key]) BILD_CACHE[key] = wesenCanvas(WESEN[nr], { view: sicht === 'r' || sicht === 'R' ? 'back' : 'front', gross: sicht === 'R', shiny: glanz, mini: mini, zu: zu }); return BILD_CACHE[key]; }
function schattenOval(cx, cy, rx, ry) { ctx.fillStyle = 'rgba(10,30,20,0.3)'; for (let j = -ry * 2; j < ry * 2; j++) { const d = (j + 0.5) / (ry * 2), hw = Math.round(Math.sqrt(1 - d * d) * rx * 2) / 2; ctx.fillRect(Math.round(cx * 2) / 2 - hw, Math.round(cy * 2) / 2 + j / 2, hw * 2, 0.5); } }
function typSchild(t, x, y) { ctx.fillStyle = '#2a2438'; ctx.fillRect(x + 0.5, y, 29, 9); ctx.fillRect(x, y + 0.5, 30, 8); ctx.fillStyle = TYP_RGB[t]; ctx.fillRect(x + 1, y + 1, 28, 7); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(x + 1, y + 1, 28, 1); ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fillRect(x + 1, y + 7, 28, 1); tx(TYP_NAME[t], x + 15, y + 1, { g: 6, a: 'center', c: ['licht', 'funke', 'sturm', 'frost', 'traum', 'erz', 'schlicht'].includes(t) ? '#2a2438' : '#fff' }); }

// ---------- Warten und Fenster ----------
const wartende = [];
function pause(n) { return new Promise(r => wartende.push({ n, r })); }
function fenster(w) { UI.push(w); return new Promise(r => { w.fertig = (v) => { const i = UI.indexOf(w); if (i >= 0) UI.splice(i, 1); r(v); }; }); }
function sag(text, o) {
  o = o || {}; const zeilen = umbruch(text, 222, 8), seiten = []; for (let i = 0; i < zeilen.length; i += 3) seiten.push(zeilen.slice(i, i + 3));
  let s = 0, z = 0; const lang = () => seiten[s].join('').length;
  return fenster({
    merk: 'text:' + String(text).slice(0, 60),
    zeichne() { z += TEXTTEMPO[OPT.text][1]; kasten(0, 116, 240, 44); if (o.wer) { kasten(4, 104, breite(o.wer, 7) + 12, 14, { c: '#fff7e6' }); tx(o.wer, 10, 107, { g: 7, c: '#8a4a2a' }); } let n = Math.floor(z); for (let i = 0; i < seiten[s].length; i++) { const t = seiten[s][i].slice(0, Math.max(0, n)); n -= seiten[s][i].length; tx(t, 9, 122 + i * 11.5); } if (z >= lang() && (bildNr >> 4) % 2) { ctx.fillStyle = '#c85040'; ctx.fillRect(226, 150, 5, 2); ctx.fillRect(227, 152, 3, 1); ctx.fillRect(228, 153, 1, 1); } },
    taste(k) { if (k !== 'a' && k !== 'b') return; if (z < lang()) { z = 999; return; } klick(); if (s < seiten.length - 1) { s++; z = 0; } else this.fertig(); },
  });
}
async function rede(texte, wer) { for (const t of [].concat(texte)) await sag(t, { wer }); }
function wahl(opts, o) {
  o = o || {}; const sp = o.spalten || 1, zh = o.zh || 12, sicht = o.sicht || 7; let i = o.start || 0, ab = Math.max(0, Math.floor(i / sp) - sicht + 1);
  const w = o.w || Math.max(...opts.map(t => breite(String(t.text || t), 8))) * sp + 22 * sp, zeilen = Math.min(sicht, Math.ceil(opts.length / sp)), h = zeilen * zh + 10, x = o.x !== undefined ? o.x : 240 - w - 2, y = o.y !== undefined ? o.y : 114 - h;
  return fenster({
    merk: o.merk,
    zeichne() { kasten(x, y, w, h, o); if (o.titel && o.schild) { kasten(x, y - 13, breite(o.titel, 7) + 12, 14, { c: '#fff7e6' }); tx(o.titel, x + 6, y - 10, { g: 7, c: '#8a4a2a' }); } else if (o.titel) tx(o.titel, x + 6, y - 9, { g: 7, c: '#fff', schatten: '#2a2438' }); for (let k = 0; k < zeilen * sp; k++) { const n = ab * sp + k; if (n >= opts.length) break; const cx0 = x + 6 + (k % sp) * ((w - 8) / sp), cy0 = y + 6 + Math.floor(k / sp) * zh, e = opts[n]; if (n === i) { ctx.fillStyle = '#c85040'; ctx.fillRect(cx0, cy0 + 1, 2, 5); ctx.fillRect(cx0 + 2, cy0 + 2, 1, 3); ctx.fillRect(cx0 + 3, cy0 + 3, 1, 1); } tx(String(e.text || e), cx0 + 7, cy0 - 1, { c: e.grau ? '#9a94a8' : '#2a2438' }); if (e.rechts) tx(e.rechts, x + w - 6, cy0 - 1, { a: 'right', c: '#6a5a4a', g: 7 }); }
      if (opts.length > sicht * sp) for (const [da, ty, auf] of [[ab > 0, y - 4, 1], [(ab + zeilen) * sp < opts.length, y + h - 5, 0]]) if (da) { ctx.fillStyle = '#5a2418'; ctx.fillRect(x + w - 30, ty, 24, 9); ctx.fillStyle = '#c85040'; ctx.fillRect(x + w - 29, ty + 1, 22, 7); ctx.fillStyle = '#fff3d8'; for (let q = 0; q < 4; q++) ctx.fillRect(x + w - 18 - (auf ? q : 3 - q) - 0.5, ty + 2.5 + q, 2 * (auf ? q : 3 - q) + 1, 1); }      // Schildchen zum Antippen: hier geht die Liste weiter
      if (o.info) o.info(i); },
    zeiger() { return i; },
    tipp(px, py) {
      const bw = (w - 8) / sp, letzte = Math.ceil(opts.length / sp) - zeilen, roll = (n) => { ab = Math.max(0, Math.min(letzte, n)); i = Math.max(ab * sp, Math.min(i, Math.min(opts.length, (ab + zeilen) * sp) - 1)); ton(76, 0.03, 'square', 0.03); };
      if (px >= x + w - 48 && px < x + w + 8) { if (ab > 0 && py >= y - 14 && py < y + 5) return roll(ab - zeilen + 1); if (ab < letzte && py >= y + h - 5 && py < y + h + 14) return roll(ab + zeilen - 1); }      // die Schildchen am Rand blättern
      for (let k = 0; k < zeilen * sp; k++) {
        const n = ab * sp + k; if (n >= opts.length) break; const cx0 = x + 4 + (k % sp) * bw, cy0 = y + 5 + Math.floor(k / sp) * zh;
        if (px < cx0 || px >= cx0 + bw || py < cy0 || py >= cy0 + zh) continue;
        if (n !== i && (o.info || !tippGenau(zh))) { i = n; ton(76, 0.03, 'square', 0.03); return; }     // gehoert eine Beschreibung dazu, zeigt der erste Tipp sie erst
        i = n; klick(); return this.fertig(i);
      }
    },
    taste(k) { const alt = i; if (k === 'up') i -= sp; else if (k === 'down') i += sp; else if (k === 'left' && sp > 1) i--; else if (k === 'right' && sp > 1) i++; else if (k === 'a') { klick(); return this.fertig(i); } else if (k === 'b' && o.ab !== false) return this.fertig(-1); i = (i + opts.length) % opts.length; if (i !== alt) ton(76, 0.03, 'square', 0.03); if (i < ab * sp) ab = Math.floor(i / sp); if (i >= (ab + sicht) * sp) ab = Math.floor(i / sp) - sicht + 1; },
  });
}
async function frage(text, wer, start) { const p = sag(text, { wer }); await pause(1); const f = UI[UI.length - 1]; f.taste = () => { }; const r = await wahl(['Ja', 'Nein'], { x: 190, y: 78, w: 48, ab: true, start }); f.fertig(); await p; return r === 0; }

// ---------- Spielstand ----------
function neuerStand(name) { return { v: 1, name, karte: 'haus_spieler', x: 4, y: 4, dir: 0, team: [], gehege: [], beutel: {}, geld: 500, zeichen: [], gesehen: {}, gebunden: {}, flags: {}, zeit: 0, rast: { karte: 'haus_spieler', x: 4, y: 4 }, briefe: 0, post: [] }; }
// Der Stand liegt immer im Browser. Laeuft das Spiel als Claude Artefakt, liegt er zusaetzlich im Konto und wandert so mit auf andere Geraete.
const WOLKE = { doc: null, bereit: false, stand: null, t: 0, laeuft: false, nochmal: false, zuletzt: 0, geladenT: 0, frage: false, fertig: null };
WOLKE.fertig = (async () => {
  try {
    if (!window.claude || typeof window.claude.use !== 'function') return;
    const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]); if (!db || !user) return;
    const id = await user.id(); if (!id) return;
    WOLKE.doc = db.doc('data/users/' + id + '/spielstand');
    const snap = await WOLKE.doc.get();
    if (snap && snap.exists) { const d = snap.data() || {}, st = JSON.parse(d.stand || 'null'); if (st && st.v === 1 && st.name) { WOLKE.stand = st; WOLKE.t = d.t || st.gespeichert || 1; } }
    else if (!snap || (snap.metadata && snap.metadata.fromCache)) return;      // nichts im Zwischenspeicher heisst nicht, dass nichts gespeichert ist: dann nie schreiben
    WOLKE.bereit = true;
    if (modus === 'welt' && SP && WOLKE.stand && WOLKE.t > WOLKE.geladenT + 1000) WOLKE.frage = true;   // Antwort kam erst nach dem Start
  } catch (e) { }
})();
async function wolkeSchreib() {
  if (!WOLKE.bereit || WOLKE.frage || !SP) return;
  if (WOLKE.laeuft) { WOLKE.nochmal = true; return; }
  WOLKE.laeuft = true; WOLKE.zuletzt = Date.now();
  try { await WOLKE.doc.set({ v: 1, t: SP.gespeichert || Date.now(), stand: JSON.stringify(SP) }); WOLKE.stand = null; } catch (e) { }
  WOLKE.laeuft = false; if (WOLKE.nochmal) { WOLKE.nochmal = false; wolkeSchreib(); }
}
function speichern(leise) {
  if (!SP || !W) return false; let ok = false;
  SP.karte = W.karte.id; SP.x = W.s.x; SP.y = W.s.y; SP.dir = W.s.dir; SP.gespeichert = WOLKE.zuNeu ? Math.min(Date.now(), WOLKE.t - 1) : Date.now(); SP.fassung = SPIEL_V;   // liegt im Konto ein Stand aus einer neueren Fassung, bleibt der hier immer der ältere
  try { localStorage.setItem(SPEICHER, JSON.stringify(SP)); ok = true; } catch (e) { }
  if (WOLKE.bereit && !WOLKE.frage) { ok = true; if (!leise || Date.now() - WOLKE.zuletzt > 45000) wolkeSchreib(); }
  return ok;
}
function laden() {
  let lokal = null; try { const st = JSON.parse(localStorage.getItem(SPEICHER) || 'null'); if (st && st.v === 1 && st.name) lokal = st; } catch (e) { }
  if (WOLKE.stand && (!lokal || WOLKE.t > (lokal.gespeichert || 0))) return WOLKE.stand;
  return lokal;
}
// Ein Stand aus einer neueren Fassung (zweites Gerät, dieses hier ist noch nicht neu geladen) kennt Karten und Kreaturen, die es hier nicht gibt. Der wird nie geladen und nie überschrieben
const ZU_NEU = 'Dieser Spielstand kommt aus einer neueren Fassung. Bitte das Spiel einmal schließen und neu öffnen, dann geht es dort weiter.';
function zuNeu(st) { return !!st && ((st.fassung || 0) > SPIEL_V || !KARTEN[st.karte] || (st.team || []).concat(st.gehege || []).some(k => k && !WESEN[k.nr])); }
function gib(item, n) { SP.beutel[item] = (SP.beutel[item] || 0) + (n || 1); if (SP.beutel[item] <= 0) delete SP.beutel[item]; }
// So viele Kreaturen passen ins Team. Wer etwas anderes mitträgt (ein Ei), umhüllt teamPlatz und zieht den Platz ab
function teamPlatz() { return 6; }
// Eine Kreatur kommt ohne Kampf dazu: ins Team, sonst ins Gehege. Sagt, wohin
function nimmAuf(k) { SP.gesehen[k.nr] = 1; SP.gebunden[k.nr] = 1; if (SP.team.length < teamPlatz()) { SP.team.push(k); return 'team'; } SP.gehege.push(k); return 'gehege'; }
function heileTeam() { for (const k of SP.team.concat(SP.gehege)) { k.rest = {}; k.kp = maxKP(k); k.zustand = null; for (const a of k.att) a.e = ATTACKEN[a.id] ? ATTACKEN[a.id].einsaetze : 10; } }
function nacht() { const f = (SP.zeit % 2400) / 2400; return f >= 0.65 && f < 0.95; }
function ersterFitter() { return SP.team.find(k => k.kp > 0); }

// ---------- Welt ----------
function kachel(x, y) { const k = W.karte; return y < 0 || x < 0 || y >= k.h || x >= k.w ? '#' : k.z[y][x]; }
function sichererPlatz(k, x, y) {
  const start = (k.tore || [])[0]; if (!start) { let b = [x, y], bd = 1e9; for (let e = 0; e < k.h; e++) for (let c = 0; c < k.w; c++) { const d = Math.abs(c - x) + Math.abs(e - y); if (d < bd && k.z[e][c] !== '~' && frei(c, e)) { bd = d; b = [c, e]; } } return b; }      // Inseln ohne Fusstor: das naechste Land
  const seen = new Set(), offen = [[start[0], start[1]]]; let best = null, bd = 1e9;
  while (offen.length) { const [a, b] = offen.pop(); for (const [dx, dy] of N4) { const c = a + dx, e = b + dy, key = c + ',' + e; if (seen.has(key) || !frei(c, e)) continue; seen.add(key); offen.push([c, e]); const d = Math.abs(c - x) + Math.abs(e - y) + (k.z[e][c] === '~' ? 500 : 0); if (d < bd && !(k.tore || []).some(t => t[0] === c && t[1] === e)) { bd = d; best = [c, e]; } } }
  return best || [x, y];
}
// Die alten Häuser heißen kurz, ihr voller Name lebt in der Begrüßung weiter
const HAUSGRUSS = {
  rasthaus_t: 'Willkommen auf der halben Treppe. Die andere Hälfte ist heute woanders. Ruht euch aus, das kostet nichts.',
  rasthaus_g: 'Willkommen in der dünnen Luft. Atmet langsam, sie muss für alle reichen. Ausruhen kostet nichts.',
  rasthaus_p: 'Willkommen am warmen Stiel. Bitte nicht daran knabbern, er trägt das Dach. Ruht euch aus, das kostet nichts.',
  rasthaus_f: 'Willkommen beim letzten Rest. Die Betten sind angespült, die Suppe nicht. Ruht euch aus, das kostet nichts.',
  kraemer_t: 'Siegel, Tee und Sud, alles auf Stufe drei. Die wandert, also greif schnell zu. Was darf es sein?',
  kraemer_p: 'Siegel, Tee und Sud, alles unter einem Hut. Was darf es sein?',
  kraemer_f: 'Siegel, Tee und Sud. Alles schon mal gehabt, nur noch nicht von dir. Was darf es sein?',
};
// ---------- Leute: nie alle gleichzeitig unterwegs, und wer keinen festen Platz hat, laeuft herum ----------
const LEUTE = { alle: false, still: false };       // nur fuer Tests
const FESTER_PLATZ = /Fischer|Angler|Krämer|Koch|Wäscherin|Brunnen|Brücke|Lagerfeuer|Fährmann|Wächter|Schuster|Wirtin/;
function nichtDa(k) {                               // wer gerade nicht draussen ist. Alle fuenf Minuten sind andere da, so trifft man mit der Zeit jeden
  const L = (k.figuren || []).filter(f => String(f.id).startsWith('d:') && !(typeof istGeber === 'function' && istGeber(k.id, f.id))); if (LEUTE.alle || k.innen) return new Set();
  const fest = typeof istGeber === 'function' ? (k.figuren || []).filter(f => String(f.id).startsWith('d:') && istGeber(k.id, f.id)).length : 0, n = Math.max(1, (nacht() ? 1 : k.wesen ? 3 : 4) - fest); if (L.length <= n) return new Set();
  L.sort((a, b) => hashStr(a.id) - hashStr(b.id)); const ab = Math.floor(SP.zeit / 300) * n, da = new Set(); for (let i = 0; i < n; i++) da.add(L[(ab + i) % L.length]); return new Set(L.filter(f => !da.has(f)));
}
// Leute aus der JSON werden über ihre Kennung geprüft, darin steht noch, wo sie hingehören. Wer sonst bleiben soll, steht in BLEIBT_DA
const BLEIBT_DA = ['g:unterflussζ', 'g:fundhafenλ', 'g:eisspiegelη', 'sw_brunnen', 'gw_kuni'];
function gehtHerum(f) { return !f.fn && !f.kampf && !f.sicht && !f.wesen && f.id !== 'wache' && f.text && !W.karte.innen && !FESTER_PLATZ.test(String(f.id).startsWith('d:') ? f.id : f.name || '') && !BLEIBT_DA.includes(f.id); }
function platzFuer(f, x, y) { return '.=:*B'.includes(kachel(x, y)) && frei(x, y) && !(x === W.s.x && y === W.s.y) && !(W.karte.tore || []).some(t => Math.abs(t[0] - x) + Math.abs(t[1] - y) < 2); }
function schickeLos(f, d) { f.vx = f.x; f.vy = f.y; f.dir = d; f.x += DX[d]; f.y += DY[d]; f.geht = 32; }
function leuteSchritt() {
  const s = W.s, ruhe = sperre || UI.length || LEUTE.still;
  for (const f of W.fig) {
    if (f.geht > 0) { f.geht--; f.schritt++; f.px += DX[f.dir] * 0.5; f.py += DY[f.dir] * 0.5; if (!f.geht) { f.px = f.x * TS; f.py = f.y * TS; } continue; }
    if (ruhe || f.kampf || f.fn || f.wesen || f.sicht || !f.text || --f.t > 0) continue;
    if (s.x + DX[s.dir] === f.x && s.y + DY[s.dir] === f.y) { f.t = 40; continue; }                    // wer angeschaut wird, bleibt stehen
    const d = zufall(4), nx = f.x + DX[d], ny = f.y + DY[d];
    if (!gehtHerum(f) || Math.random() < 0.2) { f.dir = d; f.t = 90 + zufall(200); continue; }
    if (Math.abs(nx - f.hx) > 3 || Math.abs(ny - f.hy) > 3 || !platzFuer(f, nx, ny)) { f.t = 6; continue; }
    schickeLos(f, d); f.t = Math.random() < 0.6 ? 1 : 60 + zufall(170);
  }
}
function ausweichen(f, d) {                         // steht jemand im Weg und der Spieler draengt, macht er Platz
  if (f.geht || !gehtHerum(f)) return; const quer = d < 2 ? [2, 3, d] : [0, 1, d]; for (const q of quer) if (platzFuer(f, f.x + DX[q], f.y + DY[q])) { schickeLos(f, q); f.t = 60; return; }
}
function ladeKarte(id, x, y, dir) {
  const k = KARTEN[id], alt = W && W.s;
  W = { karte: k, s: { x, y, px: x * TS, py: y * TS, dir: dir === undefined ? (alt ? alt.dir : 0) : dir, geht: 0, schritt: 0, sprung: 0 }, fig: [], wesen: [], titelT: 170, titelEin: 18, blaetter: [], fade: W && W.fade ? W.fade : 0 };
  let bx = x - DX[W.s.dir], by = y - DY[W.s.dir];
  if (bx < 0 || by < 0 || bx >= k.w || by >= k.h || FEST.includes(k.z[by][bx]) || k.z[by][bx] === 'L') { const n = N4.find(([a, b]) => !(a === DX[W.s.dir] && b === DY[W.s.dir]) && k.z[y + b] && k.z[y + b][x + a] !== undefined && !FEST.includes(k.z[y + b][x + a]) && k.z[y + b][x + a] !== 'L') || [0, 0]; bx = x + n[0]; by = y + n[1]; }
  W.partner = { x: bx, y: by, px: bx * TS, py: by * TS, dir: W.s.dir, herz: 0, geht: 0 };
  const weg = nichtDa(k);
  for (const f of k.figuren || []) { if (f.id === 'wache' && SP.flags.starter) continue; if (f.id === 'bo_zelt' && SP.flags.boKampf) continue; if (f.id === 'ilva' && SP.flags.zeichen1) continue; if (weg.has(f) || (f.nurBis && SP.flags[f.nurBis]) || (f.nurAb && !SP.flags[f.nurAb])) continue; W.fig.push(Object.assign({}, f, { px: f.x * TS, py: f.y * TS, hx: f.x, hy: f.y, t: 50 + zufall(160), geht: 0, schritt: 0 })); }
  if (id === 'halle1' && SP.flags.halle1_offen) oeffneHalle();
  if (typeof betreten === 'function') betreten(id, k);
  // Ein Spielstand aus einer frueheren Fassung kann auf einem Feld stehen, das heute ein Haus oder Baum ist: dann auf das naechste erreichbare Feld
  if (!frei(x, y) && !(k.tore || []).some(t => t[0] === x && t[1] === y)) { const p = sichererPlatz(k, x, y); W.s.x = p[0]; W.s.y = p[1]; W.s.px = p[0] * TS; W.s.py = p[1] * TS; }
  if (!SP.post) SP.post = []; if (SP.flags.brief1 && !SP.post.includes(1)) SP.post.push(1);            // Staende aus der ersten Fassung
  for (const it of k.items || []) { const soll = SP.flags[it.flag] ? '.' : 'T'; if (k.z[it.y][it.x] !== soll) { k.z[it.y][it.x] = soll; k.neu = true; } }
  for (const b of k.briefe || []) { const soll = SP.post.includes(b.nr) ? b.unter : 'E'; if (k.z[b.y][b.x] !== soll) { k.z[b.y][b.x] = soll; k.neu = true; } }
  if (k.wesen) for (let i = 0; i < k.wesen.zahl; i++) setzeWesen();
  lied(k.musik || 'weg');
}
function setzeWesen() {
  const k = W.karte, n = nacht(), arten = k.wesen.arten.filter(a => a[4] === 'nacht' ? n : true), sum = arten.reduce((s, a) => s + a[3], 0);
  let r = Math.random() * sum, art = arten[0]; for (const a of arten) { r -= a[3]; if (r <= 0) { art = a; break; } }
  for (let v = 0; v < 60; v++) { const x = zufall(k.w), y = zufall(k.h); if (k.z[y][x] !== ',' || W.wesen.some(e => e.x === x && e.y === y) || (Math.abs(x - W.s.x) + Math.abs(y - W.s.y) < 4)) continue; W.wesen.push({ nr: wesenNr(art[0]), lv: art[1] + zufall(art[2] - art[1] + 1), x, y, px: x * TS, py: y * TS, t: 30 + zufall(90), selten: art[4] === 'selten', glanz: Math.random() < 1 / 8192 }); return; }
}
function figurBei(x, y) { return W.fig.find(f => (f.x === x && f.y === y) || (f.geht > 16 && f.vx === x && f.vy === y)); }
function frei(x, y) { const c = kachel(x, y); return !FEST.includes(c) && c !== 'L' && !figurBei(x, y); }
const DX = [0, 0, -1, 1], DY = [1, -1, 0, 0];     // 0 unten, 1 oben, 2 links, 3 rechts
function oeffneHalle() { const z = KARTEN.halle1.z; for (let x = 1; x < 10; x++) z[3][x] = '_'; z[5][2] = 'Q'; z[5][8] = 'Q'; KARTEN.halle1.neu = true; }
function blaetterFlug() {
  if (!W.blaetter) W.blaetter = [];
  if (W.blaetter.length > 18 || bildNr % 3) return;
  W.blaetter.push({ x: W.s.px * 2 + 8 + Math.random() * 16, y: W.s.py * 2 + 10, vx: (Math.random() - 0.5) * 1.4, vy: -0.6 - Math.random() * 0.8, t: 22 + Math.random() * 10, c: Math.random() < 0.5 ? '#6ec86a' : '#3e9a52' });
}
function starteWechsel(ziel, x, y, dir) {
  if (W.wechsel) return;
  W.wechsel = { ziel, x, y, dir, t: 12, phase: 'aus' };
}
function wechselSchritt() {
  if (!W.wechsel) { if (W.fade > 0) W.fade--; return; }
  const w = W.wechsel; w.t--;
  if (w.phase === 'aus') { W.fade = Math.min(12, 12 - w.t); if (w.t <= 0) { ladeKarte(w.ziel, w.x, w.y, w.dir); W.wechsel = { phase: 'ein', t: 12 }; W.fade = 12; } }
  else { W.fade = Math.max(0, w.t); if (w.t <= 0) W.wechsel = null; }
}

// Im Stehen dreht ein kurzer Druck die Figur nur um, erst wer haelt, geht los. Wer schon laeuft oder wischt, wendet ohne Wartezeit
const DREHZEIT = 8, SCHWUNG = 5;                  // so viele Bilder halten bis zum Losgehen, so lange nach dem letzten echten Schritt gilt man noch als laufend. Gegen eine Wand druecken zaehlt nicht
function drehtNur(d) {                             // true: in diesem Bild wird nur gedreht. Mehrere Fragen im selben Bild geben dieselbe Antwort
  const s = W.s; if (s.drehBild === bildNr) return s.dreh > 0; s.drehBild = bildNr;
  if (ZIEH.dir || ZIEH.rest > 0) s.dreh = 0; else if (s.dir !== d) { s.dreh = bildNr - s.lief <= SCHWUNG ? 0 : DREHZEIT; if (s.dreh) { s.dir = d; s.schub = 0; } } else if (s.dreh > 0) s.dreh--;
  return s.dreh > 0;
}
function weltSchritt() {
  const s = W.s; SP.zeit += 1 / 60; ZIEH.weit = ZIEH.fern && performance.now() - ZIEH.t0 >= ZIEH_KURZ;      // solange es noch ein kurzer Wisch sein kann, wird gegangen, sonst rennt er am Ziel vorbei
  if (W.titelT > 0) W.titelT--;
  if (W.titelEin > 0) W.titelEin--;
  wechselSchritt();
  if (W.wechsel) return;
  if (W.blaetter) for (let i = W.blaetter.length - 1; i >= 0; i--) { const b = W.blaetter[i]; b.x += b.vx; b.y += b.vy; b.vy += 0.04; if (--b.t <= 0) W.blaetter.splice(i, 1); }
  // Kreaturen bewegen
  for (const e of W.wesen) {
    const zx = e.x * TS, zy = e.y * TS; if (e.px !== zx) e.px += Math.sign(zx - e.px) * 0.5; if (e.py !== zy) e.py += Math.sign(zy - e.py) * 0.5;
    if (--e.t > 0 || sperre || UI.length) continue; e.t = 40 + zufall(100);
    let d = zufall(4); const nah = Math.abs(e.x - s.x) + Math.abs(e.y - s.y);
    if (e.selten && nah < 4) { d = Math.abs(e.x - s.x) > Math.abs(e.y - s.y) ? (e.x > s.x ? 3 : 2) : (e.y > s.y ? 0 : 1); e.t = 12; }
    const nx = e.x + DX[d], ny = e.y + DY[d];
    if (kachel(nx, ny) === ',' && !W.wesen.some(o => o !== e && o.x === nx && o.y === ny)) { e.x = nx; e.y = ny; if (nx === s.x && ny === s.y && !s.geht) { wildKampf(e); return; } }
  }
  if (W.karte.wesen && W.wesen.length < W.karte.wesen.zahl && bildNr % 420 === 0) setzeWesen();
  leuteSchritt();
  if (sperre || UI.length) { ZIEH.rest = 0; return; }
  if (s.geht > 0) {
    const tempo = W.ritt ? (kachel(s.x, s.y) === '~' && !W.aufsprung ? 2 : 1) : gehalten.b || ZIEH.weit ? 2 : 1; s.geht -= tempo; s.px += DX[s.dir] * tempo; s.py += DY[s.dir] * tempo; s.schritt += tempo; s.lief = bildNr;
    if (s.sprung > 0) s.sprung--;
    partnerSchritt();
    if (kachel(s.x, s.y) === ',' || kachel(s.x - DX[s.dir], s.y - DY[s.dir]) === ',') blaetterFlug();
    if (s.geht <= 0) { s.px = s.x * TS; s.py = s.y * TS; s.sprung = 0; angekommen(); }
    return;
  }
  partnerSchritt();
  if (gedr.m) { klick(); hauptMenue(); return; }
  if (gedr.a) { ansprechen(); return; }
  if (ZIEH.rest > 0 && (gehalten.up || gehalten.down || gehalten.left || gehalten.right)) ZIEH.rest = 0;
  for (const [k, d] of [['down', 0], ['up', 1], ['left', 2], ['right', 3]]) if (gehalten[k] || gedr[k] || (ZIEH.rest > 0 && ZIEH.restDir === k)) {
    if (drehtNur(d) || !(gehalten[k] || ZIEH.rest > 0)) return;
    if (ZIEH.rest > 0) ZIEH.rest--; if (s.dir !== d || !s.schub) s.schub = 0;
    s.dir = d; let nx = s.x + DX[d], ny = s.y + DY[d];
    if (kachel(nx, ny) === 'L' && d === 0 && frei(nx, ny + 1)) { s.vx = s.x; s.vy = s.y; s.x = nx; ny += 1; s.y = ny; s.geht = 32; s.sprung = 32; ton(72, 0.1, 'square', 0.04); return; }
    if (frei(nx, ny)) { s.vx = s.x; s.vy = s.y; s.x = nx; s.y = ny; s.geht = 16; ZIEH.getan++; } else if (typeof schiebeDing === 'function' && schiebeDing(nx, ny, d)) { return; } else { ZIEH.rest = 0; const f = figurBei(nx, ny); if (f && ++s.schub > 24) { s.schub = 0; ausweichen(f, d); } }
    return;
  }
  s.dreh = 0;
}
function angekommen() {
  const s = W.s, k = W.karte;
  const tor = (k.tore || []).find(t => t[0] === s.x && t[1] === s.y);
  if (tor && tor[5] && !SP.flags[tor[5]]) { ereignis(async () => { await EREIGNIS[tor[6] || 'waldhueter'](); const zu = s.vx === undefined || Math.abs(s.vx - s.x) + Math.abs(s.vy - s.y) !== 1; if (zu) s.y--; else { s.x = s.vx; s.y = s.vy; } s.px = s.x * TS; s.py = s.y * TS; s.dir = [1, 0, 3, 2][s.dir]; }); return; }
  if (tor && k.nebel && tor[2] === k.nebel.ziel && !SP.flags[k.nebel.flag]) { ereignis(() => EREIGNIS.nebelKreis()); return; }
  if (tor) { ton(60, 0.08, 'triangle', 0.06); starteWechsel(tor[2], tor[3], tor[4]); return; }
  const e = W.wesen.find(o => o.x === s.x && o.y === s.y); if (e) { wildKampf(e); return; }
  for (const f of W.fig) {       // Blickkontakt
    if (!f.kampf || SP.flags['k_' + f.id] || !f.sicht) continue;
    for (let i = 1; i <= f.sicht; i++) { const x = f.x + DX[f.dir] * i, y = f.y + DY[f.dir] * i; if (x === s.x && y === s.y) { trainerKampf(f, true); return; } if (!frei(x, y)) break; }
  }
}
async function ereignis(fn) { sperre++; try { await fn(); } catch (err) { console.error(err); UI.length = 0; K = null; } sperre--; if (sperre === 0 && modus === 'welt' && W && !K) speichern(true); }
function ansprechen() {
  const s = W.s; let x = s.x + DX[s.dir], y = s.y + DY[s.dir]; if (kachel(x, y) === 'c') { x += DX[s.dir]; y += DY[s.dir]; }
  const f = figurBei(x, y), c = kachel(x, y), k = W.karte, pos = x + ',' + y;
  if (W.partner && SP.team.length && Math.round(W.partner.x) === x && Math.round(W.partner.y) === y) { W.partner.herz = 50; W.partner.dir = [1, 0, 3, 2][s.dir]; return; }
  if (f) { f.dir = [1, 0, 3, 2][s.dir]; if (f.kampf && !SP.flags['k_' + f.id]) return trainerKampf(f, false); if (f.kampf) return ereignis(() => rede(f.kampf.nach, f.kampf.name)); if (f.fn) return ereignis(() => EREIGNIS[f.fn](f)); return ereignis(() => rede(f.text, f.name)); }
  if (k.taten && k.taten[pos]) return ereignis(() => EREIGNIS[k.taten[pos]](x, y));
  if (c === 'S' && k.schilder && k.schilder[pos]) return ereignis(() => sag(k.schilder[pos]));
  if (c === 'K') return ereignis(() => sag(k.ranken || 'Dichte Ranken.'));
  if (c === 'T') { const it = (k.items || []).find(i => i.x === x && i.y === y); if (it) return ereignis(async () => { ton(79, 0.2, 'square', 0.05); await sag(it.text); gib(it.item, it.n); SP.flags[it.flag] = 1; if (it.item === 'brief') SP.briefe++; k.z[y][x] = '.'; k.neu = true; await sag(ITEMS[it.item].name + ' eingesteckt.'); }); }
  if (c === 'E') { const b = (k.briefe || []).find(i => i.x === x && i.y === y); if (b) return ereignis(async () => { ton(79, 0.2, 'square', 0.05); await sag('Ein Zettel in Ilvas Handschrift.'); await zeigeBrief(b.nr); if (!SP.post.includes(b.nr)) SP.post.push(b.nr); k.z[y][x] = b.unter; k.neu = true; await sag('Brief ' + SP.post.length + ' von ' + INHALT.briefe.length + ' eingesteckt. Du findest ihn im Tagebuch unter Briefe.'); }); }
  if (c === 'o' && k.koerbe) return ereignis(() => EREIGNIS.korb(k.koerbe[pos]));
  if (c === 'P' || c === 'Q') return ereignis(() => EREIGNIS.pflanze(x));
  if (c === 'b') return ereignis(() => sag('Weich. Aber jetzt ist keine Zeit zum Schlafen.'));
  if (c === 'k') return ereignis(() => sag(k.innen ? 'Bücher, Gläser, getrocknete Blätter. Alles ein bisschen staubig.' : 'Das hat hier jemand abgestellt. Nur kurz, seit Jahren.'));
}

const EREIGNIS = {
  async mama() { await rede(['Da bist du ja. Du siehst müde aus.', 'Setz dich kurz. So. Jetzt geht es allen wieder gut.'], 'Mama'); heileTeam(); ton(72, 0.3, 'triangle', 0.08); if (!SP.flags.starter) await rede('Ilva ist im Dorf! Ihr Zelt steht im Osten. Sie wollte dich sehen.', 'Mama'); },
  async wacheWurzelheim() { if (Math.abs(W.s.y - 18) > 3) await sag('Vom Südtor her pfeift jemand quer durchs ganze Dorf.'); await rede(['Ohne Kreatur in den Farn? Kommt nicht in Frage.', 'Geh zu Ilva. Ihr Zelt steht dort drüben.'], 'Torwächter'); },
  async ilva() {
    if (!SP.flags.starter) return rede(['Ah! Du bist… Moment, ich hab es aufgeschrieben. Irgendwo.', 'Egal. In den drei Körben sitzen drei Kreaturen. Eine davon möchte mit dir gehen.', 'Schau in die Körbe. Und tritt nicht auf meine Notizen.'], 'Ilva');
    if (!SP.flags.boKampf) return rede('Bo scharrt schon mit den Füßen. Sprich mit ihm.', 'Ilva');
    await rede(['Jede Kreatur trägt einen Rest von etwas, das die Welt vergessen hat.', 'Jeder Eintrag in deiner Chronik holt ein Stück davon zurück. Ich halte das für Forschung.', 'Die Hüterin Imme in Blätterdach kennt einen alten Reim. Hör ihn dir an. Und schreib mir!'], 'Ilva');
  },
  async korb(name) {
    if (SP.flags.starter) return sag(name === SP.flags.starter ? 'Der Korb ist leer. Ein paar Haare liegen noch darin.' : 'Die Kreatur im Korb schaut dich an und gähnt.');
    const nr = wesenNr(name), w = WESEN[nr];
    const vorschau = { zeichne() { kasten(70, 12, 100, 100); ctx.drawImage(wesenBild(nr), 88, 16, 64, 64); tx(w.name, 120, 82, { a: 'center', fett: true }); typSchild(w.t1, 105, 95); }, taste() { } }, vp = fenster(vorschau);
    const ja = await frage('Im Korb sitzt ' + w.name + ', Typ ' + TYP_NAME[w.t1] + '. Möchtest du mit ' + w.name + ' gehen?');
    vorschau.fertig(); await vp;
    if (!ja) return;
    SP.team.push(neueKreatur(nr, 5)); SP.flags.starter = name; SP.gesehen[nr] = 1; SP.gebunden[nr] = 1; gib('siegel', 5); gib('heiltee', 2);
    ton(72, 0.12, 'square', 0.05); await pause(8); ton(79, 0.3, 'square', 0.05);
    await sag(w.name + ' klettert aus dem Korb und stupst dich an.');
    await rede(['Wunderbar! Hier, deine Chronik. Und fünf Siegel.', 'Ein Siegel ist ein kleines Versprechen: Du bindest eine Kreatur, und sie vertraut dir. Schwäch sie vorher, dann gelingt es leichter.'], 'Ilva');
    await sag('Chronik, Karte, 5 Siegel und 2 Heiltee erhalten.');
    W.fig = W.fig.filter(f => f.id !== 'wache');
  },
  async boZelt() {
    if (!SP.flags.starter) return rede(['Ich war zuerst da! Aber Ilva sagt, du darfst zuerst wählen.', 'Mach schon. Ich nehme dann die, die deine ärgert.'], 'Bo');
    const gegen = { Knospel: 'Zündel', Zündel: 'Plitsch', Plitsch: 'Knospel' }[SP.flags.starter];
    await rede(['Dann nehme ich ' + gegen + '. Ha!', 'Komm, einmal ausprobieren. Nur zum Spaß!'], 'Bo');
    const sieg = await kampf([neueKreatur(wesenNr(gegen), 5)], { name: 'Bo', geld: 100, ohneStrafe: true });
    heileTeam();
    await rede(sieg ? ['Nicht schlecht! Aber ich bin trotzdem zuerst in Blätterdach.', 'Bis dann, Schnecke!'] : ['Gewonnen! Mach dir nichts draus, ich bin halt schneller.', 'Wir sehen uns in Blätterdach!'], 'Bo');
    SP.flags.boKampf = 1; W.fig = W.fig.filter(f => f.id !== 'bo_zelt');
    await rede('Der Junge rennt immer. Geh du in Ruhe. Durch das Südtor kommst du auf den Farnpfad.', 'Ilva');
  },
  async rasthaus() {
    await rede(HAUSGRUSS[W.karte.id] || 'Willkommen im Rasthaus. Ruht euch aus, das kostet nichts.', 'Wirtin');
    heileTeam(); SP.rast = { karte: W.karte.id, x: 4, y: 3 }; for (const m of [60, 64, 67, 72]) { ton(m, 0.25, 'triangle', 0.08); await pause(9); }
    await rede('So. Alle wieder munter' + (SP.gehege.length ? ', auch die im Gehege' : '') + '. Komm gut weiter!', 'Wirtin');
  },
  async pflanze(x) {
    if (SP.flags.halle1_offen) return sag('Die Pflanze wiegt sich wach hin und her.');
    const z = W.karte.z, folge = W.folge || (W.folge = []);
    if (x === 5) { W.folge = []; z[5][2] = 'P'; z[5][8] = 'P'; W.karte.neu = true; ton(50, 0.3, 'square', 0.06); return sag('Die mittlere Pflanze ist hellwach und schnappt nach dir. Die anderen schlafen erschrocken wieder ein.'); }
    const seite = x === 2 ? 'L' : 'R'; if (folge.includes(seite)) return sag('Diese Pflanze ist schon wach.');
    if (seite === 'R' && !folge.includes('L')) { ton(50, 0.3, 'square', 0.06); return sag('Die rechte Pflanze kichert kurz und schläft sofort wieder ein. Vielleicht ist die Reihenfolge falsch.'); }
    folge.push(seite); z[5][x] = 'Q'; W.karte.neu = true; ton(seite === 'L' ? 67 : 72, 0.25, 'triangle', 0.08);
    await sag(seite === 'L' ? 'Du stupst die linke Pflanze an. Sie gähnt und blinzelt.' : 'Du stupst die rechte Pflanze an. Sie lacht leise.');
    if (folge.length === 2) { SP.flags.halle1_offen = 1; oeffneHalle(); for (const m of [60, 64, 67, 72, 76]) { ton(m, 0.2, 'triangle', 0.08); await pause(6); } await sag('Die Ranken wachen auf und ziehen sich zurück. Der Weg zur Hüterin ist frei.'); }
  },
  async imme(f) {
    if (SP.flags.zeichen1) return rede(['Links gähnt, rechts lacht, die Mitte wacht. Seltsam, oder?', 'Seit du hier warst, summt die Halle nachts ein bisschen. Als würde sie sich erinnern.'], 'Imme');
    await rede(['Du hast die Pflanzen geweckt. Dann kennst du den Reim.', 'Ich bin Imme, Hüterin von Blätterdach. Meine Kreaturen sind klein und viele. Zeig mir, was du gebunden hast!'], 'Imme');
    const sieg = await kampf([neueKreatur(wesenNr('Piekel'), 9), neueKreatur(wesenNr('Grashupf'), 9), neueKreatur(wesenNr('Dornwacht'), 11)], { name: 'Hüterin Imme', geld: 600, lied: 'halle' });
    if (!sieg) return;
    SP.flags.zeichen1 = 1; SP.zeichen.push('Wimmelzeichen'); gib('silbersiegel', 3);
    for (const m of [67, 72, 76, 79, 84]) { ton(m, 0.25, 'square', 0.06); await pause(7); }
    await sag('Du erhältst das Wimmelzeichen und 3 Silbersiegel.'); await sag('Neue Wegkunst: Schneise! Kreaturen mit Klauen oder Klingen können jetzt Ranken durchtrennen. Alle Wegkünste stehen im Menü unter Zeichen.');
    await rede(['Das Zeichen gehört dir. Und der Reim auch, wenn du willst.', 'Links gähnt, rechts lacht, die Mitte wacht. Meine Großmutter sagte, er sei älter als der Wald.', 'Ich halte das für einen Zeitvertreib. Aber die Ranken hören darauf. Komisch, nicht?'], 'Imme');
    await rede('Der Waldhüter lässt dich jetzt nach Süden. Dort beginnt das Nebelmoor. Und such den Tempel am Dickichtweg! Meine Großmutter hat den Reim von dort.', 'Imme');
  },
};

// ---------- Menues ----------
// ---------- Titel ----------
async function titel() {
  modus = 'titel'; lied('titel');
  if (window.claude && typeof window.claude.use === 'function' && !WOLKE.gewartet) {       // kurz auf den Stand aus dem Konto warten, damit kein aelterer Stand weitergespielt wird
    WOLKE.gewartet = true; const p = fenster({ merk: 'wolke', zeichne() { tx('Spielstand wird gesucht' + '.'.repeat(1 + (bildNr >> 4) % 3), 192, 126, { a: 'center', g: 7, c: '#d8e6ff', schatten: '#0c1030' }); }, taste() { } }), f = UI[UI.length - 1];
    await Promise.race([WOLKE.fertig, new Promise(r => setTimeout(r, 4000))]); f.fertig(); await p;
  }
  for (; ;) {
    const stand = laden(), opts = stand ? ['Weiterspielen', 'Neues Spiel'] : ['Neues Spiel'];
    const i = await wahl(opts, { x: 148, y: stand ? 110 : 122, w: 86, ab: false, c: '#fff7e6' });
    if (stand && i === 0 && zuNeu(stand)) { await sag(ZU_NEU); continue; }
    if (stand && i === 0) { SP = stand; WOLKE.geladenT = stand.gespeichert || 0; break; }
    if (stand && !(await frage('Der alte Spielstand wird dabei überschrieben. Neu anfangen?'))) continue;
    await rede(['Vor langer Zeit hat die Welt etwas vergessen. Mit Absicht.', 'Jede Kreatur trägt einen Rest davon in sich. Wer sie bindet und in die Chronik schreibt, holt ein Stück zurück.', 'Die einen nennen das Forschung. Die anderen eine Riesendummheit.']);
    await sag('Wie heißt du?');
    const namen = ['Mika', 'Runa', 'Tavi', 'Enna', 'Koro', 'Lio', 'Suri', 'Jaro'], n = await wahl(namen.concat(['Eigener Name']), { x: 56, y: 30, w: 128, spalten: 2, ab: false }); let name = namen[n]; if (!name) { name = await namensFeld('Wie heißt du?', '', 10); if (!name) continue; }
    SP = neuerStand(name); break;
  }
  modus = 'welt'; ladeKarte(SP.karte, SP.x, SP.y, SP.dir);
  if (!SP.flags.intro) { SP.flags.intro = 1; ereignis(() => rede(['Guten Morgen, ' + SP.name + '!', 'Ilva ist im Dorf. Ihr Zelt steht im Osten von Wurzelheim. Sie hat nach dir gefragt.'], 'Mama')); }
}

// ---------- Anzeige ----------
function zeichneAtmo(dunkel) {
  if (dunkel <= 0.35) return;
  const nachtJetzt = true, n = BILD.n(14);
  for (let i = 0; i < n; i++) {
    const drift = nachtJetzt ? 0.08 : 0.14, B = BILD.b, H = BILD.h;
    const x = ((hashI(i, 3, 21) * B + bildNr * drift + Math.sin(bildNr / 46 + i * 0.9) * 10) % B + B) % B;
    const y = ((hashI(i, 7, 29) * H + Math.sin(bildNr / 58 + i * 1.1) * 12 + bildNr * 0.03) % H + H) % H;
    const px = Math.round(x), py = Math.round(y);
    if (nachtJetzt) {
      const puls = 0.35 + 0.5 * (0.5 + 0.5 * Math.sin(bildNr / 11 + i * 1.7));
      ctx.fillStyle = 'rgba(180,255,110,' + (0.18 * puls).toFixed(3) + ')';
      ctx.fillRect(px - 1, py - 1, 4, 4);
      ctx.fillStyle = 'rgba(220,255,140,' + (puls * Math.min(1, dunkel + 0.25)).toFixed(3) + ')';
      ctx.fillRect(px, py, 2, 2);
      ctx.fillStyle = 'rgba(255,255,210,' + (puls * 0.7).toFixed(3) + ')';
      ctx.fillRect(px, py, 1, 1);
    }
  }
}
function zeichneWelt() {
  const s = W.s, k = W.karte, [kx, ky] = BILD.kamera(k, s.px, s.py);
  BILD.fein();                                                     // feine Ebene: BILD.b x BILD.h
  if (k.innen) { ctx.fillStyle = '#14101c'; ctx.fillRect(0, 0, BILD.b, BILD.h); }
  const bew = [], schatten = (x, y) => { ctx.fillStyle = 'rgba(16,24,20,0.28)'; ctx.beginPath(); ctx.ellipse(x + 16, y + 30, 12, 4.4, 0, 0, Math.PI * 2); ctx.fill(); };
  const figur = (look, dir, fr, x, y) => ctx.drawImage(figurBild(look), (dir * FIG_FRAMES + (fr || 0)) * FIG_W, 0, FIG_W, FIG_H, x - 8, y - 24, FIG_W, FIG_H);
  const grasVorn = (tx, ty) => { if (kachel(tx, ty) === ',') { const dx = Math.round(Math.sin(bildNr / 10 + tx) * 1.4); ctx.drawImage(hochBild(hochSaat(tx, ty), true), tx * K2 - 3 - kx + dx, ty * K2 - 3 - ky); } };
  // Wesen im hohen Gras bleiben verborgen: man sieht nur das Rascheln. Seltene rascheln kuerzer und seltener.
  for (const e of W.wesen) bew.push({ y: e.y * K2 + 2, z() {
    const unterwegs = e.px !== e.x * TS || e.py !== e.y * TS, takt = (bildNr + e.x * 37 + e.y * 91) % (e.selten ? 230 : 110); if (!unterwegs && takt >= (e.selten ? 20 : 38)) return;
    const x = Math.round(e.px * 2) - kx, y = Math.round(e.py * 2) - ky, dx = ((bildNr >> 2) & 1) ? 1 : -1;
    ctx.drawImage(hochBild(hochSaat(e.x, e.y), false), x - 3 + dx, y - 4);
    for (let i = 0; i < 3; i++) { const p = ((bildNr + i * 9 + e.x * 5) % 26) / 26; ctx.fillStyle = i % 2 ? '#a2e684' : '#66c05e'; ctx.fillRect(Math.round(x + 7 + i * 8 + Math.sin(p * 6 + i) * 3), Math.round(y + 12 - p * 16), 2, 2); }
  } });
  for (const f of W.fig) bew.push({ y: Math.round(f.py * 2), z() { const x = Math.round(f.px * 2) - kx, y = Math.round(f.py * 2) - ky, fr = f.geht > 0 ? [1, 0, 2, 0][(f.schritt >> 3) & 3] : 0; if (f.wesen) maleGang(ctx, x + 16, y + 28, { nr: wesenNr(f.wesen), dir: f.dir, weg: f.schritt || 0, geht: f.geht > 0, ruhe: 0 }); else schatten(x, y),  figur(LOOK[f.look], f.dir, fr, x, y); grasVorn(f.x, f.y); if (f.ruf > 0) { f.ruf--; ctx.fillStyle = '#fffaf0'; ctx.fillRect(x + 8, y - 46, 16, 18); ctx.fillStyle = '#c85040'; ctx.fillRect(x + 14, y - 42, 4, 8); ctx.fillRect(x + 14, y - 32, 4, 3); } } });
  for (const d of W.dinge || []) { const b = d.male ? d.male(d) : d.bild; if (b) bew.push({ y: d.flach ? -9999 : d.py * 2 + (d.tief || 0), z() { ctx.drawImage(b, Math.round(d.px * 2) + 16 - (b.width >> 1) - kx, Math.round(d.py * 2) + 32 - b.height - (d.hoch || 0) - ky); } }); }
  for (const f of W.fische || []) bew.push({ y: -9998, z() { const x = Math.round(f.px * 2) - kx + 16, y = Math.round(f.py * 2) - ky + 18, q = f.dir < 2, w = Math.sin(bildNr / 9 + f.w) * 2; ctx.fillStyle = 'rgba(10,40,70,0.42)'; ctx.beginPath(); ctx.ellipse(x, y, q ? 6 : 12, q ? 11 : 6, 0, 0, 7); ctx.fill(); ctx.beginPath(); const s2 = [0, 0, 1, -1][f.dir], t2 = [-1, 1, 0, 0][f.dir]; ctx.moveTo(x + s2 * 9, y + t2 * 8); ctx.lineTo(x + s2 * 17 + (q ? -6 + w : 0), y + t2 * 16 + (q ? 0 : -5 + w)); ctx.lineTo(x + s2 * 17 + (q ? 6 + w : 0), y + t2 * 16 + (q ? 0 : 5 + w)); ctx.fill(); if ((bildNr + f.w * 7) % 160 < 30) { const r = ((bildNr + f.w * 7) % 160) / 2; ctx.strokeStyle = 'rgba(230,250,255,' + (0.6 - r / 30).toFixed(2) + ')'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(x, y, r + 3, (r + 3) * 0.5, 0, 0, 7); ctx.stroke(); } } });
  if (SP.team.length && W.partner && !k.innen && !W.ritt) bew.push({ y: W.partner.py * 2, z() {
    const p = W.partner, x = Math.round(p.px * 2) - kx, y = Math.round(p.py * 2) - ky; maleBegleiter(ctx, kx, ky); grasVorn(p.x, p.y);
    if (p.herz > 0) { ctx.fillStyle = '#f07090'; ctx.fillRect(x + 12, y - 36 - Math.round((50 - p.herz) / 8), 3, 3); ctx.fillRect(x + 16, y - 36 - Math.round((50 - p.herz) / 8), 3, 3); ctx.fillRect(x + 13, y - 34 - Math.round((50 - p.herz) / 8), 5, 3); }
  } });
  const spieler = (geist) => {
    const fr = s.geht > 0 ? [1, 0, 2, 0][(s.schritt >> 3) & 3] : 0, hop = (s.sprung > 0 || s.geht > 16) ? -Math.round(Math.sin((32 - (s.sprung || s.geht)) / 32 * Math.PI) * 14) : 0, x = Math.round(s.px * 2) - kx, y = Math.round(s.py * 2) - ky;
    if (W.ritt) { if (!geist) maleRitt(ctx, x, y); return; }
    if (geist) ctx.globalAlpha = 0.3; else { schatten(x, y + (hop ? 4 : 0)); if (hop) { ctx.fillStyle = 'rgba(16,24,20,0.18)'; ctx.beginPath(); ctx.ellipse(x + 16, y + 30, 8, 3, 0, 0, Math.PI * 2); ctx.fill(); } }
    figur(LOOK.spieler, s.dir, fr, x, y + hop); ctx.globalAlpha = 1;
    if (!geist && !hop) { grasVorn(s.x, s.y); if (s.geht > 0) grasVorn(s.x - DX[s.dir], s.y - DY[s.dir]); }
  };
  bew.push({ y: -9997, z() { kielwasser(ctx, kx, ky); maleRing(ctx, kx, ky); maleTritte(ctx, kx, ky); } }); if (W.sprungW) bew.push({ y: s.py * 2 + (s.dir === 1 ? 0 : 2), z() { maleSprung(ctx, kx, ky); } }); if ((W.gischt || []).length) bew.push({ y: s.py * 2 + 40, z() { maleGischt(ctx, kx, ky); } });
  bew.push({ y: s.py * 2 + 1, z() { spieler(false); } });      // die eigene Figur bleibt der letzte Eintrag, darauf verlässt sich tools/sichttest.py
  const dunkel = k.innen ? 0 : nachtTiefe();
  zeichneKarte(ctx, k, kx, ky, BILD.b, BILD.h, bildNr, bew, dunkel, () => spieler(true));     // der blasse zweite Abdruck haelt die Figur hinter Kronen und Daechern sichtbar
  if (!k.innen) {
    zeichneAtmo(dunkel);
    for (let y = Math.floor(ky / K2); y <= Math.floor((ky + BILD.h) / K2); y++) for (let x = Math.floor(kx / K2); x <= Math.floor((kx + BILD.b) / K2); x++) {
      if (y < 0 || x < 0 || y >= k.h || x >= k.w) continue;
      const ch = k.z[y][x], ox = x * K2 - kx, oy = y * K2 - ky, sway = Math.round(Math.sin(bildNr / 14 + x * 0.7 + y) * 1.5);
      if (!k.kahl && (ch === '*' || (ch === '.' && hashI(x, y, 90) < 0.34))) { ctx.fillStyle = '#f27aa2'; ctx.fillRect(ox + 10 + sway, oy + 12, 2, 2); ctx.fillStyle = '#f8d64e'; ctx.fillRect(ox + 18 - sway, oy + 18, 2, 2); }
      if (ch === '~' && hashI(x, y, 19) > 0.84) { const gx = ox + 5 + (((bildNr >> 5) + x * 2) % 16), gy = oy + 10 + ((y + (bildNr >> 6)) % 10); ctx.fillStyle = '#d4f4f2'; ctx.fillRect(gx, gy, 3, 1); }
    }
    for (const b of W.blaetter || []) { ctx.fillStyle = b.c; ctx.fillRect(Math.round(b.x - kx), Math.round(b.y - ky), 2, 2); }
  }
  if (W.fade > 0) { ctx.fillStyle = 'rgba(8,10,16,' + (W.fade / 12).toFixed(3) + ')'; ctx.fillRect(0, 0, BILD.b, BILD.h); }
  BILD.grob();
  if (typeof zeichneStimmung === 'function') zeichneStimmung(k, kx, ky, dunkel);
  if (W.titelT > 0 && !UI.length) {
    const ein = W.titelEin > 0 ? (18 - W.titelEin) / 18 : 1, aus = W.titelT < 28 ? W.titelT / 28 : 1, a = Math.min(ein, aus);
    const w = breite(k.titel, 8) + 16, bx = BILD.l + 4 - (1 - ein) * (BILD.l + w + 8), by = BILD.o + 4;
    ctx.globalAlpha = a; kasten(bx, by, w, 16); tx(k.titel, bx + 8, by + 4); ctx.globalAlpha = 1;
  }
}
// Der Titel auf dem ganzen Schirm: Himmel nach oben, die Landschaft gespiegelt zu den Seiten, die Wiese gespiegelt nach unten. So sieht man keine Naht
function titelWeite(h) {
  const l = -BILD.mx * 2, o = -BILD.my * 2, r = l + BILD.b, u = o + BILD.h, G = 72, stueck = (x, y, sy, sh, sx, kopf) => { ctx.save(); ctx.translate(x + (sx ? 480 : 0), y + (kopf ? sh : 0)); ctx.scale(sx ? -1 : 1, kopf ? -1 : 1); ctx.drawImage(h, 0, sy, 480, sh, 0, 0, 480, sh); ctx.restore(); };
  for (let i = 0; i < 90; i++) { const x = l + hashI(i, 1, 77) * BILD.b, y = o + hashI(i, 2, 77) * (86 - o); ctx.fillStyle = i % 5 ? '#c8d0ff' : '#ffffff'; ctx.globalAlpha = 0.45 + 0.4 * Math.sin(bildNr / 40 + i * 2); ctx.fillRect(Math.round(x), Math.round(y), 1, 1); } ctx.globalAlpha = 1;
  for (let n = -1; n < 2; n++) if (n * 480 < r && n * 480 + 480 > l) { if (n) stueck(n * 480, 88, 0, 232, true, false); for (let i = 0, y = 320; y < u; y += G, i++) stueck(n * 480, y, 232 - G, G, !!n, !(i & 1)); }
}
function zeichneTitel() {
  BILD.fein(); ctx.fillStyle = '#1a1f52'; BILD.decke(); { const h = kampfHintergrund(true); if (BILD.voll) titelWeite(h); ctx.drawImage(h, 0, 88); } BILD.grob();
  for (let i = 0; i < 5; i++) { const r = ((bildNr / 2 + i * 40) % 200); ctx.strokeStyle = 'rgba(240,224,160,' + (0.3 * (1 - r / 200)).toFixed(3) + ')'; ctx.lineWidth = 0.5; ctx.beginPath(); ctx.ellipse(120, 40, r, r * 0.42, 0, 0, 7); ctx.stroke(); }
  { const titel = [...'NACHHALL'], g = 30; ctx.font = g * SGR + 'px ' + SCHRIFT; const ws = titel.map(ch => ctx.measureText(ch).width + 3); let x = 120 - ws.reduce((a, b) => a + b, 0) / 2 + 1.5;
    titel.forEach((ch, i) => { const y = 16 + Math.round(Math.sin(bildNr / 28 - i * 0.7) * 3) / 2; tx(ch, x, y + 1.5, { g, c: '#a8782c', fett: true, schatten: '#0c1030' }); tx(ch, x, y, { g, c: '#f6e6a8', fett: true }); x += ws[i]; }); }
  tx('Ein Sammelspiel vom Erinnern', 120, 54, { a: 'center', c: '#d8e6ff', schatten: '#0c1030' });
  const zeig = [wesenNr('Knospel'), wesenNr('Zündel'), wesenNr('Plitsch')]; zeig.forEach((nr, i) => { const x = 2 + i * 46, y = 84 + (i === 1 ? 6 : 0) - Math.round(Math.abs(Math.sin(bildNr / 24 + i * 1.3)) * 3); schattenOval(x + 32, 143 + (i === 1 ? 6 : 0), 13, 2.5); ctx.drawImage(wesenBild(nr), x, y, 64, 64); });
}
function bild() {
  bildNr++;
  // wartende Pausen
  for (let i = wartende.length - 1; i >= 0; i--) if (--wartende[i].n <= 0) wartende.splice(i, 1)[0].r();
  // Finger: ein Tipp aufs Bild waehlt den getroffenen Eintrag. Wo es nichts zu treffen gibt, gilt er als A.
  if (ZIEH.tipp) { const p = ZIEH.tipp, f = UI[UI.length - 1]; ZIEH.tipp = null; if (f && f.tipp) f.tipp(p.x, p.y); else gedr.a = true; }
  // Eine gehaltene Richtung wiederholt sich in Fenstern, damit lange Listen nicht Druck fuer Druck gehen.
  // Wer die Richtung schon aus der Welt mitbringt, loest nichts aus, bis er einmal loslaesst.
  for (const k of ['up', 'down', 'left', 'right']) { if (!gehalten[k] || !UI.length) haltT[k] = gehalten[k] ? -1 : 0; else if (haltT[k] >= 0 && ++haltT[k] > 22 && haltT[k] % 6 === 0) gedr[k] = true; }
  // Eingabe an das oberste Fenster oder die Welt
  const oben = UI[UI.length - 1];
  if (oben) { for (const k in gedr) if (gedr[k] && oben.taste) { oben.taste(k); if (UI[UI.length - 1] !== oben) break; } }
  if (modus === 'welt' && W && !K) weltSchritt();
  if (WOLKE.frage && WOLKE.stand && modus === 'welt' && W && !K && !UI.length && sperre === 0) ereignis(async () => { const neu = WOLKE.stand; if (zuNeu(neu)) { WOLKE.zuNeu = true; WOLKE.bereit = false; WOLKE.frage = false; return sag('Auf einem anderen Gerät hast du schon in einer neueren Fassung gespielt. Schließ das Spiel einmal und öffne es neu, dann geht es dort weiter.'); } if (await frage('Auf einem anderen Gerät liegt ein neuerer Spielstand. Den laden?')) { SP = neu; WOLKE.geladenT = WOLKE.t; ladeKarte(SP.karte, SP.x, SP.y, SP.dir); } WOLKE.frage = false; });
  for (const k in gedr) gedr[k] = false;
  BILD.x0 = BILD.y0 = 0; BILD.grob(); ctx.imageSmoothingEnabled = false;
  if (modus === 'titel') BILD.imFenster(zeichneTitel); else if (K) BILD.imFenster(() => BILD.buehne(K, zeichneKampf)); else { if (BILD.umfeld && !UI.some(f => f.buehne)) BILD.umfeld = null; if (W) zeichneWelt(); }
  if (UI.length) BILD.imFenster(() => { for (const f of UI.slice()) if (f.buehne && !K) BILD.buehne(UI.find(q => q.buehne), () => f.zeichne()); else f.zeichne(); });
}
function druck(k, an) { if (an && !gehalten[k]) { gedr[k] = true; tonStart(); if (AC && AC.state === 'suspended') AC.resume(); } gehalten[k] = an; }
const ANZEIGER = typeof matchMedia === 'function' ? matchMedia('(hover: hover) and (pointer: fine)') : { matches: true };
function groesse() {
  const seite = document.getElementById('seite'), dpr = window.devicePixelRatio || 1, voll = !ANZEIGER.matches && Math.min(innerWidth, innerHeight) >= 500;      // ein Tablet, auch mit halbem Schirm. Handys und Computer behalten ihr gerahmtes Bild
  if (voll !== BILD.voll) { BILD.voll = voll; document.body.classList.toggle('voll', voll); }
  if (voll) return groesseVoll(seite, dpr); BILD.setze(480, 320); BILD.l = BILD.o = BILD.r = BILD.u = BILD.fx = BILD.fy = BILD.mx = BILD.my = BILD.hinter = 0; cv.style.left = cv.style.top = '';
  // Das Bild fuellt den Rahmen. Gerechnet wird mit dem naechsten geraden Massstab darueber und dann weich verkleinert:
  // so bleiben alle Bildpunkte gleich gross, auch wenn der Bildschirm kein glattes Vielfaches hergibt.
  const r = document.getElementById('rahmen'), breit = Math.max(120, r.clientWidth - 12), hoch = Math.max(80, r.clientHeight - 12);
  const f = Math.min(breit / LW, hoch / LH), ziel = f * dpr, neu = Math.max(2, Math.min(10, 2 * Math.ceil(ziel / 2 - 0.02)));
  cv.style.width = Math.floor(LW * f) + 'px'; cv.style.height = Math.floor(LH * f) + 'px'; cv.style.imageRendering = neu >= ziel - 0.05 ? 'auto' : 'pixelated'; BILD.punkt = f;
  if (neu !== SC || cv.width !== LW * neu || cv.height !== LH * neu) { SC = neu; cv.width = LW * SC; cv.height = LH * SC; }
}
// Tablet: Das Bild füllt den Schirm. Ein feiner Punkt ist eine ganze Zahl von Bildschirmpunkten groß, so bleibt alles scharf, und es passt mehr Welt hinein
function groesseVoll(seite, dpr) {
  const st = getComputedStyle(seite), z = (n) => parseFloat(st[n]) || 0, up = document.getElementById('update'), leiste = up && !up.hidden ? Math.round(up.getBoundingClientRect().bottom) : 0, breit = innerWidth, hoch = innerHeight - leiste, quer = innerWidth > innerHeight;
  const rand = { l: z('paddingLeft'), o: leiste ? 0 : z('paddingTop'), r: z('paddingRight'), u: z('paddingBottom') };
  // So groß wäre ein feiner Punkt im gerahmten Bild von früher, in Bildschirmpunkten. Daran hängt, wie groß die Figur ist
  const frueher = Math.min((breit - 12) / 480, (hoch - (quer ? 94 : 202)) / 320) * dpr; let n = Math.floor(frueher + 0.001), m = n;
  if (n < frueher * 0.86) { if (n + 1 <= frueher * 1.1) n = m = n + 1; else { m = frueher * 0.9; n = Math.ceil(m); } }      // passt keine ganze Zahl, wird wie auf dem Handy eine Stufe zu groß gemalt und weich verkleinert
  const je = m / dpr, uebern = 3, b = 2 * Math.ceil((breit + uebern * 2) / je / 2), h = 2 * Math.ceil((hoch + uebern * 2) / je / 2), c = BILD.punkt = je * 2;      // ein kleines Stück liegt hinter dem Schirmrand, damit auch ein Wackeln nichts Leeres zeigt
  BILD.setze(b, h); BILD.hinter = uebern / c; seite.style.setProperty('--oben', leiste + 'px');
  for (const [k, v] of Object.entries(rand)) BILD[k] = (v + uebern) / c; BILD.r += b / 2 - (breit + uebern * 2) / c; BILD.u += h / 2 - (hoch + uebern * 2) / c;
  cv.style.width = b * je + 'px'; cv.style.height = h * je + 'px'; cv.style.left = cv.style.top = -uebern + 'px'; cv.style.imageRendering = Math.abs(n - m) < 0.001 || n > m ? 'auto' : 'pixelated';
  if (SC !== n * 2 || cv.width !== b * n || cv.height !== h * n) { SC = n * 2; cv.width = b * n; cv.height = h * n; }
  // Das Fensterblatt liegt unten, aber nie unter den Tasten: mit Steuerkreuz rechts daneben, sonst darüber. Reicht der Platz nicht, wird das Kreuz kleiner
  const boden = Math.max(14, rand.u), knopf = 72, luft = 8, frei = BILD.gh - BILD.o - BILD.hinter - 160, hebe = (px) => (px + luft) / c + BILD.u - rand.u / c; let kreuz = 1, fx = (BILD.gb - 240) / 2, fy = hebe(boden + knopf);
  if (mitKreuz) for (kreuz of [1.1, 1, 0.9, 0.8, 0.7]) { const w = 162 * kreuz, rechts = (Math.max(16, rand.l) + w + luft + uebern) / c; if (rechts + 240 <= BILD.gb - BILD.r + rand.r / c) { fx = Math.max(fx, rechts); break; } if (hebe(boden + w) <= frei || kreuz === 0.7) { fy = hebe(boden + w); break; } }
  fy = Math.max(0, Math.min(fy, BILD.gh - 160)); BILD.fx = Math.round(fx * 2) / 2; BILD.fy = Math.round((BILD.gh - 160 - fy) * 2) / 2; BILD.mx = Math.round(BILD.gb - 240) / 2; BILD.my = Math.min(BILD.fy, Math.round(BILD.gh - 160 - fy * 0.5) / 2); seite.style.setProperty('--kreuz', kreuz);
}
function start(heiss) {
  cv = document.getElementById('bild'); ctx = cv.getContext('2d'); document.body.classList.toggle('mitkreuz', mitKreuz); baueBaeume(); groesse(); addEventListener('resize', groesse); addEventListener('orientationchange', () => setTimeout(groesse, 200)); if (ANZEIGER.addEventListener) ANZEIGER.addEventListener('change', groesse); if (window.ResizeObserver) { const o = new ResizeObserver(groesse); o.observe(document.getElementById('rahmen')); o.observe(document.getElementById('update')); }
  for (const n of ['gesturestart', 'gesturechange', 'dblclick', 'contextmenu']) document.addEventListener(n, e => e.preventDefault()); document.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
  const wecken = () => { tonStart(); if (AC && AC.state === 'suspended') AC.resume(); }; for (const n of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(n, wecken);
  const TASTEN = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right', z: 'a', y: 'a', Enter: 'a', ' ': 'a', x: 'b', Escape: 'b', Backspace: 'b', m: 'm', Shift: 'm', Tab: 'm' };
  addEventListener('keydown', e => { const k = TASTEN[e.key] || TASTEN[e.key.toLowerCase()]; if (k) { druck(k, true); e.preventDefault(); } });
  addEventListener('keyup', e => { const k = TASTEN[e.key] || TASTEN[e.key.toLowerCase()]; if (k) { druck(k, false); e.preventDefault(); } });
  for (const b of document.querySelectorAll('[data-t]')) {
    const k = b.dataset.t, an = (e) => { e.preventDefault(); b.classList.add('an'); druck(k, true); }, aus = (e) => { e.preventDefault(); b.classList.remove('an'); druck(k, false); };
    b.addEventListener('pointerdown', an); b.addEventListener('pointerup', aus); b.addEventListener('pointercancel', aus); b.addEventListener('pointerleave', aus); b.addEventListener('contextmenu', e => e.preventDefault());
  }
  // Finger (und Maus) ueberall ausser auf den Tasten: wischen haelt eine Richtung, ein kurzer Tipp aufs Bild waehlt
  const finger = new Map();
  const imBild = (e) => BILD.finger(e);
  const ziehe = () => {
    let dx = ZIEH.x - ZIEH.ax, dy = ZIEH.y - ZIEH.ay, d = Math.hypot(dx, dy);
    if (d > ZIEH_MAX) { const f = (d - ZIEH_MAX) / d; ZIEH.ax += dx * f; ZIEH.ay += dy * f; dx -= dx * f; dy -= dy * f; d = ZIEH_MAX; }     // der Aufsetzpunkt wandert mit, so bleibt jede Wende kurz
    let neu = null;
    if (d >= (ZIEH.dir ? ZIEH_TOT * 0.6 : ZIEH_TOT)) {
      const alt = ZIEH.dir, altQuer = alt === 'left' || alt === 'right', ax = Math.abs(dx), ay = Math.abs(dy);
      const quer = !alt ? ax > ay : altQuer ? ax * 1.35 > ay : !(ay * 1.35 > ax);                                                  // die bisherige Achse haelt, bis die andere deutlich ueberwiegt
      neu = quer ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
    }
    if (neu !== ZIEH.dir) { if (ZIEH.dir) druck(ZIEH.dir, false); if (neu) druck(neu, true); ZIEH.dir = neu; ZIEH.getan = 0; }
    ZIEH.fern = !!neu && d >= ZIEH_RENN;
  };
  const loslassen = (id, sauber) => {
    finger.delete(id); if (id !== ZIEH.id) return;
    if (sauber && ZIEH.dir && performance.now() - ZIEH.t0 < ZIEH_KURZ) {                       // kurzer Wisch: so weit gehen, wie gewischt wurde
      const quer = ZIEH.dir === 'left' || ZIEH.dir === 'right', feld = cv.getBoundingClientRect().width / BILD.b * 32, weg = Math.abs(quer ? ZIEH.x - ZIEH.sx : ZIEH.y - ZIEH.sy);
      ZIEH.restDir = ZIEH.dir; ZIEH.rest = Math.max(0, Math.max(1, Math.min(6, Math.round(weg / feld))) - ZIEH.getan);      // was schon gelaufen ist, zählt mit
    }
    if (sauber && ZIEH.dir) document.body.classList.add('kannwischen'); if (ZIEH.dir) druck(ZIEH.dir, false); ZIEH.id = null; ZIEH.dir = null; ZIEH.fern = ZIEH.weit = false;
  };
  document.addEventListener('pointerdown', e => {
    if ((e.target.closest && e.target.closest('[data-t],#update')) || (e.pointerType === 'mouse' && e.button !== 0)) return;
    finger.set(e.pointerId, { x: e.clientX, y: e.clientY, t: performance.now(), still: true, bild: !!imBild(e) });
    if (!mitKreuz && ZIEH.id === null) { ZIEH.id = e.pointerId; ZIEH.ax = ZIEH.x = ZIEH.sx = e.clientX; ZIEH.ay = ZIEH.y = ZIEH.sy = e.clientY; ZIEH.t0 = performance.now(); ZIEH.rest = 0; ZIEH.dir = null; ZIEH.fern = ZIEH.weit = false; }
  });
  document.addEventListener('pointermove', e => {
    const f = finger.get(e.pointerId); if (!f) return; if (Math.hypot(e.clientX - f.x, e.clientY - f.y) >= ZIEH_TOT) f.still = false;
    if (e.pointerId === ZIEH.id) { ZIEH.x = e.clientX; ZIEH.y = e.clientY; ziehe(); }
  });
  document.addEventListener('pointerup', e => { const f = finger.get(e.pointerId), p = imBild(e); if (f && f.still && f.bild && p && performance.now() - f.t < 500) ZIEH.tipp = p; loslassen(e.pointerId, true); });
  document.addEventListener('pointercancel', e => loslassen(e.pointerId));
  const alleLos = () => { for (const id of [...finger.keys()]) loslassen(id); }; addEventListener('blur', alleLos); document.addEventListener('visibilitychange', () => { if (document.hidden) alleLos(); });
  cv.addEventListener('touchstart', e => e.preventDefault(), { passive: false });     // keine Lupe, kein Doppeltipp-Zoom auf dem Bild
  // fester Takt von 60 Schritten je Sekunde, egal wie schnell der Bildschirm ist (iPad Pro zeigt 120 Bilder)
  let letzte = 0, rest = 0;
  const lauf = (t) => { rest += Math.min(100, t - (letzte || t)); letzte = t; let n = 0; while (rest >= 15 && n < 4) { rest -= 1000 / 60; n++; try { bild(); } catch (err) { console.error(err); } } if (n === 4 || rest < -5) rest = 0; requestAnimationFrame(lauf); };
  if (!window.__ohneSchleife) requestAnimationFrame(lauf);
  if (window.claude && window.claude.hot && window.claude.hot.snapshot) try { window.claude.hot.snapshot(() => (SP && W ? (speichern(true), SP) : {})); } catch (e) { }
  updateStart(); if (!(heiss && heiss.v === 1 && heiss.name)) heiss = updateWeiter() || heiss; if (zuNeu(heiss)) heiss = null;
  if (heiss && heiss.v === 1 && heiss.name) { SP = heiss; WOLKE.geladenT = SP.gespeichert || 0; modus = 'welt'; ladeKarte(SP.karte, SP.x, SP.y, SP.dir); } else titel();
  const sichern = () => { if (modus === 'welt' && W && SP && !K && sperre === 0) { speichern(true); wolkeSchreib(); } }; document.addEventListener('visibilitychange', () => { if (document.hidden) sichern(); }); addEventListener('pagehide', sichern);
}
