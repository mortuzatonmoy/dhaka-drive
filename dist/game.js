import * as THREE from './vendor/three.module.js';
import { advanceCar, freshCar, roadAt, ROAD_CENTERS } from './physics.js';

const $ = (id) => document.getElementById(id);
const bn = (v) => String(v).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]);
const keys = new Set();
const scene = new THREE.Scene();
scene.background = new THREE.Color('#c3d5cd');
scene.fog = new THREE.Fog('#c3d5cd', 65, 195);
let renderer;
try {
  renderer = new THREE.WebGLRenderer({antialias: true, powerPreference: 'high-performance'});
} catch (error) {
  showError('এই ব্রাউজারে 3D চালু করা যায়নি। WebGL সমর্থিত Chrome, Edge বা Firefox দিয়ে খোলো।');
  throw error;
}
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.18;
$('world').appendChild(renderer.domElement);
const camera = new THREE.PerspectiveCamera(57, innerWidth / innerHeight, 0.1, 320);
const hemi = new THREE.HemisphereLight('#e2f3f2', '#997e64', 2.1);
scene.add(hemi);
const sunlight = new THREE.DirectionalLight('#ffdab1', 3.2);
sunlight.position.set(-55, 75, 25);
sunlight.castShadow = true;
sunlight.shadow.mapSize.set(2048, 2048);
Object.assign(sunlight.shadow.camera, {left:-88, right:88, top:88, bottom:-88, near:1, far:210});
sunlight.shadow.normalBias = .035;
sunlight.shadow.bias = -.0002;
sunlight.target.position.set(0, 0, 0);
scene.add(sunlight, sunlight.target);

let seed = 82718;
function rand(a=0,b=1){ seed=(Math.imul(1664525,seed)+1013904223)>>>0; return a+(seed/4294967296)*(b-a); }
const materialCache = new Map();
function mat(color, roughness=.85){const key=color+':'+roughness;if(!materialCache.has(key))materialCache.set(key,new THREE.MeshStandardMaterial({color,roughness}));return materialCache.get(key);}
const cube = new THREE.BoxGeometry(1,1,1);
function box(parent,w,h,d,x,y,z,color,shadow=true){const m=new THREE.Mesh(cube, typeof color==='string'?mat(color):color);m.scale.set(w,h,d);m.position.set(x,y,z);m.castShadow=shadow;m.receiveShadow=true;parent.add(m);return m;}
function cylinder(parent,r1,r2,h,x,y,z,color,sides=10){const m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,sides),mat(color));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
function line(points,color,radius=.035){const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));const m=new THREE.Mesh(new THREE.TubeGeometry(curve,12,radius,4,false),mat(color));scene.add(m);return m;}
const staticRoot = new THREE.Group(); scene.add(staticRoot);
const obstacles = [];

function asphaltTexture(){const c=document.createElement('canvas');c.width=c.height=512;const ctx=c.getContext('2d');ctx.fillStyle='#666c68';ctx.fillRect(0,0,512,512);for(let i=0;i<19000;i++){const v=Math.floor(rand(74,135));ctx.fillStyle=`rgba(${v},${v+3},${v},.24)`;ctx.fillRect(rand(0,512),rand(0,512),rand(1,3),rand(1,3));}for(let i=0;i<13;i++){ctx.strokeStyle='#555e5860';ctx.lineWidth=rand(.5,2);ctx.beginPath();let x=rand(0,512),y=rand(0,512);ctx.moveTo(x,y);for(let j=0;j<4;j++){x+=rand(-25,25);y+=rand(10,30);ctx.lineTo(x,y);}ctx.stroke();}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(8,8);t.colorSpace=THREE.SRGBColorSpace;return t;}
const roadMat=new THREE.MeshStandardMaterial({map:asphaltTexture(),roughness:1});
box(staticRoot,190,.3,190,0,-.2,0,'#a49c7c',false);
for(const x of ROAD_CENTERS)box(staticRoot,13,.08,138,x,.01,0,roadMat,false);
for(const z of [-42,42])box(staticRoot,138,.09,13,0,.02,z,roadMat,false);
for(const x of ROAD_CENTERS){for(let z=-65;z<=65;z+=8){if(Math.abs(z-42)<10||Math.abs(z+42)<10)continue;box(staticRoot,.13,.01,2.8,x,.067,z,'#d3cfab',false);}}
for(const z of [-42,42]){for(let x=-65;x<=65;x+=8){if(ROAD_CENTERS.some(v=>Math.abs(x-v)<9))continue;box(staticRoot,2.8,.01,.13,x,.078,z,'#d3cfab',false);}}
// Short, sun-faded pedestrian crossings at the two central intersections.
for(const z of [-42,42])for(let i=-4;i<=4;i++)box(staticRoot,.6,.012,2.4,i,.082,z-8.5,'#d9d4b4',false);

