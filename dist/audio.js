// Every sound is synthesised here. The radio tunes are original and generated from the patterns below.
const hz=n=>440*2**((n-69)/12);
export const STATIONS=[
 {name:'রেডিও বুড়িগঙ্গা',bpm:92,root:57,wave:'triangle',lead:[0,3,5,7,10,7,5,3,0,-2,0,3,5,3,0,null],alt:[7,10,12,10,7,5,7,null,5,3,5,7,3,0,-2,0],bass:[0,0,-5,-2],drum:'x..xx.x.',cut:2400},
 {name:'ঢাকা বিট',bpm:122,root:52,wave:'sawtooth',lead:[12,null,12,15,null,12,10,null,7,null,10,12,null,10,7,5],alt:[17,null,15,12,null,15,null,12,10,12,null,7,null,10,12,null],bass:[0,0,3,-2],drum:'x.o.x.o.',cut:1500},
 {name:'রাতের রিকশা',bpm:74,root:60,wave:'sine',lead:[0,null,4,7,null,11,null,7,9,null,7,4,null,2,null,null],alt:[11,null,9,7,null,4,null,2,4,null,7,null,9,null,7,null],bass:[0,-3,-7,-5],drum:'x..o..x.',cut:1800}
];
export class GameAudio{
 constructor(){this.on=true;this.station=0;this.beat=0;this.nextNote=0;}
 unlock(){
  if(this.ctx){if(this.ctx.state==='suspended'&&!this.held)this.ctx.resume();return;}
  const AC=globalThis.AudioContext||globalThis.webkitAudioContext;if(!AC)return;let c;try{c=this.ctx=new AC();}catch{return;}
  this.master=c.createGain();this.master.gain.value=this.on?.7:0;const comp=c.createDynamicsCompressor();this.master.connect(comp).connect(c.destination);
  const len=c.sampleRate*2;this.noise=c.createBuffer(1,len,c.sampleRate);const d=this.noise.getChannelData(0);for(let i=0;i<len;i++)d[i]=Math.random()*2-1;
  const gain=(v,to=this.master)=>{const g=c.createGain();g.gain.value=v;g.connect(to);return g;},osc=(type,to)=>{const o=c.createOscillator();o.type=type;o.connect(to);o.start();return o;};
  this.engineGain=gain(0);this.engineFilter=c.createBiquadFilter();this.engineFilter.type='lowpass';this.engineFilter.connect(this.engineGain);this.engineA=osc('sawtooth',this.engineFilter);this.engineB=osc('square',gain(.35,this.engineFilter));
  this.sirenGain=gain(0);this.siren=osc('triangle',this.sirenGain);this.rainGain=gain(0);const f=c.createBiquadFilter();f.type='bandpass';f.frequency.value=1800;f.Q.value=.3;f.connect(this.rainGain);const n=c.createBufferSource();n.buffer=this.noise;n.loop=true;n.connect(f);n.start();
  this.radioGain=gain(.17);this.hornGain=gain(0);this.hornA=osc('square',this.hornGain);this.hornB=osc('square',this.hornGain);
 }
 setOn(v){this.on=v;if(this.ctx)this.master.gain.setTargetAtTime(v?.7:0,this.ctx.currentTime,.03);}
 hold(v){this.held=v;if(!this.ctx)return;if(v)this.ctx.suspend();else this.ctx.resume();}
 burst(freq,time,vol,type='lowpass'){if(!this.ctx||this.held)return;const c=this.ctx,n=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(),t=c.currentTime;n.buffer=this.noise;f.type=type;f.frequency.setValueAtTime(freq,t);f.frequency.exponentialRampToValueAtTime(Math.max(40,freq*.2),t+time);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+time);n.connect(f).connect(g).connect(this.master);n.start(t,Math.random());n.stop(t+time);}
 tone(freq,time,vol,type='sine',at=0,to=this.master,cut=0){if(!this.ctx||this.held)return;const c=this.ctx,o=c.createOscillator(),g=c.createGain(),t=Math.max(c.currentTime,at||c.currentTime);o.type=type;o.frequency.value=freq;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(.001,t+time);if(cut){const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=cut;o.connect(f).connect(g);}else o.connect(g);g.connect(to);o.start(t);o.stop(t+time+.02);}
 crash(speed){const v=Math.min(1,.15+speed/22);this.burst(2600,.18+v*.4,v*.9);this.tone(70,.25,v*.6,'triangle');}
 punch(hit){this.burst(hit?700:1500,hit?.13:.09,hit?.7:.15,hit?'lowpass':'bandpass');}
 thunder(){this.burst(220,2.2,.7);}
 cash(){[84,88,91].forEach((n,i)=>this.tone(hz(n),.22,.16,'triangle',this.ctx?this.ctx.currentTime+i*.07:0));}
 good(){[72,76,79,84].forEach((n,i)=>this.tone(hz(n),.4,.18,'triangle',this.ctx?this.ctx.currentTime+i*.12:0));}
 bad(){[64,60,55].forEach((n,i)=>this.tone(hz(n),.45,.18,'triangle',this.ctx?this.ctx.currentTime+i*.17:0));}
 ring(){for(let i=0;i<4;i++)this.tone(i%2?1180:940,.12,.12,'square',this.ctx?this.ctx.currentTime+i*.13:0);}
 bell(){this.tone(2100,.35,.22,'sine');this.tone(3170,.25,.1,'sine');}
 distantHorn(){this.tone(330+Math.random()*180,.22,.035,'square',0,this.master,900);}
 horn(on,sound){if(!this.ctx)return;const f=sound==='bus'?[185,233]:sound==='cng'?[520,655]:[392,494];this.hornA.frequency.value=f[0];this.hornB.frequency.value=f[1];this.hornGain.gain.setTargetAtTime(on?.09:0,this.ctx.currentTime,.012);}
 nextStation(){this.station=(this.station+1)%(STATIONS.length+1);this.beat=0;this.nextNote=0;return STATIONS[this.station-1]?.name||null;}
 update({speed=0,throttle=false,sound=null,police=Infinity,rain=0,radio=false}){
  if(!this.ctx||this.held)return;const c=this.ctx,t=c.currentTime,motor=sound&&sound!=='bell',v=Math.abs(speed),span=sound==='sport'?7:5,gear=v%span/span,base={sport:58,car:46,cng:78,bus:31}[sound]||40;
  this.engineA.frequency.setTargetAtTime(base*(1+gear*.8+Math.floor(v/span)*.16),t,.05);this.engineB.frequency.setTargetAtTime(base*.5*(1+gear*.8+Math.floor(v/span)*.16),t,.05);this.engineFilter.frequency.setTargetAtTime(260+v*34+(throttle?380:0),t,.08);this.engineGain.gain.setTargetAtTime(motor?(throttle?.15:.085):0,t,.08);
  this.siren.frequency.setTargetAtTime(Math.floor(t*1.7)%2?640:860,t,.07);this.sirenGain.gain.setTargetAtTime(police<130?.11*(1-police/130)**1.4:0,t,.1);this.rainGain.gain.setTargetAtTime(rain*.17,t,.3);
  const s=STATIONS[this.station-1];if(!s||!radio){this.nextNote=0;return;}
  const step=60/s.bpm/2;if(!this.nextNote||this.nextNote<t-.5)this.nextNote=t+.05;
  while(this.nextNote<t+.2){const b=this.beat++,bar=Math.floor(b/16),line=bar%4<2?s.lead:s.alt,n=line[b%16],shift=s.bass[bar%s.bass.length],at=this.nextNote;
   if(n!==null)this.tone(hz(s.root+n+(bar%8===7?12:0)),step*1.7,.5,s.wave,at,this.radioGain,s.cut);if(b%4===0)this.tone(hz(s.root+shift-24),step*3.4,.75,'triangle',at,this.radioGain);if(b%16===0)for(const k of [0,3,7])this.tone(hz(s.root+shift-12+k),step*14,.13,'triangle',at,this.radioGain);
   const hit=s.drum[b%8];if(hit==='x')this.tone(62,.16,.9,'sine',at,this.radioGain);else if(hit==='o')this.tone(190,.09,.4,'triangle',at,this.radioGain);else this.tone(5200,.025,.07,'square',at,this.radioGain);
   this.nextNote+=step;}
 }
}
