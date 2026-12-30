// Furniture and fittings for the rooms: soft sofas, beds with nets of cloth, fans that turn, sets that flicker, windows
// with curtains, lamps and plants. Each is modelled once and shared.
import * as THREE from './vendor/three.module.js';
import {assemble,PAINT} from './shapes.js?v=dhaka-24';
import {DECOR} from './decor.js?v=dhaka-24';
const WOOD='#6d4a33',DARK='#3d2c22',CREAM='#efe6d2';
const DRAW={
 sofa(k){k.soft(2.5,.34,.95,0,.3,0,PAINT,{r:.1});k.soft(2.5,.72,.26,0,.62,.4,PAINT,{r:.11,rx:.12});for(const s of [-1,1]){k.soft(.26,.52,.95,s*1.24,.42,0,PAINT,{r:.11});k.soft(1.08,.18,.74,s*.56,.53,-.08,PAINT,{r:.08});k.soft(.4,.38,.14,s*.86,.76,.2,s>0?'#e8d7a0':'#c9564a',{r:.07,rx:.3,rz:s*.15});}for(const x of [-1.1,1.1])for(const z of [-.36,.36])k.tube([x,.14,z],[x,0,z],.04,DARK);},
 bed(k){k.soft(2.3,.26,3.5,0,.36,0,WOOD,{r:.05});for(const x of [-1.08,1.08])for(const z of [-1.68,1.68])k.tube([x,z>0?1.15:.62,z],[x,0,z],.055,DARK,{r2:.045});k.soft(2.2,.62,.09,0,.82,1.7,WOOD,{r:.05});for(let q=-3;q<=3;q++)k.tube([q*.28,.62,1.64],[q*.28,1.05,1.64],.022,'#8a6242');k.soft(2.2,.2,3.3,0,.56,-.04,'#f2ecdc',{r:.08});k.soft(2.26,.16,2.2,0,.62,-.56,PAINT,{r:.07});k.soft(2.28,.08,.34,0,.7,.52,'#fff8ea',{r:.04});for(const s of [-1,1])k.soft(.84,.2,.52,s*.52,.76,1.24,'#ffffff',{r:.09,rx:-.12});},
 table(k){k.soft(1.6,.07,.95,0,.75,0,PAINT,{r:.03});for(const x of [-.7,.7])for(const z of [-.38,.38])k.tube([x,.72,z],[x*.96,0,z*.96],.036,DARK,{r2:.026});k.box(1.36,.08,.03,0,.67,.38,DARK);k.box(1.36,.08,.03,0,.67,-.38,DARK);},
 chair(k){k.soft(.44,.06,.42,0,.45,0,PAINT,{r:.03});for(const x of [-.18,.18]){k.tube([x,.44,-.17],[x,0,-.18],.022,DARK);k.tube([x,.98,.2],[x,0,.17],.022,DARK);}for(const y of [.66,.8,.94])k.soft(.4,.07,.03,0,y,.2,PAINT,{r:.015});},
 stool(k){k.disc(0,.46,0,.19,.05,PAINT,{turn:'y',sides:14});for(let q=0;q<4;q++){const a=q*1.571+.78;k.tube([Math.cos(a)*.1,.44,Math.sin(a)*.1],[Math.cos(a)*.2,0,Math.sin(a)*.2],.018,'#8b9390');}k.hoop(0,.2,0,.16,.01,'#8b9390',{turn:'y',rx:1.571});},
 blades(k){for(let q=0;q<4;q++){const a=q*1.571,c=Math.cos(a),s=Math.sin(a);k.quad([c*.14-s*.05,-.01,s*.14+c*.05],[c*.8-s*.085,.012,s*.8+c*.085],[c*.8+s*.085,-.02,s*.8-c*.085],[c*.14+s*.05,-.03,s*.14-c*.05],PAINT);}k.ball(0,-.02,0,.13,.085,.13,'#d8dbd6',{shine:.4,sides:12});},
 rod(k){k.tube([0,.5,0],[0,.04,0],.018,'#b9bfbd');k.ball(0,.48,0,.07,.05,.07,'#d8dbd6');},
 tv(k){k.soft(2,.5,.46,0,.27,0,WOOD,{r:.04});for(const s of [-1,1]){k.soft(.86,.36,.03,s*.48,.28,-.23,'#7f5a40',{r:.02});k.ball(s*.12,.28,-.255,.018,.018,.018,'#d9b04a');}k.soft(1.5,.9,.07,0,1.02,0,'#15191c',{r:.03,shine:.35});k.box(.5,.04,.24,0,.54,0,'#15191c');k.tube([-.8,.54,0],[-.8,.72,0],.05,'#c9564a',{r2:.03});for(let q=0;q<4;q++)k.ball(-.8+Math.cos(q*1.6)*.05,.8+q%2*.04,Math.sin(q*1.6)*.05,.045,.05,.045,['#f2c63d','#e07ab0'][q%2],{sides:6});},
 frame(k){for(const [w,h,x,y]of [[1.46,.08,0,.62],[1.46,.1,0,-.62],[.08,1.3,-.7,0],[.08,1.3,.7,0],[.05,1.24,0,0],[1.4,.04,0,.2]])k.box(w,h,.09,x,y,0,'#efe9dc');for(let q=0;q<9;q++)k.tube([-.62+q*.155,-.6,-.03],[-.62+q*.155,.6,-.03],.01,'#5a6266',{sides:4});k.box(1.6,.05,.2,0,-.69,.07,'#e2dbc9');k.tube([-1.02,.8,.1],[1.02,.8,.1],.018,'#a98a52');for(const s of [-1,1])k.ball(s*1.04,.8,.1,.035,.035,.035,'#d9b04a',{sides:7});},
 curtain(k){for(const s of [-1,1])for(let q=0;q<6;q++){const at=(u,y)=>{const spread=1-.42*Math.sin(Math.max(0,Math.min(1,(.8-y)/1.1))*2.2)*.6;return [s*(1-.62*u*spread),y,.1+(Math.round(u*6)%2?.045:-.015)];},a=q/6,b=(q+1)/6,c=q%2?PAINT:PAINT;for(const [y0,y1]of [[.8,.1],[.1,-.35],[-.35,-1]])k.quad(at(a,y1),at(b,y1),at(b,y0),at(a,y0),c);}for(const s of [-1,1])k.box(.34,.05,.1,s*.83,-.2,.1,'#e6c25a');},
 pendant(k){k.tube([0,.7,0],[0,.16,0],.008,'#3a3a3a');k.hull([[-.0,.02,.0,.02]],PAINT);k.disc(0,.1,0,.2,.03,PAINT,{turn:'y',sides:14});k.tube([0,.17,0],[0,.08,0],.07,PAINT,{r2:.2,sides:12});k.ball(0,.05,0,.065,.07,.065,'#fff3cf',{shine:2,sides:10});},
 plant(k){k.tube([0,0,0],[0,.36,0],.16,'#a8593a',{r2:.22,sides:12});k.disc(0,.35,0,.2,.02,'#4a3426',{turn:'y'});for(let q=0;q<13;q++){const a=q*2.399,t=q/13,l=.34+t*.3,h=.55+(1-t)*.65,c=Math.cos(a),s=Math.sin(a);k.quad([0,.36,0],[c*l*.5-s*.09,h*.85,s*l*.5+c*.09],[c*l,h-.12*t,s*l],[c*l*.5+s*.09,h*.85,s*l*.5-c*.09],q%2?'#4f8a3f':'#659c4a');}},
 clock(k){k.disc(0,0,0,.2,.05,'#7a2f28',{turn:'z',sides:22});k.disc(0,0,-.02,.17,.03,'#fdf9ee',{turn:'z',sides:22});k.box(.014,.12,.012,0,.05,-.045,'#1c1c1c');k.box(.09,.014,.012,.04,0,-.045,'#1c1c1c');for(let q=0;q<12;q++)k.box(.01,.025,.01,Math.sin(q*.5236)*.145,Math.cos(q*.5236)*.145,-.04,'#1c1c1c',{rz:-q*.5236});},
 picture(k){k.box(.86,.64,.04,0,0,0,WOOD);k.box(.76,.54,.03,0,0,-.01,'#a9cfe0');k.box(.76,.2,.032,0,-.17,-.011,'#5f9a4a');k.quad([-.38,-.08,-.03],[-.1,-.08,-.03],[-.2,.08,-.03],[-.26,.1,-.03],'#6f8f7a');k.ball(.2,.12,-.022,.06,.06,.006,'#f6c24a',{sides:12});k.box(.24,.09,.034,.12,-.12,-.013,'#c9824a');k.quad([-.02,-.075,-.032],[.26,-.075,-.032],[.12,.03,-.032],[.12,.03,-.032],'#b5653a');},
 fridge(k){k.soft(.8,1.75,.7,0,.9,0,PAINT,{r:.07,shine:.25});k.box(.8,.015,.01,0,1.2,-.355,'#7f8b8f');for(const y of [.9,1.45])k.tube([-.3,y-.14,-.38],[-.3,y+.14,-.38],.014,'#7f8b8f');for(const [x,y,c]of [[.12,1.5,'#d5432f'],[.22,1.42,'#f2c63d'],[.05,.9,'#3678c2']])k.box(.06,.06,.012,x,y,-.356,c);},
 rug(k){k.box(2.6,.02,1.7,0,.015,0,PAINT);k.box(2.3,.022,1.42,0,.016,0,'#e8d7a0');k.box(2.1,.024,1.24,0,.017,0,PAINT);for(let q=-2;q<=2;q++)k.box(.3,.026,.3,q*.42,.018,0,q%2?'#e8d7a0':'#2f6b57',{ry:.785});for(let q=0;q<18;q++)for(const s of [-1,1])k.box(.02,.012,.09,-1.25+q*.147,.01,s*.88,'#e8d7a0');},
 shelf(k){for(const y of [0,.42,.84])k.box(1.3,.04,.26,0,y,0,WOOD);for(const s of [-1,1])k.box(.04,.9,.26,s*.65,.42,0,WOOD);for(let q=0;q<13;q++){const y=q<7?.02:.44,h=.22+((q*7)%4)*.035;k.box(.06+(q%3)*.015,h,.2,-.55+(q%7)*.15,y+h/2,0,['#a8433a','#2f6f92','#3f8a55','#d9b35a','#7a4f86'][q%5],{rz:q%5===4?.16:0});}k.ball(.45,1,0,.1,.13,.1,'#b0683f',{sides:9});},
};
Object.assign(DRAW,DECOR);
/** One piece of furniture as a group; facing -z, towards the way in. */
export function furniture(kind,c='#8a6242'){const g=new THREE.Group();assemble(g,'room-'+kind,DRAW[kind],c);return g;}
export const FURNITURE=Object.keys(DRAW);
const FANLESS=new Set(['cinema','mall','museum','terminal','lobby','hall','library']),VIEW=new Set(['duplex','flat','tin','lobby','hospital','thana','library','cafe','salon','office','canteen','classroom','hall','shop','cyber','garment']),TONES=['#c9564a','#3f7f8f','#d9a441','#5f8f5a','#8a5a9a','#c0708a'];
/** Fittings that belong to any room, placed where nothing stands: windows, curtains, fans, lamps, a clock, a picture. Pure. */
export function fittings({kind,w,d,boxes,glows,high},seed=1){
 const out=[],put=(kind,x,y,z,yaw=0,c)=>out.push({kind,x,y,z,yaw,c}),all=boxes.concat(glows),busy=(x,y,z,r,h)=>all.some(b=>b.h<high-.1&&Math.abs(b.x-x)<b.w/2+r&&Math.abs(b.z-z)<b.d/2+r&&Math.abs(b.y-y)<b.h/2+h),tone=TONES[seed%TONES.length];
 if(VIEW.has(kind))for(const s of [-1,1])for(let z=-d/2+2.2;z<d/2-1.6;z+=4.2)if(!busy(s*(w/2-.4),1.75,z,.42,.6))put('window',s*(w/2-.1),1.75,z,-s*Math.PI/2,kind==='hospital'?'#9ccfc8':kind==='office'?'#c9cfc9':tone);
 if(!FANLESS.has(kind)&&kind!=='duplex')for(let x=-w/2+3;x<=w/2-2.4;x+=Math.max(4.6,(w-6)/2))for(let z=-d/2+3;z<=d/2-2;z+=Math.max(4.4,(d-6)/2))put('fan',x,high-.48,z,0,'#c9cbbf');
 if(['flat','cafe','shop','salon','canteen'].includes(kind))for(const x of w>9.5?[-w/4,w/4]:[0])put('pendant',x+.9,high-.72,-.6,0,['#d9a441','#c9564a','#3f7f8f'][seed%3]);
 for(let q=0,x=-w/2+1.1;x<w/2-1&&q<2;x+=1.3)if(!busy(x,2.45,d/2-.2,.5,.34)){put(q&&kind!=='prayer'?'picture':'clock',x,2.45,d/2-.07,0);q++;x+=1.6;}
 if(kind==='duplex')for(const [x,z]of [[-4.6,3.4],[1.6,3.4]])put('fan',x,high-.48,z,0,'#c9cbbf');if(kind!=='duplex'&&kind!=='tin'&&kind!=='depot'&&kind!=='garment')for(const [x,z]of [[-w/2+.6,-d/2+.7],[w/2-.6,d/2-.7]])if(!busy(x,.6,z,.36,.6))put('plant',x,0,z);
 return out;
}
