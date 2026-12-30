// Plaster, brick, paving, grass and tar painted by the graphics card from world positions, so nothing has to download.
import * as THREE from '../../../dist/vendor/three.module.js';
import {BUMP} from './pbr.js?v=dhaka-22';
export const weather={uWet:{value:0},uNight:{value:0},uDetail:{value:1},uBump:{value:1},uTime:{value:0},uWind:{value:1},uDry:{value:0},uKadam:{value:0},uSunDir:{value:new THREE.Vector3(0,1,0)},uSky:{value:new THREE.Color('#c3d5cd')}};
const NOISE=`
uniform float uWet,uNight,uDetail,uBump,uDry;uniform vec3 uSky;varying vec3 vW,vN,vS,vL;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vnoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float line(float v,float w){float f=fract(v),d=min(f,1.-f),a=fwidth(v);return (1.-smoothstep(w,w+a,d))*clamp(1.4-a*3.,0.,1.);}
`;
const WALL=`
if(uDetail>.5){
 vec3 n=abs(normalize(vN));float big=max(vS.x,max(vS.y,vS.z)),fade=clamp(1.-length(vViewPosition)/260.,0.,1.);
 if(big>2.4&&n.y<.5&&vS.y>1.6){
  float u=n.x>n.z?vW.z:vW.x,v=vW.y;
  float stain=vnoise(vec2(u*.45,v*.3)+7.),streak=vnoise(vec2(u*2.6,v*.22)),grain=vnoise(vec2(u,v)*9.);
  vec3 c=diffuseColor.rgb;rgh=.9;float red=smoothstep(1.7,2.6,c.r/max(c.b,.02));
  // Soft shade where a wall meets the ground and under its eaves.
  c*=1.-.34*exp(-max(v-.22,0.)*1.5)*step(v,6.);c*=1.-.2*smoothstep(.55,0.,(.5-vL.y)*vS.y)*step(2.6,vS.y);
  // Courses of brick on red walls, soft plaster on the rest.
  float row=floor(v/.17),brick=max(line(v/.17,.05),line(u/.42+mod(row,2.)*.5,.02));
  float tin=red*smoothstep(.87,.92,1.-min(c.g,c.b)/max(c.r,.02))+smoothstep(.87,.92,1.-min(c.r,c.g)/max(c.b,.02))*step(.1,c.b);tin=clamp(tin,0.,1.);red*=1.-tin;
  c*=mix(1.,.72+.18*h21(vec2(floor(u/.42+mod(row,2.)*.5),row))+.14*(1.-brick),red*fade);
  c*=.86+.2*stain+.07*(grain-.5)*fade;c*=1.-.24*smoothstep(.52,.95,streak)*smoothstep(0.,2.5,vS.y);
  c=mix(c,c*vec3(.55,.6,.5),smoothstep(1.3,.1,v+stain*.7)*.55);diffuseColor.rgb=c;
  hgt=(red*(.012*(1.-brick)+.004*h21(vec2(floor(u/.42+mod(row,2.)*.5),row)+4.))+grain*.0045+.012*stain*(1.-red)+tin*.022*sin(u*21.))*clamp(1.2-length(vViewPosition)/70.,0.,1.);c=diffuseColor.rgb*(1.-tin*.16*(.5-.5*sin(u*21.))*fade);diffuseColor.rgb=c;rgh=mix(mix(.86,.95,red)-.12*streak,.46,tin)-.25*uWet*smoothstep(.3,.8,stain);
 }else if(n.y>.7&&max(vS.x,vS.z)>2.4){
  vec3 c=diffuseColor.rgb;float green=smoothstep(.0,.08,c.g-max(c.r,c.b)),a=vnoise(vW.xz*.35),b=vnoise(vW.xz*3.1);
  float slab=max(line(vW.x/.75,.012),line(vW.z/.75,.012))*fade*(1.-green)*step(c.b,c.r*1.45)*step(vS.y,.6)*step(vW.y,.4);
  c*=mix(.9+.16*a,.74+.36*a+.2*(b-.5),green);if(green>.01){float dry=smoothstep(.35,.8,vnoise(vW.xz*.11+3.)*.7+b*.3)*(.35+uDry);c=mix(c,vec3(dot(c,vec3(.4,.5,.1)))*vec3(1.22,1.05,.62),clamp(dry,0.,.8)*green);c*=1.-.16*smoothstep(.55,.75,vnoise(vW.xz*.9+20.))*green;}c*=1.-slab*.22;c*=1.-uWet*.22*(1.-green);diffuseColor.rgb=c;
  {float nr=clamp(1.2-length(vViewPosition)/45.,0.,1.);hgt=mix(-.008*slab+a*.004,(nr>0.&&green>0.?vnoise(vW.xz*11.):0.)*.028+b*.03,green)*nr;rgh=mix(.88-.1*a-.55*uWet*smoothstep(.35,.7,a),.96,green);}
 }else if(big<1.95){
  // Small things: grey and thin is metal, dark and bluish is window glass.
  vec3 c=diffuseColor.rgb;float hi=max(c.r,max(c.g,c.b)),lo=min(c.r,min(c.g,c.b)),two=vS.x+vS.y+vS.z-big;
  float grey=1.-smoothstep(.12,.3,(hi-lo)/max(hi,.02));mtl=grey*step(two,.34)*step(.06,hi)*step(hi,.62)*.85;rgh=mix(.82,.42,mtl);
  if(c.b>c.r*1.3&&c.g>c.r*1.1&&hi<.3&&two>.5){rgh=.09;mtl=.35;wob=1.;}
 }
 if(big>=1.95&&vS.y>.6&&min(vS.x,vS.z)<.4){vec3 c=diffuseColor.rgb;if(c.b>c.r*1.3&&c.g>c.r*1.1&&max(c.g,c.b)<.25){rgh=.09;mtl=.35;wob=1.;hgt=0.;}}
}`;
const ROAD=`
{ vec2 q=vW.xz;float a=vnoise(q*.16),b=vnoise(q*1.7),g=vnoise(q*14.),fade=clamp(1.-length(vViewPosition)/120.,0.,1.);
 if(uDetail>.5){float patchy=smoothstep(.70,.73,vnoise(floor(q/2.6)*1.7+3.)),crack=1.-smoothstep(.0,.028,abs(vnoise(q*.62+11.)-.5));
 diffuseColor.rgb*=.86+.2*a+.09*(b-.5)+.16*(g-.5)*fade;diffuseColor.rgb*=1.-.13*patchy;diffuseColor.rgb*=1.-.17*crack*fade*step(.5,a);}
 puddle=uWet*smoothstep(.42,.62,vnoise(q*.23+5.)*.75+b*.25);rgh=.93-.12*a-.42*uWet;if(uDetail>.5){float nr=clamp(1.25-length(vViewPosition)/26.,0.,1.);if(nr>0.)hgt=(vnoise(q*38.)*.0035+g*.004+b*.01)*nr*(1.-puddle);}diffuseColor.rgb*=1.-.45*puddle; }`;
