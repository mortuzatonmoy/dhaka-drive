import * as THREE from './vendor/three.module.js';
import {toss,stepToss,tossPose,PULL,advanceCar,exitCar,walkPlayer,carObstacle,vehicleBounds,pointBlocked,roadAt} from './physics.js?v=dhaka-6';
import {ROAD_CENTERS,ROAD_WIDTH,GAPS,SPECIAL,clamp,midOf,WORLD_MIN,WORLD_MAX,CITY_SPAN,roadIndex,blockIndex,bn} from './city-layout.js?v=dhaka-6';
import {CityWorld} from './city-world.js?v=dhaka-6';
import {personModel,vehicleModel,fuchkaCart} from './models.js?v=dhaka-6';
import {VEHICLES,PAINTS,money,Wanted,fineFor,hospitalBill,crashDamage,repairCost,signalState,junctionAt,clockText,rushHour,floodAt,CLOCK_RATE,DAY_MINUTES,SAVE_KEY,newSave,readSave} from './rules.js?v=dhaka-6';
import {PLACES,PEOPLE,STORY,JOBS,MissionRunner,makeJob,place} from './missions.js?v=dhaka-6';
import {PoliceForce} from './police.js?v=dhaka-6';
import {Sky} from './sky.js?v=dhaka-6';
import {GameAudio} from './audio.js?v=dhaka-6';
import {Stunts,boosted,isDrifting,nearMiss} from './stunts.js?v=dhaka-6';
import {Rivals,playerProgress,raceLine,lineAt} from './rivals.js?v=dhaka-6';
import {ZONES,zoneAt} from './districts.js?v=dhaka-6';
import {OutScene,ParkedCars,RoomScene} from './outland-scene.js?v=dhaka-6';
import {BANK,WEST,AIR,RUNWAY,JETTIES,ROOM,OUTROADS,LAND,groundHeight,gradeAt,sideOf,nearestOutroad,landObstacles,outName} from './outlands.js?v=dhaka-6';
import {RAIL_X,trainHits} from './railway.js?v=dhaka-6';
import {DEEDS,ROOM_NAMES} from './interiors.js?v=dhaka-6';
import {SITES} from './landmarks.js?v=dhaka-6';
import {StreetLife,SNACK,SNACK_HEALTH} from './streetlife.js?v=dhaka-6';
import {routeThrough,newPhoto,movePhoto,photoCamera} from './route.js?v=dhaka-6';
import {Scenery} from './scenery.js?v=dhaka-6';
import {STATIONS,METRO_X,FARE,hasLine,nearestStation,rideMinutes,rideText} from './metro.js?v=dhaka-6';
import {Look,swing,tiltCamera,clearView} from './look.js?v=dhaka-6';
import {Pad,mergeControls,PAD_HELP} from './gamepad.js?v=dhaka-6';
import {CIRCUITS,MEDALS,MEDAL_CASH,trialMission,survivalMission,survivalPay,medalFor,timeText,recordTrial,recordSurvival,challengeHash,readChallenge,beats,QUALITY,FESTIVALS,nextOption,festivalFor,Pace,lower} from './modes.js?v=dhaka-6';
import {UPGRADES,MAX_LEVEL,newUpgrades,upgradeCost,tuned,KEEPSAKES,KEEPSAKE_CASH,SET_CASH,ALL_CASH,GOLD,HIDDEN,DAILY_CASH,DAILY_BONUS,today,newDaily,taskOf,trackDaily} from './extras.js?v=dhaka-6';

const $=id=>document.getElementById(id),keys=new Set(),compact=matchMedia('(pointer:coarse)').matches||innerWidth<760;
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;};

// --- Scene --------------------------------------------------------------------
const scene=new THREE.Scene();scene.background=new THREE.Color('#c3d5cd');scene.fog=new THREE.Fog('#c3d5cd',65,148);
let renderer;try{renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});}catch(error){showError('এই ব্রাউজারে 3D চালু করা যায়নি। WebGL সমর্থিত ব্রাউজারে খোলো।');throw error;}
renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.18;$('world').appendChild(renderer.domElement);
const camera=new THREE.PerspectiveCamera(57,innerWidth/innerHeight,.1,220),ambient=new THREE.HemisphereLight('#e2f3f2','#997e64',2.1);scene.add(ambient);
const sunlight=new THREE.DirectionalLight('#ffdab1',3.2);sunlight.castShadow=true;sunlight.shadow.mapSize.set(compact?1024:2048,compact?1024:2048);Object.assign(sunlight.shadow.camera,{left:-90,right:90,top:90,bottom:-90,near:1,far:210});sunlight.shadow.normalBias=.04;sunlight.shadow.bias=-.0002;scene.add(sunlight,sunlight.target);
const sky=new Sky(scene,sunlight,ambient,compact),audio=new GameAudio();

// --- Saved state --------------------------------------------------------------
let stored=null;try{stored=localStorage.getItem(SAVE_KEY);}catch{/* storage can be unavailable; play on without it */}
const state=readSave(stored);audio.on=state.sound;audio.station=0;audio.onStatus=status=>{$('game').dataset.audioState=status;if(status==='unavailable')toast('সাউন্ড লোড হয়নি। পেজ রিফ্রেশ করে আবার চালাও।');};
function save(){state.station=audio.station;const {model,...rest}=state;try{localStorage.setItem(SAVE_KEY,JSON.stringify({...rest,health:Math.max(20,Math.round(state.health))}));}catch{/* ignore */}}

// --- Graphics quality ---------------------------------------------------------
const RATIOS=[.75,1,1.5],LEVELS={low:0,medium:1,high:2,auto:2},pace=new Pace();let level=2;
function setQuality(n){level=n;renderer.setPixelRatio(Math.min(devicePixelRatio,RATIOS[n]));const size=n===2&&!compact?2048:1024,shadow=sunlight.shadow;sunlight.castShadow=n>0;if(shadow.mapSize.x!==size){shadow.mapSize.set(size,size);shadow.map?.dispose();shadow.map=null;}$('game').dataset.quality=String(n);}
setQuality(LEVELS[state.settings.quality]);

// --- Places and markers -------------------------------------------------------
const R=ROAD_CENTERS,landmarks=[{name:'পুকুরপাড়',x:R[20],z:midOf(18)},{name:'বইয়ের রাস্তা',x:R[22],z:midOf(19)},{name:'রিকশার মোড়',x:R[18],z:midOf(21)},{name:'মাঠের রাস্তা',x:midOf(21),z:R[22]},{name:'বাজারের রাস্তা',x:R[19],z:R[17]},
 ...Object.entries(SPECIAL).filter(([,k])=>['stadium','fort','university','zoo','mall','cinema','station'].includes(k)).map(([key,k])=>{const [i,j]=key.split(':').map(Number);return {name:SITES[k],x:R[i]+8.4,z:midOf(j),site:true};}),
 {name:'নদীর ওপারের গ্রাম',x:BANK-150,z:-80},{name:'পাহাড়ের চূড়া',x:BANK-255,z:410},{name:'বিমানবন্দর',x:AIR.x0+24,z:60},{name:'রানওয়ে',x:RUNWAY.x,z:-300},{name:'লঞ্চঘাট',x:WORLD_MIN-20,z:JETTIES[0]}];
function ring(x,z,color,radius=2.5){const m=new THREE.Mesh(new THREE.RingGeometry(radius,radius+.28,36),new THREE.MeshBasicMaterial({color,side:THREE.DoubleSide,transparent:true,opacity:.8,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(x,groundHeight(x,z)+.2,z);scene.add(m);return m;}
landmarks.forEach((p,i)=>{p.ring=ring(p.x,p.z,'#ffdb7d');p.gem=new THREE.Mesh(new THREE.OctahedronGeometry(.52),new THREE.MeshStandardMaterial({color:'#f8cd72',emissive:'#bd721d',emissiveIntensity:.4,roughness:.3}));p.gem.position.set(p.x,3.6,p.z);scene.add(p.gem);p.visited=state.visited.includes(i);p.ring.visible=p.gem.visible=!p.visited;});
function label(text,color){const c=document.createElement('canvas');c.width=512;c.height=112;const g=c.getContext('2d');g.fillStyle='#132b31';g.beginPath();g.roundRect(4,4,504,104,26);g.fill();g.fillStyle=color;g.fillRect(28,28,12,56);g.fillStyle='#fff8e2';g.font='bold 46px "Nirmala UI","Noto Sans Bengali",sans-serif';g.textBaseline='middle';g.textAlign='center';g.fillText(text,270,58,430);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false}));s.scale.set(6.4,1.4,1);return s;}
const tags=[];for(const p of PLACES){tags.push(ring(p.x,p.z,p.color,2.9));const s=label(p.name,p.color);tags.push(s);s.position.set(p.x,4.6,p.z);scene.add(s);}
for(const p of landmarks)if(p.site){const s=label(p.name,'#f4cd7c');s.position.set(p.x+3,6.6,p.z);tags.push(s);scene.add(s);}
const beacon=new THREE.Mesh(new THREE.CylinderGeometry(2.6,2.6,26,24,1,true),new THREE.MeshBasicMaterial({color:'#ffd35c',transparent:true,opacity:.3,side:THREE.DoubleSide,depthWrite:false,fog:false}));beacon.position.y=13;beacon.visible=false;scene.add(beacon);
const client=personModel('#c0597d');client.group.visible=false;scene.add(client.group);
const puffShape=new THREE.IcosahedronGeometry(.4,1);
const puffs=Array.from({length:34},()=>{const m=new THREE.Mesh(puffShape,new THREE.MeshBasicMaterial({color:'#4b5250',transparent:true,opacity:0,depthWrite:false}));m.visible=false;m.life=0;scene.add(m);return m;});

for(const p of PLACES)if(p.id==='fuchka'){const cart=fuchkaCart();cart.position.set(p.x+5.4,.22,p.z);cart.rotation.y=-Math.PI/2;scene.add(cart);}
// Hidden keepsakes turn slowly where they lie; only nearby ones are drawn.
const keepShape=new THREE.OctahedronGeometry(.55),keepsakes=HIDDEN.map((h,i)=>{const k=KEEPSAKES[h.kind],m=new THREE.Mesh(keepShape,new THREE.MeshStandardMaterial({color:k.color,emissive:k.color,emissiveIntensity:.55,roughness:.35}));m.scale.set(.8,1.15,.35);m.position.set(h.x,h.y+1.1,h.z);m.visible=false;scene.add(m);return {...h,m,i};});
const flameShape=new THREE.ConeGeometry(.2,1.5,8);flameShape.rotateX(-Math.PI/2);flameShape.translate(0,0,-.75);
const flames=[-1,1].map(side=>{const m=new THREE.Mesh(flameShape,new THREE.MeshBasicMaterial({color:'#62c8ff',transparent:true,opacity:.85,blending:THREE.AdditiveBlending,depthWrite:false}));m.side=side;m.visible=false;scene.add(m);return m;});
const MARKS=300,marks=new THREE.InstancedMesh(new THREE.PlaneGeometry(.17,1),new THREE.MeshBasicMaterial({color:'#1b2222',transparent:true,opacity:.42,depthWrite:false}),MARKS);marks.count=0;marks.frustumCulled=false;scene.add(marks);let markAt=0;const markPose=new THREE.Object3D();markPose.rotation.order='YXZ';
function layMarks(length){for(const side of [-1,1]){const back=-car.hz*.62,w=side*car.hx*.82;markPose.position.set(car.x+Math.sin(car.yaw)*back+Math.cos(car.yaw)*w,.125+groundHeight(car.x,car.z),car.z+Math.cos(car.yaw)*back-Math.sin(car.yaw)*w);markPose.rotation.set(-Math.PI/2,car.yaw-(car.slip||0),0);markPose.scale.set(1,length,1);markPose.updateMatrix();marks.setMatrixAt(markAt%MARKS,markPose.matrix);markAt++;}marks.count=Math.min(MARKS,markAt);marks.instanceMatrix.needsUpdate=true;}

// --- Player, vehicles, city ---------------------------------------------------
const avatar=personModel('#f0c96b');scene.add(avatar.group);avatar.group.visible=false;
const vehicles=[];
function addVehicle({kind,color,hp=100,owned=null,x,z,yaw}){const spec=tuned(VEHICLES[kind],owned?.up),v={kind,color,hp,owned,spec,x,z,yaw,speed:0,steer:0,slip:0,hx:spec.hx,hz:spec.hz,model:vehicleModel(kind,color)};scene.add(v.model.group);vehicles.push(v);
 const strays=vehicles.filter(o=>!o.owned&&o!==car&&o!==v);if(strays.length>3)removeVehicle(strays[0]);return v;}
