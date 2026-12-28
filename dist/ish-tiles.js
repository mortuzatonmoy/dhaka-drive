// What stands on each 100 m tile of Ishwardi: houses, shops, works, fields, trees and stalls, as plain boxes. Pure: no Three.js.
import {BUILDINGS,LAMPS,STALLS,FIELDS,OPEN,PLATFORMS,TOWERS,WATER,seeded,roadGap,wet,onRails,buildingAt,inPolygon,zoneOf,inArea,insideWorld,groundHeight,FAR} from './ishwardi.js?v=dhaka-10';
export const TILE=100;
const WALL=['#d9c7a3','#b9cbb8','#cfa48c','#c9c4b2','#a3bcc0','#d2b48f','#b7a9bd','#e0cfae','#c4d2a8','#d8a27c'],TIN=['#8f9aa0','#a05f45','#7f8f94','#93705a','#6f8a90'],MUD=['#b98f68','#a87c57','#8fa6a0','#7c9b86','#c2a27c'],GLASS='#4d6b75',TRIM='#efe7d2',DOOR='#6b4a35';
// Trades, not names: these hang on shops whose real owners the map does not know.
export const SIGNS=['মুদি দোকান','ঔষধের দোকান','চা-নাস্তা','কাপড়ের দোকান','মোবাইল সার্ভিসিং','হার্ডওয়্যার','হোটেল ও রেস্তোরাঁ','জুতার দোকান','মিষ্টির দোকান','বই ও খাতা','দর্জি ঘর','সেলুন','ইলেকট্রনিক্স','ফলের দোকান','সাইকেল মেরামত','কনফেকশনারি'];
const index=(list,at=o=>o)=>{const m=new Map();for(const o of list){const p=at(o),k=Math.floor(p.x/TILE)+':'+Math.floor(p.z/TILE);(m.get(k)||m.set(k,[]).get(k)).push(o);}return m;};
const HOUSES=index(BUILDINGS),CARTS=index(STALLS),LIGHTS=index(LAMPS);
/** A pen that draws in a building's own axes with its street side at +z. */
function pen(b,block){
 const turn=(b.face||0)*Math.PI/2,yaw=b.yaw+turn,s=Math.sin(yaw),c=Math.cos(yaw),odd=(b.face||0)%2,W=odd?b.hz:b.hx,D=odd?b.hx:b.hz,at=(x,z)=>({x:b.x+x*c+z*s,z:b.z-x*s+z*c});
 const put=list=>(w,h,d,x,y,z,col,o={})=>list.push({w,h,d,...at(x,z),y,c:col,ry:yaw+(o.ry||0),rx:o.rx||0,rz:o.rz||0});return {W,D,yaw,at,a:put(block.cubes),glow:put(block.glows),drum:(r,h,x,y,z,col)=>block.cylinders.push({w:r,h,d:r,...at(x,z),y,c:col}),ball:(r,h,x,y,z,col)=>block.leaves.push({w:r,h,d:r,...at(x,z),y,c:col})};
}
function gable(p,h,rise,col,over=.45){const len=Math.hypot(p.D+over,rise),tilt=Math.atan2(rise,p.D+over);for(const s of [-1,1])p.a(p.W*2+over*2,.09,len,0,h+rise/2,s*(p.D+over)/2,col,{rx:s*tilt});}
function house(b,p,r,block){
 const {a,glow,W,D}=p,pick=l=>l[Math.floor(r()*l.length)];
 if(b.tin){const wall=pick(r()<.55?MUD:TIN);a(W*2+.7,.35,D*2+.7,0,.17,0,'#a08a68');a(W*2,b.h-.3,D*2,0,b.h/2+.1,0,wall);gable(p,b.h+.02,Math.min(1.5,D*.5),pick(TIN));for(const s of [-1,1])a(.1,Math.min(1.3,D*.45),D*.9,s*(W-.06),b.h+.4,0,wall);a(.95,1.9,.1,0,1.25,D+.02,DOOR);if(W>2.6)for(const s of [-1,1])(r()<.5?glow:a)(.7,.7,.1,s*W*.6,1.6,D+.02,GLASS);return;}
 const wall=pick(WALL),tall=b.floors,top=tall*3.1+.35;a(W*2+.3,.3,D*2+.3,0,.15,0,'#8d8676');a(W*2,top,D*2,0,top/2,0,wall);a(W*2+.35,.22,D*2+.35,0,top+.02,0,TRIM);
 if(tall>1||r()<.4)for(const [w,d,x,z]of [[W*2,.14,0,D-.07],[W*2,.14,0,.07-D],[.14,D*2,W-.07,0],[.14,D*2,.07-W,0]])a(w,.65,d,x,top+.4,z,wall);
 const cols=Math.max(1,Math.min(4,Math.floor(W*2/3))),deep=Math.max(1,Math.min(3,Math.floor(D*2/3.6)));
 for(let f=0;f<tall;f++){const y=f*3.1+1.85;for(let k=0;k<cols;k++){const x=(k-(cols-1)/2)*(W*2/cols);if(!(f===0&&(b.shop||k===(cols>>1))))(r()<.35?glow:a)(1.1,1.2,.1,x,y,D+.02,GLASS);if(b.real&&r()<.8)(r()<.3?glow:a)(1.05,1.15,.1,x,y,-D-.02,GLASS);}
  if(!b.crowded&&b.real)for(let k=0;k<deep;k++)for(const s of [-1,1])if(r()<.6)a(.1,1.1,1,s*(W+.02),y,(k-(deep-1)/2)*(D*2/deep),GLASS);
  if(f&&r()<.62){a(W*1.5,.14,1,0,f*3.1+.3,D+.48,TRIM);a(W*1.5,.07,.07,0,f*3.1+1.15,D+.94,'#5f6f6c');for(const q of [-1,0,1])a(.06,.85,.06,q*W*.74,f*3.1+.75,D+.94,'#5f6f6c');}}
 if(tall>1&&r()<.6){a(1.9,2.1,2.2,-W*.45,top+1.1,-D*.4,wall);p.drum(.55,1.1,W*.5,top+.9,-D*.45,'#23302f');}
 if(b.shop){const n=Math.max(1,Math.min(3,Math.floor(W*2/2.9)));for(let k=0;k<n;k++){const x=(k-(n-1)/2)*(W*2/n),open=r()<.75;if(open){a(W*2/n-.35,2.15,.06,x,1.4,D+.02,'#2a2622');glow(W*2/n-.6,.1,.08,x,2.3,D+.07,'#ffe2a6');for(let q=0;q<4;q++)a(.42,.32,.3,x+(q-1.5)*.5,.78,D+.24,['#c9502f','#e0b23c','#5f8f4a','#4d7fa0','#b5643f'][Math.floor(r()*5)]);a(W*2/n-.5,.55,.35,x,.4,D+.22,'#8a6844');}else a(W*2/n-.35,2.2,.08,x,1.35,D+.03,'#76888a');}
  a(W*2+.2,.08,1.25,0,2.72,D+.6,pick(['#b5473a','#2f7a66','#3b6f94','#c08a34','#8f9aa0']),{rx:.16});const q=p.at(0,D+.14);block.signs.push({type:Math.floor(r()*SIGNS.length),w:Math.min(4.6,W*1.8),h:.78,d:1,x:q.x,y:3.3,z:q.z,ry:p.yaw});}
 else a(1,2.05,.1,0,1.25,D+.03,DOOR);
}
function works(b,p,r){const {a,glow,W,D}=p,h=b.h,big=W*D>260,wall=b.kind===10?['#dfe4e6','#c7d3da','#e6dfd0','#b9c7cf'][Math.floor(r()*4)]:['#c9d0cd','#b7c4bf','#d6cdb8','#a9bcc4'][Math.floor(r()*4)],band=['#2f6f94','#3f8a6a','#b5643f','#5b6f9c'][Math.floor(r()*4)];
 a(W*2,h,D*2,0,h/2,0,wall);a(W*2+.1,.9,D*2+.1,0,h-.9,0,band);a(W*2+.1,1.1,D*2+.1,0,h*.52,0,GLASS);if(b.kind===3)for(let k=0,n=Math.max(1,Math.min(4,Math.floor(D/7)));k<n;k++){const d=D/n,z=-D+d*(2*k+1);for(const s of [-1,1])a(W*2+.5,.12,Math.hypot(d,1.2),0,h+.6,z+s*d/2,'#8f9da1',{rx:s*Math.atan2(1.2,d)});}else{a(W*2+.3,.4,D*2+.3,0,h+.1,0,'#8d999c');if(big)for(const s of [-1,1])a(W*.4,2.2,D*.3,s*W*.45,h+1.2,0,'#a9b3b5');}
 const n=Math.max(1,Math.min(5,Math.floor(W/6)));for(let k=0;k<n;k++){const x=(k-(n-1)/2)*(W*2/n);a(Math.min(4.2,W*1.2),Math.min(4,h*.5),.12,x,Math.min(2,h*.25),D+.05,'#5f6f74');glow(.6,.3,.2,x,Math.min(4.6,h*.6),D+.12,'#fff0c4');}}
