/* Board data only. Transcribed from the published rulebooks (and, for "lost", catancollector.com).
   Row text: terrain letter + disc. Letters as in engine.js, plus V spice, N fish shoal, U council of Catan,
   P = dealt from a bag, ?a / ?b = face-down stack a or b.
   Marks on a cell: ! never moves, ^ terrain stays but its disc is shuffled, trailing * = second island (own shuffle).
   "@1" at the start of a row slides it half a hex to the right, "@-1" to the left.
   Harbour "rc:SIDE:type", corner mark "rc:corner" (0 = top, clockwise). flat = book prints it in columns. */
(function (root) {
'use strict';
const S=s=>s.trim().split(/\s*\|\s*/);
/* Seafarers for 5-6 players: columns left to right, as printed */
const SEA56={
 heading56:{cols:['Y5 ~ P P P ~ Y10','W2 ~ P P P P ~ ~','B4 ~ P P P P P ~ G3','~ P P P P P P ~','L8 ~ P P P P P ~ B12','O11 ~ P P P P ~ ~','Y9 ~ P P P ~ O6'],
  bag:'W6 L6 G6 B5 O5 D2',discs:[2,2,3,3,3,4,4,4,5,5,5,6,6,6,8,8,8,9,9,9,10,10,10,11,11,11,12,12],
  harb:'41:NW 52:N 22:NW 62:NE 13:NW 73:SE 14:SW 65:SE 25:S 46:SW 56:S',pirate:[4,8]},
 four56:{cols:['L5 O6 ~ L2 ~ B5 G2','W9 G12 ~ G5 O3 ~ B8 L9','~ B4 ~ ~ L8 W10 ~ W5 G6','~ ~ ~ ~ ~ ~ ~ ~','B11 G9 ~ L3 W4 ~ ~ W4 ~','W8 O10 ~ O11 B10 ~ G3 B10','L12 O4 ~ W6 ~ O9 L6'],
  harb:'20:N 11:SE 23:NW 15:NW 27:S 51:NW 61:SW 71:NE 73:SE 66:NW 76:SE',pirate:[4,-1]},
 fog56:{cols:['Y4 ? ? ? ? ? ? Y10','? ? ? ? ? ? ? ? ?','? ? ? ~ ~ ~ ~ ? ? ?','? ~ ~ W5 G11 L8 ~ ~ ?','? ~ W8 G9 B3 O12 G10 W3 ~ ?','~ G2 L4 O6 O10 L9 B12 W4 ~','B5 L6 O3 D B11 B8 O11 G6'],
  harb:'61:N 70:SE 53:NW 72:NE 44:SW 74:SE 56:SW 67:S 77:NE',pirate:[4,7],stack:['~12 Y1 G2 B2 O2 L3 W3',[2,2,3,4,5,5,6,8,9,9,10,11,12]]},
 desert56:{cols:['L6 ~ L8 G2 ~ Y4 ~ G9','B9 O11 ~ ~ ~ ~ ~ L11 W3','L12 G3 B12 O6 B11 O3 G9 ~ ~ O8','O4 W5 G10 B5 L10 W4 B8 ~ ~','~ ~ ~ G2 W8 L9 W10 ~ ~ Y10','W5 L2 D D D D D ~ ~','Y4 O6 B11 ~ W12 G5 O3 B6'],
  harb:'20:N 10:NW 21:SW 32:SW 40:NE 42:NE 34:NW 36:NW 46:SW 56:S',pirate:[1,6],
  foreign:'12 13 15 17 27 28 39 59 60 61 70 71 72 74 75 76 77'},
 tribe56:{cols:['D D ~ O B ~ G Y','~ ~ ~ ~ ~ ~ ~ ~ ~','W6 O4 G9 B8 W11 O3 L4 G6 W3 O6','W11 L12 W5 G10 L5 B9 G2 L9 B10','G3 B5 O11 L8 B4 W10 G4 B3 W8 O5','~ ~ ~ ~ ~ ~ ~ ~ ~','D D ~ Y Y ~ L L'],
  harb:'10:NW 11:SW 14:SW 16:NW 71:SE 73:NE 76:SE 77:SE',pirate:[1,2],mild:'39 48 59',
  vp:'11:NW 13:SW 14:NW 16:SW 17:SW 70:NE 71:NE 73:SE 74:NE 76:NE',card:'10:N 70:N 13:NW 74:SE 17:S 77:S'},
 cloth56:{cols:['L10 W6 O5 W11 W8 G10 B6','B9 G2 ~ ~ ~ ~ L11 O4','O8 ~ ~ D ~ D ~ ~ O2','~ Y ~ ~ ~ ~ Y ~','G11 ~ ~ D ~ D ~ ~ L3','G3 W12 ~ ~ ~ ~ W3 O9','W4 L6 B5 G12 B3 L11 G8'],
  harb:'20:N 11:NW 12:SW 15:SW 27:SW 38:S 60:N 70:SE 73:NE 75:NE 76:SE 67:S',spare:1,pirate:[4,8],robber:'50',
  villages:[['41',9,4],['33',12,6],['53',5,2],['35',10,9],['55',8,10],['46',5,4]]},
 pirates56:{cols:['Y3 ~ O8 ~ ~ W9 G5 W4','~ ~ ~ ~ D ~ G11 O9 B8','Y11 D O6 ~ ~ ~ L2 L10 B3 L5','~ ~ ~ D ~ G6 G4 O5 L8','Y11 D O8 ~ ~ ~ W12 W6 L4 W10','~ ~ ~ ~ D ~ O3 B10 W11','Y3 ~ O6 ~ ~ L5 G4 B9'],
  harb:'16:NW 17:NW 17:S 28:S 48:S 68:S 76:NE 77:NE 77:S',pirate:[1,3],
  forts:'10:NW:brown 10:E:green 30:SE:orange 50:SW:blue 70:W:white 70:NE:red',
  lands:'12:SW:brown 12:E:green 32:SE:orange 52:SW:blue 72:W:white 72:SE:red',
  starts:'15:NW:brown 15:E:green 36:NE:orange 45:E:blue 75:W:white 75:NE:red'},
 wonders56:{cols:['~ O5 W9 ~ L2 L11 ~ Y6','Y6 ~ W10 O3 ~ O9 G4 ~ W4','~ ~ B8 L5 ~ B4 W8 O12 ~ ~','~ G9 O3 W4 O6 G10 L9 B10 D','~ B2 L5 G6 B5 G3 L8 W11 D ~','~ ~ B11 ~ W11 ~ ~ D D','Y8 ~ L10 ~ G12 ~ ~ ~'],
  harb:'11:SW 22:N 32:N 51:N 52:NE 53:SE 43:SW 14:SW 55:SE 26:SW 37:SW',mild68:'57 47',
  squares:'23:SW:strait 14:NE:strait 72:SW:strait 64:NE:strait 57:E:waste 57:SW:waste 57:SE:waste 47:SW:waste 47:SE:waste 48:W:waste'}
};
const TD='https://cdn.shopify.com/s/files/1/0024/8617/3749/files/',CS='https://cdn.shopify.com/s/files/1/0635/0569/4940/files/';
const SRC={tda:['Treasures, Dragons & Adventurers rulebook',TD+'Treasure_Dragons_and_Adventurers_Rulebook_210107-sm.pdf'],sr:['Legend of the Sea Robbers rulebook',TD+'catan-searobbers_rule_book_171009s_0.pdf'],
 srck:['Sea Robbers with Cities & Knights',CS+'CATAN_Combination_los_and_cak.pdf'],lc:['Legend of the Conquerors rulebook',CS+'catan_legend_of_the_conquerers_rule_book_200415.pdf'],ep:['Explorers & Pirates rulebook',CS+'catan_e_p_2020_merged_200707.pdf'],
 epck:['Explorers & Pirates with Cities & Knights','https://www.catan.com/sites/default/files/2025-08/ExplorersPirates%20w%20CnK_0.pdf']};
const HOME='W4 B3 O3 G4 L4 D1',HD=[2,3,3,4,4,5,5,6,6,8,8,9,9,10,10,11,11,12];
const EPN=(a,m,z)=>[a[0],a[1],a[2],'@-1 !L6 '+a[3],a[4],a[5],a[6]];
const mix=(a,b)=>({a:{t:'O2 W1 L1 G1 B1 '+a},b:{t:'O1 W1 L1 G2 B1 '+b}});
const X={
 treasure:{set:'tda',name:'The Treasure Islands',players:['3','4'],vp:{3:15,4:14},ck:{3:16,4:17},boards:{all:{
  rows:S('?a ~ P P P ~ ?a|?a ~ P P P P ~ ?a|~ ~ P P P P P ~ ~|?a ~ P P P P ~ ?a|?a ~ ~ P P P ~ ~ ?a|~ ?a ~ ~ ~ ~ ?a ~|?a ~ ?a ?a ?a ~ ?a'),
  bags:{m:HOME},discs:{m:HD},stacks:{a:{t:'W1 B2 O2 G2 L1 D2 Y2 ~3',d:[2,3,4,4,5,6,9,10,10,11]}},
  harb:'02:NE 04:NE 12:NW 15:E 22:W 35:E 32:SW 43:SE 45:SE',pirate:[3,-1],
  chest:'00:0 06:0 10:5 17:1 30:0 37:0 40:2 48:4 60:5 62:5 64:1 66:1 60:2 63:3 66:4',table:'~22 W4 B3 O3 G4 L4 D1'}},
  notes:['Start on the home island. A first settlement on a treasure island is worth 1 extra point.','Reveal a face-down hex or a chest when your road or ship reaches it. Desert and sea give a treasure too.']},
 unknown:{set:'tda',name:'Into the Unknown',players:['3','4'],vp:{3:12,4:12},ck:{3:14,4:14},boards:{
  3:{rows:S('!D P10 P8 P4 P6 P10|P5 ~ ~ ~ ~ ~ P8|P4 ~ ?a ?a ?a ?a ~ P2|P9 ~ ?a ?a ?a ?a ~|P3 ~ ?a ?a ?a ?a ?a !D|P6 ~ ?a ?a ?a ?a !Y8|P11 ~ ?a !D !Y6 ~'),fixNum:'m',
   bags:{m:'W3 B2 O2 G2 L4'},stacks:{a:{t:'W2 B3 O3 G3 L1 ~6',d:[2,3,3,4,5,5,9,9,10,11,11,12]}},
   harb:'03:NW:? 16:NE:? 20:NW:? 50:W:?',keep:1,chest:'23:0 22:5 25:1 34:0 23:3 32:4 35:2 34:3 47:1 43:2 52:5 55:1 56:2 64:0 62:1 62:4 64:3',table:'~13 W3 B2 O2 G2 L4 D3 Y2'},
  4:{rows:S('P6 P10 P8 P4 P6 P10 P8 P2|P4 ~ ~ ~ ~ ~ ~ ~ P9|P5 ~ ?a ?a ?a ?a ?a ?a ~ P5|P9 ~ ?a ?a ?a ?a ?a ?a ~|P3 ~ ?a ?a ?a ?a ?a ?a ?a ?a|P6 ~ ?a ?a ?a ?a ?a ?a !D|P11 ~ ?a !D !Y6 ~ ?a !Y8'),fixNum:'m',
   bags:{m:'W4 B3 O3 G2 L4'},stacks:{a:{t:'W3 B4 O4 G4 L3 D1 ~9',d:[2,3,3,3,4,4,5,5,5,9,9,9,10,10,11,11,11,12]}},
   harb:'03:NW:? 18:NE:? 20:NW:? 50:W:?',keep:1,chest:'23:0 22:5 24:1 26:0 27:1 23:3 25:3 32:4 35:2 37:2 49:1 43:2 52:5 45:3 47:3 58:2 62:1 64:2 62:4 67:4',table:'~15 W4 B3 O3 G2 L4 D2 Y2'}},
  notes:['Place three settlements each. The robber is used, the pirate is not.','Keep the five 2:1 harbours beside the board. Players earn them by holding two treasures.'],ckNote:'Build a city in place of your second settlement.'},
 greater:{set:'tda',name:'Greater Catan',players:['3','4'],vp:{3:18,4:18},ck:{3:20,4:20},boards:{
  3:{rows:S('P* P* P* P* P* P*|P* P* ~ ~ ~ P* P*|P* P* ~ P6 P9 ~ P* P*|~ ~ P10 P2 P4 ~ ~|P* ~ P6 P4 P11 P8 ~ P*|P* ~ P9 P3 P10 ~ P*|P* ~ P5 P8 ~ P*'),fixNum:'m',
   bags:{m:'W3 B2 O3 G3 L3',s:'W3 B3 O3 G3 L2 ~6'},harb:'23:NE 32:NW 34:NE 42:W 45:E 52:SW 54:SE 62:SE',harbZone:'m',pirate:[3,-1],robber:'beside',table:'~21 W6 B5 O6 G6 L5'},
  4:{rows:S('P* P* ~ ~ ~ ~ P* P*|P* P* ~ P P P ~ P* P*|P* P* ~ P P P P ~ P* P*|P* ~ P P P P P ~ P*|P* P* ~ P P P P ~ P* P*|P* P* ~ P P P ~ P* P*|P* P* ~ ~ ~ ~ P* P*'),
   bags:{m:HOME,s:'W4 B3 O4 G3 L4 D1 ~7'},discs:{m:HD},harb:'13:NE 15:NE 23:NW 26:E 33:W 46:E 43:SW 53:SE 55:SE',harbZone:'m',pirate:[3,-1],table:'~25 W8 B6 O7 G7 L8 D2',
   note:'The book draws one harbour on a new island. Here it sits on the home island, as on The Treasure Islands.'}},
  notes:['The outer islands start without discs. When a road or ship reaches one, draw a disc from the supply, or move one from home once that is empty.','Each player has eight cities.'],
  supply:{3:'3, 5, 9 and 11',4:'3, 4, 5, 9 and 10'}},
 dragons:{set:'tda',name:'Desert Dragons',players:['3','4'],vp:{3:13,4:13},boards:{
  3:{rows:S('!D !D !D P4 P3 ~ ~|~ P8 !W5 P6 !L9 ~ ~ P6*|~ P3 P10 P2 P11 P5 ~ P11* P10*|P10 P4 !L8 P9 !W6 ~ ~ P8*|~ ~ ~ ~ ~ ~ ~ P9* P4*|~ P5* P11* P9* P3* P4* P2* P5*|P4* P6* P10* P12* P8* P3* ~'),fixNum:'ms',
   bags:{m:'W1 B3 O3 G3 L2',s:'W4 B3 O3 G4 L4 Y1'},harb:'14:E:? 25:SE:? 32:SW:? 34:SW:? 17:NE:* 37:E:* 56:SE:* 61:SE:* 64:SE:*',keep:1,robber:null,table:'~18 W7 B6 O6 G7 L8 D3 Y1'},
  4:{rows:S('!D !D !D P4 P3 ~ P6*|~ P8 !W9 P6 !L5 ~ P10* P5*|~ P3 P10 P2 P11 P9 ~ P9* P4*|P10 P4 !L8 P5 !W6 ~ ~ P12*|~ ~ ~ ~ ~ ~ ~ P8* P3*|P5* P10* P3* P9* P4* P10* P9* P11*|P4* P6* P11* P5* P8* P2* ~'),fixNum:'ms',
   bags:{m:'W1 B3 O3 G3 L2',s:'W4 B4 O4 G4 L4 Y2'},harb:'04:SE:? 25:SE:? 32:SW:? 34:SW:? 17:NE:* 37:E:* 56:SE:* 61:SE:* 64:SE:*',keep:1,robber:null,table:'~15 W7 B7 O7 G7 L8 D3 Y2'}},
  notes:['Put 18 dragons beside the board. They enter the desert as players build.','Neither robber nor pirate is used.']},
 canal:{set:'tda',name:'The Great Canal',players:['3','4'],ck:{3:21,4:18},ckOnly:1,boards:{all:{
  rows:S('!G6 !G5 !G3 P P P|!G10 !D !G12 ^O P ^O P|~ !G4 P P P ^O P ~|~ ~ P P ^O ~ P|~ !D ~ ~ ~ ^O P ~|~ !Y8 ~ ~ ~ ~ ~|~ ~ ~ !D !Y8 !D'),
  bags:{m:'B4 L5 W4'},discs:{m:[2,3,3,4,4,5,5,6,6,8,8,9,9,9,10,10,11,11]},harb:'04:NE 16:NE 16:SE 36:SE 41:NE 41:W 63:NW 65:NE',harbTypes:'WLGBO',spareTypes:1,harbPlus:'????',
  chit:'22:NW 22:SE 32:NW 32:E 33:W 33:NE 24:SW 24:NE 14:SW 14:NE 04:SW 04:E 05:W 05:SE 16:NW 16:SW 26:NE 26:SW',letter:'11:A 35:B',robber:'63',table:'~19 W4 B4 O5 G6 L5 D4 Y2'}},
  notes:['Turn the discs on the six fields face down. They produce nothing until the canal reaches the desert basin, A.','Two active knights at a hex with chits build that stretch of canal and take the chits.','Place two settlements and a city each, with at least one on the coast. The robber starts on any desert.','The book asks for four 2:1 harbours without saying which, so one of the five is left out at random.']},
 enchanted:{set:'tda',name:'Enchanted Land',players:['3','4'],ck:{3:21,4:18},ckOnly:1,boards:{all:{
  rows:S('P12 P3 P8 P9 P4 P6 ~|P5 P4 P10 P11 ~ ~ ~ ~|!D P9 P6 ~ ~ ~ ~ ~ ~|P11 P10 ~ ~ P8* P3* !Y4 ~|P5 P3 ~ ~ P9* !D !D P5* ~|P8 ~ ~ P3* !D !D !D P10*|P11 ~ ~ !Y10 P5* P2* P6*'),fixNum:'ms',
  bags:{m:'W4 B3 O3 G4 L4',s:'W2 B2 O2 G2 L1'},harb:'00:NE 02:NW 03:NE 05:NW 10:NW 30:W 50:W 60:NE',dragons:1,robber:'20',table:'~21 W6 B5 O5 G6 L5 D6 Y2'}},
  notes:['Shuffle the 19 dragons face down and put one on each marked corner. Defeating six wins at once.','Place two settlements and a city each, with at least one on the coast. There is no pirate.']},
 robbers1:{set:'sr',name:'Chapter 1: The Castaways',players:['3','4'],vp:{3:11,4:11},boards:{
  3:{rows:S('~ L8 W9 W10 !D|~ ~ G3 B5 G6 W9|!O ~ ~ B11 L4 L2 G10|@1 !O ~ ~ W6 W11 G8 B12|!D !O ~ ~ B4 L3 G11|!D !O ~ ~ L5 ~|!D !O ~ ~ ~'),chest:'20:0 21:0 30:0 31:0 41:0 42:0 51:0 52:0 61:0 62:0',start:'01:3 23:3 44:3',isle:'20:5 20:3 30:5 30:3 41:5 41:4 41:3 51:5 51:4 51:3 61:5',table:'~15 D4 G5 B4 O5 L5 W5'},
  4:{rows:S('~ L8 W9 W10 !D|~ ~ G3 B5 G6 W3|!O ~ ~ B11 L4 L5 G10|@1 !O ~ ~ W6 W10 G8 B12|!D !O ~ ~ G11 L2 W9|!D !O ~ ~ B4 B8|!D !O ~ ~ L5'),chest:'20:0 21:0 30:0 31:0 41:0 42:0 51:0 52:0 61:0 62:0 61:2',start:'01:3 23:3 33:3 54:3',isle:'20:5 20:3 30:5 30:3 41:5 41:4 41:3 51:5 51:4 51:3 61:5 61:3',table:'~13 D4 G5 B5 O5 L5 W6'}},
  notes:['Grey houses are the starting settlement tokens. Blue squares are chests.','Shuffle the castaway tokens face down and lay one on each lantern spot of Barren Island. With 3 players one token stays in the box, unseen.']},
 robbers2:{set:'sr',name:'Chapter 2: The Attack',players:['3','4'],vp:{3:12,4:12},boards:{
  3:{rows:S('!D !O !Y !Y !O !D|!D !Y !W !W !B !Y !B|~ ~ ~ ~ ~ ~ ~ ~|~ ~ ~ ~ ~ ~ ~|~ L6 W5 W6 L5 W9 L8 ~|B10 G3 G4 O3 G8 G10 W2|!D O11 B9 L11 B4 O12'),chest:'10:2 11:2 12:2 13:2 14:2 15:2 20:2 21:2 22:2 23:2 24:2 25:2 26:2',gold:'00:0 01:0 02:0 03:0 04:0 05:0 10:1 11:1 12:1 13:1 14:1 15:1',start:'41:1 43:1 45:1',table:'~17 D4 Y4 G4 B5 O5 L4 W6'},
  4:{rows:S('!D !O !Y !Y !O !D|!D !Y !O !W !B !Y !D|~ ~ ~ ~ ~ ~ ~ ~|~ ~ ~ ~ ~ ~ ~|B4 W5 L6 W9 L5 W8 L9 B10|G8 G9 O3 G11 L3 B5 G6|W4 L10 B8 G2 W11 O12'),chest:'10:2 11:2 12:2 13:2 14:2 15:2 20:2 21:2 22:2 23:2 24:2 25:2 26:2',gold:'00:0 01:0 02:0 03:0 04:0 05:0 10:1 11:1 12:1 13:1 14:1 15:1',start:'41:1 42:1 44:1 45:1',table:'~15 D4 Y4 G5 B5 O5 L5 W6'}},
  notes:['Gold squares are the gold field tokens: put the “3 miners” stack along the far coast and the “2 miners” stack behind it. Blue squares are chests.','Place three settlements each on Northern Catan. You cannot build on Gold Island itself, only one outpost on its coast.']},
 robbers3:{set:'sr',name:'Chapter 3: The Battle Against the Sea Robbers',players:['3','4'],vp:{3:13,4:13},boards:{
  3:{rows:S('W10 G8 ~ ~ !Y6|L5 B11 ~ ~ ~ ~|W9 O3 G10 ~ ~ !Y5 ~|@-1 B6 O4 L9 ~ ~ ~ ~|L2 B8 W12 ~ ~ !Y9 ~|W4 O3 ~ ~ ~ ~|L5 G6 ~ ~ !Y8'),ships:'03 14 15 24 26 27 35 36 37 44 46 47 54 55 63',start:'01:3 22:3 61:0',table:'~22 Y4 G3 B3 O3 L4 W4'},
  4:{rows:S('W2 G5 ~ ~ !Y6|L5 B6 O4 ~ ~ ~|W8 O3 G10 ~ ~ !Y5 ~|@-1 B3 O11 L6 G9 ~ ~ ~|L4 B12 W10 ~ ~ !Y9 ~|W9 O8 B5 ~ ~ ~|L11 G4 ~ ~ !Y8'),ships:'03 14 15 24 26 27 35 36 37 44 46 47 54 55 63',start:'12:0 33:0 33:3 52:3',table:'~19 Y4 G4 B4 O4 L4 W4'}},
  notes:['Each ship is a sea robber on a face-down chest.','The five 2:1 harbours only come into play if you earned them in Chapter 2.']},
 robbers4:{set:'sr',name:'Chapter 4: The Spice Islands',players:['3','4'],vp:{3:14,4:14},boards:{
  3:{rows:S('B3 W8 ~ ~ ?a ?a|G6 O11 ~ ~ ?a ?a ?a|W10 O9 L5 ~ ~ ?a ?a ?a|@-1 B4 L6 G10 ~ ~ ~ ~ ~|L3 W9 W11 ~ ~ ?b ?b ?b|O5 G8 ~ ~ ?b ?b ?b|L4 B2/12 ~ ~ ?b ?b'),stacks:{a:{t:'V2 Y2 ~4'},b:{t:'V2 Y2 ~4'}},goldDiscs:[5,6,8,9],pirate:[3,7],start:'01:3 22:3 61:0',table:'~17 G3 B3 O3 L4 W4',
   note:'The book’s drawing and its component table disagree on sea hexes for three players. This follows the drawing.'},
  4:{rows:S('L4 O8 ~ ~ ?a ?a|G6 G11 W9 ~ ?a ?a ?a|B5 W3 L5 ~ ~ ?a ?a ?a|@-1 B2 L6 O10 L11 ~ ~ ~ ~|W10 G4 B9 ~ ~ ?b ?b ?b|B6 W12 W8 ~ ?b ?b ?b|G3 O5 ~ ~ ?b ?b'),stacks:{a:{t:'V2 Y2 ~4'},b:{t:'V2 Y2 ~4'}},goldDiscs:[5,6,8,9],pirate:[3,7],start:'12:0 33:0 33:3 52:3',table:'~14 G4 B4 O3 L4 W5'}},
  notes:['Tap a face-down hex to reveal it. Spice hexes give a spice card, gold fields a disc, and sea a chest.']},
 conquer1:{set:'lc',name:'Chapter 1: Resist!',players:['3','4'],ck:{3:13,4:13},ckOnly:1,boards:{
  3:{rows:S('S S S|~ W11 W4 B8|S L10 O3 L5 G10|~ S B12 O8 B9 W6|S G2 G5 O4 W3|~ L11 L9 G6|S S S'),start:'11:0 41:0 51:3',road:'11:NE 41:NE 51:SE',stat:'13:NE:B 24:NE:L 35:NE:W 35:SE:O 53:E:G',landing:'10 30 50',table:'~3 S9 W4 B3 O3 G4 L4'},
  4:{rows:S('S S G2|~ S L5 O8|S S W12 B9 G4|~ S W2 L6 B3 W6|!D S L11 G3 O9 G5 O10|~ S L12 L8 W4 B8|S S G2 W5 O11|~ S B10 G6|S S L3'),start:'11:3 21:3 61:0 71:0',road:'11:SE 21:SE 61:NE 71:NE',stat:'13:E:O 35:NE:L 46:NE:W 55:E:B 73:E:G',landing:'10 30 50 70',table:'~4 S13 D1 W5 B4 O4 G6 L6'}},
  notes:['Grey houses are the starting settlements and flags the landing spots. There is no robber.']},
 conquer2:{set:'lc',name:'Chapter 2: Stop the Conquerors!',players:['3','4'],ck:{3:14,4:14},ckOnly:1,boards:{
  3:{rows:S('S L5 B6|S L2 O10 G4|S S G11 W8 L9|!D S L8 W9 O3 ~|S S B11 O6 G9|S W12 G5 B10|S W4 O3'),harb:'02:E 24:NE 53:E 62:E 61:SE',harbTypes:'WLGBO',start:'11:0 21:3 51:3',road:'11:NE 21:SE 51:SE',amber:'01:0:2 02:0:2 12:0:1 13:0:1 22:0:1 23:0:1 24:0:1 34:0:1 22:3:1 32:3:2 33:3:1 34:3:1 42:3:2 43:3:1 44:3:1 52:3:1 53:3:1 61:3:2 62:3:2',wine:'02:5 13:3 22:2 42:2 44:4 52:4 53:3',table:'~1 S9 D1 W4 B3 O4 G4 L4'},
  4:{rows:S('S S G12|S L2 B5 L9|S L8 O9 G6 B4|S S G12 W10 L5 ~|!D S L6 W9 O8 ~ ~|S S B2 G3 O10 ~|S W8 G5 B6 W11|S W12 O11 G4|S S L3'),harb:'24:NE 24:SE 54:NE 64:NE 64:SE',harbTypes:'WLGBO',start:'21:0 21:3 61:0 61:3',road:'21:NE 21:SE 61:NE 61:SE',amber:'00:3:2 01:3:2 02:3:2 22:0:1 23:0:1 24:0:1 22:3:2 23:3:1 24:3:1 52:0:1 53:0:1 54:0:1 62:0:2 63:0:1 64:0:1 62:3:1 63:3:1 64:3:1 80:0:2 72:3:2 73:3:2',wine:'02:1 12:4 23:5 24:3 32:1 52:1 53:2 62:4 63:5 73:3',table:'~4 S13 D1 W5 B4 O4 G6 L6'}},
  notes:['There is no robber.','The book prints wine on fields and hills. On a shuffled board it moves with them: the bigger stacks go to the better numbers.']},
 conquer3:{set:'lc',name:'Chapter 3: Free All of Catan!',players:['3','4'],ck:{3:18,4:18},ckOnly:1,boards:{
  3:{flat:['S S G3','L12 W11 B8 O4','S O8 G9 L5 W9','S W3 L10 W6 L3 B5','S W6 B5 G4 O8','B2 G9 G6 L11','S S O10'],camp:'40 30 50 10 70 20 41 60 31 51 21 42 61',fstart:'12:E 53:W 72:W',road:'22:S 53:NW 62:S',block:'33:N 53:N',stat:'12:S:G 34:S:W 45:S:L 54:SE:B 63:SE:O',amber:'12:SW:2 33:E:1 34:NW:1 23:SW:2 34:SW:2 44:SW:1 44:SE:1 45:SW:2 45:SE:2 63:W:1 63:SE:2 54:SE:2 72:SE:2',wine:'12:2 22:5 45:4 53:3 62:5',table:'S7 W5 B4 O4 G5 L5'},
  4:{flat:['S S B9','G12 L5 B3 G5','S L6 W2 O8 L10','S B9 O11 L10 G4 W6','S D G3 O12 W2 W5 L4','S L10 W11 W4 O10 G6','S O8 G12 B8 W3','B2 G4 L11 O9','S S B5'],camp:'10 20 21 30 31 41 42 51 52 61 62 70 71 80 81 90',fstart:'33:W 33:E 73:W 73:E',road:'33:NW 33:NE 73:NW 73:NE',block:'33:N 54:N 73:N',stat:'23:S:G 34:S:L 45:S:W 65:SE:B 83:S:O',amber:'12:SW:2 23:SW:2 33:SW:1 34:E:1 34:SW:2 45:SW:2 54:SW:2 54:SE:2 55:SW:1 55:SE:1 56:SW:1 56:SE:1 74:W:1 65:SE:2 73:SE:1 74:SE:2 83:SE:2 92:SE:2',wine:'12:4 22:3 23:4 44:3 65:5 73:5 92:4',table:'S9 D1 W7 B6 O6 G7 L7'}},
  notes:['Mix the 16 forts face down and put one on each marked hex.','The robber starts on the frame.','The book prints wine on fields and hills. On a shuffled board it moves with them: the bigger stacks go to the better numbers.']},
 ep1:{set:'ep',name:'Land Ho!',players:['2-4'],vp:{'2-4':8},boards:{all:{rows:EPN(S('O11 W9 ~ ~ ?a ?a|G3 L8 ~ ~ ?a ?a ?a|B4 L10 ~ ~ ?a ~ ?a ?a|O12 W8 ~ ~ ~ ~ ~|G10 L4 ~ ~ ?b ~ ?b ?b|W11 B6 ~ ~ ?b ?b ?b|O3 W5 ~ ~ ?b ?b')),fixNum:'m',stacks:mix('~2','~2'),table:'~19 W4 O3 L4 G2 B2'}},
  notes:['Starting pieces go on the exact spots in the book’s Example 2.'],bookNote:'The book fixes the starting island for this first scenario. Turn on “Use the printed board” for that.'},
 ep2:{set:'ep',name:'Pirate Lairs',players:['2-4'],vp:{'2-4':12},boards:{all:{rows:EPN(S('L11 W9 ~ ~ ?a ?a ?a|G3 L8 ~ ~ ?a ?a ?a ?a|B4 O10 ~ ~ ?a ?a ~ ?a ?a|O12 W8 ~ ~ ~ ~ ~ ~|G10 L4 ~ ~ ?b ?b ~ ?b ?b|W11 O6 ~ ~ ?b ?b ?b ?b|B3 W5 ~ ~ ?b ?b ?b')),fixNum:'m',stacks:mix('Y3 ~2','Y3 ~2'),table:'~20 W4 O3 L4 G2 B2'}},notes:[]},
 ep3:{set:'ep',name:'Fish for Catan',players:['2-4'],vp:{'2-4':15},boards:{all:{rows:EPN(S('L11 W9 ~ ~ ?a ?a ?a|G3 L8 ~ ~ ?a ?a ?a ?a|B4 O10 ~ ~ ?a ?a ~ ?a ?a|O12 W8 !U ~ ~ ~ ~ ~|G10 L4 ~ ~ ?b ?b ~ ?b ?b|W11 O6 ~ ~ ?b ?b ?b ?b|B3 W5 ~ ~ ?b ?b ?b')),fixNum:'m',stacks:mix('Y3 N2','Y2 N3'),table:'~19 U1 W4 O3 L4 G2 B2'}},notes:[]},
 ep4:{set:'ep',name:'Spices for Catan',players:['2-4'],vp:{'2-4':15},boards:{all:{rows:EPN(S('P11 P9 ~ ~ ?a ?a ?a ?a|P3 P8 ~ ~ ?a ?a ?a ?a ?a|P4 P10 ~ ~ ?a ?a ~ ?a ~ ?a|P12 P8 !U ~ ~ ~ ~ ~ ~|P10 P4 ~ ~ ?b ?b ~ ?b ~ ?b|P11 P6 ~ ~ ?b ?b ?b ?b ?b|P3 P5 ~ ~ ?b ?b ?b ?b')),fixNum:'m',bags:{m:'W4 O3 L3 G2 B2'},stacks:mix('V3 N3 ~1','V3 N3 ~1'),table:'~22 U1 W4 O3 L4 G2 B2'}},notes:[]},
 ep5:{set:'ep',name:'Explorers & Pirates',players:['2-4'],vp:{'2-4':17},boards:{all:{rows:EPN(S('P11 P9 ~ ~ ?a ?a ?a ?a ?a|P3 P8 ~ ~ ?a ?a ?a ?a ?a ?a|P4 P10 ~ ~ ?a ?a ~ ?a ~ ?a ?a|P12 P8 !U ~ ~ ~ ~ ~ ~ ~|P10 P4 ~ ~ ?b ?b ~ ?b ~ ?b ?b|P11 P6 ~ ~ ?b ?b ?b ?b ?b ?b|P3 P5 ~ ~ ?b ?b ?b ?b ?b')),fixNum:'m',bags:{m:'W4 O3 L3 G2 B2'},stacks:mix('V3 N3 Y3 ~1','V3 N3 Y3 ~1'),table:'~23 U1 W4 O3 L4 G2 B2'}},notes:[]},
 wasteland:{set:'lost',name:'Across the Wasteland',page:'across-the-wasteland',by:'Preston of Catan Maps',players:['3-4'],vp:{'3-4':14},boards:{all:{rows:S('Y10 ~ ~ ~ B3 W8|~ ~ G9 !D ~ ~ ~|~ O4 W11 L10 !D G6 O5 ~|B2 L5 O6 !D W10 L12 W11|~ W8 B3 G4 !D L9 B8 ~|~ ~ ~ !D O3 ~ ~|G11 O6 ~ ~ ~ Y4'),
  harb:'00:NW:? 05:NW:? 22:NW:W 25:NW:? 21:W:? 26:E:G 41:W:L 46:E:? 43:SW:B 45:SE:O 61:SW:? 65:SE:L',pirate:[0,3],robber:'33'}},notes:['Start anywhere on the main island, on either side of the desert.','A first settlement on an island, or across the desert, is worth 2 extra points.']},
 andalusia:{set:'lost',name:'Andalusia',page:'andalusia',by:'Preston of Catan Maps',players:['3-4'],vp:{'3-4':13},boards:{all:{rows:S('O11 L6 W10 B11 L5 G2|~ ~ B2 G9 ~ G8 B5|W5 L3 ~ O5 ~ ~ L11 G9|Y12 ~ ~ W8 ~ W4 B6|G4 ~ B10 ~ ~ L10 O3 W10|~ O6 ~ O4 ~ ~ !D|W9 ~ G12 L8 B3 ~'),
  harb:'01:NE:? 03:SE:G 21:NW:L 35:NW:? 27:SE:? 40:NW:? 33:SE:W 51:W:B 46:SW:? 63:NE:O'}},notes:['Meant to be played with Harbormaster, which its 13 points already allow for.','Start on any islands. Each foreign island you settle is worth 1 extra point.','The published picture leaves out the pirate. By the general Seafarers rule it then waits beside the board.'],hmIn:1},
 castaways:{set:'lost',name:'Castaways',page:'castaways',by:'Joe H',players:['3-4'],vp:{'3-4':12},boards:{all:{rows:S('!D ~ L9 O11 ~ ~ !D|~ ~ ~ G4 W6 ~ ~ ~|~ ~ W8 B9 L10 W4 ~ ~ !D|~ ~ G2 O8 L3 ~ ~ ~|!D ~ O3 L5 G10 ~ W11 B3 L6|~ ~ ~ B6 ~ G8 O9 W5|!D ~ ~ ~ ~ B12 G4'),
  harb:'14:NE:? 13:W:W 32:W:? 34:SE:L 47:NW:? 42:SW:B 53:SW:O 55:SW:? 48:SE:G 66:E:?',pirate:[2,0],robber:'28',cast:'00:5 06:0 28:1 40:5 60:3'}},notes:['Start on the two main islands. Orange figures are castaways; bringing one home is worth 2 points.','Once moved, the robber may not return to a desert.']},
 drought:{set:'lost',name:'Drought',page:'drought',by:'the Catan game for Mac',players:['3-4'],vp:{'3-4':13},boards:{all:{rows:S('G6 ~ W9 L5 B9 ~|O4 ~ O8 !D G12 W8 ~|~ ~ L4 O3 !D L3 O10 ~|O11 ~ B11 G2 !D B6 ~|~ G5 ~ L6 W10 W4 ~ ~|~ ~ ~ ~ ~ ~ ~|Y9 B5 W11 ~ G8 Y10'),
  harb:'02:NW:? 03:NE:L 15:NE:W 12:W:O 26:E:? 32:W:? 35:SE:B 43:SW:L 44:SE:?',pirate:[5,0],robber:'24'}},notes:['Start on the main island. Each small island you settle is worth 2 extra points.']},
 fogmountain:{set:'lost',name:'Fog Mountain',page:'fog-mountain',by:'Preston of Catan Maps',players:['3-4'],vp:{'3-4':10},boards:{all:{rows:S('W9 L12 B8|G6 ?a ?a L3|L10 ?a ?a ?a W6|B5 ?a ?a G11|O8 W4 G2'),stacks:{a:{t:'W1 L1 B1 G1 O2 D1',d:[3,4,5,9,10,11]}},
  harb:'01:NW:W 02:NE:? 10:NW:B 13:E:G 20:W:? 33:E:O 30:SW:? 41:SW:L 42:SE:?',robber:'beside'}},notes:['Your first settlements and roads must follow the coast. A road pointing at a fog hex reveals it and earns one of its resource.','The robber enters when the desert is found. No Knights before that.']},
 nautilus:{set:'lost',name:'Nautilus',page:'nautilus',players:['3-4'],vp:{'3-4':12},boards:{all:{rows:S('~ ~ L3 W5 ~|O4 ~ B11 O4 W2 B9|Y9 ~ ~ G8 W9 L6 O10|~ ~ L10 G10 ~ G12|~ ~ ~ ~ !D ~ W3|L3 W8 O5 ~ ~ ~|L4 G11 B6 ~ Y5'),
  harb:'03:NW:? 02:W:? 14:NE:O 26:NE:? 24:SE:? 35:E:G 46:SE:B 50:W:L 60:SE:W 62:SW:?',pirate:[3,-1],robber:'44'}},notes:['Start on the two largest islands. Each foreign island you settle is worth 1 extra point.']},
 twinharbours:{set:'lost',name:'Twin Harbours',page:'twin-harbours',by:'Preston of Catan Maps',players:['3-4'],vp:{'3-4':10},boards:{all:{rows:S('O8 L4 G10 B2 L6|~ B11 ~ ~ W5 ~|O9 L10 G6 ~ ~ O11 W9|~ ~ ~ W8 ~ ~|G4 B9 ~ ~ L5 G12 B5|~ W3 ~ ~ O3 ~|W6 O4 L11 G10 B8'),
  harb:'02:NE:B 01:SE:L 14:E:W 33:NW:? 20:SE:? 26:SE:? 51:W:O 46:SW:? 63:NW:G 62:SW:?',pirate:[3,-1],robber:'beside'}},notes:['Settling a second island earns nothing extra. Harbormaster is recommended.']}
};
const SETS={base:'Base game',sea:'Seafarers',tda:'Treasures, Dragons & Adventurers',sr:'Legend of the Sea Robbers',lc:'Legend of the Conquerors',ep:'Explorers & Pirates',lost:'The Lost Maps (fan-made)'};
root.CatanMaps={SEA56,X,SETS,SRC};
if(typeof module!=='undefined')module.exports=root.CatanMaps;
})(typeof window!=='undefined'?window:globalThis);
