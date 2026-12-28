'use strict';
// ===================================================================
// NACHHALL  -  Stoffe und Symbole der Menues: Holz, Pergament, Leder, das Buch der Chronik,
// Zeichen der Typen, Dinge im Beutel, Symbole im Hauptmenue. Alles eigene Malroutinen, nichts geladen.
// Masse in feinen Bildpunkten (480 x 320 fuellt den Schirm).
// ===================================================================
const STOFF = {};
function stoff(key, fn) { return STOFF[key] || (STOFF[key] = fn()); }
const RASTER4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function tonVon(P, v, x, y, stark) { const t = Math.floor(v * P.length + ((RASTER4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * (stark === undefined ? 0.7 : stark)); return P[t < 0 ? 0 : t >= P.length ? P.length - 1 : t]; }
const misch = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t].map(Math.round);
const hexVon = (c) => '#' + c.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
function vieleck(m, p, col) {                  // gefuelltes Vieleck, p = [[x, y], ...]
  const ys = p.map(q => q[1]), y0 = Math.floor(Math.min(...ys)), y1 = Math.ceil(Math.max(...ys));
  for (let y = y0; y < y1; y++) {
    const s = []; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], yy = y + 0.5; if ((a[1] <= yy) !== (b[1] <= yy)) s.push(a[0] + (yy - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); }
    s.sort((a, b) => a - b); for (let i = 0; i + 1 < s.length; i += 2) { const a = Math.round(s[i]), b = Math.round(s[i + 1]); if (b > a) m.re(a, y, b - a, 1, col); }
  }
}

// ---------- Stoffe ----------
const HOLZ_TON = ['#25160f', '#352016', '#462b1c', '#573824', '#69462d', '#7b5538'].map(farbe3);
const PERG_TON = ['#c9a873', '#dcc290', '#e9d5a8', '#f1e2ba', '#f7ecca', '#fbf3d8'].map(farbe3);
function maser(x, y, seed, brett) { return rausch2((x + brett * 137) / 11, y + rausch2(x, y, 70, seed + 9) * 16, 2.6, seed + brett) * 0.62 + rausch2((x + brett * 91) / 3, y, 5, seed + 40 + brett) * 0.38; }
function holzGrund(seed, hell) {               // Dielen, zum Rand hin dunkler
  return stoff('holz' + seed + (hell || 0), () => formBild(480, 320, (x, y) => {
    const b = Math.floor((y + 14) / 46), ly = (y + 14) - b * 46, st = 60 + Math.floor(hashI(b, 1, seed) * 360);
    if (ly === 0) return [18, 10, 9]; if (x === st) return [22, 13, 10];
    let v = 0.22 + maser(x, y, seed, b) * 0.62 + (hashI(b, 7, seed) - 0.5) * 0.14 + (hell || 0);
    if (ly === 1 || x === st + 1) v += 0.16; if (ly > 42) v -= 0.12;
    const kx = 40 + hashI(b, 3, seed) * 400, ky = b * 46 - 14 + 23, d = Math.hypot((x - kx) / 2.2, y - ky); if (hashI(b, 5, seed) > 0.4 && d < 10) v = 0.12 + (Math.floor(d / 2) % 2) * 0.22 + d * 0.02;
    for (const nx of [st - 7, st + 7]) for (const ny of [12, 34]) if (Math.abs(x - nx) < 2 && Math.abs(ly - ny) < 2) return x < nx && ly < ny ? [150, 132, 112] : [58, 46, 42];
    v -= Math.max(0, Math.hypot((x - 240) / 300, (y - 160) / 210) - 0.55) * 0.5;
    return tonVon(HOLZ_TON, v, x, y);
  }));
}
function pergament(w, h, seed) {               // Blatt mit Fasern, Flecken und angegriffenem Rand
  return stoff('perg' + w + 'x' + h + '_' + (seed || 1), () => {
    const s = seed || 1, flecken = []; for (let i = 0; i < 3; i++) flecken.push([hashI(i, 1, s) * w, hashI(i, 2, s) * h, 10 + hashI(i, 3, s) * 26]);
    return formBild(w, h, (x, y) => {
      const e = Math.min(x, y, w - 1 - x, h - 1 - y), zacke = Math.floor(rausch2(x, y, 5, s + 3) * 3.2); if (e < zacke - 1) return null;
      const ecke = Math.min(x, w - 1 - x) + Math.min(y, h - 1 - y); if (ecke < 3) return null;
      if (e < zacke) return [104, 74, 44]; if (e < zacke + 1) return PERG_TON[0];
      let v = 0.5 + (rausch2(x, y, 44, s) - 0.5) * 0.5 + (rausch2(x, y, 11, s + 1) - 0.5) * 0.3; if (e < 9) v -= (9 - e) * 0.035;
      for (const f of flecken) { const d = Math.hypot(x - f[0], y - f[1]) / f[2]; if (d < 1 && d > 0.86) v -= 0.07; else if (d < 1) v -= 0.03; }
      if (hashI(x >> 2, y, s + 5) > 0.985) v -= 0.12;
      return tonVon(PERG_TON, v, x, y, 0.5);
    });
  });
}
// Holztafel: Kachel im Menue. an = gewaehlt
function holzTafel(w, h, an, seed) {
  return stoff('tafel' + w + 'x' + h + (an ? 'a' : '') + (seed || 0), () => formBild(w, h, (x, y) => {
    const e = Math.min(x, y, w - 1 - x, h - 1 - y), ecke = Math.min(x, w - 1 - x) + Math.min(y, h - 1 - y); if (ecke < 4) return null;
    if (e < 1 || ecke < 5) return [30, 17, 13]; const licht = x + y < (w - 1 - x) + (h - 1 - y);
    if (an && e < 4) return e === 3 ? [120, 74, 24] : licht ? (e === 1 ? [255, 236, 160] : [246, 204, 98]) : (e === 1 ? [190, 132, 46] : [222, 168, 66]);
    if (e < 4) return HOLZ_TON[licht ? (e === 1 ? 5 : 4) : (e === 1 ? 1 : 2)];
    if (e < 5) return [36, 21, 15];
    if (h > 60) for (const nx of [8, w - 9]) for (const ny of [8]) { const dx = x - nx, dy = y - ny; if (Math.abs(dx) + Math.abs(dy) < 3 && Math.abs(dx) < 2 && Math.abs(dy) < 2) return dx + dy < 0 ? [240, 214, 140] : dx + dy > 1 ? [110, 78, 34] : [198, 152, 70]; }
    let v = 0.42 + maser(x, y, 60 + (seed || 0), 1) * 0.5 + (an ? 0.2 : 0) - (y / h) * 0.12; return an ? misch(tonVon(HOLZ_TON, v, x, y), [214, 150, 76], 0.28) : tonVon(HOLZ_TON, v, x, y);
  }));
}
function lederGrund(farben, seed) {            // genarbtes Leder mit Naht, fuer Beutel und Einband
  return stoff('leder' + farben.join('') + seed, () => { const P = farben.map(farbe3); return formBild(480, 320, (x, y) => {
    const e = Math.min(x, y, 479 - x, 319 - y); if (e === 5 || e === 7) return P[0]; if (e === 6) return ((x + y) % 9) < 6 ? [228, 196, 140] : P[0];
    let v = 0.35 + (rausch2(x, y, 90, seed) - 0.5) * 0.5 + (rausch2(x, y, 4, seed + 1) - 0.5) * 0.42 + (hashI(x, y, seed) > 0.94 ? -0.18 : 0); v -= Math.max(0, Math.hypot((x - 240) / 300, (y - 160) / 220) - 0.5) * 0.5;
    return tonVon(P, v, x, y);
  }); });
}
// Blattwerk fuer die Ecken. ecke: 0 links oben, 1 rechts oben, 2 links unten, 3 rechts unten
function blattEcke(ecke, seed) {
  return stoff('ecke' + ecke + '_' + seed, () => {
    const w = 118, h = 84, r = mulberry(seed * 77 + 5), L = [];
    for (let i = 0; i < 15; i++) { const t = i / 14, ran = r(); const x = i % 2 ? 4 + ran * 88 * (1 - t * 0.2) : r() * 14, y = i % 2 ? r() * 13 : 4 + ran * 60; L.push([x, y, Math.atan2(20 + y, 18 + x) + (r() - 0.5) * 1.5, 15 + r() * 13, Math.floor(r() * 3)]); }
    const P = [['#123a2c', '#1f5a3a', '#2f7a48', '#4d9c58', '#8acc78'], ['#16402f', '#2a6a3c', '#418a48', '#68aa54', '#a8d878'], ['#1c3a28', '#355c30', '#527c38', '#7c9e48', '#b8cc6c']].map(p => p.map(farbe3));
    const c = umriss(formBild(w, h, (px, py) => {
      const x = ecke & 1 ? w - 1 - px : px, y = ecke & 2 ? h - 1 - py : py;
      for (let i = L.length - 1; i >= 0; i--) { const q = L[i], dx = x - q[0], dy = y - q[1], u = (dx * Math.cos(q[2]) + dy * Math.sin(q[2])) / q[3], v = (-dx * Math.sin(q[2]) + dy * Math.cos(q[2])); if (u < 0 || u > 1) continue; const b = Math.pow(Math.sin(Math.PI * Math.pow(u, 0.75)), 0.8) * q[3] * 0.3; if (Math.abs(v) > b) continue;
        if (Math.abs(v) < 0.75) return P[q[4]][4]; const rippe = Math.abs((u * q[3] - Math.abs(v)) % 5) < 1; let t = v < 0 ? 3 : 2; if (rippe) t--; if (Math.abs(v) > b - 1.4) t = v < 0 ? 4 : 1; return P[q[4]][t]; }
      return null;
    }), '#0c241c');
    return c;
  });
}

