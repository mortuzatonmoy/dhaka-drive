// The village across the river: mud houses under thatch, standing rice, trees, hens and ducks, and the weekly market.
import * as THREE from '../../../dist/vendor/three.module.js';
import {Rough,TOP,OWN} from './low.js?v=dhaka-22';
import {BlockBank,treeBanks,pieceBanks,inFront,moved} from './blocks.js?v=dhaka-22';
import {plant} from './trees.js?v=dhaka-22';
import {solidPiece,washing} from './facade.js?v=dhaka-22';
import {treeMaterial} from './trees.js?v=dhaka-22';
import {pondPlants} from './streetscape.js?v=dhaka-22';
import {pointBlocked} from './physics.js?v=dhaka-22';
import {WEST,BANK,OUTROADS,landObstacles,LAND,groundHeight} from './outlands.js?v=dhaka-22';
import {seededRandom,clamp} from './city-layout.js?v=dhaka-22';
const MUD='#a97c56',MUD2='#8a6243',STRAW='#ffffff',BAMBOO='#a98a52',CELL=60;
const both=(k,a,b,c,d,col,role=OWN)=>{k.quad(a,b,c,d,col,role);k.quad(d,c,b,a,col,role);};
/** A thatched roof: a curved ridge, sagging sides and a ragged edge. */
function thatch(k,w,d,y,h){
 const N=14,ridge=x=>y+h-.35*(x/(w/2))**2*h*.5,rows=[[0,0],[.34,.42],[.7,.78],[1,1]],at=(x,s,r)=>{const [out,down]=rows[r],hip=Math.max(0,Math.abs(x)/(w/2)-.62)/.38;return [x*(1+.06*out),ridge(x)-(ridge(x)-y+.25)*down-hip*.25*(1-out),s*out*d/2*(1-.1*(1-out))];};
 for(const s of [-1,1])for(let r=1;r<rows.length;r++)for(let n=0;n<N;n++){const a=(n/N-.5)*w,b=((n+1)/N-.5)*w,c=['#e6dabf','#ffffff','#efe4cb'][r-1];s>0?k.quad(at(a,s,r),at(b,s,r),at(b,s,r-1),at(a,s,r-1),c,TOP):k.quad(at(b,s,r),at(a,s,r),at(a,s,r-1),at(b,s,r-1),c,TOP);
  if(r===3){const drop=.16+.1*((n*7)%3),A=at(a,s,3),B=at(b,s,3);both(k,[A[0],A[1]-drop,A[2]],[B[0],B[1]-drop*.7,B[2]],B,A,'#b8a888',TOP);}}
 for(const s of [-1,1])both(k,[s*w*.5,y+.05,-d/2*.92],[s*w*.5,y+.05,d/2*.92],[s*w*.5,ridge(w/2),.05],[s*w*.5,ridge(w/2),-.05],'#c9b48a',TOP);
 for(let n=0;n<7;n++)k.rod([(n/7-.5)*w,ridge((n/7-.5)*w)+.04,0],[((n+1)/7-.5)*w,ridge(((n+1)/7-.5)*w)+.04,0],.11,'#a8966c',OWN,5);
}
const door=(k,z,frame,leaf)=>{k.box(1.1,1.95,.08,0,1.3,z,'#33251a');for(const s of [-1,1])k.box(.1,2,.16,s*.58,1.3,z+.02,frame);k.box(1.28,.12,.18,0,2.32,z+.02,frame);k.box(.5,1.9,.05,-.78,1.28,z+.2,leaf,OWN,{ry:.5});},window2=(k,x,z,c)=>{k.box(.75,.7,.06,x,1.72,z,'#2b2018');for(let n=0;n<4;n++)k.box(.04,.7,.05,x-.27+n*.18,1.72,z+.04,c);k.box(.9,.08,.12,x,2.1,z+.03,c);k.box(.9,.08,.12,x,1.34,z+.03,c);};
const SHAPES={
 // Both are drawn eight metres wide and five deep, and stretched to the plot.
 mud(k){
  k.box(9,.34,6.6,0,.17,.3,MUD2,OWN,{tx:.97,tz:.95});k.box(9.06,.1,6.66,0,.05,.3,'#6f4e36');k.box(8,2.35,5,0,1.5,0,MUD,OWN,{tx:.965,tz:.95});k.box(8.05,.5,5.05,0,.55,0,'#c9a27c',OWN,{tx:.99,tz:.99});door(k,2.49,'#5a4430','#6d5337');for(const s of [-1,1]){window2(k,s*2.5,2.47,'#5a4430');
   // White patterns painted by hand beside the door.
   for(let n=0;n<4;n++)k.box(.09,.09,.03,s*(1.2+(n%2)*.22),.95+n*.28,2.51,'#efe6d2',OWN,{rz:.785});for(const x of [3.9,1.5])k.rod([s*x,.3,3.1],[s*x,2.75,3.1],.06,BAMBOO,OWN,5);}
  k.rod([-4.2,2.72,3.1],[4.2,2.72,3.1],.05,BAMBOO,OWN,4);thatch(k,9.4,7.4,2.75,1.75);
  k.ball(3.2,.62,2.95,.3,.3,.3,'#a8593a',OWN,1);k.rod([3.2,.84,2.95],[3.2,.95,2.95],.15,'#8a4630',OWN,6);k.box(1.5,.1,.5,-2.8,.66,2.9,'#8a6a46');for(const s of [-1,1])k.box(.08,.3,.4,-2.8+s*.6,.5,2.9,'#7a5a3a');
 },
 tin(k){
  k.box(8.8,.3,6.2,0,.15,.2,'#a58a68');for(let n=0;n<16;n++){const x=-4+(n+.5)*.5;for(const s of [-1,1])k.box(.5,2.4,.05,x,1.5,s*2.5,n%2?'#ffffff':'#dfe5e4',TOP);}for(let n=0;n<10;n++)for(const s of [-1,1])k.box(.05,2.4,.5,s*4,1.5,-2.5+(n+.5)*.5,n%2?'#f2f4f2':'#d4dcdc',TOP);
  door(k,2.53,'#c9a24a','#3f7a5f');for(const s of [-1,1])window2(k,s*2.4,2.52,'#c9a24a');k.box(8.1,.16,.06,0,2.62,2.54,'#e6c25a');
  const slope=(z0,y0,z1,y1)=>{for(let n=0;n<18;n++){const a=-4.6+n*9.2/18,b=a+9.2/18,c=n%2?'#b9c3c4':'#8f9ca0';z1>z0?k.quad([a,y0,z0],[a,y1,z1],[b,y1,z1],[b,y0,z0],c):k.quad([b,y0,z0],[b,y1,z1],[a,y1,z1],[a,y0,z0],c);k.quad([a,y0-.03,z0],[b,y0-.03,z0],[b,y1-.03,z1],[a,y1-.03,z1],'#6f5f4a');}};slope(0,4.25,2.75,2.72);slope(0,4.25,-3,2.62);slope(2.7,2.74,3.75,2.42);k.rod([-4.6,4.27,0],[4.6,4.27,0],.09,'#7d8a8e',OWN,5);
  for(const s of [-1,1]){both(k,[s*4,2.68,-2.5],[s*4,2.68,2.5],[s*4,4.2,.02],[s*4,4.2,-.02],'#eef0ec',TOP);for(const x of [4.1,1.6])k.rod([s*x,.3,3.55],[s*x,2.5,3.55],.055,BAMBOO,OWN,5);}
 },
 stack(k){k.rod([0,0,0],[0,3.5,0],.05,BAMBOO,OWN,4);const r=[[0,1.25],[.5,1.45],[1.3,1.5],[2,1.2],[2.7,.6],[3.15,.08]];for(let q=1;q<r.length;q++)for(let n=0;n<11;n++){const a=n/11*Math.PI*2,b=(n+1)/11*Math.PI*2,p=(t,[y,R],j)=>[Math.cos(t)*R*(1+.05*Math.sin(t*3+j)),y,Math.sin(t)*R*(1+.05*Math.sin(t*3+j))];k.quad(p(b,r[q-1],q-1),p(a,r[q-1],q-1),p(a,r[q],q),p(b,r[q],q),(n+q)%3?'#f3e6c6':'#dcc89a',TOP);}},
 // A patch of standing crop, two and a half metres square.
 paddy(k){const r=seededRandom(91);for(let n=0;n<46;n++){const x=(r()-.5)*2.6,z=(r()-.5)*2.6,a=r()*6.28,h=.55+r()*.35,w=.075+r()*.04,lx=Math.cos(a)*.2,lz=Math.sin(a)*.2;both(k,[x-Math.sin(a)*w,0,z+Math.cos(a)*w],[x+Math.sin(a)*w,0,z-Math.cos(a)*w],[x+lx,h,z+lz],[x+lx,h,z+lz],['#ffffff','#d5e0c4','#eef4e2'][n%3],TOP);}},
 grain(k){const r=seededRandom(92);for(let n=0;n<40;n++){const x=(r()-.5)*2.6,z=(r()-.5)*2.6,a=r()*6.28,h=.5+r()*.24,w=.03,lx=Math.cos(a),lz=Math.sin(a);both(k,[x-lz*w,0,z+lx*w],[x+lz*w,0,z-lx*w],[x+lx*.1,h,z+lz*.1],[x+lx*.1,h,z+lz*.1],n%3?'#e0dcb0':'#c2cf9a',TOP);both(k,[x+lx*.08,h-.03,z+lz*.08],[x+lx*.2-lz*.035,h-.02,z+lz*.2+lx*.035],[x+lx*.34,h-.2,z+lz*.34],[x+lx*.18+lz*.035,h-.07,z+lz*.18-lx*.035],'#ffffff',TOP);}},
 mustard(k){const r=seededRandom(93);for(let n=0;n<26;n++){const x=(r()-.5)*2.6,z=(r()-.5)*2.6,h=.4+r()*.3;both(k,[x-.05,0,z],[x+.05,0,z],[x+.02,h,z+.02],[x-.02,h,z+.02],'#5f8a3a');k.ball(x,h,z,.13,.1,.13,'#ffffff',TOP,0);}},
 // Market stalls: bamboo, sacking and what is for sale.
 stall(k){for(const s of [-1,1])for(const [z,h]of [[-1,2.5],[1.1,2.15]])k.rod([s*1.6,0,z],[s*1.6,h,z],.05,BAMBOO,OWN,5);for(let n=0;n<6;n++){const a=-1.85+n*.617,b=a+.617,sag=t=>-.14*Math.sin(Math.PI*(t+1.85)/3.7),c=n%2?'#efe6d0':'#ffffff';both(k,[a,2.12+sag(a),1.4],[b,2.12+sag(b),1.4],[b,2.56+sag(b),-1.2],[a,2.56+sag(a),-1.2],c,TOP);}k.box(3.3,.08,1.9,0,.44,.1,'#b0925a');for(const s of [-1,1])for(const z of [-.7,.9])k.box(.1,.44,.1,s*1.45,.22,z,'#8a6a42');},
 veg(k){const c=[['#c9402f','#d85a3a'],['#5f9a3f','#79b04a'],['#6a3f7a','#583468'],['#e0a62b','#eab84a'],['#8fb85a','#7aa548']];c.forEach((t,n)=>{const x=-1.25+n*.62;k.rod([x,.5,.1],[x,.62,.1],.24,'#b08a52',OWN,8,.3);for(let q=0;q<7;q++){const a=q*.9;k.ball(x+Math.cos(a)*(q?.15:0),.68+(q?0:.12),.1+Math.sin(a)*(q?.15:0),.1,.1,.1,t[q%2],OWN,0);}k.rod([x,.5,-.55],[x,.58,-.55],.22,'#a07c48',OWN,7,.26);k.ball(x,.62,-.55,.2,.12,.2,c[(n+2)%5][0],OWN,0);});},
 fish(k){for(const x of [-1,0,1]){k.rod([x,.48,.1],[x,.56,.1],.44,'#8d979a',OWN,10,.48);for(let q=0;q<6;q++){const a=q*1.05;k.ball(x+Math.cos(a)*.2,.6+(q%2)*.05,.1+Math.sin(a)*.2,.2,.05,.07,q%2?'#c9d2d4':'#9fb0b4',OWN,0);}}k.box(.5,.3,.4,1.2,.62,-.6,'#7a5a3a');},
 pots(k){const r=seededRandom(7);for(let n=0;n<11;n++){const x=-1.7+(n%6)*.66,z=n<6?.4:-.4,s=.2+r()*.13;k.ball(x,s,z,s,s*.95,s,n%3?'#a8593a':'#8f4a32',OWN,1);k.rod([x,s*1.8,z],[x,s*2.15,z],s*.5,'#7d3f2a',OWN,7,s*.62);}},
 coop(k){k.ball(0,.02,0,.62,.62,.62,'#b0925a',OWN,1);for(let n=0;n<4;n++)k.ball(1+Math.cos(n*1.6)*.3,.16,Math.sin(n*1.6)*.3,.15,.12,.2,n%2?'#8a3b22':'#efe6d8',OWN,0);},
 sacks(k){for(let n=0;n<7;n++)k.ball(-.9+(n%4)*.6,.28+(n>3?.42:0),n>3?.05:0,.34,.3,.42,n%2?'#cdb98a':'#b8a272',OWN,1);k.box(.5,.05,.5,1.5,.7,0,'#8a6240');k.rod([1.5,0,0],[1.5,.7,0],.04,'#6d5337',OWN,4);},
};
const GROWN=new Set(['paddy','grain','mustard']),made=new Map();
export function villageShape(kind){if(!made.has(kind)){const k=new Rough();SHAPES[kind](k);made.set(kind,k.done());}return made.get(kind);}
export const CROPS={rice:['paddy',['#6fb04a','#7cbc52','#63a344']],gold:['grain',['#d9b24a','#e2c062']],mustard:['mustard',['#f2d62f','#e9c91f']]};
/** Everything that stands in the village, sorted into squares of sixty metres. */
export function villageCells(){
 const cells=new Map(),cell=(x,z)=>{const i=Math.floor(x/CELL),j=Math.floor(z/CELL),key=i+':'+j;if(!cells.has(key))cells.set(key,{cx:(i+.5)*CELL,cz:(j+.5)*CELL,trees:[],pieces:[],things:[]});return cells.get(key);},add=(kind,x,z,o={})=>cell(x,z).things.push({kind,x,y:0,z,w:1,h:1,d:1,ry:0,c:'#ffffff',...o});
 LAND.trees.forEach((t,n)=>{const hill=t.z>215,kind=t.palm?'palm':hill?(n%4?'mango':'banyan'):n%9===0?'krishna':n%7===0?'banana':n%23===1?'banyan':n%6===2?'kadam':'mango';cell(t.x,t.z).trees.push(plant(kind,t.x,t.z,kind==='banyan'?.62*t.s:kind==='palm'?t.s*.92:t.s,groundHeight(t.x,t.z)));});
 LAND.houses.forEach((h,n)=>{const s=Math.sin(h.yaw),c=Math.cos(h.yaw),at=(lx,lz)=>[h.x+lx*c+lz*s,h.z-lx*s+lz*c],mud=n%5<3;add(mud?'mud':'tin',h.x,h.z,{w:h.w/8,d:h.d/5,ry:h.yaw,c:mud?['#d9b566','#c9a458','#b99a5e'][h.tint%3]:['#7fa3b3','#9c7a5e','#8fae8f','#b8784f','#c9c2ae'][h.tint]});
  const [x,z]=at(h.tint%2?3.4:-3.4,-6.4);add('stack',x,z,{ry:n,c:'#d8b45c'});const [bx,bz]=at(h.tint%2?-4.6:4.6,-4.6);cell(bx,bz).trees.push(plant('banana',bx,bz,1.15,0));
  if(n%2){const e=h.tint%2?-1:1,L=[at(e*5.6,-2),at(e*5.6,2)],P=cell(h.x,h.z).pieces;for(const [px,pz]of L)add('post',px,pz);washing((kind,w,hh,d,lx,y,lz,col)=>{const [px,pz]=at(e*5.6,lx);P.push({kind,w,h:hh,d,x:px,y,z:pz,ry:h.yaw+Math.PI/2,c:col});},-1.9,1.9,1.85,0,n*7,6);}});
 const r=seededRandom(64);LAND.fields.forEach(f=>{const crop=CROPS[f.kind];if(!crop)return;const [kind,tones]=crop,nx=11,nz=9;for(let a=0;a<nx;a++)for(let b=0;b<nz;b++)add(kind,f.x+((a+.5)/nx-.5)*(f.w-1),f.z+((b+.5)/nz-.5)*(f.d-1),{ry:Math.floor(r()*4)*Math.PI/2,h:.85+r()*.35,w:1.1,d:1.05,c:tones[Math.floor(r()*tones.length)]});});
 // Grass, wild flowers and bushes on open ground, reeds and lilies on the ponds, and a trodden path from every door to the road.
 const g=seededRandom(3131),free=(x,z,p)=>!pointBlocked(x,z,landObstacles(x,z),p)&&!LAND.fields.some(f=>Math.abs(f.x-x)<f.w/2+.5&&Math.abs(f.z-z)<f.d/2+.5)&&(Math.abs(x-LAND.haat.x)>14.5||Math.abs(z-LAND.haat.z)>10),grow=(kind,x,z,o)=>cell(x,z).pieces.push({kind,w:1,h:1,d:1,ry:g()*6.3,c:'#ffffff',x,y:groundHeight(x,z)-.01,z,...o});
 for(let n=0;n<9000;n++){const x=WEST.x0+8+g()*(BANK-WEST.x0-16),z=WEST.z0+8+g()*(WEST.z1-WEST.z0-16),k=g();if(!free(x,z,.5)||OUTROADS.some(r=>Math.abs(z-r.line[0].z)<900&&r.line.some(p=>Math.abs(p.x-x)<r.width/2+.6&&Math.abs(p.z-z)<r.width/2+3)))continue;const s=k<.8?1+g()*.8:.8+g()*.5;grow(k<.8?'grass':k<.93?'wildflower':'bush',x,z,{w:s,h:s*.95,d:s,c:k<.8?['#7fa84f','#8fb35a','#6f9a4c'][n%3]:k<.93?['#f2c63d','#ffffff','#d0568f','#8a6fd0'][n%4]:'#5f8a45'});}
 for(const f of LAND.fields)if(f.kind==='pond')pondPlants(f,g,(kind,x,z,o)=>grow(kind,x,z,{...o,y:.12}));
 for(const h of LAND.houses){let best=null;for(const r of OUTROADS.slice(0,4))for(const p of r.line){const d=Math.hypot(p.x-h.x,p.z-h.z);if(!best||d<best.d)best={d,p,r};}if(!best||best.d>30)continue;const s=Math.sin(h.yaw),c=Math.cos(h.yaw),a={x:h.x+s*(h.d/2+1),z:h.z+c*(h.d/2+1)},dx=best.p.x-a.x,dz=best.p.z-a.z,l=Math.hypot(dx,dz)-best.r.width/2;for(let q=0;q<l;q+=1.1){const u=q/Math.hypot(dx,dz),w=Math.sin(q*.7+h.x)*.25;grow('blot',a.x+dx*u+w,a.z+dz*u-w,{y:.045,w:1.9+Math.sin(q)*.3,d:2.1,c:'#b39468'});}}
 for(const s of LAND.haat.stalls){add('stall',s.x,s.z,{ry:s.yaw,c:s.c,kind:s.open?'mat':'stall'});add(s.goods,s.x,s.z,{ry:s.yaw});}
 return cells;
}
SHAPES.post=k=>{k.rod([0,0,0],[0,1.95,0],.05,BAMBOO,OWN,5);};SHAPES.mat=k=>{k.box(3.6,.05,2,0,.03,0,'#c9b078');for(let n=0;n<5;n++)k.box(.12,.01,2,-1.5+n*.75,.06,0,'#a88f58');};
/** The village's own drawing: whatever is near and ahead. */
export class Village{
 constructor(group,compact=false){
  this.cells=villageCells();const pick=kind=>b=>b.things.filter(t=>t.kind===kind),near=compact?62:105;this.banks=[...treeBanks(group,compact?58:105,520,!compact),...pieceBanks(group,compact?70:120,9000,false)];
  for(const kind of Object.keys(SHAPES)){let n=0;for(const b of this.cells.values())n+=b.things.filter(t=>t.kind===kind).length;if(n)this.banks.push(new BlockBank(group,villageShape(kind),GROWN.has(kind)?treeMaterial:solidPiece,n,pick(kind),{near:GROWN.has(kind)?near:kind==='mud'||kind==='tin'||kind==='stack'?340:190,shadow:!GROWN.has(kind)}));}
  this.birds=new Poultry(group,compact);
 }
 look(eye,force=false){if(!force&&!moved(this.from,eye))return;this.from=eye?{...eye}:null;const list=inFront(this.cells,eye).filter(q=>q.d<430||(eye?.h||0)>22);for(const b of this.banks)b.show(list);}
}
const birdMaterial=solidPiece,near=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
function henShape(k){k.ball(0,.21,-.01,.095,.1,.16,'#ffffff',TOP,1);k.ball(0,.3,-.17,.03,.11,.07,'#d8d0c4',TOP,1);k.rod([0,.24,.1],[0,.37,.17],.055,'#ffffff',TOP,6,.04);k.ball(0,.39,.18,.04,.045,.045,'#ffffff',TOP,1);k.box(.015,.06,.07,0,.45,.18,'#d3302a');k.box(.02,.05,.02,0,.34,.225,'#d3302a');k.rod([0,.39,.21],[0,.38,.265],.014,'#e0a02c',OWN,4,.002);for(const s of [-1,1]){k.ball(s*.08,.22,-.03,.03,.065,.11,'#c9beb0',TOP,0);k.rod([s*.045,.13,0],[s*.045,.01,.01],.01,'#d9a13a',OWN,3);k.box(.05,.01,.07,s*.045,.008,.03,'#d9a13a');}}
function duckShape(k){k.ball(0,.15,-.02,.11,.09,.2,'#ffffff',TOP,1);k.ball(0,.2,-.22,.04,.03,.06,'#ffffff',TOP,0);k.rod([0,.17,.12],[0,.36,.17],.04,'#ffffff',TOP,6,.032);k.ball(0,.38,.19,.045,.045,.055,'#dfe3da',TOP,1);k.box(.045,.018,.08,0,.365,.265,'#e8982a');for(const s of [-1,1])k.ball(s*.09,.17,-.05,.03,.055,.14,'#d6cdbd',TOP,0);}
/** Hens scratching round the houses and ducks in a row on the ponds. They always get out of the way. */
export class Poultry{
 constructor(group,compact=false,rng=seededRandom(808)){
  this.rng=rng;this.time=0;this.sounds=[];this.hens=[];this.ducks=[];this.pose=new THREE.Object3D();this.pose.rotation.order='YXZ';const make=(draw,n)=>{const k=new Rough();draw(k);const m=new THREE.InstancedMesh(k.done(),birdMaterial,n);m.castShadow=!compact;m.frustumCulled=false;m.count=0;group.add(m);return m;},c=new THREE.Color();
  const homes=[...LAND.houses.map(h=>({x:h.x+Math.sin(h.yaw)*(h.d/2+3.4),z:h.z+Math.cos(h.yaw)*(h.d/2+3.4)})),...LAND.haat.stalls.slice(0,2)];this.homes=homes;const nh=compact?14:30,nd=compact?8:18;
  this.hen=make(henShape,nh);this.duck=make(duckShape,nd);for(let n=0;n<nh;n++){this.hens.push({x:0,z:1e6,yaw:rng()*6,speed:0,mood:'peck',until:0,phase:rng()*6,size:n%5===4?.5:n%7===0?1.2:1});this.hen.setColorAt(n,c.set(['#8a3b22','#efe6d8','#c98a4a','#33302e'][n%4]));}for(let n=0;n<nd;n++){this.ducks.push({n,row:Math.floor(n/4)});this.duck.setColorAt(n,c.set(['#f1eee4','#8d7a5e','#e6e0d0','#6f5f4a'][n%4]));}this.ponds=LAND.fields.filter(f=>f.kind==='pond');
 }
 update(dt,p,active=true){
  this.time+=dt;this.sounds.length=0;if(!active){this.hen.count=this.duck.count=0;return;}
  const homes=this.homes.map(h=>({h,d:near(h,p)})).filter(q=>q.d<95).sort((a,b)=>a.d-b.d).slice(0,Math.ceil(this.hens.length/6)),fast=Math.abs(p.speed||0)>3;let n=0;
  this.hens.forEach((a,i)=>{const q=homes[Math.floor(i/6)%Math.max(1,homes.length)];if(!q)return;if(!a.home||near(a.home,p)>100){a.home=q.h;a.x=q.h.x+(this.rng()-.5)*5;a.z=q.h.z+(this.rng()-.5)*5;}
   const gap=near(a,p);if(gap<(fast?9:2.4)&&a.mood!=='run'){a.mood='run';a.until=this.time+.9+this.rng();a.yaw=Math.atan2(a.x-p.x,a.z-p.z)+(this.rng()-.5)*1.2;a.speed=fast?6:3.4;if(this.time>(this.fuss||0)){this.fuss=this.time+1.2;this.sounds.push('cluck');}}
   else if(this.time>a.until){const r=this.rng();a.mood=r<.55?'peck':'walk';a.speed=a.mood==='walk'?.45:0;a.until=this.time+1+this.rng()*3;a.yaw=near(a,a.home)>4?Math.atan2(a.home.x-a.x,a.home.z-a.z):a.yaw+(this.rng()-.5)*2.6;}
   a.x+=Math.sin(a.yaw)*a.speed*dt;a.z+=Math.cos(a.yaw)*a.speed*dt;const o=this.pose,peck=a.mood==='peck'?Math.max(0,Math.sin(this.time*5+a.phase))*.75:0;o.position.set(a.x,groundHeight(a.x,a.z)+.02+(a.mood==='run'?Math.abs(Math.sin(this.time*18+i))*.07:0),a.z);o.rotation.set(peck,a.yaw,a.speed?Math.sin(this.time*a.speed*9+i)*.12:0);o.scale.setScalar(a.size*1.15);o.updateMatrix();this.hen.setMatrixAt(n++,o.matrix);});
  this.hen.count=n;this.hen.instanceMatrix.needsUpdate=true;let m=0;const ponds=this.ponds.map(h=>({h,d:near(h,p)})).filter(q=>q.d<110).sort((a,b)=>a.d-b.d);
  for(const a of this.ducks){const q=ponds[a.row];if(!q)continue;const t=this.time*.09+a.row*2-(a.n%4)*.075,at=u=>[q.h.x+Math.cos(u)*9.5,q.h.z+Math.sin(u*2)*4.6],[x,z]=at(t),[x2,z2]=at(t+.02),o=this.pose;o.position.set(x,.09+Math.sin(this.time*2+a.n)*.015,z);o.rotation.set(0,Math.atan2(x2-x,z2-z),0);o.scale.setScalar(1.25);o.updateMatrix();this.duck.setMatrixAt(m++,o.matrix);if(a.n%4===0&&q.d<30&&this.rng()<dt*.12)this.sounds.push('quack');}
  this.duck.count=m;this.duck.instanceMatrix.needsUpdate=true;
 }
}
