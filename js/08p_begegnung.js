'use strict';
// ===================================================================
// NACHHALL  -  Der Park: das gemeinsame Ende aller Zonen, die Begegnung. Dazu die Schnittstelle für die neun Zonen. Übersicht: docs/nebenbei.md
//
// schonung.zone(kennung, { ... }) meldet eine Zone an, jedes Feld darf fehlen:
//   herein(S, k)                    beim Betreten, auch ohne Besuch. Eigener Zustand nur in S.z (S ist W.sg), er ist bei jedem Betreten neu und steht nie im Spielstand
//   takt(S, k)                      jedes Bild, nur bei laufendem Besuch und nur, wenn kein Fenster offen ist
//   schritt(S, x, y, rennt)         ein neues Feld, nur bei laufendem Besuch. true: Der Schritt ist verbraucht, das Gras würfelt nicht mehr
//   laut(l, x, y, rennt)            wie laut dieser Schritt für Gäste an Lockstellen ist (l ist die Vorgabe), gibt die neue Zahl zurück
//   unter(k, kx, ky)                malt mit ctx unter allen Figuren, 480 x 320 Punkte, ein Feld ist 32 groß: x * 32 - kx
//   ueber(k, kx, ky, dunkel)        malt mit ctx über Figuren und Nacht, 240 x 160 Punkte, ein Feld ist 16 groß: x * 16 - kx / 2. Danach kommen nur noch Halm und Siegelanzeige
//   hinter(g, X)                    malt hinter das Wesen in der Begegnung, 150 x 130 Punkte, es steht bei 75, 123. Ohne das Feld ein weicher heller Fleck
//   grundrate                       im Schnitt so viele Schritte in k.wiese bis zu einem Fund, Vorgabe 9, 0: keine Zufallsfunde. Auch als Funktion (S) => Zahl
//   fund(S)                         was ein Zufallsfund mitbringt, zum Beispiel { zut: 2, gut: true }
//   neu, urWort, bank, spur         Name der neuen Art, Satz zur ganz Seltenen, zwei Sätze für Bänke
//   kniff: { satz, male(x, y, w, h) } steht im Wartbuch, sobald man ihn einmal geschafft hat. male malt mit KS.X in das Feld, darf fehlen
// await schonung.begegne({ id, name, x, y, zut, gut, von }) läuft bis zum Ende und gibt zurück: 'gebunden', 'frei', 'geht', 'weg', 'weiter' oder null (kein Besuch).
//   Alles darf fehlen: id ist die Karte, name wird gewürfelt, x, y sucht sich einen Platz neben der Figur, zut ist das Startzutrauen 0 bis 5, gut heißt: Der Kniff ist gelungen
// schonung.waehle(id, { gut })      ein Name nach Tageszeit und Gewicht. Nur mit gut kann die neue Art kommen, mit jedem Mal eher, beim zwölften Mal sicher
// schonung.neuDran(id)              nur der Zähler: true, wenn jetzt die neue Art an der Reihe ist. Für Zonen, in denen sie ein eigenes Rätsel hat
// schonung.zonenZiel(id)            der Kniff ist geschafft: hakt das Ziel der Zone ab und schreibt den Kniff ins Wartbuch. schonung.kann(id) nur das zweite
// schonung.laeuft()                 Besuch da, kein Fenster, kein Wechsel, keine Begegnung
// Malwerkzeug und Bilder der alten drei liegen in schonung.bild, das Innere des Lockens in schonung.innen
// ===================================================================
{
const { ZONE, ZONEN, stand, besuch, eintrag, SCHLAG } = schonung, { melde, ring, passtZeit, stufe, fort, binde, laufen, nimmBeere, beerenWahl, CHANCE, KOERNER, maleHalm, pruefeSechs, sohlen, zw } = schonung.innen, { leinen, schein } = schonung.bild;
const LEISE = { grundrate: 9 }, FRUEH = 6, SPAET = 22, RUNDEN = 5;

// ---------- Ziele, die mit dem Park dazukamen. Sie zählen für sich, Schlichs Sohlen und Glas hängen weiter an den ersten acht ----------
schonung.ZIELE_PK = [
  ['furche', 'Furche', 'Im Kornmeer: Lass ein Wesen von selbst zu dir kommen.', [['ernte_kuerbis', 2]], 'pk_heide'],
  ['spur', 'Spur', 'Am Spurenhang: Folge einer Spur, ohne auf sie zu treten.', [['ernte_moehre', 2]], 'pk_schnee'],
  ['licht', 'Licht', 'Im Glimmgang: Folge einem Leuchten bis zum Schluss.', [['ernte_pilz', 2]], 'pk_kristall'],
  ['geleit', 'Geleit', 'Im Riffgarten: Schwimm mit einem Schatten eine ganze Runde.', [['ernte_salat', 2]], 'pk_lagune'],
  ['lauer', 'Lauer', 'Im Lugsand: Sei schon da, wenn jemand herausschaut.', [['ernte_melone', 2]], 'pk_wueste'],
  ['glut', 'Glut', 'Im Glutgarten: Bring eine Glut warm bis ans Ziel.', [['ernte_tomate', 2]], 'pk_vulkan'],
  ['neun', 'Neun', 'Triff alle neun, die es nur hier gibt.', [['goldsiegel', 1]]],
];
const S_ = (X, t, x, y) => { X.fillStyle = '#fff8e0'; X.font = 'bold 20px sans-serif'; X.textAlign = 'center'; X.fillText(t, x, y); };
const kann = (id) => { stand().kniff[id] = 1; }, zonenZiel = (id) => { const z = schonung.ZIELE_PK.find(q => q[4] === id); if (!besuch()) return; kann(id); if (z) schonung.ziel(z[0]); };
schonung.neunZahl = () => ZONEN.filter(id => ZONE[id] && ZONE[id].neu && (schonung.buch.kennt(ZONE[id].neu) || {}).n).length; schonung.pruefeNeun = () => { if (schonung.neunZahl() === ZONEN.length) schonung.ziel('neun'); };

// ---------- Wer kommt ----------
const artVon = (id, name) => KARTEN[id].sgArten.find(a => a.name === name);
function neuDran(id) { const n = (ZONE[id] || {}).neu; if (!n || !artVon(id, n)) return false; const P = stand().pech, p = P[id] || 0; if (p >= 11 || Math.random() < 0.1 + p * 0.06) { P[id] = 0; return true; } P[id] = p + 1; return false; }
function waehle(id, o) {
  const n = (ZONE[id] || {}).neu; if (o && o.gut && neuDran(id)) return n; const L = KARTEN[id].sgArten.filter(a => passtZeit(a) && !a.ur && a.name !== n), G = L.map(a => a.w * ((schonung.buch.kennt(a.name) || {}).n ? 1 : 1.5)); let q = Math.random() * G.reduce((a, b) => a + b, 0);
  for (let i = 0; i < L.length; i++) if ((q -= G[i]) <= 0) return L[i].name; return L[0].name;
}
const laeuft = () => !!(besuch() && W && W.sg && !W.sg.trifft && !UI.length && !sperre && !W.wechsel && !K);

// ---------- Das Gras: im Schnitt alle grundrate Schritte jemand, nie sofort, nie endlos ----------
// Neben einem Gast an der Lockstelle raschelt nichts, und wer rennt, sieht nur noch jemanden verschwinden
function schritt(S, x, y, rennt) {
  const k = W.karte, z = ZONE[k.id] || LEISE; if (z.schritt && z.schritt(S, x, y, rennt)) return; if (!k.wiese || !k.wiese.has(x + ',' + y) || S.gaeste.length || S.trifft) return;
  const r = typeof z.grundrate === 'function' ? z.grundrate(S) : z.grundrate === undefined ? 9 : z.grundrate; if (!r) return; const frueh = Math.min(FRUEH, Math.max(1, Math.floor(r / 2))), n = S.seit = (S.seit || 0) + 1;
  if (n < frueh || (n < SPAET && Math.random() > 1 / (r - frueh + 1))) return; S.seit = 0; if (rennt && !sohlen()) return husch(S, x, y);
  begegne(Object.assign({ von: 'gras' }, z.fund ? z.fund(S) : {}));
}
function husch(S, x, y) { ton(52, 0.06, 'sawtooth', 0.04); ton(60, 0.05, 'sawtooth', 0.03); staub(x + DX[W.s.dir], y + DY[W.s.dir], 9, ['#e8e4c0', '#a8c070', '#ffffff'], 1); ring((x + DX[W.s.dir]) * 32 + 16, (y + DY[W.s.dir]) * 32 + 26, 1.4, '#ffffff'); S.husch = (S.husch || 0) + 1; if (S.husch === 3 && !stand().tipp.husch) { stand().tipp.husch = 1; melde('Wer rennt, trifft nur Rücken.'); } }

// ---------- Die Regungen ----------
// satz: was man sieht. still, beere: Körner dazu. siegel: Körner mehr oder weniger beim Hinhalten. scheu: Beere oder Siegel lassen es zusammenzucken
// Stillhalten hilft nur dem, der gerade unsicher ist. Wer schnuppert, näher kommt oder gähnt, wartet auf etwas anderes
const REGUNG = {
  lauscht: { satz: 'spitzt die Ohren.', still: 1.2, passt: 0.5, lieb: 1, siegel: -1 },
  schnuppert: { satz: 'schnuppert in deine Richtung.', still: 0.2, passt: 1.5, lieb: 2.5, siegel: 0 },
  zoegert: { satz: 'hat schon einen Fuß in der Luft.', still: 0.8, passt: 0, lieb: 0, siegel: 0, scheu: 1 },
  neugierig: { satz: 'kommt einen halben Schritt näher.', still: 0.2, passt: 1, lieb: 1.5, siegel: 1 },
  gaehnt: { satz: 'gähnt. Man sieht alle Zähne. Beide.', still: 0.2, passt: 0.8, lieb: 1.5, siegel: 0.8 },
  ruhig: { satz: 'bleibt da. Es hat sich entschieden.', still: 0, passt: 0, lieb: 0, siegel: 0 },
};
const HAUFIG = { lauscht: 3, schnuppert: 3, zoegert: 2, neugierig: 2, gaehnt: 1.5 }, HANG = { scheu: { zoegert: 3 }, ohr: { lauscht: 3.5 }, ruhe: { gaehnt: 3.5 }, neu: { neugierig: 3, schnuppert: 1 } };
function regung(g) { if (g.zut >= KOERNER - 0.001) return 'ruhig'; const L = Object.keys(HAUFIG).filter(r => g.regungen.filter(q => q === r).length < 2), G = L.map(r => HAUFIG[r] + ((HANG[g.art.schlag] || {})[r] || 0)); let q = Math.random() * G.reduce((a, b) => a + b, 0), i = 0; while (i < L.length - 1 && (q -= G[i]) > 0) i++; g.regungen.push(L[i]); return L[i]; }
const chanceBei = (g) => Math.min(1, CHANCE[Math.max(0, Math.min(KOERNER, Math.floor(g.zut + REGUNG[g.r].siegel + 0.001)))] + (g.lieb ? 0.1 : 0));
const SAETZE = {
  still: { lauscht: 'Du atmest ganz flach. Die Ohren gehen wieder herunter.', schnuppert: 'Du riechst heute offenbar nach niemand Schlimmem.', zoegert: 'Du tust nichts. Darin wirst du besser. Der Fuß kommt wieder herunter.', neugierig: 'Du bleibst sitzen wie ein Stuhl. Ein netter Stuhl.', gaehnt: 'Du gähnst zurück. Das verbindet.', ruhig: 'Ihr schaut euch an. Es eilt überhaupt nicht.' },
  lieb: 'Das ist genau die richtige Beere. Man hört es kauen.', passt: 'Es nimmt sie und kaut sehr höflich.', falsch: 'Es riecht daran und dreht den Kopf weg.', zuckt: 'Zu schnell! Es macht einen Satz zurück.',
};

// ---------- Bilder: das Wesen mit seiner Haltung, das Zeichen über dem Kopf, das Feld unten ----------
const BLATT = leinen(150, 130), BX = BLATT.getContext('2d'); BX.imageSmoothingEnabled = false;
function maleTier(g) {
  const u = bildNr, nass = kachel(g.x, g.y) === '~', gras = kachel(g.x, g.y) === ','; g.t++; BX.setTransform(1, 0, 0, 1, 0, 0); BX.clearRect(0, 0, 150, 130);
  if (g.z === 'raschelt') { if (nass) { for (let i = 0; i < 3; i++) { const q = ((u + i * 14) % 42) / 42; BX.strokeStyle = 'rgba(220,250,250,' + (0.7 * (1 - q)).toFixed(2) + ')'; BX.lineWidth = 1.5; BX.beginPath(); BX.ellipse(75, 114, 4 + q * 16, 2 + q * 8, 0, 0, 7); BX.stroke(); } } else { if (gras) BX.drawImage(hochBild(hochSaat(g.x, g.y), false), 56 + ((u >> 2) & 1 ? 2 : -2), 94); for (let i = 0; i < 5; i++) { const p = ((u + i * 7) % 30) / 30; BX.fillStyle = i % 2 ? '#d8f49c' : '#8cc858'; BX.fillRect(58 + i * 8 + Math.sin(p * 6 + i) * 4, 110 - p * 26, 2, 2); } } return BLATT; }
  const seite = Math.sign(W.s.px - g.px) || 0, r = g.r; let sx = 1, sy = 1, dreh = 0, ab = 0, dx = 0, laeuft = false;
  if (g.z === 'zuckt') { ab = -Math.abs(Math.sin(g.t / 7)) * 12 * Math.max(0, 1 - g.t / 44); dx = -seite * Math.min(6, g.t / 3); sx = 0.92; sy = 1.1; } else if (g.z === 'geht') { laeuft = true; BX.globalAlpha = Math.max(0, 1 - g.t / 34); dx = -seite * g.t * 0.9; ab = seite ? 0 : -g.t * 0.6; } else if (g.z === 'auf') { const q = Math.min(1, g.t / 16); sy = 0.5 + q * 0.5 + Math.sin(q * 3.1) * 0.12; sx = 1.3 - q * 0.3; }
  else if (g.z === 'froh') { ab = -Math.abs(Math.sin(g.t / 6)) * 7; } else if (r === 'lauscht') { sy = 1.08; sx = 0.96; dreh = Math.sin(u / 26) * 0.03; } else if (r === 'schnuppert') { const q = Math.sin(u / 5); dx = seite * (3 + q); dreh = seite * (0.09 + q * 0.02); } else if (r === 'zoegert') { dx = -seite * 4 + ((u >> 2) & 1 ? 0.7 : -0.7); dreh = -seite * 0.07; ab = -2; }
  else if (r === 'neugierig') { dx = seite * (4 + Math.sin(u / 16) * 2); dreh = Math.sin(u / 20) * 0.06; } else if (r === 'gaehnt') { const q = Math.max(0, Math.sin(g.t / 22)); sy = 0.95 + q * 0.13; sx = 1.05 - q * 0.08; } else { const q = Math.sin(u / 24); sy = 1 + q * 0.012; }
  if (nass) maleSchwimmer(BX, 75 + dx, 118, { nr: g.nr, glanz: g.glanz }, g.dir, laeuft, null);
  else { const z = ZONE[W.karte.id]; if (g.z !== 'geht') { if (z && z.hinter) z.hinter(g, BX); else BX.drawImage(schein(), 29, 63); } BX.save(); BX.translate(75 + dx, 123 + ab); BX.rotate(dreh); BX.scale(sx, sy); maleGang(BX, 0, 0, { nr: g.nr, glanz: g.glanz, dir: g.dir, weg: laeuft ? g.t * 2 : 0, geht: laeuft, ruhe: 0 }); BX.restore(); if (gras && g.z !== 'geht' && W.karte.id !== 'pk_kristall') BX.drawImage(hochBild(hochSaat(g.x, g.y), true), 56, 94); }
  BX.globalAlpha = 1; return BLATT;
}
// Eine kleine Blase mit einem Bild darin, damit jede Regung auch ohne Text zu erkennen ist
function zeichen(r, x, y) {
  const c = ctx, q = bildNr, el = (a, b, p, s, f) => { c.fillStyle = f; c.beginPath(); c.ellipse(x + a, y + b, p, s, 0, 0, 7); c.fill(); }, bogen = (a, b, s, v, n, d) => { c.strokeStyle = d || '#2a2438'; c.lineWidth = 1; c.lineCap = 'round'; c.beginPath(); c.arc(x + a, y + b, s, v, n); c.stroke(); };
  el(0, 0, 10.5, 8, '#2a2438'); el(-2, 8, 2.6, 2.4, '#2a2438'); el(0, 0, 9.5, 7, '#fffaf0'); el(-2, 7.4, 1.6, 1.6, '#fffaf0');
  if (r === 'lauscht') { const n = (q >> 4) % 3; el(-4.5, 0.4, 2, 3, '#e8a060'); el(-4.2, 0.6, 0.9, 1.7, '#8a4a28'); for (let i = 0; i <= n; i++) bogen(-3.5, 0.4, 3.6 + i * 2.6, -0.8, 0.8, '#3a78b8'); }
  else if (r === 'schnuppert') { el(-3.4, 1.4, 3, 2.4, '#6a4a3a'); el(-4.2, 0.6, 1, 0.7, '#c8a088'); for (let i = 0; i < 3; i++) { const t = ((q + i * 16) % 48) / 48; c.globalAlpha = Math.sin(t * 3.1); el(7 - t * 8, -1.5 + i * 1.8, 1.2, 0.8, '#d86a7a'); } c.globalAlpha = 1; }
  else if (r === 'zoegert') { const n = (q >> 4) % 4; for (let i = 0; i < 3; i++) el(-4.6 + i * 4.6, 0.4 - (i === n ? 1.4 : 0), 1.4, 1.4, '#8a5a3a'); }
  else if (r === 'neugierig') { const h = Math.sin(q / 9) * 0.5; bogen(0, -1.8 + h, 2.5, 3.3, 7.1, '#c85040'); c.lineWidth = 1.6; bogen(0, -1.8 + h, 2.5, 3.3, 7.1, '#c85040'); el(0.6, 2 + h, 0.8, 1.2, '#c85040'); el(0.4, 4.7 + h, 1, 1, '#c85040'); }
  else if (r === 'gaehnt') { const o = 1.6 + Math.max(0, Math.sin(q / 22)) * 2.2; el(0, 0.4, 3.6, o, '#7a3040'); el(0, 0.4 + o * 0.45, 2.2, o * 0.45, '#e08090'); el(-1.4, 0.4 - o + 0.7, 0.8, 0.7, '#ffffff'); el(1.4, 0.4 - o + 0.7, 0.8, 0.7, '#ffffff'); }
  else if (r === '!') { el(0, -1.6, 1.3, 3.2, '#c83c30'); el(0, 3.8, 1.2, 1.2, '#c83c30'); }
  else { const h = 1 + Math.sin(q / 12) * 0.08; el(-1.7 * h, -1 * h, 2.2 * h, 2 * h, '#d84860'); el(1.7 * h, -1 * h, 2.2 * h, 2 * h, '#d84860'); c.fillStyle = '#d84860'; c.beginPath(); c.moveTo(x - 3.7 * h, y - 0.2); c.lineTo(x + 3.7 * h, y - 0.2); c.lineTo(x, y + 4 * h); c.fill(); }
}
// Hochkant ist das Bild schmal: Dort sind die vier Felder höher, damit ein Daumen sie trifft
const hoch = () => innerHeight > innerWidth, ZH = () => hoch() ? 24 : 16, PH = () => 32 + 2 * ZH(), feldY = () => 160 - PH() - 2;            // das Feld liegt immer unten, der Blick rutscht ein Stück mit, damit beide darüber stehen
function kopfzeile(g, satz) {
  const y = feldY(); kasten(3, y, 234, PH()); tx(g.name, 11, y + 5, { fett: true, c: '#2a2438' }); tx('Lv ' + g.lv, 15 + breite(g.name, 8) + 3, y + 6, { g: 7, c: '#7a6a5a' });
  const b = besuch(); ctx.drawImage(schonung.bild.siegelBild(), 214, y + 3.5, 11, 11); if (b) tx(String(b.siegel), 212, y + 5, { g: 7.5, a: 'right', c: b.siegel ? '#5a4a2a' : '#b84a38' });
  if (g.r !== 'ruhig') for (let i = 0; i < RUNDEN; i++) { const n = i < RUNDEN - g.runde; ctx.fillStyle = n ? '#5a9a48' : '#d4ccba'; ctx.beginPath(); ctx.ellipse(158 + i * 8, y + 9.5, 2.8, 1.9, -0.6, 0, 7); ctx.fill(); if (n) { ctx.fillStyle = '#a8d878'; ctx.fillRect(157 + i * 8, y + 8.5, 1.5, 0.75); } }      // so oft überlegt es noch
  tx(satz, 11, y + 16, { g: 7.5, c: '#4a4058' });
}
// Vier große Felder: Sie sind auch mit dem Daumen gut zu treffen
// Bei vollem Halm steht „Laufen lassen“ gleich mit im Feld, dann muss niemand noch einmal gefragt werden
function wahlFeld(g) {
  const b = besuch(), voll = g.zut >= KOERNER - 0.001, scheu = REGUNG[g.r].scheu, O = [['still', 'Stillhalten'], ['beere', 'Beere hinhalten', scheu ? 'zu früh' : '', scheu || !schonung.BEEREN.some(q => schonung.vorrat(q) > 0)], b.siegel || !voll ? ['siegel', 'Siegel hinhalten', !b.siegel ? '' : scheu ? 'zu früh' : Math.round(chanceBei(g) * 100) + ' %', scheu || !b.siegel] : ['frei', 'Laufen lassen'], voll && b.siegel ? ['frei', 'Laufen lassen'] : ['weiter', 'Weitergehen']]; let i = voll ? 2 : scheu && (g.zuletzt === 1 || g.zuletzt === 2) ? 0 : g.zuletzt || 0; const da = bildNr;      // auf etwas, das gerade zu früh ist, steht der Zeiger nie von selbst
  const P = (n) => [8 + (n % 2) * 113, feldY() + 27 + (n >> 1) * (ZH() + 1), 111, ZH()], nimm = (f, n) => { klick(); g.zuletzt = n; f.fertig(O[n][0]); };
  return fenster({
    merk: 'pk_begegnung', L: O, zeiger: () => i,
    zeichne() { kopfzeile(g, g.name + ' ' + REGUNG[g.r].satz); O.forEach((o, n) => { const [x, y, w, h] = P(n), an = n === i; ctx.fillStyle = an ? '#c85040' : '#cfc2a6'; ctx.fillRect(x + 1, y, w - 2, h); ctx.fillRect(x, y + 1, w, h - 2); ctx.fillStyle = an ? '#fff8e4' : '#f6eeda'; ctx.fillRect(x + 1, y + 1, w - 2, h - 2); tx(o[1], x + 7, y + h / 2 - 4.5, { g: 7.5, c: o[3] ? '#a89e90' : '#2a2438' }); if (o[2]) tx(o[2], x + w - 5, y + h / 2 - 4, { g: 7, a: 'right', c: '#8a5a2a' }); }); },
    tipp(px, py) { if (bildNr - da < 12) return; for (let n = 0; n < 4; n++) { const [x, y, w, h] = P(n); if (px >= x - 1 && px < x + w + 1 && py >= y && py < y + h + 1) { i = n; return nimm(this, n); } } },
    taste(k) { const a = i; if (k === 'a') return bildNr - da < 8 ? undefined : nimm(this, i); if (k === 'b') return this.fertig('weiter'); if (k === 'left' || k === 'right') i ^= 1; else if (k === 'up' || k === 'down') i ^= 2; if (a !== i) ton(76, 0.03, 'square', 0.03); },
  });
}
// Was darauf passiert, steht kurz im selben Feld und geht von selbst weiter. Ein Tipp geht schneller
function zeige(g, satz, n) { let t = n || 84; const q = umbruch(satz, 216, 7.5); return fenster({ merk: 'pk_satz', zeichne() { kopfzeile(g, q[0]); for (let i = 1; i < q.length; i++) tx(q[i], 11, feldY() + 16 + i * 11, { g: 7.5, c: '#4a4058' }); if (--t <= 0) this.fertig(); }, tipp() { if (t < (n || 84) - 12) this.fertig(); }, taste(k) { if ((k === 'a' || k === 'b') && t < (n || 84) - 12) this.fertig(); } }); }

// ---------- Der Ablauf ----------
let DURCH = null; const durch = (b) => { if (!b) return b; const c = DURCH && DURCH.width === b.width && DURCH.height === b.height ? DURCH : DURCH = leinen(b.width, b.height), X = c.getContext('2d'); X.clearRect(0, 0, c.width, c.height); X.globalAlpha = 0.72; X.drawImage(b, 0, 0); X.globalAlpha = 1; return c; };
function platz(o) {      // vor der Figur, zwei Felder weit, sonst wo es geht. Wer nach unten geht, trifft es neben sich, sonst verdeckt der Halm das Gesicht. Steht jemand auf der Stelle, die eine Zone nennt, daneben
  const s = W.s, gut = (x, y) => (frei(x, y) || (W.ritt && kachel(x, y) === '~')) && !(x === s.x && y === s.y) && !(W.karte.tore || []).some(t => t[0] === x && t[1] === y), L = []; if (o.x !== undefined) { if (gut(o.x, o.y)) return [o.x, o.y]; for (const [a, b] of N4) L.push([o.x + a, o.y + b]); }
  const D = [...new Set(s.dir ? [s.dir, 2, 3, 1, 0] : [2, 3, 0, 1])]; for (const d of D) if (gut(s.x + DX[d], s.y + DY[d])) L.push([s.x + DX[d] * 2, s.y + DY[d] * 2]); for (const d of D) L.push([s.x + DX[d], s.y + DY[d]]); return L.find(p => gut(...p)) || [s.x + DX[s.dir], s.y + DY[s.dir]];
}
async function lauf(o) {
  const S = W.sg, k = W.karte, id = o.id || k.id, s = W.s; if (!besuch() || !S || S.trifft) return null; const art = artVon(id, o.name || waehle(id, o)); if (!art) return null; S.trifft = 1; if (o.gut) kann(id); let g = null;
  try {
    while (s.geht > 0) { s.geht--; s.px += DX[s.dir]; s.py += DY[s.dir]; await pause(1); } s.px = s.x * TS; s.py = s.y * TS; if (ZIEH) ZIEH.rest = 0;      // erst den Schritt zu Ende gehen
    const [x, y] = platz(o), e = eintrag(art.name); g = S.gegenueber = { gast: 1, begegnung: 1, art, name: art.name, nr: wesenNr(art.name), lv: stufe(art), x, y, px: x * TS, py: y * TS, dir: s.x < x ? 2 : s.x > x ? 3 : s.y < y ? 1 : 0, l: null, z: 'raschelt', t: 0, r: '', regungen: [], runde: 0, zuckte: 0, zut: Math.max(0, Math.min(KOERNER, (o.zut || 0) + (e.freund ? 1 : 0))), glanz: Math.random() < 1 / 8192 };
    if (x === s.x && y === s.y - 1 && !W.ritt) g.py -= 9;      // direkt hinter einem wäre es ganz verdeckt
    s.dir = x < s.x ? 2 : x > s.x ? 3 : y < s.y ? 1 : 0; W.dinge.push({ sg: 1, gast: g, px: g.px, py: g.py, tief: s.y > y ? 28 : 46, male: () => maleTier(g) });      // tief: Es steht vor dem Gras auf seinem Feld, das drückt es sich zurecht, und vor den Pilzen neben den Locksteinen. Nur wer eine Reihe tiefer steht, steht noch davor
    if (!(s.y > y && s.y - y < 2 && Math.abs(s.x - x) < 2)) W.dinge.push({ sg: 1, gast: g, px: g.px, py: g.py, tief: 9999, male: () => durch(maleTier(g)) });      // Steht ein Baum davor, scheint es hindurch, wie die eigene Figur auch
    if (!o.leise) { for (let i = 0; i < 3; i++) { ton(40 + zufall(6), 0.07, 'sawtooth', 0.035); await pause(12); } } g.z = 'auf'; g.t = 0; ton(72, 0.12, 'sine', 0.06); ton(79, 0.2, 'sine', 0.05); if (kachel(x, y) !== '~') staub(x, y, 6, ['#d8f49c', '#8cc858', '#ffffff'], 0.7); await pause(20); g.z = 'da';
    e.n++; SP.gesehen[g.nr] = 1; schonung.pruefeNeun(); if (!stand().tipp.gras) { stand().tipp.gras = 1; await zeige(g, g.name + ' steht vor dir. Schau, was es gerade tut, und antworte darauf. Oder tu nichts, das ist auch eine Antwort.', 420); }
    return await runden(g, id, e);
  } finally { S.trifft = 0; S.gegenueber = null; S.seit = 0; if (g) { fort(g); if (W.sg === S) { S.x = s.x; S.y = s.y; S.still = 0; } } }
}
async function runden(g, id, e) {
  const geht = async (satz) => { g.z = 'geht'; g.t = 0; ton(57, 0.12, 'triangle', 0.05); await pause(34); melde(satz); return g.zuckte > 1 ? 'weg' : 'geht'; };
  const mehr = async (n, satz) => { const vor = Math.floor(g.zut + 0.001); g.zut = Math.min(KOERNER, g.zut + n); if (g.zut > KOERNER - 0.06) g.zut = KOERNER; for (let v = vor; v < Math.floor(g.zut + 0.001); v++) ton(67 + v * 3, 0.24, 'sine', 0.07); if (Math.floor(g.zut + 0.001) > vor) g.korn = 24; g.z = n > 1 ? 'froh' : 'da'; g.t = 0; await zeige(g, satz); g.z = 'da'; };
  const zuckt = async () => { g.zuckte++; g.schrecke = 1; g.zut = Math.max(0, g.zut - 1); g.z = 'zuckt'; g.t = 0; ton(79, 0.08, 'square', 0.05); ton(84, 0.1, 'square', 0.04); await zeige(g, SAETZE.zuckt, 60); g.z = 'da'; };
  for (let ruhe = 0; ;) {
    if (g.runde >= RUNDEN && g.zut < KOERNER - 0.001) { if (g.zut >= 3 && besuch().siegel && !stand().tipp.eher) { stand().tipp.eher = 1; await zeige(g, g.name + ' muss weiter. Vielleicht hätte es das Siegel schon genommen.', 200); } return geht(g.name + ' muss weiter. Es nickt noch einmal.'); } if (!ruhe) g.r = regung(g); ruhe = 1; g.t = 0; const w = await wahlFeld(g), r = REGUNG[g.r];
    if (w === 'weiter') return await geht('Du gehst weiter. Es schaut dir nach.'), 'weiter';
    if (w === 'still') { await mehr(r.still, SAETZE.still[g.r]); g.runde++; ruhe = 0; continue; }
    if (w === 'beere') {
      if (!schonung.BEEREN.some(q => schonung.vorrat(q) > 0)) { await zeige(g, 'Korb leer, Beutel leer. Es schaut trotzdem in deine Hand.'); continue; } const s = await beerenWahl(id, 'Was hältst du hin?', 'Hinhalten'); if (!s) continue; g.runde++; ruhe = 0;
      if (r.scheu) { await zuckt(); if (g.zuckte > 1) return geht('Weg. Das war ein Schreck zu viel.'); continue; } const lieb = g.art.lieb === s; if (!lieb && !g.art.auch.includes(s)) { ton(55, 0.12, 'triangle', 0.06); await zeige(g, SAETZE.falsch); continue; }
      nimmBeere(s); e.b[s] = 1; g.sorte = s; if (lieb) { e.lieb = 1; g.lieb = 1; pruefeSechs(); } for (let q = 0; q < 3; q++) { ton(54 + q * 3, 0.05, 'triangle', 0.06); await pause(6); } await mehr(lieb ? r.lieb : r.passt, lieb ? SAETZE.lieb : SAETZE.passt); continue;
    }
    if (w === 'siegel') {
      if (!besuch().siegel) { await zeige(g, 'Kein Gastsiegel mehr. Es tut so, als hätte es das nicht bemerkt.'); continue; } if (r.scheu) { g.runde++; ruhe = 0; await zuckt(); if (g.zuckte > 1) return geht('Weg. Das war ein Schreck zu viel.'); continue; }
      await binde(g, chanceBei(g)); if (g.fest) return 'gebunden'; g.z = 'geht'; g.t = 0; await pause(30); return 'geht';
    }
    if (w === 'frei') { await laufen(g); return 'frei'; }
  }
}
async function begegne(o) { o = o || {}; if (!besuch() || !W.sg || W.sg.trifft) return null; if (sperre) return lauf(o); let r = null; await ereignis(async () => { r = await lauf(o); }); return r; }

// ---------- Unter und über den Figuren malen, zuletzt Halm und Zeichen ----------
{ const alt = zeichneKarte; zeichneKarte = function (X, k, kx, ky, vw, vh, nr, bew, dunkel, danach) { const z = k.sg && bew && ZONE[k.id]; if (z && z.unter) bew.push({ y: -9999.5, z() { X.save(); z.unter(k, kx, ky); X.restore(); } }); return alt(X, k, kx, ky, vw, vh, nr, bew, dunkel, danach); }; }
schonung.haken = (k, kx, ky, dunkel) => {            // ruft js/08o_schonung.js in seiner Umhüllung von zeichneStimmung auf, vor Halm und Siegelanzeige
  const S = W.sg, u = S && S.gegenueber; if (S) { const tief = u ? Math.max(W.s.py, u.py) + 16 - (ky - (S.blick || 0)) / 2 : 0, soll = u ? Math.max(0, tief - (152 - PH())) * 2 : 0; if (soll || S.blick) { S.blick = Math.abs(soll - (S.blick || 0)) < 0.6 ? soll : (S.blick || 0) + (soll - (S.blick || 0)) * 0.16; k.kamera = -Math.round(S.blick); } }
  const z = ZONE[k.id]; if (z && z.ueber) { ctx.save(); z.ueber(k, kx, ky, dunkel); ctx.restore(); } };
schonung.halm = (kx, ky) => { const g = W.sg && W.sg.gegenueber; if (!g || g.fest || g.z === 'raschelt' || g.z === 'geht') return; const z = g.z; g.z = 'da'; maleHalm(g, kx, ky); g.z = z; const y = Math.max(20, g.py + 13 - ky / 2 - schonung.bild.kopfHoehe(g)) - 17; g.sy = g.py + 16 - ky / 2; if (!g.r) return; if (y > 8) zeichen(z === 'zuckt' ? '!' : g.r, g.hx, y); else zeichen(z === 'zuckt' ? '!' : g.r, g.hx + 30, y + 14); };
Object.assign(schonung, { zone: (id, o) => { ZONE[id] = Object.assign({ grundrate: 9 }, ZONE[id], o); return ZONE[id]; }, begegne, waehle, neuDran, zonenZiel, kann, laeuft, schritt, REGUNG, RUNDEN });

// ===================================================================
// DIE ALTEN DREI: Wind, Schilf und Echo
// ===================================================================
const HELL = ['#1c4a34', '#3a7c48', '#6cb45c', '#a8dc7c', '#ecfcb0'], { TAU, funkeln } = schonung.bild, naheWiese = (k, x, y, a, b, sonst) => { const L = [...k.wiese].map(p => p.split(',').map(Number)).filter(([p, q]) => { const d = Math.hypot(p - x, q - y); return d >= a && d <= b && (!sonst || sonst(p, q)); }); return L.length ? L[zufall(L.length)] : null; };
// Die Kniffbilder im Wartbuch: gemalt aus den Halmen und Bäumen der Zone, 560 x 120 Punkte, gezeigt wird die Mitte
const kniffSzene = (id) => stoff('pk_szene_' + id, () => {
  const L = LAND[{ schonung: 'sg_bambus', stillwasser: 'sg_see', mooshang: 'sg_moos' }[id]], G = L.bio.gras, N = L.bio.wasser, c = leinen(560, 120), X = c.getContext('2d'), steh = (b, x, u, f) => { f = f || 1; X.drawImage(b, Math.round(x - b.width * f / 2), Math.round(u - b.height * f), Math.round(b.width * f), Math.round(b.height * f)); }, wer = (dir, x, u) => X.drawImage(figurBild(LOOK.spieler), dir * FIG_FRAMES * FIG_W, 0, FIG_W, FIG_H, x - FIG_W / 2, u - FIG_H, FIG_W, FIG_H);
  for (let y = 0; y < 120; y++) for (let x = 0; x < 560; x += 2) { const nass = id === 'stillwasser' && y < 58 + Math.sin(x / 31) * 5 + Math.sin(x / 13) * 2, v = rausch2(x, y * 1.6, 26, 5) * 0.6 + rausch2(x, y, 7, 9) * 0.4; X.fillStyle = nass ? N[y > 52 + Math.sin(x / 31) * 5 ? 3 : Math.min(3, 1 + (v * 2.4 | 0))] : G[1 + Math.min(2, v * 3.3 | 0)]; X.fillRect(x, y, 2, 1); }
  const hoch = (x0, x1, u, n, wind) => { for (let i = 0; i < n; i++) { const x = x0 + (x1 - x0) * (i + hashI(i, u, 3)) / n, b = L.hoch(i * 5 % 16, 0), y = u + hashI(i, u, 4) * 7; if (!wind) { steh(b, x, y); continue; } for (let j = 0; j < b.height; j += 2) { const q = 1 - j / b.height; X.drawImage(b, 0, j, b.width, 2, Math.round(x - b.width / 2 + q * q * wind), Math.round(y - b.height + j), b.width, 2); } } };
  if (id === 'schonung') {      // der Wind legt das Gras um, und niemand hört die Schritte
    for (let i = 0; i < 13; i++) steh(L.baum(i * 3 % 8), 20 + i * 44 + (i % 3) * 7, 58 + (i % 2) * 7); hoch(-10, 570, 70, 34, 15); wer(3, 280, 98); hoch(-10, 570, 112, 36, 17); hoch(-10, 570, 126, 34, 17);
    X.lineCap = 'round'; for (const [x, y, l] of [[150, 34, 92], [162, 68, 74], [330, 30, 88], [322, 72, 88]]) for (const [f, b] of [['rgba(40,84,40,.45)', 5], ['#ffffff', 2.4]]) { X.strokeStyle = f; X.lineWidth = b; X.beginPath(); X.moveTo(x, y); X.lineTo(x + l, y); X.arc(x + l, y - 7, 7, Math.PI / 2, -Math.PI * 0.75, true); X.stroke(); }
    for (let i = 0; i < 12; i++) { X.save(); X.translate(150 + i * 23, 20 + hashI(i, 2, 7) * 80); X.rotate(hashI(i, 3, 7) * 3); X.fillStyle = '#2c5a20'; X.fillRect(-4, -2, 8, 4); X.fillStyle = i % 2 ? '#d4ec80' : '#8cc850'; X.fillRect(-3, -1, 6, 2); X.restore(); }
  } else if (id === 'stillwasser') {      // still im Schilf, und drei Stimmen ringsum
    const m = malAuf(X, 5, c); for (const [x, y, g] of [[150, 24, 1.4], [212, 40, 1], [352, 20, 1.5], [410, 38, 1.1], [300, 34, 1.2]]) schonung.bild.seerose(m, x, y, g, g > 1.3); hoch(90, 470, 66, 22); wer(0, 280, 104); hoch(90, 256, 92, 9); hoch(306, 470, 92, 9); hoch(90, 470, 122, 22);
    [[196, 84, 0], [364, 84, 1], [246, 62, 2]].forEach(([x, u, i]) => { steh(halmBild(i, 0), x, u, 1.2); for (let j = 0; j < 3; j++) for (const [f, b] of [['rgba(30,40,24,.55)', 4.6], ['#fff6c0', 2.2]]) { X.strokeStyle = f; X.lineWidth = b; X.beginPath(); X.arc(x, u - 44, 14 + j * 7, -0.6, 0.6); X.stroke(); X.beginPath(); X.arc(x, u - 44, 14 + j * 7, Math.PI - 0.6, Math.PI + 0.6); X.stroke(); } });
  } else {      // links raschelt es wirklich und zuerst, rechts erzählt es der Hang nur nach
    X.fillStyle = 'rgba(8,34,40,.34)'; X.fillRect(0, 0, 560, 120); for (let i = 0; i < 12; i++) if (i < 5 || i > 6) steh(L.baum(i * 5 % 8), 24 + i * 47, 50 + (i % 3) * 6); hoch(-10, 570, 78, 21); wer(2, 284, 104); hoch(-10, 570, 124, 24);
    const e = mal(90, 84, 3); schonung.bild.farnBueschel(e, 45, 80, 13, 46, HELL, e.r); X.fillStyle = 'rgba(255,242,168,.3)'; X.beginPath(); X.ellipse(196, 92, 52, 22, 0, 0, 7); X.fill(); steh(umriss(e.c, '#0e2622'), 196, 104); X.lineWidth = 3; for (const [r, a] of [[56, 0.95], [70, 0.5]]) { X.strokeStyle = 'rgba(255,242,168,' + a + ')'; X.beginPath(); X.ellipse(196, 92, r, r * 0.42, 0, 0, 7); X.stroke(); }
    X.lineWidth = 2; for (const [r, a] of [[14, 0.8], [27, 0.55], [40, 0.3]]) { X.strokeStyle = 'rgba(140,240,216,' + a + ')'; X.beginPath(); X.ellipse(372, 92, r, r * 0.42, 0, 0, 7); X.stroke(); } for (const [t, x, f] of [['1', 196, '#fff2a8'], ['2', 372, '#a8f0e0']]) { X.font = 'bold 26px sans-serif'; X.textAlign = 'center'; X.lineJoin = 'round'; X.lineWidth = 6; X.strokeStyle = '#0e2622'; X.strokeText(t, x, 30); X.fillStyle = f; X.fillText(t, x, 30); }
  } return c;
}), szene = (X, x, y, w, h, id) => { const b = kniffSzene(id), q = Math.max(1, w / b.width, h / b.height), a = X.imageSmoothingEnabled; X.imageSmoothingEnabled = false; X.drawImage(b, x + w / 2 - b.width * q / 2, y + h / 2 - b.height * q / 2, b.width * q, b.height * q); X.imageSmoothingEnabled = a; };
// Schonung: Solange der Wind geht, hört einen niemand. Dann raschelt es doppelt so oft, und wer auftaucht, hat einen nicht kommen hören
schonung.zone('schonung', { neu: 'Pfiffel', grundrate: (S) => S.boe > 0 ? 4 : 9, fund: (S) => S.boe > 0 ? { zut: 2, gut: true } : {}, kniff: { satz: 'Geh, solange der Wind geht. Im hohen Gras hört dich dann niemand kommen.', male(X, x, y, w, h) { szene(X, x, y, w, h, 'schonung'); } } });
// Stillsee: Im Schilf singt es. Jeder Schritt nimmt eine Stimme weg. Wer lange genug steht, hat alle drei wieder, und bei der dritten geht das Schilf auf
const STIMME = [[67, 0.09, 26], [76, 0.05, 17], [52, 0.12, 41]], STIMMT = [70, 135, 200];
const halmBild = (n, an) => stoff('pk_halm' + n + (an ? 1 + (((bildNr >> 4) + n) & 3) : 0), () => { const m = mal(38, 56, n + 5), w = an ? [-3, 0, 3, 0][((bildNr >> 4) + n) & 3] : 0; for (const [x, h] of [[13, 34], [20, 44], [26, 30]]) { for (let j = 0; j < h; j++) { const t = j / h; m.re(x + w * t * t, 52 - j, 2, 1, t > 0.7 ? '#c8c07c' : '#8c9454'); } m.re(x + w - 1, 52 - h - 6, 4, 10, '#6a3c24'); m.re(x + w - 1, 52 - h - 6, 1, 10, '#a86840'); m.re(x + w, 52 - h - 10, 1, 4, '#c8b070'); } return umriss(m.c, '#33382a'); });
schonung.zone('stillwasser', { neu: 'Räkel', grundrate: 16, kniff: { satz: 'Steh im Schilf, bis alle drei Stimmen wieder singen. Dann kommt jemand nachsehen, wer so gut zuhört.', male(X, x, y, w, h) { szene(X, x, y, w, h, 'stillwasser'); } },
  herein(S, k) { const z = S.z; z.halme = []; z.schritte = 9; for (let i = 0; i < 3; i++) { const d = { sg: 1, px: 0, py: 0, tief: -2, i, male: () => { const g = W.sg.gegenueber; return d.da && !(g && Math.hypot(g.px - d.px, g.py - d.py) < 40) ? halmBild(i, W.sg.z.stimmen > i) : null; } }; z.halme.push(d); W.dinge.push(d); } },
  schritt(S, x, y) { const z = S.z; z.schritte++; if (z.stimmen > 0) z.stimmen--; const drin = W.karte.wiese.has(x + ',' + y); if (drin && !z.drin && !z.leise && !stand().kniff.stillwasser) { z.leise = 1; melde('Es wird still. Als hätte jemand aufgehört zu singen.'); } z.drin = drin; for (const d of z.halme) d.da = 0; if (drin) { const L = []; for (const d of z.halme) { const p = naheWiese(W.karte, x, y, 1.4, 3.8, (a, b) => Math.abs(b - y) <= 2 && !L.some(q => q[0] === a && q[1] === b));      // nie weiter als zwei Felder darüber oder darunter, sonst passt nicht beides ins Bild
      if (!p) continue; L.push(p); d.px = p[0] * 16; d.py = p[1] * 16; d.da = 1; } } },
  takt(S) { const z = S.z; if (!z.drin || S.gaeste.length || z.schritte < 5 || !schonung.laeuft()) return; for (let i = 0; i < (z.stimmen || 0); i++) { const [n, l, r] = STIMME[i]; if ((bildNr + i * 9) % (r * 3) === 0) { ton(n + zufall(3), l, i === 2 ? 'triangle' : 'sine', 0.03); const d = z.halme[i]; if (d.da) ring(d.px * 2 + 16, d.py * 2 - 16, 0.4, '#f4ecb0'); } }
    const n = STIMMT.filter(q => S.still >= q).length; if (n > (z.stimmen || 0)) { z.stimmen = n; if (n === 1 && !stand().tipp.schilf) { stand().tipp.schilf = 1; melde('Im Schilf fängt jemand wieder an zu singen.'); } if (n === 3) { const d = z.halme.find(q => q.da) || { px: W.s.x * 16, py: W.s.y * 16 }; z.schritte = 0; z.stimmen = 0; begegne({ zut: 3, gut: true, von: 'schilf', x: d.px / 16, y: d.py / 16 }); } } } });
// Mooshang: Es raschelt an zwei Stellen. Zuerst und dunkel die echte, der Farn schwankt. Etwas später und hell nur das Echo
const ECHO = 48, WACKELT = 84;
schonung.zone('mooshang', { neu: 'Hügling', kniff: { satz: 'Geh zum ersten Rascheln, nicht zum zweiten. Das zweite erzählt nur der Hang.', male(X, x, y, w, h) { szene(X, x, y, w, h, 'mooshang'); } },
  herein(S) { const z = S.z; z.warte = 5 + zufall(5); const d = { sg: 1, px: 0, py: 0, tief: 1, male: () => { const p = z.paar; if (!p || !p.wackelt) return null; return stoff('pk_farn' + ((bildNr >> 2) & 3), () => { const m = mal(58, 54, 3), q = [-4, 0, 4, 0][(bildNr >> 2) & 3]; schonung.bild.farnBueschel(m, 29 + q, 50, 11, 32, HELL, m.r); return umriss(m.c, '#0e2622'); }); } }; z.farn = d; W.dinge.push(d); },
  schritt(S, x, y, rennt) { const z = S.z, k = W.karte, p = z.paar, drin = k.wiese.has(x + ',' + y); if (S.gaeste.length) { z.paar = null; return false; }
    if (p) { const bei = (q) => Math.abs(q[0] - x) + Math.abs(q[1] - y) <= 1; if (p.t > ECHO && bei(p.echt)) { z.paar = null; z.warte = 9 + zufall(6); if (rennt && !sohlen()) { husch(S, x, y); return true; } begegne({ zut: 2.5, gut: true, von: 'echo', x: p.echt[0], y: p.echt[1] }); return true; } if (p.t > ECHO && bei(p.echo)) { z.paar = null; z.warte = 7 + zufall(5); ring(p.echo[0] * 32 + 16, p.echo[1] * 32 + 10, 1.4, '#8cf0d8'); ton(72, 0.3, 'sine', 0.05); ereignis(() => sag('Hier ist niemand. Das hat der Hang nur nacherzählt.')); return true; } if (++p.schritte > 18) { z.paar = null; z.warte = 5; } return drin; }
    if (!drin || --z.warte > 0) return false; const e = naheWiese(k, x, y, 3, 6), h = e && naheWiese(k, x, y, 3, 7, (a, b) => Math.hypot(a - e[0], b - e[1]) >= 5); if (!h) { z.warte = 2; return false; } z.paar = { echt: e, echo: h, t: 0, schritte: 0 }; z.farn.px = e[0] * 16; z.farn.py = e[1] * 16; if (!stand().kniff.mooshang && (stand().tipp.echo || 0) < 3) { stand().tipp.echo = (stand().tipp.echo || 0) + 1; melde('Es raschelt. Und dann macht der Hang es nach.'); } return true; },
  takt(S) { const p = S.z.paar; if (!p) return; const t = p.t++ % 300; p.wackelt = t < WACKELT; if (t < 42 && t % 14 === 0) ring(p.echt[0] * 32 + 16, p.echt[1] * 32 + 14, 1.9 - t / 60, '#fff2a8'); if (t < WACKELT && t % (t < ECHO ? 7 : 14) === 0) { ton(36 + zufall(3), 0.1, 'sawtooth', 0.045); staub(p.echt[0], p.echt[1], 2, ['#62ae62', '#aede8c'], 0.5); } if (t >= ECHO && t < ECHO + 30 && (t - ECHO) % 10 === 0) { ton(74 + zufall(3), 0.1, 'sine', 0.045); ring(p.echo[0] * 32 + 16, p.echo[1] * 32 + 10, 0.9, '#8cf0d8'); } } });
}
