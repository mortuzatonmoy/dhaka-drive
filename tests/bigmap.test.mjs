import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../dist/vendor/three.module.js';
import {insideWorld,groundHeight,gradeAt,OUTROADS,LAND,BANK,WEST,AIR,RUNWAY,JETTIES,landObstacles,nearestOutroad,sideOf,planeAt} from '../dist/outlands.js';
import {railAt,gateClosed,gateArms,mustWait,trainHits,RAIL_CYCLE,RAIL_X,STATION_Z,TRAIN_HALF} from '../dist/railway.js';
import {makeRoom,inTheWay,DEEDS,ROOM_NAMES} from '../dist/interiors.js';
import {SITE,SITES,alleyOf,ALLEY_HALF} from '../dist/landmarks.js';
import {CityWorld,makeBlock} from '../dist/city-world.js';
import {ROAD_CENTERS,GAPS,HOUSES,SPECIAL,CIRCLES,WORLD_MIN,WORLD_MAX,midOf,laneAt,actorPose,skirt,roadworkAt,seededRandom,districtType} from '../dist/city-layout.js';
import {VEHICLES} from '../dist/rules.js';
import {advanceCar,freshCar,pointBlocked,toss,stepToss,tossPose,collisionImpulse} from '../dist/physics.js';
import {PoliceForce,stepPursuit} from '../dist/police.js';
import {OutScene,ParkedCars,RoomScene} from '../dist/outland-scene.js';
globalThis.document={createElement(){return {width:0,height:0,getContext(){return {fillRect(){},strokeRect(){},fillText(){}};}};}};
test('the land beyond the city joins up: every outside road is open from end to end',()=>{
 for(const r of OUTROADS)for(const p of r.line){assert(insideWorld(p.x,p.z,1.2),JSON.stringify([r.kind,Math.round(p.x),Math.round(p.z)]));if(sideOf(p)!=='city')assert(!pointBlocked(p.x,p.z,landObstacles(p.x,p.z),1.1),'clear road');}
 for(const z of JETTIES)for(let x=WORLD_MIN+5;x>WORLD_MIN-38;x--)assert(insideWorld(x,z,1));assert(!insideWorld(WORLD_MIN-30,300,0),'the river is not a road');for(let x=WORLD_MIN+4;x>BANK-4;x--)assert(insideWorld(x,0,1));
});
test('the ground is level in the city and smooth along the hill road',()=>{
 for(const [x,z]of [[0,0],[WORLD_MAX,40],[RUNWAY.x,100]])assert.equal(groundHeight(x,z),0);let top=0,last=null;for(const p of OUTROADS[0].line){const h=groundHeight(p.x,p.z);assert(Number.isFinite(h));if(last)assert(Math.abs(h-last.h)<=Math.hypot(p.x-last.x,p.z-last.z)*.24+.05,'too steep');top=Math.max(top,h);last={...p,h};}assert(top>20);assert(Math.abs(groundHeight(BANK-.01,0)-groundHeight(BANK+.01,0))<.05);assert(Math.abs(gradeAt(BANK-200,420,1)+gradeAt(BANK-200,420,1+Math.PI))<1e-6);
 for(const h of LAND.houses)assert.equal(groundHeight(h.x,h.z),0);const n=nearestOutroad({x:BANK-150,z:-60});assert(n.d<60);
});
test('gates close before every train and open behind it; lane followers wait',()=>{
 let closed=0,passes=0,was=false;for(let t=0;t<RAIL_CYCLE;t+=.2){const z=ROAD_CENTERS[10],c=gateClosed(10,t);if(c)closed+=.2;for(const n of [0,1]){const r=railAt(t,n);if(r.visible&&Math.abs(r.z-z)<TRAIN_HALF+3)assert(c,'open under a train');}if(c&&!was)passes++;was=c;}assert.equal(passes,2);assert(closed<RAIL_CYCLE*.3);
 let last=railAt(0,0);for(let t=.1;t<RAIL_CYCLE;t+=.1){const r=railAt(t,0);if(r.visible&&last.visible)assert(Math.abs(r.z-last.z)<2.4&&r.z>=last.z-1e-6);last=r;}
 let t=0;while(!gateClosed(20,t))t+=.2;const plan={axis:'x',sign:1,road:20,along:RAIL_X-7-1.8-1};assert(mustWait(plan,1.8,t));assert(!mustWait({...plan,along:RAIL_X},1.8,t),'never stop on the rails');assert(!mustWait({...plan,axis:'z'},1.8,t));assert(gateArms(20).every(a=>Math.abs(a.x-RAIL_X)>5));
 const r=railAt(60,0);assert(trainHits({x:RAIL_X,z:r.z},60));assert(!trainHits({x:RAIL_X+6,z:r.z},60));
});
test('landmarks fit their blocks, keep the pavement free and can be entered',()=>{
 for(const [key,kind]of Object.entries(SPECIAL)){const [i,j]=key.split(':').map(Number),b=makeBlock(i,j);assert(SITE[kind]&&SITES[kind]);assert.equal(b.type,'special');for(const o of b.obstacles)if(!o.kind)assert(Math.abs(o.x-midOf(i))+o.hx<=GAPS[i]/2-11.6&&Math.abs(o.z-midOf(j))+o.hz<=GAPS[j]/2-11.6,kind);for(const c of [...b.cubes,...b.glows,...b.cylinders,...b.leaves])assert([c.x,c.y,c.z,c.w,c.h,c.d].every(v=>Number.isFinite(v))&&c.w>0&&c.h>0,kind);}
 let doors=0;for(let i=0;i<39;i++)for(let j=0;j<39;j++){const b=makeBlock(i,j);for(const d of b.doors){doors++;assert(ROOM_NAMES[d.room]);assert(!pointBlocked(d.x,d.z,b.obstacles,.34),b.zone+' door '+d.room+' '+i+':'+j);}}assert(doors>3000);
});
test('narrow lanes let bikes, rickshaws and CNGs through but stop cars',()=>{
 const w=new CityWorld(new THREE.Scene(),freshCar(),true),pass=(l,kind)=>{const s=VEHICLES[kind],z=l.axis==='z';let c=z?{x:l.x,z:l.z-l.half-7,yaw:0}:{x:l.x-l.half-7,z:l.z,yaw:Math.PI/2};c={...c,speed:0,steer:0};for(let n=0;n<1500;n++)c=advanceCar(c,{up:true},.03,w.obstacles,{...s,max:5}).car;return z?c.z>l.z+l.half:c.x>l.x+l.half;};
 let n=0;for(let i=1;i<38&&n<6;i++)for(let j=1;j<38&&n<6;j++){const l=makeBlock(i,j).alley;if(!l)continue;w.updateDistrict(l.x,l.z);if(w.obstacles.some(o=>o.kind==='island'&&Math.hypot(o.x-l.x,o.z-l.z)<l.half+12))continue;n++;for(const k of ['moto','bike','rickshaw','cng'])assert(pass(l,k),k+' at '+i+':'+j);for(const k of ['car','gt','police'])assert(!pass(l,k),k);assert(w.inAlley({x:l.x,z:l.z}));assert(!w.inAlley({x:ROAD_CENTERS[i],z:l.z}));}assert.equal(n,6);assert(ALLEY_HALF<2);
});
test('traffic bends around islands and roadworks without leaving the street',()=>{
 for(const [i,j]of CIRCLES)for(const axis of ['z','x'])for(const sign of [1,-1])for(const lane of [2.75,4.9,8.25]){let last=null;const c=axis==='z'?ROAD_CENTERS[j]:ROAD_CENTERS[i];for(let a=-22;a<=22;a+=.5){const p={axis,road:axis==='z'?i:j,sign,lane,along:c+a},at=actorPose(p);assert(Math.hypot(at.x-ROAD_CENTERS[i],at.z-ROAD_CENTERS[j])>4.4,'hits the island');if(last)assert(Math.hypot(at.x-last.x,at.z-last.z)<.9);last=at;}assert.equal(laneAt({axis,road:axis==='z'?i:j,sign,lane,along:c+22}),lane);}
 let works=0;for(let i=1;i<39;i++)for(let j=1;j<38;j++)if(roadworkAt(i,j)){works++;assert(actorPose({axis:'z',road:i,sign:-1,lane:8.25,along:midOf(j)}).x-ROAD_CENTERS[i]>-5.4);}assert(works>10);const s=skirt(ROAD_CENTERS[21],ROAD_CENTERS[20]);assert(Math.hypot(s.x-ROAD_CENTERS[21],s.z-ROAD_CENTERS[20])>4);
});
test('every room can be walked through to each thing to do and back out',()=>{for(const kind of Object.keys(ROOM_NAMES))for(const seed of [1,2,9]){const r=makeRoom(kind,seed);assert(r.spots.length);assert(!pointBlocked(9000+r.entry.x,r.entry.z,inTheWay(r).map(o=>({...o,x:o.x+9000}))),kind);for(const s of r.spots){assert(DEEDS[s.deed]);assert(Math.abs(s.x)<r.w/2&&Math.abs(s.z)<r.d/2);}}});
test('hard hits throw people and turn vehicles over; light ones do not; everything settles',()=>{
 const w=new CityWorld(new THREE.Scene(),freshCar(),true),far={...freshCar(),x:30,z:300},hit=(kind,speed)=>{const a=w.actors.find(a=>a.kind===kind);w.restore(a);a.pose={x:2.75,z:-20,yaw:0};a.plan.speed=0;const e=w.impact({...collisionImpulse(speed,{x:0,z:1},kind,Math.PI),normal:{x:0,z:1},obstacle:{actor:a}});let top=0;for(let n=0;n<150;n++){w.updateCrash(a,1/30);top=Math.max(top,a.group.position.y);}return {a,e,top};};
 const person=hit('person',22);assert(person.top>2.4);assert(person.a.group.position.y<.7);const car=hit('car',26);assert(car.a.crash.flip&&car.top>1.4);assert(car.a.group.position.y<2);const nudge=hit('car',5);assert(!nudge.a.crash.flip&&nudge.top<.3);const bus=hit('bus',20);assert(!bus.a.crash.flip,'a bus is too heavy');
 const t=toss(5,Math.PI*2);let landed=0,y=0;for(let n=0;n<90;n++){if(stepToss(t,1/60))landed++;y=Math.max(y,tossPose(t).y);assert(tossPose(t).y>-1e-6);}assert.equal(landed,1);assert(y>.9);assert(Math.abs(tossPose({...t,age:9}).roll-Math.PI*2)<1e-9);
});
test('police follow over the bridge and into the airport',()=>{
 for(const [t,from]of [[{x:BANK-150,z:10,speed:0},{x:WORLD_MIN+60,z:ROAD_CENTERS[22]}],[{x:AIR.x0+60,z:-40,speed:0},{x:WORLD_MAX-60,z:ROAD_CENTERS[18]}],[{x:WORLD_MIN+60,z:ROAD_CENTERS[21]+20,speed:0},{x:BANK-90,z:-40}]]){const u={...from,yaw:0,speed:0};let d=999;for(let n=0;n<30*70&&d>8;n++){d=stepPursuit(u,t,1/30,19,sideOf(u)==='city'?[]:landObstacles(u.x,u.z));assert(insideWorld(u.x,u.z,.5));}assert(d<=8,JSON.stringify([t.x|0,d|0]));}
});
test('the new scenery, parked cars and rooms build, move and clean up',()=>{
 const scene=new THREE.Scene(),out=new OutScene(scene,true),n=scene.children.length;for(const p of [{x:0,z:0},{x:WORLD_MIN,z:JETTIES[0]},{x:BANK-200,z:400},{x:RUNWAY.x,z:0},{x:RAIL_X,z:STATION_Z}])for(let t=0;t<60;t+=7)assert(Number.isFinite(out.update(.5,p,t,1)));const home=()=>{for(let t=0;t<40;t+=7)out.update(.5,{x:0,z:0},t,1);return scene.children.length;},built=home();assert(built<n+12);for(let t=0;t<40;t+=7)out.update(.5,{x:RAIL_X,z:STATION_Z},t,1);assert.equal(home(),built);for(let t=0;t<110;t+=.5){const j=planeAt(t);assert(j.y>=0);if(j.visible&&j.y<1)assert(j.z<=RUNWAY.z1&&j.z>=RUNWAY.z0,'on the ground only on the runway');}
 const parked=new ParkedCars(scene,true),b=makeBlock(23,23);for(let k=0;k<40;k++)parked.update(.2,{x:midOf(23),z:midOf(23)},b.slots);assert(parked.list.length>=3&&parked.list.length<=7);const v=parked.list[0],c=parked.list.length;const got=parked.take(v);assert(VEHICLES[got.kind]);assert.equal(parked.list.length,c-1);for(let k=0;k<40;k++)parked.update(.2,{x:midOf(23),z:midOf(23)},b.slots);assert(!parked.list.some(q=>q.seed===v.seed));parked.update(1,{x:0,z:9000},[]);assert.equal(parked.list.length,0);
 const rooms=new RoomScene(scene),m=scene.children.length;for(const k of Object.keys(ROOM_NAMES)){rooms.open(k,4);assert.equal(scene.children.length,m+1);assert(rooms.obstacles().length);}rooms.close();assert.equal(scene.children.length,m);
});