function removeVehicle(v){v.model.dispose();const i=vehicles.indexOf(v);if(i>=0)vehicles.splice(i,1);}
let car=null,walker=null,mode='driving',paused=false,menu=null,down=null,camMode=0,elapsed=0,lastRoad='',toastTimer,walkPhase=0,speech=null;
car=addVehicle({...state.owned[state.active],owned:state.owned[state.active],x:-2.5,z:16,yaw:Math.PI});
const wanted=new Wanted(),missions=new MissionRunner(),city=new CityWorld(scene,car,compact),police=new PoliceForce(scene,compact),stunts=new Stunts(),rivals=new Rivals(scene,label),scenery=new Scenery(scene,compact),life=new StreetLife(scene,compact),out=new OutScene(scene,compact),carParks=new ParkedCars(scene,compact),rooms=new RoomScene(scene),pad=new Pad();let obstacles=city.obstacles;
let punchAt=-9,hurtAt=-99,hornHeld=false,bankAt=0,ringAt=4,cooldown=0,offence=0,lastJunction=null,dialogQueue=[],dialogUntil=0,flooded=false;
let spicyUntil=-1,comboFlash=null,markTimer=0,smokeTimer=0,fovKick=0,peakStars=0,lastStars=0;const missed=new Map();
let trialWait=0,huntTimer=0,rumble=0,padDrive=null,padHorn=false,challenge=readChallenge(location.hash),photo=null,lastZone='',inside=null,trainHit=-9;
const alt=p=>(p.y||0)-(inside?0:groundHeight(p.x,p.z)),where=()=>inside?{x:inside.x,z:inside.z,yaw:inside.yaw,y:0,speed:walker.speed}:focus();
const walking=()=>mode==='walking',focus=()=>walking()?walker:car,frozen=()=>paused||menu||down||photo;

function toast(message){$('toast').textContent=message;$('toast').classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('visible'),3600);}
function showError(message){$('error').textContent=message;$('error').classList.remove('hidden');const reload=el('button','', 'আবার চেষ্টা করো');reload.onclick=()=>location.reload();$('error').appendChild(reload);}
function say(who,lines){dialogQueue.push(...lines.map(text=>({name:PEOPLE[who]?.name||who,text})));}
function runDialog(){if(elapsed<dialogUntil)return;const next=dialogQueue.shift();$('dialog').classList.toggle('hidden',!next);if(next){$('dialog-name').textContent=next.name;$('dialog-text').textContent=next.text;dialogUntil=elapsed+2.4+next.text.length*.045;}}
function clearKeys(){keys.clear();hornHeld=false;audio.horn(false);document.querySelectorAll('[data-key]').forEach(b=>b.classList.remove('active'));}
function pay(amount){state.money=Math.max(0,state.money+amount);if(amount>0)audio.cash();}
function crime(kind){const gained=wanted.crime(kind);police.alert();if(gained>0)toast(wanted.stars===1?'পুলিশ তোমাকে খুঁজছে!':'ওয়ান্টেড স্টার বেড়েছে!');}

/** Progress on today's challenge. */
function freshDaily(){if(state.daily?.day!==today())state.daily=newDaily(today(),state.found.length);}
function track(id,amount=1){freshDaily();const won=trackDaily(state.daily,id,amount);if(!won)return;pay(DAILY_CASH+(won.all?DAILY_BONUS:0));audio.good();toast(won.all?'আজকের তিন চ্যালেঞ্জই শেষ! পেলে '+money(DAILY_CASH+DAILY_BONUS):'চ্যালেঞ্জ শেষ: '+won.task.text(won.task.goal)+' · '+money(DAILY_CASH));save();}
function flash(text,bad=false){comboFlash={text,bad,until:elapsed+1.8};}

// --- Pause, panels ------------------------------------------------------------
function pause(value){if(photo)return;paused=value;clearKeys();$('pause-screen').classList.toggle('hidden',!paused);$('pause').textContent=paused?'▶':'Ⅱ';$('pause').setAttribute('aria-label',paused?'আবার চালাও':'বিরতি');armRestart(false);audio.hold(Boolean(frozen()));if(paused){save();$('resume').focus();}}
function openPanel(name){if(paused||down||photo)return;if(inside&&name!=='settings'){toast('আগে বাইরে এসো।');return;}menu=name;clearKeys();audio.hold(true);$('panel').classList.remove('hidden');renderPanel();$('panel-close').focus();}
function closePanel(){menu=null;$('panel').classList.add('hidden');audio.hold(paused);save();}
function row(title,detail,action,run,{disabled=false,color,initial}={}){const r=el('div','row');if(color){const d=el('span','dot',initial||'');d.style.background=color;r.append(d);}const text=el('div');text.append(el('b','',title),el('small','',detail));r.append(text);if(action){const b=el('button','',action);b.disabled=disabled;b.onclick=run;r.append(b);}return r;}
function renderPanel(){const body=$('panel-body');body.replaceChildren();if(menu==='phone'){$('panel-title').textContent='ফোন';phonePanel(body);}else if(menu==='modes'){$('panel-title').textContent='মোড ও রেকর্ড';modesPanel(body);}else if(menu==='metro'){$('panel-title').textContent='মেট্রো · '+money(state.money);metroPanel(body);}else if(menu==='vehicles'){$('panel-title').textContent='যেকোনো গাড়ি';vehiclesPanel(body);}else if(menu==='settings'){$('panel-title').textContent='সেটিংস';settingsPanel(body);}else{$('panel-title').textContent='মামুনের গ্যারেজ · '+money(state.money);garagePanel(body);}}
function phonePanel(body){
 const story=STORY[state.story];
 freshDaily();if(missions.mission){body.append(row('যেকোনো গাড়ি চালাও','মিশনের মাঝেও গাড়ি বদলানো যায়','দেখো',()=>switchPanel('vehicles')),el('h3','','এখন চলছে'),row(missions.mission.title,missions.objective(kindNow()),missions.mission.id==='survival'?'শেষ করো':'বাদ দাও',()=>{closePanel();if(endSurvival()){wanted.clear();police.clear();return;}trialWait=0;handle(missions.fail('মিশন বাদ দিয়েছ।'));}));return;}
 body.append(el('h3','','গাড়ি'),row('যেকোনো গাড়ি চালাও','সব গাড়ি ফ্রি, যখন খুশি। V চাপলেও খোলে।','দেখো',()=>switchPanel('vehicles')));
 body.append(el('h3','','গল্প'));
 if(story){const p=PEOPLE[story.giver];body.append(row(p.name+' · '+story.title,p.role+' · পুরস্কার '+money(story.reward),'কথা বলো',()=>{closePanel();begin(story);},{color:p.color,initial:[...new Intl.Segmenter('bn').segment(p.name)][0].segment,disabled:wanted.stars>0}));}
 else body.append(row('গল্প শেষ!','সব মিশন শেষ করেছ। এখন শহরটা তোমার।'));
 body.append(el('h3','','মোড'),row('টাইম ট্রায়াল ও পালাও!',challenge?'বন্ধুর চ্যালেঞ্জ অপেক্ষা করছে':'মেডেল জেতো, রেকর্ড ভাঙো, বন্ধুকে চ্যালেঞ্জ দাও','দেখো',()=>switchPanel('modes')));
 body.append(el('h3','','টুকটাক কাজ'));for(const [type,j]of Object.entries(JOBS))body.append(row(j.title,j.hint,'শুরু',()=>{closePanel();begin(makeJob(type,focus()));},{disabled:wanted.stars>0}));
 body.append(el('h3','','আজকের চ্যালেঞ্জ · প্রতিটি '+money(DAILY_CASH)));state.daily.ids.forEach((id,i)=>{const t=taskOf(id),n=state.daily.progress[i];body.append(row((n>=t.goal?'✓ ':'')+t.text(t.goal),n>=t.goal?'শেষ!':bn(Math.floor(n))+' / '+bn(t.goal)));});
 body.append(el('h3','','লুকানো জিনিস · '+bn(state.found.length)+' / '+bn(HIDDEN.length)));KEEPSAKES.forEach((k,n)=>{const all=HIDDEN.filter(h=>h.kind===n).length,got=state.found.filter(i=>HIDDEN[i].kind===n).length;body.append(row(k.name,bn(got)+' / '+bn(all)+(got===all?' · সেট পূর্ণ':''),null,null,{color:k.color}));});body.append(el('small','','ওভারব্রিজের ওপরে, পার্কে, মাঠে আর ফুটপাথে খোঁজো। কাছে গেলে ম্যাপে দেখা যায়।'));
 if(wanted.stars)body.append(el('small','','পুলিশের হাত থেকে বাঁচলে তবেই নতুন কাজ নেওয়া যাবে।'));
}
/** Every vehicle in the game, free, on the nearest road. */
function vehiclesPanel(body){
 const why=wanted.stars?'পুলিশ পিছনে থাকলে নতুন গাড়ি আসবে না।':missions.step?.type==='race'?'রেসের মাঝে গাড়ি বদলানো যাবে না।':'';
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
 body.append(row('গ্রাফিক্স',s.quality==='auto'?'গতি কমলে নিজে থেকেই হালকা হয়':'ছায়া আর ছবির সূক্ষ্মতা বদলায়',QUALITY[s.quality],()=>{s.quality=nextOption(QUALITY,s.quality);setQuality(LEVELS[s.quality]);redo();}),
  row('উৎসবের সাজ','বৈশাখে আলপনা আর নিশান, ঈদে আলো আর চাঁদ',FESTIVALS[s.festival],()=>{s.festival=nextOption(FESTIVALS,s.festival);dressCity();redo();}),
  row('FPS দেখাও','প্রতি সেকেন্ডে কত ছবি আঁকা হচ্ছে',s.fps?'চালু':'বন্ধ',()=>{s.fps=!s.fps;redo();}),
  row('গেমপ্যাড',pad.connected?'যুক্ত আছে':'লাগিয়ে যেকোনো বোতাম চাপো'),el('small','',PAD_HELP));
}
function dressCity(){scenery.dress(missions.mission?.festival||festivalFor(state.settings.festival));}
function garagePanel(body){
 const here=vehicles.find(v=>v.owned&&Math.hypot(v.x-place('garage').x,v.z-place('garage').z)<16)||null,redo=()=>{save();renderPanel();};
 if(here){const cost=repairCost(here.hp);body.append(el('h3','',here.spec.name),row('মেরামত',here.hp>=100?'গাড়ি একদম ঠিক আছে':'অবস্থা '+bn(Math.round(here.hp))+'%',money(cost),()=>{pay(-cost);here.hp=here.owned.hp=100;redo();},{disabled:cost===0||state.money<cost}));
  body.append(row('রং বদলাও','৳৩০০। রং বদলালে পুলিশ আর চিনতে পারে না।'));const list=el('div','paints');for(const c of state.found.length>=HIDDEN.length?[...PAINTS,GOLD]:PAINTS){const b=el('button',c===here.color?'current':'');b.style.background=c;b.setAttribute('aria-label','রং '+c);b.disabled=c===here.color||state.money<300;b.onclick=()=>{pay(-300);here.color=here.owned.color=c;here.model.dispose();here.model=vehicleModel(here.kind,c);scene.add(here.model.group);if(wanted.stars&&!lastSeen){wanted.clear();police.clear();}syncMode();redo();};list.append(b);}body.append(list);
  body.append(el('h3','','আপগ্রেড · '+here.spec.name));const up=here.owned.up||newUpgrades();for(const [k,u]of Object.entries(UPGRADES)){const level=up[k],price=upgradeCost(here.spec.price,level),top=level>=MAX_LEVEL;body.append(row(u.name+' '+'●'.repeat(level)+'○'.repeat(MAX_LEVEL-level),u.hint,top?'সর্বোচ্চ':money(price),()=>{pay(-price);here.owned.up={...up,[k]:level+1};here.spec=tuned(VEHICLES[here.kind],here.owned.up);audio.good();redo();},{disabled:top||state.money<price}));}}
 body.append(el('h3','','তোমার গাড়ি'));state.owned.forEach((o,i)=>{const out=vehicles.find(v=>v.owned===o);body.append(row(VEHICLES[o.kind].name,'অবস্থা '+bn(Math.round(o.hp))+'%',out===car&&!walking()?'চালাচ্ছ':'বের করো',()=>{takeOut(i);closePanel();},{disabled:out===car&&!walking(),color:o.color}));});
 body.append(el('h3','','কেনো'));const full=state.owned.length>=8;for(const [kind,s]of Object.entries(VEHICLES))if(s.price)body.append(row(s.name,'সর্বোচ্চ '+bn(Math.round(s.max*3.6))+' কিমি/ঘণ্টা'+(full?' · গ্যারেজ ভরা':''),money(s.price),()=>{pay(-s.price);state.owned.push({kind,color:s.color,hp:100});takeOut(state.owned.length-1);redo();toast(s.name+' এখন তোমার!');},{disabled:full||state.money<s.price}));
}
/** Bring an owned vehicle out beside the garage and make it the current one. */
function takeOut(i){const o=state.owned[i],g=place('garage');state.active=i;if(!walking()&&car.owned!==o)leaveSeat(g.x+5.6,g.z);for(const v of [...vehicles])if(v.owned&&v!==car)removeVehicle(v);const old=vehicles.find(v=>v.owned===o);if(old)removeVehicle(old);if(car?.owned&&vehicles.includes(car))removeVehicle(car);if(o.hp<30)o.hp=30;car=addVehicle({...o,owned:o,x:g.x-1.5,z:g.z-3,yaw:0});syncMode();}
function leaveSeat(x,z){walker={x,z,y:.22,yaw:car.yaw,speed:0,vy:0};mode='walking';}

