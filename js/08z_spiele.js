'use strict';
// ===================================================================
// NACHHALL  -  Kleine Spiele zu zweit: die Grundlage. Anleitung: docs/spiele.md
// Fragen und annehmen, das Fenster auf beiden Geräten, Anfang, Abriss der Verbindung, Ende, Nochmal. Ein Spiel selbst weiß davon nichts.
//
//   js/05p_*.js            Regeln je Spiel, ohne Bild und Netz       js/08z_leuchtspur.js, js/08z_dunkel.js   die Spiele
//
//   SPIELE.neu({ ... })    ein Spiel anmelden:
//     id, name, text       text: ein Satz fürs Menü
//     wahlen               ['Klein, ich laufe', ...] was man vor dem Fragen aussucht, oder leer. o ist die Nummer davon
//     frage(o, name)       die Frage auf dem anderen Gerät
//     regeln(l)            Zeilen auf dem ersten Bild
//     folge(o)             was beim Nochmal gilt (Rollen tauschen). Fehlt es, bleibt alles gleich
//     beginne(l)           ein neues Spiel. l.saat ist auf beiden Geräten gleich und jedes Mal anders
//     takt(l)              60 mal in der Sekunde, solange gespielt wird und die Verbindung steht
//     male(l)              das ganze Bild, 240 x 160         taste(l, k), tipp(l, x, y)
//     pruefe(d), an(l, d)  eine Nachricht des anderen prüfen (null: wegwerfen) und ausführen. Verschickt wird mit SPIELE.sende(d)
//     melde(l)             jede Sekunde, auch am Ende: den eigenen Stand ganz schicken, damit ein Abriss nichts verliert
//     wieder(l)            nach einem Abriss                 stand(e)   Satz fürs Menü aus dem Gemerkten SP.spiele[id]
//   SPIELE.lauf            null oder l = { spiel, o, saat, wirt, lader: habe ich gefragt?, n: das wievielte Spiel, phase: 'vor' (Regeln), 'warte', 'laeuft', 'ende', ... was das Spiel sich dazulegt }
//   SPIELE.fertig(l, titel, zeile, art)   das Spiel ist aus. art: 'gut' oder 'rot'
//   SPIELE.bild(name)      ein gemaltes Stück aus grafik/spiele.webp oder null, solange es lädt (js/08z_spiele_bogen.js, gepackt von tools/glutflutbogen.py)
//   SPIELE.merke(id)       das Gemerkte zum Lesen und Ändern   SPIELE.frage(spiel)   den anderen fragen, in der Welt zu rufen
// Nachrichten: spb (Spielst du mit?), spa (Antwort), spn (ich bin bereit für Spiel n), spz (etwas aus dem Spiel), spe (ich höre auf)
// ===================================================================
const SPIELE = { liste: [], lauf: null };
{
  const S = SPIELE, Z = ZUZWEIT, BITTE = 60000, jetzt = () => performance.now(), ganz = (v, a, b) => Number.isInteger(v) && v >= a && v <= b, nrGilt = (o) => ganz(o.nr, 1, 1e9);
  const ruhig = () => !K && !UI.length && !sperre && !W.wechsel && W.s.geht <= 0, finde = (id) => S.liste.find(s => s.id === id);
  let bitte = null, gefragt = null, los = null, fensterW = null;      // bitte: ich habe gefragt   gefragt: ich wurde gefragt   los: gleich geht es an
  S.neu = (s) => { S.liste.push(Object.assign({ wahlen: [], folge: (o) => o, pruefe: () => null, an() { }, taste() { }, tipp() { }, melde() { }, wieder() { }, stand: () => '' }, s)); };
  S.merke = (id) => { SP.spiele = SP.spiele || {}; return SP.spiele[id] = SP.spiele[id] || {}; };

  // ---------- Bilder ----------
  let bogen = null, wann = 0; const STUECK = {};
  const hole = () => { if (bogen || performance.now() < wann) return; wann = performance.now() + 4000; const i = new Image(); i.onload = () => { bogen = i; }; i.src = 'grafik/spiele.webp?' + S.BOGEN.stand; };
  S.bild = (name) => { if (STUECK[name]) return STUECK[name]; if (!bogen) { hole(); return null; } const [x, y, w, h] = S.BOGEN.wo[name], c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(bogen, x, y, w, h, 0, 0, w, h); return STUECK[name] = c; };

  // ---------- Was ankommt ----------
  const meins = (o) => S.lauf && S.lauf.nr === o.nr ? S.lauf : null;
  Z.nachricht('spb', (o) => { const s = typeof o.s === 'string' && finde(o.s); return s && nrGilt(o) && ganz(o.o, 0, Math.max(0, s.wahlen.length - 1)) ? { nr: o.nr, spiel: s, o: o.o } : null; }, (o) => { if (S.lauf || los || (bitte && Z.rolle === 'wirt')) return; bitte = null; gefragt = Object.assign(o, { t: jetzt() }); ton(76, 0.12, 'triangle', 0.07); ton(81, 0.12, 'triangle', 0.05); });      // fragen beide zugleich, gilt der Gastgeber
  Z.nachricht('spa', (o) => nrGilt(o) ? { nr: o.nr, ja: !!o.j } : null, (o) => { if (!bitte || bitte.nr !== o.nr) return; const b = bitte; bitte = null; if (o.ja) los = b; else Z.melde(Z.freund.name + ' mag gerade nicht.'); });
  Z.nachricht('spn', (o) => nrGilt(o) && ganz(o.n, -1, 1e5) ? o : null, (o) => { const l = meins(o); if (l) l.er = o.n; else if (!(los && los.nr === o.nr) && !(bitte && bitte.nr === o.nr)) Z.sende({ a: 'spe', nr: o.nr }); });
  Z.nachricht('spz', (o) => { const l = nrGilt(o) && meins(o), d = l && ganz(o.n, 0, 1e5) && o.d && typeof o.d === 'object' ? l.spiel.pruefe(o.d, l) : null; return d ? { nr: o.nr, n: o.n, d } : null; }, (o) => { const l = meins(o); if (o.n !== l.n || l.phase === 'vor') return; if (l.phase === 'warte') { if (l.er < l.n) return; beginne(l); } l.spiel.an(l, o.d); });
  Z.nachricht('spe', (o) => nrGilt(o) ? o : null, (o) => { if (!meins(o)) return; schliesse(); Z.melde(Z.freund.name + ' hat genug gespielt.'); });
  S.sende = (d) => Z.sende({ a: 'spz', nr: S.lauf.nr, n: S.lauf.n, d });
  const bereit = (l) => Z.sende({ a: 'spn', nr: l.nr, n: l.phase === 'vor' ? -1 : l.n });

  // ---------- Anfang und Ende ----------
  function oeffne(b) { hole(); bitte = gefragt = los = null; Z.meldung = null; const l = S.lauf = { nr: b.nr, spiel: b.spiel, o0: b.o, o: b.o, wirt: Z.rolle === 'wirt', lader: b.lader, n: 0, er: -1, phase: 'vor', uhr: 0, t: 0 }; fensterW = { zeichne: male, taste, tipp }; fenster(fensterW); ton(60, 0.12, 'triangle', 0.07); ton(67, 0.2, 'triangle', 0.06); bereit(l); }
  function schliesse() { S.lauf = null; if (fensterW && UI.includes(fensterW)) fensterW.fertig(); fensterW = null; }
  function beginne(l) { l.phase = 'laeuft'; l.t = 0; l.saat = (l.nr % 1e6) * 31 + l.n * 97 + 1; l.o = l.o0; for (let i = 0; i < l.n; i++) l.o = l.spiel.folge(l.o); l.ende = null; l.spiel.beginne(l); }
  S.fertig = (l, titel, zeile, art) => { if (l.phase !== 'laeuft') return; l.phase = 'ende'; l.ende = { titel, zeile, art, t: 0 }; speichern(true); for (const [i, m] of (art === 'rot' ? [64, 60, 55] : [67, 72, 76, 79]).entries()) setTimeout(() => ton(m, 0.25, 'triangle', 0.07), i * 120); };
  const gehe = () => { Z.sende({ a: 'spe', nr: S.lauf.nr }); schliesse(); }, weiter = (l) => { if (l.phase === 'ende') { if (l.ende.t < 40) return; l.n++; } else if (l.phase !== 'vor') return; l.phase = 'warte'; klick(); bereit(l); };

  function taktSpiel() {
    const l = S.lauf; if (!Z.freund || Z.stand === 'aus') return schliesse(); l.uhr++; if (l.ende) l.ende.t++; if (l.raus > 0) l.raus--; if (Z.stand !== 'da') { l.riss = true; return; } if (l.riss) { l.riss = false; bereit(l); if (l.phase === 'laeuft') l.spiel.wieder(l); }
    if (l.uhr % 60 === 0) { bereit(l); if (l.phase === 'laeuft' || l.phase === 'ende') l.spiel.melde(l); } if (l.phase === 'laeuft' && l.er > l.n) S.fertig(l, 'Geschafft', '', 'gut');      // drüben ist es schon vorbei
    if (l.phase === 'warte' && l.er >= l.n) beginne(l); if (l.phase === 'laeuft') { l.t++; l.spiel.takt(l); }
  }
  { const alt = weltSchritt; weltSchritt = function () { alt(); if (!W) return; if (S.lauf) return taktSpiel(); if (Z.stand !== 'da') { bitte = gefragt = los = null; return; } if (bitte && jetzt() - bitte.t > BITTE) { bitte = null; Z.melde(Z.freund.name + ' hat nicht geantwortet.'); } if (!ruhig()) return; if (los) oeffne(los); else if (gefragt) ereignis(antworte); }; }

  // ---------- Fragen und antworten ----------
  S.frage = async (s) => {
    if (Z.stand !== 'da') return sag('Dafür braucht es noch jemanden. Und zwar jetzt.'); const n = Z.freund.name; if (bitte) return sag(n + ' überlegt noch.'); let o = 0;
    if (s.wahlen.length) { o = await wahl(s.wahlen.concat('Nichts'), { titel: s.name, schild: true, x: 56, y: 42, w: 128 }); if (o < 0 || o >= s.wahlen.length) return; }
    bitte = { nr: 1 + Math.floor(Math.random() * 1e8), spiel: s, o, lader: true, t: jetzt() }; if (!Z.sende({ a: 'spb', nr: bitte.nr, s: s.id, o })) { bitte = null; return sag(n + ' ist gerade kurz weg.'); } Z.melde('Du fragst ' + n + ': ' + s.name + '?');
  };
  async function antworte() { const b = gefragt; gefragt = null; const ja = await frage(b.spiel.frage(b.o, Z.freund.name)), gilt = ja && Z.stand === 'da' && jetzt() - b.t < BITTE - 3000; Z.sende({ a: 'spa', nr: b.nr, j: gilt ? 1 : 0 }); if (gilt) los = Object.assign(b, { lader: false }); else if (ja) await sag('Zu lange überlegt. Frag einfach zurück.'); }

  // ---------- Das Fenster ----------
  const KNOPF = { ja: [36, 116, 84, 18], nein: [126, 116, 78, 18] }, drauf = ([x, y, w, h], px, py) => px >= x - 2 && px < x + w + 2 && py >= y - 3 && py < y + h + 3;
  const knopf = ([x, y, w, h], t, gold) => { kasten(x, y, w, h, { c: gold ? '#ffe9a8' : '#f6efdc' }); tx(t, x + w / 2, y + 5, { g: 7.5, a: 'center', c: TINTE }); };
  function tafel(titel, zeilen, ja, nein, farbe) { ctx.fillStyle = 'rgba(8,10,26,0.62)'; ctx.fillRect(0, 0, 240, 160); kasten(24, 22, 192, 118, { c: farbe || '#f6efdc' }); tx(titel, 120, 30, { g: 12, a: 'center', fett: true, c: '#8a4a2a' }); let y = 48; for (const t of zeilen) { for (const z of umbruch(t, 172, 7.5)) { tx(z, 34, y, { g: 7.5, c: TINTE }); y += 10; } y += 2; } if (ja) knopf(KNOPF.ja, ja, true); if (nein) knopf(KNOPF.nein, nein); }
  function male() {
    const l = S.lauf; if (!l) return; const n = Z.freund ? Z.freund.name : ''; ctx.fillStyle = '#0c1030'; ctx.fillRect(0, 0, 240, 160); if (l.saat) { ctx.save(); l.spiel.male(l); ctx.restore(); }
    if (l.phase === 'vor') tafel(l.spiel.name, l.spiel.regeln(l), 'A  Bereit', 'B  Lieber nicht'); else if (l.phase === 'warte') tafel(l.spiel.name, ['', n + ' ist noch nicht so weit' + '.'.repeat(1 + (l.uhr >> 5) % 3)], null, 'B  Aufhören');
    else if (l.phase === 'ende' && l.ende.t > 40) tafel(l.ende.titel, [l.ende.zeile, l.er > l.n ? n + ' will noch einmal!' : ''], 'A  Nochmal', 'B  Aufhören', l.ende.art === 'rot' ? '#f0e4e0' : '#f6f2d8');
    if (Z.stand !== 'da') { kasten(40, 2, 160, 15, { c: '#fff3cc' }); tx(n + ' ist kurz weg. Ich rufe weiter.', 120, 6, { g: 6.5, a: 'center', c: TINTE }); } else if (l.raus > 0) { kasten(40, 2, 160, 15, { c: '#fff3cc' }); tx('Noch einmal B, dann hörst du auf.', 120, 6, { g: 6.5, a: 'center', c: TINTE }); }
  }
  function taste(k) { const l = S.lauf; if (!l) return; if (k === 'b' || k === 'm') { if (l.phase !== 'laeuft' || l.raus > 0) return gehe(); l.raus = 150; return; } if (l.phase !== 'laeuft') { if (k === 'a') weiter(l); return; } l.spiel.taste(l, k); }
  function tipp(x, y) { const l = S.lauf; if (!l) return; if (l.phase === 'laeuft') return l.spiel.tipp(l, x, y); if (drauf(KNOPF.nein, x, y) && (l.phase !== 'ende' || l.ende.t > 40)) return gehe(); if (drauf(KNOPF.ja, x, y)) weiter(l); }

  // ---------- Im Menü ----------
  LG.seite('spiele', { titel: 'Zusammen spielen', gilt: () => !!Z.freund, auf: hole, male(w) {
    let y = LG.absatz(4, 2, w - 8, 'Für zwischendurch. Gespielt wird dort, wo ihr gerade steht.', { g: 15.5, c: LG.F.braun }) + 8;
    for (const s of S.liste) { const e = s.stand((SP.spiele || {})[s.id] || {}), h = 62 + LG.zeilen(s.text, w - 24, 15).length * 19 + (e ? 20 : 0); LG.kasten(0, y, w, h + 28, ''); LG.S(12, y + 26, s.name, { g: 19, fett: true }); let q = LG.absatz(12, y + 34, w - 24, s.text, { g: 15, zh: 19 }); if (e) q = LG.absatz(12, q, w - 24, e, { g: 14.5, zh: 19, c: LG.F.braun }); LG.knopf(10, y + h - 24, w - 20, 44, 'Fragen', { gold: true, id: 'zz:sp:' + s.id, tu: () => LG.aussen(async () => { await S.frage(s); return 'zu'; }) }); y += h + 38; }
    LG.inhalt(y); } });
  S.probe = { oeffne, schliesse, antworte, offen: () => ({ bitte, gefragt, los }) };      // nur für die Prüfungen
}