// ---------- Das Buch ----------
function buchBild() {
  return stoff('buch', () => {
    const tisch = holzGrund(3, -0.1).getContext('2d').getImageData(0, 0, 480, 320).data, LED = ['#3a1512', '#521f19', '#6b2b20', '#83392a', '#9a4a35'].map(farbe3), GOLD = ['#7a5320', '#b8862e', '#e8c05a', '#fff0b0'].map(farbe3);
    const X0 = 8, X1 = 471, Y0 = 26, Y1 = 315, px0 = 18, px1 = 461, py0 = 32, py1 = 306, M = 240;
    const c = formBild(480, 320, (x, y) => {
      const e = Math.min(x - X0, X1 - x, y - Y0, Y1 - y), ecke = Math.min(x - X0, X1 - x) + Math.min(y - Y0, Y1 - y);
      if (e < 0 || ecke < 5) { const p = (y * 480 + x) * 4, sch = x > X0 + 4 && y > Y0 + 4 && x < X1 + 7 && y < Y1 + 5 ? 0.45 : 1; return [tisch[p] * sch, tisch[p + 1] * sch, tisch[p + 2] * sch]; }
      // Seiten
      if (x >= px0 && x <= px1 && y >= py0 && y <= py1) {
        const links = x < M, aussen = links ? x - px0 : px1 - x, unten = py1 - y;
        if (aussen < 6 || unten < 6) { const k = Math.min(aussen, unten); return k % 2 ? [190, 158, 108] : [236, 216, 172]; }      // Schnitt der vielen Seiten
        if (aussen === 6 || unten === 6) return [150, 116, 72];
        const d = Math.abs(x - M + 0.5); let v = 0.56 + (rausch2(x, y, 52, 4) - 0.5) * 0.42 + (rausch2(x, y, 12, 5) - 0.5) * 0.24;
        v -= Math.exp(-d / 9) * 0.75; v += Math.exp(-Math.pow((d - 46) / 26, 2)) * 0.12; if (aussen < 18) v -= (18 - aussen) * 0.012; if (y - py0 < 8) v -= (8 - y + py0) * 0.02; if (hashI(x >> 2, y, 8) > 0.988) v -= 0.12;
        if (d < 1) return [70, 44, 28];
        return tonVon(PERG_TON, v, x, y, 0.5);
      }
      // Einband mit Goldecken
      if (ecke < 6) return [28, 10, 10]; if (ecke < 34) { const t = (x * 7 + y * 5) % 13 < 2 ? 3 : ecke > 31 ? 0 : (x + y) % 2 ? 1 : 2; return GOLD[e < 1 ? 0 : e < 2 ? 3 : t]; }
      if (e < 1) return [28, 10, 10]; return tonVon(LED, 0.5 + (rausch2(x, y, 4, 2) - 0.5) * 0.7 + (e < 3 ? 0.2 : 0), x, y);
    });
    return c;
  });
}

