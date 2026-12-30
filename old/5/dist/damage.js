// Bits that come off cars, dents left behind, and burst tyres.
import * as THREE from '../../../dist/vendor/three.module.js';
import {groundHeight} from './outlands.js?v=dhaka-22';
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
export function mend(v){if(v.burnt)return;beat(v);v.lost=[];v.flat=-1;v.bare=false;for(const m of v.model.group.children)if(m.material?.transparent)m.visible=true;for(const m of v.model.group.children.filter(o=>o.userData.scar))m.removeFromParent();for(const w of v.model.wheels)w.scale.y=w.scale.z=1;}

// --- Dents, fire and the blast ------------------------------------------------
const ripple=(x,y,z)=>{const s=Math.sin(x*23.7+y*41.3+z*17.9)*1375.5;return s-Math.floor(s);},METAL=new THREE.Color('#5c6162'),SOOT=new THREE.Color('#141210');
const shells=v=>v.model.group.children.filter(m=>m.isMesh&&m.userData.baked);
/** Where on its outline a vehicle was touched, in its own axes: the normal points from the obstacle to the vehicle. */
export function touch(car,normal,point){const s=Math.sin(car.yaw),c=Math.cos(car.yaw),x=-(normal.x*c-normal.z*s),z=-(normal.x*s+normal.z*c),k=Math.min(Math.abs(x)>.01?car.hx/Math.abs(x):99,Math.abs(z)>.01?car.hz/Math.abs(z):99);let px=x*k,pz=z*k;if(point){const dx=point.x-car.x,dz=point.z-car.z,lx=dx*c-dz*s,lz=dx*s+dz*c;if(Math.abs(x)>Math.abs(z))pz=Math.max(-car.hz,Math.min(car.hz,lz));else px=Math.max(-car.hx,Math.min(car.hx,lx));}return {x:px,z:pz,nx:-x,nz:-z};}
/** Push the skin in around a point of the body and scrape the paint there. at: {x, y, z, nx, nz} in the vehicle's axes. */
export function dent(v,at,depth,radius=.6){
 let moved=0;for(const mesh of shells(v)){
  const g=mesh.geometry,P=g.attributes.position,N=g.attributes.normal,C=g.attributes.color,S=g.attributes.gloss,p=P.array,n=N.array,c=C.array,rest=g.userData.rest??={p:p.slice(),n:n.slice(),c:c.slice(),s:S?.array.slice()},hit=new Uint8Array(P.count);let any=false;
  for(let i=0;i<P.count;i++){const k=i*3,x=p[k],y=p[k+1],z=p[k+2],dx=x-at.x,dy=(y-at.y)*.85,dz=z-at.z,r=Math.sqrt(dx*dx+dy*dy+dz*dz)/radius;if(r>=1)continue;
   const f=(1-r*r)**2,q=ripple(Math.round(x*50),Math.round(y*50),Math.round(z*50)),d=depth*f*(.72+.56*q),nx=x+at.nx*d,nz=z+at.nz*d,ny=y+(q-.5)*depth*f*.5,ex=nx-rest.p[k],ey=ny-rest.p[k+1],ez=nz-rest.p[k+2],e=Math.hypot(ex,ey,ez),lim=e>.36?.36/e:1;
   p[k]=rest.p[k]+ex*lim;p[k+1]=rest.p[k+1]+ey*lim;p[k+2]=rest.p[k+2]+ez*lim;hit[i]=1;any=true;moved++;
   if(!mesh.material.transparent){const patch=ripple(Math.round(x*9),Math.round(y*13),Math.round(z*9)),bare=Math.min(1,Math.max(0,(f*(.5+depth*2)-patch*.75-.12)*2.6)),dirt=1-.42*f*(.6+.8*q);c[k]=(c[k]+(METAL.r-c[k])*bare)*dirt;c[k+1]=(c[k+1]+(METAL.g-c[k+1])*bare)*dirt;c[k+2]=(c[k+2]+(METAL.b-c[k+2])*bare)*dirt;if(S&&S.array[i]<1.5)S.array[i]*=1-.6*f;else if(S&&f>.25)S.array[i]=.3;}
  }
  if(!any)continue;
  // Creased light: every bent facet leans towards its own true normal.
  for(let i=0;i<P.count;i+=3){if(!hit[i]&&!hit[i+1]&&!hit[i+2])continue;const a=i*3,ux=p[a+3]-p[a],uy=p[a+4]-p[a+1],uz=p[a+5]-p[a+2],vx=p[a+6]-p[a],vy=p[a+7]-p[a+1],vz=p[a+8]-p[a+2],fx=uy*vz-uz*vy,fy=uz*vx-ux*vz,fz=ux*vy-uy*vx,l=Math.hypot(fx,fy,fz);if(l<1e-9)continue;for(let j=0;j<3;j++){const k=a+j*3,x=n[k]*.4+fx/l*.6,y=n[k+1]*.4+fy/l*.6,z=n[k+2]*.4+fz/l*.6,m=Math.hypot(x,y,z)||1;n[k]=x/m;n[k+1]=y/m;n[k+2]=z/m;}}
  P.needsUpdate=N.needsUpdate=C.needsUpdate=true;if(S)S.needsUpdate=true;
 }
 return moved;
}
/** Smooth and painted again. */
function beat(v){for(const mesh of shells(v)){const g=mesh.geometry,r=g.userData.rest;if(!r)continue;for(const [k,a]of [['position',r.p],['normal',r.n],['color',r.c],['gloss',r.s]])if(a){g.attributes[k].array.set(a);g.attributes[k].needsUpdate=true;}}for(const m of v.model.group.children.filter(o=>o.userData.hole))m.removeFromParent();}
/** Burnt out: paint gone, glass gone, tyres flat. */
export function char(v){const black=o=>o.traverse(m=>{const c=m.isMesh&&m.userData.baked&&m.geometry.attributes.color;if(!c)return;const g=m.geometry;if(m.material.transparent){m.visible=false;return;}for(let i=0;i<c.count;i++){const q=ripple(g.attributes.position.getX(i),g.attributes.position.getY(i),g.attributes.position.getZ(i)),k=.55+q*.9;c.setXYZ(i,SOOT.r*k+q*q*.05,SOOT.g*k+q*q*.022,SOOT.b*k+q*q*.01);}c.needsUpdate=true;if(g.attributes.gloss){g.attributes.gloss.array.fill(0);g.attributes.gloss.needsUpdate=true;}});black(v.model.group);for(const l of v.model.lamps||[])l.visible=false;for(const w of v.model.wheels)w.scale.y=w.scale.z=.8;for(const m of v.model.group.children)if(m.userData.label)m.visible=false;}
/** Does it have an engine and a tank to catch fire? */
export const burns=kind=>BODY.has(kind)||['moto','superbike','heli','plane'].includes(kind);
/** What a blast does at a distance in metres: harm 0-1 and how fast it throws people. */
export const blast=(d,reach=8.5)=>{const k=Math.max(0,1-d/reach);return {harm:k*k*(3-2*k),throw:k?4+9*k:0};};
/** The first box a ray meets: cubes are {x,y,z,w,h,d,ry}. Returns {t, x, y, z, n, cube} or null. */
export function seen(from,dir,cubes,far=95,near=0){
 let best=null,T=far;for(const c of cubes){if(c.rx||c.rz)continue;const dx=c.x-from.x,dy=c.y-from.y,dz=c.z-from.z,R=(c.w+c.h+c.d)*.6,along=dx*dir.x+dy*dir.y+dz*dir.z;if(along<-R||along-R>T)continue;const ex=dx-dir.x*along,ey=dy-dir.y*along,ez=dz-dir.z*along;if(ex*ex+ey*ey+ez*ez>R*R)continue;
  const s=Math.sin(c.ry||0),k=Math.cos(c.ry||0),o=[-(dx*k-dz*s),-dy,-(dx*s+dz*k)],v=[dir.x*k-dir.z*s,dir.y,dir.x*s+dir.z*k],h=[c.w/2,c.h/2,c.d/2];let a=near,b=T,axis=-1;for(let i=0;i<3&&a<=b;i++){if(Math.abs(v[i])<1e-6){if(Math.abs(o[i])>h[i])a=1e9;continue;}let p=(-h[i]-o[i])/v[i],q=(h[i]-o[i])/v[i];if(p>q)[p,q]=[q,p];if(p>a){a=p;axis=i;}b=Math.min(b,q);}
  if(a>b||axis<0||a>=T)continue;T=a;const w=-Math.sign(v[axis]),n=axis===1?{x:0,y:w,z:0}:axis===0?{x:k*w,y:0,z:-s*w}:{x:s*w,y:0,z:k*w};best={t:a,x:from.x+dir.x*a,y:from.y+dir.y*a,z:from.z+dir.z*a,n,cube:c};}
 return best;
}
