// Plaster, brick, paving, grass and tar painted by the graphics card from world positions, so nothing has to download.
import * as THREE from '../../../dist/vendor/three.module.js';
export const weather={uWet:{value:0},uNight:{value:0},uDetail:{value:1},uTime:{value:0},uWind:{value:1},uSky:{value:new THREE.Color('#c3d5cd')}};
const NOISE=`
uniform float uWet,uNight,uDetail;uniform vec3 uSky;varying vec3 vW,vN,vS;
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
  vec3 c=diffuseColor.rgb;float red=smoothstep(1.7,2.6,c.r/max(c.b,.02));
  // Courses of brick on red walls, soft plaster on the rest.
  float row=floor(v/.17),brick=max(line(v/.17,.05),line(u/.42+mod(row,2.)*.5,.02));
  c*=mix(1.,.72+.18*h21(vec2(floor(u/.42+mod(row,2.)*.5),row))+.14*(1.-brick),red*fade);
  c*=.86+.2*stain+.07*(grain-.5)*fade;c*=1.-.24*smoothstep(.52,.95,streak)*smoothstep(0.,2.5,vS.y);
  c=mix(c,c*vec3(.55,.6,.5),smoothstep(1.3,.1,v+stain*.7)*.55);diffuseColor.rgb=c;
 }else if(n.y>.7&&max(vS.x,vS.z)>2.4){
  vec3 c=diffuseColor.rgb;float green=smoothstep(.0,.08,c.g-max(c.r,c.b)),a=vnoise(vW.xz*.35),b=vnoise(vW.xz*3.1);
  float slab=max(line(vW.x/.75,.012),line(vW.z/.75,.012))*fade*(1.-green)*step(c.b,c.r*1.45)*step(vS.y,.6)*step(vW.y,.4);
  c*=mix(.9+.16*a,.74+.36*a+.2*(b-.5),green);c*=1.-slab*.22;c*=1.-uWet*.22*(1.-green);diffuseColor.rgb=c;
 }
}`;
const ROAD=`
{ vec2 q=vW.xz;float a=vnoise(q*.16),b=vnoise(q*1.7),g=vnoise(q*14.),fade=clamp(1.-length(vViewPosition)/120.,0.,1.);
 if(uDetail>.5){float patchy=smoothstep(.70,.73,vnoise(floor(q/2.6)*1.7+3.)),crack=1.-smoothstep(.0,.028,abs(vnoise(q*.62+11.)-.5));
 diffuseColor.rgb*=.86+.2*a+.09*(b-.5)+.16*(g-.5)*fade;diffuseColor.rgb*=1.-.13*patchy;diffuseColor.rgb*=1.-.3*crack*fade*step(.5,a);}
 puddle=uWet*smoothstep(.42,.62,vnoise(q*.23+5.)*.75+b*.25);diffuseColor.rgb*=1.-.45*puddle; }`;
/** Give a material the painted detail. kind: 'wall' for everything built, 'road' for tar, 'far' for the skyline. */
export function painted(material,kind='wall'){
 material.onBeforeCompile=s=>{
  Object.assign(s.uniforms,weather);
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW,vN,vS;').replace('#include <project_vertex>',`#include <project_vertex>
{vec4 wp=vec4(transformed,1.);mat3 im=mat3(1.);
#ifdef USE_INSTANCING
wp=instanceMatrix*wp;im=mat3(instanceMatrix);
#endif
vW=(modelMatrix*wp).xyz;vN=im*normal;vS=vec3(length(im[0]),length(im[1]),length(im[2]));}`);
  let f=s.fragmentShader.replace('#include <common>','#include <common>\n'+NOISE);
  if(kind==='road')f=f.replace('void main() {','void main() {\nfloat puddle=0.;').replace('#include <color_fragment>','#include <color_fragment>'+ROAD).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.12,puddle);').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n{float fr=pow(1.-clamp(dot(normalize(normal),normalize(vViewPosition)),0.,1.),3.);totalEmissiveRadiance+=uSky*fr*(puddle*.75+uWet*.12);}');
  else if(kind==='far')f=f.replace('#include <color_fragment>',`#include <color_fragment>
float lit=0.;{vec3 n=abs(normalize(vN));if(n.y<.5){float u=n.x>n.z?vW.z:vW.x;vec2 g=vec2(u/2.5,(vW.y-.6)/3.1),c=floor(g),f=fract(g);float win=step(.24,f.x)*step(f.x,.78)*step(.3,f.y)*step(f.y,.78)*step(.6,vW.y),k=h21(c+floor(vW.xz/40.)*7.);float soft=clamp(1.6-fwidth(g.x)*2.4,0.,1.);
diffuseColor.rgb*=.88+.16*vnoise(vec2(u*.3,vW.y*.2));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.13,.2,.23),win*.72*soft);lit=win*step(k,.42)*uNight;}}`).replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=lit*mix(vec3(1.,.62,.26),vec3(.62,.8,1.),step(.86,h21(floor(vW.xz/9.))))*.85;');
  else f=f.replace('#include <color_fragment>','#include <color_fragment>'+WALL);
  s.fragmentShader=f;
 };
 material.customProgramCacheKey=()=>'painted-'+kind;return material;
}
