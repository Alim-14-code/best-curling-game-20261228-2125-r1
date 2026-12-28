'use strict';
// Authored, reproducible match moments; the live simulation uses the same stones.
function setupShot(n){
 G=baseState();G.staged=true;G.frozen=true;G.time=2.35;G.muted=true;
 const random=mulberry32(20261228+n);
 function stone(team,x,y){const s=makeStone(team,x,y);s.alive=true;s.rest=true;s.angle=random()*6;G.stones.push(s);return s;}
 [[0,1010,409],[0,970,375],[0,1080,457],[0,822,342],[0,911,505],[1,1047,385],[1,996,466],[1,1100,357],[1,870,429],[1,944,309]].forEach(p=>stone(...p));
 G.stats={shots:24,takeouts:3,good:18};G.shotLabel='DRAW WEIGHT';G.commentary='Laras: read the curl, then trust your sweepers.';
 G.mode='slide';G.end=4;G.score=[5,4];G.hammer=0;G.turnTeam=0;G.thrown=[6,6];G.endScores=[[2,0],[0,3],[3,1]];
 G.banner='TAKEOUT WEIGHT — SWEEP!';G.bannerSub='MERAH curling in with hammer in hand';
 G.sliding=stone(0,760,470);G.sliding.rest=false;G.sliding.moving=true;G.sliding.vx=265;G.sliding.vy=-31;G.sliding.spin=-1;G.sweeping=true;G.sweepStamina=.73;
 let endX=760,endY=470;
 if(n===2){G.stones.pop();G.sliding=null;G.sweeping=false;G.mode='aim';G.end=6;G.score=[6,6];G.hammer=1;G.thrown=[5,5];G.endScores=[[2,0],[0,2],[1,0],[0,4],[3,0]];G.aimAngle=-.21;G.power=.31+Math.sqrt(124*850)/620-140/620;G.spin=1;G.banner='DRAW AROUND THE GUARD';G.bannerSub='Soft hands. Wide line. Let the ice bring it home.';G.commentary='A curling draw to slip behind the centre guard.';endX=1001;endY=483;
 // Calibrate a full-strength turn with the actual prediction model.
 G.power=.302;G.power=clamp((Math.sqrt(124*865)-140)/620,0,1);G.aimAngle=-.24;
 }
 if(n===3){G.stones.pop();G.sliding=null;G.sweeping=false;G.mode='endSummary';G.score=[7,4];G.hammer=1;G.thrown=[8,8];G.endScores.push([2,0]);G.banner='MERAH SCORES 2';G.bannerSub='Hammer passes to PANDAN — end 5 next';G.stones[0].x=1020;G.stones[0].y=405;G.stones[1].x=982;G.stones[1].y=405;G.stones[5].x=1086;G.stones[5].y=391;G.counting=countingStones(G.stones);G.measuring=true;G.commentary='Two red stones inside the best pandan. Beautiful weight.';endX=982;endY=405;}
 if(n===4){G.mode='final';G.end=8;G.score=[9,7];G.hammer=0;G.winner=0;G.thrown=[8,8];G.endScores=[[2,0],[0,2],[1,0],[2,0],[0,3],[1,0],[0,2],[3,0]];G.banner='SENJA CHAMPIONS — MERAH WINS 9-7';G.bannerSub='Last stone on the button under the lanterns';G.stones[0].x=1020;G.stones[0].y=405;G.sliding.x=951;G.sliding.y=427;G.sliding.vx=0;G.sliding.vy=0;G.sliding.moving=false;G.sliding.rest=true;G.counting=countingStones(G.stones);G.sweeping=true;G.commentary='Ice-cold nerves. Warm applause. A perfect last stone.';endX=951;endY=427;for(let i=0;i<140;i++)G.particles.push({x:90+random()*1100,y:192+random()*445,vx:0,vy:0,r:2+random()*2,life:1,maxLife:1,color:['#ffd16b','#ff826c','#68e6d0','#fff6de'][i%4]});}
 G.trail=[];for(let i=0;i<64;i++){const t=i/63;G.trail.push({x:lerp(245,endX,t),y:lerp(418,endY,t)+Math.sin(t*Math.PI)*51,a:.45+.55*t,team:0});}
}
