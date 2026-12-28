// Life beyond the city: cycle-vans, tractors, bicycles and walkers on the village roads, and people at the beach.
import {seededRandom,clamp} from './city-layout.js?v=dhaka-13';
import {OUTROADS,BANK,BEACH,SHORE,LAND,groundHeight,sideOf} from './outlands.js?v=dhaka-13';
import {thrown} from './crash.js?v=dhaka-13';
import {toss,stepToss,tossPose} from './physics.js?v=dhaka-13';
import {pace,stride,stand} from './human.js?v=dhaka-13';
import {Batches,inView} from './batch.js?v=dhaka-13';
import {personModel,bicycleModel,motoModel,vanModel,tractorModel,beachModel,box,bake} from './models.js?v=dhaka-13';
const SPEC={van:{speed:2.6,half:1.7,hx:.8,as:'rickshaw'},tractor:{speed:3.4,half:3,hx:1.1,as:'cng',heavy:true},bike:{speed:3.4,half:1.1,hx:.4,as:'bike'},moto:{speed:8.5,half:1.1,hx:.45,as:'moto'},person:{speed:1.25,half:.32,hx:.3,as:'person'}};
const ROADS=[0,1,2,3,6,7],NAMES={van:'ভ্যানচালক',tractor:'ট্রাক্টরচালক',bike:'সাইকেল আরোহী',moto:'বাইকার',person:'গ্রামের মানুষ'};
const LINES={van:['আস্তে ভাই! ভ্যানে মানুষ আছে!'],tractor:['ট্রাক্টরের সাথে লাগতে আসো?'],bike:['আরে! আমার সাইকেল!'],moto:['ও ভাই, গ্রামে এত জোরে চালায়?'],person:['বাবাগো! দেখে চালাও!']};
/** Arc lengths along each road once, for even movement. */
const LINE=OUTROADS.map(r=>{const at=[0];for(let k=1;k<r.line.length;k++)at.push(at[k-1]+Math.hypot(r.line[k].x-r.line[k-1].x,r.line[k].z-r.line[k-1].z));return {at,length:at.at(-1)};});
export function pointOn(road,s){const {at,length}=LINE[road],l=OUTROADS[road].line;s=clamp(s,0,length-.01);let a=0,b=at.length-1;while(a<b){const m=(a+b+1)>>1;if(at[m]<=s)a=m;else b=m-1;}a=Math.min(a,l.length-2);const u=(s-at[a])/((at[a+1]-at[a])||1),p=l[a],q=l[a+1];return {x:p.x+(q.x-p.x)*u,z:p.z+(q.z-p.z)*u,yaw:Math.atan2(q.x-p.x,q.z-p.z)};}
export class OutLife{
 constructor(scene,compact=false,rng=seededRandom(771)){
  this.rng=rng;this.time=0;this.sounds=[];this.list=[];this.active=false;const counts=compact?{van:3,tractor:2,bike:3,moto:1,person:7}:{van:5,tractor:3,bike:5,moto:2,person:13},shirts=['#bd684f','#5d8e9b','#d0be81','#98749e','#579782'];
  for(const [kind,count]of Object.entries(counts))for(let n=0;n<count;n++){const m=kind==='van'?vanModel(n):kind==='tractor'?tractorModel(['#c9402f','#2f6f92','#d08a2f'][n%3]):kind==='bike'?bicycleModel(shirts[n%5]):kind==='moto'?motoModel(['#24527a','#b5342f'][n%2]):personModel(shirts[n%5]);this.add(scene,kind,m);}
  // Seaside walkers go up and down the sand.
  const walkers=compact?7:14;for(let n=0;n<walkers;n++){const m=beachModel(n,n%5===4),a=this.add(scene,'person',m);a.beach=true;a.lane=-533-rng()*32;a.home=BEACH.x0+40+rng()*(BEACH.x1-BEACH.x0-80);a.s=rng()*60;a.dir=rng()<.5?1:-1;a.child=n%5===4;}
  this.batches=new Batches(scene,this.list,a=>a.m.group);this.sunbathers=new Resting(scene,compact,rng);
 }
 add(scene,kind,m){m.group.visible=false;m.group.rotation.order='YXZ';const a={wild:true,kind:SPEC[kind].as,is:kind,m,spec:SPEC[kind],hp:3,x:0,z:0,yaw:0,speed:0,placed:false,phase:this.rng()*6,wait:0,flee:0};a.pose=a;a.name=NAMES[kind];this.list.push(a);return a;}
 place(a,p){
  for(let n=0;n<12;n++){const road=ROADS[Math.floor(this.rng()*ROADS.length)],s=this.rng()*LINE[road].length,q=pointOn(road,s),d=Math.hypot(q.x-p.x,q.z-p.z);if(q.x>BANK+4||d>150||d<(a.placed===null?12:70))continue;if(this.list.some(o=>o!==a&&o.placed&&!o.beach&&Math.hypot(o.x-q.x,o.z-q.z)<7))continue;Object.assign(a,{road,s,dir:this.rng()<.5?1:-1,placed:true,crash:null,flee:0,hp:3,shift:0});return;}a.placed=a.placed===true?false:a.placed;
 }
 obstacles(){const out=[];for(const a of this.list){if(!a.m.group.visible||a.crash)continue;const t=Math.abs(Math.sin(a.yaw)),c=Math.abs(Math.cos(a.yaw)),{hx,half}=a.spec;out.push({x:a.x,z:a.z,hx:c*hx+t*half,hz:t*hx+c*half,kind:a.kind,actor:a,velocity:{x:Math.sin(a.yaw)*a.speed,z:Math.cos(a.yaw)*a.speed},h:2.2});}return out;}
 /** Something drove into one of them. Everybody gets up again. */
 impact(k){const a=k.obstacle.actor;if(a.crash)return null;const heavy=a.spec.heavy,dv=k.impulse/(k.mass||200),t=thrown(a.is==='person'?'person':'bike',dv),v=heavy?Math.min(5,dv*.5):t.out;if(v<1.2)return {actor:a,kind:a.kind,fallen:false,broken:false};const fall=k.fallen||v>3.5&&!heavy;a.crash={air:toss(heavy?.8:t.up,fall?t.turn*(this.rng()<.5?-1:1):0),vx:-k.normal.x*v,vz:-k.normal.z*v,fall};return {actor:a,kind:a.kind,fallen:fall,broken:false};}
 strike(a,yaw,power=1){if(a.crash)return null;if(a.is==='tractor'||a.is==='van'){a.flee=this.time+5;return {actor:a,vehicle:true,down:false};}a.hp-=power;if(a.hp<=0){a.crash={air:toss(1.6+power*.5,Math.PI/2),vx:Math.sin(yaw)*(2+power),vz:Math.cos(yaw)*(2+power),fall:true};a.hp=3;return {actor:a,down:true};}a.flee=this.time+4;return {actor:a,down:false};}
 punch(x,z,yaw,{reach=1.9,power=1}={}){let hit=null,best=reach;for(const a of this.list){if(!a.m.group.visible||a.crash||a.spec.heavy)continue;const dx=a.x-x,dz=a.z-z,d=Math.hypot(dx,dz);if(d<best+a.spec.half*.5&&(d<.7||(dx*Math.sin(yaw)+dz*Math.cos(yaw))/d>.45)){best=d;hit=a;}}return hit?this.strike(hit,yaw,power):null;}
 react(a){const l=LINES[a.is];return l[Math.floor(this.rng()*l.length)];}
 update(dt,p,{walls=[],calm=1,car=null,eye=null}={}){this.eye=eye;
  this.time+=dt;this.sounds.length=0;const on=sideOf(p)==='west';if(!on){if(this.active){this.active=false;for(const a of this.list){a.m.group.visible=false;a.placed=false;}this.sunbathers.show(false);this.send();}return;}
  const fresh=!this.active;this.active=true;this.sunbathers.update(dt,p);
  for(const a of this.list){
   if(a.crash){this.fly(a,dt,walls);continue;}
   if(a.beach){const d=Math.hypot(a.home-p.x,a.lane-p.z);a.m.group.visible=d<190;if(!a.m.group.visible)continue;a.s+=dt*a.dir*(this.time<a.flee?4:a.child?2.2:1);if(Math.abs(a.s)>45){a.s=Math.sign(a.s)*45;a.dir*=-1;}a.x=clamp(a.home+a.s,BEACH.x0+4,BEACH.x1-4);a.z=a.lane+Math.sin(a.s*.12+a.phase)*4;a.yaw=a.dir>0?Math.PI/2:-Math.PI/2;a.speed=1;this.draw(a,dt);continue;}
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
 send(){for(const a of this.list){a.seen=a.m.group.visible&&inView(a,this.eye,170);if(a.seen)a.m.group.updateMatrixWorld(true);}this.batches.draw(a=>a.seen);}
 draw(a,dt){const g=a.m.group,y=groundHeight(a.x,a.z)+.04,ahead=groundHeight(a.x+Math.sin(a.yaw)*1.4,a.z+Math.cos(a.yaw)*1.4);let d=Math.atan2(Math.sin(a.yaw-g.rotation.y),Math.cos(a.yaw-g.rotation.y));g.position.set(a.x,Math.max(y,a.beach?-.45:y),a.z);g.rotation.set(a.is==='person'?0:-Math.atan((ahead-y+.04)/1.4),Math.abs(d)>2?a.yaw:g.rotation.y+d*Math.min(1,dt*7),0);a.phase+=a.is==='person'?pace(a.speed,a.child?.68:1)*dt:a.speed*dt*3.3;if(a.is==='person'){const run=this.time<a.flee;a.speed>.1?stride(a.m,a.phase,run?.75:.46):stand(a.m);if(run)a.m.arms.forEach(l=>l.rotation.x=-2.6);}else for(const w of a.m.wheels)w.rotation.x+=a.speed*dt/.42;}
 fly(a,dt,walls){const c=a.crash;stepToss(c.air,dt);const x=a.x+c.vx*dt,z=a.z+c.vz*dt;if(!walls.some(o=>Math.abs(x-o.x)<o.hx+.5&&Math.abs(z-o.z)<o.hz+.5)&&x<BANK-1){a.x=x;a.z=z;}else{c.vx*=-.3;c.vz*=-.3;}const going=Math.hypot(c.vx,c.vz),k=c.air.landed&&going?Math.max(0,1-6.8*dt/going):1;c.vx*=k;c.vz*=k;const p=tossPose(c.air,a.is==='person'?.36:1.1);a.m.group.position.set(a.x,groundHeight(a.x,a.z)+p.y+.04,a.z);a.m.group.rotation.set(0,a.yaw,p.roll);if(c.air.age>c.air.time+(c.fall?3.2:.8)){a.crash=null;a.flee=this.time+4;a.speed=0;if(!a.beach){a.placed=Math.hypot(a.x-pointOn(a.road,a.s).x,a.z-pointOn(a.road,a.s).z)<12;}else a.home=clamp(a.x-a.s,BEACH.x0+50,BEACH.x1-50);}}
}
/** People who stay put at the beach, and children playing in the shallows. */
class Resting{
 constructor(scene,compact,rng){this.time=0;this.list=[];this.scene=scene;const add=(m,x,z,yaw,play)=>{const still=play?[...m.legs,...m.arms]:[];for(const p of still)bake(p);bake(m.group,still);m.group.position.set(x,Math.max(-.42,groundHeight(x,z))+(m.lie?.16:.02),z);m.group.rotation.order='YXZ';m.group.rotation.set(m.lie?-Math.PI/2:0,yaw,0);m.group.visible=false;scene.add(m.group);this.list.push({m,x,z,play,phase:rng()*6});};
  LAND.beach.umbrellas.forEach((u,n)=>{if(compact&&n%2)return;const m=beachModel(n+1);if(n%2){m.legs.forEach(l=>l.rotation.x=-1.5);m.group.children[0].position.y=-.66;add(m,u.x-.9,u.z,Math.PI);}else{m.lie=true;add(m,u.x+.7,u.z+.7,0);}});
  for(let n=0;n<(compact?6:12);n++)add(beachModel(n*2+1,n%3!==0),BEACH.x0+60+n*38+rng()*18,SHORE-2-rng()*7,rng()*6,true);
  this.ball=box(personModel().group,.3,.3,.3,0,0,0,'#f4c64e');this.ball.removeFromParent();this.ball.visible=false;scene.add(this.ball);this.kids=this.list.filter(a=>a.play).slice(0,2);}
 show(v){for(const a of this.list)a.m.group.visible=v;this.ball.visible=v;}
 update(dt,p){this.time+=dt;for(const a of this.list){const near=Math.hypot(a.x-p.x,a.z-p.z)<150;a.m.group.visible=near;if(!near||!a.play)continue;const t=this.time*2.4+a.phase,g=a.m.group;g.position.y=Math.max(-.42,groundHeight(a.x,a.z))+Math.max(0,Math.sin(t*1.5))*.22;g.rotation.y=Math.sin(t*.3)*1.4+a.phase;a.m.arms.forEach((l,i)=>l.rotation.x=-1.9+Math.sin(t*1.5+i*2)*.9);a.m.legs.forEach((l,i)=>l.rotation.x=Math.sin(t*1.5+i*Math.PI)*.3);}
  const [a,b]=this.kids;if(a&&b){const u=(this.time*.55)%2,k=u<1?u:2-u;this.ball.visible=a.m.group.visible;this.ball.position.set(a.x+(b.x-a.x)*k,1+Math.sin(k*Math.PI)*4,a.z+(b.z-a.z)*k);this.ball.rotation.x=this.time*5;}}
}