const palettes=['#d7bea0','#b2c4b2','#c8a08b','#c6c2b1','#98b9bb','#c3ad93','#aab1bc','#dec8a6'];
const signs=['মদিনা স্টোর','ভাই ভাই হোটেল','ঢাকা ফার্মেসি','নতুন আলো টেইলার্স','বিসমিল্লাহ বেকারি','রহিম সাইকেল গ্যারেজ','বনলতা বইঘর','মায়ের দোয়া স্টোর','ঢাকা ইলেকট্রিক','আলিফ টেলিকম','রঙধনু কাপড়ঘর','নূর মিষ্টান্ন'];
const signColors=['#22675d','#aa483a','#345f79','#99773b','#416b73'];
function sign(parent,text,x,y,z,w=6.4,bg='#22675d',rotation=0){const c=document.createElement('canvas');c.width=640;c.height=160;const ctx=c.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,640,160);ctx.strokeStyle='#f1d79b';ctx.lineWidth=4;ctx.strokeRect(9,9,622,142);ctx.fillStyle='#fff4ca';ctx.font='bold 57px "Nirmala UI", sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,320,78,595);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Mesh(new THREE.PlaneGeometry(w,w/4),new THREE.MeshStandardMaterial({map:t,roughness:.9}));m.position.set(x,y,z);m.rotation.y=rotation;parent.add(m);return m;}
let buildingId=0;
function building(x,z,w,d,face){
 const id=buildingId++,floors=Math.floor(rand(2,6)),h=floors*3.2+1.1;
 const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=face;staticRoot.add(g);
 const col=palettes[id%palettes.length];
 box(g,w,h,d,0,h/2+.26,0,col);box(g,w+.3,.24,d+.3,0,h+.3,0,'#c4bda5');
 box(g,w+.8,.32,d+.8,0,.16,0,'#b9b2a1');
 // Roof parapet, water tank and weathered structural bands.
 box(g,w,.55,.16,0,h+.65,d/2,'#b2a995');box(g,w,.55,.16,0,h+.65,-d/2,'#b2a995');
 box(g,.16,.55,d,-w/2,h+.65,0,'#b2a995');box(g,.16,.55,d,w/2,h+.65,0,'#b2a995');
 cylinder(g,.74,.74,1.2,-w*.22,h+1,0,'#45514c',12);cylinder(g,.79,.79,.1,-w*.22,h+1.63,0,'#32423d',12);
 const cols=Math.max(2,Math.floor(w/2.4));
 for(let floor=1;floor<floors;floor++){
   const yy=floor*3.2+1.8;box(g,w+.08,.16,d+.08,0,floor*3.2+.5,0,'#b2aa99');
   for(let j=0;j<cols;j++){
     const xx=(j-(cols-1)/2)*(w/(cols+.2));
     box(g,1.25,1.7,.08,xx,yy,d/2+.05,'#ddd1b3');box(g,1.05,1.5,.09,xx,yy,d/2+.11,(id+j)%4===0?'#768887':'#344e52');
     box(g,.055,1.5,.08,xx,yy,d/2+.18,'#b1b6a4');box(g,1.05,.055,.08,xx,yy,d/2+.18,'#b1b6a4');
     if(id%3!==1){box(g,1.65,.12,.8,xx,yy-.94,d/2+.35,'#ccc1a9');box(g,1.6,.055,.06,xx,yy-.22,d/2+.72,'#5b6964');for(let k=-2;k<=2;k++)box(g,.04,.72,.04,xx+k*.3,yy-.58,d/2+.72,'#5b6964');}
   }
   // Side windows make junctions and corner buildings feel inhabited.
   for(const side of [-1,1])for(let k=-1;k<=1;k++){box(g,.08,1.5,1.1,side*(w/2+.04),yy,k*d*.25,'#3f5556');box(g,.11,.08,1.2,side*(w/2+.08),yy-.78,k*d*.25,'#d9ceb9');}
 }
 box(g,w-.8,2.3,.12,0,1.5,d/2+.07,id%3===0?'#526961':'#737d73');
 for(let k=0;k<8;k++)box(g,w-.9,.035,.04,0,.6+k*.26,d/2+.16,'#92998a');
 sign(g,signs[id%signs.length],0,3.05,d/2+.2,w-.3,signColors[id%5]);
 const awning=box(g,w+.2,.12,1.65,0,2.35,d/2+.67,id%2?'#bd6b4e':'#487e70');awning.rotation.x=.14;
 for(let j=0;j<Math.floor(w/.6);j++)box(g,.27,.07,1.6,-w/2+.4+j*.6,2.42,d/2+.65,id%2?'#d8b777':'#d4c6a2');
 if(id%4===0){box(g,1,.65,.6,w*.3,4.5,d/2+.4,'#b3b6a4');box(g,.7,.48,.03,w*.3,4.5,d/2+.72,'#7c8883');}
 if(id%5===0){const dish=new THREE.Mesh(new THREE.SphereGeometry(.55,8,6,0,Math.PI*2,0,Math.PI*.5),mat('#bec1b5'));dish.rotation.x=-.7;dish.position.set(w*.26,h+.7,d*.2);g.add(dish);}
 const rotated=Math.abs(Math.sin(face))>.5;
 obstacles.push({x,z,hx:(rotated?d:w)/2+.25,hz:(rotated?w:d)/2+.25});
}
// Three north-south lanes and two crossing streets: five roads in a tiny district.
for(const x of ROAD_CENTERS){for(const side of [-1,1]){
 for(let z=-60;z<=60;z+=11){if(Math.abs(z-42)<12||Math.abs(z+42)<12)continue;
   const w=rand(8.5,10),d=rand(8,11);building(x+side*(8+d/2),z,w,d,side<0?Math.PI/2:-Math.PI/2);
 }
}}
// Shopfronts on the outer side of the two cross streets.
for(const z of [-42,42])for(const x of [-60,-28,-16,16,28,60])building(x,z+Math.sign(z)*14.5,9.6,11,z>0?Math.PI:0);
// Curbs, small paving stones, and boundary walls.
for(const x of ROAD_CENTERS)for(const side of [-1,1])for(let z=-66;z<68;z+=2){if(Math.abs(z-42)<7||Math.abs(z+42)<7)continue;box(staticRoot,.42,.21,1.95,x+side*6.8,.14,z,(Math.floor(z/2)%2)?'#b1a77e':'#797e6e',false);}
for(const z of [-42,42])for(const side of [-1,1])for(let x=-66;x<68;x+=2){if(ROAD_CENTERS.some(v=>Math.abs(x-v)<7))continue;box(staticRoot,1.95,.21,.42,x,.14,z+side*6.8,(Math.floor(x/2)%2)?'#b1a77e':'#797e6e',false);}
for(const x of [-70,70]){box(staticRoot,.7,1.4,140,x,.7,0,'#948f7e');obstacles.push({x,z:0,hx:.5,hz:70});}
for(const z of [-70,70]){box(staticRoot,140,1.4,.7,0,.7,z,'#948f7e');obstacles.push({x:0,z,hx:70,hz:.5});}

