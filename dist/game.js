import * as THREE from './vendor/three.module.js';
import {toss,stepToss,tossPose,PULL,advanceCar,leapOut,walkPlayer,carObstacle,vehicleBounds,pointBlocked,roadAt} from './physics.js?v=dhaka-28';
import {ROAD_CENTERS,ROAD_WIDTH,GAPS,SPECIAL,districtType,clamp,midOf,WORLD_MIN,WORLD_MAX,CITY_SPAN,roadIndex,blockIndex,bn} from './city-layout.js?v=dhaka-28';
import {Breakables} from './breakables.js?v=dhaka-28';
import {Shutters,isShut,hoursOf} from './shutters.js?v=dhaka-28';
import {Talk,TEMPERS} from './talk.js?v=dhaka-28';
import {CityWorld,outdoors} from './city-world.js?v=dhaka-28';
import {Skyline} from './skyline.js?v=dhaka-28';
import {Combo,Guard,MOVES,PEACE,reel,reelStep,reelPose,guardPose,blowPose} from './brawl.js?v=dhaka-28';
import {SEASONS,SEASON_CHOICES,seasonFor} from './season.js?v=dhaka-28';
import {Drift} from './drift.js?v=dhaka-28';
import {weather} from './surface.js?v=dhaka-28';
import {settle,newBody,jolt as shake,wetSpec,gather} from './feel.js?v=dhaka-28';
import {personModel,vehicleModel,fuchkaCart,chuteModel,weaponModel,cashModel} from './models.js?v=dhaka-28';
import {VEHICLES,PAINTS,money,Wanted,fineFor,hospitalBill,crashDamage,repairCost,signalState,junctionAt,clockText,rushHour,floodAt,CLOCK_RATE,DAY_MINUTES,SAVE_KEY,newSave,readSave} from './rules.js?v=dhaka-28';
import {PLACES,PEOPLE,STORY,JOBS,MissionRunner,makeJob,place} from './missions.js?v=dhaka-28';
import {PoliceForce} from './police.js?v=dhaka-28';
import {Sky} from './sky.js?v=dhaka-28';
import {GameAudio} from './audio.js?v=dhaka-28';
import {Stunts,boosted,isDrifting,nearMiss} from './stunts.js?v=dhaka-28';
import {Rivals,playerProgress,raceLine,lineAt} from './rivals.js?v=dhaka-28';
import {ZONES,zoneAt} from './districts.js?v=dhaka-28';
import {OutScene,ParkedCars,RoomScene} from './outland-scene.js?v=dhaka-28';
import {BANK,WEST,BEACH,SHORE,PIER,AIR,RUNWAY,JETTIES,ROOM,OUTROADS,LAND,groundHeight,gradeAt,sideOf,insideWorld,nearestOutroad,landObstacles,outName} from './outlands.js?v=dhaka-28';
import {RAIL_X,trainHits} from './railway.js?v=dhaka-28';
import {DEEDS,ROOM_NAMES} from './interiors.js?v=dhaka-28';
import {cardName,cardKind,cardLabel,isPhone,firstRenderer,NO_3D,whyNo3D} from './device.js?v=dhaka-28';
import {SITES} from './landmarks.js?v=dhaka-28';
import {StreetLife,SNACK,SNACK_HEALTH} from './streetlife.js?v=dhaka-28';
import {routeWorld,newPhoto,movePhoto,photoCamera} from './route.js?v=dhaka-28';
import {fly,drop,jump,fallHarm,roofUnder,topOf} from './flight.js?v=dhaka-28';
import {RIDES,boardable,board,rideStep,stepOff,toLocal,toWorld} from './rides.js?v=dhaka-28';
import {WEAPONS,ORDER,canBuy,nextWeapon,aimAt,Magazine,pellets,pocket} from './weapons.js?v=dhaka-28';
import {Blood} from './blood.js?v=dhaka-28';
import {wearing,stride,stand,sprawl,simplify} from './human.js?v=dhaka-28';
import {hero,heroAtSea,carryOn,straighten,aimPose,raise,stoop,footwork,pickUp,turnover,WALK,RUN,SPRINT} from './hero.js?v=dhaka-28';
import {Surroundings} from './pbr.js?v=dhaka-28';
import {plainer,clearCoats} from './shapes.js?v=dhaka-28';
import {thin} from './trees.js?v=dhaka-28';
import {spinFrom,MASS} from './crash.js?v=dhaka-28';
import {OutLife} from './outlife.js?v=dhaka-28';
import {GOSSIP,Crowd,Everyone} from './crowd.js?v=dhaka-28';
import {BigMap} from './bigmap.js?v=dhaka-28';
import {POSES,newSelfie,moveSelfie,nextPose,selfieCamera,selfiePose,drawn,phoneModel} from './selfie.js?v=dhaka-28';
import {gallop,suit} from './mounts.js?v=dhaka-28';
import {falling as fallPlan,lay} from './fall.js?v=dhaka-28';
import {Fumes,FIRE} from './fumes.js?v=dhaka-28';
import {glowMap} from './finish.js?v=dhaka-28';
import {GunMarks} from './marks.js?v=dhaka-28';
import {Occlusion} from './occlude.js?v=dhaka-28';
import {touch,dent,char,burns,blast,seen as sightline,Debris,canLose,nextPart,scar,dress,mend,PARTS} from './damage.js?v=dhaka-28';
import {Scenery} from './scenery.js?v=dhaka-28';
import {STATIONS,METRO_X,DECK,FARE,hasLine,nearestStation,rideMinutes,rideText} from './metro.js?v=dhaka-28';
import {Look,swing,tiltCamera,clearView} from './look.js?v=dhaka-28';
import {LEAP,TREAD,waterAt,swimStep,ledge,doorSpot} from './moves.js?v=dhaka-28';
import {Pad,mergeControls,PAD_HELP} from './gamepad.js?v=dhaka-28';
import {CIRCUITS,MEDALS,MEDAL_CASH,trialMission,survivalMission,survivalPay,medalFor,timeText,recordTrial,recordSurvival,challengeHash,readChallenge,beats,QUALITY,FESTIVALS,nextOption,festivalFor,Pace,lower,recallLevel} from './modes.js?v=dhaka-28';
import {UPGRADES,MAX_LEVEL,newUpgrades,upgradeCost,tuned,KEEPSAKES,KEEPSAKE_CASH,SET_CASH,ALL_CASH,GOLD,HIDDEN,DAILY_CASH,DAILY_BONUS,today,newDaily,taskOf,trackDaily} from './extras.js?v=dhaka-28';

const $=id=>document.getElementById(id),keys=new Set(),compact=isPhone({coarse:matchMedia('(pointer:coarse)').matches,width:innerWidth,touch:navigator.maxTouchPoints||0,screen:Math.min(screen.width,screen.height)});
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;};

// --- Scene --------------------------------------------------------------------
const scene=new THREE.Scene();scene.background=new THREE.Color('#c3d5cd');scene.fog=new THREE.Fog('#c3d5cd',65,148);
let renderer,weak=false;try{const got=firstRenderer(o=>new THREE.WebGLRenderer(o));renderer=got.renderer;weak=got.light;}catch(error){showError(NO_3D[whyNo3D(kind=>document.createElement('canvas').getContext(kind))]);throw error;}
// Start gently after the graphics gave out last time.
const TIRED='dhaka-drive-tired';try{if(localStorage.getItem(TIRED)){weak=true;localStorage.removeItem(TIRED);}}catch{/* no storage */}
// A computer that could not keep up last time, or has only modest graphics, gets the simpler shapes too, as does anybody who chose low graphics.
const PACE_KEY='dhaka-drive-pace',peek=k=>{try{return localStorage.getItem(k);}catch{return null;}},chosen=(()=>{try{return JSON.parse(peek(SAVE_KEY)).settings.quality||'auto';}catch{return 'auto';}})(),card=cardName(renderer.getContext()),cardIs=compact?'fine':cardKind(card),recalled=cardIs==='none'?0:recallLevel(peek(PACE_KEY))??(cardIs==='small'?1:null),lite=compact||chosen==='low'||chosen==='auto'&&recalled!==null;
simplify(lite);plainer(lite);thin(lite);
renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.18;$('world').appendChild(renderer.domElement);
const camera=new THREE.PerspectiveCamera(57,innerWidth/innerHeight,.16,700),ambient=new THREE.HemisphereLight('#e2f3f2','#997e64',2.1);scene.add(ambient);
const sunlight=new THREE.DirectionalLight('#ffdab1',3.2);sunlight.castShadow=true;sunlight.shadow.mapSize.set(lite?1024:2048,lite?1024:2048);Object.assign(sunlight.shadow.camera,{left:-90,right:90,top:90,bottom:-90,near:1,far:210});sunlight.shadow.normalBias=.04;sunlight.shadow.bias=-.0002;scene.add(sunlight,sunlight.target);
const shadeIn=new Occlusion(renderer),sky=new Sky(scene,sunlight,ambient,lite),around=new Surroundings(renderer,scene,sky,lite?64:128),audio=new GameAudio();

// --- Saved state --------------------------------------------------------------
let stored=null;try{stored=localStorage.getItem(SAVE_KEY);}catch{/* storage can be unavailable; play on without it */}
const state=readSave(stored);audio.on=state.sound;audio.station=0;audio.onStatus=status=>{$('game').dataset.audioState=status;if(status==='unavailable')toast('সাউন্ড লোড হয়নি। পেজ রিফ্রেশ করে আবার চালাও।');};
function save(){state.station=audio.station;const {model,...rest}=state;try{localStorage.setItem(SAVE_KEY,JSON.stringify({...rest,health:Math.max(20,Math.round(state.health))}));}catch{/* ignore */}}

// --- Graphics quality ---------------------------------------------------------
let noShade=false;const FILL=.42,RATIOS=[.75,1,1.5],LEVELS={low:0,medium:1,high:2,auto:2},pace=new Pace(compact?32:45);let level=2,onLevel=null;
function setQuality(n){level=n;weather.uDetail.value=n?1:0;const rich=n>(lite?1:0);weather.uBump.value=rich?1:0;around.set(rich);sky.fill=rich?FILL:1;clearCoats(n===2&&!lite);shadeIn.set(n===2&&!lite&&!noShade);sky.far=[190,lite?270:360,lite?300:470][n];renderer.setPixelRatio(Math.min(devicePixelRatio,RATIOS[n]));const size=n===2&&!lite?2048:1024,shadow=sunlight.shadow;sunlight.castShadow=n>0;if(shadow.mapSize.x!==size){shadow.mapSize.set(size,size);shadow.map?.dispose();shadow.map=null;}onLevel?.(n);$('game').dataset.quality=String(n);}
setQuality(state.settings.quality!=='auto'?LEVELS[state.settings.quality]:weak?0:recalled??2);

// --- Places and markers -------------------------------------------------------
const R=ROAD_CENTERS,landmarks=[{name:'পুকুরপাড়',x:R[20],z:midOf(18)},{name:'বইয়ের রাস্তা',x:R[22],z:midOf(19)},{name:'রিকশার মোড়',x:R[18],z:midOf(21)},{name:'মাঠের রাস্তা',x:midOf(21),z:R[22]},{name:'বাজারের রাস্তা',x:R[19],z:R[17]},
 ...[{name:SITES.estate,x:R[34]+8.4,z:midOf(16),site:true}],
 ...Object.entries(SPECIAL).filter(([,k])=>['stadium','fort','university','zoo','mall','cinema','station'].includes(k)).map(([key,k])=>{const [i,j]=key.split(':').map(Number);return {name:SITES[k],x:R[i]+8.4,z:midOf(j),site:true};}),
 {name:'নদীর ওপারের গ্রাম',x:BANK-150,z:-80},{name:'পাহাড়ের চূড়া',x:BANK-255,z:410},{name:'বিমানবন্দর',x:AIR.x0+24,z:60},{name:'রানওয়ে',x:RUNWAY.x,z:-300},{name:'লঞ্চঘাট',x:WORLD_MIN-20,z:JETTIES[0]},{name:'নীল সাগর সৈকত',x:BANK-250,z:-540},{name:'সৈকত ঘাট',x:PIER.x0+14,z:PIER.z},
 ...Object.entries(SPECIAL).filter(([,k])=>['assembly','shapla','campus','lake','karwan','sadarghat','mosque','school'].includes(k)).map(([key,k])=>{const [i,j]=key.split(':').map(Number);return {name:SITES[k],x:R[i]+8.4,z:midOf(j),site:true};})];
function ring(x,z,color,radius=2.5){const m=new THREE.Mesh(new THREE.RingGeometry(radius,radius+.28,36),new THREE.MeshBasicMaterial({color,side:THREE.DoubleSide,transparent:true,opacity:.8,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(x,groundHeight(x,z)+.2,z);scene.add(m);return m;}
landmarks.forEach((p,i)=>{p.ring=ring(p.x,p.z,'#ffdb7d');p.gem=new THREE.Mesh(new THREE.OctahedronGeometry(.52),new THREE.MeshStandardMaterial({color:'#f8cd72',emissive:'#bd721d',emissiveIntensity:.4,roughness:.3}));p.gem.position.set(p.x,3.6,p.z);scene.add(p.gem);p.visited=state.visited.includes(i);p.ring.visible=p.gem.visible=!p.visited;});
function label(text,color){const c=document.createElement('canvas');c.width=512;c.height=112;const g=c.getContext('2d');g.fillStyle='#132b31';g.beginPath();g.roundRect(4,4,504,104,26);g.fill();g.fillStyle=color;g.fillRect(28,28,12,56);g.fillStyle='#fff8e2';g.font='bold 46px "Nirmala UI","Noto Sans Bengali",sans-serif';g.textBaseline='middle';g.textAlign='center';g.fillText(text,270,58,430);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false}));s.scale.set(6.4,1.4,1);return s;}
const tags=[];for(const p of PLACES){tags.push(ring(p.x,p.z,p.color,2.9));const s=label(p.name,p.color);tags.push(s);s.position.set(p.x,4.6,p.z);scene.add(s);}
for(const p of landmarks)if(p.site){const s=label(p.name,'#f4cd7c');s.position.set(p.x+3,6.6,p.z);tags.push(s);scene.add(s);}
const beacon=new THREE.Mesh(new THREE.CylinderGeometry(2.6,2.6,26,24,1,true),new THREE.MeshBasicMaterial({color:'#ffd35c',transparent:true,opacity:.3,side:THREE.DoubleSide,depthWrite:false,fog:false}));beacon.position.y=13;beacon.visible=false;scene.add(beacon);
const client=personModel('#c0597d',false,{look:1,outfit:'kameez',hair:'braid'});client.group.visible=false;scene.add(client.group);
const fumes=new Fumes(scene,compact?260:620),gunMarks=new GunMarks(scene,compact?36:90,compact?14:30);

for(const p of PLACES)if(p.id==='fuchka'){const cart=fuchkaCart();cart.position.set(p.x+5.4,.22,p.z);cart.rotation.y=-Math.PI/2;scene.add(cart);}
// Hidden keepsakes turn slowly where they lie; only nearby ones are drawn.
const keepShape=new THREE.OctahedronGeometry(.55),keepsakes=HIDDEN.map((h,i)=>{const k=KEEPSAKES[h.kind],m=new THREE.Mesh(keepShape,new THREE.MeshStandardMaterial({color:k.color,emissive:k.color,emissiveIntensity:.55,roughness:.35}));m.scale.set(.8,1.15,.35);m.position.set(h.x,h.y+1.1,h.z);m.visible=false;scene.add(m);return {...h,m,i};});
const doorHinge=new THREE.Group(),doorLeaf=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshStandardMaterial({roughness:.6})),doorHole=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshStandardMaterial({color:'#14191b',roughness:1}));doorLeaf.castShadow=true;doorHinge.add(doorLeaf);doorHinge.visible=doorHole.visible=false;scene.add(doorHinge,doorHole);
// A small arrow over doors that can be opened, near the player.
const doorSigns=Array.from({length:compact?5:9},()=>{const m=new THREE.Mesh(new THREE.ConeGeometry(.2,.42,4),new THREE.MeshBasicMaterial({color:'#ffd24a'}));m.rotation.x=Math.PI;m.visible=false;scene.add(m);return m;});
function pointDoors(){const w=walking()&&!inside&&!riding&&!walker.air&&alt(walker)<2,list=w?(sideOf(walker)==='city'?city.doors:LAND.doors).filter(d=>Math.abs(d.x-walker.x)<30&&Math.abs(d.z-walker.z)<30).map(d=>({d,k:Math.hypot(d.x-walker.x,d.z-walker.z)})).sort((a,b)=>a.k-b.k):[];doorSigns.forEach((m,i)=>{const o=list[i];m.visible=Boolean(o&&o.k<30);if(m.visible){m.position.set(o.d.x,groundHeight(o.d.x,o.d.z)+2.95+Math.sin(elapsed*3+i)*.12,o.d.z);m.rotation.y=elapsed*1.6;}});}
const flameShape=new THREE.ConeGeometry(.2,1.5,8);flameShape.rotateX(-Math.PI/2);flameShape.translate(0,0,-.75);
const flames=[-1,1].map(side=>{const m=new THREE.Mesh(flameShape,new THREE.MeshBasicMaterial({color:'#62c8ff',transparent:true,opacity:.85,blending:THREE.AdditiveBlending,depthWrite:false}));m.side=side;m.visible=false;scene.add(m);return m;});
const MARKS=300,marks=new THREE.InstancedMesh(new THREE.PlaneGeometry(.17,1),new THREE.MeshBasicMaterial({color:'#1b2222',transparent:true,opacity:.42,depthWrite:false}),MARKS);marks.count=0;marks.frustumCulled=false;scene.add(marks);let markAt=0;const markPose=new THREE.Object3D();markPose.rotation.order='YXZ';
function layMarks(length){if(car.spec.alive)return;for(const side of [-1,1]){const back=-car.hz*.62,w=side*car.hx*.82;markPose.position.set(car.x+Math.sin(car.yaw)*back+Math.cos(car.yaw)*w,.125+groundHeight(car.x,car.z),car.z+Math.cos(car.yaw)*back-Math.sin(car.yaw)*w);markPose.rotation.set(-Math.PI/2,car.yaw-(car.slip||0),0);markPose.scale.set(1,length,1);markPose.updateMatrix();marks.setMatrixAt(markAt%MARKS,markPose.matrix);markAt++;}marks.count=Math.min(MARKS,markAt);marks.instanceMatrix.needsUpdate=true;}

