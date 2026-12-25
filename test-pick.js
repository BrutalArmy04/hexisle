/* Checks pick.js. The rules below are written out again from the brief on purpose, so a mistake in pick.js cannot hide itself.
   node test-pick.js          everything
   node test-pick.js 2/6      the second of six parts of the box combinations, to run parts side by side
   node test-pick.js odds     20,000 random picks for six collections; odds3 runs only the third */
const E=require('./engine.js'),P=require('./pick.js');
const arg=process.argv[2]||'',bad={},fail=(k,m)=>{(bad[k]??={})[m]=(bad[k][m]||0)+1};
const LV=['never','maybe','always'],TBS=['','F','R','M','B','T','FR','FM','FB','FT','RB','RM','RT','MB','MT','BT'];
const KEYS=['sea','ck','tb','ep','tda','sr','lc','lost','base56','sea56','ck56','tb56'];
const setOf=m=>E.MAPS[m].set;

/* ---------- The brief, a second time ---------- */
function boxesFor(o){const s=setOf(o.map),n=new Set();
  if(s==='sea'||s==='tda'||s==='sr'||s==='lost'&&o.map!=='fogmountain')n.add('sea');
  if(s!=='base'&&s!=='sea')n.add(s);
  if(s==='lc'||o.map==='canal'||o.map==='enchanted'||o.ck)n.add('ck');
  if(o.tb)n.add('tb');
  if(o.players==='5-6'){for(const k of['sea','ck','tb'])if(n.has(k))n.add(k+'56');n.add('base56')}
  if(o.hm||o.ev||o.fr)n.add('tb');return[...n]}
const legal=o=>{const s=E.ruling(o).status;return s==='ok'||s==='fan'||s==='gap'&&setOf(o.map)==='sr'&&o.ck};
const seats=(map,p)=>E.MAPS[map].players.find(q=>q===p||p!=='5-6'&&(q==='3-4'||q==='2-4'));
const BOARDS={}; // every board that may be picked, with the boxes it needs as bits
for(const p of['3','4','5-6']){BOARDS[p]=[];for(const map in E.MAPS){const players=seats(map,p);if(!players)continue;
  for(const tb of TBS)for(const ck of[false,true]){const o={map,players,tb,ck};if(legal(o))BOARDS[p].push({...o,bits:boxesFor(o).reduce((b,k)=>b|1<<KEYS.indexOf(k),0)})}}}
const id=o=>[o.map,o.players,o.tb,o.ck?1:0].join();

/* walks every branch of the dice, with the chance of each */
function every(run,seen){const todo=[[]];while(todo.length){const path=todo.pop();let i=0,chance=1;
  const step=(n,p)=>{if(i===path.length){for(let j=n-1;j>0;j--)if(p(j)>0)todo.push([...path.slice(0,i),j]);path.push(0)}const v=path[i++];chance*=p(v);return v};
  const res=run({chance:q=>step(2,v=>v?q:1-q)===1,index:n=>step(n,()=>1/n),weighted:w=>step(w.length,v=>w[v])});if(chance>0)seen(res,chance)}}

function combos(part,parts){let n=0,picks=0,empty=0;
  for(let mask=0;mask<1<<KEYS.length;mask++){if((mask*40503>>>4)%parts!==part-1)continue;const boxes={}; // scattered, so every part gets a fair mix
    KEYS.forEach((k,i)=>boxes[k]=!!(mask>>i&1));
    for(const p of['3','4','5-6']){const mine=BOARDS[p].filter(b=>(b.bits&~mask)===0),ids=new Set(mine.map(id));
      for(const ck of LV)for(const tb of LV){n++;const set={ck,tb},C=boxes.ck?ck:'never',T=boxes.tb?tb:'never',k=`${p} ck=${ck} tb=${tb}`;
        // an add-on whose box is not owned has no setting, so it counts as Never
        const want=new Set(mine.filter(b=>!(C==='never'&&b.ck||C==='always'&&!b.ck||T==='never'&&b.tb||T==='always'&&!b.tb)).filter(b=>b.tb.length<2).map(b=>b.map+':'+(b.map==='base'?b.tb:'')));
        const pool=P.pool(p,set,boxes),got=new Set(pool.map(e=>e.key));
        if(got.size!==pool.length)fail(k,'scenario twice in the pool');
        for(const w of want)if(!got.has(w))fail(k,'missing '+w);for(const g of got)if(!want.has(g))fail(k,'should not be there '+g);
        if(!want.size){empty++;if(P.pick(p,set,boxes)!==null)fail(k,'picked although nothing fits');if(P.whyNot(p,set,boxes).length<20)fail(k,'no reason given')}
        else if(!P.pick(p,set,boxes))fail(k,'nothing fits, but something does');
        for(const e of pool)every(d=>P.finish(e,set,boxes,d),({o})=>{picks++;
          if(!ids.has(id(o)))fail(k,'unowned or disallowed '+id(o));
          if(C==='never'&&o.ck||T==='never'&&o.tb)fail(k,'Never broken '+id(o));
          if(C==='always'&&!o.ck||T==='always'&&!o.tb)fail(k,'Always broken '+id(o));
          if(o.map!==e.map||e.first&&!o.tb.includes(e.first))fail(k,'lost the scenario '+id(o));
          if(o.map==='base'&&!e.first&&o.tb)fail(k,'plain island got a scenario');
          if(o.hm||o.ev||o.fr)fail(k,'mode on by default')})}}}
  console.log(`box combinations: ${n} settings, ${picks} different outcomes, ${empty} with nothing that fits`)}

