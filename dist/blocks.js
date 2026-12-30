// Boxes and other fixed pieces of the city, kept ready block by block. Only blocks in front of the player are sent to the
// graphics card, and small pieces only when they are near enough to be seen.
import * as THREE from './vendor/three.module.js';
import {FLAT,PIECES,pieceShape,pieceMaterial} from './facade.js?v=dhaka-27';
import {TREES,treeShape,treeMaterial} from './trees.js?v=dhaka-27';
import {midOf} from './city-layout.js?v=dhaka-27';
const pose=new THREE.Object3D(),colors=new Map(),tone=c=>{if(!colors.has(c))colors.set(c,new THREE.Color(c));return colors.get(c);};
const WHITE='#ffffff';
/** Room for this many pieces at first; a bank takes more memory only when it has more to show. */
const START=256;
export class BlockBank{
 /** pick takes the pieces out of a block; near limits how far away its blocks may be. */
 constructor(scene,geometry,material,most,pick,{near=Infinity,from=-1,shadow=true,kind=null}={}){this.kind=kind;this.on=true;this.pick=pick;this.near=near;this.from=from;this.cache=new WeakMap();this.most=most;const capacity=Math.min(most,START);const m=this.mesh=new THREE.InstancedMesh(geometry,material,capacity);m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(capacity*3),3);m.instanceColor.setUsage(THREE.DynamicDrawUsage);m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.count=0;m.castShadow=shadow;m.receiveShadow=true;m.frustumCulled=false;scene.add(m);}
 ready(block){let q=this.cache.get(block);if(q)return q;const items=this.pick(block)||[],m=new Float32Array(items.length*16),c=new Float32Array(items.length*3);items.forEach((p,i)=>{pose.position.set(p.x,p.y,p.z);pose.rotation.set(p.rx||0,p.ry||0,p.rz||0);pose.scale.set(p.w,p.h,p.d);pose.updateMatrix();m.set(pose.matrix.elements,i*16);const k=tone(p.c||WHITE);c[i*3]=k.r;c[i*3+1]=k.g;c[i*3+2]=k.b;});this.cache.set(block,q={m,c,n:items.length});return q;}
 /** Make room for n pieces. */
 grow(n){const mesh=this.mesh;if(n<=mesh.instanceMatrix.count)return;if(n>this.most)throw Error('City instance capacity exceeded');const size=Math.min(this.most,Math.ceil(n*1.35));mesh.dispose();for(const [k,w]of [['instanceMatrix',16],['instanceColor',3]]){mesh[k]=new THREE.InstancedBufferAttribute(new Float32Array(size*w),w);mesh[k].setUsage(THREE.DynamicDrawUsage);}}
 show(blocks){const {mesh}=this;if(this.on){let need=0;for(const {b,d}of blocks)if(d<=this.near&&d>this.from)need+=this.ready(b).n;this.grow(need);}const M=mesh.instanceMatrix.array,C=mesh.instanceColor.array;let n=0;if(this.on)for(const {b,d}of blocks){if(d>this.near||d<=this.from)continue;const q=this.ready(b);M.set(q.m,n*16);C.set(q.c,n*3);n+=q.n;}mesh.count=n;mesh.visible=n>0;mesh.instanceMatrix.clearUpdateRanges();mesh.instanceColor.clearUpdateRanges();mesh.instanceMatrix.addUpdateRange(0,n*16);mesh.instanceColor.addUpdateRange(0,n*3);mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true;}
}
/** The loaded blocks worth sending for this eye {x,z,yaw,h}: everything close by, and whatever lies in a wide cone ahead. */
export function inFront(chunks,eye){
 const out=[];for(const b of chunks.values()){if(!eye){out.push({b,d:0});continue;}const dx=(b.cx??midOf(b.i))-eye.x,dz=(b.cz??midOf(b.j))-eye.z,d=Math.hypot(dx,dz);if(d>78&&(eye.h||0)<22){const s=Math.sin(eye.yaw),c=Math.cos(eye.yaw),ahead=dx*s+dz*c,side=Math.abs(dx*c-dz*s);if(ahead<-52||side>Math.max(0,ahead)*1.75+62)continue;}out.push({b,d});}
 return out.sort((p,q)=>p.d-q.d);
}
/** Banks for every kind of tree: leafy ones close by, plain ones beyond `reach`. */
export function treeBanks(scene,reach,most,shadow=true){return TREES.flatMap(kind=>{const pick=b=>b.trees.filter(t=>t.kind===kind);return [new BlockBank(scene,treeShape(kind,true),treeMaterial,most,pick,{near:reach,shadow}),new BlockBank(scene,treeShape(kind,false),treeMaterial,most,pick,{from:reach,shadow:false})];});}
const FINE=new Set(['litter','petals','blot','rubble','manhole','slab','hole','grass','wildflower','lily','hyacinth','bill']);
/** Banks for grilles, clothes and mouldings, which only show from nearby. */
export function pieceBanks(scene,near,most,shadow){return PIECES.map(kind=>new BlockBank(scene,pieceShape(kind),pieceMaterial(kind),most,b=>b.pieces.filter(p=>p.kind===kind),{near:FINE.has(kind)?near*.72:near,shadow:shadow&&!FLAT.has(kind),kind}));}
/** Has the eye moved or turned enough for a new choice? */
export const moved=(a,b)=>!a||!b||Math.hypot(a.x-b.x,a.z-b.z)>7||Math.abs(Math.atan2(Math.sin(a.yaw-b.yaw),Math.cos(a.yaw-b.yaw)))>.16||(a.h||0)<22!==(b.h||0)<22;
