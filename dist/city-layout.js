export const GRID_SIZE=40, ROAD_SPACING=48, ROAD_WIDTH=22, VIEW_RADIUS=3;
export const LANES={person:12,bike:9.3,rickshaw:8.25,cng:7.5,car:2.75,bus:2.9,moto:4.9,leguna:2.8,ambulance:2.8};
export function seededRandom(seed){let value=seed>>>0;return ()=>{value=(Math.imul(value,1664525)+1013904223)>>>0;return value/4294967296;};}
/** How many houses stand between one street and the next: anywhere from two to six. The map is the same on every visit. */
export const HOUSES=(()=>{const rng=seededRandom(90217),out=Array.from({length:GRID_SIZE-1},()=>{const n=rng();return n<.28?2:n<.54?3:n<.73?4:n<.9?5:6;});Object.assign(out,{17:5,18:3,19:2,20:2,21:5,22:3});return out;})();
export const LOT=12,GAPS=HOUSES.map(n=>24+n*LOT);
export const ROAD_CENTERS=(()=>{const out=[0];for(const g of GAPS)out.push(out.at(-1)+g);const zero=out[20];return out.map(v=>v-zero);})();
/** Middle of block k, and the last street at or before v. */
export const midOf=k=>(ROAD_CENTERS[k]+ROAD_CENTERS[k+1])/2;
const roadBefore=v=>{let a=0,b=ROAD_CENTERS.length-1;while(a<b){const m=(a+b+1)>>1;if(ROAD_CENTERS[m]<=v)a=m;else b=m-1;}return a;};
/** The next street from v in the given direction; a street v already stands on counts. */
export const roadAhead=(v,sign)=>{if(v<ROAD_CENTERS[0])return sign>0?0:-1;const k=roadBefore(v);return sign>0&&ROAD_CENTERS[k]<v?k+1:k;};
export const WORLD_MIN=ROAD_CENTERS[0]-ROAD_WIDTH/2, WORLD_MAX=ROAD_CENTERS.at(-1)+ROAD_WIDTH/2;
export const CITY_SPAN=WORLD_MAX-WORLD_MIN, MAX_VISIBLE_BLOCKS=(VIEW_RADIUS*2+1)**2;
export const bn=n=>String(n).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]);
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function roadIndex(v){const k=roadBefore(v);return k<GRID_SIZE-1&&v>midOf(k)?k+1:k;}
export function blockIndex(v){return Math.min(GRID_SIZE-2,roadBefore(v));}
const VIEW=132;
/** Blocks within sight from anywhere in the current block, at most three streets away each way. */
export function visibleBlocks(x,z){const range=v=>{const c=blockIndex(v),out=[];for(let k=Math.max(0,c-VIEW_RADIUS);k<=Math.min(GRID_SIZE-2,c+VIEW_RADIUS);k++)if(ROAD_CENTERS[k]-ROAD_CENTERS[c+1]<VIEW&&ROAD_CENTERS[c]-ROAD_CENTERS[k+1]<VIEW)out.push(k);return out;},out=[],zs=range(z);for(const i of range(x))for(const j of zs)out.push({i,j,key:i+':'+j});return out;}
export function roadAt(x,z){const ix=roadIndex(x),iz=roadIndex(z),dx=Math.abs(x-ROAD_CENTERS[ix]),dz=Math.abs(z-ROAD_CENTERS[iz]);if(dx<11&&dz<11)return 'মোড় '+bn(ix+1)+' × '+bn(iz+1);if(dx<13)return 'রাস্তা '+bn(ix+1)+' · উত্তর–দক্ষিণ';if(dz<13)return 'রাস্তা '+bn(iz+1)+' · পূর্ব–পশ্চিম';return 'পাড়ার আঙিনা';}
export function makeActorPlan(kind,car,rng=Math.random,far=false){const axis=rng()<.5?'x':'z',sign=rng()<.5?-1:1,fixed=axis==='z'?car.x:car.z,moving=axis==='z'?car.z:car.x;const inner=kind==='person'?1:0,first=clamp(roadAhead(fixed-115,1),inner,GRID_SIZE-1-inner),last=clamp(roadAhead(fixed+115,-1),first,GRID_SIZE-1-inner),road=first+Math.floor(rng()*(last-first+1)),offset=far?(rng()<.5?-1:1)*(90+rng()*35):(rng()*2-1)*110,lane=LANES[kind];return {kind,axis,sign,road,lane,along:clamp(moving+offset,WORLD_MIN+4,WORLD_MAX-4),speed:kind==='person'?.75+rng()*.55:kind==='bike'?2.3+rng()*1.7:kind==='rickshaw'?1.8+rng()*1.4:kind==='car'?5+rng()*3:kind==='bus'?4.2+rng()*1.6:kind==='moto'?5.5+rng()*3:kind==='ambulance'?6+rng()*2:kind==='leguna'?4.4+rng()*1.8:3.4+rng()*1.3};}
export function districtType(i,j){if(i===20&&j===19)return 'park';if(i===19&&j===19)return 'pond';if(i===20&&j===20)return 'field';let h=Math.imul(i*73+j*179+31,2654435761);h=Math.imul(h^h>>>15,2246822519);h=Math.imul(h^h>>>13,3266489917);const n=((h^h>>>16)>>>0)/4294967296;if(Math.max(GAPS[i],GAPS[j])>72&&n>=.12)return 'buildings';return n<.17?'park':n<.29?'pond':n<.43?'field':'buildings';}
export function actorPose(p){const fixed=ROAD_CENTERS[p.road];return p.axis==='z'?{x:fixed+p.sign*p.lane,z:p.along,yaw:p.sign>0?0:Math.PI}:{x:p.along,z:fixed-p.sign*p.lane,yaw:p.sign>0?Math.PI/2:-Math.PI/2};}
export function advanceActor(p,dt){p.along+=p.sign*p.speed*dt;if(p.along>WORLD_MAX-4){p.along=WORLD_MAX-4;p.sign=-1;}if(p.along<WORLD_MIN+4){p.along=WORLD_MIN+4;p.sign=1;}return actorPose(p);}
