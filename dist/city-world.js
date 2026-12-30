import * as THREE from './vendor/three.module.js';
import {MASS,TIP,BRAKES,PICKUP,stopping,follow,spinFrom,friction,thrown,touching,exchange} from './crash.js?v=dhaka-28';
import {falling,lay,upright} from './fall.js?v=dhaka-28';
import {stride,stand,halt,cloak,sprawl,pace} from './human.js?v=dhaka-28';
import {MOVES,reel,reelStep,reelPose,guardPose,blowPose,calmPose,easeOff} from './brawl.js?v=dhaka-28';
import {dressStreet,waterBox} from './streetscape.js?v=dhaka-28';
import {watery,contact} from './surface.js?v=dhaka-28';
import {plant} from './trees.js?v=dhaka-28';
import {balconies,washing} from './facade.js?v=dhaka-28';
import {treeBanks,pieceBanks,BlockBank,inFront,moved} from './blocks.js?v=dhaka-28';
import {Batches,inView,isFar} from './batch.js?v=dhaka-28';
import {ROAD_CENTERS,GAPS,HOUSES,LANE,LANE_LINES,ZEBRA,STOP_LINE,onRoad,keepOff,roadAhead,isCircle,roadworkAt,specialAt,LOT,midOf,roadIndex,ROAD_WIDTH,WORLD_MIN,WORLD_MAX,CITY_SPAN,visibleBlocks,blockIndex,seededRandom,makeActorPlan,actorPose,advanceActor,districtType} from './city-layout.js?v=dhaka-28';
import {pointBlocked,toss,stepToss,tossPose} from './physics.js?v=dhaka-28';
import {painted,weather} from './surface.js?v=dhaka-28';
import {dressBlock,BLADES} from './details.js?v=dhaka-28';
import {isShut} from './shutters.js?v=dhaka-28';
import {gesture} from './gesture.js?v=dhaka-28';
import {thingsAt} from './breakables.js?v=dhaka-28';
import {drawSite,alleyOf,ALLEY_HALF} from './landmarks.js?v=dhaka-28';
import {houseRoom} from './interiors.js?v=dhaka-28';
import {PLOTS} from './plots.js?v=dhaka-28';
import {metroGround} from './platforms.js?v=dhaka-28';
import {RAIL_BLOCK,RAIL_X,mustWait} from './railway.js?v=dhaka-28';
import {JETTIES} from './outlands.js?v=dhaka-28';
import {sellerAt,sellerObstacle} from './streetlife.js?v=dhaka-28';
import {zoneAt,BUILD} from './districts.js?v=dhaka-28';
import {metroParts,isStation} from './metro.js?v=dhaka-28';
import {signalState,mustStop,lowStreet} from './rules.js?v=dhaka-28';
import {personModel,supercarModel,bicycleModel,rickshawModel,cngModel,carModel,busModel,motoModel,legunaModel,ambulanceModel} from './models.js?v=dhaka-28';
const cube=new THREE.BoxGeometry(1,1,1),cylinder=new THREE.CylinderGeometry(1,1,1,8),leaf=new THREE.IcosahedronGeometry(1,1),plane=new THREE.PlaneGeometry(1,1);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const colored=new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.9}),built=painted(new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.92}));
/** A soft round glow, drawn once. */
const haze=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');if(g?.createRadialGradient){const q=g.createRadialGradient(32,32,1,32,32,32);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.25,'rgba(255,255,255,.42)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,64,64);}return new THREE.CanvasTexture(c);});
function bladeMaterial(text){const c=document.createElement('canvas');c.width=512;c.height=112;const g=c.getContext('2d');g.fillStyle='#14181f';g.fillRect(0,0,512,112);g.fillStyle='#ffffff';g.font='bold 74px "Nirmala UI","Noto Sans Bengali",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(text,256,60,470);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return new THREE.MeshBasicMaterial({map:t,side:THREE.DoubleSide});}
const transform=new THREE.Object3D(),colorCache=new Map();
const color=c=>{if(!colorCache.has(c))colorCache.set(c,new THREE.Color(c));return colorCache.get(c);};
const shopNames=['মদিনা স্টোর','ভাই ভাই হোটেল','ঢাকা ফার্মেসি','নতুন আলো টেইলার্স','বিসমিল্লাহ বেকারি','রহিম সাইকেল গ্যারেজ','বনলতা বইঘর','মায়ের দোয়া স্টোর','ঢাকা ইলেকট্রিক','আলিফ টেলিকম','রঙধনু কাপড়ঘর','নূর মিষ্টান্ন','মামার চায়ের দোকান','ঢাকা সাইকেল হাউস','তাজা সবজির বাজার','পুরান ঢাকা স্কুল'];
const HALF={person:.3,gt:2.1,storm:2.1,bike:1.15,rickshaw:1.45,cng:1.3,car:1.8,bus:4.2,moto:1.1,leguna:2.1,ambulance:2.3},WIDTH={person:.24,gt:1.02,storm:1.02,bike:.45,rickshaw:.85,cng:.85,car:.85,bus:1.25,moto:.42,leguna:.9,ambulance:.95};
const HEAVY=new Set(['car','gt','storm','bus','leguna','ambulance']),LENGTH={gt:2.1,storm:2.1,bus:4.1,car:1.8,leguna:2.1,ambulance:2.3,moto:1.1};
const SIGNAL_COLORS={green:'#39e07f',yellow:'#ffc93d',red:'#ff4a3d',off:'#26302f'};
const GOODS=['#d5432f','#e7a52e','#2f9d72','#3678c2','#efe8d4','#7a4b8a','#e8427c','#5f9a3f','#c9762c'];
/** Soft dark patches under houses and trees. */
const grounded=b=>{const lift=b.type==='buildings'&&!b.site?.262:b.site?.372:.352;return b.cubes.filter(c=>c.w*c.d>18&&c.h>1.8&&c.y-c.h/2<.6&&!c.rx&&!c.rz).map(c=>({w:c.w+3.2,h:c.d+3.2,d:1,x:c.x,y:lift,z:c.z,rx:-Math.PI/2,rz:c.ry||0})).concat(b.trees.map(t=>{const s=t.kind==='banyan'?5:t.kind==='palm'?1.5:2.6;return {w:s*t.w+1,h:s*t.w+1,d:1,x:t.x,y:Math.max(lift,t.y+.16),z:t.z,rx:-Math.PI/2};}));};
const wallColors=['#d7bea0','#b2c4b2','#c8a08b','#c6c2b1','#98b9bb','#c3ad93','#aab1bc','#dec8a6'];
const LANE_ROOMS=['flat','tin','shop','flat','tin','salon'],DOOR={mid:3.86,old:4.32,posh:4.2,market:3.72,slum:4.62,industry:4.64},DOORS={flat:'#2f6b57',shop:'#c9762c',cafe:'#b5342f',salon:'#2f7fae',cyber:'#4a55b8',office:'#5b6f7a',garment:'#7a4f86',depot:'#8a6240',lobby:'#39505a',duplex:'#7a4a2f',tin:'#3b6a86'},FRONT={mid:4.45,old:4.95,posh:4.85,market:6.15,slum:5.2,industry:5.3},TALL={car:1.7,gt:1.3,storm:1.3,bus:2.9,cng:1.9,rickshaw:1.9,leguna:2,ambulance:2.3,person:.5};
function signMaterial(text,i){const c=document.createElement('canvas');c.width=512;c.height=128;const ctx=c.getContext('2d');ctx.fillStyle=['#22675d','#aa483a','#345f79','#99773b'][i%4];ctx.fillRect(0,0,512,128);ctx.strokeStyle='#f1d79b';ctx.lineWidth=3;ctx.strokeRect(7,7,498,114);ctx.fillStyle='#fff4ca';ctx.font='bold 44px "Nirmala UI", sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,256,65,480);const texture=new THREE.CanvasTexture(c);texture.colorSpace=THREE.SRGBColorSpace;return new THREE.MeshStandardMaterial({map:texture,roughness:1,emissive:'#ffffff',emissiveMap:texture,emissiveIntensity:0});}
/** No crossing street within `room` of this place along a road. */
function awayFromJunctions(along,room){for(const r of ROAD_CENTERS)if(Math.abs(r-along)<=room)return false;return true;}
function bank(scene,geometry,capacity,material=colored,shadow=true){const m=new THREE.InstancedMesh(geometry,material,capacity);m.count=0;m.castShadow=shadow;m.receiveShadow=true;m.frustumCulled=false;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);scene.add(m);return m;}
function fill(mesh,items){if(items.length>mesh.instanceMatrix.count)throw Error('City instance capacity exceeded');mesh.count=items.length;for(let i=0;i<items.length;i++){const p=items[i];transform.position.set(p.x,p.y,p.z);transform.rotation.set(p.rx||0,p.ry||0,p.rz||0);transform.scale.set(p.w,p.h,p.d);transform.updateMatrix();mesh.setMatrixAt(i,transform.matrix);if(p.c)mesh.setColorAt(i,color(p.c));}mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;}
const YAW=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b)),body=a=>({x:a.pose.x,z:a.pose.z,yaw:a.pose.yaw,hx:WIDTH[a.kind],hz:HALF[a.kind],mass:MASS[a.kind],vx:a.crash?a.crash.vx:a.velocity?.x||0,vz:a.crash?a.crash.vz:a.velocity?.z||0});
/** Which tree grows here: flame trees and mangoes in parks, palms by the water and among the old houses. */
function speciesAt(type,zone,x,z){const h=Math.abs(Math.sin(x*3.17+z*7.31)*9973.77)%1;return type==='pond'?h<.5?'palm':h<.75?'kadam':'krishna':type==='park'?h<.36?'krishna':h<.52?'palm':h<.68?'kadam':'mango':type==='field'?h<.5?'krishna':'mango':zone==='posh'?h<.4?'krishna':h<.65?'palm':'mango':zone==='old'?h<.4?'palm':'mango':h<.3?'krishna':h<.55?'palm':'mango';}
export function makeBlock(i,j,plain=false){
 const rng=seededRandom((i+31)*8191+(j+17)*131),r=(a,b)=>a+rng()*(b-a),x0=ROAD_CENTERS[i],z0=ROAD_CENTERS[j],gx=GAPS[i],gz=GAPS[j],cx=midOf(i),cz=midOf(j),w=gx-ROAD_WIDTH,d=gz-ROAD_WIDTH;
 const block={i,j,type:districtType(i,j),zone:zoneAt(i,j),smokes:[],cubes:[],cylinders:[],leaves:[],trees:[],pieces:[],signs:[],obstacles:[],surfaces:[],rails:[],glows:[],pools:[],doors:[],slots:[],animals:[],alley:null,bridges:0};
 let glowing=(i*31+j*17)%7;
 const add=(w,h,d,x,y,z,c,ry=0)=>block.cubes.push({w,h,d,x,y,z,c,ry});
 const slum=block.zone==='slum'&&block.type==='buildings';
 add(w,.22,d,cx,.11,cz,slum?'#9c8d72':block.zone==='posh'?'#c9c8bd':'#bab3a1');
 for(const side of [-1,1]){add(.25,.25,d,cx+side*(w/2-.1),.16,cz,'#ded1aa');add(w,.25,.25,cx,.16,cz+side*(d/2-.1),'#ded1aa');}
 block.site=specialAt(i,j);const rail=i===RAIL_BLOCK&&!block.site,put=(list,w,h,d,x,y,z,c,ry=0)=>block[list].push({w,h,d,x,y,z,c,ry});
 // Three lanes in each direction: double yellow middle line, white dashes between lanes, a line along each edge.
 const tail=STOP_LINE+.35;for(const off of [-.16,.16]){add(.1,.025,gz-tail*2,x0+off,.08,cz,'#e7c264');add(gx-tail*2,.025,.1,cx,.08,z0+off,'#e7c264');}
 for(const line of LANE_LINES)for(const off of [-line,line]){for(let k=tail+1.6;k<gz-tail;k+=6)add(.13,.025,3,x0+off,.08,z0+k,'#eee9cf');for(let k=tail+1.6;k<gx-tail;k+=6)add(3,.025,.13,x0+k,.08,z0+off,'#eee9cf');}
 for(const off of [-10.55,10.55]){add(.11,.025,gz-tail*2,x0+off,.08,cz,'#d9d4bd');add(gx-tail*2,.025,.11,cx,.08,z0+off,'#d9d4bd');}
 // A crossing for people on every arm of every junction, and the line where vehicles stop before it.
 for(let k=-9.9;k<=9.95;k+=1.1){for(const z of [z0+ZEBRA,z0+gz-ZEBRA])add(.6,.025,2.7,x0+k,.092,z,'#f4efdc');for(const x of [x0+ZEBRA,x0+gx-ZEBRA])add(2.7,.025,.6,x,.092,z0+k,'#f4efdc');}
 add(10.3,.025,.38,x0-5.4,.09,z0+STOP_LINE,'#f4efdc');add(10.3,.025,.38,x0+5.4,.09,z0+gz-STOP_LINE,'#f4efdc');add(.38,.025,10.3,x0+STOP_LINE,.09,z0+5.4,'#f4efdc');add(.38,.025,10.3,x0+gx-STOP_LINE,.09,z0-5.4,'#f4efdc');
 // The footpath: two shades of paving with a yellow strip to follow, a painted kerb by the junctions, and a slope down to each crossing.
 if(!slum||block.site){const dark=block.zone==='posh'?'#b7b3a6':'#b3907a',pale=block.zone==='posh'?'#c8c4b6':'#c4a48c';
  for(const s of [-1,1]){for(let k=11.9,n=0;k<gz-12;k+=5,n++){const l=Math.min(5,gz-11.9-k);add(2.5,.024,l-.05,cx+s*(w/2-1.55),.226,z0+k+l/2,n%2?dark:pale);}for(let k=13.9,n=0;k<gx-14;k+=5,n++){const l=Math.min(5,gx-13.9-k);add(l-.05,.024,2.5,x0+k+l/2,.226,cz+s*(d/2-1.55),n%2?dark:pale);}
   add(.3,.012,d-6,cx+s*(w/2-2.45),.243,cz,'#d9b43c');add(w-6,.012,.3,cx,.243,cz+s*(d/2-2.45),'#d9b43c');
   for(const e of [-1,1]){for(let n=0;n<5;n++){const c=n%2?'#f2ecd8':'#2e3335';add(.27,.262,1.2,cx+s*(w/2-.1),.16,cz+e*(d/2-3.6-n*1.2),c);add(1.2,.262,.27,cx+e*(w/2-3.6-n*1.2),.16,cz+s*(d/2-.1),c);}
    add(.62,.05,2.5,cx+s*(w/2+.2),.115,cz+e*(d/2-1.25),'#a8a594');add(2.5,.05,.62,cx+e*(w/2-1.25),.115,cz+s*(d/2+.2),'#a8a594');}}}
 const tree=(x,z,scale=1,kind=speciesAt(block.type,block.zone,x,z))=>{rng();block.trees.push(plant(kind,x,z,scale,.2));const e=kind==='banyan'?.75*scale:.22;block.obstacles.push({x,z,hx:e,hz:e,kind:'tree'});};
 function house(x,z,yaw,n){const width=r(7.5,8.2),depth=7.4,floors=Math.floor(r(2,6)),height=floors*3.1+.6,body=wallColors[Math.floor(r(0,wallColors.length))];const sin=Math.sin(yaw),cos=Math.cos(yaw);
   const b=(w,h,d,lx,y,lz,c)=>add(w,h,d,x+lx*cos+lz*sin,y,z-lx*sin+lz*cos,c,yaw);
   b(width,height,depth,0,height/2+.25,0,body);b(width+.25,.2,depth+.25,0,height+.4,0,'#cfc7b0');
   b(width,.45,.15,0,height+.7,depth/2,'#b5ad96');b(width,.45,.15,0,height+.7,-depth/2,'#b5ad96');
   b(.15,.45,depth,-width/2,height+.7,0,'#b5ad96');b(.15,.45,depth,width/2,height+.7,0,'#b5ad96');
   block.cylinders.push({w:.65,h:1.2,d:.65,x:x-1.4,y:height+1,z,c:'#45514c'});
   for(let f=1;f<floors;f++){const yy=f*3.1+1.6;b(width+.1,.14,depth+.1,0,f*3.1+.4,0,'#b2aa99');for(const lx of [-2.5,0,2.5]){b(1.18,1.5,.06,lx,yy,depth/2+.05,'#ded3ba');b(.98,1.3,.07,lx,yy,depth/2+.1,'#3e6266');if((glowing=(glowing*5+3)%11)<6)block.glows.push({...block.cubes.pop(),c:glowing%2?'#86795c':'#4c6a6b'});b(.06,1.3,.07,lx,yy,depth/2+.15,'#b6bdab');}for(const side of [-1,1])for(const lz of [-2,1.6]){b(.08,1.4,1.1,side*(width/2+.05),yy,lz,'#49666a');b(.5,.08,1.4,side*(width/2+.25),yy+.82,lz,'#c4b99f');block.pieces.push({kind:'grille',w:1.2,h:1.5,d:1,x:x+side*(width/2+.16)*cos+lz*sin,y:yy,z:z-side*(width/2+.16)*sin+lz*cos,ry:yaw+Math.PI/2,c:'#4b5a5b'});}}
   balconies({b,put:(kind,w,h,d,lx,y,lz,c,ry=0)=>block.pieces.push({kind,w,h,d,x:x+lx*cos+lz*sin,y,z:z-lx*sin+lz*cos,ry:yaw+ry,c}),width,depth,floors,seed:i*31+j*17+n*7});
   // The shop front: a deep bay with goods on shelves to either side of the door. The shutters are drawn apart, because they move.
   b(width-.5,2.15,.1,0,1.32,depth/2+.03,'#4a3a2b');for(const s of [-1,1]){for(let q=0;q<2;q++){b(2.5,.06,.26,s*2.2,.75+q*.75,depth/2+.16,'#8a6a46');for(let k=0;k<5;k++){const h=.24+((n*7+k*5+q*3)%5)*.06;b(.34,h,.18,s*2.2-1+k*.5,.78+q*.75+h/2,depth/2+.17,GOODS[(n*3+k+q*2+(s>0?4:0))%9]);}}}
   const signId=(i*3+j*7+n*5)%16;block.signs.push({type:signId,w:width-.2,h:1.35,d:1,x:x+(depth/2+.18)*sin,y:2.95,z:z+(depth/2+.18)*cos,ry:yaw});
   b(width+.2,.12,1.3,0,2.17,depth/2+.5,signId%2?'#bc7253':'#4f8a76');for(let k=-3;k<=3;k+=2)b(.45,.05,1.3,k,2.25,depth/2+.5,'#d7c494');
   const rotated=Math.abs(sin)>.5;block.obstacles.push({x,z,hx:(rotated?depth:width)/2+.05,hz:(rotated?width:depth)/2+.05});
 }

 /** One plot in a neighbourhood with its own style. */
 function build(zone,x,z,yaw,n){
  const sin=Math.sin(yaw),cos=Math.cos(yaw),quarter=Math.abs(sin)>.5,put=(lx,lz)=>({x:x+lx*cos+lz*sin,z:z-lx*sin+lz*cos});
  const b=(w,h,d,lx,y,lz,c)=>{const p=put(lx,lz);add(w,h,d,p.x,y,p.z,c,yaw);};
  BUILD[zone]({rng,b,glow:(...args)=>{b(...args);block.glows.push(block.cubes.pop());},
   sign:(w,y,lz)=>block.signs.push({type:(i*3+j*7+n*5)%16,w,h:1.1,d:1,...put(0,lz),y,ry:yaw}),
   piece:(kind,w,h,d,lx,y,lz,c,ry=0,rx=0)=>block.pieces.push({kind,w,h,d,...put(lx,lz),y,...(rx?{rx,rz:yaw+ry}:{ry:yaw+ry}),c}),seed:i*31+j*17+n*7,
   cylinder:(rad,h,lx,y,lz,c)=>block.cylinders.push({w:rad,h,d:rad,...put(lx,lz),y,c}),
   chimney:(lx,y,lz)=>block.smokes.push({...put(lx,lz),y}),
   leaf:(w,h,lx,y,lz,c='#5d8a55')=>block.leaves.push({w,h,d:w,...put(lx,lz),y,c}),
   obstacle:(w,d,out=0,lz=0)=>{const p=put(0,lz+out/2),depth=d+out;block.obstacles.push({...p,hx:(quarter?depth:w)/2+.05,hz:(quarter?w:depth)/2+.05});}});
 }
 /** A lane too narrow for cars: small homes on both sides, washing overhead, posts at each mouth. */
 function alleyBuild(l){
  const p=(across,along)=>l.axis==='z'?[l.x+across,l.z+along]:[l.x+along,l.z+across],bx=(across,h,along,da,y,dl,c)=>{const [x,z]=p(da,dl);l.axis==='z'?add(across,h,along,x,y,z,c):add(along,h,across,x,y,z,c);},paint=['#b9795a','#8fa39a','#c9a874','#9a86a0','#7f9aa8','#c08f86'];
  bx(3.8,.05,l.half*2,0,.26,0,'#8f8878');bx(.25,.02,l.half*2,0,.3,0,'#5f6460');const lots=Math.round((l.half*2-2)/12);
  for(let k=0;k<lots;k++){const at=(k-(lots-1)/2)*12;for(const s of [-1,1]){for(const q of [-3,3]){const h=r(3.2,6.6);bx(4,h,5.9,s*3.9,h/2+.2,at+q,paint[Math.floor(r(0,6))]);bx(4.2,.18,6,s*3.9,h+.25,at+q,'#8f8a7a');const leafC=['#2f6b57','#3b6a86','#7d3f34'][Math.floor(r(0,3))],[gx1,gz1]=p(s*1.885,at+q-1.4),[dx1,dz1]=p(s*1.36,at+q-1.4),[hx1,hz1]=p(s*3.9,at+q),yaw=l.axis==='z'?(s>0?-Math.PI/2:Math.PI/2):(s>0?Math.PI:0);block.glows.push({w:l.axis==='z'?.05:.86,h:1.86,d:l.axis==='z'?.86:.05,x:gx1,y:1.2,z:gz1,c:'#8d6a3c'});bx(.12,.1,1.06,s*1.86,2.18,at+q-1.4,leafC);for(const e of [-1,1])bx(.12,2,.1,s*1.86,1.22,at+q-1.4+e*.48,leafC);bx(.42,1.84,.05,s*1.66,1.18,at+q-1.86,leafC);block.doors.push({x:dx1,z:dz1,yaw,room:LANE_ROOMS[Math.floor(r(0,LANE_ROOMS.length))],seed:block.i*400+block.j*10+k*4+(s>0?2:0)+(q>0?1:0)+90,home:{x:hx1,z:hz1},lane:true});bx(.08,.9,1.1,s*1.88,h>4.8?4.6:1.9,at+q+1.1,'#3a4f53');bx(.7,.07,1.7,s*1.55,2.5,at+q-1.4,'#a5553d');}
    const [x,z]=p(s*3.9,at);block.obstacles.push({x,z,hx:l.axis==='z'?2:5.95,hz:l.axis==='z'?5.95:2});}
   bx(3.8,.03,.03,0,4.1,at+1,'#30383a');washing((kind,w,h,d,lx,y,lz,c)=>{const [x,z]=p(lx,at+1);block.pieces.push({kind,w,h,d,x,y,z,ry:l.axis==='z'?0:Math.PI/2,c});},-1.75,1.75,4.09,0,k*3+block.i+block.j*5);for(let q=0;q<3;q++)bx(3.8,.03,.03,0,4.6+q*.2,at-3+q*.5,'#22282a');}
  for(const e of [-1,1])for(const s of [-1,1]){const [x,z]=p(s*1.24,e*(l.half-1.4));block.cylinders.push({w:.2,h:1.1,d:.2,x,y:.75,z,c:'#e0b13a'});block.obstacles.push({x,z,hx:.26,hz:.26,kind:'post'});}
 }
 /** An open door you can see from the road: frame, lit hallway, the leaf standing open and a mat. */
 function doorway(x,z,yaw,room){
  const sin=Math.sin(yaw),cos=Math.cos(yaw),f=DOOR[block.zone],lx0=block.zone==='slum'?-.7:0,c=DOORS[room]||'#2f7f68',b=(list,w,h,d,lx,y,lz,c)=>{lx+=lx0;put(list,w,h,d,x+lx*cos+lz*sin,y,z-lx*sin+lz*cos,c,yaw);};
  b('glows',1.3,2.02,.06,0,1.24,f,'#8d6a3c');b('cubes',.5,.9,.05,-.25,.7,f+.02,'#6f5334');for(const s of [-1,1])b('cubes',.13,2.15,.3,s*.72,1.28,f+.05,c);b('cubes',1.57,.14,.34,0,2.36,f+.05,c);b('cubes',.06,1.98,1,.74,1.22,f+.6,c);b('cubes',.09,.09,.09,.68,1.2,f+1,'#e6c25a');b('cubes',1.15,.03,.7,0,.245,f+.62,'#8a3b32');
 }
 if(block.site){
  drawSite(block.site,{W:w,D:d,plots:block.site==='estate'?PLOTS.filter(p=>p.i===i&&p.j===j).map(p=>({...p,x:p.x-cx,z:p.z-cz})):[],a:(w,h,d,x,y,z,c,ry)=>add(w,h,d,cx+x,y,cz+z,c,ry),glow:(w,h,d,x,y,z,c,ry)=>put('glows',w,h,d,cx+x,y,cz+z,c,ry),drum:(rad,h,x,y,z,c)=>put('cylinders',rad,h,rad,cx+x,y,cz+z,c),dome:(w,h,x,y,z,c)=>put('leaves',w/2,h/2,w/2,cx+x,y,cz+z,c),
   solid:(x,z,hx,hz,kind)=>block.obstacles.push({x:cx+x,z:cz+z,hx,hz,...(kind?{kind}:{})}),leafy:(x,z,s,quiet)=>{tree(cx+x,cz+z,s);if(quiet)block.obstacles.pop();},door:(x,z,yaw,room,more={})=>block.doors.push({x:cx+x,z:cz+z,yaw,room,seed:i*400+j*10,site:block.site,...more}),slot:(x,z,yaw,more={})=>block.slots.push({x:cx+x,z:cz+z,yaw,seed:i*997+j*31+block.slots.length,...more}),ground:g=>{const move=l=>l.map(o=>({...o,x:o.x+cx,z:o.z+cz}));block.surfaces.push(...move(g.surfaces));block.obstacles.push(...move(g.solids));block.rails.push(...move(g.rails));},animal:(kind,x,z,yaw)=>block.animals.push({kind,x:cx+x,z:cz+z,yaw})});
 }else if(block.type==='buildings'){
  // Houses line all four streets; what lies behind them depends on the neighbourhood.
  const nx=HOUSES[i],nz=HOUSES[j],at=(a,b)=>[x0+18+a*LOT,z0+18+b*LOT],raise=(a,b,yaw,n)=>{const [x,z]=at(a,b),front=FRONT[block.zone],room=houseRoom(block.zone,n+i*3+j*5);if(room&&(a===0||b===0||a===nx-1||b===nz-1)){block.doors.push({x:x+Math.sin(yaw)*front,z:z+Math.cos(yaw)*front,yaw,room,seed:i*400+j*10+n,home:block.zone==='slum'?null:{x,z},face:{x:x+Math.sin(yaw)*DOOR[block.zone]+(block.zone==='slum'?-.7*Math.cos(yaw):0),z:z+Math.cos(yaw)*DOOR[block.zone]+(block.zone==='slum'?.7*Math.sin(yaw):0),wide:block.zone==='mid'}});doorway(x,z,yaw,room);}block.zone==='mid'?house(x,z,yaw,n):build(block.zone,x,z,yaw,n);},lane=alleyOf(i,j,HOUSES);let n=0;
  if(lane){const [x,z]=at(lane.lot,lane.lot),along=lane.axis==='z';block.alley={axis:lane.axis,x:along?x:cx,z:along?cz:z,half:(along?d:w)/2};alleyBuild(block.alley);}
  for(let a=0;a<nx;a++)for(let b=0;b<nz;b++){
   if(lane&&(lane.axis==='z'?a:b)===lane.lot||rail&&a===1)continue;
   const left=a===0,right=a===nx-1,back=b===0,front=b===nz-1;
   if(back&&!right)raise(a,b,Math.PI,n++);else if(right&&!front)raise(a,b,Math.PI/2,n++);else if(front&&!left)raise(a,b,0,n++);else if(left)raise(a,b,-Math.PI/2,n++);
   else if(block.zone==='slum')raise(a,b,(a+b)%2?Math.PI/2:0,n++);
   else{const [x,z]=at(a,b);add(9.5,.06,9.5,x,.25,z,block.zone==='market'?'#a8987a':'#8ca66d');if(rng()<(block.zone==='posh'?.95:.6))tree(x+r(-2.5,2.5),z+r(-2.5,2.5),r(.7,1.1));}
  }
  if(block.zone==='mid'&&nx===2&&nz===2&&rng()<.5)tree(cx,cz,.75);
 }else{
  add(w-3,.12,d-3,cx,.27,cz,block.type==='field'?'#80a259':'#8ca66d');
  if(block.type==='park'){
   add(2.2,.03,d-3,cx,.35,cz,'#d1bc92');add(w-3,.03,2.2,cx,.35,cz,'#d1bc92');
   for(let dx=17.5;dx<w/2-2;dx+=9)for(const s of [-1,1])for(let dz=-Math.floor(d/18)*9+4.5;dz<d/2-3;dz+=9)tree(cx+s*dx,cz+dz,r(.8,1.2));
   for(let dz=16.5;dz<d/2-2;dz+=9)for(const s of [-1,1])for(const dx of [-7.5,7.5])tree(cx+dx,cz+s*dz,r(.8,1.2));
   for(const dx of [-7.5,7.5])for(const dz of [-7.5,0,7.5]){const s=r(.8,1.2);dx>0&&!dz?tree(cx+dx,cz+dz,1,'banyan'):tree(cx+dx,cz+dz,s);}
   for(const dx of [-3.5,3.5])for(const dz of [-6,6]){add(2,.16,.65,cx+dx,.68,cz+dz,'#846b48');add(2,.55,.12,cx+dx,1.03,cz+dz-.3,'#846b48');for(const s of [-.7,.7])add(.12,.5,.5,cx+dx+s,.43,cz+dz,'#4f6155');}
   // Flower beds and a small paved square.
   for(let n=0;n<16;n++)add(.35,.18,.35,cx-5+n*.65,.42,cz+9,n%2?'#d39285':'#e6c676');
  }else if(block.type==='pond'){
   const pw=w-9,pd=d-9;add(pw,.11,pd,cx,.36,cz,'#4c9eae');
   for(const s of [-1,1]){add(pw+1,.22,.55,cx,.46,cz+s*(pd/2+.2),'#d1c4a2');add(.55,.22,pd+1,cx+s*(pw/2+.2),.46,cz,'#d1c4a2');}
   for(let n=0;n<8;n++){r(1,3);r(-.35,.35);r(-.4,.4);}
   for(const dx of [-w/2+3,w/2-3])for(const dz of [-d/2+4,d/2-4])tree(cx+dx,cz+dz,.8);
   block.obstacles.push({x:cx,z:cz,hx:pw/2+.3,hz:pd/2+.3,kind:'water'});
   add(3,.14,5,cx,.53,cz+pd/2+1,'#9f8a63');
  }else{
   // An open football field with touchlines, centre circle and goals.
   for(const s of [-1,1]){add(.1,.02,17,cx+s*8,.34,cz,'#e8e6bb');add(16,.02,.1,cx,.34,cz+s*8.5,'#e8e6bb');for(const side of [-1,1])add(.12,2.2,.12,cx+side*2.2,1.4,cz+s*8.5,'#e9dfbd');add(4.5,.12,.12,cx,2.45,cz+s*8.5,'#e9dfbd');}
   add(16,.02,.1,cx,.34,cz,'#e8e6bb');for(let k=0;k<24;k++){const a=k*Math.PI/12;add(.5,.02,.1,cx+Math.cos(a)*2.5,.34,cz+Math.sin(a)*2.5,'#e8e6bb',-a+Math.PI/2);}
   tree(cx-w/2+3,cz-d/2+3,.8);tree(cx+w/2-3,cz+d/2-3,.8);if(w>40)for(const s of [-1,1])for(const dz of [-6,6])tree(cx+s*(w/2-4),cz+dz,r(.7,1));
  }
 }
 // The railway bed, and the crossing over the street to the south.
 if(i===RAIL_BLOCK){
  add(4.8,.3,d,RAIL_X,.3,cz,'#7d766b');for(let z=z0+11.5;z<z0+gz-11;z+=1.7)add(2.7,.12,.34,RAIL_X,.5,z,'#5a4636');for(const s of [-1,1]){add(.12,.16,d,RAIL_X+s*.75,.62,cz,'#9aa3a8');add(.14,.05,22.4,RAIL_X+s*.75,.09,z0,'#aeb6ba');}add(3.6,.03,22,RAIL_X,.075,z0,'#6f6a60');
  for(const s of [-1,1]){const x=RAIL_X+s*7,z=z0+s*10.7;block.cylinders.push({w:.14,h:2.6,d:.14,x,y:1.3,z,c:'#e9e4d2'});add(.9,.22,.06,x,2.7,z,'#d6432f',s*.6);add(.16,.02,10.2,RAIL_X+s*8.4,.085,z0+s*5.4,'#f0eee0');}
  if(rail&&j%3===0){add(2.2,2.6,2.2,RAIL_X+4.6,1.6,z0+13.5,'#c98a4a');add(2.6,.2,2.6,RAIL_X+4.6,3,z0+13.5,'#7a4a35');block.obstacles.push({x:RAIL_X+4.6,z:z0+13.5,hx:1.1,hz:1.1});}
 }
 if(isCircle(i,j)){
  put('cylinders',3.8,.45,3.8,x0,.25,z0,'#d9d2bd');put('cylinders',3.3,.5,3.3,x0,.32,z0,'#7da35c');const kind=(i+j)%3;
  if(kind===0){put('cylinders',1.2,1,1.2,x0,1,z0,'#e7e0cc');for(let k=0;k<8;k++){const a=k*Math.PI/4;add(.5,2.2,.2,x0+Math.sin(a)*.9,2.4,z0+Math.cos(a)*.9,k%2?'#f3efe6':'#f0a8bd',a);}put('leaves',.55,.7,.55,x0,2.5,z0,'#f2c63d');}
  else if(kind===1){put('cylinders',2.2,.6,2.2,x0,.8,z0,'#cfd3cb');put('cylinders',1.9,.1,1.9,x0,1.1,z0,'#5fb0bf');put('cylinders',.25,3,.25,x0,2.2,z0,'#e7e0cc');put('leaves',1,.7,1,x0,3.6,z0,'#a9dbe2');}
  else{add(1.8,1.4,1.8,x0,1.2,z0,'#cfc6ad');for(const s of [-1,0,1])add(.35,4.6-Math.abs(s)*.9,.35,x0+s*.75,4.1-Math.abs(s)*.45,z0,'#b5452f');put('leaves',.6,.6,.6,x0,6.8,z0,'#e8a92d');}
  block.obstacles.push({x:x0,z:z0,hx:2.7,hz:2.7,kind:'island'});
 }
 if(roadworkAt(i,j)){
  const x=x0-9.1;add(3.3,.03,11,x,.08,cz,'#4a4036');add(2.3,.02,8,x,.1,cz,'#2f2923');for(const [dz,s]of [[-3,1],[1,1.4],[4,.8]])put('leaves',1*s,.7*s,1*s,x-.9,.3,cz+dz,'#7a6248');
  for(const s of [-1,1]){for(let q=0;q<4;q++)add(.86,.5,.12,x-1.29+q*.86,1.05,cz+s*6.2,q%2?'#f4efe0':'#e0692c');for(const q of [-1.55,1.55])add(.1,1.2,.1,x+q,.65,cz+s*6.2,'#5a5f60');}put('glows',.3,.3,.3,x,1.5,cz+6.2,'#ffb43d');
  block.obstacles.push({x,z:cz,hx:1.7,hz:6.3,kind:'works'});
 }
 // Pedestrian overbridges have clear road clearance, side stairs and walkable decks.
 if((i===20&&j===19)||(i*7+j*3)%31===0){
  block.bridges=1;add(28.2,.35,3.4,x0,6.1,cz,'#a4aaa2');
  block.surfaces.push({x:x0,z:cz,hx:14.1,hz:1.7,y:6.275});
  for(const s of [-1,1]){
   add(28.2,.12,.12,x0,7.25,cz+s*1.6,'#437e78');
   for(let k=-14;k<=14;k+=1.4)add(.06,1.1,.06,x0+k,6.75,cz+s*1.6,'#437e78');
   const tx=x0+s*12.8;add(.48,6,.48,tx,3,cz-1);block.obstacles.push({x:tx,z:cz-1,hx:.35,hz:.35,kind:'pillar'});
   for(let step=0;step<20;step++){const sy=(step+1)*6.275/20,sz=cz+13.4-step*.62;add(2.2,sy,.64,tx,sy/2,sz,'#afb4a8');block.surfaces.push({x:tx,z:sz,hx:1.1,hz:.33,y:sy,kind:'step'});for(const side of [-1,1])add(.07,1,.07,tx+side*1.05,sy+.5,sz,'#437e78');}
   add(2.2,.3,.6,tx,6.125,cz+1.6);block.cubes.at(-1).c='#afb4a8';block.surfaces.push({x:tx,z:cz+1.6,hx:1.1,hz:.3,y:6.275});
   block.obstacles.push({x:tx,z:cz+7.5,hx:1.1,hz:6.5,kind:'stairs'});
  }
 }
 const seller=sellerAt(i,j);if(seller)block.obstacles.push(sellerObstacle(seller));
 const metro=metroParts(i,j);block.cubes.push(...metro.boxes);block.glows.push(...metro.glows);block.obstacles.push(...metro.obstacles);if(isStation(i,j)){const g=metroGround(j);block.surfaces.push(...g.surfaces);block.obstacles.push(...g.obstacles);block.rails.push(...g.rails);}
 for(let k=14;k<gz-12;k+=36)block.pools.push({w:13,h:13,d:1,rx:-Math.PI/2,x:x0+8.5,y:.13,z:z0+k,lamp:i+':'+j+':'+k});
 block.things=thingsAt(i,j,block.zone,block.type);
 for(const off of [-.45,.45])add(.025,.025,gz,x0+11.35+off,7.5,z0+gz/2+14,'#3f524d');

 if(block.type==='buildings')dressBlock(block,{x0,z0,w:gx,d:gz,zone:block.zone});
 if(!plain)dressStreet(block);
 // Every solid knows its height, so aircraft can clear it or land on it.
 for(const o of block.obstacles){if(o.h!==undefined||['water','tree','seller','works','post','stairs'].includes(o.kind))continue;let h=0;for(const list of [block.cubes,block.glows,block.cylinders,block.leaves])for(const c of list)if(Math.abs(c.x-o.x)<=o.hx+.2&&Math.abs(c.z-o.z)<=o.hz+.2)h=Math.max(h,c.y+c.h*(list===block.leaves?1:.5));if(block.type==='buildings'&&!block.site&&o.hx*o.hz>9&&!block.cylinders.some(c=>c.h>8.5&&Math.abs(c.x-o.x)<=o.hx&&Math.abs(c.z-o.z)<=o.hz)){let deck=0;for(const c of block.cubes)if(c.w*c.d>24&&Math.abs(c.x-o.x)<=1.5&&Math.abs(c.z-o.z)<=1.5)deck=Math.max(deck,c.y+c.h/2);if(deck)h=deck;}o.h=h||3;}
 block.doors=block.doors.filter(d=>!pointBlocked(d.x,d.z,block.obstacles,.36));
 return block;
}
/** What someone on the pavement carries: a basket on the head, a bag, and an umbrella for the rain. */
const cloth=c=>new THREE.MeshStandardMaterial({color:c}),brolly=new THREE.ConeGeometry(.62,.26,8),basket=new THREE.CylinderGeometry(.3,.2,.2,8);
function load(m,n){
 const put=(to,g,c,x,y,z,w=1,h=1,d=1)=>{const o=new THREE.Mesh(g,cloth(c));o.position.set(x,y,z);o.scale.set(w,h,d);to.add(o);return o;};
 if(n%8===3){m.carry='head';put(m.body,basket,'#b98a52',0,1.82,0);for(let k=0;k<3;k++)put(m.body,cube,['#d5432f','#5f9a3f','#e39a2e'][k],(k-1)*.16,1.95,(k%2)*.08,.17,.15,.2);}
 else if(n%3===0){m.carry='bag';put(m.elbows[1],cube,['#d9d2c0','#7a4b38','#3b6f94'][n%9/3|0],0,-.52,.02,.1,.34,.28);}
 if(n%8!==3){m.umbrella=[put(m.body,brolly,['#22272c','#c62f36','#2f6b8f','#4d7a4a'][n%4],-.1,2.02,.12),put(m.body,cube,'#8b9390',-.1,1.62,.12,.025,.8,.025)];for(const u of m.umbrella){u.userData.size=u.scale.clone();u.scale.setScalar(.0001);}}
}
const calm=a=>!a.crash&&!a.reel&&!a.peace&&!a.flee&&!a.fight&&!a.gawk&&!a.errand&&!a.chat;
const between=(h,list)=>{for(let k=1;k<list.length;k++)if(h<=list[k][0]){const [a,u]=list[k-1],[b,v]=list[k];return u+(v-u)*(h-a)/(b-a);}return list.at(-1)[1];};
/** How much of the city is out of doors at this hour: busy mornings and evenings, near-empty streets before dawn. */
export const outdoors=(kind,hour)=>hour===undefined?1:kind==='person'?between(hour,[[0,.28],[2,.12],[4.5,.12],[6,.45],[7.6,1],[20.5,1],[22.5,.6],[24,.28]]):between(hour,[[0,.4],[2,.2],[4.5,.2],[6,.5],[7.6,1],[21,1],[23,.6],[24,.4]]);
const STOPPERS=new Set(['bus','rickshaw','cng']);
export class CityWorld{
 constructor(scene,car,compact=false){this.scene=scene;this.lite=compact;this.chunks=new Map();this.key='';this.obstacles=[];this.actors=[];this.dynamic=[];this.surfaces=[];this.rails=[];this.doors=[];this.slots=[];this.alleys=[];this.away=false;this.sirens=[];this.honks=0;this.rng=Math.random;this.time=0;this.stops=[];this.hour=undefined;this.eye=null;this.jam=1;this.night=0;this.wet=0;this.blockers=[];this.crowd=[];this.rain=0;this.events=[];this.stats={blocks:0,people:0,rickshaws:0,bikes:0};
   this.banks=[];const store=(geometry,material,n,pick,o)=>{const b=new BlockBank(scene,geometry,material,n,pick,o);this.banks.push(b);return b.mesh;},fine=c=>Math.max(c.w,c.h,c.d)<1.9;this.cubes=store(cube,built,34000,b=>b.cubes.filter(c=>!fine(c)&&!waterBox(c)&&!(c.h<.06&&c.y<.4)));store(cube,built,12000,b=>b.cubes.filter(c=>!fine(c)&&!waterBox(c)&&c.h<.06&&c.y<.4),{shadow:false});store(cube,watery('#4c93a4',.05),120,b=>b.cubes.filter(waterBox),{shadow:false});store(plane,contact,2600,grounded,{near:compact?95:190,shadow:false});const flat=c=>c.h<.06&&c.y<.4;this.details=store(cube,built,50000,b=>b.cubes.filter(c=>fine(c)&&!flat(c)),{near:compact?84:165,shadow:!compact});store(cube,built,20000,b=>b.cubes.filter(c=>fine(c)&&flat(c)),{near:compact?84:165,shadow:false});this.neonMaterial=new THREE.MeshBasicMaterial({color:'#ffffff'});this.neons=bank(scene,cube,3000,this.neonMaterial,false);this.bladeBanks=BLADES.map(t=>bank(scene,plane,90,bladeMaterial(t),false));
   this.halo=new THREE.Points(new THREE.BufferGeometry(),new THREE.PointsMaterial({size:10,map:haze(),transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,vertexColors:true,fog:false}));this.halo.frustumCulled=false;this.halo.visible=false;scene.add(this.halo);
   this.streaks=bank(scene,plane,260,new THREE.MeshBasicMaterial({color:'#ffffff',map:haze(),transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}),false);this.streaks.visible=false;this.lights=[];this.cylinders=store(cylinder,colored,3600,b=>b.cylinders);this.leaves=store(leaf,colored,2600,b=>b.leaves);this.signBanks=shopNames.map((name,i)=>bank(scene,plane,300,signMaterial(name,i),false));
   this.glowMaterial=new THREE.MeshStandardMaterial({color:'#ffffff',emissive:'#ffc873',emissiveIntensity:0,roughness:.14,metalness:.25});this.banks.push(...treeBanks(scene,compact?64:112,420),...pieceBanks(scene,compact?66:118,9500,!compact));this.glows=store(cube,this.glowMaterial,9000,b=>b.glows,{shadow:false});
   const soft=haze(),light=(c)=>new THREE.MeshBasicMaterial({color:c,map:soft,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false});
   this.poolMaterial=light('#ffffff');this.pools=bank(scene,plane,520,this.poolMaterial,false);this.beamMaterial=light('#d9c58c');this.beams=bank(scene,plane,90,this.beamMaterial,false);
   this.floodMaterial=new THREE.MeshStandardMaterial({color:'#5d7a7c',transparent:true,opacity:0,roughness:.08,metalness:.35,depthWrite:false});this.floods=bank(scene,plane,60,this.floodMaterial,false);
   this.poles=bank(scene,cube,800);this.lamps=bank(scene,cube,800,new THREE.MeshBasicMaterial({color:'#ffffff'}),false);this.lampKeys=[];
   this.roadMaterial=painted(new THREE.MeshStandardMaterial({color:'#686a67',roughness:1}),'road');
   const roads=bank(scene,cube,85,this.roadMaterial,false),items=[];const mid=(WORLD_MIN+WORLD_MAX)/2;
   for(const v of ROAD_CENTERS){items.push({w:ROAD_WIDTH,h:.08,d:CITY_SPAN,x:v,y:.01,z:mid});items.push({w:CITY_SPAN,h:.09,d:ROAD_WIDTH,x:mid,y:.02,z:v});}fill(roads,items);
   const ground=new THREE.Mesh(new THREE.PlaneGeometry(CITY_SPAN+150,CITY_SPAN+150),new THREE.MeshStandardMaterial({color:'#9b9f81',roughness:1}));ground.rotation.x=-Math.PI/2;ground.position.set(mid,-.08,mid);ground.receiveShadow=true;scene.add(ground);
   // The city wall, open at the bridge, the jetties, the airport road and the railway.
   const walls=[],stretch=(gaps,make)=>{let from=WORLD_MIN;for(const [a,b]of [...gaps,[WORLD_MAX,WORLD_MAX]]){if(a>from)walls.push(make((a+from)/2,a-from));from=b;}},c='#a3a28a',track=[[RAIL_X-4,RAIL_X+4]];
   stretch([...JETTIES.map(z=>[z-6,z+6]),[-9,9]].sort((a,b)=>a[0]-b[0]),(m,l)=>({w:.4,h:1.2,d:l,x:WORLD_MIN,y:.6,z:m,c}));stretch([[-11,11]],(m,l)=>({w:.4,h:1.2,d:l,x:WORLD_MAX,y:.6,z:m,c}));for(const z of [WORLD_MIN,WORLD_MAX])stretch(track,(m,l)=>({w:l,h:1.2,d:.4,x:m,y:.6,z,c}));
   fill(bank(scene,cube,walls.length),walls);
   const counts=compact?{person:34,rickshaw:12,bike:12,cng:4,car:8,gt:2,storm:1,bus:3,moto:4,leguna:2,ambulance:1}:{person:64,rickshaw:18,bike:18,cng:6,car:15,gt:5,storm:3,bus:5,moto:7,leguna:3,ambulance:1};
   const shirts=['#bd684f','#5d8e9b','#d0be81','#98749e','#579782','#d7d0bc'];
   for(const [kind,count]of Object.entries(counts))for(let n=0;n<count;n++){const paint=kind==='person'||kind==='bike'?shirts[n%6]:kind==='rickshaw'?['#43957c','#528ca2','#a05d78'][n%3]:kind==='car'?['#d0bb8b','#819caa','#b4554d','#b4bab0'][n%4]:kind==='gt'?['#f36b35','#e8c14c','#c62f36','#2f7f68','#e9e6da'][n%5]:kind==='storm'?['#263a63','#22272c','#8a4f8f'][n%3]:kind==='bus'?['#b8443a','#2f6f92','#3f8a55'][n%3]:kind==='moto'?['#b5342f','#24527a','#2b2f33'][n%3]:kind==='leguna'?['#2d6f9e','#3f8a55','#b8703a'][n%3]:kind==='ambulance'?'#f1f3ee':'#327963';const model={person:personModel,bike:bicycleModel,rickshaw:rickshawModel,car:carModel,gt:supercarModel,storm:supercarModel,bus:busModel,cng:cngModel,moto:motoModel,leguna:legunaModel,ambulance:ambulanceModel}[kind](paint);if(kind==='person'){load(model,n);if(n%5<3)cloak(model,n);}const actor={...model,kind,paint,phase:this.rng()*6,plan:null,pose:null,crash:null,tier:(n+.5)/count};actor.group.rotation.order='YXZ';actor.rest=[];actor.group.traverse(o=>actor.rest.push({o,p:o.position.clone(),q:o.quaternion.clone(),s:o.scale.clone()}));this.spawn(actor,car,false);actor.group.visible=false;scene.add(actor.group);this.actors.push(actor);}
   // A small randomised group on the starting street makes the additions visible immediately.
   for(const [kind,along,sign]of [['person',6,-1],['person',24,1],['rickshaw',-12,-1],['bike',0,1],['car',-35,-1]]){const a=this.actors.find(a=>a.kind===kind&&!a.startPlaced);a.startPlaced=true;Object.assign(a.plan,{axis:'z',road:20,along:along+this.rng()*5,sign});if(kind==='car')a.plan.speed=4.5;a.pose=actorPose(a.plan);}
   // Every fourth walker has company.
   const folk=this.actors.filter(a=>a.kind==='person');folk.forEach((a,n)=>{a.rank=n;if(n>7&&n%4===1&&!a.startPlaced){a.friend=folk[n-1];a.tier=a.friend.tier;}});
   this.batches=new Batches(scene,this.actors);
   this.updateDistrict(car.x,car.z);this.update(0,car);
 }
 /** People keep to either side of the pavement, in both directions, each at their own pace. */
 manner(plan){if(plan.kind==='person'){const back=this.rng()<.45;plan.base=back?-(12.3+this.rng()*.2):11.75+this.rng()*.2;plan.lane=plan.base;plan.speed=.8+this.rng()*.85;}return plan;}
 /** Two friends side by side, talking as they go. */
 beside(a,dt){
  const b=a.friend,p=b.pose;a.pose={x:p.x+Math.cos(p.yaw)*.62,z:p.z-Math.sin(p.yaw)*.62,yaw:p.yaw};a.v=b.v;a.velocity=b.velocity||{x:0,z:0};a.plan={...b.plan};a.group.position.set(a.pose.x,.22,a.pose.z);a.group.rotation.set(0,p.yaw,0);a.phase=b.phase+.5;
  const t=this.time*.6+a.rank,mine=Math.sin(t)>0;if(b.v>.05)stride(a,a.phase,.44);else stand(a);this.carryOn(a);a.face.rotation.y=mine?-.75:-.35;b.face.rotation.y=mine?.35:.75;const s=mine?a:b;if(!s.carry&&!this.umbrellas){s.arms[1].rotation.x=-.5+Math.sin(this.time*3+a.rank)*.3;s.elbows[1].rotation.x=-1.05+Math.sin(this.time*3.9)*.3;}
 }
 /** Arms that are busy holding something do not swing. */
 carryOn(a){
  if(a.carry==='head'){a.arms[0].rotation.x=-2.75;a.elbows[0].rotation.x=-.45;}else if(a.carry==='bag'){a.arms[1].rotation.x*=.25;a.elbows[1].rotation.x=-.05;}
  if(a.umbrella){const up=this.umbrellas;for(const u of a.umbrella){up?u.scale.copy(u.userData.size):u.scale.setScalar(.0001);}if(up){a.arms[0].rotation.x=-.75;a.elbows[0].rotation.x=-1.5;}}
 }
 restore(actor){actor.crash=actor.reel=actor.peace=null;actor.dead=0;actor.burnt=actor.empty=actor.fire=false;actor.cinder=undefined;actor.shots=0;if(actor.kind==='person'&&actor.legs)upright(actor);for(const state of actor.rest||[]){state.o.position.copy(state.p);state.o.quaternion.copy(state.q);state.o.scale.copy(state.s);}}
 spawn(actor,car,far){this.restore(actor);actor.chat=null;actor.asleep=false;actor.errand=null;actor.inside=false;actor.hold=0;actor.dwell=0;actor.served=null;actor.flee=null;actor.fight=null;actor.reel=null;actor.peace=null;actor.offset=null;actor.hp=3;actor.wait=0;actor.pass=0;actor.turn=null;actor.stuck=0;actor.yield=0;actor.shift=0;actor.goal=undefined;actor.v=undefined;actor.swing=0;actor.gawk=null;actor.idle=null;for(let n=0;n<30;n++){const plan=this.manner(makeActorPlan(actor.kind,car,this.rng,far)),stop=far&&n<8&&STOPPERS.has(actor.kind)&&this.stops.length&&this.rng()<.5&&this.stops[Math.floor(this.rng()*this.stops.length)];if(stop&&stop.kinds.includes(actor.kind))Object.assign(plan,{axis:'z',sign:1,road:stop.road,along:Math.max(WORLD_MIN+6,stop.along-70-this.rng()*50)});const pose=actorPose(plan);if(Math.hypot(pose.x-car.x,pose.z-car.z)<9)continue;const e=this.eye;if(far&&e&&n<22){const dx=pose.x-e.x,dz=pose.z-e.z,d=Math.hypot(dx,dz);if(d<150&&(dx*Math.sin(e.yaw)+dz*Math.cos(e.yaw))>d*.55)continue;}if(this.actors.some(a=>a!==actor&&a.pose&&Math.hypot(a.pose.x-pose.x,a.pose.z-pose.z)<(actor.kind==='person'?3:HALF[a.kind]+HALF[actor.kind]+2)))continue;actor.plan=plan;actor.pose=pose;return;}actor.plan=makeActorPlan(actor.kind,car,this.rng,true);actor.pose=actorPose(actor.plan);}
 /** At speed, work out the blocks that will soon come into sight, one at a time, so that crossing a street does not stall the game. */
 foresee(f){const v=Math.abs(f.speed||0);if(v<9||(this.beat=(this.beat||0)+1)%3)return;const a=(f.yaw||0)+(f.speed<0?Math.PI:0),far=Math.max(34,v*1.5),x=f.x+Math.sin(a)*far,z=f.z+Math.cos(a)*far;if(x<WORLD_MIN||x>WORLD_MAX||z<WORLD_MIN||z>WORLD_MAX)return;this.ahead??=new Map();for(const b of visibleBlocks(x,z))if(!this.chunks.has(b.key)&&!this.ahead.has(b.key)){if(this.ahead.size>24)this.ahead.delete(this.ahead.keys().next().value);this.ahead.set(b.key,makeBlock(b.i,b.j));return;}}
 updateDistrict(x,z){const key=blockIndex(x)+':'+blockIndex(z);if(key===this.key)return false;this.key=key;const visible=visibleBlocks(x,z),keep=new Set(visible.map(b=>b.key));for(const k of this.chunks.keys())if(!keep.has(k))this.chunks.delete(k);for(const b of visible)if(!this.chunks.has(b.key)){this.chunks.set(b.key,this.ahead?.get(b.key)||makeBlock(b.i,b.j));this.ahead?.delete(b.key);}const pools=[],floods=[],neons=[],blades=BLADES.map(()=>[]),signs=shopNames.map(()=>[]);this.obstacles.length=0;this.surfaces.length=0;this.rails.length=0;this.doors.length=0;this.slots.length=0;this.alleys.length=0;this.stats.parks=0;this.stats.ponds=0;this.stats.fields=0;this.stats.bridges=0;for(const b of this.chunks.values()){pools.push(...b.pools);if(b.neons){neons.push(...b.neons);for(const q of b.blades)blades[q.type].push(q);}if(lowStreet(b.i,b.j))floods.push({w:ROAD_WIDTH,h:24,d:1,rx:-Math.PI/2,x:ROAD_CENTERS[b.i],y:.17,z:midOf(b.j)});for(const s of b.signs)signs[s.type].push(s);this.obstacles.push(...b.obstacles);this.surfaces.push(...b.surfaces);this.rails.push(...b.rails);this.doors.push(...b.doors);this.slots.push(...b.slots);if(b.alley)this.alleys.push(b.alley);if(b.type==='park')this.stats.parks++;if(b.type==='pond')this.stats.ponds++;if(b.type==='field')this.stats.fields++;this.stats.bridges+=b.bridges;}this.look(true);this.signBanks.forEach((m,i)=>fill(m,signs[i]));fill(this.neons,neons.slice(0,3000));this.bladeBanks.forEach((m,i)=>fill(m,blades[i].slice(0,90)));this.poolList=pools;this.bladeList=blades.flat();this.relight();fill(this.floods,floods);this.placeSignals();this.stats.blocks=visible.length;return true;}

