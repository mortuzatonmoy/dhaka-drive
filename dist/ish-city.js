// Ishwardi as a living town: streams its tiles and moves traffic and people along the real, winding roads.
import {CityWorld,HALF,HEAVY,YAW,fill} from './city-world.js?v=dhaka-10';
import {EDGES,LINKS,along,nearestRoad,roadSpot,crossingsOn,crossingClosed,groundHeight,zoneOf,PLATFORMS,inPolygon,SLOTS,roadGap,FAR} from './ishwardi.js?v=dhaka-10';
import {makeTile,tilesNear,reachAt,tileOf,SIGNS} from './ish-tiles.js?v=dhaka-10';
import {stopping,BRAKES,PICKUP} from './crash.js?v=dhaka-10';
import {stride,stand} from './human.js?v=dhaka-10';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
/** The smallest road each kind will use. */
const ALLOW={person:8,bike:7,rickshaw:6,van:7,auto:6,cng:5,moto:7,car:5,gt:4,storm:4,bus:3,leguna:4,ambulance:5};
const PACE={person:[.75,.55],bike:[2.4,1.6],rickshaw:[1.9,1.2],van:[1.9,1],auto:[4,2.2],cng:[4.5,2],moto:[6,4],car:[6,4],gt:[8,5],storm:[8.5,5],bus:[6.5,3],leguna:[5,2.4],ambulance:[7,3]};
/** How far left of the middle someone keeps on a road of this width. */
export const keepLeft=(kind,width)=>kind==='person'?width/2-.2:kind==='bike'?width/2-.75:Math.max(1.15,Math.min(width/4+(['rickshaw','van'].includes(kind)?.6:0),width/2-(kind==='bus'?1.6:1.15)));
/** A point on someone's way, d metres ahead or behind, looking past the end into the next road. */
function pointOn(plan,d){
 const e=EDGES[plan.edge],s=plan.s+d;if(s>=0&&s<=e.len){const p=along(e,plan.fwd?s:e.len-s);return {x:p.x,z:p.z,yaw:plan.fwd?p.yaw:p.yaw+Math.PI,w:e.width};}
 if(s>e.len){const n=EDGES[plan.next.edge],q=Math.min(s-e.len,n.len),p=along(n,plan.next.fwd?q:n.len-q);return {x:p.x,z:p.z,yaw:plan.next.fwd?p.yaw:p.yaw+Math.PI,w:n.width};}
 if(plan.prev){const n=EDGES[plan.prev.edge],q=Math.max(0,n.len+s),p=along(n,plan.prev.fwd?q:n.len-q);return {x:p.x,z:p.z,yaw:plan.prev.fwd?p.yaw:p.yaw+Math.PI,w:n.width};}
 const p=along(e,plan.fwd?0:e.len);return {x:p.x,z:p.z,yaw:plan.fwd?p.yaw:p.yaw+Math.PI,w:e.width};
}
export function ishPose(plan){
 const r=plan.kind==='person'?1:plan.kind==='bus'?4.5:2.6,off=q=>{const o=(plan.lane??keepLeft(plan.kind,q.w));return {x:q.x+Math.cos(q.yaw)*o,z:q.z-Math.sin(q.yaw)*o};},a=off(pointOn(plan,-r)),m=off(pointOn(plan,0)),b=off(pointOn(plan,r)),yaw=Math.hypot(b.x-a.x,b.z-a.z)>.3?Math.atan2(b.x-a.x,b.z-a.z):pointOn(plan,0).yaw;
 return {x:(a.x+2*m.x+b.x)/4,z:(a.z+2*m.z+b.z)/4,yaw};
}
/** Pick the road to take at the coming junction: mostly straight on, sometimes a turn, back only at a dead end. */
export function chooseNext(plan,rng){
 const e=EDGES[plan.edge],node=plan.fwd?e.b:e.a,end=along(e,plan.fwd?e.len:0),yaw=plan.fwd?end.yaw:end.yaw+Math.PI,most=ALLOW[plan.kind];let best=null,top=-9;
 for(const id of LINKS[node]){const n=EDGES[id];const fwd=n.a===node;if(id===plan.edge||n.kind>most||n.len<1||n.oneway&&!fwd)continue;const p=along(n,fwd?0:n.len),turn=Math.abs(YAW(fwd?p.yaw:p.yaw+Math.PI,yaw));if(turn>2.5)continue;const score=Math.cos(turn)*.9+rng()*1.3+(n.kind<=e.kind?.35:0)+(n.name&&n.name===e.name?.3:0)-(LINKS[fwd?n.b:n.a].length<2?.7:0);if(score>top){top=score;best={edge:id,fwd};}}
 return best||{edge:plan.edge,fwd:!plan.fwd};
}
export class IshCity extends CityWorld{
 capacity(){return {cubes:16000,cylinders:1600,leaves:1700};}
 shopNames(){return SIGNS;}
 buildGround(){this.kerb=.03;this.quota=1;}
 counts(compact){this.reach=compact?250:330;/* A small town: well under Dhaka's traffic, and mostly autos, vans, rickshaws and bicycles. */return compact?{person:26,rickshaw:5,bike:7,van:4,auto:6,cng:1,moto:4,car:2,gt:1,storm:1,bus:1,leguna:1,ambulance:1}:{person:42,rickshaw:7,bike:10,van:6,auto:9,cng:1,moto:7,car:3,gt:1,storm:1,bus:2,leguna:1,ambulance:1};}
 placeSignals(){}lightSignals(){}remote(){return false;}inAlley(){return false;}
 surfaceHeight(x,z){return PLATFORMS.some(p=>inPolygon(p,x,z))?.3:groundHeight(x,z)+.03;}
 updateDistrict(x,z){
  const key=tileOf(x+25)+':'+tileOf(z+25);if(key===this.key)return false;this.key=key;const near=tilesNear(x,z,reachAt(x,z,this.reach)),keep=new Set(near.map(t=>t.key));for(const k of this.chunks.keys())if(!keep.has(k))this.chunks.delete(k);for(const t of near)if(!this.chunks.has(t.key))this.chunks.set(t.key,makeTile(t.i,t.j));
  const cubes=[],cylinders=[],leaves=[],glows=[],pools=[],signs=this.names.map(()=>[]);for(const l of [this.obstacles,this.surfaces,this.doors,this.slots])l.length=0;
  for(const b of this.chunks.values()){cubes.push(...b.cubes);cylinders.push(...b.cylinders);leaves.push(...b.leaves);glows.push(...b.glows);pools.push(...b.pools);for(const s of b.signs)signs[s.type].push(s);if(Math.hypot((b.i+.5)*100-x,(b.j+.5)*100-z)<230){this.obstacles.push(...b.obstacles);this.doors.push(...b.doors);}}
  this.slots.push(...SLOTS.filter(s=>Math.hypot(s.x-x,s.z-z)<240));fill(this.cubes,cubes);fill(this.cylinders,cylinders);fill(this.leaves,leaves);fill(this.glows,glows);this.signBanks.forEach((m,i)=>fill(m,signs[i]));fill(this.pools,pools.slice(0,150));fill(this.floods,[]);
  // Quiet lanes get fewer people and vehicles than the busy roads.
  let run=0;for(const e of EDGES){const p=e.line[e.line.length>>1];if(e.kind<8&&Math.hypot(p.x-x,p.z-z)<190)run+=Math.min(e.len,320)*(e.kind<4?1.7:1);}const zone=zoneOf(x,z);this.quota=clamp(run/(zone==='bazar'?1500:zone==='town'?1900:2600),.16,1);this.stats.blocks=near.length;return true;
 }
 makePlan(kind,car,far){
  const most=ALLOW[kind],spot=roadSpot(car,this.rng,far?90:12,far?150:120,most)||nearestRoad(car,most),e=spot.edge,fwd=e.oneway||this.rng()<.5,[lo,more]=PACE[kind],plan={kind,edge:e.id,fwd,s:fwd?spot.s:e.len-spot.s,speed:lo+this.rng()*more,prev:null,lane:undefined};plan.next=chooseNext(plan,this.rng);return plan;
 }
 poseOf(plan){return ishPose(plan);}
 spawn(actor,car,far){
  actor.rank??=this.rng();const idle=actor.rank>this.quota||this.time<(actor.retry||0);if(idle&&actor.off)return;actor.off=idle;
  // No road big enough close by: stay away for a while rather than search on every frame.
  if(!actor.off&&!roadSpot(car,this.rng,far?90:12,far?150:120,ALLOW[actor.kind])){actor.off=true;actor.retry=this.time+2+this.rng()*2;}
  if(actor.off){this.restore(actor);actor.plan={kind:actor.kind,edge:0,fwd:true,s:0,speed:1,next:{edge:0,fwd:false}};actor.pose={x:9e4+actor.rank*9e3,z:9e4,yaw:0};actor.v=0;actor.velocity={x:0,z:0};actor.group.position.set(actor.pose.x,0,actor.pose.z);actor.flee=actor.fight=actor.gawk=actor.offset=null;return;}
  super.spawn(actor,car,far);
 }
 rejoin(a){const p=a.pose,r=nearestRoad(p,ALLOW[a.kind]),same=r.edge.oneway||Math.cos(YAW(p.yaw,r.yaw))>=0,plan={...a.plan,edge:r.edge.id,fwd:same,s:same?r.s:r.edge.len-r.s,prev:null,lane:undefined};plan.next=chooseNext(plan,this.rng);a.plan=plan;this.restore(a);const lane=ishPose(plan);a.offset={x:p.x-lane.x,z:p.z-lane.z};a.swing=YAW(p.yaw,lane.yaw);a.v=0;a.turn=a.gawk=a.idle=a.flee=a.fight=null;}
 maybeTurn(){}
 followLane(actor,dt,focus,car){
  if(actor.off)return;const p=actor.pose,plan=actor.plan,kind=actor.kind,half=HALF[kind],person=kind==='person',sin=Math.sin(p.yaw),cos=Math.cos(p.yaw),v=actor.v??=plan.speed*.7,room=person?0:stopping(kind,v);let hard=false,queued=false;
  const near=(o,front,side)=>{const dx=o.x-p.x,dz=o.z-p.z,ahead=dx*sin+dz*cos;return ahead>-1.5&&ahead<front&&Math.abs(dx*cos-dz*sin)<side;},wide=person?.9:kind==='bike'?1.1:1.55;
  const up=(focus.high||0)>4,over=up&&focus===car;let held=!up&&focus!==car&&(person?Math.hypot(focus.x-p.x,focus.z-p.z)<1.2:near(focus,half+3+room,wide));held=held||!over&&near(car,person?1.8:half+3.4+room+Math.max(0,(car.hz||2.15)-2.15),wide+.35);
  if(!held)for(const b of this.blockers)if(near(b,person?1.8:half+3.6+room,wide)){held=true;break;}
  // Barriers down at the railway.
  let gate=false;if(plan.fwd!==undefined)for(const c of crossingsOn(plan.edge)){const at=plan.fwd?c.at:EDGES[plan.edge].len-c.at,gap=at-plan.s-8-half;if(gap>-1&&gap<2.5+room&&crossingClosed(c,this.time)){gate=true;if(gap<1)hard=true;}}
  if(!person&&kind!=='bike')for(const q of this.sirens){const dx=q.x-p.x,dz=q.z-p.z,back=dx*sin+dz*cos;if(back<0&&back>-34&&Math.abs(dx*cos-dz*sin)<7){actor.yield=this.time+1.8;break;}}
  const giving=actor.yield>this.time,passing=this.time<=(actor.pass||0),easing=actor.shift>this.time;
  for(const other of this.actors){if(other===actor||other.off||passing&&(Math.cos(other.pose.yaw-p.yaw)<.7||other.crash))continue;const ox=other.pose.x-p.x,oz=other.pose.z-p.z,d=ox*sin+oz*cos;if(d<=0||d>30)continue;const gap=person?1.4:half+HALF[other.kind]+.9,side=person?.55:other.kind==='person'?1.15:wide-.15;if(d<gap+room&&Math.abs(ox*cos-oz*sin)<side){const away=other.velocity?Math.max(0,other.velocity.x*sin+other.velocity.z*cos):0;if(d<gap){queued=true;if(other.kind!=='person'||d<half+.9)hard=true;break;}if(d<gap+room-stopping(kind,away))queued=true;}}
  actor.stuck=(held||queued)&&!gate?(actor.stuck||0)+dt:0;actor.wait=queued&&!gate?(actor.wait||0)+dt:0;if(actor.wait>(person?1.2:5)){actor.pass=this.time+1.8;actor.wait=0;}
  if(!person&&actor.stuck>2.2&&this.time>(actor.honked||0)){actor.honked=this.time+4+this.rng()*8;this.events.push({type:'honk',x:p.x,z:p.z,kind});this.honks++;}
  // Pull out round something slow when the other side is clear, then tuck back in.
  const w=EDGES[plan.edge].width,home=keepLeft(kind,w);actor.lane??=home;
  if(!person&&!easing&&!gate&&actor.stuck>1.1&&w>5.5&&kind!=='bus'){const to=kind==='bike'||kind==='moto'?home-1.6:-home*.75,clear=!this.actors.some(o=>{if(o===actor||o.off)return false;const dx=o.pose.x-p.x,dz=o.pose.z-p.z,a=dx*sin+dz*cos,s=dx*cos-dz*sin-(to-actor.lane);return a>-half-2&&a<half+15&&Math.abs(s)<1.5;});if(clear){actor.shift=this.time+3.4;actor.goal=to;this.stats.overtakes=(this.stats.overtakes||0)+1;}}
  const goal=giving&&!easing?Math.min(w/2-1,home+.9):easing?actor.goal:home,shift=goal-actor.lane;actor.lane+=clamp(shift,-dt*2.2,dt*2.2);plan.lane=actor.lane;if(easing&&Math.abs(shift)>.5&&actor.goal!==undefined){held=queued=hard=false;}
  if(person&&!held&&!queued){if(actor.idle&&this.time>actor.idle.until)actor.idle=null;else if(!actor.idle&&this.rng()<dt*.02)actor.idle={until:this.time+3+this.rng()*8,kind:Math.floor(this.rng()*3)};}
  // Ease off for bends.
  let bend=1;if(!person){const a=pointOn(plan,3+v*1.1).yaw;bend=clamp(1.15-Math.abs(YAW(a,p.yaw))*.8,.38,1);}
  const blocked=held||queued||gate||Boolean(person&&actor.idle),speed=plan.speed*(person?1:this.jam*.5+.5)*bend*(easing&&Math.abs(shift)>.5?.45:giving?.55:1),want=blocked?0:speed;
  actor.v=hard?0:want>v?Math.min(want,v+PICKUP[kind]*dt):Math.max(want,v-BRAKES[kind]*dt);actor.velocity={x:sin*actor.v,z:cos*actor.v};
  plan.s+=actor.v*dt;const e=EDGES[plan.edge];if(plan.s>e.len){const n=plan.next;plan.s-=e.len;plan.prev={edge:plan.edge,fwd:plan.fwd};plan.edge=n.edge;plan.fwd=n.fwd;plan.next=chooseNext(plan,this.rng);}
  actor.pose=ishPose(plan);actor.phase+=actor.v*dt*2.5;
  if(actor.offset){const o=actor.offset,d=Math.hypot(o.x,o.z),step=dt*(person?1.6:2.4);if(d<=step)actor.offset=null;else{o.x-=o.x/d*step;o.z-=o.z/d*step;actor.pose.x+=o.x;actor.pose.z+=o.z;}}
  if(actor.swing){actor.swing*=Math.exp(-2.6*dt);if(Math.abs(actor.swing)<.01)actor.swing=0;actor.pose.yaw+=actor.swing;}
  const y=groundHeight(actor.pose.x,actor.pose.z),tilt=y>.01?-Math.atan((groundHeight(actor.pose.x+Math.sin(actor.pose.yaw)*2,actor.pose.z+Math.cos(actor.pose.yaw)*2)-y)/2):0;
  actor.group.position.set(actor.pose.x,y+(person?.04:.05),actor.pose.z);actor.group.rotation.set(tilt+(person||kind==='bike'?0:clamp((v-actor.v)/(dt||1)*.0055,-.02,.045)),actor.pose.yaw,0);
  actor.wheels?.forEach(q=>q.rotation.x+=actor.v*dt/.43);
  if(person){if(actor.v>.05){stride(actor,actor.phase,.44);actor.face.rotation.set(0,0,0);}else{stand(actor);const k=actor.idle?.kind,t=this.time+actor.phase;if(k===0){actor.arms[0].rotation.x=-.75;actor.elbows[0].rotation.x=-1.45;actor.face.rotation.x=.3;}else{actor.face.rotation.set(0,Math.sin(t*.9)*.6,0);if(k===1){actor.arms[1].rotation.x=-.45+Math.sin(t*3)*.25;actor.elbows[1].rotation.x=-1.2;}}}}
  if(actor.rider&&['bike','rickshaw','van'].includes(kind))actor.rider.legs.forEach((l,i)=>{const s=Math.sin(actor.phase+i*Math.PI);l.rotation.x=-1.12+s*.3;actor.rider.knees[i].rotation.x=1.1+s*.38;});
 }
}
