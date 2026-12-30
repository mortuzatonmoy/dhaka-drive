// Short effects made in code, so nothing extra has to download. The engine and horn stay recordings.
export class Effects{
 constructor(ctx,out){
  this.ctx=ctx;this.out=out;const n=ctx.sampleRate*2,b=ctx.createBuffer(1,n,ctx.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;this.noise=b;
  this.loops={rain:this.hiss('lowpass',1500,.5),skid:this.hiss('bandpass',1150,5),nitro:this.hiss('bandpass',700,.8),wind:this.hiss('lowpass',420,.4)};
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
 crash(force){const v=Math.min(1,.25+force/18);this.tone(120,.28,.55*v,'sine',0,42);this.burst('lowpass',900+force*70,.6,.3+v*.25,.6*v);this.burst('bandpass',2600,1.4,.2,.28*v,.02);if(force>9)for(let k=0;k<4;k++)this.tone(2100+Math.random()*2600,.12,.05,'triangle',.05+k*.05);}
 punch(hit){this.burst('bandpass',hit?420:1100,.9,hit?.13:.1,hit?.6:.16);if(hit)this.tone(150,.12,.5,'sine',0,60);}
 thunder(){this.burst('lowpass',210,.5,2.6,.75,.25);this.burst('lowpass',90,.5,3.6,.8,.5);}
 cash(){this.tone(1320,.09,.12,'square');this.tone(1980,.24,.12,'square',.08);}
 good(){[523,659,784,1047].forEach((f,i)=>this.tone(f,.3,.17,'triangle',i*.1));}
 bad(){[392,311,233].forEach((f,i)=>this.tone(f,.34,.17,'triangle',i*.16));}
 ring(){for(let r=0;r<2;r++)for(let k=0;k<8;k++)this.tone(k%2?1175:1480,.06,.1,'square',r*.85+k*.06);}
 bell(){for(let k=0;k<3;k++){this.tone(2480,.3,.15,'sine',k*.12);this.tone(3720,.2,.07,'sine',k*.12);}}
 find(){[1047,1319,1568,2093].forEach((f,i)=>this.tone(f,.35,.12,'sine',i*.07));}
 munch(){for(let k=0;k<4;k++)this.burst('highpass',2300,.8,.07,.3,k*.17);}
}
