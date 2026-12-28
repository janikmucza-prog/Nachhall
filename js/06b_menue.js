'use strict';
// ===================================================================
// NACHHALL  -  Menueseiten: Hauptmenue, Team, Werte, Beutel, Briefe, Zeichen, Chronik
// Gemalt wird mit den Stoffen und Symbolen aus 05c_symbole.js. Masse hier: 240 x 160.
// ===================================================================
const CHRONIK_TEXT = INHALT.chronik;
const TINTE = '#3a2618', TINTE2 = '#7a5a3a', HELL = '#fdf0d0', DUNKEL = '#1c0f0a';
function mb(c, x, y) { ctx.drawImage(c, x, y, c.width / 2, c.height / 2); }                  // Bild in feinen Punkten
function mt(s, x, y, o) { tx(s, x, y, Object.assign({ c: HELL, schatten: DUNKEL }, o)); }    // heller Text auf Holz und Leder
// Langer Ortsname auf schmalem Platz: erst nur der Teil nach dem Komma (Schlafzimmer), sonst kleiner, notfalls in zwei Zeilen
function ortsZeilen(s, w, g) { if (breite(s, g) > w && s.includes(', ')) { s = s.slice(s.indexOf(', ') + 2); s = s[0].toUpperCase() + s.slice(1); } return breite(s, g) <= w ? [s] : umbruch(s, w, g - 1); }
function passend(s, w, g) { if (breite(s, g) <= w) return s; while (s.length > 1 && breite(s + '.', g) > w) s = s.slice(0, -1); return s + '.'; }
function goldRahmen(x, y, w, h) { const p = (a, b, c, d, f) => { ctx.fillStyle = f; ctx.fillRect(a, b, c, d); }; for (const [e, f] of [[0, '#3a1e10'], [0.5, '#ffe49a'], [1, '#e0a83e'], [1.5, '#7a4a18']]) { p(x + e, y + e, w - 2 * e, 0.5, f); p(x + e, y + h - e - 0.5, w - 2 * e, 0.5, f); p(x + e, y + e, 0.5, h - 2 * e, f); p(x + w - e - 0.5, y + e, 0.5, h - 2 * e, f); } }
function strich(x, y, w) { ctx.fillStyle = 'rgba(112,70,40,0.45)'; ctx.fillRect(x, y, w, 0.5); }
function reiter(liste, an, x, y, w) { liste.forEach((t, n) => { const q = x + n * (w + 2); mb(holzTafel(w * 2, 28, n === an, n), q, y); mt(t, q + w / 2, y + 3, { a: 'center', g: 7, c: n === an ? '#fff6d8' : '#d8bc94' }); }); }
function reiterBei(px, py, zahl, x, y, w) { const n = Math.floor((px - x) / (w + 2)); return py >= y - 3 && py < y + 16 && n >= 0 && n < zahl ? n : -1; }
function miniMitte(nr, cx, unten, glanz, art) {      // kleine Kreatur, unten buendig aufgestellt
  let c = wesenBild(nr, 'f', glanz, true); const a = ausschnitt(c); if (art === 'skizze') c = skizze(c, 'm' + nr); else if (art === 'riss') c = schattenriss(c, 'm' + nr, '#c4a47a');
  ctx.drawImage(c, a.x, a.y, a.w, a.h, Math.round((cx - a.w / 4) * 2) / 2, unten - a.h / 2, a.w / 2, a.h / 2);
}
function grossMitte(nr, cx, unten, hoch, glanz, art) {
  let c = wesenBild(nr, 'f', glanz); const a = ausschnitt(c); if (art === 'skizze') c = skizze(c, 'g' + nr);
  const oben = Math.max(0, a.h - hoch * 2);          // ragt eine Kreatur heraus, faellt unten nichts weg, nur die Buehne wird voll genutzt
  ctx.drawImage(c, a.x, a.y, a.w, a.h, Math.round((cx - a.w / 4) * 2) / 2, unten - a.h / 2 + oben / 4, a.w / 2, a.h / 2);
}
async function mitKulisse(zeichne, fn) { const w = { zeichne, taste() { } }; UI.push(w); try { return await fn(); } finally { const i = UI.indexOf(w); if (i >= 0) UI.splice(i, 1); } }
function tageszeit() { const f = (SP.zeit % 2400) / 2400; return f < 0.15 || f >= 0.95 ? 'Morgen' : f < 0.5 ? 'Tag' : f < 0.65 ? 'Abend' : 'Nacht'; }

// ---------- Hauptmenue ----------
function menueTafel(start) {
  const E = [['chronik', 'Chronik'], ['team', 'Team'], ['beutel', 'Beutel'], ['briefe', 'Tagebuch'], ['karte', 'Karte und\nAufgaben'], ['zeichen', 'Zeichen'], ['speichern', 'Speichern'], ['ton', 'Optionen'], ['zurueck', 'Zurück']];
  let i = Math.max(0, E.findIndex(e => e[0] === start)); const X = (n) => 86 + (n % 3) * 50, Y = (n) => 7 + Math.floor(n / 3) * 37;
  const geb = Object.keys(SP.gebunden).length, min = Math.floor(SP.zeit / 60);
  return fenster({
    merk: 'hauptmenue', zeiger() { return i; },
    zeichne() {
      mb(holzGrund(1), 0, 0); mb(blattEcke(1, 2), 181, 0); mb(blattEcke(2, 3), 0, 118);
      // Ausweis
      mb(pergament(152, 218, 3), 5, 7); mb(typBuehne('ranke', 60, 68), 11, 13); goldRahmen(10.5, 12.5, 31, 35); ctx.drawImage(figurBild(LOOK.spieler), 0, 0, FIG_W, FIG_H, 18, 20, FIG_W / 2, FIG_H / 2);
      tx(passend(SP.name, 32, 8), 45, 14, { fett: true, c: TINTE }); tx(tageszeit(), 45, 26, { g: 7, c: TINTE2 }); { const O = ortsZeilen(W.karte.titel, 64, 7); if (O.length < 2) tx(O[0], 11, 52, { g: breite(O[0], 7) > 64 ? 6 : 7, c: TINTE }); else O.slice(0, 2).forEach((t, n) => tx(n && O.length > 2 ? passend(t + ' ' + O[2], 64, 6) : t, 11, 48.6 + n * 6.8, { g: 6, c: TINTE })); } strich(11, 63, 64);
      [['Marken', SP.geld], ['Zeichen', SP.zeichen.length], ['Spielzeit', Math.floor(min / 60) + ':' + String(min % 60).padStart(2, '0')]].forEach((z, n) => { tx(z[0], 11, 66 + n * 10, { g: 7, c: TINTE2 }); tx(String(z[1]), 75, 66 + n * 10, { g: 7, a: 'right', c: TINTE }); });
      strich(11, 97.5, 64); tx('Chronik', 11, 99, { g: 6, c: TINTE2 }); tx(geb + '/' + WESEN_ANZAHL, 75, 99, { g: 6, a: 'right', c: TINTE }); balken(12, 109, 62, geb / WESEN_ANZAHL, '#d09030');
      // Tafeln
      E.forEach((e, n) => { const x = X(n), y = Y(n), an = n === i; mb(holzTafel(96, 70, an, n), x, y); ctx.globalAlpha = e[0] === 'team' && !SP.team.length ? 0.4 : 1; const Z = e[1].split('\n'), h = an ? Math.abs(Math.sin(bildNr / 14)) : 0, b = symbolBild(e[0]), k = Z.length > 1 ? 0.8 : 1; ctx.drawImage(b, x + 24 - b.width / 4 * k, y + 1.5 - h, b.width / 2 * k, b.height / 2 * k); ctx.globalAlpha = 1; Z.forEach((t, q) => mt(t, x + 24, y + (Z.length > 1 ? 19 + q * 7 : 24.5), { a: 'center', g: 7, c: an ? '#fff6d8' : '#e4caa2' })); });
      // Team auf einen Blick
      for (let n = 0; n < 6; n++) { const x = 5 + n * 38.5, k = SP.team[n]; mb(holzTafel(74, 74, false, 11 + n), x, 119); if (!k) { if (n - SP.team.length < eierZahl()) { eier.maleKlein(n - SP.team.length, x + 18.5, 146); continue; } ctx.fillStyle = 'rgba(20,10,8,0.35)'; ctx.fillRect(x + 11, 133, 15, 2); continue; } ctx.globalAlpha = k.kp > 0 ? 1 : 0.4; miniMitte(k.nr, x + 18.5, 144, k.glanz); ctx.globalAlpha = 1; balken(x + 6, 148, 25, k.kp / maxKP(k)); }
    },
    tipp(px, py) { if (py >= 119 && SP.team.length) { klick(); return this.fertig('team'); } for (let n = 0; n < E.length; n++) if (px >= X(n) && px < X(n) + 49 && py >= Y(n) && py < Y(n) + 36) { i = n; klick(); return this.fertig(E[n][0]); } },
    taste(k) { const alt = i, z = E.length; if (k === 'left') i = (i + z - 1) % z; else if (k === 'right') i = (i + 1) % z; else if (k === 'up') i = i >= 3 ? i - 3 : Math.min(z - 1, i + 6); else if (k === 'down') i = i + 3 < z ? i + 3 : i % 3; else if (k === 'a') { klick(); return this.fertig(E[i][0]); } else if (k === 'b' || k === 'm') return this.fertig(null); if (alt !== i) ton(76, 0.03, 'square', 0.03); },
  });
}
function hauptMenue() {
  ereignis(async () => {
    for (let was = 'chronik'; ;) {
      was = await menueTafel(was); if (!was || was === 'zurueck') return;
      if (was === 'chronik') await chronikMenue(); else if (was === 'team') { if (SP.team.length) await teamMenue(); } else if (was === 'beutel') await beutelMenue(); else if (was === 'briefe') { await tagebuchMenue(); if (W.wechsel) return; } else if (was === 'zeichen') { const g = await zeichenMenue(); if (g) { await (g === 'Ruf' ? rufen() : windritt()); if (W.ruf || W.wechsel) return; } } else if (was === 'karte') { if (SP.flags.starter) { await kartenMenue(); if (W.wechsel) return; } else await sag('Du hast noch keine Karte. Ilva hat bestimmt eine.'); }
      else if (was === 'speichern') await sag(speichern() ? (WOLKE.bereit ? 'Gespeichert. Der Stand liegt in deinem Claude Konto und wandert mit auf andere Geräte.' : 'Gespeichert. Der Stand liegt in diesem Browser auf diesem Gerät.') + ' Das Spiel speichert auch von selbst.' : 'Speichern ist hier gerade nicht möglich.');
      else if (was === 'ton') await optionenMenue();
    }
  });
}

