// Ishwardi, Pabna, at true scale from OpenStreetMap: roads, buildings, water, railway and places. Pure rules: no DOM or Three.js.
import D from './ish-data.js?v=dhaka-10';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),pts=a=>{const out=[];for(let k=0;k<a.length;k+=2)out.push({x:a[k]/10,z:a[k+1]/10});return out;};
export const seeded=seed=>{let s=(seed*2654435761)>>>0||1;return()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296;};};
/** The surveyed area, plus the strip that carries the two bridges to the far bank. */
export const BOUNDS=D.bounds,BEYOND=D.beyond,FAR={x0:BOUNDS.x0,x1:BEYOND.x1,z0:BOUNDS.z0,z1:BOUNDS.z1},ROOM_X=9000;
export const inArea=(x,z,r=0)=>x>=BOUNDS.x0+r&&x<=BOUNDS.x1-r&&z>=BOUNDS.z0+r&&z<=BOUNDS.z1-r||x>=BEYOND.x0&&x<=BEYOND.x1-r&&z>=BEYOND.z0+r&&z<=BEYOND.z1-r;
/** 0 trunk, 1 primary, 2 secondary, 3 tertiary, 4 unclassified, 5 residential, 6 living street, 7 service, 8 track, 9 path. */
export const WIDTHS=[12,11,10,9,7.6,6.4,5.8,5.2,4,2.4];
const measure=line=>{const at=[0];for(let k=1;k<line.length;k++)at.push(at[k-1]+Math.hypot(line[k].x-line[k-1].x,line[k].z-line[k-1].z));return at;};
export const NODES=pts(D.nodes);
export const EDGES=D.edges.map(([a,b,kind,name,bridge,line],id)=>{const l=pts(line),at=measure(l);const wide=!(bridge&&kind===0&&at.at(-1)>1000);return {id,a,b,kind,width:wide?WIDTHS[kind]:8,oneway:!wide,name:name?D.names[name-1]:'',bridge:Boolean(bridge),line:l,at,len:at.at(-1)};});
export const LINKS=(()=>{const out=NODES.map(()=>[]);for(const e of EDGES){out[e.a].push(e.id);if(e.b!==e.a)out[e.b].push(e.id);}return out;})();
/** Point and heading along an edge, s metres from its a end. */
export function along(e,s){const {at,line,len}=e;s=clamp(s,0,len);let a=0,b=at.length-1;while(a<b){const m=(a+b+1)>>1;if(at[m]<=s)a=m;else b=m-1;}a=Math.min(a,line.length-2);const p=line[a],q=line[a+1],u=(s-at[a])/((at[a+1]-at[a])||1);return {x:p.x+(q.x-p.x)*u,z:p.z+(q.z-p.z)*u,yaw:Math.atan2(q.x-p.x,q.z-p.z)};}
// --- Finding the road ---------------------------------------------------------
const CELL=50,SEGS=new Map(),cellKey=(i,j)=>i*4096+j;
for(const e of EDGES)for(let k=1;k<e.line.length;k++){const a=e.line[k-1],b=e.line[k],i0=Math.floor(Math.min(a.x,b.x)/CELL),i1=Math.floor(Math.max(a.x,b.x)/CELL),j0=Math.floor(Math.min(a.z,b.z)/CELL),j1=Math.floor(Math.max(a.z,b.z)/CELL);for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){const q=cellKey(i,j);(SEGS.get(q)||SEGS.set(q,[]).get(q)).push({e,k,a,b});}}
/** The closest road of at most the given class: {x,z,yaw,d,edge,s,name,road}. */
export function nearestRoad(p,most=8,least=0,rings=60){
 const ci=Math.floor(p.x/CELL),cj=Math.floor(p.z/CELL);let best=null;
 for(let ring=0;ring<rings;ring++){
  if(best&&best.d<(ring-1)*CELL)break;
  for(let i=ci-ring;i<=ci+ring;i++)for(let j=cj-ring;j<=cj+ring;j++){if(Math.max(Math.abs(i-ci),Math.abs(j-cj))!==ring)continue;
   for(const g of SEGS.get(cellKey(i,j))||[]){if(g.e.kind>most||g.e.kind<least)continue;const dx=g.b.x-g.a.x,dz=g.b.z-g.a.z,l2=dx*dx+dz*dz||1,t=clamp(((p.x-g.a.x)*dx+(p.z-g.a.z)*dz)/l2,0,1),x=g.a.x+dx*t,z=g.a.z+dz*t,d=Math.hypot(p.x-x,p.z-z);if(!best||d<best.d)best={x,z,d,edge:g.e,s:g.e.at[g.k-1]+Math.sqrt(l2)*t,yaw:Math.atan2(dx,dz)};}}
 }
 if(best){best.name=best.edge.name;best.road=best.edge;}return best;
}
/** How far a point is outside the tarmac of any road (negative on it). Looks only close by. */
export function roadGap(x,z,most=9){const ci=Math.floor(x/CELL),cj=Math.floor(z/CELL);let best=99;for(let i=ci-1;i<=ci+1;i++)for(let j=cj-1;j<=cj+1;j++)for(const g of SEGS.get(cellKey(i,j))||[]){if(g.e.kind>most)continue;const dx=g.b.x-g.a.x,dz=g.b.z-g.a.z,t=clamp(((x-g.a.x)*dx+(z-g.a.z)*dz)/(dx*dx+dz*dz||1),0,1),d=Math.hypot(x-g.a.x-dx*t,z-g.a.z-dz*t)-g.e.width/2;if(d<best)best=d;}return best;}
// --- Water --------------------------------------------------------------------
export const inPolygon=(poly,x,z)=>{let hit=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a.z>z)!==(b.z>z)&&x<(b.x-a.x)*(z-a.z)/(b.z-a.z)+a.x)hit=!hit;}return hit;};
const box=poly=>({x0:Math.min(...poly.map(p=>p.x)),x1:Math.max(...poly.map(p=>p.x)),z0:Math.min(...poly.map(p=>p.z)),z1:Math.max(...poly.map(p=>p.z))});
export const WATER=D.water.map(a=>{const poly=pts(a);return {poly,...box(poly)};});
/** The Padma is the largest of them. */
export const RIVER=WATER.reduce((a,b)=>(b.x1-b.x0)*(b.z1-b.z0)>(a.x1-a.x0)*(a.z1-a.z0)?b:a);
const STEP=3,NX=Math.ceil((FAR.x1-FAR.x0)/STEP),NZ=Math.ceil((FAR.z1-FAR.z0)/STEP),WET=(()=>{
 const g=new Uint8Array(NX*NZ);
 for(const w of WATER){const j0=Math.max(0,Math.floor((w.z0-FAR.z0)/STEP)),j1=Math.min(NZ-1,Math.floor((w.z1-FAR.z0)/STEP)),q=w.poly;for(let j=j0;j<=j1;j++){const z=FAR.z0+(j+.5)*STEP,cuts=[];for(let i=0,k=q.length-1;i<q.length;k=i++)if((q[i].z>z)!==(q[k].z>z))cuts.push((q[k].x-q[i].x)*(z-q[i].z)/(q[k].z-q[i].z)+q[i].x);cuts.sort((a,b)=>a-b);for(let n=0;n+1<cuts.length;n+=2){const i0=Math.max(0,Math.ceil((cuts[n]-FAR.x0)/STEP-.5)),i1=Math.min(NX-1,Math.floor((cuts[n+1]-FAR.x0)/STEP-.5));for(let i=i0;i<=i1;i++)g[j*NX+i]=1;}}}
 // Roads and bridges stay dry.
 for(const e of EDGES){const h=e.width/2+1.3,m=Math.ceil(h/STEP);for(let s=0;s<=e.len;s+=2){const p=along(e,s),i=Math.floor((p.x-FAR.x0)/STEP),j=Math.floor((p.z-FAR.z0)/STEP);for(let a=-m;a<=m;a++)for(let b=-m;b<=m;b++){const u=i+a,v=j+b;if(u<0||v<0||u>=NX||v>=NZ||!g[v*NX+u])continue;if(Math.hypot(FAR.x0+(u+.5)*STEP-p.x,FAR.z0+(v+.5)*STEP-p.z)<h+.8)g[v*NX+u]=0;}}}
 return g;})();
