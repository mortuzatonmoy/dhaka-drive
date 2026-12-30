// Shops keep hours: the shutters roll down one after another in the evening and go up again in the morning.
import * as THREE from '../../../dist/vendor/three.module.js';
import {assemble,PAINT} from './shapes.js?v=dhaka-22';
const SHOPS=new Set(['shop','cafe','salon','cyber','depot','office']),COLORS=['#7f8f8c','#5f7f94','#8d6f5a','#6f8a6c','#9aa3a0'],M=new THREE.Matrix4(),Q=new THREE.Quaternion(),P=new THREE.Vector3(),S=new THREE.Vector3(),UP=new THREE.Vector3(0,1,0),C=new THREE.Color();
export const keepsHours=d=>SHOPS.has(d.room)&&!d.site&&!d.lane;
/** Opening and closing time of one shop, in hours. Eating places stay open longest. */
export function hoursOf(d){const n=(d.seed*7)%10;return d.room==='office'?{open:8.5,close:18.5+n*.1}:{open:6.8+(d.seed%7)*.25,close:(d.room==='cafe'?23:21.3)+n*(d.room==='cafe'?.08:.2)};}
export function isShut(d,hour){if(!keepsHours(d)||hour===undefined)return false;const h=hoursOf(d);return hour<h.open||hour>=h.close;}
export class Shutters{
 constructor(scene,max=1400){this.key='';this.list=[];this.dirty=true;this.sound=null;const g=new THREE.Group(),m=assemble(g,'shutter',k=>{k.box(1,1,.03,0,-.5,0,PAINT);for(let n=0;n<11;n++)k.box(1,.045,.05,0,-.045-n*.09,.02,PAINT);k.box(1,.05,.09,0,-.985,.01,'#3a4244');})[0];this.meshes=g.children.map(o=>{const i=new THREE.InstancedMesh(o.geometry,o.material,max);i.count=0;i.receiveShadow=true;i.frustumCulled=false;i.setColorAt(0,C.set('#fff'));i.userData.paint=o.geometry.userData.key.endsWith('paint');scene.add(i);return i;});this.max=max;}
 update(dt,city,hour,p){
  this.sound=null;if(city.key!==this.key){this.key=city.key;const old=new Map(this.list.map(o=>[o.id,o]));this.list=[];for(const d of city.doors){if(!d.face||!keepsHours(d))continue;const id=d.seed+':'+d.room;this.list.push(old.get(id)||{id,d,k:isShut(d,hour)?1:0});}this.dirty=true;}
  for(const o of this.list){const to=isShut(o.d,hour)?1:0;if(o.k===to)continue;const near=Math.hypot(o.d.x-p.x,o.d.z-p.z),was=o.k;o.k=near>75?to:Math.max(0,Math.min(1,o.k+Math.sign(to-o.k)*dt*.55));this.dirty=true;if(near<28&&(was===0||was===1))this.sound={x:o.d.x,z:o.d.z,near};}
  if(!this.dirty)return;this.dirty=false;let n=0;
  for(const {d,k}of this.list)for(const [lx,w,top]of d.face.wide?[[0,1.4,2.3],[-2.28,2.95,2.36],[2.28,2.95,2.36]]:[[0,1.4,2.3]]){if(n>=this.max)break;const h=Math.max(.07,(top-.24)*k),s=Math.sin(d.yaw),c=Math.cos(d.yaw),out=lx?.25:.14;M.compose(P.set(d.face.x+lx*c+out*s,top,d.face.z-lx*s+out*c),Q.setFromAxisAngle(UP,d.yaw),S.set(w,h,1));for(const m of this.meshes){m.setMatrixAt(n,M);m.setColorAt(n,C.set(m.userData.paint?COLORS[d.seed%5]:'#ffffff'));}n++;}
  for(const m of this.meshes){m.count=n;m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;}
 }
}
