'use strict';
// ===================================================================
// NACHHALL  -  Glut und Flut: was im Raum liegt und steht, die Laternen und der Eingang. Abfragen nur über GLUTFLUT, hier wird nichts entschieden
// Die Räume selbst sind gemalte Innenräume (js/08t_land_innen.js), die Stücke liegen in grafik/glutflut.webp (js/08y_glutflut_bogen.js, gepackt von tools/glutflutbogen.py)
// Jedes Tor hat Farbe und Zeichen, seine Platte dieselben. Ein Hebel hat zwei Tore in seiner Farbe und zeigt mit dem Griff auf die Pfeilrichtung des offenen
// ===================================================================
{
  const G = GLUTFLUT, Z = ZUZWEIT, BODEN = -9990, TORHEBEL = { H: 0, I: 0, J: 1, K: 1, L: 2, M: 2 }, DUNKEL = '#3a2a38';
  const FARBE = { a: [255, 205, 80], b: [110, 190, 255], c: [240, 140, 220], d: [150, 225, 110], f: [96, 160, 255], g: [255, 112, 92], p: [255, 236, 150], q: [180, 220, 255], e: [255, 150, 100], y: [255, 225, 120], z: [130, 230, 225], 0: [255, 205, 80], 1: [195, 160, 255], 2: [150, 225, 110] }, FORM = { f: 'raute', g: 'dreieck', a: 'kreis', b: 'raute', c: 'kreuz', d: 'eck', e: 'dreieck' };
  const farbe = (art) => TORHEBEL[art] !== undefined ? TORHEBEL[art] : art.toLowerCase(), form = (art) => TORHEBEL[art] !== undefined ? 'HJL'.includes(art) ? 'links' : 'rechts' : 'PQ'.includes(art) ? 'auge' : FORM[art.toLowerCase()] || 'uhr';

  // ---------- Der Bogen: lädt, sobald man in die Nähe kommt. Bis dahin stehen schlichte Flächen da, damit niemand blind ins Feuer läuft ----------
  let bogen = null, wann = 0; const FLACH = { feuer: '#c8481c', wasser: '#1f7a86', schlick: '#6a7c2c', tor: '#6a5a44', platte: '#d8d0b8', ziel: '#c8b090' };
  function hole() { if (bogen || performance.now() < wann) return; wann = performance.now() + 4000; const i = new Image(); i.onload = () => { bogen = i; for (const id of ['gf_prisma', 'gf_knopf']) delete STOFF['ding' + id]; };      // wer sie schon im Beutel gesehen hat, bekommt jetzt das gemalte Bild
     i.src = 'grafik/glutflut.webp?' + G.BOGEN.stand; }
  function stueck(name) {
    const [x, y, w, h] = G.BOGEN.wo[name]; if (!bogen) { hole(); const f = FLACH[name.split('_')[0]]; return stoff('gf_flach_' + name, () => { const m = mal(w, h, 1); if (f) m.re(0, Math.max(0, h - 32), w, 32, f); return m.c; }); }
    return stoff('gf_' + name, () => { const m = mal(w, h, 1); m.x.drawImage(bogen, x, y, w, h, 0, 0, w, h); return m.c; });
  }
  // Nur die hellen Punkte nehmen die Farbe an, Rahmen und Wurzeln bleiben. Darauf kommt das Zeichen
  function gefaerbt(name, f, zeichen, zx, zy) {
    if (!bogen) return stueck(name); return stoff('gf_' + name + f + zeichen, () => {
      const b = stueck(name), m = mal(b.width, b.height, 1); m.x.drawImage(b, 0, 0); const d = m.x.getImageData(0, 0, b.width, b.height), p = d.data, F = FARBE[f];
      for (let i = 0; i < p.length; i += 4) if (p[i] * 0.3 + p[i + 1] * 0.59 + p[i + 2] * 0.11 > 165) for (let j = 0; j < 3; j++) p[i + j] = p[i + j] * F[j] / 255; m.x.putImageData(d, 0, 0); if (zeichen) male(m, zx, zy, zeichen); return m.c; });
  }
  function male(m, x, y, form) {
    const f = DUNKEL; if (form === 'kreis') { m.re(x - 1, y - 3, 3, 7, f); m.re(x - 3, y - 1, 7, 3, f); m.re(x - 2, y - 2, 5, 5, f); } else if (form === 'raute') vieleck(m, [[x, y - 4], [x + 4, y], [x, y + 4], [x - 4, y]], f); else if (form === 'kreuz') { m.re(x - 1, y - 3, 2, 7, f); m.re(x - 3.5, y - 0.5, 7, 2, f); } else if (form === 'eck') m.re(x - 3, y - 3, 6, 6, f); else if (form === 'dreieck') vieleck(m, [[x, y - 4], [x + 4, y + 3], [x - 4, y + 3]], f);
    else if (form === 'auge') { vieleck(m, [[x - 5, y], [x, y - 4], [x + 5, y], [x, y + 4]], f); m.re(x - 1, y - 1, 2, 2, '#fff4c8'); } else if (form === 'uhr') { vieleck(m, [[x - 3, y - 4], [x + 4, y - 4], [x, y]], f); vieleck(m, [[x, y], [x + 4, y + 4], [x - 3, y + 4]], f); } else { const s = form === 'links' ? -1 : 1; vieleck(m, [[x + 4 * s, y], [x - 3 * s, y - 4], [x - 3 * s, y + 4]], f); }
  }

  // ---------- Was sich nie ändert: Becken mit ihrem Steinrand, von oben nach unten ----------
  function becken(r) {
    if (r.becken) return r.becken; const L = G.lies(r), B = [], an = (x, y) => (r.plan[y] || '')[x], rand = [[0, -1, 'oben'], [-1, 0, 'links'], [1, 0, 'rechts'], [0, 1, 'unten']];
    for (const p in L.becken) { const [x, y] = p.split(',').map(Number), c = L.becken[p]; B.push({ x, y, c, rand: rand.filter(([a, b, n]) => { const q = an(x + a, y + b), t = L.tore[x + a + ',' + (y + b)]; return q !== c && !(c === '%' && t && t.steg) && !(q === '|' && !b) && !(c === '^' && n === 'oben'); }).map(q => 'rand_' + q[2]) }); } return r.becken = B;
  }

  function raum(X, k, kx, ky, nr, bew) {
    const r = G.RAEUME[k.glutflut], L = G.lies(r), l = G.lauf, tor = r.tempel ? 'tor_stein' : 'tor', steht = (b, x, y, h) => X.drawImage(b, x * 32 - kx + 16 - (b.width >> 1), y * 32 - ky + 32 - b.height - (h || 0)), da = G.steine(), hebel = G.hebel();
    bew.push({ y: BODEN, z() {
      for (const b of becken(r)) { steht(b.c === '^' ? stueck('feuer_' + (((nr >> 3) + b.x + b.y) % 4 + 1)) : stueck(b.c === '~' ? 'wasser_' + ((nr >> 4) % 3 + 1) : 'schlick'), b.x, b.y); for (const n of b.rand) steht(stueck(n), b.x, b.y); }
      steht(stueck('ziel_glut'), ...L.ziel.glut); steht(stueck('ziel_flut'), ...L.ziel.flut); const wir = [W.s.x + ',' + W.s.y], w = Z.woIst(); if (w && w.karte === k.id) wir.push(w.x + ',' + w.y);
      for (const p of L.platten) { const tief = 'gf'.includes(p.art) ? G.farbe(L, hebel) === (p.art === 'g' ? 1 : 2) : wir.includes(p.x + ',' + p.y), sand = 'yz'.includes(p.art), rest = sand ? G.sandRest(p.art) : 0; steht(gefaerbt((sand ? 'sandplatte' : 'platte') + (tief ? '_tief' : ''), p.art, sand ? '' : form(p.art), 14, tief ? 15 : 10), p.x, p.y, 4); if (rest) { const a = p.x * 32 - kx, c = p.y * 32 - ky; X.fillStyle = '#1c1418'; X.fillRect(a + 3, c - 4, 26, 5); X.fillStyle = 'rgb(' + FARBE[p.art] + ')'; X.fillRect(a + 4, c - 3, 24 * rest, 3); } }
      for (const q in L.tore) { const t = L.tore[q], auf = G.tor(t); if (!t.steg) { if (auf) steht(gefaerbt(tor + '_offen', farbe(t.art), ''), t.x, t.y); continue; } steht(stueck('schlick'), t.x, t.y); if (!auf) X.globalAlpha = 0.22; steht(stueck('steg'), t.x, t.y); X.globalAlpha = 1; }
    } });
    for (const q in L.tore) { const t = L.tore[q]; if (!t.steg && !G.tor(t)) bew.push({ y: t.y * 32 + 0.2, z: () => steht(gefaerbt(tor, farbe(t.art), form(t.art), 16, 26), t.x, t.y) }); }
    G.maleLicht(k, X, kx, ky, nr, bew); L.hebel.forEach((h, n) => h.lage || bew.push({ y: h.y * 32 + 0.2, z: () => steht(gefaerbt(hebel >> n & 1 ? 'hebel_r' : 'hebel_l', n, ''), h.x, h.y, 2) }));
    L.steine.forEach((s, i) => { if (!(da >> i & 1)) bew.push({ y: s.y * 32 + 0.1, z: () => steht(stueck(s.glut ? 'stein_rot' : 'stein_blau'), s.x, s.y, 14 + Math.round(Math.sin(nr / 16 + i * 2) * 2)) }); });
    traeger(X, W.s, W.s.py * 2 + 1, l.glut, kx, ky, nr, bew); const F = Z.freund; if (F && F.karte === k.id) traeger(X, F, F.py * 2 + 0.5, !l.glut, kx, ky, nr, bew);
  }
  // Die Laterne in der Hand und ihr Schein. Wer nach oben geht, trägt sie vor sich
  function traeger(X, p, y, glut, kx, ky, nr, bew) {
    bew.push({ y: y + (p.dir === 1 ? -0.05 : 0.05), z() { const x = Math.round(p.px * 2) - kx + 16 + [11, 11, -9, 9][p.dir], u = Math.round(p.py * 2) - ky + 20, b = stueck(glut ? 'laterne_glut' : 'laterne_flut'), r = 46 + Math.sin(nr / 7) * 2, g = X.createRadialGradient(x, u, 2, x, u, r); g.addColorStop(0, glut ? 'rgba(255,170,60,0.4)' : 'rgba(90,190,255,0.4)'); g.addColorStop(1, 'rgba(0,0,0,0)'); X.fillStyle = g; X.fillRect(x - r, u - r, r * 2, r * 2); X.drawImage(b, x - 7, u - 9); } });
  }
  function tuer(X, T, kx, ky, bew) { const F = T.tuer.felder, b = stueck('eingang'), a = (F[0][0] + F[1][0] + 1) * 16 - (b.width >> 1) - kx, c = F[0][1] * 32 + 32 - b.height - ky; bew.push({ y: F[0][1] * 32 + 0.5, z() { X.drawImage(b, a, c); X.drawImage(stueck('laterne_glut'), a + 7, c + 32); X.drawImage(stueck('laterne_flut'), a + 44, c + 32); } }); }
  DAZWISCHEN.push((X, k, kx, ky, nr, bew) => { const neu = []; if (k.glutflut && G.lauf && G.lauf.raum === k.glutflut) raum(X, k, kx, ky, nr, neu); for (const T of G.TEMPEL) if (T.tuer.karte === k.id) tuer(X, T, kx, ky, neu); bew.unshift(...neu); });      // vorn anstellen: die eigene Figur bleibt der letzte Eintrag
  for (const id of ['gf_prisma', 'gf_knopf']) { const alt = DING_MALER[id]; DING_MALER[id] = (m) => { if (!bogen) { hole(); return alt(m); } m.x.drawImage(stueck(id), 0, 0); }; }
  G.bildDa = () => !!bogen; G.stueck = stueck;
}