export const wet=(x,z)=>{const i=Math.floor((x-FAR.x0)/STEP),j=Math.floor((z-FAR.z0)/STEP);return i>=0&&j>=0&&i<NX&&j<NZ&&WET[j*NX+i]===1;};
export function insideWorld(x,z,r=0){if(Math.abs(x-ROOM_X)<40-r&&Math.abs(z)<40-r)return true;return inArea(x,z,r)&&!wet(x,z);}
// --- Lalon Shah Bridge: level ground up to the bank, then a long climb over the river and down again ---
const smooth=u=>{u=clamp(u,0,1);return u*u*(3-2*u);};
/** Two carriageways side by side share one deck, so the bridge follows the line midway between them. */
export const BRIDGE=(()=>{const [e,o]=EDGES.filter(e=>e.oneway).sort((a,b)=>b.line.length-a.line.length),l=[...e.line].sort((a,b)=>a.x-b.x).map(p=>{let best=null;for(let k=1;k<o.line.length;k++){const a=o.line[k-1],b=o.line[k],dx=b.x-a.x,dz=b.z-a.z,t=clamp(((p.x-a.x)*dx+(p.z-a.z)*dz)/(dx*dx+dz*dz),0,1),q={x:a.x+dx*t,z:a.z+dz*t},d=Math.hypot(q.x-p.x,q.z-p.z);if(!best||d<best.d)best={...q,d};}return {x:(p.x+best.x)/2,z:(p.z+best.z)/2};}),at=measure(l);return {line:l,at,len:at.at(-1),half:15,top:7,rise:190};})();
export const bridgeHeight=s=>s<=0||s>=BRIDGE.len?0:BRIDGE.top*smooth(Math.min(s,BRIDGE.len-s)/BRIDGE.rise);
export function groundHeight(x,z){if(x<BRIDGE.line[0].x-20||x>5000)return 0;const {line,at}=BRIDGE;for(let k=1;k<line.length;k++){const a=line[k-1],b=line[k];if(x>b.x+8&&k<line.length-1)continue;const dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz),t=((x-a.x)*dx+(z-a.z)*dz)/l;if(Math.abs((x-a.x)*dz-(z-a.z)*dx)/l>BRIDGE.half)return 0;return bridgeHeight(at[k-1]+t);}return 0;}
// --- Railway ------------------------------------------------------------------
export const RAILS=D.rails.map(pts);
export const MAIN=(()=>{const line=pts(D.main),at=measure(line);return {line,at,len:at.at(-1)};})();
const railAlong=s=>along(MAIN,s),nearMain=p=>{let best=null;const {line,at}=MAIN;for(let k=1;k<line.length;k++){const a=line[k-1],b=line[k],dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz)||1,t=clamp(((p.x-a.x)*dx+(p.z-a.z)*dz)/l/l,0,1),d=Math.hypot(p.x-a.x-dx*t,p.z-a.z-dz*t);if(!best||d<best.d)best={d,s:at[k-1]+l*t};}return best;};
const RAIL_CELLS=new Set();for(const r of RAILS)for(let k=1;k<r.length;k++){const a=r[k-1],b=r[k],n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/2);for(let q=0;q<=n;q++)RAIL_CELLS.add(cellKey(Math.floor((a.x+(b.x-a.x)*q/n)/4)+1500,Math.floor((a.z+(b.z-a.z)*q/n)/4)+1500));}
/** Is there a track within about four metres? */
export const onRails=(x,z)=>{const i=Math.floor(x/4)+1500,j=Math.floor(z/4)+1500;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)if(RAIL_CELLS.has(cellKey(i+a,j+b)))return true;return false;};
export const HALF_TRAIN=31,PLATFORMS=D.areas.filter(a=>a[0]==='platform').map(a=>pts(a[1]));
/** Distance along the line where it leaves the bank for the bridge. */
const S0=nearMain({x:0,z:-10}).s,SPEED=20,BRAKE=80,LEN=MAIN.len,PAKSHI=nearMain({x:2010,z:-6390}).s;
// Trains run south: Ishwardi Junction, then Paksey, then over the Hardinge Bridge. s counts from the south end.
export const STOPS=[{name:'ঈশ্বরদী জংশন',s:S0,rest:26},{name:'পাকশী',s:PAKSHI,rest:16}];
const LEGS=(()=>{const out=[];let from=LEN,t=0;for(const stop of [...STOPS,{s:0,rest:0,end:true}]){const d=from-stop.s,ramp=2*BRAKE/SPEED,start=from===LEN?0:ramp,brake=stop.end?0:ramp,cruise=(d-(start?BRAKE:0)-(brake?BRAKE:0))/SPEED;out.push({from,to:stop.s,d,t0:t,start,cruise,brake,rest:stop.rest,time:start+cruise+brake});t+=start+cruise+brake+stop.rest;from=stop.s;}return out;})(),RUN=LEGS.at(-1).t0+LEGS.at(-1).time;
export const TRAINS=3,RAIL_CYCLE=RUN+12;
/** The rails climb to the Hardinge Bridge, so the river road passes underneath. */
export const BANKS=nearMain({x:2790,z:-6700}).s,TOP=5.6;export const railHeight=s=>TOP*smooth((BANKS+255-s)/250)*smooth(s/240);
export function railAt(time,n=0){
 const t=(((time+n*RAIL_CYCLE/TRAINS)%RAIL_CYCLE)+RAIL_CYCLE)%RAIL_CYCLE;if(t>RUN)return {x:0,y:0,z:9e5,yaw:0,speed:0,visible:false,s:-1e6,dir:-1};
 let g=LEGS[0];for(const l of LEGS)if(t>=l.t0)g=l;let u=t-g.t0,q,v;
 if(u<g.start){v=SPEED*u/g.start;q=v*u/2;}else{const base=g.start?BRAKE:0;u-=g.start;if(u<g.cruise){q=base+u*SPEED;v=SPEED;}else{u-=g.cruise;if(u<g.brake){const w=u/g.brake;q=g.d-BRAKE+BRAKE*w*(2-w);v=SPEED*(1-w);}else{q=g.d;v=0;}}}
 const s=g.from-q,a=railAlong(s-20),b=railAlong(s+20);return {x:(a.x+b.x)/2,y:railHeight(s),z:(a.z+b.z)/2,yaw:Math.atan2(a.x-b.x,a.z-b.z),pitch:Math.atan((railHeight(s-20)-railHeight(s+20))/40),speed:v,visible:true,s,dir:-1};
}
const all=[...Array(TRAINS).keys()];
export function trainHits(p,time,wide=1){for(const n of all){const t=railAt(time,n);if(!t.visible||t.y>2.4)continue;const dx=p.x-t.x,dz=p.z-t.z,s=Math.sin(t.yaw),c=Math.cos(t.yaw);if(Math.abs(dx*c-dz*s)<1.6+wide&&Math.abs(dx*s+dz*c)<HALF_TRAIN+1)return t;}return null;}
/** Where roads cross the through line. */
export const CROSSINGS=(()=>{const out=[];for(const e of EDGES){if(e.kind>8)continue;for(let k=1;k<e.line.length;k++){const a=e.line[k-1],b=e.line[k];for(let m=1;m<MAIN.line.length;m++){const c=MAIN.line[m-1],d=MAIN.line[m];if(Math.max(a.x,b.x)<Math.min(c.x,d.x)||Math.min(a.x,b.x)>Math.max(c.x,d.x)||Math.max(a.z,b.z)<Math.min(c.z,d.z)||Math.min(a.z,b.z)>Math.max(c.z,d.z))continue;const den=(b.x-a.x)*(d.z-c.z)-(b.z-a.z)*(d.x-c.x);if(Math.abs(den)<1e-6)continue;const t=((c.x-a.x)*(d.z-c.z)-(c.z-a.z)*(d.x-c.x))/den,u=((c.x-a.x)*(b.z-a.z)-(c.z-a.z)*(b.x-a.x))/den;if(t<0||t>1||u<0||u>1)continue;const s=MAIN.at[m-1]+Math.hypot(d.x-c.x,d.z-c.z)*u,x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t;if(railHeight(s)>1.2||out.some(o=>Math.hypot(o.x-x,o.z-z)<14))continue;out.push({id:out.length,x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t,yaw:Math.atan2(b.x-a.x,b.z-a.z),edge:e.id,at:e.at[k-1]+Math.hypot(b.x-a.x,b.z-a.z)*t,s,width:e.width});}}}return out;})();
export const crossingClosed=(c,time)=>{for(const n of all){const t=railAt(time,n);if(!t.visible)continue;const ahead=(c.s-t.s)*t.dir;if(ahead>-HALF_TRAIN-9&&ahead<HALF_TRAIN+(t.speed>3||ahead<HALF_TRAIN?120:0))return true;}return false;};
/** Two half-barriers, each across the lane that approaches. */
export const crossingArms=c=>[-1,1].map(side=>{const s=Math.sin(c.yaw),k=Math.cos(c.yaw),lane=-side*c.width/4,back=side*7;return {x:c.x+s*back+k*lane,z:c.z+k*back-s*lane,hx:c.width/4,hz:.14,yaw:c.yaw,kind:'gate',side};});
const EDGE_CROSS=new Map();for(const c of CROSSINGS)(EDGE_CROSS.get(c.edge)||EDGE_CROSS.set(c.edge,[]).get(c.edge)).push(c);
export const crossingsOn=edge=>EDGE_CROSS.get(edge)||[];
/** Open ground that stays clear: playing fields, the apron, platforms and the runway strip. */
export const FIELDS=D.areas.filter(a=>a[0]==='field').map(a=>pts(a[1])),FUEL=D.areas.filter(a=>a[0]==='fuel').map(a=>pts(a[1])),APRON=D.areas.filter(a=>a[0]==='apron').map(a=>pts(a[1])),HELIPAD=D.areas.filter(a=>a[0]==='helipad').map(a=>{const b=box(pts(a[1]));return {x:(b.x0+b.x1)/2,z:(b.z0+b.z1)/2};});
export const TOWERS=D.areas.filter(a=>a[0]==='tower').map(a=>{const b=box(pts(a[1]));return {x:(b.x0+b.x1)/2,z:(b.z0+b.z1)/2,r:Math.max(2.5,(b.x1-b.x0)/2)};});
const strip=(line,half)=>{const a=line[0],b=line.at(-1),l=Math.hypot(b.x-a.x,b.z-a.z),nx=(b.z-a.z)/l*half,nz=-(b.x-a.x)/l*half;return [{x:a.x+nx,z:a.z+nz},{x:b.x+nx,z:b.z+nz},{x:b.x-nx,z:b.z-nz},{x:a.x-nx,z:a.z-nz}];};
export const RUNWAY=(()=>{const l=pts(D.lines.find(a=>a[0]==='runway')[1]),a=l[0],b=l.at(-1);return {a,b,yaw:Math.atan2(b.x-a.x,b.z-a.z),len:Math.hypot(b.x-a.x,b.z-a.z),width:30,poly:strip(l,24)};})(),TAXIWAYS=D.lines.filter(a=>a[0]==='taxiway').map(a=>pts(a[1]));
export const WALLS=D.walls.map(pts),POWER=D.power.map(pts),SHOPS=D.shops.map(([x,z,name,use])=>({x:x/10,z:z/10,name:(name||'').normalize('NFC'),use}));
export const OPEN=[...FIELDS,...APRON,...PLATFORMS,RUNWAY.poly];
// --- Buildings ----------------------------------------------------------------
/** Kinds: 0 house or shop, 1 mosque, 2 station, 3 works, 4 greenhouse, 5 school or college, 6 tower flats, 8 reactor, 9 tank, 10 plant building, 11 large flats, 12 fan coolers, 13 canopy, 14 large fan cooler. */
export const CENTRE={x:-70,z:-120};
const fromCentre=(x,z)=>Math.hypot(x-CENTRE.x,z-CENTRE.z);
export const zoneOf=(x,z)=>{const d=fromCentre(x,z);return d<520?'bazar':d<1350?'town':'village';};
const GRID=new Map(),gridKey=(x,z)=>cellKey(Math.floor(x/40)+200,Math.floor(z/40)+200);
const placed=(x,z,r)=>{const i=Math.floor(x/40),j=Math.floor(z/40);for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)for(const o of GRID.get(cellKey(i+a+200,j+b+200))||[]){const dx=x-o.x,dz=z-o.z,c=Math.cos(o.yaw),s=Math.sin(o.yaw);if(Math.abs(dx*c-dz*s)<o.hx+r&&Math.abs(dx*s+dz*c)<o.hz+r)return o;}return null;};
export const buildingAt=(x,z,r=0)=>placed(x,z,r);
const corners=o=>{const c=Math.cos(o.yaw),s=Math.sin(o.yaw),out=[];for(const [a,b]of [[1,1],[1,0],[1,-1],[0,-1],[-1,-1],[-1,0],[-1,1],[0,1]])out.push({x:o.x+a*o.hx*c+b*o.hz*s,z:o.z-a*o.hx*s+b*o.hz*c});return out;};
export const BUILDINGS=(()=>{
 const out=[],b=D.buildings,keep=o=>{o.id=out.length;out.push(o);const k=gridKey(o.x,o.z);(GRID.get(k)||GRID.set(k,[]).get(k)).push(o);return o;};
 const names=new Map(D.named.map(([id,name,use])=>[id,{name:name.normalize('NFC'),use}]));
 for(let k=0,id=0;k<b.length;k+=6,id++){
  const o={x:b[k]/10,z:b[k+1]/10,hx:Math.max(1.6,b[k+2]/10-.15),hz:Math.max(1.6,b[k+3]/10-.15),yaw:b[k+4]/1000,kind:b[k+5],real:true,...names.get(id)};
  // Survey lines are thin and game roads are full width, so step back from the kerb where needed.
  let ok=true;for(let n=0;n<7;n++){let worst=.55,at=null;for(const c of corners(o)){const g=roadGap(c.x,c.z);if(g<worst){worst=g;at=c;}}if(!at)break;const r=nearestRoad(at,9),dx=o.x-r.x,dz=o.z-r.z,l=Math.hypot(dx,dz);if(l<1||n===6){ok=false;break;}const move=Math.min(2.5,.6-worst);if(o.kind===2||move>2.2&&Math.min(o.hx,o.hz)>5){o.hx*=.9;o.hz*=.9;}o.x+=dx/l*move;o.z+=dz/l*move;}
  if(!ok&&!o.name&&![2,8,14].includes(o.kind))continue;keep(o);
 }
 // The survey leaves the bazaar and the station road almost empty, so rows of invented shops and houses fill their sides.
 const rng=seeded(90210),shut=[...CROSSINGS.map(c=>({x:c.x,z:c.z,r:13})),...TOWERS.map(t=>({x:t.x,z:t.z,r:t.r+3})),...SHOPS.filter(s=>/স্মৃতি|মোড়/.test(s.name)).map(s=>({x:s.x,z:s.z,r:9})),...POWER.flat().map(p=>({x:p.x,z:p.z,r:4})),{x:-136,z:-320,r:16}],
  fences=WALLS.flatMap(l=>l.slice(1).flatMap((b,k)=>{const a=l[k],n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/3)||1;return Array.from({length:n+1},(_,q)=>({x:a.x+(b.x-a.x)*q/n,z:a.z+(b.z-a.z)*q/n}));})).filter(p=>fromCentre(p.x,p.z)<1100);
 const free=(o,gap)=>{const big={...o,hx:o.hx+.25,hz:o.hz+.25},reach=Math.hypot(o.hx,o.hz);if(shut.some(s=>Math.hypot(s.x-o.x,s.z-o.z)<s.r+reach)||fences.some(p=>Math.hypot(p.x-o.x,p.z-o.z)<reach+.4))return false;
  for(const c of [...corners(big),o])if(roadGap(c.x,c.z)<gap||wet(c.x,c.z)||onRails(c.x,c.z)||onRails(c.x+2.5,c.z)||onRails(c.x-2.5,c.z)||placed(c.x,c.z,.1)||OPEN.some(p=>inPolygon(p,c.x,c.z)))return false;
  const near=Math.ceil(reach/40)+1,i=Math.floor(o.x/40),j=Math.floor(o.z/40);for(let a=-near;a<=near;a++)for(let b=-near;b<=near;b++)for(const q of GRID.get(cellKey(i+a+200,j+b+200))||[])if(Math.hypot(q.x-o.x,q.z-o.z)<reach+Math.hypot(q.hx,q.hz)&&corners(q).some(c=>{const dx=c.x-o.x,dz=c.z-o.z,k=Math.cos(o.yaw),s=Math.sin(o.yaw);return Math.abs(dx*k-dz*s)<o.hx+.2&&Math.abs(dx*s+dz*k)<o.hz+.2;}))return false;return true;};
 for(const e of [...EDGES].sort((a,b)=>a.kind-b.kind||a.id-b.id)){if(e.kind>6||e.bridge)continue;
  for(const side of [-1,1]){let row=3+Math.floor(rng()*5);for(let s=3;s<e.len-3;){const w=2.5+rng()*2.3,p=along(e,s+w),d=fromCentre(p.x,p.z),chance=d<560?.95:d<1000&&e.kind<4?.7:d<760?.45:0;
    if(!chance){s+=20;continue;}if(rng()>chance){s+=w*2;continue;}
    const put=(front,depth,kind)=>{const o={x:p.x+Math.cos(p.yaw)*side*(e.width/2+front+depth),z:p.z-Math.sin(p.yaw)*side*(e.width/2+front+depth),hx:w,hz:depth,yaw:p.yaw,kind:0,real:false,...kind};o.hx=depth;o.hz=w-.12;return free(o,front>5?.9:2.2)?keep(o):null;},depth=3.4+rng()*2.6;
    const first=put(2.8,depth,{row:true});if(!first){s+=4;continue;}if(d<620&&rng()<.6)put(2.8+depth*2+2.2,3.2+rng()*2.4,{});s+=w*2+.1;
    // A gap now and then for a lane, a tea stall or a parked van.
    if(--row<=0){row=3+Math.floor(rng()*6);s+=4+rng()*4;}}}}
 // Height, colour and roof follow the neighbourhood.
 for(const o of out){const r=seeded(o.id*7+13),zone=zoneOf(o.x,o.z),area=o.hx*o.hz*4,near=nearestRoad(o,8),front=near&&near.d<Math.max(o.hx,o.hz)+near.edge.width/2+6;
  o.floors=o.kind===6||o.kind===11?14+Math.floor(r()*5):o.kind>2&&o.kind!==5?1:o.kind===2?1:o.kind===5?2+(area>300):zone==='bazar'?1+Math.floor(r()*3.4):zone==='town'?1+Math.floor(r()*r()*4.4):r()<.2?2:1;o.tin=o.kind===0&&area<150&&(zone==='village'?r()<.62:zone==='town'?r()<.28:r()<.1)&&o.floors===1;
  o.shop=o.kind===0&&front&&near.edge.kind<=(zone==='bazar'?5:4)&&r()<(zone==='bazar'?.86:zone==='town'?.5:.22);if(o.row){o.shop=r()<(zone==='bazar'?.93:.72);o.tin=false;if(zone==='bazar'&&r()<.25)o.floors=Math.min(4,o.floors+1);}if(o.shop)o.tin=false;o.h=o.kind===3?7+r()*4:o.kind===4?3.2:o.kind===2?4.6:o.kind===8?62:o.kind===14?15:o.kind===9?Math.min(12,3+o.hx):o.kind===10?area>900?16+r()*16:6+r()*8:o.kind===12?9:o.kind===13?5.4:o.tin?2.9:o.floors*3.1+.5;
  // Which side faces the street: 0 +z, 1 +x, 2 -z, 3 -x in the building's own axes.
  if(near){const dx=near.x-o.x,dz=near.z-o.z,c=Math.cos(o.yaw),s=Math.sin(o.yaw),lx=(dx*c-dz*s)/o.hx,lz=(dx*s+dz*c)/o.hz;o.face=Math.abs(lz)>=Math.abs(lx)?(lz>0?0:2):(lx>0?1:3);}else o.face=0;
 }
 return out;
})();