// ---------- Zeichen der Typen ----------
const TYP_FORM = {
  glut: '....#....|...##....|...###...|..####...|.##.###..|.#..####.|.#...###.|.##..##..|..####...',
  flut: '....#....|....#....|...###...|..#####..|..#####..|.##.####.|.#.#####.|..#####..|...###...',
  ranke: '......##.|...#####.|..#####..|.###.###.|.##.####.|.#.####..|.######..|.#.......|#........',
  fels: '.........|...##....|..####...|..####.#.|.####.###|.###.####|####.####|#########|.........',
  sturm: '..####...|.#....#..|......#..|#######..|.........|########.|........#|....#...#|.....###.',
  funke: '.....##..|....##...|...##....|..##.....|.######..|....##...|...##....|..##.....|..#......',
  frost: '....#....|.#..#..#.|..#.#.#..|...###...|#########|...###...|..#.#.#..|.#..#..#.|....#....',
  moder: '..#####..|.##.####.|###.##.##|####.####|.........|...###...|...###...|...###...|..#####..',
  kraft: '.........|.##.##.#.|.##.##.##|.##.##.##|.########|.########|..######.|..#####..|..#####..',
  schall: '....###..|....#..#.|....#...#|....#....|....#....|..###....|.####....|.####....|..##.....',
  licht: '....#....|.#..#..#.|..#...#..|...###...|##.###.##|...###...|..#...#..|.#..#..#.|....#....',
  schatten: '...###...|..###....|.###.....|.###.....|.###.....|.####...#|..#######|...#####.|.........',
  traum: '.........|....#....|....#....|...###...|.#######.|...###...|....#..#.|....#.###|.......#.',
  erz: '...###...|..#...#..|.#.###.#.|#.#####.#|#.#####.#|.#.###.#.|..#...#..|...###...|.........',
  schwarm: '.##...##.|#..#.#..#|#..###..#|.##.#.##.|...###...|..#.#.#..|..#####..|...#.#...|....#....',
  schlicht: '.........|...###...|..#...#..|.#.....#.|.#.....#.|.#.....#.|..#...#..|...###...|.........',
};
const TYP_HELL = ['licht', 'funke', 'sturm', 'frost', 'erz', 'schlicht', 'schwarm'];
function typForm(t, farbe) { return stoff('form' + t + farbe, () => { const c = document.createElement('canvas'); c.width = c.height = 9; const x = c.getContext('2d'); x.fillStyle = farbe; TYP_FORM[t].split('|').forEach((z, j) => { for (let i = 0; i < 9; i++) if (z[i] === '#') x.fillRect(i, j, 1, 1); }); return c; }); }
function typMuenze(t) {                        // 18 x 18: runde Muenze mit Zeichen
  return stoff('muenze' + t, () => {
    const F = farbe3(TYP_RGB[t]), P = [misch(F, [20, 12, 30], 0.45), misch(F, [20, 12, 30], 0.15), F, misch(F, [255, 255, 255], 0.35)];
    const c = umriss(formBild(18, 18, (x, y) => { const dx = x - 8.5, dy = y - 8.5, d = Math.hypot(dx, dy); if (d > 7.9) return null; if (d > 6.6) return dx + dy < 0 ? P[3] : P[0]; return dy + dx * 0.4 < -2 ? P[2] : P[1]; }), '#2a2032');
    const x = c.getContext('2d'), hell = TYP_HELL.includes(t); if (!hell) { x.globalAlpha = 0.5; x.drawImage(typForm(t, '#201428'), 5, 6); x.globalAlpha = 1; } x.drawImage(typForm(t, hell ? '#3a2a30' : '#fff8e8'), 5, 5); if (!hell) x.drawImage(typForm(t, '#fff8e8'), 4, 4 + 0.5, 0, 0); return c;
  });
}
// Buehne fuer ein Bild: Himmel und Boden in den Farben des Typs, dahinter leise sein Zeichen
function typBuehne(t, w, h, grau) {
  return stoff('buehne' + t + w + 'x' + h + (grau ? 'g' : ''), () => {
    const F = grau ? [196, 172, 128] : farbe3(TYP_RGB[t]), hell = misch(F, [255, 250, 232], 0.78), S = [0, 1, 2, 3, 4].map(i => misch(misch(F, [250, 240, 220], 0.35), hell, i / 4)), B = [misch(F, [30, 26, 50], 0.5), misch(F, [40, 34, 50], 0.32), misch(F, [70, 60, 60], 0.14), misch(F, [255, 240, 200], 0.18)], Z = TYP_FORM[t].split('|');
    const boden = h * 0.7, r = mulberry(hashStr(t) + w), muster = []; for (let i = 0; i < Math.round(w * h / 1500); i++) muster.push([Math.floor(r() * (w - 12)), Math.floor(r() * (boden - 14)), r() < 0.35 ? 2 : 1]);
    return formBild(w, h, (x, y) => {
      const rand = boden + Math.sin(x / w * 5 + 1) * 3 + (rausch2(x, 0, 9, 3) - 0.5) * 5;
      if (y > rand) { const ex = (x - w / 2) / (w * 0.4), ey = (y - boden - (h - boden) * 0.42) / ((h - boden) * 0.42), ov = ex * ex + ey * ey; if (y < rand + 1.6) return B[3]; let v = 0.55 - (y - rand) / (h - rand) * 0.4 + (rausch2(x, y * 2, 10, 5) - 0.5) * 0.5; if (ov < 1) v += 0.32; if (ov < 1.12 && ov > 0.94) v -= 0.2; return tonVon(B, v, x, y); }
      let c = tonVon(S, y / rand * 0.95, x, y);
      for (const m of muster) { const u = Math.floor((x - m[0]) / m[2]), v = Math.floor((y - m[1]) / m[2]); if (u >= 0 && u < 9 && v >= 0 && v < 9 && Z[v][u] === '#') { c = misch(c, F, 0.17); break; } }
      return c;
    });
  });
}

