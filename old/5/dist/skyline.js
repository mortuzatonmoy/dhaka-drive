// The rest of the city, seen from afar: plain blocks with windows that light up at night, and tree crowns.
import * as THREE from '../../../dist/vendor/three.module.js';
import {ROAD_CENTERS,GRID_SIZE,midOf,blockIndex} from './city-layout.js?v=dhaka-22';
import {makeBlock} from './city-world.js?v=dhaka-22';
import {crownOf} from './trees.js?v=dhaka-22';
import {painted} from './surface.js?v=dhaka-22';
/** Only what shows from a distance: big bodies and crowns of trees. */
export function outline(block){return {bodies:block.cubes.concat(block.glows).filter(c=>c.h>2.4&&Math.max(c.w,c.d)>3&&Math.min(c.w,c.d)>2&&!c.rx).concat(block.cylinders.filter(c=>c.w>.6&&c.h>6).map(c=>({...c,w:c.w*1.7,d:c.d*1.7}))),smokes:block.smokes||[],crowns:block.leaves.filter(l=>l.w>1.3).concat(block.trees.map(crownOf))};}
const pose=new THREE.Object3D(),tone=new THREE.Color();
export class Skyline{
 constructor(scene,compact=false){
  this.compact=compact;this.cache=new Map();this.key='';this.pending=[];this.wait=0;const far=painted(new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.95}),'far'),leaf=new THREE.MeshStandardMaterial({color:'#ffffff',roughness:1}),bank=(g,m,n)=>{const q=new THREE.InstancedMesh(g,m,n);q.count=0;q.frustumCulled=false;scene.add(q);return q;};
  this.bodies=bank(new THREE.BoxGeometry(1,1,1),far,compact?3200:7500);this.crowns=bank(new THREE.IcosahedronGeometry(1,0),leaf,compact?1200:3000);
 }
 /** Work out the outlines that are still missing, a few at a time so that no frame waits. */
 think(n){let done=0;while(this.pending.length&&done<n){const {i,j,k}=this.pending.shift();if(this.cache.has(k))continue;this.cache.set(k,outline(makeBlock(i,j,true)));done++;}if(done)this.stale=true;return done;}
 update(dt,p,near,reach,budget=1){
  const ci=blockIndex(p.x),cj=blockIndex(p.z),key=ci+':'+cj+':'+near.size+':'+Math.round(reach/60);this.wait-=dt;
  if(key!==this.key){this.key=key;this.stale=true;this.seen=[];for(let i=0;i<GRID_SIZE-1;i++){const dx=Math.max(ROAD_CENTERS[i]-p.x,p.x-ROAD_CENTERS[i+1],0);if(dx>reach)continue;for(let j=0;j<GRID_SIZE-1;j++){const dz=Math.max(ROAD_CENTERS[j]-p.z,p.z-ROAD_CENTERS[j+1],0);if(dz<reach&&Math.hypot(dx,dz)<reach)this.seen.push({i,j,k:i+':'+j,d:Math.hypot(midOf(i)-p.x,midOf(j)-p.z)});}}
   this.seen.sort((a,b)=>a.d-b.d);this.pending=this.seen.filter(b=>!this.cache.has(b.k)&&!near.has(b.k));if(this.cache.size>900)for(const k of [...this.cache.keys()].slice(0,300))if(!this.seen.some(b=>b.k===k))this.cache.delete(k);}
  this.think(budget);if(!this.stale||this.wait>0)return;this.stale=false;this.wait=.25;
  let a=0,b=0;const put=(mesh,n,c)=>{pose.position.set(c.x,c.y,c.z);pose.rotation.set(0,c.ry||0,0);pose.scale.set(c.w,c.h,c.d);pose.updateMatrix();mesh.setMatrixAt(n,pose.matrix);mesh.setColorAt(n,tone.set(c.c||'#b8b4a6'));};
  for(const s of this.seen){if(near.has(s.k))continue;const o=this.cache.get(s.k);if(!o)continue;for(const c of o.bodies)if(a<this.bodies.instanceMatrix.count)put(this.bodies,a++,c);for(const c of o.crowns)if(b<this.crowns.instanceMatrix.count)put(this.crowns,b++,c);}
  this.bodies.count=a;this.crowns.count=b;for(const m of [this.bodies,this.crowns]){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;}
 }
 show(v){this.bodies.visible=this.crowns.visible=v;}
}
