// What a person can do on foot: jump, climb up onto things, swim, and walk round to a vehicle's door. Pure rules.
import {WORLD_MIN,WORLD_MAX,clamp} from './city-layout.js?v=dhaka-23';
import {BANK,BEACH,SHORE,SEA,JETTIES,PIER,groundHeight,insideWorld} from './outlands.js?v=dhaka-23';
import {pointBlocked} from './physics.js?v=dhaka-23';
import {topOf} from './flight.js?v=dhaka-23';
export const LEAP=4.7,REACH=2.95,RIVER_Y=-.2,TREAD=1.28;
/** Water deep enough to swim in at a point: {y} for its surface, or null. */
export function waterAt(x,z,obstacles=[]){
 for(const o of obstacles)if(o.kind==='water'&&Math.abs(x-o.x)<o.hx-.35&&Math.abs(z-o.z)<o.hz-.35)return {y:o.level??(x>=WORLD_MIN&&x<=WORLD_MAX?.4:.08),kind:'pond'};
 if(x>BANK+.2&&x<WORLD_MIN-.3&&z>SHORE&&z<WORLD_MAX+20&&!JETTIES.some(q=>Math.abs(z-q)<6&&x>WORLD_MIN-40))return {y:RIVER_Y,kind:'river'};
 if(z<=SHORE&&z>BEACH.z0-190&&x>BEACH.x0-10&&x<WORLD_MIN-1&&!(Math.abs(z-PIER.z)<5&&x>PIER.x0)&&(z<BEACH.z0||x>BANK||groundHeight(x,z)<SEA-.95))return {y:SEA,kind:'sea'};
 return null;
}
/** One stroke: stay in the water, wade out where the shore is low, or say 'climb' where there is an edge to pull up on. */
export function swimStep(p,controls,dt,obstacles){
 const go=controls.up?1:controls.down?-.6:0,want=go*(controls.run?3:1.9);p.speed+=clamp(want-p.speed,-5*dt,4*dt);const x=p.x+Math.sin(p.yaw)*p.speed*dt,z=p.z+Math.cos(p.yaw)*p.speed*dt,wet=waterAt(x,z,obstacles);
 if(wet){p.x=x;p.z=z;return wet;}
 const far=1.5,nx=p.x+Math.sin(p.yaw)*far,nz=p.z+Math.cos(p.yaw)*far,walls=obstacles.filter(o=>o.kind!=='water'&&o.kind!=='stairs');
 if(go>0&&insideWorld(nx,nz,.4)&&!pointBlocked(nx,nz,walls)&&!waterAt(nx,nz,obstacles))return {climb:{x:nx,z:nz}};
 p.speed=0;return waterAt(p.x,p.z,obstacles)||{y:RIVER_Y,kind:'river'};
}
/** Something in front that can be climbed: where the feet end up, or null. */
export function ledge(p,yaw,obstacles){
 const s=Math.sin(yaw),c=Math.cos(yaw);
 for(const d of [.55,.85,1.1]){const x=p.x+s*d,z=p.z+c*d;let best=null;for(const o of obstacles){if(o.kind==='water'||o.kind==='tree'||o.kind==='stairs'||o.kind==='post'||o.actor||o.velocity)continue;const rx=x-o.x,rz=z-o.z,a=o.yaw||0,u=Math.abs(rx*Math.cos(a)-rz*Math.sin(a)),v=Math.abs(rx*Math.sin(a)+rz*Math.cos(a));if(u<=o.hx+.05&&v<=o.hz+.05){const h=topOf(o);if(!best||h>best.h)best={h,o};}}
  if(!best)continue;const up=best.h-p.y;if(up>REACH||up<.3)return null;
  // Thin walls are vaulted; anything wider is stood on.
  for(let far=d+.3;far<=d+1.6;far+=.2){const fx=p.x+s*far,fz=p.z+c*far;if(!insideWorld(fx,fz,.35))break;if(!pointBlocked(fx,fz,obstacles.filter(o=>o.kind!=='stairs')))return {x:fx,z:fz,y:p.y,over:true,top:best.h};}
  const fx=p.x+s*(d+.45),fz=p.z+c*(d+.45);if(best.o.hx<.45&&best.o.hz<.45||pointBlocked(fx,fz,obstacles.filter(o=>o!==best.o&&o.kind!=='stairs'&&topOf(o)>best.h+.4)))return null;
  return {x:fx,z:fz,y:best.h,over:false,top:best.h};}
 return null;
}
/** Where to stand to open a door: beside the vehicle, on the nearer side. */
export function doorSpot(p,q,spec,side){
 const s=Math.sin(q.yaw),c=Math.cos(q.yaw),dx=p.x-q.x,dz=p.z-q.z,lx=dx*c-dz*s,lz=dx*s+dz*c,k=side||(lx>=0?1:-1),hx=spec.hx||1.03,hz=spec.hz||2.15,out=hx+.52,along=hz>2.5?hz*.62:.02*hz,world=(u,v)=>({x:q.x+u*c+v*s,z:q.z-u*s+v*c});
 // Go round the bonnet instead of through it.
 const blocked=k*lx<hx+.1&&Math.abs(lz)<hz+.5;return {side:k,seat:world(k*hx*.4,along),...(blocked?world(k*out,clamp(lz,-hz-.6,hz+.6)):world(k*out,along)),round:blocked};
}
