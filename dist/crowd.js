// Life on Dhaka's pavements: tea-stall talk, hawkers, shoppers, bus queues, football, people crossing the road.
import {MOVES,reel,reelStep,reelPose,guardPose,blowPose,calmPose,easeOff} from './brawl.js?v=dhaka-28';
import * as THREE from './vendor/three.module.js';
import {ZEBRA,onRoad,keepOff,HOUSES,ROAD_CENTERS,GAPS,midOf,districtType,specialAt,visibleBlocks,seededRandom,GRID_SIZE,blockIndex} from './city-layout.js?v=dhaka-28';
import {walkSign} from './rules.js?v=dhaka-28';
import {PLOTS,onPlot} from './plots.js?v=dhaka-28';
import {isStation,hallAt} from './metro.js?v=dhaka-28';
import {TOP,HALL} from './platforms.js?v=dhaka-28';
import {alleyOf} from './landmarks.js?v=dhaka-28';
import {zoneAt} from './districts.js?v=dhaka-28';
import {sellerAt} from './streetlife.js?v=dhaka-28';
import {sideOf} from './outlands.js?v=dhaka-28';
import {pointBlocked,toss,stepToss,tossPose} from './physics.js?v=dhaka-28';
import {falling,lay,upright} from './fall.js?v=dhaka-28';
import {thrown} from './crash.js?v=dhaka-28';
import {gesture} from './gesture.js?v=dhaka-28';
import {cloak,personModel,childModel,sit,stand,stride,sprawl,pace} from './human.js?v=dhaka-28';
import {Batches,inView,isFar} from './batch.js?v=dhaka-28';
const pick=(r,l)=>l[Math.floor(r()*l.length)],near=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
/** Scenes by neighbourhood; a name listed twice is twice as common. */
const MIX={old:['tea','tea','chat','fruit','veg','cobbler','paper','sweep'],market:['browse','browse','browse','browse','phone'],slum:['tea','veg','chat','chat','sweep','paper'],mid:['tea','fruit','chat','shop','paper','phone','sweep','cobbler'],posh:['chat','phone','phone','paper','sweep'],industry:['tea','tea','chat','fruit','phone']};
const EACH={old:4,market:4,slum:3,mid:3,posh:1,industry:1};
const FRUIT=['#d5432f','#e39a2e','#f0cf4a','#7fae4c','#8a4b8a'],VEG=['#5f9a3f','#d5432f','#7a4b8a','#c9d06a','#e8dcb0','#3f7f3a'];
/**
 * Everything going on round one block. Each scene has people (where they are, which way they face, what they do)
 * and props. Local axes: `out` points to the street, `along` runs down the pavement.
 */
