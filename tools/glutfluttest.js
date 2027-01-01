// Rechnet jeden Raum von Glut und Flut durch (js/05n_glutflut.js), beide Figuren zugleich, jede mögliche Lage:
//   Durch ein Tor oder ins Dunkel geht hier nur, wem es vor und nach dem Schritt des anderen offen steht oder hell ist. So verlangt kein Raum, dass beide im selben Augenblick treten.
//   lösbar zu zweit, allein nicht, keine Sackgasse (jeder darf jederzeit zurück an den Anfang), jeder Stein erreichbar.   Aufruf: node tools/glutfluttest.js [raum]
//   node tools/glutfluttest.js --weg    schreibt je Raum einen Lösungsweg nach tools/glutflut_wege.json, den GF in tools/schnelltest.py im echten Spiel abläuft
const G = require('../js/05n_glutflut.js'), WEG = process.argv.includes('--weg'), nur = process.argv[2] && !WEG && process.argv[2], wege = {}; let gut = true;
for (const r of Object.values(G.RAEUME)) {
  let S = 0; if (nur && r.id !== nur) continue; const t0 = Date.now(), L = G.lies(r), F = [], nr = {}, fehl = []; if (r.plan.some(z => z.length !== L.b)) fehl.push('ungleich lange Zeilen');
  r.plan.forEach((z, y) => [...z].forEach((c, x) => { if (!'|o123=></\\{}uvpq'.includes(c)) { nr[x + ',' + y] = F.length; F.push([x, y]); } }));
  const N = F.length, sandArt = [...new Set(L.platten.map(p => p.art).filter(a => 'yz'.includes(a)))], farben = L.platten.some(p => 'gf'.includes(p.art)), fb = L.hebel.length, H = 1 << fb + (farben ? 2 : 0), faerbe = (h, n) => n ? h & (1 << fb) - 1 | n << fb : h, name = (i) => F[i].join(), s0 = nr[L.start.glut], t0f = nr[L.start.flut];
  const neben = F.map(([x, y]) => [[0, 1], [0, -1], [1, 0], [-1, 0]].map(([a, b]) => [x + a, y + b])), hebelAn = F.map(([x, y]) => L.hebel.map((h, i) => h && Math.abs(h.x - x) + Math.abs(h.y - y) === 1 ? i : -1).filter(i => i >= 0));
  const torAn = F.map(([x, y]) => L.tore[x + ',' + y]), dunkel = F.map(([x, y]) => r.plan[y][x] === '#');
  const teile = (q) => { const g = q % N, f = Math.floor(q / N) % N, h = Math.floor(q / N / N) % H; let s = Math.floor(q / N / N / H); const u = sandArt.map(() => { const v = s % (S + 1); s = Math.floor(s / (S + 1)); return v; }); return [g, f, h, u]; }, fest = (g, f, h, u) => g + N * (f + N * (h + H * u.reduceRight((a, v) => a * (S + 1) + v, 0)));
  // Alle Lagen von einer aus. still: diese Figur rührt sich nicht ('glut' oder 'flut')
  const lauf = (still, kanten, glatt) => {
    S = sandArt.length ? still ? G.LANG : G.SAND : 0; const da = new Uint8Array(N * N * H * Math.pow(S + 1, sandArt.length)), reihe = [fest(s0, t0f, 0, sandArt.map(() => 0))], weit = [0], von = [-1], rueck = kanten && []; da[reihe[0]] = 1;
    for (let i = 0; i < reihe.length; i++) {
      const q = reihe[i], [g, f, h, u] = teile(q), wo = [name(g), name(f)], sandDa = (a) => u[sandArt.indexOf(a)] > 0, offen = (t) => G.offen(L, t, wo, h, sandDa), hell = (p) => G.licht(r, wo, h, sandDa).hell.has(p);
      const zug = (p, glut) => { if (still === (glut ? 'glut' : 'flut')) return [[p, 0]]; const Z = [[p, 0]]; for (const [x, y] of neben[p]) { const e = G.traegt(r, x, y, glut, offen, hell); if (e === true) Z.push([nr[x + ',' + y], 0]); else if (e === 'falsch' && !glatt) Z.push([glut ? s0 : t0f, 0]); } if (!glatt) Z.push([glut ? s0 : t0f, 0]); for (const b of hebelAn[p]) Z.push([p, 1 << b]); return Z; };
      // tritt: Farbplatte, auf die jemand gerade gestiegen ist. Beide im selben Augenblick gibt es hier nicht
      const tg = (p) => p !== g ? G.tritt(L, name(p), true) : 0, tf = (p) => p !== f ? G.tritt(L, name(p), false) : 0;
      const FZ = zug(f, false); for (const [g2, a] of zug(g, true)) for (const [f2, b] of FZ) { const A_ = tg(g2), B_ = tf(f2), ha = faerbe(h ^ a, A_), hb = faerbe(h ^ b, B_); if (A_ && B_) continue; if ((torAn[g2] && g2 !== g && !G.offen(L, torAn[g2], [name(g), name(f2)], hb, sandDa)) || (torAn[f2] && f2 !== f && !G.offen(L, torAn[f2], [name(g2), name(f)], ha, sandDa))) continue;
        if ((dunkel[g2] && g2 !== g && !G.licht(r, [name(g), name(f2)], h ^ b, sandDa).hell.has(name(g2))) || (dunkel[f2] && f2 !== f && !G.licht(r, [name(g2), name(f)], h ^ a, sandDa).hell.has(name(f2)))) continue; const u2 = sandArt.map((a2, n) => L.platten.some(p => p.art === a2 && (nr[p.x + ',' + p.y] === g2 || nr[p.x + ',' + p.y] === f2)) ? S : Math.max(0, u[n] - 1)), z = fest(g2, f2, faerbe(h ^ a ^ b, A_ || B_), u2); if (!da[z]) { da[z] = 1; reihe.push(z); weit.push(weit[i] + 1); von.push(i); } if (rueck) rueck.push(z, q); }
    } return { reihe, weit, von, rueck };
  };
  const allein = { glut: lauf('flut'), flut: lauf('glut') }, ort = (q, glut) => glut ? q % N : Math.floor(q / N) % N;
  const X = nr[L.ziel.glut], V = nr[L.ziel.flut], A = lauf('', true), ziel = A.reihe.filter(q => { const [g, f] = teile(q); return g === X && f === V; }); if (!ziel.length) fehl.push('nicht lösbar');
  if (ziel.length) { const E = A.rueck.length / 2, kopf = new Map(), naechst = new Int32Array(E); for (let e = 0; e < E; e++) { const z = A.rueck[2 * e]; naechst[e] = kopf.has(z) ? kopf.get(z) : -1; kopf.set(z, e); } const gutDa = new Set(ziel), R = ziel.slice(); for (let i = 0; i < R.length; i++) for (let e = kopf.has(R[i]) ? kopf.get(R[i]) : -1; e >= 0; e = naechst[e]) { const q = A.rueck[2 * e + 1]; if (!gutDa.has(q)) { gutDa.add(q); R.push(q); } }
    const tot = A.reihe.filter(q => !gutDa.has(q)); if (tot.length) fehl.push(tot.length + ' Sackgassen, z. B. ' + [0, tot.length >> 2, tot.length >> 1, tot.length - 1].map(i => teile(tot[i])).map(t => 'Glut ' + name(t[0]) + ' Flut ' + name(t[1]) + ' Hebel ' + t[2]).join(' / ')); }
  for (const s of L.steine) { const p = nr[s.x + ',' + s.y]; if (!A.reihe.some(q => teile(q)[s.glut ? 0 : 1] === p)) fehl.push('Stein ' + s.x + ',' + s.y + ' nicht erreichbar'); if (allein[s.glut ? 'glut' : 'flut'].reihe.some(q => ort(q, s.glut) === p)) s.leicht = true; }
  if (allein.glut.reihe.some(q => ort(q, true) === X)) fehl.push('Glut kommt allein ans Ziel'); if (allein.flut.reihe.some(q => ort(q, false) === V)) fehl.push('Flut kommt allein ans Ziel');
  if (WEG) { const B = lauf('', false, true); let i = B.reihe.findIndex(q => { const [g, f] = teile(q); return g === X && f === V; }); const W = []; for (; i >= 0; i = B.von[i]) { const [g, f, h] = teile(B.reihe[i]); W.unshift([...F[g], ...F[f], h]); } wege[r.id] = W; if (!W.length) fehl.push('ohne Zurück nicht lösbar'); }
  console.log((fehl.length ? 'FEHL ' : 'OK   ') + r.id + ' ' + r.titel + ': Felder ' + N + ', Lagen ' + A.reihe.length + ', kürzester Weg ' + A.weit[A.reihe.indexOf(ziel[0])] + ' Schritte, Steine ' + L.steine.length + ' (' + L.steine.filter(s => !s.leicht).length + ' nur zu zweit)' + (fehl.length ? ': ' + fehl.join('; ') : '') + ' ' + (Date.now() - t0) + ' ms'); if (fehl.length) gut = false;
}
if (WEG && gut) require('fs').writeFileSync(__dirname + '/glutflut_wege.json', '{\n' + Object.keys(wege).map(k => JSON.stringify(k) + ': ' + JSON.stringify(wege[k])).join(',\n') + '\n}\n');
console.log('GESAMT ' + (gut ? 'OK' : 'FEHLER')); process.exit(gut ? 0 : 1);
