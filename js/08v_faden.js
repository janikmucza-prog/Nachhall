'use strict';
// ===================================================================
// NACHHALL  -  Fäden: Technik für alles, was die Länder miteinander verbindet (siehe docs/geschichte.md, „Fäden“)
// Hier steht nur, WIE etwas passiert. WAS gesagt wird, steht in js/08v_faden_*.js.
//
// FADEN.gespraech  { wer: [Karte, Figur], wenn, zeichen: '?' | '!' | '', tu(f) }   ein Gespräch vor allem, was jemand sonst sagt
// FADEN.fund       { karte, x, y, bild, da, tu }                                   ein Ding zum Anfassen
// FADEN.figur      { karte, id, x, y, look | wesen, dir, name, da, fn | text }     jemand, der nur zeitweise da ist
// FADEN.gast       { karte, bei: [x, y], enden: [1, 3], wesen, text }              ein Wesen zu Besuch, sucht sich selbst einen freien Platz (fest: genau dort)
// FADEN.ende       { Figur: { 1: …, 2: …, 3: … } }                                 ein Satz je Ende, beim ersten Ansprechen nach jedem Betreten
// FADEN.davor      { Ereignis: [{ wenn, tu }] }                                    etwas, das einem vorhandenen Ereignis zuvorkommt
// ===================================================================
const FADEN = { gespraech: [], fund: [], figur: [], gast: [], ende: {}, davor: {} };
FADEN.klang = (L, dauer) => klaenge(L, dauer || 0.5, 'triangle', 9);
FADEN.steck = async (was) => { ton(79, 0.2, 'square', 0.05); await sag(was); };
FADEN.lohn = async (L, geld) => { for (const [i, n] of L) gib(i, n); if (geld) SP.geld += geld; await sag('Du erhältst: ' + lohnText({ lohn: L, geld }) + '.'); };

{
  const zeichenBisher = zeichenVon;
  // Aufgaben und alles, was sonst ein Zeichen trägt, gehen vor. Wer noch kämpfen will, kämpft zuerst
  const beschaeftigt = (f) => (f.kampf && !fl('k_' + f.id)) || !!zeichenBisher(f);
  const gespraechMit = (f) => beschaeftigt(f) ? null : FADEN.gespraech.find(g => g.wer[1] === f.id && g.wer[0] === W.karte.id && g.wenn()) || null;
  const endwortVon = (f) => {
    const satz = (FADEN.ende[f.id] || {})[SP.flags.ende]; if (!satz || beschaeftigt(f)) return null;
    const gehoert = W.endworte = W.endworte || {}; return gehoert[f.id] ? null : satz;
  };
  // Wer etwas zu sagen hat, ist auch anzutreffen, egal wie spät es ist
  const geberBisher = istGeber; istGeber = function (ort, id) { return geberBisher(ort, id) || !!SP && FADEN.gespraech.some(g => g.wer[0] === ort && g.wer[1] === id && g.wenn()); };
  zeichenVon = function (f) { const z = zeichenBisher(f); if (z) return z; const g = gespraechMit(f); return g ? g.zeichen || '' : ''; };

  const vorMir = () => { const s = W.s; let x = s.x + DX[s.dir], y = s.y + DY[s.dir]; if (kachel(x, y) === 'c') { x += DX[s.dir]; y += DY[s.dir]; } return figurBei(x, y); };
  const alt = ansprechen; ansprechen = function () {
    const f = W && W.karte && SP.team.length ? vorMir() : null; if (!f || !f.id) return alt();
    const g = gespraechMit(f), satz = g ? null : endwortVon(f); if (!g && !satz) return alt();
    f.dir = [1, 0, 3, 2][W.s.dir]; const name = f.name || (f.kampf && f.kampf.name);
    if (g) return void ereignis(async () => { await g.tu(f, name); FADEN.setzen(W.karte.id, W.karte); });
    W.endworte[f.id] = 1; const weiter = f.fn && AUFGABEN.some(q => qStand(q) === 1);      // vielleicht gehört die Person zu einer laufenden Aufgabe: Dann redet sie gleich weiter
    return void ereignis(async () => { await rede(satz, name); if (weiter) await EREIGNIS[f.fn](f); });
  };
}

