import * as THREE from './vendor/three.module.js';
import {bendAt} from './pbr.js?v=dhaka-23';
import {horseModel,quadModel} from './mounts.js?v=dhaka-23';
import {personModel,sunHat,SKINS} from './human.js?v=dhaka-23';
import {PAINT,lacquer,assemble,flowing,skinOf,label} from './shapes.js?v=dhaka-23';
import {wheel as tyre,carModel,policeModel,supercarModel,bicycleModel,rickshawModel,cngModel,motoModel,superbikeModel,legunaModel,ambulanceModel,busModel} from './vehicles.js?v=dhaka-23';
export {carModel,supercarModel,bicycleModel,rickshawModel,cngModel,motoModel,superbikeModel,legunaModel,ambulanceModel,busModel,policeModel};
export {personModel};
const span=(a,b,n,f)=>Array.from({length:n+1},(_,i)=>f(a+(b-a)*i/n));
const materials=new Map(),cube=new THREE.BoxGeometry(1,1,1),headGeometry=new THREE.SphereGeometry(.16,8,6);
export function mat(c){if(!materials.has(c))materials.set(c,new THREE.MeshStandardMaterial({color:c,roughness:.8}));return materials.get(c);}
export function box(g,w,h,d,x,y,z,c){const m=new THREE.Mesh(cube,mat(c));m.scale.set(w,h,d);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;g.add(m);return m;}
function cyl(g,r,h,x,y,z,c,sides=10){const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,sides),mat(c));m.position.set(x,y,z);m.castShadow=true;g.add(m);return m;}
function strut(g,a,b,r,c){const start=new THREE.Vector3(...a),end=new THREE.Vector3(...b);const m=cyl(g,r,start.distanceTo(end),0,0,0,c,6);m.position.copy(start.clone().add(end).multiplyScalar(.5));m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),end.sub(start).normalize());return m;}
/** Three joined coaches, about 27 metres; the origin is at rail height in the middle. */
export function metroTrain(){
 const g=new THREE.Group(),white='#e4e8e6',green='#1f8a5b',red='#c93a34',dark='#22292c',pane='#182429';
 assemble(g,'metro',k=>{for(const c of [-1,0,1]){const z=c*9.1,nose=e=>c===e;
  // A smooth shell; the two outer coaches taper to a raked nose.
  const st=nose(1)?[[z-4.3,1.3,.62,3.12],[z-4.2,1.35,.6,3.16],[z+2.6,1.35,.6,3.16],[z+3.7,1.28,.6,3.02],[z+4.25,1.1,.66,2.45],[z+4.5,.82,.8,1.6]]:nose(-1)?[[z-4.5,.82,.8,1.6],[z-4.25,1.1,.66,2.45],[z-3.7,1.28,.6,3.02],[z-2.6,1.35,.6,3.16],[z+4.2,1.35,.6,3.16],[z+4.3,1.3,.62,3.12]]:[[z-4.3,1.3,.62,3.12],[z-4.2,1.35,.6,3.16],[z+4.2,1.35,.6,3.16],[z+4.3,1.3,.62,3.12]];
  const hull=flowing(st,14),skin=skinOf(hull,.24);k.hull(hull,white,{round:.24,sides:24,shine:.42});
  const lo=nose(-1)?z-3.3:z-4.1,hi=nose(1)?z+3.3:z+4.1;
  k.mirror(s=>{k.box(.012,.3,hi-lo,s*1.352,1,(lo+hi)/2,green,{shine:.4});k.box(.013,.07,hi-lo,s*1.353,1.21,(lo+hi)/2,red,{shine:.4});k.box(.012,.86,hi-lo,s*1.346,2.12,(lo+hi)/2,pane,{shine:.5});
   for(let n=0;n<4;n++){const d=z-2.9+n*1.95;k.box(.02,1.92,1.05,s*1.349,1.78,d,'#d3d9d6',{shine:.4});for(const e of [-1,1]){k.box(.014,.86,.36,s*1.362,2.12,d+e*.25,pane,{shine:.5});}k.box(.012,1.92,.018,s*1.362,1.78,d,'#3a4447');for(const e of [-1,1])k.box(.012,1.92,.014,s*1.36,1.78,d+e*.53,'#3a4447');k.box(.02,.04,.5,s*1.362,2.83,d,'#f2b632');}
   k.box(.05,.5,7.4,s*1.12,.36,z,'#30393b');});
  // Roof: air conditioners, a cable duct; below: bogies with their wheels.
  for(const q of [-2.2,1.6]){k.soft(1.5,.2,1.9,0,3.22,z+q,'#a9b3b2',{r:.06});for(let n=0;n<5;n++)k.box(1.2,.012,.05,0,3.327,z+q-.6+n*.3,'#5f6a6b');}k.box(.22,.08,7.6,-.85,3.13,z,'#8d9896');
  for(const q of [-2.7,2.7]){k.soft(1.7,.24,1.9,0,.3,z+q,dark,{r:.05});for(const e of [-.6,.6])k.mirror(s=>{k.disc(s*.78,.24,z+q+e,.23,.12,'#51595b',{shine:.6,sides:14});k.disc(s*.86,.24,z+q+e,.08,.05,'#7f8a8a',{shine:.6,sides:8});});}
  if(c<1)for(let n=0;n<5;n++)k.soft(n%2?2.1:2.25,2.2,.1,0,1.85,z+4.35+n*.1,dark,{r:.05});
  for(const e of [1,-1])if(nose(e)){// Windscreen, lamps, coupler.
   const f=y=>skin.end(0,y,e);const face=(y,u)=>[u,y,skin.end(Math.abs(u),y,e)+e*.012];
   k.quad(face(1.72,-.62),face(1.72,.62),face(2.62,.72),face(2.62,-.72),pane,{shine:.6});k.pipe([face(1.7,-.64),face(1.7,.64)],.02,green);k.quad(face(1.18,-.75),face(1.18,.75),face(1.5,.8),face(1.5,-.8),green,{shine:.42});
   k.mirror(s=>{k.soft(.3,.12,.08,s*.56,1.33,f(1.33)-e*.1,'#14181a',{r:.04});k.ball(s*.56,1.33,f(1.33)-e*.045,.11,.045,.03,e>0?'#fff3cf':'#d8352c',{shine:2,sides:10});});k.soft(.3,.24,.4,0,.62,z+e*4.45,dark,{r:.05});}
 }});
 const sign=label('উত্তরা – মতিঝিল',.95,.17,'#ffd98a','#14181a');sign.position.set(0,2.73,13.02);sign.rotation.x=-.5;g.add(sign);bake(g);return g;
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
 const g=new THREE.Group(),dark='#23292c',white='#f1f3ee',steel='#aab4b6';
 assemble(g,'heli',k=>{
  const st=flowing([[-1.75,.3,1.55,2.35],[-1.35,.72,1.05,2.55],[-.6,.96,.76,2.62],[.35,.99,.7,2.56],[.8,.97,.7,1.5],[1.6,.86,.74,1.42],[2.2,.62,.84,1.36],[2.62,.26,1.02,1.26]],26),skin=skinOf(st,.72);
  k.hull(st,PAINT,{round:.72,sides:26});
  // The bubble in front, with its frame, and the cabin's dark window behind.
  k.hull(flowing([[.5,.95,1.36,2.55],[1.1,.91,1.34,2.45],[1.75,.76,1.32,2.12],[2.25,.5,1.28,1.72],[2.52,.2,1.26,1.42]],12),'#4d666c',{round:.72,sides:20,shine:'glass',open:true});
  k.pipe(span(1.5,2.5,6,z=>[0,2.27-(z-1.5)**2*.85,z]),.022,PAINT);k.mirror(s=>{k.pipe([[s*.95,1.45,.62],[s*.93,1.95,.62],[s*.7,2.42,.62]],.03,PAINT);k.pipe([[s*.9,1.42,1.3],[s*.88,1.9,1.18],[s*.62,2.3,1.1]],.02,PAINT);
   k.quad([s*(skin.side(-.95,1.6)+.012),1.6,-.95],[s*(skin.side(.3,1.6)+.012),1.6,.3],[s*(skin.side(.3,2.15)+.014),2.15,.3],[s*(skin.side(-.95,2.15)+.014),2.15,-.95],'#1c2b30',{shine:.5});for(const z of [.42,-.35,-1.05])k.pipe(span(.95,2.2,7,y=>[s*(skin.side(z,y)+.006),y,z]),.007,'#15191b',{sides:4});k.soft(.02,.03,.16,s*(skin.side(-.2,1.45)+.012),1.45,-.2,'#c9cfce',{r:.01,shine:.7});
   k.pipe(span(-1.4,2.2,12,z=>[s*(skin.side(z,1.2)+.004),1.2,z]),.045,white,{sides:6});
   // Skids: bent tubes on two curved legs, a step between them.
   k.pipe([[s*1.05,.34,2.05],[s*1.05,.16,1.85],[s*1.05,.1,1.5],[s*1.05,.1,-1.65]],.055,dark,{sides:8});for(const z of [-.75,1.15])k.pipe([[s*1.05,.12,z],[s*.98,.5,z],[s*.6,.84,z]],.042,dark,{sides:8});k.box(.14,.02,.5,s*1.02,.44,.25,'#5c6668');
   k.tube([s*.3,2.72,-1.25],[s*.36,2.78,-1.72],.1,steel,{shine:.7,sides:12});k.disc(s*.365,2.782,-1.73,.08,.012,'#0b0e0f',{turn:'z',sides:12});});
  // Engine cowling, mast, tail boom, fin and tail plane.
  k.hull(flowing([[-1.5,.3,2.35,2.62],[-1.1,.48,2.35,2.86],[-.2,.55,2.35,2.95],[.45,.42,2.35,2.76],[.7,.2,2.35,2.55]],12),PAINT,{round:.6,sides:16});for(const s of [-1,1])for(let n=0;n<4;n++)k.box(.02,.16,.05,s*.53,2.68,-.55+n*.16,'#14191b');k.tube([0,2.85,0],[0,3.16,0],.07,steel,{shine:.7});
  k.hull(flowing([[-5.5,.1,1.95,2.18],[-4,.16,1.84,2.2],[-2.4,.28,1.68,2.3],[-1.5,.42,1.5,2.4]],14),PAINT,{round:.8,sides:16});k.hull(flowing([[-5.75,.02,2.9,3.4],[-5.5,.05,2.05,3.42],[-5.1,.06,1.95,3.05],[-4.6,.03,2,2.2]],8),PAINT,{round:.5,sides:10});k.hull(flowing([[-5.5,.02,1.3,1.9],[-5.2,.05,1.4,2.05],[-4.8,.03,1.85,2.02]],6),PAINT,{round:.5,sides:10});
  k.hull([[-4.75,.84,1.98,2],[-4.62,.88,1.95,2.03],[-4.3,.88,1.97,2.01]],white,{round:.15,sides:12,shine:.42});for(const s of [-1,1])k.hull([[-4.8,.02,1.72,2.3],[-4.3,.02,1.78,2.2]].map(q=>q),white,{round:.4,sides:8,warp:(x,y,z)=>[x+s*.88,y,z],shine:.42});
  k.ball(0,1.0,2.46,.09,.07,.06,'#fff3cf',{shine:2});k.ball(0,3.44,-5.55,.05,.05,.05,'#ff4a3d',{shine:2});k.ball(1.0,1.2,.1,.05,.05,.05,'#7dffb0',{shine:2});k.ball(-1.0,1.2,.1,.05,.05,.05,'#ff4a3d',{shine:2});
  // Seats and panel, seen through the bubble.
  k.mirror(s=>{k.soft(.5,.14,.5,s*.42,1.3,.98,'#3b3f45',{r:.05});k.soft(.5,.7,.14,s*.42,1.62,.74,'#3b3f45',{r:.05});});k.soft(1.1,.34,.22,0,1.42,1.95,'#1d2325',{r:.06});k.tube([-.4,1.36,1.4],[-.4,1.72,1.56],.02,dark);},c);
 const rotor=new THREE.Group();rotor.position.set(0,3.16,0);g.add(rotor);assemble(rotor,'heli-rotor',k=>{k.disc(0,0,0,.2,.12,steel,{turn:'y',shine:.7});k.ball(0,.08,0,.13,.09,.13,'#5c6668',{shine:.6});for(let n=0;n<4;n++){const a=n*Math.PI/2,s=Math.sin(a),z=Math.cos(a);k.box(.16,.05,.6,s*.4,.02,z*.4,steel,{ry:a,shine:.7});k.hull([[.6,.09,-.012,.012],[1.1,.14,-.016,.02],[4.45,.13,-.012,.014],[4.7,.05,-.006,.008]],'#2b3336',{round:.3,sides:10,shine:.3,warp:(x,y,q)=>[x*z+q*s,y-.004*q*q,-x*s+q*z]});k.hull([[4.3,.132,-.013,.016],[4.6,.1,-.009,.012]],'#f2b632',{round:.3,sides:8,warp:(x,y,q)=>[x*z+q*s,y-.004*q*q+.002,-x*s+q*z]});}});
 const tail=new THREE.Group();tail.position.set(.16,2.75,-5.3);g.add(tail);assemble(tail,'heli-tail',k=>{k.disc(0,0,0,.09,.12,steel,{shine:.7,sides:10});for(let n=0;n<4;n++){const a=n*Math.PI/2;k.soft(.022,.78,.12,0,Math.cos(a)*.44,Math.sin(a)*.44,'#2b3336',{r:.01,rx:a,shine:.3});}});
 const driver=personModel('#5d6f4a',true,{look:0,outfit:'uniform',build:1});driver.group.scale.setScalar(.72);driver.group.position.set(-.42,.76,1.02);g.add(driver.group);return {group:g,wheels:[],driver,spin:[rotor,tail]};
}
export function planeModel(c='#e8c14c'){
 const g=new THREE.Group(),dark='#23292c',white='#f1f3ee',steel='#aab4b6';
 assemble(g,'plane',k=>{
  const st=flowing([[-5,.05,1.62,1.9],[-4.2,.16,1.42,1.95],[-2.6,.38,1.05,2.02],[-1,.58,.8,2.1],[.2,.62,.74,1.98],[1.4,.6,.76,1.9],[2.3,.56,.82,1.84],[2.95,.44,.95,1.72],[3.15,.3,1.08,1.58]],30),skin=skinOf(st,.62);
  k.hull(st,PAINT,{round:.62,sides:24});
  // Cowling with two intakes, spinner behind the propeller, exhaust.
  k.hull(flowing([[2.2,.585,.79,1.87],[2.7,.52,.85,1.8],[3.05,.42,.95,1.7],[3.18,.33,1.04,1.6]],8),white,{round:.6,sides:22,shine:.42});k.mirror(s=>{k.ball(s*.23,1.44,3.16,.13,.08,.05,'#0d1113');k.tube([s*.3,.86,2.5],[s*.34,.7,2.3],.04,steel,{shine:.7});});for(let n=0;n<4;n++)k.mirror(s=>k.box(.02,.03,.18,s*(skin.side(2.4,1.2+n*.07)+.03),1.2+n*.07,2.42,'#14191b'));
  // Cabin glass, frames, doors.
  k.hull(flowing([[-1.1,.4,1.95,2.12],[-.6,.55,1.9,2.52],[.9,.56,1.86,2.52],[1.35,.52,1.82,2.24],[1.75,.44,1.8,1.92]],12),'#4d666c',{round:.45,sides:18,shine:'glass',open:true});k.mirror(s=>{k.pipe([[s*.5,1.86,1.68],[s*.52,2.2,1.32],[s*.5,2.5,.98]],.026,PAINT);for(const z of [.3,-.55])k.tube([s*.6,1.9,z],[s*.52,2.52,z],.026,PAINT);for(const z of [1.05,.05])k.pipe(span(.95,1.86,6,y=>[s*(skin.side(z,y)+.005),y,z]),.006,'#15191b',{sides:4});k.soft(.02,.03,.14,s*(skin.side(.2,1.6)+.01),1.6,.2,'#c9cfce',{r:.01,shine:.7});
   k.pipe(span(-4.4,2.1,16,z=>[s*(skin.side(z,1.38+Math.max(0,-z-1)*.1)+.004),1.38+Math.max(0,-z-1)*.1,z]),.05,white,{sides:6});});
  // One wing across the top with a real section: round in front, thin behind; tips, flaps, struts, lamps.
  k.hull(flowing([[-.1,5.2,2.55,2.575],[.25,5.28,2.51,2.63],[.9,5.3,2.48,2.7],[1.28,5.26,2.5,2.68],[1.46,5.16,2.56,2.61]],10),PAINT,{round:.1,sides:30});k.mirror(s=>{k.hull(flowing([[-.08,.45,2.55,2.58],[.9,.47,2.475,2.706],[1.44,.42,2.56,2.62]],8),white,{round:.2,sides:14,shine:.42,warp:(x,y,z)=>[x+s*4.8,y,z]});k.box(1.9,.006,.014,s*3.2,2.6,.2,'#15191b');k.box(.014,.006,.3,s*2.24,2.6,.05,'#15191b');k.hull([[.55,.03,-.02,.02],[.9,.05,-.02,.02]].map(q=>q),dark,{sides:8,warp:(x,y,z)=>[s*(1.8+x),1.75+y,z]});
   k.tube([s*.56,1.02,.85],[s*2.9,2.52,.95],.045,PAINT,{sides:8});k.tube([s*.56,1.02,.6],[s*2.75,2.52,.4],.03,PAINT,{sides:8});k.ball(s*5.28,2.6,1.05,.05,.04,.07,s>0?'#ff4a3d':'#7dffb0',{shine:2});
   k.tube([s*.45,.92,1.1],[s*.98,.5,1.1],.05,PAINT,{sides:8});k.hull(flowing([[.55,.05,.34,.44],[.8,.13,.26,.58],[1.15,.15,.22,.64],[1.45,.08,.28,.52]],8),white,{round:.7,sides:14,shine:.42,warp:(x,y,z)=>[x+s*1,y,z]});});
  // Tail.
  k.hull(flowing([[-4.86,1.72,1.79,1.805],[-4.5,1.78,1.755,1.845],[-4.08,1.55,1.775,1.825],[-3.95,1.2,1.79,1.81]],6),PAINT,{round:.12,sides:18});k.hull(flowing([[-5.02,.02,1.7,3.1],[-4.75,.045,1.68,3.14],[-4.4,.05,1.7,2.95],[-3.9,.04,1.75,2.3],[-3.2,.015,1.85,1.98]],12),white,{round:.35,sides:14,shine:.42});k.box(.012,1.1,.02,.045,2.4,-4.72,'#15191b');k.box(.1,.34,.7,0,2.85,-4.72,c,{});k.ball(0,3.17,-4.8,.035,.05,.035,'#ff4a3d',{shine:2});k.tube([0,1.5,-4.2],[0,.45,-4.25],.03,steel,{shine:.6});
  k.mirror(s=>{k.soft(.36,.1,.4,s*.27,1.42,.5,'#3b3f45',{r:.04});k.soft(.36,.55,.1,s*.27,1.7,.3,'#3b3f45',{r:.04});});k.soft(.9,.24,.16,0,1.78,1.35,'#1d2325',{r:.05});},c);
 const wheels=[tyre(g,-1,.36,1.1,.34),tyre(g,1,.36,1.1,.34),tyre(g,0,.24,-4.2,.2)];
 const prop=new THREE.Group();prop.position.set(0,1.32,3.42);g.add(prop);assemble(prop,'plane-prop',k=>{k.hull(flowing([[-.2,.27,-.27,.27],[.05,.2,-.2,.2],[.24,.05,-.05,.05]],6),PAINT,{round:1,sides:16,shine:.6});for(let n=0;n<2;n++){const s=n?-1:1;k.hull([[-.022,.04,.1,1.1],[0,.085,.1,1.14],[.022,.04,.1,1.1]],dark,{round:.4,sides:12,shine:.4,warp:(x,y,z)=>[x*s,y*s,z+x*.25]});k.hull([[-.024,.03,.98,1.12],[0,.075,.98,1.15],[.024,.03,.98,1.12]],'#f2b632',{round:.4,sides:10,warp:(x,y,z)=>[x*s,y*s,z*1.05+x*.25]});}},c);
 const driver=personModel('#5d6f4a',true,{look:0,outfit:'uniform',build:1});driver.group.scale.setScalar(.66);driver.group.position.set(-.27,.98,.52);g.add(driver.group);return {group:g,wheels,driver,spin:[prop]};
}
/** A striped canopy with cords; the jumper hangs at the origin. */
export function chuteModel(){const g=new THREE.Group();for(let k=0;k<9;k++){const a=(k-4)*.22,p=box(g,1.02,.12,2.3,Math.sin(a)*4.4,1.7+Math.cos(a)*4.4,0,k%2?'#fff1ce':'#d6432f');p.rotation.z=-a;if(k%2===0)for(const z of [-.9,.9])strut(g,[Math.sin(a)*4.4,1.7+Math.cos(a)*4.4,z],[Math.sign(k-4)*.24,1.45,0],.012,'#e9e6da');}bake(g);return g;}
/** People at the seaside, all of them grown up: bikinis, swimsuits and trunks, some with a straw hat. */
export function beachModel(n=0){
 const tone=['#2f9fb3','#f08a5d','#d63d6e','#f4c64e','#3f8f6a'][n%5];
 const style=['bikini','trunks','swimsuit','bikini','trunks','bikini'][n%6],shorts=['#f4c64e','#2f6f92','#d6432f','#3f8a55'][n%4],skin=SKINS[(n*2+(n>>2))%5],lady=style==='bikini'||style==='swimsuit',m=personModel(tone,false,lady?{look:1,outfit:style,hair:['loose','bun','braid'][n%3],skin,pants:skin,build:[1,1.08,.95][(n>>1)%3]}:{look:n%4===2?2:0,outfit:'trunks',skin,shorts,build:[1,1.1][(n>>2)%2]});
 if(n%4===0)sunHat(m,tone);
 return m;
}
/** The village's flat cycle-van, with passengers or straw. */
export function vanModel(n=0){const g=new THREE.Group();box(g,1.3,.1,2,0,.78,-.6,'#a67c46');for(const s of [-1,1])box(g,.06,.1,2,s*.64,.86,-.6,'#6f4f30');const wheels=[tyre(g,-.74,.44,-.7,.43,true),tyre(g,.74,.44,-.7,.43,true),tyre(g,0,.44,1.4,.43,true)];strut(g,[0,.74,.4],[0,.5,1.4],.04,'#3f5f66');strut(g,[0,.5,1.4],[0,1.45,1.1],.035,'#899582');box(g,.7,.05,.06,0,1.45,1.1,'#a9b19b');box(g,.28,.1,.3,0,1.14,.6,'#3c4b46');strut(g,[0,.7,.6],[0,1.1,.6],.04,'#3f5f66');
 const rider=personModel('#d9d2ba',true,{look:2,outfit:'lungi',wrap:'#c9473a'});rider.group.position.set(0,.38,.62);g.add(rider.group);if(n%2)for(let k=0;k<6;k++)box(g,1.2-(k>>1)*.22,.34,.9,0,1+(k>>1)*.32,-1.1+(k%2)*.95,k%2?'#d8b45c':'#cfa84e');else for(const [x,z,c]of [[-.5,-.2,'#c0597d'],[.5,-.9,'#5d8e9b'],[-.5,-1.2,'#d0be81']]){const p=personModel(c,true);p.group.position.set(x,.05,z);p.group.rotation.y=x<0?-Math.PI/2:Math.PI/2;p.group.scale.setScalar(.92);g.add(p.group);}return {group:g,wheels,rider};}
