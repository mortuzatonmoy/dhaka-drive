// Bits that come off cars, dents left behind, and burst tyres.
import * as THREE from '../../../dist/vendor/three.module.js';
import {groundHeight} from './outlands.js?v=dhaka-14';
const cube=new THREE.BoxGeometry(1,1,1),dark=new THREE.MeshStandardMaterial({color:'#1a2224',roughness:.9});
const BODY=new Set(['car','gt','storm','police','rab','ambulance','leguna','bus','cng']);
/** Parts a vehicle can lose. x and z are fractions of its half width and half length. */
export const PARTS={front:{size:[1.7,.2,.16],x:0,y:.56,z:1,name:'সামনের বাম্পার'},back:{size:[1.7,.2,.16],x:0,y:.56,z:-1,name:'পেছনের বাম্পার'},hood:{size:[1.4,.07,1],x:0,y:.86,z:.68,name:'বনেট'},left:{size:[.09,.72,1],x:1,y:.86,z:.06,name:'দরজা'},right:{size:[.09,.72,1],x:-1,y:.86,z:.06,name:'দরজা'}};
export const canLose=kind=>BODY.has(kind);
/** Which part goes next after a knock from a direction, given what is already missing. The normal points from the obstacle to the car. */
export function nextPart(car,normal,lost){const a=-(normal.x*Math.sin(car.yaw)+normal.z*Math.cos(car.yaw)),s=-(normal.x*Math.cos(car.yaw)-normal.z*Math.sin(car.yaw)),order=Math.abs(a)>=Math.abs(s)?a>0?['front','hood','left','right']:['back','right','left']:s>0?['left','front','hood']:['right','back','hood'];return order.find(p=>!lost.includes(p))||null;}
export class Debris{
 constructor(scene,max=26){this.scene=scene;this.next=0;this.list=Array.from({length:max},()=>{const m=new THREE.Mesh(cube,new THREE.MeshStandardMaterial({roughness:.7}));m.castShadow=true;m.visible=false;scene.add(m);return {m,life:0,v:new THREE.Vector3(),spin:new THREE.Vector3(),floor:0};});}
 throw(x,y,z,size,color,push={x:0,z:0}){const d=this.list[this.next++%this.list.length];d.m.material.color.set(color);d.m.scale.set(...size);d.m.position.set(x,y,z);d.m.rotation.set(Math.random()*3,Math.random()*6,0);d.m.visible=true;d.life=11;d.v.set(push.x+(Math.random()-.5)*4,3+Math.random()*3.5,push.z+(Math.random()-.5)*4);d.spin.set(Math.random()*12-6,Math.random()*8-4,Math.random()*12-6);d.floor=Math.min(...size)/2+.1;}
 /** A named part flies off a car. */
 part(car,id,color,y0=0){const p=PARTS[id],s=Math.sin(car.yaw),c=Math.cos(car.yaw),x=p.x*car.hx,z=p.z*car.hz;this.throw(car.x+x*c+z*s,y0+p.y,car.z-x*s+z*c,p.size,color,{x:(x*c+z*s)*1.4+s*car.speed*.6,z:(-x*s+z*c)*1.4+c*car.speed*.6});}
 update(dt){for(const d of this.list){if(d.life<=0)continue;d.life-=dt;if(d.life<=0){d.m.visible=false;continue;}d.v.y-=13*dt;d.m.position.addScaledVector(d.v,dt);const g=groundHeight(d.m.position.x,d.m.position.z)+d.floor;if(d.m.position.y<g){d.m.position.y=g;if(Math.abs(d.v.y)>1.6){d.v.y*=-.32;d.v.x*=.6;d.v.z*=.6;d.spin.multiplyScalar(.5);}else{d.v.set(0,0,0);d.spin.set(0,0,0);d.m.rotation.x*=.8;d.m.rotation.z*=.8;}}d.m.rotation.x+=d.spin.x*dt;d.m.rotation.y+=d.spin.y*dt;d.m.rotation.z+=d.spin.z*dt;}}
}
/** Mark a vehicle's model where a part is missing. */
export function scar(v,id){const p=PARTS[id],m=new THREE.Mesh(cube,dark);m.scale.set(p.size[0]*(id==='hood'?.94:1.04),p.size[1]*(id==='hood'?.6:1.02),p.size[2]*(id==='hood'?.94:.9));const wide=id==='left'||id==='right'?.955:1;m.position.set(p.x*v.hx*wide*.945,p.y+(id==='hood'?.13:0),p.z*v.hz*(Math.abs(p.z)===1?.86:.8));m.userData.scar=true;v.model.group.add(m);}
export function dress(v){for(const id of v.lost||[])scar(v,id);}
/** Put everything back after a repair. */
export function mend(v){v.lost=[];v.flat=-1;v.bare=false;for(const m of v.model.group.children)if(m.material?.transparent)m.visible=true;for(const m of v.model.group.children.filter(o=>o.userData.scar))m.removeFromParent();for(const w of v.model.wheels)w.scale.y=w.scale.z=1;}
