import test from 'node:test';
import assert from 'node:assert/strict';
import {freshCar,exitCar,leapOut,canEnterCar,walkPlayer,pointBlocked,carObstacle,advanceCar,collisionImpulse} from '../dist/physics.js';
import {WORLD_MIN,WORLD_MAX} from '../dist/city-layout.js';

test('exit works at every car angle and refuses a moving or completely blocked car',()=>{
 for(let yaw=0;yaw<Math.PI*2;yaw+=Math.PI/8){const car={...freshCar(),yaw},walker=exitCar(car);assert(walker);assert(!pointBlocked(walker.x,walker.z,[carObstacle(car)]));assert(canEnterCar(walker,car));}
 assert.equal(exitCar({...freshCar(),speed:4}),null);
 const car=freshCar();assert.equal(exitCar(car,[{x:car.x,z:car.z,hx:5,hz:5}]),null);
 const left=exitCar(car);const right=exitCar(car,[{x:left.x,z:left.z,hx:.5,hz:2}]);assert(right&&Math.sign(right.x-car.x)!==Math.sign(left.x-car.x));
});
test('walking and sprinting move the avatar without moving the parked car',()=>{
 const car=freshCar(),saved={...car};let p=exitCar(car);const start={...p};
 for(let n=0;n<60;n++)p=walkPlayer(p,{up:true},1/60,[carObstacle(car)]);
 assert(Math.hypot(p.x-start.x,p.z-start.z)>2.1);assert.deepEqual(car,saved);
 const run=walkPlayer(start,{up:true,run:true},.1),walk=walkPlayer(start,{up:true},.1);assert(Math.hypot(run.x-start.x,run.z-start.z)>Math.hypot(walk.x-start.x,walk.z-start.z)*1.8);
 assert(!canEnterCar({...p,z:p.z-12},car));assert(!canEnterCar({...start,y:6.2},car));
});
test('walking stops at solid walls, ponds and world edges and slides along an obstacle',()=>{
 const wall={x:0,z:2,hx:4,hz:.2};let p={x:0,z:0,yaw:0,speed:0};for(let n=0;n<100;n++)p=walkPlayer(p,{up:true,run:true},.05,[wall]);assert(p.z<1.5);
 const pond={x:0,z:5,hx:3,hz:3,kind:'water'};p={x:0,z:0,yaw:0,speed:0};for(let n=0;n<100;n++)p=walkPlayer(p,{up:true},.05,[pond]);assert(p.z<1.7);
 for(const sign of [-1,1]){p={x:0,z:sign>0?WORLD_MAX-.5:WORLD_MIN+.5,yaw:sign>0?0:Math.PI,speed:0};for(let n=0;n<30;n++)p=walkPlayer(p,{up:true,run:true},.05);assert(p.z>=WORLD_MIN+.34&&p.z<=WORLD_MAX-.34);}
});
test('impact uses closing speed and mass; rear-end bumps are gentler than head-on collisions',()=>{
 const headOn=collisionImpulse(10,{x:0,z:-1},'car',0,{x:0,z:-5});const sameDirection=collisionImpulse(10,{x:0,z:-1},'car',0,{x:0,z:5});assert.equal(headOn.speed,15);assert.equal(sameDirection.speed,5);assert(headOn.impulse>sameDirection.impulse);
 assert(!collisionImpulse(2,{x:0,z:-1},'bike',0).broken);assert(collisionImpulse(8,{x:0,z:-1},'bike',0).broken);
 assert.equal(collisionImpulse(-5,{x:0,z:-1},'car',0).impulse,0);
});
test('car collision substeps report a single dynamic impact and allow reversing away',()=>{
 const actor={},obstacle={x:0,z:3.1,hx:.5,hz:.5,kind:'bike',actor,velocity:{x:0,z:0}};
 const result=advanceCar({x:0,z:0,yaw:0,speed:19,steer:0},{up:true},.1,[obstacle]);assert(result.hit);assert.equal(result.contacts.length,1);assert(result.contacts[0].broken);assert(result.car.speed>0&&result.car.speed<19);
 const away=advanceCar({...result.car,speed:-4},{down:true},.1,[obstacle]);assert(away.car.z<result.car.z);
});

test('the player can get out at any speed, tumbling with the car when it is fast',()=>{for(const speed of [0,3,-4,12,30,53])for(let yaw=0;yaw<6.3;yaw+=.7){const car={...freshCar(),yaw,speed},r=leapOut(car);assert(r?.p&&!pointBlocked(r.p.x,r.p.z,[carObstacle(car)]));if(Math.abs(speed)<=5){assert.equal(r.roll,null);assert.equal(r.harm,0);}else{assert(r.roll.x*Math.sin(yaw)+r.roll.z*Math.cos(yaw)>3);assert(r.harm<=34);}}assert(leapOut({...freshCar(),speed:53}).harm>leapOut({...freshCar(),speed:12}).harm);const c=freshCar(),wide=[-1,1].map(s=>({x:c.x+s*2.2*Math.cos(c.yaw),z:c.z-s*2.2*Math.sin(c.yaw),hx:Math.abs(Math.cos(c.yaw))>.7?1:4,hz:Math.abs(Math.cos(c.yaw))>.7?4:1}));assert(leapOut({...c,speed:20},wide));});