// --- Missions -----------------------------------------------------------------
const kindNow=()=>walking()?null:car.kind;
const context=()=>{const p=focus();return {x:p.x,z:p.z,speed:p.speed,kind:kindNow(),stars:wanted.stars};};
/** Races need a vehicle: a lent rickshaw, whatever is beside you, or your own car. */
function mount(job){
 const p=focus();if(job==='rickshaw'){if(kindNow()==='rickshaw')return;if(!walking())car.speed=0;car=addVehicle({kind:'rickshaw',color:'#c94f7c',x:p.x,z:p.z,yaw:0});}
 else if(walking()){if(!vehicles.includes(car)||car.hp<=0||Math.hypot(car.x-p.x,car.z-p.z)>30){const own=vehicles.find(v=>v.owned),o=state.owned[state.active];car=own||addVehicle({...o,owned:o,x:p.x,z:p.z,yaw:0});}}
 else return;
 mode='driving';walker=null;clearKeys();
}
/** Hand over a job vehicle on the nearest road, clear of whatever stands there. */
function lend(kind){
 if(kindNow()===kind)return;const p=focus();if(!walking())car.speed=0;car=addVehicle({kind,color:VEHICLES[kind].color,x:p.x,z:p.z,yaw:0});mode='driving';walker=null;clearKeys();toRoad();if(sideOf(car)!=='city')return;
 const axis=Math.abs(Math.cos(car.yaw))>.7?'z':'x',step=car[axis]>0?-9:9;for(let n=0;n<4&&vehicles.some(v=>v!==car&&Math.hypot(v.x-car.x,v.z-car.z)<v.hz+car.hz+1);n++)car[axis]+=step;
 clearAround(car,12);updateCamera(1,true);
}
function clearAround(p,radius){for(const a of city.actors)if(Math.hypot(a.pose.x-p.x,a.pose.z-p.z)<radius)city.spawn(a,car,true);}
/** Some missions leave their vehicle waiting for you; keep one there until it is taken. */
function parkLoan(){const s=missions.step;if(s?.type!=='get'||s.x===undefined||vehicles.some(v=>v.kind===s.kind&&v.hp>0&&Math.hypot(v.x-s.x,v.z-s.z)<12))return;clearAround(s,7);addVehicle({kind:s.kind,color:VEHICLES[s.kind].color,x:s.x,z:s.z,yaw:0});syncMode();}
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
function begin(mission){if(JOBS[mission.job]?.lend)lend(JOBS[mission.job].lend);if(mission.steps[0].type==='race'||mission.id==='survival')mount(mission.job);if(mission.id==='survival'&&car.hp<30){car.hp=30;if(car.owned)car.owned.hp=30;}if(mission.lines)say(mission.giver,mission.lines);if(mission.clock!==undefined)state.clock=mission.clock;if(mission.rain){sky.setRain(true,260);sky.wet=Math.max(sky.wet,.7);}missions.start(mission,context());if(missions.step?.type==='race')startRace();parkLoan();dressCity();toast(mission.title+' শুরু!');}
function handle(events){for(const e of events){
 if(e.type==='heat'){wanted.raise(e.stars);police.alert();if(missions.mission?.id==='survival'&&e.stars>2)toast('পুলিশ আরও বাড়ল! '+'★'.repeat(e.stars));}
 else if(e.type==='lap')finishTrial(e.time,e.circuit);
 else if(e.type==='step'){audio.tone(880,.2,.15,'triangle');if(missions.step?.type==='race')startRace();}
 else if(e.type==='checkpoint'){audio.tone(1040,.18,.16,'triangle');toast('চেকপয়েন্ট! বাকি '+bn(e.left)+'টি');}
 else if(e.type==='person'&&e.way==='out'){client.group.position.set(e.x+5.4,.22,e.z);client.group.visible=true;client.until=elapsed+8;}
 else if(e.type==='person')client.group.visible=false;
 else if(e.type==='done'&&e.mission.id==='trial')continue;
 else if(e.type==='done'){const reward=e.reward??e.mission.reward;pay(reward);if(e.mission.id==='job'){state.jobs++;track('job');}else{state.story++;ringAt=elapsed+14;if(e.mission.outro)say(e.mission.giver,[e.mission.outro]);}audio.good();toast(e.mission.title+(e.place?': '+PLACE[e.place-1]+'! ':' শেষ! ')+'পেলে '+money(reward));client.until=client.until||0;save();}
 else if(e.type==='fail'){audio.bad();rivals.end();client.group.visible=false;dialogQueue.length=0;toast('মিশন ব্যর্থ: '+e.reason);}
}}

// --- Getting in and out, police, hospital ------------------------------------
function syncMode(){const w=walking();avatar.group.visible=w;for(const v of vehicles)if(v.model.driver)v.model.driver.group.visible=v===car&&!w;document.body.classList.toggle('walking',w);$('mode-label').textContent=w?'পায়ে হাঁটা':car.spec.name;$('car-name').textContent=w?'পায়ে হেঁটে':car.spec.name;$('drive-label').textContent=w?'হাঁটো':'চালাও';$('brake-label').textContent=w?'দৌড়াও':'ব্রেক';$('accelerate-label').textContent=w?'সামনে':'চালাও';$('action').textContent=$('action-label').textContent=w?'ঘুসি':'হর্ন';$('action-key').textContent=w?'X':'H';$('vehicle-hp').style.visibility=w?'hidden':'visible';$('game').dataset.mode=mode;$('game').dataset.vehicle=w?'':car.kind;}
const solids=()=>obstacles.concat(vehicles.filter(v=>v!==car||walking()).map(vehicleBounds));
function reachable(){
 const parked=vehicles.map(v=>({v,d:Math.max(0,Math.hypot(v.x-walker.x,v.z-walker.z)-Math.max(0,v.hz-2.15))})).filter(o=>o.d<3.5).sort((a,b)=>a.d-b.d)[0];if(alt(walker)>1)return null;if(parked)return {v:parked.v,name:parked.v.spec.name};
 const unit=police.units.find(u=>u.foot&&Math.hypot(u.x-walker.x,u.z-walker.z)<3.4);if(unit)return {unit,name:VEHICLES[unit.rab?'rab':'police'].name};
 const lot=carParks.nearest(walker.x,walker.z,3.2);if(lot)return {actor:lot,lot,name:VEHICLES[lot.kind].name};
 const actor=city.nearestVehicle(walker.x,walker.z,3.7);return actor?{actor,name:VEHICLES[actor.kind].name}:null;
}
const doorHere=()=>{if(!walking()||inside||alt(walker)>1)return null;const list=sideOf(walker)==='city'?city.doors:LAND.doors;return list.find(d=>Math.hypot(d.x-walker.x,d.z-walker.z)<1.7)||null;};
/** Go through a door into its room, unless the police are watching. */
function enter(d){
 if(wanted.stars&&police.nearest(walker)<30){toast('পুলিশ দেখছে! আগে চোখের আড়ালে যাও।');return;}
 const room=rooms.open(d.room,d.seed);inside={...d,name:d.site?SITES[d.site]:ROOM_NAMES[d.room]};walker={x:ROOM.x+room.entry.x,z:ROOM.z+room.entry.z,y:0,yaw:0,speed:0,vy:0};clearKeys();speech=null;audio.tone(240,.12,.12,'square');obstacles=rooms.obstacles();updateCamera(1,true);toast(inside.name+(wanted.stars?' · লুকিয়ে থাকলে স্টার কমবে':''));
}
function leave(){const d=inside;inside=null;rooms.close();walker={x:d.x,z:d.z,y:groundHeight(d.x,d.z)+(sideOf(d)==='city'?.22:.02),yaw:d.yaw,speed:0,vy:0};obstacles=city.obstacles;clearKeys();audio.tone(200,.12,.12,'square');updateCamera(1,true);}
const deedHere=()=>rooms.room?.spots.find(s=>Math.hypot(s.x+ROOM.x-walker.x,s.z+ROOM.z-walker.z)<1.25)||null,atExit=()=>walker.z-ROOM.z<rooms.room.entry.z+1.1&&Math.abs(walker.x-ROOM.x)<1.6;
function act(deed){
 const d=DEEDS[deed];if(state.money<d.cost){toast('টাকা কম। লাগবে '+money(d.cost));return;}if(d.cost)pay(-d.cost);if(d.health)state.health=Math.min(100,state.health+d.health);if(d.nitro)stunts.charge(d.nitro);
 if(d.minutes){if(missions.time!==null){toast('মিশনের সময় চলছে, এখন না।');if(d.cost)pay(d.cost);return;}state.clock=(state.clock+d.minutes)%DAY_MINUTES;}['snack','drink','meal'].includes(deed)?audio.munch():audio.tone(660,.18,.12,'triangle');toast(d.said);save();
}
function interact(force=false){if(frozen())return;if(inside){const s=deedHere();if(s)act(s.deed);else if(atExit())leave();return;}force=force===true;
 if(!walking()){
  if(Math.abs(car.speed)>1.2){toast('আগে ব্রেক করে থামো।');return;}
  const p=exitCar(car,obstacles.concat(city.dynamic,vehicles.filter(v=>v!==car).map(carObstacle)));if(!p){toast('পাশে জায়গা নেই। একটু সরিয়ে নাও।');return;}
  car.speed=0;car.slip=0;walker={...p,vy:0};mode='walking';clearKeys();syncMode();updateCamera(1,true);return;
 }
 const near=reachable();
 if(near){
  if(near.v)car=near.v;
  else if(near.unit&&!force){toast('পুলিশ গাড়ি ধার দেয় না। জোর করে নিতে T চাপো।');return;}
  else if(near.actor&&!force&&wanted.stars){toast('পুলিশ পিছনে, কেউ গাড়ি দেবে না। জোর করে নিতে T চাপো।');return;}
  else if(near.actor&&!force&&state.money<fare(near.actor.kind)){toast('ভাড়া '+money(fare(near.actor.kind))+' লাগবে। ফোন থেকে ফ্রি গাড়িও নিতে পারো।');return;}
  else if(near.unit){const u=near.unit;const at={x:u.x,z:u.z,yaw:u.yaw};police.remove(u);const kind=u.rab?'rab':'police';car=addVehicle({kind,color:VEHICLES[kind].color,...at});crime('stealPolice');}
  else{const t=near.lot?carParks.take(near.lot):city.takeVehicle(near.actor,walker);car=addVehicle({kind:t.kind,color:t.color,x:t.x,z:t.z,yaw:t.yaw});if(force)crime('steal');else{const cost=fare(t.kind);pay(-cost);if(t.driver)t.driver.flee=null,city.rejoin(t.driver);toast(t.kind&&VEHICLES[t.kind].name+' ধার নিলে। ভাড়া '+money(cost));}if(t.driver&&state.speech)talk(t.driver,'চালক',!force?['নেন ভাই, সাবধানে চালায়েন!','ঠিক আছে, ঘুরে আসেন।','তেল কিন্তু ভরে দিয়েন!']:['আরে! আমার গাড়ি! ধরো ওকে!','ভাই, এইটা কী করলেন!','পুলিশ! পুলিশ ডাকো!']);}
  mode='driving';walker=null;car.speed=0;clearKeys();syncMode();updateCamera(1,true);if(car.hp<=0)toast('গাড়িটা নষ্ট। অন্য একটা নাও।');return;
 }
 const door=doorHere();if(door){enter(door);return;}
 if(!usePlace(true))snack();
}
function snack(){const s=life.seller(focus());if(!s||frozen())return false;if(state.money<SNACK)toast('টাকা কম। লাগবে '+money(SNACK));else{pay(-SNACK);state.health=Math.min(100,state.health+SNACK_HEALTH);audio.munch();toast('ঝাল ঝাল ঝালমুড়ি! মন ভালো হয়ে গেল।');}return true;}
function placeHere(){const p=focus();return PLACES.find(q=>Math.hypot(p.x-q.x,p.z-q.z)<5.5&&Math.abs(p.speed)<3&&!inside&&alt(p)<1)||null;}
function usePlace(){const p=placeHere();if(!p||frozen())return false;
 if(p.id==='garage'){openPanel('garage');return true;}
 if(p.id==='pump'){if(walking()){toast('গাড়ি নিয়ে এসো, তেল ভরে দিই।');return true;}if(state.money<150)toast('টাকা কম। লাগবে '+money(150));else{pay(-150);stunts.nitro=1;car.hp=Math.min(100,car.hp+35);if(car.owned)car.owned.hp=car.hp;audio.good();toast('ট্যাংক ফুল! নাইট্রো ভরেছে, গাড়িও একটু সারানো হলো।');}return true;}
 if(p.id==='metro'){openPanel('metro');return true;}
 if(p.id==='tea'||p.id==='hospital'){const cost=p.id==='tea'?50:200,gain=p.id==='tea'?40:100;if(state.health>=100)toast('তুমি একদম সুস্থ আছ।');else if(state.money<cost)toast('টাকা কম। লাগবে '+money(cost));else{pay(-cost);state.health=Math.min(100,state.health+gain);toast(p.id==='tea'?'এক কাপ চা আর বিস্কুট। শরীর চাঙ্গা!':'চিকিৎসা হয়ে গেছে।');}return true;}
 if(p.id==='fuchka'){if(state.money<80)toast('টাকা কম। লাগবে '+money(80));else{pay(-80);state.health=Math.min(100,state.health+15);stunts.nitro=1;spicyUntil=elapsed+60;audio.munch();toast('উফ কী ঝাল! নাইট্রো ফুল, ৬০ সেকেন্ড তাড়াতাড়ি ভরবে।');track('fuchka');}return true;}
 toast(wanted.stars?'নিজে থেকেই থানায়? সাহস আছে!':'থানা। আইন মেনে চলো।');return true;}
