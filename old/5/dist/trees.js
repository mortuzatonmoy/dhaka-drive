// Trees of Bangladesh: mango, krishnachura, coconut palm, banyan and banana. Each has a leafy shape for close by and a
// plain one for far away; the crown takes its colour from the instance and stirs a little in the wind.
import * as THREE from '../../../dist/vendor/three.module.js';
import {Rough,OWN,TOP} from './low.js?v=dhaka-22';
import {weather} from './surface.js?v=dhaka-22';
import {seededRandom} from './city-layout.js?v=dhaka-22';
export const TREES=['mango','krishna','palm','banyan','banana','kadam'];
/** Crown radius and height at size 1, used by the skyline and by anyone who must keep clear. */
export const CROWN={mango:{r:2.2,y:4.2,h:2.1},krishna:{r:3,y:5.1,h:1},palm:{r:1.8,y:7.6,h:.7},banyan:{r:4.6,y:5.6,h:2.3},banana:{r:1,y:2,h:1},kadam:{r:2.1,y:5,h:1.9}};
const TONES={mango:['#5f8f4a','#79a04f','#4f7f42','#87a455'],krishna:['#e2431f','#ee5a22','#d8361f'],palm:['#6f9a45','#7fa64a'],banyan:['#4f7d3e','#5d8a45'],banana:['#86b34c','#96bd57'],kadam:['#5a9448','#6ba04c']};
const spread=seededRandom(3307),tilt=new THREE.Vector3(),side=new THREE.Vector3(),fwd=new THREE.Vector3(),out=new THREE.Vector3(),q=new THREE.Vector3();
/** Loose leaves over a ball, facing outwards. tint(rng) gives [colour, role, shade]. */
let few=false;
/** Fewer loose leaves, for phones. Call before the first tree is drawn. */
export const thin=on=>{few=on;};
function leaves(k,[x,y,z,rx,ry,rz],n,size,tint){
 n=Math.round(n*(few?.8:1.9));size*=few?.9:.72;
 for(let i=0;i<n;i++){const u=spread()*1.75-.75,a=spread()*Math.PI*2,s=Math.sqrt(1-u*u);out.set(s*Math.cos(a),u,s*Math.sin(a));const px=x+out.x*rx*1.02,py=y+out.y*ry*1.02,pz=z+out.z*rz*1.02;
  tilt.copy(out).add(q.set((spread()-.5)*1.1,spread()*.5,(spread()-.5)*1.1)).normalize();fwd.set(spread()-.5,spread()-.8,spread()-.5).cross(tilt).normalize();side.crossVectors(tilt,fwd);
  const [c,role,shade]=tint(),w=size*(.6+spread()*.5),l=w*2.3,col=new THREE.Color(c),b=shade*(.82+.3*(u+.75)/1.75);
  const P=[[-l,0],[-l*.2,-w],[l,0],[-l,0],[l,0],[-l*.2,w]];for(const [e,f]of P){k.p.push(px+fwd.x*e+side.x*f,py+fwd.y*e+side.y*f,pz+fwd.z*e+side.z*f);k.n.push(out.x,out.y*.7+.3,out.z);k.c.push(col.r*b,col.g*b,col.b*b);k.r.push(role);}}
}
/** A ball of foliage, darker underneath. */
function clump(k,[x,y,z,rx,ry,rz],c,role,detail=1){const from=k.c.length/3;k.ball(x,y,z,rx,ry,rz,c,role,detail);for(let i=from;i<k.c.length/3;i++){const s=.66+.36*Math.max(0,Math.min(1,(k.p[i*3+1]-y)/ry*.5+.5));k.c[i*3]*=s;k.c[i*3+1]*=s;k.c[i*3+2]*=s;}}
const BARK='#6b5640',PALE='#8d7a5e';
const SHAPES={
 mango(k,near){
  k.rod([0,0,0],[.05,2.3,0],.21,BARK,OWN,near?7:4,.15);const balls=[[0,4.3,0,1.75,1.7,1.75],[1.15,3.7,.5,1.15,1.05,1.15],[-1.05,3.8,.75,1.2,1.1,1.1],[.15,3.65,-1.2,1.2,1.05,1.1],[-.4,5.4,-.1,1.1,.85,1.1]];
  if(near)for(const [x,y,z]of balls.slice(1,4))k.rod([.04,1.9,0],[x*.75,y-.5,z*.75],.09,BARK,OWN,4,.05);
  for(const b of near?balls:balls.slice(0,3))clump(k,b,near?'#dfe4d6':'#ffffff',TOP,near?1:0);if(near)for(const b of balls)leaves(k,b,Math.round(b[3]*34),.17,()=>['#ffffff',TOP,.82+spread()*.36]);
 },
 krishna(k,near){
  k.rod([0,0,0],[.1,2.4,.05],.2,PALE,OWN,near?7:4,.15);const balls=[[0,5.35,0,1.75,.62,1.75],[1.75,4.95,.5,1.3,.5,1.25],[-1.6,5.05,.8,1.35,.5,1.3],[.5,4.9,-1.75,1.4,.5,1.25],[-.9,4.85,-1.3,1.15,.45,1.15],[.7,4.9,1.8,1.3,.46,1.15]];
  for(const [x,y,z]of balls.slice(1))k.rod([.1,2.3,.05],[x*.85,y-.25,z*.85],near?.085:.06,PALE,OWN,near?4:3,.04);
  balls.forEach((b,n)=>{if(near){const from=k.r.length;clump(k,b,'#4d7a3b',OWN,1);for(let i=from;i<k.r.length;i+=3)if((k.p[i*3+1]+k.p[i*3+4]+k.p[i*3+7])/3>b[1]+b[4]*(.1+.5*spread()))for(let q=0;q<3;q++){const s=.78+.2*spread();k.r[i+q]=TOP;k.c.splice((i+q)*3,3,s,s,s);}}else if(n<5)clump(k,b,n%4===3?'#5f8a42':'#ffffff',n%4===3?OWN:TOP,0);});
  if(near)for(const b of balls)leaves(k,b,Math.round(b[3]*58),.15,()=>spread()<.76?['#ffffff',TOP,.8+spread()*.4]:['#6b9a45',OWN,.8+spread()*.4]);
 },
 palm(k,near){
  // A leaning trunk with rings, a star of drooping fronds and a bunch of coconuts.
  const at=t=>[Math.sin(t*1.25)*.85-.0,t*7.4,0];for(let n=0;n<(near?6:3);n++){const m=near?6:3;k.rod(at(n/m),at((n+1)/m),.17-.05*n/m,n%2?'#8f7a5c':'#7d694d',OWN,near?6:4,.16-.05*n/m);}
  const [hx,hy]=at(1),count=near?13:8;for(let f=0;f<count;f++){const a=f*2.4,rise=.55-(f%3)*.42,len=2.5+(f%4)*.18,ca=Math.cos(a),sa=Math.sin(a),pt=(t,s,drop=0)=>{const r=t*len,y=hy+rise*r-.34*r*r*(1-.12*(f%2))-drop;return [hx+ca*r-sa*s,y,sa*r+ca*s];};
   const seg=near?5:2;for(let n=0;n<seg;n++){const t=n/seg,u=(n+1)/seg,w=t=>(.13+.42*Math.sin(Math.PI*Math.min(1,t*.92+.08)))*(near?1:.8),shade=near?(n%2?'#e8eedd':'#c4d0b4'):'#d8dfca';
    for(const e of [-1,1]){const A=pt(t,0),B=pt(u,0),C=pt(u,e*w(u),.16),D=pt(t,e*w(t),.16);e<0?(k.quad(A,B,C,D,shade,TOP),k.quad(D,C,B,A,shade,TOP)):(k.quad(D,C,B,A,shade,TOP),k.quad(A,B,C,D,shade,TOP));}}}
  if(near)for(let n=0;n<6;n++){const a=n*1.05;k.ball(hx+Math.cos(a)*.22,hy-.22-(n%2)*.14,Math.sin(a)*.22,.13,.16,.13,n%3?'#7f9a3c':'#a5813f',OWN,0);}
 },
 banyan(k,near){
  // Several stems grown together, wide limbs, and roots hanging down from them to the ground.
  for(let n=0;n<(near?6:3);n++){const a=n*1.05,r=near?.38:.3;k.rod([Math.cos(a)*r*1.5,0,Math.sin(a)*r*1.5],[Math.cos(a+.5)*r*.7,3,Math.sin(a+.5)*r*.7],.3,n%2?'#7b6b58':'#6d5e4d',OWN,near?6:4,.22);}
  const balls=[[0,6.3,0,2.6,1.7,2.6],[2.7,5.4,.8,2,1.35,1.9],[-2.5,5.5,1.2,2.1,1.35,1.9],[.9,5.3,-2.7,2.1,1.3,1.9],[-1.5,5.3,-2.2,1.9,1.25,1.8],[.4,5.4,2.7,2,1.3,1.9]];
  for(const [x,y,z]of balls.slice(1)){k.rod([0,2.6,0],[x*.85,y-.6,z*.85],.2,'#75654f',OWN,near?5:3,.11);if(near)for(let n=0;n<4;n++){const u=.45+n*.17,a=spread()*.5-.25,px=x*u+a,pz=z*u-a,top=2.6+(y-3.2)*u,down=n%2?0:1.2+spread()*1.2;k.rod([px,top,pz],[px+(spread()-.5)*.12,down,pz],n%2?.055:.022,'#8a7860',OWN,3,n%2?.04:.022);}}
  balls.forEach((b,n)=>{if(near||n<5)clump(k,b,near?'#dbe1d2':'#ffffff',TOP,near?1:0);if(near)leaves(k,b,Math.round(b[3]*46),.2,()=>['#ffffff',TOP,.82+spread()*.36]);});
 },
 // Kadam: broad leaves in tiers, and in the rains golden balls of flower.
 kadam(k,near){
  k.rod([0,0,0],[.04,3.4,0],.19,'#77664f',OWN,near?7:4,.11);const balls=[[0,6.2,0,1.05,.85,1.05],[.7,5.1,.5,1.35,.8,1.25],[-.75,5,-.35,1.35,.8,1.3],[.35,4,-.85,1.35,.7,1.2],[-.55,4,.85,1.35,.7,1.25],[1.05,3.9,.1,1.05,.6,1]];
  if(near)for(const [x,y,z]of balls.slice(1))k.rod([.03,y-1,0],[x*.8,y-.3,z*.8],.07,'#77664f',OWN,4,.04);for(const b of near?balls:balls.slice(0,5))clump(k,b,near?'#dfe6d4':'#ffffff',TOP,near?1:0);if(near)for(const b of balls)leaves(k,b,Math.round(b[3]*38),.22,()=>['#ffffff',TOP,.84+spread()*.36]);
  const n=near?34:9;for(let q=0;q<n;q++){const b=balls[q%balls.length],a=q*2.399,u=.75-1.3*((q*7)%n)/n,r=Math.sqrt(Math.max(.05,1-u*u));k.ball(b[0]+Math.cos(a)*r*b[3]*1.04,b[1]+u*b[4],b[2]+Math.sin(a)*r*b[5]*1.04,near?.13:.2,near?.13:.2,near?.13:.2,q%2?'#f0a32a':'#f6bf45',3,near?1:0);}
 },
 banana(k,near){for(const [x,z,s,o]of near?[[0,0,1,0],[.75,.35,.8,1],[-.5,.6,.7,2]]:[[0,0,1,0],[.7,.4,.8,1]]){k.rod([x,0,z],[x,1.7*s,z],.13*s,'#9aa860',OWN,near?6:4,.09*s);const n=near?7:5;for(let f=0;f<n;f++){const a=f*2.4+o,ca=Math.cos(a),sa=Math.sin(a),L=1.45*s,pt=(t,e,d=0)=>{const r=t*L;return [x+ca*r-sa*e,1.6*s+r*(1.05-(f%3)*.3)-.62*r*r/s-d,z+sa*r+ca*e];},seg=near?3:2;for(let m=0;m<seg;m++){const t=m/seg,u=(m+1)/seg,w=v=>.26*s*Math.sin(Math.PI*Math.min(1,v*.9+.07));for(const e of [-1,1]){const A=pt(t,0),B=pt(u,0),C=pt(u,e*w(u),.05),D=pt(t,e*w(t),.05),c=e<0?'#ffffff':'#dfe6cf';k.quad(A,B,C,D,c,TOP);k.quad(D,C,B,A,c,TOP);}}}}},
};
const made=new Map();
export function treeShape(kind,near=true){const key=kind+near;if(!made.has(key)){const k=new Rough();SHAPES[kind](k,near);made.set(key,k.done());}return made.get(key);}
/** Bark keeps its own colour, the crown takes the instance's, and high parts sway. */
export const treeMaterial=(()=>{
 const m=new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.92,vertexColors:true});
 m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vLeaf;').replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(.96,.6,vLeaf);');s.uniforms.uTime=weather.uTime;s.uniforms.uWind=weather.uWind;s.uniforms.uKadam=weather.uKadam;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float role;varying float vLeaf;uniform float uTime,uWind,uKadam;').replace('#include <color_vertex>',`#include <color_vertex>
