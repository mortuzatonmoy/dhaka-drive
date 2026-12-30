// Smoke, fire, dust and sparks as soft, turning, billowing puffs that always face the eye. Everything goes out in one draw.
import * as THREE from './vendor/three.module.js';
import {weather} from './surface.js?v=dhaka-26';
export const SMOKE=0,FIRE=1,SPARK=2;
const VERTEX=`attribute vec4 iAt,iTint;attribute vec4 iWay;varying vec2 vP;varying vec4 vTint;varying vec3 vWay;varying float vDeep,vUp;
void main(){vP=position.xy*2.;vTint=iTint;vWay=iWay.yzw;vec4 mv=viewMatrix*vec4(iAt.xyz,1.);float s=sin(iWay.x),c=cos(iWay.x);vec2 q=mat2(c,s,-s,c)*position.xy;vUp=q.y*2.;mv.xy+=q*iAt.w;mv.z+=iAt.w*.3;vDeep=-mv.z;gl_Position=projectionMatrix*mv;}`;
const FRAGMENT=`uniform vec3 uFog,uSunny;uniform vec2 uFar;uniform float uNight,uClock;varying vec2 vP;varying vec4 vTint;varying vec3 vWay;varying float vDeep,vUp;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){float r=length(vP),kind=vWay.x,seed=vWay.y,age=vWay.z;if(r>1.)discard;vec2 q=vP*1.35+seed*17.;
 float w=n(q*1.3+uClock*.12)*.55+n(q*2.7-uClock*.17)*.3+n(q*5.6)*.15,far=smoothstep(uFar.x,uFar.y,vDeep),near=clamp(vDeep*1.4-.5,0.,1.);vec3 c;float a;
 if(kind<.5){float m=smoothstep(1.,.34,r+(w-.5)*1.05);a=vTint.a*m*near;float lit=.6+.34*clamp(vUp*.5+.5+(w-.5)*.9,0.,1.);c=mix(vTint.rgb*lit*mix(vec3(1.),uSunny,.35)*mix(1.,.15,uNight),uFog,far);}
 else if(kind<1.5){float m=smoothstep(1.,.1,r+(w-.5)*1.3+age*.25),t=m*(1.-age*.75);a=vTint.a*m*near*(1.-far);c=mix(vec3(.75,.1,.01),mix(vec3(1.,.42,.05),vec3(1.,.93,.62),smoothstep(.45,.95,t)),smoothstep(.1,.5,t))*(1.+t*1.4);c*=vTint.rgb;}
 else{float m=smoothstep(1.,0.,r);a=vTint.a*m*m*(1.-far);c=vTint.rgb*2.2;}
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 // Fire adds light, smoke covers what is behind it.
 gl_FragColor=vec4(gl_FragColor.rgb*a,kind<.5?a:kind<1.5?a*.35:0.);}`;
