// Day, night and rain.
import * as THREE from '../../../dist/vendor/three.module.js';
import {daylight,duskGlow} from './rules.js?v=dhaka-22';
import {SEASONS,mistAt,goldAt} from './season.js?v=dhaka-22';
import {weather} from './surface.js?v=dhaka-22';
const C=c=>new THREE.Color(c),DAY=C('#bcd6de'),NIGHT=C('#141f38'),DUSK=C('#ee8a52'),HIGH=C('#2f7fc8'),HIGH_NIGHT=C('#060a18'),HIGH_DUSK=C('#4d4599'),RAIN=C('#7f9092'),SUN=C('#ffdab1'),MOON=C('#8fa9dc'),LOW=C('#ff9c5a'),WHITE=C('#ffffff'),ROSE=C('#ffb08a'),GOLD=C('#ffc26b'),MIST=C('#ffffff'),AIR=C('#e2f3f2'),WARM=C('#ffdcb4');
const DOME=`varying vec3 vD;uniform vec3 uLow,uHigh,uCloud,uSun;uniform float uTime,uNight,uRain,uDusk,uRich;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec3 d=normalize(vD);float up=max(d.y,0.);vec3 c=mix(uLow,uHigh,pow(smoothstep(.0,.5,up),.7));float s=max(dot(d,uSun),0.);
#ifdef ENV
 {float t=atan(d.x,d.z)*7.,k=h(vec2(floor(t),3.)),top=.03+.2*k*k+.05*h(vec2(floor(t*3.),8.));if(d.y<top){vec3 g=uLow*vec3(.3,.29,.26);if(d.y>-.02){float w=step(.35,fract(t*8.))*step(.4,fract(d.y*60.));g=mix(uLow*vec3(.42,.38,.33)*(.7+.6*k),uHigh*.4,w*.6)+vec3(1.,.66,.32)*w*step(.45,h(vec2(floor(t*8.),floor(d.y*60.))))*uNight*.6;}else g+=vec3(1.,.7,.4)*uNight*.035;gl_FragColor=vec4(g,1.);return;}}
#endif
 vec3 glow=mix(vec3(1.,.93,.78),vec3(1.,.5,.2),uDusk);c+=glow*(pow(s,8.)*.16+pow(s,90.)*.35)*(1.-uNight)*(1.-uRain*.8);
#ifndef ENV
 c+=vec3(1.,.95,.85)*smoothstep(.9994,.9997,s)*(1.-uNight)*(1.-uRain);
#endif

 if(uNight>.05){vec2 g=d.xz/(up+.25)*90.;float k=h(floor(g));vec2 f=fract(g)-.5;c+=vec3(.85,.9,1.)*step(.985,k)*smoothstep(.16,.0,length(f))*uNight*(1.-uRain)*smoothstep(.05,.3,up)*(.6+.4*sin(uTime*2.+k*400.));vec3 m=normalize(vec3(-.5,.62,.3));float q=dot(d,m);c+=vec3(.9,.93,1.)*smoothstep(.9990,.9993,q)*uNight*(1.-uRain*.9)+vec3(.25,.32,.5)*pow(max(q,0.),40.)*uNight*.35;}
 if(up>.015){vec2 p=d.xz/(up+.16)*1.1+uTime*.006;float w=n(p)*.5+n(p*2.1+3.)*.27;if(uRich>.5)w+=n(p*4.3+9.)*.14+n(p*9.1)*.09;else w+=.11;float a=smoothstep(.52-uRain*.34,.86-uRain*.3,w)*smoothstep(.015,.16,up);vec3 lit=uCloud*(.82+.3*smoothstep(.5,.9,w));lit+=glow*pow(s,5.)*.35*(1.-uNight);c=mix(c,lit,a*.88);}
 #ifdef ENV
 // Haze and dust take most of the blue out of the light by the time it reaches a wall.
 c=mix(c,vec3(dot(c,vec3(.3,.55,.15))),.5)*vec3(1.05,1.,.93);
 #endif
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
export class Sky{
 constructor(scene,sun,ambient,compact){
  Object.assign(this,{scene,sun,ambient});this.far=compact?300:470;this.fill=1;this.clock=0;this.sunDir=new THREE.Vector3(-.57,.78,.26);
  this.dome=new THREE.Mesh(new THREE.SphereGeometry(1,32,20),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,depthTest:false,fog:false,uniforms:{uLow:{value:C('#fff')},uHigh:{value:C('#fff')},uCloud:{value:C('#fff')},uSun:{value:new THREE.Vector3(0,1,0)},uTime:{value:0},uNight:{value:0},uRain:{value:0},uDusk:{value:0},uRich:{value:compact?0:1}},vertexShader:'varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position*10.,1.);gl_Position=p.xyww;}',fragmentShader:DOME}));this.dome.frustumCulled=false;this.dome.renderOrder=-100;scene.add(this.dome);this.wet=0;this.rain=0;this.raining=false;this.next=100;this.flash=0;this.color=C('#c3d5cd');
  this.count=compact?380:800;const p=new Float32Array(this.count*6);this.drops=[];
  for(let i=0;i<this.count;i++)this.drops.push({x:Math.random()*44-22,y:Math.random()*17,z:Math.random()*44-22,v:19+Math.random()*8});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3).setUsage(THREE.DynamicDrawUsage));
  this.lines=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:'#d2e4ea',transparent:true,opacity:0,depthWrite:false}));this.lines.frustumCulled=false;this.lines.visible=false;scene.add(this.lines);
  this.head=new THREE.SpotLight('#fff0c8',0,46,.52,.55,1.1);scene.add(this.head,this.head.target);
 }
 setRain(on,time=90){this.raining=on;this.next=time;}
 /** Returns true on the frame lightning strikes. */
 update(dt,clock,focus,lamps){
  let thunder=false;this.next-=dt;if(this.next<=0){this.raining=!this.raining&&Math.random()<(this.season?SEASONS[this.season].rain:.5);this.next=70+Math.random()*80;}
  this.rain+=Math.max(-dt*.25,Math.min(dt*.25,(this.raining?1:0)-this.rain));this.wet=Math.max(0,Math.min(1,this.wet+dt*(this.raining?.03:-.012)));
  if(this.rain>.8&&Math.random()<dt/22){this.flash=1;thunder=true;}this.flash=Math.max(0,this.flash-dt*2);
  const day=daylight(clock),dusk=duskGlow(clock),mist=this.season?mistAt(clock,this.season)*(1-this.rain*.6):0,gold=goldAt(clock)*(1-this.rain)*(1-mist*.6);this.mist=mist;this.gold=gold;this.night=1-day;
  this.color.copy(NIGHT).lerp(DAY,day).lerp(DUSK,dusk*.55*(1-this.rain*.7)).lerp(RAIN,this.rain*.6*(.25+day*.75)).lerp(GOLD,gold*.24);if(mist)this.color.lerp(MIST.set(SEASONS[this.season].air).multiplyScalar(.12+day*.88).lerp(ROSE,dusk*.4),mist*.7);if(this.flash>0)this.color.lerp(DAY,this.flash*.25);
  this.scene.background.copy(this.color);this.scene.fog.color.copy(this.color);this.scene.fog.far=this.far*(1-this.rain*.42)*(1-mist*.78);this.scene.fog.near=(60-this.rain*34)*(1-mist*.93);
  // The sun climbs from the airport side, crosses and sets behind the river.
  const turn=(clock/60-6)/12*Math.PI,up=Math.max(.2,Math.sin(turn));if(day>.12)this.sunDir.set(Math.cos(turn)*.95,up,.34).normalize();else this.sunDir.set(-.5,.72,.3).normalize();
  this.clock+=dt;const u=this.dome.material.uniforms;u.uTime.value=this.clock;u.uNight.value=this.night;u.uRain.value=this.rain;u.uDusk.value=dusk;u.uLow.value.copy(this.color);u.uHigh.value.copy(HIGH_NIGHT).lerp(HIGH,day).lerp(HIGH_DUSK,dusk*.6).lerp(this.color,Math.min(1,this.rain*.85+mist*.85));u.uCloud.value.set('#1b2740').lerp(WHITE,day).lerp(ROSE,dusk*.62).lerp(RAIN,this.rain*.7*(.3+day*.7));const low=Math.max(.02,Math.sin(turn));u.uSun.value.set(Math.cos(turn),low,.34).normalize();
  weather.uNight.value=this.night;weather.uWet.value=this.wet;weather.uSunDir.value.copy(day>.12?u.uSun.value:this.sunDir);weather.uSky.value.copy(this.color).lerp(u.uHigh.value,.35);
  this.sun.intensity=(.5+day*2.7)*(1-this.rain*.55)*(1-mist*.55)*(1+gold*.2);this.sun.color.copy(MOON).lerp(SUN,day).lerp(GOLD,gold*.75).lerp(LOW,dusk*.6);this.ambient.color.copy(AIR).lerp(WARM,Math.min(1,gold*.5+dusk*.25));this.ambient.intensity=(.72+day*1.38+gold*.25+mist*(.25+day*.8))*this.fill+this.flash*.5;
  this.head.intensity=lamps?this.night*150:0;this.head.position.set(focus.x+Math.sin(focus.yaw)*2,1.5,focus.z+Math.cos(focus.yaw)*2);this.head.target.position.set(focus.x+Math.sin(focus.yaw)*18,.1,focus.z+Math.cos(focus.yaw)*18);
  this.lines.visible=this.rain>.02;if(this.lines.visible){this.lines.material.opacity=this.rain*.42;this.lines.position.set(focus.x,0,focus.z);const a=this.lines.geometry.attributes.position.array;this.drops.forEach((d,i)=>{d.y-=d.v*dt;if(d.y<0){d.y+=17;d.x=Math.random()*44-22;d.z=Math.random()*44-22;}a.set([d.x,d.y,d.z,d.x+.07,d.y+.62,d.z],i*6);});this.lines.geometry.attributes.position.needsUpdate=true;}
  return thunder;
 }
}