// ---------- Team ----------
// Getragene Eier (js/08o_eier.js) stehen in den freien Plätzen hinter den Kreaturen. SP.team selbst enthält nie ein Ei
const eierZahl = () => typeof eier !== 'undefined' && eier ? eier.zahl() : 0;
function maleTeam(titel, i, o) {
  mb(holzGrund(2), 0, 0); mt(titel, 8, 3, { fett: true }); if (o && o.gehege) { const an = i === 6; mb(holzTafel(148, 28, an, 9), 162, 1); mt('Gehege: ' + SP.gehege.length, 199, 4, { a: 'center', g: 7, c: an ? '#fff6d8' : '#e4caa2' }); mt(SP.team.length + eierZahl() + ' von 6', 155, 4, { a: 'right', g: 7, c: '#d8bc94' }); } else mt(SP.team.length + eierZahl() + ' von 6', 232, 4, { a: 'right', g: 7, c: '#d8bc94' });
  for (let n = 0; n < 6; n++) {
    const x = 4 + (n % 2) * 118, y = 17 + Math.floor(n / 2) * 47, k = SP.team[n];
    if (!k && n - SP.team.length < eierZahl()) { ctx.globalAlpha = o && o.gehege ? 1 : 0.5; eier.maleTafel(n - SP.team.length, x, y, n === i); ctx.globalAlpha = 1; continue; }      // nur im eigenen Team anwählbar, sonst blass
    if (!k) { mb(holzTafel(228, 90, false, 5), x, y); mt('frei', x + 57, y + 18, { a: 'center', g: 7, c: '#94714c' }); continue; }
    const w = WESEN[k.nr], tot = k.kp <= 0; mb(pergament(228, 90, 20 + n), x, y); mb(typBuehne(w.t1, 68, 74, tot), x + 5, y + 4); miniMitte(k.nr, x + 22, y + 37 - (n === i && !tot ? Math.abs(Math.sin(bildNr / 12)) * 2 : 0), k.glanz, tot ? 'skizze' : '');
    tx(passend(wesenName(k), 66, 8), x + 43, y + 3, { fett: true, c: TINTE }); tx('Lv ' + k.lv, x + 43, y + 14, { g: 7, c: TINTE2 }); mb(typMuenze(w.t1), x + 90, y + 14); if (w.t2) mb(typMuenze(w.t2), x + 100, y + 14);
    balken(x + 44, y + 27, 64, k.kp / maxKP(k)); tx(k.kp + '/' + maxKP(k), x + 109, y + 32, { a: 'right', g: 7, c: TINTE }); if (o && o.passt && !tot) tx(o.passt(k) ? 'passt' : '', x + 43, y + 32, { g: 7, c: '#3a7a3a' }); if (tot || k.zustand) tx(tot ? 'besiegt' : ZUSTAND_NAME[k.zustand.art], x + 43, y + 32, { g: 7, c: '#b83a2c' });
    if (n === i) goldRahmen(x - 1, y - 1, 116, 47);
  }
}
function teamListe(o) {
  o = o || {}; let i = Math.max(0, o.start || 0); const n = SP.team.length + (o.eier ? eierZahl() : 0), G = 6;      // mit o.eier sind auch die Eier wählbar, sonst nur Kreaturen. 6 ist die Tafel zum Gehege
  return fenster({
    merk: 'team', zeiger() { return i; }, zeichne() { maleTeam(o.titel || 'Dein Team', i, o); },
    tipp(px, py) { if (o.gehege && py < 16 && px > 160) { klick(); return this.fertig(G); } const q = Math.floor((py - 17) / 47) * 2 + (px >= 121 ? 1 : 0); if (py < 17 || q >= n) { if (py > 16 && q < SP.team.length + eierZahl()) ton(44, 0.12, 'square', 0.04); return; } i = q; klick(); this.fertig(i); },
    taste(k) { if (o.gehege) { if (i === G) { if (k === 'down' || k === 'left') { i = 0; return; } if (k === 'up') { i = n - 1; return; } } else if (k === 'up' && i < 2) { i = G; return; } } if (k === 'left') i = (i + n - 1) % n; else if (k === 'right') i = (i + 1) % n; else if (k === 'up') i = i >= 2 ? i - 2 : (i + 4 < n ? i + 4 : i + 2 < n ? i + 2 : i); else if (k === 'down') i = i + 2 < n ? i + 2 : (i % 2 || i + 1 >= n || i < 2 ? i % 2 : i + 1); else if (k === 'a') { klick(); this.fertig(i); } else if (k === 'b' && o.ab !== false) this.fertig(-1); },
  });
}
async function teamMenue() {
  for (let i = 0; ;) {
    i = await teamListe({ start: i, gehege: true, eier: true }); if (i < 0) return; if (i === 6) { await gehegeMenue(); i = 0; continue; } if (i >= SP.team.length) { const e = i; await eier.menue(i - SP.team.length, () => maleTeam('Dein Team', e, { gehege: true })); i = Math.min(e, SP.team.length + eierZahl() - 1); continue; } const k = SP.team[i], male = () => maleTeam('Dein Team', i, { gehege: true }), sage = (t) => mitKulisse(male, () => sag(t));
    const j = await mitKulisse(male, () => wahl(['Ansehen', 'Attacken tauschen', 'Nach vorn', 'Platz tauschen', 'Name geben', 'Ins Gehege', 'Zurück'], { x: 60, y: 30, w: 120, zh: 14 }));
    if (j === 0) await statusBild(k, 0, SP.team); else if (j === 1) await statusBild(k, 1, SP.team); else if (j === 2) { SP.team.splice(i, 1); SP.team.unshift(k); i = 0; }
    else if (j === 3) { const n = await teamListe({ titel: 'Mit wem tauschen?', start: i }); if (n >= 0) { [SP.team[i], SP.team[n]] = [SP.team[n], SP.team[i]]; i = n; } } else if (j === 4) await mitKulisse(male, () => umbenennen(k));
    else if (j === 5) { if (SP.team.length < 2) await sage('Ganz allein willst du nicht weitergehen. Eine Kreatur bleibt bei dir.'); else if (!bleibtFit(k)) await sage('Dann könnte niemand in deinem Team mehr kämpfen. Heil erst jemanden.'); else { SP.team.splice(i, 1); SP.gehege.push(k); await sage(wesenName(k) + ' ruht sich jetzt im Gehege aus.'); i = 0; } }
  }
}

