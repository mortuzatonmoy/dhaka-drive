// The land beyond the city: bridge, village, hills, airport and launch terminal. Pure rules: no DOM or Three.js.
import {ROAD_CENTERS,WORLD_MIN,WORLD_MAX,midOf,seededRandom,clamp} from './city-layout.js?v=dhaka-27';
const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t);};
export const RIVER=84,BANK=WORLD_MIN-RIVER,WEST={x0:BANK-560,x1:BANK,z0:-420,z1:830};
/** The beach south of the village; the sea begins where the sand dips under it. */
export const BEACH={x0:BANK-560,x1:BANK-12,z0:-642,z1:-410},SEA=-.12,SHORE=-568,PIER={x0:BANK-34,x1:BANK+12,z:-500};
export const AIR={x0:WORLD_MAX+20,x1:WORLD_MAX+340,z0:-560,z1:560},RUNWAY={x:WORLD_MAX+255,width:44,z0:-530,z1:530},TAXI=WORLD_MAX+185;
export const JETTIES=[14,16].map(k=>midOf(k)),ROOM={x:9000,z:0};
/** Everywhere a person or car may be; the pieces overlap so the joins are open. */
const PLACES=[
 {x0:WORLD_MIN,x1:WORLD_MAX,z0:WORLD_MIN,z1:WORLD_MAX},{x0:BANK-8,x1:WORLD_MIN+8,z0:-8.5,z1:8.5},WEST,BEACH,{x0:PIER.x0,x1:PIER.x1,z0:PIER.z-5,z1:PIER.z+5},
 {x0:WORLD_MAX-8,x1:AIR.x0+8,z0:-10.5,z1:10.5},AIR,...JETTIES.map(z=>({x0:WORLD_MIN-40,x1:WORLD_MIN+8,z0:z-6,z1:z+6})),
 {x0:ROOM.x-40,x1:ROOM.x+40,z0:ROOM.z-40,z1:ROOM.z+40}
];
export function insideWorld(x,z,r=0){for(const p of PLACES)if(x>=p.x0+r&&x<=p.x1-r&&z>=p.z0+r&&z<=p.z1-r)return true;return false;}
export const sideOf=p=>p.x>ROOM.x-60?'room':p.x>WORLD_MAX?'east':p.x<WORLD_MIN?(Math.abs(p.z)<12||p.x<BANK+16?'west':'jetty'):'city';
export const inCity=p=>p.x>=WORLD_MIN&&p.x<=WORLD_MAX;
// --- Roads outside the city ---------------------------------------------------
function curve(points,step=4){const out=[],q=k=>points[clamp(k,0,points.length-1)];for(let k=0;k<points.length-1;k++){const [a,b,c,d]=[q(k-1),q(k),q(k+1),q(k+2)],n=Math.max(2,Math.round(Math.hypot(c[0]-b[0],c[1]-b[1])/step));for(let s=0;s<n;s++){const t=s/n,f=m=>.5*(2*b[m]+(c[m]-a[m])*t+(2*a[m]-5*b[m]+4*c[m]-d[m])*t*t+(3*b[m]-a[m]-3*c[m]+d[m])*t*t*t);out.push({x:f(0),z:f(1)});}}const e=points.at(-1);out.push({x:e[0],z:e[1]});return out;}
const west=list=>list.map(([u,z])=>[BANK-u,z]);
export const OUTROADS=[
 {kind:'asphalt',width:10,line:curve([[WORLD_MIN,0],[BANK,0],...west([[60,2],[130,8],[230,-20],[330,20],[400,120],[430,230],[410,310],[320,345],[255,410],[310,480],[430,510],[480,600],[400,680],[290,640],[200,700],[110,650],[140,540],[100,430],[125,330],[80,240],[66,130],[74,40],[60,2]])])},
 {kind:'dirt',width:6.5,line:curve(west([[130,8],[150,-80],[110,-180],[190,-270],[300,-300],[390,-220],[345,-110],[230,-20]]))},
 {kind:'dirt',width:6,line:curve(west([[190,-270],[170,-340],[90,-370]]))},{kind:'dirt',width:6,line:curve(west([[345,-110],[440,-60],[500,40]]))},
 {kind:'asphalt',width:16,line:curve([[WORLD_MAX,0],[WORLD_MAX+34,0],[WORLD_MAX+44,30],[WORLD_MAX+44,120],[WORLD_MAX+70,170],[TAXI-14,176]])},
 {kind:'asphalt',width:12,line:curve([[WORLD_MAX+34,0],[WORLD_MAX+44,-40],[WORLD_MAX+44,-230],[WORLD_MAX+90,-280],[TAXI-14,-284]])},
 {kind:'asphalt',width:9,line:curve(west([[170,-340],[182,-408],[250,-466],[360,-486],[470,-474],[535,-450]]))},
 {kind:'asphalt',width:8,line:curve(west([[182,-408],[120,-452],[60,-492],[26,-500]]))}
];
const near=(line,x,z)=>{let best=Infinity,k=0;for(let n=0;n<line.length;n++){const d=(line[n].x-x)**2+(line[n].z-z)**2;if(d<best){best=d;k=n;}}return {d:Math.sqrt(best),k};};
// --- Hills --------------------------------------------------------------------
const wild=(x,z)=>{const u=BANK-x;return Math.max(0,(18+13*Math.sin(x*.0171+1.3)*Math.cos(z*.0133)+7*Math.sin(x*.039)*Math.sin(z*.035+.6)+2.5*Math.sin(x*.09+z*.07))*smooth(205,360,z)*smooth(0,70,u));};
const CELL=5,NX=Math.round((WEST.x1-WEST.x0)/CELL)+1,NZ=Math.round((WEST.z1-WEST.z0)/CELL)+1;
/** Road heights: the natural slope, smoothed, and never steeper than one in seven. */
(()=>{const r=OUTROADS[0].line,raw=r.map(p=>p.x>BANK?0:wild(p.x,p.z)),n=r.length;for(let k=0;k<n;k++){let s=0,c=0;for(let q=-16;q<=16;q++){const v=raw[k+q];if(v!==undefined){s+=v;c++;}}r[k].y=r[k].z<195?0:s/c;}
 for(let pass=0;pass<4;pass++){for(let k=1;k<n;k++){const d=Math.hypot(r[k].x-r[k-1].x,r[k].z-r[k-1].z)*.145;r[k].y=clamp(r[k].y,r[k-1].y-d,r[k-1].y+d);}for(let k=n-2;k>=0;k--){const d=Math.hypot(r[k].x-r[k+1].x,r[k].z-r[k+1].z)*.145;r[k].y=clamp(r[k].y,r[k+1].y-d,r[k+1].y+d);}}})();
