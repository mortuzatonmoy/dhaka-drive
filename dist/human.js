// People: rounded bodies in the clothes Dhaka wears, many heads of hair, different builds, and limbs that bend.
// Shapes are shared and colours are per person, so a crowd of one outfit is drawn in a few calls.
import * as THREE from './vendor/three.module.js';
import {textured} from './pbr.js?v=dhaka-26';
import {womanHead,manHead} from './face.js?v=dhaka-26';
const color=new THREE.Color(),tints=new Map(),shapes=new Map();
let light=false;
/** Fewer corners and fewer different heads, for phones. Call before anyone is made. */
export const simplify=on=>{light=on;};
/** A material whose colour tints the shades already painted on a shape. */
export function tint(c){if(!tints.has(c))tints.set(c,SKINS.includes(c)||c==='#b07a54'?textured(new THREE.MeshStandardMaterial({color:c,roughness:.52,vertexColors:true}),'skin',150,.00035):textured(new THREE.MeshStandardMaterial({color:c,roughness:.86,vertexColors:true}),'cloth',26,.006));return tints.get(c);}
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
const NECK=1.38,shape=(key,make,drop=0,flex=null)=>{if(!shapes.has(key)){const g=join(key,make(),drop);if(flex)limb(g,flex);shapes.set(key,g);}return shapes.get(key);};
/** How a limb gives at its joint. to: the joint at the far end (this is the upper half); from: at this end (the lower half); lean: the head of an arm tucks in under the shoulder. */
function limb(g,{to,from,lean=0}){const p=g.attributes.position,end=to??from;
 // No lid at the joint: the two halves are one skin there, and must catch the light as one.
 if(end!==undefined){const old=g.index.array,kept=[];for(let i=0;i<old.length;i+=3)if(![0,1,2].every(k=>Math.abs(p.getY(old[i+k])-end)<1e-5))kept.push(old[i],old[i+1],old[i+2]);g.setIndex(kept);g.computeVertexNormals();}
 const f=new Float32Array(p.count*3),near=d=>{const t=Math.max(0,1-Math.abs(d)/.075);return .5*t*t*(3-2*t);};for(let i=0;i<p.count;i++){const y=p.getY(i),a=to!==undefined?near(Math.max(0,y-to)):0,b=from!==undefined?near(Math.max(0,from-y)):0,upper=a>=b;f[i*3]=upper?a:-b;f[i*3+1]=lean&&y>-.05?-lean*Math.min(1,(y+.05)/.11)**1.7:0;f[i*3+2]=upper?to??0:from;}g.setAttribute('flex',new THREE.BufferAttribute(f,3));g.userData.flex=true;}
