// The elevated metro: where the line runs and where its trains are. Pure rules: no DOM or Three.js.
import {ROAD_CENTERS,ROAD_SPACING,GAPS,midOf,clamp,bn} from './city-layout.js?v=dhaka-28';
export const METRO_ROAD=22,METRO_X=ROAD_CENTERS[METRO_ROAD],DECK=9.8,FARE=40,DWELL=7,CRUISE=17;
const NAMES=['দক্ষিণ স্টেশন','ঘাট স্টেশন','মাঝশহর স্টেশন','বাজার স্টেশন','উত্তর স্টেশন'];
export const STATIONS=[-14,-6,0,8,15].map((n,k)=>({name:NAMES[k],block:n+20,x:METRO_X+7,z:midOf(n+20)}));
export const hasLine=(i,j)=>i===METRO_ROAD&&j>=STATIONS[0].block-1&&j<=STATIONS.at(-1).block+1;
export const isStation=(i,j)=>i===METRO_ROAD&&STATIONS.some(s=>s.block===j);
const ease=t=>t*t*(3-2*t),LEGS=(()=>{const order=[0,1,2,3,4,3,2,1],out=[];let t=0;order.forEach((k,n)=>{const a=STATIONS[k].z,b=STATIONS[order[(n+1)%order.length]].z,ride=Math.abs(b-a)/CRUISE;out.push({t,a,b,ride,dir:Math.sign(b-a)});t+=DWELL+ride;});return {out,cycle:t};})();
export const CYCLE=LEGS.cycle;
/** Position of train n (0 or 1). It changes track while waiting at each end of the line. */
export function trainAt(time,n=0){
 const t=(((time+n*CYCLE/2)%CYCLE)+CYCLE)%CYCLE,k=LEGS.out.findLastIndex(l=>t>=l.t),leg=LEGS.out[k],last=LEGS.out.at(k-1),wait=t-leg.t,u=clamp((wait-DWELL)/leg.ride,0,1);
 const swap=last.dir===leg.dir?1:ease(clamp(wait/DWELL,0,1)),side=last.dir+(leg.dir-last.dir)*swap;
 return {z:leg.a+(leg.b-leg.a)*ease(u),x:METRO_X+side*2,dir:leg.dir,moving:u>0&&u<1};
}
export const nearestStation=(x,z,radius=6)=>STATIONS.find(s=>Math.hypot(s.x-x,s.z-z)<radius)||null;
export const rideMinutes=(from,to)=>Math.max(3,Math.round(Math.abs(from.z-to.z)/ROAD_SPACING*.8));
export const rideText=(from,to)=>bn(rideMinutes(from,to))+' মিনিট';
/** The middle of a station's ticket hall, between two pairs of columns, and half its length. */
export function hallAt(block){const length=GAPS[block],bays=Math.max(1,Math.round((length-30)/20)),step=(length-30)/bays;return {z:midOf(block)+(bays%2?0:step/2),half:Math.min(7,step/2-1.05)};}
/** Deck, columns, rails and stations for one city block, in the city's own box format. */
export function metroParts(i,j){
 const boxes=[],glows=[],obstacles=[];if(!hasLine(i,j))return {boxes,glows,obstacles};
 const x0=ROAD_CENTERS[i],z0=ROAD_CENTERS[j],length=GAPS[j],cz=midOf(j),add=(w,h,d,x,y,z,c)=>boxes.push({w,h,d,x:x0+x,y,z,c,ry:0});
 add(8,.7,length,0,DECK-.45,cz,'#b9bbb2');add(3.4,.9,length,0,DECK-1.2,cz,'#a3a69d');
 for(const s of [-1,1]){add(.18,.8,length,s*3.95,DECK+.3,cz,'#cfd0c6');for(const r of [-.6,.6])add(.08,.1,length,s*2+r,DECK-.05,cz,'#6d7472');}
 // Columns stand at the kerbs, so all four lanes stay open.
 const bays=Math.max(1,Math.round((length-30)/20));for(let n=0;n<=bays;n++){const dz=15.5+(length-30)*n/bays;add(23.4,1,1.3,0,DECK-2.05,z0+dz,'#a3a69d');for(const s of [-1,1]){add(.9,DECK-2.5,.9,s*11.25,(DECK-2.5)/2,z0+dz,'#aeb0a7');obstacles.push({x:x0+s*11.25,z:z0+dz,hx:.45,hz:.45,kind:'pillar'});}}
 // The station itself is drawn by stations.js; here only the feet of its lifts.
 if(isStation(i,j)){const {z,half}=hallAt(j);for(const s of [-1,1])obstacles.push({x:x0+s*10.05+s*.55,z:z+half-1.6,hx:.35,hz:.85,kind:'pillar'});}
 return {boxes,glows,obstacles};
}
