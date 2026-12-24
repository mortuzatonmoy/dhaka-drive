import * as THREE from './vendor/three.module.js';
import {advanceCar,exitCar,walkPlayer,carObstacle,vehicleBounds,pointBlocked,roadAt} from './physics.js?v=sound-2';
import {ROAD_CENTERS,ROAD_WIDTH,ROAD_SPACING,WORLD_MIN,WORLD_MAX,CITY_SPAN,roadIndex,blockIndex,bn} from './city-layout.js?v=sound-2';
import {CityWorld} from './city-world.js?v=sound-2';
import {personModel,vehicleModel} from './models.js?v=sound-2';
import {VEHICLES,PAINTS,money,Wanted,fineFor,hospitalBill,crashDamage,repairCost,signalState,junctionAt,clockText,rushHour,floodAt,CLOCK_RATE,DAY_MINUTES,SAVE_KEY,newSave,readSave} from './rules.js?v=sound-2';
import {PLACES,PEOPLE,STORY,JOBS,MissionRunner,makeJob,place} from './missions.js?v=sound-2';
import {PoliceForce} from './police.js?v=sound-2';
import {Sky} from './sky.js?v=sound-2';
import {GameAudio} from './audio.js?v=sound-2';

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

// --- Places and markers -------------------------------------------------------
const landmarks=[{name:'পুকুরপাড়',x:0,z:-72},{name:'বইয়ের রাস্তা',x:96,z:-24},{name:'রিকশার মোড়',x:-96,z:72},{name:'মাঠের রাস্তা',x:72,z:96},{name:'বাজারের রাস্তা',x:-48,z:-144}];
function ring(x,z,color,radius=2.5){const m=new THREE.Mesh(new THREE.RingGeometry(radius,radius+.28,36),new THREE.MeshBasicMaterial({color,side:THREE.DoubleSide,transparent:true,opacity:.8,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(x,.2,z);scene.add(m);return m;}
landmarks.forEach((p,i)=>{p.ring=ring(p.x,p.z,'#ffdb7d');p.gem=new THREE.Mesh(new THREE.OctahedronGeometry(.52),new THREE.MeshStandardMaterial({color:'#f8cd72',emissive:'#bd721d',emissiveIntensity:.4,roughness:.3}));p.gem.position.set(p.x,3.6,p.z);scene.add(p.gem);p.visited=state.visited.includes(i);p.ring.visible=p.gem.visible=!p.visited;});
function label(text,color){const c=document.createElement('canvas');c.width=512;c.height=112;const g=c.getContext('2d');g.fillStyle='#132b31';g.beginPath();g.roundRect(4,4,504,104,26);g.fill();g.fillStyle=color;g.fillRect(28,28,12,56);g.fillStyle='#fff8e2';g.font='bold 46px "Nirmala UI","Noto Sans Bengali",sans-serif';g.textBaseline='middle';g.textAlign='center';g.fillText(text,270,58,430);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false}));s.scale.set(6.4,1.4,1);return s;}
for(const p of PLACES){ring(p.x,p.z,p.color,2.9);const s=label(p.name,p.color);s.position.set(p.x,4.6,p.z);scene.add(s);}
const beacon=new THREE.Mesh(new THREE.CylinderGeometry(2.6,2.6,26,24,1,true),new THREE.MeshBasicMaterial({color:'#ffd35c',transparent:true,opacity:.3,side:THREE.DoubleSide,depthWrite:false,fog:false}));beacon.position.y=13;beacon.visible=false;scene.add(beacon);
const client=personModel('#c0597d');client.group.visible=false;scene.add(client.group);
const puffs=Array.from({length:14},()=>{const m=new THREE.Mesh(new THREE.IcosahedronGeometry(.4,1),new THREE.MeshBasicMaterial({color:'#4b5250',transparent:true,opacity:0,depthWrite:false}));m.visible=false;m.life=0;scene.add(m);return m;});

// --- Player, vehicles, city ---------------------------------------------------
const avatar=personModel('#f0c96b');scene.add(avatar.group);avatar.group.visible=false;
const vehicles=[];
function addVehicle({kind,color,hp=100,owned=null,x,z,yaw}){const spec=VEHICLES[kind],v={kind,color,hp,owned,spec,x,z,yaw,speed:0,steer:0,hx:spec.hx,hz:spec.hz,model:vehicleModel(kind,color)};scene.add(v.model.group);vehicles.push(v);
 const strays=vehicles.filter(o=>!o.owned&&o!==car&&o!==v);if(strays.length>3)removeVehicle(strays[0]);return v;}
function removeVehicle(v){v.model.dispose();const i=vehicles.indexOf(v);if(i>=0)vehicles.splice(i,1);}
let car=null,walker=null,mode='driving',paused=false,menu=null,down=null,camMode=0,elapsed=0,lastRoad='',toastTimer,walkPhase=0,speech=null;
car=addVehicle({...state.owned[state.active],owned:state.owned[state.active],x:-2.5,z:16,yaw:Math.PI});
const wanted=new Wanted(),missions=new MissionRunner(),city=new CityWorld(scene,car,compact),police=new PoliceForce(scene,compact);let obstacles=city.obstacles;
let punchAt=-9,hurtAt=-99,hornHeld=false,bankAt=0,ringAt=4,cooldown=0,offence=0,lastJunction=null,dialogQueue=[],dialogUntil=0,flooded=false;
const walking=()=>mode==='walking',focus=()=>walking()?walker:car,frozen=()=>paused||menu||down;

function toast(message){$('toast').textContent=message;$('toast').classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('visible'),3600);}
function showError(message){$('error').textContent=message;$('error').classList.remove('hidden');const reload=el('button','', 'আবার চেষ্টা করো');reload.onclick=()=>location.reload();$('error').appendChild(reload);}
function say(who,lines){dialogQueue.push(...lines.map(text=>({name:PEOPLE[who]?.name||who,text})));}
function runDialog(){if(elapsed<dialogUntil)return;const next=dialogQueue.shift();$('dialog').classList.toggle('hidden',!next);if(next){$('dialog-name').textContent=next.name;$('dialog-text').textContent=next.text;dialogUntil=elapsed+2.4+next.text.length*.045;}}
function clearKeys(){keys.clear();hornHeld=false;audio.horn(false);document.querySelectorAll('[data-key]').forEach(b=>b.classList.remove('active'));}
function pay(amount){state.money=Math.max(0,state.money+amount);if(amount>0)audio.cash();}
function crime(kind){const gained=wanted.crime(kind);police.alert();if(gained>0)toast(wanted.stars===1?'পুলিশ তোমাকে খুঁজছে!':'ওয়ান্টেড স্টার বেড়েছে!');}

