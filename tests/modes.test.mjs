import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../dist/vendor/three.module.js';
import {CIRCUITS,trialMission,survivalMission,survivalStars,recordTrial,recordSurvival,newRecords,readRecords,readSettings,newSettings,challengeHash,readChallenge,beats,timeText,festivalOn,festivalFor,Pace,TOP} from '../dist/modes.js';
import {STATIONS,trainAt,CYCLE,METRO_X,METRO_ROAD,metroParts,isStation} from '../dist/metro.js';
import {Pad,mergeControls} from '../dist/gamepad.js';
import {Scenery,festiveParts} from '../dist/scenery.js';
import {STORY,JOBS,PLACES,MissionRunner,makeJob} from '../dist/missions.js';
import {VEHICLES,newSave,readSave} from '../dist/rules.js';
import {CityWorld,makeBlock} from '../dist/city-world.js';
import {advanceCar,freshCar,pointBlocked,collisionImpulse} from '../dist/physics.js';
import {ROAD_CENTERS,blockIndex,visibleBlocks,seededRandom} from '../dist/city-layout.js';
globalThis.document={createElement(){return {width:0,height:0,getContext(){return {fillRect(){},strokeRect(){},fillText(){}};}};}};
const run=(mission,ctx)=>{const r=new MissionRunner();r.start(mission,ctx);return r;};

