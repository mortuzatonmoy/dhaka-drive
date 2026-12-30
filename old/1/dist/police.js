// Police cars chase along the street grid; an officer continues on foot when the player does.
import {ROAD_CENTERS,GRID_SIZE,ROAD_SPACING,WORLD_MIN,WORLD_MAX,roadIndex,clamp} from './city-layout.js?v=openworld-1';
import {pointBlocked} from './physics.js?v=openworld-1';
import {vehicleModel,personModel,bake} from './models.js?v=openworld-1';
const onRoad=v=>{const i=roadIndex(v);return Math.abs(v-ROAD_CENTERS[i])<13?i:-1;};
/** Where should a car at p steer next to reach t without cutting through a block? */
export function pursuitPoint(p,t){
 let tv=onRoad(t.x),th=onRoad(t.z);
 if(tv<0&&th<0){const i=roadIndex(t.x),j=roadIndex(t.z);if(Math.abs(t.x-ROAD_CENTERS[i])<Math.abs(t.z-ROAD_CENTERS[j]))tv=i;else th=j;}
 const far=Math.hypot(p.x-t.x,p.z-t.z)>24;
 const end=vertical=>vertical?{x:far?ROAD_CENTERS[tv]:clamp(t.x,ROAD_CENTERS[tv]-9.5,ROAD_CENTERS[tv]+9.5),z:t.z,final:true}:{x:t.x,z:far?ROAD_CENTERS[th]:clamp(t.z,ROAD_CENTERS[th]-9.5,ROAD_CENTERS[th]+9.5),final:true};
 if(tv>=0&&Math.abs(p.x-ROAD_CENTERS[tv])<8.5)return end(true);
 if(th>=0&&Math.abs(p.z-ROAD_CENTERS[th])<8.5)return end(false);
 const cell=(v,goal)=>{const f=(v-ROAD_CENTERS[0])/ROAD_SPACING;return clamp(goal>v?Math.ceil(f):Math.floor(f),0,GRID_SIZE-1);};
 const ix=roadIndex(p.x),iz=roadIndex(p.z),onV=Math.abs(p.x-ROAD_CENTERS[ix])<9.5,onH=Math.abs(p.z-ROAD_CENTERS[iz])<9.5;
 if(tv>=0){if(onH)return {x:ROAD_CENTERS[tv],z:ROAD_CENTERS[iz]};return {x:ROAD_CENTERS[ix],z:ROAD_CENTERS[cell(p.z,t.z)]};}
 if(onV)return {x:ROAD_CENTERS[ix],z:ROAD_CENTERS[th]};return {x:ROAD_CENTERS[cell(p.x,t.x)],z:ROAD_CENTERS[iz]};
}
const turn=(a,b)=>{let d=(b-a)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return d;};
export function stepPursuit(u,t,dt,max,obstacles=[],ram=false){
 const w=pursuitPoint(u,t),gap=Math.hypot(w.x-u.x,w.z-u.z),range=Math.hypot(t.x-u.x,t.z-u.z)-Math.max(0,(t.reach||0)-2.15),d=turn(u.yaw,Math.atan2(w.x-u.x,w.z-u.z));
 u.yaw+=clamp(d,-3.1*dt,3.1*dt);let goal=Math.abs(d)>.5?6:max;if(!w.final&&gap<18)goal=Math.min(goal,10);
 if(w.final&&range<16&&!ram)goal=Math.min(goal,Math.max(Math.abs(t.speed||0),(range-4.6)*1.4));if((range<4.4||w.final&&gap<2.5)&&!ram)goal=0;
 u.speed+=clamp(goal-u.speed,-22*dt,11*dt);u.speed=Math.max(0,u.speed);
 const x=clamp(u.x+Math.sin(u.yaw)*u.speed*dt,WORLD_MIN+2,WORLD_MAX-2),z=clamp(u.z+Math.cos(u.yaw)*u.speed*dt,WORLD_MIN+2,WORLD_MAX-2);let moved=false;
 if(!pointBlocked(x,u.z,obstacles,1)){moved=moved||Math.abs(x-u.x)>.001;u.x=x;}if(!pointBlocked(u.x,z,obstacles,1)){moved=moved||Math.abs(z-u.z)>.001;u.z=z;}
 u.stuck=moved||goal<1?0:(u.stuck||0)+dt;return range;
}
const inCar=u=>({x:u.x,z:u.z,hx:1.6,hz:1.6,kind:'police',actor:u,velocity:{x:Math.sin(u.yaw)*u.speed,z:Math.cos(u.yaw)*u.speed}});
export class PoliceForce{
 constructor(scene,compact=false,rng=Math.random){this.scene=scene;this.limit=compact?3:5;this.rng=rng;this.units=[];this.pool=[];this.bust=0;this.time=0;this.wait=0;this.known=null;this.track=0;}
 /** A fresh report: for a few seconds the force knows where the player is. */
 alert(){this.track=9;}
 clear(){for(const u of [...this.units])this.remove(u);this.bust=0;this.wait=0;this.known=null;this.track=0;}
 remove(u){u.model.group.visible=false;u.officer.group.visible=false;this.units.splice(this.units.indexOf(u),1);this.pool.push(u);}
 spawn(t){
  let u=this.pool.pop();if(!u){const model=vehicleModel('police'),officer=personModel('#3f5f9d');model.group.scale.setScalar(1);bake(officer.legs[0]);bake(officer.legs[1]);bake(officer.arms[0]);bake(officer.arms[1]);bake(officer.body,[...officer.legs,...officer.arms]);this.scene.add(model.group,officer.group);u={model,officer,police:true};}
  const ix=roadIndex(t.x),iz=roadIndex(t.z);let best=null;
  for(let n=0;n<14;n++){const i=clamp(ix+Math.floor(this.rng()*7)-3,0,GRID_SIZE-1),j=clamp(iz+Math.floor(this.rng()*7)-3,0,GRID_SIZE-1),x=ROAD_CENTERS[i],z=ROAD_CENTERS[j],d=Math.hypot(x-t.x,z-t.z);if(d<78||this.units.some(q=>Math.hypot(q.x-x,q.z-z)<12))continue;if(!best||d<best.d)best={x,z,d};}
  if(!best){this.pool.push(u);return;}
  Object.assign(u,{x:best.x,z:best.z,yaw:Math.atan2(t.x-best.x,t.z-best.z),speed:0,stuck:0,stun:0,foot:null,kx:0,kz:0,hitAt:-9});u.model.group.visible=true;this.units.push(u);
 }
 nearest(t){let d=Infinity;for(const u of this.units)d=Math.min(d,Math.hypot((u.foot||u).x-t.x,(u.foot||u).z-t.z));return d;}
 /** The player's vehicle struck a police car. */
 shove(u,normal,amount){u.kx-=normal.x*amount;u.kz-=normal.z*amount;if(amount<1)return;u.stun=Math.max(u.stun,Math.min(2.4,.5+amount*.12));u.speed*=.3;}
 punch(x,z,yaw){for(const u of this.units){const f=u.foot;if(f&&Math.hypot(f.x-x,f.z-z)<1.9){f.stun=2.6;return u;}}return null;}
 /** t: {x,z,speed,onFoot}. Returns what happened this frame. */
 update(dt,t,stars,obstacles){
  const out={seen:false,busted:false,ram:null};this.time+=dt;const wanted=Math.min(this.limit,stars);this.track=Math.max(0,this.track-dt);
  if(!this.known||this.track>0||this.units.some(u=>Math.hypot(u.x-t.x,u.z-t.z)<52))this.known={x:t.x,z:t.z};const known=this.known,seen=Math.hypot(known.x-t.x,known.z-t.z)<1;out.seen=stars>0&&(this.track>0);
  if(this.units.length<wanted){this.wait-=dt;if(this.wait<=0){this.spawn(known);this.wait=2.2;}}
  let grabbing=false;
  for(const u of [...this.units]){
   const range=Math.hypot(u.x-t.x,u.z-t.z);
   if(!stars||this.units.length>wanted&&range>60){if(range>70||(u.leaving=(u.leaving||0)+dt)>18){u.leaving=0;this.remove(u);continue;}}
   if(Math.hypot(u.x-known.x,u.z-known.z)>190||u.stuck>2.5&&range>35){this.remove(u);continue;}
   if(u.stuck>2.5){u.x=ROAD_CENTERS[roadIndex(u.x)];u.stuck=0;}
   if(u.kx||u.kz){const x=u.x+u.kx*dt,z=u.z+u.kz*dt;if(!pointBlocked(x,u.z,obstacles,1))u.x=x;if(!pointBlocked(u.x,z,obstacles,1))u.z=z;const k=Math.exp(-3*dt);u.kx=Math.abs(u.kx)<.05?0:u.kx*k;u.kz=Math.abs(u.kz)<.05?0:u.kz*k;}
   if(u.stun>0)u.stun-=dt;
   else if(!stars){const away={x:u.x+(u.x-t.x)*3,z:u.z+(u.z-t.z)*3,speed:9};stepPursuit(u,{x:clamp(away.x,WORLD_MIN+12,WORLD_MAX-12),z:clamp(away.z,WORLD_MIN+12,WORLD_MAX-12),speed:9},dt,9,obstacles);}
   else if(!u.foot)stepPursuit(u,seen?t:{...known,speed:0},dt,14+stars*2.2,obstacles,stars>=3&&!t.onFoot&&Math.abs(t.speed)>5);
   for(const other of this.units)if(other!==u){const dx=u.x-other.x,dz=u.z-other.z,d=Math.hypot(dx,dz)||1;if(d<4.6){u.x+=dx/d*dt*2.5;u.z+=dz/d*dt*2.5;}}
   if(!t.onFoot&&range<3.4){const dx=u.x-t.x,dz=u.z-t.z,d=Math.hypot(dx,dz)||1,x=u.x+(dx||1)/d*dt*4,z=u.z+dz/d*dt*4;if(!pointBlocked(x,u.z,obstacles,1))u.x=x;if(!pointBlocked(u.x,z,obstacles,1))u.z=z;}
   if(stars&&range<52)out.seen=true;const halted=!t.onFoot&&Math.abs(t.speed)<2.5;
   // Officer on foot.
   if(stars&&!u.foot&&u.stun<=0&&(t.onFoot&&range<17&&u.speed<9||halted&&range<16&&u.speed<1)){u.speed=0;u.foot={x:u.x+Math.cos(u.yaw)*1.7,z:u.z-Math.sin(u.yaw)*1.7,yaw:u.yaw,phase:0,stun:.4};}
   if(u.foot){const f=u.foot,chase=stars&&(t.onFoot||halted),goal=chase?t:u,dx=goal.x-f.x,dz=goal.z-f.z,d=Math.hypot(dx,dz);u.speed=0;
    if(f.stun>0)f.stun-=dt;
    else if(d>(chase?t.onFoot?1.1:(t.reach||2.15)+.3:1.9)){f.yaw=Math.atan2(dx,dz);const s=(chase?4.5:5)*dt,x=f.x+Math.sin(f.yaw)*s,z=f.z+Math.cos(f.yaw)*s;if(!pointBlocked(x,f.z,obstacles))f.x=x;if(!pointBlocked(f.x,z,obstacles))f.z=z;f.phase+=s*2.7;f.back=chase?0:(f.back||0)+dt;}
    if(chase&&d<(t.onFoot?1.8:(t.reach||2.15)+1)&&f.stun<=0&&(t.y||0)<1.2)grabbing=true;
    if((!chase&&(d<2.2||f.back>6))||range>45)u.foot=null;
   }
   if(stars&&!t.onFoot&&range-Math.max(0,(t.reach||0)-2.15)<6.2&&Math.abs(t.speed)<1.6&&u.stun<=0)grabbing=true;
   if(t.onFoot&&u.speed>4&&range<1.9&&(t.y||0)<1&&this.time-u.hitAt>1.5){u.hitAt=this.time;out.ram={unit:u,speed:u.speed};u.speed*=.2;}
   this.draw(u,stars);
  }
  this.bust=grabbing?this.bust+dt:Math.max(0,this.bust-dt*1.5);if(this.bust>(t.onFoot?1.2:2.4)){this.bust=0;out.busted=true;}
  out.grabbing=grabbing;return out;
 }
 draw(u,stars){const g=u.model.group;g.position.set(u.x,0,u.z);g.rotation.y=u.yaw;u.model.wheels.forEach(w=>w.rotation.x+=u.speed*.045);
  const on=stars&&Math.floor(this.time*2.6)%2;u.model.lamps[0].material.color.set(on?'#ff4a3d':'#6b2623');u.model.lamps[1].material.color.set(stars&&!on?'#4a8cff':'#23406e');
  const o=u.officer,f=u.foot;o.group.visible=Boolean(f);if(f){o.group.position.set(f.x,.22,f.z);o.group.rotation.y=f.yaw;o.legs.forEach((l,i)=>l.rotation.x=f.stun>0?0:Math.sin(f.phase+i*Math.PI)*.7);o.arms.forEach((a,i)=>a.rotation.x=f.stun>0?-2.4:-Math.sin(f.phase+i*Math.PI)*.6);}
 }
 obstacles(){return this.units.map(inCar);}
}
