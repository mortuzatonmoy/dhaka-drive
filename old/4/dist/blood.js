// A little stylised blood when somebody is run over: a few drops in the air and a small stain that fades.
import * as THREE from '../../../dist/vendor/three.module.js';
import {groundHeight,sideOf} from './outlands.js?v=dhaka-14';
/** How much: nothing for a stumble, a few drops for a knock, at most a small stain. */
export const bleeding=speed=>speed<4?null:{drops:Math.min(12,3+Math.round(speed*.55)),stain:Math.min(.62,.16+speed*.024)};
const LAST=32;
export class Blood{
 constructor(scene,drops=36,stains=14){
  const ball=new THREE.SphereGeometry(.035,5,4),wet=new THREE.MeshStandardMaterial({color:'#8e1512',roughness:.35});this.scene=scene;this.n=this.k=0;
  this.drops=Array.from({length:drops},()=>{const m=new THREE.Mesh(ball,wet);m.visible=false;scene.add(m);return {m,v:new THREE.Vector3(),life:0};});
  // Uneven edges, so no two stains look the same once turned.
  this.stains=Array.from({length:stains},(_,q)=>{const s=new THREE.Shape(),n=40;for(let i=0;i<=n;i++){const a=i/n*Math.PI*2,r=.78+.2*Math.sin(a*2+q)+.12*Math.sin(a*5+q*2)+.05*Math.sin(a*9+q),i0=i===n?0:i,b=i0/n*Math.PI*2,x=Math.cos(b)*r,y=Math.sin(b)*r;i?s.lineTo(x,y):s.moveTo(x,y);}const m=new THREE.Mesh(new THREE.ShapeGeometry(s),new THREE.MeshStandardMaterial({color:'#6d100e',roughness:.5,transparent:true,opacity:0,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));m.rotation.x=-Math.PI/2;m.visible=false;m.receiveShadow=true;scene.add(m);return {m,age:LAST,size:0};});
 }
 floor(x,z){return groundHeight(x,z)+(sideOf({x,z})==='city'?.085:.05);}
 /** push is the direction the body was thrown. pavement raises the stain onto the kerb. */
 spill(x,z,speed,push={x:0,z:0},raised=0){
  const b=bleeding(speed);if(!b)return;const l=Math.hypot(push.x,push.z)||1,dx=push.x/l,dz=push.z/l,fast=Math.min(5,speed*.3);
  for(let i=0;i<b.drops;i++){const d=this.drops[this.n++%this.drops.length];d.m.visible=true;d.life=2.5;d.floor=this.floor(x,z)+raised;d.m.scale.setScalar(.6+Math.random()*.9);d.m.position.set(x,.8+Math.random()*.5+groundHeight(x,z),z);d.v.set(dx*fast*Math.random()+(Math.random()-.5)*2,1+Math.random()*2.4,dz*fast*Math.random()+(Math.random()-.5)*2);}
 }
 /** Where the body comes down. */
 land(x,z,speed,raised=0){const b=bleeding(speed);if(!b)return;this.stain(x,z,b.stain,raised);if(speed>9)this.stain(x+Math.random()*1.4-.7,z+Math.random()*1.4-.7,b.stain*.35,raised);}
 stain(x,z,size,raised=0){const s=this.stains[this.k++%this.stains.length];s.age=0;s.size=size;s.m.visible=true;s.m.position.set(x,this.floor(x,z)+raised+.004*(this.k%4),z);s.m.rotation.z=Math.random()*6;}
 clear(){for(const d of this.drops){d.life=0;d.m.visible=false;}for(const s of this.stains){s.age=LAST;s.m.visible=false;}}
 update(dt){
  for(const d of this.drops){if(d.life<=0)continue;d.life-=dt;d.v.y-=9.8*dt;d.m.position.addScaledVector(d.v,dt);if(d.m.position.y<d.floor){d.m.position.y=d.floor;d.v.set(0,0,0);d.m.scale.y=.2;}if(d.life<=0)d.m.visible=false;}
  for(const s of this.stains){if(s.age>=LAST)continue;s.age+=dt;s.m.scale.setScalar(s.size*Math.min(1,.35+s.age*.9));s.m.material.opacity=.82*Math.min(1,Math.max(0,(LAST-s.age)/10));if(s.age>=LAST)s.m.visible=false;}
 }
}