// --- Pause, panels ------------------------------------------------------------
function pause(value){paused=value;clearKeys();$('pause-screen').classList.toggle('hidden',!paused);$('pause').textContent=paused?'▶':'Ⅱ';$('pause').setAttribute('aria-label',paused?'আবার চালাও':'বিরতি');armRestart(false);audio.hold(Boolean(frozen()));if(paused){save();$('resume').focus();}}
function openPanel(name){if(paused||down)return;menu=name;clearKeys();audio.hold(true);$('panel').classList.remove('hidden');renderPanel();$('panel-close').focus();}
function closePanel(){menu=null;$('panel').classList.add('hidden');audio.hold(paused);save();}
function row(title,detail,action,run,{disabled=false,color,initial}={}){const r=el('div','row');if(color){const d=el('span','dot',initial||'');d.style.background=color;r.append(d);}const text=el('div');text.append(el('b','',title),el('small','',detail));r.append(text);if(action){const b=el('button','',action);b.disabled=disabled;b.onclick=run;r.append(b);}return r;}
function renderPanel(){const body=$('panel-body');body.replaceChildren();if(menu==='phone'){$('panel-title').textContent='ফোন';phonePanel(body);}else{$('panel-title').textContent='মামুনের গ্যারেজ · '+money(state.money);garagePanel(body);}}
function phonePanel(body){
 const story=STORY[state.story];
 if(missions.mission){body.append(el('h3','','এখন চলছে'),row(missions.mission.title,missions.objective(kindNow()),'বাদ দাও',()=>{closePanel();handle(missions.fail('মিশন বাদ দিয়েছ।'));}));return;}
 body.append(el('h3','','গল্প'));
 if(story){const p=PEOPLE[story.giver];body.append(row(p.name+' · '+story.title,p.role+' · পুরস্কার '+money(story.reward),'কথা বলো',()=>{closePanel();begin(story);},{color:p.color,initial:[...new Intl.Segmenter('bn').segment(p.name)][0].segment,disabled:wanted.stars>0}));}
 else body.append(row('গল্প শেষ!','সব মিশন শেষ করেছ। এখন শহরটা তোমার।'));
 body.append(el('h3','','টুকটাক কাজ'));for(const [type,j]of Object.entries(JOBS))body.append(row(j.title,j.hint,'শুরু',()=>{closePanel();begin(makeJob(type,focus()));},{disabled:wanted.stars>0}));
 if(wanted.stars)body.append(el('small','','পুলিশের হাত থেকে বাঁচলে তবেই নতুন কাজ নেওয়া যাবে।'));
}
function garagePanel(body){
 const here=vehicles.find(v=>v.owned&&Math.hypot(v.x-place('garage').x,v.z-place('garage').z)<16)||null,redo=()=>{save();renderPanel();};
 if(here){const cost=repairCost(here.hp);body.append(el('h3','',here.spec.name),row('মেরামত',here.hp>=100?'গাড়ি একদম ঠিক আছে':'অবস্থা '+bn(Math.round(here.hp))+'%',money(cost),()=>{pay(-cost);here.hp=here.owned.hp=100;redo();},{disabled:cost===0||state.money<cost}));
  body.append(row('রং বদলাও','৳৩০০। রং বদলালে পুলিশ আর চিনতে পারে না।'));const list=el('div','paints');for(const c of PAINTS){const b=el('button',c===here.color?'current':'');b.style.background=c;b.setAttribute('aria-label','রং '+c);b.disabled=c===here.color||state.money<300;b.onclick=()=>{pay(-300);here.color=here.owned.color=c;here.model.dispose();here.model=vehicleModel(here.kind,c);scene.add(here.model.group);if(wanted.stars&&!lastSeen){wanted.clear();police.clear();}syncMode();redo();};list.append(b);}body.append(list);}
 body.append(el('h3','','তোমার গাড়ি'));state.owned.forEach((o,i)=>{const out=vehicles.find(v=>v.owned===o);body.append(row(VEHICLES[o.kind].name,'অবস্থা '+bn(Math.round(o.hp))+'%',out===car&&!walking()?'চালাচ্ছ':'বের করো',()=>{takeOut(i);closePanel();},{disabled:out===car&&!walking(),color:o.color}));});
 body.append(el('h3','','কেনো'));const full=state.owned.length>=8;for(const [kind,s]of Object.entries(VEHICLES))if(s.price)body.append(row(s.name,'সর্বোচ্চ '+bn(Math.round(s.max*3.6))+' কিমি/ঘণ্টা'+(full?' · গ্যারেজ ভরা':''),money(s.price),()=>{pay(-s.price);state.owned.push({kind,color:s.color,hp:100});takeOut(state.owned.length-1);redo();toast(s.name+' এখন তোমার!');},{disabled:full||state.money<s.price}));
}
/** Bring an owned vehicle out beside the garage and make it the current one. */
function takeOut(i){const o=state.owned[i],g=place('garage');state.active=i;if(!walking()&&car.owned!==o)leaveSeat(g.x+5.6,g.z);for(const v of [...vehicles])if(v.owned&&v!==car)removeVehicle(v);const old=vehicles.find(v=>v.owned===o);if(old)removeVehicle(old);if(car?.owned&&vehicles.includes(car))removeVehicle(car);if(o.hp<30)o.hp=30;car=addVehicle({...o,owned:o,x:g.x-1.5,z:g.z-3,yaw:0});syncMode();}
function leaveSeat(x,z){walker={x,z,y:.22,yaw:car.yaw,speed:0,vy:0};mode='walking';}

