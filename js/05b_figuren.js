'use strict';
// ===================================================================
// NACHHALL  -  Figuren in voller Feinheit (48 mal 56 Punkte statt 24 mal 28 verdoppelt)
// Format wie bisher: 4 Richtungen (vorn, hinten, links, rechts) mal 3 Schrittbilder. Braucht 02b_formen.js und 05b_bilder.js
// Was jede Figur traegt, steht in STIL. Wer dort fehlt, bekommt etwas Passendes nach seinen Farben
// ===================================================================
{
const hsl=(h)=>{const n=parseInt(h.slice(1),16),r=(n>>16)/255,g=(n>>8&255)/255,b=(n&255)/255,M=Math.max(r,g,b),m=Math.min(r,g,b),d=M-m,l=(M+m)/2;return[d?(M===r?((g-b)/d+6)%6:M===g?(b-r)/d+2:(r-g)/d+4)*60:0,d?d/(1-Math.abs(2*l-1)):0,l];};
const hex=(h,s,l)=>{h=(h+360)%360;s=Math.max(0,Math.min(1,s));l=Math.max(0,Math.min(1,l));const f=(n)=>{const k=(n+h/30)%12;return Math.round((l-s*Math.min(l,1-l)*Math.max(-1,Math.min(k-3,9-k,1)))*255).toString(16).padStart(2,'0');};return'#'+f(0)+f(8)+f(4);};
// vier Toene: Schatten ziehen ins Violette, Licht ins Warme
const zu=(h,z,w)=>{let d=((z-h+540)%360)-180;return h+Math.sign(d)*Math.min(Math.abs(d),w);};
const TON=(c)=>{const[h,s,l]=hsl(c),hell=l>.82,k=Math.min(hell?.12:.1+l*.08,l*.3),e=hell?Math.min(s,.24):s;return[hex(hell?270:zu(h,265,24),e*.9+(hell?0:.03),l-k*(hell?2.2:1.9)),hex(hell?275:zu(h,265,12),e*.8+(hell?0:.03),l-k),c,hex(zu(h,52,10),Math.min(1,s*1.04),l+(1-l)*.32)];};
const HAUT=(c)=>{const[h,s,l]=hsl(c);return[hex(h-16,s*.52,l*.66),hex(h-9,s*.72,l*.86),c,hex(h+4,s,l+(1-l)*.4)];};
const G=(s,f,c,fl)=>s.gestalt(f,c,{schatten:0,flecken:fl||[]});
// Eine Form fuer beide Seiten: Punkte an der Mitte 28 spiegeln
const M=(t)=>t.trim().split(/\s+/).map(p=>{const e=p.endsWith('!'),[x,y]=(e?p.slice(0,-1):p).split(',').map(Number);return(56-x)+','+y+(e?'!':'');}).join(' ');
const V=(t,dx,dy)=>t.trim().split(/\s+/).map(p=>{const e=p.endsWith('!'),[x,y]=(e?p.slice(0,-1):p).split(',').map(Number);return(x+dx)+','+(y+dy)+(e?'!':'');}).join(' ');

// Wer traegt was: Name, dann Frisur, Kleid, Hutform. b1 Vollbart, b2 Schnurrbart, b3 langer Bart, i# Farbe von Hemd oder Schuerze, s# Schal, r# Rucksack
const STIL={};
for(const z of `
spieler strubbel jacke kappe r#3f7a68 i#f4efe4
spieler_ohne strubbel jacke r#3f7a68 i#f4efe4
bo stachel jacke s#d8503c i#f0e6d0
ilva zopf mantel krempe r#8a5f38 i#7a9a5a
frau bob rock
mann kurz weste
alt glatze pulli b1
kind strubbel latz klein
heilerin lang kittel i#7cc8b0
kraemer kurz schuerze krempe b1 i#efe4cc
sammler strubbel mantel stroh brille r#6e4a34
leise kurz mantel barett s#5c5c70
imme zopf latz
schueler strubbel weste i#f4efe4
oma dutt schuerze brille i#f2e8d8
opa kurz weste krempe b3
junge strubbel pulli klein
maedchen zoepfe rock klein
baeuerin zopf schuerze stroh i#f2e8d8
koch kurz schuerze koch b2 i#ffffff
bote kurz uniform schirm r#8a5f38
haendlerin bob weste i#f4e8d0
wanderer strubbel jacke krempe r#7a4a34 i#d8c8a0
fischer kurz latz stroh b1
dame lang rock
handwerker kurz schuerze b2 i#7a5236
heide_swidde kurz uniform schirm b1
heide_alma zopf latz stroh
heide_martje bob uniform schirm
heide_bodo kurz weste zylinder b2
heide_mithut kurz weste krempe
heide_enna zoepfe schuerze i#e8c070
heide_fine strubbel streifen klein
heide_mohnika lang schuerze haube i#f4e8d0
frostpost bob uniform schirm s#e8e0d0
frostwart kurz jacke pudel b1 s#c84a4a
froststern lang gewand barett i#e8c860
frostfaehrte zopf mantel pudel r#6e4a34
frostrodel zoepfe jacke s#e04a5a i#ffffff
frostmime kurz streifen b2
frostangel kurz mantel pudel b3
frostforscher locken mantel pudel brille b2 i#f4efe4
frostschaffner kurz uniform schirm b2
karawane kurz gewand turban b1 i#f4e6c4
schluck kurz gewand turban b3 i#e8c870
pauk locken weste turban breit i#f0c040
doppel kurz anzug zylinder b2
sternfrau lang gewand turban i#e8c860
hf_zapf glatze anzug brille
hf_balg strubbel latz pudel breit
hf_chor bob gewand i#c84a5a
hf_blatt bob rock brille
hf_pauke stachel uniform barett
spieglinde lang gewand stroh i#e8f8fc
klinke kurz uniform turban b2 breit
zimt kurz gewand turban b3 i#f0c890
spiegelkind strubbel weste i#f4f8fc
sandfrau zopf gewand i#4a9aa8
sandmann kurz gewand turban i#f0e0b8
schicht_nele zopf latz helm
schicht_kalle kurz latz helm b1 breit
schicht_gunda zopf schuerze haube i#5a4438
schicht_fritz strubbel schuerze helm i#6a4a38
schicht_fay lang mantel helm s#f0803a i#f0a040
kh_tee dutt schuerze haube i#f8f0e0
kh_baecker kurz schuerze koch b2 breit i#ffffff
kh_info bob uniform schirm
kh_siegel kurz anzug zylinder b1 brille
kh_kraut zopf schuerze i#d8c890
kh_fisch kurz mantel krempe b1 i#4a7a9a
kh_lift kurz uniform schirm
kh_dame bob rock stroh breit
kh_herr glatze anzug b2 breit
kh_hutma lang rock krempe
kh_funkel dutt gewand brille i#f0d060
kh_huetchen kurz anzug zylinder b2
kh_moda bob rock barett
kh_junge zopf uniform schirm
kh_puppen locken weste zylinder i#f0e0c0
kh_wunder locken rock
kh_opa glatze weste b1 brille i#f4efe4
kh_kaffee dutt schuerze i#f4e8d0
kh_rad zopf jacke helm
kh_imker kurz kittel stroh b1
kh_beet kurz latz stroh
kh_zwilling zoepfe rock klein
kh_rock stachel jacke i#d84a4a
hi_filza bob weste krempe
hi_quirin kurz schuerze barett b1 breit i#d8a860
hi_odila bob mantel barett brille
hi_lothar kurz weste b2
hi_thekla dutt rock brille
hi_bertram kurz schuerze koch breit i#ffffff
hi_gurdrun lang uniform schirm
hi_melisse zopf schuerze haube i#ffffff
hi_jelle strubbel mantel pudel
hi_valentin glatze mantel b3 brille
hi_fidelius locken anzug
hi_renke zoepfe rock
hi_eichbert kurz schuerze b1 breit i#6a4630
hi_theodora dutt uniform barett brille
hi_korbinian glatze weste krempe b3
hi_halma lang latz stroh
hi_wollmar kurz mantel krempe b3
hi_liese lang rock s#c86a8a
hi_erdmann kurz latz krempe b1
hi_rieke zopf schuerze i#f4efe4
hi_flora zopf schuerze haube i#f8e0e8
hh_theda dutt mantel pudel i#d8b050
hh_egon strubbel uniform schirm
hh_pirka zopf pulli s#f0f4fc
hh_rasmus kurz schuerze krempe b1 i#f0dcc0
hh_hertha lang mantel pudel i#f0d0e0
hh_ture locken jacke pudel b1 breit
hh_pst kurz mantel zylinder
hh_smilla zoepfe jacke pudel klein i#ffffff
hh_fiene zopf jacke s#4a8ac8 klein i#ffffff
hh_mats strubbel pulli pudel s#e8e0d0
hh_imke dutt schuerze haube breit i#fff0c0
hh_thilo kurz mantel krempe b2 i#c8a050
hh_gustl locken weste pudel b2
hh_frieda bob latz s#f0c050
dd_siegmund kurz uniform schirm b1
dd_pelle strubbel streifen klein
dd_jasper kurz uniform schirm r#8a5f38
hh_adele dutt uniform schirm
hh_punkt strubbel uniform schirm klein
hh_spund strubbel schuerze barett i#7a5236
hh_magnus kurz mantel pudel b3 i#d8f0fc
hh_wilma zopf mantel haube
hh_balduin kurz kittel zylinder b1 brille i#c84a3a
hh_pfanne dutt schuerze haube breit i#f0dcc8
hh_lore zopf schuerze haube i#ffffff
hh_klammer kurz anzug s#f4f4fc
hh_emil glatze schuerze koch b2 i#ffffff
hh_kruemel strubbel schuerze koch klein i#ffffff
hh_jorma kurz latz pudel b1
hh_bengt kurz uniform schirm b3
hh_ida zoepfe jacke pudel klein i#ffffff
hh_oda zoepfe rock pudel klein s#fff0c0
hh_rohrmund kurz latz krempe b2
hh_pfundt kurz anzug zylinder b1 breit
hh_graete bob schuerze haube i#d8ecf0
hh_gerda dutt schuerze haube brille i#f4efe4
hh_knut locken pulli pudel b1
hh_gerlinde zopf schuerze haube breit i#f8f0e0
hh_samo strubbel weste krempe s#4a8a7a
dd_trude dutt pulli pudel breit s#f0c050
dd_konrad kurz weste barett b2 brille
dd_nahti zoepfe rock i#c86a4a
dd_wickel dutt schuerze haube brille s#c8b0dc i#f8f0fc
dd_flaumi locken schuerze haube i#ffffff
dd_nadja lang pulli s#f0b0c0
dd_leopold glatze schuerze b2 brille i#7a5236
dd_federike bob schuerze haube breit i#fffaf0
dd_thea zopf schuerze barett i#fffaf0
tt_ballin kurz uniform turban b1 breit
tt_tessa zopf rock brille
tt_koernchen dutt gewand turban i#3aa8a0
tt_muska locken schuerze turban i#f0d090
tt_heb kurz gewand turban b2 breit i#e8b050
tt_stoppel glatze kittel b2 i#5a9ac0
tt_sonnhild lang gewand i#f08a4a
tt_schattmann kurz mantel krempe
tt_radolf strubbel weste stroh b1
tt_ignaz kurz gewand turban b3 i#f0c850
tt_nuri strubbel streifen klein
tt_dalia zoepfe rock klein
tt_bela strubbel weste turban klein i#fffaf0
tt_morgana lang gewand turban i#ffffff
sb_ohnesorg kurz uniform schirm b1
sb_lulu zoepfe streifen klein
sb_lau kurz hemd stroh b2 breit
si_kaspar kurz gewand zylinder b3 brille i#e8c040
si_rabatta lang gewand turban breit i#f0b83a
si_majo strubbel schuerze turban b1 i#d8d090
si_goldine locken gewand i#fff0c0
si_egbert kurz anzug turban b1 brille
si_siesta dutt schuerze haube i#fff4f0
si_dormann kurz mantel krempe b2 r#7a5a3a
si_karla zopf schuerze koch i#ffffff
si_luitpold locken gewand turban b2 i#ffffff
si_basil kurz schuerze turban b2 i#f0e0b8
si_olla zopf schuerze i#a86a48
si_emine lang latz haube
si_minna bob schuerze haube i#e8d8f4
si_weile glatze weste b3 breit i#f0e0c0
si_severin kurz uniform zylinder b1
si_karmina locken schuerze haube i#c84a7a
si_tupf stachel schuerze klein i#f0c8d8
si_tonio kurz schuerze b1 i#c87a50
si_perla bob streifen haube
si_schrumpf glatze gewand b1 breit i#8ac0d8
si_florentin kurz weste turban b1 i#f4e4c4
si_palmiro kurz latz stroh b2
si_wieland kurz gewand turban b3 i#e8b040
si_spann zopf rock i#f0e0c0
si_gregor glatze gewand b2 i#f0d8b0
si_rosalie zoepfe rock klein
si_kassandra lang gewand haube i#5a8a9a
si_raimund strubbel kittel barett b2 i#c84a5a
sb_manegold kurz anzug zylinder b2 breit
sb_hanne lang schuerze breit i#fff4e0
sb_melonie bob schuerze stroh i#7ac06a
sb_lina zopf latz stroh
sb_eisbert kurz schuerze koch b1 i#ffffff
sb_dorette locken rock
sb_oma dutt gewand haube brille i#f0d8a0
ai_ede kurz uniform schirm b2 breit
ai_dietrich strubbel streifen pudel
ai_tonja zopf schuerze i#b06a3a
ai_hartmut kurz schuerze krempe b1 i#5a4438
ai_elfriede dutt rock brille
ai_ambros kurz latz b1 breit
ai_balthasar glatze pulli b1 breit
ai_hedwig dutt schuerze koch breit i#ffffff
ai_juna bob jacke i#f4efe4 klein
ai_fips strubbel latz klein
ai_bolle locken streifen pudel klein breit
ai_justus kurz mantel krempe b1
ai_wilhelmine dutt weste brille i#f4efe4
ai_kuno kurz pulli brille
ai_fortunat strubbel schuerze zylinder i#6a4a38
ai_walburga dutt uniform brille
ai_wartmann kurz mantel krempe b1 brille
ai_thorhild zopf schuerze breit i#7a5038
ai_malwine zopf latz haube
ai_norbert kurz anzug zylinder b2
ai_mechthild bob kittel brille i#b0483a
ai_siedlinde dutt schuerze haube breit i#fffaf0
ai_ottokar kurz weste b2 breit i#f4efe4
ai_patina locken schuerze i#8ac0a0
ai_auguste dutt mantel breit i#e8d8f0
ai_rudi strubbel jacke helm s#c84a3a
ai_adelgunde zopf kittel haube i#7cc0c8
ai_luzie bob rock s#f0c050
ai_gesche lang mantel krempe r#7a5a3a
ai_cordula zopf schuerze stroh i#5a8a4a
ai_ladislaus locken schuerze barett b2 i#f0dcc0
saeusel lang gewand i#c8c0e8
gw_zacharias kurz anzug zylinder b1 brille
gw_notker strubbel uniform schirm
gw_ohm kurz mantel zylinder b1
gw_dorle dutt schuerze haube i#e8e8f0
gw_hermine zopf schuerze haube breit i#fff4e0
gw_kuni bob uniform schirm
gw_ruprecht glatze schuerze b2 breit i#ffffff
gw_rosine zopf schuerze haube i#f0e0e8
gw_hille bob uniform schirm
gw_gesine zopf rock klein i#d8a050
gw_annegret bob latz barett
gw_lutz strubbel mantel zylinder s#e0b040
gw_dost kurz mantel krempe b3
gw_ludger kurz weste krempe b1 i#f0e4cc
gw_jost strubbel latz stroh
gw_marlene zoepfe rock klein
hg_gisbert kurz uniform schirm b2
hg_leberecht kurz uniform schirm b1 brille
hg_ortrud zopf latz haube breit
hg_henriette bob schuerze barett i#c89050
hg_jakob kurz jacke zylinder i#5a5060
hg_dietlinde lang rock breit
hg_hannelore dutt schuerze haube i#e8dcf0
hg_ingeborg zopf latz helm
rh_frieder strubbel pulli klein
rh_edgar kurz latz krempe b2
rh_kunibert glatze gewand b1 i#7ab0c0
wieke zopf streifen stroh
lottelenz lang uniform schirm i#ffffff
moewepitt strubbel streifen barett klein
moewebea bob latz helm
moeweknut kurz pulli pudel b1 breit
moeweoele zopf latz s#e0a040
anselm locken mantel barett s#c84a5a
swantje bob weste brille i#f4efe4
jette zoepfe jacke i#f4efe4
`.trim().split('\n')){const[n,...w]=z.split(' '),q=STIL[n]={};for(const t of w){
 if(/^(kurz|strubbel|stachel|lang|bob|zopf|zoepfe|dutt|glatze|locken)$/.test(t))q.frisur=t;
 else if(/^(kappe|krempe|stroh|haube|koch|schirm|zylinder|pudel|turban|barett|helm)$/.test(t))q.hutform=t;
 else if(/^b\d$/.test(t))q.bart=+t[1];else if(/^[isr]#/.test(t))q[{i:'innen',s:'schal',r:'ruck'}[t[0]]]=t.slice(1);
 else if(/^(klein|breit|brille)$/.test(t))q[t]=1;else q.kleid=t;}}
function beine(s,A,d,st){const H=A.hose,Sch=A.schuh;
 if(d<2){for(const q of st>0?[1,-1]:[-1,1]){const vor=st===0?0:st===q?1:-1,x=28+q*3.9,b=53.4+(vor>0?1:vor<0?-2.4:0)*(d?-1:1),dun=vor<0?1:0;
   G(s,`${x-3.3},39 ${x+3.3},39 ${x+3},${b-3} ${x-3},${b-3}`,H[dun?1:2],[[`${x+.9},38 ${x+5},38 ${x+5},${b} ${x+.7},${b}`,H[dun?0:1]]]);
   G(s,`${x-3.7},${b-2.4} ${x-2},${b-4.4} ${x+2},${b-4.4} ${x+3.7},${b-2.4} ${x+3.6},${b} ${x-3.6},${b}`,Sch[dun?1:2],[[`${x-5},${b-1.1} ${x+5},${b-1.1} ${x+5},${b+1} ${x-5},${b+1}`,Sch[0]]]);}}
 else{const F=[[1,st?-st*4.2:1.3],[0,st?st*4.2:-1.1]];for(const[fern,dx]of F){const x=28+dx,b=53.4-(st&&dx>0?1.6:0)-(fern&&!st?.6:0);
   G(s,`25,39 31.4,39 ${x+3},${b-3} ${x-3},${b-3}`,H[fern?1:2],[[`29,38 34,38 ${x+4},${b} ${x+.9},${b}`,H[fern?0:1]]]);
   G(s,`${x-5.2},${b-1.8} ${x-2.6},${b-4.3} ${x+2.6},${b-4.3} ${x+3},${b} ${x-5},${b}`,Sch[fern?1:2],[[`${x-6},${b-1.1} ${x+5},${b-1.1} ${x+5},${b+1} ${x-6},${b+1}`,Sch[0]]]);}}
}
function arm(s,A,x,y,hx,hy,dun){const T=A.aermel,dx=hx-x,dy=hy-y,l=Math.hypot(dx,dy),n=-dy/l*2.3,m=dx/l*2.3;
 s.gestalt([[[hx-1.9,hy-.6],[hx+1.9,hy-.6],[hx+2.1,hy+1.6],[hx,hy+2.8],[hx-2.1,hy+1.6]]],A.haut[dun?1:2],{schatten:0});
 G(s,`${x+n},${y+m} ${x-dx/l*1.6},${y-dy/l*1.6} ${x-n},${y-m} ${hx-n},${hy-m} ${hx+n},${hy+m}`,T[dun?1:2],[[`${x+.7},${y-3} ${x+6},${y} ${hx+6},${hy+3} ${hx+.7},${hy+3}`,T[dun?0:1]]]);}
function rumpf(s,A,d){const T=A.hemd,I=A.innen,k=A.kleid,lang=['kittel','rock','gewand','mantel'].includes(k)||k==='schuerze'&&A.lang,kurz=k==='schuerze'&&!lang,u=lang?47:42.4;
 const f=d<2?`22,28.6 34,28.6 36.6,31.4 35.6,37 ${lang?'38.2':'36.2'},${u} 28,${u+(lang?1:.6)} ${lang?'17.8':'19.8'},${u} 20.4,37 19.4,31.4`:`24,28.6 31.6,28.6 33.8,32 33.4,38 ${lang?'35.6':'33.6'},${u} 28,${u+.6} ${lang?'20.6':'22.4'},${u} 22.8,37 22,32`;
 const r=d<2?33:30.6;const F=[[`${r},26 40,26 40,50 ${r+.6},50 ${r},38`,T[1]],[`20,28 24,28 21.8,32 21.6,38 18,38`,T[3]]];
 if(k==='rock'||k==='kittel'||k==='gewand')F.push([`16,${u-1.6} 40,${u-1.6} 40,50 16,50`,T[1]]);
 G(s,f,T[2],F);
 const h=(t,c)=>s.gestalt(t,c,{ohne:1,schatten:0});s.x.save();s.pfad([f]);s.x.clip();
 if(d===0){
  if(k==='jacke'){h('25.4,28 30.6,28 30.8,42.6 25.2,42.6',I[2]);h('29.4,28 30.8,28 30.8,42.6 29.4,42.6',I[1]);h('24,28 25.6,28 26,33 24.6,43 23.8,43 24.6,33',T[0]);h('30.4,28 32,28 31.4,33 32.2,43 31.4,43 30,33',T[0]);h('20,40.6 25,40.6 25,42 20,42',T[1]);h('31.4,40.6 36.4,40.6 36.4,42 31.4,42',T[0]);}
  if(kurz){h('24,31 32,31 32.6,35 34.4,41 34,44 22,44 21.6,41 23.4,35',I[2]);h('31,31 32,31 32.6,35 34.4,41 34,44 31.6,44 31,36',I[1]);h('23,35.4 33,35.4 33.2,37 22.8,37',I[0]);h('26,39 30.4,39 30.4,41.4 26,41.4',I[1]);}
  if(k==='schuerze'&&lang){h('24,31 32,31 32.6,35 35.6,45.6 20.4,45.6 23.4,35',I[2]);h('31,31 32,31 32.6,35 35.6,45.6 33,45.6 31,36',I[1]);h('23,35.4 33,35.4 33.2,37 22.8,37',I[0]);h('26,39.4 30.4,39.4 30.4,42.4 26,42.4',I[1]);}
  if(k==='kittel'){h('25,28 31,28 28,34',I[2]);h('27.4,33.4 28.6,33.4 28.6,47 27.4,47',T[0]);h('30.4,34.6 34,34.6 34,38 30.4,38',T[1]);h('31.6,30.4 33.2,30.4 33.2,33.4 31.6,33.4',I[1]);}
  if(k==='latz'){const H=A.hose;h('23.4,33.4 32.6,33.4 36.2,38 36.2,43 19.8,43 19.8,38',H[2]);h('31.4,33.4 32.6,33.4 36.2,38 36.2,43 32,43',H[1]);h('23.4,28 25.2,28 25.2,34 23.4,34',H[2]);h('30.8,28 32.6,28 32.6,34 30.8,34',H[1]);h('26,36 30,36 30,39 26,39',H[1]);s.oval(24.3,34.2,.8,.8,0,'#f4d46a');s.oval(31.7,34.2,.8,.8,0,'#f4d46a');}
  if(k==='rock'){h('24.4,28 31.6,28 28,32.4',I[2]);h('20.6,36.4 35.4,36.4 35.4,38.6 20.6,38.6',I[1]);h('27,36.4 29,36.4 29,38.6 27,38.6',I[3]);h('23.6,40 24.8,40 23,47 21.6,47',T[1]);h('31.4,40 32.4,40 34,47 32.6,47',T[0]);}
  if(k==='gewand'){h('22,28 26,28 36,40 36,44.6 33,41',I[2]);h('30,34 36,40 36,44.6 32,39.6',I[1]);h('20.4,37 35.6,37 35.6,38.8 20.4,38.8',T[0]);h('26,37 29,37 29.4,45 26.6,45',I[2]);}
  if(k==='mantel'){h('25.8,28 30.2,28 30.2,47 25.8,47',I[2]);h('29.2,28 30.2,28 30.2,47 29.2,47',I[1]);h('22.6,28 26,28 27,34 25,37 25,47 24,47 24,35',T[0]);h('30,28 33.4,28 32,35 32,47 31,47 31,37 29,34',T[0]);h('20,41 23.4,41 23.4,42.2 20,42.2',T[0]);h('32.6,41 36,41 36,42.2 32.6,42.2',T[0]);s.oval(23,37.4,.7,.7,0,T[3]);s.oval(23,33.6,.7,.7,0,T[3]);}
  if(k==='uniform'){h('25,27.6 31,27.6 31,30 25,30',T[0]);h('19.6,38.6 36.4,38.6 36.4,40.4 19.6,40.4','#3c2c30');h('27,38.6 29,38.6 29,40.4 27,40.4','#f4d46a');for(const y of[32,34.4,36.8])for(const q of[25.6,30.6])s.oval(q,y,.75,.75,0,'#f4d46a');h('20,29.6 23,29.6 23,31 20,31','#f4d46a');h('33,29.6 36,29.6 36,31 33,31','#d8a040');}
  if(k==='weste'){h('24.4,28 31.6,28 28,35',I[2]);h('27.5,35 28.5,35 28.5,43 27.5,43',T[0]);for(const y of[36.6,39.6])s.oval(26.4,y,.7,.7,0,'#f4d46a');h('31.4,37 34,37 34,38.2 31.4,38.2',T[0]);h('20,41 36,41 36,43 20,43',T[1]);}
  if(k==='anzug'){h('25,28 31,28 28,36.6',I[2]);h('27.2,29 28.8,29 29.2,35 28,36.4 26.8,35','#c84a4a');h('23.4,28 25.2,28 28,36.6 28,38 25,34',T[3]);h('32.6,28 30.8,28 28,36.6 28,38 31,34',T[1]);h('27.6,38 28.4,38 28.4,43 27.6,43',T[0]);s.oval(26.6,39.4,.7,.7,0,T[3]);h('31.6,33 34,32.6 34,34 31.6,34.4',I[2]);}
  if(k==='streifen'){for(const y of[31.6,35.4,39.2]){h(`18,${y} 38,${y} 38,${y+1.8} 18,${y+1.8}`,I[2]);h(`33,${y} 38,${y} 38,${y+1.8} 33,${y+1.8}`,I[1]);}}
  if(k==='hemd'){h('25,28 31,28 28,33',A.haut[2]);h('24,28 26,28 28,33 26,33.6',T[3]);h('30,28 32,28 30,33.6 28,33',T[1]);for(const[x,y]of[[23,35],[31,36],[26,39],[33,40]])s.oval(x,y,1.1,1.1,0,I[2]);}
  if(k==='pulli'){h('24,28 32,28 31,30.4 25,30.4',T[1]);h('19.6,40.4 36.4,40.4 36.4,43 19.6,43',T[1]);}
 }else if(d===1){
  if(k==='schuerze'){h('21,35.6 35,35.6 35,37.4 21,37.4',I[2]);h('26,36 28,38 24.6,44 23.6,43',I[2]);h('29.6,36 28.4,38 31,44 32.4,43',I[1]);}
  if(k==='latz'){const H=A.hose;h('19.6,36 36.4,36 36.4,43 19.6,43',H[2]);h('33,36 36.4,36 36.4,43 33,43',H[1]);h('23.6,28 25.4,28 29,37 26.6,37',H[2]);h('30.6,28 32.4,28 29.4,37 27,37',H[1]);}
  if(k==='jacke'||k==='pulli')h('19.6,40.6 36.4,40.6 36.4,43 19.6,43',T[1]);
  if(k==='rock')h('20.6,36.4 35.4,36.4 35.4,38.6 20.6,38.6',I[1]);
  if(k==='gewand'){h('34,28 30,28 20,40 20,44.6 23,41',I[2]);h('20.4,37 35.6,37 35.6,38.8 20.4,38.8',T[0]);}
  if(k==='mantel'){h('27.4,39 28.6,39 28.6,48 27.4,48',T[0]);h('23,36 33,36 33,37.4 23,37.4',T[0]);}
  if(k==='uniform')h('19.6,38.6 36.4,38.6 36.4,40.4 19.6,40.4','#3c2c30');
  if(k==='anzug')h('27.5,38 28.5,38 28.5,43 27.5,43',T[0]);
  if(k==='weste')h('24,37 32,37 32,38.4 24,38.4',T[0]);
  if(k==='streifen')for(const y of[31.6,35.4,39.2]){h(`18,${y} 38,${y} 38,${y+1.8} 18,${y+1.8}`,I[2]);h(`33,${y} 38,${y} 38,${y+1.8} 33,${y+1.8}`,I[1]);}
  if(k==='kittel')h('27.4,40 28.6,40 28.6,48 27.4,48',T[0]);
 }else{
  if(k==='jacke'){h('21,28 23,28 23,43 21,43',I[2]);h('22.6,28 23.8,28 24,43 22.8,43',T[0]);h('25,40.6 34,40.6 34,43 25,43',T[1]);}
  if(k==='schuerze'){h(kurz?'20,31 24.4,31 25.6,36 26.6,43.4 21,43.4':'20,31 24.4,31 25.6,36 27.4,46 19,46',I[2]);h('22,35.6 34,35.6 34,37 22,37',I[0]);}
  if(k==='kittel')h('22,28 25,28 23.4,33 22,33',I[2]);
  if(k==='latz'){const H=A.hose;h('20,34 27,34 34,37 34,43 20,43',H[2]);h('31,36 35,37 35,43 31,43',H[1]);h('26.4,28 28.4,28 27.6,35 25.6,35',H[1]);}
  if(k==='rock')h('21,36.4 35,36.4 35,38.6 21,38.6',I[1]);
  if(k==='gewand'){h('21,28 27,28 33,38 34,43 30,40',I[2]);h('21,37 35,37 35,38.8 21,38.8',T[0]);}
  if(k==='mantel'){h('20,28 23,28 22.6,47 20,47',I[2]);h('22.4,28 24.4,28 24,47 22.6,47',T[0]);h('29,41 33,41 33,42.2 29,42.2',T[0]);}
  if(k==='uniform'){h('21,38.6 35,38.6 35,40.4 21,40.4','#3c2c30');for(const y of[32,34.4,36.8])s.oval(23.8,y,.75,.75,0,'#f4d46a');}
  if(k==='weste'){h('21,28 24.4,28 23,34 21,34',I[2]);h('21,41 34,41 34,43 21,43',T[1]);}
  if(k==='anzug'){h('21,28 24.4,28 23,35 21,35',I[2]);h('21.4,30 22.8,30 22.6,35 21.4,35','#c84a4a');h('24,28 25.4,28 23.8,37 22.8,36',T[3]);}
  if(k==='streifen')for(const y of[31.6,35.4,39.2])h(`20,${y} 36,${y} 36,${y+1.8} 20,${y+1.8}`,I[2]);
  if(k==='pulli')h('20,40.4 35,40.4 35,43 20,43',T[1]);
 }s.x.restore();}
function ruck(s,A,d){if(!A.ruck)return;const R=A.ruck;
 if(d===1){G(s,'21.4,29.6 34.6,29.6 36,33 35.4,41 33,42.6 23,42.6 20.6,41 20,33',R[2],[['32,28 38,28 38,44 32.6,44',R[1]],['21,30 26,30 23,35 21,35',R[3]],['19,35.4 37,35.4 37,36.6 19,36.6',R[0]]]);G(s,'24.4,37.6 31.6,37.6 31.6,41 24.4,41',R[1]);s.oval(28,36.6,1,1,0,'#f4d46a');}
 else if(d===0){for(const t of['21.6,28.4 23.8,28.4 23.4,37 21.4,37','32.2,28.4 34.4,28.4 34.6,37 32.6,37'])s.gestalt(t,R[1],{ohne:1,schatten:0});}
 else{G(s,'31.4,29.6 36,30.4 38.2,34 37.6,40 35,41.8 31.4,41.4',R[2],[['30,37 40,37 40,44 30,44',R[1]]]);s.gestalt('26,28.6 28,28.4 29.6,33 28.4,37.6 26.8,37',R[1],{ohne:1,schatten:0});}}
// ---------- Kopf und Haar ----------
function haarHinten(s,A,d){const H=A.haar,f=A.frisur,dun=(t)=>G(s,t,H[1],[['32,0 48,0 48,50 33,50',H[0]]]);
 if(d===0){if(f==='lang')dun('16.4,14 39.6,14 41.4,26 40.6,38 36,40 20,40 15.4,38 14.6,26');if(f==='bob')dun('16,14 40,14 41,24 39.4,30.6 34,31 22,31 16.6,30.6 15,24');if(f==='zopf')dun('34,8 42,12 44.6,22 42,33! 38,28 36,18');if(f==='dutt'&&!A.hut)G(s,'22.6,4.6 28,1 33.4,4.6 33,9 23,9',H[2],[['30,0 36,0 36,10 30,10',H[1]]]);if(f==='zoepfe'){dun('17,18 14,24 12.6,33 14.6,37.4! 18,34 19,24');dun(M('17,18 14,24 12.6,33 14.6,37.4! 18,34 19,24'));}}
 if(d>1){if(f==='lang')dun('27,10 40,14 42,26 40.6,38 36,40 30,38 29,26');if(f==='bob')dun('27,12 39.6,14 40.6,25 38.6,31 30,31');if(f==='zopf')dun('37,10 44,14 47,23 45,34! 41,29 38,20');if(f==='dutt'&&!A.hut)G(s,'36,5 41,4 44,8 42,12.4 37,12',H[2],[['39,8 46,8 44,14 37,14',H[1]]]);if(f==='zoepfe')dun('32,20 36,22 38,30 35.6,37.4! 32,33 31,26');}
}
function kopf(s,A,d){const K=A.haut,H=A.haar,f=A.frisur,hut=A.hutform;
 if(d===0){
  for(const x of[16.6,39.4])s.gestalt([[[x-1.8,19],[x,17.4],[x+1.8,19],[x+1.4,22.4],[x,23.6],[x-1.4,22.4]]],K[x<28?2:1],{schatten:0});
  G(s,'17.4,16 20,9 28,7 36,9 38.6,16 38,22.4 34.6,27 28,29 21.4,27 18,22.4',K[2],[['35.4,10 42,10 42,28 30,30.6 35,26 36.4,20',K[1]],['19,25.4 24,27.4 32,27.4 37,25.4 34,31 22,31',K[1]],['17,12 39,12 39,16.4 17,16.4',K[1]]]);
 }else if(d>1){
  G(s,'17.6,15 21,9 29,7 36,10 38,17 36.6,24 31,28.4 24.4,28.6 19.6,26 18.2,22.6 16.4,21.4 17.6,18.6',K[2],[['18,25.6 24,27 31,26.6 37,22 36,31 20,31',K[1]],['17,11 38,11 38,15.8 18,15.8',K[1]]]);
  s.gestalt('29.6,19 31.4,17.8 33,19.2 32.6,22.4 31,23.4 29.8,22',K[1],{schatten:0});
 }else G(s,'17.4,16 28,7 38.6,16 37,25 28,28.6 19,25',K[1]);
 const L=(x)=>[[x,H[3]]];
 if(f==='glatze'){if(d===1){G(s,'17.4,18 18.4,11.4 22.4,7.6 28,6.6 33.6,7.6 37.6,11.4 38.6,18 34,24 22,24',K[2],[['33,4 44,4 44,26 33,26 35,14',K[1]],['21,11 25,8.6 29,8.4 24,12',K[3]]]);G(s,'16.6,17 20,20 28,21 36,20 39.4,17 38.4,25 33,28 23,28 17.6,25',H[2],[['32,16 42,16 42,30 32,30',H[1]]]);}else if(d===0)for(const t of['16,16 18.6,14 18.8,20 17,22.6 15.4,20'])for(const q of[t,M(t)])G(s,q,H[2]);else G(s,'29,15 38.6,14 39,21 36,26 32,25 33.4,18.6 29,18',H[2],[['36,12 42,12 42,28 35,28',H[1]]]);return;}
 // Haarkappe je Blick
 if(d===1){const lang=f==='lang',b=lang?'41,28 40,38.6 34,40.4 28,39.6 22,40.4 16,38.6 15,28':f==='bob'?'40.4,26 38,30.8 28,31.4 18,30.8 15.6,26':'39,24 36,27.4! 33,26.6 30.6,28.8! 28,27 25,28.8! 23,26.6 20,27.4! 17,24';
  const st='15.8,18 14.6,12 11.6,9.6! 17,8.4 18,2.4! 23.6,5.4 29,.4! 32,4.8 38.6,3! 38.2,8.4 44,10.4! 41,14 40.4,18 ';
  G(s,(f==='stachel'?st:f==='locken'?'15,23 12.6,20 14,16.6 12.8,13 15.6,10.4 16.4,6.6 20.4,6 22.6,2.8 26.4,3.8 29.6,2 32.6,4.4 36.4,4 38,7.4 41.6,9 41.4,12.8 43.6,16 41.8,19.4 42,23 ':'15.6,17 17.6,9.6 22,5.6 28,4.4 34,5.6 38.4,9.6 40.4,17 ')+b,H[2],[['34,4 44,6 44,42 33.6,42 36.6,30 36.6,16',H[1]],[lang||f==='bob'?'16,33 40,33 40,42 16,42':'16,23 40,23 40,30 16,30',H[1]],['20,10 25,7 30,7 26,9.6 21.6,14.6',H[3]]]);
  if(lang||f==='bob'){const e=lang?39:30;for(const[a,b]of[[23,22],[28.4,28],[33.6,34.4]])s.gestalt(`${a-.6},${e-13} ${a+.6},${e-13} ${b+.6},${e+1} ${b-.6},${e+1}`,H[0],{ohne:1,schatten:0});}
  if(f==='dutt'&&!A.hut)G(s,'22.6,6 28,2 33.4,6 33,11.4 28,13 23,11.4',H[2],[['30,1 36,3 36,14 28,14 31,9',H[1]],['24.6,5.6 27.6,4 28,6',H[3]]]);
  if(f==='zopf')G(s,'25,12 31,12 33,22 31,33 28,37! 25,33 23,22',H[2],[['29.4,11 35,12 35,34 28,38',H[1]],['24,11.4 32,11.4 32,13.6 24,13.6',A.hemd[2]]]);
  if(f==='zoepfe')for(const t of['19,22 16,28 15,35 17.6,39! 21,34 22,25'])for(const q of[t,M(t)])G(s,q,H[2],[['20,22 24,22 22,40 18,40',H[1]]]);
  return;}
 if(d===0){let t,fl=[['34,3 44,5 44,30 36,24 35,12',H[1]],['20,9.6 24,6.8 30,6.6 26,8.6 22,12',H[3]]];
  if(f==='stachel')t='15.8,20 14.6,13 11.6,9.6! 17,8.4 18,2.4! 23.6,5.4 29,.4! 32,4.8 38.6,3! 38.2,8.4 44,10.4! 41,14 40.2,20 37.4,15 35,17.6! 32,13 29,18! 25.4,13.4 22,17.4! 19.4,14.4';
  else if(f==='locken')t='15,23 12.6,20 14,16.6 12.8,13 15.6,10.4 16.4,6.6 20.4,6 22.6,2.8 26.4,3.8 29.6,2 32.6,4.4 36.4,4 38,7.4 41.6,9 41.4,12.8 43.6,16 41.8,19.4 42,23 39.4,24.4 38,20 37,15.4 33.6,16 31,13.4 27.6,15.6 24,13.4 21.4,16.2 18.6,15.6 18,20 17,24';
  else if(f==='strubbel')t='15.6,21.4 14.8,13 18,6.6 24,3.8 31,3.6 37.6,6.4 41,12 40.4,21.4 38,15.4 35.6,18! 33.4,14 30.4,18.4! 27.6,14 23.4,17.8! 21.6,14 18.8,17';
  else if(f==='bob'||f==='lang')t='15.4,26 14.8,14 18,7 24,4.2 32,4.2 38,7 41.2,14 40.6,26 37.8,22 37.6,15.6 32,15.8 26,14.4 23,16.6 18.6,16.6 18.2,22';
  else if(f==='zopf')t='15.8,21 15.2,13 18.6,6.8 25,4.4 32,4.4 37.8,7 40.8,13 40.2,21 38,16.4 34,15.4 29.6,11.6 26,15 21.6,16.8 18.4,17.4';
  else if(f==='dutt'||f==='zoepfe')t='15.8,20.6 15.4,13 19,6.8 28,4.4 37,6.8 40.6,13 40.2,20.6 37.6,17 34.6,13.4 28,10.6 22,13.4 18.4,17';
  else t='16,19.4 15.6,12.4 19,6.6 28,4.4 37,6.6 40.4,12.4 40,19.4 38,14.6 33,13.4 27,15 22,13 18,14.8';
  G(s,t,H[2],fl);if(f==='zoepfe')s.gestalt('27.5,4 28.5,4 28.5,11 27.5,11',H[0],{ohne:1,schatten:0});
 }else{let t,fl=[['36,4 46,6 46,32 35,30 37,18',H[1]],['22,9.6 26,6.8 32,6.6 28,8.6 24,12',H[3]]];
  if(f==='stachel')t='16.6,16 13.6,11.4! 18,9.6 18.4,3.4! 24,5.4 29.6,.6! 32.4,5 39,3.4! 39,8.6 44.6,11! 41,15.4 43,20.6! 38.4,21 37.4,26 34,25.6 34.4,18.6 29.6,16 27,18.6! 24,14 20.6,17.4! 19,14';
  else if(f==='locken')t='17,17 15.4,13.6 17.6,10.4 17.6,7 21,6 23,3 27,3.4 30.4,2 33.4,4.4 37.4,4.6 39,8 42.4,10 42,14 44,17.6 42,21 41.6,25 38,27.6 34.6,26.4 34.6,20 30.6,18.4 29.6,15 26,16 23,13.4 20.4,16';
  else if(f==='strubbel')t='16.6,17.4 16,11 20,6 27,3.6 34,4.6 39.6,9 41.4,16 40.4,23 38,27! 36,25.4 34,27! 34.2,18.8 29.6,16.4 27.4,18.4! 24.4,14.2 21.4,17.8! 19.4,14.4';
  else if(f==='bob'||f==='lang')t='16.8,17 16.4,11.4 20,6.4 28,4.2 36,6 40.6,12 41.4,22 40,30 31,30 29,24 29.4,16.6 24,14.6 20,17';
  else if(f==='dutt'||f==='zopf'||f==='zoepfe')t='17.6,16.4 18,10.4 22,6 29,4.4 36.6,7 40,13 39.4,21 36.6,25 34,24 34,18 30,16 26,11.6 21,13';
  else t='17.4,15.6 17.8,10 22,5.8 29,4.4 36.4,6.6 39.8,12.4 39.6,20 37,25 34.4,24.4 34.4,18.4 30.4,17 29.6,14 23,13.6 19.6,13.6';
  G(s,t,H[2],fl);}
}
function hutDrauf(s,A,d){const U=A.hut,h=A.hutform;if(!U)return;const L0=U[2];const li=[['20,6 26,3 31,3.4 25,5.6 21,9.4',U[3]]];
 if(h==='kappe'){
  if(d===0){G(s,'15.4,12.6 16.6,6.4 21.4,2.2 28,1.2 34.6,2.2 39.4,6.4 40.6,12.6 34,11 28,10.6 22,11',U[2],[['34,0 44,0 44,16 35.4,14 36,8',U[1]],...li]);s.oval(28,7.2,3.2,3,0,'#f8d468');s.oval(28,7.2,1.9,1.8,0,U[2]);s.oval(28,7.2,.8,.8,0,'#f8d468');G(s,'17,12.4 22,10.4 28,9.8 34,10.4 39,12.4 38,15 33,14 28,13.6 23,14 18,15',U[1],[['17,11 28,9 39,11 39,12.4 28,11.4 17,12.6',U[2]]]);}
  else if(d===1){G(s,'15.2,15 16.4,7 21.4,2.2 28,1.2 34.6,2.2 39.6,7 40.8,15 34,16.4 22,16.4',U[2],[['34,0 44,0 44,20 34.6,18 36.4,9',U[1]],...li,['24,13.6 32,13.6 32,15 24,15',U[0]]]);s.oval(28,2,1.2,.9,0,U[3]);}
  else{G(s,'17,12.6 18.6,6.4 23.6,2.2 30,1.2 36,2.8 40.4,7.4 41.2,14 36,15 28,13 ',U[2],[['36,1 46,1 46,18 35.6,17 38,9',U[1]],['23,7 28,3.4 33,3.6 27,6 24,10',U[3]]]);G(s,'9.6,14.4 13,11.4 19,10.4 26,11.6 25.4,14 18,14.4 12,15.6',U[1],[['8,13.4 14,10.6 26,10.4 26,12.2 14,12.6',U[2]]]);}
 }else if(h==='krempe'||h==='stroh'){
  if(d<2){G(s,'10,14 14,10.8 22,9.6 34,9.6 42,10.8 46,14 41,16.4 34,15 28,14.6 22,15 15,16.4',U[1],[['10,13 14,10 28,9 42,10 46,13 40,14 28,12.6 16,14',U[2]]]);G(s,'18.4,12 19.4,5 23.6,2 28,2.8 32.4,2 36.6,5 37.6,12 28,13.4',U[2],[['33,0 42,0 42,16 33.6,16',U[1]],li[0],['18,9 28,10.6 38,9 38,11.6 28,13.2 18,11.6',U[0]]]);}
  else{G(s,'9.4,14.6 14,11.4 22,10 34,10 42,11 45.4,13.6 40,16 32,15 24,14.8 15,16',U[1],[['9,13.4 14,10.4 28,9.4 42,10 46,12.6 38,13.8 26,12.8 14,14.2',U[2]]]);G(s,'19.6,12 21,5 25,2.4 29.6,3 34,2 38,5 39,12 29,13.4',U[2],[['34,0 44,0 44,16 34.8,16',U[1]],['23,6 27,3.8 31,4.2 27,6 24.4,9.4',U[3]],['19,9 29,10.6 40,9 40,11.6 29,13.2 19,11.6',U[0]]]);}
 }
 const m=d===3?0:0,seite=d>1,B=(t,c,f)=>G(s,t,c,f);
 if(h==='haube'){
  const tupf=(q)=>{for(const[x,y]of q)s.gestalt([[[x-.7,y-.7],[x+.7,y-.7],[x+.7,y+.7],[x-.7,y+.7]]],hsl(L0)[2]>.75?A.hemd[2]:'#fff6e4',{ohne:1,schatten:0});};
  if(d===0)G(s,'17,18 18,12 28,8 38,12 39,18 36.4,16.4 32.6,15.4 28.4,12.6 24,16 20,16.6',A.haar[2],[['33,8 42,8 42,20 34,20',A.haar[1]]]);
  if(d===0)B('15,20 15,12 19,5.6 28,3 37,5.6 41,12 41,20 38.6,17.4 35,12.6 28,10.4 21,12.6 17.4,17.4',U[2],[['35,3 46,5 46,24 36,17 34,10',U[1]],...li,['17,17 21,12 28,9.8 35,12 39,17 39,15.4 35,10.6 28,8.4 21,10.6 17,15.4',U[3]]]);
  else if(d===1){B('15,17 17,8.6 22,4.4 28,3 34,4.4 39,8.6 41,17 39,24 33,26.6 28,29.4! 23,26.6 17,24',U[2],[['34,2 46,4 46,30 32,30 36.6,18',U[1]],...li]);tupf([[21,10],[27,8],[33,11],[24,15],[30,16],[36,17],[20,20]]);B('24.6,22 28,23.6 31.4,22 31.6,25.4 28,24.6 24.4,25.4',U[1]);}
  else{B('19.6,15 19,10 23,5 30,3 36.6,5.4 41,11 41.4,19 38.6,25.6 34.6,25 33.6,18 29,13 24,11.4',U[2],[['37,3 46,5 46,28 35,28 38.6,16',U[1]],['23,8 28,4.8 33,5 28,7 24,10.4',U[3]]]);tupf([[27,8],[33,8],[37,12],[32,13],[38,18]]);B('38,22 42,23.4 43.6,28 40,26.6 37.4,25.6',U[1]);}
  if(d===0)tupf([[19,10],[24.5,7],[30,6.6],[35.4,8.6],[38.6,14]]);
 }else if(h==='koch'){const x=seite?1:0;
  B(V('18.4,10 16,6.4 17.6,2 22.6,1.6 25.6,.4 30.4,.4 33.4,1.6 38.4,2 40,6.4 37.6,10',x,0),U[2],[['33,0 44,0 44,14 34,14 36,6',U[1]],['23,3 24.4,3 25,10 23.8,10',U[1]],['30.4,3 31.6,3 31,10 30,10',U[1]]]);
  B(V('17.6,9 28,7.8 38.4,9 38.8,13.4 28,12.2 17.2,13.4',x,0),U[2],[['33.6,6 44,6 44,16 34,16',U[1]],['16,12 28,10.8 40,12 40,14 28,12.6 16,14',U[0]]]);
 }else if(h==='schirm'){
  if(!seite){B('17.4,12 17,8 14.6,5.4 20,2.4 28,1.4 36,2.4 41.4,5.4 39,8 38.6,12 28,10.6',U[2],[['35,0 46,0 46,16 35,16 36.6,7',U[1]],...li,['16,8.6 28,6.8 40,8.6 40,13 28,11 16,13',U[0]]]);
   if(d===0){s.oval(28,6.4,2,2,0,'#f4d46a');s.oval(28.5,6.9,.9,.9,0,'#c88a30');B('18.6,12.4 23,10.8 28,10.4 33,10.8 37.4,12.4 34,15 28,15.4 22,15','#3a3038',[['18,11 28,9.6 38,11 38,12.2 28,11.6 18,12.6','#75687a']]);}}
  else{B('18.4,12.6 18,8.4 15,6.6 20,3 29,1.4 37,2.6 42,6 40,9 40,13.6 29,11.6',U[2],[['37,0 46,0 46,18 36,17 38,8',U[1]],['20,6 27,3.4 33,3.4 27,5.4 21,8',U[3]],['17,9 29,7.4 42,9 42,14 29,12 17,13.4',U[0]]]);B('11.4,14.6 14.6,12 20,11 25.4,12 22,14.4 16,15',"#3a3038",[['11,13 15,11 25,10.6 25,12 16,12.4','#75687a']]);s.oval(20.4,7,1.1,1.6,0,'#f4d46a');}
 }else if(h==='zylinder'){const x=seite?1:0;
  B(V('13,12.8 17,10.8 28,9.8 39,10.8 43,12.8 38,15 28,14.4 18,15',x,0),U[1],[[V('12,11.8 28,8.8 44,11.8 40,13 28,12 16,13',x,0),U[2]]]);
  B(V('19.4,11.4 18.6,1 28,.4 37.4,1 36.6,11.4 28,12.4',x,0),U[2],[[V('32.6,-1 42,-1 42,16 32.6,16',x,0),U[1]],[V('20.6,2 23,1.6 23.4,11 21.4,11',x,0),U[3]],[V('18,8 28,9 38,8 38,11.6 28,12.4 18,11.6',x,0),'#c84a4a']]);
 }else if(h==='pudel'){const x=seite?1:0;
  B(V('16.6,11 18,6 22.6,3 28,2.2 33.4,3 38,6 39.4,11 28,12',x,0),U[2],[[V('34,0 44,0 44,16 35,16',x,0),U[1]],[V('20,6 26,3 31,3.4 25,5.6 21,9.4',x,0),U[3]]]);
  B(V('15.6,10 28,8.4 40.4,10 40.8,14.4 28,13 15.2,14.4',x,0),'#f2ece0',[[V('34.6,6 44,6 44,18 35,18',x,0),'#cfc6d4'],...[19,23,27,31].map(q=>[V(`${q},8 ${q+1},8 ${q+1},16 ${q},16`,x,0),'#dcd4dc'])]);
  s.oval(28+x*2,2.6,3,2.5,0,'#f2ece0');s.oval(29+x*2,3.6,1.8,1.2,0,'#cfc6d4');
 }else if(h==='turban'){const x=seite?1:0;
  B(V('15.6,13 14.8,8 19,3 28,.8 37,3 41.2,8 40.4,13 34,11.6 28,11 22,11.6',x,0),U[2],[[V('36,0 46,0 46,18 35,16 38,8',x,0),U[1]],[V('19,5 25,2 30,2 24,4.6 20,8',x,0),U[3]],[V('15,10 24,4.4 36,2 37,3 26,6 16,12',x,0),U[1]],[V('20,12 30,7.6 41,7 41,8.2 31,9 23,12.4',x,0),U[1]]]);
  if(d===0){s.oval(28,8,1.9,2.2,0,'#f4d46a');s.oval(28,8,1,1.3,0,'#c83a5a');}else if(d===1)B('26,10 30,10 31,20 28,22 25.4,19',U[1]);else B('37,11 40.4,11 43,20 40,22 37.6,18',U[1]);
 }else if(h==='barett'){
  if(d===0)B('17.6,8.6 20,4.4 27,2 36,2 43.4,5.4 45,10.4 41.6,13.4 38,11.4 33,9 27,8 21.6,8.8',U[2],[['37,0 48,0 48,16 36,14 40,8',U[1]],['22,5.6 27,3.4 33,3.2 27,5 23,7.4',U[3]],['17,7.6 27,6.8 34,7.8 41,12 40,14 32,10 27,9 17,10',U[0]]]);
  else if(d===1)B('16.6,10 16,5.6 22,2.2 32,1.4 40,3.6 42.4,8.4 39,12 28,12.4 19,12',U[2],[['35,0 46,0 46,16 34,14 37,8',U[1]],...li]);
  else B('17.4,11.4 17,8 20,3.8 28,1.6 38,2.4 44,7 43.4,11.4 38,12.4 28,10.6',U[2],[['37,0 48,0 48,16 36,15 39,8',U[1]],['21,6 27,3.4 32,3.4 27,5.4 22,8.6',U[3]]]);
  s.oval(d===1?29:27,1.6,.9,1.1,0,U[1]);
 }else if(h==='helm'){const x=seite?1:0;
  B(V('16,13.4 16.6,7 21,2.8 28,1.4 35,2.8 39.4,7 40,13.4 28,11.8',x,0),U[2],[[V('34,0 44,0 44,18 35,16 36.4,8',x,0),U[1]],[V('20,6.4 26,3 31,3.4 25,5.6 21,9.4',x,0),U[3]],[V('15,11 28,9.6 41,11 41,14 28,12.4 15,14',x,0),U[0]]]);
  if(d===0){for(const q of[23.6,32.4]){s.gestalt([[[q-3.6,6.8],[q,4.8],[q+3.6,6.8],[q+3.4,10],[q,11.4],[q-3.4,10]]],'#8a6a4a',{schatten:0});s.oval(q,8.1,2.1,1.9,0,'#9ae0ec');s.oval(q-.7,7.4,.7,.6,0,'#ffffff');}}
  else if(seite){s.gestalt('18,6.6 21.6,5.2 24.4,7 24,10.4 20.6,11.2 18,9.8','#8a6a4a',{schatten:0});s.oval(20.6,8.2,1.5,1.7,0,'#9ae0ec');B('24.6,7.4 41,8.4 41,10 24.6,9.6','#5a4438');}
 }}
function schal(s,A,d){if(!A.schal)return;const C=A.schal;if(d>1){G(s,'22,27.4 28,29.4 34,27 34.6,30.4 28,32.6 22,31',C[2],[['29,26 38,26 38,34 28,34',C[1]]]);G(s,'33,29.6 38,31.4 41.6,36.6 37.6,36.6 33.6,33.4',C[1]);}
 else{G(s,'20.6,27 28,30 35.4,27 36,30.4 28,33.4 20,30.4',C[2],[['30,26 38,26 38,36 29.6,36',C[1]]]);if(d===0)G(s,'30.6,31.6 34.4,30.6 35.4,38 31.6,38.4',C[2],[['33.4,30 38,30 38,40 33.8,40',C[1]]]);else G(s,'24,31.6 28,32 27,40 22.6,39.4',C[1]);}}
// ---------- Gesicht: von Hand auf die Punkte gesetzt ----------
function gesicht(X,A,d,oy){const p=(x,y,c,w,h)=>{X.fillStyle=c;X.fillRect(x-4,y+oy,w||1,h||1);},N='#2a1e30',W='#fffaf4',K=A.haut,I=A.auge;
 if(d===0){for(const[x,q]of[[21,0],[32,1]]){p(x,18,N,3);const a=q?x:x+1;p(a,19,N,2,2);p(q?x+2:x,19,W,1,3);p(a,21,I,2,2);p(q?a:a,19,W);p(q?x+2:x,22,K[1]);}
  p(19,24,A.wange,2);p(35,24,A.wange,2);if(!A.bart){p(27,25,K[0],3);p(28,23,K[1]);}
  if(A.bart===2){const B=A.haar;p(25,24,B[2],7);p(24,25,B[2],3);p(30,25,B[1],3);p(23,26,B[1]);p(33,26,B[1]);p(27,26,K[0],3);}
  else if(A.bart){const B=A.haar;p(25,24,B[2],6);p(21,25,B[2],14,2);p(22,27,B[2],12);p(24,28,B[1],8);p(32,25,B[1],3,2);p(31,27,B[1],3);p(27,25,K[0],2);}
  if(A.brille){const C='#6a5648';for(const x of[20,31]){p(x,17,C,5);p(x,23,C,5);p(x-1,18,C,1,5);p(x+5,18,C,1,5);}p(26,19,C,4);}
 }else if(d===2){p(20,18,N,3);p(20,19,N,2,2);p(22,19,W,1,3);p(20,21,I,2,2);p(20,19,W);p(24,24,A.wange,2);if(!A.bart)p(19,25,K[0],2);
  if(A.bart===2){const B=A.haar;p(18,24,B[2],5);p(19,25,B[1],5);p(19,26,K[0],2);}
  else if(A.bart){const B=A.haar;p(18,24,B[2],6);p(18,25,B[2],12,2);p(20,27,B[2],10);p(22,28,B[1],6);p(27,25,B[1],3,3);p(19,25,K[0],2);}
  if(A.brille){const C='#6a5648';p(19,17,C,5);p(19,23,C,5);p(18,18,C,1,5);p(24,18,C,1,5);p(25,19,C,5);}}
}
const namen=new Map(),NEUCACHE=new Map();
function angaben(L,stil){const lg=!!L.lang,hash=[...JSON.stringify(L)].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7),T=(c)=>c?TON(c):null,lang=!!L.lang;
 const A=Object.assign({frisur:lang?['lang','bob','zopf','zoepfe','dutt'][hash%5]:['kurz','strubbel','stachel','kurz'][hash%4],kleid:(lang?['rock','kittel','schuerze','jacke']:['jacke','pulli','latz','jacke'])[(hash>>4)%4],hutform:(lang?['haube','stroh']:['krempe','schirm'])[(hash>>7)%2],innen:'#f2eadc'},stil);if(L.hut&&(A.frisur==='stachel'||A.frisur==='locken'&&!lang))A.frisur='strubbel';
 A.lang=lg;A.haut=HAUT(L.haut);A.haar=TON(L.haar);A.hemd=TON(L.hemd);A.hose=TON(L.hose);A.aermel=A.hemd;A.hut=T(L.hut);A.innen=TON(A.innen);if(A.kleid==='weste')A.aermel=A.innen;A.ruck=T(A.ruck);A.schal=T(A.schal);A.schuh=TON(A.schuh||'#6e4a34');A.auge=['#4f7fc0','#5a9a6a','#8a5a34','#6a5aa8'][(hash>>9)%4];{const[a,b,c]=hsl(L.haut),m=a<60&&b>.15;A.wange=m?hex(8,c<.62?b*.9:.62,c*(c<.62?.92:.86)):A.haut[1];};return A;}
function malen(L,stil,sofort){const A=angaben(L,stil),B=document.createElement('canvas');B.width=FIG_W*12;B.height=FIG_H;const X=B.getContext('2d');X.imageSmoothingEnabled=false;
 const bild=(d,fr)=>{const st=fr===0?0:fr===1?-1:1,hub=st?1:0,s=new Stift(56*6,1),x=s.x;s.lw=1;const grund=()=>x.setTransform(6,0,0,6,0,0);grund();if(A.klein){x.translate(28*.12,54*.12);x.scale(.88,.88);}
  beine(s,A,d,st);x.translate(0,hub);
  if(d===0)haarHinten(s,A,0);if(d>1&&A.ruck){}
  const br=A.breit?1.13:1;x.save();x.translate(28*(1-br),0);x.scale(br,1);
  if(d<2){const l=st<0?[19.6,32.4,17.6,37]:st>0?[19.6,32.4,18.2,39.6]:[19.6,32.4,17.6,39.4],r=st>0?[36.4,32.4,38.4,37]:st<0?[36.4,32.4,37.8,39.6]:[36.4,32.4,38.4,39.4];if(d===0){rumpf(s,A,d);ruck(s,A,d);}arm(s,A,...l,0);arm(s,A,...r,1);if(d===1){rumpf(s,A,d);ruck(s,A,d);}}
  else{arm(s,A,27,32.6,27+st*4.4,39.4-(st?.8:0),1);haarHinten(s,A,d);rumpf(s,A,d);ruck(s,A,d);arm(s,A,28.4,32.8,28.4-st*4.6,39.8-(st?.8:0),0);}
  x.restore();
  if(d===1){schal(s,A,d);kopf(s,A,d);}else{if(d>1)schal(s,A,d);if(d===0)schal(s,A,d);kopf(s,A,d);}
  if(A.bart===3&&d!==1)G(s,d===0?'21,25.6 28,27.4 35,25.6 34.4,31 31,36 28,39! 25,36 21.6,31':'18.4,25.6 24,27 30.6,25.4 30,31 26,36 22,38.6! 19.4,33',A.haar[2],[[d===0?'30,25 40,25 40,40 27.6,40 31.4,33':'26,25 36,25 34,40 21.6,40 25.6,33',A.haar[1]]]);
  hutDrauf(s,A,d);
  const b=s.pixeln(6),Y=b.getContext('2d');
  const F=document.createElement('canvas');F.width=FIG_W;F.height=FIG_H;const f=F.getContext('2d');f.drawImage(b,-4,0);if(A.klein)gesicht(f,A,d,hub+4);else gesicht(f,A,d,hub);
  X.drawImage(F,(d*3+fr)*FIG_W,0);if(d===2){X.save();X.translate((9+fr+1)*FIG_W,0);X.scale(-1,1);X.drawImage(F,0,0);X.restore();}};
 // Erst das Stehen in alle Richtungen. Die Schritte zeigen so lange das Stehen und werden einzeln nachgeliefert
 for(let d=0;d<3;d++){bild(d,0);if(!sofort)for(const fr of[1,2]){X.drawImage(B,d*3*FIG_W,0,FIG_W,FIG_H,(d*3+fr)*FIG_W,0,FIG_W,FIG_H);if(d===2)X.drawImage(B,9*FIG_W,0,FIG_W,FIG_H,(9+fr)*FIG_W,0,FIG_W,FIG_H);}}
 for(const fr of[1,2])for(let d=0;d<3;d++){const f=()=>{X.clearRect((d*3+fr)*FIG_W,0,FIG_W,FIG_H);if(d===2)X.clearRect((9+fr)*FIG_W,0,FIG_W,FIG_H);bild(d,fr);};if(sofort)f();else REST.push(f);}
 if(!sofort&&!laeuft){laeuft=true;setTimeout(rest,30);}
 return B;}
const REST=[];let laeuft=false;function rest(){const f=REST.shift();if(f)f();if(REST.length)setTimeout(rest,24);else laeuft=false;}
const altFigur=figurBild;
figurBild=function(look){if(!look||look.haus)return altFigur(look);let b=NEUCACHE.get(look);if(b)return b;if(!namen.size||!namen.has(look))for(const n in LOOK)namen.set(LOOK[n],n);
 const L=Object.assign({haut:'#f0c49a',haar:'#5a3c22',hemd:'#c85040',hose:'#3a4a78',hut:null,lang:false},look);b=malen(L,STIL[namen.get(look)],look===LOOK.spieler);NEUCACHE.set(look,b);return b;};
}
