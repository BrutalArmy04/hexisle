/* Checks prep.js on every playable setup: nothing blank, nothing listed twice, and nothing both used and left in the box.
   node test-prep.js */
const E=require('./engine.js'),prep=require('./prep.js');
const bad={},fail=(k,m)=>{(bad[k]??={})[m]=1};let n=0;
const TBS=['','F','R','M','B','T','FR','FM','FB','FT','RB','RM','RT','MB','MT','BT'];
for(const map in E.MAPS)for(const players of E.MAPS[map].players)for(const ck of[false,true])for(const tb of TBS)for(const ev of[false,true])for(const hm of[false,true]){
  const o={map,players,ck,tb,ev,hm,red:true,same:true,seed:'p'};if(E.ruling(o).status==='no')continue;n++;
  const B=E.generate(o),p=prep(o,B),k=`${map} ${players} ${tb||'-'}${ck?' ck':''}${ev?' ev':''}`,used=[...p.board,...p.beside,...p.each],all=[...used,...p.out],text=used.join('; ');
  if(!p.beside.length||!p.each.length)fail(k,'empty list');
  if(all.some(q=>!q||/undefined|NaN|null|\b0 /.test(q)))fail(k,'broken text');
  if(new Set(all).size!==all.length)fail(k,'listed twice');
  for(const w of['Longest Road','Largest Army','Pirate ship','Robber'])if(p.out.some(q=>q.startsWith(w))===used.some(q=>q.includes(w)&&!q.includes('sea robber')&&!q.includes('Sea Robber'))&&!(w==='Pirate ship'&&!p.out.includes(w)))fail(k,w+' both used and left out, or missing');
  if(p.out.includes('Base game development cards')&&/(^|; )Resource cards(,| and) development cards/.test(text))fail(k,'development cards both used and left out');
  const h=(p.board.find(q=>/^\d+ harbour/.test(q))||'0').match(/^\d+/)[0];if(+h!==B.harbors.length)fail(k,'harbour count');
  if(ck&&!/progress card|linked sheet/.test(text))fail(k,'no Cities & Knights pieces');
}
console.log(n+' setups');console.log('FAIL',JSON.stringify(bad));
