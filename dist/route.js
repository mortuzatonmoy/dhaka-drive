// The yellow line on the map: the shortest way along the streets. Pure rules: no DOM or Three.js.
import {ISH} from './map.js?v=dhaka-10';
import {OUTROADS,sideOf} from './outlands.js?v=dhaka-10';
import {ROAD_CENTERS,WORLD_MIN,WORLD_MAX,roadIndex,clamp} from './city-layout.js?v=dhaka-10';
/** The other map's rules, loaded only when it is being played. */
const I=ISH?await import('./ishwardi.js?v=dhaka-10'):null;
/** Which street a point belongs to. vertical streets run along z. */
function street(p){const i=roadIndex(p.x),j=roadIndex(p.z),dx=Math.abs(p.x-ROAD_CENTERS[i]),dz=Math.abs(p.z-ROAD_CENTERS[j]);return dx<=dz?{vertical:true,k:i,x:ROAD_CENTERS[i],z:p.z}:{vertical:false,k:j,x:p.x,z:ROAD_CENTERS[j]};}
const span=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.z-b.z);
/** Best cross street between two parallel ones: never a detour if any street lies between, and the last one before the goal. */
function crossing(from,to){
 const lo=Math.min(from,to),hi=Math.max(from,to);let best=ROAD_CENTERS[0],score=Infinity;
 for(const c of ROAD_CENTERS){const extra=Math.max(0,lo-c)+Math.max(0,c-hi),s=extra*1000+Math.abs(c-to);if(s<score){score=s;best=c;}}
 return best;
}
/** Points from a to b, each leg along one street. Starts and ends on the centre line beside a and b. */
export function routeBetween(a,b){
 const s=street(a),t=street(b),start={x:s.x,z:s.z},end={x:t.x,z:t.z},out=[start];
 if(s.vertical&&t.vertical){if(s.k!==t.k){const z=crossing(s.z,t.z);out.push({x:s.x,z},{x:t.x,z});}}
 else if(!s.vertical&&!t.vertical){if(s.k!==t.k){const x=crossing(s.x,t.x);out.push({x,z:s.z},{x,z:t.z});}}
 else if(s.vertical)out.push({x:s.x,z:t.z});else out.push({x:t.x,z:s.z});
 out.push(end);return out.filter((p,n)=>n===0||span(p,out[n-1])>.01);
}
/** One line through every remaining goal. */
export function routeThrough(from,goals){const out=[];let at=from;for(const g of goals){const leg=routeBetween(at,g);out.push(...(out.length?leg.slice(1):leg));at=g;}return out;}
// --- Outside the city the roads curve, so the way is searched for along them. ---
const NET=(()=>{
 const nodes=[],links=[],join=(a,b)=>{const d=Math.hypot(nodes[a].x-nodes[b].x,nodes[a].z-nodes[b].z);links[a].push([b,d]);links[b].push([a,d]);};
 OUTROADS.forEach((r,road)=>r.line.forEach((p,k)=>{nodes.push({x:p.x,z:p.z,road,k});links.push([]);if(k)join(nodes.length-2,nodes.length-1);}));
 nodes.forEach((n,a)=>{const last=OUTROADS[n.road].line.length-1;if(n.k&&n.k!==last)return;let best=-1,d=16;nodes.forEach((m,b)=>{if(m.road===n.road&&Math.abs(m.k-n.k)<20)return;const e=Math.hypot(m.x-n.x,m.z-n.z);if(e<d){d=e;best=b;}});if(best>=0)join(a,best);});
 return {nodes,links};
})();
const trees=new Map();
/** For one destination node, the next node from everywhere else. */
function treeTo(goal){
 if(trees.has(goal))return trees.get(goal);const n=NET.nodes.length,dist=new Float64Array(n).fill(Infinity),next=new Int32Array(n).fill(-1),open=[goal];dist[goal]=0;
 while(open.length){let b=0;for(let k=1;k<open.length;k++)if(dist[open[k]]<dist[open[b]])b=k;const a=open.splice(b,1)[0];for(const [q,d]of NET.links[a])if(dist[a]+d<dist[q]-1e-9){if(dist[q]===Infinity)open.push(q);dist[q]=dist[a]+d;next[q]=a;}}
 if(trees.size>24)trees.clear();trees.set(goal,next);return next;
}
const nodeNear=(p,east)=>{let best=0,d=Infinity;NET.nodes.forEach((n,k)=>{if((n.x>0)!==east)return;const e=(n.x-p.x)**2+(n.z-p.z)**2;if(e<d){d=e;best=k;}});return best;};
function outPath(a,b,east){const goal=nodeNear(b,east),next=treeTo(goal),out=[];for(let k=nodeNear(a,east),n=0;k>=0&&n<2000;k=next[k],n++)out.push({x:NET.nodes[k].x,z:NET.nodes[k].z});return out;}
const area=p=>{const s=sideOf(p);return s==='west'||s==='east'?s:'city';},GATE={west:{x:WORLD_MIN,z:0},east:{x:WORLD_MAX,z:0}};
/** The way by road between any two places in the whole world. */
export function routeWorld(from,goals){if(I)return I.routeWorld(from,goals);
 const out=[];let at=from;const add=leg=>{for(const p of leg)if(!out.length||span(p,out.at(-1))>.01)out.push(p);};
 for(const g of goals){const a=area(at),b=area(g);if(a===b)add(a==='city'?routeBetween(at,g):outPath(at,g,a==='east'));else{let p=at;if(a!=='city'){add(outPath(at,GATE[a],a==='east'));p=GATE[a];}if(b==='city')add(routeBetween(p,g));else{add(routeBetween(p,GATE[b]));add(outPath(GATE[b],g,b==='east'));}}at=g;}
 return out;
}
export const routeLength=route=>route.reduce((n,p,k)=>k?n+span(p,route[k-1]):0,0);
// --- Photo camera -------------------------------------------------------------
export const newPhoto=(yaw=0,big=0)=>({yaw:yaw+Math.PI+.6,pitch:.28,dist:9+big*2,x:0,y:1,z:0,fov:50});
/** Applies a drag, zoom or walk, and keeps the camera above ground and near the player. */
export function movePhoto(view,{turn=0,tilt=0,zoom=1,right=0,ahead=0,up=0}){
 const v={...view};v.yaw+=turn;v.pitch=clamp(v.pitch+tilt,-.25,1.45);v.dist=clamp(v.dist*zoom,2.2,60);
 const sin=Math.sin(v.yaw),cos=Math.cos(v.yaw);v.x+=-sin*ahead+cos*right;v.z+=-cos*ahead-sin*right;const far=Math.hypot(v.x,v.z);if(far>30){v.x*=30/far;v.z*=30/far;}v.y=clamp(v.y+up,.2,22);return v;
}
export function photoCamera(view,p){const tx=p.x+view.x,ty=(p.y||0)+view.y,tz=p.z+view.z,flat=Math.cos(view.pitch)*view.dist;return {x:tx+Math.sin(view.yaw)*flat,y:Math.max(.35,ty+Math.sin(view.pitch)*view.dist),z:tz+Math.cos(view.yaw)*flat,tx,ty,tz};}
