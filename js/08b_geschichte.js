'use strict';
// ===================================================================
// NACHHALL  -  Die Geschichte: Ziele je Biotop, die fuenf Seiten des Versprechens, Tagebuch,
// kleine Geschichten der Randorte und was sich danach in der Welt aendert. Uebersicht: docs/geschichte.md
// ===================================================================
const fl = (n) => !!(SP && SP.flags[n]);
// Wo noch etwas fehlt. L: [schon gefunden, 'im Irrweg'], … Solange noch gar nichts gefunden ist, bleibt es leer, dann nennt der Text alle Orte
const undListe = (L) => L.length < 2 ? L.join('') : L.slice(0, -1).join(', ') + ' und ' + L[L.length - 1];
const nochOffen = (L) => { const o = L.filter(e => !e[0]).map(e => e[1]); return o.length && o.length < L.length ? 'Noch offen: ' + undListe(o) + '.' : ''; };
const HORCH_ORTE = ['moosgarten', 'flussaue', 'verwachsen'], HORCH_SPRUCH = { moosgarten: '„Einer trägt das Dorf.“', flussaue: '„Keiner hat es ihm gedankt.“', verwachsen: '„Er träumt, dass wir gehen.“' };
function horchZahl() { return HORCH_ORTE.filter(o => fl('horch_' + o)).length; }
const NAMEN_ORTE = [['name_gerold', 'irrweg'], ['name_edda', 'schilfsee'], ['name_linde', 'torfstich']];
function namenZahl() { return NAMEN_ORTE.filter(n => fl(n[0])).length; }

const SEITEN = [
  { ort: 'Grünwirr', wer: 'geschrieben von Menschen', da: () => fl('seite_gruen'), text: ['„Wir gaben ihnen Dächer und einen Platz am Feuer.“', '„Eines Nachts standen sie auf und gingen. Sie haben das Versprechen gebrochen, nicht wir.“', '„Darum löschen wir den Weg zu ihnen aus allen Karten.“'] },
  { ort: 'Nebelmoor', wer: 'gekratzt mit Krallen', da: () => fl('versprechen1'), text: ['„Ihr gabt uns Namen. Wir gaben euch unser Vertrauen.“', '„Ihr habt versprochen, jeden Namen zu bewahren. Dann habt ihr den kleinsten vergessen. Dann den nächsten.“', '„Wir sind nicht gegangen. Ihr habt uns nur nicht mehr gerufen.“'] },
  { ort: 'Stufenland', da: () => false }, { ort: 'Tieflicht', da: () => false }, { ort: 'Splitterküste', da: () => false },
];
// Die Schritte je Biotop. "ort" ist die Stelle, an der auf der Karte der Stern sitzt.
const ZIELE = [
  { name: 'Grünwirr', da: () => true, fertig: 'Der Erste schläft wieder ruhig. Hinter der Sackgasse auf dem Farnpfad ist etwas aufgegangen.', schritte: [
    { t: 'Hol dir bei Ilva deine erste Kreatur. Ihr Zelt steht im Osten von Wurzelheim.', ok: () => fl('starter'), ort: () => 'wurzelheim' },
    { t: 'Verdiene dir bei Imme in Blätterdach das Wimmelzeichen.', ok: () => fl('zeichen1'), ort: () => 'blaetterdach' },
    { t: () => 'Der Boden bebt. Drei alte Horchsteine wissen, warum' + (nochOffen([[fl('horch_moosgarten'), 'am Moosgarten'], [fl('horch_flussaue'), 'an der Flussaue'], [fl('horch_verwachsen'), 'am Rankenpfad']]).replace('Noch', '. Noch') || ': am Moosgarten, an der Flussaue und am Rankenpfad.') + ' Es klingen ' + horchZahl() + ' von 3.', ok: () => horchZahl() === 3, ort: () => HORCH_ORTE.find(o => !fl('horch_' + o)) },
    { t: 'Die Steine rufen den Tempel. Öffne dort die Schläferkammer. Denk an den Kinderreim aus Blätterdach.', ok: () => fl('krypta'), ort: () => 'tempelhain' },
    { t: 'Unten im Tempel, auf der großen Tafel, fehlt der letzte Satz. Lies ihn.', ok: () => fl('seite_gruen'), ort: () => 'tempelhain' },
    { t: 'In Wurzelheim ist eine Tür in der Riesenwurzel. Finde heraus, was darunter atmet.', ok: () => fl('atem'), ort: () => 'wurzelheim' },
    { t: 'Sprich mit der alten Frau am Brunnen. Du entscheidest, was das Dorf erfährt.', ok: () => fl('dorf'), ort: () => 'wurzelheim' } ] },
  { name: 'Nebelmoor', da: () => !!(SP.besucht || {}).irrweg, fertig: 'Der Nebel ist dünn geworden, und in Altried brennt wieder Licht.', schritte: [
    { t: 'Zünde im Irrweg die drei Laternen in der richtigen Reihenfolge an.', ok: () => fl('irrweg_frei'), ort: () => 'irrweg' },
    { t: () => fl('kloeppel') ? 'Häng den Klöppel in die Glocke von Altried und läute sie.' : fl('glocke_tipp') ? 'Hol den Klöppel der Glocke zurück. Ein Leiser hat ihn in den Torfstich getragen.' : 'In Altried steht eine stumme Glocke. Frag den Glöckner Tamm.', ok: () => fl('ebbe_altried'), ort: () => fl('glocke_tipp') && !fl('kloeppel') ? 'torfstich' : 'altried' },
    { t: 'Steig im Glockenturm ganz nach unten. Dort soll eine Wand voller Namen stehen.', ok: () => fl('namenwand'), ort: () => 'altried' },
    { t: () => 'Drei Namen fehlen noch nicht lange an der Wand. ' + (nochOffen([[fl('name_gerold'), 'im Irrweg'], [fl('name_edda'), 'am Schilfsee'], [fl('name_linde'), 'im Torfstich']]) || 'Such sie im Irrweg, am Schilfsee und im Torfstich.') + ' Gefunden: ' + namenZahl() + ' von 3.', ok: () => namenZahl() === 3, ort: () => (NAMEN_ORTE.find(n => !fl(n[0])) || [])[1] },
    { t: () => fl('moorsatz') ? 'Nenn am Leisenlager das Losungswort und stell dich Säusel. Es geht um eine Seite.' : 'Hinter dem Torfstich lagern die Leisen. Das Losungswort steht dort, wo Altrieds Kinder lernten.', ok: () => fl('versprechen1'), ort: () => fl('moorsatz') ? 'moorlager' : 'altried' },
    { t: 'Trag die Namen in der Kammer unter dem Glockenturm ein.', ok: () => fl('moor_fertig'), ort: () => 'altried' } ] },
];
function schrittVon(z) { return z.schritte.find(s => !s.ok()); }
function satzVon(s) { return typeof s.t === 'function' ? s.t() : s.t; }
function zielOrte() { return ZIELE.filter(z => z.da()).map(schrittVon).filter(Boolean).map(s => s.ort()).filter(Boolean); }
function zielHier() { const moor = ['irrweg', 'stelzenried', 'schilfsee', 'altried', 'torfstich', 'moorlager'].includes(ortAussen(W.karte.id)), s = schrittVon(ZIELE[moor ? 1 : 0]); return s ? satzVon(s) : ''; }

