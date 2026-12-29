'use strict';
// ===================================================================
// NACHHALL  -  Karte und Aufgaben, Teil 1 von 3: Fläche, Aufteilung, Zustand, Eingaben. Übersicht: docs/karte.md
//
// DREI DATEIEN, JE EIN BESITZER
//   js/08r_karte_grund.js  Fläche über dem ganzen Schirm, Aufteilung für alle Formate, Öffnen und Schließen, Zustand, Knöpfe, Schieben, Eingaben
//   js/08r_karte_welt.js   Weltbild, Länderbilder, Orte, Nadeln, Wege, Laden und Merken der Bilder (grafik/karte/)
//   js/08r_karte_liste.js  Was offen ist, Dein Ziel, Liste (Offen, Neu, Erledigt), Ortszettel, Was gibt es hier
//   js/08m_karte.js        rechnet weiter: Wege (wegNach, wegWahl), Flug (flugNach), neueAufgaben, kartenPlatz und draußen der rote Pfeil
// Alles Gemeinsame hängt an KS. Eine Datei greift auf die andere nur über KS zu, und zwar erst beim Malen oder Tippen (KS.x()), nie beim Laden.
// Beim Laden steht nur fest, was diese Datei anlegt: die Malhilfen, KS.X, KS.Z, KS.feld, KS.bei.
//
// MASS
//   Gerechnet wird in Punkten der Karte. KS.U ist der Maßstab (CSS-Bildpunkte je Punkt: Handy 1, iPad mehr), KS.PX die Gerätepunkte je CSS-Bildpunkt.
//   KS.BW x KS.BH ist die Fläche in Punkten, KS.format eines von hoch (Handy hoch), quer (Handy quer), breit (iPad quer, Rechner), lang (iPad hoch).
//   KS.X ist die eine Zeichenfläche. Sie bleibt immer dieselbe, darum darf jede Datei sie sich beim Laden holen. Die Leinwand geht über den ganzen Schirm,
//   der Nullpunkt liegt innerhalb der sicheren Ränder (Notch): nie setTransform rufen, nur save, translate, scale, restore.
//   Kreuz, A, B und Menü auf dem Bildschirm sind weg, solange die Karte oder das Menü offen ist: Alles lässt sich antippen, X, Lager und Welt stehen als Knöpfe da.
//
// ZUSTAND KS.Z (lesen darf jeder, geändert wird er nur über die Aufträge unten)
//   seite   'karte' oder 'aufgaben'   nur auf dem Handy von Belang, das iPad zeigt beides
//   land    Eintrag aus WELT oder null (die ganze Welt)
//   ort     gewählter Ort (Kennung aus KARTEN_ORTE) oder null. KS.wahlOrt() sagt, welchen Ort der Zettel zeigt, wenn keiner gewählt ist
//   auf     Kennung der aufgeklappten Aufgabe (offen oder erledigt), 'ziel:<Name>' für ein weiteres Ziel der Geschichte oder null
//   teil    'offen', 'neu' oder 'erledigt'
//   info    true: „Was gibt es hier“ liegt offen, zum Ort KS.wahlOrt()
//   hinweis Satz, der auf dem Ortszettel statt des üblichen steht (warum etwas nicht geht, was gerade geschah). Jede neue Wahl löscht ihn
//   lager   woher im Menü die Karte kam: true (Lager) oder ein Wort wie 'Tagebuch'. Dann steht es dort, wo sonst „Welt“ steht, und B führt am Ende dorthin zurück
//   tasten  true: jemand steuert mit Kreuz oder Tastatur, der Rahmen um KS.fokus ist zu sehen. Ein Tipp schaltet ihn aus
//
// AUFTRÄGE (ändern den Zustand, melden das Ereignis, malen neu)              EREIGNIS (KS.bei(name, fn), fn bekommt den Wert)
//   KS.oeffneLand(land | name | null, ort)                                     'land'     land oder null
//   KS.waehleOrt(id)               öffnet das Land gleich mit                  'ort'      id oder null
//   KS.waehleAufgabe(id, ort)      klappt auf, noch einmal klappt zu           'aufgabe'  id oder null
//   KS.zeigeSeite('karte' | 'aufgaben')                                        'seite'    seite
//   KS.zeigeTeil('offen' | 'neu' | 'erledigt')                                 'teil'     teil
//   KS.zeigeInfo(an)                                                           'info'     an
//   KS.setzeWeg(ort | null, aufgabe)  SP.wegziel, dazu die verfolgte Aufgabe   'weg'      ort oder null
//   KS.fliege(ort)                 schließt und fliegt, oder zeigt den Grund   (danach 'zu')
//   KS.sage(satz)                  setzt Z.hinweis
//   KS.zurueck()                   eine Stufe zurück, zuletzt schließen (Taste B)
//   KS.auf({ seite, land, ort, auf, lager }), KS.zu(landeplatz | 'lager')                       'auf', 'zu', 'bilder' (Bögen geladen), 'groesse' (neu aufgeteilt)
//
// WER MALT WELCHES RECHTECK
//   Diese Datei teilt die Fläche in Felder (einteilen) und malt Holz und Papier darunter. Den Inhalt malt, wer das Feld angemeldet hat:
//     KS.feld(name, { male(w, h, art, f), fest(w, h, art, f) })
//   Nullpunkt ist die linke obere Ecke des Felds. male malt den Inhalt und wird mitgeschoben, fest (darf fehlen) liegt unbewegt darüber.
//     Feld     Besitzer  art                                    schiebbar
//     kopf     grund     Titel, Zurück zur Welt, Kreuz          nein
//     reiter   grund     Karte und Aufgaben (Handy)             nein
//     karte    welt      '' oder 'frei' (Handy quer, ohne Kopf) ja, nach beiden Seiten
//     zettel   liste     'flach', 'hoch', 'breit'               nein
//     ziel     liste     'block', 'streifen'                    nein       Höhe vorher aus KS.zielHoch(breite, art, höchstens), 0: kein Feld, dann liegt es als erste Karte in der Liste
//     unter    liste     'neben' oder 'steil'                   nein
//     liste    liste     Zahl der Spalten (1 oder 2)            ja, hoch und runter
//     info     liste     ''  liegt über karte und zettel        ja, hoch und runter
//   Ein schiebbares Feld sagt beim Malen mit KS.inhalt(w, h), wie groß sein Inhalt ist. Ist er größer als das Feld, geht das Schieben von selbst
//   (Finger mit Schwung, Mausrad, Tasten holen den gewählten Eintrag ins Bild). Es wird immer alles gemalt oder wenigstens angemeldet, auch was außerhalb liegt.
//     KS.rolle(name, x, y)         auf eine Stelle setzen        KS.zeige(name, x, y, w, h)   so weit schieben, dass dieses Rechteck zu sehen ist
//   KS.neu() malt beim nächsten Schritt alles neu, KS.neu(name) nur dieses schiebbare Feld.
//
// TIPPFLÄCHEN UND AUSWAHL
//   KS.tippe(x, y, w, h, tu, { id, mitte, beiFokus, stumm })    nur beim Malen, in den Punkten des Felds
//     id        fester Name, damit die Auswahl beim Neumalen bleibt: ort:<id>, land:<Name>, schild:<Name>, aufgabe:<id>, neu:<ort>, unter:<teil>,
//               reiter:<seite>, knopf:weg, knopf:flug, knopf:info, knopf:zurueck (aus info), knopf:zu, knopf:welt, knopf:lager, ziel, knopf:mehr (der ganze Satz vom Ortszettel), info:<aufgabe>.
//               Am eigenen Ort fehlen knopf:weg und knopf:flug (dort steht „Du bist hier“), an einem unbekannten Ort ohne offenen Weg fehlt knopf:flug.
//               In einer aufgeklappten Aufgabe: aufgabe:<id>:weg, aufgabe:<id>:flug, aufgabe:<id>:merk (kein fester Ort: nur verfolgen)
//     mitte     [x, y]: liegen mehrere solche Flächen übereinander, gewinnt die nächste Mitte (Orte, Länder)
//     beiFokus  wird gerufen, wenn Kreuz oder Tasten dorthin wandern (Ort gleich auf dem Zettel zeigen)
//     stumm     nur für den Finger, die Tasten überspringen die Fläche
//     durch     was darunter liegt, geht vor (die Meldung im Menü: der Tipp trifft das X oder die Kreatur unter ihr)
//     reihe, offen   Name einer Reihe von Reitern, und welcher davon aufgeschlagen ist: Wer von oben oder unten in die Reihe wandert, landet dort
//     sofort    auch gleich nach einem Wechsel der Seite antippbar (X, Zurück)
//   Flächen unter 44 CSS-Bildpunkten nehmen auch Tipps knapp daneben an. Jede Fläche ist zugleich ein Halt für Kreuz und Tasten: Pfeile wandern zur
//   nächsten in dieser Richtung, A tippt sie an. KS.setzeFokus(id) stellt die Auswahl um.
//   Doppelt getippt: Hat der erste Tipp etwas geändert und ist noch nicht neu gemalt, zählt der zweite an derselben Stelle nicht. Ging eine neue Seite auf (KS.gewechselt()),
//   zählt er erst, wenn man sie 400 ms lang gesehen hat. Sonst träfe er den Knopf, der jetzt zufällig dort liegt.
//
// MERKEN
//   KS.merk(name, fn) rechnet einmal je Öffnen. KS.vergiss() leert alles, das geschieht beim Öffnen und bei jedem 'weg' von selbst.
//   Große Bilder merkt KS.bildMerk(name, fn) (welt) über das Schließen hinaus, mit Obergrenze. Kleine, feste Bilder weiter über stoff().
//
// WAS DIE ANDEREN BEREITSTELLEN
//   welt:   KS.LAND (Tabelle der Länder), KS.landBildDaten(land), KS.kenntLand(land), KS.ladeBilder() (Versprechen), KS.geladen, KS.ortsBild(id, x, y, w, h),
//           KS.hatBild(id), KS.bildMerk, KS.bildStand() ({ zahl, mb })
//   liste:  KS.name(id), KS.ziel() ({ satz, ort, z } oder null), KS.offene() (Liste von { q: Aufgabe, ort, da: fertig, z: [gefunden, von] oder null, w: Karten bis dorthin }, fertige zuerst, dann die nächste), KS.weite(id), KS.wieWeit(id) ('hier', 'nebenan', '3 Orte weit' oder ''), KS.zielHoch(w, art, höchstens)
//
// ZUM PRÜFEN
//   KS.stand() gibt Zustand, Felder und alle Tippflächen in Punkten der Karte, KS.tippAuf(x, y) tippt dort, KS.trifft(id) sagt, was ein Tipp auf die Mitte einer Fläche trifft,
//   KS.wo(id) gibt ihre Stelle auf dem Bildschirm (für echte Finger), KS.probe = { w, h } rechnet mit einer gedachten Fenstergröße. KS.male() malt sofort, KS.bereit ist das Versprechen,
//   das sich löst, wenn die Bögen geladen sind. Vom Fenster aus: UI[0].stand(), UI[0].taste(k), merk ist 'karte'. KS.flaeche ist die Leinwand
// ===================================================================
const KS = {};
{
const flaeche = document.createElement('canvas'), X = flaeche.getContext('2d'), SCHRIFT2 = "'DotGothic16','Trebuchet MS',Verdana,sans-serif", F_TINTE = '#3a2618', F_BRAUN = '#7a5a3a', F_ROT = '#b0402e', F_GRUEN = '#2f7a3c';
const VORGABE = { seite: 'karte', land: null, ort: null, auf: null, teil: 'offen', info: false, hinweis: '', lager: false, tasten: false }, Z = Object.assign({}, VORGABE);
Object.assign(KS, { X, Z, U: 1, PX: 2, BW: 390, BH: 844, format: 'hoch', F_TINTE, F_BRAUN, F_ROT, F_GRUEN });

// ---------- Ereignisse und Merken ----------
const HOERER = {}, MERK = new Map();
KS.bei = (name, fn) => (HOERER[name] = HOERER[name] || []).push(fn);
KS.melde = (name, wert) => { for (const fn of HOERER[name] || []) fn(wert); };
KS.merk = (name, fn) => { if (!MERK.has(name)) MERK.set(name, fn()); return MERK.get(name); };
KS.vergiss = () => MERK.clear();

// ---------- Malhilfen ----------
const S = (x, y, t, o) => { o = o || {}; const g = o.g || 15; X.font = g + 'px ' + SCHRIFT2; X.textBaseline = 'alphabetic'; X.textAlign = o.a || 'left'; X.lineJoin = 'round'; if (o.rand) { X.strokeStyle = o.rand; X.lineWidth = 3.5; X.strokeText(t, x, y); } if (o.schatten) { X.fillStyle = o.schatten; X.fillText(t, x + 1, y + 1); } X.fillStyle = X.strokeStyle = o.c || F_TINTE; X.fillText(t, x, y); if (o.fett !== false && (o.fett || g >= 17)) X.fillText(t, x + Math.max(.5, g / 26), y); };      // fett nur in die Breite: ein Rand rundum schlösse die Lücke unter dem i-Punkt
const B = (t, g) => { X.font = (g || 15) + 'px ' + SCHRIFT2; return X.measureText(t).width; };
const zeilen = (t, w, g) => { const L = []; let z = ''; for (const q of String(t).split(' ')) { const n = z ? z + ' ' + q : q; if (z && B(n, g) > w) { L.push(z); z = q; } else z = n; } if (z) L.push(z); return L; };
const fest = (t) => String(t).replace(/(\d+) von (\d+)/g, '$1\u00a0von\u00a0$2');      // eine Zahl wird nie umbrochen
const kurz = (t, w, g) => { if (B(t, g) <= w) return t; while (t.length > 1 && B(t + '...', g) > w) t = t.slice(0, -1); return t.trim() + '...'; };
const re = (x, y, w, h, f) => { X.fillStyle = f; X.fillRect(x, y, w, h); };
const rund = (x, y, r, f) => { X.fillStyle = f; X.beginPath(); X.arc(x, y, r, 0, 7); X.fill(); };
const eck = (P, f) => { X.fillStyle = f; X.beginPath(); P.forEach((p, i) => X[i ? 'lineTo' : 'moveTo'](p[0], p[1])); X.fill(); };
const leinen = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
// Holz und Papier in jeder Größe, ein Malpunkt je Punkt der Karte
function holz(x, y, w, h, saat, hell) { const W = Math.ceil(w), H = Math.ceil(h), c = stoff('ks_holz' + W + 'x' + H + saat + (hell || 0), () => formBild(W, H, (a, b) => { const br = Math.floor(b / 46), ly = b - br * 46; if (ly === 0 && b) return [18, 10, 9]; let v = 0.24 + maser(a, b, saat, br) * 0.6 + (hashI(br, 7, saat) - .5) * .12 + (hell || 0); if (ly === 1) v += .16; if (ly > 42) v -= .12; return tonVon(HOLZ_TON, v, a, b); })); X.imageSmoothingEnabled = false; X.drawImage(c, x, y, W, H); }
function papier(x, y, w, h, saat) { X.imageSmoothingEnabled = false; X.drawImage(pergament(Math.round(w), Math.round(h), saat || 5), x, y, Math.round(w), Math.round(h)); }
function tafel(x, y, w, h, an, saat) { X.imageSmoothingEnabled = false; X.drawImage(holzTafel(Math.round(w), Math.round(h), !!an, saat || 1), x, y, Math.round(w), Math.round(h)); }
function gold(x, y, w, h) { for (const [e, f] of [[0, '#3a1e10'], [1, '#ffe49a'], [2, '#e0a83e'], [3, '#7a4a18']]) { re(x + e, y + e, w - 2 * e, 1, f); re(x + e, y + h - e - 1, w - 2 * e, 1, f); re(x + e, y + e, 1, h - 2 * e, f); re(x + w - e - 1, y + e, 1, h - 2 * e, f); } }
// Ein Knopf. art 'gold' ist der wichtige, sonst Holz. o: { g, sym(x, y), matt (geht gerade nicht), tu, id }
function knopf(x, y, w, h, t, art, o) {
  o = o || {}; tafel(x, y, w, h, art === 'gold', 3 + Math.round(x) % 5); const sy = o.sym ? 26 : 0; let g = o.g || 17; while (g > 13 && B(t, g) + sy > w - 22) g -= .5; const b = B(t, g), a = x + (w - b - sy) / 2;
  if (o.sym) { X.save(); if (o.matt) X.globalAlpha = .45; o.sym(a, y + h / 2); X.restore(); } S(a + sy, y + h / 2 + g * .36, t, { g, c: o.matt ? '#a88c6c' : art === 'gold' ? '#fffbe8' : '#f0dcb4', schatten: DUNKEL, fett: true }); if (o.tu) KS.tippe(x, y, w, h, o.tu, { id: o.id }); }
const pfeil = (x, y, s, f) => eck([[x, y], [x - s * 9, y - 6], [x - s * 9, y + 6]], f || '#ffd87a');      // Spitze bei x, s 1 zeigt nach rechts, -1 nach links
// Die Zeichen, überall gleich: Stern Ziel, Zettel mit Zahl Aufgaben, grüner Haken fertig, eigenes Gesicht hier
const sternBild = () => stoff('ks_stern', () => { const m = mal(26, 26, 1); vieleck(m, [[13, 1], [16.6, 9], [25, 10], [18.6, 15.6], [20.6, 24], [13, 19.4], [5.4, 24], [7.4, 15.6], [1, 10], [9.4, 9]], '#f0a820'); vieleck(m, [[13, 3], [15.6, 10], [22, 11], [17, 15], [18, 20], [13, 17], [9, 19], [10, 14], [5, 11], [11, 10]], '#ffd84a'); vieleck(m, [[13, 4], [14, 10], [11, 12], [8, 11], [11.4, 10]], '#fff6b8'); return umriss(m.c, '#5a2a10'); });
const stern = (x, y, g) => { X.imageSmoothingEnabled = true; X.drawImage(sternBild(), x - g / 2, y - g / 2, g, g); };
function zettel(x, y, n, g) { g = g || 1; X.save(); X.translate(x, y); X.scale(g, g); X.rotate(.06); re(-9, -9, 21, 23, 'rgba(30,14,6,.35)'); re(-11, -12, 21, 24, '#4a2a18'); re(-10, -11, 19, 22, '#fffaf0'); re(-10, 8, 19, 3, '#e2d2ac'); S(-.5, 7.5, String(n), { a: 'center', g: 17, c: '#1f4a78', fett: true }); rund(-.5, -11, 4, '#7a1a10'); rund(-.5, -11.4, 3, '#e8503a'); rund(-1.4, -12.2, 1, '#ffc0b0'); X.restore(); }
function haken(x, y, r) { rund(x, y, r + 1.5, '#1d4a24'); rund(x, y, r, '#58b04c'); X.strokeStyle = '#fff'; X.lineWidth = r * .32; X.lineCap = 'round'; X.lineJoin = 'round'; X.beginPath(); X.moveTo(x - r * .45, y + r * .02); X.lineTo(x - r * .1, y + r * .4); X.lineTo(x + r * .5, y - r * .38); X.stroke(); }
const fahne = (x, y) => { re(x + 2, y - 8, 2, 17, '#fff0d0'); eck([[x + 4, y - 8], [x + 17, y - 3.5], [x + 4, y + 1]], '#ff6a4e'); };
const fluegel = (x, y) => { X.fillStyle = '#e8f4ff'; X.beginPath(); X.moveTo(x, y + 5); X.quadraticCurveTo(x + 3, y - 9, x + 20, y - 8); X.quadraticCurveTo(x + 18, y - 3, x + 14, y - 1); X.quadraticCurveTo(x + 14, y + 3, x + 9, y + 3.5); X.quadraticCurveTo(x + 7, y + 7, x, y + 5); X.fill(); };
function nadel(x, y, f) { X.fillStyle = f || F_ROT; X.beginPath(); X.arc(x, y - 3, 4.2, Math.PI * .85, Math.PI * .15); X.lineTo(x, y + 5); X.fill(); rund(x, y - 3, 1.5, '#fff4dc'); }
function kopf(look, x, y, g, grund) {                // Gesicht einer Figur im Rahmen
  const b = figurBild(LOOK[look] || LOOK.spieler); re(x, y, g, g, '#4a2a18'); re(x + 1, y + 1, g - 2, g - 2, '#e0a83e'); re(x + 2, y + 2, g - 4, g - 4, '#4a2a18'); re(x + 3, y + 3, g - 6, g - 6, grund || '#a8c8a0'); re(x + 3, y + g * .62, g - 6, g * .38 - 3, 'rgba(60,40,20,.16)');
  X.imageSmoothingEnabled = false; X.drawImage(b, 7, 3, 34, 34, x + 3, y + 3, g - 6, g - 6); }
function gesicht(x, y, r, look, rand) {                // rund, als Nadel auf der Karte. Ohne look das eigene Gesicht mit rotem Rand
  const b = figurBild(LOOK[look] || LOOK.spieler); rund(x, y, r + 3, '#4a1812'); rund(x, y, r + 2, rand || '#ff5a3e'); rund(x, y, r, '#ffe8c4'); X.save(); X.beginPath(); X.arc(x, y, r, 0, 7); X.clip(); X.imageSmoothingEnabled = false; X.drawImage(b, 7, 3, 34, 34, x - r - 1, y - r, r * 2 + 2, r * 2 + 2); X.restore(); }
function band(x, y, t, o) {                          // Name auf einem Papierstreifen, x ist die Mitte
  o = o || {}; const g = o.g || 14, w = Math.ceil(B(t, g)) + 14, h = g + 8, a = Math.round(x - w / 2); re(a + 1, y + 2, w, h, 'rgba(30,14,6,.35)'); re(a, y, w, h, o.rand || '#6a4426'); re(a + 1, y + 1, w - 2, h - 2, o.f || '#fbf0d0'); re(a + 1, y + h - 3, w - 2, 2, 'rgba(150,104,56,.25)'); S(x, y + g + 2, t, { a: 'center', g, c: o.c || F_TINTE, fett: o.fett || false }); return [a, y, w, h]; }
Object.assign(KS, { S, B, zeilen, fest, kurz, re, rund, eck, leinen, holz, papier, tafel, gold, knopf, pfeil, stern, zettel, haken, fahne, fluegel, nadel, kopf, gesicht, band });

// ---------- Felder ----------
const MALER = {}, ROLL = {}; let FELDER = [], AKT = null, fokus = null, fokusBei = null;      // AKT: das Feld, das gerade gemalt wird, mit seinem Nullpunkt
KS.feld = (name, m) => { MALER[name] = m; };
const feldVon = (name) => FELDER.find(f => f.name === name), rollt = (f) => ROLL[f.name] = ROLL[f.name] || { x: 0, y: 0, vx: 0, vy: 0 }, SCHIEBT = ['karte', 'liste', 'info'];
KS.tippe = (x, y, w, h, tu, o) => { if (AKT) AKT.f.treffer.push(Object.assign({ tu, feld: AKT.f }, o, { id: o && o.id || AKT.f.name + AKT.f.treffer.length, x: x + AKT.x, y: y + AKT.y, w, h, fest: AKT.fest, mitte: o && o.mitte && [o.mitte[0] + AKT.x, o.mitte[1] + AKT.y] })); };
KS.inhalt = (w, h) => { if (AKT) { AKT.f.iw = w; AKT.f.ih = h; } };
KS.rolle = (name, x, y) => { const r = ROLL[name] = { x: x || 0, y: y || 0, vx: 0, vy: 0 }; KS.neu(name); return r; };
KS.zeige = (name, x, y, w, h) => { const f = feldVon(name); if (!f) return; const r = rollt(f), e = 8, eng = (v, a, b, g) => b + 2 * e > g ? a - e : a - e < v ? a - e : a + b + e > v + g ? a + b + e - g : v; r.x = eng(r.x, x, w, f.w); r.y = eng(r.y, y, h, f.h); r.vx = r.vy = 0; klemme(f); KS.neu(name); };
function klemme(f) { const r = rollt(f), x = Math.max(0, Math.min((f.iw || f.w) - f.w, r.x)), y = Math.max(0, Math.min((f.ih || f.h) - f.h, r.y)), anders = x !== r.x || y !== r.y; if (x !== r.x) r.vx = 0; if (y !== r.y) r.vy = 0; r.x = x; r.y = y; return anders; }

// ---------- Aufteilung ----------
const P = (v) => Math.round(v * KS.U * KS.PX) / (KS.U * KS.PX);      // auf ganze Gerätepunkte, damit die gemalten Bilder scharf bleiben
const ZH = (h) => h < 600 ? 50 : 52, KH = 44;                 // Höhe der Kopfleiste und ihrer Knöpfe
function masse() {                                    // die Maße, die Felder und Untergrund gemeinsam brauchen
  const f = KS.format, w = KS.BW, h = KS.BH;
  if (f === 'breit') { const R = Math.round(enge(w * .3, 356, 440)), C = 128; return { w, h, R, A: w - R, K: 52, C }; }
  if (f === 'lang') { const M = Math.round(h * .435); return { w, h, K: 52, C: 126, M, a: 52 + M + 126 }; }
  if (f === 'quer') { const T = 92; return { w, h, T, R: Math.round(enge(w - T - 250, 200, 236)), eng: w - T < 600 }; }
  return { w, h, K: ZH(h), T: h < 600 ? 58 : 66, C: Math.round(enge(h * .29, 152, 188)) };
}
function einteilen() {
  const { format } = KS, { w, h, R, A, K, C, M, a, T, eng } = masse(), L = [], F = (name, x, y, w, h, art) => { x = P(x); y = P(y); L.push({ name, x, y, w: P(w), h: P(h), art, treffer: [], rollbar: SCHIEBT.includes(name) }); }, iw = Z.info, UH = Math.max(36, 44 / KS.U);
  if (format === 'breit') {                           // iPad quer, Rechner: Karte links, Aufgaben rechts
    if (iw) F('info', 0, K, A - 5, h - K); else { F('karte', 0, K, A - 5, h - K - C, ''); F('zettel', 6, h - C + 6, A - 14, C - 12, 'breit'); }
    F('kopf', 0, 0, w, K, A); const zh = KS.zielHoch(R - 20, 'block', h - K - 250), y = K + 9 + (zh ? zh + 7 : 0); if (zh) F('ziel', A + 10, K + 9, R - 20, zh, 'block'); F('unter', A + 11, y, R - 22, UH, 'neben'); F('liste', A + 11, y + UH + 5, R - 22, h - y - UH - 7, 1);
  } else if (format === 'lang') {                     // iPad hoch: Karte oben, Aufgaben unten in zwei Spalten
    if (iw) F('info', 0, K, w, M + C); else { F('karte', 0, K, w, M, ''); F('zettel', 6, K + M + 6, w - 12, C - 12, 'breit'); }
    F('kopf', 0, 0, w, K, 0); const zh = KS.zielHoch(w - 24, 'streifen', h - a - 170), y = a + 10 + (zh ? zh + 6 : 0); if (zh) F('ziel', 12, a + 10, w - 24, zh, 'streifen'); F('unter', 12, y, w - 24, UH, 'neben'); F('liste', 12, y + UH + 6, w - 24, h - y - UH - 8, 2);
  } else if (format === 'quer') {                     // Handy quer: Reiter links, Karte in der Mitte, der Ort rechts
    F('reiter', 0, 0, T, h, 'hoch');
    if (Z.seite === 'karte') { if (iw) F('info', T, 0, w - T, h); else { F('karte', T, 0, w - T - R, h, 'frei'); F('zettel', w - R + 7, 6, R - 13, h - 12, 'hoch'); } }
    else if (eng) { const b = w - T - 20, zh = KS.zielHoch(b, 'streifen', h - 190), y = 8 + (zh ? zh + 6 : 0); if (zh) F('ziel', T + 10, 8, b, zh, 'streifen'); F('unter', T + 10, y, b, UH, 'neben'); F('liste', T + 10, y + UH + 6, b, h - y - UH - 8, 1); }
    else { const zh = KS.zielHoch(300, 'block', h - 166); if (zh > 0) F('ziel', T + 10, 8, 300, zh, 'block'); const y = zh > 0 ? 8 + zh + 8 : 8; F('unter', T + 10, y, 300, Math.min(196, h - y - 8), 'steil'); F('liste', T + 322, 8, w - T - 334, h - 10, 1); }
  } else {                                            // Handy hoch: eine Seite je Reiter, Reiter unten beim Daumen
    F('reiter', 0, h - T, w, T, 'flach');
    if (Z.seite === 'karte') { if (iw) F('info', 0, K, w, h - K - T); else { F('karte', 0, K, w, h - K - T - C, ''); F('zettel', 6, h - T - C + 6, w - 12, C - 10, 'flach'); } }
    else { const zh = KS.zielHoch(w - 16, 'block', h - T - K - 200), y = K + 8 + (zh ? zh + 8 : 0); if (zh) F('ziel', 8, K + 8, w - 16, zh, 'block'); F('unter', 12, y, w - 24, UH, 'neben'); F('liste', 12, y + UH + 8, w - 24, h - T - y - UH - 10, 1); }
    F('kopf', 0, 0, w, K, 0);
  } FELDER = L;
}
// Holz und Papier unter den Feldern. Wird beim Schieben mit Ausschnitt noch einmal gemalt
function untergrund() {
  const { BW, BH, format } = KS, { w, h, R, A, K, C, a, T } = masse(), kante = (x, y, w) => { re(x, y, w, 1, '#ffe49a'); re(x, y + 1, w, 1, '#7a4a18'); }; re(0, 0, BW, BH, '#2a160e');
  if (format === 'breit') { holz(0, h - C, A, C, 7); papier(A - 4, 46, R + 10, h - 38, 33); re(A - 5, 0, 5, h, '#2a160e'); re(A - 4, 0, 1, h, '#c08a3c'); if (Z.info) papier(-6, 46, A + 4, h - 38, 31); else kante(0, h - C, A); }
  else if (format === 'lang') { const y = a - C; holz(0, y, w, C, 7); kante(0, y, w); papier(-4, a - 4, w + 8, h - a + 10, 34); re(0, a, w, 2, '#2a160e'); if (Z.info) papier(-6, 46, w + 12, a - 44, 31); }
  else if (format === 'quer') { if (Z.seite === 'karte' && !Z.info) { holz(w - R, 0, R, h, 7); re(w - R, 0, 2, h, '#c08a3c'); } else papier(T - 4, -6, w - T + 10, h + 12, 33); }
  else { if (Z.seite === 'karte' && !Z.info) { holz(0, h - T - C, w, C, 7); kante(0, h - T - C, w); } else papier(-4, K - 6, w + 8, h - T - K + 12, 33); }
}
// Die sicheren Ränder (Notch, Balken unten) bekommen Holz, damit rundum nichts leer bleibt. Nur einmal je Größe, dort liegt sonst nichts
function saum() { const { BW, BH } = KS, { l, o, r, u } = RAND; if (o) holz(-l, -o, BW + l + r, o, 3); if (u) holz(-l, BH, BW + l + r, u, 9); if (l) holz(-l, 0, l, BH, 9); if (r) holz(BW, 0, r, BH, 9); }

// ---------- Malen ----------
let allesNeu = false; const neu = new Set(); KS.malt = () => AKT && AKT.f;      // das Feld, das gerade gemalt wird (für die Prüfungen)
KS.neu = (name) => { if (name) neu.add(name); else allesNeu = true; };
function maleFeld(f) {
  const m = MALER[f.name], u = KS.PX * KS.U; if (!m) return; f.treffer = []; const r = f.rollbar ? rollt(f) : { x: 0, y: 0 };
  X.save(); try { if (f.rollbar) { X.beginPath(); X.rect(f.x, f.y, f.w, f.h); X.clip(); }
  const teil = (fn, x, y, fst) => { X.save(); X.translate(x, y); AKT = { f, x, y, fest: fst }; try { fn(f.w, f.h, f.art, f); } finally { AKT = null; X.restore(); } };
  teil(m.male, f.x - Math.round(r.x * u) / u, f.y - Math.round(r.y * u) / u, !f.rollbar); if (m.fest) teil(m.fest, f.x, f.y, true);
  if (Z.tasten && fokus) for (const t of f.treffer) if (t.id === fokus) rahmen(t); } catch (err) { console.error(err); } X.restore();      // ein Fehler in einem Feld hält die übrigen nicht auf
  if (f.rollbar && (f.ih || 0) > f.h + 2) { const l = Math.max(24, f.h * f.h / f.ih), x = Math.min(KS.BW - 5, f.x + f.w + (f.name === 'liste' ? 4 : -5)); re(x, f.y, 3, f.h, '#e2cda0'); re(x, f.y + (f.h - l) * r.y / (f.ih - f.h), 3, l, '#94683c'); }      // schmaler Balken neben der Liste: hier geht es weiter
}
const grundmass = () => { const u = KS.PX * KS.U; X.setTransform(u, 0, 0, u, Math.round(RAND.l * u), Math.round(RAND.o * u)); };
function rahmen(t) { const { x, y, w, h } = t; X.lineJoin = 'round'; for (const [b, c] of [[6, '#3a1408'], [3, '#fff3b0']]) { X.strokeStyle = c; X.lineWidth = b; X.strokeRect(x - 1, y - 1, w + 2, h + 2); } }
let nochmal = false;                                  // im Menü liegt vielleicht ein Zettel unter dem Feld: dann noch einmal alles statt nur Papier und Feld
KS.male = () => {
  allesNeu = false; getippt = null; if (wechselT === Infinity) wechselT = performance.now(); neu.clear(); if (!KS.offen) return; grundmass(); X.globalAlpha = 1; saum(); einteilen(); untergrund(); for (const f of FELDER) { maleFeld(f); if (f.rollbar && klemme(f)) { if (KS.gast && !nochmal) { nochmal = true; try { return KS.male(); } finally { nochmal = false; } } X.save(); X.beginPath(); X.rect(f.x, f.y, f.w, f.h); X.clip(); untergrund(); X.restore(); maleFeld(f); } }
};
function maleTeil(name) { const f = feldVon(name); if (!f) return; grundmass(); klemme(f); X.save(); X.beginPath(); X.rect(f.x, f.y, f.w, f.h); X.clip(); untergrund(); X.restore(); maleFeld(f); }

// ---------- Die eigenen Felder: Kopfleiste und Reiter ----------
const zurueckKnopf = (x, y, w, h, t, g, tu, id) => { tafel(x, y, w, h, false, 2); pfeil(x + 9, y + h / 2, -1); while (g > 13 && B(t, g) > w - 31) g -= .5; S(x + 26, y + h / 2 + g * .36, t, { g, c: '#f8e8c4', schatten: DUNKEL, fett: true }); KS.tippe(x, y, w, h, tu, { id }); }, insLager = () => KS.zu('lager'), woher = () => Z.lager === true ? 'Lager' : Z.lager || '';
KS.knopfWelt = (x, y, h) => zurueckKnopf(x, y, 92, h, 'Welt', 17, () => KS.oeffneLand(null), 'knopf:welt');
KS.titel = () => { const w = Z.land, n = w && biotopOrte(w).filter(id => KARTEN_ORTE[id][2] !== 'geheim'); return w ? [w.name, n.filter(id => SP.besucht[id]).length + ' von ' + n.length + ' Orten besucht'] : ['Die ganze Welt', WELT.filter(KS.kenntLand).length + ' von ' + KS.laender().length + ' Ländern entdeckt']; };
function leiste(x, w, h, t, unter, zurueck, saat) { holz(x, 0, w, h, saat); re(x, h - 3, w, 1, '#ffe49a'); re(x, h - 2, w, 1, '#b07a30'); re(x, h - 1, w, 1, '#1c0f0a'); let a = x + 14; if (zurueck) { if (zurueck === 'Welt') KS.knopfWelt(x + 8, (h - 4 - KH) / 2 + 1, KH); else zurueckKnopf(x + 8, (h - 4 - KH) / 2 + 1, 92, KH, zurueck, 17, insLager, 'knopf:lager'); a = x + 112; } S(a, h / 2 + (unter ? 1 : 6), t, { g: unter ? 19 : 22, c: '#fff2cc', schatten: DUNKEL, fett: true }); if (unter) S(a, h / 2 + 16, unter, { g: 13, c: '#e0c090' }); }
function kreuzchen(x, y, g) { tafel(x, y, g, g, false, 4); X.strokeStyle = '#ffe0a8'; X.lineWidth = 3.4; X.lineCap = 'round'; const m = x + g / 2, n = y + g / 2; X.beginPath(); X.moveTo(m - 7, n - 7); X.lineTo(m + 7, n + 7); X.moveTo(m + 7, n - 7); X.lineTo(m - 7, n + 7); X.stroke(); KS.tippe(x, y, g, g, () => KS.zu(), { id: 'knopf:zu', sofort: true }); }
KS.feld('kopf', { male(w, h, art) {                  // art: Breite des Teils über der Karte, 0 ist die ganze Leiste
  const auf = KS.format === 'hoch' && Z.seite === 'aufgaben', [t, unter] = KS.titel(); leiste(0, art || w, h, auf ? 'Aufgaben' : t, auf ? '' : unter, !auf && Z.land ? 'Welt' : woher(), 3); if (art) { leiste(art, w - art, h, 'Aufgaben', '', '', 5); re(art - 5, 0, 5, h, '#2a160e'); re(art - 4, 0, 1, h, '#c08a3c'); } kreuzchen(w - 48, (h - 4 - KH) / 2 + 1, KH); } });
const listenBild = () => stoff('ks_zettel', () => { const m = mal(48, 48, 4); m.re(10, 6, 30, 38, '#e8d4a4'); m.re(10, 6, 30, 3, '#fff6d8'); m.re(8, 4, 30, 38, '#fbf0d0'); m.re(8, 38, 30, 4, '#dcc290'); for (let i = 0; i < 3; i++) { m.re(13, 13 + i * 9, 5, 5, i < 2 ? '#5aa050' : '#c8a878'); m.re(21, 14 + i * 9, 13 - i * 2, 2, '#8a6440'); } m.el(23, 5, 4, 4, '#d8402e'); m.px(22, 3, '#ffb0a0'); return umriss(m.c, '#24141a'); });
KS.feld('reiter', { male(w, h, art) {
  const hoch = art === 'hoch', n = KS.offene().length; holz(0, 0, w, h, 9); if (!hoch) { re(0, 0, w, 1, '#1c0f0a'); re(0, 1, w, 1, '#c08a3c'); }
  const lh = hoch && Z.lager ? Math.max(44, 44 / KS.U) + 7 : 0; if (lh) zurueckKnopf(4, 7, w - 9, lh - 7, woher(), 15, insLager, 'knopf:lager');
  [['karte', 'Karte', symbolBild('karte')], ['aufgaben', 'Aufgaben', listenBild()]].forEach(([id, t, sy], i) => {
    const an = Z.seite === id, bh = hoch ? Math.min(96, (h - 64 - lh) / 2 - 7) : h - 14, a = hoch ? 6 : 7 + i * ((w - 14) / 2), b = hoch ? 7 + lh + i * (bh + 7) : 7, bw = hoch ? w - 14 : (w - 14) / 2 - (i ? 0 : 6), g = hoch ? Math.min(40, bh - 26) : 36, tb = B(t, 18) + g + 6, bx = hoch ? a + bw / 2 - g / 2 : a + bw / 2 - tb / 2, by = hoch ? b + (bh - g - 21) / 2 : b + bh / 2 - g / 2, c = an ? '#fffbe8' : '#d8bc94';
    tafel(a, b, bw, bh, an, 5 + i); X.save(); X.imageSmoothingEnabled = true; X.globalAlpha = an ? 1 : .8; X.drawImage(sy, bx, by, g, g); X.restore(); if (hoch) S(a + bw / 2, by + g + 17, t, { a: 'center', g: 15, c, schatten: DUNKEL, fett: true }); else S(bx + g + 6, b + bh / 2 + 6, t, { g: 18, c, schatten: DUNKEL, fett: true });
    if (i && n) { const kx = hoch ? a + bw / 2 + 20 : bx + g - 3, ky = by + (hoch ? 3 : 6); rund(kx, ky, 10, '#5a1a10'); rund(kx, ky, 8.6, '#d8402e'); S(kx, ky + 5, String(n), { a: 'center', g: 14, c: '#fff', fett: true }); } KS.tippe(a, b, bw, bh, () => KS.zeigeSeite(id), { id: 'reiter:' + id });
  }); if (hoch) { kreuzchen(w / 2 - 23, h - 52, 46); re(w - 2, 0, 2, h, '#c08a3c'); } } });

// ---------- Aufträge ----------
const landVon = (w) => typeof w === 'string' ? WELT.find(q => q.name === w) || null : w || null;
const hierOderErster = (w) => { const hier = ortHier(), L = biotopOrte(w); return biotopVon(hier) === w ? hier : L.find(id => SP.besucht[id]) || L.find(id => KARTEN_ORTE[id][2] !== 'geheim') || null; };
KS.wahlOrt = () => { if (Z.ort) return Z.ort; if (Z.land) return hierOderErster(Z.land); const zi = KS.ziel(); return zi && zi.ort || ortHier(); };
KS.oeffneLand = (w, ort) => { KS.gewechselt(); Z.land = landVon(w); Z.ort = Z.land ? ort || hierOderErster(Z.land) : null; Z.info = false; Z.hinweis = ''; if (KS.format === 'hoch' || KS.format === 'quer') Z.seite = 'karte'; KS.rolle('karte'); KS.neu(); KS.melde('land', Z.land); if (Z.ort) KS.melde('ort', Z.ort); };
KS.waehleOrt = (id) => { if (!id) { Z.ort = null; Z.hinweis = ''; KS.neu(); return KS.melde('ort', null); } const w = biotopVon(id); if (w !== Z.land) return KS.oeffneLand(w, id); Z.ort = id; Z.hinweis = ''; KS.neu(); KS.melde('ort', id); };
KS.waehleAufgabe = (id, ort) => { KS.gewechselt(); Z.auf = Z.auf === id ? null : id; Z.hinweis = ''; if (Z.auf && ort) { const s = Z.seite; KS.waehleOrt(ort); Z.seite = s; } KS.neu(); KS.melde('aufgabe', Z.auf); };
KS.zeigeSeite = (s) => { KS.gewechselt(); Z.seite = s; Z.info = false; KS.neu(); KS.melde('seite', s); };
KS.zeigeTeil = (t) => { Z.teil = t; Z.auf = null; KS.rolle('liste'); KS.neu(); KS.melde('teil', t); };
KS.zeigeInfo = (an) => { KS.gewechselt(); if (an && !Z.ort) Z.ort = KS.wahlOrt(); Z.info = !!an; if (an) KS.rolle('info'); KS.neu(); KS.melde('info', Z.info); };
KS.setzeWeg = (id, aufgabe) => { SP.wegziel = id || null; if (id && aufgabe) SP.flags.verfolgt = aufgabe; Z.hinweis = ''; KS.vergiss(); if (id) ton(79, 0.15, 'square', 0.05); KS.neu(); KS.melde('weg', SP.wegziel); };
KS.sage = (satz) => { Z.hinweis = satz || ''; KS.neu(); };
KS.fliege = (id) => { const f = flugNach(id); if (f.grund) { ton(50, 0.12, 'triangle', 0.05); return KS.sage(f.grund); } KS.zu(f.l); };
KS.zurueck = () => { if (Z.info) return KS.zeigeInfo(false); if (Z.auf) return KS.waehleAufgabe(Z.auf); if (Z.land && (Z.seite === 'karte' || KS.format === 'breit' || KS.format === 'lang')) return KS.oeffneLand(null); KS.zu(Z.lager ? 'lager' : null); };

// ---------- Finger, Maus, Tasten ----------
const alle = () => FELDER.flatMap(f => f.treffer);
function treffer(x, y) { const t = trefferAb(x, y, FELDER.length - 1); return t && t.durch ? trefferAb(x, y, FELDER.indexOf(t.feld) - 1) || t : t; }
function trefferAb(x, y, ab) {                        // die Fläche unter dem Finger, vom Feld ab abwärts. Kleine nehmen auch Tipps knapp daneben an
  for (let i = ab; i >= 0; i--) {
    const f = FELDER[i]; if (x < f.x - 4 || y < f.y - 4 || x > f.x + f.w + 4 || y > f.y + f.h + 4) continue; const in44 = 44 / KS.U, weg = (t) => { const e = (v) => Math.max(0, (in44 - v) / 2), dx = Math.max(t.x - x, x - t.x - t.w, 0), dy = Math.max(t.y - y, y - t.y - t.h, 0); return !dx && !dy ? 0 : dx <= e(t.w) && dy <= e(t.h) ? Math.hypot(dx, dy) : -1; };
    const L = f.treffer.map(t => [weg(t), t]).filter(q => q[0] >= 0); if (!L.length) { if (f.rollbar && x >= f.x && y >= f.y && x < f.x + f.w && y < f.y + f.h) return null; continue; } const genau = L.filter(q => !q[0]).map(q => q[1]); if (!genau.length) return L.sort((a, b) => a[0] - b[0])[0][1];
    const oben = genau[genau.length - 1], weit = (t) => Math.hypot(t.mitte[0] - x, t.mitte[1] - y); return oben.mitte ? genau.filter(t => t.mitte).sort((a, b) => weit(a) - weit(b))[0] : oben;
  } return null;
}
// Zwei Tipps kurz nacheinander auf dieselbe Stelle: getippt ist die Stelle des letzten Tipps, solange noch die alten Flächen stehen
let getippt = null, wechselT = 0; const DOPPELT = 60, SEHEN = 400; KS.gewechselt = () => { wechselT = Infinity; TIPP.schuld = { x: TIPP.x, y: TIPP.y, t: TIPP.t }; };      // Infinity: die neue Seite ist noch nicht gemalt
KS.tippAuf = (x, y) => {
  if (allesNeu && getippt) { if (Math.hypot(x - getippt[0], y - getippt[1]) * KS.U < DOPPELT) return false; KS.male(); }
  const t = treffer(x, y); if (!t) return false; fokus = t.id; klick(); t.tu(); getippt = KS.offen && allesNeu ? [x, y] : null; return true; };
const zuFrueh = (x, y) => { const v = TIPP.schuld; return performance.now() - wechselT < SEHEN && !!v && performance.now() - v.t < 1500 && Math.hypot(TIPP.x - v.x, TIPP.y - v.y) < DOPPELT && !(treffer(x, y) || {}).sofort; };
const TIPP = { x: 0, y: 0, t: -1e4, schuld: null }; document.addEventListener('pointerdown', (e) => { Object.assign(TIPP, { x: e.clientX, y: e.clientY, t: performance.now() }); }, true);      // auch der Tipp ins Spielbild, der das Menü erst aufmacht
KS.trifft = (id) => { const t = alle().find(q => q.id === id); return t ? (treffer(...mitteVon(t)) || {}).id : null; };      // was ein Tipp auf die Mitte dieser Fläche wirklich trifft
KS.setzeFokus = (id) => { fokus = id; KS.neu(); };
KS.stand = () => ({ seite: Z.seite, land: Z.land && Z.land.name, ort: Z.ort, wahl: KS.wahlOrt(), auf: Z.auf, teil: Z.teil, info: Z.info, hinweis: Z.hinweis, format: KS.format, fokus, tasten: Z.tasten, felder: FELDER.map(f => ({ name: f.name, x: f.x, y: f.y, w: f.w, h: f.h, iw: f.iw, ih: f.ih, roll: f.rollbar ? [rollt(f).x, rollt(f).y] : null })), treffer: alle().map(t => ({ id: t.id, feld: t.feld.name, x: t.x, y: t.y, w: t.w, h: t.h })) });
const mitteVon = (t) => t.mitte || [t.x + t.w / 2, t.y + t.h / 2];
const zuSehen = (t) => { const f = t.feld, [x, y] = mitteVon(t); return t.fest || (x > f.x - 1 && y > f.y - 1 && x < f.x + f.w + 1 && y < f.y + f.h + 1); };      // aus einem anderen Feld wandert man nur auf das, was gerade zu sehen ist
function wandere(k) {
  const R = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[k], von = alle().find(t => !t.stumm && t.id === fokus), L = alle().filter(t => !t.stumm && (von && t.feld === von.feld || zuSehen(t))), p = von ? mitteVon(von) : fokusBei || [KS.BW / 2, KS.BH / 2]; let b = null;
  // Quer zählt der Abstand der Ränder: Liegt eine Zeile quer vor einem, ist sie die nächste, wo auch immer ihre Mitte ist. Hoch und runter bleibt man auf der Seite, solange dort noch etwas kommt, und springt nie in ein Feld daneben
  const hoch = !!R[1], lager = (f) => f.name === 'lg_lager', quer = (t, m) => { const d = hoch ? Math.abs(m[0] - p[0]) : Math.abs(m[1] - p[1]); if (!von || t.mitte || von.mitte || t.feld.name === 'karte' || von.feld.name === 'karte') return d; const l = hoch ? Math.max(t.x - von.x - von.w, von.x - t.x - t.w, 0) : Math.max(t.y - von.y - von.h, von.y - t.y - t.h, 0); return l + (d - l) * .08; };
  const drueben = (t) => hoch && von && lager(t.feld) !== lager(von.feld), daneben = (t) => drueben(t) && (t.feld.x >= von.feld.x + von.feld.w - 9 || von.feld.x >= t.feld.x + t.feld.w - 9), ueber = (t) => !hoch && von && !t.mitte && !von.mitte && Math.min(t.x + t.w, von.x + von.w) - Math.max(t.x, von.x) > 8, N0 = L.filter(t => t !== von && !daneben(t));
  const reihe = (t) => !hoch && von && !t.mitte && !von.mitte && Math.min(t.y + t.h, von.y + von.h) - Math.max(t.y, von.y) > 4, M = N0.filter(t => reihe(t) || !ueber(t));      // links und rechts zuerst in derselben Zeile, dann schräg daneben, aber nie auf etwas, das nur darüber oder darunter liegt
  for (const [N, streng] of [[M.filter(reihe), false], [M.filter(t => !drueben(t)), true], [M.filter(t => !drueben(t)), false], [M.filter(drueben), true], [M.filter(drueben), false]]) { for (const t of N) { const m = mitteVon(t), a = (m[0] - p[0]) * R[0] + (m[1] - p[1]) * R[1], q = quer(t, m); if (a < 3 || (streng && a < q * .45)) continue; const w = a + q * (streng ? 1.6 : 3) + (von && t.feld !== von.feld ? 30 : 0); if (!b || w < b[0]) b = [w, t]; } if (b) break; }
  if (!b) return; if (hoch && b[1].reihe && !(von && von.reihe === b[1].reihe)) b[1] = L.find(t => t.offen && t.reihe === b[1].reihe) || b[1]; ton(76, 0.03, 'square', 0.03); waehleFokus(b[1]);
}
function waehleFokus(t) { fokus = t.id; fokusBei = mitteVon(t); if (t.feld.rollbar && !t.fest) { const r = rollt(t.feld); KS.zeige(t.feld.name, t.x - t.feld.x + r.x, t.y - t.feld.y + r.y, t.w, t.h); } KS.neu(); if (t.beiFokus) t.beiFokus(); }
function fokusSuchen() { const L = alle().filter(t => !t.stumm); if (L.some(t => t.id === fokus)) return; const wunsch = Z.seite === 'aufgaben' && KS.format !== 'breit' && KS.format !== 'lang' ? 'unter:' + Z.teil : Z.land ? 'ort:' + KS.wahlOrt() : 'land:' + biotopVon(ortHier()).name, nah = (t) => Math.hypot(mitteVon(t)[0] - fokusBei[0], mitteVon(t)[1] - fokusBei[1]); const t = L.find(q => q.id === wunsch) || (fokusBei ? L.sort((a, b) => nah(a) - nah(b))[0] : L[0]); if (t) { fokus = t.id; fokusBei = mitteVon(t); } }
KS.taste = (k) => {
  if (k === 'm') return KS.zu(); if (k === 'b') { klick(); KS.zurueck(); if (KS.offen) { KS.male(); fokusSuchen(); KS.neu(); } return; } if (!Z.tasten) { Z.tasten = true; fokusSuchen(); KS.neu(); return; }      // der erste Druck zeigt nur, wo man steht
  if (k === 'a') { const t = alle().find(q => q.id === fokus); if (t) { fokusBei = mitteVon(t); klick(); t.tu(); } if (KS.offen) { KS.male(); fokusSuchen(); KS.neu(); } return; } if (['up', 'down', 'left', 'right'].includes(k)) { fokusSuchen(); wandere(k); }
};
const ZUG = { id: null };                             // der Finger, der gerade liegt
const punkt = (e) => { const r = flaeche.getBoundingClientRect(); return [(e.clientX - r.left) / KS.U - RAND.l, (e.clientY - r.top) / KS.U - RAND.o]; }, darunter = (x, y) => { for (let i = FELDER.length - 1; i >= 0; i--) { const f = FELDER[i]; if (x >= f.x && y >= f.y && x < f.x + f.w && y < f.y + f.h) return f; } return null; };
flaeche.addEventListener('pointerdown', (e) => {
  e.stopPropagation(); if (ZUG.id !== null || (e.pointerType === 'mouse' && e.button)) return; const [x, y] = punkt(e), f = darunter(x, y); Object.assign(ZUG, { id: e.pointerId, x0: x, y0: y, x, y, t: performance.now(), zieht: false, feld: f && f.rollbar ? f.name : null }); if (ZUG.feld) { const r = rollt(f); ZUG.hielt = Math.hypot(r.vx, r.vy) > 1; r.vx = r.vy = 0; } else ZUG.hielt = false; if (Z.tasten) { Z.tasten = false; KS.neu(); } try { flaeche.setPointerCapture(e.pointerId); } catch (err) { } });
flaeche.addEventListener('pointermove', (e) => {
  if (e.pointerId !== ZUG.id) return; const [x, y] = punkt(e); if (!ZUG.zieht && Math.hypot(x - ZUG.x0, y - ZUG.y0) < 9 / KS.U) return; ZUG.zieht = true; const f = ZUG.feld && feldVon(ZUG.feld), t = performance.now(), dt = Math.max(4, t - ZUG.t); if (f) { const r = rollt(f), dx = ZUG.x - x, dy = ZUG.y - y; r.x += dx; r.y += dy; r.vx = r.vx * .4 + dx / dt * 16.7 * .6; r.vy = r.vy * .4 + dy / dt * 16.7 * .6; klemme(f); KS.neu(f.name); } ZUG.x = x; ZUG.y = y; ZUG.t = t; });
flaeche.addEventListener('pointerup', (e) => { if (e.pointerId !== ZUG.id) return; ZUG.id = null; const f = ZUG.feld && feldVon(ZUG.feld); if (ZUG.zieht) { if (f && performance.now() - ZUG.t > 90) { const r = rollt(f); r.vx = r.vy = 0; } return; } if (!ZUG.hielt && !zuFrueh(ZUG.x0, ZUG.y0)) KS.tippAuf(ZUG.x0, ZUG.y0); });
for (const n of ['pointercancel', 'lostpointercapture']) flaeche.addEventListener(n, (e) => { if (e.pointerId === ZUG.id) ZUG.id = null; });
flaeche.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' && ZUG.id === null) { const z = treffer(...punkt(e)) ? 'pointer' : 'default'; if (flaeche.style.cursor !== z) flaeche.style.cursor = z; } });
flaeche.addEventListener('wheel', (e) => { e.preventDefault(); const f = darunter(...punkt(e)); if (!f || !f.rollbar) return; const r = rollt(f), m = e.deltaMode === 1 ? 18 : e.deltaMode === 2 ? f.h : 1, hoch = (f.ih || 0) > f.h + 1; r.x += (hoch ? e.deltaX : e.deltaX + e.deltaY) * m / KS.U; r.y += e.deltaY * m / KS.U; r.vx = r.vy = 0; klemme(f); KS.neu(f.name); }, { passive: false });

// ---------- Öffnen, Schließen, Größe ----------
let huelle = null, FEN = null, zuletzt = '', gesehen = '', ruhe = 0, waechter = 0, RAND = { l: 0, o: 0, r: 0, u: 0 }; const enge = (v, a, b) => Math.max(a, Math.min(b, v)), el = (id) => document.getElementById(id);
// Der Schirm in CSS-Bildpunkten: b x h, oben (darüber liegt die Leiste für eine neue Fassung) und die sicheren Ränder l, o, r, u
function schirm() {
  const s = getComputedStyle(el('seite')), z = (n) => parseFloat(s[n]) || 0, up = el('update'), oben = up && !up.hidden ? Math.round(up.getBoundingClientRect().bottom) : 0, p = KS.probe || {};
  return { b: p.w || innerWidth, h: (p.h || innerHeight) - oben, oben, l: z('paddingLeft'), o: oben ? 0 : z('paddingTop'), r: z('paddingRight'), u: z('paddingBottom'), px: window.devicePixelRatio || 1 };
}
const kennung = (s) => Object.values(s).join(' ');
const formatVon = (s, w, h) => Math.min(s.b, s.h) >= 600 && Math.min(w, h) >= 480 ? w > h ? 'breit' : 'lang' : w > h ? 'quer' : 'hoch';
const massVon = (f, w, h) => ({ breit: () => enge(Math.min(w / 1026, h / 713), 1, 2), lang: () => enge(Math.min(w / 656, h / 944), 1, 2), quer: () => enge(Math.min(w / 660, h / 330), .8, h > 480 ? 1.3 : 1), hoch: () => enge(w / 350, .8, 1) })[f]();
KS.masse = () => { const s = schirm(), w = s.b - s.l - s.r, h = s.h - s.o - s.u, f = formatVon(s, w, h), U = massVon(f, w, h); return { format: f, U, BW: w / U, BH: h / U, PX: Math.min(3, Math.max(1, s.px)) }; };      // so groß würde ein Gast geöffnet, ohne etwas zu öffnen. Das Lager malt damit in Ruhe vor
function passe() {
  const s = schirm(), w = s.b - s.l - s.r, h = s.h - s.o - s.u, f = KS.format = formatVon(s, w, h), U = KS.U = massVon(f, w, h); RAND = { l: s.l / U, o: s.o / U, r: s.r / U, u: s.u / U };
  KS.PX = Math.min(3, Math.max(1, s.px)); KS.BW = w / U; KS.BH = h / U; const b = Math.round(s.b * KS.PX), c = Math.round(s.h * KS.PX); if (flaeche.width !== b || flaeche.height !== c) { flaeche.width = b; flaeche.height = c; }
  huelle.style.top = s.oben + 'px'; flaeche.style.cssText = 'position:absolute;touch-action:none;left:0;top:0;width:' + s.b + 'px;height:' + s.h + 'px'; zuletzt = gesehen = kennung(s); ruhe = 0; delete ROLL.karte; ZUG.id = null; KS.vergiss(); KS.neu(); KS.melde('groesse');
}
KS.wo = (id) => { const t = alle().find(q => q.id === id), r = flaeche.getBoundingClientRect(); return t ? [r.left + (t.x + RAND.l + t.w / 2) * KS.U, r.top + (t.y + RAND.o + t.h / 2) * KS.U] : null; };
function schritt() {                                  // einmal je Bild des Spiels
  // Neue Größe: beim Drehen sofort, beim Ziehen am Fenster erst, wenn es kurz ruht. Ränder und Leisten ändern sich selten, danach sieht nur jedes zehnte Bild
  if (bildNr % 10 === 0 || innerWidth + 'x' + innerHeight !== schritt.fenster) { schritt.fenster = innerWidth + 'x' + innerHeight; const s = schirm(), k = kennung(s); if (k !== zuletzt) { if (k !== gesehen) { gesehen = k; ruhe = 0; } if (s.b > s.h !== KS.BW * KS.U > KS.BH * KS.U || ruhe++) passe(); } }
  if (ZUG.id === null) for (const f of FELDER) if (f.rollbar) { const r = rollt(f); if (Math.abs(r.vx) < .15 && Math.abs(r.vy) < .15) { r.vx = r.vy = 0; continue; } r.x += r.vx; r.y += r.vy; r.vx *= .94; r.vy *= .94; klemme(f); KS.neu(f.name); }
  if (allesNeu) KS.male(); else if (neu.size) { const L = [...neu]; neu.clear(); L.forEach(maleTeil); }
}
KS.offen = false; KS.flaeche = flaeche;
KS.auf = (o) => { KS.zu();                                    // öffnet die Karte. Das Versprechen löst sich beim Schließen und bringt den Landeplatz mit, wenn geflogen wird
  const V = SP.besucht = SP.besucht || {}; if (SP.flags.starter) V.wurzelheim = 1; if (SP.flags.zeichen1) for (const n of ['farnpfad', 'lianenfurt', 'dickichtweg', 'blaetterdach']) V[n] = 1;
  o = o || {}; Object.assign(Z, VORGABE, o, { land: landVon(o.land) || (o.ort ? biotopVon(o.ort) : null) }); if (Z.land && !Z.ort) Z.ort = hierOderErster(Z.land); for (const n in ROLL) delete ROLL[n]; fokus = fokusBei = null; ZUG.id = null; KS.gewechselt(); KS.vergiss();
  if (!huelle) { huelle = document.createElement('div'); huelle.id = 'kartenblatt'; huelle.appendChild(flaeche); } el('seite').appendChild(huelle); document.body.classList.add('karteoffen'); KS.offen = true;
  const p = fenster({ merk: 'karte', zeiger: () => 0, stand: KS.stand, zeichne: schritt, tipp() { }, taste: KS.taste }); FEN = UI[UI.length - 1]; clearInterval(waechter); waechter = setInterval(() => { if (!UI.includes(FEN)) KS.zu(); }, 400);      // räumt das Spiel nach einem Fehler alle Fenster ab, geht auch die Karte mit
  passe(); KS.bereit = KS.ladeBilder().then(() => { if (KS.offen) { KS.vergiss(); KS.neu(); KS.melde('bilder'); } }); KS.male(); KS.melde('auf'); return p;
};
KS.zu = (l) => { if (!KS.offen) return; KS.offen = false; clearInterval(waechter); huelle.remove(); flaeche.width = flaeche.height = 1; ZUG.id = null; document.body.classList.remove('karteoffen'); KS.melde('zu'); const f = FEN; FEN = null; f.fertig(l || null); };
// Unter der offenen Karte ist vom Spiel nichts zu sehen: die Welt läuft weiter wie in jedem Menü, gemalt wird sie nicht
{ const alt = zeichneWelt; zeichneWelt = function () { if (!KS.offen) alt(); }; }
// ---------- Gast: das Menü (js/08s_grund.js) benutzt dieselbe Fläche, Eingabe, Auswahl, dasselbe Schieben und Drehen. Ohne Gast läuft alles darüber unverändert ----------
// KS.auf({ gast: g }) öffnet, KS.zu(wert) schließt. g: einteilen(F) mit F({ name, x, y, w, h, art, rollbar, still, ... }), untergrund(), zurueck(), fokus() (Wunsch, wo die Tasten anfangen),
// schritt() (einmal je Bild), ueber() (true: etwas liegt über dem Rest, dann wird immer alles gemalt), stand(). still: gemalt, aber nicht antippbar
KS.gast = null; KS.rollen = () => Object.fromEntries(FELDER.filter(f => f.rollbar).map(f => [f.name, [rollt(f).x, rollt(f).y]]));
{ const e0 = einteilen, u0 = untergrund, m0 = maleFeld, t0 = maleTeil, f0 = fokusSuchen, z0 = KS.zurueck, s0 = KS.stand, auf0 = KS.auf, zu0 = KS.zu, kreuz = document.getElementById('steuer').style;
  einteilen = () => { if (!KS.gast) return e0(); FELDER = []; KS.gast.einteilen(f => FELDER.push(Object.assign(f, { x: P(f.x), y: P(f.y), w: P(f.w), h: P(f.h), treffer: [] }))); };
  untergrund = () => KS.gast ? KS.gast.untergrund() : u0(); maleFeld = (f) => { m0(f); if (f.still) f.treffer = []; }; maleTeil = (n) => KS.gast && KS.gast.ueber() ? KS.male() : t0(n);
  fokusSuchen = () => { if (!KS.gast) return f0(); const L = alle().filter(t => !t.stumm); if (!L.length || L.some(t => t.id === fokus)) return; const w = KS.gast.fokus(), nah = (t) => Math.hypot(mitteVon(t)[0] - fokusBei[0], mitteVon(t)[1] - fokusBei[1]), t = L.find(q => q.id === w) || (fokusBei ? L.sort((a, b) => nah(a) - nah(b))[0] : L[0]); fokus = t.id; fokusBei = mitteVon(t); };
  KS.zurueck = () => KS.gast ? KS.gast.zurueck() : z0(); KS.stand = () => KS.gast ? Object.assign(s0(), KS.gast.stand()) : s0();
  KS.auf = (o) => { KS.zu(); kreuz.display = 'none'; if (!o || !o.gast) try { return auf0(o); } catch (err) { KS.zu(); throw err; } const g = KS.gast = o.gast, lade = KS.ladeBilder; KS.ladeBilder = () => Promise.resolve();      // auf der Karte und im Menü ist alles antippbar, das Kreuz macht so lange Platz
    try { const p = auf0({}), z = FEN.zeichne; FEN.merk = 'hauptmenue'; FEN.zeichne = () => { g.schritt(); z(); }; return p; } catch (err) { KS.zu(); throw err; } finally { KS.ladeBilder = lade; } };
  KS.zu = (l) => { if (!KS.offen) return; KS.gast = null; kreuz.display = ''; zu0(l); groesse(); };
}
}
