import * as THREE from './vendor/three.module.js';
import {advanceCar,freshCar,roadAt,exitCar,canEnterCar,walkPlayer,carObstacle} from './physics.js?v=streetlife-2';
import {ROAD_CENTERS,ROAD_WIDTH,WORLD_MIN,WORLD_MAX,CITY_SPAN,bn} from './city-layout.js?v=streetlife-2';
import {CityWorld} from './city-world.js?v=streetlife-2';
import {supercarModel,personModel} from './models.js?v=streetlife-2';
const $=id=>document.getElementById(id),keys=new Set(),compact=matchMedia('(pointer:coarse)').matches||innerWidth<760;
const scene=new THREE.Scene();scene.background=new THREE.Color('#c3d5cd');scene.fog=new THREE.Fog('#c3d5cd',65,148);
let renderer;try{renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});}catch(error){showError('এই ব্রাউজারে 3D চালু করা যায়নি। WebGL সমর্থিত ব্রাউজারে খোলো।');throw error;}
renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.18;$('world').appendChild(renderer.domElement);
const camera=new THREE.PerspectiveCamera(57,innerWidth/innerHeight,.1,220);scene.add(new THREE.HemisphereLight('#e2f3f2','#997e64',2.1));
const sunlight=new THREE.DirectionalLight('#ffdab1',3.2);sunlight.position.set(-55,75,25);sunlight.castShadow=true;sunlight.shadow.mapSize.set(compact?1024:2048,compact?1024:2048);Object.assign(sunlight.shadow.camera,{left:-90,right:90,top:90,bottom:-90,near:1,far:210});sunlight.shadow.normalBias=.04;sunlight.shadow.bias=-.0002;scene.add(sunlight,sunlight.target);
const landmarks=[{name:'পুকুরপাড়',x:0,z:-72},{name:'বইয়ের রাস্তা',x:96,z:-24},{name:'রিকশার মোড়',x:-96,z:72},{name:'মাঠের রাস্তা',x:72,z:96},{name:'বাজারের রাস্তা',x:-48,z:-144}];
for(const p of landmarks){const g=new THREE.Group();g.position.set(p.x,.13,p.z);scene.add(g);const ring=new THREE.Mesh(new THREE.RingGeometry(2.4,2.65,32),new THREE.MeshBasicMaterial({color:'#ffdb7d',side:THREE.DoubleSide,transparent:true,opacity:.8,depthWrite:false}));ring.rotation.x=-Math.PI/2;g.add(ring);const gem=new THREE.Mesh(new THREE.OctahedronGeometry(.52),new THREE.MeshStandardMaterial({color:'#f8cd72',emissive:'#bd721d',emissiveIntensity:.4,roughness:.3}));gem.position.y=3.6;g.add(gem);Object.assign(p,{group:g,ring,gem,visited:false});}
const player=supercarModel(),avatar=personModel('#f0c96b');scene.add(player.group,avatar.group);avatar.group.visible=false;
let car=freshCar(),walker=null,mode='driving',paused=false,camMode=0,elapsed=0,distance=0,lastRoad='',toastTimer,walkPhase=0,dialogueOn=true,speech=null;
const city=new CityWorld(scene,car,compact);let obstacles=city.obstacles;
const focus=()=>mode==='walking'?walker:car;
function toast(message){$('toast').textContent=message;$('toast').classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('visible'),3400);}
function showError(message){$('error').textContent=message;$('error').classList.remove('hidden');const reload=document.createElement('button');reload.textContent='আবার চেষ্টা করো';reload.onclick=()=>location.reload();$('error').appendChild(reload);}
function clearKeys(){keys.clear();document.querySelectorAll('[data-key]').forEach(b=>b.classList.remove('active'));}
function pause(value){paused=value;clearKeys();$('pause-screen').classList.toggle('hidden',!paused);$('pause').textContent=paused?'▶':'Ⅱ';$('pause').setAttribute('aria-label',paused?'আবার চালাও':'বিরতি');}
function syncMode(){const walking=mode==='walking';avatar.group.visible=walking;player.driver.group.visible=!walking;document.body.classList.toggle('walking',walking);$('mode-label').textContent=walking?'পায়ে হাঁটা':'সুপারকার';$('car-name').textContent=walking?'ঢাকা • পথে পথে':'DHAKA GT • SUPERSPORT';$('drive-label').textContent=walking?'হাঁটো':'চালাও';$('brake-label').textContent=walking?'দৌড়াও':'ব্রেক';$('accelerate-label').textContent=walking?'সামনে':'চালাও';$('gear').textContent=walking?'পা':'N';$('game').dataset.mode=mode;}
function interact(){if(paused)return;if(mode==='driving'){
 if(Math.abs(car.speed)>1.2){toast('আগে ব্রেক করে গাড়িটা থামাও।');return;}
 const p=exitCar(car,obstacles.concat(city.dynamic));if(!p){toast('পাশে জায়গা নেই। গাড়িটা একটু সরিয়ে নাও।');return;}
 car.speed=0;walker={...p,vy:0};mode='walking';clearKeys();syncMode();updateCamera(1,true);toast('নেমে গেছ! WASD দিয়ে হাঁটো, Space ধরে দৌড়াও।');
 }else if(canEnterCar(walker,car)){mode='driving';walker=null;car.speed=0;clearKeys();syncMode();updateCamera(1,true);toast('গাড়িতে উঠে গেছ। চলো!');}else toast('গাড়ির পাশে গিয়ে E চাপো বা “গাড়িতে ওঠো” বোতাম চাপো।');}