test('a time trial counts up, never times out, and reports the lap once',()=>{
 for(const c of CIRCUITS){assert(c.medals[0]<c.medals[1]&&c.medals[1]<c.medals[2]);assert(c.length/c.medals[0]<VEHICLES.gt.max*.85,'gold is possible in the first car');
  let p=c.start;for(const q of c.points){assert(p.x===q.x||p.z===q.z,'corners only at junctions');assert(ROAD_CENTERS.includes(q.x)&&ROAD_CENTERS.includes(q.z));p=q;}
  const ctx={...c.start,speed:0,kind:'gt',stars:0},r=run(trialMission(c),ctx);assert.equal(r.time,null);assert.equal(r.update(ctx,900).length,0);const laps=[];for(const q of c.points){Object.assign(ctx,q);laps.push(...r.update(ctx,.5));}assert.equal(laps.filter(e=>e.type==='lap').length,1);const lap=laps.find(e=>e.type==='lap');assert.equal(lap.circuit,c);assert(lap.time>900);assert.equal(laps.at(-1).type,'done');}
});
test('survival raises the stars step by step up to five',()=>{const ctx={x:0,z:0,speed:0,kind:'gt',stars:0},r=run(survivalMission(),ctx),seen=[];for(let n=0;n<4000;n++)for(const e of r.update(ctx,.05))seen.push(e.stars);assert.deepEqual(seen,[2,3,4,5]);assert.equal(survivalStars(0),2);assert(r.mission);});
test('records keep the best, pay each medal once, and survive hostile saves',()=>{
 const c=CIRCUITS[0],r=newRecords(),slow=recordTrial(r,c,c.medals[2]-1,'car');assert(slow.best&&slow.medal===2);const gold=recordTrial(r,c,c.medals[0]-1,'moto');assert(gold.medal===0&&gold.cash>slow.cash);const again=recordTrial(r,c,c.medals[0]-2,'gt');assert(again.best&&again.cash<slow.cash);assert(!recordTrial(r,c,300,'gt').best);assert.equal(r.trial.alley.kind,'gt');
 for(const t of [5,90,40,60,20,70])recordSurvival(r,t);assert.deepEqual(r.survival,[90,70,60,40,20]);assert.equal(r.survival.length,TOP);
 const save={...newSave(),records:r,settings:{quality:'low',festival:'eid',season:'spring',fps:true,blood:true}};assert.deepEqual(readSave(JSON.stringify(save)),save);
 assert.deepEqual(readRecords({trial:{alley:{time:'<b>'},x:{time:3},river:{time:50,kind:'__proto__'}},survival:[-1,'a',null,12]},VEHICLES),{trial:{river:{time:50,kind:'gt'}},survival:[12]});assert.deepEqual(readSettings({quality:'constructor',festival:5,fps:'yes'}),newSettings());assert.deepEqual(readSave('{"money":5}').records,newRecords());
});
test('challenge links carry a time there and back and reject anything else',()=>{
 for(const [id,t]of [['alley',41.23],['survival',75.67]]){const c=readChallenge(challengeHash(id,t));assert.equal(c.id,id);assert(Math.abs(c.time-t)<=.1);}
 for(const bad of ['','#vs=alley','#vs=nope.300','#vs=alley.0','#vs=alley.<b>','#vs=alley.9999999','x'])assert.equal(readChallenge(bad),null);
 const c=readChallenge('#vs=alley.400');assert(beats(c,'alley',39)&&!beats(c,'alley',41)&&!beats(c,'river',39)&&!beats(null,'alley',1));assert(beats(readChallenge('#vs=survival.400'),'survival',41));assert.equal(timeText(65.29),'১:০৫.২');
});
test('metro trains stay on the line, stop at every station and never jump',()=>{
 for(const n of [0,1]){let last=trainAt(0,n);const stops=new Set();for(let t=.1;t<CYCLE*1.5;t+=.1){const at=trainAt(t,n);assert(Math.abs(at.z-last.z)<4&&Math.abs(at.x-last.x)<.2,'jump at '+t);assert(at.z>=STATIONS[0].z-.01&&at.z<=STATIONS.at(-1).z+.01&&Math.abs(at.x-METRO_X)<=2.001);if(!at.moving)stops.add(STATIONS.findIndex(s=>Math.abs(s.z-at.z)<.1));last=at;}assert.equal(stops.size,5);}
 for(let t=0;t<CYCLE;t+=.5){const a=trainAt(t,0),b=trainAt(t,1);if(a.dir===b.dir&&a.moving&&b.moving)assert(Math.abs(a.z-b.z)>30||Math.abs(a.x-b.x)>3,'trains apart');}
});
test('metro columns leave every lane open and stations can be walked to',()=>{
 for(let j=0;j<39;j++){for(const o of metroParts(METRO_ROAD,j).obstacles)assert(Math.abs(o.x-METRO_X)-o.hx>9.75);for(const b of metroParts(METRO_ROAD,j).boxes)if(Math.abs(b.x-METRO_X)<8)assert(b.y-b.h/2>7.2,'clears the footbridges');}
 assert.equal(PLACES.filter(p=>p.id==='metro').length,5);for(const s of STATIONS){assert(isStation(METRO_ROAD,s.block));assert.equal(blockIndex(s.z),s.block);assert(!pointBlocked(s.x+5,s.z,makeBlock(METRO_ROAD,s.block).obstacles,.5));}
});
test('festival dressing fits its pools, stays out of the way of tall buses, and follows the calendar',()=>{
 for(const kind of ['boishakh','eid'])for(const at of [[0,0],[96,24],[-900,900]]){const total={boxes:0,discs:0,bulbs:0,moons:0};for(const b of visibleBlocks(...at)){const parts=festiveParts(kind,b.i,b.j);for(const k in total)total[k]+=parts[k].length;for(const p of [...parts.boxes,...parts.bulbs,...parts.moons])if(p.h<2)assert(p.y-p.h>4);}assert(total.boxes<=4200&&total.discs<=900&&total.bulbs<=4200&&total.moons<=260);assert(kind==='eid'?total.bulbs>0&&total.moons>0:total.discs>0);}
 assert.equal(festivalOn(new Date(2027,3,14)),'boishakh');assert.equal(festivalOn(new Date(2026,2,21)),'eid');assert.equal(festivalOn(new Date(2026,11,26)),null);assert.equal(festivalFor('none',new Date(2027,3,14)),null);assert.equal(festivalFor('eid'),'eid');
});
test('scenery fills every festival pool and keeps a fixed number of objects',()=>{
 const scene=new THREE.Scene(),city=new CityWorld(scene,freshCar(),true),s=new Scenery(scene,true),count=scene.children.length,focus={x:0,z:16};s.dress('eid');s.update(.1,focus,city,1);assert(s.banks.bulbs.count>0&&s.banks.moons.count>0);assert(s.boats.some(b=>b.visible));s.dress('boishakh');s.update(.1,focus,city);assert(s.banks.discs.count>0&&s.banks.bulbs.count===0);s.dress(null);s.update(.1,focus,city);assert.equal(s.banks.boxes.count,0);
 const edge=ROAD_CENTERS[0]+5;city.updateDistrict(edge,0);s.update(.1,{x:edge,z:0},city);assert(s.river.visible&&s.riverBoats.every(b=>Math.abs(b.position.z)<=151&&b.position.x<ROAD_CENTERS[0]-11));assert.equal(scene.children.length,count);
});
test('a gamepad steers smoothly, fires buttons once and gives way to the keyboard',()=>{
 const pad=new Pad(),make=(on={},axes=[0,0])=>[null,{connected:true,axes,buttons:Array.from({length:17},(_,i)=>({pressed:Boolean(on[i]),value:on[i]||0}))}];
 assert.equal(pad.read([]).drive,null);let r=pad.read(make({7:.8,3:1},[-.6,0]));assert(r.drive.up&&r.drive.left&&!r.drive.right&&r.drive.steer>.4&&r.drive.steer<.6);assert.deepEqual(r.actions,['interact']);assert.deepEqual(pad.read(make({7:.8,3:1})).actions,[]);assert.equal(pad.read(make({},[.1,.1])).drive.steer,-0);assert(pad.read(make({},[0,-1]),true).drive.up&&!pad.read(make({},[0,-1])).drive.up);
 const idle={up:false,down:false,left:false,right:false,brake:false,run:false,boost:false};r=pad.read(make({},[1,0]));assert.equal(mergeControls(idle,r.drive).steer,-1);const keyed=mergeControls({...idle,left:true},r.drive);assert(keyed.left&&!keyed.right&&keyed.steer===undefined);assert.equal(mergeControls(idle,null),idle);
 const turn=c=>{let v={...freshCar(),z:400,speed:12};for(let n=0;n<20;n++)v=advanceCar(v,{up:true,...c},.02,[],VEHICLES.gt).car;return v.yaw-Math.PI;};assert(turn({left:true,steer:.4})>0&&turn({left:true,steer:.4})<turn({left:true})*.6);
});
test('new vehicles behave: riders fall off motorcycles, and lent jobs ask for the right vehicle',()=>{
 assert(collisionImpulse(8,{x:0,z:-1},'moto',0).fallen&&!collisionImpulse(2,{x:0,z:-1},'moto',0).fallen);
 const w=new CityWorld(new THREE.Scene(),freshCar(),true);w.rng=seededRandom(4);for(const kind of ['moto','leguna','ambulance'])assert(w.actors.some(a=>a.kind===kind),kind);const m=w.actors.find(a=>a.kind==='moto');w.impact({...collisionImpulse(12,{x:0,z:1},'moto',Math.PI),normal:{x:0,z:1},obstacle:{actor:m}});for(let n=0;n<120;n++)w.update(1/60,{...freshCar(),x:m.pose.x+30,z:m.pose.z});assert(Math.abs(m.group.rotation.z)>1);assert(m.rider.group.getWorldPosition(new THREE.Vector3()).y<.6);
 for(const [type,kind]of [['leguna','leguna'],['patient','ambulance']]){assert.equal(JOBS[type].lend,kind);const job=makeJob(type,{x:0,z:0},seededRandom(3)),ctx={x:0,z:0,speed:0,kind,stars:0},r=run(job,ctx);let done=false;for(let n=0;n<4&&!done;n++){Object.assign(ctx,r.target);done=r.update(ctx,.1).some(e=>e.type==='done');}assert(done&&job.reward>=450);}
});
test('the second chapter parks its vehicles in reach and the frame watch only reacts to slow play',()=>{
 assert.equal(STORY.length,20);assert.equal(new Set(STORY.map(m=>m.id)).size,20);for(const m of STORY)for(const s of m.steps)if(s.type==='get'&&s.x!==undefined&&Math.abs(s.x)<1240)assert(!pointBlocked(s.x,s.z,makeBlock(blockIndex(s.x),blockIndex(s.z)).obstacles,2.4),m.id);
 const quick=new Pace(),slow=new Pace();let a=0,b=0;for(let n=0;n<600;n++){if(quick.frame(1/60))a++;if(slow.frame(1/20))b++;}assert.equal(a,0);assert(b>=1);assert(!slow.frame(5));
});
