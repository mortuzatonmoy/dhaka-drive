export const GRID_SIZE=40, ROAD_SPACING=48, ROAD_WIDTH=22, VIEW_RADIUS=3;
/** Three lanes each way: fast by the middle, ordinary cars next, and the slow ones by the kerb. LANE_LINES are the painted lines between them. */
export const LANE=[2.05,5.45,8.75],LANE_LINES=[3.75,7.1],LANES={person:12,bike:10.2,rickshaw:LANE[2],cng:LANE[2],car:LANE[1],gt:LANE[0],storm:LANE[0],bus:LANE[2],moto:LANE[1],leguna:LANE[1],ambulance:LANE[0]};
/** The crossings for people at each junction, and the line where vehicles wait, measured from the middle of the junction. */
export const ZEBRA=12.25,STOP_LINE=14.7;
/** Is this point on the tar of a street? */
export const onRoad=(x,z,edge=10.95)=>x>WORLD_MIN&&x<WORLD_MAX&&z>WORLD_MIN&&z<WORLD_MAX&&(Math.abs(x-ROAD_CENTERS[roadIndex(x)])<edge||Math.abs(z-ROAD_CENTERS[roadIndex(z)])<edge);
/** A step for somebody on foot who keeps to the pavement: along the kerb instead of over it, and off the road if they are on it. */
export function keepOff(x,z,dx,dz){
 if(onRoad(x,z)){const rx=ROAD_CENTERS[roadIndex(x)],rz=ROAD_CENTERS[roadIndex(z)],l=Math.hypot(dx,dz),ax=Math.abs(x-rx),az=Math.abs(z-rz);return ax<10.95&&(az>=10.95||ax>=az)?{x:(x<rx||x===rx&&dx<0?-1:1)*l*.92,z:dz*.38}:{x:dx*.38,z:(z<rz||z===rz&&dz<0?-1:1)*l*.92};}
 if(!onRoad(x+dx,z+dz))return {x:dx,z:dz};const l=Math.hypot(dx,dz);if(!onRoad(x,z+Math.sign(dz||1)*l)&&(onRoad(x+dx,z)||Math.abs(dz)>=Math.abs(dx)))return {x:0,z:Math.sign(dz||1)*l};if(!onRoad(x+Math.sign(dx||1)*l,z))return {x:Math.sign(dx||1)*l,z:0};return {x:0,z:0};
}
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
export function makeActorPlan(kind,car,rng=Math.random,far=false){const axis=rng()<.5?'x':'z',sign=rng()<.5?-1:1,fixed=axis==='z'?car.x:car.z,moving=axis==='z'?car.z:car.x;const inner=kind==='person'?1:0,first=clamp(roadAhead(fixed-115,1),inner,GRID_SIZE-1-inner),last=clamp(roadAhead(fixed+115,-1),first,GRID_SIZE-1-inner),road=first+Math.floor(rng()*(last-first+1)),offset=far?(rng()<.5?-1:1)*(90+rng()*35):(rng()*2-1)*110,lane=kind==='car'||kind==='moto'?LANE[rng()<.4?0:1]:LANES[kind];return {kind,axis,sign,road,lane,along:clamp(moving+offset,WORLD_MIN+4,WORLD_MAX-4),speed:kind==='person'?.75+rng()*.55:kind==='bike'?2.3+rng()*1.7:kind==='rickshaw'?1.8+rng()*1.4:kind==='car'?5+rng()*3:kind==='gt'||kind==='storm'?7+rng()*3.5:kind==='bus'?4.2+rng()*1.6:kind==='moto'?5.5+rng()*3:kind==='ambulance'?6+rng()*2:kind==='leguna'?4.4+rng()*1.8:3.4+rng()*1.3};}
/** Well-known places, each filling a whole block. */
export const SPECIAL={'33:16':'estate','34:16':'estate','34:17':'estate','16:21':'assembly','23:20':'shapla','22:23':'campus','23:24':'lake','20:14':'karwan','0:14':'sadarghat','19:18':'mosque','21:24':'school','21:17':'stadium','16:17':'fort','17:21':'university','14:21':'zoo','23:21':'mall','21:23':'cinema','18:22':'station','19:21':'hospital','22:18':'thana','20:22':'pump','15:19':'pump','25:20':'pump','20:13':'pump','12:20':'pump','30:20':'pump','23:23':'parking','19:16':'parking','27:16':'parking','13:25':'parking'};
export const specialAt=(i,j)=>SPECIAL[i+':'+j]||null;
export function districtType(i,j){if(specialAt(i,j))return 'special';if(i===18)return 'buildings';if(i===20&&j===19)return 'park';if(i===19&&j===19)return 'pond';if(i===20&&j===20)return 'field';let h=Math.imul(i*73+j*179+31,2654435761);h=Math.imul(h^h>>>15,2246822519);h=Math.imul(h^h>>>13,3266489917);const n=((h^h>>>16)>>>0)/4294967296;if(Math.max(GAPS[i],GAPS[j])>72&&n>=.12)return 'buildings';return n<.17?'park':n<.29?'pond':n<.43?'field':'buildings';}
/** Junctions with a round island in the middle: traffic bends around it. */
export const CIRCLES=[[21,20],[19,23],[16,18],[24,18],[25,24],[12,22],[14,13],[28,27],[30,12],[8,10],[33,33],[6,30]];
const CIRCLE_KEYS=new Set(CIRCLES.map(c=>c.join(':')));export const isCircle=(i,j)=>CIRCLE_KEYS.has(i+':'+j),ISLAND=3.6;
/** Stretches of north–south street where the southbound outer lane is dug up. */
export const roadworkAt=(i,j)=>i>0&&HOUSES[j]>=3&&j>0&&j<GRID_SIZE-2&&![17,18,19,20,22].includes(i)&&((i*2671+j*911)%97)<4;
const bump=(d,reach)=>d<reach?Math.cos(d/reach*Math.PI/2)**2:0;
/** How far from the centre line a lane runs at this point of its street. */
export function laneAt(p,along=p.along){
 let lane=p.lane;const k=roadIndex(along);if(lane>0&&lane<11&&(p.axis==='z'?isCircle(p.road,k):isCircle(k,p.road)))lane+=(3.7+lane*.664-lane)*bump(Math.abs(along-ROAD_CENTERS[k]),15);
 if(p.axis==='z'&&p.sign<0&&lane>7.2&&lane<11){const j=blockIndex(along);if(roadworkAt(p.road,j))lane-=(lane-5.3)*Math.min(1,bump(Math.max(0,Math.abs(along-midOf(j))-7),11));}
 return lane;
}
/** Steer a free-moving car around a junction island instead of through it. */
export function skirt(x,z,room=1.4){const i=roadIndex(x),j=roadIndex(z);if(!isCircle(i,j))return null;const dx=x-ROAD_CENTERS[i],dz=z-ROAD_CENTERS[j],d=Math.hypot(dx,dz),r=ISLAND+room;if(d>=r)return null;const a=d<.05?0:Math.atan2(dx,dz)+.12;return {x:ROAD_CENTERS[i]+Math.sin(a)*r,z:ROAD_CENTERS[j]+Math.cos(a)*r};}
export function actorPose(q){const lane=laneAt(q),p=lane===q.lane?q:{...q,lane};const fixed=ROAD_CENTERS[p.road],pose=lanePose(p,fixed);if(p!==q){const drift=laneAt(q,q.along+q.sign)-lane;pose.yaw+=Math.atan(drift);}return pose;}
function lanePose(p,fixed){return p.axis==='z'?{x:fixed+p.sign*p.lane,z:p.along,yaw:p.sign>0?0:Math.PI}:{x:p.along,z:fixed-p.sign*p.lane,yaw:p.sign>0?Math.PI/2:-Math.PI/2};}
export function advanceActor(p,dt){p.along+=p.sign*p.speed*dt;if(p.along>WORLD_MAX-4){p.along=WORLD_MAX-4;p.sign=-1;}if(p.along<WORLD_MIN+4){p.along=WORLD_MIN+4;p.sign=1;}return actorPose(p);}
