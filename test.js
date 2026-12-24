const E=require('./engine.js');let boards=0,bad={},info={};
const note=(k,m)=>{(bad[k]??={})[m]=(bad[k][m]||0)+1};
const TABLE={ // rulebook component tables: terrain (incl. sea), discs
 heading3:['~13 Y2 G4 B4 O4 L5 W3','2:1 3:2 4:3 5:3 6:2 8:3 9:2 10:3 11:2 12:1'],heading4:['~14 D1 Y2 G5 B5 O5 L5 W5','2:2 3:3 4:3 5:3 6:3 8:3 9:3 10:3 11:3 12:1'],
 four3:['~15 G4 B4 O4 L4 W4','2:1 3:2 4:2 5:3 6:2 8:2 9:3 10:2 11:2 12:1'],four4:['~12 G5 B4 O4 L5 W5','2:1 3:2 4:3 5:3 6:2 8:2 9:3 10:3 11:3 12:1'],
 fog3:['~16 G2 B2 O2 L4 W4',null],fog4:['~13 G3 B3 O3 L4 W4','2:1 3:2 4:2 5:2 6:2 8:2 9:2 10:2 11:1 12:1'],
 desert3:['~10 D3 Y2 G4 B3 O4 L4 W5',null],desert4:['~12 D3 Y2 G5 B5 O5 L5 W5','2:1 3:3 4:3 5:3 6:3 8:3 9:3 10:3 11:3 12:2'],
 tribe:['~19 D3 Y2 G5 B5 O5 L5 W5','2:1 3:2 4:2 5:2 6:2 8:2 9:2 10:2 11:2 12:1'],cloth:['~18 D2 Y2 G5 B3 O4 L4 W4','2:2 3:3 4:3 5:3 6:3 8:3 9:3 10:3 11:3 12:2'],
 pirates:['~19 D3 Y2 G5 B5 O5 L5 W5','2:1 3:2 4:3 5:3 6:3 8:3 9:3 10:3 11:2 12:1'],wonders:['~19 D3 Y2 G5 B5 O5 L5 W5','2:2 3:3 4:3 5:3 6:3 8:3 9:3 10:3 11:3 12:1'],heading56:['~16 Y3 G7 B7 O7 L7 W7 D2','2:3 3:4 4:4 5:4 6:4 8:4 9:4 10:4 11:4 12:3'],four56:['~24 G6 B6 O6 L7 W7','2:2 3:3 4:4 5:4 6:4 8:3 9:4 10:4 11:2 12:2'],
 fog56:['~12 D1 Y2 G5 B5 O5 L4 W4','2:1 3:3 4:3 5:2 6:3 8:3 9:2 10:3 11:3 12:2'],desert56:['~20 D5 Y3 G7 B7 O7 L7 W7','2:3 3:4 4:4 5:4 6:4 8:4 9:4 10:4 11:4 12:3'],
 tribe56:['~22 D4 Y3 G7 B7 O6 L7 W7','2:1 3:4 4:4 5:4 6:3 8:3 9:3 10:3 11:3 12:1'],cloth56:['~24 D4 Y2 G6 B4 O5 L5 W6','2:3 3:4 4:4 5:4 6:4 8:4 9:4 10:4 11:4 12:3'],
 pirates56:['~26 D5 Y4 G5 B4 O7 L6 W6','2:1 3:4 4:4 5:4 6:4 8:4 9:3 10:3 11:4 12:1'],wonders56:['~24 D4 Y3 G6 B6 O6 L7 W7','2:2 3:3 4:4 5:4 6:4 8:4 9:4 10:4 11:4 12:2'],world56:['~21 D3 Y4 G7 B7 O7 L7 W7',null],
 world:['~19 G5 B4 O4 L5 W5','2:1 3:3 4:3 5:3 6:2 8:2 9:3 10:3 11:2 12:1']};
