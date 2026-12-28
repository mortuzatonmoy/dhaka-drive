// The first screen: which town to play. The choice is made before the game loads, so only that town's data is fetched.
const $=id=>document.getElementById(id),query=new URLSearchParams(location.search),TOWNS=['dhaka','ishwardi'],LAST='dhaka-drive-last-map';
const recall=()=>{try{return localStorage.getItem(LAST);}catch{return null;}},keep=map=>{try{localStorage.setItem(LAST,map);}catch{/* storage can be unavailable */}};
async function play(map){
 globalThis.GAME_MAP=map;keep(map);$('choose').classList.add('hidden');$('loading').classList.remove('hidden');
 if(map==='ishwardi'){document.title='ঢাকা ড্রাইভ — ঈশ্বরদী';$('town-name').textContent='ঈশ্বরদী';$('loading-title').textContent='ঈশ্বরদী তৈরি হচ্ছে…';document.body.classList.add('ishwardi');}
 // Let the message appear before the heavy work starts.
 await new Promise(done=>setTimeout(done,40));
 try{await import('./game.js?v=dhaka-10');}catch(error){console.error(error);const e=$('error');if(!e.textContent){e.textContent='গেম লোড হয়নি। ইন্টারনেট দেখে আবার চেষ্টা করো।';const b=document.createElement('button');b.textContent='আবার চেষ্টা করো';b.onclick=()=>location.reload();e.append(b);}e.classList.remove('hidden');}
}
$('town-change').onclick=()=>location.assign(location.pathname);
// A link can name the town; a friend's challenge is always in Dhaka.
const asked=query.get('map'),direct=TOWNS.includes(asked)?asked:query.has('debug')||location.hash.startsWith('#vs=')?'dhaka':null;
if(direct)play(direct);
else{$('loading').classList.add('hidden');$('choose').classList.remove('hidden');for(const map of TOWNS)$('town-'+map).onclick=()=>play(map);$('town-'+(TOWNS.includes(recall())?recall():'dhaka')).focus({preventScroll:true});}
