import * as THREE from './vendor/three.module.js';
import {personModel,SKINS} from './human.js?v=dhaka-10';
export {personModel};
const materials=new Map(),cube=new THREE.BoxGeometry(1,1,1),headGeometry=new THREE.SphereGeometry(.16,8,6);
export function mat(c){if(!materials.has(c))materials.set(c,new THREE.MeshStandardMaterial({color:c,roughness:.8}));return materials.get(c);}
export function box(g,w,h,d,x,y,z,c){const m=new THREE.Mesh(cube,mat(c));m.scale.set(w,h,d);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;g.add(m);return m;}
function cyl(g,r,h,x,y,z,c,sides=10){const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,sides),mat(c));m.position.set(x,y,z);m.castShadow=true;g.add(m);return m;}
function strut(g,a,b,r,c){const start=new THREE.Vector3(...a),end=new THREE.Vector3(...b);const m=cyl(g,r,start.distanceTo(end),0,0,0,c,6);m.position.copy(start.clone().add(end).multiplyScalar(.5));m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),end.sub(start).normalize());return m;}
function tyre(g,x,y,z,r=.36,thin=false){const group=new THREE.Group();group.position.set(x,y,z);g.add(group);if(thin){const rim=new THREE.Mesh(new THREE.TorusGeometry(r,.035,5,14),mat('#283b3c'));rim.rotation.y=Math.PI/2;group.add(rim);for(let k=0;k<4;k++){const a=k*Math.PI/4;strut(group,[0,Math.cos(a)*r,Math.sin(a)*r],[0,-Math.cos(a)*r,-Math.sin(a)*r],.012,'#bec4af');}}else{const m=cyl(group,r,.21,0,0,0,'#26363b',12);m.rotation.z=Math.PI/2;const hub=cyl(group,r*.5,.23,0,0,0,'#b7bbac');hub.rotation.z=Math.PI/2;}return group;}
export function carModel(c='#df785c'){const g=new THREE.Group();box(g,1.85,.56,3.45,0,.7,0,c);box(g,1.95,.13,3.5,0,.48,0,'#40504d');box(g,1.62,.73,1.72,0,1.3,-.12,c);box(g,1.7,.12,1.82,0,1.7,-.13,c);box(g,1.42,.55,.035,0,1.32,.757,'#50787d');box(g,1.42,.5,.035,0,1.31,-.997,'#43656e');for(const s of [-1,1]){box(g,.035,.51,.73,s*.824,1.32,.31,'#52777b');box(g,.035,.51,.62,s*.824,1.32,-.53,'#52777b');box(g,.04,.6,.1,s*.846,1.31,-.12,c);box(g,.14,.07,.22,s*.95,.86,-.4,'#e1c6a5');box(g,.26,.17,.27,s*1.01,1.2,.68,c);box(g,.49,.26,.06,s*.61,.85,1.756,'#fff0bb');box(g,.45,.23,.06,s*.64,.81,-1.756,'#aa3330');}box(g,1.91,.16,.16,0,.59,1.78,'#d3c9ad');box(g,1.91,.15,.16,0,.59,-1.78,'#a3afa3');box(g,.52,.19,.035,0,.62,-1.87,'#e1d8b6');box(g,.67,.2,.04,0,.78,1.8,'#304943');const wheels=[];for(const x of [-.94,.94])for(const z of [-1.08,1.08])wheels.push(tyre(g,x,.4,z));box(g,.38,.43,.28,-.4,1.12,.2,'#344648');const head=new THREE.Mesh(headGeometry,mat('#bb8e6b'));head.position.set(-.4,1.42,.25);g.add(head);return {group:g,wheels};}
export function bicycleModel(c='#e4b55d'){const g=new THREE.Group(),wheels=[tyre(g,0,.45,-.68,.43,true),tyre(g,0,.45,.78,.43,true)];for(const [a,b] of [[[-.02,.46,-.68],[0,1.1,-.25]],[[0,1.1,-.25],[0,.5,.12]],[[0,.5,.12],[0,.46,-.68]],[[0,1.1,-.25],[0,1.12,.58]],[[0,1.12,.58],[0,.5,.12]],[[0,1.12,.58],[0,.45,.78]]])strut(g,a,b,.035,c);box(g,.28,.1,.37,0,1.16,-.27,'#3c4b46');strut(g,[0,1.12,.58],[0,1.43,.64],.028,'#b6bba5');box(g,.65,.045,.045,0,1.45,.64,'#a6b4a6');const rider=personModel('#668d9d',true);rider.group.position.set(0,.4,-.16);rider.body.rotation.x=.18;g.add(rider.group);return {group:g,wheels,rider,frame:g.children.filter(o=>!wheels.includes(o)&&o!==rider.group)};}
export function rickshawModel(c='#3b967b'){const g=new THREE.Group();box(g,1.35,.15,1.65,0,.62,-.38,'#b85f40');box(g,1.26,.54,.24,0,1.04,-1,'#dcb757');box(g,1.2,.15,.8,0,.93,-.55,'#c47747');for(const s of [-1,1]){box(g,.07,1.3,.07,s*.63,1.3,-1,c);box(g,.07,.8,.07,s*.63,1.15,-.1,c);}const canopy=new THREE.Mesh(new THREE.SphereGeometry(.88,12,6,0,Math.PI*2,0,Math.PI/2),mat(c));canopy.scale.set(.88,.65,1);canopy.position.set(0,1.68,-.58);g.add(canopy);box(g,1.24,.58,.06,0,1.3,-1.16,'#e8b757');box(g,1.13,.24,.07,0,1.36,-1.21,'#c04b44');const wheels=[tyre(g,-.76,.44,-.68,.43,true),tyre(g,.76,.44,-.68,.43,true),tyre(g,0,.44,1.35,.43,true)];strut(g,[0,.5,-.4],[0,.5,1.35],.045,'#4b7662');strut(g,[0,.5,.5],[0,1.17,.5],.04,'#4b7662');box(g,.32,.1,.3,0,1.2,.5,'#594b3b');strut(g,[0,.45,1.35],[0,1.53,1.05],.035,'#899582');box(g,.7,.05,.06,0,1.52,1.05,'#a9b19b');const rider=personModel('#ddd0b0',true);rider.group.position.set(0,.42,.48);rider.body.rotation.x=.1;g.add(rider.group);const passenger=personModel('#aa5d77',true);passenger.group.position.set(0,.22,-.55);passenger.group.scale.setScalar(.9);g.add(passenger.group);return {group:g,wheels,rider};}
export function cngModel(c='#327963'){const g=new THREE.Group();box(g,1.55,.72,2.2,0,.78,0,c);box(g,1.5,.16,1.9,0,1.83,-.1,'#bdc1a1');box(g,1.35,.83,.12,0,1.31,.88,'#377468');box(g,1.15,.55,.04,0,1.43,.96,'#759792');const wheels=[];for(const s of [-1,1]){box(g,.1,.95,.1,s*.7,1.31,-.83,'#235f51');box(g,.1,.95,.1,s*.7,1.31,.77,'#235f51');wheels.push(tyre(g,s*.77,.36,-.65,.31));}wheels.push(tyre(g,0,.35,.85,.31));box(g,.27,.2,.04,0,.84,1.13,'#e8dba4');return {group:g,wheels};}

