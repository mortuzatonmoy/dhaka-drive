// Draws many people and vehicles in a few calls: every shape they share becomes one batch, and only those in view are sent.
import * as THREE from './vendor/three.module.js';
import {gloss,lacquer as varnish,pane} from './shapes.js?v=dhaka-25';
import {textured} from './pbr.js?v=dhaka-25';
import {wearing} from './human.js?v=dhaka-25';
import {FarField} from './low.js?v=dhaka-25';
const cloth=textured(new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.86,vertexColors:true}),'cloth',26,.006),plain=new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.88}),lacquer=varnish({color:'#ffffff'}),glass=gloss(pane.clone(),'glass');
const dress=m=>m.material.map?m.material:m.material.transparent?glass:m.geometry.attributes.gloss?lacquer:m.geometry.attributes.color?cloth:plain;
/** Is something at p worth drawing? eye is {x,z,yaw}: near things always are (they cast shadows), far ones only in front. */
export function inView(p,eye,reach=150){if(!eye)return true;const dx=p.x-eye.x,dz=p.z-eye.z,d=Math.hypot(dx,dz);return d<34||d<reach&&dx*Math.sin(eye.yaw)+dz*Math.cos(eye.yaw)>d*.42;}
/** Far enough for a stand-in? People shrink sooner than vehicles; `near` is the distance for a person. */
export const isFar=(p,eye,near)=>Boolean(eye)&&Math.hypot(p.x-eye.x,p.z-eye.z,(eye.h||0))>near;
/** A living face: eyes that blink, lips that move, brows that show the mood. iFace is (blink, mouth, mood). */
const faces=new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.58,vertexColors:true});
faces.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float feat;attribute vec3 iFace;').replace('#include <begin_vertex>',`#include <begin_vertex>
if(feat>.5){if(feat<1.5){float y=.173;transformed.y=y+(transformed.y-y)*(1.-.93*iFace.x)*(1.-.22*abs(iFace.z));transformed.z-=.006*iFace.x;}
else if(feat<2.5){float low=step(transformed.y,.0885);transformed.y-=low*iFace.y*.017;transformed.y+=abs(transformed.x)*iFace.z*.3-.0025*iFace.z;transformed.x*=1.+.16*max(iFace.z,0.)-.2*iFace.y;}
else{float inner=1.-clamp(abs(transformed.x)/.052,0.,1.);transformed.y+=iFace.z<0.?iFace.z*(.022*inner-.004):iFace.z*.003;}}`);};faces.customProgramCacheKey=()=>'faces';
/** What a face shows now, from the state of its owner. out: [blink, mouth, mood]. */
export function faceOf(a,time,out=[0,0,0]){
 if(a.dead){out[0]=1;out[1]=.25;out[2]=-.2;return out;}
 const seed=(a.phase0??=Math.random()*20),t=time+seed,c=a.chat,b=(t%(2.6+seed*.17))/.16;out[0]=b<1?Math.sin(b*Math.PI):0;const talking=c&&time<(c.speak||0)||a.speaking>time||a.gossip,cross=a.fight||a.brawl||c?.angry>time||a.gawk?.angry,scared=a.flee>time||a.flee?.until>time||a.crash||a.reel;
 out[1]=scared?.85:talking?Math.max(0,Math.sin(t*13)*.55+Math.sin(t*7.3)*.45):cross?.18:0;out[2]=cross?-1:scared?-.45:c?.wave>time||c?.happy?1:talking?.35:.12+.3*Math.sin(seed*3);return out;
}
const look3=[0,0,0];
export class Batches{
 /** owners: [{group, ...}]; every mesh below a group belongs to that owner. */
 constructor(scene,owners,groupOf=o=>o.group){
  this.groupOf=groupOf;for(const a of owners)(a.driver||a.rider)?.group?.traverse?.(m=>{m.userData.man=true;});this.far=new FarField(scene,owners);  const sets=new Map();for(const a of owners)groupOf(a).traverse(m=>{if(!m.isMesh)return;const key=m.geometry.userData.key||m.geometry.type+JSON.stringify(m.geometry.parameters);if(!sets.has(key))sets.set(key,{geometry:m.geometry,material:dress(m),parts:[]});sets.get(key).parts.push({m,a});});
  this.list=[...sets.values()].map(({geometry,material,parts})=>{const mesh=new THREE.InstancedMesh(geometry,material,parts.length);mesh.castShadow=material!==glass&&!material.map;mesh.receiveShadow=true;mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);const c=new Float32Array(parts.length*3);mesh.instanceColor=new THREE.InstancedBufferAttribute(c,3);mesh.instanceColor.setUsage(THREE.DynamicDrawUsage);mesh.count=0;scene.add(mesh);let face=null;if(geometry.userData.face){mesh.geometry=geometry.clone();mesh.material=faces;face=new THREE.InstancedBufferAttribute(new Float32Array(parts.length*3),3);face.setUsage(THREE.DynamicDrawUsage);mesh.geometry.setAttribute('iFace',face);}let flex=null;if(geometry.userData.flex){if(!face)mesh.geometry=geometry.clone();flex=new THREE.InstancedBufferAttribute(new Float32Array(parts.length*2),2);flex.setUsage(THREE.DynamicDrawUsage);mesh.geometry.setAttribute('iFlex',flex);}return {mesh,parts,face,flex};});
 }
 /** Send what is wanted this frame. `shown` answers for an owner. */
 draw(shown,distant=()=>false,time=0){const away=a=>Boolean(a.stand)&&shown(a)&&distant(a);this.far.draw(away,this.groupOf);for(const {mesh,parts,face,flex}of this.list){const M=mesh.instanceMatrix.array,C=mesh.instanceColor.array;let n=0;for(const {m,a}of parts){if(!shown(a)||away(a)||m.userData.cloak&&!wearing.shawl||a.empty&&m.userData.man)continue;if(face){faceOf(a,time,look3);face.array.set(look3,n*3);}if(flex){const j=m.userData.joint;flex.array[n*2]=j?j.o.rotation.x:0;flex.array[n*2+1]=j?j.side:0;}const e=m.matrixWorld.elements,k=n*16,c=m.material.map?null:m.material.color;for(let i=0;i<16;i++)M[k+i]=e[i];const ash=a.burnt?.09:1;C[n*3]=(c?c.r:1)*ash;C[n*3+1]=(c?c.g:1)*ash;C[n*3+2]=(c?c.b:1)*ash;n++;}mesh.count=n;mesh.visible=n>0;mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true;if(face)face.needsUpdate=true;if(flex)flex.needsUpdate=true;}}
}
