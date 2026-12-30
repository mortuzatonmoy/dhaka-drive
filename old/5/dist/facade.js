// The small pieces that make a wall look like Dhaka: window grilles, balcony bars, washing on a line, and the arches,
// columns and balustrades of old houses. Every piece is one shape, about a metre across, stretched to fit.
import * as THREE from '../../../dist/vendor/three.module.js';
import {Rough,TOP,OWN} from './low.js?v=dhaka-22';
import {weather} from './surface.js?v=dhaka-22';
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
 // On the ground: covers, slabs, stains, rubble and what falls from trees.
 manhole(k){const ring=(r0,r1,y,c,n=14)=>{for(let q=0;q<n;q++){const a=q/n*6.2832,b=(q+1)/n*6.2832;k.quad([Math.cos(b)*r0,y,Math.sin(b)*r0],[Math.cos(a)*r0,y,Math.sin(a)*r0],[Math.cos(a)*r1,y,Math.sin(a)*r1],[Math.cos(b)*r1,y,Math.sin(b)*r1],c,TOP);}};ring(.36,.46,.004,'#5a5f5b');ring(0,.36,.006,'#ffffff');ring(.2,.24,.009,'#6d726e');for(let q=-2;q<=2;q++)for(const s of [-1,1])k.quad([q*.1-.02,.01,s*.06],[q*.1+.02,.01,s*.06],[q*.1+.02,.01,s*.15],[q*.1-.02,.01,s*.15],'#6d726e',TOP);},
 slab(k){for(let q=0;q<2;q++){const z=-.75+q*1.5;k.box(.62,.03,1.44,0,.012,z,'#ffffff',TOP);for(const s of [-1,1])k.box(.16,.032,.05,0,.014,z+s*.42,'#3a3d3a');}for(const s of [-1,1])k.box(.05,.012,3,s*.35,.004,0,'#4a4d48');},
 hole(k){k.box(.62,.03,1.4,0,.012,-.78,'#a9a698');k.box(.6,.01,1.3,0,.006,.72,'#14191a');k.box(.5,.012,.5,.1,.012,.4,'#3f5a4a');for(let q=0;q<4;q++)k.box(.18,.07,.14,-.25+q*.16,.03,1.25+(q%2)*.12,'#a39c8a',OWN,{ry:q});},
 blot(k){const n=20,e=q=>{const a=(q%n)/n*6.2832,l=.42+.05*Math.sin(a*2+.7)+.035*Math.sin(a*3+2)+.02*Math.cos(a*5);return [Math.cos(a)*l,0,Math.sin(a)*l];};for(let q=0;q<n;q++)k.quad([0,.002,0],e((q+1)%n),e(q),[0,.002,0],'#ffffff',TOP);},
 rubble(k){for(let q=0;q<8;q++){const a=q*2.4,l=.1+q*.055;k.box(.16-(q%3)*.03,.09,.11,Math.cos(a)*l,.04+(q<2?.07:0),Math.sin(a)*l,q%3?'#ffffff':'#cfc8b8',TOP,{ry:a*1.7,rz:(q%3-1)*.3});}},
 litter(k){for(let q=0;q<16;q++){const a=q*2.399,l=.12*Math.sqrt(q)*1.05,x=Math.cos(a)*l,z=Math.sin(a)*l,t=a*1.9,c=Math.cos(t),s=Math.sin(t),y=.006+(q%4)*.006;k.quad([x-c*.07,y,z-s*.07],[x-s*.025,y+.014,z+c*.025],[x+c*.07,y,z+s*.07],[x+s*.025,y,z-c*.025],['#a8763a','#8a5a30','#b98f45','#7d6a35'][q%4],OWN);}},
 petals(k){for(let q=0;q<34;q++){const a=q*2.399,l=.088*Math.sqrt(q)*1.05,x=Math.cos(a)*l,z=Math.sin(a)*l,t=a*2.3,c=Math.cos(t)*.034,s=Math.sin(t)*.034;k.quad([x-c,.008,z-s],[x-s,.011,z+c],[x+c,.008,z+s],[x+s,.01,z-c],['#e2431f','#f0602a','#c9301c'][q%3],OWN);}},
 // On walls: a window with frame, bars of glass and a sun shade; a pasted bill; ribbed tin.
 window(k){const g=['#3f5a63','#34505a'];for(const s of [-1,1])flat(k,s<0?-.42:.03,-.4,s<0?-.03:.42,.4,.02,g[s>0?1:0],OWN);k.quad([-.36,.36,.026],[-.3,.36,.026],[-.12,-.1,.026],[-.2,-.1,.026],'#8fb0b8',OWN);for(const [w,h,x,y]of [[1,.09,0,.45],[1,.09,0,-.45],[.09,1,-.46,0],[.09,1,.46,0],[.05,.9,0,0],[.9,.035,0,.12]])k.box(w,h,.07,x,y,.03,'#ffffff',TOP);k.box(1.2,.06,.42,0,.56,.2,'#e2ddcf',TOP);k.box(1.1,.05,.16,0,-.52,.08,'#e2ddcf',TOP);},
 bill(k){flat(k,-.5,-.5,.5,.5,.004,'#ffffff');flat(k,-.42,.2,.42,.42,.008,'#fff6dc',OWN);for(let n=0;n<8;n++){const a=n*.785,b=a+.785;k.quad([0,-.06,.008],[Math.cos(a)*.2,-.06+Math.sin(a)*.2,.008],[Math.cos(b)*.2,-.06+Math.sin(b)*.2,.008],[0,-.06,.008],n%2?'#6d4a36':'#7a5540',OWN);}flat(k,-.36,-.34,.36,-.29,.008,'#2b2b2b',OWN);flat(k,-.3,-.43,.3,-.39,.008,'#2b2b2b',OWN);flat(k,.36,-.5,.5,-.34,.009,'#cfc8b8',OWN);},
 tinsheet(k){const n=14,z=q=>q%2?.035:0;for(let q=0;q<n;q++)k.quad([-.5+q/n,-.5,z(q)],[-.5+(q+1)/n,-.5,z(q+1)],[-.5+(q+1)/n,.5,z(q+1)],[-.5+q/n,.5,z(q)],q%2?'#ffffff':'#c4ccd0',TOP);for(let q=0;q<4;q++)k.quad([-.45+q*.27,-.5,.04],[-.36+q*.27,-.5,.04],[-.38+q*.27,-.22-q%2*.14,.04],[-.43+q*.27,-.22-q%2*.14,.04],'#9a5f3c',OWN);},
 // Growing things.
 grass(k){for(let q=0;q<26;q++){const a=q*2.399,l=.105*Math.sqrt(q),x=Math.cos(a)*l,z=Math.sin(a)*l,h=.2+((q*7)%5)*.045,t=a*1.7,c=Math.cos(t)*.028,s=Math.sin(t)*.028,lx=Math.cos(a)*.09,lz=Math.sin(a)*.09,tone=['#ffffff','#d8e2c4','#eef2dc'][q%3];k.quad([x-c,0,z-s],[x+c,0,z+s],[x+lx,h,z+lz],[x+lx,h,z+lz],tone,TOP);}},
 wildflower(k){for(let q=0;q<14;q++){const a=q*2.399,l=.13*Math.sqrt(q),x=Math.cos(a)*l,z=Math.sin(a)*l,h=.2+((q*5)%4)*.05;k.quad([x-.012,0,z],[x+.012,0,z],[x+.01,h,z+.02],[x-.01,h,z+.02],'#6f9a4c',OWN);k.quad([x-.07,0,z+.02],[x+.07,.03,z-.03],[x+.12,.13,z],[x-.02,.1,z+.05],'#7fa656',OWN);for(let p=0;p<5;p++){const b=p*1.2566,d=.045;k.quad([x,h,z],[x+Math.cos(b+.5)*d,h+.012,z+Math.sin(b+.5)*d],[x+Math.cos(b)*d*1.4,h+.004,z+Math.sin(b)*d*1.4],[x+Math.cos(b-.5)*d,h+.012,z+Math.sin(b-.5)*d],'#ffffff',TOP);}k.box(.022,.02,.022,x,h+.012,z,'#d99a2b');}},
 bush(k){for(const [x,y,z,s]of [[0,.34,0,.42],[.3,.26,.1,.3],[-.28,.27,-.08,.32],[.04,.25,-.3,.28]]){const from=k.c.length/3;k.ball(x,y,z,s,s*.85,s,'#e6ecd8',TOP,1);for(let q=from;q<k.c.length/3;q++){const t=.6+.45*Math.max(0,Math.min(1,(k.p[q*3+1]-y)/s*.6+.5));for(let e=0;e<3;e++)k.c[q*3+e]*=t;}}for(let q=0;q<22;q++){const a=q*2.399,u=(q+.5)/22,rr=.46*Math.sqrt(1-u*u*.8),x=Math.cos(a)*rr,z=Math.sin(a)*rr,y=.2+u*.5,d=.05;if(q%2)k.quad([x-d,y,z],[x,y-d*.6,z+d],[x+d,y+d*.5,z],[x,y+d,z-d],'#ffffff',TOP);else k.box(.06,.06,.06,x,y,z,q%4?'#d0568f':'#f2c63d',OWN,{ry:a,rx:.6});}},
 reed(k){for(let q=0;q<15;q++){const a=q*2.399,l=.07*Math.sqrt(q),x=Math.cos(a)*l,z=Math.sin(a)*l,h=.7+((q*7)%5)*.13,lx=Math.cos(a)*.16,lz=Math.sin(a)*.16;k.quad([x-.02,-.2,z],[x+.02,-.2,z],[x+lx+.004,h,z+lz],[x+lx,h,z+lz],q%2?'#ffffff':'#d6dfbf',TOP);if(q%4===0)k.rod([x+lx,h-.05,z+lz],[x+lx,h+.16,z+lz],.022,'#7a4f2c',OWN,5);}},
 hyacinth(k){for(let q=0;q<11;q++){const a=q*2.399,l=.13*Math.sqrt(q),x=Math.cos(a)*l,z=Math.sin(a)*l,c=Math.cos(a)*.11,s=Math.sin(a)*.11;k.quad([x-s*.8,.07,z+c*.8],[x+c*1.2,.13,z+s*1.2],[x+s*.8,.07,z-c*.8],[x-c*.5,.02,z-s*.5],q%2?'#ffffff':'#d6e4c4',TOP);}for(const [x,z]of [[0,0],[.24,.12],[-.2,.2]])for(let q=0;q<7;q++){const a=q*2.1;k.box(.055,.05,.055,x+Math.cos(a)*.035,.15+q*.027,z+Math.sin(a)*.035,q%3?'#a987d8':'#c9b2ec',OWN,{ry:a});}},
 lily(k){for(const [x,z,s]of [[0,0,.3],[.42,.16,.24],[-.3,.36,.26],[.1,-.44,.22]])for(let q=0;q<9;q++){const a=.35+q/9*5.6,b=.35+(q+1)/9*5.6;k.quad([x,.012,z],[x+Math.cos(b)*s,.016,z+Math.sin(b)*s],[x+Math.cos(a)*s,.016,z+Math.sin(a)*s],[x,.012,z],q%2?'#4f8f4a':'#5a9a50',OWN);}for(const [x,z]of [[.05,.03],[-.27,.33]])for(let q=0;q<12;q++){const a=q/6*6.2832+(q>5?.5:0),d=q>5?.06:.12,h=q>5?.17:.1;k.quad([x,.03,z],[x+Math.cos(a-.35)*d*.7,h*.6,z+Math.sin(a-.35)*d*.7],[x+Math.cos(a)*d,h,z+Math.sin(a)*d],[x+Math.cos(a+.35)*d*.7,h*.6,z+Math.sin(a+.35)*d*.7],q>5?'#fff2dc':'#ffffff',TOP);}},
 pot(k){k.rod([0,0,0],[0,.4,0],.2,'#a8593a',OWN,6,.28);for(let n=0;n<7;n++){const a=n*2.4,ca=Math.cos(a),sa=Math.sin(a),h=.75+(n%3)*.16;k.quad([0,.38,0],[ca*.3-sa*.09,h-.12,sa*.3+ca*.09],[ca*.46,h-.05-(n%2)*.12,sa*.46],[ca*.3+sa*.09,h-.12,sa*.3-ca*.09],n%2?'#ffffff':'#d8e2c8',TOP);k.quad([0,.38,0],[ca*.3+sa*.09,h-.12,sa*.3-ca*.09],[ca*.46,h-.05-(n%2)*.12,sa*.46],[ca*.3-sa*.09,h-.12,sa*.3+ca*.09],'#c2d0ae',TOP);}},
};
export const PIECES=Object.keys(SHAPES);
/** Flat on the ground or too fine to throw a shadow. */
export const FLAT=new Set(['manhole','slab','hole','blot','litter','petals','bill','lily','grass','wildflower','hyacinth','reed']);
const GROWS=new Set(['grass','wildflower','reed']);
export const CLOTHS=['sheet','shirt','trousers','shirt'];
const made=new Map();
export function pieceShape(kind){if(!made.has(kind)){const k=new Rough();SHAPES[kind](k);made.set(kind,k.done());}return made.get(kind);}
const material=(cloth,grows=false)=>{const m=new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.88,vertexColors:true,side:THREE.DoubleSide});
 m.onBeforeCompile=s=>{s.uniforms.uTime=weather.uTime;s.uniforms.uWind=weather.uWind;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float role;uniform float uTime,uWind;').replace('#include <color_vertex>',`#include <color_vertex>
#ifdef USE_INSTANCING_COLOR
vColor=role<.5?color:color*instanceColor;
#endif`).replace('#include <begin_vertex>','#include <begin_vertex>'+(cloth?`
#ifdef USE_INSTANCING
transformed.z-=position.y*uWind*(.1+.13*sin(uTime*2.1+instanceMatrix[3].x*1.7+instanceMatrix[3].z*1.3+position.x*2.));
#endif`:grows?`
#ifdef USE_INSTANCING
transformed.x+=position.y*uWind*.22*sin(uTime*1.7+instanceMatrix[3].x*.6+instanceMatrix[3].z*.4);
#endif`:''));};m.customProgramCacheKey=()=>'piece-'+cloth+grows;return m;};
export const solidPiece=material(false),clothPiece=material(true),grassPiece=material(false,true);
export const pieceMaterial=kind=>CLOTHS.includes(kind)?clothPiece:GROWS.has(kind)?grassPiece:solidPiece;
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
