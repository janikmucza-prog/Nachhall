'use strict';
// ===================================================================
// NACHHALL  -  Unterblau: Aussehen. Zuerst die Farben, der Baukasten folgt
// ===================================================================
{
  const MEER = { gras: ['#2c7a78', '#3f9a8a', '#5cb894', '#8ad4a4', '#c4f0c0'], hoch: ['#1c5c64', '#2a7c74', '#46a07c', '#7cc88c', '#c0eca8'], wasser: ['#103c78', '#1c5c9c', '#2c84bc', '#54b4d4', '#a4e4e8'], erde: ['#8a7c88', '#aa9a98', '#ccbca8', '#e4d8bc', '#f6eed4'], holz: ['#3c3038', '#5c4844', '#806858', '#ac9074', '#d8c09c'], stein: ['#3c4468', '#56648c', '#7c90ac', '#a8bccc', '#dcecec'], platz: ['#8a7c88', '#aa9a98', '#ccbca8', '#e4d8bc', '#f6eed4'], aussen: '#123c74', weg: '#e4d8bc', weg2: '#ccbca8' };
  const kopie = (o) => Object.assign(JSON.parse(JSON.stringify(MEER)), o);
  for (const [id, o] of [['unterblau'], ['ub_tang', { aussen: '#0e3c50' }], ['ub_schiff', { aussen: '#10305c' }], ['ub_stadt', { aussen: '#14285c' }], ['ub_tief', { aussen: '#080e30' }]]) landBild(id, { bio: kopie(o), laub: [[28, 92, 100], [70, 160, 124], [124, 200, 140], [192, 236, 168]], stimmung: (...a) => TAUCHEN.stimmung(...a) });
}
