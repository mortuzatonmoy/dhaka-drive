// The player's own body: a leather jacket and dark glasses, a waist that bends, feet that roll, and a walk and a run drawn
// from how people really move. The rules for speed and stride are pure; only `hero` builds meshes.
import * as THREE from './vendor/three.module.js';
import {textured} from './pbr.js?v=dhaka-21';
import {kit,personModel,tint} from './human.js?v=dhaka-21';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),TAU=Math.PI*2,RAD=Math.PI/180;
export const WALK=2.2,RUN=6,SPRINT=8.4;
/** Speed after dt: quick off the mark, then a longer pull up to full sprint; stopping takes a step or two. */
export function pickUp(v,want,dt){const up=Math.abs(want)>Math.abs(v)&&want*v>=0,rate=up?Math.abs(v)<4?15:Math.abs(v)<RUN?9:2.6:24;return v+clamp(want-v,-rate*dt,rate*dt);}
// --- The gait. One cycle runs from a heel landing (0) to the same heel landing (1); angles in degrees. ---
const WALKING={stance:.6,hip:[[0,29],[.12,23],[.3,5],[.48,-14],[.58,-12],[.7,14],[.84,31],[.93,32]],knee:[[0,5],[.13,17],[.3,9],[.44,7],[.58,34],[.72,62],[.86,28],[.95,4]],foot:[[0,-19],[.09,0],[.36,0],[.5,20],[.6,46],[.7,30],[.82,0],[.93,-17]]};
const RUNNING={stance:.23,hip:[[0,34],[.11,6],[.22,-26],[.32,-29],[.46,-8],[.6,30],[.73,57],[.83,60],[.92,48]],knee:[[0,24],[.1,41],[.22,17],[.32,32],[.46,88],[.58,118],[.71,100],[.83,64],[.93,27]],foot:[[0,-3],[.08,0],[.14,8],[.22,36],[.33,66],[.47,82],[.6,55],[.75,14],[.9,-6]]};
/** A smooth closed curve through its points, as 96 samples. */
function curve(keys){const n=keys.length,at=k=>{const w=Math.floor(k/n),q=keys[((k%n)+n)%n];return [q[0]+w,q[1]];},out=new Float32Array(97);for(let s=0;s<=96;s++){let u=s/96;let k=0;while(k<n&&at(k+1)[0]<=u)k++;if(u<at(0)[0])k=-1;const a=at(k-1),b=at(k),c=at(k+1),d=at(k+2),h=c[0]-b[0],t=(u-b[0])/h,m1=(c[1]-a[1])/(c[0]-a[0])*h,m2=(d[1]-b[1])/(d[0]-b[0])*h,t2=t*t,t3=t2*t;out[s]=((2*t3-3*t2+1)*b[1]+(t3-2*t2+t)*m1+(3*t2-2*t3)*c[1]+(t3-t2)*m2)*RAD;}return out;}
const CURVES=[WALKING,RUNNING].map(g=>({stance:g.stance,hip:curve(g.hip),knee:curve(g.knee),foot:curve(g.foot)}));
const read=(c,u)=>{const x=clamp(u,0,1)*96,k=Math.min(95,Math.floor(x));return c[k]+(c[k+1]-c[k])*(x-k);};
/** 0 walking, 1 running. */
export const running=v=>{const t=clamp((Math.abs(v)-2.5)/2.7,0,1);return t*t*(3-2*t);};
const size=v=>{const r=running(v),s=Math.abs(v);return (1-r)*(.55+.6*Math.min(1.1,s/WALK))+r*(.84+.18*clamp((s-4)/4.4,0,1));};
/** Angles of one leg at point u of its cycle: hip forward, knee bent, toe down. */
export function legAt(u,v){u-=Math.floor(u);const r=running(v),k=size(v),S=CURVES[0].stance*(1-r)+CURVES[1].stance*r,down=u<S,w=down?u/S:(u-S)/(1-S),out=[0,0,0];CURVES.forEach((c,i)=>{const share=i?r:1-r;if(!share)return;const at=down?w*c.stance:c.stance+w*(1-c.stance);out[0]+=read(c.hip,at)*share;out[1]+=read(c.knee,at)*share;out[2]+=read(c.foot,at)*share;});return {hip:out[0]*k,knee:out[1]*(.35+.65*k),foot:out[2]*k,down,stance:S};}
const THIGH=.41,SHIN=.352,SOLE=.058,TOE=.15,HEEL=-.062;
/** Where the foot is, from the hip: forward, and how far its lowest point is below. */
export function footAt({hip,knee,foot}){const a=hip-knee,z=THIGH*Math.sin(hip)+SHIN*Math.sin(a),y=-THIGH*Math.cos(hip)-SHIN*Math.cos(a),s=Math.sin(foot),c=Math.cos(foot);return {z,low:y-SOLE*c-Math.max(TOE*s,HEEL*s)};}
// For each speed: the length of a full cycle, and how high the hips ride through it so that the standing foot is on the ground.
const STEP=.25,FINE=64,TABLE=[];
for(let n=0;n<=36;n++){
 const v=n*STEP,S=legAt(0,v).stance;let z0=0,z1=0;{const a=.06*S,b=.86*S;z0=footAt(legAt(a,v)).z;z1=footAt(legAt(b,v)).z;const length=(z0-z1)/(b-a);
  const ground=u=>-Math.min(footAt(legAt(u,v)).low,footAt(legAt(u+.5,v)).low)-(THIGH+SHIN+SOLE),ride=new Float32Array(FINE/2+1);
  for(let k=0;k<=FINE/2;k++){const u=k/FINE;if(S>=.5||u<=S)ride[k]=ground(u);else{const t=(u-S)/(.5-S);ride[k]=ground(S)*(1-t)+ground(.5)*t+(.5-S)*(.5-S)*1.35*4*t*(1-t);}}
  TABLE.push({length,ride});}
}
const row=v=>{const x=clamp(Math.abs(v)/STEP,0,35.999),k=Math.floor(x);return [TABLE[k],TABLE[k+1],x-k];};
export const cycleLength=v=>{const [a,b,t]=row(v);return a.length+(b.length-a.length)*t;};
/** Hips above their standing height at point u. */
export function rideAt(u,v){u=(u-Math.floor(u))*2%1*FINE/2;const k=Math.min(FINE/2-1,Math.floor(u)),f=u-k,[a,b,t]=row(v),y=q=>q.ride[k]+(q.ride[k+1]-q.ride[k])*f;return y(a)+(y(b)-y(a))*t;}
/** Radians of the cycle per second, so that the foot on the ground does not slide. */
export const turnover=v=>TAU*v/cycleLength(v);
// --- Moving the body ---
const ease=(o,k,to,dt,rate=12)=>{o[k]+=(to-o[k])*(1-Math.exp(-rate*dt));};
/** Upright again before some other pose takes over. */
export function straighten(m){if(!m.chest)return;m.chest.rotation.set(0,0,0);m.arms.forEach(a=>a.rotation.y=a.rotation.z=0);m.feet?.forEach(f=>f.rotation.set(0,0,0));m.knees.forEach(k=>k.rotation.z=0);m.legs.forEach(l=>l.rotation.y=l.rotation.z=0);m.body.rotation.set(0,0,0);m.body.position.set(0,0,0);m.face.rotation.set(0,0,0);}
/**
 * One frame of standing, walking or running. phase in radians, v in m/s (backwards below 0).
 * twist: which way the hips point against the chest; hold: 'pistol' or 'long' when a gun is carried.
 */
