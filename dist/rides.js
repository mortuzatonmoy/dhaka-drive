// Riding on trains and the river launch: where the decks are and how to get on and off. Pure rules: no DOM or Three.js.
import {ISH} from './map.js?v=dhaka-10';
import {clamp} from './city-layout.js?v=dhaka-10';
import {JETTIES,BANK,PIER,insideWorld} from './outlands.js?v=dhaka-10';
import {WORLD_MIN} from './city-layout.js?v=dhaka-10';
import {railAt,RAIL_X} from './railway.js?v=dhaka-10';
// --- The launch: a round trip from the terminal, out to sea and back by the beach pier --------
const W=WORLD_MIN,POINTS=[[W-44.9,JETTIES[0]],[W-45.5,JETTIES[0]+44],[W-54,JETTIES[0]+70],[W-66,JETTIES[0]+60],[W-71,JETTIES[0]+20],[W-52,-520],[BANK+4,-680],[BANK-60,-790],[BANK-190,-850],[BANK-340,-810],[BANK-350,-735],[BANK-210,-705],[BANK-50,-700],[PIER.x1+6,-625],[PIER.x1+6.2,-555],[PIER.x1+6,PIER.z],[PIER.x1+6.4,-448],[W-52,-425]];
const LOOP=(()=>{const n=POINTS.length,out=[];for(let k=0;k<n;k++){const [a,b,c,d]=[-1,0,1,2].map(q=>POINTS[(k+q+n)%n]),m=Math.max(4,Math.round(Math.hypot(c[0]-b[0],c[1]-b[1])/3));for(let s=0;s<m;s++){const t=s/m,f=i=>.5*(2*b[i]+(c[i]-a[i])*t+(2*a[i]-5*b[i]+4*c[i]-d[i])*t*t+(3*b[i]-a[i]-3*c[i]+d[i])*t*t*t);out.push({x:f(0),z:f(1),k:s?-1:k,s:0});}}let s=0;out.forEach((p,i)=>{if(i)s+=Math.hypot(p.x-out[i-1].x,p.z-out[i-1].z);p.s=s;});return {points:out,length:s+Math.hypot(out[0].x-out.at(-1).x,out[0].z-out.at(-1).z)};})();
const STOPS=[0,LOOP.points.find(p=>p.k===15).s],PACE=11,REST=20,ease=u=>u*u*(3-2*u);
const LEGS=[[STOPS[0],STOPS[1]],[STOPS[1],LOOP.length]].map(([a,b])=>({a,b,time:(b-a)/PACE*1.15}));
export const LAUNCH_CYCLE=REST*2+LEGS[0].time+LEGS[1].time;
const pointAt=s=>{s=((s%LOOP.length)+LOOP.length)%LOOP.length;const p=LOOP.points;let a=0,b=p.length-1;while(a<b){const m=(a+b+1)>>1;if(p[m].s<=s)a=m;else b=m-1;}const q=p[(a+1)%p.length],end=a===p.length-1?LOOP.length:q.s,u=(s-p[a].s)/((end-p[a].s)||1);return {x:p[a].x+(q.x-p[a].x)*u,z:p[a].z+(q.z-p[a].z)*u};};
export function launchAt(time){
 let t=((time%LAUNCH_CYCLE)+LAUNCH_CYCLE)%LAUNCH_CYCLE,s,speed=0,stop=-1;
 if(t<REST){s=STOPS[0];stop=0;}else if((t-=REST)<LEGS[0].time){const u=t/LEGS[0].time;s=LEGS[0].a+(LEGS[0].b-LEGS[0].a)*ease(u);speed=6*u*(1-u)*(LEGS[0].b-LEGS[0].a)/LEGS[0].time;}else if((t-=LEGS[0].time)<REST){s=STOPS[1];stop=1;}else{t-=REST;const u=t/LEGS[1].time;s=LEGS[1].a+(LEGS[1].b-LEGS[1].a)*ease(u);speed=6*u*(1-u)*(LEGS[1].b-LEGS[1].a)/LEGS[1].time;}
 const p=pointAt(s),b=pointAt(s-6),f=pointAt(s+6),yaw=Math.atan2(f.x-b.x,f.z-b.z);return {x:p.x,z:p.z,yaw,speed,visible:true,stop};
}
// --- Decks --------------------------------------------------------------------
export const RIDES={
 train0:{name:'ট্রেন',base:.35,half:1.5,ends:[-28.2,16.2],at:t=>({...railAt(t,0),x:RAIL_X,yaw:0}),decks:[{name:'বগির ভেতরে',y:1.05,x:.58,z0:-27.9,z1:15.9},{name:'ট্রেনের ছাদে',y:4.14,x:1.15,z0:-28,z1:16}]},
 launch:{name:'লঞ্চ',base:-.6,half:4.1,ends:[-16.5,14],at:launchAt,decks:[{name:'নিচের ডেকে',y:2.42,x:3.75,z0:-15.4,z1:13.2},{name:'লঞ্চের ছাদে',y:10.24,x:2.9,z0:-15.6,z1:6.6}]}
};
RIDES.train1={...RIDES.train0,at:t=>({...railAt(t,1),x:RAIL_X,yaw:0})};
// In Ishwardi three trains follow the bends of the real line, and there is no launch.
if(ISH){delete RIDES.launch;for(const n of [0,1,2])RIDES['train'+n]={...RIDES.train0,at:t=>railAt(t,n)};}
export const toWorld=(at,lx,lz)=>{const s=Math.sin(at.yaw),c=Math.cos(at.yaw);return {x:at.x+lx*c+lz*s,z:at.z-lx*s+lz*c};};
export const toLocal=(at,x,z)=>{const s=Math.sin(at.yaw),c=Math.cos(at.yaw),dx=x-at.x,dz=z-at.z;return {x:dx*c-dz*s,z:dx*s+dz*c};};
/** Something close enough and slow enough to step onto. */
export function boardable(p,time){for(const [id,r]of Object.entries(RIDES)){const at=r.at(time);if(!at.visible||at.speed>3.4)continue;const l=toLocal(at,p.x,p.z);if(Math.abs(l.x)<r.half+3&&l.z>r.ends[0]-1&&l.z<r.ends[1]+1)return {id,ride:r,local:l};}return null;}
export function board(id,local){const d=RIDES[id].decks[0];return {id,deck:0,x:clamp(local.x,-d.x,d.x),z:clamp(local.z,d.z0,d.z1)};}
/** Walk about on deck. yaw is a world heading; returns the new world position of the passenger. */
export function rideStep(on,time,yaw,speed,dt){const r=RIDES[on.id],at=r.at(time),d=r.decks[on.deck],a=yaw-at.yaw;on.x=clamp(on.x+Math.sin(a)*speed*dt,-d.x,d.x);on.z=clamp(on.z+Math.cos(a)*speed*dt,d.z0,d.z1);const p=toWorld(at,on.x,on.z);return {...p,y:r.base+d.y+(at.y||0),at,deck:d};}
/** A place to step down to beside the vehicle, or null. blocked(x,z) says whether it is taken. */
export function stepOff(on,time,blocked=()=>false){const r=RIDES[on.id],at=r.at(time);for(const side of on.x<0?[-1,1]:[1,-1])for(const gap of [1.2,2.2,3.2])for(const dz of [0,2,-2,5,-5,9,-9]){const p=toWorld(at,side*(r.half+gap),clamp(on.z+dz,...r.ends));if(insideWorld(p.x,p.z,.6)&&!blocked(p.x,p.z))return {...p,yaw:at.yaw+side*Math.PI/2};}return null;}