// ---------- Tagebuch: Ziel, Seiten, Briefe ----------
const TAGEBUCH = ['Ziel', 'Aufgaben', 'Seiten', 'Revanche', 'Briefe'];   // Aufgaben fuehrt zur Karte (08m_karte.js), Revanche steht in 08l_revanche.js
async function tagebuchMenue() {
  const alle = () => ZIELE.filter(z => z.da()), zuL = () => { const f = alle().filter(z => !schrittVon(z)), o = alle().filter(schrittVon); return SP.zeigErledigt ? f : o; }; let ZL = zuL(), r = 0, i = Math.max(0, SEITEN.findIndex(s => s.da())), v = 0; if (!ZL.length && !SP.zeigErledigt && alle().length) ZL = []; { const hier = zielHier(), q = hier ? ZL.findIndex(z => satzVon(schrittVon(z) || { t: '' }) === hier) : -1; if (q > 0) v = Math.max(0, Math.min(ZL.length - 2, q)); }      // aufgeschlagen wird das Ziel, das auch oben am Rand steht
  const umschalten = () => { SP.zeigErledigt = !SP.zeigErledigt; ZL = zuL(); v = 0; klick(); };
  for (; ;) {
    const was = await fenster({
      merk: 'tagebuch', zeiger() { return r * 10 + i; },
      zeichne() {
        mb(holzGrund(3), 0, 0); mt('Tagebuch', 8, 4, { fett: true }); revanche.reiter(TAGEBUCH, r);
        if (r === 0) {
          mb(pergament(460, 272, 71), 5, 20); let y = 26;
          if (v > 0) tx('▲', 224, 24, { g: 6, c: '#b0402e' }); if (v + 2 < ZL.length) tx('▼', 224, 146, { g: 6, c: '#b0402e' }); if (!ZL.length) tx(SP.zeigErledigt ? 'Noch ist kein Ziel ganz geschafft.' : 'Alles geschafft! Mehr Ziele gibt es gerade nicht.', 14, 30, { g: 7, c: TINTE2 }); if (!SP.zeigErledigt && ZL.length === 1 && alle().length < 3) tx('Weiter im Süden liegt noch mehr. Sehr viel mehr.', 14, 93, { g: 7, c: TINTE2 }); if (SP.zeigErledigt || alle().some(z => !schrittVon(z))) tx(SP.zeigErledigt ? 'A: offene Ziele zeigen (' + alle().filter(schrittVon).length + ')' : 'A: erledigte Ziele zeigen (' + alle().filter(z => !schrittVon(z)).length + ')', 14, 146, { g: 6, c: '#b0402e' });
          for (const z of ZL.slice(v, v + 2)) {
            const s = schrittVon(z), n = z.schritte.filter(q => q.ok()).length; tx(z.name, 14, y, { fett: true, c: TINTE });
            z.schritte.forEach((q, k) => { const x = 222 - (z.schritte.length - k) * 9; ctx.fillStyle = '#6a4426'; ctx.fillRect(x, y + 1, 7, 7); ctx.fillStyle = q.ok() ? '#5aa050' : q === s ? '#ffd04a' : '#e8d8b0'; ctx.fillRect(x + 1, y + 2, 5, 5); });
            strich(14, y + 12, 210); umbruch(s ? satzVon(s) : z.fertig, 206, 7).slice(0, 4).forEach((t, k) => tx(t, 14, y + 16 + k * 10, { g: 7, c: s ? TINTE : '#3a7a3a' })); y += 63;
          }
        } else if (r === 1) maleAufgabenSeite(); else if (r === 2) {
          mb(pergament(300, 272, 72), 85, 20);
          SEITEN.forEach((s, k) => { const y = 21 + k * 26.5, an = k === i; mb(holzTafel(152, 48, an, k), 5, y); mt('Seite ' + (k + 1), 12, y + 3, { g: 7, c: an ? '#fff6d8' : '#e4caa2' }); mt(s.da() ? s.ort : 'fehlt', 12, y + 12, { g: 6, c: s.da() ? '#ffd890' : '#a08868' }); });
          const s = SEITEN[i]; tx('Das Versprechen', 94, 27, { fett: true, c: TINTE }); strich(94, 39, 132); let y = 43;
          if (s.da()) { for (const a of s.text) { for (const t of umbruch(a, 130, 7)) { tx(t, 94, y, { g: 7, c: TINTE }); y += 9; } y += 3; } tx(s.wer, 226, 139, { g: 6, a: 'right', c: '#b0402e' }); }
          else umbruch(k2(i), 130, 7).forEach((t, k) => tx(t, 94, y + k * 10, { g: 7, c: TINTE2 }));
          if (fl('seite_gruen') && fl('versprechen1')) tx('Eine von beiden lügt.', 94, 146, { g: 6, c: '#b0402e' });
        }
      },
      tipp(px, py) {
        const n = revanche.reiterBei(px, py, TAGEBUCH); if (n >= 0) { klick(); if (n > 2) return this.fertig(n === 3 ? 'revanchen' : 'briefe'); r = n; return; }
        if (r === 0) return this.taste(py > 142 && px < 180 ? 'a' : py < 84 ? 'up' : 'down');
        if (r === 1) { if (py >= 100) this.taste('a'); }
        else if (r === 2 && px < 82 && py >= 21) { const q = Math.floor((py - 21) / 26.5); if (q < 5) { i = q; klick(); } }
      },
      taste(k) {
        const hoch = k === 'up', runter = k === 'down'; if (k === 'b' || k === 'm') return this.fertig(null);
        if (k === 'left') { if (r > 0) { r--; klick(); } } else if (k === 'right') { klick(); if (r === 2) return this.fertig('revanchen'); r++; }
        else if (hoch || runter) { if (r === 0) { v = Math.max(0, Math.min(ZL.length - 2, v + (hoch ? -1 : 1))); klick(); } else if (r === 2) { i = (i + (hoch ? 4 : 1)) % 5; klick(); } }
        else if (k === 'a') { if (r === 0) umschalten(); else if (r === 1) { klick(); this.fertig('karte'); } }
      },
    });
    if (was === 'karte') { if (!fl('starter')) await sag('Du hast noch keine Karte. Ilva hat bestimmt eine.'); else await kartenMenue(); if (W.wechsel) return; continue; }
    if (was === 'revanchen') { const n = await revanche.menue(); if (n === null) return; if (n < 3) { r = n; continue; } } else if (was !== 'briefe') return; await briefMenue();
  }
}
function k2(i) { return i < 2 ? 'Diese Seite fehlt noch. Sie liegt irgendwo in ' + (i ? 'den Händen der Leisen im Nebelmoor.' : 'Grünwirr, an einem Ort, den jemand aus allen Karten radiert hat.') : 'Diese Seite fehlt. Der Rand ist sauber ausgerissen. Sie gehört nach ' + (i === 2 ? 'Stufenland.' : i === 3 ? 'Tieflicht.' : 'ganz am Ende.'); }

