import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../dist/vendor/three.module.js';
import {CityWorld,makeBlock} from '../dist/city-world.js';
import {carModel,supercarModel} from '../dist/models.js';
import {freshCar,advanceCar,collisionImpulse} from '../dist/physics.js';
// Canvas drawing is replaced only in this headless scene-assembly check.
globalThis.document={createElement(){return {width:0,height:0,getContext(){return {fillRect(){},strokeRect(){},fillText(){}};}};}};
test('city assembles finite instance transforms and keeps render pools bounded while driving',()=>{
 const scene=new THREE.Scene(),car=freshCar(),world=new CityWorld(scene,car,true);
 assert.equal(world.stats.people,24);assert.equal(world.stats.rickshaws,12);assert.equal(world.stats.bikes,12);
 const children=scene.children.length;
 for(const [x,z]of [[0,0],[320,256],[-600,-600],[600,600],[0,0]]){car.x=x;car.z=z;world.update(.016,car);assert(world.chunks.size<=49);assert(world.obstacles.length<=world.chunks.size*24);assert.equal(scene.children.length,children);for(const mesh of [world.cubes,world.cylinders,...world.actorBatches.map(b=>b.mesh)]){assert(mesh.count<=mesh.instanceMatrix.count);const values=mesh.instanceMatrix.array.subarray(0,mesh.count*16);assert(values.every(Number.isFinite));}for(const a of world.actors)assert(Number.isFinite(a.pose.x)&&Number.isFinite(a.pose.z));}
 const model=supercarModel();model.group.updateMatrixWorld(true);model.group.traverse(o=>assert(o.matrixWorld.elements.every(Number.isFinite)));
});

test('the starting district contains parks, a pond, a football field and a footbridge',()=>{
 const scene=new THREE.Scene(),world=new CityWorld(scene,freshCar(),true);assert(world.stats.parks>0&&world.stats.ponds>0&&world.stats.fields>0&&world.stats.bridges>0);assert.equal(world.stats.cars,8);
 const park=makeBlock(20,19),pond=makeBlock(19,19),field=makeBlock(20,20);assert.equal(park.type,'park');assert.equal(pond.type,'pond');assert.equal(field.type,'field');assert(pond.obstacles.some(o=>o.kind==='water'));assert.equal(park.bridges,1);
 const steps=park.surfaces.filter(s=>s.kind==='step').sort((a,b)=>a.y-b.y);let y=.22;for(const s of steps){y=world.surfaceHeight(s.x,s.z,y);assert(Math.abs(y-s.y)<.001);}assert(y>6);assert.equal(world.surfaceHeight(0,-24,.22),.22,'walking under deck must not teleport upward');assert(world.surfaceHeight(0,-24,6.275)>6);
});
test('hard bicycle impacts detach wheels, throw the rider, settle with gravity and reset cleanly',()=>{
 const world=new CityWorld(new THREE.Scene(),freshCar(),true),bike=world.actors.find(a=>a.kind==='bike');
 Object.assign(bike.plan,{axis:'z',road:20,sign:1,lane:2.75,along:-10,speed:0});world.update(0,freshCar());
 const obstacle=world.dynamic.find(o=>o.actor===bike),impact=collisionImpulse(12,{x:0,z:1},'bike',Math.PI),event=world.impact({...impact,obstacle,normal:{x:0,z:1}});assert(event.broken&&event.fallen);assert(bike.frame.length>0);assert.equal(bike.crash.wheelFlights.length,2);
 for(let n=0;n<180;n++)world.update(1/60,freshCar());
 assert(Math.abs(bike.group.rotation.z)>1);const riderY=bike.rider.group.getWorldPosition(new THREE.Vector3()).y;assert(riderY>=.2&&riderY<.4);for(const wheel of bike.wheels){const pos=wheel.getWorldPosition(new THREE.Vector3());assert(pos.y>=.12&&pos.y<.5);}
 for(const b of world.actorBatches)assert(b.mesh.instanceMatrix.array.every(Number.isFinite));
 world.resetPopulation(freshCar());assert.equal(bike.crash,null);for(const wheel of bike.wheels){const rest=bike.rest.find(s=>s.o===wheel);assert(wheel.position.distanceTo(rest.p)<.001);}
});
test('a light bump leaves the bicycle intact, while vehicle momentum produces a shove',()=>{
 const world=new CityWorld(new THREE.Scene(),freshCar(),true),bike=world.actors.find(a=>a.kind==='bike'),other=world.actors.find(a=>a.kind==='car');
 const hit=a=>world.impact({...collisionImpulse(1,{x:0,z:1},a.kind,Math.PI),normal:{x:0,z:1},obstacle:{actor:a}});
 assert.equal(hit(bike).broken,false);assert.equal(bike.crash.fall,false);
 other.plan.speed=0;other.pose={x:2.75,z:-20,yaw:0};const impact=collisionImpulse(10,{x:0,z:1},'car',Math.PI);world.impact({...impact,normal:{x:0,z:1},obstacle:{actor:other}});assert(other.crash.vz<0);const before={...other.pose};world.update(.05,freshCar());assert(Math.hypot(other.pose.x-before.x,other.pose.z-before.z)>0);
});
