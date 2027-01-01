'use strict';
// ===================================================================
// NACHHALL  -  Leuchtspur-Duell: Ablauf und Bild. Regeln: js/05p_leuchtspur.js   Rahmen: js/08z_spiele.js
// Der Gastgeber gibt jeden Schritt vor und schickt beide Richtungen, der Gast rechnet denselben Schritt nach. Fehlt dem Gast einer, beginnt die Runde neu.
// Nachrichten: r (neue Runde), s (Schritt), d (Gast will abbiegen), f (Gast hat den Faden verloren), e (Endstand)
// ===================================================================
{
  const R = LEUCHTSPUR, { B, H } = R, TAB = { down: 0, up: 1, left: 2, right: 3 }, Q = 8, X0 = 4, Y0 = 20, ZAEHLEN = 150, ZEIGEN = 110, ganz = (v, b) => Number.isInteger(v) && v >= 0 && v <= b;
  const FARBE = [{ hell: '#fff0c0', voll: '#ff9a3c', tief: '#a83c18', schein: 'rgba(255,140,50,0.22)' }, { hell: '#e4fbff', voll: '#4cc8ff', tief: '#1c5aa8', schein: 'rgba(80,190,255,0.22)' }], ich = (l) => l.wirt ? 0 : 1;

  function runde(l, nr) { l.runde = nr; l.z = R.neu(l.saat, nr); l.spur = l.z.figuren.map(f => [[f.x, f.y]]); l.wunsch = [[], []]; l.vor = ZAEHLEN; l.pause = 0; l.takt = 0; l.sieger = null; }
  const ansage = (l) => S_({ t: 'r', r: l.runde, p: l.punkte }), S_ = (d) => SPIELE.sende(d);
  function schritt(l, a, b) {
    R.schritt(l.z, a, b); l.z.figuren.forEach((f, i) => { if (!f.tot) l.spur[i].push([f.x, f.y]); }); const v = R.vorbei(l.z); if (v === null) return; l.sieger = v; l.pause = ZEIGEN; if (v >= 0) l.punkte[v]++; ton(v === ich(l) ? 79 : 43, 0.3, v === ich(l) ? 'triangle' : 'sawtooth', 0.06);
  }
  function ende(l) { const m = l.punkte[ich(l)], e = l.punkte[1 - ich(l)], sieg = m > e, M = SPIELE.merke('leuchtspur'), n = ZUZWEIT.freund.name; M[sieg ? 'siege' : 'pech'] = (M[sieg ? 'siege' : 'pech'] || 0) + 1; SPIELE.fertig(l, sieg ? 'Gewonnen!' : 'Knapp daneben', m + ' zu ' + e + '. ' + (sieg ? n + ' verlangt bestimmt gleich eine Revanche.' : 'Deine Spur war aber die schönere.'), sieg ? 'gut' : 'rot'); }
  const dran = (l, i) => { const f = l.z.figuren[i], L = l.wunsch[i]; while (L.length) { const d = L.shift(); if (d !== f.d && d !== (f.d ^ 1)) return d; } return f.d; };
  const biege = (l, d) => { const i = ich(l), L = l.wunsch[i]; if (l.pause) return; if (l.wirt) { if (L.length < 3) L.push(d); } else S_({ t: 'd', r: l.runde, d }); };

  SPIELE.neu({
    id: 'leuchtspur', name: 'Leuchtspur', text: 'Jeder zieht eine leuchtende Spur. Wer zuerst irgendwo hineinläuft, verliert die Runde.',
    frage: (o, n) => n + ' fordert dich zum Leuchtspur-Duell heraus. Annehmen?', stand: (e) => e.siege || e.pech ? (e.siege || 0) + ' gewonnen, ' + (e.pech || 0) + ' verloren.' : '',
    regeln: (l) => ['Du ziehst eine ' + (l.wirt ? 'orange' : 'blaue') + ' Spur und bleibst nie stehen. Mit den Richtungen biegst du ab.', 'Spuren, Steine und der Rand beenden die Runde. Wer zuerst ' + R.SIEGE + ' gewinnt, hat gewonnen.'],
    beginne(l) { l.punkte = [0, 0]; runde(l, 0); if (l.wirt) ansage(l); },
    takt(l) {
      if (l.vor > 0) { if (l.vor % 50 === 0) ton(67, 0.1, 'square', 0.04); if (--l.vor === 0) ton(79, 0.2, 'square', 0.05); return; } if (l.pause > 0) { if (--l.pause) return; if (Math.max(...l.punkte) >= R.SIEGE) return ende(l); l.pause = l.wirt ? 0 : 1; if (l.wirt) { runde(l, l.runde + 1); ansage(l); } return; }      // der Gast wartet auf die Ansage
      if (!l.wirt || ++l.takt < R.takt(l.z)) return; l.takt = 0; const n = l.z.n, a = dran(l, 0), b = dran(l, 1); S_({ t: 's', r: l.runde, n, a, b }); schritt(l, a, b);
    },
    taste(l, k) { if (k in TAB) biege(l, TAB[k]); },
    tipp(l, x, y) { const f = l.z.figuren[ich(l)], dx = x - X0 - (f.x + 0.5) * Q, dy = y - Y0 - (f.y + 0.5) * Q; biege(l, f.d < 2 ? (dx < 0 ? 2 : 3) : dy < 0 ? 1 : 0); },      // ein Tipp neben die Figur biegt dorthin ab
    pruefe: (d) => d.t === 'r' && ganz(d.r, 1e4) && Array.isArray(d.p) && d.p.length === 2 && d.p.every(p => ganz(p, R.SIEGE)) ? { t: 'r', r: d.r, p: d.p.slice() } : d.t === 's' && ganz(d.r, 1e4) && ganz(d.n, B * H) && ganz(d.a, 3) && ganz(d.b, 3) ? d : d.t === 'd' && ganz(d.r, 1e4) && ganz(d.d, 3) ? d : d.t === 'f' ? { t: 'f' } : d.t === 'e' && Array.isArray(d.p) && d.p.length === 2 && d.p.every(p => ganz(p, R.SIEGE)) && Math.max(...d.p) === R.SIEGE && d.p[0] !== d.p[1] ? { t: 'e', p: d.p.slice() } : null,
    an(l, d) {
      if (l.phase !== 'laeuft') return; if (l.wirt) { if (d.t === 'd' && d.r === l.runde && !l.pause && l.wunsch[1].length < 3) l.wunsch[1].push(d.d); else if (d.t === 'f' && !l.pause) { runde(l, l.runde + 1); ansage(l); } return; }
      if (d.t === 'r') { if (d.r || l.runde) runde(l, d.r); l.punkte = d.p; } else if (d.t === 's') { if (d.r === l.runde && d.n === l.z.n && !l.pause) { l.vor = 0; schritt(l, d.a, d.b); } else if (d.r !== l.runde || d.n > l.z.n) S_({ t: 'f' }); } else if (d.t === 'e') { l.punkte = d.p; ende(l); }
    },
    melde(l) { if (l.wirt && l.phase === 'ende') S_({ t: 'e', p: l.punkte }); },
    wieder(l) { if (!l.wirt) return; if (!l.pause) runde(l, l.runde + 1); ansage(l); },
    male,
  });

  // ---------- Bild ----------
  let boden = null;
  function bodenBild() {                               // Bis das gemalte Bild da ist, eine Nachtwiese von oben: dunkle Platten mit Fugen, ein paar Funken
    const b = SPIELE.bild('spurboden'); if (b) return b; if (boden) return boden; boden = document.createElement('canvas'); boden.width = B * Q * 2; boden.height = H * Q * 2; const c = boden.getContext('2d'), z = (a, b) => ((a * 7919 + b * 104729) % 1009) / 1009;
    for (let y = 0; y < H; y++) for (let x = 0; x < B; x++) { const v = z(x, y); c.fillStyle = ['#151a3c', '#171d42', '#131838', '#191f48'][Math.floor(v * 4)]; c.fillRect(x * 16, y * 16, 16, 16); c.fillStyle = 'rgba(120,140,220,0.10)'; c.fillRect(x * 16, y * 16, 16, 1); c.fillRect(x * 16, y * 16, 1, 16); if (v > 0.9) { c.fillStyle = 'rgba(180,200,255,0.35)'; c.fillRect(x * 16 + 3 + v * 9 % 9, y * 16 + 5, 1, 1); } }
    return boden;
  }
  function stein(x, y) { const b = SPIELE.bild('steinblock'); if (b) return void ctx.drawImage(b, x, y, Q, Q); ctx.fillStyle = '#0a0c1e'; ctx.fillRect(x, y + 1, Q, Q - 0.5); ctx.fillStyle = '#5c6288'; ctx.fillRect(x + 0.5, y, Q - 1, Q - 2); ctx.fillStyle = '#8a92bc'; ctx.fillRect(x + 0.5, y, Q - 1, 1.5); ctx.fillStyle = '#3c4066'; ctx.fillRect(x + 0.5, y + Q - 3, Q - 1, 1.5); }
  function linie(P, breit, farbe) { ctx.strokeStyle = farbe; ctx.lineWidth = breit; ctx.beginPath(); P.forEach(([x, y], i) => { const a = X0 + (x + 0.5) * Q, b = Y0 + (y + 0.5) * Q; if (i) ctx.lineTo(a, b); else ctx.moveTo(a, b); }); ctx.stroke(); }
  const tierVon = (l, i) => { const t = i === ich(l) ? SP.team[0] : ZUZWEIT.freund && ZUZWEIT.freund.tier; return t ? wesenBild(t.nr, 'f', t.glanz, true) : null; };
  function kopf(l, i) {
    const f = l.z.figuren[i], F = FARBE[i], x = X0 + (f.x + 0.5) * Q, y = Y0 + (f.y + 0.5) * Q, b = tierVon(l, i), puls = Math.sin(bildNr / 6) * 0.8; ctx.fillStyle = F.schein; for (const r of [13 + puls, 9]) { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
    if (f.tot) { ctx.strokeStyle = F.hell; ctx.lineWidth = 1.5; for (let k = 0; k < 8; k++) { const w = k * 0.785, r = 4 + (ZEIGEN - l.pause) % 30 / 3; ctx.beginPath(); ctx.moveTo(x + Math.cos(w) * r, y + Math.sin(w) * r); ctx.lineTo(x + Math.cos(w) * (r + 4), y + Math.sin(w) * (r + 4)); ctx.stroke(); } } if (b) ctx.drawImage(b, x - 9, y - 11, 18, 18); else { ctx.fillStyle = F.hell; ctx.beginPath(); ctx.arc(x, y, 3.4, 0, 7); ctx.fill(); }
  }
  function male(l) {
    const n = ZUZWEIT.freund ? ZUZWEIT.freund.name : '', namen = l.wirt ? [SP.name, n] : [n, SP.name]; ctx.fillStyle = '#0a0d24'; ctx.fillRect(0, 0, 240, 160); ctx.drawImage(bodenBild(), X0, Y0, B * Q, H * Q);
    [0, 1].forEach(i => { const F = FARBE[i], li = !i; tx(namen[i], li ? 6 : 234, 5, { g: 8, a: li ? 'left' : 'right', c: F.hell }); for (let k = 0; k < R.SIEGE; k++) { const x = li ? 84 + k * 10 : 156 - k * 10; ctx.fillStyle = l.punkte[i] > k ? F.voll : '#2a3060'; ctx.beginPath(); ctx.arc(x, 10, 3.2, 0, 7); ctx.fill(); } }); tx(l.z.n ? String(l.z.n) : '', 120, 6, { g: 7, a: 'center', c: '#8a94c8' });
    ctx.lineJoin = ctx.lineCap = 'round'; ctx.strokeStyle = '#6a78c8'; ctx.lineWidth = 1; ctx.strokeRect(X0 - 0.5, Y0 - 0.5, B * Q + 1, H * Q + 1); for (let y = 0; y < H; y++) for (let x = 0; x < B; x++) if (l.z.feld[y * B + x] === 3) stein(X0 + x * Q, Y0 + y * Q);
    ctx.save(); ctx.beginPath(); ctx.rect(X0, Y0, B * Q, H * Q); ctx.clip(); [0, 1].forEach(i => { const F = FARBE[i], P = l.spur[i]; if (P.length < 2) return; linie(P, 11, F.schein); linie(P, 6, F.tief); linie(P, 4, F.voll); linie(P, 1.4, F.hell); }); ctx.restore(); [0, 1].forEach(i => kopf(l, i));
    if (l.vor > 0) { const z = Math.ceil(l.vor / 50); tx(String(z), 120, 66, { g: 30, a: 'center', fett: true, c: '#fff6d0', schatten: '#0a0d24' }); const f = l.z.figuren[ich(l)]; tx('Das bist du', X0 + (f.x + 0.5) * Q + (l.wirt ? 14 : -14), Y0 + f.y * Q - 1, { g: 7, a: l.wirt ? 'left' : 'right', c: FARBE[ich(l)].hell, schatten: '#0a0d24' }); }
    if (l.sieger !== null && l.pause > 1) tx(l.sieger < 0 ? 'Beide zugleich. Zählt nicht.' : l.sieger === ich(l) ? 'Deine Runde!' : 'Runde für ' + n, 120, 78, { g: 13, a: 'center', fett: true, c: l.sieger < 0 ? '#ffffff' : FARBE[l.sieger].hell, schatten: '#0a0d24' });
  }
}