function modes(){let n=0;const all={};
  for(const p in BOARDS)for(const b of BOARDS[p]){const o={map:b.map,players:b.players,tb:b.tb,ck:b.ck},s=setOf(o.map),k=id(o);if(all[k])continue;all[k]=1;
    for(const v of[{},{printed:true},{freeHarbors:true}]){const g=E.generate({...o,...v,seed:'q'+n});if(!!g.robber!==P.hasRobber(o))fail(k,'robber');if(g.harbors.length>0!==E.hasHarb(o.map))fail(k,'harbours')}
    const can={hm:E.hasHarb(o.map),ev:s!=='ep',fr:!o.ck&&!!E.generate({...o,seed:'r'}).robber};
    for(const hm of LV)for(const ev of LV)for(const fr of LV)for(const tbBox of[true,false]){n++;const set={ck:o.ck?'always':'never',tb:o.tb?'always':'never',hm,ev,fr},lv={hm,ev,fr},boxes={tb:tbBox};if(!tbBox&&o.tb)continue;
      const first=o.map==='base'?o.tb[0]||'':'',maybe=tbBox?['hm','ev','fr'].filter(m=>lv[m]==='maybe'&&can[m]):[],roll=s==='base'||s==='sea',count=[0,0,0,0];
      every(d=>P.finish({map:o.map,players:o.players,first,key:''},set,boxes,d),({o:q},c)=>{
        if(!o.tb&&q.tb)fail(k,'tb');if((s!=='base'||!o.tb)&&s!=='sea'&&id(q)!==k)fail(k,'board changed');
        const canQ={hm:can.hm,ev:can.ev,fr:!q.ck&&P.hasRobber(q)};let added=0;
        for(const m of['hm','ev','fr']){if(q[m]&&(!tbBox||!canQ[m]||lv[m]==='never'))fail(k,m+' where it is not allowed');if(tbBox&&lv[m]==='always'&&canQ[m]&&!q[m])fail(k,m+' Always broken');if(q[m]&&lv[m]==='maybe'){added++;if(!roll)fail(k,m+' rolled on '+s)}}
        count[added]+=c});
      // exact odds, where every outcome has the same modes to choose from
      if(!o.tb){const L=roll?maybe.length:0,W=P.ODDS.modes,wantN=[0,0,0,0];W.forEach((w,i)=>wantN[Math.min(i,L)]+=w);wantN.forEach((w,i)=>{if(Math.abs(w-count[i])>1e-9)fail(k,`mode odds ${i}: ${count[i]} not ${w}`)})}}}
  console.log('mode settings:',n)}

function links(){ // skipping the current scenario
  if(JSON.stringify(P.ODDS)!==JSON.stringify({ck:1/3,tb:1/3,secondTb:1/3,modes:[.75,.18,.05,.02]}))fail('odds','changed from the brief');
  for(let i=0;i<4000;i++){const a=P.pick('4',{},{}),b=P.pick('4',{},{},[a.key]);if(b.key===a.key)fail('repeat',a.key)}
  const only={sea:false,ep:false,tda:false,sr:false,lc:false,lost:false,ck:false,tb:false};if(P.pick('4',{},only,['base:']).key!=='base:')fail('repeat','the only scenario must stay possible');
  if(P.missing({map:'canal',players:'3',tb:'',ck:true},{}).length)fail('boxes','all ticked');
  for(const m in E.MAPS)if(!P.ownedPlayers(m,{}).length)fail('boxes','hidden with everything ticked '+m)}

