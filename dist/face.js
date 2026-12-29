// Heads modelled feature by feature, no two families of them alike: brow, sockets, nose, cheeks, lips, chin and ears raised out of a fine skin, real
// eyes with lids and lashes set into it, and hair in strands and locks. Colours above 1 undo the skin tone where it does not belong.
const E=(v,s)=>Math.exp(-((v/s)**2)),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t);},mix=(a,b,t)=>a+(b-a)*t;
/** What makes one face differ from another. jaw, cheek, brow: a little wider or narrower; nose: length forward, width; lip: fullness; eye: size. */
const PLAIN={man:false,jaw:0,cheek:0,chin:0,nose:1,wide:1,lip:1,mouth:1,eye:1,brow:1,arch:1,ridge:0,stubble:0,age:0};
let P=PLAIN;
/** Three women, four men and the hero. */
export const FACES={woman:[{},{jaw:.05,cheek:.035,nose:.86,wide:1.12,lip:1.12,eye:1.06,chin:-.002},{jaw:-.05,cheek:-.02,nose:1.12,wide:.92,lip:.88,mouth:1.05,eye:.98,arch:1.35,chin:.003}],
 man:[{jaw:.1,nose:1.12,wide:1.18,lip:.78,mouth:1.08,eye:.94,brow:1.7,arch:.35,ridge:1,stubble:.55},{jaw:.19,cheek:.05,nose:1.02,wide:1.42,lip:.95,mouth:1.14,eye:.93,brow:2,arch:.2,ridge:.8,stubble:.35,chin:-.002},{jaw:.04,cheek:-.05,nose:1.36,wide:1.05,lip:.68,mouth:1.02,eye:.92,brow:1.5,arch:.6,ridge:1.3,stubble:.7,chin:.003},{jaw:.08,cheek:-.03,nose:1.25,wide:1.35,lip:.6,mouth:1.1,eye:.86,brow:1.6,arch:.4,ridge:1.4,stubble:.2,age:1}],
 hero:[{jaw:.145,cheek:.012,nose:1.14,wide:1.1,lip:.8,mouth:1.08,eye:.98,brow:1.85,arch:.55,ridge:1.15,stubble:1.05,chin:.0015}]};
