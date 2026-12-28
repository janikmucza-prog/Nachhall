'use strict';
// ===================================================================
// NACHHALL  -  Gehege, Namen, Mengen, Entwicklung durch Funde, Einstellungen
// ===================================================================
// ---------- Einstellungen: bleiben auf dem Geraet, auch nach dem Neuladen ----------
const OPT = { ton: true, musik: true, text: 1 }, TEXTTEMPO = [['langsam', 0.6], ['normal', 1.2], ['schnell', 2.6], ['sofort', 999]];
try { Object.assign(OPT, JSON.parse(localStorage.getItem('nachhall_opt') || '{}')); } catch (e) { } tonAn = OPT.ton;
function optMerken() { OPT.ton = tonAn; try { localStorage.setItem('nachhall_opt', JSON.stringify(OPT)); } catch (e) { } }
async function optionenMenue() {
  const male = () => { mb(holzGrund(1), 0, 0); mt('Optionen', 8, 5, { fett: true }); mt('Fassung ' + SPIEL_V, 232, 6, { a: 'right', g: 7, c: '#d8bc94' }); };
  for (let j = 0; ;) {
    const tasten = getComputedStyle(document.getElementById('steuer')).display !== 'none', an = (v) => v ? 'an' : 'aus';
    const E = [['ton', 'Ton', an(tonAn)], ['musik', 'Musik', an(OPT.musik)], ['text', 'Texte laufen', TEXTTEMPO[OPT.text][0]]].concat(tasten ? [['kreuz', 'Steuerkreuz', an(mitKreuz)]] : [], [['update', 'Nach Update suchen', ''], ['zu', 'Zurück', '']]);
    j = await mitKulisse(male, () => wahl(E.map(e => ({ text: e[1], rechts: e[2] })), { x: 34, y: 34, w: 172, zh: 16, start: j })); if (j < 0 || E[j][0] === 'zu') return; const was = E[j][0];
    if (was === 'ton') { tonAn = !tonAn; if (tonAn) { tonStart(); liedId = null; lied(W.karte.musik); klick(); } else if (liedZeit) clearTimeout(liedZeit); } else if (was === 'musik') OPT.musik = !OPT.musik; else if (was === 'text') { OPT.text = (OPT.text + 1) % TEXTTEMPO.length; optMerken(); await mitKulisse(male, () => sag('So schnell laufen die Texte jetzt über den Bildschirm.')); }
    else if (was === 'kreuz') { setzeKreuz(!mitKreuz); await mitKulisse(male, () => sag(mitKreuz ? 'Das Steuerkreuz ist wieder da.' : 'Das Steuerkreuz ist weg. Wisch über den Bildschirm, um zu laufen.')); } else if (was === 'update') { await updateSuchen(); await mitKulisse(male, () => sag(UPDATE.neu ? 'Fassung ' + UPDATE.neu + ' ist da. Oben in der Leiste kannst du sie laden.' : 'Du hast die neueste Fassung, die ich finden kann: Nummer ' + SPIEL_V + '.')); } optMerken();
  }
}

