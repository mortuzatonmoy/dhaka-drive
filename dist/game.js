import * as THREE from './vendor/three.module.js';
import {advanceCar,freshCar,roadAt} from './physics.js?v=city40-1';
import {ROAD_CENTERS,ROAD_WIDTH,WORLD_MIN,WORLD_MAX,CITY_SPAN,bn} from './city-layout.js';
import {CityWorld} from './city-world.js';
import {carModel} from './models.js';
const $=id=>document.getElementById(id),keys=new Set();
const compact=matchMedia('(pointer:coarse)').matches||innerWidth<760;
const scene=new THREE.Scene();scene.background=new THREE.Color('#c3d5cd');scene.fog=new THREE.Fog('#c3d5cd',48,108);
let renderer;try{renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});}catch(error){showError('এই ব্রাউজারে 3D চালু করা যায়নি। WebGL সমর্থিত ব্রাউজারে খোলো।');throw error;}
renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.18;$('world').appendChild(renderer.domElement);
const camera=new THREE.PerspectiveCamera(57,innerWidth/innerHeight,.1,180);
scene.add(new THREE.HemisphereLight('#e2f3f2','#997e64',2.1));
const sunlight=new THREE.DirectionalLight('#ffdab1',3.2);sunlight.position.set(-55,75,25);sunlight.castShadow=true;sunlight.shadow.mapSize.set(compact?1024:2048,compact?1024:2048);
Object.assign(sunlight.shadow.camera,{left:-80,right:80,top:80,bottom:-80,near:1,far:210});sunlight.shadow.normalBias=.04;sunlight.shadow.bias=-.0002;scene.add(sunlight,sunlight.target);
const landmarks=[{name:'চায়ের মোড়',x:0,z:-48},{name:'বইয়ের গলি',x:64,z:-16},{name:'রিকশার মোড়',x:-64,z:48},{name:'স্কুলের রাস্তা',x:48,z:64},{name:'বাজারের গলি',x:-32,z:-96}];
for(const p of landmarks){const g=new THREE.Group();g.position.set(p.x,.13,p.z);scene.add(g);const ring=new THREE.Mesh(new THREE.RingGeometry(2.4,2.65,32),new THREE.MeshBasicMaterial({color:'#ffdb7d',side:THREE.DoubleSide,transparent:true,opacity:.8,depthWrite:false}));ring.rotation.x=-Math.PI/2;g.add(ring);const gem=new THREE.Mesh(new THREE.OctahedronGeometry(.52),new THREE.MeshStandardMaterial({color:'#f8cd72',emissive:'#bd721d',emissiveIntensity:.4,roughness:.3}));gem.position.y=3.6;g.add(gem);p.group=g;p.ring=ring;p.gem=gem;p.visited=false;}
const player=carModel();scene.add(player.group);
let car=freshCar(),started=false,paused=false,camMode=0,elapsed=0,distance=0,lastRoad='',toastTimer;
const city=new CityWorld(scene,car,compact);let obstacles=city.obstacles;
let audioContext,engineGain,engineOsc,audioOn=false;
function enableAudio(){if(!audioContext){audioContext=new (window.AudioContext||window.webkitAudioContext)();engineOsc=audioContext.createOscillator();engineOsc.type='triangle';engineGain=audioContext.createGain();engineGain.gain.value=0;engineOsc.connect(engineGain);engineGain.connect(audioContext.destination);engineOsc.start();}audioContext.resume().catch(()=>{});}
function toggleAudio(){try{enableAudio();audioOn=!audioOn;$('sound').textContent=audioOn?'শব্দ চালু':'শব্দ বন্ধ';$('sound').setAttribute('aria-pressed',String(audioOn));$('sound').setAttribute('aria-label',audioOn?'শব্দ বন্ধ করো':'শব্দ চালু করো');}catch{toast('এই ব্রাউজারে শব্দ চালু করা যাচ্ছে না');}}
function horn(){if(!audioOn)return;try{enableAudio();const o=audioContext.createOscillator(),g=audioContext.createGain();o.type='triangle';o.frequency.value=330;g.gain.setValueAtTime(.13,audioContext.currentTime);g.gain.exponentialRampToValueAtTime(.001,audioContext.currentTime+.3);o.connect(g);g.connect(audioContext.destination);o.start();o.stop(audioContext.currentTime+.31);}catch{}}
function toast(message){$('toast').textContent=message;$('toast').classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('visible'),3200);}
function showError(message){$('error').textContent=message;$('error').classList.remove('hidden');const reload=document.createElement('button');reload.textContent='আবার চেষ্টা করো';reload.onclick=()=>location.reload();$('error').appendChild(reload);}
function clearKeys(){keys.clear();document.querySelectorAll('[data-key]').forEach(b=>b.classList.remove('active'));}
function pause(value){if(!started)return;paused=value;clearKeys();$('pause-screen').classList.toggle('hidden',!paused);$('pause').textContent=paused?'▶':'Ⅱ';$('pause').setAttribute('aria-label',paused?'আবার চালাও':'বিরতি');}
function reset(){car=freshCar();city.updateDistrict(car.x,car.z);city.resetPopulation(car);obstacles=city.obstacles;syncCar();updateCamera(1,true);toast('গাড়ি আবার রাস্তায়। চলো!');}
function restart(){for(const p of landmarks){p.visited=false;p.group.visible=true;}distance=0;updateProgress();reset();pause(false);}
function updateProgress(){const n=landmarks.filter(p=>p.visited).length;$('progress').textContent=bn(n)+' / ৫';$('progress-bar').style.width=(n*20)+'%';if(n===5){$('destination').textContent='পাঁচটি জায়গা দেখা হলো। আরও গলি ঘুরে দেখো!';toast('দারুণ! পাঁচটি জায়গাই ঘুরে দেখেছ।');}else $('destination').textContent='আলোকিত জায়গাগুলোর কাছে গাড়ি নিয়ে যাও';}
function beginGame(){started=true;paused=false;$('loading').classList.add('hidden');document.body.classList.add('playing');updateCamera(1,true);toast('৪০×৪০ শহরে স্বাগতম! Space ধরে টাইট মোড় নাও।');}
$('pause').onclick=()=>pause(!paused);$('resume').onclick=()=>pause(false);$('restart').onclick=restart;$('reset').onclick=reset;$('sound').onclick=toggleAudio;
$('camera').onclick=()=>{camMode=(camMode+1)%3;toast(['পেছন থেকে দেখা','উঁচু থেকে দেখা','বনেট থেকে দেখা'][camMode]);updateCamera(1,true);};
const bindings={KeyW:'ArrowUp',KeyS:'ArrowDown',KeyA:'ArrowLeft',KeyD:'ArrowRight'};
window.addEventListener('keydown',e=>{const k=bindings[e.code]||e.code;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(k)){if((!started||paused)&&e.target instanceof HTMLButtonElement&&e.code==='Space')return;e.preventDefault();keys.add(k);}if(e.repeat)return;if(e.code==='Escape')pause(!paused);if(e.code==='KeyR'&&started)reset();if(e.code==='KeyC')$('camera').click();if(e.code==='KeyM')toggleAudio();if(e.code==='KeyH')horn();});
window.addEventListener('keyup',e=>keys.delete(bindings[e.code]||e.code));
window.addEventListener('blur',()=>{clearKeys();if(started)pause(true);});document.addEventListener('visibilitychange',()=>{if(document.hidden&&started)pause(true);});
for(const b of document.querySelectorAll('[data-key]')){b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys.add(b.dataset.key);b.classList.add('active');});const release=()=>{keys.delete(b.dataset.key);b.classList.remove('active');};b.addEventListener('pointerup',release);b.addEventListener('pointercancel',release);b.addEventListener('lostpointercapture',release);b.addEventListener('contextmenu',e=>e.preventDefault());}
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));});
renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();pause(true);showError('3D প্রদর্শন বন্ধ হয়ে গেছে। আবার চেষ্টা করো।');});