// ---------- Bilder ----------
Object.assign(EXTRA_BILD, {
  horchstein: (e, k) => horchBild(fl('horch_' + k.id)),
  bau: () => { const an = fl('horch_flussaue'); return stoff('x_bau' + an, () => {
    const m = mal(76, 58, 5); m.el(38, 40, 34, 17, '#5a3e28'); m.el(38, 36, 31, 15, '#74523a'); m.el(34, 31, 22, 9, '#8e6a4a'); m.el(38, 42, 14, 11, '#1c1210'); m.el(38, 45, 11, 8, '#0c0808'); for (let i = 0; i < 30; i++) m.re(8 + m.r() * 60, 24 + m.r() * 20, 2, 2, i % 3 ? '#5a3e28' : '#6a9c52');
    const F = ['#b8503a', '#3a6ab0', '#d8a83a', '#6a4a8a', '#4a8a5a', '#8a5a3a']; for (let i = 0; i < 6; i++) { const x = 4 + i * 12 + (i > 2 ? 2 : 0), y = 49 + (i % 2) * 2; m.re(x, y - 5, 5, 6, F[i]); m.re(x, y - 5, 5, 1, '#f0e0c0'); m.re(x - 3, y - 1, 8, 3, F[i]); m.re(x - 3, y + 2, 8, 1, '#2a1a14'); }
    if (an) { m.el(38, 42, 7, 8, '#7fa89a'); m.el(37, 40, 5, 5, '#b8e8d0'); m.el(38, 42, 2, 2, '#ffffff'); } return umriss(m.c, '#1c1412'); }); },
  spur: () => stoff('x_spur', () => { const m = mal(22, 26, 3); for (const [x, y] of [[4, 14], [11, 3]]) { m.el(x + 3, y + 3, 3, 4, 'rgba(60,40,24,0.55)'); m.el(x + 3.5, y + 8.5, 2, 2, 'rgba(60,40,24,0.55)'); } return m.c; }),
  angel: () => stoff('x_angel', () => { const m = mal(44, 60, 4); m.re(18, 34, 6, 24, '#6a4a34'); m.re(18, 34, 2, 24, '#94704a'); m.re(14, 52, 14, 5, '#4a3428'); m.li(20, 40, 6, 6, '#c49a5a'); m.li(21, 40, 7, 6, '#8a6438'); m.li(6, 6, 3, 44, '#d8e0dc'); m.el(3, 46, 3, 3, '#e05040'); m.re(1, 43, 5, 2, '#ffffff'); m.re(26, 46, 12, 10, '#8a6a44'); m.re(26, 46, 12, 2, '#b89468'); m.re(29, 42, 6, 4, '#6a4a30'); return umriss(m.c, '#1a1a1e'); }),
  wurzeltuer: () => !fl('seite_gruen') ? null : stoff('x_wurzeltuer', () => { const m = mal(44, 60, 6); m.el(22, 26, 18, 22, '#4a3020'); m.re(4, 26, 36, 32, '#4a3020'); m.el(22, 26, 14, 18, '#1a120e'); m.re(8, 26, 28, 32, '#1a120e'); m.el(22, 34, 9, 14, '#2e5a38'); m.el(22, 38, 6, 12, '#5aa060'); m.el(22, 42, 3, 8, '#b8f0a0'); m.li(4, 56, 8, 14, '#7a5a3c'); m.li(40, 56, 35, 12, '#7a5a3c'); m.li(8, 14, 22, 5, '#7a5a3c'); m.li(35, 12, 22, 5, '#7a5a3c'); for (let i = 0; i < 12; i++) m.re(3 + m.r() * 36, 6 + m.r() * 14, 4, 2, i % 2 ? '#437a44' : '#6a9c52'); return umriss(m.c, '#1c120e'); }),
  bogen: () => stoff('x_bogen', () => { const m = mal(60, 76, 7), P = STEIN.map(hexVon); m.el(30, 24, 26, 20, P[2]); m.re(4, 24, 12, 50, P[2]); m.re(44, 24, 12, 50, P[2]); m.el(30, 26, 15, 13, '#12241c'); m.re(16, 26, 28, 48, '#12241c'); m.el(30, 44, 10, 22, '#2f6a48'); m.el(30, 50, 6, 18, '#8ad890'); m.re(4, 24, 3, 50, P[4]); m.re(44, 24, 3, 50, P[4]); for (let y = 30; y < 72; y += 11) { m.re(4, y, 12, 1, P[1]); m.re(44, y, 12, 1, P[1]); } glyphe(m, 24, 7, 5, '#ffd86a'); for (let i = 0; i < 26; i++) m.re(2 + m.r() * 54, 3 + m.r() * 30, 4, 3, i % 2 ? '#437a44' : '#6a9c52'); return umriss(m.c, '#16181c'); }),
  nest: () => stoff('x_nest', () => { const m = mal(84, 78, 8); m.el(42, 70, 36, 7, '#3a5a34'); const zelle = (x, y, f) => { vieleck(m, [[x - 7, y - 4], [x, y - 8], [x + 7, y - 4], [x + 7, y + 4], [x, y + 8], [x - 7, y + 4]], '#8a5a1a'); vieleck(m, [[x - 5, y - 3], [x, y - 6], [x + 5, y - 3], [x + 5, y + 3], [x, y + 6], [x - 5, y + 3]], f); m.re(x - 3, y - 3, 3, 1, '#fff0b0'); }; let n = 0; for (const [y, xs] of [[14, [42]], [26, [28, 42, 56]], [38, [21, 35, 49, 63]], [50, [28, 42, 56]], [62, [35, 49]]]) for (const x of xs) zelle(x, y, ['#e8a830', '#f4c850', '#c87c20', '#f0b840'][n++ % 4]); for (const [x, y] of [[12, 64], [72, 62], [66, 20], [16, 24]]) { for (let i = 0; i < 5; i++) m.el(x + Math.cos(i * 1.257) * 4, y + Math.sin(i * 1.257) * 4, 3, 3, '#f0a0c0'); m.el(x, y, 2, 2, '#ffe080'); } return umriss(m.c, '#3a2410'); }),
  tarnstein: () => horchBild(false),
});
function horchBild(an) {
  return stoff('x_horch' + an, () => {
    const m = mal(46, 60, 11), P = STEIN.map(hexVon); m.el(23, 54, 20, 5, '#2a4a30'); m.el(23, 22, 15, 18, P[2]); m.re(8, 22, 30, 32, P[2]); m.el(19, 20, 10, 13, P[3]); m.re(9, 22, 6, 30, P[3]); m.re(33, 24, 5, 30, P[1]); const f = an ? '#a8ffd8' : P[0]; let vx = 23, vy = 27;
    for (let i = 1; i < 34; i++) { const a = i * 0.42, r = 1 + i * 0.32, x = 23 + Math.cos(a) * r, y = 27 + Math.sin(a) * r; m.li(vx, vy, x, y, f); if (an) m.li(vx + 1, vy, x + 1, y, '#4ad0a0'); vx = x; vy = y; }
    for (let i = 0; i < 20; i++) m.re(7 + m.r() * 28, 40 + m.r() * 13, 4, 2, i % 2 ? '#437a44' : '#2e5a38'); return umriss(m.c, '#16181c');
  });
}

// ---------- Beben ----------
function ruettle(n, laut) { W.ruettel = Math.max(W.ruettel || 0, n); for (let i = 0; i < 4; i++) ton(24 + i * 2, n / 50, 'sawtooth', laut || 0.06); }
async function erstesBeben() {
  SP.flags.beben = 1; ruettle(90, 0.09); await pause(70); await sag('Der Boden bebt. Nur kurz. Aber so, als hätte sich darunter jemand umgedreht.');
  await sag('Dann hörst du etwas, sehr leise: drei Töne, aus drei Richtungen.'); await sag('Im Tagebuch steht jetzt, wohin du gehen kannst. Auf der Karte zeigt ein Stern den nächsten Ort.');
}
async function horchKlang(ort) {
  SP.flags['horch_' + ort] = 1; W.karte.neu = true; W.klang = null; for (const t of [55, 62, 67]) { ton(t, 1, 'sine', 0.09); await pause(16); }
  await sag('Die Spirale beginnt zu leuchten. Der Stein summt einen Satz:'); await rede(HORCH_SPRUCH[ort], 'Horchstein'); const n = horchZahl();
  if (n < 3) return sag(n === 1 ? 'Einer von drei Horchsteinen klingt.' : 'Zwei von drei Horchsteinen klingen. Einer fehlt noch.');
  ruettle(60); await pause(50); await sag('Alle drei Steine klingen zusammen. Weit weg, im Tempelhain, antwortet etwas.');
}