function tree(x,z,s=1){cylinder(staticRoot,.14*s,.22*s,3.3*s,x,1.6*s,z,'#756950');for(let i=0;i<4;i++){const m=new THREE.Mesh(new THREE.IcosahedronGeometry(rand(1.3,1.9)*s,1),mat(i%2?'#6c8c65':'#7b9967'));m.position.set(x+rand(-.7,.7)*s,(3.3+rand(0,1.3))*s,z+rand(-.6,.6)*s);m.castShadow=true;staticRoot.add(m);}}
for(const [x,z] of [[-51,34],[-33,-33],[9,33],[51,31],[32,-33],[-60,32],[60,-32],[9,-58],[-9,58],[-32,8]])tree(x,z,rand(.8,1.2));
for(const x of [-48,6,48]){let last=null;for(const z of [-61,-23,19,60]){cylinder(staticRoot,.095,.16,8,x,4,z,'#8e8f7e');box(staticRoot,2.5,.14,.15,x,7.3,z,'#65766f');box(staticRoot,.14,.14,1.5,x,7.5,z-.6,'#68786f');box(staticRoot,.65,.17,.4,x,7.4,z-1.3,'#d2cba8');if(last!==null)for(const offset of [-.7,.3,.9])line([[x+offset,7.4,last],[x+offset,6,(last+z)/2],[x+offset,7.4,z]],'#344a47',.025);last=z;}}

