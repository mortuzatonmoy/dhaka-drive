// Where the great houses of the rich quarter stand, and what is solid, wet or walkable on their land. Pure rules.
import {ROAD_CENTERS,GAPS,midOf,SPECIAL} from './city-layout.js?v=dhaka-28';
const NAMES=['নন্দন কানন','রাজবাড়ি','শান্তিনীড়','মেঘমহল','চাঁদের হাট','গুলবাগ','জলসাঘর','সোনার তরী','আনন্দ ভবন','নীলকুঠি'];
/** x,z: middle of the house; yaw: which way its front looks; front/back: how far the plot reaches from there. */
export const PLOTS=(()=>{const out=[];for(const [key,site]of Object.entries(SPECIAL)){if(site!=='estate')continue;const [i,j]=key.split(':').map(Number),W=GAPS[i]-22,cx=midOf(i),cz=midOf(j),wide=W>50;for(const s of wide?[-1,1]:[1])for(const e of [-1,1]){const n=out.length;out.push({i,j,n,x:cx+(wide?s*W/4:-3.4),z:cz+e*15.2,yaw:s*Math.PI/2,front:wide?W/4-.5:W/2+2.8,back:wide?W/4-.2:W/2-4,style:n%3,floors:[2,3,2,3,2,3,2,2,3,2][n%10],tint:Math.floor(n/3),name:NAMES[n%10]});}}return out;})();
export const POOL={x:0,z:-10.4,hx:5.5,hz:2.2,level:.38};
/** Turn a place on a plot into a place in the city. */
export function onPlot(p,lx,lz){const s=Math.sin(p.yaw),c=Math.cos(p.yaw);return {x:p.x+lx*c+lz*s,z:p.z-lx*s+lz*c};}
/** Ground of one plot, for the block it lies in. */
export function plotGround(p){
 const solids=[],surfaces=[],rect=(x,z,hx,hz,o={})=>({...onPlot(p,x,z),...(Math.abs(Math.sin(p.yaw))>.5?{hx:hz,hz:hx}:{hx,hz}),...o}),solid=(...a)=>solids.push(rect(...a)),walk=(x,z,hx,hz,y,kind)=>surfaces.push(rect(x,z,hx,hz,{y,...(kind?{kind}:{})})),f=p.front,b=p.back,face=[4.6,3.65,3.4][p.style],h=p.floors*3.5+.8;
 // The house, with its porch left open; walls round the plot with a gap for the path and one for the drive.
 solid(0,(face-5.4)/2,8.6,(face+5.4)/2,{h});if(p.style===0)for(const x of [-3,-1.35,1.35,3])solid(x,face+2.2,.3,.3,{h:7});if(p.style===2)for(let q=0;q<=5;q++)solid(-7.9+q*3.16,face+2.3,.2,.2,{h:7});if(p.style===1)for(const x of [-4.6,7.9])solid(x,5.4,.15,.15,{h:3.4});
 for(const [x0,x1]of [[-15,-1.6],[1.6,5.1],[10.8,15]])solid((x0+x1)/2,f-.35,(x1-x0)/2,.22,{h:2.2});for(const s of [-1,1])solid(s*15,(f-b)/2,.18,(f+b)/2-.3,{h:2.2});solid(0,-b+.25,15,.18,{h:2.2});
 solid(-8.2,(f+6.6)/2,1.7,1.7,{h:.75});solid(-11.2,(f+6.6)/2-2.95,.85,.3,{h:.8});for(const [x,z]of [[-12.6,f-3],[-4.4,f-2.6],[-12.8,6.4]])solid(x,z,.35,.35,{h:2});solid(11.7,POOL.z,.6,.6,{h:1});
 solid(POOL.x,POOL.z,POOL.hx+.35,POOL.hz+.35,{kind:'water',level:POOL.level});for(let q=0;q<4;q++)solid(-3.6+q*2.4,POOL.z+3.2,.34,.8,{h:.8});
 // Steps to the porch and its floor, and the terrace round the pool.
 const top=p.style===1?.55:p.style===2?.75:.8,out=p.style===1?face+.5:p.style===2?face+2.55:face+2.75;for(let q=0;q<3;q++)walk(0,out+.2+q*.42,3,.24,top-.17*(q+1),'step');walk(0,(face+out)/2,p.style===2?8.2:3.6,(out-face)/2,top);
 for(const s of [-1,1]){walk(0,POOL.z+s*3.1,7.4,.8,.45);walk(s*6.65,POOL.z,.85,3.7,.45);}walk(11.7,POOL.z,1.8,1.8,.47);
 const door=onPlot(p,0,face+.62),slot=onPlot(p,8,f-6.2);
 return {solids,surfaces,door:{...door,yaw:p.yaw,room:p.floors>2?'villa3':'villa2',seed:900+p.n,top},slot:{...slot,yaw:p.yaw,seed:4400+p.n}};
}