// ---------- Randorte in Gruenwirr ----------
const MOOS_VERSTECK = [[4, 3], [14, 3], [16, 8], [5, 11], [13, 12], [16, 4]];
Object.assign(EREIGNIS, {
  async moosGaertnerin() {
    if (fl('horch_moosgarten')) return rede(['Er summt wieder! Seitdem wächst das Moos nach oben. Vorher wuchs es nur zur Seite.', 'Mein Mann sagt, das bilde ich mir ein. Mein Mann ist auch sehr moosig.'], 'Moosfrau');
    await rede(['Hier kommen Wesen trinken, die auf dem Farnpfad keiner sieht. Früher kamen mehr. Da hat der alte Stein noch gesungen.', 'Dann ist ihm sein Ton heruntergefallen. Lach nicht, der liegt hier irgendwo im Moos.', 'Halt dein Ohr an den Stein, dann weißt du, wie er klingt. Je näher du kommst, desto heller wird er.'], 'Moosfrau');
  },
  async horchMoos() {
    if (fl('horch_moosgarten')) return rede(HORCH_SPRUCH.moosgarten, 'Horchstein');
    if (W.klang) return sag('Der Stein ist stumm. Sein Ton liegt noch irgendwo im Garten.'); await sag('Ein alter Stein mit einer Spirale. Du legst das Ohr daran.'); ton(43, 1.2, 'sine', 0.09);
    await sag('Ganz tief drin ein Rauschen. Hier war einmal ein Ton. Er ist weggerollt.'); if (!(await frage('Nach dem Ton suchen?'))) return; const v = MOOS_VERSTECK[zufall(MOOS_VERSTECK.length)]; W.klang = { x: v[0], y: v[1], t: 0, nah: 0 };
    await sag('Lauf los und hör zu. Die Balken über dir zeigen, wie nah du bist.');
  },
  async schleicherin() {
    if (fl('horch_verwachsen')) return rede(['Du hast es geschafft. Ohne ein einziges Rascheln. Willst du nicht bei uns anfangen?', 'Nein? Schade. Du wärst sehr leise gewesen.'], 'Schleicherin');
    await rede(['Psst! Der Stein dort oben ist schreckhaft. Raschelst du im hohen Gras, stellt er sich taub.', 'Es gibt einen Weg, der kein einziges Blatt berührt. Er macht unterwegs einen Bogen nach rechts.', 'Wenn es doch raschelt: komm hierher zurück, atme aus, und noch einmal. Ich übe seit Dienstag.'], 'Schleicherin');
  },
  async horchStill() {
    if (fl('horch_verwachsen')) return rede(HORCH_SPRUCH.verwachsen, 'Horchstein');
    if (W.raschel) return sag('Der Stein ist kalt und stumm. Er hat dich rascheln gehört und stellt sich taub. Fang unten am Eingang noch einmal an, ohne das hohe Gras zu berühren.');
    await sag('Kein Blatt hat geraschelt. Du legst die Hand auf den Stein, und er erschrickt nicht.'); await horchKlang('verwachsen');
  },
  async nagwitzBau() {
    const nr = wesenNr('Nagwitz'); if (fl('horch_flussaue')) return sag('Zwölf linke Schuhe, nach Größe sortiert. In einem schnarcht etwas. Dazwischen summt der Horchstein.');
    await sag('Ein Bau unter den Wurzeln. Davor stehen linke Schuhe, ordentlich nach Größe sortiert.'); SP.gesehen[nr] = 1; await sag('Hinten im Bau liegt ein Stein mit einer Spirale. Jemand hat sein ganzes Nest darum gebaut.');
    const n = await wahl(['Hineingreifen', 'Hinsetzen und warten', 'Wieder gehen'], { x: 96, y: 68, w: 136 }); if (n !== 0 && n !== 1) return;
    if (n === 0) { await sag('Du greifst hinein. Etwas greift zurück.'); const sieg = await kampf([neueKreatur(nr, 9)], { wild: true }); if (!sieg && !SP.gebunden[nr]) return; if (SP.team.every(k => k.kp <= 0)) return; await sag('Im Bau wird es still. Der Stein liegt frei.'); }
    else { await sag('Du setzt dich ins Gras. Lange passiert nichts. Dann noch länger.'); ton(79, 0.2, 'square', 0.04); await sag('Ein Nagwitz lugt heraus. Hinter ihm drei winzige. Jedes schläft in einem Schuh.'); await sag('Das große schnuppert an dir und rückt dann zur Seite. Ganz von selbst.'); SP.flags.nagwitz_freund = 1; gib('silbersiegel', 2); await sag('Es schiebt dir 2 Silbersiegel hin. Sie lagen in einem Stiefel.'); }
    await horchKlang('flussaue');
  },
  async schuhMann() {
    if (fl('schuh_ende') ) return rede(SP.flags.schuh_ende === 1 ? ['Barfuß merkt man viel mehr. Den Boden zum Beispiel. Der atmet, glaube ich.'] : ['Neue Schuhe. Beide rechts. Der Händler hatte nur noch rechte.'], 'Schuhmann');
    await rede(['Du warst an der Flussaue? Und? Weißt du, wer meinen linken Schuh hat?'], 'Schuhmann'); const n = await wahl(['Ein Nagwitz und seine Jungen', 'Keine Ahnung'], { x: 60, y: 74, w: 172 });
    if (n === 0) { SP.flags.schuh_ende = 1; await rede(['Junge? In MEINEM Schuh?', '...Schlafen sie gut darin?', 'Dann sollen sie ihn behalten. Hier, das wollte ich dem Finder geben. Du hast ja gefunden.'], 'Schuhmann'); gib('goldsiegel', 1); await sag('Du erhältst ein Goldsiegel.'); }
    else { SP.flags.schuh_ende = 2; await rede(['Schade. Dann kaufe ich wieder ein Paar und werfe den linken gleich weg. Spart Zeit.'], 'Schuhmann'); }
  },
  // ---------- Tempel, Riesenwurzel, Dorf ----------
  async oda(f) {
    if (fl('gruen_fertig')) return rede(['Die Zeichen am Tempel leuchten! Seit der Boden ruhig ist, jede Nacht ein bisschen mehr.', 'Ich zeichne ihn jetzt wieder in alle Karten ein. Mit Tinte.'], f.name);
    await rede(f.text, f.name); await rede(horchZahl() === 3 ? ['Hörst du das Summen? Das kommt von unten. Die Horchsteine haben den Tempel geweckt!'] : ['Und noch etwas: Früher standen drei Horchsteine rund um diesen Wald. Wer den Tempel verstehen will, muss sie zuerst zum Klingen bringen.'], f.name);
  },
  async wurzeltuer() {
    if (!fl('seite_gruen')) return sag(fl('beben') ? 'Eine Riesenwurzel. In der Mitte ist ein Riss, und aus dem Riss kommt warme Luft. Dann nicht. Dann wieder.' : 'Eine Riesenwurzel. Das ganze Dorf ist um sie herum gebaut. Niemand weiß, wie tief sie reicht.');
    if (!fl('atem_offen')) { SP.flags.atem_offen = 1; await sag('Du sagst den Satz von der Seite. Die Wurzel knarrt, und der Riss wird zu einer Tür.'); } starteWechsel('atem', 7, 8, 1);
  },
  async urwurz() {
    if (fl('atem')) return sag('Ein. Aus. Ein. Du hast unwillkürlich angefangen, im selben Takt zu atmen.');
    await sag('Eine Wand aus Rinde und Moos. Sie hebt sich. Sie senkt sich.'); await sag('Das ist keine Wand.'); ruettle(70, 0.09); await pause(50); await sag('Er zuckt im Schlaf. Das ist das Beben. Er wacht nicht auf, er träumt schlecht.');
    if (!(await frage('Ihm die drei Töne der Horchsteine vorsummen?'))) return sag('Du ziehst die Hand zurück. Über dir läuft jemand durchs Dorf und ahnt nichts.');
    for (const t of [55, 62, 67, 62, 55]) { ton(t, 1.1, 'sine', 0.1); await pause(26); } SP.flags.atem = 1; await sag('Das Zucken wird kleiner. Dann hört es auf.'); W.auge = 1; ton(31, 2, 'triangle', 0.12); await pause(60);
    await sag('Ein Auge geht auf. Es ist größer als deine Haustür. Es sieht dich an, lange und ohne Eile.'); await rede('„Schon wieder du.“', 'Urwurz'); W.auge = 0; await pause(30); await sag('Das Auge fällt zu. Du warst noch nie hier.');
  },
  async runhild(f) {
    const R = 'Runhild';
    if (fl('dorf')) return rede(SP.flags.dorf === 1 ? ['Alle laufen jetzt in Filzschuhen. Und nachts singt wieder jemand. Ich glaube, er mag es.', 'Wenn du uns einmal brauchst: Wir kommen. Leise, aber wir kommen.'] : ['Nur du und ich, hm? Manchmal stelle ich ihm einen Eimer Wasser an die Wurzel. Er ist morgens leer.', 'Ein Geheimnis wird nicht leichter, nur weil man es zu zweit trägt.'], R);
    if (!fl('atem')) return rede(['Du warst im Tempel, das sehe ich dir an. Du hast mich das alles schon einmal gefragt. Nein? Dann verwechsle ich dich.', 'Hier direkt neben dem Brunnen, in der Riesenwurzel, ist eine Tür. Wir reden nicht darüber. Geh hinein. Dann reden wir.'], R);
    await rede(['Du hast ihn gesehen. Dann weißt du jetzt, was ich seit sechzig Jahren weiß.', 'Meine Großmutter hat es mir gesagt und ich sollte schweigen. Aber ich bin alt, und das Beben haben alle gespürt.', 'Du hast ihn beruhigt. Du entscheidest. Soll das Dorf wissen, worauf es steht?'], R);
    const n = await wahl(['Sagen wir ihnen die Wahrheit', 'Es bleibt unser Geheimnis', 'Ich muss noch nachdenken'], { x: 52, y: 62, w: 180 }); if (n !== 0 && n !== 1) return rede('Nimm dir Zeit. Er hat auch welche.', R);
    SP.flags.dorf = n + 1;
    if (n === 0) { ton(67, 0.8, 'triangle', 0.08); await sag('Runhild läutet die kleine Glocke am Brunnen. Alle kommen. Sie erzählt es, ohne ein Wort wegzulassen.'); await sag('Erst ist es still. Dann zieht einer die Schuhe aus. Dann alle.'); await sag('Zwei packen noch am selben Abend ihre Sachen. Die anderen bleiben. Ab heute gehen sie leise.'); gib('weckwurz', 2); await rede('Hier, zwei Weckwurzen. Sie wachsen nur direkt über ihm.', R); }
    else { await sag('Runhild nickt und schaut in den Brunnen.'); await rede(['Gut. Dann schlafen die anderen weiter ruhig. Nur wir zwei nicht.', 'Nimm das. Meine Großmutter hat es mir gegeben, damit ich den Mund halte.'], R); gib('goldsiegel', 2); await sag('Du erhältst 2 Goldsiegel. Sie sind schwerer als sonst.'); }
    SP.flags.gruen_fertig = 1; for (const t of [60, 64, 67, 72, 76]) { ton(t, 0.5, 'triangle', 0.08); await pause(10); } await sag('Grünwirr atmet ruhig. Der erste Teil der Geschichte liegt hinter dir.'); await sag('Von Süden weht ein Duft nach Honig herauf. Am Farnpfad, dort wo der Weg endet, muss etwas aufgegangen sein.'); dorfLeute();
  },
  async bogen() { if (!fl('lichtung')) { SP.flags.lichtung = 1; await sag('Hier war die Sackgasse zu Ende. Jetzt steht hier ein Bogen, moosig und alt, als wäre er nie weg gewesen.'); await sag('Darüber steht: „Schön, dass du trotzdem gekommen bist.“'); } starteWechsel('lichtung', 8, 11, 1); },
  async wabenbrumm() {
    const nr = wesenNr('Wabenbrumm'); if (SP.gebunden[nr]) return sag('Das Nest ist leer, aber es summt noch. Ganz von allein.'); await sag('Ein Nest aus Wachs und Blüten, größer als du. Es summt ein Schlaflied. Du kennst es von den Horchsteinen.');
    if (!(await frage('Wabenbrumm hütet den Schlaf des Ersten. Näher treten?'))) return sag('Du hörst noch ein bisschen zu.'); ton(50, 1, 'sawtooth', 0.06); await sag('Wabenbrumm steigt aus dem Nest!'); await kampf([neueKreatur(nr, 18)], { wild: true, lied: 'halle' }); if (SP.gebunden[nr]) await sag('Wabenbrumm summt jetzt für dich. Unter Wurzelheim schläft einer trotzdem weiter. Er kennt das Lied auswendig.');
  },
  async tarnelo() {
    const nr = wesenNr('Tarnelo'); await sag('Noch ein Horchstein? Gestern stand hier nur einer.'); if (!(await frage('Genauer hinsehen?'))) return; await sag('Der Stein blinzelt.'); ton(45, 0.7, 'sawtooth', 0.06); await kampf([neueKreatur(nr, 17)], { wild: true, lied: 'halle' });
    if (SP.gebunden[nr]) { await sag('Tarnelo, den keiner sieht. Außer dir.'); geschichteBetreten('verwachsen', W.karte); } else await sag('Tarnelo ist wieder ein Stein. Ein sehr überzeugender.');
  },
});

