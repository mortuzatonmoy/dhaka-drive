// Real light for real materials: the sky as it is now, with the city's edge under it, becomes the light and the reflections
// of everything outdoors; a lit room does the same indoors. Also the small bumps that tar, brick, cloth and leather have.
import * as THREE from './vendor/three.module.js';
import {weather} from './surface.js?v=dhaka-27';
// Rough things blur their surroundings so much that the light already gathered for them will do; only smooth ones look again.
{const C=THREE.ShaderChunk,a='radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );',b='clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );';
 C.lights_fragment_maps=C.lights_fragment_maps.replace(a,'if(material.roughness<.7)'+a+'else radiance+=iblIrradiance*RECIPROCAL_PI;').replace(b,'if(material.clearcoat>0.)'+b);}
/** Lifts a normal by a height in metres, from how the height changes across the pixel. Needs `faceDirection`. */
export const BUMP=`
vec3 bumped(vec3 n,vec3 p,float h,float face){vec3 sx=dFdx(p),sy=dFdy(p),r1=cross(sy,n),r2=cross(n,sx);float d=dot(sx,r1)*face;return normalize(abs(d)*n-sign(d)*(dFdx(h)*r1+dFdy(h)*r2));}
`;
const HASH=`float k21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float k31(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float k3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(k31(i),k31(i+vec3(1,0,0)),f.x),mix(k31(i+vec3(0,1,0)),k31(i+vec3(1,1,0)),f.x),f.y),mix(mix(k31(i+vec3(0,0,1)),k31(i+vec3(1,0,1)),f.x),mix(k31(i+vec3(0,1,1)),k31(i+vec3(1,1,1)),f.x),f.y),f.z);}
`;
/**
 * Limbs that bend like flesh: near a joint both halves turn half way towards each other, so their edges meet and nothing creases.
 * flex: (share of the bend, lean towards the body, height of the joint); the instance or the mesh gives (bend, side).
 */
export function limber(s){s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
attribute vec3 flex;
#ifdef USE_INSTANCING
attribute vec2 iFlex;
#define BEND iFlex
#else
uniform vec2 uFlex;
#define BEND uFlex
#endif`).replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
{float a=BEND.x*flex.x,sa=sin(a),ca=cos(a);objectNormal.yz=mat2(ca,sa,-sa,ca)*objectNormal.yz;}`).replace('#include <begin_vertex>',`#include <begin_vertex>
{float a=BEND.x*flex.x,sa=sin(a),ca=cos(a);transformed.x+=flex.y*BEND.y;transformed.yz=mat2(ca,sa,-sa,ca)*(transformed.yz-vec2(flex.z,0.))+vec2(flex.z,0.);}`);}
/** The same sums for a shape that is baked: changes v and n in place. */
export function bendAt(v,n,w,lean,pivot,angle,side){const a=angle*w,s=Math.sin(a),c=Math.cos(a);v.x+=lean*side;const y=v.y-pivot,z=v.z;v.y=y*c-z*s+pivot;v.z=y*s+z*c;const ny=n.y,nz=n.z;n.y=ny*c-nz*s;n.z=ny*s+nz*c;}
/** Folds of cloth or the grain of leather, close to the eye only. size: bumps to a metre; deep: their height in metres. */
export function textured(material,name,size,deep,fine=0){
 material.userData.flex??={value:new THREE.Vector2()};
 material.onBeforeCompile=function(s){s.uniforms.uBump=weather.uBump;s.uniforms.uFlex=this.userData.flex;limber(s);
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vOwn;').replace('#include <begin_vertex>','#include <begin_vertex>\nvOwn=position;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uBump;varying vec3 vOwn;'+HASH+BUMP).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{float near=clamp(1.3-length(vViewPosition)/9.,0.,1.)*step(.5,uBump);if(near>0.){vec3 q=vOwn*vec3(1.,.45,1.);float h=k3(q*${size.toFixed(1)})*${deep.toFixed(5)}${fine?`+k3(vOwn*${fine.toFixed(1)})*${(deep*size/fine).toFixed(6)}`:''};normal=bumped(normal,-vViewPosition,h*near,faceDirection);}}`);};
 material.customProgramCacheKey=()=>'textured-'+name;return material;
}
/** The room that shines on things indoors: warm walls, a pale ceiling with lamps, windows to one side. */
const ROOM=`varying vec3 vD;float box(vec2 p,vec2 c,vec2 h){vec2 q=abs(p-c)-h;return 1.-smoothstep(0.,.06,max(q.x,q.y));}
void main(){vec3 d=normalize(vD);vec3 a=abs(d);vec3 c;
 if(d.y>max(a.x,a.z)*.62){vec2 p=d.xz/d.y;c=vec3(.52,.49,.43);c+=vec3(3.4,3.,2.3)*(box(p,vec2(-.62,.1),vec2(.13,.42))+box(p,vec2(.62,-.1),vec2(.13,.42)));}
 else if(d.y<-max(a.x,a.z)*.5)c=vec3(.2,.15,.11);
 else{vec2 p=a.x>a.z?vec2(d.z,d.y)/a.x:vec2(d.x,d.y)/a.z;c=mix(vec3(.24,.17,.12),vec3(.46,.42,.35),smoothstep(-.12,-.06,p.y));if(a.x>a.z&&d.x>0.)c+=vec3(1.15,1.25,1.3)*(box(p,vec2(-.45,.16),vec2(.2,.2))+box(p,vec2(.45,.16),vec2(.2,.2)));}
 gl_FragColor=vec4(c,1.);}`;
