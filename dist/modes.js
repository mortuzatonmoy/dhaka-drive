// Time trials, police survival, the record board and challenge links. Pure rules: no DOM or Three.js.
import {ROAD_CENTERS,bn,clamp} from './city-layout.js?v=dhaka-28';
const at=(a,b)=>({x:ROAD_CENTERS[20+a],z:ROAD_CENTERS[20+b]});
const circuit=(id,name,hint,start,points)=>{let length=0,p=start;for(const q of points){length+=Math.abs(q.x-p.x)+Math.abs(q.z-p.z);p=q;}const gold=Math.round(length/19+points.length*1.2);return {id,name,hint,start,points,length,medals:[gold,Math.round(gold*1.25),Math.round(gold*1.7)]};};
export const CIRCUITS=[
 circuit('alley','গলির চক্কর','ছোট, চারটা মোড়',at(0,0),[at(0,3),at(3,3),at(3,0),at(0,0)]),
 circuit('river','ঘাটের বাতাস','মাঝারি, লম্বা সোজা রাস্তা',at(-3,-3),[at(-3,-8),at(-9,-8),at(-9,-3),at(-3,-3)]),
 circuit('marathon','মহানগর ম্যারাথন','পুরো শহর ঘুরে আসা',at(0,-2),[at(0,8),at(8,8),at(8,-4),at(12,-4),at(12,-12),at(-6,-12),at(-6,-2),at(0,-2)])
];
export const MEDALS=['সোনা','রুপা','ব্রোঞ্জ'],MEDAL_CASH=[2500,1200,600],FINISH_CASH=150;
export const medalFor=(circuit,time)=>circuit.medals.findIndex(limit=>time<=limit);
export const trialMission=c=>({id:'trial',circuit:c,title:c.name,reward:0,steps:[{type:'race',solo:true,points:c.points,text:'সব চেকপয়েন্ট পার হও'}]});
export const survivalMission=()=>({id:'survival',title:'পালাও!',reward:0,steps:[{type:'survive',text:'যতক্ষণ পারো ধরা দিও না'}]});
/** The hunt starts at two stars and gains one every forty seconds. */
export const survivalStars=age=>Math.min(5,2+Math.floor(age/40));
export const survivalPay=time=>Math.min(6000,Math.floor(time)*12);
export const timeText=t=>{const tenths=Math.floor(t*10+1e-6),m=Math.floor(tenths/600);return bn(m)+':'+bn(String(Math.floor(tenths/10)%60).padStart(2,'0'))+'.'+bn(tenths%10);};
// --- Records ------------------------------------------------------------------
export const TOP=5;
export const newRecords=()=>({trial:{},survival:[]});
const seconds=v=>Number.isFinite(v)&&v>0&&v<36000;
export function readRecords(raw,kinds={}){
 const out=newRecords(),kind=k=>typeof k==='string'&&Object.hasOwn(kinds,k)?k:'gt';
 for(const c of CIRCUITS){const r=raw?.trial?.[c.id];if(seconds(r?.time))out.trial[c.id]={time:r.time,kind:kind(r.kind)};}
 if(Array.isArray(raw?.survival))out.survival=raw.survival.filter(seconds).sort((a,b)=>b-a).slice(0,TOP);
 return out;
}
/** Files a lap. A medal pays only the first time it is reached. */
export function recordTrial(records,circuit,time,kind){
 const old=records.trial[circuit.id],before=old?medalFor(circuit,old.time):-1,medal=medalFor(circuit,time),best=!old||time<old.time;
 if(best)records.trial[circuit.id]={time,kind};
 let cash=FINISH_CASH;if(medal>=0)for(let m=medal;m<(before<0?MEDALS.length:before);m++)cash+=MEDAL_CASH[m];
 return {best,medal,cash};
}
export function recordSurvival(records,time){const best=!records.survival.length||time>records.survival[0];if(seconds(time))records.survival=[...records.survival,time].sort((a,b)=>b-a).slice(0,TOP);return best;}
// --- Challenge links: the target travels in the address, so no server is needed ------
export const challengeHash=(id,time)=>'#vs='+id+'.'+(id==='survival'?Math.floor(time*10):Math.ceil(time*10));
export function readChallenge(hash){
 const m=/^#vs=([a-z]+)\.(\d{1,6})$/.exec(hash||'');if(!m)return null;const circuit=CIRCUITS.find(c=>c.id===m[1]),time=Number(m[2])/10;
 return (circuit||m[1]==='survival')&&seconds(time)?{id:m[1],circuit:circuit||null,time}:null;
}
export const beats=(challenge,id,time)=>Boolean(challenge)&&challenge.id===id&&(id==='survival'?time>challenge.time:time<challenge.time);
// --- Settings and festivals ---------------------------------------------------
import {SEASON_CHOICES} from './season.js?v=dhaka-28';
export const QUALITY={auto:'নিজে ঠিক করবে',high:'বেশি',medium:'মাঝারি',low:'কম'};
export const FESTIVALS={auto:'তারিখ দেখে',boishakh:'পহেলা বৈশাখ',eid:'ঈদ',none:'সাজ নেই'};
export const newSettings=()=>({quality:'auto',festival:'auto',season:'auto',fps:false,blood:true});
export function readSettings(raw){const out=newSettings();if(Object.hasOwn(QUALITY,raw?.quality??''))out.quality=raw.quality;if(Object.hasOwn(FESTIVALS,raw?.festival??''))out.festival=raw.festival;if(Object.hasOwn(SEASON_CHOICES,raw?.season??''))out.season=raw.season;out.fps=raw?.fps===true;out.blood=raw?.blood!==false;return out;}
export const nextOption=(options,now)=>{const k=Object.keys(options);return k[(k.indexOf(now)+1)%k.length];};
/** Eid dates come from the calculated Islamic calendar; the sighted moon can differ by a day, so the window is wide. */
let known=null;
export function festivalOn(date=new Date()){const day=date.toDateString();if(known?.day!==day)known={day,value:readFestival(date)};return known.value;}
function readFestival(date){
 if(date.getMonth()===3&&date.getDate()>=13&&date.getDate()<=15)return 'boishakh';
 try{const parts=new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn',{month:'numeric',day:'numeric'}).formatToParts(date),n=type=>Number(parts.find(p=>p.type===type)?.value),m=n('month'),d=n('day');
  if((m===10&&d>=1&&d<=5)||(m===12&&d>=10&&d<=14))return 'eid';}catch{/* calendar data can be missing */}
 return null;
}
export const festivalFor=(setting,date)=>setting==='auto'?festivalOn(date):setting==='none'?null:setting;
// --- Frame-rate watch ---------------------------------------------------------
/** Steps quality down when four seconds in a row average under 32 frames a second. */
export class Pace{
 /** limit: pictures a second below which the machine is struggling. The middle one of a few seconds counts, so one hiccup changes nothing. */
 constructor(limit=32){this.limit=limit;this.list=[];this.time=0;this.fps=60;}
 reset(){this.time=0;this.list.length=0;}
 frame(dt){if(dt<=0||dt>.5)return false;this.time+=dt;this.list.push(dt);if(this.time<4)return false;const s=this.list.sort((p,q)=>p-q);this.fps=1/s[s.length>>1];this.reset();return this.fps<this.limit;}
}
/** What was learnt about this machine last time: the level it could keep up with. Forgotten after a week, to try again. */
const WEEK=7*864e5;
export const recallLevel=(raw,now=Date.now())=>{try{const q=JSON.parse(raw);return Number.isInteger(q.level)&&q.level>=0&&q.level<2&&now-q.at>=0&&now-q.at<WEEK?q.level:null;}catch{return null;}};
export const lower=level=>clamp(level-1,0,2);