// ---------- Werte und Attacken ----------
function attackenText(A) {
  const wer = (e) => e.wen === 'gegner' ? 'Gegner: ' : e.wen === 'team' ? 'Team: ' : 'Selbst: ', ch = (e) => e.chance && e.chance < 100 ? ' (' + e.chance + ' %)' : '';
  const t = A.effekte.map(e => ({ zustand: () => 'Löst ' + ZUSTAND_NAME_LANG(e.wert) + ' aus' + ch(e), wert: () => wer(e) + WERT_NAME[e.wert] + (e.stufen > 0 ? ' +' : ' ') + e.stufen + ch(e), rueckstoss: () => e.prozent + ' % des Schadens als Rückstoß', mehrfach: () => 'Trifft ' + e.min + ' bis ' + e.max + ' Mal', saugen: () => 'Heilt um ' + e.prozent + ' % des Schadens', feld: () => 'Verändert das Feld für ' + e.runden + ' Runden', schild: () => 'Wehrt in dieser Runde alles ab', heilen: () => 'Heilt ' + (e.wen === 'team' ? 'das Team' : 'sich selbst') + ' um ' + e.prozent + ' %', aufladen: () => 'Lädt eine Runde auf', wechsel_erzwingen: () => 'Zwingt den Gegner zum Wechsel', stufen_weitergeben: () => 'Gibt Wertstufen weiter', fest: () => 'Macht immer ' + e.schaden + ' Schaden', kp_rest: () => 'Stärker, je weniger KP übrig sind', nachahmen: () => 'Ahmt die letzte Attacke des Gegners nach', opfer: () => 'Kostet die eigenen Kraftpunkte' }[e.was] || (() => ''))()).filter(Boolean);
  if (A.prio > 0) t.push('Kommt zuerst dran'); else if (A.prio < 0) t.push('Kommt zuletzt dran'); return t.length ? t.join('. ') + '.' : 'Schaden ohne Zusatz.';
}
function ZUSTAND_NAME_LANG(z) { return ZUSTAND_NAME[z] || ({ rueckenwind: 'Rückenwind', wind: 'Rückenwind', ruestung: 'Rüstung', durchbruch: 'Durchbruch', geroell: 'Geröll' })[z] || z; }
// Alles, woran sich eine Kreatur erinnern kann: eigene Liste bis zum heutigen Level, die ihrer frueheren Gestalten und was sie sonst gelernt hat
function merkeAttacke(k, id) { k.kennt = k.kennt || []; if (!k.kennt.includes(id)) k.kennt.push(id); }
function bekannteAttacken(k) {
  const w = WESEN[k.nr], L = k.att.map(a => a.id), dazu = (id) => { if (id && ATTACKEN[id] && !L.includes(id)) L.push(id); }; (k.kennt || []).forEach(dazu);
  for (let q = 0; q <= w.k; q++) { const v = WESEN[w.erste + q], bis = q < w.k && v.evo && v.evo.lv ? Math.min(v.evo.lv, k.lv) : k.lv; for (const e of lernliste(v)) if (e[0] <= bis) dazu(e[1]); if (q) dazu(entwicklungsAttacke(v)); } return L;
}
function setzeAttacke(k, platz, id) {              // schon belegt: Plaetze tauschen. Sonst austauschen, verbrauchte Einsaetze bleiben gemerkt
  const da = k.att.findIndex(a => a.id === id); if (da >= 0) { [k.att[platz], k.att[da]] = [k.att[da], k.att[platz]]; return; }
  k.rest = k.rest || {}; const alt = k.att[platz]; if (alt) { merkeAttacke(k, alt.id); k.rest[alt.id] = alt.e; } k.att[platz] = { id, e: k.rest[id] === undefined ? ATTACKEN[id].einsaetze : k.rest[id] };
}
function attackenWahl(k, platz) {
  const L = bekannteAttacken(k), n = L.length, alt = k.att[platz]; let i = Math.max(0, L.findIndex(id => !k.att.some(a => a.id === id))); const ab = () => Math.max(0, Math.min(n - 6, i - 3));
  return fenster({
    merk: 'tausch', zeiger() { return i; },
    zeichne() {
      mb(holzGrund(2), 0, 0); mt(alt ? 'Platz ' + (platz + 1) + ': ' + ATTACKEN[alt.id].name + ' tauschen gegen' : 'Platz ' + (platz + 1) + ' belegen', 8, 3, { g: 7, fett: true }); mb(pergament(296, 280, 33), 4, 16); mb(pergament(160, 280, 34), 156, 16);
      for (let q = 0; q < Math.min(6, n); q++) { const id = L[ab() + q], A = ATTACKEN[id], y = 21 + q * 21.5, da = k.att.findIndex(a => a.id === id); if (ab() + q === i) { ctx.fillStyle = 'rgba(216,150,60,0.4)'; ctx.fillRect(9, y - 1, 138, 20); } mb(typMuenze(A.typ), 12, y + 4); tx(passend(A.name, 92, 8), 25, y, { fett: true, c: TINTE }); tx(da >= 0 ? 'auf Platz ' + (da + 1) : A.art === 'zustand' ? 'Zustand' : 'Stärke ' + (A.staerke || 'fest'), 25, y + 10, { g: 6, c: da >= 0 ? '#a8402e' : TINTE2 }); }
      if (ab() > 0) tx('▲', 144, 19, { a: 'right', g: 6, c: '#a8402e' }); if (ab() + 6 < n) tx('▼', 144, 144, { a: 'right', g: 6, c: '#a8402e' });
      const A = ATTACKEN[L[i]]; typSchild(A.typ, 162, 22); tx(A.art === 'zustand' ? 'Zustand' : A.art === 'koerperlich' ? 'Körper' : 'Spezial', 196, 23, { g: 6, c: TINTE2 }); umbruch(A.name, 68, 8).forEach((z, q) => tx(z, 162, 34 + q * 10, { fett: true, c: TINTE })); { const V = alt && ATTACKEN[alt.id], neu = V && alt.id !== L[i]; [['Stärke', A.staerke || 0, V && (V.staerke || 0), 'keine'], ['Genau', A.genauigkeit || 0, V && (V.genauigkeit || 0), 'immer'], ['Einsätze', A.einsaetze, V && V.einsaetze, '']].forEach((v, q) => { const c = v[1] || (q === 1 ? 101 : 0), d = v[2] || (q === 1 ? 101 : 0); tx(v[0] + ' ' + (v[1] || (neu && !q ? 0 : v[3])), 162, 55 + q * 10, { g: neu ? 6 : 7, c: !neu || c === d ? TINTE : c > d ? '#2e8a3c' : '#b83a2c' }); if (neu && c !== d) tx('statt ' + (v[2] || (q ? v[3] : 0)), 231, 56 + q * 10, { a: 'right', g: 6, c: TINTE2 }); }); } strich(162, 86, 66); umbruch(attackenText(A), 68, 7).slice(0, 6).forEach((z, q) => tx(z, 162, 88 + q * 9.5, { g: 7, c: TINTE2 }));
    },
    tipp(px, py) { const q = ab() + Math.floor((py - 20) / 21.5); if (px > 150 || py < 20 || q >= n) return; if (q !== i) { i = q; return ton(76, 0.03, 'square', 0.03); } klick(); this.fertig(L[i]); },
    taste(t) { if (t === 'up') { i = (i + n - 1) % n; ton(76, 0.03, 'square', 0.03); } else if (t === 'down') { i = (i + 1) % n; ton(76, 0.03, 'square', 0.03); } else if (t === 'a') { klick(); this.fertig(L[i]); } else if (t === 'b') this.fertig(null); },
  });
}
async function statusBild(k, start, L) {               // L: Liste, durch die man mit hoch und runter blaettert
  for (let s = start || 0, a = 0; ;) {
    const r = await statusSeite(k, s, a, L && L.length > 1); if (!r) return; if (r.weiter) { k = L[(L.indexOf(k) + r.weiter + L.length) % L.length]; s = r.seite; a = 0; continue; } s = 1; a = r.platz; const id = await attackenWahl(k, a); if (id) { setzeAttacke(k, a, id); ton(79, 0.2, 'triangle', 0.07); }
  }
}
function statusSeite(k, seite, a, mehr) {
  const plaetze = Math.min(4, k.att.length + (k.att.length < 4 && bekannteAttacken(k).length > k.att.length ? 1 : 0)), R = ['Werte', 'Attacken', 'Wesen'];
  return fenster({
    merk: 'status',
    zeichne() {
      const w = WESEN[k.nr], g = GEMUET[k.gem], next = epFuerLevel(w.wachs, k.lv + 1), jetzt = epFuerLevel(w.wachs, k.lv);
      mb(holzGrund(2), 0, 0); mb(typBuehne(w.t1, 160, 156), 5, 5); grossMitte(k.nr, 45, 77, 70, k.glanz); goldRahmen(4, 4, 82, 80); mb(typMuenze(w.t1), 8, 8); if (w.t2) mb(typMuenze(w.t2), 18, 8);
      mb(pergament(164, 140, 31), 4, 86); tx(passend(wesenName(k), 68, 9), 10, 90, { g: 9, fett: true, c: TINTE }); tx('Lv ' + k.lv + (k.geschl === 1 ? '  ♂' : k.geschl === 2 ? '  ♀' : ''), 10, 103, { g: 7, c: TINTE2 });
      tx('KP', 10, 114, { g: 7, c: TINTE2 }); tx(k.kp + '/' + maxKP(k), 80, 114, { a: 'right', g: 7, c: TINTE }); balken(11, 125, 68, k.kp / maxKP(k)); tx('Bis Lv ' + (k.lv + 1), 10, 131, { g: 7, c: TINTE2 }); tx(String(Math.max(0, next - k.ep)), 80, 131, { a: 'right', g: 7, c: TINTE }); balken(11, 142, 68, (k.ep - jetzt) / Math.max(1, next - jetzt), '#58a8e0');
      reiter(R, seite, 90, 4, 47); mb(pergament(292, 274, 32), 90, 19); if (mehr && seite !== 1) { tx('▲', 80, 88, { a: 'right', g: 6, c: '#a8402e' }); tx('▼', 80, 96, { a: 'right', g: 6, c: '#a8402e' }); }
      if (seite === 0) {
        tx('Wert', 158, 23, { a: 'right', g: 6, c: TINTE2 }); tx('Anlage', 166, 23, { g: 6, c: TINTE2 }); tx('Übung', 200, 23, { g: 6, c: TINTE2 });
        for (let i = 0; i < 6; i++) { const y = 33 + i * 16, c = g.up !== g.dn && g.up === i ? '#b83a2c' : g.up !== g.dn && g.dn === i ? '#2c5aa0' : TINTE; if (i % 2 === 0) { ctx.fillStyle = 'rgba(150,100,50,0.13)'; ctx.fillRect(95, y - 1, 136, 16); } tx(['Kraftpunkte', 'Angriff', 'Verteid.', 'Sp. Angriff', 'Sp. Abwehr', 'Tempo'][i], 98, y + 2, { c, g: 7 }); tx(String(wertVon(k, i)), 160, y + 1, { a: 'right', fett: true, c: TINTE }); balken(167, y + 5, 26, k.anl[i] / 31, '#e8a030'); balken(201, y + 5, 26, k.ueb[i] / 252, '#58a8e0'); }
        tx('Gemüt ' + g.name, 98, 132, { g: 7, c: TINTE }); tx(g.up === g.dn ? 'Es verändert keinen Wert.' : 'Rot steigt dadurch, Blau sinkt.', 98, 142, { g: 6, c: TINTE2 });
      } else if (seite === 1) {
        k.att.forEach((q, n) => { const A = ATTACKEN[q.id], y = 24 + n * 21; if (n === a) { ctx.fillStyle = 'rgba(216,150,60,0.35)'; ctx.fillRect(95, y - 1, 136, 20); } mb(typMuenze(A.typ), 97, y + 4); tx(passend(A.name, 84, 8), 110, y, { fett: true, c: TINTE }); tx(A.art === 'zustand' ? 'Zustand' : A.art === 'koerperlich' ? 'Körperlich' : 'Speziell', 110, y + 10, { g: 6, c: TINTE2 }); tx(q.e + '/' + A.einsaetze, 228, y + 5, { a: 'right', g: 7, c: q.e ? TINTE : '#b83a2c' }); });
        if (plaetze > k.att.length) { const y = 24 + k.att.length * 21; if (a === k.att.length) { ctx.fillStyle = 'rgba(216,150,60,0.35)'; ctx.fillRect(95, y - 1, 136, 20); } tx('Freier Platz', 110, y + 4, { c: TINTE2 }); }
        tx('A: Attacke tauschen', 162, 146, { a: 'center', g: 6, c: '#a8402e' }); if (a >= k.att.length) return;
        const A = ATTACKEN[k.att[a].id]; strich(97, 110, 132); tx('Stärke ' + (A.staerke || 'keine'), 98, 112, { g: 7, c: TINTE }); tx('Genau ' + (A.genauigkeit || 'immer'), 228, 112, { a: 'right', g: 7, c: TINTE }); umbruch(attackenText(A), 130, 7).slice(0, 2).forEach((z, q) => tx(z, 98, 123 + q * 9.5, { g: 7, c: TINTE2 }));
      } else {
        umbruch(CHRONIK_TEXT[k.nr] || '', 130, 7).slice(0, 5).forEach((z, q) => tx(z, 98, 24 + q * 10, { g: 7, c: TINTE })); strich(97, 77, 132);
        tx('Gemüt', 98, 80, { g: 7, c: TINTE2 }); tx(g.name, 228, 80, { a: 'right', g: 7, c: TINTE }); tx('Vertrauen', 98, 92, { g: 7, c: TINTE2 }); const v = k.vertraut > 200 ? 5 : k.vertraut > 150 ? 4 : k.vertraut > 110 ? 3 : k.vertraut > 60 ? 2 : 1; for (let q = 0; q < 5; q++) { ctx.fillStyle = q < v ? '#c84438' : '#d8bc8c'; const x = 189 + q * 8, y = 94; ctx.fillRect(x, y, 2.5, 2.5); ctx.fillRect(x + 3, y, 2.5, 2.5); ctx.fillRect(x, y + 1, 5.5, 2); ctx.fillRect(x + 1, y + 3, 3.5, 1); ctx.fillRect(x + 2, y + 4, 1.5, 1); }
        tx('Schwach gegen', 98, 106, { g: 7, c: TINTE2 }); schwaechen(w).slice(0, 13).forEach((t, q) => mb(typMuenze(t), 98 + q * 10, 117)); tx('Wegkunst', 98, 128, { g: 6, c: TINTE2 }); umbruch(wegkuensteVon(w).join(', ') || 'keine', 98, 6).slice(0, 2).forEach((t, q) => tx(t, 130, 128 + q * 7.5, { g: 6, c: TINTE })); tx('Entwicklung', 98, 145, { g: 6, c: TINTE2 }); tx(w.evo ? entwicklungsText(w) : 'letzte Stufe', 144, 145, { g: 6, c: TINTE });
      }
    },
    tipp(px, py) { const n = reiterBei(px, py, 3, 90, 4, 47); if (n >= 0) { seite = n; return klick(); } if (mehr && px < 86 && py > 84) return this.fertig({ weiter: py < 120 ? -1 : 1, seite }); if (seite === 1 && px > 92) { const q = Math.floor((py - 23) / 21); if (q >= 0 && q < plaetze) { klick(); if (q === a) return this.fertig({ platz: a }); a = q; } } },
    taste(t) { if (t === 'a' && seite === 1) { klick(); return this.fertig({ platz: a }); } if (t === 'left' || t === 'right' || t === 'a') { seite = (seite + (t === 'left' ? 2 : 1)) % 3; klick(); } else if (t === 'up' || t === 'down') { if (seite === 1) { a = (a + (t === 'up' ? plaetze - 1 : 1)) % plaetze; ton(76, 0.03, 'square', 0.03); } else if (mehr) { ton(76, 0.03, 'square', 0.03); this.fertig({ weiter: t === 'up' ? -1 : 1, seite }); } } else if (t === 'b') this.fertig(); },
  });
}