// --- Player, vehicles, city ---------------------------------------------------
const outfits={town:hero(),beach:heroAtSea()};let avatar=outfits.town;const indoors=Object.values(outfits).map(o=>o.group);for(const o of Object.values(outfits)){scene.add(o.group);o.group.visible=false;}
const chute=chuteModel();chute.visible=false;scene.add(chute);const held3d={};for(const id of ORDER.slice(1)){const m=weaponModel(id),g=new THREE.Group();m.rotation.x=WEAPONS[id].range?Math.PI/2:.35;g.add(m);g.position.set(0,WEAPONS[id].hold?-.335:-.27,WEAPONS[id].hold?.012:.03);g.visible=false;held3d[id]=g;}
const streak=new THREE.BoxGeometry(.022,.022,1),tracers=Array.from({length:10},()=>{const t=new THREE.Mesh(streak,new THREE.MeshBasicMaterial({color:'#ffe9a0',transparent:true,opacity:0,depthWrite:false}));t.visible=false;t.life=0;scene.add(t);return t;});
const muzzle=new THREE.Group();{const m=new THREE.MeshBasicMaterial({color:'#ffd27a',transparent:true,opacity:.95,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}),star=new THREE.Shape();for(let k=0;k<=14;k++){const a=k/14*Math.PI*2,d=k%2?.07:.2;k?star.lineTo(Math.cos(a)*d,Math.sin(a)*d):star.moveTo(Math.cos(a)*d,Math.sin(a)*d);}muzzle.add(new THREE.Mesh(new THREE.ShapeGeometry(star),m));for(const z of [0,Math.PI/2]){const p=new THREE.Mesh(new THREE.ConeGeometry(.075,.42,5,1,true),m);p.rotation.set(Math.PI/2,z,0);p.position.z=.2;muzzle.add(p);}muzzle.visible=false;muzzle.life=0;scene.add(muzzle);}
/** Notes lying beside the dead, until someone takes them. */
const drops=Array.from({length:12},()=>{const g=new THREE.Group(),note=cashModel(),ring=new THREE.Mesh(new THREE.RingGeometry(.3,.38,24),new THREE.MeshBasicMaterial({color:'#9bf08a',transparent:true,opacity:.6,depthWrite:false,side:THREE.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.y=.03;g.add(note,ring);g.visible=false;scene.add(g);return {g,note,cash:0,who:null,at:0};});
const lockOn=new THREE.Mesh(new THREE.RingGeometry(.42,.52,28),new THREE.MeshBasicMaterial({color:'#ff5a3d',transparent:true,opacity:.8,depthWrite:false,side:THREE.DoubleSide}));lockOn.rotation.x=-Math.PI/2;lockOn.visible=false;scene.add(lockOn);
const vehicles=[];
function addVehicle({kind,color,hp=100,owned=null,x,z,yaw}){const spec=tuned(VEHICLES[kind],owned?.up),v={kind,color,hp,owned,spec,x,z,yaw,speed:0,steer:0,slip:0,hx:spec.hx,hz:spec.hz,model:vehicleModel(kind,color)};scene.add(v.model.group);vehicles.push(v);
 const strays=vehicles.filter(o=>!o.owned&&o!==car&&o!==v);if(strays.length>3)removeVehicle(strays[0]);return v;}
function removeVehicle(v){v.model.dispose();const i=vehicles.indexOf(v);if(i>=0)vehicles.splice(i,1);}
let car=null,walker=null,mode='driving',paused=false,menu=null,down=null,camMode=0,elapsed=0,lastRoad='',toastTimer,walkPhase=0,speech=null;
car=addVehicle({...state.owned[state.active],owned:state.owned[state.active],x:-2.5,z:16,yaw:Math.PI});
const wanted=new Wanted(),missions=new MissionRunner(),city=new CityWorld(scene,car,lite),police=new PoliceForce(scene,lite),stunts=new Stunts(),rivals=new Rivals(scene,label),scenery=new Scenery(scene,lite),life=new StreetLife(scene,lite),out=new OutScene(scene,lite),carParks=new ParkedCars(scene,compact),rooms=new RoomScene(scene),skyline=new Skyline(scene,lite),falling3d=new Drift(scene,lite),street=new Breakables(scene,lite),shutters=new Shutters(scene),pad=new Pad(),crowd=new Crowd(scene,lite),folk=new Everyone(new OutLife(scene,lite),crowd),debris=new Debris(scene),blood=new Blood(scene);let obstacles=city.obstacles;
let punchAt=-9,hurtAt=-99,hornHeld=false,bankAt=0,ringAt=4,cooldown=0,offence=0,lastJunction=null,dialogQueue=[],dialogUntil=0,flooded=false;
let spicyUntil=-1,comboFlash=null,markTimer=0,smokeTimer=0,fovKick=0,peakStars=0,lastStars=0;const missed=new Map();
let trialWait=0,huntTimer=0,rumble=0,padDrive=null,padHorn=false,challenge=readChallenge(location.hash),photo=null,lastZone='',inside=null,trainHit=-9;
let waypoint=null,riding=null,airShown=0,quiet=0;
const alt=p=>(p.y??p.abs??0)-(inside?0:groundHeight(p.x,p.z)),flying=()=>!walking()&&Boolean(car.spec.air),falling=()=>Boolean(walker?.air),where=()=>inside?{x:inside.x,z:inside.z,yaw:inside.yaw,y:0,speed:walker.speed}:focus();
const walking=()=>mode==='walking',focus=()=>walking()?walker:car,frozen=()=>paused||menu||down||photo;

function toast(message){$('toast').textContent=message;$('toast').classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('visible'),Math.max(3600,message.length*75));}
function showError(message){$('error').textContent=message;$('error').lang='bn';$('error').classList.remove('hidden');const reload=el('button','', 'আবার চেষ্টা করো');reload.onclick=()=>location.reload();$('error').appendChild(reload);}
function say(who,lines){dialogQueue.push(...lines.map(text=>({name:PEOPLE[who]?.name||who,text})));}
function runDialog(){if(elapsed<dialogUntil)return;const next=dialogQueue.shift();$('dialog').classList.toggle('hidden',!next);if(next){$('dialog-name').textContent=next.name;$('dialog-text').textContent=next.text;dialogUntil=elapsed+2.4+next.text.length*.045;}}
function clearKeys(){keys.clear();trigger=false;hornHeld=false;audio.horn(false);document.querySelectorAll('[data-key]').forEach(b=>b.classList.remove('active'));}
function pay(amount){state.money=Math.max(0,state.money+amount);if(amount>0)audio.cash();}
function crime(kind){const gained=wanted.crime(kind);police.alert();if(gained>0)toast(wanted.stars===1?'পুলিশ তোমাকে খুঁজছে! একটু সময় পাচ্ছ, সরে পড়ো।':'ওয়ান্টেড স্টার বেড়েছে!');else if(!wanted.stars&&wanted.heat>=20&&elapsed>warnedAt){warnedAt=elapsed+20;toast('মানুষ রেগে গেছে! আবার করলে পুলিশ ডাকবে।');}}
let warnedAt=0;

/** Progress on today's challenge. */
function freshDaily(){if(state.daily?.day!==today())state.daily=newDaily(today(),state.found.length);}
function track(id,amount=1){freshDaily();const won=trackDaily(state.daily,id,amount);if(!won)return;pay(DAILY_CASH+(won.all?DAILY_BONUS:0));audio.good();toast(won.all?'আজকের তিন চ্যালেঞ্জই শেষ! পেলে '+money(DAILY_CASH+DAILY_BONUS):'চ্যালেঞ্জ শেষ: '+won.task.text(won.task.goal)+' · '+money(DAILY_CASH));save();}
function flash(text,bad=false){comboFlash={text,bad,until:elapsed+1.8};}

// --- Pause, panels ------------------------------------------------------------
function pause(value){if(photo)return;paused=value;clearKeys();$('pause-screen').classList.toggle('hidden',!paused);$('pause').textContent=paused?'▶':'Ⅱ';$('pause').setAttribute('aria-label',paused?'আবার চালাও':'বিরতি');armRestart(false);audio.hold(Boolean(frozen()));if(paused){save();$('resume').focus();}}
function openPanel(name){if(paused||down||photo)return;if(inside&&name!=='settings'){toast('আগে বাইরে এসো।');return;}menu=name;clearKeys();audio.hold(true);$('panel').classList.remove('hidden');renderPanel();$('panel-close').focus();}
function closePanel(){menu=null;$('panel').classList.add('hidden');$('bigmap').classList.add('hidden');audio.hold(paused);save();}
function row(title,detail,action,run,{disabled=false,color,initial}={}){const r=el('div','row');if(color){const d=el('span','dot',initial||'');d.style.background=color;r.append(d);}const text=el('div');text.append(el('b','',title),el('small','',detail));r.append(text);if(action){const b=el('button','',action);b.disabled=disabled;b.onclick=run;r.append(b);}return r;}
function renderPanel(){const body=$('panel-body');body.replaceChildren();if(menu==='phone'){$('panel-title').textContent='ফোন';phonePanel(body);}else if(menu==='older'){$('panel-title').textContent='আগের ভার্সন';olderPanel(body);}else if(menu==='modes'){$('panel-title').textContent='মোড ও রেকর্ড';modesPanel(body);}else if(menu==='metro'){$('panel-title').textContent='মেট্রো · '+money(state.money);metroPanel(body);}else if(menu==='vehicles'){$('panel-title').textContent='যেকোনো গাড়ি';vehiclesPanel(body);}else if(menu==='weapons'){$('panel-title').textContent='হাতিয়ার · '+money(state.money);weaponsPanel(body);}else if(menu==='settings'){$('panel-title').textContent='সেটিংস';settingsPanel(body);}else{$('panel-title').textContent='মামুনের গ্যারেজ · '+money(state.money);garagePanel(body);}}
/** Earlier states of the game, kept whole in old/, each with a save of its own. */
const OLDER=[['প্রথম খোলা শহর','২৪ ডিসেম্বর · যেখান থেকে শুরু'],['সেতু, গ্রাম আর বিমানবন্দর','২৬ ডিসেম্বর · পাহাড়, রেললাইন, গোল ম্যাপ'],['জীবন্ত শহর','২৮ ডিসেম্বর · চেনা ঢাকা, খোলা দালান, মানুষের দৈনন্দিন জীবন'],['নতুন মানুষ, গাড়ি আর গাছ','২৮ ডিসেম্বর · কথা বলা, রাতের শহর, গ্রামের জীবন'],['আসল আলো আর নতুন সৈকত','২৯ ডিসেম্বর · সুপার বাইক, বিস্ফোরণ, সাজানো ঘর']];
function olderPanel(body){body.append(el('small','','বেছে নিলে পুরোনো গেমটা খুলবে। সেখানকার টাকা আর মিশন আলাদা থাকে, এখনকারগুলো যেমন আছে তেমনই থাকবে। ফিরতে হলে ওখানে ফোন খোলো বা খেলা থামাও।'));OLDER.forEach(([name,note],n)=>body.append(row(name,note,'খেলো',()=>{save();location.href=new URL('../old/'+(n+1)+'/',import.meta.url).href;})));}
function phonePanel(body){
 const story=STORY[state.story];
 freshDaily();if(missions.mission){body.append(row('যেকোনো গাড়ি চালাও','মিশনের মাঝেও গাড়ি বদলানো যায়','দেখো',()=>switchPanel('vehicles')),el('h3','','এখন চলছে'),row(missions.mission.title,missions.objective(kindNow()),missions.mission.id==='survival'?'শেষ করো':'বাদ দাও',()=>{closePanel();if(endSurvival()){wanted.clear();police.clear();return;}trialWait=0;handle(missions.fail('মিশন বাদ দিয়েছ।'));}));return;}
 body.append(el('h3','','গাড়ি'),row('যেকোনো গাড়ি চালাও','সব গাড়ি ফ্রি, যখন খুশি। V চাপলেও খোলে।','দেখো',()=>switchPanel('vehicles')));
 body.append(row('হাতিয়ার · '+WEAPONS[state.weapon].name,'পিস্তল, শটগান, রাইফেল, লাঠি, গুলতি','দেখো',()=>switchPanel('weapons')));
 body.append(row('ক্যামেরা','নিজের ছবি তোলো, পেছনে শহর বা সৈকত। I চাপলেও খোলে।','সেলফি',()=>{closePanel();openSelfie();},{disabled:!walking()}));
 body.append(el('h3','','আগের ভার্সন'),row('পুরোনো ঢাকা ড্রাইভ','গেমটা আগে যেমন ছিল, সেভাবে খেলো','দেখো',()=>switchPanel('older')));
 body.append(el('h3','','গল্প'));
 if(story){const p=PEOPLE[story.giver];body.append(row(p.name+' · '+story.title,p.role+' · পুরস্কার '+money(story.reward),'কথা বলো',()=>{closePanel();begin(story);},{color:p.color,initial:[...new Intl.Segmenter('bn').segment(p.name)][0].segment,disabled:wanted.stars>0}));}
 else body.append(row('গল্প শেষ!','সব মিশন শেষ করেছ। এখন শহরটা তোমার।'));
 body.append(el('h3','','মোড'),row('টাইম ট্রায়াল ও পালাও!',challenge?'বন্ধুর চ্যালেঞ্জ অপেক্ষা করছে':'মেডেল জেতো, রেকর্ড ভাঙো, বন্ধুকে চ্যালেঞ্জ দাও','দেখো',()=>switchPanel('modes')));
 body.append(el('h3','','টুকটাক কাজ'));for(const [type,j]of Object.entries(JOBS))body.append(row(j.title,j.hint,'শুরু',()=>{closePanel();begin(makeJob(type,focus()));},{disabled:wanted.stars>0}));
 body.append(el('h3','','আজকের চ্যালেঞ্জ · প্রতিটি '+money(DAILY_CASH)));state.daily.ids.forEach((id,i)=>{const t=taskOf(id),n=state.daily.progress[i];body.append(row((n>=t.goal?'✓ ':'')+t.text(t.goal),n>=t.goal?'শেষ!':bn(Math.floor(n))+' / '+bn(t.goal)));});
 body.append(el('h3','','লুকানো জিনিস · '+bn(state.found.length)+' / '+bn(HIDDEN.length)));KEEPSAKES.forEach((k,n)=>{const all=HIDDEN.filter(h=>h.kind===n).length,got=state.found.filter(i=>HIDDEN[i].kind===n).length;body.append(row(k.name,bn(got)+' / '+bn(all)+(got===all?' · সেট পূর্ণ':''),null,null,{color:k.color}));});body.append(el('small','','ওভারব্রিজের ওপরে, পার্কে, মাঠে আর ফুটপাথে খোঁজো। কাছে গেলে ম্যাপে দেখা যায়।'));
 if(wanted.stars)body.append(el('small','','পুলিশের হাত থেকে বাঁচলে তবেই নতুন কাজ নেওয়া যাবে।'));
}
function weaponsPanel(body){
 body.append(el('small','','ঘুসি বা লাঠিতে মানুষ একটু পরে উঠে দাঁড়ায়, গুলিতে মারা যায়। পাশে পড়ে থাকা টাকা তুলে নেওয়া যায়। '+(compact?'':'রাস্তায় 1 থেকে 7 চেপেও বদলানো যায়।')));
 for(const id of ORDER){const w=WEAPONS[id],own=state.weapons.includes(id),locked=(w.story||0)>state.story;body.append(row(w.name,own?w.hint||'সবসময় সাথে আছে':locked?bn(w.story)+'টা গল্পের মিশন শেষ করলে কেনা যাবে':w.hint,own?state.weapon===id?'হাতে আছে':'হাতে নাও':money(w.price),()=>{if(!own){pay(-w.price);state.weapons.push(id);}hold3d(id);save();renderPanel();},{disabled:own?state.weapon===id:!canBuy(id,state)}));}
}
/** Take a weapon in hand, if it has been bought. */
function hold3d(id,tell=false){if(!state.weapons.includes(id)){if(tell)toast(WEAPONS[id].name+' নেই। ফোনের “হাতিয়ার” থেকে কেনো।');return;}state.weapon=id;for(const [k,g]of Object.entries(held3d))g.visible=k===id;if(tell)toast(WEAPONS[id].name);syncMode();}
/** Every vehicle in the game, free, on the nearest road. */
function vehiclesPanel(body){
 const why=falling()||riding?'আগে মাটিতে নামো।':wanted.stars?'পুলিশ পিছনে থাকলে নতুন গাড়ি আসবে না।':missions.step?.type==='race'?'রেসের মাঝে গাড়ি বদলানো যাবে না।':'';
 body.append(el('small','',why||'একটা বেছে নাও, কাছের রাস্তায় চলে আসবে। আপগ্রেড আর রং শুধু নিজের কেনা গাড়িতে থাকে।'));
 for(const [kind,s]of Object.entries(VEHICLES))body.append(row(s.name,'সর্বোচ্চ '+bn(Math.round(s.max*3.6))+' কিমি/ঘণ্টা',kindNow()===kind?'চালাচ্ছ':'চালাও',()=>{closePanel();call(kind);},{disabled:Boolean(why)||kindNow()===kind,color:s.color}));
}
function call(kind){const left=!walking()&&!car.owned?car:null;lend(kind);if(left&&vehicles.includes(left)&&left!==car)removeVehicle(left);updateCamera(1,true);toast(VEHICLES[kind].name+' হাজির। চালাও!');}
/** What an owner asks for lending a vehicle: a little more for a dearer one. */
const fare=kind=>Math.max(20,Math.min(300,Math.round((VEHICLES[kind].price||4000)*.02/10)*10));
function switchPanel(name){menu=name;renderPanel();$('panel').firstElementChild.scrollTop=0;$('panel-close').focus();}
function challengeText(){return challenge.circuit?challenge.circuit.name+' '+timeText(challenge.time)+'-এর কমে শেষ করো':'পুলিশের হাত থেকে '+timeText(challenge.time)+'-এর বেশি টিকে থাকো';}
function modesPanel(body){
 const busy=wanted.stars>0||Boolean(missions.mission),play=mission=>()=>{closePanel();begin(mission);},best=state.records.survival[0];
 if(challenge)body.append(el('h3','','বন্ধুর চ্যালেঞ্জ'),row(challenge.circuit?.name||'পালাও!',challengeText(),'শুরু',play(challenge.circuit?trialMission(challenge.circuit):survivalMission()),{disabled:busy,color:'#6fd0c8',initial:'চ'}));
 body.append(el('h3','','টাইম ট্রায়াল'));
 for(const c of CIRCUITS){const r=state.records.trial[c.id],m=r?medalFor(c,r.time):-1;body.append(row(c.name+(m>=0?' · '+MEDALS[m]:''),c.hint+' · '+bn((c.length/1000).toFixed(1))+' কিমি · '+MEDALS.map((n,k)=>n+' '+timeText(c.medals[k])).join(', '),'শুরু',play(trialMission(c)),{disabled:busy}));}
 body.append(el('h3','','পালাও!'),row('পুলিশ থেকে টিকে থাকো','২ স্টার দিয়ে শুরু, ৪০ সেকেন্ড পরপর বাড়ে। প্রতি সেকেন্ডে ৳১২, ধরা পড়লে জরিমানা নেই।','শুরু',play(survivalMission()),{disabled:busy}));
 body.append(el('h3','','রেকর্ড বোর্ড'));let any=false;
 for(const c of CIRCUITS){const r=state.records.trial[c.id];if(!r)continue;any=true;body.append(row(c.name+' · '+timeText(r.time),VEHICLES[r.kind].name,'চ্যালেঞ্জ দাও',()=>share(c.id,r.time)));}
 state.records.survival.forEach((t,n)=>{any=true;body.append(n?row(bn(n+1)+'. '+timeText(t),'পালাও!'):row('পালাও! · '+timeText(t),'সবচেয়ে বেশি টিকে থাকা','চ্যালেঞ্জ দাও',()=>share('survival',best)));});
 if(!any)body.append(el('small','','এখনো কোনো রেকর্ড নেই। একটা মোড খেললেই এখানে উঠবে।'));else body.append(el('small','','রেকর্ড এই ব্রাউজারে থাকে। “চ্যালেঞ্জ দাও” একটা লিংক বানায়, বন্ধু সেটা খুললে তোমার সময়টা ভাঙার চেষ্টা করতে পারবে।'));
}
async function share(id,time){
 const url=location.origin+location.pathname+challengeHash(id,time),name=CIRCUITS.find(c=>c.id===id)?.name||'পালাও!',text='ঢাকা ড্রাইভ: '+name+' মোডে আমার রেকর্ড '+timeText(time)+'। ভাঙতে পারবে?';
 try{if(navigator.share)await navigator.share({title:'ঢাকা ড্রাইভ',text,url});else{await navigator.clipboard.writeText(text+' '+url);toast('চ্যালেঞ্জ লিংক কপি হয়েছে। বন্ধুকে পাঠাও!');}}
 catch(error){if(error?.name!=='AbortError')toast('লিংক কপি করা গেল না: '+url);}
}
function metroPanel(body){
 const p=focus(),from=nearestStation(p.x,p.z,8);if(!from)return;const race=missions.step?.type==='race',why=wanted.stars?'পুলিশ পিছনে থাকলে মেট্রোয় ওঠা যাবে না।':race?'রেসের মাঝে মেট্রো নেই।':'';
 body.append(el('h3','',from.name));for(const to of STATIONS)if(to!==from)body.append(row(to.name,rideText(from,to)+' · রাস্তায় জ্যাম, ওপরে নেই',money(FARE),()=>ride(from,to),{disabled:Boolean(why)||state.money<FARE,color:'#6fd0c8',initial:'মে'}));
 body.append(el('small','',why||'গাড়ি এখানেই থাকবে। নেমে R চাপলে নিজের গাড়ি কাছে চলে আসবে।'));
}
function ride(from,to){
 const minutes=rideMinutes(from,to);closePanel();pay(-FARE);car.speed=0;car.slip=0;mode='walking';stunts.clearChain();state.clock=(state.clock+minutes)%DAY_MINUTES;if(missions.time!==null)missions.time=Math.max(5,missions.time-minutes*1.5);
 walker={x:to.x+5,z:to.z,y:.22,yaw:-Math.PI/2,speed:0,vy:0};city.updateDistrict(walker.x,walker.z);city.resetPopulation(walker);obstacles=city.obstacles;syncMode();updateCamera(1,true);audio.tone(740,.25,.16,'sine');toast(to.name+'। দরজা বাঁ দিকে খুলবে।');save();
}
function settingsPanel(body){
 const s=state.settings,redo=()=>{save();renderPanel();};
 body.append(row('গ্রাফিক্স',(s.quality==='auto'?'গতি কমলে নিজে থেকেই হালকা হয়':'ছায়া আর ছবির সূক্ষ্মতা বদলায়')+(card?' · '+cardLabel(card):''),QUALITY[s.quality],()=>{s.quality=nextOption(QUALITY,s.quality);noShade=false;try{localStorage.removeItem(PACE_KEY);}catch{/* no storage */}setQuality(LEVELS[s.quality]);redo();}),
  row('ঋতু','শীতে কুয়াশা আর চাদর, বসন্তে ঝরা কৃষ্ণচূড়া, বর্ষায় কদম আর বৃষ্টি',SEASON_CHOICES[s.season],()=>{s.season=nextOption(SEASON_CHOICES,s.season);bringSeason();redo();}),
  row('উৎসবের সাজ','বৈশাখে আলপনা আর নিশান, ঈদে আলো আর চাঁদ',FESTIVALS[s.festival],()=>{s.festival=nextOption(FESTIVALS,s.festival);dressCity();redo();}),
  row('রক্ত','মানুষের গায়ে ধাক্কা লাগলে অল্প রক্ত দেখাবে',s.blood?'চালু':'বন্ধ',()=>{s.blood=!s.blood;if(!s.blood)blood.clear();redo();}),
  row('FPS দেখাও','প্রতি সেকেন্ডে কত ছবি আঁকা হচ্ছে',s.fps?'চালু':'বন্ধ',()=>{s.fps=!s.fps;redo();}),
  row('গেমপ্যাড',pad.connected?'যুক্ত আছে':'লাগিয়ে যেকোনো বোতাম চাপো'),el('small','',PAD_HELP));
}
/** Bring in a season: the air, the ground, the trees and what people wear. */
let season=null;
function bringSeason(){const now=seasonFor(state.settings.season);if(now===season)return;season=now;const s=SEASONS[now];sky.season=now;weather.uDry.value=s.dry;weather.uKadam.value=s.kadam;wearing.shawl=s.shawl;city.setSeason(s);falling3d.season=s;if(now==='monsoon')sky.wet=Math.max(sky.wet,.5);}
// Weaker graphics also draw the small things less far.
onLevel=n=>city.setReach([.6,.8,1][n]);onLevel(level);
function dressCity(){bringSeason();scenery.dress(missions.mission?.festival||festivalFor(state.settings.festival));}
function garagePanel(body){
 const here=vehicles.find(v=>v.owned&&Math.hypot(v.x-place('garage').x,v.z-place('garage').z)<16)||null,redo=()=>{save();renderPanel();};
 if(here){const cost=repairCost(here.hp);body.append(el('h3','',here.spec.name),row('মেরামত',here.hp>=100?'গাড়ি একদম ঠিক আছে':'অবস্থা '+bn(Math.round(here.hp))+'%',money(cost),()=>{pay(-cost);here.hp=here.owned.hp=100;mend(here);redo();},{disabled:cost===0||state.money<cost}));
  body.append(row('রং বদলাও','৳৩০০। রং বদলালে পুলিশ আর চিনতে পারে না।'));const list=el('div','paints');for(const c of state.found.length>=HIDDEN.length?[...PAINTS,GOLD]:PAINTS){const b=el('button',c===here.color?'current':'');b.style.background=c;b.setAttribute('aria-label','রং '+c);b.disabled=c===here.color||state.money<300;b.onclick=()=>{pay(-300);here.color=here.owned.color=c;here.model.dispose();here.model=vehicleModel(here.kind,c);scene.add(here.model.group);dress(here);if(wanted.stars&&!lastSeen){wanted.clear();police.clear();}syncMode();redo();};list.append(b);}body.append(list);
  body.append(el('h3','','আপগ্রেড · '+here.spec.name));const up=here.owned.up||newUpgrades();for(const [k,u]of Object.entries(UPGRADES)){const level=up[k],price=upgradeCost(here.spec.price,level),top=level>=MAX_LEVEL;body.append(row(u.name+' '+'●'.repeat(level)+'○'.repeat(MAX_LEVEL-level),u.hint,top?'সর্বোচ্চ':money(price),()=>{pay(-price);here.owned.up={...up,[k]:level+1};here.spec=tuned(VEHICLES[here.kind],here.owned.up);audio.good();redo();},{disabled:top||state.money<price}));}}
 body.append(el('h3','','তোমার গাড়ি'));state.owned.forEach((o,i)=>{const out=vehicles.find(v=>v.owned===o);body.append(row(VEHICLES[o.kind].name,'অবস্থা '+bn(Math.round(o.hp))+'%',out===car&&!walking()?'চালাচ্ছ':'বের করো',()=>{takeOut(i);closePanel();},{disabled:out===car&&!walking(),color:o.color}));});
 body.append(el('h3','','কেনো'));const full=state.owned.length>=8;for(const [kind,s]of Object.entries(VEHICLES))if(s.price)body.append(row(s.name,'সর্বোচ্চ '+bn(Math.round(s.max*3.6))+' কিমি/ঘণ্টা'+(full?' · গ্যারেজ ভরা':''),money(s.price),()=>{pay(-s.price);state.owned.push({kind,color:s.color,hp:100});takeOut(state.owned.length-1);redo();toast(s.name+' এখন তোমার!');},{disabled:full||state.money<s.price}));
}
/** Bring an owned vehicle out beside the garage and make it the current one. */
function takeOut(i){const o=state.owned[i],g=place('garage');state.active=i;if(!walking()&&car.owned!==o)leaveSeat(g.x+5.6,g.z);for(const v of [...vehicles])if(v.owned&&v!==car)removeVehicle(v);const old=vehicles.find(v=>v.owned===o);if(old)removeVehicle(old);if(car?.owned&&vehicles.includes(car))removeVehicle(car);if(o.hp<30)o.hp=30;car=addVehicle({...o,owned:o,x:g.x-1.5,z:g.z-3,yaw:0});syncMode();}
function leaveSeat(x,z){walker={x,z,y:.22,yaw:car.yaw,speed:0,vy:0};mode='walking';}

// --- Missions -----------------------------------------------------------------
const kindNow=()=>walking()?null:car.kind;
const context=()=>{const p=focus();return {x:p.x,z:p.z,speed:alt(p)>2.6&&!riding?9:p.speed,kind:kindNow(),stars:wanted.stars};};
/** Races need a vehicle: a lent rickshaw, whatever is beside you, or your own car. */
function mount(job){
 const p=focus();if(job==='rickshaw'){if(kindNow()==='rickshaw')return;if(!walking())car.speed=0;car=addVehicle({kind:'rickshaw',color:'#c94f7c',x:p.x,z:p.z,yaw:0});}
 else if(walking()){if(!vehicles.includes(car)||car.hp<=0||Math.hypot(car.x-p.x,car.z-p.z)>30){const own=vehicles.find(v=>v.owned),o=state.owned[state.active];car=own||addVehicle({...o,owned:o,x:p.x,z:p.z,yaw:0});}}
 else return;
 mode='driving';walker=null;clearKeys();
}
/** Hand over a job vehicle on the nearest road, clear of whatever stands there. */
function lend(kind){
 if(kindNow()===kind)return;const p=focus();if(!walking())car.speed=0;car=addVehicle({kind,color:VEHICLES[kind].color,x:p.x,z:p.z,yaw:0});mode='driving';walker=null;clearKeys();toRoad();if(sideOf(car)!=='city'){for(let n=0;n<4&&vehicles.some(v=>v!==car&&Math.hypot(v.x-car.x,v.z-car.z)<v.hz+car.hz+1);n++){const r=nearestOutroad({x:car.x+Math.sin(car.yaw)*10,z:car.z+Math.cos(car.yaw)*10});Object.assign(car,{x:r.x+Math.cos(r.yaw)*2,z:r.z-Math.sin(r.yaw)*2,yaw:r.yaw});}updateCamera(1,true);return;}
 const axis=Math.abs(Math.cos(car.yaw))>.7?'z':'x',step=car[axis]>0?-9:9;for(let n=0;n<4&&vehicles.some(v=>v!==car&&Math.hypot(v.x-car.x,v.z-car.z)<v.hz+car.hz+1);n++)car[axis]+=step;
 clearAround(car,12);updateCamera(1,true);
}
function clearAround(p,radius){for(const a of city.actors)if(Math.hypot(a.pose.x-p.x,a.pose.z-p.z)<radius)city.spawn(a,car,true);}
/** Some missions leave their vehicle waiting for you; keep one there until it is taken. */
/** A car whose driver has jumped out rolls on until it slows down or meets something. */
function coast(dt){
 if(!car.rolls)return;if(!walking()||car.spec.air||car.toss){car.rolls=false;return;}
 const {x,z,yaw,speed}=car,r=advanceCar({x,z,yaw,speed,steer:0,slip:0},{},dt,obstacles.concat(city.dynamic,street.obstacles(car,car.speed),folk.obstacles(),vehicles.filter(v=>v!==car&&(v.abs??0)<groundHeight(v.x,v.z)+3).map(vehicleBounds),police.obstacles(),rivals.obstacles()),car.spec);
 Object.assign(car,r.car);car.speed-=Math.sign(car.speed)*Math.min(Math.abs(car.speed),2.4*dt);followGround(dt,groundHeight(x,z));
 for(const k of r.contacts){const a=k.obstacle.actor;let force=k.speed;
  if(a?.rival)rivals.shove(a.rival,k.normal,Math.min(9,k.impulse/300));else if(a?.police)police.shove(a,k.normal,Math.min(14,k.impulse/1300));
  else if(a){const e=a.wild?folk.impact(k):city.impact(k);if(!e)continue;if(e.fallen)bleed(a,k.obstacle,k.speed,{x:-k.normal.x,z:-k.normal.z});if(e.kind==='person'){force=0;if(e.fallen){crime('person');city.panic(car.x,car.z,24);}}}
  if(force>1.5&&cooldown<=0){audio.crash(force);cooldown=.7;}if(force>2.4&&!car.spec.alive)bash(car,k.normal,k.point,force);car.hp=Math.max(0,car.hp-crashDamage(force,car.spec).vehicle);if(car.owned)car.owned.hp=car.hp;}
 if(Math.abs(car.speed)<.25){car.speed=0;car.rolls=false;}
}
function parkLoan(){const s=missions.step;if(s?.type!=='get'||s.x===undefined||LAND.slots.some(q=>q.kind===s.kind&&Math.hypot(q.x-s.x,q.z-s.z)<12&&!carParks.taken.has(q.seed))||vehicles.some(v=>v.kind===s.kind&&v.hp>0&&Math.hypot(v.x-s.x,v.z-s.z)<12))return;clearAround(s,7);addVehicle({kind:s.kind,color:VEHICLES[s.kind].color,x:s.x,z:s.z,yaw:0});syncMode();}
function startTrial(){
 mount();const c=missions.mission.circuit;if(car.hp<30){car.hp=30;if(car.owned)car.owned.hp=30;}Object.assign(car,lineAt(raceLine(c.start,c.points),-6,2.6),{speed:0,steer:0,slip:0});stunts.clearChain();
 for(const v of [...vehicles])if(v!==car&&Math.hypot(v.x-car.x,v.z-car.z)<18)removeVehicle(v);city.updateDistrict(car.x,car.z);city.resetPopulation(car);obstacles=city.obstacles;clearAround(car,17);trialWait=3.2;syncMode();updateCamera(1,true);audio.tone(520,.18,.2,'square');
}
function finishTrial(time,circuit){
 const c=circuit,r=recordTrial(state.records,c,time,car.kind),won=beats(challenge,c.id,time);pay(r.cash);audio.good();
 toast(timeText(time)+(r.medal>=0?' · '+MEDALS[r.medal]:'')+(won?' · চ্যালেঞ্জ জিতেছ!':r.best?' · নতুন রেকর্ড!':'')+' · '+money(r.cash));if(won)challenge=null;ringAt=Math.max(ringAt,elapsed+14);save();
}
/** Closes a survival run, however it ended. Returns false when none was running. */
function endSurvival(){
 if(missions.mission?.id!=='survival')return false;const time=missions.age;missions.stop();if(time<1)return true;const best=recordSurvival(state.records,time),won=beats(challenge,'survival',time),cash=survivalPay(time);if(won)challenge=null;pay(cash);
 toast('টিকেছ '+timeText(time)+(won?' · চ্যালেঞ্জ জিতেছ!':best?' · নতুন রেকর্ড!':'')+' · '+money(cash));ringAt=Math.max(ringAt,elapsed+14);save();return true;
}
function startRace(){
 if(missions.step.solo){startTrial();return;}
 mount(missions.mission.job);const from={x:ROAD_CENTERS[roadIndex(car.x)],z:ROAD_CENTERS[roadIndex(car.z)]},slot=rivals.start(from,missions.step.points,car.kind);
 if(car.hp<30){car.hp=30;if(car.owned)car.owned.hp=30;}Object.assign(car,slot,{speed:0,steer:0,slip:0});stunts.clearChain();
 for(const v of [...vehicles])if(v!==car&&Math.hypot(v.x-from.x,v.z-from.z)<18)removeVehicle(v);for(const a of city.actors)if(Math.hypot(a.pose.x-from.x,a.pose.z-from.z)<17)city.spawn(a,car,true);
 missions.time=Math.max(missions.time,30);syncMode();updateCamera(1,true);audio.tone(520,.18,.2,'square');
}
const PLACE=['১ম','২য়','৩য়','৪র্থ'],PRIZE=[1.5,1,.5];
/** Turn a finished race into a result: jobs pay by place, story races need the top two. */
function judge(events){
 const at=rivals.position(rivals.line.total);rivals.end();if(events.some(e=>e.type==='fail'))return events;
 const done=events.find(e=>e.type==='done'),job=done?.mission.job,lost=job?at===4:at>2;if(at===1)track('win');
 if(lost){const reason=PLACE[at-1]+' হয়েছ। '+(job?'সবার শেষে পুরস্কার নেই।':'অন্তত ২য় হতে হবে।');return done?[{type:'fail',reason,mission:done.mission}]:missions.fail(reason);}
 if(done)Object.assign(done,{place:at,reward:Math.round(done.mission.reward*(job?PRIZE[at-1]:1))});else toast(PLACE[at-1]+' হয়েছ!');return events;
}
function begin(mission){if(riding||falling()){toast('আগে মাটিতে নামো।');return;}if(flying()&&(mission.steps[0].type==='race'||mission.id==='survival'))lend('gt');if(JOBS[mission.job]?.lend)lend(JOBS[mission.job].lend);if(mission.steps[0].type==='race'||mission.id==='survival')mount(mission.job);if(mission.id==='survival'&&car.hp<30){car.hp=30;if(car.owned)car.owned.hp=30;}if(mission.lines)say(mission.giver,mission.lines);if(mission.clock!==undefined)state.clock=mission.clock;if(mission.rain){sky.setRain(true,260);sky.wet=Math.max(sky.wet,.7);}missions.start(mission,context());if(missions.step?.type==='race')startRace();parkLoan();dressCity();toast(mission.title+' শুরু!');}
function handle(events){for(const e of events){
 if(e.type==='heat'){wanted.raise(e.stars);police.alert();if(missions.mission?.id==='survival'&&e.stars>2)toast('পুলিশ আরও বাড়ল! '+'★'.repeat(e.stars));}
 else if(e.type==='lap')finishTrial(e.time,e.circuit);
 else if(e.type==='step'){audio.tone(880,.2,.15,'triangle');if(missions.step?.type==='race')startRace();}
 else if(e.type==='checkpoint'){audio.tone(1040,.18,.16,'triangle');toast('চেকপয়েন্ট! বাকি '+bn(e.left)+'টি');}
 else if(e.type==='person'&&e.way==='out'){client.group.position.set(e.x+5.4,.22+groundHeight(e.x+5.4,e.z),e.z);client.group.visible=true;client.until=elapsed+8;}
 else if(e.type==='person')client.group.visible=false;
 else if(e.type==='done'&&e.mission.id==='trial')continue;
 else if(e.type==='done'){const reward=e.reward??e.mission.reward;pay(reward);if(e.mission.id==='job'){state.jobs++;track('job');}else{state.story++;ringAt=elapsed+14;if(e.mission.outro)say(e.mission.giver,[e.mission.outro]);}audio.good();toast(e.mission.title+(e.place?': '+PLACE[e.place-1]+'! ':' শেষ! ')+'পেলে '+money(reward));client.until=client.until||0;save();}
 else if(e.type==='fail'){audio.bad();rivals.end();client.group.visible=false;dialogQueue.length=0;toast('মিশন ব্যর্থ: '+e.reason);}
}}

// --- Getting in and out, police, hospital ------------------------------------
function syncMode(){if(walking())outArm.visible=false;const w=walking(),air=flying(),body=document.body.classList;avatar.group.visible=w;for(const o of Object.values(outfits))if(o!==avatar)o.group.visible=false;const hand=avatar.elbows[0];for(const [id,g]of Object.entries(held3d)){if(g.parent!==hand)hand.add(g);g.visible=id===state.weapon&&!riding&&!falling()&&!walker?.swim;}chute.visible=falling()&&walker.air.open;body.toggle('flying',air);body.toggle('falling',falling());body.toggle('riding',Boolean(riding));for(const v of vehicles)if(v.model.driver)v.model.driver.group.visible=v===car&&!w;document.body.classList.toggle('walking',w);$('mode-label').textContent=w?'পায়ে হাঁটা':car.spec.name;$('car-name').textContent=w?'পায়ে হেঁটে':car.spec.name;$('drive-label').textContent=w?'হাঁটো':air?'ওড়াও':'চালাও';$('brake-label').dataset.key=w&&!falling()?'ShiftLeft':'Space';nitroTouch.dataset.key=w?'Space':'ShiftLeft';body.toggle('swimming',Boolean(w&&walker?.swim));$('brake-label').textContent=falling()?walker.air.open?'ধীরে':'প্যারাশুট':w?'দৌড়াও':air?'ওপরে':'ব্রেক';nitroTouch.textContent=w?'লাফ':air?'নিচে':'নাইট্রো';$('space-label').textContent=falling()?'প্যারাশুট':w?'লাফ / দেয়াল টপকাও':air?'ওপরে ওঠো':'ড্রিফট';$('shift-label').textContent=air?'নিচে নামো':w?'দৌড়':'নাইট্রো';$('nitro-name').textContent=air?'উচ্চতা':'নাইট্রো';$('swap').classList.toggle('hidden',!w&&!gun()||riding||air||state.weapons.length<2);$('accelerate-label').textContent=w?'সামনে':'চালাও';$('action').textContent=$('action-label').textContent=w?state.weapon==='fist'?'ঘুসি':WEAPONS[state.weapon].name:'হর্ন';$('action-key').textContent=w?'X':'H';$('vehicle-hp').style.visibility=w?'hidden':'visible';$('game').dataset.mode=mode;$('game').dataset.vehicle=w?'':car.kind;}
const solids=()=>obstacles.concat(vehicles.filter(v=>v!==car||walking()).map(vehicleBounds));
function reachable(){
 const parked=vehicles.filter(v=>!v.burnt&&!v.fire).map(v=>({v,d:Math.max(0,Math.hypot(v.x-walker.x,v.z-walker.z)-Math.max(0,v.hz-2.15))})).filter(o=>o.d<3.5).sort((a,b)=>a.d-b.d)[0];if(parked&&Math.abs((parked.v.abs??groundHeight(parked.v.x,parked.v.z))-walker.y)>1.6||!parked&&alt(walker)>1)return null;if(parked)return {v:parked.v,name:parked.v.spec.name};
 const unit=police.units.find(u=>u.foot&&Math.hypot(u.x-walker.x,u.z-walker.z)<3.4);if(unit)return {unit,name:VEHICLES[unit.rab?'rab':'police'].name};
 const lot=carParks.nearest(walker.x,walker.z,3.2);if(lot)return {actor:lot,lot,name:VEHICLES[lot.kind].name};
 const actor=city.nearestVehicle(walker.x,walker.z,3.7);return actor?{actor,name:VEHICLES[actor.kind].name}:null;
}
const doorHere=()=>{if(!walking()||inside||alt(walker)>1)return null;const list=sideOf(walker)==='city'?city.doors:LAND.doors;return list.find(d=>Math.hypot(d.x-walker.x,d.z-walker.z)<1.7)||null;};
/** Go through a door into its room, unless the police are watching. */
function enter(d){
 if(isShut(d,state.clock/60)){const h=hoursOf(d).open;toast('দোকান বন্ধ। সকাল '+bn(Math.floor(h))+'টার পরে খুলবে।');audio.knock('metal',.5);return;}
 if(wanted.stars&&police.nearest(walker)<30){toast('পুলিশ দেখছে! আগে চোখের আড়ালে যাও।');return;}
 const room=rooms.open(d.room,d.seed,d.home?'up':null,indoors);inside={...d,name:d.title||(d.site?SITES[d.site]:ROOM_NAMES[d.room])};walker={x:ROOM.x+room.entry.x,z:ROOM.z+room.entry.z,y:0,yaw:0,speed:0,vy:0};clearKeys();speech=null;audio.tone(240,.12,.12,'square');obstacles=rooms.obstacles();updateCamera(1,true);toast(inside.name+(wanted.stars?' · লুকিয়ে থাকলে স্টার কমবে':''));
}
function leave(){leave2(inside);}
function leave2(d){inside=null;rooms.close();walker={x:d.x,z:d.z,y:groundHeight(d.x,d.z)+(sideOf(d)==='city'?.22:.02),yaw:d.yaw,speed:0,vy:0};obstacles=city.obstacles;clearKeys();audio.tone(200,.12,.12,'square');updateCamera(1,true);}
const deedHere=()=>rooms.room?.spots.find(s=>(s.lvl??0)===rooms.level(walker.y)&&Math.hypot(s.x+ROOM.x-walker.x,s.z+ROOM.z-walker.z)<1.25)||null,atExit=()=>walker.z-ROOM.z<rooms.room.entry.z+1.1&&Math.abs(walker.x-ROOM.x)<1.6&&walker.y<1;
function act(deed){
 if(deed==='up'){const at=inside,room=rooms.open('flat',at.seed+77,'roof',indoors);inside={...at,name:'ওপরের বাসা'};obstacles=rooms.obstacles();walker={...walker,x:ROOM.x+room.w/2-2.9,z:ROOM.z-room.d/2+1.6,yaw:0,speed:0};clearKeys();audio.tone(300,.12,.1,'triangle');updateCamera(1,true);toast('ওপরের তলা');return;}
 if(deed==='roof'){const at=inside,y=roofUnder(at.home.x,at.home.z,99,city.obstacles);inside=null;rooms.close();obstacles=city.obstacles;if(y<2){leave2(at);return;}walker={x:at.home.x,z:at.home.z,y,yaw:at.yaw,speed:0,vy:0};clearKeys();audio.tone(300,.12,.1,'triangle');syncMode();updateCamera(1,true);toast('ছাদে উঠেছ! পুরো পাড়া দেখা যায়।');return;}
 const d=DEEDS[deed];if(d.minutes&&missions.time!==null){toast('মিশনের সময় চলছে, এখন না।');return;}if(state.money<d.cost){toast('টাকা কম। লাগবে '+money(d.cost));return;}if(d.cost)pay(-d.cost);if(d.health)state.health=Math.min(100,state.health+d.health);if(d.nitro)stunts.charge(d.nitro);
 if(d.minutes){state.clock=(state.clock+d.minutes)%DAY_MINUTES;}['snack','drink','meal','lunch'].includes(deed)?audio.munch():audio.tone(660,.18,.12,'triangle');toast(d.said);save();
}
function interact(force=false){if(chat){endChat();return;}if(frozen()||falling()||boarding||walker?.step)return;if(walker?.swim){toast('আগে পাড়ে ওঠো।');return;}if(riding){if(force===true)changeDeck();else getOff();return;}if(inside){const s=deedHere();if(s)act(s.deed);else if(atExit())leave();return;}force=force===true;
 if(flying()&&alt(car)-roofHere(car)>2){bail();return;}
 if(!walking()){
  if(car.toss&&!car.toss.landed)return;const pace=car.speed,moving=Math.abs(pace)>1.2;let out=null;
  const p=(car.abs??0)>groundHeight(car.x,car.z)+2.6?{x:car.x+Math.cos(car.yaw)*1.6,z:car.z-Math.sin(car.yaw)*1.6,y:.22,yaw:car.yaw,speed:0}:(out=leapOut(car,obstacles.concat(city.dynamic,vehicles.filter(v=>v!==car).map(carObstacle))))?.p;if(!p){toast('পাশে জায়গা নেই। একটু সরিয়ে নাও।');return;}
  if(car.spec.air){if(moving)car.abs=Math.min(car.abs??0,roofHere(car));car.speed=0;}else if(!moving||!out)car.speed=0;car.slip=car.steer=0;car.rolls=Math.abs(car.speed)>.2;stunts.burning=false;walker={...p,y:Math.max(p.y+groundHeight(p.x,p.z),(car.abs??0)>2.6?car.abs:0),vy:0};{const side=(p.x-car.x)*Math.cos(car.yaw)-(p.z-car.z)*Math.sin(car.yaw)>0?1:-1;if(!car.spec.air){openDoor(car,car.kind,side,car.color,car.lost);swingDoor.a=.9;if(moving)swingDoor.to=0;else stepTo({x:car.x+Math.cos(car.yaw)*side*car.hx*.4,z:car.z-Math.sin(car.yaw)*side*car.hx*.4,y:walker.y+.1},{...walker},.42,'out');}}mode='walking';clearKeys();if(out?.roll){walker.toss=toss(out.roll.up,Math.PI*2*(Math.random()<.5?-1:1));walker.knock={x:out.roll.x,z:out.roll.z};hurt(Math.min(out.harm,Math.max(0,state.health-8)));audio.crash(Math.min(6,2+Math.abs(pace)*.12));}syncMode();updateCamera(1,!moving);return;
 }
 const vessel=canBoard();if(vessel){getOn(vessel);return;}
 const near=reachable();
 if(!near&&onRoof()){climbDown();return;}
 if(near){
  if(near.unit&&!force){toast('পুলিশ গাড়ি ধার দেয় না। জোর করে নিতে T চাপো।');return;}
  else if(near.actor&&!force&&wanted.stars){toast('পুলিশ পিছনে, কেউ গাড়ি দেবে না। জোর করে নিতে T চাপো।');return;}
  else if(near.actor&&!force&&state.money<fare(near.actor.kind)){toast('ভাড়া '+money(fare(near.actor.kind))+' লাগবে। ফোন থেকে ফ্রি গাড়িও নিতে পারো।');return;}
  board3d(near,force);return;
 }
 const door=doorHere();if(door){enter(door);return;}
 if(!usePlace(true))snack();
}
// --- Talking to people ---------------------------------------------------------
let chat=null,seeds=new WeakMap(),nextSeed=1;
const seedOf=a=>{if(!seeds.has(a))seeds.set(a,nextSeed++*7+Math.floor(Math.random()*7));return seeds.get(a);};
/** The nearest person within arm's reach who has time to stop. */
function someone(){
 if(!walking()||inside||riding||walker.air||walker.swim||walker.toss||walker.step||boarding||alt(walker)>1.5||wanted.stars>1)return null;let best=null,d0=9;const see=(a,x,z)=>{const dx=x-walker.x,dz=z-walker.z,d=Math.hypot(dx,dz),ahead=(dx*Math.sin(walker.yaw)+dz*Math.cos(walker.yaw))/(d||1);if(d>2.3||d>.9&&ahead<.1)return;const k=d-ahead*1.3-(a.slot?.q.pose==='serve'?.7:0);if(k<d0){d0=k;best=a;}};
 for(const a of city.actors)if(a.kind==='person'&&!a.crash&&!a.flee&&!a.fight&&!a.gawk?.angry&&!a.inside&&!a.asleep)see(a,a.pose.x,a.pose.z);
 for(const a of crowd.list)if(a.m.group.visible&&a.slot&&!a.crash&&!a.brawl&&crowd.time>=a.flee&&!['jummah','prayer'].includes(a.slot.s.kind)&&!['football','tag','jog','cross'].includes(a.slot.q.pose))see(a,a.x,a.z);return best;
}
function startChat(){
 const a=!chat&&!frozen()&&someone();if(!a)return;const wild=Boolean(a.wild),q=a.slot?.q,s=a.slot?.s,seller=wild&&(q.pose==='serve'||s.kind==='veg'&&q.pose==='ground'||s.kind==='cobbler'&&q.pose==='ground'),goods=seller?{tea:'tea',fruit:'fruit',veg:'veg',shop:'shop',cobbler:'cobbler'}[s.kind]:!wild&&a.carry==='head'?'basket':null,m=a.m||a,says=wild&&GOSSIP[s.kind];
 const t=new Talk({seed:seedOf(a),look:a.look??m.look,child:Boolean(a.child),goods,gossip:!seller&&says?says[Math.floor(Math.random()*says.length)]:null,known:a.known});
 a.chat={until:1e9,speak:clockOf(a)+2.4};chat={a,t,name:seller||goods?'দোকানদার':a.child?'ছোট্ট একজন':(a.look??m.look)===1?'পথচারী আপা':(a.look??m.look)===3?'মুরুব্বি':a.name||'পথচারী'};speech=null;clearKeys();walker.speed=0;document.body.classList.add('chatting');showChat();audio.tone(520,.08,.06,'sine');
}
const clockOf=a=>a.wild?crowd.time:city.time;
function showChat(){const {t,name}=chat;$('chat').classList.remove('hidden');$('chat-face').textContent=t.face;$('chat-name').textContent=name+(t.asked.size?' · '+TEMPERS[t.temper]:'');$('chat-line').textContent=t.line;const box=$('chat-options');box.replaceChildren(...t.options().map((o,i)=>{const b=document.createElement('button'),n=document.createElement('i');b.type='button';n.textContent=bn(i+1);b.append(n,o.text);b.onclick=()=>sayTo(o.id);return b;}));}
function sayTo(id){
 if(!chat||chat.ending)return;const {a,t}=chat,p=focus(),now=clockOf(a),places=landmarks.map((q,i)=>({name:q.name,x:q.x,z:q.z,new:!state.visited.includes(i),d:Math.hypot(q.x-p.x,q.z-p.z)})).filter(q=>q.d>60&&sideOf(q)==='city').sort((m,n)=>(n.new-m.new)*400+m.d-n.d).slice(0,4),r=t.choose(id,{money:state.money,places});a.chat.speak=now+Math.min(4,1+r.line.length*.05);a.chat.happy=t.mood>=1.2;a.known=t.mood;audio.tone(t.mood<-1?190:330+t.mood*30,.07,.05,'triangle');
 for(const e of r.effects){
  if(e.type==='pay')pay(-e.amount);else if(e.type==='goods'){if(e.health){state.health=Math.min(100,state.health+e.health);audio.munch();track('eat');}toast(e.name+' কেনা হলো।'+(e.good?' দরদামে জিতেছ!':''));}
  else if(e.type==='way'){setWaypoint(e.place);}
  else if(e.type==='hint'){const k=keepsakes.filter(k=>!state.found.includes(k.i)).sort((m,n)=>Math.hypot(m.x-p.x,m.z-p.z)-Math.hypot(n.x-p.x,n.z-p.z))[0];if(k)setWaypoint({x:k.x,z:k.z,name:'লুকানো জিনিস'});else{pay(100);toast('সব জিনিস আগেই পেয়েছ, তাই ৳১০০ বকশিশ পেলে!');}}
  else if(e.type==='nod')a.chat.nod=now+.9;else if(e.type==='angry'){a.chat.angry=now+3.5;audio.tone(150,.16,.09,'sawtooth');}else if(e.type==='gather')city.gather({x:p.x,z:p.z});
  else if(e.type==='leave'){chat.ending=elapsed+(e.how==='fight'?.9:1.5);chat.how=e.how;if(e.how==='wave')a.chat.wave=now+3;}
 }
 showChat();
}
/** The talk is over: they go back to what they were doing, run, or put up their fists. */
function endChat(how=chat?.how){
 const {a}=chat;chat=null;$('chat').classList.add('hidden');document.body.classList.remove('chatting');clearKeys();a.chat=null;const x=walker?.x??a.pose.x,z=walker?.z??a.pose.z;
 if(a.wild){if(how==='fight')a.brawl={until:crowd.time+14,next:crowd.time+.6};else if(how==='flee'){a.flee=crowd.time+4;a.yaw=Math.atan2(a.x-x,a.z-z);}else if(a.slot&&!a.away)crowd.settle(a);}
 else if(!a.crash){if(how==='fight'){a.fight={until:city.time+14,next:city.time+.6};}else if(how==='flee')a.flee={until:city.time+6,x,z};else city.rejoin(a);}
}
function followChat(){if(!chat)return;const a=chat.a,p=focus();if(!walking()||a.crash||!a.chat||wanted.stars>1||Math.hypot(a.pose.x-p.x,a.pose.z-p.z)>4||a.wild&&!a.m.group.visible){endChat(null);return;}if(chat.ending&&elapsed>chat.ending)endChat();}
/** Climbing into a vehicle, one step at a time: walk to the door, open it, pull the driver out if need be, sit down. */
let boarding=null;const swingDoor={v:null,side:1,a:0,to:0};
function board3d(near,force){
 if(boarding)return;const moving=near.actor&&!near.lot,v=near.v||near.unit||near.actor,kind=near.v?.kind||(near.unit?near.unit.rab?'rab':'police':near.actor.kind),at=()=>moving?near.actor.pose:v;
 boarding={near,force,kind,at,spec:VEHICLES[kind],moving,phase:'go',t:0,left:2.4,side:0,color:near.v?.color||near.actor?.color||near.actor?.paint||VEHICLES[kind].color};walker.vy=0;clearKeys();
}
function openDoor(v,kind,side,color,lost){if(!canLose(kind)||['cng','leguna'].includes(kind)||lost?.includes(side>0?'left':'right'))return;Object.assign(swingDoor,{v,side,a:0,to:1.15,hx:VEHICLES[kind].hx,hz:VEHICLES[kind].hz,tall:kind==='bus'});doorLeaf.material.color.set(color);audio.tone(180,.08,.12,'square');}
function stepBoarding(dt){
 const b=boarding,q=b.at(),stop=()=>{boarding=null;swingDoor.to=0;walker.step=null;};b.left-=dt;b.t+=dt;walker.speed=0;
 if(walker.toss||b.near.actor?.crash||Math.hypot(q.x-walker.x,q.z-walker.z)>9){stop();return;}
 if(b.moving)b.near.actor.hold=city.time+1;const to=doorSpot(walker,q,b.spec,b.side);if(!b.side)b.side=to.side;
 if(b.phase==='go'){const dx=to.x-walker.x,dz=to.z-walker.z,d=Math.hypot(dx,dz),v=4.2;if(d>.12&&b.left>0){const k=Math.min(1,v*dt/d);walker.x+=dx*k;walker.z+=dz*k;walker.yaw=Math.atan2(dx,dz);walker.speed=v;if(!to.round||d>.3)return;return;}
  b.phase='open';b.t=0;b.v=b.near.v||{get x(){return b.at().x;},get z(){return b.at().z;},get yaw(){return b.at().yaw;}};openDoor(b.v,b.kind,b.side,b.color,b.near.v?.lost);return;}
 walker.yaw=Math.atan2(q.x-walker.x,q.z-walker.z);
 if(b.phase==='open'){walker.reach=1;if(b.t<(swingDoor.v?.3:.08))return;if(b.force&&b.moving){b.driver=city.pullDriver(b.near.actor,b.side);audio.punch(true);}b.phase='in';b.t=b.force&&b.driver?-.35:0;b.from={x:walker.x,z:walker.z,y:walker.y};return;}
 if(b.t<0)return;const k=Math.min(1,b.t/.32);walker.x=b.from.x+(to.seat.x-b.from.x)*k;walker.z=b.from.z+(to.seat.z-b.from.z)*k;walker.y=b.from.y+.12*k;walker.sit=k;
 if(k<1)return;boarding=null;swingDoor.to=0;takeSeat(b.near,b.force,b.driver);if(swingDoor.v)swingDoor.v=car;
}
function takeSeat(near,force,pulled){
  if(near.v)car=near.v;
  else if(near.unit){const u=near.unit;const at={x:u.x,z:u.z,yaw:u.yaw};police.remove(u);const kind=u.rab?'rab':'police';car=addVehicle({kind,color:VEHICLES[kind].color,...at});crime('stealPolice');}
  else{const t=near.lot?carParks.take(near.lot):city.takeVehicle(near.actor,walker,pulled);car=addVehicle({kind:t.kind,color:t.color,x:t.x,z:t.z,yaw:t.yaw});if(force)crime('steal');else{const cost=fare(t.kind);pay(-cost);if(t.driver)t.driver.flee=null,city.rejoin(t.driver);toast(t.kind&&VEHICLES[t.kind].name+' ধার নিলে। ভাড়া '+money(cost));}if(t.driver&&state.speech)talk(t.driver,'চালক',!force?['নেন ভাই, সাবধানে চালায়েন!','ঠিক আছে, ঘুরে আসেন।','তেল কিন্তু ভরে দিয়েন!']:['আরে! আমার গাড়ি! ধরো ওকে!','ভাই, এইটা কী করলেন!','পুলিশ! পুলিশ ডাকো!']);}
  mode='driving';walker=null;car.speed=0;clearKeys();syncMode();updateCamera(1,true);if(car.hp<=0)toast('গাড়িটা নষ্ট। অন্য একটা নাও।');
}
function snack(){const s=life.seller(focus());if(!s||frozen())return false;if(state.money<SNACK)toast('টাকা কম। লাগবে '+money(SNACK));else{pay(-SNACK);state.health=Math.min(100,state.health+SNACK_HEALTH);audio.munch();toast('ঝাল ঝাল ঝালমুড়ি! মন ভালো হয়ে গেল।');}return true;}
function placeHere(){const p=focus();return PLACES.find(q=>Math.hypot(p.x-q.x,p.z-q.z)<5.5&&Math.abs(p.speed)<3&&!inside&&alt(p)<1)||null;}
function usePlace(){const p=placeHere();if(!p||frozen())return false;
 if(p.id==='garage'){openPanel('garage');return true;}
 if(p.id==='pump'){if(walking()){toast('গাড়ি নিয়ে এসো, তেল ভরে দিই।');return true;}if(state.money<150)toast('টাকা কম। লাগবে '+money(150));else{pay(-150);stunts.nitro=1;car.hp=Math.min(100,car.hp+35);if(car.hp>=95||car.flat>=0)mend(car);if(car.owned)car.owned.hp=car.hp;audio.good();toast('ট্যাংক ফুল! নাইট্রো ভরেছে, গাড়িও একটু সারানো হলো।');}return true;}
 if(p.id==='metro'){openPanel('metro');return true;}
 if(p.id==='tea'||p.id==='hospital'){const cost=p.id==='tea'?50:200,gain=p.id==='tea'?40:100;if(state.health>=100)toast('তুমি একদম সুস্থ আছ।');else if(state.money<cost)toast('টাকা কম। লাগবে '+money(cost));else{pay(-cost);state.health=Math.min(100,state.health+gain);toast(p.id==='tea'?'এক কাপ চা আর বিস্কুট। শরীর চাঙ্গা!':'চিকিৎসা হয়ে গেছে।');}return true;}
 if(p.id==='fuchka'){if(state.money<80)toast('টাকা কম। লাগবে '+money(80));else{pay(-80);state.health=Math.min(100,state.health+15);stunts.nitro=1;spicyUntil=elapsed+60;audio.munch();toast('উফ কী ঝাল! নাইট্রো ফুল, ৬০ সেকেন্ড তাড়াতাড়ি ভরবে।');track('fuchka');}return true;}
 toast(wanted.stars?'নিজে থেকেই থানায়? সাহস আছে!':'থানা। আইন মেনে চলো।');return true;}
/** Busted or badly hurt: a short screen, then back on your feet beside your own car. */
function knockOut(kind){if(down)return;clearKeys();stunts.clearChain();trialWait=0;const cost=endSurvival()?0:kind==='police'?fineFor(wanted.stars,state.money):hospitalBill(state.money);handle(missions.fail(kind==='police'?'পুলিশ ধরে ফেলেছে।':'তুমি আহত হয়েছ।'));down={kind,until:performance.now()+3300};$('down-title').textContent=kind==='police'?'ধরা পড়েছ!':'আহত!';$('down-text').textContent=cost===0?'এবার কোনো টাকা কাটেনি।':(kind==='police'?'জরিমানা ':'হাসপাতালের বিল ')+money(cost);$('down-screen').classList.remove('hidden');state.money-=cost;$('hurt').style.opacity=0;}
function recover(){if(chat)endChat(null);riding=null;boarding=null;swingDoor.v=null;if(inside){inside=null;rooms.close();}const p=place(down.kind==='police'?'police':'hospital');down=null;$('down-screen').classList.add('hidden');wanted.clear();police.clear();peakStars=lastStars=0;state.health=100;for(const v of [...vehicles])removeVehicle(v);const o=state.owned[state.active];if(o.hp<40)o.hp=40;car=addVehicle({...o,owned:o,x:p.x-1.5,z:p.z-6,yaw:0});walker={x:p.x+5.2,z:p.z,y:.22,yaw:-Math.PI/2,speed:0,vy:0};mode='walking';city.updateDistrict(p.x,p.z);city.resetPopulation(walker);obstacles=city.obstacles;lastSeen=false;syncMode();updateCamera(1,true);save();}
/** Put the current vehicle upright on the nearest road, or bring your own car to you. */
function toRoad(){if(frozen()||inside)return;if(riding||falling()){toast('আগে নামো।');return;}const p=focus();if(walking()&&wanted.stars){toast('পুলিশের সামনে গাড়ি আনানো যাবে না।');return;}
 if(walking()&&!car.owned){const own=vehicles.find(v=>v.owned);if(own)car=own;else{const o=state.owned[state.active];car=addVehicle({...o,owned:o,x:p.x,z:p.z,yaw:0});}}
 car.toss=car.knock=null;car.spin=0;car.abs=undefined;car.vy=car.roll=car.nose=0;const side=sideOf(p);if(side==='west'||side==='east'){const r=nearestOutroad(p),off=walking()?3.2:2;Object.assign(car,{x:r.x+Math.cos(r.yaw)*off,z:r.z-Math.sin(r.yaw)*off,yaw:r.yaw,speed:0,steer:0,slip:0});stunts.clearChain();syncMode();updateCamera(1,true);toast(walking()?'তোমার গাড়ি কাছের রাস্তায়।':'গাড়ি রাস্তায় ফিরেছে।');return;}
 const ix=roadIndex(p.x),iz=roadIndex(p.z),alongZ=Math.abs(p.x-ROAD_CENTERS[ix])<=Math.abs(p.z-ROAD_CENTERS[iz]);
 if(alongZ)Object.assign(car,{x:ROAD_CENTERS[ix]+(walking()?8.75:5.45),z:Math.max(WORLD_MIN+6,Math.min(WORLD_MAX-6,p.z)),yaw:0});else Object.assign(car,{x:Math.max(WORLD_MIN+6,Math.min(WORLD_MAX-6,p.x)),z:ROAD_CENTERS[iz]-(walking()?8.75:5.45),yaw:Math.PI/2});
 car.speed=0;car.steer=0;car.slip=0;stunts.clearChain();syncMode();updateCamera(1,true);toast(walking()?'তোমার গাড়ি কাছের রাস্তায়।':'গাড়ি রাস্তায় ফিরেছে।');}
const combo=new Combo(),guard=new Guard();let blows=0,lastBlow=-99,peaceAt=-99,fightTold=false;
/** Can the player's hands and feet fight just now? */
const armed=()=>walking()&&!frozen()&&!inside&&!chat&&!riding&&!falling()&&!walker.toss&&!walker.swim&&!walker.step&&!walker.reel&&!boarding;
/** Anyone close who is squaring up to the player. */
const foes=()=>walking()&&!inside?city.actors.filter(a=>a.fight&&Math.hypot(a.pose.x-walker.x,a.pose.z-walker.z)<8).length+crowd.list.filter(a=>a.brawl&&Math.hypot(a.x-walker.x,a.z-walker.z)<8).length:0;
/** A blow lands on the player: the guard may stop it, and a hard one knocks them back. */
function takeBlow(damage,actor,move='cross'){
 const from=actor?.pose||actor||walker,r=walking()?guard.take(damage,walker,from,elapsed):{damage};lastBlow=elapsed;
 if(r.blocked){audio.knock('wood',.5);if(r.perfect&&actor){const yaw=Math.atan2(from.x-walker.x,from.z-walker.z);actor.reel=reel(yaw,MOVES.hook,city.actors.includes(actor)?city.time:folk.of(actor).time);toast('দারুণ ঠেকিয়েছ! এবার মারো!');}if(r.damage)hurt(r.damage);return;}
 if(!fightTold){fightTold=true;toast(compact?'মারামারি! “ঠেকাও” চেপে ধরো, “লাথি” দাও। ঠেকিয়ে ঘুসি দিলে ধাক্কা।':'মারামারি! B বা ডান মাউস চেপে ঠেকাও, Z লাথি, পরপর X কম্বো।');}
 quake(move==='kick'?8:5.5);hurt(r.damage);audio.punch(true);if(armed()&&actor)walker.reel=reel(Math.atan2(walker.x-from.x,walker.z-from.z),{push:MOVES[move].push*.55,stun:move==='kick'?.42:.24},elapsed);
}
/** Blows with hands, feet or a stick. want: 'punch', 'kick' or 'shove'. */
function fight(want){
 if(!armed())return;audio.unlock();if(look.used)walker.yaw=look.heading;const arm=WEAPONS[state.weapon];if(want==='punch'&&guard.up)want='shove';if(want==='punch'&&arm.range){if(arm.hold){const was=mag.busy,shot=mag.fire(state.weapon,elapsed);if(mag.busy&&!was)audio.reload(arm.reload);if(!shot)return;aimUntil=elapsed+1.3;}else if(elapsed-punchAt<arm.cool)return;punchAt=elapsed;shoot(arm);return;}
 const bare=state.weapon==='fist'||arm.range||want!=='punch';if(!bare&&elapsed-punchAt<arm.cool)return;const move=combo.strike(bare?want:'swing',elapsed);if(!move)return;punchAt=elapsed;const name=combo.move,o={reach:bare?move.reach:arm.reach,power:bare?move.power:arm.power,move:name};
 const officer=police.punch(walker.x,walker.z,walker.yaw,o.reach),hit=officer||city.punch(walker.x,walker.z,walker.yaw,o)||folk.punch(walker.x,walker.z,walker.yaw,o);if(!hit&&life.pack&&life.shoo(walker))audio.bark(.6);
 const thing=hit||want==='shove'?null:street.kick(walker.x,walker.z,walker.yaw,want==='kick'?1.7:o.power||1);if(thing)audio.knock(thing.hit,.8);if(want==='shove')audio.tone(110,.12,.12,'sine');else audio.punch(Boolean(hit));if(!hit)return;
 lastBlow=elapsed;if(name==='hook'||name==='kick')quake(4.5);if(name==='hook'||name==='kick')rumbleShot=Math.max(rumbleShot,.16);
 if(officer)crime('police');else{if(want!=='shove')crime('punch');else if(blows>2)crime('punch');if(state.speech&&!hit.down)talk(hit.actor,hit.actor.name||'পথচারী',want==='shove'?['ধাক্কা দেন ক্যান মিয়া?','গায়ে হাত দিবেন না কইলাম!']:hit.actor.fight||hit.actor.brawl?['আয়, দেখি কত জোর!','আমাকে চিনিস?']:['ও মাগো! বাঁচাও!','ভাই, মারেন কেন?']);}
 // After a couple of blows somebody steps in.
 if(++blows>=2&&elapsed-peaceAt>16&&!hit.down&&sideOf(walker)==='city'&&!wanted.stars&&Math.random()<.65&&city.mediate(walker,officer?null:hit.actor))peaceAt=elapsed;
}
function action(){if(frozen()||inside||chat)return;audio.unlock();if(walking()&&look.used)walker.yaw=look.heading;
 if(!walking()){if(car.spec.alive)audio.neigh();else if(car.spec.sound==='bell')audio.bell();else hornHeld=true;const n=city.actors.filter(a=>a.kind==='person'&&!a.flee&&!a.fight&&!a.crash&&Math.hypot(a.pose.x-car.x-Math.sin(car.yaw)*7,a.pose.z-car.z-Math.cos(car.yaw)*7)<5);for(const a of n)a.flee={until:city.time+1.6,x:car.x,z:car.z};return;}
 trigger=true;fight('punch');}
/** Guns can be fired from anything with an open side. */
const armedCar=()=>!walking()&&gun()&&!car.spec.air&&!['bike','rickshaw'].includes(car.kind)&&!frozen()&&!inside&&!riding&&!car.burnt&&!(car.toss&&!car.toss.landed),viewYaw=()=>car.yaw+(look.used||look.turned?look.yaw:0);
/** Who is shooting: the walker, or the driver at the window on the right. */
function me(){if(walker)return walker;const s=Math.sin(car.yaw),c=Math.cos(car.yaw),x=-(car.hx+(car.spec.sound==='bell'?0:.12)),z=car.kind==='bus'?2.9:['moto','superbike','quad'].includes(car.kind)?.3:.1;return {x:car.x+x*c+z*s,z:car.z-x*s+z*c,y:(car.abs??groundHeight(car.x,car.z))+(car.kind==='bus'?.75:car.kind==='gt'||car.kind==='storm'?-.42:car.kind==='horse'?.6:-.22),yaw:viewYaw(),car};}
let outTill=-9,recoil=0,recoilSide=0;const outArm=new THREE.Group(),outGuns={};{const cloth=new THREE.MeshStandardMaterial({color:'#6b4632',roughness:.45}),skin=new THREE.MeshStandardMaterial({color:'#b07a54',roughness:.55}),arm=new THREE.Mesh(new THREE.CapsuleGeometry(.05,.42,4,10),cloth),hand=new THREE.Mesh(new THREE.SphereGeometry(.05,10,8),skin);arm.rotation.x=Math.PI/2;arm.position.set(0,-.02,.14);hand.position.set(0,-.02,.44);hand.scale.set(.8,.95,1.3);outArm.add(arm,hand);for(const id of ORDER)if(WEAPONS[id].hold){const m=weaponModel(id);m.position.set(0,.01,.45);m.visible=false;outGuns[id]=m;outArm.add(m);}outArm.traverse(o=>{if(o.isMesh)o.castShadow=true;});outArm.visible=false;scene.add(outArm);}
/** A shot from the driving seat. */
function driveBy(){
 if(!armedCar())return false;audio.unlock();const arm=WEAPONS[state.weapon],was=mag.busy,shot=mag.fire(state.weapon,elapsed);if(mag.busy&&!was)audio.reload(arm.reload);if(!shot)return true;punchAt=elapsed;outTill=elapsed+1.8;shoot(arm);return true;
}
/** Every frame in the driving seat: the magazine, holding the trigger down, the mark on whoever would be hit, the arm out of the window. */
function tendSeat(dt){
 const on=armedCar(),arm=WEAPONS[state.weapon];aiming=false;if(!on){outArm.visible=lockOn.visible=false;return;}
 mag.update(state.weapon,elapsed);if(!mag.busy&&elapsed-punchAt>3.5&&mag.load(state.weapon,elapsed))audio.reload(arm.reload);if(arm.auto&&(trigger||pad.held?.guard))driveBy();
 lockWait-=dt;if(lockWait<=0){lockWait=.1;tendGun.on=autoAim(arm);}const t=tendGun.on,p=t&&(t.foot?t.foot.foot:t.wild||t.actor?.pose);lockOn.visible=Boolean(p);if(p)lockOn.position.set(p.x,groundHeight(p.x,p.z)+(sideOf(p)==='city'?.12+kerb(p):.07),p.z);
 outArm.visible=elapsed<outTill;if(outArm.visible){const q=me(),k=Math.max(0,1-(elapsed-punchAt)/.18);outArm.position.set(q.x-Math.sin(outArm.aim??q.yaw)*k*.07,q.y+1.42,q.z-Math.cos(outArm.aim??q.yaw)*k*.07);outArm.rotation.set(-k*.22,outArm.aim??q.yaw,0,'YXZ');for(const [id,m]of Object.entries(outGuns))m.visible=id===state.weapon;}
}
const mag=new Magazine(),gun=()=>Boolean(WEAPONS[state.weapon].hold);let trigger=false,aimUntil=-9,aiming=false,raised=0,shoulder=0,lootAt=-9,lockWait=0;
/** Everything a shot could meet. The dead and all children are left out. */
function targetsNow(){
 const people=o=>({x:o.x,z:o.z}),targets=[];
 for(const a of city.actors)if(!a.dead&&!a.asleep&&!a.inside&&(!a.crash||a.kind==='person'&&gun()))targets.push({...people(a.pose),r:a.kind==='person'?.35:a.kind==='bus'?1.5:1,actor:a});
 for(const a of folk.list)if(a.m.group.visible&&!a.dead&&(!a.crash||gun())&&!a.child)targets.push({...people(a),r:a.is==='person'?.35:.9,wild:a});
 for(const u of police.units.concat(police.blocks)){targets.push({...people(u),r:1.1,unit:u});if(u.foot&&!u.foot.dead)targets.push({...people(u.foot),r:.4,foot:u});}
 for(const v of vehicles)if(!v.spec.alive&&(v!==car||walker))if((v.abs??0)<me().y+3)targets.push({...people(v),r:1,v});return targets;
}
/** Without a mouse the aim settles on whoever is nearly straight ahead. */
function autoAim(arm,targets=targetsNow()){const q=me(),seat=!walker,free=seat&&!look.used;let best=seat?free?1.9:.42:.5,found=null;for(const t of targets){const d=Math.hypot(t.x-q.x,t.z-q.z);if(d>Math.min(arm.range,45)||d<.6||t.v||!t.foot&&!t.wild&&t.actor?.kind!=='person')continue;const a=Math.atan2(t.x-q.x,t.z-q.z),gap=Math.abs(Math.atan2(Math.sin(a-q.yaw),Math.cos(a-q.yaw)))+d*.006;if(gap<best){best=gap;found=t;found.yaw=a;}}return found;}
/** Send a marble, a bullet or a load of pellets along the view and see what they meet. */
function shoot(arm){
 const q=me(),seat=!walker,y=q.y+1.4,targets=targetsNow();let yaw=seat?q.yaw:look.used?look.heading:q.yaw;if(seat||!look.used){const t=autoAim(arm,targets);if(t)yaw=t.yaw;}if(walker)walker.yaw=yaw;else outArm.aim=yaw;
 // With a gun raised the view sits over the right shoulder, and shots follow the line of the cross.
 const sx=Math.sin(yaw),cz=Math.cos(yaw),side=!seat&&look.used?shoulder*.62:0,eye={x:q.x-cz*side,z:q.z+sx*side},reach=(arm.muzzle||.5)*(seat?1:1.5)+(seat?.45:0),off=seat?0:.17,from={x:q.x+sx*reach-cz*off,z:q.z+cz*reach+sx*off};
 if(arm.loud){audio.gun(state.weapon);rumbleShot=arm.rays>1?.5:.3;quake(arm.rays>1?7.5:arm.auto?2.6:4);muzzle.life=1;muzzle.visible=true;muzzle.position.set(from.x,y+.06,from.z);muzzle.rotation.set(0,yaw,Math.random()*6);muzzle.scale.setScalar(arm.rays>1?1.05:.7);
  // Kick, brass, a flash of light and a curl of smoke.
  recoil=Math.min(1.3,recoil+(arm.rays>1?1:arm.auto?.3:.55));recoilSide=(Math.random()-.5)*recoil;if(look.used&&!seat){look.pitch=clamp(look.pitch-(arm.rays>1?.03:arm.auto?.007:.013),-.8,1.15);if(arm.auto){const d=(Math.random()-.5)*.012;look.heading+=d;look.pending+=d;}}
  gunMarks.eject(q.x+sx*.45-cz*.2,y+.02,q.z+cz*.45+sx*.2,yaw,arm.rays>1,sideOf(q)==='city'?.12+kerb(q):.04);if(flare&&!flareLeft){flare.position.set(from.x+sx*.4,y+.2,from.z+cz*.4);flare.intensity=34;}for(let k=0;k<(arm.rays>1?4:1);k++)fumes.puff({x:from.x,y:y+.05,z:from.z,vx:sx*(3+k),vz:cz*(3+k),vy:.3,size:.14,to:.75+k*.15,life:.5+Math.random()*.4,color:'#cfcfca',alpha:.32,drag:4,rise:.7});
  city.panic(q.x,q.z,38);crowd.scare(q,38);if(sideOf(q)==='city')crime('gun');}else audio.tone(900,.07,.12,'triangle');
 const seen=new Set();let killed=0,walls=0;
 for(const o of arm.hold?pellets(arm):[0]){
  const a=yaw+o*(seat?1.8:1),{hit,distance}=aimAt(eye,a,arm.range,targets,obstacles,y);let ex=eye.x+Math.sin(a)*distance,ez=eye.z+Math.cos(a)*distance,ey=y+.04;const t=tracers.find(t=>t.life<=0)||tracers[0];
  if(!hit&&arm.hold){const m=whereItLands(arm,eye,a,y,seat);if(m){ex=m.x;ey=m.y;ez=m.z;if(walls++<5)strikeWall(m,walls);}}
  const dx=ex-from.x,dy=ey-y-.04,dz=ez-from.z,l=Math.hypot(dx,dy,dz)||.1;t.life=1;t.visible=true;t.scale.z=l;t.position.set((from.x+ex)/2,(y+.04+ey)/2,(from.z+ez)/2);t.rotation.set(-Math.asin(clamp(dy/l,-1,1)),Math.atan2(dx,dz),0,'YXZ');
  if(!hit){if(!arm.hold&&distance<arm.range-.1&&walls++<3)puffAt(ex-Math.sin(a)*.3,y-.2,ez-Math.cos(a)*.3,'#c9bfa6',1,3);continue;}if(seen.has(hit)){continue;}seen.add(hit);if(struckBy(arm,hit,a,y))killed++;
 }
 if(killed){if(state.speech)outcry();if(killed>1)toast(bn(killed)+' জন একসাথে!');}
}
const sightDir=new THREE.Vector3();
/** Where a bullet that met nobody ends: on the wall under the cross, or in the ground. */
function whereItLands(arm,eye,yaw,y,seat){
 let from={x:eye.x,y,z:eye.z},dir={x:Math.sin(yaw),y:(Math.random()-.5)*(arm.rays>1?arm.spread*1.6:.01)-(seat?.012:0),z:Math.cos(yaw)},near=0;
 if(!seat&&look.used){camera.getWorldDirection(sightDir);const flat=Math.hypot(sightDir.x,sightDir.z)||1,up=sightDir.y/flat,turn=yaw-(look.heading),h=Math.atan2(sightDir.x,sightDir.z)+turn;from={x:camera.position.x,y:camera.position.y,z:camera.position.z};dir={x:Math.sin(h),y:up+dir.y,z:Math.cos(h)};near=Math.hypot(from.x-eye.x,from.z-eye.z)+.4;}
 const l=Math.hypot(dir.x,dir.y,dir.z);dir.x/=l;dir.y/=l;dir.z/=l;let best=null;
 if(sideOf(eye)==='city'){const cubes=[];for(const b of city.chunks.values())if(Math.abs(midOf(b.i)-eye.x)<arm.range+40&&Math.abs(midOf(b.j)-eye.z)<arm.range+40){for(const c of b.cubes)cubes.push(c);for(const c of b.glows)cubes.push(c);}best=sightline(from,dir,cubes,arm.range+near,near);}
 if(dir.y<-.004){const g=groundHeight(eye.x,eye.z)+(sideOf(eye)==='city'?.07:.02),t=(g-from.y)/dir.y;if(t>near&&t<(best?.t??arm.range+near))best={t,x:from.x+dir.x*t,y:g,z:from.z+dir.z*t,n:{x:0,y:1,z:0},ground:true};}
 return best;
}
/** Dust, splinters and a hole where a bullet meets something hard; sparks and a ring from metal. */
function strikeWall(m,k=1){
 const n=m.n,c=m.cube,tone=c?.c,rgb=tone?[1,3,5].map(i=>parseInt(tone.slice(i,i+2),16)):[120,118,112],thin=c&&c.w+c.h+c.d-Math.max(c.w,c.h,c.d)<.36,metal=thin&&Math.max(...rgb)-Math.min(...rgb)<34;
 if(!thin)gunMarks.hole(m.x,m.y,m.z,n.x,n.y,n.z,m.ground?.13:.17);const pale=tone?'#'+rgb.map(v=>Math.round(v*.6+92).toString(16).padStart(2,'0')).join(''):'#b9b1a0';
 for(let i=0;i<(compact?2:4);i++)fumes.puff({x:m.x+n.x*.08,y:m.y+n.y*.05,z:m.z+n.z*.08,vx:n.x*(1.2+Math.random()*2)+(Math.random()-.5),vy:n.y*2+.4+Math.random()*.9,vz:n.z*(1.2+Math.random()*2)+(Math.random()-.5),size:.12,to:.7+Math.random()*.6,life:.6+Math.random()*.6,color:pale,alpha:.5,drag:3.4,rise:-.3});
 fumes.sparks(m.x+n.x*.05,m.y,m.z+n.z*.05,metal?8:3,{x:n.x*3,y:1,z:n.z*3},metal?'#ffd27a':'#e8dcc0');if(k<3){const d=Math.hypot(m.x-focus().x,m.z-focus().z);audio.impact(metal?'metal':'stone',Math.max(.15,1-d/50));}
}
/** What one bullet or marble does. Returns true if somebody died of it. */
function struckBy(arm,hit,yaw,y){
 const sx=Math.sin(yaw),cz=Math.cos(yaw),burst=n=>puffAt(hit.x-sx*.8,y-.4,hit.z-cz*.8,'#d8d2bd',n),fatal=(who,at,zone,deed)=>{if(state.settings.blood){blood.spill(at.x,at.z,11,{x:sx,z:cz},kerb(at));}dropCash(who,zone);crime(deed);audio.punch(true);lastBlow=elapsed;return true;};
 if(hit.foot){const f=hit.foot.foot;if(arm.hold){if(police.down(hit.foot,yaw))return fatal(f,f,'police','killPolice');return false;}f.stun=2.4;crime('police');burst(2);return false;}
 if(hit.unit){if(arm.loud){hit.unit.stun=5;toast('পুলিশের গাড়ির টায়ার ফেটেছে!');}audio.crash(1.5);crime('police');burst(3);return false;}
 if(hit.v){const v=hit.v;audio.impact('metal',1);if(arm.hold){v.hp=Math.max(0,v.hp-(arm.rays>1?16:arm.auto?5:8));if(v.owned)v.owned.hp=v.hp;pierce(v,yaw);if(Math.random()<.16&&!v.spec.air)burstTyre(v);}else burst(2);return false;}
 const who=hit.wild||hit.actor;
 if(arm.hold&&(hit.wild?who.is==='person':who.kind==='person')){const r=hit.wild?folk.kill(who,yaw,arm.power):city.kill(who,yaw,arm.power);if(!r)return false;if(speech?.actor===who)speech=null;return fatal(who,hit,sideOf(hit)==='city'?zoneAt(blockIndex(hit.x),blockIndex(hit.z)):'away','kill');}
 if(arm.hold&&hit.actor&&burns(who.kind)){who.shots=(who.shots||0)+(arm.rays>1?3:arm.auto?.8:1.2);audio.impact('metal',.9);fumes.sparks(hit.x-sx*1,y-.5,hit.z-cz*1,8,{x:-sx*3,y:1.5,z:-cz*3});if(who.shots>9&&!who.burnt)ignite({a:who},3.6);if(who.burnt||who.fire)return false;}
 const r=hit.wild?folk.strike(who,yaw,arm.power):city.strike(who,me().x,me().z,yaw,arm.power);burst(2);if(!r)return false;audio.punch(true);if(r.vehicle&&arm.loud)toast('টায়ার ফেটে গেছে!');if(!arm.loud)crime('punch');if(state.speech&&!r.down)talk(r.actor,r.vehicle?'চালক':r.actor.name||'পথচারী',['আরে! কে মারল?','ও মা! ঢিল আসে কোত্থেকে?']);return false;
}
/** A bullet goes through the skin of a car: a small dent with a dark hole in it. */
const pit=new THREE.CircleGeometry(.03,9),pitted=new THREE.MeshStandardMaterial({color:'#0b0c0d',roughness:1,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});
function pierce(v,yaw){const n={x:-Math.sin(yaw),z:-Math.cos(yaw)},q=touch(v,n),face=Math.abs(q.nz)>.7,at={...q,x:q.x+(face?(Math.random()-.5)*v.hx*1.3:0),z:q.z+(face?0:(Math.random()-.5)*v.hz*1.3),y:.55+Math.random()*.3};dent(v,at,.035,.2);const nx=face?0:Math.sign(at.x),nz=face?Math.sign(at.z):0;if(v.model.group.children.filter(o=>o.userData.hole).length<16){const m=new THREE.Mesh(pit,pitted);m.userData.hole=true;m.position.set(at.x*(face?1:.985),at.y,at.z*(face?.97:1));m.lookAt(at.x+nx*9,at.y,at.z+nz*9);v.model.group.add(m);}const s=Math.sin(v.yaw),c=Math.cos(v.yaw);fumes.sparks(v.x+at.x*c+at.z*s,(v.abs||0)+at.y,v.z-at.x*s+at.z*c,8,{x:n.x*3,y:1.5,z:n.z*3});}
/** Somebody who saw it cries out. */
function outcry(){const near=[...city.actors.filter(a=>a.kind==='person'&&!a.dead&&!a.crash&&!a.asleep&&!a.inside).map(a=>[a,a.pose]),...folk.list.filter(a=>a.m.group.visible&&!a.dead&&!a.crash&&!a.child&&a.is!=='tractor').map(a=>[a,a])].map(([a,p])=>({a,d:Math.hypot(p.x-me().x,p.z-me().z)})).filter(o=>o.d>2&&o.d<26).sort((m,n)=>m.d-n.d)[0];if(near)talk(near.a,'পথচারী',['খুন! খুন কইরা ফালাইছে!','ও আল্লাহ! গুলি করছে! পালাও!','পুলিশ ডাকো কেউ!','দৌড়াও ভাই, দৌড়াও!']);}
/** What the dead had on them, lying where the body comes to rest. */
function dropCash(who,zone){const d=drops.find(q=>!q.cash)||[...drops].sort((a,b)=>a.at-b.at)[0];d.cash=pocket(zone);d.who=who;d.at=elapsed+.95;d.g.visible=false;}
function gatherCash(dt){
 for(const d of drops){if(!d.cash)continue;if(d.who){if(elapsed<d.at)continue;const p=d.who.pose||d.who;d.who=null;const a=Math.random()*6.3;d.g.position.set(p.x+Math.sin(a)*.7,groundHeight(p.x,p.z)+(sideOf(p)==='city'?.08+kerb(p):.05),p.z+Math.cos(a)*.7);d.g.visible=true;if(state.settings.blood)blood.land(p.x,p.z,13,kerb(p));continue;}
  d.note.rotation.y+=dt*1.6;d.note.position.y=.16+Math.sin(elapsed*3+d.at)*.04;if(elapsed-d.at>90){d.cash=0;d.g.visible=false;continue;}
  if(walking()&&!riding&&!falling()&&Math.hypot(walker.x-d.g.position.x,walker.z-d.g.position.z)<1.25&&Math.abs(walker.y-d.g.position.y)<1.2){const cash=d.cash;d.cash=0;d.g.visible=false;pay(cash);lootAt=elapsed;toast('টাকা তুলে নিলে: '+money(cash));save();}}
}
function clearCash(){for(const d of drops){d.cash=0;d.who=null;d.g.visible=false;}}
/** Guns between shots: automatic fire, reloading, and the mark under whoever a phone player would hit. */
function tendGun(dt){
 const arm=WEAPONS[state.weapon],ready=armed();if(!arm.hold){aiming=false;lockOn.visible=false;return;}
 mag.update(state.weapon,elapsed);if(!mag.busy&&elapsed-punchAt>3.5&&mag.load(state.weapon,elapsed))audio.reload(arm.reload);
 aiming=ready&&(keys.has('Guard')||keys.has('KeyB')||Boolean(pad.held?.guard)||elapsed<aimUntil);
 if(arm.auto&&(trigger||pad.held?.horn)&&ready)fight('punch');
 if(look.used||!ready){lockOn.visible=false;return;}lockWait-=dt;if(lockWait<=0){lockWait=.1;tendGun.on=autoAim(arm);}const t=tendGun.on,p=t&&(t.foot?t.foot.foot:t.wild||t.actor?.pose);lockOn.visible=Boolean(p);if(p)lockOn.position.set(p.x,groundHeight(p.x,p.z)+(sideOf(p)==='city'?.12+kerb(p):.07),p.z);
}
let rumbleShot=0,complaint=null,airTimer=0;const FRIDAY=new Date().getDay()===5;
/** The driver you bumped steps out for an argument. */
function complain(){if(!complaint||elapsed<complaint.at)return;const c=complaint.actor;complaint=null;const f=focus();if(Math.hypot(c.pose.x-f.x,c.pose.z-f.z)>14||wanted.stars)return;if(c.crash)city.rejoin(c);const d=city.scold(c);if(d&&state.speech)talk(d,'চালক',['ওই মিয়া! চোখ কি বাসায় রাইখা আসছেন?','গাড়ির রং গেছে, টাকা কে দিব?','লাইসেন্স দেখান তো ভাই!','এইভাবে কেউ গাড়ি চালায়? নামেন, নামেন!']);}
/** What can be heard here and now. */
function listen(dt,paused){const p=where(),side=sideOf(inside?inside:focus()),town=side==='city',z=town?zoneAt(blockIndex(p.x),blockIndex(p.z)):null,type=town?districtType(blockIndex(p.x),blockIndex(p.z)):null;airTimer-=dt;if(airTimer<=0){airTimer=.5;listen.crowd=town&&!inside?crowd.list.filter(a=>a.m.group.visible&&Math.hypot(a.x-p.x,a.z-p.z)<22).length/(z==='market'?9:16):0;}
 const wet=!inside&&(Boolean(walker?.swim)||type==='pond'||side==='jetty'||p.x<WORLD_MIN+45&&p.x>BANK-20||p.z<SHORE+60&&p.x<BANK)?1:0,high=clamp(1-(inside?0:alt(focus()))/60,.1,1);
 audio.ambience(dt,{city:(town?outdoors('car',state.clock/60)*(z==='posh'?.5:1):.12)*high,crowd:(listen.crowd||0)*high,water:wet*high,night:sky.night??0,green:town?['park','pond','field'].includes(type)?1:z==='posh'?.5:.1:1,lanes:town&&(z==='old'||z==='mid'||z==='slum')?outdoors('person',state.clock/60):0,rain:sky.rain,muffled:Boolean(inside),paused});}

/** A puff of dust or smoke; `fast` ones are gone sooner. */
function puffAt(x,y,z,color,n=1,fast=1.9){for(let k=0;k<n;k++)fumes.puff({x:x+(Math.random()-.5)*.7,y:y+Math.random()*.4,z:z+(Math.random()-.5)*.7,vx:(Math.random()-.5)*1.4,vz:(Math.random()-.5)*1.4,vy:.3+Math.random()*.5,size:.45,to:1.7,life:1.7/fast,color,alpha:.42});}
function burstTyre(v){if(v.flat>=0||!v.model.wheels.length||v.spec.sound==='bell')return;v.flat=Math.floor(Math.random()*Math.min(4,v.model.wheels.length));audio.crash(4);if(v===car&&!walking())toast('টায়ার ফেটে গেছে! পাম্প বা গ্যারেজে সারাও।');}
/** Whatever stands loosely in the way goes flying before the car itself is stopped by anything. */
function ploughThrough(){
 if((car.abs||0)>groundHeight(car.x,car.z)+1.2)return;const vx=Math.sin(car.yaw)*car.speed,vz=Math.cos(car.yaw)*car.speed,body={x:car.x+vx*.02,z:car.z+vz*.02,yaw:car.yaw,hx:car.hx,hz:car.hz+.15,vx,vz},m=car.spec.mass;
 for(const h of street.sweep(body)){const post=h.kind==='lamp',cost=post?Math.min(.55,520/m):Math.min(.2,h.mass*2.2/m);car.speed*=1-cost;audio.knock(h.hit,Math.min(1,.35+h.speed/20));if(post){audio.crash(Math.min(9,h.speed*.45));car.hp=Math.max(0,car.hp-h.speed*.32*car.spec.armor);if(car.owned)car.owned.hp=car.hp;hurt(h.speed*.12);wear(car,{x:-Math.sin(car.yaw),z:-Math.cos(car.yaw)},h.speed*.7);if(cooldown<=0){crime('bump');cooldown=.7;}}else track('smash');}
 runInto(body,m);
 const s=crowd.smash(body);if(s){street.spill(s.scene.x,1,s.scene.z,s.pieces,{x:vx,z:vz});car.speed*=1-Math.min(.3,260/m);audio.knock('wood',1);audio.crash(4);puffAt(s.scene.x,.6,s.scene.z,'#c9bfa6',3);crime('bump');if(s.owner&&state.speech)talk(s.owner,'দোকানদার',{fruit:['আমার ফল! সব শেষ করে দিল!','ও আল্লাহ! আমার দোকান!'],veg:['আমার সবজি! ক্ষতিপূরণ দিয়া যান!'],tea:['আমার চায়ের দোকান! ধর ওরে!']}[s.scene.kind]||['আরে আরে! চোখে দেখেন না?']);}
}
/** A cow or a seller's tray in the way is knocked aside; the car goes on with what speed it has left. */
function runInto(body,m){
 const r=life.ram({...body,mass:m});if(!r)return;obstacles=obstacles.filter(o=>r.kind==='cow'?o.kind!=='cow'||Math.hypot(o.x-r.x,o.z-r.z)>1.4:o.kind!=='seller'||!life.cleared(o));car.speed*=r.slow;knocked(r,{x:body.vx,z:body.vz});
 const harm=r.kind==='cow'?r.speed*.55*car.spec.armor:r.speed*.12;car.hp=Math.max(0,car.hp-harm);if(car.owned)car.owned.hp=car.hp;quake(r.kind==='cow'?r.speed*1.1:r.speed*.35);if(r.kind==='cow'&&r.speed>7)wear(car,{x:-Math.sin(car.yaw),z:-Math.cos(car.yaw)},r.speed);
 if(cooldown<=0){crime('bump');cooldown=.7;}if(r.man&&state.speech)talk(r.man,'ঝালমুড়িওয়ালা',['আমার ঝালমুড়ি! সব শেষ!','ওই মিয়া! আমার ঠেলার দাম দিয়া যান!','আল্লাহ বাঁচাইছে! চোখে দেখেন না?']);
}
/** The sound and the mess of it. */
function knocked(r,push){
 if(r.kind==='cow'){audio.crash(Math.min(5,r.speed*.55));audio.punch(true);puffAt(r.x,.5,r.z,'#c9bfa6',2);return;}
 audio.knock('wood',1);audio.knock('metal',.8);audio.crash(Math.min(4,r.speed*.3));puffAt(r.x,.6,r.z,'#f0e6c8',3);street.spill(r.x,1.1,r.z,Array.from({length:lite?16:30},(_,k)=>k<4?{s:[.16,.2,.16],c:['#d5432f','#6d9a3b','#e7a52e','#c0392f'][k]}:k<9?{s:[.16,.01,.2],c:'#f4e6b8'}:{s:[.045,.045,.045],ball:true,c:['#f6edd2','#efe0b4','#d5432f','#6d9a3b'][k%4]}),push);
}
/** Other cars break things too, and what falls makes a noise. */
function breakThings(dt,f){
 for(const a of city.actors)if(a.crash&&a.kind!=='person'&&Math.hypot(a.crash.vx,a.crash.vz)>3){const b={x:a.pose.x,z:a.pose.z,yaw:a.pose.yaw,hx:.9,hz:a.kind==='bus'?4:1.8,vx:a.crash.vx,vz:a.crash.vz};street.sweep(b);const r=life.ram(b);if(r)knocked(r,{x:b.vx,z:b.vz});const s=crowd.smash(b);if(s)street.spill(s.scene.x,1,s.scene.z,s.pieces,{x:b.vx,z:b.vz});}
 for(const u of police.units)if(Math.abs(u.speed)>3){const b={x:u.x,z:u.z,yaw:u.yaw,hx:.95,hz:1.85,vx:Math.sin(u.yaw)*u.speed,vz:Math.cos(u.yaw)*u.speed,mass:1300};street.sweep(b);const r=life.ram(b);if(r)knocked(r,{x:b.vx,z:b.vz});}
 shutters.update(dt,city,state.clock/60,f);if(shutters.sound)audio.shutter(1-shutters.sound.near/34);street.update(dt,city,city.eye,obstacles);for(const e of street.events){const d=Math.hypot(e.x-f.x,e.z-f.z);if(d>70)continue;const v=1-d/75;if(e.type==='glass')audio.glass(v);else if(e.type==='clank')audio.knock(e.hit,v*.35);else if(e.type==='fell'){audio.knock('metal',v);audio.crash(e.force*v);puffAt(e.x,.4,e.z,'#c9bfa6',2);}else if(e.type==='lamp'){puffAt(e.x,3,e.z,'#ffe28a',3,2.4);city.relight(street.dark);}}
}
/** The body gives way where it was hit; a broad blow leaves several dents side by side. */
function bash(v,normal,point,force){if(!burns(v.kind))return;const at=touch(v,normal,point),deep=Math.min(.34,.03+(force-2.4)*.021),wide=.42+deep*1.5,face=Math.abs(at.nz)>.7,n=force>8?3:force>5?2:1;for(let k=0;k<n;k++){const off=n>1?(k/(n-1)-.5)*(face?v.hx*1.25:1.5)+(Math.random()-.5)*.3:0;dent(v,{...at,x:at.x+(face?off:0),z:at.z+(face?0:off),y:(v.kind==='bus'?.9:.58)+Math.random()*.25},deep*(.75+Math.random()*.4),wide);}
 const s=Math.sin(v.yaw),c=Math.cos(v.yaw),x=v.x+at.x*c+at.z*s,z=v.z-at.x*s+at.z*c;if(force>4)fumes.sparks(x,(v.abs||0)+.6,z,Math.min(14,Math.round(force)),{x:normal.x*3,y:1,z:normal.z*3});}
/** A hard knock takes a part off the car, and sometimes a tyre. */
function wear(v,normal,force){
 if(force>10&&!v.bare&&canLose(v.kind)&&(force>15||v.hp<55||Math.random()<.4)){v.bare=true;const pane=v.model.group.children.find(m=>m.material?.transparent);if(pane)pane.visible=false;street.shatter(v.x,(v.abs||0)+1.35,v.z,20,{x:Math.sin(v.yaw)*v.speed*.4,z:Math.cos(v.yaw)*v.speed*.4});}
 if(!canLose(v.kind)||force<9.5)return;v.lost??=[];const part=nextPart(v,normal,v.lost);if(part&&(force>13||Math.random()<.35)){v.lost.push(part);debris.part(v,part,v.color,v.abs||0);scar(v,part);if(v.lost.length===1||Math.random()<.4)toast(PARTS[part].name+' খুলে পড়ল!');}
 for(let k=0;k<Math.min(5,force/4);k++)debris.throw(v.x+Math.sin(v.yaw)*v.hz*.7,.8+(v.abs||0),v.z+Math.cos(v.yaw)*v.hz*.7,[.12+Math.random()*.2,.05,.1+Math.random()*.2],k%2?'#a9c3c9':v.color,{x:normal.x*3,z:normal.z*3});if(force>19&&Math.random()<.22)burstTyre(v);
}
// --- In the air ---------------------------------------------------------------
const DECKBOX={x:METRO_X,z:(STATIONS[0].z+STATIONS.at(-1).z)/2,hx:7,hz:(STATIONS.at(-1).z-STATIONS[0].z)/2+30,h:DECK+1.1,low:DECK-1.4,kind:'deck'};
const tall=()=>obstacles.concat(sideOf(focus())==='city'?[DECKBOX]:[]),roofHere=p=>Math.max(0,roofUnder(p.x,p.z,(p.y??p.abs??0)+.1,tall())-groundHeight(p.x,p.z)),onRoof=()=>walking()&&!inside&&!riding&&!falling()&&roofUnder(walker.x,walker.z,walker.y+.1,obstacles)>2.6&&alt(walker)>2.6;
const floorAt=list=>(x,z,y)=>Math.max(groundHeight(x,z),roofUnder(x,z,y,list)||-9);
function driveAir(dt){
 const before=car.hp,near=car.abs===undefined||alt(car)<4?city.dynamic.concat(vehicles.filter(v=>v!==car).map(vehicleBounds),police.obstacles()):[],list=tall().concat(near);car.abs??=groundHeight(car.x,car.z);
 for(const e of fly(car,controls(),dt,{obstacles:list,floor:floorAt(tall())})){
  const force=e.type==='crash'?e.force*1.6:Math.max(0,e.force-5.5)*3;if(e.type==='lift')continue;if(e.type==='land'&&before<=0){wreck(car);hurt(45);continue;}
  if(force>3&&cooldown<=0){cooldown=.6;audio.crash(Math.min(12,force*.5));car.hp=Math.max(0,car.hp-force);hurt(force*.35);puffAt(car.x,car.abs+1,car.z,'#c9bfa6',3);for(let k=0;k<3;k++)debris.throw(car.x,car.abs+1.2,car.z,[.5,.06,.4],car.color);if(car.hp<=0)toast('ইঞ্জিন গেল! E চেপে লাফ দাও!');}}
 car.steer=0;car.slip=0;car.pitch=car.bank=0;stunts.burning=false;stunts.clearChain();
 if(alt(car)<.3&&!insideWorld(car.x,car.z,.4)){const wet=sideOf(car)!=='east'&&car.x<WORLD_MIN;hurt(20);car.hp=Math.max(5,car.hp-20);car.abs=undefined;audio.crash(6);toRoad();toast(wet?'পানিতে পড়েছিলে! মাঝিরা টেনে রাস্তায় তুলে দিয়েছে।':'ওখানে নামা যায় না। কাছের রাস্তায় ফিরিয়ে আনা হলো।');}
}
const ablaze=[],scorches=[],flare=compact?null:new THREE.PointLight('#ff9a3c',0,26,1.4);if(flare)scene.add(flare);let flareLeft=0;
/** Set a vehicle on fire. It goes up when the fuse runs out: v is one of ours, a one from the traffic. */
function ignite({v=null,a=null},fuse=6){const o=v||a;if(!burns(o.kind)||o.fire||o.burnt)return;o.fire=true;ablaze.push({v,a,at:elapsed,until:elapsed+fuse,beep:0});if(v&&v===car&&!walking())toast('আগুন ধরেছে! এখনই নেমে দূরে সরে যাও!');else if(Math.hypot((a?.pose||v).x-focus().x,(a?.pose||v).z-focus().z)<12)toast('গাড়িতে আগুন! দূরে সরো, ফাটবে!');
 if(a){a.hold=city.time+99;if(!a.empty&&!a.rider){const d=city.pullDriver(a,Math.random()<.5?-1:1);if(d)d.crash&&(d.crash.vx*=1.6,d.crash.vz*=1.6);}a.empty=true;}}
/** The tank goes up: people are thrown, cars near by are damaged and may catch fire in turn. */
function explode(o){
 const p=o.pose||o,x=p.x,z=p.z,y=(o.abs??groundHeight(x,z))+.6,f=focus(),far=Math.hypot(x-f.x,z-f.z);o.burnt=true;o.fire=false;audio.boom(Math.max(.12,1-far/110));quake(Math.max(0,17-far*.35));rumbleShot=Math.max(rumbleShot,.6);
 for(let k=0;k<(compact?10:20);k++){const a=Math.random()*6.3,r=Math.random();fumes.puff({x:x+Math.sin(a)*r,y:y+Math.random()*.8,z:z+Math.cos(a)*r,vx:Math.sin(a)*(2+r*6),vy:2+Math.random()*5,vz:Math.cos(a)*(2+r*6),size:1.1,to:3.4+Math.random()*1.6,life:.45+Math.random()*.55,color:'#ffffff',alpha:.95,kind:FIRE,drag:2.4,rise:3});}
 for(let k=0;k<(compact?7:16);k++){const a=Math.random()*6.3;fumes.puff({x,y:y+Math.random()*1.6,z,vx:Math.sin(a)*3.4,vy:2.6+Math.random()*3,vz:Math.cos(a)*3.4,size:1.6,to:5+Math.random()*2.4,life:2.2+Math.random()*2,color:k%3?'#2a2826':'#4a4643',late:2.2,alpha:.78,drag:1.2,rise:1.3});}
 fumes.sparks(x,y+.4,z,compact?12:30,{x:0,y:4,z:0});for(let k=0;k<11;k++)debris.throw(x,y+.6,z,[.2+Math.random()*.6,.05,.2+Math.random()*.5],k%3?'#1d1b1a':o.color||o.paint||'#5c6365',{x:(Math.random()-.5)*13,z:(Math.random()-.5)*13});
 if(flare){flare.position.set(x,y+2,z);flareLeft=1;}scorch(x,z);
 if(o.pose)city.impact({obstacle:{actor:o},normal:{x:.01,z:.01},speed:5,impulse:900,mass:900,broken:true});else{char(o);o.hp=0;if(o.owned)o.owned.hp=0;o.toss=toss(3.4,0,.25);if(o.spec.air)o.speed=0;}
 for(const a of city.actors){if(a===o||a.child||a.inside||a.asleep)continue;const dx=a.pose.x-x,dz=a.pose.z-z,d=Math.hypot(dx,dz)||.1,b=blast(d);if(!b.harm)continue;const n={x:-dx/d,z:-dz/d};if(a.kind==='person'){if(d<3){if(city.kill(a,Math.atan2(dx,dz),6))continue;}city.impact({obstacle:{actor:a},normal:n,speed:b.throw,impulse:75*b.throw,mass:75,fallen:true});}else{city.impact({obstacle:{actor:a},normal:n,speed:b.throw*.5,impulse:b.harm*3600,mass:MASS[a.kind]||1100,fallen:a.kind==='bike'&&d<5});if(d<5&&!a.burnt&&Math.random()<.5)ignite({a},1.2+Math.random()*1.6);}}
 for(const a of [...folk.list]){if(a.child||a.dead||!a.m.group.visible)continue;const dx=a.x-x,dz=a.z-z,d=Math.hypot(dx,dz)||.1,b=blast(d);if(!b.harm)continue;if(d<3&&a.is==='person')folk.kill(a,Math.atan2(dx,dz),6);else folk.impact({obstacle:{actor:a},normal:{x:-dx/d,z:-dz/d},impulse:75*b.throw,mass:75,speed:b.throw,fallen:true});}
 for(const u of police.units)if(Math.hypot(u.x-x,u.z-z)<7)u.stun=Math.max(u.stun||0,5);
 for(const v of vehicles){if(v===o||v.burnt)continue;const d=Math.hypot(v.x-x,v.z-z),b=blast(d);if(b.harm){v.hp=Math.max(0,v.hp-85*b.harm);if(v.owned)v.owned.hp=v.hp;bash(v,{x:(v.x-x)/(d||1),z:(v.z-z)/(d||1)},null,3+b.harm*9);}}
 if(!inside&&!riding){if(!walking()){if(car===o)hurt(88);else hurt(blast(far).harm*22);}else{const b=blast(Math.hypot(walker.x-x,walker.z-z));if(b.harm&&Math.abs(walker.y-y)<4){hurt(b.harm*92);if(!walker.air&&!walker.swim&&!walker.step)floor({x,z},b.throw);}}}
 city.panic(x,z,48);crowd.scare({x,z},48);city.gather?.({x,z});
}
const soot=new THREE.PlaneGeometry(1,1);
function scorch(x,z){const m=scorches.length<8?new THREE.Mesh(soot,new THREE.MeshBasicMaterial({color:'#0a0a0a',map:glowMap(),transparent:true,opacity:.8,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})):scorches.shift();if(!m.parent){m.rotation.x=-Math.PI/2;scene.add(m);}scorches.push(m);m.position.set(x,groundHeight(x,z)+(sideOf({x,z})==='city'?.13+kerb({x,z}):.06),z);m.rotation.z=Math.random()*6;m.scale.setScalar(8.5);}
let emberAt=0,stackAt=0;
/** Everything that burns or smokes from one frame to the next. */
function smoulder(dt){
 if(flare){flareLeft=Math.max(0,flareLeft-dt*1.7);flare.intensity=flareLeft*flareLeft*260;}
 for(const v of vehicles){if(v.spec.alive)v.hp=Math.max(45,v.hp);if(v.hp>0)v.ran=true;else if(v.ran&&!v.fire&&!v.burnt&&burns(v.kind)&&!v.lost3d&&!(v.spec.air&&alt(v)>1))ignite({v},v.spec.air?3:7);}
 emberAt+=dt;const tick=emberAt>.045;if(tick)emberAt=0;
 for(let i=ablaze.length-1;i>=0;i--){const b=ablaze[i],o=b.v||b.a,p=o.pose||o;if(b.v&&!vehicles.includes(b.v)||b.a&&!b.a.fire){ablaze.splice(i,1);continue;}
  const left=b.until-elapsed,k=clamp((elapsed-b.at)/Math.max(1,b.until-b.at),0,1);
  if(tick&&left>0){const hz=(b.v?b.v.hz:1.8)*(o.kind==='bus'?.9:.62),s=Math.sin(p.yaw),c=Math.cos(p.yaw),w=(Math.random()-.5)*1.1,q=hz-Math.random()*.5*(1+k*3),y=(b.v?.abs??groundHeight(p.x,p.z))+.85+k*.2,vx=s*(o.speed||0)*.6,vz=c*(o.speed||0)*.6,at={x:p.x+s*q+c*w,z:p.z+c*q-s*w,y};
   fumes.puff({...at,vx,vz,vy:1+Math.random()*1.2,size:.35+k*.35,to:.85+k*1.1,life:.4+Math.random()*.3,color:'#ffffff',alpha:.85,kind:FIRE,drag:1,rise:2.4});if(Math.random()<.5)fumes.puff({...at,y:y+.7,vx,vz,vy:1.4,size:.6,to:2.6+k*1.6,life:1.6+Math.random(),color:'#24211f',alpha:.5+k*.2,drag:.8,rise:1.1});if(Math.random()<.12)fumes.sparks(at.x,y+.2,at.z,1,{x:0,y:2,z:0});
   if(flare&&!flareLeft){flare.position.set(at.x,y+1,at.z);flare.intensity=9+Math.random()*7;}}
  if(left<=0){ablaze.splice(i,1);explode(o);}
 }
 // Wrecks go on smoking for a while, and a tired engine smokes from under the bonnet.
 if(tick&&Math.random()<.5)for(const o of [...vehicles,...city.actors]){const p=o.pose||o;if(!o.burnt)continue;o.cinder??=elapsed+26;if(elapsed>o.cinder||Math.hypot(p.x-focus().x,p.z-focus().z)>70)continue;fumes.puff({x:p.x+(Math.random()-.5)*1.4,y:groundHeight(p.x,p.z)+.8,z:p.z+(Math.random()-.5)*2,vy:1,size:.6,to:2.8,life:2.2,color:'#37322f',alpha:.42,rise:.9});if(Math.random()<.3)fumes.puff({x:p.x+(Math.random()-.5)*1.2,y:groundHeight(p.x,p.z)+.6,z:p.z+(Math.random()-.5)*1.6,vy:.9,size:.25,to:.7,life:.5,color:'#ffffff',alpha:.8,kind:FIRE,rise:1.6});}
 if(!walking()&&car.hp<40&&car.hp>0&&Math.random()<dt*(car.hp<20?22:8)){const s=Math.sin(car.yaw),c=Math.cos(car.yaw);fumes.puff({x:car.x+s*car.hz*.72,y:.95+(car.abs??groundHeight(car.x,car.z)),z:car.z+c*car.hz*.72,vx:s*car.speed*.5,vz:c*car.speed*.5,vy:1,size:.4,to:1.9,life:1.3,color:car.hp<20?'#33302e':'#7b7f7d',alpha:.5,rise:1});}
 stackAt-=dt;if(stackAt<=0){stackAt=.6;const all=[],p=focus(),put=l=>{for(const c of l)all.push(c);};if(!inside&&sideOf(p)!=='east'){for(const b of city.chunks.values())put(b.smokes||[]);for(const q of skyline.seen||[])if(!city.chunks.has(q.k))put(skyline.cache.get(q.k)?.smokes||[]);}fumes.chimneys(all.map(c=>[Math.hypot(c.x-p.x,c.z-p.z),c]).sort((m,n)=>m[0]-n[0]).slice(0,compact?5:12).map(q=>q[1]).reverse(),compact?12:20);}
}
function wreck(v){if(burns(v.kind)&&!v.burnt){v.hp=0;v.speed=0;v.vy=0;explode(v);return;}v.hp=0;v.speed=0;v.vy=0;audio.crash(12);puffAt(v.x,(v.abs||0)+1,v.z,'#4b5250',8,.9);for(let k=0;k<8;k++)debris.throw(v.x,(v.abs||0)+1.2,v.z,[.3+Math.random()*.7,.06,.3+Math.random()*.5],k%3?v.color:'#2b3234');}
/** Leave a flying machine by the door. It carries on down by itself. */
function bail(){walker=jump({x:car.x+Math.cos(car.yaw)*1.8,z:car.z-Math.sin(car.yaw)*1.8,y:car.abs,vy:car.vy||0,speed:car.speed},car.yaw);walker={...walker,air:{open:false,fast:walker.fast,swing:0},speed:0};car.lost3d=true;mode='walking';clearKeys();syncMode();toast(compact?'“প্যারাশুট” চাপো!':'Space চাপলে প্যারাশুট খুলবে!');}
function fall(dt){
 const k=controls(),a=walker.air;if(look.used&&!a.open)walker.yaw=look.heading;const turn=(k.steer??(k.left?1:0)-(k.right?1:0))*dt*1.5;walker.yaw+=turn;if(look.used){look.heading+=turn;look.pending+=turn;}
 const was=walker.vy,open=a.open,e=drop(walker,{...k,open:k.brake},dt,{obstacles:tall(),floor:floorAt(tall())});if(e==='open'){audio.tone(220,.3,.2,'triangle');syncMode();}
 if(e!=='land')return;{const w=walker.y<1.2&&waterAt(walker.x,walker.z,obstacles);if(w){hurt(fallHarm(was,open)*.35);if(open)track('chute');walker.air=null;walker.vy=0;walker.speed=0;walker.y=w.y-TREAD;syncMode();return;}}hurt(fallHarm(was,open));if(open)track('chute');walker.air=null;walker.vy=0;walker.speed=0;
 if(!insideWorld(walker.x,walker.z,.5)){const west=walker.x<WORLD_MIN,side=west?'west':walker.x>WORLD_MAX?'east':'city',r=side==='city'?{x:clamp(walker.x,WORLD_MIN+9,WORLD_MAX-9),z:clamp(walker.z,WORLD_MIN+9,WORLD_MAX-9)}:nearestOutroad(walker);walker.x=r.x+(side==='city'?0:3);walker.z=r.z;toast(west?'ঝপাং! মাঝি ভাই নৌকায় তুলে পাড়ে নামিয়ে দিলেন।':'বেড়ার বাইরে নেমেছিলে, পাহারাদার পথ দেখিয়ে দিল।');}
 else if(open)toast('নিরাপদে নেমেছ!');
 walker.y=Math.max(walker.y,groundHeight(walker.x,walker.z)+.02);syncMode();updateCamera(1,true);
}
/** An aircraft with nobody in it comes down. */
function driftDown(v,dt){v.vy=Math.max(-26,(v.vy||0)-7*dt);v.x+=Math.sin(v.yaw)*v.speed*dt;v.z+=Math.cos(v.yaw)*v.speed*dt;v.yaw+=dt*.8;v.roll=Math.min(.7,(v.roll||0)+dt*.4);v.abs+=v.vy*dt;const f=Math.max(groundHeight(v.x,v.z),roofUnder(v.x,v.z,v.abs+1,obstacles));if(v.abs<=f){v.abs=f;v.lost3d=false;v.roll=.25;if(insideWorld(v.x,v.z,0)){wreck(v);city.panic(v.x,v.z,40);}else{puffAt(v.x,1,v.z,'#d5e6ea',6);if(v!==car)removeVehicle(v);else v.sunk=true;v.speed=0;v.hp=0;v.abs=f-3;}}}
function climbDown(){const p=walker,side=sideOf(p);let at=null;if(side==='city'){const ix=roadIndex(p.x),iz=roadIndex(p.z);at=Math.abs(p.x-ROAD_CENTERS[ix])<Math.abs(p.z-ROAD_CENTERS[iz])?{x:ROAD_CENTERS[ix]+Math.sign(p.x-ROAD_CENTERS[ix]||1)*9.4,z:p.z}:{x:p.x,z:ROAD_CENTERS[iz]+Math.sign(p.z-ROAD_CENTERS[iz]||1)*9.4};}else at=nearestOutroad(p);walker={...walker,x:at.x,z:at.z,y:groundHeight(at.x,at.z)+.22,vy:0,speed:0};updateCamera(1,true);toast('সিঁড়ি দিয়ে নেমে এলে।');}
// --- On the train and the launch ----------------------------------------------
const canBoard=()=>walking()&&!inside&&!riding&&!falling()&&alt(walker)<3?boardable(walker,city.time):null;
function getOn(v){riding=board(v.id,v.local);riding.yaw=v.ride.at(city.time).yaw;walker.speed=0;walker.vy=0;walker.toss=null;clearKeys();syncMode();rideAlong(0);updateCamera(1,true);toast(v.ride.name+'ে উঠেছ! '+(compact?'':'T চাপলে ছাদে, E চাপলে নামবে।'));track('ride');}
function changeDeck(){riding.deck=1-riding.deck;const d=RIDES[riding.id].decks[riding.deck];riding.x=clamp(riding.x,-d.x,d.x);riding.z=clamp(riding.z,d.z0,d.z1);rideAlong(0);updateCamera(1,true);toast(d.name);}
function getOff(forced=false){
 const r=RIDES[riding.id],at=r.at(city.time),spot=stepOff(riding,city.time,(x,z)=>pointBlocked(x,z,obstacles,.4));
 if(!spot&&!forced){toast(riding.id==='launch'?'মাঝ নদীতে নামা যাবে না। ঘাট আসুক।':'এখানে নামার জায়গা নেই।');return;}
 const p=spot||{x:RAIL_X+6,z:clamp(walker.z,WORLD_MIN+9,WORLD_MAX-9),yaw:0},fast=at.speed;riding=null;walker={x:p.x,z:p.z,y:groundHeight(p.x,p.z)+(sideOf(p)==='west'?.02:.22),yaw:p.yaw??walker.yaw,speed:0,vy:0};syncMode();updateCamera(1,true);if(forced){toast('শেষ স্টেশন! সবাই নামো।');return;}
 if(fast>4){floor({x:at.x,z:at.z===undefined?p.z:p.z-1},fast*.55);hurt(fast*1.1);toast('চলন্ত ট্রেন থেকে লাফ! গড়িয়ে পড়লে।');}else toast('নেমে পড়লে।');
}
/** Walk on deck while the deck itself moves. */
function rideAlong(dt){
 const go=dt?walkInput(dt):{controls:{},yaw:walker.yaw},c=go.controls,speed=((c.up?1:0)-(c.down?1:0))*(c.run?4:2.3),before={x:walker.x,y:walker.y,z:walker.z};if(!look.used&&dt)go.yaw+=((c.left?1:0)-(c.right?1:0))*2.7*dt;
 const at=RIDES[riding.id].at(city.time);if(!at.visible||riding.id!=='launch'&&at.z>WORLD_MAX-22){getOff(true);return;}
 const turn=Math.atan2(Math.sin(at.yaw-riding.yaw),Math.cos(at.yaw-riding.yaw));riding.yaw=at.yaw;walker.yaw=go.yaw+turn;if(turn){look.heading+=turn;if(look.used)look.pending+=turn;}
 const old={x:riding.x,z:riding.z},p=rideStep(riding,city.time,walker.yaw,speed,dt);walker.x=p.x;walker.z=p.z;walker.y=p.y;walker.vy=0;walker.speed=Math.hypot(riding.x-old.x,riding.z-old.z)<.0005?0:speed;
 // The camera travels with the deck, so nothing slips behind at speed.
 const moved=toWorld(at,old.x,old.z);if(dt&&Math.hypot(moved.x-before.x,moved.z-before.z)<4){const dx=moved.x-before.x,dz=moved.z-before.z;camera.position.x+=dx;camera.position.z+=dz;camTarget.x+=dx;camTarget.z+=dz;}
}
function armRestart(on){$('restart').dataset.armed=on?'1':'';$('restart').textContent=on?'নিশ্চিত? আবার চাপলে সব মুছবে':'সব মুছে নতুন খেলা';}
function restart(){if(!$('restart').dataset.armed){armRestart(true);return;}const {sound,speech:talkOn,settings}=state;Object.assign(state,newSave(),{sound,speech:talkOn,settings});missions.stop();trialWait=0;if(inside){inside=null;rooms.close();}riding=null;waypoint=null;blood.clear();clearCash();rivals.clear();stunts.clearChain();stunts.nitro=.6;spicyUntil=-1;peakStars=lastStars=0;freshDaily();dialogQueue.length=0;client.group.visible=false;for(const p of landmarks){p.visited=false;p.ring.visible=p.gem.visible=true;}wanted.clear();police.clear();sky.setRain(false,100);sky.wet=0;for(const v of [...vehicles])removeVehicle(v);const o=state.owned[0];car=addVehicle({...o,owned:o,x:-2.5,z:16,yaw:Math.PI});walker=null;mode='driving';city.updateDistrict(car.x,car.z);city.resetPopulation(car);obstacles=city.obstacles;ringAt=elapsed+4;syncMode();updateCamera(1,true);save();pause(false);}

// --- Input --------------------------------------------------------------------
$('pause').onclick=()=>pause(!paused);$('resume').onclick=()=>pause(false);$('settings-open').onclick=()=>{pause(false);openPanel('settings');};$('restart').onclick=restart;$('reset').onclick=toRoad;$('interact').onclick=()=>interact();$('force').onclick=()=>interact(true);$('chat-open').onclick=()=>startChat();$('kick').addEventListener('pointerdown',e=>{e.preventDefault();if(armedCar()){$('kick').setPointerCapture(e.pointerId);trigger=true;driveBy();}else fight('kick');});for(const n of ['pointerup','pointercancel','lostpointercapture'])$('kick').addEventListener(n,()=>{if(!walking())trigger=false;});$('photo-open').onclick=()=>{pause(false);openPhoto();};$('selfie-open').onclick=()=>{pause(false);openSelfie();};$('swap').onclick=()=>hold3d(nextWeapon(state),true);$('phone').onclick=()=>menu?closePanel():openPanel('phone');$('panel-close').onclick=closePanel;$('panel').onclick=e=>{if(e.target===$('panel'))closePanel();};
function toggleSound(){state.sound=!state.sound;audio.setOn(state.sound);if(state.sound)audio.unlock();toggles();save();}
$('sound-quick').onclick=toggleSound;$('camera-touch').onclick=()=>{pause(false);$('camera').click();};$('reset-touch').onclick=()=>{pause(false);toRoad();};document.body.classList.toggle('touch',compact);$('map').onclick=()=>openMap();
function toggles(){$('sound-toggle').textContent=state.sound?'শব্দ চালু':'শব্দ বন্ধ';$('sound-toggle').setAttribute('aria-pressed',String(state.sound));$('sound-quick').textContent=state.sound?'শব্দ চালু':'শব্দ বন্ধ';$('sound-quick').setAttribute('aria-pressed',String(state.sound));$('dialogue-toggle').textContent=state.speech?'কথা চালু':'কথা বন্ধ';$('dialogue-toggle').setAttribute('aria-pressed',String(state.speech));}
$('sound-toggle').onclick=toggleSound;$('dialogue-toggle').onclick=()=>{state.speech=!state.speech;if(!state.speech)speech=null;toggles();save();};
$('camera').onclick=()=>{camMode=(camMode+1)%3;toast(['পেছন থেকে দেখা','উঁচু থেকে দেখা','কাছ থেকে দেখা'][camMode]);updateCamera(1,true);};
$('action').addEventListener('pointerdown',e=>{e.preventDefault();$('action').setPointerCapture(e.pointerId);action();});for(const n of ['pointerup','pointercancel','lostpointercapture'])$('action').addEventListener(n,()=>hornHeld=false);
// --- Mouse look ---------------------------------------------------------------
// The browser only hides the pointer after a key or click, so it is held from the first one on. Until then moving the mouse over the game already turns the view.
const view3d=renderer.domElement,held=()=>document.pointerLockElement===view3d;let letGo=false,refused=0,everHeld=false,mouse=!compact,edge=0,cannotHold=!view3d.requestPointerLock;
function hold(){if(!mouse||cannotHold||held()||frozen()||document.hidden)return;try{view3d.requestPointerLock()?.catch?.(()=>{});}catch{/* needs another click */}}
// A mouse works in a narrow window or on a touch screen as well. Where the browser will not hold the pointer, resting it at the side of the window goes on turning the view.
window.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;mouse=true;const rim=Math.min(70,innerWidth*.09);edge=held()||frozen()?0:e.clientX<rim?-1:e.clientX>innerWidth-rim?1:0;if(frozen()||!held()&&e.target!==view3d)return;look.move(e.movementX||0,e.movementY||0);});
function turnAtEdge(dt){if(edge&&!held()&&!frozen()&&(cannotHold||refused)&&(keys.size||look.idle<1.5)){const idle=look.idle;look.move(edge*760*dt,0);look.idle=idle+dt;}}
view3d.addEventListener('pointerdown',e=>{if(photo||e.pointerType!=='mouse')return;if(!cannotHold&&!held())hold();else if(walking()&&e.button===2)keys.add('Guard');else if(walking()&&e.button===0)action();else if(armedCar()&&e.button===0){trigger=true;driveBy();}});
view3d.addEventListener('contextmenu',e=>e.preventDefault());window.addEventListener('pointerup',e=>{if(e.button===2)keys.delete('Guard');else trigger=false;});window.addEventListener('pointercancel',()=>trigger=false);
document.addEventListener('pointerlockchange',()=>{document.body.classList.toggle('looking',held());if(held()){everHeld=true;refused=0;edge=0;return;}const ours=letGo;letGo=false;if(!ours&&!frozen())pause(true);});
document.addEventListener('pointerlockerror',()=>{if(!everHeld&&++refused>2)cannotHold=true;});
/** Give the pointer back whenever a menu, the photo camera or a message needs it. */
function freePointer(){if(held()&&frozen()&&!letGo){letGo=true;document.exitPointerLock();}}
const bindings={KeyW:'ArrowUp',KeyS:'ArrowDown',KeyA:'ArrowLeft',KeyD:'ArrowRight'};
window.addEventListener('keydown',e=>{audio.unlock();const k=bindings[e.code]||e.code;
 if(chat&&!photo&&!menu&&!paused){const n=/^(?:Digit|Numpad)([1-6])$/.exec(e.code);if(n||e.code==='Escape'||e.code==='KeyE'||e.code==='KeyG'){e.preventDefault();if(e.repeat)return;if(n)$('chat-options').children[n[1]-1]?.click();else endChat(null);return;}}else if(e.code==='KeyG'&&walking()&&!frozen()){if(!e.repeat)startChat();return;}
 if(photo){if(e.code==='Escape'||e.code==='KeyO'||e.code==='KeyI'){if(!e.repeat)closePhoto();}else if(e.code==='KeyC'){if(!e.repeat&&photo.selfie)photo=nextPose(photo);}else if(e.code==='Enter'||e.code==='Space'){if(!e.repeat&&e.target.tagName!=='BUTTON'){e.preventDefault();takePhoto();}}else keys.add(k);return;}
 if(e.code==='Escape'){if(!e.repeat){if(menu)closePanel();else pause(!paused);}return;}
 if(menu){if((e.code==='KeyP'||menu==='map'&&e.code==='KeyM')&&!e.repeat)closePanel();return;}if(paused)return;
 if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','ShiftLeft','ShiftRight','KeyN','KeyB'].includes(k)){e.preventDefault();if(!down)keys.add(k);}
 if(e.repeat)return;const act={KeyR:toRoad,KeyC:()=>$('camera').click(),KeyE:()=>interact(),KeyF:()=>interact(),KeyT:()=>{if(walking()||riding)interact(true);},KeyV:()=>openPanel('vehicles'),KeyO:()=>openPhoto(),KeyI:openSelfie,KeyP:()=>openPanel('phone'),KeyQ:toggleSound,KeyH:()=>{if(!walking())action();},KeyX:()=>{if(walking())action();else if(armedCar()){trigger=true;driveBy();}},KeyZ:()=>fight('kick'),KeyM:openMap}[e.code];act?.();const slot=/^Digit([1-7])$/.exec(e.code);if(slot&&!riding)hold3d(ORDER[slot[1]-1],true);});
