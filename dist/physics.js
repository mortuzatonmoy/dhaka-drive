export const ROAD_CENTERS = [-42, 0, 42];
export const WORLD_EDGE = 68;
export const STREET_NAMES = ['চায়ের গলি','বইয়ের গলি','রিকশা রোড','বাজার রোড','শহীদ মিনার রোড'];
export function freshCar(){return {x:-42,z:26,yaw:Math.PI,speed:0};}
export function roadAt(x,z){if(Math.abs(z+42)<7)return STREET_NAMES[3];if(Math.abs(z-42)<7)return STREET_NAMES[4];for(let i=0;i<3;i++)if(Math.abs(x-ROAD_CENTERS[i])<7)return STREET_NAMES[i];return 'পাড়ার আঙিনা';}
function approach(value,target,step){return value<target?Math.min(value+step,target):Math.max(value-step,target);}
function collides(car,obstacles){const sin=Math.sin(car.yaw),cos=Math.cos(car.yaw);for(const offset of [-.94,0,.94]){const x=car.x+sin*offset,z=car.z+cos*offset;if(Math.abs(x)>WORLD_EDGE-.9||Math.abs(z)>WORLD_EDGE-.9)return true;for(const o of obstacles){const dx=Math.max(Math.abs(x-o.x)-o.hx,0),dz=Math.max(Math.abs(z-o.z)-o.hz,0);if(dx*dx+dz*dz<.91*.91)return true;}}return false;}
export function advanceCar(input,controls,dt,obstacles=[]){
 let car={...input},hit=false;dt=Math.max(0,Math.min(.1,dt));const steps=Math.max(1,Math.ceil(dt/.012)),h=dt/steps;
 for(let i=0;i<steps;i++){
   if(controls.brake)car.speed=approach(car.speed,0,24*h);
   else if(controls.up&&!controls.down)car.speed=Math.min(19,car.speed+(car.speed<0?17:8)*h);
   else if(controls.down&&!controls.up)car.speed=Math.max(-7,car.speed-(car.speed>0?19:6)*h);
   else car.speed=approach(car.speed,0,(1.3+Math.abs(car.speed)*.1)*h);
   const steer=(controls.left?1:0)-(controls.right?1:0);
   const next={...car,yaw:car.yaw+steer*car.speed*.038*h};next.x+=Math.sin(next.yaw)*car.speed*h;next.z+=Math.cos(next.yaw)*car.speed*h;
   if(collides(next,obstacles)){car.speed=0;hit=true;}else car=next;
 }
 return {car,hit};
}