// ---------- Beutel ----------
const FAECHER = [['siegel', 'Siegel'], ['heilung', 'Heilung'], ['besonderes', 'Besonderes']], BEUTEL_PLATZ = { fach: 0, i: 0 };
function beutelInhalt(f) { return Object.keys(ITEMS).filter(id => SP.beutel[id] && ITEMS[id].fach === FAECHER[f][0]); }
function maleBeutel() {
  const B = BEUTEL_PLATZ, L = beutelInhalt(B.fach), id = L[B.i]; mb(lederGrund(['#3a2014', '#52301e', '#6a4028', '#825234'], 2), 0, 0); mb(symbolBild('beutel'), 8, 5); mt(SP.geld + ' M', 80, 14, { a: 'right', c: '#ffe08a' });
  reiter(FAECHER.map(f => f[1]), B.fach, 88, 6, 47); mb(pergament(292, 262, 41), 88, 23); mb(pergament(156, 238, 42), 6, 35);
  if (!id) { tx('In diesem Fach ist nichts.', 161, 80, { a: 'center', g: 7, c: TINTE2 }); return; }
  ctx.fillStyle = 'rgba(150,100,50,0.18)'; ctx.fillRect(22, 42, 46, 42); ctx.drawImage(dingBild(id), 29, 47, 32, 32); goldRahmen(21, 41, 48, 44); tx(ITEMS[id].name, 45, 88, { a: 'center', fett: true, c: TINTE }); umbruch(ITEMS[id].text, 66, 7).slice(0, 5).forEach((z, q) => tx(z, 12, 101 + q * 9.5, { g: 7, c: TINTE2 }));
  L.forEach((q, n) => { const y = 28 + n * 20; if (n === B.i) { ctx.fillStyle = 'rgba(216,150,60,0.4)'; ctx.fillRect(93, y, 136, 19); } mb(dingBild(q), 96, y + 1.5); tx(ITEMS[q].name, 117, y + 5, { c: TINTE, fett: n === B.i }); tx('x' + SP.beutel[q], 225, y + 5, { a: 'right', g: 7, c: TINTE2 }); if (n) strich(94, y - 0.5, 134); });
}
function beutelSeite() {
  const B = BEUTEL_PLATZ, fach = (n) => { B.fach = (n + 3) % 3; B.i = 0; klick(); }; B.i = Math.max(0, Math.min(B.i, beutelInhalt(B.fach).length - 1));
  return fenster({
    merk: 'beutel', zeiger() { return B.i; }, zeichne: maleBeutel,
    tipp(px, py) { const n = reiterBei(px, py, 3, 88, 6, 47); if (n >= 0) return fach(n); const L = beutelInhalt(B.fach), q = Math.floor((py - 28) / 20); if (px < 90 || py < 28 || q >= L.length) return; if (q !== B.i) { B.i = q; return ton(76, 0.03, 'square', 0.03); } klick(); this.fertig(L[q]); },
    taste(k) { const L = beutelInhalt(B.fach), z = L.length; if (k === 'left') fach(B.fach - 1); else if (k === 'right') fach(B.fach + 1); else if (k === 'b') this.fertig(null); else if (!z) return; else if (k === 'up') { B.i = (B.i + z - 1) % z; ton(76, 0.03, 'square', 0.03); } else if (k === 'down') { B.i = (B.i + 1) % z; ton(76, 0.03, 'square', 0.03); } else if (k === 'a') { klick(); this.fertig(L[B.i]); } },
  });
}
// Heilmittel, gleich ob unterwegs oder im Kampf: erst pruefen, dann anwenden
function hilftNicht(it, k) {
  if (it.weck) return k.kp > 0 ? 'Das hilft nur besiegten Kreaturen.' : ''; if (k.kp <= 0) return wesenName(k) + ' ist besiegt. Das hilft jetzt nicht.';
  if (it.heil) return k.kp >= maxKP(k) ? wesenName(k) + ' ist schon gesund.' : ''; if (it.klar) return k.zustand ? '' : wesenName(k) + ' fehlt nichts.'; return 'Das lässt sich hier nicht benutzen.';
}
function wendeAn(it, k) { if (it.weck) { k.kp = Math.max(1, Math.floor(maxKP(k) / 2)); k.zustand = null; } else if (it.heil) k.kp = Math.min(maxKP(k), k.kp + it.heil); else if (it.klar) k.zustand = null; }
// Beutel im Kampf: liefert den Zug oder nichts, wenn man es sich anders ueberlegt
async function kampfBeutel(wild) {
  for (; ;) {
    const id = await beutelSeite(); if (!id) return null; const it = ITEMS[id], sage = (t) => mitKulisse(maleBeutel, () => sag(t));
    if (it.bind) { if (wild) return { art: 'siegel', id }; await sage('Kreaturen anderer lassen sich nicht binden.'); continue; }
    if (!(it.heil || it.klar || it.weck)) { await sage('Das hilft im Kampf nicht.'); continue; }
    const titel = it.name + ' für wen?', n = await teamListe({ titel, start: Math.max(0, SP.team.indexOf(K.ich.k)) }); if (n < 0) continue;
    const k = SP.team[n], grund = hilftNicht(it, k); if (grund) { await mitKulisse(() => maleTeam(titel, n), () => sag(grund)); continue; } return { art: 'mittel', id, k };
  }
}
async function beutelMenue() {
  for (; ;) {
    const id = await beutelSeite(); if (!id) return; const it = ITEMS[id], sage = (t) => mitKulisse(maleBeutel, () => sag(t)), stein = Object.values(WESEN).some(w => w && w.evo && w.evo.item === it.name);
    if (it.heil || it.klar || it.weck || stein) {
      if (!SP.team.length) { await sage('Du hast noch keine Kreatur dabei.'); continue; }
      for (let n = Math.max(0, SP.team.findIndex(k => stein ? fundPasst(id, k) : !hilftNicht(it, k))); SP.beutel[id];) {       // gleich mehrere nacheinander versorgen
        const o = { titel: it.name + ' (' + SP.beutel[id] + ') für wen?', start: n, passt: stein ? (k) => fundPasst(id, k) : null }; n = await teamListe(o); if (n < 0) break; const k = SP.team[n], amTeam = (t) => mitKulisse(() => maleTeam(o.titel, n, o), () => sag(t));
        if (stein) { if (!fundPasst(id, k)) { await amTeam(wesenName(k) + ' schnuppert daran und niest. Hier passt es nicht.'); continue; } await amTeam(wesenName(k) + ' starrt auf: ' + it.name + '. Es erinnert sich an etwas.'); if (await entwickle(k)) gib(id, -1); break; }
        const grund = hilftNicht(it, k); if (grund) { await amTeam(grund); continue; } wendeAn(it, k); gib(id, -1); k.vertraut = Math.min(255, k.vertraut + 1); ton(76, 0.2, 'triangle', 0.07); await amTeam(wesenName(k) + ' geht es besser.');
      }
    } else if (id === 'brief') await mitKulisse(maleBeutel, () => briefMenue()); else if (it.bind) await sage('Siegel benutzt du im Kampf gegen wilde Kreaturen, dort unter Beutel.'); else await sage('Das lässt sich hier nicht benutzen.');
  }
}

