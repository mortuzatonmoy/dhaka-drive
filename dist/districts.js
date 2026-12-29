// Neighbourhoods and the buildings that give each its look. Pure: writes plain boxes in the city's own format.
import {washing} from './facade.js?v=dhaka-16';
import {GRID_SIZE,seededRandom} from './city-layout.js?v=dhaka-16';
export const ZONES={
 mid:{name:'মাঝশহর',map:'#294749'},old:{name:'পুরান ঢাকা',map:'#7a4a35'},posh:{name:'অভিজাত এলাকা',map:'#5b7688'},market:{name:'বাজারপাড়া',map:'#8a6a26'},slum:{name:'বস্তি এলাকা',map:'#4a5560'},industry:{name:'শিল্প এলাকা',map:'#6b5f7a'}
};
// The first five surround the starting point; the rest are scattered over the city.
const SEEDS=(()=>{
 const seeds=[[20,20,'mid'],[16.5,18.5,'old'],[20.5,15.5,'market'],[24.5,21,'posh'],[18,24.5,'slum'],[28,15.5,'industry'],[29.5,14,'industry'],[33,24,'industry'],[9,24,'industry']],kinds=['old','posh','mid','market','slum'],rng=seededRandom(4177);let n=0;
 for(let t=0;t<900&&seeds.length<38;t++){const i=rng()*GRID_SIZE,j=rng()*GRID_SIZE;if(seeds.some(s=>Math.hypot(s[0]-i,s[1]-j)<4.7))continue;seeds.push([i,j,kinds[n++%5]]);}
 return seeds;
})();
export function zoneAt(i,j){let best=null,d=Infinity;for(const s of SEEDS){const q=Math.hypot(s[0]-i-.5,s[1]-j-.5);if(q<d){d=q;best=s;}}return best[2];}
const pick2=(l,n)=>l[Math.abs(Math.round(n*13))%l.length];
const pick=(list,rng)=>list[Math.floor(rng()*list.length)];
/** kit: {b, sign, cylinder, leaf, block, rng}. b takes local coordinates: x along the front, z towards the street. */
export const BUILD={
 old({b,sign,cylinder,obstacle,glow,rng,piece,seed}){
  const w=9.4+rng()*1.2,d=8.4,floors=2+Math.floor(rng()*3),h=floors*3.2+.5,wall=pick(['#c9925a','#b5654a','#c98a7a','#d8b56a','#9f6a4c','#a9b08a'],rng),trim=pick(['#f0dfb8','#e8cda0','#d9c7a6'],rng),shutter=pick(['#2f6b57','#3b6a86','#7d3f34'],rng);
  b(w,h,d,0,h/2+.2,0,wall);b(w+.5,.28,d+.5,0,h+.3,0,trim);
  // Moulded cornice, a balustrade round the roof and a curved crest over the door.
  piece('dentils',w+.4,.55,.5,0,h-.12,d/2+.2,trim);for(const s of [-1,1]){piece('dentils',d+.2,.5,.4,s*(w/2+.12),h-.12,0,trim,s*Math.PI/2);piece('balusters',w*.31,.75,1,s*w*.335,h+.82,d/2+.05,trim);for(let q=0;q<3;q++)piece('balusters',d/3,.75,1,s*(w/2+.05),h+.82,(q-1)*d/3,trim,Math.PI/2);}piece('crest',w*.36,1.7,.24,0,h+.44,d/2+.05,trim);
  for(let f=1;f<floors;f++){const y=f*3.2;b(w+.2,.22,d+.2,0,y+.35,0,trim);
   for(const x of [-3.2,0,3.2]){const lit=rng()<.45;(lit?glow:b)(1.05,1.75,.1,x,y+1.75,d/2+.04,lit?'#8a6f48':'#33443f');piece('arch',.66,.52,.26,x,y+2.62,d/2+.12,trim);for(const s of [-1,1])b(.42,1.7,.08,x+s*.76,y+1.75,d/2+.12,shutter);}
   for(const x of [-w/2+.32,-1.6,1.6,w/2-.32])piece('column',.36,2.75,.36,x,y+.42,d/2+.14,trim);
   if(f===1||rng()<.5){const iron=seed%3===1;b(w-.6,.14,1.05,0,y+.5,d/2+.55,trim);for(let k=0;k<4;k++)piece(iron?'rail':'balusters',(w-.7)/4,.85,1,(k-1.5)*(w-.7)/4,y+1,d/2+1,iron?'#3c3a36':trim);for(const s of [-1,1])piece(iron?'rail':'balusters',.9,.85,1,s*(w/2-.36),y+1,d/2+.55,iron?'#3c3a36':trim,Math.PI/2);
    // The first floor has a covered veranda on slender columns.
    if(f===1&&seed%2){for(const x of [-1.5,-.5,.5,1.5])piece('column',.24,2.5,.24,x*(w-.9)/3,y+.56,d/2+.95,trim);b(w-.4,.16,1.25,0,y+3.12,d/2+.6,trim);piece('dentils',w-.4,.34,.2,0,y+2.9,d/2+1.1,trim);}
    if((seed+f)%5<2)washing(piece,-w/2+.7,(seed%2?w/2-.7:0),y+2.3,d/2+.92,seed+f,7);}
   for(const s of [-1,1]){const lz=rng()*1.2-2.4;for(const e of [0,3.1]){b(.08,1.6,.95,s*(w/2+.02),y+1.7,lz+e,'#33443f');for(const q of [-1,1])b(.1,1.6,.4,s*(w/2+.06),y+1.7,lz+e+q*.68,shutter);piece('arch',.6,.48,.26,s*(w/2+.12),y+2.5,lz+e,trim,s*Math.PI/2);}}}
  // Arched ground floor with a shop in the middle.
  for(const x of [-w/2+.35,-1.7,1.7,w/2-.35])b(.55,2.5,.4,x,1.45,d/2+.12,trim);b(3,2.2,.1,0,1.3,d/2+.06,'#59483a');b(w,.3,.5,0,2.72,d/2+.16,trim);sign(w-1.6,3.05,d/2+.42);
  if(rng()<.45){cylinder(.95,1.1,w/2-1.4,h+.95,0,trim);cylinder(.65,.7,w/2-1.4,h+1.8,0,wall);}else b(2,1.5,2,-w/2+1.6,h+1.1,-1,wall);
  // A tangle of wires over the pavement.
  for(let k=0;k<4;k++)b(11.8,.035,.035,0,5+k*.17+rng()*.1,d/2+1.35+k*.1,'#22282a');b(.5,.7,.3,w/2-.6,4.9,d/2+.3,'#4b5452');
  obstacle(w,d);
 },
 posh({b,sign,leaf,obstacle,glow,rng,piece,seed}){
  const w=8.4,d=8.2,floors=6+Math.floor(rng()*5),h=floors*3+.8,wall=pick(['#eceae2','#d9dfe0','#e4dccb','#c9d3d6'],rng),glass=pick(['#4f8296','#3f6f86','#5f8f94'],rng);
  b(w,h,d,0,h/2+.2,0,wall);b(w+.3,.3,d+.3,0,h+.3,0,'#f6f4ec');b(1.1,h+1.6,.35,-w/2+1,(h+1.6)/2+.2,d/2+.12,pick(['#6e4b3a','#39505a','#8c7a5c'],rng));
  for(let f=1;f<floors;f++){const y=f*3+.4;(rng()<.4?glow:b)(w-2.6,1.7,.1,.7,y+1.35,d/2+.05,glass);b(w-2.2,.16,1.1,.7,y+.32,d/2+.55,'#f6f4ec');b(w-2.2,.75,.05,.7,y+.78,d/2+1.05,'#9cc3cc');if((seed+f)%3===0)for(const q of [-1,0,1])piece('pot',.8,.85,.8,.7+q*(w-3.4)/2,y+.4,d/2+.8,'#5f9a45');for(const s of [-1,1])b(.08,1.5,d-2.4,s*(w/2+.02),y+1.35,0,glass);b(w-2,1.5,.08,0,y+1.35,-d/2-.02,glass);}
  glow(w-1.6,2.2,.1,.5,1.4,d/2+.05,'#7d9da2');b(3,.2,1.7,.5,2.75,d/2+.7,'#39505a');
  // Boundary wall, hedge and gate posts.
  for(const s of [-1,1]){b(2.7,1.1,.2,s*3.6,.75,d/2+1.55,'#efece2');b(2.6,.5,.4,s*3.6,1.45,d/2+1.55,'#5d8a55');b(.35,1.9,.35,s*2.1,1.15,d/2+1.55,'#39505a');}
  b(3,.25,3,-1.6,h+.55,-1.4,'#c9cbc2');for(let k=0;k<3;k++)leaf(.8,.9,-2.6+k*1.1,h+1.2,-1.4);
  obstacle(w,d);
 },
 market({b,sign,obstacle,rng,piece,seed}){
  const w=10.4,d=7.2,floors=1+Math.floor(rng()*2),h=floors*3.1+.4;b(w,h,d,0,h/2+.2,0,pick(['#cdbb93','#b9a98a','#a9b7a8','#d3a884'],rng));b(w+.3,.2,d+.3,0,h+.25,0,'#8f8a78');
  if(floors>1)for(const x of [-3.4,0,3.4]){b(1.5,1.3,.08,x,4.7,d/2+.05,'#3e5b5e');b(1.7,.12,.5,x,3.95,d/2+.25,'#9a917c');piece('grille',1.6,1.4,1,x,4.7,d/2+.42,['#3f5f5a','#7a4a35','#4b5a6b'][seed%3]);if((seed+x*5)%4<1)washing(piece,x-.7,x+.7,5,d/2+.5,seed+x,2);}
  for(const x of [-3.45,0,3.45])b(3.1,2.1,.1,x,1.3,d/2+.05,pick(['#48453a','#5b4a34','#3f4f4a'],rng));sign(w-.8,3.3,d/2+.3);
  const tarps=['#c8402f','#2c6fa8','#e0a62b','#2f8a5c'],goods=['#d5432f','#e7a52e','#6d9a3b','#7b4a86','#e8d7a0','#c96a2c'];
  for(let k=0;k<3;k++){const x=-3.45+k*3.45,c=pick(tarps,rng);for(let q=0;q<4;q++)b(.8,.07,2.1,x-1.2+q*.8,2.5,d/2+1.1,q%2?'#f1e6c4':c);for(const s of [-1.45,1.45])b(.06,2.4,.06,x+s,1.3,d/2+2.05,'#6d5a3c');
   if(k!==1)b(2.7,.7,1,x,.6,d/2+1.35,'#7d5f3c');for(let g=0;g<4;g++)(k===1?()=>{}:b)(.55,.28+rng()*.22,.8,x-.98+g*.65,1.1,d/2+1.35,pick(goods,rng));}
  for(let k=0;k<3;k++)b(.7,.8,.6,-w/2+.6+k*.75,.65,-d/2-.6,'#b79f6d');
  obstacle(w,d,1.9);
 },
 industry({b,sign,cylinder,obstacle,leaf,rng,piece,seed}){
  const kind=rng();
  if(kind<.34){// Garment factory: long window bands and a saw-tooth roof.
   const floors=3+Math.floor(rng()*2),h=floors*3.4+.4,wall=pick(['#b9b4a6','#a3abb0','#c0a68c'],rng);b(11.2,h,8.6,0,h/2+.2,0,wall);for(let f=0;f<floors;f++){b(10.2,1.5,.1,0,f*3.4+2.1,4.34,'#54737c');for(let k=-4;k<=4;k++)b(.12,1.5,.14,k*1.15,f*3.4+2.1,4.38,wall);}for(let k=0;k<3;k++)b(3.4,1.1,8.4,-3.7+k*3.7,h+.6,0,k%2?'#8a9296':'#9aa3a6');sign(8,h-.2,4.45);b(2.2,2.4,.12,-3.6,1.4,4.4,'#3d4a4f');for(let q=0;q<floors;q++)b(11.5,.16,8.9,0,q*3.4+3.5,0,'#8d8a7e');for(const x of [-5.2,-1.8,1.8,5.2])b(.3,h,.3,x,h/2+.2,4.42,'#a09c8e');cylinder(.95,1.7,4,h+1.4,-2.4,'#2b3438');obstacle(11.2,8.6);
  }else if(kind<.62){// Warehouse with rolling doors.
   const c=pick(['#7a8f9c','#9c7a5e','#6f8a76'],rng);b(11.3,5,9,0,2.7,0,c);b(11.7,.3,9.4,0,5.3,0,'#59646a');b(6,.9,9,0,5.8,0,'#6b767c');for(const x of [-3.2,3.2]){b(4,3.6,.12,x,2,4.55,'#d6d2c4');for(let k=0;k<5;k++)b(4,.05,.05,x,.8+k*.65,4.64,'#8f8c80');b(4.5,.12,1.2,x,4.05,5.1,'#59646a');}for(let q=0;q<4;q++)for(const s of [-1,1]){piece('tinsheet',2.8,4.7,1.2,-4.2+q*2.8,2.75,s*4.53,c,s>0?0:Math.PI);if(q<3)piece('tinsheet',2.98,4.7,1.2,s*5.68,2.75,-3+q*3,c,s*Math.PI/2);}for(const x of [-3,0,3]){cylinder(.42,.7,x,6.6,0,'#aab2b5');cylinder(.6,.18,x,7.05,0,'#8b9498');}obstacle(11.3,9);
  }else if(kind<.84){// Stacked containers.
   const tones=['#b8443a','#2f6f92','#d08a2c','#3f8a55','#7a4f86'];for(const z of [-2.9,0,2.9]){const high=1+Math.floor(rng()*3);for(let k=0;k<high;k++){const c=pick(tones,rng);b(10.4,2.45,2.4,0,1.45+k*2.5,z,c);for(let q=-4;q<=4;q+=2)b(.12,2.2,2.46,q*1.1,1.45+k*2.5,z,'#2c3336');}}obstacle(10.4,8.4);
  }else{// Boiler house with a tall striped chimney.
   b(8.4,6,8,-1.2,3.2,0,'#94705a');b(8.8,.3,8.4,-1.2,6.3,0,'#5d4a40');for(const x of [-3.6,-1.2,1.2])b(1.5,2.4,.1,x,3.4,4.05,'#41525a');cylinder(.95,22,4.3,11.2,-1.5,'#b0654c');for(const y of [15,19])cylinder(1,1.2,4.3,y,-1.5,'#ece4d2');for(let k=0;k<4;k++)leaf(1.3+k*.7,1.6+k*.6,4.3+k*1.6,23.5+k*2.3,-1.5-k*.8,'#a9adab');obstacle(10.8,8);
  }
 },
 slum({b,obstacle,cylinder,rng,piece,seed}){
  const tin=['#7c8c93','#8e6a50','#5d7f95','#9a8a78','#6a7a70','#a2674a'],wall=['#8d7a5e','#6f8794','#9a6b4e','#7f8f7a','#b08d5a'],cloth=['#d0568f','#f2b632','#2f9d72','#3678c2','#efe8d4'];
  // Two rows of small tin houses with a walkway between them.
  for(const s of [-1,1])for(const x of [-3.5,0,3.5]){const h=2.1+rng()*.8,z=s*2.95,w=3.1+rng()*.35;b(w,h,3.2,x,h/2+.2,z,pick(wall,rng));{const c=pick(tin,rng);b(w+.35,.06,3.75,x,h+.26,z,'#5b656a');for(const q of [-1,1])piece('tinsheet',(w+.5)/2,3.95,1.4,x+q*(w+.4)/4,h+.32+(q>0?.03:0),z,q>0?c:pick2(tin,x*7+z*3),0,-Math.PI/2);piece('tinsheet',w*.46,h*.96,1,x+w*.26,h/2+.2,z+s*1.63,pick2(tin,x*5+z),s>0?0:Math.PI);if((x*3+z*5+seed)%3<1){b(.34,.14,.22,x-.8,h+.42,z+.9,'#a8593a');b(.34,.14,.22,x+.7,h+.42,z-1,'#a8593a');}if((x+seed)%2<1){b(.05,1.3,.05,x+1,h+.9,z-1.2,'#8b9390');b(.6,.6,.05,x+1,h+1.5,z-1.1,'#d5dad6');}piece('pot',.7,.7,.7,x+1.3,.22,z+s*1.95,'#5f9a45');b(1.7,.05,.8,x-.7,2.05,z+s*2,pick2(tin,x+z*9));for(const q of [-1,1])b(.05,1.85,.05,x-.7+q*.75,1.1,z+s*2.35,'#8a6a42');}b(.85,1.65,.08,x-.7,1.05,z+s*1.62,'#3d4c4e');b(.6,.5,.08,x+.75,1.45,z+s*1.62,'#26363b');if(rng()<.35)b(1.5,.06,1.3,x,h+.36,z,'#2f74b5');if(rng()<.5)b(.45,.18,.45,x+.9,h+.42,z-.6,'#a08d70');}
  for(let k=0;k<6;k++){rng();pick(cloth,rng);}washing(piece,-4.8,4.8,2.44,0,seed,11);b(10,.03,.03,0,2.45,0,'#3f4a4c');
  cylinder(.4,.95,4.9,.7,.4,'#2f74b5');obstacle(10.2,3.3,0,-2.95);obstacle(10.2,3.3,0,2.95);
 }
};
