// Stand-ins for things far away. One simple shape carries several colours, so a distant person or car costs a hundred
// triangles and shares one draw call with every other of its kind.
import * as THREE from '../../../dist/vendor/three.module.js';
const color=new THREE.Color();
/** Which colour a corner takes: its own, or one of the three the instance brings. */
export const OWN=0,TOP=1,LOW=2,SKIN=3;
/** Gathers boxes, tubes and balls into one geometry with a colour role at every corner. */
export class Rough{
 constructor(){this.p=[];this.n=[];this.c=[];this.r=[];}
 add(g,m,c,role=OWN){const f=g.index?g.toNonIndexed():g,a=f.attributes.position,b=f.attributes.normal,v=new THREE.Vector3(),nm=new THREE.Matrix3().getNormalMatrix(m);color.set(c||'#ffffff');for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(m);this.p.push(v.x,v.y,v.z);v.fromBufferAttribute(b,i).applyMatrix3(nm).normalize();this.n.push(v.x,v.y,v.z);this.c.push(color.r,color.g,color.b);this.r.push(role);}return this;}
 at(x,y,z,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1){return new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new THREE.Vector3(sx,sy,sz));}
 /** A box whose top may be narrower: tx and tz are the share of width and depth left at the top. */
 box(w,h,d,x,y,z,c,role=OWN,{tx=1,tz=1,rx=0,ry=0,rz=0,shift=0}={}){const g=new THREE.BoxGeometry(w,h,d),p=g.attributes.position;if(tx!==1||tz!==1||shift){for(let i=0;i<p.count;i++)if(p.getY(i)>0){p.setX(i,p.getX(i)*tx);p.setZ(i,p.getZ(i)*tz+shift);}g.computeVertexNormals();}return this.add(g,this.at(x,y,z,rx,ry,rz),c,role);}
 rod(a,b,r,c,role=OWN,sides=5,r2=r){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A),l=d.length(),q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return this.add(new THREE.CylinderGeometry(r2,r,l,sides,1,l>r*3),new THREE.Matrix4().compose(A.add(B).multiplyScalar(.5),q,new THREE.Vector3(1,1,1)),c,role);}
 ball(x,y,z,rx,ry,rz,c,role=OWN,detail=0){return this.add(new THREE.IcosahedronGeometry(1,detail),this.at(x,y,z,0,0,0,rx,ry,rz),c,role);}
 /** Four corners. */
 quad(a,b,c0,d,c,role=OWN){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([...a,...b,...c0,...a,...c0,...d],3));g.computeVertexNormals();return this.add(g,new THREE.Matrix4(),c,role);}
 done(){const g=new THREE.BufferGeometry(),f=(a,n)=>new THREE.Float32BufferAttribute(a,n);g.setAttribute('position',f(this.p,3));g.setAttribute('normal',f(this.n,3));g.setAttribute('color',f(this.c,3));g.setAttribute('role',f(this.r,1));return g;}
}
/** A material that picks the colour by role, and swings the legs of walkers. */
export function roleMaterial(walks=false,o={}){
 const m=new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.8,vertexColors:true,...o});
 m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float role;'+(walks?'attribute vec3 iLow,iSkin;attribute vec2 iWalk;':'')).replace('#include <color_vertex>',`#include <color_vertex>