/** Open ground outside the city: patches of long, short and dry grass, and bare earth on the slopes. */
const LAND_PAINT=`
if(uDetail>.5){vec2 q=vW.xz;float a=vnoise(q*.035),b=vnoise(q*.19+9.),g=vnoise(q*2.3),fade=clamp(1.-length(vViewPosition)/150.,0.,1.);vec3 c=diffuseColor.rgb;
 c*=.8+.3*a+.16*(b-.5)+.2*(g-.5)*fade;float dry=smoothstep(.45,.85,a*.6+b*.4)*(.3+uDry*.9);c=mix(c,vec3(dot(c,vec3(.4,.5,.1)))*vec3(1.2,1.04,.62),clamp(dry,0.,.8));c=mix(c,c*vec3(.72,.82,.6),smoothstep(.62,.8,b)*.6);diffuseColor.rgb=c;hgt=(g*.09+vnoise(q*9.)*.03)*fade;rgh=.95;}`;
/** Give a material the painted detail. kind: 'wall' for everything built, 'road' for tar, 'far' for the skyline. */
export function painted(material,kind='wall'){
 material.onBeforeCompile=s=>{
  Object.assign(s.uniforms,weather);
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW,vN,vS,vL;').replace('#include <project_vertex>',`#include <project_vertex>
{vec4 wp=vec4(transformed,1.);mat3 im=mat3(1.);
#ifdef USE_INSTANCING
wp=instanceMatrix*wp;im=mat3(instanceMatrix);
#endif
vL=position;vW=(modelMatrix*wp).xyz;vN=im*normal;vS=vec3(length(im[0]),length(im[1]),length(im[2]));}`);
  let f=s.fragmentShader.replace('#include <common>','#include <common>\n'+NOISE+BUMP).replace('void main() {','void main() {\nfloat hgt=0.,rgh=-1.,mtl=0.,wob=0.;');
  if(kind!=='far')f=f.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nif(rgh>=0.)roughnessFactor=rgh;').replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor=max(metalnessFactor,mtl);').replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{vec3 lifted=bumped(normal,-vViewPosition,hgt,faceDirection);if(uBump>.5)normal=lifted;}if(wob>0.)normal=normalize(normal+(vec3(h21(floor(vW.xy*.7)+floor(vW.z*.7)),h21(floor(vW.zy*.7)+7.),.5)-.5)*.07);`);
  if(kind==='road')f=f.replace('void main() {','void main() {\nfloat puddle=0.;').replace('#include <color_fragment>','#include <color_fragment>'+ROAD).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.05,puddle);').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n#ifndef USE_ENVMAP\n{float fr=pow(1.-clamp(dot(normalize(normal),normalize(vViewPosition)),0.,1.),3.);totalEmissiveRadiance+=uSky*fr*(puddle*.75+uWet*.12);}\n#endif');
  else if(kind==='far')f=f.replace('#include <color_fragment>',`#include <color_fragment>
float lit=0.;{vec3 n=abs(normalize(vN));if(n.y<.5){float u=n.x>n.z?vW.z:vW.x;vec2 g=vec2(u/2.5,(vW.y-.6)/3.1),c=floor(g),f=fract(g);float win=step(.24,f.x)*step(f.x,.78)*step(.3,f.y)*step(f.y,.78)*step(.6,vW.y),k=h21(c+floor(vW.xz/40.)*7.);float soft=clamp(1.6-fwidth(g.x)*2.4,0.,1.);
diffuseColor.rgb*=.88+.16*vnoise(vec2(u*.3,vW.y*.2));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.13,.2,.23),win*.72*soft);lit=win*step(k,.42)*uNight;}}`).replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=lit*mix(vec3(1.,.62,.26),vec3(.62,.8,1.),step(.86,h21(floor(vW.xz/9.))))*.85;');
  else if(kind==='land')f=f.replace('#include <color_fragment>','#include <color_fragment>'+LAND_PAINT);
  else f=f.replace('#include <color_fragment>','#include <color_fragment>'+WALL);
  s.fragmentShader=f;
 };
 material.customProgramCacheKey=()=>'painted-'+kind;return material;
}

