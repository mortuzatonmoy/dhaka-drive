// Draws many people and vehicles in a few calls: every shape they share becomes one batch, and only those in view are sent.
import * as THREE from './vendor/three.module.js';
import {gloss,pane} from './shapes.js?v=dhaka-13';
const cloth=new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.82,vertexColors:true}),plain=new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.88}),lacquer=gloss(new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.62,vertexColors:true})),glass=gloss(pane.clone(),'glass');
const dress=m=>m.material.map?m.material:m.material.transparent?glass:m.geometry.attributes.gloss?lacquer:m.geometry.attributes.color?cloth:plain;
/** Is something at p worth drawing? eye is {x,z,yaw}: near things always are (they cast shadows), far ones only in front. */
export function inView(p,eye,reach=150){if(!eye)return true;const dx=p.x-eye.x,dz=p.z-eye.z,d=Math.hypot(dx,dz);return d<34||d<reach&&dx*Math.sin(eye.yaw)+dz*Math.cos(eye.yaw)>d*.42;}
export class Batches{
 /** owners: [{group, ...}]; every mesh below a group belongs to that owner. */
 constructor(scene,owners,groupOf=o=>o.group){
  const sets=new Map();for(const a of owners)groupOf(a).traverse(m=>{if(!m.isMesh)return;const key=m.geometry.userData.key||m.geometry.type+JSON.stringify(m.geometry.parameters);if(!sets.has(key))sets.set(key,{geometry:m.geometry,material:dress(m),parts:[]});sets.get(key).parts.push({m,a});});
  this.list=[...sets.values()].map(({geometry,material,parts})=>{const mesh=new THREE.InstancedMesh(geometry,material,parts.length);mesh.castShadow=material!==glass&&!material.map;mesh.receiveShadow=true;mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);const c=new Float32Array(parts.length*3);mesh.instanceColor=new THREE.InstancedBufferAttribute(c,3);mesh.instanceColor.setUsage(THREE.DynamicDrawUsage);mesh.count=0;scene.add(mesh);return {mesh,parts};});
 }
 /** Send what is wanted this frame. `shown` answers for an owner. */
 draw(shown){for(const {mesh,parts}of this.list){const M=mesh.instanceMatrix.array,C=mesh.instanceColor.array;let n=0;for(const {m,a}of parts){if(!shown(a))continue;const e=m.matrixWorld.elements,k=n*16,c=m.material.map?null:m.material.color;for(let i=0;i<16;i++)M[k+i]=e[i];C[n*3]=c?c.r:1;C[n*3+1]=c?c.g:1;C[n*3+2]=c?c.b:1;n++;}mesh.count=n;mesh.visible=n>0;mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true;}}
}
