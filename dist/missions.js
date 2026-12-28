// Story, repeatable jobs and the step engine that runs both.
import {ISH} from './map.js?v=dhaka-10';
import {OUTROADS,JETTIES,RUNWAY,BANK} from './outlands.js?v=dhaka-10';
import {ROAD_CENTERS,WORLD_MIN,WORLD_MAX,GRID_SIZE,midOf,roadIndex,clamp} from './city-layout.js?v=dhaka-10';
import {VEHICLES} from './rules.js?v=dhaka-10';
import {STATIONS} from './metro.js?v=dhaka-10';
import {survivalStars} from './modes.js?v=dhaka-10';
/** The other map's rules, loaded only when it is being played. */
const I=ISH?await import('./ishwardi.js?v=dhaka-10'):null;
/** A kerbside point halfway along a block; a and b count blocks from the city centre. */
export const spot=(a,b)=>({x:ROAD_CENTERS[20+a]+7,z:midOf(20+b)});
export const crossing=(a,b)=>({x:ROAD_CENTERS[20+a],z:ROAD_CENTERS[20+b]});
/** A point on a road outside the city: road number and step along it. */
const land=(road,k)=>{const l=OUTROADS[road].line,p=l[Math.min(l.length-1,k)];return {x:p.x,z:p.z};};
export const HILLTOP=(()=>{const p=OUTROADS[0].line.reduce((a,b)=>(b.y||0)>(a.y||0)?b:a);return {x:p.x,z:p.z};})();
export const PLACES=I?I.PLACES:[
 {id:'garage',name:'মামুনের গ্যারেজ',short:'গ',color:'#f2a24b',...spot(1,0)},
 {id:'hospital',name:'হাসপাতাল',short:'হা',color:'#f0f3ee',...spot(-1,1)},
 {id:'police',name:'থানা',short:'থা',color:'#6fa3e8',...spot(2,-2)},
 {id:'tea',name:'রুবির চায়ের দোকান',short:'চা',color:'#9ed08b',...spot(-1,-1)},
 {id:'tea',name:'মোড়ের চায়ের দোকান',short:'চা',color:'#9ed08b',...spot(4,3)},
 {id:'tea',name:'ঘাটের চায়ের দোকান',short:'চা',color:'#9ed08b',...spot(-5,-4)},
 {id:'fuchka',name:'ঝাল মামার ফুচকা',short:'ফু',color:'#ff9f7a',...spot(1,2)},
 {id:'fuchka',name:'মিরাজের ফুচকা',short:'ফু',color:'#ff9f7a',...spot(-3,3)},
 {id:'fuchka',name:'কলেজ গেটের ফুচকা',short:'ফু',color:'#ff9f7a',...spot(5,-3)},
 {id:'fuchka',name:'নদীর পাড়ের ফুচকা',short:'ফু',color:'#ff9f7a',...spot(-7,-1)},
 {id:'fuchka',name:'রাতের ফুচকা',short:'ফু',color:'#ff9f7a',...spot(2,-7)},
 ...[[0,2],[-5,-1],[5,0],[0,-7],[-8,0],[10,0]].map(([a,b])=>({id:'pump',name:'পেট্রোল পাম্প',short:'পা',color:'#ffd23d',...spot(a,b)})),
 ...STATIONS.map(s=>({id:'metro',name:s.name,short:'মে',color:'#6fd0c8',x:s.x,z:s.z}))
];
export const place=id=>PLACES.find(p=>p.id===id);
export const PEOPLE={mamun:{name:'মামুন ভাই',role:'গ্যারেজের মালিক',color:'#f2a24b'},ruby:{name:'রুবি আপা',role:'চায়ের দোকান',color:'#e78aa0'},kalam:{name:'ওস্তাদ কালাম',role:'পুরান ঢাকার রেসার',color:'#8fb7e6'},nasrin:{name:'ডা. নাসরিন',role:'হাসপাতালের ডাক্তার',color:'#8fd6c4'},karim:{name:'করিম চাচা',role:'নদীর ওপারের কৃষক',color:'#b7c96a'},shamim:{name:'শামীম ভাই',role:'লেগুনার মালিক',color:'#c9a6ea'}};
const garage=place('garage'),hospital=place('hospital'),tea=place('tea');
const DHAKA_STORY=[
 {id:'first',giver:'mamun',title:'প্রথম কাজ',reward:800,lines:['শহরে নতুন নাকি? আমি মামুন, গ্যারেজ চালাই।','একটা পার্টস আনতে হবে। দেরি করলে কাস্টমার ভাগবে!'],steps:[{type:'go',...spot(3,-2),text:'পার্টসের প্যাকেট তুলে নাও'},{type:'go',x:garage.x,z:garage.z,timed:true,text:'প্যাকেট গ্যারেজে পৌঁছে দাও'}]},
 {id:'cng',giver:'ruby',title:'খালার সিএনজি',reward:1000,lines:['আমি রুবি। আমার খালা দাঁড়িয়ে আছে, কোনো সিএনজি যায় না!','তুমি একটা সিএনজি জোগাড় করে খালাকে হাসপাতালে নামিয়ে দাও।'],steps:[{type:'get',kind:'cng',text:'রাস্তা থেকে একটা সিএনজি নাও'},{type:'go',...spot(-3,-2),need:'cng',person:'in',text:'খালাকে তুলে নাও'},{type:'go',x:hospital.x,z:hospital.z,need:'cng',person:'out',timed:true,text:'খালাকে হাসপাতালে নামাও'}]},
 {id:'race',giver:'kalam',title:'গলির রাজা',reward:1500,lines:['শুনলাম হাত ভালো? আমি ওস্তাদ কালাম।','সময়ের আগে সব চেকপোস্ট পার হও, তবেই বুঝব।'],steps:[{type:'go',...crossing(2,2),text:'রেসের শুরুর মোড়ে যাও'},{type:'race',points:[crossing(2,5),crossing(5,5),crossing(5,2),crossing(3,2),crossing(3,-1),crossing(0,-1)],text:'সব চেকপয়েন্ট পার হও'}]},
 {id:'escape',giver:'mamun',title:'ভুল গাড়ি, ভুল সময়',reward:2000,lines:['ভাই, ঝামেলা! পুলিশ ভাবছে গ্যারেজের গাড়ি সব চোরাই।','তুমি ওদের ঘুরিয়ে নিয়ে যাও। ধরা পড়ো না!'],steps:[{type:'go',...spot(-2,3),text:'গ্যারেজের পেছনের গলিতে যাও'},{type:'heat',stars:2},{type:'evade',text:'পুলিশের চোখের আড়ালে যাও'}]},
 {id:'medicine',giver:'ruby',title:'বৃষ্টির রাতে ওষুধ',reward:2200,rain:true,clock:1290,lines:['বৃষ্টিতে রাস্তা ডুবে গেছে, অথচ হাসপাতালে ওষুধ শেষ!','ওষুধ নিয়ে যাও। জমা পানিতে গাড়ি আস্তে চলে, পথ বেছে যেও।'],steps:[{type:'go',...spot(4,-4),text:'ফার্মেসি থেকে ওষুধ নাও'},{type:'go',x:hospital.x,z:hospital.z,timed:true,text:'ওষুধ হাসপাতালে পৌঁছাও'}]},
 {id:'bus',giver:'mamun',title:'হারানো বাস',reward:2800,lines:['এক কাস্টমারের বাস পরীক্ষা করতে হবে, কিন্তু বাস তো রাস্তায়!','একটা লোকাল বাস গ্যারেজে নিয়ে আসো।'],steps:[{type:'get',kind:'bus',text:'রাস্তা থেকে একটা বাস নাও'},{type:'go',x:garage.x,z:garage.z,need:'bus',text:'বাসটা গ্যারেজে আনো'}]},
 {id:'night',giver:'kalam',title:'মাঝরাতের বাজি',reward:3500,clock:1420,lines:['আজ রাতে শেষ রেস। পুলিশ খবর পেয়ে গেছে।','থামলেই শেষ। চালিয়ে যাও!'],steps:[{type:'go',...crossing(-2,-2),text:'রেসের শুরুর মোড়ে যাও'},{type:'heat',stars:2},{type:'race',points:[crossing(-2,-6),crossing(-6,-6),crossing(-6,-2),crossing(-4,-2),crossing(-4,1),crossing(0,1)],text:'পুলিশ এড়িয়ে চেকপয়েন্ট পার হও'},{type:'evade',text:'এবার পুলিশের চোখের আড়ালে যাও'}]},
 {id:'final',giver:'ruby',title:'শহরটা আমাদের',reward:8000,clock:1080,lines:['দখলদাররা আমাদের পাড়ার দোকানগুলো ভাঙতে চায়।','দলিলের তিনটা কপি তিন জায়গায় লুকানো। সব এনে দাও, আমরা লড়ব!'],steps:[{type:'go',...spot(5,1),text:'প্রথম দলিল তুলে নাও'},{type:'heat',stars:3},{type:'go',...spot(2,6),text:'দ্বিতীয় দলিল তুলে নাও'},{type:'go',...spot(-4,4),text:'তৃতীয় দলিল তুলে নাও'},{type:'evade',text:'পুলিশের চোখের আড়ালে যাও'},{type:'go',x:tea.x,z:tea.z,text:'দলিল রুবি আপার হাতে দাও'}],outro:'দোকানগুলো বেঁচে গেল। এই শহর তোমাকে মনে রাখবে!'},
 // Second chapter: the neighbourhood is saved, now it has to be kept running.
 {id:'leguna',giver:'shamim',title:'লেগুনার লাইন',reward:3000,clock:510,lines:['আমি শামীম, তিন নম্বর লাইনের লেগুনা আমার। ড্রাইভার আজ আসেনি!','অফিসের মানুষ দাঁড়িয়ে আছে। গাড়িটা নিয়ে একটা ট্রিপ মেরে দাও।'],steps:[{type:'get',kind:'leguna',...spot(0,2),text:'শামীম ভাইয়ের লেগুনায় ওঠো'},{type:'go',...spot(-2,1),need:'leguna',person:'in',text:'প্রথম যাত্রী তোলো'},{type:'go',...spot(-4,2),need:'leguna',person:'in',timed:true,text:'দ্বিতীয় যাত্রী তোলো'},{type:'go',...spot(-4,-1),need:'leguna',person:'in',timed:true,text:'শেষ যাত্রী তোলো'},{type:'go',...spot(1,-3),need:'leguna',person:'out',timed:true,text:'সবাইকে অফিসপাড়ায় নামাও'}],outro:'একজনও লেট হয়নি! এই লাইনে তোমার নাম হয়ে গেল।'},
 {id:'siren',giver:'nasrin',title:'সাইরেনের রাত',reward:3800,clock:1350,rain:true,lines:['ডাক্তার নাসরিন বলছি। ঝড়ে দুইজন আটকা, আমাদের চালক রাস্তায় আটকে গেছে।','অ্যাম্বুলেন্সটা হাসপাতালের সামনে। চাবি ভেতরেই আছে, জলদি!'],steps:[{type:'get',kind:'ambulance',...spot(-2,1),text:'অ্যাম্বুলেন্সে ওঠো'},{type:'go',...spot(-6,3),need:'ambulance',person:'in',timed:true,text:'প্রথম রোগীকে তোলো'},{type:'go',x:hospital.x,z:hospital.z,need:'ambulance',person:'out',timed:true,text:'রোগীকে হাসপাতালে আনো'},{type:'go',...spot(3,5),need:'ambulance',person:'in',timed:true,text:'দ্বিতীয় রোগীকে তোলো'},{type:'go',x:hospital.x,z:hospital.z,need:'ambulance',person:'out',timed:true,text:'রোগীকে হাসপাতালে আনো'}],outro:'দুজনই ভালো আছে। আজ রাতে তুমিই ছিলে সবচেয়ে দরকারি মানুষ।'},
 {id:'twowheels',giver:'kalam',title:'দুই চাকার ঝড়',reward:4200,lines:['চার চাকায় সবাই পারে। দুই চাকায় দেখাও দেখি!','বাইক রেখেছি মোড়ের কাছে। হেলমেট পরে নিও, বাবা।'],steps:[{type:'get',kind:'moto',...spot(3,1),text:'ওস্তাদের বাইকটা নাও'},{type:'go',...crossing(4,0),need:'moto',text:'রেসের শুরুর মোড়ে যাও'},{type:'race',points:[crossing(4,-3),crossing(7,-3),crossing(7,2),crossing(5,2),crossing(5,5),crossing(1,5)],text:'সব চেকপয়েন্ট পার হও'}],outro:'বাহ! আমার বয়সে আমিও ঠিক এভাবেই চালাতাম।'},
 {id:'boishakh',giver:'ruby',title:'বৈশাখের সকাল',reward:4500,clock:400,festival:'boishakh',lines:['আজ পহেলা বৈশাখ! আলপনা হয়ে গেছে, কিন্তু মেলার জিনিস এখনো আসেনি।','মুখোশ, ঘুড়ি আর পান্তা-ইলিশ। শোভাযাত্রার আগেই আনতে হবে!'],steps:[{type:'go',...spot(-3,0),text:'কারিগরের কাছ থেকে মুখোশ নাও'},{type:'go',...spot(-5,-2),timed:true,text:'ঘুড়ির বান্ডিল নাও'},{type:'go',...spot(2,-4),timed:true,text:'পান্তা-ইলিশের হাঁড়ি নাও'},{type:'go',...spot(0,0),timed:true,text:'সব মেলার মাঠে পৌঁছে দাও'}],outro:'শুভ নববর্ষ! তোমার জন্য এক প্লেট ইলিশ তুলে রেখেছি।'},
 {id:'lasttrain',giver:'nasrin',title:'শেষ মেট্রো',reward:5000,clock:1290,lines:['রক্তের ব্যাগটা শেষ মেট্রোয় উঠবে। মিস করলে ভোর পর্যন্ত অপেক্ষা!','ব্যাগ নিয়ে উত্তর স্টেশনে যাও। দেরি কোরো না।'],steps:[{type:'go',x:hospital.x,z:hospital.z,text:'হাসপাতাল থেকে ব্যাগ নাও'},{type:'go',x:STATIONS[2].x,z:STATIONS[2].z,timed:true,text:'মাঝশহর স্টেশনে টিকিট নাও'},{type:'go',x:STATIONS[4].x,z:STATIONS[4].z,timed:true,text:'ট্রেনের আগে উত্তর স্টেশনে পৌঁছাও'}],outro:'ব্যাগ ঠিক সময়ে পৌঁছেছে। একজন মা আজ বাড়ি ফিরবেন।'},
 {id:'cityking',giver:'kalam',title:'গলির গল্প',reward:18000,clock:1140,lines:['দখলদাররা ফিরে এসেছে। এবার আমাদের বিরুদ্ধে মিথ্যা মামলা দিয়েছে!','প্রমাণের ফাইল দুই জায়গায়। রাস্তা সব বন্ধ থাকবে, কিন্তু তুমি তো গলির রাজা।'],steps:[{type:'go',...spot(-6,-5),text:'প্রথম ফাইল তুলে নাও'},{type:'heat',stars:3},{type:'go',...spot(6,-6),text:'দ্বিতীয় ফাইল তুলে নাও'},{type:'heat',stars:4},{type:'evade',text:'পুলিশের চোখের আড়ালে যাও'},{type:'go',...spot(3,3),text:'ফাইল উকিলের কাছে দাও'},{type:'go',x:tea.x,z:tea.z,text:'রুবি আপার দোকানে সবার সাথে চা খাও'}],outro:'মামলা খারিজ! আজ চায়ের বিল আমার। এই গলির গল্পে তোমার নামটাই আগে থাকবে।'},
 // Third chapter: beyond the city wall.
 {id:'harvest',giver:'karim',title:'ধানের গাড়ি',reward:6000,clock:420,lines:['আমি করিম, নদীর ওপারের কৃষক। ধান কাটা শেষ, কিন্তু ট্রাক আসেনি!','সেতু পার হয়ে গ্রামে এসো, বস্তাগুলো লঞ্চঘাটে পৌঁছে দাও।'],steps:[{type:'go',...land(1,20),text:'গ্রামে করিম চাচার বাড়ি যাও'},{type:'go',...land(1,62),timed:true,limit:75,text:'দ্বিতীয় বাড়ি থেকে বস্তা তোলো'},{type:'go',x:WORLD_MIN+15,z:JETTIES[0],timed:true,limit:120,text:'লঞ্চঘাটে ধান পৌঁছে দাও'}],outro:'ধান সময়মতো লঞ্চে উঠেছে। নতুন চালের পিঠা তোমার পাওনা রইল!'},
 {id:'hilltop',giver:'nasrin',title:'পাহাড়ের ওষুধ',reward:6500,clock:900,lines:['পাহাড়ের ওপরের স্কুলে বাচ্চারা জ্বরে ভুগছে। ওষুধ গ্রামে এসে আটকে আছে।','রাস্তাটা আঁকাবাঁকা, সাবধানে চালিও। তবে দেরি কোরো না!'],steps:[{type:'go',...land(0,60),text:'সেতুর ওপারে ওষুধের বাক্স নাও'},{type:'go',...HILLTOP,timed:true,limit:150,text:'পাহাড়ের চূড়ায় ওষুধ পৌঁছাও'},{type:'go',...land(0,60),timed:true,limit:150,text:'গ্রামে ফিরে খবর দাও'}],outro:'সব বাচ্চা এখন ভালো আছে। ওরা তোমার একটা ছবি এঁকেছে!'},
 {id:'runway',giver:'kalam',title:'প্লেনের আগে',reward:7000,lines:['শুনেছি তোমার গাড়ি নাকি প্লেনের মতো ছোটে? প্রমাণ চাই!','রানওয়ের এ মাথা থেকে ও মাথা, এক মিনিটের মধ্যে।'],steps:[{type:'go',x:RUNWAY.x,z:-470,text:'বিমানবন্দরের রানওয়ের দক্ষিণ মাথায় যাও'},{type:'go',x:RUNWAY.x,z:450,timed:true,limit:75,text:'রানওয়ের উত্তর মাথায় গিয়ে থামো'}],outro:'কন্ট্রোল টাওয়ার ভেবেছিল প্লেন নামছে! সাবাস।'},
 {id:'ghat',giver:'shamim',title:'লঞ্চ ছাড়ার আগে',reward:7000,clock:1080,lines:['ঈদের ভিড়! তিন যাত্রী জ্যামে আটকা, আর লঞ্চ ছেড়ে দিচ্ছে।','দুই মোড় থেকে তাদের তুলে সোজা ঘাটে এসো।'],steps:[{type:'go',...spot(-9,-3),need:'seat',person:'in',text:'প্রথম যাত্রীকে তোলো'},{type:'go',...spot(-12,-5),need:'seat',person:'in',timed:true,text:'বাকি দুজনকে তোলো'},{type:'go',x:WORLD_MIN+15,z:JETTIES[0],need:'seat',person:'out',timed:true,text:'লঞ্চঘাটে পৌঁছাও'}],outro:'শেষ মুহূর্তে সবাই উঠে গেছে! লঞ্চটায় তুমিও একদিন চড়ে দেখো।'},
 {id:'seaside',giver:'ruby',title:'সৈকতের মেলা',reward:7500,clock:600,lines:['চলো সবাই মিলে সমুদ্রে! আমি ডাব আর ফুচকার দোকান দিচ্ছি।','গ্রাম থেকে ডাব তুলে সৈকতে নিয়ে এসো, লোকজন অপেক্ষা করছে।'],steps:[{type:'go',...land(2,12),text:'গ্রামের শেষ মাথা থেকে ডাব তোলো'},{type:'go',...land(6,30),timed:true,limit:75,text:'সৈকতের দোকানে ডাব পৌঁছাও'},{type:'go',...land(7,45),timed:true,limit:110,text:'সৈকত ঘাটে শেষ চালান দাও'}],outro:'কী বাতাস! একটা ডাব খাও, আর পা ভিজিয়ে এসো।'},
 {id:'sky',giver:'mamun',title:'আকাশের রাজা',reward:20000,clock:1010,lines:['তোমার জন্য একটা জিনিস সারিয়েছি। চাকা নেই, পাখা আছে!','Space চাপলে ওপরে, Shift চাপলে নিচে। পাহাড় ঘুরে সৈকতে নামো, তারপর স্টেডিয়ামে।'],steps:[{type:'get',kind:'heli',x:WORLD_MAX+122,z:-262,text:'বিমানবন্দরের হেলিকপ্টারে ওঠো'},{type:'go',x:WORLD_MIN+30,z:0,need:'heli',text:'উড়ে গিয়ে সেতুর কাছে নামো'},{type:'go',...HILLTOP,need:'heli',timed:true,limit:110,text:'পাহাড়ের চূড়ায় নামো'},{type:'go',x:BANK-250,z:-532,need:'heli',timed:true,limit:130,text:'সৈকতে নামো'},{type:'go',x:midOf(21),z:midOf(17),need:'heli',timed:true,limit:170,text:'স্টেডিয়ামের মাঠে নামো'}],outro:'পুরো শহর হাততালি দিচ্ছে! মাটি, পানি, আকাশ, সবখানে এখন তোমার নাম।'}
];
/** Ishwardi is for roaming for now; it has no stories or jobs yet. */
export const STORY=ISH?[]:DHAKA_STORY;
export const JOBS=ISH?{}:{passenger:{title:'যাত্রী পৌঁছাও',hint:'সাইকেল ছাড়া যেকোনো গাড়ি লাগবে'},parcel:{title:'পার্সেল ডেলিভারি',hint:'সময়ের মধ্যে পৌঁছাও'},race:{title:'রাস্তার রেস',hint:'তোমার গাড়ির শ্রেণির তিন প্রতিপক্ষ'},rickshaw:{title:'রিকশা রেস',hint:'রিকশা আমরাই দেব, পায়ের জোর তোমার'},leguna:{title:'লেগুনার ট্রিপ',hint:'লেগুনা আমরাই দেব, দুই স্টপ থেকে যাত্রী তোলো',lend:'leguna'},patient:{title:'জরুরি রোগী',hint:'অ্যাম্বুলেন্স আমরাই দেব, সময় কম',lend:'ambulance'}};
const manhattan=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.z-b.z);
/** Generous time: half of the vehicle's own top speed, capped so supercars still have to hurry. */
export function timeFor(distance,kind){const max=Math.min(19,VEHICLES[kind]?.max||5.2);return Math.ceil(18+distance/(max*.52));}
export function makeJob(type,from,rng=Math.random){
 const a=roadIndex(from.x),b=roadIndex(from.z);
 const near=(ia,ib,min,max)=>{const step=(v,hi)=>{const d=(min+Math.floor(rng()*(max-min+1)))*(rng()<.5?-1:1);return v+d<0||v+d>hi?clamp(v-d,0,hi):v+d;};return [step(ia,GRID_SIZE-2),step(ib,GRID_SIZE-2)];};
 const kerb=([i,j])=>({x:ROAD_CENTERS[i]+7,z:midOf(j)});
 if(type==='race'||type==='rickshaw'){const slow=type==='rickshaw',points=[];let at=[a,b];for(let n=0;n<(slow?4:5);n++){const axis=n%2,d=((slow?1:2)+Math.floor(rng()*2))*(rng()<.5?-1:1),next=[...at];next[axis]=next[axis]+d<0||next[axis]+d>=GRID_SIZE?next[axis]-d:next[axis]+d;next[axis]=clamp(next[axis],0,GRID_SIZE-1);at=next;points.push({x:ROAD_CENTERS[at[0]],z:ROAD_CENTERS[at[1]]});}return {id:'job',job:type,title:JOBS[type].title,reward:slow?500:650,steps:[{type:'race',points,text:'সব চেকপয়েন্ট পার হও'}]};}
 if(type==='leguna'){const one=near(a,b,1,2),two=near(...one,1,2),end=near(...two,2,4),stops=[one,two,end].map(kerb);return {id:'job',job:type,title:JOBS[type].title,reward:450+Math.round((manhattan(stops[0],stops[1])+manhattan(stops[1],stops[2]))*.9/10)*10,steps:stops.map((p,n)=>({type:'go',...p,need:'leguna',person:n<2?'in':'out',timed:n>0,text:n<2?'স্টপ থেকে যাত্রী তোলো':'সবাইকে নামিয়ে দাও'}))};}
 if(type==='patient'){const p=kerb(near(a,b,1,3));return {id:'job',job:type,title:JOBS[type].title,reward:500+Math.round((manhattan(from,p)+manhattan(p,hospital))*.7/10)*10,steps:[{type:'go',...p,need:'ambulance',person:'in',timed:true,text:'রোগীকে তুলে নাও'},{type:'go',x:hospital.x,z:hospital.z,need:'ambulance',person:'out',timed:true,text:'রোগীকে হাসপাতালে পৌঁছাও'}]};}
 const pick=near(a,b,1,2),drop=near(...pick,2,5),p=kerb(pick),q=kerb(drop),reward=200+Math.round(manhattan(p,q)*.9/10)*10,rider=type==='passenger',need=rider?'seat':undefined;
 return {id:'job',job:type,title:JOBS[type].title,reward,steps:[{type:'go',...p,need,person:rider?'in':undefined,text:rider?'যাত্রীকে তুলে নাও':'পার্সেল তুলে নাও'},{type:'go',...q,need,person:rider?'out':undefined,timed:true,text:rider?'যাত্রীকে নামিয়ে দাও':'পার্সেল পৌঁছে দাও'}]};
}
const suits=(need,kind)=>!need||(need==='seat'?Boolean(kind)&&!['bike','heli','plane'].includes(kind):kind===need);
/** Runs one mission. update() takes the player's situation and returns events for the game to show. */
export class MissionRunner{
 constructor(){this.stop();}
 stop(){this.mission=null;this.index=0;this.point=0;this.time=null;this.age=0;this.armed=false;}
 get step(){return this.mission?.steps[this.index]||null;}
 get target(){const s=this.step;if(!s)return null;return s.type==='go'||(s.type==='get'&&s.x!==undefined)?{x:s.x,z:s.z}:s.type==='race'?s.points[this.point]:null;}
 start(mission,ctx){this.stop();this.mission=mission;this.enter(ctx);}
 enter(ctx){const s=this.step;this.age=0;this.point=0;this.armed=false;this.time=null;if(!s)return;
  if(s.type==='race'&&!s.solo){let d=0,p=ctx;for(const q of s.points){d+=manhattan(p,q);p=q;}this.time=timeFor(d,ctx.kind)+s.points.length*2;}
  else if(s.limit)this.time=s.limit;else if(s.timed)this.time=timeFor(manhattan(ctx,s),ctx.kind);}
 objective(kind){const s=this.step;if(!s)return '';return suits(s.need,kind)?s.text:s.need==='seat'?'যাত্রী নিতে একটা গাড়ি লাগবে':VEHICLES[s.need].name+' লাগবে';}
 fail(reason){const mission=this.mission;this.stop();return mission?[{type:'fail',reason,mission}]:[];}
 next(ctx,events){this.index++;if(!this.step){const mission=this.mission;this.stop();events.push({type:'done',mission});}else{this.enter(ctx);events.push({type:'step'});}}
 update(ctx,dt){
  const events=[],s=this.step;if(!s)return events;this.age+=dt;
  if(this.time!==null){this.time-=dt;if(this.time<=0)return this.fail('সময় শেষ!');}
  if(s.type==='survive'){const stars=survivalStars(this.age);if(stars!==this.point){this.point=stars;events.push({type:'heat',stars});}}
  else if(s.type==='heat'){events.push({type:'heat',stars:s.stars});this.next(ctx,events);}
  else if(s.type==='get'){if(ctx.kind===s.kind)this.next(ctx,events);}
  else if(s.type==='evade'){if(ctx.stars>0)this.armed=true;else if(this.armed||this.age>2)this.next(ctx,events);}
  else if(s.type==='go'){if(suits(s.need,ctx.kind)&&Math.hypot(ctx.x-s.x,ctx.z-s.z)<6.5&&Math.abs(ctx.speed)<4){if(s.person)events.push({type:'person',way:s.person,x:s.x,z:s.z});this.next(ctx,events);}}
  else if(s.type==='race'){const p=s.points[this.point];if(Math.hypot(ctx.x-p.x,ctx.z-p.z)<9){this.point++;if(this.point>=s.points.length&&s.solo)events.push({type:'lap',time:this.age,circuit:this.mission.circuit});if(this.point>=s.points.length)this.next(ctx,events);else events.push({type:'checkpoint',left:s.points.length-this.point});}}
  return events;
 }
}