// --- Places -------------------------------------------------------------------
const mid=poly=>({x:poly.reduce((n,p)=>n+p.x,0)/poly.length,z:poly.reduce((n,p)=>n+p.z,0)/poly.length}),shop=raw=>{const name=raw.normalize('NFC'),q=SHOPS.find(p=>p.name.includes(name))||BUILDINGS.find(b=>b.name?.includes(name));if(!q)throw Error('No place called '+raw);return {x:q.x,z:q.z};};
/** The near lane of the closest proper road, where a car can stop. */
const roadside=(p,out=.2,most=7)=>{const r=nearestRoad(p,most),side=Math.sign((p.x-r.x)*Math.cos(r.yaw)-(p.z-r.z)*Math.sin(r.yaw))||1,o=r.edge.width/2-1.4+out;return {x:r.x+Math.cos(r.yaw)*side*o,z:r.z-Math.sin(r.yaw)*side*o,yaw:side>0?r.yaw:r.yaw+Math.PI};};
const RAILGATE=shop('রেলগেট'),HOSPITAL=shop('Health Complex'),THANA=shop('থানা'),TERMINAL=SHOPS.find(p=>p.use==='bus_station')||{x:-130,z:-725},COLLEGE=mid(FIELDS.reduce((a,b)=>Math.hypot(mid(a).x-560,mid(a).z-420)<Math.hypot(mid(b).x-560,mid(b).z-420)?a:b));
const pumpNames=['তামান্না তেল পাম্প','রূপপুর ফিলিং স্টেশন','বিআরবি সিএনজি স্টেশন','রূপপুর মোড়ের পাম্প'],PUMPS=[...FUEL].map(mid).sort((a,b)=>a.x-b.x);
export const PLACES=[
 {id:'garage',name:'মামুনের গ্যারেজ',short:'গ',color:'#f2a24b',...roadside({x:RAILGATE.x-70,z:RAILGATE.z-10},.2,3)},
 {id:'hospital',name:'উপজেলা স্বাস্থ্য কমপ্লেক্স',short:'হা',color:'#f0f3ee',...roadside(HOSPITAL)},{id:'police',name:'ঈশ্বরদী থানা',short:'থা',color:'#6fa3e8',...roadside(THANA)},
 {id:'tea',name:'লিটন টি স্টল',short:'চা',color:'#8fd694',...roadside(shop('লিটন'))},{id:'tea',name:'খলিল চায়ের দোকান',short:'চা',color:'#8fd694',...roadside(shop('খলিল'))},{id:'tea',name:'উম্মতের চায়ের দোকান',short:'চা',color:'#8fd694',...roadside(shop('উম্মতের'))},{id:'tea',name:'দিলু টি স্টোর',short:'চা',color:'#8fd694',...roadside(shop('Dilu'))},
 {id:'fuchka',name:'কলেজ মাঠের ফুচকা',short:'ফু',color:'#f08a5d',...roadside({x:COLLEGE.x-20,z:COLLEGE.z-40})},{id:'fuchka',name:'পোস্ট অফিস মোড়ের ফুচকা',short:'ফু',color:'#f08a5d',...roadside(shop('পোস্ট অফিস মোড়'))},{id:'fuchka',name:'হার্ডিঞ্জ ব্রিজের ফুচকা',short:'ফু',color:'#f08a5d',...roadside({x:2740,z:-6610})},
 ...PUMPS.map((p,k)=>({id:'pump',name:pumpNames[k],short:'পা',color:'#ffd23d',...roadside(p)}))
];
const site=(name,p)=>({name,x:p.x,z:p.z,site:true}),lane=(name,p,most=7)=>site(name,roadside(p,0,most)),onRunway=u=>({x:RUNWAY.a.x*(1-u)+RUNWAY.b.x*u,z:RUNWAY.a.z*(1-u)+RUNWAY.b.z*u}),low=RUNWAY.a.z<RUNWAY.b.z?.2:.8;
export const REACTORS=BUILDINGS.filter(b=>b.kind===8),COOLERS=BUILDINGS.filter(b=>b.kind===14);
export const LANDMARKS=[
 lane('ঈশ্বরদী জংশন',{x:-90,z:0}),lane('ঈশ্বরদী বাজার',shop('ইশ্বরদী বাজার')),lane('রেলগেট',RAILGATE,3),lane('পোস্ট অফিস মোড়',shop('পোস্ট অফিস মোড়')),lane('সারা মারওয়ারি কলেজ',COLLEGE),lane('মুক্তিযুদ্ধ স্মৃতিস্তম্ভ',{x:-91,z:-327}),lane('ঈশ্বরদী সরকারি কলেজ',{x:-1207,z:-243}),
 lane('রেলওয়ে লোকো শেড',shop('লোকো')),site('ঈশ্বরদী বিমানবন্দর',onRunway(low)),lane('ইক্ষু গবেষণা ইনস্টিটিউট',shop('ইক্ষু গবেষণা ইনস্টিটিউট')),lane('পাতি বিল',{x:-70,z:-1290}),lane('উত্তর বাঘইল',shop('উত্তর বাঘইল জামে')),
 lane('ঈশ্বরদী ইপিজেড',{x:2230,z:-4650}),lane('গ্রিন সিটি',{x:-900,z:-5420}),lane('পাকশী স্টেশন',{x:2265,z:-6560}),lane('হার্ডিঞ্জ ব্রিজ',{x:2790,z:-6640}),lane('লালন শাহ সেতু',{x:BRIDGE.line[0].x+40,z:BRIDGE.line[0].z}),lane('রূপপুর পারমাণবিক কেন্দ্র',{x:1500,z:-6900},7),lane('রূপপুর মোড়',shop('Hot n Fresh'))
];
export const AREAS=[['ঈশ্বরদী জংশন',0,0,330],['রেলগেট',RAILGATE.x,RAILGATE.z,120],['বাস টার্মিনাল',-140,-745,150],['লোকোশেড এলাকা',150,1280,300],['পাতি বিল',-60,-1400,330],['বিমানবন্দর',1250,2300,520],['ইক্ষু গবেষণা এলাকা',-1850,-1720,480],['কলেজপাড়া',540,440,230],['বাবুপাড়া',250,170,200],['আলহাজ মোড়',-1290,-1600,260],
 ['ঈশ্বরদী ইপিজেড',2300,-4350,620],['গ্রিন সিটি',-950,-5500,420],['রূপপুর পারমাণবিক কেন্দ্র',1900,-7250,720],['রূপপুর মোড়',1080,-6460,220],['পাকশী',2560,-6480,560],['উত্তর বাঘইল',120,-2800,420],['নতুন হাট',-500,-6100,320],['তালতলা',2010,-2600,220]];