#ifdef USE_INSTANCING_COLOR
vColor=role<.5?color:color*(${walks?'role<1.5?instanceColor:role<2.5?iLow:iSkin':'instanceColor'});
#endif`).replace('#include <begin_vertex>','#include <begin_vertex>'+(walks?`
if(role>1.5&&role<2.5&&transformed.y<.84){transformed.xz*=1.+iWalk.y*vec2(.55,.75);transformed.z+=sign(transformed.x)*iWalk.x*(.84-transformed.y);}`:''));};
 m.customProgramCacheKey=()=>'role-'+walks;return m;
}
const shapes=new Map(),once=(k,f)=>{if(!shapes.has(k)){const g=f(new Rough()).done();g.userData.key='far-'+k;shapes.set(k,g);}return shapes.get(k);};
const man=(k,x,y,z,s=1,seated=false)=>{const at=(a,b,c)=>[x+a*s,y+b*s,z+c*s];k.rod(at(0,.78,0),at(0,1.36,0),.17*s,0,TOP,6,.15*s);k.ball(...at(0,1.54,0),.095*s,.13*s,.105*s,0,SKIN);k.ball(...at(0,1.6,-.02),.105*s,.1*s,.115*s,'#17110e');for(const q of [-1,1]){k.rod(at(q*.2,1.3,0),seated?at(q*.17,1.02,.3):at(q*.23,.8,.02),.045*s,0,TOP,4);if(seated)k.rod(at(q*.09,.82,0),at(q*.1,.7,.42),.075*s,0,LOW,4).rod(at(q*.1,.7,.42),at(q*.1,.3,.36),.055*s,0,LOW,4);else k.rod(at(q*.085,.82,0),at(q*.085,0,0),.075*s,0,LOW,4,.075*s);}return k;};
export const farPerson=()=>once('person',k=>man(k,0,0,0));
// Riders on far vehicles wear fixed colours: only the paint varies.
const sit=(k,x,y,z,shirt,low='#39465a',s=1)=>{const at=(a,b,c)=>[x+a*s,y+b*s,z+c*s];k.rod(at(0,.78,0),at(0,1.36,.04),.17*s,shirt,OWN,5,.15*s);k.ball(...at(0,1.54,.04),.1*s,.13*s,.11*s,'#7a5138');for(const q of [-1,1]){k.rod(at(q*.19,1.28,.02),at(q*.17,1.05,.36),.045*s,shirt,OWN,3);k.rod(at(q*.09,.84,0),at(q*.1,.66,.4),.075*s,low,OWN,4);k.rod(at(q*.1,.66,.4),at(q*.1,.28,.32),.055*s,low,OWN,3);}};
const DARK='#1b2023',GLASS='#5b737b',LAMP='#fff3cf',RED='#c9362d',tyres=(k,x,z,r,w=.2)=>{for(const s of [-1,1])for(const q of z)k.rod([s*x-w/2,r,q],[s*x+w/2,r,q],r,DARK,OWN,8);};
const VEHICLE={
 car:k=>{k.box(1.84,.56,3.6,0,.63,0,0,TOP,{tx:.96,tz:.96});k.box(1.6,.56,2.3,0,1.2,-.2,GLASS,OWN,{tx:.8,tz:.56});k.box(1.24,.06,1.26,0,1.52,-.2,0,TOP);tyres(k,.84,[-1.1,1.1],.34);for(const s of [-1,1]){k.box(.36,.14,.05,s*.6,.67,1.79,LAMP);k.box(.36,.14,.05,s*.6,.74,-1.79,RED);}},
 gt:k=>{k.box(2,.46,4.2,0,.55,0,0,TOP,{tx:.92,tz:.86});k.box(1.5,.42,2.2,0,.98,-.1,GLASS,OWN,{tx:.72,tz:.4});k.box(1.06,.05,.9,0,1.22,-.2,0,TOP);k.box(2.05,.05,.36,0,1.17,-1.84,DARK);for(const s of [-1,1]){k.box(.06,.3,.1,s*.66,1,-1.82,DARK);k.box(.5,.07,.05,s*.55,.66,-2.06,RED);k.box(.4,.06,.1,s*.62,.6,1.93,LAMP);}tyres(k,.93,[-1.36,1.3],.37,.26);},
 bus:k=>{k.box(2.36,1.24,8.3,0,1.1,0,0,TOP);k.box(2.24,1,8.1,0,2.2,0,GLASS);k.box(2.3,.26,8.2,0,2.8,0,0,TOP,{tx:.9,tz:.97});for(const s of [-1,1]){for(let n=0;n<=6;n++)k.box(.08,1,.1,s*1.1,2.2,-3.95+n*1.28,'#efe3bd');k.box(.03,.14,7.9,s*1.19,1.48,0,'#efe3bd');for(let n=0;n<6;n++)k.box(.03,.3,.3,s*1.19,1.08,-3.2+n*1.28,['#e8427c','#ffffff','#2f8fd0'][n%3],OWN,{rx:.785});k.box(.34,.24,.05,s*.8,.86,4.17,LAMP);k.box(.2,.4,.05,s*.95,1.1,-4.17,RED);}k.box(1.9,.28,.04,0,2.8,4.13,'#7a1f1f');k.box(1.6,.3,3.2,0,3.1,-1.6,'#8d7a55');tyres(k,1.03,[-2.6,2.7],.5,.28);},
 rickshaw:k=>{k.box(1.2,.46,1.1,0,.8,-.55,0,TOP,{tx:1.04});k.box(1.06,.16,.6,0,1.05,-.6,'#c2344c');k.box(1.3,.86,1,0,1.62,-.86,0,TOP,{tx:.55,tz:.7});k.box(1.32,.1,1.02,0,1.3,-.86,'#f2c23a');k.box(1.1,.44,.04,0,.86,-1.17,'#58b4e0');for(const [x,z]of [[-.76,-.68],[.76,-.68],[0,1.35]])k.rod([x-.02,.44,z],[x+.02,.44,z],.44,'#3a4042',OWN,10);k.rod([0,.5,-.3],[0,1.1,.45],.04,0,TOP,4);k.rod([0,1.1,.45],[0,1.05,1],.04,0,TOP,4);k.rod([0,.44,1.35],[0,1.42,.95],.03,'#c9cfce',OWN,4);sit(k,0,.42,.44,'#ddd0b0','#4b7a55',.95);sit(k,-.2,.24,-.6,'#aa5d77','#7a2f45',.9);},
 cng:k=>{k.box(1.44,.6,2.2,0,.66,-.08,0,TOP,{tz:.92});k.box(1.36,.18,2,0,1.74,-.2,'#1f5a48',OWN,{tx:.9,tz:.9});k.box(1.1,.62,.05,0,1.32,.8,GLASS,OWN,{rx:-.2});k.box(1.2,.7,.08,0,1.3,-1.1,'#1f5a48');for(const s of [-1,1])for(const z of [-.32,.34])k.box(.05,1,.05,s*.7,1.2,z,0,TOP);k.box(.7,.12,.04,0,1.73,.78,'#f2c23a');k.ball(.3,.83,1.06,.09,.09,.06,LAMP);k.ball(-.3,.83,1.06,.09,.09,.06,LAMP);sit(k,0,.42,-.1,'#5d8e9b','#39465a',.85);tyres(k,.66,[-.65],.31,.14);k.rod([-.07,.31,.88],[.07,.31,.88],.31,DARK,OWN,8);},
 moto:k=>{k.box(.3,.3,.7,0,.98,.2,0,TOP,{tz:.8});k.box(.26,.1,.8,0,.96,-.45,DARK);k.box(.26,.3,.45,0,.55,.08,'#6d7472');for(const z of [-.7,.78])k.rod([-.06,.36,z],[.06,.36,z],.36,DARK,OWN,9);k.box(.7,.05,.05,0,1.16,.44,DARK);k.ball(0,1.04,.66,.1,.1,.08,LAMP);sit(k,0,.22,-.3,'#3d5a73','#2b2f36');k.ball(0,1.78,-.24,.14,.15,.155,0,TOP);},
 bike:k=>{for(const z of [-.68,.78])k.rod([-.018,.43,z],[.018,.43,z],.43,'#4a5052',OWN,9);k.rod([0,.43,-.68],[0,1,-.25],.025,0,TOP,3);k.rod([0,1,-.25],[0,1.08,.54],.03,0,TOP,3);k.rod([0,.45,.1],[0,1.08,.54],.03,0,TOP,3);k.box(.5,.04,.04,0,1.4,.5,'#c9cfce');sit(k,0,.4,-.16,'#668d9d');},
 leguna:k=>{k.box(1.7,.6,1.7,0,.72,1.2,0,TOP,{tz:.95});k.box(1.56,.75,1.3,0,1.42,1,GLASS,OWN,{tx:.88,tz:.7});k.box(1.72,.42,2.5,0,.78,-.9,0,TOP);k.box(1.76,.13,3.3,0,1.93,-.45,'#f2c23a');for(const s of [-1,1]){k.box(.05,1,.05,s*.82,1.4,-2.05,'#e4e0cf');k.box(.04,.1,2.4,s*.87,.98,-.9,'#e8427c');k.ball(s*.6,.76,2.04,.12,.1,.06,LAMP);}for(const [x,z,c]of [[-.6,-.4,'#c98aa0'],[.6,-.9,'#d7d0bc'],[-.6,-1.5,'#a8503f'],[.6,-1.7,'#5d8e9b']])k.box(.36,.6,.3,x,1.35,z,c,OWN,{tx:.6});tyres(k,.8,[-1.25,1.3],.345);},
 ambulance:k=>{k.box(1.9,1.72,3,0,1.28,-.7,0,TOP,{tx:.94});k.box(1.86,.7,1.5,0,.74,1.5,0,TOP,{tz:.92});k.box(1.7,.8,1.2,0,1.5,1.1,GLASS,OWN,{tx:.9,tz:.3,shift:-.3});for(const s of [-1,1]){k.box(.03,.18,4,s*.955,1.02,-.1,'#c62f36');k.box(.03,.5,.15,s*.95,1.66,-.75,'#c62f36');k.box(.03,.15,.5,s*.95,1.66,-.75,'#c62f36');k.box(.32,.18,.05,s*.66,.76,2.25,LAMP);}k.box(.45,.2,.28,-.42,2.27,.45,'#ff3b30');k.box(.45,.2,.28,.42,2.27,.45,'#3478ff');tyres(k,.86,[-1.45,1.45],.385);},
};
VEHICLE.storm=VEHICLE.gt;VEHICLE.van=k=>{k.box(1.3,.12,2,0,.8,-.6,'#a67c46');for(const [x,z]of [[-.74,-.7],[.74,-.7],[0,1.4]])k.rod([x-.02,.44,z],[x+.02,.44,z],.44,'#3a4042',OWN,9);k.rod([0,.74,.4],[0,.5,1.4],.04,'#3f5f66',OWN,3);sit(k,0,.38,.62,'#d9d2ba','#4b7a55');sit(k,-.4,.05,-.5,'#c0597d','#7a2f45',.92);sit(k,.4,.05,-1,'#5d8e9b','#39465a',.92);};
VEHICLE.tractor=k=>{k.box(.85,.7,1.7,0,1.05,.9,'#c9402f');k.box(1.1,.35,1.1,0,.85,-.35,'#c9402f');for(const s of [-1,1]){k.rod([s*.7,.7,-.55],[s*.95,.7,-.55],.7,DARK,OWN,9);k.rod([s*.45,.38,1.45],[s*.65,.38,1.45],.38,DARK,OWN,8);k.rod([s*.95,.44,-3.2],[s*1.15,.44,-3.2],.44,DARK,OWN,8);}k.box(1.9,.7,2.6,0,1.1,-3.1,'#3f7a4f');k.box(1.7,.5,2.4,0,1.6,-3.1,'#d8b45c');sit(k,0,.5,-.4,'#e6e0cc','#4b7a55');};
export const farVehicle=kind=>VEHICLE[kind]?once(kind,k=>{VEHICLE[kind](k);return k;}):null;
export const FAR_KINDS=Object.keys(VEHICLE);
const cars=roleMaterial(false),folk=roleMaterial(true);
const legs=a=>(a.legs||a.m?.legs)?.[0],tones=a=>a.tones||a.m?.tones;
/** The batches that hold stand-ins for a list of owners. */
export class FarField{
 constructor(scene,owners){
  const sets=new Map();for(const a of owners){const t=tones(a),kind=t?'person':a.is||a.kind,g=t?farPerson():farVehicle(kind);a.stand=g?kind:null;if(!g)continue;if(!sets.has(kind))sets.set(kind,{g,person:Boolean(t),list:[]});sets.get(kind).list.push(a);}
  this.sets=[...sets.values()].map(({g,person,list})=>{const n=list.length,geo=person?g.clone():g,mesh=new THREE.InstancedMesh(geo,person?folk:cars,n);if(person){for(const [name,size]of [['iLow',3],['iSkin',3],['iWalk',2]]){const at=new THREE.InstancedBufferAttribute(new Float32Array(n*size),size);at.setUsage(THREE.DynamicDrawUsage);geo.setAttribute(name,at);}}mesh.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(n*3),3);mesh.instanceColor.setUsage(THREE.DynamicDrawUsage);mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);mesh.count=0;mesh.visible=false;mesh.frustumCulled=false;mesh.receiveShadow=false;scene.add(mesh);const paint=list.map(a=>{const t=tones(a);return person?[t.top,t.low,t.skin].map(c=>new THREE.Color(c)):[new THREE.Color(a.paint||'#c9b483')];});return {mesh,list,paint,person};});
 }
 draw(far,groupOf){for(const {mesh,list,paint,person}of this.sets){const M=mesh.instanceMatrix.array,C=mesh.instanceColor.array,g=mesh.geometry.attributes;let n=0;for(let q=0;q<list.length;q++){const a=list[q];if(!far(a))continue;M.set(groupOf(a).matrixWorld.elements,n*16);const p=paint[q];C[n*3]=p[0].r;C[n*3+1]=p[0].g;C[n*3+2]=p[0].b;if(person){p[1].toArray(g.iLow.array,n*3);p[2].toArray(g.iSkin.array,n*3);const t=tones(a);g.iWalk.array[n*2]=-(legs(a)?.rotation.x||0);g.iWalk.array[n*2+1]=t.long?1:0;}n++;}mesh.count=n;mesh.visible=n>0;if(!n)continue;mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true;if(person)g.iLow.needsUpdate=g.iSkin.needsUpdate=g.iWalk.needsUpdate=true;}}
}
/** One far vehicle on its own, for cars that stand in car parks. */
export function farCar(kind,paint){const g=farVehicle(kind);if(!g)return null;const m=new THREE.InstancedMesh(g,cars,1);m.setMatrixAt(0,new THREE.Matrix4());m.setColorAt(0,color.set(paint));m.userData.shared=true;return m;}
