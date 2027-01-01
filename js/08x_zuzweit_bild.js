'use strict';
// ===================================================================
// NACHHALL  -  Zu zweit: was man vom anderen sieht. Figur mit Begleiter, Name, Sprechblase und das Schild oben rechts
// Keine neuen Bilder: Der Freund ist die eigene Figur mit blauer Kappe und lila Rucksack, umgefärbt aus demselben Bild.
// ===================================================================
LOOK.freund = { haar: '#3a2a1c', hemd: '#e0a030', hose: '#4a5a8a', hut: '#3a78c8' };
{
  const Z = ZUZWEIT, GEFAERBT = new WeakMap();
  const ton = (r, g, b) => { const M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m; return { h: !d ? 0 : M === r ? ((g - b) / d * 60 + 360) % 360 : M === g ? (b - r) / d * 60 + 120 : (r - g) / d * 60 + 240, s: M ? d / M : 0, v: M / 255 }; };
  const farbe = (h, s, v) => [5, 3, 1].map(n => { const k = (n + h / 60) % 6; return Math.round(255 * (v - v * s * Math.max(0, Math.min(k, 4 - k, 1)))); });
  function umfaerben(b) {
    const c = document.createElement('canvas'); c.width = b.width; c.height = b.height; const x = c.getContext('2d'); x.drawImage(b, 0, 0); const d = x.getImageData(0, 0, c.width, c.height), p = d.data;
    for (let i = 0; i < p.length; i += 4) { if (!p[i + 3]) continue; const q = ton(p[i], p[i + 1], p[i + 2]), kappe = q.s > 0.52 && (q.h > 335 || q.h < 14), sack = q.s > 0.35 && q.h > 140 && q.h < 190; if (!kappe && !sack) continue; const [r, g, a] = kappe ? farbe(212, q.s * 0.95, q.v) : farbe(285, q.s * 0.8, Math.min(1, q.v * 1.1)); p[i] = r; p[i + 1] = g; p[i + 2] = a; }
    x.putImageData(d, 0, 0); return c;
  }
  { const alt = figurBild; figurBild = function (look) { if (look !== LOOK.freund) return alt(look); const b = alt(LOOK.spieler); let c = GEFAERBT.get(b); if (!c) GEFAERBT.set(b, c = umfaerben(b)); return c; }; }

  // ---------- Figur und Begleiter zwischen allen anderen ----------
  let SICHT = null;                                    // wo er in diesem Bild steht, in Punkten von 480 x 320
  const hier = () => Z.freund && W && Z.freund.karte === W.karte.id;
  const gras = (x, y, kx, ky) => { if (kachel(x, y) === ',') ctx.drawImage(hochBild(hochSaat(x, y), true), x * K2 - 3 - kx, y * K2 - 3 - ky); };
  function figur(X, kx, ky) {
    const F = Z.freund, x = Math.round(F.px * 2) - kx, y = Math.round(F.py * 2) - ky, fr = F.geht ? [1, 0, 2, 0][(F.schritt >> 3) & 3] : 0; X.save(); if (Z.stand !== 'da') X.globalAlpha = 0.45;
    if (F.ritt && kachel(F.x, F.y) === '~') { const a = LOOK.spieler; maleSchwimmer(X, x + 16, y + 22, F.ritt, F.dir, !!F.geht, (sitz) => { LOOK.spieler = LOOK.freund; try { reiterBild(X, F.dir, x + 16, sitz, 0); } finally { LOOK.spieler = a; } }); }
    else {
      const hop = F.satz ? Math.round(Math.sin(Math.PI * Math.min(1, (Math.abs(F.x * TS - F.px) + Math.abs(F.y * TS - F.py)) / F.satz)) * 14) : 0; X.fillStyle = 'rgba(16,24,20,0.28)'; X.beginPath(); X.ellipse(x + 16, y + 30, 12, 4.4, 0, 0, 7); X.fill();
      X.drawImage(figurBild(LOOK.freund), (F.dir * FIG_FRAMES + fr) * FIG_W, 0, FIG_W, FIG_H, x - 8, y - 24 - hop, FIG_W, FIG_H); if (!hop) gras(F.x, F.y, kx, ky);
    } X.restore();
  }
  function begleiter(X, kx, ky) { const F = Z.freund, B = F.bei; X.save(); if (Z.stand !== 'da') X.globalAlpha = 0.45; maleGang(X, Math.round(B.px * 2) - kx + 16, Math.round(B.py * 2) - ky + 29, { nr: F.tier.nr, glanz: F.tier.glanz, dir: B.dir, weg: B.lief, geht: !B.ruhe, ruhe: B.ruhe, froh: false }); X.restore(); gras(B.x, B.y, kx, ky); }
  { const alt = zeichneKarte; zeichneKarte = function (X, k, kx, ky, vw, vh, nr, bew, ...r) {
    if (X === ctx && bew && W && k === W.karte) { SICHT = null; if (hier()) { const F = Z.freund; SICHT = [F.px * 2 - kx + 16, F.py * 2 - ky]; bew.unshift({ y: F.py * 2 + 0.5, z() { figur(X, kx, ky); } }); if (F.tier && !k.innen && !F.ritt) bew.unshift({ y: F.bei.py * 2 - 0.5, z() { begleiter(X, kx, ky); } }); } }
    return alt(X, k, kx, ky, vw, vh, nr, bew, ...r); }; }

  // ---------- Darüber: Name, Sprechblase, Schild ----------
  const blase = (mitte, unten, text) => { const b = breite(text, 7) + 12, x = Math.max(2 + RAND.x / 2, Math.min(238 - RAND.x / 2 - b, mitte - b / 2)), y = Math.max(2 + RAND.y / 2, unten - 17); kasten(x, y, b, 14, { c: '#fffaf0' }); tx(text, x + 6, y + 3.4, { g: 7, c: TINTE }); };
  const wasTut = (F) => Z.stand === 'kurzweg' ? '. . .' : F.was === 'kampf' ? 'kämpft' : '';
  const ortName = (id) => { const k = KARTEN[id]; return k ? k.titel || '' : ''; };
  Z.schild = null;                                     // Tippfläche in Bildpunkten: { x, y, w, h }
  function schild() {
    const F = Z.freund, da = hier() && SICHT && SICHT[0] > RAND.x + 4 && SICHT[0] < 476 - RAND.x && SICHT[1] > RAND.y - 8 && SICHT[1] < 330 - RAND.y; let t = Z.meldung ? Z.meldung.text : Z.stand === 'fragt' ? Z.bittet() + ' klopft an' : ''; Z.schild = null; const pfeil = !t && F && hier() && SICHT && !da;
    if (!t && F && F.spruch && !da) t = F.name + ': ' + F.spruch.text; if (!t && F && Z.stand === 'kurzweg') t = F.name + ' ist kurz weg'; if (!t && F && !da) t = pfeil ? F.name : F.name + (F.karte ? ': ' + ortName(F.karte) : ''); if (!t) return;
    let g = 7; while (g > 5.5 && breite(t, g) > 178) g -= 0.5; while (breite(t, g) > 178) t = t.slice(0, -2).trimEnd() + '…'; const b = breite(t, g) + 12 + (pfeil ? 11 : 0), x = 236 - RAND.x / 2 - b, y = 4 + RAND.y / 2 + RAND.oben + (W.zielT > 0 ? 46 : W.titelT > 0 && b > 110 ? 18 : 0); kasten(x, y, b, 15, { c: Z.meldung ? '#fff3cc' : '#eaf2ff' }); tx(t, x + 6, y + 4, { g, c: TINTE }); Z.schild = { x, y, w: b, h: 15 };
    if (pfeil) { const w = Math.atan2(SICHT[1] - 160, SICHT[0] - 240); ctx.save(); ctx.translate(x + b - 9, y + 7.5); ctx.rotate(w); ctx.fillStyle = '#2f68b8'; ctx.beginPath(); ctx.moveTo(5, 0); ctx.lineTo(-3.5, -4); ctx.lineTo(-1.5, 0); ctx.lineTo(-3.5, 4); ctx.fill(); ctx.restore(); }
  }
  { const alt = zeichneWelt; zeichneWelt = function () {
    alt(); if (KS.offen || !W || Z.stand === 'aus' && !Z.meldung) { Z.schild = null; return; } if (W.wechsel || W.fade > 6 || (typeof LANDBILD !== 'undefined' && LANDBILD.wartet && LANDBILD.wartet())) return; ctx.setTransform(SC, 0, 0, SC, 0, 0); const F = Z.freund;
    if (F && hier() && SICHT) { const x = SICHT[0] / 2, oben = SICHT[1] / 2 - 13, was = wasTut(F); if (F.spruch) blase(x, oben, F.spruch.text); else if (was) blase(x, oben, was); else { tx(F.name, x, oben - 7, { g: 6, a: 'center', c: '#dcecff', schatten: '#10204a' }); } }
    if (Z.meinSpruch) { const s = W.s, k = W.karte, K = Z.kamera(k, s); blase((s.px * 2 - K[0] + 16) / 2, (s.py * 2 - K[1]) / 2 - 13, Z.meinSpruch.text); } if (!UI.length) schild(); else Z.schild = null;
  }; }
  Z.kamera = (k, s) => weltKamera(k, s);
}