// ---------- Namen eingeben, mit Kreuz, Finger oder Tastatur ----------
const BUCHSTABEN = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z', 'Ä', 'Ö', 'Ü', 'ß', ' ', "'", '1', '2', '3', '4', '←', 'abc', 'OK'];
function namensFeld(titel, vorher, lang) {
  lang = lang || 10; let s = vorher || '', i = 0, gross = null; const N = BUCHSTABEN.length, X = (n) => 12 + (n % 10) * 21.6, Y = (n) => 58 + Math.floor(n / 10) * 22, istGross = () => gross === null ? !s || s.endsWith(' ') : gross, zeig = (b) => b.length === 1 && b !== 'ß' ? (istGross() ? b : b.toLowerCase()) : b;
  const drueck = (f) => { const b = BUCHSTABEN[i]; if (b === 'OK') { const t = s.trim(); if (!t) return ton(44, 0.2, 'square', 0.05); klick(); return f.fertig(t); } if (b === '←') s = s.slice(0, -1); else if (b === 'abc') gross = !istGross(); else if (s.length < lang) { s += zeig(b); if (gross) gross = null; } klick(); };
  return fenster({
    merk: 'name', zeiger() { return i; },
    zeichne() {
      mb(holzGrund(1), 0, 0); mt(titel, 8, 5, { fett: true }); mb(pergament(300, 48, 91), 45, 22); for (let q = 0; q < lang; q++) { ctx.fillStyle = q === s.length ? '#b0402e' : '#c0a070'; ctx.fillRect(120 - lang * 6 + q * 12 + 1.5, 40, 9, 1); if (s[q]) tx(s[q], 120 - lang * 6 + q * 12 + 6, 28, { a: 'center', g: 10, fett: true, c: TINTE }); }
      BUCHSTABEN.forEach((b, n) => { const breit2 = b.length > 1 ? 21 : 20; mb(holzTafel(breit2 * 2, 40, n === i, n), X(n), Y(n)); mt(b === ' ' ? '␣' : b === 'abc' ? (istGross() ? 'abc' : 'ABC') : zeig(b), X(n) + breit2 / 2, Y(n) + 5, { a: 'center', g: b.length > 1 ? 7 : 9, c: b === 'OK' ? '#a4e08c' : n === i ? '#fff6d8' : '#e4caa2' }); }); mt('B löscht. Ohne Namen bricht B ab.', 120, 148, { a: 'center', g: 6, c: '#d8bc94' });
    },
    tipp(px, py) { const c = Math.floor((px - 11) / 21.6), r = Math.floor((py - 57) / 22), n = r * 10 + c; if (c < 0 || c > 9 || r < 0 || n >= N) return; i = n; drueck(this); },
    taste(k) { if (k === 'left') i = (i + N - 1) % N; else if (k === 'right') i = (i + 1) % N; else if (k === 'up') i = i >= 10 ? i - 10 : Math.min(N - 1, i + 30); else if (k === 'down') i = i + 10 < N ? i + 10 : i >= 30 ? i % 10 : N - 1; else if (k === 'a') return drueck(this); else if (k === 'm') { i = N - 1; } else if (k === 'b') { if (!s) return this.fertig(null); s = s.slice(0, -1); klick(); return; } ton(76, 0.03, 'square', 0.03); },
  });
}
async function umbenennen(k) { const n = await namensFeld('Wie soll ' + wesenName(k) + ' heißen?', k.ruf || ''); if (n === null) { if (k.ruf) { k.ruf = null; await sag('Es heißt jetzt wieder ' + WESEN[k.nr].name + '.'); } return; } k.ruf = n === WESEN[k.nr].name ? null : n; await sag(n + '! ' + ['Es hebt den Kopf. Der Name passt.', 'Es wiederholt ihn leise. Ungefähr.', 'Es dreht sich einmal im Kreis.'][zufall(3)]); }

