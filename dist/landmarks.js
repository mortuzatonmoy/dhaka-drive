// The well-known places of the city. Pure: each fills one block with plain boxes, drums and domes.
import {onPlot,plotGround} from './plots.js?v=dhaka-27';
import {railGround} from './platforms.js?v=dhaka-27';
import {seededRandom} from './city-layout.js?v=dhaka-27';
export const SITES={estate:'অভিজাত নিবাস',stadium:'জাতীয় ক্রীড়া মাঠ',fort:'পুরোনো কেল্লা',university:'নগর বিশ্ববিদ্যালয়',zoo:'চিড়িয়াখানা',mall:'আলোর মেলা মল',cinema:'রূপছায়া সিনেমা',station:'কমলা রেলস্টেশন',hospital:'হাসপাতাল',thana:'থানা',pump:'পেট্রোল পাম্প',parking:'পার্কিং',assembly:'সংসদ এলাকা',shapla:'শাপলা চত্বর',campus:'টিএসসি চত্বর',lake:'হাতিরঝিল',karwan:'কারওয়ান বাজার',sadarghat:'সদরঘাট',mosque:'জামে মসজিদ',school:'নগর উচ্চ বিদ্যালয়'};
const TAU=Math.PI*2;
/** kit: a(w,h,d,dx,y,dz,color,turn) box; glow the same but lit at night; drum(r,h,...); dome(w,h,...); solid(dx,dz,hx,hz); door(dx,dz,yaw,room); slot(dx,dz,yaw); W,D: size inside the pavement. */
export const SITE={
 estate({a,ground,door,slot,W,D,plots}){
  // Lawns and paved paths; estate.js draws the houses, gardens, walls and pools that stand on them.
  a(W-1,.06,D-1,0,.27,0,'#7fae5f');for(const p of plots){const g=plotGround(p),along=Math.abs(Math.sin(p.yaw))>.5,pave=(lx,lz,w,d,c)=>{const q=onPlot(p,lx,lz);a(along?d:w,.05,along?w:d,q.x,.302,q.z,c);},f=p.front;
   pave(0,(f+4)/2,3.4,f-4,'#c9c0ac');pave(7.95,(f+3.6)/2,5.6,f-3.6,'#8f8b80');pave(0,-10.4,15,7.6,'#d6ccb6');pave(0,-.4,18,12.2,'#b8b0a0');pave(11.7,-10.4,4,4,'#c4b48f');
   ground({surfaces:g.surfaces,solids:g.solids,rails:[]});door(g.door.x,g.door.z,g.door.yaw,g.door.room,{seed:g.door.seed,title:p.name});slot(g.slot.x,g.slot.z,g.slot.yaw,{fine:p.n%3?'gt':'car'});}
 },
 stadium({a,glow,solid,drum,W,D}){
  a(W-20,.08,D-20,0,.3,0,'#6f9f4f');for(let k=-3;k<=3;k++)a(5,.02,D-22,k*6,.36,0,k%2?'#79ab57':'#6a994b');a(3,.03,16,0,.39,0,'#d8c08a');
  const n=30,rx=W/2-6.5,rz=D/2-6.5;for(let k=0;k<n;k++){const t=k/n*TAU,x=Math.sin(t)*rx,z=Math.cos(t)*rz;if(x<0&&Math.abs(z)<6.5)continue;const yaw=Math.atan2(Math.sin(t)/rx,Math.cos(t)/rz),s=Math.sin(yaw),c=Math.cos(yaw);
   for(let q=0;q<4;q++)a(6.6,2.2+q*2,2,x+s*(q*1.9-2.6),1.1+q,z+c*(q*1.9-2.6),['#d6543f','#e9e4d2','#2f7f68','#e9e4d2'][q],yaw);a(6.7,.35,5.4,x+s*2.6,11.4,z+c*2.6,'#e8ebe8',yaw);a(.4,11,.4,x+s*4.6,5.7,z+c*4.6,'#8d979a',yaw);glow(5.4,.35,.2,x+s*.2,11,z+c*.2,'#e7e2c8',yaw);solid(x,z,3.4,3.4);}
  for(const x of [-1,1])for(const z of [-1,1]){const px=x*(W/2-1.6),pz=z*(D/2-1.6);drum(.35,27,px,13.5,pz,'#9aa3a6');glow(4.4,2.6,.4,px-x*.5,27,pz-z*.5,'#fff3cf',Math.atan2(-x,-z));solid(px,pz,.5,.5);}
  for(const z of [-7,7]){a(1.4,8,1.4,-W/2+2.5,4,z,'#c9402f');solid(-W/2+2.5,z,.7,.7);}a(1.2,1.8,15.4,-W/2+2.5,8.6,0,'#2f7f68');glow(.2,.9,9,-W/2+1.8,8.6,0,'#ffe9a8');
 },
 fort({a,solid,drum,dome,leafy,door,W,D}){
  const red='#b0583c',dark='#8c4230',pale='#e7d6b4';a(W-2,.08,D-2,0,.28,0,'#8fae68');a(4,.05,D-10,0,.34,0,'#cdb58a');a(W-10,.05,4,0,.34,0,'#cdb58a');
  for(const s of [-1,1]){a(W-6,5.5,1.6,0,2.9,s*(D/2-3),red);for(let x=-W/2+4;x<W/2-3;x+=2.2)a(1.2,.9,1.7,x,6.1,s*(D/2-3),dark);solid(0,s*(D/2-3),W/2-3,.8);}
  a(1.6,5.5,D-6,W/2-3,2.9,0,red);solid(W/2-3,0,.8,D/2-3);for(let z=-D/2+4;z<D/2-3;z+=2.2)a(1.7,.9,1.2,W/2-3,6.1,z,dark);
  for(const s of [-1,1]){const len=D/2-8;a(1.6,5.5,len,-W/2+3,2.9,s*(5+len/2),red);solid(-W/2+3,s*(5+len/2),.8,len/2);}
  // Gatehouse, corner bastions and a domed hall in the garden.
  for(const s of [-1,1]){a(4,10,3.4,-W/2+3.5,5.2,s*5.6,red);dome(3.4,3,-W/2+3.5,10.4,s*5.6,pale);solid(-W/2+3.5,s*5.6,2,1.7);}a(3.4,3.4,8.2,-W/2+3.5,8.4,0,red);a(3.6,.5,8.4,-W/2+3.5,10.2,0,pale);
  for(const x of [-1,1])for(const z of [-1,1]){drum(2.4,7.6,x*(W/2-3),4,z*(D/2-3),dark);dome(4,3.4,x*(W/2-3),8,z*(D/2-3),pale);solid(x*(W/2-3),z*(D/2-3),2.3,2.3);}
  a(16,.7,16,8,.6,0,pale);a(12,6,12,8,3.8,0,'#ecdfc4');dome(9.5,8.5,8,7.4,0,'#d9c38e');a(.25,2.4,.25,8,12.4,0,'#c79a3c');for(const x of [-1,1])for(const z of [-1,1]){drum(.7,9,8+x*6.4,4.7,z*6.4,'#ecdfc4');dome(1.9,2,8+x*6.4,9.6,z*6.4,'#d9c38e');}
  for(const s of [-1,1])for(let k=-1;k<=1;k++){a(1.9,3.6,.12,8+k*3.6,2.8,s*6.05,dark);a(.12,3.6,1.9,8+s*6.05,2.8,k*3.6,dark);}solid(8,0,6.3,6.3);door(1,0,-Math.PI/2,'museum');
  for(const [x,z]of [[-14,14],[-14,-14],[-4,18],[-4,-18],[18,19],[18,-19]])leafy(x,z,.9);
 },
 university({a,glow,solid,drum,leafy,door,W,D}){
  const brick='#b5644a',cream='#efe2c4';a(W-2,.08,D-2,0,.28,0,'#8ab065');a(W-14,.05,5,-6,.34,0,'#d8c7a0');
  a(12,11,40,W/2-10,5.7,0,brick);a(12.6,.5,40.6,W/2-10,11.4,0,cream);for(let f=0;f<3;f++)for(let z=-17.5;z<=17.5;z+=3.5){if(Math.abs(z)<3&&f===0)continue;(f+z>0?glow:a)(.12,1.9,1.7,W/2-16.05,2.4+f*3.5,z,'#4b6c74');a(.3,.25,2.3,W/2-16.1,3.6+f*3.5,z,cream);}
  // Portico and clock tower.
  for(let z=-7.5;z<=7.5;z+=3)drum(.45,8,W/2-19.2,4.2,z,cream);a(5,.8,18,W/2-18,8.6,0,cream);a(3.6,2.2,12,W/2-17.4,10,0,cream);a(6,24,6,W/2-9,12.2,0,brick);a(6.6,.6,6.6,W/2-9,20,0,cream);a(4.4,3,4.4,W/2-9,25.6,0,cream);a(2,3,2,W/2-9,28.4,0,'#3d6a63');glow(.15,3,3,W/2-12.1,17.4,0,'#fff6d8');a(.1,1.3,.2,W/2-12.25,17.9,0,'#22282a');a(.1,.2,1,W/2-12.25,17.4,.4,'#22282a');
  for(const s of [-1,1]){a(24,8,9,-4,4.3,s*(D/2-7),brick);a(24.6,.4,9.6,-4,8.4,s*(D/2-7),cream);for(let x=-10;x<=10;x+=4)for(const y of [2.4,5.9])a(2,1.6,.12,-4+x,y,s*(D/2-11.55),'#4b6c74');solid(-4,s*(D/2-7),12,4.5);}
  solid(W/2-10,0,6,20);for(let z=-7.5;z<=7.5;z+=5)solid(W/2-19.2,z,.45,.45);door(W/2-17,0,-Math.PI/2,'library');drum(3.4,.5,-10,.55,0,'#cfd3cb');drum(2.8,.1,-10,.85,0,'#4c9eae');drum(.35,3.2,-10,1.9,0,cream);solid(-10,0,2.6,2.6);
  for(const x of [-22,-16,-3,3])for(const z of [-10,10])leafy(x,z,1);
 },
 zoo({a,solid,drum,leafy,animal,W,D}){
  a(W-2,.08,D-2,0,.28,0,'#93b56c');a(W-6,.05,5,0,.34,0,'#d8c69c');a(5,.05,D-6,0,.34,0,'#d8c69c');
  for(const s of [-1,1]){drum(.9,6.5,-W/2+2.5,3.4,s*4.4,'#4f8a55');}a(1.2,1.6,11,-W/2+2.5,7,0,'#e6a83a');
  const pens=[[-1,-1,'elephant','#b59b6a'],[1,-1,'tiger','#7da05a'],[-1,1,'giraffe','#c4a766'],[1,1,'deer','#86ab5f']];
  for(const [sx,sz,kind,floor]of pens){const pw=W/2-8,pd=D/2-8,x=sx*(pw/2+4),z=sz*(pd/2+4);a(pw,.06,pd,x,.36,z,floor);for(const q of [-1,1]){for(let k=0;k<=8;k++){a(.14,1.9,.14,x-pw/2+k*pw/8,1.2,z+q*pd/2,'#5b4a36');a(.14,1.9,.14,x+q*pw/2,1.2,z-pd/2+k*pd/8,'#5b4a36');}for(const y of [.9,1.8]){a(pw,.1,.1,x,y,z+q*pd/2,'#6d5a41');a(.1,.1,pd,x+q*pw/2,y,z,'#6d5a41');}}
   solid(x,z,pw/2+.1,pd/2+.1);drum(3,.12,x+pw/4,.42,z+pd/5,'#5aa2b0');a(4,2.6,3,x+pw/2-3,1.6,z-pd/2+2.4,'#8d7355');a(4.6,.3,3.6,x+pw/2-3,3,z-pd/2+2.4,'#5f7a45');leafy(x-pw/2+3,z-pd/2+3,.9,true);for(const [dx,dz,yaw]of kind==='deer'?[[-6,2,.6],[-2,-3,2.4],[3,-1,4]]:kind==='elephant'?[[-4,-1,.8],[3,3,3.6]]:kind==='giraffe'?[[-3,1,1],[4,-3,2.6]]:[[-2,0,1.2]])animal(kind,x+dx,z+dz,yaw);}
 },
 mall({a,glow,solid,door,leafy,W,D}){
  const w=W-9,d=D-12;a(W-2,.06,D-2,0,.27,0,'#cfcabb');a(w,17,d,2,8.7,0,'#e6e8e6');a(w+.6,1,d+.6,2,17.6,0,'#c9402f');a(w-8,3,d-10,4,19.4,0,'#d3d8d8');
  const front=2-w/2;for(let f=0;f<4;f++){glow(.2,2.9,d-8,front-.08,3+f*4,0,f%2?'#78a9bb':'#6a9db2');a(.6,.35,d-6,front-.2,4.8+f*4,0,'#f4f2ea');}
  // Bright bands and panels that carry the front at night.
  const tone=['#ff5a8a','#ffd23d','#5ad1ff','#8dff7a'];for(let k=0;k<8;k++)glow(.3,3.2,3,front-.5,14.6,-d/2+5+k*(d-10)/7,tone[k%4]);for(const s of [-1,1]){glow(.4,14,.5,front-.3,8,s*(d/2-1.2),'#ff8ad0');glow(w-6,1.2,.25,2,14.4,s*(d/2+.15),'#5ad1ff');glow(w-6,.5,.25,2,11,s*(d/2+.15),'#ffd23d');}
  a(6,.5,14,front-2.4,4.7,0,'#39505a');for(const z of [-6,6])a(.5,4.4,.5,front-4.6,2.4,z,'#39505a');a(.2,3.6,5,front-.25,2,0,'#2b3b42');solid(2,0,w/2,d/2);door(front-1.1,0,-Math.PI/2,'mall');for(const z of [-d/2+3,d/2-3])leafy(front-3.4,z,.7);
 },
 cinema({a,glow,solid,door,drum,W,D}){
  const w=30,d=D-14,front=-w/2+4;a(W-2,.06,D-2,0,.27,0,'#bdb5a2');a(w,13,d,4,6.7,0,'#8d3b45');a(w+.5,.8,d+.5,4,13.5,0,'#f0d9a2');a(4,18,6,front+1,9.2,0,'#f0d9a2');glow(.3,12,1.6,front-1.1,11,0,'#ff5a5a');for(const s of [-1,1])for(let k=0;k<5;k++)glow(.3,10-k*1.6,.5,front-.2,6.5+k*.3,s*(4+k*1.5),['#ffd23d','#ff8a3d','#ff5a8a','#b06aff','#5ad1ff'][k]);
  a(5,.6,20,front-2.2,4.8,0,'#5a2430');for(let k=-9;k<=9;k++)glow(.35,.35,.35,front-4.8,4.8,k*1.05,k%2?'#fff0b0':'#ffb84d');for(const s of [-1,1]){a(.3,5,3.6,front-.2,8.6,s*(d/2-4),'#2f6f92');a(.32,2.6,2.4,front-.25,8.8,s*(d/2-4),'#e8a92d');drum(.3,4.4,front-4.2,2.4,s*8,'#f0d9a2');}a(.2,3.2,4.4,front-.1,1.8,0,'#2b1a20');solid(4,0,w/2,d/2);door(front-1,0,-Math.PI/2,'cinema');
 },
 station({a,solid,door,ground,W,D}){
  // West side: the hall. Middle: tracks. East side: the far platform. stations.js draws it all.
  a(W-1,.06,D-1,0,.27,0,'#b9b2a0');solid(-W/2+6,0,4,D/2-5);door(-W/2+1,0,-Math.PI/2,'terminal');ground(railGround(W,D));
 },
 hospital({a,glow,solid,door,leafy,W,D}){
  const w=W-9,d=Math.min(44,D-12);a(W-2,.06,D-2,0,.27,0,'#c4c8bf');a(w,15,d,2.5,7.7,0,'#eef1ee');a(w+.4,.6,d+.4,2.5,15.4,0,'#5aa39a');const f0=2.5-w/2;for(let f=0;f<4;f++)for(let z=-d/2+3;z<d/2-2;z+=3.6)if(f||Math.abs(z)>4)(f+Math.floor(z)&1?glow:a)(.12,1.8,2.2,f0-.03,2.4+f*3.5,z,'#5f8f99');glow(.3,3.6,1.1,f0-.25,12.6,0,'#ff3f3a');glow(.3,1.1,3.6,f0-.25,12.6,0,'#ff3f3a');a(5,.4,9,f0-2,4,0,'#5aa39a');for(const z of [-4,4])a(.35,3.8,.35,f0-4,2,z,'#dfe5e0');a(.15,3,3.6,f0-.1,1.7,0,'#4b6c74');solid(2.5,0,w/2,d/2);door(f0-1,0,-Math.PI/2,'hospital');for(const s of [-1,1])leafy(-W/2+3.4,s*(D/2-4),.7);
 },
 thana({a,glow,solid,door,leafy,slot,W,D}){
  a(W-2,.06,D-2,0,.27,0,'#b7b4a4');a(16,8,24,5,4.2,0,'#d9cfae');a(16.6,.5,24.6,5,8.4,0,'#27518f');a(16.1,1,24.1,5,4.4,0,'#27518f');for(let f=0;f<2;f++)for(let z=-10;z<=10;z+=4)if(f||z)a(.12,1.6,1.8,-3.05,2.3+f*3.9,z,'#48626c');a(3.4,.4,7,-4.6,3.7,0,'#27518f');for(const z of [-3,3])a(.35,3.5,.35,-6,1.9,z,'#e8e0c6');glow(.2,1,5,-3.2,6.9,0,'#8fc0ff');a(.12,2.6,2.4,-3.08,1.5,0,'#3a2b20');a(.12,9,.12,-10,4.7,-11,'#c8ccc8');a(.06,1.6,2.6,-10,8.3,-9.7,'#1f7a4c');glow(.08,.8,.8,-10.02,8.3,-9.9,'#e0433a');solid(5,0,8,12);door(-4,0,-Math.PI/2,'thana');for(const z of [9,13])slot(-11,z,-Math.PI/2);leafy(-W/2+4,-D/2+4,.8);
 },
 pump({a,glow,solid,drum,W,D}){
  a(W-1,.06,D-1,0,.27,0,'#a5a69c');const z0=0;a(13,.7,11,-2,5.6,z0,'#e8ebe6');a(13.2,.35,11.2,-2,5.2,z0,'#1f8a5b');glow(13.3,.25,11.3,-2,5.45,z0,'#ffe08a');for(const x of [-6.5,2.5]){drum(.22,5.2,x,2.7,z0,'#d5d9d3');}for(const x of [-4.4,.4]){a(.9,1.9,.7,x,1.3,z0,'#d6432f');glow(.7,.5,.74,x,1.8,z0,'#d5f2ff');a(1.7,.25,2.2,x,.4,z0,'#d8d3c2');solid(x,z0,.6,.6);}
  a(6,3.6,8,W/2-4.5,2,z0,'#d9d4c4');a(6.4,.3,8.4,W/2-4.5,3.9,z0,'#1f8a5b');glow(.1,1.7,5,W/2-7.55,1.9,z0,'#8fb9c4');solid(W/2-4.5,z0,3,4);drum(.2,8,-W/2+2,4.2,-D/2+2.5,'#8d979a');glow(.4,2.2,2.6,-W/2+2,8.4,-D/2+2.5,'#ffd23d');solid(-W/2+2,-D/2+2.5,.3,.3);
 },
 parking({a,glow,solid,drum,slot,W,D}){
  a(W-1,.06,D-1,0,.27,0,'#80857f');const rows=Math.floor((W-10)/13);for(let r=0;r<rows;r++){const x=-W/2+9+r*13+(W-10-rows*13)/2;for(let z=-D/2+4;z<=D/2-4;z+=3.4){a(5,.02,.12,x,.33,z,'#e9e6d2');if(z+3.4<=D/2-4)slot(x,z+1.7,r%2?Math.PI/2:-Math.PI/2);}}
  for(const s of [-1,1]){a(W-3,.9,.25,0,.7,s*(D/2-1.4),'#d8b13c');solid(0,s*(D/2-1.4),W/2-1.5,.15);}a(.25,.9,D-3,W/2-1.4,.7,0,'#d8b13c');solid(W/2-1.4,0,.15,D/2-1.5);a(2.2,2.6,2.2,-W/2+2.6,1.6,D/2-3.6,'#27518f');solid(-W/2+2.6,D/2-3.6,1.1,1.1);drum(.14,5,-W/2+2,2.7,-D/2+3,'#8d979a');glow(.2,1.6,1.6,-W/2+2,5.4,-D/2+3,'#5a9bff');
 },
 // Our own takes on well-known corners of Dhaka: the feel of the place, not a copy of its buildings.
 assembly({a,glow,solid,drum,leafy,door,W,D}){
  const grey='#b9b8b0',pale='#d3d1c6';a(W-2,.07,D-2,0,.28,0,'#7fa95b');a(W-12,.11,D-16,3,.33,0,'#4a93a6');a(16,.12,7,-W/2+13,.4,0,'#c98d6a');a(W-22,.6,34,5,.55,0,'#b5785a');
  for(const s of [-1,1])solid(3,s*(17.2+(D/2-25.2)/2),W/2-6,(D/2-25.2)/2,'water');solid((W/2-3+22)/2,0,(W/2-3-22)/2,17,'water');
  a(26,17,26,6,9,0,grey);a(27,1,27,6,17.9,0,pale);a(16,4,16,6,20,0,grey);a(17,.6,17,6,22.2,0,pale);for(const y of [4.6,8.8,13])a(26.4,.28,26.4,6,y,0,'#efeee6');
  // Tall slots and square lights cut into the walls.
  for(const s of [-1,1]){for(const k of [-8,0,8]){glow(3,9,.2,6+k,8.4,s*13.05,'#3c4d55');a(4,.4,.5,6+k,13.2,s*13.1,pale);glow(.2,9,3,6+s*13.05,8.4,k,'#3c4d55');}for(const x of [-1,1]){a(7,13,7,6+x*13,7,s*13,pale);a(7.4,.7,7.4,6+x*13,13.7,s*13,grey);for(const y of [4,9])glow(7.2,2.2,2.2,6+x*13,y,s*13,'#3c4d55');}}
  solid(6,0,13,13);for(const x of [-1,1])for(const z of [-1,1])solid(6+x*13,z*13,3.5,3.5);a(5,.5,10,-8.5,4.4,0,pale);for(const z of [-4,4])a(.6,4,.6,-10.6,2.3,z,grey);a(.2,3.2,4,-7.1,2.2,0,'#26343a');door(-8.2,0,-Math.PI/2,'hall');
  a(.16,14,.16,-W/2+7,7.2,-7,'#d8dbd6');a(.06,1.9,3.1,-W/2+7,13,-5.4,'#1f7a4c');glow(.08,1,1,-W/2+6.97,13,-5.6,'#e0433a');for(const z of [-D/2+5,D/2-5])for(let x=-W/2+6;x<W/2-4;x+=8)leafy(x,z,1);
 },
 shapla({a,glow,solid,drum,dome,leafy,W,D}){
  a(W-2,.07,D-2,0,.28,0,'#cbbfa4');drum(9.5,.7,0,.6,0,'#e4dfd0');drum(8.8,.16,0,.9,0,'#4b9fb4');solid(0,0,9.2,9.2);solid(0,0,6.8,10);
  // A water lily opening in the middle of the fountain.
  drum(1.1,2.4,0,2,0,'#5c9150');for(const [n,r,h,c,tilt]of [[10,3.4,.5,'#f4f1ea',0],[8,2.5,1.2,'#f6cfdc',.4],[6,1.5,2.1,'#f0a3bd',.8]])for(let k=0;k<n;k++){const t=k/n*TAU+tilt;a(1.5,.28,2.8,Math.sin(t)*r*.62,3+h*.62,Math.cos(t)*r*.62,c,t);a(1,.26,1.4,Math.sin(t)*r*.98,3.35+h,Math.cos(t)*r*.98,c,t);}dome(1.3,1.5,0,4.6,0,'#f2c63d');for(let k=0;k<12;k++){const t=k/12*TAU;glow(.14,2.6,.14,Math.sin(t)*7.4,2.1,Math.cos(t)*7.4,'#bfe8f2');}
  for(const x of [-1,1])for(const z of [-1,1]){leafy(x*(W/2-4),z*(D/2-4),.9);a(3,.45,.7,x*(W/2-10),.55,z*(D/2-3),'#8a6240');}for(let k=0;k<16;k++){const t=k/16*TAU;a(.5,.5,.5,Math.sin(t)*10.6,.6,Math.cos(t)*10.6,['#d5432f','#f2c63d','#e07ab0'][k%3],t);}
  for(const z of [-1,1]){glow(.2,5.4,8,W/2-2.6,8,z*(D/2-9),'#2f8fd0');a(.3,6,.3,W/2-2.4,3.2,z*(D/2-9),'#5f6b6d');}
 },
 campus({a,glow,solid,drum,dome,leafy,door,W,D}){
  const white='#ece7da',red='#a8513b';a(W-2,.07,D-2,0,.28,0,'#7fae58');a(5,.05,D-6,-W/2+8,.34,0,'#b98a68');a(W-10,.05,4,0,.34,0,'#b98a68');
  a(14,5.4,D-16,W/2-10,3,0,white);a(15,.4,D-15,W/2-10,5.8,0,red);for(let z=-D/2+11;z<D/2-9;z+=3.4){drum(.24,5,W/2-18.4,2.7,z,white);(z>0?glow:a)(.12,2.4,2.2,W/2-17.05,2.8,z,'#4b6c74');}a(3,.3,D-15,W/2-18,5.4,0,red);solid(W/2-10,0,7,D/2-8);door(W/2-18,0,-Math.PI/2,'canteen');
  dome(8,5,W/2-10,6,-D/2+13,'#dfe6e2');a(.9,8,.9,-W/2+8,4.3,0,'#5a5f60');a(2.6,.6,2.6,-W/2+8,.7,0,white);solid(-W/2+8,0,1.4,1.4);for(let k=0;k<5;k++){const t=k/5*TAU;a(.4,2.6,.4,-W/2+8+Math.sin(t)*1.1,8.6,Math.cos(t)*1.1,['#d5432f','#f2c63d','#2f7f68','#3678c2','#e07ab0'][k],t);}
  for(const [x,z]of [[-14,16],[-14,-16],[-4,18],[-4,-18],[2,12],[2,-12]])if(Math.abs(z)<D/2-3)leafy(x,z,1.15);for(const [x,z]of [[-6,6],[-6,-7],[-13,8]])a(2.4,.45,.6,x,.55,z,'#8a6240');
 },
 lake({a,glow,solid,drum,leafy,W,D}){
  a(W-2,.07,D-2,0,.28,0,'#86ad62');a(W-9,.11,D-13,0,.34,0,'#3f8fa8');for(const s of [-1,1]){a(W-6,.5,.6,0,.5,s*(D/2-6.2),'#d9d2c0');a(W-8,.05,3,0,.34,s*(D/2-3.6),'#c9a88a');}
  // A long arched footbridge with lights under the rail.
  const n=22,L=D-12;for(let k=0;k<n;k++){const u=(k+.5)/n,z=-L/2+u*L,y=.6+Math.sin(u*Math.PI)*3.4;a(4,.3,L/n+.25,0,y,z,'#d5d8d2');for(const s of [-1,1]){a(.1,1,.1,s*1.9,y+.6,z,'#e9ece8');a(.09,.09,L/n+.25,s*1.9,y+1.1,z,'#e9ece8');glow(.12,.12,L/n,s*2.02,y-.05,z,['#28d7ff','#ff3f7f','#ffd23d'][k%3]);}}
  for(const s of [-1,1]){const w=W/2-6.7;solid(s*(2.1+w/2),0,w/2,D/2-6.5,'water');for(const q of [-1,1]){a(.5,9,.5,s*2.3,5,q*7,'#e4e7e2');glow(.2,7,.2,s*2.55,5.4,q*7,'#28d7ff');}}
  a(7,.8,2.4,-W/4,.8,6,'#e8ebe6');a(6,1.3,2.1,-W/4,1.7,6,'#d6432f');a(6.6,.15,2.5,-W/4,2.5,6,'#f1ead6');for(let x=-W/2+5;x<W/2-3;x+=7)for(const s of [-1,1]){drum(.09,4.4,x,2.5,s*(D/2-5),'#6d7779');glow(.5,.3,.5,x,4.8,s*(D/2-5),'#fff0c4');}for(const s of [-1,1])for(let x=-W/2+8;x<W/2-6;x+=11)leafy(x,s*(D/2-2.4),.8);
 },
 karwan({a,glow,solid,drum,door,slot,W,D}){
  a(W-1,.06,D-1,0,.27,0,'#8f8875');const goods=['#d5432f','#e39a2e','#5f9a3f','#7a4b8a','#e8dcb0','#c9d06a','#3f7f3a'];
  for(const z of [-D/4-1,D/4+1]){const w=W-9,d=D/2-10;for(const s of [-1,1]){a(w,.2,d/2+.6,0,6.6,z+s*d/4,s<0?'#8f9aa0':'#7f8b91');}for(let x=-w/2+1;x<=w/2-1;x+=(w-2)/3)for(const s of [-1,0,1]){a(.3,6.4,.3,x,3.4,z+s*(d/2-.5),'#4f6a6e');solid(x,z+s*(d/2-.5),.2,.2);}for(let k=0;k<4;k++)glow(1.4,.1,.3,-w/2+3+k*(w-6)/3,6,z,'#fff0c4');
   for(let r=0;r<3;r++)for(const x of [-w/4,w/4]){const zz=z+(r-1)*(d/3);a(w/2-2.4,.55,2,x,.6,zz,'#8a6844');for(let q=0;q<5;q++){a((w/2-3)/5-.12,.4+((q*7+r*3)%5)*.12,1.7,x-(w/2-3)/2+(q+.5)*(w/2-3)/5,1.1,zz,goods[(q+r*2+(x>0?3:0))%7]);}solid(x,zz,w/4-1.2,1);}}
  for(let k=0;k<7;k++){a(.8,.7,.8,-W/2+4+k*1.1,.65,-1.6,'#a37d4d');a(.8,.7,.8,-W/2+4.5+k*1.1,1.35,-1.6,'#b98a52');}solid(-W/2+7.3,-1.6,4,.6);a(7,5,6,W/2-5,2.8,0,'#b9a184');a(7.4,.3,6.4,W/2-5,5.4,0,'#7d6a4c');a(.12,2.6,2.6,W/2-8.55,1.6,0,'#3a2b20');solid(W/2-5,0,3.5,3);door(W/2-9.6,0,-Math.PI/2,'depot');for(const z of [5,-5.5])slot(-W/2+5,z,-Math.PI/2);
  a(.3,8,.3,-W/2+2,4.2,D/2-3,'#5f6b6d');glow(.25,2.2,6,-W/2+2,8.6,D/2-6,'#ff7a2f');
 },
 sadarghat({a,glow,solid,drum,door,leafy,W,D}){
  a(W-1,.06,D-1,0,.27,0,'#b9b1a0');const w=16,x0=2;a(w,9,D-22,x0,4.8,0,'#d9c9a0');a(w+.8,.5,D-21,x0,9.4,0,'#a8433a');a(w-4,3,16,x0,11,0,'#d9c9a0');a(w-3,.4,17,x0,12.7,0,'#a8433a');for(let z=-D/2+15;z<D/2-13;z+=4)for(const y of [2.9,6.8])if(y>4||Math.abs(z)>3)(y>4?glow:a)(.12,2.2,2,x0-w/2-.05,y,z,'#4b6c74');for(let z=-D/2+13;z<=D/2-13;z+=6){drum(.32,8.6,x0-w/2-2.4,4.5,z,'#efe2c4');}a(3,.35,D-22,x0-w/2-1.6,8.9,0,'#efe2c4');glow(.2,1.6,12,x0-w/2-3.2,10.2,0,'#28d7ff');solid(x0,0,w/2,D/2-11);door(x0-w/2-1,0,-Math.PI/2,'terminal');
  for(let k=0;k<9;k++){const z=-D/2+8+k*(D-16)/8;a(1,.8,.8,-W/2+3.4,.7,z,['#a8433a','#3f8a55','#e0a62b','#8a6240'][k%4]);a(.7,.5,.6,-W/2+3.6,1.3,z+.1,'#b98a52');}for(const z of [-D/2+4,D/2-4])leafy(W/2-4,z,.9);
 },
 // The courtyard and door are on the east, so that prayers face west, as they do in Dhaka.
 mosque(k){
  const {W,D}=k,a=(w,h,d,x,...r)=>k.a(w,h,d,-x,...r),glow=(w,h,d,x,...r)=>k.glow(w,h,d,-x,...r),solid=(x,...r)=>k.solid(-x,...r),drum=(w,h,x,...r)=>k.drum(w,h,-x,...r),dome=(w,h,x,...r)=>k.dome(w,h,-x,...r),leafy=(x,...r)=>k.leafy(-x,...r),door=(x,z,yaw,room)=>k.door(-x,z,-yaw,room);
  const white='#f1efe4',green='#2f8f6a';a(W-2,.07,D-2,0,.28,0,'#d8d2c2');for(let x=-W/2+3;x<2;x+=2.4)a(.04,.02,D-8,x,.33,0,'#b9b2a0');const w=15,x0=W/2-10.5,d=Math.min(30,D-10);a(w,8,d,x0,4.3,0,white);a(w+.6,.5,d+.6,x0,8.5,0,green);
  for(let k=-2;k<=2;k++){const z=k*d/5.4;a(.14,4.2,2.6,x0-w/2-.05,2.5,z,k?green:'#2b3b34');a(.14,1.9,1.9,x0-w/2-.06,4.9,z,k?green:'#2b3b34');(k?glow:a)(.16,2.6,1.5,x0-w/2-.1,2.6,z,'#8fb9a8');}
  dome(8,7.4,x0,9.4,0,green);a(.16,2.2,.16,x0,14,0,'#d9b04a');for(const s of [-1,1]){dome(4.4,4,x0,9,s*(d/2-4),green);drum(1.1,21,x0-w/2+.4,10.7,s*(d/2+1.4),white);drum(1.7,.4,x0-w/2+.4,14.6,s*(d/2+1.4),green);drum(1.7,.4,x0-w/2+.4,18.6,s*(d/2+1.4),green);dome(2.2,3,x0-w/2+.4,21.6,s*(d/2+1.4),green);glow(.3,.3,.3,x0-w/2-1.2,19,s*(d/2+1.4),'#8dff9a');solid(x0-w/2+.4,s*(d/2+1.4),1.1,1.1);}
  solid(x0,0,w/2,d/2);door(x0-w/2-1,0,-Math.PI/2,'prayer');drum(2.4,.5,-W/2+4,.55,-D/2+9,'#e4dfd0');drum(1.9,.1,-W/2+4,.82,-D/2+9,'#4c9eae');solid(-W/2+4,-D/2+9,1.8,1.8);for(const z of [-D/2+4,D/2-4])leafy(-W/2+5,z,.8);
 },
 school({a,glow,solid,leafy,door,W,D}){
  const wall='#e8d08a',red='#b5533f';a(W-2,.07,D-2,0,.28,0,'#86ad62');a(W-22,.05,D-24,-6,.34,0,'#c9a878');
  a(11,10,D-14,W/2-8,5.3,0,wall);a(11.8,.5,D-13,W/2-8,10.5,0,red);a(W-28,6.8,9,-2,3.7,-D/2+8,wall);a(W-27,.5,10,-2,7.3,-D/2+8,red);for(let f=0;f<3;f++)for(let z=-D/2+10;z<D/2-8;z+=3.6){if(f===0&&Math.abs(z)<2.4)continue;a(.12,1.7,2,W/2-13.55,2.4+f*3.2,z,'#4b6c74');}for(let f=0;f<2;f++){for(let x=-W/2+16;x<W/2-18;x+=3.6)a(2,1.7,.12,x,2.4+f*3.2,-D/2+12.55,'#4b6c74');}
  solid(W/2-8,0,5.5,D/2-7);solid(-2,-D/2+8,(W-28)/2,4.5);door(W/2-14.5,0,-Math.PI/2,'classroom');a(.14,9,.14,-W/2+10,4.8,8,'#d8dbd6');a(.06,1.5,2.4,-W/2+10,8.4,9.3,'#1f7a4c');glow(.08,.8,.8,-W/2+9.97,8.4,9.1,'#e0433a');
  for(const s of [-1,1]){a(.3,1.9,D/2-7,-W/2+2.4,1.2,s*(D/4+2.4),wall);solid(-W/2+2.4,s*(D/4+2.4),.2,D/4-3.4);a(.9,3.6,.9,-W/2+2.4,2,s*4,red);}a(.7,.8,8.8,-W/2+2.4,4,0,red);glow(.2,.6,6,-W/2+2,4,0,'#fff0c4');for(const [x,z]of [[-W/2+7,D/2-6],[-W/2+7,-D/2+17],[4,D/2-5],[-8,D/2-5]])leafy(x,z,1);
 }
};
export function drawSite(kind,kit){SITE[kind](kit);}
/** The narrow lane through a big block: at most one, chosen the same way every time. */
export function alleyOf(i,j,houses){const n=seededRandom(i*977+j*3571+5);n();if(i===18||i===22||n()>.8)return null;const nx=houses[i],nz=houses[j];if(nx>=4)return {axis:'z',lot:Math.floor(nx/2)};if(nz>=4)return {axis:'x',lot:Math.floor(nz/2)};return null;}
export const ALLEY_HALF=1.9;