/** Rings with a few more close to a joint, so that it can bend there. */
const supple=(rings,joint)=>{const at=y=>{for(let k=1;k<rings.length;k++){const a=rings[k-1],b=rings[k];if(y>=a[0]&&y<=b[0]){const t=(y-a[0])/((b[0]-a[0])||1),m=(i,d=0)=>(a[i]??d)+((b[i]??d)-(a[i]??d))*t;return [y,m(1),m(2),m(3),m(4),t<.5?a[5]:b[5],m(6)];}}return null;},extra=[-.06,-.042,-.026,-.012,0,.012,.026,.042,.06].map(d=>joint+d).filter(y=>!rings.some(q=>Math.abs(q[0]-y)<.006)).map(at).filter(Boolean);return [...rings,...extra].sort((a,b)=>a[0]-b[0]);};
const ELBOW=-.285,KNEE=-.41;
const HAIR='#17110e',GREY='#8b857c',WHITE='#c9c5bc',DARK='#2a2320',FOLD='#d2d2d2',lit=(a,k)=>k%2?'#ffffff':FOLD;
// --- Upper bodies. The first ring is the hem. ---
const SHOULDER=[[1.16,.178,.124],[1.23,.184,.122],[1.28,.18,.112],[1.315,.157,.098],[1.342,.118,.08],[1.366,.08,.067],[1.392,.06,.059]];
/** A man's bare chest: collarbones, breast, ribs, belly and spine in one skin, broad enough above to take the shoulders in. */
function ribs(){
 const K=[[.84,.139,.093,0],[.9,.137,.096,0],[.97,.141,.1,.002],[1.05,.153,.107,.003],[1.13,.169,.115,.004],[1.2,.181,.116,.003],[1.26,.19,.109,0],[1.3,.187,.1,-.002],[1.33,.165,.089,-.004],[1.355,.115,.076,-.004],[1.375,.076,.064,-.004],[1.395,.058,.056,-.003]],rows=light?14:40,cols=light?18:60,pos=[],col=[],index=[],E=(d,w)=>Math.exp(-d*d/(w*w));
 for(let r=0;r<=rows;r++){const y=K[0][0]+(K.at(-1)[0]-K[0][0])*r/rows;let k=1;while(k<K.length-1&&y>K[k][0])k++;const a=K[k-1],b=K[k],t=(y-a[0])/(b[0]-a[0]),q=t*t*(3-2*t)*.5+t*.5,m=i=>a[i]+(b[i]-a[i])*q;
  for(let c=0;c<=cols;c++){const u=c/cols*Math.PI*2-Math.PI,x=Math.sin(u)*m(1),f=Math.cos(u),front=Math.max(0,f)**.6,back=Math.max(0,-f)**.6,ax=Math.abs(x),under=y>1.165?1:E(y-1.165,.018);
   let o=front*(.0145*E(ax-.075,.055)*E(y-1.215,.055)*under-.004*E(x,.013)*E(y-1.17,.12)-.0045*E(y-1.153,.012)*E(ax-.08,.05)+.0055*E(y-1.327-ax*.05,.0095)*E(ax-.075,.06)-.0045*E(y-1.306,.014)*E(ax-.09,.045)-.0022*E(x,.008)*E(y-1.02,.12)+.0028*E(ax-.034,.022)*(E(y-1.1,.022)+E(y-1.045,.022)+E(y-.99,.024))-.007*E(x,.009)*E(y-.945,.009))+back*(-.006*E(x,.016)*E(y-1.1,.22)+.008*E(ax-.085,.045)*E(y-1.25,.05)+.004*E(ax-.035,.022)*E(y-1.0,.1));
   const nip=front*E(Math.hypot(ax-.088,(y-1.19)*1.05),.0095);o+=nip*.0018;pos.push(x+Math.sin(u)*o,y,m(3)+f*m(2)+f*o);const sh=1-.13*front*E(y-1.152,.014)*E(ax-.08,.05)-.07*back*E(x,.014)-.3*front*E(x,.007)*E(y-.945,.008)-.05*E(y-1.306,.012)*front*E(ax-.09,.045);col.push(sh*(1-.42*nip),sh*(1-.55*nip),sh*(1-.55*nip));}}
 const n=cols+1;for(let r=1;r<=rows;r++)for(let c=0;c<cols;c++){const a=(r-1)*n+c;index.push(a,a+1,a+n,a+1,a+n+1,a+n);}return {pos,col,index};
}
/** Buttons down the front and a pocket, following the cloth beneath: `rings` is the trunk they are sewn on. */
function sewn(rings,from,to,pocket=true){
 const at=(y,x=0)=>{let k=1;while(k<rings.length-1&&y>rings[k][0])k++;const a=rings[k-1],b=rings[k],t=(y-a[0])/((b[0]-a[0])||1),m=(i)=>(a[i]||0)+((b[i]||0)-(a[i]||0))*t;return m(4)+m(2)*Math.sqrt(Math.max(0,1-(x/m(1))**2));},strip=(x,w,y0,y1,c,n)=>loft(Array.from({length:n+1},(_,i)=>{const y=y0+(y1-y0)*i/n;return [y,w,.0032,x,at(y,x)+.0004,c];}),8),out=[strip(0,.0125,from,to,'#dedede',9)];
 for(let i=0;i<6;i++){const y=from+(to-from)*(i+.45)/6;out.push(egg(0,y,at(y)+.0042,.0042,.0042,.0016,'#f7f3e6',6,3));}
 if(pocket)out.push(strip(.085,.031,1.135,1.2,'#ececec',3),strip(.085,.0325,1.2,1.21,'#c9c9c9',1));return out;
}
const PANJABI=[[.44,.198,.19,0,.004,lit],[.6,.19,.17,0,.002,lit],[.76,.175,.138],[.92,.16,.115],[1.02,.158,.113],[1.1,.168,.119],...SHOULDER],SHIRT=[[.745,.173,.128,0,0,FOLD],[.8,.168,.122],[.9,.156,.11],[1,.153,.108],[1.09,.166,.117],...SHOULDER],BELLY=[[.755,.172,.13,0,.01,FOLD],[.82,.186,.158,0,.026],[.91,.194,.18,0,.044],[1,.192,.18,0,.044],[1.09,.187,.156,0,.026],[1.17,.189,.136,0,.01],...SHOULDER.slice(1)];
const TORSO={
 shirt:()=>[loft(SHIRT,18),
  loft([[1.352,.083,.083,0,.004,'#d4d4d4'],[1.398,.071,.072,0,.006,'#efefef']],10),...sewn(SHIRT,.75,1.345)],
 belly:()=>[loft(BELLY,18),
  loft([[1.352,.085,.085,0,.004,'#d4d4d4'],[1.41,.072,.074,0,.006,'#efefef']],10),...sewn(BELLY,.76,1.345,false)],
 tee:()=>[loft([[.75,.171,.126,0,0,FOLD],[.82,.164,.118],[.95,.15,.106],[1.02,.156,.11,0,0,'#d8d8d8'],[1.05,.16,.112,0,0,'#6f6f6f'],[1.11,.169,.118,0,0,'#6f6f6f'],[1.13,.172,.119],...SHOULDER],14),loft([[1.355,.077,.075,0,.002,'#b5b5b5'],[1.382,.07,.069,0,.004,'#b5b5b5']],10)],
 vest:()=>[loft([[.765,.16,.114,0,0,FOLD],[.9,.15,.104],[1,.151,.107],[1.09,.163,.116],[1.17,.172,.12],[1.24,.16,.112],[1.3,.128,.088],[1.33,.1,.074]],14)],
 // A panjabi falls straight to the knee, with a band collar and a short placket.
 panjabi:()=>[loft(PANJABI,18),loft([[1.355,.076,.075,0,.003,'#dcdcdc'],[1.412,.066,.067,0,.005,'#dcdcdc']],10),...sewn(PANJABI,1.03,1.345,false)],
 kameez:()=>[loft([[.47,.222,.186,0,0,'#c98d6a'],[.5,.218,.182,0,0,lit],[.66,.194,.158,0,0,lit],[.82,.17,.13],[.96,.138,.104],[1.05,.146,.112],[1.14,.16,.133,0,.012],[1.2,.166,.132,0,.01],[1.27,.17,.11],[1.32,.148,.09],[1.362,.09,.066],[1.385,.056,.054]],14),
  // The orna: over both shoulders, low in front, two ends behind.
  loft([[1.13,.1,.03,0,.142,'#c98468'],[1.21,.142,.04,0,.122,'#e0a98c'],[1.3,.162,.055,0,.07,'#e0a98c'],[1.372,.13,.1,0,-.004,'#e0a98c'],[1.402,.076,.078,0,-.004,'#e0a98c']],12),loft([[.86,.034,.012,.09,-.148,'#c98468'],[1.1,.044,.014,.1,-.124,'#e0a98c'],[1.33,.05,.02,.1,-.082,'#e0a98c']],6),loft([[.92,.034,.012,-.09,-.142,'#c98468'],[1.12,.044,.014,-.1,-.124,'#e0a98c'],[1.33,.05,.02,-.1,-.082,'#e0a98c']],6)],
 blouse:()=>[loft([[.95,.137,.102,0,0,'#c98f72'],[1.02,.14,.106,0,0,'#d6d6d6'],[1.1,.154,.122,0,.006],[1.17,.164,.134,0,.012],[1.22,.167,.126,0,.006],[1.28,.168,.104],[1.32,.14,.086],[1.345,.1,.07]],12)],
 // At the seaside: the plain body, its swimwear laid over it.
 swimmer:()=>[loft([[.68,.112,.086],[.72,.133,.099],[.765,.145,.106,0,-.003],[.81,.1445,.103,0,-.002],[.87,.133,.094],[.94,.121,.087],[1.01,.126,.093],[1.09,.142,.108,0,.003],[1.16,.15,.12,0,.007],[1.21,.154,.117,0,.005],[1.27,.164,.101],[1.31,.147,.087],[1.34,.108,.072],[1.37,.066,.056],[1.392,.052,.05]],22)],
 chest:()=>[ribs()],
 burqa:()=>[loft([[.44,.236,.21,0,0,lit],[.62,.215,.182,0,0,lit],[.82,.187,.15,0,0,lit],[.98,.165,.128],[1.1,.17,.134],[1.2,.18,.137],[1.29,.18,.112],[1.34,.142,.09],[1.39,.075,.07]],14)],
};
/** The cloth of a saree: round the hips, across the chest to the left shoulder, and hanging down behind. */
const drape=()=>shape('drape',()=>[loft([[.74,.178,.142,0,0,lit],[.84,.168,.13,0,0,lit],[.96,.148,.114,0,.002,FOLD,.03],[1.06,.166,.138,0,.008,'#ffffff',.08],[1.14,.182,.156,0,.012,FOLD,.13],[1.19,.188,.158,0,.01,'#c06a4e',.15]],14),
 loft([[.62,.105,.012,.06,-.2,'#b8543c'],[.66,.107,.014,.06,-.196,'#c06a4e'],[.69,.107,.014,.062,-.192,FOLD],[.95,.092,.016,.085,-.156],[1.2,.075,.02,.11,-.126,FOLD],[1.33,.064,.045,.122,-.055],[1.36,.056,.06,.12,.01,FOLD],[1.372,.03,.03,.12,.01]],8)]);