function wheel(parent,x,y,z,r=.36){const m=cylinder(parent,r,r,.21,x,y,z,'#26363b',12);m.rotation.z=Math.PI/2;const hub=cylinder(parent,r*.52,r*.52,.23,x,y,z,'#b7bbac',10);hub.rotation.z=Math.PI/2;return m;}
function carModel(color='#df785c'){
 const g=new THREE.Group();
 box(g,1.85,.56,3.45,0,.7,0,color);box(g,1.95,.13,3.5,0,.48,0,'#40504d');
 box(g,1.62,.73,1.72,0,1.3,-.12,color);box(g,1.7,.12,1.82,0,1.7,-.13,color);
 box(g,1.42,.55,.035,0,1.32,.757,'#50787d');box(g,1.42,.5,.035,0,1.31,-.997,'#43656e');
 for(const side of [-1,1]){box(g,.035,.51,.73,side*.824,1.32,.31,'#52777b');box(g,.035,.51,.62,side*.824,1.32,-.53,'#52777b');box(g,.04,.6,.1,side*.846,1.31,-.12,color);box(g,.14,.07,.22,side*.95,.86,-.4,'#e1c6a5');box(g,.26,.17,.27,side*1.01,1.2,.68,color);}
 box(g,1.91,.16,.16,0,.59,1.78,'#d3c9ad');box(g,1.91,.15,.16,0,.59,-1.78,'#a3afa3');
 for(const side of [-1,1]){box(g,.49,.26,.06,side*.61,.85,1.756,'#fff0bb');box(g,.45,.23,.06,side*.64,.81,-1.756,'#aa3330');}
 box(g,.52,.19,.035,0,.62,-1.87,'#e1d8b6');box(g,.67,.2,.04,0,.78,1.8,'#304943');
 const wheels=[];for(const x of [-.94,.94])for(const z of [-1.08,1.08])wheels.push(wheel(g,x,.4,z));
 // A visible driver behind the windscreen.
 box(g,.38,.43,.28,-.4,1.12,.2,'#344648');const head=new THREE.Mesh(new THREE.SphereGeometry(.16,8,6),mat('#bb8e6b'));head.position.set(-.4,1.42,.25);g.add(head);
 return {group:g,wheels};
}
function rickshaw(x,z,yaw){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=yaw;staticRoot.add(g);box(g,1.15,.15,1.5,0,.65,-.15,'#bd4c3c');box(g,1.15,.65,.23,0,1,-.6,'#e6b74e');box(g,1.1,.15,.7,0,.99,-.25,'#c76f46');for(const xx of [-.52,.52])box(g,.06,1.35,.06,xx,1.35,-.52,'#36685c');const canopy=new THREE.Mesh(new THREE.CylinderGeometry(.68,.68,1.05,12,1,false,0,Math.PI),mat('#448d78'));canopy.rotation.z=Math.PI/2;canopy.rotation.y=Math.PI/2;canopy.position.set(0,1.7,-.4);g.add(canopy);for(const xx of [-.64,.64])wheel(g,xx,.43,-.45,.43);wheel(g,0,.43,1.05,.43);box(g,.08,.1,1.6,0,.48,.4,'#4c7364');box(g,.07,.8,.07,0,1.02,.85,'#7c8b74');box(g,.65,.07,.08,0,1.39,.85,'#93a082');box(g,.4,.12,.35,0,1.1,.45,'#6a493b');obstacles.push({x,z,hx:1,hz:1.7});}
rickshaw(-47,17,Math.PI);rickshaw(5,-19,0);rickshaw(47,18,Math.PI);rickshaw(-26,47,Math.PI/2);
function cngModel(){const g=new THREE.Group();box(g,1.55,.72,2.2,0,.78,0,'#327963');box(g,1.5,.16,1.9,0,1.83,-.1,'#bdc1a1');box(g,1.35,.83,.12,0,1.31,.88,'#377468');box(g,1.15,.55,.04,0,1.43,.96,'#759792');for(const side of [-1,1]){box(g,.1,.95,.1,side*.7,1.31,-.83,'#235f51');box(g,.1,.95,.1,side*.7,1.31,.77,'#235f51');wheel(g,side*.77,.36,-.65,.31);}wheel(g,0,.35,.85,.31);box(g,.27,.2,.04,0,.84,1.13,'#e8dba4');return g;}
const traffic=[];
for(const offset of [35,190]){const g=cngModel();scene.add(g);traffic.push({g,t:offset,speed:3.2});}
function trafficPose(t){const a=39,b=45,length=2*(a+b)*2;t=((t%length)+length)%length;if(t<2*a)return {x:-a+t,z:-b,yaw:Math.PI/2};t-=2*a;if(t<2*b)return {x:a,z:-b+t,yaw:0};t-=2*b;if(t<2*a)return {x:a-t,z:b,yaw:-Math.PI/2};t-=2*a;return {x:-a,z:b-t,yaw:Math.PI};}

