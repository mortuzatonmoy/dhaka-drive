// Nitro, drifting, near misses and the combo chain. Pure rules: no DOM or Three.js.
import {clamp} from './city-layout.js?v=dhaka-28';
export const MAX_MULT=5,MAX_POINTS=600;
export const DRIFT_SLIP=.2,DRIFT_SPEED=7;
export const isDrifting=car=>Math.abs(car.slip||0)>DRIFT_SLIP&&Math.abs(car.speed)>DRIFT_SPEED;
/** The specification while nitro is burning. */
export const boosted=spec=>({...spec,max:Math.min(spec.top||Infinity,spec.max*1.28),accel:spec.accel*2.1});
/** Did the car just squeeze past another vehicle? Both use {x,z}; velocity is optional. */
export function nearMiss(car,other){
 const speed=Math.abs(car.speed);if(speed<Math.max(7,car.spec.max*.5))return false;
 const sin=Math.sin(car.yaw),cos=Math.cos(car.yaw),dx=other.x-car.x,dz=other.z-car.z,ahead=dx*sin+dz*cos,side=Math.abs(dx*cos-dz*sin);
 const len=Math.abs(sin)>.7?other.hx:other.hz,wide=Math.abs(sin)>.7?other.hz:other.hx,v=other.velocity||{x:0,z:0};
 if(Math.abs(ahead)>len+1)return false;const gap=side-wide-(car.hx||1);
 return gap>0&&gap<1.15&&Math.hypot(sin*car.speed-v.x,cos*car.speed-v.z)>6.5;
}
export class Stunts{
 constructor(){this.nitro=.6;this.burning=false;this.clearChain();}
 clearChain(){this.points=0;this.mult=0;this.timer=0;this.drift=0;this.label='';}
 get worth(){return Math.round(this.points*clamp(this.mult,1,MAX_MULT));}
 get active(){return this.points>0;}
 charge(amount){this.nitro=clamp(this.nitro+amount,0,1);}
 add(points){this.points=Math.min(MAX_POINTS,this.points+points);}
 miss(){this.add(25);this.mult++;this.timer=3.2;this.label='অল্পের জন্য বাঁচলে!';this.charge(.08);}
 /** Hitting anything hard loses the unbanked chain. Returns what was lost. */
 crash(){const lost=this.worth;this.clearChain();return lost;}
 /** Burn nitro while the button is held; a bigger tank lasts longer. */
 burn(dt,want,tank=1,spicy=false){
  this.burning=Boolean(want)&&this.nitro>(this.burning?0:.06);
  if(this.burning)this.nitro=Math.max(0,this.nitro-dt*.3/tank);else this.charge(dt*(spicy?.09:.02));
  return this.burning;
 }
 /** Returns events: {type:'drift',time} when a slide ends and {type:'bank',amount,mult} when a chain pays out. */
 update(dt,sliding,speed=0){
  const events=[];
  if(sliding){this.drift+=dt;this.add(dt*20*clamp(Math.abs(speed)/15,.5,1.6));this.timer=2.4;this.label='ড্রিফট!';this.charge(dt*.11);return events;}
  if(this.drift){if(this.drift>.6){this.mult++;events.push({type:'drift',time:this.drift});}this.drift=0;}
  if(this.points){this.timer-=dt;if(this.timer<=0){const amount=this.worth,mult=clamp(this.mult,1,MAX_MULT);this.clearChain();if(amount>=10)events.push({type:'bank',amount,mult});}}
  return events;
 }
}