// --- Missions -----------------------------------------------------------------
const kindNow=()=>walking()?null:car.kind;
const context=()=>{const p=focus();return {x:p.x,z:p.z,speed:p.speed,kind:kindNow(),stars:wanted.stars};};
function begin(mission){if(mission.lines)say(mission.giver,mission.lines);if(mission.clock!==undefined)state.clock=mission.clock;if(mission.rain){sky.setRain(true,260);sky.wet=Math.max(sky.wet,.7);}missions.start(mission,context());toast(mission.title+' শুরু!');}
function handle(events){for(const e of events){
 if(e.type==='heat'){wanted.raise(e.stars);police.alert();}
 else if(e.type==='step'){audio.tone(880,.2,.15,'triangle');}
 else if(e.type==='checkpoint'){audio.tone(1040,.18,.16,'triangle');toast('চেকপয়েন্ট! বাকি '+bn(e.left)+'টি');}
 else if(e.type==='person'&&e.way==='out'){client.group.position.set(e.x+5.4,.22,e.z);client.group.visible=true;client.until=elapsed+8;}
 else if(e.type==='person')client.group.visible=false;
 else if(e.type==='done'){pay(e.mission.reward);if(e.mission.id==='job')state.jobs++;else{state.story++;ringAt=elapsed+14;if(e.mission.outro)say(e.mission.giver,[e.mission.outro]);}audio.good();toast(e.mission.title+' শেষ! পেলে '+money(e.mission.reward));client.until=client.until||0;save();}
 else if(e.type==='fail'){audio.bad();client.group.visible=false;dialogQueue.length=0;toast('মিশন ব্যর্থ: '+e.reason);}
}}

// --- Getting in and out, police, hospital ------------------------------------
function syncMode(){const w=walking();avatar.group.visible=w;for(const v of vehicles)if(v.model.driver)v.model.driver.group.visible=v===car&&!w;document.body.classList.toggle('walking',w);$('mode-label').textContent=w?'পায়ে হাঁটা':car.spec.name;$('car-name').textContent=w?'পায়ে হেঁটে':car.spec.name;$('drive-label').textContent=w?'হাঁটো':'চালাও';$('brake-label').textContent=w?'দৌড়াও':'ব্রেক';$('accelerate-label').textContent=w?'সামনে':'চালাও';$('action').textContent=$('action-label').textContent=w?'ঘুসি':'হর্ন';$('action-key').textContent=w?'X':'H';$('vehicle-hp').style.visibility=w?'hidden':'visible';$('game').dataset.mode=mode;$('game').dataset.vehicle=w?'':car.kind;}
const solids=()=>obstacles.concat(vehicles.filter(v=>v!==car||walking()).map(vehicleBounds));
function reachable(){
 const parked=vehicles.map(v=>({v,d:Math.max(0,Math.hypot(v.x-walker.x,v.z-walker.z)-Math.max(0,v.hz-2.15))})).filter(o=>o.d<3.5).sort((a,b)=>a.d-b.d)[0];if((walker.y||0)>1)return null;if(parked)return {v:parked.v,name:parked.v.spec.name};
 const unit=police.units.find(u=>u.foot&&Math.hypot(u.x-walker.x,u.z-walker.z)<3.4);if(unit)return {unit,name:VEHICLES.police.name};
 const actor=city.nearestVehicle(walker.x,walker.z,3.7);return actor?{actor,name:VEHICLES[actor.kind].name}:null;
}
function interact(){if(frozen())return;
 if(!walking()){
  if(Math.abs(car.speed)>1.2){toast('আগে ব্রেক করে থামো।');return;}
  const p=exitCar(car,obstacles.concat(city.dynamic,vehicles.filter(v=>v!==car).map(carObstacle)));if(!p){toast('পাশে জায়গা নেই। একটু সরিয়ে নাও।');return;}
  car.speed=0;walker={...p,vy:0};mode='walking';clearKeys();syncMode();updateCamera(1,true);return;
 }
 const near=reachable();
 if(near){
  if(near.v)car=near.v;
  else if(near.unit){const u=near.unit;const at={x:u.x,z:u.z,yaw:u.yaw};police.remove(u);car=addVehicle({kind:'police',color:VEHICLES.police.color,...at});crime('stealPolice');}
  else{const t=city.takeVehicle(near.actor,walker);car=addVehicle({kind:t.kind,color:t.color,x:t.x,z:t.z,yaw:t.yaw});crime('steal');if(t.driver&&state.speech)talk(t.driver,'চালক',['আরে! আমার গাড়ি! ধরো ওকে!','ভাই, এইটা কী করলেন!','পুলিশ! পুলিশ ডাকো!']);}
  mode='driving';walker=null;car.speed=0;clearKeys();syncMode();updateCamera(1,true);if(car.hp<=0)toast('গাড়িটা নষ্ট। অন্য একটা নাও।');return;
 }
 usePlace(true);
}
function placeHere(){const p=focus();return PLACES.find(q=>Math.hypot(p.x-q.x,p.z-q.z)<5.5&&Math.abs(p.speed)<3&&(p.y||0)<1)||null;}
function usePlace(){const p=placeHere();if(!p||frozen())return false;
 if(p.id==='garage'){openPanel('garage');return true;}
 if(p.id==='tea'||p.id==='hospital'){const cost=p.id==='tea'?50:200,gain=p.id==='tea'?40:100;if(state.health>=100)toast('তুমি একদম সুস্থ আছ।');else if(state.money<cost)toast('টাকা কম। লাগবে '+money(cost));else{pay(-cost);state.health=Math.min(100,state.health+gain);toast(p.id==='tea'?'এক কাপ চা আর বিস্কুট। শরীর চাঙ্গা!':'চিকিৎসা হয়ে গেছে।');}return true;}
 toast(wanted.stars?'নিজে থেকেই থানায়? সাহস আছে!':'থানা। আইন মেনে চলো।');return true;}