for(const map in E.MAPS)for(const players of E.MAPS[map].players){const tbs=['','F','R','M','B','T'];if(map==='base')tbs.push('FR','FM','FB','FT','RB','RM','RT','MB','MT','BT');
 for(const tb of tbs)for(const ck of[false,true])for(const v of[{},{printed:1},{freeHarbors:1},{spiral:1},{twin:1,low:1}]){
  const o={map,players,tb,ck,...v};if(E.ruling(o).status==='no')continue;const sid=map!=='base'&&!E.XM[map]?E.seaId(map,players):map;const bx=E.XM[map]&&(E.XM[map].boards[players]||E.XM[map].boards.all);const k=map+players+' '+(tb||'-')+(ck?'+ck':'')+' '+Object.keys(v);
  for(let s=0;s<(v.printed?3:+process.argv[2]||25);s++){let b;try{b=E.generate({...o,seed:'t'+s})}catch(e){note(k,e.message);break}boards++;const g=b.g,inv=E.inventory(b);
   const again=E.generate({...o,seed:'t'+s});if(JSON.stringify(again.g.cells)!==JSON.stringify(g.cells))note(k,'not repeatable');
   if(bx&&bx.table)for(const q of bx.table.split(' '))if((inv.t[q[0]]||0)!==+q.slice(1))note(k,'terrain '+q+' got '+(inv.t[q[0]]||0));
   if(!bx)for(const c of g.cells){if('WLGBOY'.includes(c.t)!==(c.n.length>0)&&!(['tribe','cloth','pirates'].includes(map)&&!c.n.length)&&!('QCA'.includes(c.t)))note(k,'disc/terrain mismatch '+c.t+c.n)}
   if(!tb&&TABLE[sid]&&map!=='base'){const[T,N]=TABLE[sid];
     for(const q of T.split(' '))if((inv.t[q[0]]||0)!==+q.slice(1))note(k,'terrain '+q+' got '+inv.t[q[0]]);if(N)for(const q of N.split(' ')){const[a,c]=q.split(':');if((inv.n[a]||0)!==+c)note(k,'disc '+q+' got '+inv.n[a])}}
   const lockB=tb.includes('B')||tb==='T'&&players==='5-6'||bx&&bx.fixNum;if(b.issues.red&&!v.printed&&!v.spiral&&!lockB)note(k,'red touch');
   if(b.issues.red&&lockB)(info[k+' red']??=0,info[k+' red']++);if(v.spiral&&b.issues.red)(info[k+' red']??=0,info[k+' red']++);
   if(!v.printed)(info['same '+map+players+tb]??=0,info['same '+map+players+tb]+=b.issues.same);
   const want=bx?(bx.harb?bx.harb.split(' ').length:0):map==='base'?(players==='5-6'?11:9):map==='world'?(players==='5-6'?11:9):E.SEA[sid].harb.length-(E.SEA[sid].spare||0);
   if(b.harbors.length!==want&&!(map==='heading'&&tb==='T'))note(k,'harbors '+b.harbors.length);
   for(const h of b.harbors)if(!E.isLand(h.c)||!E.isSea(g.nb(h.c,h.d)))note(k,'harbor off coast');
   const vs=b.harbors.flatMap(h=>E.ends(h));if(new Set(vs).size!==vs.length)note(k,'harbors touch');
   if(tb.includes('F')&&b.fish.length!==(players==='5-6'?8:6))note(k,'fish '+b.fish.length);
   for(const l of b.rivers){const c=l.map(q=>g.rc(...q));if(c.some((q,i)=>q.t!=='OBLS'[i]&&!(l.length===3&&(q.t==='OBS'[i]||q.t==='OLL'[i]))))note(k,'river tiles '+c.map(q=>q.t));for(let i=1;i<c.length;i++)if(!E.neigh(g,c[i]).includes(c[i-1]))note(k,'river broken')}
   if(bx&&bx.dragons&&b.marks.filter(m=>m.k==='dragon').length!==19)note(k,'dragons');for(const m of b.marks)if(m.k!=='ship'&&!m.c)note(k,'mark off board '+m.k);
   if(bx){const sum=q=>b.marks.filter(m=>m.k===q).reduce((s,m)=>s+m.v,0);for(const q of['amber','wine'])if(bx[q]){const w=bx[q].split(' ').reduce((s,z)=>s+ +z.split(':').pop(),0);if(sum(q)!==w||w>32)note(k,q+' '+sum(q)+'/'+w)}
     for(const m of b.marks){if(m.k==='wine'&&!'GB'.includes(m.c.t))note(k,'wine on '+m.c.t);if(m.k==='isle'&&m.c.t!=='O')note(k,'castaway on '+m.c.t);if(m.k==='stat'&&(!E.isLand(m.c)||g.nb(m.c,m.d)))note(k,'station not on frame');if(m.k==='road'){const v=E.ends({c:m.c,d:m.d}),st=b.marks.filter(z=>z.k==='start').map(z=>E.corner?E.corner(z.c,z.i):null);if(st[0]&&!v.some(z=>st.includes(z)))note(k,'road without settlement')}if(m.k==='block'&&!g.nb(m.c,m.d))note(k,'block off board')}}
   if(b.rivers.length===2){const[x,y]=b.rivers.map(l=>l.map(q=>g.rc(...q)));if(x.some(q=>E.neigh(g,q).some(z=>y.includes(z))))note('rivers touch '+map+players+tb,'x')}
   if(tb.includes('B')&&map==='base'&&players!=='5-6'){const co=g.cells.filter(c=>c.n.length&&E.neigh(g,c).length<6).flatMap(c=>c.n);if(new Set(co).size!==co.length)note(k,'coast repeats '+co)}
   for(const c of g.cells)if(c.t==='Y'&&map!=='wonders'&&map!=='tribe'&&!(bx&&c.pin==='!')&&!v.printed&&c.n.some(n=>n===6||n===8))note(k,'red on gold');
   if(c=g.cells.find(c=>c.t==='K'),c&&E.neigh(g,c).filter(E.isLand).length<6)note(k,'lake on coast');
  }}}
var c;console.log('boards',boards);console.log('FAIL',JSON.stringify(bad,null,1));console.log(JSON.stringify(info));