 /** Leaves in winter, petals in spring. */
 setSeason(s){for(const b of this.banks)if(b.kind==='litter')b.on=s.leaves>.3;else if(b.kind==='petals')b.on=s.petals>0;this.look(true);}
 /** How far small things are drawn, as a share of the usual distance. */
 setReach(k){for(const b of this.banks){b.full??=[b.near,b.from];b.near=b.full[0]*k;b.from=b.full[1]>0?b.full[1]*k:b.full[1];}this.look(true);}
 /** Send the blocks that can be seen from where the player looks. */
 look(force=false){if(!force&&!moved(this.lookedFrom,this.eye))return;if(!force&&!this.eye)return;this.lookedFrom=this.eye?{...this.eye}:null;const list=inFront(this.chunks,this.eye);for(const b of this.banks)b.show(list);}
 /** Lay out the pools of light again, leaving out lamps that have been knocked down. */
 relight(dark=this.dark){this.dark=dark;const pools=this.poolList.filter(p=>!dark?.includes(p.lamp)),blades=this.bladeList;this.light(pools,blades);fill(this.pools,pools.map(p=>({...p,w:p.w*1.35,h:p.h*1.35,c:'#e09a48'})).concat(blades.map(b=>({w:9,h:9,d:1,rx:-Math.PI/2,x:b.x+Math.sin(b.ry-Math.PI/2)*1.6,y:.27,z:b.z+Math.cos(b.ry-Math.PI/2)*1.6,c:b.c}))).slice(0,520));}
 surfaceHeight(x,z,current=0){let y=.22;for(const s of this.surfaces)if(Math.abs(x-s.x)<=s.hx&&Math.abs(z-s.z)<=s.hz&&s.y<=current+.4)y=Math.max(y,s.y);return y;}
 impact(contact){const a=contact.obstacle.actor;if(!a||contact.speed<.3||(a.crash&&a.crash.age<.65))return null;if(a.turn){a.plan=a.turn.plan;a.turn=null;}
  const previous=a.crash,normal=contact.normal,amount=contact.impulse/contact.mass,at=contact.point||a.pose,now=a.v??a.plan.speed;
  a.crash={age:0,vx:(previous?previous.vx:Math.sin(a.pose.yaw)*now)-normal.x*amount,vz:(previous?previous.vz:Math.cos(a.pose.yaw)*now)-normal.z*amount,force:contact.speed,amount,fall:Boolean(contact.fallen||previous?.fall),flip:previous?.flip||false,broken:Boolean(contact.broken||previous?.broken),side:normal.x*Math.cos(a.pose.yaw)-normal.z*Math.sin(a.pose.yaw)>0?-1:1};a.gawk=null;a.idle=null;
  const c=a.crash;
  // A blow away from the middle turns the vehicle round as well as pushing it.
  c.spin=a.kind==='person'?0:(previous?.spin||0)+spinFrom(at.x-a.pose.x,at.z-a.pose.z,normal,contact.impulse,contact.mass,WIDTH[a.kind],HALF[a.kind]);
  a.group.updateMatrixWorld(true);const push=Math.min(amount*.72,10),flight=(node,wide=0)=>({p:node.getWorldPosition(new THREE.Vector3()),vx:-normal.x*push+(this.rng()-.5)*wide,vz:-normal.z*push+(this.rng()-.5)*wide,vy:Math.min(6.5,contact.speed*.36)});if(a.rider&&c.fall)c.riderFlight=flight(a.rider.group,2.4);if(c.broken)c.wheelFlights=a.wheels.map(w=>flight(w,4));
  if(c.fall&&(a.kind==='person'||a.kind==='bike'||a.kind==='moto')){const t=thrown(a.kind,amount),v=Math.hypot(c.vx,c.vz)||1,out=Math.min(t.out,v);c.vx*=out/v;c.vz*=out/v;c.air=toss(t.up,c.side*t.turn,a.kind==='person'?0:.3);}
  else if(TIP[a.kind]&&amount>TIP[a.kind]*.72&&!previous?.flip){const tip=TIP[a.kind],turn=amount>tip*1.3?Math.PI:amount>tip?Math.PI/2:0;c.flip=turn>0;c.air=toss(Math.min(5.8,amount*.36),c.side*turn,turn?.25:.4);}
  if(MASS[a.kind]<600&&a.kind!=='person'){const v=Math.hypot(c.vx,c.vz);if(v>14){c.vx*=14/v;c.vz*=14/v;}}
  if(contact.speed>5)this.gather(a.pose);
  if(a.crash.broken&&!previous?.broken)this.stats.broken=(this.stats.broken||0)+1;
  this.stats.collisions=(this.stats.collisions||0)+1;
  return {actor:a,kind:a.kind,broken:a.crash.broken,fallen:a.crash.fall,flipped:a.crash.flip,amount,speed:contact.speed};
 }
 /** Passers-by come over to see what happened; some film it. */
 gather(p){let n=0;for(const a of this.actors){if(n>=5)break;if(a.kind!=='person'||!calm(a))continue;const d=Math.hypot(a.pose.x-p.x,a.pose.z-p.z);if(d<5||d>30||this.rng()<.25)continue;a.offset=null;a.gawk={x:p.x,z:p.z,until:this.time+11+this.rng()*8,near:4+this.rng()*2.4,film:this.rng()<.45};n++;}return n;}
 updateCrash(a,dt){const c=a.crash;c.age+=dt;const nx=a.pose.x+c.vx*dt,nz=a.pose.z+c.vz*dt;
  if(!pointBlocked(nx,a.pose.z,this.obstacles,.55))a.pose.x=nx;else{this.wallHit(a,Math.abs(c.vx));c.vx*=-.2;c.spin*=.4;}
  if(!pointBlocked(a.pose.x,nz,this.obstacles,.55))a.pose.z=nz;else{this.wallHit(a,Math.abs(c.vz));c.vz*=-.2;c.spin*=.4;}
  const flying=c.air&&!c.air.landed,pace=Math.hypot(c.vx,c.vz),drag=flying||!pace?1:Math.max(0,1-friction(c.vx,c.vz,a.pose.yaw,c.flip||c.fall)*dt/pace);if(a.kind!=='person'){a.pose.yaw+=c.spin*dt;c.spin*=Math.exp(-(flying?.2:2.4)*dt);}const down=c.air&&stepToss(c.air,dt);if(down&&a.kind==='person'&&c.fall)this.events.push({type:'thud',x:a.pose.x,z:a.pose.z,force:c.force,actor:a});if(down&&TALL[a.kind]&&a.kind!=='person')this.events.push({type:'landed',force:c.air.up});c.vx*=drag;c.vz*=drag;
  const t=c.age,fall=1-Math.exp(-t*7);
  a.group.position.set(a.pose.x,.08,a.pose.z);a.group.rotation.y=a.pose.yaw;
  if(a.kind==='bike'){
   const pose=c.air&&tossPose(c.air,.5);a.group.rotation.z=pose?pose.roll:c.side*fall*.28;if(pose)a.group.position.y=.08+pose.y;a.group.updateMatrixWorld(true);
   if(c.broken){a.wheels.forEach((wheel,i)=>{const f=c.wheelFlights[i],k=(1-Math.exp(-2*t))/2,position=new THREE.Vector3(f.p.x+f.vx*k+(i?1:-1)*k,f.p.y+f.vy*t-4.905*t*t,f.p.z+f.vz*k+(i?1:-1)*k);position.y=Math.max(.13,position.y);const inverse=a.group.quaternion.clone().invert();wheel.position.copy(position.sub(a.group.position).applyQuaternion(inverse));const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(t*2,a.pose.yaw,c.side*Math.min(t*3,Math.PI/2)));wheel.quaternion.copy(inverse.multiply(q));});
    for(const part of a.frame||[])part.rotation.z+=dt*(t<.4?c.side*.8:0);
   }
  }
  if(a.kind==='moto'){const pose=c.air&&tossPose(c.air,.6);a.group.rotation.z=pose?pose.roll:c.side*fall*.2;if(pose)a.group.position.y=.08+pose.y;}
  if(a.kind==='person'&&c.fall){const f=c.tumble??=falling({yaw:a.pose.yaw,vx:c.vx,vz:c.vz,shot:Boolean(c.shot),rng:this.rng});const low=ROAD_CENTERS.some(v=>Math.abs(a.pose.x-v)<ROAD_WIDTH/2||Math.abs(a.pose.z-v)<ROAD_WIDTH/2)?.13:0;a.group.position.y=.22-low*Math.min(1,c.age*2)+(c.air?tossPose(c.air,0).y:0)*(f.shot?.2:1)+lay(a,f,c.age,{yaw:a.pose.yaw,air:c.air});}
  else if(a.kind==='person'){a.group.rotation.z=c.side*.3*Math.sin(Math.min(1,t*2.2)*Math.PI);stride(a,t*9,Math.exp(-t*2)*.6);}
  if(a.rider&&c.fall){
   const rider=a.rider,f=c.riderFlight,k=(1-Math.exp(-2.2*t))/2.2;
   const position=new THREE.Vector3(f.p.x+f.vx*k,Math.max(.22,f.p.y+f.vy*t-4.905*t*t),f.p.z+f.vz*k);
   if(position.y<=.22&&!c.thud&&t>.1){c.thud=true;this.events.push({type:'thud',x:position.x,z:position.z,force:c.force,actor:a});}
   const inverse=a.group.quaternion.clone().invert();
   const tumble=c.riderFall??=falling({yaw:a.pose.yaw,vx:f.vx,vz:f.vz,rng:this.rng});position.y+=lay(rider,tumble,t,{yaw:a.pose.yaw,air:{time:.55,turn:Math.PI/2}});rider.group.position.copy(position.sub(a.group.position).applyQuaternion(inverse));rider.group.quaternion.premultiply(inverse);
  }
  if(HEAVY.has(a.kind)||a.kind==='cng'||a.kind==='rickshaw'){if(c.air){const pose=tossPose(c.air,TALL[a.kind]);a.group.position.y=.08+pose.y;a.group.rotation.z=pose.roll;a.group.rotation.x=pose.pitch;}if(!c.flip)a.group.rotation.z+=Math.sin(t*14)*Math.exp(-t*3)*Math.min(.14,c.amount*.016);}
 }
 wallHit(a,speed){if(speed>3.5&&a.kind!=='person'&&a.kind!=='bike')this.events.push({type:'smash',x:a.pose.x,z:a.pose.z,force:speed,kind:a.kind,paint:a.paint});}
 /** Shoved vehicles run into whatever is in their way and pass the push on. */
 chain(focus){
  for(const a of this.actors){
   const c=a.crash,b=body(a),pace=Math.hypot(b.vx,b.vz);if(a.kind==='person'||pace<1.4||c?.air&&!c.air.landed&&c.air.up>3)continue;
   if(focus.onFoot&&(focus.y||0)<2.2&&!(c&&c.age<.05)){const t=touching({x:focus.x,z:focus.z,yaw:0,hx:.3,hz:.3},b);if(t){const closing=-((-b.vx)*t.normal.x+(-b.vz)*t.normal.z);if(closing>1.6)this.events.push({type:'struck',x:a.pose.x,z:a.pose.z,normal:t.normal,speed:closing,kind:a.kind,actor:a});}}
   if(!c||pace<2||c.age<.03)continue;
   for(const o of this.actors){if(o===a||o.crash&&o.crash.age<.65)continue;const q=body(o),t=touching(b,q);if(!t)continue;const e=exchange(b,q,t.normal);if(e.closing<1)continue;
    const light=o.kind==='person'||o.kind==='bike'||o.kind==='moto',done=this.impact({obstacle:{actor:o},normal:t.normal,point:t.point,speed:e.closing,impulse:e.impulse,mass:q.mass,fallen:light&&e.closing>2.4||o.kind==='rickshaw'&&e.closing>8,broken:o.kind==='bike'&&e.closing>4});if(!done)continue;
    c.vx+=t.normal.x*e.impulse/b.mass;c.vz+=t.normal.z*e.impulse/b.mass;this.stats.chains=(this.stats.chains||0)+1;this.events.push({type:'smash',x:t.point.x,z:t.point.z,force:e.closing,kind:o.kind,paint:o.paint,fallen:done.fallen,normal:t.normal,actor:o});break;}
  }
 }
 /** Onlookers walk up, stop at a distance and watch. */
 watch(a,dt,focus){
  const g=a.gawk;if(g.angry){const c=g.car;if(this.time>g.until||c.crash||focus&&Math.hypot(focus.x-c.pose.x,focus.z-c.pose.z)>16){g.back=true;}if(g.back){g.x=c.pose.x;g.z=c.pose.z;g.near=1.7;g.until=this.time+1;g.left=(g.left??5)-1/30;if(c.crash||g.left<0||Math.hypot(a.pose.x-g.x,a.pose.z-g.z)<1.9){c.hold=0;this.spawn(a,focus,true);return;}}else{c.hold=this.time+1;g.x=focus.x;g.z=focus.z;}}
  const p=a.pose,dx=g.x-p.x,dz=g.z-p.z,d=Math.hypot(dx,dz);if(this.time>g.until){a.gawk=null;this.rejoin(a);return;}p.yaw+=YAW(Math.atan2(dx,dz),p.yaw)*Math.min(1,dt*6);
  let v=d>g.near?1.9:0;if(v){const x=p.x+dx/d*v*dt,z=p.z+dz/d*v*dt;if(pointBlocked(x,z,this.obstacles)||!g.angry&&!onRoad(p.x,p.z)&&onRoad(x,z)||this.actors.some(o=>o!==a&&o!==g.car&&!o.crash&&Math.hypot(o.pose.x-x,o.pose.z-z)<(o.kind==='person'?.7:2)))v=0;else{p.x=x;p.z=z;}}
  a.velocity={x:0,z:0};a.phase+=pace(v)*dt;a.group.position.set(p.x,.22,p.z);a.group.rotation.set(0,p.yaw,0);if(v)stride(a,a.phase,.5);else{stand(a);if(g.angry&&!g.back){const t=this.time*5;a.arms[0].rotation.x=-1.35+Math.sin(t)*.4;a.elbows[0].rotation.x=-.35;a.arms[1].rotation.x=-1+Math.cos(t*.8)*.5;a.elbows[1].rotation.x=-.7;a.body.rotation.x=.12;}else if(g.film){a.arms[0].rotation.x=-1.25;a.elbows[0].rotation.x=-.75;}else{a.arms[1].rotation.x=-.5+Math.sin(this.time*4+a.phase)*.35;a.elbows[1].rotation.x=-1.1;}a.face.rotation.y=Math.sin(this.time*.8+a.phase)*.3;}
 }
 /** After a knock the other driver gets out, walks up and has a word. */
 scold(car){
  if(car.hold>this.time||car.crash?.fall)return null;const p=car.pose,a=this.actors.filter(q=>q.kind==='person'&&!q.friend&&calm(q)).sort((m,n)=>Math.hypot(n.pose.x-p.x,n.pose.z-p.z)-Math.hypot(m.pose.x-p.x,m.pose.z-p.z))[0];if(!a)return null;
  this.restore(a);a.asleep=false;a.offset=a.idle=null;const c=Math.cos(p.yaw),s=Math.sin(p.yaw),w=WIDTH[car.kind]+.5;for(const k of [1,-1]){const x=p.x+c*w*k,z=p.z-s*w*k;if(pointBlocked(x,z,this.obstacles))continue;a.pose={x,z,yaw:p.yaw};car.hold=this.time+2;a.gawk={x,z,until:this.time+9,near:1.75,angry:true,car};return a;}return null;
 }
 /** Standing with the player: face them, listen, and show how the talk is going. */
 converse(a,dt,focus){
  const c=a.chat,p=a.pose;if(this.time>c.until||Math.hypot(focus.x-p.x,focus.z-p.z)>6){this.rejoin(a);return;}a.velocity={x:0,z:0};a.v=0;p.yaw+=YAW(Math.atan2(focus.x-p.x,focus.z-p.z),p.yaw)*Math.min(1,dt*8);a.group.position.set(p.x,.22,p.z);a.group.rotation.set(0,p.yaw,0);stand(a);gesture(a,c,this.time);this.carryOn(a);
 }
 /** Someone on the pavement goes in at a door and comes out again a little later. */
 visit(a,dt){
  const e=a.errand,p=a.pose;a.velocity={x:0,z:0};if(a.inside){if(this.time<e.until)return;a.inside=false;e.out=true;p.yaw=e.door.yaw;}
  const to=e.out?e.from:e.door,dx=to.x-p.x,dz=to.z-p.z,d=Math.hypot(dx,dz);if(d<.25){if(e.out){this.rejoin(a);return;}a.inside=true;e.until=this.time+7+this.rng()*16;a.group.position.y=-90;return;}
  const v=1.25;p.x+=dx/d*v*dt;p.z+=dz/d*v*dt;p.yaw+=YAW(Math.atan2(dx,dz),p.yaw)*Math.min(1,dt*7);a.velocity={x:dx/d*v,z:dz/d*v};a.phase+=pace(v)*dt;a.group.position.set(p.x,.22,p.z);a.group.rotation.set(0,p.yaw,0);stride(a,a.phase,.44);this.carryOn(a);
 }
 /** Overhead signals on the far side of every loaded junction, for left-hand traffic. */
 placeSignals(){
  const poles=[],lamps=[];this.lampKeys.length=0;
  for(const b of this.chunks.values()){const x=ROAD_CENTERS[b.i],z=ROAD_CENTERS[b.j];
   for(const [axis,s]of [['z',1],['z',-1],['x',1],['x',-1]]){
    const at=(across,y,along)=>axis==='z'?{x:x+s*across,y,z:z+s*along}:{x:x+s*along,y,z:z-s*across},turned=axis==='x';
    poles.push({w:.16,h:5.9,d:.16,...at(11.7,2.95,12.4),c:'#4f5f5b'},{w:turned?.12:6,h:.12,d:turned?6:.12,...at(8.8,5.8,12.4),c:'#4f5f5b'},{w:turned?.3:.52,h:1.5,d:turned?.52:.3,...at(6,5.25,12.4),c:'#1d2625'});
    ['red','yellow','green'].forEach((c,k)=>{lamps.push({w:turned?.1:.34,h:.36,d:turned?.34:.1,...at(6,5.7-k*.45,12.21),c:SIGNAL_COLORS.off});this.lampKeys.push({axis,ix:b.i,iz:b.j,c});});
   }}
  fill(this.poles,poles);fill(this.lamps,lamps);this.lightSignals();
 }
 /** Where light hangs in the air: halos round lamps and signs, and what they leave on a wet road. */
 light(pools,blades){
  this.lights=[...pools.map(p=>({x:p.x+1.9,y:7.5,z:p.z,c:'#ffc27a',road:p.x})),...blades.map(b=>({x:b.x,y:b.y,z:b.z,c:b.c,road:b.x}))].slice(0,420);
  const p=new Float32Array(this.lights.length*3),c=new Float32Array(this.lights.length*3);this.lights.forEach((l,i)=>{p.set([l.x,l.y,l.z],i*3);const k=color(l.c);c.set([k.r,k.g,k.b],i*3);});const g=this.halo.geometry;g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('color',new THREE.BufferAttribute(c,3));
 }
 /** Turn the reflections towards the eye. */
 shimmer(eye){
  const k=this.night*Math.max(0,this.wet-.15);this.streaks.visible=k>.03;if(!this.streaks.visible)return;this.streaks.material.opacity=Math.min(.55,k*.6);let n=0;
  for(const l of this.lights){const dx=eye.x-l.x,dz=eye.z-l.z,d=Math.hypot(dx,dz);if(d>105||n>=260)continue;const t=l.y/(l.y+Math.max(1,eye.y)),x=l.x+dx*t,z=l.z+dz*t;transform.position.set(x,.13,z);transform.rotation.set(-Math.PI/2,0,Math.atan2(dx,dz),'XYZ');transform.scale.set(1.5,Math.min(17,4+d*.16),1);transform.updateMatrix();this.streaks.setMatrixAt(n,transform.matrix);this.streaks.setColorAt(n++,color(l.c));}
  this.streaks.count=n;this.streaks.instanceMatrix.needsUpdate=true;if(this.streaks.instanceColor)this.streaks.instanceColor.needsUpdate=true;
 }
 lightSignals(){this.lampKeys.forEach((k,i)=>this.lamps.setColorAt(i,color(SIGNAL_COLORS[signalState(k.axis,k.ix,k.iz,this.time)===k.c?k.c:'off'])));if(this.lamps.instanceColor)this.lamps.instanceColor.needsUpdate=true;}
 setEnvironment({night,wet,jam,rain=0,hour,mist=0}){this.hour=hour;this.rain=rain;this.night=night;this.wet=wet;this.jam=jam;this.glowMaterial.emissiveIntensity=night*1.5;const on=.34+night*1.5;this.neonMaterial.color.setScalar(on);for(const m of this.bladeBanks)m.material.color.setScalar(.6+night*.75);for(const m of this.signBanks)m.material.emissiveIntensity=night*.62;this.halo.visible=night>.05;this.halo.material.opacity=Math.min(1,night*(.5+wet*.2+mist*.35));this.halo.material.size=10+mist*7;this.poolMaterial.opacity=night*.62;this.beamMaterial.opacity=night*.42;this.floodMaterial.opacity=wet*.8;this.floods.visible=wet>.02;this.pools.visible=this.beams.visible=night>.02;this.roadMaterial.roughness=1-wet*.55;this.roadMaterial.color.set('#686a67').multiplyScalar(1-wet*.3);}
 /** Put a wandering or shoved actor back on its nearest lane, easing across the gap. */
 rejoin(a){const p=a.pose;if(a.turn){a.plan=a.turn.plan;a.turn=null;}if(a.kind==='person'){const best=['z','x'].flatMap(axis=>[1,-1].map(sign=>{const plan={...a.plan,axis,sign,along:axis==='z'?p.z:p.x,road:Math.max(1,Math.min(38,roadIndex(axis==='z'?p.x:p.z)))},at=actorPose(plan);return {plan,d:Math.hypot(at.x-p.x,at.z-p.z)};})).sort((m,n)=>m.d-n.d)[0];a.plan=best.plan;}else a.plan.along=a.plan.axis==='z'?p.z:p.x;
  this.restore(a);const lane=actorPose(a.plan);a.offset={x:p.x-lane.x,z:p.z-lane.z};a.swing=YAW(p.yaw,lane.yaw);a.v=0;a.gawk=null;a.idle=null;a.flee=null;a.fight=null;a.errand=null;a.chat=null;}
 panic(x,z,radius,time=6){let n=0;for(const a of this.actors)if(a.kind==='person'&&!a.crash&&!a.fight&&!a.reel&&!a.peace&&!a.inside&&!(a.gawk&&radius<30)&&Math.hypot(a.pose.x-x,a.pose.z-z)<radius){a.errand=null;a.flee={until:this.time+time+this.rng()*2,x,z};a.offset=null;a.gawk=null;n++;}return n;}
 nearestVehicle(x,z,radius){let best=null,d=radius;for(const a of this.actors){if(a.kind==='person'||a.burnt||a.fire||a.crash?.broken||a.crash?.fall||a.crash?.flip)continue;const r=Math.max(0,Math.hypot(a.pose.x-x,a.pose.z-z)-Math.max(0,HALF[a.kind]-1.8));if(r<d){d=r;best=a;}}return best;}
 /** The driver gets out and runs; the vehicle leaves the traffic pool and becomes the player's. */
 takeVehicle(a,focus,pulled=null){
  const taken={kind:a.kind,color:a.paint,x:a.pose.x,z:a.pose.z,yaw:a.pose.yaw};
  const driver=pulled||this.actors.filter(p=>p.kind==='person'&&!p.fight).sort((p,q)=>Math.hypot(q.pose.x-focus.x,q.pose.z-focus.z)-Math.hypot(p.pose.x-focus.x,p.pose.z-focus.z))[0];
  if(driver&&!pulled){this.restore(driver);driver.asleep=driver.inside=false;driver.errand=null;const side=(focus.x-taken.x)*Math.cos(taken.yaw)-(focus.z-taken.z)*Math.sin(taken.yaw)>0?-1:1;driver.offset=null;driver.pose={x:taken.x+Math.cos(taken.yaw)*side*2.4,z:taken.z-Math.sin(taken.yaw)*side*2.4,yaw:taken.yaw};driver.flee={until:this.time+9,x:taken.x,z:taken.z};}
  this.spawn(a,focus,true);return {...taken,driver};
 }
 /** The driver comes out of the door head first, and lands on the road. */
 pullDriver(a,side){
  const p=a.pose,driver=this.actors.filter(q=>q.kind==='person'&&!q.fight&&!q.crash).sort((m,n)=>Math.hypot(n.pose.x-p.x,n.pose.z-p.z)-Math.hypot(m.pose.x-p.x,m.pose.z-p.z))[0];if(!driver)return null;
  this.restore(driver);driver.asleep=driver.inside=false;driver.errand=null;driver.offset=driver.gawk=driver.idle=driver.flee=driver.errand=null;const c=Math.cos(p.yaw)*side,s=-Math.sin(p.yaw)*side;driver.pose={x:p.x+c*(WIDTH[a.kind]+.45)-Math.sin(p.yaw)*.5,z:p.z+s*(WIDTH[a.kind]+.45)-Math.cos(p.yaw)*.5,yaw:p.yaw};
  const back={x:c*.45-Math.sin(p.yaw)*.9,z:s*.45-Math.cos(p.yaw)*.9};this.impact({obstacle:{actor:driver},normal:{x:-back.x,z:-back.z},speed:2.2,impulse:75*2.4,mass:75,fallen:true});const seat=a.rider||a.driver;if(seat)seat.group.scale.setScalar(.0001);return driver;
 }
 /** One punch at whoever stands in front. */
 punch(x,z,yaw,{reach=1.9,power=1,move=null}={}){
  let target=null,best=reach;for(const a of this.actors){if(a.kind!=='person'||a.crash||a.inside)continue;const dx=a.pose.x-x,dz=a.pose.z-z,d=Math.hypot(dx,dz);if(d<best&&(dx*Math.sin(yaw)+dz*Math.cos(yaw))/(d||1)>.25){best=d;target=a;}}
  if(!target)return null;return this.strike(target,x,z,yaw,power,move);
 }
 /** Hurt someone from any distance; at zero they fall over, and get up again later. */
 strike(target,x,z,yaw,power=1,move=null){
  if(target.kind!=='person'){const n={x:-Math.sin(yaw),z:-Math.cos(yaw)};target.flat=true;target.yield=0;target.plan.speed=Math.min(target.plan.speed,1.2);return {actor:target,normal:n,vehicle:true,down:false};}
  if(target.crash)return null;const peace=Boolean(target.peace);target.hp-=power;target.offset=target.peace=target.chat=target.errand=target.gawk=target.idle=null;if(move&&target.hp>0)target.reel=reel(yaw,MOVES[move],this.time);
  if(target.hp<=0){const n={x:-Math.sin(yaw),z:-Math.cos(yaw)};target.fight=null;target.flee=null;this.impact({obstacle:{actor:target},normal:n,speed:2.5+power,impulse:75*(1.6+power*1.1),mass:75,fallen:true});}
  else if(target.fight||!peace&&this.rng()<.4){target.flee=null;target.fight={until:this.time+14,next:this.time+.7+(move?MOVES[move].stun:0)};}
  else target.flee={until:this.time+8,x,z};
  this.panic(x,z,14,5);return {actor:target,down:target.hp<=0};
 }
 /** A bullet: they fall and stay down until the player has moved on. */
 kill(a,yaw,power=3){if(a.kind!=='person'||a.dead)return null;a.offset=a.peace=a.chat=a.errand=a.gawk=a.idle=a.fight=a.flee=a.reel=null;if(a.crash)a.crash.age=1;a.hp=0;const c=a.crash;this.impact({obstacle:{actor:a},normal:{x:-Math.sin(yaw),z:-Math.cos(yaw)},speed:2.6,impulse:75*(1.1+power*.55),mass:75,fallen:true});a.crash&&(a.crash.shot=true);a.dead=this.time||.01;return {actor:a,down:true,again:Boolean(c)};}
 /** Someone nearby comes over to part two people who are fighting. Returns who, or null. */
 mediate(p,foe){
  if(this.actors.filter(a=>a.peace).length>1)return null;let best=null,near=26;for(const a of this.actors){if(a.kind!=='person'||a.crash||a.fight||a.reel||a.inside||a.asleep||a.peace||a===foe||a.gawk?.angry)continue;const d=Math.hypot(a.pose.x-p.x,a.pose.z-p.z);if(d>2.5&&d<near){near=d;best=a;}}
  if(!best)return null;best.flee=best.gawk=best.chat=best.errand=best.idle=null;best.offset=null;best.peace={foe,until:this.time+13,said:false};return best;
 }
 /** Walk up between the two and stay there with open hands until tempers cool. */
 part(a,dt,focus){
  const q=a.peace,p=a.pose,f=q.foe,at=f?.pose||f||p,done=this.time>q.until||!focus.onFoot||Math.hypot(focus.x-p.x,focus.z-p.z)>26;if(done){a.peace=null;easeOff(a);this.rejoin(a);return;}
  const gone=!f||f.crash||f.flee||Math.hypot(at.x-focus.x,at.z-focus.z)>7,yawF=focus.yaw||0,mx=gone?focus.x+Math.sin(yawF)*1.25:(at.x+focus.x)/2,mz=gone?focus.z+Math.cos(yawF)*1.25:(at.z+focus.z)/2,dx=mx-p.x,dz=mz-p.z,d=Math.hypot(dx,dz),v=d>.35?Math.min(4.2,1.2+d*1.6):0;
  if(v){const x=p.x+dx/d*v*dt,z=p.z+dz/d*v*dt;if(!pointBlocked(x,p.z,this.obstacles))p.x=x;if(!pointBlocked(p.x,z,this.obstacles))p.z=z;p.yaw=Math.atan2(dx,dz);}
  else p.yaw+=YAW(Math.atan2(focus.x-p.x,focus.z-p.z),p.yaw)*Math.min(1,dt*9);
  if(d<1.3&&!q.said){q.said=true;q.until=this.time+5;this.events.push({type:'peace',actor:a,foe:f});if(f?.fight){f.fight=null;f.flee={until:this.time+3.5,x:focus.x,z:focus.z};}}
  a.velocity={x:0,z:0};a.phase+=pace(v)*dt;a.group.position.set(p.x,.22,p.z);a.group.rotation.set(0,p.yaw,0);if(v>1)stride(a,a.phase,.75);else{stand(a);calmPose(a,this.time+a.phase);}
 }
 /** Knocked off balance: stumble back and find your feet. */
 stagger(a,dt){const p=a.pose,k=a.reel;p.yaw+=YAW(k.yaw+Math.PI,p.yaw)*Math.min(1,dt*12);if(!reelStep(p,k,dt,this.time,(x,z)=>pointBlocked(x,z,this.obstacles))){a.reel=null;easeOff(a);if(!a.fight&&!a.flee)this.rejoin(a);return;}a.velocity={x:k.vx,z:k.vz};a.group.position.set(p.x,.22,p.z);a.group.rotation.set(0,p.yaw,0);stand(a);reelPose(a,Math.min(1,(k.until-this.time)/(k.until-k.from)*1.15),this.time);}
 roam(a,dt,focus){
  const p=a.pose,f=a.fight;let dx,dz,speed;
  if(f){dx=focus.x-p.x;dz=focus.z-p.z;const d=Math.hypot(dx,dz);speed=d>1.15?3.3:0;if(this.time>f.until||d>22||!focus.onFoot){this.rejoin(a);return;}
   // They draw back first, so a quick player can raise the guard or step away.
   if(f.wind){if(this.time>=f.wind){f.wind=0;f.swing=this.time;f.next=this.time+1.05+this.rng()*.5;if(d<(f.move==='kick'?2.2:1.75))this.events.push({type:'punched',damage:f.move==='kick'?8:6,move:f.move,actor:a});}speed=0;}
   else if(d<1.5&&this.time>=f.next){f.count=(f.count||0)+1;f.move=f.count%4===0?'kick':f.count%2?'cross':'jab';f.wind=this.time+.34;}}
  else{dx=p.x-a.flee.x;dz=p.z-a.flee.z;speed=4.1;if(this.time>a.flee.until){this.rejoin(a);return;}}
  if(Math.hypot(dx,dz)<.05)dx=1;let yaw=Math.atan2(dx,dz),sx=Math.sin(yaw)*speed*dt,sz=Math.cos(yaw)*speed*dt;if(!f&&speed&&dt){const k=keepOff(p.x,p.z,sx,sz);sx=k.x;sz=k.z;if(sx||sz)yaw=Math.atan2(sx,sz);else speed=0;}p.yaw=yaw;
  if(!pointBlocked(p.x+sx,p.z,this.obstacles))p.x+=sx;if(!pointBlocked(p.x,p.z+sz,this.obstacles))p.z+=sz;
  a.phase+=pace(speed)*dt;a.group.position.set(p.x,.22,p.z);a.group.rotation.set(0,yaw,0);
  if(speed)stride(a,a.phase,.8);else stand(a);
  if(f){const t=f.wind?(1-(f.wind-this.time)/.34)*.24:.24+(this.time-(f.swing??-9))/.42;if(f.move&&t<1)blowPose(a,f.move,t);else guardPose(a,this.time+a.phase);}
  else a.arms.forEach((arm,i)=>arm.rotation.x=-2.6+Math.sin(a.phase+i*Math.PI)*.3);
  a.velocity={x:sx/(dt||1),z:sz/(dt||1)};
 }
 /** Near a junction some drivers turn off, along a curve into the matching lane of the other street. */
 maybeTurn(a){
  const plan=a.plan,k=roadAhead(plan.along,plan.sign);if(k<1||k>38||a.decided===k)return;const gap=Math.abs(ROAD_CENTERS[k]-plan.along);if(gap>10.6||gap<8)return;a.decided=k;
  if(this.rng()>.42||(plan.axis==='z'?isCircle(plan.road,k):isCircle(k,plan.road)))return;
  const axis=plan.axis==='z'?'x':'z',lane=a.home??plan.lane,left=lane>LANE[0]+1,sign=(plan.axis==='z'?1:-1)*plan.sign*(left?1:-1);
  // Left from the outer lanes, if nobody is alongside; right from the inner one, if nothing is coming.
  const line=plan.axis==='z'?plan.sign:-plan.sign,c0=ROAD_CENTERS[plan.road];if(Math.abs(lane-plan.lane)>.3||this.actors.some(o=>{if(o===a||o.kind==='person'||o.asleep)return false;const across=((plan.axis==='z'?o.pose.x:o.pose.z)-c0)*line,ahead=((plan.axis==='z'?o.pose.z:o.pose.x)-plan.along)*plan.sign;return left?across>plan.lane+.8&&across<11.5&&Math.abs(ahead)<HALF[o.kind]+HALF[a.kind]+5:across<-.5&&across>-11&&ahead>-6&&ahead<30&&(o.v||0)>.3||across>-12&&across<12&&ahead>4&&ahead<18&&Boolean(o.turn);}))return;
  const next={...plan,axis,road:k,sign,lane,along:ROAD_CENTERS[plan.road]+sign*10.5},end=actorPose(next),from={x:a.pose.x,z:a.pose.z},bend=plan.axis==='z'?{x:from.x,z:end.z}:{x:end.x,z:from.z};
  if(Math.hypot(end.x-from.x,end.z-from.z)<3||this.actors.some(o=>o!==a&&(Math.hypot(o.pose.x-end.x,o.pose.z-end.z)<(o.kind==='person'?2.5:6+HALF[o.kind]+HALF[a.kind]-3)||o.kind!=='person'&&o.plan.axis===axis&&o.plan.road===k&&o.plan.sign===sign&&Math.abs(o.plan.lane-lane)<1.5&&(end.x-o.pose.x)*Math.sin(end.yaw)+(end.z-o.pose.z)*Math.cos(end.yaw)>0&&(end.x-o.pose.x)*Math.sin(end.yaw)+(end.z-o.pose.z)*Math.cos(end.yaw)<22||Math.hypot(o.pose.x-bend.x,o.pose.z-bend.z)<3.2)))return;
  a.turn={from,bend,end,plan:next,u:0,length:(Math.hypot(bend.x-from.x,bend.z-from.z)+Math.hypot(end.x-bend.x,end.z-bend.z))*.86};a.goal=undefined;this.stats.turns=(this.stats.turns||0)+1;
 }
 /** Is there room beside a vehicle to change to another lane? */
 laneFree(a,lane){const p=a.plan,mine=Math.abs(lane-p.lane)<.1;if(mine)return true;const c=ROAD_CENTERS[p.road],line=c+(p.axis==='z'?p.sign:-p.sign)*lane,half=HALF[a.kind],v=a.v||0;for(const o of this.actors.concat(this.blockers)){if(o===a||o.kind==='person'||o.asleep)continue;const q=o.pose||o,across=p.axis==='z'?q.x:q.z,ahead=((p.axis==='z'?q.z:q.x)-p.along)*p.sign,long=HALF[o.kind]||o.hz||2,w=(o.v??Math.abs(o.speed||0)),goal=o.goal!==undefined&&o.plan?.road===p.road&&o.plan.axis===p.axis&&o.plan.sign===p.sign&&Math.abs(o.goal-lane)<1;if((Math.abs(across-line)<1.9||goal)&&ahead>-half-long-3-Math.max(0,w-v)*2.4&&ahead<half+long+3+Math.max(0,v-w)*1.6)return false;}return true;}
 /** Is somebody from the other street still inside the junction ahead? Then even a green light has to wait. */
 boxBusy(actor,room){
  const p=actor.plan,k=roadAhead(p.along,p.sign);if(k<0||k>39||this.time<(actor.pass||0))return false;const gap=Math.abs(ROAD_CENTERS[k]-p.along)-STOP_LINE-.3-HALF[actor.kind];if(gap<0||gap>2.4+room)return false;
  const x=p.axis==='z'?ROAD_CENTERS[p.road]:ROAD_CENTERS[k],z=p.axis==='z'?ROAD_CENTERS[k]:ROAD_CENTERS[p.road],mine=p.axis==='z'?p.sign:-p.sign,sin=Math.sin(actor.pose.yaw),cos=Math.cos(actor.pose.yaw);
  for(const o of this.actors){if(o===actor||o.kind==='person'||o.asleep||o.crash||Math.abs(o.pose.x-x)>19||Math.abs(o.pose.z-z)>19)continue;const reach=Math.max(Math.abs(o.pose.x-x),Math.abs(o.pose.z-z));if(reach>13&&((o.v||0)<.4||reach-HALF[o.kind]>STOP_LINE-.4||(o.pose.x-x)*Math.sin(o.pose.yaw)+(o.pose.z-z)*Math.cos(o.pose.yaw)>0))continue;const along=Math.cos(o.pose.yaw-actor.pose.yaw);if(Math.abs(along)>.75&&!o.turn)continue;
   // Somebody who has already crossed this driver's half of the street is no longer in the way.
   const side=((p.axis==='z'?o.pose.x-x:o.pose.z-z)*mine),way=(p.axis==='z'?Math.sin(o.pose.yaw):Math.cos(o.pose.yaw))*mine;if(!o.turn&&(way>0?side>p.lane+3+HALF[o.kind]:side<p.lane-3-HALF[o.kind]))continue;return true;}
  return false;
 }
 followLane(actor,dt,focus,car){
  const p=actor.pose,kind=actor.kind,half=HALF[kind],person=kind==='person',sin=Math.sin(p.yaw),cos=Math.cos(p.yaw);
  const v=actor.v??=actor.plan.speed*(person?1:this.jam),room=person?0:stopping(kind,v);let hard=false;const near=(o,front,side)=>{const dx=o.x-p.x,dz=o.z-p.z,ahead=dx*sin+dz*cos;return ahead>-2&&ahead<front&&Math.abs(dx*cos-dz*sin)<side;};
  const up=(focus.high||0)>4,over=up&&focus===car;let held=!up&&focus!==car&&(Math.hypot(focus.x-p.x,focus.z-p.z)<3.5||(!person&&near(focus,half+3.2+room,2)));held=held||actor.hold>this.time||!over&&person&&near(car,2,2);
  // The fastest this driver may go because of whoever is in front.
  let cap=Infinity,must=Infinity;const wide=WIDTH[kind],behind=(o,hx,hz,speed,rest)=>{const dx=o.x-p.x,dz=o.z-p.z,d=dx*sin+dz*cos;if(d<=0||d>70||Math.abs(dx*cos-dz*sin)>wide+hx+hz+.3)return;const turned=(o.yaw??p.yaw)-p.yaw,c=Math.abs(Math.cos(turned)),n=Math.abs(Math.sin(turned));if(Math.abs(dx*cos-dz*sin)<wide+hx*c+hz*n+.22){const gap=d-half-hz*c-hx*n;cap=Math.min(cap,follow(kind,gap,speed||0,rest));must=Math.min(must,Math.max(0,(speed||0)*.9+(gap-.3)/.4));}};
  if(!person&&!over)behind(car,car.hx||1.03,car.hz||2.15,(car.speed||0)*Math.cos(car.yaw-p.yaw),2);
  // Buses pull in where people wait; rickshaws and CNGs stop for a raised hand.
  let dwelling=false;if(STOPPERS.has(kind)&&!actor.turn&&actor.plan.axis==='z'&&actor.plan.sign===1)for(const q of this.stops){
   const b=q.by;if(b&&(b.crash||b.asleep||b.plan.road!==q.road||Math.abs(b.plan.along-q.along)>24)){q.by=null;q.open=false;}
   if(q.road!==actor.plan.road||actor.served===q.key||!q.kinds.includes(kind)||q.by&&q.by!==actor||!q.wants&&!q.open)continue;const gap=q.along-actor.plan.along;if(gap<-3||gap>room+1)continue;
   q.by=actor;held=dwelling=true;if(v<.2){if(!q.open){q.open=true;q.since=this.time;this.events.push({type:'stop',kind,x:p.x,z:p.z});}const e=WIDTH[kind]+.25;q.door={x:p.x+e,z:p.z+(kind==='bus'?half*.55:0)};actor.dwell=(actor.dwell||0)+dt;if(actor.dwell>(kind==='bus'?6.5:4)){actor.dwell=0;actor.served=q.key;q.open=false;q.by=null;this.stats.pickups=(this.stats.pickups||0)+1;}}break;}
  const vx=Math.sin(car.yaw)*car.speed,vz=Math.cos(car.yaw)*car.speed;
  if(!over&&(person||Math.cos(car.yaw-p.yaw)*(car.speed||0)<Math.abs(car.speed)*.7)&&Math.hypot(car.x+vx*.5-p.x,car.z+vz*.5-p.z)<3.6&&Math.abs(car.speed)>1)held=true;
  if(!held)for(const b of this.blockers){if(!person&&!b.crossing){if(b.yaw===undefined)behind(b,b.hx||1,b.hz||1,0,2);else behind(b,b.hx||1,b.hz||2,(b.speed||0)*Math.cos(b.yaw-p.yaw),2);continue;}if(near(b,person?2:half+4.4+room,1.9)){held=true;break;}}
  const bends=!person&&kind!=='bike',turning=actor.turn,signal=!turning&&(mustStop(actor.plan,half,this.time)||mustWait(actor.plan,half,this.time)||!person&&this.boxBusy(actor,0)),slowing=!turning&&!signal&&room>.4&&(mustStop(actor.plan,half+room,this.time)||mustWait(actor.plan,half+room,this.time)||!person&&this.boxBusy(actor,room));let queued=false;
  if(bends&&actor.home===undefined||bends&&actor.homeKind!==actor.plan){actor.home=actor.plan.home??=actor.plan.lane;actor.homeKind=actor.plan;}
  // Make way for sirens coming up from behind.
  if(bends&&!turning)for(const q of this.sirens){const dx=q.x-p.x,dz=q.z-p.z,back=dx*sin+dz*cos;if(back<0&&back>-34&&Math.abs(dx*cos-dz*sin)<7){actor.yield=this.time+1.8;break;}}
  const giving=actor.yield>this.time,small=['car','gt','storm','cng','leguna','ambulance'].includes(kind);
  const passing=this.time<=(actor.pass||0);if(!signal)for(const other of this.actors){if(other===actor||other.asleep||other.inside)continue;
   // Most of the city is behind this one or well to the side: settle that before anything costly.
   const fx=other.pose.x-p.x,fz=other.pose.z-p.z,fore=fx*sin+fz*cos;if(fore<=0||fore>70||Math.abs(fx*cos-fz*sin)>wide+9)continue;
   if(!person&&other.kind!=='person'){const same=Math.cos(other.pose.yaw-p.yaw)>.6;if(passing&&(!same||other.crash))continue;const u=other.velocity;behind(other.pose,WIDTH[other.kind],HALF[other.kind],u?u.x*sin+u.z*cos:0,kind==='bike'||kind==='rickshaw'?1:1.5);continue;}
   if(person&&other.kind==='person'&&(other.friend===actor||actor.friend===other||Math.cos(other.pose.yaw-p.yaw)<0)||passing&&(person||Math.abs(Math.cos(other.pose.yaw-p.yaw))<.7||other.crash))continue;const ox=other.pose.x-p.x,oz=other.pose.z-p.z,d=ox*sin+oz*cos,gap=person?other.kind==='person'?1.3:3.2:Math.max(HEAVY.has(kind)?5.5:3.2,half+HALF[other.kind]+1.1);if(d>0&&d<gap+room&&Math.abs(ox*cos-oz*sin)<(person&&other.kind==='person'?.5:1.2)){const away=other.velocity?Math.max(0,other.velocity.x*sin+other.velocity.z*cos):0;if(d<gap){queued=hard=true;break;}if(d<gap+room-stopping(kind,away))queued=true;}}
  // Waiting behind something that will not move: sound the horn, then go round it if the next lane is free.
  const pushing=actor.plan.speed*this.jam,slowed=!person&&cap<pushing*.7;actor.stuck=(held||queued||slowed)&&!signal&&!dwelling&&!(actor.hold>this.time)?(actor.stuck||0)+dt:0;
  if(bends&&actor.stuck>4&&v<1.2&&this.time>(actor.honked||0)){actor.honked=this.time+16+this.rng()*30;this.events.push({type:'honk',x:p.x,z:p.z,kind});this.honks++;}
  if(bends&&!turning){const far=awayFromJunctions(actor.plan.along,half+15);
   if(giving&&actor.home<LANE[1]-.5){if(actor.goal===undefined||actor.goal===3.1)actor.goal=this.laneFree(actor,LANE[1])?LANE[1]:3.1;}
   else if((small||kind==='bus'||kind==='moto')&&actor.stuck>1.2&&far&&actor.goal===undefined){const other=LANE.filter(l=>Math.abs(l-actor.plan.lane)>1&&Math.abs(l-actor.plan.lane)<4).find(l=>this.laneFree(actor,l));if(other){actor.goal=other;actor.shift=this.time+7;this.stats.overtakes=(this.stats.overtakes||0)+1;}}
   else if(actor.goal!==undefined&&!giving&&this.time>actor.shift&&this.laneFree(actor,actor.home))actor.goal=actor.home;
   if(actor.goal!==undefined){const gap=actor.goal-actor.plan.lane;if(Math.abs(gap)<.05){actor.plan.lane=actor.goal;if(actor.goal===actor.home)actor.goal=undefined;}else{actor.plan.lane+=Math.sign(gap)*Math.min(Math.abs(gap),dt*Math.min(2.1,.7+v*.45));if(Math.abs(gap)>.8&&!giving){queued=hard=false;actor.easing=v<1.5;}}}}
  const easing=actor.easing;actor.easing=false;
  // Crossing traffic can block itself in a ring; after a while one of them edges through.
  actor.wait=queued||cap<.15?(actor.wait||0)+dt:0;if(actor.wait>7){actor.pass=this.time+1.6;actor.wait=0;}
  if(person&&!held&&!queued&&!actor.friend&&!actor.offset&&this.doors.length&&(this.hour===undefined||this.hour>7&&this.hour<22.5)&&this.rng()<dt*.05){const o=this.doors.find(d=>!d.site&&!d.lane&&!isShut(d,this.hour)&&Math.hypot(d.x-p.x,d.z-p.z)<4.2);if(o){actor.errand={door:o,from:{x:p.x,z:p.z}};this.stats.errands=(this.stats.errands||0)+1;return;}}
  if(person&&!held&&!queued){if(actor.idle&&this.time>actor.idle.until)actor.idle=null;else if(!actor.idle&&this.rng()<dt*.018)actor.idle={until:this.time+3+this.rng()*7,kind:Math.floor(this.rng()*3)};}
  // Step round people standing on the pavement, and hurry when it rains.
  if(person&&actor.plan.base!==undefined){let round=0;for(const o of this.crowd){const dx=o.x-p.x,dz=o.z-p.z,d=dx*sin+dz*cos;if(d>-.6&&d<2.4&&Math.abs(dx*cos-dz*sin)<.62){round=1;break;}}const goal=actor.plan.base-Math.sign(actor.plan.base)*(round||zoneAt(blockIndex(p.x),blockIndex(p.z))==='market'?Math.abs(actor.plan.base)-11.3:0);actor.plan.lane+=clamp(goal-actor.plan.lane,-dt*1.1,dt*1.1);}
  const blocked=held||signal||queued||slowing||Boolean(person&&actor.idle&&!onRoad(p.x,p.z)),crossing=person&&onRoad(p.x,p.z),speed=Math.min(cap,crossing?2.1:actor.plan.speed*(person?this.umbrellas?1.45:1:this.jam))*(turning?.72:easing?.2:giving?.5:1),want=blocked?0:speed;actor.v=signal||hard?0:want>v?Math.min(want,v+PICKUP[kind]*dt):Math.max(want,Math.min(must,v-BRAKES[kind]*dt));const travel=dt*actor.v/actor.plan.speed||0;
  actor.velocity={x:sin*actor.v,z:cos*actor.v};if(turning){const t=actor.turn;t.u=Math.min(1,t.u+travel*actor.plan.speed/t.length);const u=t.u,v=1-u,dx=2*v*(t.bend.x-t.from.x)+2*u*(t.end.x-t.bend.x),dz=2*v*(t.bend.z-t.from.z)+2*u*(t.end.z-t.bend.z);actor.pose={x:v*v*t.from.x+2*v*u*t.bend.x+u*u*t.end.x,z:v*v*t.from.z+2*v*u*t.bend.z+u*u*t.end.z,yaw:Math.atan2(dx,dz)};if(u>=1){actor.plan=t.plan;actor.turn=null;actor.decided=undefined;}}else{if(bends&&!blocked)this.maybeTurn(actor);actor.pose=advanceActor(actor.plan,travel);}actor.phase+=person?pace(actor.v)*dt:travel*actor.plan.speed*2.5;
  if(actor.offset){const o=actor.offset,d=Math.hypot(o.x,o.z),step=dt*(person?1.6:2.2);if(d<=step)actor.offset=null;else{o.x-=o.x/d*step;o.z-=o.z/d*step;actor.pose.x+=o.x;actor.pose.z+=o.z;}}
  if(actor.swing){actor.swing*=Math.exp(-2.6*dt);if(Math.abs(actor.swing)<.01)actor.swing=0;actor.pose.yaw+=actor.swing;}
  actor.group.position.set(actor.pose.x,person?.22:0,actor.pose.z);actor.group.rotation.set(!person&&kind!=='bike'?clamp((v-actor.v)/(dt||1)*.0055,-.02,.045):0,actor.pose.yaw,0);
  actor.wheels?.forEach(w=>w.rotation.x+=travel*actor.plan.speed/.43);
  if(person){if(actor.v>.05){stride(actor,actor.phase,.44);actor.face.rotation.set(0,0,0);}else{halt(actor,dt);const k=actor.idle?.kind,t=this.time+actor.phase;actor.body.position.y=Math.sin(t*1.8)*.004;
    if(k===0){actor.arms[0].rotation.x=-.75;actor.elbows[0].rotation.x=-1.45;actor.face.rotation.x=.3;}else{actor.face.rotation.set(0,Math.sin(t*.9)*.6,0);if(k===1){actor.arms[1].rotation.x=-.45+Math.sin(t*3)*.25;actor.elbows[1].rotation.x=-1.2+Math.sin(t*3.7)*.3;}}}this.carryOn(actor);}
  if(actor.rider&&kind!=='moto')actor.rider.legs.forEach((l,i)=>{const s=Math.sin(actor.phase+i*Math.PI);l.rotation.x=-1.12+s*.3;actor.rider.knees[i].rotation.x=1.1+s*.38;});
 }
 update(dt,focus,car=focus){
  this.time+=dt;this.umbrellas=this.rain>.25;if(!this.updateDistrict(focus.x,focus.z)){this.look();this.foresee(focus);}this.dynamic.length=0;this.events.length=0;this.chain(focus);
  if(this.time-(this.lampTime??-1)>.3){this.lampTime=this.time;this.lightSignals();}
  // Far outside the city the streets rest.
  this.away=focus.x<WORLD_MIN-150||focus.x>WORLD_MAX+150;if(this.away)return;const people=outdoors('person',this.hour),wheels=outdoors('car',this.hour);
  for(const actor of this.actors){
   const share=actor.kind==='person'?people:wheels;if(actor.asleep){if(actor.tier<share-.02)this.spawn(actor,focus,true);else continue;}
   const range=Math.hypot(actor.pose.x-focus.x,actor.pose.z-focus.z),c=actor.crash;if(actor.tier>=share&&range>95&&!(actor.gawk&&actor.gawk.angry)){this.sleep(actor);continue;}
   if(actor.dead&&range<155&&this.time-actor.dead<(range>45?25:70)){this.updateCrash(actor,dt);continue;}if(actor.dead)this.spawn(actor,focus,true);
   if(actor.friend&&(range>155||c&&c.age>14&&range>65)){this.restore(actor);actor.flee=actor.fight=actor.gawk=null;actor.hp=3;if(!calm(actor.friend))this.spawn(actor,focus,true);else this.beside(actor,dt);}
   else if(range>155||(c&&c.age>14&&range>65))this.spawn(actor,focus,true);
   else if(c&&actor.kind==='person'&&c.age>8){const p={...actor.pose};this.restore(actor);actor.hp=3;actor.flee={until:this.time+6,x:focus.x,z:focus.z};p.yaw=0;actor.pose=p;}
   else if(c&&!c.fall&&!c.broken&&!c.flip&&c.age>4&&Math.hypot(c.vx,c.vz)<.5)this.rejoin(actor);
   if(actor.crash)this.updateCrash(actor,dt);
   else if(actor.reel)this.stagger(actor,dt);
   else if(actor.peace)this.part(actor,dt,focus);
   else if(actor.flee||actor.fight)this.roam(actor,dt,focus);
   else if(actor.gawk)this.watch(actor,dt,focus);
   else if(actor.chat)this.converse(actor,dt,focus);
   else if(actor.errand)this.visit(actor,dt);
   else if(actor.friend&&calm(actor.friend)&&(Math.hypot(actor.friend.pose.x-actor.pose.x,actor.friend.pose.z-actor.pose.z)<2.5||range>60))this.beside(actor,dt);
   else this.followLane(actor,dt,focus,car);
   const pose=actor.pose,kind=actor.kind,person=kind==='person',len=LENGTH[kind]||1.25;
   if(!(actor.crash?.fall&&actor.crash.age>1.5)&&!actor.inside)this.dynamic.push({x:pose.x,z:pose.z,hx:person?.24:Math.abs(Math.cos(pose.yaw))*WIDTH[kind]+Math.abs(Math.sin(pose.yaw))*len,hz:person?.24:Math.abs(Math.sin(pose.yaw))*WIDTH[kind]+Math.abs(Math.cos(pose.yaw))*len,kind,actor,velocity:actor.crash?{x:actor.crash.vx,z:actor.crash.vz}:(actor.velocity||{x:0,z:0})});
  }
  for(const a of this.actors){a.seen=!a.asleep&&!a.inside&&inView(a.pose,this.eye,a.kind==='person'?125:158);if(a.seen)a.group.updateMatrixWorld(true);}{const [np,nv]=this.lite?[21,34]:[44,64];this.batches.draw(a=>a.seen,a=>!(a.crash&&a.crash.broken)&&isFar(a.pose,this.eye,a.kind==='person'?np:a.kind==='bus'?nv*1.25:nv),this.time);}
  if(this.night>.02){const beams=[];for(const a of this.actors)if((HEAVY.has(a.kind)||a.kind==='cng'||a.kind==='moto')&&!a.crash){const d=HALF[a.kind]+3.6;beams.push({w:3.4,h:7,d:1,rx:-Math.PI/2,rz:0,x:a.pose.x+Math.sin(a.pose.yaw)*d,y:.15,z:a.pose.z+Math.cos(a.pose.yaw)*d,...(a.plan.axis==='x'?{w:7,h:3.4}:{})});}fill(this.beams,beams);}
  for(const [key,kind]of [['people','person'],['rickshaws','rickshaw'],['bikes','bike'],['cars','car'],['buses','bus'],['motos','moto'],['legunas','leguna']])this.stats[key]=this.actors.filter(a=>a.kind===kind).length;
 }
 /** In one of the narrow lanes, where patrol cars cannot see or follow. */
 inAlley(p){return this.alleys.some(l=>Math.abs(p.x-l.x)<(l.axis==='z'?ALLEY_HALF:l.half)&&Math.abs(p.z-l.z)<(l.axis==='z'?l.half:ALLEY_HALF));}
 /** Gone home for the night. */
 sleep(a){a.asleep=true;a.errand=null;a.inside=false;a.pose={x:9e4,z:9e4,yaw:0};a.velocity={x:0,z:0};a.group.position.set(9e4,-90,9e4);a.group.updateMatrixWorld(true);}
 resetPopulation(car){for(const a of this.actors){this.spawn(a,car,false);if(a.tier>=outdoors(a.kind,this.hour))this.sleep(a);}this.update(0,car);}
}