/** A deep-treaded tyre on a painted rim. */
function lugged(g,x,y,z,r,wide){const w=new THREE.Group();w.position.set(x,y,z);g.add(w);assemble(w,'lug'+r+':'+wide,k=>{const h=wide/2;k.disc(0,0,0,r*.93,wide*.9,'#1b1f21',{sides:22});for(const s of [-1,1]){k.hoop(s*h*.62,0,0,r*.76,r*.16,'#202527',{sides:20,thick:6});k.disc(s*h*.92,0,0,r*.52,.02,'#f2c23a',{sides:18,shine:.42});k.disc(s*h*1.0,0,0,r*.2,.05,'#c98a1c',{sides:10});for(let n=0;n<6;n++){const a=n*Math.PI/3;k.disc(s*h*1.05,Math.cos(a)*r*.32,Math.sin(a)*r*.32,r*.04,.02,'#5f5a4a',{sides:6});}for(let n=0;n<14;n++){const a=(n+(s>0?.5:0))*Math.PI/7;k.box(h*.95,r*.07,r*.1,s*h*.46,Math.cos(a)*r*.95,Math.sin(a)*r*.95,'#1b1f21',{rx:a});}}});return w;}
export function tractorModel(c='#c9402f'){const g=new THREE.Group();
 assemble(g,'tractor',k=>{const dark='#23292c',steel='#aab4b6';
  const bon=flowing([[.05,.36,.78,1.44],[.4,.4,.76,1.46],[1.35,.38,.78,1.42],[1.7,.33,.82,1.34],[1.8,.26,.88,1.26]],14),skin=skinOf(bon,.4);k.hull(bon,PAINT,{round:.4,sides:22});
  k.soft(.52,.46,.05,0,1.07,1.79,dark,{r:.04});for(let n=0;n<7;n++)k.box(.46,.014,.02,0,.9+n*.057,1.825,steel,{shine:.6});k.mirror(s=>{k.disc(s*.42,1.12,1.72,.1,.1,dark,{turn:'z',sides:14});k.ball(s*.42,1.12,1.775,.078,.078,.025,'#fff3cf',{shine:2,sides:12});for(let n=0;n<5;n++)k.box(.012,.2,.03,s*(skin.side(.7+n*.12,1.05)+.006),1.05,.7+n*.12,dark);k.pipe(span(.15,1.6,8,z=>[s*(skin.side(z,1.28)+.004),1.28,z]),.022,'#f1f3ee');});
  // Chassis, engine block, stack with its cap, axles, footplates.
  k.soft(.46,.36,1.9,0,.66,.85,'#3a4346',{r:.05});k.soft(.7,.44,1.1,0,.78,-.4,'#3a4346',{r:.08});k.tube([.26,1.38,1.1],[.26,2.05,1.1],.045,dark,{sides:10});k.tube([.26,1.62,1.1],[.26,1.88,1.1],.07,steel,{shine:.6,sides:12});k.disc(.26,2.07,1.12,.055,.015,dark,{turn:'y',sides:10});k.tube([-.62,.4,1.45],[.62,.4,1.45],.06,dark);k.tube([-.75,.72,-.55],[.75,.72,-.55],.09,dark);k.mirror(s=>k.box(.34,.04,.7,s*.42,.62,.12,'#5a6462'));
  // Mudguards curve over the big wheels; seat on its spring, steering, levers.
  k.mirror(s=>{for(let n=0;n<7;n++){const a=-1.25+n*.36;k.box(.4,.03,.34,s*.8,.72+Math.cos(a)*.8,-.55+Math.sin(a)*.8,PAINT,{rx:a});}k.ball(s*.8,1.56,-.95,.06,.04,.03,'#d8352c',{shine:2});});k.soft(.5,.1,.46,0,1.16,-.5,dark,{r:.04});k.soft(.5,.4,.09,0,1.38,-.74,dark,{r:.04,rx:-.15});k.tube([0,.95,-.5],[0,1.14,-.5],.05,steel);k.tube([0,1.3,.05],[0,1.5,-.12],.025,dark);k.hoop(0,1.52,-.13,.2,.018,'#101314',{turn:'z',rx:-1,sides:18});k.tube([.2,.95,-.05],[.26,1.25,-.15],.012,steel);k.ball(.26,1.27,-.15,.025,.025,.025,'#d8352c');
  k.mirror(s=>k.tube([s*.55,1.4,-1.0],[s*.55,2.45,-.95],.03,PAINT));k.mirror(s=>k.tube([s*.55,1.4,.1],[s*.55,2.45,.05],.022,PAINT));k.hull([[-1.15,.6,2.44,2.48],[-1,.72,2.43,2.54],[.1,.72,2.43,2.54],[.25,.6,2.44,2.48]],PAINT,{round:.3,sides:16});
  // The trailer: planked sides, ribs, straw in rounded heaps.
  k.pipe([[0,.62,-1],[0,.6,-1.7],[0,.75,-2]],.05,dark);k.box(1.9,.08,2.6,0,.78,-3.1,'#6f4f30');for(const s of [-1,1]){for(let n=0;n<3;n++)k.soft(.05,.19,2.6,s*.95,.93+n*.21,-3.1,n%2?'#3f7a4f':'#478a59',{r:.015});for(let n=0;n<4;n++)k.box(.05,.68,.07,s*.99,1.12,-4.2+n*.74,'#2f5f3d');for(let n=0;n<3;n++)k.soft(1.9,.19,.05,0,.93+n*.21,-3.1+s*1.3,n%2?'#3f7a4f':'#478a59',{r:.015});}
  for(let n=0;n<9;n++)k.ball(-.55+(n%3)*.55,1.5+(n%2)*.1,-3.95+Math.floor(n/3)*.85,.48,.36,.55,n%2?'#d8b45c':'#cfa84e',{sides:9});for(let n=0;n<14;n++)k.box(.012,.012,.4,-.8+(n*.37)%1.6,1.82+(n%3)*.05,-4.1+(n*.61)%2.1,'#e6c878',{ry:n*1.3,rx:.3*(n%3-1)});},c);
 const wheels=[lugged(g,-.82,.72,-.55,.7,.4),lugged(g,.82,.72,-.55,.7,.4),lugged(g,-.6,.4,1.45,.38,.22),lugged(g,.6,.4,1.45,.38,.22)];wheels.push(tyre(g,-1.05,.45,-3.2,.44),tyre(g,1.05,.45,-3.2,.44));const rider=personModel('#e6e0cc',true,{look:0,outfit:'lungi',wrap:'#c9473a'});rider.group.position.set(0,.42,-.42);g.add(rider.group);return {group:g,wheels,rider};}
