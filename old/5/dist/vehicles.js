// Everything on wheels, drawn smooth: curved bodies, clear glass with seats and a steering wheel behind it,
// and the painted panels, tassels and flowers that Dhaka's rickshaws and buses wear. All designs are our own.
import * as THREE from '../../../dist/vendor/three.module.js';
import {personModel} from './human.js?v=dhaka-22';
import {assemble,label,PAINT,flowing,skinOf} from './shapes.js?v=dhaka-22';
const DARK='#1c2427',SEAT='#3b3f45',CHROME='#c9cfce',GLASS='#4d666c',LAMP='#fff3cf',RED='#d8352c',AMBER='#f2a02c',TAU=Math.PI*2;
const sill=(x,y)=>y<.4?.3:y<.5?.3+(y-.4)*7:1;
/** A wheel that turns about its own middle. thin: spokes and a narrow tyre. */
export function wheel(g,x,y,z,r=.36,thin=false,wide=.22){
 const group=new THREE.Group();group.position.set(x,y,z);g.add(group);
 const outer=thin||!x?0:Math.sign(x);assemble(group,(thin?'spoked':'wheel'+outer)+r+':'+wide,k=>{
  if(thin){k.hoop(0,0,0,r-.02,.026,'#22282a',{sides:18,thick:4});k.hoop(0,0,0,r-.06,.014,CHROME,{sides:18,thick:3,shine:.6});k.tube([-.07,0,0],[.07,0,0],.035,CHROME,{shine:.6});for(let n=0;n<8;n++){const a=n*TAU/8;k.tube([0,0,0],[0,Math.sin(a)*(r-.05),Math.cos(a)*(r-.05)],.006,'#cfd3cb',{sides:3});}return;}
  const w=wide/2;k.disc(0,0,0,r*.96,wide*.7,'#1b1f21',{sides:22});k.disc(0,0,0,r*.6,wide*.8,'#15181a',{sides:18});for(const s of [-1,1]){k.hoop(s*w*.6,0,0,r-w*.42,w*.42,'#202527',{sides:30,thick:5});if(outer&&s!==outer)continue;k.hoop(s*w*.84,0,0,r*.63,.014,CHROME,{sides:22,thick:4,shine:.7});k.disc(s*w*.62,0,0,r*.42,.012,'#8b9290',{shine:.62,sides:16});k.disc(s*w*1.0,0,0,r*.13,.03,CHROME,{shine:.75,sides:8});
   for(let n=0;n<5;n++)for(const e of [-.16,.16]){const a=n*TAU/5+e,b=n*TAU/5+e*1.35;k.tube([s*w*1.0,Math.cos(a*.6+n*TAU/5*.4)*r*.1,Math.sin(a*.6+n*TAU/5*.4)*r*.1],[s*w*.88,Math.cos(b)*r*.61,Math.sin(b)*r*.61],r*.045,CHROME,{shine:.7,sides:5,r2:r*.036});}for(let n=0;n<5;n++){const a=(n+.5)*TAU/5;k.disc(s*w*1.02,Math.cos(a)*r*.085,Math.sin(a)*r*.085,r*.018,.012,'#3a4042',{sides:5});}}});
 return group;
}
/** Head, shoulders and arms at the wheel; enough of a person to see through a window. */
function bust(group,x,y,z,n=0,scale=1,hands=true){
 const b=new THREE.Group();b.position.set(x,y,z);b.scale.setScalar(scale);group.add(b);
 assemble(b,'bust'+n+(hands?1:0),k=>{const shirt=['#5d8e9b','#d7d0bc','#a8503f','#6f8f4a','#c98aa0','#3f5f86'][n%6],skin=['#b98560','#9c6b49','#c99670'][n%3],hair='#17110e';
  k.hull([[-.12,.17,.0,.5,.1],[0,.21,-.02,.56,.12],[.11,.16,.02,.47,.2]],shirt,{sides:12,round:.75});k.tube([0,.5,0],[0,.66,.01],.055,skin);k.ball(0,.74,.015,.088,.115,.1,skin);k.ball(0,.775,-.015,.096,.1,.103,hair);k.ball(0,.735,.105,.014,.02,.02,skin,{sides:6});if(n%6===4)k.ball(0,.72,-.075,.085,.12,.05,hair);
  if(hands)k.mirror(s=>{k.pipe([[s*.2,.46,0],[s*.24,.26,.12],[s*.13,.34,.36]],.042,shirt,{sides:6});k.ball(s*.13,.345,.38,.036,.036,.036,skin,{sides:6});});});
 return b;
}
/** Two front seats, a bench, the dashboard and a wheel on the right, as Dhaka drives. */
function cabin(k,{y=.95,front=.05,back=-.72,dash=.66,x=.4,wide=1.3}={}){
 k.box(wide+.18,.03,dash-back+.65,0,y-.02,(dash+back)/2-.1,'#15191b');
 k.mirror(s=>{k.soft(.42,.46,.13,s*x,y+.13,front-.22,SEAT,{r:.05,rx:-.12});k.soft(.24,.15,.09,s*x,y+.42,front-.27,SEAT,{r:.04});});
 if(back!==null)k.soft(wide*.92,.34,.13,0,y+.1,back,SEAT,{r:.05,rx:-.15});
 k.soft(wide,.14,.24,0,y+.03,dash,'#23292b',{r:.05});k.hoop(-x,y+.13,dash-.2,.145,.016,'#101314',{turn:'z',rx:-.45,sides:14});k.tube([-x,y+.13,dash-.2],[-x,y+.02,dash-.08],.02,'#101314');
}
const glassBox=(k,st,o={})=>k.hull(st,GLASS,{shine:'glass',sides:16,round:.3,open:true,...o});
/** The dark hollow a wheel sits in, with a painted lip. */
const arch=(k,x,y,z,r)=>k.mirror(s=>{k.disc(s*(x-.07),y,z,r*1.2,.16,'#0f1314',{sides:18});k.hoop(s*(x+.012),y,z,r*1.2,.025,PAINT,{arc:Math.PI,from:0,sides:14});});
/** A headlamp: dark housing, polished bowls with a bulb in each, a bright strip below, and a clear cover. */
function headlamp(k,x,y,z,w,h,{turn=0,bowls=2}={}){
 const sx=Math.sin(turn),cz=Math.cos(turn),at=(u,v,d)=>[x+u*cz+d*sx,y+v,z-u*sx+d*cz];
 k.soft(w,h,.09,...at(0,0,-.03),'#14181a',{r:.035,ry:turn});
 for(let n=0;n<bowls;n++){const u=bowls>1?(n/(bowls-1)-.5)*w*.46:0,r=h*.34;k.ball(...at(u,.012,.004),r,r,.024,CHROME,{shine:.9,sides:14});k.ball(...at(u,.012,.022),r*.52,r*.52,.018,LAMP,{shine:2,sides:10});}
 k.soft(w*.8,h*.1,.02,...at(0,-h*.36,.022),LAMP,{r:.008,ry:turn,shine:2});k.soft(w*.98,h*.95,.05,...at(0,0,.012),GLASS,{r:.03,ry:turn,shine:'glass'});
}
/** Tail lamp in three parts: brake, indicator, reverse. */
function taillamp(k,x,y,z,w,h,{turn=0,s=1}={}){const sx=Math.sin(turn),cz=Math.cos(turn),at=(u,v,d)=>[x+u*cz-d*sx,y+v,z+u*sx-d*cz];k.soft(w,h,.07,...at(0,0,-.02),'#1a1012',{r:.03,ry:-turn});k.soft(w*.52,h*.8,.03,...at(s*w*.2,0,.014),RED,{r:.02,ry:-turn,shine:2});k.soft(w*.2,h*.8,.03,...at(-s*w*.18,0,.014),AMBER,{r:.015,ry:-turn,shine:.6});k.soft(w*.15,h*.8,.03,...at(-s*w*.37,0,.014),'#f1ece0',{r:.012,ry:-turn,shine:.6});}
/** The dark gap round a panel, laid on the skin. */
const gap=(k,pts,r=.0045)=>k.pipe(pts,r,'#15191b',{sides:3});
const span=(a,b,n,f)=>Array.from({length:n+1},(_,i)=>f(a+(b-a)*i/n));
const CARBODY=[[-1.8,.7,.44,.8],[-1.74,.84,.36,.88],[-1.5,.905,.31,.93],[-.95,.93,.29,.95],[.1,.935,.28,.945],[.9,.925,.28,.93],[1.25,.905,.3,.885],[1.6,.86,.33,.8],[1.76,.77,.38,.72],[1.83,.62,.44,.66]];
export function carModel(c='#df785c',{police=false}={}){
 const g=new THREE.Group();
 assemble(g,'car',k=>{
  // The bonnet carries two soft ridges and the flanks a crease.
  const warp=(x,y,z)=>{const u=Math.abs(x),bon=Math.max(0,Math.min(1,(z-.85)/.2))*Math.max(0,Math.min(1,(1.75-z)/.25)),up=y>.7?bon*(.018*Math.exp(-(((u-.5)/.09)**2))):0,crease=.014*Math.exp(-(((y-.79)/.035)**2))*(u>.6?1:0);return [x+Math.sign(x)*crease,y+up,z];};
  const body=flowing(CARBODY,30),skin=skinOf(body,.36,warp),X=(z,y,o=.003)=>skin.side(z,y)+(Math.abs(y-.79)<.05?.014:0)+o;
  k.hull(body,PAINT,{round:.36,sides:26,shade:sill,warp});
  glassBox(k,flowing([[-1.36,.7,.9,.95],[-1.24,.755,.9,1.05,.05],[-.86,.775,.9,1.5,.17],[-.3,.785,.9,1.555,.18],[.3,.78,.9,1.52,.18],[.72,.75,.9,1.16,.09],[.96,.7,.9,.94]],12));
  k.hull(flowing([[-.98,.55,1.44,1.49],[-.8,.625,1.49,1.545],[-.3,.645,1.52,1.6],[.2,.635,1.505,1.575],[.42,.56,1.45,1.5]],10),PAINT,{round:.55,sides:16});
  // Bonnet and boot lids.
  for(const s of [-1,1]){gap(k,span(.99,1.66,6,z=>[s*(.72-(z-.99)*.1),skin.top(z,.72-(z-.99)*.1)+.003,z]));gap(k,span(-1.3,-1.72,4,z=>[s*.66,skin.top(z,.66)+.003,z]));}
  gap(k,span(-.65,.65,10,x=>[x,skin.top(1.66,x)+.003,1.66]));gap(k,span(-.66,.66,8,x=>[x,skin.top(-1.72,x)+.003,-1.72]));
  k.mirror(s=>{k.pipe([[s*.74,.92,.94],[s*.715,1.12,.76],[s*.6,1.51,.34]],.032,PAINT,{shine:.42});k.pipe([[s*.735,.92,-1.3],[s*.715,1.1,-1.2],[s*.6,1.51,-.86]],.045,PAINT);k.tube([s*.785,.92,-.14],[s*.63,1.53,-.14],.032,'#1a2022');k.pipe([[s*.6,1.51,-.86],[s*.63,1.535,-.3],[s*.6,1.51,.34]],.03,PAINT);
   // Doors: gaps, sills, handles in their hollows, a rubbing strip, chrome under the windows.
   for(const z of [.72,-.14,-.92])gap(k,span(.42,.915,7,y=>[s*X(z,y),y,z]));gap(k,span(.72,-.92,10,z=>[s*X(z,.42),.42,z]));
   for(const z of [.08,-.72]){k.soft(.012,.06,.2,s*(X(z,.835)-.004),.835,z,'#20262a',{r:.02});k.soft(.022,.024,.17,s*(X(z,.835)+.012),.84,z,CHROME,{r:.01,shine:.7});}
   k.pipe(span(.86,-1.3,8,z=>[s*(X(z,.925)-.01),.93,z]),.011,CHROME,{shine:.7,sides:5});k.pipe(span(.8,-.98,8,z=>[s*X(z,.6,.004),.6,z]),.014,'#2b3234',{sides:5});k.soft(.07,.09,1.72,s*.9,.33,0,'#1f2628',{r:.03});
   k.soft(.2,.13,.1,s*.99,1.02,.62,PAINT,{r:.045});k.box(.15,.09,.01,s*.99,1.02,.568,'#9fb4ba',{shine:.9});k.box(.08,.018,.012,s*1.02,1,.673,AMBER,{shine:.6});k.tube([s*.8,.96,.66],[s*.93,1,.63],.02,DARK);
   headlamp(k,s*.6,.66,skin.end(.6,.66)+.012,.36,.15,{turn:s*.34});taillamp(k,s*.6,.74,skin.end(.6,.74,-1)-.012,.36,.17,{turn:s*.2,s});});
  // Front: bumper in body colour, a slatted grille in a chrome frame, a lower intake with fog lamps.
  k.hull(flowing([[1.6,.87,.32,.55],[1.78,.83,.31,.55],[1.87,.68,.33,.53],[1.9,.5,.36,.5]],6),PAINT,{round:.45,sides:18});k.soft(1.02,.1,.05,0,.385,1.885,'#101416',{r:.03});for(let n=0;n<8;n++)k.box(.012,.09,.02,-.42+n*.12,.385,1.905,'#2b3336');k.mirror(s=>{k.disc(s*.68,.43,1.845,.052,.03,'#101416',{turn:'z',sides:12});k.disc(s*.68,.43,1.862,.04,.014,LAMP,{turn:'z',sides:12,shine:2});});
  k.soft(.74,.15,.05,0,.655,1.822,CHROME,{r:.05,shine:.75});k.soft(.69,.115,.05,0,.655,1.832,'#0d1113',{r:.04});for(let n=0;n<4;n++)k.box(.65,.009,.018,0,.615+n*.027,1.858,CHROME,{shine:.7});for(let n=0;n<5;n++)k.box(.008,.1,.012,-.24+n*.12,.655,1.856,'#394246',{shine:.3});
  // Back: bumper, reflectors, plate light, handle, twin pipes, a third brake lamp.
  k.hull(flowing([[-1.9,.55,.36,.5],[-1.87,.72,.33,.54],[-1.76,.85,.31,.56],[-1.6,.88,.32,.56]],6),PAINT,{round:.45,sides:18});k.soft(1.1,.08,.04,0,.36,-1.885,'#14181a',{r:.03});k.mirror(s=>{k.box(.14,.03,.012,s*.66,.46,-1.878,RED,{shine:.6});k.tube([s*.46,.33,-1.7],[s*.46,.33,-1.92],.032,CHROME,{shine:.75,sides:10});k.disc(s*.46,.33,-1.915,.024,.012,'#0a0c0d',{turn:'z',sides:10});});
  k.soft(.52,.03,.03,0,.83,-1.79,CHROME,{r:.012,shine:.7});k.box(.4,.018,.02,0,1.1,-1.14,RED,{shine:2});
  for(const [z,s]of [[1.914,1],[-1.914,-1]]){k.box(.44,.12,.012,0,s>0?.49:.5,z,'#f4f1e2');k.box(.34,.05,.004,0,s>0?.49:.5,z+s*.008,'#26302f');}
  for(const s of [-1,1]){k.tube([s*.35-.12,.945,.965],[s*.35+.2,1.05,.845],.007,'#111516');k.box(.03,.012,.04,s*.35-.12,.942,.97,'#111516');}k.tube([.5,1.5,-.9],[.52,1.86,-1.1],.004,'#1a1e20',{sides:4});arch(k,.92,.37,1.1,.34);arch(k,.92,.37,-1.1,.34);cabin(k);
 },c);
 const wheels=[];for(const x of [-.86,.86])for(const z of [-1.1,1.1])wheels.push(wheel(g,x,.345,z,.345));
 return {group:g,wheels,driver:{group:bust(g,-.4,.72,-.02,police?5:Math.abs(c.charCodeAt(2)*3+c.charCodeAt(4))%6,.92)}};
}
export function policeModel(rab=false){
 const m=carModel(rab?'#1b2024':'#eef0ea',{police:true}),g=m.group;
 assemble(g,rab?'rab-kit':'police-kit',k=>{const trim=rab?'#c9b458':'#27518f';k.mirror(s=>{k.box(.012,rab?.1:.26,1.9,s*.943,.73,-.1,trim);k.box(.013,.05,1.9,s*.944,.9,-.1,rab?trim:'#c62f36');});k.soft(1.12,.06,.32,0,1.63,-.2,'#23292b',{r:.02});if(rab){k.pipe([[-.7,.42,1.93],[-.62,.82,1.95],[.62,.82,1.95],[.7,.42,1.93]],.035,'#4b5458');k.tube([-.3,.42,1.94],[-.3,.82,1.95],.028,'#4b5458');k.tube([.3,.42,1.94],[.3,.82,1.95],.028,'#4b5458');}});
 const l=label(rab?'বিশেষ দল':'পুলিশ',.9,.24,rab?'#e6cf6a':'#ffffff',rab?'#1b2024':'#27518f');l.rotation.x=-Math.PI/2+.12;l.rotation.z=Math.PI;l.rotation.order='YXZ';l.rotation.set(-Math.PI/2+.13,Math.PI,0);l.position.set(0,.945,1.22);g.add(l);
 const lamp=(x,c)=>{const o=new THREE.Mesh(new THREE.SphereGeometry(.5,10,6),new THREE.MeshBasicMaterial({color:c}));o.scale.set(.46,.22,.28);o.position.set(x,1.72,-.2);g.add(o);return o;};
 return {...m,lamps:[lamp(-.28,'#ff3b30'),lamp(.28,'#3478ff')]};
}
// Original low, wide wedge silhouette; no branded or third-party car assets.
export function supercarModel(c='#f36b35'){
 const g=new THREE.Group();
 assemble(g,'gt',k=>{
  // Wings swell over the wheels, the bonnet dips between them.
  const swell=(z,at,w)=>Math.exp(-(((z-at)/w)**2)),lift=u=>{const t=Math.max(0,Math.min(1,(u-.42)/.34));return t*t*(3-2*t);},warp=(x,y,z)=>{const u=Math.abs(x),t=Math.max(0,Math.min(1,(y-.48)/.2));return [x*(1+.03*t*swell(z,-1.38,.45)),y+t*lift(u)*(.15*swell(z,1.3,.5)+.13*swell(z,-1.42,.55))-t*(1-lift(u))*.03*swell(z,1.35,.4),z];};
  const body=flowing([[-2.08,.84,.42,.84],[-1.98,.98,.32,.89],[-1.6,1.03,.26,.91],[-1,1.02,.24,.86],[-.2,.985,.24,.81],[.7,.99,.24,.8],[1.25,1.01,.25,.74],[1.7,.98,.26,.63],[2,.86,.28,.52],[2.12,.66,.3,.45]],34),skin=skinOf(body,.38,warp);
  k.hull(body,PAINT,{round:.38,sides:30,shade:(x,y)=>y<.32?.25:1,warp});
  // Panel gaps, bonnet vents, door handle.
  gap(k,span(-.42,.42,8,x=>[x,skin.top(1.1,x)+.003,1.1]));for(const s of [-1,1]){gap(k,span(1.1,1.93,7,z=>[s*(.42+(z-1.1)*.12),skin.top(z,.42+(z-1.1)*.12)+.003,z]));for(const z of [.62,-.22])gap(k,span(.36,.76,6,y=>[s*(skin.side(z,y)+.003),y,z+(z<0?(y-.36)*-.25:0)]));gap(k,span(.62,-.22,6,z=>[s*(skin.side(z,.36)+.003),.36,z]));k.soft(.02,.022,.15,s*(skin.side(-.02,.7)+.008),.7,-.02,CHROME,{r:.01,shine:.7});for(let n=0;n<4;n++)k.box(.2,.012,.035,s*.24,skin.top(1.3+n*.07,.24)+.004,1.3+n*.07,'#14191b',{rx:.12});k.soft(.09,.09,1.7,s*1.0,.27,-.05,'#14191b',{r:.03});}
  glassBox(k,[[-1.35,.52,.78,.86],[-.9,.68,.78,1.1,.14],[-.45,.74,.78,1.235,.2],[.05,.76,.78,1.23,.2],[.5,.75,.74,1.03,.12],[1.02,.66,.72,.79]],{round:.36});
  k.hull([[-.78,.44,1.14,1.2],[-.45,.52,1.21,1.28],[0,.53,1.215,1.285],[.2,.45,1.15,1.2]],PAINT,{round:.6,sides:14});
  k.mirror(s=>{k.pipe([[s*.68,.77,1],[s*.66,1,.53],[s*.5,1.21,.13]],.026,'#14191b');k.pipe([[s*.5,1.21,-.7],[s*.62,1,-1.05],[s*.68,.86,-1.45]],.06,PAINT);
   k.quad([s*1.018,.44,-.25],[s*1.018,.7,-.35],[s*1.03,.76,-.95],[s*1.03,.42,-.95],'#12171a');for(let n=0;n<3;n++)k.box(.02,.02,.5,s*1.035,.5+n*.09,-.64,'#3a4245');
   k.soft(.2,.1,.17,s*1.02,.97,.52,PAINT,{r:.04});k.tube([s*.82,.84,.55],[s*.97,.95,.52],.018,DARK);});
  // Slim lamps cut into the wings, four round ones and a bar of light behind.
  k.mirror(s=>{headlamp(k,s*.68,.56,1.93,.42,.1,{turn:s*.3,bowls:3});k.soft(.44,.16,.12,s*.62,.38,2.05,'#101416',{r:.05});for(let n=0;n<3;n++)k.box(.36,.01,.03,s*.62,.335+n*.04,2.115,'#3a4245');
   for(const x of [.52,.78]){k.disc(s*x,.68,-2.075,.085,.03,'#14191b',{turn:'z',sides:16});k.hoop(s*x,.68,-2.092,.062,.016,RED,{turn:'z',sides:16,shine:2});k.disc(s*x,.68,-2.092,.03,.012,'#ff8a6a',{turn:'z',sides:10,shine:2});}
   for(const x of [.44,.6]){k.tube([s*x,.36,-2],[s*x,.36,-2.2],.06,'#9aaeb4',{shine:.8,sides:14});k.disc(s*x,.36,-2.195,.048,.014,'#0b0e0f',{turn:'z',sides:12});}});k.box(.74,.016,.02,0,.76,-2.092,RED,{shine:2});
  k.soft(1.9,.05,.3,0,.27,2.02,'#14191b',{r:.02});k.soft(1.5,.2,.1,0,.36,-2.08,'#14191b',{r:.04});for(let n=0;n<5;n++)k.box(.03,.16,.24,-.5+n*.25,.34,-2.1,'#2a3235');for(let n=0;n<4;n++)k.box(.95-n*.08,.02,.07,0,.94-n*.012,-1.12-n*.14,'#14191b');
  k.box(.44,.12,.012,0,.56,-2.11,'#f4f1e2');k.box(.34,.05,.004,0,.56,-2.118,'#26302f');
  arch(k,1.03,.38,1.3,.36);arch(k,1.05,.4,-1.36,.38);cabin(k,{y:.8,front:.1,back:-.55,dash:.55,x:.36,wide:1.15});
 },c);
 const spoiler=new THREE.Group();spoiler.position.set(0,1.17,-1.84);g.add(spoiler);assemble(spoiler,'gt-wing',k=>{k.soft(2.06,.05,.36,0,0,0,'#161b1d',{r:.02,rx:-.08});k.mirror(s=>{k.soft(.04,.2,.42,s*1.03,.02,0,'#161b1d',{r:.015});k.soft(.05,.32,.14,s*.66,-.16,.02,'#22292b',{r:.02});});});
 const wheels=[];for(const x of [-.94,.94])for(const z of [-1.36,1.3])wheels.push(wheel(g,x,.37,z,.37,false,.27));
 return {group:g,wheels,driver:{group:bust(g,-.36,.52,-.02,1,.88)},spoiler};
}
const rider=(g,y,z,o,lean=0,pedal=false)=>{const p=personModel(o.c,true,{look:0,...o});p.group.position.set(0,y,z);p.body.rotation.x=lean;g.add(p.group);if(pedal){p.arms.forEach(a=>a.rotation.x=-.95);p.elbows.forEach(a=>a.rotation.x=-.2);}return p;};
export function bicycleModel(c='#e4b55d'){
 const g=new THREE.Group(),wheels=[wheel(g,0,.43,-.68,.43,true),wheel(g,0,.43,.78,.43,true)],frame=new THREE.Group();g.add(frame);
 assemble(frame,'bike',k=>{for(const [a,b]of [[[0,.43,-.68],[0,1.05,-.25]],[[0,1.05,-.25],[0,.45,.1]],[[0,.45,.1],[0,.43,-.68]],[[0,1.02,-.23],[0,1.1,.54]],[[0,1.08,.55],[0,.45,.1]]])k.tube(a,b,.026,PAINT);k.mirror(s=>k.pipe([[s*.05,.43,.78],[s*.05,.8,.67],[0,1.12,.56]],.018,CHROME,{shine:.6}));
  k.pipe([[0,1.12,.56],[0,1.36,.52]],.02,CHROME);k.pipe([[-.3,1.36,.34],[-.24,1.42,.52],[.24,1.42,.52],[.3,1.36,.34]],.016,CHROME,{shine:.6});k.mirror(s=>k.tube([s*.3,1.36,.34],[s*.3,1.35,.24],.022,'#22282a'));k.soft(.19,.07,.3,0,1.14,-.28,'#2b2320',{r:.03});k.box(.06,.012,.62,0,.9,-.68,CHROME);k.box(.16,.014,.42,0,.92,-.74,'#5f6b6d');k.hoop(0,.43,-.68,.5,.03,PAINT,{arc:2.4,from:.5});k.disc(.05,.45,.1,.1,.015,CHROME,{shine:.6});k.ball(0,1.3,.64,.05,.05,.05,CHROME,{shine:.8});},c);
 const r=rider(g,.4,-.16,{c:'#668d9d',outfit:'shirt'},.18,true);return {group:g,wheels,rider:r,frame:[frame]};
}
/** Petals round a centre, the favourite pattern of rickshaw painters. */
function flower(k,x,y,z,r,c,mid='#ffd23d',n=6,face='z'){const way=face==='z'?z<0?'-z':'+z':x<0?'-x':'+x',out=way[0]==='-'?-1:1;for(let i=0;i<n;i++){const a=i*TAU/n,u=Math.cos(a)*r*.6,w=Math.sin(a)*r*.6;face==='z'?k.spot(x+u,y+w,z+out*i*.0012,r*.44,c,way):k.spot(x+out*i*.0012,y+w,z+u,r*.44,c,way);}face==='z'?k.spot(x,y,z+out*.012,r*.32,mid,way,7):k.spot(x+out*.012,y,z,r*.32,mid,way,7);}
export function rickshawModel(c='#3b967b'){
 const g=new THREE.Group();
 assemble(g,'rickshaw',k=>{const wood='#8a4f2c',gold='#f2c23a',pink='#e8427c',sky='#2f8fd0';
  // The tub: curved sides with a painted border, a cushioned seat and a footboard.
  k.hull([[-1.12,.56,.62,1.12],[-1,.62,.55,1.1],[-.6,.63,.55,.92],[-.2,.6,.57,.72],[.12,.52,.58,.66]],PAINT,{round:.3,sides:16});k.soft(1.12,.16,.62,0,.99,-.62,'#c2344c',{r:.06});k.soft(1.12,.5,.14,0,1.27,-.95,'#c2344c',{r:.06,rx:-.12});for(let n=-2;n<=2;n++)for(const y of [1.2,1.38])k.ball(n*.21,y,-.865,.022,.022,.022,gold,{sides:6});
  k.mirror(s=>{k.box(.02,.05,1.1,s*.635,.93,-.52,gold);k.box(.02,.04,1.1,s*.638,.62,-.5,pink);for(let n=0;n<4;n++)flower(k,s*.642,.775,-.94+n*.26,.095,n%2?pink:'#ffffff',gold,5,'x');});
  // The folding hood: ribs under a skin of coloured strips, with a scalloped edge and tassels.
  const ribs=6,at=(n,u,r=1)=>{const a=-.42+n/ribs*1.75,t=(u-.5)*Math.PI;return [Math.sin(t)*.66*r,1.12+Math.cos(t)*Math.cos(a)*.98*r+(1-Math.cos(t))*.06,-.92+Math.cos(t)*Math.sin(a)*.98*r];},bands=[PAINT,gold,pink,PAINT,sky,PAINT];
  for(let n=0;n<ribs;n++)for(let u=0;u<8;u++)k.quad(at(n,u/8),at(n,(u+1)/8),at(n+1,(u+1)/8),at(n+1,u/8),u===0||u===7?gold:bands[n]);
  for(const n of [0,3,ribs])for(let u=0;u<8;u++)k.tube(at(n,u/8,1.012),at(n,(u+1)/8,1.012),.016,wood);
  for(let u=1;u<16;u++){const p=at(ribs,u/16,1.01);k.tube(p,[p[0],p[1]-.13,p[2]+.01],.02,[pink,gold,sky,'#2f9d58'][u%4],{sides:5,r2:.006});k.ball(p[0],p[1]-.13,p[2]+.01,.026,.03,.026,[gold,pink,'#ffffff'][u%3],{sides:6});}
  // The back plate, where the picture goes: a sun, a river, two birds and flowers.
  k.box(1.14,.52,.03,0,.86,-1.17,gold);k.box(1.05,.43,.035,0,.86,-1.175,'#58b4e0');k.box(1.05,.14,.037,0,.715,-1.176,'#1f7f8f');k.box(1.05,.06,.038,0,.79,-1.177,'#3f9a4a');k.disc(.2,.86,-1.192,.1,.012,'#ff7a2f',{turn:'z'});for(const [x,y]of [[-.12,.98],[.02,.93]])k.mirror(s=>k.box(.09,.018,.012,x+s*.036,y,-1.2,'#ffffff',{rz:s*.5}));k.mirror(s=>flower(k,s*.4,.92,-1.2,.11,pink,gold,6));k.box(.24,.03,.012,-.18,.73,-1.2,'#7a3a22');k.quad([-.2,.75,-1.203],[-.05,.75,-1.203],[-.17,.87,-1.203],[-.2,.87,-1.203],'#fff4d8');
  k.mirror(s=>{k.hoop(s*.76,.44,-.68,.5,.022,PAINT,{arc:2.7,from:.22});k.tube([s*.5,.5,-.68],[s*.72,.44,-.68],.03,'#3a4042');k.box(.24,.03,.75,s*.76,.955,-.68,gold);});k.tube([-.76,.44,-.68],[.76,.44,-.68],.032,'#3a4042');
  k.tube([0,.52,-.35],[0,.48,.7],.035,PAINT);k.tube([0,.48,.62],[0,1.12,.42],.03,PAINT);k.tube([0,.48,.6],[0,1.12,1.02],.03,PAINT);k.tube([0,.98,.45],[0,1.08,1.02],.028,PAINT);k.mirror(s=>k.pipe([[s*.05,.44,1.35],[s*.05,.8,1.2],[0,1.16,1.02]],.02,CHROME,{shine:.6}));k.pipe([[0,1.16,1.02],[0,1.42,.95]],.022,CHROME);k.pipe([[-.33,1.4,.7],[-.27,1.46,.94],[.27,1.46,.94],[.33,1.4,.7]],.018,CHROME,{shine:.6});k.soft(.22,.08,.3,0,1.17,.44,'#2b2320',{r:.03});k.hoop(0,.44,1.35,.5,.026,PAINT,{arc:2.2,from:.6});
  flower(k,0,1.33,1.06,.12,pink,gold,7);k.mirror(s=>{k.tube([s*.27,1.44,.92],[s*.29,1.2,.9],.022,[pink,sky][s>0?1:0],{r2:.006,sides:5});k.ball(s*.27,1.5,.94,.045,.045,.045,CHROME,{shine:.8,sides:8});});k.disc(.05,.48,.62,.12,.015,CHROME,{shine:.6});k.tube([-.13,.48,.62],[.13,.48,.62],.018,'#3a4042');
 },c);
 const wheels=[wheel(g,-.76,.44,-.68,.44,true),wheel(g,.76,.44,-.68,.44,true),wheel(g,0,.44,1.35,.44,true)],n=c.charCodeAt(3)%2;
 const puller=rider(g,.42,.44,{c:['#ddd0b0','#8fa6a0'][n],outfit:'lungi',wrap:'#c9473a',build:.92},.12,true);
 const fare=personModel(n?'#aa5d77':'#5d8e9b',true,n?{look:1,outfit:'saree'}:{look:0,outfit:'shirt'});fare.group.position.set(-.24,.24,-.6);fare.group.scale.setScalar(.92);g.add(fare.group);
 return {group:g,wheels,rider:puller};
}
export function cngModel(c='#327963'){
 const g=new THREE.Group();
 assemble(g,'cng',k=>{const cloth='#1f5a48',cage='#d7ddd4';
  k.hull([[-1.24,.6,.44,.9],[-1.1,.72,.36,1.02],[-.4,.74,.34,.94],[-.1,.73,.34,.62],[.4,.7,.34,.6],[.62,.6,.36,.9],[.95,.42,.36,1],[1.18,.26,.42,.86]],PAINT,{round:.42,sides:18,shade:(x,y)=>y<.42?.35:1});
  // Canvas roof on a frame.
  k.hull([[-1.16,.6,1.0,1.68],[-1.08,.69,1.56,1.76],[-.5,.72,1.66,1.86],[.3,.7,1.66,1.84],[.72,.6,1.58,1.7]],cloth,{round:.5,sides:16});k.hull([[-1.2,.56,.92,1.58],[-1.1,.62,.92,1.66]],cloth,{round:.4,sides:14});k.box(.55,.24,.02,0,1.32,-1.21,GLASS,{shine:.8});
  k.quad([-.56,1.02,.86],[.56,1.02,.86],[.52,1.62,.7],[-.52,1.62,.7],GLASS,{shine:'glass'});k.pipe([[-.58,.98,.87],[-.54,1.64,.69],[.54,1.64,.69],[.58,.98,.87],[-.58,.98,.87]],.028,PAINT);
  k.mirror(s=>{for(const z of [-.32,.34])k.tube([s*.72,.6,z],[s*.68,1.68,z],.024,PAINT);k.tube([s*.72,.95,-.9],[s*.7,1.62,-.98],.024,PAINT);
   // The grille doors every CNG has.
   for(let n=0;n<6;n++)k.tube([s*.73,.66,-.28+n*.12],[s*.7,1.46,-.28+n*.12],.008,cage,{sides:4});for(const y of [.7,.9,1.1,1.3,1.46])k.tube([s*(.735-(y-.66)*.04),y,-.32],[s*(.735-(y-.66)*.04),y,.34],.008,cage,{sides:4});
   k.ball(s*.3,.83,1.06,.085,.085,.06,LAMP,{shine:2});k.hoop(s*.3,.83,1.09,.09,.014,CHROME,{turn:'z',shine:.6,sides:12});k.soft(.16,.11,.04,s*.58,.86,-1.22,RED,{r:.02,shine:2});k.soft(.03,.13,.1,s*.78,1.32,.74,'#1c2427',{r:.012});k.tube([s*.58,1.3,.78],[s*.76,1.32,.75],.012,DARK);});
  k.soft(1.16,.18,.5,0,.74,-.76,'#7c2f3a',{r:.06});k.soft(1.16,.46,.12,0,1.06,-1,'#7c2f3a',{r:.05,rx:-.1});k.soft(.5,.12,.34,0,.86,.12,'#2b2320',{r:.05});k.tube([0,.7,.7],[0,1.14,.56],.026,DARK);k.pipe([[-.3,1.12,.42],[-.24,1.18,.56],[.24,1.18,.56],[.3,1.12,.42]],.018,DARK);
  k.hoop(0,.37,.88,.4,.04,PAINT,{arc:2.3,from:.45});k.box(.34,.1,.012,0,.62,1.18,'#f4f1e2');k.box(.34,.1,.012,0,.56,-1.25,'#f4f1e2');k.box(1.1,.05,.02,0,1.02,-1.235,'#f2c23a');},c);
 const l=label('ভাড়ায় চালিত',.7,.13,'#1c2427','#f2c23a');l.position.set(0,1.73,.74);l.rotation.x=.1;g.add(l);const back=label('নিরাপদ দূরত্বে থাকুন',.9,.12,'#fff4ca','#1f5a48');back.position.set(0,1.5,-1.225);back.rotation.y=Math.PI;g.add(back);
 const wheels=[];for(const s of [-1,1])wheels.push(wheel(g,s*.66,.31,-.65,.31,false,.15));wheels.push(wheel(g,0,.31,.88,.31,false,.14));
 bust(g,.18,.72,-.72,4,.9,false);return {group:g,wheels,driver:{group:bust(g,0,.86,.06,0,.86)}};
}
export function motoModel(c='#b5342f'){
 const g=new THREE.Group(),wheels=[wheel(g,0,.36,-.7,.36,false,.14),wheel(g,0,.36,.78,.36,false,.12)];
 assemble(g,'moto',k=>{
  k.hull([[-.12,.1,.86,1.02],[.05,.17,.82,1.1],[.3,.18,.82,1.13],[.5,.1,.86,1.04]],PAINT,{round:.75,sides:14});k.hull([[-1,.07,.86,.96],[-.8,.12,.78,.96],[-.45,.13,.74,.92],[-.2,.1,.78,.9]],PAINT,{round:.6,sides:12});k.hull([[-.86,.1,.95,1.01],[-.5,.15,.9,1],[-.05,.13,.94,1.03]],'#1b1f21',{round:.6,sides:12});
  k.soft(.26,.3,.4,0,.52,.08,'#6d7472',{r:.05,shine:.3});for(let n=0;n<4;n++)k.box(.32,.02,.26,0,.6+n*.05,.14,'#8b9390');k.tube([0,.4,-.7],[0,.62,-.05],.03,DARK);k.pipe([[0,.62,-.3],[0,.8,-.1],[0,1,.42],[0,.55,.32],[0,.38,.05]],.026,DARK);
  k.mirror(s=>{k.tube([s*.1,.36,.78],[s*.1,1.1,.5],.028,CHROME,{shine:.6});k.tube([s*.12,.38,-.68],[s*.12,.84,-.5],.028,'#b04a2f');k.tube([s*.1,.36,-.7],[s*.11,.46,-.02],.03,DARK);k.pipe([[0,1.13,.5],[s*.2,1.18,.46],[s*.36,1.14,.34]],.018,CHROME,{shine:.6});k.tube([s*.36,1.14,.34],[s*.4,1.13,.24],.025,'#22282a');k.tube([s*.24,1.18,.45],[s*.3,1.4,.42],.01,DARK);k.ball(s*.3,1.42,.42,.07,.045,.015,'#9fb4ba',{shine:.9,sides:8});k.ball(s*.13,.94,-.92,.03,.025,.035,AMBER,{shine:.6,sides:6});});
  k.pipe([[.14,.48,.24],[.17,.3,.05],[.18,.34,-.4],[.18,.46,-1]],.04,CHROME,{shine:.7});k.ball(0,1.04,.66,.11,.11,.09,LAMP,{shine:2});k.hoop(0,1.04,.69,.115,.014,CHROME,{turn:'z',sides:12});k.hoop(0,.36,.78,.41,.035,PAINT,{arc:1.7,from:.8});k.hoop(0,.36,-.7,.41,.035,PAINT,{arc:1.5,from:.9});k.soft(.16,.06,.05,0,.92,-1.02,RED,{r:.02,shine:2});k.box(.22,.13,.01,0,.74,-1.05,'#f4f1e2');k.disc(0,1.13,.56,.05,.03,'#1b1f21',{turn:'y'});},c);
 const r=rider(g,.22,-.3,{c:'#3d5a73',outfit:'shirt',hair:'short',pants:'#2b2f36'},.2,true),helmet=new THREE.Group();helmet.position.y=.17;r.face.add(helmet);assemble(helmet,'helmet',k=>{k.ball(0,0,-.005,.142,.15,.158,PAINT,{sides:12});k.ball(0,-.02,.075,.115,.075,.095,'#10181b',{shine:.9,sides:10});},c);
 return {group:g,wheels,rider:r};
}
/** A racing motorcycle: full fairing, twin lamps, a high tail, gold forks, and a rider lying over the tank. */
export function superbikeModel(c='#d3202e'){
 const g=new THREE.Group(),r=.33,black='#14181b',carbon='#23282c',gold='#d2a544',white='#f2f4f1',tyreOn=(z,wide)=>{const w=new THREE.Group();w.position.set(0,r+.07,z);g.add(w);
  assemble(w,'racer'+wide,k=>{k.hoop(0,0,0,r-wide*.36,wide*.36,black,{sides:26,thick:9});for(const s of [-1,1]){k.hoop(s*.028,0,0,r-wide*.72,.011,PAINT,{sides:24,shine:.5});for(let n=0;n<5;n++){const a=n*TAU/5;k.tube([0,0,0],[s*.02,Math.sin(a+.16*s)*(r-wide*.7),Math.cos(a+.16*s)*(r-wide*.7)],.014,carbon,{shine:.4});}k.hoop(s*.075,0,0,r*.42,.018,'#c9d0d2',{sides:20,thick:3,shine:.7});k.disc(s*.08,0,0,r*.2,.012,gold,{shine:.6});k.soft(.05,.12,.07,s*.09,.1,-r*.36,gold,{r:.02,shine:.5});}k.tube([-.1,0,0],[.1,0,0],.026,CHROME,{shine:.7});},c);return w;};
 const wheels=[tyreOn(-.68,.19),tyreOn(.74,.14)];
 assemble(g,'superbike',k=>{
  // Belly, side fairings and nose, drawn as curved hulls that narrow towards the front.
  k.hull([[-.34,.1,.3,.62],[-.18,.17,.2,.8],[.08,.2,.17,.9],[.3,.19,.24,.98],[.46,.15,.42,1.02],[.56,.1,.6,1]],PAINT,{round:.72,sides:22,shade:(x,y,z)=>y<.5-.42*z?.1:1});
  k.hull([[.36,.15,.72,1.06],[.56,.175,.7,1.08],[.76,.13,.7,1.0],[.9,.05,.75,.9]],PAINT,{round:.7,sides:22,shade:(x,y,z)=>y<.8?.12:1});
  k.hull([[-.34,.07,.8,.98],[-.14,.165,.78,1.08],[.1,.18,.8,1.13],[.28,.12,.86,1.08]],PAINT,{round:.8,sides:18});
  // Seat and the tail that rises behind it.
  k.hull([[-.66,.09,.84,.93],[-.5,.13,.76,.9],[-.3,.12,.76,.89]],black,{round:.6,sides:14});k.hull([[-1.02,.03,1.0,1.06],[-.86,.085,.92,1.07],[-.66,.12,.84,1.02],[-.56,.1,.8,.96]],PAINT,{round:.65,sides:16,shade:(x,y,z)=>y<.93-.09*(z+.6)?.12:1});
  k.mirror(s=>{
   // Stripes, vents and number boards on the sides.
   k.quad([s*.203,.62,-.14],[s*.206,.86,.18],[s*.19,.94,.34],[s*.206,.7,.12],white);k.quad([s*.2,.52,-.16],[s*.206,.6,.0],[s*.203,.68,.1],[s*.2,.58,-.12],black);for(let n=0;n<3;n++)k.quad([s*.205,.36+n*.08,.02],[s*.205,.38+n*.08,.2],[s*.2,.42+n*.08,.2],[s*.204,.4+n*.08,.02],black);
   k.quad([s*.122,.92,-.6],[s*.09,.98,-.86],[s*.085,1.03,-.86],[s*.115,.98,-.6],white);
   k.quad([s*.03,.9,.905],[s*.15,.965,.735],[s*.152,.885,.755],[s*.035,.845,.91],'#0d1012');k.quad([s*.045,.893,.912],[s*.135,.943,.77],[s*.135,.9,.775],[s*.05,.862,.915],LAMP,{shine:2});k.pipe([[s*.035,.925,.9],[s*.155,.985,.73]],.008,'#bfe9ff',{shine:2,sides:5});
   k.tube([s*.105,.33,.74],[s*.095,.98,.5],.03,gold,{shine:.6});k.tube([s*.105,.33,.74],[s*.103,.6,.64],.037,carbon,{shine:.3});k.pipe([[0,1.0,.48],[s*.2,.98,.46],[s*.33,.95,.34]],.017,black);k.tube([s*.31,.957,.37],[s*.38,.935,.25],.022,'#0d1012');k.tube([s*.3,.98,.42],[s*.4,.95,.4],.007,CHROME,{shine:.7,sides:5});
   k.tube([s*.15,1.06,.62],[s*.29,1.17,.56],.011,black);k.hull([[.5,.04,1.14,1.2],[.56,.055,1.13,1.21],[.61,.02,1.15,1.19]].map(q=>q),black,{round:.7,sides:8});k.ball(s*.31,1.185,.55,.07,.04,.035,PAINT,{sides:12});k.ball(s*.31,1.185,.527,.058,.031,.018,'#a9c6d0',{shine:.95,sides:10});
   k.pipe([[s*.1,.33,-.68],[s*.12,.4,-.3],[s*.1,.46,-.12]],.034,carbon,{shine:.4});k.tube([s*.15,.44,-.24],[s*.24,.44,-.26],.014,CHROME,{shine:.6});k.ball(s*.075,1.015,-1.01,.022,.014,.012,AMBER,{shine:2,sides:6});k.quad([s*.06,1.06,-.9],[s*.17,1.1,-1.02],[s*.17,1.12,-.98],[s*.06,1.08,-.84],PAINT);});
  // Smoked screen, dials, engine, exhaust, chain, hugger, plate.
  k.hull([[.34,.115,1.03,1.2],[.5,.125,1.03,1.19],[.68,.09,1.02,1.1],[.78,.04,.99,1.03]],'#3d5058',{round:.75,sides:16,shine:'glass'});k.box(.17,.07,.02,0,1.075,.45,'#0d1012',{rx:-.7});k.box(.14,.045,.012,0,1.083,.44,'#7dffb0',{rx:-.7,shine:2});
  k.soft(.3,.3,.34,0,.42,.04,'#5b6367',{r:.05,shine:.3});for(let n=0;n<5;n++)k.box(.32,.012,.28,0,.34+n*.045,.06,'#7f888b');k.disc(.16,.4,.02,.09,.03,gold,{shine:.4});k.disc(-.16,.4,.02,.09,.03,gold,{shine:.4});
  for(const x of [-.06,0,.06])k.pipe([[x,.5,.24],[x,.3,.32],[x*.6,.2,.14],[-.04,.2,-.2]],.02,'#b98a5a',{shine:.6});k.pipe([[-.04,.2,-.2],[-.13,.26,-.36],[-.17,.4,-.56]],.034,'#8d9698',{shine:.6});k.tube([-.17,.4,-.54],[-.19,.6,-.96],.06,carbon,{r2:.052,sides:14,shine:.5});k.tube([-.189,.59,-.94],[-.192,.612,-.985],.054,CHROME,{r2:.046,sides:14,shine:.7});k.disc(-.192,.612,-.99,.03,.01,'#0b0d0e',{turn:'z'});
  k.hoop(0,r,-.68,.37,.035,carbon,{arc:1.3,from:.7});k.hoop(0,r,.74,.365,.04,PAINT,{arc:1.7,from:.75});k.pipe([[.09,.37,-.68],[.09,.47,-.12]],.011,'#3a4042');k.pipe([[.09,.28,-.68],[.09,.36,-.12]],.011,'#3a4042');k.disc(.09,r,-.68,.12,.012,gold,{shine:.5});k.tube([0,.5,-.4],[0,.8,-.26],.03,RED);k.box(.17,.03,.012,0,1.035,-1.03,RED,{shine:2});k.pipe([[0,.94,-.92],[0,.74,-1.1]],.012,black);k.box(.18,.11,.01,0,.72,-1.11,'#f4f1e2',{rx:.3});
  k.disc(0,.98,.2,.045,.02,CHROME,{turn:'y',shine:.7});},c);
 const p=personModel('#2a3036',true,{look:0,outfit:'uniform',hair:'short',pants:'#1c2126',build:1.02});p.group.position.set(0,.2,-.34);p.body.rotation.x=.7;p.body.position.set(0,.16,-.5);p.legs.forEach((l,i)=>{l.rotation.x=-1.72;l.rotation.z=(i?1:-1)*.2;});p.knees.forEach(k=>k.rotation.x=1.95);p.arms.forEach((a,i)=>{a.rotation.x=-1.5;a.rotation.z=(i?1:-1)*.1;});p.elbows.forEach(e=>e.rotation.x=-.22);p.face.rotation.x=-.5;g.add(p.group);
 const helmet=new THREE.Group();helmet.position.y=.175;helmet.scale.setScalar(1.09);p.face.add(helmet);assemble(helmet,'racehelmet',k=>{k.ball(0,.005,-.005,.142,.152,.162,PAINT,{sides:16,shine:.5});k.hull([[.04,.1,-.1,-.02],[.13,.08,-.1,-.02],[.175,.03,-.085,-.035]],PAINT,{round:.7,sides:12});k.ball(0,-.005,.07,.122,.062,.1,'#10181b',{shine:.95,sides:14});k.quad([-.02,.158,-.06],[.02,.158,-.06],[.02,.14,.08],[-.02,.14,.08],white);k.hull([[-.19,.02,.02,.07],[-.13,.05,.02,.12],[-.06,.05,.09,.15]],PAINT,{round:.7,sides:10});},c);
 const pads=new THREE.Group();p.body.add(pads);assemble(pads,'racesuit',k=>{k.hull([[-.15,.09,1.08,1.3],[-.12,.12,.95,1.34],[-.09,.1,.9,1.36]],PAINT,{round:.7,sides:12});k.mirror(s=>k.quad([s*.05,.8,.128],[s*.12,.8,.12],[s*.15,1.2,.13],[s*.08,1.2,.14],PAINT));},c);
 return {group:g,wheels,rider:p};
}
/** A small pickup with a roofed passenger bench behind: the Dhaka leguna. */
export function legunaModel(c='#2d6f9e'){
 const g=new THREE.Group();
 assemble(g,'leguna',k=>{const gold='#f2c23a';
  k.hull([[.35,.84,.4,1.02],[.5,.86,.36,1.04],[1.35,.86,.36,1.04],[1.75,.84,.36,.98],[2,.76,.4,.9],[2.1,.62,.46,.8]],PAINT,{round:.32,sides:18,shade:sill});k.box(1.7,.1,2.5,0,.56,-.9,'#4a5154');k.mirror(s=>{k.soft(.05,.42,2.5,s*.86,.8,-.9,PAINT,{r:.02});k.box(.02,.06,2.45,s*.89,.98,-.9,gold);k.box(.02,.05,2.45,s*.89,.64,-.9,'#e8427c');for(let n=0;n<6;n++)flower(k,s*.892,.81,-1.95+n*.42,.12,['#ffffff','#e8427c'][n%2],gold,6,'x');});
  glassBox(k,[[.42,.78,1,1.8,.06],[.6,.79,1,1.84,.07],[1.2,.79,1,1.8,.09],[1.55,.76,1,1.4,.06],[1.78,.72,1,1.03]]);k.mirror(s=>{k.pipe([[s*.77,1,1.76],[s*.75,1.38,1.54],[s*.7,1.82,1.2]],.034,PAINT);for(const z of [.44,.98])k.tube([s*.8,1,z],[s*.72,1.84,z],.034,PAINT);});
  k.hull([[-2.1,.8,1.84,1.93],[-1.9,.9,1.86,1.99],[.9,.88,1.86,2.01],[1.3,.74,1.82,1.94]],gold,{round:.5,sides:14});k.mirror(s=>{for(const z of [-2.05,-1.1,-.2])k.tube([s*.84,.95,z],[s*.8,1.9,z],.026,'#e4e0cf');k.soft(.38,.08,2.3,s*.6,1,-.9,'#7c4a35',{r:.03});k.soft(.06,.3,2.3,s*.8,1.25,-.9,'#7c4a35',{r:.025});headlamp(k,s*.6,.76,2.075,.28,.18,{turn:s*.3,bowls:1});k.soft(.12,.2,.04,s*.8,.8,-2.16,RED,{r:.02,shine:2});k.soft(.1,.07,.04,s*.8,.93,-2.16,AMBER,{r:.02,shine:.6});k.soft(.12,.16,.05,s*.96,1.2,1.5,'#1c2427',{r:.02});for(let n=0;n<14;n++)k.tube([s*.9,1.87,-2+n*.21],[s*.9,1.74,-2+n*.21],.02,['#e8427c','#2f9d58','#2f8fd0'][n%3],{sides:4,r2:.005});});
  k.soft(1.7,.14,.14,0,.46,2.08,CHROME,{r:.05,shine:.5});k.soft(.78,.22,.05,0,.72,2.095,CHROME,{r:.05,shine:.75});k.soft(.72,.17,.05,0,.72,2.105,'#0f1315',{r:.04});for(let n=0;n<5;n++)k.box(.68,.011,.018,0,.655+n*.033,2.134,CHROME,{shine:.7});k.box(1.4,.05,.28,0,.42,-2.2,'#5a6462');k.pipe([[-.7,1,-2.13],[-.7,1.8,-2.13]],.02,CHROME);k.box(.42,.12,.012,0,.47,2.16,'#f4f1e2');arch(k,.86,.37,1.3,.33);arch(k,.88,.37,-1.25,.33);cabin(k,{y:1.02,front:.85,back:.62,dash:1.42,x:.4,wide:1.35});},c);
 const l=label('গুলিস্তান – মিরপুর',1.2,.2,'#fff4ca','#a8352c');l.position.set(0,2.12,1.02);g.add(l);[[-.6,-.4,4],[.6,-.9,1],[-.6,-1.5,2],[.6,-1.7,0]].forEach(([x,z,n])=>{const b=bust(g,x,.98,z,n,.95,false);b.rotation.y=x<0?Math.PI/2:-Math.PI/2;});
 const wheels=[];for(const x of [-.78,.78])for(const z of [-1.25,1.3])wheels.push(wheel(g,x,.345,z,.345));return {group:g,wheels,driver:{group:bust(g,-.4,.84,.82,3,.95)}};
}
export function ambulanceModel(c='#f1f3ee'){
 const g=new THREE.Group(),red='#c62f36';
 assemble(g,'ambulance',k=>{
  k.hull([[-2.25,.86,.42,2.02],[-2.15,.94,.36,2.14],[-1,.96,.34,2.2],[.6,.96,.34,2.18],[.85,.95,.34,1.94],[1,.94,.34,1.12],[1.5,.93,.34,1.06],[1.95,.88,.36,.98],[2.2,.74,.4,.84],[2.28,.6,.46,.74]],PAINT,{round:.26,sides:20,shade:sill});
  glassBox(k,[[.72,.86,1.04,2.05,.12],[.95,.87,1.04,1.96,.12],[1.35,.86,1.04,1.5,.08],[1.68,.82,1.04,1.09]]);k.hull([[.5,.72,2.02,2.18],[.9,.72,1.94,2.08],[1.06,.64,1.86,1.94]],PAINT,{round:.5,sides:14});k.mirror(s=>{k.pipe([[s*.84,1.05,1.66],[s*.8,1.5,1.34],[s*.72,1.95,1]],.038,PAINT);
   k.box(.012,.16,4,s*.965,1.02,-.1,red);k.box(.012,.05,4,s*.966,1.17,-.1,'#2f6fae');k.box(.014,.5,.15,s*.963,1.66,-.75,red);k.box(.014,.15,.5,s*.963,1.66,-.75,red);k.box(.012,.42,.62,s*.96,1.62,.25,GLASS,{shine:.85});k.soft(.12,.24,.06,s*1.02,1.3,1.42,'#1c2427',{r:.02});
   headlamp(k,s*.63,.76,2.2,.36,.19,{turn:s*.3});k.soft(.15,.46,.04,s*.82,.98,-2.24,'#1a1012',{r:.02});k.soft(.12,.24,.05,s*.82,1.07,-2.252,RED,{r:.02,shine:2});k.soft(.12,.1,.05,s*.82,.88,-2.252,AMBER,{r:.02,shine:.6});k.soft(.12,.06,.05,s*.82,.79,-2.252,'#f1ece0',{r:.02,shine:.6});k.box(.6,.55,.012,s*.36,1.62,-2.262,GLASS,{shine:.85});for(const z of [.62,1.5])k.box(.012,1,.014,s*.958,.86,z,'#4a5457');});
  k.soft(1.7,.18,.16,0,.46,2.24,'#3a4346',{r:.06});k.soft(1.8,.18,.16,0,.46,-2.27,'#3a4346',{r:.06});k.box(.02,1.4,.012,0,1.22,-2.263,'#4a5457');k.soft(.78,.17,.05,0,.73,2.262,CHROME,{r:.05,shine:.75});k.soft(.73,.13,.05,0,.73,2.272,'#0f1315',{r:.04});for(let n=0;n<4;n++)k.box(.68,.01,.018,0,.685+n*.03,2.3,CHROME,{shine:.7});k.box(.44,.12,.012,0,.48,2.33,'#f4f1e2');k.soft(1.3,.05,.4,0,2.2,.45,'#23292b',{r:.02});arch(k,.95,.4,1.45,.38);arch(k,.95,.4,-1.45,.38);cabin(k,{y:1.05,front:.75,back:.45,dash:1.28,x:.42,wide:1.5});},c);
 const l=label('অ্যাম্বুলেন্স',1,.2,red,'#ffffff');l.position.set(0,1.075,1.72);l.rotation.x=-Math.PI/2+.12;g.add(l);
 const lamp=(x,k)=>{const o=new THREE.Mesh(new THREE.SphereGeometry(.5,10,6),new THREE.MeshBasicMaterial({color:k}));o.scale.set(.5,.24,.3);o.position.set(x,2.29,.45);g.add(o);return o;};
 const lamps=[lamp(-.42,'#ff3b30'),lamp(.42,'#3478ff')],wheels=[];for(const x of [-.87,.87])for(const z of [-1.45,1.45])wheels.push(wheel(g,x,.385,z,.385));return {group:g,wheels,lamps,driver:{group:bust(g,-.42,.9,.72,5,.98)}};
}
const ROUTES=[['মিরপুর – মতিঝিল','আল্লাহর দান','#fff4ca','#7a1f1f'],['উত্তরা – সদরঘাট','মায়ের দোয়া','#1c2427','#f2c23a'],['গাবতলী – সায়েদাবাদ','বিরতিহীন','#ffffff','#1f5a48']];
export function busModel(c='#b8443a'){
 const g=new THREE.Group();
 assemble(g,'bus',k=>{const cream='#efe3bd',gold='#f2c23a',pink='#e8427c',sky='#2f8fd0';
  k.hull([[-4.15,1.06,.5,1.68],[-4.05,1.16,.44,1.72],[3.7,1.18,.44,1.72],[4.02,1.14,.44,1.72],[4.18,1.02,.5,1.68]],PAINT,{round:.24,sides:20,shade:(x,y)=>y<.55?.35:1});
  glassBox(k,[[-4.1,1.05,1.7,2.72,.03],[-4,1.1,1.7,2.74,.04],[3.75,1.1,1.7,2.74,.04],[4.05,1.02,1.7,2.7,.05]],{round:.24});
  k.hull([[-4.12,.98,2.62,2.86],[-3.95,1.1,2.62,2.95],[3.7,1.1,2.62,2.95],[4,1.04,2.62,2.92],[4.12,.9,2.64,2.84]],PAINT,{round:.4,sides:18});
  k.mirror(s=>{for(let n=0;n<=6;n++)k.box(.07,.98,.09,s*1.115,2.2,-3.95+n*1.28,cream);k.pipe([[s*1.08,1.7,4.02],[s*1.02,2.66,3.98]],.05,cream);k.box(.08,.06,8,s*1.13,1.73,-.05,cream);k.box(.04,.03,7.8,s*1.11,2.22,-.05,'#5f6b6d');
   // Painted bands and flowers along the side, and the scrapes every city bus earns.
   k.box(.014,.13,7.9,s*1.183,1.48,-.05,cream);k.box(.014,.05,7.9,s*1.184,1.36,-.05,gold);for(let n=0;n<9;n++)flower(k,s*1.188,1.08,-3.5+n*.86,.2,[pink,'#ffffff',sky][n%3],gold,6,'x');for(let n=0;n<8;n++)k.box(.012,.02+n%3*.012,.5+n%4*.3,s*1.186,.7+((n*7)%5)*.09,-3.4+n*.93,n%2?'#c9c4b4':'#5f5a52',{rx:(n%3-1)*.05});
   k.disc(s*.8,.86,4.12,.18,.1,'#14181a',{turn:'z',sides:18});k.ball(s*.8,.86,4.165,.14,.14,.03,CHROME,{shine:.9,sides:14});k.ball(s*.8,.86,4.185,.075,.075,.03,LAMP,{shine:2,sides:12});k.ball(s*.8,.86,4.175,.155,.155,.06,GLASS,{shine:'glass',sides:14});k.hoop(s*.8,.86,4.17,.165,.02,CHROME,{turn:'z',shine:.7,sides:18});k.ball(s*.5,.84,4.13,.09,.09,.06,AMBER,{shine:.6});k.soft(.14,.42,.05,s*.98,1.12,-4.14,RED,{r:.02,shine:2});k.pipe([[s*1,2.6,4.1],[s*1.26,2.5,4.28],[s*1.28,2.32,4.28]],.022,DARK);k.soft(.16,.4,.06,s*1.29,2.14,4.28,'#1c2427',{r:.03});
   for(let n=0;n<5;n++){k.soft(.78,.1,.42,s*.62,1.5,-3.3+n*1.28,'#2f5f7a',{r:.04});k.soft(.78,.62,.1,s*.62,1.82,-3.52+n*1.28,'#2f5f7a',{r:.04});}arch(k,1.17,.5,-2.6,.48);arch(k,1.17,.5,2.7,.48);});
  // The open door on the left with its handrail, the ladder and the roof rack.
  k.box(.02,1.75,.86,1.19,1.45,3.36,'#12181a');k.tube([1.22,.8,2.9],[1.22,2.3,2.9],.025,gold);k.box(.3,.06,.86,1.14,.56,3.36,'#7d8786');k.soft(2.24,.24,.22,0,.56,4.16,CHROME,{r:.07,shine:.5});k.soft(2.24,.24,.22,0,.56,-4.14,'#7f8886',{r:.07,shine:.3});k.soft(1,.3,.05,0,1.1,4.19,'#161b1d',{r:.04});for(let n=0;n<5;n++)k.box(.94,.018,.02,0,.99+n*.055,4.22,CHROME,{shine:.5});flower(k,0,1.42,4.2,.17,pink,gold,8);
  k.pipe([[-.9,2.98,-3.7],[-.9,3.2,-3.7],[-.9,3.2,1],[-.9,2.98,1]],.022,CHROME);k.pipe([[.9,2.98,-3.7],[.9,3.2,-3.7],[.9,3.2,1],[.9,2.98,1]],.022,CHROME);for(let n=0;n<6;n++)k.tube([-.9,3.02,-3.7+n*.94],[.9,3.02,-3.7+n*.94],.018,CHROME);k.soft(1.2,.42,1,-.1,3.24,-2.8,'#8d7a55',{r:.14});k.soft(.8,.34,.8,.3,3.2,-1.6,'#4f6f8a',{r:.12});k.ball(-.4,3.22,-.7,.36,.24,.36,'#c9a24a');
  k.soft(1.9,.22,.36,0,1.66,3.72,'#23292b',{r:.06});k.hoop(-.62,1.92,3.46,.24,.02,'#101314',{turn:'z',rx:-.95,sides:16});k.soft(.5,.72,.12,-.62,1.8,2.72,SEAT,{r:.05});for(let n=0;n<4;n++)k.box(1.9,.03,.3,0,2.6,-3+n*1.8,'#fff3cf',{shine:2});k.box(.5,.13,.012,0,.58,4.28,'#f4f1e2');k.box(.5,.13,.012,-.5,.78,-4.17,'#f4f1e2');},c);
 // Passengers by the windows, and one hanging on at the door.
 [[-.8,-3.2,0],[.75,-3.2,4],[-.75,-1.92,1],[.8,-.64,2],[-.8,-.64,5],[.72,.64,4],[-.78,1.9,3]].forEach(([x,z,n])=>bust(g,x,1.5,z,n,1,false));
 const n=['#b8443a','#2f6f92'].indexOf(c),r=ROUTES[n<0?2:n],front=label(r[0],1.9,.27,r[2],r[3]),back=label(r[1],1.5,.3,'#fff4ca','#7a1f1f'),side=label(r[0],2.6,.24,r[2],r[3]),horn=label('হর্ন বাজান',1,.17,'#ffd23d','#1c2427');front.position.set(0,2.79,4.135);back.position.set(0,1.45,-4.165);back.rotation.y=Math.PI;horn.position.set(.3,.92,-4.17);horn.rotation.y=Math.PI;g.add(front,back,horn);for(const s of [-1,1]){const l=s<0?side:side.clone();l.position.set(s*1.112,2.8,.4);l.rotation.y=s*Math.PI/2;g.add(l);}
 const wheels=[];for(const x of [-1.05,1.05])for(const z of [-2.6,2.7])wheels.push(wheel(g,x,.5,z,.5,false,.3));
 return {group:g,wheels,driver:{group:bust(g,-.62,1.5,2.98,3,1.05)}};
}