/** Swimwear: a bikini top with straps, or the upper part of a one-piece. */
const swimtop=whole=>shape('swimtop'+whole,()=>[loft(whole?[[.8,.1475,.107,0,-.002],[.84,.143,.1],[.94,.126,.091],[1.01,.131,.098],[1.09,.147,.113,0,.003],[1.16,.155,.125,0,.007],[1.215,.158,.121,0,.005,FOLD]]:[[1.095,.147,.113,0,.003,FOLD],[1.11,.149,.117,0,.004],[1.16,.155,.126,0,.007],[1.205,.157,.123,0,.006],[1.218,.157,.12,0,.005,FOLD]],14),...[-1,1].flatMap(s=>[loft([[1.2,.012,.006,s*.082,.107],[1.27,.011,.006,s*.088,.09],[1.318,.011,.02,s*.09,.055],[1.336,.011,.024,s*.088,.01]],5),loft([[1.2,.01,.006,s*.075,-.1],[1.28,.01,.006,s*.084,-.087],[1.336,.011,.03,s*.088,-.02]],5)])]);
/** A wide straw hat with a ribbon. */
export function sunHat(m,ribbon){const put=(g,c)=>{const o=new THREE.Mesh(g,tint(c));o.castShadow=true;o.position.y=NECK;m.face.add(o);o.position.y=0;return o;};put(shape('straw',()=>[loft([[1.612,.2,.21,0,-.004,'#cfa868'],[1.622,.215,.226,0,-.004,(a,k)=>k%2?'#e6cc94':'#d3b274'],[1.634,.14,.15,0,-.004,(a,k)=>k%2?'#ecd6a4':'#dcc088'],[1.645,.108,.122,0,-.004],[1.7,.099,.112,0,-.004,(a,k)=>k%2?'#ecd6a4':'#dcc088'],[1.738,.08,.09,0,-.004,'#e2c890'],[1.75,.03,.034,0,-.004,'#e2c890']],26)],NECK),'#f3e2b8');put(shape('strawband',()=>[loft([[1.642,.111,.125,0,-.004],[1.668,.108,.121,0,-.004]],24)],NECK),ribbon);return m;}
/** A man's bare forearm, without the hand. */
const barefore=()=>shape('barefore',()=>[loft(supple([[-.27,.0225,.027],[-.21,.027,.031],[-.12,.035,.0385],[-.05,.0385,.0425],[0,.0375,.0415]],0),14)],0,{from:0});
/** Tell a limb which joint bends it. side is -1 or 1. On its own (not in a batch) it asks for the bend just before it is drawn. */
export function flexible(m,o,side){if(!m.geometry.userData.flex)return m;m.userData.joint={o,side};m.onBeforeRender=function(_r,_s,_c,_g,mat){if(!mat.userData.flex)return;if(!m.userData.own){const c=mat.clone();c.onBeforeCompile=mat.onBeforeCompile;c.customProgramCacheKey=mat.customProgramCacheKey;c.userData={flex:{value:new THREE.Vector2()}};m.material=c;m.userData.own=true;mat=c;}mat.userData.flex.value.set(o.rotation.x,side);};return m;}
/** A real hand: palm, four fingers that curl, and a thumb. The palm faces the thigh. s: which side. */
const realHand=s=>shape('real-hand'+s,()=>[loft([[-.262,.024,.028],[-.278,.0225,.027],[-.295,.021,.032],[-.32,.02,.0385],[-.345,.0185,.041,-s*.001],[-.362,.016,.039,-s*.002],[-.37,.009,.032,-s*.003]],12),
  ...[[-.029,.052,.0082],[-.0098,.06,.0088],[.0098,.063,.009],[.0285,.056,.0087]].flatMap(([z,l,r])=>{const y=-.36,a=y-l*.46,b=y-l*.82;return [loft([[y+.006,r*1.12,r*1.12,-s*.002,z],[y-l*.2,r*1.02,r,-s*.004,z],[a,r*1.06,r*1.03,-s*.009,z],[b,r*.95,r*.94,-s*.019,z*.97],[y-l,r*.8,r*.8,-s*.027,z*.95],[y-l-.005,r*.35,r*.4,-s*.03,z*.95]].reverse(),7),loft([[y-l-.001,r*.5,r*.5,-s*.0225,z*.95,'#f4ddd0'],[y-l*.86,r*.5,r*.62,-s*.0165+s*.0045,z*.96,'#f4ddd0']],5)];}),
  loft([[-.366,.005,.006,-s*.02,.053],[-.358,.0085,.0095,-s*.018,.052],[-.34,.0095,.011,-s*.014,.049],[-.32,.0105,.013,-s*.009,.043],[-.302,.012,.016,-s*.004,.032],[-.288,.009,.014,0,.02]],8)]);
