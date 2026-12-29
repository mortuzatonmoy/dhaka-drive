import * as THREE from './vendor/three.module.js';
import {personModel,SKINS} from './human.js?v=dhaka-18';
import {PAINT,gloss,assemble} from './shapes.js?v=dhaka-18';
import {wheel as tyre,carModel,policeModel,supercarModel,bicycleModel,rickshawModel,cngModel,motoModel,superbikeModel,legunaModel,ambulanceModel,busModel} from './vehicles.js?v=dhaka-18';
export {carModel,supercarModel,bicycleModel,rickshawModel,cngModel,motoModel,superbikeModel,legunaModel,ambulanceModel,busModel,policeModel};
export {personModel};
const materials=new Map(),cube=new THREE.BoxGeometry(1,1,1),headGeometry=new THREE.SphereGeometry(.16,8,6);
export function mat(c){if(!materials.has(c))materials.set(c,new THREE.MeshStandardMaterial({color:c,roughness:.8}));return materials.get(c);}
export function box(g,w,h,d,x,y,z,c){const m=new THREE.Mesh(cube,mat(c));m.scale.set(w,h,d);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;g.add(m);return m;}
function cyl(g,r,h,x,y,z,c,sides=10){const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,sides),mat(c));m.position.set(x,y,z);m.castShadow=true;g.add(m);return m;}
function strut(g,a,b,r,c){const start=new THREE.Vector3(...a),end=new THREE.Vector3(...b);const m=cyl(g,r,start.distanceTo(end),0,0,0,c,6);m.position.copy(start.clone().add(end).multiplyScalar(.5));m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),end.sub(start).normalize());return m;}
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
 const man=personModel('#e6e0cc',false,{look:0,outfit:'lungi',wrap:'#c9473a'});man.group.position.set(0,.3,-1.65);man.group.scale.setScalar(.85);man.arms[1].rotation.x=-1.1;g.add(man.group);strut(g,[.3,1.35,-1.2],[.75,-.1,-2.1],.03,'#7b5a35');
 bake(g);return g;
}
/** A glass-fronted street cart with a striped canopy. */
export function fuchkaCart(){
 const g=new THREE.Group();box(g,1.7,.7,1,0,.75,0,'#c0392f');box(g,1.72,.1,1.04,0,1.13,0,'#f0c45c');box(g,1.5,.62,.8,0,1.48,0,'#a9cfcf');
 for(let k=0;k<9;k++){const m=new THREE.Mesh(headGeometry,mat('#d9a04a'));m.position.set(-.56+k*.14,1.86+(k%2)*.08,(k%3-1)*.18);g.add(m);}
 for(const x of [-.8,.8])for(const z of [-.45,.45])box(g,.05,1.7,.05,x,1.95,z,'#6d5a3c');for(let k=0;k<6;k++)box(g,.36,.08,1.5,-.9+k*.36,2.8,0,k%2?'#fff1ce':'#c0392f');
 tyre(g,-.88,.38,0,.36,true);tyre(g,.88,.38,0,.36,true);const seller=personModel('#e8c14c',false,{look:0,outfit:'shirt',build:1.15});seller.group.position.set(0,0,-1);g.add(seller.group);bake(g);return g;
}
// --- Street animals and sellers: still parts are baked, moving parts stay separate. ---
function limb(g,x,y,z,w,h,d,c){const p=new THREE.Group();p.position.set(x,y,z);box(p,w,h,d,0,-h/2,0,c);g.add(p);bake(p);return p;}
export function dogModel(c='#b98149'){
 const g=new THREE.Group(),body=new THREE.Group();g.add(body);
 assemble(body,'dog',k=>{k.hull([[-.34,.05,.42,.52],[-.28,.105,.36,.58],[-.1,.1,.38,.56],[.12,.12,.33,.58],[.27,.1,.38,.6],[.33,.06,.46,.6]],'paint',{round:.85,sides:12});k.tube([0,.52,.24],[0,.7,.36],.075,'paint',{r2:.066,sides:9});k.ball(0,.72,.4,.078,.075,.095,'paint',{sides:10});k.hull([[.44,.05,.66,.74],[.56,.034,.665,.715],[.6,.02,.67,.705]],'#d9c3a0',{round:.9,sides:8});k.ball(0,.703,.6,.018,.016,.014,'#17120f',{sides:6});for(const s of [-1,1]){k.ball(s*.036,.745,.478,.012,.013,.01,'#17120f',{sides:6});k.quad([s*.03,.775,.38],[s*.082,.755,.37],[s*.068,.87,.35],[s*.05,.8,.36],'#4a3626');}},c);
 const limbs=(x,z)=>{const p=new THREE.Group();p.position.set(x,.38,z);g.add(p);assemble(p,'dog-leg',k=>{k.tube([0,.04,0],[0,-.17,-.015],.045,'paint',{r2:.028});k.tube([0,-.17,-.015],[0,-.35,0],.026,'paint',{r2:.02});k.ball(0,-.35,.02,.026,.018,.04,'paint',{sides:7});},c);return p;};
 const tail=new THREE.Group();tail.position.set(0,.53,-.32);g.add(tail);assemble(tail,'dog-tail',k=>k.pipe([[0,0,0],[0,.12,-.1],[0,.25,-.1],[0,.31,-.02]],.02,'paint',{sides:6}),c);
 const legs=[[-.07,.2],[.07,.2],[-.07,-.24],[.07,-.24]].map(([x,z])=>limbs(x,z));return {group:g,body,tail,legs};
}
/** A hill cow of the country: humped, loose-skinned at the throat, with short curved horns. The neck turns with the head. */
export function cowModel(c='#efe9dc'){
 const g=new THREE.Group(),still=new THREE.Group(),dark='#3a2d26',part=(key,x,y,z,design)=>{const p=new THREE.Group();p.position.set(x,y,z);g.add(p);assemble(p,key,design,c);return p;};g.add(still);
 assemble(still,'cow',k=>{
  k.hull([[-.78,.06,.92,1.12],[-.7,.2,.8,1.24],[-.5,.27,.72,1.29],[-.15,.31,.64,1.24],[.2,.29,.66,1.25],[.45,.25,.7,1.3],[.62,.18,.78,1.27],[.74,.09,.88,1.18]],PAINT,{round:.8,sides:16,shade:(x,y)=>.78+.28*Math.min(1,Math.max(0,(y-.65)/.55))});
  k.ball(0,1.21,.4,.15,.21,.25,PAINT,{sides:12});for(const s of [-1,1]){k.ball(s*.15,1,-.52,.12,.24,.19,PAINT,{sides:10});k.ball(s*.16,.96,.44,.11,.24,.17,PAINT,{sides:10});}
  k.ball(0,.68,-.42,.13,.1,.15,'#d9a392',{sides:9});for(const [x,z]of [[-.05,-.37],[.05,-.37],[-.05,-.48],[.05,-.48]])k.tube([x,.62,z],[x,.55,z],.018,'#c98a7a',{sides:5}); },c);
 const head=part('cow-head',0,1.16,.6,k=>{
  k.tube([0,.02,-.02],[0,.2,.3],.17,PAINT,{r2:.115,sides:11});k.quad([0,-.02,.02],[0,-.3,.16],[0,-.02,.36],[0,.12,.3],'#e0d5c2');k.quad([.015,-.2,-.02],[.015,-.36,.1],[.015,-.1,.3],[.015,.02,.12],PAINT);
  k.hull([[.24,.08,.16,.36],[.34,.115,.12,.4],[.46,.095,.07,.34],[.58,.07,.03,.24],[.66,.075,.01,.19],[.7,.05,.03,.16]],PAINT,{round:.85,sides:12});k.ball(0,.1,.68,.075,.075,.045,'#2f2622',{sides:9});for(const s of [-1,1]){k.ball(s*.035,.12,.72,.014,.011,.01,'#0f0c0a',{sides:5});k.ball(s*.098,.28,.42,.018,.022,.028,'#120e0c',{sides:7});k.pipe([[s*.07,.38,.3],[s*.15,.45,.29],[s*.17,.55,.31],[s*.13,.63,.33]],.026,'#d8ccb0',{sides:6});k.quad([s*.1,.33,.29],[s*.2,.36,.24],[s*.31,.25,.27],[s*.17,.24,.33],PAINT);}
  k.pipe([[-.11,.2,.4],[0,.3,.5],[.11,.2,.4],[0,.02,.52],[-.11,.2,.4]],.009,'#b5342f',{sides:4});k.ball(0,-.13,.2,.045,.05,.045,'#c9a02e',{sides:7,shine:.6});
 });
 const tail=part('cow-tail',0,1.18,-.76,k=>{k.pipe([[0,0,0],[0,-.18,-.06],[0,-.5,-.05]],.022,PAINT,{sides:5});k.ball(0,-.6,-.05,.045,.13,.045,dark,{sides:7});});
 const legs=[[-.17,.44],[.17,.44],[-.17,-.54],[.17,-.54]].map(([x,z],n)=>part(n<2?'cow-fore':'cow-hind',x,.86,z,k=>{const b=n<2?.02:-.06;k.tube([0,.04,0],[0,-.4,b],.095,PAINT,{r2:.055,sides:8});k.ball(0,-.4,b,.058,.06,.06,PAINT,{sides:7});k.tube([0,-.4,b],[0,-.74,0],.046,PAINT,{r2:.04,sides:7});k.tube([0,-.74,.01],[0,-.85,.025],.05,'#2f2622',{r2:.062,sides:7});}));
 return {group:g,head,tail,legs};
}
/** The house crow: grey neck, glossy black elsewhere, a strong beak. */
export function crowModel(){
 const g=new THREE.Group(),still=new THREE.Group(),black='#1c1f26';g.add(still);
 assemble(still,'crow',k=>{k.hull([[-.17,.018,.17,.2],[-.11,.052,.12,.215],[0,.07,.1,.24],[.08,.058,.13,.27],[.13,.03,.19,.28]],black,{round:.9,sides:10,shine:.35});k.tube([0,.2,.08],[0,.285,.135],.052,'#6d6a6c',{r2:.042,sides:9});k.ball(0,.302,.15,.043,.042,.05,'#23262d',{sides:9});k.tube([0,.3,.19],[0,.287,.27],.018,'#101216',{r2:.004,sides:6});for(const s of [-1,1]){k.ball(s*.036,.312,.172,.0055,.0055,.0055,'#8d8f94',{sides:5});k.tube([s*.028,.12,-.01],[s*.03,.012,.01],.007,'#14161a',{sides:4});for(const a of [-.5,0,.5])k.tube([s*.03,.012,.01],[s*.03+Math.sin(a)*.045,.006,.01+Math.cos(a)*.045],.005,'#14161a',{sides:3});k.tube([s*.03,.012,.01],[s*.03,.006,-.03],.005,'#14161a',{sides:3});}
  for(let n=-2;n<=2;n++)k.quad([n*.008,.175,-.13],[n*.012+.02,.18,-.13],[n*.022+.022,.15,-.31],[n*.022-.012,.15,-.31],n%2?'#15171c':'#22252d');});
 const wings=[-1,1].map(s=>{const w=new THREE.Group();w.position.set(s*.055,.225,0);assemble(w,'crow-wing'+s,k=>{k.quad([0,0,.09],[s*.2,.012,.1],[s*.19,.008,-.05],[0,0,-.1],'#262a33');for(let n=0;n<6;n++){const u=n/5,x=s*(.1+u*.16);k.quad([x-s*.03,.006,.06-u*.02],[x+s*.03,.008,.07-u*.03],[s*(.15+u*.26),.002,-.13+u*.13],[s*(.11+u*.24),0,-.17+u*.1],n%2?'#14161b':'#1e2129');}});g.add(w);return w;});return {group:g,wings};
}
/** A seller with a tin tray on a cane stand. */
export function jhalmuriModel(){
 const g=new THREE.Group(),stand=new THREE.Group();g.add(stand);for(const s of [-1,1]){strut(stand,[s*.3,.05,.62],[-s*.3,.85,.4],.025,'#a67c46');strut(stand,[s*.3,.05,.4],[-s*.3,.85,.62],.025,'#a67c46');}box(stand,.86,.1,.6,0,.9,.5,'#c0392f');box(stand,.78,.12,.52,0,.97,.5,'#f0dba6');
 for(const [x,z,c]of [[-.28,.38,'#d5432f'],[0,.36,'#6d9a3b'],[.28,.38,'#e7a52e'],[.3,.62,'#f3ead0']])cyl(stand,.09,.22,x,1.13,z,c,8);box(stand,.5,.3,.02,-.1,1.22,.8,'#f4e6b8');for(let k=0;k<4;k++)box(stand,.08,.16,.08,-.26+k*.13,1.1,.64,'#ece3c8');bake(stand);
 const man=personModel('#7fa36b',false,{look:2,outfit:'lungi',wrap:'#c9473a'});bake(man.legs[0]);bake(man.legs[1]);bake(man.arms[0]);bake(man.arms[1]);bake(man.body,[...man.legs,...man.arms]);g.add(man.group);return {group:g,arms:man.arms,stand,man};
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
export function porterModel(c){const m=personModel(c,false,{look:0,outfit:'lungi',wrap:'#c9473a',build:1});box(m.body,.62,.3,.46,0,1.89,0,'#c9ab74');m.arms.forEach(a=>a.rotation.x=-2.8);for(const l of m.legs)bake(l);bake(m.body,m.legs);return m;}
// --- Aircraft: nose towards +z; `spin` holds the turning blades. ---
export function heliModel(c='#c62f36'){
 const g=new THREE.Group(),dark='#23292c',glass='#35606c';box(g,1.9,1.5,2.9,0,1.45,.3,c);box(g,1.7,1.15,.9,0,1.35,2,glass);box(g,1.3,.6,.5,0,1.05,2.6,c);box(g,1.94,.75,1.1,0,1.75,.95,glass);box(g,1.94,.22,2.9,0,1.05,.3,'#f1f3ee');box(g,1.1,.55,1.8,0,2.4,-.1,c);
 box(g,.5,.5,4.4,0,1.95,-3.2,c);box(g,.14,1.7,.9,0,2.5,-5.2,c);box(g,1.7,.1,.6,0,1.95,-4.6,'#f1f3ee');cyl(g,.1,.6,0,2.85,0,dark);
 for(const s of [-1,1]){box(g,.12,.12,3.9,s*1.05,.12,.3,dark);for(const z of [-.7,1.2])strut(g,[s*1.05,.14,z],[s*.7,.8,z],.05,dark);box(g,.06,.24,.7,s*.98,1.45,-.7,'#f0c45c');}
 const rotor=new THREE.Group();rotor.position.set(0,3.16,0);g.add(rotor);box(rotor,.26,.05,9.4,0,0,0,'#3a4346');box(rotor,9.4,.05,.26,0,0,0,'#3a4346');box(rotor,.4,.16,.4,0,-.05,0,dark);
 const tail=new THREE.Group();tail.position.set(.16,2.75,-5.3);g.add(tail);box(tail,.05,1.7,.14,0,0,0,'#3a4346');box(tail,.05,.14,1.7,0,0,0,'#3a4346');
 const driver=personModel('#5d6f4a',true,{look:0,outfit:'uniform',build:1});driver.group.scale.setScalar(.8);driver.group.position.set(-.4,.6,1.6);g.add(driver.group);return {group:g,wheels:[],driver,spin:[rotor,tail]};
}
export function planeModel(c='#e8c14c'){
 const g=new THREE.Group(),dark='#23292c',white='#f1f3ee';box(g,1.2,1.25,3.2,0,1.35,.8,c);box(g,1,1,1.1,0,1.3,2.8,white);box(g,.8,.8,2.4,0,1.45,-1.9,c);box(g,.5,.5,1.8,0,1.6,-3.8,c);box(g,1.24,.16,5,0,1.1,0,white);
 box(g,1.06,.62,1.5,0,2.15,.6,'#35606c');box(g,10.6,.16,1.55,0,2.55,.7,c);box(g,10.64,.17,.3,0,2.55,.05,white);for(const s of [-1,1]){strut(g,[s*.55,1,.8],[s*2.9,2.5,.8],.05,dark);box(g,.7,.18,1.56,s*4.9,2.55,.7,white);strut(g,[s*.5,.9,1.1],[s*.95,.4,1.1],.06,dark);}
 box(g,3.6,.1,.9,0,1.8,-4.4,c);box(g,.12,1.5,1,0,2.4,-4.4,white);box(g,.13,.4,1,0,2.8,-4.4,c);const wheels=[tyre(g,-1,.36,1.1,.34),tyre(g,1,.36,1.1,.34),tyre(g,0,.24,-4.2,.2)];
 const prop=new THREE.Group();prop.position.set(0,1.32,3.42);g.add(prop);box(prop,.18,2.2,.06,0,0,0,dark);box(prop,2.2,.18,.06,0,0,0,dark);box(prop,.32,.32,.24,0,0,.05,c);
 const driver=personModel('#5d6f4a',true,{look:0,outfit:'uniform',build:1});driver.group.scale.setScalar(.72);driver.group.position.set(0,.95,.55);g.add(driver.group);return {group:g,wheels,driver,spin:[prop]};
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
 const rider=personModel('#d9d2ba',true,{look:2,outfit:'lungi',wrap:'#c9473a'});rider.group.position.set(0,.38,.62);g.add(rider.group);if(n%2)for(let k=0;k<6;k++)box(g,1.2-(k>>1)*.22,.34,.9,0,1+(k>>1)*.32,-1.1+(k%2)*.95,k%2?'#d8b45c':'#cfa84e');else for(const [x,z,c]of [[-.5,-.2,'#c0597d'],[.5,-.9,'#5d8e9b'],[-.5,-1.2,'#d0be81']]){const p=personModel(c,true);p.group.position.set(x,.05,z);p.group.rotation.y=x<0?-Math.PI/2:Math.PI/2;p.group.scale.setScalar(.92);g.add(p.group);}return {group:g,wheels,rider};}
export function tractorModel(c='#c9402f'){const g=new THREE.Group();box(g,.85,.7,1.7,0,1.05,.9,c);box(g,.7,.4,.08,0,1.05,1.78,'#23292c');box(g,1.1,.35,1.1,0,.85,-.35,c);box(g,.5,.1,.5,0,1.2,-.4,'#23292c');cyl(g,.06,.9,.28,1.8,1.1,'#23292c');for(const s of [-1,1])box(g,.34,.1,1.1,s*.78,1.5,-.55,c);const wheels=[tyre(g,-.8,.72,-.55,.7),tyre(g,.8,.72,-.55,.7),tyre(g,-.55,.4,1.45,.38),tyre(g,.55,.4,1.45,.38)];box(g,1.9,.7,2.6,0,1.1,-3.1,'#3f7a4f');box(g,1.7,.5,2.4,0,1.6,-3.1,'#d8b45c');box(g,.1,.1,1.2,0,.7,-1.5,'#23292c');wheels.push(tyre(g,-1.05,.45,-3.2,.44),tyre(g,1.05,.45,-3.2,.44));const rider=personModel('#e6e0cc',true,{look:0,outfit:'lungi',wrap:'#c9473a'});rider.group.position.set(0,.5,-.4);g.add(rider.group);return {group:g,wheels,rider};}
/** What the player holds. The hand is at the origin, the arm hangs down. */
export function weaponModel(id){const g=new THREE.Group();if(id==='stick')box(g,.06,.06,1.15,0,0,.45,'#a67c46');else if(id==='hockey'){box(g,.06,.06,1.05,0,0,.42,'#d9b26a');box(g,.07,.24,.1,0,.09,.95,'#d6432f');}else if(id==='sling'){box(g,.05,.05,.24,0,0,.1,'#8a5a36');for(const s of [-1,1]){const p=box(g,.04,.04,.18,s*.06,0,.28,'#8a5a36');p.rotation.y=s*.5;}box(g,.22,.02,.02,0,0,.36,'#1f2426');}else if(id==='pistol'){
 // The barrel runs along +z above the hand; +y is up when the arm is held out.
 const steel='#30353a',black='#1b1e21';box(g,.034,.05,.25,0,.062,.12,steel);box(g,.028,.026,.22,0,.026,.11,black);box(g,.03,.125,.052,0,-.035,.012,black).rotation.x=.24;box(g,.012,.006,.075,0,-.012,.085,black);box(g,.012,.036,.006,0,.004,.12,black);box(g,.008,.014,.012,0,.094,.235,black);box(g,.02,.012,.012,0,.093,.005,black);box(g,.016,.018,.006,0,.062,.247,'#050607');
}else if(id==='shotgun'){
 const wood='#7a4a2a',steel='#2a2e32';box(g,.044,.066,.24,0,.035,.05,steel);cyl(g,.0155,.62,0,.056,.46,steel,9).rotation.x=Math.PI/2;cyl(g,.014,.5,0,.022,.4,'#1d2023',8).rotation.x=Math.PI/2;box(g,.056,.05,.17,0,.02,.36,wood);for(let k=0;k<5;k++)box(g,.058,.052,.008,0,.02,.3+k*.03,'#5e3519');box(g,.036,.07,.13,0,-.005,-.12,wood).rotation.x=.3;box(g,.042,.115,.2,0,-.045,-.26,wood).rotation.x=.12;box(g,.044,.125,.02,0,-.058,-.365,'#1a1c1e');box(g,.012,.04,.006,0,-.02,.03,steel);box(g,.012,.006,.08,0,-.038,-.005,steel);box(g,.008,.012,.01,0,.078,.75,'#c9a24a');
}else if(id==='rifle'){
 const steel='#282c2f',wood='#6e4527';box(g,.044,.075,.3,0,.035,.06,steel);cyl(g,.012,.42,0,.05,.5,steel,8).rotation.x=Math.PI/2;cyl(g,.011,.22,0,.078,.36,steel,7).rotation.x=Math.PI/2;box(g,.05,.05,.2,0,.032,.31,wood);for(const [y,z,a]of [[-.05,.13,.12],[-.12,.15,.32],[-.18,.185,.55]])box(g,.03,.085,.062,0,y,z,'#1c1f22').rotation.x=-a;box(g,.03,.1,.045,0,-.045,-.03,'#241d18').rotation.x=.3;box(g,.036,.085,.24,0,-.005,-.21,wood).rotation.x=.1;box(g,.04,.12,.02,0,-.018,-.335,'#1a1c1e');box(g,.01,.05,.012,0,.085,.66,steel);box(g,.018,.02,.03,0,.085,.13,steel);
}bake(g);return g;}
/** A folded bundle of notes with its band, for picking up. */
export function cashModel(){const g=new THREE.Group();for(let k=0;k<4;k++){const n=box(g,.3,.014,.14,(k%2?.05:-.03),.012+k*.015,(k-1.5)*.03,k%2?'#7fa67c':'#9ab88a');n.rotation.y=(k-1.5)*.32;}box(g,.05,.066,.15,0,.035,0,'#e8ddb8').rotation.y=.1;bake(g);return g;}
const painted=gloss(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.65}));
/** Merge a model's still parts into one mesh, so a detailed car costs one draw call. */
export function bake(root,keep=[]){
 root.updateMatrixWorld(true);const skip=new Set(keep),inverse=root.matrixWorld.clone().invert(),solid=[],clear=[];
 // Lettering keeps its own material, and glass is gathered apart because light passes through it.
 (function walk(o){if(skip.has(o))return;if(o.isMesh&&!o.userData.label)(o.material.transparent?clear:solid).push(o);for(const child of o.children)walk(child);})(root);
 const v=new THREE.Vector3(),m=new THREE.Matrix4(),nm=new THREE.Matrix3(),merge=(parts,material)=>{
  let n=0;const flats=parts.map(p=>{const f=p.geometry.index?p.geometry.toNonIndexed():p.geometry;n+=f.attributes.position.count;return f;}),position=new Float32Array(n*3),normal=new Float32Array(n*3),tint=new Float32Array(n*3),shine=new Float32Array(n);let k=0;
  parts.forEach((p,j)=>{m.multiplyMatrices(inverse,p.matrixWorld);nm.getNormalMatrix(m);const flat=flats[j],a=flat.attributes.position,b=flat.attributes.normal,g=flat.attributes.gloss,c=p.material.color,shade=p.material.vertexColors&&flat.attributes.color;
   for(let i=0;i<a.count;i++,k++){v.fromBufferAttribute(a,i).applyMatrix4(m);position[k*3]=v.x;position[k*3+1]=v.y;position[k*3+2]=v.z;v.fromBufferAttribute(b,i).applyMatrix3(nm).normalize();normal[k*3]=v.x;normal[k*3+1]=v.y;normal[k*3+2]=v.z;tint[k*3]=c.r*(shade?shade.getX(i):1);tint[k*3+1]=c.g*(shade?shade.getY(i):1);tint[k*3+2]=c.b*(shade?shade.getZ(i):1);if(g)shine[k]=g.getX(i);}
   if(flat!==p.geometry)flat.dispose();p.removeFromParent();});
  const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.BufferAttribute(position,3));geometry.setAttribute('normal',new THREE.BufferAttribute(normal,3));geometry.setAttribute('color',new THREE.BufferAttribute(tint,3));geometry.setAttribute('gloss',new THREE.BufferAttribute(shine,1));
  const mesh=new THREE.Mesh(geometry,material);mesh.castShadow=!material.transparent;mesh.receiveShadow=true;mesh.userData.baked=true;root.add(mesh);return mesh;};
 const glass=clear[0]?.material;const mesh=merge(solid,painted);if(clear.length)merge(clear,glass);return mesh;
}
export function vehicleModel(kind,color){
 const m=kind==='heli'?heliModel(color):kind==='plane'?planeModel(color):kind==='gt'||kind==='storm'?supercarModel(color):kind==='cng'?cngModel(color):kind==='rickshaw'?rickshawModel(color):kind==='bike'?bicycleModel(color):kind==='bus'?busModel(color):kind==='moto'?motoModel(color):kind==='superbike'?superbikeModel(color):kind==='leguna'?legunaModel(color):kind==='ambulance'?ambulanceModel(color):kind==='police'||kind==='rab'?policeModel(kind==='rab'):carModel(color);
 const driver=m.driver||m.rider||null;for(const w of m.wheels)bake(w);if(driver)bake(driver.group);
 bake(m.group,[...m.wheels,...(driver?[driver.group]:[]),...(m.lamps||[]),...(m.spin||[])]);for(const p of m.spin||[])bake(p);
 return {...m,driver,dispose(){m.group.removeFromParent();m.group.traverse(o=>{if(o.userData.baked)o.geometry.dispose();});}};
}
