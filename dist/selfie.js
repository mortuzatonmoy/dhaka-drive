// A picture of yourself: the phone comes out of the pocket, the arm goes up and the view passes into the phone.
import * as THREE from './vendor/three.module.js';
import {straighten} from './hero.js?v=dhaka-26';
import {stand} from './human.js?v=dhaka-26';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ease=t=>t*t*(3-2*t);
export const POSES=5,DRAW=.9;
/** yaw is the way the player faces, which is towards the lens. */
export const newSelfie=yaw=>({selfie:true,yaw,tilt:.06,dist:.8,pose:0,t:0});
export function moveSelfie(v,{turn=0,tilt=0,zoom=1}){return {...v,yaw:v.yaw+turn,tilt:clamp(v.tilt+tilt*.6,-.35,.6),dist:clamp(v.dist*zoom,.62,1.15)};}
export const nextPose=v=>({...v,pose:(v.pose+1)%POSES});
/** Where the lens is and what it looks at, in the world. */
export function selfieCamera(v,p){const s=Math.sin(v.yaw),c=Math.cos(v.yaw),at=(x,y,z)=>({x:p.x+x*c+z*s,y:p.y+y,z:p.z-x*s+z*c});return {eye:at(.3,1.71+v.tilt*.62,v.dist),to:at(.1,1.69-v.tilt*.12,0)};}
/** How far the arm is up, and how far the view has gone into the phone, 0-1. */
export const drawn=v=>({arm:ease(clamp(v.t/(DRAW*.6),0,1)),view:ease(clamp((v.t-DRAW*.35)/(DRAW*.65),0,1))});
export function phoneModel(){const g=new THREE.Group(),b=new THREE.Mesh(new THREE.BoxGeometry(.074,.15,.009),new THREE.MeshStandardMaterial({color:'#15191c',roughness:.3,metalness:.4})),s=new THREE.Mesh(new THREE.PlaneGeometry(.067,.14),new THREE.MeshStandardMaterial({color:'#8fd0e0',emissive:'#8fd0e0',emissiveIntensity:.5}));s.position.z=.0051;g.add(b,s);for(const y of [.055,.035]){const l=new THREE.Mesh(new THREE.CylinderGeometry(.009,.009,.004,12),new THREE.MeshStandardMaterial({color:'#050607',roughness:.1}));l.rotation.x=Math.PI/2;l.position.set(.022,y,-.0055);g.add(l);}return g;}
const spot=new THREE.Vector3();
/** Stand the player for the picture. time keeps him breathing. */
export function selfiePose(m,v,eye,time=0){
 straighten(m);stand(m);const k=drawn(v).arm,[a,b]=[m.arms[1],m.arms[0]],[ea,eb]=[m.elbows[1],m.elbows[0]],q=v.pose,br=Math.sin(time*1.7)*.012;
 m.chest.rotation.set(-.03+br,-.16,0);m.legs[0].rotation.z=-.05;m.legs[1].rotation.z=.07;m.knees[1].rotation.x=.12;
 m.face.rotation.set([-.02,.03,-.1,-.04,.05][q]-v.tilt*.35+br*.5,[.38,.3,.5,.3,.36][q],[.07,-.1,.05,.12,-.05][q]);
 m.group.updateWorldMatrix(true,true);spot.set(eye.x+Math.cos(v.yaw)*.13,eye.y-.24,eye.z-Math.sin(v.yaw)*.13);m.chest.worldToLocal(spot).sub(a.position);
 a.rotation.set(-(Math.PI/2+Math.atan2(spot.y,Math.hypot(spot.x,spot.z)))*k,Math.atan2(spot.x,spot.z)*k,0);ea.rotation.x=-.14-.9*(1-k)*k*2;
 // The free hand: by the side, on the hip, waving, showing the view behind, or at the glasses.
 const [x,y,z,e]=[[.06,0,-.1,-.25],[.5,.3,-.75,-1.75],[-1.5,-.6,-.75,-1.95+Math.sin(time*7)*.12],[-.15,0,-1.95,-.3],[-1.62,.55,-.35,-2.1]][q];b.rotation.set(x*k,y*k,z*k);eb.rotation.x=-.14+(e+.14)*k;
 if(m.shades)m.shades.visible=q>2;
}