// ---------- Briefe ----------
function briefZeilen(nr, w) {                         // Text und, in roter Tinte, die Kritzeleien am Rand
  const b = INHALT.briefe.find(e => e.nr === nr), out = []; if (!b) return out;
  b.text.replace(/Liebe\(r\)/g, 'Hallo').replace(/\{SPIELER\}/g, SP.name).split(/\[Kritzelei: ([^\]]*)\]/).forEach((t, i) => { t = t.trim(); if (t) for (const z of umbruch(i % 2 ? '~ ' + t + ' ~' : t, w, 7)) out.push([z, i % 2]); }); return out;
}
function maleBrief(nr, x, y, w, h) {
  const b = INHALT.briefe.find(e => e.nr === nr) || {}; mb(pergament(w * 2, h * 2, 50 + nr % 3), x, y); tx('Brief ' + nr, x + 9, y + 7, { fett: true, c: TINTE }); tx(b.fundort || '', x + w - 9, y + 8, { a: 'right', g: 6, c: TINTE2 }); strich(x + 9, y + 19, w - 18);
  briefZeilen(nr, w - 20).forEach((z, q) => tx(z[0], x + (z[1] ? w / 2 : 10), y + 23 + q * 9.5, { g: 7, c: z[1] ? '#b0402e' : TINTE, a: z[1] ? 'center' : 'left' }));
}
function zeigeBrief(nr) {
  return fenster({ merk: 'text:Brief ' + nr, zeichne() { ctx.fillStyle = 'rgba(16,10,16,0.55)'; ctx.fillRect(0, 0, 240, 160); maleBrief(nr, 32, 6, 176, 148); mb(dingBild('brief'), 187, 132); }, taste(k) { if (k === 'a' || k === 'b') { klick(); this.fertig(); } } });
}
async function briefMenue() {
  if (!SP.post.length) return sag('Du hast noch keinen Brief von Ilva gefunden. Sie verliert sie überall.');
  const L = SP.post.slice().sort((a, b) => a - b), n = L.length; let i = 0;
  const ab = () => Math.max(0, Math.min(n - 6, i - 3));
  const male = () => { mb(holzGrund(3), 0, 0); mt('Ilvas Briefe', 8, 4, { fett: true }); mt(n + ' von ' + INHALT.briefe.length, 232, 5, { a: 'right', g: 7, c: '#d8bc94' }); for (let q = 0; q < Math.min(6, n); q++) { const nr = L[ab() + q], y = 18 + q * 23, an = ab() + q === i; mb(holzTafel(132, 44, an, q), 5, y); mb(dingBild('brief'), 9, y + 3); mt('Brief ' + nr, 29, y + 2.5, { g: 7 }); mt(passend((INHALT.briefe.find(e => e.nr === nr) || {}).fundort || '', 38, 6), 29, y + 11.5, { g: 6, c: '#d8bc94' }); } maleBrief(L[i], 76, 18, 159, 137); };
  for (; ;) {
    const j = await fenster({ merk: 'briefe', zeiger() { return i; }, zeichne: male,
      tipp(px, py) { const q = ab() + Math.floor((py - 18) / 23); if (px < 74 && py >= 18 && q < n) { i = q; klick(); } else if (px >= 74) { klick(); this.fertig(i); } },
      taste(k) { if (k === 'up' || k === 'left') { i = (i + n - 1) % n; klick(); } else if (k === 'down' || k === 'right') { i = (i + 1) % n; klick(); } else if (k === 'a') { klick(); this.fertig(i); } else if (k === 'b') this.fertig(-1); } });
    if (j < 0) return; await mitKulisse(male, () => zeigeBrief(L[j]));
  }
}

