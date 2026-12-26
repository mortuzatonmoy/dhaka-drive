import test from 'node:test';
import assert from 'node:assert/strict';
import {advanceCar,freshCar} from '../dist/physics.js';
import {WORLD_MIN,WORLD_MAX} from '../dist/city-layout.js';
function drive(car,controls,seconds,obstacles=[]){for(let i=0;i<seconds*100;i++)car=advanceCar(car,controls,.01,obstacles).car;return car;}
test('forward reverse and braking remain bounded',()=>{let c=drive(freshCar(),{up:true},2);assert(c.z<16);assert(c.speed>0&&c.speed<=19);c=drive(c,{brake:true},2);assert.equal(c.speed,0);c=drive(c,{down:true},1);assert(c.speed<0&&c.speed>=-7);});
test('low-speed steering completes a tight corner instead of a wide arc',()=>{const start={...freshCar(),speed:6};const c=drive(start,{up:true,left:true},1.3);assert(c.yaw-start.yaw>Math.PI/2);assert(Math.hypot(c.x-start.x,c.z-start.z)<15);assert(c.x<start.x-4);});
test('right steering turns the opposite way, and parked cars cannot spin',()=>{const s=freshCar();const c=drive({...s,speed:6},{up:true,right:true},1);assert(c.yaw<s.yaw-1);assert(c.x>s.x);assert.equal(drive(s,{left:true},1).yaw,s.yaw);});
test('steering returns smoothly to center after release',()=>{let c=drive({...freshCar(),speed:8},{left:true,up:true},.4);c=drive(c,{},.4);assert(Math.abs(c.steer)<.002);});
test('handbrake produces a tighter curve per metre while reducing speed',()=>{const s={...freshCar(),speed:14,steer:1};const a=drive(s,{left:true},.3),b=drive(s,{left:true,brake:true},.3);const normal=(a.yaw-s.yaw)/Math.hypot(a.x-s.x,a.z-s.z),braked=(b.yaw-s.yaw)/Math.hypot(b.x-s.x,b.z-s.z);assert(braked>normal*1.25);assert(b.speed<a.speed);});
test('collision stops high-speed motion and lets the driver reverse away',()=>{const s=freshCar(),wall={x:s.x,z:0,hx:5,hz:.2};let c=drive({...s,speed:19},{up:true},2,[wall]);assert(c.z>1.9&&c.z<3);assert.equal(c.speed,0);const stopped=c.z;c=drive(c,{down:true},1,[wall]);assert(c.z>stopped);});
test('all four outer edges contain the whole car',()=>{for(const [x,z,yaw] of [[0,WORLD_MIN+3,Math.PI],[0,WORLD_MAX-3,0],[WORLD_MIN+3,60,-Math.PI/2],[WORLD_MAX-3,60,Math.PI/2]]){const c=drive({x,z,yaw,speed:19},{up:true},1);assert(c.x>WORLD_MIN+1.8&&c.x<WORLD_MAX-1.8&&c.z>WORLD_MIN+1.8&&c.z<WORLD_MAX-1.8);assert.equal(c.speed,0);}});
test('driving can reach streets well beyond the original small neighbourhood',()=>{const c=drive(freshCar(),{up:true},15);assert(c.z<-220);assert(c.speed>0);});
