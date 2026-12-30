// Moving scenery and seasonal decoration: metro trains, boats, the river and festival dressing.
import * as THREE from '../../../dist/vendor/three.module.js';
import {ROAD_CENTERS,GAPS,midOf,WORLD_MIN,WORLD_MAX,CITY_SPAN} from './city-layout.js?v=dhaka-14';
import {RIVER,BANK} from './outlands.js?v=dhaka-14';
import {trainAt,DECK,METRO_ROAD} from './metro.js?v=dhaka-14';
import {metroTrain,boatModel} from './models.js?v=dhaka-14';
const pose=new THREE.Object3D(),mid=(WORLD_MIN+WORLD_MAX)/2,tint=new Map(),paint=c=>{if(!tint.has(c))tint.set(c,new THREE.Color(c));return tint.get(c);};
const BRIGHT=['#e0433a','#f2b632','#2f9d72','#3678c2','#f3efe0','#d0568f'];
export const dressed=(i,j)=>(i*3+j*5)%4<2;
/** Everything one block needs for a festival: boxes and flat discs. */
export function festiveParts(kind,i,j){
 const boxes=[],discs=[],bulbs=[],moons=[];if(!kind)return {boxes,discs,bulbs,moons};
 const x0=ROAD_CENTERS[i],z0=ROAD_CENTERS[j];
 if(dressed(i,j)&&i!==METRO_ROAD)for(let dz=18;dz<GAPS[j]-14;dz+=12){
  const sag=k=>7.9-1.15*(1-(k/11.6)**2);
  for(const s of [-1,1])boxes.push({w:.1,h:8,d:.1,x:x0+s*11.65,y:4,z:z0+dz,c:'#7c6b4c'});
  for(let n=0;n<16;n++){const k=-11+n*22/15,c=BRIGHT[(n+i+j)%6];if(kind==='boishakh')boxes.push({w:.62,h:.62,d:.04,x:x0+k,y:sag(k)-.3,z:z0+dz,rz:Math.PI/4,c});else bulbs.push({w:.24,h:.24,d:.24,x:x0+k,y:sag(k),z:z0+dz,c});}
  if(kind==='eid')moons.push({w:1.5,h:1.5,d:1,x:x0,y:5.9,z:z0+dz,rz:.5,c:'#ffd877'});
 }
 if(kind==='boishakh'&&(i+j)%3===0){
  // An alpana painted on the junction.
  const flat=(r,x,z,y,c,stretch=1,ry=0)=>discs.push({w:r*2,h:r*2*stretch,d:1,x:x0+x,y,z:z0+z,rx:-Math.PI/2,rz:ry,c});
  flat(6.4,0,0,.1,'#f3efe0');flat(6,0,0,.104,'#b8392f');flat(4.5,0,0,.108,'#f3efe0');flat(4.2,0,0,.112,'#e8a92d');flat(1.5,0,0,.12,'#b8392f');flat(.8,0,0,.124,'#f3efe0');
  for(let k=0;k<12;k++){const a=k*Math.PI/6;flat(.55,Math.sin(a)*2.8,Math.cos(a)*2.8,.118,k%2?'#f3efe0':'#2f7f68',2,a);flat(.4,Math.sin(a)*5.2,Math.cos(a)*5.2,.11,'#f3efe0');}
 }
 return {boxes,discs,bulbs,moons};
}
function crescent(){const s=new THREE.Shape();s.absarc(0,0,.5,.55,Math.PI*2-.55,false);s.absarc(.24,0,.33,Math.PI*2-.9,.9,true);return new THREE.ShapeGeometry(s,18);}
export class Scenery{
 constructor(scene,compact=false){
  this.scene=scene;this.time=40;this.festival=null;this.key='';this.near=0;
  this.trains=[0,1].map(()=>{const g=metroTrain();g.position.y=DECK;scene.add(g);return g;});
  this.boats=Array.from({length:compact?5:9},(_,n)=>{const g=boatModel(['#8a4a32','#2f6f8f','#3f7a4e'][n%3]);g.visible=false;scene.add(g);return g;});
  this.riverBoats=Array.from({length:compact?3:5},(_,n)=>{const g=boatModel(['#3f7a4e','#8a4a32','#b98a35'][n%3]);g.scale.setScalar(1.7);scene.add(g);return g;});
  const river=new THREE.Mesh(new THREE.PlaneGeometry(RIVER+1,CITY_SPAN+700),new THREE.MeshStandardMaterial({color:'#4b8f9c',roughness:.25,metalness:.1}));river.rotation.x=-Math.PI/2;river.position.set((WORLD_MIN+BANK)/2-.5,-.05,mid);scene.add(river);this.river=river;
  const bank=(geometry,count,material)=>{const m=new THREE.InstancedMesh(geometry,material,count);m.count=0;m.frustumCulled=false;scene.add(m);return m;},plain=new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.85,side:THREE.DoubleSide});
  this.glow=new THREE.MeshStandardMaterial({color:'#ffffff',emissive:'#ffc36b',emissiveIntensity:.25,roughness:.5,side:THREE.DoubleSide});
  this.banks={boxes:bank(new THREE.BoxGeometry(1,1,1),4200,plain),discs:bank(new THREE.CircleGeometry(.5,24),900,new THREE.MeshStandardMaterial({color:'#ffffff',roughness:1,polygonOffset:true,polygonOffsetFactor:-2})),bulbs:bank(new THREE.SphereGeometry(.5,8,6),4200,this.glow),moons:bank(crescent(),260,this.glow)};
 }
 dress(kind){if(kind===this.festival)return;this.festival=kind;this.key='';}
 decorate(chunks){
  for(const [name,mesh]of Object.entries(this.banks)){const items=[];if(this.festival)for(const b of chunks)items.push(...festiveParts(this.festival,b.i,b.j)[name]);
   mesh.count=Math.min(items.length,mesh.instanceMatrix.count);for(let n=0;n<mesh.count;n++){const p=items[n];pose.position.set(p.x,p.y,p.z);pose.rotation.set(p.rx||0,0,p.rz||0);pose.scale.set(p.w,p.h,p.d);pose.updateMatrix();mesh.setMatrixAt(n,pose.matrix);mesh.setColorAt(n,paint(p.c));}
   mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;}
 }
 /** Returns how loud a passing train is, from 0 to 1. */
 update(dt,focus,city,night=0){
  this.time+=dt;this.glow.emissiveIntensity=.25+night*1.3;const key=city.key+':'+this.festival;if(key!==this.key){this.key=key;this.decorate([...city.chunks.values()]);this.ponds=[...city.chunks.values()].filter(b=>b.type==='pond');}
  let loud=0;this.trains.forEach((g,n)=>{const t=trainAt(this.time,n);g.position.x=t.x;g.position.z=t.z;const d=Math.hypot(t.x-focus.x,t.z-focus.z);g.visible=d<230;if(t.moving)loud=Math.max(loud,1-d/75);});
  this.boats.forEach((g,n)=>{const b=this.ponds[n];g.visible=Boolean(b);if(!b)return;const a=this.time*.16+b.i*1.7+b.j,cx=midOf(b.i),cz=midOf(b.j),r=Math.min(GAPS[b.i],GAPS[b.j])/2-19.4;g.position.set(cx+Math.sin(a)*r,.36+Math.sin(this.time*1.6+n)*.03,cz+Math.cos(a)*r);g.rotation.set(0,a+Math.PI/2,Math.sin(this.time*1.3+n)*.03);});
  const close=focus.x<WORLD_MIN+170&&focus.x>BANK-190;this.river.visible=close;this.riverBoats.forEach((g,n)=>{g.visible=close;if(!close)return;const way=n%2?1:-1,span=300,z=((n*71+way*this.time*(2.2+n*.35)-focus.z)%span+span*1.5)%span-span/2;g.position.set(WORLD_MIN-52-n*6,-.05+Math.sin(this.time*1.2+n)*.05,focus.z+z);g.rotation.set(0,way>0?0:Math.PI,Math.sin(this.time+n)*.03);});
  return Math.max(0,loud);
 }
}
