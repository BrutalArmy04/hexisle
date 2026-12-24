/* Hex pictures, drawn from scratch for this page. Each fills a hex of radius 34 centred on 0,0;
   the middle stays calm so the number disc reads. Letters are the terrain letters from engine.js. */
(function(root){
'use strict';
const NAME={W:'Forest',L:'Pasture',G:'Fields',B:'Hills',O:'Mountains',Y:'Gold field',D:'Desert','~':'Sea','?':'Face-down hex',K:'Lake',H:'Watering hole',S:'Swamp',X:'Castle',Q:'Quarry',C:'Trade castle',A:'Glassworks',V:'Spice hex',N:'Fish shoal',U:'Council of Catan'};
const GIVES={W:'wood',L:'wool',G:'grain',B:'brick',O:'ore',Y:'any resource you choose',D:'nothing','~':'ships only',K:'fish',H:'trains start here',S:'nothing',X:'knights start here',Q:'trade hex',C:'trade hex',A:'trade hex',V:'spice',N:'fish',U:'deliver goods here'};
const FILL={W:'#3d7d46',L:'#a4d15a',G:'#f2c53d',B:'#d2714a',O:'#a9b1ba',D:'#ecd9a4',Y:'#4a3a31','~':'#2a94bd','?':'#e9f0f2',K:'#8cc65a',H:'#ecd9a4',S:'#77854a',X:'#b9d46d',Q:'#d2714a',C:'#a4d15a',A:'#3d7d46',V:'#2c8a6a',N:'#2a94bd',U:'#2a94bd'};
const many=(p,f)=>p.map(q=>f(...q)).join('');
const at=(x,y,k,s)=>`<g transform="translate(${x} ${y}) scale(${k})">${s}</g>`;
const tree=(x,y,k=1)=>at(x,y,k,'<path d="M-1.5 6h3v4h-3z" fill="#5b3a1e"/><path d="M0-10L7 1H-7zM0-4L8 7H-8z" fill="#1c4d2a"/><path d="M0-10L2-7L-4 1H-7z" fill="#5fa564"/>');
const sheep=(x,y,k=1)=>at(x,y,k,'<path d="M-4 3v4M3 3v4" stroke="#333" stroke-width="1.6"/><path d="M-7 1a4 4 0 0 1 3-5a4.5 4.5 0 0 1 7 0a4 4 0 0 1 3 6a4 4 0 0 1-5 2h-4a4 4 0 0 1-4-3z" fill="#fff" stroke="#c9d3c0" stroke-width=".6"/><ellipse cx="7.5" cy="-2" rx="2.6" ry="3.2" fill="#333"/>');
const sheaf=(x,y,k=1)=>at(x,y,k,'<path d="M0 9Q-7 0-6-8M0 9Q-3 0-2-10M0 9Q3 0 2-10M0 9Q7 0 6-8" stroke="#8a5a0c" stroke-width="1.5" fill="none"/><g fill="#c98a12"><ellipse cx="-6" cy="-8" rx="2" ry="4"/><ellipse cx="-2" cy="-10" rx="2" ry="4"/><ellipse cx="2" cy="-10" rx="2" ry="4"/><ellipse cx="6" cy="-8" rx="2" ry="4"/></g><path d="M-3 3h6" stroke="#b3231b" stroke-width="2"/>');
const brick=(x,y)=>`<rect x="${x}" y="${y}" width="9" height="4.6" rx=".7" fill="#a8381c" stroke="#f0b290" stroke-width=".8"/>`;
const peak=(x,y,w,h,c='#666d77')=>`<path d="M${x-w} ${y}L${x} ${y-h}L${x+w} ${y}z" fill="${c}"/><path d="M${x} ${y-h}L${x+w} ${y}H${x+w*.2}z" fill="#4a505a"/><path d="M${x-w*.36} ${y-h*.64}L${x} ${y-h}L${x+w*.36} ${y-h*.64}L${x+w*.12} ${y-h*.74}L${x-w*.08} ${y-h*.56}z" fill="#fff"/>`;
const nug=(x,y,k=1)=>at(x,y,k,'<path d="M-6 3L-4-4L2-6L7-1L5 4L-2 5z" fill="#ffc928" stroke="#8a5a00"/><path d="M-4-4L2-6L1-1L-3 1z" fill="#fff0a0"/>');
const wave=(x,y)=>`<path d="M${x-5} ${y}q2.5-3 5 0t5 0" stroke="#7cc6e2" stroke-width="1.4" fill="none"/>`;
const fort=c=>`<path d="M-15 10V-7h5v4h4v-9h4v4h4v-4h4v9h4v-4h5V10z" fill="${c}"/><path d="M-3.5 10V3q3.5-5 7 0v7z" fill="#f7ecd2"/>`;
const fish=(x,y)=>`<path d="M${x-7} ${y}q6-6 11 0q-5 6-11 0zM${x+3} ${y}l5-4v8z" fill="#e8f6fb"/>`;
const ART={
W:many([[-19,-13],[-9,-21],[3,-22],[13,-20],[21,-11],[-23,1],[24,3],[-21,13],[-12,22],[0,26],[12,22],[21,14]],(x,y)=>tree(x,y,.92)),
L:'<path d="M-34 8Q-16-8 0 4T34-2V36H-34z" fill="#8cc043"/><path d="M-34 24Q-10 10 6 20T34 16V36H-34z" fill="#78ad35"/>'+sheep(-12,-17)+sheep(9,-19,.85)+sheep(-20,3,.8)+sheep(20,-3,.8)+sheep(1,25,.95),
G:'<path d="M-34-4L34-24M-34 8L34-12M-34 20L34 0M-34 32L34 12M-10 36L34 24" stroke="#d9a21c" stroke-width="3.5"/>'+many([[-14,-15],[0,-19],[14,-15],[-22,4],[22,4],[-10,23],[10,23]],(x,y)=>sheaf(x,y,.8)),
B:'<path d="M-34 4Q-18-14-4 0T34-6V36H-34z" fill="#c05c36"/>'+many([[-9.5,-11],[.5,-11],[-14.5,-16.4],[-4.5,-16.4],[5.5,-16.4],[-9.5,-21.8],[.5,-21.8],[-27,2],[-24,7.4],[19,2],[16,7.4],[-14,22],[-4,22],[6,22],[-9,27.4],[1,27.4]],brick),
O:peak(-13,2,14,23)+peak(12,0,15,24,'#737b86')+peak(0,-3,15,27,'#7d8590')+'<path d="M-34 2Q0-8 34 0V36H-34z" fill="#8d959f"/>'+many([[-18,18],[18,18],[0,27]],(x,y)=>`<path d="M${x-7} ${y+3}l3-7l6-1l5 5l-2 4z" fill="#5d646e" stroke="#c9ced4" stroke-width=".8"/>`),
D:'<path d="M-34-2Q-14-16 2-5T34-9V36H-34z" fill="#e0c684"/><path d="M-34 17Q-10 5 8 14T34 10V36H-34z" fill="#d2b36a"/><circle cx="14" cy="-20" r="5" fill="#fff3c4"/><path d="M-12-2V-20M-12-9h-6v-6M-12-6h6v-7" stroke="#4f8a47" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
Y:'<path d="M-34-6L-20-24L-6-14L6-30L20-18L34-22V-34H-34z" fill="#6b5546"/><path d="M-8-32Q4-22-4-12T6 8T-2 34" stroke="#3aa7d4" stroke-width="8" fill="none"/><path d="M-8-32Q4-22-4-12T6 8T-2 34" stroke="#bfeaf5" stroke-width="1.5" fill="none"/>'+nug(-15,-14,1.15)+nug(14,-16,1.2)+nug(-22,3,.85)+nug(23,2,.9)+nug(-16,17,.9)+nug(16,17,.95),
'~':wave(-10,-9)+wave(10,3)+wave(-6,15),
K:'<path d="M-23-7Q-14-22 4-19T24-4Q24 15 6 19T-22 8Q-26 0-23-7z" fill="#2f9fd0" stroke="#e8d9a0" stroke-width="2"/>',
H:'<ellipse cx="0" cy="11" rx="17" ry="7" fill="#2a94bd" stroke="#8fae4e" stroke-width="3"/><path d="M-9 8Q-7-4-12-13M10 8Q9-2 13-11" stroke="#7a5524" stroke-width="3" fill="none"/><path d="M-12-13q-9-4-12 4q6-3 12-4q-3-8-10-9q8 1 10 9q3-9 11-8q-8 1-11 8q9-1 11 6q-5-5-11-6M13-11q-9-3-11 4q6-3 11-4q-2-8-8-9q7 1 8 9q4-8 11-7q-8 1-11 7q8 0 10 6q-5-4-10-6" fill="#2f7a3c" stroke="#2f7a3c"/>',
S:'<path d="M-30 13Q-12 5 0 12T30 10V20Q8 28-8 21T-30 21z" fill="#5d9fae"/><path d="M-16 10V-9M-11 10V-14M-6 11V-7M10 10V-12M15 9V-6M20 9V-10" stroke="#3d4a22" stroke-width="1.8"/><g fill="#6b4320"><ellipse cx="-11" cy="-15" rx="2.2" ry="5"/><ellipse cx="10" cy="-13" rx="2.2" ry="5"/><ellipse cx="20" cy="-11" rx="2.2" ry="4"/><ellipse cx="-16" cy="-10" rx="2" ry="4"/></g>',
X:'<path d="M-34 8Q0-6 34 6V36H-34z" fill="#93b84b"/>'+fort('#6b5f54'),
C:'<path d="M-34 8Q0-6 34 6V36H-34z" fill="#8cc043"/>'+fort('#7a4d92'),
Q:'<path d="M-20 12L-14-10L2-15L19-7L21 12z" fill="#efe9df" stroke="#9a8a76"/><path d="M-14-10L-4-3L2-15M-4-3V12M19-7L8 0V12" stroke="#b5a792" fill="none"/>',
A:many([[-22,-10],[22,-10],[-23,10],[23,10]],(x,y)=>tree(x,y,.9))+'<path d="M-6-15h12v7l7 19H-13l7-19z" fill="#c7eef5" stroke="#fff" stroke-width="2"/><path d="M-9 3h18l3 8h-24z" fill="#f08a24"/>',
V:many([[-17,-12],[17,-12],[0,-20]],(x,y)=>`<circle cx="${x}" cy="${y}" r="8" fill="#1d6149"/><circle cx="${x-2}" cy="${y-2}" r="4" fill="#46a783"/>`)+'<path d="M-12 14V2L0-7L12 2V14z" fill="#d9a35a"/><path d="M-16 4L0-9L16 4" stroke="#7a3f14" stroke-width="4" fill="none"/><path d="M-3 14V6h6v8z" fill="#5b2f10"/>',
N:wave(-12,-16)+wave(12,18)+fish(-6,-5)+fish(9,2)+fish(-7,11),
U:'<ellipse cx="0" cy="14" rx="19" ry="6" fill="#e8d9a0"/><path d="M-11 13V-3h22V13z" fill="#efe3c8"/><path d="M-14-3L0-15L14-3z" fill="#b3231b"/><path d="M-3 13V5h6v8z" fill="#5b3a1e"/>'};
const tid=k=>k==='~'?'tsea':k==='?'?'tfog':'t'+k;
const hex=r=>[0,1,2,3,4,5].map(i=>{const t=(i*60-90)*Math.PI/180;return(r*Math.cos(t)).toFixed(1)+','+(r*Math.sin(t)).toFixed(1)}).join(' ');
const DEFS='<defs><clipPath id="hx"><polygon points="'+hex(33.2)+'"/></clipPath>'+Object.keys(NAME).map(k=>`<g id="${tid(k)}"><g clip-path="url(#hx)"><path d="M-34-34h68v68h-68z" fill="${FILL[k]}"/>${ART[k]||''}</g></g>`).join('')+'</defs>';
root.HexArt={NAME,GIVES,DEFS,tid,hex};
})(window);