// ---------- Gehege ----------
const GEHEGE_WAHL = { art: 0 }, bleibtFit = (ohne, dazu) => SP.team.some(q => q !== ohne && q.kp > 0) || !!(dazu && dazu.kp > 0);
function gehegeListe() { const L = SP.gehege.slice(); return GEHEGE_WAHL.art === 0 ? L.reverse() : GEHEGE_WAHL.art === 1 ? L.sort((a, b) => b.lv - a.lv || a.nr - b.nr) : L.sort((a, b) => a.nr - b.nr || b.lv - a.lv); }
function maleGehege(L, i) {
  const n = L.length, ab = Math.floor(i / 20) * 20; mb(holzGrund(4), 0, 0); mt('Gehege', 8, 3, { fett: true }); reiter(['Neu', 'Level', 'Nummer'], GEHEGE_WAHL.art, 62, 1, 38); mt(String(n), 234, 4, { a: 'right', g: 7, c: '#d8bc94' }); mb(pergament(302, 280, 93), 4, 17); mb(pergament(156, 280, 94), 158, 17);
  if (!n) { umbruch('Noch ist es leer. Wenn dein Team voll ist, kommen neue Kreaturen hierher.', 130, 7).forEach((t, q) => tx(t, 14, 34 + q * 10, { g: 7, c: TINTE2 })); return; }
  for (let q = 0; q < 20 && ab + q < n; q++) { const k = L[ab + q], x = 8 + (q % 5) * 28.6, y = 21 + Math.floor(q / 5) * 31; ctx.fillStyle = 'rgba(255,252,236,0.7)'; ctx.fillRect(x, y, 27.5, 30); ctx.strokeStyle = 'rgba(112,70,40,0.45)'; ctx.lineWidth = 0.5; ctx.strokeRect(x + 0.25, y + 0.25, 27, 29.5); ctx.save(); ctx.beginPath(); ctx.rect(x + 0.5, y + 0.5, 26.5, 23); ctx.clip(); miniMitte(k.nr, x + 13.7, y + 23, k.glanz, k.kp > 0 ? '' : 'skizze'); ctx.restore(); tx('Lv ' + k.lv, x + 13.7, y + 22.5, { a: 'center', g: 5.5, c: '#a8402e' }); if (k.glanz) tx('✦', x + 2, y, { g: 6, c: '#d8921c' }); if (ab + q === i) goldRahmen(x - 1, y - 1, 29.5, 32); }
  if (n > 20) tx('Seite ' + (ab / 20 + 1) + ' von ' + Math.ceil(n / 20), 80, 146, { a: 'center', g: 6, c: TINTE2 });
  const k = L[i], w = WESEN[k.nr]; mb(typBuehne(w.t1, 132, 88), 164, 23); grossMitte(k.nr, 197, 64, 40, k.glanz); goldRahmen(163, 22, 68, 46); tx(passend(wesenName(k), 66, 8), 164, 70, { fett: true, c: TINTE }); tx('Lv ' + k.lv + (k.geschl === 1 ? ' ♂' : k.geschl === 2 ? ' ♀' : ''), 164, 81, { g: 7, c: TINTE2 }); mb(typMuenze(w.t1), 210, 80); if (w.t2) mb(typMuenze(w.t2), 220, 80); balken(165, 93, 64, k.kp / maxKP(k)); tx(k.kp + '/' + maxKP(k), 230, 97, { a: 'right', g: 6, c: TINTE }); if (k.ruf) tx(passend(w.name, 40, 6), 164, 97, { g: 6, c: TINTE2 });
  strich(164, 106, 66); tx('Wegkünste', 164, 107, { g: 6, c: TINTE2 }); umbruch(wegkuensteVon(w).join(', ') || 'keine', 67, 6).slice(0, 4).forEach((t, q) => tx(t, 164, 115 + q * 8, { g: 6, c: TINTE })); tx('A: auswählen', 164, 147, { g: 6, c: '#b0402e' });
}
async function gehegeMenue() {
  for (let i = 0; ;) {
    const L = gehegeListe(); i = Math.max(0, Math.min(i, L.length - 1));
    const r = await fenster({
      merk: 'gehege', zeiger() { return i; }, zeichne() { maleGehege(L, i); },
      tipp(px, py) { const n = reiterBei(px, py, 3, 62, 1, 38); if (n >= 0) { GEHEGE_WAHL.art = n; klick(); return this.fertig('neu'); } const s = Math.floor((px - 8) / 28.6), z = Math.floor((py - 21) / 31), q = Math.floor(i / 20) * 20 + z * 5 + s; if (py > 144 && px < 154 && L.length > 20) { i = (Math.floor(i / 20) + 1) * 20 >= L.length ? 0 : (Math.floor(i / 20) + 1) * 20; return klick(); } if (px >= 158 && L.length) { klick(); return this.fertig(L[i]); } if (s < 0 || s > 4 || z < 0 || z > 3 || q >= L.length) return; klick(); if (q === i) return this.fertig(L[i]); i = q; },
      taste(k) { const n = L.length; if (k === 'b') return this.fertig(null); if (k === 'm') { GEHEGE_WAHL.art = (GEHEGE_WAHL.art + 1) % 3; klick(); return this.fertig('neu'); } if (!n) return; if (k === 'a') { klick(); return this.fertig(L[i]); } const alt = i; if (k === 'left') i = (i + n - 1) % n; else if (k === 'right') i = (i + 1) % n; else if (k === 'up') i = Math.max(0, i - 5); else if (k === 'down') i = Math.min(n - 1, i + 5); if (alt !== i) ton(76, 0.03, 'square', 0.03); },
    });
    if (!r) return; if (r === 'neu') { i = 0; continue; } const kul = () => maleGehege(L, i), sage = (t) => mitKulisse(kul, () => sag(t));
    const j = await mitKulisse(kul, () => wahl(['Ins Team holen', 'Ansehen', 'Name geben', 'Freilassen', 'Zurück'], { x: 40, y: 40, w: 112, zh: 14 }));
    if (j === 0) {
      if (SP.team.length < teamPlatz()) { SP.gehege.splice(SP.gehege.indexOf(r), 1); SP.team.push(r); ton(79, 0.2, 'triangle', 0.07); await sage(wesenName(r) + ' ist jetzt in deinem Team.'); continue; }
      const n = await teamListe({ titel: 'Gegen wen tauschen?' }); if (n < 0) continue; const weg = SP.team[n]; if (!bleibtFit(weg, r)) { await sage('Dann könnte niemand in deinem Team mehr kämpfen. Heil erst jemanden.'); continue; }
      SP.gehege[SP.gehege.indexOf(r)] = weg; SP.team[n] = r; ton(79, 0.2, 'triangle', 0.07); await sage(wesenName(r) + ' kommt mit. ' + wesenName(weg) + ' ruht sich im Gehege aus.');
    } else if (j === 1) await statusBild(r, 0, L); else if (j === 2) await mitKulisse(kul, () => umbenennen(r));
    else if (j === 3) { const p = mitKulisse(kul, async () => { const t = sag('Soll ' + wesenName(r) + ' wirklich gehen? Das lässt sich nicht zurücknehmen.'); await pause(1); const f = UI[UI.length - 1]; f.taste = () => { }; const a = await wahl(['Nein, bleib hier', 'Ja, freilassen'], { x: 126, y: 78, w: 110 }); f.fertig(); await t; return a === 1; }); if (await p) { SP.gehege.splice(SP.gehege.indexOf(r), 1); ton(60, 0.4, 'triangle', 0.06); await sag(wesenName(r) + ' dreht sich noch einmal um. Dann raschelt es, und es ist weg.'); } }
  }
}