// Original low, wide wedge silhouette; no branded or third-party car assets.
export function supercarModel(c='#f36b35'){
 const g=new THREE.Group(),dark='#192a31',glass='#224953';
 const shell=(bottomWidth,topWidth,y0,y1,zFront,zRear,topFront,topRear,color)=>{
  const vertices=[-bottomWidth/2,y0,zFront,bottomWidth/2,y0,zFront,bottomWidth/2,y0,zRear,-bottomWidth/2,y0,zRear,-topWidth/2,y1,topFront,topWidth/2,y1,topFront,topWidth/2,y1,topRear,-topWidth/2,y1,topRear];
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geo.setIndex([0,1,5,0,5,4,1,2,6,1,6,5,2,3,7,2,7,6,3,0,4,3,4,7,4,5,6,4,6,7,3,2,1,3,1,0]);geo.computeVertexNormals();geo.userData.key='shell-'+vertices.join();const mesh=new THREE.Mesh(geo,mat(color));mesh.castShadow=true;g.add(mesh);return mesh;
 };
 box(g,2.08,.15,4.25,0,.34,0,dark);shell(2.12,1.92,.42,.8,2.13,-2.04,1.94,-1.94,c);
 shell(1.68,1.35,.79,1.28,1.03,-1.17,.29,-.77,glass);box(g,1.35,.055,1.06,0,1.3,-.24,c);
 box(g,.14,.025,1.14,0,.814,1.39,dark);box(g,1.9,.07,.4,0,.84,-1.65,dark);
 for(const s of [-1,1]){box(g,.12,.15,2.45,s*1.04,.43,-.06,c);box(g,.18,.14,.73,s*.99,.69,-.47,dark);box(g,.32,.12,.22,s*1.06,.99,.62,c);box(g,.64,.09,.06,s*.66,.65,2.09,'#edfaff');box(g,.76,.075,.065,s*.57,.69,-2.05,'#ff4536');box(g,.4,.18,.1,s*.72,.43,2.13,dark);box(g,.08,.28,.12,s*.7,.99,-1.83,dark);box(g,.19,.09,.12,s*.66,.36,-2.18,'#9aaeb4');}
 const spoiler=box(g,2.14,.08,.4,0,1.17,-1.84,dark);box(g,1.4,.21,.06,0,.44,-2.13,dark);box(g,.47,.15,.025,0,.62,-2.15,'#dddeb9');
 const wheels=[];for(const x of [-1.02,1.02])for(const z of [-1.36,1.3])wheels.push(tyre(g,x,.39,z,.37));
 const driver=personModel('#eee3c4',true);driver.group.scale.setScalar(.68);driver.group.position.set(-.37,.05,.02);g.add(driver.group);
 return {group:g,wheels,driver,spoiler};
}