// ---------- Randorte im Nebelmoor ----------
Object.assign(EREIGNIS, {
  async namenlos(f) {
    if (fl('name_gerold')) return rede(['Gerold! Ich heiße Gerold! Der Brief war die ganze Zeit an mich!', 'Drin steht: „Komm nach Hause, Altried trocknet.“ Na, das dauert wohl noch ein bisschen.'], 'Gerold');
    await rede(f.text, f.name); await rede(['Und weißt du, was das Dümmste ist? Mir fällt mein eigener Name nicht mehr ein.', 'Ich musste etwas schreiben. Hundertmal. An eine Tafel. Danach haben sie an mir herumradiert.', 'Auf dem Umschlag steht nur noch: „Für G.“'], f.name);
    const A = ['Gustav', 'Gerold', 'Gundel', 'Ich komme wieder'], n = await wahl(A, { x: 110, y: 58, w: 122 }); if (n < 0 || n === 3) return rede('Lass dir Zeit. Ich gehe solange im Kreis.', f.name);
    if (n !== 1) return rede([A[n] + '? Hm. ' + A[n] + '. Nein. Das klingt nach jemandem mit mehr Hut.', 'Vielleicht steht der Name noch dort, wo ich schreiben musste.'], f.name);
    SP.flags.name_gerold = 1; for (const t of [64, 67, 72]) { ton(t, 0.3, 'triangle', 0.08); await pause(8); } await rede(['Gerold. GEROLD! Das bin ja ich!', 'Trag mich bitte irgendwo ein, wo man nicht radieren kann.'], 'Gerold'); await sag('Du merkst dir den ersten Namen: Gerold.'); await namenStand();
  },
  async angeln() {
    if (!fl('angel_kennt')) { SP.flags.angel_kennt = 1; await sag('Eine Angel, sauber in den Steg geklemmt. Daneben ein Zettel: „Für alle. Bitte zurückstellen. Gezeichnet, der See.“'); }
    if (!(await frage('Die Angel auswerfen?'))) return; const biss = await angelSpiel(); if (biss < 0) return sag('Zu früh. Der See kichert.'); if (!biss) return sag('Zu spät. Etwas da unten ist jetzt satt.');
    if (!fl('name_edda')) {
      SP.flags.name_edda = 1; await sag('Am Haken hängt eine Flasche. Darin ein Zettel, trocken wie am ersten Tag.'); await rede(['„Wer das findet: Trag mich nicht wieder ein.“', '„Ich war die Erste, die einen Namen vergessen hat. Danach hat das Wasser unser Dorf geholt.“', '„Ich möchte, dass es bei mir aufhört. Edda, Altried.“'], 'Flaschenpost'); await sag('Du merkst dir den Namen: Edda. Auch wenn sie das nicht wollte.'); return namenStand();
    }
    const r = Math.random(); if (r < 0.7) { const n = [['Glitsch', 13], ['Tintling', 14], ['Ködrich', 15], ['Schlüpf', 15], ['Klappschal', 15], ['Gleitwog', 16]], a = n[Math.floor(Math.pow(Math.random(), 1.6) * n.length)]; await sag('Da zieht etwas. Und zwar zurück!'); await kampf([neueKreatur(wesenNr(a[0]), a[1] + zufall(2))], { wild: true }); return; }
    const d = r < 0.8 ? ['kraeutersud', 'einen Kräutersud in einer dichten Flasche'] : r < 0.95 ? ['siegel', 'ein altes Siegel'] : ['silbersiegel', 'ein Silbersiegel']; gib(d[0], 1); await sag('Du ziehst ' + d[1] + ' aus dem Wasser.');
  },
  async torf(x, y) {
    const key = 'torf_' + x + '_' + y, tag = Math.floor(SP.zeit / 2400) + 1; if (SP.flags[key] === tag) return sag('Hier ist für heute gegraben. Der Torf braucht eine Nacht, um sich etwas Neues auszudenken.');
    await sag('Weicher Torf. Er riecht nach Erde und ein bisschen nach Geheimnis.'); if (!(await frage('Hier graben?'))) return; const fund = await grabSpiel(); SP.flags[key] = tag;
    if (fund) SP.flags.funde = (SP.flags.funde || 0) + 1; if (!fund) { if (Math.random() < 0.6) { await sag('Du gräbst daneben. Dafür hat sich jemand anderes ausgegraben.'); return void await kampf([neueKreatur(wesenNr('Buddel'), 14 + zufall(3))], { wild: true }); } return sag('Nichts als Torf. Sehr guter Torf, immerhin.'); }
    if (!fl('name_linde')) {
      SP.flags.name_linde = 1; await sag('Deine Finger stoßen auf etwas Kleines, Rundes: ein Halsband mit einem Anhänger.'); await rede('„LINDE. Gehört zu Tamm. Tamm gehört zu Linde.“', 'Anhänger'); await sag('Das Halsband ist für ein Kitz. Und Tamm ist der alte Glöckner. Du merkst dir den Namen: Linde.'); return namenStand();
    }
    const L = [['silbersiegel', 1, 'ein Silbersiegel'], ['weckwurz', 1, 'eine Weckwurz, frisch wie gestern'], ['siegel', 2, 'zwei Siegel in einer Teetasse'], ['kraeutersud', 1, 'einen Kräutersud'], ['goldsiegel', 1, 'ein Goldsiegel']], w = L[Math.floor(Math.pow(Math.random(), 1.5) * L.length)]; gib(w[0], w[1]); await sag('Du gräbst ' + w[2] + ' aus.');
  },
});
async function namenStand() { const n = namenZahl(); await sag(n < 3 ? n + ' von 3 Namen gefunden.' : fl('namenwand') ? 'Alle drei Namen sind gefunden. Sie gehören an die Wand unter dem Glockenturm.' : 'Drei vergessene Namen. Irgendwo muss es einen Ort geben, an den sie gehören.'); }

