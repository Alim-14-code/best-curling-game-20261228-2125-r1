'use strict';
const canvas=document.getElementById('game'),ctx=canvas.getContext('2d');
canvas.width=1280;canvas.height=800;
function resize(){const scale=Math.min(innerWidth/1280,innerHeight/800);canvas.style.width=1280*scale+'px';canvas.style.height=800*scale+'px';}
window.addEventListener('resize',resize);resize();
function baseState(){return {mode:'menu',end:1,maxEnds:8,score:[0,0],hammer:1,turnTeam:0,thrown:[0,0],endScores:[],stones:[],trail:[],particles:[],counting:null,measuring:false,sliding:null,sweeping:false,sweepStamina:1,aimAngle:0,power:.3,spin:0,time:0,timer:0,banner:'',bannerSub:'',bannerTime:0,commentary:'Sunset ice. Steady hands.',shotLabel:'DRAW WEIGHT',message:'SUNSET ICE • STEADY HANDS',muted:false,mouse:{x:1020,y:405,down:false},stats:{shots:0,good:0,takeouts:0},frozen:false};}
var G=baseState();
function newGame(){const muted=G.muted;G=baseState();G.muted=muted;startEnd();}
function currentThrower(){const first=1-G.hammer;return (G.thrown[0]+G.thrown[1])%2===0?first:G.hammer;}
function startEnd(){G.stones=[];G.trail=[];G.counting=null;G.measuring=false;G.thrown=[0,0];G.banner='';G.sliding=null;G.sweepStamina=1;G.maxEnds=Math.max(8,G.end);beginTurn();}
function beginTurn(){G.turnTeam=currentThrower();G.sweeping=false;G.spin=0;G.aimAngle=0;G.power=.3;G.shotLabel='DRAW WEIGHT';G.commentary=G.turnTeam===0?'Your line. Your weight. Make it count.':'Laras is looking for a way into the house.';G.mode=G.turnTeam===0?'aim':'aiWait';G.timer=.9;G.banner='';}
function onAimMove(){if(G.frozen||!['aim','charge'].includes(G.mode))return;G.aimAngle=clamp(Math.atan2(G.mouse.y-HACK.y,Math.max(1,G.mouse.x-HACK.x)),-.38,.38);}
function onChargeStart(){if(G.frozen||G.mode!=='aim')return;G.mode='charge';G.chargeTime=0;G.chargeBase=G.power;audioInit();}
function onChargeRelease(){if(G.frozen||G.mode!=='charge')return;deliver({angle:G.aimAngle,power:G.power,spin:G.spin});}
function deliver(shot){const s=makeStone(G.turnTeam,HACK.x,HACK.y);launchStone(s,shot.angle,shot.power,shot.spin);G.stones.push(s);G.sliding=s;G.thrown[G.turnTeam]++;G.stats.shots++;G.mode='slide';G.sweeping=false;G.touched=false;G.turnHits=new Set();G.banner='';G.commentary=shot.label||'Clean release — watch the weight!';audioSlideStart();}
window.onStoneHit=function(a,b,force){if(G.frozen||G.mode!=='slide')return;audioClick(force);spawnSpray((a.x+b.x)/2,(a.y+b.y)/2,Math.min(22,Math.ceil(force/15)),'#fff');G.touched=true;if(a.team!==G.turnTeam)G.turnHits.add(a);if(b.team!==G.turnTeam)G.turnHits.add(b);G.commentary='Granite meets granite!';};
function removeStone(s){s.alive=false;s.moving=false;s.vx=s.vy=0;spawnSpray(s.x,s.y,18,TEAMS[s.team].light);if(G.turnHits&&G.turnHits.has(s)){G.stats.takeouts++;G.commentary='Right off the sheet! A lovely takeout.';}}
function finishThrow(){audioSlideStop();G.sweeping=false;const s=G.sliding;if(s&&s.alive&&s.x<=HOG_X&&!G.touched){removeStone(s);G.commentary='Short of the hog line — stone removed.';}
 if(s&&s.alive&&stoneInHouse(s))G.stats.good++;
 if(G.thrown[0]>=8&&G.thrown[1]>=8)finishEnd();else beginTurn();}
