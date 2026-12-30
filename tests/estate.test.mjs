import test from 'node:test';
import assert from 'node:assert/strict';
import {PLOTS,POOL,onPlot,plotGround} from '../dist/plots.js?v=dhaka-27';
import {makeVilla,villaFloor,storeyOf,FLIGHTS,STOREY} from '../dist/villa.js?v=dhaka-27';
import {inTheWay,ROOM_NAMES} from '../dist/interiors.js?v=dhaka-27';
import {makeBlock} from '../dist/city-world.js?v=dhaka-27';
import {pointBlocked} from '../dist/physics.js?v=dhaka-27';
const flood=(free,from,to,step=.25,span=60)=>{const seen=new Set(),q=[[0,0]],near=(a,b,t)=>Math.hypot(from.x+a*step-t.x,from.z+b*step-t.z)<.8,left=new Set(to);while(q.length&&left.size){const [a,b]=q.pop(),k=a+':'+b;if(seen.has(k)||Math.abs(a*step)>span||Math.abs(b*step)>span||!free(from.x+a*step,from.z+b*step))continue;seen.add(k);for(const t of left)if(near(a,b,t))left.delete(t);q.push([a+1,b],[a-1,b],[a,b+1],[a,b-1]);}return left;};
test('ten great houses, of two and three storeys, each with its own door, pool and car',()=>{
 assert.equal(PLOTS.length,10);assert.equal(new Set(PLOTS.map(p=>p.name)).size,10);assert.equal(new Set(PLOTS.map(p=>p.style)).size,3);
 for(const p of PLOTS){const b=makeBlock(p.i,p.j),door=b.doors.find(d=>d.title===p.name);assert.equal(door.room,p.floors>2?'villa3':'villa2');assert(ROOM_NAMES[door.room]);assert(b.obstacles.some(o=>o.kind==='water'&&Math.hypot(o.x-onPlot(p,0,POOL.z).x,o.z-onPlot(p,0,POOL.z).z)<.1));}
 for(const a of PLOTS)for(const b of PLOTS)if(a!==b)assert(Math.abs(a.x-b.x)>18||Math.abs(a.z-b.z)>18);
});
test('from the street one can walk through the gate to the door, the fountain, the pool and the summerhouse',()=>{
 for(const p of PLOTS){const b=makeBlock(p.i,p.j),free=(x,z)=>!pointBlocked(x,z,b.obstacles,.34),from=onPlot(p,0,p.front+.9),g=plotGround(p),want=[g.door,onPlot(p,-8.2,(p.front+6.6)/2+2.4),onPlot(p,0,POOL.z+2.9),onPlot(p,-6.5,POOL.z+2.6),onPlot(p,10.6,POOL.z+1)];assert(free(from.x,from.z),p.name);const missed=flood(free,from,want);assert.equal(missed.size,0,p.name+' '+JSON.stringify([...missed]));}
});
test('the car can leave its drive',()=>{for(const p of PLOTS){const b=makeBlock(p.i,p.j),s=plotGround(p).slot;for(let u=0;u<9;u+=.4){const q=onPlot(p,8,p.front-6.2+u);assert(!pointBlocked(q.x,q.z,b.obstacles,1.2),p.name+' '+u);}assert.equal(s.yaw,p.yaw);}});
test('every room on every floor of a mansion can be walked into, doors standing open',()=>{
 for(const kind of ['villa2','villa3'])for(let seed=900;seed<910;seed++){const r=makeVilla(kind,seed);assert.equal(r.floors,kind==='villa3'?3:2);for(let l=0;l<r.floors;l++){const list=inTheWay(r,l*STOREY).map(o=>({...o,x:o.x+9000})),free=(x,z)=>!pointBlocked(x,z,list,.3),from=l?{x:9000+(l===1?2.2:-2.2),z:l===1?3.7:-3.3}:{x:9000,z:r.entry.z};assert(free(from.x,from.z),kind+l);
   const rooms=[[-1,-1],[1,-1],[-1,1],[1,1]];for(const [a,c]of rooms){let ok=0;for(const [u,v]of [[4,4.6],[5,3],[6,2],[4.4,2]]){if(!flood(free,from,[{x:9000+a*u,z:c*v}],.2,20).size)ok++;}assert(ok,kind+' floor '+l+' room '+a+c);}}}
});
test('both flights climb a full storey without a jump',()=>{const r=makeVilla('villa3',4);for(const f of FLIGHTS){let y=f.from*STOREY;const x=(f.x0+f.x1)/2;for(let u=0;u<=1.0001;u+=.02){const h=villaFloor(r,x,f.z0+(f.z1-f.z0)*u,y);assert(Math.abs(h-y)<.2);y=h;}assert.equal(storeyOf(y),f.from+1);}});
