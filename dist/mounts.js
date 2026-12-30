// To ride on the sand: a saddled horse that walks, trots and gallops, and a four-wheeled beach bike. The player sits on them himself.
import * as THREE from './vendor/three.module.js';
import {assemble,flowing,PAINT} from './shapes.js?v=dhaka-26';
import {hero,heroAtSea} from './hero.js?v=dhaka-26';
import {SHORE} from './outlands.js?v=dhaka-26';
const TAU=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),DARK='#1d1712',HOOF='#2b2420',CLOTH='#b5232f',GOLD='#e0b040',LEATHER='#5a3320',CHROME='#c9cfce';
/** Both of the player's outfits, seated. pose sets the limbs; only the one that suits the place is shown. */
function riders(g,pose){const seat=new THREE.Group();g.add(seat);const list=[hero(),heroAtSea()].map((m,n)=>{pose(m);m.group.visible=n===0;seat.add(m.group);return m;});return {seat,list};}
/** A horse. c is the coat. Legs, neck and tail move through `gallop`. */
export function horseModel(c='#7a4a2c'){
 const g=new THREE.Group(),trunk=new THREE.Group(),still=new THREE.Group(),part=(key,to,x,y,z,design)=>{const p=new THREE.Group();p.position.set(x,y,z);to.add(p);assemble(p,key,design,c);return p;};g.add(trunk);trunk.add(still);
 assemble(still,'horse',k=>{
  const st=flowing([[-.86,.05,1.12,1.36],[-.78,.2,.98,1.46],[-.58,.275,.9,1.52],[-.3,.27,.84,1.45],[0,.285,.8,1.42],[.28,.275,.8,1.45],[.48,.25,.84,1.52],[.64,.19,.92,1.5],[.76,.07,1.02,1.32]],22);k.hull(st,PAINT,{round:.82,sides:24,shade:(x,y)=>.72+.34*clamp((y-.8)/.6,0,1)});
  for(const s of [-1,1]){k.ball(s*.15,1.16,-.56,.15,.27,.24,PAINT,{sides:14});k.ball(s*.155,1.12,.46,.125,.26,.2,PAINT,{sides:14});k.ball(s*.09,1.06,.66,.09,.12,.09,PAINT,{sides:10});}
  // Blanket with a golden border and tassels, saddle, girth and stirrups.
  const over=(z,a,o)=>{const [,hw,y0,y1]=st.at(z),cs=Math.cos(a),sn=Math.sin(a),m=(y0+y1)/2;return [Math.sign(cs)*(Math.abs(cs)**.82)*(hw+o),m+Math.sign(sn)*(Math.abs(sn)**.82)*((y1-y0)/2+o),z];},drape=(z0,z1,a0,a1,o,c,n,w)=>k.sheet(Array.from({length:n+1},(_,i)=>Array.from({length:w+1},(_,j)=>over(z0+(z1-z0)*j/w,a0+(a1-a0)*i/n,o))),c);
  drape(-.43,.33,-.42,Math.PI+.42,.02,CLOTH,20,8);for(const s of [-1,1]){const a=q=>s>0?q:Math.PI-q;drape(-.43,.33,a(-.44),a(-.3),.026,GOLD,2,8);for(let i=0;i<11;i++){const p=over(-.42+i*.074,a(-.43),.026);k.tube(p,[p[0]*1.01,p[1]-.075,p[2]],.009,GOLD,{r2:.017,sides:5});}for(let i=0;i<4;i++){const p=over(-.34+i*.2,a(-.02),.027);k.spot(...p,.035,GOLD,s>0?'+x':'-x',10);}
   k.pipe([[s*.2,1.42,.02],[s*.3,1.2,.05],[s*.325,.92,.08]],.014,LEATHER,{sides:5});k.hoop(s*.33,.84,.09,.062,.011,CHROME,{shine:.75,sides:14});k.box(.05,.014,.11,s*.33,.782,.09,CHROME,{shine:.7});}
  k.hull(flowing([[-.33,.13,1.47,1.62],[-.22,.2,1.46,1.56],[0,.17,1.46,1.53],[.17,.13,1.47,1.58],[.25,.05,1.5,1.66]],10),LEATHER,{round:.7,sides:16,shine:.4});k.hoop(0,1.12,.12,.33,.018,LEATHER,{turn:'z',sides:22});k.ball(0,1.67,.245,.025,.03,.025,LEATHER,{shine:.4});
 },c);
 // Neck and head: a hull bent along a rising curve.
 const neck=part('horse-neck',trunk,0,1.3,.56,k=>{
  const line=t=>[0,-.04+.74*t-.02*t*t,.02+.46*t-.06*t*t],lean=t=>.98-.35*t,bend=(x,y,z)=>{const t=z,p=line(t),a=lean(t);return [x,p[1]+y*Math.cos(a-Math.PI/2+.12)*1,p[2]-y*Math.sin(Math.PI/2-a+.55)*1];};
  k.hull(flowing([[-.12,.17,-.3,.24],[.15,.145,-.25,.2],[.45,.11,-.19,.16],[.8,.088,-.15,.13],[1.02,.075,-.12,.11]],14),PAINT,{round:.85,sides:18,warp:bend});
  for(const s of [-1,1])k.pipe([[s*.078,.42,.75],[s*.125,.4,.5],[s*.17,.3,.12],[s*.1,.33,-.2],[0,.35,-.24]],.008,LEATHER,{sides:5});
  // Mane, falling to one side in locks.
  for(let i=0;i<17;i++){const t=.0+i*.062,p=line(t),y=p[1]+.17-.05*t,z=p[2]-.135+.03*t,w=.012*Math.sin(i*2.1);k.pipe([[0,y+.03,z],[.07,y+.035,z-.015],[.125+w,y-.06,z+.01],[.135+w,y-.2-.03*Math.sin(i*1.7),z+.03]],.022,DARK,{sides:5,r2:.012});k.ball(0,y+.03,z,.026,.03,.034,DARK,{sides:6});}
 });
 const head=part('horse-head',neck,0,.68,.42,k=>{
  k.hull(flowing([[-.12,.075,-.1,.13],[0,.1,-.12,.13],[.14,.092,-.11,.105],[.3,.066,-.075,.07],[.42,.058,-.06,.055],[.5,.062,-.062,.045],[.555,.045,-.05,.03]],16),PAINT,{round:.82,sides:18});k.hull(flowing([[.02,.03,.12,.136],[.2,.026,.088,.1],[.42,.022,.052,.062]],8),'#efe6d6',{round:.8,sides:10});k.ball(0,-.02,.52,.055,.052,.045,'#3a2a24',{sides:12});
  for(const s of [-1,1]){k.ball(s*.088,.045,.09,.02,.025,.03,'#0c0806',{sides:10,shine:.85});k.pipe([[s*.078,.075,.055],[s*.1,.078,.09],[s*.086,.062,.13]],.009,PAINT,{sides:5});k.ball(s*.036,.0,.55,.013,.016,.01,'#120c0a',{sides:7});k.hull([[-.035,.012,.1,.12],[-.02,.035,.1,.2],[0,.03,.1,.27],[.012,.006,.1,.29]],PAINT,{round:.8,sides:9,warp:(x,y,z)=>[x+s*(.055+(y-.1)*.18),y,z-.05]});
   // Bridle.
   k.pipe([[s*.095,.1,-.02],[s*.1,-.02,.06],[s*.07,-.045,.4]],.007,CLOTH,{sides:5});k.hoop(s*.066,-.03,.42,.022,.005,GOLD,{shine:.7,sides:10});}
  k.pipe([[-.1,.1,.0],[0,.138,.02],[.1,.1,.0]],.009,CLOTH,{sides:5});k.pipe([[-.068,.05,.36],[0,.075,.34],[.068,.05,.36],[.06,-.07,.36],[0,-.082,.36],[-.06,-.07,.36],[-.068,.05,.36]],.008,CLOTH,{sides:5});for(let i=0;i<5;i++)k.tube([-.05+i*.025,.125,.03],[-.05+i*.025,.07,.075],.006,[GOLD,CLOTH][i%2],{sides:4,r2:.011});for(let i=0;i<5;i++)k.pipe([[-.02+i*.01,.14,-.05],[-.03+i*.016,.135,.05],[-.034+i*.017,.085,.12]],.014,DARK,{sides:5});
 });head.rotation.x=.62;
 const tail=part('horse-tail',trunk,0,1.36,-.84,k=>{for(let i=0;i<9;i++){const a=i*2.4,r=.012+.012*(i%3),x=Math.cos(a)*r,z=Math.sin(a)*r;k.pipe([[x*.6,0,0],[x,-.06,-.1+z],[x*1.8,-.36,-.15+z*1.6],[x*2.2,-.7-.05*(i%3),-.1+z*1.5]],.026,DARK,{sides:5,r2:.012});}});
 const legs=[[-.145,.47,1],[.145,.47,1],[-.15,-.6,0],[.15,-.6,0]].map(([x,z,fore])=>{const up=part(fore?'horse-arm':'horse-thigh',trunk,x,fore?1.0:1.04,z,k=>{if(fore){k.tube([0,.12,0],[0,-.42,0],.098,PAINT,{r2:.052,sides:12});k.ball(0,-.43,.002,.055,.06,.056,PAINT,{sides:10});}else{k.tube([0,.12,.02],[0,-.26,.1],.135,PAINT,{r2:.078,sides:12});k.tube([0,-.24,.1],[0,-.48,-.075],.08,PAINT,{r2:.048,sides:11});k.ball(0,-.49,-.08,.047,.055,.056,PAINT,{sides:10});}}),low=part(fore?'horse-cannon':'horse-hock',up,0,fore?-.43:-.49,fore?0:-.08,k=>{const b=fore?0:.045;k.tube([0,.01,0],[0,-.33,b],.041,PAINT,{r2:.034,sides:10});k.ball(0,-.345,b,.042,.042,.045,PAINT,{sides:9});k.tube([0,-.34,b],[0,-.43,b+.045],.035,'#efe6d6',{r2:.043,sides:10});k.tube([0,-.425,b+.045],[0,-.515+(fore?0:.0),b+.075],.05,HOOF,{r2:.068,sides:12});});return {up,low,fore};});
 const r=riders(trunk,m=>{m.group.position.set(0,.68,-.06);m.legs.forEach((l,i)=>l.rotation.set(-.78,0,(i?1:-1)*.44));m.knees.forEach(k=>k.rotation.x=1.12);m.feet?.forEach(f=>f.rotation.x=-.2);m.arms.forEach((a,i)=>a.rotation.set(-.62,0,(i?1:-1)*.06));m.elbows.forEach(e=>e.rotation.x=-.88);if(m.chest)m.chest.rotation.x=.05;});
 return {group:g,wheels:[],driver:{group:r.seat},riders:r.list,horse:{trunk,neck,head,tail,legs,phase:0,time:Math.random()*20,beats:0},gallop};
}
const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t);};
/** One frame of a horse: standing, walking (up to 2 m/s), trotting (to 6) or galloping. Returns how many hooves came down. */
export function gallop(m,speed,dt,turn=0){
 const h=m.horse,v=Math.abs(speed),trot=smooth(1.8,2.8,v),fast=smooth(5.2,7.2,v),amp=smooth(.05,.9,v),rate=v<.05?0:mix3(v,.95+v*.12,1.1+v*.06,1.35+v*.045,trot,fast);h.time+=dt;h.phase+=rate*dt*Math.sign(speed||1);const t=h.time;let beats=0;
 h.legs.forEach((l,i)=>{const walk=[.25,.75,0,.5][i],pair=[0,.5,.5,0][i],run=[.42,.55,0,.12][i],off=walk*(1-trot)+(pair*(1-fast)+run*fast)*trot,q=((h.phase+off)%1+1)%1,s=Math.sin(q*TAU),lift=Math.max(0,Math.cos(q*TAU+.3)),reach=(.34+.18*trot+.34*fast)*amp;
  l.up.rotation.x=-s*reach-(l.fore?.04:-.02)*fast+(1-amp)*(i===2?-.06:0);l.low.rotation.x=l.fore?lift*(.75+.35*trot+.45*fast)*amp:-lift*(.25+.2*fast)*amp+s*.14*amp+(1-amp)*(i===2?.12:0);const down=q>.24&&(h['q'+i]??0)<=.24;h['q'+i]=q;if(down&&amp>.5)beats++;});
 const two=Math.sin(h.phase*TAU*(fast>.5?1:2)),rock=Math.sin(h.phase*TAU+.6);h.trunk.position.y=amp*(two*.018*(1-fast)+(.03+.05*rock)*fast);h.trunk.rotation.x=amp*fast*rock*.075;
 h.neck.rotation.x=.1*Math.sin(t*.7)*(1-amp)+amp*(two*.035*(1-fast)-rock*.11*fast)+.2*fast+(1-amp)*.5*smooth(.55,.9,Math.sin(t*.19));h.neck.rotation.y=turn*.35+(1-amp)*.14*Math.sin(t*.37);h.head.rotation.x=.62-.16*fast-h.neck.rotation.x*.35;
 h.tail.rotation.x=.12+.75*fast+.12*amp*two;h.tail.rotation.z=.22*Math.sin(t*1.9)*(1-.5*amp)+(Math.sin(t*.8)>.93?.5*Math.sin(t*14):0);m.driver.group.position.y=amp*(trot*(1-fast)*Math.abs(Math.sin(h.phase*TAU))*.05+fast*.02*rock);m.driver.group.rotation.x=amp*(.05*trot+.16*fast-.05*rock*fast);
 h.beats=beats;return beats;
}
const mix3=(v,a,b,c,s,f)=>(a*(1-s)+b*s)*(1-f)+c*f;
/** The beach bike: fat ribbed tyres, plastic wings, racks fore and aft, a round lamp and a snorkel. */
export function quadModel(c='#e0662a'){
 const g=new THREE.Group(),fat=(x,z)=>{const w=new THREE.Group(),r=.29,h=.13;w.position.set(x,r,z);g.add(w);assemble(w,'fat'+Math.sign(x),k=>{const s=Math.sign(x);k.disc(0,0,0,r*.9,h*1.9,'#1b1f21',{sides:20});for(const e of [-1,1])k.hoop(e*h*.55,0,0,r*.76,r*.21,'#202527',{sides:20,thick:7});for(let n=0;n<16;n++)for(const e of [-1,1])k.box(h*.8,.03,.045,e*h*.42,Math.cos(n*TAU/16+e*.1)*r*.965,Math.sin(n*TAU/16+e*.1)*r*.965,'#1b1f21',{rx:n*TAU/16+e*.1,ry:e*.25});k.disc(s*h*.86,0,0,r*.5,.02,'#aab2b2',{sides:16,shine:.65});k.disc(s*h*.95,0,0,r*.16,.04,'#22282a',{sides:10});for(let n=0;n<4;n++)k.disc(s*h*.99,Math.cos(n*TAU/4)*r*.28,Math.sin(n*TAU/4)*r*.28,.013,.02,'#5f6b6d',{sides:6});});return w;};
 const wheels=[fat(-.42,-.6),fat(.42,-.6),fat(-.42,.6),fat(.42,.6)];
 assemble(g,'quad',k=>{
  k.hull(flowing([[-.42,.12,.42,.66],[-.1,.16,.36,.72],[.2,.15,.36,.78],[.42,.13,.42,.8],[.62,.1,.5,.72]],12),'#23292b',{round:.6,sides:14});k.soft(.32,.26,.4,0,.44,.02,'#7f8886',{r:.05,shine:.6});for(let n=0;n<5;n++)k.box(.36,.012,.3,0,.36+n*.045,.04,'#59615f');
  // Bodywork over the front, tank and seat.
  k.hull(flowing([[.16,.12,.74,.93],[.34,.16,.72,.97],[.55,.17,.68,.9],[.74,.13,.64,.78],[.82,.07,.65,.73]],14),PAINT,{round:.6,sides:18});k.hull(flowing([[-.78,.1,.72,.82],[-.62,.17,.7,.86],[-.3,.16,.7,.83],[.05,.12,.72,.86],[.18,.08,.76,.9]],14),'#1a1d1f',{round:.7,sides:16});
  for(const s of [-1,1])for(const z of [-.6,.6]){const R=.385,rows=[];for(let n=0;n<=14;n++){const a=-1.15+n*.19;rows.push([.24,.33,.42,.5,.55,.575].map((x,e)=>{const q=R-[0,0,.004,.012,.03,.06][e];return [s*x,.29+Math.cos(a)*q,z+Math.sin(a)*q];}));}k.sheet(rows,PAINT);k.pipe(rows.map(r=>r[5]),.011,'#1a1d1f',{sides:6});k.soft(.2,.05,.26,s*.23,.7,z,PAINT,{r:.02});}
  for(const s of [-1,1]){k.tube([s*.12,.42,.6],[s*.36,.3,.6],.022,'#c62f36',{sides:8});k.tube([s*.12,.42,-.6],[s*.36,.3,-.6],.022,'#c62f36',{sides:8});k.tube([s*.17,.74,.58],[s*.33,.34,.58],.016,'#e7c04a',{sides:7});for(let n=0;n<6;n++)k.hoop(s*(.2+n*.022),.66-n*.055,.58,.032,.007,'#f1ece0',{rx:1.57,turn:'y',sides:10});k.box(.17,.035,.36,s*.3,.33,.02,'#30383a');for(let n=0;n<4;n++)k.box(.17,.012,.02,s*.3,.355,-.12+n*.09,'#8f9896');
   k.pipe([[0,.98,.36],[s*.16,1.06,.33],[s*.36,1.06,.22]],.014,'#22282a',{sides:8});k.tube([s*.28,1.06,.255],[s*.39,1.06,.2],.022,'#101314',{sides:9});k.tube([s*.3,1.08,.27],[s*.4,1.07,.27],.007,CHROME,{shine:.7,sides:5});k.ball(s*.19,.77,.77,.06,.045,.03,'#fff3cf',{shine:2,sides:12});k.hoop(s*.19,.77,.775,.062,.009,CHROME,{turn:'z',shine:.7,sides:14});k.soft(.07,.035,.02,s*.17,.78,-.83,'#d8352c',{r:.01,shine:2});}
  k.tube([0,.78,.4],[0,1,.35],.022,'#22282a',{sides:8});k.soft(.14,.07,.09,0,1.05,.37,'#22282a',{r:.025});k.disc(0,1.088,.36,.032,.006,'#dfe6e2',{turn:'y',sides:12});
  // Racks and bumper of bent tube.
  for(const [z,y,d]of [[.62,.96,.17],[-.62,.92,.18]]){for(const x of [-.26,-.09,.09,.26])k.tube([x,y,z-d],[x,y,z+d],.009,'#1a1d1f',{sides:6});for(const e of [-1,1])k.tube([-.27,y,z+e*d],[.27,y,z+e*d],.011,'#1a1d1f',{sides:6});for(const s of [-1,1])k.tube([s*.18,y,z],[s*.14,y-.16,z],.01,'#1a1d1f',{sides:6});}
  k.pipe([[-.2,.4,.82],[-.22,.62,.92],[.22,.62,.92],[.2,.4,.82],[-.2,.4,.82]],.016,'#aab2b2',{sides:8,shine:.7});k.pipe([[.1,.42,-.1],[.18,.5,-.4],[.18,.56,-.72]],.03,'#8d9698',{shine:.65,sides:10});k.tube([.18,.55,-.6],[.18,.585,-.9],.045,'#5f6769',{shine:.6,sides:12});k.soft(.36,.13,.2,0,1.0,-.62,'#c79f64',{r:.05});k.hull(flowing([[-.1,.02,1.02,1.04],[0,.03,1.03,1.06],[.1,.02,1.02,1.04]],4),CLOTH,{sides:6});
 },c);
 const r=riders(g,m=>{m.group.position.set(0,.05,-.28);m.legs.forEach((l,i)=>l.rotation.set(-1.18,0,(i?1:-1)*.3));m.knees.forEach(k=>k.rotation.x=1.42);m.feet?.forEach(f=>f.rotation.x=-.22);m.arms.forEach((a,i)=>a.rotation.set(-.92,0,(i?1:-1)*.2));m.elbows.forEach(e=>e.rotation.x=-.42);if(m.chest)m.chest.rotation.x=.16;});
 return {group:g,wheels,driver:{group:r.seat},riders:r.list};
}
/** Trunks by the sea, the jacket everywhere else. */
export function suit(m,p){if(!m.riders)return;const sea=p.z<SHORE+84&&p.x<-0;m.riders[0].group.visible=!sea;m.riders[1].group.visible=sea;}
