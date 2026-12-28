// The full-screen map: drag, zoom, and tap anywhere to set a destination.
import {ISH} from './map.js?v=dhaka-10';
import {ROAD_CENTERS,ROAD_WIDTH,GAPS,GRID_SIZE,WORLD_MIN,WORLD_MAX,SPECIAL,clamp,midOf,roadIndex,blockIndex,districtType,specialAt} from './city-layout.js?v=dhaka-10';
import {BANK,WEST,BEACH,SHORE,PIER,AIR,RUNWAY,TAXI,JETTIES,OUTROADS,LAND,nearestOutroad,sideOf} from './outlands.js?v=dhaka-10';
import {ZONES,zoneAt} from './districts.js?v=dhaka-10';
import {RAIL_X} from './railway.js?v=dhaka-10';
import {STATIONS,METRO_X} from './metro.js?v=dhaka-10';
const I=ISH?await import('./ishwardi.js?v=dhaka-10'):null,PAPER=ISH?await import('./ish-map.js?v=dhaka-10'):null;
export const EDGE=PAPER?PAPER.SHEET:{x0:WEST.x0-60,x1:AIR.x1+60,z0:WORLD_MIN-60,z1:WORLD_MAX+60},CLOSEST=3.2;
/** The nearest point on any road, so a destination can always be driven to. */
export function snapToRoad(p){if(I){const r=I.nearestRoad(p,8);return {x:r.x,z:r.z,far:r.d,...(r.name?{name:r.name}:{})};}
 const side=p.x>WORLD_MAX+6?'east':p.x<WORLD_MIN-6?'west':'city';
 if(side!=='city'){const at={x:p.x,z:p.z};let best=null;for(const r of OUTROADS)for(const q of r.line){if((q.x>0)!==(side==='east'))continue;const d=Math.hypot(q.x-at.x,q.z-at.z);if(!best||d<best.d)best={x:q.x,z:q.z,d};}return {x:best.x,z:best.z,far:best.d};}
 const x=clamp(p.x,WORLD_MIN+11,WORLD_MAX-11),z=clamp(p.z,WORLD_MIN+11,WORLD_MAX-11),rx=ROAD_CENTERS[roadIndex(x)],rz=ROAD_CENTERS[roadIndex(z)],dx=Math.abs(x-rx),dz=Math.abs(z-rz);return dx<=dz?{x:rx,z,far:dx}:{x,z:rz,far:dz};
}
/** What part of the world the map shows. scale is pixels per metre; +x is to the left and +z is up, as on the small map. */
export class View{
 constructor(){this.x=0;this.z=0;this.scale=.5;this.w=800;this.h=600;}
 size(w,h){this.w=w;this.h=h;this.least=Math.min(w/(EDGE.x1-EDGE.x0),h/(EDGE.z1-EDGE.z0));this.limit();}
 limit(){this.scale=clamp(this.scale,this.least||.05,CLOSEST);this.x=clamp(this.x,EDGE.x0,EDGE.x1);this.z=clamp(this.z,EDGE.z0,EDGE.z1);}
 at(x,z){return [this.w/2-(x-this.x)*this.scale,this.h/2-(z-this.z)*this.scale];}
 world(px,py){return {x:this.x-(px-this.w/2)/this.scale,z:this.z-(py-this.h/2)/this.scale};}
 drag(dx,dy){this.x+=dx/this.scale;this.z+=dy/this.scale;this.limit();}
 /** Zoom about a point on the screen, which stays where it is. */
 zoom(k,px=this.w/2,py=this.h/2){const before=this.world(px,py);this.scale*=k;this.limit();const after=this.world(px,py);this.x+=before.x-after.x;this.z+=before.z-after.z;this.limit();}
}
const FONT='"Nirmala UI","Noto Sans Bengali",sans-serif',SPECIAL_COLOR={stadium:'#5f9c5a',fort:'#b0714a',university:'#a7705a',zoo:'#6f9a4c',mall:'#8f7fc0',cinema:'#b85f8a',station:'#6b7780',hospital:'#d7dedd',thana:'#4b6ea8',pump:'#c98a3a',parking:'#6f7a80'};
export class BigMap{
 constructor(canvas,{pick,names}){this.canvas=canvas;this.ctx=canvas.getContext('2d');this.view=new View();this.pick=pick;this.names=names;this.data=null;this.touches=new Map();this.moved=0;this.stale=true;this.listen();}
 open(p){this.resize();this.view.scale=Math.max(this.view.least,.42);this.view.x=p.x;this.view.z=p.z;this.view.limit();this.stale=true;}
 resize(){const r=this.canvas.getBoundingClientRect(),k=Math.min(2,globalThis.devicePixelRatio||1);this.k=k;this.canvas.width=Math.max(1,Math.round(r.width*k));this.canvas.height=Math.max(1,Math.round(r.height*k));this.view.size(r.width,r.height);this.stale=true;}
 zoom(k){this.view.zoom(k);this.stale=true;}
 centre(p){this.view.x=p.x;this.view.z=p.z;this.view.scale=Math.max(this.view.scale,.6);this.view.limit();this.stale=true;}
 listen(){
  const c=this.canvas,spot=e=>{const r=c.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top};};
  c.addEventListener('pointerdown',e=>{e.preventDefault();c.setPointerCapture(e.pointerId);if(!this.touches.size)this.moved=0;this.touches.set(e.pointerId,spot(e));if(this.touches.size>1)this.moved=99;});
  c.addEventListener('pointermove',e=>{const was=this.touches.get(e.pointerId);if(!was)return;const now=spot(e),other=[...this.touches].find(([id])=>id!==e.pointerId)?.[1];if(other){const a=Math.hypot(was.x-other.x,was.y-other.y),b=Math.hypot(now.x-other.x,now.y-other.y);if(a>4&&b>4)this.view.zoom(b/a,(now.x+other.x)/2,(now.y+other.y)/2);this.view.drag((now.x-was.x)/2,(now.y-was.y)/2);}else{this.moved+=Math.hypot(now.x-was.x,now.y-was.y);if(this.moved>7)this.view.drag(now.x-was.x,now.y-was.y);}this.touches.set(e.pointerId,now);this.stale=true;});
  c.addEventListener('pointerup',e=>{const at=this.touches.get(e.pointerId);this.touches.delete(e.pointerId);if(at&&!this.touches.size&&this.moved<=7)this.tap(at.x,at.y);});c.addEventListener('pointercancel',e=>this.touches.delete(e.pointerId));
  c.addEventListener('wheel',e=>{e.preventDefault();const p=spot(e);this.view.zoom(Math.exp(-clamp(e.deltaY,-240,240)*.0016),p.x,p.y);this.stale=true;},{passive:false});
 }
 /** A tap on an icon picks that place; anywhere else picks the nearest road. */
 tap(px,py){let best=null,d=24;for(const p of this.data?.pins||[]){const [x,y]=this.view.at(p.x,p.z),e=Math.hypot(x-px,y-py);if(e<d){d=e;best=p;}}this.pick(best?{x:best.x,z:best.z,name:best.name}:snapToRoad(this.view.world(px,py)));this.stale=true;}
 draw(data){
  this.data=data;if(!this.stale)return;this.stale=false;const {ctx,view:v,k}=this,s=v.scale,at=(x,z)=>v.at(x,z);ctx.setTransform(k,0,0,k,0,0);ctx.fillStyle='#3f8596';ctx.fillRect(0,0,v.w,v.h);
  const rect=(x0,x1,z0,z1,c)=>{const [a,b]=at(x1,z1),[e,f]=at(x0,z0);if(e<0||a>v.w||f<0||b>v.h)return;ctx.fillStyle=c;ctx.fillRect(a,b,Math.max(1,e-a),Math.max(1,f-b));},line=(list,w,c,step=1)=>{ctx.strokeStyle=c;ctx.lineWidth=Math.max(1,w);ctx.beginPath();for(let n=0;n<list.length;n+=step)ctx.lineTo(...at(list[n].x,list[n].z));ctx.lineTo(...at(list.at(-1).x,list.at(-1).z));ctx.stroke();};
  if(PAPER){rect(EDGE.x0-9000,EDGE.x1+9000,EDGE.z0-9000,EDGE.z1+9000,'#6d8a4e');PAPER.drawIsh(ctx,at,{x:v.x,z:v.z},v.w/2/s,v.h/2/s,s,{houses:s>.12});}else this.dhaka(rect,line,s);
  if(data.way?.length>1){ctx.lineJoin=ctx.lineCap='round';line(data.way,Math.max(7,10*s),'#14292f');line(data.way,Math.max(4,6.4*s),'#ffd21f');}
  this.pinsAndPeople(data,ctx,v,s,at);
 }
 dhaka(rect,line,s){const ctx=this.ctx;
  rect(WORLD_MIN,EDGE.x1+4000,EDGE.z0-4000,EDGE.z1+4000,'#5f7350');rect(WEST.x0-4000,BANK,BEACH.z1,EDGE.z1+4000,'#6f8f4e');rect(WEST.x0-4000,BANK-8,SHORE,BEACH.z1,'#e3cf9a');rect(WEST.x0,BANK,215,WEST.z1,'#4f7a45');
  for(const f of LAND.fields)rect(f.x-f.w/2,f.x+f.w/2,f.z-f.d/2,f.z+f.d/2,f.kind==='pond'?'#4f9aa8':f.kind==='rice'?'#82a955':'#c4b257');
  rect(PIER.x0,PIER.x1,PIER.z-5,PIER.z+5,'#a67c50');for(const z of JETTIES)rect(WORLD_MIN-40,WORLD_MIN,z-6,z+6,'#b3925f');
  rect(AIR.x0,AIR.x1,AIR.z0,AIR.z1,'#7f9562');rect(RUNWAY.x-22,RUNWAY.x+22,RUNWAY.z0,RUNWAY.z1,'#3b4242');rect(TAXI-9,TAXI+9,-450,450,'#59605c');rect(WORLD_MAX+74,WORLD_MAX+102,14,106,'#c9d0ce');
  rect(WORLD_MIN,WORLD_MAX,WORLD_MIN,WORLD_MAX,'#7b8780');
  for(let i=0;i<GRID_SIZE-1;i++)for(let j=0;j<GRID_SIZE-1;j++){const t=districtType(i,j),x=ROAD_CENTERS[i],z=ROAD_CENTERS[j],m=s<.25?7:11;rect(x+m,x+GAPS[i]+0-m+0,z+m,z+GAPS[j]-m,t==='pond'?'#4a93a1':t==='park'?'#5f8d58':t==='field'?'#7d9c58':t==='special'?SPECIAL_COLOR[specialAt(i,j)]||'#8f7fc0':ZONES[zoneAt(i,j)].map);}
  ctx.lineJoin=ctx.lineCap='round';for(const r of OUTROADS)line(r.line,Math.max(2,r.width*s),r.kind==='dirt'?'#b8976a':'#d5d8cf',s<.3?3:1);
  ctx.lineCap='butt';const rail=[{x:RAIL_X,z:WORLD_MIN-4000},{x:RAIL_X,z:WORLD_MAX+4000}];line(rail,Math.max(2.4,5*s),'#1b2222');ctx.setLineDash([6,6]);line(rail,Math.max(1.2,2.4*s),'#e7e0c8');line([{x:METRO_X,z:STATIONS[0].z},{x:METRO_X,z:STATIONS.at(-1).z}],Math.max(2.4,4*s),'#6fe0d6');ctx.setLineDash([]);
 }
 pinsAndPeople(data,ctx,v,s,at){
  ctx.lineJoin='miter';ctx.lineCap='butt';
  const text=(t,x,y,size,c='#fffbea',align='center')=>{ctx.font='bold '+size+'px '+FONT;ctx.textAlign=align;ctx.textBaseline='middle';ctx.lineWidth=3.5;ctx.strokeStyle='#10262dd9';ctx.lineJoin='round';ctx.strokeText(t,x,y);ctx.fillStyle=c;ctx.fillText(t,x,y);},disc=(x,y,r,c,edge='#14292f')=>{ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();ctx.lineWidth=1.6;ctx.strokeStyle=edge;ctx.stroke();},seen=(x,y,m=30)=>x>-m&&y>-m&&x<v.w+m&&y<v.h+m;
  const used=[];for(const [name,x,z]of this.names){const [a,b]=at(x,z);if(ISH&&used.some(q=>Math.abs(q[0]-a)<105&&Math.abs(q[1]-b)<20))continue;if(seen(a,b,90)&&used.push([a,b]))text(name,a,b,clamp(15+s*5,15,21),'#fff6dd');}
  // Pins that would sit on top of each other keep only the first name.
  if(!ISH)used.length=0;for(const p of data.pins){const [x,y]=at(p.x,p.z);if(!seen(x,y))continue;const big=p.short?9:p.done?4:6;disc(x,y,big,p.color,p.done?'#14292f88':'#14292f');if(p.short)text(p.short,x,y+.5,11);if(s>(p.short||p.site?.34:.8)&&!used.some(q=>Math.abs(q[0]-x)<84&&Math.abs(q[1]-y)<17)){used.push([x,y+big+10]);text(p.name,x,y+big+10,12.5);}}
  for(const u of data.police){const [x,y]=at(u.x,u.z);disc(x,y,5,'#4b8dff');}
  const flag=(p,c)=>{const [x,y]=at(p.x,p.z);ctx.beginPath();ctx.moveTo(x,y);ctx.bezierCurveTo(x-4,y-9,x-11,y-13,x-11,y-21);ctx.arc(x,y-21,11,Math.PI,0);ctx.bezierCurveTo(x+11,y-13,x+4,y-9,x,y);ctx.fillStyle=c;ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='#14292f';ctx.stroke();disc(x,y-21,4,'#14292f');};
  if(data.target)flag(data.target,'#ff8a4d');if(data.waypoint)flag(data.waypoint,'#ffd21f');
  if(data.car){const [x,y]=at(data.car.x,data.car.z);disc(x,y,6,'#f3836b');}
  const [px,py]=at(data.me.x,data.me.z);ctx.save();ctx.translate(px,py);ctx.beginPath();ctx.arc(0,0,17,0,Math.PI*2);ctx.fillStyle='#fff6dd40';ctx.fill();ctx.rotate(-data.me.yaw);ctx.beginPath();ctx.moveTo(0,-13);ctx.lineTo(9,9);ctx.lineTo(0,4);ctx.lineTo(-9,9);ctx.closePath();ctx.fillStyle='#fff6dd';ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='#14292f';ctx.stroke();ctx.restore();
 }
}