/** Smooth bare legs and forearms, and bare feet with toes. */
const swimThigh=()=>shape('swimThigh',()=>[loft(supple([[KNEE,.0435,.0485],[-.37,.0465,.053],[-.27,.0555,.064],[-.16,.0655,.0755],[-.1,.066,.0765],[-.06,.0625,.0735],[-.02,.053,.065],[.02,.036,.048],[.04,.012,.016]],KNEE),18)],0,{to:KNEE});
const swimShin=s=>shape('swimShin'+s,()=>[loft(supple([[-.352,.0245,.0305,0,-.002],[-.29,.0275,.033,0,-.003],[-.21,.037,.0445,0,-.008],[-.13,.0445,.0525,0,-.009],[-.05,.0425,.0485,0,-.003],[0,.0435,.0485]],0),18),
 loft([[-.409,.029,.096,-s*.002,.038],[-.399,.0335,.104,-s*.002,.041],[-.386,.0335,.1,-s*.001,.038],[-.372,.031,.078,0,.024],[-.355,.0275,.049,0,.006],[-.33,.0245,.0325,0,-.002]],16),...[[-.021,.143,.0115],[-.006,.146,.0085],[.0065,.141,.0078],[.0175,.133,.0072],[.027,.123,.0066]].map(([x,z,q])=>egg(s*x,-.4,z,q,q*.9,q*1.5,'#ffe9e2',7,5))],0,{from:0});
