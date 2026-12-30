// A woman's head modelled feature by feature: brow, sockets, nose, cheeks, lips, chin and ears raised out of a fine skin, real
// eyes with lids and lashes set into it, and hair in strands and locks. Colours above 1 undo the skin tone where it does not belong.
const E=(v,s)=>Math.exp(-((v/s)**2)),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t);},mix=(a,b,t)=>a+(b-a)*t;
/** Half width, half depth and middle of the head at each height. */
const RINGS=[[1.402,.012,.016,.052],[1.408,.024,.03,.051],[1.42,.0385,.051,.039],[1.44,.0535,.071,.0245],[1.462,.0655,.085,.0145],[1.49,.0765,.0955,.007],[1.52,.0848,.1025,.0025],[1.55,.0885,.1065,0],[1.58,.0895,.108,-.002],[1.61,.0875,.106,-.005],[1.64,.079,.0965,-.008],[1.662,.063,.078,-.009],[1.676,.042,.052,-.009],[1.683,.012,.016,-.009]];
function ring(y){let i=0;while(i<RINGS.length-2&&y>RINGS[i+1][0])i++;const a=RINGS[i],b=RINGS[i+1],t=clamp((y-a[0])/(b[0]-a[0]),0,1),s=t*t*(3-2*t)*.35+t*.65;return [1,2,3].map(k=>mix(a[k],b[k],s));}
export const EYE={x:.0322,y:1.5535,z:.0895,r:.0122},MOUTH=1.4735;
/** How far the skin stands out (+) or in (-) at a point of the front of the face. */
export function relief(x,y){
 const u=Math.abs(x);let h=0;
 const n=clamp((1.569-y)/.0605,0,1),low=ease((y-1.4945)/.012);h+=(.0045+.0215*n**1.45)*E(x,.0078+.0052*n)*low*ease((1.583-y)/.016);          // bridge and tip
 h+=.0095*E(u-.0125,.0062)*E(y-1.5075,.0068);h-=.0065*E(u-.0068,.0036)*E(y-1.4985,.0034);                                                 // wings, nostrils
 h-=.0105*E(u-.0325,.0165)*E(y-1.553,.0115);h+=.0042*E(u-.034,.021)*E(y-1.579,.0075);                                                      // sockets, brow
 h+=.0052*E(u-.05,.019)*E(y-1.518,.018);h-=.003*E(u-.056,.013)*E(y-1.478,.02);                                                             // cheekbones, hollows
 h+=.0045*E(x,.03)*E(y-MOUTH,.017);h-=.0022*E(x,.0042)*E(y-1.489,.006);                                                                    // muzzle, philtrum
 const bow=1.4797+.0014*E(u-.0068,.0042)+.0009*(u/.022)**2,half=Math.sqrt(Math.max(0,1-(u/.0242)**2));h+=.0052*half*E(y-bow,.0036)+.0062*Math.sqrt(Math.max(0,1-(u/.0215)**2))*E(y-(1.4664+.0046*(u/.022)**2),.0046);
 h-=.0056*E(u,.021)*E(y-(MOUTH+.0036*(u/.022)**2),.0014);h-=.0038*E(x,.017)*E(y-1.4545,.0048);h+=.0068*E(x,.0165)*E(y-1.433,.0115);         // the line between, chin
 return h;
}
/** Colour of the skin, as a factor on the skin tone. */
export function complexion(x,y,z){
 const u=Math.abs(x);let r=1,g=1,b=1;const mul=(k,R,G,B)=>{r*=mix(1,R,k);g*=mix(1,G,k);b*=mix(1,B,k);};if(z<.02)return [1,1,1];
 mul(.36*E(u-.05,.021)*E(y-1.512,.02),1.12,.8,.8);mul(.3*E(x,.012)*E(y-1.507,.012),1.08,.86,.86);mul(.5*E(u-.0325,.02)*E(y-1.546,.011),.86,.76,.76);mul(.8*E(u-.0068,.003)*E(y-1.4985,.0028),.42,.32,.3);
 const bow=1.4797+.0014*E(u-.0068,.0042)+.0009*(u/.022)**2,top=bow+.0042*Math.sqrt(Math.max(0,1-(u/.0246)**2)),bot=1.4664+.0046*(u/.022)**2-.0052*Math.sqrt(Math.max(0,1-(u/.0222)**2)),in_=u<.0243?ease((top-y)/.0016)*ease((y-bot)/.0018)*ease((.0245-u)/.003):0;mul(in_,1,.52,.62);mul(.85*E(u,.02)*E(y-MOUTH-.0036*(u/.022)**2,.0011),.34,.24,.26);mul(.25*E(x,.016)*E(y-1.4555,.004),.82,.78,.78);
 return [r,g,b];
}
const TINT=[.485,.235,.117],over=c=>c.map((v,k)=>v/TINT[k]),DARK=[.012,.009,.008].map((v,k)=>v/TINT[k]);
/** Where the surface of the face lies in front of a point. */
export function surface(x,y){const [w,d,m]=ring(y),s=Math.sqrt(Math.max(0,1-(x/w)**2));return m+s*d+relief(x,y);}
/** The skin itself: rows crowd round the eyes, nose and mouth, columns round the front. */
function skin(rows,cols){
 const pos=[],col=[],index=[],ys=[];{const w=y=>1+2.6*E(y-1.512,.055),N=400;let sum=0;const acc=[0];for(let i=0;i<N;i++){sum+=w(1.402+.281*(i+.5)/N);acc.push(sum);}let j=0;for(let r=0;r<=rows;r++){const t=sum*r/rows;while(j<N&&acc[j+1]<t)j++;ys.push(1.402+.281*clamp((j+(t-acc[j])/((acc[j+1]-acc[j])||1))/N,0,1));}}
 for(const y of ys){const [w,d,m]=ring(y);for(let k=0;k<cols;k++){const u=(k/cols)*Math.PI*2-Math.PI,a=u-.62*Math.sin(u),sx=Math.sin(a),cz=Math.cos(a),x=sx*w,front=ease((cz-.05)/.3),h=front?relief(x,y)*front:0,back=cz<0?.006*E(y-1.6,.05)*-cz:0,z=m+cz*(d+back)+h*(.35+.65*cz);pos.push(x+sx*h*.25,y,z);col.push(...complexion(x,y,z));}}
 for(let r=1;r<ys.length;r++)for(let k=0;k<cols;k++){const a=(r-1)*cols+k,b=(r-1)*cols+(k+1)%cols;index.push(a,b,a+cols,b,b+cols,a+cols);}
 for(const [r,up]of [[0,0],[ys.length-1,1]]){const c=pos.length/3;pos.push(0,ys[r],ring(ys[r])[2]);col.push(1,1,1);for(let k=0;k<cols;k++){const a=r*cols+k,b=r*cols+(k+1)%cols;up?index.push(a,b,c):index.push(b,a,c);}}
 return {pos,col,index};
}
/** A tube through points [x, y, z, radius], coloured by a function of its length 0-1 or one colour. flat squeezes it front to back. */
export function strand(points,colour,sides=5,flat=1){
 const pos=[],col=[],index=[],n=points.length;for(let i=0;i<n;i++){const p=points[i],a=points[Math.max(0,i-1)],b=points[Math.min(n-1,i+1)];let tx=b[0]-a[0],ty=b[1]-a[1],tz=b[2]-a[2];const l=Math.hypot(tx,ty,tz)||1;tx/=l;ty/=l;tz/=l;let ux=ty,uy=-tx,uz=0;if(Math.hypot(ux,uy)<.2){ux=1;uy=0;uz=0;const d=ux*tx;ux-=d*tx;uy-=d*ty;uz-=d*tz;}const m=Math.hypot(ux,uy,uz);ux/=m;uy/=m;uz/=m;const vx=ty*uz-tz*uy,vy=tz*ux-tx*uz,vz=tx*uy-ty*ux,c=typeof colour==='function'?colour(i/(n-1)):colour;for(let k=0;k<sides;k++){const q=k/sides*Math.PI*2,s=Math.sin(q)*p[3],t=Math.cos(q)*p[3]*flat;pos.push(p[0]+ux*s+vx*t,p[1]+uy*s+vy*t,p[2]+uz*s+vz*t);col.push(...(Array.isArray(c[0])?c[k%c.length]:c));}}
 for(let r=1;r<n;r++)for(let k=0;k<sides;k++){const a=(r-1)*sides+k,b=(r-1)*sides+(k+1)%sides;index.push(a,a+sides,b,b,a+sides,b+sides);}
 return {pos,col,index};
}
function ball(x,y,z,rx,ry,rz,c,sides=10,rows=7){const pos=[],col=[],index=[];for(let r=0;r<=rows;r++){const a=r/rows*Math.PI;for(let k=0;k<sides;k++){const b=k/sides*Math.PI*2;pos.push(x+Math.sin(a)*Math.cos(b)*rx,y+Math.cos(a)*ry,z+Math.sin(a)*Math.sin(b)*rz);col.push(...c);}}for(let r=1;r<=rows;r++)for(let k=0;k<sides;k++){const a=(r-1)*sides+k,b=(r-1)*sides+(k+1)%sides;index.push(a,b,a+sides,b,b+sides,a+sides);}return {pos,col,index};}
const SLIT=.0146;
/** The edge of the open eye above or below, at a distance from its middle. */
const slit=(px,top)=>{const t=clamp(px/SLIT,-1,1),open=(1-t*t)**.7;return (top?.0074*open:-.0049*open);};
/** The front of an eye: white, iris with a darker rim, pupil and a glint, on one curved disc. */
function eyeball(s,fine){
 const {x,y,z,r}=EYE,white=over([.7,.67,.64]),rim=over([.02,.012,.008]),iris=over([.095,.045,.018]),glint=over([1.6,1.6,1.6]),pos=[],col=[],index=[],sides=fine?22:12,R=[0,.14,.17,.31,.44,.49,.53,.75,1,1.25];
 R.forEach((q,i)=>{for(let k=0;k<sides;k++){const a=k/sides*Math.PI*2,t=q*1.15,px=clamp(Math.sin(t)*Math.cos(a)*r,-SLIT,SLIT),py=clamp(Math.sin(t)*Math.sin(a)*r,slit(px,false)-.0004,slit(px,true)+.0004),pz=Math.sqrt(Math.max(0,r*r-px*px-py*py))+(q<.5?.0006:0);pos.push(s*x+px,y+py,z+pz);let c=i<3?DARK:i<5?iris.map(v=>v*(.75+.5*Math.abs(Math.sin(a*7)))):i<6?rim:white;if(i>7)c=white.map(v=>v*.7);if(i===3&&Math.abs(Math.atan2(Math.sin(a-2.1),Math.cos(a-2.1)))<.5)c=glint;col.push(...c);}});
 for(let i=1;i<R.length;i++)for(let k=0;k<sides;k++){const a=(i-1)*sides+k,b=(i-1)*sides+(k+1)%sides;index.push(a,a+sides,b,b,a+sides,b+sides);}return {pos,col,index};
}
/** Lids, lashes and brow round one eye. */
function lids(s,fine){
 const {x,y,z,r}=EYE,n=fine?11:7,arc=(top,off,w)=>Array.from({length:n},(_,i)=>{const t=i/(n-1)*2-1,px=t*(SLIT+.0004),open=(1-t*t)**.7,py=slit(px,top)+(top?.0009:-.0007),d=Math.sqrt(Math.max(.00002,(r+off)**2-px*px-py*py));return [s*(x+px),y+py,Math.max(z+d,surface(x+px,y+py)-.004)+.0004,w*(.55+.45*open)];}),skinny=[.9,.8,.78],out=[];
 out.push(strand(arc(true,.0012,.0034),skinny,6),strand(arc(false,.0008,.0021),[.96,.86,.84],6));const lash=arc(true,.0032,.0013).map(p=>[p[0],p[1]-.0016,p[2]+.0004,p[3]]);out.push(strand(lash,DARK,5));
 if(fine)for(let i=1;i<n;i++){const p=lash[i],t=i/(n-1)*2-1;out.push(strand([[p[0],p[1],p[2],.00042],[p[0]+s*(.0012+t*.0016),p[1]+.0005,p[2]+.0032,.0003],[p[0]+s*(.002+t*.003),p[1]+.0026,p[2]+.0052,.0001]],DARK,3));}
 out.push(strand(arc(false,.0022,.00045).map(p=>[p[0],p[1]+.0012,p[2]+.0004,p[3]]),[.35,.3,.3],4));return out;
}
function brow(s,fine){const n=fine?9:6,pts=Array.from({length:n},(_,i)=>{const t=i/(n-1),x=.0145+t*.0375,y=1.5782+.0042*Math.sin(Math.min(1,t*1.2)*Math.PI*.6)-Math.max(0,t-.62)*.017;return [s*x,y,surface(x,y)+.0004,.0026*(.5+.7*Math.sin((t*.82+.14)*Math.PI))];});return strand(pts,[.13,.14,.17],5,.42);}
function ear(s){const pts=Array.from({length:9},(_,i)=>{const a=-.9+i/8*4.5;return [s*(.0885+.004*Math.sin(a*.8)),1.528+Math.cos(a)*.026,-.004-Math.sin(a)*.0135,.0042-(i>5?.0006*(i-5):0)];});return [strand(pts,[1.02,.9,.88],6),ball(s*.0865,1.527,-.004,.0045,.021,.011,[.82,.7,.68],8,6),ball(s*.089,1.499,.0035,.0045,.0065,.006,[1.05,.9,.88],8,6)];}
// --- Hair ---
const hairTone=k=>{const t=.5+.5*Math.sin(k*12.9)*Math.sin(k*4.7+1);return [.013+.022*t*t,.0085+.012*t*t,.0065+.0075*t*t].map((v,i)=>v/TINT[i]);};
/** Hair combed back from a parting: a shell over the scalp, grooved like strands. */
function scalp(cols,rows,part=.012,thick=1){
 const pos=[],col=[],index=[];for(let r=0;r<=rows;r++)for(let k=0;k<=cols;k++){
  const a=(k/cols-.5)*Math.PI*2,f=Math.cos(a),line=(f>0?1.545+.0925*f**.85:mix(1.545,1.452,ease(-f*1.25)))+.0016*Math.sin(k*3.7)*(f>.1?1:0),t=r/rows,y=mix(line,1.6835,t**.9),[w,d,m]=ring(Math.min(1.6825,y)),lift=.0006+.0145*thick*ease(t*4.5)*(1-.25*t)+.0013*Math.sin(k*2.4+Math.sin(t*3)*2)*(1-t*.6)*Math.min(1,t*6),split=Math.max(0,f)*E(Math.sin(a)*w-part,.005)*.007*ease(t*3),q=lift-split;
  pos.push(Math.sin(a)*(w+q),y+q*.55*t,m+Math.cos(a)*(d+q));col.push(...hairTone(k*.61+Math.sin(t*2)*.3).map(v=>v*(split>.003?.55:1)*(.8+.5*E(t-.45,.22))));}
 const n=cols+1;for(let r=1;r<=rows;r++)for(let k=0;k<cols;k++){const a=(r-1)*n+k;index.push(a,a+1,a+n,a+1,a+n+1,a+n);}return {pos,col,index};
}
const LOCKS={
 /** Long and open over the back and shoulders. */
 loose(fine){const out=[],n=fine?22:11,m=fine?9:6;for(let i=0;i<n;i++){const t=i/(n-1)*2-1,a=Math.PI+t*1.72,[w,d,mid]=ring(1.6),x0=Math.sin(a)*(w-.004),z0=mid+Math.cos(a)*(d-.004),edge=Math.abs(t),end=mix(1.165,1.235,edge)+.02*Math.sin(i*5.1),front=edge>.86?1:0;out.push(strand(Array.from({length:m},(_,j)=>{const q=j/(m-1),y=mix(1.632,end,q),fall=ease(q*1.4),wave=Math.sin(q*8+i*1.9)*.0055*q;return [x0*(1+.16*ease(q*4)-.06*fall)+Math.sign(t||1)*edge*.02*q+wave,y,mix(z0,front?.045:-.098-.022*(1-edge*edge),fall)+Math.cos(q*7+i)*.004*q+(front?.022*ease(q*1.6-.5):0),(.0165+.003*Math.sin(i*2.3))*(fine?1:1.5)*Math.sqrt(Math.max(.03,1-q**5))*(.75+.35*Math.sin(q*2.6+.4))];}),q=>[0,1,2,3,4].map(k=>hairTone(i*1.7+k*.9).map(v=>v*(.75+.55*E(q-.3,.2)))),fine?7:5,.62));}return out;},
 bun(fine){const out=[];for(let i=0;i<(fine?9:5);i++){const a=i/(fine?9:5)*Math.PI*2;out.push(strand(Array.from({length:fine?9:6},(_,j)=>{const q=j/(fine?8:5),r=.036*Math.sin(q*Math.PI*.96+.06);return [Math.cos(a+q*1.4)*r,1.548+Math.sin(a+q*1.4)*r,-.118-.052*Math.sin(q*Math.PI*.5),.0125];}),[0,1,2,3].map(k=>hairTone(i*2.1+k)),5));}out.push(ball(0,1.548,-.136,.04,.04,.034,hairTone(3),12,8));return out;},
 braid(fine){const out=[],m=fine?26:14;for(let s=0;s<3;s++)out.push(strand(Array.from({length:m},(_,j)=>{const q=j/(m-1),p=q*19+s*2.0944,w=.0145*(1-.5*q);return [Math.sin(p)*w,mix(1.5,1.13,q),-.112-.026*ease(q*3)+Math.cos(p*2)*.006,(.0165-.006*q)];}),q=>[0,1,2,3].map(k=>hairTone(s*3+k+Math.floor(q*9))),6));out.push(ball(0,1.125,-.139,.0135,.011,.0125,over([.55,.05,.08]),8,5),strand([[0,1.12,-.139,.009],[.002,1.09,-.139,.013],[0,1.055,-.138,.003]],hairTone(2),6));return out;}
};
/** The whole head as pieces for `join`. style: loose, bun, braid, or face for a veiled woman. */
export function womanHead(style,fine=true){
 const mark=(p,feat)=>(p.feat=feat,p),out=[skin(fine?54:28,fine?60:32)];
 for(const s of [-1,1]){out.push(mark(eyeball(s,fine),1),...lids(s,fine),mark(brow(s,fine),3));if(style!=='face')out.push(...ear(s));}
 if(style!=='face'){out.push(scalp(fine?64:32,fine?16:9),...LOCKS[style](fine));if(style!=='loose')for(const s of [-1,1])out.push(strand([[s*.082,1.6,.036,.003],[s*.0905,1.565,.022,.0032],[s*.093,1.52,.02,.0022],[s*.0895,1.475,.026,.0008]],hairTone(4+s),4));}
 return out;
}
