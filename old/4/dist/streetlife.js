// Dogs, cows, crows and jhalmuri sellers. Animals always step aside or stand firm; none can be hurt.
import * as THREE from '../../../dist/vendor/three.module.js';
import {ROAD_CENTERS,GAPS,midOf,districtType,specialAt,visibleBlocks,WORLD_MIN,WORLD_MAX,clamp} from './city-layout.js?v=dhaka-14';
import {zoneAt} from './districts.js?v=dhaka-14';
import {pointBlocked} from './physics.js?v=dhaka-14';
import {dogModel,cowModel,crowModel,jhalmuriModel} from './models.js?v=dhaka-14';
export const SNACK=20,SNACK_HEALTH=10;
const SHARE={old:.62,market:.75,slum:.5,mid:.35,posh:.12,industry:.3};
/** Where a block's jhalmuri seller stands, or null. Always the same corner of the same block. */
export function sellerAt(i,j){
 if(specialAt(i,j))return null;
 const h=((i*7919+j*104729)%1000+1000)%1000/1000,type=districtType(i,j);if(h>(type==='buildings'?SHARE[zoneAt(i,j)]:.55))return null;
 return {x:ROAD_CENTERS[i]+10.15,z:ROAD_CENTERS[j]+19.2,i,j};
}
export const sellerObstacle=s=>({x:s.x,z:s.z,hx:.4,hz:.5,kind:'seller'});
const near=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export class StreetLife{
 constructor(scene,compact=false,rng=Math.random){
  this.rng=rng;this.time=0;this.key='';this.sellers=[];this.sounds=[];const many=(n,make)=>Array.from({length:n},(_,k)=>{const m=make(k);m.group.visible=false;scene.add(m.group);return {...m,x:0,z:1e6,yaw:0,speed:0,phase:rng()*6,mood:'new',until:0};});
  this.dogs=many(compact?4:7,k=>dogModel(['#b98149','#5b4636','#d9c3a0','#8d8378','#3a3632'][k%5]));this.cows=many(compact?2:4,k=>cowModel(['#efe9dc','#8a5a3a','#3b3532','#c9a27c'][k%4]));this.crows=many(compact?6:12,()=>crowModel());this.stalls=many(compact?5:9,()=>jhalmuriModel());
 }
 /** Pavement beside a street near p, or a grassy block when green is wanted. */
 spot(p,green,min=35,max=95){
  const list=visibleBlocks(p.x,p.z);for(let n=0;n<24;n++){const b=list[Math.floor(this.rng()*list.length)],type=districtType(b.i,b.j);if(green&&!['park','field'].includes(type))continue;
   const w=GAPS[b.i],d=GAPS[b.j],at=green?{x:midOf(b.i)+(this.rng()-.5)*(w-30),z:midOf(b.j)+(this.rng()-.5)*(d-30)}:{x:ROAD_CENTERS[b.i]+11.9,z:ROAD_CENTERS[b.j]+14+this.rng()*(d-28)};
   if(near(at,p)>min&&near(at,p)<max&&!pointBlocked(at.x,at.z,this.solid||[],.6))return at;}
  return null;
 }
 place(a,at){Object.assign(a,at,{y:.22,yaw:this.rng()*6.28,speed:0,mood:'rest',until:this.time+1+this.rng()*4});a.group.visible=true;}
 step(a,dt,obstacles,radius){const x=a.x+Math.sin(a.yaw)*a.speed*dt,z=a.z+Math.cos(a.yaw)*a.speed*dt;let ok=true;if(!pointBlocked(x,a.z,obstacles,radius))a.x=x;else ok=false;if(!pointBlocked(a.x,z,obstacles,radius))a.z=z;else ok=false;a.phase+=a.speed*dt*3.4;return ok;}
 update(dt,focus,obstacles=[],{night=0,rain=0,onFoot=false}={}){
  this.time+=dt;this.sounds.length=0;const pace=Math.abs(focus.speed||0),solid=obstacles.filter(o=>Math.abs(o.x-focus.x)<130&&Math.abs(o.z-focus.z)<130);
  this.solid=solid;const blocks=visibleBlocks(focus.x,focus.z),key=blocks[0]?.key+'/'+blocks.length;if(key!==this.key){this.key=key;this.sellers=blocks.map(b=>sellerAt(b.i,b.j)).filter(Boolean);}
  // Only the nearest sellers are drawn; they pack up in heavy rain and late at night.
  this.open=night<.97&&rain<.75;const close=[...this.sellers].sort((a,b)=>near(a,focus)-near(b,focus));this.stalls.forEach((m,n)=>{const s=close[n];m.group.visible=Boolean(s);if(!s)return;m.group.position.set(s.x,.04,s.z);m.group.rotation.y=-Math.PI/2;m.arms[0].rotation.x=-1.1+Math.sin(this.time*9+n)*.35;});
  const wild=night>.6&&rain<.5,lead=this.dogs[0];this.pack=wild;
  for(const d of this.dogs){
   const gap=near(d,focus);
   // After dark they run as a pack behind one leader. Stand still or walk and they only bark; run and they give chase.
   if(wild&&d!==lead&&lead.group.visible&&near(lead,focus)<125&&near(d,lead)>16&&(gap>45||!d.group.visible)){const at={x:lead.x+(this.rng()-.5)*5,z:lead.z+(this.rng()-.5)*5};if(!pointBlocked(at.x,at.z,solid,.4)&&near(at,focus)>30)this.place(d,at);}
   if(wild&&onFoot&&d.mood!=='run'&&d.mood!=='chase'&&gap<13&&this.time>(this.calm||0)){d.mood='chase';d.until=this.time+13;d.ring=this.rng()*6.3;}
   if(d.mood==='chase'){
    if(!onFoot||gap>24||this.time>d.until){d.mood='rest';d.until=this.time+2;this.calm=this.time+22;continue;}
    const running=pace>3.3,near3=running?0:2.6+(d.ring%1),aim={x:focus.x+Math.sin(d.ring)*near3,z:focus.z+Math.cos(d.ring)*near3},far=near(d,aim);if(!running)d.ring+=dt*.35;d.yaw=far>.5?Math.atan2(aim.x-d.x,aim.z-d.z):Math.atan2(focus.x-d.x,focus.z-d.z);d.speed=far>.5?Math.min(running?5.6:4,far*2.5):0;
    if(this.time>(this.barked||0)){this.barked=this.time+.35+this.rng()*.8;this.sounds.push('bark');}if(running&&gap<1.15&&this.time>(this.bitten||0)){this.bitten=this.time+4.5;this.sounds.push('bite');}
    this.step(d,dt,solid,.3);d.group.position.set(d.x,.12,d.z);d.group.rotation.y=d.yaw;d.legs.forEach((l,n)=>l.rotation.x=d.speed?Math.sin(d.phase*1.6+(n%3?Math.PI:0))*.7:0);d.tail.rotation.z=Math.sin(this.time*19+d.phase)*.35;d.body.rotation.x=d.speed?0:Math.sin(this.time*9+d.phase)*.07;continue;}
   if(wild&&d!==lead&&d.mood==='walk'&&near(d,lead)>5){d.yaw=Math.atan2(lead.x-d.x,lead.z-d.z);d.speed=2.4;}if(gap>125){const at=this.spot(focus,false);if(at)this.place(d,at);else{d.group.visible=false;}continue;}
   const ahead=((d.x-focus.x)*Math.sin(focus.yaw)+(d.z-focus.z)*Math.cos(focus.yaw))*Math.sign(focus.speed||1);
   if(!onFoot&&pace>3&&gap<6+pace*.7&&ahead>-2&&d.mood!=='run'){d.mood='run';d.until=this.time+1.6;const side=(d.x-focus.x)*Math.cos(focus.yaw)-(d.z-focus.z)*Math.sin(focus.yaw)>0?1:-1;d.yaw=focus.yaw+side*Math.PI/2;d.speed=9;this.sounds.push('bark');}
   else if(onFoot&&gap<7&&gap>2.2&&d.mood!=='run'&&d.mood!=='follow'&&this.time>(d.bored||0)){d.mood='follow';d.until=this.time+9;if(this.rng()<.5)this.sounds.push('bark');}
   if(d.mood==='follow'){d.yaw=Math.atan2(focus.x-d.x,focus.z-d.z);d.speed=gap>2.2?Math.min(4.6,gap):0;if(gap>14||this.time>d.until||!onFoot){d.mood='rest';d.until=this.time+3;d.bored=this.time+20;}}
   else if(this.time>d.until){if(d.mood==='rest'){d.mood='walk';d.speed=1.3;d.yaw=Math.round(this.rng()*3)*Math.PI/2+(this.rng()-.5)*.3;d.until=this.time+3+this.rng()*5;}else{d.mood='rest';d.speed=0;d.until=this.time+2+this.rng()*6;}}
   if(!this.step(d,dt,solid,.35)&&d.mood==='walk')d.yaw+=Math.PI/2;
   d.group.position.set(d.x,.12,d.z);d.group.rotation.y=d.yaw;d.legs.forEach((l,n)=>l.rotation.x=d.speed?Math.sin(d.phase*1.6+(n%3?Math.PI:0))*.6:0);d.tail.rotation.z=Math.sin(this.time*(d.mood==='follow'?16:6)+d.phase)*.5;d.body.rotation.x=d.mood==='rest'?-.32:0;
  }
  this.cows.forEach((c,n)=>{
   const street=n===0,gap=near(c,focus);if(gap>130){const at=this.spot(focus,!street);if(at){this.place(c,at);if(street){c.x-=3.4;c.yaw=this.rng()<.5?0:Math.PI;}}else c.group.visible=false;return;}
   if(this.time>c.until){if(c.mood==='rest'){c.mood='walk';c.speed=.55;if(!street)c.yaw+=(this.rng()-.5)*2.4;c.until=this.time+4+this.rng()*6;if(gap<40&&this.rng()<.5)this.sounds.push('moo');}else{c.mood='rest';c.speed=0;c.until=this.time+5+this.rng()*9;}}
   const x=c.x,z=c.z;if(gap<4.4)c.speed=0;else if(c.mood==='walk')c.speed=.55;if(!this.step(c,dt,solid,.8))c.yaw+=Math.PI*.6;if(!street&&ROAD_CENTERS.some(r=>Math.abs(c.x-r)<11.6||Math.abs(c.z-r)<11.6)){c.x=x;c.z=z;c.yaw+=Math.PI*.7;}
   c.group.position.set(c.x,street?.05:.3,c.z);c.group.rotation.y=c.yaw;c.legs.forEach((l,k)=>l.rotation.x=c.speed?Math.sin(c.phase*2+(k%3?Math.PI:0))*.3:0);const graze=c.mood==='rest'&&!street?1:0;c.head.rotation.x+=(graze*.9+Math.sin(this.time*1.5+n)*.05-c.head.rotation.x)*Math.min(1,dt*2);c.tail.rotation.z=Math.sin(this.time*2.2+n)*.4;
  });
  this.crows.forEach((c,n)=>{
   const gap=near(c,focus);if(gap>120&&c.mood!=='fly'||c.mood==='new'){const lead=this.crows[n-n%3],at=n%3&&lead.mood==='rest'&&near(lead,focus)<100?{x:lead.x+(this.rng()-.5)*4,z:lead.z+(this.rng()-.5)*4}:this.spot(focus,n%2===0,25,85);if(at)this.place(c,at);else c.group.visible=false;return;}
   if(c.mood==='rest'&&(gap<7||!onFoot&&gap<8+pace*.6)){const to=this.spot(focus,n%2===0,30,80);c.mood='fly';c.from={x:c.x,z:c.z};c.to=to||{x:c.x+25,z:c.z+25};c.start=this.time;c.trip=Math.max(2.5,near(c.from,c.to)/11);c.yaw=Math.atan2(c.to.x-c.x,c.to.z-c.z);if(n%3===0)this.sounds.push('caw');}
   if(c.mood==='fly'){const u=clamp((this.time-c.start)/c.trip,0,1);c.x=c.from.x+(c.to.x-c.from.x)*u;c.z=c.from.z+(c.to.z-c.from.z)*u;c.y=.22+Math.sin(u*Math.PI)*16;c.wings.forEach((w,k)=>w.rotation.z=(k?-1:1)*Math.sin(this.time*17+n)*.9);if(u===1){c.mood='rest';c.y=.22;}}
   else c.wings.forEach((w,k)=>w.rotation.z=(k?-1:1)*1.35);const fold=c.mood==='fly'?1:.4;for(const w of c.wings)w.scale.x=fold;
   const peck=c.mood==='rest'&&Math.sin(this.time*1.3+n*2)>.4?Math.max(0,Math.sin(this.time*8+n))*.5:0;c.group.position.set(c.x,c.y,c.z);c.group.rotation.set(peck,c.yaw,0);
  });
 }
 /** A stick waved or a stone thrown sends the pack off. */
 shoo(p){let n=0;for(const d of this.dogs)if(d.group.visible&&near(d,p)<6){d.mood='run';d.until=this.time+2.6;d.speed=8;d.yaw=Math.atan2(d.x-p.x,d.z-p.z);n++;}if(n)this.calm=this.time+30;return n;}
 /** Cows are the only animals solid enough to stop a car. */
 obstacles(){return this.cows.filter(c=>c.group.visible).map(c=>{const s=Math.abs(Math.sin(c.yaw)),k=Math.abs(Math.cos(c.yaw));return {x:c.x,z:c.z,hx:s*1.05+k*.4,hz:k*1.05+s*.4,kind:'cow'};});}
 seller(p){return this.open?this.sellers.find(s=>near(s,p)<3.4)||null:null;}
}
