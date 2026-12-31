/* Checks the rules briefs on every playable setup, and picks where a map, box or scenario is named.
   node test-brief.js */
const E=require('./engine.js'),brief=require('./brief.js'),P=require('./pick.js');
const bad={},fail=(k,m)=>{(bad[k]??={})[m]=(bad[k][m]||0)+1};let n=0,picks=0;
const TBS=['','F','R','M','B','T','FR','FM','FB','FT','RB','RM','RT','MB','MT','BT'];
for(const map in E.MAPS)for(const players of E.MAPS[map].players)for(const ck of[false,true])for(const tb of TBS){
  const o={map,players,ck,tb,hm:true,ev:true,fr:true,red:true,same:true,seed:'b'};if(E.ruling(o).status==='no')continue;n++;
  const B=E.generate(o),b=brief(o,B),k=`${map} ${players} ${tb}${ck?' ck':''}`,t=b.map(q=>q.title),text=JSON.stringify(b);
  if(/undefined|NaN|\[\]|""/.test(text)||b.some(q=>q.parts.some(p=>p.length!==2||!p[0]||!p[1].every(Boolean))))fail(k,'gap in the text');
  if(new Set(t).size!==t.length)fail(k,'part listed twice');
  for(const c of tb)if(!t.includes(E.TB[c]))fail(k,'missing '+c);
  if(B.ruling.vp!=null&&!text.includes('reach '+B.ruling.vp+' ')&&!text.includes('Reach '+B.ruling.vp+' '))fail(k,'points target');
  const w=brief.start(o,B),R=B.robber,X=E.XM[map],set=E.MAPS[map].set;
  if(!w.length||w.some(q=>!/^[A-Z][a-z ]+: .+\.$/.test(q))||!w.every(q=>b[0].parts[1][1].includes(q)))fail(k,'robber and pirate start');
  if(set!=='base'&&set!=='lc'&&set!=='lost'&&w.length!==2)fail(k,'pirate start missing');
  if(R&&R!=='beside'&&R.n.length&&!w[0].includes('with the '+R.n.join('/')))fail(k,'robber hex');
  if(map==='heading'&&!/[BT]/.test(tb)&&!B.pirate)fail(k,'pirate missing');
  if(map==='four'&&tb==='M'&&(B.pirate||!w[1].includes('beside the board')))fail(k,'pirate should wait beside the board');
  if(B.pirate){const c=B.g.at.get(B.pirate.x+','+B.pirate.y);if(c&&c.t!=='~'&&!c.fog&&c.t!=='?')fail(k,'pirate on land '+c.t)}
  if(map==='cloth'&&(R.t==='D'||!R.n.length))fail(k,'robber on a village island');
  if(map==='greater'&&players==='4'&&R.zz!=='m')fail(k,'robber off the home desert');
  if(!t.includes('Catan base rules'))fail(k,'missing the base rules');
  const h=b.flatMap(q=>q.parts.map(p=>q.title+'/'+p[0]));if(new Set(h).size!==h.length)fail(k,'heading listed twice');
  if(ck&&!t.includes('Cities & Knights rules'))fail(k,'missing Cities & Knights');
}
const maps=['',...Object.keys(E.SETS).map(k=>'set:'+k),...Object.keys(E.MAPS).map(k=>'map:'+k)],LV=['never','maybe','always'];
for(const map of maps)for(const scenario of['',...'FRMBT'])for(const players of['3','4','5-6'])for(const ck of LV)for(const tb of LV){
  const set={map,scenario,ck,tb},k=JSON.stringify(set)+players,pool=P.pool(players,set,{});
  if(!pool.length){if(P.pick(players,set,{})||P.whyNot(players,set,{}).length<25)fail(k,'no reason given');continue}
  for(let i=0;i<6;i++){const o=P.pick(players,set,{}).o;picks++;
    if(!P.allowed(o,{}))fail(k,'not allowed');
    if(map.startsWith('set:')&&E.MAPS[o.map].set!==map.slice(4)||map.startsWith('map:')&&o.map!==map.slice(4))fail(k,'wrong map '+o.map);
    if(scenario&&o.tb!==scenario)fail(k,'not the named scenario');
    const must=E.XM[o.map]&&E.XM[o.map].ckOnly;if(ck==='always'&&!o.ck||ck==='never'&&o.ck&&!(must&&map==='map:'+o.map))fail(k,'Cities & Knights setting');
    if(!scenario&&(tb==='always'&&!o.tb||tb==='never'&&o.tb))fail(k,'T&B setting')}}
console.log(n+' briefs, '+picks+' named picks');console.log('FAIL',JSON.stringify(bad));