// ---------- Dinge, Leute und Gäste auf die Karte stellen ----------
{
  const rein = (f, x, y) => W.fig.push(Object.assign({ dir: 0 }, f, { x, y, px: x * TS, py: y * TS, hx: x, hy: y, t: 200, geht: 0, schritt: 0 }));
  // neuesExtra kennt je Karte nur ein Ding pro Bild, und das Bild kann dort schon einer Aufgabe gehören. Also bekommt es hier einen eigenen Namen
  const bildVon = (n) => { const e = 'faden_' + n; EXTRA_BILD[e] = EXTRA_BILD[e] || ((...a) => EXTRA_BILD[n](...a)); return e; };
  // Ein Gast steht nur, wo ringsum alles frei ist: So verstellt er nie einen Weg
  const platzBei = (k, [ax, ay]) => {
    const offen = (x, y) => y > 0 && x > 0 && y < k.h - 1 && x < k.w - 1 && frei(x, y) && !(W.s.x === x && W.s.y === y), rund = (x, y) => { for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (!offen(x + a, y + b)) return false; return !(k.tore || []).some(t => Math.abs(t[0] - x) + Math.abs(t[1] - y) < 4); };
    for (let r = 0; r < 14; r++) for (let y = ay - r; y <= ay + r; y++) for (let x = ax - r; x <= ax + r; x++) if (Math.max(Math.abs(x - ax), Math.abs(y - ay)) === r && rund(x, y)) return [x, y];
    return null;
  };
  FADEN.setzen = function (id, k) {
    if (KARTEN[id] !== k) return;
    for (const d of FADEN.fund) if (d.karte === id) neuesExtra(k, bildVon(d.bild), d.x, d.y, 'fadenFund', 30, !!d.da());
    for (const f of FADEN.figur) if (f.karte === id) { const steht = W.fig.some(q => q.id === f.id), soll = !!f.da(); if (soll && !steht) rein(f, f.x, f.y); else if (!soll && steht) W.fig = W.fig.filter(q => q.id !== f.id); }
    FADEN.gast.forEach((g, i) => { const gid = 'gast_' + id + i; if (g.karte !== id || !g.enden.includes(SP.flags.ende) || W.fig.some(q => q.id === gid)) return; const p = g.fest ? frei(...g.bei) && g.bei : platzBei(k, g.bei); if (p) rein({ id: gid, wesen: g.wesen, text: g.text }, p[0], p[1]); });
  };
  const alt = betreten; betreten = function (id, k) { alt(id, k); FADEN.setzen(id, k); ruesteFiguren(); };
}
// Unter Wasser malt UBMAL die Karte, und das kennt k.extras nicht. Was dort zum Anfassen liegt, kommt hier dazu
{ const alt = kartenTeile; kartenTeile = function (k) {
  const t = alt(k); if (!t.ub) return t; const stand = (k.extras || []).map(e => e.bild + e.x + ',' + e.y).join(' '); if ((t.extras || '') === stand) return t;
  t.extras = stand; t.dinge = t.dinge.filter(o => !o.fund);      // Boden und Riff bleiben stehen, nur die Dinge ändern sich
  for (const e of k.extras || []) { const b = EXTRA_BILD[e.bild] && EXTRA_BILD[e.bild](e, k); if (b) t.dinge.push({ extra: true, fund: 1, b, x: Math.round(e.x * 32 + (e.mitte === undefined ? 16 : e.mitte) - b.width / 2), t: e.y * 32 + 30 - b.height, y: e.y * 32 + (e.vor || 30) }); }
  return t;
}; }
EREIGNIS.fadenFund = async function (x, y) { const d = FADEN.fund.find(q => q.karte === W.karte.id && q.x === x && q.y === y); if (!d) return; await d.tu(); FADEN.setzen(W.karte.id, W.karte); };

// Ein vorhandenes Ereignis (etwa das Bett eines Schläfers) bekommt einen Anlass, der vorgeht. Aufruf, nachdem das Ereignis geschrieben ist
FADEN.vorher = function (name, wenn, tu) {
  if (!FADEN.davor[name]) { const L = FADEN.davor[name] = [], alt = EREIGNIS[name]; EREIGNIS[name] = async function (...a) { const d = L.find(q => q.wenn()); return d ? d.tu(...a) : alt.apply(this, a); }; }
  FADEN.davor[name].push({ wenn, tu });
};
