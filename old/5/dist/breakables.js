// Street things that give way: lamp posts that bend and fall, bins and drums that fly, stalls that spill their fruit, glass that shatters.
import * as THREE from '../../../dist/vendor/three.module.js';
import {ROAD_CENTERS,GAPS,seededRandom,roadworkAt} from './city-layout.js?v=dhaka-22';
import {groundHeight,sideOf} from './outlands.js?v=dhaka-22';
import {pointBlocked} from './physics.js?v=dhaka-22';
import {assemble,PAINT as PAINTED} from './shapes.js?v=dhaka-22';
/** r: how wide, h: how tall, m: kilos, hit: what it sounds like. */
export const THINGS={bin:{r:.3,h:.95,m:14,hit:'plastic'},drum:{r:.3,h:.88,m:26,hit:'metal'},crate:{r:.42,h:.72,m:16,hit:'wood',bits:['#a37d4d','#8a6844','#d5432f','#e39a2e']},pot:{r:.36,h:.95,m:34,hit:'stone',bits:['#a8593a','#a8593a','#5a4030','#5f9147']},board:{r:.34,h:1.05,m:8,hit:'wood'},chair:{r:.28,h:.82,m:4,hit:'plastic'},cone:{r:.22,h:.7,m:3,hit:'plastic'},barrier:{r:.6,h:1,m:18,hit:'wood'},lamp:{r:.17,h:8,m:190,hit:'metal'}};
const MIX={mid:['bin','pot','board','chair','crate'],old:['drum','crate','chair','bin','board'],market:['crate','crate','drum','chair','board'],posh:['pot','pot','bin','pot'],slum:['drum','crate','chair'],industry:['drum','drum','crate','bin']};
const PAINT_OF={bin:['#2f7f68','#2f6f92','#c9762c'],drum:['#2f6f92','#c9402f','#4a5154'],crate:['#b98a52'],pot:['#a8593a'],board:['#c9402f','#2f6b57','#263a63'],chair:['#d5432f','#2f8fd0','#2f9d58'],cone:['#e8622c'],barrier:['#f4efe0'],lamp:['#7d8a86']};
/** Everything loose along the streets of one block. Lamps stand every 36 m on the kerb. */
export function thingsAt(i,j,zone,type){
 const r=seededRandom(i*2741+j*6133+19),x0=ROAD_CENTERS[i],z0=ROAD_CENTERS[j],w=GAPS[i],d=GAPS[j],out=[],add=(kind,x,z,yaw=0)=>out.push({id:i+':'+j+':'+out.length,kind,x,z,yaw,c:PAINT_OF[kind][Math.floor(r()*PAINT_OF[kind].length)],y:.22});
 for(let k=14;k<d-12;k+=36){add('lamp',x0+11.35,z0+k);out.at(-1).wired=r()<.6;out.at(-1).lamp=i+':'+j+':'+k;}
 if(type==='buildings'){
  const list=MIX[zone]||MIX.mid,near=(x,z)=>out.some(o=>Math.hypot(o.x-x,o.z-z)<1.6);
  for(const [side,len]of [[0,d],[1,w],[2,d],[3,w]])for(let u=17;u<len-16;u+=5.5){if(r()>.42)continue;const a=u+r()*2.5,out0=11.42,x=side===0?x0+out0:side===2?x0+w-out0:x0+a,z=side===1?z0+out0:side===3?z0+d-out0:z0+a;if(near(x,z))continue;const kind=list[Math.floor(r()*list.length)],n=kind==='chair'||kind==='crate'&&r()<.5?2:1;for(let q=0;q<n;q++)add(kind,side%2?x+q*.85:x,side%2?z:z+q*.85,r()*6.3);}
 }
 if(roadworkAt(i,j)){const x=x0-8.35,cz=z0+d/2;for(let k=0;k<6;k++){add('cone',x+2.45,cz-5+k*2);out.at(-1).y=.08;}}
 return out;
}
const DESIGN={
 bin:k=>{k.tube([0,.02,0],[0,.8,0],.24,'paint',{r2:.29,sides:12});k.disc(0,.83,0,.31,.07,'#26302f',{turn:'y'});k.box(.2,.1,.02,0,.62,.275,'#f4f1e2');},
 drum:k=>{k.tube([0,.0,0],[0,.86,0],.29,'paint',{sides:12});for(const y of [.03,.3,.57,.85])k.hoop(0,y,0,.29,.018,'paint',{turn:'z',rx:Math.PI/2});k.disc(0,.865,0,.26,.02,'#3a3f41',{turn:'y'});},
 crate:k=>{for(let n=0;n<3;n++)for(const s of [-1,1]){k.box(.78,.14,.03,0,.12+n*.2,s*.36,'paint');k.box(.03,.14,.72,s*.39,.12+n*.2,0,'paint');}k.box(.74,.05,.7,0,.06,0,'#8a6844');k.box(.72,.12,.68,0,.5,0,'#6f8f3a');for(let n=0;n<9;n++)k.ball(-.24+(n%3)*.24,.6,-.22+Math.floor(n/3)*.22,.12,.11,.12,['#d5432f','#e39a2e','#7fae4c'][n%3],{sides:7});},
 pot:k=>{k.tube([0,.0,0],[0,.42,0],.2,'paint',{r2:.31,sides:12});k.hoop(0,.42,0,.31,.035,'paint',{turn:'z',rx:Math.PI/2});k.disc(0,.42,0,.28,.02,'#4a3a2c',{turn:'y'});for(let n=0;n<7;n++){const a=n*.9;k.tube([0,.42,0],[Math.sin(a)*.3,.75+(n%3)*.1,Math.cos(a)*.3],.05,'#4f8a3f',{r2:.01,sides:4});}for(let n=0;n<4;n++)k.ball(Math.sin(n*1.6)*.22,.86,Math.cos(n*1.6)*.22,.06,.06,.06,n%2?'#e8427c':'#f2c23a',{sides:6});},
 board:k=>{for(const s of [-1,1]){k.box(.62,.95,.03,0,.5,s*.15,'paint',{rx:-s*.17});k.box(.5,.62,.01,0,.55,s*.166,'#f4efe0',{rx:-s*.17});for(let n=0;n<4;n++)k.box(.4-n%2*.12,.05,.012,0,.75-n*.13,s*(.146+n*.021),['#c9402f','#26302f'][n%2],{rx:-s*.17});}},
 chair:k=>{k.soft(.42,.05,.42,0,.43,0,'paint',{r:.02});k.soft(.42,.4,.04,0,.66,-.2,'paint',{r:.02,rx:-.12});for(const x of [-1,1])for(const z of [-1,1])k.tube([x*.17,.43,z*.17],[x*.21,0,z*.21],.022,'paint',{sides:5});for(const s of [-1,1])k.box(.04,.04,.36,s*.21,.62,-.02,'paint');},
 cone:k=>{k.box(.4,.04,.4,0,.02,0,'#2b2f30');k.tube([0,.03,0],[0,.68,0],.15,'paint',{r2:.03,sides:10});k.tube([0,.28,0],[0,.42,0],.107,'#f4efe0',{r2:.077,sides:10});},
 barrier:k=>{k.box(1.2,.24,.05,0,.8,0,'paint');for(let n=0;n<3;n++)k.box(.18,.24,.055,-.4+n*.4,.8,0,'#d6432f');for(const s of [-1,1]){k.tube([s*.45,.9,0],[s*.45,0,.28],.03,'#5a5f60');k.tube([s*.45,.9,0],[s*.45,0,-.28],.03,'#5a5f60');}},
 stub:k=>{k.tube([0,0,0],[0,.72,0],.13,'paint',{r2:.11,sides:10});k.disc(0,.05,0,.2,.1,'#5f6b68',{turn:'y'});},
 // The part above the bend: its foot is at the origin.
 lamp:k=>{k.tube([0,0,0],[0,7,0],.1,'paint',{r2:.06,sides:9});k.pipe([[0,6.9,0],[-.25,7.25,0],[-.8,7.36,0],[-1.15,7.32,0]],.045,'paint');k.soft(.62,.1,.26,-1.2,7.28,0,'#5f6b68',{r:.04});k.box(.5,.03,.2,-1.2,7.215,0,'#fff0cc',{shine:2});},
 meter:k=>{k.box(.3,.5,.24,0,4.4,.12,'#6b777a');k.box(.02,.42,.24,-.11,.75,0,'#e8c14c');k.box(.02,.4,.22,-.11,1.3,0,'#d5432f');for(let n=0;n<4;n++)k.hoop(0,5.6+n*.1,0,.2+n*.03,.012,'#1f2729',{turn:'z',rx:1.2+n*.2,sides:9});},
};
const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),Q2=new THREE.Quaternion(),P=new THREE.Vector3(),S=new THREE.Vector3(1,1,1),AX=new THREE.Vector3(),C=new THREE.Color();
export class Breakables{
 constructor(scene,compact=false,rng=Math.random){
  this.rng=rng;this.time=0;this.key='';this.list=[];this.changed=new Map();this.events=[];this.dirty=true;this.seen=null;const cap=compact?260:620;
  this.models=Object.entries(DESIGN).map(([kind,design])=>{const g=new THREE.Group(),parts=assemble(g,'thing-'+kind,k=>design(new Proxy(k,{get:(t,p)=>typeof t[p]==='function'?(...a)=>t[p](...a.map(v=>v==='paint'?PAINTED:v)):t[p]})),'#ffffff').map(m=>{const n=new THREE.InstancedMesh(m.geometry,m.material,cap);n.count=0;n.castShadow=n.receiveShadow=true;n.frustumCulled=false;n.instanceMatrix.setUsage(THREE.DynamicDrawUsage);n.setColorAt(0,C.set('#fff'));n.userData.tinted=m.geometry.userData.key.endsWith('paint');scene.add(n);return n;});return {kind,parts};});
  // Loose bits: boxes and round fruit.
  this.max=compact?110:240;this.bits=[];const mat=new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.75}),bank=g=>{const m=new THREE.InstancedMesh(g,mat,this.max);m.count=0;m.castShadow=true;m.frustumCulled=false;m.setColorAt(0,C.set('#fff'));scene.add(m);return m;};this.boxes=bank(new THREE.BoxGeometry(1,1,1));this.balls=bank(new THREE.SphereGeometry(.5,8,6));
  // Star-shaped cracks left on walls.
  let map=null;if(typeof document!=='undefined'){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');if(g?.lineTo&&g.beginPath&&g.moveTo){g.strokeStyle='rgba(20,22,24,.9)';for(let n=0;n<17;n++){const a=n*.37+Math.sin(n*7)*.2;let x=64,y=64;g.lineWidth=n%3?1.5:3;g.beginPath();g.moveTo(x,y);for(let q=1;q<5;q++){x=64+Math.cos(a+Math.sin(n*3+q*5)*.22)*q*(9+n%4*1.8);y=64+Math.sin(a+Math.sin(n*3+q*5)*.22)*q*(9+n%4*1.8);g.lineTo(x,y);}g.stroke();}g.fillStyle='rgba(30,28,26,.85)';g.beginPath();g.arc(64,64,11,0,7);g.fill();}map=new THREE.CanvasTexture(c);}
  this.cracks=Array.from({length:10},()=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map,transparent:true,opacity:map?.9:0,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));m.visible=false;scene.add(m);return m;});this.crackAt=0;
 }
 /** Follow the player's blocks. Broken things stay broken while their block is loaded. */
 load(city){if(city.key===this.key)return;this.key=city.key;const keep=new Map();this.list=[];for(const b of city.chunks.values())for(const t of b.things||[]){const o=this.changed.get(t.id)||{...t,x0:t.x,z0:t.z};if(this.changed.has(t.id))keep.set(t.id,o);this.list.push(o);}this.changed=keep;this.dirty=true;}
 get dark(){return [...this.changed.values()].filter(t=>t.kind==='lamp'&&t.fall).map(t=>t.lamp);}
 /** Posts are solid for anything that only rolls up to them. */
 obstacles(p,speed){return Math.abs(speed)>4.5?[]:this.list.filter(t=>t.kind==='lamp'&&!t.fall&&Math.hypot(t.x-p.x,t.z-p.z)<9).map(t=>({x:t.x,z:t.z,hx:.14,hz:.14,kind:'post',h:8}));}
 /** Something heavy moves through: {x,z,yaw,hx,hz,vx,vz}. Answers what it hit. */
 sweep(b){
  const pace=Math.hypot(b.vx,b.vz),hits=[];if(pace<1.2)return hits;const s=Math.sin(b.yaw),c=Math.cos(b.yaw);
  for(const t of this.list){const dx=t.x-b.x,dz=t.z-b.z;if(Math.abs(dx)>6||Math.abs(dz)>6||t.fall||t.gone||t.free>this.time)continue;const k=THINGS[t.kind],u=Math.abs(dx*c-dz*s),v=Math.abs(dx*s+dz*c);if(u>b.hx+k.r||v>b.hz+k.r)continue;if(t.kind==='lamp'&&pace<4.5)continue;this.knock(t,b.vx,b.vz,pace);hits.push({kind:t.kind,speed:pace,mass:k.m,hit:k.hit,x:t.x,z:t.z});}
  return hits;
 }
 knock(t,vx,vz,pace){
  const k=THINGS[t.kind],r=this.rng;this.changed.set(t.id,t);this.dirty=true;
  if(t.kind==='lamp'){t.fall={dir:Math.atan2(vx,vz)+(r()-.5)*.3,a:.02,v:Math.min(2.4,pace*.13),max:pace<11?.16+pace*.035:1.62,down:false};this.events.push({type:'lamp',x:t.x,z:t.z,speed:pace});return;}
  if(k.bits&&pace>5.5){t.gone=true;this.spill(t.x,.5,t.z,Array.from({length:9},(_,n)=>({s:n<5?[.3+r()*.3,.05,.12+r()*.1]:[.13,.13,.13],ball:n>=5,c:k.bits[n<5?n%2:2+n%2]})),{x:vx,z:vz});return;}
  const up=Math.min(5.2,1.1+pace*.2),out=.75+r()*.45;t.fly={vx:vx*out+(r()-.5)*2,vy:up,vz:vz*out+(r()-.5)*2,y:t.y+k.h/2,q:t.fly?.q||new THREE.Quaternion().setFromAxisAngle(AX.set(0,1,0),t.yaw),ax:(r()-.5)*9+vz*.35,ay:(r()-.5)*5,az:(r()-.5)*9-vx*.35,rest:false};t.free=this.time+.45;
 }
 /** Loose pieces thrown about: [{s:[w,h,d],c,ball,at:[x,y,z]}]. */
 spill(x,y,z,pieces,push={x:0,z:0},lively=1){const r=this.rng;for(const p of pieces){if(this.bits.length>=this.max)this.bits.shift();const a=p.at||[x+(r()-.5)*.6,y+r()*.3,z+(r()-.5)*.6];this.bits.push({x:a[0],y:a[1],z:a[2],vx:push.x*(.35+r()*.6)+(r()-.5)*3*lively,vy:(1.2+r()*3)*lively+Math.hypot(push.x,push.z)*.08,vz:push.z*(.35+r()*.6)+(r()-.5)*3*lively,ax:(r()-.5)*14,ay:(r()-.5)*9,az:(r()-.5)*14,q:new THREE.Quaternion().setFromAxisAngle(AX.set(0,1,0),p.ry||0),s:p.s,c:p.c,ball:Boolean(p.ball),life:p.life||26+r()*12,rest:false});}}
 /** A window goes. */
 shatter(x,y,z,n=12,push={x:0,z:0}){const r=this.rng;this.spill(x,y,z,Array.from({length:n},()=>({s:[.05+r()*.11,.012,.05+r()*.12],c:r()<.5?'#cfe6ea':'#a9c9cf',life:12+r()*6})),push,.9);this.events.push({type:'glass',x,z,n});}
 /** The mark a car leaves on a wall. */
 crack(x,y,z,normal,size=1.8){const m=this.cracks[this.crackAt++%this.cracks.length];m.position.set(x+normal.x*.06,y,z+normal.z*.06);m.rotation.set(0,Math.atan2(normal.x,normal.z),this.rng()*6);m.scale.setScalar(size);m.visible=true;}
 /** A boot or a stick against whatever stands in front. */
 kick(x,z,yaw,power=1){let best=null,d0=1.7;for(const t of this.list){if(t.kind==='lamp'||t.gone||t.fly&&!t.fly.rest)continue;const dx=t.x-x,dz=t.z-z,d=Math.hypot(dx,dz);if(d<d0&&(dx*Math.sin(yaw)+dz*Math.cos(yaw))/(d||1)>.35){d0=d;best=t;}}if(!best)return null;const v=3.4+power;this.knock(best,Math.sin(yaw)*v,Math.cos(yaw)*v,v);return {kind:best.kind,hit:THINGS[best.kind].hit};}
 floor(x,z){return sideOf({x,z})==='city'?(ROAD_CENTERS.some(r=>Math.abs(r-x)<11)||ROAD_CENTERS.some(r=>Math.abs(r-z)<11)?.08:.23):groundHeight(x,z)+.02;}
 move(o,dt,half,bounce,walls){
  o.vy-=12.5*dt;const nx=o.x+o.vx*dt,nz=o.z+o.vz*dt;if(walls&&pointBlocked(nx,nz,walls,.1)){o.vx*=-.35;o.vz*=-.35;o.vy*=.8;}else{o.x=nx;o.z=nz;}
  o.y+=o.vy*dt;const f=this.floor(o.x,o.z)+half;AX.set(o.ax,o.ay,o.az);const w=AX.length();if(w>.01)o.q.premultiply(Q2.setFromAxisAngle(AX.multiplyScalar(1/w),w*dt)).normalize();
  if(o.y<=f){o.y=f;const slow=Math.exp(-(o.ball?1.1:4.6)*dt);if(o.vy<-1.4){o.vy*=-bounce;o.vx*=.72;o.vz*=.72;o.ax*=.6;o.ay*=.6;o.az*=.6;return 'bump';}o.vy=0;o.vx*=slow;o.vz*=slow;if(o.ball){o.ax=o.vz/half;o.az=-o.vx/half;o.ay=0;}else{o.ax*=slow*.9;o.ay*=slow;o.az*=slow*.9;}if(Math.hypot(o.vx,o.vz)<.12&&w<1.2){o.rest=true;}}
  return null;
 }
 update(dt,city,eye,obstacles=[]){
  this.time+=dt;this.events.length=0;this.load(city);const p=eye||{x:0,z:0,yaw:0};
  let live=false;for(const t of this.changed.values()){
   if(t.fall&&!t.fall.down){const f=t.fall;f.v+=dt*(f.max>1?2.6*Math.sin(f.a+.2):0);f.a+=f.v*dt;live=true;if(f.a>=f.max){f.a=f.max;if(f.max>1&&f.v>.7){f.v*=-.16;this.events.push({type:'fell',x:t.x+Math.sin(f.dir)*5,z:t.z+Math.cos(f.dir)*5,force:5});}else if(f.max<1&&f.v>.2){f.v*=-.45;}else f.down=true;}else if(f.v<0&&f.max<1&&f.a<f.max*.82)f.v=Math.abs(f.v)*.6;}
   if(t.fly&&!t.fly.rest){const o=t.fly;o.x=t.x;o.z=t.z;const k=THINGS[t.kind],e=this.move(o,dt,Math.min(k.r,k.h/2)*.92,.34,obstacles.length?obstacles.filter(q=>Math.abs(q.x-o.x)<q.hx+2&&Math.abs(q.z-o.z)<q.hz+2&&q.kind!=='person'):null);t.x=o.x;t.z=o.z;live=true;if(e&&this.rng()<.5)this.events.push({type:'clank',hit:k.hit,x:t.x,z:t.z});}
  }
  for(const o of this.bits){o.life-=dt;if(!o.rest)this.move(o,dt,o.ball?o.s[0]/2:Math.min(...o.s)/2+.01,o.ball?.45:.25,null);}
  this.bits=this.bits.filter(o=>o.life>0);
  const far=!this.seen||Math.hypot(p.x-this.seen.x,p.z-this.seen.z)>8||Math.abs(Math.atan2(Math.sin(p.yaw-this.seen.yaw),Math.cos(p.yaw-this.seen.yaw)))>.22;if(live||far||this.dirty)this.draw(eye);
  let a=0,b=0;for(const o of this.bits){const m=o.ball?this.balls:this.boxes,n=o.ball?b++:a++,k=Math.min(1,o.life);M.compose(P.set(o.x,o.y,o.z),o.q,S.set(o.s[0]*k,o.s[1]*k,o.s[2]*k));m.setMatrixAt(n,M);m.setColorAt(n,C.set(o.c));}S.set(1,1,1);
  for(const [m,n]of [[this.boxes,a],[this.balls,b]]){if(!n&&!m.count)continue;m.count=n;m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;}
 }
 draw(eye){
  this.dirty=false;this.seen=eye?{...eye}:null;const n={},send=(kind,c)=>{const m=this.models.find(q=>q.kind===kind),i=n[kind]=(n[kind]??-1)+1;for(const p of m.parts){if(i>=p.instanceMatrix.count){n[kind]--;return;}p.setMatrixAt(i,M);p.setColorAt(i,C.set(p.userData.tinted?c:'#ffffff'));}};
  // A wider cone than the camera's, so turning a little needs no new list.
  const wide=eye&&{...eye};for(const t of this.list){if(t.gone)continue;if(wide){const dx=t.x-wide.x,dz=t.z-wide.z,d=Math.hypot(dx,dz);if(d>(t.kind==='lamp'?230:95)||d>40&&dx*Math.sin(wide.yaw)+dz*Math.cos(wide.yaw)<d*.12)continue;}
   if(t.kind==='lamp'){const a=t.fall?t.fall.a:0,d=t.fall?t.fall.dir:0;AX.set(Math.cos(d),0,-Math.sin(d));Q.setFromAxisAngle(AX,a*.28);M.compose(P.set(t.x,t.y,t.z),Q,S);send('stub',t.c);P.set(0,.7,0).applyQuaternion(Q);Q.setFromAxisAngle(AX,a);M.compose(P.set(t.x+P.x,t.y+P.y,t.z+P.z),Q,S);send('lamp',t.c);if(t.wired)send('meter',t.c);continue;}
   if(t.fly){const h=THINGS[t.kind].h/2;P.set(0,-h,0).applyQuaternion(t.fly.q);M.compose(P.set(t.x+P.x,t.fly.y+P.y,t.z+P.z),t.fly.q,S);}else{Q.setFromAxisAngle(AX.set(0,1,0),t.yaw);M.compose(P.set(t.x,t.y,t.z),Q,S);}send(t.kind,t.c);}
  for(const {kind,parts}of this.models)for(const p of parts){p.count=(n[kind]??-1)+1;p.instanceMatrix.needsUpdate=true;if(p.instanceColor)p.instanceColor.needsUpdate=true;}
 }
}
