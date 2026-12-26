// Story, repeatable jobs and the step engine that runs both.
import {ROAD_CENTERS,GRID_SIZE,ROAD_SPACING,roadIndex,clamp} from './city-layout.js?v=dhaka-2';
import {VEHICLES} from './rules.js?v=dhaka-2';
/** A kerbside point halfway along a block; a and b count blocks from the city centre. */
export const spot=(a,b)=>({x:a*48+7,z:b*48+24});
export const crossing=(a,b)=>({x:a*48,z:b*48});
export const PLACES=[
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
 {id:'fuchka',name:'রাতের ফুচকা',short:'ফু',color:'#ff9f7a',...spot(2,-7)}
];
export const place=id=>PLACES.find(p=>p.id===id);
export const PEOPLE={mamun:{name:'মামুন ভাই',role:'গ্যারেজের মালিক',color:'#f2a24b'},ruby:{name:'রুবি আপা',role:'চায়ের দোকান',color:'#e78aa0'},kalam:{name:'ওস্তাদ কালাম',role:'পুরান ঢাকার রেসার',color:'#8fb7e6'}};
const garage=place('garage'),hospital=place('hospital'),tea=place('tea');
export const STORY=[
 {id:'first',giver:'mamun',title:'প্রথম কাজ',reward:800,lines:['শহরে নতুন নাকি? আমি মামুন, গ্যারেজ চালাই।','একটা পার্টস আনতে হবে। দেরি করলে কাস্টমার ভাগবে!'],steps:[{type:'go',...spot(3,-2),text:'পার্টসের প্যাকেট তুলে নাও'},{type:'go',x:garage.x,z:garage.z,timed:true,text:'প্যাকেট গ্যারেজে পৌঁছে দাও'}]},
 {id:'cng',giver:'ruby',title:'খালার সিএনজি',reward:1000,lines:['আমি রুবি। আমার খালা দাঁড়িয়ে আছে, কোনো সিএনজি যায় না!','তুমি একটা সিএনজি জোগাড় করে খালাকে হাসপাতালে নামিয়ে দাও।'],steps:[{type:'get',kind:'cng',text:'রাস্তা থেকে একটা সিএনজি নাও'},{type:'go',...spot(-3,-2),need:'cng',person:'in',text:'খালাকে তুলে নাও'},{type:'go',x:hospital.x,z:hospital.z,need:'cng',person:'out',timed:true,text:'খালাকে হাসপাতালে নামাও'}]},
 {id:'race',giver:'kalam',title:'গলির রাজা',reward:1500,lines:['শুনলাম হাত ভালো? আমি ওস্তাদ কালাম।','সময়ের আগে সব চেকপোস্ট পার হও, তবেই বুঝব।'],steps:[{type:'go',...crossing(2,2),text:'রেসের শুরুর মোড়ে যাও'},{type:'race',points:[crossing(2,5),crossing(5,5),crossing(5,2),crossing(3,2),crossing(3,-1),crossing(0,-1)],text:'সব চেকপয়েন্ট পার হও'}]},
 {id:'escape',giver:'mamun',title:'ভুল গাড়ি, ভুল সময়',reward:2000,lines:['ভাই, ঝামেলা! পুলিশ ভাবছে গ্যারেজের গাড়ি সব চোরাই।','তুমি ওদের ঘুরিয়ে নিয়ে যাও। ধরা পড়ো না!'],steps:[{type:'go',...spot(-2,3),text:'গ্যারেজের পেছনের গলিতে যাও'},{type:'heat',stars:2},{type:'evade',text:'পুলিশের চোখের আড়ালে যাও'}]},
 {id:'medicine',giver:'ruby',title:'বৃষ্টির রাতে ওষুধ',reward:2200,rain:true,clock:1290,lines:['বৃষ্টিতে রাস্তা ডুবে গেছে, অথচ হাসপাতালে ওষুধ শেষ!','ওষুধ নিয়ে যাও। জমা পানিতে গাড়ি আস্তে চলে, পথ বেছে যেও।'],steps:[{type:'go',...spot(4,-4),text:'ফার্মেসি থেকে ওষুধ নাও'},{type:'go',x:hospital.x,z:hospital.z,timed:true,text:'ওষুধ হাসপাতালে পৌঁছাও'}]},
 {id:'bus',giver:'mamun',title:'হারানো বাস',reward:2800,lines:['এক কাস্টমারের বাস পরীক্ষা করতে হবে, কিন্তু বাস তো রাস্তায়!','একটা লোকাল বাস গ্যারেজে নিয়ে আসো।'],steps:[{type:'get',kind:'bus',text:'রাস্তা থেকে একটা বাস নাও'},{type:'go',x:garage.x,z:garage.z,need:'bus',text:'বাসটা গ্যারেজে আনো'}]},
 {id:'night',giver:'kalam',title:'মাঝরাতের বাজি',reward:3500,clock:1420,lines:['আজ রাতে শেষ রেস। পুলিশ খবর পেয়ে গেছে।','থামলেই শেষ। চালিয়ে যাও!'],steps:[{type:'go',...crossing(-2,-2),text:'রেসের শুরুর মোড়ে যাও'},{type:'heat',stars:2},{type:'race',points:[crossing(-2,-6),crossing(-6,-6),crossing(-6,-2),crossing(-4,-2),crossing(-4,1),crossing(0,1)],text:'পুলিশ এড়িয়ে চেকপয়েন্ট পার হও'},{type:'evade',text:'এবার পুলিশের চোখের আড়ালে যাও'}]},
 {id:'final',giver:'ruby',title:'শহরটা আমাদের',reward:8000,clock:1080,lines:['দখলদাররা আমাদের পাড়ার দোকানগুলো ভাঙতে চায়।','দলিলের তিনটা কপি তিন জায়গায় লুকানো। সব এনে দাও, আমরা লড়ব!'],steps:[{type:'go',...spot(5,1),text:'প্রথম দলিল তুলে নাও'},{type:'heat',stars:3},{type:'go',...spot(2,6),text:'দ্বিতীয় দলিল তুলে নাও'},{type:'go',...spot(-4,4),text:'তৃতীয় দলিল তুলে নাও'},{type:'evade',text:'পুলিশের চোখের আড়ালে যাও'},{type:'go',x:tea.x,z:tea.z,text:'দলিল রুবি আপার হাতে দাও'}],outro:'দোকানগুলো বেঁচে গেল। এই শহর তোমাকে মনে রাখবে!'}
];
export const JOBS={passenger:{title:'যাত্রী পৌঁছাও',hint:'সাইকেল ছাড়া যেকোনো গাড়ি লাগবে'},parcel:{title:'পার্সেল ডেলিভারি',hint:'সময়ের মধ্যে পৌঁছাও'},race:{title:'রাস্তার রেস',hint:'তোমার গাড়ির শ্রেণির তিন প্রতিপক্ষ'},rickshaw:{title:'রিকশা রেস',hint:'রিকশা আমরাই দেব, পায়ের জোর তোমার'}};
const manhattan=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.z-b.z);
/** Generous time: half of the vehicle's own top speed, capped so supercars still have to hurry. */
export function timeFor(distance,kind){const max=Math.min(19,VEHICLES[kind]?.max||5.2);return Math.ceil(18+distance/(max*.52));}
export function makeJob(type,from,rng=Math.random){
 const a=roadIndex(from.x),b=roadIndex(from.z);
 const near=(ia,ib,min,max)=>{const step=(v,hi)=>{const d=(min+Math.floor(rng()*(max-min+1)))*(rng()<.5?-1:1);return v+d<0||v+d>hi?clamp(v-d,0,hi):v+d;};return [step(ia,GRID_SIZE-2),step(ib,GRID_SIZE-2)];};
 const kerb=([i,j])=>({x:ROAD_CENTERS[i]+7,z:ROAD_CENTERS[j]+ROAD_SPACING/2});
 if(type==='race'||type==='rickshaw'){const slow=type==='rickshaw',points=[];let at=[a,b];for(let n=0;n<(slow?4:5);n++){const axis=n%2,d=((slow?1:2)+Math.floor(rng()*2))*(rng()<.5?-1:1),next=[...at];next[axis]=next[axis]+d<0||next[axis]+d>=GRID_SIZE?next[axis]-d:next[axis]+d;next[axis]=clamp(next[axis],0,GRID_SIZE-1);at=next;points.push({x:ROAD_CENTERS[at[0]],z:ROAD_CENTERS[at[1]]});}return {id:'job',job:type,title:JOBS[type].title,reward:slow?500:650,steps:[{type:'race',points,text:'সব চেকপয়েন্ট পার হও'}]};}
 const pick=near(a,b,1,2),drop=near(...pick,2,5),p=kerb(pick),q=kerb(drop),reward=200+Math.round(manhattan(p,q)*.9/10)*10,rider=type==='passenger',need=rider?'seat':undefined;
 return {id:'job',job:type,title:JOBS[type].title,reward,steps:[{type:'go',...p,need,person:rider?'in':undefined,text:rider?'যাত্রীকে তুলে নাও':'পার্সেল তুলে নাও'},{type:'go',...q,need,person:rider?'out':undefined,timed:true,text:rider?'যাত্রীকে নামিয়ে দাও':'পার্সেল পৌঁছে দাও'}]};
}
const suits=(need,kind)=>!need||(need==='seat'?Boolean(kind)&&kind!=='bike':kind===need);
/** Runs one mission. update() takes the player's situation and returns events for the game to show. */
export class MissionRunner{
 constructor(){this.stop();}
 stop(){this.mission=null;this.index=0;this.point=0;this.time=null;this.age=0;this.armed=false;}
 get step(){return this.mission?.steps[this.index]||null;}
 get target(){const s=this.step;if(!s)return null;return s.type==='go'?{x:s.x,z:s.z}:s.type==='race'?s.points[this.point]:null;}
 start(mission,ctx){this.stop();this.mission=mission;this.enter(ctx);}
 enter(ctx){const s=this.step;this.age=0;this.point=0;this.armed=false;this.time=null;if(!s)return;
  if(s.type==='race'){let d=0,p=ctx;for(const q of s.points){d+=manhattan(p,q);p=q;}this.time=timeFor(d,ctx.kind)+s.points.length*2;}
  else if(s.timed)this.time=timeFor(manhattan(ctx,s),ctx.kind);}
 objective(kind){const s=this.step;if(!s)return '';return suits(s.need,kind)?s.text:s.need==='seat'?'যাত্রী নিতে একটা গাড়ি লাগবে':VEHICLES[s.need].name+' লাগবে';}
 fail(reason){const mission=this.mission;this.stop();return mission?[{type:'fail',reason,mission}]:[];}
 next(ctx,events){this.index++;if(!this.step){const mission=this.mission;this.stop();events.push({type:'done',mission});}else{this.enter(ctx);events.push({type:'step'});}}
 update(ctx,dt){
  const events=[],s=this.step;if(!s)return events;this.age+=dt;
  if(this.time!==null){this.time-=dt;if(this.time<=0)return this.fail('সময় শেষ!');}
  if(s.type==='heat'){events.push({type:'heat',stars:s.stars});this.next(ctx,events);}
  else if(s.type==='get'){if(ctx.kind===s.kind)this.next(ctx,events);}
  else if(s.type==='evade'){if(ctx.stars>0)this.armed=true;else if(this.armed||this.age>2)this.next(ctx,events);}
  else if(s.type==='go'){if(suits(s.need,ctx.kind)&&Math.hypot(ctx.x-s.x,ctx.z-s.z)<6.5&&Math.abs(ctx.speed)<4){if(s.person)events.push({type:'person',way:s.person,x:s.x,z:s.z});this.next(ctx,events);}}
  else if(s.type==='race'){const p=s.points[this.point];if(Math.hypot(ctx.x-p.x,ctx.z-p.z)<9){this.point++;if(this.point>=s.points.length)this.next(ctx,events);else events.push({type:'checkpoint',left:s.points.length-this.point});}}
  return events;
 }
}
