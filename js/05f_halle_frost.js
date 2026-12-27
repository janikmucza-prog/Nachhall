'use strict';
// ===================================================================
// NACHHALL  -  Karte: Halle von Hohenfrost: Die gefrorene Orgel
// Drei Terrassen, hoch und schmal. Man rutscht (Feld %), bis etwas im Weg steht. Vier Oefen tauen, was zwei Schritte um sie herum liegt:
// Eisbloecke verschwinden, Eis wird zu Pfuetzen, auf denen man stehen bleibt. Bild, Raetsel und Hueter: js/08j_halle_frost.js
// ===================================================================
{
  // Plan im kalten Zustand. Eigene Zeichen: A Ofen, X Eisblock, i etwas Festes im Eis, O Orgel, p Steilkante, a Treppe, L gefrorener Wasserfall (nur hinunter)
  const PLAN = [
    '|||||||||||||||||',
    '||||OOOOOOOOO||||',
    '|||OOOOOOOOOOO|||',
    '||OOOOOOOOOOOOO||',
    '||OOOOOOOOOOOOO||',
    '||OOOOOOOOOOOOO||',
    '||OOOOOOOOOOOOO||',
    '||OOOOOOOOOOOOO||',
    '|||_OOO_5_OOO_|||',      // 5 Kantor Zapf an der Orgel
    '||__%%%XXX%%%__||',
    '||_i%%%%%%%_%_4||',
    '||p_%%i%A%_i%%p||',
    '||pap%%%%%%%ppp||',
    '|||apppppLLppp|||',      // Terrasse 3 endet hier
    '||_X3pppp%%p%%6||',
    '||___%i%%%%%%%%||',
    '||A%%%%%%%%%%%%||',
    '||%i%i%%_%%%%%%||',
    '||%%%%%%%%i%%%%||',
    '||%%%%%%%%%i%%%||',
    '|||%%%%%%%%%%%%||',
    '||pp%%%%%i%%%AS||',
    '||ppLLp_%%%%___||',      // Terrasse 2 endet hier
    '||||%%pppp%%%ap||',
    '|||%%%%ppppppap||',
    '|||%%%%%%%pppX2||',
    '||%%%%%%%%%%A%_||',
    '||%%%%%%%%%i%%%||',
    '||%%%%%%%%%%%%_||',
    '||%%%%%%%%%%%%%||',
    '||%%%%i%%__i%%%||',
    '||%%%%%%%%%%i%%||',
    '|||%i%%%%%%%%%%||',
    '|||%%%%___%i%%|||',
    '||||%%1___S%%||||',
    '|||||_______|||||',
    '|||||||___|||||||',
    '||||||||m||||||||'];
  const OEFEN = [[12, 26], [2, 16], [13, 21], [8, 11]];         // Reihenfolge = Nummer des Ofens
  const nah = (o, x, y) => (o[0] - x) ** 2 + (o[1] - y) ** 2 <= 5, eis = [], bloecke = [], dinge = [];
  // Die Karte selbst steht im warmen Zustand hier (alle Oefen an), damit jeder Ort erreichbar ist. Beim Betreten stellt 08j den gespeicherten Stand her.
  const z = PLAN.map((r, y) => [...r].map((c, x) => {
    const wer = OEFEN.map((o, n) => nah(o, x, y) ? n : -1).filter(n => n >= 0);
    if (c === 'i') dinge.push([x, y]);
    if (c === '%' && wer.length) { eis.push([x, y, wer]); return ':'; }
    if (c === 'X') { bloecke.push([x, y, wer]); return '_'; }
    return c;
  }).join(''));
  Object.assign(LOOK, {
    hf_zapf: { haar: '#e6ecf6', hemd: '#2c2e52', hose: '#1e2038', haut: '#f0cfb4' }, hf_balg: { haar: '#c86a34', hemd: '#a83c4c', hose: '#4a3a5a', hut: '#e8e4f0' },
    hf_chor: { haar: '#e8c868', hemd: '#f2f4fc', hose: '#5a6ab0', lang: true }, hf_blatt: { haar: '#3a2a48', hemd: '#6a58b0', hose: '#3a3460', lang: true }, hf_pauke: { haar: '#5a3c22', hemd: '#3a7a78', hose: '#2c3a54', hut: '#c85040' },
  });
  Object.assign(INNEN_MEHR, {
    halle_frost: {
      titel: 'Die gefrorene Orgel', innen: true, musik: 'frostorgel', z, figuren: [], ranken: 'Ein Eisblock. Du drückst. Er drückt zurück. Ein Ofen in der Nähe hätte die besseren Argumente.',
      ofenplan: { oefen: OEFEN, eis, bloecke, dinge },
      schildtext: ['Rutschen ist verboten. Geht aber nicht anders. Ein Ofen taut alles, was zwei Schritte um ihn liegt: Eisblöcke verschwinden, Pfützen bremsen.', 'Gezeichnet: der Heizer. Jeder Ofen geht auch wieder AUS. Das vergessen alle. Wer hinunter will: Der Wasserfall ist schneller als die Treppe.'],
      marken: {
        1: { figur: 'Balgtreterin Puste', look: 'hf_balg', dir: 3, sicht: 4, kampf: { name: 'Balgtreterin Puste', team: [['Flötan', 27], ['Polartatz', 27]], geld: 1180, vor: 'Ich trete den Blasebalg. Die Orgel ist zwar eingefroren, aber Dienst ist Dienst. Du kommst mir gerade recht!', nach: 'Pfffft. Das war ich. Nicht der Balg.' } },
        2: { figur: 'Chorknabe Falsett', look: 'hf_chor', dir: 2, sicht: 2, kampf: { name: 'Chorknabe Falsett', team: [['Jaulwolf', 28], ['Eiszapf', 28]], geld: 1220, vor: 'Ich soll das hohe C halten, bis jemand vorbeikommt. Das war im Herbst. Ceeeeeeh!', nach: 'Endlich Luft holen. Ich war schon ganz blau. Also blauer.' } },
        3: { figur: 'Notenwenderin Adagia', look: 'hf_blatt', dir: 2, sicht: 2, kampf: { name: 'Notenwenderin Adagia', team: [['Firnella', 28], ['Polarfux', 28]], geld: 1240, vor: 'Ich blättere um. Seit elf Jahren steht dieselbe Seite da. Ich bin SEHR ausgeruht.', nach: 'Umgeblättert! Zum ersten Mal! Auf der nächsten Seite steht: Pause.' } },
        4: { figur: 'Paukist Rums', look: 'hf_pauke', dir: 2, sicht: 2, kampf: { name: 'Paukist Rums', team: [['Schlagfell', 28], ['Firnriese', 29]], geld: 1290, vor: 'In diesem Stück habe ich genau einen Schlag. Jetzt! Nein. Jetzt! Nein. JETZT!', nach: 'Zu früh. Oder elf Jahre zu spät. Beim Pauken liegt das nah beieinander.' } },
        5: { figur: 'Kantor Zapf', id: 'zapf', look: 'hf_zapf', dir: 1, fn: 'hfZapf' },
        6: { item: 'starksud', n: 1, text: 'In der Schneewehe steckt eine Thermoskanne. Kein Tee. Stärker.' },
      },
      taten: Object.fromEntries(OEFEN.map(o => [o.join(), 'hfOfen']).concat(dinge.map(d => [d.join(), 'hfDing']), [[4, 8], [6, 8], [10, 8], [12, 8]].map(d => [d.join(), 'hfPfeife']), [[7, 7], [8, 7], [9, 7]].map(d => [d.join(), 'hfTasten']), [[3, 7], [13, 7]].map(d => [d.join(), 'hfPfeife']))),
    },
  });
}
