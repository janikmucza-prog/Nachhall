'use strict';
// ===================================================================
// NACHHALL  -  Das Menü als Lager, Grundlage: Seiten, Öffnen und Zurück, Aufteilung, Kopf und Fuß, Malhilfen
//
// WAS WO STEHT. Aus einer fremden Datei wird über LG gerufen und erst beim Malen oder Tippen, nie beim Laden. Anleitung: docs/menue.md
//   js/08s_grund.js        alles hier Beschriebene
//   js/08s_texte.js        BESCHRIFTUNG: Texte und Fächer aller Gegenstände
//   js/08s_lager.js        LAGER: das gemalte Lager. Nur der Abschnitt „Das Lager“ hier spricht es an
//   js/08s_blatt.js        LG.dingZeile, LG.dingBlatt, Geben, Seiten 'wem' und 'heilen'
//   js/08s_beutel.js       Seite 'beutel'
//   js/08s_kampf_laden.js  Seiten 'kampfbeutel', 'laden'
//   js/08s_team.js         Seiten 'kreatur', 'gehege', 'zeichen', 'ausweis', 'optionen', 'ei'
//   js/08s_buecher.js      Seiten 'buecher', 'truhe' und alle Bücher
// Das Menü ist Gast auf der Fläche der Karte (KS.gast in js/08r_karte_grund.js): Finger, Schwung, Mausrad, Tasten, Auswahl und Drehen kommen von dort.
//
// EINE SEITE ANMELDEN: LG.seite(name, { ... }). Alles darf fehlen außer male oder felder
//   titel      'Beutel' oder (o) => 'Beutel'
//   male(w, h, o, art)     die einfache Seite: ein Feld, das man hoch und runter schieben kann. Am Ende LG.inhalt(h) sagen, wie hoch der Inhalt ist
//   einteilen(F, R, o)     mehrere Felder: F(feld, x, y, w, h, { rollt: true, art: '...' }) innerhalb von R = { x, y, w, h, art }. Wird bei jedem Malen gerufen
//   felder     { liste: { male(w, h, o, art), fest(w, h, o, art) } }    Nullpunkt ist die linke obere Ecke des Felds. fest liegt unbewegt über dem Geschobenen
//   zurueck(o)             true: selbst eine Stufe zurückgegangen (Auswahl gelöst), sonst geht es zur Seite davor
//   gilt(o)                false: nach LG.aussen gibt es das Gezeigte nicht mehr (freigelassen), dann eine Stufe zurück
//   fokus(o)               Kennung, bei der Kreuz und Tasten anfangen
//   wesen(k, o)            im Lager wurde eine Kreatur angetippt, während diese Seite offen ist (iPad). true: schon erledigt, sonst öffnet sich 'kreatur'
//   passt(k, o)            false: diese Kreatur steht im Lager so lange blass da (stand.blass), wer passt, bekommt ein grünes Schild
//   kopf(w, h, o, art)     malt in den freien Teil der Kopfleiste (Reiter). Nur Handy quer und iPad hoch, LG.kopfFrei() sagt es. Quer ersetzt es den Titel
//   geld       true: Marken stehen im Kopf
//   vorgabe    { fach: 'siegel' } Anfangswerte von o            merkt  ['fach'] bleiben über das Schließen hinaus
//   auf(o), zu(o)          beim Betreten und Verlassen
//   allein     true: ohne Lager, über den ganzen Schirm (Kampf, Laden, Kessel)
//   ueber      true: ein Zettel über der Seite davor. hoehe(w, o) gibt die Höhe des Inhalts, der Titel steht schon oben drauf
// o ist der Zustand der Seite, ein gewöhnliches Objekt. Nach jedem Tipp wird ganz neu gemalt, sonst LG.neu() rufen
//
// AUFTRÄGE
//   LG.auf(seite, o)    öffnet das Menü auf dieser Seite, oder geht aus dem offenen Menü eine Stufe tiefer. Ohne Seite: das Lager.
//                       Gibt beim Öffnen ein Versprechen zurück, es bringt den Wert von LG.fertig(wert) mit, null nach X, M oder B: const w = await LG.auf('kampfbeutel', { wild: true })
//   LG.geh(id, o)       aus dem Lager: zurück an den Anfang, dann auf diese Seite. LG.geh('karte') öffnet die Karte
//   LG.zurueck()        eine Stufe (Taste B, Knopf links oben)        LG.fertig(wert), LG.zu()   ganz schließen
//   LG.ersetze(seite, o) tauscht die oberste Seite aus                LG.o(seite)   Zustand einer offenen Seite
//   LG.aussen(fn)       schließt kurz, spielt fn im Spiel ab (sag, Entwicklung, Namen, Karte) und kommt an dieselbe Stelle zurück.
//                       Ist danach ein Kampf, ein Wechsel der Karte oder der Ruf im Gang oder gibt fn 'zu' zurück, bleibt das Menü zu
//   LG.sage(satz, art)  kurze Meldung über der Seite, art 'gut' oder 'rot'. Ein Tipp darauf trifft, was darunter liegt. Ist da nichts, räumt er sie weg
//   LG.neu(), LG.rolle(feld, y), LG.zeige(feld, x, y, w, h)           neu malen, schieben (Felder der eigenen Seite)
//   LG.menue()          was die Taste Menü tut
//
// AUFTEILUNG (KS.format, Punkte wie bei der Karte, also KS.BW x KS.BH)
//   hoch   Handy hoch: Kopf 52, darunter das Lager mit Fuß oder eine Seite            quer   Handy quer: Lager mit Leiste links, eine Seite mit Kopf 52
//   lang   iPad hoch: Lager oben, eigener Kopf 48 und Seite unten                     breit  iPad quer und Rechner: Lager links, Seite rechts
//   muss: (o) => true  an einer Seite: hier führt kein Weg hinaus, das X bleibt weg
//   LG.gross: iPad oder Rechner, das Lager bleibt immer stehen. R ist rund 370 x 778, 824 x 324, 636 x 422 und 560 x 647. Auf niedrigen Schirmen weniger: nie feste Höhen annehmen
//
// MALHILFEN (alle in Punkten des Felds, Schrift nie unter 13, auf dem iPad nie unter 15 Bildpunkten)
//   LG.S(x, y, text, { g, c, a, fett, schatten }), LG.B(text, g), LG.zeilen(text, w, g), LG.kurz(text, w, g)
//   LG.absatz(x, y, w, text, { g, c, fett, zh, max })  bricht um, y ist die Oberkante, zurück kommt die nächste Oberkante
//   LG.kasten(x, y, w, h, art)          Zeile oder Karte aus Papier: '' normal, 'gold' gewählt, 'gruen' passt, 'rot' braucht Hilfe, 'blass' fehlt
//   LG.pergament(x, y, w, h)            Blatt mit gerissenem Rand
//   LG.zeile(x, y, w, h, { bild, t, unter, rechts, schild, art, blass, farbe, tu, id })    bild: Leinwand oder (x, y, g) => malen. schild: [Wort, art]
//   LG.knopf(x, y, w, h, text, { gold, matt, unter, bild, g, tu, id })                     matt: geht gerade nicht, tu sagt dann, warum
//   LG.reiter(x, y, w, h, [{ id, t, bild, punkt }], gewaehlt, tu(id), spalten)             punkt: grüner Punkt, hier passt etwas
//   LG.balken(x, y, w, h, anteil, { farbe, dazu })     dazu: Zuwachs, hell gestreift (Vorschau)
//   LG.schild(x, y, wort, art, a)       'gruen', 'rot', 'still'. a: 'left', 'right', 'center'. Gibt die Breite zurück
//   LG.abschnitt(x, y, w, wort)         Überschrift mit Strich, 22 hoch
//   LG.kreatur(x, y, w, h, k, { art, blass, rechts, schild, dazu, tu, id })                Zeile mit Bild, Name, Level, KP für 'wem'
//   LG.wesen(k oder nr, mitte, unten, w, h, { art, blass, glanz })                         art 'riss' Schatten (nie gesehen), 'skizze' besiegt
//   LG.buehne(typ, x, y, w, h, grau), LG.ding(id, x, y, g), LG.symbol(name, x, y, g), LG.typen(wesen, x, y), LG.bild(leinwand, x, y, g)
//   LG.tippe(x, y, w, h, tu, id, o)     Tippfläche, mindestens 44 hoch bauen. LG.inhalt(h)
//   LG.MASS { kopf, zeile, knopf, luecke }, LG.F Farben, LG.zustand(k) Wort oder ''
// ZUM PRÜFEN: LG.stand() (auch in KS.stand()): { seite, stapel, meldung }. KS.wo(id) und KS.tippAuf wie bei der Karte
// ===================================================================
const LG = {};
{
const { X, re, rund, holz, papier, tafel, pfeil } = KS, F = LG.F = { tinte: '#3a2618', braun: '#7a5a3a', rot: '#b0402e', gruen: '#2f7a3c', kopf: '#7a4a24', hell: '#fff2cc', holz: '#f0dcb4' };
LG.MASS = { kopf: 52, zeile: 54, knopf: 50, luecke: 8 };

// ---------- Malhilfen ----------
Object.defineProperty(LG, 'gross', { get: () => KS.format === 'breit' || KS.format === 'lang' });
const G = LG.g = (g) => Math.max(g || 15, (LG.gross ? 15 : 13) / KS.U), S = LG.S = (x, y, t, o) => KS.S(x, y, String(t), Object.assign({}, o, { g: G(o && o.g) })), B = LG.B = (t, g) => KS.B(String(t), G(g));
LG.zeilen = (t, w, g) => KS.zeilen(KS.fest(t), w, G(g)); LG.kurz = (t, w, g) => KS.kurz(String(t), w, G(g)); LG.inhalt = (h) => KS.inhalt(0, h); LG.tippe = (x, y, w, h, tu, id, o) => KS.tippe(x, y, w, h, () => { KS.neu(); if (meldung) still(); tu(); }, Object.assign({ id }, o));      // der nächste Tipp räumt die Meldung weg
LG.absatz = (x, y, w, t, o) => { o = o || {}; const g = G(o.g), zh = o.zh || Math.round(g * 1.3); let L = LG.zeilen(t || '', w, g); if (o.max && L.length > o.max) { L = L.slice(0, o.max); L[o.max - 1] = LG.kurz(L[o.max - 1] + ' ...', w, g); } for (const z of L) { y += zh; S(x + (o.a === 'center' ? w / 2 : 0), y - Math.round(zh * .24), z, Object.assign({}, o, { g })); } return y; };
const KASTEN = { '': ['rgba(110,70,36,.55)', '#fbf2d6'], gold: ['#8a4a22', '#ffe9a0'], gruen: ['#4a7a3a', '#e2f0c4'], rot: ['#a04030', '#fbe0cc'], blass: ['rgba(110,70,36,.3)', 'rgba(251,242,214,.55)'] };
LG.kasten = (x, y, w, h, art) => { const [r, f] = KASTEN[art || ''] || KASTEN['']; re(x, y, w, h, r); re(x + 1, y + 1, w - 2, h - 2, f); re(x + 1, y + h - 3, w - 2, 2, 'rgba(150,104,56,.18)'); };
LG.pergament = (x, y, w, h, saat) => papier(x, y, w, h, saat || 12);
LG.abschnitt = (x, y, w, t) => { S(x + 2, y + 16, t, { g: 15, c: F.kopf, fett: true }); const b = B(t, 15) + 12; re(x + b, y + 11, w - b, 1, 'rgba(112,70,40,.45)'); return y + 22; };
LG.balken = (x, y, w, h, t, o) => { o = o || {}; re(x, y, w, h, '#4a2a18'); re(x + 1, y + 1, w - 2, h - 2, '#cdb68c'); const an = (v) => (w - 2) * Math.max(0, Math.min(1, v)), b = Math.max(t > 0 ? 2 : 0, an(t)), c = o.farbe || (t > .5 ? '#4aa84a' : t > .2 ? '#e8a030' : '#d8402e'); if (o.dazu > 0) { const e = an(t + o.dazu); re(x + 1 + b, y + 1, e - b, h - 2, '#a8dc8c'); for (let i = b + 2; i < e - 1; i += 5) re(x + 1 + i, y + 1, Math.min(2, e - i), h - 2, '#6cbc5c'); } re(x + 1, y + 1, b, h - 2, c); re(x + 1, y + 1, b, Math.max(1, (h - 2) * .35), 'rgba(255,255,255,.35)'); };
LG.schild = (x, y, t, art, a) => { const g = G(13.5), w = Math.ceil(B(t, g)) + 14, h = Math.round(g + 7.5), q = a === 'right' ? x - w : a === 'center' ? x - w / 2 : x, f = art === 'rot' ? ['#7a1a10', '#c8432e'] : art === 'still' ? ['#a88a5c', '#d8c294'] : ['#1d4a24', '#3f9444']; re(q, y, w, h, f[0]); re(q + 1, y + 1, w - 2, h - 2, f[1]); re(q + 1, y + 1, w - 2, 1, 'rgba(255,255,255,.35)'); S(q + 7, y + h - 5.6, t, { g, c: art === 'still' ? F.tinte : '#fffdf0', fett: art !== 'still' }); return w; };
LG.bild = (c, x, y, g) => { const u = KS.PX * KS.U, k = g * u / Math.max(c.width, c.height), b = c.width * k / u, h = c.height * k / u; X.save(); X.imageSmoothingEnabled = Math.abs(k - Math.round(k)) > .02; X.imageSmoothingQuality = 'high'; X.drawImage(c, Math.round((x + (g - b) / 2) * u) / u, Math.round((y + (g - h) / 2) * u) / u, b, h); X.restore(); };
LG.ding = (id, x, y, g) => LG.bild(dingBild(id), x, y, g); LG.symbol = (n, x, y, g) => LG.bild(symbolBild(n), x, y, g);
LG.typen = (w, x, y) => { for (const t of [w.t1, w.t2]) if (t) { LG.bild(typMuenze(t), x, y, 18); S(x + 22, y + 14, TYP_NAME[t], { g: 14.5 }); x += 32 + B(TYP_NAME[t], 14.5); } return x; };
LG.buehne = (t, x, y, w, h, grau) => { re(x, y, w, h, '#3a1e10'); re(x + 1, y + 1, w - 2, h - 2, '#ffe49a'); re(x + 2, y + 2, w - 4, h - 4, '#b07a30'); X.imageSmoothingEnabled = false; X.drawImage(typBuehne(t, Math.round(w - 6), Math.round(h - 6), grau), x + 3, y + 3, w - 6, h - 6); };
// Kreatur, unten bündig und so groß, wie sie in w x h passt. Möglichst in ganzen Gerätepunkten, sonst weich verkleinert
LG.wesen = (k, cx, unten, bw, bh, o) => {
  o = o || {}; const nr = typeof k === 'object' ? k.nr : k, gl = typeof k === 'object' ? k.glanz : o.glanz, u = KS.PX * KS.U; let c = wesenBild(nr, 'f', gl, true), a = ausschnitt(c), weich = false; const q = Math.min(bw / a.w, bh / a.h) * u; if (q >= 1 && (Math.floor(q) / q < .85 || q > 2.6)) { c = wesenBild(nr, 'f', gl); a = ausschnitt(c); const v = Math.min(bw / a.w, bh / a.h) * u; weich = v < 1 || Math.floor(v) / v < .8; }
  if (o.art === 'riss') c = schattenriss(c, 'lg' + nr + c.width, '#a88a5e'); else if (o.art === 'skizze') c = skizze(c, 'lg' + nr + c.width); const s0 = Math.min(bw / a.w, bh / a.h), r = weich ? 0 : Math.floor(s0 * u) / u, s = r > 0 ? r : s0, p = (v) => Math.round(v * u) / u; X.save(); X.imageSmoothingEnabled = !(r > 0); X.imageSmoothingQuality = 'high'; if (o.blass) X.globalAlpha *= .4; X.drawImage(c, a.x, a.y, a.w, a.h, p(cx - a.w * s / 2), p(unten - a.h * s), a.w * s, a.h * s); X.restore(); return a.h * s; };
LG.zustand = (k) => k.kp <= 0 ? 'besiegt' : k.zustand ? ZUSTAND_NAME[k.zustand.art] : ''; LG.verletzt = () => SP.team.filter(k => k.kp < maxKP(k) || k.zustand);
LG.zeile = (x, y, w, h, o) => {
  LG.kasten(x, y, w, h, o.art || (o.blass ? 'blass' : '')); const g = Math.min(h - 12, 42); let a = x + 12, r = x + w - 10, m = y + h / 2; if (o.bild) { X.save(); if (o.blass) X.globalAlpha = .45; if (typeof o.bild === 'function') o.bild(x + 7, m - g / 2, g); else LG.bild(o.bild, x + 7, m - g / 2, g); X.restore(); a = x + g + 15; }
  if (o.rechts !== undefined && o.rechts !== '') { S(r, o.unter ? m - 3 : m + 5, o.rechts, { a: 'right', g: 15, c: o.blass ? F.braun : F.tinte }); r -= B(o.rechts, 15) + 8; } if (o.schild) r -= LG.schild(r, o.unter ? m - 20 : m - 10, o.schild[0], o.schild[1], 'right') + 6;
  S(a, o.unter ? m - 3 : m + 6, LG.kurz(o.t, r - a, 17), { g: 17, fett: true, c: o.blass ? F.braun : F.tinte }); if (o.unter) S(a, m + 16, LG.kurz(o.unter, x + w - 10 - a, 13.5), { g: 13.5, c: o.farbe || F.braun }); if (o.tu) LG.tippe(x, y, w, h, o.tu, o.id || 'zeile:' + o.t); };
LG.knopf = (x, y, w, h, t, o) => {
  o = o || {}; tafel(x, y, w, h, !!o.gold && !o.matt, 3 + Math.round(x) % 5); const sy = o.bild && h <= 80 ? Math.min(30, h - 16) + 6 : 0; let g = G(o.g || 17); while (g > G(13) && Math.max(B(t, g), o.unter ? B(o.unter, 13) : 0) + sy > w - 14) g = Math.max(G(13), g - .5); const b = Math.max(B(t, g), o.unter ? B(o.unter, 13) : 0), a = x + (w - b - sy) / 2, m = y + h / 2, c = o.matt ? '#a88c6c' : o.gold ? '#fffbe8' : F.holz;
  if (o.bild && h > 80) { X.save(); if (o.matt) X.globalAlpha = .45; const q = Math.min(40, h - 56), oy = y + (h - q - (o.unter ? 40 : 22)) / 2; if (typeof o.bild === 'function') o.bild(x + (w - q) / 2, oy, q); else LG.bild(o.bild, x + (w - q) / 2, oy, q); X.restore(); S(x + w / 2, oy + q + 17, t, { a: 'center', g: Math.min(g, 16), c, schatten: DUNKEL, fett: true }); if (o.unter) S(x + w / 2, oy + q + 34, o.unter, { a: 'center', g: 13, c: o.matt ? '#a88c6c' : '#e0c090' }); if (o.tu) LG.tippe(x, y, w, h, o.tu, o.id || 'knopf:' + t); return; }      // hoher Knopf: das Bild steht oben
  if (o.bild) { X.save(); if (o.matt) X.globalAlpha = .45; if (typeof o.bild === 'function') o.bild(a - 2, m - sy / 2 + 3, sy - 6); else LG.bild(o.bild, a - 2, m - sy / 2 + 3, sy - 6); X.restore(); } S(a + sy, o.unter ? m - 1 : m + g * .36, t, { g, c, schatten: DUNKEL, fett: true }); if (o.unter) S(a + sy, m + 15, o.unter, { g: 13, c: o.matt ? '#a88c6c' : '#e0c090' }); if (o.tu) LG.tippe(x, y, w, h, o.tu, o.id || 'knopf:' + t); };
LG.reiter = (x, y, w, h, L, an, tu, spalten) => {
  const sp = spalten || L.length, rn = Math.ceil(L.length / sp), bw = (w - (sp - 1) * 6) / sp, zh = (h - (rn - 1) * 6) / rn; L.forEach((f, i) => {
    const a = x + (i % sp) * (bw + 6), b = y + Math.floor(i / sp) * (zh + 6), ja = f.id === an, hoch = zh > 54, bild = (q, z, n) => typeof f.bild === 'function' ? f.bild(q, z, n) : LG.bild(f.bild, q, z, n); re(a, b, bw, zh, ja ? '#8a4a22' : 'rgba(110,70,36,.6)'); re(a + 1.5, b + 1.5, bw - 3, zh - 3, ja ? '#fff3cc' : '#e6d0a0'); if (ja) re(a + 1.5, b + zh - 5, bw - 3, 3.5, '#d8902e');
    let g = G(16); while (g > G(13) && B(f.t, g) > bw - 8) g = Math.max(G(13), g - .5); if (f.bild && !hoch) while (g > G(13) && B(f.t, g) + 42 > bw) g = Math.max(G(13), g - .5); const bt = B(f.t, g), sy = f.bild && !hoch && bt + 32 <= bw ? 28 : 0; if (f.bild && hoch) bild(a + bw / 2 - 16, b + zh / 2 - 25, 32); else if (sy) bild(a + (bw - bt - sy) / 2, b + zh / 2 - 12, 24);
    S(a + (bw + sy) / 2, f.bild && hoch ? b + zh / 2 + 21 : b + zh / 2 + 5, f.t, { a: 'center', g, c: ja ? F.tinte : '#6a4a2c', fett: ja }); if (f.punkt) { rund(a + bw - 9, b + 9, 6, '#1d4a24'); rund(a + bw - 9, b + 9, 4.6, '#58c04c'); } LG.tippe(a, b, bw, zh, () => tu(f.id), 'reiter:' + f.id, { reihe: 'reiter:' + L[0].id, offen: ja }); }); };
LG.kreatur = (x, y, w, h, k, o) => {
  o = o || {}; const z = LG.zustand(k), a = x + 66; let r = x + w - 10; LG.kasten(x, y, w, h, o.art || (o.blass ? 'blass' : '')); LG.wesen(k, x + 34, y + h - 6, 54, h - 12, { art: k.kp > 0 ? '' : 'skizze', blass: o.blass }); if (o.schild) r -= LG.schild(r, y + h / 2 - 10, o.schild[0], o.schild[1], 'right') + 8; if (o.rechts) { S(r, y + h / 2 + 5, o.rechts, { a: 'right', g: 14, c: F.braun }); r -= B(o.rechts, 14) + 8; }
  const zb = z ? B(z, 13.5) + 22 : 0, n = LG.kurz(wesenName(k), r - a - zb - B('Lv 99', 13) - 10, 17); S(a, y + h / 2 - 8, n, { g: 17, fett: true, c: o.blass ? F.braun : F.tinte }); S(a + B(n, 17) + 8, y + h / 2 - 8, 'Lv ' + k.lv, { g: 13, c: F.braun }); if (z) LG.schild(r, y + h / 2 - 24, z, 'rot', 'right');
  const kp = k.kp + ' von ' + maxKP(k), kb = B(kp, 13.5) + 8; LG.balken(a, y + h / 2 + 3, r - a - kb, 11, k.kp / maxKP(k), { dazu: (o.dazu || 0) / maxKP(k) }); S(r, y + h / 2 + 13, kp, { a: 'right', g: 13.5 }); if (o.tu) LG.tippe(x, y, w, h, o.tu, o.id || 'krea:' + k.nr); };

// ---------- Texte und Fächer der Gegenstände: js/08s_texte.js ----------
LG.text = (id) => BESCHRIFTUNG.holen(id); LG.passtSatz = (L) => L && L.length ? BESCHRIFTUNG.passtSatz(L) : ''; LG.fach = (id) => BESCHRIFTUNG.fach(id);

// ---------- Seiten und Stapel ----------
const SEITEN = LG.SEITEN = {}, GEMERKT = {}; let ST = [], START = null, WERT, DRAUSSEN = null, meldung = null, uhr = 0, SICHT = { rollen: {}, fokus: null }, FRISCH = false;      // FRISCH: die erste Seite ist noch nicht betreten, vorher wird sie nicht gemalt
LG.seite = (name, d) => { SEITEN[name] = d; d.name = name; if (!d.felder && d.male) d.felder = { alles: { male: d.male } }; for (const n in d.felder || {}) { const f = d.felder[n]; KS.feld(name + ':' + n, { male: (w, h, art, q) => f.male(q.rollbar ? w - 8 : w, h, q.o, art), fest: f.fest && ((w, h, art, q) => f.fest(q.rollbar ? w - 8 : w, h, q.o, art)) }); } if (d.kopf) KS.feld(name + ':kopf', { male: (w, h, art, q) => d.kopf(w, h, q.o, art) }); };
LG.seite('lager', { titel: 'Lager' });
const eintrag = (name, o) => ({ name, d: SEITEN[name], o: Object.assign({}, SEITEN[name].vorgabe, GEMERKT[name], o) }), oben = () => ST[ST.length - 1], allein = () => ST.length && ST[0].name !== 'lager', wort = (e) => typeof e.d.titel === 'function' ? e.d.titel(e.o) : e.d.titel || '';
const unten = () => { let i = ST.length - 1; while (i > 0 && ST[i].d.ueber) i--; const e = ST[i]; if (e.name !== 'lager' || !LG.gross) return e; const n = SP.team.length ? 'kreatur' : 'beutel'; if (!START || START.name !== n) START = eintrag(n, n === 'kreatur' ? { k: SP.team[0] } : {}); return START; };      // auf dem iPad steht neben dem Lager immer eine Seite
const betritt = (e) => { for (const n in e.d.felder || {}) KS.rolle(e.name + ':' + n); if (e.d.auf) e.d.auf(e.o); }, verlasse = (e) => { if (e.d.merkt) { const m = GEMERKT[e.name] = {}; for (const n of e.d.merkt) m[n] = e.o[n]; } if (e.d.zu) e.d.zu(e.o); };
const still = () => { meldung = null; clearTimeout(uhr); }, wechsel = () => { still(); KS.gewechselt(); KS.neu(); };
LG.neu = () => KS.neu(); LG.o = (name) => { const e = name ? ST.concat(START || []).find(q => q.name === name) : ST.length ? oben() : null; return e ? e.o : null; };
LG.rolle = (f, y) => KS.rolle((oben().name === 'lager' ? unten() : oben()).name + ':' + f, 0, y); LG.zeige = (f, x, y, w, h) => KS.zeige((oben().name === 'lager' ? unten() : oben()).name + ':' + f, x, y, w, h);
LG.auf = (name, o) => {
  if (KS.gast === GAST) { const e = eintrag(name || 'lager', o); if (oben().name === e.name) verlasse(ST.pop()); else oben().bei = KS.stand().fokus; KS.setzeFokus(null); ST.push(e); betritt(e); return wechsel(); }
  const vorher = DRAUSSEN && ST.length ? [ST, START, SICHT, DRAUSSEN] : null;      // ein Buch, das während eines Ausflugs (LG.aussen) aufgeht, liegt obenauf und räumt danach nichts vom Stapel darunter weg
  name = name || 'lager'; ST = []; START = null; SICHT = { rollen: {}, fokus: null }; const e = eintrag(name, o); if (name !== 'lager' && !e.d.allein && !e.o.allein) ST.push(eintrag('lager')); ST.push(e); return vorher ? lauf(e).then(w => { [ST, START, SICHT, DRAUSSEN] = vorher; return w; }) : lauf(e);
};
async function lauf(erste) {                         // offen, bis jemand schließt. Was draußen geschieht (LG.aussen), liegt dazwischen
  const meine = ST; for (; ;) {
    WERT = null; DRAUSSEN = null; FRISCH = !!erste; const p = KS.auf({ gast: GAST }); FRISCH = false; if (erste) { betritt(erste); erste = null; } for (const n in SICHT.rollen) KS.rolle(n, ...SICHT.rollen[n]); if (SICHT.fokus) KS.setzeFokus(SICHT.fokus); KS.neu(); await p; still(); if (!DRAUSSEN) break;
    const r = await DRAUSSEN(); if (r === 'zu' || W.wechsel || W.ruf || (K && !allein())) { WERT = null; break; } while (ST.length > 1 && ST[ST.length - 1].d.gilt && !ST[ST.length - 1].d.gilt(ST[ST.length - 1].o)) ST.pop(); }
  const w = WERT; for (const e of meine.splice(0).reverse()) verlasse(e); if (ST === meine) { if (START) verlasse(START); START = null; BILD = null; LAGER.leere(); } return w;      // ging im selben Augenblick schon das nächste Menü auf, gehört der Rest dem
}
LG.zurueck = () => { still(); const e = oben().name === 'lager' ? unten() : oben(); if (e.d.zurueck && e.d.zurueck(e.o)) return KS.neu(); if (ST.length < 2) return KS.zu(); verlasse(ST.pop()); KS.setzeFokus(oben().bei || null); wechsel(); };      // die Tasten stehen wieder da, wo man abgebogen ist
LG.fertig = (wert) => { WERT = wert === undefined ? null : wert; KS.zu(); }; LG.zu = () => KS.zu();
LG.ersetze = (name, o) => { verlasse(ST.pop()); const e = eintrag(name, o); ST.push(e); betritt(e); wechsel(); };
LG.aussen = (fn) => { DRAUSSEN = fn; const s = KS.stand(); SICHT = { rollen: KS.rollen(), fokus: s.fokus }; KS.zu(); };
LG.sage = (t, art) => { still(); meldung = { t, art }; uhr = setTimeout(() => { meldung = null; if (KS.gast === GAST) KS.neu(); }, 1800 + t.length * 30); if (art === 'rot') ton(50, .12, 'triangle', .05); KS.neu(); };
// Aus dem Lager auf eine Seite. Die Karte ist keine Seite, sie öffnet sich an derselben Stelle und führt hierher zurück
const karte = async () => SP.flags.starter ? kartenMenue({ lager: true }) : sag('Du hast noch keine Karte. Ilva hat bestimmt eine.');
LG.geh = (id, o) => { if (id === 'karte') return LG.aussen(karte); while (ST.length > 1) verlasse(ST.pop()); if (ST[0].name !== 'lager') { verlasse(ST.pop()); ST.push(eintrag('lager')); } LG.auf(id, o); };
LG.sichern = () => { if (speichern()) { ton(84, .1, 'square', .05); KS.neu(); } else LG.sage('Speichern ist hier gerade nicht möglich.', 'rot'); };
LG.seitWann = () => { if (!SP.gespeichert) return ''; const m = Math.floor((Date.now() - SP.gespeichert) / 60000); return m < 1 ? 'gerade eben' : m < 60 ? 'vor ' + m + ' Min.' : m < 1440 ? 'vor ' + Math.floor(m / 60) + ' Std.' : 'lange her'; };

// ---------- Das Lager. Die einzige Stelle, die LAGER aus js/08s_lager.js kennt (Schnittstelle an seinem Kopf). Kopf und Fuß malt es selbst mit ----------
let BILD = null, takt = 0;                           // BILD: womit zuletzt gemalt wurde, für das Feuer. Neben einer Seite (iPad quer) heißt seine Art 'links'
LG.lagerStand = () => { const e = oben(), s = unten(), q = e.d.passt ? e : s, wahl = s.name === 'kreatur' ? 'team:' + SP.team.indexOf(s.o.k) : s.name === 'lager' ? '' : s.name === 'ausweis' ? 'ich' : s.name, mehr = { wahl, aufgaben: KS.offene().length, verletzt: LG.verletzt().length, schrift: G(1), blass: SP.team.map(k => !!q.d.passt && !q.d.passt(k, q.o)) }; return LAGER.stand(mehr); };
function lagerTipp(id) {
  const [art, nr] = id.split(':'); if (art === 'team') { const k = SP.team[+nr], e = oben(), s = unten(); if (!k) return +nr - SP.team.length < eierZahl() ? LG.geh('ei', { i: +nr - SP.team.length }) : undefined; for (const q of [e, s]) if (q.d.wesen && q.d.wesen(k, q.o)) return KS.neu(); return LG.geh('kreatur', { k }); }
  if (art === 'heilen') return LG.verletzt().length ? LG.auf('heilen') : LG.sage('Niemand ist verletzt. Alle tun nur so.'); if (art === 'speichern') return LG.sichern(); if (art === 'zu') return KS.zu(); LG.geh(art === 'ich' ? 'ausweis' : art);
}
KS.feld('lg_lager', { male(w, h, art) { const s = LG.lagerStand(), m = LAGER; X.save(); X.beginPath(); X.rect(0, 0, w, h); X.clip(); m.male(X, w, h, art, s, performance.now()); X.restore(); BILD = [w, h, art, s]; const da = {}; for (const f of m.flaechen(w, h, art, s)) { da[f.id] = (da[f.id] || 0) + 1; LG.tippe(f.x, f.y, f.w, f.h, () => lagerTipp(f.id), (f.id === 'zu' ? 'knopf:' : 'lager:') + f.id + (da[f.id] > 1 ? ':' + da[f.id] : ''), { stumm: da[f.id] > 1, sofort: f.id === 'zu' }); } } });      // zwei Flächen für dasselbe Ding: die Tasten halten nur einmal

// ---------- Kopf, Schleier, Meldung ----------
const leiste = (x, w, h, saat) => { holz(x, 0, w, h, saat); re(x, h - 3, w, 1, '#ffe49a'); re(x, h - 2, w, 1, '#b07a30'); re(x, h - 1, w, 1, '#1c0f0a'); }, kopfKnopf = (h) => Math.min(46, h - 6);
const kreuzchen = (x, y, g) => { tafel(x, y, g, g, false, 4); X.strokeStyle = '#ffe0a8'; X.lineWidth = 3.4; X.lineCap = 'round'; const m = x + g / 2, n = y + g / 2; X.beginPath(); X.moveTo(m - 7, n - 7); X.lineTo(m + 7, n + 7); X.moveTo(m + 7, n - 7); X.lineTo(m - 7, n + 7); X.stroke(); LG.tippe(x, y, g, g, () => KS.zu(), 'knopf:zu', { sofort: true }); };
const marken = (x, y) => { const t = SP.geld + ' M'; S(x, y, t, { a: 'right', g: 17, c: '#ffe08a', schatten: DUNKEL, fett: true }); return B(t, 17) + 12; }, tief = () => ST.length - (allein() || !LG.gross ? 1 : 2);      // so viele Stufen führt der Knopf links oben zurück
const davor = () => { const v = ST[ST.length - 2]; return oben().d.ueber || (v.name === 'lager' && LG.gross) ? 'Zurück' : wort(v).split(',')[0]; }, zurueckB = () => tief() < 1 ? 0 : Math.min(118, B(davor(), 16) + 36);
function seitenKopf(w, h, zuK) {                      // Zurück, Titel, Marken, X. Zurück kommt der freie Teil dazwischen
  const e = unten(), k = kopfKnopf(h), y = (h - k) / 2 - 1; let a = 14, r = w - 6, zb = zurueckB(); if (zb) { tafel(6, y, zb, k, false, 2); pfeil(15, h / 2 - 1, -1); S(30, h / 2 + 5, LG.kurz(davor(), zb - 32, 16), { g: 16, c: '#f8e8c4', schatten: DUNKEL, fett: true }); LG.tippe(6, y, zb, k, LG.zurueck, 'knopf:zurueck', { sofort: true }); a = zb + 18; }
  if (zuK && !(e.d.muss && e.d.muss(e.o))) { kreuzchen(r - k, y, k); r -= k + 10; } const frei = e.d.kopf && LG.kopfFrei(); if (!(frei && (KS.format === 'quer' || zb))) { if (e.d.geld && (!LG.gross || allein())) r -= marken(r, h / 2 + 6); const t = LG.kurz(wort(e), r - a, 21); S(a, h / 2 + 6, t, { g: 21, c: F.hell, schatten: DUNKEL, fett: true }); }
}
LG.kopfFrei = () => KS.format === 'quer' || (KS.format === 'lang' && !allein());
KS.feld('lg_kopf', { male(w, h) { leiste(0, w, h, 3); seitenKopf(w, h, true); } });
KS.feld('lg_seitenkopf', { male(w, h) { leiste(0, w, h, 5); re(0, 0, w, 2, '#2a160e'); seitenKopf(w, h, false); } });
KS.feld('lg_schleier', { male(w, h, art, f) { re(0, 0, w, h, 'rgba(24,12,8,.6)'); LG.tippe(0, 0, w, h, LG.zurueck, 'schleier', { stumm: true }); const z = f.zettel; papier(z.x - f.x, z.y - f.y, z.w, z.h, 15); LG.tippe(z.x - f.x, z.y - f.y, z.w, z.h, () => { }, 'zettel', { stumm: true }); S(z.x - f.x + 18, z.y - f.y + 31, LG.kurz(wort(f.e), z.w - 36, 20), { g: 20, fett: true }); 
  const x = !plan().seite && BILD && LAGER.flaechen(...BILD).find(q => q.id === 'zu'); if (x && (x.y + x.h <= z.y || x.x >= z.x + z.w)) kreuzchen(x.x - f.x, x.y - f.y, x.w); } });      // liegt der Zettel über dem Lager, bleibt dessen X hell und schließt alles
KS.feld('lg_meldung', { male(w, h) { papier(0, 0, w, h, 17); re(5, 5, 4, h - 10, meldung.art === 'rot' ? '#c8432e' : meldung.art === 'gut' ? '#3f9444' : '#d8902e'); LG.absatz(16, 8, w - 30, meldung.t, { g: 16, a: 'center' }); LG.tippe(0, 0, w, h, () => { still(); KS.neu(); }, 'meldung', { stumm: true, durch: true }); } });      // was darunter liegt (Reiter, Team, X), bleibt antippbar

// ---------- Aufteilung ----------
const blattMass = (s) => [Math.round(s.w + 10), Math.round(s.h + 14), 33];             // das Pergament unter der Seite
LG.vorMass = () => { const m = KS.masse(), P = plan(m), u = m.PX * m.U, p = (v) => Math.round(v * u) / u, s = P.seite || { w: m.BW, h: m.BH - LG.MASS.kopf }; return { w: p(P.lager.w), h: p(P.lager.h), art: P.lagerArt, mass: u, blatt: blattMass(s) }; };      // so groß wird das Lager, wenn man es jetzt öffnet
function plan(m) {                                    // wer liegt wo: Felder und Untergrund rechnen beide hiermit. m: noch geschlossen, nur ausrechnen (KS.masse)
  const { BW: w, BH: h, format: f } = m || KS, K = LG.MASS.kopf, r = (x, y, w, h) => ({ x, y, w, h }), e = m ? { name: 'lager' } : unten();
  if (!m && allein()) { return { kopf: r(0, 0, w, K), seite: r(0, K, w, h - K) }; }
  if (f === 'breit') { const L = Math.round(Math.max(400, Math.min(480, w * .43))); return { kopf: r(L + 5, 0, w - L - 5, K), lager: r(0, 0, L, h), lagerArt: 'links', seite: r(L + 5, K, w - L - 5, h - K) }; }
  if (f === 'lang') { const M = K + Math.round(h * .4) + 30; return { lager: r(0, 0, w, M), lagerArt: 'hoch', seitenkopf: r(0, M, w, 48), seite: r(0, M + 48, w, h - M - 48) }; }
  return e.name === 'lager' ? { lager: r(0, 0, w, h), lagerArt: f } : { kopf: r(0, 0, w, K), seite: r(0, K, w, h - K) };
}
function seitenFelder(F, e, x, y, w, h, mehr) {      // die Felder einer Seite. Schiebbare bekommen rechts 8 Punkte dazu, dort steht der Balken
  const setz = (n, x, y, w, h, o) => { o = o || {}; F(Object.assign({ name: e.name + ':' + n, x, y, w: o.rollt ? w + 8 : w, h, art: o.art || KS.format, rollbar: !!o.rollt, o: e.o }, mehr)); }; if (e.d.einteilen) e.d.einteilen(setz, { x, y, w, h, art: KS.format }, e.o); else setz('alles', x, y, w, h, { rollt: true }); }
const GAST = {
  einteilen(F) {
    if (FRISCH) return; const P = plan(), e = unten(), t = oben(), ueber = t.d.ueber, f = (name, r, art, o) => F(Object.assign({ name, art }, r, o)); if (P.lager) f('lg_lager', P.lager, P.lagerArt, { still: ueber && !LG.gross });
    if (P.seite) seitenFelder(F, e, P.seite.x + 10, P.seite.y + 8, P.seite.w - 20, P.seite.h - 14, { still: ueber }); if (P.kopf) f('lg_kopf', P.kopf); if (P.seitenkopf) f('lg_seitenkopf', P.seitenkopf);
    if (e.d.kopf && LG.kopfFrei() && P.seite) { const k = P.seitenkopf || P.kopf, zb = zurueckB(), a = k.x + (zb ? zb + 14 : 12) + (P.seitenkopf && !zb ? Math.min(150, B(wort(e), 21) + 14) : 0), r = P.seitenkopf ? 8 : 58; F({ name: e.name + ':kopf', x: a, y: k.y + 2, w: k.x + k.w - r - a, h: k.h - 6, art: KS.format, o: e.o, still: ueber }); }
    const A = P.seite || P.lager; if (ueber) { const zw = Math.min(A.w - 10, 640), mitte = KS.format !== 'hoch', voll = A.h - (P.seite || mitte ? 12 : 60), zh = Math.min(voll, 58 + (t.d.hoehe ? t.d.hoehe(zw - 32, t.o) : voll)), z = { x: A.x + (A.w - zw) / 2, y: mitte ? A.y + (A.h - zh) / 2 : A.y + A.h - zh - 4, w: zw, h: zh }; f('lg_schleier', A, '', { zettel: z, e: t }); seitenFelder(F, t, z.x + 16, z.y + 44, zw - 32, zh - 58); }
    if (meldung) { const b = Math.min(A.w - 24, 420), n = LG.zeilen(meldung.t, b - 30, 16).length; f('lg_meldung', { x: A.x + (A.w - b) / 2, y: A.y + (!P.seite && P.lagerArt === 'hoch' ? 62 : 12), w: b, h: 18 + n * Math.round(G(16) * 1.3) }); }
  },
  untergrund() { const P = plan(); re(0, 0, KS.BW, KS.BH, '#1c0f0a'); if (P.seite) papier(P.seite.x - 5, P.seite.y - 6, ...blattMass(P.seite)); if (KS.format === 'breit' && P.lager) { re(P.lager.w, 0, 5, KS.BH, '#2a160e'); re(P.lager.w + 1, 0, 1, KS.BH, '#c08a3c'); } },
  zurueck: () => LG.zurueck(), ueber: () => !!meldung || !!oben().d.ueber,
  fokus() { const e = oben(); return e.name === 'lager' ? 'lager:beutel' : e.d.fokus ? e.d.fokus(e.o) : null; },
  schritt() { const t = performance.now(); if (!BILD || t - takt < LAGER.TAKT || GAST.ueber() || !(LG.gross && !allein() || unten().name === 'lager')) return; takt = t; if (!LAGER.feuer(X, ...BILD, t)) KS.neu('lg_lager'); },      // nur das Feuer. Unter einem Zettel steht es still
  stand: () => ({ seite: ST.length ? oben().name : '', zeigt: ST.length ? unten().name : '', stapel: ST.map(e => e.name), meldung: meldung && meldung.t }),
};
LG.stand = GAST.stand; Object.defineProperty(LG, 'offen', { get: () => KS.gast === GAST });
LG.menue = () => ereignis(() => LG.auf());
}
