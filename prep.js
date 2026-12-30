/* What to take out of the boxes for a board: everything except the hexes and number discs, which the page already counts.
   Counts come from the rulebooks. 5-6 player counts are left out where the 5-6 books don't repeat them. No DOM. */
(function(root){
'use strict';
const E=root.Engine||require('./engine.js');
const RES={W:'wood',L:'wool',G:'grain',B:'brick',O:'ore'};
const many=(n,s)=>n+' '+s+(n===1?'':'s');
const CHITS={heading:[18,24],four:[18,24],desert:[24,32]}; // for 3 and 4 players

function prep(o,B){
  const X=E.XM[o.map],set=E.MAPS[o.map].set,tb=o.tb||'',has=k=>tb.includes(k),big=o.players==='5-6',three=o.players==='3';
  const board=[],beside=[],each=[],out=[],ships=set!=='base'&&set!=='lc'&&set!=='ep'&&o.map!=='robbers1'&&o.map!=='robbers2'&&o.map!=='fogmountain';
  const ownSheet=o.ck&&(set==='sr'||set==='ep'),ck=!ownSheet&&(o.ck||!!(X&&X.ckOnly)),ep=set==='ep',lc=set==='lc';

  /* pieces everyone knows */
  if(ep)each.push('5 settlements, 15 roads, 4 harbour settlements, 3 ships, 2 settlers and 2 gold'+(o.map==='ep1'?'':', plus 9 crews and a pirate ship'));
  else each.push('5 settlements, '+(o.map==='greater'?'8':'4')+' cities and 15 roads'+(ships?', plus 15 ships':/robbers[12]/.test(o.map)?', plus 5 ships':''));

  /* harbours, robber, pirate */
  const h=B.harbors,n31=h.filter(q=>q.t==='?').length,two=h.filter(q=>q.t!=='?').map(q=>RES[q.t]);
  if(h.length)board.push(many(h.length,'harbour')+': '+[n31?n31+' at 3:1':'',two.length?two.length+' at 2:1 ('+two.sort().join(', ')+')':''].filter(Boolean).join(' and '));
  const R=B.robber,onSet=R&&R!=='beside'&&R.t;
  if(onSet)board.push('Robber, on the '+({D:'desert',S:'swamp',K:'lake',H:'watering hole'}[R.t]||({W:'forest',L:'pasture',G:'fields',B:'hills',O:'mountains'}[R.t]||'marked')+(R.n.length?' hex with the '+R.n.join('/'):' hex')));
  else if(R==='beside')beside.push('Robber');
  else if(o.map==='conquer3')beside.push('Robber, on the frame');
  else out.push('Robber');
  if(B.pirate)board.push('Pirate ship, on the marked sea hex');else if(set==='sea'&&o.map!=='world'||set==='tda')out.push('Pirate ship');
  if(o.map==='world')beside.push('Pirate ship, on the frame until it first moves');

  /* cards */
  const ownDeck=has('B')||has('T'),noDev=ck||ep||ownDeck,noArmy=ck||ep||has('B')||o.map==='pirates',noRoad=ep||has('T')||o.map==='pirates';
  beside.push('Resource cards'+(noDev?'':', development cards')+' and dice'+(o.ev?ck?' (the event die and red die only)':', which stay in the box while you use event cards':''));
  if(o.ev&&!ck)beside[beside.length-1]='Resource cards'+(noDev?'':' and development cards');
  const cards=[noRoad?'':'Longest Road',noArmy?'':'Largest Army'].filter(Boolean);if(cards.length)beside.push(cards.join(' and '));
  const gone=[noDev?'Base game development cards':'',noRoad?'Longest Road':'',noArmy?'Largest Army':''].filter(Boolean);out.push(...gone);

  /* Seafarers */
  const c=CHITS[o.map];if(c)beside.push((big?'Catan chits':c[three?0:1]+' Catan chits')+' for the island bonuses, 2 per bonus');
  if(o.map==='tribe'){board.push(big?'Catan chits on the marked coasts':'8 Catan chits on the marked coasts',big?'Development cards face down on the marked spots':'4 development cards face down on the marked spots')}
  if(o.map==='cloth'){board.push('5 Catan chits as cloth on each village');beside.push('More Catan chits as the cloth supply')}
  if(o.map==='pirates'){board.push('Pirate fortresses: 3 Catan chits each, with a settlement of that player’s colour on top','One settlement and one ship per colour on the marked starting spots')}
  if(o.map==='wonders'){beside.push('5 wonder cards, copied or cut out of the rulebook',big?'More Catan chits as a supply':'10 Catan chits as a supply');each.push('1 Catan chit to mark your wonder level')}
  if(o.map==='world')beside.push((big?'':'16 ')+'Catan chits for the island bonuses');
  if(o.map==='fog')board.push('Face-down stack of hexes on the fog area');if(o.map==='fog')beside.push('Face-down stack of number discs for the fog area');

  /* Treasures, Dragons & Adventurers */
  if(o.map==='treasure'){board.push('15 treasure tokens, on the marked corners');beside.push('The other 5 treasure tokens, face down','20 Catan chits for the island bonuses')}
  if(o.map==='unknown'){board.push((three?'17':'20')+' treasure tokens, chest side up'+(three?' (take out 3 at random)':''));beside.push('The five 2:1 harbours, earned with treasures')}
  if(o.map==='greater')beside.push('Face-down supply of number discs for the outer islands');
  if(o.map==='dragons')beside.push('18 dragons');
  if(o.map==='canal'){board.push('18 Catan chits, where marked');beside.push('9 canal pieces')}
  if(o.map==='enchanted')board.push('19 dragons, shuffled face down, one on each marked corner');

  /* Legend of the Sea Robbers */
  if(set==='sr'){beside.push('Overview tile, with one marker per player on the victory track','Catan chits');each.push('A building costs card and a personal overview card');
    if(o.map!=='robbers4')board.push('Starting settlement tokens on the marked corners');
    if(o.map==='robbers1'){board.push('Chest tokens from the 16, shuffled face down','Castaway tokens from the 12, shuffled face down');beside.push('The 4 friend cards for this chapter'+(three?', minus 1':''));each.push('3 ore miners and 1 outpost')}
    if(o.map==='robbers2'){board.push('Chest tokens from the 16, shuffled face down','12 gold field tokens in two shuffled groups of 6: “3 miners” on the far coast, “2 miners” behind','Bog iron tokens on the pastures (4 each if you skipped Chapter 1)');beside.push('Gold mining tile, with a marker per player beside its “1”','Nyala and the 5 friend cards for this chapter');each.push('3 gold miners and 1 outpost')}
    if(o.map==='robbers3'){board.push('Chest tokens from the 16, shuffled face down, with a sea robber ship on each');beside.push('16 sea robber cards, in two shuffled piles sorted by their backs','“Greatest Sea Robber Nemesis” card','The 4 friend cards for this chapter'+(three?', minus 1':''));each.push('1 ship tile, with your second marker on it')}
    if(o.map==='robbers4'){board.push('Two face-down stacks of undiscovered hexes, one per area','Sea robber ship, where marked');beside.push('4 number discs (5, 6, 8, 9), shuffled face down','30 spice cards, shuffled','16 chest tokens, shuffled face down','10 trade option cards','4 sea robber lair tokens, only needed after some Chapter 3 results');each.push('3 units')}
  }

  /* Legend of the Conquerors, always with Cities & Knights */
  if(lc){beside.push('Chapter tile, with the barbarian ship and one marker per player on it');each.push('2 personal overview cards');
    board.push('Starting settlement and road markers','Conquerors, as the book shows');
    if(o.map!=='conquer3'){board.push('4 landing markers','Direction token, with the yellow sword pointing east');beside.push('Direction die','18 new Politics cards');out.push('The Politics cards from Cities & Knights')}
    if(o.map!=='conquer2')board.push('5 trading stations at 2:1');
    if(o.map!=='conquer1'){board.push('Amber and wine tokens from the 32 of each, in the stacks shown');beside.push('The rest of the amber and wine','18 Battle cards, shuffled');each.push('1 foundry with a cannon on it, and 1 horse farm with a horse on it')}
    if(o.map==='conquer3')board.push('16 forts, shuffled face down, with conquerors in them',(three?'2':'3')+' roadblock markers');
    each.push(o.map==='conquer3'?'To place: 1 settlement, 1 city and 1 inactive basic knight':'To place: 2 settlements, 1 city, 1 city wall and 1 inactive basic knight')}

  /* Explorers & Pirates */
  if(ep){const m=[];if(o.map!=='ep1'){if('ep2 ep3 ep5'.includes(o.map)){m.push('Pirate Lairs');beside.push('6 pirate lair tokens, shuffled number side down')}if('ep3 ep4 ep5'.includes(o.map)){m.push('Fish for Catan');beside.push('6 fish hauls')}if('ep4 ep5'.includes(o.map)){m.push('Spices for Catan');beside.push('24 spice sacks')}}
    if(m.length){beside.push('Mission card and victory point card for '+m.join(', ').replace(/, ([^,]*)$/,' and $1'));each.push(many(m.length,'marker')+', one on the “S” of each mission card')}
    beside.push('All gold coins','Green and orange number disc stacks, face down and kept apart');board.push('Green and orange hex stacks, face down on their own areas');if(o.map!=='ep1'&&o.map!=='ep2')board.push('Council of Catan');if(!ownSheet)out.push('Cities')}

  /* fan maps */
  if(set==='lost'){if(o.map==='castaways')board.push('Castaway figures, where marked (any spare pieces will do)');if('wasteland andalusia drought nautilus'.includes(o.map))beside.push('Catan chits for the island bonuses')}

  /* Traders & Barbarians */
  const coins=()=>{if(!beside.some(q=>q.startsWith('Gold coins')))beside.push('Gold coins')};
  if(has('F')){board.push(many(B.fish.length,'fishing ground tile')+(B.g.cells.some(q=>q.t==='K')?' and the lake':''));beside.push('Fish tokens and the old boot, shuffled face down together'+(big?'':' (29 fish: 11 ones, 10 twos, 8 threes)'))}
  if(has('R')){board.push('The river pieces');coins();beside.push('Wealthiest Catanian tile');each.push('3 bridges and 1 Poor Catanian tile')}
  if(has('M'))beside.push(big?'Trade wagons for the trains':'22 trade wagons for the trains');
  if(has('B')){const n=B.barb.reduce((q,b)=>q+b.n,0),w=o.map==='wonders';if(n)board.push(w?'12 barbarians on each desert':many(n,'starting barbarian')+', where shown');
    if(big||n<36)beside.push(big?'The other barbarians':many(36-n,'barbarian'));coins();if(!ck)each.push('6 scenario knights')}
  if(has('T')){board.push(many(B.x.length,'× marker')+' on the blocked paths','3 barbarian figures, where shown');beside.push('Commodity tokens in three shuffled stacks, one by each trade hex');coins();each.push('1 wagon, 1 wagon board and 1 cube for it, in the leftmost hole',(has('R')?'3':'5')+' gold')}
  if(ownDeck&&!ck)beside.push(has('B')?'The Barbarian Attack development cards, shuffled':'The Traders & Barbarians development cards, shuffled');
  if(ownDeck&&ck)out.push('The scenario’s own development cards'+(has('B')?' and knights':''));

  /* Cities & Knights */
  if(ownSheet)beside.push('Cities & Knights pieces: follow the linked sheet for this mix');
  if(ck){const noShip=lc||has('B');beside.push('Commodity cards and the three progress card decks','3 metropolises, the merchant and the Defender of Catan cards');if(!(o.ev))beside.push('Event die');
    if(noShip)out.push('Barbarian tile'+(lc?'':' and barbarian ship'));else beside.push('Barbarian tile, with the ship on its first space');
    each.push('6 knights, 3 city walls and a development flip chart');if('canal enchanted'.includes(o.map))each.push('To place: 2 settlements and 1 city');else if(!lc&&!ownDeck)each.push('To place: 1 settlement and 1 city');out.push('Building cost cards')}

  /* modes */
  if(o.hm)beside.push('Harbormaster tile (“Strongest Ports” in newer boxes)');
  if(o.ev){beside.push('37 event cards: shuffle 36, deal 5 face down, put New Year on them, then the rest on top');out.push(ck?'Yellow die':'The two dice')}
  if(o.map==='pirates'&&!big)out.push('With 3 players: the white pieces'+(ownDeck?'':' and all victory point development cards. With 4, those cards count as Knights'));
  return{board,beside,each,out}
}
root.Prep=prep;if(typeof module!=='undefined')module.exports=prep;
})(typeof window!=='undefined'?window:globalThis);
