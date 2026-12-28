// Opponents for street races. They follow the race line in the gaps between traffic lanes.
import {clamp,skirt} from './city-layout.js?v=dhaka-11';
import {VEHICLES} from './rules.js?v=dhaka-11';
import {vehicleModel} from './models.js?v=dhaka-11';
const CORNER=9,GAPS=[0,5.2,-5.2],SKILL=[.95,.87,.77];
export const RIVAL_NAMES=['টাইগার রনি','বুলেট মিতু','তুফান শাকিল'];
const COLORS=['#e8c14c','#8a4f8f','#2f7f68'];
/** Everyone races in the same class as the player. */
export const rivalKind=(kind,n)=>['gt','storm','police','rab'].includes(kind)||!VEHICLES[kind]||VEHICLES[kind].air?(n%2?'storm':'gt'):kind;
export function raceLine(start,points){
 const p=[start,...points].map(q=>({x:q.x,z:q.z})),cum=[0],dir=[];
 for(let k=1;k<p.length;k++){const dx=p[k].x-p[k-1].x,dz=p[k].z-p[k-1].z,d=Math.hypot(dx,dz);cum.push(cum[k-1]+d);dir.push(d?{x:dx/d,z:dz/d}:dir.at(-1)||{x:0,z:1});}
 return {p,cum,dir,total:cum.at(-1)};
}
/** Position and heading at distance s, with rounded corners; offset is metres to one side. */
export function lineAt(line,s,offset=0){
 const {p,cum,dir}=line;let k=0;while(k<dir.length-1&&s>cum[k+1])k++;
 let x=p[k].x+dir[k].x*(s-cum[k]),z=p[k].z+dir[k].z*(s-cum[k]),t=dir[k];
 const c=k<dir.length-1&&cum[k+1]-s<CORNER?k+1:k>0&&s-cum[k]<CORNER?k:0;
 if(c){const a=dir[c-1],b=dir[c],u=clamp((s-cum[c]+CORNER)/(CORNER*2),0,1),v=1-u,q=p[c];
  x=q.x-a.x*CORNER*v*v+b.x*CORNER*u*u;z=q.z-a.z*CORNER*v*v+b.z*CORNER*u*u;const tx=a.x*v+b.x*u,tz=a.z*v+b.z*u,d=Math.hypot(tx,tz);if(d>.01)t={x:tx/d,z:tz/d};}
 const yaw=Math.atan2(t.x,t.z);return {x:x+Math.cos(yaw)*offset,z:z-Math.sin(yaw)*offset,yaw};
}
export const playerProgress=(line,point,at)=>{const q=line.p[Math.min(point+1,line.p.length-1)];return line.cum[Math.min(point+1,line.cum.length-1)]-Math.abs(q.x-at.x)-Math.abs(q.z-at.z);};
const cornerGap=(line,s)=>{for(let k=1;k<line.cum.length-1;k++)if(line.cum[k]>s-CORNER)return Math.max(0,line.cum[k]-s-CORNER);return Infinity;};
export class Rivals{
 constructor(scene,label){this.scene=scene;this.label=label;this.list=[];this.line=null;this.count=0;this.fade=0;this.beat=0;}
 get racing(){return Boolean(this.line)&&!this.fade;}
 start(from,points,kind){
  this.clear();this.line=raceLine(from,points);this.count=3.2;
  for(let n=0;n<3;n++){const k=rivalKind(kind,n),spec=VEHICLES[k],model=vehicleModel(k,COLORS[n]);if(this.label){const tag=this.label(RIVAL_NAMES[n],COLORS[n]);tag.scale.multiplyScalar(.62);tag.position.y=k==='bus'?4.4:2.9;model.group.add(tag);model.tag=tag;}
   if(model.driver)model.driver.group.visible=true;this.scene?.add(model.group);
   this.list.push({name:RIVAL_NAMES[n],kind:k,spec,model,s:4,home:GAPS[n],side:GAPS[n],push:0,speed:0,skill:SKILL[n],hold:0,x:0,z:0,yaw:0,done:false});}
  for(const r of this.list)this.place(r,0);
  return lineAt(this.line,-6,2.6);
 }
 /** Leave the rivals rolling for a moment after the finish. */
 end(){if(this.line&&!this.fade)this.fade=5;}
 clear(){for(const r of this.list){r.model.tag?.material.map?.dispose();r.model.tag?.material.dispose();r.model.dispose();}this.list.length=0;this.line=null;this.fade=0;this.count=0;}
 position(progress){return 1+this.list.filter(r=>r.done||r.s>progress).length;}
 place(r,dt){const at=lineAt(this.line,r.s,r.side);const round=skirt(at.x,at.z,1.9);if(round)Object.assign(at,round);Object.assign(r,at);const g=r.model.group;g.position.set(at.x,0,at.z);g.rotation.set(0,at.yaw,-r.push*.03);for(const w of r.model.wheels)w.rotation.x+=r.speed*dt/.4;}
 /** progress: how far the player has come; dynamic: traffic boxes. Returns 'beep' or 'go' during the countdown. */
 update(dt,progress,dynamic=[]){
  if(!this.line)return null;let signal=null;
  if(this.fade){this.fade-=dt;if(this.fade<=0){this.clear();return null;}}
  if(this.count>0){const before=Math.ceil(this.count);this.count=Math.max(0,this.count-dt);const now=Math.ceil(this.count);signal=this.count===0?'go':now!==before?'beep':null;if(this.count)return signal;}
  for(const r of this.list){
   const reach=clamp(1+(progress-r.s)/220,.78,1.14),gap=cornerGap(this.line,r.s),turn=Math.min(r.spec.max,10.5);
   let goal=r.spec.max*r.skill*reach;goal=Math.min(goal,Math.sqrt(turn*turn+2*r.spec.brake*.7*gap));
   if(r.done)goal=Math.min(goal,r.s>this.line.total+45?0:8);
   const sin=Math.sin(r.yaw),cos=Math.cos(r.yaw);let blocked=false;
   for(const o of dynamic){const dx=o.x-r.x,dz=o.z-r.z,ahead=dx*sin+dz*cos;if(ahead>0&&ahead<r.spec.hz+5+r.speed*.35&&Math.abs(dx*cos-dz*sin)<r.spec.hx+Math.min(o.hx,o.hz)){blocked=true;break;}}
   // Wait for crossing traffic, but not forever.
   r.hold=blocked?r.hold+dt:Math.max(0,r.hold-dt*.5);if(blocked&&r.hold<1.6)goal=Math.min(goal,4);
   r.speed+=clamp(goal-r.speed,-r.spec.brake*dt,r.spec.accel*.85*dt);r.speed=Math.max(0,r.speed);r.s+=r.speed*dt;
   r.push*=Math.exp(-3*dt);r.side=clamp(r.side+r.push*dt,-8.5,8.5);r.side+=clamp(r.home-r.side,-1.6*dt,1.6*dt);
   if(!r.done&&r.s>=this.line.total)r.done=true;this.place(r,dt);
  }
  return signal;
 }
 /** A tap from behind pushes a rival on, a block from ahead slows it, a side hit moves it over. */
 shove(r,normal,amount){const along=-(normal.x*Math.sin(r.yaw)+normal.z*Math.cos(r.yaw))*amount;r.speed=Math.max(0,r.speed+clamp(along*.5,-6,5));r.push=clamp(r.push-(normal.x*Math.cos(r.yaw)-normal.z*Math.sin(r.yaw))*amount,-9,9);}
 obstacles(){return this.list.map(r=>{const s=Math.abs(Math.sin(r.yaw)),c=Math.abs(Math.cos(r.yaw)),{hx,hz}=r.spec;return {x:r.x,z:r.z,hx:c*hx+s*hz,hz:s*hx+c*hz,kind:['gt','storm'].includes(r.kind)?'car':r.kind,actor:{rival:r},velocity:{x:Math.sin(r.yaw)*r.speed,z:Math.cos(r.yaw)*r.speed}};});}
}
