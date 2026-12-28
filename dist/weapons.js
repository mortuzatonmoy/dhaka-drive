// What the player can carry, and who gets hit. Nobody is ever killed: people fall, get up and run. Pure rules.
import {within} from './boxes.js?v=dhaka-10';
export const WEAPONS={
 fist:{name:'খালি হাত',reach:1.9,power:1,cool:.42,price:0},
 stick:{name:'লাঠি',hint:'দুই বাড়িতে কাত',reach:2.5,power:2,cool:.5,price:200},
 hockey:{name:'হকিস্টিক',hint:'এক বাড়িতেই চিতপটাং',reach:2.7,power:3,cool:.62,price:700},
 sling:{name:'গুলতি',hint:'দূর থেকে মারবেল, শব্দ নেই',range:30,power:1,cool:.65,price:400,crime:'punch'},
 pistol:{name:'পিস্তল',hint:'টায়ার ফাটায়, তবে শব্দে পুলিশ আসে',range:60,power:3,cool:.36,price:4000,story:3,crime:'gun',loud:true}
};
export const ORDER=Object.keys(WEAPONS);
export const canBuy=(id,state)=>!state.weapons.includes(id)&&state.money>=WEAPONS[id].price&&state.story>=(WEAPONS[id].story||0);
export function readWeapons(raw){const weapons=['fist',...ORDER.filter(k=>k!=='fist'&&Array.isArray(raw?.weapons)&&raw.weapons.includes(k))];return {weapons,weapon:weapons.includes(raw?.weapon)?raw.weapon:'fist'};}
export const nextWeapon=(state,step=1)=>{const own=ORDER.filter(k=>state.weapons.includes(k)),k=own.indexOf(state.weapon);return own[(k+step+own.length)%own.length];};
/** Distance along a heading to the first wall taller than the shot, up to the range. */
export function wallAt(from,yaw,range,walls,y=1.2){let best=range;for(const o of walls){if((o.h??2.4)<y||['water','tree','gate','seller','cow','post','stairs'].includes(o.kind))continue;const f=within(o,from.x,from.z),t=o.yaw||0,vx=Math.sin(yaw-t),vz=Math.cos(yaw-t);let a=0,b=best;for(const [p,v,lo,hi]of [[f.x,vx,-o.hx,o.hx],[f.z,vz,-o.hz,o.hz]]){if(Math.abs(v)<1e-6){if(p<lo||p>hi){a=1;b=0;break;}continue;}let q=(lo-p)/v,r=(hi-p)/v;if(q>r)[q,r]=[r,q];a=Math.max(a,q);b=Math.min(b,r);}if(a<=b&&a>.05&&a<best)best=a;}return best;}
/** The nearest target along the aim. targets: [{x,z,r,...}]. The aim forgives a little more with distance. */
export function aimAt(from,yaw,range,targets,walls,y){const reach=wallAt(from,yaw,range,walls,y),sx=Math.sin(yaw),cz=Math.cos(yaw);let hit=null,best=reach;for(const t of targets){const dx=t.x-from.x,dz=t.z-from.z,along=dx*sx+dz*cz,side=Math.abs(dx*cz-dz*sx);if(along<.6||along-(t.r||0)>best||side>(t.r||.35)+.25+along*.028)continue;best=Math.max(.6,along-(t.r||0));hit=t;}return {hit,distance:best};}
