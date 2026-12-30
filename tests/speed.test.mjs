import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {posix} from 'node:path';
import {Pace,recallLevel,festivalOn} from '../dist/modes.js?v=dhaka-28';
import {advanceCar,freshCar} from '../dist/physics.js?v=dhaka-28';
test('the page asks for every module of the game at once, and for nothing else',()=>{
 const seen=new Set(),walk=(f,tag)=>{const key=f+(tag||'');if(seen.has(key))return;seen.add(key);for(const m of readFileSync(f,'utf8').matchAll(/(?:^|\n|;)\s*(?:import|export)\b[^'"();]*?from\s*'(\.[^'?]+)(\?[^']*)?'/g))walk(posix.join(posix.dirname(f),m[1]),m[2]);};
 for(const [page,base]of [['index.html',''],['dist/index.html','dist/']]){seen.clear();const html=readFileSync(page,'utf8'),tag=html.match(/game\.js(\?v=[^"]+)/)[1];walk('dist/game.js',tag);const asked=[...html.matchAll(/modulepreload" href="\.\/([^"?]+)(\?[^"]*)?"/g)].map(m=>base+m[1]+(m[2]||''));assert.deepEqual(asked.sort(),[...seen].sort());for(const a of asked)assert(existsSync(a.split('?')[0]));}
});
test('one hiccup does not lower the graphics, steady slowness does, and it is remembered for a week',()=>{
 const p=new Pace(45);let low=0;for(let n=0;n<700;n++)if(p.frame(n%60===0?.3:1/60))low++;assert.equal(low,0);for(let n=0;n<400;n++)if(p.frame(1/36))low++;assert(low>=1);
 const at=1e12;assert.equal(recallLevel(JSON.stringify({level:1,at}),at+1000),1);assert.equal(recallLevel(JSON.stringify({level:1,at}),at+8*864e5),null);for(const bad of [null,'x','{}','{"level":2,"at":1}','{"level":-1,"at":1}'])assert.equal(recallLevel(bad,2),null);
});
test('things far from the car cost nothing but near ones still stop it',()=>{const wall={x:0,z:30,hx:5,hz:.5,kind:'wall'},far=Array.from({length:500},(_,n)=>({x:200+n,z:0,hx:1,hz:1,kind:'wall'}));let a={...freshCar(),x:0,z:16,yaw:0,speed:18},b={...a},hits=0;for(let n=0;n<60;n++){const p=advanceCar(a,{up:true},1/30,[wall]),q=advanceCar(b,{up:true},1/30,[...far,wall]);a=p.car;b=q.car;if(q.hit)hits++;assert.deepEqual(a,b);}assert(hits>0);assert(b.z<30);});
test('the feast of the day is read once a day',()=>{const d=new Date(2027,3,14);assert.equal(festivalOn(d),'boishakh');const t=performance.now();for(let n=0;n<20000;n++)festivalOn(d);assert(performance.now()-t<900);assert.equal(festivalOn(new Date(2027,7,1)),null);});