const swimFore=()=>shape('swimFore',()=>[loft(supple([[-.27,.021,.0255],[-.21,.0245,.0285],[-.11,.0325,.036],[-.04,.0355,.0395],[0,.0345,.0385]],0),16)],0,{from:0});
/** The lower half of a bikini or a one-piece, cut like any other. */
const brief=()=>shape('brief',()=>[loft([[.677,.113,.088],[.7,.127,.0965],[.735,.1415,.1055,0,-.001],[.775,.149,.109,0,-.003],[.806,.148,.107,0,-.002],[.814,.1465,.105,0,-.002,FOLD]],22)]);
/** Swimming shorts at the hips, wide enough to take both legs. */
const trunk=()=>shape('trunk',()=>[loft([[.635,.1,.07,0,.002,FOLD],[.67,.132,.092,0,.002],[.72,.163,.108],[.77,.17,.115],[.815,.16,.108],[.838,.154,.103,0,0,FOLD]],22),loft([[.832,.157,.106,0,0,'#e8e8e8'],[.856,.15,.1,0,0,'#e8e8e8']],22)]);
/** A bare arm whose head leans into the shoulder. */
const swimArm=()=>shape('swimArm',()=>[loft(supple([[ELBOW,.0345,.0385],[-.2,.0385,.042],[-.1,.0405,.045],[-.04,.0435,.05],[-.005,.0445,.0535],[.02,.041,.05],[.043,.031,.04],[.057,.012,.018]],ELBOW),16)],0,{to:ELBOW,lean:.075});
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
 boyshort:()=>[...skull(),...brows(HAIR),...lips('#a8574b'),crown(HAIR),nape(HAIR),...sideburns(HAIR,1.53)],
 boyswept:()=>[...skull(),...brows(HAIR),...lips('#a8574b'),crown(HAIR,.022,.004),nape(HAIR,1.485,.002),...sideburns(HAIR,1.51),loft([[1.607,.07,.026,.022,.092,HAIR],[1.635,.078,.04,.012,.078,HAIR],[1.69,.06,.05,0,.04,HAIR]],10)],
 girl:()=>[...skull(),...brows(HAIR),...lips('#b04a4c'),crown(HAIR,0,.003),nape(HAIR,1.46,.004),...[-1,1].flatMap(s=>[egg(s*.108,1.52,-.05,.026,.026,.026,'#c03a3a',6,3),...[0,1,2].map(k=>egg(s*(.112+k*.004),1.47-k*.062,-.045,.025-k*.003,.038,.024,HAIR,6,3))])],
};
/** The neck widens into the shoulders, so that no edge shows on bare skin. */
const NAPE={w:[[1.29,.082,.058,0,-.004],[1.32,.069,.054,0,-.004],[1.35,.0575,.0505,0,-.003],[1.385,.0495,.049,0,-.001],[1.43,.0465,.0495,0,.001]],m:[[1.29,.094,.066,0,-.006],[1.32,.08,.063,0,-.006],[1.35,.0675,.0595,0,-.005],[1.385,.0595,.0575,0,-.002],[1.43,.0565,.0575,0,.001]]};
const WOMEN=new Set(['bun','loose','braid','face']);
const head=(kind,n=0)=>shape('head-'+kind+(HEADS[kind]?'':n),()=>HEADS[kind]?HEADS[kind]():[loft(NAPE[WOMEN.has(kind)?'w':'m'],16),...(WOMEN.has(kind)?womanHead(kind,!light,n):manHead(kind,!light,n,{tache:n%2===1}))],NECK);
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
const sleeve=kind=>shape('sleeve'+kind,()=>kind==='wide'?[loft(supple([[ELBOW,.06,.064],[-.2,.061,.066],[-.06,.061,.066],[-.01,.059,.066],[.02,.052,.06],[.045,.038,.047],[.06,.016,.022]],ELBOW),12)]:kind==='short'?
 [loft([[-.212,.049,.053,0,0,'#a9a9a9'],[-.206,.056,.061,0,0,FOLD],[-.13,.055,.0595],[-.05,.057,.062],[-.01,.056,.063],[.02,.05,.058],[.045,.037,.046],[.06,.015,.021]],12)]:[loft(supple([[ELBOW,.0455,.0495],[-.22,.048,.052],[-.13,.053,.057],[-.05,.057,.062],[-.01,.056,.063],[.02,.05,.058],[.045,.037,.046],[.06,.015,.021]],ELBOW),12)],0,{to:kind==='short'?undefined:ELBOW,lean:.07});
