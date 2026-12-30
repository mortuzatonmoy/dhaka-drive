// What a collision does to each kind of body: weights, spin, tipping, sliding and chain reactions. Pure rules.
export const MASS={horse:480,quad:320,person:75,bike:90,moto:210,superbike:205,rickshaw:240,cng:500,car:1100,gt:1200,storm:1150,police:1300,leguna:1500,ambulance:2100,bus:7000};
/** Change of speed (m/s) at which a vehicle goes over. A bus practically never does. */
export const TIP={rickshaw:7,cng:6.5,leguna:8.2,car:8.5,ambulance:9,gt:10,storm:10,bus:12};
/** Hardest braking and usual pick-up in m/s²: a loaded bus needs far more road than a car. */
export const BRAKES={person:30,bike:4.5,rickshaw:3.6,cng:7,car:8,gt:10,storm:10,moto:8,superbike:11,leguna:6,ambulance:7,bus:4.2};
export const PICKUP={person:30,bike:1.6,rickshaw:1.2,cng:2.4,car:3,gt:5,storm:5.5,moto:4,superbike:7,leguna:2,ambulance:3,bus:1.3};
/**
 * How fast to go behind somebody: gap is the clear space between the two, ahead the speed of the one in front. Leaves room
 * to stop, settles at the same speed a little way back, and never lets the space run out.
 */
export function follow(kind,gap,ahead,rest=1.5){const v=Math.max(0,ahead),want=rest+v*.55;if(gap<=.35)return v*.6;if(gap<want)return v*(gap-.35)/(want-.35);return Math.min(Math.sqrt(v*v+1.1*(BRAKES[kind]||8)*(gap-want)),v+(gap-.35)/.45);}
export const stopping=(kind,v)=>v*v/(2*(BRAKES[kind]||8));
/** Turn rate (rad/s) from a push of `impulse` along -normal at an offset (rx, rz) from the centre. */
export function spinFrom(rx,rz,normal,impulse,mass,hx,hz){const t=rx*normal.z-rz*normal.x;return Math.max(-4.6,Math.min(4.6,.55*t*impulse/(mass*(hx*hx+hz*hz)/3)));}
/** Speed lost to the road in one second: rolling is easy, sliding sideways or on the roof is not. */
export function friction(vx,vz,yaw,over){const v=Math.hypot(vx,vz);if(v<.01)return 0;const along=Math.abs((vx*Math.sin(yaw)+vz*Math.cos(yaw))/v);return over?6.8:8-5*along;}
/** How a person or two-wheeler is thrown: distance grows with speed, and the light go furthest. */
export function thrown(kind,dv){const person=kind==='person',light=kind==='bike';return {up:person?Math.min(8.4,Math.min(1.2,dv*.35)+dv*.34):Math.min(light?6.2:4.6,1+dv*(light?.32:.26)),out:Math.min(person?12.5:light?13:10,dv*.9),turn:dv>9?Math.PI*2.5:Math.PI/2};}
/** Two long bodies: where they touch, or null. Each has x, z, yaw, hx, hz. The normal points from b to a. */
export function touching(a,b){
 const reach=a.hx+a.hz+b.hx+b.hz;if(Math.abs(a.x-b.x)>reach||Math.abs(a.z-b.z)>reach)return null;const la=Math.max(0,a.hz-a.hx),lb=Math.max(0,b.hz-b.hx),sa=Math.sin(a.yaw),ca=Math.cos(a.yaw),sb=Math.sin(b.yaw),cb=Math.cos(b.yaw);let best=null;
 for(const k of la?[-1,-.5,0,.5,1]:[0]){const x=a.x+sa*la*k,z=a.z+ca*la*k,t=Math.max(-lb,Math.min(lb,(x-b.x)*sb+(z-b.z)*cb)),qx=b.x+sb*t,qz=b.z+cb*t,d=Math.hypot(x-qx,z-qz),deep=a.hx+b.hx-d;if(deep>0&&(!best||deep>best.deep)){const n=d>.01?{x:(x-qx)/d,z:(z-qz)/d}:{x:-sa,z:-ca};best={deep,normal:n,point:{x:qx+n.x*b.hx,z:qz+n.z*b.hx}};}}
 return best;
}
/** Momentum shared between two moving bodies. a and b carry vx, vz and mass. */
export function exchange(a,b,normal){const closing=-((a.vx-b.vx)*normal.x+(a.vz-b.vz)*normal.z);if(closing<=0)return {closing:0,impulse:0};return {closing,impulse:1.15*closing/(1/a.mass+1/b.mass)};}
