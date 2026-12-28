// The city railway: a line through one column of blocks, with gates at every street. Pure rules: no DOM or Three.js.
import {ISH} from './map.js?v=dhaka-10';
import {ROAD_CENTERS,WORLD_MIN,WORLD_MAX,midOf,roadIndex} from './city-layout.js?v=dhaka-10';
/** The other map's rules, loaded only when it is being played. */
const I=ISH?await import('./ishwardi.js?v=dhaka-10'):null;
export const RAIL_BLOCK=18,RAIL_X=midOf(RAIL_BLOCK),STATION_BLOCK=22,STATION_Z=midOf(STATION_BLOCK),TRAIN_HALF=31;
const SPEED=19,END=150,STOP=11,FROM=WORLD_MIN-END,TO=WORLD_MAX+END,ARRIVE=(STATION_Z-FROM)/SPEED,RUN=ARRIVE+STOP+(TO-STATION_Z)/SPEED;
export const RAIL_CYCLE=RUN+14;
/** Two trains, half a timetable apart, always heading north and calling at the station. */
export function railAt(time,n=0){if(I)return I.railAt(time,n);const t=(((time+n*RAIL_CYCLE/2)%RAIL_CYCLE)+RAIL_CYCLE)%RAIL_CYCLE;const brake=60/SPEED;
 if(t>RUN)return {z:TO+500,speed:0,visible:false};
 if(t<ARRIVE-brake)return {z:FROM+t*SPEED*(STATION_Z-30-FROM)/((ARRIVE-brake)*SPEED),speed:SPEED,visible:true};
 if(t<ARRIVE){const u=(t-ARRIVE+brake)/brake;return {z:STATION_Z-30+30*u*(2-u),speed:SPEED*(1-u),visible:true};}
 if(t<ARRIVE+STOP)return {z:STATION_Z,speed:0,visible:true};
 const s=t-ARRIVE-STOP,ramp=2.4;return {z:STATION_Z+(s<ramp?SPEED*s*s/ramp/2:SPEED*(s-ramp/2)),speed:SPEED*Math.min(1,s/ramp),visible:true};}
/** Are the gates down where the line crosses this street? */
export function gateClosed(road,time){const z=ROAD_CENTERS[road];if(z===undefined)return false;for(const n of [0,1]){const t=railAt(time,n);if(!t.visible)continue;const ahead=z-t.z;if(ahead>-TRAIN_HALF-8&&ahead<TRAIN_HALF+(t.speed>3||ahead<TRAIN_HALF?95:0))return true;}return false;}
/** The arms of a closed gate: each covers only the lanes that approach it, so weaving through stays possible. */
export function gateArms(road){const z=ROAD_CENTERS[road];return [{x:RAIL_X-7,z:z-5.4,hx:.12,hz:4.8,kind:'gate'},{x:RAIL_X+7,z:z+5.4,hx:.12,hz:4.8,kind:'gate'}];}
export const crossingNear=(x,z,reach=130)=>{const out=[];if(Math.abs(x-RAIL_X)>reach)return out;const k=roadIndex(z);for(let q=k-2;q<=k+2;q++)if(ROAD_CENTERS[q]!==undefined&&Math.abs(ROAD_CENTERS[q]-z)<reach)out.push(q);return out;};
/** Must a follower of an east–west lane wait for the train? half is half its length. */
export function mustWait(plan,half,time){if(plan.axis!=='x')return false;const gap=(RAIL_X-plan.along)*plan.sign-7-half;return gap>-.5&&gap<3&&gateClosed(plan.road,time);}
/** Distance the train sweeps, for hitting whatever stands on the line. */
export const trainHits=(p,time,wide=1)=>I?I.trainHits(p,time,wide):[0,1].map(n=>railAt(time,n)).find(t=>t.visible&&Math.abs(p.x-RAIL_X)<1.6+wide&&Math.abs(p.z-t.z)<TRAIN_HALF+1)||null;