function odds(only){const N=20000,pc=(a,b)=>b?(100*a/b).toFixed(1)+'%':'–',none=Object.fromEntries(KEYS.map(k=>[k,false]));
  const M={hm:'maybe',ev:'maybe',fr:'maybe'},runs=[
   ['Everything, 4 players',  '4',{...M},{}],
   ['Everything, 5-6 players','5-6',{...M},{}],
   ['Base + Seafarers + T&B, 3 players','3',{...M},{...none,sea:true,tb:true}],
   ['Base + C&K + T&B, 4 players','4',{...M},{...none,ck:true,tb:true}],
   ['Everything, T&B Always, 4 players','4',{...M,tb:'always'},{}],
   ['Everything, C&K Always, 4 players','4',{...M,ck:'always'},{}]];
  const near=(name,what,a,b,p)=>{if(b&&Math.abs(a/b-p)>4.5*Math.sqrt(p*(1-p)/b)+1e-9)fail(name,`${what}: ${pc(a,b)} not ${(100*p).toFixed(1)}%`)};
  for(const[name,p,set,boxes]of only?[runs[only-1]]:runs){const seen={},pool=P.pool(p,set,boxes),c={ck:0,ckF:0,ckN:0,tb:0,tbF:0,tbN:0,sec:0,secF:0,secN:0},m3=[0,0,0,0],mAll=[0,0,0,0],kinds={hm:0,ev:0,fr:0};let n3=0,last=[],allCk=0,allTb=0;
    for(let i=0;i<N;i++){const r=P.pick(p,set,boxes,last),o=r.o;last=[r.key];seen[r.key]=(seen[r.key]||0)+1;if(o.ck)allCk++;if(o.tb)allTb++;
      if(r.can.ck){c.ckN++;if(r.rolled.ck)c.ck++;if(o.ck)c.ckF++}
      const base=o.map==='base',q=base?'sec':'tb';if(r.can.tb){c[q+'N']++;if(r.rolled.tb)c[q]++;if(base?o.tb.length>1:o.tb)c[q+'F']++}
      const k=['hm','ev','fr'].filter(m=>o[m]);mAll[k.length]++;if(['hm','ev','fr'].every(m=>P.modeAllowed(o,m))&&['base','sea'].includes(setOf(o.map))){n3++;m3[k.length]++;if(k.length===1)kinds[k[0]]++}}
    const f=pool.map(e=>seen[e.key]||0),want=N/pool.length,chi=f.reduce((s,x)=>s+(x-want)**2/want,0),df=pool.length-1,lim=df+4.5*Math.sqrt(2*df)+6;if(chi>lim)fail(name,'scenario odds uneven, chi2 '+chi.toFixed(1)+' over '+lim.toFixed(1));
    near(name,'C&K rolled',c.ck,c.ckN,P.ODDS.ck);near(name,'T&B rolled',c.tb,c.tbN,P.ODDS.tb);near(name,'second T&B rolled',c.sec,c.secN,P.ODDS.secondTb);m3.forEach((x,i)=>near(name,i+' modes',x,n3,P.ODDS.modes[i]));for(const k in kinds)near(name,'single mode '+k,kinds[k],m3[1],1/3);
    console.log(`\n${name}: ${pool.length} scenarios, ${N} picks`);
    console.log(`  each scenario    ${pc(want,N)} expected, ${pc(Math.min(...f),N)} to ${pc(Math.max(...f),N)} seen (chi2 ${chi.toFixed(1)}, ${df} degrees of freedom)`);
    console.log(`  C&K              ${pc(allCk,N)} of all picks. Where it is a real Maybe: rolled ${pc(c.ck,c.ckN)}, on the table ${pc(c.ckF,c.ckN)}`);
    console.log(`  T&B              ${pc(allTb,N)} of all picks. Seafarers maps that take one: rolled ${pc(c.tb,c.tbN)}, on the table ${pc(c.tbF,c.tbN)}`);
    console.log(`  second T&B       rolled ${pc(c.sec,c.secN)}, on the table ${pc(c.secF,c.secN)}`);
    console.log(`  0/1/2/3 modes    ${m3.map(x=>pc(x,n3)).join(' / ')} where all three are allowed; ${mAll.map(x=>pc(x,N)).join(' / ')} of all picks`)}}

const part=/^(\d+)\/(\d+)$/.exec(arg);
if(part)combos(+part[1],+part[2]);else if(/^odds[1-6]?$/.test(arg))odds(+arg.slice(4));else if(arg==='modes'){modes();links()}else{combos(1,1);modes();links();odds()}
console.log('FAIL',JSON.stringify(bad,null,1));
if(Object.keys(bad).length)process.exitCode=1;