/** Busted or badly hurt: a short screen, then back on your feet beside your own car. */
function knockOut(kind){if(down)return;clearKeys();stunts.clearChain();trialWait=0;const cost=endSurvival()?0:kind==='police'?fineFor(wanted.stars,state.money):hospitalBill(state.money);handle(missions.fail(kind==='police'?'পুলিশ ধরে ফেলেছে।':'তুমি আহত হয়েছ।'));down={kind,until:performance.now()+3300};$('down-title').textContent=kind==='police'?'ধরা পড়েছ!':'আহত!';$('down-text').textContent=cost===0?'এবার কোনো টাকা কাটেনি।':(kind==='police'?'জরিমানা ':'হাসপাতালের বিল ')+money(cost);$('down-screen').classList.remove('hidden');state.money-=cost;$('hurt').style.opacity=0;}
function recover(){if(inside){inside=null;rooms.close();}const p=place(down.kind==='police'?'police':'hospital');down=null;$('down-screen').classList.add('hidden');wanted.clear();police.clear();peakStars=lastStars=0;state.health=100;for(const v of [...vehicles])removeVehicle(v);const o=state.owned[state.active];if(o.hp<40)o.hp=40;car=addVehicle({...o,owned:o,x:p.x-1.5,z:p.z-6,yaw:0});walker={x:p.x+5.2,z:p.z,y:.22,yaw:-Math.PI/2,speed:0,vy:0};mode='walking';city.updateDistrict(p.x,p.z);city.resetPopulation(walker);obstacles=city.obstacles;lastSeen=false;syncMode();updateCamera(1,true);save();}
/** Put the current vehicle upright on the nearest road, or bring your own car to you. */
function toRoad(){if(frozen()||inside)return;const p=focus();if(walking()&&wanted.stars){toast('পুলিশের সামনে গাড়ি আনানো যাবে না।');return;}
 if(walking()&&!car.owned){const own=vehicles.find(v=>v.owned);if(own)car=own;else{const o=state.owned[state.active];car=addVehicle({...o,owned:o,x:p.x,z:p.z,yaw:0});}}
 car.toss=car.knock=null;car.abs=undefined;const side=sideOf(p);if(side==='west'||side==='east'){const r=nearestOutroad(p),off=walking()?3.2:2;Object.assign(car,{x:r.x+Math.cos(r.yaw)*off,z:r.z-Math.sin(r.yaw)*off,yaw:r.yaw,speed:0,steer:0,slip:0});stunts.clearChain();syncMode();updateCamera(1,true);toast(walking()?'তোমার গাড়ি কাছের রাস্তায়।':'গাড়ি রাস্তায় ফিরেছে।');return;}
 const ix=roadIndex(p.x),iz=roadIndex(p.z),alongZ=Math.abs(p.x-ROAD_CENTERS[ix])<=Math.abs(p.z-ROAD_CENTERS[iz]);
 if(alongZ)Object.assign(car,{x:ROAD_CENTERS[ix]+(walking()?6:2.7),z:Math.max(WORLD_MIN+6,Math.min(WORLD_MAX-6,p.z)),yaw:0});else Object.assign(car,{x:Math.max(WORLD_MIN+6,Math.min(WORLD_MAX-6,p.x)),z:ROAD_CENTERS[iz]-(walking()?6:2.7),yaw:Math.PI/2});
 car.speed=0;car.steer=0;car.slip=0;stunts.clearChain();syncMode();updateCamera(1,true);toast(walking()?'তোমার গাড়ি কাছের রাস্তায়।':'গাড়ি রাস্তায় ফিরেছে।');}
function action(){if(frozen()||inside)return;audio.unlock();if(walking()&&look.used)walker.yaw=look.heading;
 if(!walking()){if(car.spec.sound==='bell')audio.bell();else hornHeld=true;const n=city.actors.filter(a=>a.kind==='person'&&!a.flee&&!a.fight&&!a.crash&&Math.hypot(a.pose.x-car.x-Math.sin(car.yaw)*7,a.pose.z-car.z-Math.cos(car.yaw)*7)<5);for(const a of n)a.flee={until:city.time+1.6,x:car.x,z:car.z};return;}
 if(elapsed-punchAt<.42)return;punchAt=elapsed;const officer=police.punch(walker.x,walker.z,walker.yaw),hit=officer||city.punch(walker.x,walker.z,walker.yaw);audio.punch(Boolean(hit));
 if(officer)crime('police');else if(hit){crime('punch');if(state.speech&&!hit.down)talk(hit.actor,'পথচারী',hit.actor.fight?['আয়, দেখি কত জোর!','আমাকে চিনিস?']:['ও মাগো! বাঁচাও!','ভাই, মারেন কেন?']);}}
function armRestart(on){$('restart').dataset.armed=on?'1':'';$('restart').textContent=on?'নিশ্চিত? আবার চাপলে সব মুছবে':'সব মুছে নতুন খেলা';}
function restart(){if(!$('restart').dataset.armed){armRestart(true);return;}const {sound,speech:talkOn,settings}=state;Object.assign(state,newSave(),{sound,speech:talkOn,settings});missions.stop();trialWait=0;if(inside){inside=null;rooms.close();}rivals.clear();stunts.clearChain();stunts.nitro=.6;spicyUntil=-1;peakStars=lastStars=0;freshDaily();dialogQueue.length=0;client.group.visible=false;for(const p of landmarks){p.visited=false;p.ring.visible=p.gem.visible=true;}wanted.clear();police.clear();sky.setRain(false,100);sky.wet=0;for(const v of [...vehicles])removeVehicle(v);const o=state.owned[0];car=addVehicle({...o,owned:o,x:-2.5,z:16,yaw:Math.PI});walker=null;mode='driving';city.updateDistrict(car.x,car.z);city.resetPopulation(car);obstacles=city.obstacles;ringAt=elapsed+4;syncMode();updateCamera(1,true);save();pause(false);}

// --- Input --------------------------------------------------------------------
$('pause').onclick=()=>pause(!paused);$('resume').onclick=()=>pause(false);$('settings-open').onclick=()=>{pause(false);openPanel('settings');};$('restart').onclick=restart;$('reset').onclick=toRoad;$('interact').onclick=()=>interact();$('force').onclick=()=>interact(true);$('photo-open').onclick=()=>{pause(false);openPhoto();};$('phone').onclick=()=>menu?closePanel():openPanel('phone');$('panel-close').onclick=closePanel;$('panel').onclick=e=>{if(e.target===$('panel'))closePanel();};
function toggleSound(){state.sound=!state.sound;audio.setOn(state.sound);if(state.sound)audio.unlock();toggles();save();}
$('sound-quick').onclick=toggleSound;$('camera-touch').onclick=()=>{pause(false);$('camera').click();};$('reset-touch').onclick=()=>{pause(false);toRoad();};document.body.classList.toggle('touch',compact);if(compact)$('map').onclick=()=>$('map-toggle').click();
function toggles(){$('sound-toggle').textContent=state.sound?'শব্দ চালু':'শব্দ বন্ধ';$('sound-toggle').setAttribute('aria-pressed',String(state.sound));$('sound-quick').textContent=state.sound?'শব্দ চালু':'শব্দ বন্ধ';$('sound-quick').setAttribute('aria-pressed',String(state.sound));$('dialogue-toggle').textContent=state.speech?'কথা চালু':'কথা বন্ধ';$('dialogue-toggle').setAttribute('aria-pressed',String(state.speech));}
$('sound-toggle').onclick=toggleSound;$('dialogue-toggle').onclick=()=>{state.speech=!state.speech;if(!state.speech)speech=null;toggles();save();};
$('camera').onclick=()=>{camMode=(camMode+1)%3;toast(['পেছন থেকে দেখা','উঁচু থেকে দেখা','কাছ থেকে দেখা'][camMode]);updateCamera(1,true);};
$('action').addEventListener('pointerdown',e=>{e.preventDefault();$('action').setPointerCapture(e.pointerId);action();});for(const n of ['pointerup','pointercancel','lostpointercapture'])$('action').addEventListener(n,()=>hornHeld=false);
// --- Mouse look ---------------------------------------------------------------
// The browser only hides the pointer after a key or click, so it is held from the first one on. Until then moving the mouse over the game already turns the view.
const view3d=renderer.domElement,held=()=>document.pointerLockElement===view3d;let letGo=false,refused=0,everHeld=false,cannotHold=compact||!view3d.requestPointerLock;
function hold(){if(cannotHold||held()||frozen()||document.hidden)return;try{view3d.requestPointerLock()?.catch?.(()=>{});}catch{/* needs another click */}}
window.addEventListener('pointermove',e=>{if(compact||e.pointerType!=='mouse'||frozen()||!held()&&e.target!==view3d)return;look.move(e.movementX||0,e.movementY||0);});
view3d.addEventListener('pointerdown',e=>{if(photo||e.pointerType!=='mouse')return;if(!cannotHold&&!held())hold();else if(walking())action();});
document.addEventListener('pointerlockchange',()=>{document.body.classList.toggle('looking',held());if(held()){everHeld=true;return;}const ours=letGo;letGo=false;if(!ours&&!frozen())pause(true);});
document.addEventListener('pointerlockerror',()=>{if(!everHeld&&++refused>2)cannotHold=true;});
/** Give the pointer back whenever a menu, the photo camera or a message needs it. */
function freePointer(){if(held()&&frozen()&&!letGo){letGo=true;document.exitPointerLock();}}
const bindings={KeyW:'ArrowUp',KeyS:'ArrowDown',KeyA:'ArrowLeft',KeyD:'ArrowRight'};
window.addEventListener('keydown',e=>{audio.unlock();const k=bindings[e.code]||e.code;
 if(photo){if(e.code==='Escape'||e.code==='KeyO'){if(!e.repeat)closePhoto();}else if(e.code==='Enter'||e.code==='Space'){if(!e.repeat&&e.target.tagName!=='BUTTON'){e.preventDefault();takePhoto();}}else keys.add(k);return;}
 if(e.code==='Escape'){if(!e.repeat){if(menu)closePanel();else pause(!paused);}return;}
 if(menu){if(e.code==='KeyP'&&!e.repeat)closePanel();return;}if(paused)return;
 if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','ShiftLeft','ShiftRight','KeyN'].includes(k)){e.preventDefault();if(!down)keys.add(k);}
 if(e.repeat)return;const act={KeyR:toRoad,KeyC:()=>$('camera').click(),KeyE:()=>interact(),KeyF:()=>interact(),KeyT:()=>{if(walking())interact(true);},KeyV:()=>openPanel('vehicles'),KeyO:openPhoto,KeyP:()=>openPanel('phone'),KeyQ:toggleSound,KeyH:()=>{if(!walking())action();},KeyX:()=>{if(walking())action();},KeyM:()=>$('map-toggle').click()}[e.code];act?.();});
window.addEventListener('keyup',e=>{keys.delete(bindings[e.code]||e.code);if(e.code==='KeyH')hornHeld=false;});window.addEventListener('pointerdown',()=>audio.unlock());window.addEventListener('blur',()=>pause(true));document.addEventListener('visibilitychange',()=>{if(document.hidden)pause(true);});window.addEventListener('pagehide',save);
for(const b of document.querySelectorAll('[data-key]')){b.addEventListener('pointerdown',e=>{e.preventDefault();if(frozen())return;b.setPointerCapture(e.pointerId);keys.add(b.dataset.key);b.classList.add('active');});const release=()=>{keys.delete(b.dataset.key);b.classList.remove('active');};b.addEventListener('pointerup',release);b.addEventListener('pointercancel',release);b.addEventListener('lostpointercapture',release);b.addEventListener('contextmenu',e=>e.preventDefault());}
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,RATIOS[level]));});
window.addEventListener('gamepadconnected',()=>toast('গেমপ্যাড যুক্ত হয়েছে। বোতামের তালিকা সেটিংসে আছে।'));
// A thumb can slide from one steering button to the other without lifting.
for(const b of document.querySelectorAll('[data-key=ArrowLeft],[data-key=ArrowRight]'))b.addEventListener('pointermove',e=>{if(!b.hasPointerCapture(e.pointerId)||frozen())return;const other=document.querySelector(b.dataset.key==='ArrowLeft'?'[data-key=ArrowRight]':'[data-key=ArrowLeft]'),r=other.getBoundingClientRect(),over=b.dataset.key==='ArrowLeft'?e.clientX>r.left:e.clientX<r.right,[on,off]=over?[other,b]:[b,other];keys.add(on.dataset.key);keys.delete(off.dataset.key);on.classList.add('active');off.classList.remove('active');});
for(const n of ['pointerup','pointercancel'])for(const b of document.querySelectorAll('[data-key=ArrowLeft],[data-key=ArrowRight]'))b.addEventListener(n,()=>{for(const k of ['ArrowLeft','ArrowRight']){keys.delete(k);document.querySelector('[data-key='+k+']').classList.remove('active');}});
window.addEventListener('hashchange',()=>{challenge=readChallenge(location.hash);if(challenge)toast('চ্যালেঞ্জ: '+challengeText());});renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();pause(true);showError('3D প্রদর্শন বন্ধ হয়ে গেছে। আবার চেষ্টা করো।');});

