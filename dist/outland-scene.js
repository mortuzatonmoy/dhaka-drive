// Draws everything outside the ordinary streets: village, hills, bridge, airport, launches, trains, rooms and parked cars.
import * as THREE from './vendor/three.module.js';
import {zoneAt} from './districts.js?v=dhaka-26';
import {WORLD_MIN,WORLD_MAX,CITY_SPAN,GRID_SIZE,GAPS,districtType,seededRandom,midOf} from './city-layout.js?v=dhaka-26';
import {BANK,RIVER,WEST,AIR,RUNWAY,TAXI,BEACH,SHORE,SEA,PIER,JETTIES,ROOM,OUTROADS,TERRAIN,LAND,groundHeight,planeAt} from './outlands.js?v=dhaka-26';
import {between,STOREY,HALF_W,HALF_D} from './villa.js?v=dhaka-26';
import {Estate} from './estate.js?v=dhaka-26';
import {Stations} from './stations.js?v=dhaka-26';
import {railAt,gateClosed,gateArms,crossingNear,RAIL_X} from './railway.js?v=dhaka-26';
import {painted,watery} from './surface.js?v=dhaka-26';
import {makeBlock} from './city-world.js?v=dhaka-26';
import {launchAt} from './rides.js?v=dhaka-26';
import {stand,stride} from './human.js?v=dhaka-26';
import {furniture} from './furnish.js?v=dhaka-26';
import {Batches} from './batch.js?v=dhaka-26';
import {makeRoom,inTheWay,floorAt,levelOf,LOFT} from './interiors.js?v=dhaka-26';
import {Village} from './village.js?v=dhaka-26';
import {VEHICLES,PAINTS} from './rules.js?v=dhaka-26';
import {FLOORS,WALLS,finish,shadedSheet,patch,glowMap,sunMap} from './finish.js?v=dhaka-26';
import {sandy,breakers,furnish} from './shore.js?v=dhaka-26';
import {FOOT,GLOW} from './decor.js?v=dhaka-26';
import {label} from './shapes.js?v=dhaka-26';
import {box,bake,railTrain,airliner,launchModel,zooAnimal,porterModel,personModel,cowModel,vehicleModel} from './models.js?v=dhaka-26';
import {carObstacle} from './physics.js?v=dhaka-26';
const cube=new THREE.BoxGeometry(1,1,1),drum=new THREE.CylinderGeometry(1,1,1,10),leaf=new THREE.IcosahedronGeometry(1,1),plain=new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.9}),pose=new THREE.Object3D(),tint=new Map(),paint=c=>{if(!tint.has(c))tint.set(c,new THREE.Color(c));return tint.get(c);};
pose.rotation.order='YXZ';
function still(group,geometry,items,material=plain,shadow=true){if(!items.length)return null;const m=new THREE.InstancedMesh(geometry,material,items.length);items.forEach((p,n)=>{pose.position.set(p.x,p.y,p.z);pose.rotation.set(p.rx||0,p.ry||0,p.rz||0);pose.scale.set(p.w,p.h,p.d);pose.updateMatrix();m.setMatrixAt(n,pose.matrix);m.setColorAt(n,paint(p.c));});m.castShadow=shadow;m.receiveShadow=true;m.frustumCulled=false;group.add(m);return m;}
/** A road as one ribbon that lies on the ground. */
function ribbon(group,line,width,color,lift=.07){const pos=[],index=[];line.forEach((p,k)=>{const a=line[Math.max(0,k-1)],b=line[Math.min(line.length-1,k+1)],yaw=Math.atan2(b.x-a.x,b.z-a.z);for(let q=0;q<=4;q++){const s=(q/4-.5)*width,x=p.x+Math.cos(yaw)*s,z=p.z-Math.sin(yaw)*s;pos.push(x,groundHeight(x,z)+lift,z);}if(k)for(let q=0;q<4;q++){const i=k*5+q,j=i-5;index.push(j,i,j+1,j+1,i,i+1);}});const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(index);g.computeVertexNormals();const m=new THREE.Mesh(g,painted(new THREE.MeshStandardMaterial({color,roughness:1,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2-lift*10,polygonOffsetUnits:-2}),width<11?'land':'road'));m.receiveShadow=true;group.add(m);}
function terrain(group){
 const {nx,nz,cell,h}=TERRAIN,pos=new Float32Array(nx*nz*3),col=new Float32Array(nx*nz*3),index=[],c=new THREE.Color(),low=new THREE.Color('#86a35c'),high=new THREE.Color('#5f8648'),rock=new THREE.Color('#8b7a5c');
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const k=j*nx+i,y=h[k],s=Math.max(Math.abs((h[k+1]??y)-y),Math.abs((h[k+nx]??y)-y))/cell;pos.set([WEST.x0+i*cell,y,WEST.z0+j*cell],k*3);c.copy(low).lerp(high,Math.min(1,y/22)).lerp(rock,Math.max(0,Math.min(1,(s-.55)*2.2)));const n=.94+((i*37+j*91)%17)/17*.12;col.set([c.r*n,c.g*n,c.b*n],k*3);if(i<nx-1&&j<nz-1)index.push(k,k+nx,k+1,k+1,k+nx,k+nx+1);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));g.setIndex(index);g.computeVertexNormals();const m=new THREE.Mesh(g,painted(new THREE.MeshStandardMaterial({vertexColors:true,roughness:1}),'land'));m.receiveShadow=true;group.add(m);
}
function buildWest(group){
 const boxes=[],drums=[],leaves=[],pools=[],b=(w,h,d,x,y,z,c,ry=0,rz=0)=>boxes.push({w,h,d,x,y,z,c,ry,rz});terrain(group);
 for(const r of OUTROADS.slice(0,4))ribbon(group,r.line,r.width,r.kind==='dirt'?'#a98a62':'#59625e');
 const main=OUTROADS[0].line;for(let k=2;k<main.length;k+=3){const p=main[k],q=main[Math.min(main.length-1,k+1)];if(p.x>WORLD_MIN-1)continue;const yaw=Math.atan2(q.x-p.x,q.z-p.z);b(.16,.03,3,p.x,groundHeight(p.x,p.z)+.1,p.z,'#e7c264',yaw);if(p.z>230&&k%2){const s=k%4<2?1:-1;for(const e of [s]){const x=p.x+Math.cos(yaw)*e*6,z=p.z-Math.sin(yaw)*e*6;b(.2,1,.2,x,groundHeight(x,z)+.5,z,k%3?'#f1ece0':'#d6432f',yaw);}}}
 // The bridge: red steel arches over the hump of the road.
 for(let k=0;k<24;k++){const x=WORLD_MIN-(k+.5)*RIVER/24,y=groundHeight(x,0),u=(k+.5)/24;b(RIVER/24+.15,.7,18,x,y-.42,0,'#a3a69d');for(const s of [-1,1]){b(RIVER/24+.15,.16,.16,x,y+1.15,s*8.7,'#c9402f');b(.14,1.2,.14,x,y+.6,s*8.7,'#c9402f');const top=11*Math.sin(((u*2)%1)*Math.PI);b(RIVER/24+.7,.55,.55,x,y+top+.6,s*8.9,'#b8443a',0,Math.cos(((u*2)%1)*Math.PI)*-.78);b(.18,Math.max(.2,top),.18,x,y+top/2+.5,s*8.9,'#c9402f');}}
 for(const u of [.02,.5,.98])for(const s of [-1,1])b(3,7,3,WORLD_MIN-u*RIVER,groundHeight(WORLD_MIN-u*RIVER,0)-3.9,s*7,'#8f948c');
 for(const f of LAND.fields){const tone={rice:'#6b8f55',gold:'#b89a4c',mustard:'#a8a843',pond:'#4f9aa8',soil:'#8f7350'}[f.kind];(f.kind==='pond'?pools:boxes).push({w:f.w,h:.12,d:f.d,x:f.x,y:.06,z:f.z,c:tone,ry:0});for(const s of [-1,1]){b(f.w+.8,.3,.5,f.x,.12,f.z+s*(f.d/2+.2),'#8a7a52');b(.5,.3,f.d+.8,f.x+s*(f.w/2+.2),.12,f.z,'#8a7a52');}
  if(f.kind!=='pond'&&f.kind!=='soil')for(let k=0;k<7;k++)b(f.w-1.5,.05,1.3,f.x,.13,f.z-f.d/2+2.2+k*(f.d-4.4)/6,f.kind==='rice'?(k%2?'#78a055':'#628a48'):f.kind==='gold'?'#c4a552':'#b8b645');}
 b(28,.06,19,LAND.haat.x,.04,LAND.haat.z,'#b39468');
 for(let k=0;k<30;k++)b(4,1.4,.9,BANK-1,.2,-130+k*9,'#a08a62',Math.PI/2);
 still(group,cube,boxes);still(group,cube,pools,watery('#ffffff',.05),false);still(group,drum,drums);still(group,leaf,leaves);
 [[130,-60],[200,-240],[330,-190],[290,-290],[170,-330],[430,-80]].forEach(([u,z],n)=>{const m=cowModel(['#efe9dc','#8a5a3a','#3b3532','#c9a27c'][n%4]);m.head.rotation.x=.9;m.group.position.set(BANK-u,groundHeight(BANK-u,z),z);m.group.rotation.y=n*1.9;group.add(m.group);});
 [[124,-20],[141,-40],[205,-262],[318,-292],[383,-200],[338,-90],[236,-32],[160,-352]].forEach(([u,z],n)=>{const m=personModel(['#c0597d','#5d8e9b','#d0be81','#579782'][n%4]);bake(m.group);m.group.position.set(BANK-u+4,.05,z);m.group.rotation.y=n*2.3;group.add(m.group);});
}
function buildBeach(group,compact=false){
 const boxes=[],drums=[],leaves=[],b=(w,h,d,x,y,z,c,ry=0,rx=0,rz=0)=>boxes.push({w,h,d,x,y,z,c,ry,rx,rz}),x0=BEACH.x0-260,x1=BANK-6,cx=(x0+x1)/2;
 // Sand that dips under the sea.
 const zs=[-404,-430,-470,-500,-530,SHORE+6,SHORE-6,SHORE-20,SHORE-44,SHORE-90,SHORE-160],pos=[],col=[],index=[],c=new THREE.Color(),dry=new THREE.Color('#dcc795'),grass=new THREE.Color('#9fae68'),damp=new THREE.Color('#b99f70'),n=36;
 zs.forEach((z,j)=>{for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n,y=z<SHORE-20?-1.2-(SHORE-20-z)*.03:(z<SHORE+6?-(SHORE+6-z)*.017:0)-(z>-411?.03:0);pos.push(x,y,z);c.copy(z>-440?grass:z>SHORE?dry:damp);const s=.95+((i*31+j*17)%11)/11*.1;col.push(c.r*s,c.g*s,c.b*s);if(i<n&&j){const k=j*(n+1)+i,q=k-n-1;index.push(k,q,k+1,k+1,q,q+1);}}});
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(index);g.computeVertexNormals();const sand=new THREE.Mesh(g,sandy());sand.receiveShadow=true;group.add(sand,breakers(!compact),furnish(LAND.beach,!compact));
 for(const r of OUTROADS.slice(6))ribbon(group,r.line,r.width,'#6a706a',.06);
 for(const h of LAND.beach.hotels){const floors=Math.floor(h.h/3.4);b(h.w,h.h,14,h.x,h.h/2,h.z,h.c);b(h.w+1,.6,15,h.x,h.h+.2,h.z,'#2f7f9c');for(let f=0;f<floors;f++)for(const s of [-1,1]){b(h.w-2,.18,1.2,h.x,f*3.4+3.3,h.z+s*7.4,'#f4ead0');for(let k=0;k<h.w/4-1;k++)b(2.4,1.9,.1,h.x-h.w/2+3+k*4,f*3.4+(f?1.7:2.1),h.z+s*7.03,k%3?'#3f7f8f':'#8a6f48');}b(4,2.8,.3,h.x,1.4,h.z-7.1,'#4a3a2c');b(7,.25,3,h.x,3.1,h.z-8.4,'#d6432f');b(14,2,.3,h.x,h.h+1.6,h.z-6.6,'#d6432f');}
 const tones=['#d6432f','#2f9fb3','#f4c64e','#e95f8c','#6bbf6a'];
 for(const s of LAND.beach.stalls){b(4,1,2.4,s.x,.5,s.z,'#c79f64');for(const q of [-1,1])for(const e of [-1,1])b(.12,2.6,.12,s.x+q*2,1.3,s.z+e*1.3,'#8a5a36');for(let k=0;k<6;k++)b(.8,.1,3.4,s.x-2+k*.8,2.75,s.z,k%2?'#fff1ce':'#d6432f',0,-.08);for(let k=0;k<7;k++)leaves.push({w:.17,h:.2,d:.17,x:s.x-1.5+k*.5,y:1.18,z:s.z-.6,c:'#5f9a3f'});}
 // The long pier.
 const len=PIER.x1-PIER.x0,mx=(PIER.x0+PIER.x1)/2;b(len,.2,10,mx,.06,PIER.z,'#a67c50');for(let k=0;k<len/2;k++)b(.06,.02,10,PIER.x0+k*2,.17,PIER.z,'#6f5238');for(let k=0;k<=len/5;k++)for(const s of [-1,1]){drums.push({w:.2,h:3,d:.2,x:PIER.x0+k*5,y:-.4,z:PIER.z+s*4.8,c:'#5f4c36'});if(k<len/5)b(5,.08,.08,PIER.x0+k*5+2.5,1.05,PIER.z+s*4.8,'#f4efe0');}b(.2,4.4,.2,PIER.x1-8,2.2,PIER.z+3.6,'#d6432f');b(6,.24,8,PIER.x1-7,4.4,PIER.z,'#2f9fb3');b(.2,4.4,.2,PIER.x1-8,2.2,PIER.z-3.6,'#d6432f');
 still(group,cube,boxes);still(group,drum,drums);still(group,leaf,leaves);
}
/** Wide flat colours under everything, so the world has no edge when seen from the air. */
function buildBackdrop(group){
 const sheet=(w,d,x,z,y,c,o={})=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),o.swell===undefined?new THREE.MeshStandardMaterial({color:c,roughness:1,...o}):watery(c,o.swell));m.rotation.x=-Math.PI/2;m.position.set(x,y,z);group.add(m);return m;},mid=(WORLD_MIN+WORLD_MAX)/2;
 sheet(9000,9000,mid,mid,-3.2,'#8aa267');const sea=sheet(5200,3000,WORLD_MIN-2601,SHORE-1500,SEA,'#3f93a8',{swell:1});sheet(RIVER+30,1400,(WORLD_MIN+BANK)/2-12,SHORE-700,SEA-.05,'#4b8f9c',{swell:.3});sheet(RIVER+2,4200,(WORLD_MIN+BANK)/2-.5,1530,-.2,'#4b8f9c',{swell:.3});sheet(CITY_SPAN+80,360,mid,WORLD_MIN-190,-.3,'#93a071');sheet(CITY_SPAN+80,360,mid,WORLD_MAX+190,-.3,'#93a071');return sea;
}
/** A cheap stand-in for city blocks too far away to load, seen only from high up. */
class FarCity{
 constructor(scene){const rng=seededRandom(44),list=[];this.blocks=[];for(let i=0;i<GRID_SIZE-1;i++)for(let j=0;j<GRID_SIZE-1;j++){const from=list.length,x=midOf(i),z=midOf(j),w=GAPS[i]-24,d=GAPS[j]-24,t=districtType(i,j),zone=zoneAt(i,j);list.push({w,h:.24,d,x,y:.12,z,c:t==='pond'?'#4d929d':t==='park'?'#6d9558':t==='field'?'#86a35c':'#b0a68d'});
   if(t==='buildings'||t==='special')for(let a=0;a<2;a++)for(let b=0;b<2;b++){const h=t==='special'?6+rng()*5:zone==='posh'?14+rng()*16:zone==='slum'?3+rng()*2:zone==='industry'?6+rng()*4:7+rng()*11;list.push({w:w/2-3,h,d:d/2-3,x:x+(a-.5)*w/2,y:h/2,z:z+(b-.5)*d/2,c:['#c9925a','#b7c0bd','#d8cba6','#a7705a','#8fa0a6','#c9b48a'][Math.floor(rng()*6)]});}
   this.blocks.push({key:i+':'+j,from,to:list.length});}
  this.group=new THREE.Group();this.mesh=still(this.group,cube,list,plain,false);this.save=this.mesh.instanceMatrix.array.slice();this.group.visible=false;scene.add(this.group);this.key='';}
 update(show,city){this.group.visible=show;if(!show||city.key===this.key)return;this.key=city.key;const a=this.mesh.instanceMatrix.array;a.set(this.save);for(const b of this.blocks)if(city.chunks.has(b.key))a.fill(0,b.from*16,b.to*16);this.mesh.instanceMatrix.needsUpdate=true;}
}
function buildEast(group){
 const boxes=[],drums=[],glows=[],b=(w,h,d,x,y,z,c,ry=0,rx=0)=>boxes.push({w,h,d,x,y,z,c,ry,rx}),E=WORLD_MAX,cx=(AIR.x0+AIR.x1)/2;
 b(AIR.x1-AIR.x0+60,.1,AIR.z1-AIR.z0+60,cx,-.04,0,'#87a062');for(const r of OUTROADS.slice(4,6))ribbon(group,r.line,r.width,'#59625e',.09);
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
  this.scene=scene;this.time=0;this.zone={west:new THREE.Group(),east:new THREE.Group(),ghat:new THREE.Group(),beach:new THREE.Group(),far:new THREE.Group()};for(const g of Object.values(this.zone)){g.visible=false;scene.add(g);}
  buildWest(this.zone.west);this.village=new Village(this.zone.west,compact);this.glow=buildEast(this.zone.east);buildGhat(this.zone.ghat);buildBeach(this.zone.beach,compact);this.sea=buildBackdrop(this.zone.far);this.zone.far.visible=true;this.far=null;
  this.launches=['#e7e2d2','#dfe6e6','#ecdcc0'].map((c,n)=>{const m=launchModel(c);if(n===1){m.position.set(WORLD_MIN-28,-.6,JETTIES[1]+11);m.rotation.y=-Math.PI/2;this.zone.ghat.add(m);}else if(n===2){m.position.set(BANK-420,-.6,-800);m.rotation.y=.7;this.zone.beach.add(m);}else scene.add(m);return m;});this.ferry=this.launches[0];
  for(const s of LAND.slots)if(s.kind==='heli'){const w=new THREE.Mesh(new THREE.CircleGeometry(5.4,28),new THREE.MeshStandardMaterial({color:'#6b7472',roughness:1}));w.rotation.x=-Math.PI/2;w.position.set(s.x,groundHeight(s.x,s.z)+.1,s.z);const h=[];for(const q of [-1,1])h.push({w:.5,h:.03,d:4,x:s.x+q*1.3,y:groundHeight(s.x,s.z)+.13,z:s.z,c:'#fff6e2'});h.push({w:2.6,h:.03,d:.5,x:s.x,y:groundHeight(s.x,s.z)+.13,z:s.z,c:'#fff6e2'});const g=this.zone[s.x>0?'east':'beach'];g.add(w);still(g,cube,h);}
  this.porters=Array.from({length:compact?5:9},(_,n)=>{const m=porterModel(['#bd684f','#5d8e9b','#d0be81','#7fa36b'][n%4]);this.zone.ghat.add(m.group);return m;});
  this.trains=[0,1].map(()=>{const g=railTrain();g.visible=false;scene.add(g);return g;});this.jet=airliner('#1f8a5b');this.zone.east.add(this.jet);
  this.stations=new Stations(scene);this.estate=new Estate(scene,compact);
  this.arms=Array.from({length:10},()=>{const p=new THREE.Group();for(let k=0;k<5;k++)box(p,.14,.16,1.94,0,0,1+k*1.94,k%2?'#f4efe0':'#d6432f');bake(p);p.visible=false;scene.add(p);return {p,down:0};});this.closed=new Set();
  this.zoo=new THREE.Group();for(const a of makeBlock(14,21).animals){const m=zooAnimal(a.kind);m.position.set(a.x,.36,a.z);m.rotation.y=a.yaw;m.userData.yaw=a.yaw;this.zoo.add(m);}this.zoo.visible=false;scene.add(this.zoo);
 }
 /** Gate arms that are solid right now. */
 gates(){return [...this.closed].flatMap(gateArms);}
 update(dt,p,time,night=0,high=0,city=null){
  this.time+=dt;const {west,east,ghat,beach}=this.zone,see=Math.min(700,high*7);west.visible=p.x<WORLD_MIN+110+see&&p.z>-790-see;east.visible=p.x>WORLD_MAX-150-see&&p.x<WORLD_MAX+900;ghat.visible=p.x<WORLD_MIN+150+see&&p.x>BANK-90-see&&p.z<JETTIES[1]+190+see&&p.z>JETTIES[0]-190-see;beach.visible=p.x<WORLD_MIN+90+see&&p.z<-250+see;
  if(west.visible||beach.visible){this.village.look(city?.eye);}this.village.birds.update(dt,p,west.visible);
  if(high>6&&city&&!this.far)this.far=new FarCity(this.scene);if(city)this.far?.update(high>6,city);
  const f=launchAt(time);this.ferry.visible=Math.hypot(f.x-p.x,f.z-p.z)<260+see;this.ferry.position.set(f.x,-.6+Math.sin(time*.8)*.06,f.z);this.ferry.rotation.y=f.yaw;this.glow.emissiveIntensity=night*1.5;
  this.stations.update(p);this.estate.update(p,high);
  let loud=0;this.trains.forEach((g,n)=>{const t=railAt(time,n),d=Math.hypot(RAIL_X-p.x,t.z-p.z);g.visible=t.visible&&d<240+see;g.position.set(RAIL_X,.35+(t.speed?Math.sin(this.time*21)*.015:0),t.z);if(t.speed)loud=Math.max(loud,1-d/95);});
  const roads=crossingNear(p.x,p.z);this.closed.clear();for(const k of roads)if(gateClosed(k,time))this.closed.add(k);
  this.arms.forEach((a,n)=>{const k=roads[n>>1],arm=k===undefined?null:gateArms(k)[n%2];a.p.visible=Boolean(arm);if(!arm)return;const want=this.closed.has(k)?1:0;a.down+=Math.max(-dt*.9,Math.min(dt*.9,want-a.down));const s=n%2?1:-1;a.p.position.set(arm.x,1.15,arm.z+s*4.9);a.p.rotation.set((1-a.down)*-1.35*1,s>0?Math.PI:0,0);});
  const j=planeAt(this.time);this.jet.visible=j.visible;this.jet.position.set(j.x,j.y,j.z);this.jet.rotation.set(j.pitch,j.yaw,0);if(east.visible&&j.visible)loud=Math.max(loud,1.1-Math.hypot(j.x-p.x,j.y,j.z-p.z)/210);
  if(ghat.visible){this.porters.forEach((m,n)=>{const len=36,u=(this.time*(1.1+n%3*.15)+n*9)%(len*2),out=u<len,x=out?u:len*2-u;m.group.position.set(WORLD_MIN+1-x,.22,JETTIES[n%2]+((n%3)-1)*1.7);m.group.rotation.y=out?-Math.PI/2:Math.PI/2;m.legs.forEach((l,i)=>l.rotation.x=Math.sin(this.time*7+n+i*Math.PI)*.45);});this.launches[1].position.y=-.6+Math.sin(this.time*.8)*.08;}
  this.zoo.visible=Math.hypot(midOf(14)-p.x,midOf(21)-p.z)<150;if(this.zoo.visible)this.zoo.children.forEach((m,n)=>m.rotation.y=m.userData.yaw+Math.sin(this.time*.35+n*2)*.5);
  return Math.max(0,loud);
 }
}
/** Cars standing in car parks near the player. Taking one leaves its space empty for the visit. */
export class ParkedCars{
 constructor(scene,compact=false){this.scene=scene;this.max=compact?7:14;this.list=[];this.taken=new Set();this.wait=0;}
 update(dt,p,slots){
  this.wait-=dt;for(const v of [...this.list])if(Math.hypot(v.x-p.x,v.z-p.z)>125)this.drop(v);
  if(this.wait>0||this.list.length>=this.max)return;this.wait=.12;const s=slots.filter(s=>!this.taken.has(s.seed)&&(s.kind||s.fine||(s.seed*7)%10<8)&&!this.list.some(v=>v.seed===s.seed)&&Math.hypot(s.x-p.x,s.z-p.z)<110).sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0];if(!s)return;
  const kind=s.kind||s.fine||['gt','car','moto','cng','storm','leguna','superbike','car','storm','gt'][(s.seed*13)%10],color=s.kind==='horse'?['#7a4a2c','#e4dccd','#4a2c1e','#a9713f'][s.seed%4]:s.kind==='quad'?['#e0662a','#2f6f92','#c9a227'][s.seed%3]:s.kind?VEHICLES[s.kind].color:PAINTS[(s.seed*5)%PAINTS.length],spec=VEHICLES[kind],model=vehicleModel(kind,color);if(model.driver)model.driver.group.visible=false;model.group.position.set(s.x,s.kind?.12:.3,s.z);model.group.rotation.y=s.yaw;this.scene.add(model.group);this.list.push({...s,kind,color,hx:spec.hx,hz:spec.hz,model});
 }
 drop(v){v.model.dispose();this.list.splice(this.list.indexOf(v),1);}
 take(v){this.taken.add(v.seed);this.drop(v);return {kind:v.kind,color:v.color,x:v.x,z:v.z,yaw:v.yaw};}
 nearest(x,z,radius){return this.list.map(v=>({v,d:Math.hypot(v.x-x,v.z-z)-Math.max(0,v.hz-1.8)})).filter(o=>o.d<radius).sort((a,b)=>a.d-b.d)[0]?.v||null;}
 obstacles(){return this.list.map(v=>{const o=carObstacle(v),turned=Math.abs(Math.sin(v.yaw))>.5;return {...o,yaw:0,hx:turned?v.hz:v.hx,hz:turned?v.hx:v.hz};});}
}
/** The one room that is open at the moment, built far away from the city. */
const DUSKY=new THREE.Color('#1a2740');
const LAMPS={hospital:'#e8f6ff',office:'#eef6ff',garment:'#e8f2ff',cyber:'#8fb4ff',cinema:'#7f8fd0',mall:'#fff4e2',salon:'#fff6e6',classroom:'#fff6e0',prayer:'#fff0cc'};
/** One pane of glass and one screen for every window and set. */
const PANE=new THREE.PlaneGeometry(1.34,1.2),SET=new THREE.PlaneGeometry(1.38,.78),FLAT=new THREE.PlaneGeometry(1,1);FLAT.rotateX(-Math.PI/2);
export class RoomScene{
 constructor(scene){this.scene=scene;this.room=null;this.group=null;this.hidden=[];this.own=[];this.light=new THREE.PointLight('#ffe2b4',0,60,1.1);this.corner=new THREE.PointLight('#ffc98a',0,16,1.6);scene.add(this.light,this.corner);}
 /** keep: what should still be drawn of the world outside while somebody is indoors (the player). */
 open(kind,seed,stairs,keep=[]){
  this.close();this.hidden=this.scene.children.filter(o=>o.visible&&!o.isLight&&!keep.includes(o)&&(o.isMesh||o.isGroup||o.isPoints||o.isLine));for(const o of this.hidden)o.visible=false;
  this.time=0;const room=makeRoom(kind,seed,stairs),g=new THREE.Group(),tiers=this.tiers=room.villa?Array.from({length:room.floors},()=>{const t=new THREE.Group();g.add(t);return t;}):null,on=p=>tiers?tiers[p.lvl||0]:g;for(const p of room.boxes)box(on(p),p.w,p.h,p.d,p.x,p.y,p.z,p.c);for(const t of tiers||[g])bake(t);this.partitions=[];tiers?this.mansion(tiers,room):this.shell(g,room);this.cast=[];this.spin=[];this.screens=[];this.panes=[];
  // Everyone in the room is alive: they blink, look about and talk; the staff go on with their work.
  room.people.forEach((p,n)=>{const m=personModel(p.c,p.seated,p.look===undefined?{}:{look:p.look});m.group.position.set(p.x,p.low??0,p.z);m.group.rotation.y=p.yaw;if(p.load){const s=new THREE.Mesh(cube,new THREE.MeshStandardMaterial({color:'#c9b083',roughness:1}));s.scale.set(.75,.32,.45);s.position.set(0,1.84,0);m.body.add(s);}this.cast.push({group:m.group,p,m,t:p.x*3+p.z,back:false,n});});
  for(const p of room.glows){const m=new THREE.Mesh(cube,new THREE.MeshBasicMaterial({color:p.c}));m.scale.set(p.w,p.h,p.d);m.position.set(p.x,p.y,p.z);on(p).add(m);}
  const stills=(tiers||[g]).map(t=>{const q=new THREE.Group();t.add(q);return q;});for(const p of room.props){const still=p.wall!==undefined?this.partitions[p.wall].full:stills[tiers?p.lvl||0:0],at=(o,to=on(p))=>{o.position.set(p.x,p.y,p.z);o.rotation.y=p.yaw;to.add(o);return o;};
   if(p.kind==='fan'){at(furniture('rod'),still);this.spin.push(at(furniture('blades',p.c)));}
   else if(p.kind==='window'){at(furniture('frame'),still);at(furniture('curtain',p.c),still);const s=new THREE.Mesh(PANE,new THREE.MeshBasicMaterial({color:'#cfe6f0'}));at(s);s.translateZ(-.035);this.panes.push(s);}
   else if(p.kind==='sign'){const o=label(p.text,p.w,p.h,p.fg,p.bg);o.position.set(p.x-Math.sin(p.yaw)*.05,p.y,p.z-Math.cos(p.yaw)*.05);o.rotation.y=p.yaw+Math.PI;g.add(o);}
   else{at(furniture(p.kind,p.c),still);if(p.kind==='tv'){const s=new THREE.Mesh(SET,new THREE.MeshBasicMaterial({color:'#7fb0ff'}));at(s);s.rotation.y=p.yaw+Math.PI;s.position.y=1.02;s.translateZ(.045);this.screens.push(s);}}}
  for(const q of stills)if(q.children.length)bake(q);for(const w of this.partitions){bake(w.full);bake(w.low);}
  this.batches=new Batches(g,this.cast,a=>a.group);this.storey=0;g.position.set(ROOM.x,0,ROOM.z);this.scene.add(g);this.group=g;this.room=room;const warm=LAMPS[kind]||'#ffe2b4';this.light.color.set(warm);this.light.position.set(ROOM.x,room.high+2.2,ROOM.z);this.light.intensity=kind==='cinema'?10:kind==='cyber'?11:15+room.w*.55;this.corner.position.set(ROOM.x+.9,room.high-.9,ROOM.z-.6);this.corner.intensity=['villa2','villa3','flat','duplex','tin','cafe','shop','lobby','salon','canteen','library','museum','prayer','hall'].includes(kind)?8:0;this.update(0,{x:ROOM.x,z:ROOM.z-3});return room;}
 /** The same for a big house, storey by storey, with the walls between its rooms apart so that they can be cut away. */
 mansion(tiers,room){
  this.own=[];const own=(o,to)=>(this.own.push(o),to.add(o),o),near=v=>Math.min(1,Math.max(0,v)/1.4),soften=t=>.66+.34*t*(2-t),H=STOREY,W=HALF_W,D=HALF_D;
  for(const q of room.floorsheets){const w=q.x1-q.x0,d=q.z1-q.z0,size=FLOORS[q.style[0]].size;
   // Leave the floor open over the flight that comes up.
   const hole=q.lvl&&q.x0===-3?room.kind&&{x0:q.lvl===1?1.5:-2.92,x1:q.lvl===1?2.92:-1.5}:null,parts=hole?[[q.x0,hole.x0,q.z0,q.z1],[hole.x1,q.x1,q.z0,q.z1],[hole.x0,hole.x1,q.z0,-2.6],[hole.x0,hole.x1,3,q.z1]]:[[q.x0,q.x1,q.z0,q.z1]];
   for(const [a,b,c,e]of parts){if(b-a<.05)continue;const m=own(new THREE.Mesh(shadedSheet(b-a,e-c,size,size,(x,y)=>soften(near(Math.min((b-a)/2-Math.abs(x),(e-c)/2-Math.abs(y)))+.15)),finish('floor',...q.style)),tiers[q.lvl]);m.rotation.x=-Math.PI/2;m.position.set((a+b)/2,q.y+.004,(c+e)/2);m.receiveShadow=true;}}
  const wall=(l,len,x,z,yaw)=>{const m=own(new THREE.Mesh(shadedSheet(len,H,WALLS[room.wall[0]].size,0,(x,y)=>soften(near(len/2-Math.abs(x))+.12)*(.82+.18*near((y+H/2)*1.6))),finish('wall',...room.wall)),tiers[l]);m.position.set(x,l*H+H/2,z);m.rotation.y=yaw;m.receiveShadow=true;};
  tiers.forEach((t,l)=>{wall(l,W*2,0,D-.004,Math.PI);wall(l,D*2,W-.004,0,-Math.PI/2);wall(l,D*2,-W+.004,0,Math.PI/2);if(l)wall(l,W*2,0,-D+.004,0);else for(const s of [-1,1])wall(0,W-.95,s*(W/2+.475),-D+.004,0);
   const edge=new THREE.Group();for(const s of [-1,1]){box(edge,.05,.14,D*2,s*(W-.03),l*H+.07,0,room.tone.wood);box(edge,.09,.1,D*2,s*(W-.05),l*H+H-.3,0,'#fbf5e6');if(l||s>0)box(edge,W*2,.14,.05,0,l*H+.07,s*(D-.03),room.tone.wood);box(edge,W*2,.1,.09,0,l*H+H-.3,s*(D-.05),'#fbf5e6');}if(!l){for(const s of [-1,1])box(edge,.16,2.5,.3,s*1.02,1.25,-D+.02,room.tone.wood);box(edge,2.2,.18,.32,0,2.56,-D+.02,room.tone.wood);box(edge,1.9,H-2.65,.12,0,(H+2.65)/2,-D,'#efe4cc');for(const s of [-1,1])box(edge,.07,2.35,.92,s*.98,1.18,-D+.5,room.tone.wood);}t.add(edge);bake(edge);});
  const lay=(t,list,material)=>{if(!list.length)return null;const m=new THREE.InstancedMesh(FLAT,material,list.length),o=new THREE.Object3D();list.forEach((q,n)=>{o.position.set(q.x,q.y,q.z);o.rotation.set(0,q.yaw||0,0);o.scale.set(q.w,1,q.d);o.updateMatrix();m.setMatrixAt(n,o.matrix);});m.frustumCulled=false;m.userData.mine=true;return own(m,t);};
  this.sun=[];this.halos=[];tiers.forEach((t,l)=>{const props=room.props.filter(p=>p.lvl===l),base=l*H;
   lay(t,props.filter(p=>FOOT[p.kind]&&!p.flat&&p.y-base<.05).map((p,n)=>({x:p.x,y:base+.03+n%5*.0012,z:p.z,yaw:p.yaw,w:FOOT[p.kind][0]*2+.55,d:FOOT[p.kind][1]*2+.55})).concat(room.people.filter(p=>p.lvl===l&&!p.seated).map(p=>({x:p.x,y:base+.037,z:p.z,w:.85,d:.7}))),new THREE.MeshBasicMaterial({color:'#0d0a08',map:patch(),transparent:true,opacity:.5,depthWrite:false}));
   this.sun.push(lay(t,props.filter(p=>p.kind==='window').map(p=>({x:p.x+Math.sin(p.yaw)*1.5,y:base+.04,z:p.z+Math.cos(p.yaw)*1.5,yaw:p.yaw,w:1.5,d:2.3})),new THREE.MeshBasicMaterial({color:'#ffe3ad',map:sunMap(),transparent:true,opacity:.3,depthWrite:false,blending:THREE.AdditiveBlending})));
   const lamps=props.filter(p=>GLOW[p.kind]);if(lamps.length){const pos=new Float32Array(lamps.length*3);lamps.forEach((p,n)=>pos.set([p.x,p.y+GLOW[p.kind][0],p.z],n*3));const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));const h=own(new THREE.Points(geo,new THREE.PointsMaterial({color:'#ffcf87',map:glowMap(),size:1.7,transparent:true,opacity:.4,depthWrite:false,blending:THREE.AdditiveBlending})),t);h.userData.mine=true;h.frustumCulled=false;this.halos.push(h);}});
  this.partitions=room.walls.map(w=>{const full=new THREE.Group(),low=new THREE.Group(),y0=w.lvl*H;for(const p of w.parts){box(full,p.w,p.h,p.d,p.x,p.y,p.z,p.c);const a=p.y-p.h/2,b=Math.min(p.y+p.h/2,y0+.42);if(b-a>.02)box(low,p.w,b-a,p.d,p.x,(a+b)/2,p.z,p.c);}low.visible=false;tiers[w.lvl].add(full,low);return {w,full,low};});
 }
 /** Lift off the storeys overhead and cut away the walls that hide the player. */
 reveal(eye){
  const l=this.storey=levelOf(this.room,eye.y||0),y=l*STOREY;this.tiers.forEach((t,n)=>t.visible=n<=l);this.light.position.y=y+STOREY+2.1;this.corner.position.set(eye.x,y+2.7,eye.z);if(!this.lens)return;
  const e={x:this.lens.x-ROOM.x,z:this.lens.z-ROOM.z},p={x:eye.x-ROOM.x,z:eye.z-ROOM.z};for(const {w,full,low}of this.partitions){const cut=w.lvl===l&&between(w,e,p);full.visible=!cut;low.visible=cut;}
 }
 /** Floor and walls with a surface of their own, darker towards the corners; shade under the furniture, sun on the floor and light round the lamps. */
 shell(g,room){
  this.own=[];const {w,d,high,floor,wall,props}=room,W=w/2,D=d/2,own=o=>(this.own.push(o),g.add(o),o),near=v=>Math.min(1,Math.max(0,v)/1.5),soften=t=>.62+.38*t*(2-t);
  const f=own(new THREE.Mesh(shadedSheet(w,d,FLOORS[floor[0]].size,FLOORS[floor[0]].size,(x,y)=>soften(near(Math.min(W-Math.abs(x),D-y))+.08)),finish('floor',...floor)));f.rotation.x=-Math.PI/2;f.position.y=.004;f.receiveShadow=true;
  if(room.loft){const L=room.loft,S=L.stair;for(const [x0,x1,z0]of [[-W,S.x0,L.z],[S.x0,W,S.z1]]){const m=own(new THREE.Mesh(shadedSheet(x1-x0,D-z0,FLOORS[floor[0]].size,FLOORS[floor[0]].size,()=>.95),finish('floor',...floor)));m.rotation.x=-Math.PI/2;m.position.set((x0+x1)/2,L.y+.004,(D+z0)/2);m.receiveShadow=true;}}
  const sheet=(l,x,z,yaw)=>{const m=own(new THREE.Mesh(shadedSheet(l,high,WALLS[wall[0]].size,0,(x,y)=>soften(near(l/2-Math.abs(x))+.12)*(.8+.2*near((y+high/2)*1.6))),finish('wall',...wall)));m.position.set(x,high/2,z);m.rotation.y=yaw;m.receiveShadow=true;};sheet(w,0,D-.004,Math.PI);sheet(d,W-.004,0,-Math.PI/2);sheet(d,-W+.004,0,Math.PI/2);
  const lay=(list,material)=>{if(!list.length)return null;const m=new THREE.InstancedMesh(FLAT,material,list.length),o=new THREE.Object3D();list.forEach((q,n)=>{o.position.set(q.x,q.y,q.z);o.rotation.set(0,q.yaw||0,0);o.scale.set(q.w,1,q.d);o.updateMatrix();m.setMatrixAt(n,o.matrix);});m.frustumCulled=false;m.userData.mine=true;own(m);return m;};
  lay(props.filter(p=>FOOT[p.kind]&&!p.flat&&((p.y||0)<.5||p.lvl)).map((p,n)=>({x:p.x,y:(p.y||0)+.03+n%5*.0012,z:p.z,yaw:p.yaw,w:FOOT[p.kind][0]*2+.55,d:FOOT[p.kind][1]*2+.55})).concat(room.people.filter(p=>!p.to&&!p.low&&!p.seated).map(p=>({x:p.x,y:.037,z:p.z,w:.85,d:.7}))),new THREE.MeshBasicMaterial({color:'#0d0a08',map:patch(),transparent:true,opacity:.5,depthWrite:false}));
  this.sun=lay(props.filter(p=>p.kind==='window').map(p=>({x:p.x+Math.sin(p.yaw)*1.5,y:(p.y>3?LOFT.y:0)+.04,z:p.z+Math.cos(p.yaw)*1.5-.35,yaw:p.yaw,w:1.5,d:2.3})),new THREE.MeshBasicMaterial({color:'#ffe3ad',map:sunMap(),transparent:true,opacity:.3,depthWrite:false,blending:THREE.AdditiveBlending}));
  const lamps=props.filter(p=>GLOW[p.kind]);if(lamps.length){const pos=new Float32Array(lamps.length*3);lamps.forEach((p,n)=>pos.set([p.x-Math.sin(p.yaw)*.15,(p.y||0)+GLOW[p.kind][0],p.z-Math.cos(p.yaw)*.15],n*3));const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));this.halos=own(new THREE.Points(geo,new THREE.PointsMaterial({color:'#ffcf87',map:glowMap(),size:1.7,transparent:true,opacity:.4,depthWrite:false,blending:THREE.AdditiveBlending})));this.halos.userData.mine=true;this.halos.frustumCulled=false;}
 }
 /** Staff keep working: hands on a machine, serving at a counter, or walking to and fro. */
 update(dt,eye,night=0){
  if(!this.group)return;this.time+=dt;for(const [n,f]of this.spin.entries())f.rotation.y+=dt*(7.5+n%3);for(const s of this.panes)s.material.color.set('#cfe6f0').lerp(DUSKY,night);for(const s of [].concat(this.sun||[]))if(s){s.material.opacity=.3*Math.max(0,1-night*1.6);s.visible=s.material.opacity>.01;}for(const h of [].concat(this.halos||[]))h.material.opacity=.34+night*.3;if(this.tiers)this.reveal(eye);const f=Math.floor(this.time*2.2);for(const s of this.screens)s.material.color.setHSL(((f*47)%100)/100*.35+.5,.5,.5+.2*Math.sin(this.time*21)*Math.sin(this.time*5.3));
  for(const a of this.cast){const {p,m}=a;a.t+=dt;const t=a.t,[L,R]=m.arms,[l,r]=m.elbows;a.gossip=!p.act&&Math.sin(t*.5+a.n*2.1)>.25;
  if(!p.act){m.face.rotation.y=Math.sin(t*.43+a.n*2)*.55;m.face.rotation.x=Math.sin(t*.31+a.n)*.08;m.body.position.y=Math.sin(t*1.7)*.004;if(a.gossip){R.rotation.x=(p.seated?-.85:-.45)+Math.sin(t*2.3)*.2;r.rotation.x=-1.05+Math.sin(t*3.1)*.25;}continue;}
  if(p.act==='type'){L.rotation.x=-.85+Math.sin(t*7)*.09;R.rotation.x=-.85+Math.cos(t*6.1)*.09;l.rotation.x=r.rotation.x=-.75;m.face.rotation.x=.22+Math.sin(t*.7)*.08;}
  else if(p.act==='serve'){const busy=Math.sin(t*.5)>-.2;L.rotation.x=busy?-1+Math.sin(t*2.6)*.35:-.1;l.rotation.x=busy?-.7:-.15;R.rotation.x=busy?-.9+Math.cos(t*2.3)*.3:-.1;r.rotation.x=busy?-.6:-.15;const w=Math.atan2(eye.x-ROOM.x-p.x,eye.z-ROOM.z-p.z)-p.yaw;m.face.rotation.y=Math.max(-.9,Math.min(.9,Math.atan2(Math.sin(w),Math.cos(w))));}
  else{const to=a.back?p:p.to,q=m.group.position,dx=to.x-q.x,dz=to.z-q.z,d=Math.hypot(dx,dz);if(a.rest>0){a.rest-=dt;stand(m);}else if(d<.1){a.back=!a.back;a.rest=1.5;}else if(Math.hypot(eye.x-ROOM.x-q.x-dx/d*.6,eye.z-ROOM.z-q.z-dz/d*.6)<.75)stand(m);else{q.x+=dx/d*dt*1.05;q.z+=dz/d*dt*1.05;m.group.rotation.y=Math.atan2(dx,dz);stride(m,t*5.4,.4);}if(p.load){L.rotation.x=R.rotation.x=-2.8;l.rotation.x=r.rotation.x=-.4;}}}
  for(const a of this.cast)a.group.updateMatrixWorld(true);this.batches.draw(a=>!this.tiers||a.p.lvl<=this.storey,undefined,this.time);}
 level(y){return levelOf(this.room,y);}
 obstacles(y=0){return inTheWay(this.room,y).map(o=>({...o,x:o.x+ROOM.x,z:o.z+ROOM.z}));}
 floorAt(x,z,y){return floorAt(this.room,x-ROOM.x,z-ROOM.z,y);}
 close(){if(!this.group)return;this.tiers=null;this.group.traverse(o=>{if(o.userData.baked)o.geometry.dispose();});for(const {mesh,face,flex}of this.batches.list){mesh.dispose();if(face||flex)mesh.geometry.dispose();}for(const s of [...this.panes,...this.screens])s.material.dispose();for(const o of this.own){if(o.geometry!==FLAT)o.geometry.dispose();o.dispose?.();if(o.userData.mine)o.material.dispose();}for(const o of this.hidden)o.visible=true;this.hidden=[];this.sun=this.halos=null;this.group.removeFromParent();this.group=this.room=null;this.light.intensity=this.corner.intensity=0;}
}
