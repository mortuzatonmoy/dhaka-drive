import test from 'node:test';
import assert from 'node:assert/strict';
import {Look,swing,tiltCamera,clearView} from '../dist/look.js';
import {walkPlayer} from '../dist/physics.js';
const near=(a,b,e=1e-6)=>assert(Math.abs(a-b)<e,a+' vs '+b);
test('the mouse turns the view all the way round with no limit and right means right',()=>{const l=new Look();l.move(100,0);assert(l.yaw<0);let total=l.take();for(let n=0;n<40;n++){l.move(120,0);total+=l.take();}assert(total<-Math.PI*2);assert(Math.abs(l.yaw)<=Math.PI);l.move(0,99999);l.move(0,140);assert(l.pitch<=1.15);for(let n=0;n<40;n++)l.move(0,-140);near(l.pitch,-.8);});
test('a moving car brings the view back after a rest; a standing one leaves it alone',()=>{const l=new Look();l.move(140,60);const was=l.yaw;for(let n=0;n<300;n++)l.settle(1/60,0);near(l.yaw,was);l.move(1,0);for(let n=0;n<60;n++)l.settle(1/60,20);assert(Math.abs(l.yaw)>.3,'waits first');for(let n=0;n<400;n++)l.settle(1/60,20);near(l.yaw,0);near(l.pitch,0);});
test('walking follows the camera in every direction and keyboard-only play is unchanged',()=>{
 const l=new Look(),keys={up:false,down:false,left:false,right:false,run:false},c={...keys,left:true};assert.equal(l.steer(c,1,.1).controls,c);l.reset(.7);l.move(1,0);const h=l.heading;
 for(const [k,turn]of [['up',0],['down',Math.PI],['left',Math.PI/2],['right',-Math.PI/2]]){let p={x:0,z:0,yaw:3,speed:0};for(let n=0;n<240;n++){const go=l.steer({...keys,[k]:true},p.yaw,1/60);p=walkPlayer({...p,yaw:go.yaw},go.controls,1/60,[]);}const s=Math.sin(h+turn),z=Math.cos(h+turn);assert((p.x*s+p.z*z)/Math.hypot(p.x,p.z)>.97,k);}
 const still=l.steer(keys,2,.1);assert.equal(still.yaw,2);assert.equal(walkPlayer({x:0,z:0,yaw:2},still.controls,.1,[]).speed,0);
});
test('the camera orbits at a fixed distance, stays above the ground line and stops at walls',()=>{
 const p=swing({x:0,z:-10},{x:0,z:0},Math.PI/2);near(p.x,-10);near(p.z,0,1e-6);const cam={x:0,y:5,z:-10},pivot={x:0,y:1,z:0},r=Math.hypot(4,10);for(const a of [-.8,-.2,.5,1.15]){const c={...cam},lift=tiltCamera(c,pivot,a);near(Math.hypot(c.x,c.y-1,c.z),r);assert(c.y>.3);assert(a<-.5?lift>0:lift>=0);}
 assert.equal(clearView(cam,pivot,[]),1);const f=clearView(cam,pivot,[{x:0,z:-7,hx:4,hz:1}]);assert(f*10<5.6&&f>=.22);
});
