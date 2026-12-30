// Police cars chase along the street grid; an officer continues on foot when the player does.
import {ROAD_CENTERS,GRID_SIZE,midOf,roadAhead,skirt,WORLD_MIN,WORLD_MAX,roadIndex,blockIndex,clamp} from './city-layout.js?v=dhaka-24';
import {pointBlocked,toss,stepToss,tossPose} from './physics.js?v=dhaka-24';
import {BANK,sideOf,insideWorld,groundHeight,gradeAt} from './outlands.js?v=dhaka-24';
import {falling,lay,upright} from './fall.js?v=dhaka-24';
import {stride,stand,sprawl} from './human.js?v=dhaka-24';
import {vehicleModel,personModel,bake} from './models.js?v=dhaka-24';
const onRoad=v=>{const i=roadIndex(v);return Math.abs(v-ROAD_CENTERS[i])<13?i:-1;};
/** Where should a car at p steer next to reach t without cutting through a block? */
/** Between the city and the land outside, everyone goes through the same two gates on the middle street. */
function gatePoint(p,t){
 const from=sideOf(p),to=sideOf(t);if(from===to&&from==='city')return null;if(to==='jetty')return {x:WORLD_MIN+4,z:t.z,inner:true};
 const side=from==='city'?to:from,west=side==='west',edge=west?WORLD_MIN:WORLD_MAX,out=west?-1:1,far=west?BANK:WORLD_MAX+28;
 if(from==='city'){if(Math.abs(p.z)<6.5&&Math.abs(p.x-edge)<26)return {x:far+out*8,z:0};return {x:edge-out*6,z:0,inner:true};}
 const beyond=(p.x-far)*out;if(to===from){if(beyond<0&&(t.x-far)*out>0)return {x:far+out*8,z:0};if(beyond>0&&(t.x-far)*out<0&&Math.abs(p.z)>5)return {x:far+out*5,z:0};return {x:t.x,z:t.z,final:true};}
 return beyond>0&&Math.hypot(p.x-far,p.z)>9?{x:far+out*4,z:0}:{x:edge-out*9,z:0};
}
export function pursuitPoint(p,t){
 const gate=gatePoint(p,t);if(gate&&!gate.inner)return gate;if(gate)return {...streetPoint(p,gate),final:false};return streetPoint(p,t);
}
function streetPoint(p,t){
 let tv=onRoad(t.x),th=onRoad(t.z);
 if(tv<0&&th<0){const i=roadIndex(t.x),j=roadIndex(t.z);if(Math.abs(t.x-ROAD_CENTERS[i])<Math.abs(t.z-ROAD_CENTERS[j]))tv=i;else th=j;}
 const far=Math.hypot(p.x-t.x,p.z-t.z)>24;
 const end=vertical=>vertical?{x:far?ROAD_CENTERS[tv]:clamp(t.x,ROAD_CENTERS[tv]-9.5,ROAD_CENTERS[tv]+9.5),z:t.z,final:true}:{x:t.x,z:far?ROAD_CENTERS[th]:clamp(t.z,ROAD_CENTERS[th]-9.5,ROAD_CENTERS[th]+9.5),final:true};
 if(tv>=0&&Math.abs(p.x-ROAD_CENTERS[tv])<8.5)return end(true);
 if(th>=0&&Math.abs(p.z-ROAD_CENTERS[th])<8.5)return end(false);
 const cell=(v,goal)=>clamp(roadAhead(v,goal>v?1:-1),0,GRID_SIZE-1);
 const ix=roadIndex(p.x),iz=roadIndex(p.z),onV=Math.abs(p.x-ROAD_CENTERS[ix])<9.5,onH=Math.abs(p.z-ROAD_CENTERS[iz])<9.5;
 if(tv>=0){if(onH)return {x:ROAD_CENTERS[tv],z:ROAD_CENTERS[iz]};return {x:ROAD_CENTERS[ix],z:ROAD_CENTERS[cell(p.z,t.z)]};}
 if(onV)return {x:ROAD_CENTERS[ix],z:ROAD_CENTERS[th]};return {x:ROAD_CENTERS[cell(p.x,t.x)],z:ROAD_CENTERS[iz]};
}
const turn=(a,b)=>{let d=(b-a)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return d;};
export function stepPursuit(u,t,dt,max,obstacles=[],ram=false){
 const w=pursuitPoint(u,t);
 // Keep to one side of a planted divider.
 const strip=obstacles.find(o=>o.kind==='divider'&&Math.abs(u.x-o.x)<13&&Math.abs(u.z-o.z)<o.hz+11),way=strip&&(Math.sign(u.x-strip.x)||1);if(strip&&Math.abs(w.x-strip.x)<2.7&&Math.abs(w.z-u.z)>4)w.x=strip.x+way*2.7;
 const gap=Math.hypot(w.x-u.x,w.z-u.z),range=Math.hypot(t.x-u.x,t.z-u.z)-Math.max(0,(t.reach||0)-2.15),d=turn(u.yaw,Math.atan2(w.x-u.x,w.z-u.z));
 u.yaw+=clamp(d,-3.1*dt,3.1*dt);let goal=Math.abs(d)>.5?6:max;if(!w.final&&gap<18)goal=Math.min(goal,10);
 if(w.final&&range<16&&!ram)goal=Math.min(goal,Math.max(Math.abs(t.speed||0),(range-4.6)*1.4));if((range<4.4||w.final&&gap<2.5)&&!ram)goal=0;
 u.speed+=clamp(goal-u.speed,-22*dt,11*dt);u.speed=Math.max(0,u.speed);
 const x=u.x+Math.sin(u.yaw)*u.speed*dt,z=u.z+Math.cos(u.yaw)*u.speed*dt;let moved=false;if(obstacles.some(o=>o.kind==='island'||o.kind==='divider'))obstacles=obstacles.filter(o=>o.kind!=='island'&&o.kind!=='divider');
 if(!pointBlocked(x,u.z,obstacles,1)){moved=moved||Math.abs(x-u.x)>.001;u.x=x;}if(!pointBlocked(u.x,z,obstacles,1)){moved=moved||Math.abs(z-u.z)>.001;u.z=z;}
 const round=sideOf(u)==='city'&&skirt(u.x,u.z,2);if(round){u.x=round.x;u.z=round.z;}
 if(strip&&Math.abs(u.x-strip.x)<strip.hx+1.05&&Math.abs(u.z-strip.z)<strip.hz+1.05)u.x=strip.x+way*(strip.hx+1.05);
 u.stuck=moved||goal<1?0:(u.stuck||0)+dt;return range;
}
/** Top speed of the chase: quick from three stars, and RAB is quicker still. */
export const chaseSpeed=(stars,rab=false)=>rab?30:12.6+stars*2.6;
export const BLOCK_STARS=4,RAB_STARS=5;
/** Cars sent for each star, how long they take to arrive, and how far they can see. */
export const SENT=[0,1,1,2,4,5],DELAY=[0,9,6,3.5,2.2,2.2],SIGHT=40,SIGHT_HIDDEN=10;
const inCar=u=>({x:u.x,z:u.z,hx:1.6,hz:1.6,kind:'police',actor:u,velocity:{x:Math.sin(u.yaw)*u.speed,z:Math.cos(u.yaw)*u.speed}});
export class PoliceForce{
 constructor(scene,compact=false,rng=Math.random){this.scene=scene;this.limit=compact?3:5;this.rng=rng;this.units=[];this.pool=[];this.blocks=[];this.blockWait=5;this.bust=0;this.time=0;this.wait=0;this.known=null;this.track=0;this.called=0;}
 /** A fresh report: for a few seconds the force knows where the player is. */
 alert(){this.track=4.5;}
 clear(){for(const u of [...this.units])this.remove(u);this.liftBlocks();this.bust=0;this.wait=0;this.known=null;this.track=0;this.called=0;}
 remove(u){u.model.group.visible=false;u.officer.group.visible=false;this.units.splice(this.units.indexOf(u),1);this.pool.push(u);}
 /** Take a car and its officer from the pool, or build them. */
 fetch(rab=false){
  const i=this.pool.findIndex(p=>p.rab===rab);let u=i>=0?this.pool.splice(i,1)[0]:null;if(!u){const model=vehicleModel(rab?'rab':'police'),officer=personModel(rab?'#23282c':'#3f5f9d',false,{look:0,outfit:'uniform',wrap:'cap',hair:'short',build:1,pants:rab?'#23282c':'#2b3550'});model.group.scale.setScalar(1);for(let k=0;k<2;k++){bake(officer.knees[k]);bake(officer.legs[k],[officer.knees[k]]);bake(officer.elbows[k]);bake(officer.arms[k],[officer.elbows[k]]);}bake(officer.body,[...officer.legs,...officer.arms]);this.scene.add(model.group,officer.group);u={model,officer,police:true,rab};}
  return u;
 }
 spawn(t,rab=false){
  const u=this.fetch(rab);
  const ix=roadIndex(t.x),iz=roadIndex(t.z);let best=null;
  if(['west','east'].includes(sideOf(t)))for(let n=0;n<40&&!best;n++){const a=this.rng()*Math.PI*2,r=96+this.rng()*30,x=t.x+Math.sin(a)*r,z=t.z+Math.cos(a)*r;if(sideOf({x,z})===sideOf(t)&&insideWorld(x,z,4))best={x,z,d:r};}
  else
  for(let n=0;n<14;n++){const i=clamp(ix+Math.floor(this.rng()*7)-3,0,GRID_SIZE-1),j=clamp(iz+Math.floor(this.rng()*7)-3,0,GRID_SIZE-1),x=ROAD_CENTERS[i],z=ROAD_CENTERS[j],d=Math.hypot(x-t.x,z-t.z);if(d<96||this.units.some(q=>Math.hypot(q.x-x,q.z-z)<12))continue;if(!best||d<best.d)best={x,z,d};}
  if(!best){this.pool.push(u);return;}
  Object.assign(u,{x:best.x,z:best.z,yaw:Math.atan2(t.x-best.x,t.z-best.z),speed:0,stuck:0,stun:0,foot:null,kx:0,kz:0,hitAt:-9});u.model.group.visible=true;this.units.push(u);
 }
 /** Park cars across the street ahead of a speeding player, leaving one side open. */
 placeBlock(t,stars){
  if(sideOf(t)!=='city')return false;
  const vertical=Math.abs(Math.cos(t.yaw))>.7,sign=Math.sign(vertical?Math.cos(t.yaw):Math.sin(t.yaw))*(t.speed<0?-1:1),fixed=vertical?t.x:t.z,moving=vertical?t.z:t.x,road=roadIndex(fixed);
  if(Math.abs(fixed-ROAD_CENTERS[road])>10)return false;const here=blockIndex(moving);let k=here+sign;while(k>0&&k<GRID_SIZE-2&&Math.abs(midOf(k)-moving)<118)k+=sign;if(k<1||k>GRID_SIZE-3)return false;
  const c=ROAD_CENTERS[road],along=midOf(k),side=this.rng()<.5?-1:1;this.liftBlocks();this.blockAge=0;
  for(const off of stars>=4?[-8.7,-4.4,-.1,4.2]:[-8.7,-4.4,-.1]){const u=this.fetch(false),a=c+off*side;Object.assign(u,{x:vertical?a:along,z:vertical?along:a,yaw:vertical?Math.PI/2:0,speed:0,stun:0,kx:0,kz:0,stuck:0,block:true});
   u.foot={x:vertical?a:along+sign*2.6,z:vertical?along+sign*2.6:a,yaw:vertical?(sign>0?Math.PI:0):(sign>0?-Math.PI/2:Math.PI/2),phase:0,stun:0};u.model.group.visible=true;this.blocks.push(u);}
  return true;
 }
 liftBlocks(){for(const u of this.blocks){u.model.group.visible=u.officer.group.visible=false;u.block=false;u.foot=null;this.pool.push(u);}this.blocks.length=0;}
 updateBlocks(dt,t,stars,obstacles,out){
  if(this.blocks.length){this.blockAge+=dt;const d=Math.min(...this.blocks.map(u=>Math.hypot(u.x-t.x,u.z-t.z)));if(!stars||d>210||this.blockAge>45&&d>60)this.liftBlocks();else if(d<40&&stars)out.seen=true;
   for(const u of this.blocks){this.slide(u,dt,obstacles);this.draw(u,stars);}}
  else if(stars>=BLOCK_STARS&&t.yaw!==undefined&&!t.onFoot&&Math.abs(t.speed)>9){this.blockWait-=dt;if(this.blockWait<=0){out.block=this.placeBlock(t,stars);this.blockWait=out.block?15-stars*1.5:1;}}
 }
 slide(u,dt,obstacles){if(u.kx||u.kz){const x=u.x+u.kx*dt,z=u.z+u.kz*dt;if(!pointBlocked(x,u.z,obstacles,1))u.x=x;if(!pointBlocked(u.x,z,obstacles,1))u.z=z;const k=Math.exp(-3*dt);u.kx=Math.abs(u.kx)<.05?0:u.kx*k;u.kz=Math.abs(u.kz)<.05?0:u.kz*k;}}
 nearest(t){let d=Infinity;for(const u of this.units)if(!u.foot?.dead)d=Math.min(d,Math.hypot((u.foot||u).x-t.x,(u.foot||u).z-t.z));return d;}
 /** The player's vehicle struck a police car. */
 shove(u,normal,amount){if(amount>7.5&&!(u.air&&!u.air.landed)){u.air=toss(Math.min(5.6,amount*.42),(normal.x*Math.cos(u.yaw)-normal.z*Math.sin(u.yaw)>0?-1:1)*(amount>10?Math.PI*2:0),.3);}u.kx-=normal.x*amount;u.kz-=normal.z*amount;if(amount<1)return;u.stun=Math.max(u.stun,Math.min(2.4,.5+amount*.12));u.speed*=.3;}
 punch(x,z,yaw,reach=1.9){for(const u of this.units){const f=u.foot;if(f&&!f.dead&&Math.hypot(f.x-x,f.z-z)<reach){f.stun=2.6;return u;}}return null;}
 /** An officer is shot: the car stands empty where it is, and another is sent. */
 down(u,yaw){const f=u.foot;if(!f||f.dead)return false;f.dead=this.time||.01;f.yaw=yaw+Math.PI;f.push={x:Math.sin(yaw),z:Math.cos(yaw)};f.side=this.rng()<.5?-1:1;u.speed=0;return true;}
 /** t: {x,z,speed,onFoot}. Returns what happened this frame. */
 update(dt,t,stars,obstacles){
  const out={seen:false,busted:false,ram:null};this.time+=dt;const wanted=Math.min(this.limit,SENT[stars]),alive=()=>this.units.reduce((n,u)=>n+(u.foot?.dead?0:1),0);if(stars&&!this.called)this.wait=DELAY[stars];else if(stars>this.called)this.wait=Math.min(this.wait,DELAY[stars]);this.called=stars;this.track=Math.max(0,this.track-dt);
  if(!this.known||this.track>0||this.units.some(u=>Math.hypot(u.x-t.x,u.z-t.z)<(t.hidden?SIGHT_HIDDEN:SIGHT)))this.known={x:t.x,z:t.z};const known=this.known,seen=Math.hypot(known.x-t.x,known.z-t.z)<1;out.seen=stars>0&&(this.track>0);
  const rabShort=stars>=RAB_STARS&&this.units.filter(u=>u.rab).length<(this.limit>3?2:1);
  if(alive()<wanted){this.wait-=dt;if(this.wait<=0){this.spawn(known,rabShort);this.wait=DELAY[stars]*.8;}}
  // At five stars far-off patrol cars hand over to RAB.
  else if(rabShort){const far=this.units.filter(u=>!u.rab&&!u.foot?.dead&&Math.hypot(u.x-t.x,u.z-t.z)>55)[0];if(far){this.remove(far);this.spawn(known,true);}}
  let grabbing=false;
  for(const u of [...this.units]){
   const range=Math.hypot(u.x-t.x,u.z-t.z);
   if(u.foot?.dead){this.slide(u,dt,obstacles);if(this.time-u.foot.dead>(range>50?12:45)||range>200)this.remove(u);else this.draw(u,0);continue;}
   if(!stars||alive()>wanted&&range>60){if(range>70||(u.leaving=(u.leaving||0)+dt)>18){u.leaving=0;this.remove(u);continue;}}
   if(Math.hypot(u.x-known.x,u.z-known.z)>230||u.stuck>2.5&&range>35){this.remove(u);continue;}
   if(u.stuck>2.5&&sideOf(u)==='city'){u.x=ROAD_CENTERS[roadIndex(u.x)];u.stuck=0;}
   this.slide(u,dt,obstacles);if(u.air&&(stepToss(u.air,dt),u.air.age>u.air.time+.8))u.air=null;
   if(u.stun>0)u.stun-=dt;
   else if(!stars){const away={x:u.x+(u.x-t.x)*3,z:u.z+(u.z-t.z)*3,speed:9};stepPursuit(u,{x:clamp(away.x,WORLD_MIN+12,WORLD_MAX-12),z:clamp(away.z,WORLD_MIN+12,WORLD_MAX-12),speed:9},dt,9,obstacles);}
   else if(!u.foot)stepPursuit(u,seen?t:{...known,speed:0},dt,chaseSpeed(stars,u.rab),obstacles,stars>=4&&!t.onFoot&&Math.abs(t.speed)>5);
   for(const other of this.units)if(other!==u){const dx=u.x-other.x,dz=u.z-other.z,d=Math.hypot(dx,dz)||1;if(d<4.6){u.x+=dx/d*dt*2.5;u.z+=dz/d*dt*2.5;}}
   if(!t.onFoot&&range<3.4){const dx=u.x-t.x,dz=u.z-t.z,d=Math.hypot(dx,dz)||1,x=u.x+(dx||1)/d*dt*4,z=u.z+dz/d*dt*4;if(!pointBlocked(x,u.z,obstacles,1))u.x=x;if(!pointBlocked(u.x,z,obstacles,1))u.z=z;}
   if(stars&&range<(t.hidden?SIGHT_HIDDEN:SIGHT))out.seen=true;const halted=!t.onFoot&&Math.abs(t.speed)<2.5;
   // Officer on foot.
   if(stars&&!u.foot&&u.stun<=0&&(t.onFoot&&range<17&&u.speed<9||halted&&range<16&&u.speed<1)){u.speed=0;u.foot={x:u.x+Math.cos(u.yaw)*1.7,z:u.z-Math.sin(u.yaw)*1.7,yaw:u.yaw,phase:0,stun:.4};}
   if(u.foot){const f=u.foot,chase=stars&&(t.onFoot||halted),goal=chase?t:u,dx=goal.x-f.x,dz=goal.z-f.z,d=Math.hypot(dx,dz);u.speed=0;
    if(f.stun>0)f.stun-=dt;
    else if(d>(chase?t.onFoot?1.1:(t.reach||2.15)+.3:1.9)){f.yaw=Math.atan2(dx,dz);const s=(chase?5.4:5)*dt,x=f.x+Math.sin(f.yaw)*s,z=f.z+Math.cos(f.yaw)*s;if(!pointBlocked(x,f.z,obstacles))f.x=x;if(!pointBlocked(f.x,z,obstacles))f.z=z;f.phase+=s*2.35;f.back=chase?0:(f.back||0)+dt;}
    if(chase&&d<(t.onFoot?1.8:(t.reach||2.15)+1)&&f.stun<=0&&(t.y||0)<1.2)grabbing=true;
    if((!chase&&(d<2.2||f.back>6))||range>45)u.foot=null;
   }
   if(stars&&!t.onFoot&&range-Math.max(0,(t.reach||0)-2.15)<6.2&&Math.abs(t.speed)<1.6&&u.stun<=0)grabbing=true;
   if(t.onFoot&&u.speed>4&&range<1.9&&(t.y||0)<1&&this.time-u.hitAt>1.5){u.hitAt=this.time;out.ram={unit:u,speed:u.speed};u.speed*=.2;}
   this.draw(u,stars);
  }
  this.updateBlocks(dt,t,stars,obstacles,out);
  this.bust=grabbing?this.bust+dt:Math.max(0,this.bust-dt*1.5);if(this.bust>(t.onFoot?2.2:3.6)){this.bust=0;out.busted=true;}
  out.grabbing=grabbing;return out;
 }
 draw(u,stars){const g=u.model.group;const pose=u.air?tossPose(u.air,1.7):{y:0,roll:0,pitch:0},hill=sideOf(u)==='west';g.position.set(u.x,groundHeight(u.x,u.z)+pose.y,u.z);g.rotation.order='YXZ';g.rotation.set(pose.pitch-(hill?Math.atan(gradeAt(u.x,u.z,u.yaw)):0),u.yaw,pose.roll);u.model.wheels.forEach(w=>w.rotation.x+=u.speed*.045);
  const on=stars&&Math.floor(this.time*2.6)%2;u.model.lamps[0].material.color.set(on?'#ff4a3d':'#6b2623');u.model.lamps[1].material.color.set(stars&&!on?'#4a8cff':'#23406e');
  const o=u.officer,f=u.foot;o.group.visible=Boolean(f);if(f){o.group.position.set(f.x,sideOf(f)==='city'?.22:groundHeight(f.x,f.z)+.03,f.z);o.group.rotation.set(0,f.yaw,0);if(f.dead){stand(o);f.tumble??=falling({yaw:f.yaw,vx:f.push?.x||0,vz:f.push?.z||0,shot:true,rng:this.rng});o.group.position.y+=lay(o,f.tumble,this.time-f.dead,{yaw:f.yaw});o.laid=true;}else if(o.laid){o.laid=false;upright(o);stand(o);}else if(f.stun>0||f.phase===f.last){stand(o);if(f.stun>0)o.arms.forEach(a=>a.rotation.x=-2.4);}else stride(o,f.phase,.8);f.last=f.phase;}if(u.model.driver)u.model.driver.group.visible=!f;
 }
 obstacles(){return this.units.map(inCar).concat(this.blocks.map(u=>{const across=Math.abs(Math.sin(u.yaw))>.5;return {...inCar(u),hx:across?1.9:1,hz:across?1:1.9};}));}
}