// Tea stall, crates and a neighbourhood monument are original procedural props.
const tea=new THREE.Group();tea.position.set(-48.5,0,-29);tea.rotation.y=Math.PI/2;staticRoot.add(tea);
box(tea,3.5,.95,1.3,0,.48,0,'#845c43');box(tea,3.7,.13,1.5,0,1,0,'#c39b66');for(const x of [-1.7,1.7])box(tea,.08,2.6,.08,x,1.4,0,'#777e60');box(tea,4,.12,2.2,0,2.7,.2,'#b77650');sign(tea,'মামার চা',0,2.15,.9,3.3,'#317b6b');cylinder(tea,.22,.3,.43,.6,1.3,0,'#c8c5b1');for(let i=0;i<4;i++)cylinder(tea,.075,.06,.13,-.6+i*.2,1.13,.25,'#e3c692',8);obstacles.push({x:-48.5,z:-29,hx:1.2,hz:2});
for(const [x,z] of [[-48,4],[7,24],[48,-17],[-23,49]]){box(staticRoot,.9,.8,.8,x,.4,z,'#9b8054');for(let i=0;i<3;i++)box(staticRoot,.94,.07,.84,x,.18+i*.25,z,'#bfa26d');}
// Small Shaheed Minar inspired landmark, set back from the road.
const monument=new THREE.Group();monument.position.set(26,0,55);staticRoot.add(monument);box(monument,7,.3,4,0,.15,0,'#c5c0a9');for(let i=-2;i<=2;i++){box(monument,.26,3.5-Math.abs(i)*.55,.3,i*1.12,1.9-Math.abs(i)*.27,0,'#e7e2cd');}box(monument,2.5,.25,.3,0,3.75,0,'#e7e2cd');const disc=new THREE.Mesh(new THREE.CircleGeometry(1,24),new THREE.MeshStandardMaterial({color:'#bd4b40',side:THREE.DoubleSide}));disc.position.set(0,2,-.5);monument.add(disc);sign(monument,'ভাষার প্রতি ভালোবাসা',0,.8,1.8,5.6,'#46796c');

const landmarks=[
 {name:'মামার চায়ের দোকান',x:-42,z:-29},
 {name:'বইয়ের গলি',x:0,z:-19},
 {name:'রিকশার মোড়',x:42,z:17},
 {name:'পাড়ার শহীদ মিনার',x:26,z:42},
 {name:'বিকেলের বাজার',x:-21,z:-42},
];
for(const p of landmarks){
 const g=new THREE.Group();g.position.set(p.x,.13,p.z);scene.add(g);
 const ring=new THREE.Mesh(new THREE.RingGeometry(2.4,2.65,48),new THREE.MeshBasicMaterial({color:'#ffdb7d',side:THREE.DoubleSide,transparent:true,opacity:.8,depthWrite:false}));ring.rotation.x=-Math.PI/2;g.add(ring);
 const gem=new THREE.Mesh(new THREE.OctahedronGeometry(.52),new THREE.MeshStandardMaterial({color:'#f8cd72',emissive:'#bd721d',emissiveIntensity:.4,metalness:.3,roughness:.25}));gem.position.y=3.6;g.add(gem);p.group=g;p.ring=ring;p.gem=gem;p.visited=false;
}

