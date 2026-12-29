'use strict';
// NACHHALL  -  Unterblau: Tauchen. Noch eine Attrappe
const TAUCHEN = {
  unten: (k) => !!k && k.region === 'unterblau',
  nass: (k) => TAUCHEN.unten(k) && !(typeof k.trocken === 'function' ? k.trocken() : k.trocken),
  blase: (k) => TAUCHEN.nass(k) && !k.ohneBlase,
  takt: () => (bildNr % 480) / 480, wer: () => null, stimmung() { }, async runter() { }, async rauf() { },
};