window.addEventListener('keyup',e=>{keys.delete(bindings[e.code]||e.code);if(e.code==='KeyH')hornHeld=false;if(e.code==='KeyX')trigger=false;});window.addEventListener('pointerdown',()=>audio.unlock());window.addEventListener('blur',()=>pause(true));document.addEventListener('visibilitychange',()=>{if(document.hidden)pause(true);});window.addEventListener('pagehide',save);
for(const b of document.querySelectorAll('[data-key]')){b.addEventListener('pointerdown',e=>{e.preventDefault();if(frozen())return;b.setPointerCapture(e.pointerId);keys.add(b.dataset.key);b.classList.add('active');});const release=()=>{keys.delete(b.dataset.key);b.classList.remove('active');};b.addEventListener('pointerup',release);b.addEventListener('pointercancel',release);b.addEventListener('lostpointercapture',release);b.addEventListener('contextmenu',e=>e.preventDefault());}
window.addEventListener('resize',()=>{if(menu==='map')bigMap.resize();camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,RATIOS[level]));});
window.addEventListener('gamepadconnected',()=>toast('গেমপ্যাড যুক্ত হয়েছে। বোতামের তালিকা সেটিংসে আছে।'));
// A thumb can slide from one steering button to the other without lifting.
for(const b of document.querySelectorAll('[data-key=ArrowLeft],[data-key=ArrowRight]'))b.addEventListener('pointermove',e=>{if(!b.hasPointerCapture(e.pointerId)||frozen())return;const other=document.querySelector(b.dataset.key==='ArrowLeft'?'[data-key=ArrowRight]':'[data-key=ArrowLeft]'),r=other.getBoundingClientRect(),over=b.dataset.key==='ArrowLeft'?e.clientX>r.left:e.clientX<r.right,[on,off]=over?[other,b]:[b,other];keys.add(on.dataset.key);keys.delete(off.dataset.key);on.classList.add('active');off.classList.remove('active');});
for(const n of ['pointerup','pointercancel'])for(const b of document.querySelectorAll('[data-key=ArrowLeft],[data-key=ArrowRight]'))b.addEventListener(n,()=>{for(const k of ['ArrowLeft','ArrowRight']){keys.delete(k);document.querySelector('[data-key='+k+']').classList.remove('active');}});
window.addEventListener('hashchange',()=>{challenge=readChallenge(location.hash);if(challenge)toast('চ্যালেঞ্জ: '+challengeText());});renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();try{localStorage.setItem(TIRED,'1');}catch{/* no storage */}pause(true);showError('3D প্রদর্শন বন্ধ হয়ে গেছে। একটু অপেক্ষা করো, নিজে থেকে ফিরতে পারে। না ফিরলে ব্রাউজারের রিলোড বোতাম চাপো।');});
// The browser gave the graphics back: carry on where the game stopped, with lighter pictures.
renderer.domElement.addEventListener('webglcontextrestored',()=>{setQuality(0);$('error').classList.add('hidden');toast('3D ফিরে এসেছে, এখন হালকা গ্রাফিক্সে চলছে।');});

