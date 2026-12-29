'use strict';
// ===================================================================
// NACHHALL  -  Gehege, Namen, Waren des Kraemers, Entwicklung durch Funde, Einstellungen. Die Seiten dazu stehen in js/08s_team.js
// ===================================================================
// ---------- Einstellungen: bleiben auf dem Geraet, auch nach dem Neuladen ----------
const OPT = { ton: true, musik: true, text: 1 }, TEXTTEMPO = [['langsam', 0.6], ['normal', 1.2], ['schnell', 2.6], ['sofort', 999]];
try { Object.assign(OPT, JSON.parse(localStorage.getItem('nachhall_opt') || '{}')); } catch (e) { } tonAn = OPT.ton;
function optMerken() { OPT.ton = tonAn; try { localStorage.setItem('nachhall_opt', JSON.stringify(OPT)); } catch (e) { } }

// ---------- Namen eingeben, mit Kreuz, Finger oder Tastatur ----------
const BUCHSTABEN = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z', 'Ä', 'Ö', 'Ü', 'ß', ' ', "'", '1', '2', '3', '4', '←', 'abc', 'OK'];
function namensFeld(titel, vorher, lang) {
  lang = lang || 10; let s = vorher || '', i = 0, gross = null; const N = BUCHSTABEN.length, X = (n) => 12 + (n % 10) * 21.6, Y = (n) => 58 + Math.floor(n / 10) * 22, istGross = () => gross === null ? !s || s.endsWith(' ') : gross, zeig = (b) => b.length === 1 && b !== 'ß' ? (istGross() ? b : b.toLowerCase()) : b;
  const drueck = (f) => { const b = BUCHSTABEN[i]; if (b === 'OK') { const t = s.trim(); if (!t) return ton(44, 0.2, 'square', 0.05); klick(); return f.fertig(t); } if (b === '←') s = s.slice(0, -1); else if (b === 'abc') gross = !istGross(); else if (s.length < lang) { s += zeig(b); if (gross) gross = null; } klick(); };
  return fenster({ buehne: true,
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

// ---------- Der Kraemer. Sein Laden steht in js/08s_kampf_laden.js ----------
// Was der Kraemer hat: seine festen Waren (f.laden) oder das Uebliche, das mit der Geschichte waechst.
function kraemerWaren(f) {
  if (f && f.laden) return f.laden.filter(id => ITEMS[id]);
  let waren = ['siegel', 'heiltee', 'kraeutersud', 'klartee', 'weckwurz']; if (SP.zeichen.length) waren.splice(1, 0, 'silbersiegel'); if (SP.flags.stufen_da) waren.splice(waren.indexOf('kraeutersud') + 1, 0, 'starksud'); if (SP.flags.tief_da) waren.splice(2, 0, 'goldsiegel'); if (SP.flags.stufen_da) waren.push('glutkern', 'flutperle', 'lichtsplitter', 'frostkristall'); return waren;
}

// ---------- Steine, mit denen sich eine Kreatur entwickelt ----------
const fundPasst = (id, k) => { const e = WESEN[k.nr].evo; return !!e && e.art === 'item' && e.item === id; };
