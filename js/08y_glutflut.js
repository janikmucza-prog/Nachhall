'use strict';
// ===================================================================
// NACHHALL  -  Glut und Flut: der Ablauf. Räume und Regeln: js/05n_glutflut.js   Bild: js/08y_glutflut_bild.js   Anleitung: docs/glutflut.md
// Jedes Gerät rechnet selbst. Wo der andere steht, weiß es schon (ZUZWEIT.woIst). Dazu kommt nur, was man nicht sieht: wer welchen Hebel wie oft umgelegt und welche Steine er hat.
// Beides wird jede Sekunde ganz geschickt, darum schadet ein Abriss der Verbindung nichts.
//
//   GLUTFLUT.lauf     null oder { nr, raum, glut: trage ich die Glut?, mein: { h, s, c }, sein: { h, s, c }, sand, gesehen, fertig }      h: wie oft umgelegt, je Hebel   s: Steine als Bits   c: Nummer des letzten Tritts auf eine Farbplatte, die höhere gilt
//   GLUTFLUT.strahl()  wohin das Licht gerade fällt (wie GLUTFLUT.licht)
//   GLUTFLUT.tor(t)   steht dieses Tor gerade offen?      GLUTFLUT.hebel()  Stellung der Hebel als Bits      GLUTFLUT.steine()  was wir beide haben, als Bits
// Nachrichten: gfb (Kommst du mit?), gfa (Antwort), gfs (Hebel und Steine)
// Im Spielstand: SP.glutflut[raum] = Steine als Bits, SP.flags[raum] = geschafft
// ===================================================================
{
  const G = GLUTFLUT, Z = ZUZWEIT, SANDZEIT = 7500, WARTEN = 90000, BITTE = 60000, jetzt = () => performance.now();
  const LATERNE = { true: 'Glutlaterne', false: 'Flutlaterne' }, leer = (L) => ({ h: L.hebel.map(() => 0), s: 0, c: 0 }), raumVon = (id) => Object.prototype.hasOwnProperty.call(G.RAEUME, id) ? G.RAEUME[id] : null;
  const ruhig = () => !K && !UI.length && !sperre && !W.wechsel && !W.ritt && W.s.geht <= 0, drin = () => !!(G.lauf && W && W.karte.glutflut === G.lauf.raum);
  let bitte = null, gefragt = null, los = null, geschickt = '', takt = 0;      // bitte: ich habe gefragt   gefragt: ich wurde gefragt   los: gleich geht es hinein
  G.lauf = null;

  // ---------- Was gerade gilt ----------
  const felder = () => { const w = Z.woIst(), ich = W.s.x + ',' + W.s.y, sie = w && w.karte === G.lauf.raum ? w.x + ',' + w.y : ''; return G.lauf.glut ? [ich, sie] : [sie, ich]; };      // immer erst die Glut
  const farbe = () => { const { mein, sein, glut } = G.lauf; return !mein.c && !sein.c ? 0 : (mein.c === sein.c || (mein.c > sein.c) === glut) ? 1 : 2; };      // treten beide im selben Augenblick, gilt auf beiden Geräten die Glut
  G.hebel = () => G.lauf.mein.h.reduce((b, n, i) => b | (n + G.lauf.sein.h[i] & 1) << i, farbe() << G.lauf.mein.h.length);
  G.steine = () => G.lauf.mein.s | G.lauf.sein.s;
  G.sandRest = (a) => Math.max(0, (G.lauf.sand[a] || 0) - jetzt()) / SANDZEIT;
  const sand = (a) => G.sandRest(a) > 0; G.tor = (t) => G.offen(raumVon(G.lauf.raum).L, t, felder(), G.hebel(), sand);
  G.strahl = () => G.licht(raumVon(G.lauf.raum), felder(), G.hebel(), sand);
  const traegt = (x, y) => G.traegt(raumVon(G.lauf.raum), x, y, G.lauf.glut, G.tor, (p) => G.strahl().hell.has(p));

  // ---------- Was ankommt ----------
  const ganz = (v, b) => Number.isInteger(v) && v >= 0 && v <= b;
  Z.nachricht('gfb', (o) => ganz(o.nr, 1e9) && typeof o.r === 'string' && raumVon(o.r) ? { nr: o.nr, raum: o.r, glut: !o.g } : null, (o) => { if (G.lauf || los || (bitte && Z.rolle === 'wirt')) return; bitte = null; gefragt = Object.assign(o, { t: jetzt() }); ton(76, 0.12, 'triangle', 0.07); });      // fragen beide zugleich, gilt der Gastgeber
  Z.nachricht('gfa', (o) => ganz(o.nr, 1e9) ? { nr: o.nr, ja: !!o.j } : null, (o) => { if (!bitte || bitte.nr !== o.nr) return; const b = bitte; bitte = null; if (o.ja) los = b; else Z.melde(Z.freund.name + ' mag gerade nicht.'); });
  Z.nachricht('gfs', (o) => { const r = typeof o.r === 'string' && raumVon(o.r), L = r && G.lies(r); return r && ganz(o.nr, 1e9) && Array.isArray(o.h) && o.h.length === L.hebel.length && o.h.every(n => ganz(n, 1e6)) && ganz(o.s, (1 << L.steine.length) - 1) && ganz(o.c, 1e6) ? { nr: o.nr, r: o.r, h: o.h.slice(), s: o.s, c: o.c, f: !!o.f } : null; },
    (o) => { const l = G.lauf; if (!l || l.nr !== o.nr || l.raum !== o.r) return; l.sein = { h: o.h, s: o.s, c: o.c }; if (o.f) l.fertig = l.fertig || 'gleich'; });
  function sage() { const l = G.lauf, o = { a: 'gfs', nr: l.nr, r: l.raum, h: l.mein.h, s: l.mein.s, c: l.mein.c, f: l.fertig ? 1 : 0 }, k = JSON.stringify(o); if ((k !== geschickt || ++takt % 60 === 0) && Z.sende(o)) geschickt = k; }

  // ---------- Hinein und hinaus ----------
  function hinein(b) { const r = raumVon(b.raum), L = G.lies(r), [x, y] = L.start[b.glut ? 'glut' : 'flut']; G.lauf = { nr: b.nr, raum: b.raum, glut: b.glut, mein: leer(L), sein: leer(L), sand: {}, seit: jetzt(), gesehen: false, fertig: false }; bitte = gefragt = los = null; Z.meldung = null; geschickt = ''; ton(60, 0.12, 'triangle', 0.07); ton(67, 0.2, 'triangle', 0.06); starteWechsel(b.raum, x, y, 1); }
  function hinaus(satz) { const T = G.TEMPEL[raumVon(W.karte.glutflut).tempel]; G.lauf = null; if (satz) Z.melde(satz); starteWechsel(T.vor.karte, T.vor.x, T.vor.y, 0); }
  function anfang(satz) { const l = G.lauf, s = W.s, [x, y] = raumVon(l.raum).L.start[l.glut ? 'glut' : 'flut']; Object.assign(s, { x, y, px: x * TS, py: y * TS, geht: 0, dir: 1 }); ZIEH.rest = 0; W.fade = 12; if (satz) Z.melde(satz); }
  const AUTSCH = { '^': ['Zisch! Die Flutlaterne mag kein Feuer.', 'Das war warm. Zurück auf Anfang.'], '~': ['Pfff. Nasse Glut ist nur noch Dampf.', 'Das war nass. Zurück auf Anfang.'], '%': ['Blubb. Der Schlick gibt dich wieder her.', 'Der Schlick hat kurz probiert. Du schmeckst ihm nicht.'], '#': ['Stockdunkel. Du bist im Kreis gelaufen, genau bis zum Anfang.', 'Im Dunkeln hast du jemanden gegrüßt. Es war die Wand am Anfang.'] };

  // Wer ohne laufendes Spiel in einem Raum landet (Neuladen, alter Stand), steht wieder draußen vor dem Tor
  { const alt = ladeKarte; ladeKarte = function (id, ...a) { const r = raumVon(id); if (r && !(G.lauf && G.lauf.raum === id)) { const v = G.TEMPEL[r.tempel].vor; return alt(v.karte, v.x, v.y, 0); } if (!r) G.lauf = null; return alt(id, ...a); }; }

  // ---------- Geschafft ----------
  const alle = (T) => T.raeume.every(r => SP.flags[r.id] && (SP.glutflut || {})[r.id] === (1 << G.lies(r).steine.length) - 1);
  const zaehle = (b) => { let n = 0; for (; b; b >>= 1) n += b & 1; return n; };
  async function geschafft() {
    const l = G.lauf, r = raumVon(l.raum), T = G.TEMPEL[r.tempel], naechst = T.raeume[r.nr + 1], n = G.steine(); l.fertig = 'da'; sage();
    SP.flags[r.id] = 1; SP.glutflut = SP.glutflut || {}; SP.glutflut[r.id] = (SP.glutflut[r.id] || 0) | n; const fund = zaehle(SP.glutflut[r.id]), von = r.L.steine.length; for (const m of [67, 72, 76, 79]) { ton(m, 0.25, 'triangle', 0.07); await pause(7); }
    await sag(r.satz); await sag(fund === von ? 'Alle ' + von + ' Steine aus diesem Raum sind gefunden.' : fund + ' von ' + von + ' Steinen sind gefunden. Der Rest glitzert schadenfroh weiter.');
    if (alle(T) && !SP.flags[T.andenken]) { SP.flags[T.andenken] = 1; gib(T.andenken, 1); ton(84, 0.5, 'triangle', 0.07); await sag('Alle Steine im ' + T.name + '! ' + T.schatz); await sag(ITEMS[T.andenken].name + ' eingesteckt.'); }
    if (G.lauf !== l) return; if (naechst) return hinein({ nr: l.nr, raum: naechst.id, glut: l.glut }); await sag(T.ende); hinaus();
  }

  // ---------- Am Tor ----------
  const tuerBei = (x, y) => W ? G.TEMPEL.find(T => T.tuer.karte === W.karte.id && T.tuer.felder.some(f => f[0] === x && f[1] === y)) : null; G.tuerBei = tuerBei;
  async function amTor(T) {
    if (Z.stand !== 'da') { await sag('Zwei Haken, zwei Laternen. Eine ist warm, die andere tropft. Im Stein steht: ZU ZWEIT. Darunter, kleiner: wirklich.'); return sag('Eine zweite Person findest du im Menü unter Optionen, Zu zweit spielen.'); }
    const n = Z.freund.name; if (Z.freund.karte !== T.tuer.karte) return sag('Eine Laterne für dich, eine für ' + n + '. Dafür müsste ' + n + ' aber hier sein.'); if (bitte) return sag(n + ' überlegt noch.');
    const offen = T.raeume.filter(r => !r.nr || SP.flags[T.raeume[r.nr - 1].id]); let r = offen[0];
    if (offen.length > 1) { const i = await wahl(offen.map(q => q.nr + 1 + '. ' + q.titel + (SP.flags[q.id] ? '  ' + zaehle((SP.glutflut || {})[q.id] || 0) + '/' + G.lies(q).steine.length : '')).concat('Nichts'), { titel: T.name, schild: true, start: offen.length - 1, x: 60, y: 40 }); if (i < 0 || i >= offen.length) return; r = offen[i]; }
    const i = await wahl(['Glut: geht durch Feuer', 'Flut: geht durch Wasser', 'Nichts'], { titel: 'Welche Laterne nimmst du?', schild: true, x: 60, y: 54 }); if (i < 0 || i > 1) return; bitte = { nr: 1 + Math.floor(Math.random() * 1e8), raum: r.id, glut: i === 0, t: jetzt() };
    if (!Z.sende({ a: 'gfb', nr: bitte.nr, r: r.id, g: bitte.glut ? 1 : 0 })) { bitte = null; return sag(n + ' ist gerade kurz weg.'); } Z.melde('Du hältst ' + n + ' die ' + LATERNE[!bitte.glut] + ' hin.');
  }
  async function antworte() {
    const b = gefragt, n = Z.freund.name, T = G.TEMPEL[raumVon(b.raum).tempel]; gefragt = null; const hier = () => Z.stand === 'da' && W.karte.id === T.tuer.karte && Z.freund.karte === T.tuer.karte;
    const ja = hier() && await frage(n + ' nimmt die ' + LATERNE[!b.glut] + ' und hält dir die ' + LATERNE[b.glut] + ' hin. Zusammen in den ' + T.name + '?'); const gilt = ja && hier() && jetzt() - b.t < BITTE - 3000; Z.sende({ a: 'gfa', nr: b.nr, j: gilt ? 1 : 0 }); if (gilt) los = b; else if (ja) await sag('Zu lange überlegt. Die Laterne hängt schon wieder am Haken.');
  }
  // Was man noch nicht weiß, sobald man es braucht: die eigene Laterne, und im ersten Raum mit Lampen das Licht, im ersten mit Farbtoren die Farben
  const unbekannt = () => { const l = G.lauf, f = l.glut ? 'gf_kennt_glut' : 'gf_kennt_flut'; return !SP.flags[f] ? f : raumVon(l.raum).L.lampen.length && !SP.flags.gf_kennt_licht ? 'gf_kennt_licht' : 'FG'.includes((Object.values(raumVon(l.raum).L.tore)[0] || {}).art || '-') && !SP.flags.gf_kennt_farbe ? 'gf_kennt_farbe' : null; };
  async function erklaere() {
    const f = unbekannt(); if (!f) return; SP.flags[f] = 1; if (f === 'gf_kennt_licht') { await sag('Im Dunkeln läufst du im Kreis. Nur wo der Lichtstrahl hinfällt, trägt der Weg.'); return sag('Spiegel drehst du mit A. Wohin das Licht dann fällt, ist meistens das Problem von jemand anderem.'); }
    if (f === 'gf_kennt_farbe') { await sag('Rote Platten gehören der Glut und öffnen alle blauen Tore. Blaue Platten gehören der Flut und öffnen alle roten.'); return sag('Was sich öffnet, schließt dafür das andere. Man hilft hier also immer nur jemand anderem.'); }
    await sag(G.lauf.glut ? 'Mit der Glutlaterne kitzelt Feuer nur. Wasser macht sie aus. Sammle die roten Steine.' : 'Mit der Flutlaterne gehst du durch Wasser wie durch Luft. Feuer mag sie nicht. Sammle die blauen Steine.'); await sag('Steckst du fest, sieh ins Leere und drück A. Dann stehst du wieder am Anfang des Raums.'); }

  // ---------- Im Takt der Welt ----------
  function imRaum() {
    const l = G.lauf, L = raumVon(l.raum).L, F = Z.freund, t = jetzt(); if (!F) return hinaus('Allein geht es hier nicht weiter.'); if (F.karte === l.raum) l.gesehen = true;
    if (!l.fertig && l.gesehen && F.karte && !raumVon(F.karte)) return hinaus(F.name + ' ist hinausgegangen. Allein geht es hier nicht.'); if (!l.gesehen && Z.stand === 'da' && t - l.seit > WARTEN) return hinaus(F.name + ' ist nicht gekommen.');
    const wo = felder(); for (const p of L.platten) if ('yz'.includes(p.art) && wo.includes(p.x + ',' + p.y)) l.sand[p.art] = t + SANDZEIT;
    let auf = ''; for (const q in L.tore) auf += G.tor(L.tore[q]) ? 1 : 0; if (l.auf !== undefined && auf !== l.auf) ton(auf > l.auf ? 55 : 48, 0.14, 'triangle', 0.08); l.auf = auf; sage(); if (!ruhig()) return;
    const w = Z.woIst(), z = (a, q) => a.x === q[0] && a.y === q[1]; if (l.fertig === 'gleich' || (!l.fertig && Z.stand === 'da' && w.karte === l.raum && z(W.s, L.ziel[l.glut ? 'glut' : 'flut']) && z(w, L.ziel[l.glut ? 'flut' : 'glut']))) { l.fertig = 'da'; return void ereignis(geschafft); } if (!l.fertig && unbekannt()) ereignis(erklaere);
  }
  { const alt = weltSchritt; weltSchritt = function () { alt(); if (!W || W.wechsel) return; if (drin()) return imRaum(); if (Z.stand !== 'da') { bitte = gefragt = los = null; return; } if (bitte && jetzt() - bitte.t > BITTE) { bitte = null; Z.melde(Z.freund.name + ' hat die Laterne nicht genommen.'); } if (!ruhig()) return; if (los) hinein(los); else if (gefragt) ereignis(antworte); }; }
  { const alt = frei; frei = function (x, y) { return drin() ? alt(x, y) && traegt(x, y) !== false : !tuerBei(x, y) && alt(x, y); }; }
  { const alt = angekommen; angekommen = function () {
    if (!drin()) return alt(); const l = G.lauf, L = raumVon(l.raum).L, s = W.s, p = s.x + ',' + s.y; if (traegt(s.x, s.y) === 'falsch') { const A = AUTSCH[L.becken[p] || raumVon(l.raum).plan[s.y][s.x]] || AUTSCH['%']; ton(44, 0.3, 'sawtooth', 0.05); return anfang(A[zufall(A.length)]); }
    const t = G.tritt(L, p, l.glut); if (t && t !== farbe()) { l.mein.c = Math.max(l.mein.c, l.sein.c) + 1; ton(l.glut ? 64 : 71, 0.16, 'triangle', 0.08); }
    const i = L.steine.findIndex(q => q.x === s.x && q.y === s.y); if (i >= 0 && L.steine[i].glut === l.glut && !(l.mein.s >> i & 1)) { l.mein.s |= 1 << i; ton(l.glut ? 79 : 84, 0.2, 'triangle', 0.07); Z.melde('Stein ' + zaehle(G.steine()) + ' von ' + L.steine.length); } return alt(); }; }
  { const alt = ansprechen; ansprechen = function () {
    const s = W.s, x = s.x + DX[s.dir], y = s.y + DY[s.dir], T = tuerBei(x, y); if (T) return void ereignis(() => amTor(T)); if (!drin()) return alt(); const l = G.lauf, i = raumVon(l.raum).L.hebel.findIndex(h => h.x === x && h.y === y); if (i >= 0) { l.mein.h[i]++; ton(52, 0.12, 'square', 0.05); return; }
    const w = Z.woIst(); if (w && w.karte === l.raum && ((w.x === x && w.y === y) || (w.x === s.x && w.y === s.y))) return alt(); return void ereignis(async () => { if (await frage('Zurück an den Anfang des Raums? Die Steine behältst du.') && G.lauf === l) anfang(); }); }; }

  // ---------- Andenken ----------
  ITEMS.gf_docht = { name: 'Nassdocht', fach: 'besonderes', preis: 0, text: 'Brennt auch unter Wasser. Aus allen Steinen im Wurzeltempel.' };
  ITEMS.gf_prisma = { name: 'Streuglas', fach: 'besonderes', preis: 0, text: 'Zerlegt Licht in Farben. Aus allen Steinen im Lichttempel.' };
  ITEMS.gf_knopf = { name: 'Wendeknopf', fach: 'besonderes', preis: 0, text: 'Vorn rot, hinten blau. Aus allen Steinen im Farbentempel.' }; DING_MALER.gf_knopf = DING_MALER.flutperle;
  DING_MALER.gf_docht = DING_MALER.glutkern; DING_MALER.gf_prisma = DING_MALER.lichtsplitter;
  G.probe = { hinein, hinaus, amTor, antworte, offen: () => ({ bitte, gefragt, los }) };      // nur für die Prüfungen
}