{ const alt = EREIGNIS.namenwand; EREIGNIS.namenwand = async function (...a) {
  const offen = () => (fl('name_gerold') && !fl('ein_gerold')) || (fl('name_linde') && !fl('ein_linde')) || (fl('name_edda') && !fl('edda'));
  if (!fl('namenwand') || !offen()) await alt(...a); if (!fl('mulden')) { SP.flags.mulden = 1; await sag('Drei Mulden sind noch ganz frisch. Eine riecht nach Nebel, eine nach See, eine nach Torf.'); if (!offen()) return sag('Drei Namen fehlen noch nicht lange. Vielleicht kann man sie zurückbringen.'); }
  if (!offen()) return pruefeMoor();
  if (fl('name_gerold') && !fl('ein_gerold')) { SP.flags.ein_gerold = 1; await sag('Du legst den Finger in die erste Mulde und sagst laut: Gerold.'); ton(64, 1.2, 'sine', 0.09); await sag('Der Stein schreibt mit. Diesmal tiefer.'); }
  if (fl('name_linde') && !fl('ein_linde')) { SP.flags.ein_linde = 1; await sag('Du hängst das kleine Halsband an die Wand. Linde.'); ton(67, 1.2, 'sine', 0.09); W.geweih = 150; await pause(60); await sag('Für einen Moment steht ein Schatten mit Geweih im Raum. Es ist kein Kitz mehr. Aber es weiß jetzt wieder, wie es heißt.'); }
  if (fl('name_edda') && !fl('edda')) {
    await sag('Bleibt der dritte Name. In der Flasche stand, dass niemand ihn eintragen soll.'); const n = await wahl(['Edda eintragen', 'Ihren Wunsch achten', 'Noch warten'], { x: 96, y: 62, w: 136 }); if (n !== 0 && n !== 1) return sag('Die Mulde wartet. Sie hat Übung darin.');
    SP.flags.edda = n + 1; if (n === 0) { ton(71, 1.4, 'sine', 0.09); await sag('Edda. Der Name leuchtet auf. Irgendwo im Moor bleibt eine Frau stehen und dreht sich um.'); } else { ton(47, 1.4, 'sine', 0.08); await sag('Du sagst den Namen nicht. Die Mulde bleibt leer. Zum ersten Mal sieht sie nicht aus wie ein Fehler.'); }
  }
  await pruefeMoor();
}; }
async function pruefeMoor() {
  if (fl('moor_fertig') || !(fl('ein_gerold') && fl('ein_linde') && fl('edda'))) return; if (!fl('versprechen1')) return sag('Die Wand wird warm, aber sie wartet noch. Es fehlt die Seite, von der hier alle Namen stammen. Die Leisen haben sie.');
  ruettle(40); for (const t of [43, 55, 62, 67, 74]) { ton(t, 1.4, 'sine', 0.08); await pause(18); } SP.flags.moor_fertig = 1; await sag('Über dir schlägt die Glocke von Altried. Niemand zieht am Seil.'); await sag('Draußen atmet das Moor aus. Der Nebel wird dünn wie ein Taschentuch, und in Altried geht ein Licht an. Dann noch eins.');
  gib('goldsiegel', 3); await sag('In den drei Mulden liegen drei Goldsiegel.'); await rede(['„Solange einer ihn liest, schläft er ruhig“, steht hier an der Wand.', 'Aber Ilva sagt, jeder Eintrag weckt sie ein bisschen. Beides kann nicht stimmen.'], ''); await sag('Das Nebelmoor hat seine Namen zurück. Und du hast zwei Seiten, die sich widersprechen.');
}
{ const alt = EREIGNIS.tafel; EREIGNIS.tafel = async function (...a) {
  const neu = !fl('tafel'); if (neu || fl('seite_gruen')) await alt(...a); if (fl('seite_gruen')) return;
  if (horchZahl() < 3) return sag('Der letzte Satz bleibt ausradiert. In der Lücke sind drei kleine Spiralen eingeritzt, ' + (horchZahl() ? 'aber nicht alle leuchten.' : 'alle drei dunkel.'));
  await sag('In der Lücke leuchten drei kleine Spiralen. Du summst die drei Töne der Horchsteine.'); for (const t of [55, 62, 67, 74]) { ton(t, 1.2, 'sine', 0.09); await pause(18); } ruettle(50); await sag('Die Buchstaben kommen zurück, einer nach dem anderen. Dann löst sich eine dünne Steinhaut von der Wand. Es ist gar kein Stein. Es ist Papier.');
  await rede(SEITEN[0].text, 'Das Versprechen, Seite 1'); SP.flags.seite_gruen = 1; await sag('Du legst die Seite ins Tagebuch.'); await sag('Dahinter ist ein Hügel eingeritzt, mit einem Dorf obendrauf und einem Brunnen neben einer großen Wurzel. Du kennst diesen Brunnen.');
}; }
{ const alt = EREIGNIS.gloeckner; EREIGNIS.gloeckner = async function (...a) {
  if (fl('moor_fertig')) return rede(['Linde kommt jetzt jeden Abend ans Ufer. Sie ist so groß geworden! Sie hatte nur mich vergessen. Und ich sie, ehrlich gesagt.', 'Es ist wieder laut hier. Kinder, Hämmer, Streit um den Steg. Herrlich.'], 'Tamm'); await alt(...a);
  if (fl('name_linde')) await rede(['Was hast du da? Ein Halsband? ...Linde. Das war mein Kitz. Eines Tages stand es im Nebel, und mir fiel der Name nicht ein.', 'Ich habe gerufen. Aber ohne Namen ruft man nur ins Wasser. Bring ihn nach unten, zur Wand. Bitte.'], 'Tamm');
}; }
{ const alt = EREIGNIS.treppenWaechter; EREIGNIS.treppenWaechter = async function (...a) {
  if (!fl('moor_fertig')) return alt(...a); await rede(['Fertig gezählt! 11.482 Stufen. Nein, warte. 11.483. Da ist über Nacht eine dazugekommen.', 'Und vorhin ist die ganze Treppe ein Stück nach links gerückt. Ich lasse da niemanden drauf, bis sie stillhält.'], 'Treppenwart');
}; }

