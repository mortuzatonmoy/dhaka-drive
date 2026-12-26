import * as THREE from './vendor/three.module.js';
const materials=new Map(),cube=new THREE.BoxGeometry(1,1,1),headGeometry=new THREE.SphereGeometry(.16,8,6);
export function mat(c){if(!materials.has(c))materials.set(c,new THREE.MeshStandardMaterial({color:c,roughness:.8}));return materials.get(c);}
export function box(g,w,h,d,x,y,z,c){const m=new THREE.Mesh(cube,mat(c));m.scale.set(w,h,d);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;g.add(m);return m;}
function cyl(g,r,h,x,y,z,c,sides=10){const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,sides),mat(c));m.position.set(x,y,z);m.castShadow=true;g.add(m);return m;}
function strut(g,a,b,r,c){const start=new THREE.Vector3(...a),end=new THREE.Vector3(...b);const m=cyl(g,r,start.distanceTo(end),0,0,0,c,6);m.position.copy(start.clone().add(end).multiplyScalar(.5));m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),end.sub(start).normalize());return m;}
function tyre(g,x,y,z,r=.36,thin=false){const group=new THREE.Group();group.position.set(x,y,z);g.add(group);if(thin){const rim=new THREE.Mesh(new THREE.TorusGeometry(r,.035,5,14),mat('#283b3c'));rim.rotation.y=Math.PI/2;group.add(rim);for(let k=0;k<4;k++){const a=k*Math.PI/4;strut(group,[0,Math.cos(a)*r,Math.sin(a)*r],[0,-Math.cos(a)*r,-Math.sin(a)*r],.012,'#bec4af');}}else{const m=cyl(group,r,.21,0,0,0,'#26363b',12);m.rotation.z=Math.PI/2;const hub=cyl(group,r*.5,.23,0,0,0,'#b7bbac');hub.rotation.z=Math.PI/2;}return group;}
export function personModel(c='#b8644e',seated=false){const g=new THREE.Group(),body=new THREE.Group();g.add(body);box(body,.37,.55,.25,0,1.07,0,c);const head=new THREE.Mesh(headGeometry,mat('#ad805d'));head.position.set(0,1.52,0);body.add(head);box(body,.29,.08,.27,0,1.65,-.015,'#2b3734');const legs=[],arms=[];for(const s of [-1,1]){const leg=new THREE.Group();leg.position.set(s*.105,.81,0);body.add(leg);box(leg,.14,.64,.15,0,-.32,0,'#394f55');box(leg,.17,.1,.27,0,-.65,.05,'#283b3c');legs.push(leg);const arm=new THREE.Group();arm.position.set(s*.24,1.3,0);body.add(arm);box(arm,.115,.49,.14,0,-.24,0,c);box(arm,.105,.13,.13,0,-.52,0,'#ad805d');arms.push(arm);}if(seated){legs.forEach(l=>l.rotation.x=-.75);arms.forEach(a=>a.rotation.x=-.8);}return {group:g,legs,arms,body};}
export function carModel(c='#df785c'){const g=new THREE.Group();box(g,1.85,.56,3.45,0,.7,0,c);box(g,1.95,.13,3.5,0,.48,0,'#40504d');box(g,1.62,.73,1.72,0,1.3,-.12,c);box(g,1.7,.12,1.82,0,1.7,-.13,c);box(g,1.42,.55,.035,0,1.32,.757,'#50787d');box(g,1.42,.5,.035,0,1.31,-.997,'#43656e');for(const s of [-1,1]){box(g,.035,.51,.73,s*.824,1.32,.31,'#52777b');box(g,.035,.51,.62,s*.824,1.32,-.53,'#52777b');box(g,.04,.6,.1,s*.846,1.31,-.12,c);box(g,.14,.07,.22,s*.95,.86,-.4,'#e1c6a5');box(g,.26,.17,.27,s*1.01,1.2,.68,c);box(g,.49,.26,.06,s*.61,.85,1.756,'#fff0bb');box(g,.45,.23,.06,s*.64,.81,-1.756,'#aa3330');}box(g,1.91,.16,.16,0,.59,1.78,'#d3c9ad');box(g,1.91,.15,.16,0,.59,-1.78,'#a3afa3');box(g,.52,.19,.035,0,.62,-1.87,'#e1d8b6');box(g,.67,.2,.04,0,.78,1.8,'#304943');const wheels=[];for(const x of [-.94,.94])for(const z of [-1.08,1.08])wheels.push(tyre(g,x,.4,z));box(g,.38,.43,.28,-.4,1.12,.2,'#344648');const head=new THREE.Mesh(headGeometry,mat('#bb8e6b'));head.position.set(-.4,1.42,.25);g.add(head);return {group:g,wheels};}
export function bicycleModel(c='#e4b55d'){const g=new THREE.Group(),wheels=[tyre(g,0,.45,-.68,.43,true),tyre(g,0,.45,.78,.43,true)];for(const [a,b] of [[[-.02,.46,-.68],[0,1.1,-.25]],[[0,1.1,-.25],[0,.5,.12]],[[0,.5,.12],[0,.46,-.68]],[[0,1.1,-.25],[0,1.12,.58]],[[0,1.12,.58],[0,.5,.12]],[[0,1.12,.58],[0,.45,.78]]])strut(g,a,b,.035,c);box(g,.28,.1,.37,0,1.16,-.27,'#3c4b46');strut(g,[0,1.12,.58],[0,1.43,.64],.028,'#b6bba5');box(g,.65,.045,.045,0,1.45,.64,'#a6b4a6');const rider=personModel('#668d9d',true);rider.group.position.set(0,.4,-.16);rider.body.rotation.x=.18;g.add(rider.group);return {group:g,wheels,rider,frame:g.children.filter(o=>!wheels.includes(o)&&o!==rider.group)};}
export function rickshawModel(c='#3b967b'){const g=new THREE.Group();box(g,1.35,.15,1.65,0,.62,-.38,'#b85f40');box(g,1.26,.54,.24,0,1.04,-1,'#dcb757');box(g,1.2,.15,.8,0,.93,-.55,'#c47747');for(const s of [-1,1]){box(g,.07,1.3,.07,s*.63,1.3,-1,c);box(g,.07,.8,.07,s*.63,1.15,-.1,c);}const canopy=new THREE.Mesh(new THREE.SphereGeometry(.88,12,6,0,Math.PI*2,0,Math.PI/2),mat(c));canopy.scale.set(.88,.65,1);canopy.position.set(0,1.68,-.58);g.add(canopy);box(g,1.24,.58,.06,0,1.3,-1.16,'#e8b757');box(g,1.13,.24,.07,0,1.36,-1.21,'#c04b44');const wheels=[tyre(g,-.76,.44,-.68,.43,true),tyre(g,.76,.44,-.68,.43,true),tyre(g,0,.44,1.35,.43,true)];strut(g,[0,.5,-.4],[0,.5,1.35],.045,'#4b7662');strut(g,[0,.5,.5],[0,1.17,.5],.04,'#4b7662');box(g,.32,.1,.3,0,1.2,.5,'#594b3b');strut(g,[0,.45,1.35],[0,1.53,1.05],.035,'#899582');box(g,.7,.05,.06,0,1.52,1.05,'#a9b19b');const rider=personModel('#ddd0b0',true);rider.group.position.set(0,.42,.48);rider.body.rotation.x=.1;g.add(rider.group);const passenger=personModel('#aa5d77',true);passenger.group.position.set(0,.22,-.55);passenger.group.scale.setScalar(.9);g.add(passenger.group);return {group:g,wheels,rider};}
export function cngModel(c='#327963'){const g=new THREE.Group();box(g,1.55,.72,2.2,0,.78,0,c);box(g,1.5,.16,1.9,0,1.83,-.1,'#bdc1a1');box(g,1.35,.83,.12,0,1.31,.88,'#377468');box(g,1.15,.55,.04,0,1.43,.96,'#759792');const wheels=[];for(const s of [-1,1]){box(g,.1,.95,.1,s*.7,1.31,-.83,'#235f51');box(g,.1,.95,.1,s*.7,1.31,.77,'#235f51');wheels.push(tyre(g,s*.77,.36,-.65,.31));}wheels.push(tyre(g,0,.35,.85,.31));box(g,.27,.2,.04,0,.84,1.13,'#e8dba4');return {group:g,wheels};}