function flats(b,p,r){const {a,glow,W,D}=p,n=b.floors,col=['#e9e4d6','#d8e2e4','#efd9c2'][b.id%3],strip=['#c9702f','#3f8a7a','#5b7fa6'][b.id%3];a(W*2,b.h,D*2,0,b.h/2,0,col);for(const s of [-1,1]){a(W*.3,b.h+.1,.2,s*W*.55,b.h/2,D+.06,strip);a(W*.3,b.h+.1,.2,s*W*.55,b.h/2,-D-.06,strip);}for(let f=0;f<n;f++){const y=f*3.1+1.8;(f%3===b.id%3?glow:a)(W*1.86,1.15,.1,0,y,D+.03,GLASS);a(W*1.86,1.15,.1,0,y,-D-.03,GLASS);a(.1,1.15,D*1.7,W+.03,y,0,GLASS);a(.1,1.15,D*1.7,-W-.03,y,0,GLASS);}a(W,3,D,0,b.h+1.5,0,'#cfd3cb');a(3,2.6,.2,0,1.4,D+.12,'#33474d');}
function mosque(b,p){const {a,W,D,drum,ball}=p,h=5.6;a(W*2+.4,.5,D*2+.4,0,.25,0,'#cfc8b4');a(W*2,h,D*2,0,h/2,0,'#f1efe4');a(W*2+.4,.4,D*2+.4,0,h,0,'#2f8f6a');const n=Math.max(3,Math.min(5,Math.floor(W)));for(let k=0;k<n;k++){const x=(k-(n-1)/2)*(W*2/n);a(W*1.3/n,2.7,.1,x,1.8,D+.03,'#2f7a62');a(W*.8/n,.8,.1,x,3.4,D+.03,'#2f7a62',{rz:Math.PI/4});}const q=Math.min(2.6,Math.min(W,D)*.55);drum(q*.95,.8,0,h+.5,0,'#f1efe4');ball(q,q*1.05,0,h+1.1,0,'#2f8f6a');a(.1,1.2,.1,0,h+1.1+q*1.4,0,'#d9b04a');for(const s of [-1,1]){const x=s*(W-.1);drum(.75,11,x,5.5,D+.3,'#f1efe4');drum(1.05,.3,x,8.2,D+.3,'#2f8f6a');ball(.85,1.2,x,11.2,D+.3,'#2f8f6a');}}
function school(b,p,r){const {a,W,D}=p,n=b.floors,h=n*3.3;a(W*2,h,D*2-1.4,0,h/2,-.7,'#e4d2a4');a(W*2+.6,.3,D*2+.6,0,h+.1,0,'#a9473a');for(let f=0;f<n;f++){a(W*2,.2,1.5,0,f*3.3+.1,D-.7,TRIM);for(let x=-W+.3;x<=W;x+=3.2){a(.26,3.1,.26,x,f*3.3+1.65,D-.2,'#a9473a');a(1.2,1.3,.1,x+1.6,f*3.3+1.8,D-1.38,x>0?GLASS:DOOR);}if(f)a(W*2,.1,.08,0,f*3.3+1,D-.1,'#a9473a');}}
const SPECIAL={1:mosque,3:works,5:school,6:flats,10:works,11:flats,
 2(b,p){const {a,W,D}=p;a(W*2-.6,3.4,D*2-1.4,0,1.95,0,'#b0573f');a(W*2-.5,.3,D*2-1.3,0,3.4,0,TRIM);a(W*2+2.4,.16,D*2+4.4,0,4.7,0,'#7f8c8f',{});for(const s of [-1,1])for(let x=-W+.6;x<=W;x+=3.6)a(.18,4.6,.18,x,2.3,s*(D+1.7),'#2f6b4f');for(let x=-W+1.4;x<W-1;x+=3)for(const s of [-1,1])a(1.1,2.1,.1,x,1.5,s*(D-.67),Math.round(x)%2?GLASS:DOOR);},
 4(b,p){const {a,W,D}=p;a(W*2,2.6,D*2,0,1.3,0,'#cfe6df');gable(p,2.6,1,'#dff0ea',.1);},
 8(b,p){const {drum,ball,a}=p,q=Math.min(b.hx,b.hz);drum(q*.86,44,0,22,0,'#e3e6e4');drum(q*.9,1.2,0,30,0,'#b9c4c6');drum(q*.9,1.2,0,43.6,0,'#b9c4c6');ball(q*.87,17,0,44,0,'#d7dcdb');a(q*1.7,17,q*.8,0,8.5,q*.8,'#cfd8dc');drum(1.6,34,q*.98,40,0,'#d6543f');},
 9(b,p){const q=Math.min(b.hx,b.hz);p.drum(q,b.h,0,b.h/2,0,'#eceee9');p.drum(q+.06,.3,0,b.h*.7,0,'#9fb0b4');p.a(.5,b.h,.3,0,b.h/2,q+.1,'#8a979a');},
 12(b,p){const {a,drum,W,D}=p;a(W*2,7,D*2,0,3.5,0,'#b7c4c8');for(let x=-W+W/3;x<W;x+=W*2/3)drum(Math.min(W/3.6,D*.8),2.4,x,8,0,'#8b999d');},
 13(b,p){const {a,W,D}=p;a(W*2,.6,D*2,0,5.4,0,'#d6432f');for(const x of [-1,1])for(const z of [-1,1])a(.4,5.2,.4,x*(W-1),2.6,z*(D-1),'#e8ebe8');},
 14(b,p){const {a,drum,W,D}=p,q=Math.min(W,D);a(W*1.7,9,D*1.7,0,4.5,0,'#c3cdd0');a(W*1.74,2.4,D*1.74,0,1.6,0,'#7d8d93');drum(q*.62,5.5,0,11.6,0,'#dfe4e4');drum(q*.66,.5,0,14.2,0,'#a9b6ba');}
};
const stallColors=['#d6432f','#2f7f68','#e0a93a','#3b6f94'];
function stall(q,block){const b={x:q.x,z:q.z,yaw:q.yaw,hx:1.2,hz:.8,face:0},p=pen(b,block),{a,drum}=p,c=stallColors[Math.abs(Math.round(q.x))%4];
 if(q.kind==='tea'){a(2.2,.9,.9,0,.5,0,'#8a6240');a(2.6,.08,2.4,0,2.35,.3,c,{rx:.12});for(const s of [-1,1])for(const z of [-.7,1.2])a(.07,2.3,.07,s*1.15,1.15,z,'#6b4a35');drum(.2,.36,-.6,1.14,0,'#9aa5a8');for(let k=0;k<4;k++)drum(.09,.26,.1+k*.24,1.08,-.1,['#d9a44a','#c06a3a','#e8dcb8','#a85a4a'][k]);for(const s of [-1,1])a(1.6,.1,.34,s*1.1,.46,2.9,'#8a6240');}
 else if(q.kind==='veg'){a(2.3,.5,1.3,0,.45,0,'#9a7548');for(let k=0;k<6;k++)p.ball(.24,.17,-.85+(k%3)*.85,.78,k<3?-.3:.3,['#5f9a3f','#d5432f','#e39a2e','#7a4b8a','#c9d06a','#e8dcb0'][k]);a(2.5,.06,1.9,0,2.2,0,c);for(const s of [-1,1])a(.06,2.2,.06,s*1.1,1.1,-.7,'#6b4a35');}
 else{a(1.3,.8,.8,0,.8,0,c);a(1.5,.06,1.1,0,1.95,0,'#f1ead6');for(const s of [-1,1])a(.05,1.1,.05,s*.6,1.5,-.3,'#8a979a');drum(.3,.1,-.65,.3,.3,'#26323a');drum(.3,.1,.65,.3,.3,'#26323a');}
 block.obstacles.push({x:q.x,z:q.z,hx:1.15,hz:.7,yaw:q.yaw,h:1.4});}
