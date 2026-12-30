// The seaside up close: sand with ripples, footprints and shells, a wet edge that shines, waves that run up it in lace, breakers,
// and what people bring along. Everything is worked out by the graphics card or built once.
import * as THREE from '../../../dist/vendor/three.module.js';
import {weather} from './surface.js?v=dhaka-22';
import {BUMP} from './pbr.js?v=dhaka-22';
import {assemble,flowing,PAINT} from './shapes.js?v=dhaka-22';
import {SHORE,SEA,BEACH,BANK,groundHeight} from './outlands.js?v=dhaka-22';
import {seededRandom} from './city-layout.js?v=dhaka-22';
import {pieceShape,grassPiece} from './facade.js?v=dhaka-22';
const LINE=SHORE-1,f1=v=>v.toFixed(1),NOISE=`float s21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float sn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(s21(i),s21(i+vec2(1,0)),f.x),mix(s21(i+vec2(0,1)),s21(i+vec2(1,1)),f.x),f.y);}
/** How far up the sand the water has run just here. */
float runUp(float x,float t){float a=sn(vec2(x*.045,2.)),k=.5+.5*sin(t*.62+a*9.);return ${f1(LINE)}+.4+5.2*pow(k,1.4)*(.65+.6*sn(vec2(x*.11,floor(t*.0987+a*1.43))))+.35*sin(x*.9+a*20.)*k;}`.replace(/\/\*\*.*\*\//,'');
/** Sand that knows how far the sea is. */
export function sandy(){
 const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95,side:THREE.DoubleSide});
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uTime:weather.uTime,uDetail:weather.uDetail,uBump:weather.uBump,uWet:weather.uWet});
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;').replace('#include <project_vertex>','#include <project_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uTime,uDetail,uBump,uWet;varying vec3 vW;'+NOISE+BUMP).replace('void main() {','void main() {\nfloat sh=0.,sr=.95;').replace('#include <color_fragment>',`#include <color_fragment>
{vec2 q=vW.xz;vec3 c=diffuseColor.rgb;float far=length(vViewPosition),near=clamp(1.25-far/38.,0.,1.),mid=clamp(1.2-far/110.,0.,1.),green=smoothstep(.0,.05,c.g-c.r),bare=1.-green;
 float big=sn(q*.07),patchy=sn(q*.42+3.),fine=uDetail>.5?sn(q*19.):.5;
 // The tide mark wanders; below it the sand is dark, firm and smooth.
 float tide=${f1(LINE)}+7.4+2.4*(sn(vec2(q.x*.06,5.))-.5)+.8*(patchy-.5),wet=max(smoothstep(tide,tide-3.6,q.y),uWet*.75)*bare,edge=runUp(q.x,uTime),film=smoothstep(edge+.05,edge-.55,q.y)*bare;
 c*=mix(.86+.2*big+.12*(patchy-.5)+.16*(fine-.5)*mid,.84+.3*patchy+.25*(fine-.5),green);
 if(uDetail>.5&&near>0.){
  float grit=sn(q*74.);c*=1.+(grit-.5)*.22*near*bare;c=mix(c,c*vec3(.55,.5,.46),step(.93,s21(floor(q*46.)))*.6*near*bare);
  vec2 w=q+1.7*vec2(sn(q*.33),sn(q*.33+9.));float ripple=.5+.5*sin(w.y*7.4+1.1*sin(w.x*.8)),calm=smoothstep(.4,.72,sn(q*.055+14.))*(1.-wet);sh=(ripple*ripple*.017*calm+sn(q*2.6)*.05+sn(q*8.)*.013+grit*.0035)*near;
  // Footprints, in pairs of a kind, thicker towards the water.
  for(int i=0;i<2;i++){vec2 g=q/.62+float(i)*vec2(7.3,3.1),id=floor(g),l=fract(g)-.5;float r=s21(id+float(i)*31.),a=(r-.5)*2.4+(float(i)-.5);if(r>.7){l-=.16*(vec2(s21(id+2.),s21(id+5.))-.5);l=mat2(cos(a),sin(a),-sin(a),cos(a))*l*.62;float ball=length((l-vec2(0.,.055))/vec2(.047,.06)),heel=length((l+vec2(0.,.07))/vec2(.034,.045)),d=1.-smoothstep(.62,1.05,min(ball,heel)),rim=smoothstep(1.5,1.1,min(ball,heel))-d;sh+=(-.024*d+.006*max(rim,0.))*near*bare*(1.-film)*smoothstep(-475.,-500.,q.y);c*=1.-.13*d*near*bare;}}
  // Shells and bits of weed along the tide mark.
  float mark=exp(-pow((q.y-tide+1.4)/1.5,2.));vec2 v=q*2.6,cell=floor(v),o=fract(v)-.5;float k=s21(cell+77.);o-=.5*(vec2(s21(cell+3.),s21(cell+8.))-.5);float shell=step(.93-.12*mark,k)*(1.-smoothstep(.055,.085,length(o*vec2(1.,1.5))));c=mix(c,mix(vec3(.86,.8,.72),vec3(.72,.47,.38),s21(cell+13.)),shell*bare*(1.-film));sh+=shell*.012*near;
  float weed=mark*smoothstep(.62,.8,sn(q*vec2(1.6,5.))*.6+sn(q*9.)*.45);c=mix(c,vec3(.075,.07,.035),weed*.8*bare*(1.-film));sh+=weed*.01*near;}
 c=mix(c,c*vec3(.47,.45,.43),wet);sr=mix(.94,.3,wet);sh*=1.-.86*wet;
 // The sheet of water itself, clear and shining, with lace at its lip and trailing behind it.
 float lace=sn(q*vec2(2.1,3.2)+vec2(uTime*.12,-uTime*.2))*.55+sn(q*6.3-uTime*.15)*.45,lip=smoothstep(.62,.0,abs(q.y-edge+.16)),trail=film*smoothstep(.6,.72,lace)*smoothstep(edge-7.,edge-.5,q.y)*.75,foam=clamp(lip*smoothstep(.22,.5,lace)+trail,0.,1.)*bare;
 c=mix(c,mix(c*.8,vec3(.2,.34,.33),.4),film);sr=mix(sr,.045,film);c=mix(c,vec3(.9,.93,.92),foam);sr=mix(sr,.75,foam);sh=mix(sh,(lace-.5)*.012*near,film)+foam*.012*near;diffuseColor.rgb=c;}`)
  .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=sr;').replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nif(uBump>.5)normal=bumped(normal,-vViewPosition,sh,faceDirection);');};
 m.customProgramCacheKey=()=>'sandy';return m;
}
/** Rows of breakers that swell, curl over and fall in foam as they come in. */
export function breakers(fine=true){
 const cols=fine?170:80,rows=12,waves=fine?4:3,x0=BEACH.x0-60,x1=BANK-6,pos=[],own=[],index=[];for(let w=0;w<waves;w++)for(let r=0;r<=rows;r++)for(let k=0;k<=cols;k++){pos.push(x0+(x1-x0)*k/cols,0,r/rows*2-1);own.push(w/waves);const i=(w*(rows+1)+r)*(cols+1)+k;if(r<rows&&k<cols)index.push(i,i+cols+1,i+1,i+1,i+cols+1,i+cols+2);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(pos.map((_,i)=>i%3===1?1:0),3));g.setAttribute('own',new THREE.Float32BufferAttribute(own,1));g.setIndex(index);
 const m=new THREE.MeshStandardMaterial({color:'#2c7f88',roughness:.12,transparent:true,depthWrite:false,side:THREE.DoubleSide});
 m.onBeforeCompile=s=>{s.uniforms.uTime=weather.uTime;s.uniforms.uWind=weather.uWind;
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float own;uniform float uTime,uWind;varying vec4 vWave;varying vec3 vW;'+NOISE).replace('#include <begin_vertex>',`float T=fract(uTime*.052+own),x=position.x,v=position.z,n=sn(vec2(x*.035,own*37.+floor(uTime*.052+own)*3.)),n2=sn(vec2(x*.13,own*11.));
float up=smoothstep(0.,.5,T)*(1.-smoothstep(.74,.97,T)),h=(.08+.72*up*(.45+.8*n))*(.8+.25*uWind),wide=mix(3.2,1.5,smoothstep(.2,.75,T)),bell=exp(-v*v*4.6);
vec3 transformed=vec3(x,${(SEA+.02).toFixed(2)}+h*bell,${f1(LINE-34)}+36.*T+5.*(n-.5)+1.2*(n2-.5)+v*wide+h*bell*mix(.2,1.15,smoothstep(.35,.75,T)));vWave=vec4(v,T,h*bell,n);vW=transformed;`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uTime;varying vec4 vWave;varying vec3 vW;'+NOISE).replace('#include <color_fragment>',`#include <color_fragment>
{float T=vWave.y,top=vWave.z,edge=1.-smoothstep(.55,1.,abs(vWave.x)),lace=sn(vW.xz*vec2(1.7,3.)+uTime*vec2(.1,.5))*.6+sn(vW.xz*6.+uTime*.3)*.4,turn=smoothstep(.42,.72,T);
 float foam=clamp(turn*smoothstep(.5,.78,lace+.3*smoothstep(-.1,.6,vWave.x)*turn+top*.18)+smoothstep(.5,.66,top)*smoothstep(.5,.72,lace),0.,1.);vec3 body=mix(vec3(.025,.2,.24),vec3(.12,.5,.47),smoothstep(.05,.7,top));
 diffuseColor.rgb=mix(body,vec3(.92,.95,.95),foam);diffuseColor.a=edge*mix(smoothstep(.02,.3,top)*.85,1.,foam*.85)*(1.-smoothstep(.93,1.,T))*smoothstep(0.,.12,T);}`).replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>
{vec3 d=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition)));normal=dot(d,vViewPosition)<0.?-d:d;}`);};
 m.customProgramCacheKey=()=>'breakers';const mesh=new THREE.Mesh(g,m);mesh.frustumCulled=false;mesh.renderOrder=2;return mesh;
}
const TONES=['#d6432f','#2f9fb3','#f4c64e','#e95f8c','#6bbf6a'];
/** A parasol of eight panels with a scalloped edge, a towel with stripes, a slung wooden chair, a bag and a cool box. */
export function camp(n){
 const g=new THREE.Group(),c=TONES[n%5],d=TONES[(n+2)%5],pale='#fff6e2';
 assemble(g,'camp'+n%5,k=>{const top=[0,2.62,0],R=1.42,rim=a=>[Math.sin(a)*R,2.16+.05*Math.cos(a*8),Math.cos(a)*R],mid=a=>[Math.sin(a)*R*.55,2.47,Math.cos(a)*R*.55];
  for(let i=0;i<8;i++){const a=i*Math.PI/4,b=a+Math.PI/4,m=a+Math.PI/8,t=i%2?pale:c;for(const [u,v]of [[a,m],[m,b]]){k.quad(mid(u),mid(v),top,top,t);k.quad(rim(u),rim(v),mid(v),mid(u),t);const r1=rim(u),r2=rim(v);k.quad([r1[0]*1.005,r1[1]-.13,r1[2]*1.005],[r2[0]*1.005,r2[1]-(v===b?.13:.17),r2[2]*1.005],r2,r1,t);}k.tube([0,2.36,0],mid(a),.007,'#c9cfce',{sides:4});k.tube(mid(a),rim(a),.007,'#c9cfce',{sides:4});}
  k.tube([.02,0,0],[0,2.64,0],.024,'#e9e4d6',{sides:10,shine:.4});k.ball(0,2.67,0,.03,.045,.03,c,{sides:8});k.ball(0,.03,0,.24,.08,.24,'#d9c590',{sides:10});
  // Towel, a little rumpled.
  for(let i=0;i<9;i++)k.soft(1,.03,.225,.72+.008*Math.sin(i*3),.035+.006*Math.sin(i*2.1),-.92+i*.215,i%3===1?pale:d,{r:.012,ry:.012*Math.sin(i*1.7)});k.soft(.44,.11,.24,.72,.09,-.86,pale,{r:.05});
  // Folding chair with a canvas seat, facing the sea.
  k.mirror(s=>{k.tube([-.9+s*.33,.02,-.38],[-.9+s*.33,.98,.52],.02,'#a9743f',{sides:7});k.tube([-.9+s*.33,.02,.42],[-.9+s*.33,.44,-.36],.02,'#a9743f',{sides:7});k.tube([-.9+s*.35,.56,-.34],[-.9+s*.35,.58,.26],.022,'#b98450',{sides:7});k.tube([-.9+s*.35,.36,-.3],[-.9+s*.35,.56,-.32],.016,'#a9743f',{sides:6});});for(let i=0;i<7;i++){const y0=.36-.02*Math.sin(i/6*3.14),z0=-.34+i*.1;k.box(.62,.014,.104,-.9,i<6?y0:y0+.02,z0,i%2?pale:c);}for(let i=0;i<6;i++)k.box(.62,.105,.014,-.9,.42+i*.1,.3+i*.045,i%2?c:pale,{rx:.42});for(const z of [-.36,.54])k.tube([-1.23,z<0?.36:.98,z],[-.57,z<0?.36:.98,z],.017,'#a9743f',{sides:6});
  k.soft(.42,.27,.28,.05,.15,.72,'#e8ebe6',{r:.04,shine:.4});k.soft(.44,.07,.3,.05,.31,.72,d,{r:.03,shine:.4});k.soft(.34,.26,.16,1.42,.14,-.5,'#c79f64',{r:.06});k.pipe([[1.3,.25,-.5],[1.34,.42,-.5],[1.5,.42,-.5],[1.54,.25,-.5]],.012,'#8a5a36',{sides:5});k.tube([.35,.02,.5],[.35,.17,.5],.035,'#7dbf8a',{shine:.6,sides:9});});
 return g;
}
/** A surfboard standing in the sand. */
function board(n){const g=new THREE.Group();assemble(g,'board'+n%5,k=>{const c=TONES[n%5];k.hull(flowing([[-1.05,.05,-.03,.02],[-.8,.2,-.035,.03],[-.1,.27,-.035,.035],[.6,.22,-.03,.03],[1.02,.04,.0,.03]],16),'#f4f1e6',{round:.7,sides:16,shine:.5});for(const s of [-.1,.1])k.hull(flowing([[-.95,.012,.02,.037],[0,.03,.028,.043],[.9,.01,.022,.037]],8),c,{round:.8,sides:8,shine:.5,warp:(x,y,z)=>[x+s*(1-Math.abs(z)*.8),y,z]});k.mirror(s=>k.quad([s*.1,-.03,-.8],[s*.1,-.14,-.92],[s*.1,-.14,-.96],[s*.1,-.03,-.9],c));});g.rotation.order='YXZ';g.rotation.x=-1.32;return g;}
/** A moon-shaped fishing boat of the coast, tarred below and painted above, with a stubby mast and folded nets. */
function moonBoat(c){const g=new THREE.Group();assemble(g,'moon',k=>{const bend=(x,y,z)=>[x,y+.052*z*z*(1+.012*z*z),z],st=flowing([[-3.5,.05,.38,.5],[-2.6,.52,.12,.56],[-1,.86,-.02,.62],[1,.86,-.02,.62],[2.6,.52,.12,.56],[3.5,.05,.38,.5]],24);k.hull(st,'#1d1a18',{round:.6,sides:20,warp:bend});k.hull(st.map(s=>[s[0],s[1]*1.03,s[2]+(s[3]-s[2])*.52,s[3]+.03]),PAINT,{round:.4,sides:20,warp:bend});k.hull(st.filter(s=>Math.abs(s[0])<3).map(s=>[s[0],s[1]*.86,s[3]-.05,s[3]+.045]),'#6d5238',{round:.4,sides:16,warp:bend});for(const z of [-1.9,-.6,.8,2])k.box(1.5*(1-Math.abs(z)*.13),.05,.2,0,.68+.052*z*z,z,'#8a6a45');k.mirror(s=>k.pipe(Array.from({length:13},(_,i)=>{const z=-3.3+i*.55;return bend(s*(st.at(z)[1]*1.02),st.at(z)[3]+.05,z);}),.035,'#f2c23a',{sides:6}));k.tube([0,.4,.4],[.05,2.7,.35],.045,'#9a7548',{sides:8});k.tube([-.9,2.1,.1],[1.0,2.45,.6],.03,'#9a7548',{sides:7});for(let i=0;i<5;i++)k.ball(-.2+.12*i,.78+.05*(i%2),-1.25+.14*i,.34,.13,.28,i%2?'#3f7f6a':'#2f6f5a',{sides:8});for(let i=0;i<4;i++)k.ball(.3-.15*i,.92,-1.1+.2*i,.06,.06,.06,'#e8742c',{sides:7});},c);return g;}
/** Everything that stands on the sand: one group. */
export function furnish(beach,fine=true){
 const g=new THREE.Group(),rng=seededRandom(771),put=(o,x,z,yaw=0,lift=0)=>{o.position.set(x,groundHeight(x,z)+lift,z);o.rotation.y=yaw;g.add(o);return o;};
 beach.umbrellas.forEach((u,n)=>put(camp(u.tint),u.x,u.z,(rng()-.5)*.22));
 for(let k=0;k<9;k++){const b=board(k),x=BANK-90-k*47;b.position.set(x,groundHeight(x,-527)+.92,-527);b.rotation.y=rng()*6;g.add(b);}
 ['#2f6f92','#d6432f','#3f8a55','#f4c64e'].forEach((c,k)=>put(moonBoat(c),BANK-150-k*96,-560,.5+.4*k,.05).rotation.z=.09);
 // Tufts on the dunes, driftwood.
 const tufts=fine?620:220,m=new THREE.InstancedMesh(pieceShape('grass'),grassPiece,tufts),p=new THREE.Object3D(),c=new THREE.Color();for(let i=0;i<tufts;i++){const x=BANK-20-rng()*530,z=-436-rng()**1.7*70;p.position.set(x,groundHeight(x,z)-.02,z);p.rotation.y=rng()*6;p.scale.set(1.5+rng(),1.5+rng()*1.6,1.5+rng());p.updateMatrix();m.setMatrixAt(i,p.matrix);m.setColorAt(i,c.set(['#a9b26a','#8fa25a','#c2b877'][i%3]));}m.frustumCulled=false;m.receiveShadow=true;g.add(m);
 for(let i=0;i<8;i++){const o=new THREE.Group();assemble(o,'drift'+i%3,k=>{k.pipe([[-1.1,.08,0],[-.4,.15,.08*(i%3)],[.35,.11,-.06],[1.1,.2,.12]],.085-.012*(i%3),'#a39785',{sides:8});k.tube([-.2,.14,0],[.15,.5,.3],.035,'#a39785',{r2:.012,sides:6});k.tube([.4,.12,0],[.7,.3,-.4],.03,'#94887a',{r2:.01,sides:6});});put(o,BANK-60-rng()*470,SHORE+7+rng()*5,rng()*6);}
 return g;
}
