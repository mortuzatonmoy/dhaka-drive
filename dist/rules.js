// Pure game rules: no DOM or Three.js, so every rule here can be unit tested.
import {ROAD_CENTERS,midOf,STOP_LINE,roadAhead,GRID_SIZE,roadIndex,blockIndex,clamp,bn} from './city-layout.js?v=dhaka-26';
import {readUpgrades,readDaily,HIDDEN} from './extras.js?v=dhaka-26';
import {readWeapons,GIVEN} from './weapons.js?v=dhaka-26';
import {newRecords,readRecords,newSettings,readSettings} from './modes.js?v=dhaka-26';

export const VEHICLES={
 gt:{name:'ঢাকা জিটি',max:27,reverse:8,accel:12,brake:22,grip:.21,mass:1200,hx:1.03,hz:2.15,armor:.8,price:18000,color:'#f36b35',sound:'sport',radio:true},
 storm:{name:'তুফান',max:32,reverse:8,accel:15,brake:25,grip:.225,mass:1150,hx:1.03,hz:2.15,armor:.75,price:40000,color:'#263a63',sound:'sport',radio:true},
 car:{name:'সেডান',max:19,reverse:7,accel:9,brake:17,grip:.21,mass:1100,hx:.98,hz:1.85,armor:1,price:4000,color:'#d0bb8b',sound:'car',radio:true},
 cng:{name:'সিএনজি',max:13,reverse:5,accel:6.5,brake:13,grip:.25,mass:500,answer:15,slick:1.1,hx:.85,hz:1.3,probe:[-.5,.5],radius:.8,armor:1.5,price:2500,color:'#327963',sound:'cng',radio:true},
 rickshaw:{name:'রিকশা',max:7.5,reverse:2,accel:3.4,brake:8,grip:.3,mass:240,answer:9,slick:.5,hx:.85,hz:1.45,probe:[-.6,.6],radius:.75,armor:1.8,price:900,color:'#43957c',sound:'bell'},
 bike:{name:'সাইকেল',max:9,reverse:1.5,accel:4.5,brake:9,grip:.34,mass:90,answer:28,slick:.6,hx:.4,hz:1.15,probe:[-.7,0,.7],radius:.42,armor:2,price:500,color:'#5d8e9b',sound:'bell'},
 moto:{name:'মোটরসাইকেল',max:25,reverse:2.5,accel:13.5,brake:17,grip:.29,mass:210,answer:26,slick:.9,hx:.42,hz:1.1,probe:[-.7,0,.7],radius:.45,armor:1.7,price:6500,color:'#b5342f',sound:'moto'},
 superbike:{name:'সুপার বাইক',max:190/3.6,top:190/3.6,reverse:2,accel:14.5,brake:25,grip:.29,steady:.0021,mass:205,answer:22,slick:.8,hx:.42,hz:1.08,probe:[-.7,0,.7],radius:.45,armor:1.15,guard:.6,price:55000,color:'#d3202e',sound:'super'},
 leguna:{name:'লেগুনা',max:16,reverse:6,accel:7,brake:14,grip:.22,mass:1500,answer:9,lag:2,slick:1.1,hx:.92,hz:2.15,armor:.9,price:7500,color:'#2d6f9e',sound:'cng',radio:true},
 ambulance:{name:'অ্যাম্বুলেন্স',max:24,reverse:7,accel:10,brake:18,grip:.2,mass:2100,answer:9,lag:2.4,slick:1.1,hx:1,hz:2.35,probe:[-1.35,0,1.35],armor:.6,price:15000,color:'#f1f3ee',sound:'car',radio:true},
 bus:{name:'লোকাল বাস',max:15,reverse:5,accel:4.8,brake:11,grip:.15,mass:7000,answer:4.2,lag:.75,slick:.75,hx:1.25,hz:4.2,probe:[-3,-1.5,0,1.5,3],radius:1.2,armor:.35,price:12000,color:'#b8443a',sound:'bus',radio:true},
 police:{name:'পুলিশের গাড়ি',max:25,reverse:8,accel:12,brake:20,grip:.21,mass:1300,hx:.98,hz:1.85,armor:.8,color:'#eef0ea',sound:'car',radio:true},
 rab:{name:'র‍্যাবের গাড়ি',max:30,reverse:8,accel:14,brake:22,grip:.215,mass:1700,hx:.98,hz:1.85,armor:.6,color:'#1b2024',sound:'sport',radio:true},
 horse:{name:'ঘোড়া',max:13.5,reverse:1.6,accel:6.5,brake:11,grip:.36,mass:480,answer:9,slick:.5,hx:.45,hz:1.15,probe:[-.7,0,.7],radius:.5,armor:.5,color:'#7a4a2c',sound:'bell',alive:true},
 quad:{name:'বিচ বাইক',max:17,reverse:5,accel:10,brake:15,grip:.27,mass:320,answer:18,slick:1,hx:.6,hz:.95,probe:[-.5,.5],radius:.62,armor:1.2,color:'#e0662a',sound:'moto'},
 heli:{name:'হেলিকপ্টার',max:36,reverse:10,accel:11,brake:18,grip:.2,mass:2400,hx:1.15,hz:3.4,probe:[-1.6,0,1.6],armor:1.1,color:'#c62f36',sound:'car',air:true},
 plane:{name:'ছোট প্লেন',max:46,reverse:4,accel:11,brake:17,grip:.12,mass:1500,hx:1.2,hz:3.6,probe:[-2,0,2],armor:1.3,color:'#e8c14c',sound:'car',air:true}
};
// Anything with four wheels and some pace can slide on the handbrake.
for(const kind of ['gt','storm','car','cng','leguna','ambulance','police','rab','quad'])VEHICLES[kind].drift=true;
export const PAINTS=['#f36b35','#c62f36','#263a63','#2f7f68','#e8c14c','#e9e6da','#22272c','#8a4f8f'];
export const money=n=>'৳'+bn(Math.round(n).toLocaleString('en-IN'));