// Batch shared box meshes to keep the scene light on laptop and mobile GPUs.
staticRoot.updateMatrixWorld(true);
const batches=new Map();const remove=[];
staticRoot.traverse(o=>{if(o.isMesh&&o.geometry===cube){const key=o.material.uuid+':'+o.castShadow;let a=batches.get(key);if(!a){a={material:o.material,shadow:o.castShadow,matrices:[]};batches.set(key,a);}a.matrices.push(o.matrixWorld.clone());remove.push(o);}});
for(const o of remove)o.removeFromParent();
for(const b of batches.values()){const inst=new THREE.InstancedMesh(cube,b.material,b.matrices.length);b.matrices.forEach((m,i)=>inst.setMatrixAt(i,m));inst.castShadow=b.shadow;inst.receiveShadow=true;scene.add(inst);}
const player=carModel();scene.add(player.group);
let car=freshCar(),started=false,paused=false,camMode=0,elapsed=0,distance=0,lastRoad='',toastTimer;
let audioContext,engineGain,engineOsc,audioOn=false;
function enableAudio(){if(!audioContext){audioContext=new (window.AudioContext||window.webkitAudioContext)();engineOsc=audioContext.createOscillator();engineOsc.type='triangle';engineGain=audioContext.createGain();engineGain.gain.value=0;engineOsc.connect(engineGain);engineGain.connect(audioContext.destination);engineOsc.start();}audioContext.resume().catch(()=>{});}
function toggleAudio(){try{enableAudio();audioOn=!audioOn;$('sound').textContent=audioOn?'শব্দ চালু':'শব্দ বন্ধ';$('sound').setAttribute('aria-pressed',String(audioOn));$('sound').setAttribute('aria-label',audioOn?'শব্দ বন্ধ করো':'শব্দ চালু করো');}catch{toast('এই ব্রাউজারে শব্দ চালু করা যাচ্ছে না');}}
function horn(){if(!audioOn)return;try{enableAudio();const o=audioContext.createOscillator(),g=audioContext.createGain();o.type='triangle';o.frequency.value=330;g.gain.setValueAtTime(.13,audioContext.currentTime);g.gain.exponentialRampToValueAtTime(.001,audioContext.currentTime+.3);o.connect(g);g.connect(audioContext.destination);o.start();o.stop(audioContext.currentTime+.31);}catch{}}
function toast(message){$('toast').textContent=message;$('toast').classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('visible'),3200);}
function showError(message){$('error').textContent=message;$('error').classList.remove('hidden');const reload=document.createElement('button');reload.textContent='আবার চেষ্টা করো';reload.onclick=()=>location.reload();$('error').appendChild(reload);}
function clearKeys(){keys.clear();document.querySelectorAll('[data-key]').forEach(b=>b.classList.remove('active'));}
function pause(value){if(!started)return;paused=value;clearKeys();$('pause-screen').classList.toggle('hidden',!paused);$('pause').textContent=paused?'▶':'Ⅱ';$('pause').setAttribute('aria-label',paused?'আবার চালাও':'বিরতি');}
function reset(){car=freshCar();syncCar();updateCamera(1,true);toast('গাড়ি আবার রাস্তায়। চলো!');}
function restart(){for(const p of landmarks){p.visited=false;p.group.visible=true;}distance=0;updateProgress();reset();pause(false);}
function updateProgress(){const n=landmarks.filter(p=>p.visited).length;$('progress').textContent=bn(n)+' / ৫';$('progress-bar').style.width=(n*20)+'%';if(n===5){$('destination').textContent='পুরো পাড়া দেখা হলো। এবার ইচ্ছেমতো চালাও!';toast('দারুণ! পাঁচটি জায়গাই ঘুরে দেখেছ।');}else $('destination').textContent='আলোকিত জায়গাগুলোর কাছে গাড়ি নিয়ে যাও';}
$('start').onclick=()=>{started=true;paused=false;$('intro').classList.add('hidden');document.body.classList.add('playing');updateCamera(1,true);toast('স্বাগতম! হলুদ চিহ্নগুলো খুঁজে পাড়াটা ঘুরে দেখো।');};
$('pause').onclick=()=>pause(!paused);$('resume').onclick=()=>pause(false);$('restart').onclick=restart;$('reset').onclick=reset;$('sound').onclick=toggleAudio;
$('camera').onclick=()=>{camMode=(camMode+1)%3;toast(['পেছন থেকে দেখা','উঁচু থেকে দেখা','বনেট থেকে দেখা'][camMode]);updateCamera(1,true);};
const bindings={KeyW:'ArrowUp',KeyS:'ArrowDown',KeyA:'ArrowLeft',KeyD:'ArrowRight'};
window.addEventListener('keydown',e=>{const k=bindings[e.code]||e.code;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(k)){if((!started||paused)&&e.target instanceof HTMLButtonElement&&e.code==='Space')return;e.preventDefault();keys.add(k);}if(e.repeat)return;if(e.code==='Escape')pause(!paused);if(e.code==='KeyR'&&started)reset();if(e.code==='KeyC')$('camera').click();if(e.code==='KeyM')toggleAudio();if(e.code==='KeyH')horn();});
window.addEventListener('keyup',e=>keys.delete(bindings[e.code]||e.code));
window.addEventListener('blur',()=>{clearKeys();if(started)pause(true);});document.addEventListener('visibilitychange',()=>{if(document.hidden&&started)pause(true);});
for(const b of document.querySelectorAll('[data-key]')){b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys.add(b.dataset.key);b.classList.add('active');});const release=()=>{keys.delete(b.dataset.key);b.classList.remove('active');};b.addEventListener('pointerup',release);b.addEventListener('pointercancel',release);b.addEventListener('lostpointercapture',release);b.addEventListener('contextmenu',e=>e.preventDefault());}
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));});
renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();pause(true);showError('3D প্রদর্শন বন্ধ হয়ে গেছে। আবার চেষ্টা করো।');});

