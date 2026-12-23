import test from 'node:test';
import assert from 'node:assert/strict';
import {advanceCar,freshCar,roadAt} from '../dist/physics.js';
function drive(car,controls,seconds,obstacles=[]){for(let i=0;i<seconds*100;i++)car=advanceCar(car,controls,.01,obstacles).car;return car;}
test('forward, reverse and braking remain bounded',()=>{let c=drive(freshCar(),{up:true},2);assert(c.z<26);assert(c.speed>0&&c.speed<=19);c=drive(c,{brake:true},1);assert.equal(c.speed,0);c=drive(c,{down:true},1);assert(c.speed<0&&c.speed>=-7);});
test('steering turns left while moving north and cannot rotate parked car',()=>{let c=drive(freshCar(),{up:true,left:true},1);assert(c.x<-42);const parked=drive(freshCar(),{left:true},1);assert.equal(parked.yaw,Math.PI);});
test('collision stops high speed movement without passing through a wall',()=>{const wall={x:-42,z:10,hx:5,hz:.2};const c=drive({...freshCar(),speed:19},{up:true},2,[wall]);assert(c.z>11.9);assert(c.z<13);assert.equal(c.speed,0);});
test('car can reverse away after a collision',()=>{const wall={x:-42,z:10,hx:5,hz:.2};let c=drive(freshCar(),{up:true},3,[wall]);const stopped=c.z;c=drive(c,{down:true},1,[wall]);assert(c.z>stopped);});
test('outer limits contain the vehicle',()=>{const c=drive({x:-42,z:-64,yaw:Math.PI,speed:19},{up:true},3);assert(c.z>-66.2);assert.equal(c.speed,0);});
test('identifies all five roads',()=>{assert.equal(new Set([roadAt(-42,0),roadAt(0,0),roadAt(42,0),roadAt(20,-42),roadAt(20,42)]).size,5);});