/** What the player holds. The hand is at the origin, the arm hangs down. */
export function weaponModel(id){const g=new THREE.Group();if(id==='stick')box(g,.06,.06,1.15,0,0,.45,'#a67c46');else if(id==='hockey'){box(g,.06,.06,1.05,0,0,.42,'#d9b26a');box(g,.07,.24,.1,0,.09,.95,'#d6432f');}else if(id==='sling'){box(g,.05,.05,.24,0,0,.1,'#8a5a36');for(const s of [-1,1]){const p=box(g,.04,.04,.18,s*.06,0,.28,'#8a5a36');p.rotation.y=s*.5;}box(g,.22,.02,.02,0,0,.36,'#1f2426');}else if(id==='pistol'){
 // The barrel runs along +z above the hand; +y is up when the arm is held out.
 const steel='#30353a',black='#1b1e21';box(g,.034,.05,.25,0,.062,.12,steel);box(g,.028,.026,.22,0,.026,.11,black);box(g,.03,.125,.052,0,-.035,.012,black).rotation.x=.24;box(g,.012,.006,.075,0,-.012,.085,black);box(g,.012,.036,.006,0,.004,.12,black);box(g,.008,.014,.012,0,.094,.235,black);box(g,.02,.012,.012,0,.093,.005,black);box(g,.016,.018,.006,0,.062,.247,'#050607');
}else if(id==='shotgun'){
 const wood='#7a4a2a',steel='#2a2e32';box(g,.044,.066,.24,0,.035,.05,steel);cyl(g,.0155,.62,0,.056,.46,steel,9).rotation.x=Math.PI/2;cyl(g,.014,.5,0,.022,.4,'#1d2023',8).rotation.x=Math.PI/2;box(g,.056,.05,.17,0,.02,.36,wood);for(let k=0;k<5;k++)box(g,.058,.052,.008,0,.02,.3+k*.03,'#5e3519');box(g,.036,.07,.13,0,-.005,-.12,wood).rotation.x=.3;box(g,.042,.115,.2,0,-.045,-.26,wood).rotation.x=.12;box(g,.044,.125,.02,0,-.058,-.365,'#1a1c1e');box(g,.012,.04,.006,0,-.02,.03,steel);box(g,.012,.006,.08,0,-.038,-.005,steel);box(g,.008,.012,.01,0,.078,.75,'#c9a24a');
}else if(id==='rifle'){
 const steel='#282c2f',wood='#6e4527';box(g,.044,.075,.3,0,.035,.06,steel);cyl(g,.012,.42,0,.05,.5,steel,8).rotation.x=Math.PI/2;cyl(g,.011,.22,0,.078,.36,steel,7).rotation.x=Math.PI/2;box(g,.05,.05,.2,0,.032,.31,wood);for(const [y,z,a]of [[-.05,.13,.12],[-.12,.15,.32],[-.18,.185,.55]])box(g,.03,.085,.062,0,y,z,'#1c1f22').rotation.x=-a;box(g,.03,.1,.045,0,-.045,-.03,'#241d18').rotation.x=.3;box(g,.036,.085,.24,0,-.005,-.21,wood).rotation.x=.1;box(g,.04,.12,.02,0,-.018,-.335,'#1a1c1e');box(g,.01,.05,.012,0,.085,.66,steel);box(g,.018,.02,.03,0,.085,.13,steel);
}bake(g,[],.62);return g;}
/** A folded bundle of notes with its band, for picking up. */
export function cashModel(){const g=new THREE.Group();for(let k=0;k<4;k++){const n=box(g,.3,.014,.14,(k%2?.05:-.03),.012+k*.015,(k-1.5)*.03,k%2?'#7fa67c':'#9ab88a');n.rotation.y=(k-1.5)*.32;}box(g,.05,.066,.15,0,.035,0,'#e8ddb8').rotation.y=.1;bake(g);return g;}
const painted=lacquer({roughness:.65});
/** Merge a model's still parts into one mesh, so a detailed car costs one draw call. */
export function bake(root,keep=[],sheen=0){
 root.updateMatrixWorld(true);const skip=new Set(keep),inverse=root.matrixWorld.clone().invert(),solid=[],clear=[];
 // Lettering keeps its own material, and glass is gathered apart because light passes through it.
 (function walk(o){if(skip.has(o))return;if(o.isMesh&&!o.userData.label)(o.material.transparent?clear:solid).push(o);for(const child of o.children)walk(child);})(root);
 const v=new THREE.Vector3(),n0=new THREE.Vector3(),m=new THREE.Matrix4(),nm=new THREE.Matrix3(),merge=(parts,material)=>{
  let n=0;const flats=parts.map(p=>{const f=p.geometry.index?p.geometry.toNonIndexed():p.geometry;n+=f.attributes.position.count;return f;}),position=new Float32Array(n*3),normal=new Float32Array(n*3),tint=new Float32Array(n*3),shine=new Float32Array(n);let k=0;
  parts.forEach((p,j)=>{m.multiplyMatrices(inverse,p.matrixWorld);nm.getNormalMatrix(m);const flat=flats[j],a=flat.attributes.position,b=flat.attributes.normal,g=flat.attributes.gloss,c=p.material.color,shade=p.material.vertexColors&&flat.attributes.color;
   const fx=p.userData.joint&&flat.attributes.flex,jt=p.userData.joint;for(let i=0;i<a.count;i++,k++){v.fromBufferAttribute(a,i);n0.fromBufferAttribute(b,i);if(fx)bendAt(v,n0,fx.getX(i),fx.getY(i),fx.getZ(i),jt.o.rotation.x,jt.side);v.applyMatrix4(m);position[k*3]=v.x;position[k*3+1]=v.y;position[k*3+2]=v.z;v.copy(n0).applyMatrix3(nm).normalize();normal[k*3]=v.x;normal[k*3+1]=v.y;normal[k*3+2]=v.z;tint[k*3]=c.r*(shade?shade.getX(i):1);tint[k*3+1]=c.g*(shade?shade.getY(i):1);tint[k*3+2]=c.b*(shade?shade.getZ(i):1);shine[k]=g?g.getX(i):sheen;}
   if(flat!==p.geometry)flat.dispose();p.removeFromParent();});
  const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.BufferAttribute(position,3));geometry.setAttribute('normal',new THREE.BufferAttribute(normal,3));geometry.setAttribute('color',new THREE.BufferAttribute(tint,3));geometry.setAttribute('gloss',new THREE.BufferAttribute(shine,1));
  const mesh=new THREE.Mesh(geometry,material);mesh.castShadow=!material.transparent;mesh.receiveShadow=true;mesh.userData.baked=true;root.add(mesh);return mesh;};
 const glass=clear[0]?.material;const mesh=merge(solid,painted);if(clear.length)merge(clear,glass);return mesh;
}
export function vehicleModel(kind,color){
 const m=kind==='heli'?heliModel(color):kind==='plane'?planeModel(color):kind==='gt'||kind==='storm'?supercarModel(color):kind==='cng'?cngModel(color):kind==='rickshaw'?rickshawModel(color):kind==='bike'?bicycleModel(color):kind==='bus'?busModel(color):kind==='moto'?motoModel(color):kind==='superbike'?superbikeModel(color):kind==='horse'?horseModel(color):kind==='quad'?quadModel(color):kind==='leguna'?legunaModel(color):kind==='ambulance'?ambulanceModel(color):kind==='police'||kind==='rab'?policeModel(kind==='rab'):carModel(color);
 const driver=m.driver||m.rider||null;for(const w of m.wheels)bake(w);if(m.riders)for(const r of m.riders)bake(r.group);else if(driver)bake(driver.group);if(m.horse){const h=m.horse,bits=[h.neck,h.head,h.tail,...h.legs.flatMap(l=>[l.up,l.low]),driver.group];for(const p of bits.slice(0,-1))bake(p,bits.filter(q=>q!==p));bake(h.trunk,bits);return {...m,driver,dispose(){m.group.removeFromParent();m.group.traverse(o=>{if(o.userData.baked)o.geometry.dispose();});}};}
 bake(m.group,[...m.wheels,...(driver?[driver.group]:[]),...(m.lamps||[]),...(m.spin||[])],m.spin?.5:0);for(const p of m.spin||[])bake(p,[],.5);
 return {...m,driver,dispose(){m.group.removeFromParent();m.group.traverse(o=>{if(o.userData.baked)o.geometry.dispose();});}};
}
