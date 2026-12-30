// Petals and dry leaves that come down from the trees near the player.
import * as THREE from '../../../dist/vendor/three.module.js';
import {CROWN} from './trees.js?v=dhaka-22';
const pose=new THREE.Object3D(),tone=new THREE.Color();
export class Drift{
 constructor(scene,compact=false,rng=Math.random){
  this.rng=rng;this.season=null;this.time=0;const n=compact?36:90;this.bits=Array.from({length:n},()=>({life:0,x:0,y:-9,z:0,s:1,a:0}));
  this.mesh=new THREE.InstancedMesh(new THREE.PlaneGeometry(.11,.08),new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.9,side:THREE.DoubleSide}),n);this.mesh.frustumCulled=false;this.mesh.count=0;for(let i=0;i<n;i++)this.mesh.setColorAt(i,tone.set('#ffffff'));scene.add(this.mesh);
 }
 /** trees: what stands near the player, as {kind,x,y,z,w}. */
 update(dt,p,trees){
  const s=this.season;this.time+=dt;if(!s||!(s.petals||s.leaves>.3)||!trees.length&&!this.mesh.count){this.mesh.count=0;return 0;}
  let live=0;this.bits.forEach((b,i)=>{
   if(b.life<=0){if(trees.length&&this.rng()<dt*1.6){const t=trees[Math.floor(this.rng()*trees.length)],red=t.kind==='krishna';if(red?this.rng()<s.petals:t.kind!=='palm'&&this.rng()<s.leaves*.6){const c=CROWN[t.kind],a=this.rng()*6.28,r=Math.sqrt(this.rng())*c.r*t.w;Object.assign(b,{life:1,x:t.x+Math.cos(a)*r,z:t.z+Math.sin(a)*r,y:t.y+c.y*t.w*.9,floor:t.y+.18,a:this.rng()*6.28,v:.6+this.rng()*.5});this.mesh.setColorAt(i,tone.set(red?['#e2431f','#f0602a'][i%2]:['#a8763a','#b98f45','#8a5a30'][i%3]));this.mesh.instanceColor.needsUpdate=true;}}}
   else{const t=this.time*2.2+b.a;if(b.y>b.floor){b.y-=b.v*dt*(.8+.3*Math.sin(t*1.3));b.x+=(Math.sin(t)*.7+.35)*dt;b.z+=Math.cos(t*.8)*.6*dt;}else b.life-=dt*.25;}
   const on=b.life>0;if(on)live++;pose.position.set(b.x,b.y,b.z);if(b.y>(b.floor??0))pose.rotation.set(this.time*2.4+b.a,b.a,this.time*1.7);else pose.rotation.set(-Math.PI/2,0,b.a);pose.scale.setScalar(on?Math.min(1,b.life*3):0);pose.updateMatrix();this.mesh.setMatrixAt(i,pose.matrix);});
  this.mesh.count=this.bits.length;this.mesh.instanceMatrix.needsUpdate=true;return live;
 }
}
