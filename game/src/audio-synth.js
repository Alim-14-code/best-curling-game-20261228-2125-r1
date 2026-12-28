// Gesture-unlocked WebAudio music cues and procedural ice effects.
// Oscillators and generated noise only; every entry tolerates headless use.
'use strict';
var curlingAudio={ctx:null,master:null,noise:null,slide:null,lastSweep:-Infinity,unlock:null};
function audioIsMuted(){try{return typeof G!=='undefined'&&!!G.muted;}catch(e){return true;}}
function audioInit(){try{
 if(typeof window==='undefined')return false;
 const A=window.AudioContext||window.webkitAudioContext;if(!A)return false;
 const a=curlingAudio;
 if(!a.ctx){
  a.ctx=new A();a.master=a.ctx.createGain();a.master.gain.value=audioIsMuted()?0:0.65;a.master.connect(a.ctx.destination);
  a.noise=a.ctx.createBuffer(1,a.ctx.sampleRate*2,a.ctx.sampleRate);const data=a.noise.getChannelData(0);let last=0;
  for(let i=0;i<data.length;i++){last=0.72*last+0.28*(Math.random()*2-1);data[i]=last*2;}
 }
 if(a.ctx.state==='suspended'){
  const promise=a.ctx.resume();if(promise&&promise.catch)promise.catch(function(){});
  if(!a.unlock&&typeof window.addEventListener==='function'){
   a.unlock=function(){try{const p=a.ctx.resume();if(p&&p.catch)p.catch(function(){});if(a.ctx.state==='running'){window.removeEventListener('pointerdown',a.unlock);window.removeEventListener('keydown',a.unlock);a.unlock=null;}}catch(e){}};
   window.addEventListener('pointerdown',a.unlock);window.addEventListener('keydown',a.unlock);
  }
 }
 return true;
}catch(e){return false;}}
function audioTone(freq,start,duration,volume,type,endFreq){try{
 if(audioIsMuted()||!audioInit())return;
 const a=curlingAudio,c=a.ctx,t=c.currentTime+Math.max(0,start),o=c.createOscillator(),g=c.createGain();
 o.type=type||'sine';o.frequency.setValueAtTime(freq,t);if(endFreq)o.frequency.exponentialRampToValueAtTime(Math.max(1,endFreq),t+duration);
 g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(0.0002,volume),t+0.008);g.gain.exponentialRampToValueAtTime(0.0001,t+duration);
 o.connect(g);g.connect(a.master);o.onended=function(){try{o.disconnect();g.disconnect();}catch(e){}};o.start(t);o.stop(t+duration+0.02);
}catch(e){}}
function audioNoise(duration,volume,frequency){try{
 if(audioIsMuted()||!audioInit())return;
 const a=curlingAudio,c=a.ctx,t=c.currentTime,n=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();
 n.buffer=a.noise;f.type='bandpass';f.frequency.value=frequency;f.Q.value=0.7;g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(0.0002,volume),t+0.015);g.gain.exponentialRampToValueAtTime(0.0001,t+duration);
 n.connect(f);f.connect(g);g.connect(a.master);n.onended=function(){try{n.disconnect();f.disconnect();g.disconnect();}catch(e){}};n.start(t,Math.random()*0.5);n.stop(t+duration+0.02);
}catch(e){}}
function audioSlideStart(){try{
 if(audioIsMuted()||!audioInit())return;
 const a=curlingAudio;if(a.slide)return;
 const c=a.ctx,n=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();n.buffer=a.noise;n.loop=true;f.type='lowpass';f.frequency.value=1900;
 g.gain.setValueAtTime(0,c.currentTime);g.gain.linearRampToValueAtTime(0.12,c.currentTime+0.12);n.connect(f);f.connect(g);g.connect(a.master);n.start();
 a.slide={source:n,filter:f,gain:g};
}catch(e){}}
function audioSlideStop(speed){try{
 const a=curlingAudio,s=a.slide;if(!s)return;const t=a.ctx.currentTime;
 if(Number.isFinite(speed)&&speed>1&&!audioIsMuted()){const ratio=Math.max(0,Math.min(1,speed/760));s.gain.gain.setTargetAtTime(0.015+ratio*0.13,t,0.06);s.filter.frequency.setTargetAtTime(400+ratio*2100,t,0.06);return;}
 a.slide=null;s.gain.gain.cancelScheduledValues(t);s.gain.gain.setTargetAtTime(0,t,0.04);s.source.onended=function(){try{s.source.disconnect();s.filter.disconnect();s.gain.disconnect();}catch(e){}};s.source.stop(t+0.22);
}catch(e){}}
function audioClick(force){try{if(audioIsMuted())return;const k=Math.max(0.08,Math.min(1,(Number.isFinite(force)?force:200)/650));audioTone(700+k*900,0,0.065+k*0.06,0.1+k*0.18,'triangle',260);audioTone(180,0,0.09,k*0.13,'sine',70);audioNoise(0.045,0.16*k,2800);}catch(e){}}
function audioSweep(){try{if(audioIsMuted()||!audioInit())return;const a=curlingAudio,t=a.ctx.currentTime;if(t-a.lastSweep<0.13)return;a.lastSweep=t;audioNoise(0.16,0.18,2200+Math.random()*1200);}catch(e){}}
function audioScore(){try{if(audioIsMuted())return;[523.25,659.25,783.99].forEach(function(f,i){audioTone(f,i*0.12,0.38,0.13,'sine');audioTone(f/2,i*0.12,0.3,0.04,'triangle');});}catch(e){}}
function audioWin(){try{if(audioIsMuted())return;[523.25,659.25,783.99,1046.5,783.99,1046.5].forEach(function(f,i){audioTone(f,i*0.16,i===5?0.85:0.28,0.14,'triangle');});[261.63,329.63,392].forEach(function(f){audioTone(f,0.8,1.1,0.065,'sine');});}catch(e){}}
function audioMuteToggle(){try{
 if(typeof G==='undefined')return false;G.muted=!G.muted;
 if(!G.muted)audioInit();const a=curlingAudio;if(a.ctx&&a.master)a.master.gain.setTargetAtTime(G.muted?0:0.65,a.ctx.currentTime,0.025);
 if(G.muted)audioSlideStop();return G.muted;
}catch(e){return false;}}
