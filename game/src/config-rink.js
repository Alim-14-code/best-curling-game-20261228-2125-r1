// Rink configuration, shared palette, and curling vocabulary.
// Classic-script globals and small deterministic math helpers.
'use strict';
const SHEET={x:60,y:150,w:1160,h:510};
const HOUSE={x:1020,y:405,r:148};
const HACK={x:180,y:405};
const HOG_X=360, BACK_X=1195, STONE_R=17;
const TEAMS=[{id:0,name:'MERAH',color:'#e83a22',light:'#ff8a5c',dark:'#8f1d10'},{id:1,name:'PANDAN',color:'#0e9b8a',light:'#4fe3c1',dark:'#065f54'}];
const COLORS={sunset:'#1b1440',indigo:'#1b1440',orange:'#ff7a3c',ice:'#dceef7',iceLine:'#94bfd4',gold:'#ffc94d',ink:'#201b3d',white:'#fffaf2',muted:'#9cabc6',houseBlue:'#459bc4',houseRed:'#e66553'};
const SHOT_PRESETS=[{name:'GUARD',power:0.42},{name:'DRAW',power:0.58},{name:'TAKEOUT',power:0.82}];
const COMMENTARY={
 intro:['Sunset ice. Steady hands.','Welcome to the house!','A little curl, a lot of heart.'],
 aim:['Find your line.','Trust the weight.','The button is calling.'],
 launch:['Hurry hard!','Watch that line!','Clean release.'],
 sweep:['Sweep! Sweep!','Keep it running!','Bring it home!'],
 hit:['Granite meets granite!','A lovely little nudge.','That changes the house!'],
 takeout:['Right off the sheet!','Laras likes that takeout!','Make some room!'],
 guard:['A guard up front.','That door is getting narrow.','Protection in place.'],
 draw:['Soft hands, lovely draw.','Welcome to the house.','That one has touch.'],
 good:['Right on the money!','Beautiful weight!','A stone worth keeping.'],
 miss:['A little heavy.','New ice, new lesson.','Next one finds the line.'],
 score:['Count them up!','Points on the board.','The house has spoken.'],
 blank:['A blank end. Hammer stays.','Nothing counting this time.'],
 win:['Ice-cold nerves, warm applause!','That is championship curling!'],
 tie:['All square on sunset ice.','Nothing between these teams.']
};
function clamp(v,lo,hi){return Math.max(lo,Math.min(hi,v));}
function lerp(a,b,t){return a+(b-a)*t;}
function dist(a,b){return Math.hypot(a.x-b.x,a.y-b.y);}
function angleLerp(a,b,t){return a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*t;}
function mulberry32(seed){let a=seed>>>0;return function(){a=(a+0x6D2B79F5)>>>0;let t=Math.imul(a^(a>>>15),1|a);t^=t+Math.imul(t^(t>>>7),61|t);return ((t^(t>>>14))>>>0)/4294967296;};}
function formatScore(score){const s=score||(typeof G!=='undefined'?G.score:[0,0]);return s[0]+' — '+s[1];}