/** Busted or badly hurt: a short screen, then back on your feet beside your own car. */
function knockOut(kind){if(down)return;clearKeys();const cost=kind==='police'?fineFor(wanted.stars,state.money):hospitalBill(state.money);handle(missions.fail(kind==='police'?'পুলিশ ধরে ফেলেছে।':'তুমি আহত হয়েছ।'));down={kind,until:performance.now()+3300};$('down-title').textContent=kind==='police'?'ধরা পড়েছ!':'আহত!';$('down-text').textContent=(kind==='police'?'জরিমানা ':'হাসপাতালের বিল ')+money(cost);$('down-screen').classList.remove('hidden');state.money-=cost;$('hurt').style.opacity=0;}
function recover(){const p=place(down.kind==='police'?'police':'hospital');down=null;$('down-screen').classList.add('hidden');wanted.clear();police.clear();state.health=100;for(const v of [...vehicles])removeVehicle(v);const o=state.owned[state.active];if(o.hp<40)o.hp=40;car=addVehicle({...o,owned:o,x:p.x-1.5,z:p.z-6,yaw:0});walker={x:p.x+5.2,z:p.z,y:.22,yaw:-Math.PI/2,speed:0,vy:0};mode='walking';city.updateDistrict(p.x,p.z);city.resetPopulation(walker);obstacles=city.obstacles;lastSeen=false;syncMode();updateCamera(1,true);save();}
/** Put the current vehicle upright on the nearest road, or bring your own car to you. */
function toRoad(){if(frozen())return;const p=focus();if(walking()&&wanted.stars){toast('পুলিশের সামনে গাড়ি আনানো যাবে না।');return;}
 if(walking()&&!car.owned){const own=vehicles.find(v=>v.owned);if(own)car=own;else{const o=state.owned[state.active];car=addVehicle({...o,owned:o,x:p.x,z:p.z,yaw:0});}}
 const ix=roadIndex(p.x),iz=roadIndex(p.z),alongZ=Math.abs(p.x-ROAD_CENTERS[ix])<=Math.abs(p.z-ROAD_CENTERS[iz]);
 if(alongZ)Object.assign(car,{x:ROAD_CENTERS[ix]+(walking()?6:2.7),z:Math.max(WORLD_MIN+6,Math.min(WORLD_MAX-6,p.z)),yaw:0});else Object.assign(car,{x:Math.max(WORLD_MIN+6,Math.min(WORLD_MAX-6,p.x)),z:ROAD_CENTERS[iz]-(walking()?6:2.7),yaw:Math.PI/2});
 car.speed=0;car.steer=0;syncMode();updateCamera(1,true);toast(walking()?'তোমার গাড়ি কাছের রাস্তায়।':'গাড়ি রাস্তায় ফিরেছে।');}
function action(){if(frozen())return;audio.unlock();
 if(!walking()){if(car.spec.sound==='bell')audio.bell();else hornHeld=true;const n=city.actors.filter(a=>a.kind==='person'&&!a.flee&&!a.fight&&!a.crash&&Math.hypot(a.pose.x-car.x-Math.sin(car.yaw)*7,a.pose.z-car.z-Math.cos(car.yaw)*7)<5);for(const a of n)a.flee={until:city.time+1.6,x:car.x,z:car.z};return;}
 if(elapsed-punchAt<.42)return;punchAt=elapsed;const officer=police.punch(walker.x,walker.z,walker.yaw),hit=officer||city.punch(walker.x,walker.z,walker.yaw);audio.punch(Boolean(hit));
 if(officer)crime('police');else if(hit){crime('punch');if(state.speech&&!hit.down)talk(hit.actor,'পথচারী',hit.actor.fight?['আয়, দেখি কত জোর!','আমাকে চিনিস?']:['ও মাগো! বাঁচাও!','ভাই, মারেন কেন?']);}}
function armRestart(on){$('restart').dataset.armed=on?'1':'';$('restart').textContent=on?'নিশ্চিত? আবার চাপলে সব মুছবে':'সব মুছে নতুন খেলা';}
function restart(){if(!$('restart').dataset.armed){armRestart(true);return;}const {sound,speech:talkOn}=state;Object.assign(state,newSave(),{sound,speech:talkOn});missions.stop();dialogQueue.length=0;client.group.visible=false;for(const p of landmarks){p.visited=false;p.ring.visible=p.gem.visible=true;}wanted.clear();police.clear();sky.setRain(false,100);sky.wet=0;for(const v of [...vehicles])removeVehicle(v);const o=state.owned[0];car=addVehicle({...o,owned:o,x:-2.5,z:16,yaw:Math.PI});walker=null;mode='driving';city.updateDistrict(car.x,car.z);city.resetPopulation(car);obstacles=city.obstacles;ringAt=elapsed+4;syncMode();updateCamera(1,true);save();pause(false);}

// --- Input --------------------------------------------------------------------
$('pause').onclick=()=>pause(!paused);$('resume').onclick=()=>pause(false);$('restart').onclick=restart;$('reset').onclick=toRoad;$('interact').onclick=interact;$('phone').onclick=()=>menu?closePanel():openPanel('phone');$('panel-close').onclick=closePanel;$('panel').onclick=e=>{if(e.target===$('panel'))closePanel();};
function toggleSound(){state.sound=!state.sound;audio.setOn(state.sound);if(state.sound)audio.unlock();toggles();save();}
$('sound-quick').onclick=toggleSound;
function toggles(){$('sound-toggle').textContent=state.sound?'শব্দ চালু':'শব্দ বন্ধ';$('sound-toggle').setAttribute('aria-pressed',String(state.sound));$('sound-quick').textContent=state.sound?'শব্দ চালু':'শব্দ বন্ধ';$('sound-quick').setAttribute('aria-pressed',String(state.sound));$('dialogue-toggle').textContent=state.speech?'কথা চালু':'কথা বন্ধ';$('dialogue-toggle').setAttribute('aria-pressed',String(state.speech));}
$('sound-toggle').onclick=toggleSound;$('dialogue-toggle').onclick=()=>{state.speech=!state.speech;if(!state.speech)speech=null;toggles();save();};
$('camera').onclick=()=>{camMode=(camMode+1)%3;toast(['পেছন থেকে দেখা','উঁচু থেকে দেখা','কাছ থেকে দেখা'][camMode]);updateCamera(1,true);};
$('action').addEventListener('pointerdown',e=>{e.preventDefault();$('action').setPointerCapture(e.pointerId);action();});for(const n of ['pointerup','pointercancel','lostpointercapture'])$('action').addEventListener(n,()=>hornHeld=false);
renderer.domElement.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&walking())action();});
const bindings={KeyW:'ArrowUp',KeyS:'ArrowDown',KeyA:'ArrowLeft',KeyD:'ArrowRight'};
window.addEventListener('keydown',e=>{audio.unlock();const k=bindings[e.code]||e.code;
 if(e.code==='Escape'){if(!e.repeat){if(menu)closePanel();else pause(!paused);}return;}
 if(menu){if(e.code==='KeyP'&&!e.repeat)closePanel();return;}if(paused)return;
 if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','ShiftLeft','ShiftRight'].includes(k)){e.preventDefault();if(!down)keys.add(k);}
 if(e.repeat)return;const act={KeyR:toRoad,KeyC:()=>$('camera').click(),KeyE:interact,KeyF:interact,KeyP:()=>openPanel('phone'),KeyQ:toggleSound,KeyH:()=>{if(!walking())action();},KeyX:()=>{if(walking())action();},KeyM:()=>$('map-toggle').click()}[e.code];act?.();});
