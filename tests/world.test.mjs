import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../dist/vendor/three.module.js';
import {CityWorld} from '../dist/city-world.js';
import {carModel} from '../dist/models.js';
import {freshCar} from '../dist/physics.js';
// Canvas drawing is replaced only in this headless scene-assembly check.
globalThis.document={createElement(){return {width:0,height:0,getContext(){return {fillRect(){},strokeRect(){},fillText(){}};}};}};
test('city assembles finite instance transforms and keeps render pools bounded while driving',()=>{
 const scene=new THREE.Scene(),car=freshCar(),world=new CityWorld(scene,car,true);
 assert.equal(world.stats.people,24);assert.equal(world.stats.rickshaws,12);assert.equal(world.stats.bikes,12);
 const children=scene.children.length;
 for(const [x,z]of [[0,0],[320,256],[-600,-600],[600,600],[0,0]]){car.x=x;car.z=z;world.update(.016,car);assert(world.chunks.size<=49);assert(world.obstacles.length<=196);assert.equal(scene.children.length,children);for(const mesh of [world.cubes,world.cylinders,...world.actorBatches.map(b=>b.mesh)]){assert(mesh.count<=mesh.instanceMatrix.count);const values=mesh.instanceMatrix.array.subarray(0,mesh.count*16);assert(values.every(Number.isFinite));}for(const a of world.actors)assert(Number.isFinite(a.pose.x)&&Number.isFinite(a.pose.z));}
 const model=carModel();model.group.updateMatrixWorld(true);model.group.traverse(o=>assert(o.matrixWorld.elements.every(Number.isFinite)));
});