const tone=new THREE.Color();
export class Fumes{
 constructor(scene,max=420){
  this.scene=scene;this.max=max;this.list=[];this.stacks=[];this.time=0;const g=new THREE.InstancedBufferGeometry(),p=new THREE.PlaneGeometry(1,1);g.index=p.index;g.setAttribute('position',p.attributes.position);
  this.at=new THREE.InstancedBufferAttribute(new Float32Array(max*4),4);this.tint=new THREE.InstancedBufferAttribute(new Float32Array(max*4),4);this.way=new THREE.InstancedBufferAttribute(new Float32Array(max*4),4);for(const [k,a]of [['iAt',this.at],['iTint',this.tint],['iWay',this.way]]){a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,a);}g.instanceCount=0;
  this.u={uFog:{value:new THREE.Color()},uSunny:{value:new THREE.Color('#fff2dc')},uFar:{value:new THREE.Vector2(60,300)},uNight:weather.uNight,uClock:{value:0}};
  this.mesh=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:this.u,vertexShader:VERTEX,fragmentShader:FRAGMENT,transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendEquation:THREE.AddEquation}));this.mesh.frustumCulled=false;this.mesh.renderOrder=6;scene.add(this.mesh);
 }
 /** One puff. It grows from `size` to `to` metres across while it lives, slows down by `drag` and climbs by `rise`. */
 puff({x,y,z,vx=0,vy=0,vz=0,size=.4,to=1.4,life=1.2,color='#8a8f8d',alpha=.5,kind=SMOKE,drag=1.5,rise=.6,late=9}){if(this.list.length>=this.max*.7)this.list.shift();tone.set(color);this.list.push({x,y,z,vx,vy,vz,size,to,life,age:0,r:tone.r,g:tone.g,b:tone.b,alpha,kind,drag,rise,late,turn:Math.random()*6.3,spin:(Math.random()-.5)*1.2,seed:Math.random()});}
 sparks(x,y,z,n,push={x:0,y:0,z:0},color='#ffc45c'){for(let k=0;k<n;k++)this.puff({x,y,z,vx:push.x+(Math.random()-.5)*5,vy:push.y+Math.random()*3.4,vz:push.z+(Math.random()-.5)*5,size:.09,to:.03,life:.18+Math.random()*.3,color,alpha:1,kind:SPARK,drag:.6,rise:-9});}
 /** Tall chimneys in sight; each always trails the same plume, worked out from the clock. */
 chimneys(list,each){this.stacks=list;this.each=each;}
 update(dt){
  this.time+=dt;this.u.uClock.value=this.time%1000;const f=this.scene.fog;this.u.uFog.value.copy(f.color);this.u.uFar.value.set(f.near,f.far);
  const A=this.at.array,T=this.tint.array,W=this.way.array;let n=0;const set=(x,y,z,s,r,g,b,a,turn,kind,seed,age)=>{if(n>=this.max||a<=.003)return;const k=n++*4;A[k]=x;A[k+1]=y;A[k+2]=z;A[k+3]=s;T[k]=r;T[k+1]=g;T[k+2]=b;T[k+3]=a;W[k]=turn;W[k+1]=kind;W[k+2]=seed;W[k+3]=age;};
  const blow=1+(weather.uWet.value||0)*.5;for(const s of this.stacks)for(let k=0;k<this.each;k++)set(...plume(s,k,this.each,this.time,blow));
  let keep=0;for(const p of this.list){p.age+=dt;if(p.age>=p.life)continue;const d=Math.exp(-p.drag*dt);p.vx*=d;p.vz*=d;p.vy=p.vy*d+p.rise*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.turn+=p.spin*dt;this.list[keep++]=p;const t=p.age/p.life,grow=1-(1-t)**2;set(p.x,p.y,p.z,p.size+(p.to-p.size)*grow,p.r,p.g,p.b,p.alpha*Math.min(1,t*p.late+(p.late>5?.25:0))*(1-t)**(p.kind===FIRE?.7:1.15),p.turn,p.kind,p.seed,t);}
  this.list.length=keep;this.mesh.geometry.instanceCount=n;this.mesh.visible=n>0;for(const a of [this.at,this.tint,this.way]){a.clearUpdateRanges();a.addUpdateRange(0,n*4);a.needsUpdate=true;}
 }
}
/** Puff k of n above a chimney at a moment: hot and dark at the mouth, then wide, pale and carried off by the wind. */
export function plume(s,k,n,time,blow=1){
 const own=Math.abs(Math.sin(s.x*3.1+s.z*1.7))*7,u=((time*.042+k/n+own)%1+1)%1,a=u*24,wob=Math.sin(time*.45+k*2.4+own)*.4*u*3,far=a**1.2*.4*blow,dark=Math.max(0,1-u*1.5),shade=.36-.24*dark;
 return [s.x+far+wob*.6,s.y+9*(1-Math.exp(-a*.2))+a*.34+wob*.4,s.z-far*.62+wob,2.3+a*.62,shade,shade*.985,shade*.97,Math.min(1,u*26)*Math.min(1,(1-u)*2.1)*.97,own+k*1.9+time*(k%2?.1:-.08),SMOKE,(k*.37+own)%1,u];
}
