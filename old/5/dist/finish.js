// Floors and walls for the rooms: boards, tiles, marble, wallpaper, brick and tin, worked out point by point. No pictures are loaded.
import * as THREE from '../../../dist/vendor/three.module.js';
const hex=c=>[1,3,5].map(k=>parseInt(c.slice(k,k+2),16)),hash=(x,y)=>{let h=Math.imul(x*374761393+y*668265263|0,1274126177);h^=h>>>15;return (h>>>0)/4294967296;};
/** Soft noise that repeats every n steps. */
function cloud(x,y,n){const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,s=t=>t*t*(3-2*t),at=(a,b)=>hash(((a%n)+n)%n,((b%n)+n)%n+n*7),p=at(i,j)+(at(i+1,j)-at(i,j))*s(u),q=at(i,j+1)+(at(i+1,j+1)-at(i,j+1))*s(u);return p+(q-p)*s(v);}
const mix=(a,b,t)=>a.map((v,k)=>v+(b[k]-v)*t),dim=(a,k)=>a.map(v=>v*k),grain=(x,y)=>.97+.06*hash(x,y);
/** Each floor covers `size` metres and answers for a point 0-1 across it. */
export const FLOORS={
 planks:{size:2.4,shine:.42,at(u,v,a,b,x,y){const n=8,r=Math.floor(u*n),f=u*n-r,shift=hash(r,3),q=v*1.5+shift,e=Math.abs(q-Math.round(q)),tone=.84+.3*hash(r,Math.floor(q)+9),wood=cloud(u*96,v*5+r*7,96);let c=mix(a,b,.25+.55*wood);c=dim(c,tone*(.93+.12*cloud(u*200,v*10,200)));return f<.03||f>.97||e<.006?dim(c,.5):c;}},
 tiles:{size:2,shine:.24,at(u,v,a,b,x,y){const n=4,i=Math.floor(u*n),j=Math.floor(v*n),f=u*n-i,g=v*n-j,edge=Math.min(f,g,1-f,1-g);if(edge<.018)return dim(a,.62);const c=(i+j)%2?a:b;return dim(c,(.95+.09*hash(i+3,j+5))*(.97+.06*cloud(u*20,v*20,20)));}},
 fancy:{size:1.6,shine:.26,at(u,v,a,b){const n=4,f=(u*n)%1,g=(v*n)%1,x=Math.abs(f-.5)*2,y=Math.abs(g-.5)*2,r=Math.hypot(x,y),edge=Math.max(x,y);if(edge>.965)return dim(a,.6);const petal=Math.abs(Math.cos(Math.atan2(y,x)*2))*.62+.16;return r<.16?b:r<petal?mix(a,b,.72):x+y>1.62?b:Math.abs(r-1.02)<.06?mix(a,b,.5):a;}},
 marble:{size:4,shine:.14,at(u,v,a,b){const n=2,i=Math.floor(u*n),j=Math.floor(v*n),f=u*n-i,g=v*n-j,edge=Math.min(f,g,1-f,1-g),w=cloud(u*6,v*6,6)*2.4+cloud(u*24,v*24,24)*.5,vein=Math.abs(Math.sin((u*3+v*5+w+hash(i,j)*3)*3.1));let c=mix(b,a,Math.min(1,vein*2.6+.12));c=dim(c,.95+.08*cloud(u*10,v*10,10));return edge<.006?dim(c,.66):c;}},
 mosaic:{size:2,shine:.3,at(u,v,a,b,x,y){const s=hash(Math.floor(u*128),Math.floor(v*128)),t=hash(Math.floor(u*85)+91,Math.floor(v*85));let c=dim(a,.95+.07*cloud(u*8,v*8,8));if(s>.84)c=mix(c,b,.42);else if(s<.06)c=dim(c,.82);if(t>.955)c=mix(c,[238,232,218],.6);const e=Math.min(u%.5,v%.5);return e<.004?dim(c,.55):c;}},
 cement:{size:4,shine:.7,at(u,v,a,b,x,y){const w=cloud(u*7,v*7,7),k=cloud(u*30,v*30,30);let c=mix(a,b,w*.7+k*.18);const crack=Math.abs(Math.sin((u*2+cloud(u*9,v*9,9)*1.4+v)*6.283));return dim(c,(crack<.012?.74:1)*grain(x,y));}},
 red:{size:3,shine:.2,at(u,v,a,b,x,y){const e=Math.min(u%1,v%1);let c=mix(a,dim(a,.8),cloud(u*6,v*6,6));c=dim(c,.95+.07*cloud(u*26,v*26,26));return e<.012?dim(b,.9):c;}},
 carpet:{size:1.2,shine:.95,at(u,v,a,b,x,y){const f=u*3%1,g=v*3%1,d=Math.abs(f-.5)+Math.abs(g-.5),w=.86+.24*hash(x,y);return dim(d<.12?b:Math.abs(d-.36)<.035?mix(a,b,.55):a,w);}},
 saf:{size:1.25,shine:.9,at(u,v,a,b,x,y){v=1-v;const f=Math.abs(u*2%1-.5)*2,w=.9+.16*hash(x,y),arch=v>.26&&v<.93&&f<.74&&(v<.62||(v-.62)/.31<Math.sqrt(Math.max(0,1-(f/.74)**1.7))),in2=v>.32&&v<.86&&f<.6&&(v<.6||(v-.6)/.24<Math.sqrt(Math.max(0,1-(f/.6)**1.7)));const line=v<.05||f>.96;return dim(line?b:in2?(Math.hypot(f,(v-.52)*3)<.2?b:dim(a,1.12)):arch?mix(a,b,.62):dim(a,.8),w);}}
};
/** Walls repeat every `size` metres along and run once from floor to ceiling. b is the lower part. */
export const WALLS={
 plaster:{size:4,at(u,v,a,b,x,y){const low=v<.33;let c=low?b:a;c=dim(c,.955+.07*cloud(u*9,v*7,9)+.02*hash(x,y));if(v>.33&&v<.345)c=dim(b,.72);if(v<.1)c=dim(c,.9+.1*cloud(u*16,v*20,16));return c;}},
 paper:{size:1.4,at(u,v,a,b,x,y){if(v<.31){const p=(u*4)%1;return dim(b,p<.05||p>.95?.72:v>.285?1.14:v<.04?.7:p<.09||p>.91||v>.265||v<.07?.86:1);}const n=4,m=Math.round(3.2*n/1.4*.69),q=(v-.31)/.69*m,row=Math.floor(q),f=((u*n+(row%2)*.5)%1)-.5,g=q%1-.5,r=Math.hypot(f,g),t=Math.atan2(g,f);return dim(r<.1?mix(a,b,.8):r<.13+.2*Math.abs(Math.cos(t*2))?mix(a,b,.36):Math.abs(f)>.485?mix(a,b,.12):a,.97+.04*hash(x,y));}},
 brick:{size:2,at(u,v,a,b,x,y){const rows=22,r=Math.floor(v*rows),g=v*rows-r,q=u*8+(r%2)*.5,i=Math.floor(q),f=q-i;if(g<.12||f<.05)return dim(b,.86+.2*cloud(u*30,v*30,30));return dim(a,(.76+.36*hash((i%8+8)%8+r*13,r))*(.92+.14*cloud(u*24,v*24,24)));}},
 tin:{size:1.6,at(u,v,a,b,x,y){const w=.72+.34*(.5+.5*Math.sin(u*Math.PI*2*16));let c=dim(a,w);const rust=cloud(u*7,v*5,7);if(rust>.66)c=mix(c,[142,82,48],(rust-.66)*2.2);if(Math.abs(v-.5)<.006||Math.abs(v-.97)<.02)c=dim(c,.6);return c;}},
 panel:{size:1.6,at(u,v,a,b,x,y){if(v>.62)return dim(a,.96+.06*cloud(u*9,v*8,9));const p=(u*2)%1,e=Math.min(p,1-p),t=v<.05||v>.585||e<.045?.7:e<.075||v<.085||v>.555?1.16:1;return dim(mix(b,dim(b,.72),cloud(u*70,v*6,70)*.6),t);}},
 ceramic:{size:1.2,at(u,v,a,b,x,y){if(v>.46)return v<.475?dim(b,.6):dim(a,.965+.05*cloud(u*8,v*9,8));const f=(u*6)%1,g=(v*14)%1;if(f<.05||g<.06)return dim(a,.74);const i=Math.floor(u*6),j=Math.floor(v*14);return dim(j===5?b:a,1.02+.06*hash(i,j));}},
 cloth:{size:.8,at(u,v,a,b,x,y){if(v<.28)return dim(b,(.88+.12*cloud(u*60,v*8,60))*((u*4)%1<.05?.7:1));const f=(u*4)%1;return dim(a,(.8+.3*Math.sin(f*Math.PI))*(.9+.16*hash(x,y)));}}
};
const kept=new Map();
function sheet(design,a,b,w,h){const data=new Uint8Array(w*h*4),A=hex(a),B=hex(b);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const c=design.at((x+.5)/w,(y+.5)/h,A,B,x,y),k=(y*w+x)*4;data[k]=Math.max(0,Math.min(255,c[0]));data[k+1]=Math.max(0,Math.min(255,c[1]));data[k+2]=Math.max(0,Math.min(255,c[2]));data[k+3]=255;}const t=new THREE.DataTexture(data,w,h);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;t.userData={data,w,h};return t;}
/** How deep the joints of each surface are. */
const DEEP={planks:.7,tiles:1.1,fancy:.22,marble:.12,mosaic:.1,cement:.7,red:.3,carpet:.7,saf:.4,plaster:.5,paper:.16,brick:1.7,tin:1.6,panel:.8,ceramic:.9,cloth:.7};
/** Bumps read off a picture whose joints are dark: x and y lean, and how rough it is, as two more pictures. */
export function relief(data,w,h,deep,rough){
 const lum=new Float32Array(w*h),n=new Uint8Array(w*h*4),r=new Uint8Array(w*h*4);let mean=0;for(let k=0;k<w*h;k++){lum[k]=(data[k*4]*.3+data[k*4+1]*.59+data[k*4+2]*.11)/255;mean+=lum[k]/(w*h);}
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const k=y*w+x,dx=(lum[y*w+(x+1)%w]-lum[y*w+(x+w-1)%w])*deep*1.6,dy=(lum[((y+1)%h)*w+x]-lum[((y+h-1)%h)*w+x])*deep*1.6,l=Math.hypot(dx,dy,1);n[k*4]=127.5-dx/l*127.5;n[k*4+1]=127.5-dy/l*127.5;n[k*4+2]=127.5+127.5/l;n[k*4+3]=255;const v=Math.max(.06,Math.min(1,rough+Math.max(0,mean-lum[k])*.9*Math.min(1,deep)));r[k*4]=r[k*4+2]=0;r[k*4+1]=v*255;r[k*4+3]=255;}
 return {n,r};
}
const plate=(data,w,h)=>{const t=new THREE.DataTexture(data,w,h);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t;};
/** A material for a floor or a wall; made once and kept, a dozen at most. */
export function finish(kind,type,a,b,fine=256){
 const key=[kind,type,a,b].join();if(!kept.has(key)){const d=(kind==='floor'?FLOORS:WALLS)[type],map=sheet(d,a,b,fine,fine);const q=relief(map.userData.data,fine,fine,DEEP[type]??.4,d.shine??.85);map.userData={};kept.set(key,new THREE.MeshStandardMaterial({map,normalMap:plate(q.n,fine,fine),roughnessMap:plate(q.r,fine,fine),vertexColors:true,roughness:1,metalness:type==='tin'?.55:0}));if(kept.size>14){const [old,m]=kept.entries().next().value;for(const t of [m.map,m.normalMap,m.roughnessMap])t.dispose();m.dispose();kept.delete(old);}}
 return kept.get(key);
}
/** A flat sheet w by h with the corners in shade: `dark` gives the light 0-1 at a point from its middle. */
export function shadedSheet(w,h,uw,vh,dark,step=.6){const nx=Math.max(4,Math.round(w/step)),ny=Math.max(4,Math.round(h/step)),g=new THREE.PlaneGeometry(w,h,nx,ny),p=g.attributes.position,uv=g.attributes.uv,c=new Float32Array(p.count*3);for(let k=0;k<p.count;k++){const x=p.getX(k),y=p.getY(k),l=dark(x,y);c[k*3]=l;c[k*3+1]=l*.985;c[k*3+2]=l*.96;uv.setXY(k,uw?(x+w/2)/uw:0,vh?(y+h/2)/vh:(y+h/2)/h);}g.setAttribute('color',new THREE.BufferAttribute(c,3));return g;}
let soft=null,halo=null,bars=null;
const dots=(n,fn)=>{const d=new Uint8Array(n*n*4);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const a=fn((x+.5)/n*2-1,(y+.5)/n*2-1),k=(y*n+x)*4;d[k]=d[k+1]=d[k+2]=255;d[k+3]=Math.max(0,Math.min(255,a*255));}const t=new THREE.DataTexture(d,n,n);t.magFilter=t.minFilter=THREE.LinearFilter;t.needsUpdate=true;return t;};
/** The dark patch under furniture, the glow round a lamp, and sunlight through a barred window. */
export const patch=()=>soft??=dots(48,(x,y)=>{const e=v=>Math.min(1,Math.max(0,(1-Math.abs(v))/.42)),a=e(x)*e(y);return a*a*(3-2*a);}),glowMap=()=>halo??=dots(48,(x,y)=>Math.max(0,1-Math.hypot(x,y))**2.2),sunMap=()=>bars??=dots(64,(x,y)=>{const e=v=>Math.min(1,Math.max(0,(1-Math.abs(v))/.16));return e(x)*e(y)*(Math.abs((x*4.5+9)%1-.5)<.07||Math.abs(x)<.05||Math.abs(y-.3)<.05?.25:1);});
