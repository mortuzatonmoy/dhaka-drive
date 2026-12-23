import * as THREE from './vendor/three.module.js';
import {ROAD_CENTERS,ROAD_SPACING,ROAD_WIDTH,WORLD_MIN,WORLD_MAX,CITY_SPAN,visibleBlocks,blockIndex,seededRandom,makeActorPlan,actorPose,advanceActor} from './city-layout.js';
import {personModel,bicycleModel,rickshawModel,cngModel} from './models.js';
const cube=new THREE.BoxGeometry(1,1,1),cylinder=new THREE.CylinderGeometry(1,1,1,8),leaf=new THREE.IcosahedronGeometry(1,1),plane=new THREE.PlaneGeometry(1,1);
const colored=new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.9});
const transform=new THREE.Object3D(),colorCache=new Map();
const color=c=>{if(!colorCache.has(c))colorCache.set(c,new THREE.Color(c));return colorCache.get(c);};
const shopNames=['মদিনা স্টোর','ভাই ভাই হোটেল','ঢাকা ফার্মেসি','নতুন আলো টেইলার্স','বিসমিল্লাহ বেকারি','রহিম সাইকেল গ্যারেজ','বনলতা বইঘর','মায়ের দোয়া স্টোর','ঢাকা ইলেকট্রিক','আলিফ টেলিকম','রঙধনু কাপড়ঘর','নূর মিষ্টান্ন','মামার চায়ের দোকান','ঢাকা সাইকেল হাউস','তাজা সবজির বাজার','পুরান ঢাকা স্কুল'];
const wallColors=['#d7bea0','#b2c4b2','#c8a08b','#c6c2b1','#98b9bb','#c3ad93','#aab1bc','#dec8a6'];
function signMaterial(text,i){const c=document.createElement('canvas');c.width=512;c.height=128;const ctx=c.getContext('2d');ctx.fillStyle=['#22675d','#aa483a','#345f79','#99773b'][i%4];ctx.fillRect(0,0,512,128);ctx.strokeStyle='#f1d79b';ctx.lineWidth=3;ctx.strokeRect(7,7,498,114);ctx.fillStyle='#fff4ca';ctx.font='bold 44px "Nirmala UI", sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,256,65,480);const texture=new THREE.CanvasTexture(c);texture.colorSpace=THREE.SRGBColorSpace;return new THREE.MeshStandardMaterial({map:texture,roughness:1});}
function bank(scene,geometry,capacity,material=colored,shadow=true){const m=new THREE.InstancedMesh(geometry,material,capacity);m.count=0;m.castShadow=shadow;m.receiveShadow=true;m.frustumCulled=false;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);scene.add(m);return m;}
function fill(mesh,items){if(items.length>mesh.instanceMatrix.count)throw Error('City instance capacity exceeded');mesh.count=items.length;for(let i=0;i<items.length;i++){const p=items[i];transform.position.set(p.x,p.y,p.z);transform.rotation.set(p.rx||0,p.ry||0,p.rz||0);transform.scale.set(p.w,p.h,p.d);transform.updateMatrix();mesh.setMatrixAt(i,transform.matrix);if(p.c)mesh.setColorAt(i,color(p.c));}mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;}
function makeBlock(i,j){const rng=seededRandom((i+31)*8191+(j+17)*131),r=(a,b)=>a+rng()*(b-a),x0=ROAD_CENTERS[i],z0=ROAD_CENTERS[j],cx=x0+16,cz=z0+16;const block={cubes:[],cylinders:[],leaves:[],signs:[],obstacles:[]};
 const add=(w,h,d,x,y,z,c,ry=0)=>block.cubes.push({w,h,d,x,y,z,c,ry});
 add(20,.22,20,cx,.11,cz,'#bab3a1');
 for(const side of [-1,1]){add(.25,.25,20,cx+side*9.9,.16,cz,'#d8c590');add(20,.25,.25,cx,.16,cz+side*9.9,'#d8c590');}
 for(let k=9;k<29;k+=7){add(.12,.02,2.5,x0,.075,z0+k,'#d8d0ad');add(2.5,.02,.12,x0+k,.075,z0,'#d8d0ad');}
 if((i+j)%3===0)for(let k=-3;k<=3;k++)add(.55,.02,1.8,x0+k,.08,z0+7.4,'#dfdac2');
 function house(x,z,yaw,n){const width=r(7.5,8.2),depth=7.4,floors=Math.floor(r(2,6)),height=floors*3.1+.6,body=wallColors[Math.floor(r(0,wallColors.length))];const sin=Math.sin(yaw),cos=Math.cos(yaw);
   const b=(w,h,d,lx,y,lz,c)=>add(w,h,d,x+lx*cos+lz*sin,y,z-lx*sin+lz*cos,c,yaw);
   b(width,height,depth,0,height/2+.25,0,body);b(width+.25,.2,depth+.25,0,height+.4,0,'#cfc7b0');
   b(width,.45,.15,0,height+.7,depth/2,'#b5ad96');b(width,.45,.15,0,height+.7,-depth/2,'#b5ad96');
   b(.15,.45,depth,-width/2,height+.7,0,'#b5ad96');b(.15,.45,depth,width/2,height+.7,0,'#b5ad96');
   block.cylinders.push({w:.65,h:1.2,d:.65,x:x-1.4,y:height+1,z,c:'#45514c'});
   for(let f=1;f<floors;f++){const yy=f*3.1+1.6;b(width+.1,.14,depth+.1,0,f*3.1+.4,0,'#b2aa99');for(const lx of [-2.5,0,2.5]){b(1.18,1.5,.06,lx,yy,depth/2+.05,'#ded3ba');b(.98,1.3,.07,lx,yy,depth/2+.1,'#3e6266');b(.06,1.3,.07,lx,yy,depth/2+.15,'#b6bdab');b(1.55,.12,.7,lx,yy-.86,depth/2+.3,'#d2c7ae');b(1.5,.06,.06,lx,yy-.16,depth/2+.62,'#60736d');for(const offset of [-.6,0,.6])b(.045,.67,.04,lx+offset,yy-.5,depth/2+.62,'#60736d');}for(const side of [-1,1])for(const lz of [-2,1.6])b(.08,1.4,1.1,side*(width/2+.05),yy,lz,'#49666a');}
   b(width-.5,2.15,.12,0,1.32,depth/2+.05,'#697e74');for(let k=0;k<6;k++)b(width-.6,.04,.05,0,.55+k*.28,depth/2+.15,'#96a091');
   const signId=(i*3+j*7+n*5)%16;block.signs.push({type:signId,w:width-.2,h:1.35,d:1,x:x+(depth/2+.18)*sin,y:2.95,z:z+(depth/2+.18)*cos,ry:yaw});
   b(width+.2,.12,1.3,0,2.17,depth/2+.5,signId%2?'#bc7253':'#4f8a76');for(let k=-3;k<=3;k++)b(.23,.05,1.3,k,2.25,depth/2+.5,'#d7c494');
   const rotated=Math.abs(sin)>.5;block.obstacles.push({x,z,hx:(rotated?depth:width)/2+.05,hz:(rotated?width:depth)/2+.05});
 }
 house(cx-5,cz-5,Math.PI,0);house(cx+5,cz-5,Math.PI/2,1);house(cx-5,cz+5,-Math.PI/2,2);house(cx+5,cz+5,0,3);
 // Utility poles and cables, shared instanced geometry rather than separate draw calls.
 block.cylinders.push({w:.1,h:7.3,d:.1,x:x0+6.8,y:3.65,z:z0+8,c:'#8e8f7e'});
 add(1.8,.12,.12,x0+6.8,6.8,z0+8,'#65766f');
 for(const off of [-.45,.45])add(.025,.025,32,x0+6.8+off,6.6,z0+24,'#3f524d');
 if(rng()<.45){const tx=cx+(rng()<.5?-9:9),tz=cz;block.cylinders.push({w:.15,h:3,d:.15,x:tx,y:1.5,z:tz,c:'#756950'});block.leaves.push({w:1.35,h:1.8,d:1.35,x:tx,y:3.8,z:tz,c:'#7b9967'});}
 return block;
}
export class CityWorld{
 constructor(scene,car,compact=false){this.scene=scene;this.chunks=new Map();this.key='';this.obstacles=[];this.actors=[];this.dynamic=[];this.rng=Math.random;this.stats={blocks:0,people:0,rickshaws:0,bikes:0};
   this.cubes=bank(scene,cube,48000);this.cylinders=bank(scene,cylinder,1200);this.leaves=bank(scene,leaf,400);this.signBanks=shopNames.map((name,i)=>bank(scene,plane,240,signMaterial(name,i),false));
   const roads=bank(scene,cube,85,new THREE.MeshStandardMaterial({color:'#5f6a64',roughness:1}),false),items=[];const mid=(WORLD_MIN+WORLD_MAX)/2;
   for(const v of ROAD_CENTERS){items.push({w:ROAD_WIDTH,h:.08,d:CITY_SPAN,x:v,y:.01,z:mid});items.push({w:CITY_SPAN,h:.09,d:ROAD_WIDTH,x:mid,y:.02,z:v});}fill(roads,items);
   const ground=new THREE.Mesh(new THREE.PlaneGeometry(CITY_SPAN+150,CITY_SPAN+150),new THREE.MeshStandardMaterial({color:'#9b9f81',roughness:1}));ground.rotation.x=-Math.PI/2;ground.position.set(mid,-.08,mid);ground.receiveShadow=true;scene.add(ground);
   const wall=bank(scene,cube,4);fill(wall,[{w:.4,h:1.2,d:CITY_SPAN,x:WORLD_MIN,y:.6,z:mid,c:'#a3a28a'},{w:.4,h:1.2,d:CITY_SPAN,x:WORLD_MAX,y:.6,z:mid,c:'#a3a28a'},{w:CITY_SPAN,h:1.2,d:.4,x:mid,y:.6,z:WORLD_MIN,c:'#a3a28a'},{w:CITY_SPAN,h:1.2,d:.4,x:mid,y:.6,z:WORLD_MAX,c:'#a3a28a'}]);
   const counts=compact?{person:24,rickshaw:12,bike:12,cng:4}:{person:36,rickshaw:18,bike:18,cng:6};
   const shirts=['#bd684f','#5d8e9b','#d0be81','#98749e','#579782','#d7d0bc'];
   for(const [kind,count]of Object.entries(counts))for(let n=0;n<count;n++){const model=kind==='person'?personModel(shirts[n%6]):kind==='bike'?bicycleModel(shirts[n%6]):kind==='rickshaw'?rickshawModel(['#43957c','#528ca2','#a05d78'][n%3]):cngModel();const actor={...model,kind,phase:this.rng()*6,plan:null,pose:null};this.spawn(actor,car,false);actor.group.visible=false;scene.add(actor.group);this.actors.push(actor);}
   // A small randomised group on the starting street makes the additions visible immediately.
   for(const [kind,along,sign]of [['person',6,-1],['person',24,1],['rickshaw',-12,-1],['bike',0,1]]){const a=this.actors.find(a=>a.kind===kind&&!a.startPlaced);a.startPlaced=true;Object.assign(a.plan,{axis:'z',road:20,along:along+this.rng()*5,sign});a.pose=actorPose(a.plan);}
   this.actorBatches=[];const grouped=new Map();for(const a of this.actors){a.group.traverse(m=>{if(!m.isMesh)return;const key=m.geometry.type+JSON.stringify(m.geometry.parameters);if(!grouped.has(key))grouped.set(key,{geometry:m.geometry,parts:[]});grouped.get(key).parts.push(m);});}
   for(const {geometry,parts}of grouped.values()){const mesh=bank(scene,geometry,parts.length);mesh.count=parts.length;parts.forEach((p,i)=>mesh.setColorAt(i,p.material.color));mesh.instanceColor.needsUpdate=true;this.actorBatches.push({mesh,parts});}
   this.updateDistrict(car.x,car.z);this.update(0,car);
 }
 spawn(actor,car,far){for(let n=0;n<30;n++){const plan=makeActorPlan(actor.kind,car,this.rng,far),pose=actorPose(plan);if(Math.hypot(pose.x-car.x,pose.z-car.z)<9)continue;if(this.actors.some(a=>a!==actor&&a.pose&&Math.hypot(a.pose.x-pose.x,a.pose.z-pose.z)<3))continue;actor.plan=plan;actor.pose=pose;return;}actor.plan=makeActorPlan(actor.kind,car,this.rng,true);actor.pose=actorPose(actor.plan);}
 updateDistrict(x,z){const key=blockIndex(x)+':'+blockIndex(z);if(key===this.key)return false;this.key=key;const visible=visibleBlocks(x,z),keep=new Set(visible.map(b=>b.key));for(const k of this.chunks.keys())if(!keep.has(k))this.chunks.delete(k);for(const b of visible)if(!this.chunks.has(b.key))this.chunks.set(b.key,makeBlock(b.i,b.j));const cubes=[],cylinders=[],leaves=[],signs=shopNames.map(()=>[]);this.obstacles.length=0;for(const b of this.chunks.values()){cubes.push(...b.cubes);cylinders.push(...b.cylinders);leaves.push(...b.leaves);for(const s of b.signs)signs[s.type].push(s);this.obstacles.push(...b.obstacles);}fill(this.cubes,cubes);fill(this.cylinders,cylinders);fill(this.leaves,leaves);this.signBanks.forEach((m,i)=>fill(m,signs[i]));this.stats.blocks=visible.length;return true;}
 update(dt,car){this.updateDistrict(car.x,car.z);this.dynamic.length=0;for(const actor of this.actors){if(Math.hypot(actor.pose.x-car.x,actor.pose.z-car.z)>115)this.spawn(actor,car,true);const p=actor.pose,dx=car.x-p.x,dz=car.z-p.z,sin=Math.sin(p.yaw),cos=Math.cos(p.yaw),ahead=dx*sin+dz*cos,lateral=Math.abs(dx*cos-dz*sin);let blocked=ahead>0&&ahead<(actor.kind==='person'?2:5)&&lateral<1.9;const vx=Math.sin(car.yaw)*car.speed,vz=Math.cos(car.yaw)*car.speed;if(Math.hypot(car.x+vx*.6-p.x,car.z+vz*.6-p.z)<3.4&&Math.abs(car.speed)>1)blocked=true;if(actor.kind!=='person')for(const other of this.actors){if(other===actor)continue;const ox=other.pose.x-p.x,oz=other.pose.z-p.z,d=ox*sin+oz*cos;if(d>0&&d<3.4&&Math.abs(ox*cos-oz*sin)<.75){blocked=true;break;}}
     const travel=blocked?0:dt;actor.pose=advanceActor(actor.plan,travel);actor.phase+=travel*actor.plan.speed*2.5;const pose=actor.pose;actor.group.position.set(pose.x,0,pose.z);actor.group.rotation.y=pose.yaw;actor.wheels?.forEach(w=>w.rotation.x+=travel*actor.plan.speed/.43);if(actor.kind==='person'){actor.legs.forEach((l,i)=>l.rotation.x=Math.sin(actor.phase+i*Math.PI)*.42);actor.arms.forEach((a,i)=>a.rotation.x=-Math.sin(actor.phase+i*Math.PI)*.3);actor.body.position.y=Math.abs(Math.sin(actor.phase))*.025;}if(actor.rider){actor.rider.legs.forEach((l,i)=>l.rotation.x=-.75+Math.sin(actor.phase+i*Math.PI)*.3);}actor.group.updateMatrixWorld(true);this.dynamic.push({x:pose.x,z:pose.z,hx:actor.kind==='person'?.24:actor.plan.axis==='x'?1.25:actor.kind==='bike'?.45:.8,hz:actor.kind==='person'?.24:actor.plan.axis==='z'?1.25:actor.kind==='bike'?.45:.8,kind:actor.kind});}
   for(const {mesh,parts}of this.actorBatches){parts.forEach((p,i)=>mesh.setMatrixAt(i,p.matrixWorld));mesh.instanceMatrix.needsUpdate=true;}
   this.stats.people=this.actors.filter(a=>a.kind==='person').length;this.stats.rickshaws=this.actors.filter(a=>a.kind==='rickshaw').length;this.stats.bikes=this.actors.filter(a=>a.kind==='bike').length;
 }
 resetPopulation(car){for(const a of this.actors)this.spawn(a,car,false);this.update(0,car);}
}