export function motoModel(c='#b5342f'){
 const g=new THREE.Group(),dark='#23292c',wheels=[tyre(g,0,.36,-.7,.36),tyre(g,0,.36,.78,.36)];for(const w of wheels)w.scale.x=.62;
 box(g,.3,.34,.6,0,.55,.05,'#6d7472');box(g,.34,.26,.55,0,.98,.2,c);box(g,.28,.12,.78,0,.95,-.42,dark);box(g,.24,.16,.4,0,.82,-.78,c);box(g,.2,.09,.06,0,.86,-1,'#ff4536');
 for(const s of [-1,1]){strut(g,[s*.13,.36,.78],[s*.13,1.12,.52],.035,'#b6bba5');strut(g,[s*.14,.36,-.7],[s*.12,.62,-.1],.035,dark);}
 strut(g,[.2,.36,.1],[.22,.46,-.95],.055,'#a9b1ad');box(g,.24,.22,.16,0,1.05,.68,'#fff0bb');box(g,.74,.05,.05,0,1.2,.48,dark);
 const rider=personModel('#3d5a73',true);rider.group.position.set(0,.22,-.28);rider.body.rotation.x=.16;const helmet=new THREE.Mesh(new THREE.SphereGeometry(.21,10,7),mat(c));helmet.position.set(0,1.56,0);rider.body.add(helmet);box(rider.body,.26,.1,.06,0,1.55,.18,'#1d2b30');g.add(rider.group);
 return {group:g,wheels,rider};
}
/** A small pickup with a roofed passenger bench behind: the Dhaka leguna. */
export function legunaModel(c='#2d6f9e'){
 const g=new THREE.Group();box(g,1.75,.5,4.1,0,.66,0,c);box(g,1.72,.78,1.15,0,1.25,.95,c);box(g,1.5,.5,.05,0,1.42,1.54,'#50787d');for(const s of [-1,1]){box(g,.04,.42,.7,s*.865,1.42,.98,'#52777b');box(g,.36,.22,.06,s*.62,.84,2.06,'#fff0bb');box(g,.3,.2,.05,s*.7,.8,-2.06,'#aa3330');}
 box(g,1.82,.12,3.75,0,1.98,-.2,'#e9c25a');box(g,1.85,.16,.1,0,1.98,1.68,'#c0392f');box(g,1.3,.2,.05,0,2.14,1.62,'#f4ead0');
 for(const s of [-1,1]){for(const z of [-2,-1.1,.3])box(g,.06,1.05,.06,s*.82,1.43,z,'#e4e0cf');box(g,.38,.1,2.3,s*.62,1.02,-.86,'#7c4a35');box(g,.03,.2,2.3,s*.84,1.12,-.86,'#f0c45c');}
 for(const [x,z,shirt]of [[-.6,-.4,'#aa5d77'],[.6,-.9,'#d0be81'],[-.6,-1.5,'#5d8e9b']]){const p=personModel(shirt,true);p.group.position.set(x,.12,z);p.group.rotation.y=x<0?Math.PI/2:-Math.PI/2;p.group.scale.setScalar(.92);g.add(p.group);}
 box(g,1.5,.08,.3,0,.5,-2.18,'#5a6462');box(g,1.75,.15,.12,0,.55,2.08,'#d3c9ad');
 const wheels=[];for(const x of [-.86,.86])for(const z of [-1.25,1.3])wheels.push(tyre(g,x,.36,z));return {group:g,wheels};
}
export function ambulanceModel(c='#f1f3ee'){
 const g=new THREE.Group(),red='#c62f36';box(g,1.95,.62,4.5,0,.74,0,c);box(g,1.92,1.25,3.05,0,1.62,-.66,c);box(g,1.8,.72,1.05,0,1.36,1.2,c);box(g,1.6,.6,.05,0,1.46,1.74,'#50787d');
 for(const s of [-1,1]){box(g,.03,.18,4.3,s*.985,.98,0,red);box(g,.03,.62,.2,s*.97,1.72,-.8,red);box(g,.03,.2,.62,s*.97,1.72,-.8,red);box(g,.03,.45,.7,s*.91,1.45,1.15,'#52777b');box(g,.42,.24,.06,s*.68,.86,2.27,'#fff0bb');box(g,.3,.36,.05,s*.78,.95,-2.27,'#aa3330');}
 box(g,1.5,.75,.04,0,1.65,-2.2,'#43656e');box(g,1.98,.16,.14,0,.52,2.26,'#a3afa3');box(g,1.98,.16,.14,0,.52,-2.26,'#a3afa3');
 const lamp=(x,k)=>{const l=new THREE.Mesh(cube,new THREE.MeshBasicMaterial({color:k}));l.scale.set(.5,.17,.28);l.position.set(x,2.33,.45);g.add(l);return l;};
 const lamps=[lamp(-.42,'#ff3b30'),lamp(.42,'#3478ff')],wheels=[];for(const x of [-.95,.95])for(const z of [-1.45,1.45])wheels.push(tyre(g,x,.4,z));return {group:g,wheels,lamps};
}
/** Three joined coaches, about 27 metres; the origin is at rail height in the middle. */
export function metroTrain(){
 const g=new THREE.Group();
 for(const k of [-1,0,1]){const z=k*9.1;box(g,2.7,2.5,8.7,0,1.75,z,'#e4e8e6');box(g,2.74,.3,8.72,0,.95,z,'#1f8a5b');box(g,2.74,.12,8.72,0,1.2,z,'#c93a34');box(g,2.3,.25,8.4,0,3.1,z,'#a9b3b2');box(g,2,.5,7.4,0,.3,z,'#30393b');for(const s of [-1,1])for(let n=0;n<5;n++)box(g,.04,.85,1.1,s*1.36,2.1,z-3.3+n*1.65,n%2?'#cfd6d3':'#35525a');}
 for(const s of [-1,1]){box(g,2.2,1.1,.06,0,2.15,s*13.47,'#2c454d');box(g,1.9,.16,.07,0,1.35,s*13.48,'#fff0bb');}
 bake(g);return g;
}
/** A country boat with a rounded bamboo roof and a boatman. */
export function boatModel(c='#8a4a32'){
 const g=new THREE.Group();box(g,1.15,.3,2.6,0,.15,0,c);box(g,.95,.28,.9,0,.24,1.65,c);box(g,.95,.28,.9,0,.24,-1.65,c);box(g,.6,.26,.6,0,.38,2.25,c);box(g,.6,.26,.6,0,.38,-2.25,c);box(g,1,.05,3,0,.32,0,'#c79f64');
 for(let k=0;k<5;k++){const a=(k-2)*.62;const p=box(g,.42,.05,1.5,Math.sin(a)*.52,.62+Math.cos(a)*.52,-.1,k%2?'#b98a4a':'#d3ab68');p.rotation.z=-a;}
 const man=personModel('#e6e0cc');man.group.position.set(0,.3,-1.65);man.group.scale.setScalar(.85);man.arms[1].rotation.x=-1.1;g.add(man.group);strut(g,[.3,1.35,-1.2],[.75,-.1,-2.1],.03,'#7b5a35');
 bake(g);return g;
}
export function busModel(c='#b8443a'){
 const g=new THREE.Group();
 box(g,2.4,1.15,8.3,0,1.05,0,c);box(g,2.44,.16,8.35,0,1.2,0,'#efe3bd');box(g,2.3,1.25,8.1,0,2.2,0,'#e9dcb8');box(g,2.4,.2,8.3,0,2.9,0,c);
 for(const s of [-1,1]){for(let k=0;k<6;k++)box(g,.05,.8,1.02,s*1.16,2.22,-3.2+k*1.24,'#3f5f66');box(g,.4,.26,.06,s*.85,.95,4.17,'#fff0bb');box(g,.35,.3,.06,s*.9,1.05,-4.17,'#aa3330');box(g,.2,.42,.12,s*1.36,2.15,3.9,'#2c3b3d');}
 box(g,2.05,.95,.06,0,2.2,4.07,'#50787d');box(g,1.7,.28,.06,0,2.85,4.17,'#f0c45c');box(g,1.9,.75,.06,0,2.2,-4.07,'#43656e');box(g,2.3,.2,.2,0,.6,4.15,'#a3afa3');box(g,1.7,.35,2.6,0,3.15,-1.2,'#8d7a55');
 const wheels=[];for(const x of [-1.12,1.12])for(const z of [-2.6,2.7])wheels.push(tyre(g,x,.5,z,.5));
 return {group:g,wheels};
}
export function policeModel(rab=false){
 const m=carModel(rab?'#1b2024':'#eef0ea'),g=m.group,trim=rab?'#c9b458':'#27518f';
 for(const s of [-1,1])box(g,.03,rab?.12:.34,2.2,s*.945,.72,-.05,trim);box(g,1.5,.03,.6,0,.99,1.35,rab?'#2c3338':trim);if(rab)box(g,2,.34,.12,0,.72,1.95,'#4b5458');box(g,1.1,.08,.3,0,1.8,-.13,'#30383a');
 const lamp=(x,c)=>{const l=new THREE.Mesh(cube,new THREE.MeshBasicMaterial({color:c}));l.scale.set(.42,.15,.26);l.position.set(x,1.9,-.13);g.add(l);return l;};
 return {...m,lamps:[lamp(-.28,'#ff3b30'),lamp(.28,'#3478ff')]};
}
/** A glass-fronted street cart with a striped canopy. */
export function fuchkaCart(){
 const g=new THREE.Group();box(g,1.7,.7,1,0,.75,0,'#c0392f');box(g,1.72,.1,1.04,0,1.13,0,'#f0c45c');box(g,1.5,.62,.8,0,1.48,0,'#a9cfcf');
 for(let k=0;k<9;k++){const m=new THREE.Mesh(headGeometry,mat('#d9a04a'));m.position.set(-.56+k*.14,1.86+(k%2)*.08,(k%3-1)*.18);g.add(m);}
 for(const x of [-.8,.8])for(const z of [-.45,.45])box(g,.05,1.7,.05,x,1.95,z,'#6d5a3c');for(let k=0;k<6;k++)box(g,.36,.08,1.5,-.9+k*.36,2.8,0,k%2?'#fff1ce':'#c0392f');
 tyre(g,-.88,.38,0,.36,true);tyre(g,.88,.38,0,.36,true);const seller=personModel('#e8c14c');seller.group.position.set(0,0,-1);g.add(seller.group);bake(g);return g;
}
// --- Street animals and sellers: still parts are baked, moving parts stay separate. ---
function limb(g,x,y,z,w,h,d,c){const p=new THREE.Group();p.position.set(x,y,z);box(p,w,h,d,0,-h/2,0,c);g.add(p);bake(p);return p;}
export function dogModel(c='#b98149'){
 const g=new THREE.Group(),body=new THREE.Group();g.add(body);box(body,.24,.24,.62,0,.46,0,c);box(body,.2,.22,.24,0,.66,.38,c);box(body,.1,.09,.16,0,.62,.55,'#e6d3b3');box(body,.05,.04,.03,0,.65,.64,'#1f1b18');for(const s of [-1,1])box(body,.05,.12,.08,s*.09,.8,.34,'#4a3626');bake(body);
 const tail=new THREE.Group();tail.position.set(0,.55,-.3);const t=box(tail,.05,.28,.05,0,.13,-.05,c);t.rotation.x=-.5;g.add(tail);bake(tail);
 const legs=[[-.08,.2],[.08,.2],[-.08,-.22],[.08,-.22]].map(([x,z])=>limb(g,x,.36,z,.07,.36,.08,c));return {group:g,body,tail,legs};
}
export function cowModel(c='#efe9dc'){
 const g=new THREE.Group(),still=new THREE.Group(),dark='#4c3a30';g.add(still);box(still,.62,.66,1.35,0,1.02,0,c);box(still,.64,.3,.5,0,1.1,-.25,c==='#efe9dc'?'#9a6a48':c);box(still,.4,.26,.36,0,1.42,.36,c);box(still,.26,.14,.26,0,.66,-.4,'#d8a48f');bake(still);
 const head=new THREE.Group();head.position.set(0,1.22,.66);box(head,.26,.3,.36,0,.12,.14,c);box(head,.3,.34,.3,0,.2,.4,c);box(head,.22,.18,.14,0,.12,.58,'#c79c86');for(const s of [-1,1]){box(head,.2,.08,.06,s*.24,.3,.34,c);const h=box(head,.05,.22,.05,s*.12,.46,.36,'#d9cfb8');h.rotation.z=-s*.35;box(head,.04,.05,.02,s*.09,.25,.56,'#1d1a18');}g.add(head);bake(head);
 const tail=new THREE.Group();tail.position.set(0,1.25,-.68);box(tail,.05,.62,.05,0,-.3,-.03,c);box(tail,.09,.16,.09,0,-.64,-.03,dark);g.add(tail);bake(tail);
 const legs=[[-.21,.46],[.21,.46],[-.21,-.5],[.21,-.5]].map(([x,z])=>limb(g,x,.74,z,.15,.74,.16,c));return {group:g,head,tail,legs};
}
export function crowModel(){
 const g=new THREE.Group(),still=new THREE.Group();g.add(still);box(still,.13,.13,.3,0,.17,0,'#23262b');box(still,.11,.12,.12,0,.27,.16,'#4a4d52');box(still,.04,.04,.12,0,.26,.27,'#15171a');box(still,.09,.03,.16,0,.16,-.22,'#1b1d21');for(const s of [-1,1])box(still,.02,.12,.02,s*.04,.06,0,'#15171a');bake(still);
 const wings=[-1,1].map(s=>{const w=new THREE.Group();w.position.set(s*.06,.22,0);box(w,.36,.02,.2,s*.18,0,-.02,'#1b1d21');g.add(w);bake(w);return w;});return {group:g,wings};
}
/** A seller with a tin tray on a cane stand. */
export function jhalmuriModel(){
 const g=new THREE.Group(),stand=new THREE.Group();g.add(stand);for(const s of [-1,1]){strut(stand,[s*.3,.05,.62],[-s*.3,.85,.4],.025,'#a67c46');strut(stand,[s*.3,.05,.4],[-s*.3,.85,.62],.025,'#a67c46');}box(stand,.86,.1,.6,0,.9,.5,'#c0392f');box(stand,.78,.12,.52,0,.97,.5,'#f0dba6');
 for(const [x,z,c]of [[-.28,.38,'#d5432f'],[0,.36,'#6d9a3b'],[.28,.38,'#e7a52e'],[.3,.62,'#f3ead0']])cyl(stand,.09,.22,x,1.13,z,c,8);box(stand,.5,.3,.02,-.1,1.22,.8,'#f4e6b8');for(let k=0;k<4;k++)box(stand,.08,.16,.08,-.26+k*.13,1.1,.64,'#ece3c8');bake(stand);
 const man=personModel('#7fa36b');box(man.body,.44,.5,.32,0,.62,0,'#5b6f9c');bake(man.legs[0]);bake(man.legs[1]);bake(man.arms[0]);bake(man.arms[1]);bake(man.body,[...man.legs,...man.arms]);g.add(man.group);return {group:g,arms:man.arms};
}
// --- Big machines and zoo animals ---
export function railTrain(){
 const g=new THREE.Group(),green='#2f6b4f',cream='#e9dfc0';box(g,2.9,2.6,13.4,0,2.1,24,'#c9702f');box(g,2.7,1.1,5,0,3.9,20.4,'#c9702f');box(g,2.95,.35,13.5,0,1.5,24,cream);box(g,2.3,1,.1,0,3.3,30.75,'#2c454d');for(const s of [-1,1]){box(g,.5,.4,.1,s*.9,2,30.76,'#fff0bb');box(g,.05,.8,1.4,s*1.46,3.4,29,'#35525a');}box(g,2.4,.9,12.6,0,.55,24,'#2b3234');
 // Hollow coaches: a floor, low walls, open windows between posts and a roof, so people can ride inside and on top.
 for(const z of [9,-6,-21]){box(g,2.9,.16,14.4,0,.97,z,'#7d6148');box(g,2.3,.7,12.8,0,.5,z,'#2b3234');box(g,2.96,.2,14.5,0,4.04,z,'#8d9a96');box(g,2.8,.05,14.3,0,3.92,z,cream);
  for(const s of [-1,1]){box(g,.09,1.05,14.4,s*1.42,1.57,z,green);box(g,.1,.16,14.42,s*1.43,2.08,z,cream);box(g,.09,.72,14.4,s*1.42,3.6,z,green);for(let k=0;k<=8;k++)box(g,.1,1.12,.22,s*1.42,2.7,z-7.1+k*1.775,k%8?cream:green);for(const e of [-1,1])box(g,.62,2.9,.09,s*1.12,2.5,z+e*7.16,green);
   for(let k=0;k<5;k++){const q=z-5.4+k*2.7;box(g,.62,.1,.62,s*1.02,1.5,q,'#a9683f');box(g,.62,.62,.1,s*1.02,1.86,q-.3,'#a9683f');}}
  for(let k=0;k<6;k++)box(g,.9,.04,.12,0,3.88,z-5.5+k*2.2,'#fff3cf');}
 for(const z of [1.5,-13.5])box(g,1.6,.1,.9,0,.96,z,'#50565a');
 // Holiday passengers: some on the seats, some on the roof.
 for(let k=0;k<11;k++){const s=k%2?1:-1,p=personModel(['#bd684f','#5d8e9b','#d0be81','#98749e'][k%4],true);p.group.position.set(s*1.02,.72,[9,-6,-21][k%3]-5.4+(k%5)*2.7);p.group.scale.setScalar(.9);g.add(p.group);}
 for(let k=0;k<5;k++){const p=personModel(['#d0be81','#bd684f','#98749e','#5d8e9b'][k%4],true);p.group.position.set(k%2?1:-1,3.42,13-k*9);p.group.scale.setScalar(.95);g.add(p.group);}
 bake(g);return g;
}
export function airliner(c='#1f8a5b'){
 const g=new THREE.Group(),white='#f1f3ee';const body=cyl(g,1.75,24,0,3.4,0,white,14);body.rotation.x=Math.PI/2;const nose=new THREE.Mesh(new THREE.SphereGeometry(1.75,14,8),mat(white));nose.scale.z=1.7;nose.position.set(0,3.4,12);g.add(nose);const tail=new THREE.Mesh(new THREE.ConeGeometry(1.75,6,14),mat(white));tail.rotation.x=-Math.PI/2;tail.position.set(0,3.7,-15);g.add(tail);
 for(const s of [-1,1]){const w=box(g,12.5,.3,3.6,s*7.2,2.9,-.6,'#dfe4e2');w.rotation.y=s*.42;w.rotation.z=s*.05;const e=cyl(g,.85,3.4,s*4.8,1.9,1.4,'#c6ccca',12);e.rotation.x=Math.PI/2;const h=box(g,4.6,.2,1.8,s*2.6,4.4,-15,'#dfe4e2');h.rotation.y=s*.35;for(let k=0;k<14;k++)box(g,.06,.36,.4,s*1.74,3.8,-8+k*1.25,'#35525a');box(g,.08,.4,23,s*1.72,3.1,0,c);box(g,.4,1.4,.8,s*2.2,.7,-1.6,'#2b3234');}
 const fin=box(g,.35,5,3.4,0,7,-15.4,c);fin.rotation.x=-.35;box(g,.3,1.5,.7,0,.75,9,'#2b3234');box(g,1.7,.6,.4,0,4.3,13.4,'#2c454d');bake(g);return g;
}
/** A three-deck river launch, 40 metres long. */
export function launchModel(c='#e7e2d2'){
 const g=new THREE.Group();box(g,8,2.4,34,0,.9,0,'#3b4a55');box(g,6,2.2,5,0,1,19,'#3b4a55');box(g,3.4,2,3.4,0,1.2,22.6,'#3b4a55');box(g,8.1,.35,34.1,0,1.9,0,'#c9402f');
 for(let d=0;d<3;d++){const y=2.3+d*2.6,l=31-d*4;box(g,8.4,.22,l+1.5,0,y,-1,'#d9d4c4');if(d)box(g,6,2.2,l-3,0,y+1.2,-1,c);else for(let k=0;k<8;k++){box(g,2.2,.42,.5,0,y+.3,-13+k*3.4,'#a9683f');if(k%2){const p=personModel(['#bd684f','#5d8e9b','#d0be81','#98749e'][(k>>1)%4],true);p.group.position.set((k%4)-1.6,y-.05,-13+k*3.4);g.add(p.group);}}for(const s of [-1,1]){box(g,.08,.1,l+1.2,s*4.1,y+1,-1,'#2f7f9c');for(let z=-l/2;z<=l/2;z+=3){box(g,.1,2.5,.1,s*4.1,y+1.3,z-1,'#e9e6da');if(d)box(g,.06,.9,1.6,s*3.02,y+1.35,z-1,'#3f5f66');}}}
 box(g,5.4,2.2,4.6,0,11.3,10,c);box(g,5,.9,.1,0,11.6,12.35,'#35525a');box(g,6.4,.25,30,0,10.1,-2,'#d9d4c4');cyl(g,.9,3.6,0,12,-7,'#c9402f',12);box(g,.12,5,.12,0,13.5,8,'#e9e6da');bake(g);return g;
}
export function zooAnimal(kind){
 const g=new THREE.Group(),four=(x,z,w,h,c)=>{for(const a of [-1,1])for(const b of [-1,1])box(g,w,h,w,a*x,h/2,b*z,c);};
 if(kind==='elephant'){const c='#8d9296';four(.75,1.1,.62,1.5,c);box(g,2.1,1.9,3.5,0,2.3,0,c);box(g,1.35,1.4,1.1,0,2.9,2.1,c);for(const s of [-1,1]){const e=box(g,.14,1.3,1.1,s*.95,2.9,1.9,'#7d8286');e.rotation.y=-s*.5;box(g,.14,.14,.9,s*.38,2.1,3,'#f1ecd8');}box(g,.42,1.2,.42,0,2.1,2.75,c);box(g,.34,1,.34,0,1.1,2.9,c);box(g,.1,1.1,.1,0,2,-1.8,'#5f6366');}
 if(kind==='tiger'){const c='#df8a35';four(.26,.62,.2,.7,c);box(g,.75,.75,1.9,0,1,0,c);box(g,.58,.55,.6,0,1.3,1.15,c);box(g,.34,.24,.2,0,1.18,1.5,'#f3e7d0');for(let k=0;k<6;k++)box(g,.77,.5,.09,0,1.14,-.8+k*.3,'#2b211a');for(const s of [-1,1])box(g,.14,.16,.08,s*.2,1.65,1.1,c);const t=box(g,.1,.1,1.1,0,1.15,-1.4,c);t.rotation.x=.4;}
 if(kind==='giraffe'){const c='#e2b45e';four(.36,.75,.24,2.3,c);box(g,.95,1.1,2.1,0,2.75,0,c);const n=box(g,.42,3,.46,0,4.4,1.35,c);n.rotation.x=.24;box(g,.42,.42,.95,0,5.9,2,c);for(const s of [-1,1])box(g,.07,.35,.07,s*.12,6.25,1.75,'#6b4326');for(let k=0;k<9;k++)box(g,.98,.32,.34,0,2.5+(k%3)*.32,-.8+k*.2,'#a8642e');}
 if(kind==='deer'){const c='#b5763f';four(.18,.42,.1,.75,c);box(g,.46,.5,1.2,0,1,0,c);const n=box(g,.22,.6,.24,0,1.4,.6,c);n.rotation.x=.3;box(g,.24,.24,.46,0,1.75,.85,c);for(const s of [-1,1]){const a=box(g,.05,.6,.05,s*.14,2.1,.7,'#6b4a2e');a.rotation.z=-s*.4;}for(let k=0;k<8;k++)box(g,.48,.07,.07,0,1.02+(k%2)*.14,-.45+k*.13,'#f0e3c4');}
 bake(g);return g;
}
/** A dockside porter with a sack on his head. */
export function porterModel(c){const m=personModel(c);box(m.body,.62,.3,.46,0,1.86,0,'#c9ab74');m.arms.forEach(a=>a.rotation.x=-2.8);for(const l of m.legs)bake(l);bake(m.body,m.legs);return m;}
// --- Aircraft: nose towards +z; `spin` holds the turning blades. ---
export function heliModel(c='#c62f36'){
 const g=new THREE.Group(),dark='#23292c',glass='#35606c';box(g,1.9,1.5,2.9,0,1.45,.3,c);box(g,1.7,1.15,.9,0,1.35,2,glass);box(g,1.3,.6,.5,0,1.05,2.6,c);box(g,1.94,.75,1.1,0,1.75,.95,glass);box(g,1.94,.22,2.9,0,1.05,.3,'#f1f3ee');box(g,1.1,.55,1.8,0,2.4,-.1,c);
 box(g,.5,.5,4.4,0,1.95,-3.2,c);box(g,.14,1.7,.9,0,2.5,-5.2,c);box(g,1.7,.1,.6,0,1.95,-4.6,'#f1f3ee');cyl(g,.1,.6,0,2.85,0,dark);
 for(const s of [-1,1]){box(g,.12,.12,3.9,s*1.05,.12,.3,dark);for(const z of [-.7,1.2])strut(g,[s*1.05,.14,z],[s*.7,.8,z],.05,dark);box(g,.06,.24,.7,s*.98,1.45,-.7,'#f0c45c');}
 const rotor=new THREE.Group();rotor.position.set(0,3.16,0);g.add(rotor);box(rotor,.26,.05,9.4,0,0,0,'#3a4346');box(rotor,9.4,.05,.26,0,0,0,'#3a4346');box(rotor,.4,.16,.4,0,-.05,0,dark);
 const tail=new THREE.Group();tail.position.set(.16,2.75,-5.3);g.add(tail);box(tail,.05,1.7,.14,0,0,0,'#3a4346');box(tail,.05,.14,1.7,0,0,0,'#3a4346');
 const driver=personModel('#5d6f4a',true);driver.group.scale.setScalar(.8);driver.group.position.set(-.4,.6,1.6);g.add(driver.group);return {group:g,wheels:[],driver,spin:[rotor,tail]};
}
export function planeModel(c='#e8c14c'){
 const g=new THREE.Group(),dark='#23292c',white='#f1f3ee';box(g,1.2,1.25,3.2,0,1.35,.8,c);box(g,1,1,1.1,0,1.3,2.8,white);box(g,.8,.8,2.4,0,1.45,-1.9,c);box(g,.5,.5,1.8,0,1.6,-3.8,c);box(g,1.24,.16,5,0,1.1,0,white);
 box(g,1.06,.62,1.5,0,2.15,.6,'#35606c');box(g,10.6,.16,1.55,0,2.55,.7,c);box(g,10.64,.17,.3,0,2.55,.05,white);for(const s of [-1,1]){strut(g,[s*.55,1,.8],[s*2.9,2.5,.8],.05,dark);box(g,.7,.18,1.56,s*4.9,2.55,.7,white);strut(g,[s*.5,.9,1.1],[s*.95,.4,1.1],.06,dark);}
 box(g,3.6,.1,.9,0,1.8,-4.4,c);box(g,.12,1.5,1,0,2.4,-4.4,white);box(g,.13,.4,1,0,2.8,-4.4,c);const wheels=[tyre(g,-1,.36,1.1,.34),tyre(g,1,.36,1.1,.34),tyre(g,0,.24,-4.2,.2)];
 const prop=new THREE.Group();prop.position.set(0,1.32,3.42);g.add(prop);box(prop,.18,2.2,.06,0,0,0,dark);box(prop,2.2,.18,.06,0,0,0,dark);box(prop,.32,.32,.24,0,0,.05,c);
 const driver=personModel('#5d6f4a',true);driver.group.scale.setScalar(.72);driver.group.position.set(0,.95,.55);g.add(driver.group);return {group:g,wheels,driver,spin:[prop]};
}
/** A striped canopy with cords; the jumper hangs at the origin. */
export function chuteModel(){const g=new THREE.Group();for(let k=0;k<9;k++){const a=(k-4)*.22,p=box(g,1.02,.12,2.3,Math.sin(a)*4.4,1.7+Math.cos(a)*4.4,0,k%2?'#fff1ce':'#d6432f');p.rotation.z=-a;if(k%2===0)for(const z of [-.9,.9])strut(g,[Math.sin(a)*4.4,1.7+Math.cos(a)*4.4,z],[Math.sign(k-4)*.24,1.45,0],.012,'#e9e6da');}bake(g);return g;}
/** People at the seaside: shorts and tee, flowered shirt and cap, or a sundress and wide hat. */
export function beachModel(n=0,small=false){
 const style=n%3,top=['#2f9fb3','#f08a5d','#e95f8c','#f4c64e','#6bbf6a'][n%5],shorts=['#f4c64e','#2f6f92','#d6432f','#3f8a55'][n%4],m=personModel(top,false,{look:style===2?1:n%4===1?2:0,skin:SKINS[n%4],shorts:style===2?top:shorts}),g=m.group;
 if(style===0){box(m.body,.3,.09,.34,0,1.67,.05,shorts);}
 else if(style===1){for(let k=0;k<6;k++)box(m.body,.08,.08,.01,-.12+(k%3)*.12,.95+(k>>1)*.14,.131,'#fff1ce');box(m.body,.5,.04,.5,0,1.66,0,'#e8d29a');box(m.body,.28,.14,.28,0,1.72,0,'#e8d29a');}
 else{box(m.body,.64,.04,.64,0,1.66,0,'#f0dfb0');box(m.body,.28,.14,.28,0,1.72,0,'#f0dfb0');box(m.body,.29,.05,.29,0,1.69,0,'#d6432f');}
 if(small)g.scale.setScalar(.68);return m;
}
/** The village's flat cycle-van, with passengers or straw. */
export function vanModel(n=0){const g=new THREE.Group();box(g,1.3,.1,2,0,.78,-.6,'#a67c46');for(const s of [-1,1])box(g,.06,.1,2,s*.64,.86,-.6,'#6f4f30');const wheels=[tyre(g,-.74,.44,-.7,.43,true),tyre(g,.74,.44,-.7,.43,true),tyre(g,0,.44,1.4,.43,true)];strut(g,[0,.74,.4],[0,.5,1.4],.04,'#3f5f66');strut(g,[0,.5,1.4],[0,1.45,1.1],.035,'#899582');box(g,.7,.05,.06,0,1.45,1.1,'#a9b19b');box(g,.28,.1,.3,0,1.14,.6,'#3c4b46');strut(g,[0,.7,.6],[0,1.1,.6],.04,'#3f5f66');
 const rider=personModel('#d9d2ba',true);rider.group.position.set(0,.38,.62);g.add(rider.group);if(n%2)for(let k=0;k<6;k++)box(g,1.2-(k>>1)*.22,.34,.9,0,1+(k>>1)*.32,-1.1+(k%2)*.95,k%2?'#d8b45c':'#cfa84e');else for(const [x,z,c]of [[-.5,-.2,'#c0597d'],[.5,-.9,'#5d8e9b'],[-.5,-1.2,'#d0be81']]){const p=personModel(c,true);p.group.position.set(x,.05,z);p.group.rotation.y=x<0?-Math.PI/2:Math.PI/2;p.group.scale.setScalar(.92);g.add(p.group);}return {group:g,wheels,rider};}