const camTarget=new THREE.Vector3(),desiredCam=new THREE.Vector3(),desiredTarget=new THREE.Vector3();
function syncCar(){player.group.position.set(car.x,0,car.z);player.group.rotation.y=car.yaw;player.group.rotation.z=-(car.steer||0)*Math.min(Math.abs(car.speed)/19,1)*.045;}
function updateCamera(dt,snap=false){const sx=Math.sin(car.yaw),cz=Math.cos(car.yaw);
 if(!started){const t=elapsed*.035;desiredCam.set(-38+Math.sin(t)*1.3,8.4,43);desiredTarget.set(-42,1,12);}
 else if(camMode===0){desiredCam.set(car.x-sx*9.2,5.5,car.z-cz*9.2);desiredTarget.set(car.x+sx*4,1.1,car.z+cz*4);}
 else if(camMode===1){desiredCam.set(car.x-sx*11,18,car.z-cz*11);desiredTarget.set(car.x,0,car.z);}
 else{desiredCam.set(car.x+sx*.7,1.85,car.z+cz*.7);desiredTarget.set(car.x+sx*20,1.4,car.z+cz*20);}
 // Keep a third-person camera from sitting inside a building at a junction.
 if(started&&camMode!==2){for(const o of obstacles){if(Math.abs(desiredCam.x-o.x)<o.hx+1&&Math.abs(desiredCam.z-o.z)<o.hz+1){desiredCam.x=car.x-sx*4.2;desiredCam.z=car.z-cz*4.2;desiredCam.y=camMode===1?18:6.8;break;}}}
 camera.fov=57+Math.abs(car.speed)*.22;camera.updateProjectionMatrix();
 const a=snap?1:1-Math.exp(-dt*8);camera.position.lerp(desiredCam,a);camTarget.lerp(desiredTarget,a);camera.lookAt(camTarget);
 player.group.visible=camMode!==2||!started;
}
const mapCtx=$('map').getContext('2d');
let wholeMap=false;
$('map-toggle').onclick=()=>{wholeMap=!wholeMap;$('map-toggle').textContent=wholeMap?'কাছের রাস্তা':'পুরো শহর';drawMap();};
function drawMap(){
 const ctx=mapCtx;ctx.clearRect(0,0,240,240);ctx.fillStyle='#203b3e';ctx.fillRect(0,0,240,240);
 const span=wholeMap?CITY_SPAN+70:180,scale=220/span;
 const centerX=wholeMap?(WORLD_MIN+WORLD_MAX)/2:car.x,centerZ=wholeMap?(WORLD_MIN+WORLD_MAX)/2:car.z;
 const px=x=>120+(x-centerX)*scale,pz=z=>120+(z-centerZ)*scale;
 ctx.strokeStyle='#526763';ctx.lineWidth=Math.max(1,ROAD_WIDTH*scale);
 for(const v of ROAD_CENTERS){ctx.beginPath();ctx.moveTo(px(v),pz(WORLD_MIN));ctx.lineTo(px(v),pz(WORLD_MAX));ctx.stroke();ctx.beginPath();ctx.moveTo(px(WORLD_MIN),pz(v));ctx.lineTo(px(WORLD_MAX),pz(v));ctx.stroke();}
 if(!wholeMap){ctx.fillStyle='#294749';for(const o of obstacles)ctx.fillRect(px(o.x-o.hx),pz(o.z-o.hz),o.hx*2*scale,o.hz*2*scale);
 for(const a of city.actors){ctx.fillStyle=a.kind==='person'?'#c3bc95':a.kind==='bike'?'#91c3d1':'#87bda2';ctx.beginPath();ctx.arc(px(a.pose.x),pz(a.pose.z),a.kind==='person'?1.4:2,0,Math.PI*2);ctx.fill();}}
 for(const p of landmarks){ctx.fillStyle=p.visited?'#8bb99b':'#f4cd7c';ctx.beginPath();ctx.arc(px(p.x),pz(p.z),wholeMap?2.6:4.2,0,Math.PI*2);ctx.fill();}
 ctx.save();ctx.translate(px(car.x),pz(car.z));ctx.rotate(-car.yaw);ctx.beginPath();ctx.moveTo(0,7);ctx.lineTo(-5,-5);ctx.lineTo(0,-2);ctx.lineTo(5,-5);ctx.closePath();ctx.fillStyle='#f3836b';ctx.fill();ctx.strokeStyle='#ffe1a7';ctx.lineWidth=1;ctx.stroke();ctx.restore();
}
let lastTime=performance.now(),hudTime=0,collisionCooldown=0;
function animate(now){requestAnimationFrame(animate);const dt=Math.min((now-lastTime)/1000,.05);lastTime=now;
 if(!paused){elapsed+=dt;
   city.update(dt,car);obstacles=city.obstacles;
   if(started){const previous={x:car.x,z:car.z};const dynamic=city.dynamic;const result=advanceCar(car,{up:keys.has('ArrowUp'),down:keys.has('ArrowDown'),left:keys.has('ArrowLeft'),right:keys.has('ArrowRight'),brake:keys.has('Space')},dt,obstacles.concat(dynamic));car=result.car;distance+=Math.hypot(car.x-previous.x,car.z-previous.z);collisionCooldown-=dt;if(result.hit&&collisionCooldown<=0){collisionCooldown=2;toast('আস্তে! ব্রেক করো বা একটু পিছিয়ে নাও।');}
     for(const p of landmarks){if(!p.visited&&Math.hypot(car.x-p.x,car.z-p.z)<4.5){p.visited=true;p.group.visible=false;updateProgress();if(landmarks.some(q=>!q.visited))toast(p.name+' — দেখা হলো!');}}
   }
   for(const p of landmarks){p.gem.rotation.y+=dt*.8;p.gem.position.y=3.5+Math.sin(elapsed*2+p.x)*.22;p.ring.material.opacity=.55+Math.sin(elapsed*2)*.2;}
 }
 syncCar();updateCamera(dt);sunlight.position.set(car.x-55,75,car.z+25);sunlight.target.position.set(car.x,0,car.z);if(engineGain){engineGain.gain.setTargetAtTime(audioOn&&started&&!paused?.018+Math.abs(car.speed)*.0015:0,audioContext.currentTime,.12);engineOsc.frequency.setTargetAtTime(45+Math.abs(car.speed)*7,audioContext.currentTime,.1);}
 hudTime+=dt;if(hudTime>.08){hudTime=0;$('speed').textContent=bn(Math.round(Math.abs(car.speed)*3.6));$('speed-bar').style.width=Math.min(100,Math.abs(car.speed)/19*100)+'%';$('gear').textContent=car.speed<-.15?'R':car.speed>.15?'D':'N';$('game').dataset.loadedBlocks=String(city.stats.blocks);$('game').dataset.people=String(city.stats.people);$('game').dataset.rickshaws=String(city.stats.rickshaws);$('game').dataset.bikes=String(city.stats.bikes);drawMap();const r=roadAt(car.x,car.z);if(r!==lastRoad){lastRoad=r;$('game').dataset.street=r;$('street-name').textContent=r+' · ৪০×৪০ শহর';}}
 renderer.render(scene,camera);
}
syncCar();updateCamera(1,true);drawMap();requestAnimationFrame(animate);
beginGame();
