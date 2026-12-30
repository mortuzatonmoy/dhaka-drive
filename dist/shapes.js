// A small workshop for smooth shapes: curved hulls, tubes, balls and rounded boxes gathered into a few meshes,
// with lacquer and glass that mirror the sky.
import * as THREE from './vendor/three.module.js';
import {weather} from './surface.js?v=dhaka-27';
let light=false;
/** Fewer corners for phones. */
export const plainer=on=>{light=on;};
export const PAINT='paint';
/** Lacquer, chrome, glass and lamps. The `gloss` of a point says how much it mirrors: 0 none, 1 glass; 2 is a lamp that shines at night. */
export function gloss(material,name='coat'){
 material.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{uSky:weather.uSky,uNight:weather.uNight});
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float gloss;varying float vGloss;varying vec3 vAt;').replace('#include <project_vertex>',`#include <project_vertex>
vGloss=gloss;{vec4 wp=vec4(transformed,1.);
#ifdef USE_INSTANCING
wp=instanceMatrix*wp;
#endif
vAt=(modelMatrix*wp).xyz;}`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 uSky;uniform float uNight;varying float vGloss;varying vec3 vAt;').replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nif(vGloss>.05&&vGloss<1.5){roughnessFactor=mix(roughnessFactor,.22,min(1.,vGloss*1.6));}').replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
if(vGloss>.05&&vGloss<1.5){vec3 c=diffuseColor.rgb;float hi=max(c.r,max(c.g,c.b)),lo=min(c.r,min(c.g,c.b));
#ifndef GLASS
 // Shiny and grey is chrome or steel; the rest is paint under a clear coat.
 steel=smoothstep(.55,.64,vGloss)*(1.-smoothstep(.16,.4,(hi-lo)/max(hi,.02)))*step(.02,hi);metalnessFactor=max(steel,.38*smoothstep(.1,.4,vGloss)*smoothstep(.12,.4,(hi-lo)/max(hi,.02)));roughnessFactor=mix(roughnessFactor,.34-.2*vGloss,steel);
#endif
}`).replace('void main() {','void main() {\nfloat steel=0.;').replace('#include <lights_physical_fragment>',`#include <lights_physical_fragment>
#ifdef USE_CLEARCOAT
if(vGloss>.05&&vGloss<1.5){float on=smoothstep(.1,.4,vGloss)*(1.-steel);material.clearcoat=on;material.clearcoatRoughness=.06;material.roughness=mix(material.roughness,.36,on);}else material.clearcoat=0.;
#endif`).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
if(vGloss>1.5)totalEmissiveRadiance+=diffuseColor.rgb*(.12+uNight*1.3);
else if(vGloss>.05){vec3 n=normalize(normal),v=normalize(vViewPosition);float fr=pow(1.-clamp(dot(n,v),0.,1.),4.);
 vec3 r=(vec4(reflect(-v,n),0.)*viewMatrix).xyz;
 // Sky above, a dark street below, and soft streaks that slide along as things move.
 float up=smoothstep(-.12,.16,r.y),wave=.86+.24*sin(r.x*7.+vAt.x*.33)*sin(r.z*6.+vAt.z*.31);
 #ifndef USE_ENVMAP
 vec3 env=mix(uSky*.16+.015,uSky*(.72+.45*max(0.,r.y))*wave,up);
 totalEmissiveRadiance+=env*vGloss*(.13+.75*fr);
#endif
#ifdef GLASS
 diffuseColor.a=clamp(diffuseColor.a+fr*.6+up*.1,0.,1.);
#endif
}`);
  if(name==='glass')s.fragmentShader='#define GLASS\n'+s.fragmentShader;
 };
 material.customProgramCacheKey=()=>'gloss-'+name;return material;
}
const lacquers=[];let deep=true;
/** Paint under a clear coat, as on cars. */
export function lacquer(o){const m=gloss(new THREE.MeshPhysicalMaterial({roughness:.62,vertexColors:true,clearcoat:deep?1:0,...o}));lacquers.push(m);return m;}
/** The clear coat costs the graphics card a little more, so weak ones do without. */
export function clearCoats(on){deep=on;for(const m of lacquers)if((m.clearcoat>0)!==on){m.clearcoat=on?1:0;m.needsUpdate=true;}}
const coats=new Map();
/** Lacquer of one colour, laid over the shades already in a shape. */
export function coat(c){if(!coats.has(c))coats.set(c,lacquer({color:c}));return coats.get(c);}
export const pane=gloss(new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.05,vertexColors:true,transparent:true,opacity:.5,depthWrite:false}),'glass');
const color=new THREE.Color(),cubeFlat=new THREE.BoxGeometry(1,1,1).toNonIndexed(),v=new THREE.Vector3(),up=new THREE.Vector3(0,1,0),place=new THREE.Matrix4(),q=new THREE.Quaternion(),nm=new THREE.Matrix3();
const made=new Map();
const share=(key,make)=>{if(!made.has(key)){const g=make(),f=g.index?g.toNonIndexed():g;made.set(key,f);}return made.get(key);};
export class Kit{
 /** rough: for whole buildings on phones, with plain corners and without the tiniest parts. */
 constructor(rough=false){this.lists={paint:[],trim:[],glass:[]};this.sheen=.42;this.rough=rough;}
 put(geometry,matrix,c,shine=0,shade=null){
  const list=shine==='glass'?this.lists.glass:c===PAINT?this.lists.paint:this.lists.trim,p=geometry.attributes.position,n=geometry.attributes.normal,base=geometry.attributes.color;nm.getNormalMatrix(matrix);color.set(c===PAINT?'#ffffff':c);const flip=matrix.determinant()<0,g=shine==='glass'?1:shine||(c===PAINT?this.sheen:0);
  for(let i=0;i<p.count;i++){const k=flip?i-i%3+[0,2,1][i%3]:i;v.fromBufferAttribute(p,k).applyMatrix4(matrix);const y=v.y,x=v.x,z=v.z;v.fromBufferAttribute(n,k).applyMatrix3(nm).normalize();const s=shade?shade(x,y,z,v):1;list.push(x,y,z,v.x,v.y,v.z,color.r*s*(base?base.getX(k):1),color.g*s*(base?base.getY(k):1),color.b*s*(base?base.getZ(k):1),g);}
  return this;
 }
 box(w,h,d,x,y,z,c,{rx=0,ry=0,rz=0,shine=0}={}){if(this.rough&&[w,h,d].sort((a,b)=>a-b)[1]<.045)return this;q.setFromEuler(new THREE.Euler(rx,ry,rz));return this.put(cubeFlat,place.compose(new THREE.Vector3(x,y,z),q,new THREE.Vector3(w,h,d)),c,shine);}
 /** A rounded block. */
 soft(w,h,d,x,y,z,c,{r=.08,rx=0,ry=0,rz=0,shine=0}={}){if(this.rough)return this.box(w,h,d,x,y,z,c,{rx,ry,rz,shine});
  const g=share('soft'+[w,h,d,r].join(),()=>{const s=new THREE.BoxGeometry(1,1,1,light?2:3,light?2:3,light?2:3),p=s.attributes.position,n=s.attributes.normal,hw=w/2,hh=h/2,hd=d/2,t=Math.min(r,hw,hh,hd);const snap=(u,H)=>{const a=Math.abs(u)*2;return Math.sign(u)*(a>.99?H:light?0:H-t);};for(let i=0;i<p.count;i++){const a=new THREE.Vector3(snap(p.getX(i),hw),snap(p.getY(i),hh),snap(p.getZ(i),hd)),c0=new THREE.Vector3(Math.max(-hw+t,Math.min(hw-t,a.x)),Math.max(-hh+t,Math.min(hh-t,a.y)),Math.max(-hd+t,Math.min(hd-t,a.z))),o=a.clone().sub(c0),l=o.length();if(l>0){o.multiplyScalar(1/l);const b=c0.addScaledVector(o,t);p.setXYZ(i,b.x,b.y,b.z);n.setXYZ(i,o.x,o.y,o.z);}}return s;});
  q.setFromEuler(new THREE.Euler(rx,ry,rz));return this.put(g,place.compose(new THREE.Vector3(x,y,z),q,new THREE.Vector3(1,1,1)),c,shine);
 }
 ball(x,y,z,rx,ry,rz,c,{shine=0,sides=10}={}){const big=Math.max(rx,ry,rz);if(this.rough&&big<.06)return this;const s=this.rough&&big>.8?14:light?6:sides,g=share('ball'+s,()=>new THREE.SphereGeometry(1,s,Math.max(3,s>>1)));return this.put(g,place.compose(new THREE.Vector3(x,y,z),new THREE.Quaternion(),new THREE.Vector3(rx,ry,rz)),c,shine);}
 /** A straight tube between two points. */
 tube(a,b,r,c,{shine=0,sides=7,r2=r}={}){const wide=Math.max(r,r2),thin=this.rough&&wide<.1,s=this.rough?(wide>1?16:wide>.3?10:wide>.12?6:wide>.05?4:3):light?5:sides,A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),l=A.distanceTo(B);if(this.rough&&wide<.03&&l<.4)return this;const g=share('tube'+s+':'+(r2/r).toFixed(2)+thin,()=>new THREE.CylinderGeometry(r2/r,1,1,s,1,thin));q.setFromUnitVectors(up,B.clone().sub(A).normalize());return this.put(g,place.compose(A.add(B).multiplyScalar(.5),q,new THREE.Vector3(r,l,r)),c,shine);}
 /** A bent tube through several points. */
 pipe(points,r,c,o){for(let k=1;k<points.length;k++)this.tube(points[k-1],points[k],r,c,o);return this;}
 /** A flat dot of paint facing one way: '+x', '-x', '+z' or '-z'. */
 spot(x,y,z,r,c,way='+z',sides=6){const g=share('spot'+sides,()=>new THREE.CircleGeometry(1,sides));q.setFromEuler(new THREE.Euler(0,{'+z':0,'-z':Math.PI,'+x':Math.PI/2,'-x':-Math.PI/2}[way],0));return this.put(g,place.compose(new THREE.Vector3(x,y,z),q,new THREE.Vector3(r,r,1)),c);}
 /** A flat ring; `turn` 'x' stands it like a wheel, 'z' like a dial. */
 hoop(x,y,z,R,r,c,{turn='x',shine=0,arc=Math.PI*2,from=0,rx=0,sides=16,thick=5}={}){const s=Math.max(4,Math.ceil((light?.6:1)*sides*arc/(Math.PI*2))),t0=light?3:thick,g=share(['hoop',R,r,s,arc,from,t0].join(),()=>{const t=new THREE.TorusGeometry(R,r,t0,s,arc);t.rotateZ(from);return t;});q.setFromEuler(new THREE.Euler(rx,turn==='x'?Math.PI/2:0,0));return this.put(g,place.compose(new THREE.Vector3(x,y,z),q,new THREE.Vector3(1,1,1)),c,shine);}
 disc(x,y,z,r,w,c,{turn='x',shine=0,sides=16,rx=0}={}){const s=light?8:sides,g=share('disc'+s,()=>{const t=new THREE.CylinderGeometry(1,1,1,s);t.rotateZ(Math.PI/2);return t;});q.setFromEuler(new THREE.Euler(rx,turn==='z'?Math.PI/2:0,turn==='y'?Math.PI/2:0));return this.put(g,place.compose(new THREE.Vector3(x,y,z),q,new THREE.Vector3(w,r,r)),c,shine);}
 /**
  * A curved body drawn through cross-sections: [z, half width, bottom, top, narrowing at the top 0-1].
  * `round` 1 is an ellipse, near 0 a box. Ends are closed.
  */
 hull(stations,c,{sides=18,round=.42,shine=0,shade=null,open=false,warp=null}={}){
  const N=light?Math.max(8,Math.round(sides*.6)):sides,P=[],I=[],rings=stations.map(([z,hw,y0,y1,taper=0])=>{const pts=[],m=(y0+y1)/2,hh=(y1-y0)/2;for(let k=0;k<N;k++){const a=(k+.5)/N*Math.PI*2,cs=Math.cos(a),sn=Math.sin(a),u=Math.sign(cs)*Math.abs(cs)**round,w=Math.sign(sn)*Math.abs(sn)**round;const p=[u*hw*(1-taper*(w+1)/2),m+w*hh,z];pts.push(warp?warp(...p):p);}return pts;});
  for(const r of rings)for(const p of r)P.push(...p);
  for(let r=1;r<rings.length;r++)for(let k=0;k<N;k++){const a=(r-1)*N+k,b=(r-1)*N+(k+1)%N;I.push(a,b,a+N,b,b+N,a+N);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();const flat=g.toNonIndexed();
  if(!open)for(const [r,s]of [[0,1],[rings.length-1,-1]]){const ring=rings[r],mid=[0,(stations[r][2]+stations[r][3])/2,stations[r][0]],tip=warp?warp(...mid):mid,pos=[],nor=[];for(let k=0;k<N;k++){const a=ring[k],b=ring[(k+1)%N];const t=s>0?[b,a]:[a,b];pos.push(...tip,...t[0],...t[1]);for(let j=0;j<3;j++)nor.push(0,0,-s);}const e=new THREE.BufferGeometry();e.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));e.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));this.put(e,new THREE.Matrix4(),c,shine,shade);}
  return this.put(flat,new THREE.Matrix4(),c,shine,shade);
 }
 /** Any four corners, seen from both sides. */
 quad(a,b,c0,d,c,{shine=0}={}){const A=new THREE.Vector3(...a),n=new THREE.Vector3(...b).sub(A).cross(new THREE.Vector3(...d).sub(A)).normalize(),pos=[],nor=[];for(const [l,s]of [[[a,b,c0,a,c0,d],1],[[a,c0,b,a,d,c0],-1]])for(const p of l){pos.push(...p);nor.push(n.x*s,n.y*s,n.z*s);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));return this.put(g,new THREE.Matrix4(),c,shine);}
 /** A smooth sheet through rows of points, seen from both sides. */
 sheet(rows,c,{shine=0}={}){const w=rows[0].length,P=rows.flat(2),I=[];for(let r=1;r<rows.length;r++)for(let k=1;k<w;k++){const a=(r-1)*w+k-1,b=a+1,d=a+w,e=d+1;I.push(a,b,d,b,e,d);}for(const way of [1,-1]){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(way>0?I:[...I].reverse());g.computeVertexNormals();this.put(g.toNonIndexed(),new THREE.Matrix4(),c,shine);}return this;}
 mirror(fn){for(const s of [-1,1])fn(s);return this;}
}
/** More cross-sections between the given ones, along a curve that never overshoots them. */
export function flowing(st,n){
 st=[...st].sort((a,b)=>a[0]-b[0]).map(s=>[0,1,2,3,4].map(k=>s[k]||0));if(light)n=Math.max(st.length,Math.round(n*.45));const m=st.length,h=[],slope=[];for(let i=0;i<m-1;i++){h.push(st[i+1][0]-st[i][0]);slope.push([1,2,3,4].map(k=>(st[i+1][k]-st[i][k])/h[i]));}
 const tan=st.map((_,i)=>[0,1,2,3].map(k=>{if(!i)return slope[0][k];if(i===m-1)return slope[m-2][k];const a=slope[i-1][k],b=slope[i][k];return a*b<=0?0:3*(h[i-1]+h[i])/((2*h[i]+h[i-1])/a+(h[i]+2*h[i-1])/b);})),at=z=>{let i=0;while(i<m-2&&z>st[i+1][0])i++;const t=(z-st[i][0])/h[i],a=2*t**3-3*t*t+1,b=t**3-2*t*t+t,c=3*t*t-2*t**3,d=t**3-t*t;return [z,...[0,1,2,3].map(k=>a*st[i][k+1]+b*h[i]*tan[i][k]+c*st[i+1][k+1]+d*h[i]*tan[i+1][k])];};
 const zs=new Set(st.map(s=>s[0])),z0=st[0][0],z1=st[m-1][0];for(let i=1;i<n;i++){const z=z0+(z1-z0)*i/n;if(![...zs].some(q=>Math.abs(q-z)<(z1-z0)/n*.45))zs.add(z);}
 const out=[...zs].sort((a,b)=>a-b).map(at);out.at=at;return out;
}
/** Where the skin of a flowing hull lies: half width at a height, height of the top at a side distance, and how far forward it reaches. */
export function skinOf(st,round,warp=null){
 const cut=(z)=>{const [,hw,y0,y1,t=0]=st.at(z);return {hw,m:(y0+y1)/2,hh:(y1-y0)/2,t};},side=(z,y)=>{const {hw,m,hh,t}=cut(z),w=Math.max(-1,Math.min(1,(y-m)/hh)),s=Math.abs(w)**(1/round);return Math.sqrt(Math.max(0,1-s*s))**round*hw*(1-t*(w+1)/2);};
 return {side,top(z,x){const {hw,m,hh}=cut(z),c=Math.min(1,Math.abs(x)/hw)**(1/round),y=m+Math.sqrt(Math.max(0,1-c*c))**round*hh;return warp?warp(x,y,z)[1]:y;},
  end(x,y,way=1){const z0=st[0][0],z1=st[st.length-1][0];for(let k=0;k<=120;k++){const z=way>0?z1-(z1-z0)*k/240:z0+(z1-z0)*k/240,{m,hh}=cut(z);if(Math.abs(y-m)<=hh&&side(z,y)>=Math.abs(x))return z;}return way>0?z1:z0;}};
}
const pack=list=>{const n=list.length/10,pos=new Float32Array(n*3),nor=new Float32Array(n*3),col=new Float32Array(n*3),sh=new Float32Array(n);for(let i=0;i<n;i++){for(let k=0;k<3;k++){pos[i*3+k]=list[i*10+k];nor[i*3+k]=list[i*10+3+k];col[i*3+k]=list[i*10+6+k];}sh[i]=list[i*10+9];}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));g.setAttribute('gloss',new THREE.BufferAttribute(sh,1));return g;};
const built=new Map(),HAIR=/^(cow|horse|goat|dog|hen|duck)/;
/** Add a design to a group: the first time it is worked out, after that its shapes are shared. */
export function assemble(group,key,design,paint='#ffffff',{building=false}={}){
 const id=key+(light?'-l':'');if(!built.has(id)){const k=new Kit(building&&light);if(HAIR.test(key))k.sheen=.04;design(k);built.set(id,Object.entries(k.lists).filter(([,l])=>l.length).map(([part,l])=>{const g=pack(l);g.userData.key='kit-'+id+'-'+part;g.userData.shared=true;g.userData.kit=id;g.userData.uses=0;return {part,g};}));}
 return built.get(id).map(({part,g})=>{g.userData.uses++;const m=new THREE.Mesh(g,part==='glass'?pane:coat(part==='paint'?paint:'#ffffff'));m.castShadow=part!=='glass';m.receiveShadow=true;group.add(m);return m;});
}
/** Give back the memory of a design that nobody shows any more. */
export function release(group){group.traverse(o=>{const u=o.geometry?.userData;if(!u?.kit||--u.uses>0)return;o.geometry.dispose();const parts=built.get(u.kit);if(parts?.every(p=>p.g.userData.uses<=0))built.delete(u.kit);});}
/** A signboard with real letters. */
const boards=new Map();
export function label(text,w,h,fg='#fff4ca',bg='#8a2f28',size=.62){
 const key='label-'+[text,w,h,fg,bg].join();if(!boards.has(key)){const g=new THREE.PlaneGeometry(w,h);g.userData.key=key;let map=null;if(typeof document!=='undefined'){const c=document.createElement('canvas');c.height=96;c.width=Math.min(1024,Math.round(96*w/h));const x=c.getContext('2d');x.fillStyle=bg;x.fillRect(0,0,c.width,96);x.fillStyle=fg;x.font=`bold ${Math.round(96*size)}px "Nirmala UI","Noto Sans Bengali",sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText(text,c.width/2,52,c.width-14);map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;}boards.set(key,{g,m:new THREE.MeshStandardMaterial({color:map?'#ffffff':bg,map,roughness:.7})});}
 const {g,m}=boards.get(key),o=new THREE.Mesh(g,m);o.userData.label=true;return o;
}