// --- Photo mode ---------------------------------------------------------------
const touches=new Map();
function openPhoto(){if(frozen())return;if(inside){toast('আগে বাইরে এসো।');return;}clearKeys();const p=focus();photo=newPhoto(p.yaw,walking()?0:Math.max(0,car.hz-2.15));audio.hold(true);document.body.classList.add('photo');for(const v of vehicles)v.model.group.visible=true;$('photo-bar').classList.remove('hidden');$('photo-shot').focus({preventScroll:true});}
function closePhoto(){if(!photo)return;photo=null;touches.clear();clearKeys();document.body.classList.remove('photo');$('photo-bar').classList.add('hidden');audio.hold(false);document.activeElement?.blur();updateCamera(1,true);}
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
 if(!photo)return;const ratio=renderer.getPixelRatio(),shown=tags.map(t=>t.visible);tags.forEach(t=>t.visible=false);beacon.visible=false;renderer.setPixelRatio(Math.min(2,2600/innerWidth));renderer.render(scene,camera);
 const c=document.createElement('canvas'),from=renderer.domElement;c.width=from.width;c.height=from.height;c.getContext('2d').drawImage(from,0,0);renderer.setPixelRatio(ratio);tags.forEach((t,n)=>t.visible=shown[n]);renderer.render(scene,camera);
 $('photo-flash').classList.remove('go');void $('photo-flash').offsetWidth;$('photo-flash').classList.add('go');
 c.toBlob(blob=>{if(!blob){toast('ছবি সেভ করা গেল না।');return;}const a=document.createElement('a'),now=new Date(),two=n=>String(n).padStart(2,'0');a.href=URL.createObjectURL(blob);a.download='dhaka-drive-'+today(now)+'-'+two(now.getHours())+two(now.getMinutes())+two(now.getSeconds())+'.jpg';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),20000);toast('ছবি সেভ হয়েছে। ডাউনলোড ফোল্ডারে দেখো।');},'image/jpeg',.93);
}
$('photo-shot').onclick=takePhoto;$('photo-close').onclick=closePhoto;
{const view=renderer.domElement;view.style.touchAction='none';
 view.addEventListener('pointerdown',e=>{if(!photo)return;view.setPointerCapture(e.pointerId);touches.set(e.pointerId,{x:e.clientX,y:e.clientY});});
 view.addEventListener('pointermove',e=>{const t=touches.get(e.pointerId);if(!photo||!t)return;const dx=e.clientX-t.x,dy=e.clientY-t.y,other=[...touches].find(([id])=>id!==e.pointerId)?.[1];if(other){const was=Math.hypot(t.x-other.x,t.y-other.y),now=Math.hypot(e.clientX-other.x,e.clientY-other.y);if(now>5)photo=movePhoto(photo,{zoom:was/now});}else photo=movePhoto(photo,{turn:-dx*.006,tilt:dy*.005});t.x=e.clientX;t.y=e.clientY;});
 for(const n of ['pointerup','pointercancel'])view.addEventListener(n,e=>touches.delete(e.pointerId));
 view.addEventListener('wheel',e=>{if(!photo)return;e.preventDefault();photo=movePhoto(photo,{zoom:Math.exp(e.deltaY*.001)});},{passive:false});}

// --- Drawing ------------------------------------------------------------------
const look=new Look(),SEE_PAST=new Set(['water','stairs','gate','works','island','tree','post','cow','seller']);let lookWalking=false;
const camTarget=new THREE.Vector3(),desiredCam=new THREE.Vector3(),desiredTarget=new THREE.Vector3(),projected=new THREE.Vector3();
function syncModels(dt){for(const v of vehicles){const hill=sideOf(v)==='west',thrown=v.toss?tossPose(v.toss,v.kind==='bus'?2.9:1.65):null,ground=v.abs??groundHeight(v.x,v.z),flying=ground>groundHeight(v.x,v.z)+.1;v.model.group.rotation.order='YXZ';if(hill&&!flying){v.pitch=-Math.atan(gradeAt(v.x,v.z,v.yaw));v.bank=Math.atan(gradeAt(v.x,v.z,v.yaw+Math.PI/2));}else if(!hill)v.pitch=v.bank=0;v.model.group.position.set(v.x,ground+(thrown?.y||0),v.z);v.model.group.rotation.set((v.pitch||0)+(thrown?.pitch||0),v.yaw,(v.bank||0)+(thrown?.roll||0)-(v.steer||0)*Math.min(Math.abs(v.speed)/19,1)*(v.kind==='bike'?.3:v.kind==='moto'?.42:.045));v.model.wheels.forEach(w=>w.rotation.x+=v.speed*dt/.4);if(v.model.lamps){const on=v===car&&!walking(),beat=Math.floor(elapsed*2.6)%2;v.model.lamps[0].material.color.set(on&&beat?'#ff4a3d':'#6b2623');v.model.lamps[1].material.color.set(on&&!beat?'#4a8cff':'#23406e');}}
 if(walker){avatar.group.position.set(walker.x,walker.y,walker.z);const fall=walker.toss?tossPose(walker.toss,.36):null;avatar.group.rotation.order='YXZ';avatar.group.rotation.set(0,walker.yaw,fall?fall.roll:0);if(fall)avatar.group.position.y+=fall.y;walkPhase+=Math.abs(walker.speed)*dt*3.3;avatar.legs.forEach((l,i)=>l.rotation.x=walker.speed?Math.sin(walkPhase+i*Math.PI)*.53:0);const swing=Math.max(0,1-(elapsed-punchAt)/.3);avatar.arms.forEach((a,i)=>a.rotation.x=(walker.speed?-Math.sin(walkPhase+i*Math.PI)*.43:0)-(i===0?Math.sin(swing*Math.PI)*1.7:0));}
 for(const m of puffs){if(m.life<=0){m.visible=false;continue;}m.life-=dt*(m.fast||.8);m.position.y+=dt*(m.fast?.7:1.5);m.scale.setScalar(1.9-m.life);m.material.opacity=Math.max(0,m.life)*(m.fast?.26:.45);}
 if(!walking()&&car.hp<30&&dt&&Math.random()<dt*7){const m=puffs.find(p=>p.life<=0);if(m){m.life=1;m.fast=0;m.material.color.set('#4b5250');m.visible=true;m.position.set(car.x+Math.sin(car.yaw)*car.hz*.75,1.1+groundHeight(car.x,car.z),car.z+Math.cos(car.yaw)*car.hz*.75);}}
 const sliding=!walking()&&isDrifting(car);if(sliding&&dt){smokeTimer-=dt;if(smokeTimer<=0){smokeTimer=.07;const m=puffs.find(p=>p.life<=0);if(m){m.life=1;m.fast=1.7;m.material.color.set('#d5dbd6');m.visible=true;const s=Math.random()<.5?-1:1;m.position.set(car.x-Math.sin(car.yaw)*car.hz*.6+Math.cos(car.yaw)*s*car.hx,.45+groundHeight(car.x,car.z),car.z-Math.cos(car.yaw)*car.hz*.6-Math.sin(car.yaw)*s*car.hx);}}
  markTimer+=dt*Math.abs(car.speed);if(markTimer>.8){layMarks(Math.min(2.2,markTimer+.25));markTimer=0;}}
 for(const f of flames){f.visible=!walking()&&stunts.burning;if(f.visible){const w=f.side*car.hx*.55;f.position.set(car.x-Math.sin(car.yaw)*car.hz+Math.cos(car.yaw)*w,.5+(car.abs||0),car.z-Math.cos(car.yaw)*car.hz-Math.sin(car.yaw)*w);f.rotation.y=car.yaw;f.scale.set(1,1,.7+Math.random()*.7);}}}