// ---------- Kleine Spiele ----------
function angelSpiel() {                              // 1 gefangen, 0 zu spaet, -1 zu frueh
  let t = 0, zeit = 0; const wart = 70 + zufall(130), fenst = 46;
  return fenster({
    merk: 'angel', biss: () => t >= wart, zeichne() {
      t++; zeit = t - wart; const biss = zeit >= 0; if (zeit === 0) ton(76, 0.15, 'square', 0.07); if (zeit > fenst) return this.fertig(0);
      kasten(46, 18, 148, 92, { c: '#234a56' }); for (let j = 0; j < 9; j++) for (let i = 0; i < 9; i++) { ctx.fillStyle = (i + j) % 3 ? 'rgba(130,196,190,0.18)' : 'rgba(200,240,230,0.3)'; ctx.fillRect(54 + i * 15 + Math.sin(t / 24 + j) * 3, 28 + j * 8, 6, 0.5); }
      const y = 62 + Math.sin(t / 14) * 1.5 + (biss ? 5 + Math.sin(t) * 2 : 0); ctx.fillStyle = '#d8e0dc'; for (let i = 0; i < 40; i++) ctx.fillRect(120 + i * 0.9, y - 6 - i * 1.0, 0.5, 1); if (biss) for (const r of [7, 11]) { ctx.strokeStyle = 'rgba(220,250,240,0.7)'; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.ellipse(120, 66, r + (t % 8) / 2, 2.5, 0, 0, 7); ctx.stroke(); }
      ctx.fillStyle = '#ffffff'; ctx.fillRect(118, y - 4, 4, 3); ctx.fillStyle = '#e05040'; ctx.fillRect(118, y - 1, 4, 3.5); ctx.fillStyle = '#1a2a30'; ctx.fillRect(119.5, y - 6, 1, 2);
      if (biss) tx('!', 120, y - 20, { a: 'center', g: 12, fett: true, c: '#ffd04a', schatten: '#2a1a10' }); tx(biss ? 'Jetzt! A drücken oder tippen' : 'Warte, bis der Schwimmer taucht', 120, 96, { a: 'center', g: 7, c: '#e8f4ec' });
    },
    tipp() { if (t > 12) this.fertig(zeit >= 0 ? 1 : -1); }, taste(k) { if (k === 'a' && t > 12) this.fertig(zeit >= 0 ? 1 : -1); else if (k === 'b') this.fertig(-1); },
  });
}
function grabSpiel() {                               // ein Fund auf 7 mal 4 Feldern, fuenf Spatenstiche, jede Zahl sagt die Entfernung
  const B = 7, H = 4, zx = zufall(B), zy = zufall(H), auf = {}; let x = 3, y = 1, rest = 5, ende = 0; const X = (n) => 57 + n * 18, Y = (n) => 30 + n * 18;
  return fenster({
    merk: 'graben', ziel: [zx, zy], zeichne() {
      kasten(48, 6, 144, 104, { c: '#3a2a20' }); tx('Noch ' + rest + (rest === 1 ? ' Stich' : ' Stiche'), 56, 13, { g: 7, c: '#f0dcb0' }); tx('Zahl = Entfernung', 184, 13, { g: 6, a: 'right', c: '#c8a880' });
      for (let b = 0; b < H; b++) for (let a = 0; a < B; a++) { const d = auf[a + ',' + b], px = X(a), py = Y(b); ctx.fillStyle = '#1a100c'; ctx.fillRect(px, py, 17, 17); ctx.fillStyle = d === undefined ? ((a + b) % 2 ? '#6a4c38' : '#735440') : d === 0 ? '#e8b83a' : d < 2 ? '#a85a34' : d < 4 ? '#5c4a4a' : '#36424e'; ctx.fillRect(px + 0.5, py + 0.5, 16, 16); if (d === undefined) { ctx.fillStyle = 'rgba(255,230,190,0.16)'; ctx.fillRect(px + 0.5, py + 0.5, 16, 1); ctx.fillStyle = 'rgba(20,10,4,0.4)'; ctx.fillRect(px + 4 + (a * 5 + b * 3) % 7, py + 6 + (a * 3 + b * 7) % 6, 3, 1); } else tx(d ? String(d) : '★', px + 8.5, py + 4, { a: 'center', g: 8, fett: true, c: '#fff4d8' }); }
      if (!ende) goldRahmen(X(x) - 1, Y(y) - 1, 19, 19); else if (--ende === 0) this.fertig(auf[zx + ',' + zy] === 0);
    },
    grab() { const k = x + ',' + y; if (ende || auf[k] !== undefined) return; const d = Math.abs(x - zx) + Math.abs(y - zy); auf[k] = d; rest--; ton(d ? 60 - d * 3 : 84, 0.2, d ? 'sawtooth' : 'triangle', 0.06); if (!d || !rest) ende = 45; },
    tipp(px, py) { const a = Math.floor((px - 57) / 18), b = Math.floor((py - 30) / 18); if (a < 0 || b < 0 || a >= B || b >= H) return; x = a; y = b; this.grab(); },
    taste(k) { if (k === 'left') x = (x + B - 1) % B; else if (k === 'right') x = (x + 1) % B; else if (k === 'up') y = (y + H - 1) % H; else if (k === 'down') y = (y + 1) % H; else if (k === 'a') this.grab(); },
  });
}

// ---------- Was sich aendert: Leute, Orte, Licht ----------
const DORF_SATZ = {
  1: { kind1: ['Wir spielen jetzt „Der Boden schläft“. Wer hüpft, hat verloren.'], 'd:Barfüßiger Junge': ['Ich war schon immer barfuß! Jetzt machen es alle nach.'], 'd:Schuster vor der Werkstatt': ['Filzsohlen. Alle wollen Filzsohlen. Ich habe drei Wochen nicht geschlafen, und das LEISE.'], 'd:Gärtnerin an den Wurzeln': ['Ich gieße die große Wurzel jetzt mit warmem Wasser. Man will ja nett sein.'], 'd:Bos ältere Schwester': ['Bo hat früher Löcher in den Hügel gebuddelt. Ich sage es ihm lieber nicht.'], 'd:Wäscherin mit Korb': ['Wenn er tief ausatmet, trocknet die Wäsche doppelt so schnell.'] },
  2: { kind1: ['Es bebt gar nicht mehr. Schade. Wir hatten ein Hüpfspiel dazu.'], 'd:Mürrischer Opa am Zaun': ['Das Beben? Der Wind! In meinem Alter kennt man den Wind.'], 'd:Prahlerischer Dorfjunge': ['Ich hatte überhaupt keine Angst! Ich war nur zufällig unter dem Bett.'], 'd:Schuster vor der Werkstatt': ['Runhild schaut in letzter Zeit so oft auf ihre Füße. Drücken die Schuhe?'], 'd:Gärtnerin an den Wurzeln': ['Komisch. Seit neuestem steht morgens immer ein leerer Eimer an der Wurzel.'] },
};
const BRUNNEN = { id: 'runhild', x: 13, y: 11, look: 'oma', dir: 0, name: 'Runhild', fn: 'runhild' };
function dorfLeute() {
  if (W.karte.id !== 'wurzelheim') return; const S = DORF_SATZ[SP.flags.dorf]; if (!S) return;
  if (SP.flags.dorf === 1) W.fig = W.fig.filter(f => !['d:Mürrischer Opa am Zaun', 'd:Prahlerischer Dorfjunge'].includes(f.id)); for (const f of W.fig) if (S[f.id]) f.text = S[f.id];
}
function neuesExtra(k, bild, x, y, tat, vor, da) {      // ein Ding, das erst durch die Geschichte da ist
  const e = k.extras = k.extras || [], alt = e.find(q => q.bild === bild), key = x + ',' + y; if (da && !alt) { e.push({ bild, x, y, mitte: 16, vor, unter: k.z[y][x] }); k.taten = k.taten || {}; k.taten[key] = tat; if (!FEST.includes(k.z[y][x])) k.z[y][x] = 'k'; k.neu = true; }
  else if (!da && alt) { e.splice(e.indexOf(alt), 1); delete k.taten[key]; k.z[y][x] = alt.unter; k.neu = true; }
}
const MOOR_NAME = { 'g:stelzenried3': 'Ada', 'g:stelzenried5': 'Wilma' };      // so heißen sie wieder, wenn das Moor fertig ist. Auch die Aufgaben nennen sie dann so (geberName)
function geschichteBetreten(id, k) {
  W.klang = null; W.raschel = 0;
  if (id === 'wurzelheim') {
    neuesExtra(k, 'wurzeltuer', 11, 9, 'wurzeltuer', 34, true); k.neu = true;
    if (fl('seite_gruen')) { W.fig = W.fig.filter(f => f.id !== 'd:Alte Frau am Brunnen' && !(f.x === BRUNNEN.x && f.y === BRUNNEN.y)); W.fig.push(Object.assign({}, BRUNNEN, { px: BRUNNEN.x * TS, py: BRUNNEN.y * TS, hx: BRUNNEN.x, hy: BRUNNEN.y, t: 200, geht: 0, schritt: 0 })); } dorfLeute();
  }
  if (id === 'farnpfad') neuesExtra(k, 'bogen', 16, 6, 'bogen', 30, fl('gruen_fertig'));
  if (id === 'verwachsen') neuesExtra(k, 'tarnstein', 13, 1, 'tarnelo', 30, fl('gruen_fertig') && !SP.gebunden[wesenNr('Tarnelo')]);
  if (HORCH_ORTE.includes(id)) k.neu = true;
  if (id === 'lianenfurt' && fl('horch_flussaue')) for (const f of W.fig) if (f.id === 'schuh') { f.fn = 'schuhMann'; f.name = 'Schuhmann'; }
  const text = (fig, name, t) => { const f = W.fig.find(q => q.id === fig); if (f) { f.text = t; f.name = name; } };
  if (id === 'stelzenried') { if (fl('moor_fertig')) { text('g:stelzenried3', MOOR_NAME['g:stelzenried3'], ['Ada! Mit A. Ich sticke es jetzt in jedes Netz.', 'Und der Boden ist seit gestern nicht umgezogen.']); text('g:stelzenried5', MOOR_NAME['g:stelzenried5'], ['Nur noch neun Lichter. Die anderen sind nach Hause gegangen, glaube ich.']); } else text('g:stelzenried3', 'Netzfrau', ['Wir bauen auf Stelzen, weil der Boden hier manchmal umzieht.', 'Ich heiße übrigens... Moment. Es fängt mit einem Buchstaben an. Das passiert hier in letzter Zeit allen.']); }
  const eddaDa = (ort, x, y) => { if (id === ort) W.fig.push({ id: 'edda', x, y, px: x * TS, py: y * TS, hx: x, hy: y, t: 200, geht: 0, schritt: 0, look: 'frau', dir: 0, fn: 'eddaRedet' }); }; if (fl('moor_fertig')) { if (SP.flags.edda === 1) eddaDa('altried', 21, 12); else eddaDa('schilfsee', 14, 15); }
  if (id === 'altried' && fl('ein_linde') && fl('moor_fertig')) W.geweih = 150;
}
EREIGNIS.eddaRedet = async function () {
  if (SP.flags.edda === 1) { await rede(['Du hast mich eingetragen. Obwohl ich dich gebeten hatte.', 'Ich war wütend. Zwei Tage. Dann hat mich ein Kind mit Namen gegrüßt, und ich habe geweint. Beides stimmt also.'], 'Edda'); if (!fl('edda_dank')) { SP.flags.edda_dank = 1; gib('frostkristall', 1); await sag('Edda gibt dir einen Eiskristall. „Für die Entscheidung. Nicht dafür, dass sie richtig war.“'); } return; }
  await rede(['Kennen wir uns? Nein? Gut.', 'Ich weiß nicht mehr, wie ich heiße, und es ist sehr ruhig in mir. Falls du etwas damit zu tun hast: Danke.'], 'Frau am See'); if (!fl('edda_dank')) { SP.flags.edda_dank = 1; gib('flutperle', 1); await sag('Sie legt dir eine Flutperle in die Hand und schaut wieder aufs Wasser.'); }
};
{ const alt = betreten; betreten = function (id, k) { alt(id, k); geschichteBetreten(id, k); }; }

