(async()=>{const O=Object.keys(KARTEN_ORTE); T.neu(36); LEUTE.still=true; SP.besucht={}; O.slice(0,34).forEach(i=>SP.besucht[i]=1);
Object.assign(SP.flags,{zeichen1:1,irrweg_frei:1,moor_fertig:1,stufen_da:1,tief_da:1,zeichen_kraft:1,zeichen_flut:1,beet_start:1,dorf:1,stufen_fertig:1});
SP.name='Mika'; SP.zeit=26000; SP.geld=4380; SP.zeichen=['Wimmelzeichen','Kerzenzeichen','Standzeichen','Echozeichen']; SP.gespeichert=Date.now()-4*60000;
let _s=7; const rnd=()=>{_s=(_s*16807)%2147483647;return _s/2147483647;}; SP.team=[]; const N=[['Glutrute',36],['Teichkeim',34],['Firnella',31],['Tschilp',29],['Kerno',33]]; for(const [n,l] of N){const k=neueKreatur(wesenNr(n),l,{rnd});k.glanz=false;k.ep+=Math.round(200+rnd()*900);k.ueb=k.ueb.map(()=>Math.round(rnd()*150));k.vertraut=Math.round(90+rnd()*120);SP.team.push(k);}
SP.team.forEach(k=>k.kp=maxKP(k)); SP.team[0].kp=41; SP.team[2].kp-=22; SP.team[3].kp=0; SP.team[4].zustand={art:'schlaf',n:2};
for(let i=1;i<=27;i++) SP.gehege.push(neueKreatur(1+(i*13)%200,10+i,{rnd})); for(let q=1;q<=200;q++) if(q%3) SP.gesehen[q]=1; for(let q=1;q<=200;q++) if(q%3===1) SP.gebunden[q]=SP.gesehen[q]=1; for(const k of SP.team.concat(SP.gehege)) SP.gebunden[k.nr]=SP.gesehen[k.nr]=1;
SP.gesehen[wesenNr('Klappschal')]=1; SP.gesehen[wesenNr('Lotosia')]=1; delete SP.gesehen[wesenNr('Sandstern')]; delete SP.gebunden[wesenNr('Sandstern')]; delete SP.gesehen[wesenNr('Perlmuta')]; delete SP.gebunden[wesenNr('Perlmuta')]; delete SP.gesehen[wesenNr('Fünfarm')]; delete SP.gebunden[wesenNr('Fünfarm')];
SP.beutel={siegel:12,silbersiegel:4,goldsiegel:1,heiltee:7,kraeutersud:3,starksud:2,klartee:2,weckwurz:1,flutperle:2,glutkern:1,frostkristall:1,kochbuch:1,angel_buch:1,angel_rute1:1,angel_rute2:1,graben_buch:1,graben_hammer:1,graben_pinsel:1,koch_brot:2,koch_suppe:1,koch_mus:1,koch_happen:1,ernte_radieschen:5,ernte_minze:2,ernte_kohl:1,ernte_melone:2,saat_radieschen:3,saat_bohne:2,angel_moosforelle:2,angel_bettflunder:1};
for(const id in ITEMS) if(/^fund_/.test(id)&&Object.keys(SP.beutel).filter(q=>/^fund_/.test(q)).length<4) SP.beutel[id]=1; { const s=Object.keys(ITEMS).find(q=>/^stein_/.test(q)); if(s) SP.beutel[s]=1; } SP.post=[1,2,3,5,8];
let _n=0; for(const q of AUFGABEN) if(!qStand(q)&&q.ab()&&_n<6){SP.flags['q_'+q.id]=1;_n++;} { const e=eier.stand(); e.korb.push(eier.neuesEi(eier.unterste(wesenNr('Mümmel')))); }
ladeKarte('farnpfad',8,4,0); SP.gespeichert=Date.now()-4*60000; await T.bilder(3); SP.gespeichert=Date.now()-4*60000;

const aus={fehl:[]}, soll=(n,w)=>{if(!w)aus.fehl.push(n);}, FMT=innerWidth+'x'+innerHeight, s=()=>KS.stand(), pause=(n)=>new Promise(r=>setTimeout(r,n));
const wo=(id)=>{ const t=s().treffer.find(q=>q.id===id); if(!t)return null; const r=KS.flaeche.getBoundingClientRect(); return [r.left+(t.x+t.w/2)*KS.U,r.top+(t.y+t.h/2)*KS.U]; };
const finger=async(id)=>{ const p=wo(id); if(!p){soll('fehlt '+id,0);return;} await tap(p[0],p[1]); await T.bilder(3); };
const pruef=(w)=>{ const g=s(); for(const t of g.treffer){ if(['schleier','zettel','meldung'].includes(t.id))continue; const f=g.felder.find(q=>q.name===t.feld); if(Math.min(t.w,t.h)*KS.U<43.5) aus.fehl.push(w+' klein '+t.id+' '+Math.round(t.w)+'x'+Math.round(t.h)); if(t.x<f.x-1||t.x+t.w>f.x+f.w+1) aus.fehl.push(w+' ragt '+t.id); if(!f.roll&&(t.y<f.y-1||t.y+t.h>f.y+f.h+1)) aus.fehl.push(w+' ragt unten '+t.id); } for(const f of g.felder) if(f.x<-1||f.y<-1||f.x+f.w>KS.BW+1||f.y+f.h>KS.BH+1) aus.fehl.push(w+' Feld '+f.name); };

hauptMenue(); await T.bilder(3); aus.f=KS.format; pruef('lager'); await foto('k_'+FMT+'_1.png');
await finger('lager:beutel'); pruef('beutel'); await finger('reiter:heilung'); soll('fach',LG.o('beutel').fach==='heilung'); await foto('k_'+FMT+'_2.png'); await finger('knopf:blatt'); soll('wem',s().seite==='wem'); pruef('wem');
{ const f=s().felder.find(q=>q.name==='wem:alles'); await foto('k_'+FMT+'_3.png'); }
await tap(...[KS.flaeche.getBoundingClientRect()].map(r=>{ const f=s().felder.find(q=>q.name==='lg_schleier'),z=s().treffer.find(q=>q.id==='zettel'); const y=z.y-f.y>14?f.y+6:z.y+10, x=z.y-f.y>14?f.x+f.w/2:f.x+2; return [r.left+x*KS.U,r.top+y*KS.U]; })[0]); await T.bilder(3); soll('Schleier schließt',s().seite==='beutel');
// schieben mit dem Rad
LG.o('beutel').fach='garten'; for(const id in ITEMS) if(/^ernte_/.test(id)) SP.beutel[id]=3; LG.neu(); await T.bilder(2); { const f=s().felder.find(q=>q.name==='beutel:liste'),r=KS.flaeche.getBoundingClientRect(); await rad(r.left+(f.x+50)*KS.U,r.top+(f.y+30)*KS.U,150); await pause(150); await T.bilder(2); aus.rad=s().felder.find(q=>q.name==='beutel:liste').roll[1]; soll('Rad',aus.rad>50); }
// drehen bei offenem Menü
const w0=innerWidth,h0=innerHeight,z0=JSON.stringify(s().stapel); await dreh(h0,w0); await pause(250); await T.bilder(4); aus.gedreht=KS.format; soll('Stapel bleibt',JSON.stringify(s().stapel)===z0&&LG.o('beutel').fach==='garten'); pruef('gedreht'); await finger('knopf:zurueck'in{}?'':(wo('knopf:zurueck')?'knopf:zurueck':'lager:karte')); if(!KS.gast){ await T.bilder(4); await T.taste('m',4); await T.bilder(6); soll('nach Karte Lager',LG.offen); } else soll('zurück',s().seite==='lager'); await dreh(w0,h0); await pause(250); await T.bilder(4); soll('Format wieder',KS.format===aus.f);
await T.taste('m',3); soll('M',T.frei());
hauptMenue(); await T.bilder(2); await finger('knopf:zu'); soll('X',T.frei()); { const c=document.getElementById('bild').getBoundingClientRect(); soll('Spielbild passt '+c.width+' '+c.height,c.width<=innerWidth&&c.height<=innerHeight&&c.width>100); }
// Tempo und Speicher: 50 mal auf und zu
const t=performance.now(), st0=Object.keys(STOFF).length; for(let i=0;i<50;i++){ hauptMenue(); await T.bilder(1); KS.zu(); await T.bilder(1); } aus.auf50=Math.round((performance.now()-t)/50); aus.stoff=[st0,Object.keys(STOFF).length]; soll('sperre '+sperre,T.frei());
// Kreuz an: im Menü weg, danach wieder da
setzeKreuz(true); hauptMenue(); await T.bilder(2); soll('Kreuz weg',document.getElementById('steuer').style.display==='none'); await T.taste('b',2); soll('Kreuz da',document.getElementById('steuer').style.display===''&&T.frei()); setzeKreuz(false);
// leeres Team, frischer Stand
SP.team=[]; SP.gehege=[]; SP.beutel={}; SP.zeichen=[]; hauptMenue(); await T.bilder(3); soll('leer',LG.offen); pruef('leer'); await finger('lager:beutel'); await finger('lager:truhe'in{}?'':wo('lager:truhe')?'lager:truhe':'knopf:zurueck'); await T.taste('m',3); 
// das alte Menü
hauptMenue(true); await T.bilder(2); aus.alt=UI[0].merk; await T.taste('b',4); soll('alt zu',T.frei()); return aus;})()