/** Water that moves, mirrors the sky and glitters towards the sun. swell: 0 for a pond, 1 for the sea. */
export function watery(color,swell=.25,o={}){
 const m=new THREE.MeshStandardMaterial({color,roughness:.1,metalness:0,...o});
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,weather,{uSwell:{value:swell}});
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;').replace('#include <project_vertex>',`#include <project_vertex>
{vec4 wp=vec4(transformed,1.);
#ifdef USE_INSTANCING
wp=instanceMatrix*wp;
#endif
vW=(modelMatrix*wp).xyz;}`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
uniform float uTime,uNight,uWet,uDetail,uSwell;uniform vec3 uSky,uSunDir;varying vec3 vW;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vnoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float waves(vec2 p){float t=uTime;return vnoise(p*.55+vec2(t*.22,t*.13))*.55+vnoise(p*1.7-vec2(t*.31,-t*.2))*.27+(uDetail>.5?vnoise(p*4.6+vec2(-t*.6,t*.5))*.12:0.)+uSwell*vnoise(p*.13+vec2(t*.12,t*.2))*1.4;}`)
  .replace('#include <color_fragment>',`#include <color_fragment>
float hw=waves(vW.xz);diffuseColor.rgb*=.8+.34*vnoise(vW.xz*.09+4.)+.16*(hw-.5);
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.93,.94),uSwell*smoothstep(1.45,1.72,hw)*.75);`)
  .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
if(abs(vW.y)<9.){float far=clamp(1.-length(vViewPosition)/170.,.12,1.),e=.22,k=(.3+uSwell*.35+uWet*.12)*far;vec3 wn=normalize(vec3((hw-waves(vW.xz+vec2(e,0.)))*k/e,1.,(hw-waves(vW.xz+vec2(0.,e)))*k/e));normal=normalize((viewMatrix*vec4(wn,0.)).xyz);}`)
  .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
{vec3 v=normalize(vViewPosition);float fr=pow(1.-clamp(dot(normal,v),0.,1.),3.);vec3 r=(vec4(reflect(-v,normal),0.)*viewMatrix).xyz;

#ifndef USE_ENVMAP
totalEmissiveRadiance+=uSky*(.05+fr*.62)*(.7+.5*max(r.y,0.));
#endif
totalEmissiveRadiance+=vec3(1.,.86,.6)*pow(max(dot(r,uSunDir),0.),180.)*1.5*(1.-uNight*.7);}`);};
 m.customProgramCacheKey=()=>'watery';return m;
}
/** A dark soft patch under a building or a tree, so that it sits on the ground. */
export const contact=(()=>{const m=new THREE.MeshBasicMaterial({color:'#0d1512',transparent:true,opacity:.52,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
 m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vP,vH;').replace('#include <project_vertex>',`#include <project_vertex>
#ifdef USE_INSTANCING
vH=vec2(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz));vP=position.xy*vH;vH*=.5;
#endif`);s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vP,vH;').replace('#include <color_fragment>','#include <color_fragment>\n{vec2 q=abs(vP)-(vH-1.7);float d=length(max(q,0.));diffuseColor.a*=pow(clamp(1.-d/1.7,0.,1.),1.7);}');};
 m.customProgramCacheKey=()=>'contact';return m;})();
