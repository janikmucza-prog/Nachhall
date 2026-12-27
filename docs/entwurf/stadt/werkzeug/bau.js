// Grundriss von Hohenfrost als dichte Stadt. node bau.js  schreibt ../entwurf/hohenfrost.js
const w=56,h=46,z=Array.from({length:h},()=>Array(w).fill('.')),deko=[],tore=[],klopfen=[];
const f=(x0,y0,x1,y1,c,nur)=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)if(!nur||nur.includes(z[y][x]))z[y][x]=c;};
const haus=(x,y,b,r,t,ziel)=>{f(x,y,x+b-1,y+r-2,'R');f(x,y+r-1,x+b-1,y+r-1,'W');z[y+r-1][x+t]='D';tore.push([x+t,y+r-1,ziel,4,5]);};
const zeile=(x,y,tief,text,weg)=>{let a=x;for(const q of text.trim().split(/\s+/)){const m=/^([A-Z])(\d+)/.exec(q),b=+m[2];f(a,y-tief+1,a+b-1,y,m[1]==='B'?(weg||'='):'|');a+=b;}deko.push(['frostzeile',x,y,text]);};
const ding=(n,x,y,v,breit)=>{deko.push(v===undefined?[n,x,y]:[n,x,y,v]);const b=breit===undefined?1:breit,x0=b>2?x-(b>>1):x;for(let i=0;i<b;i++)z[y][x0+i]='k';};
// ---------- Rand ----------
f(0,0,w-1,1,'#');f(0,0,2,h-1,'#');f(w-3,0,w-1,h-1,'#');f(0,45,w-1,45,'#');for(const [x,y] of [[2,12],[2,13],[2,23],[2,24],[2,30],[53,11],[53,19],[53,20],[53,27],[53,41]])z[y][x]='.';
f(28,2,37,3,'#');f(50,2,52,4,'#');f(3,2,5,3,'#');f(6,2,11,2,'#');f(14,2,27,2,'#');f(44,2,49,3,'#');
// ---------- Strassen und Gassen ----------
f(12,0,13,10,':');f(11,11,43,13,':');f(28,10,38,14,':');                 // Nordstrasse, Oberstrasse, Vorplatz des Palasts
f(3,11,10,13,'=');f(44,10,50,12,'=');f(44,13,46,13,'=');f(47,13,48,26,'=');f(46,14,46,17,'=');                   // Gassen oben
f(16,14,18,18,':');                                                      // grosse Treppe
f(11,19,33,31,':');f(34,23,48,25,':');f(33,24,35,41,':');                // Platz, Oststrasse, Suedstrasse
f(3,23,10,24,'=');f(3,29,10,31,'=');f(49,19,52,21,'=');f(49,26,52,27,'=');f(36,29,39,31,'=');f(40,31,51,31,'=');
f(12,32,13,42,'=');f(14,37,27,38,'=');f(24,36,32,36,'=');f(3,38,11,38,'=');f(3,42,26,42,'=');f(14,40,19,41,'=');f(27,39,27,39,'=');
f(27,40,35,42,':');f(27,43,30,45,':');f(36,42,52,42,'=');f(45,40,52,41,'=');
// ---------- besondere Haeuser, alle wie bisher ----------
haus(28,5,10,5,5,'halle_frost');haus(17,6,7,5,3,'haus_a');haus(44,6,6,4,2,'haus_b');haus(6,8,5,3,3,'haus_c');haus(4,19,7,4,4,'rasthaus_f');haus(28,20,6,4,2,'kraemer_f');haus(40,18,7,5,2,'kaufhaus_f');haus(49,22,4,4,1,'haus_d');haus(6,25,5,4,3,'haus_e');haus(6,35,5,3,2,'haus_f');haus(14,34,7,3,5,'haus_g');haus(4,39,6,3,4,'haus_h');haus(24,33,7,3,2,'haus_i');haus(45,35,7,5,2,'bad_f');haus(20,39,7,3,2,'haus_j');
// ---------- Stuetzmauern ----------
f(3,14,15,14,'L');f(19,14,27,14,'L');f(28,15,38,15,'L');f(39,14,45,14,'L');f(3,32,11,32,'L');f(14,32,32,32,'L');f(36,32,52,32,'L');
// ---------- Reihenhaeuser ----------
zeile(8,5,3,'T4b7! B2c9 G3r7',':');zeile(3,7,3,'G3o6 T2v7');zeile(3,10,3,'H3h7');zeile(14,10,4,'L3v9');zeile(17,5,3,'T4l6 G3g6 T4c7!');zeile(24,10,4,'R4b8!');
zeile(38,4,3,'F3c6 T3r7!');zeile(38,10,2,'U2b7 B2o9 T2g8');zeile(50,9,4,'M3c8!');zeile(49,14,3,'T4r7');zeile(49,18,4,'G4b7!');
zeile(3,18,3,'T3g8 L3c10 T2r7!');zeile(11,18,4,'F3r7 U2c8');zeile(19,17,3,'T4b7 M4v7');zeile(27,19,4,'T4c8! G3b8 M3l7 T3o8!');zeile(34,22,3,'E3g8 L3v8');
zeile(39,16,2,'T4o7 M3b7!');zeile(3,28,3,'T3v7!');zeile(39,28,3,'T4g6!-');zeile(50,30,2,'H3d6');
zeile(3,34,2,'T5l6! T4o6');zeile(3,37,3,'G3r6');zeile(21,36,3,'L3c10');zeile(31,36,3,'U2r7');zeile(10,41,3,'T2g7!');zeile(28,39,3,'T3v6! T2b6');
zeile(14,39,1,'Z2 B2o7 Z2');zeile(3,44,2,'T5o5 S4b5 T3l5! Z2c4 T4g5 S4v5');zeile(25,44,2,'U2v8 B4c8 U2o7',':');zeile(33,44,2,'Z2c4 T5v5! S4o5 T4r5 M5b4');zeile(45,34,2,'T4l7! G4o6');
// ---------- Eisbahn und heisse Quelle mit Bohlensteg ----------
const eis=[[13,18],[12,19],[12,20],[12,21],[12,21],[13,20]];eis.forEach(([a,b],i)=>f(a,22+i,b,22+i,'%'));
const qu=[[37,40],[36,41],[36,42],[36,43],[37,43],[40,42]];qu.forEach(([a,b],i)=>f(a,35+i,b,35+i,'~'));
{const B=[];for(let y=19;y<h-2;y++)for(let x=2;x<w-2;x++)if('.:='.includes(z[y][x]))for(let b=-1;b<2;b++)for(let a=-1;a<2;a++)if('%~'.includes(z[y+b][x+a])){B.push([x,y]);a=b=9;}for(const [x,y] of B)z[y][x]='B';}
for(const [x,y] of [[44,34],[44,35],[43,34],[42,34],[36,40],[36,41],[37,41],[38,41],[39,41]])if('.=:'.includes(z[y][x]))z[y][x]='B';
f(37,42,43,42,'B','=');f(43,34,45,35,'B','.');
// ---------- Wahrzeichen ----------
f(19,18,26,19,':');f(19,20,20,20,':');f(21,20,27,20,'|');deko.push(['frostofen',24,23]);f(21,21,27,23,'|');z[21][20]='x';
// ---------- vorhandene Dinge ----------
ding('frostrodel',46,30,undefined,7);f(43,28,49,29,'k');ding('frostschlitten',41,30,undefined,3);ding('frostfeuer',22,30);ding('frostholz',8,13,undefined,3);ding('uhrturm',37,28,undefined,3);ding('springbrunnen',29,28,undefined,3);ding('denkmal',33,13,0);ding('marktbude',14,29,0,2);ding('marktbude',17,29,1,2);ding('marktbude',20,29,2,2);ding('frostleine',18,41,undefined,3);ding('frostfeuer',15,41);
for(const [x,y,v] of [[37,37,0],[40,38,1],[38,39,2],[42,40,3]]){deko.push(['frostbader',x,y,v]);z[y][x]='~';}for(const [x,y,v] of [[36,38,0],[39,37,1],[42,39,2]]){deko.push(['frostdampf',x,y,v]);z[y][x]='~';}
for(const [x,y,v] of [[27,13,1],[39,13,1],[15,13,0],[19,13,0],[25,30,0],[32,31,0],[36,31,0],[36,41,0],[11,31,0]])ding('stadtlaterne',x,y,v);
ding('parkbank',5,24,0);ding('parkbank',24,28,1);ding('parkbank',40,34,0);ding('blumenkuebel',30,10,0);ding('blumenkuebel',36,10,0);ding('blumenkuebel',27,23,2);ding('blumenkuebel',34,23,1);ding('wegweiser',27,40,0);ding('wegweiser',21,13,1);
// ---------- neue Kleinigkeiten ----------
ding('stadtlaterne',11,10,0);ding('stadtlaterne',52,10,0);ding('stadtlaterne',46,25,0);ding('stadtlaterne',32,37,0);ding('stadtlaterne',41,7,0);ding('stadtlaterne',52,42,0);
deko.push(['frostrosette',29,28]);ding('marktbude',26,26,3,2);ding('frostmaroni',31,26,undefined,2);ding('frosthecke',27,30,0,3);ding('frosthecke',30,30,1,3);deko.push(['frostgirlande',29,27,0]);z[27][25]='k';z[27][33]='k';
deko.push(['frostwimpel',34,26,0],['frostwimpel',34,38,1],['frostwimpel',12,8,0],['frosthund',45,23,0],['frostkatze',43,6,0],['frostspatzen',24,26,0],['frostspatzen',36,13,1],['frostkatze',19,39,1]);for(const [x,y] of [[45,23],[43,6],[24,26],[36,13]])z[y][x]='k';
z[6][39]='w';z[8][43]='x';z[5][43]='u';z[20][52]='x';z[21][52]='n';z[19][49]='u';z[27][52]='q';z[38][3]='x';z[31][3]='u';z[30][39]='j';z[41][52]='u';z[40][52]='u';z[7][9]='u';z[7][11]='u';z[33][37]='u';z[33][41]='^';z[38][27]='.';z[38][27]='=';
for(const [x,y] of [[30,4],[35,4],[46,4],[50,5],[52,36],[53,41],[2,30],[2,23],[53,11],[53,27]])z[y][x]='^';f(38,5,43,8,'=','.');f(36,26,38,27,':','.');z[30][6]='w';z[29][3]='u';
// ---------- Tore, Pruefung, Schreiben ----------
for(const y of [0,h-1])for(let x=0;x<w;x++)if(z[y][x]===':')tore.push([x,y,'lianenfurt',5,3]);
const FEST='#~^WRSFKPkc|ZHobTlwnuqxjYMAEdfstgpieOC',ges=new Set(),off=[[28,45]];ges.add('28,45');while(off.length){const [x,y]=off.pop();for(const [p,q] of [[1,0],[-1,0],[0,1],[0,-1]]){let e=x+p,g=y+q;const c=(z[g]||[])[e];if(c===undefined||FEST.includes(c)||c==='L')continue;if(!ges.has(e+','+g)){ges.add(e+','+g);off.push([e,g]);}}}
for(const t of tore)if(!ges.has(t[0]+','+t[1]))console.log('NICHT ERREICHBAR',t.join());const zu=[];let frei=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if('.:=B%,*'.includes(z[y][x])){frei++;if(!ges.has(x+','+y))zu.push(x+','+y);}
// abgeschnittene Schneeflecken fest machen, damit Leute und Funde nie dort landen (bleibt als Schnee gemalt)
const mit=(sx,sy)=>{const g=new Set([sx+','+sy]),o=[[sx,sy]];while(o.length){const [x,y]=o.pop();for(const [p,q] of [[1,0],[-1,0],[0,1],[0,-1]]){let e=x+p,n=y+q,c=(z[n]||[])[e];if(c===undefined||FEST.includes(c))continue;if(c==='L'){if(q!==1)continue;n++;c=z[n][e];if(FEST.includes(c)||c==='L')continue;}if(!g.has(e+','+n)){g.add(e+','+n);o.push([e,n]);}}}return g;};
for(let n=0;n<9;n++){let m=0;for(const p of mit(28,45)){const [x,y]=p.split(',').map(Number);if(!mit(x,y).has('28,45')){z[y][x]='|';m++;console.log('Falle geschlossen',p);}}if(!m)break;}
const Z=z.map(r=>r.join(''));Z.forEach((r,i)=>{if(r.length!==w)console.log('Laenge',i,r.length);});
require('fs').writeFileSync(__dirname+'/../entwurf/hohenfrost.js','// Hohenfrost, Stadt der Oefen: Haeuserzeilen, Gassen und Treppen am Hang, ein Platz mit Eisbahn und dem Grossen Ofen als Wahrzeichen\n// Zeichen: ":" Hauptstrasse und Platz, "=" Gasse, "B" Bohlensteg, "|" fester Grund unter Reihenhaeusern, "L" Stuetzmauer, "k" Feld unter einem Ding\nmodule.exports = {\n  z: [\n'+Z.map(r=>"    '"+r+"',").join('\n')+'\n  ],\n  deko: '+JSON.stringify(deko)+',\n  tore: '+JSON.stringify(tore)+',\n};\n');
if(!process.argv.includes('still')){console.log('   '+Array.from({length:w},(_,i)=>i%10).join(''));Z.forEach((r,i)=>console.log(String(i).padStart(2),r));}console.log('frei',frei,'erreichbar',ges.size,'abgeschnitten',zu.length,zu.join(' '));
