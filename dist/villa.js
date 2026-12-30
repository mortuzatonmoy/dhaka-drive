// Inside the big houses: a hall with stairs on both sides, four rooms to a floor, two floors or three. Pure, like interiors.js.
// Every piece belongs to a storey (lvl), so the scene can lift off the ones above the player's head.
import {FOOT} from './decor.js?v=dhaka-26';
import {seededRandom} from './city-layout.js?v=dhaka-26';
export const STOREY=3.3,HALF_W=9,HALF_D=7,HALL=3;
/** The flights: which strip they climb along, from which storey, and which way. */
export const FLIGHTS=[{x0:1.5,x1:2.92,z0:-2.6,z1:3,from:0},{x0:-2.92,x1:-1.5,z0:3,z1:-2.6,from:1}];
export const storeyOf=y=>Math.max(0,Math.round(y/STOREY));
/** How high the floor is here for somebody already at height y. */
export function villaFloor(room,x,z,y=0){for(const f of FLIGHTS){if(f.from+1>=room.floors||x<f.x0||x>f.x1||z<Math.min(f.z0,f.z1)||z>Math.max(f.z0,f.z1))continue;const h=(f.from+(z-f.z0)/(f.z1-f.z0))*STOREY;if(Math.abs(h-y)<1.25)return h;}return Math.min(room.floors-1,storeyOf(y))*STOREY;}
const R=Math.PI/2,pick=(l,r)=>l[Math.floor(r()*l.length)];
export function makeVilla(kind,seed=1,stairs=null){
 const floors=kind==='villa3'?3:2,rng=seededRandom(seed*6151+floors*97),W=HALF_W,D=HALF_D,H=STOREY,boxes=[],glows=[],solids=[],people=[],spots=[],props=[],walls=[],floorsheets=[];rng();
 const tone=pick([{wood:'#6a4230',cream:'#f1e8d6',cloth:'#7a2f3a',metal:'#c79a3c'},{wood:'#8a6a4a',cream:'#eef0ea',cloth:'#2f5f6f',metal:'#aeb6b8'},{wood:'#4a3226',cream:'#efe4cc',cloth:'#3f6a4a',metal:'#c79a3c'}],rng);
 const b=(l,w,h,d,x,y,z,c)=>boxes.push({w,h,d,x,y:l*H+y,z,c,lvl:l}),glow=(l,w,h,d,x,y,z,c)=>glows.push({w,h,d,x,y:l*H+y,z,c,lvl:l}),solid=(l,x,z,hx,hz)=>solids.push({x,z,hx,hz,lvl:l}),spot=(l,x,z,deed)=>spots.push({x,z,deed,lvl:l}),
 put=(l,kind,x,z,yaw=0,c,o={})=>{const f=FOOT[kind],t=Math.abs(Math.sin(yaw))>.7,{y=0,...rest}=o;props.push({kind,x,y:l*H+y,z,yaw,c,lvl:l,...rest});if(f&&!y&&!o.free)solid(l,x,z,t?f[1]:f[0],t?f[0]:f[1]);},
 man=(l,x,z,yaw,c,o={})=>{people.push({x,z,yaw,c,lvl:l,...o,low:l*H+(o.seated?o.low??-.25:0)});if(!o.seated&&!o.to)solid(l,x,z,.28,.28);},
 floor=(l,x0,x1,z0,z1,style)=>floorsheets.push({x0,x1,z0,z1,y:l*H,lvl:l,style});
 /** A wall inside the house with doorways left open: along x or z at c, from a to b. */
 const wall=(l,axis,c,a,b,doors)=>{const id=walls.length,parts=[],q=(u0,u1,y0,y1,t,col)=>u1-u0>.02&&parts.push(axis==='z'?{w:t,h:y1-y0,d:u1-u0,x:c,y:l*H+(y0+y1)/2,z:(u0+u1)/2,c:col}:{w:u1-u0,h:y1-y0,d:t,x:(u0+u1)/2,y:l*H+(y0+y1)/2,z:c,c:col});let from=a;const run=(u0,u1)=>{q(u0,u1,0,H-.22,.16,tone.cream);q(u0,u1,0,.14,.2,tone.wood);q(u0,u1,.95,1,.18,'#d9cdb2');if(u1-u0>.1)solids.push(axis==='z'?{x:c,z:(u0+u1)/2,hx:.08,hz:(u1-u0)/2,lvl:l}:{x:(u0+u1)/2,z:c,hx:(u1-u0)/2,hz:.08,lvl:l});};
  for(const at of [...doors].sort((m,n)=>m-n)){run(from,at-.75);from=at+.75;q(at-.75,at+.75,2.25,H-.22,.16,tone.cream);for(const s of [-1,1])q(at+s*.75-.06,at+s*.75+.06,0,2.3,.26,tone.wood);q(at-.85,at+.85,2.22,2.36,.28,tone.wood);
   // The leaf stands open against the wall.
   const leaf=at+.78+.42;parts.push(axis==='z'?{w:.05,h:2.15,d:.82,x:c+.14,y:l*H+1.08,z:leaf,c:tone.wood}:{w:.82,h:2.15,d:.05,x:leaf,y:l*H+1.08,z:c+.14,c:tone.wood});}
  run(from,b);walls.push({id,axis,c,a,b,lvl:l,parts});return id;};
 const hang=(l,id,kind,x,z,yaw,c,y)=>put(l,kind,x,z,yaw,c,{y,flat:true,wall:id});
 for(let l=0;l<floors;l++){
  const y=l*H;
  // The slab, open over the flight that comes up from below.
  if(l){const f=FLIGHTS[l-1],x0=Math.min(f.x0,f.x1),x1=Math.max(f.x0,f.x1),slab=(a,c,e,g)=>b(l,c-a,.22,g-e,(a+c)/2,-.115,(e+g)/2,'#e6dcc6');slab(-W,x0,-D,D);slab(x1,W,-D,D);slab(x0,x1,-D,-2.6);slab(x0,x1,3,D);
   // Railing round the opening.
   const inner=x0>0?x0:x1,far=x0>0?-2.6:3;for(let z=-2.6;z<=3.01;z+=.4)b(l,.045,.95,.045,inner,.47,z,'#f4ecd8');b(l,.08,.07,5.7,inner,.98,.2,tone.wood);for(let x=x0;x<=x1+.01;x+=.35)b(l,.045,.95,.045,x,.47,far,'#f4ecd8');b(l,x1-x0,.07,.08,(x0+x1)/2,.98,far,tone.wood);solid(l,(x0+x1)/2,far,(x1-x0)/2,.06);solid(l,inner,.2,.06,2.8);}
  if(l<floors-1){const f=FLIGHTS[l],n=18,x=(f.x0+f.x1)/2,inner=f.x0>0?f.x0:f.x1,run=(f.z1-f.z0)/n;for(let k=0;k<n;k++){const h=H*(k+1)/n,z=f.z0+run*(k+.5);b(l,1.38,.05,Math.abs(run)+.05,x,h-.025,z,tone.wood);b(l,1.34,H/n,.03,x,h-H/n/2-.03,z-run/2,'#f4ecd8');b(l,.8,.014,Math.abs(run)+.03,x,h+.007,z,tone.cloth);b(l,.04,.92,.04,inner,h+.46,z,'#f4ecd8');}
   props.push({kind:l?'railback':'railup',x:inner,y,z:f.z0,yaw:0,c:tone.wood,lvl:l});solid(l,x,f.z1,.7,.06);solid(l,inner,.2,.06,2.8);}
  // Outer walls with windows, the front door on the ground floor.
  for(const s of [-1,1])for(const z of [-3.6,3.6])put(l,'window',s*(W-.1),z,-s*R,tone.cloth,{y:1.72});
  for(const s of [-1,1])for(const e of [-1,1])if(l<2||s>0||e>0)put(l,'window',s*6,e*(D-.1),e>0?Math.PI:0,tone.cloth,{y:1.72,back:true});
  const L=wall(l,'z',-HALL,-D,D,[-4.7,4.6]),Q=wall(l,'z',HALL,-D,D,[-4.7,4.6]),ml=wall(l,'x',0,-W,-HALL,[-6]),mr=wall(l,'x',0,HALL,W,[6]);
  floor(l,-HALL,HALL,-D,D,l?['planks','#a9744a','#84542f']:['marble','#f3eee4','#cbb9a0']);
  if(l<floors&&l)put(l,'chandelier',0,-4.6,0,undefined,{y:2});
  if(!l){
   put(0,'chandelier',0,-3.6,0,undefined,{y:2});put(0,'rug',0,-4.4,R,tone.cloth);put(0,'urn',-2.45,-6.4,0,tone.metal);put(0,'urn',2.45,-6.4,0,tone.metal);put(0,'grandclock',-2.72,-1.2,-R,tone.wood);put(0,'console',-2.75,1.4,-R,tone.wood);hang(0,L,'mirror',-2.9,1.4,-R,undefined,1.75);put(0,'plant',-2.5,6.4,0);put(0,'rug',0,5.2,0,tone.cloth);hang(0,L,'canvas',-2.9,-3,-R,'#7a9a5a',1.95);
   // Living room, dining room, kitchen, library.
   floor(0,-W,-HALL,-D,0,['fancy','#d9c6a4','#7a4a3a']);put(0,'rug',-6,-3.6,0,tone.cloth);put(0,'sofa',-6,-1.6,0,pick(['#8a5f6a','#5f7f8a','#a5633f'],rng));put(0,'coffee',-6,-3.3,0,tone.wood);put(0,'tv',-6,-6.6,Math.PI,tone.wood);put(0,'armchair',-8.3,-3.4,-R,tone.cloth);put(0,'piano',-3.75,-2.2,R,'#17191b');put(0,'floorlamp',-8.6,-.6,0);put(0,'chandelier',-6,-3.4,0,undefined,{y:2.05});hang(0,ml,'canvas',-7.8,-.1,0,'#5f8a9a',1.95);
   floor(0,-W,-HALL,0,D,['planks','#9a6a42','#74492c']);put(0,'dining',-6.1,3.5,0,tone.wood);put(0,'chandelier',-6.1,3.5,0,undefined,{y:1.95});put(0,'vitrine',-8.6,1.1,-R,tone.wood);put(0,'console',-7.6,6.6,0,tone.wood);put(0,'planter',-3.5,1.1,0,'#5a6a6c');put(0,'candles',-6.1,3.5,0,undefined,{y:.78});hang(0,ml,'canvas',-7.8,.1,Math.PI,'#a07a4a',1.95);
   floor(0,HALL,W,0,D,['tiles','#eef0ec','#c9d2d0']);put(0,'kitchen',6.2,D-.4,0,pick(['#7fa08a','#6f8fa0','#c98a5a'],rng));put(0,'fridge',8.45,5.6,R,'#d9e2e2');put(0,'island',6,3.2,0,tone.wood);put(0,'washer',8.6,1.6,R);put(0,'gas',3.45,6.5,0);put(0,'pendant',5.3,3.2,0,'#d9a441',{y:2.1});put(0,'pendant',6.7,3.2,0,'#d9a441',{y:2.1});
   floor(0,HALL,W,-D,0,['planks','#8a5636','#653a22']);put(0,'bookcase',8.72,-1.5,R,tone.wood);put(0,'bookcase',8.72,-5.7,R,tone.wood);put(0,'desk',6.2,-3.4,Math.PI,tone.wood);put(0,'officechair',6.2,-4.3,Math.PI,'#2a3a4a');put(0,'globe',3.7,-6.3,0);put(0,'armchair',3.9,-1.2,2.4,tone.cloth);put(0,'rug',6,-3.4,0,'#2f6b57');put(0,'floorlamp',3.5,-.5,0);hang(0,mr,'canvas',8,-.1,0,'#7a6a3a',1.95);
   man(0,-6.4,-1.72,Math.PI,'#5d8e9b',{seated:true,low:-.13});man(0,6.1,5.75,0,'#c0597d',{act:'serve',look:1});man(0,-5.4,-1.72,Math.PI,'#98749e',{seated:true,low:-.13,look:1});man(0,1.6,-5.9,.4,'#39505a');
   spot(0,6,4.45,'water');spot(0,-4.6,-2.2,'piano');spot(0,7.7,-3.4,'read');spot(0,-6.1,1.7,'feast');}
  if(l===1){
   put(1,'rug',0,-4.6,R,tone.cloth);put(1,'console',0,-6.65,Math.PI,tone.wood);put(1,'urn',-2.4,-6.4,0,tone.metal);put(1,'plant',2.4,-6.3,0);put(1,'sofa',0,6.1,0,tone.cloth);hang(1,Q,'canvas',2.9,5.9,R,'#6f8a4a',1.95);hang(1,L,'photos',-2.9,-1,-R,undefined,1.9);
   // Master bedroom, bathroom, children's room, family room.
   floor(1,-W,-HALL,-D,0,['carpet','#8a6a5a','#c7a98a']);put(1,'canopybed',-6.2,-4.7,Math.PI,tone.cloth);put(1,'lamp',-7.75,-6.6,Math.PI,tone.wood);put(1,'lamp',-4.6,-6.6,Math.PI,tone.wood);put(1,'wardrobe',-8.5,-1.25,-R,tone.wood);put(1,'dresser',-3.5,-2.5,R,tone.wood);put(1,'armchair',-7.1,-.85,-.5,tone.cloth);put(1,'chandelier',-6,-2.6,0,undefined,{y:2.1});
   floor(1,-W,-HALL,0,D,['tiles','#eaf3f2','#9fc4c0']);put(1,'tub',-6.75,5.6,0);put(1,'shower',-8.35,1.1,-R);put(1,'toilet',-8.5,3.7,-R);put(1,'basin',-4.05,D-.34,0,tone.wood);put(1,'rug',-6,3.5,0,'#7fb0b8',{free:true});put(1,'plant',-3.55,1.1,0);
   floor(1,HALL,W,-D,0,['planks','#c49a6a','#a57c4c']);put(1,'bed',7.4,-4.95,Math.PI,pick(['#3678c2','#d0568f','#2f9d72'],rng));put(1,'toys',5,-5.7,0,undefined,{free:true});put(1,'desk',4.3,-.65,0,'#c98a5a');put(1,'officechair',4.3,-1.55,0,'#3678c2');put(1,'bookcase',8.72,-1.4,R,'#c98a5a');put(1,'rug',5.3,-3.6,0,'#d9a441',{free:true});put(1,'globe',5.4,-.55,0);
   floor(1,HALL,W,0,D,['carpet','#5f7a7a','#8fa8a0']);put(1,'sofa',6,1,Math.PI,pick(['#a5633f','#6a7f5a','#5f7f8a'],rng));put(1,'coffee',6,2.6,0,tone.wood);put(1,'tv',6,6.55,0,tone.wood);put(1,'fishtank',8.55,3.4,R);put(1,'cat',4.9,4.4,.4,undefined,{free:true});put(1,'pendant',6,2.8,0,'#d9a441',{y:2.1});put(1,'planter',3.5,6.4,0,'#5a6a6c');
   man(1,4.3,-1.52,0,'#d0a046',{seated:true,act:'type'});man(1,6.5,.88,0,'#bd684f',{seated:true,low:-.13});
   spot(1,-6.2,-2.3,'rest');spot(1,-6.6,4.6,'bath');spot(1,6,4.6,'watch');}
  if(l===2){
   put(2,'rug',0,-4.6,R,tone.cloth);put(2,'planter',0,-6.5,Math.PI,'#5a6a6c');put(2,'plant',2.4,6.3,0);put(2,'console',-.2,6.65,0,tone.wood);hang(2,Q,'photos',2.9,0,R,undefined,1.9);
   // Home cinema, gymnasium, billiards, guest room.
   floor(2,-W,-HALL,-D,0,['carpet','#4a1f2a','#7a3a44']);glow(2,4.6,2.3,.05,-6,1.75,-6.86,'#cfe6ff');b(2,4.9,2.6,.06,-6,1.75,-6.9,'#14181c');for(const x of [-7.6,-6,-4.4])for(const z of [-3.6,-1.5])put(2,'armchair',x,z,0,'#7a2f3a');put(2,'floorlamp',-8.6,-.5,0);
   floor(2,-W,-HALL,0,D,['tiles','#3a4448','#2f383c']);put(2,'treadmill',-7.6,5.4,0);put(2,'treadmill',-5.9,5.4,0);put(2,'weights',-8.4,2,-R);put(2,'mat',-4.7,2.2,0,'#2f6f92',{free:true});put(2,'water',-3.6,6.5,0);
   floor(2,HALL,W,-D,0,['planks','#7e4f31','#5a361f']);put(2,'billiard',6,-3.6,0,tone.wood);put(2,'pendant',5.2,-3.6,0,'#2f7f5a',{y:2});put(2,'pendant',6.8,-3.6,0,'#2f7f5a',{y:2});put(2,'vitrine',8.6,-1.1,R,tone.wood);put(2,'armchair',3.8,-1.2,2.4,tone.cloth);
   floor(2,HALL,W,0,D,['planks','#b5814f','#8c5a35']);put(2,'bed',6.2,4.7,0,'#4f8f7a');put(2,'lamp',4.75,6.6,0,tone.wood);put(2,'wardrobe',8.5,1.4,R,tone.wood);put(2,'dresser',3.5,2.2,-R,tone.wood);put(2,'rug',6.2,1.9,0,tone.cloth);
   man(2,-5.9,5.55,Math.PI,'#579782',{act:'serve'});man(2,4.4,-5.3,.9,'#5d8e9b');
   spot(2,-6,-2.55,'theatre');spot(2,-6.7,3.9,'gym');spot(2,6.2,2.5,'rest');spot(2,6,-1.7,'billiard');}
 }
 if(stairs)spots.push({x:0,z:4.7,deed:'roof',lvl:floors-1});
 // The front wall leaves room for the door; the other three stand all round.
 for(let l=0;l<floors;l++){solid(l,W+.1,0,.12,D);solid(l,-W-.1,0,.12,D);solid(l,0,D+.1,W,.12);if(l)solid(l,0,-D-.1,W,.12);else for(const s of [-1,1])solid(0,s*(W/2+.5),-D-.1,W/2-.5,.12);}solid(0,0,-D-.6,1.4,.1);
 return {kind,villa:true,floors,w:W*2,d:D*2,high:floors*H,floor:['marble','#f3eee4','#cbb9a0'],wall:pick([['paper','#efe4cc','#8f7a62'],['panel','#ece6d8','#7a5238'],['plaster','#e8ece4','#8fa39a']],rng),tone,boxes,glows,solids,people,spots,props,walls,floorsheets,entry:{x:0,z:-D+1.1}};
}
/** Does this wall stand between the eye and the player? Then it is cut low so that one can see in. */
export function between(w,eye,p){const [e,q,eu,pu]=w.axis==='z'?[eye.x,p.x,eye.z,p.z]:[eye.z,p.z,eye.x,p.x];if((e-w.c)*(q-w.c)>=0)return false;const t=(w.c-e)/(q-e),u=eu+(pu-eu)*t;return u>w.a-.9&&u<w.b+.9;}
