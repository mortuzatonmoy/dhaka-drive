import * as THREE from './vendor/three.module.js';
import {ROAD_CENTERS,ROAD_SPACING,ROAD_WIDTH,WORLD_MIN,WORLD_MAX,CITY_SPAN,visibleBlocks,blockIndex,seededRandom,makeActorPlan,actorPose,advanceActor,districtType} from './city-layout.js?v=streetlife-2';
import {pointBlocked} from './physics.js?v=streetlife-2';
import {personModel,bicycleModel,rickshawModel,cngModel,carModel} from './models.js?v=streetlife-2';
const cube=new THREE.BoxGeometry(1,1,1),cylinder=new THREE.CylinderGeometry(1,1,1,8),leaf=new THREE.IcosahedronGeometry(1,1),plane=new THREE.PlaneGeometry(1,1);
const colored=new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.9});
const transform=new THREE.Object3D(),colorCache=new Map();
const color=c=>{if(!colorCache.has(c))colorCache.set(c,new THREE.Color(c));return colorCache.get(c);};
const shopNames=['মদিনা স্টোর','ভাই ভাই হোটেল','ঢাকা ফার্মেসি','নতুন আলো টেইলার্স','বিসমিল্লাহ বেকারি','রহিম সাইকেল গ্যারেজ','বনলতা বইঘর','মায়ের দোয়া স্টোর','ঢাকা ইলেকট্রিক','আলিফ টেলিকম','রঙধনু কাপড়ঘর','নূর মিষ্টান্ন','মামার চায়ের দোকান','ঢাকা সাইকেল হাউস','তাজা সবজির বাজার','পুরান ঢাকা স্কুল'];
const wallColors=['#d7bea0','#b2c4b2','#c8a08b','#c6c2b1','#98b9bb','#c3ad93','#aab1bc','#dec8a6'];
function signMaterial(text,i){const c=document.createElement('canvas');c.width=512;c.height=128;const ctx=c.getContext('2d');ctx.fillStyle=['#22675d','#aa483a','#345f79','#99773b'][i%4];ctx.fillRect(0,0,512,128);ctx.strokeStyle='#f1d79b';ctx.lineWidth=3;ctx.strokeRect(7,7,498,114);ctx.fillStyle='#fff4ca';ctx.font='bold 44px "Nirmala UI", sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,256,65,480);const texture=new THREE.CanvasTexture(c);texture.colorSpace=THREE.SRGBColorSpace;return new THREE.MeshStandardMaterial({map:texture,roughness:1});}
function bank(scene,geometry,capacity,material=colored,shadow=true){const m=new THREE.InstancedMesh(geometry,material,capacity);m.count=0;m.castShadow=shadow;m.receiveShadow=true;m.frustumCulled=false;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);scene.add(m);return m;}
function fill(mesh,items){if(items.length>mesh.instanceMatrix.count)throw Error('City instance capacity exceeded');mesh.count=items.length;for(let i=0;i<items.length;i++){const p=items[i];transform.position.set(p.x,p.y,p.z);transform.rotation.set(p.rx||0,p.ry||0,p.rz||0);transform.scale.set(p.w,p.h,p.d);transform.updateMatrix();mesh.setMatrixAt(i,transform.matrix);if(p.c)mesh.setColorAt(i,color(p.c));}mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;}
export function makeBlock(i,j){
 const rng=seededRandom((i+31)*8191+(j+17)*131),r=(a,b)=>a+rng()*(b-a),x0=ROAD_CENTERS[i],z0=ROAD_CENTERS[j],cx=x0+ROAD_SPACING/2,cz=z0+ROAD_SPACING/2;
 const block={i,j,type:districtType(i,j),cubes:[],cylinders:[],leaves:[],signs:[],obstacles:[],surfaces:[],bridges:0};
 const add=(w,h,d,x,y,z,c,ry=0)=>block.cubes.push({w,h,d,x,y,z,c,ry});
 const size=ROAD_SPACING-ROAD_WIDTH;
 add(size,.22,size,cx,.11,cz,'#bab3a1');
 for(const side of [-1,1]){add(.25,.25,size,cx+side*(size/2-.1),.16,cz,'#ded1aa');add(size,.25,.25,cx,.16,cz+side*(size/2-.1),'#ded1aa');}
 // Two lanes in each direction. Double yellow centre line, white lane dividers.
 for(const off of [-.16,.16]){add(.1,.025,25,x0+off,.08,cz,'#e7c264');add(25,.025,.1,cx,.08,z0+off,'#e7c264');}
 for(let k=14;k<36;k+=6)for(const off of [-5.5,5.5]){add(.12,.025,3,x0+off,.08,z0+k,'#eee9cf');add(3,.025,.12,x0+k,.08,z0+off,'#eee9cf');}
 if((i+j)%3===0)for(let k=-9;k<=9;k+=1.35){add(.7,.025,1.6,x0+k,.09,z0+12,'#f2e9cd');add(1.6,.025,.7,x0+12,.09,z0+k,'#f2e9cd');}
 const tree=(x,z,scale=1)=>{block.cylinders.push({w:.19,h:3*scale,d:.19,x,y:1.5*scale,z,c:'#716149'});block.leaves.push({w:1.9*scale,h:2.4*scale,d:1.9*scale,x,y:4*scale,z,c:rng()<.5?'#648b57':'#829d5e'});block.obstacles.push({x,z,hx:.22,hz:.22,kind:'tree'});};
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

 if(block.type==='buildings'){
  house(cx-6,cz-6,Math.PI,0);house(cx+6,cz-6,Math.PI/2,1);house(cx-6,cz+6,-Math.PI/2,2);house(cx+6,cz+6,0,3);
  if(rng()<.5)tree(cx,cz, .75);
 }else{
  add(23,.12,23,cx,.27,cz,block.type==='field'?'#80a259':'#8ca66d');
  if(block.type==='park'){
   add(2.2,.03,23,cx,.35,cz,'#d1bc92');add(23,.03,2.2,cx,.35,cz,'#d1bc92');
   for(const dx of [-7.5,7.5])for(const dz of [-7.5,0,7.5])tree(cx+dx,cz+dz,r(.8,1.2));
   for(const dx of [-3.5,3.5])for(const dz of [-6,6]){add(2,.16,.65,cx+dx,.68,cz+dz,'#846b48');add(2,.55,.12,cx+dx,1.03,cz+dz-.3,'#846b48');for(const s of [-.7,.7])add(.12,.5,.5,cx+dx+s,.43,cz+dz,'#4f6155');}
   // Flower beds and a small paved square.
   for(let n=0;n<16;n++)add(.35,.18,.35,cx-5+n*.65,.42,cz+9,n%2?'#d39285':'#e6c676');
  }else if(block.type==='pond'){
   add(17,.11,17,cx,.36,cz,'#4c9eae');
   for(const s of [-1,1]){add(18,.22,.55,cx,.46,cz+s*8.7,'#d1c4a2');add(.55,.22,18,cx+s*8.7,.46,cz,'#d1c4a2');}
   for(let n=0;n<8;n++)add(r(1,3),.015,.065,cx+r(-6,6),.422,cz+r(-7,7),'#9bc9bc');
   for(const dx of [-10,10])for(const dz of [-9,9])tree(cx+dx,cz+dz,.8);
   block.obstacles.push({x:cx,z:cz,hx:8.8,hz:8.8,kind:'water'});
   add(3,.14,5,cx,.53,cz+9.5,'#9f8a63');
  }else{
   // An open football field with touchlines, centre circle and goals.
   for(const s of [-1,1]){add(.1,.02,17,cx+s*8,.34,cz,'#e8e6bb');add(16,.02,.1,cx,.34,cz+s*8.5,'#e8e6bb');for(const side of [-1,1])add(.12,2.2,.12,cx+side*2.2,1.4,cz+s*8.5,'#e9dfbd');add(4.5,.12,.12,cx,2.45,cz+s*8.5,'#e9dfbd');}
   add(16,.02,.1,cx,.34,cz,'#e8e6bb');for(let k=0;k<24;k++){const a=k*Math.PI/12;add(.5,.02,.1,cx+Math.cos(a)*2.5,.34,cz+Math.sin(a)*2.5,'#e8e6bb',-a+Math.PI/2);}
   tree(cx-10,cz-10,.8);tree(cx+10,cz+10,.8);
  }
 }
 // Pedestrian overbridges have clear road clearance, side stairs and walkable decks.
 if((i===20&&j===19)||(i*7+j*3)%31===0){
  block.bridges=1;add(28.2,.35,3.4,x0,6.1,cz,'#a4aaa2');
  block.surfaces.push({x:x0,z:cz,hx:14.1,hz:1.7,y:6.275});
  for(const s of [-1,1]){
   add(28.2,.12,.12,x0,7.25,cz+s*1.6,'#437e78');
   for(let k=-14;k<=14;k+=1.4)add(.06,1.1,.06,x0+k,6.75,cz+s*1.6,'#437e78');
   const tx=x0+s*12.8;add(.48,6,.48,tx,3,cz-1);block.obstacles.push({x:tx,z:cz-1,hx:.35,hz:.35,kind:'pillar'});
   for(let step=0;step<20;step++){const sy=(step+1)*6.275/20,sz=cz+13.4-step*.62;add(2.2,sy,.64,tx,sy/2,sz,'#afb4a8');block.surfaces.push({x:tx,z:sz,hx:1.1,hz:.33,y:sy,kind:'step'});for(const side of [-1,1])add(.07,1,.07,tx+side*1.05,sy+.5,sz,'#437e78');}
   add(2.2,.3,.6,tx,6.125,cz+1.6);block.cubes.at(-1).c='#afb4a8';block.surfaces.push({x:tx,z:cz+1.6,hx:1.1,hz:.3,y:6.275});
   block.obstacles.push({x:tx,z:cz+7.5,hx:1.1,hz:6.5,kind:'stairs'});
  }
 }
 block.cylinders.push({w:.1,h:8,d:.1,x:x0+11.35,y:4,z:z0+14,c:'#8e8f7e'});
 add(2,.12,.12,x0+11.35,7.7,z0+14,'#65766f');
 for(const off of [-.45,.45])add(.025,.025,ROAD_SPACING,x0+11.35+off,7.5,z0+38,'#3f524d');

 return block;
}
export class CityWorld{
 constructor(scene,car,compact=false){this.scene=scene;this.chunks=new Map();this.key='';this.obstacles=[];this.actors=[];this.dynamic=[];this.surfaces=[];this.rng=Math.random;this.stats={blocks:0,people:0,rickshaws:0,bikes:0};
   this.cubes=bank(scene,cube,48000);this.cylinders=bank(scene,cylinder,1200);this.leaves=bank(scene,leaf,1000);this.signBanks=shopNames.map((name,i)=>bank(scene,plane,240,signMaterial(name,i),false));
   const roads=bank(scene,cube,85,new THREE.MeshStandardMaterial({color:'#5f6a64',roughness:1}),false),items=[];const mid=(WORLD_MIN+WORLD_MAX)/2;
   for(const v of ROAD_CENTERS){items.push({w:ROAD_WIDTH,h:.08,d:CITY_SPAN,x:v,y:.01,z:mid});items.push({w:CITY_SPAN,h:.09,d:ROAD_WIDTH,x:mid,y:.02,z:v});}fill(roads,items);
   const ground=new THREE.Mesh(new THREE.PlaneGeometry(CITY_SPAN+150,CITY_SPAN+150),new THREE.MeshStandardMaterial({color:'#9b9f81',roughness:1}));ground.rotation.x=-Math.PI/2;ground.position.set(mid,-.08,mid);ground.receiveShadow=true;scene.add(ground);
   const wall=bank(scene,cube,4);fill(wall,[{w:.4,h:1.2,d:CITY_SPAN,x:WORLD_MIN,y:.6,z:mid,c:'#a3a28a'},{w:.4,h:1.2,d:CITY_SPAN,x:WORLD_MAX,y:.6,z:mid,c:'#a3a28a'},{w:CITY_SPAN,h:1.2,d:.4,x:mid,y:.6,z:WORLD_MIN,c:'#a3a28a'},{w:CITY_SPAN,h:1.2,d:.4,x:mid,y:.6,z:WORLD_MAX,c:'#a3a28a'}]);
   const counts=compact?{person:24,rickshaw:12,bike:12,cng:4,car:8}:{person:36,rickshaw:18,bike:18,cng:6,car:14};
   const shirts=['#bd684f','#5d8e9b','#d0be81','#98749e','#579782','#d7d0bc'];
   for(const [kind,count]of Object.entries(counts))for(let n=0;n<count;n++){const model=kind==='person'?personModel(shirts[n%6]):kind==='bike'?bicycleModel(shirts[n%6]):kind==='rickshaw'?rickshawModel(['#43957c','#528ca2','#a05d78'][n%3]):kind==='car'?carModel(['#d0bb8b','#819caa','#b4554d','#b4bab0'][n%4]):cngModel();const actor={...model,kind,phase:this.rng()*6,plan:null,pose:null,crash:null};actor.rest=[];actor.group.traverse(o=>actor.rest.push({o,p:o.position.clone(),q:o.quaternion.clone(),s:o.scale.clone()}));this.spawn(actor,car,false);actor.group.visible=false;scene.add(actor.group);this.actors.push(actor);}
   // A small randomised group on the starting street makes the additions visible immediately.
   for(const [kind,along,sign]of [['person',6,-1],['person',24,1],['rickshaw',-12,-1],['bike',0,1],['car',-35,-1]]){const a=this.actors.find(a=>a.kind===kind&&!a.startPlaced);a.startPlaced=true;Object.assign(a.plan,{axis:'z',road:20,along:along+this.rng()*5,sign});if(kind==='car')a.plan.speed=4.5;a.pose=actorPose(a.plan);}
   this.actorBatches=[];const grouped=new Map();for(const a of this.actors){a.group.traverse(m=>{if(!m.isMesh)return;const key=m.geometry.type+JSON.stringify(m.geometry.parameters);if(!grouped.has(key))grouped.set(key,{geometry:m.geometry,parts:[]});grouped.get(key).parts.push(m);});}
   for(const {geometry,parts}of grouped.values()){const mesh=bank(scene,geometry,parts.length);mesh.count=parts.length;parts.forEach((p,i)=>mesh.setColorAt(i,p.material.color));mesh.instanceColor.needsUpdate=true;this.actorBatches.push({mesh,parts});}
   this.updateDistrict(car.x,car.z);this.update(0,car);
 }
 spawn(actor,car,far){actor.crash=null;for(const state of actor.rest||[]){state.o.position.copy(state.p);state.o.quaternion.copy(state.q);state.o.scale.copy(state.s);}for(let n=0;n<30;n++){const plan=makeActorPlan(actor.kind,car,this.rng,far),pose=actorPose(plan);if(Math.hypot(pose.x-car.x,pose.z-car.z)<9)continue;if(this.actors.some(a=>a!==actor&&a.pose&&Math.hypot(a.pose.x-pose.x,a.pose.z-pose.z)<3))continue;actor.plan=plan;actor.pose=pose;return;}actor.plan=makeActorPlan(actor.kind,car,this.rng,true);actor.pose=actorPose(actor.plan);}
 updateDistrict(x,z){const key=blockIndex(x)+':'+blockIndex(z);if(key===this.key)return false;this.key=key;const visible=visibleBlocks(x,z),keep=new Set(visible.map(b=>b.key));for(const k of this.chunks.keys())if(!keep.has(k))this.chunks.delete(k);for(const b of visible)if(!this.chunks.has(b.key))this.chunks.set(b.key,makeBlock(b.i,b.j));const cubes=[],cylinders=[],leaves=[],signs=shopNames.map(()=>[]);this.obstacles.length=0;this.surfaces.length=0;this.stats.parks=0;this.stats.ponds=0;this.stats.fields=0;this.stats.bridges=0;for(const b of this.chunks.values()){cubes.push(...b.cubes);cylinders.push(...b.cylinders);leaves.push(...b.leaves);for(const s of b.signs)signs[s.type].push(s);this.obstacles.push(...b.obstacles);this.surfaces.push(...b.surfaces);if(b.type==='park')this.stats.parks++;if(b.type==='pond')this.stats.ponds++;if(b.type==='field')this.stats.fields++;this.stats.bridges+=b.bridges;}fill(this.cubes,cubes);fill(this.cylinders,cylinders);fill(this.leaves,leaves);this.signBanks.forEach((m,i)=>fill(m,signs[i]));this.stats.blocks=visible.length;return true;}

