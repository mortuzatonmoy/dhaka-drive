// What makes a street and its walls look used: covers, drains, broken kerbs, posters, windows on every side, planted
// dividers, fallen leaves, and grass, flowers and water plants wherever the ground is green or wet. Pure: fills block.pieces.
import {ROAD_CENTERS,GAPS,midOf,seededRandom,roadworkAt,isCircle} from './city-layout.js?v=dhaka-28';
import {plant} from './trees.js?v=dhaka-28';
const rgb=c=>[1,3,5].map(k=>parseInt(c.slice(k,k+2),16)),kinds=new Map(),kindOf=c=>{if(!kinds.has(c)){const [r,g,b]=rgb(c);kinds.set(c,g>r+8&&g>b+20?'green':b>r+34&&g>r+24?'water':'');}return kinds.get(c);};
export const isGreen=c=>kindOf(c)==='green',isWater=c=>kindOf(c)==='water';
/** A flat sheet of water among a block's boxes. */
export const waterBox=c=>c.h<.3&&c.w>4&&c.d>4&&c.y<1.2&&isWater(c.c);
const PLAIN=new Set(['estate','station','stadium','fort','zoo','mosque','shapla','assembly','lake','parking']);
/** Roads split by a planted strip, away from the starting streets, islands and works. */
export const dividerAt=(i,j)=>i%4===1&&i>1&&i<GAPS.length-1&&j>0&&j<GAPS.length-1&&(i*7+j*3)%5!==0&&!isCircle(i,j)&&!isCircle(i,j+1)&&!roadworkAt(i,j);
export function dividerParts(i,j){if(!dividerAt(i,j))return null;const z0=ROAD_CENTERS[j]+17,z1=ROAD_CENTERS[j]+GAPS[j]-17;return z1-z0<8?null:{x:ROAD_CENTERS[i],z0,z1};}
const near=(l,x,z,pad)=>l.some(o=>Math.abs(o.x-x)<o.hx+pad&&Math.abs(o.z-z)<o.hz+pad);
export function dressStreet(block){
 const {i,j}=block,r=seededRandom(i*6151+j*4099+77),x0=ROAD_CENTERS[i],z0=ROAD_CENTERS[j],gx=GAPS[i],gz=GAPS[j],put=(kind,x,y,z,o={})=>block.pieces.push({kind,x,y,z,w:1,h:1,d:1,ry:0,c:'#ffffff',...o}),span=(a,b)=>a+r()*(b-a),spin=()=>r()*6.283,poor=block.zone==='posh'?.25:block.zone==='slum'||block.zone==='old'?1.3:1;
 // Both streets this block looks after: one along z on its west side, one along x on its south side.
 for(const way of [0,1]){const len=way?gx:gz,at=(across,along)=>way?[x0+along,z0+across]:[x0+across,z0+along],turn=way?Math.PI/2:0;
  for(let k=0;k<Math.round(len/26);k++){const [x,z]=at((r()<.5?-1:1)*span(2,8.6),span(15,len-15));put('manhole',x,.088,z,{ry:spin(),c:r()<.5?'#7a827e':'#6b6f6a'});}
  for(let k=0;k<Math.round(len/15*poor);k++){const s=r()<.5?-1:1,[x,z]=at(s*span(9.6,10.7),span(14,len-14)),l=span(1.2,3.4);put('blot',x,.092,z,{ry:turn+(s>0?0:Math.PI)+span(-.12,.12),w:span(.7,1.3),d:l,c:['#837e70','#7a7669','#716f66'][Math.floor(r()*3)]});}
  for(let k=0;k<Math.round(len/22*poor);k++){const [x,z]=at((r()<.5?-1:1)*span(1.6,8.4),span(15,len-15));put('blot',x,.09,z,{ry:spin(),w:span(.7,1.9),d:span(.8,2.4),c:r()<.6?'#50534f':'#757871'});}
  // Covered drains along the kerb; here and there a slab is gone.
  for(let k=13;k<len-13;k+=3){const gone=r()<.05*poor,[x,z]=at(11.75,k+1.5);put(gone?'hole':'slab',x,.225,z,{ry:turn,c:gone?'#ffffff':['#a9a698','#b4b0a0','#9d9b8f'][Math.floor(r()*3)]});}
  for(let k=0;k<Math.round(len/20*poor);k++){const s=r()<.6?1:-1,[x,z]=at(s*span(10.75,11.05),span(14,len-14));put('rubble',x,.1,z,{ry:spin(),w:span(.7,1.2),h:span(.7,1.1),d:span(.7,1.2),c:r()<.5?'#b98a72':'#b9b3a2'});}
  for(let k=0;k<Math.round(len/14);k++){const s=r()<.7?1:-1,[x,z]=at(s*span(9.9,13),span(13,len-13));put('litter',x,Math.abs(way?z-z0:x-x0)>11?.24:.1,z,{ry:spin(),w:span(.7,1.3),d:span(.7,1.3)});}}
 for(const t of block.trees){for(let k=0;k<2;k++)put(t.kind==='krishna'?'petals':'litter',t.x+span(-1.6,1.6),t.y+(t.y<.3?.16:.05),t.z+span(-1.6,1.6),{ry:spin(),w:span(1.2,2),d:span(1.2,2)});if(t.kind==='krishna')for(let k=0;k<3;k++)put('petals',t.x+span(-3,3),t.y+.17,t.z+span(-3,3),{ry:spin(),w:span(1,1.8),d:span(1,1.8)});}
 divide(block,r,put);walls(block,r,put);greens(block,r,put);waters(block,r,put);
 return block;
}
function divide(block,r,put){
 const q=dividerParts(block.i,block.j);if(!q)return;const {x,z0,z1}=q,l=z1-z0,box=(w,h,d,y,z,c)=>block.cubes.push({w,h,d,x,y,z,c,ry:0});
 box(1.1,.34,l,.2,(z0+z1)/2,'#d8d2bf');box(.8,.1,l-.4,.4,(z0+z1)/2,'#6b5236');for(const [z,k]of [[z0,1],[z1,-1]])for(let n=0;n<4;n++)box(1.14,.3,.3,.2,z+k*(.13+n*.3),n%2?'#f0c45c':'#2b2f30');
 for(let z=z0+1.8;z<z1-1.4;z+=1.45)put(r()<.72?'bush':'grass',x,.42,z,{ry:r()*6.3,w:.62+r()*.2,h:.8+r()*.4,d:.8+r()*.3,c:['#4f7f42','#5f8f4a','#6f9a4c'][Math.floor(r()*3)]});
 for(let z=z0+6,n=0;z<z1-4;z+=11,n++)block.trees.push(plant((block.i+block.j+n)%2?'krishna':'palm',x,z,.62,.4));
 block.obstacles.push({x,z:(z0+z1)/2,hx:.55,hz:l/2,kind:'divider',h:.9});
}
/** Windows, posters, pipes and air conditioners on plain walls, wherever nothing stands in front of them. */
function walls(block,r,put){
 if(block.site&&PLAIN.has(block.site))return;const tin=block.pieces.filter(p=>p.kind==='tinsheet'),solids=block.cubes.concat(block.glows).filter(c=>c.h>.25&&c.y+c.h/2>1),wide=block.site||block.zone==='industry',bodies=solids.filter(c=>c.w>5.5&&c.d>5.5&&c.h>3&&!c.rx&&!c.rz);
 const all=solids;for(const c of bodies){const span=Math.hypot(c.w,c.d)/2+2.5,solids=all.filter(b=>b!==c&&Math.abs(b.x-c.x)<span+(b.w+b.d)/2&&Math.abs(b.z-c.z)<span+(b.w+b.d)/2);const s=Math.sin(c.ry||0),k=Math.cos(c.ry||0),top=c.y+c.h/2,foot=c.y-c.h/2;
  for(const [nx,nz]of [[1,0],[-1,0],[0,1],[0,-1]]){
   const half=nx?c.d/2:c.w/2,out=(nx?c.w:c.d)/2,yaw=(c.ry||0)+Math.atan2(nx,nz),at=(u,o)=>{const lx=nx*(out+o)+nz*u,lz=nz*(out+o)-nx*u;return [c.x+lx*k+lz*s,c.z-lx*s+lz*k];};
   const clear=(u,y,pw,ph)=>{for(const o of [.12,.5]){const [x,z]=at(u,o);for(const b of solids){if(b===c||Math.abs(b.y-y)>b.h/2+ph)continue;const dx=b.x-x,dz=b.z-z,bs=Math.sin(b.ry||0),bk=Math.cos(b.ry||0);if(Math.abs(dx*bk-dz*bs)<b.w/2+(nz?pw:.05)&&Math.abs(dx*bs+dz*bk)<b.d/2+(nx?pw:.05))return false;}}return true;};
   if(wide&&c.h>5&&half>3){const n=Math.floor((half*2-1.6)/3.5),f=Math.floor((c.h-1.6)/3.4);if(n>0)for(let a=0;a<n;a++)for(let b=0;b<f;b++){const u=(a-(n-1)/2)*3.5,y=foot+2.5+b*3.4;if(y+1>top||y<1.4||!clear(u,y,.95,.95))continue;const [x,z]=at(u,.04);put('window',x,y,z,{w:1.7,h:1.7,ry:yaw,c:block.site?'#efece2':'#c9c4b4'});if(r()<.16){const [ax,az]=at(u+.5,.3);block.cubes.push({w:.8,h:.52,d:.4,x:ax,y:y-1.2,z:az,c:'#d9dcd6',ry:yaw});}}
    if(clear(half-.5,top/2,.2,1)){const [x,z]=at(half-.5,.1);block.cubes.push({w:.13,h:c.h-.4,d:.13,x,y:c.y,z,c:'#8d979a',ry:yaw});}}
   // Bills pasted at the height of the hand, thickest in the markets and the old town.
   if(foot<.6&&!block.site?.includes('hospital')&&!tin.some(t=>Math.hypot(t.x-c.x,t.z-c.z)<Math.max(c.w,c.d)/2+.6)){const love={old:.62,market:.7,mid:.5,slum:.35,industry:.6,posh:.1}[block.zone]??.3;if(r()<love){const u0=(r()-.5)*(half*2-3.4),m=2+Math.floor(r()*4);for(let q=0;q<m;q++){const u=u0+q*.68,y=1.55+((q*7)%3)*.06;if(Math.abs(u)>half-.5||!clear(u,y,.34,.45))continue;const [x,z]=at(u,.025);put('bill',x,y,z,{w:.6,h:.84,ry:yaw,c:['#e0433a','#f2b632','#2f8a5c','#3678c2','#efe8d4','#d0568f'][Math.floor(r()*6)],rz:(r()-.5)*.09});}}}
  }}
}
/** Grass, wild flowers and bushes on green ground, clear of paths, walls and trunks. */
function greens(block,r,put){
 const flats=block.cubes.filter(c=>c.h<.16&&c.w>6&&c.d>6&&c.y<.5&&isGreen(c.c)&&!c.ry);if(!flats.length)return;const over=block.cubes.concat(block.glows).filter(c=>c.y+c.h/2>.27&&c.w*c.d>.3);
 for(const f of flats){const top=f.y+f.h/2,area=f.w*f.d,on=over.filter(c=>c!==f&&c.y+c.h/2>top+.005&&c.y-c.h/2<1.4),n=Math.min(340,Math.round(area/(block.type==='field'?7:3.6)));
  for(let q=0;q<n;q++){const x=f.x+(r()-.5)*(f.w-1.4),z=f.z+(r()-.5)*(f.d-1.4),k=r();if(on.some(c=>Math.abs(c.x-x)<(c.ry?Math.hypot(c.w,c.d)/2:c.w/2)+.45&&Math.abs(c.z-z)<(c.ry?Math.hypot(c.w,c.d)/2:c.d/2)+.45)||near(block.obstacles,x,z,.25))continue;
   const edge=Math.min(f.w/2-Math.abs(x-f.x),f.d/2-Math.abs(z-f.z)),kind=k<.7||block.type==='field'&&edge>4?'grass':k<.88||edge>4?'wildflower':'bush',s=kind==='bush'?.7+r()*.5:.85+r()*.5;
   put(kind,x,top-.01,z,{ry:r()*6.3,w:s,h:(kind==='grass'&&block.type==='field'?.55:.85)*s,d:s,c:kind==='wildflower'?['#f2c63d','#ffffff','#d0568f','#8a6fd0'][Math.floor(r()*4)]:['#6f9a4c','#7fa656','#5f8a45'][Math.floor(r()*3)]});}
  if(block.type==='park')for(const s of [-1,1])for(let u=-f.w/2+2;u<f.w/2-2;u+=1.7){const x=f.x+u,z=f.z+s*(f.d/2-.7);if(!near(block.obstacles,x,z,.4)&&Math.abs(u)>2.4)put('bush',x,top,z,{ry:r()*6,w:.95,h:.9,d:.75,c:'#5f8a45'});}
 }
}
/** Lilies, water hyacinth and reeds, mostly along the edge. */
function waters(block,r,put){for(const f of block.cubes)if(waterBox(f)&&!f.ry)pondPlants(f,r,(kind,x,z,o)=>{if(!near(block.obstacles.filter(q=>q.kind!=='water'),x,z,.6))put(kind,x,f.y+f.h/2,z,o);});}
export function pondPlants(f,r,put){
 const side=()=>{const a=r()<.5,s=r()<.5?-1:1;return a?[s*(f.w/2-.3),(r()-.5)*(f.d-1)]:[(r()-.5)*(f.w-1),s*(f.d/2-.3)];},per=(f.w+f.d)*2,n=Math.min(60,Math.round(per/3.2));
 for(let k=0;k<n;k++){const [u,v]=side(),q=r(),inn=q<.36?0:q<.68?.9+r()*1.6:1.4+r()*2.4,x=u-Math.sign(u)*(Math.abs(u)>f.w/2-.5?inn:0),z=v-Math.sign(v)*(Math.abs(v)>f.d/2-.5?inn:0);put(q<.36?'reed':q<.68?'hyacinth':'lily',f.x+x,f.z+z,{ry:r()*6.3,w:.8+r()*.5,h:.8+r()*.5,d:.8+r()*.5,c:q<.36?'#7d9a4a':q<.68?'#5f9a45':['#f3a6c4','#ffffff','#e8709c'][Math.floor(r()*3)]});}
}
