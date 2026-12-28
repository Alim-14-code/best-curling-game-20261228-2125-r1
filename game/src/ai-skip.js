// Computer skip chooses guards, draws, and attacking takeouts.
// Weight and curl planning include small, human-like release errors.
'use strict';
function aiChooseShot(G){
 const team=G.turnTeam,thrown=G.thrown[team],live=G.stones.filter(s=>s.alive),count=countingStones(live);
 const enemy=count.team>=0&&count.team!==team?count.list[0]:null;
 const last=thrown>=7,hammer=G.hammer===team;
 let target={x:HOUSE.x-35,y:HOUSE.y},spin=0,label='Draw to the button',takeout=false;
 if(!live.length||thrown<2){target={x:HOUSE.x-260,y:HOUSE.y+(team===0?-1:1)*(35+Math.random()*65)};label='Guard up front';}
 else if(hammer&&last){target={x:HOUSE.x,y:HOUSE.y};}
 else if(enemy&&thrown>=4){target={x:enemy.x,y:enemy.y};label='Laras calls the takeout';takeout=true;}
 else {target={x:HOUSE.x-(count.team===team?85:15),y:HOUSE.y+(Math.random()-0.5)*46};}
 const dx=target.x-HACK.x,dy=target.y-HACK.y,length=Math.hypot(dx,dy);
 const blockers=live.filter(s=>{const t=((s.x-HACK.x)*dx+(s.y-HACK.y)*dy)/(length*length);return t>0.08&&t<0.93&&Math.abs((s.x-HACK.x)*dy-(s.y-HACK.y)*dx)/length<STONE_R*2.6;});
 if(blockers.length&&!takeout){
  const guard=blockers.sort((a,b)=>b.x-a.x)[0];
  spin=guard.y>=HOUSE.y?1:-1;
  label='Freeze behind the guard';
  if(!(hammer&&last))target={x:Math.max(HOUSE.x-65,guard.x+STONE_R*2.2),y:clamp(guard.y,HOUSE.y-85,HOUSE.y+85)};
 }
 let angle=Math.atan2(target.y-HACK.y,target.x-HACK.x);
 const distance=Math.hypot(target.x-HACK.x,target.y-HACK.y);
 let power=clamp((Math.sqrt(124*distance+(takeout?260*260:0))-140)/620,0,1);
 // Correct launch heading and weight against the same discrete ice model.
 for(let pass=0;pass<9;pass++){
  const probe=makeStone(team,HACK.x,HACK.y);launchStone(probe,angle,power,spin);
  for(let i=0;i<480&&probe.moving;i++){const previous={x:probe.x,y:probe.y};stepStone(probe,1/60,false);if(takeout&&probe.x>=target.x){const t=(target.x-previous.x)/(probe.x-previous.x||1);probe.y=lerp(previous.y,probe.y,clamp(t,0,1));break;}}
  if(takeout){angle-=Math.atan2(probe.y-target.y,distance)*0.85;}
  else {const ex=target.x-probe.x,ey=target.y-probe.y;angle+=(-ex*Math.sin(angle)+ey*Math.cos(angle))/Math.max(distance,1)*0.8;const along=ex*Math.cos(angle)+ey*Math.sin(angle),speed=140+power*620;power=clamp(power+along*62/(620*speed)*0.85,0,1);}
 }
 angle+=(Math.random()-0.5)*0.02;power=clamp(power*(1+(Math.random()-0.5)*0.06),0,1);
 return {angle:angle,power:power,spin:spin,label:label};
}
function aiShouldSweep(G,stone){
 if(!stone||!stone.alive||!stone.moving||stone.team!==G.turnTeam||G.sweepStamina<=0.08)return false;
 const speed=Math.hypot(stone.vx,stone.vy);if(speed<12||stone.vx<=0||stone.x>=HOUSE.x+25)return false;
 const travel=speed*speed/124,endX=stone.x+stone.vx/speed*travel,endY=stone.y+stone.vy/speed*travel;
 return endX<HOUSE.x-30&&Math.abs(endY-HOUSE.y)<HOUSE.r+30&&stone.x>HOG_X-70;
}