#ifdef USE_INSTANCING_COLOR
vColor=role<.5||role>2.5?color:color*instanceColor;
#endif`).replace('#include <begin_vertex>',`#include <begin_vertex>
vLeaf=step(.5,role);if(role>2.5)transformed*=step(.5,uKadam);
#ifdef USE_INSTANCING
{float ph=instanceMatrix[3].x*.21+instanceMatrix[3].z*.17,hi=max(0.,position.y-1.2);transformed.x+=hi*hi*.0022*uWind*sin(uTime*1.3+ph);transformed.z+=hi*hi*.0017*uWind*sin(uTime*1.7+ph*1.7);if(role>.5)transformed.y+=.03*uWind*sin(uTime*3.1+position.x*2.3+position.z*1.9+ph);}
#endif`);};
 m.customProgramCacheKey=()=>'tree';return m;
})();
/** One tree, ready to be drawn: turned and coloured from where it stands. */
export function plant(kind,x,z,s=1,y=0){const h=Math.abs(Math.sin(x*12.9898+z*78.233)*43758.5453)%1,t=TONES[kind];return {kind,x,y,z,w:s,h:s*(.94+h*.14),d:s,ry:h*Math.PI*2,c:t[Math.floor(h*t.length)]};}
/** The outline of a crown, for places too far away to draw the tree. */
export const crownOf=t=>{const c=CROWN[t.kind];return {w:c.r*t.w,h:c.h*t.h,d:c.r*t.d,x:t.x,y:t.y+c.y*t.h,z:t.z,c:t.c};};