window.addEventListener('keyup',e=>{keys.delete(bindings[e.code]||e.code);if(e.code==='KeyH')hornHeld=false;});window.addEventListener('pointerdown',()=>audio.unlock());window.addEventListener('blur',()=>pause(true));document.addEventListener('visibilitychange',()=>{if(document.hidden)pause(true);});window.addEventListener('pagehide',save);
for(const b of document.querySelectorAll('[data-key]')){b.addEventListener('pointerdown',e=>{e.preventDefault();if(frozen())return;b.setPointerCapture(e.pointerId);keys.add(b.dataset.key);b.classList.add('active');});const release=()=>{keys.delete(b.dataset.key);b.classList.remove('active');};b.addEventListener('pointerup',release);b.addEventListener('pointercancel',release);b.addEventListener('lostpointercapture',release);b.addEventListener('contextmenu',e=>e.preventDefault());}
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));});renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();pause(true);showError('3D প্রদর্শন বন্ধ হয়ে গেছে। আবার চেষ্টা করো।');});

// --- Drawing ------------------------------------------------------------------
const camTarget=new THREE.Vector3(),desiredCam=new THREE.Vector3(),desiredTarget=new THREE.Vector3(),projected=new THREE.Vector3();
function syncModels(dt){for(const v of vehicles){v.model.group.position.set(v.x,0,v.z);v.model.group.rotation.set(0,v.yaw,-(v.steer||0)*Math.min(Math.abs(v.speed)/19,1)*(v.kind==='bike'?.3:.045));v.model.wheels.forEach(w=>w.rotation.x+=v.speed*dt/.4);}
 if(walker){avatar.group.position.set(walker.x,walker.y,walker.z);avatar.group.rotation.y=walker.yaw;walkPhase+=Math.abs(walker.speed)*dt*3.3;avatar.legs.forEach((l,i)=>l.rotation.x=walker.speed?Math.sin(walkPhase+i*Math.PI)*.53:0);const swing=Math.max(0,1-(elapsed-punchAt)/.3);avatar.arms.forEach((a,i)=>a.rotation.x=(walker.speed?-Math.sin(walkPhase+i*Math.PI)*.43:0)-(i===0?Math.sin(swing*Math.PI)*1.7:0));}
 for(const m of puffs){if(m.life<=0){m.visible=false;continue;}m.life-=dt*.8;m.position.y+=dt*1.5;m.scale.setScalar(1.9-m.life);m.material.opacity=Math.max(0,m.life)*.45;}
 if(!walking()&&car.hp<30&&dt&&Math.random()<dt*7){const m=puffs.find(p=>p.life<=0);if(m){m.life=1;m.visible=true;m.position.set(car.x+Math.sin(car.yaw)*car.hz*.75,1.1,car.z+Math.cos(car.yaw)*car.hz*.75);}}}