/** Upright phones show a narrow slice of the street, so the camera steps back and up. */
const roomy=()=>Math.max(0,Math.min(1,(1-camera.aspect)*1.7));
function updateCamera(dt,snap=false){const tall=roomy(),p=focus(),w=walking();
 if(snap||lookWalking!==w){look.reset(p.yaw);lookWalking=w;}else if(!frozen()&&!w)look.settle(dt,car.speed);
 // Mouse turns are shown at once; only the car's own movement is smoothed.
 const turned=look.take();if(turned&&!snap){swing(camera.position,p,turned);swing(camTarget,p,turned);}
 const free=look.used&&(w||look.turned),view=w?look.used?look.heading:p.yaw:p.yaw-(car.slip||0)*.6+look.yaw,sx=Math.sin(view),cz=Math.cos(view),y=w?p.y:car.abs??groundHeight(car.x,car.z),big=w?0:Math.max(0,car.hz-2.15);
 if(inside){desiredCam.set(p.x-sx*4.4,4.9,p.z-cz*4.4);desiredTarget.set(p.x+sx*1.2,.9,p.z+cz*1.2);desiredTarget.y+=tiltCamera(desiredCam,{x:p.x,y:.9,z:p.z},Math.max(-.45,look.pitch));camera.fov=58;camera.updateProjectionMatrix();const a=snap?1:1-Math.exp(-dt*7);camera.position.lerp(desiredCam,a);camTarget.lerp(desiredTarget,a);camera.lookAt(camTarget);return;}
 if(w){const back=(camMode===1?7:camMode===2?3.4:5.3)+tall*1.6;desiredCam.set(p.x-sx*back,y+(camMode===1?12:3.1)+tall*.5,p.z-cz*back);desiredTarget.set(p.x+sx*1.7,y+1.3-tall*.5,p.z+cz*1.7);}
 else if(camMode===0){desiredCam.set(car.x-sx*(10+big*2.4+tall*4.5),y+5.5+big*1.3+tall*1.6,car.z-cz*(10+big*2.4+tall*4.5));desiredTarget.set(car.x+sx*4,y+1.1-tall*1.1+big*.5+(car.toss?tossPose(car.toss).y*.5:0),car.z+cz*4);}
 else if(camMode===1){desiredCam.set(car.x-sx*11,y+19+big*2,car.z-cz*11);desiredTarget.set(car.x,y,car.z);}
 else{const f=.8+big*2,a=car.yaw;desiredCam.set(car.x+Math.sin(a)*f,y+1.45+big*.4,car.z+Math.cos(a)*f);desiredTarget.set(car.x+sx*20,y+1.4-Math.tan(car.pitch||0)*20*Math.cos(look.yaw)-Math.tan(clamp(look.pitch,-.8,.8))*20,car.z+cz*20);}
 if(free&&(w||camMode!==2)){const pivot={x:p.x,y:y+1.2,z:p.z};desiredTarget.y+=tiltCamera(desiredCam,pivot,look.pitch);
  const f=desiredCam.y-y>16?1:clearView(desiredCam,pivot,obstacles.filter(o=>!SEE_PAST.has(o.kind)&&Math.abs(o.x-p.x)<o.hx+26&&Math.abs(o.z-p.z)<o.hz+26));if(f<1){desiredCam.x=p.x+(desiredCam.x-p.x)*f;desiredCam.z=p.z+(desiredCam.z-p.z)*f;desiredCam.y=pivot.y+(desiredCam.y-pivot.y)*Math.max(f,.5);}
  // Pass over other vehicles, never through them.
  for(const [list,at]of [[city.actors,a=>a.pose],[vehicles,v=>v],[police.units,u=>u],[carParks.list,v=>v]])for(const o of list){if(o===car&&!w||o.kind==='person'||o.kind==='bike')continue;const q=at(o),long=o.kind==='bus'?5.2:3;if(Math.hypot(q.x-desiredCam.x,q.z-desiredCam.z)<long)desiredCam.y=Math.max(desiredCam.y,y+(o.kind==='bus'?4.3:2.9));}}
 else if(w||camMode!==2){for(const o of obstacles){if(SEE_PAST.has(o.kind))continue;if(Math.abs(desiredCam.x-o.x)<o.hx+.7&&Math.abs(desiredCam.z-o.z)<o.hz+.7){desiredCam.x=p.x-sx*(2.4+big*1.6);desiredCam.z=p.z-cz*(2.4+big*1.6);desiredCam.y=y+4.4+big;break;}}}
 if(camMode===1&&Math.abs(p.x-METRO_X)<9&&hasLine(roadIndex(p.x),blockIndex(p.z)))desiredCam.y=Math.min(desiredCam.y,7.6);
 desiredCam.y=Math.max(desiredCam.y,groundHeight(desiredCam.x,desiredCam.z)+(free&&camMode!==2?.7:w?1.4:camMode===2?.8:2));
 fovKick+=((!w&&stunts.burning?9:0)-fovKick)*(1-Math.exp(-dt*5));camera.fov=w?60:57+Math.abs(car.speed)*.22+fovKick;camera.updateProjectionMatrix();const a=snap?1:1-Math.exp(-dt*8);camera.position.lerp(desiredCam,a);camTarget.lerp(desiredTarget,a);camera.lookAt(camTarget);for(const v of vehicles)v.model.group.visible=v!==car||w||camMode!==2;
}
// A round map with the player in the middle. It turns with the player, so ahead is always up; the whole-city view stands still.
const MAP=120,RIM=106,mapCtx=$('map').getContext('2d');$('map').width=$('map').height=MAP*4;let wholeMap=false,mapYaw=null;
$('map-toggle').onclick=()=>{wholeMap=!wholeMap;$('map-toggle').textContent=wholeMap?'কাছের রাস্তা':'পুরো শহর';drawMap();};
function drawMap(dt=0){const ctx=mapCtx,p=where(),mid=(WORLD_MIN+WORLD_MAX)/2,scale=wholeMap?MAP*2/(AIR.x1-WEST.x0+260):1,centerX=wholeMap?(WEST.x0+AIR.x1)/2:p.x,centerZ=wholeMap?mid:p.z;
 const swing=mapYaw===null?0:Math.atan2(Math.sin(p.yaw-mapYaw),Math.cos(p.yaw-mapYaw));mapYaw=mapYaw===null?p.yaw:mapYaw+swing*(dt?1-Math.exp(-dt*12):1);
 const turn=wholeMap?0:mapYaw,sin=Math.sin(turn),cos=Math.cos(turn);
 // Offsets from the middle: left on the map is left on screen.
 const at=(x,z)=>{const dx=-(x-centerX)*scale,dz=-(z-centerZ)*scale;return [dx*cos-dz*sin,dx*sin+dz*cos];};
 ctx.setTransform(2,0,0,2,MAP*2,MAP*2);ctx.clearRect(-MAP,-MAP,MAP*2,MAP*2);ctx.save();ctx.beginPath();ctx.arc(0,0,MAP,0,Math.PI*2);ctx.clip();ctx.fillStyle='#203b3e';ctx.fillRect(-MAP,-MAP,MAP*2,MAP*2);
 const line=(x1,z1,x2,z2)=>{ctx.beginPath();ctx.moveTo(...at(x1,z1));ctx.lineTo(...at(x2,z2));ctx.stroke();},reach=MAP/scale+ROAD_WIDTH;
 const area=(x0,x1,z0,z1,c)=>{ctx.fillStyle=c;ctx.beginPath();for(const q of [[x0,z0],[x1,z0],[x1,z1],[x0,z1]])ctx.lineTo(...at(...q));ctx.fill();},path=(list,width,c)=>{ctx.strokeStyle=c;ctx.lineWidth=Math.max(1,width*scale);ctx.beginPath();for(let k=0;k<list.length;k+=wholeMap?5:1)ctx.lineTo(...at(list[k].x,list[k].z));ctx.stroke();};
 if(wholeMap||p.x<WORLD_MIN+170){area(BANK,WORLD_MIN,WEST.z0-900,WEST.z1+900,'#3f8596');area(WEST.x0,BANK,WEST.z0,200,'#6f8f4e');area(WEST.x0,BANK,200,WEST.z1,'#4f7442');for(const r of OUTROADS.slice(0,4))path(r.line,r.width+3,r.kind==='dirt'?'#c2a270':'#8a948d');for(const z of JETTIES)area(WORLD_MIN-40,WORLD_MIN,z-6,z+6,'#b3925f');}
 if(wholeMap||p.x>WORLD_MAX-170){area(AIR.x0,AIR.x1,AIR.z0,AIR.z1,'#71885a');area(RUNWAY.x-22,RUNWAY.x+22,RUNWAY.z0,RUNWAY.z1,'#3b4242');for(const r of OUTROADS.slice(4))path(r.line,r.width,'#8a948d');}
 ctx.strokeStyle='#66736b';ctx.lineWidth=Math.max(1,ROAD_WIDTH*scale);for(const v of ROAD_CENTERS){if(Math.abs(v-centerX)<reach)line(v,WORLD_MIN,v,WORLD_MAX);if(Math.abs(v-centerZ)<reach)line(WORLD_MIN,v,WORLD_MAX,v);}
 if(!wholeMap)for(const b of city.chunks.values()){const x=ROAD_CENTERS[b.i]+12,z=ROAD_CENTERS[b.j]+12,w=GAPS[b.i]-24,d=GAPS[b.j]-24;ctx.fillStyle=b.type==='pond'?'#488d9a':b.type==='special'?'#8f7fc0':b.type==='buildings'?ZONES[b.zone].map:'#60835c';ctx.beginPath();for(const [dx,dz]of [[0,0],[w,0],[w,d],[0,d]])ctx.lineTo(...at(x+dx,z+dz));ctx.fill();}
 if(!wholeMap)for(const l of city.alleys){ctx.strokeStyle='#a9aa9a';ctx.lineWidth=4;l.axis==='z'?line(l.x,l.z-l.half,l.x,l.z+l.half):line(l.x-l.half,l.z,l.x+l.half,l.z);}
 if(wholeMap||Math.abs(RAIL_X-p.x)<170){ctx.strokeStyle='#1b2222';ctx.lineWidth=wholeMap?1.6:4;line(RAIL_X,WORLD_MIN,RAIL_X,WORLD_MAX);ctx.strokeStyle='#d8d2bd';ctx.lineWidth=wholeMap?.8:2;ctx.setLineDash([5,5]);line(RAIL_X,WORLD_MIN,RAIL_X,WORLD_MAX);ctx.setLineDash([]);}
 ctx.strokeStyle='#6fd0c8';ctx.lineWidth=wholeMap?2:3;ctx.setLineDash([6,4]);line(METRO_X,STATIONS[0].z,METRO_X,STATIONS.at(-1).z);ctx.setLineDash([]);
 const goals=missions.step?.type==='race'?missions.step.points.slice(missions.point):missions.target?[missions.target]:[];
 if(goals.length){const from=sideOf(p),gate=from==='city'?null:{x:from==='east'?WORLD_MAX-2:WORLD_MIN+2,z:from==='jetty'?p.z:0},way=gate?[p,...routeThrough(gate,goals)]:routeThrough(p,goals);ctx.lineJoin=ctx.lineCap='round';for(const [width,c]of [[wholeMap?4:9,'#14292f'],[wholeMap?2.4:5.5,'#ffd21f']]){ctx.strokeStyle=c;ctx.lineWidth=width;ctx.beginPath();for(const q of way)ctx.lineTo(...at(q.x,q.z));const end=goals.at(-1);ctx.lineTo(...at(end.x,end.z));ctx.stroke();}ctx.lineJoin='miter';ctx.lineCap='butt';}
 const disc=(x,y,r,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();},dot=(x,z,r,c)=>disc(...at(x,z),r,c);
 const letter=(text,x,y,c)=>{ctx.fillStyle=c;ctx.font='bold 11px "Nirmala UI","Noto Sans Bengali",sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,x,y+1);};
 // Anything beyond the rim waits on the rim, in its own direction.
 const pinned=(x,z,r,c)=>{let [dx,dy]=at(x,z);const k=Math.hypot(dx,dy)/RIM;if(k>1){dx/=k;dy/=k;}disc(dx,dy,r,c);};
 if(!wholeMap)for(const a of city.actors)dot(a.pose.x,a.pose.z,a.kind==='person'?1.4:2.2,a.fight?'#ff6a4d':a.kind==='person'?'#d7d5b6':'#a6c1af');
 for(const q of landmarks)if(!q.visited)dot(q.x,q.z,wholeMap?2.4:4,'#f4cd7c');
 for(const q of PLACES){if(wholeMap)dot(q.x,q.z,3,q.color);else{const [x,y]=at(q.x,q.z);if(Math.hypot(x,y)<MAP+8){disc(x,y,8.5,q.color);letter(q.short,x,y,'#14292f');}}}
 for(const u of police.units){dot(u.x,u.z,wholeMap?2.5:5,Math.floor(elapsed*3)%2?'#4b8dff':'#ff5146');if(u.foot)dot(u.foot.x,u.foot.z,3,'#4b8dff');}
 for(const u of police.blocks)dot(u.x,u.z,wholeMap?2:4,'#ff5146');for(const r of rivals.list)pinned(r.x,r.z,4.5,'#d58cff');if(!wholeMap)for(const k of keepsakes)if(!state.found.includes(k.i)&&Math.hypot(k.x-p.x,k.z-p.z)<75)dot(k.x,k.z,4,KEEPSAKES[k.kind].color);
 if(walker)pinned(car.x,car.z,5,'#f3836b');const t=missions.target;if(t)pinned(t.x,t.z,8,'#ffd35c');
 const nx=sin*RIM,ny=-cos*RIM;disc(nx,ny,8,'#14292f');letter('উ',nx,ny,'#ffe5aa');
 ctx.translate(...at(p.x,p.z));ctx.rotate(turn-p.yaw);ctx.beginPath();ctx.moveTo(0,-9);ctx.lineTo(6,6);ctx.lineTo(0,3);ctx.lineTo(-6,6);ctx.closePath();ctx.fillStyle='#fff6dd';ctx.fill();ctx.strokeStyle='#14292f';ctx.lineWidth=1.5;ctx.stroke();ctx.restore();
}
const driverLines=['ওই গাধা! রাস্তা দেখে চালা!','ধুর শালা! গাড়িটা তো লাগিয়ে দিলি!','চোখে দেখিস না নাকি? আস্তে চালা!','ড্রাইভিং শিখে রাস্তায় নাম, ভাই!'];
function talk(actor,name,lines){speech={actor,until:elapsed+4.5};$('speech-text').textContent=lines[Math.floor(Math.random()*lines.length)];$('speaker').textContent=name;}
function react(event){if(!state.speech)return;talk(event.actor,event.kind==='person'?'পথচারী':event.kind==='bike'?'সাইকেল আরোহী':event.kind==='moto'?'বাইকার':'অন্য চালক',event.kind==='person'?['এই! মানুষ হাঁটছে, দেখিস না?']:event.broken?['আরে ধুর! আমার সাইকেলটা ভেঙে দিলি!']:event.kind==='bike'?['ওই! সাইকেলে ধাক্কা দিলি কেন?']:event.kind==='moto'?['আমার নতুন বাইক! কিস্তি এখনো বাকি!','হেলমেট না থাকলে আজ শেষ ছিলাম!']:event.kind==='ambulance'?['ভাই, রোগী আছে! রাস্তা ছাড়েন!']:event.kind==='leguna'?['লেগুনায় মানুষ ঝুলছে, দেখিস না?']:driverLines);}
function drawSpeech(){if(!speech||elapsed>speech.until){speech=null;$('speech').classList.add('hidden');return;}const p=speech.actor.pose;projected.set(p.x,2.8,p.z).project(camera);const visible=projected.z>-1&&projected.z<1&&Math.abs(projected.x)<.92&&Math.abs(projected.y)<.75;$('speech').classList.toggle('hidden',!visible);if(!visible)return;const half=Math.min(155,innerWidth*.41);$('speech').style.left=Math.max(half+8,Math.min(innerWidth-half-8,(projected.x+1)*innerWidth/2))+'px';$('speech').style.top=((1-projected.y)*innerHeight/2)+'px';}

// --- Simulation ---------------------------------------------------------------
const keyControls=()=>({up:keys.has('ArrowUp'),down:keys.has('ArrowDown'),left:keys.has('ArrowLeft'),right:keys.has('ArrowRight'),brake:keys.has('Space'),run:keys.has('Space')||keys.has('ShiftLeft')||keys.has('ShiftRight'),boost:keys.has('ShiftLeft')||keys.has('ShiftRight')||keys.has('KeyN')});
const controls=()=>mergeControls(keyControls(),padDrive);
/** Pad buttons drive the game, or move through whichever menu is open. */
function readPad(){
 const {drive,actions}=pad.read(navigator.getGamepads?.(),walking());padDrive=drive;if(padHorn&&!drive?.horn){padHorn=false;hornHeld=false;}
 for(const a of actions){
  const open=paused?$('pause-screen'):menu?$('panel'):null;
  if(photo){if(a==='ok'||a==='action')takePhoto();else if(a==='back'||a==='pause')closePhoto();continue;}
  if(a==='pause'){if(menu)closePanel();else pause(!paused);}
  else if(open){const buttons=[...open.querySelectorAll('button:not(:disabled)')].filter(b=>b.offsetParent),k=buttons.indexOf(document.activeElement);
   if(a==='down'||a==='up'){const b=buttons[(k+(a==='down'?1:-1)+buttons.length)%buttons.length];b?.focus();b?.scrollIntoView({block:'nearest'});}
   else if(a==='ok')(k<0?buttons[0]:buttons[k])?.click();else if(a==='back'||a==='phone')menu?closePanel():pause(false);}
  else if(!down){if(a==='action'){padHorn=!walking();action();}else({interact:()=>interact(),up:()=>openPanel('vehicles'),camera:()=>$('camera').click(),phone:()=>openPanel('phone'),road:toRoad,map:()=>$('map-toggle').click(),garage:()=>{if(['garage','metro','pump'].includes(placeHere()?.id))usePlace();}})[a]?.();}
 }
}
let lastTime=performance.now(),hudTime=0,saveTime=0,lastSeen=false,siren=Infinity;
function hurt(amount){if(amount<=0)return;state.health=Math.max(0,state.health-amount);hurtAt=elapsed;}
function drive(dt){
 const held=rivals.count>0||trialWait>0,loose=Boolean(car.toss&&!car.toss.landed)||(car.abs??0)>groundHeight(car.x,car.z)+.12,c=held?{brake:true}:loose?{}:controls(),deep=sky.wet>.35&&floodAt(car.x,car.z),dead=car.hp<=0,boost=stunts.burn(dt,!held&&!dead&&c.up&&car.speed>1&&(c.boost),car.spec.tank,elapsed<spicyUntil),slow=(deep?1-sky.wet*.55:1)*(car.hp<30?.7:1),base=dead?{...car.spec,max:0,reverse:0}:slow<1?{...car.spec,max:car.spec.max*slow,accel:car.spec.accel*slow}:car.spec,spec=boost?boosted(base):base;
 if(deep&&!flooded)toast('রাস্তায় পানি জমেছে! গাড়ি আস্তে চলবে।');flooded=deep;
 const {x,z,yaw,speed,steer,slip}=car,result=advanceCar({x,z,yaw,speed,steer,slip},c,dt,obstacles.concat(city.dynamic,vehicles.filter(v=>v!==car).map(vehicleBounds),police.obstacles(),rivals.obstacles()),spec);Object.assign(car,result.car);followGround(dt,groundHeight(x,z));
 for(const k of result.contacts){const o=k.obstacle,actor=o.actor;let force=k.speed;
  if(actor?.rival){rivals.shove(actor.rival,k.normal,Math.min(9,k.impulse/300));force*=.45;}
  else if(actor?.police){police.shove(actor,k.normal,Math.min(14,k.impulse/1300));if(k.speed>5&&cooldown<=0)crime('police');force*=.6;}
  else if(actor){const event=city.impact(k);if(!event)continue;force*=Math.min(1,k.mass/1200)*.6;if(event.kind==='person'&&event.fallen){crime('person');city.panic(car.x,car.z,24);}else if((event.kind==='bike'||event.kind==='moto')&&event.fallen){crime('bike');city.panic(car.x,car.z,18);}else if(k.speed>4&&cooldown<=0)crime('bump');if(cooldown<=0)react(event);}
  if(force>1.5&&cooldown<=0){audio.crash(force);cooldown=.7;}if(force>3.5){const lost=stunts.crash();if(lost>40)flash('কম্বো গেল! '+money(lost),true);}const d=crashDamage(force,car.spec);car.hp=Math.max(0,car.hp-d.vehicle);hurt(d.player);if(car.owned)car.owned.hp=car.hp;if(car.hp<=0&&!dead)toast('গাড়ি নষ্ট হয়ে গেছে! নেমে পড়ো।');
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
 const g=groundHeight(car.x,car.z);if(car.abs===undefined||Math.abs(car.abs-g)>14||!dt){car.abs=g;car.vy=0;car.climb=0;}
 if(car.abs>g+.04){car.vy=(car.vy||0)-PULL*dt;car.abs+=car.vy*dt;car.airtime=(car.airtime||0)+dt;if(car.abs<=g){if(car.vy<-5)audio.crash(Math.min(6,-car.vy*.4));if(car.airtime>.75&&car.hp>0){const cash=Math.round(car.airtime*60)*2;pay(cash);flash('লাফ! +'+money(cash));}car.abs=g;car.vy=0;car.climb=0;car.airtime=0;}}
 else{const climb=dt?(g-before)/dt:0;if((car.climb||0)-climb>2.6&&car.climb>1&&Math.abs(car.speed)>12){car.vy=car.climb;car.abs=before+car.climb*dt;}else car.abs=g;car.climb=climb;car.airtime=0;if(Math.abs(car.speed)>.6&&sideOf(car)==='west')car.speed-=gradeAt(car.x,car.z,car.yaw)*PULL*.42*dt;}
 if(car.toss){if(stepToss(car.toss,dt)){audio.crash(4);sparkle(car);}if(car.toss.age>car.toss.time+.7&&(car.hp>0||!car.toss.turn))car.toss=null;}
 if(car.knock){const x=car.x+car.knock.x*dt,z=car.z+car.knock.z*dt;if(!pointBlocked(x,z,obstacles,1)){car.x=x;car.z=z;}const k=Math.exp(-2.2*dt);car.knock.x*=k;car.knock.z*=k;if(Math.hypot(car.knock.x,car.knock.z)<.4)car.knock=null;}
}
/** A burst of dust where something heavy comes down. */
function sparkle(p){for(let n=0;n<5;n++){const m=puffs.find(q=>q.life<=0);if(!m)return;m.life=1;m.fast=1.9;m.material.color.set('#c9bfa6');m.visible=true;const a=n*1.26;m.position.set(p.x+Math.sin(a)*1.5,.5+groundHeight(p.x,p.z),p.z+Math.cos(a)*1.5);}}
/** Knock the walking player down; they get up again after a moment. */
function floor(from,force){if(walker.toss)return;const dx=walker.x-from.x,dz=walker.z-from.z,d=Math.hypot(dx,dz)||1;walker.toss=toss(Math.min(6,1.5+force*.3),(force>8?Math.PI*2.5:Math.PI/2)*(Math.random()<.5?-1:1));walker.knock={x:dx/d*Math.min(11,force),z:dz/d*Math.min(11,force)};}
/** Trains stop for nobody. */
function meetTrain(){
 if(elapsed-trainHit<2.5||inside)return;const p=focus();if(alt(p)>2.5)return;const t=trainHits(p,city.time,walking()?.3:car.hx);if(!t||t.speed<2)return;trainHit=elapsed;audio.crash(10);const side=p.x<RAIL_X?-1:1;
 if(walking()){floor({x:walker.x-side,z:walker.z-.6},t.speed*.7);hurt(55);}
 else{car.toss=toss(5.8,side*Math.PI*2,.4);car.knock={x:side*15,z:t.speed*.7};car.speed=0;car.hp=Math.max(0,car.hp-60);if(car.owned)car.owned.hp=car.hp;hurt(30);stunts.crash();toast('ট্রেনের ধাক্কা! গেট পড়লে থামতে হয়।');}
}
const walkInput=dt=>walker.toss?{controls:{},yaw:walker.yaw}:look.steer(controls(),walker.yaw,dt);
function walk(dt){
 if(walker.toss){stepToss(walker.toss,dt);const k=walker.knock;if(k){const x=walker.x+k.x*dt,z=walker.z+k.z*dt;if(!pointBlocked(x,walker.z,obstacles))walker.x=x;if(!pointBlocked(walker.x,z,obstacles))walker.z=z;const drag=Math.exp(-(walker.toss.landed?5:.5)*dt);k.x*=drag;k.z*=drag;}walker.speed=0;if(walker.toss.age>walker.toss.time+1.3)walker.toss=walker.knock=null;}
 const wall=obstacles.filter(o=>o.kind!=='stairs');for(const s of city.surfaces)if(s.kind==='step'&&s.y>walker.y+.4)wall.push(s);
 if(alt(walker)<2)wall.push(...vehicles.map(carObstacle),...city.dynamic.filter(o=>o.kind!=='person'||!(o.actor.flee||o.actor.fight)),...police.units.concat(police.blocks,rivals.list).map(carObstacle));
 const stuck=pointBlocked(walker.x,walker.z,wall),before={x:walker.x,z:walker.z},go=walkInput(dt);walker=walkPlayer({...walker,yaw:go.yaw},walker.toss?{}:go.controls,dt,stuck?obstacles.filter(o=>o.kind!=='stairs'):wall);if(Math.hypot(walker.x-before.x,walker.z-before.z)<.001)walker.speed=0;
 const wild=sideOf(walker)!=='city',level=wild?groundHeight(walker.x,walker.z)+(sideOf(walker)==='jetty'?.22:.02):city.surfaceHeight(walker.x,walker.z,walker.y);if(level>=walker.y-(wild?.5:.08)){if(walker.vy<-7)hurt(-walker.vy*3.2);walker.y=level;walker.vy=0;}else{walker.vy-=9.81*dt;walker.y+=walker.vy*dt;if(walker.y<=level){if(walker.vy<-7)hurt(-walker.vy*3.2);walker.y=level;walker.vy=0;}}
}
/** Indoors only the room, the clock and the mission timer run. */
function simulateInside(dt){
 elapsed+=dt;cooldown-=dt;state.clock=(state.clock+dt*CLOCK_RATE)%DAY_MINUTES;obstacles=rooms.obstacles();const before={x:walker.x,z:walker.z};{const go=walkInput(dt);walker=walkPlayer({...walker,yaw:go.yaw},go.controls,dt,obstacles);}walker.y=0;if(Math.hypot(walker.x-before.x,walker.z-before.z)<.001)walker.speed=0;
 siren=Infinity;lastSeen=false;grabbing=false;peakStars=Math.max(peakStars,wanted.stars);const lost=wanted.update(dt,false);if(lost){if(!wanted.stars){if(peakStars>=3)track('escape');peakStars=0;police.clear();}toast(wanted.stars?'একটা স্টার কমেছে। লুকিয়ে থাকো!':'পুলিশ তোমাকে হারিয়ে ফেলেছে!');}lastStars=wanted.stars;
 if(missions.step?.type==='survive'&&wanted.stars<Math.max(2,missions.point))wanted.raise(Math.max(2,missions.point));
 handle(missions.update({x:inside.x,z:inside.z,speed:9,kind:null,stars:wanted.stars},dt));beacon.visible=false;rumble=0;if(state.health<50)state.health=Math.min(50,state.health+dt*2);saveTime+=dt;if(saveTime>10){saveTime=0;save();}runDialog();
}
function simulate(dt){
 if(inside){simulateInside(dt);return;}
 elapsed+=dt;cooldown-=dt;state.clock=(state.clock+dt*CLOCK_RATE)%DAY_MINUTES;
 city.setEnvironment({night:sky.night??0,wet:sky.wet,jam:rushHour(state.clock)?.5:sky.rain>.5?.75:1});city.blockers=vehicles.filter(v=>v!==car||walking()).concat(police.units,police.blocks,rivals.list,life.cows);
 const f=walking()?Object.assign(walker,{onFoot:true}):car;city.update(dt,f,car);const herd=life.obstacles();obstacles=city.obstacles;life.update(dt,f,obstacles,{night:sky.night??0,rain:sky.rain,onFoot:walking()});const side=sideOf(f),lots=side==='city'?city.slots:side==='east'?LAND.slots:[];carParks.update(dt,f,lots);obstacles=obstacles.concat(herd,out.gates(),carParks.obstacles(),side==='city'?[]:landObstacles(f.x,f.z));
 for(const s of life.sounds)if(s==='bark'){audio.tone(420,.09,.1,'sawtooth');audio.tone(330,.14,.08,'square');}else if(s==='moo')audio.tone(150,.9,.12,'sawtooth');else audio.tone(620,.16,.05,'sawtooth');
 for(const e of city.events)if(e.type==='punched'){hurt(e.damage);audio.punch(true);}else if(e.type==='landed')audio.crash(e.force);
 if(walking()){walk(dt);stunts.burning=false;for(const e of stunts.update(dt,false))if(e.type==='bank')pay(e.amount);}else drive(dt);
 if(rivals.line){const beat=rivals.update(dt,rivals.racing&&missions.step?.type==='race'?playerProgress(rivals.line,missions.point,focus()):rivals.line.total,city.dynamic);if(beat==='beep')audio.tone(520,.18,.2,'square');if(beat==='go')audio.tone(1040,.5,.22,'square');}
 if(trialWait>0){const before=Math.ceil(trialWait);trialWait=Math.max(0,trialWait-dt);if(!trialWait)audio.tone(1040,.5,.22,'square');else if(Math.ceil(trialWait)!==before)audio.tone(520,.18,.2,'square');}
 if(missions.step?.type==='survive'){wanted.raise(Math.max(2,missions.point));huntTimer-=dt;if(huntTimer<=0){huntTimer=11;police.alert();}}
 parkLoan();meetTrain();
 const p=focus(),law=police.update(dt,{x:p.x,z:p.z,y:walking()?alt(p):0,hidden:city.inAlley(p),speed:p.speed,yaw:p.yaw,reach:car.hz,onFoot:walking()},wanted.stars,obstacles);lastSeen=law.seen;grabbing=law.grabbing;
 if(law.ram){hurt(law.ram.speed*2.2);if(walking())floor(law.ram.unit,law.ram.speed);audio.crash(law.ram.speed*.6);}
 if(law.block)toast('সামনে ব্যারিকেড! ফাঁক দিয়ে বের হও।');if(wanted.stars===5&&lastStars<5)toast('র‍্যাব নেমেছে! এদের গাড়ি অনেক দ্রুত।');
 peakStars=Math.max(peakStars,wanted.stars);
 const slipped=wanted.update(dt,law.seen);if(slipped&&!wanted.stars&&peakStars>=3)track('escape');if(!wanted.stars)peakStars=0;lastStars=wanted.stars;
 if(slipped)toast(wanted.stars?'একটা স্টার কমেছে। লুকিয়ে থাকো!':'পুলিশ তোমাকে হারিয়ে ফেলেছে!');
 siren=wanted.stars?police.nearest(p):Infinity;
 if(elapsed-hurtAt>9&&state.health<50)state.health=Math.min(50,state.health+dt*2);
 if(!(rivals.count>0||trialWait>0)){let events=missions.update(context(),dt);if(rivals.racing&&missions.step?.type!=='race')events=judge(events);handle(events);}if(law.busted)knockOut('police');else if(state.health<=0)knockOut('hospital');
 landmarks.forEach((q,i)=>{if(q.visited)return;if(Math.hypot(p.x-q.x,p.z-q.z)<4.5){q.visited=true;q.ring.visible=q.gem.visible=false;state.visited.push(i);pay(500);toast(q.name+' দেখা হলো! পেলে '+money(500));save();}q.gem.rotation.y+=dt*.8;q.gem.position.y=3.5+groundHeight(q.x,q.z)+Math.sin(elapsed*2+q.x)*.22;q.ring.material.opacity=.55+Math.sin(elapsed*2)*.2;});
 for(const k of keepsakes){const d=Math.hypot(k.x-p.x,k.z-p.z);k.m.visible=d<130&&!state.found.includes(k.i);if(!k.m.visible)continue;k.m.rotation.y+=dt*1.8;k.m.position.y=k.y+1.1+Math.sin(elapsed*2.4+k.i)*.15;if(d<(walking()?2:3.6)&&Math.abs((p.y||.22)-k.y)<1.5)collect(k);}
 rumble=Math.max(scenery.update(dt,p,city,sky.night??0),out.update(dt,p,city.time,sky.night??0));
 const t=missions.target,s=missions.step;beacon.visible=Boolean(t);if(t){beacon.position.set(t.x,13,t.z);beacon.scale.setScalar(1);beacon.material.opacity=.22+Math.sin(elapsed*3)*.07;}
 if(s?.person==='in'){client.group.visible=true;client.group.position.set(s.x+5.4,.22,s.z);client.group.rotation.y=-Math.PI/2;client.arms[0].rotation.x=-2.7+Math.sin(elapsed*6)*.3;client.until=0;}else{client.arms[0].rotation.x=0;if(client.until&&elapsed>client.until){client.group.visible=false;client.until=0;}}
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
 $('speed').textContent=bn(Math.round(speed*3.6));$('speed-bar').style.width=Math.min(100,speed/(w?5.2:car.spec.max)*100)+'%';$('nitro-bar').style.width=stunts.nitro*100+'%';$('nitro-line').classList.toggle('burning',stunts.burning);$('nitro-line').style.visibility=w?'hidden':'visible';if(compact)nitroTouch.style.setProperty('--fill',Math.round(stunts.nitro*100)+'%');
 const chain=stunts.active&&!w,shown=chain||comboFlash&&elapsed<comboFlash.until;$('combo').classList.toggle('hidden',!shown);if(shown){$('combo-label').textContent=chain?stunts.label+(stunts.mult>1?'  ×'+bn(Math.min(5,stunts.mult)):''):comboFlash.bad?'ধাক্কা!':'কম্বো জমা!';$('combo-value').textContent=chain?money(stunts.worth):comboFlash.text;$('combo').classList.toggle('lost',!chain&&comboFlash.bad);$('combo').classList.toggle('banked',!chain&&!comboFlash.bad);}
 const racing=rivals.racing&&missions.step?.type==='race';$('race').classList.toggle('hidden',!racing);if(racing)$('race').textContent=PLACE[rivals.position(playerProgress(rivals.line,missions.point,p))-1]+' / ৪';
 const wait=Math.max(rivals.count,trialWait);$('countdown').textContent=wait>0?bn(Math.min(3,Math.ceil(wait))):'';dressCity();$('fps').textContent=state.settings.fps?bn(Math.round(pace.live||0))+' FPS':'';$('gear').textContent=w?'পা':car.speed<-.15?'R':car.speed>.15?'D':'N';
 $('stars').replaceChildren(el('b','','★'.repeat(stars)),'★'.repeat(5-stars));$('stars').classList.toggle('hiding',stars>0&&!lastSeen);$('stars').setAttribute('aria-label','ওয়ান্টেড স্টার '+bn(stars));
 $('money').textContent=money(state.money);$('health-bar').style.width=state.health+'%';$('vehicle-bar').style.width=car.hp+'%';$('hurt').style.opacity=elapsed-hurtAt<.35?.75:state.health<25?.35:0;
 $('clock').textContent=clockText(state.clock)+(sky.rain>.3?' · বৃষ্টি':rushHour(state.clock)?' · জ্যাম':'');$('progress').textContent='লুকানো জিনিস '+bn(state.found.length)+' / '+bn(HIDDEN.length);
 const m=missions.mission,t=missions.target;$('mission-title').textContent=m?m.title:stars?'পুলিশ পিছু নিয়েছে':'খোলা শহর';$('mission-time').textContent=m&&(missions.step?.solo||missions.step?.type==='survive')?timeText(missions.age):missions.time!==null&&m?bn(Math.floor(missions.time/60))+':'+bn(String(Math.floor(missions.time%60)).padStart(2,'0')):'';$('mission-time').classList.toggle('late',missions.time!==null&&missions.time<15);
 const here=placeHere();$('objective').textContent=grabbing?'পুলিশ ধরে ফেলছে, পালাও!':m?missions.objective(kindNow())+(t?' · '+bn(Math.round(Math.hypot(t.x-p.x,t.z-p.z)/10)*10)+' মি':''):stars?(lastSeen?'পুলিশের চোখের আড়ালে যাও':'লুকিয়ে থাকো, স্টার কমছে…'):STORY[state.story]?'ফোন খুলে মিশন বা কাজ নাও':'গল্প শেষ। যা খুশি করো!';
 $('phone-dot').classList.toggle('hidden',Boolean(m||!STORY[state.story]||stars));
 const door=w&&!inside?doorHere():null,near=w&&!inside?reachable():null,e=compact?'':'E · ';const lendable=near&&!near.v&&near.actor,munch=w&&!near&&!here&&life.seller(p);$('force').classList.toggle('hidden',!near||Boolean(near.v));$('force').textContent=(compact?'':'T · ')+'জোর করে নাও';$('interact').textContent=inside?(deedHere()?e+DEEDS[deedHere().deed].label+(DEEDS[deedHere().deed].cost?' '+money(DEEDS[deedHere().deed].cost):''):atExit()?e+'বাইরে যাও':'ঘুরে দেখো'):door&&!near?e+'ভেতরে ঢোকো · '+(door.site?SITES[door.site]:ROOM_NAMES[door.room]):near?e+near.name+(near.v?'তে ওঠো':lendable?' ধার নাও '+money(fare(near.actor.kind)):''):munch?e+'ঝালমুড়ি খাও '+money(SNACK):w&&here?e+(here.id==='garage'?'গ্যারেজ খোলো':here.id==='tea'?'চা খাও ৳৫০':here.id==='fuchka'?'ফুচকা খাও ৳৮০':here.id==='hospital'?'চিকিৎসা ৳২০০':here.id==='pump'?'পেট্রোল পাম্প':here.id==='metro'?'মেট্রোয় ওঠো':'থানা'):w?'গাড়ির কাছে যাও':e+'নেমে পড়ো';
 $('interaction-hint').textContent=inside?'দরজার কাছে গেলে বাইরে যাওয়া যায়':!w&&here?.id==='pump'?'তেল ভরতে G চাপো · '+money(150):!w&&here?.id==='garage'?'গ্যারেজে ঢুকতে G চাপো':!w&&here?.id==='metro'?'মেট্রোয় উঠতে G চাপো':w?'মাউস: চারদিকে দেখো · ক্লিক: ঘুসি · Space: দৌড়':car.hp<=0?'গাড়ি নষ্ট, নেমে অন্যটা নাও':'মাউস: চারদিকে দেখো · Shift: নাইট্রো · মোড়ে Space: ড্রিফট';garageButton.classList.toggle('hidden',w||!['garage','metro','pump'].includes(here?.id));garageButton.textContent=here?.id==='pump'?'তেল ভরো ৳১৫০':here?.id==='metro'?'মেট্রোয় ওঠো':'গ্যারেজ খোলো';
 // Phones show only what matters right now.
 const box=document.body.classList;box.toggle('calm',!m&&!stars);box.toggle('wanted',stars>0);box.toggle('can-act',w?Boolean(near||door||munch||here||inside&&(deedHere()||atExit())):speed<2.5);
 const d=$('game').dataset;for(const [k,v]of Object.entries(city.stats))d[k]=String(v);d.loadedBlocks=String(city.stats.blocks);d.playerX=p.x.toFixed(2);d.playerZ=p.z.toFixed(2);d.playerY=(p.y||0).toFixed(2);d.stars=String(stars);d.police=String(police.units.length);
 const r=sideOf(p)==='city'?roadAt(p.x,p.z):outName(p);if(r!==lastRoad){lastRoad=r;d.street=r;}
 const zone=inside?inside.name:sideOf(p)!=='city'?outName(p):ZONES[zoneAt(blockIndex(p.x),blockIndex(p.z))].name;if(zone!==lastZone){if(lastZone&&!missions.mission&&!stars)toast(zone);lastZone=zone;}$('street-name').textContent=inside||zone===r?zone:zone+' · '+r;
}
const garageButton=el('button','hidden','গ্যারেজ খোলো');garageButton.type='button';garageButton.onclick=()=>usePlace();$('interaction-hint').before(garageButton);window.addEventListener('keydown',e=>{if(e.code==='KeyG'&&!e.repeat&&!frozen()&&['garage','metro','pump'].includes(placeHere()?.id))usePlace();});
function animate(now){requestAnimationFrame(animate);const dt=Math.max(0,Math.min((now-lastTime)/1000,.05));const real=(now-pace.last)/1000;pace.last=now;if(real>0&&real<.5)pace.live=(pace.live||1/real)*.92+.08/real;if(frozen())pace.time=pace.frames=0;else if(pace.frame(real)&&state.settings.quality==='auto'&&level>0){setQuality(lower(level));toast('গতি বাড়াতে গ্রাফিক্স একটু কমানো হলো।');}lastTime=now;frame(dt,now);renderer.render(scene,camera);}
function frame(dt,now=performance.now()){
 freePointer();readPad();if(down&&!paused&&now>down.until)recover();const still=frozen();if(!still)simulate(dt);const step=still?0:dt;
 syncModels(step);if(photo)aimPhoto(dt);else updateCamera(dt);drawSpeech();if(!still)drawMap(step);const p=focus();if(sky.update(step,state.clock,p,!walking()&&car.spec.sound!=='bell'))audio.thunder();
 const gy=inside?0:groundHeight(p.x,p.z);sky.head.position.y+=gy;sky.head.target.position.y+=gy;sky.lines.position.y=gy;if(inside){scene.background.set('#12191d');scene.fog.color.set('#12191d');sky.lines.visible=false;ambient.intensity=1.5;sunlight.intensity=.8;}
 sunlight.position.set(p.x-55,75+gy,p.z+25);sunlight.target.position.set(p.x,gy,p.z);
 audio.horn(hornHeld&&!still,car.spec.sound);audio.update({speed:car.speed,throttle:controls().up,train:rumble,sound:walking()||car.hp<=0?null:car.spec.sound,police:siren,rain:sky.rain,skid:!walking()&&isDrifting(car)?Math.min(1,Math.abs(car.slip)*2.2):!walking()&&controls().brake&&Math.abs(car.speed)>6&&car.spec.drift?.45:0,nitro:!walking()&&stunts.burning,paused:Boolean(still)});
 hudTime+=dt;if(hudTime>.08){hudTime=0;hud();$('game').dataset.audioState=audio.status;$('game').dataset.audioContext=audio.ctx?.state||'locked';$('game').dataset.engineActive=String(audio.isEngineActive&&!still);$('game').dataset.engineRate=String(audio.engine?.playbackRate.value||0);$('game').dataset.hornCount=String(audio.hornCount);$('game').dataset.soundEnabled=String(audio.on);}
}
window.addEventListener('keydown',e=>{if(e.code!=='Escape'&&!e.repeat&&!e.metaKey&&!e.ctrlKey&&!e.altKey)hold();});for(const id of ['resume','panel-close','photo-close'])$(id).addEventListener('click',hold);
freshDaily();toggles();syncMode();syncModels(0);sky.update(0,state.clock,car,true);updateCamera(1,true);hud();drawMap();$('loading').classList.add('hidden');document.body.classList.add('playing');
// ?debug exposes the live objects to the automated browser checks.
if(new URLSearchParams(location.search).has('debug'))globalThis.dhaka={scene,camera,state,city,police,wanted,missions,sky,audio,vehicles,stunts,rivals,scenery,life,out,parked:carParks,rooms,look,enter,leave,act,floor,toRoad,get inside(){return inside;},pad,openPhoto,closePhoto,takePhoto,call,get photo(){return photo;},setQuality,keepsakes,simulate,frame,render:()=>renderer.render(scene,camera),renderer,keys,interact,begin,action,openPanel,closePanel,STORY,get car(){return car;},get walker(){return walker;},get mode(){return mode;},get down(){return down;},stop(){globalThis.requestAnimationFrame=()=>0;}};
requestAnimationFrame(animate);toast(challenge?'চ্যালেঞ্জ: '+challengeText()+'। ফোন খুলে “মোড” দেখো।':state.story||state.money!==1000?'ফিরে এসেছ! আগের খেলা যেমন ছিল তেমনই আছে।':'স্বাগতম! শহরটা তোমার। ফোন এলেই মিশন শুরু।');