function reset(){car=freshCar();walker=null;mode='driving';speech=null;city.updateDistrict(car.x,car.z);city.resetPopulation(car);obstacles=city.obstacles;syncMode();syncModels(0);updateCamera(1,true);toast('গাড়ি আবার রাস্তায়। চলো!');}
function restart(){for(const p of landmarks){p.visited=false;p.group.visible=true;}distance=0;updateProgress();reset();pause(false);}
function updateProgress(){const n=landmarks.filter(p=>p.visited).length;$('progress').textContent=bn(n)+' / ৫';$('progress-bar').style.width=(n*20)+'%';$('destination').textContent=n===5?'পাঁচটি জায়গা দেখা হলো। এবার নিজের মতো ঘুরো।':'হেঁটে বা গাড়িতে আলোকিত জায়গাগুলো ঘুরে দেখো';}
$('pause').onclick=()=>pause(!paused);$('resume').onclick=()=>pause(false);$('restart').onclick=restart;$('reset').onclick=reset;$('interact').onclick=interact;
$('dialogue-toggle').onclick=()=>{dialogueOn=!dialogueOn;$('dialogue-toggle').textContent=dialogueOn?'কথা চালু':'কথা বন্ধ';$('dialogue-toggle').setAttribute('aria-pressed',String(dialogueOn));if(!dialogueOn)speech=null;};
$('camera').onclick=()=>{camMode=(camMode+1)%3;toast(['পেছন থেকে দেখা','উঁচু থেকে দেখা','কাছ থেকে দেখা'][camMode]);updateCamera(1,true);};
const bindings={KeyW:'ArrowUp',KeyS:'ArrowDown',KeyA:'ArrowLeft',KeyD:'ArrowRight'};
window.addEventListener('keydown',e=>{const k=bindings[e.code]||e.code;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','ShiftLeft','ShiftRight'].includes(k)){if(paused&&e.target instanceof HTMLButtonElement&&e.code==='Space')return;e.preventDefault();if(!paused)keys.add(k);}if(e.repeat)return;if(e.code==='Escape')pause(!paused);if(e.code==='KeyR'&&!paused)reset();if(e.code==='KeyC')$('camera').click();if(e.code==='KeyE'||e.code==='KeyF')interact();});
window.addEventListener('keyup',e=>keys.delete(bindings[e.code]||e.code));window.addEventListener('blur',()=>pause(true));document.addEventListener('visibilitychange',()=>{if(document.hidden)pause(true);});
for(const b of document.querySelectorAll('[data-key]')){b.addEventListener('pointerdown',e=>{e.preventDefault();if(paused)return;b.setPointerCapture(e.pointerId);keys.add(b.dataset.key);b.classList.add('active');});const release=()=>{keys.delete(b.dataset.key);b.classList.remove('active');};b.addEventListener('pointerup',release);b.addEventListener('pointercancel',release);b.addEventListener('lostpointercapture',release);b.addEventListener('contextmenu',e=>e.preventDefault());}
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));});renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();pause(true);showError('3D প্রদর্শন বন্ধ হয়ে গেছে। আবার চেষ্টা করো।');});
const camTarget=new THREE.Vector3(),desiredCam=new THREE.Vector3(),desiredTarget=new THREE.Vector3(),projected=new THREE.Vector3();
function syncModels(dt){player.group.position.set(car.x,0,car.z);player.group.rotation.set(0,car.yaw,-(car.steer||0)*Math.min(Math.abs(car.speed)/19,1)*.045);if(!paused)player.wheels.forEach(w=>w.rotation.x+=car.speed*dt/.37);if(walker){avatar.group.position.set(walker.x,walker.y,walker.z);avatar.group.rotation.y=walker.yaw;if(!paused)walkPhase+=Math.abs(walker.speed)*dt*3.3;avatar.legs.forEach((l,i)=>l.rotation.x=walker.speed?Math.sin(walkPhase+i*Math.PI)*.53:0);avatar.arms.forEach((a,i)=>a.rotation.x=walker.speed?-Math.sin(walkPhase+i*Math.PI)*.43:0);}}
function updateCamera(dt,snap=false){const p=focus(),walking=mode==='walking',sx=Math.sin(p.yaw),cz=Math.cos(p.yaw),y=walking?p.y:0;
 if(walking){const back=camMode===1?7:camMode===2?3.4:5.3;desiredCam.set(p.x-sx*back,y+(camMode===1?12:3.1),p.z-cz*back);desiredTarget.set(p.x+sx*1.7,y+1.3,p.z+cz*1.7);}
 else if(camMode===0){desiredCam.set(car.x-sx*10,5.5,car.z-cz*10);desiredTarget.set(car.x+sx*4,1.1,car.z+cz*4);}
 else if(camMode===1){desiredCam.set(car.x-sx*11,19,car.z-cz*11);desiredTarget.set(car.x,0,car.z);}
 else{desiredCam.set(car.x+sx*.8,1.45,car.z+cz*.8);desiredTarget.set(car.x+sx*20,1.4,car.z+cz*20);}
 if(walking||camMode!==2){for(const o of obstacles){if(o.kind==='water'||o.kind==='stairs')continue;if(Math.abs(desiredCam.x-o.x)<o.hx+.7&&Math.abs(desiredCam.z-o.z)<o.hz+.7){desiredCam.x=p.x-sx*2.4;desiredCam.z=p.z-cz*2.4;desiredCam.y=y+4.4;break;}}}
 camera.fov=walking?60:57+Math.abs(car.speed)*.22;camera.updateProjectionMatrix();const a=snap?1:1-Math.exp(-dt*8);camera.position.lerp(desiredCam,a);camTarget.lerp(desiredTarget,a);camera.lookAt(camTarget);player.group.visible=walking||camMode!==2;
}
const mapCtx=$('map').getContext('2d');let wholeMap=false;
$('map-toggle').onclick=()=>{wholeMap=!wholeMap;$('map-toggle').textContent=wholeMap?'কাছের রাস্তা':'পুরো শহর';drawMap();};
function drawMap(){const ctx=mapCtx,p=focus();ctx.clearRect(0,0,240,240);ctx.fillStyle='#203b3e';ctx.fillRect(0,0,240,240);const span=wholeMap?CITY_SPAN+70:220,scale=220/span,centerX=wholeMap?(WORLD_MIN+WORLD_MAX)/2:p.x,centerZ=wholeMap?(WORLD_MIN+WORLD_MAX)/2:p.z,px=x=>120+(x-centerX)*scale,pz=z=>120+(z-centerZ)*scale;
 ctx.strokeStyle='#66736b';ctx.lineWidth=Math.max(1,ROAD_WIDTH*scale);for(const v of ROAD_CENTERS){ctx.beginPath();ctx.moveTo(px(v),pz(WORLD_MIN));ctx.lineTo(px(v),pz(WORLD_MAX));ctx.stroke();ctx.beginPath();ctx.moveTo(px(WORLD_MIN),pz(v));ctx.lineTo(px(WORLD_MAX),pz(v));ctx.stroke();}
 if(!wholeMap){for(const b of city.chunks.values()){ctx.fillStyle=b.type==='pond'?'#488d9a':b.type==='buildings'?'#294749':'#60835c';ctx.fillRect(px(ROAD_CENTERS[b.i]+12),pz(ROAD_CENTERS[b.j]+12),24*scale,24*scale);}for(const a of city.actors){ctx.fillStyle=a.crash?'#f3b55b':a.kind==='person'?'#d7d5b6':a.kind==='bike'?'#91c3d1':'#a6c1af';ctx.beginPath();ctx.arc(px(a.pose.x),pz(a.pose.z),a.kind==='person'?1.4:2,0,Math.PI*2);ctx.fill();}}
 for(const q of landmarks){ctx.fillStyle=q.visited?'#8bb99b':'#f4cd7c';ctx.beginPath();ctx.arc(px(q.x),pz(q.z),wholeMap?2.6:4.2,0,Math.PI*2);ctx.fill();}
 if(walker){ctx.fillStyle='#f3836b';ctx.fillRect(px(car.x)-3,pz(car.z)-4,6,8);const dx=px(car.x)-120,dz=pz(car.z)-120;if(Math.hypot(dx,dz)>108){const a=Math.atan2(dz,dx);ctx.fillStyle='#f3836b';ctx.beginPath();ctx.arc(120+Math.cos(a)*106,120+Math.sin(a)*106,4,0,Math.PI*2);ctx.fill();}}
 ctx.save();ctx.translate(px(p.x),pz(p.z));ctx.rotate(-p.yaw);ctx.beginPath();ctx.moveTo(0,7);ctx.lineTo(-5,-5);ctx.lineTo(0,-2);ctx.lineTo(5,-5);ctx.closePath();ctx.fillStyle=walker?'#f5d36d':'#f3836b';ctx.fill();ctx.strokeStyle='#ffe1a7';ctx.lineWidth=1;ctx.stroke();ctx.restore();
}
const driverLines=['ওই গাধা! রাস্তা দেখে চালা!','ধুর শালা! গাড়িটা তো লাগিয়ে দিলি!','চোখে দেখিস না নাকি? আস্তে চালা!','ড্রাইভিং শিখে রাস্তায় নাম, ভাই!'];
function react(event){if(!dialogueOn)return;const line=event.kind==='person'?'এই! মানুষ হাঁটছে, দেখিস না?':event.broken?'আরে ধুর! আমার সাইকেলটা ভেঙে দিলি!':event.kind==='bike'?'ওই! সাইকেলে ধাক্কা দিলি কেন?':driverLines[Math.floor(Math.random()*driverLines.length)];speech={actor:event.actor,line,until:elapsed+4.5};$('speech-text').textContent=line;$('speaker').textContent=event.kind==='person'?'পথচারী':event.kind==='bike'?'সাইকেল আরোহী':'অন্য চালক';}
function drawSpeech(){if(!speech||elapsed>speech.until){$('speech').classList.add('hidden');return;}const p=speech.actor.pose;projected.set(p.x,2.8,p.z).project(camera);const visible=projected.z>-1&&projected.z<1&&Math.abs(projected.x)<.92&&Math.abs(projected.y)<.75;$('speech').classList.remove('hidden');const half=Math.min(155,innerWidth*.41);$('speech').style.left=visible?Math.max(half+8,Math.min(innerWidth-half-8,(projected.x+1)*innerWidth/2))+'px':'50%';$('speech').style.top=visible?((1-projected.y)*innerHeight/2)+'px':(compact?'41%':'43%');}
const controls=()=>({up:keys.has('ArrowUp'),down:keys.has('ArrowDown'),left:keys.has('ArrowLeft'),right:keys.has('ArrowRight'),brake:keys.has('Space'),run:keys.has('Space')||keys.has('ShiftLeft')||keys.has('ShiftRight')});
let lastTime=performance.now(),hudTime=0,collisionCooldown=0;
function animate(now){requestAnimationFrame(animate);const dt=Math.min((now-lastTime)/1000,.05);lastTime=now;
 if(!paused){elapsed+=dt;collisionCooldown-=dt;city.update(dt,focus(),car);obstacles=city.obstacles;
  if(mode==='driving'){
   const previous={x:car.x,z:car.z},result=advanceCar(car,controls(),dt,obstacles.concat(city.dynamic));car=result.car;distance+=Math.hypot(car.x-previous.x,car.z-previous.z);
   for(const contact of result.contacts){if(contact.obstacle.actor){const event=city.impact(contact);if(event&&collisionCooldown<=0){react(event);collisionCooldown=1.4;if(event.broken)toast('জোরে ধাক্কায় সাইকেল ভেঙেছে, আরোহী পড়ে গেছে।');}}else if(contact.speed>2&&collisionCooldown<=0){toast('ধাক্কা লেগেছে! ব্রেক করো বা একটু পিছিয়ে নাও।');collisionCooldown=2;}}
  }else{
   const solids=obstacles.filter(o=>o.kind!=='stairs');for(const s of city.surfaces)if(s.kind==='step'&&s.y>walker.y+.4)solids.push(s);
   if(walker.y<2)solids.push(carObstacle(car),...city.dynamic);
   const before={x:walker.x,z:walker.z};walker=walkPlayer(walker,controls(),dt,solids);if(Math.hypot(walker.x-before.x,walker.z-before.z)<.001)walker.speed=0;
   const floor=city.surfaceHeight(walker.x,walker.z,walker.y);if(floor>=walker.y-.08){walker.y=floor;walker.vy=0;}else{walker.vy-=9.81*dt;walker.y=Math.max(floor,walker.y+walker.vy*dt);if(walker.y===floor)walker.vy=0;}
  }
  const p=focus();for(const q of landmarks){if(!q.visited&&Math.hypot(p.x-q.x,p.z-q.z)<4.5){q.visited=true;q.group.visible=false;updateProgress();toast(q.name+' — দেখা হলো!');}q.gem.rotation.y+=dt*.8;q.gem.position.y=3.5+Math.sin(elapsed*2+q.x)*.22;q.ring.material.opacity=.55+Math.sin(elapsed*2)*.2;}
 }
 syncModels(dt);updateCamera(dt);drawSpeech();const p=focus();sunlight.position.set(p.x-55,75,p.z+25);sunlight.target.position.set(p.x,0,p.z);
 hudTime+=dt;if(hudTime>.08){hudTime=0;const speed=Math.abs(p.speed);$('speed').textContent=bn(Math.round(speed*3.6));$('speed-bar').style.width=Math.min(100,speed/(walker?5.2:19)*100)+'%';$('gear').textContent=walker?'পা':car.speed<-.15?'R':car.speed>.15?'D':'N';for(const [k,v]of Object.entries(city.stats))$('game').dataset[k]=String(v);$('game').dataset.loadedBlocks=String(city.stats.blocks);$('game').dataset.mode=mode;$('game').dataset.playerX=p.x.toFixed(2);$('game').dataset.playerZ=p.z.toFixed(2);$('game').dataset.playerY=(p.y||0).toFixed(2);$('game').dataset.carX=car.x.toFixed(2);$('game').dataset.carZ=car.z.toFixed(2);$('game').dataset.roadWidth=String(ROAD_WIDTH);
 $('interact').textContent=walker?(canEnterCar(walker,car)?'E · গাড়িতে ওঠো':'গাড়ি '+bn(Math.round(Math.hypot(walker.x-car.x,walker.z-car.z)))+' মি দূরে'):'E · গাড়ি থেকে নামো';$('interaction-hint').textContent=walker?'WASD হাঁটা · Space / Shift দৌড় · মানচিত্রে লাল চিহ্নে গাড়ি':'নামতে গাড়ি থামাও · Space হ্যান্ডব্রেক';drawMap();const r=roadAt(p.x,p.z);if(r!==lastRoad){lastRoad=r;$('game').dataset.street=r;$('street-name').textContent=r+' · চার লেন';}}
 renderer.render(scene,camera);
}
syncMode();syncModels(0);updateCamera(1,true);drawMap();updateProgress();$('loading').classList.add('hidden');document.body.classList.add('playing');requestAnimationFrame(animate);toast('স্বাগতম! E দিয়ে নামো/ওঠো। চার লেনের শহর ঘুরে দেখো।');
