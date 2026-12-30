// What the player can carry, and who gets hit. Blows and marbles knock people down for a while; a bullet kills. Children are
// never targets. Pure rules.
export const WEAPONS={
 fist:{name:'খালি হাত',reach:1.9,power:1,cool:.42,price:0},
 stick:{name:'লাঠি',hint:'দুই বাড়িতে কাত',reach:2.5,power:2,cool:.5,price:200},
 hockey:{name:'হকিস্টিক',hint:'এক বাড়িতেই চিতপটাং',reach:2.7,power:3,cool:.62,price:700},
 sling:{name:'গুলতি',hint:'দূর থেকে মারবেল, শব্দ নেই',range:30,power:1,cool:.65,price:400,crime:'punch'},
 pistol:{name:'পিস্তল',hint:'এক গুলিতেই শেষ। শব্দে পুলিশ আসে',range:70,power:3,cool:.26,price:0,given:true,crime:'gun',loud:true,hold:'pistol',mag:12,reload:1.25,rays:1,spread:.004,muzzle:.27},
 shotgun:{name:'শটগান',hint:'কাছ থেকে ভয়ংকর, একসাথে আটটা ছররা',range:26,power:4,cool:.85,price:0,given:true,crime:'gun',loud:true,hold:'long',mag:6,reload:2,rays:8,spread:.095,muzzle:.78},
 rifle:{name:'রাইফেল',hint:'চেপে ধরলে একটানা গুলি',range:95,power:3,cool:.115,price:5000,crime:'gun',loud:true,hold:'long',auto:true,mag:30,reload:1.7,rays:1,spread:.018,muzzle:.72}
};
export const ORDER=Object.keys(WEAPONS),GIVEN=['fist',...ORDER.filter(k=>WEAPONS[k].given)];
export const canBuy=(id,state)=>WEAPONS[id].price>0&&!state.weapons.includes(id)&&state.money>=WEAPONS[id].price&&state.story>=(WEAPONS[id].story||0);
export function readWeapons(raw){const weapons=ORDER.filter(k=>GIVEN.includes(k)||Array.isArray(raw?.weapons)&&raw.weapons.includes(k));return {weapons,weapon:weapons.includes(raw?.weapon)?raw.weapon:'fist'};}
export const nextWeapon=(state,step=1)=>{const own=ORDER.filter(k=>state.weapons.includes(k)),k=own.indexOf(state.weapon);return own[(k+step+own.length)%own.length];};
/** Distance along a heading to the first wall taller than the shot, up to the range. */
export function wallAt(from,yaw,range,walls,y=1.2){const sx=Math.sin(yaw),cz=Math.cos(yaw);let best=range;for(const o of walls){if((o.h??2.4)<y||['water','tree','gate','seller','cow','post','stairs'].includes(o.kind))continue;let a=0,b=best;for(const [p,v,lo,hi]of [[from.x,sx,o.x-o.hx,o.x+o.hx],[from.z,cz,o.z-o.hz,o.z+o.hz]]){if(Math.abs(v)<1e-6){if(p<lo||p>hi){a=1;b=0;break;}continue;}let q=(lo-p)/v,r=(hi-p)/v;if(q>r)[q,r]=[r,q];a=Math.max(a,q);b=Math.min(b,r);}if(a<=b&&a>.05&&a<best)best=a;}return best;}
/** The nearest target along the aim. targets: [{x,z,r,...}]. The aim forgives a little more with distance. */
export function aimAt(from,yaw,range,targets,walls,y){const reach=wallAt(from,yaw,range,walls,y),sx=Math.sin(yaw),cz=Math.cos(yaw);let hit=null,best=reach;for(const t of targets){const dx=t.x-from.x,dz=t.z-from.z,along=dx*sx+dz*cz,side=Math.abs(dx*cz-dz*sx);if(along<.6||along-(t.r||0)>best||side>(t.r||.35)+.25+along*.028)continue;best=Math.max(.6,along-(t.r||0));hit=t;}return {hit,distance:best};}
/** Rounds in each gun, the pause between shots, and the fresh magazine when one runs out. */
export class Magazine{
 constructor(){this.left={};this.busy=null;this.at=-9;}
 rounds(id){return this.left[id]??=WEAPONS[id].mag;}
 /** 0 to 1 while loading, else null. */
 loading(id,time){const b=this.busy;if(!b||b.id!==id)return null;return Math.min(1,(time-b.from)/WEAPONS[id].reload);}
 /** Finish a reload that is due. Returns true at that moment. */
 update(id,time){if(this.busy&&this.busy.id!==id)this.busy=null;if(this.busy&&time-this.busy.from>=WEAPONS[id].reload){this.left[id]=WEAPONS[id].mag;this.busy=null;return true;}return false;}
 load(id,time){if(this.busy||this.rounds(id)>=WEAPONS[id].mag)return false;this.busy={id,from:time};return true;}
 /** Pull the trigger: true when a shot goes off. */
 fire(id,time){const w=WEAPONS[id];if(this.busy||time-this.at<w.cool)return false;if(this.rounds(id)<=0){this.load(id,time);return false;}this.left[id]--;this.at=time;if(!this.left[id])this.load(id,time+.18);return true;}
}
/** Directions of the pellets of one shot. */
export const pellets=(w,rng=Math.random)=>Array.from({length:w.rays},(_,k)=>w.rays>1?((k+.5)/w.rays*2-1)*w.spread+(rng()-.5)*w.spread*.3:(rng()-.5)*2*w.spread);
/** What someone has in their pocket. */
export const POCKET={posh:[400,1500],market:[150,700],old:[100,500],mid:[100,500],industry:[60,350],slum:[30,200],away:[40,300],police:[300,900]};
export const pocket=(zone,rng=Math.random)=>{const [a,b]=POCKET[zone]||POCKET.mid;return Math.round((a+(b-a)*rng()*rng())/10)*10;};