// ---------- Jeder Schritt ----------
function klangSchritt() {
  const q = W.klang, s = W.s, d = Math.abs(s.x - q.x) + Math.abs(s.y - q.y); q.nah = Math.max(0, Math.min(5, 5 - Math.floor(d / 2.6))); ton(82 - d * 2.4, 0.5, 'sine', 0.1);
  if (d) return; W.klang = null; ereignis(async () => { ton(79, 1.2, 'sine', 0.12); await sag('Hier! Unter dem Moos liegt eine kleine Kugel aus Klang. Sie ist warm und kitzelt.'); await sag('Du trägst sie zum Stein zurück. Er schluckt sie, ohne zu kauen.'); gib('silbersiegel', 1); await horchKlang('moosgarten'); });
}
{ const alt = angekommen; angekommen = function () {
  alt(); if (sperre || K || W.wechsel) return; const s = W.s, k = W.karte, id = k.id;
  if (W.klang) return klangSchritt();
  if (id === 'verwachsen' && !fl('horch_verwachsen')) { if (kachel(s.x, s.y) === ',') { if (!W.raschel) { W.raschel = 1; W.raschelT = 70; ton(88, 0.12, 'sawtooth', 0.04); ton(40, 0.5, 'sine', 0.07); } } else if (s.y >= 11 && W.raschel) { W.raschel = 0; ton(67, 0.3, 'sine', 0.06); } }
  if (!k.innen && !k.region && !k.geheim && fl('zeichen1') && !fl('atem') && !(k.tore || []).some(t => Math.abs(t[0] - s.x) + Math.abs(t[1] - s.y) < 3)) { if (!fl('beben')) return void ereignis(erstesBeben); if (Math.random() < 1 / 70) ruettle(26, 0.03); }
}; }

// ---------- Stimmung und Anzeige ----------
{ const alt = zeichneStimmung; zeichneStimmung = function (k, kx, ky, dunkel) {
  if (k.id === 'atem') {
    const a = Math.sin(bildNr / 46), b = wesenBild(wesenNr('Urwurz'), 'f', false, false, !W.auge), g = 158, h = g * (1 + a * 0.022); ctx.drawImage(b, 120 - g / 2 - kx / 2, 84 - h - ky / 2 + 6, g, h);
    ctx.fillStyle = 'rgba(150,240,150,' + (0.05 + 0.04 * a).toFixed(3) + ')'; ctx.fillRect(0, 0, 240, 160);
  }
  alt(k, kx, ky, dunkel);
  if (k.id === 'tempelhain' && fl('gruen_fertig')) for (let i = 0; i < 16; i++) { const p = 0.5 + 0.5 * Math.sin(bildNr / 28 + i * 1.7), x = 9 * 16 + (i * 29) % 112 - kx / 2, y = 26 + (i * 37) % 100 - ky / 2; ctx.fillStyle = 'rgba(255,216,106,' + (p * 0.25).toFixed(2) + ')'; ctx.fillRect(x - 2, y - 2, 6, 6); ctx.fillStyle = 'rgba(255,244,190,' + (p * 0.9).toFixed(2) + ')'; ctx.fillRect(x, y, 2, 2); }
  if (k.id === 'altried' && fl('moor_fertig')) for (const [x, y] of [[10.6, 17], [14, 17], [13.4, 6.4], [6, 4], [21, 4]]) { const a = x * 16 + 4 - kx / 2, b = y * 16 + 2 - ky / 2; for (const [r, al] of [[16, 0.1], [9, 0.18], [4, 0.4]]) { ctx.fillStyle = 'rgba(255,206,110,' + al + ')'; ctx.beginPath(); ctx.arc(a, b, r + Math.sin(bildNr / 20 + x) * 0.7, 0, 7); ctx.fill(); } }
  if (W.klang) { const x = W.s.px + 8 - kx / 2, y = W.s.py - 14 - ky / 2; ctx.fillStyle = 'rgba(20,24,40,0.65)'; ctx.fillRect(x - 13, y - 9, 26, 11); for (let i = 0; i < 5; i++) { const an = i < W.klang.nah, h = 2 + i * 1.3; ctx.fillStyle = an ? ['#6ab0e0', '#6ad0b0', '#a8d860', '#f0c840', '#f08040'][i] : '#4a5468'; ctx.fillRect(x - 11 + i * 4.7, y - h, 3.4, h); } }
  if (W.raschelT > 0) { W.raschelT--; tx('raschel!', W.s.px + 8 - kx / 2, W.s.py - 24 - ky / 2 - (70 - W.raschelT) / 8, { a: 'center', g: 7, c: '#ffffff', schatten: '#2a3a20' }); }
  if (W.ruettel > 0) { W.ruettel--; const r = Math.min(2.4, W.ruettel / 14); cv.style.translate = W.ruettel ? (bildNr % 2 ? r : -r).toFixed(1) + 'px ' + ((bildNr % 3 - 1) * r * 0.7).toFixed(1) + 'px' : ''; } else if (cv.style.translate) cv.style.translate = '';      // translate und nicht transform: damit wird das Bild in die Mitte gerückt
  // Ein neues Ziel wird einmal kurz gezeigt
  if (!sperre && !UI.length && !(W.titelT > 0) && fl('starter')) { const z = zielHier(); if (z !== SP.ziel) { if (SP.ziel !== undefined && z) W.zielT = 260; SP.ziel = z; } }
  if (W.zielT > 0 && !UI.length) { W.zielT--; const y = Math.min(0, (260 - W.zielT) * 1.5 - 44, W.zielT * 1.5 - 44), L = umbruch(zielHier(), 216, 7).slice(0, 3); kasten(4, 4 + y, 232, 17 + L.length * 9, { c: '#fff7e6' }); tx('Neues Ziel', 11, 8 + y, { g: 6, c: '#8a4a2a' }); L.forEach((t, i) => tx(t, 11, 16 + y + i * 9, { g: 7, c: '#3a2618' })); }
}; }