export const TERRAIN={cell:CELL,nx:NX,nz:NZ,h:(()=>{const h=new Float32Array(NX*NZ),road=OUTROADS[0].line.filter(p=>p.x<BANK+5),buckets=new Map();for(const p of road){const k=Math.floor(p.x/40)+':'+Math.floor(p.z/40);(buckets.get(k)||buckets.set(k,[]).get(k)).push(p);}
 for(let j=0;j<NZ;j++){const z=WEST.z0+j*CELL;if(z<190)continue;for(let i=0;i<NX;i++){const x=WEST.x0+i*CELL,a=Math.floor(x/40),b=Math.floor(z/40);let d=1e9,y=0;for(let q=-1;q<=1;q++)for(let w=-1;w<=1;w++)for(const p of buckets.get((a+q)+':'+(b+w))||[]){const e=(p.x-x)**2+(p.z-z)**2;if(e<d){d=e;y=p.y;}}d=Math.sqrt(d);const t=smooth(11,36,d);h[j*NX+i]=y*(1-t)+wild(x,z)*t;}}return h;})()};
/** Ground level at any point: zero in the city, a hump on the bridge, real hills to the north-west. */
export function groundHeight(x,z){
 if(x>=WORLD_MIN)return 0;if(z<WEST.z0)return x>BANK-12?(x<BANK+13&&Math.abs(z-PIER.z)<6?.16:0):z<SHORE+6?-(SHORE+6-z)*.017:0;if(x>BANK)return Math.abs(z)<12?2.3*(1-Math.cos((WORLD_MIN-x)/RIVER*Math.PI*2)):0;
 const fx=clamp((x-WEST.x0)/CELL,0,NX-1.001),fz=clamp((z-WEST.z0)/CELL,0,NZ-1.001),i=Math.floor(fx),j=Math.floor(fz),u=fx-i,v=fz-j,h=TERRAIN.h,k=j*NX+i;
 return u+v<=1?h[k]+(h[k+1]-h[k])*u+(h[k+NX]-h[k])*v:h[k+NX+1]+(h[k+NX]-h[k+NX+1])*(1-u)+(h[k+1]-h[k+NX+1])*(1-v);
}
/** Uphill steepness along a heading. */
export const gradeAt=(x,z,yaw)=>{const s=Math.sin(yaw)*1.5,c=Math.cos(yaw)*1.5;return (groundHeight(x+s,z+c)-groundHeight(x-s,z-c))/3;};
export function nearestOutroad(p){let best=null;for(const r of OUTROADS){const {d,k}=near(r.line,p.x,p.z);if(!best||d<best.d){const a=r.line[Math.max(0,k-1)],b=r.line[Math.min(r.line.length-1,k+1)];best={d,x:r.line[k].x,z:r.line[k].z,yaw:Math.atan2(b.x-a.x,b.z-a.z),road:r};}}return best;}
const clearOf=(x,z,room)=>OUTROADS.every(r=>r.line.every(p=>Math.hypot(p.x-x,p.z-z)>room+r.width/2));
/** Homes, fields, trees and parked things, fixed for every visit. */
export const LAND=(()=>{
 const rng=seededRandom(5521),houses=[],fields=[],trees=[],doors=[],slots=[],obstacles=[],solid=(x,z,hx,hz,kind,h)=>obstacles.push({x,z,hx,hz,kind,h:h??(kind==='tree'?groundHeight(x,z)+6:kind==='water'?0:3.8)});
 for(const r of OUTROADS.slice(1,4))for(let k=5;k<r.line.length-3;k+=6){if(rng()<.2)continue;const p=r.line[k],q=r.line[k+1],yaw=Math.atan2(q.x-p.x,q.z-p.z),side=rng()<.5?-1:1,off=12+rng()*5,x=p.x+Math.cos(yaw)*side*off,z=p.z-Math.sin(yaw)*side*off;if(!clearOf(x,z,6.5)||x<WEST.x0+12||x>BANK-14||houses.some(h=>Math.hypot(h.x-x,h.z-z)<15))continue;
  // Houses stand square to the map so their walls can be solid boxes; the door looks to the road.
  const dx=p.x-x,dz=p.z-z,face=Math.abs(dx)>Math.abs(dz)?(dx>0?Math.PI/2:-Math.PI/2):(dz>0?0:Math.PI),turned=Math.abs(Math.sin(face))>.5,w=7+rng()*2,d=5;houses.push({x,z,yaw:face,w,d,tint:Math.floor(rng()*5)});solid(x,z,(turned?d:w)/2,(turned?w:d)/2);doors.push({x:x+Math.sin(face)*(d/2+.9),z:z+Math.cos(face)*(d/2+.9),yaw:face,room:'tin',seed:houses.length});}
 // The weekly market: the open ground nearest the bridge that has room for it beside a village road.
 const haat=(()=>{let best=null;for(const r of OUTROADS.slice(1,4))for(let k=4;k<r.line.length-4;k++)for(const s of [-1,1]){const p=r.line[k],q=r.line[k+1],yaw=Math.atan2(q.x-p.x,q.z-p.z),off=r.width/2+17,x=p.x+Math.cos(yaw)*s*off,z=p.z-Math.sin(yaw)*s*off,d=Math.hypot(x-BANK,z);if(x>BANK-45||x<WEST.x0+30||z>170||z<WEST.z0+30||best&&d>=best.d||!clearOf(x,z,14)||houses.some(h=>Math.hypot(h.x-x,h.z-z)<23)||groundHeight(x,z)!==0)continue;best={x,z,d,name:'গ্রামের হাট',stalls:[]};}
  const goods=['veg','fish','veg','sacks','pots','coop','pots','coop'],tones=['#d8cba8','#3f7fb0','#c9a35a','#c8402f','#d8cba8','#e0a62b','#2f8a5c','#c9a35a'];goods.forEach((g,n)=>{const row=n<4?-1:1,open=n>3&&n!==5,x=best.x-9+(n%4)*6,z=best.z+row*4.6;best.stalls.push({x,z,yaw:row<0?0:Math.PI,goods:g,open,c:tones[n]});solid(x,z,open?1.6:1.75,open?.7:1.1,undefined,open?.6:2.5);});return best;})();
 for(let x=WEST.x0+24;x<BANK-24;x+=36)for(let z=WEST.z0+20;z<190;z+=28){if(!clearOf(x,z,19)||Math.abs(x-haat.x)<33&&Math.abs(z-haat.z)<24||houses.some(h=>Math.abs(h.x-x)<24&&Math.abs(h.z-z)<20))continue;const n=rng();fields.push({x,z,w:33,d:25,kind:n<.55?'rice':n<.75?'gold':n<.88?'mustard':n<.94?'pond':'soil'});if(fields.at(-1).kind==='pond')solid(x,z,15,11,'water');}
 for(let n=0;n<520;n++){const x=WEST.x0+6+rng()*(BANK-WEST.x0-12),z=WEST.z0+6+rng()*(WEST.z1-WEST.z0-12),hill=z>215;if(!clearOf(x,z,hill?5:3)||Math.hypot(x-haat.x,z-haat.z)<16||houses.some(h=>Math.hypot(h.x-x,h.z-z)<7)||fields.some(f=>Math.abs(f.x-x)<f.w/2+.8&&Math.abs(f.z-z)<f.d/2+.8))continue;trees.push({x,z,s:.8+rng()*.8,palm:!hill&&rng()<.35});solid(x,z,.35,.35,'tree');}
 const E=WORLD_MAX;solid(E+88,60,14,46,undefined,10);doors.push({x:E+73,z:60,yaw:-Math.PI/2,room:'terminal',seed:1});solid(E+74,-70,4,4,undefined,30);
 const hangars=[-390,-340,-450].map(z=>({x:E+95,z}));for(const h of hangars)for(const s of [-1,1])solid(h.x,h.z+s*18,20,1,undefined,13);for(const h of hangars)solid(h.x-20,h.z,1,18,undefined,13);
 const planes=[-190,-120,-20,60,130].map((z,k)=>({x:E+140,z,yaw:Math.PI/2,tint:k}));for(const p of planes)solid(p.x,p.z,14,1.9,undefined,5.4);
 for(let k=0;k<12;k++)slots.push({x:E+31,z:36+k*5.2,yaw:Math.PI/2,seed:900+k});
 slots.push({x:E+122,z:-262,yaw:0,seed:920,kind:'heli'},{x:TAXI,z:-330,yaw:0,seed:921,kind:'plane'},{x:E+122,z:200,yaw:0,seed:922,kind:'heli'});
 // The seaside: hotels, a row of palms, umbrellas and stalls.
 const beach={hotels:[],umbrellas:[],stalls:[]};for(const [u,z,w,h,c]of [[300,-438,34,24,'#e9dcc0'],[424,-436,28,31,'#cfe3e4']]){const x=BANK-u;beach.hotels.push({x,z,w,h,c});solid(x,z,w/2,7,undefined,h);doors.push({x,z:z-8,yaw:Math.PI,room:'lobby',seed:u});}
 for(let u=36;u<545;u+=19){const x=BANK-u,z=-512-rng()*9;if(!clearOf(x,z,3))continue;trees.push({x,z,s:.95+rng()*.45,palm:true});solid(x,z,.35,.35,'tree');}
 for(let u=70;u<520;u+=13)if(rng()<.8)beach.umbrellas.push({x:BANK-u,z:-534-rng()*20,tint:Math.floor(rng()*5)});
 for(const u of [110,205,395,490]){const x=BANK-u,z=-520;beach.stalls.push({x,z});solid(x,z,2.2,1.4,undefined,2.8);}
 slots.push({x:BANK-512,z:-520,yaw:0,seed:930,kind:'heli'});[[148,'horse'],[152.5,'horse'],[262,'quad'],[266,'quad'],[350,'horse'],[438,'quad'],[442,'horse']].forEach(([u,kind],k)=>slots.push({x:BANK-u,z:-528,yaw:Math.PI,seed:960+k,kind}));for(let k=0;k<5;k++)slots.push({x:BANK-336-k*3.4,z:-460,yaw:Math.PI,seed:940+k});
 return {haat,houses,fields,trees,doors,slots,obstacles,hangars,planes,beach};
})();
const GRID=(()=>{const m=new Map();for(const o of LAND.obstacles){const a=Math.floor((o.x-o.hx)/60),b=Math.floor((o.x+o.hx)/60),c=Math.floor((o.z-o.hz)/60),d=Math.floor((o.z+o.hz)/60);for(let i=a;i<=b;i++)for(let j=c;j<=d;j++){const k=i+':'+j;(m.get(k)||m.set(k,[]).get(k)).push(o);}}return m;})();
export function landObstacles(x,z){const i=Math.floor(x/60),j=Math.floor(z/60),out=new Set();for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(const o of GRID.get((i+a)+':'+(j+b))||[])out.add(o);return [...out];}
export const outName=p=>{const s=sideOf(p);if(s==='east')return Math.abs(p.x-RUNWAY.x)<30?'রানওয়ে':'বিমানবন্দর';if(s==='jetty')return 'লঞ্চঘাট';if(p.z<WEST.z0)return p.x>BANK-34?'সৈকত ঘাট':'নীল সাগর সৈকত';if(p.x>BANK)return 'বুড়ি নদীর সেতু';return Math.hypot(p.x-LAND.haat.x,p.z-LAND.haat.z)<24?LAND.haat.name:p.z>215?'সবুজ পাহাড়':'নদীর ওপারের গ্রাম';};
// --- Moving things on fixed timetables ------------------------------------------
/** The airliner takes off, comes back and lands, over and over. */
export function planeAt(time){const t=((time%110)+110)%110,span=RUNWAY.z1-RUNWAY.z0-60;if(t<34){const u=t/34,z=RUNWAY.z0+30+span*1.5*u*u,air=Math.max(0,u-.62)/.38;return {x:RUNWAY.x,z,y:air*air*95,pitch:-Math.min(.24,air*.6),yaw:0,visible:true};}if(t<62)return {x:RUNWAY.x,z:0,y:200,pitch:0,yaw:0,visible:false};if(t<96){const u=(t-62)/34,v=1-u,z=RUNWAY.z0+30+span*(1-1.5*v*v),air=Math.max(0,v-.62)/.38;return {x:RUNWAY.x,z,y:air*air*95,pitch:-air*.08,yaw:0,visible:true};}return {x:RUNWAY.x,z:RUNWAY.z0+30+span,y:0,pitch:0,yaw:0,visible:t<100};}
