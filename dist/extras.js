// Upgrades, hidden keepsakes and the daily challenge. Pure rules: no DOM or Three.js.
import {ISH} from './map.js?v=dhaka-10';
import {ROAD_CENTERS,midOf,districtType,seededRandom,clamp,bn} from './city-layout.js?v=dhaka-10';
/** The other map's rules, loaded only when it is being played. */
const I=ISH?await import('./ishwardi.js?v=dhaka-10'):null;
// --- Garage upgrades ----------------------------------------------------------
export const UPGRADES={
 engine:{name:'ইঞ্জিন',hint:'বেশি গতি ও টান'},
 brake:{name:'ব্রেক ও চাকা',hint:'তাড়াতাড়ি থামে, ভালো মোড় নেয়'},
 body:{name:'মজবুত বডি',hint:'ধাক্কায় কম ক্ষতি'},
 nitro:{name:'নাইট্রো ট্যাংক',hint:'নাইট্রো বেশিক্ষণ চলে'}
};
export const MAX_LEVEL=3;
export const newUpgrades=()=>({engine:0,brake:0,body:0,nitro:0});
export function readUpgrades(raw){const up=newUpgrades();for(const k of Object.keys(up)){const n=raw?.[k];if(Number.isInteger(n))up[k]=clamp(n,0,MAX_LEVEL);}return up;}
export function upgradeCost(price,level){return level>=MAX_LEVEL?0:Math.round([1500,3500,7000][level]*clamp(price/18000,.25,1.5)/50)*50;}
export function tuned(spec,up){if(!up)return spec;return {...spec,max:spec.max*(1+.05*up.engine),accel:spec.accel*(1+.12*up.engine),brake:spec.brake*(1+.18*up.brake),grip:spec.grip*(1+.04*up.brake),armor:(spec.armor||1)*(1-.2*up.body),tank:1+.4*up.nitro};}
// --- Hidden keepsakes ---------------------------------------------------------
export const KEEPSAKES=[
 {name:'রিকশা আর্ট',color:'#f0527a'},{name:'পুরোনো ডাকটিকিট',color:'#6cc4e8'},{name:'কাঠের লাটিম',color:'#e8a13c'},
 {name:'রঙিন ঘুড়ি',color:'#9fdc5c'},{name:'মাটির পুতুল',color:'#d9793f'},{name:'নকশিকাঁথা',color:'#b98af0'}
];
export const KEEPSAKE_CASH=300,SET_CASH=1500,ALL_CASH=15000;
export const GOLD='#d9a520';
/** Thirty fixed hiding places: footbridge decks, parks, fields and pavements. */
export const HIDDEN=I?I.HIDDEN.map((h,n)=>({...h,kind:n%KEEPSAKES.length})):(()=>{
 const rng=seededRandom(2971),blocks=[],out=[];for(let i=7;i<33;i++)for(let j=7;j<33;j++)blocks.push([rng(),i,j]);blocks.sort((a,b)=>a[0]-b[0]);
 const left={bridge:7,green:11,street:12};
 for(const [,i,j]of blocks){
  const bridge=(i===20&&j===19)||(i*7+j*3)%31===0,type=districtType(i,j),sort=bridge?'bridge':type==='park'||type==='field'?'green':type==='buildings'?'street':null;
  if(!sort||!left[sort])continue;const x0=ROAD_CENTERS[i],z0=ROAD_CENTERS[j];
  const p=sort==='bridge'?{x:x0,z:midOf(j),y:6.28}:sort==='green'?{x:midOf(i),z:midOf(j),y:.22}:{x:x0+11.65,z:z0+23.5,y:.22};
  if(out.some(q=>Math.hypot(q.x-p.x,q.z-p.z)<105))continue;left[sort]--;out.push({...p,sort,kind:out.length%KEEPSAKES.length});
 }
 return out;
})();
// --- Daily challenge ----------------------------------------------------------
const POOL=[
 {id:'drift',goal:20,text:n=>'মোট '+bn(n)+' সেকেন্ড ড্রিফট করো'},
 {id:'miss',goal:15,text:n=>bn(n)+' বার অল্পের জন্য ধাক্কা এড়াও'},
 {id:'combo',goal:2,text:n=>'৳৩০০ বা বেশি দামের কম্বো '+bn(n)+' বার করো'},
 {id:'job',goal:3,text:n=>'টুকটাক কাজ '+bn(n)+'টা শেষ করো'},
 {id:'win',goal:1,text:()=>'একটা রেসে প্রথম হও'},
 {id:'find',goal:2,text:n=>'লুকানো জিনিস '+bn(n)+'টা খুঁজে বের করো'},
 {id:'fuchka',goal:2,text:n=>'ফুচকা খাও '+bn(n)+' বার'},
 {id:'escape',goal:1,text:()=>'৩ স্টার থেকে পুলিশের হাত এড়িয়ে পালাও'}
];
export const DAILY_CASH=800,DAILY_BONUS=2000;
export const today=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
/** The same three tasks for everyone on one date. Finding things is skipped once too few are left. */
export function dailyTasks(day,found=0){
 const rng=seededRandom([...day].reduce((n,c)=>n*31+c.charCodeAt(0)|0,7));for(let k=0;k<5;k++)rng();
 const pool=POOL.filter(t=>(t.id!=='find'||found<=28)&&!(ISH&&['job','win'].includes(t.id))),out=[];while(out.length<3)out.push(...pool.splice(Math.floor(rng()*pool.length),1));return out;
}
export const newDaily=(day=today(),found=0)=>({day,ids:dailyTasks(day,found).map(t=>t.id),progress:[0,0,0]});
export const taskOf=id=>POOL.find(t=>t.id===id);
export function readDaily(raw){
 if(!raw||typeof raw.day!=='string'||!/^\d{4}-\d\d-\d\d$/.test(raw.day)||!Array.isArray(raw.ids)||raw.ids.length!==3||new Set(raw.ids).size!==3||!raw.ids.every(taskOf))return null;
 return {day:raw.day,ids:[...raw.ids],progress:raw.ids.map((id,i)=>{const n=raw.progress?.[i];return Number.isFinite(n)?clamp(n,0,taskOf(id).goal):0;})};
}
/** Adds progress; returns the tasks that were completed by it and whether that finished the day. */
export function trackDaily(daily,id,amount=1){
 const i=daily.ids.indexOf(id);if(i<0)return null;const goal=taskOf(id).goal,before=daily.progress[i];if(before>=goal)return null;
 daily.progress[i]=Math.min(goal,before+amount);if(daily.progress[i]<goal)return null;
 return {task:taskOf(id),all:daily.ids.every((t,k)=>daily.progress[k]>=taskOf(t).goal)};
}