/** How far the sky has changed since its picture was last taken; past 1 it is taken again. */
export function drifted(a,b){return Math.max(Math.abs(a.night-b.night)/.05,Math.abs(a.dusk-b.dusk)/.06,Math.abs(a.rain-b.rain)/.09,Math.abs(a.mist-b.mist)/.1,Math.abs(a.gold-b.gold)/.1,Math.abs(a.sun-b.sun)/.12);}
export class Surroundings{
 /** size: pixels across one face of the picture. */
 constructor(renderer,scene,sky,size=128){
  Object.assign(this,{renderer,scene,sky,size});this.on=false;this.inside=false;this.wait=0;this.last=null;this.shots=0;
  const make=fragment=>{const s=new THREE.Scene(),m=new THREE.Mesh(new THREE.SphereGeometry(10,24,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:sky.dome.material.uniforms,vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:fragment}));s.add(m);return s;};
  this.outdoors=make('#define ENV\n'+sky.dome.material.fragmentShader);this.indoors=make(ROOM);
 }
 now(){const u=this.sky.dome.material.uniforms;return {night:u.uNight.value,dusk:u.uDusk.value,rain:u.uRain.value,mist:this.sky.mist||0,gold:this.sky.gold||0,sun:u.uSun.value.x};}
 take(what,target){
  if(!this.pmrem){this.pmrem=new THREE.PMREMGenerator(this.renderer);this.cube=new THREE.WebGLCubeRenderTarget(this.size,{type:THREE.HalfFloatType});this.eye=new THREE.CubeCamera(.1,50,this.cube);}
  this.eye.update(this.renderer,what);return this.pmrem.fromCubemap(this.cube.texture,target);
 }
 /** Take the picture of the sky now. */
 shoot(){this.last=this.now();this.sun=this.take(this.outdoors,this.sun);this.shots++;}
 set(on){this.on=on;if(!on)this.scene.environment=null;else this.wait=0;}
 update(dt,inside){
  if(!this.on)return;
  if(inside){this.lamp??=this.take(this.indoors,null);this.scene.environment=this.lamp.texture;this.scene.environmentIntensity=.62;return;}
  this.wait-=dt;if(!this.sun||this.wait<=0&&drifted(this.now(),this.last)>1){this.shoot();this.wait=1.5;}
  this.scene.environment=this.sun.texture;this.scene.environmentIntensity=1;
 }
}
