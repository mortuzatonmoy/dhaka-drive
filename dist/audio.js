// Engine and horn are recordings; everything else comes from sfx.js.
import {Effects} from './sfx.js?v=dhaka-24';
const asset=name=>new URL('./audio/'+name,import.meta.url).href;
export const STATIONS=[];
/** Made engines laid over the recording, each with its own voice: firing note in Hz at rest, per gear and within a gear. */
export const VOICES={bus:{idle:31,gear:3,rise:25,pull:5,span:3.6,tone:240,open:9,chop:.34,volume:.4},cng:{idle:58,gear:9,rise:52,pull:12,span:4.2,tone:820,open:42,chop:.7,beat:17,volume:.13},moto:{idle:52,gear:13,rise:96,pull:20,span:6,tone:620,open:58,chop:.55,volume:.17},super:{idle:66,gear:15,rise:150,pull:30,span:9,tone:880,open:46,chop:.3,volume:.17},car:{idle:40,gear:6,rise:44,pull:8,span:5,tone:380,open:16,chop:.16,volume:.1}};
/** How much of the recording is left under them, and how it is pitched. */
const MIX={bus:{rate:.5,level:.62},cng:{rate:1.42,level:.3},moto:{rate:1.36,level:.34},super:{rate:1.62,level:.42},car:{rate:.9,level:.85}};
export class GameAudio {
 constructor({contextFactory,fetcher=(...args)=>globalThis.fetch(...args),onStatus=()=>{}}={}){
  this.on=true;this.held=false;this.station=0;this.status='locked';this.buffers={};this.hornCount=0;this.isEngineActive=false;this.fetcher=fetcher;this.onStatus=onStatus;
  this.contextFactory=contextFactory||(()=>{const C=globalThis.AudioContext||globalThis.webkitAudioContext;return C?new C():null;});
 }
 report(status){this.status=status;this.onStatus(status);}
 unlock(){
  if(this.ctx){if(!this.held&&this.ctx.state==='suspended')this.ctx.resume().catch(()=>this.report('blocked'));return this.loading;}
  try{this.ctx=this.contextFactory();if(!this.ctx){this.report('unavailable');return Promise.resolve(false);}}catch{this.report('unavailable');return Promise.resolve(false);}
  const c=this.ctx;this.master=c.createGain();this.master.gain.value=this.on?.7:0;this.master.connect(c.destination);
  this.engineGain=c.createGain();this.engineGain.gain.value=0;this.engineGain.connect(this.master);
  if(typeof c.createOscillator==='function')this.fx=new Effects(c,this.master);
  if(this.held)c.suspend().catch(()=>{});else c.resume().catch(()=>this.report('blocked'));this.report('loading');
  this.loading=Promise.all(['engine','horn'].map(async name=>{
   const response=await this.fetcher(asset(name+'.wav'));if(!response.ok)throw Error('Audio file unavailable');
   const buffer=await c.decodeAudioData(await response.arrayBuffer());if(buffer.duration<.1)throw Error('Empty audio');return [name,buffer];
  })).then(entries=>{
   this.buffers=Object.fromEntries(entries);const source=c.createBufferSource();source.buffer=this.buffers.engine;source.loop=true;source.connect(this.engineGain);source.start();this.engine=source;this.report('ready');
   if(this.hornHeld&&!this.held&&this.on)this.playHorn();return true;
  }).catch(error=>{this.error=String(error?.message||error);console.warn('Game audio loading failed:',this.error);this.report('unavailable');return false;});return this.loading;
 }
 setOn(value){this.on=value;if(this.ctx)this.master.gain.setTargetAtTime(value?.7:0,this.ctx.currentTime,.03);if(!value){this.isEngineActive=false;this.stopHorn();}}
 hold(value){this.held=value;if(!this.ctx)return;if(value){this.isEngineActive=false;this.hornHeld=false;this.stopHorn();this.ctx.suspend().catch(()=>{});}else this.ctx.resume().catch(()=>this.report('blocked'));}
 stopHorn(){if(this.hornSource){try{this.hornSource.stop();}catch{}this.hornSource.disconnect();this.hornSource=null;}}
 playHorn(){
  if(!this.ctx||!this.buffers.horn||this.held||!this.on)return;this.stopHorn();
  const source=this.ctx.createBufferSource(),gain=this.ctx.createGain();source.buffer=this.buffers.horn;gain.gain.value=.55;source.connect(gain);gain.connect(this.master);this.hornSource=source;
  this.hornCount++;source.onended=()=>{source.disconnect();gain.disconnect();if(this.hornSource===source)this.hornSource=null;};source.start();
 }
 horn(pressed,sound){const active=Boolean(pressed&&sound!=='bell');if(active&&!this.hornHeld){this.hornHeld=true;this.playHorn();}else if(!active)this.hornHeld=false;}
 update({speed=0,throttle=false,sound=null,paused=false,police=Infinity,rain=0,skid=0,nitro=false,train=0,near=null}={}){
  if(this.fx&&!this.held){const f=this.fx,go=paused?0:1,near=Number.isFinite(police)?Math.max(0,1-police/150):0,fast=Math.max(0,Math.abs(speed)-10)/22;
   f.level(f.siren,go*near*near*.17,.15);f.level(f.loops.rain,go*rain*.3,.3);f.level(f.loops.skid,go*skid*.34,.05);f.level(f.loops.nitro,go*(nitro?.42:0),.07);f.level(f.loops.wind,go*Math.max(Math.min(1,fast)*.13,train*.22),.2);}
  if(this.fx?.motor&&!this.held){const f=this.fx,on=!paused&&this.on,v=Math.abs(speed),made=on&&sound?VOICES[sound]:null,span=made?.span||5,rev=v%span/span,gear=Math.floor(v/span);
   if(made)f.run(f.motor,{hz:made.idle+gear*made.gear+rev*made.rise+(throttle?made.pull:0),tone:made.tone+v*made.open+(throttle?made.tone*.5:0),chop:made.chop,beat:made.beat?made.beat*(1+rev*.7+gear*.2):undefined},made.volume*(throttle?1:.62));else f.level(f.motor.g,0,.12);
   f.run(f.busNear,{hz:46+(near?.bus||0)*20,tone:330,chop:.3},on?(near?.bus||0)*.2:0,.2);f.run(f.cngNear,{hz:92+(near?.cng||0)*36,tone:1150,chop:.62,beat:23},on?(near?.cng||0)*.075:0,.2);}
  if(!this.engine||this.held)return;const t=this.ctx.currentTime,motor=Boolean(sound&&sound!=='bell'&&!paused),v=Math.min(45,Math.abs(speed)),span=sound==='sport'?7:5,gear=Math.floor(v/span),rev=(v%span)/span;
  const rate=Math.min(2.35,.65+gear*.12+rev*.62+(throttle?.13:0));this.engine.playbackRate.setTargetAtTime(rate*(MIX[sound]?.rate||1),t,.1);
  this.isEngineActive=motor&&this.on;this.engineGain.gain.setTargetAtTime(motor?(throttle?.52:.32)*(MIX[sound]?.level??1):0,t,.09);
 }
 play(name,...args){if(this.fx&&this.on&&!this.held&&this.ctx.state==='running')this.fx[name](...args);}
 tone(f,duration,volume,type){this.play('tone',f,duration,volume,type);}
 crash(force=5){this.play('crash',force);} punch(hit){this.play('punch',hit);} thunder(){this.play('thunder');}
 cash(){this.play('cash');} good(){this.play('good');} bad(){this.play('bad');} ring(){this.play('ring');} bell(){this.play('bell');} find(){this.play('find');} munch(){this.play('munch');}
 /** The air of the place: traffic hum, voices, water, night insects, and now and then a bird, a bell or a hawker. */
 ambience(dt,{city=0,crowd=0,water=0,night=0,green=0,lanes=0,rain=0,muffled=false,paused=false}={}){
  if(!this.fx||this.held)return;const f=this.fx,go=paused?0:muffled?.35:1,t=this.ctx.currentTime,sway=.75+.25*Math.sin(t*.7)*Math.sin(t*1.9);
  f.level(f.loops.hum,go*city*.34,.6);f.level(f.loops.murmur,go*Math.min(1,crowd)*.16*sway,.3);f.level(f.loops.lap,go*water*.14*(.6+.4*Math.sin(t*1.3)),.3);f.level(f.crickets,paused||muffled?0:night*(1-rain)*(.004+green*.011),.8);
  if(paused||muffled||rain>.4)return;const at=(rate)=>Math.random()<rate*dt;
  if(night<.4&&at(.05+green*.4))this.play('bird');if(night<.5&&at(.05*city))this.play('caw');if(at(crowd*.09))this.play('hawker');if(at(lanes*.16))this.play('bell');if(at(crowd*.14))this.play('clatter');
 }
 bark(v){this.play('bark',v);} whistle(v){this.play('whistle',v);} shutter(v){this.play('shutter',v);}
 glass(v){this.play('glass',v);} knock(kind,v){this.play('knock',kind,v);}
 jump(){this.play('jump');} neigh(){this.play('neigh');} boom(v){this.play('boom',v);} clink(v){this.play('clink',v);} impact(k,v){this.play('impact',k,v);} gun(kind,v){this.play('gun',kind,v);} reload(t){this.play('reload',t);} splash(v){this.play('splash',v);}
 step(on,v){this.play('step',on,v);}
 door(){this.play('hiss_door');}
 distantHorn(){if(!this.fx||!this.on||this.held||!this.buffers.horn)return;const s=this.ctx.createBufferSource(),soft=this.fx.filter('lowpass',700,.5),g=this.ctx.createGain();s.buffer=this.buffers.horn;s.playbackRate.value=.8+Math.random()*.5;g.gain.value=.05+Math.random()*.05;s.connect(soft);soft.connect(g);g.connect(this.master);s.onended=()=>g.disconnect();s.start();}
 nextStation(){this.station=0;return null;}
}