export const areaName=p=>{if(p.x>2850&&p.z<-6400)return wet(p.x,p.z)||nearestRoad(p,2).d<14&&p.x<4171?'পদ্মা নদী · লালন শাহ সেতু':'পদ্মার ওপার';for(const [name,x,z,r]of AREAS)if(Math.hypot(p.x-x,p.z-z)<r)return name;const d=zoneOf(p.x,p.z);return d==='bazar'?'ঈশ্বরদী বাজার এলাকা':d==='town'?'ঈশ্বরদী শহর':p.x>2700?'পদ্মার পাড়':p.z>1500?'উত্তরের গ্রাম':p.x>1200?'পশ্চিমের গ্রাম':p.x<-900?'পুবের গ্রাম':'দক্ষিণের গ্রাম';};
export const placeName=p=>{const r=nearestRoad(p,8),a=areaName(p);return r&&r.d<14&&r.name&&/[ঀ-৿]/.test(r.name)&&!a.includes(r.name)?a+' · '+r.name:a;};
/** Where the visit begins: on the station road, facing the bazaar. */
export const START=(()=>{const r=roadside({x:-120,z:95},-.2,3);return {x:r.x,z:r.z,yaw:r.yaw};})();
/** Thirty hidden things by quiet lanes, the same on every visit. */
export const HIDDEN=(()=>{const rng=seeded(4242),out=[];for(let n=0;n<4000&&out.length<30;n++){const e=EDGES[Math.floor(rng()*EDGES.length)];if(e.kind<4||e.kind>8||e.len<30)continue;const p=along(e,rng()*e.len),side=rng()<.5?-1:1,o=e.width/2+1.6,x=p.x+Math.cos(p.yaw)*side*o,z=p.z-Math.sin(p.yaw)*side*o;if(!insideWorld(x,z,12)||placed(x,z,1)||roadGap(x,z)<.8||onRails(x,z)||out.some(h=>Math.hypot(h.x-x,h.z-z)<240))continue;out.push({x,z,y:0,kind:out.length%5});}return out;})();
/** Where vehicles stand: buses at the terminal, autos at the station, aircraft at the airfield, cars by the road. */
export const SLOTS=(()=>{
 const out=[],put=(p,yaw,kind)=>{if(insideWorld(p.x,p.z,2)&&!placed(p.x,p.z,1.2)&&!onRails(p.x,p.z))out.push({x:p.x,z:p.z,yaw,seed:5000+out.length,...(kind?{kind}:{})});},rng=seeded(31);
 for(let k=0;k<4;k++)put({x:TERMINAL.x+4+k*4.4,z:TERMINAL.z-16},0,'bus');
 const a=mid(APRON[0]);put({x:a.x+14,z:a.z},RUNWAY.yaw,'heli');put({x:a.x-16,z:a.z-4},RUNWAY.yaw+Math.PI,'plane');for(const h of HELIPAD)put(h,0,'heli');const r=RUNWAY,u=.12;put({x:r.b.x+(r.a.x-r.b.x)*(1-u),z:r.b.z+(r.a.z-r.b.z)*(1-u)},r.b.z>r.a.z?r.yaw:r.yaw+Math.PI,'plane');
 for(const e of EDGES){if(e.kind>5||e.len<40)continue;for(let s=20;s<e.len-12;s+=46){const p=along(e,s),d=fromCentre(p.x,p.z);if(rng()>(d<700?.75:d<1500?.35:.12))continue;const side=rng()<.5?-1:1,off=e.width/2+.9,q={x:p.x+Math.cos(p.yaw)*side*off,z:p.z-Math.sin(p.yaw)*side*off};if(roadGap(q.x,q.z)<.4||placed(q.x,q.z,1.7)||CROSSINGS.some(c=>Math.hypot(c.x-q.x,c.z-q.z)<16))continue;const t=rng();put(q,side>0?p.yaw:p.yaw+Math.PI,t<.3?'auto':t<.5?'moto':t<.62?'van':t<.72?'gt':t<.8?'storm':t<.92?'car':'leguna');}}
 return out;
})();
/** Tea stalls, fuchka and vegetable sellers beside the road, thick in the bazaar and at the station. */
export const STALLS=(()=>{const out=[],rng=seeded(12),near=(p,r)=>out.some(q=>Math.hypot(q.x-p.x,q.z-p.z)<r);for(const e of EDGES){if(e.kind>6)continue;for(let s=8;s<e.len-6;s+=11){const p=along(e,s),d=fromCentre(p.x,p.z);if(rng()>(d<420?.34:d<1100?.1:.012))continue;const side=rng()<.5?-1:1,off=e.width/2+4.3,x=p.x+Math.cos(p.yaw)*side*off,z=p.z-Math.sin(p.yaw)*side*off;if(roadGap(x,z)<.7||placed(x,z,1.25)||onRails(x,z)||wet(x,z)||near({x,z},9)||SLOTS.some(q=>Math.hypot(q.x-x,q.z-z)<4.5))continue;const t=rng();out.push({x,z,yaw:p.yaw-side*Math.PI/2,kind:t<.42?'tea':t<.8?'veg':'snack'});}}return out;})();
/** Street lamps along the main roads of the town. */
export const LAMPS=(()=>{const out=[];for(const e of EDGES){if(e.kind>3||e.bridge)continue;let n=e.id;for(let s=16;s<e.len-6;s+=36,n++){const p=along(e,s);if(fromCentre(p.x,p.z)>1500)continue;const side=n%2?1:-1,o=side*(e.width/2+.8),x=p.x+Math.cos(p.yaw)*o,z=p.z-Math.sin(p.yaw)*o;if(roadGap(x,z)<.4||placed(x,z,.3)||onRails(x,z)||STALLS.some(q=>Math.hypot(q.x-x,q.z-z)<2.2)||SLOTS.some(q=>Math.hypot(q.x-x,q.z-z)<2.6))continue;out.push({x,z,yaw:p.yaw-side*Math.PI/2});}}return out;})();
/** Where people linger. sit: on a bench or low stool. */
export const SPOTS=(()=>{
 const out=[],rng=seeded(99),add=(x,z,yaw,pose,look)=>{if(insideWorld(x,z,1)&&!placed(x,z,.35))out.push({x,z,yaw,pose,look});};
 for(const poly of PLATFORMS){const b=box(poly);for(let n=0;n<34;n++){const x=b.x0+rng()*(b.x1-b.x0),z=b.z0+rng()*(b.z1-b.z0);if(inPolygon(poly,x,z))add(x,z,rng()*6.3,rng()<.35?'sit':'stand');}}
 const circle=(x,z,n,pose)=>{for(let k=0;k<n;k++){const a=k/n*6.28+rng()*.4,r=1.1+rng()*.5;add(x+Math.sin(a)*r,z+Math.cos(a)*r,a+Math.PI,rng()<.65&&pose==='tea'?'sit':'talk');}};
 for(const p of STALLS)circle(p.x+Math.sin(p.yaw)*2.6,p.z+Math.cos(p.yaw)*2.6,p.kind==='tea'?5:3,p.kind);
 for(const f of FIELDS)circle(mid(f).x,mid(f).z,6,'talk');return out;
})();
// --- The way by road ----------------------------------------------------------
const COST=[1,1,1,1,1.08,1.2,1.25,1.4,1.9,6],TREES=new Map();
/** For one destination edge, the best next edge from every node. */
function treeTo(edge){
 if(TREES.has(edge))return TREES.get(edge);const n=NODES.length,dist=new Float64Array(n).fill(Infinity),next=new Int32Array(n).fill(-1),e=EDGES[edge],heap=[];const push=(d,a)=>{heap.push([d,a]);let i=heap.length-1;while(i){const p=(i-1)>>1;if(heap[p][0]<=heap[i][0])break;[heap[p],heap[i]]=[heap[i],heap[p]];i=p;}},pop=()=>{const top=heap[0],last=heap.pop();if(heap.length){heap[0]=last;let i=0;for(;;){let c=2*i+1;if(c>=heap.length)break;if(c+1<heap.length&&heap[c+1][0]<heap[c][0])c++;if(heap[c][0]>=heap[i][0])break;[heap[c],heap[i]]=[heap[i],heap[c]];i=c;}}return top;};
 for(const a of [e.a,e.b]){dist[a]=0;push(0,a);}
 while(heap.length){const [d,a]=pop();if(d>dist[a])continue;for(const id of LINKS[a]){const q=EDGES[id],b=q.a===a?q.b:q.a,c=d+q.len*COST[q.kind];if(c<dist[b]-1e-9){dist[b]=c;next[b]=id;push(c,b);}}}
 if(TREES.size>40)TREES.clear();const out={dist,next};TREES.set(edge,out);return out;
}
const walkEdge=(e,from,to)=>{const out=[along(e,from)];if(from<to){for(let k=0;k<e.line.length;k++)if(e.at[k]>from+.1&&e.at[k]<to-.1)out.push(e.line[k]);}else for(let k=e.line.length-1;k>=0;k--)if(e.at[k]<from-.1&&e.at[k]>to+.1)out.push(e.line[k]);out.push(along(e,to));return out;};
export function pathBetween(p,q,limit=Infinity){
 const a=nearestRoad(p,8),b=nearestRoad(q,8);if(a.edge===b.edge)return walkEdge(a.edge,a.s,b.s).map(o=>({x:o.x,z:o.z}));
 const {dist,next}=treeTo(b.edge.id),e=a.edge,c=COST[e.kind],goal=b.edge,end=n=>(n===goal.a?b.s:goal.len-b.s)*(dist[n]===0?1:0),da=a.s*c+dist[e.a]+end(e.a),db=(e.len-a.s)*c+dist[e.b]+end(e.b);let node=da<=db?e.a:e.b,run=0;const out=walkEdge(e,a.s,da<=db?0:e.len);
 for(let n=0;n<900&&dist[node]>0&&run<limit;n++){const id=next[node];if(id<0)break;const q2=EDGES[id],fwd=q2.a===node;out.push(...walkEdge(q2,fwd?0:q2.len,fwd?q2.len:0).slice(1));run+=q2.len;node=fwd?q2.b:q2.a;}
 if(run<limit)out.push(...walkEdge(goal,node===goal.a?0:goal.len,b.s).slice(1));return out.map(o=>({x:o.x,z:o.z}));
}
export function routeWorld(from,goals){const out=[];let at=from;for(const g of goals){for(const p of pathBetween(at,g))if(!out.length||Math.hypot(p.x-out.at(-1).x,p.z-out.at(-1).z)>.05)out.push(p);at=g;}return out;}
/** Where a chasing car should steer next. */
export function chasePoint(p,t){const d=Math.hypot(t.x-p.x,t.z-p.z);if(d<26)return {x:t.x,z:t.z,final:true};const way=pathBetween(p,t,70);let left=Math.min(17,d);const r=way[0];left=Math.max(6,left-Math.hypot(r.x-p.x,r.z-p.z)*.6);for(let k=1;k<way.length;k++){const l=Math.hypot(way[k].x-way[k-1].x,way[k].z-way[k-1].z);if(l>=left){const u=left/l;return {x:way[k-1].x+(way[k].x-way[k-1].x)*u,z:way[k-1].z+(way[k].z-way[k-1].z)*u};}left-=l;}return {x:t.x,z:t.z,final:true};}
/** A random point on a road between two distances from p. */
export function roadSpot(p,rng,min,max,most=7){for(let n=0;n<30;n++){const a=rng()*Math.PI*2,r=min+rng()*(max-min),q=nearestRoad({x:p.x+Math.sin(a)*r,z:p.z+Math.cos(a)*r},most,0,3);if(!q)continue;const d=Math.hypot(q.x-p.x,q.z-p.z);if(d>=min*.9&&d<=max*1.15&&insideWorld(q.x,q.z,3))return q;}return null;}