// --- Wanted level -------------------------------------------------------------
/** One slip is forgiven: it takes a second offence soon after to bring the police. */
export const STAR_HEAT=[40,85,145,220,300];
export const CRIMES={bump:3,person:22,bike:12,steal:9,stealPolice:50,punch:6,police:24,gun:14,kill:34,killPolice:70};
export class Wanted{
 constructor(){this.heat=0;this.hidden=0;}
 get stars(){let n=0;while(n<5&&this.heat>=STAR_HEAT[n])n++;return n;}
 get needed(){return 4+this.stars*2;}
 crime(kind){return this.add(CRIMES[kind]||0);}
 add(points){const before=this.stars;this.heat=Math.min(360,this.heat+points);this.hidden=0;return this.stars-before;}
 raise(stars){this.heat=Math.max(this.heat,STAR_HEAT[clamp(stars,1,5)-1]);this.hidden=0;}
 clear(){this.heat=0;this.hidden=0;}
 /** Returns true when a star has just been lost. */
 update(dt,seen){
  if(!this.stars){this.heat=Math.max(0,this.heat-dt*1.3);this.hidden=0;return false;}
  if(seen){this.hidden=0;return false;}
  this.hidden+=dt;if(this.hidden<this.needed)return false;
  const s=this.stars;this.heat=s>1?STAR_HEAT[s-2]:0;this.hidden=0;return true;
 }
}
export const fineFor=(stars,cash)=>Math.min(cash,250*Math.max(1,stars));
export const hospitalBill=cash=>Math.min(cash,400);
export function crashDamage(speed,spec){return {vehicle:Math.max(0,speed-6.5)**1.3*.36*(spec.armor||1),player:Math.max(0,speed-9)*1.15*(spec.mass<300?2:1)*(spec.guard||1)};}
export const repairCost=hp=>Math.ceil((100-clamp(hp,0,100))*6);

// --- Traffic signals ----------------------------------------------------------
export const SIGNAL_CYCLE=24;
export function signalState(axis,ix,iz,time){
 const t=(((time+((ix*7+iz*5)%4)*6)%SIGNAL_CYCLE)+SIGNAL_CYCLE)%SIGNAL_CYCLE,local=axis==='z'?t:(t+SIGNAL_CYCLE/2)%SIGNAL_CYCLE;
 return local<9.5?'green':local<11.5?'yellow':'red';
}
/** May people set out over the street that this axis crosses? Only early in the green, so that they reach the far side. */
export function walkSign(axis,ix,iz,time){const t=(((time+((ix*7+iz*5)%4)*6)%SIGNAL_CYCLE)+SIGNAL_CYCLE)%SIGNAL_CYCLE;return (axis==='z'?t:(t+SIGNAL_CYCLE/2)%SIGNAL_CYCLE)<4.5;}
/** Must this lane follower wait at the next junction? half is half its length. */
export function mustStop(plan,half,time){
 const next=roadAhead(plan.along,plan.sign),walker=plan.kind==='person';
 if(next<0||next>=GRID_SIZE)return false;
 const gap=Math.abs(ROAD_CENTERS[next]-plan.along)-(walker?11.05:STOP_LINE+.3)-half;if(gap<0||gap>2.4)return false;if(walker)return !walkSign(plan.axis,plan.axis==='z'?plan.road:next,plan.axis==='z'?next:plan.road,time);
 return signalState(plan.axis,plan.axis==='z'?plan.road:next,plan.axis==='z'?next:plan.road,time)!=='green';
}
export function junctionAt(x,z){const ix=roadIndex(x),iz=roadIndex(z);return Math.abs(x-ROAD_CENTERS[ix])<11&&Math.abs(z-ROAD_CENTERS[iz])<11?{ix,iz}:null;}

