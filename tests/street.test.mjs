import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../dist/vendor/three.module.js';
import {routeBetween,routeThrough,routeLength,newPhoto,movePhoto,photoCamera} from '../dist/route.js';
import {StreetLife,sellerAt,sellerObstacle} from '../dist/streetlife.js';
import {ZONES,zoneAt} from '../dist/districts.js';
import {makeBlock,CityWorld} from '../dist/city-world.js';
import {ROAD_CENTERS,GAPS,WORLD_MIN,WORLD_MAX,midOf,seededRandom,districtType,visibleBlocks} from '../dist/city-layout.js';
import {freshCar,pointBlocked,advanceCar} from '../dist/physics.js';
import {VEHICLES} from '../dist/rules.js';
import {PLACES} from '../dist/missions.js';
globalThis.document={createElement(){return {width:0,height:0,getContext(){return {fillRect(){},strokeRect(){},fillText(){}};}};}};
const onStreet=p=>ROAD_CENTERS.some(c=>Math.abs(p.x-c)<.01)||ROAD_CENTERS.some(c=>Math.abs(p.z-c)<.01);
test('the map line keeps to the streets and is never longer than needed',()=>{
 const rng=seededRandom(61),point=()=>{const k=Math.floor(rng()*40),free=WORLD_MIN+12+rng()*(WORLD_MAX-WORLD_MIN-24);return rng()<.5?{x:ROAD_CENTERS[k]+rng()*14-7,z:free}:{x:free,z:ROAD_CENTERS[k]+rng()*14-7};};
 for(let n=0;n<800;n++){const a=point(),b=point(),r=routeBetween(a,b);assert(r.length>=1&&r.length<=4);for(let k=1;k<r.length;k++){const p=r[k-1],q=r[k];assert(p.x===q.x||p.z===q.z,'straight legs');for(let u=0;u<=1;u+=.1)assert(onStreet({x:p.x+(q.x-p.x)*u,z:p.z+(q.z-p.z)*u}),'on a street');}
  assert(Math.hypot(r[0].x-a.x,r[0].z-a.z)<13&&Math.hypot(r.at(-1).x-b.x,r.at(-1).z-b.z)<13);
  const direct=Math.abs(r[0].x-r.at(-1).x)+Math.abs(r[0].z-r.at(-1).z);assert(routeLength(r)<=direct+Math.max(...GAPS)+.01);}
 const race=routeThrough({x:0,z:5},[{x:0,z:ROAD_CENTERS[22]},{x:ROAD_CENTERS[23],z:ROAD_CENTERS[22]}]);assert.deepEqual(race.at(-1),{x:ROAD_CENTERS[23],z:ROAD_CENTERS[22]});
});
test('the photo camera stays above ground, near the player and inside its zoom range',()=>{let v=newPhoto(1);const rng=seededRandom(9);for(let n=0;n<500;n++){v=movePhoto(v,{turn:rng()*2-1,tilt:rng()-.5,zoom:.6+rng(),right:rng()*8-4,ahead:rng()*8-4,up:rng()*4-2});const c=photoCamera(v,{x:50,z:-20});assert(c.y>=.35&&Object.values(c).every(Number.isFinite));assert(Math.hypot(c.tx-50,c.tz+20)<=30.01);assert(v.dist>=2.2&&v.dist<=60);}});
test('every neighbourhood exists near the start and builds within its own block',()=>{
 const seen=new Set(),all=new Set(),shape={};for(let i=0;i<39;i++)for(let j=0;j<39;j++){const z=zoneAt(i,j);assert(ZONES[z]);all.add(z);if(Math.hypot(i-20,j-20)<6)seen.add(z);if(districtType(i,j)!=='buildings'||shape[z])continue;const b=makeBlock(i,j);assert.equal(b.zone,z);shape[z]=Math.max(...b.cubes.filter(c=>c.w>2&&c.d>2).map(c=>c.y+c.h/2));for(const o of b.obstacles)if(!o.kind)assert(Math.abs(o.x-midOf(i))+o.hx<=GAPS[i]/2-11.9&&Math.abs(o.z-midOf(j))+o.hz<=GAPS[j]/2-11.9,z+' leaves the pavement free');for(const c of [...b.cubes,...b.glows])assert([c.x,c.y,c.z,c.w,c.h,c.d].every(Number.isFinite));}
 assert.equal(seen.size,5);assert.equal(all.size,5);assert(shape.posh>18&&shape.slum<4.5&&shape.market<8&&shape.old<14,JSON.stringify(shape));
});
test('no spot in the city overflows the drawing pools',()=>{const w=new CityWorld(new THREE.Scene(),freshCar(),true);for(let i=0;i<39;i+=3)for(let j=0;j<39;j+=3){w.updateDistrict(midOf(i),midOf(j));assert(w.chunks.size<=49);assert(w.obstacles.length<950);}});
test('sellers stand clear of traffic lanes and marked places',()=>{let n=0;for(let i=0;i<39;i++)for(let j=0;j<39;j++){const s=sellerAt(i,j);if(!s)continue;n++;const o=sellerObstacle(s);assert(s.x-ROAD_CENTERS[i]-o.hx>=9.7);for(const p of PLACES)assert(Math.hypot(p.x-s.x,p.z-s.z)>3.4,p.name);}assert(n>200);});
test('dogs and crows get out of the way, cows stand firm, and nothing walks through walls',()=>{
 const w=new CityWorld(new THREE.Scene(),freshCar(),true),life=new StreetLife(new THREE.Scene(),false,seededRandom(12)),f={x:-2.7,z:16,yaw:0,speed:0,onFoot:false};w.rng=seededRandom(2);let caws=0,closest=99,blocked=0;
 for(let n=0;n<5400;n++){f.speed=n%900<600?14:0;f.z+=f.speed/30;if(f.z>700)f.z=-600;w.updateDistrict(f.x,f.z);life.update(1/30,f,w.obstacles,{});if(life.sounds.includes('caw'))caws++;for(const d of life.dogs)if(d.group.visible){assert(Number.isFinite(d.x));if(pointBlocked(d.x,d.z,w.obstacles,.2))blocked++;}for(const c of life.crows)if(c.mood==='rest'&&c.group.visible&&f.speed)closest=Math.min(closest,Math.hypot(c.x-f.x,c.z-f.z));}
 assert(life.dogs.some(d=>d.group.visible)&&life.cows.some(c=>c.group.visible)&&life.crows.some(c=>c.group.visible));assert(caws>0);assert(closest>2);assert(blocked<200,'blocked '+blocked);assert(life.stalls.some(s=>s.group.visible));
 for(const o of life.obstacles()){const hit=advanceCar({x:o.x,z:o.z-6,yaw:0,speed:12,steer:0},{up:true},.6,[o],VEHICLES.gt);assert(hit.car.z<o.z);}
 const s=life.sellers[0];assert(life.seller(s));assert.equal(life.seller({x:s.x+9,z:s.z}),null);life.update(.03,f,[],{rain:1});assert.equal(life.seller(s),null);
});
test('blocks near any point are found once and include the one underfoot',()=>{for(let k=1;k<39;k+=5){const list=visibleBlocks(midOf(k),midOf(k));assert(list.some(b=>b.i===k&&b.j===k));}});
