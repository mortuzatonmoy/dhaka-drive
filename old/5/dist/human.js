// People: rounded bodies in the clothes Dhaka wears, many heads of hair, different builds, and limbs that bend.
// Shapes are shared and colours are per person, so a crowd of one outfit is drawn in a few calls.
import * as THREE from '../../../dist/vendor/three.module.js';
import {textured} from './pbr.js?v=dhaka-22';
import {womanHead} from './face.js?v=dhaka-22';
const color=new THREE.Color(),tints=new Map(),shapes=new Map();
let light=false;
/** Fewer corners and fewer different heads, for phones. Call before anyone is made. */
export const simplify=on=>{light=on;};
/** A material whose colour tints the shades already painted on a shape. */
export function tint(c){if(!tints.has(c))tints.set(c,SKINS.includes(c)||c==='#b07a54'?new THREE.MeshStandardMaterial({color:c,roughness:.55,vertexColors:true}):textured(new THREE.MeshStandardMaterial({color:c,roughness:.86,vertexColors:true}),'cloth',26,.006));return tints.get(c);}
/** A closed skin through oval rings from bottom to top: [y, half width, half depth, x, z, shade, tilt]. Shade may depend on the angle; tilt lifts the left side. */
function loft(rings,sides=8){
 if(light)sides=Math.max(4,Math.round(sides*.6));
 const pos=[],col=[],index=[];for(const [y,rx,rz,x=0,z=0,c='#ffffff',tilt=0]of rings)for(let k=0;k<sides;k++){const a=k/sides*Math.PI*2;color.set(typeof c==='function'?c(a,k):c);pos.push(x+Math.sin(a)*rx,y+tilt*Math.sin(a),z+Math.cos(a)*rz);col.push(color.r,color.g,color.b);}
 for(let r=1;r<rings.length;r++)for(let k=0;k<sides;k++){const a=(r-1)*sides+k,b=(r-1)*sides+(k+1)%sides;index.push(a,b,a+sides,b,b+sides,a+sides);}
 for(const [r,up]of [[0,false],[rings.length-1,true]]){const q=rings[r],c=pos.length/3;pos.push(q[3]||0,q[0],q[4]||0);color.set(typeof q[5]==='function'?q[5](0,0):q[5]||'#ffffff');col.push(color.r,color.g,color.b);for(let k=0;k<sides;k++){const a=r*sides+k,b=r*sides+(k+1)%sides;up?index.push(a,b,c):index.push(b,a,c);}}
 return {pos,col,index};
}
/** An egg shape; `from` and `to` cut it between two heights, -1 to 1. */
function egg(x,y,z,rx,ry,rz,c,sides=8,rows=6,from=-1,to=1){const rings=[];for(let r=0;r<=rows;r++){const h=from+(to-from)*r/rows,w=Math.max(.02,Math.sqrt(1-h*h));rings.push([y+h*ry,rx*w,rz*w,x,z,c]);}return loft(rings,sides);}
function join(key,parts,drop=0){
 const pos=[],col=[],index=[],feat=[];for(const p of parts){const base=pos.length/3;for(let i=0;i<p.pos.length/3;i++)feat.push(p.feat||0);for(let i=0;i<p.pos.length;i++)pos.push(i%3===1?p.pos[i]-drop:p.pos[i]);col.push(...p.col);for(const i of p.index)index.push(i+base);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(index);g.computeVertexNormals();if(key.startsWith('head-')){g.setAttribute('feat',new THREE.Float32BufferAttribute(feat,1));g.userData.face=true;}g.userData.key='human-'+key;return g;
}
/** Marks a part so that a living face can move it: 1 eye, 2 lips, 3 brow. */
const part=(p,feat)=>(p.feat=feat,p);
const NECK=1.38,shape=(key,make,drop=0)=>{if(!shapes.has(key))shapes.set(key,join(key,make(),drop));return shapes.get(key);};
const HAIR='#17110e',GREY='#8b857c',WHITE='#c9c5bc',DARK='#2a2320',FOLD='#d2d2d2',lit=(a,k)=>k%2?'#ffffff':FOLD;
// --- Upper bodies. The first ring is the hem. ---
const SHOULDER=[[1.16,.178,.124],[1.23,.184,.122],[1.28,.18,.112],[1.315,.157,.098],[1.342,.118,.08],[1.366,.08,.067],[1.392,.06,.059]];
const TORSO={
 shirt:()=>[loft([[.745,.173,.128,0,0,FOLD],[.8,.168,.122],[.9,.156,.11],[1,.153,.108],[1.09,.166,.117],...SHOULDER],14),
  loft([[1.352,.083,.083,0,.004,'#d4d4d4'],[1.398,.071,.072,0,.006,'#efefef']],10),loft([[.79,.013,.006,0,.115,'#8f8f8f'],[1.05,.013,.006,0,.115,'#8f8f8f'],[1.3,.013,.006,0,.112,'#8f8f8f']],4),loft([[1.14,.034,.006,.085,.114,'#c4c4c4'],[1.21,.034,.006,.09,.116,'#c4c4c4']],4)],
 belly:()=>[loft([[.755,.172,.13,0,.01,FOLD],[.82,.186,.158,0,.026],[.91,.194,.18,0,.044],[1,.192,.18,0,.044],[1.09,.187,.156,0,.026],[1.17,.189,.136,0,.01],...SHOULDER.slice(1)],14),
  loft([[1.352,.085,.085,0,.004,'#d4d4d4'],[1.41,.072,.074,0,.006,'#efefef']],10),loft([[.82,.013,.006,0,.183,'#8f8f8f'],[.95,.013,.006,0,.224,'#8f8f8f'],[1.09,.013,.006,0,.182,'#8f8f8f'],[1.28,.013,.006,0,.116,'#8f8f8f']],4)],
 tee:()=>[loft([[.75,.171,.126,0,0,FOLD],[.82,.164,.118],[.95,.15,.106],[1.02,.156,.11,0,0,'#d8d8d8'],[1.05,.16,.112,0,0,'#6f6f6f'],[1.11,.169,.118,0,0,'#6f6f6f'],[1.13,.172,.119],...SHOULDER],14),loft([[1.355,.077,.075,0,.002,'#b5b5b5'],[1.382,.07,.069,0,.004,'#b5b5b5']],10)],
 vest:()=>[loft([[.765,.16,.114,0,0,FOLD],[.9,.15,.104],[1,.151,.107],[1.09,.163,.116],[1.17,.172,.12],[1.24,.16,.112],[1.3,.128,.088],[1.33,.1,.074]],14)],
 // A panjabi falls straight to the knee, with a band collar and a short placket.
 panjabi:()=>[loft([[.44,.198,.19,0,.004,lit],[.6,.19,.17,0,.002,lit],[.76,.175,.138],[.92,.16,.115],[1.02,.158,.113],[1.1,.168,.119],...SHOULDER],14),loft([[1.355,.076,.075,0,.003,'#dcdcdc'],[1.412,.066,.067,0,.005,'#dcdcdc']],10),loft([[1.05,.016,.006,0,.117,'#a99a70'],[1.33,.016,.006,0,.1,'#a99a70']],4)],
 kameez:()=>[loft([[.47,.222,.186,0,0,'#c98d6a'],[.5,.218,.182,0,0,lit],[.66,.194,.158,0,0,lit],[.82,.17,.13],[.96,.138,.104],[1.05,.146,.112],[1.14,.16,.133,0,.012],[1.2,.166,.132,0,.01],[1.27,.17,.11],[1.32,.148,.09],[1.362,.09,.066],[1.385,.056,.054]],14),
  // The orna: over both shoulders, low in front, two ends behind.
  loft([[1.13,.1,.03,0,.142,'#c98468'],[1.21,.142,.04,0,.122,'#e0a98c'],[1.3,.162,.055,0,.07,'#e0a98c'],[1.372,.13,.1,0,-.004,'#e0a98c'],[1.402,.076,.078,0,-.004,'#e0a98c']],12),loft([[.86,.034,.012,.09,-.148,'#c98468'],[1.1,.044,.014,.1,-.124,'#e0a98c'],[1.33,.05,.02,.1,-.082,'#e0a98c']],6),loft([[.92,.034,.012,-.09,-.142,'#c98468'],[1.12,.044,.014,-.1,-.124,'#e0a98c'],[1.33,.05,.02,-.1,-.082,'#e0a98c']],6)],
 blouse:()=>[loft([[.95,.137,.102,0,0,'#c98f72'],[1.02,.14,.106,0,0,'#d6d6d6'],[1.1,.154,.122,0,.006],[1.17,.164,.134,0,.012],[1.22,.167,.126,0,.006],[1.28,.168,.104],[1.32,.14,.086],[1.345,.1,.07]],12)],
 // At the seaside: the plain body, its swimwear laid over it.
 swimmer:()=>[loft([[.68,.112,.086],[.72,.133,.099],[.765,.145,.106,0,-.003],[.81,.1445,.103,0,-.002],[.87,.133,.094],[.94,.121,.087],[1.01,.126,.093],[1.09,.142,.108,0,.003],[1.16,.15,.12,0,.007],[1.21,.154,.117,0,.005],[1.27,.164,.101],[1.31,.147,.087],[1.34,.108,.072],[1.37,.066,.056],[1.392,.052,.05]],22)],
 chest:()=>[loft([[.86,.137,.094],[.95,.14,.1],[1.04,.152,.108],[1.13,.169,.121,0,.004],[1.2,.178,.122,0,.004],[1.27,.178,.111],[1.315,.157,.096],[1.345,.115,.078],[1.37,.075,.063],[1.392,.058,.056]],14)],
 burqa:()=>[loft([[.44,.236,.21,0,0,lit],[.62,.215,.182,0,0,lit],[.82,.187,.15,0,0,lit],[.98,.165,.128],[1.1,.17,.134],[1.2,.18,.137],[1.29,.18,.112],[1.34,.142,.09],[1.39,.075,.07]],14)],
};
/** The cloth of a saree: round the hips, across the chest to the left shoulder, and hanging down behind. */
const drape=()=>shape('drape',()=>[loft([[.74,.178,.142,0,0,lit],[.84,.168,.13,0,0,lit],[.96,.148,.114,0,.002,FOLD,.03],[1.06,.166,.138,0,.008,'#ffffff',.08],[1.14,.182,.156,0,.012,FOLD,.13],[1.19,.188,.158,0,.01,'#c06a4e',.15]],14),
 loft([[.62,.105,.012,.06,-.2,'#b8543c'],[.66,.107,.014,.06,-.196,'#c06a4e'],[.69,.107,.014,.062,-.192,FOLD],[.95,.092,.016,.085,-.156],[1.2,.075,.02,.11,-.126,FOLD],[1.33,.064,.045,.122,-.055],[1.36,.056,.06,.12,.01,FOLD],[1.372,.03,.03,.12,.01]],8)]);
/** Swimwear: a bikini top with straps, or the upper part of a one-piece. */
const swimtop=whole=>shape('swimtop'+whole,()=>[loft(whole?[[.8,.1475,.107,0,-.002],[.84,.143,.1],[.94,.126,.091],[1.01,.131,.098],[1.09,.147,.113,0,.003],[1.16,.155,.125,0,.007],[1.215,.158,.121,0,.005,FOLD]]:[[1.095,.147,.113,0,.003,FOLD],[1.11,.149,.117,0,.004],[1.16,.155,.126,0,.007],[1.205,.157,.123,0,.006],[1.218,.157,.12,0,.005,FOLD]],14),...[-1,1].flatMap(s=>[loft([[1.2,.012,.006,s*.082,.107],[1.27,.011,.006,s*.088,.09],[1.318,.011,.02,s*.09,.055],[1.336,.011,.024,s*.088,.01]],5),loft([[1.2,.01,.006,s*.075,-.1],[1.28,.01,.006,s*.084,-.087],[1.336,.011,.03,s*.088,-.02]],5)])]);
/** A wide straw hat with a ribbon. */
export function sunHat(m,ribbon){const put=(g,c)=>{const o=new THREE.Mesh(g,tint(c));o.castShadow=true;o.position.y=NECK;m.face.add(o);o.position.y=0;return o;};put(shape('straw',()=>[loft([[1.612,.2,.21,0,-.004,'#cfa868'],[1.622,.215,.226,0,-.004,(a,k)=>k%2?'#e6cc94':'#d3b274'],[1.634,.14,.15,0,-.004,(a,k)=>k%2?'#ecd6a4':'#dcc088'],[1.645,.108,.122,0,-.004],[1.7,.099,.112,0,-.004,(a,k)=>k%2?'#ecd6a4':'#dcc088'],[1.738,.08,.09,0,-.004,'#e2c890'],[1.75,.03,.034,0,-.004,'#e2c890']],26)],NECK),'#f3e2b8');put(shape('strawband',()=>[loft([[1.642,.111,.125,0,-.004],[1.668,.108,.121,0,-.004]],24)],NECK),ribbon);return m;}
/** A real hand: palm, four fingers that curl, and a thumb. The palm faces the thigh. s: which side. */
const realHand=s=>shape('real-hand'+s,()=>[loft([[-.262,.024,.028],[-.278,.0225,.027],[-.295,.021,.032],[-.32,.02,.0385],[-.345,.0185,.041,-s*.001],[-.362,.016,.039,-s*.002],[-.37,.009,.032,-s*.003]],12),
  ...[[-.029,.052,.0082],[-.0098,.06,.0088],[.0098,.063,.009],[.0285,.056,.0087]].flatMap(([z,l,r])=>{const y=-.36,a=y-l*.46,b=y-l*.82;return [loft([[y+.006,r*1.12,r*1.12,-s*.002,z],[y-l*.2,r*1.02,r,-s*.004,z],[a,r*1.06,r*1.03,-s*.009,z],[b,r*.95,r*.94,-s*.019,z*.97],[y-l,r*.8,r*.8,-s*.027,z*.95],[y-l-.005,r*.35,r*.4,-s*.03,z*.95]].reverse(),7),loft([[y-l-.001,r*.5,r*.5,-s*.0225,z*.95,'#f4ddd0'],[y-l*.86,r*.5,r*.62,-s*.0165+s*.0045,z*.96,'#f4ddd0']],5)];}),
  loft([[-.366,.005,.006,-s*.02,.053],[-.358,.0085,.0095,-s*.018,.052],[-.34,.0095,.011,-s*.014,.049],[-.32,.0105,.013,-s*.009,.043],[-.302,.012,.016,-s*.004,.032],[-.288,.009,.014,0,.02]],8)]);
/** Smooth bare legs and forearms, and bare feet with toes. */
const swimThigh=()=>shape('swimThigh',()=>[loft([[-.445,.037,.041],[-.415,.0435,.048],[-.37,.0465,.053],[-.27,.0555,.064],[-.16,.0655,.0755],[-.1,.066,.0765],[-.06,.0625,.0735],[-.02,.053,.065],[.02,.036,.048],[.04,.012,.016]],18)]);
const swimShin=s=>shape('swimShin'+s,()=>[loft([[-.352,.0245,.0305,0,-.002],[-.29,.0275,.033,0,-.003],[-.21,.037,.0445,0,-.008],[-.13,.0445,.0525,0,-.01],[-.05,.0425,.049,0,-.004],[0,.0435,.049],[.035,.0425,.0475],[.055,.03,.034],[.062,.01,.012]],18),
 loft([[-.409,.029,.096,-s*.002,.038],[-.399,.0335,.104,-s*.002,.041],[-.386,.0335,.1,-s*.001,.038],[-.372,.031,.078,0,.024],[-.355,.0275,.049,0,.006],[-.33,.0245,.0325,0,-.002]],16),...[[-.021,.143,.0115],[-.006,.146,.0085],[.0065,.141,.0078],[.0175,.133,.0072],[.027,.123,.0066]].map(([x,z,q])=>egg(s*x,-.4,z,q,q*.9,q*1.5,'#ffe9e2',7,5))]);
const swimFore=()=>shape('swimFore',()=>[loft([[-.27,.021,.0255],[-.21,.0245,.0285],[-.11,.0325,.036],[-.04,.0355,.0395],[.01,.035,.0385],[.035,.0265,.029],[.045,.008,.01]],16)]);
/** The lower half of a bikini or a one-piece, cut like any other. */
const brief=()=>shape('brief',()=>[loft([[.677,.113,.088],[.7,.127,.0965],[.735,.1415,.1055,0,-.001],[.775,.149,.109,0,-.003],[.806,.148,.107,0,-.002],[.814,.1465,.105,0,-.002,FOLD]],22)]);
/** Swimming shorts at the hips, wide enough to take both legs. */
const trunk=()=>shape('trunk',()=>[loft([[.635,.15,.1,0,.002,FOLD],[.67,.168,.112,0,.002],[.72,.174,.117],[.77,.17,.115],[.815,.16,.108],[.838,.154,.103,0,0,FOLD]],22),loft([[.832,.157,.106,0,0,'#e8e8e8'],[.856,.15,.1,0,0,'#e8e8e8']],22)]);
/** A bare arm whose head leans into the shoulder. */
const swimArm=s=>shape('swimArm'+s,()=>[loft([[-.31,.0345,.038],[-.2,.0385,.042],[-.09,.0405,.045],[-.03,.0425,.049,-s*.003],[.004,.044,.052,-s*.011],[.028,.041,.049,-s*.024],[.046,.033,.041,-s*.044],[.058,.02,.028,-s*.066],[.064,.008,.012,-s*.084]],16)]);
const hips=()=>shape('hips',()=>[loft([[.69,.118,.09],[.75,.142,.104],[.8,.144,.102],[.86,.134,.092],[.9,.12,.08]],12)]);
// --- Heads. Hair is dark enough to stay dark on any skin. ---
const skull=()=>[loft([[1.33,.06,.058,0,-.004],[1.43,.053,.055,0,.002]],10),
 loft([[1.4,.026,.03,0,.056],[1.415,.047,.055,0,.038],[1.44,.066,.076,0,.022],[1.475,.081,.095,0,.01],[1.515,.09,.106,0,.004],[1.56,.094,.112],[1.605,.091,.111],[1.645,.074,.094],[1.67,.046,.06],[1.682,.012,.016]],14),
 // Nose, cheeks, brow.
 loft([[1.493,.012,.01,0,.108],[1.503,.02,.018,0,.114,'#f0d8cc'],[1.52,.017,.022,0,.114],[1.56,.0085,.013,0,.11]],7),
 ...[-1,1].flatMap(s=>[egg(s*.094,1.525,-.004,.013,.028,.02,'#ecd2c6',6,4),
  part(egg(s*.036,1.553,.099,.0165,.0115,.012,'#ffffff',8,4),1),part(egg(s*.036,1.553,.1085,.0085,.0095,.005,'#0c0a09',6,3),1),loft([[1.561,.019,.008,s*.036,.107,'#7a5a4c'],[1.567,.017,.006,s*.036,.105,'#c9a894']],6)])];
const brows=c=>[-1,1].map(s=>part(loft([[1.576,.021,.007,s*.037,.106,c],[1.586,.018,.007,s*.036,.104,c]],6),3));
const lips=c=>[part(loft([[1.457,.022,.01,0,.096,c],[1.465,.029,.012,0,.099,c],[1.47,.029,.01,0,.1,'#6e3a32'],[1.477,.022,.01,0,.1,c]],8),2)];
const crown=(h,top=0,wide=0)=>loft([[1.598,.099+wide,.1+wide,0,-.018,h],[1.63,.098+wide,.108+wide,0,-.008,h],[1.665+top*.4,.082+wide,.095+wide,0,-.004,h],[1.695+top*.8,.052+wide,.064+wide,0,-.002,h],[1.712+top,.016,.02,0,0,h]],14);
const nape=(h,low=1.485,fat=0)=>loft([[low,.05,.02+fat,0,-.084,h],[1.51,.088,.04+fat,0,-.076,h],[1.57,.099,.052+fat,0,-.066,h],[1.63,.095,.058+fat,0,-.052,h]],12);
const sideburns=(h,low)=>[-1,1].map(s=>loft([[low,.009,.018,s*.089,.012,h],[1.6,.014,.044,s*.089,.006,h]],6));
const moustache=(h,w=.031)=>loft([[1.479,w*.8,.01,0,.104,h],[1.487,w,.012,0,.105,h],[1.494,w*.7,.01,0,.105,h]],8);
const beard=(h,long=0)=>[loft([[1.385-long,.024,.028,0,.066,h],[1.405-long*.5,.05,.052,0,.048,h],[1.432,.071,.076,0,.03,h],[1.457,.084,.084,0,.012,h]],12),...sideburns(h,1.44)];
const HEADS={
 short:()=>[...skull(),...brows(HAIR),...lips('#a8574b'),crown(HAIR),nape(HAIR),...sideburns(HAIR,1.53)],
 swept:()=>[...skull(),...brows(HAIR),...lips('#a8574b'),crown(HAIR,.022,.004),nape(HAIR,1.485,.002),...sideburns(HAIR,1.51),loft([[1.607,.07,.026,.022,.092,HAIR],[1.635,.078,.04,.012,.078,HAIR],[1.69,.06,.05,0,.04,HAIR]],10)],
 curly:()=>[...skull(),...brows(HAIR),...lips('#a8574b'),crown(HAIR,.03,.012),nape(HAIR,1.48,.01),moustache(HAIR),...[[.07,1.67,.05],[-.07,1.67,.05],[0,1.71,.04],[.06,1.7,-.04],[-.06,1.7,-.04],[.092,1.62,-.03],[-.092,1.62,-.03],[0,1.67,-.1]].map(([x,y,z])=>egg(x,y,z,.034,.03,.034,HAIR,6,3))],
 bald:()=>[...skull(),...brows(GREY),...lips('#9a5a4c'),loft([[1.48,.066,.026,0,-.082,GREY],[1.53,.095,.05,0,-.066,GREY],[1.575,.1,.07,0,-.045,GREY],[1.6,.092,.06,0,-.048,GREY]],12),moustache(GREY,.035)],
 beard:()=>[...skull(),...brows(HAIR),...lips('#9a5a4c'),crown(HAIR,.008),nape(HAIR),...beard(HAIR),moustache(HAIR)],
 tupi:()=>[...skull(),...brows(WHITE),...lips('#9a5a4c'),nape(GREY,1.49),...beard(WHITE,.045),loft([[1.622,.097,.111,0,-.002],[1.64,.096,.11,0,-.002,'#dcdcdc'],[1.69,.09,.103,0,-.002],[1.712,.07,.082,0,-.002],[1.716,.02,.02]],14)],
 bun:()=>[loft([[1.33,.052,.05,0,-.004],[1.43,.047,.05,0,.002]],14),...womanHead('bun',!light)],
 loose:()=>[loft([[1.33,.052,.05,0,-.004],[1.43,.047,.05,0,.002]],14),...womanHead('loose',!light)],
 braid:()=>[loft([[1.33,.052,.05,0,-.004],[1.43,.047,.05,0,.002]],14),...womanHead('braid',!light)],
 girl:()=>[...skull(),...brows(HAIR),...lips('#b04a4c'),crown(HAIR,0,.003),nape(HAIR,1.46,.004),...[-1,1].flatMap(s=>[egg(s*.108,1.52,-.05,.026,.026,.026,'#c03a3a',6,3),...[0,1,2].map(k=>egg(s*(.112+k*.004),1.47-k*.062,-.045,.025-k*.003,.038,.024,HAIR,6,3))])],
 face:()=>[loft([[1.33,.052,.05,0,-.004],[1.43,.047,.05,0,.002]],14),...womanHead('face',!light)],
};
const head=kind=>shape('head-'+kind,()=>HEADS[kind](),NECK);
/** Cloth round the head: a hijab, or a full veil that leaves the eyes. */
const veil=full=>shape('veil'+(full?1:0),()=>[loft([[1.25,.185,.15,0,.004,lit],[1.33,.165,.135,0,.004,lit],[1.39,.108,.104,0,0],[1.42,.094,.09,0,-.012,FOLD]],14),
 loft([[1.4,.098,.07,0,-.04,FOLD],[1.48,.112,.088,0,-.036],[1.56,.115,.1,0,-.026],[1.61,.112,.112,0,-.012],[1.655,.096,.108,0,-.004],[1.695,.06,.07,0,-.004],[1.708,.015,.02]],14),loft([[1.592,.1,.11,0,.006,FOLD],[1.622,.099,.115,0,.002],[1.65,.09,.106,0,0]],14),
 ...(full?[loft([[1.27,.12,.03,0,.142,lit],[1.38,.1,.05,0,.1,lit],[1.46,.092,.052,0,.076],[1.52,.092,.05,0,.076],[1.527,.05,.02,0,.08]],12)]:[loft([[1.375,.085,.06,0,.048,FOLD],[1.402,.066,.05,0,.05],[1.418,.04,.03,0,.052]],12)])],NECK);
/** A gamcha wound round the head, for people who work in the sun. */
const gamcha=()=>shape('gamcha',()=>[loft([[1.6,.108,.12,0,-.002,(a,k)=>k%3?'#ffffff':'#b8b8b8'],[1.63,.118,.13,0,-.002,(a,k)=>k%3===1?'#b8b8b8':'#ffffff'],[1.665,.112,.122,0,-.002,(a,k)=>k%3?'#ffffff':'#b8b8b8'],[1.69,.07,.08,0,-.004,FOLD]],14)],NECK);
/** A winter shawl round the shoulders, with one end thrown back. */
const shawl=()=>shape('shawl',()=>[loft([[.9,.205,.165,0,.02,(a,k)=>k%3?'#d8d2c6':'#b9b2a4'],[.96,.222,.176,0,.018,(a,k)=>k%3?'#f4efe4':'#ffffff'],[1.06,.258,.184,0,.012,lit],[1.18,.278,.172,0,.006,lit],[1.27,.264,.146],[1.33,.19,.116,0,.002,FOLD],[1.392,.09,.088,0,.006]],16),loft([[.74,.075,.014,-.1,-.185,'#b9b2a4'],[.8,.078,.018,-.1,-.186],[1.1,.085,.02,-.1,-.19,FOLD],[1.3,.075,.03,-.1,-.14],[1.36,.05,.03,-.09,-.09]],8)]);
const SHAWLS=['#8a4a3a','#5a6472','#7a6a4a','#3f5f4f','#9a8a72','#6a3f5a','#b9a684','#39465a'];
/** What the weather makes people put on. */
export const wearing={shawl:false};
/** Give someone a shawl for the winter; it is only drawn in the season. */
export function cloak(m,n=0){if(m.cloak||m.tones?.long&&m.outfit!=='lungi')return m;const s=new THREE.Mesh(shawl(),tint(SHAWLS[n%8]));s.castShadow=s.receiveShadow=true;s.userData.cloak=true;s.scale.set(m.build,1,Math.max(1,m.build*1.04));m.body.add(s);m.cloak=s;return m;}
const cap=()=>shape('cap',()=>[loft([[1.615,.1,.114,0,-.002,'#d0d0d0'],[1.64,.1,.114,0,-.002],[1.69,.086,.098,0,-.004],[1.718,.05,.056,0,-.004],[1.725,.01,.01]],14),loft([[1.614,.07,.062,0,.13,'#c0c0c0'],[1.626,.068,.06,0,.126]],12)],NECK);
// --- Limbs ---
const sleeve=kind=>shape('sleeve'+kind,()=>kind==='wide'?[loft([[-.315,.066,.07,0,0,FOLD],[-.2,.063,.067],[-.06,.062,.066],[.005,.055,.06],[.03,.041,.047],[.046,.02,.024]],10)]:[loft([[-.31,.041,.045],[-.215,.044,.048],[-.205,.055,.06,0,0,FOLD],[-.13,.054,.058],[-.04,.058,.062],[.005,.053,.058],[.03,.04,.046],[.046,.02,.024]],10)]);
const bareArm=()=>shape('bareArm',()=>[loft([[-.31,.037,.041],[-.2,.042,.046],[-.09,.044,.048],[-.01,.049,.053],[.028,.036,.04],[.043,.018,.02]],10)]);
const hand=()=>[egg(0,-.315,.004,.021,.05,.037,'#ffffff',8,5),loft([[-.392,.012,.024,0,.012,'#f4ddd0'],[-.37,.016,.031,0,.01],[-.33,.018,.033,0,.006]],7),loft([[-.352,.009,.01,0,.05,'#f4ddd0'],[-.32,.012,.013,0,.046],[-.29,.012,.015,0,.03]],6)];
const forearm=()=>shape('forearm',()=>[loft([[-.285,.025,.029],[-.24,.026,.03],[-.17,.033,.036],[-.09,.039,.042],[-.02,.038,.041],[.03,.034,.038]],10),...hand()]);
const cuff=wide=>shape('cuff'+(wide?1:0),()=>[loft(wide?[[-.27,.058,.064,0,0,FOLD],[-.15,.056,.061],[0,.058,.062],[.035,.046,.05]]:[[-.275,.036,.041,0,0,'#c6c6c6'],[-.245,.036,.041],[-.12,.046,.05],[0,.048,.052],[.035,.04,.044]],10)]);
const palm=()=>shape('palm',()=>[loft([[-.3,.024,.028],[-.25,.026,.03]],7),...hand()]);
const thigh=kind=>shape('thigh'+kind,()=>kind==='skirt'?
 // One leg's half of a wrap: the two overlap into a single skirt that opens a little with each step.
 [loft([[-.45,.128,.132,0,0,lit],[-.3,.133,.142,0,0,lit],[-.12,.138,.15,0,0,lit],[.02,.13,.138],[.08,.085,.09]],14)]:kind==='check'?
 [loft([-.45,-.4,-.35,-.3,-.25,-.2,-.15,-.1,-.05].map((y,r)=>[y,.122+r*.0008,.128+r*.001,0,0,(a,k)=>r%3===0||k%4===0?'#8d8d8d':'#ffffff']).concat([[.02,.126,.13],[.08,.085,.09]]),16)]:
 [loft([[-.42,.054,.06],[-.3,.062,.07],[-.16,.069,.08],[-.05,.069,.082],[.01,.056,.07],[.05,.03,.04]],12)]);
const shoe=c=>[loft([[-.41,.041,.112,0,.046,'#171412'],[-.396,.043,.114,0,.046,'#171412'],[-.39,.042,.112,0,.046,c],[-.365,.04,.094,0,.036,c],[-.335,.036,.052,0,.004,c],[-.31,.034,.044,0,-.002,c]],12)];
const sandal=()=>[loft([[-.41,.044,.118,0,.046,'#4a3226'],[-.397,.044,.118,0,.046,'#4a3226']],12),loft([[-.396,.038,.108,0,.045],[-.375,.036,.09,0,.034],[-.35,.033,.052,0,.006],[-.32,.032,.04]],12),loft([[-.386,.041,.022,0,.075,'#4a3226'],[-.362,.034,.018,0,.07,'#4a3226']],8)];
const shin=kind=>shape('shin'+kind,()=>kind==='bare'?[loft([[-.34,.031,.038],[-.26,.034,.042],[-.14,.047,.057,0,-.008],[-.05,.046,.052,0,-.002],[.03,.046,.05]],10),...sandal()]:kind==='skirt'?
 [loft([[-.388,.132,.14,0,0,'#c06a4e'],[-.362,.131,.139,0,0,'#c06a4e'],[-.352,.13,.138,0,0,lit],[-.2,.126,.133,0,0,lit],[.0,.126,.131,0,0,lit],[.05,.1,.105]],14)]:kind==='check'?
 [loft([-.33,-.28,-.23,-.18,-.13,-.08,-.03,.02].map((y,r)=>[y,.114+r*.001,.12+r*.001,0,0,(a,k)=>r%3===0||k%4===0?'#8d8d8d':'#ffffff']).concat([[.05,.09,.095]]),16)]:
 kind==='baggy'?[loft([[-.375,.038,.044,0,0,'#cfcfcf'],[-.35,.04,.046,0,0,'#cfcfcf'],[-.34,.058,.066],[-.16,.063,.073],[0,.06,.068],[.04,.052,.058]],12),...sandal()]:
 [loft([[-.375,.045,.053,0,0,'#c4c4c4'],[-.3,.043,.052],[-.14,.052,.062,0,-.005],[0,.054,.06],[.035,.05,.054]],12),...shoe(DARK)]);
const foot=()=>shape('foot',()=>[...sandal()]);
const shortsShape=()=>shape('shorts',()=>[loft([[-.25,.085,.095,0,0,FOLD],[-.1,.09,.1],[.0,.084,.096],[.045,.05,.06]],12)]);
export const SKINS=['#b98560','#9c6b49','#c99670','#80563a','#ab7752'],PANTS=['#39465a','#4d4437','#2b2f36','#6a604e','#56616b'];
const LUNGI=['#3f6f8f','#7d4a63','#4b7a55','#8a6a3c','#5a5a86'],VEILS=['#23262e','#332c40','#3a2f2a','#1f3436'],TRIM=['#c9a24a','#7a2f45','#2f6b57','#39465a','#a34a3a'];
/** Clothes by look: 0 man, 1 woman, 2 bearded man, 3 older man. */
export const WARDROBE=[['shirt','tee','lungi','shirt','panjabi','tee','shirt'],['saree','kameez','burqa','kameez','saree','hijab'],['panjabi','shirt','lungi','panjabi'],['panjabi','lungi','panjabi']];
const LONG=new Set(['saree','lungi','burqa']);
let count=0;
/**
 * A person. look: 0 man, 1 woman, 2 bearded man, 3 older man with a cap. Hips 0.82 m, height about 1.7 m.
 * outfit: shirt, tee, vest, lungi, panjabi, uniform, saree, kameez, hijab, burqa. build: 1 is average, above is stout.
 * Limbs hang from legs and arms; knees and elbows bend within them.
 */
export function personModel(c='#b8644e',seated=false,{look,skin,pants,shorts,outfit,build,hair,wrap}={}){
 const n=count++;look??=[0,1,2,0,1,0,3,1][n%8];skin??=SKINS[(n*3+(n>>2))%5];outfit??=shorts?'tee':WARDROBE[look][(n*5+(n>>3)*3+(n>>5))%WARDROBE[look].length];build??=shorts?1:[1,.92,1.12,1,.96,1.2,1.04,.9][(n*3+(n>>3))%8];
 const bathing=outfit==='bikini'||outfit==='swimsuit'||outfit==='trunks',lady=look===1,long=LONG.has(outfit),veiled=outfit==='burqa'||outfit==='hijab',full=outfit==='burqa'&&n%2===0;if(outfit==='burqa')c=VEILS[n%4];
 pants??=outfit==='panjabi'?['#e8e4d8','#e8e4d8','#5a5148'][n%3]:outfit==='lungi'?LUNGI[(n*3+1)%5]:lady?outfit==='saree'?c:outfit==='burqa'?c:TRIM[(n*2)%5]:PANTS[(n*2+(n>>3))%5];
 hair??=lady?shorts?'braid':veiled?'face':light?'bun':['bun','loose','braid'][(n+(n>>2))%3]:look===3?'tupi':look===2?'beard':light?'short':['short','swept','curly','short','bald','swept'][(n+(n>>2))%6];
 const g=new THREE.Group(),body=new THREE.Group(),legs=[],arms=[],knees=[],elbows=[],stout=build>1.08;g.add(body);
 const add=(to,s,c,wx=1,wz=wx)=>{const m=new THREE.Mesh(s,tint(c));m.castShadow=true;m.receiveShadow=true;if(wx!==1||wz!==1)m.scale.set(wx,1,wz);to.add(m);return m;};
 const top=outfit==='saree'?'blouse':outfit==='hijab'?'kameez':outfit==='lungi'?n%3===0?'vest':'shirt':outfit==='uniform'?'shirt':bathing?outfit==='trunks'?'chest':'swimmer':outfit,deep=1+(build-1)*1.25;
 add(body,torso(top==='shirt'&&stout?'belly':top),outfit==='saree'?TRIM[(n*3)%5]:top==='vest'?'#e9e4d4':bathing?skin:c,build,top==='shirt'&&stout?1.02:deep);if(outfit==='saree')add(body,drape(),c,build,deep);
 add(body,outfit==='bikini'||outfit==='swimsuit'?brief():outfit==='trunks'?trunk():hips(),outfit==='bikini'||outfit==='swimsuit'?c:shorts||pants,build,deep);if(outfit==='bikini'||outfit==='swimsuit')add(body,swimtop(outfit==='swimsuit'),c,build,deep);if(top==='vest')add(body,neckline(),skin,build);
 const face=add(body,head(hair),skin);face.position.y=NECK;if(veiled)add(face,veil(full),outfit==='burqa'?c:['#7a2f45','#2f6b57','#39465a','#a8574b','#cfc4b4'][(n*3)%5]);if(wrap)add(face,wrap==='cap'?cap():gamcha(),wrap==='cap'?c:wrap);
 const cover=outfit==='panjabi'||outfit==='burqa'||outfit==='hijab'||outfit==='uniform'||outfit==='kameez'&&n%2||outfit==='shirt'&&n%3===0,wide=outfit==='burqa'||outfit==='panjabi',limb=1+(build-1)*.8;
 for(const s of [-1,1]){
  const leg=new THREE.Group(),knee=new THREE.Group(),arm=new THREE.Group(),elbow=new THREE.Group(),cloth=outfit==='lungi'?'check':'skirt';leg.position.set(s*.083*(1+(build-1)*.6),.82,0);knee.position.y=-.41;leg.add(knee);body.add(leg);
  if(long){for(const q of [add(leg,thigh(cloth),pants,limb),add(knee,shin(cloth),pants,limb)])q.position.x=-s*.03;add(knee,foot(),skin);}
  else{if(bathing){add(leg,swimThigh(),skin,limb);add(knee,swimShin(s),skin,Math.min(limb,1.08));}else{add(leg,thigh('plain'),shorts?skin:pants,limb);add(knee,shin(shorts?'bare':outfit==='panjabi'||lady?'baggy':'plain'),shorts?skin:pants,Math.min(limb,1.1));}if(shorts)add(leg,shortsShape(),shorts);}
  legs.push(leg);knees.push(knee);
  arm.position.set(s*((lady?.19:.21)+(build-1)*.17),1.268,0);arm.rotation.z=s*(.09+Math.max(0,build-1)*.45);elbow.position.y=-.285;arm.add(elbow);body.add(arm);
  add(arm,bathing&&lady?swimArm(s):top==='vest'||bathing?bareArm():sleeve(wide?'wide':'plain'),top==='vest'||bathing?skin:outfit==='saree'?TRIM[(n*3)%5]:c,limb);if(cover){add(elbow,cuff(wide),c,limb);add(elbow,palm(),skin);}else if(bathing){add(elbow,swimFore(),skin,Math.min(limb,1.08));add(elbow,realHand(s),skin,lady?.86:1);}else add(elbow,forearm(),skin,Math.min(limb,1.08));arms.push(arm);elbows.push(elbow);
 }
 const old=look===3||hair==='bald',m={group:g,legs,arms,knees,elbows,body,face,look,outfit,build,tones:{top:top==='vest'?'#e9e4d4':outfit==='trunks'?skin:c,low:outfit==='bikini'||outfit==='swimsuit'?skin:shorts||pants,skin,long},gait:{long,step:long?.62:old?.8:1,sway:lady?1.5:stout?1.9:.9,arm:old?.55:lady?.85:1,lean:old?.09:0}};
 if(seated)sit(m);else g.scale.setScalar((lady?.945:1)*[1,.98,1.02,.99,1.01][n%5]);return m;
}
const torso=kind=>shape('torso-'+kind,TORSO[kind]);
/** What hero.js builds with. `detailed` keeps every corner even on phones, for the one figure always in view. */
export const kit={hand:realHand,loft,egg,shape,skull,brows,lips,crown,nape,sideburns,beard,HAIR,NECK,detailed(make){const was=light;light=false;try{return make();}finally{light=was;}}};
const neckline=()=>shape('neckline',()=>[loft([[1.18,.155,.106],[1.25,.178,.11],[1.305,.18,.1],[1.34,.142,.084],[1.375,.075,.064],[1.39,.058,.056]],12)]);
/** A child: big head on a small body. */
export function childModel(c,n=0){const girl=n%3===0,m=personModel(c,false,girl?{look:1,outfit:'kameez',hair:'girl',pants:'#e8e4d8',build:.92}:{look:0,hair:n%2?'short':'swept',shorts:['#39465a','#5a4636','#2f6b57'][n%3],build:.94});m.face.scale.setScalar(1.24);m.gait.arm=1.25;return m;}
export function sit(m){m.legs.forEach((l,i)=>{l.rotation.x=-1.32;l.rotation.z=m.gait?.long?0:(i?-1:1)*-.06;});m.knees.forEach(k=>k.rotation.x=1.18);m.arms.forEach(a=>a.rotation.x=-.72);m.elbows.forEach(e=>e.rotation.x=-.35);}
/** How fast the legs turn over at a given speed, so that feet stay where they are put down. */
export const pace=(v,size=1)=>{v=Math.abs(v)/Math.sqrt(size);return v*4.4/(1+Math.max(0,v-1.35)*.36);};
/** One moment of walking (size about .45) or running (about .8). */
export function stride(m,phase,size){
 // The change from walking to running is gradual, and so is any change of stride.
 const from=m.pacing;m.pacing=size=from===undefined||Math.abs(from-size)>.6?size:from+(size-from)*.16;
 const g=m.gait,run=Math.max(0,Math.min(1,(size-.5)/.22)),mix=(a,b)=>a+(b-a)*run,z=size*(g?.step??1),sway=g?.sway??1,swing=(g?.arm??1)*size;
 for(let i=0;i<2;i++){const p=phase+i*Math.PI,s=Math.sin(p),push=Math.max(0,Math.cos(p+.4));
  m.legs[i].rotation.x=-z*(s*mix(.95,.74)+mix(.06,.26)+push*.14);m.legs[i].rotation.z=0;
  // The knee folds as the foot swings through, is almost straight when the heel lands, then gives a little.
  m.knees[i].rotation.x=z*(.1+push*Math.sqrt(push)*mix(1.35,1.9)+Math.max(0,Math.cos(p-2.1))*.2);
  m.arms[i].rotation.x=swing*(s*.78+mix(0,.1));m.elbows[i].rotation.x=-.16-size*mix(.3,1.75)-Math.max(0,-s)*swing*.45;}
 const s=Math.sin(phase),c=Math.cos(phase);
 m.body.position.y=-.7*(1-Math.cos(z*s*.95))+run*Math.abs(c)*.05;m.body.position.x=c*.014*sway;
 m.body.rotation.x=mix(.025,.17)+(g?.lean??0);m.body.rotation.y=s*size*.15;m.body.rotation.z=-c*size*.045*sway;
}
/** Come to a halt from a stride: call every frame while standing. */
export function halt(m,dt=1/60){if(!(m.pacing>.02)){stand(m);m.pacing=0;return;}const k=Math.exp(-9*dt);m.pacing*=k;for(const p of [...m.legs,...m.knees,...m.arms])p.rotation.x*=k;m.elbows.forEach(e=>e.rotation.x+=(-.14-e.rotation.x)*(1-k));m.body.position.multiplyScalar(k);const b=m.body.rotation;b.set((m.gait?.lean??0)+(b.x-(m.gait?.lean??0))*k,b.y*k,b.z*k);}
export function stand(m){for(const p of [...m.legs,...m.knees,...m.arms])p.rotation.x=0;for(const l of m.legs)l.rotation.z=0;m.elbows.forEach(e=>e.rotation.x=-.14);m.body.position.set(0,0,0);m.body.rotation.set(m.gait?.lean??0,0,0);}
/** Limbs flung about while tumbling; k runs from 0 to 1. */
export function sprawl(m,k,side=1){m.legs.forEach((l,i)=>l.rotation.x=(i?-.75:.35)*k);m.knees.forEach((l,i)=>l.rotation.x=(i?1.1:.3)*k);m.arms.forEach((a,i)=>a.rotation.x=(i?-1.9:.8)*k);m.elbows.forEach((a,i)=>a.rotation.x=(i?-.5:-1.1)*k);m.body.rotation.y=side*.3*k;}