// ---------- Mengen, fuer den Laden ----------
function mengenWahl(titel, max, preis, was) {
  let n = 1; const dazu = (d) => { const a = n; n = Math.max(1, Math.min(max, n + d)); ton(a === n ? 44 : 76, 0.03, 'square', 0.03); }, K4 = [[-10, 62], [-1, 86], [1, 130], [10, 154]];
  return fenster({ merk: 'menge', zeiger() { return n; }, zeichne() { kasten(50, 44, 140, 62); tx(titel, 120, 49, { a: 'center', fett: true, c: '#2a2438' }); for (const [d, x] of K4) { kasten(x, 64, 22, 16, { c: '#fff7e6' }); tx((d > 0 ? '+' : '') + d, x + 11, 68, { a: 'center', g: 7, c: '#8a4a2a' }); } tx(String(n), 119, 66, { a: 'center', g: 10, fett: true, c: '#2a2438' }); tx(was + ' für ' + n * preis + ' M', 120, 88, { a: 'center', g: 7, c: '#6a5a4a' }); },
    tipp(px, py) { if (py >= 60 && py < 84) { const t = K4.find(([, x]) => px >= x - 1 && px < x + 23); if (t) return dazu(t[0]); } if (py >= 84 && py < 108 && px > 50 && px < 190) { klick(); return this.fertig(n); } if (py < 42 || py > 110) this.fertig(0); },
    taste(k) { if (k === 'up') dazu(1); else if (k === 'down') dazu(-1); else if (k === 'right') dazu(10); else if (k === 'left') dazu(-10); else if (k === 'a') { klick(); this.fertig(n); } else if (k === 'b') this.fertig(0); } });
}
// Der Kraemer kauft auch an. f.laden: feste Waren (die Kraemer der vier spaeten Laender), dazu f.name, f.text (Begruessung) und f.tschuess
EREIGNIS.kraemer = async function (f) {
  const eigen = f && f.laden, wer = eigen && f.name || 'Krämer'; await rede(eigen && f.text || HAUSGRUSS[W.karte.id] || 'Siegel, Tee und Sud. Was darf es sein?', wer); const info = (id, n) => { kasten(0, 116, 240, 44); umbruch(ITEMS[id].text, 222).slice(0, 2).forEach((z, q) => tx(z, 9, 121 + q * 11)); tx('Im Beutel: ' + (SP.beutel[id] || 0), 9, 146, { g: 7, c: '#6a5a4a' }); };
  for (let was = 0; ;) {
    was = await wahl(['Kaufen', 'Verkaufen', 'Auf Wiedersehen'], { x: 126, y: 60, w: 110, zh: 14, start: was, titel: 'Geld: ' + SP.geld + ' M' }); if (was < 0 || was > 1) break;
    for (let i = 0; ;) {
      let waren = ['siegel', 'heiltee', 'kraeutersud', 'klartee', 'weckwurz']; if (SP.zeichen.length) waren.splice(1, 0, 'silbersiegel'); if (SP.flags.stufen_da) waren.splice(waren.indexOf('kraeutersud') + 1, 0, 'starksud'); if (SP.flags.tief_da) waren.splice(2, 0, 'goldsiegel'); if (SP.flags.stufen_da) waren.push('glutkern', 'flutperle', 'lichtsplitter', 'frostkristall'); if (eigen) waren = eigen.filter(id => ITEMS[id]);
      const L = was ? Object.keys(ITEMS).filter(id => SP.beutel[id] && ITEMS[id].preis) : waren, preis = (id) => was ? Math.floor(ITEMS[id].preis / 2) : ITEMS[id].preis; if (!L.length) { await rede('Du hast nichts dabei, was ich brauchen könnte.', wer); break; }
      i = await wahl(L.map(id => ({ text: ITEMS[id].name, rechts: preis(id) + ' M' })).concat([{ text: 'Zurück' }]), { x: 96, y: 10, w: 140, start: Math.min(i, L.length), titel: (was ? 'Verkaufen' : 'Kaufen') + '   Geld: ' + SP.geld + ' M', info(n) { if (L[n]) info(L[n]); } }); if (i < 0 || i >= L.length) break;
      const id = L[i], p = preis(id), max = was ? SP.beutel[id] : Math.min(99, Math.floor(SP.geld / p)); if (max < 1) { await rede('Dafür reicht dein Geld nicht.', wer); continue; }
      const n = max > 1 ? await mengenWahl(ITEMS[id].name, max, p, was ? 'Verkaufen' : 'Kaufen') : (await frage(ITEMS[id].name + ' für ' + p + ' Marken ' + (was ? 'verkaufen?' : 'kaufen?'), wer)) ? 1 : 0; if (!n) continue; SP.geld += was ? n * p : -n * p; gib(id, was ? -n : n); ton(84, 0.08, 'square', 0.05); await pause(4); ton(88, 0.12, 'square', 0.05);
    }
  }
  await rede(eigen && f.tschuess || 'Beehre mich bald wieder.', wer);
};

// ---------- Funde, die eine Kreatur sich erinnern lassen ----------
const fundPasst = (id, k) => { const e = WESEN[k.nr].evo; return !!e && e.art === 'item' && e.item === ITEMS[id].name; };