const bareArm=()=>shape('bareArm',()=>[loft(supple([[ELBOW,.0375,.0415],[-.2,.041,.045],[-.1,.044,.049],[-.05,.0465,.052],[-.01,.048,.056],[.02,.044,.053],[.045,.033,.042],[.06,.013,.019]],ELBOW),14)],0,{to:ELBOW,lean:.075});
const hand=()=>[egg(0,-.315,.004,.021,.05,.037,'#ffffff',8,5),loft([[-.392,.012,.024,0,.012,'#f4ddd0'],[-.37,.016,.031,0,.01],[-.33,.018,.033,0,.006]],7),loft([[-.352,.009,.01,0,.05,'#f4ddd0'],[-.32,.012,.013,0,.046],[-.29,.012,.015,0,.03]],6)];
const forearm=()=>shape('forearm',()=>[loft(supple([[-.285,.0225,.0265],[-.24,.0245,.0285],[-.17,.031,.035],[-.09,.0375,.041],[-.03,.038,.042],[0,.0375,.0415]],0),14),...hand()],0,{from:0});
const cuff=wide=>shape('cuff'+(wide?1:0),()=>[loft(wide?supple([[-.27,.06,.066,0,0,FOLD],[-.15,.058,.063],[0,.06,.064]],0):supple([[-.275,.036,.041,0,0,'#c6c6c6'],[-.245,.036,.041],[-.12,.0435,.0475],[0,.0455,.0495]],0),12)],0,{from:0});
const palm=()=>shape('palm',()=>[loft([[-.3,.024,.028],[-.25,.026,.03]],7),...hand()]);
const thigh=kind=>shape('thigh'+kind,()=>kind==='skirt'?
 // One leg's half of a wrap: the two overlap into a single skirt that opens a little with each step.
 [loft([[-.45,.128,.132,0,0,lit],[-.3,.133,.142,0,0,lit],[-.12,.138,.15,0,0,lit],[.02,.13,.138],[.08,.085,.09]],14)]:kind==='check'?
 [loft([-.45,-.4,-.35,-.3,-.25,-.2,-.15,-.1,-.05].map((y,r)=>[y,.122+r*.0008,.128+r*.001,0,0,(a,k)=>r%3===0||k%4===0?'#8d8d8d':'#ffffff']).concat([[.02,.126,.13],[.08,.085,.09]]),16)]:
 [loft(supple([[KNEE,.055,.062],[-.3,.0615,.07],[-.16,.069,.08],[-.05,.069,.082],[.01,.056,.07],[.05,.03,.04]],KNEE),14)],0,kind==='skirt'||kind==='check'?null:{to:KNEE});
