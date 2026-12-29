'use strict';
// ===================================================================
// NACHHALL  -  Der Park: Wartplatz, Heuhaus, die sechs Zonentore und das Land auf der Weltkarte. Karten: js/05k_schonung.js. Übersicht: docs/nebenbei.md
// ===================================================================
{
const { ZONE, ZONEN, stand, besuch } = schonung, N = 'Schlich';
const PLATZ = KARTEN.sg_platz, SOCKEL = PLATZ.sockel;

// ---------- Welche Zone offen ist: Sie hängt an der ersten Siedlung ihres Landes, nie am Besuch ----------
// tor: Satz, solange das Tor zu ist (auch auf der Karte). stueck: [was auf dem Sockel liegt, was Schlich dazu sagt, was man beim Ansehen liest]
const LANDTOR = {
  pk_heide: { dorf: 'strohweiler', flagge: 'pk_auf_heide', ereignis: 'pkZuHeide', tor: 'Hinter dem Zaun ist Acker. Er wartet auf etwas aus der Goldheide.' },
  pk_schnee: { dorf: 'daunendorf', flagge: 'pk_auf_schnee', ereignis: 'pkZuSchnee', tor: 'Kalt zieht es hier. Aber Schnee liegt keiner. Warst du im Frostkamm?' },
  pk_kristall: { dorf: 'pilzgarten', flagge: 'pk_auf_kristall', ereignis: 'pkZuKristall', tor: 'Eine Höhle ohne Licht. Im Tieflicht gäbe es welches.' },
  pk_lagune: { dorf: 'fundhafen', flagge: 'pk_auf_lagune', ereignis: 'pkZuLagune', tor: 'Ein leeres Ufer. Der Splitterküste hat noch niemand Bescheid gesagt.' },
  pk_wueste: { dorf: 'siebenbrunn', flagge: 'pk_auf_wueste', ereignis: 'pkZuWueste', tor: 'Ein Weg aus Stein. Für Sand müsste jemand im Flimmersand gewesen sein.' },
  pk_vulkan: { dorf: 'russheim', flagge: 'pk_auf_vulkan', ereignis: 'pkZuVulkan', tor: 'Der Boden ist kalt. Er hätte gern Besuch aus dem Aschenland.' },
};
const offen = (id) => !LANDTOR[id] || warIn(LANDTOR[id].dorf);
schonung.oeffne = () => { for (const id in LANDTOR) { if (offen(id)) SP.flags[LANDTOR[id].flagge] = 1; else delete SP.flags[LANDTOR[id].flagge]; } };      // läuft bei jedem Kartenwechsel, damit stimmen auch alte Stände sofort
for (const id in LANDTOR) EREIGNIS[LANDTOR[id].ereignis] = async () => { ton(50, 0.2, 'triangle', 0.06); await sag(LANDTOR[id].tor); };
schonung.wegTor = Object.fromEntries(Object.values(LANDTOR).map(l => [l.ereignis, l.tor]));      // holt sich js/08m_karte.js für WEG_TOR

for (const id of ZONEN) { const [x, y] = SOCKEL[id]; PLATZ.taten[x + ',' + y] = 'pkSockel'; }
Object.assign(EREIGNIS, {
  async pkSockel() { return sag('Ein leerer Sockel. Er ist abgestaubt.'); },
  // Heilt alle, merkt sich das Haus aber nicht als Rastplatz: Sonst wachte man nach einer Niederlage mitten im Park auf
  async pkRast() { await rede('Betten sind frei. Alle zu kurz, das ist gerecht.', 'Waltraud'); heileTeam(); for (const m of [60, 64, 67, 72]) { ton(m, 0.25, 'triangle', 0.08); await pause(9); } await rede('So. Alle wieder munter.', 'Waltraud'); },
  async pkBett() { return sag('Eine Matratze voll Heu. Sie knistert, sobald man an sie denkt.'); },
  async pkRegal() { return sag('Neun Kissen, neun Füllungen. Auf einem steht „Vorsicht, wacht mit auf“.'); },
});
LOOK.pk_waltraud = { haar: '#c8b088', hemd: '#c87848', hose: '#5a4a5c', hut: '#e8d8a8' };
schonung.bild.leihe('sg_platz', 'sg_bambus');

// ---------- Der Park als eigenes Land auf der Karte. Wer das Torhaus nicht kennt, sieht ihn nicht ----------
const BL = BLATT.length; BLATT.push(['Park', 'sg_platz']);
WELT.push({ name: 'Park', blatt: BL, ohneHalle: true, weg: 'Hinter dem Torhaus in den Terrassengärten.', verborgen: () => !['sg_tor', 'sg_platz', ...ZONEN].some(warIn) });
Object.assign(KARTEN_ORTE, { sg_platz: [81, 88, 'dorf', BL], schonung: [80, 44, 'wild', BL], stillwasser: [126, 60, 'wild', BL], mooshang: [44, 34, 'wild', BL], pk_heide: [24, 68, 'wild', BL], pk_schnee: [30, 106, 'wild', BL], pk_kristall: [112, 26, 'wild', BL], pk_lagune: [136, 98, 'wild', BL], pk_wueste: [110, 134, 'wild', BL], pk_vulkan: [58, 138, 'wild', BL] });
KARTEN_WEGE.push(['terrassen', 'sg_platz'], ...ZONEN.map(id => ['sg_platz', id]), ['schonung', 'stillwasser'], ['schonung', 'mooshang'], ['stillwasser', 'mooshang']);
Object.assign(KARTEN_HINWEIS, { sg_platz: 'Aus den Terrassengärten ganz unten nach rechts, durchs Torhaus.', schonung: 'Vom Wartplatz nach Norden, geradeaus.', mooshang: 'Vom Wartplatz nach Norden, der linke Weg.', stillwasser: 'Vom Wartplatz oben rechts hinaus.', pk_heide: 'Vom Wartplatz oben links hinaus. Der Weg geht auf, sobald du in Strohweiler warst.', pk_schnee: 'Vom Wartplatz unten links hinaus. Der Weg geht auf, sobald du in Daunendorf warst.', pk_kristall: 'Vom Wartplatz oben rechts in den Fels. Der Weg geht auf, sobald du im Pilzgarten warst.', pk_lagune: 'Vom Wartplatz rechts hinaus. Der Weg geht auf, sobald du in Fundhafen warst.', pk_wueste: 'Vom Wartplatz unten rechts hinaus. Der Weg geht auf, sobald du in Siebenbrunn warst.', pk_vulkan: 'Vom Wartplatz unten links nach Süden. Der Weg geht auf, sobald du in Rußheim warst.' });
}
