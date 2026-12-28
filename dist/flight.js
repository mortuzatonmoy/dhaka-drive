// Flying a helicopter or a small plane, landing on roofs, and parachutes. Pure rules: no DOM or Three.js.
import {inBox,closest} from './boxes.js?v=dhaka-10';
import {ISH} from './map.js?v=dhaka-10';
import {clamp} from './city-layout.js?v=dhaka-10';
import {WEST,AIR,BEACH} from './outlands.js?v=dhaka-10';
import {WORLD_MIN,WORLD_MAX} from './city-layout.js?v=dhaka-10';
export const CEILING=150,TAKEOFF=21,STALL=17,SKY=ISH?{x0:-3400,x1:5200,z0:-8700,z1:3800}:{x0:WEST.x0-220,x1:AIR.x1+220,z0:Math.min(WORLD_MIN,BEACH.z0)-260,z1:WORLD_MAX+220};
const toward=(v,t,s)=>v<t?Math.min(v+s,t):Math.max(v-s,t),HEIGHTS={water:0,stairs:6.2,works:1.6,gate:1.6,post:1.1,island:4,seller:2,cow:1.8,tree:6,pillar:9};
/** How tall an obstacle is; anything unmarked is an ordinary vehicle. */
export const topOf=o=>o.h??HEIGHTS[o.kind]??2.4;
/** The highest thing to stand on under a point, no higher than y. */
export function roofUnder(x,z,y,obstacles){let top=0;for(const o of obstacles){const h=topOf(o);if(h>top&&o.kind!=='tree'&&o.kind!=='water'&&h<=y+.7&&inBox(o,x,z))top=h;}return top;}
/** First obstacle that reaches up to height y within radius r. */
export function airHit(x,z,y,r,obstacles){for(const o of obstacles){if(topOf(o)<=y+.25||(o.low||0)>y+2.6)continue;const q=closest(o,x,z),dx=x-q.x,dz=z-q.z;if(dx*dx+dz*dz<r*r)return o;}return null;}
/** env: {floor(x,z,y), obstacles}. Returns events: land {force}, crash {force}, lift. */
export function fly(c,controls,dt,env){
 const events=[],plane=c.kind==='plane',steer=controls.steer??(controls.left?1:0)-(controls.right?1:0),up=controls.up&&!controls.down,down=controls.down&&!controls.up,dead=c.hp<=0;
 dt=clamp(dt,0,.1);let floor=env.floor(c.x,c.z,c.abs);const ground=c.abs<=floor+.06,climb=controls.brake,sink=controls.boost;
 if(plane){
  if(dead)c.speed=toward(c.speed,0,(ground?16:4)*dt);
  else if(up)c.speed=toward(c.speed,46,(c.speed>46?3:ground?11:8)*dt);else if(down)c.speed=ground?toward(c.speed,-4,(c.speed>0?17:4)*dt):toward(c.speed,14,7*dt);else c.speed=toward(c.speed,ground?0:26,(ground?3.5:1.6)*dt);
  c.yaw+=steer*dt*(ground?clamp(c.speed*.06,-1,1):.85);
  const lift=clamp((c.speed-STALL)/7,0,1),want=ground?(climb&&c.speed>TAKEOFF&&!dead?9:0):dead?-22:lift<=0?-13:(climb?12:sink?-13:-.6)*lift-(1-lift)*8;
  c.vy=toward(c.vy||0,want,(ground?16:20)*dt);c.roll=toward(c.roll||0,ground?0:-steer*.62,1.9*dt);c.nose=toward(c.nose||0,ground?0:-clamp(c.vy*.032,-.4,.4),1.2*dt);
 }else{
  const top=c.spec?.max||34,push=dead||ground&&!climb?0:up?top:down?-11:0;c.speed=toward(c.speed,push,(push?11:ground?18:7)*dt);if(!ground)c.yaw+=steer*dt*1.45;
  c.vy=toward(c.vy||0,dead?-18:climb?10:sink?-9.5:0,(dead?14:17)*dt);c.roll=toward(c.roll||0,ground?0:-steer*.24,1.4*dt);c.nose=toward(c.nose||0,ground?0:c.speed/top*.27,1*dt);if(dead)c.yaw+=dt*4;
 }
 const r=plane?1.5:1.35;let x=c.x+Math.sin(c.yaw)*c.speed*dt,z=c.z+Math.cos(c.yaw)*c.speed*dt;x=clamp(x,SKY.x0,SKY.x1);z=clamp(z,SKY.z0,SKY.z1);
 const hit=airHit(x,z,c.abs,r,env.obstacles);if(hit){const force=Math.abs(c.speed);if(force>2)events.push({type:'crash',force,obstacle:hit});c.speed*=-.3;c.vy=Math.min(c.vy,0);if(airHit(c.x,c.z,c.abs,r,env.obstacles)===hit){const dx=c.x-hit.x,dz=c.z-hit.z,d=Math.hypot(dx,dz)||1;c.x+=dx/d*dt*7;c.z+=dz/d*dt*7;}}else{c.x=x;c.z=z;}
 floor=env.floor(c.x,c.z,c.abs);const was=c.abs;c.abs=Math.min(CEILING,c.abs+c.vy*dt);if(c.abs>=CEILING&&c.vy>0)c.vy=0;
 if(c.abs<=floor){const force=-c.vy;c.abs=floor;if(!ground&&force>.4)events.push({type:'land',force:plane&&floor>2?force+6:force});c.vy=0;}else if(ground&&was<=floor+.06&&c.vy>0)events.push({type:'lift'});
 c.high=c.abs-floor;return events;
}
// --- Falling and parachutes ---------------------------------------------------
export const OPEN_AT=34;
export const jump=(from,yaw)=>({...from,yaw,vy:from.vy||0,open:false,fast:Math.min(12,Math.abs(from.speed||0)*.4),swing:0});
/** One step of a fall. Below a safe height the chute opens by itself. Returns 'open' or 'land' when that happens. */
export function drop(w,controls,dt,env){
 const a=w.air;let event=null;const floor=env.floor(w.x,w.z,w.y),high=w.y-floor;
 if(!a.open&&(controls.open||high<OPEN_AT&&w.vy<-13)&&high>4){a.open=true;event='open';}
 w.vy=a.open?toward(w.vy,controls.down?-3:controls.up?-6:-4.4,26*dt):Math.max(-40,w.vy-9.81*dt);
 const steer=controls.steer??(controls.left?1:0)-(controls.right?1:0);a.swing+=(steer*.35-a.swing)*Math.min(1,dt*3);
 const go=a.open?(controls.down?2.5:controls.up?11:6.5):(controls.up?9:0)+a.fast;a.fast*=Math.exp(-dt*.35);w.speed=go;
 const x=clamp(w.x+Math.sin(w.yaw)*go*dt,SKY.x0,SKY.x1),z=clamp(w.z+Math.cos(w.yaw)*go*dt,SKY.z0,SKY.z1);if(!airHit(x,w.z,w.y,.5,env.obstacles))w.x=x;if(!airHit(w.x,z,w.y,.5,env.obstacles))w.z=z;
 w.y+=w.vy*dt;const f=env.floor(w.x,w.z,w.y);if(w.y<=f){w.y=f;return 'land';}return event;
}
/** Harm from hitting the ground at a speed; an open chute never hurts. */
export const fallHarm=(vy,open)=>open?0:Math.max(0,-vy-8)*3.4;