const shoe=c=>[loft([[-.41,.041,.112,0,.046,'#171412'],[-.396,.043,.114,0,.046,'#171412'],[-.39,.042,.112,0,.046,c],[-.365,.04,.094,0,.036,c],[-.335,.036,.052,0,.004,c],[-.31,.034,.044,0,-.002,c]],12)];
const sandal=()=>[loft([[-.41,.044,.118,0,.046,'#4a3226'],[-.397,.044,.118,0,.046,'#4a3226']],12),loft([[-.396,.038,.108,0,.045],[-.375,.036,.09,0,.034],[-.35,.033,.052,0,.006],[-.32,.032,.04]],12),loft([[-.386,.041,.022,0,.075,'#4a3226'],[-.362,.034,.018,0,.07,'#4a3226']],8)];
const shin=kind=>shape('shin'+kind,()=>kind==='bare'?[loft([[-.34,.031,.038],[-.26,.034,.042],[-.14,.047,.057,0,-.008],[-.05,.046,.052,0,-.002],[.03,.046,.05]],10),...sandal()]:kind==='skirt'?
 [loft([[-.388,.132,.14,0,0,'#c06a4e'],[-.362,.131,.139,0,0,'#c06a4e'],[-.352,.13,.138,0,0,lit],[-.2,.126,.133,0,0,lit],[.0,.126,.131,0,0,lit],[.05,.1,.105]],14)]:kind==='check'?
 [loft([-.33,-.28,-.23,-.18,-.13,-.08,-.03,.02].map((y,r)=>[y,.114+r*.001,.12+r*.001,0,0,(a,k)=>r%3===0||k%4===0?'#8d8d8d':'#ffffff']).concat([[.05,.09,.095]]),16)]:
 kind==='baggy'?[loft(supple([[-.375,.038,.044,0,0,'#cfcfcf'],[-.35,.04,.046,0,0,'#cfcfcf'],[-.34,.056,.064],[-.16,.0605,.07],[0,.055,.062]],0),14),...sandal()]:
 [loft(supple([[-.375,.045,.053,0,0,'#c4c4c4'],[-.3,.0435,.052],[-.14,.0525,.062,0,-.005],[0,.055,.062]],0),14),...shoe(DARK)],0,kind==='skirt'||kind==='check'?null:{from:0});