const named=new Map();for(const b of BUILDINGS)if(b.name)named.set(b.id,b);
export function makeTile(i,j){
 const block={i,j,key:i+':'+j,type:'town',zone:'mid',cubes:[],cylinders:[],leaves:[],signs:[],obstacles:[],surfaces:[],glows:[],pools:[],doors:[],slots:[],animals:[],alley:null,bridges:0},x0=i*TILE,z0=j*TILE,cx=x0+TILE/2,cz=z0+TILE/2,rng=seeded(i*7919+j*104729+90001),houses=HOUSES.get(block.key)||[],zone=zoneOf(cx,cz);
 for(const b of houses){const p=pen(b,block),r=seeded(b.id*31+5);b.crowded??=houses.length>22;(SPECIAL[b.kind]||house)(b,p,r,block);
  if(b.kind===8||b.kind===9){const q=Math.min(b.hx,b.hz)*.86;block.obstacles.push({x:b.x,z:b.z,hx:q*.86,hz:q*.86,yaw:0,h:b.h},{x:b.x,z:b.z,hx:q*.86,hz:q*.86,yaw:Math.PI/4,h:b.h});}else if(b.kind!==13)block.obstacles.push({x:b.x,z:b.z,hx:b.hx,hz:b.hz,yaw:b.yaw,h:b.tin?b.h+.4:b.kind===0?b.floors*3.1+.4:b.h});
  if(b.kind===0||b.kind===5){const q=p.at(0,p.D+(b.shop?1.15:.95));if(insideWorld(q.x,q.z,.5)&&!buildingAt(q.x,q.z,.3))block.doors.push({x:q.x,z:q.z,yaw:p.yaw,room:b.kind===5?'library':b.shop?'shop':b.tin?'tin':'flat',seed:9000+b.id,label:b.name||''});}}
 for(const q of CARTS.get(block.key)||[])stall(q,block);
 for(const q of LIGHTS.get(block.key)||[]){const s=Math.sin(q.yaw),c=Math.cos(q.yaw);block.cubes.push({w:.14,h:6.4,d:.14,x:q.x,y:3.2,z:q.z,c:'#6d7779'},{w:.1,h:.1,d:1.9,x:q.x+s*.9,y:6.35,z:q.z+c*.9,ry:q.yaw,c:'#6d7779'});block.glows.push({w:.34,h:.12,d:.7,x:q.x+s*1.8,y:6.28,z:q.z+c*1.8,ry:q.yaw,c:'#fff0c4'});block.pools.push({w:6,h:6,d:1,x:q.x+s*2.2,y:.07,z:q.z+c*2.2,rx:-Math.PI/2});block.obstacles.push({x:q.x,z:q.z,hx:.12,hz:.12,kind:'post',h:6.4});}
 const open=(x,z,room)=>inArea(x,z,4)&&roadGap(x,z)>room&&!wet(x,z)&&!onRails(x,z)&&!buildingAt(x,z,room)&&!OPEN.some(o=>inPolygon(o,x,z))&&groundHeight(x,z)===0;
 // Crops where nothing is built.
 if(zone!=='bazar')for(const [fx,fz]of [[.26,.26],[.74,.26],[.26,.74],[.74,.74]]){const x=x0+fx*TILE,z=z0+fz*TILE,w=38+rng()*6,d=38+rng()*6;if(rng()<.18||![[0,0],[1,1],[1,-1],[-1,1],[-1,-1],[1,0],[0,1],[-1,0],[0,-1]].every(([a,b])=>open(x+a*w/2,z+b*d/2,1.6)))continue;const k=rng(),kind=k<.5?0:k<.72?1:k<.84?2:k<.94?3:4,soil=['#6f9a4c','#c9b45a','#d9c23a','#7d9a45','#9c8357'][kind],crop=['#86b558','#dcc566','#f0d83c','#5f8a3a','#8a7049'][kind],along=rng()<.5;
   block.cubes.push({w:w+1.4,h:.05,d:d+1.4,x,y:.02,z,c:'#a08a5c'},{w,h:.07,d,x,y:.035,z,c:soil});for(let q=0;q<8;q++){const u=(q-3.5)*((along?w:d)/8);block.cubes.push({w:along?1.6:w-1,h:kind===3?.7:.3,d:along?d-1:1.6,x:x+(along?u:0),y:kind===3?.35:.17,z:z+(along?0:u),c:crop});}block.crops=(block.crops||0)+1;}
 // Litchi and mango orchards, then loose trees and palms round the houses.
 const plant=(x,z,s,palm)=>{const y=0;if(palm){block.cylinders.push({w:.17,h:7*s,d:.17,x,y:3.5*s,z,c:'#8a6f4c'});for(let k=0;k<6;k++)block.cubes.push({w:.5,h:.06,d:2.9*s,x:x+Math.sin(k*1.047)*1.2*s,y:7*s-.35,z:z+Math.cos(k*1.047)*1.2*s,c:k%2?'#4f7f3a':'#5f9147',ry:k*1.047,rx:.42});}else{block.cylinders.push({w:.2*s,h:2.5*s,d:.2*s,x,y:1.25*s,z,c:'#6f5439'});block.leaves.push({w:2*s,h:1.7*s,d:2*s,x,y:3.5*s,z,c:rng()<.5?'#4f7d3a':'#5f8f45'},{w:1.35*s,h:1.2*s,d:1.35*s,x:x+.9*s,y:4.3*s,z:z-.5*s,c:'#6b9c4e'});}block.obstacles.push({x,z,hx:.3,hz:.3,kind:'tree',h:(palm?7:5)*s});};
 if(zone==='village'&&!block.crops&&houses.length<8&&rng()<.4)for(let a=0;a<5;a++)for(let b=0;b<5;b++){const x=x0+14+a*17,z=z0+14+b*17;if(open(x,z,2.4))plant(x,z,.95+rng()*.35,false);}
 const wish=zone==='bazar'?(houses.length>14?6:17):zone==='town'?(houses.length>18?9:19):houses.length?17:9;for(let n=0;n<wish;n++){const x=x0+rng()*TILE,z=z0+rng()*TILE;if(open(x,z,1.5)&&!block.cubes.some(q=>q.h<.1&&q.w>30&&Math.abs(q.x-x)<q.w/2&&Math.abs(q.z-z)<q.d/2))plant(x,z,.8+rng()*.6,rng()<.4);}
 // Bushes and tufts of long grass on ground that is left over.
 for(let n=0;n<(zone==='village'?26:30);n++){const x=x0+rng()*TILE,z=z0+rng()*TILE;if(!open(x,z,.7)||block.cubes.some(q=>q.h<.1&&q.w>30&&Math.abs(q.x-x)<q.w/2+1&&Math.abs(q.z-z)<q.d/2+1))continue;const s=.35+rng()*.55;if(rng()<.45)block.leaves.push({w:s*1.2,h:s*.8,d:s*1.1,x,y:s*.35,z,c:rng()<.5?'#6f9446':'#5d8540'});else for(let k=0;k<5;k++)block.cubes.push({w:.04,h:.35+rng()*.35,d:.07,x:x+(rng()-.5)*.5,y:.18,z:z+(rng()-.5)*.5,c:rng()<.5?'#a3b45a':'#8aa04c',ry:rng()*3,rx:(rng()-.5)*.5});}
 return block;
}
export const tileOf=v=>Math.floor(v/TILE);
/** Rows of shops hide what is behind them, so the dense centre is drawn less far. */
export const reachAt=(x,z,most=330)=>Math.min(most,{bazar:235,town:285}[zoneOf(x,z)]||most);
/** Tiles near enough to draw in detail. */
export function tilesNear(x,z,reach=reachAt(x,z)){const out=[],i0=tileOf(x-reach),i1=tileOf(x+reach),j0=tileOf(z-reach),j1=tileOf(z+reach);for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++)if(Math.hypot((i+.5)*TILE-x,(j+.5)*TILE-z)<reach)out.push({i,j,key:i+':'+j});return out;}
