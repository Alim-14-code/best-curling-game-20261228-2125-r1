'use strict';
// No state is touched until an input event: this file may precede main.js.
function setupInput(canvas){
 if(!canvas||typeof canvas.addEventListener!=='function')return;
 if(canvas.__senjaInputCleanup)canvas.__senjaInputCleanup();
 const host=typeof window!=='undefined'?window:canvas;
 const held=new Set();let mouseHeld=false,spaceHeld=false,sHeld=false;
 function state(){try{return typeof G!=='undefined'?G:null;}catch(e){return null;}}
 function position(event){const g=state();if(!g)return null;const rect=canvas.getBoundingClientRect();if(!g.mouse)g.mouse={x:0,y:0,down:false};g.mouse.x=(event.clientX-rect.left)*1280/(rect.width||1280);g.mouse.y=(event.clientY-rect.top)*800/(rect.height||800);return g;}
 function syncSweep(){const g=state();if(!g)return;if(g.mode==='slide'&&g.turnTeam===0)g.sweeping=!!((mouseHeld||spaceHeld||sHeld)&&g.sweepStamina>0);}
 function move(event){const g=position(event);if(g&&typeof onAimMove==='function')onAimMove();}
 function down(event){if(event.button!==undefined&&event.button!==0)return;const g=position(event);if(!g)return;mouseHeld=true;g.mouse.down=true;if(typeof audioInit==='function')audioInit();if(g.mode==='aim'){if(typeof onAimMove==='function')onAimMove();if(typeof onChargeStart==='function')onChargeStart();}else if(g.mode==='slide'){syncSweep();}else if(['menu','endSummary','final'].includes(g.mode)){if(typeof onKey==='function')onKey('Enter');}}
 function up(event){const g=state();if(!g||!mouseHeld)return;if(event&&Number.isFinite(event.clientX))position(event);mouseHeld=false;g.mouse.down=false;if(g.mode==='charge'&&typeof onChargeRelease==='function')onChargeRelease();syncSweep();}
 function codeFor(event){if(event.code)return event.code;const key=event.key||'';if(key===' '||key==='Spacebar')return 'Space';if(key==='Esc')return 'Escape';if(key.length===1)return /[123]/.test(key)?'Digit'+key:'Key'+key.toUpperCase();return key;}
 function keydown(event){const code=codeFor(event);if(code==='Space'||code.startsWith('Arrow'))event.preventDefault();const g=state();if(!g)return;if(held.has(code)||event.repeat)return;held.add(code);if(code==='Space'){spaceHeld=true;if(g.mode==='aim'){if(typeof onChargeStart==='function')onChargeStart();}else if(g.mode==='slide'){syncSweep();}else if(typeof onKey==='function')onKey(code);return;}if(code==='KeyS'){sHeld=true;syncSweep();}if(['KeyA','KeyD','KeyQ','KeyE','Digit1','Digit2','Digit3','KeyS','Enter','KeyP','Escape','KeyR','KeyM','KeyH','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(code)&&typeof onKey==='function')onKey(code);}
 function keyup(event){const code=codeFor(event);if(code==='Space'||code.startsWith('Arrow'))event.preventDefault();held.delete(code);const g=state();if(code==='Space'){const wasHeld=spaceHeld;spaceHeld=false;if(g&&wasHeld&&g.mode==='charge'&&typeof onChargeRelease==='function')onChargeRelease();}if(code==='KeyS')sHeld=false;syncSweep();}
 function blur(){held.clear();mouseHeld=spaceHeld=sHeld=false;const g=state();if(!g)return;if(g.mouse)g.mouse.down=false;g.sweeping=false;if(g.mode==='charge'&&typeof onKey==='function')onKey('Escape');}
 canvas.addEventListener('mousemove',move);canvas.addEventListener('mousedown',down);host.addEventListener('mouseup',up);host.addEventListener('keydown',keydown);host.addEventListener('keyup',keyup);host.addEventListener('blur',blur);
 canvas.__senjaInputCleanup=function(){canvas.removeEventListener('mousemove',move);canvas.removeEventListener('mousedown',down);host.removeEventListener('mouseup',up);host.removeEventListener('keydown',keydown);host.removeEventListener('keyup',keyup);host.removeEventListener('blur',blur);};
}
