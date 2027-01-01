'use strict';
// ===================================================================
// NACHHALL  -  Zu zweit: die Seiten 'zuzweit' und 'schenken' im Menü, das Gespräch in der Welt und die Frage an der Tür
// ===================================================================
{
  const Z = ZUZWEIT, { S, F } = LG, neu = () => { if (LG.offen && ['zuzweit', 'schenken'].includes(LG.stand().zeigt)) LG.neu(); }; Z.neu = neu;
  const figurKopf = (look) => { const c = document.createElement('canvas'); c.width = FIG_W; c.height = FIG_H; c.getContext('2d').drawImage(figurBild(LOOK[look]), 0, 0, FIG_W, FIG_H, 0, 0, FIG_W, FIG_H); return c; };
  const knopf = (y, w, t, tu, o) => { LG.knopf(0, y, w, 50, t, Object.assign({ tu, id: 'zz:' + t }, o)); return y + 58; };
  const codeTafel = (y, w, code) => { const n = code.length, z = Math.min(58, (w - 20) / n), x0 = (w - z * n) / 2; [...code].forEach((c, i) => { LG.kasten(x0 + i * z + 3, y, z - 6, 64, 'gold'); S(x0 + i * z + z / 2, y + 44, c, { a: 'center', g: 34, fett: true }); }); return y + 76; };
  const wort = (y, w, t, o) => LG.absatz(4, y, w - 8, t, Object.assign({ g: 16 }, o)) + 10;
  const warte = () => ' .'.repeat(1 + Math.floor(Date.now() / 600) % 3);

  // Ein Bild je Stand. Jedes malt ab y und gibt zurück, wo es aufhört
  const BILD = {
    aus(y, w) {
      if (Z.satz) { LG.kasten(0, y, w, LG.zeilen(Z.satz, w - 24, 15.5).length * 20 + 18, 'gold'); y = LG.absatz(12, y + 6, w - 24, Z.satz, { g: 15.5, zh: 20 }) + 22; }
      y = wort(y, w, 'Zwei Geräte, eine Welt. Ihr seht euch laufen, geht zusammen los und könnt euch etwas schenken.'); y = wort(y, w, 'Jeder behält sein Team, seinen Beutel und seine Geschichte.', { c: F.braun });
      y = knopf(y, w, 'Jemanden einladen', Z.einladen, { gold: true }); y = knopf(y, w, 'Ich habe einen Code', codeTippen);
      return wort(y + 2, w, 'Eure Geräte sprechen direkt miteinander. Gib den Code nur Leuten, die du kennst.', { g: 14, c: F.braun });
    },
    sucht: (y, w) => knopf(wort(y, w, (Z.rolle === 'wirt' ? 'Ich hole dir einen Code' : 'Ich klopfe bei ' + Z.code + ' an') + warte()), w, 'Abbrechen', Z.ende),
    wartet(y, w) {
      if (Z.satz) y = wort(y, w, Z.satz, { c: F.rot }); y = wort(y, w, 'Dein Code. Lies ihn vor, langsam und mit Gefühl:'); y = codeTafel(y, w, Z.code) + 4;
      y = wort(y, w, 'Auf dem anderen Gerät: Menü, Optionen, Zu zweit spielen, Ich habe einen Code.', { c: F.braun }); y = wort(y, w, 'Du darfst das Menü schließen und weiterlaufen. Wenn jemand klopft, hörst du es.', { c: F.braun }); return knopf(y, w, 'Doch lieber allein', Z.ende);
    },
    klopft: (y, w) => knopf(wort(y, w, 'Du hast geklopft. Drüben muss noch jemand Ja sagen' + warte()), w, 'Abbrechen', Z.ende),
    fragt(y, w) { y = wort(y, w, Z.bittet() + ' steht vor der Tür und möchte mit dir loslaufen.', { g: 18, fett: true }); y = knopf(y, w, 'Komm rein!', () => Z.antwort(true), { gold: true }); return knopf(y, w, 'Nein, heute nicht', () => Z.antwort(false)); },
    da(y, w) { return gemeinsam(y, w); }, kurzweg(y, w) { return gemeinsam(y, w); },
  };
  function gemeinsam(y, w) {
    const P = Z.freund, k = P && KARTEN[P.karte], weg = Z.stand !== 'da'; if (!P) return y; LG.kasten(0, y, w, 92, weg ? 'blass' : ''); LG.bild(figurKopf('freund'), 6, y + 8, 76); S(90, y + 32, P.name, { g: 21, fett: true });
    S(90, y + 54, LG.kurz(weg ? 'ist kurz weg' : k ? k.titel : 'kommt gerade an', w - 172, 15), { g: 15, c: F.braun }); S(90, y + 75, LG.kurz(weg ? 'Ich rufe weiter.' : P.was === 'kampf' ? 'mitten im Kampf' : P.tier ? 'mit ' + WESEN[P.tier.nr].name : '', w - 172, 14.5), { g: 14.5, c: F.braun }); if (P.tier) LG.wesen(P.tier.nr, w - 42, y + 84, 70, 74, { glanz: P.tier.glanz, blass: weg }); y += 102;
    const h = Z.hin(); y = knopf(y, w, 'Zu ' + P.name + ' gehen', () => { const q = Z.hin(); if (weg || !q.ziel) return LG.sage(weg ? 'Warte, bis ' + P.name + ' wieder da ist.' : q.grund); LG.aussen(async () => { Z.geh(); return 'zu'; }); }, { gold: !!h.ziel && !weg, matt: !h.ziel || weg });
    y = knopf(y, w, 'Zusammen spielen', () => weg ? LG.sage('Warte, bis ' + P.name + ' wieder da ist.') : LG.auf('spiele'), { matt: weg });
    y = knopf(y, w, 'Etwas schenken', () => weg ? LG.sage('Warte, bis ' + P.name + ' wieder da ist.') : LG.auf('schenken'), { matt: weg, bild: dingBild('heiltee') });
    y = LG.abschnitt(0, y + 2, w, 'Zurufen') + 6; const sp = w > 520 ? 4 : 2, b = (w - (sp - 1) * 8) / sp; Z.SPRUECHE.forEach((t, i) => LG.knopf((i % sp) * (b + 8), y + Math.floor(i / sp) * 54, b, 46, t, { g: 16, matt: weg, id: 'zz:ruf' + i, tu: () => { if (weg) return LG.sage('Das hört gerade niemand.'); Z.rufe(i); LG.sage('Du rufst: ' + t, 'gut'); } })); y += Math.ceil(Z.SPRUECHE.length / sp) * 54 + 8;
    if (!SP.flags.gf_wurzel1) y = wort(y, w, 'Im Tempelhain hängen neben der großen Treppe zwei Laternen. Allein trägt sie keiner.', { c: F.braun });
    return knopf(y, w, 'Wieder allein weiter', () => LG.auf('zzende'));
  }
  const codeTippen = () => LG.aussen(async () => { const t = await namensFeld('Wie heißt der Code?', '', LEITUNG.LAENGE); if (t) Z.besuchen(t); });

  LG.seite('zuzweit', { titel: 'Zu zweit', male(w) { const y = BILD[Z.stand](4, w); LG.inhalt(y); } });
  setInterval(() => { if (!['aus', 'wartet', 'fragt', 'da'].includes(Z.stand)) neu(); }, 600);
  LG.seite('zzende', { ueber: true, titel: 'Wieder allein weiter?', hoehe: () => 160, gilt: () => !!Z.freund, male(w) { let y = LG.absatz(0, 0, w, 'Euer Code gilt danach nicht mehr. Alles, was ihr gefunden habt, behaltet ihr.', { g: 15.5 }) + 10; y = knopf(y, w, 'Ja, allein weiter', () => { Z.ende(); LG.zurueck(); }); LG.inhalt(knopf(y, w, 'Nein', LG.zurueck)); } });

  const geschenke = () => Object.keys(SP.beutel).filter(id => SP.beutel[id] > 0 && Z.schenkbar(id)).sort((a, b) => ITEMS[a].name.localeCompare(ITEMS[b].name, 'de'));
  LG.seite('schenken', { titel: () => 'Für ' + (Z.freund ? Z.freund.name : 'niemanden'), gilt: () => !!Z.freund, male(w) {
    const L = geschenke(); let y = LG.absatz(4, 2, w - 8, L.length ? 'Ein Tipp schenkt ein Stück. Zurück bekommst du es nur, wenn ' + (Z.freund ? Z.freund.name : 'jemand') + ' will.' : 'Dein Beutel gibt gerade nichts her. Ein Zuruf kostet nichts.', { g: 15.5, c: F.braun }) + 8; if (!L.length) LG.knopf(0, y, w, 50, 'Zurück', { tu: LG.zurueck, id: 'zz:zurueck' });
    const schenke = (id) => LG.sage(Z.schenke(id) ? ITEMS[id].name + ' ist unterwegs zu ' + Z.freund.name + '.' : 'Das ging gerade nicht. Es liegt noch in deinem Beutel.', 'gut');
    for (const id of L) { const h = LG.dingHoch(w, id); LG.dingZeile(0, y, w, h, id, { tu: () => schenke(id), kennung: 'zz:ding:' + id }); y += h + 6; } LG.inhalt(y + (L.length ? 0 : 58)); } });

  // ---------- In der Welt: A vor dem Freund, ein Tipp auf das Schild, die Frage an der Tür ----------
  const davor = () => { const s = W.s, P = Z.freund, x = s.x + DX[s.dir], y = s.y + DY[s.dir]; return Z.stand === 'da' && P.karte === W.karte.id && !figurBei(x, y) && ((P.x === x && P.y === y) || (P.x === s.x && P.y === s.y && !FEST.includes(kachel(x, y)) && !(W.partner && W.partner.x === x && W.partner.y === y))); };
  async function gespraech() {
    const P = Z.freund, L = Z.SPRUECHE.slice(0, 7), n = await wahl(L.concat('Zusammen spielen', 'Etwas schenken', 'Nichts'), { x: 56, y: 42, w: 128, spalten: 2, merk: 'zuzweit', titel: P.name, schild: true }); if (!Z.freund || n < 0 || n > L.length + 1) return; if (n >= L.length) return void setTimeout(() => ereignis(() => LG.auf(n > L.length ? 'schenken' : 'spiele')), 0); Z.rufe(n);
  }
  { const alt = ansprechen; ansprechen = function () { if (Z.freund && davor()) { W.s.schub = 0; return void ereignis(gespraech); } return alt(); }; }
  { const alt = bild; bild = function () { const p = ZIEH.tipp, q = Z.schild; if (p && q && modus === 'welt' && !K && !UI.length && !sperre && !KS.offen && p.x >= q.x - 4 && p.x <= q.x + q.w + 4 && p.y >= q.y - 5 && p.y <= q.y + q.h + 5) { ZIEH.tipp = null; klick(); ereignis(() => LG.auf('zuzweit')); } return alt(); }; }
  let gefragt = null;
  { const alt = weltSchritt; weltSchritt = function () { alt(); if (Z.stand !== 'fragt') { gefragt = null; return; } const n = Z.bittet(); if (gefragt === n || K || UI.length || sperre || W.wechsel || W.s.geht > 0) return; gefragt = n; ereignis(async () => { const ja = await frage(n + ' klopft an und möchte mit dir loslaufen. Aufmachen?'); if (Z.stand === 'fragt' && Z.bittet() === n) Z.antwort(ja); }); }; }
}
