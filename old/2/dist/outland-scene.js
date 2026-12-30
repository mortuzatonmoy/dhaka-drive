// Draws everything outside the ordinary streets: village, hills, bridge, airport, launches, trains, rooms and parked cars.
import * as THREE from '../../../dist/vendor/three.module.js';
import {WORLD_MIN,WORLD_MAX,midOf} from './city-layout.js?v=dhaka-4';
import {BANK,RIVER,WEST,AIR,RUNWAY,TAXI,JETTIES,ROOM,OUTROADS,TERRAIN,LAND,groundHeight,planeAt} from './outlands.js?v=dhaka-4';
import {railAt,gateClosed,gateArms,crossingNear,RAIL_X} from './railway.js?v=dhaka-4';
import {makeBlock} from './city-world.js?v=dhaka-4';
import {makeRoom} from './interiors.js?v=dhaka-4';
import {VEHICLES,PAINTS} from './rules.js?v=dhaka-4';
import {box,bake,railTrain,airliner,launchModel,zooAnimal,porterModel,personModel,cowModel,vehicleModel} from './models.js?v=dhaka-4';
import {carObstacle} from './physics.js?v=dhaka-4';
const cube=new THREE.BoxGeometry(1,1,1),drum=new THREE.CylinderGeometry(1,1,1,10),leaf=new THREE.IcosahedronGeometry(1,1),plain=new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.9}),pose=new THREE.Object3D(),tint=new Map(),paint=c=>{if(!tint.has(c))tint.set(c,new THREE.Color(c));return tint.get(c);};
pose.rotation.order='YXZ';
function still(group,geometry,items,material=plain,shadow=true){if(!items.length)return null;const m=new THREE.InstancedMesh(geometry,material,items.length);items.forEach((p,n)=>{pose.position.set(p.x,p.y,p.z);pose.rotation.set(p.rx||0,p.ry||0,p.rz||0);pose.scale.set(p.w,p.h,p.d);pose.updateMatrix();m.setMatrixAt(n,pose.matrix);m.setColorAt(n,paint(p.c));});m.castShadow=shadow;m.receiveShadow=true;m.frustumCulled=false;group.add(m);return m;}
/** A road as one ribbon that lies on the ground. */
function ribbon(group,line,width,color,lift=.07){const pos=[],index=[];line.forEach((p,k)=>{const a=line[Math.max(0,k-1)],b=line[Math.min(line.length-1,k+1)],yaw=Math.atan2(b.x-a.x,b.z-a.z);for(let q=0;q<=4;q++){const s=(q/4-.5)*width,x=p.x+Math.cos(yaw)*s,z=p.z-Math.sin(yaw)*s;pos.push(x,groundHeight(x,z)+lift,z);}if(k)for(let q=0;q<4;q++){const i=k*5+q,j=i-5;index.push(j,i,j+1,j+1,i,i+1);}});const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(index);g.computeVertexNormals();const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color,roughness:1,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2-lift*10,polygonOffsetUnits:-2}));m.receiveShadow=true;group.add(m);}
function terrain(group){
 const {nx,nz,cell,h}=TERRAIN,pos=new Float32Array(nx*nz*3),col=new Float32Array(nx*nz*3),index=[],c=new THREE.Color(),low=new THREE.Color('#86a35c'),high=new THREE.Color('#5f8648'),rock=new THREE.Color('#8b7a5c');
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const k=j*nx+i,y=h[k],s=Math.max(Math.abs((h[k+1]??y)-y),Math.abs((h[k+nx]??y)-y))/cell;pos.set([WEST.x0+i*cell,y,WEST.z0+j*cell],k*3);c.copy(low).lerp(high,Math.min(1,y/22)).lerp(rock,Math.max(0,Math.min(1,(s-.55)*2.2)));const n=.94+((i*37+j*91)%17)/17*.12;col.set([c.r*n,c.g*n,c.b*n],k*3);if(i<nx-1&&j<nz-1)index.push(k,k+nx,k+1,k+1,k+nx,k+nx+1);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));g.setIndex(index);g.computeVertexNormals();const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:1}));m.receiveShadow=true;group.add(m);
}
function buildWest(group){
 const boxes=[],drums=[],leaves=[],b=(w,h,d,x,y,z,c,ry=0,rz=0)=>boxes.push({w,h,d,x,y,z,c,ry,rz});terrain(group);
 for(const r of OUTROADS.slice(0,4))ribbon(group,r.line,r.width,r.kind==='dirt'?'#a98a62':'#59625e');
 const main=OUTROADS[0].line;for(let k=2;k<main.length;k+=3){const p=main[k],q=main[Math.min(main.length-1,k+1)];if(p.x>WORLD_MIN-1)continue;const yaw=Math.atan2(q.x-p.x,q.z-p.z);b(.16,.03,3,p.x,groundHeight(p.x,p.z)+.1,p.z,'#e7c264',yaw);if(p.z>230&&k%2){const s=k%4<2?1:-1;for(const e of [s]){const x=p.x+Math.cos(yaw)*e*6,z=p.z-Math.sin(yaw)*e*6;b(.2,1,.2,x,groundHeight(x,z)+.5,z,k%3?'#f1ece0':'#d6432f',yaw);}}}
 // The bridge: red steel arches over the hump of the road.
 for(let k=0;k<24;k++){const x=WORLD_MIN-(k+.5)*RIVER/24,y=groundHeight(x,0),u=(k+.5)/24;b(RIVER/24+.15,.7,18,x,y-.42,0,'#a3a69d');for(const s of [-1,1]){b(RIVER/24+.15,.16,.16,x,y+1.15,s*8.7,'#c9402f');b(.14,1.2,.14,x,y+.6,s*8.7,'#c9402f');const top=11*Math.sin(((u*2)%1)*Math.PI);b(RIVER/24+.7,.55,.55,x,y+top+.6,s*8.9,'#b8443a',0,Math.cos(((u*2)%1)*Math.PI)*-.78);b(.18,Math.max(.2,top),.18,x,y+top/2+.5,s*8.9,'#c9402f');}}
 for(const u of [.02,.5,.98])for(const s of [-1,1])b(3,7,3,WORLD_MIN-u*RIVER,groundHeight(WORLD_MIN-u*RIVER,0)-3.9,s*7,'#8f948c');
 for(const f of LAND.fields){const tone={rice:'#6fae4a',gold:'#d3b04a',mustard:'#e6cf3f',pond:'#4f9aa8',soil:'#8f7350'}[f.kind];b(f.w,.12,f.d,f.x,.06,f.z,tone);for(const s of [-1,1]){b(f.w+.8,.3,.5,f.x,.12,f.z+s*(f.d/2+.2),'#8a7a52');b(.5,.3,f.d+.8,f.x+s*(f.w/2+.2),.12,f.z,'#8a7a52');}
  if(f.kind!=='pond'&&f.kind!=='soil')for(let k=0;k<7;k++)b(f.w-1.5,.42,.35,f.x,.28,f.z-f.d/2+2.2+k*(f.d-4.4)/6,f.kind==='rice'?(k%2?'#83c25a':'#5f9c3f'):f.kind==='gold'?'#e2c465':'#f1de62');}
 const walls=['#a9785a','#c9b48a','#8fa0a6','#b98a62','#9fb08a'],roofs=['#8d989d','#a3623f','#6f8ea0','#9a8f7f','#b0714a'];
 for(const h of LAND.houses){const s=Math.sin(h.yaw),c=Math.cos(h.yaw),at=(w,t,d,lx,y,lz,k,rx=0)=>{const x=h.x+lx*c+lz*s,z=h.z-lx*s+lz*c;boxes.push({w,h:t,d,x,y,z,c:k,ry:h.yaw,rx});};at(h.w,2.6,h.d,0,1.4,0,walls[h.tint]);at(h.w+.8,.3,h.d+1.4,0,.15,0,'#b08c62');for(const e of [-1,1])at(h.w+1,.12,h.d*.68,0,3.35,e*h.d*.28,roofs[h.tint],e*.42);at(1,1.9,.1,0,1.25,h.d/2+.03,'#4a3a2c');for(const e of [-1,1])at(.8,.8,.1,e*h.w*.3,1.7,h.d/2+.03,'#33464a');drums.push({w:1.5,h:2.2,d:1.5,x:h.x-s*6.5,y:1.1,z:h.z-c*6.5,c:'#d8b45c'});leaves.push({w:1.6,h:1.1,d:1.6,x:h.x-s*6.5,y:2.3,z:h.z-c*6.5,c:'#cfa84e'});}
 for(const t of LAND.trees){const y=groundHeight(t.x,t.z);if(t.palm){drums.push({w:.2,h:7*t.s,d:.2,x:t.x,y:y+3.5*t.s,z:t.z,c:'#8a7150'});for(let k=0;k<6;k++){const a=k*Math.PI/3;boxes.push({w:.45,h:.08,d:2.6,x:t.x+Math.sin(a)*1.2,y:y+7*t.s,z:t.z+Math.cos(a)*1.2,c:'#5f8f45',ry:a,rx:.35});}}else{drums.push({w:.24,h:3*t.s,d:.24,x:t.x,y:y+1.5*t.s,z:t.z,c:'#6f5a42'});leaves.push({w:2.2*t.s,h:2.7*t.s,d:2.2*t.s,x:t.x,y:y+4.2*t.s,z:t.z,c:t.s>1.2?'#56803f':'#6f9a4c'});}}
 for(let k=0;k<30;k++)b(4,1.4,.9,BANK-1,.2,-130+k*9,'#a08a62',Math.PI/2);
 still(group,cube,boxes);still(group,drum,drums);still(group,leaf,leaves);
 [[130,-60],[200,-240],[330,-190],[290,-290],[170,-330],[430,-80]].forEach(([u,z],n)=>{const m=cowModel(['#efe9dc','#8a5a3a','#3b3532','#c9a27c'][n%4]);m.head.rotation.x=.9;m.group.position.set(BANK-u,groundHeight(BANK-u,z),z);m.group.rotation.y=n*1.9;group.add(m.group);});
 [[124,-20],[141,-40],[205,-262],[318,-292],[383,-200],[338,-90],[236,-32],[160,-352]].forEach(([u,z],n)=>{const m=personModel(['#c0597d','#5d8e9b','#d0be81','#579782'][n%4]);bake(m.group);m.group.position.set(BANK-u+4,.05,z);m.group.rotation.y=n*2.3;group.add(m.group);});
}
function buildEast(group){
 const boxes=[],drums=[],glows=[],b=(w,h,d,x,y,z,c,ry=0,rx=0)=>boxes.push({w,h,d,x,y,z,c,ry,rx}),E=WORLD_MAX,cx=(AIR.x0+AIR.x1)/2;
 b(AIR.x1-AIR.x0+60,.1,AIR.z1-AIR.z0+60,cx,-.04,0,'#87a062');for(const r of OUTROADS.slice(4))ribbon(group,r.line,r.width,'#59625e',.09);
 b(RUNWAY.width,.05,RUNWAY.z1-RUNWAY.z0,RUNWAY.x,.04,0,'#474e4e');b(18,.05,900,TAXI,.04,0,'#5d6462');for(const z of [-400,0,400])b(70,.05,16,TAXI+35,.045,z,'#5d6462');b(80,.05,400,E+130,.035,-20,'#8f948f');
 for(let z=RUNWAY.z0+60;z<RUNWAY.z1-50;z+=26)b(.9,.03,13,RUNWAY.x,.08,z,'#f3f1e6');for(const s of [-1,1]){b(.6,.03,RUNWAY.z1-RUNWAY.z0-10,RUNWAY.x+s*20.5,.08,0,'#f3f1e6');for(let k=0;k<8;k++)b(1.8,.03,22,RUNWAY.x-15.5+k*4.4,.08,s*(RUNWAY.z1-18),'#f3f1e6');for(let z=RUNWAY.z0;z<=RUNWAY.z1;z+=40)glows.push({w:.4,h:.5,d:.4,x:RUNWAY.x+s*23.5,y:.25,z,c:'#ffe9a8'});}
 for(let z=-440;z<440;z+=14)b(.35,.03,8,TAXI,.08,z,'#f0c45c');
 // Terminal, tower and hangars.
 b(26,9,92,E+88,4.6,60,'#dfe4e2');b(32,.8,98,E+86,9.6,60,'#2f6f8f');b(18,2.4,60,E+88,11,60,'#cfd8d8');for(let z=20;z<=100;z+=8){glows.push({w:.2,h:5.4,d:6.4,x:E+74.9,y:4.2,z,c:'#7fb0c0'});glows.push({w:.2,h:5.4,d:6.4,x:E+101.1,y:4.2,z,c:'#7fb0c0'});b(.5,8,.5,E+71.5,4,z+4,'#c9402f');}b(7,.4,96,E+71,8.4,60,'#c9402f');glows.push({w:.3,h:2,d:26,x:E+70.4,y:11,z:60,c:'#ffe9a8'});for(const z of [30,60,90])b(26,2.6,3,E+114,5,z,'#c6ccca');
 drums.push({w:2.6,h:26,d:2.6,x:E+74,y:13,z:-70,c:'#d9d4c4'});b(9,.6,9,E+74,26,-70,'#8d979a');glows.push({w:7.4,h:3,d:7.4,x:E+74,y:27.8,z:-70,c:'#8fc7d6'});b(9,.6,9,E+74,29.6,-70,'#c9402f');b(.2,6,.2,E+74,32.6,-70,'#e9e6da');
 for(const h of LAND.hangars){for(const s of [-1,1])b(40,11,1.6,h.x,5.5,h.z+s*18,'#a9b3b2');b(1.6,11,36,h.x-20,5.5,h.z,'#a9b3b2');for(const s of [-1,1])b(41,.5,19.5,h.x,13,h.z+s*9,'#6f8794',0,s*.3);b(39,.06,35,h.x,.08,h.z,'#7f8683');}
 for(let z=AIR.z0+10;z<AIR.z1;z+=16)for(const x of [AIR.x0+1,AIR.x1-1])if(Math.abs(z)>14||x>AIR.x0+2){b(.12,2.4,.12,x,1.2,z,'#8d979a');b(.05,1.7,16,x,1.3,z+8,'#a9b3b2');}
 for(const s of LAND.slots)b(5,.03,.12,s.x+2,.1,s.z-2.6,'#e9e6d2');
 still(group,cube,boxes);still(group,drum,drums);const glow=new THREE.MeshStandardMaterial({color:'#ffffff',emissive:'#ffc873',emissiveIntensity:0,roughness:.6});still(group,cube,glows,glow,false);
 const jet=airliner(),colors=['#1f8a5b','#c9402f','#2f6f92'];LAND.planes.forEach((p,n)=>{const m=n<3?airliner(colors[n]):jet.clone();m.position.set(p.x,0,p.z);m.rotation.y=p.yaw;group.add(m);});return glow;
}
function buildGhat(group){
 const boxes=[],drums=[],b=(w,h,d,x,y,z,c,ry=0)=>boxes.push({w,h,d,x,y,z,c,ry});JETTIES.forEach((z,n)=>{b(44,.25,12,WORLD_MIN-18,.08,z,'#8c7352');for(let k=0;k<11;k++)b(.06,.02,12,WORLD_MIN+2-k*4,.215,z,'#5f4c36');for(let k=0;k<6;k++)for(const s of [-1,1]){drums.push({w:.3,h:2.6,d:.3,x:WORLD_MIN-4-k*7,y:-.1,z:z+s*5.8,c:'#4f4034'});b(7,.1,.1,WORLD_MIN-4-k*7,.95,z+s*5.8,'#6d5a41');}
  for(let k=0;k<9;k++)b(1.1,.7+(k%3)*.35,1.1,WORLD_MIN-8-(k%5)*6,.55+(k%3)*.17,z+(k%2?3.9:-3.9),['#c9ab74','#a67c46','#7f9aa8'][k%3],k);b(8,.25,11,WORLD_MIN-9,4.4,z,n?'#c9402f':'#2f6f92');for(const x of [-6,-12])for(const s of [-1,1])b(.2,4.3,.2,WORLD_MIN+x,2.2,z+s*5,'#8d979a');});
 still(group,cube,boxes);still(group,drum,drums);
}
export class OutScene{
 constructor(scene,compact=false){
  this.scene=scene;this.time=0;this.zone={west:new THREE.Group(),east:new THREE.Group(),ghat:new THREE.Group()};for(const g of Object.values(this.zone)){g.visible=false;scene.add(g);}
  buildWest(this.zone.west);this.glow=buildEast(this.zone.east);buildGhat(this.zone.ghat);
  this.launches=['#e7e2d2','#dfe6e6','#ecdcc0'].map((c,n)=>{const m=launchModel(c);m.position.set(WORLD_MIN-28,-.6,JETTIES[n%2]+(n%2?11:-11));m.rotation.y=-Math.PI/2;this.zone.ghat.add(m);return m;});
  this.porters=Array.from({length:compact?5:9},(_,n)=>{const m=porterModel(['#bd684f','#5d8e9b','#d0be81','#7fa36b'][n%4]);this.zone.ghat.add(m.group);return m;});
  this.trains=[0,1].map(()=>{const g=railTrain();g.visible=false;scene.add(g);return g;});this.jet=airliner('#1f8a5b');this.zone.east.add(this.jet);
  this.arms=Array.from({length:10},()=>{const p=new THREE.Group();for(let k=0;k<5;k++)box(p,.14,.16,1.94,0,0,1+k*1.94,k%2?'#f4efe0':'#d6432f');bake(p);p.visible=false;scene.add(p);return {p,down:0};});this.closed=new Set();
  this.zoo=new THREE.Group();for(const a of makeBlock(14,21).animals){const m=zooAnimal(a.kind);m.position.set(a.x,.36,a.z);m.rotation.y=a.yaw;m.userData.yaw=a.yaw;this.zoo.add(m);}this.zoo.visible=false;scene.add(this.zoo);
 }
 /** Gate arms that are solid right now. */
 gates(){return [...this.closed].flatMap(gateArms);}
 update(dt,p,time,night=0){
  this.time+=dt;const {west,east,ghat}=this.zone;west.visible=p.x<WORLD_MIN+110;east.visible=p.x>WORLD_MAX-150&&p.x<WORLD_MAX+900;ghat.visible=p.x<WORLD_MIN+150&&p.x>BANK-90&&p.z<JETTIES[1]+190&&p.z>JETTIES[0]-190;this.glow.emissiveIntensity=night*1.5;
  let loud=0;this.trains.forEach((g,n)=>{const t=railAt(time,n),d=Math.hypot(RAIL_X-p.x,t.z-p.z);g.visible=t.visible&&d<240;g.position.set(RAIL_X,.35+(t.speed?Math.sin(this.time*21)*.015:0),t.z);if(t.speed)loud=Math.max(loud,1-d/95);});
  const roads=crossingNear(p.x,p.z);this.closed.clear();for(const k of roads)if(gateClosed(k,time))this.closed.add(k);
  this.arms.forEach((a,n)=>{const k=roads[n>>1],arm=k===undefined?null:gateArms(k)[n%2];a.p.visible=Boolean(arm);if(!arm)return;const want=this.closed.has(k)?1:0;a.down+=Math.max(-dt*.9,Math.min(dt*.9,want-a.down));const s=n%2?1:-1;a.p.position.set(arm.x,1.15,arm.z+s*4.9);a.p.rotation.set((1-a.down)*-1.35*1,s>0?Math.PI:0,0);});
  const j=planeAt(this.time);this.jet.visible=j.visible;this.jet.position.set(j.x,j.y,j.z);this.jet.rotation.set(j.pitch,j.yaw,0);if(east.visible&&j.visible)loud=Math.max(loud,1.1-Math.hypot(j.x-p.x,j.y,j.z-p.z)/210);
  if(ghat.visible){this.porters.forEach((m,n)=>{const len=36,u=(this.time*(1.1+n%3*.15)+n*9)%(len*2),out=u<len,x=out?u:len*2-u;m.group.position.set(WORLD_MIN+1-x,.22,JETTIES[n%2]+((n%3)-1)*1.7);m.group.rotation.y=out?-Math.PI/2:Math.PI/2;m.legs.forEach((l,i)=>l.rotation.x=Math.sin(this.time*7+n+i*Math.PI)*.45);});this.launches.forEach((g,n)=>{g.position.y=-.6+Math.sin(this.time*.8+n)*.08;if(n===2){const u=(this.time*3.4)%560;g.position.set(WORLD_MIN-62,g.position.y,JETTIES[0]-240+u);g.rotation.y=0;}});}
  this.zoo.visible=Math.hypot(midOf(14)-p.x,midOf(21)-p.z)<150;if(this.zoo.visible)this.zoo.children.forEach((m,n)=>m.rotation.y=m.userData.yaw+Math.sin(this.time*.35+n*2)*.5);
  return Math.max(0,loud);
 }
}
/** Cars standing in car parks near the player. Taking one leaves its space empty for the visit. */
export class ParkedCars{
 constructor(scene,compact=false){this.scene=scene;this.max=compact?7:14;this.list=[];this.taken=new Set();this.wait=0;}
 update(dt,p,slots){
  this.wait-=dt;for(const v of [...this.list])if(Math.hypot(v.x-p.x,v.z-p.z)>125)this.drop(v);
  if(this.wait>0||this.list.length>=this.max)return;this.wait=.12;const s=slots.filter(s=>!this.taken.has(s.seed)&&(s.seed*7)%10<8&&!this.list.some(v=>v.seed===s.seed)&&Math.hypot(s.x-p.x,s.z-p.z)<110).sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0];if(!s)return;
  const kind=['car','car','moto','cng','car','leguna','gt','car','storm','rickshaw'][(s.seed*13)%10],color=PAINTS[(s.seed*5)%PAINTS.length],spec=VEHICLES[kind],model=vehicleModel(kind,color);if(model.driver)model.driver.group.visible=false;model.group.position.set(s.x,.3,s.z);model.group.rotation.y=s.yaw;this.scene.add(model.group);this.list.push({...s,kind,color,hx:spec.hx,hz:spec.hz,model});
 }
 drop(v){v.model.dispose();this.list.splice(this.list.indexOf(v),1);}
 take(v){this.taken.add(v.seed);this.drop(v);return {kind:v.kind,color:v.color,x:v.x,z:v.z,yaw:v.yaw};}
 nearest(x,z,radius){return this.list.map(v=>({v,d:Math.hypot(v.x-x,v.z-z)-Math.max(0,v.hz-1.8)})).filter(o=>o.d<radius).sort((a,b)=>a.d-b.d)[0]?.v||null;}
 obstacles(){return this.list.map(v=>{const o=carObstacle(v),turned=Math.abs(Math.sin(v.yaw))>.5;return {...o,yaw:0,hx:turned?v.hz:v.hx,hz:turned?v.hx:v.hz};});}
}
/** The one room that is open at the moment, built far away from the city. */
export class RoomScene{
 constructor(scene){this.scene=scene;this.room=null;this.group=null;this.light=new THREE.PointLight('#fff0d8',0,60,1.1);scene.add(this.light);}
 open(kind,seed){this.close();const room=makeRoom(kind,seed),g=new THREE.Group();for(const p of room.boxes)box(g,p.w,p.h,p.d,p.x,p.y,p.z,p.c);for(const p of room.people){const m=personModel(p.c,p.seated);m.group.position.set(p.x,p.seated?-.05:0,p.z);m.group.rotation.y=p.yaw;g.add(m.group);}bake(g);for(const p of room.glows){const m=new THREE.Mesh(cube,new THREE.MeshBasicMaterial({color:p.c}));m.scale.set(p.w,p.h,p.d);m.position.set(p.x,p.y,p.z);g.add(m);}
  g.position.set(ROOM.x,0,ROOM.z);this.scene.add(g);this.group=g;this.room=room;this.light.position.set(ROOM.x,5.5,ROOM.z);this.light.intensity=26;return room;}
 obstacles(){return this.room.solids.map(o=>({...o,x:o.x+ROOM.x,z:o.z+ROOM.z}));}
 close(){if(!this.group)return;this.group.traverse(o=>{if(o.userData.baked)o.geometry.dispose();});this.group.removeFromParent();this.group=this.room=null;this.light.intensity=0;}
}
