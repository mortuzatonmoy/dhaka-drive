// Small things that make a block look lived in: washing and plants on roofs, AC boxes, posters, bins, tangled wires. Pure.
import {seededRandom} from './city-layout.js?v=dhaka-12';
const WASH=['#d0568f','#f2b632','#3678c2','#efe8d4','#2f9d72','#c9564a','#7a5fa0'],POSTER=['#e9dfc2','#d9b04a','#c9564a','#8fb7c4','#e6e6e0'];
export const BLADES=['হোটেল','ফার্মেসি','বিরিয়ানি','মোবাইল','জুস বার','সেলুন','চা-কফি','রেস্তোরাঁ','মিষ্টি','ফাস্টফুড'];
export const NEON=['#ff3f7f','#28d7ff','#ffd23d','#5dff8f','#b06bff','#ff7a2f'];
const SIGNED={mid:.7,market:.75,old:.6,posh:.7,industry:.12,slum:.06};
/** Adds plain boxes to a finished block of houses. Its own dice, so nothing else on the map moves. */
export function dressBlock(block,{x0,z0,w,d,zone}){
 const r=seededRandom(block.i*3571+block.j*9973+5),put=(w,h,d,x,y,z,c,ry=0,rx=0,rz=0)=>block.cubes.push({w,h,d,x,y,z,c,ry,rx,rz}),bodies=block.cubes.filter(c=>c.w>6&&c.d>5.5&&c.h>3&&c.w<20&&c.d<20);
 block.neons=[];block.blades=[];
 for(const b of bodies){
  const top=b.y+b.h/2,s=Math.sin(b.ry||0),k=Math.cos(b.ry||0),at=(x,z)=>[b.x+x*k+z*s,b.z-x*s+z*k],box=(w,h,d,lx,y,lz,c,rz=0)=>{const [x,z]=at(lx,lz);put(w,h,d,x,y,z,c,b.ry||0,0,rz);},hw=b.w/2,hd=b.d/2;
  // Upright signs that glow after dark, fixed to the street side.
  if(r()<(SIGNED[zone]||0)&&b.h>5.6){const type=Math.floor(r()*BLADES.length),c=NEON[Math.floor(r()*6)],e=r()<.5?-1:1,tall=Math.min(3.6,b.h-3.4),y=3.5+tall/2,[x,z]=at(e*(hw-.45),hd+.95);block.blades.push({type,w:tall,h:.86,d:1,x,y,z,ry:(b.ry||0)+Math.PI/2,rz:-Math.PI/2,c});for(const q of [-1,1]){const [nx,nz]=at(e*(hw-.45),hd+.95+q*.5);block.neons.push({w:.07,h:tall+.12,d:.07,x:nx,y,z:nz,ry:b.ry||0,c});}for(const q of [-1,1]){const [nx,nz]=at(e*(hw-.45),hd+.95);block.neons.push({w:.07,h:.07,d:1.07,x:nx,y:y+q*(tall/2+.06),z:nz,ry:b.ry||0,c});}box(.06,.06,1,e*(hw-.45),y+tall/2-.2,hd+.4,'#5f6b6d');}
  if(top>9&&r()<.42&&zone!=='slum'){const c=NEON[Math.floor(r()*6)],[x,z]=at(0,hd+.12);block.neons.push({w:b.w-.4,h:.1,d:.1,x,y:top-.25,z,ry:b.ry||0,c});}
  if(top>22)continue;
  const kind=r();
  if(kind<.34){box(.06,1.7,.06,-hw+.9,top+.85,-.6,'#5f6b6d');box(.06,1.7,.06,hw-.9,top+.85,-.6,'#5f6b6d');box(b.w-1.8,.025,.025,0,top+1.62,-.6,'#2b3033');for(let q=0;q<5;q++)if(r()<.85)box(.5+r()*.45,.65+r()*.35,.03,-hw+1.6+q*(b.w-3.2)/4,top+1.22,-.6,WASH[Math.floor(r()*7)]);}
  else if(kind<.62)for(let q=0;q<5;q++){const x=-hw+1+q*(b.w-2)/4;box(.42,.36,.42,x,top+.2,hd-.75,'#a8593a');box(.55,.5+r()*.5,.55,x,top+.65,hd-.75,r()<.5?'#4f8a3f':'#6ba04c',r()*.4);}
  else if(kind<.72){box(.08,1.3,.08,hw-1.2,top+.65,0,'#8b9390');box(.95,.95,.08,hw-1.2,top+1.35,.2,'#d5dad6',.3);}
  // Air conditioners and pipes on the side walls.
  if(b.h>5&&zone!=='slum')for(const e of [-1,1]){if(r()<.6){const y=2.9+Math.floor(r()*Math.max(1,(b.h-3)/3.1))*3.1+.9;box(.36,.56,.85,e*(hw+.18),Math.min(y,top-.6),(r()-.5)*(b.d-3),'#d9dcd6');}if(r()<.4)box(.1,b.h-.3,.1,e*(hw+.05),b.y,-hd+.5,'#7f8f94');}
 }
 // Posters in a row, bins and flower tubs on the pavement, meter boxes and spare wire on the poles.
 const outer=[];for(let z=z0+17;z<z0+d-16;z+=9)outer.push([x0+11.45,z]);for(const [x,z]of outer){const q=r();if(q<.13){block.cylinders.push({w:.28,h:.75,d:.28,x,y:.6,z,c:'#2f7f68'});}else if(q<.24&&zone!=='slum'){put(.55,.4,.9,x,.42,z,'#b9a184');put(.5,.45,.8,x,.8,z,r()<.5?'#5f9147':'#c9648a');}}
 for(let k=14;k<d+12;k+=36){const x=x0+11.35,z=z0+k;if(r()<.55){put(.42,.7,.34,x,5.3,z,'#6b777a');for(let q=0;q<4;q++)put(.03,.03,1.1+r()*.7,x+(r()-.5)*.3,6.6+r()*.6,z+(r()-.5)*.5,'#1f2729',r()*3,(r()-.5)*.9);}
  for(let q=0;q<3;q++)if(r()<.5)put(.02,.42,.3,x-.11,1.5+q*.5,z,POSTER[Math.floor(r()*5)],0,(r()-.5)*.1);}
 return block;
}