const foot=()=>shape('foot',()=>[...sandal()]);
const shortsShape=()=>shape('shorts',()=>[loft([[-.25,.085,.095,0,0,FOLD],[-.1,.09,.1],[.0,.084,.096],[.045,.05,.06]],12)]);
export const SKINS=['#b98560','#9c6b49','#c99670','#80563a','#ab7752','#d2a27c','#8e6040','#a8714d'],PANTS=['#39465a','#4d4437','#2b2f36','#6a604e','#56616b'];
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
 const n=count++;look??=[0,1,2,0,1,0,3,1][n%8];skin??=SKINS[(n*3+(n>>2))%SKINS.length];outfit??=shorts?'tee':WARDROBE[look][(n*5+(n>>3)*3+(n>>5))%WARDROBE[look].length];build??=shorts?1:[1,.9,1.12,1.02,.95,1.22,1.06,.88,1.16][(n*3+(n>>3))%9];
 const bathing=outfit==='bikini'||outfit==='swimsuit'||outfit==='trunks',lady=look===1,long=LONG.has(outfit),veiled=outfit==='burqa'||outfit==='hijab',full=outfit==='burqa'&&n%2===0;if(outfit==='burqa')c=VEILS[n%4];
 pants??=outfit==='panjabi'?['#e8e4d8','#e8e4d8','#5a5148'][n%3]:outfit==='lungi'?LUNGI[(n*3+1)%5]:lady?outfit==='saree'?c:outfit==='burqa'?c:TRIM[(n*2)%5]:PANTS[(n*2+(n>>3))%5];
 hair??=lady?shorts?'braid':veiled?'face':light?'bun':['bun','loose','braid'][(n+(n>>2))%3]:look===3?'tupi':look===2?'beard':light?'short':['short','swept','curly','short','bald','swept'][(n+(n>>2))%6];
 const g=new THREE.Group(),body=new THREE.Group(),legs=[],arms=[],knees=[],elbows=[],stout=build>1.08;g.add(body);
 const add=(to,s,c,wx=1,wz=wx)=>{const m=new THREE.Mesh(s,tint(c));m.castShadow=true;m.receiveShadow=true;if(wx!==1||wz!==1)m.scale.set(wx,1,wz);to.add(m);return m;},joint=(m,o,side)=>flexible(m,o,side);
 const top=outfit==='saree'?'blouse':outfit==='hijab'?'kameez':outfit==='lungi'?n%3===0?'vest':'shirt':outfit==='uniform'?'shirt':bathing?outfit==='trunks'?'chest':'swimmer':outfit,deep=1+(build-1)*1.25;
 add(body,torso(top==='shirt'&&stout?'belly':top),outfit==='saree'?TRIM[(n*3)%5]:top==='vest'?'#e9e4d4':bathing?skin:c,build,top==='shirt'&&stout?1.02:deep);if(outfit==='saree')add(body,drape(),c,build,deep);
 add(body,outfit==='bikini'||outfit==='swimsuit'?brief():outfit==='trunks'?trunk():hips(),outfit==='bikini'||outfit==='swimsuit'?c:shorts||pants,build,deep);if(outfit==='bikini'||outfit==='swimsuit')add(body,swimtop(outfit==='swimsuit'),c,build,deep);if(top==='vest')add(body,neckline(),skin,build);
 const face=add(body,head(hair,light?0:(n*7+(n>>2))%3),skin);face.position.y=NECK;{const u=((n*37)%11)/10-.5,v=((n*53)%7)/6-.5;face.scale.set(1+u*.055,1+v*.05,1+u*.03);}if(veiled)add(face,veil(full),outfit==='burqa'?c:['#7a2f45','#2f6b57','#39465a','#a8574b','#cfc4b4'][(n*3)%5]);if(wrap)add(face,wrap==='cap'?cap():gamcha(),wrap==='cap'?c:wrap);
 const cover=outfit==='panjabi'||outfit==='burqa'||outfit==='hijab'||outfit==='uniform'||outfit==='kameez'&&n%2||outfit==='shirt'&&n%3===0,wide=outfit==='burqa'||outfit==='panjabi',limb=1+(build-1)*.8;
 for(const s of [-1,1]){
  const leg=new THREE.Group(),knee=new THREE.Group(),arm=new THREE.Group(),elbow=new THREE.Group(),cloth=outfit==='lungi'?'check':'skirt';leg.position.set(s*.083*(1+(build-1)*.6),.82,0);knee.position.y=-.41;leg.add(knee);body.add(leg);
  if(long){for(const q of [add(leg,thigh(cloth),pants,limb),add(knee,shin(cloth),pants,limb)])q.position.x=-s*.03;add(knee,foot(),skin);}
  else{const bare=bathing||shorts;joint(add(leg,bare?swimThigh():thigh('plain'),bare?skin:pants,limb),knee,s);joint(add(knee,bare?swimShin(s):shin(outfit==='panjabi'||lady?'baggy':'plain'),bare?skin:pants,limb),knee,s);if(shorts)add(leg,shortsShape(),shorts);}
  legs.push(leg);knees.push(knee);
  arm.position.set(s*((lady?.19:.21)+(build-1)*.17),1.268,0);arm.rotation.z=s*(.09+Math.max(0,build-1)*.45);elbow.position.y=-.285;arm.add(elbow);body.add(arm);
  const slim=bathing&&lady,naked=top==='vest'||bathing;if(!naked)joint(add(arm,sleeve(wide?'wide':cover?'plain':'short'),outfit==='saree'?TRIM[(n*3)%5]:c,limb),elbow,s);if(!cover)joint(add(arm,slim?swimArm():bareArm(),skin,naked?limb:limb*.96),elbow,s);if(cover){joint(add(elbow,cuff(wide),c,limb),elbow,s);add(elbow,palm(),skin);}else if(bathing){joint(add(elbow,slim?swimFore():barefore(),skin,limb),elbow,s);add(elbow,realHand(s),skin,lady?.86:1);}else joint(add(elbow,forearm(),skin,naked?limb:limb*.96),elbow,s);arms.push(arm);elbows.push(elbow);
 }
 const old=look===3||hair==='bald',m={group:g,legs,arms,knees,elbows,body,face,look,outfit,build,tones:{top:top==='vest'?'#e9e4d4':outfit==='trunks'?skin:c,low:outfit==='bikini'||outfit==='swimsuit'?skin:shorts||pants,skin,long},gait:{long,step:long?.62:old?.8:1,sway:lady?1.5:stout?1.9:.9,arm:old?.55:lady?.85:1,lean:old?.09:0}};
 if(seated)sit(m);else g.scale.setScalar((lady?.945:1)*[1,.965,1.035,.985,1.05,.95,1.015][n%7]);return m;
}
const torso=kind=>shape('torso-'+kind,TORSO[kind]);
/** What hero.js builds with. `detailed` keeps every corner even on phones, for the one figure always in view. */
export const kit={limb:flexible,supple,ELBOW,hand:realHand,loft,egg,shape,skull,brows,lips,crown,nape,sideburns,beard,HAIR,NECK,detailed(make){const was=light;light=false;try{return make();}finally{light=was;}}};
const neckline=()=>shape('neckline',()=>[loft([[1.18,.155,.106],[1.25,.178,.11],[1.305,.18,.1],[1.34,.142,.084],[1.375,.075,.064],[1.39,.058,.056]],12)]);
/** A child: big head on a small body. */
export function childModel(c,n=0){const girl=n%3===0,m=personModel(c,false,girl?{look:1,outfit:'kameez',hair:'girl',pants:'#e8e4d8',build:.92}:{look:0,hair:n%2?'boyshort':'boyswept',shorts:['#39465a','#5a4636','#2f6b57'][n%3],build:.94});m.face.scale.setScalar(1.24);m.gait.arm=1.25;return m;}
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
