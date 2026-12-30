import {MASS} from './crash.js?v=dhaka-28';
import {insideWorld} from './outlands.js?v=dhaka-28';
export {ROAD_CENTERS,roadAt} from './city-layout.js?v=dhaka-28';
export function freshCar(){return {x:-2.5,z:16,yaw:Math.PI,speed:0,steer:0};}
function approach(value,target,step){return value<target?Math.min(value+step,target):Math.max(value-step,target);}
const DEFAULT_SPEC={max:19,reverse:7,accel:9.5,brake:15,grip:.21,mass:1200,probe:[-1.12,0,1.12],radius:1};
function contact(car,obstacles,ignored,spec){const radius=spec.radius||1;const sin=Math.sin(car.yaw),cos=Math.cos(car.yaw);for(const offset of spec.probe||DEFAULT_SPEC.probe){const x=car.x+sin*offset,z=car.z+cos*offset;if(!insideWorld(x,z,1))return {obstacle:{kind:'boundary'},normal:{x:0,z:0}};for(const o of obstacles){if(ignored.has(o))continue;const qx=Math.max(o.x-o.hx,Math.min(x,o.x+o.hx)),qz=Math.max(o.z-o.hz,Math.min(z,o.z+o.hz)),dx=x-qx,dz=z-qz,len=Math.hypot(dx,dz);if(len<radius){let nx=dx,nz=dz;if(len<.001){nx=car.x-o.x;nz=car.z-o.z;if(Math.hypot(nx,nz)<.001){nx=-sin;nz=-cos;}}const d=Math.hypot(nx,nz)||1;return {obstacle:o,normal:{x:nx/d,z:nz/d},point:{x:qx,z:qz}};}}}return null;}
export function collisionImpulse(speed,normal,kind,heading,otherVelocity={x:0,z:0},own=1200){const mass=MASS[kind]||1200,closing=Math.max(0,-((Math.sin(heading)*speed-otherVelocity.x)*normal.x+(Math.cos(heading)*speed-otherVelocity.z)*normal.z)),impulse=1.15*closing/(1/own+1/mass);return {speed:closing,impulse,mass,broken:kind==='bike'&&closing>=4,fallen:(kind==='person'&&closing>=2)||(kind==='bike'&&closing>=3)||(kind==='moto'&&closing>=4)||(kind==='rickshaw'&&closing>=8)};}
export function advanceCar(input,controls,dt,obstacles=[],spec=DEFAULT_SPEC){
 let car={...input},hit=false;const contacts=[],ignored=new Set();dt=Math.max(0,Math.min(.1,dt));const steps=Math.max(1,Math.ceil(dt/.012)),h=dt/steps;
 // Only what the car could possibly touch in this moment.
 const reach=Math.max(...(spec.probe||DEFAULT_SPEC.probe).map(Math.abs))+(spec.radius||1)+(Math.abs(car.speed)+4)*dt+.5;obstacles=obstacles.filter(o=>Math.abs(o.x-car.x)<o.hx+reach&&Math.abs(o.z-car.z)<o.hz+reach);
 for(let i=0;i<steps;i++){
   // Handbrake while turning at speed: the tail steps out and the car slides instead of just stopping.
   const sliding=Boolean(spec.drift&&controls.brake&&car.speed>6&&(controls.left!==controls.right));
   if(sliding)car.speed=approach(car.speed,0,(controls.up?2.6:5.5)*h);
   else if(controls.brake)car.speed=approach(car.speed,0,(spec===DEFAULT_SPEC?15:spec.brake)*h);
   else if(controls.up&&!controls.down)car.speed=car.speed>spec.max?approach(car.speed,spec.max,14*h):Math.min(spec.max,car.speed+(car.speed<0?17:spec.accel)*h);
   else if(controls.down&&!controls.up)car.speed=Math.max(-spec.reverse,car.speed-(car.speed>0?19:6)*h);
   else car.speed=approach(car.speed,0,(1.3+Math.abs(car.speed)*.1)*h);
   const steer=controls.steer??(controls.left?1:0)-(controls.right?1:0);
   car.steer=(car.steer||0)+(steer-(car.steer||0))*(1-Math.exp(-(spec.answer||18)*h));
   const wet=spec.wet||0,grip=spec.grip/(1+Math.abs(car.speed)*.055+(spec.steady||0)*car.speed*car.speed)*(sliding?1.75:controls.brake?1.5:1)*(1-.2*wet);
   if(spec.drift||wet||car.slip){
    // On a wet road the tyres let go in a fast bend, sooner under braking; hands off the wheel and they bite again.
    const skate=wet*Math.max(0,Math.min(1,(Math.abs(car.speed)-7)/9))*(spec.slick||1),goal=sliding?car.steer*(.62+.16*wet):car.steer*skate*(controls.brake||controls.down?.3:.18);car.slip=(car.slip||0)+(goal-(car.slip||0))*(1-Math.exp(-(sliding?4.5:3.2-1.5*wet)*h));if(Math.abs(car.slip)<.002)car.slip=0;}
   const course=yaw=>yaw-(car.slip||0);
   const next={...car,yaw:car.yaw+car.steer*car.speed*grip*h};next.x+=Math.sin(course(next.yaw))*car.speed*h;next.z+=Math.cos(course(next.yaw))*car.speed*h;
   const collision=contact(next,obstacles,ignored,spec);
   if(collision){hit=true;const {obstacle:o,normal}=collision;if(o.actor){const impact=collisionImpulse(car.speed,normal,o.kind,car.yaw,o.velocity,spec.mass);contacts.push({...collision,...impact});ignored.add(o);car.speed+=impact.impulse/spec.mass*(normal.x*Math.sin(car.yaw)+normal.z*Math.cos(car.yaw));}else{contacts.push({...collision,speed:Math.abs(car.speed)});car.speed=0;if(car.slip)car.slip=0;break;}}else car=next;
 }
 return {car,hit,contacts};
}
export function pointBlocked(x,z,obstacles,radius=.34){if(!insideWorld(x,z,radius))return true;return obstacles.some(o=>{const rx=x-o.x,rz=z-o.z,s=Math.sin(o.yaw||0),c=Math.cos(o.yaw||0),dx=Math.max(Math.abs(rx*c-rz*s)-o.hx,0),dz=Math.max(Math.abs(rx*s+rz*c)-o.hz,0);return dx*dx+dz*dz<radius*radius;});}
export function carObstacle(car){return {x:car.x,z:car.z,hx:car.hx||1.03,hz:car.hz||2.15,yaw:car.yaw,kind:'parked'};}
export function exitCar(car,obstacles=[]){if(Math.abs(car.speed)>1.2)return null;const reach=(car.hx||1.03)+1.12;for(const side of [-1,1])for(const offset of [0,-1.4,1.4]){const x=car.x+Math.cos(car.yaw)*side*reach+Math.sin(car.yaw)*offset,z=car.z-Math.sin(car.yaw)*side*reach+Math.cos(car.yaw)*offset;if(!pointBlocked(x,z,obstacles.concat(carObstacle(car))))return {x,z,y:.22,yaw:car.yaw,speed:0};}return null;}
/** Getting out without waiting for the car to stop: beside it if there is room, else behind or in front. Above a jog the player tumbles along with the speed he had. */
export function leapOut(car,obstacles=[]){
 const v=car.speed||0,fast=Math.abs(v),still={...car,speed:0};let p=exitCar(still,obstacles);
 if(!p)for(const side of [-1,1]){const d=side*((car.hz||2.15)+.9),x=car.x+Math.sin(car.yaw)*d,z=car.z+Math.cos(car.yaw)*d;if(!pointBlocked(x,z,obstacles.concat(carObstacle(still)))){p={x,z,y:.22,yaw:car.yaw,speed:0};break;}}
 if(!p)return null;if(fast<=5)return {p,roll:null,harm:0};
 const go=Math.sign(v)*Math.min(12,fast*.62),dx=p.x-car.x,dz=p.z-car.z,d=Math.hypot(dx,dz)||1;
 return {p,roll:{up:Math.min(3.4,1.1+fast*.07),x:Math.sin(car.yaw)*go+dx/d*2.2,z:Math.cos(car.yaw)*go+dz/d*2.2},harm:Math.max(0,Math.min(34,(fast-8)*1.15))};
}
export function canEnterCar(walker,car){return Math.hypot(walker.x-car.x,walker.z-car.z)<=3.5+Math.max(0,(car.hz||2.15)-2.15)&&(walker.y||0)<1;}
export function walkPlayer(input,controls,dt,obstacles=[]){const p={...input},h=Math.max(0,Math.min(.1,dt));p.yaw+=((controls.left?1:0)-(controls.right?1:0))*2.7*h;const direction=(controls.up?1:0)-(controls.down?1:0);p.speed=controls.pace??direction*(controls.run?6:2.2);const steps=Math.max(1,Math.ceil(h/.012));for(let i=0;i<steps;i++){const dx=Math.sin(p.yaw)*p.speed*h/steps,dz=Math.cos(p.yaw)*p.speed*h/steps;if(!pointBlocked(p.x+dx,p.z,obstacles))p.x+=dx;if(!pointBlocked(p.x,p.z+dz,obstacles))p.z+=dz;}return p;}

