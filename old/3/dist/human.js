// People with a natural build: rounded torso, neck, face, hair, and arms and legs that bend. Shapes are shared, colours are per person.
import * as THREE from '../../../dist/vendor/three.module.js';
const color=new THREE.Color(),tints=new Map(),shapes=new Map();
let light=false;
/** Fewer corners for phones. Call before anyone is made. */
export const simplify=on=>{light=on;};
/** A material whose colour tints the shades already painted on a shape. */
export function tint(c){if(!tints.has(c))tints.set(c,new THREE.MeshStandardMaterial({color:c,roughness:.82,vertexColors:true}));return tints.get(c);}
/** A closed skin through oval rings from bottom to top: [y, half width, half depth, x, z, shade]. */
function loft(rings,sides=8){
 if(light)sides=Math.max(4,Math.round(sides*.65));
 const pos=[],col=[],index=[];for(const [y,rx,rz,x=0,z=0,c='#ffffff']of rings){color.set(c);for(let k=0;k<sides;k++){const a=k/sides*Math.PI*2;pos.push(x+Math.sin(a)*rx,y,z+Math.cos(a)*rz);col.push(color.r,color.g,color.b);}}
 for(let r=1;r<rings.length;r++)for(let k=0;k<sides;k++){const a=(r-1)*sides+k,b=(r-1)*sides+(k+1)%sides;index.push(a,b,a+sides,b,b+sides,a+sides);}
 for(const [r,up]of [[0,false],[rings.length-1,true]]){const q=rings[r],c=pos.length/3;pos.push(q[3]||0,q[0],q[4]||0);color.set(q[5]||'#ffffff');col.push(color.r,color.g,color.b);for(let k=0;k<sides;k++){const a=r*sides+k,b=r*sides+(k+1)%sides;up?index.push(a,b,c):index.push(b,a,c);}}
 return {pos,col,index};
}
/** An egg shape; `from` and `to` cut it between two heights, -1 to 1. */
function egg(x,y,z,rx,ry,rz,c,sides=8,rows=6,from=-1,to=1){const rings=[];for(let r=0;r<=rows;r++){const h=from+(to-from)*r/rows,w=Math.max(.02,Math.sqrt(1-h*h));rings.push([y+h*ry,rx*w,rz*w,x,z,c]);}return loft(rings,sides);}
function join(key,parts){
 const pos=[],col=[],index=[];for(const p of parts){const base=pos.length/3;pos.push(...p.pos);col.push(...p.col);for(const i of p.index)index.push(i+base);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(index);g.computeVertexNormals();g.userData.key='human-'+key;return g;
}
const shape=(key,make)=>{if(!shapes.has(key))shapes.set(key,join(key,make()));return shapes.get(key);};
const HAIR='#17110e',GREY='#8b857c',DARK='#2a2320';
const torso=look=>shape('torso'+(look===1?1:0),()=>look===1?
 // A kameez that flares to the thigh, with a scarf over the shoulders.
 [loft([[.5,.215,.165],[.66,.19,.15],[.82,.168,.128],[.97,.135,.1],[1.12,.158,.122],[1.22,.17,.13],[1.31,.172,.1],[1.365,.1,.07],[1.385,.06,.055]],10),loft([[1.2,.12,.03,0,.125,'#ffe9d8'],[1.3,.16,.05,0,.075,'#ffe9d8'],[1.37,.13,.1,0,0,'#ffe9d8'],[1.4,.075,.075,0,0,'#ffe9d8']],10)]:
 [loft([[.77,.158,.11],[.86,.16,.112],[.97,.15,.102],[1.1,.172,.118],[1.22,.194,.124],[1.31,.186,.1],[1.355,.115,.075],[1.385,.064,.062]],10),
  // Collar, buttons and pocket.
  loft([[1.36,.08,.08,0,.004,'#d9d9d9'],[1.41,.068,.07,0,.006,'#ececec']],8),loft([[.8,.012,.006,0,.112,'#8f8f8f'],[1.2,.012,.006,0,.124,'#8f8f8f']],4),loft([[1.14,.034,.006,.085,.112,'#c4c4c4'],[1.21,.034,.006,.09,.116,'#c4c4c4']],4)]);
const hips=()=>shape('hips',()=>[loft([[.7,.12,.09],[.77,.152,.108],[.85,.15,.106],[.88,.148,.104,0,0,'#5a4636'],[.905,.148,.104,0,0,'#5a4636']],10)]);
const head=look=>shape('head'+look,()=>{
 const hair=look===3?GREY:HAIR,p=[loft([[1.34,.056,.056],[1.43,.052,.054,0,.004]],8),
  loft([[1.405,.03,.034,0,.052],[1.425,.056,.066,0,.03],[1.46,.077,.09,0,.014],[1.51,.09,.106,0,.004],[1.56,.095,.113],[1.61,.09,.11],[1.655,.066,.085],[1.68,.02,.03]],10),
  loft([[1.5,.017,.014,0,.112],[1.52,.017,.022,0,.116],[1.555,.009,.012,0,.11]],5)];
 for(const s of [-1,1]){p.push(egg(s*.094,1.53,0,.014,.028,.02,'#e8d0c4',5,3));p.push(egg(s*.036,1.555,.1,.016,.0115,.012,'#ffffff',6,3));p.push(egg(s*.036,1.555,.109,.008,.009,.006,'#0c0a09',5,2));p.push(loft([[1.577,.021,.008,s*.037,.105,hair],[1.586,.019,.008,s*.037,.104,hair]],5));}
 p.push(loft([[1.462,.026,.01,0,.095,'#a8574b'],[1.473,.028,.01,0,.099,'#8f463c']],6));
 // Hair: a cap that stops above the brow, and more behind.
 p.push(loft([[1.6,.099,.1,0,-.016,hair],[1.635,.094,.106,0,-.007,hair],[1.67,.074,.09,0,-.004,hair],[1.7,.036,.05,0,-.004,hair]],10),loft([[look===1?1.46:1.49,.074,.03,0,-.082,hair],[1.56,.095,.05,0,-.07,hair],[1.62,.092,.06,0,-.055,hair]],8));
 if(look===1)p.push(egg(0,1.55,-.15,.05,.052,.045,hair,7,4),loft([[1.44,.017,.028,.089,-.02,hair],[1.6,.02,.05,.087,-.01,hair]],5),loft([[1.44,.017,.028,-.089,-.02,hair],[1.6,.02,.05,-.087,-.01,hair]],5));
 if(look===2||look===3)p.push(loft([[1.395,.03,.03,0,.062,hair],[1.42,.06,.062,0,.04,hair],[1.455,.081,.082,0,.026,hair]],8));if(look===2||look===0)p.push(loft([[1.482,.03,.012,0,.1,hair],[1.494,.026,.012,0,.102,hair]],6));
 if(look===3)p.push(loft([[1.645,.086,.1,0,0,'#ffffff'],[1.71,.08,.094,0,0,'#ffffff'],[1.715,.06,.07,0,0,'#ffffff']],10));
 return p;});
const sleeve=()=>shape('sleeve',()=>[loft([[-.3,.046,.05],[-.2,.05,.054],[-.06,.058,.06],[.02,.056,.058],[.05,.03,.034]],7)]);
const forearm=()=>shape('forearm',()=>[loft([[-.27,.026,.03],[-.2,.029,.032],[-.1,.038,.04],[0,.036,.038],[.03,.034,.036]],7),egg(0,-.315,.004,.024,.058,.038,'#ffffff',6,4),egg(0,-.3,.044,.014,.034,.014,'#ffffff',5,3)]);
const thigh=()=>shape('thigh',()=>[loft([[-.41,.052,.058],[-.3,.061,.068],[-.12,.076,.086],[0,.08,.092],[.05,.06,.07]],8)]);
const shin=bare=>shape('shin'+(bare?1:0),()=>[loft([[-.35,.036,.042],[-.28,.036,.043],[-.12,.05,.06,0,-.006],[0,.051,.057],[.03,.048,.05]],8),
 loft([[-.41,.044,.118,0,.05,bare?'#7a5a44':DARK],[-.392,.046,.12,0,.05,bare?'#7a5a44':DARK],[-.36,.042,.088,0,.03,bare?'#ffffff':DARK],[-.325,.036,.046,0,0,bare?'#ffffff':DARK]],8)]);
const shortsShape=()=>shape('shorts',()=>[loft([[-.24,.082,.092],[-.1,.09,.1],[.03,.088,.1],[.06,.06,.07]],8)]);
export const SKINS=['#b98560','#9c6b49','#c99670','#80563a'],PANTS=['#39465a','#4d4437','#2b2f36','#6a604e','#56616b'];
let count=0;
/**
 * A person. look: 0 man, 1 woman, 2 bearded man, 3 older man with a cap. Hips 0.82 m, height about 1.7 m.
 * Limbs hang from legs and arms; knees and elbows bend within them.
 */
export function personModel(c='#b8644e',seated=false,{look,skin,pants,shorts}={}){
 const n=count++;look??=[0,1,2,0,1,0,3,1][n%8];skin??=SKINS[(n*3+(n>>2))%4];pants??=PANTS[(n*2+(n>>3))%5];
 const g=new THREE.Group(),body=new THREE.Group(),legs=[],arms=[],knees=[],elbows=[];g.add(body);
 const add=(to,shape,c)=>{const m=new THREE.Mesh(shape,tint(c));m.castShadow=true;m.receiveShadow=true;to.add(m);return m;};
 add(body,torso(look),c);add(body,hips(),shorts||pants);const face=add(body,head(look),skin);
 for(const s of [-1,1]){
  const leg=new THREE.Group(),knee=new THREE.Group(),arm=new THREE.Group(),elbow=new THREE.Group();leg.position.set(s*.083,.82,0);knee.position.y=-.41;leg.add(knee);body.add(leg);add(leg,thigh(),shorts?skin:pants);add(knee,shin(Boolean(shorts)),shorts?skin:pants);if(shorts)add(leg,shortsShape(),shorts);legs.push(leg);knees.push(knee);
  arm.position.set(s*(look===1?.192:.213),1.29,0);arm.rotation.z=s*.07;elbow.position.y=-.285;arm.add(elbow);body.add(arm);add(arm,sleeve(),c);add(elbow,forearm(),skin);arms.push(arm);elbows.push(elbow);
 }
 const m={group:g,legs,arms,knees,elbows,body,face,look};if(seated)sit(m);else if(look===1)g.scale.setScalar(.95);return m;
}
export function sit(m){m.legs.forEach(l=>l.rotation.x=-1.32);m.knees.forEach(k=>k.rotation.x=1.18);m.arms.forEach(a=>a.rotation.x=-.72);m.elbows.forEach(e=>e.rotation.x=-.35);}
/** One moment of walking (size about .45) or running (about .8). */
export function stride(m,phase,size){
 for(let i=0;i<2;i++){const s=Math.sin(phase+i*Math.PI),c=Math.cos(phase+i*Math.PI);m.legs[i].rotation.x=-s*size;m.knees[i].rotation.x=size*(.16+Math.max(0,c)*1.35);m.arms[i].rotation.x=s*size*.8;m.elbows[i].rotation.x=-.12-size*(size>.6?1.5:.45);}
 m.body.position.y=Math.abs(Math.cos(phase))*size*.05-size*.03;m.body.rotation.y=Math.sin(phase)*size*.12;m.body.rotation.x=size>.6?.12:0;
}
export function stand(m){for(const p of [...m.legs,...m.knees,...m.arms])p.rotation.x=0;m.elbows.forEach(e=>e.rotation.x=-.12);m.body.position.y=0;m.body.rotation.set(0,0,0);}
/** Limbs flung about while tumbling; k runs from 0 to 1. */
export function sprawl(m,k,side=1){m.legs.forEach((l,i)=>l.rotation.x=(i?-.75:.35)*k);m.knees.forEach((l,i)=>l.rotation.x=(i?1.1:.3)*k);m.arms.forEach((a,i)=>a.rotation.x=(i?-1.9:.8)*k);m.elbows.forEach((a,i)=>a.rotation.x=(i?-.5:-1.1)*k);m.body.rotation.y=side*.3*k;}
