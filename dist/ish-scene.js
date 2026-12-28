// Draws Ishwardi's ground, roads, railway, river, bridges and everything that is seen from afar.
import * as THREE from './vendor/three.module.js';
import {BOUNDS,FAR,EDGES,NODES,LINKS,WATER,RIVER,RAILS,MAIN,BANKS,railHeight,along,railAt,TRAINS,CROSSINGS,crossingClosed,crossingArms,PLATFORMS,FIELDS,FUEL,APRON,HELIPAD,TOWERS,RUNWAY,TAXIWAYS,BRIDGE,bridgeHeight,BUILDINGS,SHOPS,REACTORS,nearestRoad,buildingAt,roadGap,inPolygon,wet,seeded} from './ishwardi.js?v=dhaka-10';
import {WALL_PARTS,WAGONS,BANK_PARTS,SPAN,SPANS,PIERS,PYLONS,POSTS} from './ish-fixed.js?v=dhaka-10';
import {box,bake,railTrain,boatModel} from './models.js?v=dhaka-10';
import {signMaterial} from './city-world.js?v=dhaka-10';
const cube=new THREE.BoxGeometry(1,1,1),drum=new THREE.CylinderGeometry(1,1,1,16),plain=new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.9}),distant=new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.95,fog:false}),pose=new THREE.Object3D(),tint=new Map(),paint=c=>{if(!tint.has(c))tint.set(c,new THREE.Color(c));return tint.get(c);};
pose.rotation.order='YXZ';
/** Instanced shapes, split into squares so that what is behind the camera is not drawn. */
function still(group,geometry,items,{material=plain,shadow=true,cell=700}={}){
 const cells=new Map();for(const p of items){const k=Math.floor(p.x/cell)+':'+Math.floor(p.z/cell);(cells.get(k)||cells.set(k,[]).get(k)).push(p);}
 const out=[];for(const list of cells.values()){const m=new THREE.InstancedMesh(geometry,material,list.length);list.forEach((p,n)=>{pose.position.set(p.x,p.y,p.z);pose.rotation.set(p.rx||0,p.ry||0,p.rz||0);pose.scale.set(p.w,p.h,p.d);pose.updateMatrix();m.setMatrixAt(n,pose.matrix);m.setColorAt(n,paint(p.c));});m.castShadow=shadow;m.receiveShadow=true;m.computeBoundingSphere();group.add(m);out.push(m);}return out;
}
/** Flat coloured shapes gathered into squares of the map. Later ones are painted over earlier ones, like on paper. */
class Paper{
 constructor(cell=500){this.cell=cell;this.cells=new Map();}
 at(x,z){const k=Math.floor(x/this.cell)+':'+Math.floor(z/this.cell);let c=this.cells.get(k);if(!c)this.cells.set(k,c={pos:[],col:[],index:[]});return c;}
 quad(a,b,c,d,y,tone,lift=null){const m=this.at((a.x+c.x)/2,(a.z+c.z)/2),n=m.pos.length/3,t=paint(tone),up=(b.x-a.x)*(c.z-a.z)-(b.z-a.z)*(c.x-a.x)<0;for(const p of [a,b,c,d]){m.pos.push(p.x,y+(lift?lift(p):0),p.z);m.col.push(t.r,t.g,t.b);}up?m.index.push(n,n+1,n+2,n,n+2,n+3):m.index.push(n,n+2,n+1,n,n+3,n+2);}
 /** A strip along a line with mitred corners. */
 ribbon(line,width,y,tone,side=0,lift=null){let was=null;line.forEach((p,k)=>{const a=line[Math.max(0,k-1)],b=line[Math.min(line.length-1,k+1)],yaw=Math.atan2(b.x-a.x,b.z-a.z);let half=width/2;if(k&&k<line.length-1){const q=Math.atan2(p.x-a.x,p.z-a.z);half/=Math.max(.6,Math.cos(yaw-q));}const c=Math.cos(yaw),s=Math.sin(yaw),l={x:p.x+c*(side+half),z:p.z-s*(side+half)},r={x:p.x+c*(side-half),z:p.z-s*(side-half)};if(was)this.quad(was.l,l,r,was.r,y,tone,lift);was={l,r};});}
 dashes(line,width,y,tone,dash,gap,side=0){let s=0;for(let k=1;k<line.length;k++){const a=line[k-1],b=line[k],l=Math.hypot(b.x-a.x,b.z-a.z);if(l<.01)continue;const ux=(b.x-a.x)/l,uz=(b.z-a.z)/l,at=(d,o)=>({x:a.x+ux*d+uz*o,z:a.z+uz*d-ux*o});for(let d=((dash+gap)-s%(dash+gap))%(dash+gap);d+dash<l;d+=dash+gap)this.quad(at(d,side+width/2),at(d+dash,side+width/2),at(d+dash,side-width/2),at(d,side-width/2),y,tone);s+=l;}}
 disc(x,z,r,y,tone,n=12){const m=this.at(x,z),k=m.pos.length/3,t=paint(tone);m.pos.push(x,y,z);m.col.push(t.r,t.g,t.b);for(let i=0;i<=n;i++){const a=i/n*Math.PI*2;m.pos.push(x+Math.sin(a)*r,y,z+Math.cos(a)*r);m.col.push(t.r,t.g,t.b);if(i)m.index.push(k,k+i,k+i+1);}}
 polygon(poly,y,tone){const c=poly.map(p=>new THREE.Vector2(p.x,p.z)),t=paint(tone),b={x:poly.reduce((n,p)=>n+p.x,0)/poly.length,z:poly.reduce((n,p)=>n+p.z,0)/poly.length},m=this.at(b.x,b.z),n=m.pos.length/3;for(const p of poly){m.pos.push(p.x,y,p.z);m.col.push(t.r,t.g,t.b);}for(const [i,j,k]of THREE.ShapeUtils.triangulateShape(c,[])){const up=(poly[j].x-poly[i].x)*(poly[k].z-poly[i].z)-(poly[j].z-poly[i].z)*(poly[k].x-poly[i].x)<0;up?m.index.push(n+i,n+j,n+k):m.index.push(n+i,n+k,n+j);}}
 build(group,order,options={}){const solid=options.solid,material=options.material||new THREE.MeshStandardMaterial({vertexColors:true,roughness:options.roughness??1,metalness:options.metalness??0,depthWrite:Boolean(solid)});for(const c of this.cells.values()){if(!c.index.length)continue;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(c.pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c.col,3));if(solid){g.setIndex(c.index);g.computeVertexNormals();}else{const nor=new Float32Array(c.pos.length);for(let k=1;k<nor.length;k+=3)nor[k]=1;g.setAttribute('normal',new THREE.BufferAttribute(nor,3));g.setIndex(c.index);}g.computeBoundingSphere();const m=new THREE.Mesh(g,material);m.renderOrder=solid?0:order;m.receiveShadow=true;group.add(m);}return material;}
}
const TAR=['#454b4d','#474c4e','#4b5051','#515553','#5d605b','#696a62','#73736a','#7a776b','#a58a5f','#b39a70'];
function land(group){
 // Fields and gardens in a soft patchwork.
 const paper=new Paper(900),rng=seeded(7),tones=['#7f9c58','#86a25c','#7a9755','#8da663','#83995a'],S=100;
 for(let x=FAR.x0-1400;x<FAR.x1+1800;x+=S)for(let z=FAR.z0-1400;z<FAR.z1+1400;z+=S)paper.quad({x,z},{x:x+S,z},{x:x+S,z:z+S},{x,z:z+S},-.05,tones[Math.floor(rng()*5)]);
 paper.build(group,-20);
 const water=new Paper(1e6);for(const w of WATER){if(w!==RIVER)water.polygon(w.poly,-.02,'#4d8a94');}
 water.polygon(RIVER.poly,-.02,'#5a8f99');const sand=new Paper(900);sand.ribbon([...RIVER.poly,RIVER.poly[0]],26,-.03,'#c9b98c');sand.build(group,-19);
 const river=water.build(group,-18,{roughness:.22,metalness:.25});
 const flat=new Paper();
 for(const f of FIELDS){flat.polygon(f,0,'#74a353');flat.ribbon([...f,f[0]],.18,.01,'#eef0df');}for(const f of [...FUEL,...APRON])flat.polygon(f,0,'#a9aba3');
 flat.polygon(RUNWAY.poly,0,'#86a561');flat.ribbon([RUNWAY.a,RUNWAY.b],RUNWAY.width,.01,'#484d4e');flat.dashes([RUNWAY.a,RUNWAY.b],.9,.02,'#f3f1e6',26,22);for(const s of [-1,1])flat.ribbon([RUNWAY.a,RUNWAY.b],.7,.02,'#f3f1e6',s*(RUNWAY.width/2-1));for(const t of TAXIWAYS)flat.ribbon(t,13,.01,'#555a59');
 for(const h of HELIPAD){flat.disc(h.x,h.z,8,.01,'#6b7472',24);for(const s of [-1,1])flat.quad({x:h.x+s*2-.4,z:h.z-3},{x:h.x+s*2+.4,z:h.z-3},{x:h.x+s*2+.4,z:h.z+3},{x:h.x+s*2-.4,z:h.z+3},.02,'#fff6e2');flat.quad({x:h.x-2,z:h.z-.4},{x:h.x+2,z:h.z-.4},{x:h.x+2,z:h.z+.4},{x:h.x-2,z:h.z+.4},.02,'#fff6e2');}
 flat.build(group,-17);
 return river;
}
function roads(group){
 // Small lanes first and big roads over them; dusty shoulders lie under everything.
 const dust=new Paper(),tar=new Paper(),lines=new Paper(),sorted=[...EDGES].filter(e=>!(e.bridge&&e.kind===0)).sort((a,b)=>b.kind-a.kind),round=new Map();
 for(const e of EDGES)for(const n of [e.a,e.b]){const q=round.get(n);if(!q||e.kind<q.kind)round.set(n,e);}
 for(const e of sorted)if(e.kind<8)dust.ribbon(e.line,e.width+(e.kind<4?2.6:1.6),.01,'#ab9a72');
 for(const [n,e]of round)if(e.kind<8&&LINKS[n].length!==2)dust.disc(NODES[n].x,NODES[n].z,e.width/2+1,.01,'#ab9a72');
 const byKind=k=>[...round].filter(([,e])=>e.kind===k);
 for(let kind=9;kind>=0;kind--){for(const e of sorted)if(e.kind===kind)tar.ribbon(e.line,e.width,.03,TAR[kind]);for(const [n,e]of byKind(kind))if(!(e.bridge&&e.kind===0))tar.disc(NODES[n].x,NODES[n].z,e.width/2,.03,TAR[kind],14);}
 for(const e of sorted)if(e.kind<4){lines.dashes(e.line,.14,.04,'#efe9cf',2.6,4.4);if(e.kind<3)for(const s of [-1,1])lines.ribbon(e.line,.13,.04,'#e9e4cf',s*(e.width/2-.35));}
 dust.build(group,-16);tar.build(group,-15);lines.build(group,-14);
}
function trackTexture(){const c=document.createElement('canvas');c.width=128;c.height=64;const g=c.getContext('2d');g.fillStyle='#8d8171';g.fillRect(0,0,128,64);for(let k=0;k<260;k++){g.fillStyle=k%2?'#7b7062':'#9c9080';g.fillRect((k*37)%128,(k*53)%64,2,2);}g.fillStyle='#5a4a3a';g.fillRect(18,18,92,26);g.fillStyle='#b9bdbd';for(const x of [33,90]){g.fillRect(x,0,5,64);g.fillStyle='#6d7274';g.fillRect(x+4,0,2,64);g.fillStyle='#b9bdbd';}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t;}
/** Rails, sleepers and stones as one patterned strip. */
function track(group,lines,material,order,lift=()=>0,y=.05){const cells=new Map();for(const line of lines){let s=0;for(let k=1;k<line.length;k++){const a=line[k-1],b=line[k],l=Math.hypot(b.x-a.x,b.z-a.z);if(l<.05)continue;const key=Math.floor(a.x/600)+':'+Math.floor(a.z/600),m=cells.get(key)||cells.set(key,{pos:[],uv:[],index:[]}).get(key),n=m.pos.length/3,c=(b.z-a.z)/l*1.9,d=-(b.x-a.x)/l*1.9;for(const [p,v]of [[a,s],[b,s+l]])for(const q of [1,-1]){m.pos.push(p.x+c*q,y+lift(p),p.z+d*q);m.uv.push((1-q)/2,v/.78);}m.index.push(n,n+1,n+2,n+2,n+1,n+3);s+=l;}}
 for(const m of cells.values()){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(m.pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(m.uv,2));const nor=new Float32Array(m.pos.length);for(let k=1;k<nor.length;k+=3)nor[k]=1;g.setAttribute('normal',new THREE.BufferAttribute(nor,3));g.setIndex(m.index);g.computeBoundingSphere();const mesh=new THREE.Mesh(g,material);mesh.renderOrder=order;mesh.receiveShadow=true;group.add(mesh);}}
