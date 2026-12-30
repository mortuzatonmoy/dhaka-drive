// Life beyond the city: cycle-vans, tractors, bicycles and walkers on the village roads, and people at the beach.
import * as THREE from '../../../dist/vendor/three.module.js';
import {MOVES,reel,reelStep,reelPose,guardPose,blowPose,calmPose,easeOff} from './brawl.js?v=dhaka-22';
import {seededRandom,clamp} from './city-layout.js?v=dhaka-22';
import {OUTROADS,BANK,BEACH,SHORE,LAND,groundHeight,sideOf} from './outlands.js?v=dhaka-22';
import {falling,lay,upright} from './fall.js?v=dhaka-22';
import {thrown} from './crash.js?v=dhaka-22';
import {toss,stepToss,tossPose} from './physics.js?v=dhaka-22';
import {pace,stride,stand,halt,cloak} from './human.js?v=dhaka-22';
import {Batches,inView,isFar} from './batch.js?v=dhaka-22';
import {personModel,bicycleModel,motoModel,vanModel,tractorModel,beachModel,box,bake} from './models.js?v=dhaka-22';
const SPEC={van:{speed:2.6,half:1.7,hx:.8,as:'rickshaw'},tractor:{speed:3.4,half:3,hx:1.1,as:'cng',heavy:true},bike:{speed:3.4,half:1.1,hx:.4,as:'bike'},moto:{speed:8.5,half:1.1,hx:.45,as:'moto'},person:{speed:1.25,half:.32,hx:.3,as:'person'}};
const ROADS=[0,1,2,3,6,7],NAMES={van:'ভ্যানচালক',tractor:'ট্রাক্টরচালক',bike:'সাইকেল আরোহী',moto:'বাইকার',person:'গ্রামের মানুষ'};
const LINES={van:['আস্তে ভাই! ভ্যানে মানুষ আছে!'],tractor:['ট্রাক্টরের সাথে লাগতে আসো?'],bike:['আরে! আমার সাইকেল!'],moto:['ও ভাই, গ্রামে এত জোরে চালায়?'],person:['বাবাগো! দেখে চালাও!']};
/** Arc lengths along each road once, for even movement. */
const LINE=OUTROADS.map(r=>{const at=[0];for(let k=1;k<r.line.length;k++)at.push(at[k-1]+Math.hypot(r.line[k].x-r.line[k-1].x,r.line[k].z-r.line[k-1].z));return {at,length:at.at(-1)};});
export function pointOn(road,s){const {at,length}=LINE[road],l=OUTROADS[road].line;s=clamp(s,0,length-.01);let a=0,b=at.length-1;while(a<b){const m=(a+b+1)>>1;if(at[m]<=s)a=m;else b=m-1;}a=Math.min(a,l.length-2);const u=(s-at[a])/((at[a+1]-at[a])||1),p=l[a],q=l[a+1];return {x:p.x+(q.x-p.x)*u,z:p.z+(q.z-p.z)*u,yaw:Math.atan2(q.x-p.x,q.z-p.z)};}
const HAILS=['আসসালামু আলাইকুম! ঘুরতে আসছেন?','ভাই, আমাদের একটা ছবি তুলে দিবেন?','পানিটা আজকে দারুণ! নামেন না কেন?','এই, চলেন বল খেলি! একজন কম পড়ছে।','ডাবের দোকানটা কোন দিকে, বলতে পারেন?','সূর্যাস্ত দেখবেন? এইদিক থেকে সবচেয়ে সুন্দর লাগে।'];
export class OutLife{
 constructor(scene,compact=false,rng=seededRandom(771)){
  this.lite=compact;
  this.rng=rng;this.time=0;this.sounds=[];this.list=[];this.active=false;const counts=compact?{van:3,tractor:2,bike:3,moto:1,person:7}:{van:5,tractor:3,bike:5,moto:2,person:13},shirts=['#bd684f','#5d8e9b','#d0be81','#98749e','#579782'];
  for(const [kind,count]of Object.entries(counts))for(let n=0;n<count;n++){const m=kind==='van'?vanModel(n):kind==='tractor'?tractorModel(['#c9402f','#2f6f92','#d08a2f'][n%3]):kind==='bike'?bicycleModel(shirts[n%5]):kind==='moto'?motoModel(['#24527a','#b5342f'][n%2]):cloak(personModel(shirts[n%5]),n);this.add(scene,kind,m);}
  // Seaside walkers go up and down the sand.
  const walkers=compact?8:16;for(let n=0;n<walkers;n++){const m=beachModel(n),a=this.add(scene,'person',m);a.beach=true;a.name='সৈকতের পর্যটক';a.lane=-533-rng()*32;a.home=BEACH.x0+40+rng()*(BEACH.x1-BEACH.x0-80);a.s=rng()*60;a.dir=rng()<.5?1:-1;}
  this.settle(scene,compact,rng);
  // The weekly market: sellers behind their goods, and people who go from stall to stall.
  const H=LAND.haat,looks=['#bd684f','#5d8e9b','#d9cfa8','#98749e','#579782','#c98a4a','#7f8fae'];H.stalls.forEach((s,n)=>{if(compact&&n%2)return;const m=personModel(looks[n%7],false,n%3===2?{look:1,outfit:'saree'}:{look:n%2?2:0,outfit:'lungi',...(n%2?{wrap:'#c9473a'}:{})}),a=this.add(scene,'person',m);a.haat={post:true,x:s.x-Math.sin(s.yaw)*(s.open?1:1.55),z:s.z-Math.cos(s.yaw)*(s.open?1:1.55),yaw:s.yaw};a.name='হাটের দোকানি';});
  for(let n=0;n<(compact?6:15);n++){const m=personModel(looks[(n*3+2)%7]),a=this.add(scene,'person',m);a.haat={post:false};if(n%2)cloak(m,n);a.name='হাটের ক্রেতা';}
  this.batches=new Batches(scene,this.list,a=>a.m.group);
 }
 /** Those who stay where they are: lying on towels, sitting in chairs, throwing a ball, standing in the shallows. */
 settle(scene,compact,rng){
  const add=(n,rest)=>{const a=this.add(scene,'person',beachModel(n));a.name='সৈকতের পর্যটক';a.rest=rest;a.x=rest.x;a.z=rest.z;return a;};this.hails=[];this.visitAt=6;
  LAND.beach.umbrellas.forEach((u,n)=>{if(compact&&n%2)return;const k=n%4;if(k<2)add(n*5+(k?3:0),{kind:'lie',x:u.x+.72,z:u.z+.02,yaw:0,way:k});else if(k===2)add(n+3,{kind:'sit',x:u.x-.9,z:u.z+.02,yaw:Math.PI});else{add(n+2,{kind:'sit',x:u.x-.9,z:u.z+.02,yaw:Math.PI});if(!compact)add(n+6,{kind:'lie',x:u.x+.72,z:u.z+.02,yaw:0,way:n%8<4?0:1});}});
  for(let n=0;n<(compact?5:10);n++)add(n*3+2,{kind:'wade',x:BEACH.x0+60+n*46+rng()*18,z:SHORE-3-rng()*7,yaw:rng()*6});
  this.players=[0,1].flatMap(g=>{const x=BANK-(g?330:150)-rng()*20,z=-548;return [0,1].map(q=>add(g*2+q*3+(q?2:3),{kind:'ball',x:x+(q?4.2:-4.2),z:z+(q?1:-1),yaw:q?-Math.PI/2:Math.PI/2,g,q}));});
  this.balls=[0,1].map(()=>{const m=new THREE.Mesh(new THREE.SphereGeometry(.15,18,12),new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.35,vertexColors:true})),g=m.geometry,p=g.attributes.position,c=[],t=new THREE.Color();for(let i=0;i<p.count;i++){t.set(['#d6432f','#fff6e2','#2f9fb3','#fff6e2','#f4c64e','#fff6e2'][Math.floor((Math.atan2(p.getZ(i),p.getX(i))/Math.PI/2+.5)*5.99)]);c.push(t.r,t.g,t.b);}g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));m.castShadow=true;m.visible=false;scene.add(m);return m;});
 }
 /** Hold a pose; anyone frightened gets up and joins the walkers. */
 repose(a,p){
  const r=a.rest,d=Math.hypot(a.x-p.x,a.z-p.z),g=a.m.group,m=a.m;g.visible=d<170;if(!g.visible)return;
  if(this.time<a.flee){a.rest=null;a.beach=true;a.home=a.x;a.lane=Math.max(a.z,SHORE+6);a.s=0;a.dir=a.x>p.x?1:-1;upright(m);stand(m);return;}
  const t=this.time+a.phase,y=groundHeight(a.x,a.z);stand(m);a.speed=0;a.yaw=r.yaw;
  if(r.kind==='lie'){const face=r.way;g.position.set(a.x,y+.155,a.z+(face?-.82:.82));g.rotation.set(face?Math.PI/2:-Math.PI/2,0,0);const b=Math.sin(t*1.4)*.012;m.body.rotation.x=0;if(face){m.arms[0].rotation.set(-3.02,0,-.75);m.arms[1].rotation.set(-3.02,0,.75);m.elbows[0].rotation.set(0,0,-1.9);m.elbows[1].rotation.set(0,0,1.9);m.knees[0].rotation.x=.9+.5*Math.sin(t*.8);m.legs[0].rotation.x=0;m.face.rotation.set(-.3,.9*Math.sign(Math.sin(a.phase*9)||1),0);}else{m.arms[0].rotation.set(-.12,0,-.32);m.arms[1].rotation.set(-2.75,0,.5);m.elbows[1].rotation.set(-.9,0,-.7);m.elbows[0].rotation.x=-.25;m.legs[0].rotation.x=-.72;m.knees[0].rotation.x=1.25;m.legs[1].rotation.set(.02,0,.08);m.face.rotation.set(.1+b,.35*Math.sin(t*.12),0);}}
  else if(r.kind==='sit'){g.position.set(a.x,y-.42,a.z+.08);g.rotation.set(0,r.yaw,0);m.body.rotation.x=-.2;m.legs.forEach((l,i)=>{l.rotation.set(-1.28,0,(i?1:-1)*.06);});m.knees[0].rotation.x=.72;m.knees[1].rotation.x=.95;m.arms.forEach((l,i)=>l.rotation.set(-.62,0,(i?1:-1)*.2));m.elbows.forEach(e=>e.rotation.x=-.85);m.face.rotation.set(.16,.5*Math.sin(t*.22),0);}
  else if(r.kind==='wade'){g.position.set(a.x+Math.sin(t*.2)*.5,Math.max(-.62,y)+Math.max(0,Math.sin(t*1.1))*.05,a.z);g.rotation.set(0,r.yaw+Math.sin(t*.17)*.8,0);const s=Math.sin(t*.4)>0;m.arms.forEach((l,i)=>{l.rotation.x=s?-.9+Math.sin(t*3+i*3)*.5:-.35;l.rotation.z=(i?1:-1)*.35;m.elbows[i].rotation.x=-.4;});m.legs.forEach((l,i)=>l.rotation.x=Math.sin(t*1.1+i*3.14)*.18);}
  else{const u=(this.time*.62+r.g*.5)%2,away=r.q?2-u:u,mine=Math.max(0,1-Math.min(away,2-away)*3.2);g.position.set(a.x,y+.03+mine*.12,a.z);g.rotation.set(0,r.yaw,0);m.arms.forEach((l,i)=>{l.rotation.x=-.7-1.9*mine;m.elbows[i].rotation.x=-1-.1*mine;});m.legs.forEach((l,i)=>l.rotation.x=(i?.18:-.22)*(1-mine));m.knees.forEach(k=>k.rotation.x=.3*(1-mine));}
 }
 /** Two or three of the walkers come over for a friendly word with someone on foot. */
 welcome(a,dt,p){
  const v=a.visit,turn=(p.yaw||0)+[0,.95,-.95][v.slot],tx=p.x+Math.sin(turn)*2.1,tz=p.z+Math.cos(turn)*2.1,dx=tx-a.x,dz=tz-a.z,d=Math.hypot(dx,dz),off=Math.hypot(a.x-p.x,a.z-p.z);
  if(this.time>v.until||off>34||!p.onFoot||p.threat||this.time<a.flee){a.visit=null;a.home=a.x;a.lane=a.z;a.s=0;a.dir=a.x>p.x?1:-1;return;}
  if(d>(v.here?1.5:.3)){v.here=false;a.speed=Math.min(3.4,Math.max(1.2,d*.9));a.yaw=Math.atan2(dx,dz);a.x+=dx/d*Math.min(d,a.speed*dt);a.z+=dz/d*Math.min(d,a.speed*dt);this.draw(a,dt);return;}
  if(!v.here){v.here=true;v.at=this.time;if(!v.said){v.said=true;this.hails.push({actor:a,name:a.name,line:HAILS[Math.floor(this.rng()*HAILS.length)]});}}
  a.speed=0;a.yaw=Math.atan2(p.x-a.x,p.z-a.z);this.draw(a,dt);const t=this.time-v.at,k=Math.min(1,t*4)*Math.max(0,Math.min(1,(2.4-t)*3));if(k>0){a.m.arms[1].rotation.set(-2.65*k,0,.35*k);a.m.elbows[1].rotation.set(-.35*k,0,.4*Math.sin(t*11)*k);}else{const q=Math.sin(this.time*1.6+a.phase);a.m.arms[1].rotation.set(0,0,.09);a.m.elbows[1].rotation.set(-.14,0,0);a.m.arms[0].rotation.x=-.35-.12*q;a.m.elbows[0].rotation.x=-.75-.2*q;}
 }
 invite(p){
  if(!p.onFoot||p.threat||p.z>-478||this.time<this.visitAt)return;const free=this.list.filter(a=>a.beach&&!a.visit&&!a.crash&&!a.dead&&!a.reel&&this.time>a.flee&&a.m.group.visible&&(a.greeted??-99)<this.time-70).map(a=>[Math.hypot(a.x-p.x,a.z-p.z),a]).filter(q=>q[0]<60).sort((m,n)=>m[0]-n[0]).slice(0,2+Math.floor(this.rng()*2));if(free.length<2){this.visitAt=this.time+3;return;}
  free.forEach(([,a],slot)=>{a.visit={slot,until:this.time+17+this.rng()*8};a.greeted=this.time;});this.visitAt=this.time+48+this.rng()*25;
 }
 add(scene,kind,m){m.group.visible=false;m.group.rotation.order='YXZ';const a={wild:true,kind:SPEC[kind].as,is:kind,m,spec:SPEC[kind],hp:3,x:0,z:0,yaw:0,speed:0,placed:false,phase:this.rng()*6,wait:0,flee:0};a.pose=a;a.name=NAMES[kind];this.list.push(a);return a;}
 place(a,p){
  for(let n=0;n<12;n++){const road=ROADS[Math.floor(this.rng()*ROADS.length)],s=this.rng()*LINE[road].length,q=pointOn(road,s),d=Math.hypot(q.x-p.x,q.z-p.z);if(q.x>BANK+4||d>150||d<(a.placed===null?12:70))continue;if(this.list.some(o=>o!==a&&o.placed&&!o.beach&&Math.hypot(o.x-q.x,o.z-q.z)<7))continue;Object.assign(a,{road,s,dir:this.rng()<.5?1:-1,placed:true,crash:null,flee:0,hp:3,shift:0});return;}a.placed=a.placed===true?false:a.placed;
 }
 obstacles(){const out=[];for(const a of this.list){if(!a.m.group.visible||a.crash)continue;const t=Math.abs(Math.sin(a.yaw)),c=Math.abs(Math.cos(a.yaw)),{hx,half}=a.spec;out.push({x:a.x,z:a.z,hx:c*hx+t*half,hz:t*hx+c*half,kind:a.kind,actor:a,velocity:{x:Math.sin(a.yaw)*a.speed,z:Math.cos(a.yaw)*a.speed},h:2.2});}return out;}
 /** Something drove into one of them. Everybody gets up again. */
 impact(k){const a=k.obstacle.actor;if(a.crash||a.child)return null;const heavy=a.spec.heavy,dv=k.impulse/(k.mass||200),t=thrown(a.is==='person'?'person':'bike',dv),v=heavy?Math.min(5,dv*.5):t.out;if(v<1.2)return {actor:a,kind:a.kind,fallen:false,broken:false};const fall=k.fallen||v>3.5&&!heavy;a.crash={air:toss(heavy?.8:t.up,fall?t.turn*(this.rng()<.5?-1:1):0),vx:-k.normal.x*v,vz:-k.normal.z*v,fall};return {actor:a,kind:a.kind,fallen:fall,broken:false};}
 /** A bullet: they fall and stay down for a while. */
 kill(a,yaw,power=3){if(a.child||a.dead||a.is!=='person')return null;a.reel=a.chat=null;const v=.8+power*.5;a.crash={air:toss(1.1,Math.PI/2*(this.rng()<.5?-1:1)),vx:Math.sin(yaw)*v,vz:Math.cos(yaw)*v,fall:true,shot:true};a.dead=this.time||.01;a.speaking=0;for(const o of this.list)if(o!==a&&Math.hypot(o.x-a.x,o.z-a.z)<30)o.flee=this.time+5;return {actor:a,down:true};}
 strike(a,yaw,power=1,move=null){if(a.crash||a.child)return null;if(a.is==='tractor'||a.is==='van'){a.flee=this.time+5;return {actor:a,vehicle:true,down:false};}a.hp-=power;if(a.hp<=0){a.crash={air:toss(1.6+power*.5,Math.PI/2),vx:Math.sin(yaw)*(2+power),vz:Math.cos(yaw)*(2+power),fall:true};a.hp=3;return {actor:a,down:true};}a.flee=this.time+4;if(move&&a.is==='person')a.reel=reel(yaw,MOVES[move],this.time);return {actor:a,down:false};}
 punch(x,z,yaw,{reach=1.9,power=1,move=null}={}){let hit=null,best=reach;for(const a of this.list){if(!a.m.group.visible||a.crash||a.child||a.spec.heavy)continue;const dx=a.x-x,dz=a.z-z,d=Math.hypot(dx,dz);if(d<best+a.spec.half*.5&&(d<.7||(dx*Math.sin(yaw)+dz*Math.cos(yaw))/d>.45)){best=d;hit=a;}}return hit?this.strike(hit,yaw,power,move):null;}
 react(a){const l=LINES[a.is];return l[Math.floor(this.rng()*l.length)];}
 update(dt,p,{walls=[],calm=1,car=null,eye=null}={}){this.eye=eye;
  this.time+=dt;this.sounds.length=0;const on=sideOf(p)==='west';if(!on){if(this.active){this.active=false;for(const a of this.list){a.m.group.visible=false;a.placed=false;if(a.dead){a.dead=0;a.crash=null;stand(a.m);}}for(const b of this.balls)b.visible=false;this.send();}return;}
  const fresh=!this.active;this.active=true;this.hails.length=0;this.invite(p);this.balls.forEach((b,g)=>{const [m,n]=this.players.slice(g*2,g*2+2),on=m.rest&&n.rest&&!m.crash&&!n.crash&&m.m.group.visible;b.visible=Boolean(on);if(!on)return;const u=(this.time*.62+g*.5)%2,k=u<1?u:2-u;b.position.set(m.x+(n.x-m.x)*(.08+.84*k),groundHeight(m.x,m.z)+2+Math.sin(k*Math.PI)*2.1,m.z+(n.z-m.z)*k);b.rotation.set(this.time*4,this.time,0);});
  for(const a of this.list){
   if(a.crash){this.fly(a,dt,walls);continue;}
   if(a.reel){const g=a.m.group;if(reelStep(a,a.reel,dt,this.time)){stand(a.m);reelPose(a.m,Math.min(1,(a.reel.until-this.time)/(a.reel.until-a.reel.from)),this.time);g.position.set(a.x,groundHeight(a.x,a.z)+.04,a.z);g.rotation.y=a.yaw=a.reel.yaw+Math.PI;}else{a.reel=null;easeOff(a.m);}continue;}
   if(a.haat){this.market(a,dt,p);continue;}
   if(a.rest){this.repose(a,p);continue;}if(a.visit){this.welcome(a,dt,p);continue;}
   if(a.beach){const d=Math.hypot(a.home-p.x,a.lane-p.z);a.m.group.visible=d<190;if(!a.m.group.visible)continue;a.s+=dt*a.dir*(this.time<a.flee?4:1);if(Math.abs(a.s)>45){a.s=Math.sign(a.s)*45;a.dir*=-1;}a.x=clamp(a.home+a.s,BEACH.x0+4,BEACH.x1-4);{const z=a.lane+Math.sin(a.s*.12+a.phase)*4;a.z+=(z-a.z)*(Math.abs(z-a.z)>9?1:Math.min(1,dt*.8));}a.yaw=a.dir>0?Math.PI/2:-Math.PI/2;a.speed=1;this.draw(a,dt);continue;}
   if(!a.placed||Math.hypot(a.x-p.x,a.z-p.z)>175){if(fresh)a.placed=null;this.place(a,p);if(a.placed!==true){a.placed=false;a.m.group.visible=false;continue;}}
   const width=OUTROADS[a.road].width,lane=a.is==='person'?width/2+.7:Math.max(1.2,width/2-1.7),q=pointOn(a.road,a.s),side=a.dir;
   // Keep left, as everyone here does; step aside for a fast car.
   const yaw=q.yaw+(a.dir>0?0:Math.PI),x=q.x+Math.cos(q.yaw)*side*(lane+(a.shift||0)),z=q.z-Math.sin(q.yaw)*side*(lane+(a.shift||0));
   const sx=Math.sin(yaw),cz=Math.cos(yaw);let gap=99;for(const o of [p,car,...this.list]){if(!o||o===a||o.crash||o.placed===false&&o.wild||o===car&&car===p)continue;if(o.wild&&!o.m.group.visible)continue;const dx=o.x-x,dz=o.z-z,along=dx*sx+dz*cz,across=Math.abs(dx*cz-dz*sx);if(along>0&&across<a.spec.hx+(o.hx||.5)+.35)gap=Math.min(gap,along-a.spec.half-(o.hz||o.spec?.half||.4));}
   const run=this.time<a.flee?2.4:1,want=gap<1?0:gap<5?a.spec.speed*.45:a.spec.speed*run*calm;a.speed+=clamp(want-a.speed,-9*dt,3*dt);if(want===0&&a.speed<.1){a.wait+=dt;if(a.wait>2.5&&a.is!=='person'){a.wait=-4-this.rng()*5;this.sounds.push(a.is==='bike'||a.is==='van'?'bell':'honk');}if(a.wait>1.6&&a.is==='person')a.dir*=-1,a.wait=0;}else a.wait=Math.min(0,a.wait);
   const near=car&&Math.abs(car.speed)>6&&Math.hypot(car.x-x,car.z-z)<16;a.shift=(a.shift||0)+clamp((near?1.3:0)-(a.shift||0),-dt,dt*2.2);
   a.s+=a.dir*a.speed*dt;if(a.s<=2&&a.dir<0||a.s>=LINE[a.road].length-2&&a.dir>0)a.dir*=-1;if(x>BANK-3&&a.dir<0&&a.road===0)a.dir=1;
   a.x=x;a.z=z;a.yaw=yaw;a.m.group.visible=true;this.draw(a,dt);
  }
  this.send();
 }
 /** One person at the market. */
 market(a,dt,p){
  const H=LAND.haat,q=a.haat,shown=Math.hypot(H.x-p.x,H.z-p.z)<150;a.m.group.visible=shown;if(!shown){a.placed=false;return;}
  const front=s=>({x:s.x+Math.sin(s.yaw)*(s.open?1.5:1.9)+(this.rng()-.5)*2.2,z:s.z+Math.cos(s.yaw)*(s.open?1.5:1.9),yaw:s.yaw+Math.PI}),pick=()=>{let at;for(let n=0;n<8;n++){at=front(H.stalls[Math.floor(this.rng()*H.stalls.length)]);if(!this.list.some(o=>o!==a&&o.haat&&Math.hypot((o.haat.to||o).x-at.x,(o.haat.to||o).z-at.z)<.85))break;}return at;};
  if(!a.placed){a.placed=true;const at=q.post?q:pick();a.x=at.x;a.z=at.z;a.yaw=at.yaw;a.speed=0;q.to=null;q.until=this.time+this.rng()*8;}
  if(this.time<a.flee){const dx=a.x-p.x,dz=a.z-p.z;a.yaw=Math.atan2(dx,dz);a.speed=Math.hypot(a.x-H.x,a.z-H.z)<34?3.6:0;q.to=q.post?q:pick();}
  else if(q.to){const dx=q.to.x-a.x,dz=q.to.z-a.z,d=Math.hypot(dx,dz);if(d<.25){a.x=q.to.x;a.z=q.to.z;a.yaw=q.to.yaw;a.speed=0;q.to=null;q.until=this.time+4+this.rng()*8;}else{
    // Walk along the open middle, then turn in to the stall.
    const mid=Math.abs(dx)>1.5&&Math.abs(a.z-H.z)>.4+a.phase*.22,tx=mid?0:dx,tz=mid?H.z-a.z:Math.abs(dx)>1.5?0:dz;a.yaw=Math.atan2(tx,tz);a.speed=1.15;}}
  else{a.speed=0;if(!q.post&&this.time>q.until)q.to=pick();}
  a.x+=Math.sin(a.yaw)*a.speed*dt;a.z+=Math.cos(a.yaw)*a.speed*dt;this.draw(a,dt);
  if(!a.speed){const t=this.time*2.2+a.phase;if(q.post){a.m.arms[0].rotation.x=-.7+Math.sin(t)*.35;a.m.elbows[0].rotation.x=-.9;}else if(Math.sin(t*.23)>.2){a.m.arms[1].rotation.x=-1+Math.sin(t*1.3)*.2;a.m.elbows[1].rotation.x=-.4;}}
 }
 send(){for(const a of this.list){a.seen=a.m.group.visible&&inView(a,this.eye,170);if(a.seen)a.m.group.updateMatrixWorld(true);}this.batches.draw(a=>a.seen,a=>isFar(a,this.eye,(this.lite?1:2)*(a.is==='person'?22:32)),this.time);}
 draw(a,dt){const g=a.m.group,y=groundHeight(a.x,a.z)+.04,ahead=groundHeight(a.x+Math.sin(a.yaw)*1.4,a.z+Math.cos(a.yaw)*1.4);let d=Math.atan2(Math.sin(a.yaw-g.rotation.y),Math.cos(a.yaw-g.rotation.y));g.position.set(a.x,Math.max(y,a.beach?-.45:y),a.z);g.rotation.set(a.is==='person'?0:-Math.atan((ahead-y+.04)/1.4),Math.abs(d)>2?a.yaw:g.rotation.y+d*Math.min(1,dt*7),0);a.phase+=a.is==='person'?pace(a.speed,a.child?.68:1)*dt:a.speed*dt*3.3;if(a.is==='person'){const run=this.time<a.flee;a.speed>.1?stride(a.m,a.phase,run?.75:.46):halt(a.m,dt);if(run)a.m.arms.forEach(l=>l.rotation.x=-2.6);}else for(const w of a.m.wheels)w.rotation.x+=a.speed*dt/.42;}
 fly(a,dt,walls){const c=a.crash;stepToss(c.air,dt);const x=a.x+c.vx*dt,z=a.z+c.vz*dt;if(!walls.some(o=>Math.abs(x-o.x)<o.hx+.5&&Math.abs(z-o.z)<o.hz+.5)&&x<BANK-1){a.x=x;a.z=z;}else{c.vx*=-.3;c.vz*=-.3;}const going=Math.hypot(c.vx,c.vz),k=c.air.landed&&going?Math.max(0,1-6.8*dt/going):1;c.vx*=k;c.vz*=k;const body=c.fall&&a.is==='person',p=tossPose(c.air,body?0:1.1),f=body?c.tumble??=falling({yaw:a.yaw,vx:c.vx,vz:c.vz,shot:Boolean(c.shot),rng:this.rng}):null,rise=f&&!a.dead?(c.air.age-c.air.time-2.4)/.8:0;if(!f)a.m.group.rotation.set(0,a.yaw,p.roll);a.m.group.position.set(a.x,groundHeight(a.x,a.z)+p.y*(c.shot?.2:1)+.04+(f?lay(a.m,f,c.air.age,{yaw:a.yaw,air:c.air,rise}):0),a.z);if(a.dead){if(this.time-a.dead<70)return;a.dead=0;a.hp=3;upright(a.m);stand(a.m);}if(c.air.age>c.air.time+(c.fall?3.2:.8)){a.crash=null;if(f){upright(a.m);stand(a.m);}a.flee=this.time+4;a.speed=0;if(a.haat){a.flee=this.time+3;}else if(!a.beach){a.placed=Math.hypot(a.x-pointOn(a.road,a.s).x,a.z-pointOn(a.road,a.s).z)<12;}else a.home=clamp(a.x-a.s,BEACH.x0+50,BEACH.x1-50);}}
}
