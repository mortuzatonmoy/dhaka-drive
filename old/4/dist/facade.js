// The small pieces that make a wall look like Dhaka: window grilles, balcony bars, washing on a line, and the arches,
// columns and balustrades of old houses. Every piece is one shape, about a metre across, stretched to fit.
import * as THREE from '../../../dist/vendor/three.module.js';
import {Rough,TOP,OWN} from './low.js?v=dhaka-14';
import {weather} from './surface.js?v=dhaka-14';
const flat=(k,x0,y0,x1,y1,z,c='#ffffff',role=TOP)=>k.quad([x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z],c,role);
/** Cloth hanging from its top edge, in soft folds. outline: rows of [y, half width]. */
function hang(k,rows,shade=()=>'#ffffff'){for(let r=1;r<rows.length;r++){const [y0,a]=rows[r-1],[y1,b]=rows[r];for(let n=0;n<4;n++){const u=n/2-1,v=(n+1)/2-1,z=(t,y)=>Math.sin(t*5.2+1)*.07*(-y+.25);k.quad([u*b,y1,z(u,y1)],[v*b,y1,z(v,y1)],[v*a,y0,z(v,y0)],[u*a,y0,z(u,y0)],shade(n,r),TOP);}}}
const SHAPES={
 // Upright bars with a diamond in the middle of every second gap.
 grille(k){for(let n=0;n<=8;n++)flat(k,-.5+n/8-.009,-.5,-.5+n/8+.009,.5,0);for(const y of [-.49,-.17,.17,.49])flat(k,-.5,y-.012,.5,y+.012,.004);for(let n=0;n<4;n++){const x=-.5+(n*2+1)/8;k.quad([x-.055,0,.006],[x,-.13,.006],[x+.055,0,.006],[x,.13,.006],'#ffffff',TOP);}},
 rail(k){for(let n=0;n<=12;n++)flat(k,-.5+n/12-.006,-.5,-.5+n/12+.006,.5,0);for(const y of [-.42,.24])flat(k,-.5,y-.02,.5,y+.02,.004);k.box(1,.09,.06,0,.5,0,'#ffffff',TOP);},
 sheet(k){hang(k,[[0,.5],[-.5,.49],[-1,.47]],(n,r)=>r===2&&n%2?'#e2ddd2':n%2?'#f2eee6':'#ffffff');flat(k,-.47,-.96,.47,-.86,.09,'#d9b13f',OWN);},
 shirt(k){hang(k,[[0,.2],[-.12,.36],[-.4,.34],[-1,.36]],n=>n%2?'#ece8df':'#ffffff');for(const s of [-1,1])k.quad([s*.3,-.06,.01],[s*.56,-.4,.02],[s*.42,-.5,.02],[s*.3,-.3,.01],'#dcd7cc',TOP);},
 trousers(k){hang(k,[[0,.26],[-.35,.27]]);for(const s of [-1,1])k.quad([s*.15-.12,-1,.03],[s*.15+.12,-1,.03],[s*.14+.13,-.33,.02],[s*.14-.13,-.33,.02],'#eceae4',TOP);},
 // A round arch with a fan of coloured glass; it stands on the top edge of a window.
 arch(k){const S=8,p=(a,r,z)=>[Math.cos(a)*r,Math.sin(a)*r,z],glass=['#b8443a','#d9a02e','#2f8a5c','#2f6f92'];for(let n=0;n<S;n++){const a=n/S*Math.PI,b=(n+1)/S*Math.PI;k.quad(p(a,.76,.5),p(a,1,.5),p(b,1,.5),p(b,.76,.5),'#ffffff',TOP);k.quad(p(a,1,.5),p(a,1,-.5),p(b,1,-.5),p(b,1,.5),'#d8d2c4',TOP);k.quad([0,0,.02],p(a,.76,.02),p(b,.76,.02),[0,0,.02],glass[n%4],OWN);k.quad(p(b,.76,.5),p(b,.76,0),p(a,.76,0),p(a,.76,.5),'#b9b2a2',TOP);}k.box(.2,.32,1.1,0,1,0,'#ffffff',TOP,{tx:1.3});for(const s of [-1,1])k.box(.3,.12,1.1,s*.9,0,0,'#ffffff',TOP);},
 column(k){k.rod([0,.06,0],[0,.9,0],.36,'#ffffff',TOP,8,.3);k.box(1,.05,1,0,.025,0,'#e6e0d2',TOP);k.box(.82,.04,.82,0,.07,0,'#ffffff',TOP);k.box(.74,.05,.74,0,.9,0,'#e6e0d2',TOP);k.box(1,.06,1,0,.97,0,'#ffffff',TOP);},
 balusters(k){for(let n=0;n<7;n++){const x=-.5+(n+.5)/7;k.rod([x,-.42,0],[x,-.12,0],.022,'#ffffff',TOP,5,.05);k.rod([x,-.12,0],[x,.4,0],.05,'#ffffff',TOP,5,.02);}k.box(1,.13,.2,0,.46,0,'#ffffff',TOP);k.box(1,.1,.18,0,-.45,0,'#ece6d8',TOP);for(const s of [-1,1])k.box(.05,1.06,.22,s*.49,.02,0,'#ffffff',TOP);},
 dentils(k){k.box(1,.3,1,0,.35,0,'#ffffff',TOP);for(let n=0;n<18;n++)k.box(.03,.42,.7,-.5+(n+.5)/18,0,.05,'#efe9db',TOP);k.box(1,.18,.6,0,-.36,0,'#ddd6c6',TOP);},
 // A curved crest for the top of a front, with a medallion.
 crest(k){const S=10,y=t=>.18+.82*Math.sin(Math.PI*t)**1.6;for(let n=0;n<S;n++){const a=n/S,b=(n+1)/S,x=a-.5,u=b-.5;k.quad([x,0,.5],[u,0,.5],[u,y(b),.5],[x,y(a),.5],'#ffffff',TOP);k.quad([u,0,-.5],[x,0,-.5],[x,y(a),-.5],[u,y(b),-.5],'#ddd6c6',TOP);k.quad([x,y(a),.8],[u,y(b),.8],[u,y(b),-.6],[x,y(a),-.6],'#e9e2d2',TOP);k.quad([x,y(a)-.1,.8],[u,y(b)-.1,.8],[u,y(b),.8],[x,y(a),.8],'#fff8ea',TOP);}for(let n=0;n<8;n++){const a=n*Math.PI/4,b=a+Math.PI/4,R=.1;k.quad([0,.5,.62],[Math.cos(a)*R,.5+Math.sin(a)*R*2.4,.62],[Math.cos(b)*R,.5+Math.sin(b)*R*2.4,.62],[0,.5,.62],n%2?'#c9402f':'#e8d7a0',OWN);}for(const s of [-1,0,1])k.ball(s*.49,s?.42:1.14,0,.028,s?.2:.16,.5,'#ffffff',TOP);},
 pot(k){k.rod([0,0,0],[0,.4,0],.2,'#a8593a',OWN,6,.28);for(let n=0;n<7;n++){const a=n*2.4,ca=Math.cos(a),sa=Math.sin(a),h=.75+(n%3)*.16;k.quad([0,.38,0],[ca*.3-sa*.09,h-.12,sa*.3+ca*.09],[ca*.46,h-.05-(n%2)*.12,sa*.46],[ca*.3+sa*.09,h-.12,sa*.3-ca*.09],n%2?'#ffffff':'#d8e2c8',TOP);k.quad([0,.38,0],[ca*.3+sa*.09,h-.12,sa*.3-ca*.09],[ca*.46,h-.05-(n%2)*.12,sa*.46],[ca*.3-sa*.09,h-.12,sa*.3+ca*.09],'#c2d0ae',TOP);}},
};
export const PIECES=Object.keys(SHAPES);
export const CLOTHS=['sheet','shirt','trousers','shirt'];
const made=new Map();
export function pieceShape(kind){if(!made.has(kind)){const k=new Rough();SHAPES[kind](k);made.set(kind,k.done());}return made.get(kind);}
const material=cloth=>{const m=new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.88,vertexColors:true,side:THREE.DoubleSide});
 m.onBeforeCompile=s=>{s.uniforms.uTime=weather.uTime;s.uniforms.uWind=weather.uWind;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float role;uniform float uTime,uWind;').replace('#include <color_vertex>',`#include <color_vertex>
#ifdef USE_INSTANCING_COLOR
vColor=role<.5?color:color*instanceColor;
#endif`).replace('#include <begin_vertex>','#include <begin_vertex>'+(cloth?`
#ifdef USE_INSTANCING
transformed.z-=position.y*uWind*(.1+.13*sin(uTime*2.1+instanceMatrix[3].x*1.7+instanceMatrix[3].z*1.3+position.x*2.));
#endif`:''));};m.customProgramCacheKey=()=>'piece-'+cloth;return m;};
export const solidPiece=material(false),clothPiece=material(true);
export const pieceMaterial=kind=>CLOTHS.includes(kind)?clothPiece:solidPiece;
export const WASH=['#d0568f','#f2b632','#3678c2','#efe8d4','#2f9d72','#c9564a','#7a5fa0','#e9e4d8','#5b88a8'];
/** Washing on a line from one end to the other. put(kind,w,h,d,x,y,z,colour) draws in the wall's own directions. */
export function washing(put,x0,x1,y,z,seed,most=6){const n=Math.min(most,Math.floor((x1-x0)/.62));for(let q=0;q<n;q++){const h=Math.abs(Math.sin(seed*7.7+q*12.9)*4371.3)%1;if(h<.2)continue;const kind=CLOTHS[Math.floor(h*97)%4],tall=kind==='sheet'?.95+h*.4:.66+h*.18;put(kind,kind==='sheet'?.62+h*.3:.62,tall,1,x0+(q+.5)*(x1-x0)/n,y,z,WASH[Math.floor(h*613)%9]);}}
/** Upper floors of an ordinary house: caged windows, long balconies, clothes out to dry. */
export function balconies({b,put,width,depth,floors,seed}){
 const h=k=>Math.abs(Math.sin(seed*3.31+k*17.7)*9931.7)%1,style=Math.floor(h(1)*3),iron=['#3f5f5a','#7a4a35','#4b5a6b','#2f3a3c','#8a8f8a'][Math.floor(h(2)*5)],f0=depth/2;
 for(let f=1;f<floors;f++){const yy=f*3.1+1.6,floor=yy-.86;
  if(style===0){// One long balcony, open above the rail or caged up to the ceiling.
   const w=width-.7;b(w,.14,1.05,0,floor-.02,f0+.52,'#d2c7ae');const caged=h(3+f)<.4,tall=caged?2.1:.95;for(let q=0;q<3;q++)put(caged?'grille':'rail',w/3,tall,1,(q-1)*w/3,floor+.06+tall/2,f0+1,iron);for(const s of [-1,1])put(caged?'grille':'rail',.95,tall,1,s*w/2,floor+.06+tall/2,f0+.52,iron,Math.PI/2);
   if(h(9+f)<.62){b(w,.02,.02,0,floor+1.95,f0+.8,'#2b3033');washing(put,-w/2+.2,h(12+f)<.5?w/2-.2:0,floor+1.94,f0+.8,seed+f*5);}
   for(let q=0;q<3;q++)if(h(20+f*4+q)<.4)put('pot',.7,.75,.7,-w/2+.5+q*1.1+h(q)*2,floor+.05,f0+.75,q%2?'#6ba04c':'#4f8a3f');
  }else for(const [n,lx]of [[0,-2.5],[1,0],[2,2.5]]){
   const wide=style===2&&n===1;b(wide?2.2:1.55,.12,wide?1:.7,lx,floor,f0+(wide?.5:.3),'#d2c7ae');b(1.5,.08,.55,lx,yy+.86,f0+.26,'#c4b99f');
   if(wide){put('rail',2.2,.95,1,lx,floor+.53,f0+.98,iron);for(const s of [-1,1])put('rail',.95,.95,1,lx+s*1.1,floor+.53,f0+.5,iron,Math.PI/2);if(h(30+f)<.6)washing(put,lx-1,lx+1,floor+1.2,f0+1.03,seed+f*3,3);}
   else{put('grille',1.45,1.6,1,lx,yy,f0+.6,iron);for(const s of [-1,1])put('grille',.5,1.6,1,lx+s*.72,yy,f0+.35,iron,Math.PI/2);if(h(40+f*3+n)<.3)washing(put,lx-.65,lx+.65,yy+.25,f0+.68,seed+f+n,2);else if(h(50+f*3+n)<.3)put('pot',.6,.6,.6,lx-.35,floor+.05,f0+.36,'#5f9a45');}
  }}
}
