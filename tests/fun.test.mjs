import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../dist/vendor/three.module.js';
import {Stunts,boosted,isDrifting,nearMiss} from '../dist/stunts.js';
import {HIDDEN,KEEPSAKES,UPGRADES,MAX_LEVEL,newUpgrades,upgradeCost,tuned,dailyTasks,newDaily,trackDaily,readDaily,taskOf} from '../dist/extras.js';
import {Rivals,raceLine,lineAt,playerProgress,rivalKind} from '../dist/rivals.js';
import {PoliceForce,chaseSpeed} from '../dist/police.js';
import {VEHICLES,readSave,newSave,crashDamage} from '../dist/rules.js';
import {STORY,makeJob} from '../dist/missions.js';
import {makeBlock} from '../dist/city-world.js';
import {advanceCar,freshCar,pointBlocked} from '../dist/physics.js';
import {ROAD_CENTERS,blockIndex,seededRandom,roadIndex} from '../dist/city-layout.js';
const near=(x,z)=>{const out=[];for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)out.push(...makeBlock(blockIndex(x+a*48),blockIndex(z+b*48)).obstacles);return out;};
test('handbrake in a corner slides a car, straight braking still stops it, and heavy vehicles never slide',()=>{
 const run=(kind,keys,time=.8)=>{let c={...freshCar(),z:400,speed:18};for(let t=0;t<time;t+=.02)c=advanceCar(c,keys,.02,[],VEHICLES[kind]).car;return c;};
 const slide=run('gt',{left:true,brake:true,up:true});assert(isDrifting(slide));assert(slide.speed>12);assert(!isDrifting(run('gt',{brake:true})));assert(run('gt',{brake:true}).speed<2);assert(!isDrifting(run('bus',{left:true,brake:true})));
 let c=slide;for(let t=0;t<2;t+=.02)c=advanceCar(c,{up:true},.02,[],VEHICLES.gt).car;assert.equal(c.slip,0,'grip returns');
});
test('nitro lifts top speed, runs out, refills, and a bigger tank lasts longer',()=>{
 const last=tank=>{const s=new Stunts();s.nitro=1;let t=0;while(s.burn(.02,true,tank)&&t<60)t+=.02;return t;};assert(last(1)>2.5&&last(1)<5);assert(last(2.2)>last(1)*2);
 const s=new Stunts();s.nitro=0;assert(!s.burn(.02,true));for(let n=0;n<1000;n++)s.burn(.02,false);assert(s.nitro>.3);assert(boosted(VEHICLES.gt).max>VEHICLES.storm.max);
});
test('a combo grows with drifts and near misses, pays once, and is lost in a crash',()=>{
 const s=new Stunts();for(let n=0;n<50;n++)s.update(.03,true,18);s.update(.03,false);s.miss();s.miss();assert.equal(s.mult,3);const worth=s.worth;assert(worth>150);let paid=[];for(let n=0;n<300;n++)paid.push(...s.update(.03,false));assert.equal(paid.filter(e=>e.type==='bank').length,1);assert.equal(paid.find(e=>e.type==='bank').amount,worth);assert(!s.active);
 s.miss();assert(s.crash()>0);assert.equal(s.worth,0);for(let n=0;n<9000;n++)s.update(.03,true,30);assert(s.worth<=3000);
});
test('near misses need speed, a small gap and no overlap',()=>{
 const car={x:0,z:0,yaw:0,speed:22,hx:1.03,hz:2.15,spec:VEHICLES.gt},o={x:2.6,z:0,hx:.85,hz:1.8,velocity:{x:0,z:6}};assert(nearMiss(car,o));assert(!nearMiss({...car,speed:8},o));assert(!nearMiss(car,{...o,x:5}));assert(!nearMiss(car,{...o,x:1}));assert(!nearMiss(car,{...o,z:9}));
});
test('upgrades improve what they say and survive saving; hostile values are dropped',()=>{
 const full={engine:3,brake:3,body:3,nitro:3},t=tuned(VEHICLES.gt,full);assert(t.max>VEHICLES.gt.max&&t.accel>VEHICLES.gt.accel&&t.brake>VEHICLES.gt.brake&&t.tank>2);assert(crashDamage(15,t).vehicle<crashDamage(15,VEHICLES.gt).vehicle*.5);
 for(const s of Object.values(VEHICLES))if(s.price)for(let l=0;l<MAX_LEVEL;l++)assert(upgradeCost(s.price,l)>0);assert.equal(Object.keys(UPGRADES).length,4);
 const save={...newSave(),found:[3,7],daily:newDaily('2026-12-24')};save.owned[0].up={engine:2,brake:0,body:1,nitro:3};assert.deepEqual(readSave(JSON.stringify(save)),save);
 const bad=readSave(JSON.stringify({owned:[{kind:'gt',up:{engine:99,brake:'x'}}],found:[1,1,-4,900,'a'],daily:{day:'<b>',ids:['x']}}));assert.deepEqual(bad.owned[0].up,{...newUpgrades(),engine:3});assert.deepEqual(bad.found,[1]);assert.equal(bad.daily,null);
 const old=readSave(JSON.stringify({money:9000,story:4,visited:[1],owned:[{kind:'storm',hp:80}]}));assert.equal(old.money,9000);assert.equal(old.story,4);assert.deepEqual(old.found,[]);
});
test('thirty keepsakes are spread out and every one can be reached',()=>{
 assert.equal(HIDDEN.length,30);for(let k=0;k<KEEPSAKES.length;k++)assert.equal(HIDDEN.filter(h=>h.kind===k).length,5);
 for(const h of HIDDEN){if(h.sort==='bridge'){const b=makeBlock(roadIndex(h.x),blockIndex(h.z));assert(b.surfaces.some(s=>Math.abs(h.x-s.x)<=s.hx&&Math.abs(h.z-s.z)<=s.hz&&Math.abs(s.y-h.y)<.1));}else assert(!pointBlocked(h.x,h.z,near(h.x,h.z).filter(o=>o.kind!=='stairs'),.5),JSON.stringify(h));}
});
test('the daily challenge is stable for a date, varied, and pays each task once',()=>{
 assert.deepEqual(dailyTasks('2026-12-24').map(t=>t.id),dailyTasks('2026-12-24').map(t=>t.id));const seen=new Set();for(let d=1;d<=28;d++){const ids=dailyTasks('2027-02-'+String(d).padStart(2,'0')).map(t=>t.id);assert.equal(new Set(ids).size,3);ids.forEach(i=>seen.add(i));assert(!dailyTasks('2027-02-'+String(d).padStart(2,'0'),30).some(t=>t.id==='find'));}assert(seen.size>=7);
 const d=newDaily('2026-12-24');let won=0,all=0;for(const id of d.ids){const r=trackDaily(d,id,taskOf(id).goal);assert(r);won++;if(r.all)all++;assert.equal(trackDaily(d,id,5),null);}assert.equal(won,3);assert.equal(all,1);assert.deepEqual(readDaily(JSON.parse(JSON.stringify(d))),d);
});
test('rivals follow the streets, never enter buildings, and finish every kind of race',()=>{
 const rng=seededRandom(12),races=STORY.filter(m=>m.steps.some(s=>s.type==='race')).map(m=>{const i=m.steps.findIndex(s=>s.type==='race'),go=m.steps.slice(0,i).findLast(s=>s.type==='go');return [go,m.steps[i].points,'gt'];});
 for(const kind of ['gt','car','cng','bus','bike'])for(let n=0;n<4;n++){const f={x:ROAD_CENTERS[Math.floor(rng()*40)],z:ROAD_CENTERS[Math.floor(rng()*40)]};races.push([f,makeJob('race',f,rng).steps[0].points,kind]);}
 for(let n=0;n<8;n++){const f={x:ROAD_CENTERS[Math.floor(rng()*40)],z:ROAD_CENTERS[Math.floor(rng()*40)]};races.push([f,makeJob('rickshaw',f,rng).steps[0].points,'rickshaw']);}
 for(const [from,points,kind]of races){const r=new Rivals(new THREE.Scene());r.start(from,points,kind);assert.equal(r.list.length,3);let time=0;while(!r.list.every(q=>q.done)&&time<400){r.update(.05,r.list[1].s,[]);time+=.05;for(const q of r.list)if(!q.done)assert(ROAD_CENTERS.some(c=>Math.abs(q.x-c)<10)||ROAD_CENTERS.some(c=>Math.abs(q.z-c)<10),'on a road');}assert(time<400,kind);assert.equal(r.position(r.line.total),4);r.end();for(let n=0;n<200;n++)r.update(.05,0);assert.equal(r.list.length,0);}
 assert.equal(rivalKind('rickshaw',0),'rickshaw');assert.equal(rivalKind('police',1),'storm');
});
test('race progress grows along the line and corners stay smooth',()=>{
 const line=raceLine({x:0,z:0},[{x:96,z:0},{x:96,z:96}]);assert.equal(line.total,192);assert.equal(playerProgress(line,0,{x:30,z:0}),30);assert.equal(playerProgress(line,1,{x:96,z:50}),146);let last=lineAt(line,0,5.2);for(let s=.5;s<192;s+=.5){const at=lineAt(line,s,5.2);assert(Math.hypot(at.x-last.x,at.z-last.z)<1.4);last=at;}
});
test('roadblocks appear from three stars, always leave a gap, and RAB joins at five',()=>{
 assert(chaseSpeed(5,true)>VEHICLES.gt.max&&chaseSpeed(5,true)<boosted(VEHICLES.gt).max);
 const drive=(stars,seed)=>{const f=new PoliceForce(new THREE.Scene(),false,seededRandom(seed)),t={x:2,z:-800,yaw:0,speed:24,onFoot:false,reach:2.15};let blocks=0,rab=0;for(let n=0;n<30*60;n++){t.z+=24/30;if(t.z>850)t.z=-800;const o=f.update(1/30,t,stars,[]);if(o.block){blocks++;const c=f.blocks[0].z,boxes=f.obstacles().filter(b=>f.blocks.includes(b.actor));let gap=false;for(let x=-9.5;x<=9.5;x+=.25)if(!pointBlocked(x,c,boxes,1.3))gap=true;assert(gap,'a car fits through');assert(Math.abs(c-t.z)>90);}rab=Math.max(rab,f.units.filter(u=>u.rab).length);}f.clear();assert.equal(f.blocks.length,0);return {blocks,rab};};
 assert.equal(drive(2,1).blocks,0);const three=drive(3,2);assert(three.blocks>=2);assert.equal(three.rab,0);const five=drive(5,3);assert(five.blocks>=2);assert.equal(five.rab,2);
});
test('touching a rival never pins it: a tap from behind pushes, a side hit moves it over and it recovers',()=>{
 const r=new Rivals(new THREE.Scene());r.start({x:0,z:0},[{x:0,z:384}],'gt');for(let n=0;n<100;n++)r.update(.05,20,[]);const q=r.list[1],v=q.speed;r.shove(q,{x:-Math.sin(q.yaw),z:-Math.cos(q.yaw)},6);assert(q.speed>v);const home=q.side;r.shove(q,{x:-1,z:0},9);r.update(.05,20,[]);assert(q.side>home);for(let n=0;n<300;n++)r.update(.02,20,[]);assert(Math.abs(q.side-q.home)<.2);
});