export function scenesAt(i,j){
 if((i<1||j<1||i>GRID_SIZE-3||j>GRID_SIZE-3)&&!specialAt(i,j))return [];
 const rng=seededRandom(i*6151+j*24593+77),type=districtType(i,j),x0=ROAD_CENTERS[i],z0=ROAD_CENTERS[j],w=GAPS[i],d=GAPS[j],cx=midOf(i),cz=midOf(j),out=[];
 const scene=(kind,x,z,yaw,y=.22)=>{const s=Math.sin(yaw),c=Math.cos(yaw),q={kind,x,z,yaw,y,people:[],props:[],id:i+':'+j+':'+out.length};
  // lx runs along the pavement, lz towards the street.
  q.who=(lx,lz,turn,pose,more={})=>q.people.push({x:x+lx*c+lz*s,z:z-lx*s+lz*c,yaw:yaw+turn,y,pose,...more});q.box=(w,h,d,lx,py,lz,color,ry=0,rx=0)=>q.props.push({w,h,d,x:x+lx*c+lz*s,y:y+py,z:z-lx*s+lz*c,ry:yaw+ry,rx,c:color});out.push(q);return q;};
 // Passengers on the metro platforms and in the hall below them.
 if(isStation(i,j)){const h=hallAt(j);for(const s of [-1,1]){for(let k=0;k<5;k++){const q=scene('phone',x0+s*(5.1+rng()*.6),cz-15+k*7.2,-s*Math.PI/2+rng()*.8-.4,TOP);q.who(0,0,0,['wait','phone','look','call','wait'][k]);if(k%2)q.who(.8,.1,-.5,'talk');}const q=scene('phone',x0+s*2.1,h.z+h.half-2.5,0,HALL);q.who(0,0,0,'shop');q.who(.1,-1,0,'phone');}const c=scene('phone',x0,h.z+h.half-.45,Math.PI,HALL);for(const u of [-2.1,.1,2.2])c.who(u,0,0,'serve');}
 if(type==='buildings'){
  const zone=zoneAt(i,j),seller=sellerAt(i,j),taken=[];
  // Four pavements: [x, z, yaw towards the street, length].
  for(const [side,yaw,len]of [[0,-Math.PI/2,d],[1,Math.PI,w],[2,Math.PI/2,d],[3,0,w]]){
   for(let n=0;n<EACH[zone];n++){
    const u=(n+.25+rng()*.5)/EACH[zone],a0=15.5+u*(len-31),mid=24+12*Math.round((a0-24)/12),a=zone==='market'?a0:mid+Math.max(-2.4,Math.min(2.4,a0-mid)),deep=zone==='market'?.5:1.75,x=side===0?x0+11+deep:side===2?x0+w-11-deep:x0+a,z=side===1?z0+11+deep:side===3?z0+d-11-deep:z0+a;
    if(seller&&near({x,z},seller)<5||taken.some(t=>near(t,{x,z})<6))continue;taken.push({x,z});build(scene(pick(rng,MIX[zone]),x,z,yaw),rng);
   }
  }
  // A queue for the local bus on some corners.
  if((i*5+j*3)%4===0&&d>50){const q=scene('bus',x0+11.9,z0+d-21,-Math.PI/2);q.stop={key:q.id,road:i,along:z0+d-20,kinds:['bus'],wants:false,open:false,by:null};q.box(3.4,.1,1.3,0,2.5,-.5,'#2f7f68');for(const s of [-1,1])q.box(.09,2.5,.09,s*1.6,1.25,-1.05,'#5f6b6d');q.box(3,.1,.4,0,.48,-.9,'#8a6240');q.box(.55,.75,.06,1.9,2.05,.2,'#d6432f',Math.PI/2);q.box(.07,2.2,.07,1.9,1.1,.2,'#5f6b6d');for(let k=0;k<2;k++)q.who(-.7+k*1.3,-.72,0,'sit',{low:-.31});for(let k=0;k<3;k++)q.who(-1.7-k*.85,.1+rng()*.2,.5-rng(),k?'wait':'look');}
  // Office people in the morning and evening, and someone holding up a hand for a rickshaw.
  if(['posh','industry','market'].includes(zone)&&d>40)for(let k=0;k<3;k++){const z=z0+18+k*(d-36)/2.6,q=scene('office',x0+12.6,z,0);q.who(0,0,0,'stroll',{to:[x0+12.6,z+14]});q.who(.9,1,0,'stroll',{to:[x0+13.3,z+14.6]});}
  if((i*3+j*7)%4===1&&d>46){const z=z0+d*.62,q=scene('hail',x0+11.5,z,-Math.PI/2);q.stop={key:q.id,road:i,along:z,kinds:['rickshaw','cng'],wants:false,open:false,by:null};q.who(0,0,0,'hail');}
  // Lanes have their own life: someone walking through, neighbours talking by a doorway.
  const lane=alleyOf(i,j,HOUSES);if(lane){const c=18+lane.lot*12,v=lane.axis==='z',len=(v?d:w)-22,at=(across,along)=>v?[x0+c+across,cz+along]:[cx+along,z0+c+across],[ax,az]=at(.5,-len/2+4),[bx,bz]=at(.5,len/2-4),q=scene('lane',ax,az,0,.28);q.who(0,0,0,'stroll',{to:[bx,bz]});for(const s of [-1,1]){const [px,pz]=at(-.75*s,s*len*.2),t=scene('lane',px,pz,v?s*Math.PI/2:(s>0?0:Math.PI),.28);t.who(-.45,0,1.2,'talk');t.who(.45,0,-1.2,rng()<.5?'talk':'phone');}}
  // After closing time a watchman walks up and down with a torch, a stick and a whistle.
  if(zone!=='slum'&&(i+j*3)%3===0&&d>40){const q=scene('guard',x0+12.4,z0+20,0);q.who(0,0,0,'stroll',{guard:true,to:[x0+12.4,z0+d-20]});}
  // Someone always wants to get to the other side.
  if(rng()<(zone==='posh'?.4:.85)){const q=scene('cross',x0+11.7,z0+d-ZEBRA,-Math.PI/2);for(let k=0;k<1+(rng()<.5);k++)q.who(k*.9-.45,0,0,'cross',{to:-23.4,light:[i,j+1]});}
 }else if(type==='special'){
  const site=specialAt(i,j),W=w-22,D=d-22,at=(kind,x,z,yaw,y=.33)=>scene(kind,cx+x,cz+z,yaw,y),talkers=(x,z,n)=>ring(at('chat',x,z,0),rng,n,.65,'talk');
  if(site==='estate'){for(const p of PLOTS.filter(p=>p.i===i&&p.j===j)){const put=(kind,lx,lz,yaw)=>{const q=onPlot(p,lx,lz);return scene(kind,q.x,q.z,p.yaw+yaw,.33);},f=p.front;put('phone',4.35,f-1.5,0).who(0,0,0,'watch');put('phone',-5.6,f-4.4,1).who(0,0,0,'sweep');if(p.n%2){const q=put('phone',-6.4,-6.7,Math.PI);q.who(0,0,0,'talk');q.who(.9,.4,-2.2,'talk');}if(p.n%3===0)put('phone',2.9,6.3,2).who(0,0,0,'call');}}
  else if(site==='station'){for(const [s,z,n]of [[-1,-2.5,2],[-1,3.6,1],[1,-2.5,1],[1,3.6,2]]){const q=at('bench',s*7.05,z,-s*Math.PI/2,1.12);for(let k=0;k<n;k++)q.who(-.4+k*.85,-.04,0,k?'sitphone':'sit',{low:-.31});}for(let k=0;k<6;k++){const s=k%2?1:-1,q=at('phone',s*(4.9+rng()*.5),-D/2+16+k*(D-22)/6,-s*Math.PI/2+rng()-.5,1.12);q.who(0,0,0,['wait','look','phone','call'][k%4]);}for(const s of [-1,1]){const q=at('phone',s*5.9,D/2-7,rng()*6,1.12);ring(q,rng,3,.62,'talk');}const t=at('phone',-7.2,D/2-3>14?11.4:6,Math.PI/2,1.12);t.who(0,0,0,'serve');t.who(.2,1.75,Math.PI,'standtea');}
  else if(site==='karwan'){for(let k=0;k<7;k++){const z=-D/2+7+k*(D-14)/6;if(Math.abs(z)<4)continue;for(const s of [-1,1]){const q=at('browse',s*(W/2-2.4),z,s*Math.PI/2,.3);q.who(0,0,Math.PI,rng()<.6?'shop':'look');if(rng()<.6)q.who(.9,.3,Math.PI-.4,'argue');}}for(let k=0;k<4;k++){const q=at('haul',-W/2+3.4,-D/4+k*D/7,0,.3);q.who(0,0,0,'stroll',{load:true,to:[cx+W/2-9.8,cz+(k%2?2.8:-2.8)]});}}
  else if(site==='sadarghat'){for(let k=0;k<5;k++){const q=at('haul',-W/2+2,-D/2+9+k*(D-18)/4,0,.3);q.who(0,0,0,'stroll',{load:k%2===0,to:[cx-W/2+2+(k%2)*3,cz-D/2+9+((k+2)%5)*(D-18)/4]});}for(let k=0;k<4;k++)talkers(-W/2+5+(k%2)*3,-D/2+12+k*(D-24)/3,2+k%2);build(at('tea',-W/2+6,D/2-8,-Math.PI/2,.3),rng);build(at('fruit',-W/2+6,-D/2+7.5,-Math.PI/2,.3),rng);}
  else if(site==='campus'){for(const [x,z]of [[-6,12],[-16,-8],[0,-9]])if(Math.abs(z)<D/2-3){const q=at('picnic',x,z,rng()*6);ring(q,rng,4,1.1,'ground');}for(const [x,z]of [[-9,3],[1,15],[-18,8]])if(Math.abs(z)<D/2-3&&x>-W/2+3)talkers(x,z,3);build(at('tea',-W/2+9,-D/2+5,Math.PI),rng);for(const [x,z]of [[-6,6],[-6,-7]]){const q=at('bench',x,z,0);q.who(-.5,.08,0,'sit',{low:-.31});q.who(.5,.08,0,'sitphone',{low:-.31});}}
  else if(site==='shapla'){for(let k=0;k<6;k++){const a=k*1.05+.4,q=at('phone',Math.sin(a)*12.6,Math.cos(a)*11.6,a+Math.PI);q.who(0,0,0,k%3?'look':'phone');if(k%2)q.who(.8,.1,0,'wait');}talkers(W/2-7,0,3);talkers(-W/2+6,3,2);build(at('fruit',-W/2+4,-D/2+5,-Math.PI/2),rng);}
  else if(site==='assembly'){for(let k=0;k<3;k++){const q=at('jog',0,0,0);q.who(0,0,0,'jog',{r:[W/2-3,D/2-3],at:k*2.1+rng()});}for(let k=0;k<4;k++){const s=k%2?1:-1;talkers(-W/2+4,s*(8+k*5),2+k%2);}for(const z of [-1.6,1.6]){const q=at('phone',-W/2+8,z,-Math.PI/2);q.who(0,0,0,'watch');}}
  else if(site==='lake'){for(const s of [-1,1])for(let k=0;k<5;k++){const x=-W/2+7+k*(W-14)/4;if(Math.abs(x)<3)continue;const q=at(k%2?'phone':'bench',x,s*(D/2-4),s>0?Math.PI:0);q.who(0,0,0,k%2?'phone':'look');if(rng()<.7)q.who(.8,0,-.3,'wait');}for(let k=0;k<2;k++){const q=at('jog',0,0,0);q.who(0,0,0,'jog',{r:[W/2-3,D/2-3.4],at:k*3+rng()});}}
  else if(site==='mosque'){const big=at('jummah',W/2-5,0,-Math.PI/2,.3),few=at('prayer',W/2-5,0,-Math.PI/2,.3);for(let r=0;r<4;r++)for(let k=0;k<6;k++)big.who(-5+k*2,1.6-r*1.6,0,r%2?'ground':'pray');for(let k=0;k<5;k++)few.who(-4+k*2,1.6,0,k%2?'ground':'pray');for(const q of [big,few])for(let r=0;r<4;r++)q.box(12.5,.02,1.2,0,.03,1.6-r*1.6,r%2?'#2f6f55':'#8a3b45');talkers(W/2-4,D/2-9,3);}
  else if(site==='school'){for(let k=0;k<8;k++){const q=at('school',W/2-16-(k%4)*1.1,-3+k*.8,-Math.PI/2);q.who(0,0,0,'stroll',{child:true,to:[cx-W/2+1.3,cz-2.4+(k%3)*2.2]});}const g=at('school',-W/2+5.5,6.5,Math.PI/2);for(let k=0;k<4;k++)g.who(k*1.1,0,0,k%2?'wait':'talk');const q=at('recess',-4,D/2-13,0);for(let k=0;k<4;k++)q.who(Math.sin(k*1.6)*2,Math.cos(k*1.6)*2,0,'tag',{n:k,child:true});}
 }else if(type==='park'){
  for(const dx of [-3.5,3.5])for(const dz of [-6,6])if(rng()<.8){const q=scene('bench',cx+dx,cz+dz,0,.33);const two=rng()<.6;q.who(-.45,.08,0,'sit',{low:-.31});if(two)q.who(.45,.08,0,rng()<.5?'sitphone':'sit',{low:-.31});}
  for(let k=0;k<2;k++){const a=rng()*6.3,q=scene('picnic',cx+Math.sin(a)*(9+rng()*3),cz+Math.cos(a)*(9+rng()*3),rng()*6.3,.33);if(near(q,{x:cx,z:cz})>Math.min(w,d)/2-13){out.pop();continue;}ring(q,rng,3+Math.floor(rng()*2),1.05,'ground');q.box(1.5,.02,1.5,0,.02,0,pick(rng,['#c9564a','#4d7fa0','#d9b04a']));}
  for(let k=0;k<2;k++){const q=scene('jog',cx,cz,0,.33);q.who(0,0,0,'jog',{r:[Math.max(4,w/2-14.5),Math.max(4,d/2-14.5)],at:k*2.6+rng()});}
  const q=scene('tag',cx,cz-Math.min(9,d/2-15),0,.33);for(let k=0;k<4;k++)q.who(Math.sin(k*1.6)*2,Math.cos(k*1.6)*2,0,'tag',{n:k,child:true});
 }else if(type==='field'){
  const q=scene('football',cx,cz,0,.33);for(let k=0;k<10;k++)q.who((k%5-2)*2.6,(k<5?-1:1)*(1.5+(k%5)*1.2),k<5?0:Math.PI,'football',{n:k,team:k<5?0:1,child:k%5===2});
  for(let k=0;k<5;k++){const s=k%2?1:-1;q.who(s*9.3,-4+k*2+rng(),-s*Math.PI/2,rng()<.4?'cheer':'watch');}
 }else if(type==='pond'){
  const pw=w-31,pd=d-31;for(const s of [-1,1])for(let k=0;k<2;k++){if(rng()<.3)continue;const q=scene('fishing',cx+(rng()-.5)*(pw-14),cz+s*(pd/2+.35),s>0?Math.PI:0,.22);q.who(0,0,0,rng()<.65?'fish':'sit',{low:-.39});if(rng()<.5)q.who(1.1,0,-.3,'sit',{low:-.39});}
 }
 return out;
}
const ring=(q,rng,n,r,pose)=>{const a0=rng()*6.3;for(let k=0;k<n;k++){const a=a0+k*Math.PI*2/n;q.who(Math.sin(a)*r,Math.cos(a)*r,a+Math.PI,pose);}};
function build(q,rng){
 const {box,who}=q;
 if(q.kind==='tea'){const c=pick(rng,['#d6432f','#2f7f68','#e0a93a','#3b6f94']);box(1.7,.95,.65,0,.47,0,'#8a6240');box(2.1,.07,1.7,0,2.3,.25,c,0,.1);for(const s of [-1,1])box(.06,2.25,.06,s*.9,1.12,.85,'#6b4a35');box(.28,.32,.28,-.5,1.1,0,'#9aa5a8');for(let k=0;k<4;k++)box(.13,.24,.13,-.05+k*.2,1.06,.05,['#d9a44a','#c06a3a','#e8dcb8','#a85a4a'][k]);
  who(0,-.62,0,'serve');for(const s of [-1,1]){box(.34,.08,1.3,s*1.75,.42,0,'#8a6240');for(const e of [-.5,.5])box(.28,.4,.07,s*1.75,.2,e,'#6b4a35');who(s*1.75,-.35,-s*Math.PI/2,'tea',{low:-.32});if(rng()<.75)who(s*1.75,.35,-s*Math.PI/2,rng()<.5?'tea':'argue',{low:-.32,seated:true});}if(rng()<.6)who(.5,.95,Math.PI,'standtea');}
 else if(q.kind==='fruit'){box(1.9,.1,1,0,.82,0,'#9a7548');for(const s of [-1,1]){box(.09,.8,.09,s*.8,.4,-.35,'#6b4a35');box(.09,.62,.62,s*.95,.34,.2,'#2b3033');}for(let a=0;a<4;a++)for(let b=0;b<2;b++)box(.38,.2,.38,-.68+a*.45,.98,-.23+b*.46,FRUIT[(a+b*2)%5],.2);box(2.1,.05,1.5,0,2.15,0,pick(rng,['#e0a93a','#d6432f','#4d8f6a']),0,.08);for(const s of [-1,1])box(.05,1.3,.05,s*.85,1.5,-.4,'#6b4a35');who(-.2,-.85,0,'serve');who(.4,.85,Math.PI,'shop');if(rng()<.6)who(-.5,.9,Math.PI-.2,'shop');}
 else if(q.kind==='veg'){box(2.4,.03,1.3,0,.02,0,'#7d6a4c');for(let k=0;k<6;k++){box(.6,.2,.5,-.8+(k%3)*.8,.12,k<3?-.28:.32,'#a37d4d');box(.5,.12,.4,-.8+(k%3)*.8,.27,k<3?-.28:.32,VEG[k]);}who(0,-.9,0,'ground');who(-.5,1.05,Math.PI,'squat');if(rng()<.6)who(.7,1.1,Math.PI+.2,'shop');}
 else if(q.kind==='cobbler'){box(.5,.4,.35,.6,.2,0,'#6b4a35');box(.28,.1,.12,0,.25,.45,'#2b2320');box(1.3,.05,1.2,0,1.75,0,'#38474d',0,.1);box(.05,1.7,.05,-.55,.87,-.3,'#6b4a35');who(0,-.15,0,'ground');who(.1,1,Math.PI,'wait');}
 else if(q.kind==='shop'){who(0,-.35,0,'serve');who(-.35,.75,Math.PI,'shop');if(rng()<.7)who(.55,.85,Math.PI+.3,'shop');}
 else if(q.kind==='browse'){const n=1+Math.floor(rng()*3);for(let k=0;k<n;k++)who((k-(n-1)/2)*.75,0,Math.PI+(rng()-.5)*.5,rng()<.6?'shop':'look');}
 else if(q.kind==='chat')ring(q,rng,2+Math.floor(rng()*3),.62,'talk');
 else if(q.kind==='paper'){box(1.2,.09,.36,0,.42,0,'#8a6240');for(const s of [-.45,.45])box(.07,.4,.3,s,.2,0,'#6b4a35');who(-.25,.02,0,'paper',{low:-.32});if(rng()<.5)who(.95,.2,-.9,'talk');}
 else if(q.kind==='phone')who(0,0,rng()*2-1,rng()<.5?'phone':'call');
 else if(q.kind==='sweep')who(0,0,0,'sweep');
}
const STALLS=new Set(['tea','fruit','veg','paper','cobbler']);
const HELD={tea:[.075,.1,.075,'#efe6d2'],standtea:[.075,.1,.075,'#efe6d2'],phone:[.075,.15,.02,'#20272b'],sitphone:[.075,.15,.02,'#20272b'],call:[.075,.15,.02,'#20272b'],paper:[.52,.38,.015,'#ece7d8'],sweep:[.05,1.25,.05,'#a9824e'],fish:[.03,2.7,.03,'#a9824e'],stroll:[.62,.3,.42,'#c9b083'],shop:[.24,.3,.12,'#d9d2c0'],serve:[.1,.1,.1,'#d9a44a']};
const SEATED=new Set(['tea','sit','sitphone','paper','fish']),RAINPROOF=new Set(['tea','browse','bus','shop','cross','fruit']);
/** Is this scene happening now? Hour is 0 to 24. */
export function isOn(kind,hour,rain=0,friday=false){
 if(rain>.35&&!RAINPROOF.has(kind))return false;const day=hour>=6&&hour<19;
 return {lane:hour>=6.5&&hour<23,guard:hour>=22.3||hour<5.6,shop:hour>=7&&hour<21.6,browse:hour>=7&&hour<21.6,fruit:hour>=6.5&&hour<22.5,chat:hour>=6.5&&hour<23.3,phone:hour>=6.5&&hour<23.6,school:!friday&&(hour>=7&&hour<8.8||hour>=12&&hour<13.7),recess:!friday&&hour>=9.5&&hour<11.5,office:hour>=8&&hour<10.4||hour>=16.8&&hour<19.5,jummah:friday&&hour>=12.5&&hour<14.2,prayer:!(friday&&hour<14.5)&&(hour>=12.8&&hour<13.9||hour>=15.8&&hour<16.5||hour>=17.6&&hour<18.5||hour>=19.4&&hour<20.2),haul:hour>=4&&hour<23,hail:hour>=6.5&&hour<23.5,football:hour>=6.5&&hour<18.6,tag:hour>=7&&hour<18.6,picnic:hour>=9&&hour<20,jog:hour>=5.2&&hour<21,fishing:day,sweep:day,cobbler:day,veg:hour>=6&&hour<21,cross:hour>=6&&hour<23.5,paper:day,bench:hour>=6&&hour<22.5,bus:hour>=6&&hour<23}[kind]??(hour>=6||hour<.8);
}
const STILL_SAY=['আরে ভাই! ফুটপাথে গাড়ি?','ও মাগো! দেখে চালাও!','চা-টাও শান্তিতে খেতে দিবা না?','এই যে, লাইসেন্স আছে?'];
/** Things overheard when walking past. */
export const GOSSIP={tea:['মামা, আরেক কাপ দেন, চিনি কম।','খেলা দেখছ কাল? শেষ ওভারটা!','দাম যা বাড়ছে ভাই, আর বইলেন না।'],fruit:['আম মিষ্টি হবে তো?','কেজি কত মামা? একটু কম রাখেন।'],veg:['পেঁয়াজ আজকে কত করে?','টাটকা শাক, সকালের তোলা!'],browse:['ভাই, আজকে দাম কত?','এক কেজি দেন, ভালো দেখে।'],shop:['ভাই, এইটা একটু দেখান তো।','ভাংতি নাই? আচ্ছা, পরে দিয়েন।'],chat:['কই যাস? অনেক দিন দেখি না!','বিকালে মাঠে আসিস, খেলা আছে।'],bus:['বাস আর আসে না কেন?','আধা ঘণ্টা দাঁড়ায় আছি ভাই।'],football:['পাস দে! পাস দে!','গো-ও-ল!'],bench:['আজকে বাতাসটা ভালো।'],cobbler:['জুতাটা একটু সেলাই করে দেন চাচা।'],paper:['খবর পড়ছ? সব জায়গায় জ্যাম।'],fishing:['চুপ! মাছ পালাবে।'],picnic:['গিটারটা আনলে ভালো হতো!'],guard:['হুঁশিয়ার, সাবধান! কে যায় ওখানে?','রাত হইছে, বাসায় যান ভাই।'],hail:['এই মামা, যাবেন? কত নিবেন?','এই খালি! এই রিকশা!'],haul:['সরেন সরেন! মাথায় বোঝা!'],school:['কালকে অঙ্ক পরীক্ষা!','ছুটি! ছুটি!'],office:['আজকেও জ্যামে আটকা পড়ব…','মিটিং কয়টায় যেন?']};
const MENS=new Set(['jummah','prayer','football','haul','fishing']);
const cube=new THREE.BoxGeometry(1,1,1),pose=new THREE.Object3D(),shade=new THREE.Color();pose.rotation.order='YXZ';
const turn=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
export class Crowd{
 constructor(scene,compact=false,rng=seededRandom(4117)){
  this.lite=compact;this.blows=[];
  this.rng=rng;this.time=0;this.sounds=[];this.wait=0;this.scenes=[];this.cache=new Map();this.crossers=[];this.reach=compact?62:80;this.key='';
  const shirts=['#bd684f','#5d8e9b','#d0be81','#98749e','#579782','#e0dccb','#3f5f86','#a8503f','#c98aa0','#6f8f4a'],total=compact?34:92,kids=compact?6:14;
  this.list=Array.from({length:total},(_,n)=>{const child=n>=total-kids,guard=n<2,m=child?childModel(shirts[n%10],n):guard?personModel('#8a7a4c',false,{look:n?3:0,outfit:'uniform',wrap:'cap',hair:n?'bald':'short',pants:'#6a5c38',build:1.05}):n%2?cloak(personModel(shirts[n%10]),n):personModel(shirts[n%10]),held=new THREE.Mesh(cube,new THREE.MeshStandardMaterial());held.position.set(0,-.33,.06);held.userData.held=true;m.elbows[0].add(held);m.held=held;m.size=child?.68:m.group.scale.x;m.group.scale.setScalar(m.size);m.group.visible=false;m.group.rotation.order='YXZ';const a={wild:true,crowd:true,child,guard,kind:'person',is:'person',m,spec:{half:.3,hx:.3},hp:3,x:0,z:9e5,y:.22,yaw:0,speed:0,slot:null,crash:null,flee:0,phase:n*1.7,name:'এলাকার মানুষ'};a.pose=a;return a;});
  let glow=null;if(typeof document!=='undefined'){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');if(g?.createRadialGradient){const q=g.createRadialGradient(32,32,2,32,32,31);q.addColorStop(0,'#fff');q.addColorStop(.5,'#666');q.addColorStop(1,'#000');g.fillStyle=q;g.fillRect(0,0,64,64);}glow=new THREE.CanvasTexture(c);}
  this.torches=[0,1].map(()=>{const t=new THREE.Mesh(new THREE.PlaneGeometry(2,3.4),new THREE.MeshBasicMaterial({color:'#ffdc98',map:glow,transparent:true,opacity:.42,blending:THREE.AdditiveBlending,depthWrite:false}));t.rotation.x=-Math.PI/2;t.visible=false;scene.add(t);return t;});
  // Everyone is drawn together, one batch for each shape.
  this.batches=new Batches(scene,this.list,a=>a.m.group);
  const plain=new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.85}),bank=(g,n,mat)=>{const m=new THREE.InstancedMesh(g,mat,n);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);scene.add(m);return m;};
  this.props=bank(cube,1600,plain);this.props.count=0;this.ball=new THREE.Mesh(new THREE.IcosahedronGeometry(.15,1),new THREE.MeshStandardMaterial({color:'#f4f1e6',roughness:.6}));this.ball.castShadow=true;this.ball.visible=false;scene.add(this.ball);this.match={x:0,z:0,vx:0,vz:0,y:0,vy:0,owner:-1,id:''};
 }
 at(i,j){const k=i+':'+j;let s=this.cache.get(k);if(!s){if(this.cache.size>160)this.cache.clear();this.cache.set(k,s=scenesAt(i,j));}return s;}
 /** Decide which scenes are near enough to people, and fill them from the pool. */
 cast(p,walls,hour,rain,friday){
  const all=visibleBlocks(p.x,p.z).flatMap(b=>this.at(b.i,b.j)).map(s=>({s,d:near(s,p)})).filter(o=>o.d<this.reach+45&&!o.s.broken&&isOn(o.s.kind,hour,rain,friday)).sort((a,b)=>a.d-b.d);
  for(const {s}of all)s.ok??=s.y>1||!pointBlocked(s.x,s.z,walls.filter(o=>o.kind!=='person'),s.kind==='cross'||s.kind==='jog'||s.kind==='tag'?0:.25)||s.kind==='fishing'||s.kind==='jog';
  const scenes=all.filter(o=>o.s.ok),free=[],want=new Map();let grown=0,small=0;const adults=this.list.filter(a=>!a.child).length,kids=this.list.length-adults;this.scenes=scenes.map(o=>o.s);
  for(const {s,d}of scenes){if(d>this.reach)break;s.people.forEach((q,n)=>{if(q.child?small<kids:grown<adults){q.child?small++:grown++;want.set(s.id+'/'+n,{s,q,d});}});}
  for(const a of this.list){if(a.crash||this.time<a.flee){if(a.slot)want.delete(a.slot.key);continue;}if(a.slot&&want.has(a.slot.key))want.delete(a.slot.key);else free.push(a);}
  for(const [key,o]of want){const k=free.findIndex(a=>a.child===Boolean(o.q.child)&&a.guard===Boolean(o.q.guard)&&!(MENS.has(o.s.kind)&&!o.q.child&&a.m.look===1)&&(!a.slot||near(a,p)>28));if(k<0)continue;this.seat(free.splice(k,1)[0],key,o);}
  for(const a of free)if(near(a,p)>this.reach){a.slot=null;a.m.group.visible=false;}
  const props=this.scenes.filter(s=>near(s,p)<this.reach+45).flatMap(s=>s.props).slice(0,1600);this.props.count=props.length;props.forEach((q,n)=>{pose.position.set(q.x,q.y,q.z);pose.rotation.set(q.rx,q.ry,0);pose.scale.set(q.w,q.h,q.d);pose.updateMatrix();this.props.setMatrixAt(n,pose.matrix);this.props.setColorAt(n,shade.set(q.c));});this.props.instanceMatrix.needsUpdate=true;if(this.props.instanceColor)this.props.instanceColor.needsUpdate=true;
 }
 seat(a,key,{s,q}){Object.assign(a,{slot:{key,s,q},gone:0,chat:null,brawl:null,reel:null,moving2:false,x:q.x,z:q.z,y:s.y,yaw:q.yaw,speed:0,hp:3,away:false,go:null,t:this.rng()*6,name:q.guard?'পাহারাদার':s.kind==='football'?'খেলোয়াড়':q.pose==='serve'||s.kind==='veg'&&q.pose==='ground'?'দোকানদার':'এলাকার মানুষ'});if(q.pose==='jog')a.t=q.at;a.m.group.visible=true;this.settle(a);}
 /** Take up the pose that goes with the spot, with the right thing in hand. */
 settle(a){
  const {q}=a.slot,m=a.m;stand(m);m.face.rotation.set(0,0,0);a.low=q.low||0;if(SEATED.has(q.pose)||q.seated)sit(m);
  else if(q.pose==='ground'){m.legs.forEach((l,i)=>{l.rotation.x=-1.5;m.knees[i].rotation.x=2.1;});a.low=-.7;}else if(q.pose==='squat'){m.legs.forEach((l,i)=>{l.rotation.x=-1.95;m.knees[i].rotation.x=2.25;});a.low=-.57;}
  const h=q.guard?[.05,.95,.05,'#8a5a36']:q.pose==='stroll'&&!q.load?null:HELD[q.pose];m.held.scale.set(...(h?h.slice(0,3):[.0001,.0001,.0001]));m.held.position.set(0,q.pose==='sweep'?-.75:q.pose==='fish'?.2:q.pose==='shop'?-.48:-.35,q.pose==='paper'?.14:q.pose==='fish'?1:.05);m.held.rotation.set(q.pose==='fish'?1.25:0,0,0);if(q.pose==='paper')m.held.position.x=-.2;if(h)m.held.material.color.set(h[3]);
 }
 /** People on their feet near p, for walkers to step round. */
 standing(p){return this.list.filter(a=>a.m.group.visible&&!a.crash&&near(a,p)<60&&a.slot&&!['football','tag','jog','cross'].includes(a.slot.q.pose));}
 /** A vehicle ploughs into a stall: everything on it becomes loose pieces, and whoever was there runs. */
 smash(b){
  if(!this.active||Math.hypot(b.vx,b.vz)<3)return null;const sn=Math.sin(b.yaw),cs=Math.cos(b.yaw);
  for(const s of this.scenes){if(!STALLS.has(s.kind)||s.broken||!s.props.length||Math.abs(s.x-b.x)>7||Math.abs(s.z-b.z)>7)continue;const near=s.props.some(q=>{if(q.y>1.6)return false;const dx=q.x-b.x,dz=q.z-b.z;return Math.abs(dx*cs-dz*sn)<b.hx+.45&&Math.abs(dx*sn+dz*cs)<b.hz+.45;});if(!near)continue;
   s.broken=this.time;this.wait=0;const pieces=s.props.map(q=>({at:[q.x,q.y+.05,q.z],s:[q.w,q.h,q.d],c:q.c,ry:q.ry}));if(s.kind==='fruit'||s.kind==='veg')for(let k=0;k<26;k++){const c=(s.kind==='fruit'?FRUIT:VEG)[k%5];pieces.push({at:[s.x+(this.rng()-.5)*1.6,s.y+1,s.z+(this.rng()-.5)*1.2],s:[.13,.13,.13],ball:true,c});}
   const owner=this.list.find(a=>a.slot?.s===s&&!a.crash&&!a.child);this.scare({x:s.x,z:s.z},9);return {scene:s,pieces,owner};}
  return null;
 }
 /** Stalls a car can run into. */
 solids(){return this.scenes.filter(s=>!s.broken&&['tea','fruit','bus'].includes(s.kind)).map(s=>{const t=Math.abs(Math.sin(s.yaw))>.7,back=s.kind==='bus'?-1:0,x=s.x+Math.sin(s.yaw)*back,z=s.z+Math.cos(s.yaw)*back,a=s.kind==='bus'?1.6:.9,b=s.kind==='bus'?.25:.4;return {x,z,hx:t?b:a,hz:t?a:b,kind:'stall',h:2.3};});}
 update(dt,p,{walls=[],car=null,hour=12,rain=0,traffic=[],friday=false,lights=null,eye=null}={}){
  this.time+=dt;this.lights=lights??this.time;this.eye=eye;this.hour=hour;this.sounds.length=0;this.blows.length=0;this.crossers.length=0;this.wait-=dt;const on=sideOf(p)==='city'&&(p.high||0)<60;
  if(!on){if(this.active){this.active=false;for(const a of this.list){a.slot=null;a.crash=null;a.dead=0;a.m.group.visible=false;}this.props.count=0;this.ball.visible=false;this.draw();}return;}
  const here=blockIndex(p.x)+':'+blockIndex(p.z);if(this.wait<=0||here!==this.key||!this.active){this.wait=.7;this.key=here;this.active=true;this.cast(p,walls,hour,rain,friday);}
  this.waiting();
  this.play(dt,p);const fast=car&&Math.abs(car.speed)>4?car:null;
  for(const a of this.list){
   const g=a.m.group;if(a.gone){if(this.time>a.gone&&a.slot){const s=a.slot.s,o=s.stop?.open&&s.stop.door;a.gone=0;g.visible=true;a.x=o?o.x:a.slot.q.x;a.z=o?o.z:a.slot.q.z-9;a.away=true;a.y=.22;this.settle(a);a.m.held.scale.setScalar(.0001);}else continue;}if(!g.visible)continue;if(a.crash){this.fly(a,dt,walls);continue;}
   // Leap clear of a car that is about to mount the pavement.
   if(fast&&this.time>a.flee&&!(car.abs>2)){const dx=a.x-fast.x,dz=a.z-fast.z,s=Math.sin(fast.yaw)*Math.sign(fast.speed),c=Math.cos(fast.yaw)*Math.sign(fast.speed),ahead=dx*s+dz*c,off=dx*c-dz*s;if(a.child?Math.hypot(dx,dz)<16:ahead>0&&ahead<Math.abs(fast.speed)*.75&&Math.abs(off)<1.7&&this.time>(a.nerve||0)){if(a.child||this.rng()<.75){a.flee=this.time+(a.child?4:1.1);a.yaw=Math.atan2(s,c)+(off>0?1:-1)*Math.PI/2;if(a.child)a.yaw=Math.atan2(dx,dz);}else a.nerve=this.time+1.5;}}
   if(a.reel){if(reelStep(a,a.reel,dt,this.time,(x,z)=>pointBlocked(x,z,walls,.2))){if(!a.away&&!a.moving2){a.away=true;a.m.held.scale.setScalar(.0001);a.low=0;a.y=.22;}a.yaw=a.reel.yaw+Math.PI;stand(a.m);reelPose(a.m,Math.min(1,(a.reel.until-this.time)/(a.reel.until-a.reel.from)*1.15),this.time);this.put(a);}else{a.reel=null;easeOff(a.m);}continue;}
   if(a.brawl){this.brawl(a,dt,p,walls);continue;}
   if(a.chat){if(this.time>a.chat.until||near(a,p)>6){a.chat=null;if(a.slot&&!a.away)this.settle(a);}else if(this.time>=a.flee){this.converse(a,dt,p);continue;}}
   if(this.time<a.flee){this.run(a,dt,walls,a.child?4.6:3.8);continue;}
   if(!a.slot)continue;if(a.away){this.back(a,dt,walls);continue;}
   a.gossip=!a.child&&Boolean(GOSSIP[a.slot.s.kind])&&Math.sin(this.time*.45+a.phase*3)>.3;this.act(a,dt,p,traffic,rain);
  }
  this.draw();
 }
 /** Which stops have someone waiting, for buses and rickshaws to pull in to. */
 waiting(){for(const s of this.scenes)if(s.stop)s.stop.wants=false;for(const a of this.list)if(a.slot?.s.stop&&a.m.group.visible&&!a.crash&&!a.away)a.slot.s.stop.wants=true;}
 stops(){return this.active?this.scenes.filter(s=>s.stop).map(s=>s.stop):[];}
 /** Out into the road to the open door, and off. */
 climb(a,dt,stop){const o=stop.door,dx=o.x-a.x,dz=o.z-a.z,d=Math.hypot(dx,dz);if(d<.5){a.m.group.visible=false;a.gone=this.time+(stop.kinds[0]==='bus'?16:34)+this.rng()*16;return;}if(!a.moving){a.moving=true;stand(a.m);a.low=0;a.m.held.scale.setScalar(.0001);}const v=2.1;a.x+=dx/d*Math.min(d,v*dt);a.z+=dz/d*Math.min(d,v*dt);a.yaw=Math.atan2(dx,dz);a.y=a.slot.s.x-a.x>.95?.09:.22;a.speed=v;a.phase+=pace(v)*dt;stride(a.m,a.phase,.5);this.put(a);}
 /** Turn to the player and talk; people who are sitting stay seated. */
 converse(a,dt,p){const c=a.chat,up=a.slot&&!SEATED.has(a.slot.q.pose)&&!a.slot.q.seated&&!['ground','squat'].includes(a.slot.q.pose),way=turn(Math.atan2(p.x-a.x,p.z-a.z),a.yaw);a.speed=0;if(up){a.yaw+=way*Math.min(1,dt*8);const h=a.m.held.scale.x>.01;stand(a.m);gesture(a.m,c,this.time);if(h&&!c.angry)a.m.arms[0].rotation.x=-.4;}else{a.m.face.rotation.y=Math.max(-1,Math.min(1,way));if(this.time<c.speak||c.angry>this.time)a.m.arms[1].rotation.x=-.8+Math.sin(this.time*5)*.3;}this.put(a);}
 /** Someone who has had enough comes at the player with fists. */
 brawl(a,dt,p,walls){const b=a.brawl,dx=p.x-a.x,dz=p.z-a.z,d=Math.hypot(dx,dz);if(this.time>b.until||d>16||!p.onFoot){a.brawl=null;stand(a.m);a.away=true;return;}if(!a.moving2){a.moving2=true;stand(a.m);a.m.held.scale.setScalar(.0001);a.low=0;a.y=.22;}a.yaw=Math.atan2(dx,dz);if(d>1.05&&!b.wind){const v=3.4,x=a.x+dx/d*v*dt,z=a.z+dz/d*v*dt;if(!pointBlocked(x,z,walls,.2)){a.x=x;a.z=z;}a.speed=v;a.phase+=pace(v)*dt;stride(a.m,a.phase,.75);}else{a.speed=0;stand(a.m);if(b.wind){if(this.time>=b.wind){b.wind=0;b.swing=this.time;b.next=this.time+1.1+this.rng()*.4;if(d<1.75)this.blows.push({damage:b.move==='kick'?7:5,move:b.move,actor:a});}}else if(this.time>b.next){b.count=(b.count||0)+1;b.move=b.count%4===0?'kick':b.count%2?'cross':'jab';b.wind=this.time+.34;}}const t=b.wind?(1-(b.wind-this.time)/.34)*.24:.24+(this.time-(b.swing??-9))/.42;if(b.move&&t<1)blowPose(a.m,b.move,t);else guardPose(a.m,this.time+a.phase);this.put(a);}
 run(a,dt,walls,v){const k=keepOff(a.x,a.z,Math.sin(a.yaw)*v*dt,Math.cos(a.yaw)*v*dt),x=a.x+k.x,z=a.z+k.z;if(k.x||k.z)a.yaw=Math.atan2(k.x,k.z);if(!pointBlocked(x,z,walls,.35)){a.x=x;a.z=z;}else a.yaw+=1.3;if(!a.away){a.away=true;stand(a.m);a.m.held.scale.setScalar(.0001);a.low=0;}a.speed=v;a.phase+=dt*pace(v);stride(a.m,a.phase,.8);this.put(a);}
 /** Walk home to the spot after a fright. */
 back(a,dt,walls){const q=a.slot.q,dx=q.x-a.x,dz=q.z-a.z,d=Math.hypot(dx,dz);if(d<.35||q.pose==='football'||q.pose==='tag'||q.pose==='jog'){a.away=false;a.speed=0;a.yaw=q.yaw;a.go=null;if(d<.35){a.x=q.x;a.z=q.z;}this.settle(a);return;}a.yaw=Math.atan2(dx,dz);const v=1.35,x=a.x+dx/d*v*dt,z=a.z+dz/d*v*dt;if(pointBlocked(x,z,walls,.25)||!onRoad(a.x,a.z)&&onRoad(x,z)){a.lost=(a.lost||0)+dt;if(a.lost>3){a.lost=0;a.x=q.x;a.z=q.z;}}else{a.x=x;a.z=z;}a.speed=v;a.phase+=dt*pace(v);stride(a.m,a.phase,.44);this.put(a);}
 put(a,bob=0){a.m.group.position.set(a.x,a.y+(a.low||0)+bob,a.z);a.m.group.rotation.set(0,a.yaw,0);}
 glance(a,p,rest=0){const d=near(a,p),want=d<5.5?Math.max(-1.1,Math.min(1.1,turn(Math.atan2(p.x-a.x,p.z-a.z),a.yaw))):rest,f=a.m.face;f.rotation.y+=(want-f.rotation.y)*.08;}
 act(a,dt,p,traffic,rain){
  const {s,q}=a.slot,m=a.m,t=this.time+a.phase,L=m.arms[0],R=m.arms[1],l=m.elbows[0],r=m.elbows[1],how=q.pose;a.t+=dt;
  if(s.stop){if(s.stop.open&&this.time>s.stop.since+.5+s.people.indexOf(q)*.65){this.climb(a,dt,s.stop);return;}if(a.moving){a.moving=false;a.away=true;a.y=s.y;return;}}
  if(how==='stroll'){a.go??={back:false,rest:s.people.indexOf(q)*.7+a.phase%2};const g=a.go,to=g.back?q:{x:q.to[0],z:q.to[1]},dx=to.x-a.x,dz=to.z-a.z,d=Math.hypot(dx,dz);if(g.rest>0){g.rest-=dt;a.speed=0;stand(m);}else if(d<.15){g.back=!g.back;g.rest=1+this.rng()*3;}else{const v=q.child?1.6:q.load?1.15:1.45;a.x+=dx/d*Math.min(d,v*dt);a.z+=dz/d*Math.min(d,v*dt);a.yaw+=turn(Math.atan2(dx,dz),a.yaw)*Math.min(1,dt*7);a.speed=v;a.phase+=pace(v,q.child?.68:1)*dt;stride(m,a.phase,.46);}if(q.guard){r.rotation.x=-.9;R.rotation.x=-.45;if(this.time>(a.whistle||0)){if(a.whistle)this.sounds.push('whistle');a.whistle=this.time+9+this.rng()*12;}}if(q.load){L.rotation.x=-2.8;l.rotation.x=-.3;}this.put(a);return;}
  if(how==='cross')return this.cross(a,dt,traffic);
  if(how==='jog'){const u=a.t*(2.7/Math.max(q.r[0],q.r[1]))+q.at,x=s.x+Math.sin(u)*q.r[0],z=s.z+Math.cos(u)*q.r[1];a.yaw=Math.atan2(x-a.x,z-a.z);a.x=x;a.z=z;a.phase+=dt*pace(2.7);a.speed=2.7;stride(m,a.phase,.66);this.put(a);return;}
  if(how==='tag'){const lead=q.n===0,u=this.time*(lead?1.1:1.05)-(lead?0:q.n*.55),wob=Math.sin(this.time*.37)*1.6,x=s.x+Math.sin(u)*(4.2+wob),z=s.z+Math.sin(u*1.7)*3;const dx=x-a.x,dz=z-a.z,d=Math.hypot(dx,dz)||1,v=Math.min(4.4,d*3);a.x+=dx/d*v*dt;a.z+=dz/d*v*dt;a.yaw=Math.atan2(dx,dz);a.speed=v;a.phase+=pace(v,.68)*dt;stride(m,a.phase,.75);if(lead&&Math.sin(this.time*.9)>.6)L.rotation.x=R.rotation.x=-2.7;this.put(a);return;}
  if(how==='football')return this.kick(a,dt);
  if(how==='sweep'){const u=Math.sin(this.time*.22+a.phase)*3.2,yaw=q.yaw+Math.PI/2*Math.sign(Math.cos(this.time*.22+a.phase));a.x=q.x+Math.cos(q.yaw)*u;a.z=q.z-Math.sin(q.yaw)*u;a.yaw+=turn(yaw,a.yaw)*Math.min(1,dt*3);m.body.rotation.x=.32;L.rotation.x=-.75+Math.sin(t*4)*.3;R.rotation.x=-.65+Math.sin(t*4)*.3;l.rotation.x=r.rotation.x=-.5;m.legs[0].rotation.x=Math.sin(t*2)*.18;m.legs[1].rotation.x=-m.legs[0].rotation.x;this.put(a);return;}
  a.speed=0;const sip=Math.max(0,Math.sin(t*.7)),nod=Math.sin(t*1.9)*.05;let bob=0;
  if(how==='tea'||how==='standtea'){L.rotation.x=-.75-sip*.45;l.rotation.x=-.75-sip*1.15;m.face.rotation.x=-sip*.15;if(how==='tea'){R.rotation.x=-.7;}}
  else if(how==='argue'){R.rotation.x=-1+Math.sin(t*3.1)*.35;r.rotation.x=-.9+Math.sin(t*4.3)*.35;L.rotation.x=-.7;m.body.rotation.x=.08+nod;}
  else if(how==='serve'){const busy=Math.sin(t*.45)>-.2;L.rotation.x=busy?-1+Math.sin(t*2.6)*.35:-.2;l.rotation.x=busy?-.7+Math.sin(t*3.4)*.25:-.2;R.rotation.x=busy?-.95+Math.cos(t*2.6)*.3:-.15;r.rotation.x=busy?-.65:-.2;m.face.rotation.x=busy?.25:0;}
  else if(how==='shop'){const point=Math.sin(t*.6)>.35;R.rotation.x=point?-1.25+Math.sin(t*5)*.08:-.1;r.rotation.x=point?-.15:-.2;m.face.rotation.x=.2+nod;m.body.rotation.y=Math.sin(t*.4)*.12;}
  else if(how==='talk'){const mine=Math.sin(t*.55)>0;L.rotation.x=mine?-.55+Math.sin(t*2.7)*.35:-.1;l.rotation.x=mine?-1.15+Math.sin(t*3.6)*.35:-.25;R.rotation.x=mine&&Math.sin(t*.9)>.2?-.6+Math.sin(t*3.2)*.3:-.05;r.rotation.x=mine?-.9:-.2;m.face.rotation.x=nod;m.body.position.y=Math.sin(t*2)*.006;m.legs[0].rotation.x=-.08;m.knees[0].rotation.x=.14;}
  else if(how==='phone'||how==='sitphone'){L.rotation.x=-.7;l.rotation.x=-1.4;m.face.rotation.x=.38;if(how==='phone')m.body.rotation.y=Math.sin(t*.3)*.15;}
  else if(how==='call'){L.rotation.x=-.9;l.rotation.x=-2.15;R.rotation.x=-.4+Math.sin(t*2.2)*.3;r.rotation.x=-.7;const u=Math.sin(this.time*.35+a.phase)*2.2;a.x=q.x+Math.cos(s.yaw)*u;a.z=q.z-Math.sin(s.yaw)*u;const way=s.yaw+Math.PI/2*Math.sign(Math.cos(this.time*.35+a.phase));a.yaw+=turn(way,a.yaw)*Math.min(1,dt*3);a.phase+=dt*.4;for(let k=0;k<2;k++){const w=Math.sin(this.time*3.2+k*Math.PI)*.22;m.legs[k].rotation.x=w;m.knees[k].rotation.x=.12;}}
  else if(how==='paper'){L.rotation.x=R.rotation.x=-.95;l.rotation.x=r.rotation.x=-.75;m.face.rotation.x=.25;m.face.rotation.y=Math.sin(t*.5)*.25;}
  else if(how==='fish'){L.rotation.x=-.85+Math.max(0,Math.sin(t*.35)-.93)*5;l.rotation.x=-.3;m.face.rotation.x=.15;}
  else if(how==='ground'||how==='squat'){L.rotation.x=-.9+Math.sin(t*1.7)*.35;l.rotation.x=-.8;R.rotation.x=-.8+Math.cos(t*1.4)*.25;r.rotation.x=-.9;m.face.rotation.x=.12+nod;}
  else if(how==='cheer'){const up=Math.sin(t*.8)>.1;L.rotation.x=up?-2.7+Math.sin(t*9)*.25:-.2;R.rotation.x=up?-2.7+Math.cos(t*9)*.25:-.2;bob=up?Math.abs(Math.sin(t*7))*.12:0;}
  else if(how==='watch'){L.rotation.x=R.rotation.x=-.55;l.rotation.x=r.rotation.x=-1.75;}
  else if(how==='hail'){L.rotation.x=-2.5+Math.sin(t*4)*.25;l.rotation.x=-.2;m.face.rotation.y=.8;}
  else if(how==='pray'){L.rotation.x=R.rotation.x=-.45;l.rotation.x=r.rotation.x=-1.55;m.face.rotation.x=.3;}
  else if(how==='wait'||how==='look'){m.body.rotation.y=Math.sin(t*.35)*.12;if(how==='look'){R.rotation.x=Math.sin(t*.5)>.5?-1.9:0;r.rotation.x=Math.sin(t*.5)>.5?-1.6:-.1;m.face.rotation.y=.9*Math.sin(t*.3);}}
  if(s.kind==='football'){a.yaw+=turn(Math.atan2(this.ball.position.x-a.x,this.ball.position.z-a.z),a.yaw)*Math.min(1,dt*3);}
  else if(!['paper','look','hail','pray'].includes(how)&&s.kind!=='jummah'&&s.kind!=='prayer')this.glance(a,p,how==='talk'?Math.sin(t*.8)*.35:0);
  this.put(a,bob);
 }
 /** Wait at the crossing for the light, then walk over. Drivers stop for anyone on the road. */
 cross(a,dt,traffic){
  const {q}=a.slot,m=a.m,far=a.go?.far||false;a.go??={far:false,on:false,wait:1+this.rng()*4,u:0};const g=a.go,dir=g.far?1:-1,nx=-1;
  if(!g.on){g.wait-=dt;stand(m);a.yaw+=turn(g.far?Math.PI/2:-Math.PI/2,a.yaw)*Math.min(1,dt*5);m.face.rotation.y=Math.sin(this.time*1.4+a.phase)*1;a.speed=0;
   if(g.wait<=0&&(!q.light||walkSign('x',...q.light,this.lights??this.time))&&!traffic.some(o=>o.kind!=='person'&&Math.abs(o.x-(q.x-11.7))<11&&Math.abs(o.z-a.z)<3.4))g.on=true;}
  else{const v=1.95;g.u=Math.min(1,g.u+v*dt/23.4);a.x=q.x-23.4*(g.far?1-g.u:g.u);a.yaw+=turn(g.far?Math.PI/2:-Math.PI/2,a.yaw)*Math.min(1,dt*6);a.speed=v;a.phase+=pace(v)*dt;stride(m,a.phase,.5);if(g.u<.55){m.arms[g.far?0:0].rotation.x=-1.35;m.elbows[0].rotation.x=-.5;}
   if(g.u>.04&&g.u<.95)this.crossers.push({x:a.x,z:a.z,yaw:a.yaw,speed:v,hz:.4,crossing:true});if(g.u>=1){g.on=false;g.far=!g.far;g.u=0;g.wait=6+this.rng()*12;}}
  const off=Math.abs(a.x-(q.x-11.7));a.y=off>10.95?.22:.09;this.put(a);
 }
 /** Football: the nearest player of each side goes for the ball; the rest keep their places. */
 play(dt,p){
  const s=this.scenes.find(q=>q.kind==='football'),b=this.match;if(!s||near(s,p)>this.reach+20){this.ball.visible=false;b.id='';return;}
  if(b.id!==s.id)Object.assign(b,{id:s.id,x:s.x,z:s.z,vx:1,vz:1.5,y:0,vy:0,next:0});this.ball.visible=true;
  b.x+=b.vx*dt;b.z+=b.vz*dt;b.y+=b.vy*dt;b.vy-=12*dt;if(b.y<0){b.y=0;b.vy=b.vy<-1.5?-b.vy*.45:0;}const k=Math.exp(-(b.y>.05?.15:.75)*dt);b.vx*=k;b.vz*=k;
  if(Math.abs(b.z-s.z)>8.4){if(Math.abs(b.x-s.x)<2.1&&b.y<2.3){this.goal=this.time+3.5;this.sounds.push('goal');Object.assign(b,{x:s.x,z:s.z,vx:0,vz:0,y:0,vy:0,next:this.time+2.5});}else{b.vz*=-.7;b.z=s.z+Math.sign(b.z-s.z)*8.3;}}if(Math.abs(b.x-s.x)>7.8){b.vx*=-.7;b.x=s.x+Math.sign(b.x-s.x)*7.7;}
  this.ball.position.set(b.x,s.y+.15+b.y,b.z);this.ball.rotation.x+=b.vz*dt*5;this.ball.rotation.z-=b.vx*dt*5;
  const team=[[],[]];for(const a of this.list)if(a.slot?.q.pose==='football'&&a.slot.s===s&&!a.crash&&a.m.group.visible)team[a.slot.q.team].push(a);b.chase=team.map(l=>l.sort((m,n)=>near(m,b)-near(n,b))[0]);
 }
 kick(a,dt){
  const {s,q}=a.slot,b=this.match,m=a.m,party=this.time<(this.goal||0),side=q.team?1:-1;
  if(party&&this.time>(b.next||0)-2.5){a.phase+=dt;stand(m);m.arms.forEach((l,i)=>l.rotation.x=-2.7+Math.sin(this.time*8+i+q.n)*.3);this.put(a,Math.abs(Math.sin(this.time*7+q.n))*.16);return;}
  const chasing=b.chase?.[q.team]===a,home={x:s.x+(q.n%5-2)*2.7+(b.x-s.x)*.25,z:s.z+side*(1.6+(q.n%5===4?5.6:(q.n%3)*1.9))+(b.z-s.z)*.35},to=chasing?{x:b.x+b.vx*.18,z:b.z+b.vz*.18}:home,dx=to.x-a.x,dz=to.z-a.z,d=Math.hypot(dx,dz),top=chasing?4.7:2.9,v=Math.min(top,d*2.2);
  if(d>.15){a.x+=dx/d*v*dt;a.z+=dz/d*v*dt;}const look=v>.6?Math.atan2(dx,dz):Math.atan2(b.x-a.x,b.z-a.z);a.yaw+=turn(look,a.yaw)*Math.min(1,dt*8);a.speed=v;a.phase+=pace(v)*dt;v>.4?stride(m,a.phase,Math.min(.85,.35+v*.12)):stand(m);
  if(near(a,b)<.75&&b.y<.8&&this.time>(b.next||0)){b.next=this.time+.55;const shoot=this.rng()<.35||Math.abs(b.z-(s.z-side*8.5))<6,mate=this.list.filter(o=>o!==a&&o.slot?.s===s&&o.slot.q.team===q.team&&o.slot.q.pose==='football'),aim=shoot||!mate.length?{x:s.x+(this.rng()-.5)*4.6,z:s.z-side*8.7}:pick(this.rng,mate),l=Math.hypot(aim.x-b.x,aim.z-b.z)||1,f=shoot?9.5:Math.min(9,3+l*.8);b.vx=(aim.x-b.x)/l*f+(this.rng()-.5)*1.4;b.vz=(aim.z-b.z)/l*f;b.vy=this.rng()<.35?3+this.rng()*2:.6;a.swing=this.time+.25;this.sounds.push('kick');}
  if(this.time<(a.swing||0)){m.legs[1].rotation.x=-1.1;m.knees[1].rotation.x=.1;}this.put(a);
 }
 draw(){this.torches.forEach((t,n)=>{const a=this.list[n],on=a.m.group.visible&&!a.crash&&Boolean(a.slot)&&(this.hour>18.5||this.hour<6);t.visible=on;if(on){t.position.set(a.x+Math.sin(a.yaw+Math.sin(this.time*.9)*.25)*3.1,a.y+.05,a.z+Math.cos(a.yaw+Math.sin(this.time*.9)*.25)*3.1);t.rotation.z=a.yaw;}});for(const a of this.list){a.seen=a.m.group.visible&&inView(a,this.eye,110);if(a.seen){a.m.group.scale.setScalar(a.m.size);a.m.group.updateMatrixWorld(true);}}this.batches.draw(a=>a.seen,a=>isFar(a,this.eye,this.lite?21:44),this.time);}
 /** Children are never something a car can hit: they always get out of the way. */
 obstacles(){return this.list.filter(a=>a.m.group.visible&&!a.crash&&!a.child).map(a=>({x:a.x,z:a.z,hx:.28,hz:.28,kind:'person',actor:a,h:1.8,velocity:{x:Math.sin(a.yaw)*a.speed,z:Math.cos(a.yaw)*a.speed}}));}
 hurl(a,vx,vz,up,spin,fall){if(!a.away){stand(a.m);a.m.held.scale.setScalar(.0001);a.low=0;a.away=true;}a.crash={air:toss(up,spin),vx,vz,fall};}
 impact(k){const a=k.obstacle.actor;if(a.crash||a.child)return null;const t=thrown('person',k.impulse/(k.mass||70)),fall=k.fallen||t.out>3.5;if(t.out<1.2)return {actor:a,kind:'person',fallen:false,broken:false};this.hurl(a,-k.normal.x*t.out,-k.normal.z*t.out,t.up,fall?t.turn*(this.rng()<.5?-1:1):0,fall);this.scare(a,18);return {actor:a,kind:'person',fallen:fall,broken:false};}
 /** A bullet: they fall and stay down for a while. */
 kill(a,yaw,power=3){if(a.child||a.dead)return null;a.chat=a.brawl=a.reel=null;const v=.8+power*.5;this.hurl(a,Math.sin(yaw)*v,Math.cos(yaw)*v,1.1,Math.PI/2*(this.rng()<.5?-1:1),true);a.crash.shot=true;a.dead=this.time||.01;a.speaking=0;this.scare(a,20);return {actor:a,down:true};}
 /** Everyone near a crash or a shot runs from it. */
 scare(o,r=22){let n=0;for(const a of this.list)if(a!==o&&a.m.group.visible&&!a.crash&&near(a,o)<r){a.flee=this.time+2.5+this.rng()*3;a.yaw=Math.atan2(a.x-o.x,a.z-o.z);n++;}return n;}
 strike(a,yaw,power=1,move=null){if(a.crash||a.child)return null;a.chat=null;a.hp-=power;if(move&&a.hp>0)a.reel=reel(yaw,MOVES[move],this.time);if(a.brawl&&a.hp>0){this.scare(a,7);return {actor:a,down:false};}a.brawl=null;if(a.hp<=0){this.hurl(a,Math.sin(yaw)*(2+power),Math.cos(yaw)*(2+power),1.6+power*.5,Math.PI/2,true);a.hp=3;this.scare(a,14);return {actor:a,down:true};}this.scare(a,7);if(move&&this.rng()<.32)a.brawl={until:this.time+14,next:this.time+.6+MOVES[move].stun};else{a.flee=this.time+4;a.yaw=yaw;}return {actor:a,down:false};}
 punch(x,z,yaw,{reach=1.9,power=1,move=null}={}){let hit=null,best=reach;for(const a of this.list){if(!a.m.group.visible||a.crash||a.child)continue;const dx=a.x-x,dz=a.z-z,d=Math.hypot(dx,dz);if(d<best+.15&&(d<.7||(dx*Math.sin(yaw)+dz*Math.cos(yaw))/d>.45)){best=d;hit=a;}}return hit?this.strike(hit,yaw,power,move):null;}
 react(){return pick(this.rng,STILL_SAY);}
 /** What someone close by is saying, or null. */
 overheard(p){const a=this.list.filter(a=>a.m.group.visible&&a.slot&&!a.away&&!a.crash&&!a.child&&GOSSIP[a.slot.s.kind]&&near(a,p)<7).sort((m,n)=>near(m,p)-near(n,p))[0];return a?{actor:a,name:a.name,line:pick(this.rng,GOSSIP[a.slot.s.kind])}:null;}
 fly(a,dt,walls){const c=a.crash;stepToss(c.air,dt);const x=a.x+c.vx*dt,z=a.z+c.vz*dt;if(!pointBlocked(x,z,walls,.4)){a.x=x;a.z=z;}else{c.vx*=-.3;c.vz*=-.3;}const pace=Math.hypot(c.vx,c.vz),k=c.air.landed&&pace?Math.max(0,1-6.8*dt/pace):1;c.vx*=k;c.vz*=k;const q=tossPose(c.air,0),f=c.fall?c.tumble??=falling({yaw:a.yaw,vx:c.vx,vz:c.vz,shot:Boolean(c.shot),rng:this.rng}):null,rise=f&&!a.dead?(c.air.age-c.air.time-2.8)/.8:0;if(!f)a.m.group.rotation.set(0,a.yaw,q.roll);a.m.group.position.set(a.x,a.y+q.y*(c.shot?.2:1)+(f?lay(a.m,f,c.air.age,{yaw:a.yaw,air:c.air,rise}):0),a.z);if(a.dead){if(this.time-a.dead>70||this.time-a.dead>25&&this.eye&&near(a,this.eye)>45){a.dead=0;a.crash=null;a.slot=null;a.away=false;a.hp=3;a.m.group.visible=false;upright(a.m);stand(a.m);}return;}if(c.air.age>c.air.time+(c.fall?3.6:.8)){a.crash=null;a.flee=this.time+4;if(!f)a.yaw=this.rng()*6.3;upright(a.m);stand(a.m);}}
}
/** The people of the villages and of the city behind one face, so the game treats them alike. */
export class Everyone{
 constructor(village,crowd){this.village=village;this.crowd=crowd;this.list=[...village.list,...crowd.list];}
 of(a){return a.crowd?this.crowd:this.village;}
 get sounds(){return this.village.sounds.concat(this.crowd.sounds);}
 update(dt,p,o={}){this.village.update(dt,p,o);this.crowd.update(dt,p,o);}
 obstacles(){return this.village.obstacles().concat(this.crowd.obstacles());}
 impact(k){return this.of(k.obstacle.actor).impact(k);}
 strike(a,yaw,power,move){return this.of(a).strike(a,yaw,power,move);}
 kill(a,yaw,power){return this.of(a).kill(a,yaw,power);}
 punch(...a){return this.village.punch(...a)||this.crowd.punch(...a);}
 react(a){return this.of(a).react(a);}
}
