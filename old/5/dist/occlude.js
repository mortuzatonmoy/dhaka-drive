// Soft shade where things meet: corners of walls, under cars, inside stalls. The picture is drawn aside together with its
// depth, the depth tells how closed-in each point is, and that darkens it. Desktop only.
import * as THREE from '../../../dist/vendor/three.module.js';
const FULL='varying vec2 vUv;void main(){vUv=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';
const GATHER=`varying vec2 vUv;uniform sampler2D tDepth;uniform mat4 uBack;uniform vec4 uLens;uniform vec2 uPixel,uFull;
float linear(float d){return uLens.x*uLens.y/(uLens.y-d*(uLens.y-uLens.x));}
// Always the middle of a real pixel, or flat ground would shade itself in stripes.
vec3 spot(vec2 uv){uv=(floor(uv*uFull+.01)+.5)/uFull;float d=texture2D(tDepth,uv).x,z=linear(d);return vec3((uv*2.-1.)*uLens.zw*z,-z);}
void main(){float d=texture2D(tDepth,vUv).x;if(d>=1.){gl_FragColor=vec4(1.);return;}vec3 p=spot(vUv);float z=-p.z;if(z>95.){gl_FragColor=vec4(1.);return;}
 // The lean of the surface, from whichever neighbour is closest in depth.
 vec3 r=spot(vUv+vec2(uPixel.x,0.))-p,l=p-spot(vUv-vec2(uPixel.x,0.)),t=spot(vUv+vec2(0.,uPixel.y))-p,b=p-spot(vUv-vec2(0.,uPixel.y));vec3 n=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(t.z)<abs(b.z)?t:b));
 float spin=6.2832*fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584)))),reach=.85,px=min(reach/(z*uLens.w)*.5,.12),sum=0.;
 for(int i=0;i<11;i++){float k=(float(i)+.5)/11.,a=spin+k*14.45;vec2 o=vec2(cos(a),sin(a))*px*k*vec2(uLens.w/uLens.z,1.);vec3 v=spot(vUv+o)-p;float q=dot(v,v),f=max(0.,1.-q/(reach*reach));sum+=f*f*max(0.,dot(v,n)-.018-z*.0016)/(sqrt(q)+.02);}
 float ao=clamp(1.-sum/11.*3.1,0.,1.);gl_FragColor=vec4(mix(ao,1.,smoothstep(45.,95.,z)),0.,0.,1.);}`;
const JOIN=`varying vec2 vUv;uniform sampler2D tDepth,tShade,tPicture;uniform vec4 uLens;uniform vec2 uPixel;
float linear(float d){return uLens.x*uLens.y/(uLens.y-d*(uLens.y-uLens.x));}
void main(){vec4 c=texture2D(tPicture,vUv);float z=linear(texture2D(tDepth,vUv).x),s=0.,w=0.;
 for(int i=-1;i<=2;i++)for(int j=-1;j<=2;j++){vec2 u=vUv+(vec2(float(i),float(j))-.5)*uPixel;float q=linear(texture2D(tDepth,u).x),k=max(0.,1.-abs(q-z)/(.12+z*.03))+.0001;s+=texture2D(tShade,u).x*k;w+=k;}
 float ao=s/w,bright=dot(c.rgb,vec3(.3,.55,.15));
 // Lamps and lit windows stay bright.
 gl_FragColor=vec4(c.rgb*mix(vec3(ao)+(1.-ao)*vec3(.1,.07,.05),vec3(1.),smoothstep(.82,1.,bright)*.6),1.);}`;
export class Occlusion{
 constructor(renderer){this.renderer=renderer;this.on=false;this.size=new THREE.Vector2();this.scene=new THREE.Scene();this.eye=new THREE.Camera();this.quad=new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3)));this.quad.frustumCulled=false;this.scene.add(this.quad);}
 set(on){this.on=on;if(!on)this.drop();}
 drop(){this.picture?.depthTexture?.dispose();this.picture?.dispose();this.shade?.dispose();this.picture=null;}
 fit(){
  this.renderer.getDrawingBufferSize(this.size);const {x:w,y:h}=this.size;if(this.picture&&this.picture.width===w&&this.picture.height===h)return;this.drop();
  const depth=new THREE.DepthTexture(w,h);depth.type=THREE.UnsignedIntType;this.picture=new THREE.WebGLRenderTarget(w,h,{samples:4,depthTexture:depth,generateMipmaps:false});
  // Colours are finished while drawing, exactly as on the screen itself, so nothing else about the picture changes.
  this.picture.isXRRenderTarget=true;this.picture.texture.colorSpace=THREE.SRGBColorSpace;this.picture.texture.internalFormat='RGBA8';
  const hw=Math.ceil(w/2),hh=Math.ceil(h/2);this.shade=new THREE.WebGLRenderTarget(hw,hh,{depthBuffer:false,format:THREE.RedFormat,generateMipmaps:false});
  const u={tDepth:{value:depth},tShade:{value:this.shade.texture},tPicture:{value:this.picture.texture},uLens:{value:new THREE.Vector4()},uPixel:{value:new THREE.Vector2(1/hw,1/hh)},uFull:{value:new THREE.Vector2(w,h)}},make=f=>new THREE.ShaderMaterial({uniforms:u,vertexShader:FULL,fragmentShader:f.replace('uniform mat4 uBack;',''),depthTest:false,depthWrite:false,toneMapped:false});this.u=u;this.gather?.dispose();this.join?.dispose();this.gather=make(GATHER);this.join=make(JOIN);
 }
 /** Draw the scene, with the shade when it is on. */
 draw(scene,camera){
  const r=this.renderer;if(!this.on){r.render(scene,camera);return;}this.fit();const t=Math.tan(camera.fov*Math.PI/360)/camera.zoom;this.u.uLens.value.set(camera.near,camera.far,t*camera.aspect,t);
  r.setRenderTarget(this.picture);r.render(scene,camera);const auto=r.shadowMap.autoUpdate;r.shadowMap.autoUpdate=false;this.quad.material=this.gather;r.setRenderTarget(this.shade);r.render(this.scene,this.eye);this.quad.material=this.join;r.setRenderTarget(null);r.render(this.scene,this.eye);r.shadowMap.autoUpdate=auto;
 }
}