function railway(group){
 const high=[];for(let s=0;s<BANKS+252;s+=4)high.push(along(MAIN,s));const nearHigh=p=>p.x>2300&&p.z<-6300&&high.some(q=>Math.hypot(q.x-p.x,q.z-p.z)<7);
 const lines=RAILS.map(r=>{const out=[];let part=[r[0]];for(let k=1;k<r.length;k++){const m={x:(r[k].x+r[k-1].x)/2,z:(r[k].z+r[k-1].z)/2};if(nearHigh(m)){if(part.length>1)out.push(part);part=[r[k]];}else part.push(r[k]);}if(part.length>1)out.push(part);return out;}).flat();
 const texture=trackTexture(),flat=new THREE.MeshStandardMaterial({map:texture,roughness:1,depthWrite:false,side:THREE.DoubleSide}),raised=new THREE.MeshStandardMaterial({map:texture,roughness:1,side:THREE.DoubleSide});track(group,lines,flat,-13);
 const line=[];for(let s=0;s<=BANKS+252;s+=6)line.push({...along(MAIN,s),s});track(group,[line],raised,0,p=>railHeight(p.s),.08);
 // Crossing boards between the rails.
 const beds=new Paper(1e6);for(const c of CROSSINGS)beds.quad(...[[1,1],[1,-1],[-1,-1],[-1,1]].map(([a,b])=>({x:c.x+Math.cos(c.yaw)*a*c.width/2+Math.sin(c.yaw)*b*2.4,z:c.z-Math.sin(c.yaw)*a*c.width/2+Math.cos(c.yaw)*b*2.4})),.06,'#565a58');beds.build(group,-12);
 const boxes=[],b=(p,w,h,d,lx,y,lz,c,o={})=>{const s=Math.sin(p.yaw),k=Math.cos(p.yaw);boxes.push({w,h,d,x:p.x+lx*k+lz*s,y,z:p.z-lx*s+lz*k,c,ry:p.yaw,...o});},drums=[];
 for(const p of BANK_PARTS){const n=Math.max(1,Math.ceil(p.h/1.1));for(let k=0;k<n;k++){const h=p.h/n;b(p,4.6+(n-1-k)*2.5,h,p.len,0,h*(k+.5)-.02,0,k%2?'#7d8f55':'#86975c');}}
 for(const w of WAGONS){b(w,2.5,.5,11.6,0,.75,0,'#2b3033');for(const e of [-1,1])b(w,2.2,.6,2.2,0,.42,e*3.9,'#3a4144');if(w.tank){for(let k=0;k<1;k++)drums.push({w:1.25,h:11,d:1.25,x:w.x,y:2.25,z:w.z,c:'#c7ccca',rx:Math.PI/2,ry:w.yaw});b(w,.9,.4,.9,0,3.6,0,'#9aa3a3');}else{b(w,2.85,2.5,11.8,0,2.2,0,w.tone);b(w,3,.16,11.9,0,3.52,0,'#6d7577');for(const s of [-1,1]){b(w,.08,2,2.4,s*1.46,2.1,0,'#3d2f28');for(let k=-2;k<=2;k++)if(k)b(w,.1,2.4,.12,s*1.46,2.2,k*2.35,'#4b3a32');}}}
 still(group,cube,boxes);still(group,drum,drums);
}
/** The Hardinge Bridge: steel spans with curved tops on tall brick piers. */
function hardinge(group){
 const red='#8e3b2e',dark='#6f2e25',items=[],rod=(p,a,b,t,c=red)=>{const mid=a.map((v,k)=>(v+b[k])/2),dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],l=Math.hypot(dx,dy,dz),s=Math.sin(p.yaw),k=Math.cos(p.yaw);const across=Math.abs(dx)>Math.abs(dz)&&Math.abs(dy)<.1;items.push({w:across?l:t,h:across?t:t,d:across?t:l,x:p.x+mid[0]*k+mid[2]*s,y:mid[1],z:p.z-mid[0]*s+mid[2]*k,ry:p.yaw,rx:across?0:-Math.atan2(dy,dz),c});},top=u=>13.5+6.5*Math.sin(u*Math.PI);
 for(let n=0;n<SPANS;n++){const p=along(MAIN,BANKS-(n+.5)*SPAN),y=5.55,N=10,L=SPAN-2,X=3.5,at=k=>-L/2+L*k/N;
  for(const s of [-1,1]){rod(p,[s*X,y,-L/2],[s*X,y,L/2],.7,dark);for(let k=0;k<=N;k++){const h=k===0||k===N?y:top(k/N);if(k&&k<N)rod(p,[s*X,y,at(k)-.01],[s*X,h,at(k)+.01],.36);if(k<N){const h2=k+1===N?y:top((k+1)/N);rod(p,[s*X,h,at(k)],[s*X,h2,at(k+1)],.55);if(k&&k<N-1)k<N/2?rod(p,[s*X,h,at(k)],[s*X,y,at(k+1)],.26):rod(p,[s*X,y,at(k)],[s*X,h2,at(k+1)],.26);}}}
  for(let k=1;k<N;k++)rod(p,[-X,top(k/N),at(k)],[X,top(k/N),at(k)],.34);for(let k=0;k<=N*2;k++)rod(p,[-X,y-.35,-L/2+L*k/N/2],[X,y-.35,-L/2+L*k/N/2],.4,dark);}
 for(const p of PIERS)for(const [w,h,d,y,c]of [[13,2,6.5,.6,'#8f8270'],[11,4.4,4.6,3,'#a08a70'],[9,.7,5.4,4.9,'#b5a68c']])items.push({w,h,d,x:p.x,y,z:p.z,ry:p.yaw,c});
 return still(group,cube,items,{cell:500});
}
/** The Lalon Shah Bridge for road traffic. */
function lalon(group){
 const items=[],deck=new Paper(1e6),H=BRIDGE.half,lift=p=>p.h;const line=[];for(let s=0;s<=BRIDGE.len;s+=6)line.push({...along(BRIDGE,s),h:bridgeHeight(s)});
 const strip=(width,y,c,side=0)=>{let was=null;for(const p of line){const k=Math.cos(p.yaw),s=Math.sin(p.yaw),l={x:p.x+k*(side+width/2),z:p.z-s*(side+width/2),h:p.h},r={x:p.x+k*(side-width/2),z:p.z-s*(side-width/2),h:p.h};if(was)deck.quad(was.l,l,r,was.r,y,c,lift);was={l,r};}};
 strip(19,.02,'#a3a69d');for(const s of [-1,1]){strip(7.6,.05,'#4a4f50',s*4.1);strip(.16,.08,'#f1efe2',s*7.6);strip(.14,.08,'#f0c94a',s*.7);}const material=deck.build(group,0,{solid:true});
 for(let k=1;k<line.length;k++){const a=line[k-1],b=line[k],l=Math.hypot(b.x-a.x,b.z-a.z),yaw=Math.atan2(b.x-a.x,b.z-a.z),h=(a.h+b.h)/2,rx=-Math.atan2(b.h-a.h,l),x=(a.x+b.x)/2,z=(a.z+b.z)/2,c=Math.cos(yaw),s=Math.sin(yaw);if(h>.25)items.push({w:18.8,h:1.1,d:l+.2,x,y:h-.56,z,ry:yaw,rx,c:'#b7b9b0'});if(h>.6)for(const q of [-1,1]){items.push({w:.35,h:.95,d:l+.1,x:x+c*q*9.2,y:h+.5,z:z-s*q*9.2,ry:yaw,rx,c:'#c9cbc2'});if(k%6===0){items.push({w:.18,h:8,d:.18,x:x+c*q*9.2,y:h+4,z:z-s*q*9.2,ry:yaw,c:'#8d979a'},{w:2.2,h:.14,d:.24,x:x+c*q*8.2,y:h+7.9,z:z-s*q*8.2,ry:yaw,c:'#dfe3df'});}}}
 for(const p of POSTS){for(const q of [-1,1])items.push({w:2,h:p.h,d:2,x:p.x+Math.cos(p.yaw)*q*4.6,y:p.h/2-1.1,z:p.z-Math.sin(p.yaw)*q*4.6,ry:p.yaw,c:'#a9aca3'});items.push({w:14,h:1.1,d:2.6,x:p.x,y:p.h-1.5,z:p.z,ry:p.yaw,c:'#b1b4ab'});}
 still(group,cube,items,{cell:500});return material;
}
function sights(group){
 // Reactors, water towers and pylons rise above the haze.
 const dome=new THREE.SphereGeometry(1,28,14,0,Math.PI*2,0,Math.PI/2),pale=new THREE.MeshStandardMaterial({color:'#e2e5e2',roughness:.8,fog:false}),band=new THREE.MeshStandardMaterial({color:'#aebcc0',roughness:.8,fog:false}),wide=new THREE.CylinderGeometry(1,1,1,32);
 for(const b of REACTORS){const r=Math.min(b.hx,b.hz)*.8,put=(g,mat,sx,sy,y)=>{const m=new THREE.Mesh(g,mat);m.scale.set(sx,sy,sx);m.position.set(b.x,y,b.z);m.castShadow=true;group.add(m);};put(wide,pale,r,46,23);put(wide,band,r+.4,1.4,31);put(wide,band,r+.6,1.6,45.4);put(dome,pale,r,19,46);}
 const boxes=[],drums=[],wires=[];for(const t of TOWERS){for(const a of [0,1,2,3,4,5])drums.push({w:.35,h:15,d:.35,x:t.x+Math.sin(a*1.047)*t.r*.7,y:7.5,z:t.z+Math.cos(a*1.047)*t.r*.7,c:'#b9bdb5'});drums.push({w:t.r,h:5.2,d:t.r,x:t.x,y:17.6,z:t.z,c:'#dfe3da'},{w:t.r+.3,h:.5,d:t.r+.3,x:t.x,y:15,z:t.z,c:'#a9b0ab'},{w:t.r*.5,h:1,d:t.r*.5,x:t.x,y:20.7,z:t.z,c:'#8fa0a0'});}
 const steel='#8d979a',H=26,last=new Map();
 for(const p of PYLONS){const c=Math.cos(p.yaw),s=Math.sin(p.yaw),at=(x,z)=>({x:p.x+x*c+z*s,z:p.z-x*s+z*c});for(const a of [-1,1])for(const b of [-1,1]){boxes.push({w:.2,h:H,d:.2,...at(a*.75,b*.75),y:H/2,c:steel,ry:p.yaw,rx:-b*.05,rz:a*.05});}for(let k=0;k<6;k++){const w=3-k*.4;for(const b of [-1,1])boxes.push({w,h:.12,d:.12,...at(0,b*w/2.2),y:2+k*4,c:steel,ry:p.yaw,rz:k%2?.5:-.5});}for(const [y,w]of [[18,8],[21.5,6.4],[25,4.4]])boxes.push({w,h:.24,d:.24,...at(0,0),y,c:steel,ry:p.yaw});
  const tips=[[4,17.7],[-4,17.7],[3.2,21.2],[-3.2,21.2]].map(([x,y])=>({...at(x,0),y})),was=last.get(p.line);if(was&&Math.hypot(was.p.x-p.x,was.p.z-p.z)<900){const n=8,sag=Math.min(4.5,Math.hypot(was.p.x-p.x,was.p.z-p.z)*.016);tips.forEach((t,i)=>{let a=was.tips[i];const from=a;for(let k=1;k<=n;k++){const u=k/n,q={x:from.x+(t.x-from.x)*u,y:from.y+(t.y-from.y)*u-sag*4*u*(1-u),z:from.z+(t.z-from.z)*u};wires.push(a.x,a.y,a.z,q.x,q.y,q.z);a=q;}});}last.set(p.line,{p,tips});}
 still(group,cube,boxes,{shadow:false});still(group,drum,drums);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(wires,3));const w=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:'#4d5759',transparent:true,opacity:.7}));group.add(w);
}
function raised(group){for(const poly of PLATFORMS){const s=new THREE.Shape(poly.map(p=>new THREE.Vector2(p.x,-p.z))),g=new THREE.ExtrudeGeometry(s,{depth:.3,bevelEnabled:false});g.rotateX(-Math.PI/2);const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:'#b9b2a1',roughness:1}));m.receiveShadow=true;group.add(m);}
 const lamps=[];for(const poly of PLATFORMS){const c={x:poly.reduce((n,p)=>n+p.x,0)/poly.length,z:poly.reduce((n,p)=>n+p.z,0)/poly.length};for(let k=-9;k<=9;k++){const q={x:c.x,z:c.z+k*18};for(let d=-30;d<=30;d+=3)if(inPolygon(poly,q.x+d,q.z)&&!buildingAt(q.x+d,q.z,1)){q.x+=d;lamps.push({w:.14,h:5,d:.14,x:q.x,y:2.8,z:q.z,c:'#2f6b4f'},{w:1.6,h:.12,d:.3,x:q.x,y:5.3,z:q.z,c:'#e8e4cf'},{w:1.8,h:.1,d:.5,x:q.x,y:.75,z:q.z+3,c:'#8a6240'},{w:1.8,h:.5,d:.08,x:q.x,y:1.05,z:q.z+3.24,c:'#8a6240'},{w:.1,h:.5,d:.4,x:q.x-.7,y:.5,z:q.z+3,c:'#3a4144'},{w:.1,h:.5,d:.4,x:q.x+.7,y:.5,z:q.z+3,c:'#3a4144'});break;}}}still(group,cube,lamps);
 const goals=[];for(const f of FIELDS){const xs=f.map(p=>p.x),zs=f.map(p=>p.z),x=(Math.min(...xs)+Math.max(...xs))/2,z=(Math.min(...zs)+Math.max(...zs))/2,d=(Math.max(...zs)-Math.min(...zs))/2-3;if(d<14)continue;for(const s of [-1,1]){for(const q of [-1,1])goals.push({w:.14,h:2.4,d:.14,x:x+q*3.2,y:1.2,z:z+s*d,c:'#f1efe4'});goals.push({w:6.5,h:.14,d:.14,x,y:2.4,z:z+s*d,c:'#f1efe4'});}}still(group,cube,goals);}
