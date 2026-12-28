// Ishwardi on paper: roads, rails, water and houses for the round map and the big one.
import {EDGES,BUILDINGS,WATER,RAILS,FIELDS,RUNWAY,TAXIWAYS,APRON,PLATFORMS,BRIDGE,FAR,AREAS} from './ishwardi.js?v=dhaka-10';
const CELL=250,cells=new Map(),put=(list,item,x,z)=>{const k=Math.floor(x/CELL)*1000+Math.floor(z/CELL);let c=cells.get(k);if(!c)cells.set(k,c={edges:new Set(),rails:[],houses:[]});list==='edges'?c.edges.add(item):c[list].push(item);};
for(const e of EDGES)for(let k=1;k<e.line.length;k++){const a=e.line[k-1],b=e.line[k],n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/CELL);for(let q=0;q<=n;q++)put('edges',e,a.x+(b.x-a.x)*q/(n||1),a.z+(b.z-a.z)*q/(n||1));}
for(const r of RAILS){let part=[r[0]];for(let k=1;k<r.length;k++){part.push(r[k]);if(part.length>4||k===r.length-1){put('rails',part,part[0].x,part[0].z);part=[r[k]];}}}
const KIND=['#d8d2bd','#d9c25e','#c98a5a','#b7c6c0','#d8c9a0','#cfbf98','#d9d4c2'];
for(const b of BUILDINGS){const c=Math.cos(b.yaw),s=Math.sin(b.yaw);put('houses',{c:[[1,1],[1,-1],[-1,-1],[-1,1]].map(([a,d])=>({x:b.x+a*b.hx*c+d*b.hz*s,z:b.z-a*b.hx*s+d*b.hz*c})),tone:b.kind===1?'#5fc08f':b.kind===2?'#e0a24f':[3,10,12].includes(b.kind)?'#8fb0bd':b.kind===5?'#d9c25e':[8,14].includes(b.kind)?'#e6e9e6':b.shop?'#d6a06e':'#bda98a'},b.x,b.z);}
const TONE=['#f2c25a','#f0cf7a','#efdfae','#e9e6d6','#d6d8cd','#c2c7bd','#b9beb4','#a9aea4','#c2a270','#b3966a'];
/** Paint everything within reach metres of p. at turns world metres into pixels; s is pixels per metre. */
export function drawIsh(ctx,at,p,reachX,reachZ,s,{names=false,houses=true}={}){
 const shape=(poly,c)=>{ctx.fillStyle=c;ctx.beginPath();for(const q of poly)ctx.lineTo(...at(q.x,q.z));ctx.closePath();ctx.fill();},seen=(x0,x1,z0,z1)=>x1>p.x-reachX&&x0<p.x+reachX&&z1>p.z-reachZ&&z0<p.z+reachZ;
 for(const w of WATER)if(seen(w.x0,w.x1,w.z0,w.z1))shape(w.poly,'#3f8596');
 for(const f of FIELDS)shape(f,'#7fae5a');for(const a of APRON)shape(a,'#8d928a');shape([{x:RUNWAY.a.x+15,z:RUNWAY.a.z},{x:RUNWAY.b.x+15,z:RUNWAY.b.z},{x:RUNWAY.b.x-15,z:RUNWAY.b.z},{x:RUNWAY.a.x-15,z:RUNWAY.a.z}],'#454b4b');for(const f of PLATFORMS)shape(f,'#c7bfa8');
 const edges=new Set(),rails=[],homes=new Map(),i0=Math.floor((p.x-reachX)/CELL)-1,i1=Math.floor((p.x+reachX)/CELL)+1,j0=Math.floor((p.z-reachZ)/CELL)-1,j1=Math.floor((p.z+reachZ)/CELL)+1;
 for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){const c=cells.get(i*1000+j);if(!c)continue;for(const e of c.edges)edges.add(e);rails.push(...c.rails);if(houses)for(const h of c.houses)if(seen(h.c[0].x-30,h.c[0].x+30,h.c[0].z-30,h.c[0].z+30))(homes.get(h.tone)||homes.set(h.tone,[]).get(h.tone)).push(h.c);}
 const most=s<.09?4:s<.16?5:s<.3?8:9,groups=Array.from({length:10},()=>[]);for(const e of edges)if(e.kind<=most)groups[e.kind].push(e.line);
 for(const t of TAXIWAYS)groups[3].push(t);ctx.lineJoin=ctx.lineCap='round';
 for(const edge of [true,false])for(let k=most;k>=0;k--){if(!groups[k].length||edge&&k>3)continue;ctx.strokeStyle=edge?'#4a5652':TONE[k];ctx.lineWidth=Math.max(k<4?2.2:k<7?1.3:.9,(k<4?11:k<7?7:4)*s)+(edge?1.6:0);ctx.beginPath();for(const l of groups[k]){ctx.moveTo(...at(l[0].x,l[0].z));for(let n=1;n<l.length;n++)ctx.lineTo(...at(l[n].x,l[n].z));}ctx.stroke();}
 for(const [tone,list]of homes){ctx.fillStyle=tone;/* Long paths get slow, so fill a few houses at a time. */let run=0;ctx.beginPath();for(const c of list){if(++run%24===0){ctx.fill();ctx.beginPath();}ctx.moveTo(...at(c[0].x,c[0].z));for(let n=1;n<4;n++)ctx.lineTo(...at(c[n].x,c[n].z));ctx.closePath();}ctx.fill();}
 ctx.lineCap='butt';const lines=()=>{ctx.beginPath();for(const l of rails){ctx.moveTo(...at(l[0].x,l[0].z));for(let n=1;n<l.length;n++)ctx.lineTo(...at(l[n].x,l[n].z));}ctx.stroke();};ctx.strokeStyle='#1b2222';ctx.lineWidth=Math.max(1.8,3.4*s);lines();if(s>.12){ctx.strokeStyle='#e7e0c8';ctx.lineWidth=Math.max(.9,1.6*s);ctx.setLineDash([5,5]);lines();ctx.setLineDash([]);}
 ctx.lineJoin='miter';
}
export const SHEET={x0:FAR.x0-60,x1:FAR.x1+60,z0:FAR.z0-60,z1:FAR.z1+60},NAMES=AREAS.map(([n,x,z])=>[n,x,z]).concat([['পদ্মা নদী',3650,-6900]]);