function finishEnd(){const result=scoreEnd(G.stones),row=[0,0];if(result.team>=0){row[result.team]=result.points;G.score[result.team]+=result.points;}G.endScores[G.end-1]=row;G.hammer=nextHammer(G.hammer,result);G.counting=countingStones(G.stones);G.measuring=G.counting.list.length>0;G.banner=result.points?TEAMS[result.team].name+' SCORES '+result.points:'BLANK END — HAMMER STAYS';G.bannerSub='Hammer: '+TEAMS[G.hammer].name+' • Enter / click for the next end';G.commentary=result.points?'The house has spoken. Count them up!':'A blank end. The hammer stays.';audioScore();
 if(G.end>=8&&G.score[0]!==G.score[1]){G.mode='final';G.winner=G.score[0]>G.score[1]?0:1;G.banner='SENJA CHAMPIONS — '+TEAMS[G.winner].name+' WINS '+G.score[0]+'-'+G.score[1];G.bannerSub='Last stone under the lanterns';audioWin();spawnSpray(1020,330,140,'#ffd16b');}else{G.mode='endSummary';if(G.end>=8)G.bannerSub='All square — an extra end decides it. Enter to continue.';}}
function toggleOverlay(mode){if(G.mode===mode){G.mode=G.resumeMode||'aim';G.resumeMode=null;}else if(!['pause','help'].includes(G.mode)){G.resumeMode=G.mode;G.mode=mode;}else G.mode=mode;audioSlideStop();}
function onKey(code){if(code==='KeyM'){audioMuteToggle();return;}if(G.frozen)return;if(code==='KeyR'){newGame();return;}if(code==='KeyH'){toggleOverlay('help');return;}if(code==='KeyP'||code==='Escape'){if(G.mode==='help'){G.mode=G.resumeMode||'aim';G.resumeMode=null;}else toggleOverlay('pause');return;}
 if(code==='Enter'||code==='Space'){if(G.mode==='menu'||G.mode==='final'){audioInit();newGame();}else if(G.mode==='endSummary'){G.end++;startEnd();}else if(['pause','help'].includes(G.mode)){G.mode=G.resumeMode||'aim';G.resumeMode=null;}return;}
 if(!['aim','charge'].includes(G.mode))return;
 if(code==='KeyA'||code==='KeyQ')G.spin=clamp(G.spin-1,-1,1);if(code==='KeyD'||code==='KeyE')G.spin=clamp(G.spin+1,-1,1);
 if(/^Digit[123]$/.test(code)){const p=SHOT_PRESETS[Number(code.slice(-1))-1];G.power=p.power;G.shotLabel=p.name+' WEIGHT';}
}
function update(dt){if(G.frozen||['pause','help'].includes(G.mode))return;G.time+=dt;updateParticles(dt);for(const p of G.trail)p.a-=dt*.025;G.trail=G.trail.filter(p=>p.a>0).slice(-800);
 if(G.mode==='charge'){G.chargeTime+=dt;G.power=(G.chargeBase+G.chargeTime*.33)%2;if(G.power>1)G.power=2-G.power;}
 if(G.mode==='aiWait'){G.timer-=dt;if(G.timer<=0)deliver(aiChooseShot(G));}
 if(G.mode==='slide'){
 if(G.turnTeam===1)G.sweeping=aiShouldSweep(G,G.sliding);G.sweeping=G.sweeping&&G.sweepStamina>0&&G.sliding.alive;
 G.sweepStamina=clamp(G.sweepStamina+dt*(G.sweeping?-.18:.10),0,1);if(G.sweeping)audioSweep();
 // Substeps keep fast takeouts from tunnelling through granite.
 const sub=4;for(let j=0;j<sub;j++){for(const s of G.stones)if(s.alive){stepStone(s,dt/sub,G.sweeping&&s===G.sliding);if(s.x>HOG_X)s.crossedHog=true;}
 collideStones(G.stones);for(const s of G.stones)if(s.alive&&(s.x>BACK_X||s.y<SHEET.y+8||s.y>SHEET.y+SHEET.h-8))removeStone(s);}
 const s=G.sliding;if(s.alive&&s.moving){const last=G.trail[G.trail.length-1];if(!last||dist(last,s)>5)G.trail.push({x:s.x,y:s.y,a:1,team:s.team});audioSlideStop(Math.hypot(s.vx,s.vy));}
 if(G.stones.every(s=>!s.alive||!s.moving))finishThrow();
 }else G.sweepStamina=clamp(G.sweepStamina+dt*.15,0,1);
}
function drawMeasurement(){if(!G.measuring||!G.counting||!G.counting.list.length)return;ctx.save();ctx.setLineDash([4,5]);ctx.strokeStyle='#8c6220';ctx.lineWidth=2;for(const s of G.counting.list){ctx.beginPath();ctx.moveTo(HOUSE.x,HOUSE.y);ctx.lineTo(s.x,s.y);ctx.stroke();}ctx.setLineDash([]);sheetText('MEASURED • '+G.counting.list.length+' COUNTING',1030,600,12,'#344b5c');ctx.restore();}
function render(){drawScene();drawBrushTrail();drawMeasurement();for(const s of G.stones)drawStone(s,false);if(G.sliding)drawSweepers(G.sliding);drawAimGuide();drawParticles();drawHUD();
 if(G.mode==='menu')drawMenu();else if(G.mode==='pause')drawPause();else if(G.mode==='help')drawHelp();else if(G.mode==='final'){
 if(G.staged){panel(302,200,492,151);hudText('SENJA CHAMPIONS',548,235,15,'#ffd16b','center');hudText('MERAH WINS 9–7',548,279,32,'#ffb291','center');hudText(G.bannerSub,548,311,13,'#e3edf5','center');hudText('ENTER / R — PLAY AGAIN',548,335,11,'#ffd16b','center');}else drawFinal();
 }else drawBanner();
 if(G.mode==='endSummary'){panel(381,563,412,55);hudText('END COMPLETE  •  ENTER / CLICK TO CONTINUE',587,596,12,'#ffe1a0','center');}
 if(G.tests){panel(330,199,570,427);hudText('ICE LAB • AUTOTEST',360,239,23,'#ffdb92');G.tests.forEach((t,i)=>hudText((t.pass?'PASS':'FAIL')+'  '+t.name,360,277+i*32,16,t.pass?'#78edbd':'#ff8c7c'));hudText(G.tests.every(t=>t.pass)?'ALL CHECKS PASSED':'CHECKS FAILED',360,594,18,'#ffe1a0');}
 const status=document.getElementById('status');const text=G.mode+'. End '+G.end+'. Merah '+G.score[0]+', Pandan '+G.score[1]+'. '+G.commentary;if(status.textContent!==text)status.textContent=text;
}
function runAutotest(){const tests=[];function check(name,fn){let pass=false;try{pass=!!fn();}catch(e){console.error(e);}tests.push({name,pass});console.log((pass?'PASS':'FAIL')+' '+name);}
 check('scoring count: two closer stones',()=>{const r=scoreEnd([makeStone(0,1020,405),makeStone(0,1060,405),makeStone(1,1100,405)]);return r.team===0&&r.points===2;});
 check('blank end scores zero',()=>{const r=scoreEnd([]);return r.team===-1&&r.points===0;});
 check('hammer switches / blank retains',()=>nextHammer(0,{team:0,points:2})===1&&nextHammer(1,{team:-1,points:0})===1);
 check('curl sign mirrors the path',()=>{const a=predictPath(0,.3,1).pop(),b=predictPath(0,.3,-1).pop();return a.y>HACK.y&&b.y<HACK.y&&Math.abs(a.x-b.x)<.01;});
 check('collision transfers momentum',()=>{const a=makeStone(0,700,405),b=makeStone(1,733,405);a.vx=100;collideStones([a,b]);return b.vx>90&&Math.abs(a.vx+b.vx-100)<.01;});
 check('hog removal rejects short stone',()=>{const s=makeStone(0,HOG_X-20,405);return isOutOfPlay(s)&&!isOutOfPlay(makeStone(0,HOG_X+20,405));});
 check('AI returns a valid shot',()=>{const r=aiChooseShot({turnTeam:1,thrown:[3,3],hammer:1,stones:[]});return Number.isFinite(r.angle)&&r.power>=0&&r.power<=1&&Math.abs(r.spin)<=1;});
 check('prediction contains a long path',()=>predictPath(0,.3,1).length>100);
 check('throw order leaves hammer last',()=>{const old=G;G=baseState();G.hammer=0;let ok=true;for(let i=0;i<16;i++){const t=currentThrower();ok=ok&&t===(i%2?0:1);G.thrown[t]++;}G=old;return ok;});
 check('sweeping extends the running stone',()=>{const a=makeStone(0),b=makeStone(0);launchStone(a,0,.3,0);launchStone(b,0,.3,0);for(let i=0;i<1000;i++){stepStone(a,1/60,false);stepStone(b,1/60,true);}return b.x>a.x+100;});
 G.tests=tests;G.frozen=true;document.body.dataset.autotest=tests.every(t=>t.pass)?'PASS':'FAIL';}
setupInput(canvas);
const params=new URLSearchParams(location.search),shot=Number(params.get('shot'));
if(shot>=1&&shot<=4)setupShot(shot);else{setupShot(1);G.frozen=false;G.staged=false;G.mode='menu';G.sweeping=false;G.banner='';G.end=1;G.score=[0,0];G.thrown=[0,0];G.endScores=[];G.muted=false;}
if(params.get('autotest')==='1')runAutotest();
let lastTime=performance.now();function frame(now){const dt=clamp((now-lastTime)/1000,0,.035);lastTime=now;update(dt);render();requestAnimationFrame(frame);}render();requestAnimationFrame(frame);
