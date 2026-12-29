// ===== FREIE SICHT: an diesen Feldern liegt, steht oder führt etwas, das man sehen soll =====
// Die Bäume davor rücken so weit nach unten, dass ihre Kronen das Feld nicht mehr zudecken. Wo unter ihnen kein Wald mehr kommt, bleibt der Baum weg.
// Bäume genau daneben kommen hinter das Ding statt davor. Kletterwände zeichnet das Spiel besonders weit hinten, sie brauchen dafür eine dritte Zahl.
// Nachgemessen wird mit tools/sichttest.py. Neue Dinge gehören am besten gleich an eine offene Stelle, diese Liste ist für die Ränder im Wald.
const FREIE_SICHT = {
  flussaue: '22,15', quellsee: '3,11', moosgarten: '18,4', dickichtweg: '4,8 10,14 15,23', lianenfurt: '21,18', verwachsen: '3,10 8,12', blaetterdach: '10,18', alterkanal: '36,3,64',
  torfstich: '5,18 10,19', moorlager: '12,18 8,17', treibwiese: '3,27', schilfsee: '19,18', tropfstein: '21,17 19,20', unterfluss: '8,26',
  irrlichthain: '12,15', tanzhoehle: '12,14', zwischenstufe: '9,13', kristallherz: '10,14', mondbucht: '13,15',
  lerchenweg: '3,5 27,10 4,7,64', mohnfelder: '39,9', scheuchenfeld: '32,8 13,11', tannengrund: '33,12', lawinenhang: '6,43',
  duenenweg: '36,7 38,23', treibsand: '30,34', glaswueste: '25,11 29,11 32,21', knochental: '3,28 8,9', schwefelweg: '24,19', lavafurt: '2,24',
};
{
  let karte = null; const mit = (k, tu) => { const vor = karte; karte = FREIE_SICHT[k.id] && KARTEN[k.id] === k ? k : null; try { return tu(); } finally { karte = vor; } }, wald = (k, x, y) => y >= k.h || (k.z[y] || [])[x] === '#';
  for (const id in FREIE_SICHT) FREIE_SICHT[id] = FREIE_SICHT[id].split(' ').map(p => p.split(',').map(Number));
  { const alt = kartenTeile; kartenTeile = function (k) { return mit(k, () => alt(k)); }; }
  { const alt = zeichneKarte; zeichneKarte = function (X, k, ...rest) { return mit(k, () => alt(X, k, ...rest)); }; }
  const alt = baumDing; baumDing = function (x, y, tiefe) {
    const o = alt(x, y, tiefe); if (!karte || !o || !o.b) return o; let tiefer = 0, neben = 0;
    for (const [fx, fy, n] of FREIE_SICHT[karte.id]) if ((y === fy || (karte.sg && y === fy - 1)) && Math.abs(x - fx) < 4) neben = n || 14; else if (y > fy && o.t < (fy + 1) * K2 && o.x < (fx + 1) * K2 + 2 && o.x + o.b.width > fx * K2 - 2) tiefer = Math.max(tiefer, (fy + 1) * K2 - 4 - o.t);
    if (!tiefer) return neben ? Object.assign({}, o, { y: o.y - neben }) : o; let platz = 0; while (platz < 5 && wald(karte, x, y + 1 + platz)) platz++;
    const bleibt = tiefer <= platz * K2 + 26;
    return Object.assign({}, o, { y: o.y - neben, t: o.t + (bleibt ? tiefer : 9999), s: bleibt && o.s ? [o.s[0], o.s[1] + tiefer, ...o.s.slice(2)] : null });
  };
}
// Der Funke aus „Licht Nummer 16“ geht nachts wirklich nicht aus: ein warmer Schein über dem Dunkel und dem Nebel
{ const alt = zeichneStimmung; zeichneStimmung = function (k, kx, ky, dunkel) {
  alt(k, kx, ky, dunkel); if (dunkel <= 0.05) return;
  for (const e of k.extras || []) if (e.bild === 'funke') { const x = e.x * 16 + 8 - kx / 2, y = e.y * 16 + 7 - ky / 2; if (x < -30 || y < -30 || x > BILD.x(270) || y > BILD.y(190)) continue;
    const r = 22 + Math.sin(bildNr / 22) * 1.5, g = ctx.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, 'rgba(255,214,120,0.85)'); g.addColorStop(0.22, 'rgba(255,170,70,0.5)'); g.addColorStop(1, 'rgba(255,140,50,0)');
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = dunkel; ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore(); }
}; }
