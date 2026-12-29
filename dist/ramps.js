// Wooden ramps at the side of the road. Hit one fast and the vehicle leaves the ground; the rules are pure, `Ramps` draws them.
import * as THREE from './vendor/three.module.js';
import {ROAD_CENTERS,midOf,roadIndex,blockIndex,rampAt} from './city-layout.js?v=dhaka-17';
import {assemble} from './shapes.js?v=dhaka-17';
export {rampAt};
export const RAMP={length:10,half:1.65,height:2.8,aside:8.7};
const kept=new Map();
/** The ramp itself: x, z of its foot, the way it climbs (1 or -1 along z). */
export function rampOf(i,j){const k=i*100+j;if(!kept.has(k)){const s=rampAt(i,j);kept.set(k,s?{x:ROAD_CENTERS[i]+s*RAMP.aside,z:midOf(j)-s*RAMP.length/2,s,i,j}:null);}return kept.get(k);}
/** Height of the boards at t from foot (0) to lip (1): flat at first, steepest at the lip. */
export const boards=t=>RAMP.height*t**1.3;
const along=(r,z)=>(z-r.z)*r.s/RAMP.length;
export function nearRamp(x,z){const i=roadIndex(x),j=blockIndex(z);if(i<0||j<0)return null;for(const b of [j,j-1,j+1]){const r=rampOf(i,b);if(r&&Math.abs(x-r.x)<9&&Math.abs(z-r.z-r.s*RAMP.length/2)<RAMP.length/2+9)return r;}return null;}
/** Height of a ramp under a point for something at height y; 0 where there is none, or when it is below the boards. */
export function rampLift(x,z,y=0){const r=nearRamp(x,z);if(!r||Math.abs(x-r.x)>RAMP.half+.2)return 0;const t=along(r,z);if(t<0||t>1)return 0;const h=boards(t);return y>=h-.75?h:0;}
/** Is the ramp a wall for something at x, z and height y? It is not from the foot, nor from on top. */
export function rampBars(r,p,y=0){if(y>RAMP.height-.15)return false;const t=along(r,p.z);if(Math.abs(p.x-r.x)>RAMP.half+.1)return true;return !(t<.1||t<=1&&y>=boards(Math.min(1,t))-.55);}
export const rampObstacle=r=>({x:r.x,z:r.z+r.s*RAMP.length/2,hx:RAMP.half,hz:RAMP.length/2,kind:'ramp',h:RAMP.height,ramp:r});
/** Everything solid for a vehicle or walker: ramps only where they are met from the side or the back, and nothing it is flying over. */
export const passable=(list,p,y,up)=>list.filter(o=>o.kind==='ramp'?rampBars(o.ramp,p,y):!up||(o.h??2.4)>y+.3);
function design(k){
 const L=RAMP.length,W=RAMP.half,n=20,pine='#c08a52',dark='#7c5230',steel='#59636a';
 for(let q=0;q<n;q++){const a=q/n,b=(q+1)/n,y0=boards(a),y1=boards(b),z0=a*L,z1=b*L-.03,c=q%5===4?'#a87444':q%3?pine:'#cc9a62';k.quad([-W,y0+.05,z0],[W,y0+.05,z0],[W,y1+.05,z1],[-W,y1+.05,z1],c);k.quad([-W,y0-.03,z0],[W,y0-.03,z0],[W,y1-.03,z1],[-W,y1-.03,z1],dark);
  for(const s of [-1,1])k.quad([s*W,y0-.06,z0],[s*W,y1-.06,z1+.03],[s*(W+.03),y1+.2,z1+.03],[s*(W+.03),y0+.2,z0],q%2?'#f4efe2':'#d5392c');}
 // Arrows on the boards, posts and braces beneath, and a striped board on the back.
 for(const t of [.28,.5,.72]){const y=u=>boards(u)+.075;for(const s of [-1,1])k.quad([0,y(t+.07),(t+.07)*L],[0,y(t+.03),(t+.03)*L],[s*.95,y(t-.05),(t-.05)*L],[s*.95,y(t-.01),(t-.01)*L],'#ffd23d');}
 for(const t of [.4,.6,.8,.985])for(const s of [-1,1]){const z=t*L,h=boards(t)-.05;k.tube([s*(W-.12),h,z],[s*(W-.12),0,z],.055,steel);k.box(.3,.05,.3,s*(W-.12),.025,z,dark);if(t>.4){const p=(t-.2)*L;k.tube([s*(W-.12),h,z],[s*(W-.12),.05,p],.03,steel);}}
 for(const t of [.6,.8,.985]){const h=boards(t)-.05;k.tube([-W+.12,h,t*L],[W-.12,.08,t*L],.03,steel);k.tube([W-.12,h,t*L],[-W+.12,.08,t*L],.03,steel);k.tube([-W+.12,h-.05,t*L],[W-.12,h-.05,t*L],.04,dark);}
 for(let q=0;q<8;q++)k.quad([-W+q*.4125,2.05,L+.06],[-W+q*.4125+.25,2.05,L+.06],[-W+q*.4125+.4125,2.65,L+.06],[-W+q*.4125+.16,2.65,L+.06],q%2?'#1c2427':'#ffd23d');
 for(const s of [-1,1]){k.tube([s*(W+.12),0,-.1],[s*(W+.12),1.15,-.1],.035,'#f4efe2');k.ball(s*(W+.12),1.2,-.1,.09,.09,.09,'#ff9a2e',{shine:2,sides:9});for(const y of [.35,.75])k.tube([s*(W+.12),y,-.1],[s*(W+.12),y+.18,-.1],.037,'#d5392c');}
}
export class Ramps{
 constructor(scene,most=26){const g=new THREE.Group();this.banks=assemble(g,'ramp',design).map(m=>{const b=new THREE.InstancedMesh(m.geometry,m.material,most);b.castShadow=b.receiveShadow=true;b.frustumCulled=false;b.count=0;scene.add(b);return b;});this.most=most;this.key='';this.list=[];}
 update(p){const i=roadIndex(p.x),j=blockIndex(p.z),key=i+':'+j;if(key===this.key)return;this.key=key;this.list=[];for(let a=i-5;a<=i+5;a++)for(let b=j-5;b<=j+5;b++){const r=rampOf(a,b);if(r)this.list.push(r);}this.list.sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z));this.list.length=Math.min(this.most,this.list.length);const o=new THREE.Object3D();for(const b of this.banks){this.list.forEach((r,n)=>{o.position.set(r.x,.085,r.z);o.rotation.set(0,r.s>0?0:Math.PI,0);o.updateMatrix();b.setMatrixAt(n,o.matrix);});b.count=this.list.length;b.instanceMatrix.needsUpdate=true;}}
}
