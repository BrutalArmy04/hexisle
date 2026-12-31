/* Board engine. No DOM. Works in the page (window.Engine) and in Node.
   Terrain: W forest, L pasture, G fields, B hills, O mountains, D desert, Y gold, ~ sea, ? fog,
   K lake, H watering hole, S swamp, X castle (Barbarian Attack), Q quarry, C castle (commodity), A glassworks.
   A leading "=" marks a river hex: its terrain is printed on the river tile, so it never shuffles.
   Boards are pointy-top rows. The Seafarers rulebook prints flat-top columns; fromCols() turns them. */
(function (root) {
'use strict';
const DATA=root.CatanMaps||require('./maps.js'),XM=DATA.X;
const PROD = 'WLGBOY', RES = 'WLGBO';
const DIR = {E:[2,0], W:[-2,0], NE:[1,-1], NW:[-1,-1], SE:[1,1], SW:[-1,1]};
const DN = Object.keys(DIR);
const OPP = {E:'W',W:'E',NE:'SW',SW:'NE',NW:'SE',SE:'NW'};
const TURN = {N:'W',S:'E',NE:'NW',SE:'NE',NW:'SW',SW:'SE'}; // flat-top side -> pointy-top side
const SPIRAL = [5,2,6,3,8,10,9,12,11,4,8,10,9,4,5,6,3,11];

function rng(seed){let h=2166136261;for(const c of String(seed)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}
  return()=>{h=h+0x6D2B79F5|0;let t=Math.imul(h^h>>>15,1|h);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function shuffle(a,r){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const pick=(a,r)=>a[Math.floor(r()*a.length)];
const bag=s=>s.split(' ').flatMap(x=>Array(+x.slice(1)||1).fill(x[0]));

const key=(x,y)=>x+','+y;
function parseCell(s){const river=s[0]==='=';if(river)s=s.slice(1);
  return{t:s[0],n:s.length>1?s.slice(1).split('/').map(Number):[],river}}
function grid(rows){ // rows: array of strings
  const cells=[];rows.forEach((row,r)=>{const cs=row.trim().split(/\s+/),w=cs.length;
    cs.forEach((s,c)=>cells.push({...parseCell(s),r,c,x:2*c-(w-1),y:r}))});
  const at=new Map(cells.map(c=>[key(c.x,c.y),c]));
  return{cells,at,rc:(r,c)=>cells.find(q=>q.r===r&&q.c===c),nb:(c,d)=>at.get(key(c.x+DIR[d][0],c.y+DIR[d][1]))}}
const isSea=c=>!c||c.t==='~';
const isLand=c=>c&&c.t!=='~'&&c.t!=='?';
const neigh=(g,c)=>DN.map(d=>g.nb(c,d)).filter(Boolean);
function islands(g){const seen=new Set(),out=[];for(const c of g.cells){if(!isLand(c)||seen.has(c))continue;
  const q=[c],comp=[];seen.add(c);while(q.length){const a=q.pop();comp.push(a);for(const b of neigh(g,a))if(isLand(b)&&!seen.has(b)){seen.add(b);q.push(b)}}out.push(comp)}
  return out.sort((a,b)=>b.length-a.length)}
// a side of a hex is written {c, d}; its two corners get ids shared with the neighbours
const CORNERS={NE:[0,1],E:[1,2],SE:[2,3],SW:[3,4],W:[4,5],NW:[5,0]}; // 0 top, clockwise
const CPOS=[[0,-2],[1,-1],[1,1],[0,2],[-1,1],[-1,-1]];
const corner=(c,i)=>(c.x+CPOS[i][0])+','+(c.y*3+CPOS[i][1]);
const ends=e=>CORNERS[e.d].map(i=>corner(e.c,i));
function coast(g,only){const out=[];for(const c of g.cells)if(isLand(c)&&(!only||only(c)))for(const d of DN)if(isSea(g.nb(c,d)))out.push({c,d});return out}

/* ---------- Seafarers layouts, 3 and 4 players (rulebook pp. 9-29) ---------- */
const H=(s)=>s.trim().split(/\s+/).map(q=>{const[p,d,t]=q.split(':'),c=+p[0],i=+p.slice(1);return{r:7-c,c:i,d:TURN[d],t:t||null}});
const cols=(...a)=>a.reverse();
const SEA={
 heading3:{rows:cols('G6 W5 ~ B10','G11 O3 B11 ~ O8','B8 L10 L9 W8 ~ ~','L2 O5 W10 ~ Y4','~ G4 L6 ~ G3 ~','~ ~ ~ L4 O9','B12 Y5 ~ ~'),
  harb:H('10:N:B 11:NW:W 11:S:? 30:NW:? 30:NE:O 51:N:G 52:S:? 33:SE:L'),pirate:[4,5]},
 heading4:{rows:cols('G8 W2 O10 ~ G6','O3 L4 B9 L8 ~ B3','B6 W10 D G11 W5 ~ ~','G12 B11 G3 L9 ~ Y10','~ L5 W6 O4 ~ W9 ~','~ ~ ~ ~ B5 O2','O8 L11 ~ Y4 ~'),
  harb:H('20:N 40:N 10:NW 51:NE 11:SW 52:SE 23:SW 43:SE 34:S'),pirate:[4,6]},
 four3:{rows:cols('L12 ~ ~ ~','W5 L9 ~ O2 G5','G11 O8 W3 ~ B10 B6','~ ~ ~ ~ ~','L6 O10 ~ W8 B11 ~','O4 W9 ~ G9 B5','~ ~ G4 L3'),
  harb:H('30:NW:? 30:SE:W 50:NE:? 21:SW:L 61:SW:O 23:NE:? 54:NW:B 35:SW:G 64:SE:?'),pirate:[4,2]},
 four4:{rows:cols('L10 G11 ~ G4','G6 O4 B2 ~ O8','B4 L9 ~ ~ W9 L11','~ ~ W6 ~ ~','G5 W3 ~ B5 O10 ~','B10 ~ O3 G12 L5','L8 ~ W9 W11'),
  harb:H('10:N:L 30:NW:B 50:SW:? 60:N:G 21:SE:? 42:NE:? 35:NE:O 35:SW:? 64:SW:W'),pirate:[4,5]},
 fog3:{rows:cols('~ L12 ~ ? ?','~ O8 G10 ~ ? ?','~ B11 W9 ~ ? ~ ~','W6 L5 ~ ? ~ O4','~ ~ ~ ? ~ L8 L9','? ? ? ~ W5 G3','? ? ~ B6 W11'),
  harb:H('11:N:? 31:NW:W 40:NW:O 22:SW:B 73:SE:? 74:S:L 56:SE:G 45:S:?'),pirate:[4,-1],
  stack:['~2 Y2 G2 B2 O2 L1 W1',[3,3,4,5,6,8,9,10,11,12]]},
 fog4:{rows:cols('L2 W5 ~ ? ?','B9 L8 ~ ? ? ~','G6 W4 ~ ? ? ~ W5','O3 ~ ? ? ~ G11','~ ~ ? ~ ~ L10 O8','? ? ~ L9 W6 B12','? ~ B4 G10 O3'),
  harb:H('10:N:? 10:SW:? 30:NW:O 40:N:W 72:SE:L 74:NE:G 74:S:? 56:SE:B 36:SE:?'),pirate:[4,-1],
  stack:['~2 Y2 G2 B2 O2 L1 W1',[3,4,5,6,8,9,10,11,11,12]]},
 desert3:{rows:cols('L8 L4 ~ O5','O10 G9 W8 ~ G9','W11 B6 G2 B9 ~ ~','~ O3 W10 ~ Y5','G6 D B5 L6 ~ ~','W3 D W4 ~ L12','Y4 D ~ O8'),
  harb:H('10:N:O 10:SW:B 30:NW:L 31:NE:G 11:S:? 33:SW:? 33:SE:? 62:SE:W'),pirate:[4,5],
  foreign:['13','24','35','44','55','64','73','50','60','70']},
 desert4:{rows:cols('~ W9 ~ O6 G12','L3 L11 O4 ~ ~ ~','B12 B6 G5 W8 ~ Y5 L3','~ W10 B11 L9 ~ ~','G8 D O8 G10 W4 ~ B2','O11 D B3 L6 ~ G4','Y10 D W5 ~ O9'),
  harb:H('20:N:G 20:SW:O 41:N:L 11:NW:? 11:S:W 33:SW:? 54:SW:? 54:SE:? 72:S:B'),pirate:[4,6],
  foreign:['13','14','25','35','36','45','56','65','74','50','60','70']},
 tribe:{rows:cols('D B ~ B D Y','~ ~ ~ ~ ~ ~ ~','W11 G9 O3 L8 B10 G3 ~ W','L10 B8 L4 G12 W5 L2 ~','G6 W9 O11 B5 W6 O4 ~ L','~ ~ ~ ~ ~ ~ ~','Y O ~ D O G'),
  harb:H('10:NW 13:SW 37:SW 57:SE 70:NE 73:NE'),pirate:[7,2],
  marks:[...H('10:SW 13:NW 15:SW 37:S 57:S 70:SE 73:SE 75:SE').map(m=>({...m,k:'vp'})),...H('10:N 15:S 70:N 75:S').map(m=>({...m,k:'card'}))],
  mild:['35','45','55']},
 cloth:{rows:cols('L10 W6 O5 G10 B8','B9 G2 ~ ~ L11 O4','~ ~ ~ Y ~ ~ O2','~ D ~ ~ D ~','G12 ~ ~ Y ~ ~ ~','G3 W12 ~ ~ W3 O9','W4 L6 B5 L11 G8'),
  harb:H('20:N 60:N 11:NW 70:SE 13:SW 73:NE 25:SW 36:S 65:S'),pirate:[4,6],
  villages:[['41',9,10],['33',3,6],['53',8,11],['44',5,4]]},
 pirates:{rows:cols('Y3 O6 ~ ~ G10 B4','B ~ ~ L ~ O5 W2','G10 ~ ~ D ~ L11 W8 L9','~ O8 ~ ~ G6 B9 L12','G4 ~ ~ D ~ W3 L8 W5','B ~ ~ D ~ O9 W10','Y11 O6 ~ ~ G4 B5'),
  harb:H('14:SW 26:SW 37:SW 46:S 66:S 75:S 74:NE 75:NE'),pirate:[1,3],
  forts:[['10','W','orange'],['20','E','blue'],['60','W','white'],['70','E','red']],
  starts:[['14','E','orange'],['44','W','blue'],['44','E','white'],['74','W','red']]},
 wonders:{rows:cols('O5 ~ L11 L2 ~ G5','~ W3 ~ W8 G9 ~ W4','B8 L9 ~ ~ B10 ~ ~ Y6','O3 G4 O6 L5 B4 D ~','O12 G6 B11 G10 L3 W9 D ~','~ ~ ~ W11 ~ D ~','Y8 B2 ~ O10 ~ ~'),
  harb:H('21:N 40:N 51:NE 41:SW 53:NE 12:SW 24:SW 24:SE 54:SE'),
  mild68:['44','55'],
  squares:[['21','SW','strait'],['12','NE','strait'],['44','SW','waste'],['44','SE','waste'],['55','SW','waste'],['55','SE','waste'],['55','E','waste']]}
};
/* ---------- Printed boards from the 2025 combination sheets (already pointy-top) ---------- */
const SHEET={
 heading3:{
  R:[{rows:['B12 Y5 ~ ~','~ ~ ~ L4 O9','~ G6 =O2/12 ~ G3 ~','=O5 L4 =B6 ~ Y4','W8 =B3 L9 S ~ ~','G11 =L8 B10 ~ O8','G10 S ~ B10'],
     rivers:[[[2,2],[3,2],[4,3]],[[3,0],[4,1],[5,1],[6,1]]]}],
  M:[{rows:['B2/12 Y5 ~ ~','~ ~ ~ L4 O9','~ G4 L6 ~ G3 ~','L9 O5 W10 ~ Y4','B8 L10 H W8 ~ ~','G11 O3 B11 ~ O8','G6 W5 ~ B10']}],
  T:[{rows:['O8 L4 ~ ~ ~','~ ~ ~ ~ B5 O2/12','~ L5 W6 Q ~ W9 ~','G4 B11 D L9 ~ Y10','C W10 D O4 W5 ~ ~','O3 D B9 L8 ~ B3','H G8 A ~ G6'],stampHarb:1}],
  B:[{rows:['B12 Y5 ~ ~','~ ~ ~ L4 O9','~ B8 B10 ~ G3 ~','W3 W4 W11 ~ Y4','L9 L5 G9 L5 ~ ~','G4 O10 G2/12 ~ O8','X O6 ~ B10'],inner:['31','41','42','51']}]},
 heading4:{
  R:[{rows:['O8 L11 ~ Y4 ~','~ ~ ~ ~ B5 O2','~ L5 W8 O4 ~ W9 ~','S =L10 =B3 =O11 ~ Y10','B6 W9 G11 G6 W2/12 ~ ~','S =B4 =O5 L9 ~ B3','G3 W8 G10 ~ G6'],
     rivers:[[[3,3],[3,2],[3,1],[3,0]],[[5,2],[5,1],[5,0]]]}]},
 four3:{M:[{rows:SEA.four3.rows.map((r,i)=>i===3?'~ ~ H ~ ~':r)}]},
 four4:{M:[{rows:['L8 ~ W9 B3','B10 ~ O3 G12 L5','G5 W3 ~ ~ B10 W6','~ ~ H ~ ~','B4 L9 ~ ~ W9 L11','G6 O4 B2 ~ O8','L10 G11 ~ G4']}]},
 fog3:{R:[{rows:['? ? ~ G8 =O11','? ? ? ~ W5 =B3/12','~ ~ ~ ? ~ L6 S','=O6 G5 ~ ? ~ W4','~ =B2/11 W9 ~ ? ~ ~','~ =L8 G10 ~ ? ?','~ S ~ ? ?'],
   rivers:[[[0,4],[1,5],[2,6]],[[3,0],[4,1],[5,1],[6,1]]]}]},
 fog4:{R:[{rows:['? ~ B4 =O10 O11','? ? ~ L9 =B8 W2/12','~ ~ ? ~ ~ =L10 G6','W3 ~ ? ? ~ S','G8 =O4 ~ ? ? ~ W5','W9 =B6 ~ ? ? ~','L5 S ~ ? ?'],
   rivers:[[[0,3],[1,4],[2,5],[3,5]],[[4,1],[5,1],[6,1]]]}]},
 desert3:{
  R:[{rows:['Y4 S ~ O8','W3 D =B4 ~ L12','G6 S W5 =O6 ~ ~','~ =L3 W10 ~ Y5','W11 B6 =B2 B9 ~ ~','W10 G9 =O8 ~ G9','L8 L4 ~ O5'],rivers:[[[2,3],[1,2],[0,1]],[[5,2],[4,2],[3,1],[2,1]]]},
     {rows:['=O4 D ~ O8','=B3 D S ~ L12','S D =L5 G6 ~ ~','~ =B3 W10 ~ Y5','W11 =O6 W2/12 B9 ~ ~','O10 G9 B8 ~ G9','L8 L4 ~ O5'],rivers:[[[0,0],[1,0],[2,0]],[[4,1],[3,1],[2,2],[1,2]]]}],
  T:[{rows:['Y4 D ~ O8','Q D W4 ~ L12','G6 D B5 L6 ~ Y5','~ O3 W10 A ~','W11 B6 G2 B9 ~ G9','C G9 W8 ~ ~','L8 L4 ~ O5'],foreign:['00','20','03','14','25','45','63']}],
  B:[{rows:['Y4 D ~ O8','W3 D W12 ~ L12','G6 D B8 L9 ~ ~','~ O4 W3 ~ Y5','X B6 G11 B8 ~ ~','O2 G9 W10 ~ G9','L5 L11 ~ O5']}]},
 desert4:{
  R:[{rows:['Y10 S W5 ~ O9','O11 D =B3 L6 ~ G4','G8 S B8 =O10 W4 ~ B2','~ =L10 G11 L9 ~ ~','G12 B6 =B5 W8 ~ Y5 L3','W3 L11 =O4 ~ ~ ~','~ W9 ~ O6 G12'],rivers:[[[2,3],[1,2],[0,1]],[[5,2],[4,2],[3,1],[2,1]]]},
     {rows:['=O10 D W5 ~ O9','=B11 D B3 S ~ G4','S D O8 =L10 W4 ~ B2','~ W10 =B11 G9 ~ ~','G2/12 B6 =O5 W8 ~ Y5 L3','L3 L11 G4 ~ ~ ~','~ W9 ~ O6 G12'],rivers:[[[0,0],[1,0],[2,0]],[[4,2],[3,2],[2,3],[1,3]]]}],
  T:[{rows:['Y10 D W5 ~ O9','Q D B3 L6 ~ G4','G8 D O8 G10 W4 ~ B2','~ W10 B11 A ~ ~','B12 B6 G5 W8 ~ Y5 L3','C L11 O4 ~ ~ ~','~ W9 ~ O6 G12']}],
  B:[{rows:['Y10 D W9 ~ O9','O11 D B6 L4 ~ G4','G8 D O11 G10 W12 ~ B2','~ X B5 L9 ~ ~','B2 B6 G4 W3 ~ Y5 L3','L5 L11 O8 ~ ~ ~','~ W10 ~ O6 G12']}]},
 tribe:{
  R:[{rows:['Y O ~ D O G','~ ~ ~ ~ ~ ~ ~','G6 W9 L2/11 =O5 =B8 S ~ L','L10 W8 G4 G11/12 W5 W4 ~','S =L9 =B3 =O6 B10 O3 ~ W','~ ~ ~ ~ ~ ~ ~','D B ~ B D Y'],rivers:[[[2,3],[2,4],[2,5]],[[4,3],[4,2],[4,1],[4,0]]],weak2:1}],
  B:[{rows:['Y O ~ D O G','~ ~ ~ ~ ~ ~ ~','L9 W8 O10 B3 W4 O2 ~ L','X B4 L8 G5 W6 D ~','W12 G6 O5 L2 B11 G12 ~ W','~ ~ ~ ~ ~ ~ ~','D B ~ B D Y']}]},
 pirates:{B:[{rows:['Y11 O6 ~ ~ G10 B4','B ~ ~ D ~ O5 W9','G4 ~ ~ D ~ L2/12 L8 W5','~ O8 ~ ~ G6 B9 X','G10 ~ ~ D ~ L11 W5 L9','B ~ ~ L ~ O8 W4','Y3 O6 ~ ~ G3 B10'].map((r,i)=>i===4?'G10 ~ ~ D ~ L11 W5 L9':r),noBarb:1}]},
 wonders:{B:[{rows:['Y8 B2 ~ O10 ~ ~','~ ~ ~ W11 ~ D ~','O11 G6 B10 O6 L3 W9 D ~','O3 G4 X L5 B4 D ~','B8 L9 ~ ~ B10 ~ ~ Y6','~ W3 ~ W8 G9 ~ W4','O5 ~ L11 L2/12 ~ G5'],noBarb:1,desertBarb:12}]}
};
const flatId=(s,n=7)=>[n-+s[0],+s.slice(1)];
SEA.pirates.lands=[['11','SW','orange'],['41','W','blue'],['41','E','white'],['71','SE','red']];
const tri=s=>s.split(' ').map(q=>q.split(':'));
for(const k in DATA.SEA56){const d=DATA.SEA56[k];SEA[k]={...d,rows:cols(...d.cols),harb:H(d.harb),foreign:d.foreign&&d.foreign.split(' '),mild:d.mild&&d.mild.split(' '),mild68:d.mild68&&d.mild68.split(' ')};
  for(const f of['forts','lands','starts','squares'])if(d[f])SEA[k][f]=tri(d[f]);
  if(d.vp)SEA[k].marks=[...H(d.vp).map(m=>({...m,k:'vp'})),...H(d.card).map(m=>({...m,k:'card'}))]}
const seaId=(m,p)=>p==='5-6'?m+'56':MAPS[m].players.includes('3')?m+p:m;
/* 5-6 player island: harbours and fishing notches as printed on the frame */
const spots=s=>s.split(' ').map(q=>{const[p,d,t]=q.split(':');return{r:+p[0],c:+p.slice(1),d,t:t||null}});
const HARB56=spots('01:NW 02:NE 00:W 20:NW 30:W 50:W 13:E 44:E 62:E 60:SW 61:SE'),HARB56T=spots('01:NW 03:NE 10:NW 20:NW 30:W 50:W 60:SW 62:SE 63:E 45:E 14:E');
const VEES56=['01:NE 02:NW','02:E 13:NE','24:E 35:NE','20:W 30:NW','30:SW 40:W','53:E 44:SE','60:W 50:SW','60:SE 61:SW'].map(spots);
const W56=[3,4,5,6,5,4,3],DISC56=[2,2,3,3,3,4,4,4,5,5,5,6,6,6,8,8,8,9,9,9,10,10,10,11,11,11,12,12];
function deal(rows,pool,r){const p=shuffle(bag(pool),r);const o=rows.map(q=>q.split(' ').map(c=>c[0]==='P'?p.pop()+c.slice(1):c).join(' '));if(p.length)throw Error('left over '+p);return o}
function island56(tb,r){const P=W56.map(w=>Array(w).fill('P')),o={harb:HARB56,rivers:[],barb:[],fixNum:false};
  let pool='W6 L6 G6 B5 O5 D2';const put=(k,v)=>{P[+k[0]][+k[1]]=v};
  if(tb==='F'){const inn=[];P.forEach((q,y)=>q.forEach((_,c)=>{if(y>0&&y<6&&c>0&&c<q.length-1)inn.push(''+y+c)}));const[a,b]=shuffle(inn,r);put(a,'K');put(b,'K');pool='W6 L6 G6 B5 O5';o.lake2=b}
  if(tb==='R'){pool='W6 L3 G6 B3 O2';o.rivers=[[[2,1],[1,1],[0,1]],[[3,1],[4,1],[5,1],[6,1]],[[3,3],[3,4],[3,5]]];[['=O','=B','S'],['=O','=B','=L','S'],['=O','=L','=L']].forEach((t,i)=>o.rivers[i].forEach((q,j)=>put(q.join(''),t[j])));o.robber='61'}
  if(tb==='M'){put('21','H');put('43','H');pool='W6 L6 G6 B5 O5'}
  if(tb==='B'){const n=['12 9 3','4 5 10 8','5 11 6 3 .','. 8 10 4 6 .','. 3 8 11 9','6 4 9 10','2 5 11'].map(q=>q.split(' ')),cp=shuffle(bag('B3 W3 L2 G2 O2'),r),ip=shuffle(bag('B2 W2 L3 G4 O3'),r);
    o.rows=n.map((q,y)=>q.map((v,c)=>{const k=''+y+c;if(v==='.')return y===3?'X':'D';return(y>0&&y<6&&c>0&&c<q.length-1?ip:cp).pop()+v}).join(' '));o.fixNum=o.split=true;o.barb=['00','60'];return o}
  if(tb==='T'){o.harb=HARB56T;o.fixNum=true;o.rows=deal(['Q P6 P10 A','P4 D P3 P12 P8','P3 P5 P10 P5 P9 P11','A P8 P12 C P2 P6 Q','P11 P9 P4 P9 P5 P3','P6 P2 P11 D P4','Q P10 P8 A'],'W6 L6 G6 B5 O5',r);o.raiders=['02:SE','31:SW','53:E'];o.x=['00:W','00:NW','00:NE','63:E','63:SE','63:SW'];return o}
  const t=deal(P.map(q=>q.join(' ')),pool,r),d=shuffle(DISC56,r);o.rows=t.map(q=>q.split(' ').map(c=>'DKHS'.includes(c)?c:c+d.pop()).join(' '));if(d.length)throw Error('discs left '+d.length);return o}
/* scenario boxes: rows with !, ^, *, P, ?a and @shift */
function gridX(b,r){const rows=b.flat?cols(...b.flat):b.rows,cells=[];
  rows.forEach((row,y)=>{const cs=row.trim().split(/\s+/);let sh=0;if(cs[0][0]==='@')sh=+cs.shift().slice(1);const w=cs.length;
    cs.forEach((s,c)=>{const m=/^([!^]?)([A-Z~?])([a-z]?)([\d/]*)(\*?)$/.exec(s);if(!m)throw Error('cell '+s);cells.push({t:m[2],n:m[4]?m[4].split('/').map(Number):[],river:false,r:y,c,x:2*c-(w-1)+sh,y,pin:m[1],grp:m[3],zz:m[5]?'s':'m'})})});
  const at=new Map(cells.map(c=>[key(c.x,c.y),c]));const g={cells,at,rc:(y,c)=>cells.find(q=>q.r===y&&q.c===c),nb:(c,d)=>at.get(key(c.x+DIR[d][0],c.y+DIR[d][1]))};
  for(const z in b.bags||{}){const cs=cells.filter(c=>c.t==='P'&&c.zz===z),p=shuffle(bag(b.bags[z]),r);if(p.length!==cs.length)throw Error('bag '+z+' '+p.length+'/'+cs.length);cs.forEach(c=>c.t=p.pop())}
  for(const z in b.discs||{}){const cs=cells.filter(c=>c.zz===z&&c.pin!=='!'&&PROD.includes(c.t)),d=shuffle(b.discs[z],r);if(d.length!==cs.length)throw Error('discs '+z+' '+d.length+'/'+cs.length);cs.forEach(c=>c.n=[d.pop()])}
  return g}

/* ---------- Base island ---------- */
const RING=[[0,0,'W'],[0,0,'NW'],[0,0,'NE'],[0,1,'NW'],[0,1,'NE'],[0,2,'NW'],[0,2,'NE'],[0,2,'E'],[1,3,'NE'],[1,3,'E'],[2,4,'NE'],[2,4,'E'],[2,4,'SE'],[3,3,'E'],[3,3,'SE'],[4,2,'E'],[4,2,'SE'],[4,2,'SW'],[4,1,'SE'],[4,1,'SW'],[4,0,'SE'],[4,0,'SW'],[4,0,'W'],[3,0,'SW'],[3,0,'W'],[2,0,'SW'],[2,0,'W'],[2,0,'NW'],[1,0,'W'],[1,0,'NW']];
const HARB=[1,4,8,11,14,18,21,24,28], VEES=[[2,3],[9,10],[12,13],[19,20],[22,23],[29,0]];
const W5=[3,4,5,4,3];
const all19=W5.flatMap((w,r)=>Array.from({length:w},(_,c)=>[r,c]));
const INNER=['11','12','21','22','23','31','32'], id=(r,c)=>''+r+c;
const RIV={'10':'=O','21':'=B','31':'=L','41':'S','12':'=O','23':'=B','33':'S'};
const RIVL=[[[1,0],[2,1],[3,1],[4,1]],[[1,2],[2,3],[3,3]]];
const TRADE={'02':'Q','20':'C','42':'A'};
const BN=['3 8 .','9 4 5 10','12 6 10 8 11','4 9 3 5','. 6 2'];
const std=()=>SPIRAL.map(n=>[n]);
const without=(...x)=>{const a=std();x.forEach(n=>a.splice(a.findIndex(s=>s[0]===n),1));return a};
const stackOn=(st,n,on)=>{const s=st.find(q=>q.length===1&&q[0]===on);s.push(n);s.sort((a,b)=>a-b);return st};

function baseIsland(tb,ck,r){ // tb: sorted string of F R M B T
  const has=k=>tb.includes(k),fix={},o={rivers:null,barb:[],lockNum:false,stacks:null,aside:[]};
  let pool,coastPool;
  if(has('B')){
    o.lockNum=true;let nums=BN;fix['40']='X';
    if(has('R')){nums=['3 8 .','9 4 5 10','2/12 6 10 8 11','4 9 3 5','. 6 .'];
      Object.assign(fix,{'02':'S','12':'=L','22':'=B','31':'=O','24':'=O','33':'=B','42':'S'});
      o.rivers=[[[3,1],[2,2],[1,2],[0,2]],[[2,4],[3,3],[4,2]]];coastPool='B1 W2 L2 G2';pool='W1 G2 O1';o.barb=['20','24']}
    else if(has('T')){Object.assign(fix,TRADE);coastPool='B2 W1 L2 G2 O1';pool='B1 W1 L1 G2 O2';o.barb=['20','42']}
    else{fix['02']=has('M')?'H':'D';coastPool='B2 W2 L3 G2 O1';pool='B1 W1 L1 G2 O2';o.barb=['20','42']}
    const cp=shuffle(bag(coastPool),r),ip=shuffle(bag(pool),r);
    o.rows=nums.map((row,y)=>row.split(' ').map((n,c)=>{const k=id(y,c),t=fix[k]||(INNER.includes(k)?ip.pop():cp.pop());return t+(n==='.'?'':n)}).join(' '));
    o.innerZone=true;
  }else{
    let st=std();
    if(has('T'))Object.assign(fix,TRADE);
    if(has('M'))fix['22']='H';
    if(has('R')&&has('T')){ // rivers go anywhere that keeps them apart and off the trade hexes
      const lay=placeRivers(grid(W5.map(w=>Array(w).fill('G').join(' '))),r,c=>!TRADE[id(c.r,c.c)],false);
      o.rivers=lay;lay.forEach(l=>l.forEach(([y,c],i)=>fix[id(y,c)]=(l.length===4?['=O','=B','=L','S']:['=O','=B','S'])[i]));
      pool='W3 L1 G3 B1 O1';st=stackOn(without(2),2,12)}
    else if(has('R')){Object.assign(fix,RIV);o.rivers=RIVL;
      if(has('M')){pool='W4 L2 G3 B1 O1';st=without(2,12);const t=st.filter(s=>s[0]===3);t[0].unshift(2);t[1].push(12);o.aside=[[2,3],[12,3]]}
      else{pool='W4 L2 G4 B1 O1';st=stackOn(without(2),2,12);o.aside=[[2,12]]}}
    else if(has('T')){
      if(has('M'))pool='W3 L3 G4 B2 O3';
      else{pool=ck?'W3 L3 G4 B3 O3':'W4 L3 G3 B3 O3';st=without(2,12);o.aside=[[2],[12]]}}
    else if(has('F')&&has('M')){pool='W3 L4 G4 B3 O3';fix[pick(INNER.filter(k=>k!=='22'),r)]='K';st=stackOn(without(12),12,2);o.aside=[[12,2]]}
    else if(has('F')){pool='W4 L4 G4 B3 O3';fix[pick(INNER,r)]='K'}
    else if(has('M'))pool='W4 L4 G4 B3 O3';
    else pool='W4 L4 G4 B3 O3 D1';
    if(has('R')&&has('T'))o.aside=[[2,12]];
    const p=shuffle(bag(pool),r);
    const t=W5.map((w,y)=>Array.from({length:w},(_,c)=>fix[id(y,c)]||p.pop()));
    if(p.length)throw Error('pool '+tb+' left '+p.length);
    const takes=x=>!'DKHS'.includes(x.replace('=',''))&&(!'QCA'.includes(x)||has('T')&&(has('M')||has('R')));
    const need=t.flat().filter(takes).length;if(need!==st.length)throw Error('tokens '+tb+' '+need+'/'+st.length);
    const s=shuffle(st,r);o.rows=t.map(row=>row.map(x=>takes(x)?x+s.pop().join('/'):x).join(' '));o.stacks=st;
  }
  return o}

function placeRivers(g,r,ok,toFrame){
  const lines=n=>{const out=[];for(const c of g.cells)for(const d of DN){const l=[c];while(l.length<n){const q=g.nb(l[l.length-1],d);if(!q)break;l.push(q)}
    if(l.length<n||!l.every(ok))continue;if(toFrame&&g.nb(l[n-1],d))continue;out.push(l)}return shuffle(out,r)};
  const four=lines(4),three=lines(3);let best=null,bd=-1;
  for(const a of four.slice(0,40))for(const b of three){
    if(b.some(q=>a.includes(q)||neigh(g,q).some(z=>a.includes(z))))continue;
    if(!toFrame)return[a,b].map(l=>l.map(q=>[q.r,q.c]));
    const m=l=>[l.reduce((s,q)=>s+q.x,0)/l.length,l.reduce((s,q)=>s+q.y,0)/l.length],[p,q]=[m(a),m(b)],dd=(p[0]-q[0])**2*.75+(p[1]-q[1])**2*2.25;
    if(dd>bd){bd=dd;best=[a,b]}}
  if(!best)throw Error('no river spot');
  return best.map(l=>l.map(q=>[q.r,q.c]))}

/* ---------- What the official sheets allow ---------- */
const MAPS={base:{name:'Base island',players:['3-4','5-6'],set:'base'},heading:{name:'Heading for New Shores',players:['3','4','5-6'],vp:14},four:{name:'The Four Islands',players:['3','4','5-6'],vp:13},
 fog:{name:'The Fog Islands',players:['3','4','5-6'],vp:12},desert:{name:'Through the Desert',players:['3','4','5-6'],vp:14},tribe:{name:'The Forgotten Tribe',players:['3-4','5-6'],vp:13},
 cloth:{name:'Cloth for Catan',players:['3-4','5-6'],vp:14},pirates:{name:'The Pirate Islands',players:['3-4','5-6'],vp:10},wonders:{name:'The Wonders of Catan',players:['3-4','5-6'],vp:10},world:{name:'New World',players:['3-4','5-6'],vp:12}};
for(const k in MAPS)if(!MAPS[k].set)MAPS[k].set='sea';
MAPS.four.name56='The Six Islands';
for(const k in XM)MAPS[k]=XM[k];
const TB={F:'Fishing on Catan',R:'Rivers of Catan',M:'Merchant Trains',B:'Barbarian Attack',T:'Traders & Barbarians'};
const PLAY={heading:'FRMBT',four:'FM',fog:'FR',desert:'FRMBT',tribe:'FRMB',cloth:'F',pirates:'B',wonders:'FB',world:'FRM'};
const PAIRVP={'':10,F:10,R:10,M:12,B:12,T:13,FR:10,FM:12,FB:12,FT:12,RB:12,RM:12,RT:13,MB:12,MT:15,BT:14};
const CKVP={'':13,F:13,R:13,M:15,B:13,T:15};
const order=s=>'FRMBT'.split('').filter(k=>s.includes(k)).join('');
/* status: ok = covered by an official sheet, gap = nothing published for this mix, no = sheet says not playable */
const hasHarb=m=>!XM[m]||Object.values(XM[m].boards).some(b=>b.harb);
function ruling(o){const tb=order(o.tb||''),m=o.map,ck=!!o.ck;let status='ok',why='',vp;
  if(XM[m]){const q=XM[m];
    if(tb)return{status:'no',why:q.set==='ep'?'catan.com describes some mixes of these scenarios with Explorers & Pirates, but they are not in this generator yet.':'There is no official sheet for these scenarios on '+q.name+'.'};
    if(ck&&q.set==='ep'){vp=q.vp[o.players]+5;why='Cities & Knights adds 5 points here, following the suggestion on catan.com.'}
    else if(ck&&q.set==='sr'){status='gap';why='The Sea Robbers and Cities & Knights sheet changes rules chapter by chapter. Read it before you play, and agree the victory target.'}
    else if(ck&&q.set==='lost'){status='gap';why='This fan map has no Cities & Knights rules. Agree a victory target yourselves.'}
    else if(ck&&!q.ck)return{status:'no',why:'The rulebook says '+q.name+' cannot be combined with Cities & Knights.'};
    else if(!ck&&q.ckOnly)return{status:'no',why:q.name+' needs Cities & Knights.'};
    else vp=(ck?q.ck:q.vp)[o.players];
    if(status==='ok'&&q.set==='lost'){status='fan';why='A map by '+(q.by||'the Lost Maps collection')+', not an official one.'}
    if(vp!=null&&o.hm&&hasHarb(m)&&!q.hmIn)vp+=1;
    return{status,why,vp:vp===undefined?null:vp,boot:null}}
  const big=o.players==='5-6';
  if(big&&tb&&(m!=='base'||tb.length>1))return{status:'no',why:'The official sheets for this mix only cover 3 and 4 players.'};
  if(m==='base'){
    if(tb.length>2)return{status:'no',why:'Official sheets only cover two scenarios at a time.'};
    if(ck&&tb.length>1){status='gap';why='No official sheet covers Cities & Knights with two scenarios at once. The board follows the two-scenario sheet; agree a victory target yourselves.';vp=null}
    else vp=ck?CKVP[tb]:PAIRVP[tb];
    if(ck&&tb&&big){status='gap';why='The Cities & Knights sheet is written for 3–4 players. This uses its victory target on the 5–6 player board.'}
  }else{
    if(tb.length>1)return{status:'no',why:'Official sheets pair a Seafarers map with one scenario at a time.'};
    if(tb&&!PLAY[m].includes(tb))return{status:'no',why:`The official sheet says ${TB[tb]} is not playable on ${MAPS[m].name}.`};
    vp=MAPS[m].vp;if(tb==='M')vp+=2;if(tb==='T')vp+=3;if(tb==='B'&&'pirates wonders'.includes(m))vp=12;
    if(ck&&tb){status='gap';why='No official sheet covers all three expansions together. The board follows the Seafarers sheet; agree a victory target yourselves.';vp=null}
    else if(ck){vp+=2;if('fog four world'.includes(m)){status='gap';why='catan.com advises against Cities & Knights on exploration maps and maps with many small islands. It will play, but not as intended.'}}
  }
  if(vp!=null&&o.hm)vp+=1;
  return{status,why,vp,boot:vp!=null&&tb.includes('F')?vp+1:null}}

/* ---------- Generate ---------- */
function generate(o){
  const tb=order(o.tb||''),r=rng(JSON.stringify([o.map,o.players,tb,!!o.ck,o.seed]));
  const rl=ruling({...o,tb});if(rl.status==='no')throw Error(rl.why);
  const B={opt:{...o,tb},ruling:rl,rivers:[],marks:[],barb:[],x:[],harbors:[],fish:[],villages:[],notes:[],robber:null,pirate:null};
  let g,harb=[],lockNum=false,L=null,stamp=null,printed=!!o.printed,mild=[],mild68=[],weak2=false;
  const zone=new Map(); // cell -> zone id; only zoned cells shuffle
  let boxRob;
  if(XM[o.map]){
    const b=XM[o.map].boards[o.players]||XM[o.map].boards.all;L=b;if(b.bags)printed=false;g=gridX(b,r);
    const N=b.flat?b.flat.length:0,at=k=>N?g.rc(...flatId(k,N)):g.rc(+k[0],+k.slice(1));
    g.cells.forEach(c=>{if(c.pin==='!'||c.t==='?'||c.t==='~'&&c.zz!=='s'||!(PROD+'D~').includes(c.t))return;if(!c.n.length&&c.zz==='m')return;zone.set(c,c.zz);if(c.pin==='^')c.lockT=true;if((b.fixNum||'').includes(c.zz))c.lockN=true});
    if(b.discs)g.cells.forEach(c=>{if(c.t==='D'&&c.pin!=='!'&&c.zz==='m')zone.set(c,'m')});
    let gold=b.goldDiscs?shuffle(b.goldDiscs,r):null;
    for(const k in b.stacks||{}){const st=b.stacks[k],cs=g.cells.filter(c=>c.t==='?'&&c.grp===k),p=shuffle(bag(st.t),r),d=st.d?shuffle(st.d,r):[];if(p.length!==cs.length)throw Error('stack '+k+' '+p.length+'/'+cs.length);
      cs.forEach(c=>{const x=p.pop();c.fog={t:x,n:PROD.includes(x)&&d.length?[d.pop()]:x==='Y'&&gold?[gold.pop()]:[]}});if(d.length)throw Error('stack discs left '+k+d.length)}
    if(b.harb)harb=spots(b.harb);
    const cm=(k,s)=>s&&s.split(' ').forEach(q=>{const[p,i]=q.split(':');B.marks.push({k,c:at(p),i:+i})});
    cm('chest',b.chest);cm('goldtok',b.gold);cm('start',b.start);cm('cast',b.cast);
    if(b.chit)spots(b.chit).forEach(m=>B.marks.push({k:'chit',c:g.rc(m.r,m.c),d:m.d}));
    if(b.fstart)tri(b.fstart).forEach(([p,q])=>B.marks.push({k:'start',c:at(p),i:FLATC[q]}));
    if(b.camp)b.camp.split(' ').forEach(p=>B.marks.push({k:'camp',c:at(p)}));
    if(b.landing)b.landing.split(' ').forEach(p=>B.marks.push({k:'flag',c:at(p)}));
    if(b.letter)tri(b.letter).forEach(([p,v])=>B.marks.push({k:'letter',c:at(p),v}));
    const pos=(y,i)=>({x:g.cells.find(c=>c.r===y).x+2*i,y});
    if(b.ships)b.ships.split(' ').forEach(p=>B.marks.push({k:'ship',...pos(+p[0],+p[1])}));
    if(b.dragons){const seen=new Set();g.cells.filter(c=>c.t==='D'&&c.r>=4).forEach(c=>{for(let i=0;i<6;i++){const v=corner(c,i);if(!seen.has(v)){seen.add(v);B.marks.push({k:'dragon',c,i})}}})}
    if(b.pirate)B.pirate=pos(...b.pirate);
    if(b.note)B.notes.push(b.note);
    boxRob=b.robber===undefined?undefined:b.robber===null||b.robber==='beside'?b.robber:at(b.robber);
  }else if(o.map==='base'&&o.players==='5-6'){
    printed=false;const q=island56(tb,r);g=grid(q.rows);harb=q.harb;B.rivers=q.rivers;
    g.cells.forEach(c=>{if('DKHSX'.includes(c.t)&&(tb||c.t!=='D'))return;if(!PROD.includes(c.t)&&c.t!=='D')return;const inn=neigh(g,c).length===6;zone.set(c,q.split?(inn?'i':'m'):'m');if(q.fixNum)c.lockN=true});
    if(q.lake2)g.rc(+q.lake2[0],+q.lake2[1]).lake='4 10';
    q.barb.forEach(k=>B.barb.push({c:g.rc(+k[0],+k[1]),n:1}));
    if(q.raiders){spots(q.raiders.join(' ')).forEach(m=>B.marks.push({k:'raider',c:g.rc(m.r,m.c),d:m.d}));spots(q.x.join(' ')).forEach(m=>B.x.push({c:g.rc(m.r,m.c),d:m.d}))}
    if(q.robber)boxRob=g.rc(+q.robber[0],+q.robber[1]);
  }else if(o.map==='world'&&o.players==='5-6'){
    printed=false;g=grid([8,9,10,9,10,9,8].map(w=>Array(w).fill('G').join(' ')));const p=shuffle(bag('~21 D3 Y4 W7 L7 G7 B7 O7'),r);g.cells.forEach(c=>{c.t=p.pop();c.n=[]});
    const t=shuffle([...DISC56,4,5,5,6,6,8,8,9,9,10,11],r);g.cells.forEach(c=>{if(PROD.includes(c.t))c.n=[t.pop()];if(c.n.length||c.t==='~')zone.set(c,'m')});if(t.length)throw Error('world discs '+t.length);
    B.notes.push('The book’s number table adds up to 40 discs for 39 hexes. One 12 is left out here.');
  }else if(o.map==='base'){
    let rows;
    if(printed&&!tb){rows=['O10 L2 W9','G12 B6 L4 B10','G9 W11 D W3 O8','W8 O3 G4 L5','B5 G6 L11'];
      harb=HARB.map((i,k)=>({r:RING[i][0],c:RING[i][1],d:RING[i][2],t:'?GO?L??BW'[k]}));}
    else{printed=false;stamp=baseIsland(tb,o.ck,r);rows=stamp.rows;harb=HARB.map(i=>({r:RING[i][0],c:RING[i][1],d:RING[i][2]}))}
    g=grid(rows);
  }else if(o.map==='world'){
    printed=false;g=grid([5,6,7,6,7,6,5].map(w=>Array(w).fill('G').join(' ')));
    let pool=bag('~19 W5 L5 G5 B4 O4');const fix=new Map();
    if(tb==='R'){pool=bag('~17 W5 L4 G5 B2 O2');B.rivers=placeRivers(g,r,()=>true,true);
      B.rivers.forEach(l=>l.forEach(([y,c],i)=>fix.set(g.rc(y,c),(l.length===4?'OBLS':'OBS')[i])))}
    if(tb==='M'){fix.set(g.rc(3,2+Math.floor(r()*2)),'H');pool=bag('~18 W5 L5 G5 B4 O4');B.notes.push('The sheet does not say which hex the watering hole replaces. This generator leaves out one sea hex.')}
    const p=shuffle(pool,r);g.cells.forEach(c=>{c.t=fix.get(c)||p.pop();c.n=[];c.river=fix.has(c)&&c.t!=='H'});
    const t=shuffle([2,3,3,3,4,4,4,5,5,5,6,6,8,8,9,9,9,10,10,10,11,11,12],r);
    g.cells.forEach(c=>{if(PROD.includes(c.t))c.n=[t.pop()];if(!fix.has(c)||c.n.length)zone.set(c,'m')});
  }else{
    const id_=seaId(o.map,o.players);L=SEA[id_];let rows=L.rows,sh=null;
    harb=L.harb;if(L.spare){const k=Math.floor(r()*harb.length);harb=harb.filter((_,i)=>i!==k);B.notes.push('The book draws 12 harbour spots but supplies 11 tokens, so one spot is left out at random.')}
    if(id_==='desert56')B.notes.push('The book lists 11 harbour tokens but draws 10 spots, so one token stays in the box.');
    if(tb&&SHEET[id_]&&SHEET[id_][tb]){sh=pick(SHEET[id_][tb],r);rows=sh.rows;B.rivers=sh.rivers||[];weak2=!!sh.weak2}
    else if(tb&&id_==='heading4'){ // main island is the plain scenario board, dropped into the Seafarers frame
      stamp=baseIsland(tb,o.ck,r);
      const small=tb==='T'?['O8 L11 ~ ~ ~','~ ~ ~ ~ B5 O2/12','~ ~ ~ ~ ~ W9 ~','~ ~ ~ ~ ~ Y10','~ ~ ~ ~ ~ ~ ~','~ ~ ~ ~ ~ B3','~ ~ ~ ~ G6']:['O8 L11 ~ Y4 ~','~ ~ ~ ~ B5 O2','~ ~ ~ ~ ~ W9 ~','~ ~ ~ ~ ~ Y10','~ ~ ~ ~ ~ ~ ~','~ ~ ~ ~ ~ B3','~ ~ ~ ~ G6'];
      rows=small.map(q=>q.split(' '));stamp.rows.forEach((q,i)=>q.split(' ').forEach((v,c)=>rows[i+2][c+(i===0?1:0)]=v));rows=rows.map(q=>q.join(' '));
      harb=HARB.map(i=>{const[a,c,d]=RING[i];return{r:a+2,c:c+(a===0?1:0),d}});
      if(tb!=='B')printed=false;
    }
    if(L.bag){printed=false;rows=deal(rows,L.bag,r);const d=shuffle(L.discs,r);rows=rows.map((q,y)=>q.split(' ').map((c,i)=>c.length===1&&c!=='~'&&c!=='D'?c+d.pop():c).join(' '))}
    g=grid(rows);
    const swap=(fl,t,mv,to)=>{const c=g.rc(...flatId(fl));c.t=t;const k=c.n;c.n=[];if(mv){const q=g.cells.find(z=>z!==c&&z.n.length===1&&z.n[0]===to[1]&&z.t===to[0]);q.n=[...q.n,...k].sort((a,b)=>a-b)}};
    const sp=tb==='F'?'K':tb==='M'?'H':'';
    if(sp&&id_==='desert3')swap('32',sp,1,['L',12]);
    if(sp&&id_==='desert4')swap('42',sp,1,['B',2]);
    if(sp&&id_==='tribe')swap('43',sp,tb==='M',['L',2]);
    if(id_==='heading3'&&tb==='F')B.notes.push('The 3-player main island has no desert to swap, so the lake stays in the box.');
    const isl=islands(g),main=new Set(isl[0]),num=g.cells.filter(c=>c.n.length);
    if(o.map==='heading'){g.cells.forEach(c=>{if(main.has(c)){if(c.t!=='D')zone.set(c,'m')}else if(!neigh(g,c).some(q=>main.has(q)))zone.set(c,'s')})}
    else if(o.map==='desert'){const f=new Set((sh&&sh.foreign?sh.foreign.map(s=>[+s[0],+s[1]]):L.foreign.map(q=>flatId(q))).map(q=>id(...q)));
      g.cells.forEach(c=>{if(f.has(id(c.r,c.c)))zone.set(c,'s');else if(c.n.length)zone.set(c,'m')})}
    else if(o.map==='wonders')num.forEach(c=>{if(main.has(c))zone.set(c,'m')});
    else if(o.map!=='pirates')num.forEach(c=>zone.set(c,'m'));
    lockNum=tb==='B'&&!stamp;
    if(sh&&sh.inner){const s=new Set(sh.inner);g.cells.forEach(c=>{if(zone.get(c)==='m'&&s.has(id(c.r,c.c)))zone.set(c,'i')})}
    mild=(L.mild||[]).map(f=>g.rc(...flatId(f)));if(tb==='B')mild=[];
    mild68=(L.mild68||[]).map(f=>g.rc(...flatId(f)));if(tb==='B')mild68=[];
    if(L.pirate&&!(o.map==='four'&&tb==='M')&&!(tb==='T'||(tb==='B'&&o.map!=='pirates'))){const[c,i]=L.pirate,w=SEA[id_].rows[7-c].split(' ').length;B.pirate={x:2*i-(w-1),y:7-c}}
    if(sh&&sh.stampHarb)harb=HARB.map(i=>{const[a,c,d]=RING[i];return{r:a+2,c:c+(a===0?1:0),d}});
    if(L.stack){const p=shuffle(bag(L.stack[0]),r),t=shuffle(L.stack[1],r);g.cells.filter(c=>c.t==='?').forEach(c=>{const x=p.pop();c.fog={t:x,n:x==='~'?[]:[t.pop()]}})}
    if(L.villages)L.villages.forEach(([f,a,b])=>{const c=g.rc(...flatId(f));B.villages.push({c,i:3,n:a},{c,i:0,n:b})});
    if(L.marks)B.marks.push(...L.marks.map(m=>({k:m.k,c:g.rc(m.r,m.c),d:m.d})));
    const cv={W:3,E:0,SW:4,SE:5,NE:1,NW:2}; // flat corner -> pointy corner index is resolved below
    for(const[list,k]of[[L.lands,'land'],[L.forts,'fort'],[L.starts,'start'],[L.squares,'sq']])(list||[]).forEach(([f,p,v])=>{const c=g.rc(...flatId(f));if(c)B.marks.push({k,c,i:FLATC[p],v})});
    if(sh&&sh.desertBarb)g.cells.filter(c=>c.t==='D').forEach(c=>B.barb.push({c,n:sh.desertBarb}));
    if(tb==='B'&&!(sh&&sh.noBarb)&&!stamp)num.filter(c=>(main.has(c)||o.map==='tribe')&&c.n.some(v=>v===2||v===12)).forEach(c=>B.barb.push({c,n:1}));
  }
  if(stamp){const dy=o.map==='base'?0:2,sx=(a)=>o.map==='base'?0:a===0?1:0,at=(a,c)=>g.rc(a+dy,c+sx(a));
    all19.forEach(([a,c])=>{const q=at(a,c);if(stamp.innerZone){if(PROD.includes(q.t)&&!q.river)zone.set(q,INNER.includes(id(a,c))?'i':'m')}else if(q.n.length||q.t==='D')zone.set(q,'m')});
    if(o.map!=='base')all19.forEach(([a,c])=>{const q=at(a,c);if(!q.n.length&&zone.get(q)&&q.t!=='D')zone.delete(q)});
    if(stamp.rivers)B.rivers=stamp.rivers.map(l=>l.map(([a,c])=>{const q=at(a,c);return[q.r,q.c]}));
    stamp.barb.forEach(k=>B.barb.push({c:at(+k[0],+k[1]),n:1}));
    if(stamp.lockNum)g.cells.forEach(c=>{if('mi'.includes(zone.get(c)||'-'))c.lockN=true})}
  if(lockNum)g.cells.forEach(c=>{if('mi'.includes(zone.get(c)||'-'))c.lockN=true});
  g.cells.forEach(c=>{if(c.river||'QCAHKSX'.includes(c.t))c.lockT=true});
  if(o.map!=='heading'&&o.map!=='base')g.cells.forEach(c=>{if(c.t==='D')c.lockT=true});
  if(o.map==='heading'&&tb==='T')g.cells.forEach(c=>{if(c.t==='D')c.lockT=true});
  g.cells.forEach(c=>{if('QCAHKSX'.includes(c.t)&&!c.n.length)zone.delete(c)});
  if(!printed)settle(g,zone,o,r,{mild,mild68,weak2});
  // Through the Desert: the book deals sea in with the foreign land, which leaves a single small island in about 3 boards of 10.
  // House touch: such a board is dealt once more, so it stays possible but rare.
  if(!printed&&o.map==='desert'&&islands(g).length===2)settle(g,zone,o,r,{mild,mild68,weak2});
  if(o.spiral&&stamp&&stamp.stacks&&o.map==='base')spiral(g,stamp,tb,r);
  if(!(o.map==='base'&&o.players==='5-6'))
  // commodity hexes: no building on the sea side, one barbarian on the inland side
  g.cells.filter(c=>'QCA'.includes(c.t)).forEach(c=>{DN.forEach(d=>{if(isSea(g.nb(c,d)))B.x.push({c,d})});
    if(!tb.includes('B')){const inl=DN.filter(d=>!isSea(g.nb(c,d))),ctr=[0,g.cells[g.cells.length-1].y/2];
      const mid=o.map==='base'||o.map==='heading'?{Q:'SW',C:'E',A:'NW'}[c.t]:{Q:'E',C:'E',A:'W'}[c.t];B.marks.push({k:'raider',c,d:inl.includes(mid)?mid:inl[0]})}});
  // with free harbour spots, fishing grounds choose their stretch of coast first
  const fishFirst=tb.includes('F')&&o.freeHarbors&&!(printed&&harb.every(s=>s.t)),want=o.map==='world'?(o.players==='5-6'?11:9):harb.length,keep=B.notes.length;
  for(let k=0;k<30;k++){B.fish=[];B.notes.length=keep;if(fishFirst)placeFish(g,B,o,r,L);placeHarbors(g,B,harb,o,r,tb,L,printed);if(B.harbors.length===want)break}
  if(tb.includes('F')&&!fishFirst)placeFish(g,B,o,r,L);
  // Seafarers maps leave the fishing grounds to the players: if one crowds a harbour, lay them again with more care and keep the best try
  if(tb.includes('F')&&o.map!=='base'){let best=crowding(B),top=[B.fish,B.harbors,B.notes.slice(keep)];
    for(let k=0;k<40&&best;k++){B.tidy=true;B.fish=[];B.notes.length=keep;if(fishFirst){placeFish(g,B,o,r,L);placeHarbors(g,B,harb,o,r,tb,L,printed);if(B.harbors.length!==want)continue}else placeFish(g,B,o,r,L);
      const n=crowding(B);if(n<best){best=n;top=[B.fish,B.harbors,B.notes.slice(keep)]}}
    [B.fish,B.harbors]=top;B.notes.length=keep;B.notes.push(...top[2]);delete B.tidy}
  // starting pieces
  const find=f=>g.cells.find(f);
  if(!(tb.includes('T')||tb.includes('B')||o.map==='pirates')){
    if(tb.includes('F')&&o.map==='base'||tb==='M'&&o.map==='base'||o.map==='world'||o.map==='heading'&&o.players==='4'&&(tb==='F'||tb==='M'))B.robber='beside'; // there the scenario takes the only desert
    else if(tb.includes('R')&&o.map!=='desert')B.robber=find(c=>c.t==='S');
    else if(tb==='M'&&(o.map==='tribe'))B.robber=find(c=>c.t==='H');
    else if(o.map==='tribe')B.robber=find(c=>c.t==='D'&&c.r===6&&c.c>0);
    else B.robber=find(c=>c.t==='D')||find(c=>isLand(c)&&c.n.includes(12))||'beside';
  }else if(o.map==='wonders'&&tb==='B')B.robber=null;
  if(o.map==='base'&&tb.includes('R')&&!tb.includes('T')&&!tb.includes('B')&&!tb.includes('F'))B.robber=find(c=>c.t==='S');
  if(o.map==='cloth'&&!(L&&L.robber))B.robber=find(c=>c.t==='G'&&c.n.includes(12))||find(c=>isLand(c)&&c.n.includes(12)); // the book: on the 12, never on the villages' islands
  if(L&&L.robber&&!XM[o.map])B.robber=g.rc(...flatId(L.robber));
  if(XM[o.map]&&boxRob===undefined)B.robber='sr lc ep'.includes(XM[o.map].set)?(XM[o.map].set==='sr'?'beside':null):find(c=>c.t==='D'&&c.zz==='m')||find(c=>c.t==='D')||'beside'; // the home desert first
  if(boxRob!==undefined)B.robber=boxRob;
  if(XM[o.map])boxTokens(g,B,L,r,printed);
  B.flat=!!(L&&(L.flat||!XM[o.map]&&!tb&&SEA[seaId(o.map,o.players)]));B.g=g;B.printed=printed;B.issues=issues(g);B.fixed=fixedCase(g,o,printed);return B}
// what a shuffled board still keeps as printed: all, fields, mainSheet, mainBook, numbers or null. Face-down hexes don't count
function fixedCase(g,o,printed){
  if(printed)return null;if(o.map==='pirates')return'all';if(o.map==='canal')return'fields';
  if(!g.cells.some(c=>c.lockN&&c.n.length))return null;
  if(o.map==='base'||XM[o.map])return'numbers';
  return o.map==='heading'&&o.players==='4'?'mainBook':'mainSheet'}
// loose tokens of the scenario boxes: castaways (isle), starting roads, roadblocks, trading stations, amber and wine
function boxTokens(g,B,b,r,printed){
  const N=b.flat?b.flat.length:0,at=k=>N?g.rc(...flatId(k,N)):g.rc(+k[0],+k.slice(1)),list=q=>q?tri(q):[],side=d=>N?TURN[d]:d,put=m=>B.marks.push(m);
  list(b.isle).forEach(([p,i])=>put({k:'isle',c:at(p),i:+i}));
  list(b.road).forEach(([p,d])=>put({k:'road',c:at(p),d:side(d)}));
  list(b.block).forEach(([p,d])=>put({k:'block',c:at(p),d:side(d)}));
  const st=list(b.stat),ty=st.map(q=>q[2]);if(!printed)shuffle(ty,r);
  st.forEach(([p,d],i)=>put({k:'stat',c:at(p),d:side(d),v:ty[i]}));
  list(b.amber).forEach(([p,i,n])=>put({k:'amber',c:at(p),i:N?FLATC[i]:+i,v:+n}));
  if(!b.wine)return;
  if(printed){list(b.wine).forEach(([p,n])=>put({k:'wine',c:at(p),v:+n}));return}
  // wine follows its terrain: same stacks as the book, on the fields and hills farthest from the forts, bigger stacks on better discs
  const n=list(b.wine).map(q=>+q[1]).sort((a,b)=>b-a),odds=c=>c.n.reduce((s,v)=>s+6-Math.abs(7-v),0);
  let cs=g.cells.filter(c=>'GB'.includes(c.t)&&c.n.length);if(N)cs.sort((a,b)=>b.x-a.x);
  cs.slice(0,n.length).sort((a,b)=>odds(b)-odds(a)).forEach((c,i)=>put({k:'wine',c,v:n[i]}));
}
// rulebook corner names (flat-top) -> pointy corner index after the quarter turn
const FLATC={E:0,NE:5,NW:4,W:3,SW:2,SE:1};

function ringOf(g){const es=coast(g),byStart=new Map(es.map(e=>[ends(e)[0],e]));const out=[];let e=es[0];while(e&&!out.includes(e)){out.push(e);e=byStart.get(ends(e)[1])}return out}

function issues(g){let red=0,same=0,twin=0,low=0;for(const c of g.cells){for(const d of['E','SE','SW']){const q=g.nb(c,d);if(!q)continue;
  const A=c.n.some(v=>v===6||v===8),Bb=q.n.some(v=>v===6||v===8);if(A&&Bb)red++;
  if(RES.includes(c.t)&&c.t===q.t)same++;if(c.n.some(v=>q.n.includes(v)))twin++;
  const l=x=>x.n.some(v=>v===2||v===12);if(l(c)&&l(q))low++}}return{red,same,twin,low}}

function settle(g,zone,o,r,{mild,mild68,weak2}){
  const w={red:o.red===false?0:1000,same:o.same===false?0:10,twin:o.twin?6:0,low:o.low?6:0};
  const N=new Map(g.cells.map(c=>[c,neigh(g,c)])),isRed=c=>c.n.some(v=>v===6||v===8);
  const local=c=>{let s=0;const R=isRed(c),lo=c.n.some(v=>v===2||v===12);
    if(c.t==='Y'&&R)s+=1000;if(mild.includes(c)&&c.n.some(v=>[5,6,8,9].includes(v)))s+=1000;if(mild68.includes(c)&&R)s+=1000;
    if(weak2&&c.n.length>1&&(!'LG'.includes(c.t)||c.river))s+=1000;
    for(const q of N.get(c)){if(R&&isRed(q))s+=w.red/2;if(w.same&&RES.includes(c.t)&&q.t===c.t)s+=w.same/2;if(w.twin&&c.n.some(v=>q.n.includes(v)))s+=w.twin/2;
      if(w.low&&lo&&q.n.some(v=>v===2||v===12))s+=w.low/2}return s};
  const total=()=>g.cells.reduce((s,c)=>s+local(c),0);
  for(const z of new Set(zone.values())){const cs=g.cells.filter(c=>zone.get(c)===z),T=cs.filter(c=>!c.lockT);
    // terrain first; a hex that carries a disc swaps with sea only inside the small-island zone, where discs are re-dealt
    const t=shuffle(T.map(c=>c.t),r),stacks=cs.filter(c=>!c.lockN&&c.n.length).map(c=>c.n);
    T.forEach((c,i)=>c.t=t[i]);
    if(stacks.length){cs.forEach(c=>{if(!c.lockN)c.n=[]});const s=shuffle(stacks,r);cs.filter(c=>!c.lockN&&(PROD+'QCA').includes(c.t)).forEach(c=>c.n=s.pop()||[])}}
  const zs=[...new Set(zone.values())].map(z=>g.cells.filter(c=>zone.get(c)===z)).filter(a=>a.length>1);if(!zs.length)return;
  let cur=total(),temp=6;const near=(a,b)=>{const s=new Set([a,b,...N.get(a),...N.get(b)]);let t=0;for(const c of s)t+=local(c);return t};
  for(let k=0;k<9000&&cur>0;k++){const cs=pick(zs,r),a=pick(cs,r),b=pick(cs,r);if(a===b)continue;temp*=.9994;
    const land=c=>PROD.includes(c.t),mode=r()<.5;let undo;const b0=near(a,b);
    if(mode){if(a.lockT||b.lockT||a.t===b.t)continue;const s=[a.t,b.t,a.n,b.n];if(land(a)!==land(b)){if(a.lockN||b.lockN)continue;[a.n,b.n]=[b.n,a.n]}[a.t,b.t]=[b.t,a.t];undo=()=>{[a.t,b.t,a.n,b.n]=s}}
    else{if(a.lockN||b.lockN||!a.n.length||!b.n.length)continue;[a.n,b.n]=[b.n,a.n];undo=()=>{[a.n,b.n]=[b.n,a.n]}}
    const d=near(a,b)-b0;if(d<=0||r()<Math.exp(-d/temp))cur+=d;else undo()}
}
function spiral(g,st,tb,r){ // rulebook order A-R, counter-clockwise from a corner
  const ringA=[[0,0],[1,0],[2,0],[3,0],[4,0],[4,1],[4,2],[3,3],[2,4],[1,3],[0,2],[0,1]],ringB=[[1,1],[2,1],[3,1],[3,2],[2,3],[1,2]],start=Math.floor(r()*6);
  const rot=(a,n)=>a.slice(n).concat(a.slice(0,n));let best=99,keep=null;
  for(let j=0;j<6;j++){const k=(start+j)%6,ord=[...rot(ringA,k*2),...rot(ringB,k),[2,2]].map(q=>g.rc(...q)).filter(c=>c.n.length);
  let seq=SPIRAL.slice();for(const a of st.aside)seq.splice(seq.indexOf(a[0]),1);
  ord.forEach((c,i)=>c.n=[seq[i]]);
  const used=new Set();for(const a of st.aside)if(a.length>1){const c=ord.find(q=>q.n.includes(a[1])&&!used.has(q));used.add(c);c.n=[...c.n,a[0]].sort((x,y)=>x-y)}
  const bad=issues(g).red;if(bad<best){best=bad;keep=ord.map(c=>[c,c.n])}if(!best)break}
  keep.forEach(([c,n])=>c.n=n)}

// a fishing ground and a harbour drawn in the same sea hex overlap. Touching at a corner is fine: the base game prints it that way
const seaOf=e=>key(e.c.x+DIR[e.d][0],e.c.y+DIR[e.d][1]);
const crowd=(f,h)=>f.sea.join(',')===seaOf(h)?1:0;
const cramped=(B,f)=>B.harbors.reduce((s,h)=>s+crowd(f,h),0)+(B.pirate&&f.sea.join(',')===key(B.pirate.x,B.pirate.y)?2:0); // the pirate would block it from the start
const crowding=B=>B.fish.reduce((s,f)=>s+cramped(B,f),0)+(B.notes.some(n=>n.includes('no free stretch'))?1e4:0);
const least=(c,cost)=>{const w=c.map(cost),m=Math.min(...w);return c.filter((_,i)=>w[i]===m)};

function placeHarbors(g,B,spots,o,r,tb,L,printed){
  const five=o.players==='5-6',cnt=o.map==='world'?(five?11:9):spots.length;
  const main=new Set(islands(g)[0]);
  const box=!!XM[o.map];const zoneOk=c=>box?(c.pin!=='!'&&(!L.harbZone||L.harbZone===c.zz)&&!'DYS'.includes(c.t)):o.map==='heading'?main.has(c)&&c.t!=='D':o.map==='desert'?!(L.foreign.map(q=>flatId(q)).some(q=>q[0]===c.r&&q[1]===c.c))&&main.has(c)&&c.t!=='D':o.map==='tribe'?true:o.map==='wonders'?main.has(c)&&c.t!=='D':!'DY'.includes(c.t);
  const xs=new Set(five?[]:B.x.map(e=>ends(e).sort().join('|'))),taken=new Set(),out=[];B.fish.forEach(f=>f.l.forEach(e=>xs.add(ends(e).sort().join('|'))));
  const free=e=>isLand(e.c)&&isSea(g.nb(e.c,e.d))&&!xs.has(ends(e).sort().join('|'))&&ends(e).every(v=>!taken.has(v));
  const put=(e,t)=>{ends(e).forEach(v=>taken.add(v));out.push({c:e.c,d:e.d,t:t||null})};
  const late=[];
  const drawn=printed&&spots.every(s=>s.t); // the book draws every harbour with its type, so they stay put
  if(!(o.freeHarbors&&!drawn&&o.map!=='tribe'&&o.map!=='pirates')&&o.map!=='world')for(const s of spots){const e={c:g.rc(s.r,s.c),d:s.d};if(e.c&&free(e))put(e,s.t);else late.push(s.t)}
  else for(let i=0;i<cnt;i++)late.push(box&&L.keep?spots[i].t:null);
  if(late.length){const es=coast(g,zoneOk);
    for(const t of late){let c=es.filter(free);if(!c.length)break;if(B.tidy)c=least(c,e=>B.fish.reduce((s,f)=>s+crowd(f,e),0)); // spread out: best of a few random picks
      const pos=e=>[e.c.x+DIR[e.d][0]/2,(e.c.y+DIR[e.d][1]/2)*1.73],dist=e=>out.length?Math.min(...out.map(q=>{const a=pos(e),b=pos(q);return Math.hypot(a[0]-b[0],a[1]-b[1])})):1;
      let best=null,bd=-1;for(let i=0;i<5;i++){const e=pick(c,r),d=dist(e);if(d>bd){bd=d;best=e}}put(best,t)}}
  let types;const n=out.length;
  if(box&&L.keep){const sp=shuffle('WLGBO'.split(''),r);out.forEach(h=>{if(h.t==='*')h.t=sp.pop()})}
  else if(drawn)types=null;
  else if(box){types=L.harbTypes?shuffle(L.harbTypes.split(''),r):spots.every(s=>s.t)?spots.map(s=>s.t):n===8?'WLGBO???'.split(''):'WLGBO????'.split('');
    if(L.harbPlus)types=[...types.slice(0,n-L.harbPlus.length),...L.harbPlus];types=shuffle(types,r);out.forEach((h,i)=>h.t=types[i])}
  else{types=five&&n>9?'WLLGBO?????'.split(''):n===6?'WLGBO?'.split(''):n===8?'WLGBO???'.split(''):'WLGBO????'.split('');types=shuffle(types.slice(0,n),r);out.forEach((h,i)=>h.t=types[i])}
  B.harbors=out}

function placeFish(g,B,o,r,L){
  const five=o.players==='5-6',nums=shuffle(five?[4,5,5,6,8,9,9,10]:[4,5,6,8,9,10],r);
  const xs=new Set(B.x.map(e=>ends(e).sort().join('|')));
  // a fishing ground fills a notch: two coastal sides of two different hexes meeting at one corner
  const es=coast(g),by=new Map();es.forEach(e=>{const[a,b]=ends(e);(by.get(a)||by.set(a,[]).get(a)).push(e);(by.get(b)||by.set(b,[]).get(b)).push(e)});
  const all=[];for(const[v,l]of by)if(l.length===2&&l[0].c!==l[1].c&&!l.some(e=>xs.has(ends(e).sort().join('|')))){const s=[key(l[0].c.x+DIR[l[0].d][0],l[0].c.y+DIR[l[0].d][1]),key(l[1].c.x+DIR[l[1].d][0],l[1].c.y+DIR[l[1].d][1])];if(s[0]===s[1])all.push({v,l,sea:s[0].split(',').map(Number),pts:[...new Set(l.flatMap(ends))]})}
  const sides=f=>f.l.map(e=>ends(e).sort().join('|')),hs=new Set(B.harbors.map(h=>ends(h).sort().join('|')));
  const used=new Set(),free=f=>sides(f).every(s=>!hs.has(s)&&!used.has(s))&&!B.fish.some(q=>q.sea.join()===f.sea.join());
  const put=(f,n)=>{sides(f).forEach(s=>used.add(s));B.fish.push({...f,n})};
  const pos=f=>f.v.split(',').map(Number),far=f=>B.fish.length?Math.min(...B.fish.map(q=>{const a=pos(f),b=pos(q);return Math.hypot((a[0]-b[0])*.87,(a[1]-b[1])*.5)})):1;
  const add=(ok,n)=>{let c=all.filter(f=>free(f)&&ok(f));if(!c.length)return false;if(B.tidy)c=least(c,f=>cramped(B,f));let best=null,bd=-1;for(let i=0;i<8;i++){const f=pick(c,r),d=far(f);if(d>bd){bd=d;best=f}}put(best,n);return true};
  const isl=islands(g).map(a=>new Set(a)),on=k=>f=>f.l.every(e=>isl[k].has(e.c));let miss=0;
  const go=(ok,n)=>{if(!add(ok,n)&&!add(()=>true,n))miss++};
  if(o.map==='base')(five?VEES56:VEES).forEach((p,i)=>{const a=p.map(k=>five?[k.r,k.c,k.d]:RING[k]),f=all.find(q=>q.l.every(e=>a.some(z=>z[0]===e.c.r&&z[1]===e.c.c&&z[2]===e.d)));if(f&&free(f))put(f,nums[i]);else go(()=>true,nums[i])});
  else if(o.map==='four'){const s=shuffle([2,3],r),b=shuffle([0,1],r);go(on(s[0]),4);go(on(s[0]),8);go(on(s[1]),6);go(on(s[1]),10);go(on(b[0]),5);go(on(b[1]),9)}
  else if(o.map==='cloth')nums.forEach((n,i)=>go(on(i%2),n));
  else if('heading tribe fog'.includes(o.map)&&o.map!=='fog')nums.forEach(n=>go(on(0),n));
  else if(o.map==='desert'&&B.tidy){ // the starting coast has few clear spots, so it gets up to three of them first
    const away=new Set(L.foreign.map(q=>flatId(q).join())),home=f=>f.l.every(e=>isl[0].has(e.c)&&!away.has([e.c.r,e.c.c].join()))&&!cramped(B,f);
    nums.forEach((n,i)=>{if(!(i<3&&add(home,n)))go(()=>true,n)})}
  else nums.forEach(n=>go(()=>true,n));
  if(miss)B.notes.push(miss+' fishing ground'+(miss>1?'s':'')+' had no free stretch of coast. Place '+(miss>1?'them':'it')+' by agreement or generate again.')}

function inventory(B){const t={},n={};B.g.cells.forEach(c=>{if(c.t==='?')return;if(!c.river)t[c.t]=(t[c.t]||0)+1;c.n.forEach(v=>n[v]=(n[v]||0)+1)});B.villages.forEach(v=>n[v.n]=(n[v.n]||0)+1);return{t,n}}
root.Engine={corner,hasHarb,seaId,SETS:DATA.SETS,SRC:DATA.SRC,XM,generate,ruling,MAPS,TB,PLAY,SEA,SHEET,grid,islands,isLand,isSea,neigh,ends,CPOS,CORNERS,DIR,DN,inventory,issues,order};
if(typeof module!=='undefined')module.exports=root.Engine;
})(typeof window!=='undefined'?window:globalThis);