/** All the real shop and institution names, each on a board by its road. */
const BOARDS=(()=>{const out=[],seen=new Set();for(const p of [...SHOPS,...BUILDINGS.filter(b=>b.name)]){if(!p.name||seen.has(p.name)||/পাম্প|ATM/.test(p.name))continue;const r=nearestRoad(p,8);if(!r||r.d>70)continue;const side=Math.sign((p.x-r.x)*Math.cos(r.yaw)-(p.z-r.z)*Math.sin(r.yaw))||1;for(const back of [0,5,-5,10,-10,15,-15]){const o=side*(r.edge.width/2+1.1),x=r.x+Math.cos(r.yaw)*o+Math.sin(r.yaw)*back,z=r.z-Math.sin(r.yaw)*o+Math.cos(r.yaw)*back;if(roadGap(x,z)<.5||buildingAt(x,z,.5)||wet(x,z)||out.some(q=>Math.hypot(q.x-x,q.z-z)<4.5))continue;seen.add(p.name);out.push({x,z,yaw:r.yaw-side*Math.PI/2-side*.35,name:p.name});break;}}return out;})();
export {BOARDS};
export class IshScene{
 constructor(scene,compact=false){
  this.time=0;this.compact=compact;const g=this.root=new THREE.Group();scene.add(g);this.river=land(g);roads(g);railway(g);hardinge(g);lalon(g);raised(g);sights(g);
  still(g,cube,WALL_PARTS.flatMap(p=>[{w:.2,h:2,d:p.len+.06,x:p.x,y:1,z:p.z,ry:p.yaw,c:'#c4b89c'},{w:.34,h:.14,d:p.len+.06,x:p.x,y:2.05,z:p.z,ry:p.yaw,c:'#a5775a'}]));
  // Plain blocks stand in for the houses until they are near enough to draw properly.
  const wall=['#cdbf9f','#b9c4b4','#c7a690','#c3beae','#a9b9bb','#c8af8f'];this.blocks=still(g,cube,BUILDINGS.filter(b=>![2,8,13].includes(b.kind)).map(b=>{const h=(b.tin?2.6:b.kind===0?b.floors*3.1:b.h)*.94,k=b.kind===5?.72:.93;return {w:b.hx*2*k,h,d:b.hz*2*k,x:b.x,y:h/2,z:b.z,ry:b.yaw,c:b.tin?'#9a9384':b.kind===3||b.kind===10?'#bcc7c6':b.kind===6||b.kind===11?'#dcd9cd':wall[b.id%6]};}),{shadow:false,cell:600});
  this.trains=Array.from({length:TRAINS},()=>{const t=railTrain();t.rotation.order='YXZ';t.visible=false;scene.add(t);return t;});
  this.arms=Array.from({length:8},()=>{const p=new THREE.Group();p.visible=false;scene.add(p);return {p,down:0,key:''};});this.closed=new Set();
  this.boats=Array.from({length:compact?4:7},(_,n)=>{const b=boatModel(['#8a4a32','#5a6b45','#7a5a3a','#3f5f7a'][n%4]);b.scale.setScalar(1.25);scene.add(b);return b;});
  this.boards=[];this.postShape=new THREE.PlaneGeometry(1,1);this.made=new Map();
 }
 gates(){return [...this.closed].flatMap(c=>crossingArms(c));}
 update(dt,p,time,night=0,high=0){
  this.time+=dt;const see=(this.compact?430:520)+high*9;for(const m of this.blocks){const b=m.boundingSphere;m.visible=Math.hypot(b.center.x-p.x,b.center.z-p.z)<see+b.radius;}
  let loud=0;this.trains.forEach((g,n)=>{const t=railAt(time,n),d=Math.hypot(t.x-p.x,t.z-p.z);g.visible=t.visible&&d<520+high*6;if(!g.visible)return;g.position.set(t.x,t.y+.35+(t.speed?Math.sin(this.time*21)*.015:0),t.z);g.rotation.set(-t.pitch,t.yaw,0);if(t.speed)loud=Math.max(loud,1-d/95);});
  this.closed.clear();const near=CROSSINGS.map(c=>({c,d:Math.hypot(c.x-p.x,c.z-p.z)})).filter(o=>o.d<170).sort((a,b)=>a.d-b.d).slice(0,4);for(const {c}of near)if(crossingClosed(c,time))this.closed.add(c);
  this.arms.forEach((a,n)=>{const o=near[n>>1];a.p.visible=Boolean(o);if(!o)return;const arm=crossingArms(o.c)[n%2],key=o.c.id+':'+n%2;if(a.key!==key){a.key=key;a.p.clear();const l=arm.hx*2;for(let k=0;k<4;k++)box(a.p,l/4,.16,.14,arm.side*(k+.5)*l/4,0,0,k%2?'#f4efe0':'#d6432f');box(a.p,.4,1.1,.4,-arm.side*.15,-.6,0,'#e8e4d2');a.down=this.closed.has(o.c)?1:0;}
   const want=this.closed.has(o.c)?1:0;a.down+=Math.max(-dt*.9,Math.min(dt*.9,want-a.down));const s=arm.side,c=Math.cos(arm.yaw),q=Math.sin(arm.yaw),out=-s*(arm.hx+.2);a.p.position.set(arm.x+c*out,1.15,arm.z-q*out);a.p.rotation.set(0,arm.yaw,0);a.p.children.forEach((m,k)=>{if(k>3)return;const l=arm.hx/2,r=(k+.5)*l,t=(1-a.down)*1.35;m.position.set(s*r*Math.cos(t),r*Math.sin(t),0);m.rotation.z=s*t;});});
  this.boats.forEach((b,n)=>{const m=along(MAIN,300+n*(BANKS-420)/this.boats.length),u=((this.time*(1.6+n%3*.5)+n*97)%360)-180,x=m.x+Math.sin(m.yaw+Math.PI/2)*u,z=m.z+Math.cos(m.yaw+Math.PI/2)*u;b.visible=wet(x,z)&&Math.hypot(x-p.x,z-p.z)<480+high*6;if(b.visible){b.position.set(x,Math.sin(this.time*1.1+n)*.07,z);b.rotation.y=m.yaw+Math.PI/2;}});
  this.signs(p,high);return Math.max(0,loud);
 }
 /** Name boards are painted the first time the player comes near. */
 signs(p,high){for(const b of BOARDS){const d=Math.hypot(b.x-p.x,b.z-p.z);let g=this.made.get(b);if(d<120&&!g){g=new THREE.Group();const face=new THREE.Mesh(this.postShape,signMaterial(b.name,b.name.length));face.scale.set(3.3,.82,1);face.position.set(0,3.1,.05);g.add(face);const back=face.clone();back.rotation.y=Math.PI;back.position.z=-.05;g.add(back);for(const s of [-1,1])box(g,.09,3.5,.09,s*1.6,1.75,0,'#5f6b6d');g.position.set(b.x,0,b.z);g.rotation.y=b.yaw;this.root.add(g);this.made.set(b,g);}if(g)g.visible=d<170+high*3;}}
}
