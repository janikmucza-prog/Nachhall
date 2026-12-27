'use strict';
// ===================================================================
// NACHHALL  -  Grundrisse der alten Häuser in Lianenfurt, Blätterdach und Wurzelheim, die früher denselben Kasten hatten
// Überschreibt die Schablonen aus js/05_welt.js. Figuren, Kennungen und Sätze bleiben, nur die Plätze sind neu. Bilder: js/08j_alte_haeuser.js
// ===================================================================
{
  const neu = (id, titel, z, tuer, stand) => {         // tuer: Matte im Haus. Das Tor draußen führt auf das Feld davor
    const k = KARTEN[id]; Object.assign(k, { titel, z: z.map(r => r.split('')), h: z.length, w: z[0].length }); const [, , ort, ox, oy] = k.tore[0]; k.tore = [[tuer[0], tuer[1], ort, ox, oy]];
    for (const t of KARTEN[ort].tore) if (t[2] === id) { t[3] = tuer[0]; t[4] = tuer[1] - 1; } Object.assign(k.figuren[0], stand);
  };
  neu('haus_l', 'Haus an der Liane', [
    '|||||||||||||||||',
    '|||||||||||||||||',
    '|||||||||||||||||',
    '|||||___|||||||||',
    '|||bb____s|||__||',
    '||___t________t||',
    '||o_______|||o|||',
    '|||_______|||||||',
    '||||o____||||||||',
    '||||||_||||||||||',
    '||||||_||||||||||',
    '||||||_||||||||||',
    '||||||m||||||||||'], [6, 12], { x: 8, y: 6, dir: 3 });
  neu('haus_b', 'Die Leseschnecke', [
    '||||||||||||||||||',
    '||||||||||||||||||',
    '||||||||||||||||||',
    '||||||____||||||||',
    '||||________||||||',
    '|||__||||||___||||',
    '|||__||k__||__||||',
    '||__||_____||__|||',
    '||__|l___x__|__|||',
    '||__|_k___|_|__|||',
    '||__|__t__|__|_|||',
    '||__|x____|__|_|||',
    '||__||___|__||_|||',
    '|||__||||___||m|||',
    '||||_______|||||||',
    '||||||___|||||||||',
    '||||||||||||||||||',
    '||||||||||||||||||',
    '||||||||||||||||||'], [14, 13], { x: 8, y: 9, dir: 2 });
  neu('haus_bo', 'Bei Bo', [
    '||||||||||||||||',
    '||||||||||||||||',
    '|ss_tt__ek___lb|',
    '|_____________b|',
    '|______________|',
    '|_x___________n|',
    '|____p_________|',
    '~~__~~~~||_____|',
    '~~__~~~~||o___q|',
    '~xx_~~~~||_____|',
    '~~~~~~~~||___g_|',
    '||||||||||qq___|',
    '||||||||||||m|||'], [12, 12], { x: 3, y: 3, dir: 3 });
}