// Original low, wide wedge silhouette; no branded or third-party car assets.
export function supercarModel(c='#f36b35'){
 const g=new THREE.Group(),dark='#192a31',glass='#224953';
 const shell=(bottomWidth,topWidth,y0,y1,zFront,zRear,topFront,topRear,color)=>{
  const vertices=[-bottomWidth/2,y0,zFront,bottomWidth/2,y0,zFront,bottomWidth/2,y0,zRear,-bottomWidth/2,y0,zRear,-topWidth/2,y1,topFront,topWidth/2,y1,topFront,topWidth/2,y1,topRear,-topWidth/2,y1,topRear];
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geo.setIndex([0,1,5,0,5,4,1,2,6,1,6,5,2,3,7,2,7,6,3,0,4,3,4,7,4,5,6,4,6,7,3,2,1,3,1,0]);geo.computeVertexNormals();const mesh=new THREE.Mesh(geo,mat(color));mesh.castShadow=true;g.add(mesh);return mesh;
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
const painted=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.65});
/** Merge a model's still parts into one mesh, so a detailed car costs one draw call. */
export function bake(root,keep=[]){
 root.updateMatrixWorld(true);const skip=new Set(keep),inverse=root.matrixWorld.clone().invert(),parts=[];
 (function walk(o){if(skip.has(o))return;if(o.isMesh)parts.push(o);for(const child of o.children)walk(child);})(root);
 const position=[],normal=[],tint=[],v=new THREE.Vector3(),m=new THREE.Matrix4(),nm=new THREE.Matrix3();
 for(const p of parts){m.multiplyMatrices(inverse,p.matrixWorld);nm.getNormalMatrix(m);const flat=p.geometry.index?p.geometry.toNonIndexed():p.geometry,a=flat.attributes.position,b=flat.attributes.normal,c=p.material.color;
  for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(m);position.push(v.x,v.y,v.z);v.fromBufferAttribute(b,i).applyMatrix3(nm).normalize();normal.push(v.x,v.y,v.z);tint.push(c.r,c.g,c.b);}
  if(flat!==p.geometry)flat.dispose();p.removeFromParent();}
 const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(position,3));geometry.setAttribute('normal',new THREE.Float32BufferAttribute(normal,3));geometry.setAttribute('color',new THREE.Float32BufferAttribute(tint,3));
 const mesh=new THREE.Mesh(geometry,painted);mesh.castShadow=true;mesh.receiveShadow=true;mesh.userData.baked=true;root.add(mesh);return mesh;
}
export function vehicleModel(kind,color){
 const m=kind==='gt'||kind==='storm'?supercarModel(color):kind==='cng'?cngModel(color):kind==='rickshaw'?rickshawModel(color):kind==='bike'?bicycleModel(color):kind==='bus'?busModel(color):kind==='moto'?motoModel(color):kind==='leguna'?legunaModel(color):kind==='ambulance'?ambulanceModel(color):kind==='police'||kind==='rab'?policeModel(kind==='rab'):carModel(color);
 const driver=m.driver||m.rider||null;for(const w of m.wheels)bake(w);if(driver)bake(driver.group);
 bake(m.group,[...m.wheels,...(driver?[driver.group]:[]),...(m.lamps||[])]);
 return {...m,driver,dispose(){m.group.removeFromParent();m.group.traverse(o=>{if(o.userData.baked)o.geometry.dispose();});}};
}