// --- Clock, light and water ---------------------------------------------------
export const DAY_MINUTES=1440,CLOCK_RATE=2;
const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t);};
export function daylight(clock){const h=clock/60;return smooth(5,7,h)*(1-smooth(17.5,19.3,h));}
export function duskGlow(clock){const h=clock/60;return Math.max(0,1-Math.abs(h-6)/1.3,1-Math.abs(h-18.3)/1.3);}
export function rushHour(clock){const h=clock/60;return (h>=8&&h<10)||(h>=17&&h<19.5);}
export function clockText(clock){const h=Math.floor(clock/60)%24,m=Math.floor(clock%60/10)*10,part=h<4?'রাত':h<6?'ভোর':h<12?'সকাল':h<15?'দুপুর':h<18?'বিকাল':h<20?'সন্ধ্যা':'রাত';return part+' '+bn(h%12||12)+':'+bn(String(m).padStart(2,'0'));}
/** Low-lying stretches of north-south road that fill with rainwater. */
export const lowStreet=(i,j)=>(i*5+j*11)%6===0;
export function floodAt(x,z){const ix=roadIndex(x),j=blockIndex(z),cz=midOf(j);return lowStreet(ix,j)&&Math.abs(x-ROAD_CENTERS[ix])<11&&Math.abs(z-cz)<12;}

// --- Save data ----------------------------------------------------------------
export const SAVE_KEY='dhaka-drive-save-v1';
export const newSave=()=>({money:1000,health:100,story:0,jobs:0,clock:480,visited:[],owned:[{kind:'gt',color:VEHICLES.gt.color,hp:100}],active:0,sound:true,speech:true,station:0,found:[],daily:null,records:newRecords(),settings:newSettings(),weapons:[...GIVEN],weapon:'fist'});
export function readSave(text){
 const base=newSave();let raw;try{raw=JSON.parse(text);}catch{return base;}
 if(!raw||typeof raw!=='object')return base;
 const num=(v,a,b,d)=>Number.isFinite(v)?clamp(v,a,b):d;
 const owned=(Array.isArray(raw.owned)?raw.owned:[]).filter(v=>v&&VEHICLES[v.kind]?.price).slice(0,8).map(v=>({kind:v.kind,color:/^#[0-9a-f]{6}$/i.test(v.color)?v.color:VEHICLES[v.kind].color,hp:num(v.hp,0,100,100),...(v.up?{up:readUpgrades(v.up)}:{})}));
 if(!owned.length)owned.push(...base.owned);
 return {money:Math.floor(num(raw.money,0,1e9,base.money)),health:num(raw.health,20,100,100),story:Math.floor(num(raw.story,0,99,0)),jobs:Math.floor(num(raw.jobs,0,1e6,0)),clock:num(raw.clock,0,DAY_MINUTES-1,base.clock),
  visited:(Array.isArray(raw.visited)?raw.visited:[]).filter(n=>Number.isInteger(n)&&n>=0&&n<40).filter((n,i,a)=>a.indexOf(n)===i),owned,active:Math.floor(num(raw.active,0,owned.length-1,0)),sound:raw.sound!==false,speech:raw.speech!==false,station:Math.floor(num(raw.station,0,3,0)),
  found:[...new Set((Array.isArray(raw.found)?raw.found:[]).filter(n=>Number.isInteger(n)&&n>=0&&n<HIDDEN.length))],daily:readDaily(raw.daily),records:readRecords(raw.records,VEHICLES),settings:readSettings(raw.settings),...readWeapons(raw)};
}
