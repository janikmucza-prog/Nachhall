'use strict';
// ===================================================================
// NACHHALL  -  Glut und Flut: Lampen, Spiegel, Augen, Fenster, das Dunkel und der Strahl. Wohin das Licht fällt, sagt GLUTFLUT.strahl(), hier wird nur gemalt
// Die Stücke heißen im Bogen lampe_rechts/links/oben/unten, spiegel_a (steht wie \) und spiegel_b (wie /), spiegelfest_a/b, auge_zu/auf, fenster. Was dort fehlt, malt ERSATZ
// ===================================================================
{
  const G = GLUTFLUT, LAMPE = { '>': 'rechts', '<': 'links', u: 'oben', v: 'unten' }, ZU = { rechts: [1, 0], links: [-1, 0], oben: [0, -1], unten: [0, 1] };
  const STEIN = ['#3a3446', '#5c5468', '#8a8094', '#b8aeb8'], GOLD = ['#5a3418', '#a8682c', '#e0a848', '#fce4a0'];
  const sockel = (m, x, u) => { m.el(x, u - 3, 12, 5, STEIN[0]); m.el(x, u - 5, 11, 4.5, STEIN[1]); m.el(x, u - 6, 9, 3.4, STEIN[2]); };
  const scheibe = (m, lage, fest) => { const s = lage === 'a' ? 1 : -1, P = (d, h) => [[16 - 10 * s, 6 + d - h], [16 + 10 * s, 20 + d - h], [16 + 10 * s, 28 + d], [16 - 10 * s, 14 + d]]; sockel(m, 16, 40); vieleck(m, P(3, 5), fest ? STEIN[0] : GOLD[0]); vieleck(m, P(2, 3), fest ? STEIN[2] : GOLD[2]); vieleck(m, P(1, 0), '#8cc8e4'); vieleck(m, P(0, -3), '#e4f8ff'); };
  const ERSATZ = {
    spiegel_a: [32, 40, (m) => scheibe(m, 'a')], spiegel_b: [32, 40, (m) => scheibe(m, 'b')], spiegelfest_a: [32, 40, (m) => scheibe(m, 'a', true)], spiegelfest_b: [32, 40, (m) => scheibe(m, 'b', true)],
    fenster: [32, 48, (m) => { m.re(0, 20, 32, 24, STEIN[0]); m.re(0, 24, 32, 16, '#14101e'); for (let x = 4; x < 32; x += 8) { m.re(x, 22, 2, 20, GOLD[1]); m.re(x, 22, 1, 20, GOLD[2]); } m.re(0, 20, 32, 3, STEIN[2]); m.re(0, 41, 32, 3, STEIN[2]); }],
  };
  for (const a of ['zu', 'auf']) ERSATZ['auge_' + a] = [32, 40, (m) => { sockel(m, 16, 40); m.el(16, 20, 14, 10, STEIN[0]); m.el(16, 19, 13, 9, STEIN[2]); if (a === 'zu') { m.re(5, 19, 22, 2, STEIN[0]); m.re(9, 21, 14, 1, STEIN[1]); } else { m.el(16, 19, 10, 6, '#fff4c8'); m.el(16, 19, 4.5, 5, '#e08828'); m.el(16, 19, 2, 3, '#2a1a20'); } }];
  for (const r in ZU) ERSATZ['lampe_' + r] = [32, 40, (m) => { const [a, b] = ZU[r]; sockel(m, 16, 40); m.re(13, 22, 6, 12, GOLD[1]); m.el(16, 19, 10, 10, GOLD[0]); m.el(16, 18, 9, 9, GOLD[2]); m.el(16 + a * 6, 18 + b * 6, 5, 5, GOLD[0]); m.el(16 + a * 6, 18 + b * 6, 4, 4, '#fffbe0'); }];
  const bild = (name) => G.BOGEN.wo[name] ? G.stueck(name) : stoff('gf_ersatz_' + name, () => { const [w, h, f] = ERSATZ[name], m = mal(w, h, 1); f(m); return m.c; });

  // Das Dunkel liegt auf dem Boden. Am Rand läuft es aus, auf hellen Feldern fehlt es
  function dunkel(X, r, hell, kx, ky) {
    r.plan.forEach((z, y) => [...z].forEach((c, x) => {
      if (c !== '#') return; const a = x * 32 - kx, b = y * 32 - ky, an = (p, q) => (r.plan[y + q] || '')[x + p]; if (a < -32 || b < -32 || a > X.canvas.width || b > X.canvas.height) return;
      X.fillStyle = hell.has(x + ',' + y) ? 'rgba(14,8,36,0.16)' : 'rgba(10,6,28,0.84)'; X.fillRect(a, b, 32, 32); if (hell.has(x + ',' + y)) return;
      for (const q of [-1, 1]) { const u = an(0, q); if (u !== '#' && u !== '|') for (let i = 1; i < 4; i++) { X.fillStyle = 'rgba(10,6,28,' + (0.5 - i * 0.13) + ')'; X.fillRect(a, q < 0 ? b - i * 3 : b + 32 + i * 3 - 3, 32, 3); } } }));
  }
  // Der Strahl: je Feld eine halbe Strecke herein und eine hinaus, auf der Höhe der Spiegel
  function strahl(X, L, S, kx, ky, nr) {
    const HOCH = -2, puls = 0.9 + Math.sin(nr / 11) * 0.1, W_ = [[13, 'rgba(255,214,110,' + 0.14 * puls + ')'], [7, 'rgba(255,226,140,' + 0.3 * puls + ')'], [3, 'rgba(255,250,224,0.92)']], mitte = (x, y) => [x * 32 - kx + 16, y * 32 - ky + 16 + HOCH];
    X.save(); X.globalCompositeOperation = 'lighter'; for (const [b, f] of W_) { X.fillStyle = f; const balken = (x0, y0, x1, y1) => X.fillRect(Math.min(x0, x1) - (x0 === x1 ? b / 2 : 0), Math.min(y0, y1) - (y0 === y1 ? b / 2 : 0), Math.abs(x1 - x0) || b, Math.abs(y1 - y0) || b);
      for (const l of L.lampen) { const [x, y] = mitte(l.x, l.y), [a, c] = ZU[LAMPE[l.art]]; balken(x + a * 8, y + c * 8, x + a * 16, y + c * 16); }
      for (const [x, y, e, h] of S.strecke) { const [p, q] = mitte(x, y); balken(p - e[0] * 16, q - e[1] * 16, p, q); if (h) balken(p, q, p + h[0] * 16, q + h[1] * 16); } } X.restore();
    for (const [x, y, e, h] of S.strecke) if (h && h[0] === e[0] && (nr + x * 7 + y * 13) % 46 < 20) { const [p, q] = mitte(x, y), i = (nr + x * 7 + y * 13) % 46; X.fillStyle = 'rgba(255,246,210,' + (0.7 - i / 30) + ')'; X.fillRect(Math.round(p - 8 + i * 0.8), Math.round(q + 6 - i * 0.6), 2, 2); }      // Staub
  }
  G.maleLicht = function (k, X, kx, ky, nr, bew) {
    const r = G.RAEUME[k.glutflut], L = G.lies(r); if (!L.lampen.length) return; const S = G.strahl(), hebel = G.hebel(), steht = (n, x, y) => { const b = bild(n); X.drawImage(b, x * 32 - kx + 16 - (b.width >> 1), y * 32 - ky + 32 - b.height); };
    bew.push({ y: -9989, z() { r.plan.forEach((z, y) => [...z].forEach((c, x) => { if (c === '=') steht('fenster', x, y); })); dunkel(X, r, S.hell, kx, ky); strahl(X, L, S, kx, ky, nr); } });
    for (const l of L.lampen) bew.push({ y: l.y * 32 + 0.2, z: () => steht('lampe_' + LAMPE[l.art], l.x, l.y) });
    for (const s of Object.values(L.spiegel)) bew.push({ y: s.y * 32 + 0.2, z: () => { steht((s.fest ? 'spiegelfest_' : 'spiegel_') + (G.lage(s, hebel) === '/' ? 'b' : 'a'), s.x, s.y); } });
    for (const p in L.augen) { const a = L.augen[p]; bew.push({ y: a.y * 32 + 0.2, z: () => steht(S.augen.has(p) ? 'auge_auf' : 'auge_zu', a.x, a.y) }); }
  };
}