// ---------- Zeichen ----------
const KLINGEN = ['vier', 'zwei', 'echse', 'drache', 'krebs', 'kaefer', 'vogel', 'vogelflug', 'vogelseite', 'eule', 'langhals', 'ameise', 'fangmaul', 'robbe'];
// Es fliegt nur, wem man es ansieht: Vögel, Drachen mit Flügeln und Wolken, egal welchen Typs. Hasen, Insekten und Pinguine nicht
const FLIEGER = ['vogel', 'vogelflug', 'vogelseite', 'eule', 'stelz', 'drache'], FLIEGT_NICHT = ['Flutrion', 'Haubenzahn'], WOLKEN = ['Flausch', 'Gewittrax', 'Grauschwad'];
const kannFliegen = (w) => WOLKEN.includes(w.name) || (FLIEGER.includes(w.arche) && !FLIEGT_NICHT.includes(w.name));
const WEGKUENSTE = [
  { name: 'Schneise', zeichen: 'Wimmelzeichen', text: 'Ranken durchtrennen', wer: 'Kreaturen mit Klauen oder Klingen', lang: 'Kreaturen mit Klauen oder Klingen durchtrennen Ranken. Stell dich davor und drück A.', kann: (w) => KLINGEN.includes(w.arche) },
  { name: 'Wuchtstoß', lehrt: 'Berta Baumstark', text: 'Felsen wegrollen', wer: 'Kraft, Fels, Erz', lang: 'Kreaturen vom Typ Kraft, Fels oder Erz rollen Felsen weg. Stell dich vor einen Felsen und drück A. Manchmal liegt etwas darunter.', kann: (w) => typIst(w, 'kraft', 'fels', 'erz') },
  { name: 'Schwimmritt', lehrt: 'Rohrbert', text: 'Über Wasser reiten', wer: 'Flut', lang: 'Kreaturen vom Typ Flut tragen dich über Flüsse und Seen. Stell dich ans Ufer und drück A.', kann: (w) => typIst(w, 'flut') },
  { name: 'Leuchten', zeichen: 'Kerzenzeichen', text: 'Dunkles erhellen', wer: 'Licht, Glut, Funke', lang: 'Kreaturen vom Typ Licht, Glut oder Funke machen dunkle Orte von allein heller. Und sie trauen sich in Schächte.', kann: (w) => typIst(w, 'licht', 'glut', 'funke') },
  { name: 'Windritt', zeichen: 'Standzeichen', text: 'Zu Dörfern fliegen', wer: 'Vögel, Drachen, Wolken', nutzen: true, lang: 'Vögel, Wolken und Drachen mit Flügeln fliegen dich zu jedem Rasthaus, das du kennst. Wähl den Windritt im Menü unter Zeichen oder gleich den Ort auf der Karte.', kann: (w) => kannFliegen(w) },
  { name: 'Ruf', zeichen: 'Echozeichen', text: 'Verborgenes finden', wer: 'Schall, Traum', nutzen: true, lang: 'Kreaturen vom Typ Schall oder Traum zeigen dir, wo auf der Karte noch etwas liegt. Auch Vergrabenes. Wähl den Ruf im Menü unter Zeichen.', kann: (w) => typIst(w, 'schall', 'traum') },
  { name: 'Tauchgang', lehrt: 'Vera Gessen', text: 'Hinunter ins Tiefe', wer: 'Flut, ausgewachsen', lang: 'Ausgewachsene Kreaturen vom Typ Flut tauchen mit dir. Am Steg von Fundhafen liegt eine Boje.', kann: (w) => typIst(w, 'flut') && (w.k > 0 || w.n === 1) },
  { name: 'Kletterzug', lehrt: 'Säusel', text: 'Steilwände hinauf', wer: 'Krallen und Greifhände', lang: 'Kreaturen mit Krallen oder Greifhänden ziehen dich steile Wände hinauf. Im Gipfeldorf gibt es eine.', kann: (w) => ['vier', 'zwei', 'echse', 'drache', 'kaefer', 'mantis', 'ameise', 'gnom', 'frosch', 'krake', 'golem'].includes(w.arche) },
];
const typIst = (w, ...T) => T.includes(w.t1) || T.includes(w.t2);
// Die acht Stimmen des alten Liedes. Mit biotop: Hueter einer Halle, davon gibt es genau einen je Biotop. Ohne: Meister, die nur eine Wegkunst lehren
const STIMMEN = [
  { name: 'Wimmelzeichen', biotop: 'Grünwirr', bild: 0, wer: 'Imme', look: 'imme', ort: 'Blätterdach', karte: 'blaetterdach', vers: 'Links gähnt, rechts lacht, die Mitte wacht,', wo: 'Imme wartet in ihrer Halle in Blätterdach.' },
  { flag: 'zeichen_kraft', wer: 'Berta Baumstark', look: 'baeuerin', ort: 'Wurzelheim', karte: 'wurzelheim', vers: 'drei haben zusammen das Feuer bewacht.', wo: 'Berta Baumstark hat in Wurzelheim ihre Ringstube aufgeschlossen, im Süden des Dorfs. Sie lehrt den Wuchtstoß.' },
  { flag: 'zeichen_flut', wer: 'Rohrbert', look: 'koch', ort: 'Lianenfurt', karte: 'lianenfurt', vers: 'Der Erste trug Wurzeln, der Zweite trug Stein,', wo: 'In Lianenfurt, unten rechts, tropft es aus hundert Rohren. Dort lehrt Rohrbert den Schwimmritt.' },
  { name: 'Kerzenzeichen', biotop: 'Nebelmoor', bild: 3, wer: 'Grautvornix', look: 'opa', ort: 'Stelzenried', karte: 'stelzenried', vers: 'der Dritte, der trug allen Atem allein.', wo: 'In Stelzenried sitzt Grautvornix in seiner Halle im Dunkeln. Jemand müsste Licht machen.' },
  { name: 'Standzeichen', biotop: 'Stufenland', bild: 4, wer: 'Granita', look: 'dame', ort: 'Gipfeldorf', karte: 'gipfel', vers: 'Sie trugen es lange, sie trugen es weit', wo: 'Granita wartet in ihrer Halle im Gipfeldorf, hoch oben im Stufenland.' },
  { name: 'Echozeichen', biotop: 'Tieflicht', bild: 5, wer: 'Resa Nanz', look: 'frau', ort: 'Pilzgarten', karte: 'pilzgarten', vers: 'und wurden sehr müde nach sehr langer Zeit.', wo: 'Resa Nanz lauscht in ihrer Halle, im Pilzgarten unter der Erde.' },
  { flag: 'zeichen_fund', wer: 'Vera Gessen', look: 'oma', ort: 'Fundhafen', karte: 'fundhafen', vers: 'Wer findet, der frage. Wer fragt, der hör zu:', wo: 'In Fundhafen, am Hang über dem Steg, hütet Vera Gessen Dinge, die zurückwollen. Sie lehrt den Tauchgang.' },
  { flag: 'zeichen_still', wer: 'Säusel', look: 'saeusel', ort: 'Die Stille', karte: 'stille', vers: 'Der Vierte im Kreis, der sie weckt, das bist du.', wo: 'Säusel lehrt den Kletterzug, aber erst, wenn du alle Zeichen hast und die Geschichte zu Ende erzählt ist. Such sie in der Stille.' },
];
// Eine Halle je Biotop. Neue Biotope haengen ihre mit ZEICHEN.push an, Anleitung in docs/biotop_bauen.md
const ZEICHEN = STIMMEN.filter(z => z.biotop), hatStimme = (z) => z.biotop ? SP.zeichen.includes(z.name) : !!SP.flags[z.flag];
function wegkuensteVon(w) { return WEGKUENSTE.filter(g => g.kann && g.kann(w)).map(g => g.name); }
const kunstDa = (g) => g.lehrt ? hatStimme(STIMMEN.find(z => z.wer === g.lehrt)) : SP.zeichen.includes(g.zeichen);
function zeichenMenue() {
  const Z = ZEICHEN.slice().sort((a, b) => WELT.findIndex(w => w.name === a.biotop) - WELT.findIndex(w => w.name === b.biotop)), n8 = Z.length, SPALTEN = n8 > 8 ? 5 : 4, BR = 112 / SPALTEN, hat = (n) => SP.zeichen.includes(Z[n].name), X = (n) => 12 + (n % SPALTEN) * BR, Y = (n) => 25 + Math.floor(n / SPALTEN) * 32;
  let seite = 0, i = Math.max(0, SP.zeichen.length ? Z.findIndex(z => z.name === SP.zeichen[SP.zeichen.length - 1]) : 0), j = 0;
  return fenster({
    merk: 'zeichen', zeiger() { return seite ? j : i; },
    zeichne() {
      mb(lederGrund(['#16283a', '#1f3a50', '#2a4c66', '#38607c'], 6), 0, 0); reiter(['Zeichen', 'Wegkünste'], seite, 8, 5, 60); mt(seite ? WEGKUENSTE.filter(kunstDa).length + ' von ' + WEGKUENSTE.length : Z.filter((_, n) => hat(n)).length + ' von ' + n8, 230, 8, { a: 'right', g: 7, c: '#ffe08a' });
      if (seite) {
        WEGKUENSTE.forEach((g, n) => { const x = 8 + (n % 2) * 113, y = 24 + Math.floor(n / 2) * 25, frei = kunstDa(g), k = frei && SP.team.find(q => g.kann(WESEN[q.nr])); mb(holzTafel(222, 46, n === j, n), x, y); if (n === j) goldRahmen(x, y, 111, 23); mt(g.name, x + 6, y + 2, { g: 7, fett: true, c: frei ? '#ffe08a' : '#a88c6c' }); mt(!frei ? 'noch nicht' : g.nutzen ? 'mit A' : 'bereit', x + 105, y + 3, { a: 'right', g: 6, c: frei ? '#a4e08c' : '#a88c6c' }); mt(frei && !k ? 'Niemand im Team kann das' : frei ? passend(wesenName(k), 98, 6) + ' kann das' : g.text, x + 6, y + 11.5, { g: 6, c: !frei ? '#94785c' : k ? '#a4e08c' : '#f0a080' }); });
        const g = WEGKUENSTE[j], m = STIMMEN.find(z => g.lehrt ? z.wer === g.lehrt : z.name === g.zeichen) || ZEICHEN.find(z => z.name === g.zeichen); mb(pergament(448, 60, 9), 8, 126); tx(g.text + '. Das können: ' + g.wer + '.', 14, 128, { g: 7, c: TINTE }); tx(kunstDa(g) ? (g.nutzen ? 'A drücken, um es zu benutzen.' : 'Stell dich davor und drück A.') : (g.lehrt ? 'Lehrt ' + m.wer + ', ' : 'Kommt mit dem Zeichen, ') + m.ort + '.', 14, 140, { g: 7, c: TINTE2 }); return;
      }
      Z.forEach((z, n) => { const x = X(n), y = Y(n), b = abzeichenBild(z.bild), r = 'abz' + z.bild; if (n === i) goldRahmen(x - 3, y - 2, 25, 27); if (hat(n)) { mb(b, x + 2, y + 3); if ((bildNr + n * 20) % 150 < 14) { ctx.fillStyle = '#fff'; ctx.fillRect(x + 12, y + 5, 1, 5); ctx.fillRect(x + 10, y + 7, 5, 1); } } else { mb(schattenriss(b, r, '#5a86a4'), x + 2, y + 3.5); mb(schattenriss(b, r, '#122434'), x + 2, y + 3); } });
      const z = Z[i], da = hat(i), g = WEGKUENSTE.find(q => q.zeichen === z.name); mb(pergament(204, 126, 8), 128, 24); tx(z.biotop, 134, 27, { fett: true, c: da ? '#8a4a1a' : TINTE2 }); tx(da ? passend(z.name, 88, 7) : 'Zeichen fehlt noch', 134, 39, { g: 7, c: TINTE }); tx((da ? z.wer : '? ? ?') + ', ' + z.ort, 134, 50, { g: 6, c: TINTE2 }); strich(134, 61, 88); if (g) { tx('Wegkunst', 134, 63, { g: 6, c: TINTE2 }); tx(g.name, 134, 71, { g: 7, c: TINTE }); }
      mb(pergament(448, 116, 9), 8, 95); tx(da ? (z.vers ? 'Aus dem alten Lied' : 'Geschafft') : 'Wo?', 14, 98, { g: 6, c: TINTE2 }); umbruch(da ? (z.vers ? '„' + z.vers + '“' : 'Die Halle von ' + z.biotop + ' ist bezwungen.') : z.wo, 212, 7.5).slice(0, 4).forEach((t, q) => tx(t, 14, 108 + q * 10.5, { g: 7.5, c: TINTE }));
      if (da && STIMMEN.every(hatStimme) && Z.every((_, n) => hat(n))) tx(SP.flags.rat ? 'Du gehörst zum Rat der Hüter.' : 'Das Lied ist komplett. Im Gipfeldorf wartet jemand darauf.', 14, 138, { g: 7, c: '#8a4a1a' });
    },
    tipp(px, py) {
      const n = reiterBei(px, py, 2, 8, 5, 60); if (n >= 0) { seite = n; return klick(); }
      if (!seite) { for (let q = 0; q < n8; q++) if (px >= X(q) - 3 && px < X(q) + BR - 3 && py >= Y(q) - 2 && py < Y(q) + 27) { i = q; klick(); } return; }
      const s = Math.floor((px - 8) / 113), r = Math.floor((py - 24) / 25), q = r * 2 + s; if (s >= 0 && s < 2 && r >= 0 && q < WEGKUENSTE.length && r < 4) { if (q === j) return this.taste('a'); j = q; klick(); }
    },
    taste(k) {
      if (k === 'b' || k === 'm') { klick(); return this.fertig(); } if (k === 'a') { const g = WEGKUENSTE[j]; if (seite && g.nutzen && kunstDa(g)) { klick(); return this.fertig(g.name); } seite = 1 - seite; return klick(); }
      const sp = seite ? 2 : SPALTEN, z = seite ? WEGKUENSTE.length : n8; let n = seite ? j : i; if (k === 'left') { if (!(n % sp) && seite) { seite = 0; return klick(); } n = Math.max(0, n - 1); } else if (k === 'right') { if ((n % sp === sp - 1 || n === z - 1) && !seite) { seite = 1; return klick(); } n = Math.min(z - 1, n + 1); } else if (k === 'up') n = n >= sp ? n - sp : n; else if (k === 'down') n = n + sp < z ? n + sp : n; if (seite) j = n; else i = n; ton(76, 0.03, 'square', 0.03);
    },
  });
}