function updateCamera(dt,snap=false){const p=focus(),w=walking(),sx=Math.sin(p.yaw),cz=Math.cos(p.yaw),y=w?p.y:0,big=w?0:Math.max(0,car.hz-2.15);
 if(w){const back=camMode===1?7:camMode===2?3.4:5.3;desiredCam.set(p.x-sx*back,y+(camMode===1?12:3.1),p.z-cz*back);desiredTarget.set(p.x+sx*1.7,y+1.3,p.z+cz*1.7);}
 else if(camMode===0){desiredCam.set(car.x-sx*(10+big*2.4),5.5+big*1.3,car.z-cz*(10+big*2.4));desiredTarget.set(car.x+sx*4,1.1+big*.5,car.z+cz*4);}
 else if(camMode===1){desiredCam.set(car.x-sx*11,19+big*2,car.z-cz*11);desiredTarget.set(car.x,0,car.z);}
 else{const f=.8+big*2;desiredCam.set(car.x+sx*f,1.45+big*.4,car.z+cz*f);desiredTarget.set(car.x+sx*20,1.4,car.z+cz*20);}
 if(w||camMode!==2){for(const o of obstacles){if(o.kind==='water'||o.kind==='stairs')continue;if(Math.abs(desiredCam.x-o.x)<o.hx+.7&&Math.abs(desiredCam.z-o.z)<o.hz+.7){desiredCam.x=p.x-sx*(2.4+big*1.6);desiredCam.z=p.z-cz*(2.4+big*1.6);desiredCam.y=y+4.4+big;break;}}}
 camera.fov=w?60:57+Math.abs(car.speed)*.22;camera.updateProjectionMatrix();const a=snap?1:1-Math.exp(-dt*8);camera.position.lerp(desiredCam,a);camTarget.lerp(desiredTarget,a);camera.lookAt(camTarget);for(const v of vehicles)v.model.group.visible=v!==car||w||camMode!==2;
}
const mapCtx=$('map').getContext('2d');let wholeMap=false;
$('map-toggle').onclick=()=>{wholeMap=!wholeMap;$('map-toggle').textContent=wholeMap?'কাছের রাস্তা':'পুরো শহর';drawMap();};
function drawMap(){const ctx=mapCtx,p=focus();ctx.clearRect(0,0,240,240);ctx.fillStyle='#203b3e';ctx.fillRect(0,0,240,240);const span=wholeMap?CITY_SPAN+70:240,scale=240/span,centerX=wholeMap?(WORLD_MIN+WORLD_MAX)/2:p.x,centerZ=wholeMap?(WORLD_MIN+WORLD_MAX)/2:p.z,px=x=>120-(x-centerX)*scale,pz=z=>120-(z-centerZ)*scale;
 // Drawn so that left on the map is left on screen.
 ctx.strokeStyle='#66736b';ctx.lineWidth=Math.max(1,ROAD_WIDTH*scale);for(const v of ROAD_CENTERS){ctx.beginPath();ctx.moveTo(px(v),pz(WORLD_MIN));ctx.lineTo(px(v),pz(WORLD_MAX));ctx.stroke();ctx.beginPath();ctx.moveTo(px(WORLD_MIN),pz(v));ctx.lineTo(px(WORLD_MAX),pz(v));ctx.stroke();}
 const dot=(x,z,r,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(px(x),pz(z),r,0,Math.PI*2);ctx.fill();};
 const pinned=(x,z,r,c,text)=>{let dx=px(x)-120,dz=pz(z)-120;const k=Math.max(Math.abs(dx),Math.abs(dz))/108,off=k>1;if(off){dx/=k;dz/=k;}ctx.fillStyle=c;ctx.beginPath();ctx.arc(120+dx,120+dz,r,0,Math.PI*2);ctx.fill();if(text&&!off){ctx.fillStyle='#14292f';ctx.font='bold 11px "Nirmala UI","Noto Sans Bengali",sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,120+dx,121+dz);}};
 if(!wholeMap){for(const b of city.chunks.values()){ctx.fillStyle=b.type==='pond'?'#488d9a':b.type==='buildings'?'#294749':'#60835c';const s=24*scale;ctx.fillRect(px(ROAD_CENTERS[b.i]+12)-s,pz(ROAD_CENTERS[b.j]+12)-s,s,s);}for(const a of city.actors)dot(a.pose.x,a.pose.z,a.kind==='person'?1.4:2.2,a.fight?'#ff6a4d':a.kind==='person'?'#d7d5b6':'#a6c1af');}
 for(const q of landmarks)if(!q.visited)dot(q.x,q.z,wholeMap?2.4:4,'#f4cd7c');
 for(const q of PLACES){if(wholeMap)dot(q.x,q.z,3,q.color);else if(Math.abs(q.x-p.x)<118&&Math.abs(q.z-p.z)<118)pinned(q.x,q.z,8.5,q.color,q.short);}
 for(const u of police.units){dot(u.x,u.z,wholeMap?2.5:5,Math.floor(elapsed*3)%2?'#4b8dff':'#ff5146');if(u.foot)dot(u.foot.x,u.foot.z,3,'#4b8dff');}
 if(walker)pinned(car.x,car.z,5,'#f3836b');const t=missions.target;if(t){pinned(t.x,t.z,8,'#ffd35c','');}
 ctx.save();ctx.translate(px(p.x),pz(p.z));ctx.rotate(Math.PI-p.yaw);ctx.beginPath();ctx.moveTo(0,9);ctx.lineTo(-6,-6);ctx.lineTo(0,-3);ctx.lineTo(6,-6);ctx.closePath();ctx.fillStyle='#fff6dd';ctx.fill();ctx.strokeStyle='#14292f';ctx.lineWidth=1.5;ctx.stroke();ctx.restore();
}
const driverLines=['ওই গাধা! রাস্তা দেখে চালা!','ধুর শালা! গাড়িটা তো লাগিয়ে দিলি!','চোখে দেখিস না নাকি? আস্তে চালা!','ড্রাইভিং শিখে রাস্তায় নাম, ভাই!'];
function talk(actor,name,lines){speech={actor,until:elapsed+4.5};$('speech-text').textContent=lines[Math.floor(Math.random()*lines.length)];$('speaker').textContent=name;}
function react(event){if(!state.speech)return;talk(event.actor,event.kind==='person'?'পথচারী':event.kind==='bike'?'সাইকেল আরোহী':'অন্য চালক',event.kind==='person'?['এই! মানুষ হাঁটছে, দেখিস না?']:event.broken?['আরে ধুর! আমার সাইকেলটা ভেঙে দিলি!']:event.kind==='bike'?['ওই! সাইকেলে ধাক্কা দিলি কেন?']:driverLines);}
function drawSpeech(){if(!speech||elapsed>speech.until){speech=null;$('speech').classList.add('hidden');return;}const p=speech.actor.pose;projected.set(p.x,2.8,p.z).project(camera);const visible=projected.z>-1&&projected.z<1&&Math.abs(projected.x)<.92&&Math.abs(projected.y)<.75;$('speech').classList.toggle('hidden',!visible);if(!visible)return;const half=Math.min(155,innerWidth*.41);$('speech').style.left=Math.max(half+8,Math.min(innerWidth-half-8,(projected.x+1)*innerWidth/2))+'px';$('speech').style.top=((1-projected.y)*innerHeight/2)+'px';}

// --- Simulation ---------------------------------------------------------------
const controls=()=>({up:keys.has('ArrowUp'),down:keys.has('ArrowDown'),left:keys.has('ArrowLeft'),right:keys.has('ArrowRight'),brake:keys.has('Space'),run:keys.has('Space')||keys.has('ShiftLeft')||keys.has('ShiftRight')});
let lastTime=performance.now(),hudTime=0,saveTime=0,lastSeen=false,siren=Infinity;
function hurt(amount){if(amount<=0)return;state.health=Math.max(0,state.health-amount);hurtAt=elapsed;}
function drive(dt){
 const c=controls(),deep=sky.wet>.35&&floodAt(car.x,car.z),dead=car.hp<=0,slow=(deep?1-sky.wet*.55:1)*(car.hp<30?.7:1),spec=dead?{...car.spec,max:0,reverse:0}:slow<1?{...car.spec,max:car.spec.max*slow,accel:car.spec.accel*slow}:car.spec;
 if(deep&&!flooded)toast('রাস্তায় পানি জমেছে! গাড়ি আস্তে চলবে।');flooded=deep;
 const {x,z,yaw,speed,steer}=car,result=advanceCar({x,z,yaw,speed,steer},c,dt,obstacles.concat(city.dynamic,vehicles.filter(v=>v!==car).map(vehicleBounds),police.obstacles()),spec);Object.assign(car,result.car);
 for(const k of result.contacts){const o=k.obstacle,actor=o.actor;let force=k.speed;
  if(actor?.police){police.shove(actor,k.normal,Math.min(14,k.impulse/1300));if(k.speed>5&&cooldown<=0)crime('police');force*=.6;}
  else if(actor){const event=city.impact(k);if(!event)continue;force*=Math.min(1,k.mass/1200)*.6;if(event.kind==='person'&&event.fallen){crime('person');city.panic(car.x,car.z,24);}else if(event.kind==='bike'&&event.fallen){crime('bike');city.panic(car.x,car.z,18);}else if(k.speed>4&&cooldown<=0)crime('bump');if(cooldown<=0)react(event);}
  if(force>1.5&&cooldown<=0){audio.crash(force);cooldown=.7;}const d=crashDamage(force,car.spec);car.hp=Math.max(0,car.hp-d.vehicle);hurt(d.player);if(car.owned)car.owned.hp=car.hp;if(car.hp<=0&&!dead)toast('গাড়ি নষ্ট হয়ে গেছে! নেমে পড়ো।');}
 // Red lights: a sergeant sometimes notices.
 const j=junctionAt(car.x,car.z);if(j&&!lastJunction&&Math.abs(car.speed)>4&&!wanted.stars&&!missions.mission&&elapsed>offence){const axis=Math.abs(Math.cos(car.yaw))>.7?'z':'x';if(signalState(axis,j.ix,j.iz,city.time)==='red'&&Math.random()<.3&&state.money>=100){offence=elapsed+25;pay(-100);toast('লাল বাতি ভেঙেছ! ট্রাফিক সার্জেন্ট ৳১০০ জরিমানা করল।');}}lastJunction=j;
 if(c.up&&Math.abs(car.speed)>8&&Math.abs(car.x-ROAD_CENTERS[roadIndex(car.x)])>11&&Math.abs(car.z-ROAD_CENTERS[roadIndex(car.z)])>11)city.panic(car.x,car.z,11,3);
}
function walk(dt){
 const wall=obstacles.filter(o=>o.kind!=='stairs');for(const s of city.surfaces)if(s.kind==='step'&&s.y>walker.y+.4)wall.push(s);
 if(walker.y<2)wall.push(...vehicles.map(carObstacle),...city.dynamic.filter(o=>o.kind!=='person'||!(o.actor.flee||o.actor.fight)),...police.units.map(carObstacle));
 const stuck=pointBlocked(walker.x,walker.z,wall),before={x:walker.x,z:walker.z};walker=walkPlayer(walker,controls(),dt,stuck?obstacles.filter(o=>o.kind!=='stairs'):wall);if(Math.hypot(walker.x-before.x,walker.z-before.z)<.001)walker.speed=0;
 const floor=city.surfaceHeight(walker.x,walker.z,walker.y);if(floor>=walker.y-.08){if(walker.vy<-7)hurt(-walker.vy*3.2);walker.y=floor;walker.vy=0;}else{walker.vy-=9.81*dt;walker.y+=walker.vy*dt;if(walker.y<=floor){if(walker.vy<-7)hurt(-walker.vy*3.2);walker.y=floor;walker.vy=0;}}
}
function simulate(dt){
 elapsed+=dt;cooldown-=dt;state.clock=(state.clock+dt*CLOCK_RATE)%DAY_MINUTES;
 city.setEnvironment({night:sky.night??0,wet:sky.wet,jam:rushHour(state.clock)?.5:sky.rain>.5?.75:1});city.blockers=vehicles.filter(v=>v!==car||walking()).concat(police.units);
 const f=walking()?Object.assign(walker,{onFoot:true}):car;city.update(dt,f,car);obstacles=city.obstacles;
 for(const e of city.events)if(e.type==='punched'){hurt(e.damage);audio.punch(true);}
 if(walking())walk(dt);else drive(dt);
 const p=focus(),law=police.update(dt,{x:p.x,z:p.z,y:p.y||0,speed:p.speed,reach:car.hz,onFoot:walking()},wanted.stars,obstacles);lastSeen=law.seen;grabbing=law.grabbing;
 if(law.ram){hurt(law.ram.speed*2.2);audio.crash(law.ram.speed*.6);}
 if(wanted.update(dt,law.seen))toast(wanted.stars?'একটা স্টার কমেছে। লুকিয়ে থাকো!':'পুলিশ তোমাকে হারিয়ে ফেলেছে!');
 siren=wanted.stars?police.nearest(p):Infinity;
 if(elapsed-hurtAt>9&&state.health<50)state.health=Math.min(50,state.health+dt*2);
 handle(missions.update(context(),dt));if(law.busted)knockOut('police');else if(state.health<=0)knockOut('hospital');
 landmarks.forEach((q,i)=>{if(q.visited)return;if(Math.hypot(p.x-q.x,p.z-q.z)<4.5){q.visited=true;q.ring.visible=q.gem.visible=false;state.visited.push(i);pay(500);toast(q.name+' দেখা হলো! পেলে '+money(500));save();}q.gem.rotation.y+=dt*.8;q.gem.position.y=3.5+Math.sin(elapsed*2+q.x)*.22;q.ring.material.opacity=.55+Math.sin(elapsed*2)*.2;});
 const t=missions.target,s=missions.step;beacon.visible=Boolean(t);if(t){beacon.position.set(t.x,13,t.z);beacon.scale.setScalar(1);beacon.material.opacity=.22+Math.sin(elapsed*3)*.07;}
 if(s?.person==='in'){client.group.visible=true;client.group.position.set(s.x+5.4,.22,s.z);client.group.rotation.y=-Math.PI/2;client.arms[0].rotation.x=-2.7+Math.sin(elapsed*6)*.3;client.until=0;}else{client.arms[0].rotation.x=0;if(client.until&&elapsed>client.until){client.group.visible=false;client.until=0;}}
 if(!missions.mission&&!wanted.stars&&STORY[state.story]&&elapsed>ringAt){ringAt=elapsed+75;audio.ring();toast(PEOPLE[STORY[state.story].giver].name+' ফোন করছে। '+(compact?'“ফোন” চাপো।':'P চাপো।'));}
 if(Math.random()<dt*(rushHour(state.clock)?.5:.12))audio.distantHorn();saveTime+=dt;if(saveTime>10){saveTime=0;save();}
 runDialog();
}
let grabbing=false;
function hud(){
 const p=focus(),w=walking(),speed=Math.abs(p.speed),stars=wanted.stars;
 $('speed').textContent=bn(Math.round(speed*3.6));$('speed-bar').style.width=Math.min(100,speed/(w?5.2:car.spec.max)*100)+'%';$('gear').textContent=w?'পা':car.speed<-.15?'R':car.speed>.15?'D':'N';
 $('stars').replaceChildren(el('b','','★'.repeat(stars)),'★'.repeat(5-stars));$('stars').classList.toggle('hiding',stars>0&&!lastSeen);$('stars').setAttribute('aria-label','ওয়ান্টেড স্টার '+bn(stars));
 $('money').textContent=money(state.money);$('health-bar').style.width=state.health+'%';$('vehicle-bar').style.width=car.hp+'%';$('hurt').style.opacity=elapsed-hurtAt<.35?.75:state.health<25?.35:0;
 $('clock').textContent=clockText(state.clock)+(sky.rain>.3?' · বৃষ্টি':rushHour(state.clock)?' · জ্যাম':'');$('progress').textContent='জায়গা '+bn(landmarks.filter(q=>q.visited).length)+' / ৫';
 const m=missions.mission,t=missions.target;$('mission-title').textContent=m?m.title:stars?'পুলিশ পিছু নিয়েছে':'খোলা শহর';$('mission-time').textContent=missions.time!==null&&m?bn(Math.floor(missions.time/60))+':'+bn(String(Math.floor(missions.time%60)).padStart(2,'0')):'';$('mission-time').classList.toggle('late',missions.time!==null&&missions.time<15);
 const here=placeHere();$('objective').textContent=grabbing?'পুলিশ ধরে ফেলছে, পালাও!':m?missions.objective(kindNow())+(t?' · '+bn(Math.round(Math.hypot(t.x-p.x,t.z-p.z)/10)*10)+' মি':''):stars?(lastSeen?'পুলিশের চোখের আড়ালে যাও':'লুকিয়ে থাকো, স্টার কমছে…'):STORY[state.story]?'ফোন খুলে মিশন বা কাজ নাও':'গল্প শেষ। যা খুশি করো!';
 $('phone-dot').classList.toggle('hidden',Boolean(m||!STORY[state.story]||stars));
 const near=w?reachable():null,e=compact?'':'E · ';$('interact').textContent=near?e+near.name+(near.v?.owned||near.v?'তে ওঠো':' নাও'):w&&here?e+(here.id==='garage'?'গ্যারেজ খোলো':here.id==='tea'?'চা খাও ৳৫০':here.id==='hospital'?'চিকিৎসা ৳২০০':'থানা'):w?'গাড়ির কাছে যাও':e+'নেমে পড়ো';
 $('interaction-hint').textContent=!w&&here?.id==='garage'?'গ্যারেজে ঢুকতে G চাপো':w?'X বা ক্লিক: ঘুসি · Space: দৌড়':car.hp<=0?'গাড়ি নষ্ট, নেমে অন্যটা নাও':'Space: হ্যান্ডব্রেক';garageButton.classList.toggle('hidden',w||here?.id!=='garage');
 const d=$('game').dataset;for(const [k,v]of Object.entries(city.stats))d[k]=String(v);d.loadedBlocks=String(city.stats.blocks);d.playerX=p.x.toFixed(2);d.playerZ=p.z.toFixed(2);d.playerY=(p.y||0).toFixed(2);d.stars=String(stars);d.police=String(police.units.length);
 drawMap();const r=roadAt(p.x,p.z);if(r!==lastRoad){lastRoad=r;d.street=r;$('street-name').textContent=r;}
}
const garageButton=el('button','hidden','গ্যারেজ খোলো');garageButton.type='button';garageButton.onclick=()=>usePlace();$('interaction-hint').before(garageButton);window.addEventListener('keydown',e=>{if(e.code==='KeyG'&&!e.repeat&&!frozen()&&placeHere()?.id==='garage')usePlace();});
function animate(now){requestAnimationFrame(animate);const dt=Math.max(0,Math.min((now-lastTime)/1000,.05));lastTime=now;frame(dt,now);renderer.render(scene,camera);}
function frame(dt,now=performance.now()){
 if(down&&!paused&&now>down.until)recover();const still=frozen();if(!still)simulate(dt);const step=still?0:dt;
 syncModels(step);updateCamera(dt);drawSpeech();const p=focus();if(sky.update(step,state.clock,p,!walking()&&car.spec.sound!=='bell'))audio.thunder();
 sunlight.position.set(p.x-55,75,p.z+25);sunlight.target.position.set(p.x,0,p.z);
 audio.horn(hornHeld&&!still,car.spec.sound);audio.update({speed:car.speed,throttle:keys.has('ArrowUp'),sound:walking()||car.hp<=0?null:car.spec.sound,police:siren,rain:sky.rain,paused:Boolean(still)});
 hudTime+=dt;if(hudTime>.08){hudTime=0;hud();$('game').dataset.audioState=audio.status;$('game').dataset.audioContext=audio.ctx?.state||'locked';$('game').dataset.engineActive=String(audio.isEngineActive&&!still);$('game').dataset.engineRate=String(audio.engine?.playbackRate.value||0);$('game').dataset.hornCount=String(audio.hornCount);$('game').dataset.soundEnabled=String(audio.on);}
}
toggles();syncMode();syncModels(0);sky.update(0,state.clock,car,true);updateCamera(1,true);hud();$('loading').classList.add('hidden');document.body.classList.add('playing');
// ?debug exposes the live objects to the automated browser checks.
if(new URLSearchParams(location.search).has('debug'))globalThis.dhaka={state,city,police,wanted,missions,sky,audio,vehicles,frame,render:()=>renderer.render(scene,camera),renderer,keys,interact,begin,action,openPanel,closePanel,STORY,get car(){return car;},get walker(){return walker;},get mode(){return mode;},get down(){return down;},stop(){globalThis.requestAnimationFrame=()=>0;}};
requestAnimationFrame(animate);toast(state.story||state.money!==1000?'ফিরে এসেছ! আগের খেলা যেমন ছিল তেমনই আছে।':'স্বাগতম! শহরটা তোমার। ফোন এলেই মিশন শুরু।');
