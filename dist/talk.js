// Talking to people. Everyone has a temper and a mood; what you say moves the mood, and the mood decides what they do next. Pure rules.
import {bn} from './city-layout.js?v=dhaka-23';
const cash=n=>'৳'+bn(Math.round(n));
/** Temper: 0 friendly, 1 in a hurry, 2 short-fused, 3 a joker, 4 shy. */
export const TEMPERS=['মিশুক','ব্যস্ত','রাগী','রসিক','লাজুক'];
const GOODS={tea:['এক কাপ দুধ চা',10,8],fruit:['এক কেজি আম',120,30],veg:['আধা কেজি শসা',40,15],shop:['এক প্যাকেট বিস্কুট',30,12],browse:['একটা ঝুড়ি পেয়ারা',90,25],cobbler:['জুতা সেলাই',40,0],basket:['এক ডজন কলা',80,20]};
const say=(rng,l)=>l[Math.floor(rng()*l.length)];
const HELLO=[['ওয়ালাইকুম আসসালাম! কী খবর ভাই?','ওয়ালাইকুম আসসালাম! আসেন, আসেন।'],['ওয়ালাইকুম আসসালাম। একটু তাড়া আছে, বলেন।'],['ওয়ালাইকুম। কী চাই?'],['ওয়ালাইকুম আসসালাম! এত ভদ্র মানুষ ঢাকায় এখনো আছে?'],['ও… ওয়ালাইকুম আসসালাম।']];
const START=[['জি ভাই, বলেন?','কিছু বলবেন?'],['জলদি বলেন ভাই, বাস ধরতে হবে।'],['কী ব্যাপার? কী চান?'],['আরে, আমার সাথে কথা? আজকে কপাল ভালো!'],['জি… আমাকে বলছেন?']];
const CHAT=[['এই তো ভাই, চলছে। জ্যাম না থাকলে ঢাকা সবচেয়ে ভালো শহর।','বিকালে হাতিরঝিলে যাইয়েন, বাতাসটা দারুণ।','ছেলেটার পরীক্ষা শেষ, এখন একটু শান্তি।'],['সময় নাই ভাই, অফিসে লেট হলে বেতন কাটে!'],['গল্প করার সময় নাই। কাজ থাকলে বলেন।','সারাদিন হর্ন শুনে মাথা গরম, এর মধ্যে গল্প?'],['জানেন, গতকাল জ্যামে বসে পুরা একটা নাটক দেখে ফেলছি!','আমার রিকশাওয়ালা বলে, আপনার চেয়ে আমার রিকশার বয়স কম!'],['এই… একটু বাজারে যাচ্ছিলাম।']];
const RUDE=[['ভাই, এভাবে কথা বলেন কেন? আমি তো কিছু বলি নাই।'],['ফালতু কথা বলার টাইম নাই, সরেন!'],['কী বললি? আবার বল দেখি!','মুখ সামলে কথা বল!'],['বাহ, গালিটাও ঠিকমতো দিতে পারেন না!'],['আ… আমি কিন্তু লোক ডাকব!']];
const SORRY=[['আচ্ছা ঠিক আছে ভাই, মানুষ মাত্রই ভুল করে।'],['হইছে হইছে, যান এখন।'],['হুম। আর যেন এমন না হয়।'],['মাফ করলাম, তবে এক কাপ চা পাওনা রইল!'],['জি… ঠিক আছে।']];
const NOWAY=['নিজে খুঁজে নেন!','আমি কি গুগল ম্যাপ নাকি?'],GIFT=['আরে, লাগবে না… আচ্ছা দেন, দোয়া করি ভাই!','আল্লাহ আপনার ভালো করুক!','সত্যি দিচ্ছেন? অনেক ধন্যবাদ!'];
const CHILD=[['আসসালামু আলাইকুম ভাইয়া! আপনার গাড়িটা কি অনেক জোরে চলে?','ভাইয়া, খেলবেন আমাদের সাথে?'],['আম্মু অপেক্ষা করছে, যাই!','বড় হয়ে আমি পাইলট হব!']];
/** What to call someone. */
export function address(p){return p.child?'বাবু':p.look===1?(p.seed%3===0?'খালা':'আপা'):p.look===3?'চাচা':p.seed%4===0?'মামা':'ভাই';}
export class Talk{
 /** p: {seed, look, child, goods, scene, known}. known is the mood they were left in last time, if you have met. */
 constructor(p,rng=Math.random){
  this.p=p;this.rng=rng;this.temper=p.child?0:p.goods?[0,2,3,0][p.seed%4]:p.seed%5;this.mood=p.known??(this.temper===0?1:this.temper===2?-.5:0);this.asked=new Set();this.offer=null;this.over=null;this.call=address(p);
  this.goods=p.goods?GOODS[p.goods]:null;
  this.line=p.child?say(rng,CHILD[0]):p.known>=2?say(rng,['আরে ভাই, আবার দেখা! কেমন আছেন?','এই যে আমার বন্ধু! আসেন আসেন।']):p.known<=-2?say(rng,['আবার আপনি? যান এখান থেকে!','আপনার সাথে আমার কোনো কথা নাই।']):this.goods?say(rng,['আসেন ভাই, কী লাগবে?','দেখেন দেখেন, একদম টাটকা!']):say(rng,START[this.temper]);
 }
 get face(){return this.mood>=2?'😊':this.mood>=.5?'🙂':this.mood>-1?'😐':this.mood>-2.5?'😠':'😡';}
 /** What can be said now: [{id, text}]. */
 options(){
  if(this.over)return [];const o=[],{goods,offer,asked,p}=this;
  if(offer){const q=offer.price;return [{id:'take',text:'ঠিক আছে, দেন ('+cash(q)+')'},...[.8,.6,.4].map((k,i)=>({k,i,v:Math.max(1,Math.round(offer.ask*k/5)*5||Math.round(offer.ask*k))})).filter((b,i,l)=>b.v<q&&!offer.tried.includes(b.i)&&l.findIndex(c=>c.v===b.v)===i).map(b=>({id:'bid'+b.i,text:cash(b.v)+' দেব',bid:b.v})),{id:'walk',text:'থাক, লাগবে না'}];}
  if(!asked.has('salam'))o.push({id:'salam',text:'আসসালামু আলাইকুম'});
  if(p.child){o.push({id:'chat',text:'কী খবর '+this.call+'?'},{id:'bye',text:'ভালো থেকো'});return o;}
  if(this.mood<=-1&&this.angered)o.push({id:'sorry',text:'মাফ করবেন, ভুল হয়ে গেছে'});
  if(goods)o.push({id:'price',text:goods[0]+' কত?'});
  if(!asked.has('way'))o.push({id:'way',text:this.call+', একটা রাস্তা বলবেন?'});
  if(o.length<4&&(!asked.has('chat')||this.mood>=2&&!asked.has('hint')))o.push({id:'chat',text:'দিনকাল কেমন যায়?'});
  if(!goods&&!asked.has('gift')&&o.length<4)o.push({id:'gift',text:'চা খাইয়েন (৳২০)'});
  o.push({id:'rude',text:this.angered?'আরেকটা ঝাড়ি দাও':'ঝগড়া লাগাও'},{id:'bye',text:'আচ্ছা, আসি'});return o;
 }
 answer(line,...effects){this.line=line;return {line,effects};}
 /** Say something. ctx: {money, places:[{name,x,z}]}. Returns {line, effects}. */
 choose(id,{money=0,places=[]}={}){
  if(this.over)return this.answer(this.line);const {rng,temper,goods}=this,t=temper;
  if(id.startsWith('bid')){
   const b=this.options().find(o=>o.id===id),f=this.offer;if(!b)return this.answer(this.line);f.tried.push(Number(id.slice(3)));const fair=f.fair,give=b.bid/fair,soft=this.mood*.06+(t===0?.05:t===2?-.05:0);
   if(money<b.bid)return this.answer('পকেটে তো টাকা নাই ভাই!');
   if(give+soft>=1||give+soft>.84&&rng()<.55){this.mood+=.3;return this.sell(b.bid);}
   if(give<.62){this.mood-=t===2?1.3:.8;f.rounds++;if(this.mood<=-2||f.rounds>=3){this.offer=null;this.angered=true;return this.answer(say(rng,['এই দামে নিজে বানায়া নেন! যান তো ভাই।','কিনার মুরোদ নাই, দাম জিগান কেন?']),{type:'angry'});}return this.answer(say(rng,['এই দামে তো আমি কিনতেও পারি না!','ভাই, ঠাট্টা করেন নাকি?']));}
   f.rounds++;f.price=Math.max(Math.ceil(fair*(1-soft)),Math.round((f.price+b.bid)/2));return this.answer(say(rng,['আপনিও না… আচ্ছা, '+cash(f.price)+' দেন।','লাভ থাকে না ভাই। শেষ কথা '+cash(f.price)+'।']));
  }
  switch(id){
   case 'salam':this.asked.add(id);this.mood+=t===2?.8:1.1;return this.answer(this.p.child?'ওয়ালাইকুম আসসালাম!':say(rng,HELLO[t]),{type:'nod'});
   case 'chat':{
    if(this.p.child){this.mood++;this.over='wave';return this.answer(say(rng,CHILD[1]),{type:'leave',how:'wave'});}
    if(this.mood>=2&&!this.asked.has('hint')){this.asked.add('hint').add('chat');return this.answer('আপনি ভালো মানুষ, একটা কথা বলি… কাছেই একটা দামি জিনিস পড়ে থাকতে দেখছি। ম্যাপে দাগ দিয়া দিলাম।',{type:'hint'});}
    this.asked.add(id);if(this.mood<=-1)return this.answer(say(rng,['আপনার সাথে গল্প নাই।','সরেন তো!']));this.mood+=t===0||t===3?1:t===1?-.4:.3;return this.answer(this.p.gossip&&rng()<.5?this.p.gossip:say(rng,CHAT[t]),{type:'nod'});}
   case 'way':{
    if(this.mood<=-1)return this.answer(say(rng,NOWAY));if(!places.length)return this.answer('কোথায় যাবেন সেইটাই তো বললেন না!');this.asked.add(id);
    // Someone rude who never got a greeting may enjoy sending you the wrong way.
    const wrong=t===2&&!this.asked.has('salam')&&places.length>1&&rng()<.6,q=places[wrong?places.length-1:0];this.mood+=.2;return this.answer((t===1?'সোজা যান, ':'আচ্ছা, শোনেন… ')+q.name+' এই দিকে। ম্যাপে দেখেন।',{type:'way',place:q,wrong});}
   case 'price':{const fair=goods[1],ask=Math.round(fair*(1.35+(t===2?.2:0)+rng()*.3-Math.max(0,this.mood)*.05)/5)*5;this.offer={fair,ask,price:ask,rounds:0,tried:[]};return this.answer(goods[0]+' '+cash(ask)+'। '+say(rng,['একদম আসল জিনিস!','আপনার জন্য কম রাখছি।','সবাই এই দামেই নেয়।']));}
   case 'take':if(money<this.offer.price)return this.answer('টাকা কম আছে তো ভাই! আগে টাকা নিয়া আসেন।');return this.sell(this.offer.price);
   case 'walk':{const f=this.offer;if(f.rounds<2&&!f.called&&f.price>f.fair*1.12&&this.mood>-1&&rng()<.75){f.called=true;f.price=Math.max(f.fair,Math.round(f.price*.84));return this.answer('আরে ভাই, যান কই! আচ্ছা '+cash(f.price)+' দেন, নিয়া যান।');}this.offer=null;return this.answer(say(rng,['আচ্ছা, পরে আইসেন।','ঠিক আছে ভাই।']));}
   case 'gift':if(money<20)return this.answer('আপনার পকেটও তো খালি ভাই, থাক!');this.asked.add(id);this.mood+=1.7;return this.answer(say(rng,GIFT),{type:'pay',amount:20},{type:'nod'});
   case 'sorry':this.mood+=t===2?1.3:2;if(this.mood>-1)this.angered=false;return this.answer(say(rng,SORRY[t]),{type:'nod'});
   case 'rude':{
    this.mood-=t===2?2.2:t===3?1:1.5;const again=this.angered;this.angered=true;
    if(this.mood<=-2.5||again){
     if(t===2||t===3&&this.mood<-3||goods&&this.mood<-3){this.over='fight';return this.answer(say(rng,['আয়! আজকে তোরে দেখাচ্ছি!','ধর ওরে! অনেক হইছে!']),{type:'angry'},{type:'gather'},{type:'leave',how:'fight'});}
     if(t===4||t===0){this.over='flee';return this.answer(say(rng,['বাঁচাও! এই লোকটা পাগল!','আমি গেলাম ভাই, মাফ চাই!']),{type:'leave',how:'flee'});}
     this.over='huff';return this.answer(say(rng,['যত্তসব! আপনার সাথে কথা বলাই ভুল।','ধুর! মুডটাই নষ্ট।']),{type:'leave',how:'huff'});}
    return this.answer(say(rng,RUDE[t]),{type:'angry'},...(rng()<.6?[{type:'gather'}]:[]));}
   default:this.over=this.mood>=1?'wave':this.mood<=-1?'huff':'bye';return this.answer(this.mood>=1?say(rng,['আচ্ছা ভাই, ভালো থাইকেন! আবার দেখা হবে।','খোদা হাফেজ, সাবধানে চালাইয়েন!']):this.mood<=-1?'যান, যান!':'আচ্ছা।',{type:'leave',how:this.over});
  }
 }
 sell(price){const [name,,health]=this.goods,good=price<=this.offer.fair;this.offer=null;this.mood+=.5;return this.answer(say(this.rng,good?['ভালো দরদাম পারেন ভাই! নেন, '+name+'।','আপনার সাথে পারা গেল না! নেন।']:['নেন ভাই, '+name+'। আবার আইসেন।','ধন্যবাদ! একদম ভালোটা দিছি।']),{type:'pay',amount:price},{type:'goods',name,health,good});}
}