// ---------- Dinge im Beutel (32 x 32) ----------
function siegelForm(m, f, cx, cy, r) {          // Wachssiegel: unruhiger Rand, eingedrueckte Ringe
  const F = farbe3(f), P = [misch(F, [20, 8, 20], 0.5), misch(F, [20, 8, 20], 0.2), F, misch(F, [255, 255, 255], 0.35), misch(F, [255, 255, 255], 0.7)];
  for (let y = -r - 3; y <= r + 3; y++) for (let x = -r - 3; x <= r + 3; x++) {
    const d = Math.hypot(x, y), a = Math.atan2(y, x), R = r + Math.sin(a * 7 + 1) * r * 0.06; if (d > R) continue;
    let t = 2; if (d > R - 1.6) t = x + y < 0 ? 4 : 0; else if (d > r * 0.66) t = x + y < -r * 0.5 ? 3 : 2; else if (d > r * 0.56) t = x + y < 0 ? 0 : 3; else t = 1; const ring = d < r * 0.56 && Math.abs((d + a * r * 0.09) % (r * 0.27) - r * 0.13) < 0.7; if (ring) t = 3;
    m.px(cx + x, cy + y, hexVon(P[t]));
  }
}
const DING_MALER = {
  siegel(m) { m.re(9, 21, 5, 9, '#a83a34'); m.re(18, 21, 5, 9, '#8a2c2c'); m.re(9, 21, 2, 9, '#cc5a4a'); m.re(11, 29, 2, 1, 'rgba(0,0,0,0)'); siegelForm(m, '#c84438', 16, 14, 11); },
  silbersiegel(m) { m.re(9, 21, 5, 9, '#5a7ab0'); m.re(18, 21, 5, 9, '#46649a'); m.re(9, 21, 2, 9, '#86a6d8'); siegelForm(m, '#aab4c4', 16, 14, 11); },
  goldsiegel(m) { m.re(9, 21, 5, 9, '#7a4aa0'); m.re(18, 21, 5, 9, '#5e3684'); m.re(9, 21, 2, 9, '#a878d0'); siegelForm(m, '#e8b430', 16, 14, 11); },
  heiltee(m) { m.el(16, 26, 12, 3.5, '#8a6a4a'); m.el(16, 25, 12, 3, '#c8a878'); vieleck(m, [[6, 13], [25, 13], [22, 25], [9, 25]], '#e8e0d0'); vieleck(m, [[6, 13], [11, 13], [12, 25], [9, 25]], '#ffffff'); vieleck(m, [[21, 13], [25, 13], [22, 25], [19, 25]], '#b8a890'); m.re(8, 18, 15, 2, '#6aaa5a'); m.li(25, 15, 28, 16, '#d0c4ac'); m.li(28, 16, 28, 19, '#d0c4ac'); m.li(28, 19, 24, 21, '#b8a890'); m.el(15.5, 13, 9.5, 2.4, '#fff8ec'); m.el(15.5, 13.4, 8, 1.6, '#7ab84a'); m.el(13, 13, 3, 0.9, '#b8e07a'); for (const [x, y] of [[12, 9], [13, 7], [12, 5], [13, 3], [18, 10], [19, 8], [18, 6], [19, 4]]) m.re(x, y, 1, 2, '#eef6e8'); },
  kraeutersud(m) { m.re(12, 3, 8, 4, '#9a6a3c'); m.re(12, 3, 3, 4, '#c08a54'); m.re(13, 7, 6, 4, '#cfe8d8'); m.el(16, 20, 10, 9.5, '#b8dcc8'); m.el(16, 21, 8.6, 7.6, '#2f7a48'); m.el(16, 22.5, 7.6, 5.8, '#3f9a54'); m.el(14, 23, 3.4, 2.4, '#6cc468'); m.re(8, 15, 2, 7, '#f4fff8'); m.re(10, 13, 2, 2, '#f4fff8'); m.re(11, 9, 10, 2, '#a8783c'); m.el(20, 12, 3, 2, '#8acc5a'); m.px(18, 20, '#c8f0a8'); m.px(20, 24, '#c8f0a8'); m.px(13, 19, '#c8f0a8'); },
  starksud(m) { m.re(12, 2, 8, 4, '#9a6a3c'); m.re(12, 2, 3, 4, '#c08a54'); m.re(13, 6, 6, 5, '#f0dcc8'); vieleck(m, [[12, 10], [20, 10], [27, 14], [27, 28], [24, 30], [8, 30], [5, 28], [5, 14]], '#e8d0bc'); vieleck(m, [[7, 16], [25, 16], [25, 27], [23, 29], [9, 29], [7, 27]], '#a8342a'); vieleck(m, [[8, 18], [24, 18], [24, 26], [22, 28], [10, 28], [8, 26]], '#d0523a'); m.el(13, 24, 4, 3, '#f08a5c'); m.re(7, 15, 2, 9, '#fff6ec'); m.re(10, 12, 3, 2, '#fff6ec'); m.re(11, 8, 10, 2, '#a8783c'); m.el(17, 22, 4.6, 4.2, '#f8e8c8'); m.re(16, 19, 2, 6, '#a8342a'); m.re(14, 21, 6, 2, '#a8342a'); m.px(22, 19, '#ffc49a'); m.px(21, 26, '#ffc49a'); },
  klartee(m) { m.re(13, 3, 6, 3, '#9a6a3c'); m.re(13, 6, 6, 5, '#d8ecf8'); vieleck(m, [[13, 10], [19, 10], [26, 26], [22, 29], [10, 29], [6, 26]], '#cfe6f6'); vieleck(m, [[11, 17], [21, 17], [25, 26], [22, 28], [10, 28], [7, 26]], '#3a8ed0'); vieleck(m, [[11, 19], [16, 19], [15, 27], [10, 27], [8, 25]], '#62b6ec'); m.li(12, 13, 8, 24, '#ffffff'); m.re(12, 21, 1, 1, '#e8f8ff'); m.re(17, 24, 2, 2, '#a8dcf8'); m.re(20, 21, 1, 1, '#e8f8ff'); },
  weckwurz(m) { vieleck(m, [[11, 11], [22, 11], [23, 17], [19, 24], [17, 31], [15, 25], [10, 19]], '#c8803c'); vieleck(m, [[11, 11], [15, 11], [14, 22], [10, 17]], '#eaac62'); m.li(20, 17, 24, 23, '#a8602c'); m.li(12, 19, 7, 25, '#a8602c'); m.li(18, 14, 21, 14, '#8a4c24'); m.li(13, 18, 17, 18, '#8a4c24'); m.li(16, 23, 18, 23, '#8a4c24'); for (const [x, y, u, v] of [[16, 11, 8, 2], [16, 11, 24, 3], [16, 11, 16, 0]]) { vieleck(m, [[x, y], [(x + u) / 2 - 3, (y + v) / 2 - 1], [u, v], [(x + u) / 2 + 3, (y + v) / 2 + 2]], '#4c9e48'); m.li(x, y, u, v, '#a4dc78'); } },
  glutkern(m) { vieleck(m, [[16, 3], [26, 10], [28, 21], [20, 29], [9, 28], [4, 19], [7, 9]], '#5a2420'); vieleck(m, [[16, 3], [7, 9], [4, 19], [12, 16]], '#7c342a'); m.el(16, 17, 7.6, 8, '#d8481c'); m.el(16, 17, 5.6, 6, '#f88a2c'); m.el(15, 16, 3.2, 3.6, '#ffe27a'); m.li(16, 9, 19, 4, '#f88a2c'); m.li(9, 18, 5, 20, '#d8481c'); m.li(22, 21, 26, 22, '#f88a2c'); m.li(14, 24, 12, 28, '#d8481c'); },
  flutperle(m) { vieleck(m, [[3, 18], [8, 8], [16, 4], [24, 8], [29, 18], [24, 27], [8, 27]], '#e08a9a'); for (let i = -3; i <= 3; i++) m.li(16, 27, 16 + i * 4, 7 + Math.abs(i) * 2, '#f8c4c8'); m.el(16, 25, 11, 3.6, '#a84a62'); m.el(16, 18, 7, 7, '#7ab4e0'); m.el(15.4, 17.4, 5.8, 5.8, '#b8e0f8'); m.el(13.6, 15.4, 2.4, 2.2, '#ffffff'); m.px(19, 22, '#4a7ab0'); m.px(20, 21, '#4a7ab0'); },
  lichtsplitter(m) { vieleck(m, [[17, 1], [23, 12], [19, 30], [12, 22], [10, 10]], '#e8b830'); vieleck(m, [[17, 1], [10, 10], [12, 22], [16, 14]], '#fff2a8'); vieleck(m, [[17, 1], [16, 14], [23, 12]], '#ffe060'); vieleck(m, [[16, 14], [12, 22], [19, 30]], '#f8d048'); vieleck(m, [[26, 17], [29, 22], [26, 28], [23, 23]], '#ffe878'); vieleck(m, [[6, 20], [8, 24], [6, 29], [3, 25]], '#ffe878'); for (const [x, y] of [[4, 6], [27, 6], [28, 12]]) { m.re(x - 1, y, 3, 1, '#fff8d0'); m.re(x, y - 1, 1, 3, '#fff8d0'); } },
  frostkristall(m) { const s = (p, a, b, c) => { vieleck(m, p, a); vieleck(m, [p[0], p[1], p[2], p[0]], b); m.li(p[0][0], p[0][1], p[2][0], p[2][1], c); }; s([[7, 11], [4, 17], [9, 28], [14, 26], [11, 15]], '#6ab4dc', '#a8dcf4', '#e8faff'); s([[26, 13], [21, 17], [20, 28], [25, 27], [29, 19]], '#5aa0d0', '#92ccec', '#e8faff'); s([[16, 2], [10, 9], [11, 27], [20, 29], [22, 10]], '#86ccec', '#c8f0fc', '#ffffff'); m.re(6, 28, 21, 2, '#d8f0f8'); m.re(8, 27, 14, 1, '#ffffff'); },
  brief(m) { vieleck(m, [[3, 10], [29, 6], [30, 24], [5, 28]], '#f0e0b8'); vieleck(m, [[3, 10], [29, 6], [17, 18]], '#e0c890'); m.li(3, 10, 17, 18, '#a8844c'); m.li(17, 18, 29, 6, '#a8844c'); siegelForm(m, '#c84438', 17, 18, 5); },
  leer(m) { m.el(16, 18, 8, 8, '#8a7a64'); },
};
function dingBild(id) { return stoff('ding' + id, () => { const m = mal(32, 32, 9); (DING_MALER[id] || DING_MALER.leer)(m); return umriss(m.c, '#2a1a20'); }); }