const manly=o=>({...PLAIN,man:true,...o});
/** Half width, half depth and middle of the head at each height. */
const RINGS=[[1.402,.012,.016,.052],[1.408,.024,.03,.051],[1.42,.0385,.051,.039],[1.44,.0535,.071,.0245],[1.462,.0655,.085,.0145],[1.49,.0765,.0955,.007],[1.52,.0848,.1025,.0025],[1.55,.0885,.1065,0],[1.58,.0895,.108,-.002],[1.61,.0875,.106,-.005],[1.64,.079,.0965,-.008],[1.662,.063,.078,-.009],[1.676,.042,.052,-.009],[1.683,.012,.016,-.009]];
function ring(y){let i=0;while(i<RINGS.length-2&&y>RINGS[i+1][0])i++;const a=RINGS[i],b=RINGS[i+1],t=clamp((y-a[0])/(b[0]-a[0]),0,1),s=t*t*(3-2*t)*.35+t*.65;const w=1+P.jaw*E(y-1.437,.033)+P.cheek*E(y-1.522,.03)+(P.man?.035:0),q=P.man?1.022:1;return [mix(a[1],b[1],s)*w,mix(a[2],b[2],s)*q,mix(a[3],b[3],s)];}
export const EYE={x:.0322,y:1.5535,z:.0895,r:.0122},MOUTH=1.4735;
/** How far the skin stands out (+) or in (-) at a point of the front of the face. */
export function relief(x,y){
 const u=Math.abs(x);let h=0;
 const n=clamp((1.569-y)/.0605,0,1),low=ease((y-1.4945)/.012);h+=(.0045+.0215*P.nose*n**1.45)*E(x,(.0078+.0052*n)*(.55+.45*P.wide))*low*ease((1.583-y)/.016);          // bridge and tip
 h+=.0095*E(u-.0125*P.wide,.0062*(.5+.5*P.wide))*E(y-1.5075,.0068);h-=.0065*E(u-.0068*P.wide,.0036)*E(y-1.4985,.0034);                                                 // wings, nostrils
 h-=.0105*E(u-.0325,.0165)*E(y-1.553,.0115);h+=(.0042+.0034*P.ridge)*E(u-.032,.023)*E(y-1.579,.0075)+.0022*P.ridge*E(x,.014)*E(y-1.579,.008);                                                      // sockets, brow
 h+=.0052*E(u-.05,.019)*E(y-1.518,.018);h-=.003*E(u-.056,.013)*E(y-1.478,.02);                                                             // cheekbones, hollows
 h+=.0045*E(x,.03)*E(y-MOUTH,.017);h-=.0022*E(x,.0042)*E(y-1.489,.006);                                                                    // muzzle, philtrum
 const bow=1.4797+.0014*E(u-.0068,.0042)+.0009*(u/.022)**2,half=Math.sqrt(Math.max(0,1-(u/(.0242*P.mouth))**2));h+=P.lip*(.0052*half*E(y-bow,.0036)+.0062*Math.sqrt(Math.max(0,1-(u/(.0215*P.mouth))**2))*E(y-(1.4664+.0046*(u/.022)**2),.0046));
 h-=.0056*E(u,.021)*E(y-(MOUTH+.0036*(u/.022)**2),.0014);h-=.0038*E(x,.017)*E(y-1.4545,.0048);h+=(.0068+P.chin+(P.man?.0022:0))*E(x,P.man?.023:.0165)*E(y-1.433,.0125);if(P.man)h+=.0035*E(u-.05,.02)*E(y-1.445,.018);if(P.age)h-=.0022*E(u-.031-.5*(1.505-y),.0035)*E(y-1.488,.018)+.0011*Math.max(0,Math.sin((y-1.6)*330))*E(x,.045)*E(y-1.612,.014);         // the line between, chin
 return h;
}
/** Colour of the skin, as a factor on the skin tone. */
export function complexion(x,y,z){
 const u=Math.abs(x);let r=1,g=1,b=1;const mul=(k,R,G,B)=>{r*=mix(1,R,k);g*=mix(1,G,k);b*=mix(1,B,k);};if(z<.02)return [1,1,1];
 mul((P.man?.16:.36)*E(u-.05,.021)*E(y-1.512,.02),1.12,.8,.8);mul(.3*E(x,.012)*E(y-1.507,.012),1.08,.86,.86);mul(.5*E(u-.0325,.02)*E(y-1.546,.011),.86,.76,.76);mul(.8*E(u-.0068,.003)*E(y-1.4985,.0028),.42,.32,.3);
 const bow=1.4797+.0014*E(u-.0068,.0042)+.0009*(u/.022)**2,top=bow+.0042*(.6+.4*P.lip)*Math.sqrt(Math.max(0,1-(u/(.0246*P.mouth))**2)),bot=1.4664+.0046*(u/.022)**2-.0052*(.55+.45*P.lip)*Math.sqrt(Math.max(0,1-(u/(.0222*P.mouth))**2)),in_=u<.0243*P.mouth?ease((top-y)/.0016)*ease((y-bot)/.0018)*ease((.0245*P.mouth-u)/.003):0;if(P.man)mul(in_,.92,.7,.7);else mul(in_,1,.52,.62);mul(.85*E(u,.02)*E(y-MOUTH-.0036*(u/.022)**2,.0011),.34,.24,.26);mul(.25*E(x,.016)*E(y-1.4555,.004),.82,.78,.78);
 if(P.stubble){const beard=Math.max(ease((1.478-y)/.03)*ease((z+.02)/.05),E(u,.03)*E(y-1.4885,.0055)*.9)*(1-in_)*ease((y-1.402)/.012),dots=.72+.28*Math.sin(x*2900+y*1700)*Math.sin(y*3300-x*900);mul(Math.min(.85,.62*P.stubble*beard*dots),.42,.46,.5);}
 if(P.age)mul(.25*E(u-.031-.5*(1.505-y),.003)*E(y-1.488,.018),.75,.7,.68);return [r,g,b];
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
const slit=(px,top)=>{const t=clamp(px/SLIT,-1,1),open=(1-t*t)**.7;return (top?.0074*open:-.0049*open)*P.eye*(P.man?.9:1);};
/** The front of an eye: white, iris with a darker rim, pupil and a glint, on one curved disc. */
function eyeball(s,fine){
 const {x,y,z}=EYE,r=EYE.r,white=over([.7,.67,.64]),rim=over([.02,.012,.008]),iris=over([.095,.045,.018]),glint=over([1.6,1.6,1.6]),pos=[],col=[],index=[],sides=fine?22:12,R=[0,.14,.17,.31,.44,.49,.53,.75,1,1.25];
 R.forEach((q,i)=>{for(let k=0;k<sides;k++){const a=k/sides*Math.PI*2,t=q*1.15,px=clamp(Math.sin(t)*Math.cos(a)*r,-SLIT,SLIT),py=clamp(Math.sin(t)*Math.sin(a)*r,slit(px,false)-.0004,slit(px,true)+.0004),pz=Math.sqrt(Math.max(0,r*r-px*px-py*py))+(q<.5?.0006:0);pos.push(s*x+px,y+py,z+pz);let c=i<3?DARK:i<5?iris.map(v=>v*(.75+.5*Math.abs(Math.sin(a*7)))):i<6?rim:white;if(i>7)c=white.map(v=>v*.7);if(i===3&&Math.abs(Math.atan2(Math.sin(a-2.1),Math.cos(a-2.1)))<.5)c=glint;col.push(...c);}});
 for(let i=1;i<R.length;i++)for(let k=0;k<sides;k++){const a=(i-1)*sides+k,b=(i-1)*sides+(k+1)%sides;index.push(a,a+sides,b,b,a+sides,b+sides);}return {pos,col,index};
}
/** Lids, lashes and brow round one eye. */
function lids(s,fine){
 const {x,y,z,r}=EYE,n=fine?11:7,arc=(top,off,w)=>Array.from({length:n},(_,i)=>{const t=i/(n-1)*2-1,px=t*(SLIT+.0004),open=(1-t*t)**.7,py=slit(px,top)+(top?.0009:-.0007),d=Math.sqrt(Math.max(.00002,(r+off)**2-px*px-py*py));return [s*(x+px),y+py,Math.max(z+d,surface(x+px,y+py)-.004)+.0004,w*(.55+.45*open)*(P.man&&off>.003?.6:1)];}),skinny=[.9,.8,.78],out=[];
 out.push(strand(arc(true,.0012,.0034),skinny,6),strand(arc(false,.0008,.0021),[.96,.86,.84],6));const lash=arc(true,.0032,.0013).map(p=>[p[0],p[1]-.0016,p[2]+.0004,p[3]]);out.push(strand(lash,DARK,5));
 if(fine&&!P.man)for(let i=1;i<n;i++){const p=lash[i],t=i/(n-1)*2-1;out.push(strand([[p[0],p[1],p[2],.00042],[p[0]+s*(.0012+t*.0016),p[1]+.0005,p[2]+.0032,.0003],[p[0]+s*(.002+t*.003),p[1]+.0026,p[2]+.0052,.0001]],DARK,3));}
 out.push(strand(arc(false,.0022,.00045).map(p=>[p[0],p[1]+.0012,p[2]+.0004,p[3]]),[.35,.3,.3],4));return out;
}
function brow(s,fine){const n=fine?9:6,pts=Array.from({length:n},(_,i)=>{const t=i/(n-1),x=.0145+t*.0375,y=1.5782-(P.man?.0026:0)+.0042*P.arch*Math.sin(Math.min(1,t*1.2)*Math.PI*.6)-Math.max(0,t-.62)*.017;return [s*x,y,surface(x,y)+.0004,(.0014+.0012*P.brow)*(.5+.7*Math.sin((t*.82+.14)*Math.PI))];});return strand(pts,P.age?[.75,.8,.95]:P.man?[.07,.08,.1]:[.13,.14,.17],5,.42);}
function ear(s){const pts=Array.from({length:9},(_,i)=>{const a=-.9+i/8*4.5;return [s*((P.man?.0925:.0885)+.004*Math.sin(a*.8)),1.528+Math.cos(a)*(P.man?.029:.026),-.004-Math.sin(a)*.0145,.0042-(i>5?.0006*(i-5):0)];});return [strand(pts,[1.02,.9,.88],6),ball(s*(P.man?.0905:.0865),1.527,-.004,.0045,.021,.011,[.82,.7,.68],8,6),ball(s*(P.man?.0915:.088),P.man?1.4985:1.5,.0025,.0035,.0055,.005,[1.05,.9,.88],8,6)];}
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
/** Grey or white instead of black. */
const faded=(k,white)=>{const t=.5+.5*Math.sin(k*9.7),v=white?.42+.2*t:.1+.16*t;return [v,v*.97,v*.92].map((q,i)=>q/TINT[i]);};
const MEN={
 /** Cut short all round, a touch longer on top. */
 short(fine,tone=hairTone){return [crop(fine?50:34,fine?12:9,{top:.011,side:.0035,tone})];},
 /** Long on top, pushed up and back from the forehead. */
 swept(fine){const out=[crop(fine?54:34,fine?13:9,{top:.013,side:.0025})],n=fine?17:8;for(let i=0;i<n;i++){const t=i/(n-1)*2-1,x=t*.058,m=fine?9:6;out.push(strand(Array.from({length:m},(_,j)=>{const q=j/(m-1),a=q*1.75-.18,wave=Math.sin(i*2.3)*.004;return [x*(1-.12*q)+wave*q,1.636-.012*t*t+Math.sin(Math.min(1.57,a+.25))*(.056-.012*t*t)+wave-Math.max(0,q-.62)*.03,surface(x*.9,1.62)-.012+.012*Math.sin(q*3.1)-q*.135,(fine?.0118:.018)*Math.sqrt(Math.max(.02,Math.sin((q*.9+.09)*Math.PI)))];}),q=>[0,1,2,3,4].map(k=>hairTone(i*1.9+k*.8).map(v=>v*(.8+.6*E(q-.35,.25)))),fine?7:5,.7));}return out;},
 /** Tight curls. */
 curly(fine){const out=[crop(fine?48:26,fine?12:7,{top:.012,side:.006})],n=fine?84:36;for(let i=0;i<n;i++){const f=(i+.5)/n,a=i*2.39996,y=1.545+.137*(1-f)**.7*(1),[w,d,m]=ring(Math.min(1.682,y)),c=Math.cos(a);if(c>.35&&y<1.628)continue;const r=(fine?.0125:.02)*(1+.3*Math.sin(i*3.3)),up=y>1.66?.012:.004;out.push(ball(Math.sin(a)*(w+.006),y+up,m+c*(d+.006),r,r*.9,r,hairTone(i),fine?6:5,fine?4:3));}return out;},
 /** Bare on top, a band of grey round the back. */
 bald(fine){return [crop(fine?60:30,fine?8:5,{top:.004,side:.0055,end:1.592,tone:k=>faded(k)})];},
 /** A white cotton cap over white hair. */
 tupi(fine){const w=[2.1,4.1,8.2],n=fine?40:20,pos=[],col=[],index=[],R=[[1.6,.0985,.114],[1.603,.1,.1155],[1.63,.0985,.1135],[1.665,.0955,.1095],[1.692,.0905,.104],[1.702,.078,.09],[1.7035,.02,.024]];R.forEach(([y,a,b],r)=>{for(let k=0;k<n;k++){const q=k/n*Math.PI*2;pos.push(Math.sin(q)*a,y+.004*Math.cos(q),-.003+Math.cos(q)*b);const l=(r===1||r===4?.78:1)*(k%2&&r>1&&r<5?.93:1);col.push(...w.map(v=>v*l));}});for(let r=1;r<R.length;r++)for(let k=0;k<n;k++){const a=(r-1)*n+k,b=(r-1)*n+(k+1)%n;index.push(a,b,a+n,b,b+n,a+n);}return [crop(fine?60:30,6,{top:.003,side:.0085,end:1.6,tone:k=>faded(k,true)}),{pos,col,index}];}
};
MEN.beard=(fine)=>MEN.short(fine);
/** Close-cut hair: the shell follows the skull, thicker on top; `end` leaves the crown bare. */
function crop(cols,rows,{top,side,end=1.6835,tone=hairTone}){
 const pos=[],col=[],index=[];for(let r=0;r<=rows;r++)for(let k=0;k<=cols;k++){const a=(k/cols-.5)*Math.PI*2,f=Math.cos(a),u=Math.abs(a),line=f>0?mix(1.52,1.634-.006*E(u-.62,.2)+.0015*Math.sin(k*4.1),ease((f-.06)/.5)):mix(1.52,1.47,ease(-f*1.4)),t=r/rows,y=mix(Math.min(line,end-.012),end,t**.85),[w,d,m]=ring(Math.min(1.6825,y)),high=ease((y-1.57)/.08),lift=.0003+(side+.0045*ease(-f*2)+(top-side)*high)*ease(t*6)*(end<1.68?ease((1-t)*5):1)+.0009*Math.sin(k*2.9+r*1.7)*Math.min(1,t*5),cut=u>1.25&&u<1.9&&y<1.556?-.007:0;pos.push(Math.sin(a)*(w+lift+cut),y+lift*.6*high,m+Math.cos(a)*(d+lift+cut));col.push(...tone(k*.7+r*.9).map(v=>v*(t<.08?1.5:.85+.4*E(t-.5,.3))));}
 const n=cols+1;for(let r=1;r<=rows;r++)for(let k=0;k<cols;k++){const a=(r-1)*n+k;index.push(a,a+1,a+n,a+1,a+n+1,a+n);}return {pos,col,index};
}
/** A beard over the jaw, open round the mouth, and a moustache. long: how far it hangs. */
function beard(fine,{white=false,long=0}={}){
 const tone=k=>white?faded(k,true):hairTone(k),pos=[],col=[],index=[],cols=fine?46:24,rows=fine?14:8;for(let r=0;r<=rows;r++)for(let k=0;k<=cols;k++){const a=(k/cols-.5)*3.9,t=r/rows,side=ease((Math.abs(a)-.95)/.7),y=mix(1.4035,mix(1.4625,1.535,side),t),[w,d,m]=ring(y),x=Math.sin(a)*w,z=m+Math.cos(a)*d+relief(x,y)*Math.max(0,Math.cos(a)),open=E(x,.021)*ease((y-1.452)/.006),thick=(.0105-.006*side)*ease((1-t)*5+.12)*(1-open*1.5)*ease((1.95-Math.abs(a))/.25)+.0012*Math.sin(k*3.1+r*1.3),drop=long*(1-t)**1.6*Math.max(0,Math.cos(a*.9));pos.push(x*(1+(thick/w))-x*drop*2.6,y-drop-thick*.35*(1-t),z+thick*Math.max(.15,Math.cos(a))+drop*.18);col.push(...tone(k*.8+r*1.1));}
 const n=cols+1;for(let r=1;r<=rows;r++)for(let k=0;k<cols;k++){const a=(r-1)*n+k;index.push(a,a+1,a+n,a+1,a+n+1,a+n);}
 return [{pos,col,index},...tache(fine,tone,1.15)];
}
/** A moustache in two halves, combed outwards. */
function tache(fine,tone=hairTone,size=1){return [-1,1].flatMap(s=>Array.from({length:fine?4:2},(_,i)=>strand(Array.from({length:fine?7:4},(_,j)=>{const q=j/(fine?6:3),x=.002+q*.0255*size,y=1.4905-.0016*i-.0052*q*q*size;return [s*x,y,surface(s*x,y)+.0012,.0031*size*(1-.72*q)];}),tone(i*2+s),5,.8)));}
/** The whole head as pieces for `join`. style: loose, bun, braid, or face for a veiled woman; n picks the face. */
export function womanHead(style,fine=true,n=0){
 P={...PLAIN,...FACES.woman[n%FACES.woman.length]};try{
 const mark=(p,feat)=>(p.feat=feat,p),out=[skin(fine?46:28,fine?50:32)];
 for(const s of [-1,1]){out.push(mark(eyeball(s,fine),1),...lids(s,fine),mark(brow(s,fine),3));if(style!=='face')out.push(...ear(s));}
 if(style!=='face'){out.push(scalp(fine?64:32,fine?16:9),...LOCKS[style](fine));if(style!=='loose')for(const s of [-1,1])out.push(strand([[s*.082,1.6,.036,.003],[s*.0905,1.565,.022,.0032],[s*.093,1.52,.02,.0022],[s*.0895,1.475,.026,.0008]],hairTone(4+s),4));}
 return out;}finally{P=PLAIN;}
}
/** style: short, swept, curly, bald, beard or tupi; n picks the face; tache adds a moustache. */
export function manHead(style,fine=true,n=0,o={}){
 const old=style==='bald'||style==='tupi',face=o.hero?FACES.hero[0]:old?FACES.man[3]:FACES.man[n%3];P=manly({...face,...(style==='beard'||style==='tupi'?{stubble:0}:{})});try{
 const mark=(p,feat)=>(p.feat=feat,p),k=o.hero?1.8:1,out=[skin(Math.round((fine?42:28)*k),Math.round((fine?46:32)*k))];
 for(const s of [-1,1])out.push(mark(eyeball(s,fine),1),...lids(s,fine),mark(brow(s,fine),3),...ear(s));
 out.push(...MEN[style](fine));if(style==='beard')out.push(...beard(fine,{long:.012}));else if(style==='tupi')out.push(...beard(fine,{white:true,long:.045}));else if(o.tache)out.push(...tache(fine,old?k=>faded(k):hairTone));
 return out;}finally{P=PLAIN;}
}