// --- Photo mode ---------------------------------------------------------------
const touches=new Map();
function openPhoto(self=false){if(frozen())return;if(riding||falling()){toast('আগে মাটিতে নামো।');return;}if(inside&&self!==true){toast('আগে বাইরে এসো।');return;}clearKeys();const p=focus();photo=newPhoto(p.yaw,walking()?0:Math.max(0,car.hz-2.15));audio.hold(true);document.body.classList.add('photo');for(const v of vehicles)v.model.group.visible=true;$('photo-bar').classList.remove('hidden');$('photo-shot').focus({preventScroll:true});}
/** A drag, zoom or walk with either camera. */
const nudge=o=>photo=photo.selfie?moveSelfie(photo,o):movePhoto(photo,o);
const mobile=phoneModel();
function openSelfie(){
 if(frozen()&&!photo)return;if(!walking()||walker.swim||walker.air||walker.toss||riding||boarding){toast('সেলফি তুলতে আগে মাটিতে দাঁড়াও।');return;}
 const from={at:camera.position.clone(),turn:camera.quaternion.clone(),fov:camera.fov},view=Math.atan2(walker.x-camera.position.x,walker.z-camera.position.z);if(!photo){openPhoto(true);if(!photo)return;}
 // What the player was looking at becomes the picture's background; turn a little if a wall is in the way of the arm.
 const solid=obstacles.filter(o=>!['water','stairs'].includes(o.kind)),free=yaw=>{const {eye}=selfieCamera(newSelfie(yaw),walker);return !solid.some(o=>Math.abs(eye.x-o.x)<o.hx+.2&&Math.abs(eye.z-o.z)<o.hz+.2);},turns=[0,.5,-.5,1,-1,1.6,-1.6,2.3,-2.3,3.1].map(a=>view+Math.PI+a);
 photo={...newSelfie(turns.find(free)??turns[0]),from};document.body.classList.add('selfie');$('photo-self').textContent='সাধারণ ছবি';$('photo-pose').classList.remove('hidden');audio.tone(660,.08,.1,'sine');
}
function endSelfie(){if(!photo?.selfie)return;walker.yaw=photo.yaw;mobile.removeFromParent();document.body.classList.remove('selfie');$('photo-self').textContent='সেলফি';$('photo-pose').classList.add('hidden');for(const o of Object.values(outfits)){o.face.rotation.set(0,0,0);straighten(o);stand(o);}for(const [k,g]of Object.entries(held3d))g.visible=k===state.weapon;}
function aimSelfie(dt){
 const k=c=>keys.has(c)?1:0;if(keys.size)nudge({turn:(k('ArrowLeft')-k('ArrowRight'))*dt*1.4,tilt:(k('ArrowUp')-k('ArrowDown'))*dt});if(padDrive)nudge({turn:padDrive.steer*dt*1.8,zoom:1+((padDrive.down?1:0)-(padDrive.up?1:0))*dt});
 photo.t+=dt;const p={x:walker.x,y:avatar.group.position.y,z:walker.z},c=selfieCamera(photo,p),{view}=drawn(photo),turned=Math.atan2(Math.sin(photo.yaw-walker.yaw),Math.cos(photo.yaw-walker.yaw)),u=Math.min(1,photo.t/.5);
 for(const g of Object.values(held3d))g.visible=false;avatar.group.visible=true;avatar.group.rotation.set(0,walker.yaw+turned*u*u*(3-2*u),0);selfiePose(avatar,photo,c.eye,weather.uTime.value+photo.t);if(dark())avatar.shades.visible=false;
 if(mobile.parent!==avatar.elbows[1]){avatar.elbows[1].add(mobile);mobile.position.set(0,-.36,.03);mobile.rotation.set(Math.PI/2,0,0);}mobile.visible=view<.8;
 const fov=camera.aspect<.8?82:58;camera.position.set(c.eye.x,c.eye.y,c.eye.z);camera.lookAt(c.to.x,c.to.y,c.to.z);camera.fov=fov;
 if(view<1&&photo.from){const q=camera.quaternion.clone(),e=camera.position.clone();camera.position.lerpVectors(photo.from.at,e,view);camera.quaternion.slerpQuaternions(photo.from.turn,q,view);camera.fov=photo.from.fov+(fov-photo.from.fov)*view;}camera.updateProjectionMatrix();
}
/** Dark glasses are for the sun: not at night, and not under a roof. */
const dark=()=>Boolean(inside)||(sky.night??0)>.5;
function closePhoto(){if(!photo)return;endSelfie();photo=null;touches.clear();clearKeys();document.body.classList.remove('photo');$('photo-bar').classList.add('hidden');audio.hold(false);document.activeElement?.blur();updateCamera(1,true);}
function aimPhoto(dt){
 const k=c=>keys.has(c)?1:0,pace=dt*8;if(keys.size)photo=movePhoto(photo,{right:(k('ArrowRight')-k('ArrowLeft'))*pace,ahead:(k('ArrowUp')-k('ArrowDown'))*pace,up:(k('KeyE')-k('KeyQ'))*pace});
 if(padDrive){photo=movePhoto(photo,{turn:padDrive.steer*dt*1.8,zoom:1+((padDrive.down?1:0)-(padDrive.up?1:0))*dt});}
 // Stay on this side of walls unless the camera is above the rooftops.
 let c=photoCamera(photo,focus());const walls=obstacles.filter(o=>!['water','stairs','cow','seller','tree','pillar'].includes(o.kind));
 for(let d=1.5;d<photo.dist;d+=.5){const q=photoCamera({...photo,dist:d},focus());if(q.y<15&&walls.some(o=>Math.abs(q.x-o.x)<o.hx+.35&&Math.abs(q.z-o.z)<o.hz+.35)){c=photoCamera({...photo,dist:Math.max(1.2,d-.5)},focus());break;}}
 camera.position.set(c.x,c.y,c.z);camera.fov=photo.fov;camera.updateProjectionMatrix();camera.lookAt(c.tx,c.ty,c.tz);
}
/** Renders one sharp frame and saves it as a picture. */
function takePhoto(){
 if(!photo)return;const ratio=renderer.getPixelRatio(),shown=tags.map(t=>t.visible);tags.forEach(t=>t.visible=false);beacon.visible=false;renderer.setPixelRatio(Math.min(2,2600/innerWidth));shadeIn.draw(scene,camera);
 const c=document.createElement('canvas'),from=renderer.domElement;c.width=from.width;c.height=from.height;c.getContext('2d').drawImage(from,0,0);renderer.setPixelRatio(ratio);tags.forEach((t,n)=>t.visible=shown[n]);shadeIn.draw(scene,camera);
 $('photo-flash').classList.remove('go');void $('photo-flash').offsetWidth;$('photo-flash').classList.add('go');
 c.toBlob(blob=>{if(!blob){toast('ছবি সেভ করা গেল না।');return;}const a=document.createElement('a'),now=new Date(),two=n=>String(n).padStart(2,'0');a.href=URL.createObjectURL(blob);a.download='dhaka-drive-'+today(now)+'-'+two(now.getHours())+two(now.getMinutes())+two(now.getSeconds())+'.jpg';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),20000);toast('ছবি সেভ হয়েছে। ডাউনলোড ফোল্ডারে দেখো।');},'image/jpeg',.93);
}
$('photo-shot').onclick=takePhoto;$('photo-pose').onclick=()=>{if(photo?.selfie)photo=nextPose(photo);};$('photo-self').onclick=()=>{if(!photo)return;if(photo.selfie){endSelfie();photo=newPhoto(walker.yaw);if(inside)closePhoto();}else openSelfie();};$('photo-close').onclick=closePhoto;
{const view=renderer.domElement;view.style.touchAction='none';
 view.addEventListener('pointerdown',e=>{if(!photo)return;view.setPointerCapture(e.pointerId);touches.set(e.pointerId,{x:e.clientX,y:e.clientY});});
 view.addEventListener('pointermove',e=>{const t=touches.get(e.pointerId);if(!photo||!t)return;const dx=e.clientX-t.x,dy=e.clientY-t.y,other=[...touches].find(([id])=>id!==e.pointerId)?.[1];if(other){const was=Math.hypot(t.x-other.x,t.y-other.y),now=Math.hypot(e.clientX-other.x,e.clientY-other.y);if(now>5)nudge({zoom:was/now});}else nudge({turn:-dx*.006,tilt:dy*.005});t.x=e.clientX;t.y=e.clientY;});
 for(const n of ['pointerup','pointercancel'])view.addEventListener(n,e=>touches.delete(e.pointerId));
 view.addEventListener('wheel',e=>{if(!photo)return;e.preventDefault();nudge({zoom:Math.exp(e.deltaY*.001)});},{passive:false});}

