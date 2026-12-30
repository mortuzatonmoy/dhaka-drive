// How a body goes down: towards where the blow drove it, tumbling if it was thrown, crumpling at the knees if it was shot,
// and never twice the same. Pure sums; `lay` poses whatever model it is given.
import * as THREE from '../../../dist/vendor/three.module.js';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t);},turnY=new THREE.Quaternion(),roll=new THREE.Quaternion(),tip=new THREE.Quaternion(),axis=new THREE.Vector3(),UP=new THREE.Vector3(0,1,0);
/**
 * vx, vz: which way the body is driven; yaw: which way it was facing; shot: hit by a bullet, so it gives way rather than flies.
 * way: direction of the fall against the facing (0 on the face, ±π/2 to a side, π on the back).
 */
export function falling({yaw=0,vx=0,vz=0,shot=false,rng=Math.random}={}){
 const push=Math.hypot(vx,vz)>.05?Math.atan2(vx,vz)-yaw:rng()*6.28,sway=(rng()-.5)*(shot?1.5:.7),way=Math.atan2(Math.sin(push+sway),Math.cos(push+sway)),c=Math.cos(way),lie=c>.6?'front':c<-.45?'back':'side';
 return {way,lie,shot,style:Math.floor(rng()*3),flip:rng()<.5,seed:rng()*20,j:Array.from({length:10},()=>rng()-.5)};
}
// Leg [forward, outward], knee; arm [forward, outward], elbow; for the two sides. Outward 2.6 is above the head.
const LIE={
 back:[{l:[[-.06,.14],[-.62,.3]],k:[.12,1.15],a:[[-.1,1.15],[-.15,.5]],e:[-.35,-.5]},{l:[[-.04,.34],[-.05,.1]],k:[.1,.05],a:[[-.2,2.35],[-.55,-.12]],e:[-.6,-1.35]},{l:[[-.3,.55],[-.06,.22]],k:[.75,.1],a:[[-.1,1.6],[-.1,1.35]],e:[-.25,-.7]}],
 front:[{l:[[.04,.1],[-.1,.62]],k:[.05,.5],a:[[-.12,2.3],[.1,.42]],e:[-.12,-.1]},{l:[[.03,.3],[.05,.16]],k:[.4,.06],a:[[-.08,1.35],[-.1,1.7]],e:[-.15,-.1]},{l:[[.05,.08],[.02,.22]],k:[.1,.2],a:[[.15,.2],[-.12,2.55]],e:[-.1,-.2]}],
 side:[{l:[[.35,.02],[-.75,.02]],k:[.3,1.1],a:[[.7,.1],[-1.9,.1]],e:[-1.1,-.5]},{l:[[-.95,.03],[-1.15,.02]],k:[1.35,1.6],a:[[-1.1,.05],[-.8,.12]],e:[-1.5,-1.2]},{l:[[-.2,.04],[.3,.1]],k:[.6,.35],a:[[-2.5,.05],[-.5,.3]],e:[-.4,-.6]}]
};
export const DOWN=.62;
/** How far over the body is, how high its feet are and how limp it has become, `age` seconds after the blow. air: {time, turn, up}; rise 0-1 while getting up again. */
export function course(f,age,air,rise=0){
 const flight=f.shot?DOWN:Math.max(.34,air?.time??.4),t=age/flight,spin=f.shot?Math.PI/2*ease((t-.24)/.76)**1.25:Math.abs(air?.turn||Math.PI/2)*(1-(1-clamp(t,0,1))**1.7),knock=f.shot?Math.sin(clamp(t,0,1)*Math.PI)*.95*(1-ease((t-.55)/.45)):0,over=spin*(1-ease(rise)),limp=ease((t-.45)/.75)*(1-ease(rise*1.4));
 return {over,buckle:Math.max(knock,Math.sin(clamp(rise,0,1)*Math.PI)*.9),limp,flail:Math.max(0,1-t)*(f.shot?.35:1),lift:f.lie==='side'?.17:.115};
}
/** Pose a body and turn its group. Returns how high the group stands above the ground, before any flight. */
export function lay(m,f,age,{yaw=0,air=null,rise=0}={}){
 const q=course(f,age,air,rise),p=LIE[f.lie][f.style],k=q.limp,b=q.buckle,w=Math.sin(age*13+f.seed)*q.flail,o=f.flip?1:0;
 for(let i=0;i<2;i++){
  const n=i^o,s=i?1:-1,L=p.l[n],A=p.a[n],j=f.j;m.legs[i].rotation.set((L[0]+j[i]*.22)*k-b*(1.05+.12*i)+w*.5*s,0,s*(L[1]+j[i+2]*.16)*k);m.knees[i].rotation.x=Math.max(0,(p.k[n]+j[i]*.3)*k)+b*1.95+Math.max(0,-w*s)*.6;
  m.arms[i].rotation.set((A[0]+j[i+4]*.25)*k-b*.35+w*.9*s-(1-k)*q.flail*.5,0,s*((A[1]+j[i+6]*.45)*k+(1-k)*(.12+q.flail*.55)));m.elbows[i].rotation.x=(p.e[n]+j[i]*.3)*k-(1-k)*(.25+q.flail*.5);
 }
 m.body.rotation.set(-b*.12,f.lie==='side'?0:(f.j[8])*.35*k,0);if(m.face)m.face.rotation.set(f.lie==='front'?-.15*k:.12*k+b*.4,(o?1:-1)*(.45+Math.abs(f.j[9])*.6)*k,0);
 if(f.lie==='side'){const s=Math.sin(f.way)>0?1:-1;m.arms[s>0?1:0].rotation.z*=.4;}
 // On the way down the body rolls so that chest, back or hip meets the ground squarely.
 const to=f.lie==='front'?0:f.lie==='back'?Math.PI:Math.sign(Math.sin(f.way)||1)*Math.PI/2,flat=Math.atan2(Math.sin(f.way-to),Math.cos(f.way-to));
 axis.set(Math.cos(f.way),0,-Math.sin(f.way));m.group.quaternion.copy(turnY.setFromAxisAngle(UP,yaw)).multiply(tip.setFromAxisAngle(axis,q.over)).multiply(roll.setFromAxisAngle(UP,flat*ease(Math.min(1,q.over/1.5))));
 const drop=.41*(2-Math.cos(b*1.05)-Math.cos(b*.9)),c=Math.cos(q.over),deep=Math.max(0,-c)*1.35;return Math.abs(Math.sin(q.over))*(q.lift+.02+.8*q.limp*(1-q.limp))-drop*Math.max(0,c)+deep;
}
/** Straight again after `lay`: arms, legs, trunk and head as they hang from the shoulders and hips. */
export function upright(m){m.legs.forEach(l=>l.rotation.set(0,0,0));m.knees.forEach(k=>k.rotation.x=0);m.arms.forEach((a,i)=>a.rotation.set(0,0,(i?1:-1)*(.09+Math.max(0,(m.build||1)-1)*.45)));m.elbows.forEach(e=>e.rotation.set(0,0,0));m.body.rotation.set(0,0,0);m.face?.rotation.set(0,0,0);}
