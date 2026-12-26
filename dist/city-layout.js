export const GRID_SIZE=40, ROAD_SPACING=48, ROAD_WIDTH=22, VIEW_RADIUS=3;
export const LANES={person:12,bike:9.3,rickshaw:8.25,cng:7.5,car:2.75,bus:2.9,moto:4.9,leguna:2.8,ambulance:2.8};
export const ROAD_CENTERS=Array.from({length:GRID_SIZE},(_,i)=>(i-20)*ROAD_SPACING);
export const WORLD_MIN=ROAD_CENTERS[0]-ROAD_WIDTH/2, WORLD_MAX=ROAD_CENTERS.at(-1)+ROAD_WIDTH/2;
export const CITY_SPAN=WORLD_MAX-WORLD_MIN, MAX_VISIBLE_BLOCKS=(VIEW_RADIUS*2+1)**2;
export const bn=n=>String(n).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]);
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function roadIndex(v){return clamp(Math.round((v-ROAD_CENTERS[0])/ROAD_SPACING),0,GRID_SIZE-1);}
export function blockIndex(v){return clamp(Math.floor((v-ROAD_CENTERS[0])/ROAD_SPACING),0,GRID_SIZE-2);}
export function visibleBlocks(x,z){const cx=blockIndex(x),cz=blockIndex(z),out=[];for(let i=Math.max(0,cx-VIEW_RADIUS);i<=Math.min(GRID_SIZE-2,cx+VIEW_RADIUS);i++)for(let j=Math.max(0,cz-VIEW_RADIUS);j<=Math.min(GRID_SIZE-2,cz+VIEW_RADIUS);j++)out.push({i,j,key:i+':'+j});return out;}
export function roadAt(x,z){const ix=roadIndex(x),iz=roadIndex(z),dx=Math.abs(x-ROAD_CENTERS[ix]),dz=Math.abs(z-ROAD_CENTERS[iz]);if(dx<11&&dz<11)return 'মোড় '+bn(ix+1)+' × '+bn(iz+1);if(dx<13)return 'রাস্তা '+bn(ix+1)+' · উত্তর–দক্ষিণ';if(dz<13)return 'রাস্তা '+bn(iz+1)+' · পূর্ব–পশ্চিম';return 'পাড়ার আঙিনা';}
export function seededRandom(seed){let value=seed>>>0;return ()=>{value=(Math.imul(value,1664525)+1013904223)>>>0;return value/4294967296;};}
export function makeActorPlan(kind,car,rng=Math.random,far=false){const axis=rng()<.5?'x':'z',sign=rng()<.5?-1:1,fixed=axis==='z'?car.x:car.z,moving=axis==='z'?car.z:car.x;const road=clamp(roadIndex(fixed)+Math.floor(rng()*5)-2,kind==='person'?1:0,kind==='person'?GRID_SIZE-2:GRID_SIZE-1),offset=far?(rng()<.5?-1:1)*(90+rng()*35):(rng()*2-1)*110,lane=LANES[kind];return {kind,axis,sign,road,lane,along:clamp(moving+offset,WORLD_MIN+4,WORLD_MAX-4),speed:kind==='person'?.75+rng()*.55:kind==='bike'?2.3+rng()*1.7:kind==='rickshaw'?1.8+rng()*1.4:kind==='car'?5+rng()*3:kind==='bus'?4.2+rng()*1.6:kind==='moto'?5.5+rng()*3:kind==='ambulance'?6+rng()*2:kind==='leguna'?4.4+rng()*1.8:3.4+rng()*1.3};}
export function districtType(i,j){if(i===20&&j===19)return 'park';if(i===19&&j===19)return 'pond';if(i===20&&j===20)return 'field';const n=seededRandom(i*6571+j*991+17)();return n<.17?'park':n<.29?'pond':n<.43?'field':'buildings';}
export function actorPose(p){const fixed=ROAD_CENTERS[p.road];return p.axis==='z'?{x:fixed+p.sign*p.lane,z:p.along,yaw:p.sign>0?0:Math.PI}:{x:p.along,z:fixed-p.sign*p.lane,yaw:p.sign>0?Math.PI/2:-Math.PI/2};}
export function advanceActor(p,dt){p.along+=p.sign*p.speed*dt;if(p.along>WORLD_MAX-4){p.along=WORLD_MAX-4;p.sign=-1;}if(p.along<WORLD_MIN+4){p.along=WORLD_MIN+4;p.sign=1;}return actorPose(p);}
