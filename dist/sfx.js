// Short effects made in code, so nothing extra has to download. The engine and horn stay recordings.
export class Effects{
 constructor(ctx,out){
  this.ctx=ctx;this.out=out;const n=ctx.sampleRate*2,b=ctx.createBuffer(1,n,ctx.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;this.noise=b;
  this.loops={rain:this.hiss('lowpass',1500,.5),skid:this.hiss('bandpass',1150,5),nitro:this.hiss('bandpass',700,.8),wind:this.hiss('lowpass',420,.4),hum:this.hiss('lowpass',150,.6),murmur:this.hiss('bandpass',430,1.1),lap:this.hiss('lowpass',520,.7)};
  // Engines beyond the recording: a firing note, its lower half, and a chop for the beat of a single cylinder.
  const motor=()=>{const a=ctx.createOscillator(),b=ctx.createOscillator(),beat=ctx.createOscillator(),depth=ctx.createGain(),chopped=ctx.createGain(),soft=this.filter('lowpass',900,.8),g=ctx.createGain(),low=ctx.createGain();a.type='sawtooth';b.type='square';beat.type='square';low.gain.value=.5;depth.gain.value=.4;chopped.gain.value=.6;g.gain.value=0;a.connect(chopped);b.connect(low);low.connect(chopped);beat.connect(depth);depth.connect(chopped.gain);chopped.connect(soft);soft.connect(g);g.connect(out);for(const o of [a,b,beat])o.start();return {a,b,beat,depth,soft,g};};
  this.motor=motor();this.busNear=motor();this.cngNear=motor();
  // Crickets: a high note chopped into chirps.
  const cr=ctx.createOscillator(),chop=ctx.createOscillator(),gate=ctx.createGain(),night=ctx.createGain();cr.type='sine';cr.frequency.value=4350;chop.type='square';chop.frequency.value=17;gate.gain.value=0;night.gain.value=0;chop.connect(gate.gain);cr.connect(gate);gate.connect(night);night.connect(out);cr.start();chop.start();this.crickets=night;
  // A two-tone siren: one oscillator swept by a slow square wave.
  const o=ctx.createOscillator(),sweep=ctx.createOscillator(),depth=ctx.createGain(),soft=ctx.createBiquadFilter(),gain=ctx.createGain();
  o.type='sawtooth';o.frequency.value=760;sweep.type='triangle';sweep.frequency.value=.75;depth.gain.value=210;soft.type='lowpass';soft.frequency.value=1500;gain.gain.value=0;
  sweep.connect(depth);depth.connect(o.frequency);o.connect(soft);soft.connect(gain);gain.connect(out);o.start();sweep.start();this.siren=gain;
 }
 filter(type,f,q){const x=this.ctx.createBiquadFilter();x.type=type;x.frequency.value=f;x.Q.value=q;return x;}
 hiss(type,f,q){const s=this.ctx.createBufferSource(),x=this.filter(type,f,q),g=this.ctx.createGain();s.buffer=this.noise;s.loop=true;g.gain.value=0;s.connect(x);x.connect(g);g.connect(this.out);s.start();return g;}
 level(gain,v,time=.09){gain.gain.setTargetAtTime(v,this.ctx.currentTime,time);}
 envelope(volume,duration,at){const g=this.ctx.createGain();g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(Math.max(.0002,volume),at+.006);g.gain.exponentialRampToValueAtTime(.0001,at+duration);g.connect(this.out);return g;}
 tone(f,duration=.2,volume=.15,type='sine',delay=0,to=f){const at=this.ctx.currentTime+delay,o=this.ctx.createOscillator(),g=this.envelope(volume,duration,at);o.type=type;o.frequency.setValueAtTime(f,at);if(to!==f)o.frequency.exponentialRampToValueAtTime(to,at+duration);o.connect(g);o.start(at);o.stop(at+duration+.02);o.onended=()=>g.disconnect();}
 burst(type,f,q,duration,volume,delay=0){const at=this.ctx.currentTime+delay,s=this.ctx.createBufferSource(),x=this.filter(type,f,q),g=this.envelope(volume,duration,at);s.buffer=this.noise;s.loop=true;s.connect(x);x.connect(g);s.start(at,Math.random());s.stop(at+duration+.02);s.onended=()=>g.disconnect();}
 /** A tank going up: a deep thud, a long roll, things raining down. */
 boom(v=1){this.tone(74,.9,.95*v,'sine',0,24);this.burst('lowpass',420,.5,1.5,1*v);this.burst('lowpass',1500,.6,.35,.8*v);this.burst('bandpass',240,.5,2.4,.4*v,.18);for(let k=0;k<9;k++)this.burst('bandpass',1500+Math.random()*2200,3,.09,.1*v,.5+Math.random()*1.3);}
 clink(v=1){this.tone(3400+Math.random()*1500,.07,.05*v,'triangle');}
 impact(kind,v=1){if(kind==='metal'){this.tone(1500+Math.random()*900,.16,.1*v,'triangle');this.burst('bandpass',3200,2.5,.07,.25*v);}else{this.burst('bandpass',1500,1.2,.09,.3*v);this.burst('lowpass',700,.8,.12,.2*v);}}
 crash(force){const v=Math.min(1,.25+force/18);this.tone(120,.28,.55*v,'sine',0,42);this.burst('lowpass',900+force*70,.6,.3+v*.25,.6*v);this.burst('bandpass',2600,1.4,.2,.28*v,.02);if(force>9)for(let k=0;k<4;k++)this.tone(2100+Math.random()*2600,.12,.05,'triangle',.05+k*.05);}
 punch(hit){this.burst('bandpass',hit?420:1100,.9,hit?.13:.1,hit?.6:.16);if(hit)this.tone(150,.12,.5,'sine',0,60);}
 /** A shot: the crack, the thump behind it, and its echo off the houses. */
 gun(kind,v=1){const big=kind==='shotgun',quick=kind==='rifle';this.burst('highpass',big?1400:2200,.5,.05,.75*v);this.burst('lowpass',big?900:quick?1500:1900,.7,big?.34:.16,.95*v);this.tone(big?95:150,big?.3:.14,.8*v,'sine',0,big?34:52);if(!quick){this.burst('bandpass',620,.6,big?.9:.55,.13*v,.07);this.burst('lowpass',380,.6,1.1,.09*v,.2);}else this.burst('bandpass',700,.7,.3,.08*v,.05);if(big){this.burst('bandpass',1700,3,.05,.2*v,.38);this.burst('bandpass',1200,3,.06,.22*v,.52);}}
 /** Magazine out, magazine in, slide home. */
 reload(time=1.2){for(const [at,f,v]of [[.12,1500,.16],[time*.55,1100,.2],[time*.86,2100,.24]]){this.burst('bandpass',f,3.5,.05,v,at);this.tone(f*.4,.04,v*.25,'square',at);}}
 thunder(){this.burst('lowpass',210,.5,2.6,.75,.25);this.burst('lowpass',90,.5,3.6,.8,.5);}
 cash(){this.tone(1320,.09,.12,'square');this.tone(1980,.24,.12,'square',.08);}
 good(){[523,659,784,1047].forEach((f,i)=>this.tone(f,.3,.17,'triangle',i*.1));}
 bad(){[392,311,233].forEach((f,i)=>this.tone(f,.34,.17,'triangle',i*.16));}
 ring(){for(let r=0;r<2;r++)for(let k=0;k<8;k++)this.tone(k%2?1175:1480,.06,.1,'square',r*.85+k*.06);}
 bell(){for(let k=0;k<3;k++){this.tone(2480,.3,.15,'sine',k*.12);this.tone(3720,.2,.07,'sine',k*.12);}}
 find(){[1047,1319,1568,2093].forEach((f,i)=>this.tone(f,.35,.12,'sine',i*.07));}
 bird(){const f=2600+Math.random()*1500,n=2+Math.floor(Math.random()*4);for(let k=0;k<n;k++)this.tone(f*(1+Math.random()*.15),.09,.035,'sine',k*.14,f*(.8+Math.random()*.5));}
 /** Set one of the made engines: hz is the firing rate, tone its brightness, chop how uneven it beats. */
 run(m,{hz,tone,chop,beat=hz/2},volume,time=.08){const t=this.ctx.currentTime;m.a.frequency.setTargetAtTime(hz,t,time);m.b.frequency.setTargetAtTime(hz/2,t,time);m.beat.frequency.setTargetAtTime(beat,t,time);m.soft.frequency.setTargetAtTime(tone,t,time);m.depth.gain.setTargetAtTime(chop,t,time);m.g.gain.setTargetAtTime(volume,t,time);}
 /** One footfall on what is underfoot. */
 /** A horse calls: a high wavering cry that falls away in a flutter. */
 neigh(){for(let k=0;k<13;k++){const f=1350-k*62+Math.sin(k*1.9)*190;this.tone(f,.09,.16*(1-k/15),'sawtooth',k*.062,f*.86);this.burst('bandpass',f*1.6,5,.06,.07*(1-k/15),k*.062);}for(let k=0;k<6;k++)this.burst('lowpass',420,1,.05,.16*(1-k/7),.86+k*.07);}
 step(on='road',v=.6){const k=.9+Math.random()*.2;if(on==='hoof'){this.tone(210*k,.05,.34*v,'sine',0,95);this.burst('bandpass',1150*k,3.2,.045,.3*v);}else if(on==='hoofsand'){this.burst('lowpass',240*k,.8,.1,.42*v);this.burst('bandpass',900*k,.6,.12,.1*v,.02);}else if(on==='grass'){this.burst('highpass',2400*k,.5,.09,.09*v);this.burst('lowpass',320*k,.6,.06,.16*v);}else if(on==='sand'){this.burst('bandpass',1500*k,.5,.13,.1*v);}else if(on==='wood'){this.burst('bandpass',240*k,2.4,.09,.42*v);this.tone(120*k,.06,.09*v,'sine',0,80);}else if(on==='metal'){this.tone(410*k,.13,.04*v,'triangle');this.burst('bandpass',900*k,3,.06,.16*v);}else if(on==='wet'){this.burst('lowpass',1300*k,.7,.12,.24*v);this.burst('highpass',2900*k,.6,.08,.09*v,.02);}else if(on==='tile'){this.burst('bandpass',1050*k,1.6,.045,.22*v);this.burst('lowpass',210*k,.8,.05,.2*v);}else{this.burst('bandpass',760*k,1.1,.05,.2*v);this.burst('lowpass',190*k,.8,.05,.2*v);}}
 cluck(){for(let k=0;k<4;k++)this.tone(720+Math.random()*260,.07,.05,'sawtooth',k*.1+Math.random()*.03,480);}
 quack(){for(let k=0;k<2+Math.random()*2;k++){this.tone(410,.13,.05,'sawtooth',k*.2,300);this.burst('bandpass',1150,4,.1,.05,k*.2);}}
 caw(){for(let k=0;k<2;k++){this.burst('bandpass',1050,3,.2,.09,k*.34);this.tone(560,.2,.03,'sawtooth',k*.34,430);}}
 hawker(){for(let k=0;k<4;k++)this.tone(1750+(k%2)*180,.24,.03,'triangle',k*.2);}
 clatter(){for(let k=0;k<3;k++)this.burst('bandpass',2100+Math.random()*1500,4,.06,.06,k*.09+Math.random()*.05);}
 hiss_door(){this.burst('highpass',3200,.6,.5,.1);}
 glass(v=1){this.burst('highpass',4200,.7,.35,.34*v);for(let k=0;k<7;k++)this.tone(2600+Math.random()*3800,.1+Math.random()*.16,.05*v,'triangle',.02+Math.random()*.32);}
 knock(kind,v=1){if(kind==='metal'){for(const f of [310,523,811])this.tone(f*(.94+Math.random()*.1),.5,.09*v,'triangle');this.burst('bandpass',1500,2,.12,.3*v);}else if(kind==='wood'){this.burst('bandpass',620,2.4,.12,.5*v);this.burst('bandpass',980,3,.09,.35*v,.05);}else if(kind==='stone'){this.burst('lowpass',900,.7,.2,.5*v);this.burst('bandpass',2400,2,.12,.2*v,.03);}else this.burst('bandpass',480,1.6,.14,.45*v);}
 bark(v=1){const f=380+Math.random()*160;for(let k=0;k<1+(Math.random()<.5);k++){this.tone(f,.1,.12*v,'sawtooth',k*.19,f*.62);this.burst('bandpass',900,1.6,.09,.16*v,k*.19);}}
 whistle(v=1){for(let k=0;k<2;k++)for(let q=0;q<5;q++)this.tone(2250+(q%2)*170,.07,.05*v,'sine',k*.75+q*.075);}
 shutter(v=1){for(let k=0;k<12;k++)this.burst('bandpass',1300+Math.random()*900,3,.07,.13*v,k*.13);this.tone(95,.2,.16*v,'triangle',1.6,60);}
 jump(){this.burst('bandpass',700,.8,.12,.14);}
 splash(v=1){this.burst('lowpass',1500,.5,.45,.4*v);this.burst('highpass',2600,.6,.25,.16*v,.05);}
 munch(){for(let k=0;k<4;k++)this.burst('highpass',2300,.8,.07,.3,k*.17);}
}