const camTarget=new THREE.Vector3(),desiredCam=new THREE.Vector3(),desiredTarget=new THREE.Vector3();
function syncCar(){player.group.position.set(car.x,0,car.z);player.group.rotation.y=car.yaw;}
function updateCamera(dt,snap=false){const sx=Math.sin(car.yaw),cz=Math.cos(car.yaw);
 if(!started){const t=elapsed*.035;desiredCam.set(-38+Math.sin(t)*1.3,8.4,43);desiredTarget.set(-42,1,12);}
 else if(camMode===0){desiredCam.set(car.x-sx*9.2,5.5,car.z-cz*9.2);desiredTarget.set(car.x+sx*4,1.1,car.z+cz*4);}
 else if(camMode===1){desiredCam.set(car.x-sx*11,18,car.z-cz*11);desiredTarget.set(car.x,0,car.z);}
 else{desiredCam.set(car.x+sx*.7,1.85,car.z+cz*.7);desiredTarget.set(car.x+sx*20,1.4,car.z+cz*20);}
 // Keep a third-person camera from sitting inside a building at a junction.
 if(started&&camMode!==2){for(const o of obstacles){if(Math.abs(desiredCam.x-o.x)<o.hx+1&&Math.abs(desiredCam.z-o.z)<o.hz+1){desiredCam.x=car.x-sx*4.2;desiredCam.z=car.z-cz*4.2;desiredCam.y=camMode===1?18:6.8;break;}}}
 const a=snap?1:1-Math.exp(-dt*6);camera.position.lerp(desiredCam,a);camTarget.lerp(desiredTarget,a);camera.lookAt(camTarget);
 player.group.visible=camMode!==2||!started;
}
const mapCtx=$('map').getContext('2d');
function drawMap(){const ctx=mapCtx;ctx.clearRect(0,0,240,240);const scale=1.45,c=120,px=x=>c+x*scale;ctx.fillStyle='#203b3e';ctx.fillRect(0,0,240,240);ctx.strokeStyle='#526763';ctx.lineWidth=13*scale;ctx.lineCap='butt';for(const x of ROAD_CENTERS){ctx.beginPath();ctx.moveTo(px(x),px(-69));ctx.lineTo(px(x),px(69));ctx.stroke();}for(const z of [-42,42]){ctx.beginPath();ctx.moveTo(px(-69),px(z));ctx.lineTo(px(69),px(z));ctx.stroke();}ctx.fillStyle='#294749';for(const o of obstacles){if(o.hx>60||o.hz>60)continue;ctx.fillRect(px(o.x-o.hx),px(o.z-o.hz),o.hx*2*scale,o.hz*2*scale);}for(const p of landmarks){ctx.beginPath();ctx.arc(px(p.x),px(p.z),p.visited?3:4.3,0,Math.PI*2);ctx.fillStyle=p.visited?'#86b79b':'#f4cd7c';ctx.fill();if(!p.visited){ctx.strokeStyle='#f4cd7c40';ctx.lineWidth=2;ctx.beginPath();ctx.arc(px(p.x),px(p.z),8,0,Math.PI*2);ctx.stroke();}}ctx.save();ctx.translate(px(car.x),px(car.z));ctx.rotate(-car.yaw);ctx.beginPath();ctx.moveTo(0,7);ctx.lineTo(-5,-5);ctx.lineTo(0,-2);ctx.lineTo(5,-5);ctx.closePath();ctx.fillStyle='#f3836b';ctx.fill();ctx.strokeStyle='#ffe1a7';ctx.lineWidth=1;ctx.stroke();ctx.restore();}
let lastTime=performance.now(),hudTime=0,collisionCooldown=0;
function animate(now){requestAnimationFrame(animate);const dt=Math.min((now-lastTime)/1000,.05);lastTime=now;
 if(!paused){elapsed+=dt;
   for(const t of traffic){t.t+=dt*t.speed;const p=trafficPose(t.t);t.g.position.set(p.x,0,p.z);t.g.rotation.y=p.yaw;}
   if(started){const previous={x:car.x,z:car.z};const dynamic=traffic.map(t=>({x:t.g.position.x,z:t.g.position.z,hx:1,hz:1.2}));const result=advanceCar(car,{up:keys.has('ArrowUp'),down:keys.has('ArrowDown'),left:keys.has('ArrowLeft'),right:keys.has('ArrowRight'),brake:keys.has('Space')},dt,obstacles.concat(dynamic));car=result.car;distance+=Math.hypot(car.x-previous.x,car.z-previous.z);collisionCooldown-=dt;if(result.hit&&collisionCooldown<=0){collisionCooldown=2;toast('আস্তে! ব্রেক করো বা একটু পিছিয়ে নাও।');}
     for(const p of landmarks){if(!p.visited&&Math.hypot(car.x-p.x,car.z-p.z)<4.5){p.visited=true;p.group.visible=false;updateProgress();if(landmarks.some(q=>!q.visited))toast(p.name+' — দেখা হলো!');}}
   }
   for(const p of landmarks){p.gem.rotation.y+=dt*.8;p.gem.position.y=3.5+Math.sin(elapsed*2+p.x)*.22;p.ring.material.opacity=.55+Math.sin(elapsed*2)*.2;}
 }
 syncCar();updateCamera(dt);if(engineGain){engineGain.gain.setTargetAtTime(audioOn&&started&&!paused?.018+Math.abs(car.speed)*.0015:0,audioContext.currentTime,.12);engineOsc.frequency.setTargetAtTime(45+Math.abs(car.speed)*7,audioContext.currentTime,.1);}
 hudTime+=dt;if(hudTime>.08){hudTime=0;$('speed').textContent=bn(Math.round(Math.abs(car.speed)*3.6));$('speed-bar').style.width=Math.min(100,Math.abs(car.speed)/19*100)+'%';$('gear').textContent=car.speed<-.15?'R':car.speed>.15?'D':'N';drawMap();const r=roadAt(car.x,car.z);if(r!==lastRoad){lastRoad=r;$('game').dataset.street=r;}}
 renderer.render(scene,camera);
}
syncCar();updateCamera(1,true);drawMap();requestAnimationFrame(animate);
$('start').disabled=false;$('start').textContent='চালানো শুরু করো';
