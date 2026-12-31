/* Boxes you own, what each board needs from them, and the random pick. No DOM. Works in the page (window.Picker) and in Node. */
(function (root) {
'use strict';
const E=root.Engine||require('./engine.js');

/* ---------- Odds. Change them here only ---------- */
const ODDS={
 ck:1/3,                    // C&K on "Maybe"
 tb:1/3,                    // T&B on "Maybe": a scenario on a Seafarers map
 secondTb:1/3,              // a second scenario on top of a picked one, base island
 modes:[.75,.18,.05,.02]    // how many of the "Maybe" modes to add: 0, 1, 2, 3
};

/* ---------- Boxes ---------- */
const BOXES={
 sea:{name:'Seafarers'},
 ck:{name:'Cities & Knights'},
 tb:{name:'Traders & Barbarians'},
 ep:{name:'Explorers & Pirates'},
 tda:{name:'Treasures, Dragons & Adventurers',note:'Needs Seafarers. The Great Canal and Enchanted Land also need Cities & Knights.'},
 sr:{name:'Legend of the Sea Robbers',note:'Needs Seafarers.'},
 lc:{name:'Legend of the Conquerors',note:'Needs Cities & Knights.'},
 lost:{name:'Fan-made maps',note:'Need Seafarers, except Fog Mountain.'}
};
const BIG={base:'base56',sea:'sea56',ck:'ck56',tb:'tb56'}; // separate 5-6 player boxes
const NEEDS={
 set:{base:[],sea:['sea'],tda:['tda','sea'],sr:['sr','sea'],lc:['lc','ck'],ep:['ep'],lost:['lost','sea']},
 map:{canal:['tda','sea','ck'],enchanted:['tda','sea','ck'],fogmountain:['lost']}, // instead of the set's list
 ck:['ck'],tb:['tb'],mode:['tb']
};
const boxName=k=>{const b=Object.keys(BIG).find(q=>BIG[q]===k);return b?(b==='base'?'Base game':BOXES[b].name)+' 5–6 players':BOXES[k].name};
const has=(boxes,k)=>boxes[k]!==false;
const uniq=a=>[...new Set(a)];
const big=(o,list)=>o.players==='5-6'?[...list,BIG.base,...list.map(k=>BIG[k]).filter(Boolean)]:list;
const mapNeeds=o=>uniq(big(o,NEEDS.map[o.map]||NEEDS.set[E.MAPS[o.map].set]));
const ckNeeds=o=>big(o,NEEDS.ck),tbNeeds=o=>big(o,NEEDS.tb);
// the modes add nothing to the board, so they never need a 5-6 box
const needs=o=>uniq([...mapNeeds(o),...(o.ck?ckNeeds(o):[]),...(o.tb?tbNeeds(o):[]),...(Object.keys(MODES).some(k=>o[k])?NEEDS.mode:[])]);
const missing=(o,boxes)=>needs(o).filter(k=>!has(boxes,k));
const owns=(list,boxes)=>list.every(k=>has(boxes,k));
const ownedPlayers=(map,boxes)=>E.MAPS[map].players.filter(players=>owns(mapNeeds({map,players}),boxes));

/* ---------- Modes ---------- */
const MODES={hm:{name:'Harbormaster',letter:'h'},ev:{name:'Event cards',letter:'e'},fr:{name:'Friendly Robber',letter:'f'}};
const robbers=new Map(); // the robber depends on the setup, never on the seed; the printed board is the quickest to deal
function hasRobber(o){const k=[o.map,o.players,E.order(o.tb||''),!!o.ck].join();
  if(!robbers.has(k))robbers.set(k,!!E.generate({map:o.map,players:o.players,tb:o.tb,ck:o.ck,printed:true,seed:'robber'}).robber);return robbers.get(k)}
const modeAllowed=(o,k)=>k==='hm'?E.hasHarb(o.map):k==='ev'?E.MAPS[o.map].set!=='ep':!o.ck&&hasRobber(o);

/* ---------- Random pick ---------- */
const DEFAULTS={ck:'maybe',tb:'maybe',hm:'never',ev:'never',fr:'never'};
const dice=(r=Math.random)=>({chance:p=>r()<p,index:n=>Math.floor(r()*n),weighted:w=>{let x=r(),i=0;while(i<w.length-1&&(x-=w[i])>=0)i++;return i}});
// Sea Robbers with C&K has an official sheet, though ruling() calls it a gap
function allowed(o,boxes){if(!owns(mapNeeds(o),boxes)||o.ck&&!owns(ckNeeds(o),boxes)||o.tb&&!owns(tbNeeds(o),boxes))return false;
  const s=E.ruling(o).status;return s==='ok'||s==='fan'||s==='gap'&&!!o.ck&&!o.tb&&E.MAPS[o.map].set==='sr'}
// A wish can also name what to play: map = 'set:<box>' or 'map:<id>', scenario = one T&B letter. Naming beats Never.
const effective=(set,boxes)=>{const s={...DEFAULTS,...set};if(!has(boxes,'ck'))s.ck='never';if(!has(boxes,'tb')){s.tb=s.hm=s.ev=s.fr='never';s.scenario=''}
  const X=E.XM[(s.map||'').slice(4)];if(s.ck==='never'&&has(boxes,'ck')&&s.map&&s.map.startsWith('map:')&&X&&X.ckOnly)s.ck='maybe';return s};
const wanted=(s,map)=>!s.map||(s.map.startsWith('set:')?E.MAPS[map].set===s.map.slice(4):map===s.map.slice(4));
const fits=(map,players)=>E.MAPS[map].players.find(p=>p===players||players!=='5-6'&&(p==='3-4'||p==='2-4'));
const ALL=[...'FRMBT'],keyOf=(map,first)=>map+':'+(first||'');
// every scenario on a board: used to avoid picking the same one again
const keysOf=o=>o.map==='base'&&o.tb?[...o.tb].map(k=>keyOf('base',k)):[keyOf(o.map)];

// players: '3', '4' or '5-6'. Returns {map, players, first}; first is the T&B scenario of a base island entry
function pool(players,set,boxes){const s=effective(set,boxes),out=[],cks={never:[false],maybe:[false,true],always:[true]}[s.ck];
  const add=(map,first,tbs)=>{const p=fits(map,players);if(p&&tbs.some(tb=>cks.some(ck=>allowed({map,players:p,tb,ck},boxes))))out.push({map,players:p,first,key:keyOf(map,first)})};
  for(const map in E.MAPS){if(!wanted(s,map))continue;
    if(s.scenario){add(map,map==='base'?s.scenario:'',[s.scenario]);continue}
    if(map!=='base')add(map,'',{never:[''],maybe:['',...ALL],always:ALL}[s.tb]);
    else{if(s.tb!=='always')add(map,'',['']);if(s.tb!=='never')ALL.forEach(k=>add(map,k,[k]))}}
  return out}

// turns a scenario from the pool into a full setup
function finish(e,set,boxes,d){const s=effective(set,boxes),{map,players,first}=e,sea=E.MAPS[map].set==='sea',ok=(tb,ck)=>allowed({map,players,tb,ck},boxes);
  const ckMust=s.ck==='always'||!!(E.XM[map]&&E.XM[map].ckOnly),tbMust=!first&&(s.tb==='always'||!!s.scenario);
  const more=ck=>(!first&&s.scenario?[s.scenario]:ALL).filter(k=>k!==first&&ok(E.order(first+k),ck));
  const ckCan=!ckMust&&s.ck==='maybe'&&(tbMust?more(true).length>0:ok(first,true));
  const tbCan=!tbMust&&!s.scenario&&(first||sea&&s.tb==='maybe')&&more(ckMust).length>0;
  const rolled={ck:ckCan&&d.chance(ODDS.ck),tb:tbCan&&d.chance(first?ODDS.secondTb:ODDS.tb)};
  let ck=ckMust||rolled.ck,add=tbMust||rolled.tb;
  if(rolled.ck&&rolled.tb&&!more(true).length){if(d.chance(.5))ck=false;else add=false}
  const opts=add?more(ck):[],o={map,players,tb:E.order(first+(add?opts[d.index(opts.length)]:'')),ck};
  Object.assign(o,pickModes(o,s,d));
  return{o,key:e.key,can:{ck:ckCan,tb:tbCan},rolled}}

function pickModes(o,set,d){const on={},open=[];
  for(const k in MODES){const okHere=set[k]!=='never'&&modeAllowed(o,k);on[k]=okHere&&set[k]==='always';if(okHere&&set[k]==='maybe')open.push(k)}
  if(open.length&&['base','sea'].includes(E.MAPS[o.map].set))for(let n=Math.min(d.weighted(ODDS.modes),open.length);n>0;n--)on[open.splice(d.index(open.length),1)[0]]=true;
  return on}

// skip: keys to avoid if anything else fits. Returns null when nothing fits
function pick(players,set,boxes,skip=[],d=dice()){const all=pool(players,set,boxes);if(!all.length)return null;
  const other=all.filter(e=>!skip.includes(e.key)),from=other.length?other:all;return finish(from[d.index(from.length)],set,boxes,d)}

// why the pool is empty, in words
function whyNot(players,set,boxes){const s=effective(set,boxes),n=players.replace('-','–'),out=[],lack=k=>players==='5-6'&&!has(boxes,BIG[k]);
  if(lack('base'))out.push(n+' players needs the base game’s 5–6 box, which you haven’t ticked.');
  for(const k of['ck','tb'])if(s[k]==='always'&&lack(k))out.push(BOXES[k].name+' is set to Always, but you haven’t ticked its 5–6 box.');
  const named=[s.scenario?E.TB[s.scenario]:'',s.map?s.map.startsWith('set:')?E.SETS[s.map.slice(4)].replace(' (fan-made)',''):E.MAPS[s.map.slice(4)].name:''].filter(Boolean);
  if(named.length&&!out.length)out.push('You chose '+named.join(' and ')+'. '+(pool(players,{...set,ck:'maybe',tb:'maybe'},boxes).length?'That doesn’t fit the Cities & Knights or T&B setting above.':'No official setup covers that for '+n+' players.'));
  else if(s.ck==='always'&&s.tb==='always')out.push('Cities & Knights and T&B scenario are both set to Always, but no official sheet combines them for '+n+' players.');
  return'Nothing fits. '+out.join(' ')}

root.Picker={ODDS,BOXES,BIG,NEEDS,MODES,DEFAULTS,boxName,has,mapNeeds,ckNeeds,tbNeeds,needs,missing,owns,ownedPlayers,hasRobber,modeAllowed,allowed,keysOf,pool,finish,pick,whyNot,dice};
if(typeof module!=='undefined')module.exports=root.Picker;
})(typeof window!=='undefined'?window:globalThis);