export function carryOn(m,{phase,v,dt=1/60,time=0,yaw=0,twist=0,hold=null}){
 const w=m.way??={amp:0,lean:0,bank:0,yaw,v:0,turn:0,twist:0},s=Math.abs(v),r=running(v);
 if(dt>0){const turn=clamp(Math.atan2(Math.sin(yaw-w.yaw),Math.cos(yaw-w.yaw))/dt,-6,6);w.turn+=(turn-w.turn)*(1-Math.exp(-8*dt));w.yaw=yaw;const push=clamp((s-w.v)/dt,-20,16);w.v=s;ease(w,'amp',clamp(s/.9,0,1),dt,s>.1?16:9);ease(w,'lean',.035*Math.min(1,s/2)*(v<0?-.4:1)+r*(.13+.045*clamp((s-RUN)/2.4,0,1))+push*.011,dt,7);ease(w,'bank',clamp(-w.turn*s*.0085,-.24,.24),dt,7);ease(w,'twist',twist,dt,12);}
 const A=w.amp,rest=1-A,u=phase/TAU,breath=Math.sin(time*1.9),shift=Math.sin(time*.45);
 for(let i=0;i<2;i++){const leg=legAt(u+i*.5,v),stand=i?.05:-.03;const hip=leg.hip*A+stand*rest,knee=leg.knee*A+(i?.09:.03)*rest;m.legs[i].rotation.set(-hip,rest*(i?.16:-.12),(i?1:-1)*(rest*.055-A*r*.035));m.knees[i].rotation.x=knee;const foot=leg.foot*A;if(m.feet)m.feet[i].rotation.x=foot+hip-knee;}
 const c=Math.cos(phase),st=Math.sin(phase),pelvis=A*(.075+.075*r)*c;
 m.body.position.set((shift*.012)*rest-st*A*(.018*(1-r)+.006),rideAt(u,v)*A-rest*.004,0);m.body.rotation.set(0,pelvis+w.twist,w.bank);
 const counter=-pelvis*(2.1-.25*r);
 m.chest.rotation.set(w.lean+rest*(.012*breath)+A*(1-r)*.012*Math.cos(phase*2),counter-w.twist+rest*shift*.03,-w.bank*.45+st*A*(.028*(1-r)-.02*r));
 m.face.rotation.set(-w.lean*.72+rest*Math.sin(time*.31)*.04,-(counter+pelvis)*.85+clamp(w.turn*.07,-.35,.35)+rest*Math.sin(time*.23)*.22,-w.bank*.4);
 for(let i=0;i<2;i++){
  // Each arm goes with the opposite leg; bent and driven when running, loose when walking.
  const q=Math.cos(phase+(i?0:Math.PI)-.25),arm=m.arms[i],side=i?-1:1,fwd=Math.max(0,q);
  arm.rotation.set(-A*(q*(.36*(1-r)+.92*r)+.02*(1-r)-.12*r)+rest*(.03+breath*.012),0,-side*((.055+.03*r)+rest*.05)+side*A*r*fwd*.24);
  m.elbows[i].rotation.x=-(rest*.2+A*((.24+.2*fwd)*(1-r)+(1.62+.3*q)*r));
 }
 if(hold==='long')shoulderCarry(m,phase,A,r);
}
const put=(m,i,x,y,z,e)=>{m.arms[i].rotation.set(x,y,z);m.elbows[i].rotation.x=e;};
/** A long gun carried across the body with both hands. */
function shoulderCarry(m,phase,A,r){const s=Math.sin(phase*2)*A*(.03+.05*r);m.chest.rotation.y-=.16;put(m,0,-.02+s,.42,.06,-1.12+s);support(m,.3);}
/** Bring the left hand to the gun in the right one: `ahead` metres along it from the grip. */
const UPPER=.285,LOWER=.335,spot=new THREE.Vector3(),line=new THREE.Vector3(),bend=new THREE.Vector3();
function support(m,ahead,below=.02){
 m.group.updateWorldMatrix(true,true);const a=m.arms[1],e=m.elbows[1];spot.set(0,-LOWER-ahead,-below);m.elbows[0].localToWorld(spot);m.chest.worldToLocal(spot);line.copy(spot).sub(a.position);
 const D=clamp(line.length(),.2,UPPER+LOWER-.004),turn=Math.PI-Math.acos(clamp((UPPER*UPPER+LOWER*LOWER-D*D)/(2*UPPER*LOWER),-1,1));e.rotation.set(-turn,0,0);bend.set(0,-UPPER-LOWER*Math.cos(turn),LOWER*Math.sin(turn)).normalize();a.quaternion.setFromUnitVectors(bend,line.normalize());
}
/** Weapon raised. kick runs from 1 at the shot down to 0; load from 0 to 1 while a fresh magazine goes in, else null. */
export function aimPose(m,kind,{kick=0,pitch=0,load=null,time=0}={}){
 const sway=Math.sin(time*1.7)*.008,p=pitch+sway-kick*(kind==='pistol'?.16:.1);
 if(kind==='pistol'){m.chest.rotation.y-=.12;put(m,0,-1.48+p,.13,0,-.09-kick*.12);support(m,-.01,.035);}
 else{m.chest.rotation.y-=.42;m.face.rotation.y+=.38;put(m,0,-.66+p*.5,.44,.05,-.9+p*.5+kick*.06);support(m,.29);}
 m.chest.rotation.x-=kick*.07;m.face.rotation.x*=.4;
 if(load!==null){const k=Math.sin(clamp(load,0,1)*Math.PI);m.arms[0].rotation.x+=k*.55;m.elbows[0].rotation.x-=k*.45;support(m,(kind==='pistol'?-.01:.29)*(1-k)-.02*k,.05+k*(.16+Math.sin(load*18)*.03));m.face.rotation.x+=k*.3;}
}
/** Bending down for something on the ground: k runs from 0 to 1. */
export function stoop(m,k){const s=Math.sin(clamp(k,0,1)*Math.PI);m.chest.rotation.x+=s*.85;m.legs.forEach((l,i)=>{l.rotation.x-=s*(i?.95:.5);m.knees[i].rotation.x+=s*(i?1.35:1.1);if(m.feet)m.feet[i].rotation.x=-l.rotation.x-m.knees[i].rotation.x;});const y=[0,1].map(i=>THIGH*Math.cos(m.legs[i].rotation.x)+(SHIN+SOLE)*Math.cos(m.legs[i].rotation.x+m.knees[i].rotation.x));m.body.position.y=Math.max(...y)-(THIGH+SHIN+SOLE);m.arms[1].rotation.x=-1.15*s;m.elbows[1].rotation.x=-.2;}
// --- The model ---
const WAIST=.9,LEATHER='#6b4632',JEANS='#33435c',TEE='#e6e2d8',BOOT='#4a3022';
const {loft,egg,shape,skull,brows,lips,crown,nape,sideburns,HAIR,NECK}=kit;
/** An open skin round the back and sides: rings as for loft, each with the half angle left open in front. */
function shell(rings,sides=18){const pos=[],col=[],index=[],c=new THREE.Color();for(const [y,rx,rz,gap,z=0,shade='#ffffff']of rings)for(let k=0;k<=sides;k++){const a=gap+(TAU-2*gap)*k/sides;c.set(k===0||k===sides?'#8f8f8f':shade);pos.push(Math.sin(a)*rx,y,z+Math.cos(a)*rz);col.push(c.r,c.g,c.b);}
 const n=sides+1;for(let r=1;r<rings.length;r++)for(let k=0;k<sides;k++){const a=(r-1)*n+k;index.push(a,a+1,a+n,a+1,a+n+1,a+n);}return {pos,col,index};}