/** The battery-run easy bike that fills every small town. */
export function autoModel(c='#2f8fbf'){const g=new THREE.Group(),dark='#26323a',cream='#f1ead6';box(g,1.5,.42,2.3,0,.62,-.15,c);box(g,1.3,.5,.5,0,.78,1.15,c);box(g,1.54,.1,2.34,0,.46,-.15,dark);box(g,1.5,.09,2.75,0,1.92,.12,c);box(g,1.54,.05,2.8,0,1.86,.12,cream);box(g,1.24,.6,.04,0,1.42,1.3,'#7fa6ad');for(const s of [-1,1]){for(const z of [-1.25,.05,1.28])box(g,.06,1.1,.06,s*.7,1.35,z,cream);box(g,.2,.16,.05,s*.42,.86,1.42,'#fff0bb');box(g,.16,.14,.05,s*.62,.7,-1.32,'#aa3330');box(g,.04,.24,1.2,s*.755,.98,-.6,cream);}
 box(g,1.3,.12,.42,0,.94,-1,'#7c3f35');box(g,1.3,.4,.08,0,1.18,-1.2,'#7c3f35');box(g,1.3,.12,.42,0,.94,-.05,'#7c3f35');box(g,.5,.12,.4,0,.94,.62,dark);box(g,.6,.05,.05,0,1.22,1.02,dark);
 const wheels=[tyre(g,-.7,.3,-.85,.29),tyre(g,.7,.3,-.85,.29),tyre(g,0,.3,1.22,.29)],rider=personModel('#5d8e9b',true);rider.group.position.set(0,.14,.6);rider.group.scale.setScalar(.92);g.add(rider.group);const p=personModel('#bd684f',true);p.group.position.set(.34,.14,-.95);p.group.scale.setScalar(.9);g.add(p.group);return {group:g,wheels,rider};}
