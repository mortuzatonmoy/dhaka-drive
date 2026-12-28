// People who linger in Ishwardi: round the tea stalls, on the platforms, at the playing fields. Same interface as OutLife.
import {SPOTS,seeded,groundHeight,PLATFORMS,inPolygon} from './ishwardi.js?v=dhaka-10';
import {pointBlocked,toss,stepToss,tossPose} from './physics.js?v=dhaka-10';
import {thrown} from './crash.js?v=dhaka-10';
import {personModel} from './models.js?v=dhaka-10';
import {sit,stand,stride,sprawl} from './human.js?v=dhaka-10';
const CELL=60,GRID=new Map();SPOTS.forEach((s,id)=>{const k=Math.floor(s.x/CELL)+':'+Math.floor(s.z/CELL);(GRID.get(k)||GRID.set(k,[]).get(k)).push({...s,id,y:PLATFORMS.some(p=>inPolygon(p,s.x,s.z))?.3:.03});});
const SAY=['আরে ভাই! আস্তে চালান!','ও মাগো! দেখে চালাও!','চা-টাও শান্তিতে খেতে দিবা না?','স্টেশন এলাকায় এত জোরে চালায়?'];
export class IshFolk{
 constructor(scene,compact=false,rng=seeded(771)){
  this.rng=rng;this.time=0;this.sounds=[];this.wait=0;const shirts=['#bd684f','#5d8e9b','#d0be81','#98749e','#579782','#e0dccb','#3f5f86','#a8503f'];
  this.list=Array.from({length:compact?14:26},(_,n)=>{const m=personModel(shirts[n%8]);m.group.visible=false;m.group.rotation.order='YXZ';scene.add(m.group);const a={wild:true,kind:'person',is:'person',m,spec:{half:.3,hx:.3},hp:3,x:0,z:9e5,yaw:0,speed:0,spot:null,crash:null,flee:0,phase:n*1.7,name:'এলাকার মানুষ'};a.pose=a;return a;});
 }
 near(p){const i=Math.floor(p.x/CELL),j=Math.floor(p.z/CELL),out=[];for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)for(const s of GRID.get((i+a)+':'+(j+b))||[]){const d=Math.hypot(s.x-p.x,s.z-p.z);if(d<95)out.push({s,d});}return out.sort((a,b)=>a.d-b.d);}
 update(dt,p,{walls=[]}={}){
  this.time+=dt;this.sounds.length=0;this.wait-=dt;
  if(this.wait<=0){this.wait=.6;const taken=new Set(this.list.filter(a=>a.spot).map(a=>a.spot.id)),spots=this.near(p).filter(o=>!taken.has(o.s.id));
   for(const a of this.list){if(a.crash||this.time<a.flee)continue;const d=Math.hypot(a.x-p.x,a.z-p.z);if(a.spot&&d<100)continue;const next=spots.shift();if(!next){if(d>100){a.spot=null;a.m.group.visible=false;a.z=9e5;}continue;}const s=next.s;Object.assign(a,{spot:s,x:s.x,z:s.z,yaw:s.yaw,speed:0,hp:3});a.m.group.visible=true;if(s.pose==='sit')sit(a.m);else stand(a.m);}}
  for(const a of this.list){
   if(!a.m.group.visible)continue;if(a.crash){this.fly(a,dt,walls);continue;}
   const g=a.m.group,t=this.time+a.phase;
   if(this.time<a.flee){const x=a.x+Math.sin(a.yaw)*3.6*dt,z=a.z+Math.cos(a.yaw)*3.6*dt;if(!pointBlocked(x,z,walls,.35)){a.x=x;a.z=z;}else a.yaw+=1.3;a.speed=3.6;a.phase+=dt*7;stride(a.m,a.phase*1.4,.8);g.position.set(a.x,groundHeight(a.x,a.z)+.03,a.z);g.rotation.set(0,a.yaw,0);a.gone=true;continue;}
   const s=a.spot;if(!s)continue;
   if(a.gone){const dx=s.x-a.x,dz=s.z-a.z,d=Math.hypot(dx,dz);if(d>.4){a.yaw=Math.atan2(dx,dz);const x=a.x+dx/d*1.2*dt,z=a.z+dz/d*1.2*dt;if(pointBlocked(x,z,walls,.3)&&d<30){a.x=s.x;a.z=s.z;}else{a.x=x;a.z=z;}a.speed=1.2;a.phase+=dt*4;stride(a.m,a.phase,.44);g.position.set(a.x,groundHeight(a.x,a.z)+.03,a.z);g.rotation.set(0,a.yaw,0);continue;}a.gone=false;a.yaw=s.yaw;a.speed=0;if(s.pose==='sit')sit(a.m);else stand(a.m);}
   const low=s.pose==='sit';g.position.set(a.x,s.y-(low?.18:0),a.z);g.rotation.set(0,a.yaw+Math.sin(t*.4)*.12,0);if(a.m.face)a.m.face.rotation.set(0,Math.sin(t*.7)*.5,0);
   // Hands move while they talk or sip.
   if(low){a.m.arms[1].rotation.x=-.8-Math.max(0,Math.sin(t*.8))*.5;a.m.elbows[1].rotation.x=-.5-Math.max(0,Math.sin(t*.8))*1.3;}else if(s.pose==='talk'){a.m.arms[0].rotation.x=-.5+Math.sin(t*2.3)*.25*(Math.sin(t*.5)>0?1:0);a.m.elbows[0].rotation.x=-1.1+Math.sin(t*2.9)*.2;}
  }
 }
 obstacles(){return this.list.filter(a=>a.m.group.visible&&!a.crash).map(a=>({x:a.x,z:a.z,hx:.28,hz:.28,kind:'person',actor:a,h:1.8,velocity:{x:0,z:0}}));}
 hurl(a,vx,vz,up,turn,fall){a.crash={air:toss(up,turn),vx,vz,fall};}
 impact(k){const a=k.obstacle.actor;if(a.crash)return null;const t=thrown('person',k.impulse/(k.mass||70)),fall=k.fallen||t.out>3.5;if(t.out<1.2)return {actor:a,kind:'person',fallen:false,broken:false};this.hurl(a,-k.normal.x*t.out,-k.normal.z*t.out,t.up,fall?t.turn*(this.rng()<.5?-1:1):0,fall);this.scare(a,40);return {actor:a,kind:'person',fallen:fall,broken:false};}
 /** Everyone near a crash jumps up and runs from it. */
 scare(o,r=22){for(const a of this.list)if(a!==o&&a.m.group.visible&&!a.crash&&Math.hypot(a.x-o.x,a.z-o.z)<r){a.flee=this.time+2+this.rng()*3;a.yaw=Math.atan2(a.x-o.x,a.z-o.z);}}
 strike(a,yaw,power=1){if(a.crash)return null;a.hp-=power;if(a.hp<=0){this.hurl(a,Math.sin(yaw)*(2+power),Math.cos(yaw)*(2+power),1.6+power*.5,Math.PI/2,true);a.hp=3;this.scare(a,14);return {actor:a,down:true};}a.flee=this.time+4;a.yaw=yaw;return {actor:a,down:false};}
 punch(x,z,yaw,{reach=1.9,power=1}={}){let hit=null,best=reach;for(const a of this.list){if(!a.m.group.visible||a.crash)continue;const dx=a.x-x,dz=a.z-z,d=Math.hypot(dx,dz);if(d<best+.15&&(d<.7||(dx*Math.sin(yaw)+dz*Math.cos(yaw))/d>.45)){best=d;hit=a;}}return hit?this.strike(hit,yaw,power):null;}
 react(){return SAY[Math.floor(this.rng()*SAY.length)];}
 fly(a,dt,walls){const c=a.crash;stepToss(c.air,dt);const x=a.x+c.vx*dt,z=a.z+c.vz*dt;if(!pointBlocked(x,z,walls,.4)){a.x=x;a.z=z;}else{c.vx*=-.3;c.vz*=-.3;}const pace=Math.hypot(c.vx,c.vz),k=c.air.landed&&pace?Math.max(0,1-6.8*dt/pace):1;c.vx*=k;c.vz*=k;const q=tossPose(c.air,.36);if(c.fall)sprawl(a.m,Math.min(1,c.air.age*4));a.m.group.position.set(a.x,groundHeight(a.x,a.z)+q.y+.03,a.z);a.m.group.rotation.set(0,a.yaw,q.roll);if(c.air.age>c.air.time+(c.fall?3.4:.8)){a.crash=null;a.flee=this.time+4;a.yaw=this.rng()*6.3;stand(a.m);}}
}
