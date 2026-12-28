'use strict';
// ===================================================================
// NACHHALL  -  Wer kämpft wann: Dorfleute und die Leute in den Hallen
// In Dörfern und Städten springt niemand einen an. Dort haben Trainer keine sicht, dafür kampf.frage: [Frage, Satz bei Ja, Satz bei Nein].
// In den alten Hallen tragen die später dazugekommenen Trainer ruht: '<Flagge des Hüters>'. Ist die Flagge gesetzt, lassen sie einen
// vorbei und kämpfen nur, wenn man sie anspricht. So springt auf alten Spielständen niemand jemanden an, der die Halle längst geschafft hat.
// ===================================================================
{ const alt = trainerKampf; trainerKampf = function (f, gesehen) {
  const F = f.kampf && f.kampf.frage; if (!F) return alt(f, gesehen); const wer = f.kampf.name;
  return ereignis(async () => {
    await rede(f.kampf.vor, wer); if (!(await frage(F[0], wer))) return rede(F[2], wer); await rede(F[1], wer);
    const sieg = await kampf(f.kampf.team.map(t => neueKreatur(wesenNr(t[0]), t[1])), { name: wer, geld: f.kampf.geld }); if (sieg) { SP.flags['k_' + f.id] = 1; await rede(f.kampf.nach, wer); }
  });
}; }
{ const alt = angekommen; angekommen = function () { for (const f of W.fig) if (f.ruht && SP.flags[f.ruht]) f.sicht = 0; return alt(); }; }