 surfaceHeight(x,z,current=0){let y=.22;for(const s of this.surfaces)if(Math.abs(x-s.x)<=s.hx&&Math.abs(z-s.z)<=s.hz&&s.y<=current+.4)y=Math.max(y,s.y);return y;}
 impact(contact){const a=contact.obstacle.actor;if(!a||contact.speed<.3||(a.crash&&a.crash.age<.65))return null;
  const previous=a.crash,normal=contact.normal,amount=contact.impulse/contact.mass;
  a.crash={age:0,vx:(previous?.vx||Math.sin(a.pose.yaw)*a.plan.speed)-normal.x*amount,vz:(previous?.vz||Math.cos(a.pose.yaw)*a.plan.speed)-normal.z*amount,force:contact.speed,fall:Boolean(contact.fallen||previous?.fall),broken:Boolean(contact.broken||previous?.broken),side:normal.x*Math.cos(a.pose.yaw)-normal.z*Math.sin(a.pose.yaw)>0?-1:1};
  a.group.updateMatrixWorld(true);const flight=node=>({p:node.getWorldPosition(new THREE.Vector3()),vx:-normal.x*Math.min(amount*.6,7),vz:-normal.z*Math.min(amount*.6,7),vy:Math.min(3,contact.speed*.3)});if(a.rider&&a.crash.fall)a.crash.riderFlight=flight(a.rider.group);if(a.crash.broken)a.crash.wheelFlights=a.wheels.map(flight);
  if(a.crash.broken&&!previous?.broken)this.stats.broken=(this.stats.broken||0)+1;
  this.stats.collisions=(this.stats.collisions||0)+1;
  return {actor:a,kind:a.kind,broken:a.crash.broken,fallen:a.crash.fall,speed:contact.speed};
 }
 updateCrash(a,dt){const c=a.crash;c.age+=dt;const nx=a.pose.x+c.vx*dt,nz=a.pose.z+c.vz*dt;
  if(!pointBlocked(nx,a.pose.z,this.obstacles,.55))a.pose.x=nx;else c.vx*=-.15;
  if(!pointBlocked(a.pose.x,nz,this.obstacles,.55))a.pose.z=nz;else c.vz*=-.15;
  const drag=Math.exp(-(a.kind==='car'?1.5:2.3)*dt);c.vx*=drag;c.vz*=drag;
  const t=c.age,fall=1-Math.exp(-t*7);
  a.group.position.set(a.pose.x,.08,a.pose.z);a.group.rotation.y=a.pose.yaw;
  if(a.kind==='bike'){
   a.group.rotation.z=c.side*fall*(c.fall?1.45:.28);
   if(c.broken){a.wheels.forEach((wheel,i)=>{const f=c.wheelFlights[i],k=(1-Math.exp(-2*t))/2,position=new THREE.Vector3(f.p.x+f.vx*k+(i?1:-1)*k,f.p.y+f.vy*t-4.905*t*t,f.p.z+f.vz*k+(i?1:-1)*k);position.y=Math.max(.13,position.y);const inverse=a.group.quaternion.clone().invert();wheel.position.copy(position.sub(a.group.position).applyQuaternion(inverse));const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(t*2,a.pose.yaw,c.side*Math.min(t*3,Math.PI/2)));wheel.quaternion.copy(inverse.multiply(q));});
    for(const part of a.frame||[])part.rotation.z+=dt*(t<.4?c.side*.8:0);
   }
  }
  if(a.kind==='person'&&c.fall){a.group.rotation.z=c.side*fall*1.5;a.group.position.y=.22;a.legs.forEach((l,i)=>l.rotation.x=(i?-.5:.5)*fall);a.arms.forEach((arm,i)=>arm.rotation.x=(i?1:-1)*fall);}
  if(a.rider&&c.fall){
   const rider=a.rider,f=c.riderFlight,k=(1-Math.exp(-2.2*t))/2.2;
   const position=new THREE.Vector3(f.p.x+f.vx*k,Math.max(.22,f.p.y+f.vy*t-4.905*t*t),f.p.z+f.vz*k);
   const inverse=a.group.quaternion.clone().invert();rider.group.position.copy(position.sub(a.group.position).applyQuaternion(inverse));
   const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(0,a.pose.yaw,c.side*fall*1.5));rider.group.quaternion.copy(inverse.multiply(q));rider.legs.forEach((l,i)=>l.rotation.x=(i?-.6:.3)*fall);rider.arms.forEach((arm,i)=>arm.rotation.x=(i?1.1:-.7)*fall);
  }
  if(a.kind==='car'||a.kind==='cng'||a.kind==='rickshaw')a.group.rotation.z=Math.sin(t*14)*Math.exp(-t*3)*Math.min(.14,c.force*.012);
 }
 update(dt,focus,car=focus){
  this.updateDistrict(focus.x,focus.z);this.dynamic.length=0;
  for(const actor of this.actors){
   const range=Math.hypot(actor.pose.x-focus.x,actor.pose.z-focus.z);
   if(range>155||(actor.crash&&actor.crash.age>14&&range>65))this.spawn(actor,focus,true);
   if(actor.crash)this.updateCrash(actor,dt);
   else{
    const p=actor.pose,dx=car.x-p.x,dz=car.z-p.z,sin=Math.sin(p.yaw),cos=Math.cos(p.yaw),ahead=dx*sin+dz*cos,lateral=Math.abs(dx*cos-dz*sin);
    let blocked=focus!==car&&Math.hypot(focus.x-p.x,focus.z-p.z)<3.5;blocked=blocked||ahead>-2&&ahead<(actor.kind==='person'?2:6)&&lateral<2;
    const vx=Math.sin(car.yaw)*car.speed,vz=Math.cos(car.yaw)*car.speed;
    if(Math.hypot(car.x+vx*.5-p.x,car.z+vz*.5-p.z)<3.6&&Math.abs(car.speed)>1)blocked=true;
    for(const other of this.actors){if(other===actor)continue;const ox=other.pose.x-p.x,oz=other.pose.z-p.z,d=ox*sin+oz*cos;if(d>0&&d<(actor.kind==='car'?5.5:3.2)&&Math.abs(ox*cos-oz*sin)<1.2){blocked=true;break;}}
    const travel=blocked?0:dt;actor.velocity={x:blocked?0:Math.sin(actor.pose.yaw)*actor.plan.speed,z:blocked?0:Math.cos(actor.pose.yaw)*actor.plan.speed};actor.pose=advanceActor(actor.plan,travel);actor.phase+=travel*actor.plan.speed*2.5;
    actor.group.position.set(actor.pose.x,actor.kind==='person'?.22:0,actor.pose.z);actor.group.rotation.set(0,actor.pose.yaw,0);
    actor.wheels?.forEach(w=>w.rotation.x+=travel*actor.plan.speed/.43);
    if(actor.kind==='person'){actor.legs.forEach((l,i)=>l.rotation.x=Math.sin(actor.phase+i*Math.PI)*.42);actor.arms.forEach((a,i)=>a.rotation.x=-Math.sin(actor.phase+i*Math.PI)*.3);actor.body.position.y=Math.abs(Math.sin(actor.phase))*.025;}
    if(actor.rider)actor.rider.legs.forEach((l,i)=>l.rotation.x=-.75+Math.sin(actor.phase+i*Math.PI)*.3);
   }
   const pose=actor.pose,person=actor.kind==='person',bike=actor.kind==='bike',len=actor.kind==='car'?1.8:1.25,width=bike?.45:.85;
   actor.group.updateMatrixWorld(true);
   if(!(actor.crash?.fall&&actor.crash.age>1.5))this.dynamic.push({x:pose.x,z:pose.z,hx:person?.24:actor.plan.axis==='x'?len:width,hz:person?.24:actor.plan.axis==='z'?len:width,kind:actor.kind,actor,velocity:actor.crash?{x:actor.crash.vx,z:actor.crash.vz}:(actor.velocity||{x:0,z:0})});
  }
  for(const {mesh,parts}of this.actorBatches){parts.forEach((p,i)=>mesh.setMatrixAt(i,p.matrixWorld));mesh.instanceMatrix.needsUpdate=true;}
  for(const [key,kind]of [['people','person'],['rickshaws','rickshaw'],['bikes','bike'],['cars','car']])this.stats[key]=this.actors.filter(a=>a.kind===kind).length;
 }
 resetPopulation(car){for(const a of this.actors)this.spawn(a,car,false);this.update(0,car);}
}
