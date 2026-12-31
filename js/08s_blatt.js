'use strict';
// ===================================================================
// NACHHALL  -  Zeile, Blatt und Geben: alles, was einen Gegenstand zeigt. Auch Kampf, Laden, Truhe und Kreaturseite holen es sich hier
// Wie man eine Seite oder einen Gegenstand einträgt, steht in docs/menue.md.
// Schnittstelle und Malhilfen stehen am Kopf von js/08s_grund.js.
// ===================================================================
// ZEIGEN (steht fest, darauf bauen Kampf und Laden)
//   LG.dingZeile(x, y, w, h, id, o)    eine Zeile der Liste. o: { an, tu, rechts, schild, blass, unter, farbe, art, kennung }
//        rechts      sonst 'x3' aus dem Beutel, '' für nichts          unter, farbe  zweite Zeile, sonst die Wirkung oder grün „Passt zu Teichkeim“
//        kennung     Name der Tippfläche, sonst 'ding:' + id
//   LG.dingHoch(w, id, o)              so hoch muss die Zeile sein (54 oder 70). Nie abschneiden: erst fragen, dann malen
//   LG.dingListe(w, L, o)              ganze Liste ab 0, L: Kennungen, dazwischen { t: 'Beeren' } als Überschrift. o(id) gibt das o der Zeile. Gibt die Höhe zurück
//   LG.dingBlatt(x, y, w, h, id, o)    das Pergament dazu: Bild, Name, Wirkung, für wen, wo, Witz, unten der Knopf. Wird es eng, fällt zuerst der Witz weg
//        knopf       [Wort oder Liste von Fassungen, die längste zuerst, tu, { matt, unter }]    oder knoepfe: mehrere davon nebeneinander. matt: geht gerade nicht, tu sagt dann, warum
//        geben       true: Knöpfe, Teamleiste und Antippen macht das Blatt selbst (Beutel)
//        team        (k) => ...   Leiste mit dem Team, wem es hilft (Vorschau am Balken). Ohne: keine Leiste
//        zusatz      [[Text, Farbe], ...] gleich unter der Wirkung (Preis, Besitz)       rechts   oben rechts, sonst 'x3'
//        leer        Satz, wenn id fehlt                                                 wo, witz '' lässt die Zeile weg, ein Text ersetzt sie
//   LG.blattHoch(w, id, o)             so hoch wäre das Blatt mit allem
// GEBEN (im Menü, nicht im Kampf)
//   LG.wofuer(id)                      'eine', 'alle', 'stein', 'duft', 'falter', 'nutz', 'siegel' oder ''        'nutz': ITEMS[id].nutz = { wort, geht(), tu() }, etwas zum Benutzen, das man behält. geht: '' oder warum nicht. tu gibt den Satz danach zurück
//   LG.hilft(id, k)                    '' wenn es hilft, sonst der Satz, warum nicht      LG.werWill(id)   Kreaturen im Team, denen es hilft
//   LG.einmal(tu)                      für Knöpfe, die etwas verbrauchen: wirkt je Malen nur einmal, auch wenn zwei Tipps im selben Bild kommen
//   LG.rasthausWeg()                   { wort, tu } für den Knopf, wenn keine Medizin mehr da ist: setzt den Weg zum nächsten bekannten Rasthaus, sonst nach Hause
//   LG.zuwachs(id, k)                  so viele KP kommen dazu, für { dazu } am Balken
//   LG.gib(id, k)                      gibt es, mit Meldung. false: ging nicht, der Grund steht schon da
//   LG.waermen(i, id)                  legt etwas Warmes neben das Ei i
//   LG.heilPlan(L)                     [{ k, ids, dazu }] kleinstes Mittel, das reicht. Ohne L: alle Verletzten
// TASTEN  LG.sprung(da, knopf)  Enter auf dem schon Gewählten geht zum Knopf      LG.zurListe(kennung)  für zurueck(o): B geht von dort erst zur Liste
// SEITEN  'wem' { id, ei }  wer bekommt es        'duft' { id }  Duftkuchen auspacken?        'heilen' { k }  Vorschlag für alle, mit k nur für eine        Ein Tipp auf eine Zeile öffnet 'womit' { k } (js/08s_team.js)
{
const { S, B, F } = LG, zahl = (id) => SP.beutel[id] || 0, istStein = (id) => LG.fach(id) === 'entwicklung', essen = (it) => it.koch || it.roh, hoch = (g, z) => Math.round(LG.g(g) * (z || 1.3));
const eng = (t, w, g, min) => { g = LG.g(g); while (g > LG.g(min || 13) && B(t, g) > w) g = Math.max(LG.g(min || 13), g - .5); return g; }, passend = (w, g, ...T) => T.find(t => B(t, g) <= w) || T[T.length - 1], und = (L) => L.length < 2 ? L.join('') : L.slice(0, -1).join(', ') + ' und ' + L[L.length - 1];

LG.einmal = (tu) => { let schon = false; return () => { if (schon) return; schon = true; tu(); }; };
LG.sprung = (da, knopf) => { if (da && KS.Z.tasten) KS.setzeFokus(knopf || 'knopf:blatt'); }; LG.zurListe = (id) => { if (!KS.Z.tasten || !/^(knopf:(blatt|insteam|ansehen)|menge:|krea:|gib:|passt:)/.test(KS.stand().fokus || '')) return false; KS.setzeFokus(id); return true; };
const { einmal } = LG, anWen = (k) => ['An ' + wesenName(k) + ' geben', wesenName(k) + ' geben'];
// ---------- Wem hilft es ----------
LG.wofuer = (id) => { const it = ITEMS[id], q = essen(it); return istStein(id) ? 'stein' : it.nutz ? 'nutz' : q ? q.duft ? 'duft' : q.team ? 'alle' : 'eine' : it.heil || it.klar || it.weck ? 'eine' : id === 'sg_glas' ? 'falter' : it.bind ? 'siegel' : ''; };
LG.hilft = (id, k) => istStein(id) ? fundPasst(id, k) ? '' : wesenName(k) + ' schnuppert daran und niest. Hier passt es nicht.' : hilftNicht(ITEMS[id], k);
LG.werWill = (id) => ['eine', 'alle', 'stein'].includes(LG.wofuer(id)) ? SP.team.filter(k => LG.wofuer(id) === 'alle' ? k.kp > 0 && !LG.hilft(id, k) : !LG.hilft(id, k)) : [];
LG.zuwachs = (id, k) => { const it = ITEMS[id], q = essen(it) || it, m = maxKP(k); return q.weck ? k.kp > 0 ? 0 : Math.max(1, Math.floor(m / 2)) : q.heil && k.kp > 0 ? Math.min(m - k.kp, q.heil) : 0; };
const warm = (id) => typeof eier !== 'undefined' && eier && eierZahl() ? eier.WARM[id] || 0 : 0;

// ---------- Geben. Was es bewirkt, steht in 06b_menue.js, 08l_beete.js und 08o_schonung.js ----------
const riecht = () => { const b = BEET.stand(); return b.duft > b.uhr; }, NOCH_DUFT = 'Es riecht noch vom letzten Kuchen. Der nächste kann warten.';
const froh = () => ton(76, .2, 'triangle', .07);
function fertigGegeben(id, satz) { if (LG.stand().seite === 'wem' && !(LG.wofuer(id) !== 'alle' && zahl(id) && LG.werWill(id).length)) LG.zurueck(); LG.sage(satz, 'gut'); return true; }
LG.gib = (id, k) => {
  const it = ITEMS[id], art = LG.wofuer(id), q = essen(it), nein = (t) => { LG.sage(t, 'rot'); return false; }; if (!zahl(id)) return nein('Davon ist nichts mehr im Beutel.');
  if (art === 'nutz') { const g = it.nutz.geht(); if (g) return nein(g); LG.sage(it.nutz.tu(), 'gut'); return true; }
  if (art === 'duft') { const b = BEET.stand(); if (riecht()) return nein(NOCH_DUFT); gib(id, -1); b.duft = b.uhr + q.duft; if (W.karte.wesen) { W.wesen = []; for (let i = 0; i < W.karte.wesen.zahl; i++) setzeWesen(); } ton(72, .4, 'sine', .08); ton(79, .5, 'sine', .06); LG.sage('Du hebst nur das Tuch an. Irgendwo weit weg im Gras hebt jemand Seltenes die Nase.', 'gut'); return true; }
  if (art === 'falter') { if (W.karte.innen) return nein('Lieber draußen. Drinnen setzen sie sich auf die Lampe und kommen nie wieder herunter.'); LG.aussen(async () => { await sag('Du schraubst den Deckel ab. Es kommt mehr heraus, als hineinpasst.'); schonung.falterLos(); return 'zu'; }); return true; }
  if (!SP.team.length) return nein(q ? 'Du hast noch niemanden dabei, der mitessen könnte.' : 'Du hast noch keine Kreatur dabei.');
  if (art === 'alle') { const g = LG.hilft(id, SP.team[0]); if (g) return nein(g); wendeAn(it); gib(id, -1); ton(72, .2, 'triangle', .07); ton(76, .3, 'triangle', .07); return fertigGegeben(id, 'Kurz ist es ganz still. Dann kratzen alle ihren Napf aus.'); }
  const g = LG.hilft(id, k); if (g) return nein(g);
  if (art === 'stein') { LG.aussen(async () => { await sag(wesenName(k) + ' starrt auf: ' + it.name + '. Gleich passiert etwas.'); if (await entwickle(k)) gib(id, -1); }); return true; }
  wendeAn(it, k); gib(id, -1); if (!q || !q.lieb) k.vertraut = Math.min(255, k.vertraut + 1); froh(); const n = wesenName(k);
  return fertigGegeben(id, n + (!q ? ' geht es besser.' : q.weck ? ' riecht daran und steht wieder.' : q.lieb ? ' kaut sehr lange und sieht dich dabei an.' : it.roh ? ' schmatzt. Schon besser.' : ' leckt den Löffel ab.'));
};
LG.waermen = (i, id) => {
  const e = eier.stand().korb[i], n = warm(id); if (!e || !n || !zahl(id)) return false; if (e.warm > 0) { LG.sage('Das letzte Gericht hält noch ' + e.warm + ' Schritte. Zu heiß mag es niemand.', 'rot'); return false; }
  gib(id, -1); e.warm = n; ton(60, .4, 'triangle', .06); ton(67, .5, 'sine', .06); if (LG.stand().seite === 'wem') LG.zurueck(); LG.sage(ITEMS[id].name + ' kommt neben das Ei, gut eingewickelt. Die nächsten ' + n + ' Schritte zählen doppelt.', 'gut'); return true;
};
// Was der Knopf unten sagt und tut
function knoepfe(id) {
  const art = LG.wofuer(id), L = LG.werWill(id), R = []; if (!zahl(id)) return R; const matt = (t, warum) => R.push([t, () => LG.sage(warum, 'rot'), { matt: true }]);
  if (art === 'nutz') { const { wort, geht } = ITEMS[id].nutz, g = geht(); if (g) matt(wort, g); else R.push([wort, einmal(() => LG.gib(id))]); }
  else if (art === 'duft') R.push(['Auspacken', () => riecht() ? LG.sage(NOCH_DUFT, 'rot') : LG.auf('duft', { id })]); else if (art === 'falter') R.push(['Glas öffnen', einmal(() => LG.gib(id))]);
  else if (art === 'alle') { if (L.length) R.push(['Allen geben', einmal(() => LG.gib(id))]); else matt('Gerade nicht nötig', SP.team.length ? LG.hilft(id, SP.team[0]) : 'Du hast noch niemanden dabei, der mitessen könnte.'); }
  else if (art === 'eine' || art === 'stein') {
    if (L.length === 1) R.push([anWen(L[0]), einmal(() => LG.gib(id, L[0]))]); else if (L.length) R.push(['Wem geben?', () => LG.auf('wem', { id })]);
    else if (art === 'stein') { const e = (LG.text(id).passt || []).find(e => e.gehege || e.spaeter); matt('Gerade passt er zu niemandem', !e ? 'In deinem Team ist niemand, der auf diesen Stein wartet.' : e.gehege ? e.name + ' wartet im Gehege. Erst ins Team, dann der Stein.' : e.spaeter + ' muss erst wachsen. Danach passt der Stein.'); }
    else matt('Gerade nicht nötig', !SP.team.length ? 'Du hast noch keine Kreatur dabei.' : SP.team.length === 1 ? LG.hilft(id, SP.team[0]) : 'Gerade braucht das niemand in deinem Team.'); }
  if (warm(id)) R.push(['Ei wärmen', einmal(() => eierZahl() === 1 ? LG.waermen(0, id) : LG.auf('wem', { id, ei: true }))]);
  return R;
}

// ---------- Die Zeile ----------
const unterZeile = (id, o) => {
  if (o.unter !== undefined) return [o.unter, o.farbe || F.braun]; const T = LG.text(id); if (!istStein(id)) return [T.wirkt, F.braun]; const P = T.passt || [], mein = P.filter(e => e.team); if (mein.length) return ['Passt zu ' + und(mein.map(e => e.name)), F.gruen];
  const da = P.filter(e => e.kennt).map(e => e.name), n = P.length - da.length; return [da.length ? 'Für ' + und(da.concat(Array(n).fill('? ? ?'))) : 'Für jemanden, den du noch nicht kennst', F.braun]; };
const zeilenMass = (w, id, o) => { const g = 42, a = g + 15, [t, c] = unterZeile(id, o); return { g, a, c, U: t ? LG.zeilen(t, w - a - 10, 13.5) : [] }; };
LG.dingHoch = (w, id, o) => { const n = zeilenMass(w, id, o || {}).U.length; return Math.max(54, 29 + n * hoch(13.5, 1.22) + 8); };
LG.dingZeile = (x, y, w, h, id, o) => {
  o = o || {}; const M = zeilenMass(w, id, o), zh = hoch(13.5, 1.22), r0 = o.rechts !== undefined ? o.rechts : 'x' + zahl(id); let r = x + w - 10; LG.kasten(x, y, w, h, o.an ? 'gold' : o.art || (o.blass ? 'blass' : '')); X.save(); if (o.blass) X.globalAlpha = .45; LG.ding(id, x + 7, y + h / 2 - M.g / 2, M.g); X.restore();
  let q = y + (h - (M.U.length ? 20 + M.U.length * zh : 14)) / 2 + 15; if (r0 !== '') { S(r, q, r0, { a: 'right', g: 15, c: o.blass ? F.braun : F.tinte }); r -= B(r0, 15) + 8; } if (o.schild) r -= LG.schild(r, q - 17, o.schild[0], o.schild[1], 'right') + 6;
  S(x + M.a, q, ITEMS[id].name, { g: eng(ITEMS[id].name, r - x - M.a, 17), fett: true, c: o.blass ? F.braun : F.tinte }); q += 2; for (const z of M.U) S(x + M.a, q += zh, z, { g: 13.5, c: o.blass && M.c !== F.gruen ? '#94744e' : M.c }); if (o.tu) LG.tippe(x, y, w, h, o.tu, o.kennung || 'ding:' + id);
};
LG.dingListe = (w, L, o) => { let y = 0; for (const id of L) { if (id.t) { y = LG.abschnitt(0, y, w, id.t) + 6; continue; } const p = o ? o(id) || {} : {}, h = LG.dingHoch(w, id, p); LG.dingZeile(0, y, w, h, id, p); y += h + 6; } return Math.max(0, y - 2); };

// ---------- Das Blatt. Aus Stücken: { h, min, max, rang, male(y, h) }. Rang 0 bleibt immer, der höchste fällt zuerst weg ----------
const X = KS.X, RAND = 14;
const pfeilchen = (x, y) => { const u = 1.5; X.fillStyle = '#a8602c'; for (let i = 0; i < 5; i++) X.fillRect(x + i * u - 4, y - (5 - i) * u, u, (5 - i) * 2 * u); };
function karteVon(e, x, y, w, h, tu) {               // eine passende Kreatur: vorher, Pfeil, nachher
  const zu = WESEN[e.nr].evo.zu, kennt = e.zu !== '? ? ?', g = LG.g(13), zh = hoch(13, 1.25), lang = h >= 60 + 3 * zh && w > 100, fuss = zh + 5, ph = h - fuss - zh - (lang ? zh : 0) - 11, m = x + w / 2, b = (w - 30) / 2, u = y + 6 + ph; LG.kasten(x, y, w, h, e.team ? 'gruen' : e.kennt ? '' : 'blass');
  LG.wesen(e.nr, x + 6 + b / 2, u, b, ph, { art: e.kennt ? '' : 'riss' }); LG.wesen(zu, x + w - 6 - b / 2, u, b, ph, { art: kennt ? '' : 'riss' }); pfeilchen(m, u - ph / 2); let q = u + zh; const gn = eng(e.name, w - 8, 15); S(m, q, e.name, { a: 'center', g: gn, fett: true }); if (lang) S(m, q += zh, passend(w - 6, g, 'wird zu ' + e.zu, 'zu ' + e.zu, e.zu), { a: 'center', g, c: F.braun });
  const t = passend(w - 8, g, ...(e.team ? ['in deinem Team', 'im Team'] : e.gehege ? ['wartet im Gehege', 'im Gehege'] : e.spaeter ? ['wird aus ' + e.spaeter, 'aus ' + e.spaeter, 'später'] : e.kennt ? ['nicht bei dir'] : ['noch nie gesehen', 'nie gesehen', 'unbekannt']));
  if (e.team) { KS.re(x + 1, y + h - fuss - 1, w - 2, fuss, '#3f9444'); S(m, y + h - fuss * .32 - 1, t, { a: 'center', g, c: '#fffdf0', fett: true }); } else S(m, y + h - fuss * .32 - 2, t, { a: 'center', g, c: e.spaeter || e.gehege ? F.kopf : F.braun }); if (tu) LG.tippe(x, y, w, h, tu, 'passt:' + e.nr);
}
function teamLeiste(id, x, y, w, h, tu) {            // das Team im Kleinen: grün wem es hilft, blass wem nicht
  const alle = LG.wofuer(id) === 'alle', L = LG.werWill(id), n = Math.max(SP.team.length, 5), b = Math.min(84, (w - (n - 1) * 5) / n); SP.team.forEach((k, i) => { const a = x + i * (b + 5), ja = L.includes(k), z = LG.zuwachs(id, k); LG.kasten(a, y, b, h, ja ? 'gruen' : 'blass'); LG.wesen(k, a + b / 2, y + h - 15, b - 8, h - 20, { art: k.kp > 0 ? '' : 'skizze', blass: !ja }); X.save(); if (!ja) X.globalAlpha = .5; LG.balken(a + 5, y + h - 12, b - 10, 8, k.kp / maxKP(k), { dazu: ja ? z / maxKP(k) : 0 }); X.restore(); if (tu) LG.tippe(a, y, b, h, einmal(() => alle ? LG.gib(id) : tu(k)), 'gib:' + i); }); }
function stuecke(w, id, o) {
  const T = LG.text(id), L = [], it = ITEMS[id], art = LG.wofuer(id), dazu = o.rechts !== undefined ? o.rechts : zahl(id) ? 'x' + zahl(id) : '', text = (t, g, c, rang, luft) => { if (!t) return; const Z = LG.zeilen(t, w, g), zh = hoch(g); L.push({ h: Z.length * zh + (luft || 4), rang, male: (y) => Z.forEach((z, i) => S(0, y + (i + 1) * zh - zh * .24, z, { g, c })) }); };
  const kopf = (bild) => { const a = bild + 12, Z = LG.zeilen(T.wirkt, w - a, 16), zh = hoch(16), h = Math.max(bild, 25 + Z.length * zh) + 7; return { h, rang: 0, male(y) { KS.re(0, y, bild, bild, '#b08850'); KS.re(1, y + 1, bild - 2, bild - 2, '#f6e4b8'); LG.ding(id, 4, y + 4, bild - 8); let r = w; if (dazu) { S(r, y + 19, dazu, { a: 'right', g: 15, c: F.braun }); r -= B(dazu, 15) + 8; } S(a, y + 19, it.name, { g: eng(it.name, r - a, 21, 15), fett: true }); Z.forEach((z, i) => S(a, y + 25 + (i + 1) * zh - 5, z, { g: 16, c: '#7a3a1c', fett: true })); } }; };
  L.push(kopf(w > 320 ? 60 : 52)); for (const [t, c] of o.zusatz || []) text(t, 15, c || F.tinte, 0, 2);
  const P = T.passt || [], stein = istStein(id); if (P.length && (stein || P.some(e => e.team || e.gehege))) { const V = P.slice(0, 3), n = Math.max(V.length, 2), b = Math.min(230, (w - (n - 1) * 7) / n), geht = o.geben && zahl(id), mein = SP.team.find(k => WESEN[k.nr].evo && P.some(e => e.nr === k.nr && e.team)), kopf = stein ? mein ? 'Passt zu, grün ist in deinem Team' : 'Passt zu' : 'Wächst, wenn es dir vertraut'; const th = hoch(14);
    L.push({ h: th + 118, min: th + 82, max: th + 5 + Math.round(Math.max(77, (b - 30) / 2 + 77)), rang: stein ? 0 : 6, male(y, h) { S(0, y + th * .72, passend(w, 14, kopf, 'Passt zu'), { g: 14, c: F.kopf }); V.forEach((e, i) => karteVon(e, i * (b + 7), y + th, b, h - th - 5, geht && e.team ? einmal(() => { const M = SP.team.filter(k => k.nr === e.nr); if (M.length > 1) LG.auf('wem', { id }); else LG.gib(id, M[0]); }) : null)); } }); }
  const team = o.team || (o.geben && zahl(id) && (art === 'eine' || art === 'alle') ? (k) => LG.gib(id, k) : null); if (team && SP.team.length && !stein) L.push({ h: 68, min: 60, max: 84, rang: 3, male: (y, h) => teamLeiste(id, 0, y, w, h - 6, team) });
  text(o.wo !== undefined ? o.wo : o.geben && stein ? 'Der Stein ist danach weg.' : T.wo, 15, F.tinte, 4); text(o.witz !== undefined ? o.witz : T.witz, 14, F.braun, 5); return L;
}
const kn = (id, o) => id ? o.knoepfe || (o.knopf ? [o.knopf] : o.geben ? knoepfe(id) : []) : [], KN = 48;
LG.blattHoch = (w, id, o) => { o = o || {}; return id ? Math.ceil(stuecke(w - RAND * 2, id, o).reduce((s, q) => s + q.h, 0) + 24 + (kn(id, o).length ? KN + 4 : 0) + 4) : 120; };
LG.dingBlatt = (x, y, w, h, id, o) => {
  o = o || {}; LG.pergament(x, y, w, h); if (!id) { const Z = LG.zeilen(o.leer || 'Hier ist noch nichts.', w - 48, 16), zh = hoch(16); Z.forEach((z, i) => S(x + w / 2, y + h / 2 + (i + .7 - Z.length / 2) * zh, z, { a: 'center', g: 16, c: F.braun })); return; }
  const b = w - RAND * 2, K = kn(id, o), platz = h - 24 - (K.length ? KN + 4 : 0); let L = stuecke(b, id, o); const summe = (n) => L.reduce((s, q) => s + (q[n] || q.h), 0); while (summe('min') > platz && L.some(q => q.rang)) { const r = Math.max(...L.map(q => q.rang)); L = L.filter(q => q.rang !== r); }
  let mehr = platz - summe('h'); X.save(); X.translate(x + RAND, y); let q = 13; for (const s of L) { let v = s.h; if (s.min) { const d = Math.max(s.min - s.h, Math.min((s.max || s.h) - s.h, mehr)); v += d; mehr -= d; } s.male(q, v); q += v; } X.restore();
  K.forEach(([t, tu, p], i) => { p = p || {}; const n = K.length, g = 8, B0 = n === 2 ? [Math.round((b - g) * .58), 0] : null, bw = B0 ? i ? b - g - B0[0] : B0[0] : (b - (n - 1) * g) / n, a = B0 ? i ? B0[0] + g : 0 : i * (bw + g); LG.knopf(x + RAND + a, y + h - KN - 11, bw, KN, Array.isArray(t) ? passend(bw - 14, LG.g(15), ...t) : t, { gold: !i && !p.matt, matt: p.matt, unter: p.unter, tu, id: 'knopf:blatt' + (i ? i + 1 : '') }); });
};

// Name, Level, Balken mit Vorschau, KP. Der Zustand steht neben den KP, sonst neben dem Namen, sonst statt der KP. Nichts wird gekürzt
function kreaTeil(k, a, r, y, dazu, blass) {
  const m = maxKP(k), z = LG.zustand(k), n = wesenName(k), kp = k.kp + (dazu ? ' + ' + dazu : '') + ' von ' + m, zb = z ? B(z, 13.5) + 22 : 0, wo = !z ? 0 : B(kp, 14) + zb <= r - a ? 1 : B(n, 14) + zb <= r - a ? 2 : 3, c = blass ? F.braun : F.tinte, g = eng(n, r - a - (wo === 2 ? zb : 0), 17);
  S(a, y + 17, n, { g, fett: true, c }); const lv = 'Lv ' + k.lv; if (B(n, g) + 8 + B(lv, 13) + (wo === 2 ? zb : 0) <= r - a) S(a + B(n, g) + 8, y + 17, lv, { g: 13, c: F.braun }); X.save(); if (blass) X.globalAlpha = .6; LG.balken(a, y + 24, r - a, 11, k.kp / m, { dazu: dazu / m }); X.restore(); if (wo < 3) S(a, y + 53, kp, { g: 14, c }); if (wo) LG.schild(wo === 3 ? a : r, wo === 2 ? y : y + 39, z, 'rot', wo === 3 ? 'left' : 'right');
}
// ---------- Seite: wer bekommt es ----------
const ZH = 68, spalten = (w) => w >= 560 ? 2 : 1, raster = (w, zh) => { const n = spalten(w), b = (w - (n - 1) * 8) / n; return { b, n, x: (i) => (i % n) * (b + 8), y: (i) => Math.floor(i / n) * zh }; }, reihen = (w, n) => Math.ceil(n / spalten(w)); LG.seite('wem', { ueber: true, titel: (o) => o.ei ? 'Welches Ei?' : passend(300, 20, ITEMS[o.id].name + ' für wen?', 'Für wen?'), gilt: (o) => zahl(o.id) > 0, fokus: (o) => 'krea:' + Math.max(0, SP.team.indexOf(LG.werWill(o.id)[0])),
  hoehe: (w, o) => reihen(w, (o.ei ? 0 : SP.team.length) + (warm(o.id) ? eierZahl() : 0)) * ZH - 6,
  male(w, h, o) {
    const R = raster(w, ZH); let j = 0; if (!o.ei) SP.team.forEach((k, i) => { const ja = !LG.hilft(o.id, k), z = ja ? LG.zuwachs(o.id, k) : 0; const x = R.x(j), y = R.y(j), h = ZH - 6, wort = ja ? z ? '+' + z : istStein(o.id) ? 'passt' : 'hilft' : ''; LG.kasten(x, y, R.b, h, ja ? 'gruen' : 'blass'); LG.wesen(k, x + 34, y + h - 6, 54, h - 12, { art: k.kp > 0 ? '' : 'skizze', blass: !ja }); if (wort) LG.schild(x + R.b - 8, y + h / 2 - 11, wort, 'gruen', 'right'); kreaTeil(k, x + 66, x + R.b - (wort ? B(wort, 13.5) + 32 : 10), y + 2, z, !ja); LG.tippe(x, y, R.b, h, einmal(() => LG.gib(o.id, k)), 'krea:' + i); j++; });
    if (warm(o.id)) eier.stand().korb.forEach((e, i) => { LG.zeile(R.x(j), R.y(j), R.b, ZH - 6, { art: e.warm > 0 ? '' : 'gruen', blass: e.warm > 0, bild: (a, b, g) => LG.bild(eier.eiBild(e.k.nr, false, { glanz: e.k.glanz }), a, b, g), t: 'Ei', unter: e.warm > 0 ? 'Noch ' + e.warm + ' Schritte warm' : 'Hält ' + warm(o.id) + ' Schritte warm', tu: einmal(() => LG.waermen(i, o.id)), id: 'ei:' + i }); j++; }); LG.inhalt(reihen(w, j) * ZH - 6); } });

// ---------- Seite: Duftkuchen auspacken? Er ist danach weg, darum die Frage ----------
const duftSatz = (id) => LG.text(id).wirkt + ' Danach ist der Kuchen weg.', duftHier = () => W.karte.wesen ? '' : W.karte.innen ? 'Hier drinnen riecht ihn niemand. Draußen im Gras lohnt es sich mehr.' : 'Hier lebt nichts Wildes. Im Gras lohnt es sich mehr.';
LG.seite('duft', { ueber: true, titel: 'Den Duftkuchen auspacken?', gilt: (o) => zahl(o.id) > 0, hoehe: (w, o) => { const h = (t) => t ? LG.zeilen(t, w - 80, 16).length * Math.round(LG.g(16) * 1.3) + 4 : 0; return Math.max(72, h(duftSatz(o.id)) + h(duftHier())) + 10 + 108; }, fokus: () => 'knopf:nein', male(w, h, o) {
  LG.ding(o.id, 4, 4, 60); let y = LG.absatz(76, 0, w - 80, duftSatz(o.id), { g: 16 }) + 4; if (duftHier()) y = LG.absatz(76, y, w - 80, duftHier(), { g: 16, c: F.rot }) + 4; y = Math.max(y, 72) + 10; LG.knopf(0, y, w, 50, 'Ja, auspacken', { id: 'knopf:ja', tu: einmal(() => { LG.zurueck(); LG.gib(o.id); }) }); LG.knopf(0, y + 58, w, 50, 'Nein, noch nicht', { gold: true, tu: LG.zurueck, id: 'knopf:nein' }); LG.inhalt(y + 108); } });

// ---------- Nichts mehr dabei: der Weg zum nächsten Rasthaus, das man kennt. Vor dem ersten heilt Mama ----------
let RAST = null; const rastOrte = () => RAST = RAST || [...new Set(Object.keys(KARTEN).filter(id => (KARTEN[id].figuren || []).some(f => f.fn === 'rasthaus')).map(ortAussen).filter(Boolean))];
LG.rasthausWeg = () => {
  const L = rastOrte().filter(warIn), da = L.map(id => [KS.weite(id), id]).sort((a, b) => a[0] - b[0])[0], heim = !da, [n, ort] = da || [KS.weite('wurzelheim'), 'wurzelheim'], name = KARTEN[ort].titel;
  return { wort: heim ? ['Weg nach Hause'] : ['Weg zum nächsten Rasthaus', 'Weg zum Rasthaus'], tu: () => {
    if (!n) { LG.zurueck(); return LG.sage(heim ? 'Du bist gleich da. Bei Mama wird jeder wieder gesund.' : 'Das Rasthaus ist gleich hier in ' + name + '. Dort wird jeder wieder gesund.', 'gut'); }
    if (n > 98) return LG.sage(heim ? 'Zuhause bei Mama wird jeder wieder gesund.' : 'Im Rasthaus wird jeder wieder gesund. Der Krämer hat Medizin.', 'rot');
    SP.wegziel = ort; KS.vergiss(); ton(79, .15, 'square', .05); LG.zurueck(); LG.sage(heim ? 'Zuhause bei Mama wird jeder wieder gesund. Draußen zeigt dir ein roter Pfeil den Weg.' : 'Draußen zeigt dir ein roter Pfeil den Weg zum Rasthaus in ' + name + '.', 'gut'); } };
};

// ---------- Heilen: das kleinste Mittel, das reicht. Erst Medizin, dann rohe Beeren und einfache Gerichte ----------
const medizin = () => Object.keys(ITEMS).filter(id => zahl(id) && LG.wofuer(id) === 'eine' && !(essen(ITEMS[id]) || {}).lieb);
LG.heilPlan = (T) => {
  const da = {}, M = medizin(), wirkt = (id) => essen(ITEMS[id]) || ITEMS[id], echt = (id) => ITEMS[id].fach === 'heilung'; for (const id of M) da[id] = zahl(id);
  return (T || SP.team).filter(k => k.kp < maxKP(k) || k.zustand).map(k => {
    const ids = [], f = maxKP(k) - k.kp, nimm = (id) => { if (id) { da[id]--; ids.push(id); } return !!id; }, frei = (geht) => { const L = M.filter(id => da[id] > 0 && geht(wirkt(id), id)); return L.some(echt) ? L.filter(echt) : L; }; let dazu = 0;
    if (k.kp <= 0) { const id = frei(q => q.weck)[0]; if (nimm(id)) dazu = LG.zuwachs(id, k); return { k, ids, dazu }; }
    if (f > 0) { const L = frei(q => q.heil).sort((a, b) => wirkt(a).heil - wirkt(b).heil || (wirkt(a).klar ? 1 : 0) - (wirkt(b).klar ? 1 : 0)), id = L.find(i => wirkt(i).heil >= f) || L[L.length - 1]; if (nimm(id)) dazu = LG.zuwachs(id, k); }
    if (k.zustand && !ids.some(id => wirkt(id).klar)) nimm(frei((q, id) => q.klar && !q.heil && (q.klar === true || q.klar === 1 || q.klar.includes(k.zustand.art))).sort((a, b) => (Array.isArray(wirkt(b).klar) ? 1 : 0) - (Array.isArray(wirkt(a).klar) ? 1 : 0))[0]);
    return { k, ids, dazu }; }); };
const planFuer = (o) => LG.heilPlan(o.k ? [o.k] : null), PH = 80;
function planZeile(x, w, y, p) {
  const { k, ids, dazu } = p, h = PH - 6, rb = 98, rx = w - rb - 6; X.save(); X.translate(x, 0); LG.kasten(0, y, w, h, ids.length ? 'gruen' : 'rot'); LG.wesen(k, 35, y + h - 8, 56, h - 16, { art: k.kp > 0 ? '' : 'skizze' }); kreaTeil(k, 68, rx - 10, y + 3, dazu);
  KS.re(rx, y + 6, rb, h - 12, 'rgba(110,70,36,.45)'); KS.re(rx + 1, y + 7, rb - 2, h - 14, '#fffbe8'); if (!ids.length) { const Z = LG.zeilen('Nichts dabei', rb - 10, 13); Z.forEach((t, i) => S(rx + rb / 2, y + h / 2 + 5 + (i - (Z.length - 1) / 2) * 17, t, { a: 'center', g: 13, c: F.rot })); }
  else { ids.forEach((id, i) => LG.ding(id, rx + rb / 2 + (i - (ids.length - 1) / 2) * 40 - 18, y + 9, 36)); if (ids.length === 1) { const t = ITEMS[ids[0]].name; S(rx + rb / 2, y + h - 12, t, { a: 'center', g: eng(t, rb - 6, 14), c: F.tinte }); } else S(rx + rb / 2, y + h - 12, 'beides', { a: 'center', g: 13.5 }); }
  X.restore(); LG.tippe(x, y, w, h, () => LG.auf('womit', { k, id: ids[0] || null }), 'plan:' + SP.team.indexOf(k)); }
function heileAlle(o) {
  const L = planFuer(o).filter(p => p.ids.length); let n = 0; for (const { k, ids } of L) for (const id of ids) { if (LG.hilft(id, k)) continue; wendeAn(ITEMS[id], k); gib(id, -1); k.vertraut = Math.min(255, k.vertraut + 1); n++; } if (!n) return; ton(72, .2, 'triangle', .07); ton(79, .3, 'triangle', .07);
  const rest = planFuer(o).length; if (!rest) LG.zurueck(); LG.sage(rest ? 'Schon besser. Ganz gesund sind noch nicht alle.' : L.length > 1 ? 'Alle versorgt. Es riecht nach Kräutern und Dankbarkeit.' : wesenName(L[0].k) + ' geht es besser.', 'gut'); }
LG.seite('heilen', { ueber: true, titel: (o) => o.k ? wesenName(o.k) + ' heilen' : 'Wer braucht was?', hoehe: (w, o) => Math.max(1, reihen(w, planFuer(o).length)) * PH - 6 + 60, gilt: (o) => planFuer(o).length > 0, fokus: () => 'knopf:alle',
  einteilen(F, R) { F('liste', R.x, R.y, R.w, R.h - 58, { rollt: true }); F('knopf', R.x, R.y + R.h - 50, R.w, 50); },
  felder: {
    liste: { male(w, h, o) { const L = planFuer(o); if (!L.length) LG.absatz(2, 6, w, 'Hier fehlt niemandem etwas.', { c: F.braun }); const R = raster(w, PH); L.forEach((p, i) => planZeile(R.x(i), R.b, R.y(i), p)); LG.inhalt(reihen(w, L.length) * PH - 6); } },
    knopf: { male(w, h, o) {
      const L = planFuer(o), n = L.filter(p => p.ids.length).length, weg = L.length && !n ? LG.rasthausWeg() : null, eins = o.k || L.length === 1, t = !L.length ? ['Zurück'] : weg ? weg.wort : eins ? anWen(L[0].k) : [n < L.length ? 'Geben, was da ist' : 'Allen geben'];
      LG.knopf(0, 0, w, h, passend(w - 14, LG.g(17), ...t), { gold: !!n || !!weg, tu: einmal(() => !L.length ? LG.zurueck() : weg ? weg.tu() : heileAlle(o)), id: 'knopf:alle' }); } } } });
}