// ---------- Symbole im Hauptmenue (48 x 48) ----------
const SYMBOL_MALER = {
  chronik(m) {
    vieleck(m, [[10, 8], [39, 5], [42, 38], [13, 42]], '#e8d8b0'); for (let i = 0; i < 4; i++) m.li(14, 41 - i, 41, 37 - i, i % 2 ? '#b89a68' : '#f8ecc8'); for (let i = 0; i < 3; i++) m.li(39 + i, 6, 41 + i * 0.6, 37, i % 2 ? '#b89a68' : '#f8ecc8');
    vieleck(m, [[7, 7], [36, 4], [39, 34], [10, 38]], '#8c3428'); vieleck(m, [[7, 7], [13, 6], [16, 37], [10, 38]], '#5e1f1a'); vieleck(m, [[13, 6], [36, 4], [36.4, 7], [13.3, 9]], '#b45440'); for (const y of [13, 21, 29]) m.li(8, y, 14, y - 1, '#d8a84a');
    for (const p of [[[30, 4], [36, 4], [36.6, 10]], [[39, 34], [33, 35], [38.4, 28]]]) vieleck(m, p, '#e8bc58');
    for (let a = 0; a < 6.28; a += 0.12) { m.px(26 + Math.cos(a) * 8, 20 + Math.sin(a) * 7.5, '#e8bc58'); if (a > 0.6) m.px(26 + Math.cos(a) * 4.6, 20 + Math.sin(a) * 4.2, '#ffe49a'); } m.re(25, 19, 3, 3, '#fff0b8');
    m.re(29, 37, 4, 9, '#3a8a6a'); m.re(29, 37, 1, 9, '#6cc49a'); m.re(30, 45, 2, 1, 'rgba(0,0,0,0)');
  },
  team(m) { m.el(24, 30, 11, 9, '#e0a050'); m.el(23, 28, 8, 6, '#f4c47c'); for (const [x, y] of [[11, 20], [19, 12], [29, 12], [37, 20]]) { m.el(x, y, 5, 6, '#e0a050'); m.el(x - 1, y - 1.4, 3, 3.6, '#f4c47c'); } },
  beutel(m) {
    m.re(17, 3, 14, 3, '#7a4a28'); m.re(16, 4, 3, 7, '#7a4a28'); m.re(29, 4, 3, 7, '#5a341c'); m.re(17, 3, 14, 1, '#a8703e');
    m.el(24, 28, 17, 17, '#b87838'); m.re(8, 24, 32, 17, '#b87838'); m.re(10, 41, 28, 3, '#8a5224'); m.re(8, 24, 4, 17, '#dca058'); m.re(35, 24, 5, 17, '#8a5224'); m.el(17, 17, 7, 4, '#dca058');
    m.re(3, 27, 7, 13, '#9a6230'); m.re(3, 27, 2, 13, '#c88c4c'); m.re(38, 27, 7, 13, '#7a4a20'); m.re(3, 27, 7, 2, '#5a341c'); m.re(38, 27, 7, 2, '#5a341c');
    vieleck(m, [[9, 12], [39, 12], [41, 24], [36, 30], [12, 30], [7, 24]], '#cc8c48'); vieleck(m, [[9, 12], [39, 12], [39.6, 15], [8.6, 15]], '#ecb878'); m.li(12, 29, 36, 29, '#8a5224'); m.li(7, 24, 12, 29, '#8a5224'); m.li(41, 24, 36, 29, '#8a5224'); for (let x = 13; x < 36; x += 4) m.re(x, 27, 2, 1, '#f8dca0');
    m.re(20, 24, 8, 13, '#6a3c1e'); m.re(20, 24, 2, 13, '#90582e'); m.re(18, 29, 12, 7, '#e8c050'); m.re(20, 31, 8, 3, '#6a3c1e'); m.re(18, 29, 12, 1, '#fff0a8'); m.re(23, 30, 2, 5, '#c89830');
    m.re(14, 37, 4, 1, '#f8dca0'); m.re(31, 37, 4, 1, '#f8dca0');
  },
  briefe(m) {
    vieleck(m, [[12, 5], [38, 8], [35, 32], [9, 29]], '#fbf3dc'); for (let i = 0; i < 5; i++) m.li(16 - i * 0.3, 11 + i * 3.4, 33 - i * 0.3 - (i % 2) * 5, 13 + i * 3.4, '#9a8464'); m.li(30, 9, 33, 9.6, '#c85040');
    vieleck(m, [[3, 20], [43, 17], [45, 39], [6, 43]], '#ecd6a2'); vieleck(m, [[3, 20], [24, 33], [6, 43]], '#d8ba7c'); vieleck(m, [[43, 17], [45, 39], [24, 33]], '#d0b070'); vieleck(m, [[6, 43], [24, 30], [45, 39]], '#f6e6bc'); vieleck(m, [[3, 20], [43, 17], [25, 33]], '#fff4d4'); m.li(3, 20, 25, 33, '#a8844c'); m.li(43, 17, 25, 33, '#a8844c'); siegelForm(m, '#c84438', 25, 31, 7);
  },
  zeichen(m) {
    vieleck(m, [[14, 2], [23, 2], [27, 20], [19, 22]], '#3a7ac0'); vieleck(m, [[34, 2], [25, 2], [21, 20], [29, 22]], '#2a5c9a'); vieleck(m, [[14, 2], [17, 2], [22, 21], [19, 22]], '#74b0ec');
    m.c.getContext('2d').drawImage(abzeichenBild(0), 9, 14);
  },
  speichern(m) {
    m.el(17, 42, 13, 3.4, '#4a3222'); vieleck(m, [[7, 28], [27, 28], [30, 39], [26, 43], [8, 43], [4, 39]], '#3a4a78'); vieleck(m, [[7, 28], [12, 28], [10, 42], [8, 43], [4, 39]], '#6a86c0'); m.re(9, 24, 16, 5, '#4e64a0'); m.re(9, 24, 5, 5, '#86a4dc'); m.el(17, 24, 8, 2.4, '#8ca8e0'); m.el(17, 24.4, 6, 1.6, '#181a34'); m.re(9, 34, 12, 5, '#f4e6c0'); m.re(11, 36, 8, 1, '#9a7a4a');
    vieleck(m, [[18, 24], [21, 12], [30, 4], [42, 1], [40, 11], [32, 20], [22, 23]], '#f4f0ff'); vieleck(m, [[18, 24], [42, 1], [40, 11], [32, 20], [22, 23]], '#c4bce8'); m.li(17, 26, 40, 3, '#8a7ab8'); for (const [a, b, c, d] of [[27, 14, 24, 9], [31, 10, 29, 5], [30, 14, 36, 15], [35, 9, 40, 9], [25, 18, 29, 20]]) m.li(a, b, c, d, '#a89cd0');
  },
  ton(m) {
    m.re(22, 3, 5, 5, '#a8742c'); m.re(22, 3, 2, 5, '#e8bc58'); for (let y = 8; y < 36; y++) { const t = (y - 8) / 28, hw = 5 + Math.pow(t, 2.2) * 13 + Math.sqrt(t) * 5, x0 = 24.5 - hw; m.re(x0, y, hw * 2, 1, '#dca03c'); m.re(x0, y, hw * 0.42, 1, '#ffe088'); m.re(x0 + hw * 0.42, y, hw * 0.2, 1, '#f0c050'); m.re(24.5 + hw * 0.45, y, hw * 0.55, 1, '#a8702a'); }
    m.re(4, 35, 41, 4, '#c88c34'); m.re(4, 35, 41, 1, '#ffe8a0'); m.re(30, 35, 15, 4, '#96622a'); m.re(10, 28, 29, 1, '#8a5a24'); m.re(12, 26, 25, 1, '#fff0b0'); m.el(24.5, 41.5, 5, 4, '#7a4a20'); m.el(23.5, 40.6, 2.4, 1.8, '#c88c4c');
  },
  kreuz(m) { for (const [f, d] of [['#3c4056', 0], ['#5a6080', 1]]) { m.re(17 + d, 5 + d, 14 - d * 2, 38 - d * 2, f); m.re(5 + d, 17 + d, 38 - d * 2, 14 - d * 2, f); } m.re(18, 6, 12, 2, '#8a92b8'); m.re(6, 18, 12, 2, '#8a92b8'); m.re(30, 18, 12, 2, '#8a92b8'); m.re(19, 40, 11, 2, '#30344a'); m.re(6, 28, 12, 2, '#30344a'); m.re(30, 28, 12, 2, '#30344a'); m.el(24, 24, 5, 5, '#30344a'); m.el(24, 24.6, 3.6, 3.6, '#4a506c'); vieleck(m, [[24, 9], [28, 14], [20, 14]], '#f0d890'); vieleck(m, [[24, 39], [28, 34], [20, 34]], '#f0d890'); vieleck(m, [[9, 24], [14, 20], [14, 28]], '#f0d890'); vieleck(m, [[39, 24], [34, 20], [34, 28]], '#f0d890'); },
  zurueck(m) { vieleck(m, [[4, 21], [21, 5], [21, 14], [33, 14], [43, 24], [43, 41], [34, 41], [34, 29], [29, 25], [21, 25], [21, 37]], '#4c9e58'); vieleck(m, [[4, 21], [21, 5], [21, 9], [8, 21]], '#a4e08c'); vieleck(m, [[21, 14], [33, 14], [36, 17], [21, 17]], '#8ed07c'); vieleck(m, [[21, 37], [4, 21], [8, 21], [21, 32]], '#2c6e44'); vieleck(m, [[39, 41], [39, 23], [43, 24], [43, 41]], '#2c6e44'); m.li(21, 25, 29, 25, '#2c6e44'); },
};
function symbolBild(name) { return stoff('symbol' + name, () => { const m = mal(48, 48, 4); SYMBOL_MALER[name](m); return umriss(m.c, '#24141a'); }); }
// Zeichen der Hallen (30 x 32). 0 Wimmelzeichen: Bernsteinwabe. Weitere folgen mit ihren Hallen.
const ABZEICHEN = {};                                // eigene Abzeichen neuer Biotope: Name -> Funktion, die ein Bild von 30 x 32 Punkten liefert
function abzeichenBild(nr) {
  if (ABZEICHEN[nr]) return stoff('abz' + nr, ABZEICHEN[nr]);
  if (nr) return abzeichenNeu(nr);
  return stoff('abz' + nr, () => umriss(formBild(30, 32, (x, y) => {
    const dx = Math.abs(x - 14.5), dy = Math.abs(y - 15.5), d = Math.max(dx * 0.866 + dy * 0.5, dy) ; if (d > 12.6) return null; const li = (x - 14.5) + (y - 15.5) * 1.3 < 0;
    if (d > 10.8) return li ? [255, 236, 160] : [150, 96, 28]; if (d > 9.6) return li ? [214, 150, 48] : [240, 190, 90];
    // drei kleine Waben und eine Biene aus Licht
    const hx = (x - 14.5) / 7.2, hy = (y - 15.5) / 6.2, r = Math.round(hy), q = Math.round(hx - (r & 1) * 0.5) + (r & 1) * 0.5, ax = Math.abs(hx - q) * 7.2, ay = Math.abs(hy - r) * 6.2, dd = Math.max(ax * 0.866 + ay * 0.5, ay);
    if (dd > 3) return [120, 70, 22]; const kern = q === 0 && r === 0; return ay + ax < 2.4 ? (kern ? [255, 255, 230] : [255, 214, 110]) : kern ? [255, 236, 150] : (hashI(q * 2, r, 3) > 0.5 ? [232, 160, 40] : [206, 130, 30]);
  }), '#2a1a20'));
}
// Jedes Zeichen hat seine eigene Form: 1 Wurzelring, 2 Tropfen, 3 Flamme, 4 Gipfel, 5 Klangkreis, 6 Muschel, 7 Mondsichel
function abzeichenNeu(nr) {
  return stoff('abz' + nr, () => {
    const F = [0, [[96, 60, 30], [190, 128, 66], [240, 196, 120]], [[20, 70, 130], [58, 150, 214], [176, 232, 255]], [[150, 40, 30], [240, 130, 40], [255, 226, 120]], [[90, 74, 62], [176, 156, 134], [250, 244, 232]], [[64, 40, 120], [140, 96, 214], [220, 190, 255]], [[20, 104, 100], [80, 190, 176], [232, 250, 224]], [[46, 52, 92], [138, 150, 204], [240, 244, 255]]][nr];
    const d = (x, y) => { const a = Math.abs(x); return nr === 1 ? Math.max(a, Math.abs(y), (a + Math.abs(y)) * 0.7) / 12.6 : nr === 2 ? (y > 1 ? Math.hypot(x, y - 3) / 10 : a / Math.max(0.1, (y + 14) / 15 * 10)) : nr === 3 ? (() => { const q = x - Math.sin((y - 2) * 0.32) * 2.6; return y > 2 ? Math.hypot(q, y - 3) / 10 : Math.abs(q) / Math.max(0.1, (y + 14) / 16 * 10); })() : nr === 4 ? Math.max(y / 11.5, a / Math.max(0.1, (y + 14) * 0.54)) : nr === 5 ? Math.hypot(x, y) / 12.8 : nr === 6 ? Math.hypot(x, y) / (11.6 + Math.cos(Math.atan2(y, x) * 9) * 1.3) : Math.hypot(x + 1, y) < 12.8 && Math.hypot(x - 5.5, y + 3) > 8.6 ? Math.max(Math.hypot(x + 1, y) / 12.8, 1.62 - Math.hypot(x - 5.5, y + 3) / 14) : 2; };
    return umriss(formBild(30, 32, (px, py) => {
      const x = px - 14.5, y = py - 15.5, e = d(x, y); if (e > 1) return null; const hell = x + y * 1.3 < 0; if (e > 0.86) return hell ? [255, 240, 176] : [150, 100, 34]; if (e > 0.76) return hell ? [206, 146, 50] : [240, 194, 98]; let v = 0.55 - (x + y * 1.4) / 44, b = null;
      if (nr === 1) { const r = Math.hypot(x, y); b = Math.floor(r * 0.62) % 2 ? 0.25 : 0.72; } if (nr === 2) b = Math.abs(y - 4 - Math.sin(x * 0.7) * 1.4) < 0.9 || Math.abs(y - 8 - Math.sin(x * 0.7 + 2) * 1.2) < 0.8 ? 1 : v; if (nr === 3) b = Math.hypot(x * 1.5, y - 4) < 5.6 ? 1 : v; if (nr === 4) b = y < -3 + Math.sin(x * 1.9) * 1.6 ? 1 : v * 0.8; if (nr === 5) b = Math.floor(Math.hypot(x, y - 6) / 2.4) % 2 ? 0.95 : 0.3; if (nr === 6) b = Math.abs(Math.sin(Math.atan2(y - 9, x) * 7)) < 0.32 ? 0.2 : v + 0.2; if (nr === 7) b = v + (hashI(px, py, 4) > 0.93 ? 0.5 : 0);
      b = Math.max(0, Math.min(1, b)); return b < 0.5 ? misch(F[0], F[1], b * 2) : misch(F[1], F[2], b * 2 - 1);
    }), '#2a1a20');
  });
}
// Bild nur als Tuschezeichnung: so stehen gesehene, aber nicht gebundene Kreaturen in der Chronik
function skizze(c, key) {
  return stoff('skizze' + key, () => { const n = document.createElement('canvas'); n.width = c.width; n.height = c.height; const x = n.getContext('2d'); x.drawImage(c, 0, 0); const im = x.getImageData(0, 0, n.width, n.height), d = im.data, P = ['#4e3420', '#6e4c30', '#94704a', '#b8946a', '#d6b88a', '#ecd8ae'].map(farbe3);
    for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 20) continue; const l = (d[i] * 0.35 + d[i + 1] * 0.5 + d[i + 2] * 0.15) / 255, p = P[Math.min(5, Math.floor(Math.pow(l, 0.8) * 6.2))]; d[i] = p[0]; d[i + 1] = p[1]; d[i + 2] = p[2]; } x.putImageData(im, 0, 0); return n; });
}
function schattenriss(c, key, farbe) { return stoff('riss' + key + farbe, () => { const n = document.createElement('canvas'); n.width = c.width; n.height = c.height; const x = n.getContext('2d'); x.drawImage(c, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = farbe; x.fillRect(0, 0, n.width, n.height); return n; }); }
// Umriss eines Bildes: wo ist ueberhaupt etwas gemalt?
const AUSSCHNITT = new WeakMap();
function ausschnitt(c) { let a = AUSSCHNITT.get(c); if (a) return a; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let x0 = c.width, y0 = c.height, x1 = 0, y1 = 0; for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 20) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } a = x1 < x0 ? { x: 0, y: 0, w: c.width, h: c.height } : { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 }; AUSSCHNITT.set(c, a); return a; }
