// Solid things in Ishwardi that stand outside the houses: walls, wagons in the yard, the railway bank, pylons and bridge rails. Pure rules.
import {WALLS,POWER,RAILS,MAIN,BANKS,railHeight,TOWERS,BRIDGE,bridgeHeight,along,roadGap,insideWorld,buildingAt,wet} from './ishwardi.js?v=dhaka-10';
const between=(a,b)=>({x:(a.x+b.x)/2,z:(a.z+b.z)/2,len:Math.hypot(b.x-a.x,b.z-a.z),yaw:Math.atan2(b.x-a.x,b.z-a.z)});
const pieces=(line,step)=>{const out=[];for(let k=1;k<line.length;k++){const q=between(line[k-1],line[k]),n=Math.max(1,Math.ceil(q.len/step)),s=Math.sin(q.yaw),c=Math.cos(q.yaw);for(let i=0;i<n;i++){const d=(i+.5)*q.len/n;out.push({x:line[k-1].x+s*d,z:line[k-1].z+c*d,yaw:q.yaw,len:q.len/n});}}return out;};
/** Boundary walls, open wherever a road goes through. */
export const WALL_PARTS=WALLS.flatMap(w=>pieces(w,6)).filter(p=>[-1,0,1].every(k=>roadGap(p.x+Math.sin(p.yaw)*k*p.len/2,p.z+Math.cos(p.yaw)*k*p.len/2,8)>1)&&!buildingAt(p.x,p.z,.3));
const mainAt=(()=>{const out=[];for(let s=0;s<=MAIN.len;s+=8)out.push(along(MAIN,s));return out;})(),fromMain=p=>{let d=1e9;for(const q of mainAt)d=Math.min(d,Math.hypot(q.x-p.x,q.z-p.z));return d;};
/** Goods wagons left standing on the sidings. */
export const WAGONS=(()=>{const out=[],tones=['#8a4a32','#5b6b70','#7a5a3a','#3f6470','#96503a'];for(const r of RAILS){let len=0;for(let k=1;k<r.length;k++)len+=Math.hypot(r[k].x-r[k-1].x,r[k].z-r[k-1].z);const m=r[r.length>>1];if(len<150||len>940||Math.hypot(m.x,m.z)>1400)continue;let s=0,next=len*.3;const stop=Math.min(len*.72,len*.3+110);for(let k=1;k<r.length;k++){const q=between(r[k-1],r[k]);while(next<=s+q.len&&next<stop){const u=(next-s)/q.len,p={x:r[k-1].x+(r[k].x-r[k-1].x)*u,z:r[k-1].z+(r[k].z-r[k-1].z)*u,yaw:q.yaw};next+=13.2;if(fromMain(p)<5.6||roadGap(p.x,p.z)<7.5||buildingAt(p.x,p.z,1.6)||out.some(o=>Math.hypot(o.x-p.x,o.z-p.z)<(Math.abs(Math.sin(o.yaw-p.yaw))<.2&&Math.abs((p.x-o.x)*Math.cos(o.yaw)-(p.z-o.z)*Math.sin(o.yaw))>3.6?3.7:12.6)))continue;out.push({...p,tone:tones[(out.length*7>>1)%5],tank:out.length%6===4});}s+=q.len;}}return out;})();
/** The earth bank that lifts the rails to the Hardinge Bridge. */
export const BANK_PARTS=(()=>{const out=[];for(let s=BANKS;s<BANKS+250;s+=5){const p=along(MAIN,s+2.5),h=railHeight(s+2.5);out.push({x:p.x,z:p.z,yaw:p.yaw,h,len:5.1});}return out;})();
/** Where the great bridge has its piers, from the Paksey side over the river. */
export const SPAN=105,SPANS=Math.floor((BANKS-215)/SPAN),PIERS=Array.from({length:SPANS+1},(_,k)=>{const p=along(MAIN,BANKS-k*SPAN);return {x:p.x,z:p.z,yaw:p.yaw};});
export const PYLONS=POWER.flatMap((l,line)=>l.map((p,k)=>{const a=l[Math.max(0,k-1)],b=l[Math.min(l.length-1,k+1)];return {x:p.x,z:p.z,yaw:Math.atan2(b.x-a.x,b.z-a.z),line,k};}));
/** Pillars under the Lalon Shah Bridge that stand on dry ground or in shallow water. */
export const POSTS=(()=>{const out=[];for(let s=60;s<BRIDGE.len-50;s+=55){const h=bridgeHeight(s);if(h<1.2)continue;const p=along(BRIDGE,s);out.push({...p,h});}return out;})();
const solids=[];
for(const p of WALL_PARTS)solids.push({x:p.x,z:p.z,hx:.16,hz:p.len/2,yaw:p.yaw,h:2.1,kind:'wall'});
for(const p of WAGONS)solids.push({x:p.x,z:p.z,hx:1.45,hz:6.1,yaw:p.yaw,h:3.7,kind:'wagon'});
for(const p of BANK_PARTS)if(p.h>.7)solids.push({x:p.x,z:p.z,hx:2+p.h*.8,hz:2.6,yaw:p.yaw,h:p.h,kind:'bank'});
for(const p of PYLONS)if(insideWorld(p.x,p.z)&&roadGap(p.x,p.z)>1.6)solids.push({x:p.x,z:p.z,hx:1.1,hz:1.1,yaw:p.yaw,h:26,kind:'pylon'});
for(const t of TOWERS)solids.push({x:t.x,z:t.z,hx:t.r*.8,hz:t.r*.8,h:21,kind:'tower'});
const CELL=50,GRID=new Map();for(const o of solids){const k=Math.floor(o.x/CELL)+':'+Math.floor(o.z/CELL);(GRID.get(k)||GRID.set(k,[]).get(k)).push(o);}
export function fixedNear(x,z,ring=2){const i=Math.floor(x/CELL),j=Math.floor(z/CELL),out=[];for(let a=-ring;a<=ring;a++)for(let b=-ring;b<=ring;b++){const l=GRID.get((i+a)+':'+(j+b));if(l)out.push(...l);}return out;}
