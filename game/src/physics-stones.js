// Stone motion, contact resolution, and curling scoring rules.
// Shared simulation also supplies the collision-free aiming guide.
'use strict';
function makeStone(team,x,y){return {x:x===undefined?HACK.x:x,y:y===undefined?HACK.y:y,vx:0,vy:0,team:team,spin:0,angle:0,alive:true,moving:false,rest:0};}
function launchStone(stone,angle,power,spin){const speed=140+clamp(power,0,1)*620;stone.vx=Math.cos(angle)*speed;stone.vy=Math.sin(angle)*speed;stone.spin=clamp(spin,-1,1);stone.angle=angle;stone.alive=true;stone.moving=true;stone.rest=0;}
function stepStone(stone,dt,sweeping){
 if(!stone.alive||!Number.isFinite(dt)||dt<=0)return;
 let speed=Math.hypot(stone.vx,stone.vy);
 if(speed<1){stone.vx=stone.vy=0;stone.moving=false;stone.rest+=dt;return;}
 stone.moving=true;stone.rest=0;
 const drag=sweeping?38:62;
 let remaining=dt;
 while(remaining>0&&speed>0){
  const h=Math.min(remaining,1/120,speed/drag),curl=stone.spin*26*clamp(1-speed/700,0,1)*(sweeping?0.45:1);
  const turn=curl/Math.max(speed,1)*h,heading=Math.atan2(stone.vy,stone.vx)+turn/2;
  const next=Math.max(0,speed-drag*h),travel=(speed+next)*0.5*h;
  stone.x+=Math.cos(heading)*travel;stone.y+=Math.sin(heading)*travel;
  stone.vx=Math.cos(heading+turn/2)*next;stone.vy=Math.sin(heading+turn/2)*next;
  stone.angle+=stone.spin*h*2;speed=next;remaining-=h;
 }
 if(speed<1){stone.vx=stone.vy=0;stone.moving=false;stone.rest+=remaining;}
}
function collideStones(stones){
 let hits=0;
 for(let i=0;i<stones.length;i++){
  const a=stones[i];if(!a.alive)continue;
  for(let j=i+1;j<stones.length;j++){
   const b=stones[j];if(!b.alive)continue;
   let dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);if(d>=STONE_R*2)continue;
   if(d<1e-8){dx=a.vx-b.vx;dy=a.vy-b.vy;const v=Math.hypot(dx,dy);dx=v?dx/v:1;dy=v?dy/v:0;d=0;}else{dx/=d;dy/=d;}
   const overlap=(STONE_R*2-d+0.01)*0.5;a.x-=dx*overlap;a.y-=dy*overlap;b.x+=dx*overlap;b.y+=dy*overlap;
   const closing=(a.vx-b.vx)*dx+(a.vy-b.vy)*dy;if(closing<=0)continue;
   const impulse=closing*(1+0.92)/2;
   a.vx-=impulse*dx;a.vy-=impulse*dy;b.vx+=impulse*dx;b.vy+=impulse*dy;
   a.moving=Math.hypot(a.vx,a.vy)>=1;b.moving=Math.hypot(b.vx,b.vy)>=1;a.rest=b.rest=0;hits++;
   if(typeof window!=='undefined'&&typeof window.onStoneHit==='function')window.onStoneHit(a,b,closing);
  }
 }
 return hits;
}
function stoneInHouse(s){return !!s.alive&&dist(s,HOUSE)<=HOUSE.r+STONE_R;}
function countingStones(stones){
 const inHouse=stones.filter(stoneInHouse).sort((a,b)=>dist(a,HOUSE)-dist(b,HOUSE));
 if(!inHouse.length)return {team:-1,list:[]};
 const team=inHouse[0].team,opponent=inHouse.find(s=>s.team!==team),limit=opponent?dist(opponent,HOUSE):Infinity;
 const list=inHouse.filter(s=>s.team===team&&dist(s,HOUSE)<limit-1e-7);
 return list.length?{team:team,list:list}:{team:-1,list:[]};
}
function scoreEnd(stones){const c=countingStones(stones);return {team:c.team,points:c.list.length};}
function nextHammer(hammer,scoreResult){return scoreResult.team<0||scoreResult.points===0?hammer:1-scoreResult.team;}
function isOutOfPlay(s){return s.x>BACK_X||(s.x>HOG_X&&(s.y<SHEET.y+8||s.y>SHEET.y+SHEET.h-8))||(s.x<HOG_X&&Math.hypot(s.vx,s.vy)<1);}
function predictPath(angle,power,spin){
 const s=makeStone(0,HACK.x,HACK.y),points=[{x:s.x,y:s.y}];launchStone(s,angle,power,spin);
 for(let i=0;i<240;i++){stepStone(s,1/30,false);points.push({x:s.x,y:s.y});if(!s.moving)break;}
 return points;
}