// ---------- Chronik ----------
let chronikStelle = 1;
function fundorte(name) { const o = []; for (const id in KARTEN) { const w = KARTEN[id].wesen; if (w) for (const a of w.arten) if (a[0] === name) o.push(KARTEN[id].titel + (a[4] === 'nacht' ? ', nachts' : a[4] === 'selten' ? ', selten' : '')); } return o; }
function entwicklungsText(w) { const e = w.evo; return !e ? '' : e.art === 'level' ? 'ab Lv ' + e.lv : e.art === 'nacht' ? 'ab Lv ' + e.lv + ', nachts' : e.art === 'tag' ? 'ab Lv ' + e.lv + ', tags' : e.art === 'vertraut' ? 'durch Vertrauen' : 'mit ' + e.item; }
function chronikMenue() {
  const F = ['Alle', 'Gesehen', 'Gebunden', 'Hier'], HIER = new Set(), ORT = ortAussen(W.karte.id); for (const id in KARTEN) if (KARTEN[id].wesen && (id === W.karte.id || ortAussen(id) === ORT)) for (const a of KARTEN[id].wesen.arten) HIER.add(wesenNr(a[0])); if (typeof RITT !== 'undefined' && RITT[ORT] && hatKunst('Schwimmritt')) for (const a of RITT[ORT]) HIER.add(wesenNr(a[0])); const geb = Object.keys(SP.gebunden).length, ges = Object.keys(SP.gesehen).length, bereit = {};
  let f = 0, L = [], i = 0, seite = 0;
  const setze = (n) => { f = n; const nr = L[i] || chronikStelle; L = []; for (let q = 1; q <= WESEN_ANZAHL; q++) if (n === 0 || (n === 1 ? SP.gesehen[q] : n === 2 ? SP.gebunden[q] : HIER.has(q))) L.push(q); i = Math.max(0, L.indexOf(nr)); };
  const geh = (n) => { if (!L.length) return; const s = i >> 4; i = Math.max(0, Math.min(L.length - 1, n)); chronikStelle = L[i]; ton(s === i >> 4 ? 76 : 64, 0.04, 'square', 0.03); }; setze(0);
  return fenster({
    merk: 'chronik', zeiger() { return i; },
    zeichne() {
      mb(buchBild(), 0, 0); reiter(F, f, 6, 0, 35); mt(f === 3 ? L.filter(q => SP.gebunden[q]).length + ' von ' + L.length + ' gebunden' : geb + ' gebunden  ' + ges + ' gesehen', 235, 2, { a: 'right', g: 6, c: '#e4caa2' });
      if (!L.length) { tx(f === 3 ? 'Hier lebt nichts Wildes.' : 'Hier steht noch nichts.', 65, 74, { a: 'center', g: 7, c: TINTE2 }); return; }
      // linke Seite: Bildtafel
      const ab = (i >> 4) << 4; let neu = 0;
      for (let q = 0; q < 16 && ab + q < L.length; q++) {
        const nr = L[ab + q], x = 17 + (q % 4) * 24, y = 21 + Math.floor(q / 4) * 29.5, sieht = SP.gesehen[nr], hat = SP.gebunden[nr];
        ctx.fillStyle = hat ? 'rgba(255,252,236,0.75)' : 'rgba(150,104,60,0.13)'; ctx.fillRect(x, y, 23, 28); ctx.strokeStyle = 'rgba(112,70,40,0.45)'; ctx.lineWidth = 0.5; ctx.strokeRect(x + 0.25, y + 0.25, 22.5, 27.5);
        if (!bereit[nr] && neu < 2) { wesenBild(nr, 'f', false, true); bereit[nr] = 1; neu++; }           // hoechstens zwei neue Bilder je Takt, damit das Blaettern nicht stockt
        if (bereit[nr]) { ctx.save(); ctx.beginPath(); ctx.rect(x + 0.5, y + 0.5, 22, 20.5); ctx.clip(); miniMitte(nr, x + 11.5, y + 21, false, hat ? '' : sieht ? 'skizze' : 'riss'); ctx.restore(); }
        tx(String(nr).padStart(3, '0'), x + 11.5, y + 21, { a: 'center', g: 5.5, c: hat ? '#a8402e' : TINTE2 }); if (ab + q === i) goldRahmen(x - 1, y - 1, 25, 30);
      }
      const zahl = Math.ceil(L.length / 16); tx('Seite ' + ((i >> 4) + 1) + ' von ' + zahl, 65, 141, { a: 'center', g: 6, c: TINTE2 }); if (ab > 0) tx('◀', 20, 140, { g: 7, c: '#a8402e' }); if (ab + 16 < L.length) tx('▶', 110, 140, { a: 'right', g: 7, c: '#a8402e' });
      // rechte Seite: Eintrag
      const nr = L[i], w = WESEN[nr], sieht = SP.gesehen[nr], hat = SP.gebunden[nr], X = 129, B = 95;
      tx(sieht ? passend(w.name, 72, 9) : '? ? ?', X, 19.5, { g: 9, fett: true, c: TINTE }); tx('Nr. ' + nr, X + B, 21, { a: 'right', g: 6, c: TINTE2 });
      if (!sieht) { mb(typBuehne('schlicht', 190, 120, true), X, 32); goldRahmen(X - 1, 31, B + 2, 62); mt('?', X + B / 2, 43, { a: 'center', g: 30, c: '#f6e6c0', schatten: '#8a6a44' }); umbruch(w.kueken ? 'Noch nicht entdeckt. Im hohen Gras suchst du es vergeblich. Vielleicht raschelt es im Stroh.' : 'Noch nicht entdeckt. Vielleicht raschelt es irgendwo im hohen Gras.', B, 7).forEach((z, q) => tx(z, X, 97 + q * 9, { g: 7, c: TINTE2 })); return; }
      if (seite === 0) {
        mb(typBuehne(w.t1, 190, 120, !hat), X, 32); ctx.save(); ctx.beginPath(); ctx.rect(X, 32, B, 60); ctx.clip(); grossMitte(nr, X + B / 2, 88, 55, false, hat ? '' : 'skizze'); ctx.restore(); goldRahmen(X - 1, 31, B + 2, 62); mb(typMuenze(w.t1), X + 3, 35); if (w.t2) mb(typMuenze(w.t2), X + 13, 35);
        if (hat) ctx.drawImage(dingBild('siegel'), X + B - 14, 79, 16, 16);
        umbruch(hat ? CHRONIK_TEXT[nr] || '' : 'Gesehen, aber noch nicht gebunden. Mit einem Siegel wird aus der Skizze ein Eintrag.', B, 7).slice(0, 6).forEach((z, q) => tx(z, X, 95 + q * 8.6, { g: 7, c: TINTE }));
      } else {
        mb(typMuenze(w.t1), X, 32); tx(TYP_NAME[w.t1], X + 11, 32.5, { g: 7, c: TINTE }); if (w.t2) { mb(typMuenze(w.t2), X + 48, 32); tx(TYP_NAME[w.t2], X + 59, 32.5, { g: 7, c: TINTE }); } strich(X, 43, B);
        tx('Familie', X, 44, { g: 6, c: TINTE2 }); const F2 = familie(w); for (let q = 0; q < F2.length; q++) { const m = F2[q], cx = X + B * (q + 0.5) / F2.length; miniMitte(m, cx, 77, false, SP.gebunden[m] ? '' : SP.gesehen[m] ? 'skizze' : 'riss'); if (m === nr) { ctx.fillStyle = '#c84438'; ctx.fillRect(cx - 5, 78.5, 10, 1); } if (q < F2.length - 1) tx('▶', X + B * (q + 1) / F2.length, 62, { a: 'center', g: 6, c: '#a8402e' }); }
        tx(hat && w.evo ? 'Entwicklung ' + entwicklungsText(w) : hat ? 'Letzte Stufe' : '', X, 81, { g: 6, c: TINTE }); strich(X, 91, B);
        tx('Schwach gegen', X, 92, { g: 6, c: TINTE2 }); if (hat) schwaechen(w).slice(0, 9).forEach((t, q) => mb(typMuenze(t), X + q * 10.5, 101)); else tx('noch unbekannt', X, 101, { g: 7, c: TINTE }); strich(X, 113, B);
        const o = fundorte(w.name); if (!o.length && w.k > 0) o.push('entwickelt sich aus ' + (SP.gesehen[w.erste + w.k - 1] ? WESEN[w.erste + w.k - 1].name : '? ? ?')); if (w.kueken) o.unshift('nur in einem Ei'); if (o.length > 2) o.splice(1, o.length, 'und an ' + (o.length - 1) + ' weiteren Orten'); tx('Fundort', X, 114, { g: 6, c: TINTE2 }); (o.length ? o : ['ein besonderer Ort']).slice(0, 2).forEach((t, q) => tx(passend(t, B, 7), X, 122 + q * 9, { g: 7, c: TINTE }));
      }
      ctx.fillStyle = seite ? '#c4a47a' : '#a8402e'; ctx.fillRect(X + B / 2 - 4, 148, 3, 2); ctx.fillStyle = seite ? '#a8402e' : '#c4a47a'; ctx.fillRect(X + B / 2 + 1, 148, 3, 2);
    },
    tipp(px, py) {
      const r = reiterBei(px, py, 4, 6, 0, 35); if (r >= 0) { setze(r); return klick(); } if (px >= 122) { seite = 1 - seite; return klick(); }
      if (py >= 138) return geh(px < 65 ? i - 16 : i + 16); const s = Math.floor((px - 17) / 24), z = Math.floor((py - 21) / 29.5), n = ((i >> 4) << 4) + z * 4 + s; if (s >= 0 && s < 4 && z >= 0 && z < 4 && n < L.length) { if (n === i) { seite = 1 - seite; klick(); } else geh(n); }
    },
    taste(k) { if (k === 'left') geh(i - 1); else if (k === 'right') geh(i + 1); else if (k === 'up') geh(i - 4); else if (k === 'down') geh(i + 4); else if (k === 'a') { seite = 1 - seite; klick(); } else if (k === 'm') { setze((f + 1) % 4); klick(); } else if (k === 'b') this.fertig(); },
  });
}
