// Where one can stand in the stations: stairs, halls, platforms and footbridge, and the rails that keep people on them.
// Pure rules: no DOM or Three.js.
import {midOf} from './city-layout.js?v=dhaka-27';
import {METRO_X,DECK,hallAt} from './metro.js?v=dhaka-27';
export const TOP=DECK+.8,HALL=5.5;
const flight=(out,x,hx,z0,z1,y0,y1,n,kind)=>{for(let k=0;k<n;k++){const u=(k+.5)/n;out.push({x,z:z0+(z1-z0)*u,hx,hz:Math.abs(z1-z0)/n/2+.02,y:y0+(y1-y0)*(k+1)/n,kind});}};
/** What a metro station adds to its block to walk on and bump into. */
export function metroGround(block){
 const {z,half}=hallAt(block),surfaces=[],obstacles=[],rails=[],x0=METRO_X,cz=midOf(block),land=z-half+3.2,foot=land-8.2,wall=(x,at,hx,hz,from,to)=>rails.push({x:x0+x,z:at,hx,hz,from,to});
 for(const s of [-1,1]){
  // From the pavement up to the hall, then from the hall up to the platform.
  flight(surfaces,x0+s*12.75,.95,foot,land,.22,HALL,18,'step');obstacles.push({x:x0+s*12.75,z:(foot+land)/2+.7,hx:1.05,hz:(land-foot)/2-.7,kind:'stairs'});surfaces.push({x:x0+s*12.3,z:land+1.2,hx:1.5,hz:1.25,y:HALL});
  flight(surfaces,x0+s*5.5,.8,z-half+1.6,z-half+10.1,HALL,TOP,17,'flight');surfaces.push({x:x0+s*5.5,z:cz,hx:1.35,hz:20,y:TOP});
  wall(s*13.75,land+1.2,.08,1.3,HALL-.6,HALL+2);wall(s*12.6,land+2.5,1.1,.08,HALL-.6,HALL+2);wall(s*10.95,z+2.85,.08,half-2.85,HALL-.6,HALL+2);wall(s*10.95,z-half+1.6,.08,1.6,HALL-.6,HALL+2);wall(s*6.85,cz,.08,20,TOP-1,TOP+2.5);wall(s*4.15,cz-10.6,.06,9.2,TOP-1,TOP+2);wall(s*4.15,cz+10.6,.06,9.2,TOP-1,TOP+2);
  for(const e of [-1,1]){wall(s*5.5,cz+e*20,1.4,.08,TOP-1,TOP+2.5);wall(s*(5.5+e*.86),z-half+6,.05,4.1,HALL+.7,TOP-.4);}
  // The stairwell in the platform floor, open only at the head of the stairs.
 }
 surfaces.push({x:x0,z,hx:11,hz:half,y:HALL});for(const e of [-1,1])wall(0,z+e*(half-.05),11,.08,HALL-.6,HALL+2);wall(0,z+half-1.1,3.4,.5,HALL-.6,HALL+1.6);
 return {surfaces,obstacles,rails};
}
/** The railway station: platforms, the footbridge between them, and what stands on them. In the block's own middle. */
export const RAIL_TOP=1.12,BRIDGE_Y=6.4;
export function railGround(W,D){
 const surfaces=[],rails=[],solids=[],end=D/2-3;
 for(const s of [-1,1]){surfaces.push({x:s*5.6,z:0,hx:2.15,hz:end,y:RAIL_TOP});for(const e of [-1,1])for(let k=0;k<3;k++)surfaces.push({x:s*5.6,z:e*(end+.2+k*.4),hx:1.9,hz:.22,y:RAIL_TOP-.3*(k+1)+.05,kind:'step'});
  for(let k=0;k<3;k++)surfaces.push({x:s*(7.95+k*.36),z:0,hx:.2,hz:2.2,y:RAIL_TOP-.3*(k+1)+.05,kind:'step'});
  solids.push({x:s*5.6,z:0,hx:2.1,hz:end,kind:'stairs'});
  flight(surfaces,s*6.75,.62,-end+1,-end+10,RAIL_TOP,BRIDGE_Y,18,'flight');rails.push({x:s*6.07,z:-end+6.3,hx:.05,hz:3.65,from:RAIL_TOP-.5,to:BRIDGE_Y+1.5});surfaces.push({x:s*6.4,z:-end+11.2,hx:1.1,hz:1.25,y:BRIDGE_Y});rails.push({x:s*7.5,z:-end+11.2,hx:.06,hz:1.3,from:BRIDGE_Y-1,to:BRIDGE_Y+2},{x:s*5.6,z:-end+12.5,hx:1.9,hz:.06,from:BRIDGE_Y-1,to:BRIDGE_Y+2});}
 surfaces.push({x:0,z:-end+11.2,hx:6,hz:1.25,y:BRIDGE_Y});rails.push({x:0,z:-end+12.5,hx:6,hz:.06,from:BRIDGE_Y-1,to:BRIDGE_Y+2},{x:0,z:-end+9.9,hx:6.1,hz:.06,from:BRIDGE_Y-1,to:BRIDGE_Y+2});
 return {surfaces,rails,solids};
}
