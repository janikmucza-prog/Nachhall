'use strict';
// ===================================================================
// NACHHALL  -  Wer kämpft wann: Dorfleute und die Leute in den Hallen
// In Dörfern und Städten springt niemand einen an. Dort haben Trainer keine sicht, dafür kampf.frage: [Frage, Satz bei Ja, Satz bei Nein].
// In den alten Hallen tragen die später dazugekommenen Trainer ruht: '<Flagge des Hüters>'. Ist die Flagge gesetzt, lassen sie einen
// vorbei und kämpfen nur, wenn man sie anspricht. So springt auf alten Spielständen niemand jemanden an, der die Halle längst geschafft hat.
// Steht ein alter Spielstand genau dort, wo jetzt so jemand steht, rückt man auf das Feld daneben, nicht zurück zum Eingang.
// Ganz ohne Kreatur kämpft niemand: Wer mit einem alten Spielstand ohne Kreatur draußen steht, bekommt nur einen Satz.
// ===================================================================
{ const alt = wildKampf; wildKampf = function (e) {
  if (SP.team.length) return alt(e); W.wesen = W.wesen.filter(o => o !== e); return ereignis(() => sag('Es schnuppert an dir, findet niemanden zum Raufen und hüpft davon. Ilva in Wurzelheim hat noch Kreaturen im Korb.'));
}; }
{ const alt = trainerKampf; trainerKampf = function (f, gesehen) {
  const F = f.kampf && f.kampf.frage; if (!F) return alt(f, gesehen); const wer = f.kampf.name;
  return ereignis(async () => {
    await rede(f.kampf.vor, wer); if (!(await frage(F[0], wer))) return rede(F[2], wer); await rede(F[1], wer);
    const sieg = await kampf(f.kampf.team.map(t => neueKreatur(wesenNr(t[0]), t[1])), { name: wer, geld: f.kampf.geld }); if (sieg) { SP.flags['k_' + f.id] = 1; await rede(f.kampf.nach, wer); }
  });
}; }
{ const alt = trainerKampf; trainerKampf = function (f, gesehen) {
  if (SP.team.length) return alt(f, gesehen); if (!gesehen) return ereignis(() => rede('Ohne Kreatur wird das kein Kampf. Das wird ein Gespräch. Geh erst zu Ilva nach Wurzelheim.', f.kampf.name));
}; }
{ const alt = angekommen; angekommen = function () { for (const f of W.fig) if (f.ruht && SP.flags[f.ruht]) f.sicht = 0; return alt(); }; }
{ const alt = sichererPlatz; sichererPlatz = function (k, x, y) {
  const platz = (a, b) => frei(a, b) && !(k.tore || []).some(t => t[0] === a && t[1] === b);
  const n = W.fig.some(f => f.ruht && f.x === x && f.y === y) && N4.find(([a, b]) => platz(x + a, y + b) && N4.some(([c, d]) => platz(x + a + c, y + b + d)));
  return n ? [x + n[0], y + n[1]] : alt(k, x, y);
}; }