export function tractorModel(c='#c9402f'){const g=new THREE.Group();box(g,.85,.7,1.7,0,1.05,.9,c);box(g,.7,.4,.08,0,1.05,1.78,'#23292c');box(g,1.1,.35,1.1,0,.85,-.35,c);box(g,.5,.1,.5,0,1.2,-.4,'#23292c');cyl(g,.06,.9,.28,1.8,1.1,'#23292c');for(const s of [-1,1])box(g,.34,.1,1.1,s*.78,1.5,-.55,c);const wheels=[tyre(g,-.8,.72,-.55,.7),tyre(g,.8,.72,-.55,.7),tyre(g,-.55,.4,1.45,.38),tyre(g,.55,.4,1.45,.38)];box(g,1.9,.7,2.6,0,1.1,-3.1,'#3f7a4f');box(g,1.7,.5,2.4,0,1.6,-3.1,'#d8b45c');box(g,.1,.1,1.2,0,.7,-1.5,'#23292c');wheels.push(tyre(g,-1.05,.45,-3.2,.44),tyre(g,1.05,.45,-3.2,.44));const rider=personModel('#e6e0cc',true);rider.group.position.set(0,.5,-.4);g.add(rider.group);return {group:g,wheels,rider};}
/** What the player holds. The hand is at the origin, the arm hangs down. */
export function weaponModel(id){const g=new THREE.Group();if(id==='stick')box(g,.06,.06,1.15,0,0,.45,'#a67c46');else if(id==='hockey'){box(g,.06,.06,1.05,0,0,.42,'#d9b26a');box(g,.07,.24,.1,0,.09,.95,'#d6432f');}else if(id==='sling'){box(g,.05,.05,.24,0,0,.1,'#8a5a36');for(const s of [-1,1]){const p=box(g,.04,.04,.18,s*.06,0,.28,'#8a5a36');p.rotation.y=s*.5;}box(g,.22,.02,.02,0,0,.36,'#1f2426');}else if(id==='pistol'){box(g,.07,.1,.2,0,0,.02,'#2b2f33');box(g,.06,.22,.09,0,-.0,.1,'#3a4043');box(g,.055,.08,.34,0,.09,.18,'#23292c');}bake(g);return g;}
const painted=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.65});
/** Merge a model's still parts into one mesh, so a detailed car costs one draw call. */
export function bake(root,keep=[]){
 root.updateMatrixWorld(true);const skip=new Set(keep),inverse=root.matrixWorld.clone().invert(),parts=[];
 (function walk(o){if(skip.has(o))return;if(o.isMesh)parts.push(o);for(const child of o.children)walk(child);})(root);
 const position=[],normal=[],tint=[],v=new THREE.Vector3(),m=new THREE.Matrix4(),nm=new THREE.Matrix3();
 for(const p of parts){m.multiplyMatrices(inverse,p.matrixWorld);nm.getNormalMatrix(m);const flat=p.geometry.index?p.geometry.toNonIndexed():p.geometry,a=flat.attributes.position,b=flat.attributes.normal,c=p.material.color,shade=p.material.vertexColors&&flat.attributes.color;
  for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(m);position.push(v.x,v.y,v.z);v.fromBufferAttribute(b,i).applyMatrix3(nm).normalize();normal.push(v.x,v.y,v.z);shade?tint.push(c.r*shade.getX(i),c.g*shade.getY(i),c.b*shade.getZ(i)):tint.push(c.r,c.g,c.b);}
  if(flat!==p.geometry)flat.dispose();p.removeFromParent();}
 const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(position,3));geometry.setAttribute('normal',new THREE.Float32BufferAttribute(normal,3));geometry.setAttribute('color',new THREE.Float32BufferAttribute(tint,3));
 const mesh=new THREE.Mesh(geometry,painted);mesh.castShadow=true;mesh.receiveShadow=true;mesh.userData.baked=true;root.add(mesh);return mesh;
}
export function vehicleModel(kind,color){
 const m=kind==='heli'?heliModel(color):kind==='plane'?planeModel(color):kind==='gt'||kind==='storm'?supercarModel(color):kind==='cng'?cngModel(color):kind==='rickshaw'?rickshawModel(color):kind==='bike'?bicycleModel(color):kind==='van'?vanModel(1):kind==='auto'?autoModel(color):kind==='bus'?busModel(color):kind==='moto'?motoModel(color):kind==='leguna'?legunaModel(color):kind==='ambulance'?ambulanceModel(color):kind==='police'||kind==='rab'?policeModel(kind==='rab'):carModel(color);
 const driver=m.driver||m.rider||null;for(const w of m.wheels)bake(w);if(driver)bake(driver.group);
 bake(m.group,[...m.wheels,...(driver?[driver.group]:[]),...(m.lamps||[]),...(m.spin||[])]);for(const p of m.spin||[])bake(p);
 return {...m,driver,dispose(){m.group.removeFromParent();m.group.traverse(o=>{if(o.userData.baked)o.geometry.dispose();});}};
}
