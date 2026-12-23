import {WORLD_MIN,WORLD_MAX} from './city-layout.js';
export {ROAD_CENTERS,roadAt} from './city-layout.js';
export function freshCar(){return {x:-2.5,z:16,yaw:Math.PI,speed:0,steer:0};}
function approach(value,target,step){return value<target?Math.min(value+step,target):Math.max(value-step,target);}
function collides(car,obstacles){const sin=Math.sin(car.yaw),cos=Math.cos(car.yaw);for(const offset of [-.94,0,.94]){const x=car.x+sin*offset,z=car.z+cos*offset;if(x<WORLD_MIN+.9||x>WORLD_MAX-.9||z<WORLD_MIN+.9||z>WORLD_MAX-.9)return true;for(const o of obstacles){const dx=Math.max(Math.abs(x-o.x)-o.hx,0),dz=Math.max(Math.abs(z-o.z)-o.hz,0);if(dx*dx+dz*dz<.91*.91)return true;}}return false;}
export function advanceCar(input,controls,dt,obstacles=[]){
 let car={...input},hit=false;dt=Math.max(0,Math.min(.1,dt));const steps=Math.max(1,Math.ceil(dt/.012)),h=dt/steps;
 for(let i=0;i<steps;i++){
   if(controls.brake)car.speed=approach(car.speed,0,15*h);
   else if(controls.up&&!controls.down)car.speed=Math.min(19,car.speed+(car.speed<0?17:9.5)*h);
   else if(controls.down&&!controls.up)car.speed=Math.max(-7,car.speed-(car.speed>0?19:6)*h);
   else car.speed=approach(car.speed,0,(1.3+Math.abs(car.speed)*.1)*h);
   const steer=(controls.left?1:0)-(controls.right?1:0);
   car.steer=(car.steer||0)+(steer-(car.steer||0))*(1-Math.exp(-18*h));
   const grip=.21/(1+Math.abs(car.speed)*.055)*(controls.brake?1.5:1);
   const next={...car,yaw:car.yaw+car.steer*car.speed*grip*h};next.x+=Math.sin(next.yaw)*car.speed*h;next.z+=Math.cos(next.yaw)*car.speed*h;
   if(collides(next,obstacles)){car.speed=0;hit=true;}else car=next;
 }
 return {car,hit};
}