// --- Drawing ------------------------------------------------------------------
const look=new Look(),SEE_PAST=new Set(['water','stairs','gate','works','island','tree','post','cow','seller']);let lookWalking=false;
const camTarget=new THREE.Vector3(),desiredCam=new THREE.Vector3(),desiredTarget=new THREE.Vector3(),projected=new THREE.Vector3();
/** What the player is treading on, for the sound of a step. */
function underfoot(){
 if(inside)return ['tin','flat','duplex','villa2','villa3','library','hall','cinema'].includes(rooms.room?.kind)?'wood':'tile';if(riding||walker.y>4)return 'metal';const s=sideOf(walker);if(s==='jetty')return 'wood';if(s==='west')return walker.z<-505?'sand':nearestOutroad(walker).d<4?'road':'grass';if(s==='east')return 'road';
 const i=blockIndex(walker.x),j=blockIndex(walker.z),dx=Math.abs(walker.x-ROAD_CENTERS[roadIndex(walker.x)]),dz=Math.abs(walker.z-ROAD_CENTERS[roadIndex(walker.z)]);if(sky.wet>.55&&(dx<11||dz<11))return 'wet';if(dx<11||dz<11)return 'road';return ['park','field','pond'].includes(districtType(i,j))&&dx>13&&dz>13?'grass':'tile';
}
/** How loud the nearest bus and three-wheeler are, 0 to 1. */
const heard={bus:0,cng:0};function passing(){heard.bus=heard.cng=0;if(inside)return heard;const p=focus();for(const a of city.actors){const k=a.kind==='bus'?'bus':a.kind==='cng'||a.kind==='leguna'?'cng':null;if(!k||a.crash||a.asleep)continue;const d=Math.hypot(a.pose.x-p.x,a.pose.z-p.z);if(d<34)heard[k]=Math.max(heard[k],(1-d/34)**2*(.35+Math.min(1,(a.v||0)/8)*.65));}return heard;}
let shudder=0,heel=0,surge=0;
/** Shake the view for a moment; force is about the speed of the blow. */
const quake=force=>{shudder=Math.min(1,Math.max(shudder,force/15));};
/** The last touch on the camera: it hangs back under power, heels in a bend and trembles from a blow. */
function liven(dt,w){
 const b=car.body,k=1-Math.exp(-dt*5);heel+=((w||!b||camMode===1?0:clamp(-b.side*.0042,-.055,.055))-heel)*k;shudder=Math.max(0,shudder-dt*1.9);
 if(heel)camera.rotateZ(heel);if(shudder>.01){const s=shudder*shudder*(w?.05:.07),t=elapsed*47;camera.rotateX(Math.sin(t)*s*.6);camera.rotateY(Math.sin(t*1.31+2)*s*.5);camera.rotateZ(Math.sin(t*.83+4)*s*.7);}
 if(recoil>.002){camera.rotateX(recoil*recoil*.05+recoil*.012);camera.rotateZ(recoilSide*.02);recoil*=Math.exp(-dt*11);}else recoil=0;
 if(!w&&camMode===2&&Math.abs(car.speed)>4)camera.position.y+=Math.sin(elapsed*(9+Math.abs(car.speed)*.5))*.006*Math.min(1,Math.abs(car.speed)/20);
}
let sprayTimer=0,slickTold=false;
function syncModels(dt){for(const v of vehicles){const b=settle(v.body??=Object.assign(newBody(),{speed:v.speed,yaw:v.yaw}),v,v.toss||v.spec.air?0:dt);const hill=sideOf(v)==='west',thrown=v.toss?tossPose(v.toss,v.kind==='bus'?2.9:1.65):null,ground=v.abs??groundHeight(v.x,v.z),flying=ground>groundHeight(v.x,v.z)+.1;v.model.group.rotation.order='YXZ';if(hill&&!flying){v.pitch=-Math.atan(gradeAt(v.x,v.z,v.yaw));v.bank=Math.atan(gradeAt(v.x,v.z,v.yaw+Math.PI/2));}else if(!hill)v.pitch=v.bank=0;v.model.group.position.set(v.x,ground+(thrown?.y||0),v.z);v.model.group.rotation.set((v.pitch||0)+(thrown?.pitch||0)+b.pitch,v.yaw,(v.bank||0)+(thrown?.roll||0)+b.roll);
  // The body tilts on its springs; the wheels stay on the road.
  if(v.kind!=='moto'&&v.kind!=='superbike'&&v.kind!=='bike')for(const w of v.model.wheels){w.userData.rest??=w.position.y;w.position.y=w.userData.rest+Math.max(-.12,Math.min(.12,w.position.z*b.pitch-w.position.x*b.roll));}v.model.wheels.forEach(w=>w.rotation.x+=v.speed*dt/.4);if(v.flat>=0){const w=v.model.wheels[v.flat];w.scale.y=w.scale.z=.72;v.model.group.rotation.z+=(w.position.x>0?-1:1)*.045;}if(v.spec.air){const on=v===car&&!walking()&&v.hp>0;v.rev=clamp((v.rev||0)+(on?dt*.8:-dt*.4),0,1);v.model.group.rotation.set(v.nose||0,v.yaw,v.roll||0);v.model.spin.forEach((p,i)=>{const a=v.rev*dt*(v.kind==='plane'?38:i?34:23);if(v.kind==='plane')p.rotation.z+=a;else if(i)p.rotation.x+=a;else p.rotation.y+=a;});}if(v.model.riders)suit(v.model,v);if(v.model.horse){const n=gallop(v.model,v.speed,dt,clamp((v.steer||0)*1.2,-1,1));if(n&&v===car&&!walking())audio.step(sideOf(v)==='west'?'hoofsand':'hoof',Math.min(1,.4+Math.abs(v.speed)*.06));}if(v.model.lamps){const on=v===car&&!walking(),beat=Math.floor(elapsed*2.6)%2;v.model.lamps[0].material.color.set(on&&beat?'#ff4a3d':'#6b2623');v.model.lamps[1].material.color.set(on&&!beat?'#4a8cff':'#23406e');}}
 if(dt)for(const v of carParks.list)if(v.model.horse)gallop(v.model,0,dt);
 if(walker){{const road=!inside&&!riding&&walker.y<.3&&walker.y>.1&&sideOf(walker)==='city'&&!kerb(walker)?.1:0;walker.sink=(walker.sink||0)+(road-(walker.sink||0))*(1-Math.exp(-dt*16));}avatar.group.position.set(walker.x,walker.y-walker.sink,walker.z);const fall=walker.toss?tossPose(walker.toss,.36):null;avatar.group.rotation.order='YXZ';avatar.group.rotation.set(0,walker.yaw,fall?fall.roll:0);if(fall)avatar.group.position.y+=fall.y;const gone=walker.speed*(walker.back?-1:1),plainly=!fall&&!walker.swim&&!walker.step&&!walker.air,arm=WEAPONS[state.weapon],blow=combo.progress(elapsed),still=plainly&&!walker.reel;{const was=Math.floor(walkPhase/Math.PI);walkPhase+=turnover(gone/1.06)*dt;if(walker.speed&&plainly&&!walker.vy&&Math.floor(walkPhase/Math.PI)!==was)audio.step(underfoot(),Math.min(1,.35+Math.abs(walker.speed)*.085));}
  if(fall||!plainly||walker.reel){straighten(avatar);stand(avatar);if(fall){const f=walker.toss.tumble??=fallPlan({yaw:walker.yaw,vx:walker.knock?.x||0,vz:walker.knock?.z||0});avatar.group.position.y+=tossPose(walker.toss,0).y-fall.y+lay(avatar,f,walker.toss.age,{yaw:walker.yaw,air:walker.toss,rise:down?0:(walker.toss.age-walker.toss.time-1)/.75});avatar.laid=true;}else if(walker.reel)reelPose(avatar,Math.min(1,(walker.reel.until-elapsed)/(walker.reel.until-walker.reel.from)*1.2),elapsed);raised=0;}
  else{carryOn(avatar,{phase:walkPhase,v:gone/1.06,dt,time:elapsed,yaw:walker.yaw,twist:walker.twist||0,hold:riding||inside?null:arm.hold});
   if(guard.up)guardPose(avatar,elapsed,true);else if(elapsed-lastBlow<4&&walker.speed<2.4&&!arm.range)guardPose(avatar,elapsed);
   const armedNow=arm.range&&!riding&&!inside&&blow===null&&!guard.up,load=arm.hold?mag.loading(state.weapon,elapsed):null,up=armedNow&&(aiming||load!==null||elapsed-punchAt<1.2);raised=clamp(raised+(up?1:-1)*dt*(up?9:5),0,1);if(up&&elapsed-punchAt<.1)raised=1;
   if(raised>0&&armedNow){const e=raised*raised*(3-2*raised);if(state.weapon==='sling')raise(avatar,e,()=>avatar.arms.forEach((a,i)=>{a.rotation.set(-1.5,0,0);avatar.elbows[i].rotation.x=0;}));else raise(avatar,e,()=>aimPose(avatar,arm.hold,{kick:Math.max(0,1-(elapsed-punchAt)/(arm.auto?.1:.24)),pitch:look.used?clamp(look.pitch,-.5,.6)*.7:0,load,time:elapsed}));}
   else if(blow!==null){straighten(avatar);blowPose(avatar,combo.move,blow);}else if(elapsed-lootAt<.75&&Math.abs(walker.speed)<1.2)stoop(avatar,(elapsed-lootAt)/.75);}
  const bend=(L,l,R,r)=>{avatar.arms.forEach((a,i)=>a.rotation.x=i?R:L);avatar.elbows.forEach((a,i)=>a.rotation.x=i?r:l);},tuck=(a,b,c,d)=>{avatar.legs.forEach((l,i)=>l.rotation.x=i?c:a);avatar.knees.forEach((l,i)=>l.rotation.x=i?d:b);};
  if(walker.step){const q=walker.step,k=Math.min(1,q.t/q.time);if(q.kind==='climb'){bend(-2.9+k*2,-.2-k*.6,-2.9+k*2,-.2-k*.6);tuck(-k*1.3*(1-k)*3,1.6*k*(1-k)*4,.15,.6*(1-k));}else if(q.kind==='vault'){bend(-1.2,-.1,-2,-.5);tuck(-1.5*Math.sin(k*Math.PI),1.3*Math.sin(k*Math.PI),-1.1*Math.sin(k*Math.PI),1.7*Math.sin(k*Math.PI));avatar.group.rotation.z=.35*Math.sin(k*Math.PI);}else if(q.kind==='dive'){bend(-2.9,0,-2.9,0);avatar.group.rotation.x=k*1.5;}else tuck(-.9*(1-k),1.1*(1-k),-.5*(1-k),.7*(1-k));}
  else if(walker.swim){const t=walker.stroke||0;if(Math.abs(walker.speed)>.3){avatar.group.rotation.x=1.42;avatar.group.position.x-=Math.sin(walker.yaw)*.8;avatar.group.position.z-=Math.cos(walker.yaw)*.8;bend(-Math.PI/2-1.5+((t*2.2)%(Math.PI*2)),-.25,-Math.PI/2-1.5+((t*2.2+Math.PI)%(Math.PI*2)),-.25);tuck(Math.sin(t*7)*.3,.15,-Math.sin(t*7)*.3,.15);}else{bend(-1.2+Math.sin(t*3)*.35,-.5,-1.2-Math.sin(t*3)*.35,-.5);tuck(Math.sin(t*3)*.4,.4,-Math.sin(t*3)*.4,.4);avatar.face.rotation.x=0;}}
  else if(walker.hop||walker.vy>.5||walker.vy<-2.5&&!walker.air){bend(-.9,-.6,-.5,-.9);tuck(-.9,1.1,.25,.7);}
  else if(walker.sit)tuck(-1.2*walker.sit,1.1*walker.sit,-1.2*walker.sit,1.1*walker.sit);else if(walker.reach)bend(-1.35,-.15,-.3,-.4);
  if(walker.air){const o=walker.air.open;avatar.group.rotation.set(o?0:1.25,walker.yaw,o?walker.air.swing:0);avatar.arms.forEach(a=>a.rotation.x=o?-2.9:-2.4);avatar.legs.forEach((l,i)=>l.rotation.x=o?-.35+i*.2:.3-i*.5);chute.position.copy(avatar.group.position);chute.rotation.set(0,walker.yaw,walker.air.swing);}}
 {const d=swingDoor,on=Boolean(d.v);if(on){d.a+=clamp(d.to-d.a,-dt*4.5,dt*5);if(!d.to&&d.a<.02)d.v=null;}doorHinge.visible=doorHole.visible=on&&Boolean(d.v);if(d.v){const v=d.v,s=Math.sin(v.yaw),c=Math.cos(v.yaw),y=(v.abs??groundHeight(v.x,v.z)),lx=d.side*d.hx*.97,lz=d.tall?d.hz*.72:d.hz*.06+.5;doorHinge.position.set(v.x+lx*c+lz*s,y,v.z-lx*s+lz*c);doorHinge.rotation.y=v.yaw-d.side*d.a;doorLeaf.scale.set(.08,d.tall?1.9:.74,1);doorLeaf.position.set(0,d.tall?1.35:.86,-.5);doorHole.position.set(v.x+lx*c+(lz-.5)*s,y+doorLeaf.position.y,v.z-lx*s+(lz-.5)*c);doorHole.rotation.y=v.yaw;doorHole.scale.set(.05,d.tall?1.86:.7,.96);}}
 for(const t of tracers)if(t.visible){t.life-=dt*11;t.material.opacity=Math.max(0,t.life)*.75;t.visible=t.life>0;}if(muzzle.visible){if(outArm.visible){const q=me();muzzle.position.set(q.x+Math.sin(outArm.aim)*((WEAPONS[state.weapon].muzzle||.3)+.45),q.y+1.46,q.z+Math.cos(outArm.aim)*((WEAPONS[state.weapon].muzzle||.3)+.45));}muzzle.life-=dt*18;muzzle.visible=muzzle.life>0;}
 if(dt){fumes.update(dt);smoulder(dt);}
 if(dt){const on=!dark();for(const o of Object.values(outfits))if(o.shades)o.shades.visible=on;}
 const sliding=!walking()&&!car.spec.alive&&isDrifting(car);if(sliding&&dt){smokeTimer-=dt;if(smokeTimer<=0){smokeTimer=.07;for(const s of [-1,1])fumes.puff({x:car.x-Math.sin(car.yaw)*car.hz*.6+Math.cos(car.yaw)*s*car.hx,y:.3+groundHeight(car.x,car.z),z:car.z-Math.cos(car.yaw)*car.hz*.6-Math.sin(car.yaw)*s*car.hx,vx:Math.sin(car.yaw)*car.speed*.12,vz:Math.cos(car.yaw)*car.speed*.12,size:.5,to:2.6,life:1.3,color:'#dfe3e0',alpha:.34,rise:.5});}
  markTimer+=dt*Math.abs(car.speed);if(markTimer>.8){layMarks(Math.min(2.2,markTimer+.25));markTimer=0;}}
 // Tyres throw up water on a wet road.
 if(dt&&!walking()&&!sliding&&sky.wet>.3&&Math.abs(car.speed)>7&&!car.spec.air&&!car.spec.alive&&(car.abs??0)<=groundHeight(car.x,car.z)+.1){sprayTimer-=dt*Math.abs(car.speed)/12;if(sprayTimer<=0){sprayTimer=.12;const s=Math.random()<.5?-1:1;fumes.puff({x:car.x-Math.sin(car.yaw)*car.hz*.8+Math.cos(car.yaw)*s*car.hx*.8,y:.25+groundHeight(car.x,car.z),z:car.z-Math.cos(car.yaw)*car.hz*.8-Math.sin(car.yaw)*s*car.hx*.8,vy:1.1,size:.35,to:1.5,life:.55,color:'#d3e0e3',alpha:.4,rise:-1.6});}}
 for(const f of flames){f.visible=!walking()&&stunts.burning&&!car.spec.alive;if(f.visible){const w=f.side*car.hx*.55;f.position.set(car.x-Math.sin(car.yaw)*car.hz+Math.cos(car.yaw)*w,.5+(car.abs||0),car.z-Math.cos(car.yaw)*car.hz-Math.sin(car.yaw)*w);f.rotation.y=car.yaw;f.scale.set(1,1,.7+Math.random()*.7);}}}