/** Axis-aligned box around a turned vehicle, for the driving collision test. */
export function vehicleBounds(car){const s=Math.abs(Math.sin(car.yaw)),c=Math.abs(Math.cos(car.yaw)),hx=car.hx||1.03,hz=car.hz||2.15;return {x:car.x,z:car.z,hx:c*hx+s*hz,hz:s*hx+c*hz,kind:'parked'};}

// --- Being thrown -------------------------------------------------------------
export const PULL=13;
/** Throw something upwards; it turns over by `turn` radians before it lands. */
export function toss(up,turn=0,pitch=0){return {up,turn,pitch,age:0,time:2*up/PULL,landed:false};}
/** Advances a throw, with one small bounce. Returns true on the frame it lands. */
export function stepToss(a,dt){a.age+=dt;if(!a.landed&&a.age>=a.time){a.landed=true;return true;}return false;}
export function tossPose(a,height=1.6){
 const t=a.age,done=Math.min(1,t/a.time),hop=a.up*.28,s=t-a.time,bounce=s>0&&s<2*hop/PULL?hop*s-PULL*s*s/2:0,y=t<a.time?a.up*t-PULL*t*t/2:bounce,roll=a.turn*done*(2-done);
 // Lift by the body's own size while it is on its side or roof, so it never sinks into the road.
 return {y:y+(1-Math.cos(roll))/2*height+Math.abs(Math.sin(roll))*height*.42,roll,pitch:a.pitch*Math.sin(done*Math.PI)};
}
