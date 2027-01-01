'use strict';
// ===================================================================
// NACHHALL  -  Dunkles Labyrinth: Ablauf und Bild. Bau und Regeln: js/05p_dunkel.js   Rahmen: js/08z_spiele.js
// Der Läufer sieht nur, was sein Licht trifft. Die Karte zeigt alles: Wege, Schlüssel, Falltüren, Wächter. Wer sie hat, schickt ein Irrlicht als Wegweiser, darum geht es auch ohne Reden.
// Was dem Läufer geschieht, entscheidet sein Gerät. Die Uhr der Wächter geht nach ihm.
// Nachrichten: l (Läufer: Ort, Uhr, Schlüssel, wie oft zurück, gefundene Falltüren, fertig)   k (Karte: wo das Irrlicht ist, wie oft Halt gerufen wurde)
// ===================================================================
{
  const D = DUNKELGANG, TAB = { down: 0, up: 1, left: 2, right: 3 }, LICHT = 2.7, KOPF = 15, ganz = (v, a, b) => Number.isInteger(v) && v >= a && v <= b, S_ = (d) => SPIELE.sende(d);
  const wandBei = (L, x, y) => x < 0 || y < 0 || x >= L.b || y >= L.h || !!L.wand[y * L.b + x], bei = (A, x, y) => A.findIndex(p => p[0] === x && p[1] === y), zeit = (t) => Math.floor(t / 3600) + ':' + String(Math.floor(t / 60) % 60).padStart(2, '0');
  const WAHLEN = D.GROESSEN.flatMap(g => [g.name + ', ich laufe', g.name + ', ich habe die Karte']);

  const meldeLauf = (l) => S_({ t: 'l', x: l.x, y: l.y, d: l.d, z: l.zeit, k: l.hat, c: l.zurueck, g: l.kennt, f: l.fertig ? 1 : 0 }), meldeKarte = (l) => S_({ t: 'k', x: l.irr[0], y: l.irr[1], r: l.ruf });
  const setze = (l, x, y) => Object.assign(l, { x, y, px: x, py: y, geht: 0 });
  function ende(l) { const M = SPIELE.merke('dunkel'), g = l.o >> 1, neu = !(M['z' + g] <= l.zeit); if (neu) M['z' + g] = l.zeit; M.n = (M.n || 0) + 1; SPIELE.fertig(l, 'Draußen!', zeit(l.zeit) + ', ' + (l.zurueck ? l.zurueck + ' mal zurück an den Anfang.' : 'ohne einen einzigen Umweg über den Anfang.') + (neu ? ' So schnell wart ihr hier noch nie.' : ' Eure beste Zeit: ' + zeit(M['z' + g]) + '.') + ' Beim Nochmal tauscht ihr.', 'gut'); }
  function zurueck(l, satz) { l.zurueck++; l.starr = 90; l.satz = satz; setze(l, ...l.L.start); ton(44, 0.4, 'sawtooth', 0.05); meldeLauf(l); }

  // ---------- Der Läufer ----------
  function betritt(l) {
    const { L, x, y } = l, i = bei(L.gruben, x, y), k = bei(L.schluessel, x, y), alle = (1 << L.schluessel.length) - 1; if (i >= 0) { l.kennt |= 1 << i; return zurueck(l, ['Eine Falltür. Darunter: eine Rutsche. Am Ende: der Anfang.', 'Der Boden hatte hier eine andere Meinung.', 'Klapp. Die Rutsche kennst du schon.'][Math.min(2, l.zurueck)]); }
    if (k >= 0 && !(l.hat >> k & 1)) { l.hat |= 1 << k; ton(79, 0.15, 'triangle', 0.07); ton(86, 0.25, 'triangle', 0.06); } if (bei([L.ziel], x, y) === 0) { if (l.hat === alle) { l.fertig = true; meldeLauf(l); return ende(l); } l.hinweis = 130; ton(50, 0.15, 'square', 0.04); } meldeLauf(l);
  }
  function laufe(l) {
    const { L } = l; if (l.starr > 0) { l.starr--; l.puffer = null; return; } if (l.hinweis > 0) l.hinweis--;
    if (l.geht > 0) { l.geht--; l.px = l.x - DX[l.d] * l.geht / D.LAUF; l.py = l.y - DY[l.d] * l.geht / D.LAUF; l.schritt++; if (!l.geht) betritt(l); }
    if (!l.geht && !l.starr && !l.fertig) { const k = Object.keys(TAB).find(q => gehalten[q]) || l.puffer; l.puffer = null; if (k) { const d = TAB[k], x = l.x + DX[d], y = l.y + DY[d]; l.d = d; if (!wandBei(L, x, y)) { Object.assign(l, { x, y, geht: D.LAUF }); meldeLauf(l); } } }
    if (l.fertig || l.starr) return; for (const w of L.waechter) { const [x, y] = D.wo(w, l.zeit), weit = Math.hypot(x - l.px, y - l.py); if (weit < 0.62) return zurueck(l, l.zurueck % 2 ? '„Schon wieder du“, sagt der Wächter und zeigt zum Anfang.' : '„Hier ist geschlossen“, sagt der Wächter und bringt dich höflich zum Anfang.'); if (weit < 4.5 && l.zeit % D.SCHRITT === 0) ton(38, 0.06, 'square', 0.012 + 0.03 * (1 - weit / 4.5)); }
  }

  // ---------- Die Karte ----------
  function lenke(l) {
    const k = Object.keys(TAB).find(q => gehalten[q]); l.halt = k ? (l.halt || 0) + 1 : 0; if (k && l.halt > 12 && l.halt % 4 === 0) schiebe(l, TAB[k]); if (l.irrNeu && l.zeit % 4 === 0) { l.irrNeu = false; meldeKarte(l); }
    l.px += Math.sign(l.x - l.px) * Math.min(1 / D.LAUF, Math.abs(l.x - l.px)); l.py += Math.sign(l.y - l.py) * Math.min(1 / D.LAUF, Math.abs(l.y - l.py)); if (Math.abs(l.x - l.px) + Math.abs(l.y - l.py) > 2.5) setze(l, l.x, l.y);
  }
  const irrHin = (l, x, y) => { const p = [Math.max(1, Math.min(l.L.b - 2, x)), Math.max(1, Math.min(l.L.h - 2, y))]; if (p.join() !== l.irr.join()) { l.irr = p; l.irrNeu = true; } }, schiebe = (l, d) => irrHin(l, l.irr[0] + DX[d], l.irr[1] + DY[d]);
  const halt = (l) => { if (l.rufT > 0) return; l.ruf++; l.rufT = 50; ton(83, 0.12, 'square', 0.05); meldeKarte(l); };

  SPIELE.neu({
    id: 'dunkel', name: 'Dunkles Labyrinth', text: 'Einer läuft im Dunkeln, der andere hat die Karte und ein Irrlicht zum Zeigen. Jedes Mal ein neues Labyrinth.', wahlen: WAHLEN, folge: (o) => o ^ 1,
    frage: (o, n) => n + (o & 1 ? ' hat eine Karte gefunden und sucht jemanden, der für sie durchs Dunkle läuft. Gehst du?' : ' geht ins dunkle Labyrinth und drückt dir die Karte in die Hand. Lotst du?'), stand: (e) => D.GROESSEN.map((g, i) => e['z' + i] ? g.name + ' ' + zeit(e['z' + i]) : '').filter(Boolean).join(', '),
    regeln: (l) => l.lader === !(l.o & 1) ? ['Du läufst. Hol alle Schlüssel und finde das Tor. Dein Licht reicht nur ein paar Schritte.', 'Falltüren siehst du nicht, Wächter spät. Folge dem Irrlicht. Leuchtet es rot, bleib stehen.'] : ['Du hast die Karte. Mit den Richtungen oder einem Tipp bewegst du das Irrlicht, dem der andere folgt.', 'A lässt es rot aufleuchten: Halt! Falltüren und Wächter siehst nur du.'],
    beginne(l) { const L = D.baue(l.saat, l.o >> 1); Object.assign(l, { L, laeufer: l.lader === !(l.o & 1), zeit: 0, hat: 0, zurueck: 0, kennt: 0, d: 1, schritt: 0, starr: 0, hinweis: 0, puffer: null, fertig: false, irr: L.start.slice(), irrBild: L.start.slice(), ruf: 0, rufT: 0, satz: '' }); setze(l, ...L.start); l.farbe = null; },
    takt(l) { l.zeit++; if (l.rufT > 0) l.rufT--; for (const i of [0, 1]) l.irrBild[i] += (l.irr[i] - l.irrBild[i]) * 0.16; if (l.laeufer) laufe(l); else lenke(l); },
    taste(l, k) { if (k in TAB) { if (l.laeufer) l.puffer = k; else schiebe(l, TAB[k]); } else if (k === 'a' && !l.laeufer) halt(l); },
    tipp(l, x, y) { if (l.laeufer) return; const m = mass(l.L); irrHin(l, Math.floor((x - m.x) / m.q), Math.floor((y - m.y) / m.q)); },
    pruefe(d, l) {
      const L = l.L; if (!L) return null; if (d.t === 'k') return ganz(d.x, 0, L.b - 1) && ganz(d.y, 0, L.h - 1) && ganz(d.r, 0, 1e5) ? d : null;
      return d.t === 'l' && ganz(d.x, 0, L.b - 1) && ganz(d.y, 0, L.h - 1) && !wandBei(L, d.x, d.y) && ganz(d.d, 0, 3) && ganz(d.z, 0, 1e7) && ganz(d.k, 0, (1 << L.schluessel.length) - 1) && ganz(d.c, 0, 1e5) && ganz(d.g, 0, (1 << L.gruben.length) - 1) ? d : null;
    },
    an(l, d) {
      if (l.phase !== 'laeuft') return; if (d.t === 'k' && l.laeufer) { l.irr = [d.x, d.y]; if (d.r > l.ruf) { l.ruf = d.r; l.rufT = 60; ton(83, 0.12, 'square', 0.06); ton(83, 0.3, 'square', 0.04); } return; } if (d.t !== 'l' || l.laeufer) return;
      if (Math.abs(d.z - l.zeit) > 20) l.zeit = d.z; else l.zeit += Math.sign(d.z - l.zeit); if (d.k !== l.hat) ton(79, 0.2, 'triangle', 0.06); if (d.c > l.zurueck) { ton(44, 0.3, 'sawtooth', 0.04); setze(l, d.x, d.y); l.starr = 90; } Object.assign(l, { x: d.x, y: d.y, d: d.d, hat: d.k, zurueck: d.c, kennt: d.g }); if (d.f) { l.zeit = d.z; ende(l); }
    },
    melde(l) { if (l.laeufer) meldeLauf(l); else if (l.phase === 'laeuft') meldeKarte(l); }, wieder(l) { this.melde(l); },
    male(l) { if (l.laeufer) maleLauf(l); else maleKarte(l); },
  });

  // ---------- Bild: was beide zeigen ----------
  function leiste(l) { ctx.fillStyle = '#14122a'; ctx.fillRect(0, 0, 240, KOPF); ctx.fillStyle = '#4a4488'; ctx.fillRect(0, KOPF - 1, 240, 1); l.L.schluessel.forEach((_, i) => schluessel(12 + i * 14, 7, 1, l.hat >> i & 1 ? 1 : 0.25)); tx(zeit(l.zeit), 120, 3, { g: 8, a: 'center', c: '#ffe9a8' }); tx(l.zurueck ? l.zurueck + ' mal zurück' : '', 234, 4, { g: 7, a: 'right', c: '#c8a8b8' }); }
  function schluessel(x, y, m, a) { ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(m, m); for (const [f, v] of [['#5a3a10', 0.7], ['#ffd858', 0]]) { ctx.strokeStyle = ctx.fillStyle = f; ctx.lineWidth = 1.5 + v; ctx.beginPath(); ctx.arc(-3, 0, 2.2, 0, 7); ctx.stroke(); ctx.fillRect(-1 - v / 2, -0.75 - v / 2, 6 + v, 1.5 + v); ctx.fillRect(3 - v / 2, 0, 1.2 + v, 2.6 + v / 2); ctx.fillRect(1 - v / 2, 0, 1 + v, 2 + v / 2); } ctx.restore(); }
  function irrlicht(x, y, m, rot) { const p = Math.sin(bildNr / 9); for (const [r, a] of [[11 + p, 0.16], [7 + p * 0.6, 0.3], [3.6, 0.75]]) { ctx.fillStyle = rot ? 'rgba(255,70,50,' + a + ')' : 'rgba(150,255,190,' + a + ')'; ctx.beginPath(); ctx.arc(x, y + p * m, r * m, 0, 7); ctx.fill(); } ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x, y + p * m, 1.7 * m, 0, 7); ctx.fill(); }
  const mensch = (look, d, schritt, x, y, m) => { const fr = schritt === null ? 0 : [1, 0, 2, 0][(schritt >> 3) & 3]; ctx.drawImage(figurBild(LOOK[look]), (d * FIG_FRAMES + fr) * FIG_W, 0, FIG_W, FIG_H, x - 12 * m, y - 21 * m, 24 * m, 28 * m); };

  // ---------- Bild: im Dunkeln ----------
  const A = 16, zufallig = (x, y) => ((x * 7919 + y * 104729 + x * y * 31) % 1009) / 1009; let dunkel = null;
  function kachelMalen(L, x, y, a, b) {
    const w = wandBei(L, x, y), unten = w && !wandBei(L, x, y + 1), B = SPIELE.bild(!w ? 'labboden' : unten ? 'labwand' : 'labdach');
    if (B) { ctx.drawImage(B, a, b, A, A); if (!w) { if (wandBei(L, x, y - 1)) { ctx.fillStyle = 'rgba(16,10,40,0.3)'; ctx.fillRect(a, b, A, 3); } return; } if (!unten) { ctx.fillStyle = '#7a83c8'; if (!wandBei(L, x, y - 1)) ctx.fillRect(a, b, A, 1); if (!wandBei(L, x - 1, y)) ctx.fillRect(a, b, 1, A); if (!wandBei(L, x + 1, y)) ctx.fillRect(a + A - 1, b, 1, A); } return; }
    const v = zufallig(x, y); if (!wandBei(L, x, y)) { ctx.fillStyle = ['#8c8272', '#968c7a', '#827866'][Math.floor(v * 3)]; ctx.fillRect(a, b, A, A); ctx.fillStyle = 'rgba(40,28,30,0.35)'; ctx.fillRect(a, b, A, 0.5); ctx.fillRect(a + (y & 1 ? 8 : 0), b, 0.5, A); if (v > 0.8) { ctx.fillStyle = '#58745e'; ctx.fillRect(a + 3, b + 9, 4, 1.5); ctx.fillRect(a + 5, b + 7.5, 3, 2); } if (wandBei(L, x, y - 1)) { ctx.fillStyle = 'rgba(16,10,40,0.35)'; ctx.fillRect(a, b, A, 4); } return; }
    const vorn = !wandBei(L, x, y + 1); ctx.fillStyle = '#211c38'; ctx.fillRect(a, b, A, A); ctx.fillStyle = '#6c659a'; if (!wandBei(L, x, y - 1)) ctx.fillRect(a, b, A, 1); if (!wandBei(L, x - 1, y)) ctx.fillRect(a, b, 1, A); if (!wandBei(L, x + 1, y)) ctx.fillRect(a + A - 1, b, 1, A); if (v > 0.55) { ctx.fillStyle = '#2c2648'; ctx.fillRect(a + 3 + v * 6, b + 4, 3, 2); } if (!vorn) return; ctx.fillStyle = '#8a84ac'; ctx.fillRect(a, b + 6, A, 10); ctx.fillStyle = '#a8a2c8'; ctx.fillRect(a, b + 6, A, 1); ctx.fillStyle = '#5c567c'; ctx.fillRect(a, b + 10.5, A, 0.75); ctx.fillRect(a + (x & 1 ? 5 : 10), b + 7, 0.75, 3.5); ctx.fillRect(a + (x & 1 ? 11 : 4), b + 11, 0.75, 5); ctx.fillRect(a, b + 15, A, 1);
  }
  function maleLauf(l) {
    const { L } = l, H = 160 - KOPF, kx = Math.round((l.px * A + 8 - 120) * 2) / 2, ky = Math.round((l.py * A + 8 - H / 2) * 2) / 2 - KOPF, sx = l.px * A + 8 - kx, sy = l.py * A + 8 - ky; ctx.fillStyle = '#1a1630'; ctx.fillRect(0, 0, 240, 160);
    const R = 5; for (let y = Math.floor(l.py) - 6; y <= l.py + 6; y++) for (let x = Math.floor(l.px) - 8; x <= l.px + 9; x++) kachelMalen(L, x, y, x * A - kx, y * A - ky);
    L.gruben.forEach(([x, y], i) => { if (!(l.kennt >> i & 1)) return; const B = SPIELE.bild('falltuer'); if (B) return void ctx.drawImage(B, x * A - kx, y * A - ky, A, A); ctx.fillStyle = '#0a0716'; ctx.fillRect(x * A - kx + 2, y * A - ky + 2, 12, 12); ctx.fillStyle = '#4a3a2a'; ctx.fillRect(x * A - kx + 2, y * A - ky + 2, 12, 2); }); L.schluessel.forEach(([x, y], i) => { if (l.hat >> i & 1) return; const B = SPIELE.bild('schluessel'), h = Math.sin(bildNr / 14); if (B) ctx.drawImage(B, x * A - kx, y * A - ky + h, A, A); else schluessel(x * A - kx + 8, y * A - ky + 8 + h, 1.3, 1); });
    tor(L.ziel[0] * A - kx, L.ziel[1] * A - ky, l.hat === (1 << L.schluessel.length) - 1); const W_ = L.waechter.map(w => D.wo(w, l.zeit)); for (const [x, y, d] of W_) mensch('nachtwache', d, l.zeit >> 1, x * A - kx + 8, y * A - ky + 8, 1); if (l.starr < 45) mensch('spieler', l.d, l.geht ? l.schritt : null, sx, sy, 1);
    // Das Dunkel liegt auf einem eigenen Blatt, Lichter stanzen Löcher hinein
    if (!dunkel) { dunkel = document.createElement('canvas'); dunkel.width = 240; dunkel.height = 160; } const c = dunkel.getContext('2d'), loch = (x, y, r, a) => { const g = c.createRadialGradient(x, y, r * 0.35, x, y, r); g.addColorStop(0, 'rgba(0,0,0,' + a + ')'); g.addColorStop(0.7, 'rgba(0,0,0,' + a * 0.6 + ')'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); };
    c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, 240, 160); c.fillStyle = 'rgba(7,5,20,0.985)'; c.fillRect(0, 0, 240, 160); c.globalCompositeOperation = 'destination-out'; loch(sx, sy, (LICHT + Math.sin(bildNr / 23) * 0.06) * A * (l.starr ? 0.3 : 1), 1); for (const [x, y] of W_) loch(x * A - kx + 8, y * A - ky + 8, 20, 0.8); ctx.drawImage(dunkel, 0, 0); const wx = (x) => x * A - kx + 8, wy = (y) => y * A - ky + 8; for (const [x, y] of W_) { ctx.fillStyle = 'rgba(255,190,80,0.13)'; ctx.beginPath(); ctx.arc(wx(x), wy(y), 17, 0, 7); ctx.fill(); }
    // Das Irrlicht scheint durch jede Wand. Ist es außerhalb, zeigt ein Pfeil hin
    const ix = wx(l.irrBild[0]), iy = wy(l.irrBild[1]) - 4, rot = l.rufT > 0; if (ix > 6 && ix < 234 && iy > KOPF + 6 && iy < 154) irrlicht(ix, iy, 1, rot); else { const w = Math.atan2(iy - sy, ix - sx), f = Math.min(108 / Math.abs(Math.cos(w)), 60 / Math.abs(Math.sin(w))); ctx.save(); ctx.translate(sx + Math.cos(w) * f, sy + Math.sin(w) * f); ctx.rotate(w); ctx.fillStyle = rot ? '#ff5038' : '#96ffbe'; ctx.beginPath(); ctx.moveTo(7, 0); ctx.lineTo(-4, -5); ctx.lineTo(-1, 0); ctx.lineTo(-4, 5); ctx.fill(); ctx.restore(); }
    if (rot) { ctx.strokeStyle = 'rgba(255,70,50,' + (l.rufT / 60).toFixed(2) + ')'; ctx.lineWidth = 5; ctx.strokeRect(2, KOPF + 2, 236, 160 - KOPF - 4); tx('Halt!', 120, KOPF + 8, { g: 14, a: 'center', fett: true, c: '#ff8a70', schatten: '#1a0a10' }); } leiste(l);
    const satz = l.starr ? l.satz : l.hinweis > 0 ? 'Das Tor ist zu. Es fehlt noch ein Schlüssel.' : l.t < 150 ? 'Du läufst. Folge dem Irrlicht.' : ''; if (satz) { const Z_ = umbruch(satz, 200, 7.5), h = Z_.length * 10 + 8; kasten(14, 156 - h, 212, h); Z_.forEach((z, i) => tx(z, 120, 160 - h + i * 10, { g: 7.5, a: 'center', c: TINTE })); }
  }
  function tor(x, y, auf) { const B = SPIELE.bild(auf ? 'labtor_auf' : 'labtor_zu'); if (B) return void ctx.drawImage(B, x, y, A, A); ctx.fillStyle = '#c8a24a'; ctx.fillRect(x + 1, y - 3, 14, 18); ctx.fillStyle = auf ? '#fff4c0' : '#3a2a1c'; ctx.fillRect(x + 3, y - 1, 10, 16); if (auf) return; ctx.fillStyle = '#7a5a30'; for (const a of [4, 7.2, 10.4]) ctx.fillRect(x + a, y - 1, 1.6, 16); ctx.fillStyle = '#ffd858'; ctx.fillRect(x + 7, y + 6, 2, 3); }

  // ---------- Bild: die Karte ----------
  const mass = (L) => { const q = Math.min(Math.floor(232 / L.b), Math.floor((156 - KOPF) / L.h)); return { q, x: Math.round((240 - q * L.b) / 2), y: KOPF + Math.round((160 - KOPF - q * L.h) / 2) }; };
  function grund(L) { const { q } = mass(L), c = document.createElement('canvas'), n = 2; c.width = L.b * q * n; c.height = L.h * q * n; const x = c.getContext('2d'); x.scale(n, n); for (let j = 0; j < L.h; j++) for (let i = 0; i < L.b; i++) { const v = zufallig(i, j), w = wandBei(L, i, j); x.fillStyle = w ? ['#7a5636', '#82603e', '#745032'][Math.floor(v * 3)] : ['#f0dcae', '#ecd6a4', '#f4e2b8'][Math.floor(v * 3)]; x.fillRect(i * q, j * q, q, q); if (w && !wandBei(L, i, j + 1)) { x.fillStyle = '#4e3520'; x.fillRect(i * q, j * q + q - 1, q, 1); } if (w && !wandBei(L, i, j - 1)) { x.fillStyle = '#a8845a'; x.fillRect(i * q, j * q, q, 0.5); } } return c; }
  function maleKarte(l) {
    const { L } = l, m = mass(L), q = m.q, f = q / 12, wx = (x) => m.x + (x + 0.5) * q, wy = (y) => m.y + (y + 0.5) * q; ctx.fillStyle = '#3a2818'; ctx.fillRect(0, 0, 240, 160); if (!l.farbe) l.farbe = grund(L); ctx.drawImage(l.farbe, m.x, m.y, L.b * q, L.h * q);
    for (const w of L.waechter) { ctx.strokeStyle = 'rgba(190,50,40,0.5)'; ctx.lineWidth = 1; ctx.setLineDash([2, 2]); ctx.beginPath(); w.forEach(([x, y], i) => i ? ctx.lineTo(wx(x), wy(y)) : ctx.moveTo(wx(x), wy(y))); ctx.stroke(); ctx.setLineDash([]); }
    L.gruben.forEach(([x, y]) => { const r = q * 0.3; ctx.fillStyle = '#2a1a10'; ctx.fillRect(wx(x) - q * 0.4, wy(y) - q * 0.4, q * 0.8, q * 0.8); ctx.strokeStyle = '#f0785a'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(wx(x) - r, wy(y) - r); ctx.lineTo(wx(x) + r, wy(y) + r); ctx.moveTo(wx(x) + r, wy(y) - r); ctx.lineTo(wx(x) - r, wy(y) + r); ctx.stroke(); });
    ctx.fillStyle = '#7ab04a'; ctx.fillRect(wx(L.start[0]) - q * 0.36, wy(L.start[1]) - q * 0.36, q * 0.72, q * 0.72); ctx.save(); ctx.translate(wx(L.ziel[0]) - 8 * f, wy(L.ziel[1]) - 8 * f); ctx.scale(f, f); tor(0, 0, l.hat === (1 << L.schluessel.length) - 1); ctx.restore(); L.schluessel.forEach(([x, y], i) => { if (!(l.hat >> i & 1)) schluessel(wx(x), wy(y), f * 1.1, 1); });
    const g = Math.max(0.62, f * 0.85); for (const w of L.waechter) { const [x, y, d] = D.wo(w, l.zeit); ctx.fillStyle = 'rgba(220,60,40,0.28)'; ctx.beginPath(); ctx.arc(wx(x), wy(y), q * 0.75, 0, 7); ctx.fill(); mensch('nachtwache', d, l.zeit >> 1, wx(x), wy(y), g); } ctx.fillStyle = 'rgba(70,130,230,0.3)'; ctx.beginPath(); ctx.arc(wx(l.px), wy(l.py), q * 0.8, 0, 7); ctx.fill(); mensch('freund', l.d, l.px !== l.x || l.py !== l.y ? l.zeit : null, wx(l.px), wy(l.py), g);
    irrlicht(wx(l.irrBild[0]), wy(l.irrBild[1]), Math.max(0.6, f * 0.8), l.rufT > 0); leiste(l); if (l.t < 150) { kasten(14, 138, 212, 18); tx('Zeig mit dem Irrlicht den Weg. A ruft Halt.', 120, 143, { g: 7.5, a: 'center', c: TINTE }); }
  }
}