/** Upright phones show a narrow slice of the street, so the camera steps back and up. */
const roomy=()=>Math.max(0,Math.min(1,(1-camera.aspect)*1.7));
let runView=0;const fovRun=dt=>{runView+=((Math.abs(walker?.speed||0)>4?1:0)-runView)*(1-Math.exp(-dt*3));return runView;};
function updateCamera(dt,snap=false){const tall=roomy(),p=focus(),w=walking();
 if(snap||lookWalking!==w){look.reset(p.yaw);lookWalking=w;}else if(!frozen()&&!w)look.settle(dt,car.speed);
 // Mouse turns are shown at once; only the car's own movement is smoothed.
 const turned=look.take();if(turned&&!snap){swing(camera.position,p,turned);swing(camTarget,p,turned);}
 const free=look.used&&(w||look.turned),view=w?look.used?look.heading:p.yaw:p.yaw-(car.slip||0)*.6+look.yaw,sx=Math.sin(view),cz=Math.cos(view),y=w?p.y:car.abs??groundHeight(car.x,car.z),big=w?0:Math.max(0,car.hz-2.15);
 if(inside){const r=rooms.room,ax=r.w/2-.35,out=r.d/2+2.4;const fy=p.y||0;desiredCam.set(p.x-sx*4.1,fy+3.35+tall*.7,p.z-cz*4.1);desiredTarget.set(p.x+sx*1.6,fy+.86,p.z+cz*1.6);desiredTarget.y+=tiltCamera(desiredCam,{x:p.x,y:fy+1.1,z:p.z},Math.max(-.3,look.pitch));
  // Stay between the walls; only the low front wall can be looked over. Where there is no room behind, rise instead.
  const cx=clamp(desiredCam.x,ROOM.x-ax,ROOM.x+ax),cz2=clamp(desiredCam.z,ROOM.z-(r.villa?r.d/2-.35:out),ROOM.z+r.d/2-.35),lost=Math.hypot(cx-desiredCam.x,cz2-desiredCam.z);desiredCam.set(cx,Math.min(desiredCam.y+lost*.42,fy+6),cz2);if(r.loft&&fy<r.loft.y-.8&&(cz2-ROOM.z>r.loft.z-.4||p.z-ROOM.z>r.loft.z))desiredCam.y=Math.min(desiredCam.y,fy>.3?fy+1.9:2.45);camera.fov=62;camera.updateProjectionMatrix();const a=snap?1:1-Math.exp(-dt*7);camera.position.lerp(desiredCam,a);camTarget.lerp(desiredTarget,a);camera.lookAt(camTarget);return;}
 if(riding){const r=RIDES[riding.id],at=r.at(city.time),d=r.decks[riding.deck],low=riding.deck===0,back=low?riding.id==='launch'?4.4:3.4:6.2+tall*1.5;desiredCam.set(p.x-sx*back,y+(low?1.95:2.9),p.z-cz*back);desiredTarget.set(p.x+sx*1.6,y+1.35,p.z+cz*1.6);desiredTarget.y+=tiltCamera(desiredCam,{x:p.x,y:y+1.3,z:p.z},look.pitch);
  if(low){const l=toLocal(at,desiredCam.x,desiredCam.z);l.x=clamp(l.x,-d.x-.08,d.x+.08);l.z=clamp(l.z,d.z0-.4,d.z1+.4);const c=toWorld(at,l.x,l.z);desiredCam.set(c.x,clamp(desiredCam.y,y+.5,y+2.25),c.z);}else desiredCam.y=Math.max(desiredCam.y,y+.5);
  camera.fov=low?70:62;camera.updateProjectionMatrix();const a=snap?1:1-Math.exp(-dt*9);camera.position.lerp(desiredCam,a);camTarget.lerp(desiredTarget,a);camera.lookAt(camTarget);for(const v of vehicles)v.model.group.visible=true;return;}
 if(w&&walker.air){desiredCam.set(p.x-sx*(11+tall*4),y+(walker.air.open?5.2:4.5),p.z-cz*(11+tall*4));desiredTarget.set(p.x+sx*3,y+(walker.air.open?1.6:0),p.z+cz*3);}
 else if(w){const want=gun()&&look.used&&!photo&&camMode!==1&&!walker.swim?aiming?1:.55:0;shoulder=snap?want:shoulder+(want-shoulder)*(1-Math.exp(-dt*9));const g=shoulder,mix=(a,b)=>a+(b-a)*g,back=mix((camMode===1?7:camMode===2?3.4:5.3)+tall*1.6,2.7+tall),out=g*.62,far=mix(1.7,8),ox=-cz*out,oz=sx*out;
  desiredCam.set(p.x-sx*back+ox,y+mix((camMode===1?12:3.1)+tall*.5,1.95),p.z-cz*back+oz);desiredTarget.set(p.x+sx*far+ox,y+mix(1.3-tall*.5,1.42)-(look.used?g*Math.tan(clamp(look.pitch,-.6,.7))*3.6:0),p.z+cz*far+oz);}
 else if(camMode===0){surge+=(clamp(Math.abs(car.speed)*.052+(car.body?.pull||0)*.07,-.8,2.6)-surge)*(1-Math.exp(-dt*3));const back=10+big*2.4+tall*4.5+surge;desiredCam.set(car.x-sx*back,y+5.5+big*1.3+tall*1.6-surge*.22,car.z-cz*back);desiredTarget.set(car.x+sx*4,y+1.1-tall*1.1+big*.5+(car.toss?tossPose(car.toss).y*.5:0),car.z+cz*4);}
 else if(camMode===1){desiredCam.set(car.x-sx*11,y+19+big*2,car.z-cz*11);desiredTarget.set(car.x,y,car.z);}
 else{const f=.8+big*2,a=car.yaw;desiredCam.set(car.x+Math.sin(a)*f,y+1.45+big*.4,car.z+Math.cos(a)*f);desiredTarget.set(car.x+sx*20,y+1.4-Math.tan(car.pitch||0)*20*Math.cos(look.yaw)-Math.tan(clamp(look.pitch,-.8,.8))*20,car.z+cz*20);}
 if(free&&(w||camMode!==2)){const pivot={x:p.x,y:y+1.2,z:p.z};desiredTarget.y+=tiltCamera(desiredCam,pivot,look.pitch);
  const f=desiredCam.y-y>16?1:clearView(desiredCam,pivot,obstacles.filter(o=>!SEE_PAST.has(o.kind)&&topOf(o)>y+1&&Math.abs(o.x-p.x)<o.hx+26&&Math.abs(o.z-p.z)<o.hz+26));if(f<1){desiredCam.x=p.x+(desiredCam.x-p.x)*f;desiredCam.z=p.z+(desiredCam.z-p.z)*f;desiredCam.y=pivot.y+(desiredCam.y-pivot.y)*Math.max(f,.5);}
  // Pass over other vehicles, never through them.
  for(const [list,at]of [[city.actors,a=>a.pose],[vehicles,v=>v],[police.units,u=>u],[carParks.list,v=>v]])for(const o of list){if(o===car&&!w||o.kind==='person'||o.kind==='bike')continue;const q=at(o),long=o.kind==='bus'?5.2:3;if(Math.hypot(q.x-desiredCam.x,q.z-desiredCam.z)<long)desiredCam.y=Math.max(desiredCam.y,y+(o.kind==='bus'?4.3:2.9));}}
 else if(w||camMode!==2){for(const o of obstacles){if(SEE_PAST.has(o.kind)||topOf(o)<y+1.5)continue;if(Math.abs(desiredCam.x-o.x)<o.hx+.7&&Math.abs(desiredCam.z-o.z)<o.hz+.7){desiredCam.x=p.x-sx*(2.4+big*1.6);desiredCam.z=p.z-cz*(2.4+big*1.6);desiredCam.y=y+4.4+big;break;}}}
 if(camMode===1&&Math.abs(p.x-METRO_X)<9&&hasLine(roadIndex(p.x),blockIndex(p.z))&&y<4)desiredCam.y=Math.min(desiredCam.y,7.6);
 desiredCam.y=Math.max(desiredCam.y,groundHeight(desiredCam.x,desiredCam.z)+(free&&camMode!==2?.7:w?1.4:camMode===2?.8:2));
 fovKick+=((!w&&stunts.burning?9:0)-fovKick)*(1-Math.exp(-dt*5));camera.fov=w?60+clamp((Math.abs(walker.speed||0)-4)*1.7,0,7.5)*fovRun(dt)-shoulder*(aiming?6:0):57+Math.abs(car.speed)*.22+fovKick;camera.updateProjectionMatrix();const a=snap?1:1-Math.exp(-dt*8);camera.position.lerp(desiredCam,a);camTarget.lerp(desiredTarget,a);camera.lookAt(camTarget);liven(dt,w);for(const v of vehicles)v.model.group.visible=v!==car||w||camMode!==2;
}
// A round map with the player in the middle. It turns with the player, so ahead is always up; the whole-city view stands still.
const MAP=120,RIM=106,mapCtx=$('map').getContext('2d');$('map').width=$('map').height=MAP*4;let mapYaw=null;
/** Destinations chosen on the big map lead the way before the mission does. */
function setWaypoint(p){waypoint=p?{x:p.x,z:p.z,name:p.name}:null;wayAt=-9;$('bigmap-clear').classList.toggle('hidden',!waypoint);if(p){audio.tone(760,.12,.12,'triangle');$('bigmap-hint').textContent=(p.name?p.name+' · ':'')+bn(Math.round(routeMetres(findWay(where()))/10)*10)+' মিটার পথ। খেলায় ফিরে হলুদ দাগ ধরে চলো।';}else $('bigmap-hint').textContent=MAP_HINT;}
let way=[],wayAt=-9;const MAP_HINT=$('bigmap-hint').textContent,routeMetres=w=>w.reduce((d,p,k)=>k?d+Math.hypot(p.x-w[k-1].x,p.z-w[k-1].z):0,0);
const goalsNow=()=>waypoint?[waypoint]:missions.step?.type==='race'?missions.step.points.slice(missions.point):missions.target?[missions.target]:[];
function findWay(p){const goals=goalsNow();if(!goals.length)return [];const end=goals.at(-1);return [p,...routeWorld(p,goals),{x:end.x,z:end.z}];}
const pins=()=>[...PLACES.map(p=>({x:p.x,z:p.z,name:p.name,color:p.color,short:p.short})),...landmarks.map(p=>({x:p.x,z:p.z,name:p.name,color:p.visited?'#cfd8c6':'#f4cd7c',site:p.site,done:p.visited&&!p.site})),...STATIONS.map(q=>({x:q.x,z:q.z,name:'মেট্রো '+q.name,color:'#6fe0d6'})),...LAND.slots.filter(q=>q.kind).map(q=>({x:q.x,z:q.z,name:VEHICLES[q.kind].name,color:'#e8776f',site:true})),{x:LAND.haat.x,z:LAND.haat.z,name:LAND.haat.name,color:'#f2b632',site:true}];
const AREAS=[['নদীর ওপারের গ্রাম',BANK-300,-170],['সবুজ পাহাড়',BANK-280,470],['নীল সাগর সৈকত',BANK-280,-500],['বিমানবন্দর',WORLD_MAX+130,20],['বুড়ি নদী',WORLD_MIN-42,300],['বঙ্গ সাগর',BANK-260,-760]];
const bigMap=new BigMap($('bigmap-canvas'),{pick:p=>{setWaypoint(p);showMap();},names:AREAS});
function showMap(){const p=where();bigMap.draw({me:p,car:walking()?car:null,waypoint,target:missions.target,way:findWay(p),pins:pins(),police:police.units});}
function openMap(){if(frozen())return;menu='map';clearKeys();audio.hold(true);$('bigmap').classList.remove('hidden');$('bigmap-clear').classList.toggle('hidden',!waypoint);$('bigmap-hint').textContent=MAP_HINT;bigMap.open(where());showMap();$('bigmap-close').focus({preventScroll:true});}
$('map-toggle').onclick=openMap;$('bigmap-close').onclick=()=>closePanel();$('bigmap-clear').onclick=()=>{setWaypoint(null);bigMap.stale=true;};$('bigmap-in').onclick=()=>bigMap.zoom(1.5);$('bigmap-out').onclick=()=>bigMap.zoom(1/1.5);$('bigmap-me').onclick=()=>bigMap.centre(where());
function drawMap(dt=0){const ctx=mapCtx,p=where(),scale=1/(1+Math.min(1.6,Math.max(0,airShown-10)/45)),centerX=p.x,centerZ=p.z;
 const swing=mapYaw===null?0:Math.atan2(Math.sin(p.yaw-mapYaw),Math.cos(p.yaw-mapYaw));mapYaw=mapYaw===null?p.yaw:mapYaw+swing*(dt?1-Math.exp(-dt*12):1);
 const turn=mapYaw,sin=Math.sin(turn),cos=Math.cos(turn);
 // Offsets from the middle: left on the map is left on screen.
 const at=(x,z)=>{const dx=-(x-centerX)*scale,dz=-(z-centerZ)*scale;return [dx*cos-dz*sin,dx*sin+dz*cos];};
 ctx.setTransform(2,0,0,2,MAP*2,MAP*2);ctx.clearRect(-MAP,-MAP,MAP*2,MAP*2);ctx.save();ctx.beginPath();ctx.arc(0,0,MAP,0,Math.PI*2);ctx.clip();ctx.fillStyle='#203b3e';ctx.fillRect(-MAP,-MAP,MAP*2,MAP*2);
 const line=(x1,z1,x2,z2)=>{ctx.beginPath();ctx.moveTo(...at(x1,z1));ctx.lineTo(...at(x2,z2));ctx.stroke();},reach=MAP/scale+ROAD_WIDTH;
 const area=(x0,x1,z0,z1,c)=>{ctx.fillStyle=c;ctx.beginPath();for(const q of [[x0,z0],[x1,z0],[x1,z1],[x0,z1]])ctx.lineTo(...at(...q));ctx.fill();},path=(list,width,c)=>{ctx.strokeStyle=c;ctx.lineWidth=Math.max(1,width*scale);ctx.beginPath();for(let k=0;k<list.length;k++)ctx.lineTo(...at(list[k].x,list[k].z));ctx.stroke();};
 if(p.x<WORLD_MIN+320){area(WEST.x0-900,WORLD_MIN,WORLD_MIN-900,WEST.z1+900,'#3f8596');area(WEST.x0,BANK,WEST.z0,200,'#6f8f4e');area(WEST.x0-300,BANK-8,SHORE,BEACH.z1,'#e3cf9a');area(PIER.x0,PIER.x1,PIER.z-5,PIER.z+5,'#a67c50');area(WEST.x0,BANK,200,WEST.z1,'#4f7442');for(const r of [...OUTROADS.slice(0,4),...OUTROADS.slice(6)])path(r.line,r.width+3,r.kind==='dirt'?'#c2a270':'#8a948d');for(const z of JETTIES)area(WORLD_MIN-40,WORLD_MIN,z-6,z+6,'#b3925f');}
 if(p.x>WORLD_MAX-320){area(AIR.x0,AIR.x1,AIR.z0,AIR.z1,'#71885a');area(RUNWAY.x-22,RUNWAY.x+22,RUNWAY.z0,RUNWAY.z1,'#3b4242');for(const r of OUTROADS.slice(4,6))path(r.line,r.width,'#8a948d');}
 ctx.strokeStyle='#66736b';ctx.lineWidth=Math.max(1,ROAD_WIDTH*scale);for(const v of ROAD_CENTERS){if(Math.abs(v-centerX)<reach)line(v,WORLD_MIN,v,WORLD_MAX);if(Math.abs(v-centerZ)<reach)line(WORLD_MIN,v,WORLD_MAX,v);}
 for(const b of city.chunks.values()){const x=ROAD_CENTERS[b.i]+12,z=ROAD_CENTERS[b.j]+12,w=GAPS[b.i]-24,d=GAPS[b.j]-24;ctx.fillStyle=b.type==='pond'?'#488d9a':b.type==='special'?'#8f7fc0':b.type==='buildings'?ZONES[b.zone].map:'#60835c';ctx.beginPath();for(const [dx,dz]of [[0,0],[w,0],[w,d],[0,d]])ctx.lineTo(...at(x+dx,z+dz));ctx.fill();}
 for(const l of city.alleys){ctx.strokeStyle='#a9aa9a';ctx.lineWidth=4;l.axis==='z'?line(l.x,l.z-l.half,l.x,l.z+l.half):line(l.x-l.half,l.z,l.x+l.half,l.z);}
 if(Math.abs(RAIL_X-p.x)<320){ctx.strokeStyle='#1b2222';ctx.lineWidth=4;line(RAIL_X,WORLD_MIN,RAIL_X,WORLD_MAX);ctx.strokeStyle='#d8d2bd';ctx.lineWidth=2;ctx.setLineDash([5,5]);line(RAIL_X,WORLD_MIN,RAIL_X,WORLD_MAX);ctx.setLineDash([]);}
 ctx.strokeStyle='#6fd0c8';ctx.lineWidth=3;ctx.setLineDash([6,4]);line(METRO_X,STATIONS[0].z,METRO_X,STATIONS.at(-1).z);ctx.setLineDash([]);
 const goals=goalsNow();if(goals.length){if(elapsed-wayAt>.25||way.length<2){wayAt=elapsed;way=findWay(p);}ctx.lineJoin=ctx.lineCap='round';for(const [width,c]of [[9,'#14292f'],[5.5,'#ffd21f']]){ctx.strokeStyle=c;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(...at(p.x,p.z));for(const q of way.slice(1))ctx.lineTo(...at(q.x,q.z));ctx.stroke();}ctx.lineJoin='miter';ctx.lineCap='butt';}else way=[];
 const disc=(x,y,r,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();},dot=(x,z,r,c)=>disc(...at(x,z),r,c);
 const letter=(text,x,y,c)=>{ctx.fillStyle=c;ctx.font='bold 11px "Nirmala UI","Noto Sans Bengali",sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,x,y+1);};
 // Anything beyond the rim waits on the rim, in its own direction.
 const pinned=(x,z,r,c)=>{let [dx,dy]=at(x,z);const k=Math.hypot(dx,dy)/RIM;if(k>1){dx/=k;dy/=k;}disc(dx,dy,r,c);};
 for(const a of city.actors)dot(a.pose.x,a.pose.z,a.kind==='person'?1.4:2.2,a.fight?'#ff6a4d':a.kind==='person'?'#d7d5b6':'#a6c1af');
 for(const q of landmarks)if(!q.visited)dot(q.x,q.z,4,'#f4cd7c');
 for(const q of PLACES){{const [x,y]=at(q.x,q.z);if(Math.hypot(x,y)<MAP+8){disc(x,y,8.5,q.color);letter(q.short,x,y,'#14292f');}}}
 for(const u of police.units){dot(u.x,u.z,5,Math.floor(elapsed*3)%2?'#4b8dff':'#ff5146');if(u.foot)dot(u.foot.x,u.foot.z,3,'#4b8dff');}
 for(const u of police.blocks)dot(u.x,u.z,4,'#ff5146');for(const r of rivals.list)pinned(r.x,r.z,4.5,'#d58cff');for(const k of keepsakes)if(!state.found.includes(k.i)&&Math.hypot(k.x-p.x,k.z-p.z)<75)dot(k.x,k.z,4,KEEPSAKES[k.kind].color);
 if(walker)pinned(car.x,car.z,5,'#f3836b');const t=missions.target;if(t)pinned(t.x,t.z,8,waypoint?'#ff8a4d':'#ffd35c');if(waypoint)pinned(waypoint.x,waypoint.z,7,'#ffd21f');for(const a of folk.list)if(a.m.group.visible)dot(a.x,a.z,a.is==='person'?1.4:2.2,'#e7dfc0');
 const nx=sin*RIM,ny=-cos*RIM;disc(nx,ny,8,'#14292f');letter('উ',nx,ny,'#ffe5aa');
 ctx.translate(...at(p.x,p.z));ctx.rotate(turn-p.yaw);ctx.beginPath();ctx.moveTo(0,-9);ctx.lineTo(6,6);ctx.lineTo(0,3);ctx.lineTo(-6,6);ctx.closePath();ctx.fillStyle='#fff6dd';ctx.fill();ctx.strokeStyle='#14292f';ctx.lineWidth=1.5;ctx.stroke();ctx.restore();
}
const driverLines=['ওই গাধা! রাস্তা দেখে চালা!','ধুর শালা! গাড়িটা তো লাগিয়ে দিলি!','চোখে দেখিস না নাকি? আস্তে চালা!','ড্রাইভিং শিখে রাস্তায় নাম, ভাই!'];
/** On foot you catch bits of what people nearby are saying. */
let overheardAt=6;
function eavesdrop(p){const hi=folk.village.hails?.[0];if(hi&&state.speech&&!speech){talk(hi.actor,hi.name,[hi.line]);folk.village.hails.length=0;return;}if(!state.speech||!walking()||elapsed<overheardAt||speech||dialogQueue.length)return;overheardAt=elapsed+1;const o=crowd.overheard(p);if(!o)return;overheardAt=elapsed+11+Math.random()*9;talk(o.actor,o.name,[o.line]);}
function talk(actor,name,lines){speech={actor,until:elapsed+4.5};if(actor?.phase!==undefined)actor.speaking=(city.actors.includes(actor)?city.time:actor.wild?folk.of(actor).time:0)+2.2;$('speech-text').textContent=lines[Math.floor(Math.random()*lines.length)];$('speaker').textContent=name;}
function react(event){if(!state.speech)return;talk(event.actor,event.kind==='person'?'পথচারী':event.kind==='bike'?'সাইকেল আরোহী':event.kind==='moto'?'বাইকার':'অন্য চালক',event.kind==='person'?['এই! মানুষ হাঁটছে, দেখিস না?']:event.broken?['আরে ধুর! আমার সাইকেলটা ভেঙে দিলি!']:event.kind==='bike'?['ওই! সাইকেলে ধাক্কা দিলি কেন?']:event.kind==='moto'?['আমার নতুন বাইক! কিস্তি এখনো বাকি!','হেলমেট না থাকলে আজ শেষ ছিলাম!']:event.kind==='ambulance'?['ভাই, রোগী আছে! রাস্তা ছাড়েন!']:event.kind==='leguna'?['লেগুনায় মানুষ ঝুলছে, দেখিস না?']:driverLines);}
function drawSpeech(){if(!speech||elapsed>speech.until){speech=null;$('speech').classList.add('hidden');return;}const p=speech.actor.pose;projected.set(p.x,2.8,p.z).project(camera);const visible=projected.z>-1&&projected.z<1&&Math.abs(projected.x)<.92&&Math.abs(projected.y)<.75;$('speech').classList.toggle('hidden',!visible);if(!visible)return;const half=Math.min(155,innerWidth*.41);$('speech').style.left=Math.max(half+8,Math.min(innerWidth-half-8,(projected.x+1)*innerWidth/2))+'px';$('speech').style.top=((1-projected.y)*innerHeight/2)+'px';}

// --- Simulation ---------------------------------------------------------------
/** On a phone the run button alone is enough: it also goes forward. */
const keyControls=()=>({up:keys.has('ArrowUp')||compact&&walking()&&!walker.air&&!walker.swim&&keys.has('ShiftLeft')&&!keys.has('ArrowDown'),down:keys.has('ArrowDown'),left:keys.has('ArrowLeft'),right:keys.has('ArrowRight'),brake:keys.has('Space'),run:keys.has('ShiftLeft')||keys.has('ShiftRight'),boost:keys.has('ShiftLeft')||keys.has('ShiftRight')||keys.has('KeyN')});
const controls=()=>mergeControls(keyControls(),padDrive);
/** Pad buttons drive the game, or move through whichever menu is open. */
function readPad(){
 const {drive,actions}=pad.read(navigator.getGamepads?.(),walking());padDrive=drive;if(padHorn&&!drive?.horn){padHorn=false;hornHeld=false;}
 for(const a of actions){
  const open=paused?$('pause-screen'):menu==='map'?$('bigmap'):menu?$('panel'):null;
  if(photo){if(a==='ok'||a==='action')takePhoto();else if(a==='back'||a==='pause')closePhoto();continue;}
  if(a==='pause'){if(menu)closePanel();else pause(!paused);}
  else if(open){const buttons=[...open.querySelectorAll('button:not(:disabled)')].filter(b=>b.offsetParent),k=buttons.indexOf(document.activeElement);
   if(a==='down'||a==='up'){const b=buttons[(k+(a==='down'?1:-1)+buttons.length)%buttons.length];b?.focus();b?.scrollIntoView({block:'nearest'});}
   else if(a==='ok')(k<0?buttons[0]:buttons[k])?.click();else if(a==='back'||a==='phone')menu?closePanel():pause(false);}
  else if(!down){if(a==='action'){padHorn=!walking();action();trigger=false;}else if(a==='kick'){if(armedCar())driveBy();else fight('kick');}else({interact:()=>interact(),up:()=>openPanel('vehicles'),camera:()=>$('camera').click(),phone:()=>openPanel('phone'),road:toRoad,map:openMap,garage:()=>{if(['garage','metro','pump'].includes(placeHere()?.id))usePlace();}})[a]?.();}
 }
}
let lastTime=performance.now(),hudTime=0,saveTime=0,lastSeen=false,siren=Infinity;
function hurt(amount){if(amount<=0)return;state.health=Math.max(0,state.health-amount);hurtAt=elapsed;}
function drive(dt){
 if(car.spec.air){driveAir(dt);return;}
 const held=rivals.count>0||trialWait>0,loose=Boolean(car.toss&&!car.toss.landed)||(car.abs??0)>groundHeight(car.x,car.z)+.12,c=held?{brake:true}:loose?{}:controls(),deep=sky.wet>.35&&floodAt(car.x,car.z),dead=car.hp<=0,boost=stunts.burn(dt,!held&&!dead&&c.up&&car.speed>1&&(c.boost),car.spec.tank,elapsed<spicyUntil),slow=(deep?1-sky.wet*.55:1)*(car.hp<20?.75:1)*(car.flat>=0?.72:1),base=dead?{...car.spec,max:0,reverse:0}:slow<1?{...car.spec,max:car.spec.max*slow,accel:car.spec.accel*slow}:car.spec,spec=(q=>car.ready<1?{...q,accel:q.accel*car.ready}:q)(wetSpec(boost?boosted(base):base,sky.wet));car.ready=gather(car.ready??0,c.up||c.down,car.spec,dt);
 if(!slickTold&&sky.wet>.45&&car.speed>9){slickTold=true;toast('রাস্তা ভেজা! ব্রেক দেরিতে ধরবে, মোড়ে গাড়ি পিছলাবে।');}
 if(deep&&!flooded)toast('রাস্তায় পানি জমেছে! গাড়ি আস্তে চলবে।');flooded=deep;
 ploughThrough();const {x,z,yaw,speed,steer,slip}=car,result=advanceCar({x,z,yaw,speed,steer,slip},c,dt,obstacles.concat(city.dynamic,street.obstacles(car,car.speed),folk.obstacles(),vehicles.filter(v=>v!==car&&(v.abs??0)<groundHeight(v.x,v.z)+3).map(vehicleBounds),police.obstacles(),rivals.obstacles()),spec);Object.assign(car,result.car);if(car.flat>=0&&Math.abs(car.speed)>3)car.yaw+=(car.flat%2?1:-1)*car.speed*.0045*dt*(1.4+Math.sin(elapsed*9));followGround(dt,groundHeight(x,z));
 for(const k of result.contacts){const o=k.obstacle,actor=o.actor;let force=k.speed;
  if(actor?.rival){rivals.shove(actor.rival,k.normal,Math.min(9,k.impulse/300));force*=.45;}
  else if(actor?.police){police.shove(actor,k.normal,Math.min(14,k.impulse/1300));if(k.speed>5&&cooldown<=0)crime('police');force*=.6;}
  else if(actor){const event=actor.wild?folk.impact(k):city.impact(k);if(!event)continue;if(canLose(event.kind)&&k.speed>7)for(let n=0;n<3;n++)debris.throw(o.x-k.normal.x,.9,o.z-k.normal.z,n?[.2,.05,.25]:[1.5,.18,.14],n?'#a9c3c9':actor.paint||'#8b9390',{x:-k.normal.x*4,z:-k.normal.z*4});if(actor.wild&&state.speech&&cooldown<=0){talk(actor,actor.name,[folk.react(actor)]);cooldown=Math.max(cooldown,.01);}force=event.kind==='person'||event.kind==='bike'?force*.05:k.impulse/car.spec.mass*.9;if(event.fallen)bleed(actor,o,k.speed,{x:-k.normal.x,z:-k.normal.z});if(event.kind==='person'&&event.fallen){crime('person');city.panic(car.x,car.z,24);crowd.scare(car,14);}else if((event.kind==='bike'||event.kind==='moto')&&event.fallen){crime('bike');city.panic(car.x,car.z,18);}else if(k.speed>4&&cooldown<=0)crime('bump');if(cooldown<=0&&!actor.wild){react(event);if(!wanted.stars&&canLose(event.kind)&&event.kind!=='ambulance'&&k.speed>2.5&&k.speed<10&&!event.flipped&&Math.random()<.65)complaint={actor,at:elapsed+1.3};}}
  if(force>1.5&&car.body){shake(car.body,force);quake(force);}if(force>1.5&&cooldown<=0){audio.crash(force);cooldown=.7;}if(force>3.5){const lost=stunts.crash();if(lost>40)flash('কম্বো গেল! '+money(lost),true);}if(force>2.4&&k.obstacle.kind!=='person')bash(car,k.normal,k.point,force);wear(car,k.normal,k.obstacle.kind==='person'?0:force);const d=crashDamage(force,car.spec);car.hp=Math.max(0,car.hp-d.vehicle);hurt(d.player);if(car.owned)car.owned.hp=car.hp;if(car.hp<=0&&!dead)toast('গাড়ি নষ্ট হয়ে গেছে! নেমে পড়ো।');
  if(!actor&&!o.kind&&k.speed>6&&k.point){const n=k.normal,h=(car.abs||0)+.95;street.crack(k.point.x+n.x*.14,h,k.point.z+n.z*.14,n,1+Math.min(1.8,k.speed*.09));street.spill(k.point.x+n.x*.3,h,k.point.z+n.z*.3,Array.from({length:7},()=>({s:[.1+Math.random()*.16,.08,.1+Math.random()*.12],c:Math.random()<.5?'#b8a68c':'#a8593a'})),{x:n.x*4,z:n.z*4});if(k.speed>9)street.shatter(k.point.x+n.x*.4,1.6,k.point.z+n.z*.4,12,{x:n.x*3,z:n.z*3});}
  if(actor)pushed(k);
  const jolt=actor?k.impulse/car.spec.mass:k.speed;if(jolt>10.5&&!(car.toss&&!car.toss.landed)){const way=(k.normal.x*Math.cos(car.yaw)-k.normal.z*Math.sin(car.yaw))>0?-1:1,over=jolt>15.5;car.toss=toss(Math.min(5.4,1.2+(jolt-9.5)*.34),over?way*(car.hp<=0?Math.PI:Math.PI*2):0,over?.25:-.45);if(!actor)car.speed=-Math.min(5,jolt*.22);if(over)flash('উল্টে গেল!',true);}}
 // Style: slides and squeezing past traffic build a chain that pays out when it ends.
 const sliding=isDrifting(car);if(sliding)track('drift',dt);
 if(!held)for(const o of city.dynamic){if(o.kind==='person'||o.actor?.crash)continue;if((missed.get(o.actor)??-9)>elapsed-5||!nearMiss(car,o))continue;missed.set(o.actor,elapsed);if(result.contacts.length||cooldown>0)continue;stunts.miss();audio.tone(1500,.09,.08,'sine');track('miss');}
 for(const e of stunts.update(dt,sliding,car.speed))if(e.type==='bank'){pay(e.amount);flash('+'+money(e.amount)+(e.mult>1?'  ×'+bn(e.mult):''));if(e.amount>=300)track('combo');}
 // Red lights: a sergeant sometimes notices.
 const j=junctionAt(car.x,car.z);if(j&&!lastJunction&&Math.abs(car.speed)>4&&!wanted.stars&&!missions.mission&&elapsed>offence){const axis=Math.abs(Math.cos(car.yaw))>.7?'z':'x';if(signalState(axis,j.ix,j.iz,city.time)==='red'&&Math.random()<.3&&state.money>=100){offence=elapsed+25;pay(-100);toast('লাল বাতি ভেঙেছ! ট্রাফিক সার্জেন্ট ৳১০০ জরিমানা করল।');}}lastJunction=j;
 if(c.up&&Math.abs(car.speed)>8&&Math.abs(car.x-ROAD_CENTERS[roadIndex(car.x)])>11&&Math.abs(car.z-ROAD_CENTERS[roadIndex(car.z)])>11)city.panic(car.x,car.z,11,3);
}
/** Hills, crests and landings for the vehicle being driven. */
function followGround(dt,before){
 if(car.spin){car.yaw+=car.spin*dt;car.spin*=Math.exp(-2.8*dt);if(Math.abs(car.spin)<.04)car.spin=0;}
 const g=groundHeight(car.x,car.z);if(car.abs===undefined||Math.abs(car.abs-g)>14||!dt){car.abs=g;car.vy=0;car.climb=0;}
 if(car.abs>g+.04){car.vy=(car.vy||0)-PULL*dt;car.abs+=car.vy*dt;car.airtime=(car.airtime||0)+dt;if(car.abs<=g){if(car.vy<-5)audio.crash(Math.min(6,-car.vy*.4));if(car.airtime>.75&&car.hp>0){const cash=Math.round(car.airtime*60)*2;pay(cash);flash('লাফ! +'+money(cash));}car.abs=g;car.vy=0;car.climb=0;car.airtime=0;}}
 else{const climb=dt?(g-before)/dt:0;if((car.climb||0)-climb>2.6&&car.climb>1&&Math.abs(car.speed)>12){car.vy=car.climb;car.abs=before+car.climb*dt;}else car.abs=g;car.climb=climb;car.airtime=0;if(Math.abs(car.speed)>.6&&sideOf(car)==='west')car.speed-=gradeAt(car.x,car.z,car.yaw)*PULL*.42*dt;}
 if(car.toss){if(stepToss(car.toss,dt)){audio.crash(4);sparkle(car);}if(car.toss.age>car.toss.time+.7&&(car.hp>0||!car.toss.turn))car.toss=null;}
 if(car.knock){const x=car.x+car.knock.x*dt,z=car.z+car.knock.z*dt;if(!pointBlocked(x,z,obstacles,1)){car.x=x;car.z=z;}const k=Math.exp(-2.2*dt);car.knock.x*=k;car.knock.z*=k;if(Math.hypot(car.knock.x,car.knock.z)<.4)car.knock=null;}
}
/** What a hit does to the car besides slowing it: sideways shove and turn, by weight and by where it landed. */
function pushed(k){
 const dv=k.impulse/car.spec.mass;if(dv<.6)return;const side=k.normal.x*Math.cos(car.yaw)-k.normal.z*Math.sin(car.yaw),shove=side*dv;if(Math.abs(shove)>.7){car.knock??={x:0,z:0};car.knock.x+=Math.cos(car.yaw)*shove;car.knock.z-=Math.sin(car.yaw)*shove;}
 // spinFrom takes the push along -normal; here the car is pushed along +normal.
 if(k.point)car.spin=clamp((car.spin||0)+spinFrom(k.point.x-car.x,k.point.z-car.z,{x:-k.normal.x,z:-k.normal.z},k.impulse,car.spec.mass,car.hx,car.hz)*.7,-3.4,3.4);
}
const kerb=p=>sideOf(p)==='city'&&Math.abs(p.x-ROAD_CENTERS[roadIndex(p.x)])>11&&Math.abs(p.z-ROAD_CENTERS[roadIndex(p.z)])>11?.15:0;
const bleed=(who,p,speed,push)=>{if(state.settings.blood&&!who?.child)blood.spill(p.x,p.z,speed,push,kerb(p));};
/** Crashes that traffic causes by itself, and traffic running into the player on foot. */
let struckAt=-9;
function cityCrash(e){
 if(e.type==='struck'){if(!walking()||walker.toss||riding||inside||elapsed-struckAt<1.4)return;struckAt=elapsed;const heavy=['bus','ambulance','leguna'].includes(e.kind);audio.crash(Math.min(9,2+e.speed));if(e.speed>2.6)floor({x:walker.x-e.normal.x,z:walker.z-e.normal.z},e.speed*(heavy?1.15:.95));hurt(Math.max(2,(e.speed-2)*(heavy?5.2:3.6)));bleed(null,walker,e.speed,e.normal);if(state.speech)talk(e.actor,'চালক',[e.kind==='bus'?'আরে ভাই! বাস কি সাথে সাথে থামে?':'দেখে রাস্তা পার হন ভাই!']);return;}
 const d=Math.hypot(e.x-focus().x,e.z-focus().z);if(d<70)audio.crash(Math.min(9,e.force)*(1-d/80));if(e.fallen&&e.actor)bleed(e.actor,e,e.force,{x:-e.normal.x,z:-e.normal.z});
 if(e.force>4&&d<60){for(let n=0;n<Math.min(5,1+e.force/3);n++)debris.throw(e.x,.8,e.z,n?[.18,.05,.22]:[1.3,.16,.14],n%2?'#a9c3c9':e.paint||'#8b9390',{x:(Math.random()-.5)*4,z:(Math.random()-.5)*4});puffAt(e.x,.7,e.z,'#c9bfa6',2);}
}
/** A burst of dust where something heavy comes down. */
function sparkle(p){puffAt(p.x,.35+(p.abs??groundHeight(p.x,p.z)),p.z,'#cdbfa2',6,1.1);fumes.sparks(p.x,.3+(p.abs??groundHeight(p.x,p.z)),p.z,8);}
/** Knock the walking player down; they get up again after a moment. */
function floor(from,force){if(walker.toss)return;const dx=walker.x-from.x,dz=walker.z-from.z,d=Math.hypot(dx,dz)||1;walker.toss=toss(Math.min(6,1.5+force*.3),(force>8?Math.PI*2.5:Math.PI/2)*(Math.random()<.5?-1:1));walker.knock={x:dx/d*Math.min(11,force),z:dz/d*Math.min(11,force)};}
/** On the sand the player changes into beach clothes, and back again on leaving. */
function dressFor(){if(!walking())return;const sea=walker.x<BANK+14&&walker.z<-484&&!falling(),want=sea?outfits.beach:outfits.town;if(avatar===want)return;avatar=want;syncMode();if(sea)toast('সৈকতে এসে বিচের পোশাক পরে নিলে! ঘোড়া আর বিচ বাইকও আছে, কাছে গেলেই চড়া যায়।');}
/** Trains stop for nobody. */
function meetTrain(){
 if(elapsed-trainHit<2.5||inside||riding||falling())return;const p=focus();if(alt(p)>2.5)return;const t=trainHits(p,city.time,walking()?.3:car.hx);if(!t||t.speed<2)return;trainHit=elapsed;audio.crash(10);const side=p.x<RAIL_X?-1:1;
 if(walking()){floor({x:walker.x-side,z:walker.z-.6},t.speed*.7);hurt(55);}
 else{car.toss=toss(5.8,side*Math.PI*2,.4);car.knock={x:side*15,z:t.speed*.7};car.speed=0;car.hp=Math.max(0,car.hp-45);if(car.owned)car.owned.hp=car.hp;hurt(30);stunts.crash();toast('ট্রেনের ধাক্কা! গেট পড়লে থামতে হয়।');}
}
/** Move the player along a short set path: climbing, getting out, diving in. */
function stepTo(from,to,time,kind,hop=0){Object.assign(walker,{x:from.x,z:from.z,y:from.y,step:{from,to:{x:to.x,z:to.z,y:to.y},time,kind,hop,t:0}});}
function takeStep(dt){const s=walker.step;s.t+=dt;const k=Math.min(1,s.t/s.time),e=s.kind==='climb'?[Math.max(0,k*2-1),Math.min(1,k*1.7)]:[k,k];walker.x=s.from.x+(s.to.x-s.from.x)*e[0];walker.z=s.from.z+(s.to.z-s.from.z)*e[0];walker.y=s.from.y+(s.to.y-s.from.y)*e[1]+Math.sin(k*Math.PI)*s.hop;walker.speed=0;walker.vy=0;if(k<1)return;walker.step=null;if(s.kind==='out')swingDoor.to=0;if(s.kind==='dive')splash(walker,8);}
function splash(p,n=4){for(let k=0;k<n;k++)puffAt(p.x,p.y+.9,p.z,'#dff3f6',1,2.2);audio.splash();}
/** Space on foot: over a wall, up onto something, off the bank into the water, or just a jump. */
function leap(){
 const yaw=walker.yaw,s=Math.sin(yaw),c=Math.cos(yaw);
 for(const d of [1.4,2.2,3])if(!insideWorld(walker.x+s*d,walker.z+c*d,.3)&&waterAt(walker.x+s*d,walker.z+c*d,[])){const x=walker.x+s*(d+1),z=walker.z+c*(d+1),w=waterAt(x,z,[]);if(w){stepTo({...walker},{x,z,y:w.y-TREAD},.75,'dive',1.3);audio.jump();return;}}
 const l=ledge(walker,yaw,obstacles);if(l){stepTo({...walker},{x:l.x,z:l.z,y:l.over?walker.y:l.y},l.over?.5+(l.top-walker.y)*.1:.45+(l.y-walker.y)*.17,l.over?'vault':'climb',l.over?Math.max(.35,l.top-walker.y+.1):0);audio.jump();return;}
 walker.vy=LEAP;walker.hop=true;walker.y+=.02;audio.jump();
}
function swim(dt,pool){
 if(!walker.swim){walker.swim=true;splash(walker,6);if(!state.swam){state.swam=true;toast(compact?'সাঁতার কাটছ! ‘চালাও’ চেপে এগোও, পাড়ে গেলে নিজে উঠে যাবে।':'সাঁতার কাটছ! W এগোও · Shift জোরে · পাড়ে গেলে নিজে উঠে যাবে।');}syncMode();}
 const go=walkInput(dt);walker.yaw=go.yaw;const r=swimStep(walker,go.controls,dt,obstacles);
 if(r.climb){walker.swim=false;syncMode();stepTo({...walker,y:Math.max(walker.y,-.9)},{...r.climb,y:groundHeight(r.climb.x,r.climb.z)+(sideOf(r.climb)==='west'?.02:.22)},.7,'climb');return;}
 const want=r.y-(Math.abs(walker.speed)>.3?.05:TREAD-.08);walker.y+=(want-walker.y)*Math.min(1,dt*5);walker.vy=0;walker.stroke=(walker.stroke||0)+dt*(1.6+Math.abs(walker.speed)*1.5);
 if(Math.abs(walker.speed)>.5){walker.wake=(walker.wake||0)-dt;if(walker.wake<=0){walker.wake=.42;puffAt(walker.x,r.y+.05,walker.z,'#dff3f6',1,2);if(Math.random()<.6)audio.splash(.25);}}
}
let leapHeld=false;
const walkInput=dt=>walker.toss?{controls:{},yaw:walker.yaw}:look.steer(controls(),walker.yaw,dt);
/** How the player wants to move just now: which way, how fast, and which way the chest points. */
function tread(dt){
 if(walker.toss||walker.reel)return {controls:{pace:0},yaw:walker.yaw,twist:0,back:false};
 const c=controls(),x=(c.left?1:0)-(c.right?1:0),z=(c.up?1:0)-(c.down?1:0);
 if(aiming&&look.used){const f=footwork(x,z),want=x||z?c.run?3.6:f.back?1.6:2:0;return {controls:{pace:want?pickUp(Math.abs(walker.speed),want,dt):0},yaw:look.heading+Math.atan2(x,z),face:look.heading,twist:want?f.twist:0,back:f.back};}
 const go=walkInput(dt),d=(go.controls.up?1:0)-(go.controls.down?1:0),run=c.run&&!guard.up&&!aiming,top=guard.up?1.4:aiming?2:d<0?run?3:1.7:run?SPRINT:WALK;let pace=pickUp(walker.speed,d*top,dt);if(walker.hop)pace=clamp(pace,-3,6.4);return {controls:{...go.controls,pace},yaw:go.yaw,twist:0,back:false};
}
function walk(dt){
 if(riding){rideAlong(dt);return;}if(walker.air){fall(dt);return;}
 if(boarding){stepBoarding(dt);return;}if(walker.step){takeStep(dt);return;}walker.reach=0;walker.sit=0;
 if(walker.toss){stepToss(walker.toss,dt);const k=walker.knock;if(k){const x=walker.x+k.x*dt,z=walker.z+k.z*dt;if(!pointBlocked(x,walker.z,obstacles))walker.x=x;if(!pointBlocked(walker.x,z,obstacles))walker.z=z;const drag=Math.exp(-(walker.toss.landed?5:.5)*dt);k.x*=drag;k.z*=drag;}walker.speed=0;if(walker.toss.age>walker.toss.time+1.75)walker.toss=walker.knock=null;}
 {const pool=walker.toss?null:waterAt(walker.x,walker.z,obstacles);if(pool&&walker.y<pool.y+.25&&(walker.swim||walker.vy<=0)){swim(dt,pool);return;}if(walker.swim){walker.swim=false;syncMode();}}
 tendGun(dt);guard.hold(armed()&&!gun()&&(keys.has('Guard')||keys.has('KeyB')||pad.held?.guard),elapsed);if(elapsed-lastBlow>9)blows=0;
 if(walker.reel&&!reelStep(walker,walker.reel,dt,elapsed,(x,z)=>pointBlocked(x,z,obstacles)))walker.reel=null;
 const press=controls().brake;if(press&&!leapHeld&&!walker.toss&&!walker.hop){leapHeld=true;leap();if(walker.step)return;}leapHeld=press;
 const wall=obstacles.filter(o=>o.kind!=='stairs'&&o.kind!=='water'&&!(walker.y>.62&&topOf(o)<=walker.y+.35));for(const s of city.surfaces)if(s.y>walker.y+.4&&(s.kind==='step'||s.kind==='flight'&&s.y<walker.y+3))wall.push(s);for(const s of city.rails)if(walker.y>s.from&&walker.y<s.to)wall.push(s);
 if(alt(walker)<2)wall.push(...folk.obstacles().filter(o=>o.kind!=='person'),...vehicles.filter(v=>(v.abs??0)<walker.y+2).map(carObstacle),...city.dynamic.filter(o=>o.kind!=='person'||!(o.actor.flee||o.actor.fight)),...police.units.concat(police.blocks,rivals.list).map(carObstacle));
 const stuck=pointBlocked(walker.x,walker.z,wall),before={x:walker.x,z:walker.z},go=tread(dt);walker=walkPlayer({...walker,yaw:go.yaw},go.controls,dt,stuck?obstacles.filter(o=>o.kind!=='stairs'):wall);if(Math.hypot(walker.x-before.x,walker.z-before.z)<.001)walker.speed=0;if(go.face!==undefined)walker.yaw=go.face;walker.twist=go.twist;walker.back=go.back;
 const wild=sideOf(walker)!=='city',top=walker.y>.62&&roofUnder(walker.x,walker.z,walker.y,obstacles)||-9,level=Math.max(top,wild?groundHeight(walker.x,walker.z)+(sideOf(walker)==='jetty'?.22:.02):city.surfaceHeight(walker.x,walker.z,walker.y));if(walker.y-level>30){walker.air={open:false,fast:Math.abs(walker.speed),swing:0};syncMode();return;}{const s=Math.sin(walker.yaw),c=Math.cos(walker.yaw);if(walker.speed>0&&sideOf(walker)==='west'&&walker.x>BANK-1.2&&walker.y<1&&Math.abs(walker.z)>12){const x=walker.x+Math.max(.2,s)*1.6,z=walker.z+c*1.2,w=s>.2&&waterAt(x,z,[]);if(w){stepTo({...walker},{x,z,y:w.y-TREAD},.4,'dive',.1);return;}}}
 if(walker.vy<=0&&waterAt(walker.x,walker.z,obstacles)&&walker.y<1.2){walker.vy-=9.81*dt;walker.y+=walker.vy*dt;return;}
 if(walker.vy<=0&&level>=walker.y-(walker.hop?0:wild?.5:.08)){walker.hop=false;if(walker.vy<-7)hurt(-walker.vy*3.2);walker.y=level;walker.vy=0;}else{walker.vy-=9.81*dt;walker.y+=walker.vy*dt;if(walker.y<=level){if(walker.vy<-7)hurt(-walker.vy*3.2);walker.y=level;walker.vy=0;walker.hop=false;}}
}
/** Indoors only the room, the clock and the mission timer run. */
function simulateInside(dt){
 elapsed+=dt;cooldown-=dt;state.clock=(state.clock+dt*CLOCK_RATE)%DAY_MINUTES;obstacles=rooms.obstacles(walker.y);const before={x:walker.x,z:walker.z};{const go=walkInput(dt),c=go.controls,d=(c.up?1:0)-(c.down?1:0);walker=walkPlayer({...walker,yaw:go.yaw,twist:0,back:false},{...c,pace:pickUp(walker.speed,d*(c.run?3.6:1.9),dt)},dt,obstacles);}walker.y=rooms.floorAt(walker.x,walker.z,walker.y);rooms.lens=camera.position;rooms.update(dt,walker,sky.night);if(Math.hypot(walker.x-before.x,walker.z-before.z)<.001)walker.speed=0;
 siren=Infinity;lastSeen=false;grabbing=false;peakStars=Math.max(peakStars,wanted.stars);const lost=wanted.update(dt,false);if(lost){if(!wanted.stars){if(peakStars>=3)track('escape');peakStars=0;police.clear();}toast(wanted.stars?'একটা স্টার কমেছে। লুকিয়ে থাকো!':'পুলিশ তোমাকে হারিয়ে ফেলেছে!');}lastStars=wanted.stars;
 if(missions.step?.type==='survive'&&wanted.stars<Math.max(2,missions.point))wanted.raise(Math.max(2,missions.point));
 handle(missions.update({x:inside.x,z:inside.z,speed:9,kind:null,stars:wanted.stars},dt));beacon.visible=false;rumble=0;if(state.health<50)state.health=Math.min(50,state.health+dt*2);saveTime+=dt;if(saveTime>10){saveTime=0;save();}runDialog();
}
function simulate(dt){
 if(inside){simulateInside(dt);return;}
 elapsed+=dt;cooldown-=dt;state.clock=(state.clock+dt*CLOCK_RATE)%DAY_MINUTES;
 city.setEnvironment({night:sky.night??0,wet:sky.wet,jam:rushHour(state.clock)?.5:sky.rain>.5?.75:1,rain:sky.rain,hour:state.clock/60,mist:sky.mist||0});city.eye={h:Math.max(0,camera.position.y-8),x:camera.position.x,z:camera.position.z,yaw:Math.atan2(camTarget.x-camera.position.x,camTarget.z-camera.position.z)};city.stops=crowd.stops();city.blockers=vehicles.filter(v=>v!==car||walking()).concat(police.units,police.blocks,rivals.list,life.cows,crowd.crossers);city.crowd=crowd.standing(focus());
 const f=walking()?Object.assign(walker,{onFoot:true,threat:aiming||wanted.stars>1||elapsed-punchAt<4}):car;f.high=alt(f);city.sirens=wanted.stars?police.units.filter(u=>!u.foot):[];if(!walking()&&f.high<3&&['police','rab','ambulance'].includes(car.kind)&&Math.abs(car.speed)>4)city.sirens=city.sirens.concat(car);city.update(dt,f,car);for(const v of [...vehicles])if(v.lost3d&&(v!==car||walking()))driftDown(v,dt);debris.update(dt);blood.update(dt);gunMarks.update(dt);if(gunMarks.clinks)audio.clink(.7);breakThings(dt,f);const herd=life.obstacles();obstacles=city.obstacles;life.update(dt,f,obstacles,{night:sky.night??0,rain:sky.rain,onFoot:walking()});const side=sideOf(f),lots=side==='city'?city.slots:LAND.slots;carParks.update(dt,f,lots);obstacles=obstacles.concat(herd,out.gates(),carParks.obstacles(),side==='city'&&f.x>WORLD_MIN+70&&f.x<WORLD_MAX-70?[]:landObstacles(f.x,f.z));folk.update(dt,f,{walls:obstacles,car:walking()?null:car,hour:state.clock/60,rain:sky.rain,traffic:city.dynamic,lights:city.time,friday:FRIDAY,eye:city.eye});if(side==='city')obstacles=obstacles.concat(crowd.solids());if(life.fallen.size)obstacles=obstacles.filter(o=>o.kind!=='seller'||!life.cleared(o));gatherCash(dt);eavesdrop(f);for(const b of crowd.blows)takeBlow(b.damage,b.actor,b.move);for(const s of folk.sounds)if(s==='kick')audio.tone(170,.07,.06,'sine');else if(s==='whistle')audio.whistle(.8);else if(s==='goal'){audio.tone(660,.3,.06,'triangle');audio.tone(880,.4,.05,'triangle');}else s==='bell'?audio.tone(1900,.12,.05,'sine'):audio.tone(360,.25,.05,'sawtooth');dressFor();
 for(const s of out.village.birds.sounds)audio.play(s);
 for(const s of life.sounds)if(s==='bark')audio.bark(1);else if(s==='bite'){hurt(4);audio.punch(true);toast('কুকুরে কামড় দিয়েছে! দৌড়িও না, দাঁড়িয়ে যাও অথবা ঘুসি মেরে তাড়াও।');}else if(s==='moo')audio.tone(150,.9,.12,'sawtooth');else audio.tone(620,.16,.05,'sawtooth');
 for(const e of city.events)if(e.type==='struck'||e.type==='smash')cityCrash(e);else if(e.type==='thud'){if(state.settings.blood)blood.land(e.x,e.z,e.force,kerb(e));}else if(e.type==='punched')takeBlow(e.damage,e.actor,e.move);else if(e.type==='peace'){if(e.foe?.brawl){e.foe.brawl=null;e.foe.away=true;}blows=0;if(state.speech)talk(e.actor,'পথচারী',PEACE);if(armed())walker.reel=reel(Math.atan2(walker.x-e.actor.pose.x,walker.z-e.actor.pose.z),{push:1.5,stun:.22},elapsed);}else if(e.type==='landed')audio.crash(e.force);else if(e.type==='stop'){if(Math.hypot(e.x-f.x,e.z-f.z)<30)e.kind==='bus'?audio.door():audio.bell();}else if(e.type==='honk'){const d=Math.hypot(e.x-f.x,e.z-f.z);if(d<60&&elapsed>quiet){quiet=elapsed+.5;audio.tone(e.kind==='bus'?230:e.kind==='cng'||e.kind==='moto'?520:390,.22,.075*(1-d/60),'sawtooth');}}
 if(walking()){coast(dt);walk(dt);stunts.burning=false;for(const e of stunts.update(dt,false))if(e.type==='bank')pay(e.amount);}else{drive(dt);tendSeat(dt);}
 if(rivals.line){const beat=rivals.update(dt,rivals.racing&&missions.step?.type==='race'?playerProgress(rivals.line,missions.point,focus()):rivals.line.total,city.dynamic);if(beat==='beep')audio.tone(520,.18,.2,'square');if(beat==='go')audio.tone(1040,.5,.22,'square');}
 if(trialWait>0){const before=Math.ceil(trialWait);trialWait=Math.max(0,trialWait-dt);if(!trialWait)audio.tone(1040,.5,.22,'square');else if(Math.ceil(trialWait)!==before)audio.tone(520,.18,.2,'square');}
 if(missions.step?.type==='survive'){wanted.raise(Math.max(2,missions.point));huntTimer-=dt;if(huntTimer<=0){huntTimer=11;police.alert();}}
 parkLoan();meetTrain();complain();followChat();
 const p=focus(),law=police.update(dt,{x:p.x,z:p.z,y:alt(p),hidden:city.inAlley(p)||alt(p)>30||Boolean(riding&&riding.deck===0),speed:alt(p)>5?30:p.speed,yaw:p.yaw,reach:car.hz,onFoot:walking()},wanted.stars,obstacles);lastSeen=law.seen;grabbing=law.grabbing;
 if(law.ram){hurt(law.ram.speed*2.2);if(walking())floor(law.ram.unit,law.ram.speed);audio.crash(law.ram.speed*.6);}
 if(law.block)toast('সামনে ব্যারিকেড! ফাঁক দিয়ে বের হও।');if(wanted.stars===5&&lastStars<5)toast('র‍্যাব নেমেছে! এদের গাড়ি অনেক দ্রুত।');
 peakStars=Math.max(peakStars,wanted.stars);
 const slipped=wanted.update(dt,law.seen);if(slipped&&!wanted.stars&&peakStars>=3)track('escape');if(!wanted.stars)peakStars=0;lastStars=wanted.stars;
 if(slipped)toast(wanted.stars?'একটা স্টার কমেছে। লুকিয়ে থাকো!':'পুলিশ তোমাকে হারিয়ে ফেলেছে!');
 siren=wanted.stars?police.nearest(p):Infinity;
 if(elapsed-hurtAt>9&&state.health<50)state.health=Math.min(50,state.health+dt*2);
 if(!(rivals.count>0||trialWait>0)){let events=missions.update(context(),dt);if(rivals.racing&&missions.step?.type!=='race')events=judge(events);handle(events);}if(law.busted)knockOut('police');else if(state.health<=0)knockOut('hospital');
 if(waypoint&&Math.hypot(p.x-waypoint.x,p.z-waypoint.z)<15){waypoint=null;audio.tone(990,.25,.16,'triangle');toast('গন্তব্যে পৌঁছে গেছ!');}
 landmarks.forEach((q,i)=>{if(q.visited)return;if(Math.hypot(p.x-q.x,p.z-q.z)<(q.site?4.5:6.5)&&alt(p)<5){q.visited=true;q.ring.visible=q.gem.visible=false;state.visited.push(i);pay(500);toast(q.name+' দেখা হলো! পেলে '+money(500));save();}q.gem.rotation.y+=dt*.8;q.gem.position.y=3.5+groundHeight(q.x,q.z)+Math.sin(elapsed*2+q.x)*.22;q.ring.material.opacity=.55+Math.sin(elapsed*2)*.2;});
 for(const k of keepsakes){const d=Math.hypot(k.x-p.x,k.z-p.z);k.m.visible=d<130&&!state.found.includes(k.i);if(!k.m.visible)continue;k.m.rotation.y+=dt*1.8;k.m.position.y=k.y+1.1+Math.sin(elapsed*2.4+k.i)*.15;if(d<(walking()?2:3.6)&&Math.abs((p.y??p.abs??.22)-k.y)<1.5)collect(k);}
 rumble=Math.max(scenery.update(dt,p,city,sky.night??0),out.update(dt,p,city.time,sky.night??0,alt(p),city),rumbleShot);rumbleShot=0;
 const t=missions.target,s=missions.step;beacon.visible=Boolean(t);if(t){beacon.position.set(t.x,13+groundHeight(t.x,t.z),t.z);beacon.scale.setScalar(1);beacon.material.opacity=.22+Math.sin(elapsed*3)*.07;}
 if(s?.person==='in'){client.group.visible=true;client.group.position.set(s.x+5.4,.22+groundHeight(s.x+5.4,s.z),s.z);client.group.rotation.y=-Math.PI/2;client.arms[0].rotation.x=-2.7+Math.sin(elapsed*6)*.3;client.until=0;}else{client.arms[0].rotation.x=0;if(client.until&&elapsed>client.until){client.group.visible=false;client.until=0;}}
 if(!missions.mission&&!wanted.stars&&STORY[state.story]&&elapsed>ringAt){ringAt=elapsed+75;audio.ring();toast(PEOPLE[STORY[state.story].giver].name+' ফোন করছে। '+(compact?'“ফোন” চাপো।':'P চাপো।'));}
 if(Math.random()<dt*(rushHour(state.clock)?.5:.12))audio.distantHorn();saveTime+=dt;if(saveTime>10){saveTime=0;save();}
 runDialog();
}
let grabbing=false;
function collect(k){
 state.found.push(k.i);k.m.visible=false;const kind=KEEPSAKES[k.kind],set=HIDDEN.every((h,i)=>h.kind!==k.kind||state.found.includes(i)),all=state.found.length>=HIDDEN.length,cash=KEEPSAKE_CASH+(set?SET_CASH:0)+(all?ALL_CASH:0);
 pay(cash);audio.find();toast(all?'সব '+bn(HIDDEN.length)+'টা পেয়েছ! '+money(cash)+' আর গ্যারেজে সোনালি রং!':set?kind.name+' সেট পূর্ণ! পেলে '+money(cash):kind.name+' পেয়েছ! '+bn(state.found.length)+' / '+bn(HIDDEN.length)+' · '+money(cash));track('find');save();
}
const nitroTouch=document.querySelector('.nitro-touch');
function hud(){
 const p=where(),w=walking(),speed=Math.abs(p.speed),stars=wanted.stars;
 $('speed').textContent=bn(Math.round(speed*3.6));$('speed-bar').style.width=Math.min(100,speed/(w?SPRINT:car.spec.max)*100)+'%';$('nitro-bar').style.width=(car.spec.air?Math.min(100,alt(car)/1.5):stunts.nitro*100)+'%';$('cross').classList.toggle('hidden',!w||!WEAPONS[state.weapon].range||Boolean(inside||riding||falling())||!look.used);$('nitro-line').classList.toggle('burning',stunts.burning);$('nitro-line').style.visibility=w?'hidden':'visible';if(compact)nitroTouch.style.setProperty('--fill',w?'0%':Math.round(stunts.nitro*100)+'%');
 const chain=stunts.active&&!w,shown=chain||comboFlash&&elapsed<comboFlash.until;$('combo').classList.toggle('hidden',!shown);if(shown){$('combo-label').textContent=chain?stunts.label+(stunts.mult>1?'  ×'+bn(Math.min(5,stunts.mult)):''):comboFlash.bad?'ধাক্কা!':'কম্বো জমা!';$('combo-value').textContent=chain?money(stunts.worth):comboFlash.text;$('combo').classList.toggle('lost',!chain&&comboFlash.bad);$('combo').classList.toggle('banked',!chain&&!comboFlash.bad);}
 {const seat=armedCar(),armedGun=seat||w&&gun()&&!inside&&!riding&&!falling(),left=armedGun?mag.busy?'…':bn(mag.rounds(state.weapon)):'';$('ammo').classList.toggle('hidden',!armedGun||compact);document.body.classList.toggle('aiming',aiming&&w);document.body.classList.toggle('seat-gun',seat);{const t=seat?'গুলি '+left:'লাথি';if($('kick').textContent!==t)$('kick').textContent=t;}$('cross').style.setProperty('--open',(1+recoil*.9).toFixed(2));if(armedGun){$('ammo').textContent=mag.busy?'গুলি ভরছে…':WEAPONS[state.weapon].name+' · '+left+' / '+bn(WEAPONS[state.weapon].mag);if(!seat){$('action').textContent='গুলি '+left;$('action-label').textContent='গুলি';}}else if(w&&$('action').textContent.startsWith('গুলি '))syncMode();}
 const racing=rivals.racing&&missions.step?.type==='race';$('race').classList.toggle('hidden',!racing);if(racing)$('race').textContent=PLACE[rivals.position(playerProgress(rivals.line,missions.point,p))-1]+' / ৪';
 const wait=Math.max(rivals.count,trialWait);$('countdown').textContent=wait>0?bn(Math.min(3,Math.ceil(wait))):'';dressCity();$('fps').textContent=state.settings.fps?bn(Math.round(pace.live||0))+' FPS':'';$('gear').textContent=w?'পা':car.spec.air?'↑'+bn(Math.round(alt(car))):car.speed<-.15?'R':car.speed>.15?'D':'N';
 $('stars').replaceChildren(el('b','','★'.repeat(stars)),'★'.repeat(5-stars));$('stars').classList.toggle('hiding',stars>0&&!lastSeen);$('stars').setAttribute('aria-label','ওয়ান্টেড স্টার '+bn(stars));
 $('money').textContent=money(state.money);$('health-bar').style.width=state.health+'%';$('vehicle-bar').style.width=car.hp+'%';$('hurt').style.opacity=elapsed-hurtAt<.35?.75:state.health<25?.35:0;
 $('clock').textContent=clockText(state.clock)+(sky.rain>.3?' · বৃষ্টি':rushHour(state.clock)?' · জ্যাম':'');$('progress').textContent='লুকানো জিনিস '+bn(state.found.length)+' / '+bn(HIDDEN.length);
 const m=missions.mission,t=missions.target;$('mission-title').textContent=m?m.title:waypoint&&!stars?waypoint.name||'তোমার গন্তব্য':stars?'পুলিশ পিছু নিয়েছে':'খোলা শহর';$('mission-time').textContent=m&&(missions.step?.solo||missions.step?.type==='survive')?timeText(missions.age):missions.time!==null&&m?bn(Math.floor(missions.time/60))+':'+bn(String(Math.floor(missions.time%60)).padStart(2,'0')):'';$('mission-time').classList.toggle('late',missions.time!==null&&missions.time<15);
 const here=placeHere();$('objective').textContent=grabbing?'পুলিশ ধরে ফেলছে, পালাও!':m?missions.objective(kindNow())+(t?' · '+bn(Math.round(Math.hypot(t.x-p.x,t.z-p.z)/10)*10)+' মি':''):stars?(lastSeen?'পুলিশের চোখের আড়ালে যাও':'লুকিয়ে থাকো, স্টার কমছে…'):waypoint?'হলুদ পথ ধরে যাও · '+bn(Math.round(Math.hypot(waypoint.x-p.x,waypoint.z-p.z)/10)*10)+' মি':STORY[state.story]?'ফোন খুলে মিশন বা কাজ নাও':'গল্প শেষ। যা খুশি করো!';
 $('phone-dot').classList.toggle('hidden',Boolean(m||!STORY[state.story]||stars));
 const door=w&&!inside?doorHere():null,near=w&&!inside&&!boarding&&!walker.swim&&!walker.step?reachable():null,e=compact?'':'E · ';const lendable=near&&!near.v&&near.actor,munch=w&&!near&&!here&&life.seller(p);document.body.classList.toggle('fighting',w&&!chat&&!(compact&&gun())&&(elapsed-lastBlow<7||foes()>0));const pal=w&&!chat?someone():null;$('chat-open').classList.toggle('hidden',!pal);if(pal)$('chat-open').textContent=(compact?'':'G · ')+'কথা বলো';$('force').classList.toggle('hidden',!near||Boolean(near.v));$('force').textContent=(compact?'':'T · ')+'জোর করে নাও';const vessel=w&&!inside&&!riding?canBoard():null,roof=onRoof()&&!near,up=flying()&&alt(car)-roofHere(car)>2;if(riding){$('force').classList.remove('hidden');$('force').textContent=(compact?'':'T · ')+(riding.deck?'ভেতরে নামো':'ছাদে ওঠো');}else if(vessel)$('force').classList.add('hidden');$('interact').textContent=boarding?'উঠছ…':w&&walker.swim?'সাঁতার কাটছ':riding?e+'নেমে পড়ো':falling()?walker.air.open?'নামছ…':'প্যারাশুট খোলো':up?e+'লাফ দাও!':vessel?e+vessel.ride.name+'ে ওঠো':roof?e+'ছাদ থেকে নামো':inside?(deedHere()?e+DEEDS[deedHere().deed].label+(DEEDS[deedHere().deed].cost?DEEDS[deedHere().deed].cost<0?' +'+money(-DEEDS[deedHere().deed].cost):' '+money(DEEDS[deedHere().deed].cost):''):atExit()?e+'বাইরে যাও':'ঘুরে দেখো'):door&&!near&&isShut(door,state.clock/60)?'দোকান বন্ধ':door&&!near?e+'ভেতরে ঢোকো · '+(door.site?SITES[door.site]:ROOM_NAMES[door.room]):near?e+(near.v?into(near.name)+' ওঠো':near.name)+(near.v?'':lendable?' ধার নাও '+money(fare(near.actor.kind)):''):munch?e+'ঝালমুড়ি খাও '+money(SNACK):w&&here?e+(here.id==='garage'?'গ্যারেজ খোলো':here.id==='tea'?'চা খাও ৳৫০':here.id==='fuchka'?'ফুচকা খাও ৳৮০':here.id==='hospital'?'চিকিৎসা ৳২০০':here.id==='pump'?'পেট্রোল পাম্প':here.id==='metro'?'মেট্রোয় ওঠো':'থানা'):w?'গাড়ির কাছে যাও':e+'নেমে পড়ো';
 $('interaction-hint').textContent=riding?RIDES[riding.id].decks[riding.deck].name+' · হেঁটে ঘোরো':falling()?'A D ঘোরো · W জোরে · S ধীরে':flying()?car.kind==='plane'?'W গতি · গতি এলে Space: ওড়ো · Shift: নামো':'Space: ওপরে · Shift: নিচে · W A S D':inside?'দরজার কাছে গেলে বাইরে যাওয়া যায়':!w&&here?.id==='pump'?'তেল ভরতে G চাপো · '+money(150):!w&&here?.id==='garage'?'গ্যারেজে ঢুকতে G চাপো':!w&&here?.id==='metro'?'মেট্রোয় উঠতে G চাপো':w?'মাউস: চারদিকে দেখো · ক্লিক: '+WEAPONS[state.weapon].name+(gun()?' · ডান ক্লিক: নিশানা':'')+' · 1–7: হাতিয়ার':car.hp<=0?'গাড়ি নষ্ট, নেমে অন্যটা নাও':'মাউস: চারদিকে দেখো · Shift: নাইট্রো · মোড়ে Space: ড্রিফট';garageButton.classList.toggle('hidden',w||!['garage','metro','pump'].includes(here?.id));garageButton.textContent=here?.id==='pump'?'তেল ভরো ৳১৫০':here?.id==='metro'?'মেট্রোয় ওঠো':'গ্যারেজ খোলো';
 // Phones show only what matters right now.
 const box=document.body.classList;box.toggle('calm',!m&&!stars&&!waypoint);box.toggle('wanted',stars>0);box.toggle('can-act',w?Boolean(near||door||munch||here||riding||vessel||roof||inside&&(deedHere()||atExit())):speed<2.5||up);
 const d=$('game').dataset;for(const [k,v]of Object.entries(city.stats))d[k]=String(v);d.loadedBlocks=String(city.stats.blocks);d.playerX=p.x.toFixed(2);d.playerZ=p.z.toFixed(2);d.playerY=(p.y||0).toFixed(2);d.stars=String(stars);d.police=String(police.units.length);
 const r=sideOf(p)==='city'?roadAt(p.x,p.z):outName(p);if(r!==lastRoad){lastRoad=r;d.street=r;}
 const zone=inside?inside.name:riding?RIDES[riding.id].name:sideOf(p)!=='city'?outName(p):ZONES[zoneAt(blockIndex(p.x),blockIndex(p.z))].name;if(zone!==lastZone){if(lastZone&&!missions.mission&&!stars)toast(zone);lastZone=zone;}$('street-name').textContent=inside||zone===r?zone:zone+' · '+r;
}
/** A vehicle's name with the Bangla ending for getting into it. */
const into=name=>name+(/া$/.test(name)?'য়':/[ি-ৌ]$/.test(name)?'তে':'ে');
const garageButton=el('button','hidden','গ্যারেজ খোলো');garageButton.type='button';garageButton.onclick=()=>usePlace();$('interaction-hint').before(garageButton);window.addEventListener('keydown',e=>{if(e.code==='KeyG'&&!e.repeat&&!frozen()&&['garage','metro','pump'].includes(placeHere()?.id))usePlace();});
function animate(now){requestAnimationFrame(animate);const dt=Math.max(0,Math.min((now-lastTime)/1000,.05));const real=(now-pace.last)/1000;pace.last=now;if(real>0&&real<.5)pace.live=(pace.live||1/real)*.92+.08/real;if(frozen())pace.reset();else if(pace.frame(real)&&state.settings.quality==='auto'&&level>0){if(shadeIn.on){noShade=true;shadeIn.set(false);}else{setQuality(lower(level));try{localStorage.setItem(PACE_KEY,JSON.stringify({level,at:Date.now()}));}catch{/* no storage */}toast('গতি বাড়াতে গ্রাফিক্স একটু কমানো হলো।'+(lite?'':' পরের বার গেম শুরু থেকেই হালকা চলবে।'));}}lastTime=now;frame(dt,now);shadeIn.draw(scene,camera);}
let grove=[],groveAt=0;
/** Trees within sight, looked up now and then. */
function treesNear(dt){groveAt-=dt;if(groveAt>0)return grove;groveAt=1.2;const p=focus(),out=[],from=sideOf(p)==='west'?out3dTrees():[...city.chunks.values()].flatMap(b=>b.trees);for(const t of from)if(Math.hypot(t.x-p.x,t.z-p.z)<34)out.push(t);grove=out;return out;}
const out3dTrees=()=>[...out.village.cells.values()].filter(c=>Math.hypot(c.cx-focus().x,c.cz-focus().z)<80).flatMap(c=>c.trees);
function frame(dt,now=performance.now()){
 freePointer();turnAtEdge(dt);readPad();if(down&&!paused&&now>down.until)recover();const still=frozen();if(!still)simulate(dt);const step=still?0:dt;weather.uTime.value=(weather.uTime.value+step)%3600;weather.uWind.value=1+sky.wet*1.4;if(!inside)falling3d.update(step,focus(),treesNear(step));
 syncModels(step);pointDoors();if(photo)photo.selfie?aimSelfie(dt):aimPhoto(dt);else updateCamera(dt);drawSpeech();if(!still)drawMap(step);else if(menu==='map')showMap();const p=focus();if(sky.update(step,state.clock,p,!walking()&&car.spec.sound!=='bell'))audio.thunder();
 const gy=inside?0:groundHeight(p.x,p.z);airShown=still?airShown:alt(p);const lift=inside?0:clamp((airShown-5)/70,0,1);if(!inside){scene.fog.far+=lift*980;scene.fog.near+=lift*260;}sky.dome.visible=!inside;skyline.show(!inside);if(!inside&&!city.away){skyline.update(dt,p,city.chunks,Math.min(lite?420:700,scene.fog.far+10),lite?1:2);city.shimmer(camera.position);}const range=Math.max(260,scene.fog.far+90)+lift*300;if(Math.abs(camera.far-range)>4){camera.far=range;camera.updateProjectionMatrix();}sky.head.position.y+=gy;sky.head.target.position.y+=gy;sky.lines.position.y=gy;if(inside){scene.background.set('#12191d');scene.fog.color.set('#12191d');sky.lines.visible=false;ambient.intensity=around.on?.45:1.12;sunlight.intensity=1.15;}around.update(dt,Boolean(inside));
 if(inside)sunlight.position.set(p.x+walker.x-p.x+26,82,walker.z-44);else sunlight.position.set(p.x+sky.sunDir.x*97,sky.sunDir.y*97+gy,p.z+sky.sunDir.z*97);sunlight.target.position.set(p.x,gy,p.z);
 listen(dt,Boolean(still));audio.horn(hornHeld&&!still,car.spec.sound);audio.update({speed:car.kind==='heli'?16+Math.abs(car.vy||0)*.8:car.speed,throttle:controls().up,train:rumble,sound:walking()||car.hp<=0?null:car.spec.sound,near:passing(),police:siren,rain:sky.rain,skid:!walking()&&isDrifting(car)?Math.min(1,Math.abs(car.slip)*2.2):!walking()&&controls().brake&&Math.abs(car.speed)>6&&car.spec.drift?.45:!walking()&&Math.abs(car.slip||0)>.09?.3:0,nitro:!walking()&&stunts.burning,paused:Boolean(still)});
 hudTime+=dt;if(hudTime>.08){hudTime=0;hud();$('game').dataset.audioState=audio.status;$('game').dataset.audioContext=audio.ctx?.state||'locked';$('game').dataset.engineActive=String(audio.isEngineActive&&!still);$('game').dataset.engineRate=String(audio.engine?.playbackRate.value||0);$('game').dataset.hornCount=String(audio.hornCount);$('game').dataset.soundEnabled=String(audio.on);}
}
window.addEventListener('keydown',e=>{if(e.code!=='Escape'&&!e.repeat&&!e.metaKey&&!e.ctrlKey&&!e.altKey)hold();});for(const id of ['resume','panel-close','photo-close'])$(id).addEventListener('click',hold);
bringSeason();skyline.update(0,car,city.chunks,lite?200:300,400);hold3d(state.weapon);freshDaily();toggles();syncMode();syncModels(0);sky.update(0,state.clock,car,true);around.update(0,false);updateCamera(1,true);hud();drawMap();
// Let the graphics card get everything ready side by side, instead of stopping at each new material during the first picture.
renderer.debug.checkShaderErrors=false;try{await Promise.race([renderer.compileAsync({traverse:f=>scene.traverseVisible(f),traverseVisible(){}},camera,scene),new Promise(done=>setTimeout(done,20000))]);}catch{/* the first picture will do it */}
$('loading').classList.add('hidden');document.body.classList.add('playing');lastTime=performance.now();
// ?debug exposes the live objects to the automated browser checks.
if(new URLSearchParams(location.search).has('debug'))globalThis.dhaka={around,fightNow:fight,shadeIn,fumes,gunMarks,ignite,explode,bash,driveBy,shoot,armedCar,tendSeat,floorMe:floor,setQ:setQuality,envNow:()=>around.shoot(),roads:ROAD_CENTERS,LAND,scene,camera,state,city,police,wanted,missions,sky,audio,vehicles,stunts,rivals,scenery,skyline,street,shutters,life,out,parked:carParks,rooms,swingDoor,get boarding(){return boarding;},get chat(){return chat;},startChat,sayTo,someone,look,folk,crowd,debris,blood,hudOff:()=>document.body.classList.add('photo'),wear,burstTyre,bail,canBoard,getOn,getOff,changeDeck,hold3d,openMap,bigMap,setWaypoint,onRoof,climbDown,get riding(){return riding;},get waypoint(){return waypoint;},get avatar(){return avatar;},alt,enter,leave,act,floor,toRoad,bringSeason,falling3d,quake,get inside(){return inside;},fight,guard,combo,mag,drops,life,action,tracers,get aiming(){return aiming;},set trigger(v){trigger=v;},takeBlow,get walker3(){return walker;},pad,openPhoto,openSelfie,closePhoto,takePhoto,call,get photo(){return photo;},setQuality,keepsakes,simulate,frame,render:()=>shadeIn.draw(scene,camera),renderer,keys,interact,begin,action,openPanel,closePanel,STORY,get car(){return car;},get walker(){return walker;},get mode(){return mode;},get down(){return down;},stop(){globalThis.requestAnimationFrame=()=>0;}};
// The materials that are not in sight yet get ready while the game runs.
setTimeout(()=>{renderer.compileAsync(scene,camera).catch(()=>{});},5000);
if(cardIs==='none')setTimeout(()=>toast('ব্রাউজার গ্রাফিক্স কার্ড ব্যবহার করছে না, তাই গেম ধীরে চলবে। ব্রাউজারের Settings › System থেকে Graphics (hardware) acceleration চালু করে ব্রাউজার আবার খোলো।'),6000);
requestAnimationFrame(animate);toast(challenge?'চ্যালেঞ্জ: '+challengeText()+'। ফোন খুলে “মোড” দেখো।':state.story||state.money!==1000?'ফিরে এসেছ! আগের খেলা যেমন ছিল তেমনই আছে।':'স্বাগতম! শহরটা তোমার। ফোন এলেই মিশন শুরু।');