/** Two days without a razor: the jaw and the upper lip a shade darker and cooler. */
function stubble(all){const p=all[1];for(let k=0;k<p.pos.length;k+=3){const y=p.pos[k+1],z=p.pos[k+2],d=y<1.5&&z>.005?clamp((1.5-y)/.045,0,1)*.42:0;p.col[k]*=1-d;p.col[k+1]*=1-d*.86;p.col[k+2]*=1-d*.7;}return all;}
const parts={
 jacket:()=>shape('hero-jacket',()=>[shell([[.735,.182,.142,.5,.002,'#9a9a9a'],[.775,.186,.146,.48,.002,'#9a9a9a'],[.785,.194,.152,.47,.002],[.88,.178,.137,.44],[1,.184,.139,.4],[1.1,.202,.147,.4,.004],[1.19,.216,.147,.42,.004],[1.25,.226,.139,.46],[1.29,.224,.126,.54],[1.318,.196,.112,.6],[1.342,.146,.097,.64],[1.372,.1,.088,.7]]),
  // Collar turned up, lapels, pocket flaps.
  shell([[1.352,.122,.104,.78,-.004],[1.39,.106,.097,1.05,-.01,'#d8d8d8'],[1.428,.106,.098,1.6,-.016,'#c4c4c4']],14),...[-1,1].flatMap(s=>[loft([[1.13,.006,.012,s*.082,.136,'#b8b8b8'],[1.21,.03,.013,s*.088,.13,'#d0d0d0'],[1.29,.04,.014,s*.088,.108,'#d8d8d8'],[1.345,.026,.014,s*.07,.09,'#c8c8c8']],6),loft([[1.135,.034,.007,s*.135,.114,'#a8a8a8'],[1.15,.034,.007,s*.135,.114,'#a8a8a8']],6),loft([[.85,.006,.006,s*.075,.124,'#e0c98a'],[1.1,.006,.006,s*.075,.138,'#e0c98a']],4)])]),
 tee:()=>shape('hero-tee',()=>[loft([[.785,.15,.108,0,0,'#cfcfcf'],[.83,.156,.113],[.94,.152,.108],[1.04,.168,.12],[1.13,.186,.134,0,.004],[1.2,.19,.132,0,.004],[1.26,.182,.114],[1.31,.157,.096],[1.345,.115,.08],[1.372,.08,.068]],16),loft([[1.36,.075,.073,0,.002,'#b8b8b8'],[1.382,.068,.067,0,.004,'#b8b8b8']],12)]),
 belt:()=>shape('hero-belt',()=>[loft([[.762,.153,.113,0,0,'#3b2417'],[.803,.159,.117,0,0,'#4a2e1d']],14),loft([[.766,.024,.01,0,.117,'#cfa953'],[.8,.024,.01,0,.119,'#f0d081']],6)]),
 head:()=>shape('head-hero',()=>[...stubble(skull()),...brows(HAIR),...lips('#a9685a'),crown(HAIR,.014,.002),nape(HAIR,1.488,-.002),...sideburns(HAIR,1.5),
  // Hair brushed up and back from the forehead, cut close at the sides.
  loft([[1.62,.074,.03,.008,.078,HAIR],[1.65,.084,.05,.006,.066,'#241812'],[1.683,.078,.07,.002,.034,HAIR],[1.708,.056,.062,0,.01,'#2a1c15'],[1.718,.018,.026,0,0,HAIR]],14),...[-.05,-.022,.008,.036].map((x,k)=>egg(x,1.672+.008*Math.sin(k*2),.07,.021,.03,.03,k%2?'#241812':HAIR,7,4))],NECK),
 shades:()=>shape('hero-shades',()=>[...[-1,1].flatMap(s=>[loft([[1.526,.017,.006,s*.0385,.116,'#ffffff'],[1.537,.0275,.0075,s*.0395,.1175,'#ffffff'],[1.556,.031,.0075,s*.039,.1175,'#ffffff'],[1.5685,.0285,.0065,s*.0375,.1165,'#ffffff']],12),egg(s*.0915,1.561,.052,.0045,.005,.05,'#ffffff',5,4),egg(s*.079,1.561,.1,.014,.0045,.006,'#ffffff',5,3)]),loft([[1.559,.013,.004,0,.119,'#ffffff'],[1.564,.013,.004,0,.119,'#ffffff']],6)],NECK),
 // The sleeve head leans in under the yoke, so that arm and shoulder read as one.
 sleeve:s=>shape('hero-sleeve'+s,()=>[loft([[-.305,.05,.054],[-.2,.053,.058,0,0,'#e2e2e2'],[-.1,.058,.064],[-.04,.062,.07,-s*.004],[0,.063,.072,-s*.012],[.026,.058,.068,-s*.026],[.044,.048,.058,-s*.046],[.056,.034,.044,-s*.068],[.064,.016,.022,-s*.09]],14)]),
 /** A real hand: palm, four fingers that curl, and a thumb. The palm faces the thigh. */
 fist:s=>shape('hero-hand'+s,()=>[loft([[-.262,.024,.028],[-.278,.0225,.027],[-.295,.021,.032],[-.32,.02,.0385],[-.345,.0185,.041,-s*.001],[-.362,.016,.039,-s*.002],[-.37,.009,.032,-s*.003]],12),
  ...[[-.029,.052,.0082],[-.0098,.06,.0088],[.0098,.063,.009],[.0285,.056,.0087]].flatMap(([z,l,r])=>{const y=-.36,a=y-l*.46,b=y-l*.82;return [loft([[y+.006,r*1.12,r*1.12,-s*.002,z],[y-l*.2,r*1.02,r,-s*.004,z],[a,r*1.06,r*1.03,-s*.009,z],[b,r*.95,r*.94,-s*.019,z*.97],[y-l,r*.8,r*.8,-s*.027,z*.95],[y-l-.005,r*.35,r*.4,-s*.03,z*.95]].reverse(),7),loft([[y-l-.001,r*.5,r*.5,-s*.0225,z*.95,'#f4ddd0'],[y-l*.86,r*.5,r*.62,-s*.0165+s*.0045,z*.96,'#f4ddd0']],5)];}),
  loft([[-.366,.005,.006,-s*.02,.053],[-.358,.0085,.0095,-s*.018,.052],[-.34,.0095,.011,-s*.014,.049],[-.32,.0105,.013,-s*.009,.043],[-.302,.012,.016,-s*.004,.032],[-.288,.009,.014,0,.02]],8)]),
 cuff:()=>shape('hero-cuff',()=>[loft([[-.262,.042,.047,0,0,'#a8a8a8'],[-.236,.043,.048,0,0,'#a8a8a8'],[-.23,.047,.052],[-.12,.05,.055,0,0,'#e6e6e6'],[0,.052,.057],[.035,.044,.049]],12)]),
 shin:()=>shape('hero-shin',()=>[loft([[-.345,.05,.058,0,.002,'#bdbdbd'],[-.3,.049,.058],[-.16,.055,.066,0,-.006],[0,.056,.063],[.036,.052,.057]],12)]),
 boot:()=>shape('hero-boot',()=>[loft([[-.058,.043,.106,0,.046,'#4a4a4a'],[-.04,.045,.109,0,.046,'#4a4a4a'],[-.036,.043,.106,0,.045],[-.01,.041,.092,0,.036],[.018,.039,.056,0,.006,'#dadada'],[.052,.04,.047,0,0]],12)]),
 watch:()=>shape('hero-watch',()=>[loft([[-.272,.034,.038,0,0,'#d8b45f'],[-.252,.034,.038,0,0,'#f2d58c']],10)])
};
let polish=null;const shine=c=>textured(new THREE.MeshStandardMaterial({color:c,roughness:.42,vertexColors:true,side:THREE.DoubleSide}),'leather',30,.005,210);
/** Give a person a waist, so that the chest can lean and turn over the hips. */
export function waist(m){m.arms.forEach(a=>a.rotation.order='YXZ');const chest=new THREE.Group();chest.position.y=WAIST;m.body.add(chest);for(const o of [...m.body.children]){if(o===chest||m.legs.includes(o)||o.geometry?.userData.key==='human-hips'||o.userData.low)continue;o.position.y-=WAIST;chest.add(o);}m.chest=chest;return m;}
export function hero(){return kit.detailed(()=>{
 const skin='#b07a54',m=personModel(LEATHER,false,{look:0,outfit:'uniform',hair:'short',build:1,skin,pants:JEANS});polish??=shine(LEATHER);
 const add=(to,g,mat)=>{const o=new THREE.Mesh(g,mat);o.castShadow=o.receiveShadow=true;to.add(o);return o;},key=o=>o.geometry?.userData.key;
 for(const o of [...m.body.children])if(key(o)==='human-torso-shirt')m.body.remove(o);m.body.remove(m.face);add(m.body,parts.tee(),tint(TEE));add(m.body,parts.jacket(),polish);add(m.body,parts.belt(),tint('#ffffff')).userData.low=true;
 m.face=add(m.body,parts.head(),tint(skin));m.face.position.y=NECK;m.shades=add(m.face,parts.shades(),new THREE.MeshStandardMaterial({color:'#101316',roughness:.12,metalness:.6}));
 m.feet=[];m.arms.forEach((a,i)=>{const e=m.elbows[i];for(const o of [...a.children])if(o!==e)a.remove(o);add(a,parts.sleeve(i?1:-1),polish);for(const o of [...e.children])e.remove(o);add(e,parts.cuff(),polish);add(e,parts.fist(i?1:-1),tint(skin));if(i)add(e,parts.watch(),tint('#ffffff'));a.position.x*=1.05;a.position.y-=.004;a.rotation.order='YXZ';});
 m.knees.forEach((k,i)=>{k.clear();add(k,parts.shin(),tint(JEANS));const f=new THREE.Group();f.position.y=-SHIN;add(f,parts.boot(),tint(BOOT));k.add(f);m.feet.push(f);m.legs[i].children.forEach(o=>{if(o!==k)o.scale.set(1.08,1,1.06);});});
 waist(m);m.group.scale.setScalar(1.06);m.hero=true;return m;
});}
/** Blend from the pose a body has now into the one `pose` gives it: 0 leaves it, 1 takes it whole. */
export function raise(m,k,pose){const parts=[...m.arms,...m.elbows,m.chest,m.face],was=parts.map(p=>[p.rotation.x,p.rotation.y,p.rotation.z]);pose();if(k<1)parts.forEach((p,n)=>p.rotation.set(...['x','y','z'].map((a,j)=>was[n][j]+(p.rotation[a]-was[n][j])*k)));}
/** Where the hips point when the chest faces one way and the feet go another: {twist, back}. */
export function footwork(x,z){let twist=Math.atan2(x,z),back=false;if(Math.abs(twist)>1.75){back=true;twist-=Math.sign(twist)*Math.PI;}return {twist,back};}
